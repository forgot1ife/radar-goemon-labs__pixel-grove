window.pixelBatch("7891-hi",[
function(){
const mastermind_color_pegs_hi = (() => {
  // 色ピンの暗号盤　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }

  // 質感（明るさの増減）
  const woodH = (x, y) => {
    const w = y * 0.27 + noise(x * 0.045, y * 0.11) * 3.4, f = w - Math.floor(w);
    return (f < 0.17 ? -0.17 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.16, y * 1.3) - 0.5) * 0.11;
  };
  const woodV = (x, y) => woodH(y, x);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function rr(x, y, w, h, r) {
    const p = [];
    const corner = [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]];
    for (const [cx, cy, s] of corner)
      for (let i = 0; i <= 5; i++) { const a = (s + i / 20) * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る

  const board = R("1c0c14 341820 522822 743c24 985428 b87434 d89c50");
  const pegs = [
    R("58081c 901024 cc2430 f04c40 ff8c70 ffd0c0"), R("0c1c68 1438a4 2464dc 4894fc 90c4ff d8ecff"),
    R("7c4804 b47808 e4a810 ffd424 ffec70 fffac8"), R("08482c 0c703c 1ca44c 48d060 98ec84 dcffc0"),
  ];
  const whiteP = R("8c88a0 c0bccc e8e6f0 ffffff"), blackP = R("08060c 181420 302c3c 585468");
  const cols = [40, 61, 82, 103], rowY = [44, 68, 92, 116];
  const code = [[0, 1, 2, 3], [1, 3, 0, 2], [3, 2, 1, 0], [2, 0, 3, 1]];
  const fb = [[1, 2, 2, 0], [1, 1, 2, 2], [1, 1, 1, 2], [1, 1, 1, 1]];
  function hole(x, y, r) {
    ell(x, y, r, r, board[5]);
    ell(x, y - 0.8, r - 1, r - 1, board[0]);
    ell(x + 0.6, y + 0.8, r - 3, r - 3, board[1]);
  }
  function peg(x, y, m, lift = 0) {
    if (lift > 1) part(() => ell(x, y + 2, 6 - lift * 0.1, 3, C("#0c0408")), 0);
    part(() => {
      ell(x, y - lift + 2, 8.5, 8, m, () => -0.3);
      ell(x, y - lift - 1.5, 8, 7.5, m, (i, j, u, v) => 0.1);
      ell(x - 0.5, y - lift - 3, 4.5, 4, m, () => 0.14);
      px(x - 3, y - lift - 5, W); px(x - 2, y - lift - 5, W); px(x - 3, y - lift - 4, W);
    }, C("#180810"), true);
  }
  function pin(x, y, m) {
    part(() => { ell(x, y, 3.6, 3.6, m); px(x - 1, y - 2, W); }, C("#14060c"));
  }
  const art = (t) => {
    L("board", () => {
      poly(rr(18, 14, 128, 138, 9), board, woodV, { b: 0.55, v: 4, g: 0.4 });
      poly(rr(24, 20, 116, 126, 5), board, (x, y) => woodV(x, y) * 0.8, { b: 0.3, g: -0.2 });
      for (const y of rowY) {
        poly(rr(28, y - 11, 87, 23, 6), board, woodH, { b: 0.42, v: 1 });
        poly(rr(118, y - 11, 19, 23, 3), board, woodH, { b: 0.24, v: 1 });
      }
      for (const x of [22, 142]) for (const y of [18, 148]) { dot(x, y, 1.6, C("#f0c860")); px(x + 1, y + 1, C("#8c5c20")); }
    }, C("#14060c"));
    L("holes", () => {
      for (const y of rowY) {
        for (const x of cols) hole(x, y, 8);
        for (const [dx, dy] of [[0, 0], [9, 0], [0, 10], [9, 10]]) { dot(123 + dx, y - 5 + dy, 2.5, board[5]); dot(123 + dx, y - 5.6 + dy, 2, board[0]); }
      }
      for (let x = 34; x < 110; x += 6) { dot(x, 27, 1.5, C("#f0c860")); px(x + 1, 28, C("#8c5c20")); }
    }, 0);
    for (let r = 0; r < 3; r++) {
      L("row" + r, () => cols.forEach((x, i) => peg(x, rowY[r], pegs[code[r][i]])), 0);
      L("pins" + r, () => [[0, 0], [9, 0], [0, 10], [9, 10]].forEach(([dx, dy], i) => { if (fb[r][i]) pin(123 + dx, rowY[r] - 5 + dy, fb[r][i] === 1 ? whiteP : blackP); }), 0);
      const k = (t - r * 16 + 48) % 48;
      if (k < 12) spark(123 + (k >> 2) * 4, rowY[r] - 6 + (k >> 3) * 8, Math.sin((k / 12) * Math.PI) * 5);
    }
    cols.forEach((x, i) => {
      const start = 3 + i * 6, k = t - start, out = t - 40 - i;
      if (k < 0) return;
      let lift = k < 4 ? [20, 12, 4, 0][k] : k === 4 ? 3 : 0;
      if (out >= 0) lift = out * 4;
      if (out >= 5) return;
      peg(x, rowY[3], pegs[code[3][i]], lift);
      if (k >= 3 && k < 8) {
        const d = 9 + (k - 3) * 1.6;
        for (const s of [-1, 1]) line(x + s * d * 0.8, rowY[3] + 8, x + s * (d * 0.8 + 3), rowY[3] + 10, C("#ffe8a0"), 1);
      }
    });
    [[0, 0], [9, 0], [0, 10], [9, 10]].forEach(([dx, dy], i) => {
      const k = t - 28 - i * 3;
      if (k < 0 || t > 43) return;
      pin(123 + dx, rowY[3] - 5 + dy, i < 3 ? blackP : whiteP);
      if (k < 6) spark(123 + dx, rowY[3] - 5 + dy, Math.sin(((k + 0.5) / 6) * Math.PI) * 7, C("#fff8c0"), C("#b07818"));
    });
    const s = (t / 48) * 260 - 60;
    for (let y = 16; y < 150; y++) for (let w = 0; w < 7; w++) {
      const x = Math.round(s + (150 - y) * 0.35) + w, i = y * N + x;
      const k = x > 18 && x < 146 ? board.indexOf(main[i]) : -1;
      if (k >= 0 && k < 6) main[i] = board[k + 1];
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mastermind_color_pegs_hi;
},
function(){
const smart_pet_treat_tosser_hi = (() => {
  // おやつトス見守り機　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）
  const speck = (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) > 0.95 ? 0.12 : 0);
  const woodH = (x, y) => {
    const w = y * 0.27 + noise(x * 0.045, y * 0.11) * 3.4, f = w - Math.floor(w);
    return (f < 0.17 ? -0.17 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.16, y * 1.3) - 0.5) * 0.11;
  };
  const woodV = (x, y) => woodH(y, x);
  const brushed = (x, y) => (noise(x * 0.05, y * 1.1) - 0.5) * 0.15;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function rr(x, y, w, h, r) {
    const p = [];
    const corner = [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]];
    for (const [cx, cy, s] of corner)
      for (let i = 0; i <= 5; i++) { const a = (s + i / 20) * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const shell = R("6c688c 948fac bcb8cc dcd8e4 f2f0f6 ffffff");
  const bamboo = R("4c2810 784418 a86824 d09038 f0b858 ffdc8c fff4c4");
  const lensR = R("08060e 141024 241c40 40386c 6c68a8 a8b0e8");
  const bisc = R("5c2c10 8c4c18 bc7428 e09c40 f8c468 ffe4a0");
  function bone(x, y, a, s) {
    const c = Math.cos(a) * s, d = Math.sin(a) * s;
    part(() => {
      tube([[x - c * 7, y - d * 7, 3 * s], [x + c * 7, y + d * 7, 3 * s]], bisc, speck);
      for (const e of [-1, 1]) for (const f of [-1, 1]) ell(x + c * 8 * e - d * 3.2 * f, y + d * 8 * e + c * 3.2 * f, 3.6 * s, 3.6 * s, bisc, speck);
      line(x - c * 4, y - d * 4, x + c * 4, y + d * 4, bisc[2]);
    }, C("#3c1808"));
  }
  const art = (t) => {
    L("base", () => {
      ell(64, 142, 40, 9, R("242038 3c3856 5c5878 848098"));
      poly(rr(27, 132, 74, 10, 3), R("242038 3c3856 5c5878 848098"), brushed);
    });
    L("body", () => {
      poly(rr(27, 36, 74, 100, 20), shell, null, { v: 0, g: 0 });
      for (let y = 36; y <= 136; y++) for (let x = 27; x <= 101; x++) {
        const i = y * N + x;
        if (!cur[i]) continue;
        const u = (x - 64) / 38;
        cur[i] = tone(shell, clamp(0.62 + Math.cos((u + 0.42) * 1.5) * 0.36 - 0.18 - (y > 122 ? (y - 122) * 0.02 : 0), 0, 1), x, y);
      }
      line(29, 118, 99, 118, shell[1]); line(29, 119, 99, 119, shell[5]);
      for (let x = 46; x <= 82; x += 5) for (let y = 124; y <= 130; y += 3) px(x + (y % 2), y, shell[1]);
    });
    L("lid", () => {
      poly(rr(29, 25, 70, 17, 4), bamboo, (x, y) => woodV(x, y) * 0.7 + Math.cos(((x - 64) / 36 + 0.42) * 1.5) * 0.3 - 0.2, { b: 0.55 });
      ell(64, 26, 35, 9, bamboo, (x, y, u, v) => Math.sin(Math.hypot(u, v) * 14 + noise(x * 0.3, y * 0.3) * 2) * 0.1 + 0.05);
      ell(64, 23, 9, 3.5, bamboo);
    }, C("#3c1c0c"), 0, 0, true);
    L("lens", () => {
      ell(64, 68, 23, 23, shell, (x, y, u, v) => -(u + v) * 0.3);
      ell(64, 68, 19, 19, R("100c1c 24202f 3c3850 5c586c"));
      ell(64, 68, 14, 14, lensR, (x, y, u, v) => (u + v) * 0.25 - 0.2);
      for (let a = 0; a < TAU; a += 0.04) { px(64 + Math.cos(a) * 9, 68 + Math.sin(a) * 9, lensR[3]); }
      ell(64, 68, 6, 6, C("#06040c"));
    }, C("#1c1430"), 0, 0, true);
    const lx = Math.round(wave(t, 1) * 3), ly = Math.round(wave(t, 2) * 1.5);
    part(() => {
      ell(64 + lx, 68 + ly, 4, 4, lensR, (x, y, u, v) => (u + v) * 0.4);
      ell(58, 62, 3.5, 3, W); dot(70, 74, 1.2, C("#a8c8ff"));
    }, 0);
    L("slot", () => {
      poly(rr(44, 99, 42, 15, 6), R("100c1c 24202f 3c3850 5c586c"), null, { b: 0.4, g: -0.5 });
      poly(rr(48, 103, 34, 7, 3), C("#08040c"));
    }, C("#6c688c"));
    const led = t % 24 < 12;
    part(() => {
      dot(64, 51, 2.5, C(led ? "#48f0b8" : "#1c7864")); px(63, 50, led ? W : C("#48f0b8"));
      if (led) for (let a = 0; a < TAU; a += TAU / 8) px(64 + Math.cos(a) * 5, 51 + Math.sin(a) * 5, C("#90ffd8"));
    }, 0);
    const at = (k) => [78 + k * 62, 108 - Math.sin(k * Math.PI * 0.88) * 66 + k * 14];
    for (const off of [0, 24]) {
      const k = ((t + off) % 48) / 48;
      if (k < 0.62) {
        const q = k / 0.62, p = at(q);
        for (let i = 1; i < 5; i++) {
          const qq = q - i * 0.07;
          if (qq > 0.04) { const o = at(qq); part(() => dot(o[0], o[1], 2 - i * 0.4, C("#ffe488")), C("#c8882c")); }
        }
        bone(p[0], p[1], q * TAU * 1.5, q < 0.15 ? 0.6 + q * 2.6 : 1);
      } else {
        const q = (k - 0.62) / 0.38, p = at(1);
        const y = p[1] + 16 - Math.abs(Math.sin(q * Math.PI * 2)) * 8 * (1 - q);
        bone(p[0] - 1 + q * 5, Math.min(y + q * 6, 142), q * 1.2, q > 0.85 ? 1 - (q - 0.85) * 4 : 1);
      }
    }
    twinkle(t, 18, 40, 48, 5, W, C("#6c688c"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return smart_pet_treat_tosser_hi;
},
function(){
const folding_book_stand_wood_hi = (() => {
  // 三段角度の木製読書台　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）
  const woodH = (x, y) => {
    const w = y * 0.27 + noise(x * 0.045, y * 0.11) * 3.4, f = w - Math.floor(w);
    return (f < 0.17 ? -0.17 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.16, y * 1.3) - 0.5) * 0.11;
  };
  const woodV = (x, y) => woodH(y, x);
  const brushed = (x, y) => (noise(x * 0.05, y * 1.1) - 0.5) * 0.15;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function bez(a, b, c, d, r0, r1, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3, r0 + (r1 - r0) * t]);
    }
    return out;
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function rr(x, y, w, h, r) {
    const p = [];
    const corner = [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]];
    for (const [cx, cy, s] of corner)
      for (let i = 0; i <= 5; i++) { const a = (s + i / 20) * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const oak = R("34140c 582810 80441a a86428 cc8c3c e8b458 ffd880 fff0b8");
  const metal = R("40405c 686c8c 989cb8 c8d0e0 f0f4fc ffffff");
  const knob = R("5c0c1c 94182c d03040 f8605c ffa89c");
  const grain = (x, y) => {
    const w = (x - 82) * (1 + (y - 80) * 0.002) * 0.16 + noise(x * 0.07, y * 0.035) * 3.6, f = w - Math.floor(w);
    return (f < 0.16 ? -0.2 : f < 0.3 ? 0.09 : 0) + (noise(x * 1.2, y * 0.15) - 0.5) * 0.1;
  };
  const art = (t) => {
    L("support", () => {
      const bar = (pts, w) => tube(pts.map(([x, y]) => [x, y, w]), oak, woodV);
      bar([[52, 40], [20, 144]], 4.5); bar([[112, 40], [144, 144]], 4.5); bar([[27, 122], [137, 122]], 3.5);
      for (const [x, y] of [[20, 145], [144, 145]]) ell(x, y, 6, 4, oak);
      for (const [x, y] of [[27, 122], [137, 122]]) ell(x, y, 3, 3, metal);
    });
    L("board", () => {
      poly([[44, 20], [120, 20], [140, 124], [24, 124]], oak, grain, { b: 0.62, v: 3, g: 0.4 });
      path([[49, 27], [115, 27], [132, 116], [32, 116], [49, 27]], oak[2], 1);
      path([[50, 28], [114, 28], [131, 115], [33, 115], [50, 28]], oak[6], 1);
    }, C("#24080c"), 0, 0, true);
    L("heart", () => {
      const heart = (cx, cy, s) => { const p = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU; p.push([cx + 16 * Math.pow(Math.sin(a), 3) * s, cy - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s]); } return p; };
      poly(heart(82, 54, 1.05), oak, null, { b: 0.8, v: 2 });
      poly(heart(82, 55, 0.82), R("1c0810 34101c 50202c"), null, { b: 0.4, g: -0.6, v: 0 });
    }, C("#4c200c"));
    L("shelf", () => {
      poly([[24, 120], [140, 120], [148, 132], [16, 132]], oak, woodH, { b: 0.76 });
      poly(rr(16, 131, 132, 12, 3), oak, woodH, { b: 0.46 });
      line(20, 124, 144, 124, oak[2]); line(20, 125, 144, 125, oak[6]);
      for (const x of [24, 140]) { ell(x, 137, 3, 3, metal); px(x, 137, metal[0]); }
      for (const x of [58, 106]) { ell(x, 134, 7, 6, metal, brushed); }
    }, C("#24080c"), 0, 0, true);
    const open = 0.5 - 0.5 * Math.cos((t / 48) * TAU);
    const swing = clamp(open * 1.3 - 0.15, 0, 1);
    for (const [px0, s] of [[58, -1], [106, 1]]) {
      const a = -Math.PI / 2 - s * 0.24 + s * swing * 1.15;
      const ex = px0 + Math.cos(a) * 46, ey = 134 + Math.sin(a) * 46;
      part(() => {
        const nx = -Math.sin(a) * s * -1, ny = Math.cos(a) * s * -1;
        tube(bez([px0, 134], [px0 + Math.cos(a) * 20 + nx * 9, 134 + Math.sin(a) * 20 + ny * 9], [ex + nx * 7, ey + ny * 7], [ex, ey], 2.8, 2.6, 14), metal, brushed);
      }, C("#20203c"), true);
      part(() => { ell(ex, ey, 6, 6, knob); px(ex - 2, ey - 3, W); px(ex - 3, ey - 2, W); }, C("#24080c"), true);
      part(() => { ell(px0, 134, 4, 4, metal); line(px0 - 2, 134 + s, px0 + 2, 134 - s, metal[0]); }, C("#20203c"));
      if (swing > 0.05 && swing < 0.95) {
        part(() => { for (let k = 0; k < 9; k++) { const b = a - s * (0.14 + k * 0.022) * Math.sign(wave(t, 1)); px(px0 + Math.cos(b) * 49, 134 + Math.sin(b) * 49, C("#ffe8a8")); px(px0 + Math.cos(b) * 48, 134 + Math.sin(b) * 48, C("#ffd060")); } }, C("#b07424"));
      }
    }
    twinkle(t, 20, 112, 30, 6);
    twinkle(t, 30, 36, 126, 5);
    twinkle(t, 4, 132, 108, 4);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return folding_book_stand_wood_hi;
},
function(){
const vintage_icebox_oak_hi = (() => {
  // 木製レトロ氷冷蔵庫　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）
  const woodH = (x, y) => {
    const w = y * 0.27 + noise(x * 0.045, y * 0.11) * 3.4, f = w - Math.floor(w);
    return (f < 0.17 ? -0.17 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.16, y * 1.3) - 0.5) * 0.11;
  };
  const woodV = (x, y) => woodH(y, x);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function rr(x, y, w, h, r) {
    const p = [];
    const corner = [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]];
    for (const [cx, cy, s] of corner)
      for (let i = 0; i <= 5; i++) { const a = (s + i / 20) * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const gold = R("2c1208 54260c 80400f a86014 cc8420 e8ac38 ffd05c ffec98");
  const brassR = R("4c2c08 845410 bc881c ecc030 ffe468 fffac0");
  const cold = R("88b8dc b4daf0 d8f0fc ffffff");
  function panel(x, y, w, h) {
    poly(rr(x, y, w, h, 2), gold, woodV, { b: 0.56, v: 2 });
    poly(rr(x + 5, y + 5, w - 10, h - 10, 1), gold, woodV, { b: 0.3, g: -0.3, v: 2 });
    poly(rr(x + 8, y + 8, w - 16, h - 16, 1), gold, woodH, { b: 0.62, v: 2 });
  }
  function hinge(x, y) {
    part(() => {
      poly(rr(x, y, 13, 6, 1), brassR, null, { b: 0.62, v: 1 });
      rect(x, y - 1, 3, 8, brassR[2]); px(x + 1, y - 1, brassR[5]); px(x + 1, y + 2, brassR[0]);
      px(x + 5, y + 3, brassR[0]); px(x + 10, y + 3, brassR[0]);
    }, C("#2c1004"));
  }
  function latch(x, y) {
    part(() => {
      poly(rr(x, y, 8, 15, 2), brassR, null, { b: 0.6, v: 2 });
      tube([[x + 4, y + 5, 2.4], [x - 5, y + 8, 2.4]], brassR); ell(x - 6, y + 8, 3.2, 3.2, brassR);
      px(x + 3, y + 2, brassR[0]); px(x + 4, y + 12, brassR[0]); px(x - 7, y + 7, W);
    }, C("#2c1004"), true);
  }
  const art = (t) => {
    L("cab", () => {
      for (const x of [36, 116]) poly([[x, 136], [x + 13, 136], [x + 10, 151], [x + 3, 151]], gold, woodV, { b: 0.36 });
      poly(rr(30, 24, 104, 118, 3), gold, woodV, { b: 0.44 });
      poly(rr(24, 15, 116, 11, 3), gold, woodH, { b: 0.7 });
      poly(rr(28, 25, 108, 6, 1), gold, woodH, { b: 0.4 });
      poly(rr(27, 134, 110, 9, 2), gold, woodH, { b: 0.58 });
    });
    const ajar = Math.round(9 + wave(t, 1) * 3);
    L("inside", () => {
      poly(rr(37, 34, 90, 40, 1), C("#1c1430"));
      for (let y = 36; y < 72; y++) for (let x = 100; x < 126; x++) px(x, y, tone(R("14284c 24507c 4888b4 90c8e4"), (x - 100) / 26 * 0.8 + (y - 36) * 0.004, x, y));
      for (const [x, y] of [[108, 58], [116, 62]]) { poly(rr(x, y, 10, 10, 2), cold, null, { b: 0.6, v: 2 }); px(x + 2, y + 2, W); }
      line(102, 70, 125, 70, C("#c0c8dc"), 2);
    }, C("#24080c"));
    L("door" + ajar, () => {
      const dx = 37, r = 127 - ajar * 1.6;
      poly([[dx, 34], [r, 34 - ajar * 0.25], [r, 74 + ajar * 0.3], [dx, 74]], gold, woodV, { b: 0.56, v: 2 });
      poly([[dx + 6, 40], [r - 6, 39 - ajar * 0.2], [r - 6, 69 + ajar * 0.22], [dx + 6, 68]], gold, woodV, { b: 0.3, g: -0.3 });
      poly([[dx + 9, 43], [r - 9, 42 - ajar * 0.18], [r - 9, 66 + ajar * 0.18], [dx + 9, 65]], gold, woodH, { b: 0.62 });
      line(r + 1, 34 - ajar * 0.25, r + 1, 74 + ajar * 0.3, gold[6], 2);
    }, C("#24080c"), true);
    L("doors", () => { panel(37, 80, 43, 52); panel(84, 80, 43, 52); }, C("#24080c"));
    L("hw", () => {
      hinge(31, 39); hinge(31, 62); hinge(31, 86); hinge(31, 118);
      for (const y of [86, 118]) { hinge(122, y); }
      latch(68, 96); latch(90, 96);
      poly(rr(66, 17, 32, 7, 2), brassR, null, { b: 0.6, v: 1 });
      for (let x = 70; x < 95; x += 4) px(x, 20, brassR[0]);
    }, 0);
    latch(116 - Math.round(ajar * 1.6), 46);
    const s = (t / 48) * 90 - 20;
    for (const [x0, y0] of [[31, 39], [31, 62], [31, 86], [31, 118], [68, 96], [90, 96], [122, 86], [122, 118]]) {
      for (let j = 0; j < 14; j++) for (let i = 0; i < 12; i++) {
        const d = i + j - (s - (x0 + y0) * 0.12) + 4, k = (y0 + j) * N + x0 + i;
        if (d >= 0 && d < 3 && brassR.includes(main[k])) main[k] = W;
      }
    }
    for (let i = 0; i < 7; i++) {
      const k = ((t + i * 48 / 7) % 48) / 48;
      const x = 124 - ajar * 0.4 + k * 24 + Math.sin(k * 7 + i) * 2, y = 58 + Math.sin(i * 2.4) * 10 + k * k * 34 - k * 8;
      const r = Math.sin(Math.min(1, k * 1.25) * Math.PI) * 7 + 0.6;
      if (r > 1.2) part(() => { dot(x, y, r, cold[2]); dot(x - 1, y - 1, r * 0.6, cold[3]); dot(x + r * 0.7, y + r * 0.4, r * 0.45, cold[1]); }, C("#6c98c4"));
    }
    twinkle(t, 10, 50, 19, 6);
    twinkle(t, 32, 122, 136, 5);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vintage_icebox_oak_hi;
},
function(){
const braille_embosser_printer_hi = (() => {
  // 点字印刷機　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）
  const brushed = (x, y) => (noise(x * 0.05, y * 1.1) - 0.5) * 0.15;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function rr(x, y, w, h, r) {
    const p = [];
    const corner = [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]];
    for (const [cx, cy, s] of corner)
      for (let i = 0; i <= 5; i++) { const a = (s + i / 20) * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  // 周期 48 のうち at から len コマだけ光る

  const sheetR = R("a89878 ccbc98 e8dcb8 f8f0d4 fffcec");
  const caseW = R("5c5c84 8888ac b4b8d0 d8dcea f4f6fc ffffff");
  const caseB = R("081850 102c7c 1c48ac 2c6cd4 54a0f0 a8d4ff");
  const art = (t) => {
    const step = Math.floor(t / 12), k = t % 12;
    const scroll = (step + [0, 0, 0, 0, 0, 0.12, 0.38, 0.66, 0.88, 1, 1.05, 1][k]) * 14;
    part(() => {
      poly([[42, 17], [46, 14], [122, 14], [122, 100], [42, 100]], sheetR, (x, y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.14 + (x < 50 ? -0.1 : 0) + (y > 90 ? -(y - 90) * 0.02 : 0), { b: 0.74, g: 0.12, v: 2 });
      for (let row = 0; row < 10; row++) {
        const y = Math.round(20 + row * 14 - (scroll % 56));
        for (let cell = 0; cell < 7; cell++) {
          const bits = 1 + Math.floor(hash(row % 4, cell + 3) * 62);
          for (let d = 0; d < 6; d++) {
            if (!((bits >> d) & 1)) continue;
            const x = 50 + cell * 10 + (d > 2 ? 4 : 0), yy = y + (d % 3) * 4;
            if (yy < 18 || yy > 94) continue;
            rect(x, yy, 3, 3, sheetR[0]); px(x, yy, W); px(x + 1, yy, W); px(x, yy + 1, W); line(x + 1, yy + 3, x + 3, yy + 3, C("#6c5438")); line(x + 3, yy + 1, x + 3, yy + 2, C("#6c5438"));
          }
        }
      }
      for (let y = 18; y < 96; y += 7) { const yy = y - (Math.round(scroll) % 7); if (yy > 16) { dot(46, yy, 1.2, sheetR[0]); dot(118, yy, 1.2, sheetR[0]); } }
    }, C("#4c3c28"));
    L("feed", () => {
      poly([[30, 88], [134, 88], [144, 106], [20, 106]], caseW, brushed, { b: 0.66 });
      poly(rr(36, 92, 92, 9, 3), R("14101c 2c2838 4c485c"), null, { b: 0.35, g: -0.4 });
    }, C("#14102c"));
    L("slit", () => {
      poly([[42, 90], [122, 90], [122, 97], [42, 97]], sheetR, null, { b: 0.55, g: 0.5, v: 0 });
      poly(rr(34, 96, 96, 6, 2), caseB, null, { b: 0.62 });
    }, C("#14102c"));
    L("body", () => {
      poly(rr(16, 104, 132, 42, 7), caseW, brushed, { b: 0.6, v: 3 });
      poly(rr(17, 118, 130, 16, 2), caseB, brushed, { b: 0.56, v: 2 });
      poly(rr(26, 145, 18, 8, 2), R("14101c 2c2838 4c485c")); poly(rr(120, 145, 18, 8, 2), R("14101c 2c2838 4c485c"));
      for (let x = 30; x < 70; x += 4) line(x, 137, x, 141, caseW[1]);
      poly(rr(26, 120, 44, 12, 2), R("040c28 0c1c44 18305c"), null, { b: 0.4, g: -0.3 });
      for (const x of [92, 108, 124]) { ell(x, 126, 5.5, 5.5, caseW); ell(x, 126, 3, 3, caseW, (i, j, u, v) => -(u + v) * 0.3); }
    }, C("#14102c"), 0, 0, true);
    part(() => {
      for (let i = 0; i < 6; i++) {
        const on = (i + Math.floor(t / 2)) % 6 < 3;
        rect(30 + i * 6, 124, 4, 4, C(on ? "#60f4ff" : "#1c5c94"));
        if (on) rect(30 + i * 6, 124, 2, 1, W);
      }
      const g = (1 + wave(t, 4)) / 2;
      dot(132, 111, 2.5, C(g > 0.5 ? "#58e0ff" : "#2474c0")); px(131, 110, W);
      if (g > 0.5) for (let a = 0; a < TAU; a += TAU / 8) px(132 + Math.cos(a) * 5, 111 + Math.sin(a) * 5, C("#a0f0ff"));
    }, 0);
    const hx = Math.round(82 + wave(t, 4) * 30);
    part(() => { poly(rr(hx - 9, 98, 18, 7, 2), caseW, null, { b: 0.55, v: 1 }); rect(hx - 2, 100, 4, 3, C("#2c6cd4")); }, C("#14102c"));
    if (k >= 4 && k < 9) for (const s of [-1, 1]) part(() => line(82 + s * (50 + k), 84 - k, 82 + s * (55 + k), 80 - k, C("#80c8ff"), 2), C("#2c5cac"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return braille_embosser_printer_hi;
},
function(){
const mohs_hardness_kit_hi = (() => {
  // モース硬度の鉱物箱　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }

  // 質感（明るさの増減）
  const stone = (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.22 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0);
  const woodH = (x, y) => {
    const w = y * 0.27 + noise(x * 0.045, y * 0.11) * 3.4, f = w - Math.floor(w);
    return (f < 0.17 ? -0.17 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.16, y * 1.3) - 0.5) * 0.11;
  };
  const brushed = (x, y) => (noise(x * 0.05, y * 1.1) - 0.5) * 0.15;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function rr(x, y, w, h, r) {
    const p = [];
    const corner = [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]];
    for (const [cx, cy, s] of corner)
      for (let i = 0; i <= 5; i++) { const a = (s + i / 20) * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る

  const woodR = R("2c1008 4c2010 723414 9a4e1c c07028 e09844 fcc470");
  const felt = R("38081c 58102c 7c1c3c a02c4c c04460");
  const lining = R("b89c74 d8c098 f0dcb4 fff0d0");
  const brassR = R("4c2c08 845410 bc881c ecc030 ffe468 fffac0");
  const gems = [
    R("5c8c70 88b494 b4d8b8 d8f0d8 f4fff0"), R("8c8ca0 b4b4c4 d8d8e0 f0f0f4 ffffff"), R("9c5004 cc7c0c f0a824 ffd058 fff0a8"),
    R("34106c 5a249c 8440c8 b470ec e4b4ff"), R("04505c 08808c 18b0b0 50dcd0 c0fff0"), R("8c3438 bc5450 e48070 fcac98 ffdccc"),
    R("4c6c9c 7c9cc8 b0ccec dcecfc ffffff"), R("0c3884 1c60bc 3890e4 74c0fc d0f0ff"), R("600420 980c30 d41c44 fc4c68 ffb0b8"),
    R("58a0d0 90d0f0 c4ecfc ecfcff ffffff"),
  ];
  const at = (i) => [42 + (i % 5) * 20, i < 5 ? 79 : 108];
  function facet(p, peak, m, bias = 0) {
    part(() => {
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        const mx = (a[0] + b[0]) / 2 - peak[0], my = (a[1] + b[1]) / 2 - peak[1], len = Math.hypot(mx, my) || 1;
        poly([peak, a, b], m, null, { b: clamp(0.55 - (mx / len) * 0.22 - (my / len) * 0.36 + bias, 0, 1), g: 0.18, v: 0 });
        line(peak[0], peak[1], a[0], a[1], m[3]);
      }
      px(peak[0] - 1, peak[1], W); px(peak[0], peak[1] - 1, W); px(peak[0], peak[1], W);
    }, C("#1c0c20"), true);
  }
  function mineral(i) {
    const [x, y] = at(i), m = gems[i], o = (list) => list.map(([a, b]) => [x + a, y + b]);
    if (i === 0 || i === 1) {
      part(() => {
        ell(x - 1, y + 2, 7.5, 7, m, stone);
        ell(x + 3, y - 3, 5, 5, m, stone);
        if (i === 1) for (let k = -5; k < 6; k += 3) line(x + k, y - 6, x + k - 3, y + 7, m[3]);
      }, C("#1c0c20"), true);
    } else if (i === 2) facet(o([[-4, -8], [8, -7], [5, 8], [-8, 7]]), [x - 1, y - 1], m);
    else if (i === 3) facet(o([[0, -10], [8, 0], [0, 10], [-8, 0]]), [x - 1, y], m);
    else if (i === 4) facet(o([[-4, -9], [4, -9], [6, 5], [2, 9], [-5, 8], [-6, -4]]), [x - 1, y - 4], m);
    else if (i === 5) facet(o([[-7, -5], [2, -9], [8, -3], [7, 8], [-6, 8]]), [x, y - 2], m);
    else if (i === 6) { facet(o([[0, -11], [5, -5], [5, 9], [-5, 9], [-5, -5]]), [x - 1, y - 4], m); facet(o([[5, -1], [9, 3], [9, 9], [4, 9]]), [x + 6, y + 3], m); }
    else if (i === 7) facet(o([[-5, -9], [5, -9], [8, -2], [0, 10], [-8, -2]]), [x - 1, y - 3], m);
    else if (i === 8) facet(o([[-4, -8], [4, -8], [8, 0], [4, 8], [-4, 8], [-8, 0]]), [x, y - 1], m);
    else facet(o([[-5, -7], [5, -7], [9, -2], [0, 10], [-9, -2]]), [x, y - 2], m, 0.14);
  }
  const art = (t) => {
    L("lid", () => {
      poly([[28, 17], [136, 17], [142, 60], [22, 60]], woodR, woodH, { b: 0.56, v: 3 });
      poly([[34, 23], [130, 23], [134, 55], [30, 55]], felt, (x, y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.2, { b: 0.5, g: -0.4 });
      path([[37, 26], [127, 26], [130, 52], [34, 52], [37, 26]], C("#c89030"));
      poly(rr(60, 32, 44, 14, 2), brassR, brushed, { b: 0.62 });
      for (let i = 0; i < 10; i++) { rect(65 + i * 3.6, 40 - i * 0.8, 2, 3 + i * 0.8, brassR[1]); }
      for (const x of [64, 100]) { px(x, 35, brassR[0]); px(x, 43, brassR[0]); }
    }, C("#1c0804"));
    L("box", () => {
      poly([[20, 60], [144, 60], [150, 126], [14, 126]], woodR, woodH, { b: 0.62 });
      for (let i = 0; i < 10; i++) {
        const [x, y] = at(i);
        poly(rr(x - 9.5, y - 14, 19, 28, 2), lining, weave, { b: 0.5, g: -0.6, v: 2 });
      }
      poly(rr(14, 124, 136, 24, 3), woodR, woodH, { b: 0.48, v: 3 });
      line(18, 130, 146, 130, woodR[1]); line(18, 131, 146, 131, woodR[5]);
      for (const [x, s] of [[14, 1], [150, -1]]) poly([[x, 137], [x + s * 10, 148], [x, 148]], brassR, null, { b: 0.55, v: 1 });
      poly(rr(73, 134, 18, 9, 2), brassR, null, { b: 0.62 });
      ell(82, 138, 2, 2, C("#3c1c04")); rect(81, 139, 2, 3, C("#3c1c04"));
      for (const x of [38, 118]) poly(rr(x, 58, 10, 5, 1), brassR, null, { b: 0.6, v: 1 });
    }, C("#1c0804"), 0, 0, true);
    L("minerals", () => { for (let i = 0; i < 10; i++) mineral(i); }, 0);
    L("tags", () => {
      for (let i = 0; i < 10; i++) {
        const [x, y] = at(i);
        poly(rr(x - 6, y + 11, 13, 4, 1), brassR, null, { b: 0.66, v: 1 });
        for (let k = 0; k <= (i % 3); k++) px(x - 2 + k * 2, y + 13, brassR[0]);
      }
    }, 0);
    const now = (t / 48) * 10, i = Math.floor(now), f = now - i;
    const [gx, gy] = at(i);
    for (let y = gy - 13; y <= gy + 10; y++) for (let x = gx - 10; x <= gx + 10; x++) {
      const d = x - gx + (y - gy) * 0.6 - (f * 34 - 17), k = y * N + x;
      if (d >= 0 && d < 5) { const at0 = gems[i].indexOf(main[k]); if (at0 >= 0) main[k] = d > 1 && d < 4 ? W : gems[i][4]; }
    }
    for (let y = gy - 13; y <= gy + 14; y++) for (let x = gx - 10; x <= gx + 10; x++) {
      if (Math.abs(x - gx) === 10 || y === gy - 13 || y === gy + 14) px(x, y, C(x + y & 2 ? "#ffe860" : "#ffb828"));
    }
    spark(gx + 6, gy - 9, Math.sin(Math.PI * f) * 8, C("#fff4a8"), C("#8c5410"));
    const [ox, oy] = at((i + 9) % 10);
    spark(ox + 8, oy - 11, (1 - f) * 3.5, C("#fff4a8"), C("#8c5410"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mohs_hardness_kit_hi;
},
function(){
const magnetic_spice_tins_hi = (() => {
  // 磁石のスパイス缶　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }

  // 質感（明るさの増減）
  const brushed = (x, y) => (noise(x * 0.05, y * 1.1) - 0.5) * 0.15;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const steel = R("2c2c44 50547a 7c84a4 a8b0c8 d0d8e8 f0f4fc ffffff");
  const tins = [
    { x: 42, y: 121, m: R("0c3418 185c24 2c8430 56ac3c 90d058 c8f088"), kind: 2 },
    { x: 82, y: 82, m: R("8c4c04 bc7408 e8a010 ffc828 ffe468 fff6b0"), kind: 1 },
    { x: 122, y: 43, m: R("4c0408 7c0c0c ac1c10 d83818 fc6430 ffa468"), kind: 0 },
  ];
  function spice(tin, rot) {
    const { x, y, m, kind } = tin, c = Math.cos(rot), s = Math.sin(rot);
    part(() => {
      for (let j = -20; j <= 20; j++) for (let i = -20; i <= 20; i++) {
        if (i * i + j * j > 410) continue;
        const u = i * c + j * s, v = j * c - i * s;
        const heap = -(i + j * 1.4) * 0.006;
        const grain = kind === 1 ? (noise(u * 0.7, v * 0.7) - 0.5) * 0.36 + (noise(u * 0.18, v * 0.18) - 0.5) * 0.4 : (noise(u * 0.28, v * 0.28) - 0.5) * 0.55;
        px(x + i, y + j, tone(m, 0.48 + heap + grain, x + i, y + j));
      }
      const n = kind === 1 ? 14 : 34;
      for (let k = 0; k < n; k++) {
        const a = k * 2.39996 + rot, r = Math.sqrt((k + 0.5) / n) * 17;
        const px0 = x + Math.cos(a) * r, py0 = y + Math.sin(a) * r, b = hash(k, kind) * TAU + rot;
        if (kind === 2) {
          tube([[px0 - Math.cos(b) * 3.5, py0 - Math.sin(b) * 3.5, 0.5], [px0, py0, 2], [px0 + Math.cos(b) * 3.5, py0 + Math.sin(b) * 3.5, 0.5]], m, () => (k % 3 ? 0.14 : -0.14));
          line(px0 - Math.cos(b) * 2, py0 - Math.sin(b) * 2, px0 + Math.cos(b) * 2, py0 + Math.sin(b) * 2, m[2 + (k % 3)]);
        } else if (kind === 0) {
          poly([[px0 + Math.cos(b) * 3, py0 + Math.sin(b) * 3], [px0 + Math.cos(b + 2.3) * 2.4, py0 + Math.sin(b + 2.3) * 2.4], [px0 + Math.cos(b - 2.1) * 2.4, py0 + Math.sin(b - 2.1) * 2.4]], m, null, { b: k % 3 ? 0.76 : 0.28, g: 0.1, v: 0 });
          if (k % 7 === 0) { dot(px0, py0, 1.2, C("#ffd870")); }
        } else dot(px0, py0, 0.6, m[k % 2 ? 5 : 2]);
      }
    }, 0);
  }
  const art = (t) => {
    const rot = Math.sin((t / 48) * TAU) * 0.3, q = Math.round(rot * 30);
    tins.forEach((tin, n) => {
      const { x, y } = tin;
      L("can" + n, () => {
        ell(x + 2.5, y + 3.5, 29, 29, steel, (i, j) => -0.24 + brushed(i, j));
        ell(x, y, 29, 29, steel, (i, j, u, v) => -(u + v) * 0.12 + 0.06 + (noise(Math.atan2(v, u) * 3, Math.hypot(u, v) * 22) - 0.5) * 0.2);
        ell(x, y, 23.5, 23.5, steel, (i, j, u, v) => (u + v) * 0.5 - 0.2);
        ell(x, y, 21, 21, C("#201424"));
      }, C("#14102c"), 0, 0, true);
      L(n + "s" + q, () => spice(tin, q / 30), 0);
      part(() => {
        for (let i = 0; i < 12; i++) {
          const a = q / 30 + (i * TAU) / 12, cx = x + Math.cos(a) * 26, cy = y + Math.sin(a) * 26;
          line(cx - Math.cos(a) * 1.6, cy - Math.sin(a) * 1.6, cx + Math.cos(a) * 1.6, cy + Math.sin(a) * 1.6, steel[1], 2);
          px(cx - 1, cy - 1, steel[6]);
        }
      }, 0);
      part(() => {
        for (let a = 3.45; a < 4.75; a += 0.03) { rect(Math.round(x + Math.cos(a) * 17), Math.round(y + Math.sin(a) * 17), 2, 2, W); }
        for (let a = 3.65; a < 4.4; a += 0.05) px(x + Math.cos(a) * 13.5, y + Math.sin(a) * 13.5, C("#fff4e8"));
        for (let a = 0.55; a < 1.1; a += 0.04) px(x + Math.cos(a) * 17.5, y + Math.sin(a) * 17.5, C("#ffe8d8"));
      }, 0);
      const s = ((t - n * 6 + 48) % 48) * 3.4 - 45;
      if (s < 45) {
        for (let j = -28; j <= 28; j++) for (let i = -28; i <= 28; i++) {
          const d = i + j - s, k = (y + j) * N + x + i;
          if (d < 0 || d >= 9 || i * i + j * j > 840) continue;
          const a = steel.indexOf(main[k]), b = tin.m.indexOf(main[k]);
          if (a >= 0) main[k] = steel[Math.min(6, a + 2)];
          else if (b >= 0) main[k] = tin.m[Math.min(5, b + (d > 2 && d < 7 ? 2 : 1))];
        }
      }
    });
    twinkle(t, 6, 24, 103, 7, W, C("#50547a"));
    twinkle(t, 22, 64, 62, 7, W, C("#50547a"));
    twinkle(t, 38, 104, 24, 7, W, C("#50547a"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return magnetic_spice_tins_hi;
},
function(){
const fx_bubble_shield_pop_hi = (() => {
  // 虹色の大泡の水膜　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const film = [
    R("e85c9c ff8cbc ffc0dc ffe8f4"), R("9c6ce8 bc94fc dcc4ff f4ecff"), R("3c8ce8 64b4fc a4dcff e0f6ff"),
    R("24b4bc 50dcd4 a0f8e8 e4fff8"), R("d8a820 fcd444 ffee94 fffcdc"), R("ec7850 ff9c78 ffc8ac fff0e4"),
  ];
  function filmAt(a, l, x, y) {
    const h = ((a / TAU) * 6 + (bayer(x, y) - 0.5) * 0.7 + 60) % 6;
    return tone(film[Math.floor(h)], l, x, y);
  }
  function bubbleAt(cx, cy, rx, ry, t, big) {
    part(() => {
      const phase = (t / 48) * TAU;
      for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = Math.sqrt(u * u + v * v);
        if (d > 1) continue;
        const thick = big ? 0.085 : 0.24;
        if (d <= 1 - thick && (d <= 1 - thick * 3.6 || bayer(x, y) >= 0.8) && (!big || (x + y) & 1)) continue;
        const a = Math.atan2(v, u);
        const swirl = a + phase + Math.sin(d * 7 - phase * 2 + a * 2) * 0.55;
        if (d > 1 - thick) px(x, y, filmAt(swirl, d > 0.965 ? 0.12 : 0.45 + (1 - d) * 3, x, y));
        else {
          const fade = (d - (1 - thick * 3.6)) / (thick * 2.6);
          if (fade > 0 && bayer(x, y) < fade * 0.8) px(x, y, filmAt(swirl + 0.6, 0.74, x, y));
          else if (big && d > 0.6 && d < 0.72 && Math.cos(a - phase - 0.9) > 0.72 && bayer(x, y) < (Math.cos(a - phase - 0.9) - 0.72) * 2) px(x, y, filmAt(swirl + 2, 0.99, x, y));
        }
      }
      for (let a = 3.45; a < 4.55; a += 0.012) {
        const w = Math.sin(((a - 3.45) / 1.1) * Math.PI) * (big ? 4.5 : 1.5);
        for (let k = 0; k <= w; k++) px(cx + Math.cos(a) * (rx * 0.8 - k), cy + Math.sin(a) * (ry * 0.8 - k), k < 1 ? C("#a4dcff") : W);
      }
      for (let a = 0.45; a < 1.15; a += 0.012) { px(cx + Math.cos(a) * rx * 0.83, cy + Math.sin(a) * ry * 0.83, W); if (big) px(cx + Math.cos(a) * rx * 0.83 - 1, cy + Math.sin(a) * ry * 0.83 - 1, C("#ffd8ec")); }
      ell(cx - rx * 0.28, cy - ry * 0.67, rx * 0.07 + 0.5, ry * 0.055 + 0.5, W);
    }, big ? C("#4c58a8") : C("#4c70b8"));
  }
  const art = (t) => {
    const phase = (t / 48) * TAU;
    const q = Math.sin(phase * 2) * 3.6 * (0.55 + 0.45 * Math.cos(phase));
    bubbleAt(80, 84, 55 + q, 55 - q, t, true);
    [[136, 34, 12, 0], [26, 36, 8, 1], [138, 124, 14, 2], [24, 130, 10, 3], [80, 15, 6, 4], [149, 80, 5, 5]].forEach(([x, y, r, i]) => {
      bubbleAt(x + wave(t, 1, i * 1.7) * 3, y + wave(t, 2, i) * 2.5, r + wave(t, 2, i * 2) * 1.2, r - wave(t, 2, i * 2) * 1.2, (t + i * 8) % 48, false);
    });
    for (let i = 0; i < 8; i++) {
      const k = ((t + i * 6) % 24) / 24, a = (i * TAU) / 8 + 0.35, r = 59 + k * 13;
      if (k < 0.7 && i % 2 === Math.floor(t / 24)) part(() => dot(80 + Math.cos(a) * r, 84 + Math.sin(a) * r, 1.6 - k * 1.6, film[i % 6][2]), film[i % 6][0]);
    }
    twinkle(t, 6, 52, 52, 9, W, C("#4c70b8"), 12);
    twinkle(t, 28, 114, 112, 7, W, C("#c85490"), 12);
    twinkle(t, 40, 118, 56, 5, W, C("#7c54c8"), 10);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_bubble_shield_pop_hi;
},
function(){
const ui_web_smart_crop_corners_hi = (() => {
  // 自動トリミングの鉤枠　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);

  // 質感（明るさの増減）
  const stone = (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.22 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0);
  const speck = (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) > 0.95 ? 0.12 : 0);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function rr(x, y, w, h, r) {
    const p = [];
    const corner = [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]];
    for (const [cx, cy, s] of corner)
      for (let i = 0; i <= 5; i++) { const a = (s + i / 20) * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る

  const blue = R("0c2c8c 1c54cc 2c7cf4 54a8ff 9cd4ff e0f4ff");
  const paperG = R("8c94ac b4bcd0 d4dae6 eceff6 ffffff");
  const skyG = R("8c9cbc a4b4d0 bccae0 d4deee e8eef8");
  const rockG = R("3c4460 545c7c 707a98 8c98b4 b0bcd0");
  const art = (t) => {
    const snap = pulse(t, 6, 16, 32, 42);
    const bounce = t >= 16 && t < 22 ? Math.round(Math.sin(((t - 16) / 6) * Math.PI) * -2) : 0;
    const inset = Math.round(snap * 10) + bounce;
    L("photo", () => {
      poly(rr(24, 32, 116, 100, 4), paperG, null, { b: 0.72, v: 3 });
      for (let y = 40; y <= 124; y++) for (let x = 32; x <= 132; x++) px(x, y, tone(skyG, 0.2 + (y - 40) / 100, x, y));
      ell(106, 60, 10, 10, R("e8e8f0 fafaff ffffff"));
      for (const [x, y, r] of [[50, 58, 6], [59, 55, 8], [69, 59, 6]]) ell(x, y, r, r * 0.62, paperG);
      const clipP = (p, m, tex, b) => poly(p, m, tex, { b, g: 0.3, v: 0 });
      clipP([[32, 108], [62, 70], [96, 116], [96, 124], [32, 124]], rockG, stone, 0.62);
      clipP([[62, 70], [96, 116], [74, 116], [66, 92]], rockG, stone, 0.3);
      clipP([[62, 70], [72, 84], [66, 82], [62, 88], [57, 82], [52, 83]], paperG, null, 0.82);
      clipP([[64, 124], [104, 84], [132, 112], [132, 124]], rockG, stone, 0.42);
      clipP([[104, 84], [132, 112], [132, 124], [112, 112]], rockG, stone, 0.18);
      clipP([[32, 112], [56, 108], [86, 118], [112, 114], [132, 120], [132, 124], [32, 124]], rockG, speck, 0.22);
      path([[84, 52], [88, 49], [92, 53], [96, 49], [100, 52]], rockG[0], 1);
      for (let x = 31; x <= 133; x++) { px(x, 39, paperG[0]); px(x, 125, paperG[4]); }
      for (let y = 39; y <= 125; y++) { px(31, y, paperG[0]); px(133, y, paperG[4]); }
    }, C("#2c3454"), 0, 0, true);
    const x0 = 17 + inset, x1 = 147 - inset, y0 = 25 + inset, y1 = 139 - inset;
    const cx0 = 32 + inset * 0.8, cx1 = 132 - inset * 0.8, cy0 = 40 + inset * 0.8, cy1 = 124 - inset * 0.8;
    for (let y = 40; y <= 124; y++) for (let x = 32; x <= 132; x++) {
      if ((x < cx0 || x > cx1 || y < cy0 || y > cy1) && ((x + y) & 3) < 2) px(x, y, C("#4c5470"));
    }
    const march = Math.floor(t / 2);
    for (let k = 1; k <= 2; k++) {
      const gx = Math.round(cx0 + ((cx1 - cx0) * k) / 3), gy = Math.round(cy0 + ((cy1 - cy0) * k) / 3);
      for (let y = Math.ceil(cy0); y <= cy1; y++) if ((y + march) % 8 < 5) { px(gx, y, W); px(gx + 1, y, C("#4c5878")); }
      for (let x = Math.ceil(cx0); x <= cx1; x++) if ((x + march) % 8 < 5) { px(x, gy, W); px(x, gy + 1, C("#4c5878")); }
    }
    const glow = t >= 16 && t < 32;
    for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
      part(() => {
        const p = [[0, 0], [32, 0], [34, 2], [34, 8], [32, 10], [10, 10], [10, 32], [8, 34], [2, 34], [0, 32]].map(([a, b]) => [x + a * sx, y + b * sy]);
        poly(p, blue, null, { b: glow ? 0.66 : 0.5, v: 3, g: 0.34 });
        line(x + 4 * sx, y + 3 * sy, x + 29 * sx, y + 3 * sy, blue[4]);
        line(x + 3 * sx, y + 4 * sy, x + 3 * sx, y + 29 * sy, blue[4]);
        px(x + 4 * sx, y + 3 * sy, W); px(x + 5 * sx, y + 3 * sy, W); px(x + 3 * sx, y + 4 * sy, W);
      }, C("#08143c"), true);
    }
    const mx = Math.round((x0 + x1) / 2), my = Math.round((y0 + y1) / 2);
    for (const [x, y, w, h] of [[mx - 10, y0, 20, 7], [mx - 10, y1 - 6, 20, 7], [x0, my - 10, 7, 20], [x1 - 6, my - 10, 7, 20]])
      part(() => poly(rr(x, y, w, h, 3), blue, null, { b: 0.55, v: 2 }), C("#08143c"), true);
    if (t >= 17 && t < 29) {
      const k = (t - 17) / 12;
      for (const [x, y, sx, sy] of [[x0, y0, -1, -1], [x1, y0, 1, -1], [x0, y1, -1, 1], [x1, y1, 1, 1]]) {
        const d = 2 + k * 6;
        part(() => { line(x + sx * d, y + sy * d, x + sx * (d + 4), y + sy * (d + 4), blue[3], 2); }, blue[0]);
      }
      spark(116 - inset * 0.5, 46 + inset * 0.5, Math.sin(k * Math.PI) * 8, C("#d0ecff"), C("#1c54cc"));
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_web_smart_crop_corners_hi;
},
function(){
const hand_wrist_bones_hi = (() => {
  // 手首の八つの手根骨　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }

  // 質感（明るさの増減）

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function bez(a, b, c, d, r0, r1, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3, r0 + (r1 - r0) * t]);
    }
    return out;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const bone = R("5c3434 885844 b4845c d8ac7c eccc98 fae4bc fff6e0 ffffff");
  const rose = R("6c3440 98545c c07c74 e0a48c f4c8a4 ffe4c4 fff6e4");
  const cord = R("0c3c70 1868a0 2c98c8 68c8e4 b8ecf8");
  const pores = (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.12 + (hash(x, y) > 0.965 ? -0.18 : 0);
  const carpals = [
    [[61, 111], 11, 10, 0.3, bone], [[78, 108], 9.5, 11, -0.1, rose], [[93, 109], 10, 10, -0.3, bone], [[105, 117], 7, 7, 0, rose],
    [[55, 93], 10, 8.5, 0.5, rose], [[68, 91], 7.5, 8, 0, bone], [[82, 90], 9, 12, 0.1, rose], [[97, 92], 10, 9.5, -0.4, bone],
  ];
  const rays = [
    [[52, 87], [30, 70], [20, 57], 5],
    [[66, 80], [56, 46], [52, 21], 4.6],
    [[80, 76], [79, 42], [79, 18], 4.8],
    [[93, 79], [101, 48], [108, 25], 4.4],
    [[103, 85], [119, 61], [134, 40], 4],
  ];
  const art = (t) => {
    const q = Math.round(Math.sin((t / 48) * TAU) * 6), a = q * 0.02, c = Math.cos(a), s = Math.sin(a);
    const rot = ([x, y], k = 1) => {
      const cc = k === 1 ? c : Math.cos(a * k), ss = k === 1 ? s : Math.sin(a * k);
      return [82 + (x - 82) * cc - (y - 122) * ss, 122 + (x - 82) * ss + (y - 122) * cc];
    };
    L("arm", () => {
      part(() => {
        tube([[56, 145, 8.5], [58, 137, 9], [62, 129, 14], [63, 126, 13]], bone, pores);
        ell(52, 126, 4, 5, bone, pores);
      }, C("#3c1c18"));
      part(() => {
        tube([[105, 145, 8], [103, 137, 7], [101, 131, 8], [100, 128, 9]], bone, pores);
        ell(108, 126, 3.5, 6, bone, pores, 0.3);
      }, C("#3c1c18"));
    });
    L("hand" + q, () => {
      for (const [base, mid, tip, r] of rays) {
        const b = rot(base), m = rot(mid), e = rot(tip);
        const dx = e[0] - m[0], dy = e[1] - m[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
        part(() => tube([[...b, r + 2.2], [b[0] + (m[0] - b[0]) * 0.2, b[1] + (m[1] - b[1]) * 0.2, r], [b[0] + (m[0] - b[0]) * 0.55, b[1] + (m[1] - b[1]) * 0.55, r - 1.2], [...m, r + 1.6]], bone, pores), C("#3c1c18"), true);
        part(() => tube([[m[0] + ux * 6, m[1] + uy * 6, r + 1], [m[0] + ux * 11, m[1] + uy * 11, r - 1.4], [e[0] - ux * 4, e[1] - uy * 4, r - 1.8], [...e, r - 0.4]], bone, pores), C("#3c1c18"), true);
      }
      for (const [pos, rx, ry, ang, m] of carpals) {
        const p = rot(pos);
        part(() => {
          ell(p[0], p[1], rx, ry, m, pores, ang + a);
          ell(p[0] + rx * 0.3, p[1] - ry * 0.25, rx * 0.55, ry * 0.5, m, pores, ang + a);
        }, C("#3c1c18"), true);
      }
    }, 0);
    for (const sd of [-1, 1]) {
      const top = rot([82 + sd * 38, 100]);
      part(() => tube(bez([82 + sd * 36, 140], [82 + sd * 47, 128], [82 + sd * 46, 112], top, 2.8, 1.6, 12), cord, (x, y, u) => ((u + t) % 12 < 3 ? 0.3 : 0)), C("#082448"));
    }
    const n = Math.floor(t / 6), k = (t % 6) / 6;
    const [pos, rx, ry, ang] = carpals[n], p = rot(pos);
    const ca = Math.cos(ang + a), sa = Math.sin(ang + a);
    part(() => {
      for (let i = 0; i < TAU; i += 0.05) {
        const u = Math.cos(i) * (rx + 0.5), v = Math.sin(i) * (ry + 0.5);
        px(p[0] + u * ca - v * sa, p[1] + u * sa + v * ca, Math.cos(i - k * TAU) > 0.3 ? W : C("#ffe058"));
      }
    }, C("#b46c14"));
    spark(p[0] + rx * 0.6, p[1] - ry * 0.7, Math.sin((k * 0.8 + 0.1) * Math.PI) * 6);
    twinkle(t, 9, 30, 28, 4, C("#fff6b0"), C("#b47424"));
    twinkle(t, 33, 138, 86, 5, C("#fff6b0"), C("#b47424"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hand_wrist_bones_hi;
}
]);
