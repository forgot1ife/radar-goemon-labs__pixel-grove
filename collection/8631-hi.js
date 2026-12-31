window.pixelBatch("8631-hi",[
function(){
const bld_english_signal_box_hi = (() => {
  // 二階全面がガラス張りの英国式鉄道信号所　12fps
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

  const BRICK = M("#3c1014 #66201c #943224 #b84a30 #d46c44", "speck");
  const ROOF = M("#0c2a22 #154534 #206646 #30895a #56ac70 #90d098", "speck");
  const WHITE = M("#8088a8 #b4bcd0 #dce0ea #f6f6f8 #ffffff", "none");
  const GLASS = M("#172a4a #24466e #35709c #56a0c4 #9cd4e4 #e0f8fc", "none");
  const WOOD = M("#3a1c10 #643418 #905224 #bc7634 #e0a04c", "wood");
  const STONE = M("#4a4654 #706c7a #9894a0 #c0bcc4 #e4e0e4", "stone");
  const DOOR = M("#0c2a24 #16483a #246a50 #3c8c68", "grain", 0.5);
  // 正面は水平、側面は右奥へ上がる斜め投影
  const F = (x, y) => [x, y];
  const R = (u, y) => [112 + u, y - u * 0.52];
  const quadF = (x0, y0, x1, y1) => [F(x0, y0), F(x1, y0), F(x1, y1), F(x0, y1)];
  const quadR = (u0, y0, u1, y1) => [R(u0, y0), R(u1, y0), R(u1, y1), R(u0, y1)];
  function bricks(p, side) {
    part(() => {
      poly(p, BRICK, side ? -0.2 : 0.04, 0.3);
      for (let y = 60; y < 150; y++) for (let x = 30; x < 140; x++) {
        if (!inside(p, x, y) || !inside(p, x + 1, y + 1)) continue;
        const yy = side ? y + (x - 112) * 0.52 : y, row = Math.floor(yy / 5);
        const mortar = Math.floor(yy) % 5 === 0, joint = (x + (row & 1) * 5) % 10 === 0;
        if (mortar || joint) put(x, y, hex(side ? "#7c4a44" : "#c49484"));
        else if (Math.floor(yy) % 5 === 1 && hash(row, (x + (row & 1) * 5) / 10 | 0) > 0.6) put(x, y, hex(side ? "#a4402c" : "#e07c50"));
      }
    }, "#24080c");
  }
  function windowF(x, y, w, h) {
    part(() => {
      poly(quadF(x, y, x + w, y + h), GLASS, 0.06, 0.5);
      line(x + 2, y + h - 4, x + w - 5, y + 2, "#c4ecf4", 2);
      line(x + 7, y + h - 3, x + w - 2, y + 5, "#8cc4dc");
    }, "#f6f6f8");
  }
  function windowR(u, y, w, h) {
    part(() => {
      poly(quadR(u, y, u + w, y + h), GLASS, -0.14, 0.4);
      line(...R(u + 1, y + h - 4), ...R(u + w - 2, y + 3), "#6cacc8", 1);
    }, "#c4cce0");
  }
  function building() {
    // 地面の石畳
    part(() => poly([[20, 142], [112, 142], [146, 124], [152, 130], [118, 152], [22, 152]], STONE, -0.02, 0.5), "#28242c");
    for (let x = 30; x < 120; x += 11) { line(x, 143, x - 3, 151, "#5a5664"); }
    line(22, 147, 116, 147, "#5a5664");
    // 一階のれんが
    bricks(quadF(46, 94, 112, 143), false);
    bricks(quadR(0, 94, 32, 143), true);
    // 扉と窓
    part(() => { poly([[57, 143], [57, 112], [61, 107], [69, 107], [73, 112], [73, 143]], DOOR, 0.04, 0.3); line(65, 109, 65, 142, "#0c2a24"); line(59, 124, 71, 124, "#0c2a24"); ell(69, 127, 1.6, 1.6, "#ffd860"); }, "#e8d4b8");
    for (const x of [82, 96]) {
      part(() => { poly(quadF(x, 110, x + 11, 126), GLASS, 0, 0.4); line(x + 5, 110, x + 5, 126, "#f6f6f8"); line(x, 117, x + 11, 117, "#f6f6f8"); }, "#f6f6f8");
      part(() => poly(quadF(x - 2, 127, x + 13, 131), STONE, 0.1, 0.3), "#24080c");
    }
    part(() => { poly(quadR(10, 110, 22, 127), GLASS, -0.2, 0.3); line(...R(16, 110), ...R(16, 127), "#b4bcd0"); }, "#b4bcd0");
    // 二階の張り出し床
    part(() => { poly(quadF(40, 88, 116, 95), WOOD, 0.06, 0.3); poly([[116, 88], [150, 70], [150, 77], [116, 95]], WOOD, -0.2, 0.3); }, "#20100a");
    // 信号室
    part(() => {
      poly(quadF(44, 56, 114, 89), WHITE, 0.04, 0.2);
      poly(quadR(2, 56, 36, 88), WHITE, -0.22, 0.2);
    }, "#282840");
    for (let i = 0; i < 5; i++) windowF(48 + i * 13, 60, 10, 18);
    for (let i = 0; i < 3; i++) windowR(5 + i * 10.4, 60, 7, 17);
    for (let x = 48; x < 112; x += 13) { line(x, 82, x + 10, 82, "#9ca4bc"); line(x, 85, x + 10, 85, "#c4cce0"); }
    line(48, 67, 110, 67, "#f6f6f8");
    // 回り廊下の手すり
    for (let x = 42; x <= 116; x += 6) line(x, 80, x, 89, "#4a2814");
    for (let u = 4; u <= 36; u += 7) line(...R(u, 80), ...R(u, 89), "#3a1c10");
    line(41, 80, 116, 80, "#e0a04c", 2); line(116, 80, 150, 63, "#905224", 2);
    // 緑の寄棟屋根
    const front = [[34, 57], [56, 28], [106, 28], [120, 57]];
    const side = [[120, 57], [106, 28], [126, 20], [154.5, 39]];
    part(() => poly(front, ROOF, 0.04, 0.45), "#061c16");
    part(() => poly(side, ROOF, -0.22, 0.3), "#061c16");
    for (let y = 32; y < 56; y += 5) {
      const k = (57 - y) / 29, x0 = 34 + 22 * k, x1 = 120 - 14 * k;
      line(x0 + 1, y, x1 - 1, y, "#124030");
      for (let x = x0 + 3 + (y % 2) * 3; x < x1 - 2; x += 7) line(x, y - 4, x, y, "#1a543c");
      line(x1 + 1, y, 154 - 30 * k - 2, y - 18 + k * 7, "#0c2c22");
    }
    line(34, 57, 120, 57, "#f6f6f8", 2); line(120, 57, 154, 39, "#b4bcd0", 2);
    line(56, 28, 106, 28, "#b4f0b4", 2); line(106, 28, 126, 20, "#78c488", 2); line(106, 28, 120, 56, "#90d098");
    // 煙突と飾り
    part(() => { poly([[112, 8], [122, 8], [122, 27], [112, 31]], BRICK, 0.02, 0.4); poly([[110, 7], [124, 7], [124, 11], [110, 11]], STONE, 0.1); }, "#24080c");
    part(() => { cap(62, 28, 62, 17, 1.4, 1.4, WHITE); ell(62, 14, 3.4, 3.4, M("#8a5a14 #d8a02c #ffe680 #fffce0", "none", 1)); }, "#2a1a10");
    // 外階段
    part(() => poly([[10, 143], [44, 94], [50, 94], [17, 143]], WOOD, -0.18, 0.3), "#20100a");
    for (let i = 0; i < 10; i++) {
      const x = 12 + i * 3.4, y = 139 - i * 4.9;
      part(() => poly([[x, y], [x + 11, y], [x + 11, y + 3], [x, y + 3]], WOOD, 0.14, 0.2), "#20100a");
    }
    for (let i = 0; i <= 4; i++) line(12 + i * 8.5, 140 - i * 12.2, 12 + i * 8.5, 124 - i * 12.2, "#3a1c10", 2);
    line(12, 124, 46, 75, "#e0a04c", 2);
    // 駅名板（無地）
    part(() => poly(quadF(58, 97, 100, 103), M("#101828 #22345c #3c5890", "none"), 0.1), "#f6f6f8");
    for (let x = 63; x < 96; x += 5) line(x, 100, x + 2, 100, "#e8ecf8");
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("box", building);
    // 二階の合図灯
    const lit = Math.max(0, Math.sin(a * 2));
    const x = 79, y = 71;
    if (lit > 0.25) {
      for (let yy = -9; yy <= 9; yy++) for (let xx = -9; xx <= 9; xx++) {
        const d = Math.hypot(xx, yy);
        if (d <= 9 * lit && d > 4 && ((x + xx + y + yy) & 1) === 0) put(x + xx, y + yy, hex(d < 6.5 ? "#ffb060" : "#e8604c"));
      }
    }
    part(() => poly([[x - 6, y - 6], [x + 6, y - 6], [x + 6, y + 6], [x - 6, y + 6]], M("#14141e #2c2c3c #48485c", "none"), 0.05), "#08080e");
    part(() => ell(x, y, 4, 4, M(lit > 0.25 ? "#a01020 #e02830 #ff6848 #ffd8a0" : "#38060c #5c0c14 #86161c #b03430", "none", 1)), "#1c0408");
    put(x - 2, y - 2, hex(lit > 0.25 ? "#ffffff" : "#e89090"));
    line(x - 5, y - 7, x + 5, y - 7, "#8a8aa4", 1);
    // 煙突の煙
    for (let k = 0; k < 4; k++) {
      const p = (f / 48 + k / 4) % 1, sx = 117 + p * 24 + Math.sin(p * 7) * 3, sy = 6 - p * 0 + (1 - p) * 0;
      const r = 2 + Math.sin(p * Math.PI) * 3.4;
      if (p < 0.9) part(() => ell(sx + 3, sy + 8 - p * 2, r, r * 0.75, M("#9c9cb8 #ccd0e0 #f4f6fc", "soft")), "#6c6a88");
    }
    twinkle(f, 48, 10, 58, 63, 5, "#c8f4ff");
    twinkle(f, 48, 28, 97, 74, 5, "#c8f4ff");
    twinkle(f, 48, 40, 62, 13, 5);
    return show();
  };
})();
return bld_english_signal_box_hi;
},
function(){
const eq_bell_chime_halberd_hi = (() => {
  // 刃元に三つの金鈴が下がる巫女騎士の長槍　12fps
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

  const LACQ = M("#3a040c #6e0c14 #a81c1c #d83c2c #f87050", "soft", 1);
  const SILVER = M("#2e3450 #545e80 #8a96b4 #c0cce0 #eaf2fc #ffffff", "brush", 0.9);
  const GOLD = M("#4e2a08 #8a5410 #c88a1c #f0c038 #ffe474 #fffcd0", "soft", 1);
  const CORD = M("#5a0814 #961420 #d02c30 #f45c4c", "cloth");
  const SILK = M("#8c1020 #c42430 #ee4c44 #ff8c70", "grain");
  // 石突き(28,150)から穂先へ向かう軸
  const OX = 26, OY = 148, AX = 0.62, AY = -0.7846;
  const P = (u, v) => [OX + u * AX - v * AY, OY + u * AY + v * AX];
  function pole() {
    part(() => cap(...P(4, 0), ...P(124, 0), 4.4, 4.4, LACQ), "#1c0208");
    line(...P(8, -2), ...P(122, -2), "#ffa080");
    // 石突き
    part(() => { cap(...P(3, 0), ...P(10, 0), 4.6, 4.6, GOLD); ell(...P(1, 0), 3.6, 3.6, GOLD); }, "#2a1404");
    for (const u of [7]) line(...P(u, -5), ...P(u, 5), "#6e4008");
    // 握りの巻き布
    part(() => cap(...P(34, 0), ...P(56, 0), 4.6, 4.6, M("#140c34 #261c60 #40349a #6c5cd0", "cloth")), "#0a0620");
    for (let u = 35; u < 54; u += 5) { line(...P(u, -4), ...P(u + 4, 4), "#e8c460"); line(...P(u + 4, -4), ...P(u, 4), "#8c78e0"); }
    for (const u of [31, 59, 92]) part(() => poly([P(u - 1.5, -5.6), P(u + 1.5, -5.6), P(u + 1.5, 5.6), P(u - 1.5, 5.6)], GOLD, 0.12, 0.7), "#2a1404");
  }
  function head() {
    // 直槍の穂先
    part(() => {
      poly([P(127, -6), P(147, -4.5), P(166, 0), P(146, 0), P(127, 0)], SILVER, 0.24, 0.3);
      poly([P(127, 0), P(146, 0), P(166, 0), P(147, 4.5), P(127, 6)], SILVER, -0.08, 0.3);
      line(...P(128, 0), ...P(160, 0), "#ffffff");
    }, "#181c34");
    // 三日月刃
    const outer = [], inner = [];
    for (let i = 0; i <= 24; i++) {
      const t = -1.62 + i / 24 * 3.24;
      outer.push(P(122 + Math.sin(t) * 22 * -1 + 0, -6 - Math.cos(t) * 25));
    }
    for (let i = 24; i >= 0; i--) {
      const t = -1.62 + i / 24 * 3.24;
      inner.push(P(122 - Math.sin(t) * 22, -6 - Math.cos(t) * 12));
    }
    part(() => {
      poly(outer.concat(inner), SILVER, 0.12, 0.7);
      path(outer.slice(1, 24), "#ffffff", 1);
      path(outer.slice(3, 22).map((p, i) => [p[0] + 2 * AY * -1, p[1] + 2 * AX]), "#8a96b4", 1);
    }, "#181c34");
    for (const t of [-0.6, 0, 0.6]) { const q = P(122 - Math.sin(t) * 22, -6 - Math.cos(t) * 18); ell(q[0], q[1], 1.7, 1.7, GOLD); }
    part(() => { cap(...P(118, 0), ...P(130, 0), 6.6, 6.6, GOLD); ell(...P(124, 0), 3, 3, CORD); }, "#2a1404");
    put(...P(124, -1), hex("#ffc0b0"));
  }
  function bell(ax, ay, len, swing, r) {
    const bx = ax + Math.sin(swing) * len, by = ay + Math.cos(swing) * len;
    // 組紐
    part(() => {
      curve([[ax, ay], [(ax + bx) / 2 - Math.sin(swing) * 3, (ay + by) / 2], [bx, by - r + 1]], "#d02c30", 3);
    }, "#3a040c");
    for (let k = 1; k < 8; k += 2) put(ax + (bx - ax) * k / 8, ay + (by - ay) * k / 8, hex("#ff9c80"));
    // 房飾り
    part(() => {
      for (let i = -2; i <= 2; i++) curve([[bx, by + r - 1], [bx + i * 2 - Math.sin(swing) * 3, by + r + 7], [bx + i * 2.8 - Math.sin(swing) * 8, by + r + 14]], i % 2 ? "#f45c4c" : "#c41c28", 2);
    }, "#3a040c");
    part(() => {
      ell(bx, by - r + 1, 3, 3, GOLD);
      ell(bx, by, r, r, GOLD);
    }, "#2a1404");
    ring(bx, by - 1, r - 0.3, r * 0.34, 2, "#8a5410", 0, 0, Math.PI);
    ring(bx, by - 2.5, r - 0.6, r * 0.34, 1.4, "#fff4a0", 0, 0.2, 2.9);
    line(bx - r * 0.55, by + r * 0.45, bx + r * 0.55, by + r * 0.45, "#3a1c04", 2);
    ell(bx, by + r * 0.45, 2.2, 2.2, "#3a1c04");
    ell(bx - r * 0.42, by - r * 0.45, 2, 1.6, "#ffffff", -0.6);
    return [bx, by];
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("pole", pole);
    cached("head", head);
    const root = P(112, 3);
    // 鈴を吊る金の横木
    part(() => { curve([[root[0] - 12, root[1] - 5], [root[0] + 2, root[1] + 2], [root[0] + 20, root[1] + 6], [root[0] + 34, root[1] + 2]], "#f0c038", 3); ell(root[0] + 35, root[1] + 1, 3, 3, GOLD); ell(root[0] - 13, root[1] - 6, 3, 3, GOLD); }, "#2a1404");
    const s1 = Math.sin(a * 2) * 0.2, s2 = Math.sin(a * 2 - 1.3) * 0.2, s3 = Math.sin(a * 2 - 2.6) * 0.2;
    const b1 = bell(root[0] - 10, root[1] - 3, 34, s1, 9);
    const b3 = bell(root[0] + 31, root[1] + 4, 24, s3, 9);
    const b2 = bell(root[0] + 11, root[1] + 5, 46, s2, 10);
    // 澄んだ音の波紋
    for (const [b, ph, r0] of [[b1, 0, 10], [b2, 0.33, 11], [b3, 0.66, 10]]) {
      const p = (f / 24 + ph) % 1, r = r0 + 3 + p * 9;
      const c = p < 0.35 ? "#fff8b0" : p < 0.65 ? "#ffd048" : "#e8a030";
      if (p < 0.85) { ring(b[0], b[1], r, r, 1.5, c, 0, -0.45, 0.45); ring(b[0], b[1], r, r, 1.5, c, 0, 2.7, 3.6); }
    }
    twinkle(f, 48, 2, ...P(156, -1), 8, "#c8e4ff");
    twinkle(f, 48, 18, ...P(128, -30), 6, "#c8e4ff");
    twinkle(f, 48, 30, b2[0] - 4, b2[1] - 5, 6);
    twinkle(f, 48, 40, ...P(62, -3), 5);
    return show();
  };
})();
return eq_bell_chime_halberd_hi;
},
function(){
const nat_blue_elf_cup_fungus_hi = (() => {
  // 倒木に鮮やかな青緑の小さな杯が並ぶ菌類　12fps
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

  const BARK = M("#161a18 #28332c #3c4c3e #566852 #78886a #9ea888", "grain");
  const STAIN = M("#0a2a32 #10505a #187c7c #28a49a #54ccb4", "speck");
  const END = M("#1c2c28 #2c4c44 #44706a #6a968a #9cc0ac", "speck");
  const CUP = M("#06384a #0a6474 #0f94a0 #1cc0c0 #4ce4d8 #b0fff0", "soft", 0.9);
  const INNER = M("#042a3c #06465a #0a6a7c #129498 #34c0b8", "speck");
  const MOSS = M("#14300e #265218 #427c22 #6aa430 #a0cc4c", "pores");
  function logBody() {
    const top = [[20, 106], [40, 97], [66, 100], [92, 92], [118, 95], [140, 90]];
    const bot = [[142, 126], [122, 134], [96, 137], [70, 144], [42, 140], [22, 134]];
    part(() => {
      poly(spline(top).concat(spline(bot)), BARK, -0.04, 0.9);
      // 樹皮の裂け目
      for (let k = 0; k < 17; k++) {
        const x = 22 + hash(k, 1) * 100, y = 103 + (k % 6) * 6.4 + hash(k, 2) * 3, l = 10 + hash(k, 3) * 20;
        curve([[x, y + 2], [x + l * 0.5, y - 1 + hash(k, 4) * 3], [x + l, y]], "#161c18", 2);
        curve([[x + 1, y], [x + l * 0.5, y - 3 + hash(k, 4) * 3], [x + l - 1, y - 2]], "#8a9a78", 1);
      }
      // 青緑に染まった菌糸
      for (let y = 92; y < 146; y++) for (let x = 20; x < 144; x++) {
        const c = get(x, y);
        if (!c) continue;
        const n = noise(x * 0.055, y * 0.09) + noise(x * 0.2, y * 0.2) * 0.3;
        if (n > 0.7) put(x, y, tone(STAIN, (c >> 8 & 255) / 210 + 0.08, x, y));
      }
    }, "#08100c");
    // 切り口の年輪
    part(() => {
      ell(24, 120, 12, 16, END, -0.15);
      for (const [rx, ry] of [[9, 12.4], [6, 8.6], [3, 4.6]]) ring(24, 120, rx, ry, 1.3, "#1c3c38", -0.15);
      line(24, 120, 32, 111, "#10242a"); line(24, 120, 17, 130, "#10242a");
    }, "#0a1410");
    // 右端の折れ口
    part(() => poly([[134, 93], [145, 86], [143, 98], [153, 101], [144, 108], [151, 118], [138, 126], [136, 108]], END, -0.08, 0.6), "#0a1410");
    line(137, 97, 147, 101, "#9cc0ac"); line(137, 112, 147, 117, "#2c4c44");
    // こけ
    for (const [x, y, rx] of [[34, 138, 13], [58, 141, 10], [112, 133, 14], [132, 126, 9], [30, 103, 8], [101, 94, 7]]) {
      part(() => {
        ell(x, y, rx, 4.4, MOSS);
        for (let i = 0; i < rx; i++) ell(x - rx + i * 2, y - 1.4 + hash(i, x) * 3, 2, 2, MOSS);
      }, "#12240c");
      for (let i = 0; i < rx; i++) put(x - rx + hash(i, y) * rx * 2, y - 4 + hash(y, i) * 4, hex("#d0f070"));
    }
  }
  function cup(x, y, r, h, tilt, pulse) {
    const ry = r * 0.46, c = Math.cos(tilt), s = Math.sin(tilt);
    const bx = x - s * h, by = y + c * h;
    part(() => {
      tube([[bx + 1, by + 2], [(x + bx) / 2 + 1.5, (y + by) / 2 + 2], [x, y + ry * 0.6]], Math.max(1.8, r * 0.2), r * 0.34, CUP);
      // お椀の外側
      area(x - r - 1, y - r, x + r + 1, y + r * 1.2, CUP, (px, py) => {
        const u = (px - x) * c + (py - y) * s, v = -(px - x) * s + (py - y) * c;
        const q = u / r;
        if (Math.abs(q) > 1 || v < 0 || v > r * 0.92 * Math.sqrt(1 - q * q * 0.93)) return null;
        return 0.62 - q * 0.36 - v / r * 0.3 + (q > 0.78 ? 0.14 : 0);
      });
      ell(x, y, r, ry, CUP, tilt);
    }, "#032430");
    part(() => ell(x, y + 0.6, r - 2.4, Math.max(2, ry - 1.8), INNER, tilt), "");
    area(x - r, y - r, x + r, y + r, INNER, (px, py) => {
      const u = ((px - x) * c + (py - y) * s) / (r - 2.6), v = (-(px - x) * s + (py - y - 0.6) * c) / Math.max(2, ry - 2);
      if (u * u + v * v > 1) return null;
      return 0.3 + v * 0.34 + u * 0.14 + (pulse && u * u + v * v < 0.2 ? 0.18 : 0);
    });
    ring(x, y, r - 0.8, ry - 0.8, 1.6, "#8cfce8", tilt, 0.15, 3);
    ring(x, y, r - 0.8, ry - 0.8, 1.4, "#c8fff4", tilt, 3.5, 4.9);
    ell(x - r * 0.56, y + ry + 2, Math.max(1, r * 0.1), Math.max(1.4, r * 0.18), "#d8fff8", 0.3);
    for (let i = 0; i < r / 2; i++) put(x + (hash(i, x) - 0.5) * r, y + (hash(x, i) - 0.3) * ry, hex("#6cf0dc"));
  }
  function cups() {
    cup(52, 66, 19, 36, -0.16);
    cup(98, 50, 22, 46, 0.06);
    cup(132, 72, 13, 22, 0.28);
    cup(74, 80, 14, 25, 0.04);
    cup(117, 92, 16, 14, -0.08, true);
    cup(32, 90, 10, 14, -0.32);
    cup(90, 104, 11, 10, -0.05, true);
    cup(57, 108, 9, 8, 0.16);
    cup(136, 108, 8, 7, 0.3);
    cup(73, 117, 6, 6, -0.2);
    cup(108, 118, 5.4, 4, 0.1);
    cup(43, 118, 5, 4, -0.1);
  }
  const CUPS = [[52, 66, 19], [98, 50, 22], [132, 72, 13], [74, 80, 14], [117, 92, 16], [32, 90, 10], [90, 104, 11]];
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("log", logBody);
    cached("cups", cups);
    // 舞い上がる白い胞子
    for (let i = 0; i < 30; i++) {
      const c = CUPS[i % CUPS.length], p = (f / 48 + hash(i, 11)) % 1;
      const x = c[0] + (hash(i, 5) - 0.5) * c[2] * 1.3 + Math.sin(a * 2 + i) * 3 * p;
      const y = c[1] - 3 - p * 36;
      const r = p < 0.6 ? (i % 3 === 0 ? 2 : 1.2) : 0.8;
      if (p > 0.9 || y < 8) continue;
      if (r > 1) part(() => ell(x, y, r, r, "#f4fffc"), "#3c9c9c");
      else { put(x, y, hex("#4cb8b0")); put(x + 1, y, hex("#b0f4e8")); }
    }
    twinkle(f, 48, 4, 84, 47, 7, "#90ffe8");
    twinkle(f, 48, 16, 40, 66, 6, "#90ffe8");
    twinkle(f, 48, 28, 108, 92, 5, "#90ffe8");
    twinkle(f, 48, 38, 138, 72, 5, "#90ffe8");
    return show();
  };
})();
return nat_blue_elf_cup_fungus_hi;
},
function(){
const mon_bookmark_ribbon_snake_hi = (() => {
  // 古書から這い出る赤い栞リボンの小竜精　12fps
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

  const COVER = M("#06241c #0c3e2c #125a3c #1c7a4e #34a066 #66c484", "speck", 0.6);
  const PAGE = M("#a88c60 #c8ae80 #e2cca0 #f4e4bc #fff6da", "brush");
  const GOLD = M("#5a3408 #94600e #cc9420 #f4c43c #ffe880 #fffcd8", "soft", 1);
  const SILK = M("#4a0412 #820c1c #bc1c28 #e43c38 #ff7060 #ffaa90", "soft", 0.9);
  const HORN = M("#8a6830 #c8a458 #f0d890 #fff8d0", "grain", 0.8);
  function book() {
    // 裏表紙
    part(() => poly([[14, 126], [96, 139], [150, 112], [150, 122], [98, 152], [14, 137]], COVER, -0.16, 0.5), "#03100c");
    // 小口（ページ）
    part(() => {
      poly([[18, 114], [96, 127], [96, 142], [18, 129]], PAGE, 0.06, 0.3);
      poly([[96, 127], [147, 101], [147, 116], [96, 142]], PAGE, -0.16, 0.3);
    }, "#3c2814");
    for (let k = 0; k < 6; k++) {
      line(19, 116.5 + k * 2.4, 95, 129 + k * 2.4, k % 2 ? "#a88c60" : "#fff6da");
      line(97, 129 + k * 2.4, 146, 104 + k * 2.4, k % 2 ? "#86683c" : "#d8c090");
    }
    // 表紙
    part(() => {
      poly([[14, 112], [66, 87], [150, 98], [97, 126]], COVER, 0.1, 0.5);
      poly([[14, 112], [97, 126], [97, 131], [14, 117]], COVER, -0.05, 0.3);
      poly([[97, 126], [150, 98], [150, 103], [97, 131]], COVER, -0.2, 0.3);
    }, "#03100c");
    // 金の箔押し枠
    path([[25, 111.5], [68, 91], [137, 100], [95, 121.5], [25, 111.5]], "#cc9420", 1);
    path([[31, 111.5], [69, 93.5], [130, 101.5], [94, 119], [31, 111.5]], "#f4c43c", 1);
    // 角金具
    for (const p of [[[14, 112], [28, 105.5], [31, 115]], [[97, 126], [81, 123.5], [100, 116]], [[150, 98], [134, 96], [137, 105]], [[66, 87], [54, 93], [80, 89]]])
      part(() => { poly(p, GOLD, 0.06, 0.6); ell((p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3, 1.6, 1.4, GOLD); }, "#2c1804");
    // 表紙の紋章
    part(() => { poly([[44, 109], [57, 103], [70, 110], [57, 116]], GOLD, 0, 0.5); poly([[51, 109.5], [57, 106.5], [63, 110], [57, 113]], COVER, 0.1); }, "#2c1804");
    // 背の金線
    for (const x of [24, 30]) { line(x, 115 + (x - 14) * 0.16, x, 134 + (x - 14) * 0.16, "#cc9420", 2); }
  }
  // 体と頭（2コマごとに姿勢を作り置き）
  function serpent(f) {
    const a = f / 48 * TAU;
    const sway = Math.sin(a), sw2 = Math.sin(a - 1);
    // ページから垂れる二股の栞
    const tx = sway * 2;
    part(() => {
      tube([[100, 120], [112, 130], [114 + tx * 0.5, 140], [118 + tx, 146]], 4.6, 4.2, SILK);
      poly([[113 + tx, 142], [123 + tx, 142], [127 + tx, 153], [119 + tx, 149], [112 + tx, 153]], SILK, -0.04, 0.5);
    }, "#24020a");
    curve([[102, 120], [112, 129], [113 + tx * 0.5, 139], [117 + tx, 146]], "#ffd060", 1);
    // 胴：本からS字に立ち上がる
    const body = [[100, 118], [118, 108], [112, 94], [86 + sw2 * 2, 92], [68 + sw2 * 4, 80], [72 + sway * 5, 62], [80 + sway * 7, 52]];
    part(() => tube(body, 7.6, 9.6, SILK), "#24020a");
    const q = spline(body);
    // 腹の金刺繍と鱗
    for (let i = 4; i < q.length - 2; i += 5) {
      const x = q[i][0], y = q[i][1], dx = q[i + 1][0] - x, dy = q[i + 1][1] - y, l = Math.hypot(dx, dy) || 1;
      curve([[x - dy / l * 6, y + dx / l * 6], [x + dx / l * 2.6, y + dy / l * 2.6], [x + dy / l * 6, y - dx / l * 6]], "#96101e", 1);
      ell(x, y, 1.6, 1.6, "#ffc848"); put(x - 1, y - 1, hex("#fff4b0"));
    }
    // 頭
    const hx = 82 + sway * 8, hy = 44 + Math.round(Math.sin(a * 2) * 2), tilt = sway * 0.14;
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const H = (x, y) => [hx + x * c - y * s, hy + x * s + y * c];
    for (const d of [-1, 1]) {
      part(() => tube([H(d * 10, -13), H(d * 15, -22), H(d * 14, -31)], 4, 0.8, HORN), "#3a2408");
      for (let k = 1; k < 4; k++) line(...H(d * (10 + k * 1.4) - 2.4, -13 - k * 4), ...H(d * (10 + k * 1.4) + 2.4, -13 - k * 4), "#a88440");
      // ひれ耳
      part(() => {
        poly([H(d * 17, -6), H(d * 32, -13 + sw2 * 2), H(d * 28, -3), H(d * 33, 3 + sw2 * 2), H(d * 17, 7)], SILK, -0.06, 0.5);
      }, "#24020a");
      line(...H(d * 18, -2), ...H(d * 29, -10 + sw2 * 2), "#ffc848"); line(...H(d * 18, 2), ...H(d * 29, 3 + sw2 * 2), "#ffc848");
    }
    part(() => ell(hx, hy, 22, 18.5, SILK, tilt), "#24020a");
    part(() => ell(...H(0, 8), 14, 9, M("#c43830 #ea6450 #ff9474 #ffc4a0", "soft"), tilt), "#8c101c");
    // 金の目
    const blink = f >= 30 && f < 33;
    for (const d of [-1, 1]) {
      const e = H(d * 10, -3);
      if (blink) { curve([H(d * 10 - 5, -3), H(d * 10, -0.5), H(d * 10 + 5, -3)], "#24020a", 2); continue; }
      part(() => ell(e[0], e[1], 6.2, 7, GOLD), "#24020a");
      part(() => ell(e[0] + sway, e[1] + 0.6, 2.8, 4.8, M("#0c0408 #2c1420", "none")), "");
      ell(e[0] - 1.6 + sway, e[1] - 2.2, 1.9, 1.9, "#ffffff");
      put(e[0] + 2 + sway, e[1] + 3, hex("#ffffff"));
    }
    for (const d of [-1, 1]) { put(...H(d * 3, 5), hex("#5a0414")); put(...H(d * 3 + 1, 5), hex("#5a0414")); ell(...H(d * 16, 6), 3.4, 2, "#ff8c8c", tilt); }
    curve([H(-7, 10), H(-3, 13), H(0, 11), H(3, 13), H(7, 10)], "#5a0414", 1);
    part(() => poly([H(-6, 11), H(-3, 11), H(-4.5, 16)], HORN, 0.2), "#3a0410");
    // おでこの刺繍
    part(() => poly([H(0, -17), H(4, -12), H(0, -8), H(-4, -12)], GOLD, 0.1), "#5a0414");
    // ちろりと出る舌
    if (f % 24 >= 8 && f % 24 < 15) {
      curve([H(0, 14), H(1, 19), H(-2, 23)], "#ff98b0", 2); curve([H(1, 19), H(4, 22)], "#ff98b0", 2);
    }
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("book", book);
    cached("pose" + (f >> 1), () => serpent(f & ~1));
    twinkle(f, 48, 4, 57, 108, 6);
    twinkle(f, 48, 20, 130, 74, 6);
    twinkle(f, 48, 34, 38, 66, 5);
    twinkle(f, 48, 42, 136, 100, 5);
    return show();
  };
})();
return mon_bookmark_ribbon_snake_hi;
},
function(){
const char_stained_quill_illuminator_hi = (() => {
  // 金箔と極細筆で写本を彩る中世の彩飾書記　12fps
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

  const ROBE = M("#1c0c0a #381c10 #583018 #7a4824 #a06834 #c48c50", "cloth");
  const SKIN = M("#8a4430 #bc6c48 #e29870 #f8c098 #ffe0c0", "soft");
  const HAIR = M("#1e0c08 #44200e #6e3816 #9a5824 #c4813a", "fur");
  const WOOD = M("#2a1208 #4e2610 #7c421a #aa6428 #d49046", "wood");
  const PARCH = M("#a8875a #cdb080 #e8d4a4 #faecc4 #fffadc", "speck");
  const GOLD = M("#6a3e06 #a86c10 #e0a420 #ffd444 #fff090 #fffce0", "speck", 1);
  const IRON = M("#141018 #2e2a38 #504c60 #807c94 #b4b0c4", "none", 1);
  // 傾いた書見台の上の座標（u:右へ 0..1, v:下へ 0..1）
  const D = (u, v) => [84 + u * 54 - v * 8, 70 - u * 16 + v * 38 - u * v * 2];
  const Q = (u0, v0, u1, v1) => [D(u0, v0), D(u1, v0), D(u1, v1), D(u0, v1)];
  function furniture() {
    // 腰かけ
    part(() => {
      cap(26, 120, 22, 150, 3.4, 3, WOOD); cap(58, 122, 62, 150, 3.4, 3, WOOD);
      cap(25, 138, 60, 138, 2, 2, WOOD);
      poly([[18, 116], [62, 116], [66, 123], [20, 124]], WOOD, 0.1, 0.4);
    }, "#1a0a04");
    // 書見台の脚
    part(() => {
      poly([[106, 94], [117, 92], [119, 146], [108, 146]], WOOD, -0.06, 0.6);
      poly([[92, 145], [136, 142], [144, 151], [88, 153]], WOOD, 0.02, 0.5);
      ell(113, 118, 8, 4, WOOD);
    }, "#1a0a04");
  }
  function desk() {
    part(() => {
      poly(Q(-0.1, -0.1, 1.08, 1.1), WOOD, 0.02, 0.4);
      poly([D(-0.1, 1.1), D(1.08, 1.1), [D(1.08, 1.1)[0] - 1, D(1.08, 1.1)[1] + 7], [D(-0.1, 1.1)[0], D(-0.1, 1.1)[1] + 7]], WOOD, -0.2, 0.3);
      line(...D(-0.06, 1), ...D(1.04, 1), "#d49046", 2);
    }, "#1a0a04");
    part(() => poly(Q(0.03, 0.03, 0.95, 0.91), PARCH, 0.05, 0.3), "#5a3818");
    // 飾り頭文字
    part(() => poly(Q(0.09, 0.1, 0.35, 0.43), M("#101c5c #20389c #3860d0 #6c9cf0", "speck"), 0.04, 0.3), "#6a3e06");
    path([D(0.13, 0.39), D(0.21, 0.14), D(0.31, 0.39)], "#ffd444", 2);
    line(...D(0.165, 0.29), ...D(0.27, 0.29), "#ffd444", 2);
    for (const [u, v] of [[0.12, 0.15], [0.31, 0.15], [0.32, 0.3], [0.12, 0.3]]) put(...D(u, v), hex("#ff6050"));
    // 蔓草の縁取り
    const vine = [];
    for (let i = 0; i <= 14; i++) vine.push(D(0.07 + Math.sin(i * 1.3) * 0.02, 0.48 + i * 0.028));
    curve(vine, "#2c7c3c", 1);
    for (let i = 1; i < 14; i += 3) { const p = D(0.07 + (i % 2 ? 0.04 : -0.01), 0.48 + i * 0.028); ell(p[0], p[1], 1.8, 1.4, i % 2 ? "#c42c30" : "#3c9c4c"); }
    // 本文の行
    for (let r = 0; r < 8; r++) {
      const v = 0.14 + r * 0.095, start = v < 0.46 ? 0.4 : 0.14, end = r === 7 ? 0.6 : 0.89;
      let u = start;
      for (let k = 0; u < end; k++) {
        const w = 0.035 + hash(r, k) * 0.07;
        line(...D(u, v), ...D(Math.min(end, u + w), v), r === 0 ? "#a41c24" : "#4a3020", 1);
        if (k % 2 === 0) put(D(u + 0.01, v)[0], D(u + 0.01, v)[1] - 1, hex("#4a3020"));
        u += w + 0.03;
      }
    }
    // インク壺
    part(() => {
      lathe(143, [[60, 4], [63, 6], [70, 8], [74, 6]], IRON);
      ell(143, 60, 4.4, 2, "#0c0810");
    }, "#0c0810");
    part(() => tube([[143, 60], [146, 46], [153, 34]], 1.4, 1, M("#8c8ca8 #d4d4e4 #ffffff", "none")), "#3c3c54");
    part(() => poly([[145, 50], [146, 36], [153, 25], [157, 30], [153, 43]], M("#9c9cb8 #ccd0e0 #f0f2fa #ffffff", "grain"), 0.1, 0.5), "#3c3c54");
    line(146, 48, 154, 30, "#8888a4");
  }
  function monk(bob) {
    // 背と胴
    part(() => {
      poly([[24, 118], [22, 92], [28, 74], [42, 66 + bob], [60, 70 + bob], [68, 90], [66, 104], [84, 108], [86, 146], [68, 148], [64, 122], [42, 124]], ROBE, 0, 0.8);
      curve([[36, 84], [40, 100], [34, 114]], "#2a1408", 2);
      curve([[52, 92], [56, 106], [70, 112]], "#2a1408", 2);
      curve([[68, 122], [74, 134], [72, 146]], "#2a1408", 2);
    }, "#120604");
    part(() => ell(79, 148, 10, 4.6, WOOD), "#120604");
    // 縄の帯
    curve([[30, 108], [46, 112], [64, 104]], "#c4a460", 3);
    curve([[46, 112], [44, 124], [46, 132]], "#c4a460", 2); ell(46, 133, 2.6, 3, "#e8cc88");
    // 頭巾
    part(() => tube([[33, 66 + bob], [44, 62 + bob], [62, 66 + bob]], 8, 6.6, ROBE), "#120604");
    // 頭
    const hx = 57, hy = 44 + bob;
    part(() => ell(hx, hy, 18, 19, SKIN), "#3c1408");
    part(() => {
      area(hx - 22, hy - 16, hx + 14, hy + 18, HAIR, (x, y) => {
        const dx = (x - hx) / 19.4, dy = (y - hy) / 20;
        if (dx * dx + dy * dy > 1) return null;
        if (y < hy - 8 + Math.sin(x * 0.9) * 1.6 || (x > hx - 2 && y > hy - 3 + Math.sin(x) * 1) || y > hy + 13 || (x > hx + 6 && y > hy - 7)) return null;
        return 0.55 - dx * 0.3 - (y - hy + 4) * 0.016 + Math.sin(x * 0.8 + y * 0.35) * 0.1;
      });
    }, "#1c0804");
    ell(hx - 1, hy - 14, 10, 4.6, SKIN); ell(hx - 4, hy - 16, 3, 1.2, "#fff0d8");
    part(() => ell(hx - 4, hy + 2, 4, 5, SKIN), "#7a3420"); put(hx - 4, hy + 2, hex("#bc6c48")); put(hx - 4, hy + 3, hex("#bc6c48"));
    part(() => ell(hx + 18, hy + 4, 3.6, 3, SKIN), "#7a3420");
    // 丸眼鏡と目
    const blink = bob > 0;
    for (const [x, r] of [[hx + 6, 6], [hx + 17, 4.6]]) {
      ell(x, hy - 1, r - 0.8, r - 0.8, M("#a8d0e4 #e0f4fc #ffffff", "none"));
      if (blink) line(x - 1, hy, x + 2, hy, "#2a0c08", 1); else ell(x + 1, hy, 1.6, 2, "#2a0c08");
      ring(x, hy - 1, r, r, 1.4, "#4a3424"); put(x - 2, hy - 3, hex("#ffffff"));
    }
    line(hx + 11, hy - 2, hx + 13, hy - 2, "#4a3424"); line(hx, hy - 2, hx - 3, hy, "#4a3424");
    curve([[hx + 3, hy - 9], [hx + 8, hy - 10], [hx + 12, hy - 8]], "#6e3816", 2);
    curve([[hx + 8, hy + 10], [hx + 12, hy + 11], [hx + 15, hy + 9]], "#8a2c20", 1);
    ell(hx + 7, hy + 7, 3.4, 2, "#f08870");
    // 左手は頁を押さえる
    part(() => tube([[46, 76], [58, 100], [82, 108]], 8.6, 6, ROBE), "#120604");
    part(() => { ell(87, 108, 6, 4.4, SKIN); cap(89, 107, 95, 106, 2, 1.6, SKIN); cap(89, 110, 94, 110, 1.8, 1.5, SKIN); }, "#5a2010");
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    const bob = f >= 40 && f < 45 ? 1 : 0;
    cached("back", furniture);
    cached("desk", desk);
    cached("monk" + bob, () => monk(bob));
    // 右腕と極細筆（ちょんちょんと運ぶ）
    const tap = (f % 12 < 6) ? [0, 1, 3, 4, 2, 1][f % 12] : 0;
    const col = Math.floor(f / 12), tipX = 103 + col * 3.6, tipY = 82 - col * 1 + tap;
    part(() => tube([[52, 72 + bob], [70, 92], [tipX - 17, tipY - 1]], 9.4, 5.6, ROBE), "#120604");
    part(() => cap(tipX - 19, tipY, tipX - 16, tipY - 1, 6, 6, ROBE), "#120604");
    part(() => cap(tipX - 17, tipY - 18, tipX - 2, tipY - 3, 1.2, 1.2, WOOD), "#1a0a04");
    part(() => {
      ell(tipX - 11, tipY - 6, 5.4, 4.4, SKIN, 0.5);
      cap(tipX - 10, tipY - 9, tipX - 6, tipY - 6, 2, 1.6, SKIN);
    }, "#5a2010");
    part(() => cap(tipX - 3, tipY - 4, tipX, tipY, 1.8, 0.4, GOLD), "#4a2c04");
    // 塗り終えた金箔
    for (let k = 0; k <= col; k++) { const x = 103 + k * 3.6, y = 83 - k; ell(x, y + 2, 2, 1.4, GOLD); put(x - 1, y + 1, hex("#fffce0")); }
    // 舞う金粉
    for (let i = 0; i < 12; i++) {
      const p = (f / 24 + hash(i, 2)) % 1;
      const x = 104 + (hash(i, 3) - 0.5) * 34 + Math.sin(a + i) * 2, y = 80 - p * 30 + hash(i, 4) * 12;
      if (p > 0.85) continue;
      put(x, y, hex("#e0a420")); if (p < 0.5) { put(x + 1, y, hex("#ffd444")); put(x, y - 1, hex("#fff090")); put(x + 1, y - 1, hex("#b87c10")); }
    }
    twinkle(f, 48, 3, 100, 80, 6);
    twinkle(f, 48, 17, 126, 66, 5);
    twinkle(f, 48, 29, 94, 89, 7);
    twinkle(f, 48, 39, 117, 55, 5);
    return show();
  };
})();
return char_stained_quill_illuminator_hi;
},
function(){
const ui_boolean_union_shapes_hi = (() => {
  // 丸と四角が重なって一つに合体する図形UI　12fps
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

  const BLUE = M("#0e2478 #163ca8 #2058d4 #3078f0 #56a0fc #94c8ff #d0e8ff", "none");
  const AQUA = M("#04586c #087c94 #0ea4bc #20c4d8 #4ce0ec #94f4f8 #dcffff", "none");
  const FUSED = M("#0c3c8c #125cb8 #1880dc #28a4ec #4cc4f4 #8ce0fc #d4f8ff", "none");
  const WHITE = hex("#ffffff"), GLOW = hex("#a4f0ff");
  const PANEL = M("#c4cce4 #dce2f2 #eef2fc", "none");
  const OUTLINE = hex("#0c1450"), SEAM = hex("#e4ffff"), DEEP = hex("#081860"), SHADOW = hex("#7c88b4");
  const sh = new Uint8Array(N);
  let shapeKey = "";
  function frameUI() {
    // 選択枠（破線）と四隅のハンドル
    for (let x = 17; x <= 146; x++) if ((x % 9) < 5) for (const y of [22, 141]) { put(x, y, hex("#4c68c0")); put(x, y + 1, hex("#4c68c0")); }
    for (let y = 22; y <= 141; y++) if ((y % 9) < 5) for (const x of [17, 146]) { put(x, y, hex("#4c68c0")); put(x + 1, y, hex("#4c68c0")); }
    for (const [x, y] of [[17, 22], [146, 22], [17, 141], [146, 141]])
      part(() => poly([[x - 5, y - 5], [x + 6, y - 5], [x + 6, y + 6], [x - 5, y + 6]], PANEL, 0.2, 0.4), "#2c448c");
    // 上の操作ボタン（和・差・交差）
    for (let k = 0; k < 3; k++) {
      const x = 58 + k * 24, y = 11;
      part(() => poly([[x - 10, y - 5], [x - 8, y - 7], [x + 9, y - 7], [x + 11, y - 5], [x + 11, y + 6], [x + 9, y + 8], [x - 8, y + 8], [x - 10, y + 6]], k === 0 ? M("#1850b8 #2874e0 #58a0f8", "none") : PANEL, 0.05, 0.3), "#24347c");
      const on = k === 0 ? "#ffffff" : "#5c6ca8", off = k === 0 ? "#2874e0" : "#dce2f2";
      ell(x - 1.5, y - 1, 4.2, 4.2, k === 2 ? off : on);
      poly([[x, y], [x + 7, y], [x + 7, y + 6], [x, y + 6]], k === 0 ? on : off);
      if (k > 0) { ring(x - 1.5, y - 1, 4, 4, 1.2, on); path([[x, y], [x + 6, y], [x + 6, y + 5], [x, y + 5], [x, y]], on); }
      if (k === 2) poly([[x, y], [x + 2.6, y], [x, y + 3]], on);
    }
  }
  return function (frame = 0) {
    const f = begin(frame, 48);
    cached("frame", frameUI);
    // 離れた状態 → 寄り添う → 合体 → 光る → 戻る
    const ease = t => t * t * (3 - 2 * t);
    const k = f < 6 ? 0 : f < 18 ? ease((f - 6) / 12) : f < 38 ? 1 : f < 46 ? 1 - ease((f - 38) / 8) : 0;
    const merged = f >= 19 && f < 38;
    const cx = Math.round(56 + k * 10), cy = Math.round(64 + k * 9), R = 36;
    const sx = Math.round(84 - k * 10), sy = Math.round(84 - k * 9), W = 54, H = 52, C = 7;
    // 図形の内外は行ごとの帯で塗っておく（1=丸、2=四角）
    const key = cx + "_" + cy + "_" + sx + "_" + sy;
    if (key !== shapeKey) {
      shapeKey = key;
      sh.fill(0);
      for (let y = cy - R; y <= cy + R; y++) {
        const d = Math.floor(Math.sqrt(R * R - (y - cy) ** 2));
        sh.fill(1, y * S + cx - d, y * S + cx + d + 1);
      }
      for (let y = sy; y <= sy + H; y++) {
        const dy = Math.max(sy + C - y, y - (sy + H - C), 0), d = Math.floor(Math.sqrt(C * C - dy * dy));
        for (let i = y * S + sx + C - d, e = y * S + sx + W - C + d; i <= e; i++) sh[i] |= 2;
      }
    }
    const edge = (bit, i, d) => !(sh[i - d] & bit) || !(sh[i + d] & bit) || !(sh[i - d * S] & bit) || !(sh[i + d * S] & bit);
    const fade = clamp((f - 16) / 6, 0, 1) * clamp((40 - f) / 4, 0, 1);
    cached(["shape", cx, cy, sx, sy, fade].join("_"), () => {
      // 落ち影
      for (let y = 26; y < 146; y++) for (let x = 16 + (y & 1); x < 148; x += 2) { const i = y * S + x; if (!sh[i] && sh[i - 6 * S - 5]) put(x, y, SHADOW); }
      const shadeS = (x, y) => tone(AQUA, 0.82 - (x - sx) / W * 0.24 - (y - sy) / H * 0.46 + (x - sx + y - sy < 30 ? 0.04 : 0), x, y);
      const shadeC = (x, y) => tone(BLUE, 0.52 - (x - cx) / R * 0.2 - (y - cy) / R * 0.3, x, y);
      for (let y = 22; y < 148; y++) for (let x = 16; x < 148; x++) {
        const i = y * S + x, v = sh[i];
        if (!v) {
          if (sh[i - 2] || sh[i + 2] || sh[i - 2 * S] || sh[i + 2 * S]) put(x, y, OUTLINE);
          continue;
        }
        const a = v & 1, b = v & 2;
        let col;
        if (fade > 0 && (fade >= 1 || hash(x, y) < fade)) col = tone(FUSED, 0.86 - (x - 30) / 110 * 0.3 - (y - 38) / 100 * 0.46, x, y);
        else col = !b ? shadeC(x, y) : !a ? shadeS(x, y) : mix(shadeC(x, y), shadeS(x, y), 0.55);
        // 重なりの境界線（合体とともに消える）
        if (fade < 0.85) {
          const seam = b ? edge(2, i, 2) : edge(1, i, 2);
          if (seam && hash(y, x) >= fade) col = b ? SEAM : OUTLINE;
        }
        if (edge(3, i, 1)) col = OUTLINE;
        else if (edge(3, i, 3)) col = sh[i - 4 * S - 4] ? mix(col, DEEP, 0.3) : mix(col, WHITE, 0.55);
        put(x, y, col);
      }
    });
    // 光沢
    ell(cx - 17, cy - 20, 8, 4, "#e4f4ff", -0.7); ell(cx - 25, cy - 9, 2, 2, "#e4f4ff");
    cap(sx + W - 14, sy + 9, sx + W - 9, sy + 14, 2, 2, "#f0ffff");
    // 合体の瞬間に輪郭が白く光る
    if (merged) {
      const t = (f - 19) / 19;
      for (let y = 22; y < 148; y++) for (let x = 16; x < 148; x++) {
        const i = y * S + x;
        if (!sh[i]) continue;
        const rim = edge(3, i, 3);
        const d = x + y - (50 + t * 250);
        if (rim && f < 30) put(x, y, f < 24 ? WHITE : GLOW);
        else if (rim && Math.abs(d) < 18) put(x, y, WHITE);
        else if (Math.abs(d) < 7) put(x, y, mix(get(x, y), WHITE, Math.abs(d) < 3 ? 0.6 : 0.3));
      }
      // 合体を知らせる光の短線
      const r = Math.min(10, (f - 19) * 2);
      if (f < 29) for (const [x, y, dx, dy] of [[36, 46, -1, -1], [128, 112, 1, 1], [112, 46, 1, -1], [52, 116, -1, 1]]) line(x + dx * r * 0.4, y + dy * r * 0.4, x + dx * r, y + dy * r, "#2c98e8", 2);
    }
    // 合体前は各図形の中心点
    if (fade <= 0) for (const [x, y] of [[cx - 8, cy - 2], [sx + W / 2 + 6, sy + H / 2 + 4]]) {
      part(() => poly([[x - 3, y - 3], [x + 4, y - 3], [x + 4, y + 4], [x - 3, y + 4]], PANEL, 0.3), "#0c1450");
    }
    // カーソル
    const px = sx + W - 6, py = sy + H - 12;
    part(() => poly([[px, py], [px, py + 19], [px + 5, py + 15], [px + 8, py + 22], [px + 12, py + 20], [px + 9, py + 13], [px + 15, py + 13]], M("#c4cce4 #eef2fc #ffffff", "none"), 0.3, 0.3), "#0c1450");
    twinkle(f, 48, 20, cx - 24, cy - 26, 9, "#b4f4ff");
    twinkle(f, 48, 25, sx + W - 3, sy + 4, 7, "#b4f4ff");
    twinkle(f, 48, 30, sx + 6, sy + H - 2, 6, "#b4f4ff");
    return show();
  };
})();
return ui_boolean_union_shapes_hi;
},
function(){
const ani_harlequin_shrimp_hi = (() => {
  // 白地に紫の水玉模様が華麗なフリソデエビ　12fps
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

  const SHELL = M("#6c6490 #9a96b8 #c6c4da #e6e4f0 #f8f8fc #ffffff", "soft", 0.6);
  const SPOT = M("#1c0c5c #34189c #5030c8 #7458e4 #a490f8", "speck", 0.8);
  const RIM = M("#8c2c0c #c45014 #f08028 #ffb458", "soft");
  const EYE = M("#0c0818 #241c38 #48405c", "none", 1);
  const CX = 82;
  // 水玉：橙の縁＋紫青の芯＋小さな照り
  function spot(x, y, rx, ry, a) {
    ell(x, y, rx + 1.8, ry + 1.8, RIM, a);
    ell(x, y, rx, ry, SPOT, a);
    if (rx > 3) ell(x - rx * 0.34, y - ry * 0.38, rx * 0.2, ry * 0.2, "#d8ccff", a);
  }
  function legs(f) {
    const a = f / 48 * TAU;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const w = Math.sin(a * 2 + i * 1.6 + s) * 2;
      const p = [[CX + s * 12, 96 + i * 7], [CX + s * (31 + i * 2) + w, 108 + i * 9], [CX + s * (33 - i * 5) + w, 130 + i * 7]];
      part(() => tube(p, 4, 2, SHELL), "#3c2c6c");
      for (const k of [1]) { ell(p[k][0], p[k][1], 3.2, 3.2, SPOT); put(p[k][0] - 1, p[k][1] - 1, hex("#c8b8ff")); }
      ell(p[2][0], p[2][1], 2, 2, RIM);
    }
  }
  function tail(f) {
    const flap = Math.sin(f / 48 * TAU * 2) * 0.1;
    for (const k of [-2, 2, -1, 1, 0]) {
      const an = k * (0.45 + flap), x = CX + Math.sin(an) * 22, y = 36 - Math.cos(an) * 10 + Math.abs(k) * 4;
      part(() => ell(x, y, 8, 15, SHELL, an), "#3c2c6c");
      spot(CX + Math.sin(an) * 27, y - 5 + Math.abs(k), 3.4, 4.6, an);
      curve([[CX + Math.sin(an) * 6, 48], [x, y + 4]], "#b8b4d0", 1);
    }
  }
  function body() {
    // 腹の節
    for (const [y, rx, ry] of [[53, 15, 9], [63, 18, 10], [74, 21, 11]]) {
      part(() => ell(CX, y, rx, ry, SHELL), "#3c2c6c");
      spot(CX, y - 1, 5.4, 4.2, 0);
      spot(CX - rx + 4.4, y + 1, 2.2, 3, 0.5); spot(CX + rx - 4.4, y + 1, 2.2, 3, -0.5);
    }
    // 頭胸甲
    part(() => area(CX - 27, 76, CX + 27, 112, SHELL, (x, y) => {
      const u = (x - CX) / 26, v = (y - 93) / 18, d = u * u * (v > 0 ? 1 + v * 0.5 : 1) + v * v;
      if (d > 1) return null;
      return lambert(u * 0.9, v * 0.9, Math.sqrt(1 - Math.min(1, d * 0.85)));
    }), "#3c2c6c");
    spot(CX, 87, 7, 7.6, 0);
    spot(CX - 17, 95, 4.6, 6, 0.5); spot(CX + 17, 95, 4.6, 6, -0.5);
    spot(CX, 105, 4, 2.6, 0);
    // 口もと
    for (const s of [-1, 1]) part(() => tube([[CX + s * 4, 108], [CX + s * 10, 118], [CX + s * 5, 126]], 3.2, 1.6, SHELL), "#3c2c6c");
    spot(CX - 5, 125, 1.4, 1.4, 0); spot(CX + 5, 125, 1.4, 1.4, 0);
  }
  function claw(s, lift) {
    const sh = [CX + s * 20, 98], el = [CX + s * 36, 105 - lift * 0.3];
    const cx = CX + s * 47, cy = 89 - lift, an = s * (0.34 + lift * 0.016);
    part(() => tube([sh, el, [cx - s * 8, cy + 14]], 5, 4.4, SHELL), "#3c2c6c");
    ell(el[0], el[1], 3.6, 3.6, SPOT);
    const c = Math.cos(an), sn = Math.sin(an);
    const P = (u, v) => [cx + u * s * c - v * sn, cy + u * s * sn + v * c];
    // 振袖のように平たいハサミ
    part(() => {
      const outline = spline([P(-8, 19), P(-20, 8), P(-20, -10), P(-12, -23), P(-5, -31), P(-2, -21), P(1, -13), P(6, -24), P(10, -30), P(18, -17), P(20, 0), P(14, 17), P(3, 24), P(-8, 19)]);
      poly(outline, SHELL, 0.1, 0.55);
    }, "#3c2c6c");
    const p = P(-1, 5); spot(p[0], p[1], 9, 11, an);
    const q = P(-13, -10); spot(q[0], q[1], 3, 4.4, an - 0.4 * s);
    const r = P(12, -17); spot(r[0], r[1], 2.6, 4, an + 0.4 * s);
    ell(...P(-5, -28), 2, 2.6, RIM); ell(...P(10, -27), 2, 2.6, RIM);
    curve([P(-16, 9), P(-17, -6), P(-10, -20)], "#ffffff", 1);
    curve([P(3, 21), P(13, 14), P(17, 1)], "#a8a4c8", 1);
  }
  function head(f) {
    const a = f / 48 * TAU;
    // 葉のように平たい触角
    for (const s of [-1, 1]) {
      const w = Math.sin(a + s * 0.8) * 3;
      const tip = [CX + s * 37 + w, 55 - Math.cos(a * 2) * 2];
      part(() => tube([[CX + s * 8, 81], [CX + s * 20, 66], tip], 2, 2.2, SHELL), "#3c2c6c");
      part(() => ell(tip[0] + s * 4, tip[1] - 5, 6, 10, SHELL, s * 0.65), "#3c2c6c");
      spot(tip[0] + s * 5, tip[1] - 6, 2.6, 4.6, s * 0.65);
      curve([[CX + s * 5, 83], [CX + s * 30, 34 + w], [CX + s * 56 + w, 26]], "#5c4cb0", 1);
    }
    for (const s of [-1, 1]) {
      part(() => cap(CX + s * 7, 84, CX + s * 13, 76, 3.6, 3.4, SHELL), "#3c2c6c");
      part(() => ell(CX + s * 14, 75, 6.4, 6.6, EYE), "#0c0418");
      ell(CX + s * 14 - 2, 73, 1.9, 1.9, "#ffffff"); put(CX + s * 14 + 2, 77, hex("#a8a0d8"));
    }
    part(() => poly([[CX - 3, 84], [CX, 70], [CX + 3, 84]], SHELL, 0.2), "#3c2c6c");
    put(CX, 72, hex("#f08028")); put(CX, 73, hex("#f08028"));
    for (const s of [-1, 1]) ell(CX + s * 8, 93.5, 2.6, 1.6, "#ffa0b4");
    curve([[CX - 3, 97], [CX, 99], [CX + 3, 97]], "#2c1c54", 1);
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    const dy = Math.round(Math.sin(a) * 1.4);
    const step = f % 24;
    cached("tail" + (step >> 2), () => tail((step >> 2) * 4));
    cached("legs" + (step >> 1), () => legs((step >> 1) * 2));
    cached("body", body);
    cached("head" + (f >> 3), () => head((f >> 3) * 8));
    for (const s of [-1, 1]) {
      const lift = Math.round((Math.sin(a * 2) * -s * 9 + dy) / 3) * 3;
      cached("claw" + s + lift, () => claw(s, lift));
    }
    // 水の泡
    for (let i = 0; i < 5; i++) {
      const p = (f / 48 + i / 5) % 1, x = (i % 2 ? 136 : 27) + Math.sin(a * 2 + i) * 3, y = 56 - p * 38 + i * 2, r = 2 + (i % 3);
      ring(x, y, r, r, 1.5, "#4c9cd8");
      put(x - r * 0.4, y - r * 0.4, hex("#ffffff"));
    }
    twinkle(f, 48, 6, 122, 30, 7, "#90d4ff");
    twinkle(f, 48, 22, 76, 82, 5, "#d8ccff");
    twinkle(f, 48, 36, 36, 124, 6, "#90d4ff");
    return show();
  };
})();
return ani_harlequin_shrimp_hi;
},
function(){
const food_french_religieuse_hi = (() => {
  // 大小の丸シューを二段に重ねた紫のルリジューズ　12fps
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

  const CHOUX = M("#4e1e06 #82380a #b45c12 #da8a24 #f4b646 #ffdc80", "pores");
  const VIOLET = M("#240848 #42147c #6428b0 #8a46d8 #b274f0 #d8acff #f6e4ff", "none", 1);
  const CREAM = M("#a8927c #d0bca4 #eee0c8 #fdf6e6 #ffffff", "soft");
  const PAPER = M("#8c8cac #c0c0d8 #e4e4f0 #fbfbff", "soft");
  const GOLD = M("#7a4c08 #b88014 #f0bc30 #ffe874 #fffce0", "none", 1);
  const PLATE = M("#3c4880 #5c6cac #8c9cd0 #bcc8ec #e8eeff", "none", 0.8);
  const CX = 82;
  function glazeEdge(x, base, drips) {
    let y = base + Math.sin(x * 0.2) * 2;
    for (const [dx, len, w] of drips) { const u = Math.abs(x - dx) / w; if (u < 1) y = Math.max(y, base + len * Math.sqrt(1 - u * u)); }
    return y;
  }
  function puffChoux(cx, cy, rx, ry, seed) {
    part(() => {
      area(cx - rx - 4, cy - ry - 2, cx + rx + 4, cy + ry + 2, CHOUX, (x, y) => {
        const an = Math.atan2(y - cy, x - cx);
        const k = 1 + 0.035 * Math.sin(an * 9 + seed) + 0.025 * Math.sin(an * 5 + seed * 2);
        const u = (x - cx) / (rx * k), v = (y - cy) / (ry * k), d = u * u + v * v;
        if (d > 1) return null;
        let t = lambert(u, v, Math.sqrt(1 - d)) + 0.04;
        const crack = noise(x * 0.11 + seed, y * 0.17);
        if (Math.abs(crack - 0.5) < 0.035) t -= 0.2; else if (crack > 0.535 && crack < 0.6) t += 0.1;
        return t;
      });
    }, "#2c0c02");
  }
  function glaze(cx, cy, rx, ry, base, drips) {
    part(() => area(cx - rx, cy - ry - 1, cx + rx, cy + ry, VIOLET, (x, y) => {
      const u = (x - cx) / (rx - 0.6), v = (y - cy) / (ry + 0.6), d = u * u + v * v;
      const edge = glazeEdge(x, base, drips);
      if (d > 1 || y > edge) return null;
      let t = lambert(u, v, Math.sqrt(1 - d)) * 0.82 + 0.03;
      if (edge - y < 2.4) t += 0.2;
      return t;
    }), "#160430");
  }
  function plate() {
    part(() => { ell(CX, 143, 67, 13, PLATE); }, "#141c48");
    ell(CX, 141, 58, 9.6, M("#8c9cd0 #bcc8ec #dce4fc", "soft"));
    // レースの紙
    part(() => {
      ell(CX, 139, 52, 9, PAPER);
      for (let i = 0; i < 26; i++) { const t = i / 26 * TAU; ell(CX + Math.cos(t) * 52, 139 + Math.sin(t) * 9, 4.6, 3.2, PAPER); }
    }, "#4c4c7c");
    for (let i = 0; i < 26; i++) { const t = (i + 0.5) / 26 * TAU; ell(CX + Math.cos(t) * 48, 139 + Math.sin(t) * 7.6, 1.3, 1, "#8c8cb4"); }
    ring(CX, 143, 64, 11.6, 1.5, "#e8eeff", 0, 0.3, 2.8);
  }
  function pastry() {
    // 大きいシュー
    puffChoux(CX, 112, 43, 29, 1);
    curve([[46, 122], [62, 134], [82, 137], [104, 133], [118, 122]], "#7c340a", 2);
    glaze(CX, 112, 43, 29, 106, [[46, 8, 6], [61, 17, 6], [79, 8, 7], [98, 19, 6.5], [115, 10, 6]]);
  }
  function collar(front) {
    // 生クリームの襟：小シューへ向けて立ち上がる絞り
    const petals = [];
    for (let i = 0; i < 12; i++) { const t = -Math.PI / 2 + (i + 0.5) / 12 * TAU; petals.push([Math.cos(t), Math.sin(t)]); }
    petals.sort((a, b) => a[1] - b[1]);
    for (const [c, s] of petals) {
      if ((s > 0) !== front) continue;
      const bx = CX + c * 29, by = 86 + s * 9, tx = CX + c * (front ? 21 : 27), ty = front ? 72 + s * 9 : 66 + s * 9;
      part(() => tube([[bx, by], [(bx + tx) / 2 + c * 6, (by + ty) / 2 + 3], [tx, ty]], 6.4, 0.8, CREAM), "#7a6450");
      curve([[bx - 2, by - 2], [(bx + tx) / 2 + c * 5 - 2, (by + ty) / 2], [tx, ty + 1]], "#ffffff", 1);
      curve([[bx + 2, by + 1], [(bx + tx) / 2 + c * 6 + 2, (by + ty) / 2 + 4], [tx + 1, ty + 3]], "#d0bca4", 1);
    }
    if (front) for (let i = 0; i <= 8; i++) {
      const t = 0.15 + i / 8 * 2.84;
      part(() => ell(CX + Math.cos(t) * 24, 84 + Math.sin(t) * 9, 4.6, 4, CREAM), "#7a6450");
    }
  }
  function head() {
    puffChoux(CX, 63, 24, 21, 4);
    glaze(CX, 63, 24, 21, 62, [[64, 7, 4.5], [76, 12, 4.5], [91, 6, 5], [101, 10, 4]]);
    // てっぺんの絞り
    part(() => { ell(CX, 42, 10, 5.4, CREAM); }, "#7a6450");
    part(() => { ell(CX, 37, 7.4, 4.6, CREAM); }, "#7a6450");
    part(() => tube([[CX, 36], [CX - 1, 29], [CX + 4, 23]], 4.6, 0.6, CREAM), "#7a6450");
    curve([[CX - 7, 42], [CX, 45], [CX + 8, 42]], "#d0bca4", 1);
    curve([[CX - 5, 37], [CX, 39], [CX + 6, 36]], "#d0bca4", 1);
  }
  function deco() {
    // 金箔と銀の粒
    part(() => ell(CX + 9, 39, 3.6, 3.6, GOLD), "#4a2c04");
    put(CX + 8, 38, hex("#ffffff"));
    for (const [x, y] of [[64, 100], [74, 104], [101, 98], [110, 108]]) { part(() => ell(x, y, 2.2, 2.2, GOLD), "#2c1040"); put(x - 1, y - 1, hex("#ffffff")); }
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    cached("plate", plate);
    cached("pastry", pastry);
    cached("back", () => collar(false));
    cached("head", head);
    cached("front", () => collar(true));
    cached("deco", deco);
    // 艶の照りが左右にゆっくり滑る
    const s = Math.sin(a);
    ell(56 + s * 4, 96 - s, 9, 3.6, "#f6e4ff", -0.5); ell(47 + s * 3, 104, 2, 2.4, "#f6e4ff");
    ell(69 + s * 2, 52 - s * 0.5, 5.4, 2.6, "#f6e4ff", -0.6); ell(62 + s * 2, 58, 1.4, 1.6, "#ffffff");
    curve([[100 - s * 3, 94], [110 - s * 2, 99], [116, 106]], "#d8acff", 2);
    twinkle(f, 48, 2, 55 + 4, 95, 9, "#e8c8ff");
    twinkle(f, 48, 14, 71, 51, 7, "#e8c8ff");
    twinkle(f, 48, 24, CX + 9, 39, 6);
    twinkle(f, 48, 32, 104, 78, 6, "#c8b8ff");
    twinkle(f, 48, 40, 40, 70, 5, "#c8b8ff");
    return show();
  };
})();
return food_french_religieuse_hi;
},
function(){
const daily_japanese_suribachi_comb_hi = (() => {
  // すり鉢の溝を掃く小さな竹のささら刷毛　12fps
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

  const BAMBOO = M("#183a0e #2c5e18 #4a8a24 #74b034 #a8d458 #dcf49c", "grain", 0.9);
  const PITH = M("#8a6c30 #bc9c50 #e0c478 #f8e4a4 #fffad0", "grain");
  const TINE = M("#6e4e18 #a47e2c #ceaa48 #ecd070 #fff0a8", "grain", 0.6);
  const CORD = M("#08060c #1c1620 #362c3c #5c4c60", "cloth");
  // 持ち手の端(ax,ay)から穂先へ。swingで穂先が左右に掃く
  function brush(swing) {
    const hx = 129, hy = 17;
    const base = Math.atan2(92 - 16, 70 - 122) + swing;
    const ax = Math.cos(base), ay = Math.sin(base);
    const P = (u, v) => [hx + u * ax - v * ay, hy + u * ay + v * ax];
    // 穂（細く割った竹）
    const tines = [];
    for (let i = 0; i < 27; i++) tines.push(i);
    tines.sort((p, q) => Math.abs(q - 13) - Math.abs(p - 13));
    for (const i of tines) {
      const k = (i - 13) / 13, len = 147 - Math.abs(k) * 7 - hash(i, 3) * 8;
      const lag = -swing * 26;
      const p = [P(84, k * 8), P(108, k * 17 + lag * 0.1), P(130, k * 26 + lag * 0.45), P(len, k * 33 + lag + (hash(i, 7) - 0.5) * 3)];
      part(() => tube(p, 2.2, 1.3, TINE), i % 2 ? "#4a3008" : "#6a4a14");
      if (i % 3 === 0) curve([p[0], p[1], p[2]], "#fff6c4", 1);
      put(p[3][0], p[3][1], hex("#fffbe0"));
    }
    // 青竹の柄
    part(() => cap(...P(6, 0), ...P(80, 0), 9.6, 10.4, BAMBOO), "#0c2006");
    line(...P(10, -5), ...P(46, -5), "#e8ffb8", 2); line(...P(54, -5), ...P(72, -5), "#e8ffb8", 2);
    // 節
    part(() => poly([P(47, -11.6), P(52, -11.6), P(52, 11.6), P(47, 11.6)], BAMBOO, 0.14, 0.8), "#0c2006");
    line(...P(53.5, -9.6), ...P(53.5, 9.6), "#24480e"); line(...P(45.5, -9.6), ...P(45.5, 9.6), "#c8ec78");
    // 切り口
    part(() => ell(...P(5, 0), 6.6, 10, BAMBOO, base), "#0c2006");
    part(() => ell(...P(4.4, 0), 4.4, 7.4, PITH, base), "#4a6a1c");
    ell(...P(4.4, 0), 1.8, 3.4, "#3c2c0c", base);
    // 黒紐の結束
    part(() => poly([P(76, -12), P(94, -11), P(94, 11), P(76, 12)], CORD, 0.05, 0.9), "#050308");
    for (let u = 78; u <= 92; u += 3.5) { line(...P(u, -11), ...P(u + 1, 11), "#6c5c74"); line(...P(u + 1.4, -11), ...P(u + 2.4, 11), "#0c0810"); }
    part(() => { ell(...P(85, -12), 4, 4, CORD); tube([P(85, -13), P(93, -20), P(104, -22 - swing * 14)], 1.8, 1.4, CORD); tube([P(85, -13), P(82, -22), P(88, -29 - swing * 10)], 1.8, 1.4, CORD); }, "#050308");
  }
  function crumbs(f) {
    const a = f / 48 * TAU;
    // 掃き寄せられる胡麻と焦げ
    for (let i = 0; i < 22; i++) {
      const dir = Math.sin(a * 2), x = 38 + hash(i, 1) * 80 - dir * (3 + hash(i, 2) * 5), hop = Math.max(0, Math.cos(a * 2 + hash(i, 4) * 2)) * hash(i, 5) * 7;
      const y = 139 + hash(i, 6) * 9 - hop;
      const dark = i % 4 === 0;
      part(() => ell(x, y, dark ? 2 : 2.8, 1.8, M(dark ? "#140a06 #38200e #5c381c" : "#8a6428 #c49c50 #ecd088 #fff4c0", "none"), hash(i, 8) * 3), dark ? "#0c0402" : "#4a3008");
    }
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    const swing = Math.sin(a * 2) * 0.13;
    const q = Math.round(swing / 0.064);
    cached("brush" + q, () => brush(q * 0.064));
    crumbs(f);
    // しゃっしゃっの軌跡
    const v = Math.cos(a * 2);
    if (Math.abs(v) > 0.55) {
      const s = v > 0 ? 1 : -1, x = s > 0 ? 106 : 30, y = s > 0 ? 135 : 100;
      for (let k = 0; k < 3; k++) {
        const ox = x + s * k * 6, oy = y - k * 2;
        curve([[ox - s * 4, oy - 12 + k * 2], [ox + s * 4, oy - 2], [ox + s * 2, oy + 7 - k * 2]], k === 0 ? "#5c94cc" : "#8cbce4", k === 0 ? 2 : 1);
      }
    }
    twinkle(f, 48, 4, 110, 39, 8, "#e0ff9c");
    twinkle(f, 48, 22, 91, 72, 6);
    twinkle(f, 48, 36, 132, 15, 6, "#e0ff9c");
    return show();
  };
})();
return daily_japanese_suribachi_comb_hi;
},
function(){
const fx_celestial_astrolabe_ring_hi = (() => {
  // 黄金の天球リングが立体交差して回る効果　12fps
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

  const GOLD = [
    M("#2c1402 #4c2a06 #78480a #a86c10 #cc901c", "none"),
    M("#5a3406 #94600c #cc9418 #f0c030 #ffe060 #fff8b0", "none")
  ];
  const ORB = M("#5c5cac #8c90d4 #bcc4f0 #e4ecff #ffffff #ffffff", "soft", 1);
  const CX = 82, CY = 82;
  function rot(p, ax, ay, az) {
    let [x, y, z] = p, c = Math.cos(ax), s = Math.sin(ax);
    [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(ay); s = Math.sin(ay); [x, z] = [x * c + z * s, -x * s + z * c];
    c = Math.cos(az); s = Math.sin(az); [x, y] = [x * c - y * s, x * s + y * c];
    return [x, y, z];
  }
  // 環を短い区間に分けて返す
  function segments(R, ax, ay, az, id) {
    const pts = [], out = [];
    for (let i = 0; i < 48; i++) { const t = i / 48 * TAU; pts.push(rot([Math.cos(t) * R, Math.sin(t) * R, 0], ax, ay, az)); }
    for (let i = 0; i < 48; i++) {
      const a = pts[i], b = pts[(i + 1) % 48];
      out.push({ a, b, z: (a[2] + b[2]) / 2, R, id, i });
    }
    return out;
  }
  function proj(p) { const k = 1 + p[2] / 620; return [CX + p[0] * k, CY + p[1] * k]; }
  function drawSegs(list) {
    for (const id of [0, 1, 2]) {
      const mine = list.filter(q => q.id === id);
      if (!mine.length) continue;
      part(() => {
        for (const q of mine) {
          const a = proj(q.a), b = proj(q.b), r = 2.7 + q.z / q.R * 0.9;
          cap(a[0], a[1], b[0], b[1], r, r, GOLD[q.z > -q.R * 0.3 ? 1 : 0]);
        }
      }, "#241002");
      for (const q of mine) {
        const a = proj(q.a);
        if (q.i % 4 === 0 && q.z > 0) { put(a[0], a[1], hex("#5a3406")); put(a[0] + 1, a[1], hex("#5a3406")); }
        else if (q.z > q.R * 0.55) put(a[0] - 1, a[1] - 1, hex("#fffbe0"));
      }
    }
  }
  function halo(f) {
    const a = f / 48 * TAU, p = 36 + Math.sin(a * 2) * 3;
    for (let y = CY - 42; y <= CY + 42; y++) for (let x = CX - 42; x <= CX + 42; x++) {
      const d = Math.sqrt((x - CX) * (x - CX) + (y - CY) * (y - CY));
      if (d > 25 && d < p && ((x + y) & 1) === 0 && (d < 30 || ((x & 1) === 0))) put(x, y, hex(d < 30 ? "#c8b8ff" : "#8c84e0"));
    }
    for (let i = 0; i < 12; i++) {
      const t = i / 12 * TAU + a / 3, l = 34 + ((i % 2) ? 6 : 12) + Math.sin(a * 2 + (i % 2)) * 3;
      line(CX + Math.cos(t) * 28, CY + Math.sin(t) * 28, CX + Math.cos(t) * l, CY + Math.sin(t) * l, "#a898f4", i % 2 ? 1 : 2);
    }
  }
  function orb(f) {
    const a = f / 48 * TAU;
    part(() => ell(CX, CY, 23 + Math.sin(a * 2), 23 + Math.sin(a * 2), ORB), "#2c2470");
    // 内なる星
    const r = 15 + Math.sin(a * 2) * 3, pts = [];
    for (let i = 0; i < 8; i++) { const t = i / 8 * TAU - Math.PI / 2 + Math.sin(a * 2) * 0.12, k = i % 2 ? r * 0.3 : r; pts.push([CX + Math.cos(t) * k, CY + Math.sin(t) * k]); }
    part(() => poly(pts, M("#e0b8ff #fff0a0 #ffffff", "none"), 0.3, 0.3), "#8c80d8");
    ell(CX, CY, 3.6, 3.6, "#ffffff");
    ell(CX - 10, CY - 12, 4.6, 2.4, "#ffffff", -0.7);
  }
  return function (frame = 0) {
    const f = begin(frame, 48), a = f / 48 * TAU;
    const all = [
      ...segments(66, 1.22, 0.25 + Math.sin(a) * 0.14, -0.38 + a, 0),
      ...segments(56, 1.12 + Math.sin(a) * 0.1, a, 0.72, 1),
      ...segments(46, a + 0.6, 0.35, -0.2, 2)
    ];
    all.sort((p, q) => p.z - q.z);
    cached("halo" + f % 24, () => halo(f % 24));
    drawSegs(all.filter(q => q.z < 0));
    cached("orb" + f % 24, () => orb(f % 24));
    drawSegs(all.filter(q => q.z >= 0));
    // 各環を巡る宝珠
    for (const [R, ax, ay, az, t, c] of [[66, 1.22, 0.25 + Math.sin(a) * 0.14, -0.38 + a, 1.2, "#1c6ce0 #48b0ff #c8f0ff"], [56, 1.12 + Math.sin(a) * 0.1, a, 0.72, a * 2, "#c42468 #ff5c98 #ffd0e4"], [46, a + 0.6, 0.35, -0.2, 3.6 - a, "#108c64 #30d898 #c8ffe4"]]) {
      const p = rot([Math.cos(t) * R, Math.sin(t) * R, 0], ax, ay, az), q = proj(p);
      if (p[2] < 0 && Math.hypot(q[0] - CX, q[1] - CY) < 24) continue;
      part(() => ell(q[0], q[1], 4.8, 4.8, M(c, "none", 1)), "#140828");
      put(q[0] - 2, q[1] - 2, hex("#ffffff"));
    }
    for (let i = 0; i < 16; i++) {
      const p = (f / 48 + hash(i, 1)) % 1, t = hash(i, 2) * TAU + a * 0.3, d = 30 + p * 40;
      const x = CX + Math.cos(t) * d, y = CY + Math.sin(t) * d - p * 6;
      if (p < 0.8) star(x, y, p < 0.25 || p > 0.6 ? 1 : 2, "#f4c848");
    }
    twinkle(f, 48, 5, CX - 8, CY - 10, 10, "#d0c4ff");
    twinkle(f, 48, 21, 132, 40, 7);
    twinkle(f, 48, 36, 34, 122, 7);
    return show();
  };
})();
return fx_celestial_astrolabe_ring_hi;
}
]);
