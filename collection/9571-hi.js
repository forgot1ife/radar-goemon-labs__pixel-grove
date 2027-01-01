window.pixelBatch("9571-hi",[
function(){
const bg_harbor_sea_hi = (() => {
  // 青い港と水平線　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const M = card(11, 16, 142, 132, 12);
  const HZ = 83;
  const SKY = ["#1c5cc8", "#2c78e0", "#4a98ee", "#74b8f6", "#a8d8fc", "#dcf2ff"].map(rgb);
  const SEA = R("0c3474 104890 1660ac 2078c4 3094d8 4cb0e4 7cd0ee b4ecf8");
  const CLOUD = R("8cb4e8 acccf0 cce0f8 e8f2fc ffffff");
  const ROCK = R("2c2840 443c54 625668 86747c ac9890 ccbcac");
  const WHITE = R("8894bc b0bcd8 d4dcec f0f4fc ffffff");
  const WOOD = R("2a1620 4a2a24 6c4028 905a30 b47c40 d4a05c ecc484");
  const RED = R("681424 98242c c83c38 ec6450 fc9878");
  const GREEN = R("1c4844 2c6450 44845c 6ca464");

  const sky = snap(() => {
    clip = M;
    rect(11, 16, 142, HZ - 16, (x, y) => {
      const k = clamp((y - 17) / (HZ - 18) * (SKY.length - 1), 0, SKY.length - 1.001);
      const i = Math.floor(k), f = Math.floor((k - i) * 5 + bayer(x, y)) / 5;
      return mix(SKY[i], SKY[i + 1], f);
    });
  });
  function cloudSprite(s) {
    return bake(() => {
      for (const [dx, dy, r] of [[-13, 3, 6], [-5, -1, 9], [5, -4, 10], [14, 1, 7.6], [21, 4, 4.4]]) {
        ell(82 + dx * s, 80 + dy * s, r * s, r * s * 0.84, ball(82 + dx * s - 1, 80 + dy * s - 2, r * s + 3, r * s + 2, CLOUD));
      }
      rect(82 - 17 * s, 80 + 4 * s, 39 * s, 4 * s, (x, y) => tone(CLOUD, 0.52 - (y - 80 - 4 * s) * 0.1, x, y));
    }, null);
  }
  const clBig = cloudSprite(1.05), clSmall = cloudSprite(0.6);

  const sea = snap(() => {
    clip = M;
    rect(11, HZ, 142, 148 - HZ, (x, y) => {
      const d = (y - HZ) / (148 - HZ);
      const ripple = noise(x * (0.16 - d * 0.09), y * (0.9 - d * 0.55));
      let l = 0.64 - d * 0.4 + (ripple - 0.5) * 0.56 + (noise(x * 0.03, y * 0.08) - 0.5) * 0.24;
      if (y === HZ) l = 0.92;
      return tone(SEA, l, x, y);
    });
  });

  const scene = bake(() => {
    clip = M;
    for (let x = 11; x < 86; x++) {
      const top = HZ - 3 - Math.max(0, 9 - Math.abs(x - 34) * 0.34) - Math.max(0, 6 - Math.abs(x - 62) * 0.3) - noise(x * 0.25, 3) * 2;
      if (top > HZ - 4) continue;
      for (let y = Math.round(top); y < HZ; y++) px(x, y, tone(R("4470b0 5888bc 74a4c8"), 0.6 - (y - top) * 0.06 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.5, x, y));
    }
    part(() => {
      poly([[98, 102], [104, 92], [112, 90], [117, 83], [133, 81], [141, 86], [148, 85], [154, 90], [154, 108], [102, 108]], (x, y) => {
        const c = cell(x, y, 10, 8);
        return tone(ROCK, 0.66 - (y - 81) * 0.017 + (c.id - 0.5) * 0.4 - c.u * 0.24 - c.v * 0.34 - (c.g < 0.9 ? 0.24 : 0), x, y);
      });
    }, "#1c1830");
    part(() => {
      poly([[111, 88], [117, 82], [133, 80], [141, 85], [150, 84], [154, 88], [146, 90], [138, 88], [128, 89], [118, 87]], (x, y) => tone(GREEN, 0.7 - (y - 80) * 0.05 + (noise(x * 0.7, y * 0.7) - 0.5) * 0.7, x, y));
    }, "#143430");
    // 灯台
    part(() => {
      for (let y = 44; y < 83; y++) {
        const w = 5.4 + (y - 44) * 0.12;
        for (let x = Math.round(127 - w); x <= 127 + w; x++) {
          const l = 0.74 - (x - 127) / w * 0.42;
          px(x, y, (y >= 56 && y < 62) || (y >= 70 && y < 75) ? tone(RED, l - 0.06, x, y) : tone(WHITE, l, x, y));
        }
      }
      rect(125, 75, 5, 8, "#4c3450"); rect(126, 74, 3, 1, "#4c3450");
      rect(126, 49, 3, 4, "#3c5c90"); rect(126, 65, 3, 3, "#3c5c90");
    }, "#2c3864");
    part(() => {
      rect(117, 42, 21, 3, (x, y) => tone(WHITE, 0.66 - (x - 117) * 0.02 - (y - 42) * 0.14, x, y));
      for (let x = 118; x < 138; x += 4) rect(x, 38, 1, 4, "#4c5478");
      rect(118, 38, 20, 1, "#6c7498");
    }, "#1c2448");
    part(() => {
      rect(122, 31, 11, 11, (x, y) => (x === 122 || x === 127 || x === 132) ? rgb("#4c5478") : tone(R("ffc038 ffe068 fff8b8"), 0.8 - (y - 31) * 0.05, x, y));
      poly([[119, 31], [127.5, 23], [136, 31]], (x, y) => tone(RED, 0.72 - (x - 119) * 0.036, x, y));
      ell(127.5, 22, 1.6, 1.8, RED[3]);
    }, "#1c1430");
    for (const [x, y, w] of [[99, 108, 14], [120, 110, 20], [142, 109, 11]]) {
      for (let i = 0; i < w; i++) { px(x + i, y + (i % 5 === 0 ? 1 : 0), "#e8fbff"); if (i % 3) px(x + i + 2, y + 2, "#8cd8f0"); }
    }
    // 桟橋
    part(() => {
      for (const x of [20, 44, 68]) {
        capsule(x, 134, x, 147, 3.6, 3.6, WOOD);
      }
    }, "#140a18");
    part(() => {
      poly([[11, 124], [72, 124], [80, 136], [11, 136]], (x, y) => {
        const sx = x - (y - 124) * (x - 30) * 0.012;
        const k = Math.floor(sx / 9);
        let l = 0.74 + (hash(k, 9) - 0.5) * 0.24 - (((sx % 9) + 9) % 9 < 1.1 ? 0.38 : 0) - (x - 11) * 0.0016;
        return grain(WOOD, l, x, y, y, sx);
      });
      poly([[11, 136], [80, 136], [80, 141], [11, 141]], (x, y) => tone(WOOD, 0.36 - (y - 136) * 0.04 + (x % 13 === 0 ? -0.2 : 0), x, y));
      line(11, 124, 72, 124, WOOD[6]); line(11, 136, 80, 136, WOOD[5]);
    }, "#1c0e1c");
    part(() => {
      capsule(64, 115, 64, 127, 4, 4.4, R("181828 2c2c44 484868 74749c a8a8cc"));
      ell(64, 114, 5.6, 2.8, ball(62, 113, 8, 5, R("181828 2c2c44 484868 74749c a8a8cc")));
    }, "#100c1c");
    part(() => {
      for (const [cx, cy, rx, ry] of [[36, 130, 9, 4], [36, 128, 7.4, 3], [36, 126, 5.6, 2.2]]) {
        for (let i = 0; i < 90; i++) {
          const a = i * TAU / 90;
          rect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), 2, 2, i % 5 < 2 ? "#a87c44" : Math.sin(a) < 0 ? "#f4d490" : "#d0a460");
        }
      }
    }, "#4c2c18");
    part(() => {
      rect(14, 111, 16, 15, (x, y) => tone(WOOD, 0.74 - (x - 14) * 0.02, x, y));
      line(15, 112, 28, 124, WOOD[2], 2); rect(14, 111, 16, 2, WOOD[6]); rect(14, 124, 16, 2, WOOD[4]); rect(14, 111, 2, 15, WOOD[5]); rect(28, 111, 2, 15, WOOD[3]);
    }, "#1c0e1c");
    clip = null;
  }, null);

  const boat = bake(() => {
    part(() => {
      capsule(83, 56, 83, 88, 0.9, 0.9, WOOD.slice(2));
      poly([[85, 58], [101, 81], [85, 83]], (x, y) => tone(WHITE, 0.84 - (x - 85) * 0.03, x, y));
      poly([[81, 62], [70, 81], [81, 83]], (x, y) => tone(R("b4442c e06c3c f89c54 ffc47c"), 0.8 - (x - 70) * 0.03, x, y));
      poly([[82, 55], [90, 57], [82, 60]], RED[3]);
    }, "#1c2448");
    part(() => {
      poly([[64, 86], [103, 86], [97, 96], [71, 96]], (x, y) => y < 89 ? tone(WHITE, 0.8 - (x - 64) * 0.008, x, y) : tone(RED, 0.62 - (x - 64) * 0.008 - (y - 89) * 0.05, x, y));
    }, "#14142c");
  }, null);

  const glints = [];
  for (let i = 0; i < 90; i++) {
    const y = HZ + 3 + Math.floor(Math.pow(hash(i, 33), 1.3) * 58);
    glints.push([14 + Math.floor(hash(34, i) * 134), y, 1 + Math.floor((y - HZ) / 20), Math.floor(hash(i, i + 7) * 48)]);
  }

  function gull(x, y, flap, s) {
    part(() => {
      for (const d of [-1, 1]) {
        const mx = x + d * 5 * s, my = y - 2 - flap * s, ex = x + d * 11 * s, ey = y - flap * 2.2 * s + 1;
        line(x, y, mx, my, "#ffffff", 2); line(mx, my, ex, ey, "#dce6f8");
        line(mx + d, my + 1, ex, ey + 1, "#aab8d8");
        px(ex, ey, "#38405c"); px(ex + d, ey, "#38405c");
      }
      ell(x, y + 1, 2.6 * s, 1.6, "#ffffff");
      px(x + 3, y, "#ffb030");
    }, "#24427c");
  }

  function perched(turn) {
    part(() => {
      ell(63, 107, 6, 4, ball(61, 105, 8, 6, WHITE));
      poly([[62, 105], [69, 106], [73, 110], [65, 109]], "#98a8cc");
      line(70, 109, 73, 111, "#38405c");
      ell(turn ? 62 : 59, 101, 3.4, 3.2, ball(turn ? 61 : 58, 100, 4.6, 4.4, WHITE));
    }, "#24305c");
    const hx = turn ? 62 : 59, d = turn ? 1 : -1;
    px(hx + d, 100, "#241830");
    line(hx + d * 4, 101, hx + d * 6, 102, "#ffb030"); px(hx + d * 4, 102, "#d87018");
    px(61, 111, "#f09030"); px(65, 111, "#f09030");
  }

  function draw(t) {
    cur.set(sky); clip = M;
    for (let k = -1; k < 3; k++) stamp(clBig, -82 + 24 + k * 96 + Math.round(t * 96 / 48), -80 + 39);
    for (let k = -1; k < 4; k++) stamp(clSmall, -82 + 6 + k * 62 + Math.round(t * 62 / 48), -80 + 66);
    for (let i = HZ * N; i < 148 * N; i++) if (M[i]) cur[i] = sea[i];
    for (const [x, y, w, ph] of glints) {
      const k = (t + ph) % 24;
      if (k >= 11) continue;
      const len = Math.round(Math.sin((k + 1) / 12 * Math.PI) * w);
      const c = y < 104 ? "#e8fcff" : "#a8e8fc";
      for (let j = -len; j <= len; j++) px(x + j + (k >> 2), y, c);
      if (len === w && k === 5) { px(x + 1, y - 1, "#ffffff"); px(x + 1, y + 1, "#ffffff"); }
    }
    stamp(scene);
    const a = t * TAU / T;
    const bob = Math.round(Math.sin(a * 2) * 1.4), drift = Math.round(Math.sin(a) * 4);
    stamp(boat, drift - 12, bob + 14);
    for (let j = -18; j < 20; j++) if ((j + (t >> 1) + 64) % 8 < 4) px(72 + drift + j, 111 + bob + (Math.abs(j) > 12 ? 1 : 0), "#c8f4fc");
    const pulse = (Math.sin(a * 2) + 1) / 2;
    glow(127, 36, 12 + pulse * 6, 10 + pulse * 4, "#fff4a0", 0.3 + pulse * 0.45, 4);
    gull(Math.round(46 + Math.sin(a) * 8), Math.round(38 + Math.sin(a * 2) * 3), Math.round(Math.sin(a * 4) * 3), 1);
    gull(Math.round(78 - Math.sin(a) * 6), Math.round(54 + Math.cos(a) * 3), Math.round(Math.sin(a * 4 + 2) * 2), 0.66);
    perched(t % 48 >= 20 && t % 48 < 32 ? 1 : 0);
    twinkle(t, 9, 98, 122, 3, "#ffffff", "#b4ecf8");
    twinkle(t, 31, 134, 134, 3, "#ffffff", "#b4ecf8");
    twinkle(t, 20, 127, 34, 4, "#ffffff", "#fff4a0");
    clip = null;
    border(M);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_harbor_sea_hi;
},
function(){
const bg_festival_night_hi = (() => {
  // 夏祭りの提灯通り　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const M = card(11, 16, 142, 132, 12);
  const SKY = ["#0a0a2c", "#101042", "#1a1a5c", "#2a2872", "#443484", "#6a4088"].map(rgb);
  const RED = R("5c0c24 90142c c42830 ec4a38 ff7c48 ffb064");
  const WHITE = R("b06c60 dc9c74 f8cc90 ffe8b8 fff8dc fffff4");
  const WOOD = R("1c0c1c 341820 542a24 7a4228 a4602c cc8838");
  const AWN = R("781428 b02434 dc4440 fc7454");
  const CREAM = R("a88478 d4b498 f4dcb8 fff4dc");

  const base = snap(() => {
    clip = M;
    rect(11, 16, 142, 132, (x, y) => {
      const k = clamp((y - 17) / 96 * (SKY.length - 1), 0, SKY.length - 1.001);
      const i = Math.floor(k), f = Math.floor((k - i) * 5 + bayer(x, y)) / 5;
      return mix(SKY[i], SKY[i + 1], f);
    });
    for (let i = 0; i < 46; i++) px(14 + hash(i, 12) * 136, 19 + hash(13, i) * 66, i % 4 ? "#8c90cc" : "#e0e4ff");
    for (let x = 11; x < 153; x++) {
      const top = 98 + noise(x * 0.12, 4) * 10 + Math.sin(x * 0.05) * 3;
      for (let y = Math.round(top); y < 116; y++) px(x, y, tone(R("140e30 1e143c 2a1c48"), 0.6 - (y - top) * 0.08 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.8, x, y));
    }
    // 参道
    rect(11, 116, 142, 32, (x, y) => {
      const sx = 82 + (x - 82) * 60 / (y - 66);
      const row = Math.floor((y - 116) / (4 + (y - 116) * 0.1));
      const k = Math.floor((sx + (row & 1) * 7) / 14);
      const gap = Math.abs((sx + (row & 1) * 7) / 14 - k) < 0.07 || (y - 116) % (5 + ((y - 116) >> 4)) === 0;
      const warm = Math.max(0, 1 - Math.abs(x - 82) / 46) * 0.3;
      return tone(R("1c1030 2e1a3c 462844 643a48 8a5448 b47450"), 0.3 + warm + (hash(k, row) - 0.5) * 0.18 - (gap ? 0.24 : 0) + (noise(x * 0.4, y * 0.4) - 0.5) * 0.2, x, y);
    });
    // 鳥居
    part(() => {
      for (const x of [70, 94]) capsule(x, 92, x, 118, 2, 2.4, RED.slice(0, 5));
      rect(65, 96, 35, 3, RED[2]); poly([[60, 89], [104, 89], [101, 93], [63, 93]], RED[1]); rect(60, 88, 45, 2, "#2c0c24");
      rect(80, 92, 5, 5, RED[3]);
    }, "#14081c");

    function stall(x0, x1, dir) {
      const w = x1 - x0;
      part(() => {
        rect(x0 + 3, 100, w - 6, 40, (x, y) => tone(R("5c2820 8c4424 c46c2c f0a038 ffd060 fff09c"), 0.96 - (y - 100) * 0.022 - Math.abs(x - (x0 + x1) / 2) / w * 0.42, x, y));
        rect(x0 + 2, 96, 3, 50, WOOD[3]); rect(x1 - 5, 96, 3, 50, WOOD[2]);
      }, "#14081c");
      part(() => {
        ell((x0 + x1) / 2, 119, 5, 6, "#3c1828"); poly([[(x0 + x1) / 2 - 9, 134], [(x0 + x1) / 2 - 6, 125], [(x0 + x1) / 2 + 6, 125], [(x0 + x1) / 2 + 9, 134]], "#2c1c4c");
        rect((x0 + x1) / 2 - 6, 115, 12, 2, "#f4f0ff");
      }, null);
      part(() => {
        rect(x0, 129, w, 17, (x, y) => grain(WOOD, 0.62 - (y - 129) * 0.022 - (x - x0) * 0.004 - ((x - x0) % 11 === 0 ? 0.24 : 0), x, y, y, x * 1.4));
        rect(x0 - 1, 127, w + 2, 4, (x, y) => tone(WOOD, 0.94 - (y - 127) * 0.14, x, y));
      }, "#14081c");
      for (let i = 0; i < 5; i++) {
        const x = x0 + 6 + i * (w - 12) / 4;
        if (dir > 0) {
          line(x, 126, x, 122, "#e8c890");
          part(() => ell(x, 120, 2.6, 3, ball(x - 1, 119, 3.6, 4, RED.slice(1))), "#2c0c20");
        } else {
          part(() => { ell(x, 125, 3.2, 2.2, ball(x - 1, 124, 4, 3, R("8c4418 c07020 eca838 ffdc78"))); px(x - 1, 124, "#4c1c10"); px(x + 1, 125, "#60c848"); }, "#2c0c20");
        }
      }
      part(() => {
        poly([[x0 + 3, 92], [x1 - 3, 92], [x1 + 4, 103], [x0 - 4, 103]], (x, y) => {
          const sx = (x - (x0 + x1) / 2) / (1 + (y - 92) * 0.022);
          const red = ((Math.floor((sx + 70) / 7)) & 1) === 0;
          return tone(red ? AWN : CREAM, 0.9 - (y - 92) * 0.04 - (x - x0) / w * 0.24, x, y);
        });
        for (let x = x0 - 4; x <= x1 + 4; x++) {
          const k = (x - x0 + 70) % 7, h = k === 0 || k === 6 ? 2 : k === 1 || k === 5 ? 3 : 4;
          const red = ((Math.floor((x - x0 + 74) / 7)) & 1) === 0;
          rect(x, 104, 1, h, red ? AWN[1] : CREAM[1]);
        }
        rect(x0 + 2, 89, w - 4, 3, WOOD[4]);
      }, "#14081c");
    }
    stall(11, 51, 1);
    stall(113, 153, -1);

    function person(x, y, h, c) {
      part(() => {
        ell(x, y - h, 4.2, 4.6, c[0]);
        poly([[x - 4, y - h + 5], [x + 4, y - h + 5], [x + 6, y], [x - 6, y]], (a, b) => tone([rgb(c[1]), rgb(c[2])], 0.5 - (a - x) * 0.07, a, b));
        rect(x - 5, y - h + 12, 11, 2, c[3]);
      }, "#10061c");
      line(x - 4, y - h - 2, x - 1, y - h - 4, "#a86c58"); line(x - 4, y - h + 6, x - 5, y - h + 12, c[3]);
    }
    person(61, 139, 23, ["#2c1424", "#38206c", "#54309c", "#f4c860"]);
    person(70, 141, 18, ["#3c1c28", "#8c2450", "#c03c68", "#fff0c0"]);
    person(99, 137, 25, ["#1c1028", "#1c3c6c", "#2c5c94", "#e8e8f8"]);
    person(108, 143, 17, ["#4c2028", "#2c6c60", "#40947c", "#ff9060"]);
    clip = null;
  });

  function lantern(rx, ry, red) {
    const ramp = red ? RED : WHITE;
    return bake(() => {
      part(() => {
        ell(82, 80, rx, ry, (x, y) => {
          const u = (x - 82) / rx, v = (y - 80) / ry;
          let l = 1.02 - Math.hypot(u * 0.9 + 0.1, v * 0.8) * 0.66;
          if (ry > 4 && ((y - 80 + 30) % 3 === 0)) l -= 0.18;
          return tone(ramp, l, x, y, 0.5);
        });
        rect(82 - rx * 0.6, 80 - ry - 2, rx * 1.2 + 1, 3, "#24102c"); rect(82 - rx * 0.6, 80 + ry, rx * 1.2 + 1, 2, "#24102c");
        line(82, 80 + ry + 2, 82, 80 + ry + (ry > 5 ? 5 : 3), "#ffc050");
        if (ry > 6) { const c = red ? "#fff4dc" : "#a8182c"; rect(81, 77, 3, 7, c); rect(79, 79, 7, 1, c); rect(79, 82, 7, 1, c); }
      }, "#1c0820");
    }, null);
  }
  const big = [lantern(6.6, 8, true), lantern(6.6, 8, false)];
  const small = [lantern(2.6, 3.2, true), lantern(2.6, 3.2, false)];

  function row(t, y0, sag, count, x0, gap, set, amp, ph, halo) {
    const a = t * TAU / T;
    const wire = x => y0 + Math.sin(clamp((x - 11) / 142, 0, 1) * Math.PI) * sag;
    for (let x = 11; x < 153; x++) px(x, wire(x), "#6c5484");
    for (let i = 0; i < count; i++) {
      const x = x0 + i * gap, y = wire(x);
      const sway = Math.round(Math.sin(a + i * 0.8 + ph) * amp);
      const drop = halo[0];
      glow(x + sway, y + drop, halo[1], halo[1], i & 1 ? "#ffd880" : "#ff6050", 0.34 + Math.sin(a * 3 + i * 2.3) * 0.08, 4);
      line(x, y, x + sway, y + 2, "#6c5484");
      stamp(set[i & 1], x + sway - 82, Math.round(y) + drop - 80);
    }
  }

  const BURSTS = [[46, 67, 22, 0, "#ff5c8c", "#ffd0e0"], [114, 64, 20, 17, "#4ce0ff", "#e0fcff"], [82, 74, 16, 31, "#ffd840", "#fff8c8"]];
  function firework(t, [cx, cy, R2, start, c, hi]) {
    const k = (t - start + T) % T;
    if (k < 6) {
      for (let j = 0; j < 4; j++) px(cx, cy + 24 - k * 4 + j * 2, j ? "#c89060" : "#fff0c0");
      return;
    }
    const q = (k - 6) / 20;
    if (q >= 1) return;
    const r = R2 * (1 - Math.pow(1 - q, 2.4));
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16;
      for (let j = 0; j < 4; j++) {
        const rr = r * (1 - j * 0.14);
        if (q > 0.6 && (i + j + k) % 2) continue;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr + q * q * 7;
        px(x, y, j === 0 ? hi : c);
        if (j < 2 && q < 0.62) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      }
      if (i % 2 === 0 && q < 0.7) px(cx + Math.cos(a + 0.2) * r * 0.45, cy + Math.sin(a + 0.2) * r * 0.45 + q * q * 7, hi);
    }
    if (q < 0.4) glow(cx, cy, R2 * 1.5, R2 * 1.3, c, 0.55 - q, 4);
  }

  function draw(t) {
    cur.set(base); clip = M;
    for (const b of BURSTS) firework(t, b);
    row(t, 82, 8, 13, 22, 10, small, 0.8, 2, [7, 7]);
    row(t, 20, 9, 7, 22, 20, big, 2.2, 0, [12, 15]);
    for (const x of [31, 133]) glow(x, 117, 25, 18, "#ffb848", 0.2 + Math.sin(t * TAU / 16 + x) * 0.07, 4);
    for (let k = 0; k < 10; k++) {
      const p = ((k - t / 2) % 12 + 12) % 12;
      if (p > 7) continue;
      px(Math.round(139 + Math.sin(k * 0.7 - t * TAU / 24) * 2), 121 - k, "#f4e4f0");
    }
    twinkle(t, 13, 134, 40, 2, "#ffffff", "#a0a8f0");
    twinkle(t, 29, 20, 76, 2, "#ffffff", "#a0a8f0");
    twinkle(t, 41, 92, 44, 2, "#ffffff", "#a0a8f0");
    clip = null;
    border(M);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_festival_night_hi;
},
function(){
const furn_wooden_chair_hi = (() => {
  // 木のダイニング椅子　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const OAK = R("4a2018 6e3420 94502a b87038 d6924a ecb464 fbd488 fff0bc");
  const LINE = "#3a1618";
  const streak = (x, y) => (noise(x * 0.85, y * 0.09) - 0.5) * 0.34 - (noise(x * 0.4 + 7, y * 0.05) > 0.68 ? 0.14 : 0);

  function leg(x0, y0, x1, y1, r0, r1) {
    part(() => {
      capsule(x0, y0, x1, y1, r0, r1, OAK, streak);
      line(x1 - r1, y1 - 3, x1 + r1, y1 - 3, OAK[1]);
    }, LINE);
  }
  function bar(x0, y0, x1, y1) {
    part(() => capsule(x0, y0, x1, y1, 2.6, 2.6, OAK.slice(0, 6), (x, y) => (noise(x * 0.09, y * 0.8) - 0.5) * 0.3), LINE);
  }

  const chair = bake(() => {
    bar(77, 118, 40, 126); bar(77, 118, 124, 122);
    leg(76, 90, 76, 132, 4, 3);
    // 背もたれ
    function railY(x) {
      const q = (x - 79) / 47;
      return 23 + q * 11 - Math.sin(clamp(q, 0, 1) * Math.PI) * 9;
    }
    for (const q of [0.29, 0.5, 0.71]) {
      const x = 79 + q * 45;
      part(() => capsule(x + 0.5, railY(x) + 8, x, 79 + q * 11, 3.2, 3.6, OAK.slice(1), streak), LINE);
    }
    leg(122, 92, 125.6, 37, 4.8, 4);
    leg(79, 82, 79, 26, 5, 4.2);
    part(() => {
      for (let x = 75; x <= 130; x++) {
        const top = railY(x) - 4 + Math.pow(Math.abs(x - 102.5) / 28, 6) * 4;
        const bot = railY(x) + 14 - Math.pow(Math.abs(x - 102.5) / 28, 6) * 4;
        for (let y = Math.round(top); y <= bot; y++) {
          const v = (y - top) / (bot - top);
          let l = 0.76 - (x - 75) * 0.0045 - v * 0.18;
          if (v < 0.14) l = 0.94 - (x - 75) * 0.003;
          if (v > 0.84) l -= 0.2;
          px(x, y, grain(OAK, l, x, y, x, y * 1.5 - x * 0.3));
        }
      }
    }, LINE);
    const hx = 102, hy = Math.round(railY(102) + 3);
    part(() => {
      for (const [y, a, b] of [[0, 1, 3], [1, 0, 4], [2, 0, 5], [3, 1, 4], [4, 2, 3], [5, 3, 2], [6, 4, 0]]) {
        if (b) {
          rect(hx - 4 + a, hy + y, b, 1, "#3a1618");
          rect(hx + 5 - a - b, hy + y, b, 1, "#3a1618");
        }
      }
      rect(hx, hy + 2, 1, 5, "#3a1618");
    }, OAK[6]);
    // 座面
    const S = [[34, 95], [74, 78], [128, 91], [86, 110]];
    leg(40, 100, 35, 141, 4.6, 3.3);
    leg(122, 97, 127, 137, 4.6, 3.3);
    part(() => {
      poly([S[0], S[3], [86, 119], [37, 104], [34, 100]], (x, y) => grain(OAK, 0.54 - (x - 34) * 0.0016 - (y - 95) * 0.004, x, y, x, y * 1.4 - x * 0.4));
      poly([S[3], S[2], [128, 96], [125, 100], [86, 119]], (x, y) => grain(OAK, 0.33 - (x - 86) * 0.001, x, y, x, y * 1.4 + x * 0.6));
    }, LINE);
    part(() => {
      poly([[34, 95], [37, 92], [71, 79], [77, 78], [124, 89], [128, 91], [125, 94], [90, 109], [83, 109], [38, 97]], (x, y) => {
        const along = x * 0.92 + y * 0.38, across = y * 0.92 - x * 0.38;
        const plank = Math.floor((across + 100) / 9);
        let l = 0.78 + (hash(plank, 2) - 0.5) * 0.14 - (x - 34) * 0.0014;
        if (((across + 100) % 9) < 0.9) l -= 0.3;
        return grain(OAK, l, x, y, along, across * 1.6);
      });
      path([[35, 95], [85, 109], [127, 91]], OAK[7]);
    }, LINE);
    bar(38, 127, 85, 137); bar(85, 137, 125, 123);
    leg(85, 114, 85, 149, 5, 3.6);
    for (const [x, y] of [[85, 113], [40, 99], [122, 95]]) { rect(x - 1, y - 1, 2, 2, OAK[1]); px(x - 1, y - 1, OAK[5]); }
  }, null);

  const lift = t => {
    if (t >= 6 && t < 22) return Math.round(Math.sin((t - 6) / 16 * Math.PI) * 5);
    if (t >= 24 && t < 32) return Math.round(Math.sin((t - 24) / 8 * Math.PI) * 2);
    return 0;
  };

  function draw(t) {
    const h = lift(t), s = 1 - h * 0.035;
    ell(82, 139, 49 * s, 13 * s, (x, y) => {
      const q = Math.hypot((x - 82) / (49 * s), (y - 139) / (13 * s));
      return bayer(x, y) < (1.05 - q) * 1.5 ? rgb(q < 0.6 ? "#8c80ac" : "#a89cc4") : 0;
    });
    stamp(chair, 0, -h);
    const sweep = -20 + t * 6.2;
    for (let k = 0; k < chair.idx.length; k++) {
      const j = chair.idx[k], x = j % N, y = j / N | 0, d = x + y * 0.55 - sweep;
      if (d < 0 || d > 11 || (chair.val[k] & 255) < 120) continue;
      tint(x, y - h, "#fff8d8", d > 3 && d < 8 ? 0.55 : 0.28);
    }
    twinkle(t, 14, 86, 20 - 6, 4);
    twinkle(t, 30, 45, 88, 3);
    twinkle(t, 40, 136, 62, 3, "#ffffff", "#f0a830");
    twinkle(t, 22, 27, 48, 3, "#ffffff", "#f0a830");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_wooden_chair_hi;
},
function(){
const furn_study_lamp_hi = (() => {
  // 白いデスクライト　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const BODY = R("6c6c94 9696b8 bcbcd6 dcdcec f0f0f8 fcfcff ffffff");
  const METAL = R("2c2c48 484c6c 70769a a0a8c4 d0d8e8 ffffff");
  const LINE = "#34305a";

  const spot = bake(() => {
    for (let y = 126; y <= 154; y++) for (let x = 56; x <= 156; x++) {
      const q = Math.hypot((x - 106) / 49, (y - 140) / 13);
      if (q >= 1) continue;
      const v = (1 - q) * 2.2 + bayer(x, y) * 0.5;
      px(x, y, v > 1.5 ? "#fffef0" : v > 0.95 ? "#fff8c8" : v > 0.5 ? "#ffee98" : bayer(x, y) < v * 1.6 ? "#f8da70" : 0);
    }
  }, null);

  const book = bake(() => {
    part(() => {
      poly([[78, 135], [106, 138], [134, 133], [140, 146], [107, 152], [74, 148]], "#3c6cb4");
    }, "#1c2450");
    part(() => {
      poly([[80, 133], [94, 132], [106, 137], [106, 147], [92, 143], [77, 145]], (x, y) => tone(BODY.slice(2), 0.92 - (x - 96) * 0.012 * (x > 94 ? 1 : 0), x, y));
      poly([[106, 137], [118, 131], [132, 131], [136, 143], [120, 143], [106, 147]], (x, y) => tone(BODY.slice(2), 0.62 + (x - 106) * 0.014, x, y));
    }, "#4c4874");
    line(106, 137, 106, 147, "#8484ac");
    for (let k = 0; k < 3; k++) {
      line(83, 136 + k * 3, 100 - (k === 2 ? 6 : 0), 137 + k * 3, "#8c94c8");
      line(111, 138 + k * 3 - 2, 128 - (k === 1 ? 5 : 0), 135 + k * 3, "#8c94c8");
    }
    part(() => {
      capsule(122, 149, 144, 137, 1.8, 1.8, R("a85c10 e09420 ffc838 ffe888"));
      poly([[121, 148], [117, 152], [123, 151]], "#f4d4a0"); px(117, 152, "#2c2030");
      capsule(143, 137.5, 146, 136, 2, 2, R("8c2c48 d05070 f88898 ffc0c8"));
    }, "#3c2030");
  }, null);

  function segment(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, m = Math.hypot(dx, dy), nx = -dy / m * 4.2, ny = dx / m * 4.2;
    for (const s of [-1, 1]) {
      part(() => capsule(x0 + nx * s, y0 + ny * s, x1 + nx * s, y1 + ny * s, 2.6, 2.6, BODY), LINE);
    }
    line(x0 + dx * 0.2, y0 + dy * 0.2, x0 + dx * 0.78, y0 + dy * 0.78, METAL[2]);
  }
  function knob(x, y, r) {
    part(() => ell(x, y, r, r, ball(x - 1, y - 1, r + 2, r + 2, BODY)), LINE);
    part(() => ell(x, y, r * 0.45, r * 0.45, ball(x - 1, y - 1, r * 0.8, r * 0.8, METAL)), "#2c2c48");
    px(x - 1, y - 1, "#ffffff");
  }

  const lamp = bake(() => {
    // 台座
    part(() => {
      rect(23, 139, 49, 7, (x, y) => tone(BODY, 0.62 - (x - 23) * 0.008, x, y));
      ell(47, 146, 24, 7.5, (x, y) => tone(BODY, 0.56 - (x - 23) * 0.007, x, y));
    }, LINE);
    part(() => ell(47, 139, 24, 7.5, (x, y) => tone(BODY, 1.0 - (x - 30) * 0.007 - (y - 134) * 0.012, x, y)), LINE);
    part(() => ell(56, 141, 4.4, 1.8, "#58d0ff"), "#2c4c80");
    px(54, 140, "#e8ffff");
    part(() => rect(35, 130, 12, 9, (x, y) => tone(BODY, 0.9 - (x - 35) * 0.055, x, y)), LINE);
    segment(41, 130, 26, 81);
    segment(26, 81, 72, 34);
    knob(41, 130, 6);
    knob(26, 81, 7);
    curve([[47, 135], [52, 122], [36, 104], [31, 90]], METAL[1], 2);
    // シェード
    part(() => capsule(72, 34, 86, 34, 4, 4, BODY), LINE);
    part(() => {
      for (let y = 18; y <= 68; y++) for (let x = 62; x <= 146; x++) {
        const dx = x - 104, dy = y - 48, u = dx * 0.94 + dy * 0.34, v = dy * 0.94 - dx * 0.34;
        if (v > 8 || v < -26) continue;
        const half = 31 * Math.sqrt(Math.max(0, 1 - Math.pow((8 - v) / 34, 2.3)));
        if (Math.abs(u) > half) continue;
        const nu = u / 32, nv = (v - 8) / 34, z = Math.sqrt(Math.max(0, 1 - nu * nu - nv * nv));
        let l = 0.3 + 0.72 * Math.max(0, -0.46 * nu - 0.56 * nv + 0.62 * z);
        if (v > 4) l -= 0.14;
        if (v > 3 && v < 4.4) l = 0.3;
        px(x, y, tone(BODY, l, x, y, 0.5));
      }
    }, LINE);
    part(() => capsule(96, 22, 100, 21, 3.6, 3.6, METAL.slice(1)), LINE);
    part(() => {
      for (let y = 40; y <= 76; y++) for (let x = 70; x <= 142; x++) {
        const dx = x - 107, dy = y - 56, u = dx * 0.94 + dy * 0.34, v = dy * 0.94 - dx * 0.34;
        const q = Math.hypot(u / 29, (v + 0.5) / 7.4);
        if (q > 1) continue;
        px(x, y, q > 0.84 ? tone(BODY, 0.42 + (v > 0 ? 0.24 : 0), x, y) : q > 0.66 ? "#f0d890" : q > 0.42 ? "#fff4b8" : "#fffef2");
      }
    }, LINE);
    for (const [x, y] of [[90, 37], [91, 36], [93, 35], [94, 34], [97, 33], [88, 40]]) px(x, y, "#ffffff");
  }, null);

  const beam = [];
  for (let y = 57; y < 140; y++) {
    const q = (y - 56) / 84;
    const left = 80 - q * 22, right = 134 + q * 17;
    for (let x = Math.round(left); x <= right; x++) {
      if (y < 56 + (x - 107) * 0.36 + 6) continue;
      const u = Math.abs((x - (left + right) / 2) / ((right - left) / 2));
      beam.push(y * N + x, (1 - u * u * 0.8) * (1 - q * 0.58), Math.hypot(x - 107, y - 56));
    }
  }

  function draw(t) {
    const a = t * TAU / T, breathe = Math.sin(a) * 0.05;
    stamp(spot);
    for (let i = 0; i < beam.length; i += 3) {
      const j = beam[i], x = j % N, y = j / N | 0;
      const ring = Math.sin(beam[i + 2] * 0.2 - a * 3);
      const d = beam[i + 1] * (0.5 + breathe + ring * 0.11);
      if (bayer(x, y) < d) px(x, y, beam[i + 1] > 0.7 ? "#fffbe0" : beam[i + 1] > 0.42 ? "#fff2ac" : "#f6dc80");
    }
    stamp(book);
    stamp(lamp);
    const sweep = 40 + t * 4.6;
    for (let y = 18; y < 52; y++) {
      const x = Math.round(sweep - (y - 18) * 0.6);
      for (let k = 0; k < 4; k++) if (x + k > 82 && x + k < 132 && y < 56 - Math.abs(x + k - 104) * 0.1 - 8 + (x + k - 104) * 0.36) tint(x + k, y, "#ffffff", k === 1 || k === 2 ? 0.8 : 0.4);
    }
    for (let i = 0; i < 9; i++) {
      const q = ((t + i * 16) % 48) / 48;
      const x = Math.round(84 + hash(i, 44) * 52 + Math.sin(q * TAU + i) * 4);
      const y = Math.round(72 + hash(45, i) * 48 + q * 10);
      if (Math.sin(q * Math.PI) > 0.5) { px(x, y, "#ffffff"); px(x + 1, y, "#ffe890"); px(x, y + 1, "#ffe890"); }
    }
    glow(47, 139, 9, 5, "#80e0ff", 0.3 + Math.sin(a * 2) * 0.25, 3);
    twinkle(t, 6, 90, 33, 4);
    twinkle(t, 28, 26, 79, 3);
    twinkle(t, 40, 143, 104, 3, "#ffffff", "#f0c048");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_study_lamp_hi;
},
function(){
const furn_rug_round_hi = (() => {
  // 丸い編みラグ　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const BEIGE = R("8c5c40 ae7c54 cca070 e4c092 f4d8ae fcead0");
  const BLUE = R("3c5c94 5484bc 74a8d8 98c8ec bce0f8 e0f4ff");
  const CREAM = R("948494 bcacb4 dcd0cc f0e8de fcf8ee ffffff");
  const LINE = rgb("#3c2434"), SEAM = rgb("#7c5460");
  const CX = 82, CY = 80, RX = 68, RY = 48;
  const BANDS = [[0.15, BEIGE], [0.28, CREAM], [0.41, BLUE], [0.54, CREAM], [0.67, BEIGE], [0.79, CREAM], [0.9, BLUE], [2, BEIGE]];

  function yarn(x, y, r, th) {
    let k = 0;
    while (r > BANDS[k][0]) k++;
    const ramp = BANDS[k][1];
    const inner = k ? BANDS[k - 1][0] : 0, outer = Math.min(1.02, BANDS[k][0]);
    const v = (r - inner) / (outer - inner);
    const light = 0.68 - (x - CX) * 0.0015 - (y - CY) * 0.0028;
    if (k === 0) {
      const s = (r * 33 - th / TAU + 8) % 1;
      return tone(ramp, light + 0.14 - (s < 0.26 ? 0.3 : 0) + (noise(x * 0.8, y * 0.8) - 0.5) * 0.24, x, y, 0.5);
    }
    if (r - inner < 0.012) return tone(ramp, light - 0.46, x, y, 0.3);
    const count = Math.round((inner + outer) * 34);
    const braid = ((th / TAU + 1) * count + (v - 0.5) * (k % 2 ? 0.9 : -0.9) + k * 0.37) % 1;
    let l = light + 0.2 - Math.abs(v - 0.4) * 0.52 - Math.pow(Math.abs(braid - 0.5) * 2, 4) * 0.4;
    l += (noise(x * 0.85, y * 0.85) - 0.5) * 0.22;
    return tone(ramp, l, x, y, 0.45);
  }

  const cells = [];
  for (let y = CY - 56; y <= CY + 62; y++) {
    for (let x = CX - 76; x <= CX + 76; x++) {
      if (x < 2 || x > N - 3 || y < 2 || y > N - 3) continue;
      const u = (x - CX) / RX, v = (y - CY) / RY;
      const r = Math.hypot(u, v), side = Math.hypot(u, (y - CY - 7) / RY);
      if (r > 1.08 && side > 1.08) continue;
      cells.push({ i: y * N + x, x, y, r, side, th: Math.atan2(v, u), col: yarn(x, y, Math.min(r, 1.015), Math.atan2(v, u)) });
    }
  }
  const mask = new Uint8Array(N * N);

  function draw(t) {
    const a = t * TAU / T;
    mask.fill(0);
    ell(CX + 3, CY + 12, RX - 1, RY + 1, (x, y) => bayer(x, y) < 0.55 ? rgb("#9c8cb0") : 0);
    for (const c of cells) {
      const th = c.th;
      const w = Math.sin(th * 7 - a * 2) * 0.017 + Math.sin(th * 3 + a) * 0.009;
      const lim = 1 + w;
      if (c.r <= lim) {
        let col = c.col;
        if (c.r > 0.79) {
          const rr = Math.min(1.015, c.r - w * c.r * c.r * c.r);
          col = yarn(c.x, c.y, rr, th);
          const fold = Math.cos(th * 7 - a * 2) * Math.sin(th);
          if (c.r > 0.9 && fold > 0.45) col = mix(col, 0xfff4ffff, 0.28);
          else if (c.r > 0.9 && fold < -0.45) col = mix(col, 0xff4c2c5c, 0.18);
        }
        cur[c.i] = col; mask[c.i] = 1;
      } else if (c.side <= lim) {
        const rib = ((th / TAU + 1) * 96) % 1;
        cur[c.i] = tone(BEIGE, 0.32 - (c.x - CX) * 0.0016 - (rib < 0.3 ? 0.18 : 0) - (c.side > lim - 0.035 ? 0.14 : 0), c.x, c.y);
        mask[c.i] = 2;
      }
    }
    for (const c of cells) {
      const i = c.i;
      if (!mask[i]) {
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) cur[i] = LINE;
      } else if (mask[i] === 2 && (mask[i - N] === 1)) cur[i] = SEAM;
    }
    for (let k = 0; k < 74; k++) {
      const th = k * TAU / 74 + hash(k, 3) * 0.05;
      const w = Math.sin(th * 7 - a * 2) * 0.017 + Math.sin(th * 3 + a) * 0.009;
      const sway = Math.sin(a * 2 + k) * 0.7;
      const x = CX + Math.cos(th) * RX * (1 + w), y = CY + Math.sin(th) * RY * (1 + w) + (Math.sin(th) > 0 ? 7 : 0);
      const ex = x + Math.cos(th) * 3 + sway, ey = y + Math.sin(th) * 2.4;
      line(x, y, ex, ey, k % 3 === 0 ? "#fcead0" : "#cca070");
      px(ex + Math.cos(th), ey + Math.sin(th), "#8c5c58");
    }
    const sweep = -10 + t * 6;
    for (const c of cells) {
      if (mask[c.i] !== 1) continue;
      const d = c.x + c.y * 0.8 - sweep;
      if (d > 0 && d < 16) cur[c.i] = mix(cur[c.i], 0xffd8f4ff, d > 4 && d < 12 ? 0.3 : 0.15);
    }
    for (const [x, y, ph] of [[58, 56, 0], [112, 70, 16], [74, 104, 32]]) {
      const k = (t - ph + 48) % 48;
      if (k < 12) spark(x, y, [1, 1, 2, 2, 3, 3, 3, 3, 2, 2, 1, 1][k], "#ffffff", "#fff0b0");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_rug_round_hi;
},
function(){
const furn_wall_shelf_hi = (() => {
  // 壁掛け木製棚　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const WOOD = R("3c1a1c 5c2c22 82442a a86434 c88844 e4ac5c f6cc80 ffe8ac");
  const IRON = R("18142c 2c2844 484466 6c6a8c 9c9cbc");
  const POT = R("6c241c 943a24 bc5430 de7440 f49c60 ffc48c");
  const LEAF = R("1c4844 2c6c58 449470 68b88c 98d8a8 ccf4c8");
  const TIP = R("8c2c50 c85070 f08498 ffbcc4");
  const MUG = R("8888ac b0b0cc d8d8e8 f0f0f8 ffffff");
  const BOOKA = R("182858 24448c 3068bc 4890dc 78b8f4");
  const BOOKB = R("5c1428 8c2034 bc3440 e05850 fc8c74");
  const PAGE = R("b89c84 dcc8a8 f4e8cc fffaec");

  const base = bake(() => {
    for (const x of [32, 125]) {
      part(() => {
        rect(x, 120, 7, 29, (a, b) => tone(IRON, 0.72 - (a - x) * 0.1, a, b));
        const arc = spline([[x + 3, 146], [x + 6, 133], [x + 14, 124], [x + 22, 121]], 12);
        for (let i = 1; i < arc.length; i++) capsule(arc[i - 1][0], arc[i - 1][1], arc[i][0], arc[i][1], 2.4, 2.4, IRON);
        rect(x, 120, 26, 4, (a, b) => tone(IRON, 0.66 - (b - 120) * 0.14, a, b));
      }, "#100c20");
      for (const y of [128, 142]) { rect(x + 2, y, 3, 3, IRON[4]); px(x + 4, y + 2, IRON[0]); }
    }
    part(() => {
      poly([[21, 100], [143, 100], [152, 111], [12, 111]], (x, y) => grain(WOOD, 0.84 - (x - 8) * 0.0013 - (111 - y) * 0.012, x, y, x, y * 2.4));
    }, "#2c1018");
    part(() => rect(12, 111, 141, 10, (x, y) => grain(WOOD, 0.54 - (y - 111) * 0.028 - (x - 8) * 0.0012, x, y, x, y * 1.8)), "#2c1018");
    line(13, 111, 151, 111, WOOD[7]); line(13, 120, 151, 120, WOOD[1]);
    for (const [x, y] of [[46, 115], [120, 116]]) { ell(x, y, 3, 1.8, WOOD[1]); ell(x, y, 1.4, 0.6, WOOD[3]); }
    for (const [x, rx] of [[41, 22], [91, 30], [129, 17]]) ell(x, 106, rx, 2.6, WOOD[2]);

    // 本二冊
    part(() => {
      rect(70, 44, 16, 62, (x, y) => tone(BOOKA, 0.72 - (x - 70) * 0.036 + (x < 73 ? 0.2 : 0) + (noise(x * 0.9, y * 0.9) - 0.5) * 0.2, x, y));
      for (const y of [50, 54, 94]) rect(70, y, 16, 2, (a, b) => tone(R("a87018 e0a830 ffd858 fff0a8"), 0.8 - (a - 70) * 0.04, a, b));
      rect(73, 62, 10, 22, PAGE[2]); rect(73, 62, 10, 1, PAGE[3]);
      for (let y = 66; y < 82; y += 4) rect(77, y, 3, 2, BOOKA[1]);
    }, "#10142c");
    part(() => rect(72, 40, 14, 4, (x, y) => (y === 40 || x % 3) ? PAGE[2] : PAGE[1]), "#10142c");
    part(() => {
      poly([[88, 53], [103, 49], [117, 103], [102, 107]], (x, y) => {
        const u = (x - 88) - (y - 53) * 0.259;
        return tone(BOOKB, 0.72 - u * 0.036 + (u < 3 ? 0.2 : 0) + (noise(x * 0.9, y * 0.9) - 0.5) * 0.2, x, y);
      });
      for (const s of [6, 10, 44]) line(88 + s * 0.259, 53 + s, 103 + s * 0.259, 49 + s, "#ffd858", 2);
      for (let s = 20; s < 36; s += 4) line(94 + s * 0.259, 52 + s, 100 + s * 0.259, 50.5 + s, "#fff0d0");
    }, "#2c0c18");

    // マグカップ
    part(() => curve([[139, 80], [148, 81], [150, 89], [146, 96], [138, 98]], MUG[2], 4), "#2c2850");
    part(() => {
      for (let y = 75; y <= 105; y++) {
        const hw = 14.6 - (y > 100 ? (y - 100) * 0.7 : 0);
        for (let x = Math.round(126 - hw); x <= 126 + hw; x++) {
          const u = (x - 126) / 15;
          px(x, y, tone(MUG, Math.cos((u + 0.42) * 1.25) * 0.88 + 0.12, x, y, 0.5));
        }
      }
    }, "#2c2850");
    part(() => ell(126, 75, 14.4, 3.6, MUG[4]), "#2c2850");
    ell(126, 75.6, 11.6, 2.4, "#5c2c18"); ell(124, 75.2, 5, 1, "#a86c38");
    part(() => {
      for (let y = 85; y <= 91; y++) {
        const w = [2, 4, 5, 4, 3, 2, 1][y - 85];
        rect(126 - w - (y === 85 ? 1 : 0), y, w, 1, "#f86c80"); rect(126 + (y === 85 ? 1 : 0), y, w, 1, "#f86c80");
      }
      rect(126, 86, 1, 6, "#f86c80"); px(123, 86, "#ffc4cc");
    }, null);

    // 植木鉢
    part(() => {
      poly([[28, 83], [56, 83], [52, 103], [49, 106], [35, 106], [32, 103]], (x, y) => tone(POT, Math.cos(((x - 42) / 15 + 0.42) * 1.25) * 0.82 + 0.08 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.18 - (y < 86 ? 0.24 : 0), x, y));
    }, "#3c1014");
    part(() => rect(25, 76, 35, 7, (x, y) => tone(POT, Math.cos(((x - 42) / 19 + 0.42) * 1.2) * 0.84 + 0.14 - (y - 76) * 0.04, x, y)), "#3c1014");
    ell(42.5, 76, 16, 2.6, (x, y) => tone(R("24100c 442418 6c4028 946040"), 0.4 + (hash(x, y) - 0.5), x, y));
    for (const x of [35, 42, 49]) { px(x, 94, "#ffd0a0"); px(x + 1, 95, "#ffd0a0"); px(x + 2, 94, "#ffd0a0"); }
  }, null);

  function leaf(x, y, ang, len, w, shade) {
    part(() => {
      const c = Math.cos(ang), s = Math.sin(ang);
      for (let j = -len; j <= len * 2; j++) for (let i = -len; i <= len * 2; i++) {
        const dx = i * 0.999, dy = j;
        const u = (dx * c + dy * s) / len, v = (-dx * s + dy * c);
        if (u < 0 || u > 1) continue;
        const half = w * Math.pow(Math.sin(Math.min(0.98, u * 0.84 + 0.1) * Math.PI), 0.72);
        if (Math.abs(v) > half) continue;
        const col = u > 0.87 ? tone(TIP, 0.5 + u * 0.3 - v / half * 0.3, Math.round(x + i), Math.round(y + j))
          : tone(LEAF, shade + u * 0.3 - (v / (half + 0.1)) * (c >= 0 ? 0.3 : -0.3), Math.round(x + i), Math.round(y + j));
        px(x + i, y + j, col);
      }
    }, "#10303c");
  }
  const plants = new Map();
  function plant(s) {
    let p = plants.get(s);
    if (!p) {
      p = bake(() => {
        const x = 42, y = 74, k = s * 0.035;
        for (const [ang, len, w, sh] of [[-3.0, 22, 5, 0.3], [-0.14, 22, 5, 0.26], [-2.45, 27, 6, 0.36], [-0.7, 26, 6, 0.32], [-1.83, 29, 6, 0.42], [-1.24, 28, 6, 0.4]]) {
          leaf(x, y, ang + k, len, w, sh);
        }
        for (const [ang, len, w, sh] of [[-2.82, 16, 5, 0.5], [-0.34, 16, 5, 0.46], [-2.12, 19, 5.6, 0.56], [-1.0, 18, 5.6, 0.54], [-1.55, 17, 5, 0.66]]) {
          leaf(x, y + 2, ang + k * 0.6, len, w, sh);
        }
        px(x - 2 + s, y - 10, "#ffffff");
      }, null);
      plants.set(s, p);
    }
    return p;
  }

  function draw(t) {
    const a = t * TAU / T;
    stamp(base);
    stamp(plant(Math.round(Math.sin(a) * 3)));
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 24; i++) {
        const q = i / 24;
        if ((i - t / 2 + k * 6 + 48) % 12 > 8) continue;
        const x = Math.round(121 + k * 10 + Math.sin(i * 0.33 - a * 2 + k * 2) * 3), y = 70 - i;
        px(x, y, q < 0.6 ? "#ffffff" : "#c0c4e4");
        if (q > 0.12 && q < 0.75) { px(x + 1, y, "#dce0f4"); px(x - 1, y, "#a8a8cc"); }
      }
    }
    const sweep = -16 + t * 6.4;
    for (let y = 40; y < 122; y++) {
      const x = Math.round(sweep - (y - 80) * 0.4);
      for (let k = 0; k < 7; k++) {
        const xx = x + k;
        const onMug = xx > 113 && xx < 139 && y > 79 && y < 104;
        const onBook = xx > 71 && xx < 85 && y > 44 && y < 104;
        const onPlank = y > 112 && y < 120;
        if (onMug || onBook || onPlank) tint(xx, y, "#ffffff", k > 1 && k < 5 ? 0.45 : 0.22);
      }
    }
    twinkle(t, 7, 75, 47, 3);
    twinkle(t, 21, 118, 81, 3);
    twinkle(t, 34, 140, 113, 3);
    twinkle(t, 42, 20, 62, 3, "#ffffff", "#f0b848");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_wall_shelf_hi;
},
function(){
const furn_floor_cushion_mint_hi = (() => {
  // ミントの大クッション　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const MINT = R("2c6474 3c8488 52a89c 70c4ac 92dcbc b4ecce d4f8e0 f0fff0");
  const LINE = "#1c4458";
  const BASE = 124;

  // k：つぶれ具合（正で横に広がる）
  function body(k) {
    const W = 66 * (1 + k * 0.062), H = 76 * (1 - k * 0.125), cy = BASE - H * 0.46;
    const up = H * 0.54, down = H * 0.46;
    const lay = new Uint8Array(N * N);
    part(() => {
      for (let y = Math.round(cy - up); y <= BASE; y++) {
        const v = y < cy ? (y - cy) / up : (y - cy) / down;
        const half = W * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), y < cy ? 2.3 : 3.4)), y < cy ? 0.5 : 0.42);
        for (let x = Math.round(82 - half); x <= 82 + half; x++) {
          const u = (x - 82) / W, z = Math.sqrt(Math.max(0, 1 - u * u * 0.9 - v * v * 0.82));
          let l = 0.1 + 0.9 * Math.max(0, -0.4 * u - 0.6 * v + 0.66 * z);
          const tx = u * 66 / Math.max(0.45, z + 0.3), ty = v * 40 / Math.max(0.5, z + 0.35);
          const warp = ((Math.floor(tx * 0.8) + Math.floor(ty * 0.8)) & 1) ? 0.045 : -0.035;
          l += warp + (noise(tx * 0.45, ty * 0.45) - 0.5) * 0.16;
          // 中央ボタンから放射状の縫い目
          const bu = u, bv = (v + 0.42) * 0.66;
          const rad = Math.hypot(bu, bv), ang = Math.atan2(bv, bu);
          const sector = ((ang + rad * 0.55) / TAU * 6 + 6.25) % 1;
          const near = Math.abs(sector - 0.5) * rad * TAU / 6 * 66;
          if (rad > 0.09 && v < 0.34) {
            if (near < 0.9) l -= 0.3;
            else if (near < 2.3) l += sector < 0.5 ? 0.1 : -0.12;
          }
          l += Math.sin(sector * Math.PI * 2 - 1.2) * 0.05;
          if (rad < 0.2) l -= (0.2 - rad) * 1.3 - (rad > 0.14 ? 0.08 : 0);
          // 胴の縁取りパイピング
          const seam = v - (0.38 - u * u * 0.16);
          if (Math.abs(seam) < 0.028) l += 0.3;
          else if (seam > 0 && seam < 0.1) l -= 0.24;
          if (v > 0.82) l -= (v - 0.82) * 1.2;
          if (u > 0.55 && v > 0.5) l += 0.05;
          px(x, y, tone(MINT, l, x, y, 0.55));
          lay[y * N + x] = 1;
        }
      }
    }, LINE, 2);
    const by = Math.round(cy - 0.42 * up);
    part(() => ell(82, by, 6.4, 4.4 * (1 - k * 0.1), ball(80, by - 2, 8, 6, MINT.slice(1))), LINE);
    px(79, by - 2, "#ffffff"); px(80, by - 2, "#ffffff"); px(79, by - 1, "#ffffff");
    for (const [dx, dy, ex, ey] of [[-9, 0, -16, 1], [9, 0, 16, -1], [-6, 5, -11, 10], [7, 5, 12, 10], [-5, -5, -9, -9], [6, -5, 10, -9]]) {
      line(82 + dx, by + dy, 82 + ex, by + ey, MINT[2]);
      line(82 + dx, by + dy + 1, 82 + ex, by + ey + 1, MINT[6]);
    }
    // タグ
    const tx = Math.round(82 + W * 0.52), ty = Math.round(cy + down * 0.66);
    part(() => rect(tx, ty, 9, 7, (x, y) => rgb(y === ty + 2 || y === ty + 4 ? (x > tx + 1 && x < tx + 7 ? "#f07c8c" : "#fff8ec") : "#fff8ec")), "#3c5468");
    return { W, top: Math.round(cy - up) };
  }

  const shapes = new Map();
  function shape(q) {
    let s = shapes.get(q);
    if (!s) {
      let info;
      const buf = snap(() => {
        const W = 66 * (1 + q / 12 * 0.062);
        ell(82, BASE + 4, W + 3, 10, (x, y) => {
          const d = Math.hypot((x - 82) / (W + 3), (y - BASE - 4) / 10);
          return bayer(x, y) < (1.05 - d) * 2 ? rgb(d < 0.7 ? "#8488ac" : "#a4a8c8") : 0;
        });
        info = body(q / 12);
      });
      s = { buf, info };
      shapes.set(q, s);
    }
    return s;
  }

  const squash = t => t < 24 ? Math.sin(t / 24 * TAU) * 1 : Math.sin((t - 24) / 24 * TAU) * 0.45;

  function draw(t) {
    const k = squash(t), q = Math.round(k * 12);
    const s = shape(q);
    cur.set(s.buf);
    const W = s.info.W, top = s.info.top;
    if (t >= 4 && t < 12) {
      const d = t - 4;
      for (const side of [-1, 1]) {
        const x = Math.round(82 + side * (W * 0.86 + d * 0.9));
        const y = BASE - 2;
        ell(x, y - d, 3.6 - d * 0.32, 3 - d * 0.28, "#ffffff");
        ell(x + side * 3, y + 2 - d * 0.5, 2.6 - d * 0.24, 2.2 - d * 0.2, "#d4f8e0");
        line(x - side * 2, top + 26 + d, x + side * 3, top + 22 + d, "#70c4ac", 2);
      }
    }
    const sweep = -20 + t * 6.5;
    for (let y = top + 4; y < top + 26; y++) for (let x = 24; x < 120; x++) {
      const d = x + y * 0.8 - sweep;
      if (d > 0 && d < 9 && cur[y * N + x] !== rgb(LINE)) tint(x, y, "#ffffff", d > 2 && d < 7 ? 0.32 : 0.16);
    }
    twinkle(t, 16, 36, top + 2, 4, "#ffffff", "#70c4ac");
    twinkle(t, 30, 132, top + 10, 3, "#ffffff", "#70c4ac");
    twinkle(t, 41, 146, top + 34, 3, "#ffffff", "#f0b848");
    twinkle(t, 6, 19, top + 36, 3, "#ffffff", "#f0b848");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_floor_cushion_mint_hi;
},
function(){
const furn_kitchen_cabinet_hi = (() => {
  // 白い食器棚　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const WHITE = R("66688e 9092b4 b8bad4 d6d8ea ececf6 f9f9fd ffffff");
  const WOOD = R("4a2018 743820 a05c30 c88444 e8ac60 fcd088");
  const INNER = R("5c6488 747ea0 8c98b8 a6b4cc");
  const BRASS = R("7c4c14 b88224 e8b83c ffe078 fff8c0");
  const PLATE = R("8c94bc b8c0dc dce4f4 f6faff ffffff");
  const LINE = "#3a3660";

  const glass = [];
  const base = bake(() => {
    const flat = (x, y, w, h, lvl) => rect(x, y, w, h, (a, b) => tone(WHITE, lvl - (a - x) / w * 0.12 - (b - y) / h * 0.08, a, b, 0.4));
    // 脚
    part(() => {
      for (const x of [35, 119]) poly([[x, 143], [x + 11, 143], [x + 9, 148], [x + 8, 153], [x + 3, 153], [x + 2, 148]], (a, b) => tone(WHITE, 0.58 - (a - x) * 0.025, a, b));
    }, LINE);
    // 上部本体
    part(() => flat(33, 18, 98, 73, 0.78), LINE);
    part(() => rect(33, 18, 98, 3, WHITE[2]), null);
    part(() => {
      poly([[26, 10], [138, 10], [138, 13], [133, 19], [31, 19], [26, 13]], (x, y) => tone(WHITE, y < 13 ? 0.96 - (x - 26) * 0.0014 : 0.72 - (y - 13) * 0.06 - (x - 26) * 0.0016, x, y, 0.4));
      line(27, 13, 137, 13, WHITE[2]);
    }, LINE);
    for (const x0 of [37, 84]) {
      part(() => flat(x0, 22, 43, 66, 0.9), LINE);
      rect(x0 + 4, 26, 35, 58, (x, y) => tone(INNER, 0.66 - (y - 26) * 0.006 - (x - x0 < 8 ? 0.26 : 0) - (y < 30 ? 0.28 : 0), x, y));
      rect(x0 + 3, 25, 37, 1, WHITE[1]); rect(x0 + 3, 25, 1, 60, WHITE[1]);
      rect(x0 + 4, 84, 36, 1, WHITE[6]); rect(x0 + 39, 26, 1, 59, WHITE[6]);
      for (let y = 26; y < 84; y++) for (let x = x0 + 4; x < x0 + 39; x++) glass.push(y * N + x);
      for (const y of [53]) {
        rect(x0 + 4, y, 35, 4, (x, b) => tone(WHITE, b === y ? 0.98 : 0.6 - (b - y) * 0.1, x, b));
        rect(x0 + 4, y + 4, 35, 2, INNER[0]);
      }
    }
    // 皿（立てかけ）
    function standing(cx, cy, r, rim) {
      part(() => {
        ell(cx, cy, r, r, ball(cx - 2, cy - 2, r + 4, r + 4, PLATE));
        for (let i = 0; i < 80; i++) {
          const a = i * TAU / 80;
          px(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), rim);
        }
        ell(cx, cy, r * 0.5, r * 0.5, ball(cx + 2, cy + 2, r * 0.8, r * 0.8, PLATE.slice(1)));
      }, LINE);
    }
    standing(52, 41, 11, "#4c84d8"); standing(68, 43, 9, "#e86078");
    standing(112, 43, 9, "#48a878"); standing(98, 41, 11, "#e8a038");
    // 積み皿
    function stackPlates(cx, y, n, rx) {
      for (let k = 0; k < n; k++) {
        part(() => {
          ell(cx, y - k * 3, rx, 2.4, ball(cx - 4, y - k * 3 - 2, rx + 6, 5, PLATE));
          rect(cx - rx + 3, y - k * 3 + 2, rx * 2 - 5, 1, PLATE[1]);
        }, LINE);
      }
    }
    // マグカップ
    function mug(x, y, c) {
      part(() => curve([[x + 9, y + 2], [x + 13, y + 3], [x + 13, y + 8], [x + 9, y + 10]], c[1], 2), LINE);
      part(() => {
        rect(x, y, 10, 13, (a, b) => tone(c, Math.cos(((a - x - 5) / 6 + 0.45) * 1.2) * 0.86 + 0.08, a, b, 0.4));
        rect(x + 1, y + 13, 8, 1, c[0]);
      }, LINE);
      rect(x + 1, y, 8, 1, c[3]); rect(x + 2, y + 1, 6, 1, c[0]);
    }
    const RD = R("8c1c34 cc3c48 f46c60 ffac94"), YL = R("a86810 e0a020 ffcc3c fff094"), BL = R("1c4484 2c6cc0 50a0ec 9cd4ff"), GN = R("1c5c48 2c8c64 50bc84 a4ecb8");
    mug(43, 70, RD); mug(58, 70, YL);
    stackPlates(68, 81, 1, 7);
    mug(90, 70, BL); mug(105, 70, GN);
    stackPlates(118, 81, 4, 7);
    // ノブ
    for (const x of [76, 88]) {
      part(() => ell(x, 56, 2, 4.4, ball(x - 1, 54, 3, 5.4, BRASS)), "#4c2c10");
    }
    // 天板
    part(() => {
      rect(27, 91, 110, 7, (x, y) => grain(WOOD, 0.86 - (y - 91) * 0.07 - (x - 27) * 0.0016, x, y, x, y * 2));
      line(28, 91, 135, 91, WOOD[5]);
    }, "#3a1818");
    // 下部本体
    part(() => flat(31, 99, 102, 45, 0.76), LINE);
    rect(31, 99, 102, 2, WHITE[1]);
    for (const x0 of [35, 84]) {
      part(() => flat(x0, 103, 45, 11, 0.94), LINE);
      rect(x0 + 2, 112, 42, 1, WHITE[2]);
      part(() => rect(x0 + 16, 106, 13, 4, (x, y) => tone(BRASS, 0.86 - (y - 106) * 0.2 - (x - x0 - 16) * 0.02, x, y)), "#4c2c10");
      part(() => flat(x0, 118, 45, 23, 0.92), LINE);
      rect(x0 + 4, 122, 37, 15, (x, y) => tone(WHITE, 0.72 - (x - x0) * 0.0024, x, y, 0.35));
      rect(x0 + 4, 122, 37, 1, WHITE[1]); rect(x0 + 4, 122, 1, 15, WHITE[1]);
      rect(x0 + 5, 136, 36, 1, WHITE[6]); rect(x0 + 40, 123, 1, 14, WHITE[6]);
      rect(x0 + 8, 126, 29, 7, (x, y) => tone(WHITE, 0.88, x, y, 0.3));
      rect(x0 + 8, 126, 29, 1, WHITE[6]); rect(x0 + 8, 132, 29, 1, WHITE[2]);
    }
    for (const x of [76, 88]) part(() => ell(x, 129, 2.6, 2.6, ball(x - 1, 128, 4, 4, BRASS)), "#4c2c10");
  }, null);

  function draw(t) {
    stamp(base);
    const sweep = 20 + t * 4.6;
    for (const i of glass) {
      const x = i % N, y = i / N | 0, d = x + y * 0.66 - sweep;
      if (d > 0 && d < 13) cur[i] = mix(cur[i], 0xffffffff, d > 3 && d < 10 ? 0.55 : 0.28);
      else if (d > 17 && d < 21) cur[i] = mix(cur[i], 0xffffffff, 0.4);
      else {
        const still = (x + y * 0.66) % 47;
        if (y < 84 && still > 3 && still < 7) cur[i] = mix(cur[i], 0xfffff4e8, 0.18);
      }
    }
    twinkle(t, 8, 46, 35, 3);
    twinkle(t, 22, 107, 34, 3);
    twinkle(t, 36, 76, 54, 3);
    twinkle(t, 14, 136, 92, 4, "#ffffff", "#f0b848");
    twinkle(t, 32, 25, 30, 3, "#ffffff", "#8ca8e8");
    twinkle(t, 43, 140, 62, 3, "#ffffff", "#8ca8e8");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_kitchen_cabinet_hi;
},
function(){
const furn_mirror_vanity_hi = (() => {
  // 小さなドレッサー　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const WHITE = R("70668e 9a90b4 c2b8d4 ded6ea f2ecf8 fdfaff ffffff");
  const GLASS = R("5c98c8 7cb8dc 9cd4ec bee8f6 dcf6fc f4feff");
  const PINK = R("8c2458 b83c70 e0608c f88cac ffb8cc ffdce8");
  const PURPLE = R("382068 583498 8054c4 b080ec dcb8ff");
  const AMBER = R("7c3408 b45c10 e48c1c ffbc40 ffe490");
  const GOLD = R("845414 bc8424 ecb83c ffe070 fff8bc");
  const LINE = "#3c2c58";

  function cabriole(x, top, dir, bottom) {
    part(() => {
      const p = spline([[x, top], [x + dir * 4, top + 8], [x, top + (bottom - top) * 0.55], [x + dir * 1, bottom - 6], [x + dir * 6, bottom]], 14);
      for (let i = 1; i < p.length; i++) {
        const q = i / p.length;
        const r = q < 0.25 ? 4.6 : q > 0.9 ? 2.6 : 4.6 - (q - 0.25) * 3.6;
        capsule(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, WHITE);
      }
    }, LINE);
  }

  const table = bake(() => {
    cabriole(39, 104, 1, 132); cabriole(125, 104, -1, 132);
    cabriole(28, 108, -1, 145); cabriole(136, 108, 1, 145);
    part(() => rect(27, 97, 110, 17, (x, y) => tone(WHITE, 0.8 - (x - 27) * 0.0022 - (y - 97) * 0.011, x, y, 0.4)), LINE);
    for (const x0 of [31, 103]) {
      part(() => rect(x0, 100, 30, 11, (x, y) => tone(WHITE, 0.92 - (x - x0) * 0.003 - (y - 100) * 0.015, x, y, 0.4)), LINE);
      rect(x0 + 1, 110, 29, 1, WHITE[2]);
      part(() => ell(x0 + 15, 105, 3, 2.4, ball(x0 + 14, 104, 4, 3.6, GOLD)), "#4c2c10");
    }
    part(() => {
      rect(22, 89, 120, 6, (x, y) => tone(WHITE, 1.02 - (y - 89) * 0.09 - (x - 22) * 0.0016, x, y, 0.4));
      line(22, 94, 141, 94, WHITE[1]);
    }, LINE);
  }, null);

  const mirror = bake(() => {
    for (const x of [46, 118]) {
      part(() => capsule(x, 90, x, 52, 3.4, 2.8, WHITE), LINE);
      part(() => ell(x, 49, 4, 4, ball(x - 1, 48, 5.4, 5.4, GOLD)), "#4c2c10");
    }
    part(() => {
      ell(82, 46, 35, 39, (x, y) => {
        const u = (x - 82) / 35, v = (y - 46) / 39;
        return tone(WHITE, 0.72 - u * 0.26 - v * 0.34, x, y, 0.4);
      });
    }, LINE);
    for (let i = 0; i < 28; i++) {
      const a = i * TAU / 28 - Math.PI / 2;
      const x = 82 + Math.cos(a) * 32, y = 46 + Math.sin(a) * 36;
      ell(x, y, 2, 2, ball(x - 0.6, y - 0.8, 3, 3, WHITE.slice(1)));
    }
    part(() => {
      ell(82, 46, 28, 32, (x, y) => {
        let l = 0.78 - (y - 46) / 32 * 0.3 - (x - 82) / 28 * 0.12;
        const band = x + y * 0.7;
        if ((band > 96 && band < 106) || (band > 110 && band < 114)) l += 0.24;
        if (Math.hypot((x - 82) / 28, (y - 46) / 32) > 0.9 && x + y < 128) l -= 0.3;
        return tone(GLASS, l, x, y, 0.55);
      });
    }, WHITE[1]);
    // 飾り冠
    part(() => {
      ell(82, 10, 4, 4, ball(80, 8, 6, 6, GOLD));
      for (const s of [-1, 1]) {
        curve([[82 + s * 3, 11], [82 + s * 10, 8], [82 + s * 15, 11], [82 + s * 11, 14]], GOLD[2], 2);
        curve([[82 + s * 5, 12], [82 + s * 9, 10]], GOLD[3], 2);
      }
    }, "#5c3410");
    // 映り込み
    for (const [x, y] of [[68, 60], [72, 64], [70, 56]]) { px(x, y, "#ffffff"); }
  }, null);

  function cap(x, y, w, h) {
    part(() => rect(x, y, w, h, (a, b) => tone(GOLD, 0.82 - (a - x) / w * 0.62 + (b === y ? 0.2 : 0), a, b)), "#4c2c10");
  }
  const bottles = bake(() => {
    // 丸い香水瓶
    part(() => ell(37, 78, 11, 11, ball(34, 74, 14, 14, PINK)), "#4c1438");
    ell(37, 80, 8, 6, (x, y) => y > 77 ? tone(PINK, 0.3 + (x < 34 ? 0.3 : 0), x, y) : 0);
    cap(34, 63, 7, 5); cap(35, 58, 5, 4);
    part(() => ell(46, 60, 4.4, 3.6, ball(44, 58, 6, 5, PINK.slice(1))), "#4c1438");
    line(41, 60, 43, 60, "#4c2c10");
    // 細長い瓶
    part(() => {
      poly([[53, 66], [57, 62], [62, 62], [66, 66], [65, 89], [54, 89]], (x, y) => tone(PURPLE, 0.76 - (x - 53) * 0.05 + (x === 55 || x === 56 ? 0.3 : 0), x, y, 0.4));
    }, "#1c0c38");
    cap(57, 57, 6, 5); part(() => ell(60, 52, 3.6, 4.4, ball(58, 50, 5, 6, PURPLE.slice(1))), "#1c0c38");
    rect(55, 74, 9, 7, "#fff0f8"); rect(57, 77, 5, 1, PURPLE[2]);
    // 琥珀の角瓶
    part(() => rect(106, 70, 16, 19, (x, y) => tone(AMBER, 0.7 - (x - 106) * 0.028 - (y - 70) * 0.006 + (x === 108 || x === 109 ? 0.3 : 0), x, y, 0.4)), "#4c1c08");
    rect(109, 77, 10, 7, "#fff8e8"); rect(111, 80, 6, 1, AMBER[2]);
    cap(110, 65, 8, 5); part(() => poly([[108, 61], [114, 56], [120, 61], [114, 65]], (x, y) => tone(GLASS, 0.9 - (x - 108) * 0.05, x, y)), "#24507c");
    // クリーム瓶
    part(() => rect(125, 78, 13, 11, (x, y) => tone(PINK, 0.9 - (x - 125) * 0.045, x, y)), "#4c1438");
    part(() => rect(124, 74, 15, 4, (x, y) => tone(GOLD, 0.86 - (x - 124) * 0.045, x, y)), "#4c2c10");
    // ブラシと指輪
    part(() => { capsule(74, 87, 86, 86, 1.6, 1.6, GOLD); ell(91, 85.5, 6, 3.2, ball(89, 84, 8, 5, PINK)); }, "#4c1438");
    for (let x = 87; x < 97; x += 2) line(x, 82, x, 80, "#8c7ca4");
  }, null);

  const stool = bake(() => {
    cabriole(70, 128, -1, 148); cabriole(94, 128, 1, 148);
    part(() => capsule(82, 130, 82, 142, 2.6, 2.4, WHITE.slice(0, 5)), LINE);
    part(() => rect(62, 125, 41, 8, (x, y) => tone(WHITE, 0.82 - (x - 62) * 0.008 - (y - 125) * 0.03, x, y)), LINE);
    part(() => {
      ell(82, 122, 22, 8, ball(76, 118, 28, 13, PINK));
      rect(61, 122, 43, 4, (x, y) => tone(PINK, 0.56 - (x - 61) * 0.007 - (y - 122) * 0.06, x, y));
    }, "#4c1438");
    line(62, 125, 102, 125, PINK[1]);
    for (const [x, y] of [[73, 120], [82, 122], [91, 120], [78, 117], [86, 117]]) { px(x, y, PINK[1]); px(x + 1, y + 1, PINK[5]); }
  }, null);

  const shine = [];
  for (let y = 15; y < 78; y++) for (let x = 55; x < 110; x++) if (Math.hypot((x - 82) / 27.4, (y - 46) / 31.4) < 1) shine.push(y * N + x);

  function draw(t) {
    stamp(table);
    stamp(mirror);
    const sweep = 40 + t * 4;
    for (const i of shine) {
      const x = i % N, y = i / N | 0, d = x + y * 0.7 - sweep;
      if (d > 0 && d < 10) cur[i] = mix(cur[i], 0xffffffff, d > 2 && d < 8 ? 0.8 : 0.45);
      else if (d > 14 && d < 17) cur[i] = mix(cur[i], 0xffffffff, 0.55);
    }
    stamp(bottles);
    stamp(stool);
    for (const [x, y, ph, len] of [[30, 73, 0, 9], [55, 66, 16, 20], [108, 72, 32, 15]]) {
      const k = (t - ph + 48) % 48;
      if (k < len) { line(x + 1, y + k, x + 1, y + k + 2, "#ffffff"); }
    }
    twinkle(t, 6, 99, 30, 4);
    twinkle(t, 20, 33, 72, 3);
    twinkle(t, 30, 57, 65, 3);
    twinkle(t, 40, 119, 73, 3);
    twinkle(t, 14, 132, 24, 3, "#ffffff", "#e888c0");
    twinkle(t, 34, 26, 36, 3, "#ffffff", "#e888c0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_mirror_vanity_hi;
},
function(){
const furn_umbrella_stand_hi = (() => {
  // 傘立てスタンド　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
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
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const WHITE = R("66688e 8e90b2 b4b6d0 d4d6e8 ecedf6 f9f9fd ffffff");
  const RED = R("5c0c24 8c1430 bc2436 e44440 fc7058 ffa480");
  const BLUE = R("10205c 1c3488 2c54b4 407cdc 64a8f4 a0d4ff");
  const STEEL = R("383854 5c5c7c 8c8ca8 c0c4d8 f0f4ff");
  const WOOD = R("3c1c14 6c3820 9c5c30 cc8c48 ecbc70");
  const CX = 82, TOP = 97, BOT = 147, RX = 28, RY = 8;

  function umbrella(px0, py0, ang, cloth, bend) {
    const ax = Math.sin(ang), ay = -Math.cos(ang);
    const at = (s, n) => [px0 + ax * s - ay * n, py0 + ay * s + ax * n];
    // 持ち手
    part(() => {
      const hook = [at(64, 0), at(76, 0), at(84, bend * 1), at(86, bend * 7), at(82, bend * 12), at(75, bend * 12.5)];
      const p = spline(hook, 10);
      for (let i = 1; i < p.length; i++) capsule(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 3, 3, WOOD);
    }, "#2a0e10");
    part(() => {
      const a = at(58, 0), b = at(70, 0);
      capsule(a[0], a[1], b[0], b[1], 1.4, 1.4, STEEL);
      const c = at(67, 0), d = at(70, 0);
      capsule(c[0], c[1], d[0], d[1], 3, 3, STEEL);
    }, "#1c1830");
    part(() => {
      for (let y = Math.round(py0 - 72); y <= py0 + 4; y++) {
        for (let x = Math.round(px0 - 34); x <= px0 + 34; x++) {
          const dx = x - px0, dy = y - py0;
          const s = dx * ax + dy * ay, n = -dx * ay + dy * ax;
          if (s < -3 || s > 63) continue;
          const half = 3 + Math.pow(clamp((s + 3) / 60, 0, 1), 0.85) * 8.4;
          const scallop = s > 57 ? (s - 57) - Math.abs(Math.sin((n / half + 1) * Math.PI * 1.5)) * 5 : -1;
          if (scallop > 1 || Math.abs(n) > half) continue;
          const u = n / half;
          const fold = ((u + 1) * 1.6 + s * 0.012) % 1;
          let l = 0.66 - u * 0.3 - u * u * 0.14 + (fold < 0.14 ? -0.3 : fold < 0.34 ? 0.16 : fold > 0.8 ? -0.1 : 0);
          px(x, y, tone(cloth, l, x, y, 0.45));
        }
      }
    }, "#160a24");
    // 留めベルト
    part(() => {
      for (let n = -10; n <= 10; n++) {
        const half = 3 + Math.pow(41 / 60, 0.85) * 8.4;
        if (Math.abs(n) > half) continue;
        for (let s = 36; s < 41; s++) {
          const q = at(s + n * 0.08, n);
          px(q[0], q[1], tone(cloth, (s === 40 ? 0.86 : 0.24) - n * 0.012, Math.round(q[0]), Math.round(q[1])));
        }
      }
    }, null);
    const snapAt = at(38, -3);
    ell(snapAt[0], snapAt[1], 1.6, 1.6, STEEL[3]); px(snapAt[0] - 1, snapAt[1] - 1, "#ffffff");
  }

  const back = bake(() => {
    part(() => ell(CX, TOP, RX, RY, (x, y) => tone(R("181430 28244c 3c3864"), 0.3 + (y - TOP) / RY * 0.5, x, y)), "#3a3660");
  }, null);

  const stand = bake(() => {
    part(() => {
      for (let x = CX - RX; x <= CX + RX; x++) {
        const u = (x - CX) / RX, arc = Math.sqrt(Math.max(0, 1 - u * u));
        const y0 = TOP + Math.round(RY * arc), y1 = BOT + Math.round(RY * arc);
        for (let y = y0; y <= y1; y++) {
          let l = 0.08 + 0.92 * Math.max(0, Math.cos((u + 0.42) * 1.22));
          if (y - y0 < 3) l += 0.06;
          if (y1 - y < 6) l -= 0.2;
          if (y1 - y === 6) l += 0.14;
          if (u > 0.82) l += 0.08;
          px(x, y, tone(WHITE, l, x, y, 0.45));
        }
      }
    }, "#3a3660");
    for (const u of [-0.66, -0.26, 0.22, 0.64]) {
      const x = Math.round(CX + u * RX), arc = Math.sqrt(1 - u * u), w = Math.max(3, Math.round(6 * arc));
      const y0 = TOP + Math.round(RY * arc) + 8;
      part(() => {
        for (let y = y0; y < y0 + 28; y++) {
          const d = Math.min(y - y0, y0 + 27 - y);
          const cut = d < 2 ? 2 - d : 0;
          for (let i = cut - (w >> 1); i < w - (w >> 1) - cut; i++) px(x + i, y, tone(R("221c40 3c3660 58547c"), 0.2 + (y - y0) / 40 + (i > 0 ? 0.2 : 0), x + i, y));
        }
      }, WHITE[2]);
      line(x + (w - (w >> 1)), y0 + 3, x + (w - (w >> 1)), y0 + 25, "#ffffff");
    }
    // 縁
    for (let i = 0; i <= 240; i++) {
      const a = i * Math.PI / 240;
      const x = CX + Math.cos(a) * RX, y = TOP + Math.sin(a) * RY;
      const lit = 0.96 - Math.max(0, Math.cos(a)) * 0.45;
      for (let k = -1; k < 3; k++) px(x, y + k, tone(WHITE, k === 2 ? 0.3 : k === -1 ? lit + 0.1 : lit - k * 0.1, Math.round(x), Math.round(y + k)));
    }
  }, null);

  const poses = new Map();
  function pose(a, b) {
    const key = a * 16 + b;
    let p = poses.get(key);
    if (!p) {
      p = bake(() => {
        umbrella(78, 110, -0.27 + a * 0.012, RED, -1);
        umbrella(88, 108, 0.25 + b * 0.012, BLUE, 1);
      }, null);
      poses.set(key, p);
    }
    return p;
  }

  function draw(t) {
    const a = t * TAU / T;
    ell(CX + 3, BOT + 8, RX + 8, 7, (x, y) => bayer(x, y) < 0.6 ? rgb("#9c98bc") : 0);
    stamp(back);
    const s = pose(Math.round(Math.sin(a) * 3), Math.round(Math.sin(a + 1.9) * 3));
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N, y = j / N | 0;
      const u = (x - CX) / RX;
      if (y < TOP + RY * Math.sqrt(Math.max(0, 1 - u * u))) cur[j] = s.val[k];
    }
    stamp(stand);
    const sweep = -30 + t * 6.2;
    for (let y = 30; y < 155; y++) {
      for (let k = 0; k < 8; k++) {
        const x = Math.round(sweep + (y - 30) * 0.42) + k;
        if (x < 30 || x > 134) continue;
        const i = y * N + x;
        const c = cur[i];
        if (!c) continue;
        const r = c & 255, g = (c >>> 8) & 255, b = c >>> 16 & 255;
        if (r + g + b > 150) tint(x, y, "#ffffff", k > 1 && k < 6 ? 0.45 : 0.2);
      }
    }
    twinkle(t, 10, 44, 39, 3, "#ffffff", "#f8a860");
    twinkle(t, 26, 121, 34, 3, "#ffffff", "#80b8f0");
    twinkle(t, 38, 62, 119, 4, "#ffffff", "#a0a8e0");
    twinkle(t, 2, 126, 100, 3, "#ffffff", "#f0b848");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_umbrella_stand_hi;
}
]);
