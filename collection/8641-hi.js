window.pixelBatch("8641-hi",[
function(){
const gui_dungeon_key_ring_hi = (() => {
  // 集めた色違い鍵を束ねる鉄の鍵束スロットUI　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function lambert(nx, ny, nz) { return (-0.5 * nx - 0.56 * ny + 0.66 * nz + 0.4) / 1.42; }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.7 && ny > 0.3 && nx > 0) t += 0.1;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1), flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), w = r0 + (r1 - r0) * s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.68 && ny > 0.3) t += 0.09;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  function poly(p, m, bias, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, k = grad === undefined ? 0.5 : grad;
    const x0 = Math.max(1, Math.floor(a)), x1 = Math.min(S - 2, Math.ceil(c)), y0 = Math.max(1, Math.floor(b)), y1 = Math.min(S - 2, Math.ceil(d));
    const cuts = [];
    for (let y = y0; y <= y1; y++) {
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y)) cuts.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      cuts.sort((u, v) => u - v);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.max(x0, Math.ceil(cuts[i])), e = Math.min(x1, Math.floor(cuts[i + 1])); x <= e; x++) mask[y * S + x] = 1;
    }
    scan(x0, y0, x1, y1, (x, y) => {
      const i = y * S + x;
      if (!mask[i]) return 0;
      if (flat) return flat;
      let t = 0.55 + (bias || 0) + k * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!mask[i - S - 1]) t += 0.22;
      else if (!mask[i + 2 * S + 2]) t -= 0.18;
      return tone(m, t, x, y);
    });
    for (let y = y0; y <= y1; y++) mask.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  // 太さが変化する立体の管
  // 楕円の帯（a0..a1の範囲）
  function ring(cx, cy, rx, ry, th, m, rot, a0, a1) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + th, flat = typeof m === "string" ? hex(m) : 0;
    let bx0 = cx - R, by0 = cy - R, bx1 = cx + R, by1 = cy + R;
    if (a0 !== undefined) {
      bx0 = by0 = S; bx1 = by1 = 0;
      for (let i = 0; i <= 8; i++) {
        const t = a0 + (a1 - a0) * i / 8, p = Math.cos(t) * rx, q = Math.sin(t) * ry, x = cx + p * ca - q * sa, y = cy + p * sa + q * ca;
        bx0 = Math.min(bx0, x - th - 2); bx1 = Math.max(bx1, x + th + 2); by0 = Math.min(by0, y - th - 2); by1 = Math.max(by1, y + th + 2);
      }
    }
    scan(bx0, by0, bx1, by1, (x, y) => {
      const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
      const q = Math.sqrt(u * u / (rx * rx) + v * v / (ry * ry));
      if (q < 0.05) return 0;
      const len = Math.sqrt(u * u + v * v), d = (len - len / q) / (th / 2);
      if (d < -1 || d > 1) return 0;
      if (a0 !== undefined) {
        let an = Math.atan2(v / ry, u / rx);
        an = ((an - a0) % TAU + TAU) % TAU;
        if (an > a1 - a0) return 0;
      }
      if (flat) return flat;
      const nx = (x - cx) / (len || 1) * d, ny = (y - cy) / (len || 1) * d;
      let t = lambert(nx, ny, Math.sqrt(1 - d * d));
      if (m.spec) t += Math.pow(Math.max(0, Math.cos(Math.atan2(v, u) - 4)), 12) * 0.3 * m.spec;
      return tone(m, t, x, y);
    });
  }
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const FRAME = M("#241c2c #3c3248 #5c5068 #84789a #b0a6c4 #dcd4ec", "stone", 0.6);
  const PIT = M("#0a0c1c #141830 #1e2444 #2a325a", "stone");
  const TRIM = M("#4e2c06 #86540c #bc8418 #e8b834 #ffe070 #fff8c0", "brush", 1);
  const IRON = M("#141218 #2c2a36 #4a4858 #726e84 #a29eb4 #d8d4e4", "speck", 1);
  const KEYS = [
    M("#3c0410 #760a1c #b41828 #e43c3c #ff7c68 #ffc0ac", "speck", 1),
    M("#0a1458 #142c90 #1e4cc4 #3478ec #6cacff #c0e0ff", "speck", 1),
    M("#5a3000 #965c04 #d0940c #f8c420 #ffe660 #fffcc0", "speck", 1)
  ];
  const oct = (x0, y0, x1, y1, c) => [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]];
  function slot() {
    part(() => poly(oct(11, 11, 153, 153, 12), FRAME, 0.02, 0.6), "#0c0814");
    part(() => poly(oct(17, 17, 147, 147, 10), TRIM, 0.04, 0.7), "#1c0e04");
    part(() => poly(oct(22, 22, 142, 142, 8), PIT, 0.1, -0.5), "#140a04");
    // 奥の石積み
    for (let y = 34; y < 140; y += 18) {
      line(24, y, 140, y, "#0c0e22");
      for (let x = 34 + ((y / 18 | 0) % 2) * 14; x < 138; x += 30) line(x, y, x, Math.min(140, y + 17), "#0c0e22");
      line(25, y + 1, 139, y + 1, "#232a50");
    }
    // 四隅の鋲
    for (const [x, y] of [[20, 20], [144, 20], [20, 144], [144, 144]]) {
      part(() => ell(x, y, 6.6, 6.6, IRON), "#0c0814");
      line(x - 3, y + 3, x + 3, y - 3, "#1c1a26", 1);
    }
    // 掛け釘
    part(() => cap(82, 23, 82, 34, 4.4, 4.4, IRON), "#05040a");
  }
  function ringIron(sw) {
    const x = 82 + sw, y = 54;
    part(() => ring(x, y, 27, 25, 9, IRON), "#05040a");
    ring(x, y, 29, 27, 1.4, "#d8d4e4", 0, 3.3, 4.6);
    for (const t of [0.5, 2.6, 5.4]) ell(x + Math.cos(t) * 27, y + Math.sin(t) * 25, 1.4, 1.4, "#1c1a26");
    part(() => ell(82, 31, 6, 5, IRON), "#05040a");
  }
  function key(ax, ay, th, m, kind, len) {
    const c = Math.cos(th), s = Math.sin(th);
    const P = (u, v) => [ax + v * c + u * s, ay + u * c - v * s];
    // 持ち手（輪をまたぐ）
    part(() => {
      if (kind === 0) for (const [u, v] of [[7, 0], [16, -7], [16, 7]]) ring(...P(u, v), 5.8, 5.8, 5, m);
      else if (kind === 1) ring(...P(13, 0), 11, 11, 6, m);
      else { poly([P(1, 0), P(13, -12), P(25, 0), P(13, 12)], m, 0.04, 0.7); }
      cap(...P(20, 0), ...P(len, 0), 4.2, 4, m);
      cap(...P(26, -6), ...P(26, 6), 2.6, 2.6, m);
      cap(...P(31, -5), ...P(31, 5), 2, 2, m);
      // 鍵の歯
      const teeth = [
        [[len - 17, 0], [len - 17, 12], [len - 11, 12], [len - 11, 6], [len - 8, 6], [len - 8, 12], [len - 2, 12], [len - 2, 0]],
        [[len - 16, 0], [len - 16, 8], [len - 12, 13], [len - 1, 13], [len - 1, 8], [len - 6, 8], [len - 6, 0]],
        [[len - 19, 0], [len - 19, 13], [len - 14, 13], [len - 14, 7], [len - 10, 7], [len - 10, 10], [len - 7, 10], [len - 7, 13], [len - 1, 13], [len - 1, 0]]
      ][kind];
      poly(teeth.map(p => P(p[0], p[1])), m, -0.04, 0.4);
      ell(...P(len + 2, 0), 3.4, 3.4, m);
    }, "#0c0408");
    line(...P(34, -2), ...P(len - 4, -2), "#ffffff", 1);
    if (kind === 2) { part(() => ell(...P(13, 0), 4.6, 4.6, KEYS[0]), "#4e2c06"); put(...P(11, -2), hex("#ffffff")); }
  }
  // 鍵は傾きを段階ごとに作り置きし、輪の揺れは位置をずらす
  function hang(ax, ay, th, m, kind, len, sw) {
    const q = Math.round(th / 0.03);
    cached("key" + kind + "_" + q, () => key(ax, ay, q * 0.03, m, kind, len), sw, 0);
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("slot", slot);
    const sw = Math.round(Math.sin(a) * 1.2);
    ringIron(sw);
    hang(61, 68, -0.22 + Math.sin(a * 2 - 0.6) * 0.09, KEYS[0], 0, 62, sw);
    hang(103, 68, 0.22 + Math.sin(a * 2 - 2) * 0.09, KEYS[1], 1, 62, sw);
    hang(82, 72, Math.sin(a * 2 + 0.9) * 0.08, KEYS[2], 2, 64, sw);
    // 鍵穴を通る輪の手前側
    part(() => ring(82 + sw, 54, 27, 25, 9, IRON, 0, 0.78, 1.0), "");
    // りんと鳴る印
    for (const [x, y, d, ph] of [[40, 108, -1, 0], [124, 108, 1, 12]]) {
      if ((f + ph) % 24 < 10) {
        line(x, y, x + d * 7, y - 2, "#ffe890", 2); line(x, y + 9, x + d * 7, y + 12, "#ffe890", 2); line(x + d * 2, y - 8, x + d * 6, y - 13, "#ffe890", 2);
      }
    }
    twinkle(f, 48, 2, 75 + sw, 82, 10);
    twinkle(f, 48, 14, 84 + sw, 122, 8);
    twinkle(f, 48, 26, 62, 41, 6, "#e0d8ff");
    twinkle(f, 48, 34, 89 + sw, 96, 8);
    twinkle(f, 48, 42, 128, 26, 5);
    return show();
  };
})();
return gui_dungeon_key_ring_hi;
},
function(){
const veh_amphibious_duck_car_hi = (() => {
  // 水上も陸も走る水色の水陸両用クラシック車　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function lambert(nx, ny, nz) { return (-0.5 * nx - 0.56 * ny + 0.66 * nz + 0.4) / 1.42; }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.7 && ny > 0.3 && nx > 0) t += 0.1;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1), flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), w = r0 + (r1 - r0) * s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.68 && ny > 0.3) t += 0.09;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  function poly(p, m, bias, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, k = grad === undefined ? 0.5 : grad;
    const x0 = Math.max(1, Math.floor(a)), x1 = Math.min(S - 2, Math.ceil(c)), y0 = Math.max(1, Math.floor(b)), y1 = Math.min(S - 2, Math.ceil(d));
    const cuts = [];
    for (let y = y0; y <= y1; y++) {
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y)) cuts.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      cuts.sort((u, v) => u - v);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.max(x0, Math.ceil(cuts[i])), e = Math.min(x1, Math.floor(cuts[i + 1])); x <= e; x++) mask[y * S + x] = 1;
    }
    scan(x0, y0, x1, y1, (x, y) => {
      const i = y * S + x;
      if (!mask[i]) return 0;
      if (flat) return flat;
      let t = 0.55 + (bias || 0) + k * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!mask[i - S - 1]) t += 0.22;
      else if (!mask[i + 2 * S + 2]) t -= 0.18;
      return tone(m, t, x, y);
    });
    for (let y = y0; y <= y1; y++) mask.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : tone(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i > 0 ? i - 1 : 0], b = p[i], d = p[i + 1], e = p[i + 2 < p.length ? i + 2 : i + 1];
      for (let s = 0; s < 10; s++) {
        const t = s / 10, t2 = t * t, t3 = t2 * t;
        const h0 = -0.5 * t3 + t2 - 0.5 * t, h1 = 1.5 * t3 - 2.5 * t2 + 1, h2 = -1.5 * t3 + 2 * t2 + 0.5 * t, h3 = 0.5 * t3 - 0.5 * t2;
        out.push([h0 * a[0] + h1 * b[0] + h2 * d[0] + h3 * e[0], h0 * a[1] + h1 * b[1] + h2 * d[1] + h3 * e[1]]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変化する立体の管
  // 楕円の帯（a0..a1の範囲）
  function ring(cx, cy, rx, ry, th, m, rot, a0, a1) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + th, flat = typeof m === "string" ? hex(m) : 0;
    let bx0 = cx - R, by0 = cy - R, bx1 = cx + R, by1 = cy + R;
    if (a0 !== undefined) {
      bx0 = by0 = S; bx1 = by1 = 0;
      for (let i = 0; i <= 8; i++) {
        const t = a0 + (a1 - a0) * i / 8, p = Math.cos(t) * rx, q = Math.sin(t) * ry, x = cx + p * ca - q * sa, y = cy + p * sa + q * ca;
        bx0 = Math.min(bx0, x - th - 2); bx1 = Math.max(bx1, x + th + 2); by0 = Math.min(by0, y - th - 2); by1 = Math.max(by1, y + th + 2);
      }
    }
    scan(bx0, by0, bx1, by1, (x, y) => {
      const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
      const q = Math.sqrt(u * u / (rx * rx) + v * v / (ry * ry));
      if (q < 0.05) return 0;
      const len = Math.sqrt(u * u + v * v), d = (len - len / q) / (th / 2);
      if (d < -1 || d > 1) return 0;
      if (a0 !== undefined) {
        let an = Math.atan2(v / ry, u / rx);
        an = ((an - a0) % TAU + TAU) % TAU;
        if (an > a1 - a0) return 0;
      }
      if (flat) return flat;
      const nx = (x - cx) / (len || 1) * d, ny = (y - cy) / (len || 1) * d;
      let t = lambert(nx, ny, Math.sqrt(1 - d * d));
      if (m.spec) t += Math.pow(Math.max(0, Math.cos(Math.atan2(v, u) - 4)), 12) * 0.3 * m.spec;
      return tone(m, t, x, y);
    });
  }
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const PAINT = M("#0c3c60 #15648c #2292bc #3cbcdc #74dcf0 #b8f4fc #ecffff", "soft", 1);
  const CHROME = M("#343a54 #5e6886 #929eba #c8d4e4 #ffffff", "brush", 1);
  const TIRE = M("#0c0a12 #1e1a26 #342e3e #504a5c", "speck");
  const WHITE = M("#7c82a0 #b4bacc #e0e4ee #ffffff", "soft", 0.6);
  const SEAT = M("#4c0a10 #84141a #bc2a28 #e44c3c #ff8468", "cloth", 0.5);
  const GLASS = M("#3c6c94 #70a8cc #acd8ec #e4faff", "none");
  const GOLD = M("#6a4406 #ac7810 #e4ac24 #ffde5c #fff8b8", "none", 1);
  const WATER = M("#0c2c74 #1448a0 #2068c8 #3890e4 #68bcf4 #b4e8ff", "none");
  function upper() {
    // 座席と風防
    for (const x of [62, 84]) {
      part(() => { poly([[x, 72], [x + 2, 51], [x + 7, 47], [x + 14, 49], [x + 16, 72]], SEAT, 0.02, 0.6); }, "#240408");
      for (let k = 4; k < 14; k += 4) line(x + k, 52, x + k, 70, "#84141a");
      line(x + 4, 50, x + 12, 50, "#ff9c80");
    }
    part(() => poly([[106, 70], [111, 42], [117, 42], [118, 70]], GLASS, 0.12, 0.5), "#343a54");
    path([[105, 70], [110, 40], [119, 40]], "#c8d4e4", 3);
    line(113, 46, 111, 62, "#ffffff", 2);
    part(() => ring(103, 61, 4, 8, 2.4, TIRE, 0.3), "#05040a");
  }
  function hull() {
    const body = [[18, 72], [40, 68], [104, 68], [122, 70], [140, 75], [148, 86], [150, 96], [141, 108], [128, 118], [40, 120], [22, 112], [14, 94]];
    part(() => poly(spline(body.concat([body[0]])), PAINT, -0.02, 0.8), "#06203c");
    // 船型の腰線
    curve([[16, 93], [50, 97], [90, 98], [126, 95], [149, 90]], "#ffffff", 3);
    curve([[17, 97], [50, 101], [90, 102], [126, 99], [149, 93]], "#c42a30", 2);
    curve([[22, 76], [50, 72], [104, 72], [136, 77], [146, 86]], "#d4fcff", 2);
    curve([[20, 108], [44, 114], [120, 113], [146, 101]], "#0c4468", 1);
    // 扉の筋と把手
    curve([[68, 70], [66, 84], [68, 94]], "#15648c", 1); curve([[100, 70], [102, 84], [100, 94]], "#15648c", 1);
    part(() => cap(73, 82, 80, 82, 2, 2, CHROME), "#141830");
    // 鋲
    for (let x = 26; x < 146; x += 9) { put(x, 107 + (x > 128 ? -(x - 128) * 0.5 : 0), hex("#b8f4fc")); put(x + 1, 108 + (x > 128 ? -(x - 128) * 0.5 : 0), hex("#0c3c60")); }
    // 車輪の覆い
    for (const x of [48, 112]) part(() => ring(x, 118, 21, 21, 7, PAINT, 0, Math.PI, TAU), "#06203c");
    // ボンネット飾りと尾灯
    part(() => { ell(142, 87, 9.6, 9.6, CHROME); }, "#141830");
    part(() => ell(143, 87, 6.6, 6.6, M("#c89c20 #ffe058 #fff8b0 #ffffff", "none", 1)), "#4a3408");
    ell(140, 84, 2, 2, "#ffffff");
    part(() => ell(19, 82, 3.4, 5.4, SEAT), "#240408");
    part(() => { cap(134, 110, 149, 106, 3, 3, CHROME); }, "#141830");
    // 旗の棒
    line(126, 70, 126, 40, "#929eba", 2);
    ell(126, 39, 2.6, 2.6, GOLD);
  }
  function wheel(x, y, th) {
    part(() => ell(x, y, 17.6, 17.6, TIRE), "#030208");
    ring(x, y, 14.6, 14.6, 1.4, "#504a5c");
    part(() => ell(x, y, 11.6, 11.6, WHITE), "#1c1c34");
    for (let i = 0; i < 6; i++) { const t = th + i / 6 * TAU; ell(x + Math.cos(t) * 7.4, y + Math.sin(t) * 7.4, 2, 2, "#5e6886"); }
    part(() => ell(x, y, 3.8, 3.8, CHROME), "#343a54");
  }
  function prop(f) {
    const x = 18, y = 115, a = f / 48 * TAU * 4;
    part(() => cap(18, 115, 32, 108, 3, 3, CHROME), "#141830");
    const blades = [0, 1, 2].map(i => a / 3 + i / 3 * TAU).sort((p, q) => Math.cos(p) - Math.cos(q));
    for (const t of blades) {
      const bx = x + Math.cos(t) * 4, by = y + Math.sin(t) * 13;
      part(() => ell((x + bx) / 2 + Math.cos(t) * 2, (y + by) / 2, 4.6, Math.max(3, Math.abs(Math.sin(t)) * 9), GOLD, 0.35), "#3c2404");
    }
    part(() => ell(x, y, 3.6, 3.6, CHROME), "#141830");
  }
  function water(f) {
    const a = f / 48 * TAU;
    const top = x => 132 + Math.sin(x * 0.17 - a * 2) * 3 + Math.sin(x * 0.07 + a * 2) * 1.4;
    part(() => area(11, 124, 153, 154, WATER, (x, y) => {
      const t = top(x), side = Math.min(x - 12, 152 - x);
      const bottom = 152 - Math.max(0, 16 - side) * 0.7 + Math.sin(x * 0.11 + a * 2) * 1.2;
      if (y < t || y > bottom) return null;
      return 0.64 - (y - t) * 0.028 + Math.sin(x * 0.2 + y * 0.6 - a * 3) * 0.08;
    }), "#06143c");
    for (let x = 13; x < 151; x++) { const t = top(x); put(x, t, hex("#e4faff")); if (Math.sin(x * 0.17 - a * 2) < -0.4) put(x, t + 1, hex("#b4e8ff")); }
    for (let i = 0; i < 9; i++) {
      const x = 20 + ((i * 17 - f * 17 / 24 * 1) % 136 + 136) % 136 * 0.89, y = 139 + (i % 3) * 4;
      curve([[x, y + 1], [x + 4, y - 1], [x + 9, y + 1]], "#68bcf4", 1);
    }
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    const bob = Math.round(Math.sin(a * 2) * 1.6);
    cached("upper", upper, 0, bob);
    // 旗
    const flag = [];
    for (let i = 0; i <= 6; i++) flag.push([126 - i * 3, 43 + bob + Math.sin(a * 3 - i * 0.9) * i * 0.45]);
    for (let i = 6; i >= 0; i--) flag.push([126 - i * 3, 55 + bob - i * 1.6 + Math.sin(a * 3 - i * 0.9) * i * 0.45]);
    cached("hull", hull, 0, bob);
    part(() => poly(flag, SEAT, 0.12, 0.3), "#240408");
    for (const x of [48, 112]) cached("wheel" + x + "_" + f % 8, () => wheel(x, 118, (f % 8) / 8 * TAU / 6), 0, bob);
    cached("water" + f % 24, () => water(f % 24));
    // 弾む水しぶき
    for (let i = 0; i < 10; i++) {
      const p = (f / 24 + hash(i, 1)) % 1;
      const x = 26 - p * (4 + hash(i, 2) * 12) + hash(i, 3) * 10, y = 133 - Math.sin(p * Math.PI) * (5 + hash(i, 4) * 14);
      if (p > 0.92) continue;
      const r = 1.2 + (1 - p) * 1.8 * hash(i, 5) + 0.4;
      part(() => ell(x, y, r, r, M("#68bcf4 #b4e8ff #ffffff", "none")), "#1448a0");
    }
    prop(f);
    twinkle(f, 48, 6, 96, 78 + bob, 7, "#b8f4fc");
    twinkle(f, 48, 22, 145, 83 + bob, 7);
    twinkle(f, 48, 36, 36, 80 + bob, 6, "#b8f4fc");
    return show();
  };
})();
return veh_amphibious_duck_car_hi;
},
function(){
const tool_brass_level_bubble_hi = (() => {
  // 緑の気泡で傾きを確かめる木と真鍮の水平器　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function lambert(nx, ny, nz) { return (-0.5 * nx - 0.56 * ny + 0.66 * nz + 0.4) / 1.42; }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.7 && ny > 0.3 && nx > 0) t += 0.1;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1), flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), w = r0 + (r1 - r0) * s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.68 && ny > 0.3) t += 0.09;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  function poly(p, m, bias, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, k = grad === undefined ? 0.5 : grad;
    const x0 = Math.max(1, Math.floor(a)), x1 = Math.min(S - 2, Math.ceil(c)), y0 = Math.max(1, Math.floor(b)), y1 = Math.min(S - 2, Math.ceil(d));
    const cuts = [];
    for (let y = y0; y <= y1; y++) {
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y)) cuts.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      cuts.sort((u, v) => u - v);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.max(x0, Math.ceil(cuts[i])), e = Math.min(x1, Math.floor(cuts[i + 1])); x <= e; x++) mask[y * S + x] = 1;
    }
    scan(x0, y0, x1, y1, (x, y) => {
      const i = y * S + x;
      if (!mask[i]) return 0;
      if (flat) return flat;
      let t = 0.55 + (bias || 0) + k * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!mask[i - S - 1]) t += 0.22;
      else if (!mask[i + 2 * S + 2]) t -= 0.18;
      return tone(m, t, x, y);
    });
    for (let y = y0; y <= y1; y++) mask.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i > 0 ? i - 1 : 0], b = p[i], d = p[i + 1], e = p[i + 2 < p.length ? i + 2 : i + 1];
      for (let s = 0; s < 10; s++) {
        const t = s / 10, t2 = t * t, t3 = t2 * t;
        const h0 = -0.5 * t3 + t2 - 0.5 * t, h1 = 1.5 * t3 - 2.5 * t2 + 1, h2 = -1.5 * t3 + 2 * t2 + 0.5 * t, h3 = 0.5 * t3 - 0.5 * t2;
        out.push([h0 * a[0] + h1 * b[0] + h2 * d[0] + h3 * e[0], h0 * a[1] + h1 * b[1] + h2 * d[1] + h3 * e[1]]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変化する立体の管
  // 楕円の帯（a0..a1の範囲）
  function ring(cx, cy, rx, ry, th, m, rot, a0, a1) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + th, flat = typeof m === "string" ? hex(m) : 0;
    let bx0 = cx - R, by0 = cy - R, bx1 = cx + R, by1 = cy + R;
    if (a0 !== undefined) {
      bx0 = by0 = S; bx1 = by1 = 0;
      for (let i = 0; i <= 8; i++) {
        const t = a0 + (a1 - a0) * i / 8, p = Math.cos(t) * rx, q = Math.sin(t) * ry, x = cx + p * ca - q * sa, y = cy + p * sa + q * ca;
        bx0 = Math.min(bx0, x - th - 2); bx1 = Math.max(bx1, x + th + 2); by0 = Math.min(by0, y - th - 2); by1 = Math.max(by1, y + th + 2);
      }
    }
    scan(bx0, by0, bx1, by1, (x, y) => {
      const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
      const q = Math.sqrt(u * u / (rx * rx) + v * v / (ry * ry));
      if (q < 0.05) return 0;
      const len = Math.sqrt(u * u + v * v), d = (len - len / q) / (th / 2);
      if (d < -1 || d > 1) return 0;
      if (a0 !== undefined) {
        let an = Math.atan2(v / ry, u / rx);
        an = ((an - a0) % TAU + TAU) % TAU;
        if (an > a1 - a0) return 0;
      }
      if (flat) return flat;
      const nx = (x - cx) / (len || 1) * d, ny = (y - cy) / (len || 1) * d;
      let t = lambert(nx, ny, Math.sqrt(1 - d * d));
      if (m.spec) t += Math.pow(Math.max(0, Math.cos(Math.atan2(v, u) - 4)), 12) * 0.3 * m.spec;
      return tone(m, t, x, y);
    });
  }
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const MAHO = M("#220806 #42100a #6c1e10 #963418 #c05424 #e88840", "wood", 0.7);
  const BRASS = M("#4a2c06 #7c5008 #b07c14 #dcac2c #fadc5c #fffab4", "brush", 1);
  const LIQ = M("#2c5c04 #508c08 #7cbc10 #a8e020 #d0f848 #f0ff98", "soft", 1);
  const AIR = M("#a8d468 #d4f4a0 #f0ffd4 #ffffff", "none", 1);
  const poly4 = (a, b, c, d) => [a, b, c, d];
  function screw(x, y, th) {
    part(() => ell(x, y, 3.8, 3.8, BRASS), "#2c1804");
    line(x - Math.cos(th) * 2.6, y - Math.sin(th) * 2.6, x + Math.cos(th) * 2.6, y + Math.sin(th) * 2.6, "#5c3804");
    put(x - 2, y - 2, hex("#fffce0"));
  }
  function body() {
    // 上面・右側面・正面の三面
    part(() => poly(poly4([9, 68], [23, 49], [153, 49], [138, 68]), MAHO, 0.2, 0.3), "#140404");
    part(() => poly(poly4([138, 68], [153, 49], [153, 102], [138, 122]), MAHO, -0.22, 0.3), "#140404");
    part(() => poly(poly4([9, 68], [138, 68], [138, 122], [9, 122]), MAHO, 0.02, 0.3), "#140404");
    line(9, 69, 137, 69, "#f4a058", 1); line(139, 68, 152, 50, "#c05424", 1);
    curve([[20, 80], [48, 77], [78, 81]], "#42100a", 1); curve([[88, 112], [112, 109], [132, 113]], "#42100a", 1);
    // 真鍮の端板
    for (const x of [9, 122]) {
      part(() => poly([[x, 68], [x + 16, 68], [x + 16, 122], [x, 122]], BRASS, 0, 0.6), "#2c1804");
      screw(x + 8, 77, 0.7); screw(x + 8, 113, 2.1);
    }
    part(() => poly(poly4([9, 68], [23, 49], [39, 49], [24, 68]), BRASS, 0.18, 0.3), "#2c1804");
    part(() => poly(poly4([122, 68], [137, 49], [153, 49], [138, 68]), BRASS, 0.12, 0.3), "#2c1804");
    part(() => poly(poly4([138, 68], [153, 49], [153, 58], [138, 77]), BRASS, -0.12, 0.3), "#2c1804");
    part(() => poly(poly4([138, 113], [153, 93], [153, 102], [138, 122]), BRASS, -0.16, 0.3), "#2c1804");
    // 正面の真鍮窓枠
    part(() => poly([[30, 80], [36, 75], [112, 75], [118, 80], [118, 112], [112, 117], [36, 117], [30, 112]], BRASS, 0.04, 0.7), "#1c0c02");
    path([[34, 81], [38, 78], [110, 78], [114, 81], [114, 111], [110, 114], [38, 114], [34, 111], [34, 81]], "#8c5c0c", 1);
    screw(39, 83, 0.4); screw(109, 83, 1.9); screw(39, 109, 2.5); screw(109, 109, 1.1);
    part(() => poly([[45, 84], [103, 84], [103, 108], [45, 108]], M("#160806 #2c100a #481c10", "none"), 0), "#4a2c06");
    // 上面の小さな丸い水平器
    part(() => ell(82, 58.5, 17, 7.4, BRASS), "#2c1804");
    part(() => ell(82, 58, 11.6, 4.8, LIQ), "#4a2c06");
    // 目盛り
    for (let x = 30; x <= 118; x += 4) line(x, 70, x, (x - 30) % 20 === 0 ? 73 : 71, "#f0b050");
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("body", body);
    // 気泡は左右に揺れて中央へ収まる
    const t = f < 34 ? f / 34 : 1;
    const bx = 74 + (f < 34 ? Math.sin(t * Math.PI * 3) * 15 * (1 - t) : (f > 41 ? Math.sin((f - 41) / 7 * Math.PI / 2) * 0 : 0));
    // ガラス管
    part(() => {
      cap(44, 96, 104, 96, 11.4, 11.4, LIQ);
    }, "#1c3404");
    part(() => cap(bx - 6, 92.5, bx + 6, 92.5, 6, 6, AIR), "#4c8808");
    ell(bx - 5, 90, 2.6, 1.6, "#ffffff");
    // 中央の印
    for (const x of [63, 85]) { line(x, 85, x, 107, "#140c02", 2); put(x - 1, 87, hex("#f0ff98")); }
    line(46, 89, 58, 89, "#f8ffc8", 1); line(92, 89, 102, 89, "#f8ffc8", 1);
    line(48, 104, 100, 104, "#d0f848", 1);
    for (const x of [44, 100]) part(() => poly([[x, 83], [x + 5, 83], [x + 5, 109], [x, 109]], BRASS, 0.06, 0.9), "#2c1804");
    // 丸窓の気泡
    const sx = 82 + (bx - 74) * 0.3;
    ell(sx, 57.5, 4.6, 2.6, "#f0ffd4"); put(sx - 2, 56, hex("#ffffff"));
    ring(82, 58, 6.4, 3.2, 1.2, "#2c5c04");
    // ぴたりと収まった合図
    if (f >= 34 && f < 46) {
      const r = Math.min(8, f - 33);
      for (const d of [-1, 0, 1]) line(74 + d * 16, 47 - (d ? 0 : 4), 74 + d * (16 + r * 0.5), 47 - (d ? 0 : 4) - r, "#c8a010", 2);
      line(57, 133, 91, 133, "#7cbc10", 2); line(70, 137, 78, 137, "#a8e020", 2);
    }
    // 真鍮を走る光
    const gx = f * 7 - 40;
    for (let y = 49; y < 122; y++) for (let k = 0; k < 6; k++) {
      const x = Math.round(gx + (122 - y) * 0.6) + k, c = get(x, y);
      if (c && (c & 255) > 110 && (c >> 8 & 255) > 75 && (c >> 16 & 255) < 140) put(x, y, mix(c, hex("#ffffe8"), k > 1 && k < 4 ? 0.6 : 0.3));
    }
    twinkle(f, 48, 6, 18, 72, 7);
    twinkle(f, 48, 20, 114, 79, 7);
    twinkle(f, 48, 34, bx - 5, 90, 8, "#e0ff80");
    twinkle(f, 48, 42, 145, 54, 6);
    return show();
  };
})();
return tool_brass_level_bubble_hi;
},
function(){
const med_finger_splint_frog_hi = (() => {
  // 四本脚で指先を包む蛙型の指副木　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function lambert(nx, ny, nz) { return (-0.5 * nx - 0.56 * ny + 0.66 * nz + 0.4) / 1.42; }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.7 && ny > 0.3 && nx > 0) t += 0.1;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1), flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), w = r0 + (r1 - r0) * s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.68 && ny > 0.3) t += 0.09;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  function poly(p, m, bias, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, k = grad === undefined ? 0.5 : grad;
    const x0 = Math.max(1, Math.floor(a)), x1 = Math.min(S - 2, Math.ceil(c)), y0 = Math.max(1, Math.floor(b)), y1 = Math.min(S - 2, Math.ceil(d));
    const cuts = [];
    for (let y = y0; y <= y1; y++) {
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y)) cuts.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      cuts.sort((u, v) => u - v);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.max(x0, Math.ceil(cuts[i])), e = Math.min(x1, Math.floor(cuts[i + 1])); x <= e; x++) mask[y * S + x] = 1;
    }
    scan(x0, y0, x1, y1, (x, y) => {
      const i = y * S + x;
      if (!mask[i]) return 0;
      if (flat) return flat;
      let t = 0.55 + (bias || 0) + k * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!mask[i - S - 1]) t += 0.22;
      else if (!mask[i + 2 * S + 2]) t -= 0.18;
      return tone(m, t, x, y);
    });
    for (let y = y0; y <= y1; y++) mask.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i > 0 ? i - 1 : 0], b = p[i], d = p[i + 1], e = p[i + 2 < p.length ? i + 2 : i + 1];
      for (let s = 0; s < 10; s++) {
        const t = s / 10, t2 = t * t, t3 = t2 * t;
        const h0 = -0.5 * t3 + t2 - 0.5 * t, h1 = 1.5 * t3 - 2.5 * t2 + 1, h2 = -1.5 * t3 + 2 * t2 + 0.5 * t, h3 = 0.5 * t3 - 0.5 * t2;
        out.push([h0 * a[0] + h1 * b[0] + h2 * d[0] + h3 * e[0], h0 * a[1] + h1 * b[1] + h2 * d[1] + h3 * e[1]]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変化する立体の管
  // 楕円の帯（a0..a1の範囲）
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const ALU = M("#3c4460 #687292 #9ca6c0 #cad4e4 #eef4fc #ffffff", "brush", 1);
  const FOAM = M("#123c8c #1c5cb8 #2c80dc #50a8f4 #8cd0ff #c4ecff", "pores");
  const SKIN = M("#9c4c38 #c87454 #e89c74 #fac09a #ffdcc0 #fff0e0", "soft");
  const NAIL = M("#d07870 #f0a098 #ffc8c0 #fff0ec", "none", 1);
  const CX = 82;
  function splint() {
    // アルミの背板と青いスポンジ
    part(() => poly(spline([[58, 34], [62, 20], [72, 13], [92, 13], [102, 20], [106, 34], [106, 132], [101, 147], [82, 152], [63, 147], [58, 132], [58, 34]]), ALU, 0, 0.8), "#161a34");
    part(() => poly(spline([[65, 36], [69, 25], [76, 20], [88, 20], [95, 25], [99, 36], [99, 128], [95, 140], [82, 144], [69, 140], [65, 128], [65, 36]]), FOAM, 0.02, 0.6), "#0c2460");
    line(61, 40, 61, 128, "#ffffff", 1); line(103, 40, 103, 128, "#687292", 1);
    for (const y of [26, 140]) for (const x of [72, 92]) { ell(x, y + (y > 100 ? 6 : -9), 2.2, 2.2, "#3c4460"); put(x - 1, y + (y > 100 ? 5 : -10), hex("#ffffff")); }
  }
  function finger() {
    part(() => {
      cap(82, 140, 82, 120, 16.4, 16, SKIN);
      cap(82, 120, 82, 40, 16, 13.6, SKIN);
    }, "#4c1c14");
    // 関節のしわ
    for (const [y, w] of [[108, 10], [113, 8], [70, 9], [74, 6]]) curve([[CX - w, y], [CX, y + 2.4], [CX + w, y]], "#c87454", 1);
    part(() => poly(spline([[74, 48], [74, 36], [78, 30], [86, 30], [90, 36], [90, 48], [82, 52], [74, 48]]), NAIL, 0.08, 0.6), "#a85448");
    line(77, 35, 77, 45, "#ffffff", 2);
    curve([[77, 49], [82, 46.6], [87, 49]], "#ffe4dc", 2);
  }
  // 指を包む翼：side=左右, open=開き具合(0で指を包み、1で外へ広がる)
  function wing(side, y, open) {
    let w = -19 + open * 44;
    if (Math.abs(w) < 9) w = w < 0 ? -9 : 9;
    const hinge = 22, lift = open * 10;
    const P = (u, dy) => [CX + side * (hinge + w * u), y + dy - lift * u];
    const shape = spline([P(0, -12), P(0.45, -16), P(0.85, -13), P(1, -4), P(0.86, 3), P(0.9, 9), P(0.62, 9), P(0.6, 14), P(0.32, 11), P(0, 13)]);
    part(() => poly(shape, ALU, side < 0 ? -0.04 : -0.16, 0.9), "#161a34");
    if (w > 9) part(() => poly(spline([P(0.14, -7), P(0.48, -10), P(0.8, -8), P(0.82, -2), P(0.56, 4), P(0.14, 6), P(0.14, -7)]), FOAM, 0.04, 0.6), "#0c2460");
    else curve([P(0.3, -15), P(0.85, -13), P(1, -4)], "#50a8f4", 2);
    curve([P(0.06, -10), P(0.45, -14), P(0.8, -11)], "#ffffff", 1);
    curve([P(0.12, 8), P(0.45, 5), P(0.84, 3)], "#687292", 1);
    part(() => cap(CX + side * hinge, y - 10, CX + side * hinge, y + 10, 3, 3, ALU), "#161a34");
    for (const dy of [-6, 6]) put(CX + side * hinge - 1, y + dy, hex("#3c4460"));
  }
  function face(f) {
    // 蛙の顔の飾り
    const blink = f >= 28 && f < 31;
    part(() => ell(CX, 139, 25, 14, ALU), "#161a34");
    for (const s of [-1, 1]) {
      part(() => ell(CX + s * 14, 127, 9.6, 9.6, ALU), "#161a34");
      if (blink) curve([[CX + s * 14 - 5, 127], [CX + s * 14, 130], [CX + s * 14 + 5, 127]], "#1c2040", 2);
      else {
        part(() => ell(CX + s * 14, 127, 6.2, 6.4, M("#c8d4e4 #ffffff #ffffff", "none")), "#3c4460");
        ell(CX + s * 13, 128, 3.6, 4, "#14142c"); ell(CX + s * 13 - 1.4, 126.4, 1.5, 1.5, "#ffffff");
      }
      ell(CX + s * 17, 142, 4, 2.4, "#ff94ac");
      put(CX + s * 3, 137, hex("#3c4460")); put(CX + s * 3, 138, hex("#3c4460"));
    }
    curve([[CX - 10, 142], [CX - 5, 146], [CX, 147], [CX + 5, 146], [CX + 10, 142]], "#2c3050", 2);
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("splint", splint);
    // 包んだまま支える → ふわっと開く → 閉じる
    const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    const phase = k => ease((k - 12) / 8) - ease((k - 36) / 8);
    const open = phase(f), o2 = phase((f + 45) % 48);
    cached("finger", finger);
    for (const s of [-1, 1]) { wing(s, 68, open); wing(s, 101, o2); }
    face(f);
    // ふわっと支える合図
    if (f >= 2 && f < 10) {
      const p = (f - 2) * 0.7;
      for (const s of [-1, 1]) for (const [y, d] of [[58, -1], [86, 0], [113, 1]]) line(CX + s * (44 + p), y, CX + s * (51 + p), y + d * 5, "#4c9ce0", 2);
    }
    // ハート
    const p = (f / 48 + 0.3) % 1, hx = 130 + Math.sin(p * TAU * 2) * 3, hy = 52 - p * 28;
    if (p < 0.86) part(() => {
      ell(hx - 3, hy, 4, 3.8, M("#c81c4c #f4487c #ff98b4 #ffd8e4", "none", 1)); ell(hx + 3, hy, 4, 3.8, M("#c81c4c #f4487c #ff98b4 #ffd8e4", "none", 1));
      poly([[hx - 7, hy + 0.5], [hx + 7.4, hy + 0.5], [hx, hy + 9]], M("#c81c4c #f4487c #ff98b4", "none"), 0);
    }, "#580824");
    twinkle(f, 48, 4, 62, 32, 7, "#b8e0ff");
    twinkle(f, 48, 18, 38, 40, 6, "#b8e0ff");
    twinkle(f, 48, 33, 103, 122, 6);
    return show();
  };
})();
return med_finger_splint_frog_hi;
},
function(){
const body_peacock_tail_eye_hi = (() => {
  // 翠と金が輝くクジャクの目玉飾り羽　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function lambert(nx, ny, nz) { return (-0.5 * nx - 0.56 * ny + 0.66 * nz + 0.4) / 1.42; }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.7 && ny > 0.3 && nx > 0) t += 0.1;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1), flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), w = r0 + (r1 - r0) * s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.68 && ny > 0.3) t += 0.09;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i > 0 ? i - 1 : 0], b = p[i], d = p[i + 1], e = p[i + 2 < p.length ? i + 2 : i + 1];
      for (let s = 0; s < 10; s++) {
        const t = s / 10, t2 = t * t, t3 = t2 * t;
        const h0 = -0.5 * t3 + t2 - 0.5 * t, h1 = 1.5 * t3 - 2.5 * t2 + 1, h2 = -1.5 * t3 + 2 * t2 + 0.5 * t, h3 = 0.5 * t3 - 0.5 * t2;
        out.push([h0 * a[0] + h1 * b[0] + h2 * d[0] + h3 * e[0], h0 * a[1] + h1 * b[1] + h2 * d[1] + h3 * e[1]]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 太さが変化する立体の管
  function tube(p, r0, r1, m) {
    const q = spline(p), n = q.length - 1;
    for (let i = 0; i < n; i += 3) {
      const j = Math.min(n, i + 3);
      cap(q[i][0], q[i][1], q[j][0], q[j][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * j / n, m);
    }
  }
  // 楕円の帯（a0..a1の範囲）
  function ring(cx, cy, rx, ry, th, m, rot, a0, a1) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + th, flat = typeof m === "string" ? hex(m) : 0;
    let bx0 = cx - R, by0 = cy - R, bx1 = cx + R, by1 = cy + R;
    if (a0 !== undefined) {
      bx0 = by0 = S; bx1 = by1 = 0;
      for (let i = 0; i <= 8; i++) {
        const t = a0 + (a1 - a0) * i / 8, p = Math.cos(t) * rx, q = Math.sin(t) * ry, x = cx + p * ca - q * sa, y = cy + p * sa + q * ca;
        bx0 = Math.min(bx0, x - th - 2); bx1 = Math.max(bx1, x + th + 2); by0 = Math.min(by0, y - th - 2); by1 = Math.max(by1, y + th + 2);
      }
    }
    scan(bx0, by0, bx1, by1, (x, y) => {
      const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
      const q = Math.sqrt(u * u / (rx * rx) + v * v / (ry * ry));
      if (q < 0.05) return 0;
      const len = Math.sqrt(u * u + v * v), d = (len - len / q) / (th / 2);
      if (d < -1 || d > 1) return 0;
      if (a0 !== undefined) {
        let an = Math.atan2(v / ry, u / rx);
        an = ((an - a0) % TAU + TAU) % TAU;
        if (an > a1 - a0) return 0;
      }
      if (flat) return flat;
      const nx = (x - cx) / (len || 1) * d, ny = (y - cy) / (len || 1) * d;
      let t = lambert(nx, ny, Math.sqrt(1 - d * d));
      if (m.spec) t += Math.pow(Math.max(0, Math.cos(Math.atan2(v, u) - 4)), 12) * 0.3 * m.spec;
      return tone(m, t, x, y);
    });
  }
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const BARB = ["#042c28 #0a4c3c #127458 #209c70", "#0c5c34 #1c8c44 #44bc4c #8ce060", "#3c4c08 #707c10 #acac1c #e4d840", "#04483c #08745c #14a878 #3cd49c"].map(c => c.split(" ").map(hex));
  const SHAFT = M("#2c5c14 #4c8c20 #84bc34 #c4e464 #f4ffb0", "grain", 0.8);
  const RINGS = [
    M("#4c2c08 #82500c #b47c14 #dcac28 #f8d850 #fff6a8", "speck", 0.8),
    M("#043c2c #086c48 #0ca068 #28cc88 #6cf0b0 #c8ffe0", "speck", 0.8),
    M("#3c2004 #683808 #985810 #c47c1c #e8a838", "speck", 0.6),
    M("#04445c #067490 #0ca8b8 #28d4d0 #80f8e8", "soft", 0.8),
    M("#080a44 #101884 #1c2cc0 #3450ec #5c88ff #b0d0ff", "soft", 1),
    M("#04021c #0a0830 #141048 #24207c", "none", 1)
  ];
  const EX = 82, EY = 54;
  const shaft = [[75, 149], [79, 128], [83, 100], [82, 76], [82, 58]];
  function sway(y, f) {
    const h = clamp((149 - y) / 123, 0, 1);
    return Math.sin(f / 48 * TAU) * 6.4 * h * h;
  }
  // 1本の羽枝：根元から先端へ色が移り、縁が明るい
  function barb(x0, y0, x1, y1, x2, y2, pal, phase, f) {
    let px = x0 + sway(y0, f), py = y0;
    for (let k = 1; k <= 9; k++) {
      const t = k / 9, u = 1 - t;
      let x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      x += sway(y, f) + Math.sin(phase + f / 48 * TAU * 2) * t * t * 1.4;
      const shine = Math.sin(t * 5 - f / 48 * TAU * 2 + phase * 0.6);
      const ci = clamp(Math.floor(t * 2.6 + (shine > 0.55 ? 1.4 : 0)), 0, 3);
      line(px, py, x, y, pal[ci], t < 0.55 ? 2 : 1);
      px = x; py = y;
    }
    put(px, py - 1, pal[3]);
  }
  function feather(f) {
    // 下の方のまばらな羽枝
    for (let i = 0; i < 14; i++) {
      const y = 98 + i * 3.6, x = shaft[1][0] + (128 - y) * 0.14, len = 44 - i * 2.2 + hash(i, 2) * 9;
      for (const s of [-1, 1]) barb(x, y, x + s * len * 0.62, y - len * 0.22, x + s * len * (0.82 + hash(i, s + 4) * 0.2), y - len * (0.66 + hash(i, s + 9) * 0.2), BARB[(i + (s > 0 ? 1 : 0)) % 2 ? 3 : 0], i * 0.7 + s, f);
    }
    // 目玉を囲む密な羽枝
    const n = 74;
    for (let i = 0; i < n; i++) {
      const t = -Math.PI * 1.3 + i / (n - 1) * Math.PI * 1.6;
      const c = Math.cos(t), s = Math.sin(t);
      const r = 46 + hash(i, 3) * 9 - (s > 0.3 ? 8 : 0);
      const sx = EX + c * 12, sy = EY + 14 + s * 14;
      const tx = EX + c * r * 1.05, ty = EY + 6 + s * r * 0.96 - (s > -0.2 ? 9 : 0);
      barb(sx, sy, (sx + tx) / 2 + c * 2, (sy + ty) / 2 + 9, tx, ty, BARB[i % 4 === 2 ? 2 : i % 4 === 0 ? 0 : i % 4 === 1 ? 1 : 3], i * 0.55, f);
    }
  }
  function eye(f) {
    const dx = sway(EY, f);
    const E = (x, y, rx, ry, m) => ell(EX + x + dx, EY + y, rx, ry, m);
    part(() => E(0, 2, 30, 36, RINGS[0]), "#1c3408");
    part(() => E(0, 4, 25, 30, RINGS[1]), "#3c5c08");
    part(() => E(0, 7, 21, 24, RINGS[2]), "#04402c");
    part(() => E(0, 8, 17, 19, RINGS[3]), "#3c2004");
    // 瑠璃色の心臓形の核
    part(() => { E(-5.4, 6, 8.6, 11, RINGS[4]); E(5.4, 6, 8.6, 11, RINGS[4]); E(0, 11, 12, 10, RINGS[4]); }, "#04304c");
    part(() => { E(-3.4, 11, 5.4, 6.4, RINGS[5]); E(3.4, 11, 5.4, 6.4, RINGS[5]); }, "#101884");
    // 放射状の細い筋
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * TAU;
      line(EX + dx + Math.cos(t) * 25, EY + 4 + Math.sin(t) * 30, EX + dx + Math.cos(t) * 29, EY + 2 + Math.sin(t) * 35, i % 2 ? "#fff0a0" : "#985810");
    }
    // 七色に移ろう光沢
    const a = f / 48 * TAU;
    const cols = ["#ff90d0", "#ffd860", "#a0ff80", "#60f8f0", "#80a8ff", "#d098ff"];
    for (let k = 0; k < 6; k++) {
      const t = a + k * 0.17, x = EX + dx + Math.cos(t) * 23, y = EY + 4 + Math.sin(t) * 27;
      ell(x, y, 2.4 - k * 0.3, 2.4 - k * 0.3, cols[k]);
    }
    ell(EX + dx - 8, EY + 1, 3.6, 2.4, "#d8ecff", -0.6);
    ell(EX + dx - 11, EY + 7, 1.2, 1.2, "#ffffff");
    ring(EX + dx, EY + 2, 27, 33, 1.6, "#fffbe0", 0, 3.6, 4.6);
  }
  return function (frame = 0) {
    const f = begin(frame, 48);
    cached("feather" + (f >> 1), () => part(() => feather(f & ~1), "#041c18"));
    const q = spline(shaft).map(p => [p[0] + sway(p[1], f), p[1]]);
    part(() => tube(q.filter((p, i) => i % 5 === 0 || i === q.length - 1), 3.6, 1.6, SHAFT), "#123008");
    eye(f);
    twinkle(f, 48, 4, EX - 14, EY - 14, 8, "#fff090");
    twinkle(f, 48, 16, EX + 8 + sway(EY, 16), EY + 14, 7, "#90d8ff");
    twinkle(f, 48, 28, EX + 24, EY - 30, 6, "#90ffc0");
    twinkle(f, 48, 38, 46, 92, 6, "#90ffc0");
    return show();
  };
})();
return body_peacock_tail_eye_hi;
},
function(){
const play_fair_duck_pond_hi = (() => {
  // 水路を黄色いアヒルが巡る縁日すくい池　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function lambert(nx, ny, nz) { return (-0.5 * nx - 0.56 * ny + 0.66 * nz + 0.4) / 1.42; }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.7 && ny > 0.3 && nx > 0) t += 0.1;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1), flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), w = r0 + (r1 - r0) * s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.68 && ny > 0.3) t += 0.09;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  function poly(p, m, bias, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, k = grad === undefined ? 0.5 : grad;
    const x0 = Math.max(1, Math.floor(a)), x1 = Math.min(S - 2, Math.ceil(c)), y0 = Math.max(1, Math.floor(b)), y1 = Math.min(S - 2, Math.ceil(d));
    const cuts = [];
    for (let y = y0; y <= y1; y++) {
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y)) cuts.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      cuts.sort((u, v) => u - v);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.max(x0, Math.ceil(cuts[i])), e = Math.min(x1, Math.floor(cuts[i + 1])); x <= e; x++) mask[y * S + x] = 1;
    }
    scan(x0, y0, x1, y1, (x, y) => {
      const i = y * S + x;
      if (!mask[i]) return 0;
      if (flat) return flat;
      let t = 0.55 + (bias || 0) + k * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!mask[i - S - 1]) t += 0.22;
      else if (!mask[i + 2 * S + 2]) t -= 0.18;
      return tone(m, t, x, y);
    });
    for (let y = y0; y <= y1; y++) mask.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : tone(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i > 0 ? i - 1 : 0], b = p[i], d = p[i + 1], e = p[i + 2 < p.length ? i + 2 : i + 1];
      for (let s = 0; s < 10; s++) {
        const t = s / 10, t2 = t * t, t3 = t2 * t;
        const h0 = -0.5 * t3 + t2 - 0.5 * t, h1 = 1.5 * t3 - 2.5 * t2 + 1, h2 = -1.5 * t3 + 2 * t2 + 0.5 * t, h3 = 0.5 * t3 - 0.5 * t2;
        out.push([h0 * a[0] + h1 * b[0] + h2 * d[0] + h3 * e[0], h0 * a[1] + h1 * b[1] + h2 * d[1] + h3 * e[1]]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変化する立体の管
  function tube(p, r0, r1, m) {
    const q = spline(p), n = q.length - 1;
    for (let i = 0; i < n; i += 3) {
      const j = Math.min(n, i + 3);
      cap(q[i][0], q[i][1], q[j][0], q[j][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * j / n, m);
    }
  }
  // 楕円の帯（a0..a1の範囲）
  function ring(cx, cy, rx, ry, th, m, rot, a0, a1) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + th, flat = typeof m === "string" ? hex(m) : 0;
    let bx0 = cx - R, by0 = cy - R, bx1 = cx + R, by1 = cy + R;
    if (a0 !== undefined) {
      bx0 = by0 = S; bx1 = by1 = 0;
      for (let i = 0; i <= 8; i++) {
        const t = a0 + (a1 - a0) * i / 8, p = Math.cos(t) * rx, q = Math.sin(t) * ry, x = cx + p * ca - q * sa, y = cy + p * sa + q * ca;
        bx0 = Math.min(bx0, x - th - 2); bx1 = Math.max(bx1, x + th + 2); by0 = Math.min(by0, y - th - 2); by1 = Math.max(by1, y + th + 2);
      }
    }
    scan(bx0, by0, bx1, by1, (x, y) => {
      const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
      const q = Math.sqrt(u * u / (rx * rx) + v * v / (ry * ry));
      if (q < 0.05) return 0;
      const len = Math.sqrt(u * u + v * v), d = (len - len / q) / (th / 2);
      if (d < -1 || d > 1) return 0;
      if (a0 !== undefined) {
        let an = Math.atan2(v / ry, u / rx);
        an = ((an - a0) % TAU + TAU) % TAU;
        if (an > a1 - a0) return 0;
      }
      if (flat) return flat;
      const nx = (x - cx) / (len || 1) * d, ny = (y - cy) / (len || 1) * d;
      let t = lambert(nx, ny, Math.sqrt(1 - d * d));
      if (m.spec) t += Math.pow(Math.max(0, Math.cos(Math.atan2(v, u) - 4)), 12) * 0.3 * m.spec;
      return tone(m, t, x, y);
    });
  }
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const TUB = M("#0a1854 #122e88 #1c4cbc #2c74e0 #50a0f8 #98d0ff", "soft", 1);
  const RIM = M("#14409c #2468d0 #3c94f0 #74c4ff #c0e8ff #ffffff", "soft", 1);
  const WATER = M("#0c5490 #1274b4 #1c98d0 #34bce4 #68dcf0 #b4f4fc", "none");
  const DUCK = M("#8c4c04 #c47c08 #f0ac10 #ffd624 #ffee60 #fffcc0", "soft", 0.9);
  const BILL = M("#8c2004 #c84008 #f46c14 #ffa040", "none", 0.8);
  const WOOD = M("#4c2a10 #84501c #b87c30 #e4ac54", "grain");
  const RED = M("#6c0814 #a81420 #e02c30 #ff6854", "cloth", 0.5);
  const CX = 82, CY = 88;
  function tub() {
    // 胴
    part(() => area(CX - 72, CY, CX + 72, CY + 62, TUB, (x, y) => {
      const u = (x - CX) / 71;
      if (Math.abs(u) > 1) return null;
      const s = Math.sqrt(1 - u * u);
      if (y < CY + s * 34 || y > CY + 24 + s * 35) return null;
      return lambert(u, 0, s) * 0.85 + 0.06;
    }), "#060c30");
    // 胴の波模様と水玉
    for (let i = 0; i <= 140; i++) {
      const u = (i - 70) / 70.5, s = Math.sqrt(Math.max(0, 1 - u * u)), x = CX + u * 70, y = CY + s * 35 + 11 + Math.sin(i * 0.3) * 2.4;
      line(x, y, x, y + 1, "#ffffff", 1); put(x, y + 3, hex("#68c4f8"));
    }
    for (let i = 1; i < 12; i++) {
      const t = i / 12 * Math.PI, x = CX + Math.cos(t) * 66, y = CY + Math.sin(t) * 34 + 20;
      part(() => ell(x, y, 2.8 * Math.max(0.5, Math.sin(t)), 2.8, M("#c88c08 #ffd624 #fff890", "none", 1)), "#4c2a04");
    }
    // 縁と水面
    part(() => ell(CX, CY, 72, 40, RIM), "#0a1854");
    part(() => ell(CX, CY + 0.6, 63, 33, TUB), "#0a1854");
    area(CX - 63, CY - 30, CX + 63, CY + 35, WATER, (x, y) => {
      const u = (x - CX) / 61, v = (y - CY - 3) / 30;
      if (u * u + v * v > 1) return null;
      return 0.5 + v * 0.22 - u * 0.12 + Math.sin(x * 0.19 + Math.sin(y * 0.23) * 2) * 0.07;
    });
    ring(CX, CY, 68, 37, 1.6, "#ffffff", 0, 3.3, 4.7);
  }
  function island() {
    part(() => ell(CX, CY + 4, 24, 12, RIM), "#0a1854");
    part(() => ell(CX, CY + 1, 19, 9, M("#1c4cbc #2c74e0 #50a0f8", "soft")), "#14409c");
    part(() => cap(CX, CY + 2, CX, 22, 2.4, 2, WOOD), "#241004");
    part(() => ell(CX, 20, 3.8, 3.8, DUCK), "#4c2a04");
  }
  function duck(x, y, dir, depth, mark, bob) {
    const k = 0.82 + depth * 0.22, P = (u, v) => [x + u * k * dir, y + v * k + bob];
    ring(x, y + 5 * k, 19 * k, 6.4 * k, 1.4, "#d4faff", 0);
    part(() => {
      tube([P(-9, -1), P(-15, -5), P(-17, -10)], 6 * k, 1.4 * k, DUCK);
      ell(...P(-1, -1), 13 * k, 9 * k, DUCK);
      ell(...P(6, -13), 8.6 * k, 8.4 * k, DUCK);
    }, "#5c2c04");
    curve([P(-9, -3), P(-3, 2), P(5, 0), P(3, -4)], "#c47c08", 1);
    curve([P(-8, -4), P(-2, -5), P(3, -4)], "#fffcc0", 1);
    part(() => { ell(...P(14.6, -11), 4.6 * k, 2.6 * k, BILL); ell(...P(13.4, -9), 3.4 * k, 1.6 * k, BILL); }, "#5c1804");
    ell(...P(8.6, -15), 1.9 * k, 2.1 * k, "#1c0c10");
    put(...P(8, -16), hex("#ffffff"));
    ell(...P(5.6, -10.4), 2.2 * k, 1.4 * k, "#ff9c50");
    ell(...P(3, -18.4), 2.4 * k, 1.3 * k, "#fffcc0", -0.4 * dir);
    // お腹の当たり印
    const m = P(-1, 3);
    if (mark === 0) { ell(m[0], m[1], 2.6 * k, 2.6 * k, "#e02c30"); put(m[0] - 1, m[1] - 1, hex("#ffd0c0")); }
    else if (mark === 1) { ell(m[0], m[1], 3 * k, 3 * k, "#1c4cbc"); ell(m[0], m[1], 1.3, 1.3, "#ffee60"); }
    else { poly([[m[0], m[1] - 3.4], [m[0] + 3.4, m[1] + 2.4], [m[0] - 3.4, m[1] + 2.4]], "#14803c"); }
    // 手前の水
    curve([[x - 15 * k, y + 6 * k], [x - 6 * k, y + 8.4 * k], [x + 3 * k, y + 7.4 * k], [x + 13 * k, y + 6 * k]], "#b4f4fc", 2);
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("tub", tub);
    // 水路の波紋
    for (let i = 0; i < 14; i++) {
      const t = i / 14 * TAU + a / 14 * 2, x = CX + Math.cos(t) * 49, y = CY + 4 + Math.sin(t) * 24;
      curve([[x - 5, y], [x, y + 2], [x + 5, y]], "#7ce4f4", 1);
    }
    const list = [];
    for (let i = 0; i < 6; i++) {
      const t = i / 6 * TAU + a / 6 * 2 + 0.25;
      const s = Math.sin(t);
      list.push({ x: CX + Math.cos(t) * 46, y: CY + s * 22 + 3, dir: s > 0 ? -1 : 1, depth: s, mark: i % 3, bob: Math.round(Math.sin(a * 3 + i * Math.PI) * 1.2) });
    }
    list.sort((p, q) => p.y - q.y);
    for (const d of list) if (d.y < CY + 3) duck(d.x, d.y, d.dir, d.depth, d.mark, d.bob);
    cached("island", island);
    // はためく旗
    const flag = [];
    for (let i = 0; i <= 6; i++) flag.push([CX + 2 + i * 5, 25 + Math.sin(a * 2 - i * 0.8) * i * 0.6 + i * 1.3]);
    for (let i = 6; i >= 0; i--) flag.push([CX + 2 + i * 5, 46 + Math.sin(a * 2 - i * 0.8) * i * 0.6 - i * 1.7]);
    part(() => poly(flag, RED, 0.04, 0.4), "#2c0408");
    const sy = 35 + Math.sin(a * 2 - 1.6) * 1.2;
    ell(CX + 13, sy, 5, 5, "#ffffff"); ell(CX + 13, sy, 2.4, 2.4, "#ffd624");
    for (const d of list) if (d.y >= CY + 3) duck(d.x, d.y, d.dir, d.depth, d.mark, d.bob);
    twinkle(f, 48, 4, 30, 80, 6, "#b4f4fc");
    twinkle(f, 48, 18, 134, 94, 6, "#b4f4fc");
    twinkle(f, 48, 30, 34, 120, 5, "#b4f4fc");
    twinkle(f, 48, 40, 82, 20, 6);
    return show();
  };
})();
return play_fair_duck_pond_hi;
},
function(){
const appl_electric_garlic_fermenter_hi = (() => {
  // 黒にんにくを熟成させる丸い電気熟成器　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function lambert(nx, ny, nz) { return (-0.5 * nx - 0.56 * ny + 0.66 * nz + 0.4) / 1.42; }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.7 && ny > 0.3 && nx > 0) t += 0.1;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1), flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), w = r0 + (r1 - r0) * s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.68 && ny > 0.3) t += 0.09;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  function poly(p, m, bias, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, k = grad === undefined ? 0.5 : grad;
    const x0 = Math.max(1, Math.floor(a)), x1 = Math.min(S - 2, Math.ceil(c)), y0 = Math.max(1, Math.floor(b)), y1 = Math.min(S - 2, Math.ceil(d));
    const cuts = [];
    for (let y = y0; y <= y1; y++) {
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y)) cuts.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      cuts.sort((u, v) => u - v);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.max(x0, Math.ceil(cuts[i])), e = Math.min(x1, Math.floor(cuts[i + 1])); x <= e; x++) mask[y * S + x] = 1;
    }
    scan(x0, y0, x1, y1, (x, y) => {
      const i = y * S + x;
      if (!mask[i]) return 0;
      if (flat) return flat;
      let t = 0.55 + (bias || 0) + k * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!mask[i - S - 1]) t += 0.22;
      else if (!mask[i + 2 * S + 2]) t -= 0.18;
      return tone(m, t, x, y);
    });
    for (let y = y0; y <= y1; y++) mask.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function lathe(cx, prof, m, mod) {
    const y0 = prof[0][0], y1 = prof[prof.length - 1][0];
    let w = 0;
    for (const q of prof) w = Math.max(w, q[1]);
    scan(cx - w, y0, cx + w, y1, (x, y) => {
      if (y < y0 || y > y1) return 0;
      let i = 1;
      while (i < prof.length - 1 && prof[i][0] < y) i++;
      const a = prof[i - 1], b = prof[i], hw = a[1] + (b[1] - a[1]) * ((y - a[0]) / (b[0] - a[0] || 1));
      const u = (x - cx) / (hw || 1);
      if (u < -1 || u > 1) return 0;
      const slope = clamp((b[1] - a[1]) / (b[0] - a[0] || 1), -1.5, 1.5);
      let t = lambert(u, -slope * 0.45, Math.sqrt(1 - u * u));
      if (u > 0.82) t += 0.12;
      if (m.spec && u > -0.55 && u < -0.34) t += 0.25 * m.spec;
      if (mod) t = mod(x, y, u, t);
      return t === null ? 0 : tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i > 0 ? i - 1 : 0], b = p[i], d = p[i + 1], e = p[i + 2 < p.length ? i + 2 : i + 1];
      for (let s = 0; s < 10; s++) {
        const t = s / 10, t2 = t * t, t3 = t2 * t;
        const h0 = -0.5 * t3 + t2 - 0.5 * t, h1 = 1.5 * t3 - 2.5 * t2 + 1, h2 = -1.5 * t3 + 2 * t2 + 0.5 * t, h3 = 0.5 * t3 - 0.5 * t2;
        out.push([h0 * a[0] + h1 * b[0] + h2 * d[0] + h3 * e[0], h0 * a[1] + h1 * b[1] + h2 * d[1] + h3 * e[1]]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変化する立体の管
  function tube(p, r0, r1, m) {
    const q = spline(p), n = q.length - 1;
    for (let i = 0; i < n; i += 3) {
      const j = Math.min(n, i + 3);
      cap(q[i][0], q[i][1], q[j][0], q[j][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * j / n, m);
    }
  }
  // 楕円の帯（a0..a1の範囲）
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function wisp(f, len, x, y, h, seed, c1, c2) {
    for (let k = 0; k < h; k++) {
      const p = ((k / h - f / len + seed) % 1 + 1) % 1;
      if (p > 0.72) continue;
      const sx = x + Math.sin(k * 0.17 - f / len * TAU + seed * 9) * (2 + k * 0.06);
      const w = Math.round(Math.sin(p / 0.72 * Math.PI) * 3.2 * (1 - k / h * 0.4));
      for (let i = 0; i < w; i++) put(sx + i - w / 2, y - k, hex(i === 0 || i === w - 1 ? c2 : c1));
    }
  }
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const LACQ = M("#08060e #161220 #282236 #403854 #625a7c #948cb0", "soft", 1);
  const RED = M("#3a040c #700a14 #ac141c #de2c28 #ff604c #ffa894", "soft", 1);
  const STEEL = M("#3c4058 #686e8a #9ca4bc #d0d8e8 #ffffff", "brush", 1);
  const GOLD = M("#6a4408 #a87414 #e0ac2c #ffdc60 #fff8b8", "brush", 1);
  const GARLIC = M("#0c0608 #1e1014 #36201e #56342a #865438 #bc8454", "speck", 0.8);
  const INSIDE = M("#1c0804 #401408 #6c280c #a04c14 #d07c24", "none");
  const CX = 82;
  function clove(x, y, r, a) {
    part(() => {
      ell(x, y, r, r * 0.86, GARLIC, a);
      tube([[x, y - r * 0.6], [x + Math.sin(a) * 2, y - r * 1.25]], 1.8, 0.7, GARLIC);
    }, "#080204");
    curve([[x - r * 0.3, y - r * 0.7], [x - r * 0.55, y], [x - r * 0.2, y + r * 0.6]], "#865438", 1);
    curve([[x + r * 0.2, y - r * 0.7], [x + r * 0.45, y], [x + r * 0.15, y + r * 0.6]], "#1e1014", 1);
    ell(x - r * 0.42, y - r * 0.38, 1.6, 1, "#e8c49c", -0.6);
  }
  function body() {
    // 脚
    for (const s of [-1, 1]) part(() => poly([[CX + s * 30, 140], [CX + s * 46, 138], [CX + s * 44, 152], [CX + s * 33, 153]], LACQ, 0, 0.6), "#030208");
    // 胴と赤い帯
    part(() => lathe(CX, [[46, 49], [58, 56], [88, 61], [118, 58], [138, 50], [146, 40]], LACQ), "#030208");
    part(() => lathe(CX, [[120, 57.8], [130, 54], [141, 46.6]], RED), "#24020a");
    curve([[25, 120], [50, 126], [82, 128], [114, 126], [139, 120]], "#ffdc60", 2);
    // 赤い蓋
    part(() => lathe(CX, [[25, 18], [29, 32], [37, 45], [47, 51], [53, 52]], RED), "#24020a");
    part(() => lathe(CX, [[47, 52], [52, 54], [56, 53]], GOLD), "#2c1804");
    ell(50, 36, 11, 3.4, "#ffc8b8", -0.55); ell(39, 46, 2, 2, "#ffc8b8");
    // 天面の通気口
    part(() => ell(CX, 26, 19, 6, STEEL), "#14142c");
    for (let x = -12; x <= 12; x += 6) line(CX + x, 23, CX + x - 2, 29, "#1c1c34", 2);
    // 持ち手
    for (const s of [-1, 1]) {
      part(() => tube([[CX + s * 52, 62], [CX + s * 64, 67], [CX + s * 64, 85], [CX + s * 56, 93]], 5.4, 5.4, LACQ), "#030208");
      curve([[CX + s * 57, 62], [CX + s * 63, 68], [CX + s * 65, 78]], "#948cb0", 1);
    }
    // 金縁の小窓
    part(() => poly([[42, 66], [47, 61], [117, 61], [122, 66], [122, 111], [117, 116], [47, 116], [42, 111]], GOLD, 0.02, 0.6), "#1c0c02");
    part(() => poly([[48, 67], [116, 67], [116, 110], [48, 110]], INSIDE, 0.04, -0.8), "#2c1804");
    ell(42 + 4, 64, 1.6, 1.6, "#6a4408"); ell(118, 64, 1.6, 1.6, "#6a4408"); ell(46, 113, 1.6, 1.6, "#6a4408"); ell(118, 113, 1.6, 1.6, "#6a4408");
  }
  function basket(y, seed) {
    for (let i = 0; i < 5; i++) clove(56 + i * 13, y - 9 - (i % 2) * 1.4, 7.6, (hash(i, seed) - 0.5) * 0.9);
    // 網かご
    for (let x = 49; x <= 115; x += 6) { line(x, y - 6, x + 4, y + 2, "#9ca4bc"); line(x + 4, y - 6, x, y + 2, "#686e8a"); }
    part(() => cap(49, y - 6, 115, y - 6, 1.2, 1.2, STEEL), "#1c1c34");
    part(() => cap(49, y + 2, 115, y + 2, 1.6, 1.6, STEEL), "#1c1c34");
  }
  function inner() { basket(87, 3); basket(107, 8); }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("body", body);
    cached("inner", inner);
    // 窓ガラスの映り込み
    for (let y = 68; y < 109; y++) for (let k = 0; k < 9; k++) {
      const x = 62 + (108 - y) * 0.5 + k + (k > 5 ? 3 : 0);
      if (k < 2) if (((x + y) & 1) === 0 && ((y & 1) === 0)) put(x, y, hex("#f0c488"));
    }
    // 緑の進行灯と目盛り灯
    const on = f % 24 < 14;
    part(() => ell(CX, 134, 6.4, 5, STEEL), "#08060e");
    part(() => ell(CX, 134, 4, 3.2, M(on ? "#0c8c34 #24e060 #a0ffb4 #f0fff0" : "#04281c #08442c #106440", "none", 1)), "#04140c");
    if (on) for (const [dx, dy] of [[-9, 0], [-8, -4], [9, 0], [8, -4], [0, -8]]) line(CX + dx, 134 + dy, CX + dx * 1.3, 134 + dy * 1.3, "#60ff90", 1);
    for (let i = 0; i < 4; i++) {
      const lit = i <= Math.floor(f / 12);
      for (const x of [CX - 36 + i * 6, CX + 18 + i * 6]) { ell(x, 134 - Math.abs(x - CX) * 0.09, 2, 2, lit ? "#ffb428" : "#5c1c14"); }
    }
    // 温かな湯気
    wisp(f, 48, 72, 23, 15, 0.0, "#f4f0fc", "#a49cbc");
    wisp(f, 48, 83, 22, 14, 0.37, "#f4f0fc", "#a49cbc");
    wisp(f, 48, 95, 23, 15, 0.68, "#f4f0fc", "#a49cbc");
    wisp(f, 48, 77, 23, 14, 0.5, "#f4f0fc", "#a49cbc");
    wisp(f, 48, 89, 23, 14, 0.18, "#f4f0fc", "#a49cbc");
    wisp(f, 48, 74, 23, 15, 0.02, "#f4f0fc", "#a49cbc");
    wisp(f, 48, 93, 23, 15, 0.7, "#f4f0fc", "#a49cbc");
    twinkle(f, 48, 6, 48, 36, 7, "#ffc8b8");
    twinkle(f, 48, 20, 111, 62, 6);
    twinkle(f, 48, 36, 39, 92, 5, "#c8c0f0");
    return show();
  };
})();
return appl_electric_garlic_fermenter_hi;
},
function(){
const stat_quill_sand_shaker_hi = (() => {
  // インクを乾かす金砂を振る古典の砂振り壺　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function lambert(nx, ny, nz) { return (-0.5 * nx - 0.56 * ny + 0.66 * nz + 0.4) / 1.42; }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.7 && ny > 0.3 && nx > 0) t += 0.1;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1), flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), w = r0 + (r1 - r0) * s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.68 && ny > 0.3) t += 0.09;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  function poly(p, m, bias, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, k = grad === undefined ? 0.5 : grad;
    const x0 = Math.max(1, Math.floor(a)), x1 = Math.min(S - 2, Math.ceil(c)), y0 = Math.max(1, Math.floor(b)), y1 = Math.min(S - 2, Math.ceil(d));
    const cuts = [];
    for (let y = y0; y <= y1; y++) {
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y)) cuts.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      cuts.sort((u, v) => u - v);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.max(x0, Math.ceil(cuts[i])), e = Math.min(x1, Math.floor(cuts[i + 1])); x <= e; x++) mask[y * S + x] = 1;
    }
    scan(x0, y0, x1, y1, (x, y) => {
      const i = y * S + x;
      if (!mask[i]) return 0;
      if (flat) return flat;
      let t = 0.55 + (bias || 0) + k * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!mask[i - S - 1]) t += 0.22;
      else if (!mask[i + 2 * S + 2]) t -= 0.18;
      return tone(m, t, x, y);
    });
    for (let y = y0; y <= y1; y++) mask.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : tone(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i > 0 ? i - 1 : 0], b = p[i], d = p[i + 1], e = p[i + 2 < p.length ? i + 2 : i + 1];
      for (let s = 0; s < 10; s++) {
        const t = s / 10, t2 = t * t, t3 = t2 * t;
        const h0 = -0.5 * t3 + t2 - 0.5 * t, h1 = 1.5 * t3 - 2.5 * t2 + 1, h2 = -1.5 * t3 + 2 * t2 + 0.5 * t, h3 = 0.5 * t3 - 0.5 * t2;
        out.push([h0 * a[0] + h1 * b[0] + h2 * d[0] + h3 * e[0], h0 * a[1] + h1 * b[1] + h2 * d[1] + h3 * e[1]]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変化する立体の管
  function tube(p, r0, r1, m) {
    const q = spline(p), n = q.length - 1;
    for (let i = 0; i < n; i += 3) {
      const j = Math.min(n, i + 3);
      cap(q[i][0], q[i][1], q[j][0], q[j][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * j / n, m);
    }
  }
  // 楕円の帯（a0..a1の範囲）
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const BRASS = M("#2c1604 #553006 #86540c #b88418 #e4b430 #ffdc60 #fffab8", "brush", 1);
  const SAND = M("#8a5a0c #bc8814 #e4b024 #ffd844 #fff088", "speck", 1);
  const PAPER = M("#9c7c50 #c4a878 #e0caa0 #f4e4c0 #fffae4", "speck");
  const QUILL = M("#8c8ca8 #bcc0d4 #e4e8f4 #ffffff", "grain");
  const INK = "#2c1c3c";
  function paper() {
    part(() => poly([[16, 134], [58, 118], [148, 124], [143, 138], [110, 151], [23, 148]], PAPER, 0.04, 0.45), "#4c3418");
    // 巻いた端
    part(() => tube([[142, 124], [148, 131], [142, 140]], 4.4, 4.4, PAPER), "#4c3418");
    ell(143, 139, 2, 2, "#9c7c50");
    // 書きかけの文字
    for (let r = 0; r < 5; r++) {
      let x = 66 + r * 3 + (r > 2 ? -6 : 0);
      const y = 127 + r * 5;
      for (let k = 0; x < 134 - r * 4; k++) {
        const w = 3 + hash(r, k) * 8;
        curve([[x, y + x * 0.02], [x + w * 0.3, y - 2 + x * 0.02], [x + w * 0.6, y + 1 + x * 0.02], [x + w, y - 1 + x * 0.02]], INK, 1);
        x += w + 3;
      }
    }
    // 羽根ペン
    part(() => {
      poly(spline([[96, 146], [112, 137], [132, 133], [151, 133], [141, 138], [147, 140], [132, 144], [114, 146], [96, 146]]), QUILL, 0.06, 0.6);
    }, "#3c3c58");
    line(84, 147, 143, 136, "#8c6c38", 1); line(84, 148, 96, 146, INK, 2);
    for (let i = 0; i < 6; i++) line(108 + i * 7, 144 - i * 1.3, 114 + i * 7, 138 - i * 1.2, "#bcc0d4");
  }
  // 壺は口(皿)を下に傾ける。軸の向き th
  function frameOf(tilt, shake) {
    const mx = 60 + shake, my = 78, th = -0.82 + tilt, ax = Math.cos(th), ay = Math.sin(th);
    return { mx, my, th, ax, ay, P: (u, v) => [mx + u * ax - v * ay, my + u * ay + v * ax] };
  }
  function pot(tilt, shake) {
    const { mx, my, th, ax, ay, P } = frameOf(tilt, shake);
    const prof = [[0, 27], [4, 30], [8, 27], [13, 16], [22, 12], [33, 10.6], [44, 14], [56, 23], [67, 26], [75, 23]];
    const half = u => { let i = 1; while (i < prof.length - 1 && prof[i][0] < u) i++; const a = prof[i - 1], b = prof[i]; return a[1] + (b[1] - a[1]) * clamp((u - a[0]) / (b[0] - a[0]), 0, 1); };
    part(() => area(mx - 24, my - 80, mx + 76, my + 32, BRASS, (x, y) => {
      const u = (x - mx) * ax + (y - my) * ay, v = -(x - mx) * ay + (y - my) * ax;
      if (u < 0 || u > 75) return null;
      const q = v / half(u);
      if (q < -1 || q > 1) return null;
      const slope = (half(u + 2) - half(u - 2)) / 4;
      let t = lambert(q * -ay, q * ax - slope * 0.4, Math.sqrt(1 - q * q));
      if (q > -0.55 && q < -0.3) t += 0.24;
      return t;
    }), "#1c0c02");
    // 轆轤の筋と帯
    for (const u of [8.5, 20, 46, 64, 70]) {
      const w = half(u) - 1.5;
      curve([P(u - 0.5, -w), P(u + 3, 0), P(u - 0.5, w)], "#553006", 2);
      curve([P(u - 2.5, -w * 0.9), P(u + 1, -w * 0.2)], "#fffab8", 1);
    }
    // 胴の唐草彫り
    for (let k = -1; k <= 1; k++) {
      const q = P(56, k * 13);
      for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; put(q[0] + Math.cos(t) * 4, q[1] + Math.sin(t) * 4, hex("#553006")); }
      ell(q[0], q[1], 1.8, 1.8, "#ffdc60");
    }
    part(() => ell(...P(78, 0), 6, 12, BRASS, th), "#1c0c02");
    // 穴の並ぶ皿
    part(() => ell(...P(0, 0), 8, 30, BRASS, th), "#1c0c02");
    part(() => ell(...P(-0.6, 0), 5.6, 25, M("#86540c #b88418 #e4b430 #ffdc60", "brush"), th), "#553006");
    for (let j = -3; j <= 3; j++) for (const i of [-1, 0, 1]) {
      const v = j * 6.4 + (i ? 3 : 0), u = i * 2.8 - 0.6;
      if (Math.abs(v) > 21) continue;
      const q = P(u, v);
      ell(q[0], q[1], 1.4, 1.4, "#2c1604"); put(q[0] + 1, q[1] + 1, hex("#fff088"));
    }
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("paper", paper);
    const tilt = Math.round(Math.sin(a * 2) * 2) * 0.035, shake = Math.round(Math.sin(a * 4) * 1.5);
    // 積もった金砂
    part(() => {
      area(20, 118, 70, 146, SAND, (x, y) => {
        const u = (x - 43) / 23, top = 143 - 19 * Math.max(0, 1 - Math.abs(u)) ** 1.15 - noise(x * 0.3, 2) * 2;
        if (Math.abs(u) > 1 || y < top || y > 141 + 4 * (1 - u * u)) return null;
        return 0.66 - u * 0.3 - (y - top) * 0.012;
      });
    }, "#5c3404");
    for (let i = 0; i < 46; i++) {
      const x = 16 + hash(i, 1) * 58, y = 138 + hash(i, 2) * 10;
      put(x, y, hex(i % 2 ? "#e4b024" : "#8a5a0c")); put(x + 1, y, hex("#ffd844"));
    }
    cached("pot" + Math.round(tilt * 1000) + "_" + shake, () => pot(tilt, shake));
    const { P } = frameOf(tilt, shake);
    // さらさら降る金砂
    for (let i = 0; i < 130; i++) {
      const p = (f / 24 + hash(i, 7)) % 1;
      const s = P(-6, (hash(i, 3) - 0.35) * 34);
      const x = s[0] + (43 - s[0]) * p * p + (hash(i, 4) - 0.5) * 7;
      const y = s[1] + (128 - s[1]) * (0.35 * p + 0.65 * p * p);
      if (y > 126) continue;
      const c = hex(["#ffd844", "#e4b024", "#fff088", "#bc8814"][i % 4]);
      put(x, y, c); if (i % 3 === 0) { put(x + 1, y, c); put(x, y + 1, hex("#8a5a0c")); put(x + 1, y + 1, hex("#bc8814")); } else put(x, y + 1, c);
    }
    for (let i = 0; i < 5; i++) {
      const p = (f / 16 + i / 5) % 1, x = 43 + (i % 2 ? 1 : -1) * p * (10 + i * 2), y = 122 - Math.sin(p * Math.PI) * 9;
      put(x, y, hex("#fff088")); put(x + 1, y, hex("#bc8814"));
    }
    twinkle(f, 48, 3, 96, 33, 9);
    twinkle(f, 48, 15, 40, 126, 7);
    twinkle(f, 48, 27, 50, 46, 7);
    twinkle(f, 48, 39, 31, 80, 6);
    return show();
  };
})();
return stat_quill_sand_shaker_hi;
},
function(){
const furn_wicker_bassinet_wheels_hi = (() => {
  // 小さな車輪が付いた籐編みの乳児ゆりかご　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function lambert(nx, ny, nz) { return (-0.5 * nx - 0.56 * ny + 0.66 * nz + 0.4) / 1.42; }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.7 && ny > 0.3 && nx > 0) t += 0.1;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1), flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), w = r0 + (r1 - r0) * s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.68 && ny > 0.3) t += 0.09;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  function poly(p, m, bias, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, k = grad === undefined ? 0.5 : grad;
    const x0 = Math.max(1, Math.floor(a)), x1 = Math.min(S - 2, Math.ceil(c)), y0 = Math.max(1, Math.floor(b)), y1 = Math.min(S - 2, Math.ceil(d));
    const cuts = [];
    for (let y = y0; y <= y1; y++) {
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y)) cuts.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      cuts.sort((u, v) => u - v);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.max(x0, Math.ceil(cuts[i])), e = Math.min(x1, Math.floor(cuts[i + 1])); x <= e; x++) mask[y * S + x] = 1;
    }
    scan(x0, y0, x1, y1, (x, y) => {
      const i = y * S + x;
      if (!mask[i]) return 0;
      if (flat) return flat;
      let t = 0.55 + (bias || 0) + k * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!mask[i - S - 1]) t += 0.22;
      else if (!mask[i + 2 * S + 2]) t -= 0.18;
      return tone(m, t, x, y);
    });
    for (let y = y0; y <= y1; y++) mask.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : tone(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i > 0 ? i - 1 : 0], b = p[i], d = p[i + 1], e = p[i + 2 < p.length ? i + 2 : i + 1];
      for (let s = 0; s < 10; s++) {
        const t = s / 10, t2 = t * t, t3 = t2 * t;
        const h0 = -0.5 * t3 + t2 - 0.5 * t, h1 = 1.5 * t3 - 2.5 * t2 + 1, h2 = -1.5 * t3 + 2 * t2 + 0.5 * t, h3 = 0.5 * t3 - 0.5 * t2;
        out.push([h0 * a[0] + h1 * b[0] + h2 * d[0] + h3 * e[0], h0 * a[1] + h1 * b[1] + h2 * d[1] + h3 * e[1]]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変化する立体の管
  function tube(p, r0, r1, m) {
    const q = spline(p), n = q.length - 1;
    for (let i = 0; i < n; i += 3) {
      const j = Math.min(n, i + 3);
      cap(q[i][0], q[i][1], q[j][0], q[j][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * j / n, m);
    }
  }
  // 楕円の帯（a0..a1の範囲）
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const WICK = M("#3c1c04 #6c3808 #9c5a10 #c8821c #eca830 #ffcc58 #ffeca0", "speck");
  const WOOD = M("#2a1006 #4c220a #7c3c10 #a85c1c #d08430 #f0b458", "wood", 0.6);
  const LINEN = M("#8c8cb4 #bcc0dc #e0e4f4 #f8f8ff #ffffff", "soft");
  const PINK = M("#8c2c54 #c04c78 #e8789c #fca0bc #ffc8dc #ffecf4", "cloth", 0.5);
  const CX = 80;
  // 編み目：縦芯の表裏を交互にずらす
  function weave(x, y, t) {
    const row = Math.floor(y / 4), col = Math.floor((x + (row & 1) * 4) / 8);
    const u = ((x + (row & 1) * 4) % 8 + 8) % 8, v = ((y % 4) + 4) % 4;
    let s = Math.sin((u + 0.5) / 8 * Math.PI) * 0.26 - 0.14 + (v < 1.2 ? 0.1 : v > 2.8 ? -0.24 : 0) + (hash(row, col) - 0.5) * 0.1;
    if (u < 0.9) s -= 0.18;
    return t + s;
  }
  function braid(pts, r) {
    const q = spline(pts);
    part(() => tube(pts, r, r, WICK), "#2c1204");
    let acc = 0;
    for (let i = 1; i < q.length; i++) {
      acc += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
      if (acc < 5) continue;
      acc = 0;
      const dx = q[i][0] - q[i - 1][0], dy = q[i][1] - q[i - 1][1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, tx = dx / l, ty = dy / l;
      line(q[i][0] - nx * r * 0.8 - tx * 2, q[i][1] - ny * r * 0.8 - ty * 2, q[i][0] + nx * r * 0.8 + tx * 2, q[i][1] + ny * r * 0.8 + ty * 2, "#6c3808", 1);
      put(q[i][0] + tx * 2.4 - 1, q[i][1] + ty * 2.4 - 1, hex("#ffeca0"));
    }
  }
  function hood() {
    const outer = spline([[23, 92], [21, 62], [28, 36], [46, 22], [68, 22], [80, 34], [72, 50], [62, 68], [60, 92]]);
    part(() => area(14, 20, 82, 94, WICK, (x, y) => {
      if (!inside(outer, x, y)) return null;
      const an = Math.atan2(y - 80, x - 58), d = Math.hypot(x - 58, y - 80);
      return weave(d * 1.0, an * 46, 0.66 - (x - 14) / 90 - (y - 20) / 240);
    }), "#2c1204");
    // ほろの内側
    part(() => poly(spline([[40, 90], [38, 66], [46, 46], [64, 34], [78, 36], [68, 52], [60, 68], [58, 90], [40, 90]]), M("#2c1004 #542408 #7c3c10 #a05818", "cloth"), 0.05, -0.6), "#2c1204");
    braid([[23, 92], [21, 62], [28, 36], [46, 22], [68, 22], [80, 34]], 4);
    braid([[34, 88], [31, 62], [41, 41], [62, 30], [79, 34]], 3);
  }
  function bedding() {
    // まくら
    part(() => ell(58, 80, 19, 12, LINEN, -0.2), "#545484");
    curve([[46, 80], [56, 84], [70, 80]], "#bcc0dc", 1);
    // 掛け布
    part(() => poly(spline([[68, 92], [72, 78], [88, 72], [110, 74], [132, 78], [144, 86], [142, 96], [68, 96], [68, 92]]), PINK, 0.08, 0.6), "#5c1434");
    curve([[78, 84], [96, 78], [116, 82], [132, 90]], "#c04c78", 2);
    curve([[80, 81], [96, 75], [114, 79]], "#ffecf4", 1);
    // 折り返し
    part(() => tube([[70, 94], [74, 82], [84, 73], [94, 71]], 4.4, 4.4, LINEN), "#545484");
    // 小花の刺繍
    for (const [x, y] of [[104, 82], [122, 86], [92, 88], [134, 92], [112, 91]]) {
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ell(x + dx, y + dy, 1.2, 1.2, "#ffffff");
      put(x, y, hex("#ffd040"));
    }
  }
  function basket() {
    const outline = spline([[17, 92], [42, 97], [80, 99], [118, 96], [145, 90], [140, 112], [128, 128], [100, 134], [56, 134], [32, 126], [21, 110], [17, 92]]);
    part(() => area(10, 86, 152, 136, WICK, (x, y) => {
      if (!inside(outline, x, y)) return null;
      const u = (x - 80) / 72, v = (y - 96) / 40;
      return weave(x + u * u * u * 8, y - u * u * 5, 0.68 - u * 0.24 - v * 0.34 - (u * u > 0.7 ? 0.08 : 0));
    }), "#2c1204");
    braid([[16, 91], [42, 98], [80, 100], [118, 97], [145, 89]], 4.4);
    braid([[25, 118], [50, 128], [80, 130], [114, 128], [136, 115]], 3.4);
    // 白いレースの縁
    for (let i = 0; i <= 19; i++) {
      const x = 21 + i * 6.35, u = (x - 82) / 70, y = 103 - u * u * 8;
      part(() => ell(x, y, 4.4, 5, LINEN), "#545484");
      ell(x, y + 1.6, 1.2, 1.2, "#8c8cb4");
    }
    part(() => tube([[18, 96], [42, 101], [80, 103], [118, 100], [144, 94]], 2.6, 2.6, LINEN), "#545484");
    for (let x = 23; x < 141; x += 5) { const u = (x - 82) / 70; put(x, 103 - u * u * 8, hex("#e8789c")); }
    // リボン
    part(() => {
      ell(72, 103, 7, 4.6, PINK, 0.35); ell(88, 103, 7, 4.6, PINK, -0.35);
      tube([[79, 104], [75, 112], [71, 118]], 2.6, 2, PINK); tube([[81, 104], [85, 112], [90, 117]], 2.6, 2, PINK);
    }, "#5c1434");
    part(() => ell(80, 103, 3.4, 3.4, PINK), "#5c1434");
  }
  function frameLegs() {
    for (const [x0, x1] of [[42, 34], [58, 58], [104, 104], [120, 130]]) part(() => cap(x0, 128, x1, 141, 3.4, 3, WOOD), "#1c0a02");
    part(() => cap(34, 140, 131, 140, 2.6, 2.6, WOOD), "#1c0a02");
  }
  function wheel(x, y, th, r) {
    part(() => ell(x, y, r, r, WOOD), "#140602");
    part(() => ell(x, y, r - 3.4, r - 3.4, M("#1c0a02 #3c1a06 #5c2c0c", "soft")), "#2a1006");
    for (let i = 0; i < 6; i++) { const t = th + i / 6 * TAU; part(() => cap(x, y, x + Math.cos(t) * (r - 3), y + Math.sin(t) * (r - 3), 1.6, 1.2, WOOD), "#1c0a02"); }
    part(() => ell(x, y, 3.4, 3.4, M("#8a5a14 #d8a02c #ffe680 #fffce0", "none", 1)), "#1c0a02");
  }
  // 車輪は回転角8段階を作り置き（左右の揺れは位置をずらすだけ）
  function wheels(key, pairs, k, sway, offset) {
    cached(key + k, () => { for (const [x, y, r] of pairs) wheel(x, y, k / 8 * TAU / 6 + offset, r); }, sway, 0);
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    const sway = Math.round(Math.sin(a) * 3), lift = Math.round(Math.abs(Math.sin(a)) * -1);
    const step = ((Math.round(Math.sin(a) * 3 / 11 / (TAU / 48)) % 8) + 8) % 8;
    // 奥の車輪
    wheels("far", [[48, 137, 10], [120, 137, 10]], step, sway, 0.5);
    cached("hood", hood, sway, lift);
    cached("bed", bedding, sway, lift);
    cached("basket", basket, sway, lift);
    cached("legs", frameLegs, sway, 0);
    wheels("near", [[34, 141, 13], [131, 141, 13]], step, sway, 0);
    // すやすやの印
    for (let k = 0; k < 2; k++) {
      const p = (f / 48 + k * 0.5) % 1, x = 104 + p * 30 + Math.sin(p * 8) * 2, y = 62 - p * 34, s = Math.round(4 + p * 4);
      if (p < 0.85) part(() => { path([[x, y], [x + s, y], [x, y + s], [x + s, y + s]], "#6c7cf0", 2); }, "#20206c");
    }
    // ころころの軌跡
    const v = Math.cos(a);
    if (Math.abs(v) > 0.6) {
      const s = v > 0 ? -1 : 1, x = s < 0 ? 23 + sway : 141 + sway;
      for (let k = 0; k < 2; k++) line(x + s * k * 3, 146 + k * 5, x + s * (k * 3 + 6), 146 + k * 5, "#b87c30", 1);
    }
    twinkle(f, 48, 6, 40 + sway, 34, 7);
    twinkle(f, 48, 22, 134 + sway, 94, 6);
    twinkle(f, 48, 36, 56 + sway, 76, 6, "#c8d8ff");
    return show();
  };
})();
return furn_wicker_bassinet_wheels_hi;
},
function(){
const dev_radio_direction_finder_hi = (() => {
  // 上部に輪っかアンテナが回る方向探知機　12fps
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  let g = data, lx = S, ly = S, hx = 0, hy = 0;
  const pool = [], layers = new Map(), hexes = new Map();
  const TAU = Math.PI * 2;
  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h !== "string") return h;
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感：明るさの増減
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.1 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2) + 2) % 2 < 0.34 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x + y * 0.12) * 0.5 + noise(x * 0.14, y * 0.04) * 5; return (((w % 2) + 2) % 2 < 0.3 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.09; },
    cloth: (x, y) => ((x | 0) % 3 === 0 ? -0.05 : 0.01) + ((y | 0) % 3 === 0 ? 0.03 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.15,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? 0.12 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.22,
    pores: (x, y) => (noise(x * 0.5, y * 0.5) > 0.73 ? -0.12 : 0.01) + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14
  };
  const textures = {};
  // 質感は画素ごとに一度だけ計算して覚えておく
  function texture(name) {
    let t = textures[name];
    if (!t) {
      const fn = TX[name], memo = new Float32Array(N).fill(9);
      t = textures[name] = (x, y) => { const i = y * S + x; if (memo[i] === 9) memo[i] = fn(x, y); return memo[i]; };
    }
    return t;
  }
  // 色の並び（暗→明）から段階色を作る
  function M(list, tex, spec) {
    const src = list.split(" ").map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); r[i] = mix(src[k], src[k + 1], i / 2 - k); }
    return { r, tex: texture(tex || "soft"), spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) / n * 0.8;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      g[y * S + x] = c;
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
    }
  }
  function get(x, y) { return x > 0 && y > 0 && x < S - 1 && y < S - 1 ? g[Math.round(y) * S + Math.round(x)] : 0; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    if (xa < lx) lx = xa;
    if (xb > hx) hx = xb;
    if (ya < ly) ly = ya;
    if (yb > hy) hy = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
  }
  function lambert(nx, ny, nz) { return (-0.5 * nx - 0.56 * ny + 0.66 * nz + 0.4) / 1.42; }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.7 && ny > 0.3 && nx > 0) t += 0.1;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1), flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), w = r0 + (r1 - r0) * s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = lambert(nx, ny, nz);
      if (d > 0.68 && ny > 0.3) t += 0.09;
      if (m.spec) { const h = -0.38 * nx - 0.45 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  // 面：左上が明るい勾配＋ふちの面取り
  const mask = new Uint8Array(N);
  function poly(p, m, bias, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, k = grad === undefined ? 0.5 : grad;
    const x0 = Math.max(1, Math.floor(a)), x1 = Math.min(S - 2, Math.ceil(c)), y0 = Math.max(1, Math.floor(b)), y1 = Math.min(S - 2, Math.ceil(d));
    const cuts = [];
    for (let y = y0; y <= y1; y++) {
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y)) cuts.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      cuts.sort((u, v) => u - v);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.max(x0, Math.ceil(cuts[i])), e = Math.min(x1, Math.floor(cuts[i + 1])); x <= e; x++) mask[y * S + x] = 1;
    }
    scan(x0, y0, x1, y1, (x, y) => {
      const i = y * S + x;
      if (!mask[i]) return 0;
      if (flat) return flat;
      let t = 0.55 + (bias || 0) + k * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!mask[i - S - 1]) t += 0.22;
      else if (!mask[i + 2 * S + 2]) t -= 0.18;
      return tone(m, t, x, y);
    });
    for (let y = y0; y <= y1; y++) mask.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 回転体：[[y, 半幅], ...] を左上光で陰影
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i > 0 ? i - 1 : 0], b = p[i], d = p[i + 1], e = p[i + 2 < p.length ? i + 2 : i + 1];
      for (let s = 0; s < 10; s++) {
        const t = s / 10, t2 = t * t, t3 = t2 * t;
        const h0 = -0.5 * t3 + t2 - 0.5 * t, h1 = 1.5 * t3 - 2.5 * t2 + 1, h2 = -1.5 * t3 + 2 * t2 + 0.5 * t, h3 = 0.5 * t3 - 0.5 * t2;
        out.push([h0 * a[0] + h1 * b[0] + h2 * d[0] + h3 * e[0], h0 * a[1] + h1 * b[1] + h2 * d[1] + h3 * e[1]]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 太さが変化する立体の管
  function tube(p, r0, r1, m) {
    const q = spline(p), n = q.length - 1;
    for (let i = 0; i < n; i += 3) {
      const j = Math.min(n, i + 3);
      cap(q[i][0], q[i][1], q[j][0], q[j][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * j / n, m);
    }
  }
  // 楕円の帯（a0..a1の範囲）
  function ring(cx, cy, rx, ry, th, m, rot, a0, a1) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + th, flat = typeof m === "string" ? hex(m) : 0;
    let bx0 = cx - R, by0 = cy - R, bx1 = cx + R, by1 = cy + R;
    if (a0 !== undefined) {
      bx0 = by0 = S; bx1 = by1 = 0;
      for (let i = 0; i <= 8; i++) {
        const t = a0 + (a1 - a0) * i / 8, p = Math.cos(t) * rx, q = Math.sin(t) * ry, x = cx + p * ca - q * sa, y = cy + p * sa + q * ca;
        bx0 = Math.min(bx0, x - th - 2); bx1 = Math.max(bx1, x + th + 2); by0 = Math.min(by0, y - th - 2); by1 = Math.max(by1, y + th + 2);
      }
    }
    scan(bx0, by0, bx1, by1, (x, y) => {
      const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
      const q = Math.sqrt(u * u / (rx * rx) + v * v / (ry * ry));
      if (q < 0.05) return 0;
      const len = Math.sqrt(u * u + v * v), d = (len - len / q) / (th / 2);
      if (d < -1 || d > 1) return 0;
      if (a0 !== undefined) {
        let an = Math.atan2(v / ry, u / rx);
        an = ((an - a0) % TAU + TAU) % TAU;
        if (an > a1 - a0) return 0;
      }
      if (flat) return flat;
      const nx = (x - cx) / (len || 1) * d, ny = (y - cy) / (len || 1) * d;
      let t = lambert(nx, ny, Math.sqrt(1 - d * d));
      if (m.spec) t += Math.pow(Math.max(0, Math.cos(Math.atan2(v, u) - 4)), 12) * 0.3 * m.spec;
      return tone(m, t, x, y);
    });
  }
  function ink(c) { return rgb(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 28 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品：別紙に描いてから輪郭を付けて重ねる（olで輪郭色指定、""で輪郭なし）
  function part(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(N), px = lx, py = ly, qx = hx, qy = hy;
    g = buf; lx = ly = S; hx = hy = 0; fn(); g = prev;
    const col = ol ? hex(ol) : 0;
    // 描いた範囲だけを走査する
    const x0 = Math.max(1, lx - 1), x1 = Math.min(S - 2, hx + 1), y0 = Math.max(1, ly - 1), y1 = Math.min(S - 2, hy + 1);
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (buf[i]) { g[i] = buf[i]; continue; }
        if (ol === "") continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
        if (n) g[i] = col || ink(n);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
    lx = Math.min(px, x0); ly = Math.min(py, y0); hx = Math.max(qx, x1); hy = Math.max(qy, y1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, fn, dx, dy) {
    let L = layers.get(key);
    if (!L) {
      const prev = g, buf = new Uint32Array(N);
      g = buf; fn(); g = prev;
      const idx = [];
      for (let i = 0; i < N; i++) if (buf[i]) idx.push(i);
      L = { buf, idx: Int32Array.from(idx) };
      layers.set(key, L);
    }
    const d = Math.round(dy || 0) * S + Math.round(dx || 0);
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k], j = i + d, x = j % S;
      if (j >= S && j < N - S && x > 0 && x < S - 1) g[j] = L.buf[i];
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe680");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, C); put(x + 1, y - 1, C); put(x - 1, y + 1, C); put(x + 1, y + 1, C); }
  }
  // at コマ目から10コマ光る
  function twinkle(f, len, at, x, y, r, c) {
    const t = ((f - at) % len + len) % len;
    if (t < 10) star(x, y, Math.round((r || 5) * Math.sin((t + 0.5) / 10 * Math.PI)), c);
  }
  // 湯気・冷気：太さがゆらぐ細い筋
  function show() { ctx.putImageData(img, 0, 0); return canvas; }
  function begin(frame, len) { data.fill(0); g = data; return ((frame % len) + len) % len; }

  const CASE = M("#12141c #222632 #363c4a #505868 #737c8c #a0a8b8", "speck", 0.8);
  const SILVER = M("#343a54 #5c6684 #8c98b4 #bcc8dc #e8f0fc #ffffff", "brush", 1);
  const DIAL = M("#a89c7c #d0c4a0 #ece2c4 #fcf6e0 #ffffff", "soft");
  const KNOB = M("#08080e #1c1c26 #34343f #54545f #84848f", "none", 1);
  const RED = M("#5c040c #9c0c14 #d82820 #ff6c50 #ffc0a8", "none", 1);
  function screw(x, y) { part(() => ell(x, y, 2.6, 2.6, SILVER), "#0c0e18"); line(x - 1, y + 1, x + 1, y - 1, "#343a54"); }
  function box() {
    for (const x of [30, 118]) part(() => poly([[x, 148], [x + 14, 148], [x + 12, 154], [x + 2, 154]], KNOB, 0.1), "#030408");
    part(() => poly([[18, 90], [34, 76], [152, 76], [136, 90]], CASE, 0.2, 0.3), "#05060c");
    part(() => poly([[136, 90], [152, 76], [152, 135], [136, 150]], CASE, -0.2, 0.3), "#05060c");
    part(() => poly([[18, 90], [136, 90], [136, 150], [18, 150]], CASE, 0.0, 0.35), "#05060c");
    line(19, 91, 135, 91, "#a0a8b8"); line(137, 90, 151, 77, "#737c8c");
    // 側面の放熱口
    for (let i = 0; i < 6; i++) line(140, 100 + i * 7, 148, 92 + i * 7, "#05060c", 2);
    for (const [x, y] of [[23, 95], [131, 95], [23, 145], [131, 145]]) screw(x, y);
    // 方位目盛り盤
    part(() => ell(52, 119, 27, 27, SILVER), "#05060c");
    part(() => ell(52, 119, 22.6, 22.6, DIAL), "#343a54");
    for (let i = 0; i < 36; i++) {
      const t = i / 36 * TAU, c = Math.cos(t), s = Math.sin(t), l = i % 9 === 0 ? 15 : i % 3 === 0 ? 17.6 : 19.6;
      line(52 + c * l, 119 + s * l, 52 + c * 21.4, 119 + s * 21.4, "#3c3428");
    }
    for (const [dx, dy] of [[0, -12], [12, 0], [0, 12], [-12, 0]]) ell(52 + dx, 119 + dy, 1.6, 1.6, dy < 0 ? "#d82820" : "#3c3428");
    // 信号計の窓
    part(() => poly([[86, 97], [128, 97], [128, 116], [86, 116]], M("#04140c #082818 #0c3c24", "none"), 0.05), "#8c98b4");
    // つまみと端子
    for (const x of [94, 118]) {
      part(() => ell(x, 133, 9, 9, KNOB), "#05060c");
      part(() => ell(x, 132, 5.6, 5.6, SILVER), "#1c1c26");
    }
    for (const x of [106]) { part(() => ell(x, 144, 2.8, 2.8, RED), "#05060c"); }
    // 把手
    part(() => tube([[36, 76], [38, 68], [54, 66], [56, 75]], 2.4, 2.4, SILVER), "#0c0e18");
    // 軸受け
    part(() => ell(94, 80, 15, 5.4, SILVER), "#0c0e18");
  }
  // アンテナは向きごとに作り置き
  function antenna(turn) {
    const lx = 94, ly = 42, w = Math.max(7, Math.abs(Math.cos(turn)) * 34);
    // 支柱と輪っかアンテナ
    part(() => cap(lx, 79, lx, 70, 4.4, 3.4, SILVER), "#0c0e18");
    const th = 3 + Math.abs(Math.sin(turn)) * 4.6, side = Math.sin(turn) * 5;
    if (Math.abs(side) > 0.8) part(() => ring(lx - side, ly, w, 28, 6.4, CASE), "#05060c");
    part(() => {
      ring(lx, ly, w, 28, 6.4, SILVER);
      cap(lx, ly + 26, lx, ly + 32, 4.6, 4.6, SILVER);
    }, "#0c0e18");
    // 同調用の十字桟
    part(() => cap(lx - w + 2, ly, lx + w - 2, ly, 1.8, 1.8, SILVER), "#0c0e18");
    part(() => cap(lx, ly - 26, lx, ly + 26, 1.4, 1.4, SILVER), "#0c0e18");
    part(() => ell(lx, ly, 4.6, 4.6, SILVER), "#0c0e18");
    part(() => ell(lx, ly - 30, 3.8, 3.8, RED), "#24020a");
    put(lx - 1, ly - 32, hex("#ffffff"));
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("box", box);
    const turn = Math.sin(a) * 1.15;
    const w = Math.max(7, Math.abs(Math.cos(turn)) * 34);
    const lx = 94, ly = 42;
    // 受信電波
    for (let k = 0; k < 3; k++) {
      const p = (f / 24 + k / 3) % 1, r = 40 + (1 - p) * 18;
      const c = p > 0.66 ? "#1c6cd8" : p > 0.33 ? "#38a0f0" : "#74c8fc";
      if (p > 0.08) { ring(lx, ly, r, r * 0.92, 1.8, c, 0, -0.38, 0.38); ring(lx, ly, r, r * 0.92, 1.8, c, 0, Math.PI - 0.38, Math.PI + 0.38); }
    }
    const step = Math.round(turn / 0.115);
    cached("loop" + step, () => antenna(step * 0.115));
    // 方位針：行き過ぎてから、ぴたりと指す
    const goal = -Math.PI / 2 + turn;
    const wob = Math.sin(a * 5) * 0.12 * Math.max(0, Math.cos(a));
    const t = goal + wob, c = Math.cos(t), s = Math.sin(t);
    part(() => poly([[52 + c * 19, 119 + s * 19], [52 - s * 3.4, 119 + c * 3.4], [52 + s * 3.4, 119 - c * 3.4]], RED, 0.08, 0.3), "#3c040c");
    poly([[52 - c * 12, 119 - s * 12], [52 - s * 3, 119 + c * 3], [52 + s * 3, 119 - c * 3]], "#343a54");
    part(() => ell(52, 119, 3.6, 3.6, SILVER), "#1c1c26");
    // 信号の強さ
    const level = Math.round(2 + Math.abs(Math.cos(turn - 0.5)) * 4 + Math.sin(a * 6) * 0.6);
    for (let i = 0; i < 6; i++) {
      const x = 90 + i * 6, h = 4 + i * 2;
      const c2 = i < level ? (i < 4 ? "#3ce470" : "#ffd040") : "#14482c";
      for (let y = 113 - h; y < 113; y++) for (let k = 0; k < 4; k++) put(x + k, y, hex(c2));
    }
    // つまみの指標
    for (const [x, ph] of [[94, 0], [118, 1.6]]) { const k = Math.sin(a + ph) * 1.6 - 1.6; line(x, 132, x + Math.cos(k) * 5, 132 + Math.sin(k) * 5, "#08080e", 2); }
    put(105, 143, hex(f % 16 < 8 ? "#ffffff" : "#ff6c50"));
    twinkle(f, 48, 4, lx - w * 0.7, ly - 19, 7, "#b8dcff");
    twinkle(f, 48, 22, 38, 106, 6);
    twinkle(f, 48, 36, 140, 80, 5);
    return show();
  };
})();
return dev_radio_direction_finder_hi;
}
]);
