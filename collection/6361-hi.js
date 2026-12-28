window.pixelBatch("6361-hi",[
function(){
const diving_puffin_chick_hi = (() => {
  // よちよち歩くツノメドリ雛　12fps・48コマ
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

  const DOWN = M("18161e 2a2732 403c4a 5a5464 7a7282 9e95a2", TX.fur);
  const BELLY = M("8e8894 b4aeb8 d6d2da efecf0 ffffff", TX.fur);
  const CHEEK = M("5e5a6a 827e8e a8a4b2 cac6d0", TX.fur);
  const BEAK = M("2a1c24 463038 6a484a 94685c", null, 0.6);
  const BEAKTIP = M("8a2c10 c4501c ee7c2a ffac4a", null, 0.6);
  const FOOT = M("8c340c c4581a ee8428 ffb046 ffd884", TX.speck);
  const EYE = M("08060c 16101c 2a2030", null, 1);
  function tuft(x, y, dx, dy, m) { part(() => { poly([[x - dy * 0.5, y + dx * 0.5], [x + dx, y + dy], [x + dy * 0.5, y - dx * 0.5]], m, 0, 0.5); }, "#14101a", false); }
  function scene(f, a) {
    const sx = Math.round(6 * Math.sin(a));
    const step = Math.sin(a * 2);
    const bob = -Math.round(3 * Math.abs(step));
    const lean = Math.round(2 * Math.sin(a * 2 + 0.3)), tilt = 0.045 * lean;
    const flap = 0.5 + 0.5 * Math.sin(a * 4);
    const blink = f >= 34 && f < 37;
    const X = 82 + sx, Y = 92 + bob;
    const R = p => rot(p, X, 132, tilt);
    // 足
    for (const s of [-1, 1]) {
      const lift = Math.round(Math.max(0, step * s) * 6);
      part(() => {
        const x = X + s * 19, y = 138 - lift;
        cap(x, y - 14, x, y, 4.5, 4, FOOT);
        poly([[x - 4, y - 3], [x + 4, y - 3], [x + s * 4 + 13, y + 6], [x + s * 4 + 5, y + 4], [x + s * 4, y + 8], [x + s * 4 - 5, y + 4], [x + s * 4 - 13, y + 6]], FOOT, 3, 0.62);
        line(x, y, x + s * 4, y + 6, "#8c340c");
      }, "#3a1404");
    }
    // 翼
    for (const s of [-1, 1]) {
      part(() => {
        const [[x0, y0]] = R([[X + s * 34, Y - 2]]);
        const ang = 1.15 - flap * 1.3;
        const x1 = x0 + s * Math.cos(ang) * 25, y1 = y0 + Math.sin(ang) * 25;
        cap(x0, y0, x0 + (x1 - x0) * 0.6, y0 + (y1 - y0) * 0.6, 9, 11, DOWN);
        cap(x0 + (x1 - x0) * 0.6, y0 + (y1 - y0) * 0.6, x1, y1, 11, 3, DOWN);
        for (const u of [0.45, 0.65, 0.85]) {
          const bx = x0 + (x1 - x0) * u, by = y0 + (y1 - y0) * u;
          line(bx, by + 2, bx + s * 3, by + 9 - u * 4, "#18161e", 2);
        }
      }, "#0e0a14");
    }
    // 胴体
    keep("body" + lean, sx, bob, () => {
    const X = 82, Y = 92, R = p => rot(p, X, 132, tilt);
    part(() => {
      const [[x, y]] = R([[X, Y + 8]]);
      ball(x, y, 40, 38, DOWN, tilt);
      for (let k = 0; k < 22; k++) {
        const t = -0.35 + k / 21 * (Math.PI + 0.7), cx = x + Math.cos(t) * 39, cy = y + Math.sin(t) * 37;
        tuft(cx, cy, Math.cos(t) * 4, Math.sin(t) * 4 + 1.5, DOWN);
      }
    }, "#0e0a14");
    part(() => {
      const [[x, y]] = R([[X, Y + 17]]);
      ball(x, y, 25, 26, BELLY, tilt);
      for (let i = 0; i < 26; i++) { const px = Math.round(x + (hash(i, 1) - 0.5) * 36), py = Math.round(y + (hash(i, 2) - 0.5) * 36); line(px, py, px + 1, py + 3, "#c4bec8"); }
    }, "#4a4454");
    }, "#0e0a14");
    // 頭
    keep("head" + lean, sx, bob, () => {
    const X = 82, Y = 92, R = p => rot(p, X, 132, tilt);
    part(() => {
      const [[x, y]] = R([[X, Y - 28]]);
      ball(x, y, 33, 29, DOWN, tilt);
      for (const [dx, dy] of [[-7, -27], [-1, -29], [6, -27]]) tuft(x + dx, y + dy, dx * 0.45, -8, DOWN);
      for (let k = 0; k < 7; k++) { const t = Math.PI * 1.15 + k * 0.12; tuft(x + Math.cos(t) * 31, y + Math.sin(t) * 27, -3.5, -2, DOWN); tuft(x - Math.cos(t) * 31, y + Math.sin(t) * 27, 3.5, -2, DOWN); }
    }, "#0e0a14");
    for (const s of [-1, 1]) part(() => { const [[x, y]] = R([[X + s * 15, Y - 23]]); ball(x, y, 14, 15, CHEEK, tilt - s * 0.3); }, "#3a3446");
    }, "#0e0a14");
    for (const s of [-1, 1]) {
      const [[x, y]] = R([[X + s * 14, Y - 29]]);
      if (blink) part(() => curve([[x - 6, y], [x, y + 3], [x + 6, y]], "#16101c", 2), "");
      else part(() => { ball(x, y, 6, 7, EYE); dot(x - 2, y - 3, 2, "#ffffff"); put(Math.round(x + 2), Math.round(y + 3), col("#c8d8ff")); }, "#e6e2ee");
      part(() => { const [[bx, by]] = R([[X + s * 23, Y - 17]]); area(bx - 5, by - 3, bx + 5, by + 3, "#f4a0a8", (px, py) => ((px - bx) / 5) ** 2 + ((py - by) / 2.6) ** 2 > 1 || (px + py) % 2 ? null : 0); }, "");
    }
    // くちばし
    part(() => {
      poly(R([[X - 9, Y - 22], [X, Y - 27], [X + 9, Y - 22], [X + 5, Y - 14], [X, Y - 8], [X - 5, Y - 14]]), BEAK, 5, 0.55);
      poly(R([[X - 5, Y - 14], [X, Y - 16], [X + 5, Y - 14], [X, Y - 8]]), BEAKTIP, 3, 0.6);
      const q = R([[X - 7, Y - 19], [X, Y - 16], [X + 7, Y - 19], [X - 1, Y - 25]]);
      line(q[0][0], q[0][1], q[1][0], q[1][1], "#2a1c24"); line(q[1][0], q[1][1], q[2][0], q[2][1], "#2a1c24");
      dot(q[3][0], q[3][1], 1, "#d4a898");
    }, "#140a10");
    // 足元のほこり
    if (Math.abs(step) < 0.45) fx(() => { for (const s of [-1, 1]) { dot(X + s * 38, 144, 2, "#e4e0ec"); dot(X + s * 45, 141, 1, "#e4e0ec"); } }, "#8d89a8");
    twinkle(f, 14, X + 34, 38, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return diving_puffin_chick_hi;
},
function(){
const crispy_garlic_toast_hi = (() => {
  // 香ばしいガーリックトースト　12fps・48コマ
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

  const CRUST = M("3e1606 6a2a08 9a4a0e c87018 e89a2c ffc454", TX.speck, 0.5);
  const CRUMB = M("b46c1c d8962e eebc50 fbd878 ffeca6 fff8d4", TX.stone);
  const BUTTER = M("c87c08 e8a410 ffcc20 ffe660 fff8b8 ffffff", TX.soft, 1);
  const HERB = M("123c10 1f6018 3a8a22 66b432 a4da50", null);
  const GARLIC = M("c49a50 e4c478 f8e4a4 fff6d4", TX.speck);
  const BOARD = M("3c1e10 603418 8a5228 b0743c d09a5a", TX.wood);
  const STEAM = M("cdc8da e6e3ee f8f7fc ffffff", TX.soft);
  const CX = 82, CY = 100;
  function ring(rx, ry, cy, wob) {
    const p = [];
    for (let i = 0; i < 48; i++) {
      const t = i / 48 * TAU, w = 1 + Math.sin(t * 5 + 1) * 0.018 * wob + Math.sin(t * 11) * 0.012 * wob;
      p.push([CX + Math.cos(t) * rx * w, cy + Math.sin(t) * ry * w]);
    }
    return p;
  }
  function steam(x, y, f, k) {
    for (let i = 0; i < 3; i++) {
      const ph = (f / 48 + i / 3 + k * 0.17) % 1, h = ph * 34;
      if (ph > 0.9) continue;
      const w = Math.sin(ph * Math.PI) * 2.6 + 0.8;
      fx(() => { for (let j = 0; j < 14; j++) { const yy = y - h - j, xx = x + Math.sin(yy * 0.17 + k * 2) * 4.5; ball(xx, yy, Math.max(0.8, w * Math.sin((j + 0.7) / 15 * Math.PI)), 1.2, STEAM); } }, "#a49cbc");
    }
  }
  function scene(f, a) {
    keep("board", 0, 0, () => {
      part(() => {
        poly(rbox(14, 112, 136, 30, 14), BOARD, 6, 0.45);
        poly(rbox(14, 106, 136, 28, 14), BOARD, 4, 0.68);
        for (const y of [112, 118, 124, 129]) curve([[20, y], [50, y - 2], [90, y + 1], [144, y - 1]], "#8a5228");
        ball(139, 118, 4, 3, BOARD); dot(139, 118, 2, "#3c1e10");
      }, "#1e0c06");
    });
    keep("toast", 0, 0, () => {
      part(() => {
        poly(ring(62, 34, CY + 10, 1), CRUST, 8, 0.36);
        for (let x = 28; x < 140; x += 9) { const u = (x - CX) / 62, y = CY + 10 + 34 * Math.sqrt(Math.max(0, 1 - u * u)) - 7; line(x, y, x + 3, y + 3, "#3e1606", 2); }
      }, "#220a02");
      part(() => { poly(ring(62, 35, CY - 1, 1), CRUST, 9, 0.66); }, "#4a1c04");
      part(() => {
        poly(ring(53, 28, CY - 3, 2.2), CRUMB, 5, 0.62);
        // 気泡の穴
        for (let i = 0; i < 26; i++) {
          const t = i * 2.4, r = Math.sqrt((i + 0.5) / 26) * 0.88;
          const x = CX + Math.cos(t) * r * 49, y = CY - 3 + Math.sin(t) * r * 25, s = 1.6 + hash(i, 7) * 3.4;
          part(() => { ball(x, y, s, s * 0.62, M("8a4a10 a8641a c4842a", null)); curve(oval(x, y + 0.4, s, s * 0.62, 8, 0.2, Math.PI - 0.2), "#fff0b0"); }, "#c8862a", false);
        }
        // こんがり焼き目
        for (let i = 0; i < 200; i++) {
          const t = hash(i, 1) * TAU, r = 0.78 + hash(i, 2) * 0.22;
          dot(CX + Math.cos(t) * r * 51, CY - 3 + Math.sin(t) * r * 26.5, hash(i, 3) * 1.4, hash(i, 4) < 0.5 ? "#c87818" : "#e09c30");
        }
      }, "#8a3a08");
      // とけたバター
      part(() => {
        poly(spline([[50, 88], [66, 79], [88, 82], [108, 80], [116, 92], [104, 102], [108, 110], [96, 112], [86, 104], [64, 106], [48, 99], [50, 88]], 6), BUTTER, 8, 0.56);
        curve([[56, 89], [68, 83], [82, 85]], "#fff8b8", 3); curve([[100, 109], [102, 106]], "#fff8b8", 2);
      }, "#b46804");
      part(() => { poly([[68, 84], [86, 78], [100, 84], [82, 91]], BUTTER, 2, 0.86); poly([[68, 84], [82, 91], [82, 98], [68, 91]], BUTTER, 2, 0.6); poly([[82, 91], [100, 84], [100, 90], [82, 98]], BUTTER, 2, 0.42); line(71, 84, 85, 79, "#ffffff", 2); }, "#a85c04");
      // にんにくとパセリ
      for (const [x, y, t] of [[45, 96, 0.4], [113, 101, -0.5], [72, 111, 0.1], [112, 84, 0.8]]) part(() => { ball(x, y, 6, 3.6, GARLIC, t); line(x - 3, y, x + 3, y - 1, "#fff6d4"); }, "#8a5a14");
      for (let i = 0; i < 24; i++) {
        const t = i * 2.4 + 0.7, r = Math.sqrt((i + 0.5) / 24) * 0.93;
        const x = Math.round(CX + Math.cos(t) * r * 49 + (hash(i, 9) - 0.5) * 6), y = Math.round(CY - 4 + Math.sin(t) * r * 25);
        part(() => { const m = HERB, q = hash(i, 5) * TAU; ball(x, y, 2.8, 1.5, m, q); if (i % 2) ball(x + 2, y - 1, 1.8, 1.2, m, q + 1.3); }, "#0c2c0a", false);
      }
    });
    // 脂のつや
    const sweep = 30 + (f % 48) * 2.6;
    for (let y = 74; y < 128; y++) for (let x = 30; x < 136; x++) {
      const d = x + (y - 100) * 0.8 - sweep;
      if (d < 0 || d > 9 || ((x - CX) / 51) ** 2 + ((y - CY + 3) / 26) ** 2 > 1) continue;
      const i = y * N + x, c = main[i];
      if ((c & 255) > 150) main[i] = mix(c, col("#ffffff"), d > 2 && d < 6 ? 0.5 : 0.22);
    }
    twinkle(f, 0, 66, 90, 8, "#fff09a", "#b46804");
    twinkle(f, 16, 103, 95, 7, "#fff09a", "#b46804");
    twinkle(f, 32, 88, 80, 6, "#fff09a", "#b46804");
    steam(46, 66, f, 0);
    steam(83, 62, f, 1);
    steam(118, 68, f, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return crispy_garlic_toast_hi;
},
function(){
const blinking_eyelid_lash_hi = (() => {
  // ぱちりと瞬くまつげの瞳　12fps・48コマ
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

  const SKIN = M("9c4c48 c06e60 dc9280 f0b29a fcceb4 ffe4d0", TX.soft);
  const WHITE = M("9c90b4 bcb2cc dcd6e6 f4f2f8 ffffff", TX.soft);
  const AMBER = M("3c1604 6e2e04 a85408 dc8410 ffb428 ffdc60 fff4ac", TX.soft);
  const BROW = M("2c140c 4c2614 6e3a1e 94542c", TX.fur);
  const CX = 82, CY = 90;
  function lids(open) {
    // 上まぶたと下まぶたの縁。open=1で全開
    const up = [], lo = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 15 - 1, x = CX + u * 52, k = Math.pow(1 - u * u, 0.72);
      const base = CY + 6 - u * 6;
      const top = base - 31 * k * (1 - 0.1 * u);
      const bottom = base + 24 * k;
      lo.push([x, bottom - (1 - open) * 4 * k]);
      up.push([x, top + (bottom - 4 * k - top) * (1 - open)]);
    }
    return { up, lo };
  }
  function lash(x, y, dx, dy, len, w) {
    const ex = x + dx * len, ey = y + dy * len;
    const q = spline([[x, y], [x + dx * len * 0.55 - dy * len * 0.08, y + dy * len * 0.55], [ex + dx * 2, ey - Math.abs(dx) * 4]], 6);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], "#1a0a12", Math.max(1, Math.round(w * (1 - i / q.length) + 0.6)));
  }
  function scene(f, a) {
    const table = { 20: 0.7, 21: 0.35, 22: 0.08, 23: 0, 24: 0, 25: 0.12, 26: 0.4, 27: 0.72, 28: 0.92 };
    const open = f in table ? table[f] : 1;
    const { up, lo } = lids(open);
    // 肌
    keep("skin", 0, 0, () => {
      part(() => {
        const p = spline([[14, 92], [20, 62], [44, 45], [82, 38], [122, 44], [144, 60], [151, 86], [138, 118], [110, 134], [74, 138], [40, 128], [20, 112], [14, 92]], 6);
        area(12, 36, 154, 140, SKIN, (x, y) => {
          let inside = false;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
          if (!inside) return null;
          const d = Math.hypot((x - 82) / 70, (y - 88) / 52);
          const socket = Math.max(0, 1 - Math.hypot((x - 82) / 58, (y - 80) / 24));
          return 0.82 - Math.max(0, d - 0.55) * 0.55 - (x - 82) * 0.0012 - socket * 0.2;
        });
      }, "#6e2c30");
    });
    // 眉
    const lift = Math.round((1 - open) * 2);
    keep("brow", 0, lift, () => {
      part(() => {
        const q = spline([[34, 49], [52, 33], [82, 27], [112, 30], [134, 42]], 7);
        for (let i = 0; i < q.length - 1; i++) { const r = 5.6 * (1 - i / q.length * 0.72); cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r, r, BROW); }
        for (let i = 1; i < q.length - 2; i++) { const r = 5 * (1 - i / q.length * 0.6); line(q[i][0] - 2, q[i][1] + r, q[i][0] + 4, q[i][1] - r - 1, i % 2 ? "#94542c" : "#4c2614"); }
      }, "#3a160c");
    });
    const look = f >= 34 && f < 44 ? 3 : 0, tw = Math.sin(a * 3) > 0.5 ? 1 : 0;
    keep("eye" + open + "_" + look + "_" + tw, 0, 0, () => eyeLayer(open, up, lo, look, tw), "");
    twinkle(f, 2, 120, 62, 8);
    twinkle(f, 30, 44, 68, 7);
    twinkle(f, 40, 134, 112, 6);
  }
  function eyeLayer(open, up, lo, look, tw) {
    // 二重の線
    const crease = up.map(([x, y], i) => [x, Math.round(open * (Math.min(y, CY) - 11) + (1 - open) * (CY - 8 - 17 * (1 - (i / 15 - 1) ** 2)))]);
    curve(crease.filter((_, i) => i % 5 === 0 && i > 0 && i < 30), "#c06e60", 2);
    curve(crease.filter((_, i) => i % 5 === 0 && i > 4 && i < 26).map(([x, y]) => [x, y - 3]), "#ffe4d0", 2);
    if (open < 0.4) {
      // 閉じたまぶたの丸み
      area(46, 76, 118, 108, "#ffe4d0", (x, y) => { const q = ((x - 80) / 34) ** 2 + ((y - 90) / 12) ** 2; return q > 1 || B4[(y & 3) * 4 + (x & 3)] / 16 < q + 0.25 ? null : 0; });
      curve(up.filter((_, i) => i % 3 === 0 && i > 2 && i < 28).map(([x, y]) => [x, y - 6]), "#dc9280", 1);
    }
    if (open > 0.02) {
      part(() => {
        poly(up.concat(lo.slice().reverse()), (x, y) => WHITE, 9, 0.74);
        const eye = y => y;
        const ix = CX - 1 + look, iy = CY + 1;
        const top = x => { const i = Math.max(0, Math.min(29, Math.floor((x - CX + 52) / 104 * 30))); return up[i][1] + (up[i + 1][1] - up[i][1]) * Math.max(0, Math.min(1, (x - CX + 52) / 104 * 30 - i)); };
        const bot = x => { const i = Math.max(0, Math.min(29, Math.floor((x - CX + 52) / 104 * 30))); return lo[i][1] + (lo[i + 1][1] - lo[i][1]) * Math.max(0, Math.min(1, (x - CX + 52) / 104 * 30 - i)); };
        area(ix - 25, iy - 25, ix + 25, iy + 25, AMBER, (x, y) => {
          const dx = x - ix, dy = y - iy, d = Math.hypot(dx, dy);
          if (d > 24.4 || y < top(x) || y > bot(x)) return null;
          if (d > 21.6) return 0.04;
          const ray = (noise(Math.atan2(dy, dx) * 9 + 40, d * 0.12) - 0.5) * 0.42;
          let t = 0.36 + (dy / 24) * 0.34 + ray + (d < 15 && d > 12 ? 0.1 : 0);
          if (y < top(x) + 8) t -= 0.24;
          return t;
        });
        area(ix - 11, iy - 11, ix + 11, iy + 11, "#180a0c", (x, y) => Math.hypot(x - ix, y - iy) > 10.6 || y < top(x) || y > bot(x) ? null : 0);
        const hl = (x, y, r, c) => area(x - r, y - r, x + r, y + r, c, (px, py) => Math.hypot(px - x, py - y) > r + 0.2 || py < top(px) + 2 || py > bot(px) - 1 ? null : 0);
        hl(ix - 9, iy - 9, 6 + tw, "#ffffff");
        hl(ix + 9, iy + 9, 3, "#ffffff");
        hl(ix + 3, iy + 14, 1.4, "#fff4ac");
        // まぶたの影
        for (let x = CX - 48; x <= CX + 48; x++) for (let k = 0; k < 5; k++) { const y = Math.round(top(x)) + k; if (y < bot(x)) { const i = y * N + x; if (g[i]) g[i] = mix(g[i], col("#5a3058"), 0.34 - k * 0.055); } }
        for (const [x, y, ex, ey] of [[34, 96, 46, 93], [36, 92, 48, 91], [130, 86, 116, 89], [128, 91, 118, 92]]) if (y > top(x) + 3 && y < bot(x) - 2) line(x, y, ex, ey, "#e4a8b0");
        ball(CX - 47, CY + 11, 5, 4, M("b46068 dc8a8c f4b4b0 ffd4cc", null, 0.8));
      }, "#7a3038");
      curve(lo.filter((_, i) => i % 3 === 0), "#a84c48", 2);
      curve(lo.filter((_, i) => i % 3 === 0 && i > 3).map(([x, y]) => [x, y + 3]), "#ffe4d0", 2);
      for (let i = 9; i <= 28; i += 3) { const [x, y] = lo[i], u = i / 15 - 1; part(() => lash(x, y + 1, u * 0.7, 0.75, 6 + i * 0.18, 2), ""); }
    }
    // 上まつげ
    part(() => {
      for (let i = 0; i < 30; i++) line(up[i][0], up[i][1], up[i + 1][0], up[i + 1][1], "#1a0a12", Math.round(2 + 4 * Math.min(1, i / 14)));
      for (let i = 2; i <= 30; i += 2) {
        const [x, y] = up[i], u = i / 15 - 1;
        const down = 1 - open * 2;
        const dx = u * 0.85 + 0.12, dy = down > 0 ? down * 0.9 : down * (0.95 - u * u * 0.35);
        const l = Math.hypot(dx, dy) || 1;
        lash(x, y - 1, dx / l, dy / l, 11 + 8 * Math.sin((i + 3) / 36 * Math.PI) + (i % 4 ? 0 : 3), 3);
      }
      lash(up[30][0] - 2, up[30][1] + 1, 0.95, -0.3 + (1 - open) * 0.6, 12, 4);
    }, "");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return blinking_eyelid_lash_hi;
},
function(){
const glass_mortar_pestle_hi = (() => {
  // 調剤用のガラス乳鉢と棒　12fps・48コマ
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

  const GLASS = M("2e5c78 4a86a0 74b2c6 a8dae4 d6f4f6 ffffff", TX.soft, 1);
  const INNER = M("3a6a86 5a90a8 82b4c4 aed4de d8eef2", TX.soft, 0.4);
  const POWDER = M("a8a4bc c8c4d8 e6e4f0 ffffff", TX.speck);
  const HEAD = M("5c8ca4 8cbccc bce2ea e4f8fa ffffff", TX.soft, 1);
  const CX = 82, RY = 76;
  function scene(f, a) {
    const t = a * 2;
    const tipX = CX + Math.round(21 * Math.cos(t)), tipY = 110 + Math.round(6 * Math.sin(t));
    const topX = CX + 32 - Math.round(13 * Math.cos(t)), topY = 30 - Math.round(4 * Math.sin(t));
    // 奥の縁と内側
    keep("back", 0, 0, () => {
      part(() => { poly(oval(CX, RY, 58, 17, 60), GLASS, 4, 0.7); }, "#163650");
      part(() => {
        poly(oval(CX, RY, 51, 13, 60, Math.PI, TAU).concat(spline([[140, RY], [134, 104], [116, 124], [96, 131], [68, 131], [48, 124], [30, 104], [24, RY]], 7)), INNER, 10, 0.46);
        curve([[40, 82], [46, 98], [58, 109]], "#d8eef2", 3);
        curve([[124, 80], [119, 96]], "#aed4de", 2);
      }, "#244e6a");
    });
    // 底の粉
    keep("powder", 0, 0, () => part(() => {
      poly(spline([[44, 103], [56, 98], [68, 101], [82, 97], [97, 101], [110, 99], [121, 104], [106, 116], [82, 120], [58, 116], [44, 103]], 6), POWDER, 7, 0.64);
      for (let i = 0; i < 70; i++) { const x = Math.round(48 + hash(i, 3) * 68), y = Math.round(103 + hash(i, 4) * 13); if (((x - 82) / 36) ** 2 + ((y - 108) / 9) ** 2 < 1) put(x, y, col(i % 3 ? "#c8c4d8" : "#ffffff")); }
    }, "#6c6890"), "");
    curve(oval(tipX, tipY + 5, 15, 5, 14, 0, Math.PI), "#a8a4bc", 2);
    // すり棒
    part(() => {
      cap(tipX, tipY - 4, topX, topY, 9, 6, HEAD);
      ball(tipX, tipY - 3, 12, 11, HEAD);
      ball(topX, topY, 8.5, 8.5, HEAD);
      line(tipX - 2, tipY - 14, topX - 4, topY + 6, "#ffffff", 3);
      for (const u of [0.66, 0.74]) { const x = tipX + (topX - tipX) * u, y = tipY + (topY - tipY) * u; line(x - 6, y - 2, x + 6, y + 3, "#5c8ca4", 2); }
    }, "#1c4058");
    // 舞う粉
    for (let i = 0; i < 24; i++) {
      const ph = (f / 24 + hash(i, 8)) % 1, q = hash(i, 9) * TAU + t * 0.5;
      const x = Math.round(CX + Math.cos(q + ph * 2) * (14 + hash(i, 2) * 26)), y = Math.round(106 - Math.sin(ph * Math.PI) * (10 + hash(i, 6) * 30));
      if (ph > 0.08 && ph < 0.92) part(() => { dot(x, y, i % 4 === 0 ? 2 : i % 3 === 0 ? 1.4 : 0.8, "#ffffff"); }, "#8884a8", false);
    }
    // 手前のガラス
    keep("front", 0, 0, () => {
      part(() => {
        const lower = spline([[140, RY], [134, 104], [116, 124], [96, 131], [68, 131], [48, 124], [30, 104], [24, RY]], 7);
        const rim = oval(CX, RY, 51, 13, 30, 0, Math.PI);
        const p = rim.concat(spline([[31, RY], [28, RY - 1], [24, RY]], 2), lower.slice().reverse(), [[140, RY]]);
        poly(oval(CX, RY, 58, 17, 30, 0, Math.PI).concat(lower.slice().reverse()), (x, y) => {
          // 厚いガラス：中央は透けて中が見える
          const u = (x - CX) / 58, inBody = y > RY + 17 * Math.sqrt(Math.max(0, 1 - u * u)) + 3 && y < 124;
          if (!inBody || Math.abs(u) > 0.78) return GLASS;
          return (x + y * 2) % 7 === 0 && u < -0.45 ? GLASS : 0;
        }, 10, 0.55);
      }, "");
      curve([[24, RY], [30, 104], [48, 124], [68, 131], [96, 131], [116, 124], [134, 104], [140, RY]], "#163650", 2);
      part(() => { curve(oval(CX, RY, 55, 15, 30, 0.05, Math.PI - 0.05), "#d6f4f6", 4); curve(oval(CX, RY, 53, 14, 20, 0.8, 2.5), "#ffffff", 2); }, "#4a86a0");
      part(() => {
        curve([[32, 94], [38, 108], [50, 119]], "#ffffff", 4); curve([[55, 122], [62, 124]], "#ffffff", 3);
        curve([[131, 96], [124, 110], [114, 118]], "#d6f4f6", 3);
        curve([[46, 100], [50, 107]], "#ffffff", 2);
      }, "");
      part(() => { poly(spline([[58, 129], [82, 133], [106, 129], [112, 141], [96, 146], [68, 146], [52, 141], [58, 129]], 5), GLASS, 6, 0.52); line(62, 140, 80, 142, "#ffffff", 2); curve([[58, 131], [82, 136], [106, 131]], "#d6f4f6", 2); }, "#163650");
    }, "");
    twinkle(f, 3, 34, 92, 9, "#c8f4ff", "#2e5c78");
    twinkle(f, 27, 122, 72, 8, "#c8f4ff", "#2e5c78");
    twinkle(f, 40, topX - 2, topY - 2, 6, "#c8f4ff", "#2e5c78");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return glass_mortar_pestle_hi;
},
function(){
const cordless_garment_brush_hi = (() => {
  // 充電式の電動ほこり取り機　12fps・48コマ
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

  const BODY = M("6c7292 9aa2be c4cce0 e6ecf6 fbfdff ffffff", TX.soft, 1);
  const BLUE = M("10286c 1c44a4 2a6ad8 4a98f4 8cccff d4f0ff", null, 1);
  const GREY = M("30364e 4a526c 6c748e 969eb6", TX.soft, 0.6);
  const KNIT = M("34284c 4a3a68 645088 8470a8 a896c8", TX.weave);
  const LINT = M("b4b0c8 dedce8 ffffff", null);
  function scene(f, a) {
    const dx = Math.round(5 * Math.sin(a)), dy = Math.round(1.4 * Math.sin(a * 2));
    // 布地
    keep("cloth", 0, 0, () => {
      part(() => {
        poly(spline([[18, 128], [42, 123], [82, 125], [122, 122], [146, 128], [144, 144], [120, 148], [60, 147], [20, 143], [18, 128]], 5), KNIT, 7, 0.55);
        for (let y = 130; y < 146; y += 5) for (let x = 23; x < 142; x += 6) { line(x, y, x + 2, y + 3, "#a896c8"); line(x + 4, y, x + 2, y + 3, "#4a3a68"); }
      }, "#1c1030");
    });
    // 本体
    keep("unit", dx, dy, () => {
      // 持ち手
      part(() => {
        hose([[80, 66], [86, 44], [100, 27], [120, 20], [134, 28]], 13, 11, BODY);
        hose([[87, 46], [99, 31], [117, 24], [129, 28]], 3.5, 3.5, GREY);
        for (let k = 0; k < 5; k++) line(95 + k * 7, 33 - k * 2.4, 99 + k * 7, 37 - k * 2.4, "#30364e", 2);
      }, "#262a48");
      part(() => { ball(134, 30, 10, 10, GREY); ball(134, 30, 5, 5, BLUE); }, "#14182c");
      part(() => {
        poly(spline([[30, 92], [33, 74], [48, 61], [70, 55], [92, 58], [108, 70], [114, 88], [114, 96], [30, 96], [30, 92]], 6), BODY, 14, 0.66);
        curve([[40, 76], [54, 64], [74, 61]], "#ffffff", 4);
        curve([[32, 88], [70, 82], [112, 88]], "#9aa2be", 2);
      }, "#262a48");
      part(() => { ball(72, 73, 11, 9, GREY); ball(72, 72, 8, 6.5, BLUE); line(68, 70, 72, 68, "#d4f0ff", 2); }, "#14182c");
      part(() => { poly(rbox(26, 92, 92, 13, 6), BLUE, 6, 0.55); line(32, 95, 106, 95, "#d4f0ff", 2); }, "#0a1438");
      // ローラー側板
      part(() => { poly(rbox(25, 101, 11, 23, 4), BODY, 4, 0.5); poly(rbox(108, 101, 11, 23, 4), BODY, 4, 0.42); ball(30, 113, 3, 3, GREY); ball(113, 113, 3, 3, GREY); }, "#262a48");
    });
    // 回転ブラシ
    const roll = (f * 3) % 18;
    part(() => {
      const x0 = 36 + dx, x1 = 107 + dx, yc = 115 + dy, R = 12;
      area(x0, yc - R - 3, x1, yc + R + 3, BLUE, (x, y) => {
        const local = x - x0 - dx * 0, v = (y - yc) / R;
        const edge = 1 + (hash(Math.floor(local / 2), Math.floor((y + f * 2) / 3)) - 0.5) * 0.32;
        if (Math.abs(v) > edge) return null;
        const th = Math.asin(Math.max(-1, Math.min(1, v)));
        const stripe = ((local + th * 11 + 180 - roll * 1) % 18 + 18) % 18;
        let t = 0.52 - v * 0.34 + (noise(local * 0.9, (th * 9 - f * 3) * 0.35) - 0.5) * 0.26;
        if (stripe < 6) t += 0.3;
        return t;
      });
    }, "#0a1438");
    // 吸い込まれる糸くず
    for (let i = 0; i < 7; i++) {
      const ph = (f / 24 + i / 7) % 1, side = i % 3 === 0 ? 1 : -1;
      const fromX = side < 0 ? 22 + (i % 4) * 3 : 142 - (i % 4) * 3, fromY = 92 + ((i * 13) % 32);
      const toX = side < 0 ? 40 + dx : 104 + dx, toY = 119;
      const u = ph * ph, x = Math.round(fromX + (toX - fromX) * u), y = Math.round(fromY + (toY - fromY) * u - Math.sin(u * Math.PI) * 12);
      if (ph < 0.95) {
        fx(() => { const r = ph * 6 + i; curve([[x - 3, y], [x + Math.round(Math.cos(r) * 2), y - 3], [x + 3, y + Math.round(Math.sin(r) * 2)]], "#ffffff", ph > 0.75 ? 1 : 2); dot(x, y, 1, "#ffffff"); }, "#6c648c");
        if (ph > 0.25) fx(() => line(x - side * -1 * 8, y - 4, x + side * 4, y - 2, "#ffffff"), "#a8a0c4");
      }
    }
    // 運転表示
    const led = Math.floor(f / 4) % 2;
    part(() => { for (let k = 0; k < 3; k++) dot(91 + k * 6 + dx, 77 + k * 3 + dy, 1.6, k <= Math.floor(f / 8) % 3 ? "#58f0a0" : "#6c748e"); }, "#1c3c48", false);
    fx(() => { for (const s of [0, 1, 2]) { const y = 106 + s * 8 + dy, x = 33 + dx - ((f * 2 + s * 5) % 10); line(x - 6, y, x, y, "#ffffff", 2); } }, led ? "#5a86d8" : "#7a9ae0");
    twinkle(f, 8, 46 + dx, 68 + dy, 8, "#bfe0ff", "#3858a0");
    twinkle(f, 30, 112 + dx, 20 + dy, 7, "#bfe0ff", "#3858a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return cordless_garment_brush_hi;
},
function(){
const tin_spinning_top_whistle_hi = (() => {
  // 鳴るブリキの色独楽　12fps・48コマ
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
  function oval(cx, cy, rx, ry, n, a0, a1) {
    const out = [], s = a0 || 0, e = a1 === undefined ? TAU : a1, k = n || 40;
    for (let i = 0; i <= k; i++) { const a = s + (e - s) * i / k; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    if (a1 === undefined) out.pop();
    return out;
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

  const RED = M("5a0814 8e101c c42024 ec4030 ff7c58 ffd0b0", TX.soft, 1);
  const YEL = M("8a4c04 bc7a04 eaac08 ffd424 ffee6c fffcd0", TX.soft, 1);
  const BLU = M("0c1c5c 143490 1e58c4 3488ee 70bcff d0eeff", TX.soft, 1);
  const TIN = M("333a50 565f7a 8690aa bcc6da eaf0fa ffffff", TX.brush, 1);
  const WOOD = M("3c1c0c 603014 8c5024 bc7c3c e0ac68", TX.woodV);
  const TRIO = [RED, YEL, BLU], DUO = [YEL, RED];
  const CX = 82;
  // 胴の輪郭：高さyでの半径
  const PROFILE = [[58, 14], [62, 30], [68, 46], [76, 57], [84, 62], [92, 62], [100, 54], [108, 40], [118, 24], [128, 10], [134, 4]];
  function radius(y) {
    for (let i = 1; i < PROFILE.length; i++) if (y <= PROFILE[i][0]) { const [a, r] = PROFILE[i - 1], [b, q] = PROFILE[i]; return r + (q - r) * (y - a) / (b - a); }
    return 0;
  }
  const RAD = [];
  for (let y = 0; y <= 140; y++) RAD.push(radius(y));
  function note(x, y, m, two) {
    part(() => {
      ball(x, y, 5, 4, m, -0.4);
      line(x + 4, y - 1, x + 4, y - 18, m.r[4], 2);
      if (two) { ball(x + 14, y - 3, 5, 4, m, -0.4); line(x + 18, y - 4, x + 18, y - 21, m.r[4], 2); line(x + 4, y - 18, x + 19, y - 21, m.r[5], 4); }
      else curve([[x + 5, y - 17], [x + 11, y - 13], [x + 11, y - 7]], m.r[5], 3);
    }, "#1c1030");
  }
  function scene(f, a) {
    const phase = f % 24, pa = phase / 48 * TAU;
    const wob = Math.sin(pa * 2) * 0.055;
    const spin = pa * 4;
    // 影と回転の風
    keep("shadow", 0, 0, () => area(46, 132, 118, 146, "#8c8aa8", (x, y) => ((x - CX) / 35) ** 2 + ((y - 139) / 5.5) ** 2 > 1 ? null : 0), "");
    const cs = Math.cos(wob), sn = Math.sin(wob);
    const R = p => rot(p, CX, 134, wob);
    // 本体
    keep("body" + phase, 0, 0, () => {
      area(14, 46, 150, 140, TIN, (x, y) => {
        const u = CX + (x - CX) * cs + (y - 134) * sn, v = Math.round(134 - (x - CX) * sn + (y - 134) * cs);
        if (v < 58 || v > 134) return null;
        const r = RAD[v];
        if (Math.abs(u - CX) > r) return null;
        const s = (u - CX) / r, lon = Math.asin(Math.max(-1, Math.min(1, s)));
        const slope = (RAD[v + 2] - RAD[v - 2]) / 4;
        let t = 0.54 - s * 0.3 + Math.max(-0.2, Math.min(0.2, slope * 0.14));
        const gl = Math.abs(s + 0.45);
        if (gl < 0.09) t += 0.3 * (1 - gl / 0.09);
        if (s > 0.86) t += 0.12;
        let m = TIN;
        const curveV = v - Math.cos(lon) * 5 * (v < 96 ? 1 : 0.6);
        if (curveV < 66) m = TIN;
        else if (curveV < 80) m = TRIO[((Math.floor((lon + spin) / (TAU / 9)) % 3) + 3) % 3];
        else if (curveV < 84) m = TIN;
        else if (curveV < 93) m = BLU;
        else if (curveV < 97) m = TIN;
        else if (curveV < 112) m = DUO[((Math.floor((lon + spin) / (TAU / 8)) % 2) + 2) % 2];
        else if (curveV < 116) m = TIN;
        else m = RED;
        paint(x, y, m, t);
        return null;
      });
      // 側面の音穴
      for (let k = 0; k < 8; k++) {
        const lon = ((k * TAU / 8 - spin) % TAU + TAU) % TAU;
        if (Math.cos(lon) < 0.25) continue;
        const s = Math.sin(lon), [[x, y]] = R([[CX + s * 58, 88 + Math.cos(lon) * 4]]);
        ball(x, y, 4.5 * Math.cos(lon), 3.6, M("0a0c1c 181c34 2c3050", null));
        curve(oval(x, y, 5.5 * Math.cos(lon), 4.5, 10, 0.2, Math.PI - 0.2), "#eaf0fa");
      }
    }, "#160c24");
    part(() => { const [p, q] = R([[CX, 56], [CX, 36]]); cap(p[0], p[1], q[0], q[1], 7, 6, TIN); }, "#161830");
    part(() => {
      const [p, q] = R([[CX, 59], [CX, 36]]);
      ball(p[0], p[1], 17, 5.5, TIN, wob);
      ball(q[0], q[1], 11, 8, RED, wob);
      ball(q[0], q[1] - 6, 4, 3, TIN);
    }, "#161830");
    part(() => { const [p, q] = R([[CX, 130], [CX, 141]]); cap(p[0], p[1], q[0], q[1], 4.5, 1, TIN); }, "#161830");
    // 回転の流線
    for (let i = 0; i < 4; i++) {
      const rx = 68 - (i % 2) * 14, y = [74, 92, 110, 122][i], a0 = spin / 2 + i * 1.7;
      const s0 = ((a0 % Math.PI) + Math.PI) % Math.PI;
      if (i > 1) fx(() => curve(oval(CX, y, rx - (i - 2) * 16, 11, 10, s0 - 0.35, s0 + 0.35), "#ffffff", 2), "#8a90c0");
      else {
        const side = i ? 1 : -1;
        fx(() => curve(oval(CX, y, 68, 14, 10, (side > 0 ? 0 : Math.PI) - 0.5 + Math.sin(a * 4 + i) * 0.15, (side > 0 ? 0 : Math.PI) + 0.6), "#ffffff", 2), "#8a90c0");
      }
    }
    // 音符
    const notes = [[-1, BLU, false, 0], [1, RED, true, 0.33], [-1, YEL, true, 0.5], [1, BLU, false, 0.83]];
    for (const [s, m, two, o] of notes) {
      const ph = (f / 48 + o) % 1;
      if (ph > 0.82) continue;
      const x = Math.round(CX + s * (46 + ph * 11 + Math.sin(ph * 8) * 2) - (two ? 9 : 3)), y = Math.round(76 - ph * 50);
      if (ph < 0.08) star(CX + s * 62, 84, 7, "#ffd95a");
      else note(x, y, m, two);
    }
    twinkle(f, 10, 55, 74, 8);
    twinkle(f, 34, 82, 30, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return tin_spinning_top_whistle_hi;
},
function(){
const ceramic_ink_dish_hi = (() => {
  // 青い花柄の陶器インク皿　12fps・48コマ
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

  const PORC = M("7c84ac a4acca cacfe2 e8ebf4 fafbff ffffff", TX.soft, 1);
  const COBALT = M("101c60 1a2c8c 2848b4 4874d8 84a8f4", TX.soft, 0.6);
  const INK = M("05082a 0a1048 121e6e 1e3494 3458bc 6c94e4", TX.soft);
  const WOOD = M("3a180c 5c2a12 86461e b06c32 d89c58", TX.wood);
  const HAIR = M("14101c 2a2434 484058 6c6480", TX.fur);
  const CX = 82, CY = 88;
  function flower(x, y, r, sq) {
    for (let k = 0; k < 5; k++) { const t = k * TAU / 5 - TAU / 4; ball(x + Math.cos(t) * r, y + Math.sin(t) * r * sq, r * 0.72, r * 0.72 * sq + 0.4, COBALT); }
    ball(x, y, r * 0.55, r * 0.55 * sq + 0.3, PORC);
    dot(x, y, 0.8, "#1a2c8c");
  }
  function scene(f, a) {
    keep("dish", 0, 0, () => {
      // 高台と胴
      part(() => { poly(oval(CX, 126, 36, 11, 30), PORC, 4, 0.34); }, "#2c3060");
      part(() => {
        const low = spline([[150, CY], [142, 106], [122, 122], [96, 129], [68, 129], [42, 122], [22, 106], [14, CY]], 6);
        area(12, CY, 152, 130, PORC, (x, y) => {
          let lo = CY;
          for (let i = 1; i < low.length; i++) { const [x1, y1] = low[i - 1], [x0, y0] = low[i]; if (x >= x0 && x <= x1) lo = Math.max(lo, y0 + (y1 - y0) * (x - x0) / (x1 - x0 || 1)); }
          if (y > lo) return null;
          const u = (x - CX) / 68;
          return 0.68 - u * 0.28 - (y - CY) / 110 + (Math.abs(u + 0.55) < 0.08 ? 0.22 : 0) + (u > 0.82 ? 0.1 : 0);
        });
        curve([[20, 107], [44, 120], [82, 125], [120, 120], [144, 107]], "#1a2c8c", 2);
        for (const [x, y, r] of [[40, 108, 4], [64, 115, 5], [92, 116, 5], [118, 110, 4.4], [137, 99, 3]]) flower(x, y, r, 0.9);
        for (const [x, y] of [[52, 114], [78, 118], [105, 116], [129, 104], [28, 101]]) { curve([[x - 6, y - 3], [x, y], [x + 6, y - 4]], "#2848b4"); ball(x - 3, y - 4, 3, 1.6, COBALT, 0.6); ball(x + 3, y + 1, 3, 1.6, COBALT, -0.4); }
      }, "#2c3060");
      // 縁
      part(() => { poly(oval(CX, CY, 70, 33, 72), PORC, 5, 0.72); }, "#2c3060");
      part(() => {
        curve(oval(CX, CY, 67, 31, 72, 0, TAU), "#2848b4");
        for (let k = 0; k < 16; k++) { const t = k * TAU / 16 + 0.1; flower(CX + Math.cos(t) * 62, CY + Math.sin(t) * 27.5, 2.6, 0.55); const u = t + TAU / 32; dot(CX + Math.cos(u) * 62, CY + Math.sin(u) * 27.5, 1.2, "#4874d8"); }
        curve(oval(CX, CY + 1, 56, 23, 60, 0, TAU), "#1a2c8c", 2);
      }, "");
      part(() => { poly(oval(CX, CY + 1, 53, 21, 60), PORC, 6, 0.36); }, "#7c84ac");
    });
    // 墨の水面と波紋
    const t = (f % 24) / 24;
    part(() => {
      area(CX - 50, CY - 16, CX + 50, CY + 22, INK, (x, y) => {
        const u = (x - CX) / 49, v = (y - CY - 3) / 18;
        if (u * u + v * v > 1) return null;
        let l = 0.34 - v * 0.1 - u * 0.08;
        const d = Math.hypot(x - (CX + 8), (y - CY - 4) * 2.5);
        for (let k = 0; k < 2; k++) {
          const rr = ((t + k / 2) % 1) * 46, q = d - rr;
          if (rr > 3 && Math.abs(q) < 3.4) l += (q < 0 ? 0.36 : -0.18) * (1 - rr / 50);
        }
        if (Math.abs(u * u + v * v - 0.82) < 0.07 && u < -0.2 && v < 0.3) l += 0.45;
        l += Math.sin(x * 0.11 + y * 0.3 - a * 2) > 0.94 ? 0.16 : 0;
        return l;
      });
      curve([[48, 86], [56, 79], [70, 76]], "#c8dcff", 3); curve([[76, 76], [82, 75]], "#c8dcff", 2);
    }, "#05082a");
    // 落ちる一滴
    const ph = f % 24;
    if (ph >= 14) {
      const y = 30 + Math.pow((ph - 14) / 10, 2) * 58;
      part(() => { ball(90, y, 4, 5, INK); poly([[87, y - 2], [90, y - 11], [93, y - 2]], INK, 1, 0.55); dot(88.5, y - 1, 1, "#c8dcff"); }, "#05082a");
    } else if (ph < 5) {
      for (const s of [-1, -0.4, 0.5, 1]) { const x = Math.round(90 + s * ph * 4), y = Math.round(CY + 1 - Math.sin((ph + 0.6) / 5.6 * Math.PI) * (13 - Math.abs(s) * 5)); part(() => dot(x, y, ph < 3 ? 1.8 : 1.1, "#2848b4"), "#05082a"); }
    }
    // 筆と筆置き
    keep("brush", 0, 0, () => {
      part(() => { ball(137, 70, 11, 7, PORC); curve([[130, 70], [137, 73], [144, 70]], "#2848b4", 2); }, "#2c3060");
      part(() => {
        cap(148, 31, 128, 70, 3.6, 3.6, WOOD);
        cap(128, 70, 124, 78, 5, 5, M("333a50 6a7490 aab4cc eaf0fa", null, 1));
        ball(149, 29, 4, 4, COBALT);
        poly(spline([[128, 79], [125, 89], [115, 99], [116, 88], [120, 76], [128, 79]], 5), HAIR, 3, 0.5);
        poly([[121, 90], [115, 99], [117, 89]], COBALT, 1, 0.5);
      }, "#1c0c08");
    });
    twinkle(f, 4, 38, 66, 8, "#c8dcff", "#3458bc");
    twinkle(f, 20, 122, 112, 7, "#c8dcff", "#3458bc");
    twinkle(f, 36, 70, 92, 6, "#c8dcff", "#1a2c8c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return ceramic_ink_dish_hi;
},
function(){
const foldable_camp_table_hi = (() => {
  // 折りたたみ木製キャンプ机　12fps・48コマ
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

  const PINE = M("4e2a0e 784818 a46e28 cc9840 ecc064 ffe498", TX.wood, 0.3);
  const DARK = M("32180a 52280e 7a4418 a06428 c08840", TX.woodV);
  const BRASS = M("4c3004 8a6410 c89c28 f8d860 fff6c0", null, 1);
  const ENAMEL = M("0c3838 145854 1e807a 34aaa0 6cd4c4 c8fff0", TX.soft, 1);
  const GRASS = M("224a18 357022 52962c 7cbc40 aad860", TX.soft);
  const SUN = M("d8901c f8bc30 ffdc5c fff29c fffcdc", null);
  const STEAM = M("cdc8da e6e3ee ffffff", null);
  function leg(x0, y0, x1, y1, m) {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * 5, ny = dx / l * 5;
    part(() => { poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], m, 3, 0.55); line(x0 + dx * 0.08, y0 + dy * 0.08, x0 + dx * 0.9, y0 + dy * 0.9, m.r[2]); }, "#1c0c04");
  }
  function tuft(x, y, s, sway) {
    part(() => { for (let k = -3; k <= 3; k++) cap(x + k * 2.4, y, x + k * 4.6 + sway, y - s + Math.abs(k) * 2.6, 2.2, 0.6, GRASS); }, "#0c2408");
  }
  function scene(f, a) {
    const dy = Math.round(2.5 * Math.abs(Math.sin(a * 2)));
    const sway = Math.round(Math.sin(a) * 2);
    // 太陽の光
    for (let k = 0; k < 8; k++) {
      const t = k * TAU / 8 + a / 4, L = 17 + (k % 2 ? 0 : 3) + Math.round(Math.sin(a * 2 + k));
      fx(() => line(33 + Math.cos(t) * 13, 31 + Math.sin(t) * 13, 33 + Math.cos(t) * L, 31 + Math.sin(t) * L, "#ffd040", 2), "#b86c10");
    }
    part(() => ball(33, 31, 10, 10, SUN), "#b86c10");
    // 脚（奥→手前）
    leg(36, 90 + dy, 112, 130, DARK); leg(112, 90 + dy, 36, 130, DARK);
    part(() => cap(36, 130, 112, 130, 3, 3, DARK), "#1c0c04");
    leg(52, 92 + dy, 136, 143, PINE); leg(136, 92 + dy, 50, 143, PINE);
    part(() => { ball(93, 117 + Math.round(dy / 2), 5, 5, BRASS); line(91, 117 + dy / 2, 95, 117 + dy / 2, "#4c3004"); }, "#2c1c04");
    // 天板
    keep("top", 0, dy, () => {
      part(() => { poly([[12, 90], [138, 90], [138, 101], [12, 101]], DARK, 3, 0.55); poly([[138, 90], [154, 66], [154, 76], [138, 101]], DARK, 3, 0.34); line(14, 94, 136, 94, "#a06428"); }, "#1c0c04");
      for (let k = 0; k < 5; k++) {
        const u0 = k / 5, u1 = (k + 0.84) / 5;
        const P = (x, u) => [x + u * 16, 90 - u * 24];
        part(() => {
          poly([P(12, u0), P(138, u0), P(138, u1), P(12, u1)], PINE, 1.6, 0.58 + (k % 2) * 0.09);
          const m = (u0 + u1) / 2;
          for (const x of [20, 129]) { const [X, Y] = P(x, m); dot(X, Y, 1.3, "#784818"); put(Math.round(X - 1), Math.round(Y - 1), col("#ffe498")); }
          if (k % 2) { const [X, Y] = P(48 + k * 13, m); curve(oval(X, Y, 4, 1.4, 10, 0, TAU), "#784818"); }
        }, "#2a1404");
      }
      for (const x of [15, 135]) part(() => poly([[x - 4, 88], [x + 5, 88], [x + 5, 100], [x - 4, 100]], BRASS, 2, 0.55), "#3a2004");
    });
    // 天板を移る陽射し
    const sx = 20 + Math.round(52 * (0.5 - 0.5 * Math.cos(a)));
    for (let y = 66 + dy; y <= 101 + dy; y++) for (let x = 12; x < 155; x++) {
      const d = x + (y - dy - 90) * 1.5 - sx;
      const i = y * N + x, c = main[i];
      if (((d > 0 && d < 24) || (d > 32 && d < 40)) && c && (c & 255) > 100 && (c & 255) > (c >>> 16 & 255)) main[i] = mix(c, col("#fff4a8"), (d > 3 && d < 21) || (d > 34 && d < 38) ? 0.38 : 0.2);
    }
    // マグカップ
    keep("mug", 0, dy, () => {
      part(() => curve([[120, 58], [130, 60], [131, 69], [121, 74]], "#1e807a", 4), "#06201c");
      part(() => {
        poly([[93, 51], [121, 51], [120, 76], [115, 81], [99, 81], [94, 76]], ENAMEL, 6, 0.55);
        line(98, 56, 98, 73, "#c8fff0", 2);
        poly([[104, 62], [109, 58], [114, 62], [114, 69], [104, 69]], M("c8a470 f0e4c4 ffffff", null), 1, 0.7);
      }, "#06201c");
      part(() => { ball(107, 51, 14, 4.5, ENAMEL); poly(oval(107, 51, 11, 3, 20), M("2a1004 4c2008 74380c", null), 1, 0.4); curve(oval(107, 51, 13, 4, 20, 0, TAU), "#e8f4f0"); }, "#06201c");
    });
    for (let i = 0; i < 2; i++) {
      const ph = (f / 24 + i / 2) % 1, x = 103 + i * 8, y = 44 - ph * 18;
      if (ph < 0.85) fx(() => { for (let j = 0; j < 10; j++) ball(x + Math.sin((y - j) * 0.3 + i * 2) * 3, y - j, Math.max(0.6, 2 * Math.sin((j + 0.5) / 11 * Math.PI) * (1 - ph * 0.6)), 1, STEAM); }, "#a49cbc");
    }
    // 落ち葉と草
    keep("leaf", 0, dy, () => part(() => {
      poly(spline([[42, 76], [52, 68], [66, 69], [72, 73], [62, 79], [50, 80], [42, 76]], 5), M("7a2c08 b8500c e8801c ffb03c", TX.soft), 3, 0.56);
      line(38, 77, 66, 73, "#7a2c08"); line(52, 75, 58, 71, "#ffb03c"); line(54, 75, 60, 78, "#7a2c08");
    }, "#3a1404"));
    tuft(30, 143, 20, sway);
    tuft(84, 146, 13, sway);
    tuft(139, 140, 17, -sway);
    twinkle(f, 12, 62, 86 + dy, 7);
    twinkle(f, 36, 100, 58 + dy, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return foldable_camp_table_hi;
},
function(){
const magnetic_levitation_top_hi = (() => {
  // 磁力で宙に浮かぶコマ実験　12fps・48コマ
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

  const SILVER = M("2e3654 525c7c 848eac b8c2d8 e6ecf8 ffffff", TX.brush, 1);
  const BLUE = M("0a1650 10288c 1a46c0 2c6ce8 60a0ff b8dcff", TX.soft, 1);
  const BLACK = M("0c0a14 1a1826 2e2c40 48465e 6c6a84", TX.soft, 0.8);
  const WOOD = M("381808 5a2a10 824620 ac6c34 d09858", TX.wood);
  const FIELD = M("1c78c8 40b8ec 90e8fc e8ffff", null);
  const CX = 82;
  function disc(y, rx, ry, h, m, base) {
    part(() => {
      area(CX - rx, y, CX + rx, y + h + ry, m, (x, py) => {
        const s = (x - CX) / rx;
        if (Math.abs(s) > 1 || py > y + h + ry * Math.sqrt(1 - s * s)) return null;
        return base - 0.1 - s * 0.3 + (Math.abs(s + 0.5) < 0.1 ? 0.24 : 0) + (s > 0.85 ? 0.12 : 0);
      });
      poly(oval(CX, y, rx, ry, 60), m, 4, base + 0.08);
      curve(oval(CX, y, rx - 1, ry - 1, 40, 0.15, Math.PI - 0.15), m.r[m.r.length - 2]);
    }, "#0c0a1c");
  }
  function scene(f, a) {
    const lift = Math.round(9 * Math.sin(a));
    const spin = a * 5;
    const tilt = 0.07 * Math.sin(a * 2);
    const by = 72 - lift;
    keep("base", 0, 0, () => {
      disc(132, 62, 14, 7, WOOD, 0.56);
      disc(114, 46, 13, 13, BLUE, 0.56);
      part(() => {
        curve(oval(CX, 114, 32, 8.5, 40, 0, TAU), "#b8dcff", 2);
        curve(oval(CX, 114, 16, 4, 30, 0, TAU), "#0a1650", 2);
        for (const [s, m] of [[-1, "#ff6058"], [1, "#e8f0ff"]]) { const x = CX + s * 26; if (s < 0) { line(x - 3, 126, x - 3, 134, m, 2); line(x + 3, 126, x + 3, 134, m, 2); line(x - 3, 126, x + 3, 134, m, 2); } else { line(x - 3, 126, x + 3, 126, m, 2); line(x - 3, 130, x + 3, 130, m, 2); line(x - 3, 134, x + 3, 134, m, 2); } }
      }, "");
    });
    // コマの影（高いほど小さい）
    const sr = 22 - lift * 0.7;
    area(CX - sr, 108, CX + sr, 120, "#081248", (x, y) => ((x - CX) / sr) ** 2 + ((y - 114) / (sr * 0.24)) ** 2 > 1 ? null : 0);
    // 磁力の輪
    for (let i = 0; i < 3; i++) {
      const ph = (f / 24 + i / 3) % 1, y = 112 - ph * (112 - by - 26), rx = 36 - ph * 16;
      const n = 10;
      fx(() => { for (let k = 0; k < n; k++) { const t = k * TAU / n + a; curve(oval(CX, y, rx, rx * 0.22, 4, t, t + 0.3), FIELD.r[ph < 0.5 ? 2 : 4], 2); } }, "#1c5ca8");
    }
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
      const R = 54 + k * 13;
      for (let j = 0; j < 9; j++) {
        const u = (j + ((f / 6 + k * 0.5) % 1)) / 9, t = Math.PI * (0.55 - u * 1.1);
        const x = Math.round(CX + s * (18 + Math.cos(t) * (R - 18))), y = Math.round(88 + Math.sin(t) * (30 + k * 8));
        fx(() => dot(x, y, k ? 1.2 : 1.8, "#90e8fc"), "#1c5ca8");
      }
    }
    // 浮かぶコマ
    const R = p => rot(p, CX, by, tilt);
    part(() => {
      poly(R([[CX - 32, by - 4], [CX - 20, by + 6], [CX - 7, by + 17], [CX - 2, by + 27], [CX + 2, by + 27], [CX + 7, by + 17], [CX + 20, by + 6], [CX + 32, by - 4]]), SILVER, 6, 0.46);
      for (let k = 0; k < 10; k++) {
        const lon = ((k * TAU / 10 + spin) % TAU + TAU) % TAU;
        if (Math.cos(lon) < 0.1) continue;
        const s = Math.sin(lon), [p, q] = R([[CX + s * 30, by - 1], [CX + s * 3, by + 24]]);
        line(p[0], p[1], q[0], q[1], Math.cos(lon) > 0.7 ? "#e6ecf8" : "#525c7c", Math.cos(lon) > 0.6 ? 2 : 1);
      }
    }, "#10122a");
    part(() => {
      const [[x, y]] = R([[CX, by - 6]]);
      ball(x, y, 34, 11, SILVER, tilt);
      for (let k = 0; k < 6; k++) { const t = k * TAU / 6 + spin; ball(x + Math.cos(t) * 24, y + Math.sin(t) * 6.6, 4.5, 2.2, k % 2 ? BLUE : BLACK); }
      ball(x, y - 3, 14, 5.5, BLUE);
    }, "#10122a");
    part(() => {
      const [p, q] = R([[CX, by - 9], [CX, by - 28]]);
      cap(p[0], p[1], q[0], q[1], 4.5, 3.5, SILVER);
      ball(q[0], q[1], 6, 5, SILVER);
    }, "#10122a");
    for (const s of [-1, 1]) fx(() => curve(oval(CX, by - 4, 41, 10, 10, (s > 0 ? 0 : Math.PI) - 0.55 + Math.sin(a * 4) * 0.2, (s > 0 ? 0 : Math.PI) + 0.55), "#ffffff", 2), "#6c78b0");
    twinkle(f, 3, CX - 20, by - 9, 9, "#bfe8ff", "#2c4c9c");
    twinkle(f, 27, CX + 24, by - 3, 8, "#bfe8ff", "#2c4c9c");
    twinkle(f, 16, 128, 34, 6, "#bfe8ff", "#2c4c9c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return magnetic_levitation_top_hi;
},
function(){
const portable_vinyl_spinner_hi = (() => {
  // スーツケース型レコード機　12fps・48コマ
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

  const RED = M("4a0a14 76101c a81c24 d03430 ee6450 ffa888", TX.weave, 0.4);
  const LINING = M("9a7a50 c4a472 e4c898 f8e4bc fff6dc", TX.weave);
  const DECK = M("8c8478 b8b0a0 dcd4c2 f4eedc fffaee", TX.speck);
  const VINYL = M("08060e 121020 201e30 343248 5c5a78 9c9ac0", null);
  const CHROME = M("3a4058 6c7490 a4aec8 dce4f4 ffffff", TX.brush, 1);
  const LABEL = M("8a4a04 c47a08 f4ac14 ffd448 fff098", TX.soft);
  const CX = 68, CY = 108;
  function note(x, y, c, two) {
    part(() => {
      ball(x, y, 4.5, 3.6, M(c, null, 1), -0.4);
      const hi = c.split(" ")[2];
      line(x + 4, y - 1, x + 4, y - 15, "#" + hi, 2);
      if (two) { ball(x + 12, y - 2, 4.5, 3.6, M(c, null, 1), -0.4); line(x + 16, y - 3, x + 16, y - 17, "#" + hi, 2); line(x + 4, y - 15, x + 17, y - 17, "#" + hi, 3); }
      else curve([[x + 5, y - 14], [x + 10, y - 11], [x + 9, y - 5]], "#" + hi, 2);
    }, "#1c1030");
  }
  function scene(f, a) {
    const bob = Math.round(Math.sin(a * 2));
    // ふた
    keep("lid", 0, 0, () => {
      part(() => { poly([[22, 24], [126, 24], [134, 88], [14, 88]], RED, 5, 0.5); }, "#1c0408");
      part(() => {
        poly([[29, 31], [119, 31], [126, 82], [22, 82]], LINING, 4, 0.5);
        for (let y = 38; y < 80; y += 9) for (let x = 34 + (y % 18 ? 0 : 6); x < 118; x += 13) { dot(x, y, 1.3, "#c4a472"); put(x, y - 1, col("#fff6dc")); }
        line(30, 40, 118, 76, "#8a3c24", 4); line(118, 40, 30, 76, "#8a3c24", 4);
        line(30, 39, 118, 75, "#c46c40"); line(118, 39, 30, 75, "#c46c40");
        ball(74, 58, 6, 6, CHROME); dot(74, 58, 1.5, "#3a4058");
      }, "#5a3418");
      for (const x of [30, 118]) part(() => ball(x, 27, 3, 3, CHROME), "#1c0408");
    });
    // 本体
    keep("case", 0, 0, () => {
      part(() => { poly([[14, 86], [134, 86], [148, 128], [8, 128]], RED, 3, 0.66); }, "#1c0408");
      part(() => { poly([[8, 127], [148, 127], [146, 146], [10, 146]], RED, 5, 0.44); line(12, 133, 143, 133, "#f8e4bc"); for (let x = 14; x < 142; x += 6) line(x, 133, x + 3, 133, "#76101c"); }, "#1c0408");
      part(() => { poly([[20, 90], [129, 90], [140, 124], [15, 124]], DECK, 3, 0.62); }, "#5c5448");
      for (const x of [30, 110]) part(() => { poly(rbox(x, 126, 16, 11, 2), CHROME, 3, 0.55); dot(x + 8, 132, 2, "#3a4058"); }, "#1c1c30");
      part(() => curve([[62, 137], [66, 143], [90, 143], [94, 137]], "#6c3418", 4), "#1c0804");
      for (const x of [11, 141]) for (const y of [128, 140]) part(() => poly(rbox(x - 1, y, 7, 6, 2), CHROME, 2, 0.6), "#1c1c30");
    });
    // 盤
    const spin = a * 3;
    part(() => {
      area(CX - 48, CY - 19, CX + 48, CY + 22, VINYL, (x, y) => {
        const u = (x - CX) / 47, v = (y - CY) / 17.5, d = Math.hypot(u, v);
        if (d > 1) return (x - CX) ** 2 / 2209 + (y - CY - 3) ** 2 / 306 <= 1 ? 0.12 : null;
        const q = Math.atan2(v, u);
        let t = 0.22 + (Math.floor(d * 19) % 2 ? 0.1 : -0.04);
        const g1 = Math.cos((q - 3.9 - Math.sin(spin) * 0.12) * 2);
        if (g1 > 0.82) t += (g1 - 0.82) * 2.4;
        if (d > 0.95) t += 0.2;
        if (d > 0.42 && Math.abs(Math.atan2(Math.sin(q - spin), Math.cos(q - spin))) < 0.07) t += 0.24;
        return t;
      });
    }, "#04020a");
    part(() => {
      poly(oval(CX, CY, 16, 6.2, 30), LABEL, 3, 0.66);
      for (let k = 0; k < 3; k++) { const t = spin + k * TAU / 3; dot(CX + Math.cos(t) * 10, CY + Math.sin(t) * 3.8, k ? 1 : 2, k ? "#c47a08" : "#a81c24"); }
      ball(CX, CY - 1, 2.5, 2, CHROME);
    }, "#3a2004");
    // つまみと針
    for (const [x, y] of [[126, 116], [28, 120]]) part(() => { ball(x, y, 6, 4, CHROME); line(x, y, x + Math.round(Math.cos(x + a) * 4), y - 2, "#3a4058"); }, "#1c1c30");
    part(() => ball(119, 97, 9, 6, CHROME), "#1c1c30");
    const vib = f % 4 < 2 ? 0 : 1;
    part(() => {
      hose([[119, 93], [121, 101], [112, 109], [96, 113 + vib]], 2.8, 2.4, CHROME);
      cap(119, 93, 123, 87, 4, 4.5, CHROME);
      poly(rot([[88, 110 + vib], [99, 109 + vib], [99, 117 + vib], [88, 117 + vib]], 94, 113, -0.2), RED, 2, 0.6);
      ball(119, 92, 4, 3, CHROME);
    }, "#10101c");
    // 音符
    const cols = ["143490 1e58c4 3488ee", "8e101c c42024 ec4030", "0c5854 1a8a78 28c4a0", "6a1c8c 9030bc bc58e8"];
    for (let i = 0; i < 4; i++) {
      const ph = (f / 48 + i / 4) % 1;
      if (ph < 0.05 || ph > 0.9) continue;
      const x = Math.round(98 + ph * 40 + Math.sin(ph * 9 + i) * 5), y = Math.round(100 - ph * 76);
      note(Math.min(133, x), Math.max(27, y), cols[i], i % 2 === 0);
    }
    twinkle(f, 8, 40, 101 + bob, 6, "#d8d4ff", "#343248");
    twinkle(f, 32, 34, 34, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0; g = main; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return portable_vinyl_spinner_hi;
}
]);
