window.pixelBatch("9831-hi",[
function(){
const bld_watchtower_wood_hi = (() => {
  // 木のやぐら塔　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const INK = C("#2e1a30");
  const GLASS = ramp("23508c 2f6fb0 449ad2 6ec2ea a8e2fa e2f8ff");
  const LAMP = ramp("b8601c e8922a ffb83c ffd45c ffe990 fff8d0");
  const LEAF = ramp("1d4a2c 2a6b33 3d8c36 5cad3c 85cb48 b6e466");
  const GRASS = ramp("2c5e2e 3f7f34 5a9f3a 7dbd42 a6d652 cdec72");
  const STONE = ramp("5c5870 77748a 9593a4 b4b3be d0d0d6 ececec");
  const WOOD = ramp("4a2018 6b3220 8c4a26 ac652e c9843c e4a655 f6c878");
  // 屋根瓦：下端の丸い瓦を段ごとに半枚ずらす
  function shingle(r, x0, y0, rh, tw, skew, v0, v1, H) {
    return (x, y) => {
      const yy = y - y0, row = Math.floor(yy / rh), fy = (yy - row * rh + 0.5) / rh;
      const ux = x - x0 - skew * yy + (row & 1) * tw / 2, col = Math.floor(ux / tw), fx = (ux - col * tw + 0.5) / tw;
      const s = fx * 2 - 1, low = 1 - s * s * 0.3;
      let l = v0 + (v1 - v0) * clamp(yy / H, 0, 1) + (hash(col, row) - 0.5) * 0.14;
      if (fy > low) l -= 0.36;
      else if (fy > low - 2.2 / rh) l += 0.17;
      else if (fy < 2 / rh) l -= 0.18;
      if (fx < 1.4 / tw) l -= 0.2;
      else if (fx < 3 / tw) l += 0.1;
      return tone(r, l, x, y);
    };
  }
  // 石積み・レンガ
  function blocks(r, mortar, x0, y0, bw, bh, v0, v1, span) {
    return (x, y) => {
      const row = Math.floor((y - y0) / bh), ox = x - x0 + (row & 1) * (bw >> 1), col = Math.floor(ox / bw);
      const fx = ox - col * bw, fy = y - y0 - row * bh;
      if (fx < 1 || fy < 1) return mortar;
      let l = v0 + (v1 - v0) * clamp((x - x0) / span, 0, 1) + (hash(col, row) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12;
      if (fy < 2 || fx < 2) l += 0.15;
      else if (fy > bh - 2 || fx > bw - 2) l -= 0.13;
      return tone(r, l, x, y);
    };
  }
  // 板張り（vert=縦板）
  function boards(r, vert, o, pw, v0, v1, o2, span) {
    return (x, y) => {
      const a = (vert ? x : y) - o, b = vert ? y : x, k = Math.floor(a / pw), f = a - k * pw;
      let l = v0 + (v1 - v0) * clamp((b - o2) / span, 0, 1) + (hash(k, 7) - 0.5) * 0.14 + (noise(b * 0.11 + k * 9.3, f * 0.75) - 0.5) * 0.3;
      if (f < 1) l -= 0.42;
      else if (f < 2) l += 0.14;
      else if (f > pw - 2) l -= 0.08;
      const knot = hash(k, 31) * 40;
      if (Math.abs(f - pw * 0.55) < 1.6 && Math.abs(((b + knot) % 41) - 20) < 2) l -= 0.24;
      return tone(r, l, x, y);
    };
  }
  // 窓。glow は灯りの明るさの増減（null なら昼の空色）
  function pane(x, y, w, h, trim, glow) {
    const g = glow === null ? GLASS : LAMP;
    part(() => {
      rect(x, y, w, h, (i, j) => tone(trim, i - x < 2 || j - y < 2 ? 0.95 : i - x >= w - 2 || j - y >= h - 2 ? 0.42 : 0.72, i, j));
      const ix = x + 3, iy = y + 3, iw = w - 6, ih = h - 6;
      rect(ix, iy, iw, ih, (i, j) => {
        const u = (i - ix) / iw, v = (j - iy) / ih;
        let l = glow === null ? 0.72 - v * 0.5 - u * 0.12 : 0.74 - Math.hypot(u - 0.5, v - 0.62) * 0.62 + glow;
        const d = (i - ix) + (j - iy);
        if (glow === null && (Math.abs(d - iw * 0.55) < 1.6 || Math.abs(d - iw * 0.55 - 5) < 0.8)) l = 0.96;
        if (i === ix || j === iy) l -= 0.24;
        return tone(g, l, i, j);
      });
      const mx = x + (w >> 1) - 1, my = y + (h >> 1) - 1;
      rect(mx, iy, 2, ih, (i, j) => tone(trim, i === mx ? 0.85 : 0.5, i, j));
      rect(ix, my, iw, 2, (i, j) => tone(trim, j === my ? 0.85 : 0.5, i, j));
    }, INK);
  }
  // 葉の茂み
  function bush(cx, cy, rx, ry, r, seed) {
    part(() => {
      ell(cx, cy, rx * 0.82, ry * 0.8, r[3]);
      const n = Math.round(rx * ry / 9);
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + seed, q = Math.sqrt((i + 0.5) / n) * 0.86;
        const x = cx + Math.cos(a) * q * rx, y = cy + Math.sin(a) * q * ry, s = 2.6 + hash(i, seed) * 1.8;
        const light = 0.62 - (Math.cos(a) * q * 0.22 + Math.sin(a) * q * 0.4);
        ell(x, y, s, s * 0.85, (px, py) => tone(r, light + (px + py < x + y - 1 ? 0.2 : px + py > x + y + 2 ? -0.17 : 0), px, py));
      }
    }, C("#17331f"));
  }
  function flower(x, y, petal, heart) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      rect(x - 1, y - 3, 3, 7, petal);
      rect(x - 3, y - 1, 7, 3, petal);
      rect(x - 2, y - 2, 5, 5, petal);
      rect(x - 1, y - 1, 2, 2, heart);
      dot(x - 2, y - 2, C("#ffffff"));
    }, C("#6a1c3c"));
  }
  // 地面の台座（草の面と土の断面）
  function ground(cx, cy, rx, ry, top, soil) {
    part(() => {
      ell(cx, cy + 4, rx, ry, (x, y) => tone(soil, 0.55 - (x - cx) / rx * 0.22 + (hash(x >> 1, y >> 1) - 0.5) * 0.3, x, y));
      ell(cx, cy, rx, ry, (x, y) => tone(top, 0.66 - (x - cx) / rx * 0.18 - (y - cy) / ry * 0.12 + (noise(x * 0.35, y * 0.7) - 0.5) * 0.36, x, y));
    }, C("#24301f"));
  }
  // 草の束
  function tuft(x, y, sway, r) {
    part(() => {
      for (const [dx, h, lean] of [[-4, 6, -2], [-1, 10, 0], [2, 8, 2], [5, 5, 3]]) {
        poly([[x + dx - 1.5, y], [x + dx + lean + sway, y - h], [x + dx + 1.8, y]], (i, j) => tone(r, 0.88 - (j - y + h) / h * 0.45, i, j));
      }
    }, C("#1e3a22"));
  }
  // 立ちのぼる煙
  function smoke(t, x, y, rise, drift) {
    for (let k = 2; k >= 0; k--) {
      const u = ((t + k * 16) % 48) / 48, r = (3.4 + u * 5) * (u > 0.8 ? (1 - u) * 5 : 1) * Math.min(1, 0.5 + u * 3);
      if (r < 1.2) continue;
      const px = x + Math.sin(u * 5.2) * 4 + u * drift, py = y - u * rise;
      const S = ramp("a7a6c4 c3c3dc dedef0 f4f4fc ffffff");
      part(() => {
        ell(px, py, r, r * 0.9, ball(px, py, r + 0.6, r + 0.6, S));
        ell(px - r * 0.8, py + r * 0.35, r * 0.6, r * 0.55, ball(px - r * 0.8, py + r * 0.35, r * 0.7, r * 0.7, S));
      }, C("#56547a"));
    }
  }
  // 風になびく旗
  function flag(x, y, len, h, t, r, ph, dir = 1) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const q = i / len, a = q * 6 - t / 48 * TAU * 3 + ph;
        const dy = Math.sin(a) * 3.4 * q, hh = Math.round(h * (1 - q * 0.42));
        const l = 0.6 + Math.cos(a) * 0.3 * Math.min(1, q * 2.5);
        const top = Math.round(y + dy + (h - hh) / 2);
        for (let j = 0; j < hh; j++) put(x + i * dir, top + j, tone(r, l + (j < 2 ? 0.16 : j > hh - 3 ? -0.18 : 0), x + i, top + j));
      }
    }, C("#54102a"));
  }
  const LOG = ramp("3c1a14 572a18 763e1e 965628 b47034 d08e48 eab468");
  const DARK = ramp("26100f 381b14 4c281a 643822 7c4a2a");
  const ROPE = ramp("7a5a30 a88448 d4b068 f0d694");
  const ROOF = ramp("5a2a10 80421a a85e22 cc8030 e8a444 f8c868 ffe49a");
  const RED = ramp("6e1028 9c1a30 cc2a36 ea4a42 ff7a60");
  let back = null, front = null;
  function log(x0, y0, x1, y1, r0, r1, shade) {
    part(() => rod(x0, y0, x1, y1, r0, shade, r1, 0.34), INK);
  }
  function lash(x, y) {
    part(() => {
      rect(x - 5, y - 3, 10, 7, (i, j) => tone(ROPE, ((i + j) % 3 === 0 ? 0.25 : 0.82) - (i - x) / 30, i, j));
    }, INK);
  }
  function tower() {
    ground(82, 139, 66, 9, GRASS, ramp("3c2418 5c3a24 7c5232 9a6c42"));
    // 奥の脚
    log(58, 138, 66, 76, 4.4, 3.6, DARK);
    log(106, 138, 98, 76, 4.4, 3.6, DARK);
    log(61, 112, 103, 112, 2.6, 2.6, DARK);
    // 筋交い
    log(46, 128, 112, 84, 2.8, 2.8, LOG);
    log(118, 128, 52, 84, 2.8, 2.8, LOG);
    log(43, 112, 121, 112, 3.2, 3.2, LOG);
    // 手前の脚
    log(38, 142, 52, 74, 7, 5.6, LOG);
    log(126, 142, 112, 74, 7, 5.6, LOG);
    lash(44, 112);
    lash(120, 112);
    lash(82, 104);
    // はしご
    log(70, 144, 75, 78, 2.4, 2.4, LOG);
    log(94, 144, 89, 78, 2.4, 2.4, LOG);
    for (let y = 85; y <= 137; y += 9) log(71.5, y, 92.5, y, 2, 2, ROPE);
    // 屋根を支える柱
    log(44, 72, 44, 48, 3.6, 3.6, LOG);
    log(120, 72, 120, 48, 3.6, 3.6, LOG);
    log(66, 72, 66, 48, 2.8, 2.8, DARK);
    log(98, 72, 98, 48, 2.8, 2.8, DARK);
  }
  function deck() {
    // 手すり
    for (let x = 40; x <= 124; x += 12) log(x, 72, x, 61, 2.2, 2.2, LOG);
    log(32, 60, 132, 60, 3.2, 3.2, LOG);
    // 床板
    part(() => {
      rect(30, 70, 104, 8, boards(LOG, true, 30, 8, 0.86, 0.62, 70, 8));
      rect(30, 70, 104, 2, LOG[17]);
      rect(34, 78, 96, 5, boards(LOG, false, 78, 5, 0.46, 0.28, 34, 96));
      for (let x = 34; x < 134; x += 8) dot(x, 74, INK);
    }, INK);
    // 板葺きの屋根
    part(() => poly([[82, 25], [136, 53], [142, 58], [22, 58], [28, 53]], shingle(ROOF, 22, 25, 7, 9, 0, 0.8, 0.52, 34)), INK);
    part(() => {
      rod(82, 25, 24, 55, 3, LOG);
      rod(82, 25, 140, 55, 3, LOG);
      rect(22, 56, 121, 4, boards(LOG, false, 56, 4, 0.68, 0.36, 22, 121));
    }, INK);
    // 樽と木箱
    part(() => {
      poly([[17, 124], [35, 124], [39, 135], [35, 149], [17, 149], [13, 135]], (x, y) => {
        const u = clamp((x + 0.5 - 26) / 13, -1, 1), stave = Math.floor(Math.asin(u) * 7);
        return tone(LOG, 0.2 + 0.72 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u)) + (hash(stave, 2) - 0.5) * 0.22, x, y);
      });
      for (const y of [128, 143]) rect(14, y, 24, 3, tube(13, 39, ramp("30304a 54587a 8288a4 b8bed0")));
      ell(26, 124, 9, 3.4, (x, y) => tone(LOG, 0.86 - (x - 17) / 40, x, y));
    }, INK);
    part(() => {
      rect(126, 128, 24, 21, boards(LOG, false, 128, 7, 0.86, 0.52, 126, 24));
      rect(126, 128, 4, 21, LOG[15]);
      rect(146, 128, 4, 21, LOG[6]);
      rod(130, 146, 146, 131, 2, LOG);
      for (const x of [127, 147]) for (const y of [130, 146]) dot(x, y, INK);
    }, INK);
  }
  function draw(t) {
    if (!back) { back = bake(tower); front = bake(deck); }
    part(() => {
      rect(81, 10, 3, 17, (i, j) => tone(LOG, i === 81 ? 0.85 : 0.4, i, j));
      ell(82.5, 10, 2.8, 2.8, ball(82.5, 10, 3.2, 3.2, LAMP));
    }, INK);
    flag(84, 11, 31, 14, t, RED, 0);
    blit(back);
    blit(front);
    // 揺れるランタン
    const sw = Math.sin(t / 48 * TAU * 2) * 3.4, lx0 = 110 + sw;
    part(() => line(110, 83, Math.round(lx0), 89, ROPE[6]), INK);
    part(() => {
      const x = Math.round(lx0);
      rect(x - 4, 89, 9, 3, LOG[5]);
      rect(x - 5, 92, 11, 11, (i, j) => tone(LAMP, 0.96 - Math.hypot(i - x, j - 97) / 11 + Math.sin(t / 6 * Math.PI) * 0.07, i, j));
      rect(x, 92, 1, 11, LOG[5]);
      rect(x - 4, 103, 9, 3, LOG[5]);
    }, INK);
    const s = Math.round(Math.sin(t / 24 * TAU) * 1.5);
    tuft(52, 144, s, GRASS);
    tuft(112, 145, -s, GRASS);
    tuft(146, 143, s, GRASS);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return bld_watchtower_wood_hi;
},
function(){
const bld_farm_silo_red_hi = (() => {
  // 赤い牧場サイロ　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const INK = C("#2e1a30");
  const GLASS = ramp("23508c 2f6fb0 449ad2 6ec2ea a8e2fa e2f8ff");
  const LAMP = ramp("b8601c e8922a ffb83c ffd45c ffe990 fff8d0");
  const LEAF = ramp("1d4a2c 2a6b33 3d8c36 5cad3c 85cb48 b6e466");
  const GRASS = ramp("2c5e2e 3f7f34 5a9f3a 7dbd42 a6d652 cdec72");
  const STONE = ramp("5c5870 77748a 9593a4 b4b3be d0d0d6 ececec");
  const WOOD = ramp("4a2018 6b3220 8c4a26 ac652e c9843c e4a655 f6c878");
  // 屋根瓦：下端の丸い瓦を段ごとに半枚ずらす
  function shingle(r, x0, y0, rh, tw, skew, v0, v1, H) {
    return (x, y) => {
      const yy = y - y0, row = Math.floor(yy / rh), fy = (yy - row * rh + 0.5) / rh;
      const ux = x - x0 - skew * yy + (row & 1) * tw / 2, col = Math.floor(ux / tw), fx = (ux - col * tw + 0.5) / tw;
      const s = fx * 2 - 1, low = 1 - s * s * 0.3;
      let l = v0 + (v1 - v0) * clamp(yy / H, 0, 1) + (hash(col, row) - 0.5) * 0.14;
      if (fy > low) l -= 0.36;
      else if (fy > low - 2.2 / rh) l += 0.17;
      else if (fy < 2 / rh) l -= 0.18;
      if (fx < 1.4 / tw) l -= 0.2;
      else if (fx < 3 / tw) l += 0.1;
      return tone(r, l, x, y);
    };
  }
  // 石積み・レンガ
  function blocks(r, mortar, x0, y0, bw, bh, v0, v1, span) {
    return (x, y) => {
      const row = Math.floor((y - y0) / bh), ox = x - x0 + (row & 1) * (bw >> 1), col = Math.floor(ox / bw);
      const fx = ox - col * bw, fy = y - y0 - row * bh;
      if (fx < 1 || fy < 1) return mortar;
      let l = v0 + (v1 - v0) * clamp((x - x0) / span, 0, 1) + (hash(col, row) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12;
      if (fy < 2 || fx < 2) l += 0.15;
      else if (fy > bh - 2 || fx > bw - 2) l -= 0.13;
      return tone(r, l, x, y);
    };
  }
  // 板張り（vert=縦板）
  function boards(r, vert, o, pw, v0, v1, o2, span) {
    return (x, y) => {
      const a = (vert ? x : y) - o, b = vert ? y : x, k = Math.floor(a / pw), f = a - k * pw;
      let l = v0 + (v1 - v0) * clamp((b - o2) / span, 0, 1) + (hash(k, 7) - 0.5) * 0.14 + (noise(b * 0.11 + k * 9.3, f * 0.75) - 0.5) * 0.3;
      if (f < 1) l -= 0.42;
      else if (f < 2) l += 0.14;
      else if (f > pw - 2) l -= 0.08;
      const knot = hash(k, 31) * 40;
      if (Math.abs(f - pw * 0.55) < 1.6 && Math.abs(((b + knot) % 41) - 20) < 2) l -= 0.24;
      return tone(r, l, x, y);
    };
  }
  // 窓。glow は灯りの明るさの増減（null なら昼の空色）
  function pane(x, y, w, h, trim, glow) {
    const g = glow === null ? GLASS : LAMP;
    part(() => {
      rect(x, y, w, h, (i, j) => tone(trim, i - x < 2 || j - y < 2 ? 0.95 : i - x >= w - 2 || j - y >= h - 2 ? 0.42 : 0.72, i, j));
      const ix = x + 3, iy = y + 3, iw = w - 6, ih = h - 6;
      rect(ix, iy, iw, ih, (i, j) => {
        const u = (i - ix) / iw, v = (j - iy) / ih;
        let l = glow === null ? 0.72 - v * 0.5 - u * 0.12 : 0.74 - Math.hypot(u - 0.5, v - 0.62) * 0.62 + glow;
        const d = (i - ix) + (j - iy);
        if (glow === null && (Math.abs(d - iw * 0.55) < 1.6 || Math.abs(d - iw * 0.55 - 5) < 0.8)) l = 0.96;
        if (i === ix || j === iy) l -= 0.24;
        return tone(g, l, i, j);
      });
      const mx = x + (w >> 1) - 1, my = y + (h >> 1) - 1;
      rect(mx, iy, 2, ih, (i, j) => tone(trim, i === mx ? 0.85 : 0.5, i, j));
      rect(ix, my, iw, 2, (i, j) => tone(trim, j === my ? 0.85 : 0.5, i, j));
    }, INK);
  }
  // 葉の茂み
  function bush(cx, cy, rx, ry, r, seed) {
    part(() => {
      ell(cx, cy, rx * 0.82, ry * 0.8, r[3]);
      const n = Math.round(rx * ry / 9);
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + seed, q = Math.sqrt((i + 0.5) / n) * 0.86;
        const x = cx + Math.cos(a) * q * rx, y = cy + Math.sin(a) * q * ry, s = 2.6 + hash(i, seed) * 1.8;
        const light = 0.62 - (Math.cos(a) * q * 0.22 + Math.sin(a) * q * 0.4);
        ell(x, y, s, s * 0.85, (px, py) => tone(r, light + (px + py < x + y - 1 ? 0.2 : px + py > x + y + 2 ? -0.17 : 0), px, py));
      }
    }, C("#17331f"));
  }
  function flower(x, y, petal, heart) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      rect(x - 1, y - 3, 3, 7, petal);
      rect(x - 3, y - 1, 7, 3, petal);
      rect(x - 2, y - 2, 5, 5, petal);
      rect(x - 1, y - 1, 2, 2, heart);
      dot(x - 2, y - 2, C("#ffffff"));
    }, C("#6a1c3c"));
  }
  // 地面の台座（草の面と土の断面）
  function ground(cx, cy, rx, ry, top, soil) {
    part(() => {
      ell(cx, cy + 4, rx, ry, (x, y) => tone(soil, 0.55 - (x - cx) / rx * 0.22 + (hash(x >> 1, y >> 1) - 0.5) * 0.3, x, y));
      ell(cx, cy, rx, ry, (x, y) => tone(top, 0.66 - (x - cx) / rx * 0.18 - (y - cy) / ry * 0.12 + (noise(x * 0.35, y * 0.7) - 0.5) * 0.36, x, y));
    }, C("#24301f"));
  }
  // 草の束
  function tuft(x, y, sway, r) {
    part(() => {
      for (const [dx, h, lean] of [[-4, 6, -2], [-1, 10, 0], [2, 8, 2], [5, 5, 3]]) {
        poly([[x + dx - 1.5, y], [x + dx + lean + sway, y - h], [x + dx + 1.8, y]], (i, j) => tone(r, 0.88 - (j - y + h) / h * 0.45, i, j));
      }
    }, C("#1e3a22"));
  }
  // 立ちのぼる煙
  function smoke(t, x, y, rise, drift) {
    for (let k = 2; k >= 0; k--) {
      const u = ((t + k * 16) % 48) / 48, r = (3.4 + u * 5) * (u > 0.8 ? (1 - u) * 5 : 1) * Math.min(1, 0.5 + u * 3);
      if (r < 1.2) continue;
      const px = x + Math.sin(u * 5.2) * 4 + u * drift, py = y - u * rise;
      const S = ramp("a7a6c4 c3c3dc dedef0 f4f4fc ffffff");
      part(() => {
        ell(px, py, r, r * 0.9, ball(px, py, r + 0.6, r + 0.6, S));
        ell(px - r * 0.8, py + r * 0.35, r * 0.6, r * 0.55, ball(px - r * 0.8, py + r * 0.35, r * 0.7, r * 0.7, S));
      }, C("#56547a"));
    }
  }
  // 風になびく旗
  function flag(x, y, len, h, t, r, ph, dir = 1) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const q = i / len, a = q * 6 - t / 48 * TAU * 3 + ph;
        const dy = Math.sin(a) * 3.4 * q, hh = Math.round(h * (1 - q * 0.42));
        const l = 0.6 + Math.cos(a) * 0.3 * Math.min(1, q * 2.5);
        const top = Math.round(y + dy + (h - hh) / 2);
        for (let j = 0; j < hh; j++) put(x + i * dir, top + j, tone(r, l + (j < 2 ? 0.16 : j > hh - 3 ? -0.18 : 0), x + i, top + j));
      }
    }, C("#54102a"));
  }
  const RED = ramp("4e0c1c 74121e a41e24 c8302a e24c36 f47652 ffa47c");
  const SILVER = ramp("34365a 555a7c 7e86a4 a8b0c8 ced4e4 eef2fa ffffff");
  const HAY = ramp("7a4a0c a86e12 d2981e eebc34 fcd856 ffee94");
  const FENCE = ramp("5a3418 7c4e26 a06c36 c28e4c deb06c f2cc90");
  const SX0 = 48, SX1 = 112, SCX = 80;
  let back = null, front = null;
  function silo() {
    ground(82, 139, 70, 9, GRASS, ramp("3c2418 5c3a24 7c5232 9a6c42"));
    // 胴体の縦板
    part(() => {
      const paint = (x, y) => {
        const u = clamp((x + 0.5 - SCX) / 32, -1, 1), a = Math.asin(u) * 32 / 7.4;
        let l = 0.16 + 0.72 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u)) + (noise(x * 0.5, y * 0.09) - 0.5) * 0.2;
        const f = a - Math.floor(a);
        if (f < 0.17) l -= 0.24;
        else if (f < 0.32) l += 0.09;
        if (u > 0.86) l += 0.12;
        return tone(RED, l, x, y);
      };
      rect(SX0, 50, 64, 86, paint);
      ell(SCX, 136, 32, 7, paint);
    }, INK);
    // 金属の帯
    for (const y of [56, 82, 110, 132]) {
      part(() => {
        for (let x = SX0 - 1; x <= SX1; x++) {
          const u = clamp((x + 0.5 - SCX) / 33, -1, 1), bow = Math.round(Math.sqrt(1 - u * u) * 4);
          for (let j = 0; j < 4; j++) put(x, y + bow + j, tone(SILVER, 0.22 + 0.62 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u)) + (j === 0 ? 0.2 : j === 3 ? -0.18 : 0), x, y + bow + j));
          if (x % 11 === 4) put(x, y + bow + 1, INK);
        }
      }, INK);
    }
    // 扉と小窓
    part(() => {
      ell(72, 120, 13, 11, SILVER[15]);
      rect(59, 120, 26, 22, (x, y) => tone(SILVER, x < 61 ? 0.95 : 0.62, x, y));
    }, INK);
    part(() => {
      const wood = boards(ramp("34120e 4e1e14 6c2e1a 8a4222"), true, 62, 5, 0.8, 0.45, 112, 30);
      ell(72, 121, 10, 8, wood);
      rect(62, 121, 20, 21, wood);
      line(62, 122, 81, 141, SILVER[12], 2);
      line(81, 122, 62, 141, SILVER[12], 2);
      rect(71, 113, 2, 29, SILVER[10]);
    }, INK);
    part(() => {
      ell(72, 70, 9.5, 9.5, ball(72, 70, 11, 11, SILVER));
      ell(72, 70, 6.5, 6.5, (x, y) => tone(GLASS, 0.6 - (x - 72) / 22 - (y - 70) / 18, x, y));
      rect(71, 63, 2, 14, SILVER[13]);
      rect(65, 69, 14, 2, SILVER[13]);
    }, INK);
    // はしご
    part(() => {
      for (const x of [93, 105]) rod(x, 52, x, 140, 1.9, SILVER);
      for (let y = 56; y < 140; y += 7) rod(94, y, 104, y, 1.4, SILVER);
    }, INK);
  }
  function dome(t) {
    const sweep = (t % 48) / 48;
    part(() => {
      ell(SCX, 52, 36, 36, (x, y) => {
        if (y > 50) return 0;
        const u = (x + 0.5 - SCX) / 36, v = (y + 0.5 - 52) / 36;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v)), w = Math.sqrt(Math.max(0.02, 1 - v * v));
        const a = Math.asin(clamp(u / w, -1, 1));
        let l = 0.12 + 0.66 * Math.max(0, -0.5 * u - 0.55 * v + 0.66 * z);
        const seam = ((a / (Math.PI / 7)) % 1 + 1) % 1;
        if (seam < 0.09) l -= 0.18;
        else if (seam < 0.18) l += 0.08;
        // 銀色を滑る光
        const d = a - (sweep * 4.6 - 2.3);
        if (Math.abs(d) < 0.14) l += 0.42;
        else if (Math.abs(d - 0.34) < 0.06) l += 0.24;
        return tone(SILVER, l, x, y);
      });
    }, INK);
    part(() => rect(41, 50, 78, 6, (x, y) => tone(SILVER, (y < 52 ? 0.86 : 0.42) - (x - SCX) / 130, x, y)), INK);
    part(() => {
      rect(74, 12, 13, 6, tube(74, 87, SILVER));
      rect(78, 8, 5, 5, tube(78, 83, SILVER));
      ell(80.5, 9.5, 3.4, 3.4, ball(80.5, 9.5, 4, 4, LAMP));
    }, INK);
  }
  function bale(x, y, w, h) {
    part(() => {
      rect(x, y, w, h, (i, j) => tone(HAY, 0.86 - (j - y) / h * 0.4 - (i - x) / w * 0.2 + (noise(i * 0.22, j * 1.1) - 0.5) * 0.55, i, j));
      for (let k = 0; k < 14; k++) {
        const px = x + Math.floor(hash(k, x) * (w - 4)), py = y + 1 + Math.floor(hash(x, k) * (h - 2));
        rect(px, py, 4, 1, k % 2 ? HAY[14] : HAY[3]);
      }
      for (const q of [0.25, 0.72]) rect(x + Math.round(w * q), y, 2, h, RED[7]);
    }, C("#5c3406"));
  }
  function farm() {
    bale(111, 129, 24, 17);
    bale(132, 132, 22, 16);
    bale(119, 112, 23, 16);
    // 柵
    part(() => {
      for (const y of [123, 135]) rod(12, y + 2, 49, y, 2.6, FENCE, 2.6, 0.3);
      for (const x of [15, 30, 45]) {
        rod(x, 116, x, 148, 3.6, FENCE, 3.6, 0.3);
        poly([[x - 3.6, 117], [x, 111], [x + 3.6, 117]], FENCE[12]);
      }
    }, INK);
  }
  function draw(t) {
    if (!back) { back = bake(silo); front = bake(farm); }
    blit(back);
    dome(t);
    blit(front);
    const s = Math.round(Math.sin(t / 24 * TAU) * 1.5);
    for (const [x, y, k] of [[22, 147, 1], [52, 145, -1], [102, 146, 1], [38, 149, -1]]) tuft(x, y, s * k, GRASS);
    part(() => {
      for (const [x, y, p] of [[120, 108, 0], [138, 111, 2]]) line(x, y + 5, x + 3 + Math.round(Math.sin(t / 24 * TAU + p) * 2), y - 2, HAY[14], 2);
    }, C("#5c3406"));
    twinkleAt(t, 6, 66, 24);
    twinkleAt(t, 30, 100, 40);
  }
  function twinkleAt(t, at, x, y) {
    const v = (t - at + 48) % 48;
    if (v >= 8) return;
    const r = [2, 3, 5, 7, 7, 5, 3, 2][v];
    part(() => {
      rect(x - r, y, r * 2 + 1, 1, C("#ffffff"));
      rect(x, y - r, 1, r * 2 + 1, C("#ffffff"));
      rect(x - 1, y - 1, 3, 3, C("#fff6c0"));
    }, C("#7a86b0"));
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return bld_farm_silo_red_hi;
},
function(){
const bld_ice_cream_stand_hi = (() => {
  // アイス屋さんの屋台　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const INK = C("#2e1a30");
  const GLASS = ramp("23508c 2f6fb0 449ad2 6ec2ea a8e2fa e2f8ff");
  const LAMP = ramp("b8601c e8922a ffb83c ffd45c ffe990 fff8d0");
  const LEAF = ramp("1d4a2c 2a6b33 3d8c36 5cad3c 85cb48 b6e466");
  const GRASS = ramp("2c5e2e 3f7f34 5a9f3a 7dbd42 a6d652 cdec72");
  const STONE = ramp("5c5870 77748a 9593a4 b4b3be d0d0d6 ececec");
  const WOOD = ramp("4a2018 6b3220 8c4a26 ac652e c9843c e4a655 f6c878");
  // 屋根瓦：下端の丸い瓦を段ごとに半枚ずらす
  function shingle(r, x0, y0, rh, tw, skew, v0, v1, H) {
    return (x, y) => {
      const yy = y - y0, row = Math.floor(yy / rh), fy = (yy - row * rh + 0.5) / rh;
      const ux = x - x0 - skew * yy + (row & 1) * tw / 2, col = Math.floor(ux / tw), fx = (ux - col * tw + 0.5) / tw;
      const s = fx * 2 - 1, low = 1 - s * s * 0.3;
      let l = v0 + (v1 - v0) * clamp(yy / H, 0, 1) + (hash(col, row) - 0.5) * 0.14;
      if (fy > low) l -= 0.36;
      else if (fy > low - 2.2 / rh) l += 0.17;
      else if (fy < 2 / rh) l -= 0.18;
      if (fx < 1.4 / tw) l -= 0.2;
      else if (fx < 3 / tw) l += 0.1;
      return tone(r, l, x, y);
    };
  }
  // 石積み・レンガ
  function blocks(r, mortar, x0, y0, bw, bh, v0, v1, span) {
    return (x, y) => {
      const row = Math.floor((y - y0) / bh), ox = x - x0 + (row & 1) * (bw >> 1), col = Math.floor(ox / bw);
      const fx = ox - col * bw, fy = y - y0 - row * bh;
      if (fx < 1 || fy < 1) return mortar;
      let l = v0 + (v1 - v0) * clamp((x - x0) / span, 0, 1) + (hash(col, row) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12;
      if (fy < 2 || fx < 2) l += 0.15;
      else if (fy > bh - 2 || fx > bw - 2) l -= 0.13;
      return tone(r, l, x, y);
    };
  }
  // 板張り（vert=縦板）
  function boards(r, vert, o, pw, v0, v1, o2, span) {
    return (x, y) => {
      const a = (vert ? x : y) - o, b = vert ? y : x, k = Math.floor(a / pw), f = a - k * pw;
      let l = v0 + (v1 - v0) * clamp((b - o2) / span, 0, 1) + (hash(k, 7) - 0.5) * 0.14 + (noise(b * 0.11 + k * 9.3, f * 0.75) - 0.5) * 0.3;
      if (f < 1) l -= 0.42;
      else if (f < 2) l += 0.14;
      else if (f > pw - 2) l -= 0.08;
      const knot = hash(k, 31) * 40;
      if (Math.abs(f - pw * 0.55) < 1.6 && Math.abs(((b + knot) % 41) - 20) < 2) l -= 0.24;
      return tone(r, l, x, y);
    };
  }
  // 窓。glow は灯りの明るさの増減（null なら昼の空色）
  function pane(x, y, w, h, trim, glow) {
    const g = glow === null ? GLASS : LAMP;
    part(() => {
      rect(x, y, w, h, (i, j) => tone(trim, i - x < 2 || j - y < 2 ? 0.95 : i - x >= w - 2 || j - y >= h - 2 ? 0.42 : 0.72, i, j));
      const ix = x + 3, iy = y + 3, iw = w - 6, ih = h - 6;
      rect(ix, iy, iw, ih, (i, j) => {
        const u = (i - ix) / iw, v = (j - iy) / ih;
        let l = glow === null ? 0.72 - v * 0.5 - u * 0.12 : 0.74 - Math.hypot(u - 0.5, v - 0.62) * 0.62 + glow;
        const d = (i - ix) + (j - iy);
        if (glow === null && (Math.abs(d - iw * 0.55) < 1.6 || Math.abs(d - iw * 0.55 - 5) < 0.8)) l = 0.96;
        if (i === ix || j === iy) l -= 0.24;
        return tone(g, l, i, j);
      });
      const mx = x + (w >> 1) - 1, my = y + (h >> 1) - 1;
      rect(mx, iy, 2, ih, (i, j) => tone(trim, i === mx ? 0.85 : 0.5, i, j));
      rect(ix, my, iw, 2, (i, j) => tone(trim, j === my ? 0.85 : 0.5, i, j));
    }, INK);
  }
  // 葉の茂み
  function bush(cx, cy, rx, ry, r, seed) {
    part(() => {
      ell(cx, cy, rx * 0.82, ry * 0.8, r[3]);
      const n = Math.round(rx * ry / 9);
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + seed, q = Math.sqrt((i + 0.5) / n) * 0.86;
        const x = cx + Math.cos(a) * q * rx, y = cy + Math.sin(a) * q * ry, s = 2.6 + hash(i, seed) * 1.8;
        const light = 0.62 - (Math.cos(a) * q * 0.22 + Math.sin(a) * q * 0.4);
        ell(x, y, s, s * 0.85, (px, py) => tone(r, light + (px + py < x + y - 1 ? 0.2 : px + py > x + y + 2 ? -0.17 : 0), px, py));
      }
    }, C("#17331f"));
  }
  function flower(x, y, petal, heart) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      rect(x - 1, y - 3, 3, 7, petal);
      rect(x - 3, y - 1, 7, 3, petal);
      rect(x - 2, y - 2, 5, 5, petal);
      rect(x - 1, y - 1, 2, 2, heart);
      dot(x - 2, y - 2, C("#ffffff"));
    }, C("#6a1c3c"));
  }
  // 地面の台座（草の面と土の断面）
  function ground(cx, cy, rx, ry, top, soil) {
    part(() => {
      ell(cx, cy + 4, rx, ry, (x, y) => tone(soil, 0.55 - (x - cx) / rx * 0.22 + (hash(x >> 1, y >> 1) - 0.5) * 0.3, x, y));
      ell(cx, cy, rx, ry, (x, y) => tone(top, 0.66 - (x - cx) / rx * 0.18 - (y - cy) / ry * 0.12 + (noise(x * 0.35, y * 0.7) - 0.5) * 0.36, x, y));
    }, C("#24301f"));
  }
  // 草の束
  function tuft(x, y, sway, r) {
    part(() => {
      for (const [dx, h, lean] of [[-4, 6, -2], [-1, 10, 0], [2, 8, 2], [5, 5, 3]]) {
        poly([[x + dx - 1.5, y], [x + dx + lean + sway, y - h], [x + dx + 1.8, y]], (i, j) => tone(r, 0.88 - (j - y + h) / h * 0.45, i, j));
      }
    }, C("#1e3a22"));
  }
  // 立ちのぼる煙
  function smoke(t, x, y, rise, drift) {
    for (let k = 2; k >= 0; k--) {
      const u = ((t + k * 16) % 48) / 48, r = (3.4 + u * 5) * (u > 0.8 ? (1 - u) * 5 : 1) * Math.min(1, 0.5 + u * 3);
      if (r < 1.2) continue;
      const px = x + Math.sin(u * 5.2) * 4 + u * drift, py = y - u * rise;
      const S = ramp("a7a6c4 c3c3dc dedef0 f4f4fc ffffff");
      part(() => {
        ell(px, py, r, r * 0.9, ball(px, py, r + 0.6, r + 0.6, S));
        ell(px - r * 0.8, py + r * 0.35, r * 0.6, r * 0.55, ball(px - r * 0.8, py + r * 0.35, r * 0.7, r * 0.7, S));
      }, C("#56547a"));
    }
  }
  // 風になびく旗
  function flag(x, y, len, h, t, r, ph, dir = 1) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const q = i / len, a = q * 6 - t / 48 * TAU * 3 + ph;
        const dy = Math.sin(a) * 3.4 * q, hh = Math.round(h * (1 - q * 0.42));
        const l = 0.6 + Math.cos(a) * 0.3 * Math.min(1, q * 2.5);
        const top = Math.round(y + dy + (h - hh) / 2);
        for (let j = 0; j < hh; j++) put(x + i * dir, top + j, tone(r, l + (j < 2 ? 0.16 : j > hh - 3 ? -0.18 : 0), x + i, top + j));
      }
    }, C("#54102a"));
  }
  const PINK = ramp("8c1c50 b83068 e05088 f878a8 ff9ec2 ffc4da ffe2ee");
  const WHITE = ramp("9c8cac c4b4cc e6dae8 f8f0f8 ffffff");
  const MINT = ramp("1c7060 2ea082 54c8a0 8ce6c0 c8fae0");
  const CHOCO = ramp("3a1810 5a2a18 7c3e22 a05a32 c47e4c");
  const VANILLA = ramp("b87820 e0a838 f8d060 ffe898 fff8d0");
  const CONE = ramp("6e3a0c 985614 c27a1e e4a032 f8c456 ffe08c");
  const STEEL = ramp("30324e 525676 7c84a2 acb4ca dce2ee ffffff");
  let cart = null;
  function body() {
    ground(82, 142, 68, 6, ramp("7c7896 9a96b0 b8b4c8 d2d0dc e8e6ee"), ramp("4a4460 605a78 787290"));
    // 支柱
    for (const x of [30, 133]) part(() => rect(x, 76, 5, 32, tube(x, x + 5, STEEL)), INK);
    // 屋台の胴
    part(() => {
      rect(24, 110, 116, 29, (x, y) => tone(PINK, 0.76 - (y - 110) / 80 - (x - 24) / 420, x, y));
      for (let x = 28; x < 140; x += 14) rect(x, 114, 7, 22, (i, j) => tone(WHITE, 0.94 - (j - 114) / 60 - (i - 24) / 500, i, j));
      rect(24, 135, 116, 4, PINK[4]);
    }, INK);
    // 天板
    part(() => {
      rect(18, 104, 128, 7, boards(CONE, false, 104, 7, 0.88, 0.52, 18, 128));
      rect(18, 104, 128, 2, CONE[14]);
    }, INK);
    // 中央の看板
    part(() => ell(82, 124, 15, 12, ball(82, 124, 20, 17, VANILLA)), INK);
    part(() => {
      poly([[77, 124], [87, 124], [82, 134]], face(77, 124, 87, 134, CONE, 0.9, 0.35));
      ell(82, 122, 6, 4.4, ball(82, 122, 7, 5.5, PINK));
      ell(82, 118, 4, 3.4, ball(82, 118, 5, 4.5, WHITE));
      ell(83, 115, 2.2, 2.2, PINK[9]);
    }, INK);
    // アイスの容器と盛り
    const scoops = [[43, PINK], [62, MINT], [102, CHOCO], [121, VANILLA]];
    for (const [x, r] of scoops) {
      part(() => {
        ell(x, 97, 8, 7.4, ball(x, 97, 9, 8.4, r, 0.24));
        for (let k = -2; k <= 2; k++) ell(x + k * 3.4, 101, 2.4, 2, ball(x + k * 3.4, 101, 3, 2.6, r));
        for (let k = 0; k < 6; k++) dot(x - 5 + hash(k, x) * 10, 92 + hash(x, k) * 7, k % 2 ? r[1] : r[r.length - 1]);
      }, INK);
      part(() => {
        poly([[x - 9, 100], [x + 9, 100], [x + 7, 105], [x - 7, 105]], tube(x - 9, x + 9, STEEL));
        rect(x - 9, 100, 18, 1, STEEL[15]);
      }, INK);
    }
    // 中央のコーン立て
    part(() => rect(76, 98, 12, 7, tube(76, 88, STEEL)), INK);
    for (const [x, y] of [[79, 88], [85, 90]]) {
      part(() => {
        poly([[x - 4, y], [x + 4, y], [x, y + 13]], (i, j) => tone(CONE, ((i + j) % 4 === 0 || (i - j + 200) % 4 === 0 ? 0.3 : 0.72) - (i - x) / 14, i, j));
        rect(x - 4, y - 1, 9, 2, CONE[14]);
      }, INK);
    }
  }
  function wheel(x, t) {
    part(() => {
      ell(x, 138, 12.5, 12.5, ball(x, 138, 14, 14, ramp("14101c 262034 3c344e 5a5070 7c7290")));
    }, INK);
    part(() => {
      ell(x, 138, 8, 8, ball(x, 138, 9.5, 9.5, STEEL));
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 + t / 48 * TAU / 3;
        line(x - 0.5, 137.5, x - 0.5 + Math.cos(a) * 6.6, 137.5 + Math.sin(a) * 6.6, STEEL[4]);
      }
      ell(x, 138, 2.8, 2.8, ball(x, 138, 3.2, 3.2, PINK));
    }, INK);
  }
  function awning(t) {
    const N0 = 10;
    part(() => {
      poly([[32, 60], [132, 60], [151, 80], [13, 80]], (x, y) => {
        const q = (y - 60) / 20, l = 32 - 19 * q, r = 132 + 19 * q, k = Math.floor((x + 0.5 - l) / (r - l) * N0);
        const pos = ((x + 0.5 - l) / (r - l) * N0) % 1;
        return tone(k & 1 ? WHITE : PINK, 0.84 - q * 0.24 - (x - 30) / 420 - (pos > 0.85 ? 0.16 : pos < 0.14 ? -0.1 : 0), x, y);
      });
    }, C("#5a1438"));
    // はためくフリル
    for (let k = 0; k < N0; k++) {
      const dy = Math.round(Math.sin(t / 24 * TAU - k * 0.8) * 1.8), x0 = 13 + k * 13.8, r = k & 1 ? WHITE : PINK;
      part(() => {
        const shade = (x, y) => tone(r, 0.66 - (y - 80) / 34 - (x - x0) / 60, x, y);
        rect(x0, 80, 14, 5 + dy, shade);
        ell(x0 + 7, 85 + dy, 7, 5.5, shade);
      }, C("#5a1438"));
    }
    part(() => {
      rect(30, 55, 104, 6, tube(30, 134, PINK));
      rect(30, 55, 104, 2, PINK[15]);
    }, C("#5a1438"));
  }
  // ソフトクリームの立て看板
  function sign(t) {
    const sw = Math.sin(t / 48 * TAU) * 3.2;
    part(() => {
      poly([[68, 40], [96, 40], [82 + sw * 0.15, 61]], (x, y) => {
        const u = (x + y * 0.8) % 7, v = (x - y * 0.8 + 400) % 7;
        let l = 0.74 - (x - 82) / 34;
        if (u < 1.4 || v < 1.4) l -= 0.34;
        else if (u < 2.8 || v < 2.8) l += 0.14;
        return tone(CONE, l, x, y);
      });
      rect(66, 38, 32, 4, tube(66, 98, CONE));
    }, INK);
    const tiers = [[34, 20, 7, 0.25], [27, 16, 6.4, 0.55], [20, 11.5, 5.6, 0.8], [14.5, 7, 4.4, 1]];
    tiers.forEach(([y, rx, ry, lean], i) => {
      const x = 82 + sw * lean;
      part(() => {
        ell(x, y, rx, ry, (px, py) => {
          const u = (px + 0.5 - x) / rx, v = (py + 0.5 - y) / ry;
          const swirl = ((u * 1.5 - v * 1.1 + i * 0.37) % 1 + 1) % 1;
          let l = 0.7 - u * 0.24 - v * 0.24 + (swirl < 0.16 ? -0.22 : swirl > 0.78 ? 0.14 : 0);
          return tone(i % 2 ? PINK : WHITE, i % 2 ? l + 0.14 : l, px, py);
        });
      }, C("#7c2c5c"));
    });
    part(() => {
      const x = 82 + sw * 1.2;
      poly([[x - 4, 13], [x + 1, 9], [x + 6, 7], [x + 3, 13]], face(x - 4, 7, x + 5, 13, WHITE, 1, 0.6));
    }, C("#7c2c5c"));
    for (const [dx, dy, c] of [[-10, 31, "#ffd23a"], [5, 25, "#54c8a0"], [-3, 19, "#5cb4ec"], [11, 34, "#ff5c74"], [-1, 34, "#8e6ae0"]]) {
      rect(82 + sw * 0.5 + dx, dy, 3, 2, C(c));
    }
  }
  function draw(t) {
    if (!cart) cart = bake(body);
    blit(cart);
    wheel(44, t);
    wheel(122, t);
    sign(t);
    awning(t);
    const E = C("#c0508c"), c = C("#ffffff");
    for (const [at, x, y] of [[0, 46, 34], [16, 122, 26], [32, 116, 46]]) {
      const v = (t - at + 48) % 48;
      if (v >= 10) continue;
      const r = [2, 3, 4, 6, 7, 7, 6, 4, 3, 2][v];
      part(() => {
        rect(x - r, y, r * 2 + 1, 1, c);
        rect(x, y - r, 1, r * 2 + 1, c);
        rect(x - 1, y - 1, 3, 3, C("#fff3a0"));
      }, E);
    }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return bld_ice_cream_stand_hi;
},
function(){
const bld_japanese_house_hi = (() => {
  // 瓦屋根の和風民家　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const INK = C("#2e1a30");
  const GLASS = ramp("23508c 2f6fb0 449ad2 6ec2ea a8e2fa e2f8ff");
  const LAMP = ramp("b8601c e8922a ffb83c ffd45c ffe990 fff8d0");
  const LEAF = ramp("1d4a2c 2a6b33 3d8c36 5cad3c 85cb48 b6e466");
  const GRASS = ramp("2c5e2e 3f7f34 5a9f3a 7dbd42 a6d652 cdec72");
  const STONE = ramp("5c5870 77748a 9593a4 b4b3be d0d0d6 ececec");
  const WOOD = ramp("4a2018 6b3220 8c4a26 ac652e c9843c e4a655 f6c878");
  // 屋根瓦：下端の丸い瓦を段ごとに半枚ずらす
  function shingle(r, x0, y0, rh, tw, skew, v0, v1, H) {
    return (x, y) => {
      const yy = y - y0, row = Math.floor(yy / rh), fy = (yy - row * rh + 0.5) / rh;
      const ux = x - x0 - skew * yy + (row & 1) * tw / 2, col = Math.floor(ux / tw), fx = (ux - col * tw + 0.5) / tw;
      const s = fx * 2 - 1, low = 1 - s * s * 0.3;
      let l = v0 + (v1 - v0) * clamp(yy / H, 0, 1) + (hash(col, row) - 0.5) * 0.14;
      if (fy > low) l -= 0.36;
      else if (fy > low - 2.2 / rh) l += 0.17;
      else if (fy < 2 / rh) l -= 0.18;
      if (fx < 1.4 / tw) l -= 0.2;
      else if (fx < 3 / tw) l += 0.1;
      return tone(r, l, x, y);
    };
  }
  // 石積み・レンガ
  function blocks(r, mortar, x0, y0, bw, bh, v0, v1, span) {
    return (x, y) => {
      const row = Math.floor((y - y0) / bh), ox = x - x0 + (row & 1) * (bw >> 1), col = Math.floor(ox / bw);
      const fx = ox - col * bw, fy = y - y0 - row * bh;
      if (fx < 1 || fy < 1) return mortar;
      let l = v0 + (v1 - v0) * clamp((x - x0) / span, 0, 1) + (hash(col, row) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12;
      if (fy < 2 || fx < 2) l += 0.15;
      else if (fy > bh - 2 || fx > bw - 2) l -= 0.13;
      return tone(r, l, x, y);
    };
  }
  // 板張り（vert=縦板）
  function boards(r, vert, o, pw, v0, v1, o2, span) {
    return (x, y) => {
      const a = (vert ? x : y) - o, b = vert ? y : x, k = Math.floor(a / pw), f = a - k * pw;
      let l = v0 + (v1 - v0) * clamp((b - o2) / span, 0, 1) + (hash(k, 7) - 0.5) * 0.14 + (noise(b * 0.11 + k * 9.3, f * 0.75) - 0.5) * 0.3;
      if (f < 1) l -= 0.42;
      else if (f < 2) l += 0.14;
      else if (f > pw - 2) l -= 0.08;
      const knot = hash(k, 31) * 40;
      if (Math.abs(f - pw * 0.55) < 1.6 && Math.abs(((b + knot) % 41) - 20) < 2) l -= 0.24;
      return tone(r, l, x, y);
    };
  }
  // 窓。glow は灯りの明るさの増減（null なら昼の空色）
  function pane(x, y, w, h, trim, glow) {
    const g = glow === null ? GLASS : LAMP;
    part(() => {
      rect(x, y, w, h, (i, j) => tone(trim, i - x < 2 || j - y < 2 ? 0.95 : i - x >= w - 2 || j - y >= h - 2 ? 0.42 : 0.72, i, j));
      const ix = x + 3, iy = y + 3, iw = w - 6, ih = h - 6;
      rect(ix, iy, iw, ih, (i, j) => {
        const u = (i - ix) / iw, v = (j - iy) / ih;
        let l = glow === null ? 0.72 - v * 0.5 - u * 0.12 : 0.74 - Math.hypot(u - 0.5, v - 0.62) * 0.62 + glow;
        const d = (i - ix) + (j - iy);
        if (glow === null && (Math.abs(d - iw * 0.55) < 1.6 || Math.abs(d - iw * 0.55 - 5) < 0.8)) l = 0.96;
        if (i === ix || j === iy) l -= 0.24;
        return tone(g, l, i, j);
      });
      const mx = x + (w >> 1) - 1, my = y + (h >> 1) - 1;
      rect(mx, iy, 2, ih, (i, j) => tone(trim, i === mx ? 0.85 : 0.5, i, j));
      rect(ix, my, iw, 2, (i, j) => tone(trim, j === my ? 0.85 : 0.5, i, j));
    }, INK);
  }
  // 葉の茂み
  function bush(cx, cy, rx, ry, r, seed) {
    part(() => {
      ell(cx, cy, rx * 0.82, ry * 0.8, r[3]);
      const n = Math.round(rx * ry / 9);
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + seed, q = Math.sqrt((i + 0.5) / n) * 0.86;
        const x = cx + Math.cos(a) * q * rx, y = cy + Math.sin(a) * q * ry, s = 2.6 + hash(i, seed) * 1.8;
        const light = 0.62 - (Math.cos(a) * q * 0.22 + Math.sin(a) * q * 0.4);
        ell(x, y, s, s * 0.85, (px, py) => tone(r, light + (px + py < x + y - 1 ? 0.2 : px + py > x + y + 2 ? -0.17 : 0), px, py));
      }
    }, C("#17331f"));
  }
  function flower(x, y, petal, heart) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      rect(x - 1, y - 3, 3, 7, petal);
      rect(x - 3, y - 1, 7, 3, petal);
      rect(x - 2, y - 2, 5, 5, petal);
      rect(x - 1, y - 1, 2, 2, heart);
      dot(x - 2, y - 2, C("#ffffff"));
    }, C("#6a1c3c"));
  }
  // 地面の台座（草の面と土の断面）
  function ground(cx, cy, rx, ry, top, soil) {
    part(() => {
      ell(cx, cy + 4, rx, ry, (x, y) => tone(soil, 0.55 - (x - cx) / rx * 0.22 + (hash(x >> 1, y >> 1) - 0.5) * 0.3, x, y));
      ell(cx, cy, rx, ry, (x, y) => tone(top, 0.66 - (x - cx) / rx * 0.18 - (y - cy) / ry * 0.12 + (noise(x * 0.35, y * 0.7) - 0.5) * 0.36, x, y));
    }, C("#24301f"));
  }
  // 草の束
  function tuft(x, y, sway, r) {
    part(() => {
      for (const [dx, h, lean] of [[-4, 6, -2], [-1, 10, 0], [2, 8, 2], [5, 5, 3]]) {
        poly([[x + dx - 1.5, y], [x + dx + lean + sway, y - h], [x + dx + 1.8, y]], (i, j) => tone(r, 0.88 - (j - y + h) / h * 0.45, i, j));
      }
    }, C("#1e3a22"));
  }
  // 立ちのぼる煙
  function smoke(t, x, y, rise, drift) {
    for (let k = 2; k >= 0; k--) {
      const u = ((t + k * 16) % 48) / 48, r = (3.4 + u * 5) * (u > 0.8 ? (1 - u) * 5 : 1) * Math.min(1, 0.5 + u * 3);
      if (r < 1.2) continue;
      const px = x + Math.sin(u * 5.2) * 4 + u * drift, py = y - u * rise;
      const S = ramp("a7a6c4 c3c3dc dedef0 f4f4fc ffffff");
      part(() => {
        ell(px, py, r, r * 0.9, ball(px, py, r + 0.6, r + 0.6, S));
        ell(px - r * 0.8, py + r * 0.35, r * 0.6, r * 0.55, ball(px - r * 0.8, py + r * 0.35, r * 0.7, r * 0.7, S));
      }, C("#56547a"));
    }
  }
  // 風になびく旗
  function flag(x, y, len, h, t, r, ph, dir = 1) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const q = i / len, a = q * 6 - t / 48 * TAU * 3 + ph;
        const dy = Math.sin(a) * 3.4 * q, hh = Math.round(h * (1 - q * 0.42));
        const l = 0.6 + Math.cos(a) * 0.3 * Math.min(1, q * 2.5);
        const top = Math.round(y + dy + (h - hh) / 2);
        for (let j = 0; j < hh; j++) put(x + i * dir, top + j, tone(r, l + (j < 2 ? 0.16 : j > hh - 3 ? -0.18 : 0), x + i, top + j));
      }
    }, C("#54102a"));
  }
  const KAWARA = ramp("1a1c30 282c44 3a405c 535a78 747c98 9ca6be ccd4e4");
  const PLASTER = ramp("a49ca8 c6bec0 e0d8d0 f2ece0 fffaf0 ffffff");
  const DARK = ramp("1e0e10 351a14 50281a 6c3a22 8a502e a86c40");
  const SHOJI = ramp("c0782c e8a448 ffc860 ffe08c fff0b8 fffbe4");
  let back = null, front = null;
  function house() {
    ground(82, 142, 70, 9, ramp("6c687c 8a8698 a8a4b0 c4c0c6 dcd8da"), ramp("3c2c28 5c4438 7c6048"));
    // 漆喰の壁
    part(() => {
      rect(24, 78, 116, 52, face(40, 78, 120, 130, PLASTER, 0.86, 0.58, 0.1));
      rect(24, 78, 116, 9, (x, y) => tone(PLASTER, 0.2 + (y - 78) * 0.045, x, y));
    }, INK);
    // 柱と梁
    part(() => {
      for (const x of [24, 58, 102, 135]) rect(x, 80, 6, 50, boards(DARK, true, x, 6, 0.86, 0.56, 80, 50));
      rect(24, 86, 116, 5, boards(DARK, false, 86, 5, 0.75, 0.45, 24, 116));
      rect(30, 121, 28, 4, DARK[8]);
      rect(108, 121, 27, 4, DARK[8]);
      for (let x = 32; x < 56; x += 6) rect(x, 125, 2, 5, DARK[5]);
      for (let x = 110; x < 134; x += 6) rect(x, 125, 2, 5, DARK[5]);
    }, INK);
    // 縁側
    part(() => {
      rect(16, 130, 130, 7, boards(WOOD, true, 16, 13, 0.92, 0.7, 130, 7));
      rect(16, 130, 130, 2, WOOD[15]);
      rect(16, 137, 130, 4, boards(WOOD, false, 137, 4, 0.48, 0.3, 16, 130));
    }, INK);
    for (const x of [20, 56, 104, 138]) part(() => rect(x, 141, 5, 7, tube(x, x + 5, DARK)), INK);
    // 沓脱石
    part(() => ell(82, 146, 18, 4.6, ball(82, 145, 22, 7, STONE, 0.25)), INK);
  }
  function roof() {
    const tiles = (x, y) => {
      const q = (y - 40) / 40, spread = 1 + q * 0.3;
      const u = (x + 0.5 - 82) / spread, col = Math.floor((u + 400) / 8), fx = (u + 400) / 8 - col;
      const barrel = Math.sin(fx * Math.PI);
      let l = 0.12 + barrel * 0.5 - (fx - 0.5) * 0.3 - (x - 82) / 380 - q * 0.06;
      const row = (y - 40 + Math.round((1 - barrel) * 2)) % 8;
      if (row === 0) l -= 0.18;
      else if (row === 1) l += 0.16;
      if (fx < 0.14) l -= 0.1;
      return tone(KAWARA, l, x, y);
    };
    part(() => poly([[40, 42], [124, 42], [137, 63], [145, 74], [154, 74], [151, 82], [13, 82], [10, 74], [19, 74], [27, 63]], tiles), INK);
    // 軒先の丸瓦と垂木
    part(() => rect(14, 82, 136, 4, boards(DARK, true, 14, 6, 0.72, 0.5, 82, 4)), INK);
    for (let x = 16; x <= 148; x += 11) {
      part(() => {
        ell(x + 0.5, 80.5, 4.4, 4.4, ball(x + 0.5, 80.5, 5, 5, KAWARA));
        ell(x + 0.5, 80.5, 1.6, 1.6, KAWARA[12]);
      }, INK);
    }
    // 降り棟
    part(() => {
      for (const s of [-1, 1]) {
        rod(82 + s * 41, 42, 82 + s * 55, 63, 3.6, KAWARA);
        rod(82 + s * 55, 63, 82 + s * 68, 74, 3.6, KAWARA, 3);
      }
    }, INK);
    // 大棟と鬼瓦
    part(() => {
      rect(38, 35, 88, 9, (x, y) => tone(KAWARA, (y < 37 ? 0.86 : y < 40 ? 0.52 : y === 40 ? 0.12 : 0.4) - (x - 38) / 400, x, y));
      for (let x = 44; x < 122; x += 9) ell(x, 39.5, 1.8, 1.8, KAWARA[15]);
    }, INK);
    for (const [x, s] of [[37, -1], [127, 1]]) {
      part(() => {
        poly([[x - 6, 46], [x - 7, 36], [x + s * 6, 28], [x + 2 * s, 36], [x + 6, 37], [x + 6, 46]], face(x - 7, 28, x + 6, 46, KAWARA, 0.85, 0.3));
        ell(x, 40, 3, 3, ball(x, 40, 3.6, 3.6, KAWARA));
      }, INK);
    }
  }
  function garden() {
    // 植木鉢
    part(() => {
      poly([[17, 137], [39, 137], [36, 150], [20, 150]], tube(17, 39, ramp("16345c 234e84 3470ac 5094cc 80bce4")));
      rect(15, 135, 26, 4, tube(15, 41, ramp("234e84 3470ac 5094cc 80bce4 c0e4f8")));
    }, INK);
    part(() => {
      rod(28, 135, 25, 124, 2.4, DARK, 1.8);
      rod(26, 128, 33, 120, 1.6, DARK, 1.2);
    }, INK);
    bush(22, 120, 10, 7, LEAF, 2);
    bush(34, 115, 9, 6, LEAF, 5);
    bush(27, 109, 8, 5, LEAF, 9);
    // 石灯籠
    part(() => {
      rect(135, 144, 18, 5, tube(135, 153, STONE, 0.25));
      rect(140, 132, 8, 12, tube(140, 148, STONE, 0.25));
      rect(136, 129, 16, 4, tube(136, 152, STONE, 0.25));
      rect(138, 118, 12, 11, tube(138, 150, STONE, 0.25));
      poly([[133, 119], [144, 110], [155, 119]], face(133, 110, 155, 119, STONE, 0.9, 0.35, 0.2));
      ell(144, 110, 2.6, 2.6, ball(144, 110, 3, 3, STONE));
    }, INK);
  }
  // 障子と格子
  function screen(x, y, w, h, glow, pitch) {
    part(() => {
      rect(x - 2, y - 2, w + 4, h + 4, DARK[7]);
      rect(x, y, w, h, (i, j) => tone(SHOJI, 0.8 - Math.hypot((i - x) / w - 0.5, (j - y) / h - 0.6) * 0.55 + glow, i, j));
    }, INK);
    for (let i = x + pitch; i < x + w - 1; i += pitch) rect(i, y, 1, h, DARK[9]);
    for (let j = y + pitch + 2; j < y + h - 1; j += pitch + 2) rect(x, j, w, 1, DARK[9]);
  }
  function draw(t) {
    if (!back) { back = bake(house); front = bake(() => { roof(); garden(); }); }
    blit(back);
    const g = Math.sin(t / 48 * TAU * 3) * 0.05 + Math.sin(t / 48 * TAU) * 0.08;
    screen(36, 96, 17, 21, g, 6);
    screen(113, 96, 17, 21, -g * 0.7, 6);
    screen(66, 93, 15, 36, g * 0.6, 5);
    screen(83, 93, 15, 36, g * 0.6, 5);
    rect(81, 91, 2, 39, DARK[4]);
    rect(66, 119, 15, 10, boards(WOOD, true, 66, 5, 0.66, 0.44, 119, 10));
    rect(83, 119, 15, 10, boards(WOOD, true, 83, 5, 0.6, 0.4, 119, 10));
    rect(78, 110, 2, 4, INK);
    rect(84, 110, 2, 4, INK);
    blit(front);
    // 風鈴
    const a = Math.sin(t / 24 * TAU) * 0.24;
    const bx = 124 + Math.sin(a) * 12, by = 86 + Math.cos(a) * 11;
    part(() => line(124, 86, bx, by - 5, DARK[12]), INK);
    part(() => {
      const B = ramp("2468a8 3c90cc 64b8e8 9cdcf8 d8f6ff");
      ell(bx, by, 6.6, 6.6, ball(bx, by, 7.4, 7.4, B));
      rect(bx - 6, by + 3, 13, 3, B[9]);
      rect(bx - 3, by + 1, 3, 2, C("#e83c50"));
      rect(bx + 2, by + 2, 2, 2, C("#e83c50"));
      rect(bx - 3, by - 4, 2, 3, C("#ffffff"));
    }, C("#143c6c"));
    const a2 = Math.sin(t / 24 * TAU - 0.9) * 0.5;
    const px = bx + Math.sin(a2) * 12, py = by + 6 + Math.cos(a2) * 8;
    part(() => line(bx, by + 5, px, py, DARK[12]), INK);
    part(() => {
      for (let j = 0; j < 17; j++) {
        const wave = Math.round(Math.sin(t / 12 * TAU - j * 0.35) * j / 12 + a2 * j * 0.35);
        rect(px - 3 + wave, py + j, 7, 1, (x, y) => tone(ramp("d8a0b8 f4d4d8 fff4ea ffffff"), j < 2 ? 0.2 : x - px - wave < 0 ? 1 : 0.7, x, y));
        if (j > 4 && j < 13) put(Math.round(px + wave), Math.round(py + j), C("#d8304a"));
      }
    }, C("#5c1c3c"));
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return bld_japanese_house_hi;
},
function(){
const bld_apartment_small_hi = (() => {
  // 小さなアパート　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const INK = C("#2e1a30");
  const GLASS = ramp("23508c 2f6fb0 449ad2 6ec2ea a8e2fa e2f8ff");
  const LAMP = ramp("b8601c e8922a ffb83c ffd45c ffe990 fff8d0");
  const LEAF = ramp("1d4a2c 2a6b33 3d8c36 5cad3c 85cb48 b6e466");
  const GRASS = ramp("2c5e2e 3f7f34 5a9f3a 7dbd42 a6d652 cdec72");
  const STONE = ramp("5c5870 77748a 9593a4 b4b3be d0d0d6 ececec");
  const WOOD = ramp("4a2018 6b3220 8c4a26 ac652e c9843c e4a655 f6c878");
  // 屋根瓦：下端の丸い瓦を段ごとに半枚ずらす
  function shingle(r, x0, y0, rh, tw, skew, v0, v1, H) {
    return (x, y) => {
      const yy = y - y0, row = Math.floor(yy / rh), fy = (yy - row * rh + 0.5) / rh;
      const ux = x - x0 - skew * yy + (row & 1) * tw / 2, col = Math.floor(ux / tw), fx = (ux - col * tw + 0.5) / tw;
      const s = fx * 2 - 1, low = 1 - s * s * 0.3;
      let l = v0 + (v1 - v0) * clamp(yy / H, 0, 1) + (hash(col, row) - 0.5) * 0.14;
      if (fy > low) l -= 0.36;
      else if (fy > low - 2.2 / rh) l += 0.17;
      else if (fy < 2 / rh) l -= 0.18;
      if (fx < 1.4 / tw) l -= 0.2;
      else if (fx < 3 / tw) l += 0.1;
      return tone(r, l, x, y);
    };
  }
  // 石積み・レンガ
  function blocks(r, mortar, x0, y0, bw, bh, v0, v1, span) {
    return (x, y) => {
      const row = Math.floor((y - y0) / bh), ox = x - x0 + (row & 1) * (bw >> 1), col = Math.floor(ox / bw);
      const fx = ox - col * bw, fy = y - y0 - row * bh;
      if (fx < 1 || fy < 1) return mortar;
      let l = v0 + (v1 - v0) * clamp((x - x0) / span, 0, 1) + (hash(col, row) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12;
      if (fy < 2 || fx < 2) l += 0.15;
      else if (fy > bh - 2 || fx > bw - 2) l -= 0.13;
      return tone(r, l, x, y);
    };
  }
  // 板張り（vert=縦板）
  function boards(r, vert, o, pw, v0, v1, o2, span) {
    return (x, y) => {
      const a = (vert ? x : y) - o, b = vert ? y : x, k = Math.floor(a / pw), f = a - k * pw;
      let l = v0 + (v1 - v0) * clamp((b - o2) / span, 0, 1) + (hash(k, 7) - 0.5) * 0.14 + (noise(b * 0.11 + k * 9.3, f * 0.75) - 0.5) * 0.3;
      if (f < 1) l -= 0.42;
      else if (f < 2) l += 0.14;
      else if (f > pw - 2) l -= 0.08;
      const knot = hash(k, 31) * 40;
      if (Math.abs(f - pw * 0.55) < 1.6 && Math.abs(((b + knot) % 41) - 20) < 2) l -= 0.24;
      return tone(r, l, x, y);
    };
  }
  // 窓。glow は灯りの明るさの増減（null なら昼の空色）
  function pane(x, y, w, h, trim, glow) {
    const g = glow === null ? GLASS : LAMP;
    part(() => {
      rect(x, y, w, h, (i, j) => tone(trim, i - x < 2 || j - y < 2 ? 0.95 : i - x >= w - 2 || j - y >= h - 2 ? 0.42 : 0.72, i, j));
      const ix = x + 3, iy = y + 3, iw = w - 6, ih = h - 6;
      rect(ix, iy, iw, ih, (i, j) => {
        const u = (i - ix) / iw, v = (j - iy) / ih;
        let l = glow === null ? 0.72 - v * 0.5 - u * 0.12 : 0.74 - Math.hypot(u - 0.5, v - 0.62) * 0.62 + glow;
        const d = (i - ix) + (j - iy);
        if (glow === null && (Math.abs(d - iw * 0.55) < 1.6 || Math.abs(d - iw * 0.55 - 5) < 0.8)) l = 0.96;
        if (i === ix || j === iy) l -= 0.24;
        return tone(g, l, i, j);
      });
      const mx = x + (w >> 1) - 1, my = y + (h >> 1) - 1;
      rect(mx, iy, 2, ih, (i, j) => tone(trim, i === mx ? 0.85 : 0.5, i, j));
      rect(ix, my, iw, 2, (i, j) => tone(trim, j === my ? 0.85 : 0.5, i, j));
    }, INK);
  }
  // 葉の茂み
  function bush(cx, cy, rx, ry, r, seed) {
    part(() => {
      ell(cx, cy, rx * 0.82, ry * 0.8, r[3]);
      const n = Math.round(rx * ry / 9);
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + seed, q = Math.sqrt((i + 0.5) / n) * 0.86;
        const x = cx + Math.cos(a) * q * rx, y = cy + Math.sin(a) * q * ry, s = 2.6 + hash(i, seed) * 1.8;
        const light = 0.62 - (Math.cos(a) * q * 0.22 + Math.sin(a) * q * 0.4);
        ell(x, y, s, s * 0.85, (px, py) => tone(r, light + (px + py < x + y - 1 ? 0.2 : px + py > x + y + 2 ? -0.17 : 0), px, py));
      }
    }, C("#17331f"));
  }
  function flower(x, y, petal, heart) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      rect(x - 1, y - 3, 3, 7, petal);
      rect(x - 3, y - 1, 7, 3, petal);
      rect(x - 2, y - 2, 5, 5, petal);
      rect(x - 1, y - 1, 2, 2, heart);
      dot(x - 2, y - 2, C("#ffffff"));
    }, C("#6a1c3c"));
  }
  // 地面の台座（草の面と土の断面）
  function ground(cx, cy, rx, ry, top, soil) {
    part(() => {
      ell(cx, cy + 4, rx, ry, (x, y) => tone(soil, 0.55 - (x - cx) / rx * 0.22 + (hash(x >> 1, y >> 1) - 0.5) * 0.3, x, y));
      ell(cx, cy, rx, ry, (x, y) => tone(top, 0.66 - (x - cx) / rx * 0.18 - (y - cy) / ry * 0.12 + (noise(x * 0.35, y * 0.7) - 0.5) * 0.36, x, y));
    }, C("#24301f"));
  }
  // 草の束
  function tuft(x, y, sway, r) {
    part(() => {
      for (const [dx, h, lean] of [[-4, 6, -2], [-1, 10, 0], [2, 8, 2], [5, 5, 3]]) {
        poly([[x + dx - 1.5, y], [x + dx + lean + sway, y - h], [x + dx + 1.8, y]], (i, j) => tone(r, 0.88 - (j - y + h) / h * 0.45, i, j));
      }
    }, C("#1e3a22"));
  }
  // 立ちのぼる煙
  function smoke(t, x, y, rise, drift) {
    for (let k = 2; k >= 0; k--) {
      const u = ((t + k * 16) % 48) / 48, r = (3.4 + u * 5) * (u > 0.8 ? (1 - u) * 5 : 1) * Math.min(1, 0.5 + u * 3);
      if (r < 1.2) continue;
      const px = x + Math.sin(u * 5.2) * 4 + u * drift, py = y - u * rise;
      const S = ramp("a7a6c4 c3c3dc dedef0 f4f4fc ffffff");
      part(() => {
        ell(px, py, r, r * 0.9, ball(px, py, r + 0.6, r + 0.6, S));
        ell(px - r * 0.8, py + r * 0.35, r * 0.6, r * 0.55, ball(px - r * 0.8, py + r * 0.35, r * 0.7, r * 0.7, S));
      }, C("#56547a"));
    }
  }
  // 風になびく旗
  function flag(x, y, len, h, t, r, ph, dir = 1) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const q = i / len, a = q * 6 - t / 48 * TAU * 3 + ph;
        const dy = Math.sin(a) * 3.4 * q, hh = Math.round(h * (1 - q * 0.42));
        const l = 0.6 + Math.cos(a) * 0.3 * Math.min(1, q * 2.5);
        const top = Math.round(y + dy + (h - hh) / 2);
        for (let j = 0; j < hh; j++) put(x + i * dir, top + j, tone(r, l + (j < 2 ? 0.16 : j > hh - 3 ? -0.18 : 0), x + i, top + j));
      }
    }, C("#54102a"));
  }
  const BEIGE = ramp("8c6c68 b0907c ceb08c e6cca0 f6e2b8 fff2d4");
  const BLUE = ramp("142c66 1c438c 285fb0 3a84d0 5caeea 98d4f8");
  const IRON = ramp("262840 40445e 606884 8a94ac bac4d6 eaf0fa");
  const ROOF = ramp("4a221e 6c3428 904a34 b46844 d28a5c");
  let back = null, front = null;
  function block() {
    ground(82, 143, 70, 8, ramp("6a6880 88869a a6a4b4 c2c0cc dcdae0"), ramp("3c3450 524a64 6a627c"));
    // 建物本体
    part(() => {
      rect(20, 40, 100, 102, face(30, 40, 110, 142, BEIGE, 0.84, 0.56, 0.08));
      for (let y = 46; y < 140; y += 6) rect(20, y, 100, 1, (x, j) => tone(BEIGE, 0.5 - (x - 20) / 500, x, j));
      rect(20, 40, 100, 6, (x, y) => tone(BEIGE, 0.14 + (y - 40) * 0.05, x, y));
      rect(20, 40, 4, 102, BEIGE[14]);
      rect(116, 40, 4, 102, BEIGE[5]);
      rect(20, 136, 100, 6, blocks(STONE, C("#46405c"), 20, 136, 11, 6, 0.6, 0.35, 100));
    }, INK);
    // 屋上の縁
    part(() => {
      rect(15, 31, 110, 10, (x, y) => tone(ROOF, (y < 34 ? 0.94 : y === 34 ? 0.2 : 0.62) - (x - 15) / 360, x, y));
      for (let x = 22; x < 122; x += 12) rect(x, 36, 1, 5, ROOF[3]);
    }, INK);
    // 貯水タンクとアンテナ
    part(() => {
      for (const x of [30, 50]) rect(x, 24, 3, 7, IRON[5]);
      rect(26, 13, 31, 13, tube(26, 57, IRON));
      ell(41.5, 13, 15.5, 3.4, (x, y) => tone(IRON, 0.92 - (x - 26) / 60, x, y));
      rect(26, 19, 31, 2, IRON[4]);
    }, INK);
    part(() => {
      rect(96, 10, 2, 21, IRON[10]);
      for (const [y, w] of [[12, 9], [17, 7], [22, 5]]) rect(97 - w, y, w * 2, 2, IRON[11]);
    }, INK);
    // 二階の通路
    part(() => {
      rect(16, 91, 108, 7, (x, y) => tone(STONE, (y < 93 ? 0.95 : 0.52) - (x - 16) / 400, x, y));
    }, INK);
    part(() => {
      rect(20, 98, 100, 3, (x, y) => tone(BEIGE, 0.12, x, y));
    }, 0);
  }
  function door(x, y, h) {
    part(() => {
      rect(x - 2, y - 2, 22, h + 2, IRON[12]);
    }, INK);
    part(() => {
      rect(x, y, 18, h, boards(BLUE, true, x, 18, 0.72, 0.42, y, h));
      rect(x + 3, y + 4, 12, 9, BLUE[3]);
      rect(x + 4, y + 5, 10, 7, (i, j) => tone(GLASS, 0.7 - (j - y - 5) / 12 + ((i - x) + (j - y) === 14 ? 0.35 : 0), i, j));
      rect(x + 4, y + h - 12, 10, 1, BLUE[12]);
      rect(x + 4, y + h - 8, 10, 1, BLUE[3]);
      rect(x + 13, y + 20, 3, 2, C("#ffe258"));
    }, INK);
  }
  function stairs() {
    // 外階段
    part(() => {
      poly([[118, 97], [130, 97], [153, 141], [153, 146], [142, 146]], face(118, 95, 153, 146, IRON, 0.62, 0.34));
    }, INK);
    for (let i = 0; i < 9; i++) {
      const x = 118 + i * 3.1, y = 93 + i * 5.8;
      part(() => {
        rect(x, y, 11, 3, (a, b) => tone(STONE, b < y + 1 ? 1 : 0.62, a, b));
      }, INK);
    }
    part(() => {
      for (let i = 0; i <= 8; i += 2) rod(129 + i * 3.1, 93 + i * 5.8, 129 + i * 3.1, 77 + i * 5.8, 1.4, IRON);
      rod(119, 76, 129, 76, 2, IRON);
      rod(129, 76, 153.8, 123, 2, IRON);
    }, INK);
    part(() => rod(119, 97, 119, 141, 2.4, IRON), INK);
  }
  function extras() {
    // 手すり
    part(() => {
      for (let x = 18; x < 124; x += 7) rect(x, 78, 2, 14, (i, j) => tone(IRON, i === x ? 0.86 : 0.45, i, j));
      rect(16, 75, 108, 4, (x, y) => tone(IRON, (y < 77 ? 0.96 : 0.5) - (x - 16) / 500, x, y));
    }, INK);
    // 室外機と郵便受けと植木
    part(() => {
      rect(96, 131, 20, 13, face(96, 131, 116, 144, IRON, 0.98, 0.68));
      ell(103, 137.5, 4.8, 4.8, IRON[4]);
      ell(103, 137.5, 2, 2, IRON[12]);
      for (let y = 133; y < 142; y += 3) rect(110, y, 4, 1, IRON[5]);
    }, INK);
    part(() => {
      rect(16, 128, 4, 18, tube(16, 20, IRON));
      rect(11, 118, 14, 12, face(11, 118, 25, 130, ramp("6e1028 9c1a30 cc2a36 ea4a42 ff7a60"), 0.95, 0.4));
      rect(14, 122, 8, 2, INK);
      rect(11, 118, 14, 2, C("#ff9a80"));
    }, INK);
    bush(55, 141, 9, 7, LEAF, 4);
    bush(122, 144, 10, 7, LEAF, 8);
  }
  function draw(t) {
    if (!back) { back = bake(block); front = bake(() => { stairs(); extras(); }); }
    blit(back);
    door(29, 55, 36);
    door(73, 55, 36);
    door(29, 104, 33);
    door(73, 104, 33);
    // 灯りは部屋ごとに瞬く
    const lamps = [[51, 55, 0], [95, 55, 2.2], [51, 105, 4.1], [95, 105, 1.1]];
    for (const [x, y, ph] of lamps) {
      const g = Math.sin(t / 48 * TAU * 2 + ph);
      pane(x, y, 19, 20, IRON, g > -0.55 ? g * 0.09 : null);
    }
    // 表札の小さな灯り
    for (const [x, y, ph] of [[23, 59, 0], [67, 59, 2], [23, 108, 4], [67, 108, 1]]) {
      const on = Math.sin(t / 48 * TAU * 2 + ph) > -0.3;
      part(() => ell(x + 1.5, y + 2, 2.4, 3, C(on ? "#fff3a0" : "#d8a848")), INK);
    }
    blit(front);
    const s = Math.round(Math.sin(t / 24 * TAU) * 1.5);
    tuft(45, 148, s, GRASS);
    tuft(70, 147, -s, GRASS);
    // 干したタオル
    part(() => {
      for (let i = 0; i < 16; i++) {
        const dy = Math.round(Math.sin(t / 24 * TAU + i * 0.4) * 0.9);
        rect(48 + i, 76, 1, 13 + dy, (x, y) => tone(ramp("b83068 e05088 f878a8 ff9ec2 ffd0e2"), 0.72 - (y - 76) / 40 + (y === 84 || y === 85 ? 0.4 : 0), x, y));
      }
    }, INK);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return bld_apartment_small_hi;
},
function(){
const bld_dog_house_red_hi = (() => {
  // 赤い犬小屋　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const INK = C("#2e1a30");
  const GLASS = ramp("23508c 2f6fb0 449ad2 6ec2ea a8e2fa e2f8ff");
  const LAMP = ramp("b8601c e8922a ffb83c ffd45c ffe990 fff8d0");
  const LEAF = ramp("1d4a2c 2a6b33 3d8c36 5cad3c 85cb48 b6e466");
  const GRASS = ramp("2c5e2e 3f7f34 5a9f3a 7dbd42 a6d652 cdec72");
  const STONE = ramp("5c5870 77748a 9593a4 b4b3be d0d0d6 ececec");
  const WOOD = ramp("4a2018 6b3220 8c4a26 ac652e c9843c e4a655 f6c878");
  // 屋根瓦：下端の丸い瓦を段ごとに半枚ずらす
  function shingle(r, x0, y0, rh, tw, skew, v0, v1, H) {
    return (x, y) => {
      const yy = y - y0, row = Math.floor(yy / rh), fy = (yy - row * rh + 0.5) / rh;
      const ux = x - x0 - skew * yy + (row & 1) * tw / 2, col = Math.floor(ux / tw), fx = (ux - col * tw + 0.5) / tw;
      const s = fx * 2 - 1, low = 1 - s * s * 0.3;
      let l = v0 + (v1 - v0) * clamp(yy / H, 0, 1) + (hash(col, row) - 0.5) * 0.14;
      if (fy > low) l -= 0.36;
      else if (fy > low - 2.2 / rh) l += 0.17;
      else if (fy < 2 / rh) l -= 0.18;
      if (fx < 1.4 / tw) l -= 0.2;
      else if (fx < 3 / tw) l += 0.1;
      return tone(r, l, x, y);
    };
  }
  // 石積み・レンガ
  function blocks(r, mortar, x0, y0, bw, bh, v0, v1, span) {
    return (x, y) => {
      const row = Math.floor((y - y0) / bh), ox = x - x0 + (row & 1) * (bw >> 1), col = Math.floor(ox / bw);
      const fx = ox - col * bw, fy = y - y0 - row * bh;
      if (fx < 1 || fy < 1) return mortar;
      let l = v0 + (v1 - v0) * clamp((x - x0) / span, 0, 1) + (hash(col, row) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12;
      if (fy < 2 || fx < 2) l += 0.15;
      else if (fy > bh - 2 || fx > bw - 2) l -= 0.13;
      return tone(r, l, x, y);
    };
  }
  // 板張り（vert=縦板）
  function boards(r, vert, o, pw, v0, v1, o2, span) {
    return (x, y) => {
      const a = (vert ? x : y) - o, b = vert ? y : x, k = Math.floor(a / pw), f = a - k * pw;
      let l = v0 + (v1 - v0) * clamp((b - o2) / span, 0, 1) + (hash(k, 7) - 0.5) * 0.14 + (noise(b * 0.11 + k * 9.3, f * 0.75) - 0.5) * 0.3;
      if (f < 1) l -= 0.42;
      else if (f < 2) l += 0.14;
      else if (f > pw - 2) l -= 0.08;
      const knot = hash(k, 31) * 40;
      if (Math.abs(f - pw * 0.55) < 1.6 && Math.abs(((b + knot) % 41) - 20) < 2) l -= 0.24;
      return tone(r, l, x, y);
    };
  }
  // 窓。glow は灯りの明るさの増減（null なら昼の空色）
  function pane(x, y, w, h, trim, glow) {
    const g = glow === null ? GLASS : LAMP;
    part(() => {
      rect(x, y, w, h, (i, j) => tone(trim, i - x < 2 || j - y < 2 ? 0.95 : i - x >= w - 2 || j - y >= h - 2 ? 0.42 : 0.72, i, j));
      const ix = x + 3, iy = y + 3, iw = w - 6, ih = h - 6;
      rect(ix, iy, iw, ih, (i, j) => {
        const u = (i - ix) / iw, v = (j - iy) / ih;
        let l = glow === null ? 0.72 - v * 0.5 - u * 0.12 : 0.74 - Math.hypot(u - 0.5, v - 0.62) * 0.62 + glow;
        const d = (i - ix) + (j - iy);
        if (glow === null && (Math.abs(d - iw * 0.55) < 1.6 || Math.abs(d - iw * 0.55 - 5) < 0.8)) l = 0.96;
        if (i === ix || j === iy) l -= 0.24;
        return tone(g, l, i, j);
      });
      const mx = x + (w >> 1) - 1, my = y + (h >> 1) - 1;
      rect(mx, iy, 2, ih, (i, j) => tone(trim, i === mx ? 0.85 : 0.5, i, j));
      rect(ix, my, iw, 2, (i, j) => tone(trim, j === my ? 0.85 : 0.5, i, j));
    }, INK);
  }
  // 葉の茂み
  function bush(cx, cy, rx, ry, r, seed) {
    part(() => {
      ell(cx, cy, rx * 0.82, ry * 0.8, r[3]);
      const n = Math.round(rx * ry / 9);
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + seed, q = Math.sqrt((i + 0.5) / n) * 0.86;
        const x = cx + Math.cos(a) * q * rx, y = cy + Math.sin(a) * q * ry, s = 2.6 + hash(i, seed) * 1.8;
        const light = 0.62 - (Math.cos(a) * q * 0.22 + Math.sin(a) * q * 0.4);
        ell(x, y, s, s * 0.85, (px, py) => tone(r, light + (px + py < x + y - 1 ? 0.2 : px + py > x + y + 2 ? -0.17 : 0), px, py));
      }
    }, C("#17331f"));
  }
  function flower(x, y, petal, heart) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      rect(x - 1, y - 3, 3, 7, petal);
      rect(x - 3, y - 1, 7, 3, petal);
      rect(x - 2, y - 2, 5, 5, petal);
      rect(x - 1, y - 1, 2, 2, heart);
      dot(x - 2, y - 2, C("#ffffff"));
    }, C("#6a1c3c"));
  }
  // 地面の台座（草の面と土の断面）
  function ground(cx, cy, rx, ry, top, soil) {
    part(() => {
      ell(cx, cy + 4, rx, ry, (x, y) => tone(soil, 0.55 - (x - cx) / rx * 0.22 + (hash(x >> 1, y >> 1) - 0.5) * 0.3, x, y));
      ell(cx, cy, rx, ry, (x, y) => tone(top, 0.66 - (x - cx) / rx * 0.18 - (y - cy) / ry * 0.12 + (noise(x * 0.35, y * 0.7) - 0.5) * 0.36, x, y));
    }, C("#24301f"));
  }
  // 草の束
  function tuft(x, y, sway, r) {
    part(() => {
      for (const [dx, h, lean] of [[-4, 6, -2], [-1, 10, 0], [2, 8, 2], [5, 5, 3]]) {
        poly([[x + dx - 1.5, y], [x + dx + lean + sway, y - h], [x + dx + 1.8, y]], (i, j) => tone(r, 0.88 - (j - y + h) / h * 0.45, i, j));
      }
    }, C("#1e3a22"));
  }
  // 立ちのぼる煙
  function smoke(t, x, y, rise, drift) {
    for (let k = 2; k >= 0; k--) {
      const u = ((t + k * 16) % 48) / 48, r = (3.4 + u * 5) * (u > 0.8 ? (1 - u) * 5 : 1) * Math.min(1, 0.5 + u * 3);
      if (r < 1.2) continue;
      const px = x + Math.sin(u * 5.2) * 4 + u * drift, py = y - u * rise;
      const S = ramp("a7a6c4 c3c3dc dedef0 f4f4fc ffffff");
      part(() => {
        ell(px, py, r, r * 0.9, ball(px, py, r + 0.6, r + 0.6, S));
        ell(px - r * 0.8, py + r * 0.35, r * 0.6, r * 0.55, ball(px - r * 0.8, py + r * 0.35, r * 0.7, r * 0.7, S));
      }, C("#56547a"));
    }
  }
  // 風になびく旗
  function flag(x, y, len, h, t, r, ph, dir = 1) {
    part(() => {
      for (let i = 0; i < len; i++) {
        const q = i / len, a = q * 6 - t / 48 * TAU * 3 + ph;
        const dy = Math.sin(a) * 3.4 * q, hh = Math.round(h * (1 - q * 0.42));
        const l = 0.6 + Math.cos(a) * 0.3 * Math.min(1, q * 2.5);
        const top = Math.round(y + dy + (h - hh) / 2);
        for (let j = 0; j < hh; j++) put(x + i * dir, top + j, tone(r, l + (j < 2 ? 0.16 : j > hh - 3 ? -0.18 : 0), x + i, top + j));
      }
    }, C("#54102a"));
  }
  const ROOF = ramp("560a1c 82121f b01e24 d8302a ec4e38 fa7c52 ffaa7c");
  const PLANK = ramp("44200f 66321a 8c4a24 b06830 cc8840 e8ac5c fcd084");
  const BONE = ramp("8c7a90 b8a8ac dccfc0 f4ecd8 fffcf0 ffffff");
  const DARKIN = ramp("10060e 1a0a14 28101c 3a1822 4e2428 66342e");
  const BOWL = ramp("142c66 1c438c 285fb0 3a84d0 5caeea 98d4f8");
  const DX = 66;
  let back = null, front = null;
  function kennel() {
    ground(82, 139, 70, 11, GRASS, ramp("3c2418 5c3a24 7c5232 9a6c42"));
    // 側面の壁
    part(() => {
      poly([[102, 80], [142, 76], [142, 134], [102, 141]], boards(PLANK, false, 82, 10, 0.5, 0.3, 102, 40));
    }, INK);
    part(() => poly([[137, 76], [142, 76], [142, 134], [137, 135]], PLANK[6]), INK);
    // 正面の壁
    part(() => poly([[30, 82], [DX, 45], [102, 82], [102, 141], [30, 141]], boards(PLANK, false, 83, 11, 0.86, 0.58, 30, 72)), INK);
    part(() => {
      for (const x of [30, 95]) rect(x, 82, 7, 59, boards(PLANK, true, x, 7, x < 60 ? 0.94 : 0.68, x < 60 ? 0.74 : 0.46, 82, 59));
      for (const x of [33, 98]) for (const y of [88, 111, 135]) dot(x, y, INK);
    }, INK);
    // 右の屋根面と正面の破風
    part(() => poly([[66, 26], [112, 22], [152, 76], [108, 84]], shingle(ROOF, 66, 24, 10, 13, 0.82, 0.74, 0.46, 58)), INK);
    part(() => {
      rod(66, 25, 113, 22, 3.6, ROOF);
      rod(108, 83, 151, 76, 2.4, ROOF);
    }, INK);
    part(() => {
      poly([[18, 84], [DX, 24], [DX, 40], [28, 90]], face(18, 84, DX, 28, ROOF, 0.7, 0.92, 0.1));
      poly([[DX, 24], [114, 82], [104, 90], [DX, 40]], face(DX, 24, 114, 84, ROOF, 0.64, 0.36, 0.1));
      line(22, 85, DX - 1, 31, ROOF[15], 2);
      line(DX + 1, 31, 109, 83, ROOF[12], 2);
      for (let i = 1; i < 6; i++) {
        line(DX - i * 8, 24 + i * 10, DX - i * 6.4, 40 + i * 8.6, ROOF[5]);
        line(DX + i * 8, 24 + i * 10, DX + i * 6.4, 40 + i * 8.6, ROOF[3]);
      }
    }, INK);
    part(() => ell(DX, 27, 5, 5, ball(DX, 27, 6, 6, LAMP)), INK);
    // 入り口の枠と奥の影
    part(() => {
      ell(DX, 110, 24, 24, PLANK[14]);
      rect(DX - 24, 110, 48, 30, (x, y) => tone(PLANK, x < DX ? 0.82 : 0.56, x, y));
    }, INK);
    part(() => {
      const deep = (x, y) => {
        const d = Math.hypot((x - DX + 6) / 24, (y - 112) / 34);
        let l = clamp(d * 0.85 - 0.28, 0, 0.6);
        if (y > 132) l += (y - 132) * 0.07;
        return tone(DARKIN, l, x, y);
      };
      ell(DX, 110, 19, 19, deep);
      rect(DX - 19, 110, 38, 30, deep);
    }, INK);
    // 敷きわら
    part(() => {
      poly([[DX - 19, 140], [DX - 14, 132], [DX, 135], [DX + 14, 130], [DX + 19, 140]], face(DX - 19, 130, DX + 19, 141, ramp("7a4a0c a86e12 d2981e eebc34 fcd856"), 0.85, 0.35, 0.4));
    }, INK);
    part(() => rect(DX - 27, 141, 54, 5, boards(PLANK, false, 141, 5, 0.9, 0.5, DX - 27, 54)), INK);
  }
  function boneShape(cx, cy) {
    part(() => {
      for (const s of [-1, 1]) {
        for (const v of [-1, 1]) ell(cx + s * 13, cy + v * 4, 5, 5, ball(cx + s * 13, cy + v * 4, 6.5, 6.5, BONE));
      }
      rect(cx - 13, cy - 4, 26, 8, (x, y) => tone(BONE, y < cy - 2 ? 0.96 : y < cy + 1 ? 0.76 : 0.5, x, y));
    }, INK);
  }
  function props() {
    // ごはん皿
    part(() => {
      for (let i = 0; i < 16; i++) {
        const x = 117 + hash(i, 5) * 22, y = 132 + hash(5, i) * 5 - Math.sin((x - 117) / 22 * Math.PI) * 4;
        ell(x, y, 3, 2.6, ball(x, y, 3.6, 3.2, PLANK));
      }
    }, INK);
    part(() => {
      poly([[113, 136], [143, 136], [148, 149], [108, 149]], tube(108, 148, BOWL));
      ell(128, 149, 20, 3, tube(108, 148, BOWL));
      rect(112, 135, 32, 3, tube(112, 144, ramp("3a84d0 5caeea 98d4f8 d8f2ff")));
      ell(128, 143, 4, 2.4, BONE[12]);
      rect(124, 142, 8, 2, BONE[12]);
      for (const x of [123, 132]) ell(x, 143, 2, 2.4, BONE[12]);
    }, INK);
    // ボール
    part(() => {
      ell(20, 139, 10, 10, ball(20, 139, 11, 11, ramp("8a4206 c26c0a ec9a14 ffc42c ffe258 fff6b0")));
      for (let i = -9; i <= 9; i++) {
        const y = 139 + i, x = 20 + Math.round(Math.sqrt(81 - i * i) * 0.45) - 2;
        rect(x, y, 3, 1, ramp("6e1028 cc2a36 ff7a60")[i < 0 ? 5 : 2]);
      }
      rect(15, 133, 3, 3, C("#ffffff"));
    }, INK);
  }
  function draw(t) {
    if (!back) { back = bake(kennel); front = bake(props); }
    blit(back);
    boneShape(DX, 70);
    // 骨プレートを走るきらめき
    const v = t % 48;
    if (v < 14) {
      const gx = DX - 19 + v * 3;
      for (let j = -7; j <= 7; j++) {
        for (let i = 0; i < 4; i++) {
          const x = gx + i - (j >> 1), y = 70 + j, k = y * N + x;
          if (buf[k] && Math.abs(x - DX) < 18) {
            const c = buf[k];
            if ((c & 255) > 140 && ((c >>> 8) & 255) > 130) put(x, y, C(i === 1 || i === 2 ? "#ffffff" : "#fff6a8"));
          }
        }
      }
    }
    for (const [at, x, y] of [[10, DX + 16, 63], [16, DX - 17, 77]]) {
      const q = (t - at + 48) % 48;
      if (q >= 10) continue;
      const r = [2, 4, 6, 8, 9, 9, 7, 5, 3, 2][q];
      part(() => {
        rect(x - r, y, r * 2 + 1, 1, C("#ffffff"));
        rect(x, y - r, 1, r * 2 + 1, C("#ffffff"));
        rect(x - 2, y - 2, 5, 5, C("#fff3a0"));
        rect(x - 1, y - 1, 3, 3, C("#ffffff"));
      }, C("#b8780c"));
    }
    blit(front);
    const s = Math.round(Math.sin(t / 24 * TAU) * 1.8);
    for (const [x, y, k] of [[34, 146, 1], [99, 147, -1], [104, 145, 1], [146, 141, -1], [46, 150, -1]]) tuft(x, y, s * k, GRASS);
    flower(146 + Math.round(s * 0.6), 130, C("#ffffff"), C("#ffc424"));
    flower(33 - Math.round(s * 0.6), 135, C("#ff9ccc"), C("#ffe45c"));
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return bld_dog_house_red_hi;
},
function(){
const veh_green_sedan_hi = (() => {
  // 緑のファミリーカー　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const INK = C("#2a1830");
  const CHROME = ramp("24263e 434866 6a7292 96a0bc c2cade e8ecf6 ffffff");
  const RUBBER = ramp("0e0b14 1a1622 2a2536 3e384e 59526c 7a728e");
  const PANE = ramp("14305c 1f4c84 2e6eac 4a96cc 7cc2e6 bce6f8 f0fbff");
  const AMBER = ramp("a84c08 e0820c ffb020 ffd448 fff08c fffde0");
  const LENS = ramp("5c0a1c 8c1226 c01e30 e83c3c ff7c60 ffc0a0");
  // 角を丸めた輪郭（3番目に1を入れた点は角のまま）
  function round(pts) {
    let p = pts;
    for (let k = 0; k < 2; k++) {
      const q = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], prev = p[(i + p.length - 1) % p.length], next = p[(i + 1) % p.length];
        if (a[2]) { q.push(a); continue; }
        q.push([a[0] + (prev[0] - a[0]) * 0.28, a[1] + (prev[1] - a[1]) * 0.28]);
        q.push([a[0] + (next[0] - a[0]) * 0.28, a[1] + (next[1] - a[1]) * 0.28]);
      }
      p = q;
    }
    return p;
  }
  // 車体の塗装：屋根の反射、腰の光の帯、下まわりの影
  function paint(r, roof, belt, sill) {
    return (x, y) => {
      let l;
      if (y < belt) l = 0.94 - (y - roof) / (belt - roof) * 0.34;
      else if (y < belt + 3) l = 1;
      else if (y < sill - 11) l = 0.76 - (y - belt) / (sill - belt) * 0.3;
      else if (y < sill - 3) l = 0.36;
      else l = 0.5;
      l -= (x - 82) / 620;
      return tone(r, l, x, y);
    };
  }
  function glass(pts) {
    let y0 = 999, y1 = 0;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    part(() => poly(pts, (x, y) => {
      const s = (y - y0) / (y1 - y0), d = ((x + (y - y0) * 0.75) % 46 + 46) % 46;
      let l = 0.7 - s * 0.5;
      if (d > 8 && d < 14) l += 0.34;
      else if (d > 17 && d < 19) l += 0.26;
      if (s > 0.8) l += 0.1;
      return tone(PANE, l, x, y);
    }), INK);
  }
  // 車体の上を光の筋が通る（塗装の色だけを明るくする）
  function shine(r, x, y0, y1, width, boost) {
    for (let y = y0; y <= y1; y++) {
      for (let i = 0; i < width; i++) {
        const px = Math.round(x - (y - y0) * 0.55) + i;
        if (px < 2 || px > N - 3) continue;
        const k = y * N + px, n = r.indexOf(buf[k]);
        if (n >= 0) buf[k] = r[Math.min(r.length - 1, n + boost)];
      }
    }
  }
  function tire(cx, cy, R, ang, spokes, rimR, cap) {
    part(() => {
      ell(cx, cy, R, R, (x, y) => {
        const u = x + 0.5 - cx, v = y + 0.5 - cy, d = Math.hypot(u, v);
        const block = (((Math.atan2(v, u) - ang) / TAU * 20) % 1 + 1) % 1;
        let l = 0.34 - (u + v) / (R * 3.4);
        if (d > R - 3.2) l += block < 0.3 ? -0.3 : 0.08;
        else if (d > R - 4.6) l -= 0.16;
        else if (d > rimR + 2 && d < rimR + 3.4 && u + v < 0) l += 0.3;
        return tone(RUBBER, l, x, y);
      });
    }, INK);
    part(() => {
      ell(cx, cy, rimR, rimR, ball(cx, cy, rimR + 2, rimR + 2, CHROME));
      ell(cx, cy, rimR - 2.4, rimR - 2.4, (x, y) => tone(CHROME, 0.14 + ((x - cx) + (y - cy)) / (rimR * 7), x, y));
      for (let k = 0; k < spokes; k++) {
        const a = ang + k * TAU / spokes;
        rod(cx, cy, cx + Math.cos(a) * (rimR - 1.6), cy + Math.sin(a) * (rimR - 1.6), 2.9, CHROME, 2.1);
      }
      ell(cx, cy, 3.8, 3.8, ball(cx, cy, 4.6, 4.6, cap));
      for (let k = 0; k < spokes; k++) {
        const a = ang + (k + 0.5) * TAU / spokes;
        dot(cx + Math.cos(a) * (rimR - 1.2) - 0.5, cy + Math.sin(a) * (rimR - 1.2) - 0.5, CHROME[15]);
      }
    }, INK);
  }
  function shadow(cx, cy, rx) {
    ell(cx, cy, rx, 4.6, (x, y) => tone(ramp("34304c 454062 585478"), Math.abs(x - cx) / rx * 0.9, x, y));
  }
  // 後ろへ流れる風の線
  function wind(t, lines) {
    for (const [x, y, len, ph] of lines) {
      const u = ((t + ph) % 16) / 16;
      const n = Math.round(len * Math.sin(u * Math.PI));
      if (n < 4) continue;
      const x0 = x + u * 10;
      part(() => rect(x0, y, n, 1, (i, j) => C(i - x0 < n * 0.4 ? "#ffffff" : "#b8dcf4")), C("#3c5c90"));
    }
  }
  // 後輪から舞う土ぼこり
  function dust(t, x, y) {
    const S = ramp("b0a4ac ccc0c4 e4dcdc f6f2f0");
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24) / 24, r = (2 + u * 5) * Math.min(1, (1 - u) * 2.5);
      if (r < 1.3) continue;
      const px = x + u * 9, py = y - u * 9;
      part(() => ell(px, py, r, r * 0.85, ball(px, py, r + 0.6, r + 0.6, S)), C("#5c5064"));
    }
  }
  const GREEN = ramp("0c3a2c 12573a 1b7a42 289c48 43bc4e 76d85a b6ee80");
  const HUB = ramp("12573a 289c48 76d85a e4ffc0");
  let shell = null;
  function body() {
    // 車体
    part(() => poly(round([[11, 98], [14, 88], [24, 81], [50, 75], [68, 46], [80, 41], [108, 42], [120, 50], [132, 74], [147, 79], [153, 88], [153, 108], [150, 116, 1], [140, 116, 1], [136, 98], [122, 92], [108, 98], [104, 116, 1], [62, 116, 1], [58, 98], [44, 92], [30, 98], [26, 116, 1], [13, 114], [9, 108]]),
      paint(GREEN, 41, 76, 117)), INK);
    // タイヤ周りの張り出し
    for (const cx of [44, 122]) {
      part(() => {
        for (let i = 0; i <= 60; i++) {
          const a = Math.PI + i / 60 * Math.PI;
          ell(cx + Math.cos(a) * 22.5, 114 + Math.sin(a) * 21.5, 2.2, 2.2, GREEN[i < 34 ? 14 : 8]);
        }
      }, INK);
    }
    // 窓
    glass([[56, 74], [71, 50], [78, 47], [88, 47], [88, 74]]);
    glass([[93, 47], [108, 47], [117, 53], [127, 74], [93, 74]]);
    part(() => {
      rect(53, 75, 77, 2, CHROME[15]);
      rect(88, 47, 5, 28, GREEN[5]);
    }, INK);
    // ドアの合わせ目と取っ手
    line(54, 78, 60, 112, GREEN[3]);
    line(55, 78, 61, 112, GREEN[14]);
    line(91, 78, 91, 113, GREEN[3]);
    line(92, 78, 92, 113, GREEN[14]);
    line(126, 78, 112, 92, GREEN[3]);
    line(60, 112, 106, 113, GREEN[3]);
    for (const x of [78, 110]) {
      part(() => rect(x, 83, 10, 3, (i, j) => tone(CHROME, j === 83 ? 0.96 : 0.6, i, j)), INK);
    }
    rect(63, 103, 40, 2, GREEN[15]);
    // 給油口とアンテナ
    part(() => ell(141, 88, 3.8, 3.8, GREEN[9]), INK);
    part(() => line(116, 46, 130, 31, CHROME[9]), INK);
    part(() => ell(130.5, 30.5, 2.2, 2.2, ball(130, 30, 3, 3, LENS)), INK);
    // ドアミラー
    part(() => {
      poly(round([[45, 66], [58, 64], [60, 74], [49, 76]]), face(45, 64, 60, 76, GREEN, 0.95, 0.5));
      rect(54, 74, 5, 4, GREEN[5]);
    }, INK);
    // 前後の灯火とバンパー
    part(() => poly(round([[13, 89], [24, 85], [25, 94], [12, 97]]), face(12, 85, 25, 97, AMBER, 1, 0.55)), INK);
    rect(15, 89, 4, 3, C("#ffffff"));
    part(() => poly(round([[146, 85], [153, 89], [153, 100], [146, 99]]), face(147, 85, 155, 100, LENS, 0.85, 0.35)), INK);
    part(() => poly(round([[10, 104], [27, 103], [28, 113], [13, 115], [10, 111]]), face(10, 103, 20, 115, CHROME, 0.95, 0.35)), INK);
    part(() => poly(round([[139, 104], [155, 102], [154, 113], [140, 114]]), face(145, 102, 150, 115, CHROME, 0.9, 0.3)), INK);
    for (let y = 99; y < 103; y += 2) rect(11, y, 12, 1, INK);
    line(70, 44, 104, 44, GREEN[18], 2);
    line(16, 86, 46, 78, GREEN[17], 2);
  }
  function draw(t) {
    if (!shell) shell = bake(body);
    const bob = Math.round(Math.sin(t / 12 * TAU) * 1.4);
    shadow(83, 134, 70);
    ell(44, 114, 21, 21, RUBBER[0]);
    ell(122, 114, 21, 21, RUBBER[0]);
    blit(shell, 0, bob);
    shine(GREEN, -20 + t * 4.6, 42 + bob, 116 + bob, 7, 4);
    const a = t / 48 * TAU * 2.4;
    tire(44, 115, 19, a, 5, 10.5, HUB);
    tire(122, 115, 19, a, 5, 10.5, HUB);
    dust(t, 140, 130);
    wind(t, [[120, 38, 22, 0], [129, 58, 14, 6], [133, 66, 10, 11]]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return veh_green_sedan_hi;
},
function(){
const veh_white_minivan_hi = (() => {
  // 白いミニバン　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const INK = C("#2a1830");
  const CHROME = ramp("24263e 434866 6a7292 96a0bc c2cade e8ecf6 ffffff");
  const RUBBER = ramp("0e0b14 1a1622 2a2536 3e384e 59526c 7a728e");
  const PANE = ramp("14305c 1f4c84 2e6eac 4a96cc 7cc2e6 bce6f8 f0fbff");
  const AMBER = ramp("a84c08 e0820c ffb020 ffd448 fff08c fffde0");
  const LENS = ramp("5c0a1c 8c1226 c01e30 e83c3c ff7c60 ffc0a0");
  // 角を丸めた輪郭（3番目に1を入れた点は角のまま）
  function round(pts) {
    let p = pts;
    for (let k = 0; k < 2; k++) {
      const q = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], prev = p[(i + p.length - 1) % p.length], next = p[(i + 1) % p.length];
        if (a[2]) { q.push(a); continue; }
        q.push([a[0] + (prev[0] - a[0]) * 0.28, a[1] + (prev[1] - a[1]) * 0.28]);
        q.push([a[0] + (next[0] - a[0]) * 0.28, a[1] + (next[1] - a[1]) * 0.28]);
      }
      p = q;
    }
    return p;
  }
  // 車体の塗装：屋根の反射、腰の光の帯、下まわりの影
  function paint(r, roof, belt, sill) {
    return (x, y) => {
      let l;
      if (y < belt) l = 0.94 - (y - roof) / (belt - roof) * 0.34;
      else if (y < belt + 3) l = 1;
      else if (y < sill - 11) l = 0.76 - (y - belt) / (sill - belt) * 0.3;
      else if (y < sill - 3) l = 0.36;
      else l = 0.5;
      l -= (x - 82) / 620;
      return tone(r, l, x, y);
    };
  }
  function glass(pts) {
    let y0 = 999, y1 = 0;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    part(() => poly(pts, (x, y) => {
      const s = (y - y0) / (y1 - y0), d = ((x + (y - y0) * 0.75) % 46 + 46) % 46;
      let l = 0.7 - s * 0.5;
      if (d > 8 && d < 14) l += 0.34;
      else if (d > 17 && d < 19) l += 0.26;
      if (s > 0.8) l += 0.1;
      return tone(PANE, l, x, y);
    }), INK);
  }
  // 車体の上を光の筋が通る（塗装の色だけを明るくする）
  function shine(r, x, y0, y1, width, boost) {
    for (let y = y0; y <= y1; y++) {
      for (let i = 0; i < width; i++) {
        const px = Math.round(x - (y - y0) * 0.55) + i;
        if (px < 2 || px > N - 3) continue;
        const k = y * N + px, n = r.indexOf(buf[k]);
        if (n >= 0) buf[k] = r[Math.min(r.length - 1, n + boost)];
      }
    }
  }
  function tire(cx, cy, R, ang, spokes, rimR, cap) {
    part(() => {
      ell(cx, cy, R, R, (x, y) => {
        const u = x + 0.5 - cx, v = y + 0.5 - cy, d = Math.hypot(u, v);
        const block = (((Math.atan2(v, u) - ang) / TAU * 20) % 1 + 1) % 1;
        let l = 0.34 - (u + v) / (R * 3.4);
        if (d > R - 3.2) l += block < 0.3 ? -0.3 : 0.08;
        else if (d > R - 4.6) l -= 0.16;
        else if (d > rimR + 2 && d < rimR + 3.4 && u + v < 0) l += 0.3;
        return tone(RUBBER, l, x, y);
      });
    }, INK);
    part(() => {
      ell(cx, cy, rimR, rimR, ball(cx, cy, rimR + 2, rimR + 2, CHROME));
      ell(cx, cy, rimR - 2.4, rimR - 2.4, (x, y) => tone(CHROME, 0.14 + ((x - cx) + (y - cy)) / (rimR * 7), x, y));
      for (let k = 0; k < spokes; k++) {
        const a = ang + k * TAU / spokes;
        rod(cx, cy, cx + Math.cos(a) * (rimR - 1.6), cy + Math.sin(a) * (rimR - 1.6), 2.9, CHROME, 2.1);
      }
      ell(cx, cy, 3.8, 3.8, ball(cx, cy, 4.6, 4.6, cap));
      for (let k = 0; k < spokes; k++) {
        const a = ang + (k + 0.5) * TAU / spokes;
        dot(cx + Math.cos(a) * (rimR - 1.2) - 0.5, cy + Math.sin(a) * (rimR - 1.2) - 0.5, CHROME[15]);
      }
    }, INK);
  }
  function shadow(cx, cy, rx) {
    ell(cx, cy, rx, 4.6, (x, y) => tone(ramp("34304c 454062 585478"), Math.abs(x - cx) / rx * 0.9, x, y));
  }
  // 後ろへ流れる風の線
  function wind(t, lines) {
    for (const [x, y, len, ph] of lines) {
      const u = ((t + ph) % 16) / 16;
      const n = Math.round(len * Math.sin(u * Math.PI));
      if (n < 4) continue;
      const x0 = x + u * 10;
      part(() => rect(x0, y, n, 1, (i, j) => C(i - x0 < n * 0.4 ? "#ffffff" : "#b8dcf4")), C("#3c5c90"));
    }
  }
  // 後輪から舞う土ぼこり
  function dust(t, x, y) {
    const S = ramp("b0a4ac ccc0c4 e4dcdc f6f2f0");
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24) / 24, r = (2 + u * 5) * Math.min(1, (1 - u) * 2.5);
      if (r < 1.3) continue;
      const px = x + u * 9, py = y - u * 9;
      part(() => ell(px, py, r, r * 0.85, ball(px, py, r + 0.6, r + 0.6, S)), C("#5c5064"));
    }
  }
  const WHITE = ramp("5c5e86 8486ac acaecc ced2e6 e6e9f4 f8f9fe ffffff");
  const BAG = ramp("6e1a24 9c2c2c c84832 e87044 ffa066");
  const CASE = ramp("14406c 1e5c94 2e80bc 52a8dc 8cd0f4");
  const TENT = ramp("3a5a1c 568026 78a832 a4cc48 d0ea78");
  let shell = null;
  function body() {
    // ルーフキャリアと荷物
    part(() => {
      for (const x of [66, 100, 132]) rect(x, 32, 3, 9, CHROME[7]);
    }, INK);
    part(() => poly(round([[64, 19], [92, 19], [92, 32], [64, 32]]), face(64, 19, 92, 32, BAG, 0.9, 0.3, 0.1)), INK);
    part(() => {
      rect(73, 16, 10, 3, BAG[3]);
      rect(70, 20, 3, 12, AMBER[9]);
      rect(84, 20, 3, 12, AMBER[9]);
    }, INK);
    part(() => poly(round([[95, 22], [116, 22], [116, 32], [95, 32]]), face(95, 22, 116, 32, CASE, 0.92, 0.32)), INK);
    part(() => {
      rect(101, 19, 9, 3, CHROME[12]);
      rect(95, 26, 21, 1, CASE[2]);
    }, INK);
    part(() => {
      rod(122, 27, 136, 27, 5.5, TENT);
      rect(126, 22, 2, 11, INK);
      rect(132, 22, 2, 11, INK);
    }, INK);
    part(() => rect(58, 32, 84, 3, (x, y) => tone(CHROME, y === 32 ? 0.95 : 0.52, x, y)), INK);
    // 車体
    part(() => poly(round([[13, 96], [15, 85], [23, 78], [36, 73], [54, 44], [64, 38], [142, 39], [149, 47], [152, 70], [153, 110], [149, 118, 1], [141, 118, 1], [137, 101], [123, 94], [109, 101], [105, 118, 1], [59, 118, 1], [55, 101], [41, 94], [27, 101], [23, 118, 1], [15, 115], [12, 108]]),
      paint(WHITE, 38, 77, 119)), INK);
    for (const cx of [41, 123]) {
      part(() => {
        for (let i = 0; i <= 60; i++) {
          const a = Math.PI + i / 60 * Math.PI;
          ell(cx + Math.cos(a) * 22, 117 + Math.sin(a) * 21, 2.2, 2.2, CHROME[i < 34 ? 9 : 6]);
        }
      }, INK);
    }
    // 窓
    glass([[43, 72], [58, 47], [64, 44], [69, 44], [69, 73]]);
    glass([[75, 44], [107, 44], [107, 73], [75, 73]]);
    glass([[113, 44], [140, 44], [146, 50], [149, 73], [113, 73]]);
    // 下まわりの樹脂パーツとスライドドア
    part(() => rect(59, 110, 46, 6, (x, y) => tone(CHROME, y === 110 ? 0.8 : 0.36, x, y)), INK);
    line(40, 76, 53, 108, WHITE[5]);
    line(72, 42, 72, 109, WHITE[4]);
    line(73, 42, 73, 109, WHITE[18]);
    line(110, 42, 110, 99, WHITE[4]);
    line(111, 42, 111, 99, WHITE[18]);
    rect(112, 88, 40, 3, WHITE[3]);
    rect(112, 91, 40, 1, WHITE[18]);
    for (const x of [96, 114]) part(() => rect(x, 81, 10, 3, (i, j) => tone(CHROME, j === 81 ? 0.9 : 0.5, i, j)), INK);
    rect(28, 86, 122, 1, CASE[9]);
    rect(28, 87, 122, 2, CASE[6]);
    // ミラーと灯火
    part(() => {
      poly(round([[33, 61], [45, 60], [47, 73], [35, 74]]), face(33, 60, 47, 74, WHITE, 0.95, 0.45));
      rect(42, 72, 5, 4, CHROME[7]);
    }, INK);
    part(() => poly(round([[146, 78], [153, 80], [153, 101], [146, 100]]), face(146, 78, 153, 101, LENS, 0.88, 0.32)), INK);
    part(() => poly(round([[12, 103], [27, 102], [28, 114], [15, 117], [12, 112]]), face(10, 102, 20, 117, CHROME, 0.82, 0.24)), INK);
    part(() => poly(round([[139, 104], [154, 103], [153, 115], [140, 116]]), face(146, 103, 150, 117, CHROME, 0.8, 0.22)), INK);
    part(() => rect(14, 97, 11, 5, (x, y) => tone(CHROME, y % 2 ? 0.2 : 0.75, x, y)), INK);
    line(68, 41, 138, 41, WHITE[18], 2);
  }
  function draw(t) {
    if (!shell) shell = bake(body);
    const bob = Math.round(Math.sin(t / 24 * TAU) * 1);
    shadow(83, 136, 71);
    ell(41, 117, 20, 20, RUBBER[0]);
    ell(123, 117, 20, 20, RUBBER[0]);
    blit(shell, 0, bob);
    shine(WHITE, -24 + t * 4.8, 40 + bob, 118 + bob, 8, 5);
    // ヘッドライトの点灯
    const on = t % 24 < 14, y = 87 + bob;
    part(() => poly(round([[14, y - 3], [28, y - 7], [29, y + 5], [13, y + 7]]), face(13, y - 7, 28, y + 7, on ? AMBER : CHROME, 1, 0.55)), INK);
    rect(17, y - 1, 5, 4, C("#ffffff"));
    if (on) {
      const len = t % 24 < 7 ? Math.min(3, 1 + (t % 24)) : Math.max(1, Math.min(3, 13 - t % 24));
      part(() => {
        rect(11 - len, y - 1, len + 1, 2, AMBER[12]);
        line(12, y - 6, 12 - len * 0.7, y - 9 - len * 0.5, AMBER[12], 2);
        line(12, y + 6, 12 - len * 0.7, y + 9 + len * 0.5, AMBER[12], 2);
      }, C("#8a4a06"));
    }
    const a = t / 48 * TAU * 2;
    tire(41, 117, 18.5, a, 6, 10.5, CHROME);
    tire(123, 117, 18.5, a, 6, 10.5, CHROME);
    dust(t, 140, 132);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return veh_white_minivan_hi;
},
function(){
const veh_red_sports_car_hi = (() => {
  // 赤いスポーツカー　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const INK = C("#2a1830");
  const CHROME = ramp("24263e 434866 6a7292 96a0bc c2cade e8ecf6 ffffff");
  const RUBBER = ramp("0e0b14 1a1622 2a2536 3e384e 59526c 7a728e");
  const PANE = ramp("14305c 1f4c84 2e6eac 4a96cc 7cc2e6 bce6f8 f0fbff");
  const AMBER = ramp("a84c08 e0820c ffb020 ffd448 fff08c fffde0");
  const LENS = ramp("5c0a1c 8c1226 c01e30 e83c3c ff7c60 ffc0a0");
  // 角を丸めた輪郭（3番目に1を入れた点は角のまま）
  function round(pts) {
    let p = pts;
    for (let k = 0; k < 2; k++) {
      const q = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], prev = p[(i + p.length - 1) % p.length], next = p[(i + 1) % p.length];
        if (a[2]) { q.push(a); continue; }
        q.push([a[0] + (prev[0] - a[0]) * 0.28, a[1] + (prev[1] - a[1]) * 0.28]);
        q.push([a[0] + (next[0] - a[0]) * 0.28, a[1] + (next[1] - a[1]) * 0.28]);
      }
      p = q;
    }
    return p;
  }
  // 車体の塗装：屋根の反射、腰の光の帯、下まわりの影
  function paint(r, roof, belt, sill) {
    return (x, y) => {
      let l;
      if (y < belt) l = 0.94 - (y - roof) / (belt - roof) * 0.34;
      else if (y < belt + 3) l = 1;
      else if (y < sill - 11) l = 0.76 - (y - belt) / (sill - belt) * 0.3;
      else if (y < sill - 3) l = 0.36;
      else l = 0.5;
      l -= (x - 82) / 620;
      return tone(r, l, x, y);
    };
  }
  function glass(pts) {
    let y0 = 999, y1 = 0;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    part(() => poly(pts, (x, y) => {
      const s = (y - y0) / (y1 - y0), d = ((x + (y - y0) * 0.75) % 46 + 46) % 46;
      let l = 0.7 - s * 0.5;
      if (d > 8 && d < 14) l += 0.34;
      else if (d > 17 && d < 19) l += 0.26;
      if (s > 0.8) l += 0.1;
      return tone(PANE, l, x, y);
    }), INK);
  }
  // 車体の上を光の筋が通る（塗装の色だけを明るくする）
  function shine(r, x, y0, y1, width, boost) {
    for (let y = y0; y <= y1; y++) {
      for (let i = 0; i < width; i++) {
        const px = Math.round(x - (y - y0) * 0.55) + i;
        if (px < 2 || px > N - 3) continue;
        const k = y * N + px, n = r.indexOf(buf[k]);
        if (n >= 0) buf[k] = r[Math.min(r.length - 1, n + boost)];
      }
    }
  }
  function tire(cx, cy, R, ang, spokes, rimR, cap) {
    part(() => {
      ell(cx, cy, R, R, (x, y) => {
        const u = x + 0.5 - cx, v = y + 0.5 - cy, d = Math.hypot(u, v);
        const block = (((Math.atan2(v, u) - ang) / TAU * 20) % 1 + 1) % 1;
        let l = 0.34 - (u + v) / (R * 3.4);
        if (d > R - 3.2) l += block < 0.3 ? -0.3 : 0.08;
        else if (d > R - 4.6) l -= 0.16;
        else if (d > rimR + 2 && d < rimR + 3.4 && u + v < 0) l += 0.3;
        return tone(RUBBER, l, x, y);
      });
    }, INK);
    part(() => {
      ell(cx, cy, rimR, rimR, ball(cx, cy, rimR + 2, rimR + 2, CHROME));
      ell(cx, cy, rimR - 2.4, rimR - 2.4, (x, y) => tone(CHROME, 0.14 + ((x - cx) + (y - cy)) / (rimR * 7), x, y));
      for (let k = 0; k < spokes; k++) {
        const a = ang + k * TAU / spokes;
        rod(cx, cy, cx + Math.cos(a) * (rimR - 1.6), cy + Math.sin(a) * (rimR - 1.6), 2.9, CHROME, 2.1);
      }
      ell(cx, cy, 3.8, 3.8, ball(cx, cy, 4.6, 4.6, cap));
      for (let k = 0; k < spokes; k++) {
        const a = ang + (k + 0.5) * TAU / spokes;
        dot(cx + Math.cos(a) * (rimR - 1.2) - 0.5, cy + Math.sin(a) * (rimR - 1.2) - 0.5, CHROME[15]);
      }
    }, INK);
  }
  function shadow(cx, cy, rx) {
    ell(cx, cy, rx, 4.6, (x, y) => tone(ramp("34304c 454062 585478"), Math.abs(x - cx) / rx * 0.9, x, y));
  }
  // 後ろへ流れる風の線
  function wind(t, lines) {
    for (const [x, y, len, ph] of lines) {
      const u = ((t + ph) % 16) / 16;
      const n = Math.round(len * Math.sin(u * Math.PI));
      if (n < 4) continue;
      const x0 = x + u * 10;
      part(() => rect(x0, y, n, 1, (i, j) => C(i - x0 < n * 0.4 ? "#ffffff" : "#b8dcf4")), C("#3c5c90"));
    }
  }
  // 後輪から舞う土ぼこり
  function dust(t, x, y) {
    const S = ramp("b0a4ac ccc0c4 e4dcdc f6f2f0");
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24) / 24, r = (2 + u * 5) * Math.min(1, (1 - u) * 2.5);
      if (r < 1.3) continue;
      const px = x + u * 9, py = y - u * 9;
      part(() => ell(px, py, r, r * 0.85, ball(px, py, r + 0.6, r + 0.6, S)), C("#5c5064"));
    }
  }
  const RED = ramp("48081c 74101f a81824 d42a28 f04a30 ff7c48 ffbc84");
  const CARBON = ramp("12101c 1f1c2c 302c42 48425c 66607c");
  const GOLDC = ramp("8a4a06 c87a0a f0ac18 ffd848 fff4a8");
  let shell = null;
  function body() {
    // リアウイング
    part(() => {
      rod(133, 82, 137, 66, 2.6, CARBON);
      rod(144, 85, 146, 66, 2.6, CARBON);
    }, INK);
    part(() => poly(round([[122, 61], [150, 57], [153, 64], [125, 69]]), face(124, 57, 150, 70, RED, 0.94, 0.42)), INK);
    part(() => poly([[147, 53], [154, 52], [154, 70], [148, 70]], face(147, 52, 154, 70, RED, 0.72, 0.3)), INK);
    // 低いくさび形の車体
    part(() => poly(round([[10, 108], [13, 101], [31, 91], [56, 84], [78, 65], [92, 59], [108, 60], [126, 74], [146, 79], [154, 86], [154, 106], [148, 114, 1], [142, 114, 1], [138, 99], [125, 90], [110, 95], [103, 114, 1], [60, 114, 1], [55, 97], [41, 90], [27, 96], [22, 114, 1], [12, 113]]),
      paint(RED, 59, 87, 115)), INK);
    // 張り出したフェンダー
    for (const cx of [40, 124]) {
      part(() => {
        for (let i = 0; i <= 70; i++) {
          const a = Math.PI * 1.02 + i / 70 * Math.PI * 0.96, r = 1.8 + Math.sin(i / 70 * Math.PI) * 1.8;
          ell(cx + Math.cos(a) * 22, 112 + Math.sin(a) * 22, r, r, RED[i < 40 ? 15 : 9]);
        }
      }, INK);
    }
    // 窓
    glass([[65, 83], [82, 66], [93, 63], [96, 63], [96, 83]]);
    glass([[100, 63], [107, 64], [121, 77], [114, 82], [100, 83]]);
    // 側面の吸気口
    part(() => poly([[106, 90], [124, 84], [118, 100], [108, 102]], face(106, 84, 120, 102, CARBON, 0.06, 0.5)), INK);
    for (const y of [91, 95, 99]) line(109, y, 119, y - 3, RED[13]);
    // 合わせ目と取っ手
    line(62, 86, 66, 109, RED[3]);
    line(63, 86, 67, 109, RED[15]);
    line(104, 85, 101, 109, RED[3]);
    line(105, 85, 102, 109, RED[15]);
    part(() => rect(90, 89, 9, 3, (i, j) => tone(CHROME, j === 89 ? 0.95 : 0.55, i, j)), INK);
    // サイドスカートと前の空力パーツ
    part(() => poly([[60, 108], [104, 108], [102, 115], [61, 115]], face(60, 108, 60, 115, CARBON, 0.8, 0.2)), INK);
    part(() => poly([[9, 113], [24, 110], [25, 118], [10, 118]], face(9, 110, 13, 118, CARBON, 0.75, 0.2)), INK);
    part(() => poly([[142, 109], [154, 106], [153, 115], [144, 116]], face(143, 106, 147, 116, CARBON, 0.7, 0.2)), INK);
    // 灯火とマフラー
    part(() => poly(round([[16, 101], [31, 93], [33, 98], [21, 104]]), face(14, 93, 33, 104, PANE, 1, 0.6)), INK);
    rect(22, 97, 5, 2, C("#fff8c0"));
    part(() => poly([[147, 87], [154, 88], [154, 96], [147, 94]], face(147, 87, 154, 96, LENS, 0.95, 0.45)), INK);
    part(() => {
      rect(149, 109, 6, 5, (x, y) => tone(CHROME, y === 109 ? 0.95 : 0.5, x, y));
      rect(153, 110, 2, 3, INK);
    }, INK);
    part(() => {
      poly(round([[59, 70], [70, 72], [70, 81], [60, 79]]), face(59, 70, 70, 81, RED, 0.95, 0.5));
      rect(68, 80, 4, 4, CARBON[6]);
    }, INK);
    // ボンネットの反射と白いレーシングライン
    line(34, 91, 55, 85, RED[18], 2);
    rect(68, 104, 33, 2, CHROME[18]);
    line(84, 62, 106, 62, RED[18], 2);
  }
  function draw(t) {
    if (!shell) shell = bake(body);
    const bob = t % 4 < 2 ? 0 : 1;
    shadow(82, 132, 72);
    ell(40, 112, 21, 21, RUBBER[0]);
    ell(124, 112, 21, 21, RUBBER[0]);
    blit(shell, 0, bob);
    // 車体を走り抜ける光の筋
    const p = t % 24;
    shine(RED, -10 + p * 9.2, 58 + bob, 114 + bob, 6, 7);
    shine(RED, -22 + p * 9.2, 58 + bob, 114 + bob, 3, 5);
    const a = -t / 48 * TAU * 16 / 5;
    tire(40, 113, 19.5, a, 5, 12.5, GOLDC);
    tire(124, 113, 19.5, a, 5, 12.5, GOLDC);
    // 回転のぶれ
    for (const cx of [40, 124]) {
      part(() => {
        for (let i = 0; i < 12; i++) {
          const q = -t / 24 * TAU + i * 0.09;
          dot(cx + Math.cos(q) * 14.1 - 0.5, 113 + Math.sin(q) * 14.1 - 0.5, CHROME[15]);
          dot(cx - Math.cos(q) * 14.1 - 0.5, 113 - Math.sin(q) * 14.1 - 0.5, CHROME[10]);
        }
      }, 0);
    }
    wind(t, [[102, 45, 34, 0], [118, 38, 22, 5], [14, 66, 26, 9], [30, 76, 16, 3]]);
    dust(t, 141, 127);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return veh_red_sports_car_hi;
},
function(){
const veh_dump_truck_yellow_hi = (() => {
  // 黄色いダンプカー　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stage = new Uint32Array(NN), spare = [];
  let buf = stage, lx = N, ly = N, hx = -1, hy = -1;

  const memo = new Map();
  function C(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  // 暗→明の色列を細かく補間した階調にする
  function ramp(list) {
    const s = list.split(" ").map(h => parseInt(h, 16)), r = [];
    for (let i = 0; i < s.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const q = k / 3, a = s[i], b = s[i + 1];
        const ch = n => Math.round(((a >> n) & 255) * (1 - q) + ((b >> n) & 255) * q);
        r.push((0xff000000 | (ch(0) << 16) | (ch(8) << 8) | ch(16)) >>> 0);
      }
    }
    const e = s[s.length - 1];
    r.push((0xff000000 | ((e & 255) << 16) | (e & 0xff00) | (e >>> 16)) >>> 0);
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ(0〜1)を階調の色へ。組織的ディザでなだらかにつなぐ
  function tone(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + BY[((y & 3) << 2) | (x & 3)] / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 977, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function rect(x, y, w, h, c) {
    const f = typeof c === "function";
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, f ? c(i, j) : c);
  }
  // 画素中心で判定する多角形塗り
  function poly(p, c) {
    const f = typeof c === "function";
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi - 0.5); y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, f ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (v * v > 1) continue;
      const w = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - w - 0.5); x <= Math.floor(cx + w - 0.5); x++) put(x, y, f ? c(x, y) : c);
    }
  }
  // 左上から光を受ける球の陰影
  function ball(cx, cy, rx, ry, r, grain = 0) {
    return (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      if (u * 0.5 + v * 0.75 > 0.55 && z < 0.55) l += 0.13;
      if (grain) l += (noise(x * 0.55, y * 0.55) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 縦向き円筒の陰影
  function tube(x0, x1, r, grain = 0) {
    return (x, y) => {
      const u = clamp((x + 0.5 - x0) / (x1 - x0) * 2 - 1, -1, 1);
      let l = 0.16 + 0.76 * Math.max(0, -0.55 * u + 0.83 * Math.sqrt(1 - u * u));
      if (u > 0.84) l += 0.16;
      if (grain) l += (noise(x * 0.7, y * 0.22) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 斜め方向のなだらかな面（v0が左上側の明るさ）
  function face(x0, y0, x1, y1, r, v0, v1, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      let l = v0 + (v1 - v0) * s;
      if (grain) l += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(r, l, x, y);
    };
  }
  // 太さのある丸棒（丸太・支柱・管・放射状の骨）
  function rod(x0, y0, x1, y1, r0, r, r1 = r0, grain = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    const m = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const s = clamp((px * dx + py * dy) / L, 0, 1);
        const ex = px - s * dx, ey = py - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > w * w) continue;
        const side = (ex * nx + ey * ny) / w;
        let l = 0.55 + 0.4 * side - 0.18 * side * side;
        if (grain) l += (noise(s * len * 0.2, side * 3.5 + x0) - 0.5) * grain;
        put(x, y, tone(r, l, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  // 部品を別層に描き、色付きの輪郭を添えて重ねる
  function part(draw, edge) {
    const target = buf, ox0 = lx, oy0 = ly, ox1 = hx, oy1 = hy;
    const tmp = spare.pop() || new Uint32Array(NN);
    buf = tmp; lx = ly = N; hx = hy = -1;
    draw();
    if (hx >= 0) {
      for (let y = ly - 1; y <= hy + 1; y++) {
        for (let x = lx - 1; x <= hx + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) target[i] = tmp[i];
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) target[i] = edge;
        }
      }
      for (let y = ly; y <= hy; y++) tmp.fill(0, y * N + lx, y * N + hx + 1);
    }
    spare.push(tmp);
    buf = target;
    lx = Math.min(ox0, lx); ly = Math.min(oy0, ly); hx = Math.max(ox1, hx); hy = Math.max(oy1, hy);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(draw) {
    const keep = buf, store = new Uint32Array(NN);
    buf = store; draw(); buf = keep;
    let n = 0;
    for (let i = 0; i < NN; i++) if (store[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < NN; i++) if (store[i]) { idx[k] = i; col[k++] = store[i]; }
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) buf[s.idx[k] + d] = s.col[k];
  }
  // 明るい画素が外に面する所だけ濃い縁を足す（二重線を避ける）
  function lit(c) { return c !== 0 && (c & 255) * 0.3 + ((c >>> 8) & 255) * 0.59 + ((c >>> 16) & 255) * 0.11 > 92; }
  let outer = true;
  function show() {
    const edge = outer ? C("#251728") : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        out[i] = stage[i] || (lit(stage[i - 1]) || lit(stage[i + 1]) || lit(stage[i - N]) || lit(stage[i + N]) ? edge : 0);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const INK = C("#2a1830");
  const CHROME = ramp("24263e 434866 6a7292 96a0bc c2cade e8ecf6 ffffff");
  const RUBBER = ramp("0e0b14 1a1622 2a2536 3e384e 59526c 7a728e");
  const PANE = ramp("14305c 1f4c84 2e6eac 4a96cc 7cc2e6 bce6f8 f0fbff");
  const AMBER = ramp("a84c08 e0820c ffb020 ffd448 fff08c fffde0");
  const LENS = ramp("5c0a1c 8c1226 c01e30 e83c3c ff7c60 ffc0a0");
  // 角を丸めた輪郭（3番目に1を入れた点は角のまま）
  function round(pts) {
    let p = pts;
    for (let k = 0; k < 2; k++) {
      const q = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], prev = p[(i + p.length - 1) % p.length], next = p[(i + 1) % p.length];
        if (a[2]) { q.push(a); continue; }
        q.push([a[0] + (prev[0] - a[0]) * 0.28, a[1] + (prev[1] - a[1]) * 0.28]);
        q.push([a[0] + (next[0] - a[0]) * 0.28, a[1] + (next[1] - a[1]) * 0.28]);
      }
      p = q;
    }
    return p;
  }
  // 車体の塗装：屋根の反射、腰の光の帯、下まわりの影
  function paint(r, roof, belt, sill) {
    return (x, y) => {
      let l;
      if (y < belt) l = 0.94 - (y - roof) / (belt - roof) * 0.34;
      else if (y < belt + 3) l = 1;
      else if (y < sill - 11) l = 0.76 - (y - belt) / (sill - belt) * 0.3;
      else if (y < sill - 3) l = 0.36;
      else l = 0.5;
      l -= (x - 82) / 620;
      return tone(r, l, x, y);
    };
  }
  function glass(pts) {
    let y0 = 999, y1 = 0;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    part(() => poly(pts, (x, y) => {
      const s = (y - y0) / (y1 - y0), d = ((x + (y - y0) * 0.75) % 46 + 46) % 46;
      let l = 0.7 - s * 0.5;
      if (d > 8 && d < 14) l += 0.34;
      else if (d > 17 && d < 19) l += 0.26;
      if (s > 0.8) l += 0.1;
      return tone(PANE, l, x, y);
    }), INK);
  }
  // 車体の上を光の筋が通る（塗装の色だけを明るくする）
  function shine(r, x, y0, y1, width, boost) {
    for (let y = y0; y <= y1; y++) {
      for (let i = 0; i < width; i++) {
        const px = Math.round(x - (y - y0) * 0.55) + i;
        if (px < 2 || px > N - 3) continue;
        const k = y * N + px, n = r.indexOf(buf[k]);
        if (n >= 0) buf[k] = r[Math.min(r.length - 1, n + boost)];
      }
    }
  }
  function tire(cx, cy, R, ang, spokes, rimR, cap) {
    part(() => {
      ell(cx, cy, R, R, (x, y) => {
        const u = x + 0.5 - cx, v = y + 0.5 - cy, d = Math.hypot(u, v);
        const block = (((Math.atan2(v, u) - ang) / TAU * 20) % 1 + 1) % 1;
        let l = 0.34 - (u + v) / (R * 3.4);
        if (d > R - 3.2) l += block < 0.3 ? -0.3 : 0.08;
        else if (d > R - 4.6) l -= 0.16;
        else if (d > rimR + 2 && d < rimR + 3.4 && u + v < 0) l += 0.3;
        return tone(RUBBER, l, x, y);
      });
    }, INK);
    part(() => {
      ell(cx, cy, rimR, rimR, ball(cx, cy, rimR + 2, rimR + 2, CHROME));
      ell(cx, cy, rimR - 2.4, rimR - 2.4, (x, y) => tone(CHROME, 0.14 + ((x - cx) + (y - cy)) / (rimR * 7), x, y));
      for (let k = 0; k < spokes; k++) {
        const a = ang + k * TAU / spokes;
        rod(cx, cy, cx + Math.cos(a) * (rimR - 1.6), cy + Math.sin(a) * (rimR - 1.6), 2.9, CHROME, 2.1);
      }
      ell(cx, cy, 3.8, 3.8, ball(cx, cy, 4.6, 4.6, cap));
      for (let k = 0; k < spokes; k++) {
        const a = ang + (k + 0.5) * TAU / spokes;
        dot(cx + Math.cos(a) * (rimR - 1.2) - 0.5, cy + Math.sin(a) * (rimR - 1.2) - 0.5, CHROME[15]);
      }
    }, INK);
  }
  function shadow(cx, cy, rx) {
    ell(cx, cy, rx, 4.6, (x, y) => tone(ramp("34304c 454062 585478"), Math.abs(x - cx) / rx * 0.9, x, y));
  }
  // 後ろへ流れる風の線
  function wind(t, lines) {
    for (const [x, y, len, ph] of lines) {
      const u = ((t + ph) % 16) / 16;
      const n = Math.round(len * Math.sin(u * Math.PI));
      if (n < 4) continue;
      const x0 = x + u * 10;
      part(() => rect(x0, y, n, 1, (i, j) => C(i - x0 < n * 0.4 ? "#ffffff" : "#b8dcf4")), C("#3c5c90"));
    }
  }
  // 後輪から舞う土ぼこり
  function dust(t, x, y) {
    const S = ramp("b0a4ac ccc0c4 e4dcdc f6f2f0");
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24) / 24, r = (2 + u * 5) * Math.min(1, (1 - u) * 2.5);
      if (r < 1.3) continue;
      const px = x + u * 9, py = y - u * 9;
      part(() => ell(px, py, r, r * 0.85, ball(px, py, r + 0.6, r + 0.6, S)), C("#5c5064"));
    }
  }
  const YELLOW = ramp("6a3204 985406 c87c08 eea40c ffc618 ffe23c fff69c");
  const GRAVEL = ramp("3a3440 58505a 7a706e 9c9284 bcb29c dcd4bc");
  const STEEL = ramp("181828 2a2c40 40445c 5c627c 848ca4 b4bcd0");
  let cab = null, bed = null, chassis = null;
  function frame() {
    part(() => rect(14, 104, 138, 10, (x, y) => tone(STEEL, y < 106 ? 0.9 : 0.46 - (y - 106) / 30, x, y)), INK);
    // 排気管
    part(() => {
      rect(61, 38, 7, 68, tube(61, 68, CHROME));
      rect(59, 36, 11, 4, tube(59, 70, STEEL));
      for (let y = 58; y < 92; y += 6) rect(61, y, 7, 2, CHROME[5]);
    }, INK);
    // 燃料タンク
    part(() => {
      rect(54, 110, 20, 15, (x, y) => tone(CHROME, 0.9 - (y - 110) / 20, x, y));
      rect(58, 110, 2, 15, STEEL[5]);
      rect(69, 110, 2, 15, STEEL[5]);
      rect(62, 108, 4, 2, CHROME[12]);
    }, INK);
  }
  function cabin() {
    part(() => poly(round([[9, 106, 1], [9, 84], [13, 74], [20, 51], [28, 45], [56, 45], [59, 51], [59, 106, 1], [52, 106, 1], [48, 98], [32, 92], [16, 98], [12, 106, 1]]),
      paint(YELLOW, 45, 78, 108)), INK);
    glass([[23, 55], [28, 51], [35, 51], [35, 74], [17, 74]]);
    glass([[39, 51], [53, 51], [53, 74], [39, 74]]);
    part(() => rect(39, 51, 2, 23, YELLOW[5]), INK);
    line(37, 77, 37, 98, YELLOW[3]);
    line(38, 77, 38, 98, YELLOW[17]);
    line(56, 50, 56, 100, YELLOW[4]);
    part(() => rect(43, 80, 9, 3, (i, j) => tone(CHROME, j === 80 ? 0.95 : 0.5, i, j)), INK);
    // 前面の格子と灯火とバンパー
    part(() => rect(9, 82, 9, 13, (x, y) => tone(CHROME, y % 3 === 0 ? 0.08 : 0.66, x, y)), INK);
    part(() => poly(round([[19, 81], [28, 81], [28, 91], [19, 91]]), face(19, 81, 28, 91, AMBER, 1, 0.55)), INK);
    rect(21, 83, 3, 3, C("#ffffff"));
    part(() => rect(9, 96, 17, 12, (x, y) => (((x + y) % 10 + 10) % 10 < 5 ? tone(STEEL, 0.18, x, y) : tone(YELLOW, y < 98 ? 1 : 0.7, x, y))), INK);
    // ミラー
    part(() => line(15, 62, 22, 70, STEEL[10], 2), INK);
    part(() => poly(round([[9, 55], [17, 55], [17, 69], [9, 69]]), face(9, 55, 17, 69, STEEL, 0.95, 0.3)), INK);
    part(() => rect(28, 40, 20, 5, (x, y) => tone(STEEL, y < 42 ? 0.75 : 0.35, x, y)), INK);
  }
  function load() {
    // 砂利の山
    part(() => {
      poly([[76, 62], [88, 46], [102, 37], [114, 42], [126, 34], [139, 43], [150, 62]], GRAVEL[5]);
      for (let i = 0; i < 120; i++) {
        const x = 78 + hash(i, 21) * 70;
        const top = x < 102 ? 62 - (x - 76) * 0.95 : x < 114 ? 37 + (x - 102) * 0.4 : x < 126 ? 42 - (x - 114) * 0.66 : x < 139 ? 34 + (x - 126) * 0.7 : 43 + (x - 139) * 1.7;
        const y = Math.min(62, top + 2 + hash(21, i) * Math.max(0, 62 - top));
        const r = 2 + hash(i, i) * 2.4;
        part(() => ell(x, y, r, r * 0.82, ball(x, y, r + 0.7, r + 0.7, GRAVEL)), C("#3c3444"));
      }
    }, INK);
    // 荷台
    part(() => poly([[71, 58], [153, 58], [147, 100], [80, 100]], paint(YELLOW, 40, 58, 104)), INK);
    part(() => {
      rect(69, 55, 85, 7, (x, y) => tone(YELLOW, (y < 57 ? 0.98 : y < 60 ? 0.7 : 0.42) - (x - 82) / 700, x, y));
    }, INK);
    // 運転席を守るひさし
    part(() => {
      poly([[79, 55], [72, 43], [72, 39], [85, 39], [94, 55]], face(72, 39, 90, 55, YELLOW, 0.92, 0.5));
    }, INK);
    for (const x of [89, 104, 119, 134]) {
      part(() => {
        poly([[x, 64], [x + 7, 64], [x + 6, 95], [x + 1, 95]], (i, j) => tone(YELLOW, i < x + 2 ? 0.9 : i > x + 4 ? 0.34 : 0.62, i, j));
      }, C("#7a4406"));
    }
    part(() => rect(80, 96, 68, 5, (x, y) => tone(STEEL, y < 98 ? 0.8 : 0.36, x, y)), INK);
    part(() => rect(146, 88, 7, 8, face(146, 88, 153, 96, LENS, 0.95, 0.4)), INK);
    for (const x of [83, 95, 111, 127, 143]) dot(x, 59, YELLOW[3]);
  }
  function fender(x0, x1) {
    part(() => poly(round([[x0, 113], [x0 + 5, 103], [x0 + 12, 100], [x1 - 12, 100], [x1 - 5, 103], [x1, 113, 1], [x1 - 5, 113, 1], [x1 - 11, 105], [x0 + 11, 105], [x0 + 5, 113, 1]]), face(x0, 100, x0, 113, STEEL, 0.9, 0.3)), INK);
  }
  function draw(t) {
    if (!cab) { chassis = bake(frame); cab = bake(cabin); bed = bake(load); }
    shadow(82, 143, 74);
    blit(chassis);
    const b = Math.round(Math.sin(t / 24 * TAU) * 2);
    blit(bed, 0, b);
    shine(YELLOW, -10 + t * 5, 56 + b, 99 + b, 8, 4);
    const j = t % 12 < 6 ? 0 : 1;
    blit(cab, 0, j);
    // 黄色の回転灯
    const k = t % 12;
    part(() => {
      poly(round([[33, 40, 1], [33, 34], [36, 31], [40, 31], [43, 34], [43, 40, 1]]), (x, y) => tone(AMBER, 0.52 + (Math.abs(x - 33 - k) < 2.5 ? 0.46 : 0) - (y - 31) / 40, x, y));
    }, INK);
    if (k >= 3 && k < 9) {
      part(() => {
        line(29, 34, 24, 32, AMBER[12], 2);
        line(46, 34, 51, 32, AMBER[12], 2);
        line(38, 27, 38, 23, AMBER[12], 2);
      }, C("#8a4a06"));
    }
    // 排気の煙
    const S = ramp("8c88a0 aca8bc ccc8d6 e8e6ee");
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 8) % 24) / 24, r = (2.6 + u * 4.6) * Math.min(1, (1 - u) * 3);
      if (r < 1.3) continue;
      const x = 65 + u * 14, y = 31 - u * 15;
      part(() => ell(x, y, r, r * 0.86, ball(x, y, r + 0.6, r + 0.6, S)), C("#565070"));
    }
    fender(10, 54);
    const a = -t / 48 * TAU * 2;
    for (const x of [32, 97, 134]) tire(x, 123, 19.5, a, 6, 10, YELLOW);
    fender(73, 121);
    fender(111, 155);
    dust(t, 140, 137);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    stage.fill(0);
    draw(t);
    show();
    return canvas;
  };
})();
return veh_dump_truck_yellow_hi;
}
]);
