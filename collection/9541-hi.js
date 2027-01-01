window.pixelBatch("9541-hi",[
function(){
const veh_bullet_train_white_hi = (() => {
  // 白い新幹線　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("1f1d38");
  const WHT = R("56648e 7887b2 9aa9cc bac8e4 d2def1 e6eef9 f5f9fe ffffff");
  const BLU = R("0c1f5a 132f86 1b48b4 2668d8 3f8cf0 7cbcff bfe2ff");
  const GLS = R("0a1024 121f40 1c345e 2b5286 447cae 7cb6da d2f0ff");
  const MET = R("191a2a 2a2d42 3f455e 59607a 7a839b a4aec1 d2dae6");

  const TOP = [[12, 98], [16, 92], [27, 86], [42, 82], [54, 73], [68, 62], [84, 57], [104, 55], [150, 55]];
  const BOT = [[12, 99], [15, 104], [24, 109], [38, 112], [60, 112], [100, 112], [150, 112]];
  const BAND = [[12, 100], [28, 99], [46, 96], [66, 92], [100, 91], [150, 91]];
  const SHADE = [[0, 0.7], [0.07, 0.86], [0.16, 1.0], [0.3, 0.86], [0.55, 0.8], [0.72, 0.64], [0.88, 0.46], [1, 0.3]];

  function pane(x, y, w, h) {
    const inside = (i, j) => {
      const ex = Math.max(x + 2 - i, 0, i - (x + w - 3)), ey = Math.max(y + 2 - j, 0, j - (y + h - 3));
      return ex * ex + ey * ey <= 4.6;
    };
    area(x - 2, y - 2, x + w + 1, y + h + 1, (i, j) =>
      inside(i, j) || inside(i - 1, j - 1) || inside(i + 1, j + 1) || inside(i, j - 1) || inside(i, j + 1) ? (j < y + h / 2 ? WHT[1] : WHT[6]) : 0);
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (!inside(i, j)) return 0;
      const d = (i - x) + (j - y);
      if (d === 6 || d === 7) return GLS[5];
      if (d === 10) return GLS[4];
      return tone(GLS, 0.14 + (j - y) / h * 0.4, i, j);
    });
    rect(x + 1, y + 1, 2, 1, GLS[6]);
  }

  const body = bake(() => {
    area(12, 52, 150, 113, (x, y) => {
      const top = ridge(TOP, x), bot = ridge(BOT, x);
      if (y < top || y > bot) return 0;
      const v = (y - top) / Math.max(1, bot - top);
      let t = ridge(SHADE, v);
      if (x < 46) t -= (46 - x) / 34 * Math.max(0, v - 0.45) * 0.45;
      if (x > 140) t -= (x - 140) * 0.012;
      return tone(WHT, t * 0.97, x, y, 0.8);
    });
    // 屋根の継ぎ目と空調カバー
    for (let x = 86; x < 149; x++) px(x, 60, WHT[2]);
    poly([[82, 55], [86, 51], [98, 51], [101, 55]], (x, y) => tone(WHT, y < 53 ? 0.9 : 0.55, x, y));
    poly([[132, 55], [135, 52], [146, 52], [148, 55]], (x, y) => tone(WHT, y < 54 ? 0.85 : 0.5, x, y));
    // 青い帯（先端に向かって細くなる）
    for (let x = 14; x < 150; x++) {
      const b = Math.round(ridge(BAND, x)), wd = Math.round(clamp((x - 13) * 0.22, 1, 8));
      for (let k = 0; k < wd; k++) {
        const t = k === 0 ? 0.82 : k === 1 ? 0.66 : k < wd - 2 ? 0.52 : 0.24;
        px(x, b + k, tone(BLU, t, x, b + k, 0.5));
      }
      if (x > 30) { px(x, b + wd + 2, BLU[3]); px(x, b + wd + 3, BLU[2]); }
      if (x > 50) { px(x, b - 4, BLU[4]); px(x, b - 3, BLU[3]); }
    }
    // 運転席のガラス
    const cockpit = [[45, 80], [52, 73], [62, 66], [73, 62], [78, 64], [74, 71], [66, 77], [55, 80]];
    poly(cockpit, (x, y) => {
      const d = x + y;
      if (d >= 131 && d <= 134) return GLS[5];
      if (d >= 137 && d <= 138) return GLS[4];
      return tone(GLS, 0.1 + (y - 62) / 18 * 0.42, x, y);
    });
    for (let i = 0; i < cockpit.length; i++) {
      const a = cockpit[i], b = cockpit[(i + 1) % cockpit.length];
      line(a[0], a[1], b[0], b[1], INK);
    }
    line(60, 78, 70, 68, MET[2]);
    line(53, 82, 72, 75, WHT[2]);
    px(71, 64, GLS[6]); px(72, 64, GLS[6]); px(70, 65, GLS[6]);
    // 乗務員ドア
    line(81, 62, 81, 107, WHT[2]); line(82, 62, 82, 107, WHT[7]);
    line(92, 62, 92, 107, WHT[2]); line(93, 62, 93, 107, WHT[7]);
    line(82, 62, 91, 62, WHT[2]);
    pane(84, 68, 6, 14);
    rect(89, 86, 2, 4, MET[3]);
    for (let i = 0; i < 4; i++) pane(97 + i * 11, 68, 8, 13);
    line(141, 61, 141, 108, WHT[2]); line(142, 61, 142, 108, WHT[7]);
    line(142, 61, 148, 61, WHT[2]);
    pane(144, 68, 4, 14);
    // 行先表示
    rect(108, 84, 17, 4, MET[1]);
    for (let x = 110; x < 123; x += 2) px(x, 85 + (hash(x, 3) > 0.5 ? 1 : 0), rgb("ffb43c"));
    // 前照灯と鼻先の分割線
    poly([[21, 93], [27, 89], [37, 87], [36, 90], [28, 93]], INK);
    poly([[23, 92], [28, 90], [35, 88], [34, 89], [28, 92]], rgb("fff3b0"));
    line(25, 91, 30, 89, WHITE);
    curve([[15, 101], [24, 105], [36, 107], [52, 106]], WHT[2]);
    curve([[20, 89], [34, 85], [44, 85], [52, 80]], WHT[3]);
    // 床下カバー
    poly([[30, 113], [150, 113], [148, 120], [36, 120]], (x, y) => tone(MET, y < 115 ? 0.72 : y < 118 ? 0.5 : 0.3, x, y));
    for (let x = 80; x < 112; x += 4) { line(x, 115, x, 118, MET[1]); line(x + 1, 115, x + 1, 118, MET[5]); }
    for (const x of [38, 116]) poly([[x, 120], [x + 3, 113], [x + 29, 113], [x + 32, 120]], MET[0]);
    // 連結ほろ
    for (let x = 150; x <= 154; x++) line(x, 60, x, 110, x % 2 ? MET[2] : MET[4]);
  }, INK, rgb("3d4670"));

  const panto = bake(() => {
    for (const x of [106, 122]) { rect(x, 51, 4, 4, MET[4]); rect(x, 51, 1, 4, MET[6]); rect(x + 3, 51, 1, 4, MET[2]); }
    line(108, 50, 122, 45, MET[3], 2);
    line(122, 45, 110, 40, MET[5], 2);
    line(123, 51, 121, 46, MET[3]);
    line(98, 39, 122, 39, MET[5], 2);
    line(98, 39, 95, 42, MET[4]); line(122, 39, 125, 42, MET[4]);
    px(122, 45, MET[6]);
  }, INK);

  function wheel(cx, cy, a) {
    ell(cx, cy, 7, 7, ball(MET, -0.12));
    ell(cx, cy, 4.6, 4.6, ball(MET, 0.18));
    for (let k = 0; k < 4; k++) line(cx, cy, cx + Math.cos(a + k * TAU / 4) * 4, cy + Math.sin(a + k * TAU / 4) * 4, MET[1]);
    ell(cx, cy, 1.6, 1.6, MET[6]);
  }

  function render(f, p) {
    const bob = f % 12 < 6 ? 0 : 1;
    // 速度線
    for (let k = 0; k < 4; k++) {
      const q = (p * 3 + k * 0.27) % 1, y = 42 + k * 9, x = 14 + q * 34 - k * 2;
      const len = Math.round(18 * Math.sin(q * Math.PI));
      if (len > 2) { line(x, y, x + len, y, BLU[4]); line(x + 2, y + 1, x + len - 3, y + 1, BLU[5]); }
    }
    stamp(panto, 0, bob);
    stamp(body, 0, bob);
    // 車体側面を走る光の帯
    gleam(-40 + (f % 24) * 11, 13, 0.75, (x, y) => y > 56 + bob && y < 112 + bob);
    const sx = 20 + (f % 24) * 5.5;
    for (let i = 0; i < 24; i++) {
      const x = Math.round(sx + i), y = 87 + bob;
      if (x > 34 && x < 148 && main[y * N + x]) main[y * N + x] = i > 6 && i < 19 ? WHITE : BLU[6];
    }
    // 車輪とレール
    const a = -(f % 6) / 6 * TAU / 4;
    part(() => { for (const x of [47, 61, 125, 139]) wheel(x, 120, a); }, INK);
    part(() => {
      rect(12, 128, 143, 2, MET[5]);
      rect(12, 130, 143, 2, MET[2]);
      const off = Math.round((f % 6) * 14 / 6);
      for (let x = 14 + off; x < 150; x += 14) {
        rect(x, 132, 7, 4, rgb("7a4a34"));
        rect(x, 132, 7, 1, rgb("b0764c"));
        rect(x, 135, 7, 1, rgb("4a2a24"));
      }
    }, INK);
    // 走行の風と前照灯のきらめき
    for (let k = 0; k < 3; k++) {
      const q = (p * 4 + k / 3) % 1, x = 62 + q * 70;
      line(x, 140 + k * 4 % 5, x + 14 * (1 - q) + 3, 140 + k * 4 % 5, BLU[3 + k]);
    }
    spark(24, 90 + bob, 5 * pulse(f, 4, 12), rgb("ffe36a"), rgb("a06a1c"));
    spark(110, 39 + bob, 4 * pulse(f, 26, 8), rgb("8fe6ff"), INK);
    spark(76, 58 + bob, 4 * pulse(f, 36, 10), rgb("bfe2ff"), BLU[2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_bullet_train_white_hi;
},
function(){
const veh_cruise_ship_mini_hi = (() => {
  // 白い大型客船　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("231b3c");
  const WHT = R("5a6390 7d88b4 a2aed0 c3cee6 dbe4f4 edf3fb fafcff ffffff");
  const RED = R("46102a 721426 a41e28 d2322a f2542e ff8448 ffb47a");
  const SEA = R("0b2160 103282 1646a6 1d62c8 2b84e0 45a8ee 72cbf6 b0eafc e8fbff");
  const GLS = R("0d1838 17305e 24508a 3878b4 62aad8 b4e4fa");

  function porthole(cx, cy, r) {
    ell(cx, cy, r + 1.3, r + 1.3, (x, y, u, v) => u + v < 0 ? WHT[1] : WHT[5]);
    ell(cx, cy, r, r, (x, y, u, v) => tone(GLS, 0.35 + v * 0.3, x, y));
    px(cx - 1, cy - 1, WHITE);
  }
  function deck(pts, y0, y1) {
    poly(pts, (x, y) => {
      let t = y <= y0 + 1 ? 1 : y >= y1 - 1 ? 0.5 : 0.86 - (y - y0) / (y1 - y0) * 0.16;
      t -= Math.max(0, x - 100) * 0.0022;
      return tone(WHT, t, x, y);
    });
  }
  function funnel(x0, x1, top, bot, rake) {
    const xl = y => x0 + (bot - y) / (bot - top) * rake;
    poly([[x0, bot], [x0 + rake, top], [x1 + rake, top], [x1, bot]], (x, y) => {
      const u = (x - xl(y)) / (x1 - x0), t = 0.55 + 0.45 * Math.cos((u - 0.3) * 3.4);
      const h = y - top;
      if (h < 6) return tone(R("131024 221d36 353052 55507a"), t, x, y);
      if (h >= 8 && h < 12) return tone(WHT, t, x, y);
      return tone(RED, t * 0.92, x, y);
    });
    ell((x0 + x1) / 2 + rake, top, (x1 - x0) / 2, 2.4, rgb("16122a"));
    ell((x0 + x1) / 2 + rake, top, (x1 - x0) / 2 - 2, 1.2, rgb("4a4468"));
  }

  const ship = bake(() => {
    // 煙突
    funnel(80, 96, 34, 62, 5);
    funnel(106, 119, 40, 62, 4);
    // 操舵室
    deck([[43, 61], [50, 45], [74, 45], [78, 61]], 45, 61);
    poly([[50, 49], [72, 49], [73, 55], [47, 55]], (x, y) => (x + y) % 17 < 3 ? GLS[5] : tone(GLS, 0.15 + (y - 49) * 0.07, x, y));
    for (let x = 52; x < 73; x += 5) line(x, 49, x, 55, WHT[3]);
    rect(46, 45, 31, 2, WHT[7]);
    // 上部デッキ
    deck([[38, 75], [44, 60], [124, 60], [134, 75]], 60, 75);
    for (let x = 50; x < 122; x += 7) {
      rect(x, 64, 4, 6, GLS[2]); rect(x, 64, 4, 2, GLS[4]); px(x, 64, GLS[5]);
      rect(x, 70, 4, 1, WHT[7]);
    }
    // 中部デッキ
    deck([[24, 91], [31, 74], [141, 74], [148, 91]], 74, 91);
    for (let x = 36; x < 138; x += 8) {
      rect(x, 81, 5, 7, GLS[1]); rect(x, 81, 5, 3, GLS[3]); px(x, 81, GLS[5]); px(x + 1, 82, GLS[5]);
      rect(x, 88, 5, 1, WHT[7]);
    }
    // 手すり
    for (const [a, b, y] of [[30, 141, 71], [44, 124, 57]]) {
      line(a, y, b, y, WHT[1]);
      for (let x = a; x <= b; x += 6) line(x, y, x, y + 3, WHT[2]);
    }
    // 救命ボート
    for (const x of [58, 82, 106]) {
      line(x + 2, 70, x + 2, 74, WHT[1]); line(x + 14, 70, x + 14, 74, WHT[1]);
      ell(x + 8, 76, 9, 4.2, (i, j, u, v) => v < -0.35 ? tone(WHT, 0.85 - u * 0.2, i, j) : tone(R("7a2a14 b44a18 e46c1c ff9a2c ffc85c ffe69a"), 0.66 - u * 0.2 - v * 0.34, i, j));
    }
    // 船体
    const hull = [[11, 86], [20, 88], [50, 91], [110, 91], [150, 88], [149, 102], [144, 114], [136, 123], [38, 123], [27, 112]];
    poly(hull, (x, y) => {
      if (y >= 114) return tone(RED, y === 114 ? 0.8 : 0.62 - (y - 114) * 0.045 - Math.max(0, x - 90) * 0.002, x, y);
      if (y >= 111) return tone(SEA, y === 111 ? 0.3 : 0.14, x, y);
      let t = y <= 93 ? 0.98 : 0.92 - (y - 93) / 20 * 0.34;
      t -= Math.max(0, x - 110) * 0.004;
      if (x < 30) t += 0.05;
      return tone(WHT, t, x, y);
    });
    line(12, 87, 50, 92, WHT[7], 2); line(50, 92, 110, 92, WHT[7]); line(110, 92, 148, 89, WHT[7]);
    line(19, 94, 45, 96, rgb("f0b42c")); line(45, 96, 147, 95, rgb("f0b42c"));
    line(19, 95, 45, 97, rgb("a86a18")); line(45, 97, 147, 96, rgb("a86a18"));
    for (let x = 41; x < 141; x += 10) porthole(x, 101, 2.4);
    for (let x = 47; x < 136; x += 10) porthole(x, 108, 1.6);
    // いかり
    line(27, 99, 27, 107, INK, 2); line(24, 101, 31, 101, INK); curve([[23, 104], [25, 107], [28, 108], [31, 106], [32, 104]], INK);
    px(27, 98, WHT[4]);
    // マスト
    line(60, 26, 60, 45, WHT[4], 2); line(54, 33, 67, 33, WHT[3]); line(56, 39, 65, 39, WHT[3]);
    line(54, 33, 60, 27, WHT[2]); line(67, 33, 61, 27, WHT[2]);
    line(136, 62, 136, 75, WHT[2], 2);
  }, INK, rgb("47507e"));

  function puffball(cx, cy, r) {
    part(() => {
      ell(cx - r * 0.55, cy + r * 0.2, r * 0.68, r * 0.68, ball(WHT, 0.14));
      ell(cx + r * 0.55, cy + r * 0.15, r * 0.7, r * 0.7, ball(WHT, 0.08));
      ell(cx, cy - r * 0.2, r, r * 0.92, ball(WHT, 0.2));
    }, rgb("66709e"));
  }
  const surface = (x, p) => 117 + 3 * Math.sin(x * 0.17 + p * TAU * 2) + 1.4 * Math.sin(x * 0.41 - p * TAU * 3);

  function render(f, p) {
    const bob = Math.round(1.6 * wave(p));
    // 煙突の丸い煙
    for (let k = 3; k >= 0; k--) {
      const q = (p + k / 4) % 1;
      const r = q < 0.7 ? 3 + q * 9.5 : 9.6 * (1 - (q - 0.7) / 0.34);
      if (r > 1.6) puffball(93 + q * 46, 29 + bob - q * 16 - wave(q, 0.5) * 3, r);
    }
    stamp(ship, 0, bob);
    // 船尾の旗とレーダー
    part(() => {
      for (let i = 0; i < 14; i++) {
        const y = 62 + bob + Math.round(Math.sin(i * 0.55 - p * TAU * 3) * i / 7);
        line(137 + i, y, 137 + i, y + 7 - (i > 9 ? (i - 9) : 0), i % 5 < 3 ? RED[4] : RED[3]);
        px(137 + i, y, RED[5]);
      }
    }, INK);
    const rw = 2 + Math.abs(Math.cos(p * TAU * 4)) * 8;
    part(() => { rect(60 - rw, 23 + bob, rw * 2 + 1, 3, WHT[5]); rect(60 - rw, 25 + bob, rw * 2 + 1, 1, WHT[2]); ell(60, 21 + bob, 1.5, 1.5, RED[4]); }, INK);
    // 手前の海
    part(() => {
      area(12, 108, 152, 148, (x, y) => {
        const wy = surface(x, p), u = (x - 82) / 70.5;
        const bot = 147 - Math.pow(Math.abs(u), 3) * 20 + Math.sin(x * 0.22 + p * TAU) * 1.2;
        if (y < wy || y > bot) return 0;
        const d = y - wy;
        if (d < 1.6) return SEA[8];
        if (d < 3.2) return noise(x * 0.3 - p * 4, 2) > 0.45 ? SEA[7] : SEA[6];
        const sw = Math.sin(x * 0.13 + y * 0.42 + p * TAU * 2 + Math.sin(y * 0.3 + x * 0.05) * 2);
        let t = 0.66 - d / 34 + sw * 0.12;
        if (sw > 0.9 && d < 20) t += 0.22;
        return tone(SEA, t, x, y);
      });
    }, INK, SEA[3]);
    // 船首の水しぶきと白波
    part(() => {
      for (let k = 0; k < 9; k++) {
        const q = (p * 3 + k / 9) % 1;
        const x = 30 - q * 15 + hash(k, 1) * 8, y = 118 + bob - Math.sin(q * Math.PI) * (7 + hash(k, 2) * 8) + q * 4;
        ell(x, y, 2.6 * (1 - q) + 0.6, 2.2 * (1 - q) + 0.6, ball(SEA, 0.42));
      }
      for (let i = 0; i < 4; i++) ell(24 + i * 7, surface(24 + i * 7, p) + 1, 4.5, 2.4 + wave(p, 4, i * 1.7), ball(SEA, 0.45));
      for (let i = 0; i < 3; i++) ell(134 + i * 6, surface(134 + i * 6, p) + 1, 3.6 - i * 0.6, 2 + wave(p, 3, i * 2) * 0.8, ball(SEA, 0.4));
    }, SEA[3]);
    // 流れる光の筋
    for (let k = 0; k < 8; k++) {
      const x = 18 + ((k * 31 + f * 3) % 120), y = 127 + (k % 4) * 4;
      line(x, y, x + 5 + (k % 3), y, k % 2 ? SEA[7] : SEA[8]);
    }
    spark(94, 66 + bob, 4 * pulse(f, 10, 10), rgb("bfe8ff"), INK);
    spark(20, 140, 3.5 * pulse(f, 24, 10), SEA[7], SEA[2]);
    spark(142, 134, 3.5 * pulse(f, 38, 10), SEA[7], SEA[2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_cruise_ship_mini_hi;
},
function(){
const veh_yellow_submarine_hi = (() => {
  // 黄色い小型潜水艦　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("32142a");
  const YEL = R("6a2614 983f10 c4660c e89010 fdb614 ffd224 ffe84c fff58a fffdd0");
  const RED = R("481026 741826 a62628 d43e2c f8602e ff9450");
  const BRS = R("40200f 6a3c14 98621a c68c28 e8b644 fade78 fff6c0");
  const MET = R("20202f 383a50 565c74 7c859c aab4c6 d8e0ea ffffff");
  const GLS = R("08203a 0e3656 165478 24789a 42a2b8 7accd4 c4f4ee");

  // 角の丸い胴体の法線
  function hullPaint(x, y) {
    const u = (x - 74) / 55, v = (y - 93) / 34;
    const d = Math.pow(Math.abs(u), 2.5) + Math.pow(Math.abs(v), 2.3);
    if (d > 1) return 0;
    const z = Math.sqrt(1 - Math.pow(d, 1.1));
    const nx = Math.sign(u) * Math.pow(Math.abs(u), 1.6), ny = Math.sign(v) * Math.pow(Math.abs(v), 1.3);
    let t = 0.2 + 0.78 * Math.max(0, -0.36 * nx - 0.6 * ny + 0.71 * z);
    if (v > 0.62 && u > -0.3) t += 0.12;
    t += (noise(x * 0.3, y * 0.3) - 0.5) * 0.05;
    if (v > 0.52) return tone(RED, v < 0.58 ? t + 0.26 : t, x, y);
    if (v > 0.45) return tone(YEL, t * 0.45, x, y);
    return tone(YEL, t, x, y);
  }
  function rivet(x, y) {
    px(x, y, YEL[7]); px(x + 1, y, YEL[5]); px(x, y + 1, YEL[4]); px(x + 1, y + 1, YEL[1]);
  }
  function porthole(cx, cy, r) {
    ell(cx, cy, r + 1.6, r + 1.6, INK);
    ell(cx, cy, r, r, ball(BRS, 0.12));
    ell(cx, cy, r - 3.4, r - 3.4, BRS[1]);
    ell(cx, cy, r - 4.4, r - 4.4, (x, y, u, v) => {
      const d = u - v * 0.7;
      if (u + v < -0.55 && u * u + v * v > 0.35) return GLS[6];
      if (d > 0.5 && d < 0.72) return GLS[5];
      return tone(GLS, 0.3 + v * 0.34 + u * 0.1, x, y);
    });
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + 0.39, x = Math.round(cx + Math.cos(a) * (r - 1.8)), y = Math.round(cy + Math.sin(a) * (r - 1.8));
      px(x, y, BRS[6]); px(x + 1, y + 1, BRS[0]);
    }
  }

  const hull = bake(() => {
    area(18, 58, 132, 128, hullPaint);
    // 外板の継ぎ目と鋲
    for (const [sx, bulge] of [[41, -6], [111, 6]]) {
      for (let y = 62; y <= 122; y++) {
        const v = (y - 93) / 34, x = Math.round(sx + bulge * (1 - v * v));
        if (T[y * N + x]) { px(x, y, v > 0.52 ? RED[1] : YEL[2]); px(x + 1, y, v > 0.52 ? RED[4] : YEL[7]); }
        if (y % 8 === 0 && v < 0.5 && v > -0.85) rivet(x - 4, y);
      }
    }
    for (let x = 34; x < 122; x += 9) rivet(x, 112);
    for (const x of [49, 77, 105]) porthole(x, 89, 13);
    // 前照灯
    ell(20, 95, 6, 9, ball(BRS, 0.08));
    ell(18, 95, 3.6, 6.4, (x, y, u, v) => tone(R("d8922c ffcc48 ffee8c fffbd8"), 0.66 - u * 0.3 - v * 0.34, x, y));
  }, INK, rgb("6a2a1c"));

  const tower = bake(() => {
    // 潜望鏡
    cap(80, 46, 80, 25, 4.2, 4.2, MET);
    cap(80, 25, 68, 25, 4.2, 4.2, MET);
    cap(68, 25, 65, 25, 5.6, 5.6, BRS);
    ell(62, 25, 2.6, 4.4, (x, y, u, v) => tone(GLS, 0.62 - v * 0.34, x, y));
    rect(77, 38, 7, 3, MET[2]); rect(77, 38, 7, 1, MET[5]);
    // 司令塔
    poly([[58, 64], [61, 47], [65, 43], [91, 43], [96, 47], [101, 64]], (x, y) => {
      const u = (x - 58) / 43;
      let t = 0.52 + 0.4 * Math.cos((u - 0.3) * 3.1);
      if (y < 46) t += 0.18;
      if (y > 59) t -= 0.16;
      return tone(YEL, t, x, y);
    });
    rect(63, 49, 30, 1, YEL[7]); rect(61, 57, 36, 1, YEL[2]);
    for (const x of [68, 78, 88]) { ell(x, 53, 3.4, 2.6, INK); ell(x, 53, 2.4, 1.6, GLS[3]); px(x - 1, 52, GLS[6]); }
  }, INK, rgb("6a2a1c"));

  const tail = bake(() => {
    poly([[112, 66], [134, 56], [141, 59], [138, 84], [120, 78]], (x, y) => tone(RED, 0.9 - (y - 56) / 38 - (x - 112) * 0.004, x, y));
    poly([[112, 120], [134, 129], [141, 126], [138, 102], [120, 108]], (x, y) => tone(RED, 0.52 - (y - 102) / 80, x, y));
    line(114, 66, 134, 57, RED[5], 2);
    poly([[118, 75], [137, 86], [139, 100], [118, 111]], (x, y) => tone(YEL, 0.74 - (y - 75) / 36 * 0.6, x, y));
    cap(136, 93, 144, 93, 6, 5, BRS);
  }, INK, rgb("6a2a1c"));

  function blade3(a, front) {
    for (let k = 0; k < 3; k++) {
      const q = a + k * TAU / 3, s = Math.sin(q), c = Math.cos(q);
      if ((c >= 0) !== front) continue;
      part(() => {
        ell(145 + c * 2.5, 93 + s * 14, 3.2 + Math.abs(c) * 2.6, 4 + Math.abs(s) * 9, ball(BRS, front ? 0.18 : -0.14));
      }, INK);
    }
  }
  function bubble(x, y, r) {
    ell(x, y, r + 0.5, r + 0.5, (i, j) => {
      const d = Math.hypot(i - x, j - y);
      return d > r - 0.6 ? rgb("2c6cb0") : d > r - 1.9 || r < 3 ? rgb("a8e8fa") : 0;
    });
    px(x - r * 0.35, y - r * 0.4, WHITE);
    if (r > 3) { px(x - r * 0.35 + 1, y - r * 0.4, WHITE); px(x - r * 0.35, y - r * 0.4 + 1, WHITE); }
  }

  function render(f, p) {
    const bob = Math.round(2.4 * wave(p));
    const a = p * TAU * 4 + 0.4;
    stamp(tail, 0, bob);
    T = main;
    const prop = bake(() => { blade3(a, false); }, 0);
    stamp(prop, 0, bob);
    stamp(tower, 0, bob);
    stamp(hull, 0, bob);
    stamp(bake(() => { blade3(a, true); ell(146, 93, 3.6, 4.4, ball(BRS, 0.2)); }, 0), 0, bob);
    // 窓を横切る小さな魚影
    const fx = Math.round(36 + p * 26);
    for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [3, 0], [1, -1], [2, -1], [1, 1], [2, 1], [4, -1], [4, 1], [4, 0]]) {
      const x = fx + dx + 0, y = 91 + bob + dy;
      if (Math.hypot(x - 49, y - 89 - bob) < 8) px(x, y, rgb("ffb45a"));
      if (Math.hypot(x + 56 - 105, y - 89 - bob) < 8) px(x + 56, y, rgb("ff8a6a"));
    }
    // 泡
    for (let k = 0; k < 6; k++) {
      const q = (p + k / 6) % 1;
      const x = 144 + Math.sin(q * TAU * 2 + k * 1.9) * 5 + hash(k, 5) * 3, y = 76 - q * 62;
      bubble(Math.round(x), Math.round(y), Math.round(2 + q * 3 - (q > 0.85 ? (q - 0.85) * 18 : 0)));
    }
    for (let k = 0; k < 4; k++) {
      const q = (p * 2 + k / 4) % 1;
      bubble(Math.round(24 + k * 9 + Math.sin(q * TAU + k) * 3), Math.round(70 - q * 36 + k * 3), q < 0.8 ? 1.6 + q * 2 : 1.4);
    }
    spark(18, 94 + bob, 5 * pulse(f, 6, 14), rgb("ffe36a"), rgb("a8661a"));
    spark(61, 23 + bob, 3.5 * pulse(f, 28, 10), GLS[6], INK);
    spark(58, 72 + bob, 4 * pulse(f, 18, 10), rgb("fff6a0"), YEL[1]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_yellow_submarine_hi;
},
function(){
const veh_camping_van_hi = (() => {
  // キャンピングバン　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("2b1a30");
  const CRM = R("6e5050 9a765e c49c74 e0c08e f2dcae fdeecb fff9e8");
  const BLU = R("103250 18496c 226690 2e8ab2 45b0ce 6cd0e2 a8ecf4 dcfbff");
  const MET = R("1b1a2a 302f44 4e5066 74788e a2a8ba d0d6e2 ffffff");
  const GLS = R("0e2040 1a3a62 285a8a 3c82b0 66aecc a6dcea e2fbff");
  const BRN = R("2e1414 4e2618 744022 9a5e2e c0823e e0a85a f6cc80");
  const GRN = R("12301e 1e4c28 306c32 4c9040 74b450 a6d468");
  const ORG = R("5a1c14 8e2e16 c4481a ee6a20 ff9436 ffc064");
  const AXLE = [[47, 115], [118, 115]];

  function pane(x0, y0, x1, y1, r) {
    const inside = (x, y, g) => {
      const ex = Math.max(x0 + r - x, 0, x - (x1 - r)), ey = Math.max(y0 + r - y, 0, y - (y1 - r));
      return x >= x0 - g && x <= x1 + g && y >= y0 - g && y <= y1 + g && ex * ex + ey * ey <= (r + g) * (r + g);
    };
    area(x0 - 2, y0 - 2, x1 + 2, y1 + 2, (x, y) => inside(x, y, 2) ? (inside(x, y, 1) ? MET[1] : (y < (y0 + y1) / 2 ? CRM[1] : CRM[6])) : 0);
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y, 0)) return 0;
      const d = (x - x0) + (y - y0) * 0.9;
      if ((d > 8 && d < 12) || (d > 15 && d < 17)) return GLS[5];
      return tone(GLS, 0.22 + (y - y0) / (y1 - y0) * 0.36, x, y);
    });
  }
  function drape(x, y0, h, dir) {
    for (let j = 0; j < h; j++) {
      const t = j / h, w = Math.round(t < 0.6 ? 8 - t * 9 : 2.6 + (t - 0.6) * 9);
      for (let i = 0; i < w; i++) px(x + dir * i, y0 + j, tone(ORG, 0.78 - (i % 3) * 0.2 - t * 0.1, x + dir * i, y0 + j));
    }
    rect(x + (dir > 0 ? 0 : -3), y0 + Math.round(h * 0.6), 4, 2, CRM[5]);
  }

  const body = bake(() => {
    const shell = [[18, 108], [18, 82], [20, 70], [26, 59], [34, 53], [46, 50], [132, 50], [141, 53], [146, 61], [148, 74], [148, 108], [144, 112], [22, 112]];
    const BELT = [[18, 96], [28, 94], [40, 88], [54, 85], [90, 84], [148, 84]];
    poly(shell, (x, y) => {
      for (const [ax, ay] of AXLE) if (Math.hypot(x - ax, y - ay) < 19) return 0;
      const belt = Math.round(ridge(BELT, x));
      const side = Math.max(0, 30 - x) * 0.008 + Math.max(0, x - 136) * 0.016;
      if (y === belt - 1) return MET[6];
      if (y === belt || y === belt + 1) return MET[4];
      if (y === belt + 2) return BLU[0];
      if (y < belt) {
        let t = y < 53 ? 0.96 : y < 56 ? 0.82 : y < 60 ? 0.9 : 0.78 - (y - 60) * 0.004;
        return tone(CRM, t - side, x, y);
      }
      let t = y < belt + 6 ? 0.78 : 0.66 - (y - belt - 6) / 30 * 0.34;
      if (y > 106) t -= 0.14;
      return tone(BLU, t - side, x, y);
    });
    for (const [ax, ay] of AXLE) {
      area(ax - 22, ay - 22, ax + 22, ay - 1, (x, y) => {
        const d = Math.hypot(x - ax, y - ay);
        return d >= 18.6 && d < 21.4 && y < 112 ? (d < 20 ? BLU[1] : BLU[6]) : 0;
      });
    }
    // 窓
    pane(27, 58, 40, 78, 5);
    line(30, 62, 27, 70, GLS[6]);
    pane(45, 57, 56, 77, 3);
    pane(62, 57, 82, 77, 4);
    pane(88, 57, 110, 77, 4);
    pane(116, 57, 134, 77, 4);
    drape(62, 57, 20, 1); drape(110, 57, 20, -1); drape(116, 57, 20, 1);
    // 窓辺の猫
    ell(98, 71, 6, 5, rgb("352038"));
    poly([[92, 69], [93, 62], [97, 67]], rgb("352038")); poly([[99, 67], [103, 62], [104, 69]], rgb("352038"));
    px(96, 70, rgb("ffe35a")); px(100, 70, rgb("ffe35a")); rect(91, 76, 15, 2, BRN[4]);
    px(94, 66, rgb("e08aa0")); px(102, 66, rgb("e08aa0"));
    // 鉢植え
    ell(73, 68, 3, 4, ball(GRN, 0.1)); ell(70, 70, 3, 3, ball(GRN)); ell(76, 70, 3, 3, ball(GRN, -0.1));
    poly([[69, 72], [77, 72], [76, 77], [70, 77]], ORG[2]); rect(69, 72, 9, 1, ORG[4]);
    // ドアの線と取っ手
    for (const x of [59, 85, 113]) { line(x, 55, x, 108, INK); line(x + 1, 55, x + 1, 108, rgb("ffffff")); }
    for (const x of [51, 105]) { rect(x, 92, 6, 2, MET[5]); rect(x, 94, 6, 1, MET[1]); }
    for (let y = 92; y < 104; y += 3) { line(135, y, 143, y, BLU[1]); line(135, y + 1, 143, y + 1, BLU[5]); }
    // ライト類
    ell(25, 98, 7.6, 7.6, INK);
    ell(25, 98, 6.6, 6.6, ball(MET, 0.22));
    ell(25, 98, 4.4, 4.4, (x, y, u, v) => tone(R("c4861e f0b83a ffe27a fff8cc"), 0.6 - u * 0.3 - v * 0.34, x, y));
    px(23, 96, WHITE); px(24, 96, WHITE); px(23, 97, WHITE);
    rect(19, 84, 4, 6, ORG[3]); rect(19, 84, 4, 2, ORG[5]);
    rect(144, 90, 4, 12, rgb("c42a30")); rect(144, 90, 4, 3, rgb("ff6a58"));
    // エンブレム
    ell(36, 103, 3.5, 3.5, ball(MET, 0.2)); px(36, 103, BLU[2]);
    // バンパー
    for (const [a, b] of [[14, 30], [134, 153]]) {
      cap(a + 3, 111, b - 3, 111, 3.6, 3.6, MET);
    }
    // ミラー
    line(24, 76, 17, 72, MET[2], 2); ell(15, 70, 3, 5, ball(MET, 0.1));
  }, INK);

  const rack = bake(() => {
    for (let x = 44; x <= 134; x += 18) line(x, 45, x, 50, MET[3], 2);
    // トランク
    poly([[48, 31], [52, 28], [74, 28], [77, 31], [77, 46], [48, 46]], (x, y) => tone(BRN, (y < 32 ? 0.82 : 0.6 - (y - 32) * 0.012) - (x > 72 ? 0.18 : 0) + (noise(x * 0.5, y * 0.5) - 0.5) * 0.12, x, y));
    curve([[57, 28], [58, 24], [66, 24], [68, 28]], BRN[1], 2);
    for (const x of [54, 69]) { rect(x, 29, 3, 17, BRN[1]); rect(x, 29, 1, 17, BRN[4]); rect(x, 36, 3, 3, rgb("ffd866")); }
    rect(59, 35, 8, 6, CRM[5]); rect(60, 36, 6, 2, BLU[4]); rect(60, 39, 5, 1, ORG[3]);
    // 寝袋
    cap(84, 39, 100, 39, 7.5, 7.5, GRN);
    ell(100, 39, 3.4, 7.2, ball(GRN, 0.14)); ell(100, 39, 1.6, 4, GRN[1]); px(100, 39, GRN[4]);
    for (const x of [86, 94]) { line(x, 32, x, 46, BRN[1], 2); line(x, 33, x, 36, BRN[4]); }
    // テント袋
    poly([[106, 34], [110, 31], [127, 31], [131, 35], [131, 46], [106, 46]], (x, y) => tone(ORG, 0.78 - (y - 31) * 0.028 - (x > 126 ? 0.14 : 0) + ((x + y) % 7 === 0 ? -0.1 : 0), x, y));
    line(107, 39, 130, 39, ORG[1]); line(107, 40, 130, 40, ORG[5]);
    ell(118, 39, 2.6, 2.6, ball(MET, 0.2));
    line(40, 46, 137, 46, MET[5]); line(40, 47, 137, 47, MET[3]); line(40, 48, 137, 48, MET[1]);
    line(40, 40, 40, 46, MET[4], 2); line(137, 40, 137, 46, MET[4], 2);
  }, INK);

  function wheel(cx, cy, a) {
    ell(cx, cy, 16, 16, ball(MET, -0.24));
    ell(cx, cy, 11.6, 11.6, ball(CRM, 0.16));
    ell(cx, cy, 8.4, 8.4, MET[1]);
    ell(cx, cy, 7.4, 7.4, ball(MET, 0.14));
    for (let k = 0; k < 5; k++) {
      const q = a + k * TAU / 5;
      ell(cx + Math.cos(q) * 4.6, cy + Math.sin(q) * 4.6, 1.5, 1.5, MET[1]);
      line(cx + Math.cos(q + 0.63) * 2.5, cy + Math.sin(q + 0.63) * 2.5, cx + Math.cos(q + 0.63) * 6, cy + Math.sin(q + 0.63) * 6, MET[6]);
    }
    ell(cx, cy, 2.4, 2.4, ball(MET, 0.3));
    for (let k = 0; k < 20; k++) {
      const q = a + k * TAU / 20;
      px(cx + Math.cos(q) * 14, cy + Math.sin(q) * 14, MET[3]);
    }
  }

  function render(f, p) {
    const hop = -Math.round(2.4 * Math.abs(Math.sin(p * TAU * 4)));
    const load = -Math.round(2.4 * Math.abs(Math.sin(p * TAU * 4 - 0.6)));
    // 道と土ぼこり
    part(() => {
      for (let k = 0; k < 6; k++) {
        const x = 16 + ((k * 24 + f * 3) % 132);
        rect(x, 134, 12, 3, rgb("a89478"));
        rect(x, 134, 12, 1, rgb("d8c6a2"));
      }
    }, INK);
    for (let k = 0; k < 4; k++) {
      const q = (p * 3 + k / 4) % 1;
      if (q < 0.9) part(() => ell(141 + q * 12, 128 - q * 9 + (k % 2) * 3, 1.5 + Math.sin(q * Math.PI) * 4, 1.3 + Math.sin(q * Math.PI) * 3.2, ball(CRM, 0.12)), rgb("8a6a62"));
    }
    part(() => { for (const [ax] of AXLE) ell(ax, 113 + hop, 18, 17, rgb("241a30")); }, 0);
    stamp(rack, 0, load);
    stamp(body, 0, hop);
    const a = -f * TAU / 20;
    part(() => { for (const [ax, ay] of AXLE) wheel(ax, ay + 2, a); }, INK);
    // 風の線
    for (let k = 0; k < 3; k++) {
      const q = (p * 4 + k / 3) % 1, x = 22 + q * 100, y = 141 + (k % 2) * 4;
      line(x, y, x + 8 + Math.sin(q * Math.PI) * 8, y, k % 2 ? BLU[4] : BLU[5]);
    }
    spark(23, 96 + hop, 5 * pulse(f, 8, 12), rgb("ffe36a"), rgb("a8661a"));
    spark(31, 61 + hop, 4 * pulse(f, 30, 10), GLS[5], INK);
    spark(139, 24 + hop, 4 * pulse(f, 18, 10), rgb("fff2a0"), ORG[2]);
    spark(30, 30, 3.6 * pulse(f, 40, 10), rgb("bfe8ff"), BLU[2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_camping_van_hi;
},
function(){
const veh_wooden_wagon_hi = (() => {
  // 木の荷馬車　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("2a1420");
  const WOOD = R("2c1214 4a2018 6c3420 8e4e28 b06c32 cc8c44 e6ae5e f8d488");
  const IRON = R("14121c 24222e 3a3a48 585a6a 80849a b0b6c6");
  const CLOTH = R("604a5c 8c6e70 b29a86 d0bc9e e8dabc f7eed4 fffbea");
  const BRS = R("5a3210 96600f d09a24 f6c844 fff098");

  // 木目
  const grain = (x, y) => {
    const w = noise(x * 0.09, y * 0.55);
    return (w > 0.62 ? -0.16 : w < 0.34 ? 0.09 : 0) + (noise(x * 0.3, y * 1.7) - 0.5) * 0.12;
  };
  function nail(x, y) { px(x, y, IRON[5]); px(x + 1, y, IRON[3]); px(x, y + 1, IRON[2]); px(x + 1, y + 1, IRON[0]); }

  const bed = bake(() => {
    const trunk = [[24, 84], [142, 84], [137, 110], [31, 110]];
    poly(trunk, (x, y) => {
      const row = Math.floor((y - 85) / 8.5);
      const seam = (y - 85) % 8.5;
      let t = 0.6 - row * 0.07 + grain(x + row * 37, y);
      if (seam < 1) t = 0.14;
      else if (seam < 2.2) t += 0.2;
      return tone(WOOD, t, x, y);
    });
    for (const x of [43, 81, 122]) {
      rect(x, 84, 5, 26, (i, j) => tone(IRON, i === x ? 0.72 : i === x + 4 ? 0.22 : 0.45, i, j));
      for (const y of [89, 98, 105]) nail(x + 1, y);
    }
    // 上の手すりと下の梁
    poly([[20, 79], [146, 79], [146, 86], [20, 86]], (x, y) => tone(WOOD, (y < 81 ? 0.86 : y > 84 ? 0.34 : 0.66) + grain(x, y), x, y));
    for (let x = 26; x < 144; x += 16) nail(x, 82);
    poly([[31, 110], [137, 110], [135, 115], [34, 115]], (x, y) => tone(WOOD, y < 112 ? 0.42 : 0.22, x, y));
    // 御者台
    poly([[13, 82], [26, 82], [26, 87], [13, 87]], (x, y) => tone(WOOD, y < 84 ? 0.8 : 0.4, x, y));
    cap(17, 87, 26, 100, 2.2, 2.2, WOOD);
  }, INK);

  const cover = bake(() => {
    const TOPL = [[30, 66], [33, 52], [40, 41], [50, 34], [61, 37], [72, 33], [83, 37], [95, 33], [106, 37], [117, 33], [128, 36], [136, 45], [141, 60], [142, 80]];
    const HOOPS = [50, 72, 95, 117];
    area(28, 30, 143, 80, (x, y) => {
      let top;
      if (x < 30) top = 80 - (x - 28) * 7; else top = ridge(TOPL, x);
      if (y < top || y > 79) return 0;
      let near = 40;
      for (const h of HOOPS) near = Math.min(near, Math.abs(x - h - Math.sin((y - 34) * 0.05) * 1.4));
      let t = 0.86 - Math.max(0, y - 46) / 34 * 0.36;
      if (near < 1.4) t += 0.14;
      else if (near < 2.6) t -= 0.18;
      else t += Math.cos(Math.min(1, near / 11) * Math.PI) * 0.09;
      if (y - top < 2.5) t += 0.12;
      if (x > 132) t -= (x - 132) * 0.035;
      t += (noise(x * 0.14, y * 0.07) - 0.5) * 0.14 + ((x + y) % 4 === 0 && x % 2 === 0 ? -0.05 : 0);
      return tone(CLOTH, t, x, y);
    });
    // 裾のひもと小さな輪
    curve([[31, 74], [52, 76], [72, 73], [95, 76], [117, 73], [140, 76]], CLOTH[2]);
    for (const x of [52, 72, 95, 117, 134]) {
      px(x, 75, IRON[1]); px(x + 1, 75, IRON[4]);
      line(x, 76, x - 2, 80, WOOD[5]); line(x + 1, 76, x + 3, 80, WOOD[3]);
    }
    // つぎはぎ
    poly([[100, 46], [112, 48], [110, 62], [98, 60]], (x, y) => tone(R("7a5440 a87a56 c69a70 dcb88a"), 0.72 - (y - 46) * 0.02 + ((x + y) % 3 === 0 ? -0.1 : 0), x, y));
    for (let i = 0; i < 4; i++) {
      line(101 + i * 3, 45 + i * 0.5, 100 + i * 3, 48 + i * 0.5, INK);
      line(99 + i * 3, 59 + i * 0.5, 98 + i * 3, 62 + i * 0.5, INK);
    }
    // 前の開き口と積み荷
    ell(46, 61, 12.5, 18, CLOTH[1]);
    ell(46, 62, 10, 15.6, (x, y, u, v) => tone(R("180c18 281422 3c2030 523040"), 0.3 + v * 0.34, x, y));
    ell(43, 70, 7, 7.5, ball(R("5a3a22 86603a ae8450 d0a86e ecca8c"), 0, 0.14));
    line(40, 63, 46, 63, WOOD[2], 2); poly([[41, 62], [39, 58], [43, 60], [46, 58], [45, 62]], rgb("c49a64"));
    poly([[49, 66], [55, 66], [55, 76], [49, 76]], (x, y) => tone(WOOD, 0.6 - (x - 49) * 0.06, x, y));
    rect(49, 68, 7, 1, IRON[3]); rect(49, 73, 7, 1, IRON[3]); ell(52, 66, 3.2, 1.4, WOOD[6]);
    for (let k = 0; k < 14; k++) {
      const a = k / 14 * TAU;
      line(46 + Math.cos(a) * 10.5, 61 + Math.sin(a) * 16, 46 + Math.cos(a) * 12.6, 61 + Math.sin(a) * 18.4, CLOTH[0]);
    }
  }, INK, rgb("6a4a58"));

  function wheel(cx, cy, r, a, far) {
    const d = far ? -0.24 : 0;
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy, q = Math.hypot(dx, dy);
      if (q > r || q < r - 7) return 0;
      const lit = -(dx * 0.6 + dy * 0.8) / (q || 1);
      if (q > r - 2.4) return tone(IRON, 0.48 + lit * 0.34 + d, x, y);
      if (q > r - 3.4) return IRON[0];
      return tone(WOOD, 0.52 + lit * 0.26 + d + (q < r - 6 ? -0.2 : 0), x, y);
    });
    for (let k = 0; k < 10; k++) {
      const q = a + k * TAU / 10, ca = Math.cos(q), sa = Math.sin(q);
      line(cx + ca * 5, cy + sa * 5, cx + ca * (r - 6), cy + sa * (r - 6), WOOD[far ? 2 : 3], 3);
      line(cx + ca * 5 + sa, cy + sa * 5 - ca, cx + ca * (r - 7) + sa, cy + sa * (r - 7) - ca, WOOD[far ? 3 : 6]);
    }
    for (let k = 0; k < 10; k++) {
      const q = a + k * TAU / 10 + TAU / 20;
      px(cx + Math.cos(q) * (r - 1.4), cy + Math.sin(q) * (r - 1.4), far ? IRON[3] : IRON[5]);
    }
    ell(cx, cy, 6.4, 6.4, ball(WOOD, d + 0.06));
    ell(cx, cy, 3.4, 3.4, ball(IRON, d + 0.14));
    px(cx - 1, cy - 1, IRON[5]);
  }

  function render(f, p) {
    const a = p * 4 * TAU / 10;
    // 奥の車輪
    part(() => wheel(60, 110, 19, a + 0.3, true), INK);
    part(() => wheel(132, 107, 22, a + 0.1, true), INK);
    // 引き棒
    part(() => {
      cap(30, 108, 13, 127, 2.6, 2.4, WOOD);
      ell(13, 128, 3.6, 3.6, ball(IRON, 0.1)); ell(13, 128, 1.4, 1.4, IRON[0]);
    }, INK);
    const sway = wave(p, 2) * 1.7;
    shear(cover, y => sway * Math.max(0, 80 - y) / 46);
    stamp(bed);
    // 手前の車輪
    part(() => wheel(49, 115, 21, a, false), INK);
    part(() => wheel(115, 110, 26, a, false), INK);
    // 揺れるランタン
    const s = wave(p, 2, 0.7) * 0.28, lx = 147 + Math.sin(s) * 10, ly = 86 + Math.cos(s) * 10;
    part(() => {
      line(144, 82, 148, 83, IRON[3], 2);
      line(147, 84, lx, ly - 4, IRON[4]);
      poly([[lx - 3, ly - 5], [lx + 3, ly - 5], [lx + 5, ly - 2], [lx - 5, ly - 2]], IRON[3]);
      poly([[lx - 4, ly - 2], [lx + 4, ly - 2], [lx + 4, ly + 6], [lx - 4, ly + 6]], (x, y) => tone(BRS, 0.95 - Math.hypot(x - lx + 1, y - ly - 1) * 0.11, x, y));
      line(lx - 4, ly - 2, lx - 4, ly + 6, IRON[2]); line(lx + 4, ly - 2, lx + 4, ly + 6, IRON[2]);
      rect(lx - 5, ly + 6, 11, 2, IRON[3]);
    }, INK);
    spark(lx - 1, ly + 1, 3.4 * pulse(f, 14, 12), rgb("ffe36a"), BRS[1]);
    // 道の小石と草
    part(() => {
      for (let k = 0; k < 4; k++) {
        const x = 24 + ((k * 36 + f * 3) % 126);
        ell(x, 139 + (k % 2) * 2, 3.4 - (k % 3) * 0.6, 2, ball(R("5a4a52 86767a b0a29e d4c8bc"), 0.1));
        const g = 24 + ((k * 36 + 18 + f * 3) % 126);
        line(g, 140, g - 2, 135, rgb("4c8a34"), 2); line(g + 2, 140, g + 4, 136, rgb("7cbc48"), 2); line(g + 1, 140, g + 1, 133, rgb("66a63c"));
      }
    }, INK);
    for (let k = 0; k < 3; k++) {
      const q = (p * 2 + k / 3) % 1;
      if (q < 0.85) part(() => ell(139 + q * 12, 135 - q * 8, 1.2 + Math.sin(q * Math.PI) * 2.8, 1 + Math.sin(q * Math.PI) * 2.2, ball(CLOTH, 0.05)), rgb("8a6a62"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_wooden_wagon_hi;
},
function(){
const veh_magic_broom_hi = (() => {
  // 空飛ぶ魔法ほうき　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("2c1426");
  const WOOD = R("2e1216 4c2018 70341e 965026 bc7232 da9844 f0c066 ffe29a");
  const STRAW = R("4a2410 6e3c10 985a10 c27e14 e4a41e f8c834 ffe25c fff49c fffcd8");
  const RED = R("4a0a22 76102a a81a30 d82c36 f84a42 ff7c62 ffb094");
  const LEA = R("241018 3c1c20 5a2e26 7a442e 9c603a bc8250");
  const SHAFT = [[22, 24], [34, 38], [50, 49], [68, 66], [76, 74], [87, 87]];

  const stick = bake(() => {
    const s = spline(SHAFT, 10);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i];
      cap(a[0], a[1], b[0], b[1], 4.6, 4.6, WOOD, (x, y) => {
        const u = (x + y) * 0.7, v = (y - x) * 0.7;
        const w = noise(u * 0.07, v * 0.75);
        return w > 0.63 ? -0.17 : w < 0.3 ? 0.1 : 0;
      });
    }
    // 柄の先の節と傷
    ell(22, 23, 6.4, 6.4, ball(WOOD, 0.05, 0.16));
    ell(22, 23, 2.6, 2.6, (x, y, u, v) => tone(WOOD, 0.4 - u * 0.2 - v * 0.2, x, y));
    ell(43, 45, 2.2, 1.6, WOOD[1], 0.8); ell(43, 45, 1, 0.6, WOOD[3], 0.8);
    ell(73, 71, 1.8, 1.3, WOOD[1], 0.8);
    line(30, 31, 34, 36, WOOD[7]); line(60, 56, 65, 61, WOOD[7]); line(37, 43, 40, 45, WOOD[1]);
    // 革の握り
    for (let k = 0; k < 6; k++) {
      const x = 51 + k * 3.4, y = 50 + k * 3.3;
      cap(x + 3.6, y - 3.6, x - 3.6, y + 3.6, 2.2, 2.2, LEA);
    }
    px(56, 52, LEA[5]); px(63, 59, LEA[5]); px(69, 66, LEA[5]);
  }, INK);

  const HX = 89, HY = 89, AXIS = 0.79;
  function straw(sway, live) {
    // 土台の束
    const at = (a, d) => [HX + Math.cos(AXIS + a) * d, HY + Math.sin(AXIS + a) * d];
    live(() => {
      poly([at(-1.7, 9), at(-0.6, 32), at(-0.48, 54 + sway), at(-0.34, 49), at(-0.2, 60), at(-0.06, 51), at(0.08, 63), at(0.22, 52), at(0.36, 59 - sway), at(0.48, 47), at(0.6, 52), at(0.66, 30), at(1.7, 9), at(3.14, 5)], (x, y) => tone(STRAW, 0.28 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.24, x, y));
    }, INK);
    for (let layer = 0; layer < 3; layer++) {
      live(() => {
        for (let i = 0; i < 11; i++) {
          const k = (i + layer / 3) / 11 - 0.5;
          const h = hash(i, layer + 9);
          const a = k * 1.14 + Math.sin(sway * 1.3 + i * 0.9 + layer) * 0.02;
          const len = 44 + h * 17 - layer * 4 - Math.abs(k) * 7;
          const bow = -k * 0.24;
          const m = at(a * 0.7 - bow * 0.3, len * 0.55), e = at(a, len);
          const s = at(k * 0.5, 4);
          const light = 0.6 - k * 0.56 + (h - 0.5) * 0.3 + layer * 0.03;
          curve([s, m, e], tone(STRAW, light - 0.16, i, layer), 3);
          curve([[s[0] + 1, s[1] - 1], [m[0] + 1, m[1] - 1], e], tone(STRAW, light + 0.14, i, layer), 1);
        }
      }, rgb("6e3a10"));
    }
  }

  const binding = bake(() => {
    for (let k = 0; k < 3; k++) {
      const d = -3 + k * 6;
      const cx = HX + Math.cos(AXIS) * d, cy = HY + Math.sin(AXIS) * d, w = 7.6 + k * 2.4;
      const nx = -Math.sin(AXIS), ny = Math.cos(AXIS);
      cap(cx + nx * w, cy + ny * w, cx - nx * w, cy - ny * w, 2.9, 2.9, RED);
    }
  }, INK);

  function tail(x, y, dir, len, p, ph) {
    let prevX = x, prevY = y;
    for (let i = 1; i <= len; i++) {
      const t = i / len;
      const w = Math.sin(t * 7 - p * TAU * 3 + ph) * 4.2 * t;
      const nx = x + Math.cos(dir) * i - Math.sin(dir) * w, ny = y + Math.sin(dir) * i + Math.cos(dir) * w;
      const half = i > len - 5 ? 4 : 2.6 + t * 1.4;
      const fold = Math.cos(t * 7 - p * TAU * 3 + ph);
      cap(prevX, prevY, nx, ny, half, half, RED, () => fold * 0.18);
      prevX = nx; prevY = ny;
    }
    ell(prevX + Math.cos(dir) * 3, prevY + Math.sin(dir) * 3, 2.4, 2.4, 0);
  }

  function loop(cx, cy, ang, rx, ry) {
    ell(cx, cy, rx, ry, ball(RED, 0.08), ang);
    ell(cx + Math.cos(ang) * 1.5, cy + Math.sin(ang) * 1.5, rx * 0.5, ry * 0.42, RED[1], ang);
    ell(cx + Math.cos(ang) * 2.4, cy + Math.sin(ang) * 2.4, rx * 0.3, ry * 0.22, RED[0], ang);
  }

  function star4(x, y, r, tint, edge) { spark(x, y, r, tint, edge); }

  function render(f, p) {
    const dy = Math.round(3.2 * wave(p)), dx = Math.round(1.4 * wave(p, 1, Math.PI / 2));
    const sway = wave(p, 2) * 1.6;
    const move = L => stamp(L, dx, dy);
    const live = (fn, edge) => part(fn, edge, 0, dx, dy);
    live(() => { tail(84, 90, 2.5, 33, p, 0); tail(90, 86, -0.56, 33, p, 2.2); }, INK);
    straw(sway, live);
    move(stick);
    move(binding);
    live(() => {
      loop(77, 92, 2.72 + wave(p, 2) * 0.08, 9.4, 5.8);
      loop(93, 76, -0.75 - wave(p, 2) * 0.08, 9.4, 5.8);
    }, INK);
    live(() => { ell(86, 86, 4.8, 4.8, ball(RED, 0.14)); ell(85, 85, 1.5, 1.5, RED[5]); }, INK);
    // こぼれる星屑
    for (let k = 0; k < 9; k++) {
      const q = (p * 2 + k / 9) % 1;
      const ang = -0.45 + k / 8 * 2.1, far = 64 + q * 14 + hash(k, 3) * 4;
      const sx = HX + Math.cos(ang) * far;
      const sy = HY + Math.sin(ang) * far + dy;
      const r = Math.sin(q * Math.PI) * (2 + (k % 3));
      const tint = k % 3 === 0 ? rgb("ff9ad2") : k % 3 === 1 ? rgb("ffd83c") : rgb("8ae2ff");
      const edge = k % 3 === 0 ? rgb("8a2a70") : k % 3 === 1 ? rgb("a0620c") : rgb("2660a0");
      if (r >= 1) star4(Math.min(150, sx), Math.min(148, sy), r, tint, edge);
      else if (q > 0.05 && q < 0.95) part(() => rect(Math.min(150, sx), Math.min(148, sy), 2, 2, tint), edge);
    }
    for (let k = 0; k < 7; k++) {
      const q = (p + k * 0.143) % 1;
      const x = 112 - k * 12 + q * 14, y = 138 - k * 7 + q * 8 + (k % 2) * 6;
      if (q < 0.9) part(() => { rect(x, y, 2, 2, k % 2 ? rgb("ffe866") : rgb("fff8d0")); }, rgb("b0741a"));
    }
    star4(60, 22 + dy, 6 * pulse(f, 2, 16), rgb("ffe36a"), rgb("a0620c"));
    star4(134, 62, 5.4 * pulse(f, 18, 16), rgb("8ae2ff"), rgb("2660a0"));
    star4(36, 92, 5 * pulse(f, 30, 16), rgb("ff9ad2"), rgb("8a2a70"));
    star4(116, 34, 3.6 * pulse(f, 40, 14), rgb("ffe36a"), rgb("a0620c"));
    star4(30, 132, 4.4 * pulse(f, 10, 14), rgb("ffe36a"), rgb("a0620c"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_magic_broom_hi;
},
function(){
const nat_blue_bellflower_hi = (() => {
  // 青いキキョウ　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("1c1038");
  const BLUE = R("1c1252 2a1e7e 39309f 4a46c4 5e62e0 7a84f0 9ca8fa c2ccff e6eaff");
  const PALE = R("9a94d8 bcb8ee d8d8fa efeefe ffffff");
  const GRN = R("0c2a1c 16421f 235e28 347e30 4e9e38 74be46 a4da62 d2f092");

  // 星形の花。tilt=縦のつぶれ
  function bloom(cx, cy, rad, rot, tilt) {
    const step = TAU / 5;
    area(cx - rad - 4, cy - rad - 4, cx + rad + 4, cy + rad + 4, (x, y) => {
      const dx = x - cx, dy = (y - cy) / tilt, r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) - rot;
      const k = Math.floor(a / step + 0.5), d = a - k * step, ad = Math.abs(d) / (step / 2);
      const rm = rad * (1 - 0.4 * Math.pow(ad, 1.5)) + rad * 0.09 * Math.max(0, 1 - ad * 4);
      if (r > rm) return 0;
      const dir = rot + k * step;
      const light = -0.55 * Math.cos(dir) - 0.7 * Math.sin(dir);
      const q = r / rm, arc = d * r;
      let t = 0.36 + q * 0.2 + light * 0.17 + (d < 0 ? 0.08 : -0.07) * Math.min(1, q * 1.6);
      if (ad > 0.9) t -= 0.24;
      // 花びらの脈
      if (q > 0.24 && q < 0.86 && Math.abs(arc) < 0.9) t += 0.24;
      const side = Math.abs(arc) - r * 0.2 * (1 - q * 0.45);
      if (q > 0.34 && q < 0.8 && Math.abs(side) < 0.75) t -= 0.15;
      if (r > rm - 2.2 && light > -0.2) t += 0.22;
      t += (noise(x * 0.35, y * 0.35) - 0.5) * 0.08;
      if (q < 0.34) {
        const w = (0.34 - q) / 0.34 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.5;
        if (w > 0.28) return tone(PALE, 0.3 + w * 0.7 - Math.max(0, light) * -0.1, x, y);
        t += 0.2;
      }
      return tone(BLUE, t, x, y);
    });
    // 雄しべと雌しべ
    const s = rad / 42;
    for (let k = 0; k < 5; k++) {
      const a = rot + k * step + step / 2;
      const ex = cx + Math.cos(a) * 10 * s, ey = cy + Math.sin(a) * 10 * s * tilt - 2 * s;
      line(cx, cy, ex, ey, PALE[2], 2);
      ell(ex, ey, 2.4 * s + 0.4, 2.4 * s + 0.4, ball(R("8a5a20 c89434 f4cc54 fff09a"), 0.14));
    }
    for (let k = 0; k < 5; k++) {
      const a = rot + k * step;
      line(cx, cy - 3 * s, cx + Math.cos(a) * 5.4 * s, cy - 3 * s + Math.sin(a) * 5.4 * s * tilt, BLUE[3], 2);
      px(cx + Math.cos(a) * 5.4 * s, cy - 3 * s + Math.sin(a) * 5.4 * s * tilt, PALE[4]);
    }
    ell(cx, cy - 3 * s, 2.6 * s, 2.6 * s, ball(PALE, 0.2));
  }

  function leaf(bx, by, ang, len, wid, bend) {
    part(() => {
      blade(bx, by, ang, len, wid, bend, s => pointed(s) * (1 + 0.09 * (((s * 9) % 1) - 0.5)), (s, q, x, y) => {
        let t = q < 0 ? 0.66 - s * 0.05 : 0.44;
        t += s * 0.12;
        const vein = ((s - Math.abs(q) * 0.2) * 6) % 1;
        if (Math.abs(q) < 0.09 && s < 0.9) t += 0.24;
        else if (vein >= 0 && vein < 0.17 && Math.abs(q) < 0.75) t -= 0.14;
        if (Math.abs(q) > 0.84) t += q < 0 ? 0.14 : -0.14;
        return tone(GRN, t, x, y);
      });
    }, INK);
  }

  const back = bake(() => {
    leaf(80, 146, -2.62, 50, 13, 7);
    leaf(82, 144, -0.5, 52, 13, -7);
    leaf(78, 150, 3.08, 42, 10, -4);
    leaf(84, 150, 0.08, 44, 10, 4);
  }, 0);

  const flowerA = bake(() => bloom(62, 62, 43, -Math.PI / 2 - 0.08, 0.93), INK, rgb("38288a"));
  const flowerB = bake(() => bloom(112, 96, 31, -Math.PI / 2 + 0.45, 0.78), INK, rgb("38288a"));
  const bud = bake(() => {
    const cx = 118, cy = 38;
    area(cx - 18, cy - 20, cx + 18, cy + 18, (x, y) => {
      const u = (x - cx) / 17, v = (y - cy) / 18;
      const top = v < 0 ? Math.pow(Math.abs(u), 1.7) + Math.pow(-v, 1.5) : u * u + v * v;
      if (top > 1) return 0;
      let t = 0.58 - u * 0.3 - v * 0.14 + Math.sqrt(1 - Math.min(1, top)) * 0.14;
      const lon = Math.asin(clamp(u / Math.sqrt(Math.max(0.05, 1 - v * v)), -1, 1));
      const rib = Math.abs((((lon / 0.62) % 1) + 1) % 1 - 0.5);
      if (rib > 0.43) t -= 0.22; else if (rib > 0.34) t += 0.14;
      if (v > 0.55) t -= (v - 0.55) * 0.5;
      return tone(BLUE, t + 0.06, x, y);
    });
    ell(112, 31, 3, 5, BLUE[7], 0.6); px(111, 29, WHITE); px(112, 29, WHITE);
    ell(118, 20, 2.4, 2.4, ball(BLUE, 0.2));
    // がく
    for (const [a, l] of [[-2.55, 15], [-1.57, 13], [-0.6, 15]]) blade(118, 58, a, l, 3.6, 0, pointed, (s, q, x, y) => tone(GRN, q < 0 ? 0.68 : 0.42, x, y));
    ell(118, 58, 7, 4.6, ball(GRN, 0.04));
  }, INK);

  function stem(pts, r) {
    part(() => tube(pts, r, r, GRN), INK);
  }

  function render(f, p) {
    const a = 2.4 * wave(p), b = 3.4 * wave(p, 1, 1.2), c = 2.2 * wave(p, 1, 2.4);
    const ax = Math.round(a), bx = Math.round(b), cx = Math.round(c);
    shear(back, y => Math.max(0, 140 - y) / 40 * c * 0.5);
    stem([[86, 150], [100, 122], [113, 86], [118 + bx, 60]], 2.6);
    stem([[78, 151], [72, 122], [64, 96], [62 + ax, 70]], 3.4);
    stem([[82, 150], [92, 130], [112 + cx, 104]], 3);
    leaf(70, 118, -2.9 + wave(p, 1, 0.4) * 0.04, 30, 8, 3);
    leaf(98, 124, -0.1 + wave(p, 1, 2) * 0.04, 32, 8, -3);
    stamp(bud, bx, 0);
    stamp(flowerA, ax, Math.round(wave(p, 2) * 0.7));
    stamp(flowerB, cx, Math.round(wave(p, 2, 1.6) * 0.7));
    spark(34 + ax, 36, 5.4 * pulse(f, 2, 14), BLUE[6], BLUE[2]);
    spark(92 + ax, 52, 4.4 * pulse(f, 18, 12), rgb("d8b8ff"), BLUE[3]);
    spark(128 + cx, 84, 4.6 * pulse(f, 30, 12), BLUE[6], BLUE[2]);
    spark(26, 104, 3.6 * pulse(f, 38, 12), BLUE[6], BLUE[2]);
    spark(144, 40, 3.6 * pulse(f, 10, 12), rgb("d8b8ff"), BLUE[3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_blue_bellflower_hi;
},
function(){
const nat_orange_marigold_hi = (() => {
  // 橙のマリーゴールド　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("3a0e14");
  const LEAFINK = rgb("10261c");
  const ORG = R("56100a 82200a ac3606 d25204 ee7006 fc8e0a ffaa16 ffc62c ffde4e fff086");
  const GRN = R("0c2a1c 16421f 225c28 327a2e 4a9a36 6cb842 9cd65a ccee88");

  // 波打つ花びら1枚
  function petal(bx, by, ang, len, wid, base, seed) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const light = -0.55 * ca - 0.72 * sa;
    blade(bx, by, ang, len, wid, (hash(seed, 2) - 0.5) * 3,
      s => s < 0.55 ? 0.28 + 0.72 * Math.sin(s / 0.55 * Math.PI / 2) : Math.sqrt(Math.max(0, 1 - Math.pow((s - 0.55) / 0.45, 4))),
      (s, q, x, y) => {
        const edge = 0.93 - 0.09 * Math.abs(Math.sin(q * 4.7 + seed));
        if (s > edge) return 0;
        let t = base + (s - 0.55) * 0.42 + light * 0.11;
        if (s > edge - 0.1) t += 0.24;
        if (Math.abs(q) > 0.82) t -= 0.3;
        else if (Math.abs(q) < 0.12 && s < 0.74) t -= 0.14;
        else if (Math.abs(Math.abs(q) - 0.48) < 0.09 && s > 0.3) t += 0.1;
        if (s < 0.3) t -= 0.16;
        return tone(ORG, t + (noise(x * 0.5, y * 0.5) - 0.5) * 0.08, x, y);
      });
  }

  function flower(cx, cy, scale) {
    const rings = [
      [17, 18, 31, 12, 0.34],
      [14, 14, 27, 11.6, 0.44],
      [12, 10, 23, 11, 0.55],
      [10, 6, 19, 9.6, 0.65],
      [8, 2, 14, 8, 0.73],
      [6, 0, 9, 5.6, 0.82]
    ];
    rings.forEach(([n, rb, len, wid, base], i) => {
      const lift = i * 1.8 * scale;
      for (let k = 0; k < n; k++) {
        const a = (k + (i % 2) * 0.5) / n * TAU + hash(i, k) * 0.16 - 0.08 - 1.57;
        const l = len * (0.92 + hash(k, i + 4) * 0.16) * scale;
        const bx = cx + Math.cos(a) * rb * scale, by = cy - lift + Math.sin(a) * rb * scale * 0.9;
        // 影になる下地を敷いてから花びらを重ねる
        petal(bx, by + 1.6 * scale, a, l + 1, wid * scale + 0.6, base - 0.42, k + i * 20);
        petal(bx, by, a, l, wid * scale, base + (hash(k, i) - 0.5) * 0.1, k + i * 20);
      }
    });
    ell(cx, cy - 11 * scale, 4.4 * scale, 3.6 * scale, ball(ORG, 0.3, 0.3));
    for (let k = 0; k < 9; k++) {
      const x = cx + (hash(k, 7) - 0.5) * 10 * scale, y = cy - 11 * scale + (hash(7, k) - 0.5) * 7 * scale;
      px(x, y, ORG[9]); px(x + 1, y + 1, ORG[4]);
    }
  }

  const head = bake(() => flower(82, 62, 1), INK, rgb("6e2408"));

  // 切れ込みの多いマリーゴールドの葉
  function frond(bx, by, ang, len) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let k = 1; k <= 4; k++) {
        const t = k / 5, x = bx + ca * len * t, y = by + sa * len * t + 6 * t * t;
        const l = 17 - k * 1.8;
        for (const side of [-1, 1]) {
          blade(x, y, ang + side * 0.85, l, 4.4, -side * 2, s => pointed(s) * (1 + 0.24 * Math.sin(s * 17)), (s, q, i, j) =>
            tone(GRN, (side < 0 ? 0.66 : 0.46) + s * 0.14 - (Math.abs(q) < 0.16 ? -0.16 : 0.04), i, j));
        }
      }
      blade(bx + ca * len * 0.74, by + sa * len * 0.74 + 3, ang + 0.14, len * 0.36, 5.4, 0, pointed, (s, q, i, j) => tone(GRN, q < 0 ? 0.72 : 0.5, i, j));
      curve([[bx, by], [bx + ca * len * 0.5, by + sa * len * 0.5 + 1], [bx + ca * len * 0.86, by + sa * len * 0.86 + 4]], GRN[5], 2);
    }, LEAFINK);
  }

  const bud = bake(() => {
    for (let k = 0; k < 7; k++) petal(126, 100, -1.57 + (k - 3) * 0.3, 15 - Math.abs(k - 3), 4.6, 0.55 - Math.abs(k - 3) * 0.05, k + 60);
    ell(126, 105, 8, 9, ball(GRN, 0.04));
    for (const a of [-2.1, -1.57, -1.0]) blade(126, 110, a, 16, 3.4, 0, pointed, (s, q, x, y) => tone(GRN, q < 0 ? 0.7 : 0.42, x, y));
  }, INK);

  const lower = bake(() => {
    frond(80, 134, -2.78, 56);
    frond(82, 132, -0.36, 56);
    frond(80, 148, -2.98, 42);
    frond(82, 148, -0.14, 42);
  }, 0);

  function stem(pts, r) {
    part(() => tube(pts, r, r, GRN), LEAFINK);
  }

  function render(f, p) {
    const sway = wave(p) * 3.2, dx = Math.round(sway), bx = Math.round(wave(p, 1, 1.3) * 2.4);
    stem([[84, 140], [106, 128], [122, 116], [126 + bx, 106]], 2.4);
    stamp(bud, bx, 0);
    stem([[81, 153], [79, 126], [80, 102], [82 + dx, 78]], 4.2);
    shear(lower, y => wave(p, 1, 0.8) * Math.max(0, 152 - y) / 18);
    stamp(head, dx, Math.round(Math.abs(wave(p)) * 1.2));
    for (let k = 0; k < 5; k++) {
      const q = (p * 2 + k / 5) % 1;
      const x = 28 + k * 27 + Math.sin(q * TAU + k) * 4, y = 54 + (k % 3) * 22 - q * 20;
      if ((k === 0 || k === 4) && q < 0.9) part(() => ell(x, y, 1.4, 1.4, ORG[8]), ORG[2]);
    }
    spark(36 + dx, 30, 5 * pulse(f, 4, 14), ORG[7], ORG[2]);
    spark(130 + dx, 40, 4.4 * pulse(f, 20, 12), ORG[7], ORG[2]);
    spark(70 + dx, 40, 4 * pulse(f, 34, 12), ORG[9], ORG[3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_orange_marigold_hi;
},
function(){
const nat_white_lily_hi = (() => {
  // 白いユリの花　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("2e2450");
  const LEAFINK = rgb("10281e");
  const WHT = R("7a70a4 988fc0 b6b0d8 d0cce8 e4e2f4 f2f1fb ffffff");
  const THR = R("5c8028 86a830 b4cc4c dce27e f4f4bc fdfde4");
  const GRN = R("0c2c1e 154522 23622a 348232 4ea43a 76c24a a6dc66 d4f296");
  const GOLD = R("5a2606 8e440a c4680e ee9416 ffbc28 ffde58 fff4a8");

  function petal(ang, len, wid, bend, shade) {
    const light = -0.5 * Math.cos(ang) - 0.66 * Math.sin(ang);
    return bake(() => {
      blade(80, 66, ang, len, wid, bend,
        s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s * 0.94 + 0.03, 0.82))), 0.72) * (s < 0.2 ? 0.45 + s * 2.75 : 1),
        (s, q, x, y) => {
          let t = 0.72 + shade + light * 0.12 + (q < 0 ? 0.13 : -0.09) + s * 0.05;
          const aq = Math.abs(q);
          if (aq < 0.07 && s < 0.86) t -= 0.26;
          else if (q > 0.07 && q < 0.2 && s < 0.8) t += 0.16;
          else if (Math.abs(aq - 0.46 - s * 0.08) < 0.05 && s > 0.3 && s < 0.82) t -= 0.13;
          if (aq > 0.86) t += 0.2;
          t += (noise(x * 0.3, y * 0.3) - 0.5) * 0.08;
          if (s < 0.46 - aq * 0.12) {
            const g = s / (0.46 - aq * 0.12);
            if (g < 0.72) {
              if (s > 0.2 && hash(x >> 1, y >> 1) > 0.9 && aq < 0.6) return rgb("c8648c");
              return tone(THR, 0.18 + g * 0.9 + (q < 0 ? 0.12 : 0), x, y);
            }
            if (BAYER[((y & 3) << 2) | (x & 3)] < (1 - g) * 56) return THR[4];
          }
          if (s > 0.93) return tone(THR, 0.66, x, y);
          return tone(WHT, t, x, y);
        });
    }, INK, rgb("5c5086"));
  }

  const backs = [petal(-1.57, 54, 17, 3, -0.08), petal(0.5, 53, 17, 7, -0.16), petal(2.64, 53, 17, -7, -0.04)];
  const fronts = [petal(-2.62, 56, 18.5, -8, 0.03), petal(-0.52, 56, 18.5, 8, -0.03), petal(1.57, 49, 18, 5, -0.02)];

  function longLeaf(bx, by, ang, len, wid, bend, p, ph) {
    {
      blade(bx, by, ang + wave(p, 1, ph) * 0.035, len, wid, bend, pointed, (s, q, x, y) => {
        let t = q < 0 ? 0.64 : 0.43;
        t += s * 0.16;
        if (Math.abs(q) < 0.12) t += 0.2;
        else if (Math.abs(Math.abs(q) - 0.55) < 0.08) t -= 0.13;
        return tone(GRN, t, x, y);
      });
    }
  }

  function stamens(p, dx) {
    const list = [[-2.55, 30], [-2.08, 36], [-1.2, 35], [-0.68, 31], [0.02, 26], [3.1, 26]];
    const tips = list.map(([a, l], i) => [a, l, 80 + dx + Math.cos(a) * l + wave(p, 1, i) * 1.4, 66 + Math.sin(a) * l * 0.86]);
    part(() => {
      for (const [a, l, ex, ey] of tips) curve([[80 + dx, 68], [80 + dx + Math.cos(a) * l * 0.4, 66 + Math.sin(a) * l * 0.55], [ex, ey]], THR[3], 2);
    }, rgb("5c7a34"));
    part(() => { for (const [a, , ex, ey] of tips) ell(ex, ey, 5.2, 2.7, ball(GOLD, 0.12, 0.6), a + 1.3); }, GOLD[0]);
    for (const [, , ex, ey] of tips) px(ex - 2, ey - 1, GOLD[6]);
    const tx = 80 + dx + 11 + wave(p, 1, 0.5) * 1.6, ty = 38;
    part(() => curve([[81 + dx, 70], [84 + dx, 52], [tx, ty]], THR[2], 3), rgb("4a6a2a"));
    part(() => {
      ell(tx - 2.6, ty, 3, 2.6, ball(THR, 0.05));
      ell(tx + 2.6, ty, 3, 2.6, ball(THR, -0.05));
      ell(tx, ty - 2.6, 3.2, 2.8, ball(THR, 0.18));
    }, rgb("4a6a2a"));
  }

  function render(f, p) {
    const sway = wave(p) * 2.8, dx = Math.round(sway);
    part(() => tube([[86, 152], [79, 128], [78, 100], [80 + dx, 74]], 4.4, 3.8, GRN), LEAFINK);
    part(() => { longLeaf(80, 134, -2.62, 58, 9, 12, p, 0); longLeaf(82, 128, -0.5, 60, 9, -12, p, 1.4); }, LEAFINK);
    part(() => { longLeaf(82, 150, -2.98, 50, 8, 8, p, 2.6); longLeaf(84, 150, -0.14, 50, 8, -8, p, 3.8); }, LEAFINK);
    const flutter = k => Math.round(wave(p, 2, k * 2.1) * 0.8);
    backs.forEach((L, i) => stamp(L, dx, flutter(i)));
    fronts.forEach((L, i) => stamp(L, dx, flutter(i + 3)));
    stamens(p, dx);
    gleam(-20 + p * 250, 12, 0.6, (x, y) => y < 110);
    spark(36 + dx, 30, 5.4 * pulse(f, 6, 14), rgb("ffe98a"), rgb("9a7a2a"));
    spark(128 + dx, 34, 4.6 * pulse(f, 20, 12), rgb("d8d0ff"), rgb("6a5ab0"));
    spark(134 + dx, 92, 4 * pulse(f, 34, 12), rgb("ffe98a"), rgb("9a7a2a"));
    spark(30, 90, 3.8 * pulse(f, 42, 12), rgb("d8d0ff"), rgb("6a5ab0"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_white_lily_hi;
},
function(){
const nat_red_camellia_hi = (() => {
  // 赤い椿の花　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("2a0a1c");
  const LEAFINK = rgb("071c18");
  const LEAF = R("06241c 0a3424 10482a 1a5e30 277636 3c9240 62b250 9ad47a d8f4c0");
  const RED = R("4e0520 76081f a20c20 cc1a24 ea302a fa5238 ff7c5a ffac8c ffd8c8");
  const GOLD = R("7a3a08 b06a0e e4a018 ffc82c ffe660 fff8b0");

  function leaf(bx, by, ang, len, wid, bend) {
    return bake(() => {
      blade(bx, by, ang, len, wid, bend, s => pointed(s) * (1 + 0.1 * (((s * 11) % 1) - 0.5)), (s, q, x, y) => {
        const upper = q < 0 ? 1 : -1;
        let t = 0.36 + upper * 0.08 - Math.sin(ang) * 0.06;
        const gl = Math.hypot((s - 0.46) / 0.3, (q + 0.48) / 0.3);
        if (gl < 1) t += (1 - gl) * 0.62;
        const vein = ((s - Math.abs(q) * 0.22) * 6.5) % 1;
        if (Math.abs(q) < 0.07 && s < 0.9) t += 0.3;
        else if (vein >= 0 && vein < 0.14 && Math.abs(q) < 0.72) t += 0.12;
        if (Math.abs(q) > 0.86) t += q < 0 ? 0.16 : -0.14;
        return tone(LEAF, t + (noise(x * 0.3, y * 0.3) - 0.5) * 0.07, x, y);
      });
      curve([[bx, by], [bx + Math.cos(ang) * len * 0.5 - Math.sin(ang) * bend * 0.25, by + Math.sin(ang) * len * 0.5 + Math.cos(ang) * bend * 0.25]], LEAF[6]);
    }, LEAFINK);
  }

  const leaves = [
    leaf(70, 74, -2.55, 62, 23, 8),
    leaf(92, 76, -0.62, 56, 21, -7),
    leaf(72, 94, 2.62, 62, 24, -8),
    leaf(92, 94, 0.5, 62, 24, 8),
    leaf(82, 96, 1.75, 50, 19, 5)
  ];

  function petal(cx, cy, ang, len, wid, base) {
    const light = -0.52 * Math.cos(ang) - 0.68 * Math.sin(ang);
    return bake(() => {
      blade(cx, cy, ang, len, wid, 0,
        s => s < 0.66 ? 0.3 + 0.7 * Math.sin(s / 0.66 * Math.PI / 2) : Math.sqrt(Math.max(0, 1 - Math.pow((s - 0.66) / 0.34, 2.4))),
        (s, q, x, y) => {
          if (s > 0.9 && Math.abs(q) < (s - 0.9) * 1.6) return 0;
          let t = base + s * 0.3 + light * 0.1 + (q < 0 ? 0.05 : -0.05);
          if (s > 0.84) t += (light > 0 ? 0.24 : 0.1);
          if (Math.abs(q) > 0.86) t += light > 0 ? 0.16 : -0.1;
          const rib = Math.abs(Math.sin(q * 7.5 + noise(s * 4, q * 2) * 2));
          if (s > 0.25 && s < 0.82 && rib < 0.2) t -= 0.11;
          if (s < 0.34) t -= (0.34 - s) * 0.8;
          return tone(RED, t + (noise(x * 0.25, y * 0.25) - 0.5) * 0.1, x, y);
        });
    }, INK);
  }

  const backs = [
    petal(82, 80, -1.6, 45, 29, 0.2),
    petal(80, 82, -2.86, 45, 28, 0.27),
    petal(84, 82, -0.32, 45, 28, 0.13)
  ];
  const fronts = [
    petal(78, 86, 2.34, 43, 29, 0.27),
    petal(86, 86, 0.82, 43, 29, 0.17)
  ];
  const lip = petal(82, 94, 1.58, 30, 23, 0.34);

  const heart = bake(() => {
    ell(82, 82, 21, 14, (x, y, u, v) => tone(RED, 0.14 + v * 0.14, x, y));
    // 雄しべの筒
    poly([[72, 84], [70, 72], [94, 72], [92, 84], [86, 88], [78, 88]], (x, y) => {
      const u = (x - 82) / 12;
      let t = 0.66 - u * 0.34;
      if ((x + Math.floor(y / 6)) % 3 === 0) t -= 0.24;
      if (y > 82) t -= 0.2;
      return tone(GOLD, t, x, y);
    });
    ell(82, 72, 13, 5.6, GOLD[1]);
    for (let k = 0; k < 34; k++) {
      const a = k * 2.39996, r = Math.sqrt((k + 0.5) / 34);
      const x = 82 + Math.cos(a) * r * 14, y = 68 + Math.sin(a) * r * 7.6 - (1 - r) * 4;
      line(82 + (x - 82) * 0.6, 74, x, y, GOLD[4]);
      ell(x, y, 2, 1.7, ball(GOLD, 0.2));
    }
  }, rgb("7a2408"));

  const budLayer = bake(() => {
    cap(118, 58, 130, 40, 2.4, 2.4, R("2a1a14 4c3420 74502c 9c7240"));
    ell(132, 31, 11, 13.6, ball(RED, 0.06), 0.45);
    blade(128, 42, -1.45, 26, 7, -5, pointed, (s, q, x, y) => tone(RED, 0.64 - q * 0.2 + s * 0.14, x, y));
    ell(135, 25, 2.2, 3.4, RED[7], 0.6);
    for (const [a, l, w] of [[-2.5, 15, 5], [-1.3, 17, 6], [-0.15, 13, 5]]) blade(128, 43, a, l, w, 0, pointed, (s, q, x, y) => tone(LEAF, q < 0 ? 0.62 : 0.4, x, y));
  }, INK);

  function dew(x, y, r) {
    part(() => {
      ell(x, y, r, r, (i, j, u, v) => u + v > 0.5 ? rgb("e8fbff") : u * u + v * v > 0.55 ? rgb("3f8a9a") : rgb("9ad8e8"));
    }, LEAFINK);
    px(x - r * 0.35, y - r * 0.4, WHITE); px(x - r * 0.35 + 1, y - r * 0.4, WHITE);
  }

  function render(f, p) {
    const dx = Math.round(wave(p) * 2), lx = Math.round(wave(p, 1, Math.PI) * 1.2);
    stamp(leaves[0], lx, Math.round(wave(p, 1, 0.5)));
    stamp(leaves[1], lx, Math.round(wave(p, 1, 2.2)));
    stamp(budLayer, Math.round(wave(p, 1, 1) * 2.4), 0);
    stamp(leaves[2], lx, Math.round(wave(p, 1, 3.4)));
    stamp(leaves[3], lx, Math.round(wave(p, 1, 4.6)));
    stamp(leaves[4], lx, 0);
    const fl = k => Math.round(wave(p, 2, k * 1.7) * 0.8);
    backs.forEach((L, i) => stamp(L, dx, fl(i)));
    stamp(heart, dx, 0);
    fronts.forEach((L, i) => stamp(L, dx, fl(i + 3)));
    stamp(lip, dx, fl(5));
    // 朝露
    dew(33, 46, 4);
    dew(128, 120, 4.4);
    dew(42, 122, 3.6);
    spark(31, 44, 6 * pulse(f, 2, 14), rgb("bff4ff"), rgb("2a6a80"));
    spark(126, 118, 6 * pulse(f, 18, 14), rgb("bff4ff"), rgb("2a6a80"));
    spark(40, 120, 5 * pulse(f, 34, 12), rgb("bff4ff"), rgb("2a6a80"));
    spark(110 + dx, 54, 4 * pulse(f, 26, 10), RED[7], RED[2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_red_camellia_hi;
}
]);
