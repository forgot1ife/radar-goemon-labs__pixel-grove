window.pixelBatch("6571-hi",[
function(){
const round_cob_cottage_hi = (() => {
  // 丸壁と草屋根の土壁小屋　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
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
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  // 角丸の板。bev は面取り幅
  function rr(x0, y0, w, h, r, m, bev) {
    const flat = typeof m === "object" ? 0 : C(m), x1 = x0 + w - 1, y1 = y0 + h - 1, B = bev === undefined ? 3 : bev;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || y < y0 || x > x1 || y > y1) return 0;
      const ex = x - Math.max(x0 + r, Math.min(x1 - r, x)), ey = y - Math.max(y0 + r, Math.min(y1 - r, y));
      const d = Math.hypot(ex, ey);
      if (d > r + 0.35) return 0;
      if (flat) return flat;
      const l = x - x0, rt = x1 - x, up = y - y0, dn = y1 - y;
      let e = Math.min(l, rt, up, dn), nx = 0, ny = 0;
      if (ex && ey) { e = Math.min(e, r - d); nx = ex / d; ny = ey / d; }
      else if (e === up) ny = -1; else if (e === l) nx = -1; else if (e === dn) ny = 1; else nx = 1;
      let t = 0.66 - 0.2 * (up / h) - 0.1 * (l / w);
      if (e < B) t += (1 - e / (B + 0.5)) * (-0.26 * nx - 0.36 * ny);
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const PLASTER = M("8c7c78 b4a494 d4c6b0 ece0c8 faf2de fffdf2", TX.grain, 0.3);
  const GRASS = M("0e3814 185420 28742a 3c9632 62b83c 92d64c c8ee74", TX.grain);
  const BLUE = M("0c1c5c 143490 2054c4 3480e8 5cacfc a8dcff", TX.woodv, 0.6);
  const STONE = M("484454 68647a 8c88a0 b0acc0 d4d0e0", TX.stone);
  const WOOD = M("3c1c10 5c3018 824a24 aa6a34 d0904c", TX.wood);
  const WARM = M("d87c10 f4a820 ffcc40 ffe880 fffbd0", null);
  const BRICK = M("5c2018 883424 b44c30 d86c44 f09468", TX.stone);
  function flower(x, y, c, r) {
    part(() => { for (let k = 0; k < 5; k++) ell(x + Math.cos(k * 1.257 - 1.57) * r, y + Math.sin(k * 1.257 - 1.57) * r, r * 0.7, r * 0.7, c); }, "#3c2438");
    ell(x, y, r * 0.55, r * 0.55, "#ffcc20"); px(x - 1, y - 1, "#fff6a0");
  }
  function scene(f, t) {
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 48) / 48;
      const x = 109 + u * 24 + Math.sin(u * 7 + i) * 3, y = 36 - u * 22;
      const r = (3 + u * 6) * Math.min(1, (1 - u) * 2.6);
      if (r > 1) part(() => { ell(x, y, r, r * 0.85, M("b8bcd4 d8dcec f0f2fa ffffff")); ell(x + r * 0.7, y + 1, r * 0.6, r * 0.55, M("b8bcd4 d8dcec f0f2fa ffffff")); }, "#7c80a0");
    }
    cache("house", () => {
      part(() => poly([[100, 44], [118, 40], [118, 72], [100, 72]], BRICK), "#2c0c08");
      part(() => rr(97, 37, 25, 7, 2, STONE, 2), "#1c1828");
      for (let y = 49; y < 70; y += 6) { line(101, y, 117, y - 2, "#5c2018"); line(106 + (y % 12 ? 4 : 0), y, 106 + (y % 12 ? 4 : 0), y + 5, "#5c2018"); }
      part(() => ell(82, 144, 70, 9, GRASS), "#0a2a10");
      part(() => scan(28, 60, 136, 143, (x, y) => {
        const u = (x - 82) / (47 + 6 * Math.sin(Math.max(0, Math.min(1, (y - 60) / 82)) * Math.PI * 0.8));
        if (u < -1 || u > 1 || y < 66 || y > 136 + 6 * Math.sqrt(1 - u * u)) return 0;
        let v = 0.2 + 0.66 * Math.max(0, Math.cos((u + 0.38) * 1.25)) - Math.max(0, 80 - y) / 60 + (noise(x * 0.11, y * 0.11) - 0.5) * 0.2;
        if (u > 0.88) v += 0.1;
        return tone(PLASTER, v, x, y);
      }), "#3c2c34");
      const roof = (x, y) => {
        const u = (x - 82) / 62, v = (78 - y) / 50;
        const edge = 76 + Math.sin(x * 0.42) * 3 + noise(x * 0.3, 3) * 6 + u * u * 4;
        if (u * u + (v > 0 ? v * v : 0) > 1 || y > edge) return 0;
        const nz = Math.sqrt(Math.max(0, 1 - u * u - Math.max(0, v) * Math.max(0, v)));
        let val = 0.16 + 0.66 * Math.max(0, -0.46 * u - 0.56 * v * -0.2 + 0.5 * v + 0.5 * nz);
        const blade = noise(x * 0.75, y * 0.22) - 0.5;
        val += blade * 0.4;
        if (y > edge - 3) val -= 0.2;
        return tone(GRASS, val, x, y);
      };
      part(() => scan(18, 26, 146, 90, roof), "#0a2a10");
      for (let i = 0; i < 46; i++) {
        const x = 28 + hash(i, 51) * 108, y = 34 + hash(i, 53) * 38;
        if (roof(Math.round(x), Math.round(y)) && roof(Math.round(x), Math.round(y) - 4)) { line(x, y, x - 1, y - 3, "#c8ee74"); line(x + 1, y, x + 3, y - 3, "#62b83c"); }
      }
      for (const p of [[46, 56, "#ffffff", 3.6], [66, 39, "#ff86b4", 3.8], [95, 54, "#ffffff", 3.2], [125, 67, "#ffd030", 3], [73, 64, "#c89cff", 3], [34, 72, "#ff86b4", 2.8], [113, 58, "#c89cff", 3.2], [86, 34, "#ffd030", 2.8], [54, 72, "#ffd030", 2.4]]) flower(p[0], p[1], p[2], p[3]);
      const door = (cx, cy, r, m, e) => part(() => { ell(cx, cy, r, r, m); rr(cx - r, cy, r * 2 + 1, 139 - cy, 1, m, 2); }, e);
      door(72, 110, 20, STONE, "#1c1828");
      for (let k = 0; k <= 8; k++) { const a = Math.PI + k * Math.PI / 8; line(72 + Math.cos(a) * 16, 110 + Math.sin(a) * 16, 72 + Math.cos(a) * 20, 110 + Math.sin(a) * 20, "#484454"); }
      door(72, 111, 15, BLUE, "#08103c");
      for (const x of [64, 72, 80]) line(x, 100, x, 138, "#143490");
      for (const y of [108, 128]) { rr(58, y, 17, 4, 1, M("141828 303850 58607c"), 1); for (let x = 60; x < 74; x += 5) px(x, y + 1, "#c0c8e0"); }
      part(() => ell(81, 120, 3, 3, M("6a3c0a cc9418 ffdc5c fff4b0", null, 1)), "#2c1404");
      part(() => ell(110, 104, 14, 14, WOOD), "#2c140a");
      part(() => ell(110, 104, 10, 10, WARM), "#5c3018");
      line(110, 94, 110, 114, "#824a24", 2); line(100, 104, 120, 104, "#824a24", 2);
      px(106, 99, "#ffffff"); px(105, 100, "#ffffff"); px(105, 99, "#ffffff");
      part(() => rr(94, 119, 33, 8, 2, WOOD, 2), "#2c140a");
      for (let k = 0; k < 6; k++) { part(() => ell(97 + k * 5.4, 118, 3.4, 2.8, GRASS), "#0a2a10"); ell(97 + k * 5.4, 116 + k % 2, 1.6, 1.6, k % 2 ? "#ff6488" : "#ffffff"); }
      for (const s of [[68, 143, 11, 3.6], [62, 149, 13, 3.6], [72, 154, 9, 2.6]]) part(() => ell(s[0], s[1], s[2], s[3], STONE), "#1c1828");
      for (const s of [[31, 135, 13, 10], [132, 137, 14, 9], [43, 141, 9, 7]]) part(() => ell(s[0], s[1], s[2], s[3], GRASS), "#0a2a10");
      flower(27, 132, "#ff86b4", 3); flower(36, 139, "#ffffff", 2.8); flower(136, 133, "#ffd030", 3); flower(127, 141, "#c89cff", 2.8);
    });
    ell(110, 104, 2.6 + Math.sin(t * 2), 2.6 + Math.sin(t * 2), "#fffbd0");
    const bx = 25 + Math.sin(t) * 6, by = 90 + Math.sin(t * 2) * 6, w = f % 6 < 3 ? 1 : 0.45;
    part(() => {
      for (const k of [-1, 1]) {
        poly([[bx, by], [bx + k * 9 * w, by - 7], [bx + k * 11 * w, by - 2], [bx + k * 6 * w, by + 1]], "#ff7ab0");
        poly([[bx, by], [bx + k * 7 * w, by + 1], [bx + k * 6 * w, by + 6], [bx + k * 2 * w, by + 5]], "#c060e0");
        ell(bx + k * 7 * w, by - 3, 1.4 * w, 1.4, "#fff0f8");
      }
    }, "#4c1440");
    line(bx, by - 3, bx, by + 4, "#2c1020", 2); line(bx, by - 3, bx - 3, by - 7, "#2c1020"); line(bx, by - 3, bx + 3, by - 7, "#2c1020");
    glint(50, 46, 5 * pulse(f, 6, 11, 13, 19), "#ffffff", "#3c9632");
    glint(116, 98, 4 * pulse(f, 30, 34, 36, 41));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return round_cob_cottage_hi;
},
function(){
const jade_flute_wand_hi = (() => {
  // 翡翠の横笛型ワンド装備　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  // 角丸の板。bev は面取り幅
  function rr(x0, y0, w, h, r, m, bev) {
    const flat = typeof m === "object" ? 0 : C(m), x1 = x0 + w - 1, y1 = y0 + h - 1, B = bev === undefined ? 3 : bev;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || y < y0 || x > x1 || y > y1) return 0;
      const ex = x - Math.max(x0 + r, Math.min(x1 - r, x)), ey = y - Math.max(y0 + r, Math.min(y1 - r, y));
      const d = Math.hypot(ex, ey);
      if (d > r + 0.35) return 0;
      if (flat) return flat;
      const l = x - x0, rt = x1 - x, up = y - y0, dn = y1 - y;
      let e = Math.min(l, rt, up, dn), nx = 0, ny = 0;
      if (ex && ey) { e = Math.min(e, r - d); nx = ex / d; ny = ey / d; }
      else if (e === up) ny = -1; else if (e === l) nx = -1; else if (e === dn) ny = 1; else nx = 1;
      let t = 0.66 - 0.2 * (up / h) - 0.1 * (l / w);
      if (e < B) t += (1 - e / (B + 0.5)) * (-0.26 * nx - 0.36 * ny);
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 斜めに走るつや。範囲内の明るい画素だけを持ち上げる
  function sweep(pos, w, x0, y0, x1, y1, amt) {
    const white = C("#fff8e0");
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x, c = cur[i];
      if (!c) continue;
      const d = Math.abs(x + y * 0.55 - pos);
      if (d < w && (c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 190) cur[i] = mix(c, white, (amt || 0.45) * (d < w * 0.45 ? 1 : 0.5));
    }
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const JADE = M("04382c 086048 108c64 28b884 58dca4 98f4c8 e0fff0", null, 2);
  const GOLD = M("6a3c0a 9c640e cc9418 f0c030 ffdc5c fff4b0", null, 1.6);
  const RED = M("5c0818 8c1024 c01c30 ec3840 ff6c5c ffa894", TX.grain, 1);
  const X0 = 40, Y0 = 128, X1 = 110, Y1 = 50;
  const L = Math.hypot(X1 - X0, Y1 - Y0), DX = (X1 - X0) / L, DY = (Y1 - Y0) / L;
  function P(d, o) { return [X0 + DX * d - DY * o, Y0 + DY * d + DX * o]; }
  function ring(d, r, w) { const a = P(d, -r), b = P(d, r); part(() => cap(a[0], a[1], b[0], b[1], w, w, GOLD), "#3c2004"); }
  function note(x, y, s, type, c, e) {
    part(() => {
      ell(x, y, 3.8 * s, 3 * s, c, -0.4);
      line(x + 3 * s, y, x + 3 * s, y - 11 * s, c, 2);
      if (type) { ell(x + 10 * s, y - 2 * s, 3.8 * s, 3 * s, c, -0.4); line(x + 13 * s, y - 2 * s, x + 13 * s, y - 13 * s, c, 2); line(x + 3 * s, y - 11 * s, x + 13 * s, y - 13 * s, c, 3); }
      else curve([[x + 3 * s, y - 11 * s], [x + 7 * s, y - 8 * s], [x + 7 * s, y - 4 * s]], c, 2);
      px(x - 1, y - 1, "#e8fff0");
    }, e);
  }
  function scene(f, t) {
    cache("flute", () => {
      const a = P(2, 0), b = P(L - 4, 0);
      part(() => scan(30, 36, 124, 146, (x, y) => {
        const d = (x - X0) * DX + (y - Y0) * DY, o = -(x - X0) * DY + (y - Y0) * DX;
        if (d < 0 || d > L || Math.abs(o) > 7.6) return 0;
        const v = o / 8;
        const vein = noise(d * 0.09, o * 0.3), cloud = noise(d * 0.05 + 7, o * 0.12);
        let val = 0.16 + 0.54 * Math.max(0, Math.cos((v + 0.42) * 1.3)) + (cloud - 0.5) * 0.34;
        if (Math.abs(vein - 0.55) < 0.035) val += 0.2;
        if (Math.abs(v + 0.45) < 0.11) val += 0.3;
        if (v > 0.74) val += 0.16;
        return tone(JADE, val, x, y);
      }), "#021c18");
      for (const d of [42, 55, 68, 81]) { const p = P(d, 0.5); ell(p[0], p[1], 3.6, 3.2, "#086048"); ell(p[0], p[1] + 0.3, 2.6, 2.3, "#021c18"); arc(p[0], p[1], 3.6, 3.2, 0.2, 2.2, "#98f4c8"); }
      const m = P(99, 0); ell(m[0], m[1], 4.4, 3.8, "#086048"); ell(m[0], m[1], 3, 2.6, "#021c18");
      ring(4, 8, 3.2); ring(18, 8, 2); ring(25, 8, 2); ring(L - 8, 8.6, 3.4);
      const h = P(L + 8, 0);
      part(() => { for (const s of [-1, 1]) { const q = P(L + 4, s * 10), r = P(L + 17, s * 8); cap(q[0], q[1], r[0], r[1], 3.4, 1.4, GOLD); } ell(P(L, 0)[0], P(L, 0)[1], 7, 7, GOLD); }, "#3c2004");
      part(() => ell(h[0], h[1], 9, 9, M("0c7c5c 18b47c 48e4a0 98ffc8 e8fff4", null, 2)), "#04382c");
      ell(h[0] - 3, h[1] - 3, 2.4, 2.4, "#ffffff");
    });
    const sw = Math.sin(t) * 0.3, k = P(16, 8);
    const knot = [k[0] + 4 + Math.sin(sw) * 12, k[1] + 4 + Math.cos(sw) * 12];
    line(k[0], k[1], knot[0], knot[1], "#8c1024", 3); line(k[0], k[1], knot[0], knot[1], "#ff6c5c");
    for (let i = -4; i <= 4; i++) {
      const s2 = Math.sin(t - 0.8) * 0.34;
      curve([[knot[0] + i * 0.8, knot[1] + 4], [knot[0] + i * 1.6 + s2 * 8, knot[1] + 13], [knot[0] + i * 2.1 + s2 * 18, knot[1] + 19 - Math.abs(i) * 0.6]], i % 2 ? "#c01c30" : "#ec3840", 2);
    }
    part(() => ell(knot[0], knot[1], 5.4, 5, RED), "#3c0410");
    part(() => rr(knot[0] - 4, knot[1] + 3, 9, 4, 1, GOLD, 1), "#3c2004");
    const h = P(L + 8, 0);
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, q = u * 7 - t * 2;
      pts.push([h[0] + Math.cos(q) * (6 + u * 16) * 0.9, h[1] - u * 19 + Math.sin(q) * 5]);
    }
    for (let i = 0; i < 40; i++) if ((i + f) % 4 < 2) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], i < 20 ? "#28c884" : "#88e8b0", i < 24 ? 2 : 1);
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = h[0] + Math.sin(u * 6 + i * 2) * (8 + u * 14) - u * (i === 1 ? 44 : 10) + (i === 2 ? u * 14 : 0), y = h[1] - 6 - u * (i === 1 ? 4 : 9);
      const s = Math.min(1, u * 4, (1 - u) * 3);
      if (s > 0.3) note(x - 4, y + 2, s * 0.95, i === 1, ["#20b070", "#38c858", "#10a898"][i], "#04382c");
    }
    for (let i = 0; i < 16; i++) {
      const u = ((f + i * 3) % 48) / 48, q = u * 9 + i * 1.7;
      const x = h[0] + Math.cos(q) * (10 + u * 18), y = h[1] + Math.sin(q) * 7 - u * 18;
      if (u < 0.85) { px(x, y, i % 3 ? "#20c080" : "#f0b830"); px(x + 1, y, i % 3 ? "#70f0b0" : "#ffe880"); if (u < 0.45) px(x, y - 1, "#e8fff0"); }
    }
    sweep(((f * 6) % 288) - 20, 6, 28, 36, 124, 146, 0.6);
    glint(h[0] + 7, h[1] - 5, 7 * pulse(f, 8, 13, 15, 22), "#ffffff", "#108c64");
    glint(P(50, -7)[0], P(50, -7)[1], 5 * pulse(f, 28, 33, 35, 41), "#ffffff", "#108c64");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return jade_flute_wand_hi;
},
function(){
const blooming_cherry_bud_hi = (() => {
  // ほころぶ桜の紅いつぼみ枝　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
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
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const BARK = M("1c0c10 30161a 4a2424 683832 885244 aa745c", null, 0.4);
  const PINK = M("6c0c38 981850 c42c6c e44c88 f878a6 ffacc8", TX.soft, 1.2);
  const PETAL = M("c0407c e46c9c f894b8 ffb8d0 ffd8e6 fff2f7", TX.soft, 0.5);
  const CALYX = M("3c1420 682430 94404a b86060", null, 0.6);
  const LEAF = M("2c4c14 48701c 6c9828 98c040 c4e070", TX.grain);
  function limb(pts, r0, r1) {
    const sp = spline(pts);
    part(() => { for (let i = 0; i < sp.length - 1; i++) { const u = i / (sp.length - 1), r = r0 + (r1 - r0) * u; cap(sp[i][0], sp[i][1], sp[i + 1][0], sp[i + 1][1], r, r, BARK); } }, "#10040a");
    for (let i = 3; i < sp.length - 2; i += 5) {
      const r = r0 + (r1 - r0) * i / sp.length;
      if (r > 2.6) { line(sp[i][0] - r * 0.6, sp[i][1] - r * 0.6, sp[i][0] + r * 0.2, sp[i][1] + r * 0.1, "#aa745c"); line(sp[i][0] - r * 0.4, sp[i][1] - r * 0.6 + 2, sp[i][0] + r * 0.4, sp[i][1] + 2, "#1c0c10"); }
    }
  }
  function bud(x, y, a, r, sway) {
    const q = a + sway, ux = Math.sin(q), uy = -Math.cos(q);
    const bx = x + ux * 10, by = y + uy * 10;
    line(x, y, bx, by, "#30161a", 4); line(x, y, bx, by, "#68702c", 2);
    const cx = bx + ux * r * 0.9, cy = by + uy * r * 0.9;
    part(() => ell(cx, cy, r * 0.88, r * 1.08, PINK, q), "#4c0428");
    curve([[cx - uy * r * 0.5, cy + ux * r * 0.5], [cx + ux * r * 0.3, cy + uy * r * 0.3], [cx + ux * r * 0.95, cy + uy * r * 0.95]], "#981850");
    ell(cx - r * 0.3, cy - r * 0.35, r * 0.18, r * 0.24, "#ffd8e6", q);
    part(() => {
      ell(bx + ux * 1, by + uy * 1, r * 0.5, r * 0.42, CALYX, q);
      for (const s of [-1, 0, 1]) cap(bx - uy * s * r * 0.35, by + ux * s * r * 0.35, bx + ux * r * 0.9 - uy * s * r * 0.75, by + uy * r * 0.9 + ux * s * r * 0.75, r * 0.2, 0.5, CALYX);
    }, "#24080e");
  }
  function petal(cx, cy, a, len, wid, sq, e) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [cx + u * c - v * s, cy + (u * s + v * c) * sq];
    const shape = spline([P(0, 0), P(len * 0.4, -wid * 0.8), P(len * 0.82, -wid), P(len, -wid * 0.45), P(len * 0.84, 0), P(len, wid * 0.45), P(len * 0.82, wid), P(len * 0.4, wid * 0.8), P(0, 0)]).filter((p, i) => i % 3 === 0);
    part(() => poly(shape, PETAL, (x, y) => {
      const d = Math.hypot(x - cx, (y - cy) / sq) / len;
      return 0.24 + d * 0.66 - ((x - cx) + (y - cy)) / (len * 9) + e;
    }), "#8c1c54");
    const tip = P(len * 0.66, 0);
    curve([P(len * 0.2, 0), P(len * 0.45, -1), tip], "#f894b8");
    for (const v of [-0.4, 0.4]) { const q = P(len * 0.56, wid * v); line(P(len * 0.22, 0)[0], P(len * 0.22, 0)[1], q[0], q[1], "#f894b8"); }
  }
  function scene(f, t) {
    const step = Math.round(Math.sin(t) * 3), sway = step * 0.023;
    cache("branch", () => {
      limb([[20, 145], [35, 128], [52, 116], [70, 98], [84, 86], [96, 68], [112, 58], [126, 38]], 8.6, 2.4);
      limb([[52, 117], [44, 98], [34, 86], [30, 72]], 4.4, 2);
      limb([[72, 97], [94, 102], [112, 96], [125, 100]], 4.2, 1.8);
      limb([[94, 72], [84, 54], [70, 46], [64, 34]], 3.6, 1.8);
      ell(46, 122, 3, 4, "#30161a"); ell(45, 121, 1.4, 2, "#885244");
      for (const l of [[30, 130, 20, 136], [113, 97, 120, 110], [85, 56, 96, 48]]) {
        const mx = (l[0] + l[2]) / 2, my = (l[1] + l[3]) / 2, dx = l[2] - l[0], dy = l[3] - l[1];
        part(() => poly([[l[0], l[1]], [mx - dy * 0.32, my + dx * 0.32], [l[2], l[3]], [mx + dy * 0.32, my - dx * 0.32]], LEAF), "#14280a");
        line(l[0], l[1], mx + dx * 0.3, my + dy * 0.3, "#48701c");
      }
    });
    cache("buds" + step, () => {
    bud(30, 73, -0.35, 9.5, sway);
    bud(32, 84, -1.3, 7, -sway);
    bud(64, 36, -0.2, 8.5, -sway * 1.2);
    bud(71, 47, -1.1, 6.5, sway);
    bud(125, 40, 0.45, 9, sway * 1.3);
    bud(114, 56, 1.35, 7.5, -sway);
    bud(124, 100, 1.5, 9, sway);
    bud(108, 97, 2.6, 6, -sway * 1.4);
    });
    const open = 0.5 + 0.5 * Math.sin(t);
    const fx = 76 + Math.sin(t) * 1.2, fy = 87;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * TAU / 5 + Math.sin(t + i * 1.3) * 0.05;
      petal(fx, fy, a, 26 + open * 5, 11 + open * 3, 0.9, (i === 0 || i === 4 ? 0.08 : i === 2 ? -0.08 : 0));
    }
    part(() => ell(fx, fy, 6, 5, M("8c1c48 c4346c e8609c")), "#6c0c38");
    for (let i = 0; i < 11; i++) {
      const a = i * TAU / 11 + 0.3, r = (9 + (i % 3) * 3) * (0.8 + open * 0.3);
      const x = fx + Math.cos(a) * r, y = fy + Math.sin(a) * r * 0.8 - 2;
      line(fx, fy, x, y, "#e44c88");
      part(() => ell(x, y, 1.6, 1.6, "#ffd820"), "#a85c08");
    }
    ell(fx, fy, 2, 2, "#b8e060");
    bud(92, 76, 1.0, 7, sway);
    for (let i = 0; i < 18; i++) {
      const u = ((f + i * 8) % 48) / 48;
      const x = 30 + hash(i, 61) * 106 + Math.sin(u * TAU + i) * 5, y = 24 + hash(i, 63) * 76 + u * 36;
      const s = Math.sin(u * Math.PI);
      if (s < 0.3) continue;
      const c = i % 2 ? "#f0a030" : "#f060a0";
      px(x, y, c); px(x + 1, y, c);
      if (s > 0.75) { px(x, y - 1, "#ffd868"); px(x, y + 1, "#ffd868"); px(x - 1, y, "#ffd868"); }
    }
    const u = f / 48;
    petal(116 + Math.sin(t * 2) * 6 + u * 10, 112 + u * 30, t * 1.0 + 0.6, 9 * Math.min(1, u * 6, (1 - u) * 6) + 1, 4.4, 0.7, 0.1);
    glint(56, 70, 6 * pulse(f, 8, 13, 15, 21), "#ffffff", "#e44c88");
    glint(132, 76, 4 * pulse(f, 28, 33, 34, 40), "#ffffff", "#e44c88");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return blooming_cherry_bud_hi;
},
function(){
const wooden_yarn_swift_hi = (() => {
  // 傘のように広がる木製かせくり　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  // 角丸の板。bev は面取り幅
  function rr(x0, y0, w, h, r, m, bev) {
    const flat = typeof m === "object" ? 0 : C(m), x1 = x0 + w - 1, y1 = y0 + h - 1, B = bev === undefined ? 3 : bev;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || y < y0 || x > x1 || y > y1) return 0;
      const ex = x - Math.max(x0 + r, Math.min(x1 - r, x)), ey = y - Math.max(y0 + r, Math.min(y1 - r, y));
      const d = Math.hypot(ex, ey);
      if (d > r + 0.35) return 0;
      if (flat) return flat;
      const l = x - x0, rt = x1 - x, up = y - y0, dn = y1 - y;
      let e = Math.min(l, rt, up, dn), nx = 0, ny = 0;
      if (ex && ey) { e = Math.min(e, r - d); nx = ex / d; ny = ey / d; }
      else if (e === up) ny = -1; else if (e === l) nx = -1; else if (e === dn) ny = 1; else nx = 1;
      let t = 0.66 - 0.2 * (up / h) - 0.1 * (l / w);
      if (e < B) t += (1 - e / (B + 0.5)) * (-0.26 * nx - 0.36 * ny);
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const WOOD = M("4a2414 6e3a1c 985826 c07c36 dea452 f2cc80 ffe8ac", TX.grain, 0.8);
  const DKW = M("2c140a 44200e 603214 7e461c 9c5c28", TX.grain);
  const YARN = M("4c0414 780a1e a8142a d42a34 f44c48 ff8070 ffb8a0", null, 0.8);
  const BRASS = M("6a3c0a 9c640e cc9418 f0c030 ffdc5c fff4b0", null, 1.6);
  const CX = 78, TY = 38, MY = 76, BY = 112, RM = 58, RH = 13, K = 0.3, NS = 8;
  function ringPt(a, r, y) { return [CX + Math.cos(a) * r, y + Math.sin(a) * r * K, Math.sin(a)]; }
  function slat(a, b, front) {
    part(() => cap(a[0], a[1], b[0], b[1], front ? 3 : 2.3, front ? 3 : 2.3, front ? WOOD : DKW), "#1c0c06");
    if (front) line(a[0] - 1, a[1], b[0] - 1, b[1], "#f2cc80");
  }
  function yarnArc(a0, a1, rot, front) {
    const rows = [-7, -3.5, 0, 3.5, 7];
    part(() => {
      for (let j = 0; j < 5; j++) {
        const p = [];
        for (let i = 0; i <= 30; i++) {
          const a = a0 + (a1 - a0) * i / 30;
          const q = ringPt(a, RM + 2 - Math.abs(j - 2) * 0.8, MY + rows[j] + Math.sin((a - rot) * NS + j * 1.7) * 1.3);
          p.push(q);
        }
        for (let i = 0; i < 30; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 2.1, 2.1, front ? YARN : M("2c020c 4c0414 780a1e a8142a"));
      }
    }, "#2c020c");
    for (let i = 0; i < 48; i++) {
      let a = rot + i * TAU / 48;
      a = ((a % TAU) + TAU) % TAU;
      if (a < a0 || a > a1) continue;
      const j = (i % 6) % 5, q = ringPt(a, RM + 3, MY + rows[j]), r = ringPt(a + 0.07, RM + 3, MY + rows[j] + 2);
      line(q[0], q[1], r[0], r[1], front ? (i % 2 ? "#ffb8a0" : "#780a1e") : "#4c0414");
    }
  }
  function swift(rot) {
    const step = TAU / NS;
      const tops = [], mids = [], bots = [];
    for (let i = 0; i < NS; i++) {
      const a = rot + i * step;
      mids.push(ringPt(a, RM, MY));
      tops.push(ringPt(a + step / 2, RH, TY));
      bots.push(ringPt(a + step / 2, RH, BY));
    }
    const bars = [];
    for (let i = 0; i < NS; i++) {
      const n = (i + 1) % NS;
      for (const h of [tops, bots]) {
        bars.push([h[i], mids[i]]);
        bars.push([h[i], mids[n]]);
      }
    }
    yarnArc(Math.PI, TAU, rot, false);
    for (const b of bars) if (b[0][2] + b[1][2] <= 0.05) slat(b[0], b[1], false);
    cache("pole", () => {
      part(() => cap(CX, 20, CX, 138, 4.6, 4.6, WOOD), "#1c0c06");
      part(() => rr(CX - 24, 138, 49, 12, 4, WOOD, 4), "#1c0c06");
      part(() => rr(CX - 9, 128, 19, 12, 3, DKW, 3), "#1c0c06");
      part(() => ell(CX, 18, 6.5, 7.5, WOOD), "#1c0c06");
    });
    for (const y of [TY, BY]) part(() => { ell(CX, y, RH + 3, (RH + 3) * K + 2, WOOD); }, "#1c0c06");
    for (const y of [TY, BY]) { part(() => ell(CX, y, 5, 3.4, BRASS), "#3c2004"); px(CX - 2, y - 2, "#ffffff"); }
    for (const b of bars) if (b[0][2] + b[1][2] > 0.05) slat(b[0], b[1], true);
    for (const m of mids) if (m[2] <= 0) part(() => ell(m[0], m[1], 2.8, 2.8, BRASS), "#3c2004");
    yarnArc(0, Math.PI, rot, true);
    for (const m of mids) if (m[2] > 0) {
      part(() => cap(m[0], m[1] - 11, m[0], m[1] + 11, 2.4, 2.4, WOOD), "#1c0c06");
      part(() => ell(m[0], m[1] - 12, 3, 3, BRASS), "#3c2004");
    }
  }
  function scene(f, t) {
    const q = f % 24;
    cache("swift" + q, () => swift(q / 24 * TAU / NS));
    const bx = 136, by = 134;
    const sag = Math.sin(t * 2) * 3;
    curve([[CX + RM * 0.8, MY + 14], [128, 100 + sag], [bx - 12, by - 6]], "#4c0414", 3);
    curve([[CX + RM * 0.8, MY + 14], [128, 100 + sag], [bx - 12, by - 6]], "#f44c48");
    part(() => ell(bx, by, 16, 15, YARN), "#2c020c");
    const roll = f % 8;
    for (let k = -3; k <= 3; k++) {
      const o = k * 4.4 + roll * 0.55;
      for (let i = 0; i <= 26; i++) {
        const u = i / 13 - 1, x = bx + u * 14, y = by + o + u * 7 - u * u * 3;
        if ((x - bx) ** 2 + (y - by) ** 2 < 190) px(x, y, o < 0 ? "#ff8070" : "#a8142a");
        const x2 = bx + o * 0.8 - u * 5 + u * u * 3, y2 = by + u * 13;
        if (k > 0 && (x2 - bx) ** 2 + (y2 - by) ** 2 < 180) px(x2, y2, "#780a1e");
      }
    }
    arc(bx - 2, by - 2, 10, 9, 3.6, 4.5, "#ffb8a0", 2);
    glint(CX - 3, 15, 5 * pulse(f, 6, 11, 13, 19));
    glint(32, 52, 5 * pulse(f, 26, 31, 33, 39), "#ffffff", "#c07c36");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_yarn_swift_hi;
},
function(){
const star_jar_firefly_imp_hi = (() => {
  // 星瓶を抱える蛍の小精霊　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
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
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  // 角丸の板。bev は面取り幅
  function rr(x0, y0, w, h, r, m, bev) {
    const flat = typeof m === "object" ? 0 : C(m), x1 = x0 + w - 1, y1 = y0 + h - 1, B = bev === undefined ? 3 : bev;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || y < y0 || x > x1 || y > y1) return 0;
      const ex = x - Math.max(x0 + r, Math.min(x1 - r, x)), ey = y - Math.max(y0 + r, Math.min(y1 - r, y));
      const d = Math.hypot(ex, ey);
      if (d > r + 0.35) return 0;
      if (flat) return flat;
      const l = x - x0, rt = x1 - x, up = y - y0, dn = y1 - y;
      let e = Math.min(l, rt, up, dn), nx = 0, ny = 0;
      if (ex && ey) { e = Math.min(e, r - d); nx = ex / d; ny = ey / d; }
      else if (e === up) ny = -1; else if (e === l) nx = -1; else if (e === dn) ny = 1; else nx = 1;
      let t = 0.66 - 0.2 * (up / h) - 0.1 * (l / w);
      if (e < B) t += (1 - e / (B + 0.5)) * (-0.26 * nx - 0.36 * ny);
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const BODY = M("4c7c1c 70a428 9ccc3c c4e858 e0f880 f4ffb0 fdffe0", TX.soft, 0.8);
  const WING = M("68a4c4 94c8e0 bce4f0 dcf6fc f8ffff", null, 1);
  const GLASS = M("4c80a0 6ca4c0 90c4d8 b8e0ec dcf4f8 ffffff", null, 1);
  const CORK = M("5c3414 865020 b07834 d4a050 eec478", TX.stone);
  const GOLD = M("a86408 d8940c f8c020 ffe048 fff490 ffffe0", null, 1);
  function wing(x, y, a, len, wid) {
    const c = Math.cos(a), s = Math.sin(a);
    part(() => ell(x + c * len, y + s * len, len, wid, WING, a), "#2c6488");
    line(x, y, x + c * len * 1.75, y + s * len * 1.75, "#68a4c4");
    for (const k of [-0.5, 0.5]) line(x + c * len * 0.7, y + s * len * 0.7, x + c * len * 1.45 - s * wid * k, y + s * len * 1.45 + c * wid * k, "#94c8e0");
  }
  function starShape(x, y, r, a) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, rr0 = i % 2 ? r * 0.48 : r;
      p.push([x + Math.cos(q) * rr0, y + Math.sin(q) * rr0]);
    }
    part(() => poly(p, GOLD, (px0, py) => 0.82 - Math.hypot(px0 - x + 2, py - y + 2) / (r * 2.2)), "#b86004");
  }
  function scene(f, t) {
    const hop = Math.abs(Math.sin(t * 2));
    const dy = Math.round(4 - hop * 7);
    const tw = pulse(f % 24, 4, 9, 13, 19);
    const happy = tw > 0.35;
    const flap = Math.sin(f * Math.PI / 4);
    const Y = y => y + dy;
    wing(54, Y(72), -2.55 - flap * 0.28, 23, 11);
    wing(110, Y(72), -0.59 + flap * 0.28, 23, 11);
    wing(54, Y(86), 2.75 + flap * 0.18, 15, 7.5);
    wing(110, Y(86), 0.39 - flap * 0.18, 15, 7.5);
    for (const s of [-1, 1]) {
      curve([[82 + s * 12, Y(36)], [82 + s * 17, Y(24)], [82 + s * 27 + flap, Y(21)]], "#2c4c10", 4);
      curve([[82 + s * 12, Y(36)], [82 + s * 17, Y(24)], [82 + s * 27 + flap, Y(21)]], "#9ccc3c", 2);
      const bx = 82 + s * 29 + flap, by = Y(21);
      part(() => ell(bx, by, 5.4, 5.4, GOLD), "#8c5404");
      if (happy) for (let i = 0; i < 6; i++) { const q = i * 1.047; px(bx + Math.cos(q) * 9, by + Math.sin(q) * 9, "#e8a010"); px(bx + Math.cos(q) * 10, by + Math.sin(q) * 10, "#e8a010"); }
    }
    for (const s of [-1, 1]) part(() => ell(82 + s * 14, Y(133) - Math.round(hop * 2), 9, 7, BODY, s * 0.3), "#2c4c10");
    cache("body" + dy, () => {
      part(() => ell(82, Y(82), 40, 48, BODY), "#2c4c10");
      scan(48, Y(90), 116, Y(130), (x, y) => {
        const d = Math.hypot((x - 82) / 30, (y - Y(110)) / 20);
        return d < 1 && bayer(x, y) < (1 - d) * 1.3 ? C(d < 0.4 ? "#fffef0" : "#fdff9c") : 0;
      });
      arc(82, Y(82), 34, 42, 3.5, 4.3, "#fdffe0", 3);
      curve([[78, Y(35)], [80, Y(27)], [86, Y(29)]], "#70a428", 3);
    });
    for (const s of [-1, 1]) {
      const x = 82 + s * 16, y = Y(64);
      if (happy) { curve([[x - 7, y + 3], [x, y - 4], [x + 7, y + 3]], "#24300c", 3); }
      else {
        part(() => ell(x, y, 7, 9, "#24300c"), "#24300c");
        ell(x, y + 3, 5, 4, "#4c6418");
        ell(x - 2, y - 3, 2.6, 3, "#ffffff"); ell(x + 3, y + 3, 1.2, 1.2, "#f4ffb0");
      }
      ell(82 + s * 27, Y(75), 5.4, 3, "#ffa468"); line(82 + s * 27 - 3, Y(74), 82 + s * 27 - 1, Y(74), "#ffd4a0");
    }
    if (happy) part(() => poly([[75, Y(73)], [89, Y(73)], [86, Y(79)], [82, Y(81)], [78, Y(79)]], "#8c2c20"), "#24300c");
    else curve([[76, Y(74)], [82, Y(78)], [88, Y(74)]], "#24300c", 2);
    if (tw > 0) {
      const R = 30 + tw * 12;
      scan(82 - R, Y(110) - R, 82 + R, Y(110) + R, (x, y) => {
        const q = Math.hypot(x - 82, y - Y(110)) / R;
        return q < 1 && q > 0.5 && bayer(x, y) < (1 - q) * 1.5 * tw ? C(q < 0.75 ? "#ffd830" : "#f8a818") : 0;
      });
    }
    cache("jar" + dy, () => {
      part(() => rr(61, Y(94), 43, 42, 12, GLASS, 4), "#1c4460");
      scan(65, Y(98), 99, Y(132), (x, y) => {
        const ex = x - Math.max(73, Math.min(91, x)), ey = y - Math.max(Y(106), Math.min(Y(124), y));
        const d = Math.hypot(ex, ey);
        if (d > 8.4) return 0;
        const q = Math.hypot(x - 82, y - Y(115)) / 24;
        return tone(M("183c54 24546c 3c7884 74a478 c8d060 fff080"), 0.96 - q * 0.9, x, y);
      });
      part(() => rr(68, Y(88), 29, 9, 3, GLASS, 3), "#1c4460");
      part(() => rr(71, Y(79), 23, 11, 4, CORK, 3), "#2c1404");
      line(69, Y(95), 96, Y(95), "#d4a050", 2); line(69, Y(97), 96, Y(97), "#865020");
    });
    starShape(82, Y(115), 11 + tw * 3, Math.sin(t) * 0.25);
    if (tw > 0.5) for (const k of [[70, 106], [95, 122], [92, 104]]) { px(k[0], Y(k[1]), "#ffffff"); px(k[0] - 1, Y(k[1]), "#fff490"); px(k[0] + 1, Y(k[1]), "#fff490"); px(k[0], Y(k[1]) - 1, "#fff490"); px(k[0], Y(k[1]) + 1, "#fff490"); }
    line(66, Y(103), 66, Y(122), "#ffffff", 3); px(66, Y(126), "#ffffff"); px(66, Y(127), "#ffffff");
    line(99, Y(112), 99, Y(126), "#dcf4f8", 2);
    for (const s of [-1, 1]) {
      part(() => { cap(82 + s * 36, Y(94), 82 + s * 22, Y(111), 8, 6.4, BODY); ell(82 + s * 20, Y(112), 7, 6.4, BODY); }, "#2c4c10");
      line(82 + s * 16, Y(110), 82 + s * 20, Y(110), "#70a428"); line(82 + s * 16, Y(114), 82 + s * 20, Y(114), "#70a428");
    }
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 8) % 48) / 48;
      const x = [32, 134, 26, 138, 48, 118][i] + Math.sin(u * TAU) * 4, y = 140 - u * 30 - (i > 3 ? 4 : i * 18);
      const s = Math.sin(u * Math.PI);
      if (s > 0.35) { px(x, y, "#fff490"); px(x - 1, y, "#c89010"); px(x + 1, y, "#c89010"); px(x, y - 1, "#c89010"); px(x, y + 1, "#c89010"); }
    }
    glint(100, Y(96), 6 * tw, "#ffffff", "#d0902c");
    glint(31, 40, 5 * pulse(f, 20, 25, 27, 33), "#fff490", "#b87808");
    glint(136, 108, 4 * pulse(f, 38, 42, 43, 47), "#fff490", "#b87808");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return star_jar_firefly_imp_hi;
},
function(){
const stone_carver_sculptor_hi = (() => {
  // ノミと槌の石彫り彫刻家　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const SKIN = R("#9a5a4c #c98568 #eab08a #fbd2ad #ffe9cf");
  const HAIR = R("#2b1718 #4a2a22 #744533 #a0654a");
  const SHIRT = R("#2b3248 #44506c #66789a #93a6c4");
  const APRON = R("#8d8494 #bab0b6 #dfd8d4 #f6f2ea #ffffff");
  const STONE = R("#4a4a5c #6d6f82 #9598a8 #bfc2cc #e6e8ee");
  const WOOD = R("#48261c #744029 #a5653a #d29456 #efc07c");
  const STEEL = R("#3c4258 #6a738e #a5b0c6 #e4ecf8");
  const DK = col("#2a1620"), WHITE = col("#ffffff"), CHIP = col("#d9dbe4");

  function body() {
    for (const [a, b] of [[40, 36], [58, 64]]) {
      part(() => tube(a, 122, b, 144, 7, 6, SHIRT, { b: -0.14 }));
      part(() => ell(b < 50 ? 34 : 66, 147, 10, 5, WOOD, { b: -0.18 }));
    }
    part(() => poly([[35, 70], [62, 70], [68, 92], [66, 126], [31, 126], [30, 92]], SHIRT, { tex: TX.felt }));
    part(() => {
      poly([[39, 80], [59, 80], [60, 93], [69, 98], [70, 133], [29, 133], [30, 98], [38, 93]], APRON, { t: 0.62, gr: 0.45, tex: TX.felt });
      line(40, 80, 37, 71, col("#8d8494"), 3);
      line(58, 80, 61, 71, col("#8d8494"), 3);
      poly([[38, 108], [61, 108], [59, 122], [40, 122]], APRON, { t: 0.5, bv: 0.26, tex: TX.felt });
      for (let x = 40; x < 60; x += 3) put(x, 110, col("#8d8494"));
      curve([33, 100], [37, 118], [33, 131], col("#bab0b6"), 1);
      curve([65, 100], [61, 118], [66, 131], col("#bab0b6"), 1);
      for (let i = 0; i < 130; i++) {
        const x = 34 + hash(i, 4) * 32, y = 92 + hash(8, i) * 38;
        if (noise(x * 0.14, y * 0.14) > 0.5) put(x, y, i % 3 ? WHITE : CHIP);
      }
      part(() => tube(46, 108, 43, 99, 2, 2, WOOD));
      part(() => tube(52, 108, 54, 101, 1.6, 1.6, STEEL));
    });
  }
  function head() {
    part(() => ell(48, 49, 23, 23, HAIR, { tex: TX.fur }));
    part(() => ell(51, 52, 19, 20, SKIN, { b: 0.08 }));
    part(() => poly([[29, 42], [34, 30], [46, 25], [61, 27], [71, 36], [72, 43], [60, 40], [53, 44], [46, 39], [39, 46], [36, 56], [30, 55]], HAIR, { tex: TX.fur, t: 0.55 }));
    part(() => {
      poly([[28, 38], [34, 28], [48, 23], [63, 26], [71, 33], [70, 37], [56, 33], [40, 34]], APRON, { t: 0.55, tex: TX.felt });
      line(34, 33, 68, 33, col("#c14a42"), 2);
    });
    part(() => poly([[29, 35], [17, 40], [22, 47], [31, 40]], APRON, { t: 0.45 }));
    part(() => ell(34, 55, 4, 5, SKIN));
    put(34, 55, col("#c98568")); put(35, 56, col("#c98568"));
    for (const x of [50, 63]) {
      area(x, 50, x + 4, 57, (px, py) => ((px === x || px === x + 4) && (py === 50 || py === 57) ? 0 : DK));
      put(x + 1, 51, WHITE); put(x + 2, 51, WHITE); put(x + 1, 52, WHITE);
      line(x - 1, 46, x + 4, 45, col("#4a2a22"), 2);
    }
    line(59, 57, 61, 60, col("#c98568"), 1);
    line(57, 65, 63, 65, DK, 1); put(56, 64, DK); put(64, 64, DK);
    ell(46, 62, 4, 2, col("#f29a8a"));
    put(68, 61, col("#f29a8a")); put(69, 61, col("#f29a8a"));
    for (let i = 0; i < 9; i++) put(32 + hash(i, 1) * 34, 26 + hash(2, i) * 10, CHIP);
  }
  function block() {
    part(() => tube(101, 128, 97, 148, 4, 4, WOOD, { b: -0.1 }));
    part(() => tube(135, 128, 140, 148, 4, 4, WOOD, { b: -0.1 }));
    part(() => {
      poly([[90, 121], [147, 121], [145, 131], [92, 131]], WOOD, { tex: TX.wood });
      line(94, 123, 143, 123, col("#efc07c"), 1);
      for (const x of [96, 141]) { put(x, 127, DK); put(x + 1, 127, DK); }
    });
    part(() => {
      ell(118, 99, 27, 25, STONE, { tex: TX.stone });
      curve([104, 85], [114, 96], [108, 112], col("#6d6f82"), 1);
      curve([105, 85], [115, 96], [109, 112], col("#bfc2cc"), 1);
      curve([125, 78], [128, 90], [141, 96], col("#6d6f82"), 1);
      poly([[92, 93], [101, 86], [103, 99], [95, 104]], STONE, { t: 0.72, tex: TX.stone });
      poly([[126, 108], [140, 104], [134, 119], [122, 120]], STONE, { t: 0.3, tex: TX.stone });
      for (let i = 0; i < 16; i++) put(98 + hash(i, 7) * 26, 80 + hash(5, i) * 20, WHITE);
    });
    for (const [x, y] of [[88, 147], [97, 150], [113, 148], [122, 150]]) part(() => poly([[x, y], [x + 3, y - 4], [x + 7, y - 1], [x + 5, y + 2]], STONE, { t: 0.8 }));
  }
  function art(t) {
    // 0-8 振りかぶり, 9-11 打ち下ろし, 12 命中, 13-23 余韻
    const a = t < 9 ? -Math.sin((t / 9) * Math.PI / 2) : t < 12 ? -1 + (t - 8) / 3 : t < 15 ? 0.1 : -Math.sin((t - 15) / 18 * Math.PI) * 0.25;
    const hit = t >= 12 && t < 15 ? 1 : 0;
    cache("body", body, -8, 0);
    cache("block", block);
    cache("head", head, -8, hit);
    // のみを持つ手
    part(() => {
      tube(34, 81, 52, 104, 6.5, 5.5, SHIRT);
      tube(52, 104, 86, 82 + hit, 4.8, 4, SKIN);
    });
    part(() => {
      tube(85, 77 + hit, 95, 86 + hit, 3.2, 3, STEEL, { gl: 0.3 });
      poly([[96, 83 + hit], [101, 92 + hit], [92, 89 + hit]], STEEL, { t: 0.75 });
    });
    part(() => tube(78, 71 + hit, 85, 77 + hit, 4.5, 4, WOOD));
    part(() => { ell(87, 80 + hit, 6, 5.5, SKIN); line(84, 81 + hit, 88, 77 + hit, col("#c98568"), 1); });
    // 木槌の手。hx,hy が握り位置、ang が柄の向き
    const hx = 70 - a * 4, hy = 70 + a * 18, ang = -0.12 + a * 1.05;
    const c = Math.cos(ang), s = Math.sin(ang), ex = hx + c * 16, ey = hy + s * 16;
    part(() => tube(hx - c * 7, hy - s * 7, ex, ey, 2.6, 2.6, WOOD));
    part(() => {
      tube(ex + s * 9, ey - c * 9, ex - s * 9, ey + c * 9, 7, 7, WOOD, { tex: TX.wood, b: 0.04 });
      for (const k of [-6, 6]) line(ex - s * k + c * 5, ey + c * k + s * 5, ex - s * k - c * 5, ey + c * k - s * 5, col("#6a738e"), 2);
    });
    part(() => {
      tube(52, 80, 60, 98 + a * 6, 7, 5.5, SHIRT);
      tube(60, 98 + a * 6, hx, hy, 5, 4, SKIN);
    });
    part(() => ell(hx, hy, 6, 5.5, SKIN));
    if (t >= 12 && t < 22) {
      const k = (t - 12) / 10;
      for (const [vx, vy, sz] of [[-10, -26, 3.6], [6, -38, 3], [24, -30, 4], [38, -10, 2.6], [-2, -40, 2.2]]) {
        const x = 102 + vx * k, y = 87 + vy * k + 30 * k * k, r = sz * (1 - k * 0.4);
        part(() => poly([[x - r, y], [x, y - r - 1], [x + r + 1, y - 1], [x + 1, y + r]], STONE, { t: 0.92, bv: 0.1 }));
      }
    }
    if (t >= 12 && t < 20) {
      glint(104, 73 - (t - 12), [9, 12, 13, 12, 10, 8, 6, 4][t - 12], col("#ffd84a"), col("#8a4a12"));
      glint(126, 66 - (t - 12) * 2, [4, 6, 7, 6, 5, 4, 3, 2][t - 12], col("#ffe98a"), col("#8a4a12"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_carver_sculptor_hi;
},
function(){
const calendar_sync_loop_hi = (() => {
  // 同期矢印のカレンダーUI　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const PAPER = R("#8b93b4 #b8c0da #dce2f0 #f4f6fc #ffffff");
  const RED = R("#7c1630 #b4233c #e03a48 #f8636a #ff9a92");
  const BLUE = R("#16316e #1f55b4 #2f86e4 #5cb8fa #b5e6ff");
  const GREEN = R("#0f5a3a #1c8c4c #34bc5c #7ee47c #d4fcb4");
  const METAL = R("#4a5070 #8a93b0 #c4cce0 #f4f8ff");
  const WHITE = col("#ffffff");

  function card() {
    part(() => poly([[22, 32], [126, 32], [130, 36], [130, 134], [126, 138], [22, 138], [18, 134], [18, 36]], PAPER, { t: 0.42, gr: 0.2 }));
    part(() => poly([[18, 32], [124, 32], [124, 128], [118, 132], [18, 132]], PAPER, { t: 0.82, gr: 0.22, tex: TX.felt }));
    part(() => {
      poly([[22, 24], [120, 24], [125, 29], [125, 53], [18, 53], [18, 28]], RED, { t: 0.6, gr: 0.4 });
      line(22, 26, 118, 26, col("#ff9a92"), 1);
      line(19, 51, 124, 51, col("#b4233c"), 2);
      // 「12」の月表示
      const w = col("#ffffff");
      line(62, 35, 62, 45, w, 3); line(59, 37, 62, 35, w, 3); line(59, 45, 65, 45, w, 3);
      path([[71, 37], [74, 35], [79, 35], [81, 38], [80, 40], [71, 45], [81, 45]], w, 3);
      for (const x of [30, 108]) { line(x, 40, x + 6, 40, col("#ff9a92"), 2); }
    });
    for (const x of [40, 102]) {
      part(() => ell(x, 31, 6, 4, RED, { b: -0.35 }));
      part(() => tube(x, 15, x, 30, 3.6, 3.6, METAL, { gl: 0.25 }));
    }
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 6; c++) {
        const x = 25 + c * 16, y = 60 + r * 17, today = r === 1 && c === 2, past = r === 0 || (r === 1 && c < 2);
        const bg = today ? col("#ffd9d6") : c === 5 ? col("#f6e4ee") : col("#e2e8f6");
        area(x, y, x + 12, y + 12, (px, py) => ((px === x || px === x + 12) && (py === y || py === y + 12) ? 0 : py > y + 10 ? col("#c3cbe2") : bg));
        const n = col(today ? "#c81e3c" : c === 5 ? "#c25a74" : past ? "#9aa4c4" : "#46507a");
        line(x + 3, y + 3, x + 3, y + 7, n, 1);
        if ((c + r) % 3 !== 0) { line(x + 5, y + 3, x + 7, y + 3, n, 1); line(x + 7, y + 4, x + 5, y + 7, n, 1); }
        else { line(x + 5, y + 3, x + 5, y + 7, n, 1); line(x + 7, y + 3, x + 7, y + 7, n, 1); }
        if ((r * 6 + c) % 7 === 3) line(x + 3, y + 9, x + 9, y + 9, col("#2f86e4"), 1);
      }
    part(() => poly([[106, 132], [124, 116], [124, 128], [118, 132]], PAPER, { t: 0.5 }), col("#8b93b4"));
  }
  function art(t) {
    cache("card", card);
    const cx = 111, cy = 112, spin = t / 36 * TAU, done = t >= 22;
    part(() => ell(cx, cy, 24, 24, PAPER, { b: 0.22 }), col("#1f55b4"));
    // 2本の循環矢印（半回転ごとに同じ形になる）
    for (let k = 0; k < 2; k++) {
      const a0 = spin * 1 + k * Math.PI + 0.2, span = 2.35;
      part(() => {
        area(cx - 40, cy - 40, cx + 40, cy + 40, (x, y) => {
          const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d < 27 || d > 36) return 0;
          const u = ((Math.atan2(dy, dx) - a0) % TAU + TAU) % TAU;
          if (u > span) return 0;
          const e = (d - 31.5) / 4.5;
          return tone(BLUE, 0.52 - 0.22 * e * (dx + dy < 0 ? 1 : -1) - 0.12 * (dx + dy) / 45 + (Math.abs(e + 0.35) < 0.2 ? 0.2 : 0), x, y);
        });
        const a = a0 + span, c = Math.cos(a), s = Math.sin(a);
        poly([[cx + c * 22, cy + s * 22], [cx + c * 40, cy + s * 40], [cx + Math.cos(a + 0.46) * 31.5, cy + Math.sin(a + 0.46) * 31.5]], BLUE, { t: 0.66 });
      });
    }
    // 中央の完了チェック
    const grow = Math.min(1, Math.max(0, (t - 18) / 6));
    if (grow > 0) {
      const a = Math.min(1, grow * 2.2), b = Math.max(0, grow * 1.8 - 0.8);
      part(() => {
        const x1 = 100 + 9 * a, y1 = 111 + 9 * a;
        tube(100, 111, x1, y1, 3.4, 3.4, GREEN);
        if (b > 0) tube(109, 120, 109 + 15 * b, 120 - 18 * b, 3.4, 3.4, GREEN, { gl: 0.2 });
      });
    } else {
      for (let i = 0; i < 3; i++) {
        const on = (t >> 2) % 3 === i;
        part(() => ell(102 + i * 9, 112, on ? 3.4 : 2.4, on ? 3.4 : 2.4, BLUE, { b: on ? 0.1 : 0.35 }));
      }
    }
    const k = pop(t, 24, 10, 36);
    if (k > 0) {
      glint(130, 88, 10 * k, col("#ffe45c"), col("#a86a10"));
      glint(84, 137, 7 * k, col("#8cf0a0"), col("#1c6c44"));
      glint(116, 99, 5 * k, WHITE, col("#1c8c4c"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return calendar_sync_loop_hi;
},
function(){
const waddling_platypus_kit_hi = (() => {
  // ぺたぺた歩く子カモノハシ　12fps・16コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const FUR = R("#2a1410 #4a261a #6e3d26 #935634 #b9764a #dca06c");
  const BELLY = R("#7a4a34 #a9704a #d09c6c #eec494 #fbe0b8");
  const BILL = R("#20242e #343b4a #525c6e #76839a #a8b6c8");
  const TAIL = R("#1f100e #381e18 #56301f #754428 #98603a");
  const DK = col("#1a0e14"), WHITE = col("#ffffff");

  function foot(x, y, lift, far) {
    part(() => tube(x + 3, y - 14, x, y - 3 - lift, 5.5, 4, far ? TAIL : FUR, { tex: TX.fur }));
    part(() => {
      const b = y - lift, r = far ? 0.3 : 0.58;
      poly([[x + 4, b - 7], [x - 8, b - 5], [x - 18, b - 1], [x - 15, b + 3], [x - 10, b + 1], [x - 7, b + 4], [x - 2, b + 2], [x + 2, b + 4], [x + 8, b]], BILL, { t: r, bv: 0.16 });
      for (const [dx, dy] of [[-15, 2], [-7, 3], [1, 3]]) line(x + 2, b - 4, x + dx, b + dy, col(far ? "#20242e" : "#343b4a"), 1);
    });
  }
  function art(t) {
    const w = Math.sin(t / 16 * TAU), c = Math.cos(t / 16 * TAU);
    const bob = Math.round(Math.abs(w) * -3) + 1;
    foot(68 - Math.round(c * 8), 135, Math.round(Math.max(0, -w) * 8), true);
    foot(104 + Math.round(c * 8), 135, Math.round(Math.max(0, w) * 8), true);
    // 平たい尾
    const ty = bob + Math.round(Math.sin(t / 16 * TAU * 2) * 2);
    part(() => {
      poly([[108, 92 + ty], [123, 90 + ty], [137, 93 + ty], [146, 101 + ty], [144, 110 + ty], [134, 115 + ty], [120, 114 + ty], [106, 108 + ty]], TAIL, { t: 0.55, gr: 0.3 });
      for (let k = -1; k < 4; k++) {
        line(118 + k * 7, 94 + ty, 130 + k * 7, 110 + ty, col("#381e18"), 1);
        line(130 + k * 7, 94 + ty, 118 + k * 7, 110 + ty, col("#98603a"), 1);
      }
    });
    // ずんぐりした胴
    part(() => {
      ell(87, 100 + bob, 36, 27, FUR, { tex: TX.fur, a: -0.07 });
      ell(79, 115 + bob, 25, 10, BELLY, { tex: TX.fur, b: 0.04 });
      for (let i = 0; i < 70; i++) {
        const x = 62 + hash(i, 3) * 52, y = 78 + hash(9, i) * 24 + bob;
        line(x, y, x + 3, y + 1, col(i % 3 ? "#b9764a" : "#4a261a"), 1);
      }
    });
    foot(60 + Math.round(c * 9), 139, Math.round(Math.max(0, w) * 9), false);
    foot(100 - Math.round(c * 9), 139, Math.round(Math.max(0, -w) * 9), false);
    // 頭
    const hy = bob + Math.round(c * 1.4);
    part(() => {
      ell(58, 79 + hy, 25, 23, FUR, { tex: TX.fur });
      ell(52, 93 + hy, 14, 7, BELLY, { tex: TX.fur });
      line(62, 57 + hy, 66, 52 + hy, col("#6e3d26"), 2);
      line(66, 58 + hy, 72, 55 + hy, col("#935634"), 2);
    });
    part(() => {
      tube(42, 88 + hy, 23, 92 + hy, 10, 7, BILL, { gl: 0.18 });
      curve([16, 93 + hy], [28, 96 + hy], [45, 92 + hy], col("#20242e"), 1);
      curve([18, 87 + hy], [30, 84 + hy], [40, 84 + hy], col("#a8b6c8"), 1);
      put(22, 89 + hy, DK); put(23, 89 + hy, DK); put(23, 88 + hy, DK);
      put(25, 88 + hy, DK); put(26, 88 + hy, DK);
    });
    part(() => curve([43, 79 + hy], [38, 89 + hy], [44, 98 + hy], col("#343b4a"), 3), col("#20242e"));
    const blink = t === 13;
    if (blink) curve([53, 75 + hy], [58, 79 + hy], [63, 75 + hy], DK, 2);
    else {
      part(() => ell(58, 75 + hy, 5, 6, DK), col("#dca06c"));
      area(55, 71 + hy, 57, 73 + hy, () => WHITE);
      put(60, 78 + hy, col("#8ab4ff"));
    }
    ell(64, 86 + hy, 5, 3, col("#d46a58"));
    // 足元の土ぼこり
    const d = t % 8;
    if (d < 4) {
      const x = 124 + d * 5;
      part(() => ell(x, 142 - d, 4 - d * 0.7, 3.4 - d * 0.6, BELLY, { b: 0.3 }));
      part(() => ell(x - 7, 146 - d, 2.6 - d * 0.4, 2.2 - d * 0.3, BELLY, { b: 0.2 }));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 16) + 16) % 16;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waddling_platypus_kit_hi;
},
function(){
const honey_butter_biscuit_hi = (() => {
  // 蜂蜜たれる焼きたてビスケット　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const CRUST = R("#5a2210 #8c3e12 #bc6418 #e08c26 #f6b445 #ffd878");
  const CRUMB = R("#a86a24 #d49a3c #efc162 #fbdc8c #fff0b8");
  const HONEY = R("#8a3404 #c05c02 #ea8c04 #ffb414 #ffd84c #fff2a0");
  const BUTTER = R("#c8901c #f0c440 #ffe272 #fff4ae #fffde0");
  const PLATE = R("#6a6c92 #9ea4c4 #ccd2e6 #eef1fa #ffffff");
  const WHITE = col("#ffffff");

  function biscuit() {
    part(() => { ell(82, 132, 68, 17, PLATE, { b: -0.02 }); ell(82, 129, 57, 11, PLATE, { b: -0.22 }); });
    // 下の段
    part(() => {
      tube(48, 114, 116, 114, 19, 19, CRUST, { tex: TX.crumb, b: -0.04 });
      ell(82, 104, 49, 15, CRUMB, { tex: TX.crumb, b: -0.06 });
      curve([35, 118], [82, 136], [129, 118], col("#8c3e12"), 1);
    });
    // ほろりと割れた層
    part(() => {
      const p = [[34, 100], [42, 93], [52, 97], [63, 91], [76, 96], [90, 90], [103, 96], [117, 91], [130, 100], [120, 108], [106, 104], [94, 110], [80, 105], [68, 111], [54, 105], [42, 108]];
      poly(p, CRUMB, { t: 0.58, tex: TX.crumb, bv: 0.24 });
      for (let i = 0; i < 40; i++) {
        const x = 40 + hash(i, 2) * 82, y = 97 + hash(3, i) * 9;
        line(x, y, x + 2, y, col(i % 2 ? "#a86a24" : "#fff0b8"), 1);
      }
    });
    // 上の段
    part(() => {
      tube(50, 80, 114, 80, 18, 18, CRUST, { tex: TX.crumb });
      ell(82, 67, 48, 22, CRUST, { tex: TX.crumb, b: 0.14, gl: 0.16 });
      curve([36, 80], [82, 101], [128, 80], col("#f6b445"), 2);
      curve([40, 87], [82, 103], [124, 87], col("#8c3e12"), 1);
      for (let i = 0; i < 26; i++) {
        const x = 46 + hash(i, 6) * 72, y = 56 + hash(2, i) * 24;
        put(x, y, col("#ffd878")); put(x + 1, y, col("#ffd878")); put(x + 1, y + 1, col("#bc6418"));
      }
    });
  }
  function honey(t) {
    part(() => {
      ell(82, 62, 37, 13, HONEY, { b: 0.08, gl: 0.3 });
      for (const [x, y, len, w] of [[52, 66, 27, 5], [67, 72, 14, 4], [101, 70, 38, 5.5], [115, 64, 17, 4]]) {
        const l = len + Math.round(Math.sin(t / 48 * TAU + x) * 3);
        tube(x, y - 2, x, y + l, w * 0.8, w * 0.65, HONEY, { b: 0.04 });
        ell(x, y + l, w, w * 1.2, HONEY, { gl: 0.4 });
        line(x - 2, y + 2, x - 2, y + l - 3, col("#ffd84c"), 1);
        put(x - 2, y + l - 1, WHITE); put(x - 2, y + l, WHITE); put(x - 1, y + l - 1, WHITE);
      }
      curve([55, 58], [72, 50], [96, 53], col("#fff2a0"), 2);
    }, col("#7a2c04"));
  }
  function art(t) {
    cache("base", biscuit);
    honey(t);
    // 溶けかけのバター
    part(() => {
      poly([[66, 45], [86, 39], [103, 47], [83, 55]], BUTTER, { t: 0.8 });
      poly([[66, 45], [83, 55], [83, 64], [66, 55]], BUTTER, { t: 0.5 });
      poly([[83, 55], [103, 47], [103, 56], [83, 64]], BUTTER, { t: 0.32 });
      line(68, 45, 86, 40, WHITE, 1);
      line(67, 46, 82, 55, col("#fffde0"), 1);
    }, col("#8a5408"));
    part(() => ell(92, 63, 8, 3, BUTTER, { b: 0.1 }), col("#c05c02"));
    // 101 の列から落ちるしずく
    if (t >= 20 && t < 34) {
      const k = (t - 20) / 14, y = 112 + k * k * 18;
      part(() => { ell(101, y, 3.4, 4.6, HONEY, { gl: 0.4 }); put(100, y - 2, WHITE); }, col("#7a2c04"));
    }
    if (t >= 34 && t < 42) {
      const k = (t - 34) / 8;
      part(() => ell(101, 134, 4 + k * 5, 2.4, HONEY, { b: 0.1 }), col("#8a3404"));
    }
    // 湯気
    for (const [x, seed] of [[48, 0], [118, 0.5]]) {
      const ph = (t / 24 + seed) % 1;
      for (let k = 0; k < 18; k++) {
        const y = 52 - ph * 20 - k;
        if (k > 3 && ph + k / 40 < 1.1) {
          const xx = x + Math.sin(k * 0.3 + ph * TAU) * 4;
          put(xx, y, col("#c9cfe6")); put(xx + 1, y, col("#e6e9f6"));
        }
      }
    }
    for (const [x, y, a] of [[60, 60, 4], [110, 58, 20], [53, 90, 36]]) {
      const k = pop(t, a, 10, 48);
      if (k > 0) glint(x, y, 9 * k, col("#ffe45c"), col("#a85a08"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return honey_butter_biscuit_hi;
},
function(){
const stretching_cat_paw_hi = (() => {
  // ぎゅっと開く肉球の指先　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const CREAM = R("#8d7682 #bda9a6 #e2d3c4 #f7eee0 #ffffff");
  const TAN = R("#6e3418 #9c5422 #c87a34 #e8a355 #f8c985");
  const PINK = R("#a8405c #d6607c #f4869c #ffaabb #ffd6de");
  const CLAW = R("#a89aa4 #dcd2d8 #ffffff");
  const EDGE = col("#4a2434"), WHITE = col("#ffffff");

  function tufts(cx, cy, rx, ry, n, r, a0, a1) {
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / (n - 1), x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      poly([[x - Math.sin(a) * 3, y + Math.cos(a) * 3], [x + Math.cos(a) * 4, y + Math.sin(a) * 4 + 1], [x + Math.sin(a) * 3, y - Math.cos(a) * 3]], r, { t: 0.62, bv: 0.05 });
    }
  }
  function arm() {
    part(() => {
      tube(82, 153, 82, 100, 29, 33, CREAM, { tex: TX.fur, b: 0.05 });
      area(48, 112, 90, 155, (x, y) => {
        const d = Math.hypot((x - 58) / 18, (y - 133) / 17) + (noise(x * 0.3, y * 0.14) - 0.5) * 0.45;
        return d < 1 && x > 53 ? tone(TAN, 0.62 - (x - 58) * 0.006 + TX.fur(x, y), x, y) : 0;
      });
      for (let i = 0; i < 100; i++) {
        const x = 58 + hash(i, 1) * 48, y = 118 + hash(4, i) * 34;
        line(x, y, x + (x - 82) * 0.03, y + 4, col(i % 3 ? "#e2d3c4" : "#ffffff"), 1);
      }
    }, EDGE);
  }
  function paw(o, wob) {
    const spread = 1 + o * 0.24, cy = 92 - o * 4;
    const toes = [[-40, -12, 14, -0.55], [-17, -35, 15, -0.18], [17, -35, 15, 0.18], [40, -12, 14, 0.55]];
    // 爪
    if (o > 0.25) {
      for (const [dx, dy, r, a] of toes) {
        const x = 82 + dx * spread, y = cy + dy * spread + wob, len = (o - 0.25) * 18;
        const ux = Math.sin(a), uy = -Math.cos(a), bx = x + ux * (r - 2), by = y + uy * (r - 2);
        part(() => poly([[bx - uy * 4, by + ux * 4], [bx + ux * len - uy * 1, by + uy * len + ux * 1], [bx + ux * (len + 2) + uy * 3, by + uy * (len + 2) - ux * 3], [bx + uy * 4, by - ux * 4]], CLAW, { t: 0.72 }), EDGE);
      }
    }
    part(() => {
      ell(82, cy + 9, 39 + o * 5, 34, CREAM, { tex: TX.fur, b: 0.07 });
      tufts(82, cy + 9, 38 + o * 5, 33, 7, CREAM, 2.5, 3.6);
      tufts(82, cy + 9, 38 + o * 5, 33, 7, CREAM, -0.45, 0.65);
    }, EDGE);
    toes.forEach(([dx, dy, r], i) => {
      const x = 82 + dx * spread, y = cy + dy * spread + wob, patch = i === 3;
      part(() => {
        ell(x, y, r + 1, r + 2.5, patch ? TAN : CREAM, { tex: TX.fur, b: 0.08 });
        tufts(x, y, r, r + 1, 5, patch ? TAN : CREAM, -2.3, -0.8);
      }, EDGE);
      const py = y + 1 - o * 2;
      part(() => {
        ell(x, py, 7.5 + o * 1.5, 8.5 + o * 2, PINK, { gl: 0.2, b: 0.04 });
        ell(x - 2.5, py - 3.5, 2, 2.6, PINK[PINK.length - 1]);
        put(x - 3, py - 4, WHITE);
      }, col("#8c3450"));
    });
    // 大きな肉球
    part(() => {
      const k = 1 + o * 0.16, x = 82, y = cy + 17;
      ell(x, y - 3 * k, 15 * k, 14 * k, PINK, { b: 0.04, gl: 0.18 });
      ell(x - 11 * k, y + 5 * k, 11 * k, 10 * k, PINK, { b: -0.02 });
      ell(x + 11 * k, y + 5 * k, 11 * k, 10 * k, PINK, { b: -0.08 });
      ell(x, y + 3, 14 * k, 9 * k, PINK, { b: 0.02 });
      ell(x - 6, y - 9 * k, 4, 3, PINK[PINK.length - 1]);
      put(x - 7, y - 10 * k, WHITE); put(x - 6, y - 10 * k, WHITE);
    }, col("#8c3450"));
  }
  function art(t) {
    // 開く→保つ→閉じる（開き具合は段階化して描き置き）
    const raw = t < 4 ? 0 : t < 13 ? Math.sin((t - 4) / 9 * Math.PI / 2) : t < 22 ? 1 : t < 31 ? Math.cos((t - 22) / 9 * Math.PI / 2) : 0;
    const o = Math.round(raw * 8) / 8, wob = t >= 13 && t < 22 ? Math.round(Math.sin(t * 2.1)) : 0;
    cache("arm", arm);
    cache("paw" + o + ":" + wob, () => paw(o, wob));
    for (const [x, y, a] of [[26, 52, 11], [140, 46, 13], [134, 122, 16]]) {
      const k = pop(t, a, 10, 36);
      if (k > 0) glint(x, y, 8 * k, col("#ff9cb4"), col("#8c3450"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stretching_cat_paw_hi;
}
]);
