window.pixelBatch("8241-hi",[
function(){
const savonius_wind_rotor_lab_hi = (() => {
  // S字羽根が回るサボニウス風車実験　12fps・36コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 36;
  const steel = M("2c3250 4c5478 747ea2 a4aecc dce4f8", TX.brush, 1.2);
  const wood = M("3c1c0c 603014 8a4a1e b2682c d68e44 f0b466", TX.wood, 0.5);
  const front = M("08286c 0e44a4 1666d0 2c8cf0 5cb4ff a8dcff", TX.brush, 1);
  const back = M("081844 0c2866 123c8c 1c52a8 2c6cc0", TX.brush);

  // S字に組んだ半円筒：回転角 a の羽根を縦の帯に分けて塗る
  function vanes(a) {
    const cx = 70, R = 30, top = 34, bot = 106;
    const cols = [];
    for (let side = 0; side < 2; side++) {
      const base = a + side * Math.PI;
      for (let i = 0; i <= 40; i++) {
        const u = i / 40 * Math.PI;
        const lx = R * (1 - Math.cos(u)) * 0.92, lz = Math.sin(u) * R * 0.55;
        const x = lx * Math.cos(base) - lz * Math.sin(base);
        const z = lx * Math.sin(base) + lz * Math.cos(base);
        const nl = base + u - Math.PI / 2;
        cols.push({ x: cx + x, z, shade: Math.cos(nl), edge: i === 0 || i === 40 });
      }
    }
    cols.sort((m, n) => m.z - n.z);
    for (const c of cols) {
      const yo = c.z * 0.18;
      const m = Math.abs(c.shade) > 0.01 && c.shade > -0.1 ? front : back;
      const lit = 0.34 + Math.max(0, c.shade) * 0.42 + c.z / 130;
      for (let y = Math.round(top + yo); y <= Math.round(bot + yo); y++) {
        for (let x = Math.round(c.x) - 1; x <= Math.round(c.x) + 1; x++) {
          const band = y - yo;
          let v = lit - (band > bot - 7 ? 0.14 : 0) + (band < top + 4 ? 0.2 : 0);
          put(x, y, c.edge ? C("c8ecff") : tone(m, v, x, y));
        }
      }
      for (const f of [0.34, 0.66]) rect(c.x - 1, top + (bot - top) * f + yo, 3, 2, m.r[1]);
    }
  }

  function plate(y) {
    part(() => {
      ell(70, y + 3, 40, 9, steel);
      ell(70, y, 40, 9, M("5a6488 8892b4 b8c2dc e8eefc", TX.brush, 1));
      ell(70, y, 7, 2.5, steel);
      for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + 0.3; ell(70 + Math.cos(q) * 34, y + Math.sin(q) * 6.6, 1.5, 1, "2c3250"); }
    });
  }

  function scene(t, k) {
    layer("base", () => {
      part(() => box(14, 134, 136, 15, 4, wood, 3, 0.66));
      for (const x of [20, 144]) { ell(x, 141, 2.5, 2.5, steel); px(x, 141, "2c3250"); }
      part(() => box(48, 119, 44, 17, 4, M("20243c 333a58 4a5478 66749a", TX.speck), 2, 0.75));
      part(() => cap(70, 24, 70, 122, 3, 3, steel));
      // 支柱と上の軸受け
      part(() => box(112, 22, 7, 114, 2, steel, 2, 0.8));
      part(() => box(62, 16, 58, 9, 3, steel, 2, 0.8));
      part(() => ell(70, 20, 7, 6, steel));
    });
    layer("pbot", () => plate(110));
    part(() => vanes(k * TAU + 0.5));
    part(() => cap(70, 33, 70, 39, 3, 3, steel), { shadow: false });
    layer("ptop", () => plate(31));
    // 上板に刻んだS字の羽根断面（上から見た形が分かる）
    const a = k * TAU + 0.5, s = [];
    for (let side = 1; side >= 0; side--) for (let i = 0; i <= 12; i++) {
      const u = (side ? 12 - i : i) / 12 * Math.PI, base = a + side * Math.PI;
      const lx = 15 * (1 - Math.cos(u)), lz = Math.sin(u) * 17;
      s.push([70 + lx * Math.cos(base) - lz * Math.sin(base), 30 + (lx * Math.sin(base) + lz * Math.cos(base)) * 0.23]);
    }
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], "0e44a4", 3);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1] - 1, s[i][0], s[i][1] - 1, "5cb4ff", 1);
    ell(70, 30, 3, 2, "dce4f8");
    layer("gear", () => {
      part(() => { ell(70, 125, 10, 5, M("8c5000 c48004 f0b010 ffd83c", TX.soft, 1)); ell(70, 124, 4, 2, steel); });
      curve([[91, 128], [102, 134], [110, 122], [124, 127], [128, 118]], "d83034", 2);
      curve([[91, 132], [108, 142], [136, 134], [138, 118]], "20243c", 2);
      part(() => { box(122, 110, 24, 12, 3, M("20243c 333a58 4a5478", TX.soft), 2, 0.8); box(128, 102, 12, 10, 1, steel, 2, 0.8); });
      ell(125, 114, 2, 2, "d83034"); ell(142, 114, 2, 2, "dce4f8");
    });
    // 豆電球
    const glow = 0.55 + 0.45 * Math.sin(k * TAU * 2);
    part(() => {
      ell(134, 88, 11.5, 12.5, M([mix("8890b0", "c88c10", glow), mix("b4bcd4", "ffc828", glow), mix("dce4f4", "ffec70", glow), mix("f4f8ff", "fffbd0", glow)], TX.plain, 1));
      poly([[128, 96], [140, 96], [139, 103], [129, 103]], steel, 1, 0.7);
    });
    curve([[130, 100], [129, 90], [132, 86], [134, 91], [136, 86], [139, 90], [138, 100]], "a8501c", 1);
    rect(128, 81, 3, 5, "ffffff");
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + i / 8 * Math.PI, r0 = 16, r1 = 17 + glow * 3;
      line(134 + Math.cos(a) * r0, 87 + Math.sin(a) * r0, 134 + Math.cos(a) * r1, 87 + Math.sin(a) * r1, glow > 0.35 ? "ffc820" : "ffe890", 2);
    }
    // 青い風の筋
    for (let i = 0; i < 5; i++) {
      const p = (k * 2 + i * 0.37) % 1;
      const y = [46, 62, 82, 96, 30][i];
      const x = 15 + p * 30;
      const len = 18 * Math.sin(p * Math.PI) + 3;
      const q = [];
      for (let j = 0; j <= 6; j++) q.push([x + len * j / 6, y + Math.sin(j / 6 * TAU + i) * 2]);
      for (let j = 0; j < 6; j++) {
        line(q[j][0], q[j][1] + 1, q[j + 1][0], q[j + 1][1] + 1, "3c80d8", 2);
        line(q[j][0], q[j][1], q[j + 1][0], q[j + 1][1], "a8ecff", 1);
      }
      if (p > 0.3 && p < 0.8) { const e = q[6]; curve([[e[0], e[1]], [e[0] + 4, e[1] - 2], [e[0] + 2, e[1] - 5], [e[0] - 1, e[1] - 3]], "68c0f8", 1); }
    }
    twinkle(t, LOOP, 8, 45, 30, 5, "c0e4ff");
    twinkle(t, LOOP, 24, 98, 108, 5, "c0e4ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return savonius_wind_rotor_lab_hi;
},
function(){
const redwood_hollow_root_arch_hi = (() => {
  // 巨木の根が門を作る森の根トンネル　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 48;
  const bark = M("200a08 38140c 58200e 7a3012 9c4418 be6026 da8440", TX.grainV);
  const barkB = M("160808 260e0a 3c160c 56200e 702e14", TX.grainV);
  const moss = M("10301a 1c4a1e 30682a 4c8a30 78ae3c b0d458", TX.fur);
  const leaves = [M("08241c 0e3822 185028 266a2c 3c8834", TX.fur), M("0e3420 185028 287030 449438 6cb844 a4d858", TX.fur), M("1c4c24 30702c 4c9434 78b83c b0d850 e4f47c", TX.fur)];
  const soil = M("2c1a10 48301c 66482a 86663c a88854", TX.stone);
  const dirt = M("6c4c28 8e6c3c b49258 d8b878 f0d8a0", TX.speck);

  function root(p, r0, r1, m) {
    part(() => {
      tube(p, r0, r1, m || bark);
      const q = spline(p, 8);
      for (let s = -1; s <= 1; s++) {
        for (let i = 2; i < q.length - 3; i++) {
          if (hash(Math.floor(i / 5), s + 3 + Math.floor(r0)) < 0.3) continue;
          const w = r0 + (r1 - r0) * i / q.length;
          const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy) || 1;
          const ox = -dy / l * s * w * 0.55, oy = dx / l * s * w * 0.55;
          line(q[i][0] + ox, q[i][1] + oy, q[i + 1][0] + ox, q[i + 1][1] + oy, (m || bark).r[1]);
          line(q[i][0] + ox - 1, q[i][1] + oy - 1, q[i + 1][0] + ox - 1, q[i + 1][1] + oy - 1, (m || bark).r[(m || bark).r.length - 4]);
        }
      }
    });
  }

  function fern(x, y, dir, s) {
    for (let f = 0; f < 4; f++) {
      const ang = -2.7 + f * 0.75, ex = x + Math.cos(ang) * s, ey = y + Math.sin(ang) * s * 0.8;
      const mid = [(x + ex) / 2, (y + ey) / 2 - 4];
      curve([[x, y], mid, [ex, ey]], "2c7030", 1);
      const q = spline([[x, y], mid, [ex, ey]], 5);
      for (let i = 2; i < q.length - 1; i += 2) {
        const w = 4 * (1 - i / q.length) + 1;
        line(q[i][0], q[i][1], q[i][0] - w * 0.7, q[i][1] + w, f % 2 ? "54a038" : "3c8430", 1);
        line(q[i][0], q[i][1], q[i][0] + w * 0.7, q[i][1] + w, f % 2 ? "8cc848" : "60ac3c", 1);
      }
    }
  }

  function scene(t, k) {
    layer("ground", () => {
      part(() => shape(10, 120, 154, 154, (x, y) => ((x - 82) / 71) ** 2 + ((y - 137) / 15) ** 2 <= 1, soil, 3, 0.7));
      part(() => shape(10, 120, 154, 146, (x, y) => ((x - 82) / 71) ** 2 + ((y - 134) / 12) ** 2 <= 1, moss, 2, 0.7));
    });
    // 根の間の奥の森と木漏れ日
    layer("deep", () => {
      part(() => area(46, 58, 118, 132, M("0c1c20 14302c 1e4838 2c6444 448454 68a864 a0cc80 dcecac", TX.soft), (x, y) => {
        const u = (x - 82) / 34;
        if (Math.abs(u) > 1 || y < 100 - Math.sqrt(1 - u * u) * 40) return null;
        const glow = 1 - Math.hypot((x - 84) / 30, (y - 100) / 34);
        return 0.12 + Math.max(0, glow) * 0.9 - ((x + Math.floor(noise(x * 0.1, y * 0.03) * 8)) % 17 < 4 ? 0.22 : 0);
      }));
      part(() => shape(46, 112, 118, 132, (x, y) => y >= 114 && ((x - 82) / 34) ** 2 + ((y - 130) / 22) ** 2 <= 1 && y <= 131, moss, 1, 0.55));
      poly(spline([[78, 114], [88, 114], [84, 122], [98, 132], [110, 146], [58, 146], [68, 134], [80, 124], [78, 114]], 6), dirt, 1, 0.7);
      for (let i = 0; i < 14; i++) ell(70 + hash(i, 3) * 30, 124 + hash(5, i) * 20, 2, 1.2, i % 2 ? "8e6c3c" : "f0d8a0");
    });
    layer("trunk", () => {
      root([[76, 70], [62, 90], [58, 116], [50, 132]], 8, 5, barkB);
      root([[92, 70], [102, 92], [108, 116], [118, 130]], 8, 5, barkB);
      part(() => {
        poly(spline([[50, 12], [114, 12], [110, 40], [118, 58], [134, 72], [106, 68], [82, 62], [60, 70], [32, 76], [46, 58], [54, 40], [50, 12]], 6), bark, 3, 0.62);
        for (let i = 0; i < 11; i++) {
          const x = 54 + i * 5.6;
          curve([[x, 14], [x + 2 - (i % 3) * 2, 34], [x + (i - 5) * 2.4, 58]], i % 2 ? "38140c" : "200a08", 2);
          curve([[x - 2, 14], [x - (i % 3) * 2, 34], [x + (i - 5) * 2.4 - 2, 56]], "be6026", 1);
        }
      });
      root([[56, 52], [34, 70], [30, 98], [26, 118], [14, 132]], 13, 5);
      root([[64, 58], [46, 76], [46, 104], [42, 126], [46, 140]], 10, 4.5);
      root([[108, 52], [130, 70], [132, 98], [138, 120], [150, 130]], 13, 4.5);
      root([[100, 60], [118, 78], [116, 102], [122, 124], [112, 140]], 10, 4.5);
      root([[30, 112], [34, 130], [28, 142]], 5, 2);
      root([[132, 112], [128, 130], [136, 142]], 5, 2);
      root([[50, 58], [72, 66], [96, 58], [116, 66]], 5, 4);
      // こぶと苔
      part(() => { ell(70, 40, 5, 7, barkB); ell(70, 41, 2, 4, "160808"); });
      for (const [x, y, rx] of [[34, 72, 9], [50, 68, 7], [130, 72, 9], [116, 76, 6], [82, 62, 10], [20, 128, 6], [144, 126, 6]]) {
        part(() => { ell(x, y, rx, 3.5, moss); ell(x + rx * 0.6, y + 3, rx * 0.4, 3, moss); }, { line: false, shadow: false });
      }
    });
    const clumps = [[33, 35, 17, 0], [131, 35, 17, 0], [53, 26, 16, 1], [111, 25, 17, 1], [82, 22, 18, 0], [37, 49, 13, 1], [127, 49, 13, 1], [68, 29, 14, 2], [97, 31, 14, 2], [27, 47, 10, 2], [137, 47, 10, 2]];
    for (let n = 0; n < clumps.length; n++) {
      const [x, y, r, v] = clumps[n];
      const sway = Math.round(Math.sin(k * TAU + n * 1.7) * 1.3);
      layer("clump" + n, () => {
        part(() => {
          ell(x, y, r, r * 0.66, leaves[v]);
          for (let i = 0; i < 16; i++) {
            const a = i / 16 * TAU;
            ell(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.58, 4, 2.8, leaves[v], a + 0.5);
          }
        });
        for (let i = 0; i < 18; i++) {
          const lx = x - r * 0.7 + hash(i, n) * r * 1.4, ly = y - r * 0.42 + hash(n, i) * r * 0.72;
          const c = leaves[v].r[leaves[v].r.length - (ly < y ? 1 : 3)];
          line(lx, ly, lx + 2, ly - 1, c);
        }
      }, sway, 0);
    }
    layer("ferns", () => {
      fern(30, 138, -1, 17);
      fern(136, 138, 1, 17);
      fern(56, 142, -1, 9);
      for (const [x, y, s] of [[122, 144, 1], [129, 147, 0], [42, 145, 0]]) {
        part(() => { cap(x, y - 2, x, y + 3, 1.5, 1.5, M("c8b898 fff4dc", TX.plain)); ell(x, y - 3, 4 + s, 3, M("8c1c10 c83820 f46c3c", TX.soft, 1)); });
        px(x - 1, y - 4, "ffffff"); px(x + 2, y - 3, "ffffff");
      }
    });
    // 舞い落ちる葉と光の粒
    for (let i = 0; i < 6; i++) {
      const p = (k + i / 6) % 1;
      const x = 56 + (i * 31) % 56 + Math.sin(p * TAU * 2 + i) * 6, y = 50 + p * 74;
      if (i % 2) part(() => ell(x, y, 3, 1.6, leaves[2], p * TAU * 2 + i), { shadow: false });
      else { blob(x, y, 1, "fffbd0", "c8a838"); if ((t + i * 5) % 16 < 8) { dotL(x - 3, y, "fff080"); dotL(x + 3, y, "fff080"); dotL(x, y - 3, "fff080"); dotL(x, y + 3, "fff080"); } }
    }
    twinkle(t, LOOP, 10, 90, 92, 5);
    twinkle(t, LOOP, 34, 72, 100, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return redwood_hollow_root_arch_hi;
},
function(){
const bg_amazon_giant_waterlily_hi = (() => {
  // 巨大な丸い大鬼蓮が並ぶ朝霧の大河景　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 48;
  const sky = M("5c94b4 7cb4c4 a4d0cc cce4d0 ecf2d4 fff6d8 fffced", TX.soft);
  const water = M("0c2c34 12424a 1c5a5c 2c7870 4c9888 80bca4 bcdcc0", TX.plain);
  const jungle = M("1c4c50 2c6460 417c6c 5c9478 80ac88", TX.fur);
  const jungle2 = M("0a2a28 124034 1c5a3c 2c7444 488e48 70aa54", TX.fur);
  const pad = M("123c20 1c5828 2c782c 449832 68b83a 9cd450", TX.soft);
  const rim = M("4c1c28 7c2c30 a84838 c87444 e0a058", TX.speck);
  const petal = M("b07ca8 d8acc8 f0d4e4 fff0f4 ffffff", TX.plain);

  const L0 = 9, R0 = 154, T0 = 22, B0 = 142;
  function inFrame(x, y) {
    const dx = Math.max(L0 + 14 - x, x - (R0 - 14), 0), dy = Math.max(T0 + 14 - y, y - (B0 - 14), 0);
    return dx * dx + dy * dy <= 200;
  }

  function lilyPad(x, y, rx, notch) {
    const ry = rx * 0.36, h = Math.max(2, Math.round(rx * 0.15));
    const ring = (sx, sy, dy) => {
      const p = [];
      for (let i = 0; i <= 44; i++) {
        const a = notch + 0.17 + i / 44 * (TAU - 0.34);
        p.push([x + Math.cos(a) * sx, y + dy + Math.sin(a) * sy]);
      }
      return p;
    };
    const clip = p => (i, j) => inFrame(i, j) && inside(p, i + 0.01, j + 0.01);
    const fill = (p, m, base, bevel) => shape(x - rx - 2, y - ry - h - 2, x + rx + 2, y + ry + 2, clip(p), m, bevel, base);
    part(() => {
      fill(ring(rx, ry, 1), rim, 0.62, 1);
      fill(ring(rx, ry, -h + 1), rim, 0.9, 1);
      fill(ring(rx - 2, ry - 1.4, -h + 1), pad, 0.5, 0);
      fill(ring(rx - 3, ry - 2.6, 0), pad, 0.74, 0);
      const c = [x, y - 0.5];
      for (let i = 0; i < 11; i++) {
        const a = notch + 0.5 + i / 11 * (TAU - 0.6);
        const ex = x + Math.cos(a) * (rx - 5), ey = y + Math.sin(a) * (ry - 3);
        const mx = (c[0] + ex) / 2, my = (c[1] + ey) / 2;
        if (!inFrame(ex, ey)) continue;
        line(c[0], c[1], ex, ey, pad.r[8], 1);
        if (rx > 22) { line(mx, my, x + Math.cos(a + 0.22) * (rx - 5), y + Math.sin(a + 0.22) * (ry - 3), pad.r[7], 1); }
      }
    });
    // 外周の立ち上がりの筋
    for (let i = 0; i < rx; i++) {
      const a = 0.25 + i / rx * (Math.PI - 0.5);
      const ex = x + Math.cos(a) * (rx - 1), ey = y + Math.sin(a) * (ry - 0.6);
      if (inFrame(ex, ey)) line(ex, ey, ex, ey - h + 2, i % 3 ? "c87444" : "7c2c30", 1);
    }
  }

  function lotus(x, y, s) {
    part(() => {
      const petalAt = (ang, len, w, lift) => {
        const ex = x + Math.cos(ang) * len * s, ey = y - lift * s + Math.sin(ang) * len * s * 0.55;
        const nx = -Math.sin(ang) * w * s, ny = Math.cos(ang) * w * s * 0.7;
        part(() => poly(spline([[x, y], [(x + ex) / 2 + nx, (y + ey) / 2 + ny], [ex, ey], [(x + ex) / 2 - nx, (y + ey) / 2 - ny], [x, y]], 6), petal, 1, 0.82), { shadow: false });
        line(x, y - 1, (x + ex) / 2, (y + ey) / 2, "e8b8d4");
      };
      for (let i = 0; i < 9; i++) petalAt(i / 9 * TAU - 0.2, 17, 5.5, 0);
      for (let i = 0; i < 7; i++) petalAt(i / 7 * TAU + 0.3, 12, 4.5, 3);
      for (let i = 0; i < 5; i++) petalAt(-Math.PI / 2 + (i - 2) * 0.55, 12, 3.2, 3);
      part(() => ell(x, y - 5 * s, 4.5 * s, 3 * s, M("b86c08 eca818 ffdc50 fff8a8", TX.speck)), { shadow: false });
    });
  }

  function scene(t, k) {
    layer("sky", () => {
      area(L0, T0, R0, 80, sky, (x, y) => inFrame(x, y) ? 0.08 + (y - T0) / 62 + Math.max(0, 1 - Math.hypot(x - 108, y - 48) / 44) * 0.3 : null);
      ell(108, 45, 10, 10, "fffef0");
      // 遠景と中景の密林
      const canopy = (m, base, amp, seed, v) => {
        for (let i = 0; i < 24; i++) {
          const x = L0 + i * 6.4, cy = base - hash(i, seed) * amp;
          const r = 7 + hash(seed, i) * 6;
          shape(x - r, cy - r, x + r, 72, (a, b) => inFrame(a, b) && ((b >= cy && Math.abs(a - x) <= r) || (a - x) ** 2 + (b - cy) ** 2 <= r * r), m, 2, v);
        }
      };
      canopy(jungle, 64, 12, 4, 0.7);
      for (const [x, y, s] of [[28, 38, 15], [141, 33, 16], [52, 46, 10]]) {
        line(x, 68, x + 2, y, "2c6460", 2);
        for (const a of [-2.9, -2.2, -1.2, -0.4, 0.4, 2.9]) {
          const e = [x + 2 + Math.cos(a) * s, y + Math.sin(a) * s * 0.7 + 4];
          if (inFrame(e[0], e[1])) curve([[x + 2, y], [(x + e[0]) / 2 + 1, Math.min(y, e[1]) - 3], e], "2c6460", 3);
        }
      }
      canopy(jungle2, 73, 5, 9, 0.6);
    });
    layer("water", () => {
      area(L0, 72, R0, B0, water, (x, y) => {
        if (!inFrame(x, y)) return null;
        const far = Math.max(0, 1 - (y - 72) / 34);
        return 0.22 + far * 0.55 + (noise(x * 0.05, y * 0.5) - 0.5) * 0.26 + Math.max(0, 1 - Math.abs(x - 108) / 20) * 0.22;
      });
      for (let x = L0; x <= R0; x += 2) if (inFrame(x, 73)) rect(x, 72, 2, 1, "bcdcc0");
    });
    // 水面のさざめき
    for (let i = 0; i < 26; i++) {
      const x = 16 + hash(i, 31) * 126 + Math.sin(k * TAU + i) * 3, y = 76 + hash(17, i) * 62;
      if (inFrame(x + 8, y) && inFrame(x - 2, y)) rect(x, y, 3 + (i % 3) * 2, 1, (t + i * 7) % 24 < 12 ? "bcdcc0" : "4c9888");
    }
    const bob = i => Math.round(Math.sin(k * TAU + i * 1.9) * 0.8);
    const pads = [["a", 40, 82, 17, 0.6], ["b", 79, 79, 13, 2.4], ["c", 130, 86, 21, 2.2], ["d", 70, 95, 22, 4.1], ["e", 32, 110, 28, 5.6], ["f", 130, 114, 28, 3.6], ["g", 80, 126, 34, 1.9]];
    for (let i = 0; i < 4; i++) { const [id, x, y, r, n] = pads[i]; layer(id, () => lilyPad(x, y, r, n), 0, bob(i)); }
    layer("bud", () => {
      line(99, 100, 101, 87, "2c782c", 2);
      part(() => { poly(spline([[101, 90], [95, 85], [98, 77], [101, 73], [105, 78], [107, 85], [101, 90]], 5), M("8c3870 c8609c ec98c4 ffd4e8", TX.soft), 2, 0.74); line(101, 89, 101, 76, "8c3870"); });
    });
    for (let i = 4; i < pads.length; i++) { const [id, x, y, r, n] = pads[i]; layer(id, () => lilyPad(x, y, r, n), 0, bob(i)); }
    layer("flowerA", () => lotus(84, 111, 1.12), 0, bob(6));
    layer("flowerB", () => lotus(127, 83, 0.66), 0, bob(2));
    layer("frog", () => {
      part(() => { ell(35, 106, 7, 5, M("1c6410 3c9818 7ccc28 c0f060", TX.speck, 1)); ell(31, 101, 3, 3, M("3c9818 7ccc28 c0f060", TX.plain)); ell(39, 101, 3, 3, M("3c9818 7ccc28 c0f060", TX.plain)); });
      px(31, 100, "0c1408"); px(39, 100, "0c1408"); line(32, 108, 38, 108, "1c6410");
    }, 0, bob(4));
    // 手前の葦と左右の葉
    layer("fore", () => {
      for (const [x, d] of [[14, 1], [20, 1], [149, -1], [144, -1], [17, 1]]) {
        const top = 92 + (x * 7) % 22;
        curve([[x, 138], [x + d * 1, 118], [x + d * 5, top]], "0a2a28", 3);
        curve([[x - d, 137], [x, 118], [x + d * 4, top + 2]], "488e48", 1);
      }
      for (const [x, y] of [[19, 93], [147, 100]]) part(() => cap(x, y, x, y + 9, 2.6, 2.6, M("2c140c 5c3018 8c5428", TX.speck)));
    });
    // 川面を流れる朝霧（網目で半透明風）
    for (let b = 0; b < 3; b++) {
      const by = [72, 81, 97][b], h = [5, 3.5, 2.5][b], dir = b === 1 ? -1 : 1;
      for (let y = by - 6; y <= by + 6; y++) for (let x = L0; x <= R0; x++) {
        if (!inFrame(x, y)) continue;
        const u = x / 145 * TAU * 2 + dir * k * TAU + b * 2;
        const thick = h * (0.45 + 0.55 * Math.sin(u) * Math.sin(u * 0.5 + b));
        const d = Math.abs(y - by - Math.sin(u * 1.5) * 1.6);
        if (d > thick) continue;
        const i = y * N + x, dense = d < thick * 0.45;
        if (dense || ((x + y) & 1) === 0) fb[i] = mix(fb[i] || C("cce4d0"), "f8fcf0", dense ? [0.7, 0.52, 0.4][b] : 0.42);
      }
    }
    // 朝露と蝶
    const dews = [[60, 130, 0], [22, 115, 8], [146, 110, 16], [92, 92, 24], [112, 122, 32], [54, 82, 40], [128, 123, 4]];
    for (const [x, y, at] of dews) { blob(x, y, 1, "e8fcff", "2c7870"); twinkle(t, LOOP, at, x, y - 1, 5, "d8f8ff"); }
    const bx = 56 + Math.sin(k * TAU) * 14, by = 56 + Math.sin(k * TAU * 2) * 7;
    const flap = t % 6 < 3 ? 6 : 3;
    part(() => {
      for (const s of [-1, 1]) {
        poly([[bx, by], [bx + s * flap, by - 6], [bx + s * (flap + 1), by - 1], [bx + s * flap * 0.7, by + 5]], M("0848a8 1478e0 38b0ff a8e4ff", TX.plain), 1, 0.7);
      }
      line(bx, by - 3, bx, by + 4, "180c20", 2);
    }, { shadow: false });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return bg_amazon_giant_waterlily_hi;
},
function(){
const hammerhead_cephalofoil_hi = (() => {
  // 左右に広がるシュモクザメの頭部　12fps・36コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 36;
  const skin = M("182438 253650 34496a 47628a 5e7ea4 7e9cbc a8c0d8", TX.speck, 0.7);
  const skinD = M("121c30 1c2a42 283a58 38506e", TX.speck);
  const belly = M("7c8aa8 a4b0c8 c8d2e2 e4eaf4 f8fbff", TX.soft);
  const eyeM = M("05030c 100a1c 201834 3c3460", TX.plain);

  function scene(t, k) {
    const a = Math.sin(k * TAU) * 0.11;
    const sx = Math.round(Math.sin(k * TAU) * 3);
    const P = p => rot(p.map(q => [82 + (q[0] - 82) * 0.84, q[1]]), 82, 108, a).map(q => [q[0] + sx, q[1]]);
    const P1 = (x, y) => P([[x, y]])[0];
    // 胴と胸びれ（頭より奥）
    part(() => {
      for (const s of [-1, 1]) {
        poly(spline([[82 + s * 18, 100], [82 + s * 40, 110], [82 + s * 58, 130 + s * a * 30], [82 + s * 38, 126], [82 + s * 16, 124], [82 + s * 18, 100]], 6), skin, 3, 0.56);
        curve([[82 + s * 22, 108], [82 + s * 40, 117], [82 + s * 54, 128 + s * a * 30]], "7e9cbc", 1);
      }
    });
    const tail = Math.sin(k * TAU - 1.2) * 7;
    part(() => {
      poly(spline([[58, 72], [82, 64], [106, 72], [108, 100], [98, 128], [88 + tail, 151], [76 + tail, 151], [66, 128], [56, 100], [58, 72]], 7), skin, 3, 0.6);
    });
    part(() => {
      poly(spline([[68, 74], [96, 74], [98, 104], [90, 130], [84 + tail * 0.8, 146], [76 + tail * 0.8, 146], [72, 128], [66, 102], [68, 74]], 7), belly, 1, 0.68);
    }, { line: false, shadow: false });
    // えら
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const x = 82 + s * (19 + i * 0.3), y = 87 + i * 6;
      curve([[x - s * 2, y], [x + s * 4, y + 2], [x + s * 5, y + 7]], "182438", 2);
      curve([[x - s * 3, y + 1], [x + s * 2, y + 3], [x + s * 3, y + 7]], "7e9cbc", 1);
    }
    // T字の頭部
    const head = [[82, 34], [102, 35], [122, 38], [136, 36], [150, 42], [155, 56], [150, 72], [138, 74], [130, 64], [112, 66], [104, 82], [96, 94], [82, 98], [68, 94], [60, 82], [52, 66], [34, 64], [26, 74], [14, 72], [9, 56], [14, 42], [28, 36], [42, 38], [62, 35], [82, 34]];
    // 左右対称の振れ角は同じ絵になるので使い回す
    layer("head" + Math.round(a * 1000) + ":" + sx, () => {
      const h = P(spline(head, 5));
      poly(h, skin, 4, 0.7);
      for (const s of [-1, 1]) {
        const e = P1(82 + s * 60, 54);
        ell(e[0], e[1], 14, 17, skin, a);
      }
      const c = P1(82, 58);
      ell(c[0], c[1], 24, 22, skin, a);
      curve(P([[16, 45], [30, 40], [52, 42], [82, 39], [112, 42], [134, 40], [148, 45]]), "a8c0d8", 2);
      curve(P([[82, 40], [83, 58], [82, 72]]), "34496a", 2);
      curve(P([[80, 42], [80, 58], [80, 70]]), "7e9cbc", 1);
      // 前縁の感覚孔
      for (let i = 0; i < 44; i++) {
        const x = 26 + i * 2.6, y = 45 + (i % 3) * 3 + Math.abs(x - 82) * 0.02;
        if (Math.abs(x - 82) > 58) continue;
        const q = P1(x, y);
        px(q[0], q[1], "253650"); px(q[0] + 1, q[1] + 1, "7e9cbc");
      }
      for (const s of [-1, 1]) {
        curve(P([[82 + s * 20, 39], [82 + s * 17, 45], [82 + s * 22, 47]]), "121c30", 2);
      }
    });
    // 口と歯
    const open = 0.5 - 0.5 * Math.cos(k * TAU * 2);
    part(() => {
      poly(P(spline([[64, 80], [72, 76], [82, 75], [92, 76], [100, 80], [92, 82 + open * 4], [82, 83 + open * 5], [72, 82 + open * 4], [64, 80]], 5)), M("240818 481020 7c2030", TX.plain), 0, 0.5);
    }, { shadow: false });
    for (let i = -5; i <= 5; i++) {
      const x = 82 + i * 3, y = 76 + i * i * 0.13;
      const q = P1(x, y);
      rect(q[0] - 1, q[1], 2, 2, "ffffff"); px(q[0], q[1] + 2, "e4eaf4");
      if (Math.abs(i) < 5) { const b = P1(x + 1.5, 81.5 + open * 4 - i * i * 0.14); px(b[0], b[1], "ffffff"); rect(b[0] - 1, b[1] + 1, 2, 1, "e4eaf4"); }
    }
    curve(P([[58, 74], [66, 83], [82, 89], [98, 83], [106, 74]]), "34496a", 2);
    // 両端の瞳
    const blink = t >= 29 && t < 32;
    for (const s of [-1, 1]) {
      const e = P1(82 + s * 63, 55);
      part(() => ell(e[0], e[1], 8.5, 9.5, belly, a), { shadow: false });
      if (blink) {
        ell(e[0], e[1], 7.5, 8.5, skinD, a);
        curve([[e[0] - 7, e[1] + 1], [e[0], e[1] + 4], [e[0] + 7, e[1] + 1]], "05030c", 2);
      } else {
        ell(e[0] + Math.sin(k * TAU) * 1, e[1] + 0.5, 6.5, 7.5, eyeM);
        rect(e[0] - 4, e[1] - 4, 3, 3, "ffffff");
        rect(e[0] + 2, e[1] + 3, 2, 1, "90c8ff");
      }
      curve([[e[0] - 8, e[1] - 9], [e[0], e[1] - 12], [e[0] + 8, e[1] - 9]], "253650", 2);
    }
    // 瞳のきらめき
    const el = P1(19, 55), er = P1(145, 55);
    twinkle(t, LOOP, 3, el[0] - 5, el[1] - 6, 9, "c0ecff");
    twinkle(t, LOOP, 21, er[0] - 1, er[1] - 6, 9, "c0ecff");
    // 泡
    for (let i = 0; i < 6; i++) {
      const p = (k + i / 6) % 1;
      const x = (i % 2 ? 126 : 36) + (i % 3) * 6 + Math.sin(p * TAU * 2 + i) * 4, y = 146 - p * 58;
      const r = 1.5 + (i % 3);
      if (p < 0.88) { blob(x, y, r, "c8ecff", "3c88c0"); dotL(x - 1, y - 1, "ffffff"); if (r > 2) blob(x + 0.5, y + 0.5, r - 2, "e8f8ff"); }
      else star(x, y, 2, "c8ecff");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return hammerhead_cephalofoil_hi;
},
function(){
const char_cuckoo_clock_carver_hi = (() => {
  // 木彫りの小鳥を時計へ仕込む木彫り師　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 48;
  const skin = M("8c4434 b86850 dc9070 f4b490 ffd4b4 ffead4", TX.soft);
  const hair = M("2c140c 4c2410 743c18 9c5c28 c48444", TX.fur);
  const green = M("0a2c1c 114428 1a5c34 287842 3c9450 60b064", TX.weave);
  const shirt = M("8c7c70 b8ac9c dcd4c4 f4eee0 ffffff", TX.weave);
  const walnut = M("240e06 3e1a0a 5c2a10 7c3e18 9c5824 bc7838", TX.wood, 0.5);
  const pale = M("6c3c18 8c5424 ac7034 cc924c e8b870", TX.grainV);
  const roof = M("2c1008 4c1c0c 702c14 94421c b85c2c", TX.wood);
  const bird = M("0c2870 1248a8 1c70dc 3c9cf8 80c8ff d0ecff", TX.fur, 1);

  function blueBird(x, y, s, flap) {
    part(() => {
      poly([[x + 5 * s, y], [x + 13 * s, y - 5], [x + 12 * s, y + 2]], bird, 1, 0.5);
      ell(x, y + 1, 6.5, 5.5, bird);
      ell(x - 3.5 * s, y - 4, 4.6, 4.4, bird);
      ell(x - 1 * s, y + 3, 4, 3, M("b8c8dc e4f0fc ffffff", TX.plain));
    });
    part(() => ell(x + 2 * s, y + 1 - flap, 4.2, 2.8, M("0c2870 1248a8 1c70dc 3c9cf8", TX.fur), -0.4 * s), { shadow: false });
    poly([[x - 7 * s, y - 5], [x - 12 * s, y - 3], [x - 7 * s, y - 2]], M("c06c00 ffb820 ffe470", TX.plain), 0, 0.6);
    rect(x - 4.5 * s - 0.5, y - 6, 2, 2, "0c0618"); px(x - 4.5 * s - 0.5, y - 6, "ffffff");
  }

  function scene(t, k) {
    const breathe = Math.round(Math.sin(k * TAU * 2) * 0.8);
    const push = Math.round((0.5 - 0.5 * Math.cos(k * TAU * 2)) * 4);
    // 作業台
    layer("bench", () => {
      part(() => { for (const x of [20, 134]) box(x, 134, 10, 17, 1, walnut, 2, 0.6); });
      part(() => { box(10, 126, 144, 12, 3, pale, 2, 0.7); });
      line(12, 127, 151, 127, "e8b870");
    });
    // 職人
    layer("torso", () => {
      part(() => poly(spline([[20, 126], [20, 98], [28, 80], [44, 74], [62, 80], [72, 98], [74, 126], [20, 126]], 6), shirt, 3, 0.7));
      part(() => {
        poly([[32, 92], [62, 92], [68, 126], [24, 126]], green, 2, 0.66);
        line(32, 92, 30, 78, "1a5c34", 4); line(62, 92, 58, 78, "1a5c34", 4);
      });
      ell(33, 93, 2, 2, "ffd860"); ell(61, 93, 2, 2, "ffd860");
      // 山と花の刺繍
      line(36, 110, 43, 102, "d8ecd8", 2); line(43, 102, 50, 110, "d8ecd8", 2); line(47, 107, 52, 103, "d8ecd8", 1); line(52, 103, 58, 110, "d8ecd8", 1);
      for (const x of [38, 47, 56]) { rect(x - 1, 115, 3, 3, "ffffff"); px(x, 116, "ffd020"); }
      box(34, 119, 26, 7, 2, M("0a2c1c 114428 1a5c34", TX.weave), 1);
      cap(52, 122, 56, 113, 1.5, 1.5, M("7c8cac e4eefc", TX.plain));
    }, 0, breathe);
    layer("head", () => {
      part(() => { cap(46, 70, 46, 80, 6, 7, skin); });
      part(() => { ell(44, 52, 23, 24, hair); ell(27, 66, 8, 9, hair); });
      part(() => { ell(48, 57, 19, 19, skin); ell(30, 58, 4, 5, skin); });
      px(30, 58, "b86850"); px(31, 59, "b86850");
      part(() => poly(spline([[26, 52], [28, 36], [46, 31], [66, 39], [69, 52], [60, 46], [52, 49], [46, 42], [38, 50], [32, 48], [30, 58], [26, 52]], 5), hair, 2, 0.64));
      curve([[33, 40], [45, 36], [58, 40]], "c48444", 1);
      // 緑のアルプス帽
      part(() => {
        poly(spline([[24, 38], [30, 22], [46, 14], [58, 22], [66, 36], [46, 34], [24, 38]], 6), green, 3, 0.7);
        poly(spline([[20, 39], [40, 32], [62, 35], [76, 40], [62, 42], [42, 39], [22, 43], [20, 39]], 5), green, 1, 0.56);
        curve([[28, 32], [44, 28], [62, 32]], "a82c24", 3);
      });
      part(() => { curve([[31, 30], [24, 18], [16, 12]], "ffffff", 3); curve([[30, 30], [25, 21], [19, 15]], "d8c8b0", 1); }, { shadow: false });
      // 顔
      for (const x of [46, 60]) {
        curve([[x - 4, 50], [x, 48], [x + 3, 50]], "4c2410", 2);
      }
      curve([[57, 58], [62, 63], [56, 64]], "b86850", 1);
      part(() => ell(54, 69, 9, 3.2, hair), { shadow: false });
      curve([[50, 73], [55, 75], [59, 72]], "8c3428", 1);
      ell(39, 64, 4, 2.5, "f08c80"); ell(64, 63, 2.5, 2, "f08c80");
    }, 0, breathe);
    const blink = t >= 35 && t < 37;
    for (const x of [46, 59]) {
      if (blink) curve([[x - 3, 55 + breathe], [x, 57 + breathe], [x + 3, 55 + breathe]], "2c140c", 2);
      else { ell(x, 55 + breathe, 2.4, 3.2, "1c0c14"); rect(x - 1, 53 + breathe, 2, 2, "ffffff"); }
    }
    // 丸眼鏡
    for (const x of [46, 59]) for (let i = 0; i < 40; i++) { const q = i / 40 * TAU; px(x + Math.cos(q) * 6.3, 55.5 + breathe + Math.sin(q) * 6, "c8902c"); }
    line(52, 54 + breathe, 53, 54 + breathe, "c8902c"); line(30, 54 + breathe, 40, 54 + breathe, "c8902c");
    // 鳩時計
    layer("clock", () => {
      part(() => { box(90, 56, 56, 68, 2, walnut, 2, 0.62); });
      part(() => box(86, 118, 64, 9, 2, walnut, 2, 0.7));
      part(() => { poly([[79, 62], [118, 28], [157, 62], [150, 68], [118, 42], [86, 68]], roof, 2, 0.66); });
      for (let i = 0; i < 6; i++) { const x = 87 + i * 5.6; line(x, 58 - i * 5, x + 4, 62 - i * 5, "2c1008", 2); line(149 - i * 5.6, 58 - i * 5, 145 - i * 5.6, 62 - i * 5, "2c1008", 2); }
      part(() => poly([[88, 62], [118, 39], [148, 62]], pale, 1, 0.6), { shadow: false });
      // 屋根の葉の彫刻
      for (const [x, y, a] of [[108, 29, -0.7], [128, 29, 0.7], [118, 25, 0]]) part(() => ell(x, y, 4, 8, pale, a));
      for (const [x, a] of [[93, 0.9], [143, -0.9], [96, -0.3], [140, 0.3]]) part(() => ell(x, 116, 3.5, 7, pale, a), { shadow: false });
      // 文字盤
      part(() => { ell(118, 94, 18, 18, pale); });
      ell(118, 94, 14, 14, "fff4dc");
      for (let i = 0; i < 12; i++) { const q = i / 12 * TAU; rect(117.5 + Math.cos(q) * 11, 93.5 + Math.sin(q) * 11, 2, 2, "3e1a0a"); }
    });
    line(118, 94, 118, 85, "1c0c14", 2);
    const q = k * TAU - 1.2;
    line(118, 94, 118 + Math.cos(q) * 10, 94 + Math.sin(q) * 10, "8c1c14", 1);
    ell(118, 94, 2, 2, "c8902c");
    // 小窓と青い鳥
    const out = t < 8 ? 0 : t < 14 ? (t - 8) / 6 : t < 30 ? 1 : t < 36 ? (36 - t) / 6 : 0;
    layer("door", () => part(() => { ell(118, 63, 10, 8, walnut); box(108, 63, 21, 12, 0, walnut, 1, 0.6); }));
    ell(118, 63.5, 7.5, 6, "140804"); rect(111, 63, 15, 10, "140804");
    if (out > 0) {
      const bx = 118, by = 67 - Math.round(out * 3) - (t >= 15 && t < 29 && t % 6 < 3 ? 2 : 0);
      part(() => box(111, 73 - Math.round(out * 2), 15, 4, 1, pale, 1));
      blueBird(bx, by, 1, out === 1 && t % 4 < 2 ? 3 : 0);
      part(() => { poly([[108, 63], [101, 61], [101, 75], [108, 75]], pale, 1, 0.7); }, { shadow: false });
      part(() => { poly([[129, 63], [136, 61], [136, 75], [129, 75]], pale, 1, 0.56); }, { shadow: false });
    } else {
      part(() => box(110, 63, 17, 12, 0, pale, 1, 0.66), { shadow: false });
      line(118, 63, 118, 74, "3e1a0a"); rect(115, 68, 2, 2, "ffd860"); rect(120, 68, 2, 2, "ffd860");
    }
    if (t >= 15 && t < 27) { const y = 50 - (t - 15); part(() => { ell(140, y + 6, 3, 2.4, "ffffff"); line(142, y + 6, 142, y - 2, "ffffff", 2); line(142, y - 2, 147, y + 1, "ffffff", 2); }, { shadow: false }); }
    // 腕：小鳥を扉へそっと取り付ける手
    part(() => {
      tube([[30, 88 + breathe], [34, 106], [50, 108], [66, 102]], 8, 5.5, shirt);
      ell(70 + push, 102, 6, 5.5, skin);
    });
    blueBird(83 + push, 96, -1, 0);
    part(() => {
      cap(76 + push, 101, 84 + push, 102, 3.2, 2.6, skin);
      cap(71 + push, 98, 76 + push, 93, 2.6, 2, skin);
    });
    part(() => {
      tube([[62, 88 + breathe], [78, 74], [90, 70], [94 + push, 78]], 6.5, 4.5, shirt);
      ell(95 + push, 80, 5, 5, skin);
      cap(95 + push, 82, 93 + push, 90, 2.4, 2, skin);
    });
    // 削りくず
    for (const [x, y] of [[30, 130], [56, 133], [72, 129], [84, 133], [150, 129]]) curve([[x, y], [x + 3, y - 3], [x + 6, y], [x + 3, y + 1]], "f4d494", 1);
    part(() => { cap(14, 124, 30, 122, 2.4, 2.4, walnut); cap(30, 122, 44, 120, 1.8, 0.4, M("5c688c a4b4d4 f0f8ff", TX.brush)); }, { shadow: false });
    twinkle(t, LOOP, 1, 88 + push, 88, 6);
    twinkle(t, LOOP, 38, 134, 45, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return char_cuckoo_clock_carver_hi;
},
function(){
const pediatric_spacer_chamber_hi = (() => {
  // 吸入薬をためる透明な小児スペーサ　12fps・36コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 36;
  const mask3 = M("0c4c70 1474a0 249cc8 48c0e0 84dcf0 c0f2fc f0fdff", TX.soft, 1.2);
  const clear = M("5c8cb0 84b0cc a8cce0 c8e2ee e2f2f8 f8fdff", TX.plain);
  const rim = M("2c5478 4880a4 74acc8 a8d4e6 e0f6fc", TX.brush, 1.2);
  const inhaler = M("0c2c74 1448a8 1c68d0 3490ec 68b8fc b8e0ff", TX.soft, 1);
  const can = M("4a5068 707898 9ca4c0 ccd4e8 f4f8ff", TX.brush, 1.6);

  // 軸方向に並ぶ楕円断面の帯（透明筒の口金）
  function band(x, ry, w, m) {
    part(() => {
      ell(x, 82, 7, ry, m);
      box(x, 82 - ry, w, ry * 2 + 1, 3, m, 2, 0.74);
      ell(x + w, 82, 7, ry, m);
    });
  }

  function scene(t, k) {
    const inhale = 0.5 - 0.5 * Math.cos(k * TAU);
    // 吸入器（背面の差し込み口）
    const push = t >= 1 && t < 7 ? 4 : 0;
    layer("can", () => {
      part(() => { box(134, 40, 14, 30, 4, can, 2, 0.74); line(136, 50, 146, 50, "707898"); line(136, 60, 146, 60, "1c68d0", 3); });
    }, -2, push);
    layer("inhaler", () => {
      part(() => poly(spline([[130, 58], [152, 58], [153, 92], [144, 100], [126, 98], [124, 76], [130, 74], [130, 58]], 4), inhaler, 3, 0.66));
      line(134, 64, 134, 88, "b8e0ff", 2);
      for (let y = 80; y < 94; y += 4) line(139, y, 148, y, "1448a8", 2);
    }, -2, 0);
    layer("tube", () => {
      // 透明な円筒
      area(50, 54, 116, 111, clear, (x, y) => {
        const v = (y - 82) / 28;
        if (Math.abs(v) > 1) return null;
        return 0.52 - v * 0.2 + (Math.abs(v + 0.62) < 0.13 ? 0.42 : 0) + (Math.abs(v - 0.74) < 0.08 ? 0.24 : 0) - (Math.abs(v) > 0.93 ? 0.3 : 0);
      });
      line(52, 54, 114, 54, "4880a4", 2); line(52, 109, 114, 109, "4880a4", 2);
      // 内側の奥の輪
      for (const x of [66, 96]) for (let i = 0; i < 40; i++) {
        const a = Math.PI / 2 + i / 39 * Math.PI;
        px(x + Math.cos(a) * 6, 82 + Math.sin(a) * 27, "a8cce0");
      }
    });
    // 筒の内部に広がる微細ミスト
    const spread = t < 3 ? 0 : Math.min(1, (t - 3) / 16);
    const fade = t > 22 ? Math.min(1, (t - 22) / 12) : 0;
    if (spread > 0 && fade < 1) {
      for (let i = 0; i < 70; i++) {
        const h1 = hash(i, 71), h2 = hash(13, i);
        const x = 112 - h1 * 58 * spread - fade * 44 * (0.4 + h2);
        const y = 82 + (h2 - 0.5) * 46 * Math.min(1, spread * (0.4 + h1)) + Math.sin(k * TAU * 2 + i) * 1.5;
        const r = (1 + hash(i, i) * 4.6 * Math.sin(Math.min(1, spread * 1.2) * Math.PI * 0.6)) * (1 - fade);
        if (x < 57 || x > 114 || r < 0.8) continue;
        blob(x, y, r, i % 5 ? "ffffff" : "e4f4ff", i % 4 === 0 ? "c4e4f4" : null);
      }
      for (let i = 0; i < 24; i++) {
        const x = 56 + hash(i, 5) * 60, y = 60 + hash(5, i) * 44;
        if (x > 112 - spread * 60 && (i + t) % 3) { dotL(x, y, "ffffff"); dotL(x + 1, y, "c4e4f4"); }
      }
    }
    layer("caps", () => {
      band(114, 30, 11, inhaler);
      part(() => box(122, 66, 9, 33, 3, inhaler, 2, 0.6));
      band(44, 30, 8, rim);
    });
    // 筒の手前に重ねる光の筋と目盛り
    for (let x = 56; x < 112; x++) {
      if (x % 17 > 2) { dotL(x, 62, "ffffff"); }
      if (x > 62 && x < 96) dotL(x, 65, "f0fdff");
    }
    for (let x = 62; x < 108; x += 9) { dotL(x, 102, "4880a4"); dotL(x, 103, "4880a4"); dotL(x, 104, "4880a4"); }
    // 小児用マスク
    layer("mask", () => {
      band(34, 17, 9, rim);
      part(() => {
        poly(spline([[36, 66], [24, 62], [18, 48], [10, 46], [10, 62], [14, 82], [10, 104], [12, 120], [22, 116], [28, 100], [38, 98], [36, 66]], 6), mask3, 3, 0.66);
      });
      part(() => { ell(13, 83, 7, 37, mask3, 0); });
      ell(13, 83, 3.5, 30, M("0c4c70 1474a0 249cc8", TX.plain));
      curve([[11, 56], [9, 82], [11, 108]], "c0f2fc", 1);
      curve([[19, 54], [28, 66], [34, 70]], "f0fdff", 2);
      // 可愛い顔の飾り
      ell(26, 76, 2.2, 3, "0c2c50"); ell(34, 77, 2, 2.8, "0c2c50");
      px(25, 74, "ffffff"); px(33, 75, "ffffff");
      curve([[27, 84], [30, 87], [34, 84]], "0c2c50", 2);
      ell(23, 83, 2.5, 2, "ff98b0"); ell(36, 83, 2, 1.8, "ff98b0");
    }, 4, 0);
    // 吸い込みで開く弁
    const flap = Math.round(inhale * 6);
    part(() => cap(52, 72, 52 - flap, 92, 2, 2.4, M("8c2c60 d0508c ff90bc ffd0e4", TX.plain)), { shadow: false });
    // 吸い込まれる流れ
    for (let i = 0; i < 4; i++) {
      const p = (k * 2 + i / 4) % 1;
      const x = 58 - p * 30, y = 82 + (i - 1.5) * 10 * (1 - p * 0.6);
      if (spread > 0.5) { line(x, y, x - 4, y + (82 - y) * 0.1, "ffffff", 2); }
    }
    // 足もとの支え影
    for (let x = 20; x < 148; x++) if (((x - 84) / 64) ** 2 < 1) { dotL(x, 126, x % 2 ? "b4c4dc" : "c8d8ec"); if (x > 36 && x < 132) dotL(x, 127, "c8d8ec"); }
    twinkle(t, LOOP, 4, 24, 52, 6, "d8f8ff");
    twinkle(t, LOOP, 20, 98, 62, 7, "d8f8ff");
    twinkle(t, LOOP, 28, 140, 44, 5, "ffffff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return pediatric_spacer_chamber_hi;
},
function(){
const weightlifting_bumper_plate_hi = (() => {
  // 色鮮やかな競技用の重量バンパー円盤　12fps・36コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 36;
  const red = M("40040c 6c0812 a0101c d02428 f04838 ff8468", TX.leather, 0.7);
  const blue = M("04143c 082460 0e3890 1854c0 2c78e8 6cacff", TX.leather, 0.7);
  const chrome = M("2c3048 505878 8088a8 b4bcd8 e0e8f8 ffffff", TX.brush, 1.6);
  const dark = M("101018 1c1c28 2c2c3c 40405a", TX.brush);

  // 厚みのある円盤。(cx,cy) は前面の中心、奥へ depth ずれる
  function plate(cx, cy, R, m, depth) {
    part(() => {
      for (let i = depth; i >= 1; i--) ell(cx + i, cy - i * 0.45, R * 0.9, R, M([m.r[0], m.r[2], m.r[4]], TX.leather));
    });
    for (let i = 3; i < depth; i += 4) {
      for (let j = 0; j < 30; j++) {
        const a = -Math.PI * 0.75 + j / 29 * Math.PI * 0.95;
        px(cx + i + Math.cos(a) * R * 0.9, cy - i * 0.45 + Math.sin(a) * R, m.r[i < 6 ? 6 : 1]);
      }
    }
    part(() => ell(cx, cy, R * 0.9, R, m));
    const ring = (r, c, a0, a1) => {
      for (let j = 0; j <= 150; j++) {
        const a = a0 + (a1 - a0) * j / 150;
        px(cx + Math.cos(a) * R * r * 0.9, cy + Math.sin(a) * R * r, c);
      }
    };
    // 外周の盛り上がりと内側のくぼみ
    ring(0.95, m.r[8], Math.PI * 0.8, Math.PI * 1.75);
    ring(0.86, m.r[0], 0, TAU);
    ring(0.84, m.r[1], Math.PI * 0.75, Math.PI * 1.8);
    part(() => ell(cx, cy, R * 0.73, R * 0.81, M(m.r.slice(0, 9), TX.leather)), { shadow: false, line: false });
    ring(0.8, m.r[8], -Math.PI * 0.2, Math.PI * 0.7);
    ring(0.53, m.r[0], 0, TAU);
    ring(0.5, m.r[7], Math.PI * 0.8, Math.PI * 1.7);
  }

  function scene(t, k) {
    const hop = t < 12 ? Math.sin(t / 12 * Math.PI) * 7 : t >= 14 && t < 20 ? Math.sin((t - 14) / 6 * Math.PI) * 2 : 0;
    const d = -Math.round(hop);
    const sq = t === 12 || t === 13 || t === 35 ? 1 : 0;
    // 床の影
    ell(84, 148, 60 - hop * 1.5, 6, "8a90b4");
    ell(84, 147, 46 - hop * 1.5, 4, "606688");
    layer("back", () => plate(93, 78, 53, blue, 12), 0, Math.round(d * 0.5) + sq);
    layer("front", () => {
      plate(66, 86, 54, red, 15);
      // 中央の銀リング
      part(() => { ell(66, 86, 23, 25.5, chrome); });
      ell(66, 86, 18, 20, M("707898 9ca4c4 c4cce4 eef2fc", TX.brush));
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; line(66 + Math.cos(a) * 14, 86 + Math.sin(a) * 15.5, 66 + Math.cos(a) * 17, 86 + Math.sin(a) * 19, i % 2 ? "8088a8" : "ffffff"); }
      part(() => ell(66, 86, 11.5, 12.5, chrome));
      ell(66, 86, 7, 8, "101018");
      ell(68, 85, 5, 6.5, M("101018 1c1c28 2c2c3c 40405a", TX.plain));
      curve([[55, 75], [62, 71], [72, 73]], "ffffff", 2);
      for (const [x, y] of [[66, 66], [66, 106], [48, 86], [84, 86]]) { ell(x, y, 1.8, 1.8, dark); px(x - 1, y - 1, "ffffff"); }
      // 重量帯（文字なしの色帯）
      for (const [a0, a1] of [[-2.0, -1.14], [1.14, 2.0]]) {
        for (let j = 0; j <= 46; j++) {
          const a = a0 + (a1 - a0) * j / 46;
          for (let r = 36; r < 41; r++) px(66 + Math.cos(a) * r * 0.9, 86 + Math.sin(a) * r, r < 38 ? "ffffff" : "d8d0dc");
        }
      }
      for (const a of [-0.22, 0, 0.22]) line(66 + Math.cos(a) * 31, 86 + Math.sin(a) * 34, 66 + Math.cos(a) * 36, 86 + Math.sin(a) * 40, "ff8468", 3);
      for (const a of [2.92, 3.14, 3.36]) line(66 + Math.cos(a) * 31, 86 + Math.sin(a) * 34, 66 + Math.cos(a) * 36, 86 + Math.sin(a) * 40, "ff8468", 3);
    }, 2, d + sq);
    // 銀リングを走る光
    const g = -30 + ((t + 22) % LOOP) * 4.5;
    if (g < 44) {
      const cy = 86 + d + sq;
      for (let y = -26; y <= 26; y++) for (let i = 0; i < 6; i++) {
        const x = Math.round(g - 8 - y * 0.55) + i;
        if ((x / 22.5) ** 2 + (y / 25) ** 2 > 1 || (x / 7.5) ** 2 + (y / 8.5) ** 2 < 1) continue;
        const p = (cy + y) * N + 68 + x;
        fb[p] = mix(fb[p], "ffffff", i > 1 && i < 4 ? 0.9 : 0.5);
      }
    }
    twinkle(t, LOOP, 16, 54, 70 + d, 11, "d8ecff");
    twinkle(t, LOOP, 24, 83, 100 + d, 6, "fff0b0");
    // 着地の衝撃
    if (t >= 12 && t < 18) {
      const s = t - 12;
      for (const side of [-1, 1]) {
        const x = 82 + side * (52 + s * 2);
        blob(x, 142 - s, 3.5 - s * 0.5, "e8ecfc", "8a90b4");
        line(x + side * 2, 136 - s * 2, x + side * 6, 132 - s * 2, "8a90b4", 2);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return weightlifting_bumper_plate_hi;
},
function(){
const greek_tsarouchia_shoes_hi = (() => {
  // 大きな黒ポンポンが付く赤い革靴　12fps・24コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 24;
  const red = M("3c040c 66081a 94101e c02022 e43c2c ff7050 ffa884", TX.leather, 1);
  const sole = M("1c0c08 321810 4c281a 6c3c24 905834", TX.wood);
  const lining = M("2c100c 4c201408 6c3420 8c4c2c", TX.leather);
  const wool = M("040308 0c0a12 1a1622 2c2838 464058 68607c", TX.plain);
  const brass = M("6c3c04 a86c0c e0a41c ffd040 fff0a0", TX.plain, 1.4);

  function shoe() {
    // 靴底
    part(() => poly(spline([[30, 68], [56, 72], [84, 72], [104, 64], [112, 56], [116, 62], [108, 76], [90, 84], [52, 86], [32, 82], [30, 68]], 6), sole, 2, 0.66));
    // 甲革
    part(() => {
      poly(spline([[31, 46], [44, 42], [52, 52], [66, 54], [82, 48], [96, 46], [108, 38], [114, 30], [120, 34], [118, 48], [110, 66], [90, 76], [58, 78], [34, 75], [28, 60], [31, 46]], 6), red, 4, 0.7);
    });
    // 履き口
    part(() => { poly(spline([[32, 47], [44, 43], [51, 52], [62, 55], [60, 59], [46, 60], [35, 56], [32, 47]], 5), lining, 1, 0.55); });
    curve([[31, 46], [40, 43], [47, 46], [52, 53], [64, 55], [76, 51]], "ffd040", 2);
    // 甲の切り替えと飾り鋲
    curve([[66, 55], [72, 64], [86, 68], [100, 62], [108, 52]], "66081a", 2);
    curve([[66, 57], [72, 66], [86, 70], [101, 64]], "ff7050", 1);
    curve([[34, 66], [52, 68], [66, 72]], "66081a", 1);
    for (let i = 0; i < 12; i++) {
      const x = 34 + i * 6.4, y = 74 + Math.sin(i / 11 * Math.PI) * 3 - (i > 8 ? (i - 8) * 3.4 : 0);
      ell(x, y, 1.7, 1.7, brass);
    }
    // 刺し子の縫い目
    for (let i = 0; i < 9; i++) { const x = 38 + i * 4; rect(x, 62 + Math.round(i * 0.4), 2, 1, "ffd8b0"); }
    curve([[88, 52], [98, 50], [108, 42], [114, 34]], "ffa884", 2);
    for (const [x, y] of [[76, 60], [82, 62], [88, 61]]) { line(x, y - 2, x, y + 2, "ffd040"); line(x - 2, y, x + 2, y, "ffd040"); px(x, y, "fff0a0"); }
    // かかと
    part(() => box(32, 80, 20, 8, 2, sole, 2, 0.6));
    for (let x = 36; x < 50; x += 5) rect(x, 85, 2, 2, "c8d0e4");
  }

  function pompon(cx, cy, r, sx, sy, seed) {
    const rx = r * sx, ry = r * sy;
    part(() => {
      ell(cx, cy, rx - 2, ry - 2, wool);
      // 放射状の毛束
      for (let i = 0; i < 54; i++) {
        const a = i / 54 * TAU, l = 1.04 + hash(i, seed) * 0.2;
        cap(cx + Math.cos(a) * rx * 0.72, cy + Math.sin(a) * ry * 0.72, cx + Math.cos(a) * rx * l, cy + Math.sin(a) * ry * l, 1.8, 0.4, wool);
      }
    });
    for (let i = 0; i < 90; i++) {
      const a = i * 2.39996, q = Math.sqrt((i + 0.5) / 90) * 0.9;
      const x = cx + Math.cos(a) * q * rx, y = cy + Math.sin(a) * q * ry;
      const lit = -Math.cos(a) * q * 0.55 - Math.sin(a) * q * 0.75;
      const c = lit > 0.35 ? (i % 3 ? "68607c" : "9a92ae") : lit > -0.1 ? "464058" : "1a1622";
      line(x, y, x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, c);
    }
    rect(cx - rx * 0.45, cy - ry * 0.55, 3, 2, "c4bcd8");
  }

  function scene(t, k) {
    const hopA = Math.max(0, Math.sin(k * TAU)), hopB = Math.max(0, -Math.sin(k * TAU));
    const yA = -Math.round(hopA * 10), yB = -Math.round(hopB * 10);
    // 影
    ell(68, 123 - 4, 38 - hopA * 8, 4, "a8aecb");
    ell(92, 146, 46 - hopB * 9, 5, "8a90b4");
    const wob = (p, h) => {
      const s = Math.sin(p * TAU * 2);
      return { sx: 1 + s * 0.08, sy: 1 - s * 0.08, dx: Math.sin(p * TAU - 1.2) * 2.4, dy: h * -2 + Math.sin(p * TAU * 2 - 1) * 1.6 };
    };
    layer("shoeFar", shoe, -10, 30 + yA);
    const a = wob(k, hopA);
    pompon(103 + a.dx, 56 + yA + a.dy, 15, a.sx, a.sy, 3);
    layer("shoeNear", shoe, 22, 57 + yB);
    const b = wob((k + 0.5) % 1, hopB);
    pompon(132 + b.dx, 85 + yB + b.dy, 18, b.sx, b.sy, 9);
    // 着地の土ぼこりと動きの線
    for (const [p, x, y] of [[t, 36, 117], [(t + 12) % 24, 62, 144]]) {
      if (p >= 12 && p < 17) {
        const s = p - 12;
        blob(x - s * 3, y - s, 3 - s * 0.5, "eceef8", "8a90b4");
        blob(x - 7 - s * 3, y + 1, 2 - s * 0.4, "eceef8", "8a90b4");
      }
    }
    if (hopA > 0.6) for (let i = 0; i < 3; i++) line(26 + i * 9, 118 + yA * 0.5, 26 + i * 9, 122, "9aa4cc", 2);
    twinkle(t, LOOP, 2, 52, 58 + yA, 6, "ffd8c0");
    twinkle(t, LOOP, 14, 78, 118 + yB, 7, "ffd8c0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return greek_tsarouchia_shoes_hi;
},
function(){
const indian_nimbu_pani_mint_hi = (() => {
  // ライムと香辛料が香る涼やかレモン水　12fps・36コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 36;
  const liquid = M("5c8c2c 7cac38 a0c848 c4e064 e0f08c f2f8b8 fcffe0", TX.soft);
  const glass = M("6894b0 90b8cc b8d8e4 dcf0f4 ffffff", TX.plain);
  const lime = M("2c6414 468c1c 68b428 98d83c c8f46c", TX.speck, 0.8);
  const mint = M("0c3c20 14582c 1c7c38 30a448 58c858 9ce880", TX.soft);
  const ice = M("78b0b0 a0d0c8 c4e8dc e4f8ec ffffff", TX.plain);

  const TOP = 42, BOT = 138, CX = 76;
  const half = y => 39 - (y - TOP) / (BOT - TOP) * 9;

  function limeSlice(x, y, r, a) {
    part(() => {
      ell(x, y, r, r, lime);
      ell(x, y, r - 2.5, r - 2.5, "f0fcc0");
      ell(x, y, r - 4, r - 4, M("8cc430 b4e048 dcf478 f4ffac", TX.speck));
      for (let i = 0; i < 8; i++) { const q = a + i / 8 * TAU; line(x, y, x + Math.cos(q) * (r - 3), y + Math.sin(q) * (r - 3), "f4ffd4", 1); }
      ell(x, y, 2, 2, "f4ffd4");
    });
  }
  function mintLeaf(x, y, len, a) {
    const at = (u, v) => rot([[x + u * len, y + v * len]], x, y, a)[0];
    part(() => poly([[0, 0], [0.2, -0.24], [0.36, -0.2], [0.48, -0.34], [0.66, -0.24], [0.78, -0.24], [1.05, 0], [0.78, 0.24], [0.66, 0.24], [0.48, 0.34], [0.36, 0.2], [0.2, 0.24]].map(p => at(p[0], p[1])), mint, 2, 0.68));
    const e = at(0.9, 0);
    line(x, y, e[0], e[1], "9ce880");
    for (const u of [0.3, 0.52]) for (const s of [-1, 1]) { const p = at(u, 0), q = at(u + 0.18, s * 0.18); line(p[0], p[1], q[0], q[1], "58c858"); }
  }
  function cube(x, y, s, a) {
    const p = rot([[x - s, y - s], [x + s, y - s], [x + s, y + s], [x - s, y + s]], x, y, a);
    part(() => {
      poly(p, ice, 3, 0.66);
      const q = rot([[x - s + 4, y - s + 4], [x + s - 5, y - s + 4], [x - s + 4, y + s - 6]], x, y, a);
      line(q[0][0], q[0][1], q[1][0], q[1][1], "ffffff", 2);
      line(q[0][0], q[0][1], q[2][0], q[2][1], "ffffff", 2);
      px(x + 3, y + 4, "ffffff"); px(x + 5, y + 1, "e4f8ec");
    }, { shadow: false });
  }

  function scene(t, k) {
    layer("straw", () => {
      part(() => { cap(108, 14, 88, 80, 3.6, 3.6, M("8c1830 c83048 f45c68 ffa0a4", TX.soft, 1)); });
      for (let i = 0; i < 8; i++) { const x = 106 - i * 2.4, y = 20 + i * 8; line(x - 3, y - 2, x + 3, y + 1, "ffffff", 2); }
    });
    layer("drink", () => {
      part(() => shape(CX - 40, TOP, CX + 40, BOT + 8, (x, y) => y >= TOP && Math.abs(x - CX) <= half(y) && (y <= BOT || ((x - CX) / half(BOT)) ** 2 + ((y - BOT) / 8) ** 2 <= 1), glass, 1, 0.6));
      area(CX - 40, 54, CX + 40, BOT + 6, liquid, (x, y) => {
        const w = half(y) - 3, u = (x - CX) / w;
        if (Math.abs(u) > 1 || (y > BOT - 2 && u * u + ((y - BOT + 2) / 7) ** 2 > 1)) return null;
        return 0.74 - (y - 54) / 270 - u * 0.12 - (Math.abs(u) > 0.84 ? 0.22 : 0);
      });
      ell(CX, 56, half(56) - 3, 7, M("b4d858 d4ec78 ecf8a4 fbffd8", TX.soft));
    });
    // 浮かぶ氷とライム片
    const bob = i => Math.round(Math.sin(k * TAU * 2 + i * 2.1) * 2.6);
    limeSlice(58, 100 + bob(3), 15, 0.3 + Math.sin(k * TAU) * 0.15);
    cube(88, 74 + bob(0), 12, 0.28 + Math.sin(k * TAU) * 0.08);
    cube(61, 70 + bob(1), 11, -0.35 - Math.sin(k * TAU + 1) * 0.08);
    cube(84, 110 + bob(2), 11, 0.6);
    mintLeaf(70, 92 + bob(4), 22, -0.5);
    mintLeaf(72, 94 + bob(4), 18, 0.75);
    mintLeaf(94, 96 + bob(5), 17, 2.5);
    mintLeaf(66, 122 + bob(1), 14, -0.15);
    for (let i = 0; i < 9; i++) {
      const p = (k + i / 9) % 1;
      const x = CX - 24 + (i * 17) % 48 + Math.sin(p * TAU * 2 + i) * 2, y = 130 - p * 68;
      dotL(x, y, "ffffff"); dotL(x + 1, y, "ffffff"); dotL(x, y + 1, "e8f8a0"); if (i % 3 === 0) { dotL(x + 1, y + 1, "ffffff"); dotL(x, y - 1, "7cac38"); }
    }
    // 切子模様とガラスの縁
    layer("cuts", () => {
      const y0 = 104;
      for (let i = -3; i <= 3; i++) {
        const u = Math.sin(i * 0.46);
        const x = CX + u * half(y0) * 0.95, w = Math.max(3, Math.cos(i * 0.46) * 7);
        for (const [dy, h] of [[0, 14], [20, 9]]) {
          const top = [x, y0 + dy - h + 6], bt = [x, y0 + dy + h + 6], l = [x - w, y0 + dy + 6], r = [x + w, y0 + dy + 6];
          line(top[0], top[1], l[0], l[1], "f4ffff"); line(top[0], top[1], r[0], r[1], "a8d8c0");
          line(l[0], l[1], bt[0], bt[1], "6c9c50"); line(r[0], r[1], bt[0], bt[1], "f4ffff");
          line(x - w * 0.5, y0 + dy + 6, x + w * 0.5, y0 + dy + 6, "e8fce0");
        }
      }
      for (const y of [93, 139]) curve([[CX - half(y) + 1, y - 4], [CX - 18, y], [CX, y + 1], [CX + 18, y], [CX + half(y) - 1, y - 4]], "e4f8fc", 2);
      line(CX - 33, 50, CX - 27, 128, "ffffff", 3); line(CX - 27, 52, CX - 23, 88, "ffffff", 1);
      line(CX + 32, 54, CX + 27, 124, "dcf0f4", 2);
      // 縁（楕円の輪）
      for (let i = 0; i < 260; i++) {
        const a = i / 260 * TAU, x = CX + Math.cos(a) * 39, y = TOP + Math.sin(a) * 8;
        rect(x, y, 2, 2, Math.sin(a) > 0 ? "ffffff" : "90b8cc");
      }
      part(() => { ell(CX, BOT + 10, 30, 5, glass); });
    });
    // 縁に掛けたライムと天のミント
    layer("garnish", () => {
      limeSlice(38, 44, 19, 0.2);
      part(() => poly([[34, 40], [43, 42], [42, 64], [37, 64]], glass, 1, 0.8), { line: false, shadow: false });
    });
    layer("mintTop", () => {
      mintLeaf(80, 54, 23, -2.5);
      mintLeaf(80, 54, 26, -1.75);
      mintLeaf(80, 54, 20, -0.55);
    }, 0, bob(0) > 0 ? 1 : 0);
    // 外側の水滴
    const drops = [[52, 66, 0], [99, 72, 7], [49, 118, 15], [103, 100, 21], [56, 84, 28], [94, 128, 11], [72, 132, 32]];
    for (const [x, y, at] of drops) {
      const slide = at % 2 ? ((t + at) % LOOP) / LOOP * 8 : 0;
      blob(x, y + slide, 2, "e8fcff", "5c94a4"); dotL(x - 1, y + slide - 1, "ffffff"); dotL(x + 1, y + slide + 1, "90c8d8");
      twinkle(t, LOOP, at, x, y + slide, 6, "d8ffff");
    }
    // 弾ける涼しさ
    for (let i = 0; i < 4; i++) {
      const p = (k * 2 + i / 4) % 1;
      const x = [130, 140, 122, 136][i], y = [66, 104, 130, 40][i] - p * 10;
      const r = Math.sin(p * Math.PI) * 4;
      if (r > 1) { line(x - r, y, x + r, y, "58c0e0"); line(x, y - r, x, y + r, "58c0e0"); dotL(x, y, "ffffff"); }
    }
    limeSlice(128, 134, 14, -0.4);
    part(() => ell(147, 140, 5, 4, lime));
    mintLeaf(24, 138, 18, -0.3);
    mintLeaf(26, 140, 15, 0.45);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return indian_nimbu_pani_mint_hi;
},
function(){
const paper_shadow_dragon_toy_hi = (() => {
  // 棒を動かすと口が開く影絵の竜おもちゃ　12fps・24コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 24;
  const paper = M("48040c 700a12 9c1418 c42820 e44830 f87448", TX.speck);
  const gold = M("6c3c04 a0660a d49414 f8c428 ffe460 fff8bc", TX.speck, 1.2);
  const bamboo = M("5c4010 8c6820 b89038 dcb85c f4dc90", TX.grainV);

  // 和紙を切り抜いた透かし模様
  function fret(x, y, r, c) {
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.78;
      line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a + Math.PI / 2) * r, y + Math.sin(a + Math.PI / 2) * r, c, 1);
    }
    rect(x, y, 2, 2, c);
  }
  function pin(x, y) {
    part(() => ell(x, y, 3.6, 3.6, gold), { shadow: false });
    px(x, y, "6c3c04"); px(x - 1, y - 1, "ffffff");
  }

  function wing(x, y, a, m, dim) {
    const P = p => rot(p.map(q => [x + q[0], y + q[1]]), x, y, a);
    part(() => {
      poly(P([[0, 0], [6, -30], [18, -52], [40, -56], [34, -44], [50, -40], [38, -30], [50, -20], [34, -18], [40, -6], [22, -10], [12, 4]]), m, 2, dim ? 0.45 : 0.7);
    });
    for (const tip of [[40, -56], [50, -40], [50, -20], [40, -6]]) {
      const p = P([[3, -2], [13, -30], tip]);
      curve([p[0], p[1], p[2]], dim ? "a0660a" : "f8c428", 2);
    }
    const edge = P([[0, 0], [6, -30], [18, -52], [40, -56]]);
    curve(edge, dim ? "d49414" : "ffe460", 3);
    for (const h of [[20, -40], [30, -28], [24, -19], [28, -48], [40, -36]]) {
      const p = P([h])[0];
      fret(p[0], p[1], 3.6, dim ? "a0660a" : "ffe460");
    }
  }

  function scene(t, k) {
    const flap = Math.sin(k * TAU * 2);
    const open = 0.5 - 0.5 * Math.cos(k * TAU * 2);
    const bob = Math.round(-flap * 2.5);
    const Y = v => v + bob;
    // 同じ角度の翼と胴は描き直さずに使い回す
    const q = Math.round(flap * 100);
    layer("wingFar" + q, () => wing(80, Y(78), -0.3 - flap * 0.3, M("2c0410 480812 681018 8c1c1c", TX.speck), true), 0, 0, { line: false, shadow: false });
    // 尾
    const tw = Math.sin(k * TAU * 2 - 1) * 6;
    part(() => tube([[94, Y(98)], [116, Y(108)], [129, Y(98) + tw * 0.5], [129, Y(82) + tw], [140, Y(74) + tw]], 9, 3, paper));
    part(() => poly([[136, Y(76) + tw], [140, Y(62) + tw], [146, Y(70) + tw], [148, Y(80) + tw], [141, Y(82) + tw]], gold, 2, 0.74));
    for (const [x, y, f] of [[107, 100, 0.1], [119, 102, 0.3], [128, 92, 0.6], [130, 80, 0.9]]) fret(x, y + bob + Math.round(tw * f), 3.4, "ffe460");
    // 胴体
    layer("body" + bob, () => {
      poly(spline([[62, Y(72)], [72, Y(68)], [86, Y(76)], [100, Y(86)], [104, Y(100)], [94, Y(110)], [74, Y(110)], [62, Y(98)], [58, Y(84)], [62, Y(72)]], 6), paper, 3, 0.68);
    });
    // 金の蛇腹腹と透かし
    part(() => poly(spline([[60, Y(80)], [68, Y(86)], [76, Y(98)], [88, Y(106)], [80, Y(110)], [68, Y(104)], [60, Y(92)], [60, Y(80)]], 5), gold, 1, 0.7), { shadow: false });
    for (let i = 0; i < 5; i++) line(61 + i * 3, Y(88 + i * 4), 69 + i * 4, Y(84 + i * 5), "a0660a", 1);
    for (const [x, y] of [[82, 86], [93, 94], [84, 99]]) { fret(x, Y(y), 5, "f8c428"); ell(x + 0.5, Y(y) + 0.5, 1.8, 1.8, "48040c"); }
    // 背びれ
    for (const [x, y, a] of [[84, 70, -0.5], [97, 79, 0], [106, 90, 0.5]]) {
      part(() => poly(rot([[x - 6, Y(y + 5)], [x + 3, Y(y - 8)], [x + 6, Y(y + 5)]], x, Y(y), a), gold, 2, 0.72));
    }
    // 脚
    const leg = Math.sin(k * TAU * 2 + 1) * 0.22;
    for (const [x, y, s] of [[66, 104, 1], [96, 106, -1]]) {
      const knee = rot([[x, Y(y + 14)]], x, Y(y), leg * s)[0];
      const foot = rot([[knee[0] - 5, knee[1] + 12]], knee[0], knee[1], -leg * s)[0];
      part(() => cap(x, Y(y), knee[0], knee[1], 6.5, 4.5, paper));
      part(() => { cap(knee[0], knee[1], foot[0], foot[1], 4.5, 3.5, paper); for (let i = -1; i <= 1; i++) cap(foot[0], foot[1], foot[0] - 7, foot[1] + 3 + i * 3, 2.2, 0.6, gold); });
      pin(x, Y(y)); pin(knee[0], knee[1]);
    }
    // 首
    part(() => tube([[68, Y(80)], [58, Y(66)], [60, Y(52)], [52, Y(46)]], 9, 7, paper));
    for (const [x, y] of [[61, 68], [60, 57]]) fret(x, Y(y), 3.6, "ffe460");
    curve([[55, Y(70)], [52, Y(60)], [52, Y(52)]], "f8c428", 2);
    // 頭部
    const hx = 50, hy = Y(42);
    const jaw = open * 0.55;
    part(() => {
      const low = rot([[hx + 4, hy + 4], [hx - 24, hy + 5], [hx - 32, hy + 3], [hx - 30, hy + 9], [hx - 16, hy + 14], [hx + 2, hy + 15], [hx + 10, hy + 8]], hx + 4, hy + 6, -jaw);
      poly(low, paper, 2, 0.56);
    });
    if (open > 0.15) {
      const m = rot([[hx - 27, hy + 6]], hx + 4, hy + 6, -jaw)[0];
      poly([[hx + 3, hy + 6], [hx - 26, hy + 5], [m[0], m[1]]], M("2c0008 5c0814 8c1c24", TX.plain), 0, 0.5);
      curve([[hx, hy + 8], [hx - 12, hy + 9 + open * 5], [(m[0] + hx) / 2 - 8, m[1] - 1]], "f86c80", 3);
    }
    for (let i = 0; i < 4; i++) {
      const a = [hx - 27 + i * 7, hy + 4];
      poly([[a[0], a[1]], [a[0] + 4, a[1]], [a[0] + 2, a[1] + 5]], "fff8e8", 0);
      const b = rot([[hx - 27 + i * 7, hy + 6]], hx + 4, hy + 6, -jaw)[0];
      poly([[b[0], b[1]], [b[0] + 4, b[1]], [b[0] + 2, b[1] - 4]], "fff8e8", 0);
    }
    part(() => { curve([[hx + 8, hy - 8], [hx + 20, hy - 20], [hx + 32, hy - 20]], "d49414", 5); curve([[hx + 1, hy - 11], [hx + 8, hy - 24], [hx + 18, hy - 29]], "f8c428", 4); });
    part(() => {
      poly(spline([[hx - 32, hy - 2], [hx - 28, hy - 8], [hx - 16, hy - 8], [hx - 6, hy - 15], [hx + 8, hy - 14], [hx + 16, hy - 4], [hx + 12, hy + 7], [hx - 4, hy + 6], [hx - 30, hy + 5], [hx - 32, hy - 2]], 6), paper, 3, 0.74);
    });
    part(() => { for (const [x, y] of [[14, -4], [16, 3], [11, 10]]) poly([[hx + x - 4, hy + y - 4], [hx + x + 11, hy + y], [hx + x - 4, hy + y + 4]], gold, 1, 0.66); });
    curve([[hx - 30, hy + 3], [hx - 16, hy + 2], [hx, hy + 3]], "f8c428", 2);
    curve([[hx - 26, hy - 6], [hx - 18, hy - 5], [hx - 10, hy - 10]], "f87448", 2);
    ell(hx - 27, hy - 4, 2, 1.6, "48040c");
    part(() => ell(hx - 1, hy - 5, 6, 5.5, gold), { shadow: false });
    ell(hx - 2, hy - 5, 3, 3.6, "1c0408"); rect(hx - 4, hy - 7, 2, 2, "ffffff");
    curve([[hx - 8, hy - 11], [hx - 1, hy - 14], [hx + 7, hy - 11]], "ffe460", 3);
    curve([[hx - 28, hy - 2], [hx - 36, hy + 8 + flap * 2], [hx - 30, hy + 18], [hx - 34, hy + 26 + flap * 3]], "f8c428", 2);
    pin(hx + 8, hy + 6);
    // 手前の翼
    layer("wingNear" + q, () => wing(86, Y(80), -0.02 - flap * 0.34, paper, false), 0, 0, { line: false });
    pin(88, Y(80));
    // 操り棒（二本の細い竹）
    const rods = [[60, Y(96), 40 + Math.round(flap * 4), 150], [106, Y(68) - Math.round(flap * 8), 122 - Math.round(flap * 6), 150]];
    line(88, Y(80), rods[1][0], rods[1][1], "8c6820", 1);
    for (const [x0, y0, x1, y1] of rods) {
      part(() => cap(x0, y0, x1, y1, 1.8, 2.6, bamboo));
      for (const f of [0.4, 0.75]) { const x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f; line(x - 3, y, x + 3, y, "5c4010", 2); }
      pin(x0, y0);
    }
    line(hx - 8, hy + 12 + open * 6, rods[0][2] - 2, 130, "8c6820", 1);
    twinkle(t, LOOP, 2, 134, Y(40), 6);
    twinkle(t, LOOP, 14, 20, Y(84), 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return paper_shadow_dragon_toy_hi;
}
]);
