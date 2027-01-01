window.pixelBatch("9841-hi",[
function(){
const veh_excavator_yellow_hi = (() => {
  // 黄色いショベルカー　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }

  const YEL = R("7a3a0c b46a0e e39a14 ffc426 ffe35a fff6b4");
  const IRON = R("16101e 2a2336 453d58 6a6282 a29db8");
  const STEEL = R("48465f 7b7c99 b7bdd4 eef1fb");
  const GLASS = R("172e55 27588c 4795c6 93d2ee e6fbff");
  const DIRT = R("4a2616 744020 a2632e cf9450 ecc27c");

  // 履帯の外周上の点
  function belt(s, r) {
    const L = 60, A = Math.PI * 14, T = 2 * L + 2 * A;
    s = ((s % T) + T) % T;
    if (s < L) return [31 + s, 132 - r];
    if (s < L + A) { const a = -Math.PI / 2 + (s - L) / 14; return [91 + Math.cos(a) * r, 132 + Math.sin(a) * r]; }
    if (s < 2 * L + A) return [91 - (s - L - A), 132 + r];
    const a = Math.PI / 2 + (s - 2 * L - A) / 14;
    return [31 + Math.cos(a) * r, 132 + Math.sin(a) * r];
  }
  function crawler(t) {
    part(() => cap(31, 132, 91, 132, 14, 14, IRON));
    const pitch = (120 + Math.PI * 28) / 16;
    for (let i = 0; i < 16; i++) {
      const s = i * pitch + (t % 12) * pitch / 12;
      const a = belt(s - 2, 14.5), b = belt(s + 2, 14.5);
      part(() => cap(a[0], a[1], b[0], b[1], 2.6, 2.6, IRON, { spec: 0.5 }), 1, 0);
    }
    part(() => cap(31, 132, 91, 132, 10.5, 10.5, R("120c18 1e1828 2c2539")), "#120c18", 0);
    for (const [x, y, r, n] of [[31, 132, 9.5, 4], [91, 132, 9.5, 4], [47, 136, 5.5, 2], [61, 136, 5.5, 2], [75, 136, 5.5, 2]]) {
      part(() => ell(x, y, r, r, STEEL, { spec: 0.6 }));
      ell(x, y, r * 0.62, r * 0.62, R("1c1628 2e2840 484060"));
      const a = (t % 12) / 12 * TAU / n;
      for (let k = 0; k < n; k++) line(x, y, x + Math.cos(a + k * TAU / n) * r * 0.75, y + Math.sin(a + k * TAU / n) * r * 0.75, STEEL[5], r > 6 ? 2 : 1);
      disc(x, y, r * 0.28, YEL[5]);
      px(x - 1, y - 1, "#ffffff");
    }
    rect(44, 120, 38, 2, IRON[6]);
  }
  function house() {
    blit(sprite("house", () => {
      part(() => { poly([[34, 109], [88, 109], [91, 119], [31, 119]], IRON); });
      for (let x = 38; x < 88; x += 6) { rect(x, 112, 2, 2, STEEL[5]); px(x, 112, "#ffffff"); }
      // 後ろの手すり
      part(() => { path([[19, 86], [20, 79], [42, 79], [43, 85]], STEEL[6], 2); line(31, 79, 31, 85, STEEL[5], 2); });
      part(() => poly([[19, 89], [25, 83], [86, 83], [93, 90], [93, 108], [89, 112], [22, 112], [15, 105], [15, 96]], YEL, { base: 0.58 }));
      line(25, 85, 84, 85, YEL[8]);
      line(45, 87, 45, 108, YEL[1]); line(46, 87, 46, 108, YEL[7]);
      line(68, 87, 68, 108, YEL[1]); line(69, 87, 69, 108, YEL[7]);
      // 通気口
      for (let i = 0; i < 5; i++) {
        rect(23, 89 + i * 3, 17, 1, "#5a2c08"); rect(23, 90 + i * 3, 17, 1, YEL[7]);
      }
      part(() => rect(52, 93, 10, 4, IRON[3]), "#5a2c08", 0);
      rect(53, 94, 6, 1, STEEL[7]);
      part(() => ell(79, 93, 4, 4, STEEL, { spec: 1 }), "#5a2c08");
      px(79, 93, IRON[2]); px(80, 93, IRON[2]);
      // 警戒しま
      for (let y = 104; y <= 109; y++) {
        for (let x = 19; x <= 89; x++) px(x, y, (x + y) % 10 < 5 ? IRON[2] : (y < 106 ? YEL[6] : YEL[5]));
      }
      rect(19, 103, 71, 1, YEL[1]);
      for (const x of [22, 43, 71, 87]) { px(x, 87, YEL[1]); px(x + 1, 87, YEL[8]); px(x, 100, YEL[1]); px(x + 1, 100, YEL[8]); }
      part(() => rect(16, 97, 4, 6, "#d8302c"), "#4a1008", 0);
      px(17, 98, "#ffb0a0"); px(17, 99, "#ff7058");
      // 排気管
      part(() => cap(27, 82, 27, 66, 3.4, 3.4, IRON, { spec: 0.8 }));
      part(() => poly([[22, 62], [32, 62], [32, 67], [22, 67]], IRON));
      rect(23, 72, 9, 2, STEEL[5]);
    }, 0));
  }
  function cab(t) {
    blit(sprite("cab", () => {
      part(() => poly([[45, 84], [46, 54], [52, 47], [78, 47], [86, 55], [91, 66], [91, 84]], YEL, { base: 0.6 }));
      part(() => poly([[51, 53], [76, 53], [83, 60], [86, 68], [86, 79], [51, 79]], (x, y) => {
        const d = x + y - 118;
        let l = 0.72 - (y - 53) / 45;
        if ((d > 0 && d < 7) || (d > 11 && d < 14)) l += 0.32;
        return tone(GLASS, l, x, y);
      }), "#4a2408");
      // 座席とレバー
      ell(59, 69, 4.5, 8, R("12203c 1c345a 2a4c76"));
      rect(56, 74, 13, 5, "#1c2c4e");
      line(72, 78, 76, 68, "#152440", 2); disc(76, 67, 2, "#e8503c");
      line(54, 56, 62, 56, "#ffffff"); line(54, 57, 54, 62, "#ffffff");
      part(() => rect(66, 53, 3, 27, YEL[5]), "#4a2408", 0);
      rect(66, 53, 1, 27, YEL[7]);
      line(48, 55, 48, 82, YEL[7]);
      part(() => rect(87, 70, 2, 9, IRON[2]), 0, 0);
      part(() => poly([[49, 43], [80, 43], [83, 48], [47, 48]], IRON));
      rect(52, 44, 25, 1, STEEL[5]);
    }, 0));
    const on = t % 12 < 6;
    part(() => poly([[59, 43], [60, 37], [63, 35], [67, 37], [68, 43]], on ? R("d85a10 ff8a1c ffc040 ffee90") : R("6a2408 9a3c0c c05a14 e08830")));
    px(61, 38, "#ffffff");
    if (on) { spark(54, 36, 3, "#ffb030"); spark(73, 36, 3, "#ffb030"); }
  }
  function smoke(t) {
    for (let k = 0; k < 3; k++) {
      const d = (t + k * 16) % 48;
      if (d > 40) continue;
      const x = 27 - d * 0.26 + Math.sin(d * 0.3 + k) * 2, y = 57 - d * 0.72, r = 2.5 + d / 8 - Math.max(0, d - 30) * 0.4;
      part(() => {
        ell(x, y, r, r * 0.9, R("8b88a4 b6b4c9 dddce8 fbfbff"));
        ell(x + r * 0.6, y + r * 0.3, r * 0.6, r * 0.6, R("8b88a4 b6b4c9 dddce8 fbfbff"));
      }, "#5c5878", 0);
    }
  }
  function armPose(t) {
    const lift = wave(t);
    const a1 = -0.92 - 0.17 * lift, a2 = 1.18 - 0.2 * lift;
    const P = [86, 103];
    const M = [P[0] + Math.cos(a1 - 0.25) * 28, P[1] + Math.sin(a1 - 0.25) * 28];
    const E = [P[0] + Math.cos(a1) * 50, P[1] + Math.sin(a1) * 50];
    const W = [E[0] + Math.cos(a2) * 40, E[1] + Math.sin(a2) * 40];
    return { lift, P, M, E, W };
  }
  function ram(a, b) {
    const mx = a[0] + (b[0] - a[0]) * 0.55, my = a[1] + (b[1] - a[1]) * 0.55;
    part(() => cap(mx, my, b[0], b[1], 1.8, 1.8, STEEL, { spec: 1.2 }));
    part(() => cap(a[0], a[1], mx, my, 3.4, 3.4, IRON, { spec: 0.6 }));
    disc(mx, my, 2, STEEL[6]);
  }
  function pin(p, r) {
    part(() => ell(p[0], p[1], r, r, STEEL, { spec: 1.2 }), IRON[0]);
    disc(p[0], p[1], r * 0.35, IRON[1]);
    px(p[0] - 1, p[1] - 1, "#ffffff");
  }
  function arm(t) {
    const { lift, P, M, E, W } = armPose(t);
    ram([97, 110], [M[0] + 5, M[1] + 2]);
    part(() => {
      cap(P[0], P[1], M[0], M[1], 7.5, 8, IRON, { spec: 0.7 });
      cap(M[0], M[1], E[0], E[1], 8, 5.5, IRON, { spec: 0.7 });
      line(P[0] - 4, P[1] - 4, M[0] - 5, M[1] - 3, STEEL[3]);
      line(M[0] - 3, M[1] - 5, E[0] - 2, E[1] - 4, STEEL[3]);
      for (let k = 1; k < 4; k++) {
        const x = M[0] + (E[0] - M[0]) * k / 4, y = M[1] + (E[1] - M[1]) * k / 4;
        disc(x, y, 1.2, IRON[1]); px(x - 1, y - 1, STEEL[6]);
      }
    });
    ram([M[0] + 6, M[1] - 7], [E[0] + (W[0] - E[0]) * 0.3 + 5, E[1] + (W[1] - E[1]) * 0.3 - 3]);
    part(() => {
      cap(E[0], E[1], W[0], W[1], 6, 4, IRON, { spec: 0.7 });
      line(E[0] - 4, E[1] + 1, W[0] - 3, W[1], STEEL[3]);
    });
    const r = 0.3 * lift, cs = Math.cos(r), sn = Math.sin(r);
    const q = (x, y) => [W[0] + x * cs - y * sn, W[1] + x * sn + y * cs];
    part(() => {
      poly([q(-4, -4), q(5, -3), q(13, 6), q(15, 15), q(9, 23), q(-2, 24), q(-14, 21), q(-9, 10)], IRON, { base: 0.5 });
      poly([q(-6, 9), q(0, 4), q(9, 8), q(10, 16), q(6, 19), q(-10, 18)], R("120c1a 2a2338 453d58"), { base: 0.5 });
      path([q(5, -3), q(13, 6), q(15, 15), q(9, 23)], STEEL[5]);
      line(q(-14, 21)[0], q(-14, 21)[1], q(9, 23)[0], q(9, 23)[1], STEEL[3], 2);
    });
    for (const x of [-13, -6, 1]) part(() => poly([q(x, 22), q(x + 5, 23), q(x - 1, 30)], STEEL, { edge: 1, base: 0.75 }), IRON[0], 0);
    for (const [x, y] of [[6, 4], [10, 14]]) { const p = q(x, y); disc(p[0], p[1], 1.2, STEEL[5]); }
    pin(P, 5.5); pin(E, 5); pin(W, 3.8);
    if (lift > -0.35) {
      for (let k = 0; k < 5; k++) {
        const d = (t + k * 5) % 12, x = W[0] - 10 + k * 4 + Math.sin(k * 3), y = W[1] + 29 + d * 1.7 + (k % 2) * 3;
        if (y < 143) part(() => ell(x, y, k % 2 ? 2 : 1.4, 1.6, DIRT), "#3a1c10", 0);
      }
    }
  }
  function soil() {
    blit(sprite("soil", () => {
      part(() => poly([[108, 148], [115, 141], [122, 140], [128, 135], [136, 138], [143, 142], [151, 148]], DIRT, { base: 0.5, tex: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.5 }));
      for (let i = 0; i < 16; i++) {
        const x = 113 + hash(i, 4) * 32, y = 141 + hash(i, 9) * 6;
        ell(x, y, 1.6, 1.2, DIRT);
      }
    }, 0));
  }
  function scene(t) {
    soil();
    smoke(t);
    part(() => { house(); }, 1);
    part(() => cab(t), 1, 0);
    crawler(t);
    arm(t);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_excavator_yellow_hi;
},
function(){
const veh_red_motorcycle_hi = (() => {
  // 赤いオートバイ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function tube(p, r0, r1, m, o) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, o);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }

  const RED = R("560818 93101e d11d26 f7443a ff8a6e ffd2c0");
  const CHR = R("343148 66668a a4aac6 dde3f2 ffffff");
  const TIRE = R("0f0c15 1e1a27 332e3e 524c62");
  const ENG = R("1c1826 332e42 514c66 7a7592");
  const LEA = R("110d17 221d2c 3a3448 5e5670");

  function wheel(cx, cy, t) {
    part(() => ell(cx, cy, 27, 27, TIRE, { spec: 0.4 }));
    const rot = (t % 12) / 12 * TAU / 5;
    // 路面をつかむ溝
    for (let k = 0; k < 20; k++) {
      const a = rot + k * TAU / 20;
      line(cx + Math.cos(a) * 23, cy + Math.sin(a) * 23, cx + Math.cos(a + 0.12) * 26.5, cy + Math.sin(a + 0.12) * 26.5, TIRE[Math.sin(a) + Math.cos(a) < 0 ? 7 : 4]);
    }
    part(() => ell(cx, cy, 18.5, 18.5, CHR, { spec: 0.8 }), "#0c0912", 0);
    part(() => ell(cx, cy, 15.5, 15.5, R("110d18 1d1927 2b2637")), CHR[2], 0);
    for (let k = 0; k < 5; k++) {
      const a = rot + k * TAU / 5;
      for (const s of [-0.13, 0.13]) {
        line(cx + Math.cos(a) * 4, cy + Math.sin(a) * 4, cx + Math.cos(a + s) * 16, cy + Math.sin(a + s) * 16, CHR[s < 0 ? 7 : 4], 2);
      }
    }
    part(() => ell(cx, cy, 8.5, 8.5, R("55536c 8a8ca6 c4cadc f4f6ff"), { spec: 0.6 }), "#1d1927", 0);
    for (let k = 0; k < 10; k++) {
      const a = rot + k * TAU / 10;
      px(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, "#3a354a");
    }
    part(() => ell(cx, cy, 3.5, 3.5, CHR, { spec: 1 }), "#1d1927");
    part(() => poly([[cx - 10, cy - 7], [cx - 4, cy - 11], [cx - 1, cy - 7], [cx - 7, cy - 3]], RED, { edge: 1 }), "#2a040c", 0);
  }
  function lower() {
    return sprite("lower", () => {
      part(() => cap(40, 112, 76, 102, 4.5, 6, ENG, { spec: 0.5 }));
      part(() => cap(50, 86, 44, 108, 3, 3, ENG));
      for (let i = 0; i < 6; i++) line(45 + i * -0.9, 90 + i * 3, 54 - i * 0.9, 92 + i * 3, CHR[i % 2 ? 7 : 5], 2);
      // 奥側のフォーク
      part(() => cap(118, 110, 102, 66, 2.6, 2.6, R("2c2a40 55546e 8a8ea8")));
    }, 0);
  }
  function engine() {
    return sprite("engine", () => {
      part(() => tube([[104, 68], [94, 92], [90, 108], [78, 114]], 3.2, 3.2, RED, { spec: 0.8 }));
      part(() => poly([[60, 88], [68, 82], [94, 82], [101, 95], [94, 114], [84, 119], [68, 119], [58, 105]], ENG, { base: 0.46 }));
      part(() => poly([[66, 84], [79, 80], [82, 98], [69, 101]], ENG, { base: 0.6 }), "#120e1a");
      part(() => poly([[81, 80], [93, 83], [98, 96], [85, 100]], ENG, { base: 0.56 }), "#120e1a");
      for (let i = 0; i < 5; i++) {
        line(67, 87 + i * 3, 80, 83 + i * 3, ENG[8]); line(67, 88 + i * 3, 80, 84 + i * 3, ENG[0]);
        line(83, 83 + i * 3, 95, 87 + i * 3, ENG[7]); line(83, 84 + i * 3, 95, 88 + i * 3, ENG[0]);
      }
      part(() => ell(76, 108, 11, 10.5, CHR, { spec: 1 }), "#120e1a");
      ell(76, 108, 6.5, 6, R("3a354a 6a6684 a4a2bc"));
      ell(76, 108, 2.5, 2.5, CHR);
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.3; px(76 + Math.cos(a) * 8.5, 108 + Math.sin(a) * 8, "#2a2638"); }
      part(() => ell(92, 109, 5, 5, CHR, { spec: 1 }), "#120e1a");
      disc(92, 109, 1.5, ENG[1]);
      part(() => tube([[70, 78], [72, 96], [74, 114]], 2.6, 2.6, RED, { spec: 0.6 }), 1, 0);
      // 排気管とマフラー
      part(() => tube([[95, 91], [103, 102], [99, 117], [84, 123], [66, 121]], 3.4, 3.6, CHR, { spec: 1.2 }));
      line(100, 104, 98, 115, "#c08850"); line(97, 117, 88, 122, "#8a90d0");
      part(() => cap(64, 120, 24, 105, 5.6, 8, CHR, { spec: 1.4 }));
      line(62, 117, 24, 100, "#ffffff");
      line(62, 123, 24, 111, CHR[1], 2);
      for (const k of [0.25, 0.75]) {
        const x = 64 - 40 * k, y = 120 - 15 * k;
        line(x + 2, y - 7, x - 2, y + 7, ENG[3], 2); line(x + 4, y - 6, x, y + 7, "#ffffff");
      }
      part(() => ell(22, 104.5, 4.5, 8, ENG, { a: -0.35 }), "#0c0912");
      ell(21.5, 104.5, 2.2, 4.5, "#07050b", { a: -0.35 });
      part(() => rect(66, 124, 12, 3, ENG[2]), "#0c0912", 0);
    }, 0);
  }
  function body() {
    return sprite("body", () => {
      part(() => tube([[104, 66], [88, 76], [68, 80], [46, 78]], 3.2, 2.8, RED, { spec: 0.8 }));
      // 後ろのカウル
      part(() => poly(spline([[12, 66], [24, 66], [40, 72], [58, 77], [62, 84], [46, 85], [28, 82], [16, 76], [12, 66]], 5), RED, { base: 0.58 }));
      line(17, 69, 38, 74, RED[7]); line(38, 74, 52, 78, RED[6]);
      line(24, 78, 44, 82, CHR[6]); line(24, 79, 44, 83, CHR[3]);
      part(() => cap(22, 80, 14, 94, 2, 2, ENG));
      part(() => rect(9, 93, 9, 6, "#f2f4fa"), "#26202e");
      rect(11, 95, 5, 1, "#4a5878"); rect(11, 97, 3, 1, "#4a5878");
      // シート
      part(() => poly(spline([[26, 64], [36, 62], [46, 67], [56, 73], [68, 70], [76, 74], [72, 81], [56, 83], [42, 76], [28, 70], [26, 64]], 5), LEA, { base: 0.5 }));
      line(29, 65, 38, 65, LEA[8]); line(38, 65, 52, 74, LEA[6]); line(52, 74, 68, 72, LEA[7]);
      for (let x = 34; x < 66; x += 4) px(x, 69 + Math.min(9, (x - 34) * 0.5), "#8a8298");
      // 燃料タンク
      part(() => poly(spline([[66, 73], [70, 62], [81, 54], [95, 54], [104, 60], [110, 70], [104, 78], [92, 83], [76, 84], [66, 73]], 6), (x, y) => {
        const u = (x - 88) / 24, v = (y - 68) / 17;
        let l = 0.56 - 0.22 * u - 0.42 * v;
        if (v > 0.55 && u > -0.3) l += 0.12;
        const band = y - (59 + (x - 86) * (x - 86) * 0.016);
        if (band > -1 && band < 2.2 && x > 75 && x < 96) l = band < 1 ? 1 : 0.85;
        return tone(RED, l, x, y);
      }));
      curve([[68, 75], [82, 72], [96, 74], [108, 69]], CHR[7]);
      curve([[68, 76], [82, 73], [96, 75], [108, 70]], CHR[3]);
      part(() => ell(76, 78, 7, 4.5, LEA, { a: -0.15 }), "#3a040e", 0);
      line(72, 76, 79, 75, LEA[7]);
      line(97, 59, 101, 62, "#ffffff", 2);
      part(() => ell(87, 55, 5, 2.5, CHR, { spec: 1 }), "#3a040e");
      part(() => poly([[66, 83], [80, 85], [78, 91], [68, 90]], ENG, { base: 0.4 }));
      // 前のフォーク
      part(() => cap(124, 112, 112, 78, 3.2, 3.2, CHR, { spec: 1.4 }));
      part(() => cap(112, 80, 103, 55, 4.8, 4.8, ENG, { spec: 0.8 }));
      rect(106, 70, 7, 2, CHR[6]);
      part(() => ell(124, 112, 4, 4, CHR, { spec: 1 }), "#17121f");
      const fender = [];
      for (let a = -2.5; a <= -0.62; a += 0.235) fender.push([124 + Math.cos(a) * 31, 112 + Math.sin(a) * 31]);
      part(() => tube(fender, 3, 3.6, RED, { spec: 0.9 }));
      curve(fender.map(p => [p[0] - 1, p[1] - 2]), RED[7]);
      // ヘッドライトとハンドル
      part(() => poly(spline([[102, 62], [110, 56], [120, 60], [122, 72], [114, 80], [104, 76], [102, 62]], 5), RED, { base: 0.6 }));
      part(() => ell(119, 68, 6.5, 9, CHR, { spec: 1 }), "#2a040c");
      part(() => ell(120.5, 68, 4.5, 7, R("c8780c ffc228 ffe86a fffbd0"), { spec: 1.5 }), "#6a3a08", 0);
      rect(118, 63, 2, 4, "#ffffff");
      line(107, 59, 116, 59, RED[7]);
      part(() => ell(103, 52, 6, 4, CHR, { spec: 1 }), "#17121f");
      line(103, 52, 106, 50, "#d02830"); disc(102, 53, 1, "#26202e");
      part(() => tube([[108, 60], [101, 47], [94, 44]], 2, 2, CHR, { spec: 1 }));
      part(() => cap(85, 43, 95, 45, 3.6, 3.6, LEA, { spec: 0.6 }));
      for (let x = 86; x < 94; x += 3) line(x, 40, x, 46, "#0c0912");
      part(() => line(100, 48, 108, 36, ENG[4], 2));
      part(() => ell(111, 33, 8, 5.5, ENG, { a: -0.25, spec: 1 }), "#0c0912");
      ell(112, 33.5, 5.5, 3.5, R("3a6a9c 72b0dc c8ecff"), { a: -0.25 });
      line(109, 33, 112, 31, "#ffffff");
      part(() => ell(108, 81, 3.5, 2.5, R("a04808 ff8a18 ffd060")), "#3a1404");
    }, 0);
  }
  function scene(t) {
    const d = t % 4 < 2 ? 0 : 1;
    // 風切り線
    for (let k = 0; k < 3; k++) {
      const x = 46 - ((t + k * 8) % 24) * 1.4, y = 38 + k * 9;
      line(x, y, x + 10 + k * 3, y, k === 1 ? "#6fb4f0" : "#a8d6fa", 1);
    }
    wheel(40, 112, t);
    blit(lower());
    wheel(124, 112, t);
    part(() => blit(engine(), 0, d), 1);
    part(() => blit(body(), 0, d), 1);
    if (t % 16 < 8) {
      part(() => poly([[8, 66], [14, 67], [15, 74], [9, 73]], "#ff4a3c"), "#5a0810", 0);
      px(10, 68 + d, "#ffd0c0"); spark(11, 69 + d, 2, "#ff6050");
    } else part(() => poly([[8, 66], [14, 67], [15, 74], [9, 73]], "#a81420"), "#3a040e", 0);
    const p = (t % 8) * 1.3;
    part(() => ell(18 - p * 0.5, 112 + p * 0.3, 2.5 + p * 0.25, 2 + p * 0.2, R("8b88a4 c4c2d6 f4f4fc")), "#6a6684", 0);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_red_motorcycle_hi;
},
function(){
const veh_electric_scooter_hi = (() => {
  // 電動キックボード　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function tube(p, r0, r1, m, o) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, o);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const BODY = R("0e0b14 1c1826 312b40 4d4664 7a7394");
  const BLUE = R("0b2a66 0f55b8 1b8cf0 52c4ff c4f2ff");
  const CHR = R("343148 66668a a4aac6 dde3f2 ffffff");
  const TIRE = R("0f0c15 1e1a27 332e3e 524c62");

  function wheel(cx, cy, t) {
    part(() => ell(cx, cy, 17, 17, TIRE, { spec: 0.5 }));
    part(() => ell(cx, cy, 11.5, 11.5, CHR, { spec: 0.8 }), "#0c0912", 0);
    ell(cx, cy, 9.5, 9.5, R("110d18 1d1927 2b2637"));
    const a = (t % 8) / 8 * TAU / 6;
    for (let k = 0; k < 6; k++) {
      const b = a + k * TAU / 6;
      line(cx, cy, cx + Math.cos(b) * 9, cy + Math.sin(b) * 9, CHR[k % 2 ? 5 : 7], 2);
      px(cx + Math.cos(b + 0.4) * 14.5, cy + Math.sin(b + 0.4) * 14.5, TIRE[8]);
      px(cx + Math.cos(b + 0.55) * 14.5, cy + Math.sin(b + 0.55) * 14.5, TIRE[6]);
    }
    for (let k = 0; k < 40; k++) {
      const b = k * TAU / 40;
      px(cx + Math.cos(b) * 11, cy + Math.sin(b) * 11, Math.sin(b) + Math.cos(b) < -0.4 ? BLUE[8] : BLUE[5]);
    }
    part(() => ell(cx, cy, 4.5, 4.5, BLUE, { spec: 1 }), "#0c0912");
    disc(cx, cy, 1.4, CHR[7]);
  }
  function frame() {
    return sprite("frame", () => {
      // 後ろの泥よけと反射板
      const fender = [];
      for (let a = -2.75; a <= -1.05; a += 0.17) fender.push([34 + Math.cos(a) * 21.5, 130 + Math.sin(a) * 21.5]);
      part(() => tube(fender, 2.4, 3.2, BODY, { spec: 0.9 }));
      part(() => poly([[11, 119], [17, 117], [19, 125], [13, 126]], R("6a0810 c01824 ff4838 ffb0a0")), "#2a040c");
      part(() => cap(34, 130, 54, 124, 3.4, 4.5, BODY, { spec: 0.6 }));
      // スタンド
      part(() => cap(63, 130, 56, 145, 2.2, 1.8, CHR, { spec: 1 }));
      part(() => rect(51, 145, 9, 3, BODY[5]), 1, 0);
      // 足を乗せる台
      part(() => poly([[46, 117], [103, 117], [111, 125], [106, 133], [53, 133], [45, 125]], BODY, { base: 0.56 }));
      part(() => poly([[49, 115], [99, 115], [106, 121], [52, 121]], (x, y) => {
        const h = hash(x, y);
        return tone(BODY, (y < 117 ? 0.5 : 0.24) + (h > 0.86 ? 0.3 : h < 0.1 ? -0.15 : 0), x, y);
      }), "#0c0912", 0);
      part(() => poly([[51, 125], [104, 125], [102, 129], [54, 129]], (x, y) => tone(BLUE, y < 126 ? 0.95 : y < 128 ? 0.62 : 0.3, x, y)), "#06163a", 0);
      for (const x of [55, 100]) { disc(x, 123, 1.4, CHR[6]); px(x - 1, 122, "#ffffff"); }
      // 首の付け根
      part(() => tube([[103, 124], [110, 117], [113, 104]], 5.5, 5, BODY, { spec: 0.8 }));
      // 前のフォークと泥よけ
      const front = [];
      for (let a = -2.15; a <= -0.65; a += 0.19) front.push([125 + Math.cos(a) * 21, 130 + Math.sin(a) * 21]);
      part(() => tube(front, 2.6, 2.2, BODY, { spec: 0.9 }));
      part(() => cap(112, 104, 125, 130, 3.6, 3, CHR, { spec: 1.2 }));
      part(() => ell(125, 130, 2.8, 2.8, BODY), "#0c0912");
      // 支柱
      part(() => cap(113, 104, 101, 31, 4.8, 3.8, BODY, { spec: 1 }));
      line(109, 98, 99, 38, BODY[8]);
      for (const [y, h] of [[92, 8], [60, 4]]) {
        const x = 113 - (104 - y) * 12 / 73;
        part(() => cap(x, y, x - h * 0.16, y - h, 5.2, 5.2, BLUE, { spec: 1.2 }), "#06163a", 0);
      }
      part(() => cap(114, 104, 111, 94, 6.4, 6.4, BODY, { spec: 0.6 }), "#0c0912");
      part(() => rect(115, 96, 5, 7, CHR[5]), "#0c0912");
      rect(116, 97, 1, 5, "#ffffff");
      // 配線
      curve([[96, 36], [90, 52], [96, 82], [108, 106], [118, 116]], "#17121f", 2);
      // ハンドル
      part(() => cap(82, 33, 120, 28, 3, 3, CHR, { spec: 1.2 }));
      part(() => cap(79, 33.5, 91, 32, 4.8, 4.8, BODY, { spec: 0.8 }));
      part(() => cap(113, 29, 123, 27.5, 4.4, 4.4, BODY, { spec: 0.8 }));
      for (const x of [81, 84, 87]) line(x, 30, x + 1, 36, "#0c0912");
      part(() => disc(78, 34, 3.4, BLUE[5]), "#06163a", 0);
      px(77, 33, "#ffffff");
      part(() => disc(124, 27, 3, BLUE[5]), "#06163a", 0);
      part(() => tube([[94, 35], [90, 42], [82, 43]], 1.6, 1.4, CHR));
      part(() => poly([[93, 21], [108, 19], [111, 31], [96, 34]], BODY, { base: 0.6 }));
      part(() => poly([[96, 23], [106, 22], [108, 29], [98, 30]], "#0a3a78"), "#0c0912", 0);
      // 前照灯
      part(() => poly(spline([[104, 44], [112, 42], [117, 47], [116, 56], [108, 58], [104, 52], [104, 44]], 4), BODY, { base: 0.62 }));
      part(() => ell(115, 50, 3.6, 6.6, R("ffd860 fff2a8 fffbe0 ffffff")), "#5a4410", 0);
    }, 0);
  }
  function beam(x0, y0, x1, y1, t, len) {
    const n = Math.hypot(x1 - x0, y1 - y0);
    for (let i = 0; i < n * len; i++) {
      const k = ((i - t * 2) % 12 + 12) % 12;
      if (k > 7) continue;
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      const c = i < n * 0.35 ? "#fff6b0" : i < n * 0.7 ? "#ffd848" : "#f4b428";
      px(x, y, c); if (i < n * 0.6) px(x, y + 1, c);
    }
  }
  function scene(t) {
    for (let k = 0; k < 4; k++) {
      const x = 62 - ((t * 2 + k * 13) % 48) * 0.9, y = [62, 76, 92, 104][k];
      line(x, y, x + 12 - k, y, k % 2 ? "#58b0f4" : "#a4d8fc");
    }
    part(() => blit(frame()), 1);
    wheel(34, 130, t);
    wheel(125, 130, t);
    // 画面の表示
    for (let i = 0; i < 3; i++) rect(99 + i * 3, 25 + (i === (t >> 3) % 3 ? -1 : 0), 2, 3, i <= (t >> 3) % 3 ? "#8cf4ff" : "#2a86c8");
    const len = 0.88 + 0.12 * wave(t, 2);
    beam(122, 50, 153, 50, t, len);
    beam(121, 44, 146, 31, t, len);
    beam(121, 56, 148, 69, t, len);
    const r = t % 16 < 8 ? 4 : 3;
    spark(117, 47, r, "#ffe86a");
    twinkle(t, 10, 50, 124, "#9ce8ff");
    twinkle(t, 34, 108, 66, "#9ce8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_electric_scooter_hi;
},
function(){
const veh_passenger_jet_hi = (() => {
  // 白い旅客機　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const WHT = R("5a6088 8c98c0 c0cbe4 e8eefa ffffff");
  const BLU = R("0c1f5e 143e9c 1e6ad8 42a2f8 aee2ff");
  const IRON = R("16101e 2c2839 4a4560 747090 a8a4bc");
  const CHR = R("44425c 7a7c9a b4bcd2 e4eaf6 ffffff");
  const GLASS = R("0a1634 14306a 2060a8 58a8e0 d8f6ff");

  function fin() {
    return sprite("back", () => {
      // 奥の水平尾翼と主翼
      part(() => poly([[22, 78], [10, 64], [20, 62], [46, 78]], WHT, { base: 0.32 }));
      part(() => poly([[66, 82], [46, 55], [50, 51], [60, 52], [104, 80]], WHT, { base: 0.38 }));
      line(62, 58, 96, 78, WHT[2]);
      part(() => poly([[46, 55], [44, 46], [50, 46], [60, 52]], BLU, { edge: 1 }));
      // 垂直尾翼
      part(() => poly([[14, 80], [18, 40], [22, 35], [35, 35], [40, 40], [60, 80]], BLU, { base: 0.6 }));
      line(34, 41, 53, 76, BLU[7]);
      line(23, 44, 21, 76, BLU[2]);
      // 尾翼の紋章（輪と風の帯）
      part(() => disc(30, 58, 8, WHT[7]), "#0a1a50", 0);
      disc(30, 58, 5, BLU[5]);
      curve([[23, 62], [29, 55], [34, 54], [39, 49]], WHT[8], 3);
      curve([[25, 66], [32, 62], [40, 60]], "#ffb838", 2);
    }, 0);
  }
  function engine(x, y, r, len, t, far) {
    part(() => {
      cap(x, y, x + len, y, r * 0.78, r, far ? CHR.map(c => dim(c)) : CHR, { spec: 1.2 });
      line(x + len * 0.35, y - r + 2, x + len * 0.35, y + r - 2, CHR[3]);
      line(x + 2, y + 2, x + len - 4, y + 2, BLU[5], 2);
    });
    part(() => ell(x + len + 1, y, r * 0.52, r, CHR, { spec: 1 }), "#1a1830");
    part(() => ell(x + len + 2, y, r * 0.36, r - 2.4, IRON), "#0c0912", 0);
    const a = (t % 8) / 8 * TAU / 5;
    for (let k = 0; k < 5; k++) {
      const b = a + k * TAU / 5;
      line(x + len + 2, y, x + len + 2 + Math.cos(b) * r * 0.32, y + Math.sin(b) * (r - 3), IRON[6]);
    }
    disc(x + len + 2, y, 1.6, CHR[7]);
    part(() => poly([[x + 1, y - r * 0.55], [x - 6, y - r * 0.18], [x - 6, y + r * 0.18], [x + 1, y + r * 0.55]], IRON, { base: 0.7, edge: 1 }), 1, 0);
  }
  function hull() {
    return sprite("hull", () => {
      const top = spline([[12, 72], [22, 72], [44, 75], [80, 73], [118, 73], [136, 77], [148, 85], [153, 91]], 6);
      const low = spline([[153, 91], [148, 99], [134, 105], [104, 107], [68, 107], [44, 101], [24, 85], [12, 72]], 6);
      part(() => poly(top.concat(low), (x, y) => {
        const mid = x < 44 ? 78 + (x - 12) * 0.44 : 91, half = x < 44 ? 6 + (x - 12) * 0.31 : x > 124 ? 17 - (x - 124) * (x - 124) / 90 : 17;
        const n = Math.max(-1, Math.min(1, (y - mid) / half));
        let l = 0.72 - 0.38 * n + 0.22 * Math.sqrt(1 - n * n);
        if (n > 0.86) l += 0.14;
        const stripe = y - (x < 44 ? 88 + (x - 30) * 0.4 : 95);
        if (stripe >= 0 && stripe < 3 && x > 30 && x < 150) return tone(BLU, 0.75 - stripe * 0.16, x, y);
        if (stripe >= 4 && stripe < 5 && x > 34 && x < 148) return BLU[3];
        return tone(WHT, l, x, y);
      }));
      // 扉と継ぎ目
      for (const x of [45, 126]) {
        rect(x, 80, 1, 14, WHT[2]); rect(x + 6, 80, 1, 14, WHT[2]); rect(x + 1, 79, 5, 1, WHT[2]);
        rect(x + 1, 80, 1, 14, WHT[8]); px(x + 4, 87, IRON[4]);
      }
      for (const x of [68, 100]) line(x, 99, x, 105, WHT[3]);
      // 操縦席の窓
      part(() => poly([[134, 79], [140, 80], [148, 87], [146, 89], [134, 87]], (x, y) => tone(GLASS, 0.95 - (y - 79) / 11 - (x - 134) / 40, x, y)), "#26204a", 0);
      line(140, 80, 139, 88, WHT[4]);
      line(135, 81, 137, 81, "#ffffff");
      part(() => ell(152, 92, 1.6, 2, IRON), "#17121f", 0);
    }, 0);
  }
  function jet(t, dy) {
    part(() => blit(fin(), 0, dy), 1);
    // 奥側のエンジン
    part(() => poly([[108, 102 + dy], [118, 102 + dy], [116, 110 + dy], [109, 110 + dy]], WHT, { base: 0.3 }));
    engine(106, 113 + dy, 7, 16, t, true);
    part(() => blit(hull(), 0, dy), 1, 0);
    // 丸窓
    const sx = t * 5 - 40;
    for (let i = 0; i < 9; i++) {
      const x = 56 + i * 8;
      const lit = Math.abs(x - sx) < 9;
      part(() => ell(x, 86 + dy, 2.2, 2.9, lit ? R("3a8ad0 8cd4ff e8fbff ffffff") : GLASS), "#4a5480", 0);
      px(x - 1, 84 + dy, "#ffffff");
    }
    // 機体を走る光
    for (let y = 72; y < 108; y++) {
      const x0 = Math.round(sx - (y - 90) * 0.6);
      for (let x = x0; x < x0 + 5; x++) {
        const i = (y + dy) * N + x;
        if (x > 1 && x < N - 2 && main[i] && (main[i] & 255) > 130 && ((main[i] >>> 16) & 255) > 180) px(x, y + dy, x - x0 > 0 && x - x0 < 4 ? "#ffffff" : "#eef8ff");
      }
    }
    // 手前の水平尾翼
    part(() => poly([[24, 82 + dy], [44, 84 + dy], [20, 102 + dy], [10, 102 + dy]], WHT, { base: 0.58 }));
    line(26, 84 + dy, 13, 100 + dy, WHT[8]);
    part(() => poly([[20, 98 + dy], [14, 104 + dy], [10, 102 + dy], [15, 97 + dy]], BLU, { edge: 1 }));
    // 手前の主翼
    part(() => poly([[74, 95 + dy], [108, 95 + dy], [105, 101 + dy], [70, 134 + dy], [54, 135 + dy], [56, 130 + dy]], WHT, { base: 0.62 }));
    line(106, 97 + dy, 70, 132 + dy, WHT[8]);
    line(104, 96 + dy, 68, 131 + dy, CHR[3]);
    line(78, 99 + dy, 60, 131 + dy, WHT[3]);
    for (const k of [0.25, 0.48]) line(78 - 20 * k, 100 + 31 * k, 84 - 22 * k, 104 + 30 * k + dy, WHT[3]);
    part(() => poly([[54, 135 + dy], [48, 119 + dy], [53, 118 + dy], [70, 134 + dy]], BLU, { edge: 2 }));
    part(() => disc(49, 119 + dy, 1.6, "#ff4838"), "#4a0810", 0);
    if (t % 24 < 4) spark(49, 119 + dy, 4, "#ff6858");
    part(() => poly([[92, 106 + dy], [104, 106 + dy], [100, 113 + dy], [92, 113 + dy]], WHT, { base: 0.4 }));
    engine(79, 119 + dy, 10.5, 24, t, false);
  }
  function scene(t) {
    const dy = Math.round(4 * wave(t));
    // 流れる風の線
    for (const [y, o, w, c] of [[40, 0, 16, "#86c8f8"], [52, 30, 10, "#b8e0fc"], [140, 16, 18, "#86c8f8"], [150, 42, 10, "#b8e0fc"], [36, 24, 8, "#b8e0fc"]]) {
      const x = 146 - ((t * 3 + o * 3) % 144);
      for (let i = 0; i < w; i++) if (x + i > 8 && x + i < 154) { px(x + i, y, c); if (i > 3 && i < w - 3) px(x + i, y + 1, c); }
    }
    jet(t, dy);
    twinkle(t, 20, 144, 60 + dy, "#a8dcff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_passenger_jet_hi;
},
function(){
const veh_pirate_ship_mini_hi = (() => {
  // 小さな海賊船　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function tube(p, r0, r1, m, o) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, o);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const WOOD = R("331408 5c280e 8a441a b86a2a e09c4c f8cc7c");
  const SAIL = R("7a7296 aca6c4 d6d2e4 f3f0f8 ffffff");
  const GOLD = R("6a3c08 b87c14 f0b82c ffe878");
  const RED = R("580810 a01420 e0282c ff6a50");
  const SEA = R("0a2260 10449c 1a74d0 34a8f0 8cdcff");
  const IRON = R("14101c 2a2638 4a465e 7a768e");

  const deck = new Uint32Array(N * N);

  function sail(x0, x1, y0, y1, bulge, key) {
    const pts = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([x0 + (x1 - x0) * u, y0 + Math.sin(u * Math.PI) * 2]); }
    for (let i = 1; i <= 8; i++) { const v = i / 8; pts.push([x1 + Math.sin(v * Math.PI) * bulge, y0 + (y1 - y0) * v]); }
    for (let i = 1; i <= 8; i++) { const u = i / 8; pts.push([x1 - (x1 - x0) * u, y1 + Math.sin(u * Math.PI) * bulge * 0.7]); }
    for (let i = 1; i < 8; i++) { const v = 1 - i / 8; pts.push([x0 + Math.sin(v * Math.PI) * bulge * 0.6, y0 + (y1 - y0) * v]); }
    part(() => poly(pts, (x, y) => {
      const u = (x - x0) / (x1 - x0), v = (y - y0) / (y1 - y0);
      let l = 0.86 - Math.max(0, u - 0.55) * 0.9 - Math.max(0, v - 0.5) * 0.5 + 0.12 * Math.sin(u * 9 - v * 2 + key);
      if (u < 0.08) l -= 0.25;
      if ((y - y0) % 11 === 10) l -= 0.14;
      if ((x + y) % 7 === 0) l -= 0.04;
      return tone(SAIL, l, x, y);
    }), "#3a2c54");
  }
  function spar(x0, x1, y) {
    part(() => cap(x0, y, x1, y, 2.2, 2.2, WOOD, { spec: 0.6 }));
    px(x0, y - 1, GOLD[8]); px(x1, y - 1, GOLD[8]);
  }
  function rig(t) {
    line(82, 18, 146, 92, "#4a2c24");
    line(82, 18, 22, 72, "#4a2c24");
    line(82, 40, 30, 72, "#6a4434");
    line(117, 42, 152, 82, "#6a4434");
    part(() => cap(82, 106, 82, 16, 3.2, 2.4, WOOD, { spec: 0.5 }));
    part(() => cap(118, 104, 118, 40, 2.6, 2, WOOD, { spec: 0.5 }));
    sail(104, 132, 56, 83, 5 + 2.5 * wave(t, 2, 1.4), 2);
    spar(101, 135, 54);
    sail(66, 98, 24, 37, 3 + 2 * wave(t, 2, 0.6), 1);
    spar(62, 102, 23);
    const b = 6 + 3 * wave(t, 2);
    sail(58, 102, 45, 84, b, 0);
    spar(53, 108, 44);
    // 帆の紋章（どくろと交差した骨）
    const cx = 80 + Math.round(b * 0.45), cy = 61;
    line(cx - 12, cy + 3, cx + 12, cy + 17, "#2a2238", 3);
    line(cx + 12, cy + 3, cx - 12, cy + 17, "#2a2238", 3);
    for (const [x, y] of [[-12, 3], [12, 3], [-12, 17], [12, 17]]) disc(cx + x, cy + y, 2.2, "#2a2238");
    part(() => { ell(cx, cy, 9, 8, "#2a2238"); rect(cx - 5, cy + 6, 11, 6, "#2a2238"); }, "#e8e4f2", 0);
    ell(cx - 3.5, cy + 1, 2.4, 2.4, "#f6f4fc"); ell(cx + 3.5, cy + 1, 2.4, 2.4, "#f6f4fc");
    px(cx, cy + 5, "#f6f4fc");
    for (const x of [-3, 0, 3]) rect(cx + x, cy + 8, 1, 3, "#f6f4fc");
    // 見張り台
    part(() => poly([[74, 36], [91, 36], [89, 43], [76, 43]], WOOD, { base: 0.55 }));
    rect(75, 37, 16, 1, GOLD[5]);
    // 旗
    const top = [], bot = [];
    for (let i = 0; i <= 10; i++) {
      const x = 83 + i * 2.8, w = Math.sin(i * 0.75 - t / 48 * TAU * 3) * i * 0.3;
      top.push([x, 11 + w]); bot.push([x, 23 + w - i * 0.25]);
    }
    part(() => poly(top.concat(bot.reverse()), (x, y) => {
      const i = (x - 83) / 2.8;
      return tone(RED, 0.6 + 0.35 * Math.cos(i * 0.75 - t / 48 * TAU * 3) * Math.min(1, i / 3), x, y);
    }), "#3a040c");
    disc(95, 16.5 + Math.sin(4 * 0.75 - t / 48 * TAU * 3) * 1.4, 2.4, GOLD[7]);
    part(() => disc(82, 12, 2.6, GOLD[6]), "#4a2808");
    px(81, 11, "#ffffff");
  }
  function hull() {
    return sprite("hull", () => {
      part(() => tube([[134, 100], [144, 91], [152, 82]], 3.2, 1.6, WOOD, { spec: 0.6 }));
      // 船尾楼
      part(() => poly([[17, 70], [50, 72], [52, 106], [24, 106]], WOOD, { base: 0.55, tex: (x, y) => (y % 6 === 0 ? -0.24 : 0) + (noise(x * 0.2, y * 0.9) - 0.5) * 0.24 }));
      part(() => poly([[15, 66], [52, 68], [52, 74], [16, 73]], GOLD, { base: 0.55 }));
      for (const x of [26, 38]) {
        part(() => poly([[x, 82], [x + 3, 79], [x + 7, 82], [x + 7, 91], [x, 91]], R("e07c10 ffc038 ffec90 fffbe0")), "#4a2006");
        line(x + 3, 80, x + 3, 90, "#8a4a10"); line(x, 85, x + 6, 85, "#8a4a10");
      }
      part(() => cap(15, 64, 15, 57, 2, 2, GOLD));
      part(() => disc(15, 55, 3.2, GOLD[7]), "#4a2808");
      // 手すり
      for (let x = 55; x <= 132; x += 7) part(() => rect(x, 96 - (x > 112 ? (x - 112) * 0.25 : 0), 2, 9, GOLD[x % 2 ? 5 : 6]), "#3a1c06", 0);
      part(() => line(52, 96, 112, 96, GOLD[6], 2), "#3a1c06");
      part(() => line(112, 96, 140, 88, GOLD[6], 2), "#3a1c06");
      // 船体
      const edge = spline([[22, 100], [50, 104], [80, 106], [110, 104], [130, 99], [148, 92]], 6);
      const keel = spline([[148, 92], [140, 110], [126, 128], [108, 138], [58, 138], [38, 130], [26, 118], [22, 100]], 6);
      part(() => poly(edge.concat(keel), (x, y) => {
        const s = y + (x - 82) * (x - 82) / 420 + (x > 110 ? (x - 110) * 0.22 : 0);
        const row = Math.floor(s / 6), f = s - row * 6;
        let l = 0.66 - (y - 100) / 70 - (x - 80) / 260 + (noise(x * 0.16 + row * 7, y * 0.9) - 0.5) * 0.3;
        if (f < 1) l -= 0.3; else if (f < 2) l += 0.14;
        if ((x + row * 17) % 29 === 0) l -= 0.25;
        return tone(WOOD, l, x, y);
      }));
      curve([[22, 102], [50, 106], [80, 108], [110, 106], [130, 101], [147, 94]], GOLD[6], 3);
      curve([[22, 101], [50, 105], [80, 107], [110, 105], [130, 100], [146, 93]], GOLD[8]);
      for (const x of [46, 66, 88, 110]) {
        part(() => rect(x - 5, 113, 10, 9, GOLD[5]), "#2a1004");
        rect(x - 5, 113, 10, 1, GOLD[8]);
        rect(x - 3, 115, 6, 5, IRON[0]);
        part(() => ell(x + 1, 118, 2.8, 2.8, IRON, { spec: 1.5 }), "#08060c", 0);
        disc(x + 1, 118, 1, "#08060c");
        for (const i of [-4, 3]) px(x + i, 124, "#3a1808");
      }
      curve([[30, 127], [55, 132], [100, 132], [128, 121]], GOLD[4], 2);
    }, 0);
  }
  function lantern(x, y, t) {
    const on = (t % 12) < 9;
    line(x, y - 6, x, y - 3, "#3a2418");
    part(() => poly([[x - 3, y - 3], [x + 3, y - 3], [x + 2, y + 4], [x - 2, y + 4]], on ? R("ff9a18 ffd848 fff4b0") : R("c86808 f0a020 ffd860")), "#3a1c06", 0);
    px(x - 1, y - 1, "#ffffff");
  }
  function waves(t) {
    const top = [], bot = [];
    const surf = x => 131 + 3.2 * Math.sin((x + t * 0.5) * TAU / 24) + (x < 24 ? (24 - x) * 0.5 : 0) + (x > 140 ? (x - 140) * 0.5 : 0);
    for (let x = 12; x <= 152; x += 2) top.push([x, surf(x)]);
    for (let x = 152; x >= 12; x -= 4) bot.push([x, 151 - Math.pow(Math.abs(x - 82) / 70, 4) * 12]);
    part(() => poly(top.concat(bot), (x, y) => {
      const d = y - surf(x);
      if (d < 2) return d < 1 ? "#ffffff" : SEA[8];
      const w = y - 2.2 * Math.sin((x - t / 3 + (y > 143 ? 8 : 0)) * TAU / 16);
      if (w > 139 && w < 141 || w > 147 && w < 149) return tone(SEA, 0.85, x, y);
      return tone(SEA, 0.72 - d / 30, x, y);
    }), "#081440");
    for (let k = 0; k < 6; k++) {
      const p = (t + k * 8) % 24, x = 138 + (k % 3) * 5 + p * 0.2 - (k > 2 ? 118 : 0), y = 130 - Math.sin(p / 24 * Math.PI) * (7 + k % 3 * 2);
      if (p < 18) { rect(x, y, 2, 2, "#ffffff"); px(x - 2, y + 2, SEA[7]); }
    }
  }
  function scene(t) {
    const dy = Math.round(2 * wave(t, 1));
    // 帆柱まわりは別の面に描いてから揺れに合わせて写す
    deck.fill(0);
    g = deck; rig(t); g = main;
    blit({ buf: deck, x0: 1, y0: 2, x1: N - 2, y1: N - 3 }, 0, dy);
    part(() => blit(hull(), 0, dy), 1);
    lantern(53, 89 + dy, t);
    waves(t);
    twinkle(t, 6, 132, 36, "#ffe27a");
    twinkle(t, 30, 34, 44, "#ffe27a");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_pirate_ship_mini_hi;
},
function(){
const veh_space_capsule_hi = (() => {
  // 宇宙探査ロケット　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const WHT = R("4c5078 848cb0 bac4dc e6ecf8 ffffff");
  const BLK = R("0c0a12 1a1724 2c2839 46415a 78728e");
  const CHR = R("3c3a54 6c6e8c a4acc4 d8deee ffffff");
  const FIRE = R("a01808 e43c08 ff7410 ffac18 ffe048");
  const CORE = R("ff9414 ffd038 fff088 fffbd8 ffffff");
  const SMK = R("74708e a29fb8 cdcbda ecebf4 ffffff");
  const GLASS = R("08163a 103878 1c68b8 50b4ec d8f8ff");
  const RED = R("6a0a14 b01420 e83030 ff7a60");

  // 円柱の陰影（左上から光）
  function round(m, cx, half, x, y, boost = 0) {
    const u = Math.max(-1, Math.min(1, (x - cx) / half));
    return tone(m, 0.5 - 0.3 * u + 0.34 * Math.sqrt(1 - u * u) + boost + (u > 0.88 ? 0.14 : 0) + (u > -0.62 && u < -0.42 ? 0.18 : 0), x, y);
  }
  function rocket() {
    return sprite("rocket", () => {
      // 左右の尾翼
      part(() => poly([[64, 80], [54, 90], [46, 104], [42, 124], [56, 117], [65, 110]], BLK, { base: 0.68 }));
      line(62, 84, 47, 105, BLK[7]);
      part(() => poly([[100, 80], [110, 90], [118, 104], [122, 124], [108, 117], [99, 110]], BLK, { base: 0.46 }));
      line(102, 84, 117, 105, BLK[6]);
      // 噴射口
      part(() => poly([[72, 108], [92, 108], [97, 119], [67, 119]], (x, y) => round(CHR, 82, 15, x, y, -0.18)));
      for (const x of [74, 79, 85, 90]) line(x, 110, x + (x - 82) * 0.35, 118, CHR[2]);
      rect(68, 117, 29, 1, "#ffb040");
      // 胴体
      part(() => poly([[63, 45], [101, 45], [102, 60], [102, 96], [99, 110], [65, 110], [62, 96], [62, 60]], (x, y) => {
        const h = y > 96 ? 20 - (y - 96) * 0.22 : 20;
        if (y < 51) return round((x < 72 || (x >= 82 && x < 92)) ? BLK : WHT, 82, 20, x, y);
        if (y > 97 && y < 104) return round((x < 72 || (x >= 82 && x < 92)) ? WHT : BLK, 82, h, x, y);
        return round(WHT, 82, h, x, y);
      }));
      for (const y of [55, 92, 105]) for (let x = 64; x <= 100; x++) px(x, y, round(WHT, 82, 20, x, y, -0.3));
      for (let x = 66; x < 99; x += 5) { px(x, 57, WHT[2]); px(x, 90, WHT[2]); }
      // 先端
      const nose = spline([[63, 46], [65, 34], [71, 22], [77, 14], [82, 11], [87, 14], [93, 22], [99, 34], [101, 46]], 6);
      part(() => poly(nose, (x, y) => round(BLK, 82, Math.max(5, 5 + (y - 11) * 0.5), x, y, 0.04)), 1, 0);
      curve([[71, 40], [73, 29], [78, 19]], BLK[8], 2);
      curve([[64, 45], [82, 47], [100, 45]], "#ffb838", 2);
      // 丸窓
      part(() => ell(82, 68, 11.5, 11.5, CHR, { spec: 0.8 }), "#201c34");
      part(() => ell(82, 68, 8, 8, GLASS, { spec: 1 }), "#141028", 0);
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.4; px(82 + Math.cos(a) * 9.8, 68 + Math.sin(a) * 9.8, "#34304c"); }
      curve([[76, 68], [78, 63], [83, 62]], "#ffffff", 2);
      px(86, 72, "#a8ecff"); px(87, 71, "#a8ecff");
      // 識別マークと帯
      part(() => rect(73, 83, 18, 7, RED[5]), "#3a040c", 0);
      rect(73, 83, 18, 1, RED[8]);
      disc(78, 86, 2, "#ffffff"); rect(82, 85, 7, 1, "#ffffff"); rect(82, 87, 5, 1, "#ffd8d0");
      // 中央の尾翼
      part(() => poly([[80, 98], [84, 98], [86, 122], [78, 122]], BLK, { base: 0.6, edge: 1 }));
    }, 0);
  }
  function flame(t, dx) {
    const fl = [0, 4, 1, 6, 2, 5][(t >> 1) % 6];
    for (const [m, w, len, base] of [[FIRE, 15, 30, 0.44], [FIRE, 11, 23, 0.82], [CORE, 7, 17, 0.62], [CORE, 3.5, 10, 1]]) {
      const pts = [[82 - w * 0.85 + dx, 118]];
      for (let i = 1; i <= 6; i++) {
        const k = i / 6, wob = Math.sin(i * 2.2 - t * TAU / 8) * 2 * k;
        pts.push([82 - w * (1 - k * k) * (1 + 0.25 * Math.sin(k * 3)) + wob + dx, 118 + (len + fl) * k]);
      }
      for (let i = 5; i >= 1; i--) {
        const k = i / 6, wob = Math.sin(i * 2.2 - t * TAU / 8 + 2) * 2 * k;
        pts.push([82 + w * (1 - k * k) * (1 + 0.25 * Math.sin(k * 3)) + wob + dx, 118 + (len + fl) * k]);
      }
      pts.push([82 + w * 0.85 + dx, 118]);
      part(() => poly(pts, (x, y) => tone(m, base + 0.4 - (y - 118) / (len + fl) * 0.6, x, y)), w > 12 ? "#7a1004" : 0, 0);
    }
  }
  function cloud(x, y, r, warm) {
    if (r < 1.5) return;
    part(() => {
      ell(x, y, r, r * 0.88, SMK, { tex: (px_, py) => warm && py < y - r * 0.2 && Math.abs(px_ - 82) < 26 ? 0.08 : 0 });
      ell(x - r * 0.45, y + r * 0.25, r * 0.62, r * 0.55, SMK);
      ell(x + r * 0.5, y + r * 0.2, r * 0.55, r * 0.5, SMK);
    }, "#56527a", 1);
    if (warm) for (let i = -r * 0.5; i < r * 0.5; i++) if (Math.abs(x + i - 82) < 20) px(x + i, y - r * 0.82, "#ffc878");
  }
  function scene(t) {
    const dx = [0, 1, 0, -1][t % 4];
    // 通り過ぎる星の筋
    for (const [x, o, len, c] of [[26, 0, 14, "#78bcf4"], [44, 40, 8, "#a8d8fc"], [124, 62, 10, "#a8d8fc"], [140, 22, 15, "#78bcf4"], [34, 74, 6, "#a8d8fc"], [134, 84, 7, "#78bcf4"]]) {
      const y = 14 + ((t * 4 + o) % 96);
      for (let i = 0; i < len; i++) if (y + i < 112) px(x, y + i, i < len * 0.4 ? "#d8eeff" : c);
    }
    // 奥側の煙
    for (let k = 0; k < 6; k++) {
      const s = k % 2 ? -1 : 1, d = (t + k * 8) % 24;
      cloud(82 + s * (14 + d * 1.7), 134 - d * 0.35 + (k % 3) * 2, 5 + d * 0.32 - Math.max(0, d - 17) * 1.2, true);
    }
    flame(t, dx);
    part(() => blit(rocket(), dx, 0), 1);
    // 手前の煙
    for (let k = 0; k < 4; k++) {
      const s = k % 2 ? -1 : 1, d = (t + k * 6 + 3) % 24;
      cloud(82 + s * (12 + d * 2), 143 - d * 0.1 + (k > 1 ? -2 : 1), 4.5 + d * 0.28 - Math.max(0, d - 17) * 1.1, true);
    }
    cloud(62 + Math.sin(t / 48 * TAU * 4), 144, 9, true);
    cloud(102 - Math.sin(t / 48 * TAU * 4), 144, 9, true);
    twinkle(t, 4, 40, 36, "#a8dcff");
    twinkle(t, 28, 126, 48, "#ffe27a");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_space_capsule_hi;
},
function(){
const nat_daisy_yellow_hi = (() => {
  // 黄色いデイジー　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 葉や花びら。根元から先へ膨らんですぼむ形
  function blade(bx, by, tx, ty, w, m, o = {}) {
    const len = Math.hypot(tx - bx, ty - by) || 1, ux = (tx - bx) / len, uy = (ty - by) / len;
    const bend = o.bend || 0, M = w + Math.abs(bend) + 1;
    for (let y = Math.floor(Math.min(by, ty) - M); y <= Math.max(by, ty) + M; y++) {
      for (let x = Math.floor(Math.min(bx, tx) - M); x <= Math.max(bx, tx) + M; x++) {
        const s = ((x - bx) * ux + (y - by) * uy) / len;
        if (s < 0 || s > 1) continue;
        const v = (y - by) * ux - (x - bx) * uy - bend * Math.sin(Math.PI * s);
        let h = w * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, o.peak || 0.8))), o.round || 0.75) + 0.6;
        if (o.teeth) h *= 1.18 - ((s * o.teeth) % 1) * 0.42;
        const a = Math.abs(v);
        if (a > h) continue;
        const side = v < 0 ? 1 : -1, lit = (uy * 0.6 - ux * 0.8) * side;
        let l = (o.base === undefined ? 0.52 : o.base) + lit * 0.2 + (s - 0.5) * (o.grad === undefined ? 0.2 : o.grad);
        if (a > h - 1.4 && lit > 0) l += 0.14;
        if (o.vein !== 0) {
          if (a < 0.7 && s < 0.86) l += 0.27;
          else if (((s * len - a * 0.9) % 8 + 8) % 8 < 1.1 && a < h * 0.8) l -= 0.15;
        }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function tube(p, r0, r1, m, o) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, o);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const PET = R("b86a04 e89c08 ffc91a ffe848 fffcc0");
  const PET2 = R("904604 c87206 eaa010 ffc82a ffe878");
  const DISC = R("6a2804 a84c06 e07c0a ffaa1c ffd860");
  const LEAF = R("0c3a24 16622c 2a9434 58c43c b0ee68");
  const STEM = R("124a26 227a2e 44a834 7cd448 c0f478");

  function head() {
    return sprite("head", () => {
      for (let k = 0; k < 16; k++) {
        const a = (k + 0.5) * TAU / 16, L = 47 + (k % 3 === 0 ? 1.5 : 0);
        part(() => blade(82 + Math.cos(a) * 12, 58 + Math.sin(a) * 12, 82 + Math.cos(a) * L, 58 + Math.sin(a) * L, 7.6, PET2, { vein: 0, base: 0.52, peak: 1.15, round: 0.55 }), "#6a3204", 0);
        line(82 + Math.cos(a) * 18, 58 + Math.sin(a) * 18, 82 + Math.cos(a) * (L - 8), 58 + Math.sin(a) * (L - 8), PET2[2]);
      }
      for (let k = 0; k < 16; k++) {
        const a = k * TAU / 16, L = 43 + (k % 4 === 1 ? 2 : 0);
        part(() => blade(82 + Math.cos(a) * 12, 58 + Math.sin(a) * 12, 82 + Math.cos(a) * L, 58 + Math.sin(a) * L, 7, PET, { vein: 0, base: 0.62, grad: 0.35, peak: 1.15, round: 0.55 }), "#8a4a04", 1);
        const nx = -Math.sin(a), ny = Math.cos(a);
        for (const s of [-1.6, 1.8]) line(82 + Math.cos(a) * 19 + nx * s, 58 + Math.sin(a) * 19 + ny * s, 82 + Math.cos(a) * (L - 9) + nx * s * 1.4, 58 + Math.sin(a) * (L - 9) + ny * s * 1.4, s < 0 ? PET[8] : PET[3]);
      }
      part(() => ell(82, 58, 18, 17, DISC, { spec: 0.5 }), "#4a1c02");
      for (let i = 4; i < 112; i++) {
        const a = i * 2.39996, r = 16 * Math.sqrt(i / 112), x = 82 + Math.cos(a) * r, y = 58 + Math.sin(a) * r * 0.94;
        const lit = (x - 82) + (y - 58) < 2;
        rect(x, y, 2, 2, DISC[lit ? 6 : 3]);
        px(x, y, DISC[lit ? 8 : 5]); px(x + 1, y + 1, DISC[lit ? 3 : 1]);
      }
      ell(76, 51, 3.5, 2.5, "#fff0a8", { a: -0.6 });
    }, 0);
  }
  function scene(t) {
    const sw = 4 * wave(t), dx = Math.round(sw);
    const leaf = (bx, by, tx, ty, w, bend) => part(() => blade(bx, by, tx, ty, w, LEAF, { bend, grad: 0.25 }));
    const lx = Math.round(sw * 0.5);
    blit(sprite("upper", () => { leaf(80, 136, 28, 108, 13, 5); leaf(82, 140, 136, 114, 12.5, -5); }, 0), lx, 0);
    part(() => tube([[80, 149], [77, 130], [78 + sw * 0.3, 102], [82 + sw, 66]], 4.2, 3.2, STEM, { spec: 0.4 }));
    for (let i = 0; i < 9; i++) px(79 + Math.round(sw * i / 10) + (i % 2 ? 4 : -4), 142 - i * 7, STEM[7]);
    blit(sprite("lower", () => { leaf(80, 148, 46, 134, 7, 3); leaf(81, 148, 116, 138, 6.5, -3); }, 0), Math.round(sw * 0.3), 0);
    // がく
    blit(sprite("sepal", () => { for (const s of [-1, 0, 1]) part(() => blade(82, 76, 82 + s * 22, 100 - Math.abs(s) * 3, 5, STEM, { base: 0.42 })); }, 0), dx, 0);
    part(() => blit(head(), dx, 0), 1);
    // 花びらを走る光
    const sweep = 20 + ((t * 6) % 288);
    for (let y = 10; y < 108; y++) {
      for (let x = 30 + dx; x < 136 + dx; x++) {
        const d = x + y - sweep;
        if (d < 0 || d > 9) continue;
        const c = main[y * N + x];
        if ((c & 255) > 200 && ((c >>> 8) & 255) > 150) px(x, y, mix(c, C("#ffffff"), d > 2 && d < 7 ? 0.55 : 0.3));
      }
    }
    twinkle(t, 2, 52 + dx, 30, "#fff2a0");
    twinkle(t, 18, 116 + dx, 46, "#fff2a0");
    twinkle(t, 33, 100 + dx, 98, "#fff2a0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_daisy_yellow_hi;
},
function(){
const nat_red_poppy_hi = (() => {
  // 赤いポピー　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 葉や花びら。根元から先へ膨らんですぼむ形
  function blade(bx, by, tx, ty, w, m, o = {}) {
    const len = Math.hypot(tx - bx, ty - by) || 1, ux = (tx - bx) / len, uy = (ty - by) / len;
    const bend = o.bend || 0, M = w + Math.abs(bend) + 1;
    for (let y = Math.floor(Math.min(by, ty) - M); y <= Math.max(by, ty) + M; y++) {
      for (let x = Math.floor(Math.min(bx, tx) - M); x <= Math.max(bx, tx) + M; x++) {
        const s = ((x - bx) * ux + (y - by) * uy) / len;
        if (s < 0 || s > 1) continue;
        const v = (y - by) * ux - (x - bx) * uy - bend * Math.sin(Math.PI * s);
        let h = w * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, o.peak || 0.8))), o.round || 0.75) + 0.6;
        if (o.teeth) h *= 1.18 - ((s * o.teeth) % 1) * 0.42;
        const a = Math.abs(v);
        if (a > h) continue;
        const side = v < 0 ? 1 : -1, lit = (uy * 0.6 - ux * 0.8) * side;
        let l = (o.base === undefined ? 0.52 : o.base) + lit * 0.2 + (s - 0.5) * (o.grad === undefined ? 0.2 : o.grad);
        if (a > h - 1.4 && lit > 0) l += 0.14;
        if (o.vein !== 0) {
          if (a < 0.7 && s < 0.86) l += 0.27;
          else if (((s * len - a * 0.9) % 8 + 8) % 8 < 1.1 && a < h * 0.8) l -= 0.15;
        }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function tube(p, r0, r1, m, o) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, o);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const PET = R("5a040e 96081a d41a1e fa4426 ff9a5c");
  const BACK = R("45030f 7a0818 ac1020 dc2c22 ff6a3c");
  const STEM = R("123c28 1e6230 358a38 62b844 a8e070");
  const LEAF = R("0c3428 145430 24783a 469c46 8ccc68");
  const HEART = R("07040c 130b1c 24162f 3c2a4c 6a5478");

  function petal(m, ang, half, radius, k, t, bright) {
    const cx = 82, cy = 64, ky = 0.88;
    const ph = t / 48 * TAU * 2 + k * 1.7;
    const R0 = radius * (1 + 0.03 * Math.sin(ph));
    const a0 = ang + 0.05 * Math.sin(ph + 1);
    const M = R0 + 4;
    for (let y = Math.floor(cy - M * ky); y <= cy + M * ky; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = (y - cy) / ky, r = Math.sqrt(dx * dx + dy * dy);
        if (r > M) continue;
        let d = Math.atan2(dy, dx) - a0;
        if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU;
        const h = half * Math.min(1, 0.42 + r / R0 * 0.9);
        if (Math.abs(d) > h) continue;
        const u = d / h;
        const edge = R0 * (1 - 0.16 * u * u * u * u) + 1.7 * Math.sin(d * 14 + k * 2 + ph) + 0.9 * Math.sin(d * 29 - k);
        if (r > edge) continue;
        const rr = r / edge;
        let l = 0.16 + rr * 0.64 + bright - u * 0.08;
        l += 0.13 * Math.sin(u * 7.5 + k * 3 + Math.sin(rr * 4 + ph) * 0.8) * rr;
        if (Math.abs(Math.sin(d * 19 + Math.sin(r * 0.12 + k) * 1.6)) < 0.13 && rr > 0.22 && rr < 0.86) l -= 0.17;
        if (r > edge - 2.2) l += 0.24;
        if (Math.abs(u) > 0.9 && rr > 0.5) l += 0.12;
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  function flower(t) {
    const q = t % 24 - t % 3;
    return sprite("f" + q, () => {
      part(() => petal(BACK, -Math.PI / 2 - 0.72, 1.02, 52, 0, q, 0.06), "#2a020a");
      part(() => petal(BACK, -Math.PI / 2 + 0.74, 1.02, 51, 1, q, 0), "#2a020a");
      part(() => petal(PET, Math.PI - 0.1, 1.02, 54, 2, q, 0.05), "#3a020a");
      part(() => petal(PET, 0.12, 1.0, 55, 3, q, -0.05), "#3a020a");
      part(() => petal(PET, Math.PI / 2, 1.1, 40, 4, q, 0.04), "#3a020a");
    }, 0);
  }
  function center(cx, cy, t) {
    ell(cx, cy, 16, 13, HEART);
    for (let k = 0; k < 11; k++) {
      const a = k * TAU / 11;
      line(cx + Math.cos(a) * 10, cy + Math.sin(a) * 8, cx + Math.cos(a) * 22, cy + Math.sin(a) * 17, "#3a0614", 2);
    }
    for (let i = 0; i < 38; i++) {
      const a = i * 2.39996, r = 10 + (i % 5) * 2.1 + Math.sin(t / 48 * TAU * 2 + i) * 0.7;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.8;
      line(cx + Math.cos(a) * 7, cy + Math.sin(a) * 5, x, y, HEART[2]);
      rect(x - 1, y - 1, 2, 2, HEART[i % 3 ? 2 : 6]);
      if (i % 4 === 0) px(x - 1, y - 1, "#b8a0c8");
    }
    part(() => ell(cx, cy - 1, 7.5, 6.5, R("1c3a14 3a6a1c 6a9c24 a8cc3c e8f888"), { spec: 0.8 }), "#0c0612");
    for (let k = 0; k < 7; k++) {
      const a = k * TAU / 7 - 1.4;
      line(cx, cy - 2, cx + Math.cos(a) * 6, cy - 2 + Math.sin(a) * 4.5, "#2c2038");
    }
    px(cx, cy - 2, "#e8f888");
  }
  function scene(t) {
    const sw = 3 * wave(t), dx = Math.round(sw);
    const leaf = (bx, by, tx, ty, w, bend, teeth) => part(() => blade(bx, by, tx, ty, w, LEAF, { bend, teeth, grad: 0.3 }));
    blit(sprite("back", () => { leaf(82, 146, 30, 116, 12, 6, 5); leaf(86, 147, 142, 124, 11, -5, 5); leaf(80, 150, 50, 136, 6, 2, 4); }, 0), Math.round(sw * 0.5), 0);
    part(() => tube([[84, 155], [89, 134], [80 + sw * 0.4, 110], [82 + sw, 82]], 3.2, 2.6, STEM));
    for (let i = 0; i < 12; i++) {
      const y = 146 - i * 5, x = 86 - (i > 4 ? 5 : 0) + Math.round(sw * i / 14);
      px(x + (i % 2 ? 5 : -4), y, STEM[7]); px(x + (i % 2 ? 6 : -5), y - 1, STEM[8]);
    }
    // うつむくつぼみ
    part(() => tube([[87, 138], [106, 120], [122 + sw * 0.7, 118], [127 + sw, 126]], 2.2, 1.8, STEM));
    part(() => blade(127 + dx, 123, 131 + dx, 146, 8, STEM, { vein: 0, base: 0.6, peak: 0.9 }));
    line(128 + dx, 128, 130 + dx, 142, "#e8282c", 2);
    line(126 + dx, 130, 128 + dx, 141, STEM[2]);
    for (let i = 0; i < 5; i++) { px(120 + dx, 130 + i * 3, STEM[7]); px(137 + dx, 128 + i * 3, STEM[6]); }
    blit(sprite("fore", () => { leaf(85, 150, 118, 141, 5.5, -2, 4); }, 0), Math.round(sw * 0.3), 0);
    part(() => blit(flower(t), dx, 0), 1);
    center(82 + dx, 63, t);
    twinkle(t, 8, 52 + dx, 40, "#ffb090");
    twinkle(t, 30, 114 + dx, 50, "#ffb090");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_red_poppy_hi;
},
function(){
const nat_blue_forget_me_not_hi = (() => {
  // 青い忘れな草　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 葉や花びら。根元から先へ膨らんですぼむ形
  function blade(bx, by, tx, ty, w, m, o = {}) {
    const len = Math.hypot(tx - bx, ty - by) || 1, ux = (tx - bx) / len, uy = (ty - by) / len;
    const bend = o.bend || 0, M = w + Math.abs(bend) + 1;
    for (let y = Math.floor(Math.min(by, ty) - M); y <= Math.max(by, ty) + M; y++) {
      for (let x = Math.floor(Math.min(bx, tx) - M); x <= Math.max(bx, tx) + M; x++) {
        const s = ((x - bx) * ux + (y - by) * uy) / len;
        if (s < 0 || s > 1) continue;
        const v = (y - by) * ux - (x - bx) * uy - bend * Math.sin(Math.PI * s);
        let h = w * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, o.peak || 0.8))), o.round || 0.75) + 0.6;
        if (o.teeth) h *= 1.18 - ((s * o.teeth) % 1) * 0.42;
        const a = Math.abs(v);
        if (a > h) continue;
        const side = v < 0 ? 1 : -1, lit = (uy * 0.6 - ux * 0.8) * side;
        let l = (o.base === undefined ? 0.52 : o.base) + lit * 0.2 + (s - 0.5) * (o.grad === undefined ? 0.2 : o.grad);
        if (a > h - 1.4 && lit > 0) l += 0.14;
        if (o.vein !== 0) {
          if (a < 0.7 && s < 0.86) l += 0.27;
          else if (((s * len - a * 0.9) % 8 + 8) % 8 < 1.1 && a < h * 0.8) l -= 0.15;
        }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function tube(p, r0, r1, m, o) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, o);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const BLUE = R("163a90 2262cc 3a92ee 70c0ff c8ecff");
  const DEEP = R("102a78 1a4cac 2a78da 52a8f4 9cd8ff");
  const BUD = R("4a1c70 7c34a0 b058c4 e08cda ffc8f0");
  const LEAF = R("0c3428 15562e 26803a 4aaa46 98d86a");
  const STEM = R("124228 206430 36903a 66bc48 aee274");
  const EYE = R("9a5204 d88808 ffc418 ffe860");

  // [x, y, 大きさ, 向き, 色]
  const FLOWERS = [
    [65, 27, 10, 0.3, 1], [100, 28, 10.5, 1.0, 1], [32, 52, 9.5, 0.7, 1], [133, 52, 10, 0.1, 1],
    [83, 39, 13.5, 0.2, 0], [55, 47, 12.5, 1.1, 0], [111, 46, 13, 0.6, 0], [41, 72, 12.5, 0.4, 0],
    [123, 72, 12.5, 0.9, 0], [83, 63, 12, 0.8, 1], [65, 75, 14.5, 0, 0], [101, 74, 14.5, 0.5, 0],
    [49, 94, 11.5, 1.2, 1], [117, 93, 11.5, 0.2, 1], [83, 93, 14, 1.0, 0]
  ];

  function flower(i) {
    const [x, y, r, rot, dark] = FLOWERS[i];
    return sprite("f" + i, () => {
      const m = dark ? DEEP : BLUE;
      for (let k = 0; k < 5; k++) {
        const a = rot + k * TAU / 5 - Math.PI / 2;
        const px_ = x + Math.cos(a) * r * 0.54, py = y + Math.sin(a) * r * 0.54;
        part(() => {
          ell(px_, py, r * 0.52, r * 0.47, m, { a, spec: 0.3 });
          line(x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35, x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, m[dark ? 3 : 4]);
        }, "#14286a", 0);
      }
      part(() => ell(x, y, r * 0.34, r * 0.34, "#f4f8ff"), "#2a58b0", 0);
      for (let k = 0; k < 5; k++) {
        const a = rot + k * TAU / 5 - Math.PI / 2 + TAU / 10;
        line(x, y, x + Math.cos(a) * r * 0.44, y + Math.sin(a) * r * 0.44, "#f4f8ff");
      }
      ell(x, y, r * 0.23, r * 0.23, EYE);
      disc(x, y, r * 0.07, "#7a3a04");
    }, 1);
  }
  function bud(x, y, a) {
    part(() => blade(x - Math.cos(a) * 6, y - Math.sin(a) * 6, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 4.2, BUD, { vein: 0, base: 0.6 }));
    part(() => blade(x - Math.cos(a) * 7, y - Math.sin(a) * 7, x + Math.cos(a - 0.5) * 2, y + Math.sin(a - 0.5) * 2, 2.6, STEM, { vein: 0 }), 1, 0);
  }
  function scene(t) {
    const sw = 2.5 * wave(t);
    const off = i => [Math.round(sw * (1 - FLOWERS[i][1] / 150) * 1.4 + 1.2 * wave(t, 2, i * 1.9)), Math.round(1.2 * wave(t, 1, i * 2.3))];
    const leaf = (bx, by, tx, ty, w, bend) => part(() => blade(bx, by, tx, ty, w, LEAF, { bend, grad: 0.3 }));
    const lx = Math.round(sw * 0.4);
    blit(sprite("back", () => { leaf(78, 148, 24, 112, 12, 7); leaf(86, 148, 142, 114, 12, -7); }, 0), lx, 0);
    // 花茎
    part(() => {
      for (let i = 0; i < FLOWERS.length; i += 1) {
        const [x, y] = FLOWERS[i], [dx, dy] = off(i);
        if (y > 44) tube([[82 + (x - 82) * 0.08, 151], [82 + (x - 82) * 0.3, 122], [x + dx, y + dy + 4]], 1.7, 1.2, STEM);
      }
    }, 1, 0);
    blit(sprite("fore", () => {
      leaf(80, 151, 40, 132, 9, 4); leaf(84, 151, 126, 133, 9, -4);
      leaf(81, 150, 66, 104, 7.5, -3); leaf(83, 150, 101, 107, 7.5, 3);
    }, 0), lx, 0);
    const dx = Math.round(sw);
    blit(sprite("buds", () => {
      bud(49, 29, -2.2); bud(82, 17, -1.6); bud(117, 29, -0.95); bud(23, 73, -2.9); bud(142, 75, -0.25);
    }, 0), dx, 0);
    for (let i = 0; i < FLOWERS.length; i++) {
      const [ox, oy] = off(i);
      blit(flower(i), ox, oy);
    }
    twinkle(t, 0, 65, 24, "#a8e4ff");
    twinkle(t, 11, 116, 42, "#a8e4ff");
    twinkle(t, 22, 44, 70, "#a8e4ff");
    twinkle(t, 33, 104, 72, "#a8e4ff");
    twinkle(t, 41, 84, 92, "#a8e4ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_blue_forget_me_not_hi;
},
function(){
const nat_dandelion_yellow_hi = (() => {
  // 黄色いたんぽぽ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  // 葉や花びら。根元から先へ膨らんですぼむ形
  function blade(bx, by, tx, ty, w, m, o = {}) {
    const len = Math.hypot(tx - bx, ty - by) || 1, ux = (tx - bx) / len, uy = (ty - by) / len;
    const bend = o.bend || 0, M = w + Math.abs(bend) + 1;
    for (let y = Math.floor(Math.min(by, ty) - M); y <= Math.max(by, ty) + M; y++) {
      for (let x = Math.floor(Math.min(bx, tx) - M); x <= Math.max(bx, tx) + M; x++) {
        const s = ((x - bx) * ux + (y - by) * uy) / len;
        if (s < 0 || s > 1) continue;
        const v = (y - by) * ux - (x - bx) * uy - bend * Math.sin(Math.PI * s);
        let h = w * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, o.peak || 0.8))), o.round || 0.75) + 0.6;
        if (o.teeth) h *= 1.18 - ((s * o.teeth) % 1) * 0.42;
        const a = Math.abs(v);
        if (a > h) continue;
        const side = v < 0 ? 1 : -1, lit = (uy * 0.6 - ux * 0.8) * side;
        let l = (o.base === undefined ? 0.52 : o.base) + lit * 0.2 + (s - 0.5) * (o.grad === undefined ? 0.2 : o.grad);
        if (a > h - 1.4 && lit > 0) l += 0.14;
        if (o.vein !== 0) {
          if (a < 0.7 && s < 0.86) l += 0.27;
          else if (((s * len - a * 0.9) % 8 + 8) % 8 < 1.1 && a < h * 0.8) l -= 0.15;
        }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function tube(p, r0, r1, m, o) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, o);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const OUT = R("9a4a04 c87004 ee9c06 ffc414 ffe246");
  const MID = R("b06004 dc8c04 ffb80c ffd824 fff270");
  const INN = R("b45c02 e08404 ffa80a ffc81c ffea58");
  const LEAF = R("0a3622 14582a 278434 4cb03e a0de62");
  const STEM = R("2a4c1e 47782a 6ca434 9ccc4a d4ee84");

  // 細い舌状花を輪に並べる
  function ring(n, r0, r1, w, cy, m, seed) {
    for (let k = 0; k < n; k++) {
      const a = (k + hash(k, seed) * 0.5) * TAU / n, L = r1 * (0.9 + hash(seed, k) * 0.16);
      const x0 = 82 + Math.cos(a) * r0, y0 = cy + Math.sin(a) * r0 * 0.82;
      const x1 = 82 + Math.cos(a) * L, y1 = cy + Math.sin(a) * L * 0.82;
      part(() => {
        cap(x0, y0, x1, y1, w * 0.6, w, m);
        line(x0, y0, x1 - (x1 - x0) * 0.25, y1 - (y1 - y0) * 0.25, m[k % 2 ? 2 : 7]);
        px(x1 + Math.cos(a) * 0.5, y1 + Math.sin(a) * 0.5, m[8]);
        px(x1, y1, m[8]);
      }, "#9a5204", 0);
    }
  }
  function head() {
    return sprite("head", () => {
      ell(82, 56, 30, 24, OUT);
      ring(46, 18, 42, 2.4, 57, OUT, 3);
      ring(38, 12, 34, 2.4, 54, MID, 7);
      ring(30, 7, 26, 2.3, 51, INN, 11);
      ring(20, 3, 17, 2.2, 48, MID, 13);
      for (let i = 0; i < 46; i++) {
        const a = i * 2.39996, r = 11 * Math.sqrt(i / 46);
        const x = 82 + Math.cos(a) * r, y = 47 + Math.sin(a) * r * 0.72;
        line(x, y, x + Math.cos(a) * 2, y - 2, INN[i % 3 ? 7 : 3]);
        px(x + Math.cos(a) * 2, y - 3, "#fff6a0");
      }
    }, 0);
  }
  function toothed(bx, by, tx, ty, w, bend) {
    const n = 5, len = Math.hypot(tx - bx, ty - by), ux = (tx - bx) / len, uy = (ty - by) / len;
    const pts = [[bx, by]], back = [];
    // のこぎり状の切れ込みは根元側へ返る
    for (const s of [1, -1]) {
      const side = s > 0 ? pts : back;
      for (let i = 1; i <= n; i++) {
        const k = i / (n + 1), c = bend * Math.sin(Math.PI * k), h = w * (0.45 + 0.75 * Math.sin(Math.PI * Math.pow(k, 0.8)));
        const at = (kk, hh) => [bx + ux * len * kk - uy * (c + s * hh), by + uy * len * kk + ux * (c + s * hh)];
        side.push(at(k - 0.11, h * 0.42), at(k - 0.05, h), at(k + 0.04, h * 0.5));
      }
    }
    const all = pts.concat([[tx, ty]], back.reverse());
    part(() => {
      poly(all, (x, y) => {
        const v = (y - by) * ux - (x - bx) * uy, s = ((x - bx) * ux + (y - by) * uy) / len;
        const d = v - bend * Math.sin(Math.PI * s);
        let l = 0.5 + (d < 0 ? 0.15 : -0.1) * (ux > 0 ? 1 : -1) + (s - 0.5) * 0.3;
        if (Math.abs(d) < 1.1) l = 0.92 - s * 0.2;
        else if (((s * len - Math.abs(d) * 1.1) % 13 + 13) % 13 < 1.4) l += 0.2;
        return tone(LEAF, l + (noise(x * 0.5, y * 0.5) - 0.5) * 0.12, x, y);
      });
    });
  }
  function scene(t) {
    const sw = 3.5 * wave(t), dx = Math.round(sw);
    toothed(80, 147, 17 + sw * 0.4, 114 + wave(t, 2) * 1.5, 14, 7);
    toothed(86, 148, 148 + sw * 0.4, 120 - wave(t, 2) * 1.5, 13, -7);
    toothed(81, 146, 40 + sw * 0.7, 92, 10, 4);
    part(() => tube([[82, 150], [86, 124], [83 + sw * 0.4, 100], [82 + sw, 76]], 5.4, 4.6, STEM, { spec: 0.6 }));
    line(79, 140, 81, 112, STEM[7]);
    // 横のつぼみ
    part(() => tube([[86, 140], [108, 128], [124 + sw * 0.8, 106]], 3, 2.4, STEM));
    const bx = 125 + Math.round(sw * 0.9);
    part(() => blade(bx, 96, bx + 6, 76, 6.5, MID, { vein: 0, base: 0.6 }));
    for (const s of [-3, 0, 3]) line(bx + s, 92, bx + 4 + s * 0.6, 80, MID[s < 0 ? 7 : 3]);
    part(() => ell(bx - 1, 101, 8, 9.5, STEM, { a: 0.35 }));
    for (const s of [-1, 0, 1]) part(() => blade(bx - 1 + s * 3, 106, bx + 2 + s * 8, 89 + Math.abs(s) * 3, 3.2, STEM, { vein: 0, base: 0.6 }), 1, 0);
    // 総苞
    for (const s of [-1, 1]) part(() => blade(82 + dx, 88, 82 + dx + s * 31, 91, 5.5, STEM, { bend: -s * 6, base: 0.4 }));
    part(() => ell(82 + dx, 82, 20, 10, STEM));
    for (const s of [-2, -1, 0, 1, 2]) part(() => blade(82 + dx + s * 5, 91 - Math.abs(s) * 2, 82 + dx + s * 13, 72 + Math.abs(s) * 4, 4.2, STEM, { vein: 0, base: 0.62 }), 1, 0);
    part(() => blit(head(), dx, 0), "#6a3202");
    toothed(80, 151, 50 + sw * 0.3, 138, 8, 2);
    toothed(84, 151, 116 + sw * 0.3, 141, 7.5, -2);
    // 舞う花粉
    for (let k = 0; k < 6; k++) {
      const d = (t + k * 8) % 48;
      const x = 30 + k * 21 + Math.sin(d / 48 * TAU + k) * 6, y = 54 - d * 0.8 + (k % 3) * 8;
      if (y > 10 && d < 40 && (k < 1 || k > 4 || y < 24)) { rect(x, y, 2, 2, "#ffd824"); px(x, y, "#fff8b0"); }
    }
    twinkle(t, 5, 56 + dx, 36, "#fff08a");
    twinkle(t, 21, 110 + dx, 48, "#fff08a");
    twinkle(t, 36, 80 + dx, 30, "#fff08a");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_dandelion_yellow_hi;
}
]);
