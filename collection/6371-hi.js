window.pixelBatch("6371-hi",[
function(){
const solar_garden_bollard_hi = (() => {
  // 太陽光充電の低い庭灯柱　12fps・48コマ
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

  const POST = M("08080e 14141e 24242f 3a3a4a 58586e 8a8aa8", TX.brush, 0.8);
  const CELL = M("06104a 0c2484 1440b8 2064e4 50a0ff b0e0ff", TX.soft, 1);
  const LIGHT = M("c85808 ee8410 ffac1c ffd444 fff090 fffef0", null);
  const PAVE = M("4c4658 6c6676 8e8894 b4aeb4 dcd6d4", TX.stone);
  const GRASS = M("143c14 205a1c 347c28 56a434 8ccc48", TX.soft);
  const SOIL = M("2c180c 482a14 6a401e 8e5c2c", TX.speck);
  const CX = 82;
  function tuft(x, y, s, sway, n) {
    part(() => { for (let k = -n; k <= n; k++) cap(x + k * 3, y, x + k * 5.2 + sway, y - s + Math.abs(k) * 3 + (k & 1) * 3, 2.4, 0.6, GRASS); }, "#08200a");
  }
  function scene(f, a) {
    const glow = 0.5 - 0.5 * Math.cos(a * 2);
    const sway = Math.round(Math.sin(a) * 2);
    // 光の輪（点描）
    for (let k = 0; k < 3; k++) {
      const ph = (f / 24 + k / 3) % 1, R = 26 + ph * 28;
      const n = 30;
      for (let j = 0; j < n; j++) {
        const t = j * TAU / n + k * 0.11, x = Math.round(CX + Math.cos(t) * R), y = Math.round(64 + Math.sin(t) * R * 0.8);
        if (ph < 0.45 || j % 2 === 0) dot(x, y, ph < 0.4 ? 1.5 : 0.8, ph < 0.4 ? "#ffd048" : "#ffb428");
      }
    }
    for (const t of [-0.42, 0, 0.42, Math.PI - 0.42, Math.PI, Math.PI + 0.42]) {
      const L = 38 + Math.round(glow * 12);
      fx(() => line(CX + Math.cos(t) * 31, 64 + Math.sin(t) * 25, CX + Math.cos(t) * L, 64 + Math.sin(t) * L * 0.8, glow > 0.5 ? "#fff29c" : "#ffd048", 2), "#c87810");
    }
    // 小道
    keep("path", 0, 0, () => {
      part(() => { poly(spline([[16, 136], [34, 125], [82, 121], [128, 125], [149, 136], [130, 147], [82, 150], [34, 147], [16, 136]], 5), SOIL, 5, 0.5); }, "#140a04");
      for (const [x, y, rx, ry] of [[40, 136, 15, 7], [66, 144, 14, 5.5], [104, 143, 17, 6], [128, 134, 14, 7], [58, 128, 12, 4.5], [108, 128, 13, 5]]) part(() => { poly(oval(x, y + 2, rx, ry, 14), PAVE, 3, 0.3); poly(oval(x, y, rx, ry, 14), PAVE, 4, 0.66); }, "#221c2c");
    });
    // 支柱
    keep("post", 0, 0, () => {
      part(() => { ball(CX, 134, 24, 9, POST); }, "#04040a");
      part(() => { poly([[70, 85], [94, 85], [94, 131], [88, 134], [76, 134], [70, 131]], (x, y) => POST, 0, 0.3); area(70, 85, 94, 132, POST, (x, y) => { const s = (x - CX) / 12; return 0.44 - s * 0.26 + (Math.abs(s + 0.45) < 0.14 ? 0.34 : 0) + (s > 0.82 ? 0.16 : 0); }); for (const y of [96, 124]) { line(70, y, 94, y, "#08080e", 2); line(71, y + 2, 93, y + 2, "#8a8aa8"); } poly(rbox(77, 104, 11, 13, 3), POST, 2, 0.6); dot(82, 110, 2, "#ffd048"); }, "#04040a");
      part(() => { ball(CX, 86, 27, 7, POST); }, "#04040a");
    });
    // 透明窓と灯り
    part(() => {
      area(61, 47, 103, 82, LIGHT, (x, y) => {
        const d = Math.hypot((x - CX) / 24, (y - 64) / 24);
        return 0.98 - d * (0.82 - glow * 0.22) + (x < 67 || x > 97 ? -0.08 : 0);
      });
      ball(CX, 64, 7 + Math.round(glow * 2), 10 + Math.round(glow * 2), M("ffd444 fff090 fffef0 ffffff", null));
      line(CX - 3, 76, CX + 3, 76, "#c85808", 3); line(CX, 76, CX, 82, "#a84404", 3);
      line(66, 51, 66, 76, "#fffef0", 3); line(70, 51, 70, 60, "#fffef0");
    }, "#3a1c08");
    keep("frame", 0, 0, () => {
      for (const x of [61, 72, 92, 103]) part(() => cap(x, 46, x, 81, x === 61 || x === 103 ? 2.8 : 1.2, x === 61 || x === 103 ? 2.8 : 1.2, POST), "#04040a");
      part(() => { ball(CX, 81, 27, 5, POST); }, "#04040a");
      // 傘と太陽電池
      part(() => { poly([[47, 43], [57, 34], [107, 34], [117, 43], [110, 49], [54, 49]], POST, 4, 0.46); line(50, 43, 114, 43, "#58586e"); }, "#04040a");
      part(() => {
        poly([[57, 36], [65, 17], [99, 17], [107, 36]], POST, 3, 0.6);
        poly([[61, 34], [67, 20], [97, 20], [103, 34]], CELL, 2, 0.56);
        for (let k = -2; k <= 2; k++) line(CX + k * 7, 20, CX + k * 9, 34, "#b0e0ff");
        line(65, 25, 99, 25, "#50a0ff"); line(63, 30, 101, 30, "#50a0ff");
      }, "#04040a");
    });
    const s = 56 + (f % 24) * 3;
    for (let y = 20; y < 35; y++) for (let x = 61; x < 104; x++) {
      const i = y * N + x, d = x + (y - 20) - s, c = main[i];
      if (d >= 0 && d < 8 && c && (c >>> 16 & 255) > (c & 255) + 30) main[i] = mix(c, col("#e8fbff"), d > 1 && d < 5 ? 0.75 : 0.35);
    }
    tuft(30, 133, 24, sway, 3);
    tuft(137, 131, 20, -sway, 3);
    tuft(53, 146, 9, sway, 2);
    tuft(121, 146, 10, -sway, 2);
    for (const [x, y] of [[24, 118], [141, 120]]) part(() => { for (let k = 0; k < 5; k++) dot(x + sway + Math.cos(k * 1.26) * 3, y + Math.sin(k * 1.26) * 3, 2, "#ffffff"); dot(x + sway, y, 2, "#ffcc28"); }, "#3a3458");
    // 蛍
    for (let i = 0; i < 4; i++) {
      const t = a + i * 1.7, x = Math.round(CX + (i % 2 ? 46 : -46) + Math.cos(t) * 9), y = Math.round(58 + i * 12 + Math.sin(t * 2) * 6);
      fx(() => dot(x, y, (f + i * 7) % 16 < 9 ? 2 : 1, "#f4ff9c"), "#789c18");
    }
    twinkle(f, 0, 72, 24, 9, "#c8ecff", "#1440b8");
    twinkle(f, 24, 95, 29, 7, "#c8ecff", "#1440b8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return solar_garden_bollard_hi;
},
function(){
const autumn_mountain_ropeway_hi = (() => {
  // 紅葉の谷を渡るゴンドラ　12fps・48コマ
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

  const SKY = M("5a98d4 7cb4e4 a0ccee c4e2f6 e6f4fc", null);
  const CLOUD = M("c4d4ec e4eefa ffffff", null);
  const FAR = M("4a5484 626c9c 8088b4 a4a8cc", TX.stone);
  const ROCK = M("2c2028 463440 66505a 8c7478 b49c98", TX.stone);
  const RIVER = M("0c3c6c 14608c 2088ac 4cb8cc b4f0f0", TX.soft);
  const GONDOLA = M("5a0814 920e1a cc2024 ee4430 ff7c58 ffc0a0", null, 0.8);
  const GLASS = M("1c4464 3474a0 64acd0 b8e8f8", null, 1);
  const STEEL = M("1c2034 3c445c 646e88 9ea8c0 dce4f4", null, 1);
  const LEAVES = [M("5a0c0c 8c1810 bc2c14 e44c1c ff7c30", TX.speck), M("7a3004 ac5004 dc7808 fca414 ffcc40", TX.speck), M("8c5c04 c08c04 e8bc14 ffdc34 fff47c", TX.speck), M("22380c 3a5414 587420 809830", TX.speck)];
  function tree(x, y, r, k) {
    part(() => {
      const m = LEAVES[k];
      ball(x, y, r, r * 0.9, m);
      for (let i = 0; i < 5; i++) { const t = i * 1.33 + x; ball(x + Math.cos(t) * r * 0.62, y + Math.sin(t) * r * 0.55, r * 0.5, r * 0.45, m); }
    }, "#3a1408");
  }
  function slope(pts, seed, count) {
    part(() => poly(pts, ROCK, 6, 0.5), "#1c1018");
    let x0 = 999, x1 = -999, y0 = 999, y1 = -999;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const spots = [];
    for (let i = 0; spots.length < count && i < 600; i++) {
      const x = x0 + hash(i, seed) * (x1 - x0), y = y0 + hash(seed, i) * (y1 - y0);
      let inside = false;
      for (let k = 0, j = pts.length - 1; k < pts.length; j = k++) if ((pts[k][1] > y - 4) !== (pts[j][1] > y - 4) && x < (pts[j][0] - pts[k][0]) * (y - 4 - pts[k][1]) / (pts[j][1] - pts[k][1]) + pts[k][0]) inside = !inside;
      if (inside) spots.push([x, y, 4 + hash(i, 5) * 3.4, Math.floor(hash(i, 9) * 3.6)]);
    }
    spots.sort((p, q) => p[1] - q[1]);
    for (const s of spots) tree(s[0], s[1], s[2], s[3]);
  }
  // 角丸の風景枠からはみ出した画素を消す
  const FRAME = (x, y) => { const qx = Math.max(Math.abs(x - 82) - 52, 0), qy = Math.max(Math.abs(y - 82) - 46, 0); return qx * qx + qy * qy <= 18 * 18; };
  function clip() { for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (g[y * N + x] && !FRAME(x, y)) g[y * N + x] = 0; }
  function scene(f, a) {
    keep("sky", 0, 0, () => {
      area(12, 18, 152, 146, SKY, (x, y) => FRAME(x, y) ? (y - 18) / 100 : null);
      for (const [x, y, s] of [[52, 34, 1], [112, 28, 0.8], [134, 52, 0.6]]) { ball(x, y, 13 * s, 6 * s, CLOUD); ball(x + 10 * s, y + 2 * s, 11 * s, 5 * s, CLOUD); ball(x - 10 * s, y + 3 * s, 9 * s, 4 * s, CLOUD); }
      poly([[12, 96], [34, 62], [48, 74], [74, 46], [92, 70], [112, 56], [132, 76], [152, 64], [152, 120], [12, 120]], FAR, 8, 0.6);
      poly([[64, 57], [74, 46], [84, 58], [78, 56], [74, 61], [70, 55]], CLOUD, 2, 0.7);
      clip();
    }, "");
    keep("valley", 0, 0, () => {
      slope([[12, 108], [46, 88], [82, 100], [116, 84], [152, 98], [152, 146], [12, 146]], 21, 34);
      part(() => {
        poly(spline([[78, 100], [90, 108], [72, 118], [94, 130], [86, 146], [56, 146], [72, 130], [58, 118], [76, 108], [78, 100]], 6), RIVER, 4, 0.55);
      }, "#082440");
      clip();
    }, "");
    for (let i = 0; i < 9; i++) {
      const y = 108 + ((i * 11 + f) % 36), x = Math.round(75 + Math.sin(y * 0.16) * 9 + (i % 3 - 1) * 4);
      if (FRAME(x, y)) line(x, y, x, y + 2, "#e4ffff");
    }
    // ゴンドラ（左の崖の陰から右の崖の陰へ）
    const gx = Math.round(2 + ((f + 20) % 48) / 48 * 160), cy = x => 38 + (x - 12) * 0.17;
    const gy = Math.round(cy(gx)), sw = Math.sin(a * 3) * 0.05;
    part(() => {
      const R = p => rot(p, gx, gy, sw);
      const q = R([[gx, gy + 2], [gx, gy + 14]]);
      line(q[0][0], q[0][1], q[1][0], q[1][1], "#646e88", 3);
      poly(R(rbox(gx - 20, gy + 13, 40, 34, 8)), GONDOLA, 7, 0.55);
      poly(R(rbox(gx - 22, gy + 12, 44, 6, 3)), STEEL, 2, 0.66);
      for (const dx of [-16, -5, 6]) {
        poly(R(rbox(gx + dx, gy + 21, 10, 13, 2)), GLASS, 2, 0.6);
        const p = R([[gx + dx + 2, gy + 30], [gx + dx + 7, gy + 23]]);
        line(p[0][0], p[0][1], p[1][0], p[1][1], "#e8fbff");
      }
      const s = R([[gx - 19, gy + 38], [gx + 18, gy + 38]]);
      line(s[0][0], s[0][1], s[1][0], s[1][1], "#ffe8b0", 2);
      for (const dx of [-1, 1]) ball(gx + dx * 5, gy + 1, 3.5, 3.5, STEEL);
      clip();
    }, "#2a0408");
    keep("cable", 0, 0, () => {
      part(() => line(12, cy(12) - 2, 152, cy(152) - 2, "#2c3048", 2), "");
      line(12, cy(12) - 3, 152, cy(152) - 3, "#9ea8c0");
      clip();
    }, "");
    keep("cliffs", 0, 0, () => {
      slope([[12, 74], [24, 78], [34, 96], [48, 112], [54, 132], [50, 146], [12, 146]], 7, 30);
      slope([[152, 84], [138, 90], [130, 106], [116, 118], [110, 134], [116, 146], [152, 146]], 13, 28);
      clip();
    }, "");
    // 駅側の鉄塔
    keep("pylon", 0, 0, () => {
      for (const x of [20, 144]) part(() => {
        const top = cy(x) - 6;
        line(x - 3, top, x - 9, 92, "#646e88", 3); line(x + 3, top, x + 9, 92, "#3c445c", 3);
        for (let y = top + 9; y < 88; y += 11) { line(x - 6, y, x + 6, y + 9, "#646e88"); line(x + 6, y, x - 6, y + 9, "#646e88"); }
        poly(rbox(x - 7, top - 4, 15, 7, 2), STEEL, 2, 0.6);
        clip();
      }, "#14182c");
    });
    // 舞う紅葉
    for (let i = 0; i < 7; i++) {
      const ph = (f / 48 + i / 7) % 1;
      const x = Math.round(26 + hash(i, 3) * 100 + Math.sin(ph * TAU * 2 + i) * 9 + ph * 14), y = Math.round(34 + ph * 100);
      const m = LEAVES[i % 3], t = Math.sin(ph * TAU * 3 + i);
      if (ph > 0.04 && ph < 0.96) part(() => {
        poly(rot([[x - 5, y], [x - 1, y - 1.6 - Math.abs(t)], [x, y - 4], [x + 2, y - 1], [x + 5, y - 1], [x + 2, y + 2], [x + 1, y + 4], [x - 2, y + 2]], x, y, t * 1.2), m, 1, 0.66);
      }, "#4a1004");
    }
    twinkle(f, 18, 80, 122, 6, "#c8f8ff", "#14608c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return autumn_mountain_ropeway_hi;
},
function(){
const ice_crystal_bridge_hi = (() => {
  // 透き通る氷結晶の細橋　12fps・48コマ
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

  const ICE = M("0c1c60 143490 1c58bc 3088dc 60bcf0 a8e8fc f0fdff", TX.soft, 1);
  const DEEP = M("080e3c 101c60 1a3088 2850ac 3c78c8 64a4e0", TX.soft, 0.7);
  const SNOW = M("8cb0e0 bcd8f4 e4f2fc ffffff", TX.speck);
  const deck = x => 92 - 22 * Math.sin(Math.PI * (x - 14) / 136);
  const under = x => 112 - 24 * Math.pow(Math.max(0, Math.sin(Math.PI * (x - 30) / 104)), 0.7) + (x < 30 || x > 134 ? 8 : 0);
  function gem(x, y, w, h, lean, m) {
    part(() => {
      const tx = x + lean, ty = y - h;
      poly([[x - w, y], [x - w + lean * 0.6, ty + w * 1.5], [tx, ty], [x + w + lean * 0.6, ty + w * 1.5], [x + w, y], [x, y + w * 0.7]], m, 2, 0.52);
      poly([[x - w + 1, y], [x - w + lean * 0.6 + 1, ty + w * 1.5], [tx, ty + 2], [x, y - h * 0.16]], m, 0, 0.74);
      line(x, y - h * 0.16, tx, ty + 2, "#f0fdff");
      line(x - w + 3, y - 3, x - w + 3 + lean * 0.5, ty + w * 1.8, "#ffffff", 2);
    }, "#081040");
  }
  function scene(f, a) {
    keep("bridge", 0, 0, () => {
      // 奥の結晶
      gem(30, 88, 8, 46, -7, DEEP); gem(134, 88, 8, 46, 7, DEEP);
      gem(46, 82, 5, 24, -3, DEEP); gem(118, 82, 5, 24, 3, DEEP);
      // アーチの氷塊
      const n = 8;
      for (let k = 0; k < n; k++) {
        const x0 = 14 + k * 17, x1 = x0 + 17, xm = (x0 + x1) / 2;
        part(() => {
          poly([[x0, deck(x0)], [xm, deck(xm)], [x1, deck(x1)], [x1, under(x1)], [xm, under(xm)], [x0, under(x0)]], ICE, 4, 0.46 + (k % 2) * 0.08);
          poly([[x0 + 3, deck(x0) + 9], [x0 + 9, deck(x0 + 9) + 7], [x0 + 4, under(x0) - 4]], ICE, 0, 0.72);
          line(x1 - 4, deck(x1) + 10, x0 + 7, under(x0 + 7) - 4, "#60bcf0");
          line(x0 + 2, deck(x0) + 8, x0 + 2, under(x0) - 4, "#a8e8fc");
        }, "#081048");
      }
      // 床面
      part(() => {
        const top = [], low = [];
        for (let x = 12; x <= 152; x += 7) { top.push([x, deck(x) - 7]); low.push([x, deck(x) + 4]); }
        poly(top.concat(low.reverse()), ICE, 4, 0.74);
        for (let x = 24; x < 146; x += 17) line(x, deck(x) - 5, x - 5, deck(x - 5) + 3, "#3088dc");
        curve(top, "#ffffff", 3);
      }, "#0c1c60");
      // つらら
      for (let x = 36, i = 0; x < 132; x += 8, i++) {
        const y = under(x) - 2, L = 8 + Math.floor(hash(i, 4) * 13);
        part(() => { poly([[x - 4, y], [x + 4, y], [x + (i % 2), y + L]], ICE, 2, 0.7); line(x - 1, y + 2, x, y + L * 0.6, "#f0fdff"); }, "#101c60");
      }
      // 両端の結晶柱
      for (const s of [-1, 1]) {
        const X = v => 82 + s * v;
        gem(X(57), 126, 9, 64, s * 5, ICE);
        gem(X(45), 130, 7, 34, -s * 4, ICE);
        gem(X(63), 132, 6, 30, s * 7, ICE);
        gem(X(51), 136, 7, 24, s * 1, DEEP);
        part(() => { ball(X(55), 135, 18, 7, SNOW); ball(X(43), 137, 9, 5, SNOW); ball(X(65), 137, 8, 5, SNOW); }, "#3c60a8");
      }
    });
    // 表面を流れる冷気
    for (let i = 0; i < 22; i++) {
      const ph = (f / 48 + i / 22) % 1, x = Math.round(18 + ph * 128), y = Math.round(deck(x) - 9 - hash(i, 2) * 9 + Math.sin(ph * TAU * 3 + i) * 2);
      const r = 0.8 + hash(i, 6) * 2 * Math.sin(ph * Math.PI);
      fx(() => { dot(x, y, r, "#ffffff"); line(x - 3 - r * 2, y, x - 2, y, "#d4f0ff"); }, "#5c8cd0");
    }
    for (let k = 0; k < 3; k++) {
      const x = 24 + ((f * 2 + k * 32) % 96);
      fx(() => curve([[x, deck(x) - 22 - k * 5], [x + 9, deck(x + 9) - 25 - k * 5], [x + 18, deck(x + 18) - 22 - k * 5]], "#e8f8ff", 2), "#6c98d8");
    }
    // 雪の結晶
    for (const [x, y, p, r] of [[56, 34, 0, 9], [104, 42, 2, 7], [82, 22, 4, 6]]) {
      const yy = y + Math.round(Math.sin(a + p) * 3), t = a / 6;
      fx(() => { for (let k = 0; k < 6; k++) { const q = t + k * TAU / 6; line(x, yy, x + Math.cos(q) * r, yy + Math.sin(q) * r, "#d8f6ff", 2); dot(x + Math.cos(q) * r, yy + Math.sin(q) * r, 1, "#ffffff"); } dot(x, yy, 2, "#ffffff"); }, "#2860b8");
    }
    // 縁のきらめき
    twinkle(f, 0, 20, 62, 11, "#a8e8fc", "#1c58bc");
    twinkle(f, 10, 82, 63, 9, "#a8e8fc", "#1c58bc");
    twinkle(f, 20, 140, 64, 11, "#a8e8fc", "#1c58bc");
    twinkle(f, 30, 48, 74, 7, "#a8e8fc", "#1c58bc");
    twinkle(f, 40, 112, 73, 8, "#a8e8fc", "#1c58bc");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return ice_crystal_bridge_hi;
},
function(){
const quilted_puffer_mittens_hi = (() => {
  // 中綿入りのぷっくり手袋　12fps・48コマ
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

  const RED = M("4c0614 7a0c1c ac1424 da2c2c f8544a ff9880 ffd4c0", TX.weave, 0.7);
  const FUR = M("9a94b4 bcb8d0 dcdae8 f4f4fa ffffff", TX.fur);
  const CORD = M("6e3c14 a86c2c d8a050 ffd488", TX.speck);
  const SNOW = M("a8c4ec d8e8fc ffffff", null);
  // 左手の形（親指は右側）。原点は手首の中央
  const HAND = [[-23, 2], [-29, -20], [-30, -42], [-24, -60], [-11, -71], [4, -71], [17, -62], [22, -48], [23, -34], [27, -41], [33, -43], [37, -37], [35, -24], [29, -13], [23, -4], [21, 2]];
  function mitten(wx, wy, ang, s) {
    const c = Math.cos(ang), si = Math.sin(ang);
    const P = (u, v) => [wx + 0.89 * (s * u * c - v * si), wy + 0.89 * (s * u * si + v * c)];
    const shape = spline(HAND.concat([HAND[0]]).map(([u, v]) => P(u, v)), 5);
    part(() => {
      poly(shape, RED, 0, (x, y) => {
        const u = s * ((x - wx) * c + (y - wy) * si), v = -(x - wx) * si + (y - wy) * c;
        // ひし形キルトのふくらみ
        const p = ((u + v) / 19 % 1 + 1) % 1, q = ((u - v) / 19 % 1 + 1) % 1;
        const puff = Math.sin(p * Math.PI) * Math.sin(q * Math.PI);
        const big = Math.max(0, 1 - Math.hypot((x - wx + s * 9) / 40, (y - wy + 48) / 46));
        let t = 0.2 + puff * 0.26 + big * 0.36 - (p + q - 1) * s * 0.04 - (x - wx) / 260;
        if (p < 0.07 || q < 0.07) t = 0.13 + big * 0.14;
        else if (p < 0.14 || q < 0.14) t += 0.14;
        return t;
      });
      curve([P(20, -34), P(20, -18), P(16, -4)], "#4c0614", 2);
      curve([P(-22, -44), P(-18, -58), P(-7, -66)], "#ffb4a0", 3);
    }, "#24020a");
    // ボアの手首
    part(() => {
      for (let k = 0; k <= 6; k++) { const [x, y] = P(-23 + k * 7.6, 6); ball(x, y, 9, 10, FUR); }
      for (let k = 0; k <= 5; k++) { const [x, y] = P(-19 + k * 7.6, 13); ball(x, y, 7.5, 7.5, FUR); }
      for (let i = 0; i < 40; i++) { const [x, y] = P(-28 + hash(i, 1) * 55, -1 + hash(i, 2) * 19); curve([[x - 2, y], [x, y + 2], [x + 2, y]], i % 2 ? "#bcb8d0" : "#ffffff"); }
    }, "#4c4670");
  }
  function scene(f, a) {
    const step = Math.round(Math.sin(a) * 3), sw = step * 0.043;
    const lx = 50 + Math.round(Math.sin(a) * 4), rx = 114 + Math.round(Math.sin(a) * 4);
    const ly = 108 - Math.round(3 * Math.max(0, Math.sin(a * 2))), ry = 108 - Math.round(3 * Math.max(0, -Math.sin(a * 2)));
    // つなぎ紐
    part(() => {
      hose([[lx - sw * 20, ly + 17], [lx + 8, 144], [82, 148 - Math.round(Math.sin(a * 2) * 2)], [rx - 8, 144], [rx - sw * 20, ry + 17]], 2.6, 2.6, CORD);
      for (let x = lx + 10; x < rx - 8; x += 6) line(x, 141, x + 2, 146, "#6e3c14");
    }, "#2c1404");
    keep("L" + step, lx - 50, ly - 108, () => mitten(50, 108, -0.1 + sw, 1), "");
    keep("R" + step, rx - 114, ry - 108, () => mitten(114, 108, 0.1 + sw, -1), "");
    // 雪
    for (let i = 0; i < 6; i++) {
      const ph = (f / 48 + i / 6) % 1;
      const x = Math.round([20, 62, 100, 142, 82, 130][i] + Math.sin(ph * TAU + i) * 4), y = Math.round(16 + ph * (i === 4 ? 42 : 38));
      if (ph > 0.05 && ph < 0.93) fx(() => { for (let k = 0; k < 3; k++) { const q = k * Math.PI / 3 + a / 2; line(x - Math.cos(q) * 4, y - Math.sin(q) * 4, x + Math.cos(q) * 4, y + Math.sin(q) * 4, "#ffffff"); } dot(x, y, 1.4, "#ffffff"); }, "#5c84c8");
    }
    twinkle(f, 4, lx - 15, ly - 50, 8, "#ffd4c0", "#7a0c1c");
    twinkle(f, 28, rx + 2, ry - 62, 8, "#ffd4c0", "#7a0c1c");
    // 中央のぬくもりハート
    const hb = Math.round(Math.max(0, Math.sin(a * 2)) * 2);
    part(() => { ball(78 - hb / 2, 30, 6 + hb, 6 + hb, RED); ball(87 + hb / 2, 30, 6 + hb, 6 + hb, RED); poly([[72 - hb * 1.5, 32], [93 + hb * 1.5, 32], [82.5, 45 + hb]], RED, 3, 0.55); dot(76, 28, 1.6, "#ffd4c0"); }, "#3a0410");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return quilted_puffer_mittens_hi;
},
function(){
const iced_yuzu_honey_tea_hi = (() => {
  // 輪切りゆずの蜂蜜アイス茶　12fps・48コマ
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

  const TEA = M("8a3c02 b45c04 dc8008 f6a410 ffc428 ffdc54 ffee90", TX.soft);
  const AIR = M("8cb4d0 b4d4e6 d8ecf6 f6fcff", TX.soft);
  const ICE = M("c08420 e8b848 fad878 fff0b4 ffffff", TX.soft, 1);
  const RIND = M("a86c00 d89c00 fcc808 ffe428 fff478", TX.speck, 0.6);
  const PULP = M("e09404 f8b814 ffd838 ffee78 fffbc0", TX.speck);
  const PITH = M("e8d890 fff4c4 fffef0", null);
  const LEAF = M("12481c 1e6c28 349434 62bc44 a4e064", TX.soft);
  const STRAW = M("1c5c50 2c8c74 48bc98 90e4c4 e0fff0", null, 1);
  const COASTER = M("3a1c0c 5c3014 844a22 ae6c34 d29456", TX.wood);
  const CX = 80;
  const half = y => 40 - (y - 40) * 0.085;
  function yuzu(x, y, r, sq, ang) {
    part(() => {
      const R = p => rot(p, x, y, ang);
      poly(R(oval(x, y, r, r * sq, 36)), RIND, 3, 0.66);
      poly(R(oval(x, y, r - 3, (r - 3) * sq, 32)), PITH, 1, 0.6);
      for (let k = 0; k < 8; k++) {
        const t = k * TAU / 8, q = [[x, y]];
        for (let j = 0; j <= 4; j++) { const u = t + 0.08 + j / 4 * (TAU / 8 - 0.16); q.push([x + Math.cos(u) * (r - 4.5), y + Math.sin(u) * (r - 4.5) * sq]); }
        poly(R(q), PULP, 2, 0.6);
        const [[px, py]] = R([[x + Math.cos(t + 0.4) * r * 0.45, y + Math.sin(t + 0.4) * r * 0.45 * sq]]);
        dot(px, py, 0.8, "#fffbc0");
      }
      ball(x, y, 2.5, 2.5 * sq, PITH);
    }, "#7a4c00");
  }
  function cube(x, y, s, ang) {
    part(() => {
      const R = p => rot(p, x, y, ang);
      poly(R(rbox(x - s, y - s, s * 2, s * 2, 4)), ICE, 4, 0.56);
      poly(R([[x - s + 3, y - s + 3], [x + s - 5, y - s + 3], [x + s - 9, y - s + 7], [x - s + 7, y - s + 7], [x - s + 7, y + s - 9], [x - s + 3, y + s - 5]]), "#fffef0");
      const q = R([[x - 2, y + s - 4], [x + s - 4, y - 1]]);
      line(q[0][0], q[0][1], q[1][0], q[1][1], "#fff0b4");
    }, "#a85c04");
  }
  function scene(f, a) {
    const bob = k => Math.round(2.6 * Math.sin(a * 2 + k));
    keep("coaster", 0, 0, () => {
      part(() => { poly(oval(CX, 143, 52, 8, 40), COASTER, 3, 0.36); poly(oval(CX, 139, 52, 8, 40), COASTER, 4, 0.66); curve(oval(CX, 139, 42, 5.5, 40, 0, TAU), "#5c3014"); }, "#1c0c04");
    });
    // ストロー（奥）
    keep("straw", 0, 0, () => {
      part(() => { cap(92, 112, 116, 14, 4.5, 4.5, STRAW); for (let k = 1; k < 7; k++) { const u = k / 7; line(92 + 24 * u - 4, 112 - 98 * u - 1, 92 + 24 * u + 4, 112 - 98 * u + 2, "#e0fff0"); } }, "#0c2c28");
    });
    // グラスの中身
    keep("tea", 0, 0, () => part(() => {
      area(CX - 42, 40, CX + 42, 137, TEA, (x, y) => {
        const w = half(y), u = (x - CX) / w;
        if (Math.abs(u) > 1 || y > 130 + 7 * Math.sqrt(1 - u * u) || y < 40 + 7 * Math.sqrt(1 - u * u)) return null;
        const surf = 56;
        if (y < surf) { paint(x, y, AIR, 0.6 - u * 0.24 + (y < 46 ? 0.2 : 0)); return null; }
        if (y < surf + 3) return 0.96;
        return 0.7 - (y - 60) / 190 - Math.abs(u) * 0.2 - (u > 0 ? u * 0.14 : 0) + (u > 0.78 ? 0.24 : 0);
      });
    }, "#5c2802"), "");
    for (let x = CX - 37; x <= CX + 37; x++) { const y = Math.round(56 + Math.sin(x * 0.12 + a * 2) * 1.8); line(x, y, x, y + 2, "#ffee90"); }
    // 氷・柚子・気泡
    keep("c1", 0, bob(0), () => cube(65, 68, 13, -0.25), "");
    keep("c2", 0, bob(2), () => cube(93, 74, 12, 0.35), "");
    keep("y1", 0, bob(1), () => yuzu(68, 93, 19, 0.86, -0.3), "");
    keep("c3", 0, bob(4), () => cube(96, 104, 11, -0.1), "");
    keep("y2", 0, Math.round(bob(3) * 0.6), () => yuzu(83, 118, 17, 0.62, 0.25), "");
    for (let i = 0; i < 20; i++) {
      const ph = (f / (i % 2 ? 48 : 24) + hash(i, 1)) % 1;
      const x = Math.round(CX - 30 + hash(i, 2) * 60 + Math.sin(ph * 12 + i) * 1.5), y = Math.round(127 - ph * 64);
      const r = 0.7 + hash(i, 3) * 1.8;
      if (r > 1.4) { curve(oval(x, y, r + 0.6, r + 0.6, 10, 0, TAU), "#fff0b4"); put(x - 1, y - 1, col("#ffffff")); }
      else dot(x, y, r, "#ffee90");
    }
    // 柚子の葉
    const s = Math.round(Math.sin(a) * 1.5);
    keep("leaf" + s, 0, 0, () => part(() => {
      poly(spline([[68, 58], [58, 49 + s], [44, 47 + s], [35, 53 + s], [46, 61], [58, 62], [68, 58]], 5), LEAF, 3, 0.56);
      line(66, 58, 40, 53 + s, "#a4e064");
      for (const x of [58, 50]) { line(x, 56, x - 5, 51 + s, "#62bc44"); line(x, 56, x - 5, 59, "#1e6c28"); }
    }, "#062c0c"), "");
    // グラス
    keep("glass", 0, 0, () => {
      part(() => {
        curve(oval(CX, 40, 41, 8, 50, 0, TAU), "#e8f8ff", 3);
        curve(oval(CX, 40, 40, 7, 30, 0.2, Math.PI - 0.2), "#ffffff", 2);
        line(CX - 40, 41, CX - half(130) - 1, 130, "#d8f0fc", 3);
        line(CX + 40, 41, CX + half(130) + 1, 130, "#9cc4dc", 3);
        curve(oval(CX, 130, half(130) + 1, 8, 24, 0, Math.PI), "#c8e8f8", 3);
      }, "#2c5070");
      part(() => {
        line(CX - 34, 52, CX - half(116) + 6, 112, "#ffffff", 4);
        line(CX - 28, 52, CX - 28, 76, "#ffffff");
        line(CX + 32, 92, CX + 30, 120, "#fff0b4", 2);
      }, "");
    });
    // ふちの輪切り
    keep("rim", 0, 0, () => yuzu(43, 36, 17, 0.95, 0.1), "");
    // 結露のしずく
    for (const [x, y, o] of [[47, 96, 0], [112, 72, 0.4], [106, 110, 0.7], [56, 118, 0.2]]) {
      const ph = (f / 48 + o) % 1, yy = Math.round(y + (ph > 0.6 ? (ph - 0.6) * 26 : 0));
      part(() => { ball(x, yy, 2.6, 3.4, AIR); put(x - 1, yy - 1, col("#ffffff")); }, "#5c84a4");
    }
    twinkle(f, 2, 50, 62, 9, "#fff0b4", "#b45c04");
    twinkle(f, 18, 100, 70 + bob(2), 7, "#fff0b4", "#b45c04");
    twinkle(f, 34, 74, 90 + bob(1), 7, "#fff0b4", "#b45c04");
    twinkle(f, 40, 132, 40, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return iced_yuzu_honey_tea_hi;
},
function(){
const balsa_glider_plane_hi = (() => {
  // 軽木のゴム飛ばし飛行機  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const W = mkRamp(["#5e3820","#b57b47","#edd09e","#fff7e0"], 11);
  const R = mkRamp(["#4a1118","#a8222a","#e8493f","#ffaa8f"], 11);
  const B = mkRamp(["#4a341d","#9e7540","#ecc973","#fff4ba"], 11);
  const S = mkRamp(["#4c5c75","#96adc7","#dce8f5","#ffffff"], 11);
  const G = hex("#dff5ff");
  const Y = hex("#ffe375");
  const oL = hex("#8a5b39");
  const oM = hex("#5e3622");
  const oD = hex("#301a16");
  return function(frame = 0) {
    clear();

    const t = frame % 24;
    const bob = Math.round(Math.sin(t * Math.PI / 12) * 8);
    const pitch = Math.sin(t * Math.PI / 12 - 0.5) * 0.05;
    const K = 2.27, P = (x, y) => rot(x * K, y * K + bob, 82, 84 + bob, pitch);

    const bw = [P(28, 28), P(44, 17), P(51, 20), P(36, 33)];
    poly(bw, (x, y) => shade(W, 0.72 - (y - 38) * 0.005, x, y, "woody"));
    poly([P(39, 20), P(45, 17), P(49, 19), P(43, 23)], (x, y) => shade(R, 0.55 - (y - 38) * 0.006, x, y, "gloss"));

    const tf = [P(9, 29), P(17, 25), P(20, 38), P(12, 39)];
    poly(tf, (x, y) => shade(R, 0.72 - (y - 56 - bob) * 0.012, x, y, "gloss"));
    line(...P(11, 30), ...P(17, 27), R[10], 1.1);

    const ts = [P(7, 40), P(19, 36), P(23, 39), P(11, 44)];
    poly(ts, (x, y) => shade(W, 0.80 - (y - 82 - bob) * 0.014, x, y, "woody"));

    const f0 = P(10, 41), f1 = P(57, 29);
    capsule(f0[0], f0[1], f1[0], f1[1], 5.0, (x, y, u, nd, dx, dy) => shade(W, 0.68 - dy * 0.44 - nd * 0.14, x, y, "woody"));
    for (let i = 0; i < 8; i++) {
      const u = 0.14 + i * 0.1, rx0 = f0[0] + (f1[0] - f0[0]) * u, ry0 = f0[1] + (f1[1] - f0[1]) * u + 7.2;
      line(rx0, ry0, rx0 + 8, ry0 - 2 + ((i + t) % 2 === 0 ? 2 : -2), i % 2 === 0 ? Y : B[3], 1.0);
    }

    const fw = [P(24, 36), P(36, 33), P(50, 46), P(38, 52)];
    poly(fw, (x, y) => shade(W, 0.84 - (x - 54) * 0.004 - (y - 75 - bob) * 0.005, x, y, "woody"));
    poly([P(30, 41), P(42, 38), P(45, 42), P(34, 46)], (x, y) => shade(R, 0.68 - (y - 88 - bob) * 0.014, x, y, "gloss"));
    line(...P(28, 35), ...P(39, 46), W[2], 0.7); line(...P(33, 34), ...P(44, 45), W[2], 0.7);
    line(...P(26, 38), ...P(38, 50), W[10], 1.2);

    ellipse(...P(57, 29), 6.8, 6.2, (x, y, u, v, d) => shade(R, 0.62 - (u + v) * 0.35 - d * 0.12, x, y, "gloss"));
    const pCen = P(60, 28), spin = (t / 24) * Math.PI * 8;
    for (let k = 0; k < 2; k++) {
      const a = spin + k * Math.PI;
      capsule(pCen[0], pCen[1], pCen[0] + Math.sin(a) * 8.5, pCen[1] + Math.cos(a) * 24, 3.0, (x, y, u, nd) => shade(B, 0.78 - u * 0.25 - nd * 0.2, x, y, "woody"));
    }
    ring(pCen[0], pCen[1], 8.2, 23, 0.6, G, spin + 0.3, spin + 1.0);
    ellipse(pCen[0], pCen[1], 3.8, 3.8, (x, y, u, v) => shade(S, 0.75 - (u + v) * 0.35, x, y, "metal"));
    outlineSel(oL, oM, oD);
    if (t % 12 < 8) { line(18 + (t % 6) * 2, 54 + bob, 30 + (t % 6) * 2, 51 + bob, G, 0.8); }

    return flush();
  };
})();
return balsa_glider_plane_hi;
},
function(){
const fencing_scoring_box_hi = (() => {
  // フェンシングの得点ランプ器  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const D = mkRamp(["#121421","#272e45","#475375","#8294bd"], 11);
  const M = mkRamp(["#3d475e","#7c8ca8","#c5d4eb","#ffffff"], 11);
  const R = mkRamp(["#3d0c12","#8f1b22","#e03932","#ff9685"], 11);
  const G = mkRamp(["#0b3620","#188545","#42eb77","#e6ffdb"], 11);
  const Y = mkRamp(["#75470c","#d9981c","#ffe266","#fffce0"], 11);
  const oL = hex("#566485");
  const oM = hex("#2d3347");
  const oD = hex("#11121c");
  return function(frame = 0) {
    clear();

    const t = frame % 36;
    const hit = ((t + 10) % 36) >= 6 && ((t + 10) % 36) <= 26;
    const peak = ((t + 10) % 36) >= 8 && ((t + 10) % 36) <= 16;
    bez([25, 118], [16, 130], [30, 139], 3.6, D[2], 16);
    bez([139, 118], [148, 130], [134, 139], 3.6, D[2], 16);
    rrect(34, 120, 21, 12, 3, (x, y) => shade(M, y < 126 ? 0.65 : 0.28, x, y, "metal"));
    rrect(109, 120, 21, 12, 3, (x, y) => shade(M, y < 126 ? 0.65 : 0.28, x, y, "metal"));

    rrect(23, 48, 118, 78, 11, (x, y, u, v) => shade(D, 0.72 - v * 0.48 - Math.abs(u - 0.35) * 0.16, x, y, "metal"));
    rrect(32, 59, 100, 55, 6, (x, y, u, v) => shade(D, 0.20 + (v < 0.08 ? -0.1 : v * 0.12), x, y, "stone"));
    line(32, 52, 132, 52, M[8], 1.2);

    ellipse(59, 86, 24, 24, (x, y, u, v, d) => shade(M, d > 0.88 ? 0.25 : 0.72 - (u + v) * 0.34, x, y, "metal"));
    ellipse(59, 86, 19.5, 19.5, (x, y, u, v, d) => {
      if (Math.hypot(u + 0.34, v + 0.34) < 0.22) return R[10];
      return shade(R, 0.62 - d * 0.42 - (u + v) * 0.18, x, y, "gloss");
    });

    ellipse(105, 86, 24, 24, (x, y, u, v, d) => shade(M, d > 0.88 ? 0.25 : 0.72 - (u + v) * 0.34, x, y, "metal"));
    ellipse(105, 86, 19.5, 19.5, (x, y, u, v, d) => {
      if (hit) {
        if (Math.hypot(u + 0.30, v + 0.32) < 0.26) return M[10];
        return shade(G, 1.0 - d * (peak ? 0.35 : 0.56), x, y, "gloss");
      }
      if (Math.hypot(u + 0.34, v + 0.34) < 0.20) return G[7];
      return shade(G, 0.48 - d * 0.34, x, y, "gloss");
    });
    rrect(77, 102, 10, 7, 1.5, hit ? Y[9] : Y[2]);
    rrect(71, 36, 22, 12, 3, (x, y, u) => shade(M, 0.78 - u * 0.42, x, y, "metal"));
    outlineSel(oL, oM, oD);
    if (hit) {
      sparkle(105, 42 - ((t - 6) % 10), peak ? 9 : 6, M[10], G[8]);
      sparkle(132, 58, 6, M[10], Y[8]);
      line(105, 49, 105, 30, G[10], 1.4); line(126, 61, 141, 46, G[9], 1.3);
    }

    return flush();
  };
})();
return fencing_scoring_box_hi;
},
function(){
const stained_glass_moon_charm_hi = (() => {
  // 三日月のステンド飾り  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const B = mkRamp(["#0c1a4d","#1c46a8","#3c96f5","#c2efff"], 11);
  const I = mkRamp(["#1c1459","#3f30ad","#7566ed","#d4d1ff"], 11);
  const G = mkRamp(["#593810","#ba8226","#f2c852","#fff7ba"], 11);
  const L = hex("#1b1d30");
  const W = hex("#ffffff");
  const oL = hex("#4c5985");
  const oM = hex("#262b4d");
  const oD = hex("#111224");
  return function(frame = 0) {
    clear();

    const t = frame % 48;
    const swing = Math.sin(t * Math.PI / 24) * 0.14;
    const pivX = 82, pivY = 20, P = (x, y) => rot(x, y, pivX, pivY, swing);
    ring(pivX, pivY, 7, 7, 1.8, G[6]);
    line(pivX, pivY + 6, ...P(82, 41), G[4], 1.6);
    const moonC = P(80, 86), cutC = P(98, 80);
    for (let y = 32; y < 144; y++) {
      for (let x = 28; x < 140; x++) {
        const d1 = Math.hypot(x - moonC[0], y - moonC[1]), d2 = Math.hypot(x - cutC[0], y - cutC[1]);
        if (d1 <= 46 && d2 >= 33) {
          const lp = rot(x, y, pivX, pivY, -swing);
          const ang = Math.atan2(lp[1] - 86, lp[0] - 80), rad = Math.hypot(lp[0] - 80, lp[1] - 86);
          const seg = Math.floor((ang + Math.PI) / 0.68);
          if (Math.abs(((ang + Math.PI) % 0.68) - 0.34) > 0.305 || Math.abs(rad - 35.5) < 1.5 || d1 > 43.2 || d2 < 35.5) px(x, y, L);
          else {
            const ramp = (seg % 4 === 2) ? I : B;
            const sh = 0.52 + (rad < 35.5 ? 0.28 : 0.0) + Math.sin(t * Math.PI / 24 + seg * 0.9) * 0.16;
            px(x, y, shade(ramp, sh - (lp[0] - 80) * 0.005, x, y, "gloss"));
          }
        }
      }
    }
    const stTop = P(98, 61), stPos = P(100, 86);
    line(stTop[0], stTop[1], stPos[0], stPos[1], G[5], 1.2);
    const sp = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + swing, rr = i % 2 === 0 ? 12.8 : 5.6; sp.push([stPos[0] + Math.cos(a) * rr, stPos[1] + Math.sin(a) * rr]); }
    poly(sp, (x, y) => shade(G, 0.85 - (x - stPos[0] + y - stPos[1]) * 0.025, x, y, "metal"));
    const bdPos = P(75, 139); line(...P(75, 130), bdPos[0], bdPos[1] - 4, G[5], 1.2);
    ellipse(bdPos[0], bdPos[1], 5.8, 7.6, (x, y, u, v) => shade(B, 0.72 - (u + v) * 0.35, x, y, "gloss"));
    outlineSel(oL, oM, oD);
    if (Math.sin(t * Math.PI / 12) > 0.25) sparkle(...P(45, 70), 8, W, B[9]);
    if (Math.sin((t + 16) * Math.PI / 12) > 0.25) sparkle(...P(107, 114), 6, W, G[9]);

    return flush();
  };
})();
return stained_glass_moon_charm_hi;
},
function(){
const wooden_rain_wheel_hi = (() => {
  // 砂が鳴る回転木製ドラム  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const W = mkRamp(["#3b1b10","#7c4024","#bd7642","#f2bd80"], 11);
  const G = mkRamp(["#4a6b8a","#85b3cf","#c9e8fa","#ffffff"], 11);
  const S = mkRamp(["#8c621c","#d9a643","#ffe278","#fff8d4"], 11);
  const C = mkRamp(["#1c5e8c","#35a6db","#8ee6ff","#e6fcff"], 11);
  const M = mkRamp(["#4f3718","#b88b32","#ffe073"], 11);
  const oL = hex("#9e623a");
  const oM = hex("#61341e");
  const oD = hex("#2e1610");
  return function(frame = 0) {
    clear();

    const t = frame % 48, ang = (t / 48) * Math.PI * 2, cx = 82, cy = 82;
    ellipse(cx + 4, cy + 6, 50, 50, (x, y) => shade(W, 0.26, x, y, "woody"));
    ellipse(cx, cy, 50, 50, (x, y, u, v) => shade(W, 0.66 - u * 0.30 - v * 0.34, x, y, "woody"));
    for (let i = 0; i < 8; i++) {
      const a = ang + (i / 8) * Math.PI * 2;
      ellipse(cx + Math.cos(a) * 43, cy + Math.sin(a) * 43, 3.2, 3.2, (x, y, u, v) => shade(M, 0.72 - (u + v) * 0.35, x, y, "metal"));
    }
    ellipse(cx, cy, 37.5, 37.5, (x, y, u, v, d) => {
      if (d > 0.92) return W[1];
      if (u + v < -0.68) return G[10];
      return shade(G, 0.72 - d * 0.32 - (u + v) * 0.14, x, y, "gloss");
    });
    for (let i = 0; i < 4; i++) {
      const a = ang + i * Math.PI / 2;
      capsule(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, cx + Math.cos(a) * 35, cy + Math.sin(a) * 35, 3.0, (x, y, u, nd, dx, dy) => shade(W, 0.66 - dy * 0.3 - nd * 0.18, x, y, "woody"));
    }
    ellipse(cx, cy, 8.2, 8.2, (x, y, u, v) => shade(W, 0.76 - (u + v) * 0.32, x, y, "woody"));
    for (let i = 0; i < 24; i++) {
      const seed = (i * 19 + 7) % 29, fall = ((t * 3.1 + seed * 3.8) % 58) - 29;
      const sx = cx + Math.sin(seed * 1.3 + ang * 0.4) * 26, sy = cy + fall;
      if (Math.hypot(sx - cx, sy - cy) < 34) ellipse(sx, sy, 1.8, 1.8, i % 2 === 0 ? S[9] : C[7]);
    }
    ellipse(cx, cy + 28, 21, 8, (x, y, u, v) => Math.hypot(x - cx, y - cy) > 36 ? 0 : shade(S, 0.72 - v * 0.35, x, y, "moss"));
    line(56, 66, 70, 52, G[10], 1.5);
    outlineSel(oL, oM, oD);
    const p1 = (t % 24) / 24;
    if (p1 < 0.85) { const rr = 53 + p1 * 15; ring(cx, cy, rr, rr, 1.1, p1 < 0.45 ? C[10] : C[6], -0.55, 0.55); ring(cx, cy, rr, rr, 1.1, p1 < 0.45 ? C[10] : C[6], Math.PI - 0.55, Math.PI + 0.55); }

    return flush();
  };
})();
return wooden_rain_wheel_hi;
},
function(){
const braided_hemp_cord_hi = (() => {
  // 撚り合わせた太い麻紐巻き  12fps

  const SZ = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mkRamp(stops, steps) {
    const n = steps || 11, rgb = stops.map(h => { const v = parseInt(h.slice(1), 16); return [(v >>> 16) & 255, (v >>> 8) & 255, v & 255]; });
    const res = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (rgb.length - 1);
      const a = Math.floor(f), b = Math.min(rgb.length - 1, a + 1), t = f - a;
      const r = Math.round(rgb[a][0] + (rgb[b][0] - rgb[a][0]) * t);
      const g = Math.round(rgb[a][1] + (rgb[b][1] - rgb[a][1]) * t);
      const bl = Math.round(rgb[a][2] + (rgb[b][2] - rgb[a][2]) * t);
      res[i] = (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
    }
    return res;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function shade(ramp, val, x, y, tex, amt) {
    const xi = x | 0, yi = y | 0;
    let v = val;
    if (tex === "grain" || tex === "woody") v += Math.sin(yi * 0.24 + (hash2(xi >> 3, yi >> 3) - 0.5) * 1.4) * 0.09;
    else if (tex === "stone" || tex === "moss") v += (noise(xi * 0.16, yi * 0.16) - 0.5) * 0.26;
    else if (tex === "metal") v += Math.sin((xi + yi) * 0.14) * 0.08;
    else if (tex === "knit") v += Math.sin(xi * 0.65) * 0.08 + Math.sin(yi * 0.55) * 0.08;
    else if (tex === "fur") v += (hash2(xi >> 1, yi >> 2) - 0.5) * 0.14;
    else if (tex === "gloss") v += (hash2(xi >> 2, yi >> 2) - 0.5) * 0.04;
    const d = (B4[yi & 3][xi & 3] / 16 - 0.5) * (amt === undefined ? 0.09 : amt);
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function clear() { out.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c) out[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  function rot(x, y, cx, cy, a) {
    const dx = x - cx, dy = y - cy, ca = Math.cos(a), sa = Math.sin(a);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            if (ox * ox + oy * oy <= rr + 0.2) px(fx + ox, fy + oy, c);
          }
        }
      }
    }
  }
  function segDist(x, y, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
    const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t);
    return [Math.hypot(dx, dy), t, dx, dy];
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const s = segDist(x, y, x0, y0, x1, y1);
        if (s[0] <= r) {
          const c = typeof fn === "function" ? fn(x, y, s[1], s[0] / (r || 1), s[2] / (r || 1), s[3] / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    const minX = Math.max(0, Math.floor(x0)), maxX = Math.min(SZ - 1, Math.ceil(x0 + w - 1));
    const minY = Math.max(0, Math.floor(y0)), maxY = Math.min(SZ - 1, Math.ceil(y0 + h - 1));
    const xL = x0 + r, xR = x0 + w - 1 - r, yT = y0 + r, yB = y0 + h - 1 - r;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = x < xL ? xL : x > xR ? xR : x;
        const cy = y < yT ? yT : y > yB ? yB : y;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          const c = typeof fn === "function" ? fn(x, y, (x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function bez(p0, p1, p2, r, fn, steps) {
    const n = steps || 28;
    let lx = p0[0], ly = p0[1];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const nx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ny = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      capsule(lx, ly, nx, ny, typeof r === "function" ? r(t) : r, (x, y, st, nd, dx, dy) =>
        typeof fn === "function" ? fn(x, y, t, nd, dx, dy) : fn
      );
      lx = nx; ly = ny;
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(36, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) {
        if (thick <= 0.7) rpx(fx, fy, c);
        else ellipse(fx, fy, thick, thick, c);
      }
    }
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r - 3) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 3) {
      px(xi - 1, yi - 1, core); px(xi + 1, yi - 1, core);
      px(xi - 1, yi + 1, core); px(xi + 1, yi + 1, core);
      px(xi - 2, yi - 2, glow); px(xi + 2, yi - 2, glow);
      px(xi - 2, yi + 2, glow); px(xi + 2, yi + 2, glow);
    }
  }
  const tmp = new Uint8Array(SZ * SZ);
  // Crisp selective painterly outline (warm/cool lit top rim, rich deep lower shadow rim!)
  function outlineSel(cLight, cMid, cDark) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!out[i] && (out[i - 1] || out[i + 1] || out[i - SZ] || out[i + SZ])) tmp[i] = 1;
      }
    }
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!tmp[i]) continue;
        const litTop = (out[i + SZ] && !out[i - SZ]) || (out[i + 1] && !out[i - 1]);
        const shadowBot = (out[i - SZ] && !out[i + SZ]) || (out[i - 1] && !out[i + 1]);
        out[i] = shadowBot ? cDark : litTop ? cLight : cMid;
      }
    }
  }
  function edgeLine(pts, c, r) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r === undefined ? 0.6 : r);
    }
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const H = mkRamp(["#3d2516","#7d5634","#bd925f","#f7e5c1"], 11);
  const oL = hex("#9e754d");
  const oM = hex("#634128");
  const oD = hex("#2e1d14");
  return function(frame = 0) {
    clear();

    const t = frame % 40, sway = Math.sin(t * Math.PI / 20) * 6.8, cx = 78, cy = 80;
    for (let layer = 0; layer < 3; layer++) {
      const ly = cy + 23 - layer * 21, rx = 45 - layer * 3, ry = 23.5 - layer * 1.1;
      if (layer === 2) ellipse(cx, ly, rx - 11, ry - 7, H[1]);
      for (let i = 0; i <= 34; i++) {
        const a = (i / 34) * Math.PI * 2;
        if (Math.sin(a) < -0.15 && layer < 2) continue;
        const twist = Math.sin(a * 14 + layer * 1.8);
        ellipse(cx + Math.cos(a) * rx, ly + Math.sin(a) * ry, 10.6, 9.6, (x, y, u, v, d) =>
          shade(H, 0.66 - v * 0.34 - u * 0.14 + twist * 0.22 - d * 0.12, x, y, "knit")
        );
      }
    }
    for (let i = 0; i <= 22; i++) {
      const a = 0.4 + (i / 22) * Math.PI * 1.65, twist = Math.sin(a * 10);
      ellipse(cx + Math.cos(a) * 26, cy - 20 + Math.sin(a) * 14, 8.2, 7.2, (x, y, u, v, d) => shade(H, 0.72 - v * 0.32 + twist * 0.22 - d * 0.12, x, y, "knit"));
    }
    const tx = 132 + sway * 0.5, ty = 118 - Math.abs(sway) * 0.4;
    bez([112, 100], [125 + sway * 0.3, 100], [tx, ty], 7.6, (x, y, u, nd, dx, dy) => shade(H, 0.68 - dy * 0.35 + Math.sin(u * 18) * 0.22 - nd * 0.16, x, y, "knit"), 16);
    for (let k = -2; k <= 2; k++) line(tx + 2, ty + k * 1.4, tx + 11 + sway * 0.3, ty + k * 4.4 + Math.sin(t * Math.PI / 10 + k) * 2.5, k % 2 === 0 ? H[9] : H[5], 1.1);
    capsule(34, 65, 39, 98, 4.6, (x, y, u, nd, dx) => shade(H, 0.54 - dx * 0.35, x, y, "grain"));
    outlineSel(oL, oM, oD);

    return flush();
  };
})();
return braided_hemp_cord_hi;
}
]);
