window.pixelBatch("6351-hi",[
function(){
const frost_petal_swirl_hi = (() => {
  // 氷の花びらの旋回光　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, post = [], HC = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function col(c) { if (typeof c === "number") return c; let v = HC[c]; if (v === undefined) v = HC[c] = hx(c); return v; }
  function mix(a, b, t) {
    const r = a & 255, gg = a >>> 8 & 255, bb = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >>> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >>> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い色から明るい色の順に並べ、中間色を補う
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => hx("#" + h)), r = [];
    for (let i = 0; i < s.length; i++) { r.push(s[i]); if (i < s.length - 1) r.push(mix(s[i], s[i + 1], 0.5)); }
    return { r, tex: tex || null, spec: spec || 0 };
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
  function grainAt(x, y) {
    const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5, b = w - Math.floor(w);
    return (b < 0.14 ? -0.16 : b < 0.28 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12;
  }
  const TX = {
    wood: grainAt,
    woodV: (x, y) => grainAt(y, x),
    fur: (x, y) => (noise(x * 0.7 + y * 0.25, y * 0.28) - 0.5) * 0.36 + (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0),
    weave: (x, y) => (((x & 3) < 2) !== ((y & 3) < 2) ? -0.055 : 0.045) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.2 + (hash(x, y) > 0.95 ? 0.14 : hash(x, y) < 0.04 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.08, y * 0.75) - 0.5) * 0.18,
    soft: (x, y) => {
      const i = y * N + x;
      let v = SOFT[i];
      if (v === undefined) v = SOFT[i] = (noise(x * 0.12, y * 0.12) - 0.5) * 0.09;
      return v;
    }
  };
  const SOFT = [];

  function put(x, y, c) {
    x += ox; y += oy;
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // m は 色文字列 / 素材 / (x,y)=>それら のいずれか
  function paint(x, y, m, t) {
    if (typeof m === "function") m = m(x, y);
    if (!m) return;
    if (!m.r) { put(x, y, col(m)); return; }
    const n = m.r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    put(x, y, m.r[k < 0 ? 0 : k >= n ? n - 1 : k]);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (ny > 0.45 && d > 0.7) t += 0.12;
        if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  // 面取り付き多角形。bev=面取り幅 base=基準の明るさ
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * r[1] - r[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, E = [];
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length], ex = r[0] - q[0], ey = r[1] - q[1], len = Math.hypot(ex, ey);
      if (len > 0.01) E.push([q[0], q[1], ex, ey, len * len, ey / len * sg, -ex / len * sg]);
    }
    const flat = typeof m === "string";
    const B = bev === undefined ? 3 : bev, T = base === undefined ? 0.56 : base;
    const fn = typeof T === "function";
    for (let y = Math.ceil(b); y <= d; y++) {
      const xs = [], sy = y + 0.01, near = [];
      if (B > 0) for (const e of E) if (y > Math.min(e[1], e[1] + e[3]) - B && y < Math.max(e[1], e[1] + e[3]) + B) near.push(e);
      for (const e of E) if ((e[1] > sy) !== (e[1] + e[3] > sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= xs[k + 1] + 0.3; x++) {
          if (flat) { put(x, y, col(m)); continue; }
          if (fn) { paint(x, y, m, T(x, y)); continue; }
          let t = T - ((x - a) / (c - a || 1) - 0.5) * 0.24 - ((y - b) / (d - b || 1) - 0.5) * 0.32;
          if (B > 0) {
            let best = B * B, lit = 0;
            for (const e of near) {
              let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = x - e[0] - s * e[2], qy = y - e[1] - s * e[3], dist = qx * qx + qy * qy;
              if (dist < best) { best = dist; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            t += (1 - Math.sqrt(best) / B) * lit * 0.4;
          }
          paint(x, y, m, t);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n - h), Y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (k < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.8) put(X + a, Y + b, v);
    }
  }
  function dot(x, y, r, c) {
    const v = col(c);
    for (let j = Math.ceil(y - r); j <= y + r; j++) for (let i = Math.ceil(x - r); i <= x + r; i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r + 0.2) put(i, j, v);
  }
  function oval(cx, cy, rx, ry, n, a0, a1) {
    const out = [], s = a0 || 0, e = a1 === undefined ? TAU : a1, k = n || 40;
    for (let i = 0; i <= k; i++) { const a = s + (e - s) * i / k; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    if (a1 === undefined) out.pop();
    return out;
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function grab(fn) {
    const prev = g, save = [bx0, by0, bx1, by1, ox, oy], buf = pool.pop() || new Uint32Array(N * N);
    g = buf; ox = 0; oy = 0; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], c = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - N * 3 - 2] || buf[i - N * 2 - 1])) sh.push(i);
      }
    }
    const box = [bx0, by0, bx1, by1];
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; [bx0, by0, bx1, by1, ox, oy] = save;
    return { idx, c, ol, sh, box };
  }
  function blit(L, dx, dy, edge, shadow) {
    const d = (dy + oy) * N + dx + ox, E = edge === "" ? 0 : col(edge || "#2a1a34");
    if (E && shadow !== false) for (const i of L.sh) { const v = g[i + d]; if (v) g[i + d] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (E) for (const i of L.ol) if (g[i + d]) g[i + d] = E;
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.c[k];
    bx0 = Math.min(bx0, L.box[0] + dx + ox); by0 = Math.min(by0, L.box[1] + dy + oy);
    bx1 = Math.max(bx1, L.box[2] + dx + ox); by1 = Math.max(by1, L.box[3] + dy + oy);
  }
  function part(fn, edge, shadow) { blit(grab(fn), 0, 0, edge, shadow); }
  // 輪郭処理の後に重ねる演出（光・湯気など）
  function fx(fn, edge) { post.push([grab(fn), edge]); }
  function star(x, y, r, tip, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    fx(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? tip || "#ffd95a" : "#ffffff"; put(x + i, y, col(c)); put(x, y + i, col(c)); }
      const k = Math.max(1, Math.round(r / 4));
      for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) put(x + i, y + j, col(Math.abs(i) + Math.abs(j) > k ? tip || "#ffd95a" : "#ffffff"));
    }, edge || "#8a5a3c");
  }
  function twinkle(f, at, x, y, r, tip, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.6) / 10.4 * Math.PI), tip, edge);
  }
  function ink(c) { return (0xff000000 | ((34 + (c >>> 16 & 255) * 0.2) << 16) | ((14 + (c >>> 8 & 255) * 0.16) << 8) | (24 + (c & 255) * 0.2)) >>> 0; }
  function flush() {
    screen.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = main[i];
        if (!c) { const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N]; if (n) c = ink(n); }
        screen[i] = c;
      }
    }
    for (const [L, edge] of post) {
      if (edge) { const E = col(edge); for (const i of L.ol) { const x = i % N, y = i / N | 0; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[i] = E; } }
      for (let k = 0; k < L.idx.length; k++) screen[L.idx[k]] = L.c[k];
    }
    ctx.putImageData(image, 0, 0);
  }

  const ICE = M("2a5f9e 3f8fd0 6cc4ee a8e6fa e2fbff ffffff", TX.soft, 1);
  const DEEP = M("27407e 3c62b4 5c8fe0 8cc0f6 cdeaff", TX.soft, 0.8);
  function shard(x, y, ang, len, w, m) {
    part(() => {
      const c = Math.cos(ang), s = Math.sin(ang);
      const P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
      poly([P(len, 0), P(len * 0.2, w), P(-len * 0.75, 0), P(len * 0.2, -w)], m, 3, 0.62);
      poly([P(len - 2, 0), P(len * 0.2, -w + 1), P(-len * 0.75 + 2, 0)], m, 0, 0.9);
      line(...P(-len * 0.55, 0), ...P(len - 3, 0), "#f4feff");
      line(...P(len * 0.2, 0), ...P(len * 0.2, w - 2), "#3f8fd0");
    }, "#1d3a6e");
  }
  function flake(x, y, r, a) {
    part(() => {
      for (let k = 0; k < 6; k++) {
        const t = a + k * TAU / 6, ex = x + Math.cos(t) * r, ey = y + Math.sin(t) * r;
        line(x, y, ex, ey, "#d8f6ff", 2);
        const mx = x + Math.cos(t) * r * 0.58, my = y + Math.sin(t) * r * 0.58;
        for (const d of [-0.85, 0.85]) line(mx, my, mx + Math.cos(t + d) * r * 0.36, my + Math.sin(t + d) * r * 0.36, "#a8e6fa");
        dot(ex, ey, 1, "#ffffff");
      }
      dot(x, y, 2.5, "#ffffff");
    }, "#2f5f9e");
  }
  function scene(f, a) {
    // 渦の尾（3本、1周期で3分の1回転）
    for (let k = 0; k < 3; k++) {
      const base = a / 3 + k * TAU / 3;
      part(() => {
        const q = [];
        for (let i = 0; i <= 18; i++) {
          const u = i / 18, t = base + u * 3.5, r = 13 + u * 50;
          q.push([82 + Math.cos(t) * r, 82 + Math.sin(t) * r * 0.92]);
        }
        for (let i = 0; i < 18; i++) {
          const u = i / 18, w = Math.sin(Math.min(1, u * 1.15 + 0.12) * Math.PI) * 6.5 + 0.8;
          cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], w, w * 0.93, u < 0.55 ? ICE : DEEP);
        }
        for (let i = 2; i < 13; i++) line(q[i][0], q[i][1] - 2, q[i + 1][0], q[i + 1][1] - 2, "#f0fdff");
      }, "#1d3a6e");
    }
    // 外周の氷片（大小3組）
    for (let i = 0; i < 6; i++) {
      const t = a / 3 + i * TAU / 6 + 0.45, big = i % 2 === 0;
      const r = (big ? 52 : 45) + Math.round(3 * Math.sin(a * 2 + (i % 2) * 2));
      shard(82 + Math.cos(t) * r, 82 + Math.sin(t) * r * 0.94, t + 1.9, big ? 16 : 11, big ? 7 : 5, big ? ICE : DEEP);
    }
    for (let i = 0; i < 3; i++) {
      const t = -a / 3 + i * TAU / 3 + 1.2;
      flake(82 + Math.cos(t) * 30, 82 + Math.sin(t) * 29, 8, a / 6);
    }
    // 中心の結晶
    const glow = Math.max(0, Math.cos(a * 2));
    flake(82, 82, 15 + Math.round(3 * glow), a / 6);
    part(() => {
      poly(oval(82, 82, 8, 8, 6), ICE, 4, 0.75);
      poly(oval(82, 82, 4, 4, 6), "#ffffff");
    }, "#3f8fd0");
    twinkle(f, 0, 82, 82, 22, "#bff2ff", "#2f6fb4");
    twinkle(f, 24, 82, 82, 16, "#bff2ff", "#2f6fb4");
    // 舞い上がる氷の粒
    for (let i = 0; i < 14; i++) {
      const ph = (f / 48 + hash(i, 4)) % 1, t = i * 2.4 + ph * 2.2, r = 20 + ph * 46;
      const x = Math.round(82 + Math.cos(t) * r), y = Math.round(82 + Math.sin(t) * r * 0.9 - ph * 10);
      if (ph < 0.85) fx(() => { dot(x, y, ph < 0.4 ? 1.5 : 1, "#f2feff"); }, "#3f8fd0");
    }
    twinkle(f, 12, 32, 40, 7, "#bff2ff", "#2f6fb4");
    twinkle(f, 34, 130, 122, 8, "#bff2ff", "#2f6fb4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return frost_petal_swirl_hi;
},
function(){
const vintage_sidecar_van_hi = (() => {
  // 小さな三輪配達バン　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, post = [], HC = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function col(c) { if (typeof c === "number") return c; let v = HC[c]; if (v === undefined) v = HC[c] = hx(c); return v; }
  function mix(a, b, t) {
    const r = a & 255, gg = a >>> 8 & 255, bb = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >>> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >>> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い色から明るい色の順に並べ、中間色を補う
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => hx("#" + h)), r = [];
    for (let i = 0; i < s.length; i++) { r.push(s[i]); if (i < s.length - 1) r.push(mix(s[i], s[i + 1], 0.5)); }
    return { r, tex: tex || null, spec: spec || 0 };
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
  function grainAt(x, y) {
    const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5, b = w - Math.floor(w);
    return (b < 0.14 ? -0.16 : b < 0.28 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12;
  }
  const TX = {
    wood: grainAt,
    woodV: (x, y) => grainAt(y, x),
    fur: (x, y) => (noise(x * 0.7 + y * 0.25, y * 0.28) - 0.5) * 0.36 + (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0),
    weave: (x, y) => (((x & 3) < 2) !== ((y & 3) < 2) ? -0.055 : 0.045) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.2 + (hash(x, y) > 0.95 ? 0.14 : hash(x, y) < 0.04 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.08, y * 0.75) - 0.5) * 0.18,
    soft: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.09
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // m は 色文字列 / 素材 / (x,y)=>それら のいずれか
  function paint(x, y, m, t) {
    if (typeof m === "function") m = m(x, y);
    if (!m) return;
    if (!m.r) { put(x, y, col(m)); return; }
    const n = m.r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    put(x, y, m.r[k < 0 ? 0 : k >= n ? n - 1 : k]);
  }
  // 左上光源の楕円体
  function ball(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) {
      for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (nx * 0.5 + ny * 0.7 > 0.56 && d > 0.7) t += 0.14;
        const s = m.spec;
        if (s) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * s; }
        paint(x, y, m, t);
      }
    }
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (ny > 0.45 && d > 0.7) t += 0.12;
        if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  // 面取り付き多角形。bev=面取り幅 base=基準の明るさ
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * r[1] - r[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, E = [];
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length], ex = r[0] - q[0], ey = r[1] - q[1], len = Math.hypot(ex, ey);
      if (len > 0.01) E.push([q[0], q[1], ex, ey, len * len, ey / len * sg, -ex / len * sg]);
    }
    const flat = typeof m === "string";
    const B = bev === undefined ? 3 : bev, T = base === undefined ? 0.56 : base;
    const fn = typeof T === "function";
    for (let y = Math.ceil(b); y <= d; y++) {
      const xs = [], sy = y + 0.01, near = [];
      if (B > 0) for (const e of E) if (y > Math.min(e[1], e[1] + e[3]) - B && y < Math.max(e[1], e[1] + e[3]) + B) near.push(e);
      for (const e of E) if ((e[1] > sy) !== (e[1] + e[3] > sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= xs[k + 1] + 0.3; x++) {
          if (flat) { put(x, y, col(m)); continue; }
          if (fn) { paint(x, y, m, T(x, y)); continue; }
          let t = T - ((x - a) / (c - a || 1) - 0.5) * 0.24 - ((y - b) / (d - b || 1) - 0.5) * 0.32;
          if (B > 0) {
            let best = B * B, lit = 0;
            for (const e of near) {
              let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = x - e[0] - s * e[2], qy = y - e[1] - s * e[3], dist = qx * qx + qy * qy;
              if (dist < best) { best = dist; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            t += (1 - Math.sqrt(best) / B) * lit * 0.4;
          }
          paint(x, y, m, t);
        }
      }
    }
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) { const t = fn(x, y); if (t !== null) paint(x, y, m, t); }
  }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n - h), Y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (k < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.8) put(X + a, Y + b, v);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function dot(x, y, r, c) {
    const v = col(c);
    for (let j = Math.ceil(y - r); j <= y + r; j++) for (let i = Math.ceil(x - r); i <= x + r; i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r + 0.2) put(i, j, v);
  }
  function oval(cx, cy, rx, ry, n, a0, a1) {
    const out = [], s = a0 || 0, e = a1 === undefined ? TAU : a1, k = n || 40;
    for (let i = 0; i <= k; i++) { const a = s + (e - s) * i / k; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    if (a1 === undefined) out.pop();
    return out;
  }
  function rbox(x, y, w, h, r) {
    return oval(x + w - r, y + r, r, r, 5, -TAU / 4, 0).concat(oval(x + w - r, y + h - r, r, r, 5, 0, TAU / 4),
      oval(x + r, y + h - r, r, r, 5, TAU / 4, TAU / 2), oval(x + r, y + r, r, r, 5, TAU / 2, TAU * 0.75));
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function grab(fn) {
    const prev = g, save = [bx0, by0, bx1, by1, ox, oy], buf = pool.pop() || new Uint32Array(N * N);
    g = buf; ox = 0; oy = 0; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], c = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - N * 3 - 2] || buf[i - N * 2 - 1])) sh.push(i);
      }
    }
    const box = [bx0, by0, bx1, by1];
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; [bx0, by0, bx1, by1, ox, oy] = save;
    return { idx, c, ol, sh, box };
  }
  function blit(L, dx, dy, edge, shadow) {
    const d = (dy + oy) * N + dx + ox, E = edge === "" ? 0 : col(edge || "#2a1a34");
    if (E && shadow !== false) for (const i of L.sh) { const v = g[i + d]; if (v) g[i + d] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (E) for (const i of L.ol) if (g[i + d]) g[i + d] = E;
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.c[k];
    bx0 = Math.min(bx0, L.box[0] + dx + ox); by0 = Math.min(by0, L.box[1] + dy + oy);
    bx1 = Math.max(bx1, L.box[2] + dx + ox); by1 = Math.max(by1, L.box[3] + dy + oy);
  }
  function part(fn, edge, shadow) { blit(grab(fn), 0, 0, edge, shadow); }
  function keep(key, dx, dy, fn, edge, shadow) { blit(cache[key] || (cache[key] = grab(fn)), dx, dy, edge, shadow); }
  // 輪郭処理の後に重ねる演出（光・湯気など）
  function fx(fn, edge) { post.push([grab(fn), edge]); }
  function star(x, y, r, tip, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    fx(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? tip || "#ffd95a" : "#ffffff"; put(x + i, y, col(c)); put(x, y + i, col(c)); }
      const k = Math.max(1, Math.round(r / 4));
      for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) put(x + i, y + j, col(Math.abs(i) + Math.abs(j) > k ? tip || "#ffd95a" : "#ffffff"));
    }, edge || "#8a5a3c");
  }
  function twinkle(f, at, x, y, r, tip, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.6) / 10.4 * Math.PI), tip, edge);
  }
  function ink(c) { return (0xff000000 | ((34 + (c >>> 16 & 255) * 0.2) << 16) | ((14 + (c >>> 8 & 255) * 0.16) << 8) | (24 + (c & 255) * 0.2)) >>> 0; }
  function flush() {
    screen.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = main[i];
        if (!c) { const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N]; if (n) c = ink(n); }
        screen[i] = c;
      }
    }
    for (const [L, edge] of post) {
      if (edge) { const E = col(edge); for (const i of L.ol) { const x = i % N, y = i / N | 0; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[i] = E; } }
      for (let k = 0; k < L.idx.length; k++) screen[L.idx[k]] = L.c[k];
    }
    ctx.putImageData(image, 0, 0);
  }

  const CREAM = M("8a6a48 b99a6c dcc591 f3e3b4 fdf4d2 fffdee", TX.soft, 1);
  const GRN = M("143b32 1f5a47 2e7d5c 46a070 78c492", TX.soft, 1);
  const WOOD = M("4a2614 70401f 9a6030 c2884a e2b272", TX.wood);
  const SACK = M("7a5a36 a88456 cdae7a ead3a2", TX.weave);
  const TIRE = M("120e18 221c2a 383042 564c60", TX.soft);
  const CHROME = M("4c5468 8690a6 c2ccdc eef4fc ffffff", TX.brush, 1);
  const GLASS = M("2c5478 4a86ac 7cbad6 bfe8f2", TX.soft, 1);
  const SMOKE = M("b9bccd dcdfea f4f5fa ffffff", TX.soft);
  function wheel(x, y, r, a) {
    part(() => {
      ball(x, y, r, r, TIRE);
      for (let k = 0; k < 20; k++) { const t = a / 2 + k * TAU / 20; dot(x + Math.cos(t) * (r - 2), y + Math.sin(t) * (r - 2), 0.6, "#6a6078"); }
      ball(x, y, r * 0.58, r * 0.58, CHROME);
      ball(x, y, r * 0.42, r * 0.42, CREAM);
      for (let k = 0; k < 4; k++) { const t = a + k * TAU / 4; line(x, y, x + Math.cos(t) * r * 0.4, y + Math.sin(t) * r * 0.4, "#8a6a48", 2); }
      ball(x, y, 3, 3, CHROME);
    }, "#0c0812");
  }
  function scene(f, a) {
    const hop = -Math.round(2 * Math.abs(Math.sin(a * 2)));
    const load = -Math.round(4 * Math.abs(Math.sin(a * 2 - 0.5)));
    // 排気の輪
    for (let i = 0; i < 3; i++) {
      const ph = (f / 24 + i / 3) % 1;
      const x = 132 + ph * 14, y = 108 - ph * 40, R = 3.5 + ph * 7, w = Math.max(1.2, 3.4 - ph * 2.4);
      fx(() => area(x - R, y - R, x + R, y + R, SMOKE, (px, py) => {
        const d = Math.hypot(px - x, py - y);
        return d > R || d < R - w ? null : 0.82 - (px - x + py - y) / R * 0.2;
      }), "#8a86a6");
    }
    // 荷物
    keep("load", 0, load, () => {
      part(() => {
        poly(rbox(78, 54, 26, 28, 2), WOOD, 3, 0.62);
        line(78, 63, 103, 63, "#4a2614"); line(78, 73, 103, 73, "#4a2614");
        line(83, 56, 99, 80, "#e2b272", 2);
        for (const [x, y] of [[81, 57], [101, 57], [81, 79], [101, 79]]) dot(x, y, 1, "#3a1c10");
      }, "#321608");
      part(() => {
        ball(117, 71, 13, 15, SACK);
        ball(117, 56, 6, 4, SACK);
        line(110, 60, 124, 60, "#c0392f", 3);
        line(112, 68, 115, 80, "#a88456"); line(123, 66, 121, 78, "#7a5a36");
      }, "#46301c");
    });
    // 荷台
    keep("bed", 0, hop, () => {
      part(() => {
        poly(rbox(68, 78, 66, 28, 3), GRN, 4, 0.55);
        for (const x of [82, 102, 116]) { line(x, 81, x, 101, "#143b32", 2); line(x + 2, 82, x + 2, 101, "#5cb082"); }
        poly(rbox(66, 75, 70, 6, 2), WOOD, 2, 0.66);
        rect(68, 99, 66, 4, "#f3e3b4"); rect(68, 103, 66, 1, "#b99a6c");
        for (let x = 72; x < 134; x += 12) { dot(x, 85, 1, "#c2ecd0"); dot(x, 95, 1, "#c2ecd0"); }
        rect(129, 85, 5, 8, "#d8382c"); rect(130, 86, 2, 3, "#ffb08a");
      }, "#0e241e");
      part(() => { cap(68, 108, 132, 108, 3, 3, TIRE); });
    });
    // 運転席
    keep("cab", 0, hop, () => {
      const body = spline([[20, 108], [15, 92], [20, 74], [27, 54], [34, 44], [48, 40], [62, 42], [68, 50]], 6).concat([[68, 108]]);
      part(() => {
        poly(body, CREAM, 6, 0.6);
        poly([[16, 88], [68, 88], [68, 108], [20, 108]], GRN, 4, 0.55);
        line(16, 87, 67, 87, "#fdf4d2", 2); line(16, 90, 67, 90, "#c0392f", 2);
      }, "#2a1a20");
      part(() => {
        poly([[27, 72], [32, 55], [37, 49], [42, 48], [42, 72]], GLASS, 3, 0.62);
        poly([[47, 48], [61, 49], [63, 53], [63, 72], [47, 72]], GLASS, 3, 0.55);
        line(31, 68, 39, 52, "#e8fbff", 2); line(36, 69, 40, 61, "#e8fbff");
        line(51, 69, 60, 53, "#e8fbff", 3); line(57, 69, 61, 62, "#e8fbff");
      }, "#3a3048");
      line(45, 45, 45, 104, "#8a6a48"); line(65, 46, 65, 104, "#8a6a48"); line(45, 104, 65, 104, "#0e241e");
      part(() => { cap(49, 79, 56, 79, 2, 2, CHROME); });
      part(() => { ball(19, 93, 6, 7, CHROME); ball(18, 93, 4, 5, M("c88a20 f4c542 ffec90 fffbe0", null, 1)); });
      part(() => { cap(13, 106, 30, 107, 3.5, 3.5, CHROME); });
      part(() => { line(24, 66, 17, 62, "#565064", 2); ball(16, 60, 3, 6, CHROME); });
      part(() => { ball(50, 40, 6, 3, GRN); });
    });
    // 泥よけと車輪
    keep("fender", 0, hop, () => {
      part(() => area(14, 96, 56, 118, GRN, (x, y) => {
        const d = Math.hypot(x - 34, y - 117);
        return d > 21 || d < 16 || y > 114 ? null : 0.72 - (x - 34) / 60 - (21 - d) / 14 + 0.15;
      }), "#0e241e");
    });
    wheel(34, 118, 14, a * 4);
    wheel(108, 115, 17, a * 4);
    keep("rfender", 0, hop, () => {
      part(() => area(84, 90, 132, 112, GRN, (x, y) => {
        const d = Math.hypot(x - 108, y - 115);
        return d > 24 || d < 19 || y > 110 ? null : 0.78 - (x - 108) / 70 - (24 - d) / 14;
      }), "#0e241e");
    });
    twinkle(f, 6, 33, 53, 7);
    twinkle(f, 30, 17, 90, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return vintage_sidecar_van_hi;
},
function(){
const quest_compass_ribbon_hi = (() => {
  // 頭上のクエスト方位帯　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, post = [], HC = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function col(c) { if (typeof c === "number") return c; let v = HC[c]; if (v === undefined) v = HC[c] = hx(c); return v; }
  function mix(a, b, t) {
    const r = a & 255, gg = a >>> 8 & 255, bb = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >>> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >>> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い色から明るい色の順に並べ、中間色を補う
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => hx("#" + h)), r = [];
    for (let i = 0; i < s.length; i++) { r.push(s[i]); if (i < s.length - 1) r.push(mix(s[i], s[i + 1], 0.5)); }
    return { r, tex: tex || null, spec: spec || 0 };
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
  function grainAt(x, y) {
    const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5, b = w - Math.floor(w);
    return (b < 0.14 ? -0.16 : b < 0.28 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12;
  }
  const TX = {
    wood: grainAt,
    woodV: (x, y) => grainAt(y, x),
    fur: (x, y) => (noise(x * 0.7 + y * 0.25, y * 0.28) - 0.5) * 0.36 + (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0),
    weave: (x, y) => (((x & 3) < 2) !== ((y & 3) < 2) ? -0.055 : 0.045) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.2 + (hash(x, y) > 0.95 ? 0.14 : hash(x, y) < 0.04 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.08, y * 0.75) - 0.5) * 0.18,
    soft: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.09
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // m は 色文字列 / 素材 / (x,y)=>それら のいずれか
  function paint(x, y, m, t) {
    if (typeof m === "function") m = m(x, y);
    if (!m) return;
    if (!m.r) { put(x, y, col(m)); return; }
    const n = m.r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    put(x, y, m.r[k < 0 ? 0 : k >= n ? n - 1 : k]);
  }
  // 左上光源の楕円体
  function ball(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) {
      for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (nx * 0.5 + ny * 0.7 > 0.56 && d > 0.7) t += 0.14;
        const s = m.spec;
        if (s) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * s; }
        paint(x, y, m, t);
      }
    }
  }
  // 面取り付き多角形。bev=面取り幅 base=基準の明るさ
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * r[1] - r[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, E = [];
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length], ex = r[0] - q[0], ey = r[1] - q[1], len = Math.hypot(ex, ey);
      if (len > 0.01) E.push([q[0], q[1], ex, ey, len * len, ey / len * sg, -ex / len * sg]);
    }
    const flat = typeof m === "string";
    const B = bev === undefined ? 3 : bev, T = base === undefined ? 0.56 : base;
    const fn = typeof T === "function";
    for (let y = Math.ceil(b); y <= d; y++) {
      const xs = [], sy = y + 0.01, near = [];
      if (B > 0) for (const e of E) if (y > Math.min(e[1], e[1] + e[3]) - B && y < Math.max(e[1], e[1] + e[3]) + B) near.push(e);
      for (const e of E) if ((e[1] > sy) !== (e[1] + e[3] > sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= xs[k + 1] + 0.3; x++) {
          if (flat) { put(x, y, col(m)); continue; }
          if (fn) { paint(x, y, m, T(x, y)); continue; }
          let t = T - ((x - a) / (c - a || 1) - 0.5) * 0.24 - ((y - b) / (d - b || 1) - 0.5) * 0.32;
          if (B > 0) {
            let best = B * B, lit = 0;
            for (const e of near) {
              let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = x - e[0] - s * e[2], qy = y - e[1] - s * e[3], dist = qx * qx + qy * qy;
              if (dist < best) { best = dist; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            t += (1 - Math.sqrt(best) / B) * lit * 0.4;
          }
          paint(x, y, m, t);
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n - h), Y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (k < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.8) put(X + a, Y + b, v);
    }
  }
  function dot(x, y, r, c) {
    const v = col(c);
    for (let j = Math.ceil(y - r); j <= y + r; j++) for (let i = Math.ceil(x - r); i <= x + r; i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r + 0.2) put(i, j, v);
  }
  function oval(cx, cy, rx, ry, n, a0, a1) {
    const out = [], s = a0 || 0, e = a1 === undefined ? TAU : a1, k = n || 40;
    for (let i = 0; i <= k; i++) { const a = s + (e - s) * i / k; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    if (a1 === undefined) out.pop();
    return out;
  }
  function rbox(x, y, w, h, r) {
    return oval(x + w - r, y + r, r, r, 5, -TAU / 4, 0).concat(oval(x + w - r, y + h - r, r, r, 5, 0, TAU / 4),
      oval(x + r, y + h - r, r, r, 5, TAU / 4, TAU / 2), oval(x + r, y + r, r, r, 5, TAU / 2, TAU * 0.75));
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function grab(fn) {
    const prev = g, save = [bx0, by0, bx1, by1, ox, oy], buf = pool.pop() || new Uint32Array(N * N);
    g = buf; ox = 0; oy = 0; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], c = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - N * 3 - 2] || buf[i - N * 2 - 1])) sh.push(i);
      }
    }
    const box = [bx0, by0, bx1, by1];
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; [bx0, by0, bx1, by1, ox, oy] = save;
    return { idx, c, ol, sh, box };
  }
  function blit(L, dx, dy, edge, shadow) {
    const d = (dy + oy) * N + dx + ox, E = edge === "" ? 0 : col(edge || "#2a1a34");
    if (E && shadow !== false) for (const i of L.sh) { const v = g[i + d]; if (v) g[i + d] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (E) for (const i of L.ol) if (g[i + d]) g[i + d] = E;
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.c[k];
    bx0 = Math.min(bx0, L.box[0] + dx + ox); by0 = Math.min(by0, L.box[1] + dy + oy);
    bx1 = Math.max(bx1, L.box[2] + dx + ox); by1 = Math.max(by1, L.box[3] + dy + oy);
  }
  function part(fn, edge, shadow) { blit(grab(fn), 0, 0, edge, shadow); }
  function keep(key, dx, dy, fn, edge, shadow) { blit(cache[key] || (cache[key] = grab(fn)), dx, dy, edge, shadow); }
  // 輪郭処理の後に重ねる演出（光・湯気など）
  function fx(fn, edge) { post.push([grab(fn), edge]); }
  function star(x, y, r, tip, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    fx(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? tip || "#ffd95a" : "#ffffff"; put(x + i, y, col(c)); put(x, y + i, col(c)); }
      const k = Math.max(1, Math.round(r / 4));
      for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) put(x + i, y + j, col(Math.abs(i) + Math.abs(j) > k ? tip || "#ffd95a" : "#ffffff"));
    }, edge || "#8a5a3c");
  }
  function twinkle(f, at, x, y, r, tip, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.6) / 10.4 * Math.PI), tip, edge);
  }
  function ink(c) { return (0xff000000 | ((34 + (c >>> 16 & 255) * 0.2) << 16) | ((14 + (c >>> 8 & 255) * 0.16) << 8) | (24 + (c & 255) * 0.2)) >>> 0; }
  function flush() {
    screen.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = main[i];
        if (!c) { const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N]; if (n) c = ink(n); }
        screen[i] = c;
      }
    }
    for (const [L, edge] of post) {
      if (edge) { const E = col(edge); for (const i of L.ol) { const x = i % N, y = i / N | 0; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[i] = E; } }
      for (let k = 0; k < L.idx.length; k++) screen[L.idx[k]] = L.c[k];
    }
    ctx.putImageData(image, 0, 0);
  }

  const GOLD = M("6e3a10 a8651a d9981f f6c945 ffec8c fffbe0", TX.soft, 1);
  const NAVY = M("101330 1a2250 263370 364a92 5470b8", TX.soft, 0.5);
  const RED = M("5a1024 8e1c30 c42e3c e85250 ff8a74", TX.weave);
  const PARCH = M("9a7448 c8a470 e8cc96 fbe9bc fff8dc", TX.speck);
  const GEM = M("0e5470 148ca0 28c4c4 7cf0dc e4fff6", null, 1);
  const DIG = { "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "4": "101101111001001", "8": "111101111101111", "m": "000000111111101", "N": "101111111111101", "E": "111100111100111", "W": "101101111111101" };
  function word(s, x, y, k, c) {
    for (let n = 0; n < s.length; n++) for (let i = 0; i < 15; i++) if (DIG[s[n]][i] === "1") rect(x + n * 4 * k + (i % 3) * k, y + Math.floor(i / 3) * k, k, k, c);
  }
  function scene(f, a) {
    const mx = 82 + Math.round(46 * Math.sin(a));
    const near = Math.max(0, 1 - Math.abs(mx - 82) / 18);
    // 両端のリボン
    keep("tails", 0, 0, () => {
      for (const s of [-1, 1]) {
        const X = v => 82 + s * v;
        part(() => {
          poly([[X(48), 82], [X(66), 90], [X(62), 96], [X(64), 108], [X(44), 98]], RED, 4, 0.45);
          line(X(50), 88, X(62), 100, "#f6c945");
        }, "#2c0814");
      }
    });
    // 方位盤
    keep("medal", 0, 0, () => {
      part(() => {
        for (let k = 0; k < 8; k++) {
          const t = k * TAU / 8 - TAU / 4, L = k % 2 ? 27 : 34;
          poly([[82 + Math.cos(t) * L, 48 + Math.sin(t) * L], [82 + Math.cos(t + 0.45) * 17, 48 + Math.sin(t + 0.45) * 17], [82 + Math.cos(t - 0.45) * 17, 48 + Math.sin(t - 0.45) * 17]], GOLD, 3, 0.6);
        }
        ball(82, 48, 23, 23, GOLD);
        ball(82, 48, 18, 18, M("4a2c14 9a7448 d8b880 f4e2b4 fff6da", TX.speck));
        for (let k = 0; k < 24; k++) { const t = k * TAU / 24; dot(82 + Math.cos(t) * 15, 48 + Math.sin(t) * 15, k % 6 ? 0.4 : 1.2, "#5a3418"); }
      });
    });
    part(() => {
      const t = -TAU / 4 + Math.sin(a) * 1.15, c = Math.cos(t), s = Math.sin(t);
      poly([[82 + c * 15, 48 + s * 15], [82 - s * 4, 48 + c * 4], [82 + s * 4, 48 - c * 4]], RED, 2, 0.7);
      poly([[82 - c * 13, 48 - s * 13], [82 - s * 4, 48 + c * 4], [82 + s * 4, 48 - c * 4]], NAVY, 2, 0.8);
      ball(82, 48, 3, 3, GOLD);
    }, "#2a1608");
    // 帯
    keep("bar", 0, 0, () => {
      part(() => { poly(rbox(18, 68, 129, 28, 9), GOLD, 5, 0.56); }, "#3a1c08");
      part(() => {
        poly(rbox(23, 73, 119, 18, 5), NAVY, 3, 0.4);
        for (let y = 74; y < 79; y++) for (let x = 28; x < 137; x++) if ((x + y) % (y - 72) === 0) put(x, y, col("#5470b8"));
        for (let x = 33; x <= 131; x += 7) line(x, 86, x, (x - 33) % 28 ? 88 : 83, "#8ea8e0");
        word("W", 33, 75, 1, "#c8d8ff"); word("N", 81, 75, 1, "#ffec8c"); word("E", 129, 75, 1, "#c8d8ff");
      }, "#4a2a0c");
      for (const x of [20, 145]) part(() => { ball(x, 82, 8, 16, GOLD); ball(x, 82, 4, 6, RED); });
      for (const x of [52, 112]) part(() => { ball(x, 70, 3, 3, GEM); ball(x, 94, 3, 3, GEM); });
    });
    // 中央の目盛り
    part(() => { poly([[76, 62], [88, 62], [82, 71]], near > 0.6 ? GOLD : PARCH, 2, 0.75); }, "#3a1c08");
    // 菱形の目標印
    const R = 12 + Math.round(3 * near);
    part(() => {
      poly([[mx, 82 - R - 2], [mx + R, 82], [mx, 82 + R + 2], [mx - R, 82]], GOLD, 4, 0.66);
      poly([[mx, 82 - R + 4], [mx + R - 5, 82], [mx, 82 + R - 4], [mx - R + 5, 82]], GEM, 4, 0.55 + near * 0.35);
      line(mx - 3, 80, mx, 76, "#ffffff", 2);
    }, "#2a1608");
    // 距離札
    keep("plate", 0, 0, () => {
      part(() => { line(70, 96, 70, 106, "#d9981f", 2); line(94, 96, 94, 106, "#d9981f", 2); }, "#3a1c08");
      part(() => {
        poly(rbox(56, 105, 53, 22, 5), GOLD, 3, 0.55);
        poly(rbox(59, 108, 47, 16, 3), PARCH, 2, 0.68);
        word("120m", 68, 111, 2, "#4a2410");
      }, "#3a1c08");
    });
    // 光の演出
    twinkle(f, 0, mx, 80, 24, "#ffe45c", "#a8651a");
    twinkle(f, 24, mx, 80, 24, "#ffe45c", "#a8651a");
    if (near > 0.5) {
      const R2 = 17 + Math.round((1 - near) * 14);
      fx(() => { for (let k = 0; k < 8; k++) { const t = k * TAU / 8 + TAU / 16; line(82 + Math.cos(t) * R2, 82 + Math.sin(t) * R2, 82 + Math.cos(t) * (R2 + 5), 82 + Math.sin(t) * (R2 + 5), "#fff4a8", 2); } }, "#a8651a");
    }
    twinkle(f, 13, 98, 33, 6);
    twinkle(f, 37, 28, 70, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return quest_compass_ribbon_hi;
},
function(){
const stone_mill_bakery_hi = (() => {
  // 石臼粉ひき小屋のパン店　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, post = [], HC = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function col(c) { if (typeof c === "number") return c; let v = HC[c]; if (v === undefined) v = HC[c] = hx(c); return v; }
  function mix(a, b, t) {
    const r = a & 255, gg = a >>> 8 & 255, bb = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >>> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >>> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い色から明るい色の順に並べ、中間色を補う
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => hx("#" + h)), r = [];
    for (let i = 0; i < s.length; i++) { r.push(s[i]); if (i < s.length - 1) r.push(mix(s[i], s[i + 1], 0.5)); }
    return { r, tex: tex || null, spec: spec || 0 };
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
  function grainAt(x, y) {
    const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5, b = w - Math.floor(w);
    return (b < 0.14 ? -0.16 : b < 0.28 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12;
  }
  const TX = {
    wood: grainAt,
    woodV: (x, y) => grainAt(y, x),
    fur: (x, y) => (noise(x * 0.7 + y * 0.25, y * 0.28) - 0.5) * 0.36 + (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0),
    weave: (x, y) => (((x & 3) < 2) !== ((y & 3) < 2) ? -0.055 : 0.045) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.2 + (hash(x, y) > 0.95 ? 0.14 : hash(x, y) < 0.04 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.08, y * 0.75) - 0.5) * 0.18,
    soft: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.09
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // m は 色文字列 / 素材 / (x,y)=>それら のいずれか
  function paint(x, y, m, t) {
    if (typeof m === "function") m = m(x, y);
    if (!m) return;
    if (!m.r) { put(x, y, col(m)); return; }
    const n = m.r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    put(x, y, m.r[k < 0 ? 0 : k >= n ? n - 1 : k]);
  }
  // 左上光源の楕円体
  function ball(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) {
      for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (nx * 0.5 + ny * 0.7 > 0.56 && d > 0.7) t += 0.14;
        const s = m.spec;
        if (s) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * s; }
        paint(x, y, m, t);
      }
    }
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (ny > 0.45 && d > 0.7) t += 0.12;
        if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  // 面取り付き多角形。bev=面取り幅 base=基準の明るさ
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * r[1] - r[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, E = [];
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length], ex = r[0] - q[0], ey = r[1] - q[1], len = Math.hypot(ex, ey);
      if (len > 0.01) E.push([q[0], q[1], ex, ey, len * len, ey / len * sg, -ex / len * sg]);
    }
    const flat = typeof m === "string";
    const B = bev === undefined ? 3 : bev, T = base === undefined ? 0.56 : base;
    const fn = typeof T === "function";
    for (let y = Math.ceil(b); y <= d; y++) {
      const xs = [], sy = y + 0.01, near = [];
      if (B > 0) for (const e of E) if (y > Math.min(e[1], e[1] + e[3]) - B && y < Math.max(e[1], e[1] + e[3]) + B) near.push(e);
      for (const e of E) if ((e[1] > sy) !== (e[1] + e[3] > sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= xs[k + 1] + 0.3; x++) {
          if (flat) { put(x, y, col(m)); continue; }
          if (fn) { paint(x, y, m, T(x, y)); continue; }
          let t = T - ((x - a) / (c - a || 1) - 0.5) * 0.24 - ((y - b) / (d - b || 1) - 0.5) * 0.32;
          if (B > 0) {
            let best = B * B, lit = 0;
            for (const e of near) {
              let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = x - e[0] - s * e[2], qy = y - e[1] - s * e[3], dist = qx * qx + qy * qy;
              if (dist < best) { best = dist; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            t += (1 - Math.sqrt(best) / B) * lit * 0.4;
          }
          paint(x, y, m, t);
        }
      }
    }
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) { const t = fn(x, y); if (t !== null) paint(x, y, m, t); }
  }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n - h), Y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (k < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.8) put(X + a, Y + b, v);
    }
  }
  function dot(x, y, r, c) {
    const v = col(c);
    for (let j = Math.ceil(y - r); j <= y + r; j++) for (let i = Math.ceil(x - r); i <= x + r; i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r + 0.2) put(i, j, v);
  }
  function oval(cx, cy, rx, ry, n, a0, a1) {
    const out = [], s = a0 || 0, e = a1 === undefined ? TAU : a1, k = n || 40;
    for (let i = 0; i <= k; i++) { const a = s + (e - s) * i / k; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    if (a1 === undefined) out.pop();
    return out;
  }
  function rbox(x, y, w, h, r) {
    return oval(x + w - r, y + r, r, r, 5, -TAU / 4, 0).concat(oval(x + w - r, y + h - r, r, r, 5, 0, TAU / 4),
      oval(x + r, y + h - r, r, r, 5, TAU / 4, TAU / 2), oval(x + r, y + r, r, r, 5, TAU / 2, TAU * 0.75));
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function grab(fn) {
    const prev = g, save = [bx0, by0, bx1, by1, ox, oy], buf = pool.pop() || new Uint32Array(N * N);
    g = buf; ox = 0; oy = 0; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], c = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - N * 3 - 2] || buf[i - N * 2 - 1])) sh.push(i);
      }
    }
    const box = [bx0, by0, bx1, by1];
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; [bx0, by0, bx1, by1, ox, oy] = save;
    return { idx, c, ol, sh, box };
  }
  function blit(L, dx, dy, edge, shadow) {
    const d = (dy + oy) * N + dx + ox, E = edge === "" ? 0 : col(edge || "#2a1a34");
    if (E && shadow !== false) for (const i of L.sh) { const v = g[i + d]; if (v) g[i + d] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (E) for (const i of L.ol) if (g[i + d]) g[i + d] = E;
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.c[k];
    bx0 = Math.min(bx0, L.box[0] + dx + ox); by0 = Math.min(by0, L.box[1] + dy + oy);
    bx1 = Math.max(bx1, L.box[2] + dx + ox); by1 = Math.max(by1, L.box[3] + dy + oy);
  }
  function part(fn, edge, shadow) { blit(grab(fn), 0, 0, edge, shadow); }
  function keep(key, dx, dy, fn, edge, shadow) { blit(cache[key] || (cache[key] = grab(fn)), dx, dy, edge, shadow); }
  // 輪郭処理の後に重ねる演出（光・湯気など）
  function fx(fn, edge) { post.push([grab(fn), edge]); }
  function star(x, y, r, tip, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    fx(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? tip || "#ffd95a" : "#ffffff"; put(x + i, y, col(c)); put(x, y + i, col(c)); }
      const k = Math.max(1, Math.round(r / 4));
      for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) put(x + i, y + j, col(Math.abs(i) + Math.abs(j) > k ? tip || "#ffd95a" : "#ffffff"));
    }, edge || "#8a5a3c");
  }
  function twinkle(f, at, x, y, r, tip, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.6) / 10.4 * Math.PI), tip, edge);
  }
  function ink(c) { return (0xff000000 | ((34 + (c >>> 16 & 255) * 0.2) << 16) | ((14 + (c >>> 8 & 255) * 0.16) << 8) | (24 + (c & 255) * 0.2)) >>> 0; }
  function flush() {
    screen.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = main[i];
        if (!c) { const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N]; if (n) c = ink(n); }
        screen[i] = c;
      }
    }
    for (const [L, edge] of post) {
      if (edge) { const E = col(edge); for (const i of L.ol) { const x = i % N, y = i / N | 0; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[i] = E; } }
      for (let k = 0; k < L.idx.length; k++) screen[L.idx[k]] = L.c[k];
    }
    ctx.putImageData(image, 0, 0);
  }

  const STONE = M("4a4452 6e6672 948a90 b9aea8 dcd2c2 f2ead8", TX.stone);
  const ROOF = M("4a1a1c 74282a a23c32 cc5a3e ea8456", TX.speck);
  const WOOD = M("321a10 55301a 7c4a26 a66c36 cc9452", TX.woodV);
  const WHEEL = M("3a200e 633a18 8e5a28 b88040 dcaa66", TX.wood);
  const WATER = M("1c5a94 2e86c0 5ab8e2 9ee2f4 e4fbff", TX.soft);
  const GLOW = M("b8541a e8861e ffb52e ffd85a fff2a8", TX.soft);
  const SMOKE = M("aeb0c4 d4d6e4 eff0f8 ffffff", TX.soft);
  const BREAD = M("7a3a10 b0601c d88c2e f2b855 ffdc8c", TX.speck);
  function stones(x0, y0, x1, y1) {
    rect(x0, y0, x1 - x0, y1 - y0, "#5a505c");
    for (let r = 0, y = y0; y < y1; r++, y += 9) {
      for (let x = x0 - (r % 2) * 7, i = 0; x < x1; i++) {
        const w = 10 + Math.floor(hash(r, i) * 8), a = Math.max(x0, x), b = Math.min(x1, x + w);
        if (b - a > 3) poly(rbox(a, y, b - a - 1, Math.min(8, y1 - y), 2), STONE, 3, 0.4 + hash(i, r + 9) * 0.28);
        x += w;
      }
    }
  }
  function lamp(x, y, w, h) {
    part(() => {
      poly(oval(x + w / 2, y + w / 2, w / 2 + 3, w / 2 + 3, 16, TAU / 2, TAU).concat([[x + w + 3, y + h + 3], [x - 3, y + h + 3]]), WOOD, 2, 0.55);
      const arch = oval(x + w / 2, y + w / 2, w / 2, w / 2, 16, TAU / 2, TAU).concat([[x + w, y + h], [x, y + h]]);
      poly(arch, GLOW, 3, 0.72);
      line(x + w / 2, y + 1, x + w / 2, y + h, "#55301a", 2); line(x, y + h * 0.55, x + w, y + h * 0.55, "#55301a", 2);
      poly(rbox(x - 4, y + h + 1, w + 9, 4, 1), STONE, 2, 0.7);
    }, "#2a140c");
  }
  function scene(f, a) {
    // 煙
    for (let i = 0; i < 4; i++) {
      const ph = (f / 48 + i / 4) % 1;
      const x = 112 + Math.sin(ph * 6) * 4 + ph * 12, y = 36 - ph * 22, r = 3.5 + Math.sin(ph * Math.PI * 0.85) * 6;
      fx(() => { ball(x, y, r, r * 0.86, SMOKE); ball(x + r * 0.6, y + r * 0.2, r * 0.6, r * 0.55, SMOKE); }, "#8d89a8");
    }
    keep("house", 0, 0, () => {
      part(() => {
        stones(103, 38, 120, 72);
        poly(rbox(100, 36, 23, 6, 2), STONE, 2, 0.66);
      }, "#2a2030");
      part(() => { poly([[44, 140], [44, 82], [89, 44], [136, 82], [136, 140]], "#5a505c"); stones(44, 80, 136, 140); }, "#2a2030");
      part(() => {
        poly([[56, 80], [89, 54], [123, 80]], M("9a7448 c8a470 e8cc96 fbe9bc", TX.speck), 0, 0.66);
        line(89, 56, 89, 80, "#633a18", 3); line(68, 72, 89, 80, "#7c4a26", 3); line(111, 72, 89, 80, "#7c4a26", 3);
      }, "#3a2010");
      lamp(83, 60, 12, 14);
      part(() => { cap(46, 82, 134, 82, 3, 3, WOOD); });
      // 屋根の板
      for (const s of [-1, 1]) {
        part(() => {
          poly([[89, 34], [89 + s * 56, 80], [89 + s * 52, 89], [89, 50]], ROOF, 3, s < 0 ? 0.66 : 0.46);
          for (let r = 1; r < 8; r++) {
            const u = r / 8, x = 89 + s * 55 * u, y = 34 + 46 * u;
            line(x, y + 2, x - s * 2, y + 14 - u * 5, "#4a1a1c", 1);
            line(x - s * 2, y + 14 - u * 5, x + s * 5, y + 16 - u * 5, "#ea8456", 1);
          }
          line(89, 36, 89 + s * 55, 81, "#f4a070", 2);
        }, "#2a0c10");
      }
      part(() => { cap(89, 33, 89, 37, 4, 4, ROOF); });
      part(() => {
        poly(oval(75, 108, 13, 13, 16, TAU / 2, TAU).concat([[88, 140], [62, 140]]), STONE, 3, 0.7);
        poly(oval(75, 109, 10, 10, 16, TAU / 2, TAU).concat([[85, 140], [65, 140]]), WOOD, 3, 0.55);
        for (const x of [70, 75, 80]) line(x, 101, x, 139, "#321a10");
        line(66, 115, 84, 115, "#2c2830", 2); line(66, 130, 84, 130, "#2c2830", 2);
        dot(81, 123, 2, "#ffd85a");
      }, "#2a140c");
      lamp(104, 102, 18, 18);
      part(() => { line(98, 90, 98, 95, "#2c2830", 2); line(124, 90, 124, 95, "#2c2830", 2); poly(rbox(94, 93, 34, 6, 2), WOOD, 2, 0.6); ball(105, 90, 8, 5, BREAD); ball(119, 90, 7, 5, BREAD); for (const x of [102, 106, 110]) line(x, 87, x - 2, 91, "#ffdc8c"); line(117, 87, 115, 91, "#ffdc8c"); line(122, 87, 120, 91, "#ffdc8c"); }, "#3a1808");
      part(() => { ball(132, 134, 10, 9, BREAD); line(127, 130, 131, 136, "#ffdc8c", 2); line(134, 129, 137, 134, "#ffdc8c", 2); });
      part(() => { cap(30, 143, 140, 143, 4, 4, STONE); });
    });
    // 水路
    part(() => {
      cap(14, 71, 34, 77, 3, 3, WHEEL);
    });
    // 水車
    const R = 29, cx = 37, cy = 108, t0 = a / 4;
    part(() => {
      for (let k = 0; k < 8; k++) {
        const t = t0 + k * TAU / 8;
        cap(cx, cy, cx + Math.cos(t) * R, cy + Math.sin(t) * R, 2.5, 2.5, WHEEL);
        poly(rot([[cx + R - 3, cy - 3], [cx + R + 6, cy - 6], [cx + R + 6, cy + 3], [cx + R - 3, cy + 3]], cx, cy, t), WHEEL, 2, 0.6);
      }
      area(cx - R, cy - R, cx + R, cy + R, WHEEL, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        return d > R || d < R - 6 ? null : 0.55 - (x - cx + y - cy) / R * 0.28;
      });
      ball(cx, cy, 7, 7, WHEEL);
      ball(cx, cy, 3, 3, M("2c2830 565060 8a8496 c4c0d0", null, 1));
    }, "#1e0e06");
    // 落ちる水
    part(() => {
      area(27, 74, 37, 92, WATER, (x, y) => {
        const c = 30 + (y - 74) * 0.12;
        return Math.abs(x - c) > 2.6 ? null : 0.45 + (((y - f) % 8 + 8) % 8 < 3 ? 0.45 : 0) - (x - c) * 0.05;
      });
    }, "#1c5a94");
    part(() => {
      area(12, 134, 62, 148, WATER, (x, y) => {
        const d = ((x - 37) / 25) ** 2 + ((y - 141) / 6.5) ** 2;
        return d > 1 ? null : 0.4 + (Math.sin((x * 0.7) + y - a * 3) > 0.7 ? 0.45 : 0) + (141 - y) * 0.03;
      });
    }, "#123a66");
    for (let i = 0; i < 4; i++) {
      const ph = (f / 16 + i / 4) % 1;
      dot(Math.round(37 + (i - 1.5) * 9 * (0.4 + ph)), Math.round(137 - Math.sin(ph * Math.PI) * 8), ph < 0.5 ? 1.5 : 1, "#e4fbff");
    }
    twinkle(f, 4, 92, 66, 5);
    twinkle(f, 28, 118, 108, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return stone_mill_bakery_hi;
},
function(){
const crystal_buckler_shield_hi = (() => {
  // 蒼水晶の小円盾バックラー　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, post = [], HC = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function col(c) { if (typeof c === "number") return c; let v = HC[c]; if (v === undefined) v = HC[c] = hx(c); return v; }
  function mix(a, b, t) {
    const r = a & 255, gg = a >>> 8 & 255, bb = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >>> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >>> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い色から明るい色の順に並べ、中間色を補う
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => hx("#" + h)), r = [];
    for (let i = 0; i < s.length; i++) { r.push(s[i]); if (i < s.length - 1) r.push(mix(s[i], s[i + 1], 0.5)); }
    return { r, tex: tex || null, spec: spec || 0 };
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
  function grainAt(x, y) {
    const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5, b = w - Math.floor(w);
    return (b < 0.14 ? -0.16 : b < 0.28 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12;
  }
  const TX = {
    wood: grainAt,
    woodV: (x, y) => grainAt(y, x),
    fur: (x, y) => (noise(x * 0.7 + y * 0.25, y * 0.28) - 0.5) * 0.36 + (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0),
    weave: (x, y) => (((x & 3) < 2) !== ((y & 3) < 2) ? -0.055 : 0.045) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.2 + (hash(x, y) > 0.95 ? 0.14 : hash(x, y) < 0.04 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.08, y * 0.75) - 0.5) * 0.18,
    soft: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.09
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // m は 色文字列 / 素材 / (x,y)=>それら のいずれか
  function paint(x, y, m, t) {
    if (typeof m === "function") m = m(x, y);
    if (!m) return;
    if (!m.r) { put(x, y, col(m)); return; }
    const n = m.r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    put(x, y, m.r[k < 0 ? 0 : k >= n ? n - 1 : k]);
  }
  // 左上光源の楕円体
  function ball(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) {
      for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (nx * 0.5 + ny * 0.7 > 0.56 && d > 0.7) t += 0.14;
        const s = m.spec;
        if (s) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * s; }
        paint(x, y, m, t);
      }
    }
  }
  // 面取り付き多角形。bev=面取り幅 base=基準の明るさ
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * r[1] - r[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, E = [];
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length], ex = r[0] - q[0], ey = r[1] - q[1], len = Math.hypot(ex, ey);
      if (len > 0.01) E.push([q[0], q[1], ex, ey, len * len, ey / len * sg, -ex / len * sg]);
    }
    const flat = typeof m === "string";
    const B = bev === undefined ? 3 : bev, T = base === undefined ? 0.56 : base;
    const fn = typeof T === "function";
    for (let y = Math.ceil(b); y <= d; y++) {
      const xs = [], sy = y + 0.01, near = [];
      if (B > 0) for (const e of E) if (y > Math.min(e[1], e[1] + e[3]) - B && y < Math.max(e[1], e[1] + e[3]) + B) near.push(e);
      for (const e of E) if ((e[1] > sy) !== (e[1] + e[3] > sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= xs[k + 1] + 0.3; x++) {
          if (flat) { put(x, y, col(m)); continue; }
          if (fn) { paint(x, y, m, T(x, y)); continue; }
          let t = T - ((x - a) / (c - a || 1) - 0.5) * 0.24 - ((y - b) / (d - b || 1) - 0.5) * 0.32;
          if (B > 0) {
            let best = B * B, lit = 0;
            for (const e of near) {
              let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = x - e[0] - s * e[2], qy = y - e[1] - s * e[3], dist = qx * qx + qy * qy;
              if (dist < best) { best = dist; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            t += (1 - Math.sqrt(best) / B) * lit * 0.4;
          }
          paint(x, y, m, t);
        }
      }
    }
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) { const t = fn(x, y); if (t !== null) paint(x, y, m, t); }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n - h), Y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (k < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.8) put(X + a, Y + b, v);
    }
  }
  function dot(x, y, r, c) {
    const v = col(c);
    for (let j = Math.ceil(y - r); j <= y + r; j++) for (let i = Math.ceil(x - r); i <= x + r; i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r + 0.2) put(i, j, v);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function grab(fn) {
    const prev = g, save = [bx0, by0, bx1, by1, ox, oy], buf = pool.pop() || new Uint32Array(N * N);
    g = buf; ox = 0; oy = 0; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], c = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - N * 3 - 2] || buf[i - N * 2 - 1])) sh.push(i);
      }
    }
    const box = [bx0, by0, bx1, by1];
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; [bx0, by0, bx1, by1, ox, oy] = save;
    return { idx, c, ol, sh, box };
  }
  function blit(L, dx, dy, edge, shadow) {
    const d = (dy + oy) * N + dx + ox, E = edge === "" ? 0 : col(edge || "#2a1a34");
    if (E && shadow !== false) for (const i of L.sh) { const v = g[i + d]; if (v) g[i + d] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (E) for (const i of L.ol) if (g[i + d]) g[i + d] = E;
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.c[k];
    bx0 = Math.min(bx0, L.box[0] + dx + ox); by0 = Math.min(by0, L.box[1] + dy + oy);
    bx1 = Math.max(bx1, L.box[2] + dx + ox); by1 = Math.max(by1, L.box[3] + dy + oy);
  }
  function part(fn, edge, shadow) { blit(grab(fn), 0, 0, edge, shadow); }
  function keep(key, dx, dy, fn, edge, shadow) { blit(cache[key] || (cache[key] = grab(fn)), dx, dy, edge, shadow); }
  // 輪郭処理の後に重ねる演出（光・湯気など）
  function fx(fn, edge) { post.push([grab(fn), edge]); }
  function star(x, y, r, tip, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    fx(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? tip || "#ffd95a" : "#ffffff"; put(x + i, y, col(c)); put(x, y + i, col(c)); }
      const k = Math.max(1, Math.round(r / 4));
      for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) put(x + i, y + j, col(Math.abs(i) + Math.abs(j) > k ? tip || "#ffd95a" : "#ffffff"));
    }, edge || "#8a5a3c");
  }
  function twinkle(f, at, x, y, r, tip, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.6) / 10.4 * Math.PI), tip, edge);
  }
  function ink(c) { return (0xff000000 | ((34 + (c >>> 16 & 255) * 0.2) << 16) | ((14 + (c >>> 8 & 255) * 0.16) << 8) | (24 + (c & 255) * 0.2)) >>> 0; }
  function flush() {
    screen.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = main[i];
        if (!c) { const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N]; if (n) c = ink(n); }
        screen[i] = c;
      }
    }
    for (const [L, edge] of post) {
      if (edge) { const E = col(edge); for (const i of L.ol) { const x = i % N, y = i / N | 0; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[i] = E; } }
      for (let k = 0; k < L.idx.length; k++) screen[L.idx[k]] = L.c[k];
    }
    ctx.putImageData(image, 0, 0);
  }

  const SILVER = M("2e3450 525c7c 848fae b8c3d8 e4ebf6 ffffff", TX.brush, 1);
  const STEEL = M("1c2038 2e3656 465076 66729a 8c9abc", TX.brush, 0.6);
  const CRY = M("0c2266 143ca0 1e66d4 30a0f0 72d8fc d8faff", null, 1);
  const CX = 82, CY = 82;
  function hex(r, sq) { const p = []; for (let k = 0; k < 6; k++) { const t = k * TAU / 6 - TAU / 4; p.push([CX + Math.cos(t) * r * (sq || 1), CY + Math.sin(t) * r]); } return p; }
  function scene(f, a) {
    const bob = Math.round(3 * Math.sin(a));
    keep("shield", 0, bob, () => {
      part(() => {
        ball(CX, CY, 61, 61, SILVER);
      }, "#161428");
      // 縁の溝と内側の盤
      part(() => { area(CX - 52, CY - 52, CX + 52, CY + 52, SILVER, (x, y) => { const d = Math.hypot(x - CX, y - CY); return d > 51 || d < 47 ? null : 0.45 + (x - CX + y - CY) / 150; }); }, "#2e3450");
      part(() => {
        ball(CX, CY, 46, 46, STEEL);
        for (let k = 0; k < 6; k++) {
          const t = k * TAU / 6 - TAU / 4;
          for (let r = 31; r < 45; r++) { dot(CX + Math.cos(t + 0.52) * r, CY + Math.sin(t + 0.52) * r, 0.5, "#1c2038"); }
          poly([[CX + Math.cos(t) * 44, CY + Math.sin(t) * 44], [CX + Math.cos(t + 0.16) * 33, CY + Math.sin(t + 0.16) * 33], [CX + Math.cos(t - 0.16) * 33, CY + Math.sin(t - 0.16) * 33]], SILVER, 3, 0.6);
        }
      }, "#141830");
      for (let k = 0; k < 12; k++) {
        const t = k * TAU / 12 - TAU / 4 + TAU / 24;
        part(() => ball(CX + Math.cos(t) * 55, CY + Math.sin(t) * 55, 3.6, 3.6, SILVER), "#2e3450");
      }
      part(() => { poly(hex(34), SILVER, 6, 0.58); }, "#141830");
      part(() => {
        const o = hex(28), i = hex(15);
        for (let k = 0; k < 6; k++) poly([o[k], o[(k + 1) % 6], i[(k + 1) % 6], i[k]], CRY, 2, [0.62, 0.42, 0.24, 0.34, 0.55, 0.78][k]);
        poly(i, CRY, 4, 0.62);
        for (let k = 0; k < 6; k++) { line(o[k][0], o[k][1], i[k][0], i[k][1], "#72d8fc"); line(i[k][0], i[k][1], i[(k + 1) % 6][0], i[(k + 1) % 6][1], "#72d8fc"); }
        line(CX - 9, CY - 4, CX - 2, CY - 11, "#ffffff", 3); line(CX - 10, CY + 2, CX - 9, CY + 1, "#ffffff", 2);
        line(CX + 4, CY + 11, CX + 9, CY + 6, "#d8faff", 2);
      }, "#081448");
      for (const [x, y] of hex(31)) part(() => ball(x, y, 3, 3, CRY), "#141830");
    });
    // 表面を横切る魔法の膜
    const s = -100 + (f % 24) * 12;
    for (let y = CY - 58; y <= CY + 58; y++) {
      for (let x = CX - 58; x <= CX + 58; x++) {
        const dx = x - CX, dy = y - CY;
        if (dx * dx + dy * dy > 57 * 57) continue;
        const d = dx + dy * 0.6 - s + Math.sin(dy * 0.16 + a * 2) * 4;
        if (d < 0 || d > 22) continue;
        const i = (y + bob) * N + x, c = main[i];
        if (!c) continue;
        const k = d > 17 ? 0.8 : d > 12 ? 0.55 : (x + y) % 2 ? 0.35 : 0.12;
        main[i] = mix(c, col(d > 17 ? "#d8fbff" : "#48c8ff"), k);
      }
    }
    twinkle(f, 2, CX - 33, CY - 34 + bob, 12, "#a8ecff", "#1e66d4");
    twinkle(f, 14, CX + 17, CY - 14 + bob, 9, "#a8ecff", "#1e66d4");
    twinkle(f, 28, CX + 42, CY + 25 + bob, 10, "#a8ecff", "#1e66d4");
    for (let i = 0; i < 6; i++) {
      const ph = (f / 48 + i / 6) % 1, x = Math.round(CX + (i % 2 ? 64 : -64) + Math.sin(ph * 6 + i) * 3), y = Math.round(CY + 40 - ph * 80 + (i % 3) * 6);
      if (ph > 0.08 && ph < 0.9) fx(() => { dot(x, y, 1.5, "#a8ecff"); put(x, y - 1, col("#ffffff")); }, "#1e66d4");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return crystal_buckler_shield_hi;
},
function(){
const blooming_magnolia_twig_hi = (() => {
  // ふっくら白木蓮の枝　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, post = [], HC = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function col(c) { if (typeof c === "number") return c; let v = HC[c]; if (v === undefined) v = HC[c] = hx(c); return v; }
  function mix(a, b, t) {
    const r = a & 255, gg = a >>> 8 & 255, bb = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >>> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >>> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い色から明るい色の順に並べ、中間色を補う
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => hx("#" + h)), r = [];
    for (let i = 0; i < s.length; i++) { r.push(s[i]); if (i < s.length - 1) r.push(mix(s[i], s[i + 1], 0.5)); }
    return { r, tex: tex || null, spec: spec || 0 };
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
  function grainAt(x, y) {
    const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5, b = w - Math.floor(w);
    return (b < 0.14 ? -0.16 : b < 0.28 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12;
  }
  const TX = {
    wood: grainAt,
    woodV: (x, y) => grainAt(y, x),
    fur: (x, y) => (noise(x * 0.7 + y * 0.25, y * 0.28) - 0.5) * 0.36 + (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0),
    weave: (x, y) => (((x & 3) < 2) !== ((y & 3) < 2) ? -0.055 : 0.045) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.2 + (hash(x, y) > 0.95 ? 0.14 : hash(x, y) < 0.04 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.08, y * 0.75) - 0.5) * 0.18,
    soft: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.09
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // m は 色文字列 / 素材 / (x,y)=>それら のいずれか
  function paint(x, y, m, t) {
    if (typeof m === "function") m = m(x, y);
    if (!m) return;
    if (!m.r) { put(x, y, col(m)); return; }
    const n = m.r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    put(x, y, m.r[k < 0 ? 0 : k >= n ? n - 1 : k]);
  }
  // 左上光源の楕円体
  function ball(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) {
      for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (nx * 0.5 + ny * 0.7 > 0.56 && d > 0.7) t += 0.14;
        const s = m.spec;
        if (s) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * s; }
        paint(x, y, m, t);
      }
    }
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (ny > 0.45 && d > 0.7) t += 0.12;
        if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  // 面取り付き多角形。bev=面取り幅 base=基準の明るさ
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * r[1] - r[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, E = [];
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length], ex = r[0] - q[0], ey = r[1] - q[1], len = Math.hypot(ex, ey);
      if (len > 0.01) E.push([q[0], q[1], ex, ey, len * len, ey / len * sg, -ex / len * sg]);
    }
    const flat = typeof m === "string";
    const B = bev === undefined ? 3 : bev, T = base === undefined ? 0.56 : base;
    const fn = typeof T === "function";
    for (let y = Math.ceil(b); y <= d; y++) {
      const xs = [], sy = y + 0.01, near = [];
      if (B > 0) for (const e of E) if (y > Math.min(e[1], e[1] + e[3]) - B && y < Math.max(e[1], e[1] + e[3]) + B) near.push(e);
      for (const e of E) if ((e[1] > sy) !== (e[1] + e[3] > sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= xs[k + 1] + 0.3; x++) {
          if (flat) { put(x, y, col(m)); continue; }
          if (fn) { paint(x, y, m, T(x, y)); continue; }
          let t = T - ((x - a) / (c - a || 1) - 0.5) * 0.24 - ((y - b) / (d - b || 1) - 0.5) * 0.32;
          if (B > 0) {
            let best = B * B, lit = 0;
            for (const e of near) {
              let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = x - e[0] - s * e[2], qy = y - e[1] - s * e[3], dist = qx * qx + qy * qy;
              if (dist < best) { best = dist; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            t += (1 - Math.sqrt(best) / B) * lit * 0.4;
          }
          paint(x, y, m, t);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n - h), Y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (k < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.8) put(X + a, Y + b, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function hose(p, r0, r1, m) {
    const q = spline(p, 4), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, r, c) {
    const v = col(c);
    for (let j = Math.ceil(y - r); j <= y + r; j++) for (let i = Math.ceil(x - r); i <= x + r; i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r + 0.2) put(i, j, v);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function grab(fn) {
    const prev = g, save = [bx0, by0, bx1, by1, ox, oy], buf = pool.pop() || new Uint32Array(N * N);
    g = buf; ox = 0; oy = 0; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], c = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - N * 3 - 2] || buf[i - N * 2 - 1])) sh.push(i);
      }
    }
    const box = [bx0, by0, bx1, by1];
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; [bx0, by0, bx1, by1, ox, oy] = save;
    return { idx, c, ol, sh, box };
  }
  function blit(L, dx, dy, edge, shadow) {
    const d = (dy + oy) * N + dx + ox, E = edge === "" ? 0 : col(edge || "#2a1a34");
    if (E && shadow !== false) for (const i of L.sh) { const v = g[i + d]; if (v) g[i + d] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (E) for (const i of L.ol) if (g[i + d]) g[i + d] = E;
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.c[k];
    bx0 = Math.min(bx0, L.box[0] + dx + ox); by0 = Math.min(by0, L.box[1] + dy + oy);
    bx1 = Math.max(bx1, L.box[2] + dx + ox); by1 = Math.max(by1, L.box[3] + dy + oy);
  }
  function part(fn, edge, shadow) { blit(grab(fn), 0, 0, edge, shadow); }
  function keep(key, dx, dy, fn, edge, shadow) { blit(cache[key] || (cache[key] = grab(fn)), dx, dy, edge, shadow); }
  // 輪郭処理の後に重ねる演出（光・湯気など）
  function fx(fn, edge) { post.push([grab(fn), edge]); }
  function star(x, y, r, tip, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    fx(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? tip || "#ffd95a" : "#ffffff"; put(x + i, y, col(c)); put(x, y + i, col(c)); }
      const k = Math.max(1, Math.round(r / 4));
      for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) put(x + i, y + j, col(Math.abs(i) + Math.abs(j) > k ? tip || "#ffd95a" : "#ffffff"));
    }, edge || "#8a5a3c");
  }
  function twinkle(f, at, x, y, r, tip, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.6) / 10.4 * Math.PI), tip, edge);
  }
  function ink(c) { return (0xff000000 | ((34 + (c >>> 16 & 255) * 0.2) << 16) | ((14 + (c >>> 8 & 255) * 0.16) << 8) | (24 + (c & 255) * 0.2)) >>> 0; }
  function flush() {
    screen.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = main[i];
        if (!c) { const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N]; if (n) c = ink(n); }
        screen[i] = c;
      }
    }
    for (const [L, edge] of post) {
      if (edge) { const E = col(edge); for (const i of L.ol) { const x = i % N, y = i / N | 0; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[i] = E; } }
      for (let k = 0; k < L.idx.length; k++) screen[L.idx[k]] = L.c[k];
    }
    ctx.putImageData(image, 0, 0);
  }

  const BARK = M("24140e 3e261a 5c3b26 7e5636 a57a50", TX.stone);
  const PETAL = M("b08ca4 cfb4c6 e8d8e2 f8eff0 fffcf4 ffffff", TX.soft, 0.5);
  const BLUSH = M("8e3a6c b4588a d482a8 ecb0c6 f9d8e0", TX.soft);
  const CALYX = M("3c3414 5e5424 847838 b0a258 d4c884", TX.fur);
  const LEAF = M("143a20 215c2c 36803a 5aa648 8ec95c", TX.soft);
  const PISTIL = M("9a4a0c d07c14 f4b428 ffdc60 fff4b0", TX.speck);
  // 花びら1枚：付け根(x,y)から角度angへ
  function petal(x, y, ang, len, w, pink) {
    part(() => {
      const c = Math.cos(ang), s = Math.sin(ang);
      const P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
      const shape = spline([P(0, -w * 0.25), P(len * 0.35, -w * 0.82), P(len * 0.72, -w), P(len * 0.96, -w * 0.45), P(len, 0), P(len * 0.95, w * 0.5), P(len * 0.7, w), P(len * 0.35, w * 0.8), P(0, w * 0.25), P(0, -w * 0.25)], 5);
      poly(shape, (px, py) => {
        const u = ((px - x) * c + (py - y) * s) / len;
        return u < 0.22 + (B4[(py & 3) * 4 + (px & 3)] - 7.5) / 90 ? BLUSH : PETAL;
      }, 6, pink ? 0.54 : 0.68);
      curve([P(len * 0.12, 0), P(len * 0.45, w * 0.1), P(len * 0.74, 0)], "#d9bfd0");
      curve([P(len * 0.1, -w * 0.15), P(len * 0.4, -w * 0.45), P(len * 0.66, -w * 0.5)], "#e6d2de");
    }, "#6a3658");
  }
  function leaf(x, y, ang, len, w) {
    part(() => {
      const c = Math.cos(ang), s = Math.sin(ang);
      const P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
      poly(spline([P(0, 0), P(len * 0.3, -w), P(len * 0.68, -w * 0.82), P(len, 0), P(len * 0.66, w * 0.85), P(len * 0.3, w), P(0, 0)], 6), LEAF, 4, 0.52);
      line(...P(0, 0), ...P(len * 0.88, 0), "#b4dc74");
      for (let k = 1; k <= 3; k++) { const u = len * k * 0.2; line(...P(u, 0), ...P(u + len * 0.14, -w * 0.6), "#7cc056"); line(...P(u, 0), ...P(u + len * 0.14, w * 0.6), "#2a6c30"); }
    }, "#0c2616");
  }
  function bud(x, y, ang, h, sw) {
    const c = Math.cos(ang), s = Math.sin(ang);
    petal(x + c * 4, y + s * 4, ang - 0.14 + sw, h, h * 0.27, true);
    petal(x + c * 4, y + s * 4, ang + 0.18 + sw, h * 0.9, h * 0.22, false);
    part(() => {
      ball(x + c * 4, y + s * 4, 8, 6, CALYX, ang);
      for (const d of [-0.55, 0.05, 0.6]) cap(x + c * 3, y + s * 3, x + Math.cos(ang + d) * h * 0.55, y + Math.sin(ang + d) * h * 0.55, 3.2, 0.7, CALYX);
    }, "#241c08");
  }
  function bloom(X, Y, sw) {
    for (const [d, len, w] of [[-2.45, 46, 17], [-0.72, 46, 17], [-1.58, 52, 17]]) petal(X, Y, d + sw * 1.4, len, w, true);
    part(() => ball(X, Y - 14, 6, 13, PISTIL), "#6a3008");
    for (let k = -3; k <= 3; k++) part(() => { const x = X + k * 4, y = Y - 18 + Math.abs(k) * 2; line(X, Y - 2, x, y, "#c0486c", 2); dot(x, y, 1.6, "#ffd04c"); }, "#7a2c18");
    petal(X, Y, -3.05 + sw * 2, 41, 15, false);
    petal(X, Y, -0.1 + sw * 2, 41, 15, false);
    petal(X - 3, Y + 1, -2.2 + sw, 33, 15, false);
    petal(X + 3, Y + 1, -0.96 + sw, 33, 15, false);
    petal(X, Y + 3, -1.58 + sw * 0.6, 24, 16, false);
    part(() => { ball(X, Y + 4, 8, 6, CALYX); }, "#241c08");
  }
  function scene(f, a) {
    const L = Math.round(Math.sin(a) * 2), sw = L * 0.028, dy = Math.round(1.6 * Math.sin(a - 0.8));
    keep("twig", 0, 0, () => part(() => {
      hose([[18, 144], [38, 126], [52, 112], [66, 104], [78, 92]], 6.5, 4.5, BARK);
      hose([[52, 112], [50, 92], [42, 74], [40, 62]], 4, 2.4, BARK);
      hose([[66, 104], [92, 108], [112, 102], [126, 90]], 3.8, 2.2, BARK);
      cap(30, 133, 30, 122, 2.8, 1.5, BARK);
      for (const [x, y] of [[30, 134], [46, 118], [62, 107], [50, 90], [94, 108]]) { line(x - 3, y - 1, x + 2, y + 3, "#a57a50"); line(x - 2, y + 1, x + 3, y + 5, "#24140e"); }
    }, "#160a08"));
    keep("leaves" + L, 0, 0, () => {
      leaf(46, 118, 0.3 + sw, 40, 12);
      leaf(48, 96, 3.55 + sw, 32, 10);
      leaf(108, 103, 0.55 - sw, 36, 11);
      bud(40, 62, -1.78 + sw, 33, sw);
    }, "");
    keep("bud" + L, 0, dy, () => bud(126, 90, -0.95 - sw, 31, -sw), "");
    // 大輪の花
    keep("bloom" + L, L, dy, () => bloom(90, 70, sw), "");
    // 香りの光粒
    for (let i = 0; i < 9; i++) {
      const ph = (f / 48 + i / 9) % 1;
      const x = Math.round(36 + hash(i, 2) * 94 + Math.sin(ph * TAU + i) * 6), y = Math.round(72 - ph * 52 + hash(i, 5) * 18);
      if (ph > 0.06 && ph < 0.88) fx(() => { dot(x, y, 1, "#fff2a0"); if (ph > 0.3 && ph < 0.6) { dot(x, y, 1.5, "#fffbe0"); for (const d of [-3, 3]) { put(x + d, y, col("#ffd95a")); put(x, y + d, col("#ffd95a")); } } }, "#b07828");
    }
    twinkle(f, 10, 126, 34, 7);
    twinkle(f, 34, 28, 42, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return blooming_magnolia_twig_hi;
},
function(){
const wooden_mallet_chisel_hi = (() => {
  // 木彫りの丸槌とのみ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, post = [], HC = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function col(c) { if (typeof c === "number") return c; let v = HC[c]; if (v === undefined) v = HC[c] = hx(c); return v; }
  function mix(a, b, t) {
    const r = a & 255, gg = a >>> 8 & 255, bb = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >>> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >>> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い色から明るい色の順に並べ、中間色を補う
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => hx("#" + h)), r = [];
    for (let i = 0; i < s.length; i++) { r.push(s[i]); if (i < s.length - 1) r.push(mix(s[i], s[i + 1], 0.5)); }
    return { r, tex: tex || null, spec: spec || 0 };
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
  function grainAt(x, y) {
    const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5, b = w - Math.floor(w);
    return (b < 0.14 ? -0.16 : b < 0.28 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12;
  }
  const TX = {
    wood: grainAt,
    woodV: (x, y) => grainAt(y, x),
    fur: (x, y) => (noise(x * 0.7 + y * 0.25, y * 0.28) - 0.5) * 0.36 + (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0),
    weave: (x, y) => (((x & 3) < 2) !== ((y & 3) < 2) ? -0.055 : 0.045) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.2 + (hash(x, y) > 0.95 ? 0.14 : hash(x, y) < 0.04 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.08, y * 0.75) - 0.5) * 0.18,
    soft: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.09
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // m は 色文字列 / 素材 / (x,y)=>それら のいずれか
  function paint(x, y, m, t) {
    if (typeof m === "function") m = m(x, y);
    if (!m) return;
    if (!m.r) { put(x, y, col(m)); return; }
    const n = m.r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    put(x, y, m.r[k < 0 ? 0 : k >= n ? n - 1 : k]);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (ny > 0.45 && d > 0.7) t += 0.12;
        if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  // 面取り付き多角形。bev=面取り幅 base=基準の明るさ
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * r[1] - r[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, E = [];
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length], ex = r[0] - q[0], ey = r[1] - q[1], len = Math.hypot(ex, ey);
      if (len > 0.01) E.push([q[0], q[1], ex, ey, len * len, ey / len * sg, -ex / len * sg]);
    }
    const flat = typeof m === "string";
    const B = bev === undefined ? 3 : bev, T = base === undefined ? 0.56 : base;
    const fn = typeof T === "function";
    for (let y = Math.ceil(b); y <= d; y++) {
      const xs = [], sy = y + 0.01, near = [];
      if (B > 0) for (const e of E) if (y > Math.min(e[1], e[1] + e[3]) - B && y < Math.max(e[1], e[1] + e[3]) + B) near.push(e);
      for (const e of E) if ((e[1] > sy) !== (e[1] + e[3] > sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= xs[k + 1] + 0.3; x++) {
          if (flat) { put(x, y, col(m)); continue; }
          if (fn) { paint(x, y, m, T(x, y)); continue; }
          let t = T - ((x - a) / (c - a || 1) - 0.5) * 0.24 - ((y - b) / (d - b || 1) - 0.5) * 0.32;
          if (B > 0) {
            let best = B * B, lit = 0;
            for (const e of near) {
              let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = x - e[0] - s * e[2], qy = y - e[1] - s * e[3], dist = qx * qx + qy * qy;
              if (dist < best) { best = dist; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            t += (1 - Math.sqrt(best) / B) * lit * 0.4;
          }
          paint(x, y, m, t);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n - h), Y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (k < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.8) put(X + a, Y + b, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, r, c) {
    const v = col(c);
    for (let j = Math.ceil(y - r); j <= y + r; j++) for (let i = Math.ceil(x - r); i <= x + r; i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r + 0.2) put(i, j, v);
  }
  function oval(cx, cy, rx, ry, n, a0, a1) {
    const out = [], s = a0 || 0, e = a1 === undefined ? TAU : a1, k = n || 40;
    for (let i = 0; i <= k; i++) { const a = s + (e - s) * i / k; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    if (a1 === undefined) out.pop();
    return out;
  }
  function rbox(x, y, w, h, r) {
    return oval(x + w - r, y + r, r, r, 5, -TAU / 4, 0).concat(oval(x + w - r, y + h - r, r, r, 5, 0, TAU / 4),
      oval(x + r, y + h - r, r, r, 5, TAU / 4, TAU / 2), oval(x + r, y + r, r, r, 5, TAU / 2, TAU * 0.75));
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function grab(fn) {
    const prev = g, save = [bx0, by0, bx1, by1, ox, oy], buf = pool.pop() || new Uint32Array(N * N);
    g = buf; ox = 0; oy = 0; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], c = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - N * 3 - 2] || buf[i - N * 2 - 1])) sh.push(i);
      }
    }
    const box = [bx0, by0, bx1, by1];
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; [bx0, by0, bx1, by1, ox, oy] = save;
    return { idx, c, ol, sh, box };
  }
  function blit(L, dx, dy, edge, shadow) {
    const d = (dy + oy) * N + dx + ox, E = edge === "" ? 0 : col(edge || "#2a1a34");
    if (E && shadow !== false) for (const i of L.sh) { const v = g[i + d]; if (v) g[i + d] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (E) for (const i of L.ol) if (g[i + d]) g[i + d] = E;
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.c[k];
    bx0 = Math.min(bx0, L.box[0] + dx + ox); by0 = Math.min(by0, L.box[1] + dy + oy);
    bx1 = Math.max(bx1, L.box[2] + dx + ox); by1 = Math.max(by1, L.box[3] + dy + oy);
  }
  function part(fn, edge, shadow) { blit(grab(fn), 0, 0, edge, shadow); }
  function keep(key, dx, dy, fn, edge, shadow) { blit(cache[key] || (cache[key] = grab(fn)), dx, dy, edge, shadow); }
  // 輪郭処理の後に重ねる演出（光・湯気など）
  function fx(fn, edge) { post.push([grab(fn), edge]); }
  function star(x, y, r, tip, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    fx(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? tip || "#ffd95a" : "#ffffff"; put(x + i, y, col(c)); put(x, y + i, col(c)); }
      const k = Math.max(1, Math.round(r / 4));
      for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) put(x + i, y + j, col(Math.abs(i) + Math.abs(j) > k ? tip || "#ffd95a" : "#ffffff"));
    }, edge || "#8a5a3c");
  }
  function twinkle(f, at, x, y, r, tip, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.6) / 10.4 * Math.PI), tip, edge);
  }
  function ink(c) { return (0xff000000 | ((34 + (c >>> 16 & 255) * 0.2) << 16) | ((14 + (c >>> 8 & 255) * 0.16) << 8) | (24 + (c & 255) * 0.2)) >>> 0; }
  function flush() {
    screen.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = main[i];
        if (!c) { const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N]; if (n) c = ink(n); }
        screen[i] = c;
      }
    }
    for (const [L, edge] of post) {
      if (edge) { const E = col(edge); for (const i of L.ol) { const x = i % N, y = i / N | 0; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[i] = E; } }
      for (let k = 0; k < L.idx.length; k++) screen[L.idx[k]] = L.c[k];
    }
    ctx.putImageData(image, 0, 0);
  }

  const WOOD = M("4a2410 6e3a18 945624 bc7a36 dca05a f2c480", TX.woodV, 0.3);
  const GRAIN = M("5a3214 82501f ac7434 d09a52 ecc27c", TX.soft);
  const BLOCK = M("56341c 7c522c a67442 cc9a60 e8c088", TX.wood);
  const STEEL = M("283040 46526a 6c7a94 a2b0c8 dce6f4 ffffff", TX.brush, 1);
  const BRASS = M("5c3408 946012 c89424 f0c448 fff0a0", null, 1);
  function scene(f, a) {
    const t = f % 24;
    let ang;
    if (t < 8) ang = 0.18 + 0.025 * Math.sin((t / 8) * Math.PI);
    else if (t < 12) ang = 0.18 * (1 - ((t - 7) / 5) ** 2);
    else if (t < 14) ang = 0;
    else ang = 0.18 * Math.sin(((t - 13) / 11) * Math.PI / 2);
    const hit = t >= 12 && t < 17;
    const sink = hit ? (t < 14 ? 2 : 1) : 0;
    // 角材
    keep("block", 0, 0, () => {
      part(() => {
        poly([[18, 122], [32, 112], [146, 112], [134, 122]], BLOCK, 2, 0.8);
        poly([[134, 122], [146, 112], [146, 132], [134, 145]], BLOCK, 2, 0.28);
        poly([[18, 122], [134, 122], [134, 145], [18, 145]], BLOCK, 3, 0.52);
        for (let k = 0; k < 4; k++) curve([[20, 127 + k * 5], [48, 125 + k * 5 + (k % 2) * 2], [82, 128 + k * 5], [110, 126 + k * 5], [132, 128 + k * 5]], "#6c4222");
        for (let r = 3; r < 10; r += 3) curve(oval(140, 128, r * 0.5, r, 12), "#56341c");
        line(19, 122, 133, 122, "#f6d8a4", 2);
        line(58, 116, 72, 119, "#56341c", 2);
      }, "#2a160a");
    });
    // のみ
    keep("chisel", 0, sink, () => {
      part(() => {
        poly([[55, 92], [71, 92], [72, 112], [66, 118], [54, 118]], STEEL, 3, 0.6);
        poly([[54, 112], [72, 112], [66, 118], [54, 118]], STEEL, 1, 0.86);
        line(58, 94, 58, 110, "#ffffff", 2);
        poly([[59, 84], [67, 84], [68, 93], [58, 93]], STEEL, 2, 0.4);
      }, "#141828");
      part(() => {
        poly(spline([[56, 84], [53, 72], [55, 62], [57, 56]], 4).concat(spline([[69, 56], [71, 62], [73, 72], [70, 84]], 4)), WOOD, 5, 0.55);
        line(59, 60, 57, 80, "#f2c480", 2);
      }, "#22100a");
      part(() => { poly(rbox(54, 80, 18, 7, 2), BRASS, 3, 0.6); }, "#3a1e04");
      part(() => { poly(rbox(54, 52, 18, 6, 2), BRASS, 3, 0.66); }, "#3a1e04");
    });
    // 木槌（右上の握りを支点に振る）
    const px = 146, py = 58;
    const R = p => rot(p, px, py, ang);
    const mx = 63, my = 39 + sink;
    part(() => {
      const [[x0, y0], [x1, y1]] = R([[px - 2, py + 2], [mx + 14, my + 2]]);
      cap(x0, y0, x1, y1, 6.5, 5, WOOD);
      const g2 = R([[px - 4, py + 2], [px - 24, py - 1]]);
      for (let k = 0; k <= 4; k++) { const u = k / 4, x = g2[0][0] + (g2[1][0] - g2[0][0]) * u, y = g2[0][1] + (g2[1][1] - g2[0][1]) * u; line(x + 2, y - 5, x - 2, y + 5, "#6e3a18", 2); }
    }, "#22100a");
    part(() => {
      poly(R([[mx - 19, my - 11], [mx - 8, my - 13], [mx + 8, my - 13], [mx + 19, my - 11], [mx + 19, my + 11], [mx + 8, my + 13], [mx - 8, my + 13], [mx - 19, my + 11]]), GRAIN, 8, 0.54);
      for (const dx of [-13, 13]) {
        const q = R([[mx + dx, my - 12], [mx + dx, my + 12]]);
        line(q[0][0], q[0][1], q[1][0], q[1][1], "#2c2a38", 4);
        line(q[0][0] - 1, q[0][1], q[1][0] - 1, q[1][1], "#8a8ca4");
      }
      const c = R([[mx, my]])[0];
      for (const r of [3.5, 6.5]) curve(oval(c[0], c[1], r, r * 1.2, 14), "#82501f");
      dot(c[0], c[1], 1.5, "#5a3214");
    }, "#22100a");
    // 打撃の火花と木くず
    if (t >= 12 && t < 16) {
      const s = 4 + (t - 12) * 2;
      for (const [dx, dy] of [[-1, -0.5], [1, -0.55], [-1, 0.2], [1, 0.15]]) fx(() => line(63 + dx * (11 + s), 54 + dy * (11 + s), 63 + dx * (15 + s), 54 + dy * (15 + s), "#fff4a0", 2), "#a8601a");
    }
    const c = (f - 12 + 48) % 24;
    for (let i = 0; i < 7; i++) {
      const vx = [-30, -20, -11, 14, 25, 36, 46][i], h = [20, 34, 14, 18, 36, 26, 12][i];
      const u = c < 14 ? c / 13 : 1;
      const x = 63 + vx * (0.25 + 0.75 * u), y = 113 - h * 4 * u * (1 - u) + (i % 3) * 2;
      const spin = i + u * 7;
      part(() => {
        poly(rot([[x - 4, y - 2], [x + 3, y - 3], [x + 4, y + 1], [x - 2, y + 3]], x, y, spin), BLOCK, 1.5, 0.82);
        line(x - 1, y, x + 1, y - 1, "#7c522c");
      }, "#4a2810");
    }
    twinkle(f, 2, 58, 104, 6, "#cfe4ff", "#46526a");
    twinkle(f, 26, 68, 97, 7, "#cfe4ff", "#46526a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return wooden_mallet_chisel_hi;
},
function(){
const acorn_cap_goblin_hi = (() => {
  // どんぐり帽子の小妖精　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, post = [], HC = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function col(c) { if (typeof c === "number") return c; let v = HC[c]; if (v === undefined) v = HC[c] = hx(c); return v; }
  function mix(a, b, t) {
    const r = a & 255, gg = a >>> 8 & 255, bb = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >>> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >>> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い色から明るい色の順に並べ、中間色を補う
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => hx("#" + h)), r = [];
    for (let i = 0; i < s.length; i++) { r.push(s[i]); if (i < s.length - 1) r.push(mix(s[i], s[i + 1], 0.5)); }
    return { r, tex: tex || null, spec: spec || 0 };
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
  function grainAt(x, y) {
    const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5, b = w - Math.floor(w);
    return (b < 0.14 ? -0.16 : b < 0.28 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12;
  }
  const TX = {
    wood: grainAt,
    woodV: (x, y) => grainAt(y, x),
    fur: (x, y) => (noise(x * 0.7 + y * 0.25, y * 0.28) - 0.5) * 0.36 + (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0),
    weave: (x, y) => (((x & 3) < 2) !== ((y & 3) < 2) ? -0.055 : 0.045) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.2 + (hash(x, y) > 0.95 ? 0.14 : hash(x, y) < 0.04 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.08, y * 0.75) - 0.5) * 0.18,
    soft: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.09
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // m は 色文字列 / 素材 / (x,y)=>それら のいずれか
  function paint(x, y, m, t) {
    if (typeof m === "function") m = m(x, y);
    if (!m) return;
    if (!m.r) { put(x, y, col(m)); return; }
    const n = m.r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    put(x, y, m.r[k < 0 ? 0 : k >= n ? n - 1 : k]);
  }
  // 左上光源の楕円体
  function ball(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) {
      for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (nx * 0.5 + ny * 0.7 > 0.56 && d > 0.7) t += 0.14;
        const s = m.spec;
        if (s) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * s; }
        paint(x, y, m, t);
      }
    }
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (ny > 0.45 && d > 0.7) t += 0.12;
        if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  // 面取り付き多角形。bev=面取り幅 base=基準の明るさ
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * r[1] - r[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, E = [];
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length], ex = r[0] - q[0], ey = r[1] - q[1], len = Math.hypot(ex, ey);
      if (len > 0.01) E.push([q[0], q[1], ex, ey, len * len, ey / len * sg, -ex / len * sg]);
    }
    const flat = typeof m === "string";
    const B = bev === undefined ? 3 : bev, T = base === undefined ? 0.56 : base;
    const fn = typeof T === "function";
    for (let y = Math.ceil(b); y <= d; y++) {
      const xs = [], sy = y + 0.01, near = [];
      if (B > 0) for (const e of E) if (y > Math.min(e[1], e[1] + e[3]) - B && y < Math.max(e[1], e[1] + e[3]) + B) near.push(e);
      for (const e of E) if ((e[1] > sy) !== (e[1] + e[3] > sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= xs[k + 1] + 0.3; x++) {
          if (flat) { put(x, y, col(m)); continue; }
          if (fn) { paint(x, y, m, T(x, y)); continue; }
          let t = T - ((x - a) / (c - a || 1) - 0.5) * 0.24 - ((y - b) / (d - b || 1) - 0.5) * 0.32;
          if (B > 0) {
            let best = B * B, lit = 0;
            for (const e of near) {
              let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = x - e[0] - s * e[2], qy = y - e[1] - s * e[3], dist = qx * qx + qy * qy;
              if (dist < best) { best = dist; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            t += (1 - Math.sqrt(best) / B) * lit * 0.4;
          }
          paint(x, y, m, t);
        }
      }
    }
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) { const t = fn(x, y); if (t !== null) paint(x, y, m, t); }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n - h), Y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (k < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.8) put(X + a, Y + b, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function hose(p, r0, r1, m) {
    const q = spline(p, 4), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, r, c) {
    const v = col(c);
    for (let j = Math.ceil(y - r); j <= y + r; j++) for (let i = Math.ceil(x - r); i <= x + r; i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r + 0.2) put(i, j, v);
  }
  function oval(cx, cy, rx, ry, n, a0, a1) {
    const out = [], s = a0 || 0, e = a1 === undefined ? TAU : a1, k = n || 40;
    for (let i = 0; i <= k; i++) { const a = s + (e - s) * i / k; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    if (a1 === undefined) out.pop();
    return out;
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function grab(fn) {
    const prev = g, save = [bx0, by0, bx1, by1, ox, oy], buf = pool.pop() || new Uint32Array(N * N);
    g = buf; ox = 0; oy = 0; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], c = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - N * 3 - 2] || buf[i - N * 2 - 1])) sh.push(i);
      }
    }
    const box = [bx0, by0, bx1, by1];
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; [bx0, by0, bx1, by1, ox, oy] = save;
    return { idx, c, ol, sh, box };
  }
  function blit(L, dx, dy, edge, shadow) {
    const d = (dy + oy) * N + dx + ox, E = edge === "" ? 0 : col(edge || "#2a1a34");
    if (E && shadow !== false) for (const i of L.sh) { const v = g[i + d]; if (v) g[i + d] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (E) for (const i of L.ol) if (g[i + d]) g[i + d] = E;
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.c[k];
    bx0 = Math.min(bx0, L.box[0] + dx + ox); by0 = Math.min(by0, L.box[1] + dy + oy);
    bx1 = Math.max(bx1, L.box[2] + dx + ox); by1 = Math.max(by1, L.box[3] + dy + oy);
  }
  function part(fn, edge, shadow) { blit(grab(fn), 0, 0, edge, shadow); }
  function keep(key, dx, dy, fn, edge, shadow) { blit(cache[key] || (cache[key] = grab(fn)), dx, dy, edge, shadow); }
  // 輪郭処理の後に重ねる演出（光・湯気など）
  function fx(fn, edge) { post.push([grab(fn), edge]); }
  function star(x, y, r, tip, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    fx(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? tip || "#ffd95a" : "#ffffff"; put(x + i, y, col(c)); put(x, y + i, col(c)); }
      const k = Math.max(1, Math.round(r / 4));
      for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) put(x + i, y + j, col(Math.abs(i) + Math.abs(j) > k ? tip || "#ffd95a" : "#ffffff"));
    }, edge || "#8a5a3c");
  }
  function twinkle(f, at, x, y, r, tip, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.6) / 10.4 * Math.PI), tip, edge);
  }
  function ink(c) { return (0xff000000 | ((34 + (c >>> 16 & 255) * 0.2) << 16) | ((14 + (c >>> 8 & 255) * 0.16) << 8) | (24 + (c & 255) * 0.2)) >>> 0; }
  function flush() {
    screen.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = main[i];
        if (!c) { const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N]; if (n) c = ink(n); }
        screen[i] = c;
      }
    }
    for (const [L, edge] of post) {
      if (edge) { const E = col(edge); for (const i of L.ol) { const x = i % N, y = i / N | 0; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[i] = E; } }
      for (let k = 0; k < L.idx.length; k++) screen[L.idx[k]] = L.c[k];
    }
    ctx.putImageData(image, 0, 0);
  }

  const CAP = M("2e160a 4e2a12 764418 a26424 c88a3a e8b460", TX.speck);
  const SKIN = M("18301a 27502a 3c7436 5a9a44 86c25a", TX.soft);
  const FACE = M("0e1c14 16301c 20442a 2c5a34", TX.soft);
  const LEAF = M("2a4a10 4a7018 729822 a4c038 d0e060", TX.soft);
  const STEM = M("2c180c 4a2c16 6c4624 946a3a", TX.woodV);
  function leafShape(pts) { poly(spline(pts, 5), LEAF, 4, 0.56); }
  function scene(f, a) {
    const t = f % 24;
    const air = t < 18 ? Math.sin(t / 18 * Math.PI) : 0;
    const hop = -Math.round(air * 12);
    const sq = t >= 18 ? Math.round(Math.sin((t - 18) / 6 * Math.PI) * 5) : 0;
    const lag = -Math.round((t < 19 && t > 1 ? Math.sin((t - 1) / 18 * Math.PI) : 0) * 13);
    const blink = (f >= 20 && f < 22) || (f >= 44 && f < 46);
    const by = hop + sq;
    // 影
    keep("shadow" + (air > 0.6 ? 2 : air > 0.25 ? 1 : 0), 0, 0, () => {
      const r = 40 - (air > 0.6 ? 16 : air > 0.25 ? 8 : 0);
      area(82 - r, 139, 82 + r, 148, "#8a8aa6", (x, y) => ((x - 82) / r) ** 2 + ((y - 143.5) / 4.5) ** 2 > 1 ? null : 0);
    }, "");
    // 足
    for (const s of [-1, 1]) part(() => {
      const fx0 = 82 + s * 19, fy = 137 + hop + Math.round(air * 3);
      cap(82 + s * 15, 122 + by, fx0, fy - 3, 6, 4.5, SKIN);
      ball(fx0 + s * 4, fy, 11, 6, SKIN);
      for (const d of [3, 8]) line(fx0 + s * d, fy + 1, fx0 + s * (d + 2), fy + 4, "#18301a");
    }, "#0a160c");
    // 体
    keep("body" + sq, 0, by, () => {
      part(() => ball(82, 100, 38 + sq, 33 - sq, SKIN), "#0a160c");
      part(() => ball(82, 88, 31 + sq, 21 - sq / 2, FACE), "#0e2414");
    }, "#0a160c");
    // 葉の腰巻き
    keep("skirt", 0, by, () => part(() => {
      for (let k = -3; k <= 3; k++) {
        const x = 82 + k * 10, y = 119 - Math.abs(k) * 2, s = k * 2.2;
        leafShape([[x - 7, y - 4], [x, y - 7], [x + 7, y - 4], [x + 5 + s, y + 8], [x + s, y + 15 - Math.abs(k)], [x - 5 + s, y + 8], [x - 7, y - 4]]);
        line(x, y - 3, x + s * 0.8, y + 11 - Math.abs(k), "#d0e060");
      }
      cap(50, 117, 114, 117, 2, 2, STEM);
    }, "#1c3008"), "");
    // 手
    const wave = Math.round(air * 4) * 3;
    for (const s of [-1, 1]) keep("arm" + s + "_" + wave, 0, by, () => part(() => {
      hose([[82 + s * 33, 100], [82 + s * 44, 108 - wave], [82 + s * 49, 108 - wave * 2]], 5, 4.5, SKIN);
      const x = 82 + s * 50, y = 108 - wave * 2;
      ball(x, y, 6.5, 6, SKIN);
      for (const d of [-0.6, 0.1, 0.8]) cap(x, y, x + s * Math.cos(d) * 9, y + Math.sin(d) * 9, 2.4, 1.5, SKIN);
    }, "#0a160c"), "");
    // 目
    for (const s of [-1, 1]) {
      const x = 82 + s * 14, y = 97 + by;
      if (blink) part(() => curve([[x - 8, y], [x, y + 3], [x + 8, y]], "#ffd438", 2), "#0a160c");
      else part(() => {
        ball(x, y, 9, 10, M("c87808 eca814 ffd430 ffee6a fffbc0", null, 0.8));
        poly(oval(x - s, y + 1, 3, 5.5, 12), "#20100a");
        dot(x - 3, y - 4, 2, "#ffffff"); dot(x + 2, y + 4, 0.8, "#fff6b0");
      }, "#6a4a08");
    }
    part(() => { curve([[75, 109 + by], [78, 112 + by], [82, 111 + by], [86, 113 + by], [90, 109 + by]], "#0a160c", 2); poly([[77, 112 + by], [81, 112 + by], [79, 116 + by]], "#fff8e0"); }, "");
    // どんぐり帽子
    keep("cap", 0, 0 + lag + sq, () => {
      const dome = spline([[31, 80], [34, 60], [46, 45], [64, 36], [82, 34], [100, 36], [118, 45], [130, 60], [133, 80]], 6);
      part(() => {
        const rim = spline([[133, 80], [110, 86], [82, 88], [54, 86], [31, 80]], 8);
        poly(dome.concat(rim), CAP, 14, 0.56);
      }, "#1c0c04");
      for (let r = 0; r < 6; r++) {
        const y = 41 + r * 8;
        for (let x = 36 + (r % 2) * 6; x < 130; x += 12) {
          const u = (x - 82) / 50, yy = y + u * u * 5;
          const half = y < 36 ? 0 : 52 * Math.sqrt(Math.max(0, 1 - ((84 - yy) / 50) ** 2));
          if (Math.abs(x - 82) > half - 4) continue;
          const lit = 0.62 - u * 0.25 - r * 0.035;
          part(() => poly(oval(x, yy, 6, 4.6, 12), CAP, 3, lit), "#3a1e0a", true);
        }
      }
      part(() => {
        hose([[31, 80], [54, 87], [82, 89], [110, 87], [133, 80]], 5, 5, CAP);
        for (let x = 36; x < 130; x += 7) { const u = (x - 82) / 51, y = 89 - u * u * 8; line(x, y - 4, x + 3, y + 3, "#4e2a12"); line(x + 2, y - 4, x + 5, y + 2, "#e8b460"); }
      }, "#1c0c04");
      part(() => { hose([[82, 36], [82, 27], [87, 20], [96, 18]], 5, 3.5, STEM); }, "#160a04");
      part(() => { leafShape([[81, 30], [72, 20], [56, 17], [54, 24], [64, 33], [81, 30]]); line(80, 29, 60, 22, "#d0e060"); }, "#1c3008");
    });
    if (t >= 19) for (const s of [-1, 1]) fx(() => { const d = (t - 18) * 3; dot(82 + s * (36 + d), 141, 3 - (t - 19) * 0.4, "#e8e4f0"); dot(82 + s * (44 + d), 137, 1.6, "#e8e4f0"); }, "#8d89a8");
    twinkle(f, 30, 130, 42, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return acorn_cap_goblin_hi;
},
function(){
const botanical_illustrator_hi = (() => {
  // 虫眼鏡とスケッチの植物画家　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, post = [], HC = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function col(c) { if (typeof c === "number") return c; let v = HC[c]; if (v === undefined) v = HC[c] = hx(c); return v; }
  function mix(a, b, t) {
    const r = a & 255, gg = a >>> 8 & 255, bb = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >>> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >>> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い色から明るい色の順に並べ、中間色を補う
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => hx("#" + h)), r = [];
    for (let i = 0; i < s.length; i++) { r.push(s[i]); if (i < s.length - 1) r.push(mix(s[i], s[i + 1], 0.5)); }
    return { r, tex: tex || null, spec: spec || 0 };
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
  function grainAt(x, y) {
    const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5, b = w - Math.floor(w);
    return (b < 0.14 ? -0.16 : b < 0.28 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12;
  }
  const TX = {
    wood: grainAt,
    woodV: (x, y) => grainAt(y, x),
    fur: (x, y) => (noise(x * 0.7 + y * 0.25, y * 0.28) - 0.5) * 0.36 + (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0),
    weave: (x, y) => (((x & 3) < 2) !== ((y & 3) < 2) ? -0.055 : 0.045) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.2 + (hash(x, y) > 0.95 ? 0.14 : hash(x, y) < 0.04 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.08, y * 0.75) - 0.5) * 0.18,
    soft: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.09
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // m は 色文字列 / 素材 / (x,y)=>それら のいずれか
  function paint(x, y, m, t) {
    if (typeof m === "function") m = m(x, y);
    if (!m) return;
    if (!m.r) { put(x, y, col(m)); return; }
    const n = m.r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    put(x, y, m.r[k < 0 ? 0 : k >= n ? n - 1 : k]);
  }
  // 左上光源の楕円体
  function ball(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) {
      for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (nx * 0.5 + ny * 0.7 > 0.56 && d > 0.7) t += 0.14;
        const s = m.spec;
        if (s) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * s; }
        paint(x, y, m, t);
      }
    }
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.ceil(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.ceil(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (ny > 0.45 && d > 0.7) t += 0.12;
        if (m.spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  // 面取り付き多角形。bev=面取り幅 base=基準の明るさ
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * r[1] - r[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, E = [];
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length], ex = r[0] - q[0], ey = r[1] - q[1], len = Math.hypot(ex, ey);
      if (len > 0.01) E.push([q[0], q[1], ex, ey, len * len, ey / len * sg, -ex / len * sg]);
    }
    const flat = typeof m === "string";
    const B = bev === undefined ? 3 : bev, T = base === undefined ? 0.56 : base;
    const fn = typeof T === "function";
    for (let y = Math.ceil(b); y <= d; y++) {
      const xs = [], sy = y + 0.01, near = [];
      if (B > 0) for (const e of E) if (y > Math.min(e[1], e[1] + e[3]) - B && y < Math.max(e[1], e[1] + e[3]) + B) near.push(e);
      for (const e of E) if ((e[1] > sy) !== (e[1] + e[3] > sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= xs[k + 1] + 0.3; x++) {
          if (flat) { put(x, y, col(m)); continue; }
          if (fn) { paint(x, y, m, T(x, y)); continue; }
          let t = T - ((x - a) / (c - a || 1) - 0.5) * 0.24 - ((y - b) / (d - b || 1) - 0.5) * 0.32;
          if (B > 0) {
            let best = B * B, lit = 0;
            for (const e of near) {
              let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = x - e[0] - s * e[2], qy = y - e[1] - s * e[3], dist = qx * qx + qy * qy;
              if (dist < best) { best = dist; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            t += (1 - Math.sqrt(best) / B) * lit * 0.4;
          }
          paint(x, y, m, t);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n - h), Y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (k < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.8) put(X + a, Y + b, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function hose(p, r0, r1, m) {
    const q = spline(p, 4), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, r, c) {
    const v = col(c);
    for (let j = Math.ceil(y - r); j <= y + r; j++) for (let i = Math.ceil(x - r); i <= x + r; i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r + 0.2) put(i, j, v);
  }
  function oval(cx, cy, rx, ry, n, a0, a1) {
    const out = [], s = a0 || 0, e = a1 === undefined ? TAU : a1, k = n || 40;
    for (let i = 0; i <= k; i++) { const a = s + (e - s) * i / k; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    if (a1 === undefined) out.pop();
    return out;
  }
  function rbox(x, y, w, h, r) {
    return oval(x + w - r, y + r, r, r, 5, -TAU / 4, 0).concat(oval(x + w - r, y + h - r, r, r, 5, 0, TAU / 4),
      oval(x + r, y + h - r, r, r, 5, TAU / 4, TAU / 2), oval(x + r, y + r, r, r, 5, TAU / 2, TAU * 0.75));
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function grab(fn) {
    const prev = g, save = [bx0, by0, bx1, by1, ox, oy], buf = pool.pop() || new Uint32Array(N * N);
    g = buf; ox = 0; oy = 0; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], c = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - N * 3 - 2] || buf[i - N * 2 - 1])) sh.push(i);
      }
    }
    const box = [bx0, by0, bx1, by1];
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; [bx0, by0, bx1, by1, ox, oy] = save;
    return { idx, c, ol, sh, box };
  }
  function blit(L, dx, dy, edge, shadow) {
    const d = (dy + oy) * N + dx + ox, E = edge === "" ? 0 : col(edge || "#2a1a34");
    if (E && shadow !== false) for (const i of L.sh) { const v = g[i + d]; if (v) g[i + d] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (E) for (const i of L.ol) if (g[i + d]) g[i + d] = E;
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.c[k];
    bx0 = Math.min(bx0, L.box[0] + dx + ox); by0 = Math.min(by0, L.box[1] + dy + oy);
    bx1 = Math.max(bx1, L.box[2] + dx + ox); by1 = Math.max(by1, L.box[3] + dy + oy);
  }
  function part(fn, edge, shadow) { blit(grab(fn), 0, 0, edge, shadow); }
  function keep(key, dx, dy, fn, edge, shadow) { blit(cache[key] || (cache[key] = grab(fn)), dx, dy, edge, shadow); }
  // 輪郭処理の後に重ねる演出（光・湯気など）
  function fx(fn, edge) { post.push([grab(fn), edge]); }
  function star(x, y, r, tip, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    fx(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? tip || "#ffd95a" : "#ffffff"; put(x + i, y, col(c)); put(x, y + i, col(c)); }
      const k = Math.max(1, Math.round(r / 4));
      for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) put(x + i, y + j, col(Math.abs(i) + Math.abs(j) > k ? tip || "#ffd95a" : "#ffffff"));
    }, edge || "#8a5a3c");
  }
  function twinkle(f, at, x, y, r, tip, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.6) / 10.4 * Math.PI), tip, edge);
  }
  function ink(c) { return (0xff000000 | ((34 + (c >>> 16 & 255) * 0.2) << 16) | ((14 + (c >>> 8 & 255) * 0.16) << 8) | (24 + (c & 255) * 0.2)) >>> 0; }
  function flush() {
    screen.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = main[i];
        if (!c) { const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N]; if (n) c = ink(n); }
        screen[i] = c;
      }
    }
    for (const [L, edge] of post) {
      if (edge) { const E = col(edge); for (const i of L.ol) { const x = i % N, y = i / N | 0; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[i] = E; } }
      for (let k = 0; k < L.idx.length; k++) screen[L.idx[k]] = L.c[k];
    }
    ctx.putImageData(image, 0, 0);
  }

  const STRAW = M("7a4a12 a8701e d49a34 f2c456 ffe28a fff6bc", TX.weave);
  const SKIN = M("b8645a d88872 eeac8e fccbaa ffe2c8", TX.soft);
  const HAIR = M("24100e 3e1c14 62301c 8c4a28 b46c38", TX.fur);
  const SHIRT = M("7c86a8 a8b4d0 d2dcec eef4fc ffffff", TX.weave);
  const APRON = M("16302c 224a40 326a56 4a8c6c 6cae84", TX.weave);
  const WOOD = M("4a2412 6e3a1a 965828 bc7c3c dca45c", TX.wood);
  const PAPER = M("c0ac88 dccba4 f0e4c4 fcf6e0 ffffff", TX.speck);
  const RED = M("6e0c18 a4121e d8262a f45040 ff8a68", TX.soft);
  const LEAF = M("143a1c 226028 38883a 60b04c", TX.soft);
  function flower(x, y, r, turn) {
    part(() => {
      for (let k = 0; k < 5; k++) { const t = turn + k * TAU / 5; ball(x + Math.cos(t) * r * 0.66, y + Math.sin(t) * r * 0.66, r * 0.68, r * 0.54, RED, t); }
      ball(x, y, r * 0.4, r * 0.4, STRAW);
      for (let k = 0; k < 5; k++) put(Math.round(x + Math.cos(k * 1.26) * 2), Math.round(y + Math.sin(k * 1.26) * 2), col("#5a2408"));
    }, "#3c040c");
  }
  function scene(f, a) {
    const br = Math.round(Math.sin(a * 2) * 1.2);
    const prog = f / 48;
    const blink = f >= 30 && f < 33;
    // 椅子と体
    keep("stool", 0, 0, () => {
      part(() => {
        cap(34, 126, 28, 147, 3.5, 3.5, WOOD); cap(72, 126, 78, 147, 3.5, 3.5, WOOD);
        line(31, 138, 75, 138, "#6e3a1a", 3);
        poly(rbox(26, 120, 54, 9, 3), WOOD, 3, 0.62);
      }, "#22100a");
    });
    keep("cloth", 0, 0, () => {
    part(() => {
      poly(spline([[36, 76], [52, 70], [68, 76], [74, 98], [76, 122], [30, 122], [31, 98], [36, 76]], 5), SHIRT, 8, 0.58);
    }, "#2a2644");
    part(() => {
      poly([[42, 86], [66, 86], [67, 98], [76, 122], [72, 130], [34, 130], [32, 122], [41, 98]], APRON, 5, 0.55);
      line(43, 87, 39, 74, "#4a8c6c", 3); line(65, 87, 68, 75, "#4a8c6c", 3);
      poly(rbox(45, 104, 19, 13, 3), APRON, 2, 0.68);
      line(50, 105, 49, 97, "#e8b84c", 2); line(56, 105, 58, 99, "#c84038", 2);
      dot(43, 88, 1.5, "#ffe28a"); dot(65, 88, 1.5, "#ffe28a");
    }, "#0a1c1a");
    }, "");
    // 頭
    keep("head", 0, br, () => {
      part(() => { ball(52, 54, 25, 24, HAIR); ball(33, 66, 8, 13, HAIR, 0.3); ball(71, 66, 8, 13, HAIR, -0.3); }, "#14080a");
      part(() => { ball(53, 57, 20, 19, SKIN); }, "#5a2420");
      part(() => {
        poly(spline([[33, 56], [34, 42], [52, 36], [71, 42], [73, 56], [66, 47], [60, 52], [57, 46], [48, 51], [42, 47], [33, 56]], 4), HAIR, 5, 0.55);
      }, "#14080a");
      for (const x of [44, 66]) { dot(x - 1, 66, 3, "#f8a08c"); line(x - 3, 66, x - 1, 66, "#f4807a"); }
      line(56, 63, 58, 65, "#d88872"); curve([[51, 69], [55, 72], [60, 69]], "#8a2c34", 1);
      // 麦わら帽子
      part(() => { ball(52, 39, 39, 10, STRAW, -0.08); for (let r = 0.55; r < 1; r += 0.2) curve(oval(52, 39, 39 * r, 10 * r, 30, 0, Math.PI), "#a8701e"); }, "#3e2004");
      part(() => {
        poly(spline([[31, 39], [32, 23], [42, 15], [54, 14], [66, 18], [71, 29], [73, 37], [52, 43], [31, 39]], 5), STRAW, 9, 0.66);
        hose([[31, 36], [52, 40], [73, 33]], 3, 3, RED);
      }, "#3e2004");
    });
    if (!blink) for (const x of [48, 62]) { part(() => { ball(x, 60 + br, 2.6, 3.8, M("20100e 3a1c14 6a3420", null)); dot(x - 1, 58 + br, 1, "#ffffff"); }, ""); line(x - 3, 55 + br, x + 2, 54 + br, "#3e1c14"); }
    else for (const x of [48, 62]) curve([[x - 3, 60 + br], [x, 62 + br], [x + 3, 60 + br]], "#3e1c14", 2);
    // 机と画板
    keep("desk", 0, 0, () => {
      part(() => { cap(90, 122, 86, 147, 3, 3, WOOD); cap(142, 122, 146, 147, 3, 3, WOOD); line(88, 136, 144, 136, "#965828", 3); }, "#22100a");
      part(() => { poly([[78, 118], [88, 106], [150, 106], [148, 118]], WOOD, 2, 0.72); poly([[78, 118], [148, 118], [148, 124], [78, 124]], WOOD, 2, 0.46); }, "#22100a");
      part(() => {
        poly([[86, 70], [138, 64], [144, 108], [92, 114]], WOOD, 3, 0.5);
        poly([[89, 73], [135, 68], [140, 105], [94, 110]], PAPER, 2, 0.7);
        poly(rbox(108, 63, 12, 7, 2), M("40485c 8690a6 ccd6e6 ffffff", null, 1), 2, 0.6);
      }, "#2a160a");
      part(() => { poly(rbox(132, 94, 13, 16, 3), M("28548c 3c80bc 6cb4e0 c4ecff", null, 1), 4, 0.55); line(137, 96, 135, 85, "#965828", 2); line(141, 96, 144, 86, "#d8262a", 2); }, "#12243c");
    });
    // 描きかけの花（進むにつれ線が増える）
    const sketch = spline([[114, 106], [112, 97], [113, 90], [115, 87], [120, 88], [123, 83], [117, 81], [116, 76], [110, 77], [110, 83], [104, 82], [105, 88], [112, 87], [115, 84], [112, 98], [105, 95], [100, 90], [104, 99], [112, 100], [120, 97], [127, 92], [123, 101], [113, 103]], 6);
    const n = Math.max(1, Math.floor(sketch.length * Math.min(1, prog * 1.12)));
    for (let i = 1; i < sketch.length; i++) line(sketch[i - 1][0], sketch[i - 1][1], sketch[i][0], sketch[i][1], i < n ? (i > 100 ? "#38883a" : "#7a3038") : "#d2c4a0", i < n ? 2 : 1);
    const tip = sketch[Math.min(sketch.length - 1, n - 1)];
    const tx = Math.round(tip[0]), ty = Math.round(tip[1]);
    // 右腕と筆
    part(() => {
      hose([[67, 80 + br], [82, 98], [tx - 12, ty + 9]], 7, 4.5, SHIRT);
    }, "#2a2644");
    part(() => { cap(tx - 1, ty + 1, tx - 17, ty + 16, 1.2, 2, WOOD); cap(tx, ty, tx - 3, ty + 3, 0.8, 2, HAIR); }, "#22100a");
    part(() => { ball(tx - 10, ty + 9, 5.5, 5, SKIN); cap(tx - 9, ty + 7, tx - 6, ty + 6, 2, 1.8, SKIN); }, "#5a2420");
    // 左手の野花
    const sway = Math.round(Math.sin(a * 2) * 2);
    part(() => { hose([[24, 104], [20, 88], [18 + sway, 72]], 1.5, 1.5, LEAF); ball(16, 92, 7, 3, LEAF, 0.7); ball(27, 86, 7, 3, LEAF, -0.6); hose([[21, 90], [28, 78], [31 + sway, 76]], 1.2, 1, LEAF); }, "#08200c");
    flower(18 + sway, 70, 10, -1.2 + sway * 0.05);
    flower(31 + sway, 78, 6, 0.3);
    part(() => hose([[38, 80 + br], [24, 96], [23, 104]], 7, 4.5, SHIRT), "#2a2644");
    part(() => { ball(23, 104, 5.5, 5.5, SKIN); line(20, 104, 26, 102, "#d88872"); }, "#5a2420");
    twinkle(f, 40, 130, 56, 8);
    twinkle(f, 16, 38, 20 + br, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return botanical_illustrator_hi;
},
function(){
const voice_memo_wave_pill_hi = (() => {
  // 音声メモの波形カプセル　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, post = [], HC = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function col(c) { if (typeof c === "number") return c; let v = HC[c]; if (v === undefined) v = HC[c] = hx(c); return v; }
  function mix(a, b, t) {
    const r = a & 255, gg = a >>> 8 & 255, bb = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >>> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >>> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い色から明るい色の順に並べ、中間色を補う
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => hx("#" + h)), r = [];
    for (let i = 0; i < s.length; i++) { r.push(s[i]); if (i < s.length - 1) r.push(mix(s[i], s[i + 1], 0.5)); }
    return { r, tex: tex || null, spec: spec || 0 };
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
  function grainAt(x, y) {
    const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5, b = w - Math.floor(w);
    return (b < 0.14 ? -0.16 : b < 0.28 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12;
  }
  const TX = {
    wood: grainAt,
    woodV: (x, y) => grainAt(y, x),
    fur: (x, y) => (noise(x * 0.7 + y * 0.25, y * 0.28) - 0.5) * 0.36 + (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0),
    weave: (x, y) => (((x & 3) < 2) !== ((y & 3) < 2) ? -0.055 : 0.045) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.2 + (hash(x, y) > 0.95 ? 0.14 : hash(x, y) < 0.04 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.08, y * 0.75) - 0.5) * 0.18,
    soft: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.09
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // m は 色文字列 / 素材 / (x,y)=>それら のいずれか
  function paint(x, y, m, t) {
    if (typeof m === "function") m = m(x, y);
    if (!m) return;
    if (!m.r) { put(x, y, col(m)); return; }
    const n = m.r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    put(x, y, m.r[k < 0 ? 0 : k >= n ? n - 1 : k]);
  }
  // 左上光源の楕円体
  function ball(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) {
      for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.78 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
        if (nx * 0.5 + ny * 0.7 > 0.56 && d > 0.7) t += 0.14;
        const s = m.spec;
        if (s) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.95) t += (h - 0.95) * 10 * s; }
        paint(x, y, m, t);
      }
    }
  }
  // 面取り付き多角形。bev=面取り幅 base=基準の明るさ
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * r[1] - r[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, E = [];
    for (let i = 0; i < p.length; i++) {
      const q = p[i], r = p[(i + 1) % p.length], ex = r[0] - q[0], ey = r[1] - q[1], len = Math.hypot(ex, ey);
      if (len > 0.01) E.push([q[0], q[1], ex, ey, len * len, ey / len * sg, -ex / len * sg]);
    }
    const flat = typeof m === "string";
    const B = bev === undefined ? 3 : bev, T = base === undefined ? 0.56 : base;
    const fn = typeof T === "function";
    for (let y = Math.ceil(b); y <= d; y++) {
      const xs = [], sy = y + 0.01, near = [];
      if (B > 0) for (const e of E) if (y > Math.min(e[1], e[1] + e[3]) - B && y < Math.max(e[1], e[1] + e[3]) + B) near.push(e);
      for (const e of E) if ((e[1] > sy) !== (e[1] + e[3] > sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.3); x <= xs[k + 1] + 0.3; x++) {
          if (flat) { put(x, y, col(m)); continue; }
          if (fn) { paint(x, y, m, T(x, y)); continue; }
          let t = T - ((x - a) / (c - a || 1) - 0.5) * 0.24 - ((y - b) / (d - b || 1) - 0.5) * 0.32;
          if (B > 0) {
            let best = B * B, lit = 0;
            for (const e of near) {
              let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = x - e[0] - s * e[2], qy = y - e[1] - s * e[3], dist = qx * qx + qy * qy;
              if (dist < best) { best = dist; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            t += (1 - Math.sqrt(best) / B) * lit * 0.4;
          }
          paint(x, y, m, t);
        }
      }
    }
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) { const t = fn(x, y); if (t !== null) paint(x, y, m, t); }
  }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n - h), Y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (k < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.8) put(X + a, Y + b, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, r, c) {
    const v = col(c);
    for (let j = Math.ceil(y - r); j <= y + r; j++) for (let i = Math.ceil(x - r); i <= x + r; i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r + 0.2) put(i, j, v);
  }
  function oval(cx, cy, rx, ry, n, a0, a1) {
    const out = [], s = a0 || 0, e = a1 === undefined ? TAU : a1, k = n || 40;
    for (let i = 0; i <= k; i++) { const a = s + (e - s) * i / k; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    if (a1 === undefined) out.pop();
    return out;
  }
  function rbox(x, y, w, h, r) {
    return oval(x + w - r, y + r, r, r, 5, -TAU / 4, 0).concat(oval(x + w - r, y + h - r, r, r, 5, 0, TAU / 4),
      oval(x + r, y + h - r, r, r, 5, TAU / 4, TAU / 2), oval(x + r, y + r, r, r, 5, TAU / 2, TAU * 0.75));
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function grab(fn) {
    const prev = g, save = [bx0, by0, bx1, by1, ox, oy], buf = pool.pop() || new Uint32Array(N * N);
    g = buf; ox = 0; oy = 0; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], c = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - N * 3 - 2] || buf[i - N * 2 - 1])) sh.push(i);
      }
    }
    const box = [bx0, by0, bx1, by1];
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; [bx0, by0, bx1, by1, ox, oy] = save;
    return { idx, c, ol, sh, box };
  }
  function blit(L, dx, dy, edge, shadow) {
    const d = (dy + oy) * N + dx + ox, E = edge === "" ? 0 : col(edge || "#2a1a34");
    if (E && shadow !== false) for (const i of L.sh) { const v = g[i + d]; if (v) g[i + d] = (v - ((v >>> 2) & 0x003f3f3f)) >>> 0; }
    if (E) for (const i of L.ol) if (g[i + d]) g[i + d] = E;
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.c[k];
    bx0 = Math.min(bx0, L.box[0] + dx + ox); by0 = Math.min(by0, L.box[1] + dy + oy);
    bx1 = Math.max(bx1, L.box[2] + dx + ox); by1 = Math.max(by1, L.box[3] + dy + oy);
  }
  function part(fn, edge, shadow) { blit(grab(fn), 0, 0, edge, shadow); }
  function keep(key, dx, dy, fn, edge, shadow) { blit(cache[key] || (cache[key] = grab(fn)), dx, dy, edge, shadow); }
  // 輪郭処理の後に重ねる演出（光・湯気など）
  function fx(fn, edge) { post.push([grab(fn), edge]); }
  function star(x, y, r, tip, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    fx(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? tip || "#ffd95a" : "#ffffff"; put(x + i, y, col(c)); put(x, y + i, col(c)); }
      const k = Math.max(1, Math.round(r / 4));
      for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) put(x + i, y + j, col(Math.abs(i) + Math.abs(j) > k ? tip || "#ffd95a" : "#ffffff"));
    }, edge || "#8a5a3c");
  }
  function twinkle(f, at, x, y, r, tip, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.6) / 10.4 * Math.PI), tip, edge);
  }
  function ink(c) { return (0xff000000 | ((34 + (c >>> 16 & 255) * 0.2) << 16) | ((14 + (c >>> 8 & 255) * 0.16) << 8) | (24 + (c & 255) * 0.2)) >>> 0; }
  function flush() {
    screen.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = main[i];
        if (!c) { const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N]; if (n) c = ink(n); }
        screen[i] = c;
      }
    }
    for (const [L, edge] of post) {
      if (edge) { const E = col(edge); for (const i of L.ol) { const x = i % N, y = i / N | 0; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[i] = E; } }
      for (let k = 0; k < L.idx.length; k++) screen[L.idx[k]] = L.c[k];
    }
    ctx.putImageData(image, 0, 0);
  }

  const RIM = M("26305c 3c4c8a 5a70b8 8aa2e0 c4d4fa", TX.soft, 1);
  const NAVY = M("0e1130 171d46 222c62 303e80 445aa4", TX.soft, 0.4);
  const AQUA = M("0c5c86 1490b8 2cc8e4 7ceaf6 dcffff", null, 1);
  const RED = M("6a0c20 a41430 e0283c ff5c58 ffb0a0", null, 1);
  const WHITE = M("8890b4 bcc4de e4eaf8 ffffff", null, 1);
  const SEG = { "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111", "4": "101101111001001", "5": "111100111001111", "6": "111100111101111", "7": "111001001001001", "8": "111101111101111", "9": "111101111001111", ":": "000010000010000" };
  function word(s, x, y, k, c) {
    for (let n = 0; n < s.length; n++) for (let i = 0; i < 15; i++) if (SEG[s[n]][i] === "1") rect(x + n * 4 * k + (i % 3) * k, y + Math.floor(i / 3) * k, k, k, c);
  }
  function scene(f, a) {
    const talk = Math.abs(Math.sin(a * 2));
    const on = f % 16 < 11;
    keep("pill", 0, 0, () => {
      part(() => { poly(rbox(11, 46, 143, 72, 36), RIM, 8, 0.55); }, "#0c0e24");
      part(() => {
        poly(rbox(17, 52, 131, 60, 30), NAVY, 7, 0.4);
        curve([[24, 70], [34, 59], [48, 56], [112, 56]], "#5a70b8", 2);
        curve([[118, 108], [134, 104], [144, 92]], "#445aa4", 2);
        dot(119, 56, 1.5, "#8aa2e0");
      }, "#090b20");
      part(() => { ball(42, 82, 20, 20, WHITE); ball(42, 82, 16, 16, NAVY); }, "#0c0e24");
    });
    // 録音灯
    const r = on ? 11 : 9;
    part(() => { ball(42, 82, r, r, on ? RED : M("40081a 6a0c20 8c1830 b03040", null, 0.6)); if (on) { dot(38, 78, 2.5, "#ffd8d0"); put(41, 76, col("#ffffff")); } }, "#2c0410");
    if (on) fx(() => area(20, 60, 64, 104, "#ff6a70", (x, y) => { const d = Math.hypot(x - 42, y - 82); return d > 22.6 || d < 21.4 || (x + y) % 3 === 0 ? null : 0; }), "");
    // 波形バー
    for (let i = 0; i < 5; i++) {
      const v = 0.5 + 0.34 * Math.sin(a * 4 - i * 1.3) + 0.16 * Math.sin(a * 6 + i * 2.1);
      const amp = [0.72, 0.9, 1, 0.86, 0.68][i];
      const h = Math.round(10 + 36 * v * amp), x = 70 + i * 15;
      part(() => {
        poly(rbox(x, 82 - Math.round(h / 2), 10, h, 4), AQUA, 4, 0.58);
        line(x + 3, 86 - h / 2, x + 3, 78 + h / 2 - 2, "#dcffff", 2);
      }, "#08304c");
    }
    // マイクと声の弧
    keep("mic", 0, 0, () => {
      part(() => { line(82, 33, 82, 40, "#8aa2e0", 3); line(75, 41, 89, 41, "#8aa2e0", 3); curve([[72, 22], [74, 31], [82, 34], [90, 31], [92, 22]], "#8aa2e0", 3); }, "#141a40");
      part(() => { poly(rbox(76, 12, 13, 18, 6), WHITE, 5, 0.6); for (const y of [17, 21, 25]) line(78, y, 86, y, "#8890b4"); }, "#141a40");
    });
    for (let k = 0; k < 3; k++) {
      if (talk * 3 < k + 0.35) continue;
      const R = 20 + k * 10;
      for (const s of [0, Math.PI]) part(() => curve(oval(82, 23, R, R * 0.62, 12, s - 0.5, s + 0.5), "#3cc8ec", 3), "#0c4c74");
    }
    // 時間表示
    const sec = 12 + Math.floor(f / 12);
    keep("tag", 0, 0, () => { part(() => { poly(rbox(50, 125, 65, 24, 9), RIM, 4, 0.55); poly(rbox(54, 129, 57, 16, 5), NAVY, 2, 0.35); }, "#0c0e24"); });
    word("0:" + String(sec).padStart(2, "0"), 68, 132, 2, "#dcffff");
    dot(60, 137, 2, on ? "#ff5c58" : "#6a0c20");
    twinkle(f, 6, 142, 50, 8, "#bfe8ff", "#26305c");
    twinkle(f, 30, 20, 108, 6, "#bfe8ff", "#26305c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return voice_memo_wave_pill_hi;
}
]);
