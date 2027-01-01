window.pixelBatch("9601-hi",[
function(){
const cloth_red_sweater_hi = (() => {
  // 赤いセーター　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  function spline(p, closed = true, k = 8) {
    const out = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function mirror(p) { return p.map(q => [164 - q[0], q[1]]); }
  const mask = new Uint8Array(N * N);
  function mPoly(p, v = 1) {
    let a = N, b = 0;
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    for (let y = Math.max(2, Math.floor(a)); y <= Math.min(N - 3, Math.ceil(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], w = p[j];
        if ((u[1] > s) !== (w[1] > s)) xs.push(u[0] + (s - u[1]) * (w[0] - u[0]) / (w[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.ceil(xs[i])); x <= Math.min(N - 3, Math.floor(xs[i + 1])); x++) mask[y * N + x] = v;
      }
    }
  }
  function mEll(cx, cy, rx, ry, v = 1) {
    for (let y = Math.max(2, Math.ceil(cy - ry)); y <= Math.min(N - 3, cy + ry); y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.max(2, Math.ceil(cx - s)); x <= Math.min(N - 3, cx + s); x++) mask[y * N + x] = v;
    }
  }
  // 形(mask)の縁からの距離で丸みを作り、左上光源の陰影を付けて塗る
  const dist = new Float32Array(N * N), high = new Float32Array(N * N), lit = new Float32Array(N * N);
  function part(shape, paint, o = {}) {
    mask.fill(0); shape();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (mask[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const L = { d: o.out ? o.out.d : new Uint32Array(N * N), x0, y0, x1, y1, ol: o.ol ? rgb(o.ol) : 0, oh: o.oh ? rgb(o.oh) : o.ol ? rgb(o.ol) : 0 };
    if (o.out) L.d.fill(0);
    const R = o.r || 7;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      dist[i] = mask[i] ? Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * N + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (!mask[i]) { high[i] = 0; continue; }
      const q = 1 - Math.min(dist[i], R) / R;
      high[i] = R * (o.bulge || 0.55) * Math.sqrt(1 - q * q) + (o.fold ? o.fold(x, y) : 0);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, g = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - N] - high[i + N]) / 2;
      const dot = (-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1);
      const v = 0.14 + 0.76 * clamp(dot) + g * (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55);
      lit[i] = v;
      L.d[i] = paint(x, y, v, dist[i]);
    }
    return L;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  // 既に塗られた画素の上にだけ線を混ぜる（縫い目・しわ・ハイライト）
  function ink(p, color, a = 1, w = 1, dash = 0) {
    const c = rgb(color);
    let run = 0, last = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const u = p[i], v = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(u[0] + (v[0] - u[0]) * s / n), y = Math.round(u[1] + (v[1] - u[1]) * s / n);
        if (y * N + x === last) continue;
        last = y * N + x;
        if (dash && run++ % (dash * 2) >= dash) continue;
        for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) {
          const j = (y + q) * N + x + r;
          if (x + r > 0 && x + r < N - 1 && y + q > 0 && y + q < N - 1 && T[j]) T[j] = mix(T[j], c, a);
        }
      }
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const RED = ramp("3c0614 66101e 8c1826 b4222c d63634 ec5442 ff8064 ffae8a");
  const OL = "#2a030f", OH = "#54091a";
  let C;

  // 表編みの小さなV目
  function stitch(x, y) {
    const k = (x + 500) % 5, m = k <= 2 ? k : 4 - k, p = (y - m + 500) % 4;
    return k === 4 ? -0.1 : p === 0 ? 0.075 : p === 3 ? -0.085 : 0;
  }
  function ribbing(x) { return [0.09, 0.14, 0.02, -0.19, -0.04][(x + 500) % 5]; }

  function sleeve(d) {
    const X = p => d < 0 ? p : mirror(p);
    const arm = part(() => mPoly(spline(X([[60, 39], [47, 45], [37, 60], [28, 86], [21, 113], [31, 120], [43, 117], [48, 100], [55, 80], [61, 66], [64, 50]]))),
      (x, y, v) => tone(RED, v - 0.02 + stitch(Math.round(x * 0.9 - d * y * 0.38), Math.round(y * 0.9 + d * x * 0.38)) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.07, x, y),
      { r: 11, bulge: 0.75, ol: OL, oh: OH });
    T = arm.d;
    // 肘の内側にたまるしわ
    for (const [pts, a] of [[[[55, 74], [46, 79], [39, 78]], 0.6], [[[52, 82], [44, 87], [34, 86]], 0.5], [[[46, 96], [38, 99], [30, 96]], 0.42]]) {
      ink(X(pts), "#4a0512", a, 2);
      ink(X(pts.map(q => [q[0] - 1, q[1] - 2])), "#ff7a5c", 0.42);
    }
    // 袖付けの伏せ目
    ink(X(spline([[64, 41], [60, 52], [61, 66]], false)), "#520716", 0.75);
    ink(X(spline([[62, 41], [58, 52], [59, 66]], false)), "#ff8a68", 0.5, 1, 2);
    T = main;
    const cuffShape = X([[20, 112], [44, 118], [41, 133], [37, 136], [20, 131], [18, 127]]);
    const cuff = part(() => mPoly(cuffShape), (x, y, v) => tone(RED, v + ribbing(Math.round((d < 0 ? x : 164 - x) - (y - 110) * 0.22)) - (y < 116 + ((d < 0 ? x : 164 - x) - 20) * 0.25 ? 0.14 : 0), x, y), { r: 5, ol: OL, oh: OH });
    return [arm, cuff];
  }

  // 交差する縄編み
  function cable(cx, amp, per, w, y0, y1) {
    const strand = (y, s) => {
      const c = cx + s * amp * Math.sin((y - y0) / per * Math.PI * 2);
      for (let x = Math.round(c) - w - 1; x <= Math.round(c) + w + 1; x++) {
        const i = y * N + x, u = (x - Math.round(c)) / w;
        if (!T[i]) continue;
        if (Math.abs(u) > 1) { T[i] = mix(T[i], rgb(OL), 0.55); continue; }
        const twist = (x * s * 2 + y * 2 + 600) % 7;
        const v = lit[i] + 0.17 * (1 - u * u) - 0.2 * u - 0.06 + (twist === 0 ? -0.14 : twist === 3 ? 0.08 : 0);
        T[i] = tone(RED, v, x, y);
      }
    };
    for (let y = y0; y <= y1; y++) {
      const top = Math.cos((y - y0) / per * Math.PI * 2) > 0 ? 1 : -1;
      strand(y, -top);
      strand(y, top);
    }
  }

  function build() {
    const L = [sleeve(-1), sleeve(1)];
    const body = part(() => mPoly([[66, 33], [55, 39], [49, 47], [54, 66], [55, 92], [52, 122], [82, 125], [112, 122], [109, 92], [110, 66], [115, 47], [109, 39], [98, 33], [82, 40]]),
      (x, y, v) => tone(RED, v + stitch(x, y) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.07 - (x > 101 ? 0.07 : 0), x, y),
      { r: 12, bulge: 0.6, ol: OL, oh: OH, fold: (x, y) => y > 92 ? Math.sin(x * 0.2 + y * 0.09) * (y - 92) / 24 : 0 });
    T = body.d;
    for (let y = 46; y <= 123; y++) for (const x of [69, 70, 94, 95]) if (T[y * N + x]) T[y * N + x] = mix(T[y * N + x], rgb("#3c0512"), x % 2 ? 0.5 : 0.3);
    cable(82, 5, 26, 5, 45, 123);
    cable(63, 2, 14, 2, 52, 122);
    cable(101, 2, 14, 2, 52, 122);
    T = main;
    const hem = part(() => mPoly([[51, 119], [82, 122], [113, 119], [115, 136], [112, 139], [82, 141], [52, 139], [49, 136]]),
      (x, y, v) => tone(RED, v + ribbing(x + 2) - (y < 123 ? 0.15 : 0) - (y > 137 ? 0.1 : 0), x, y), { r: 6, ol: OL, oh: OH });
    const back = part(() => mEll(82, 33, 16, 8), (x, y, v) => tone(RED, 0.04 + (y - 25) * 0.014 + ((x % 4 === 0) ? -0.05 : 0), x, y), { r: 3, ol: OL });
    const collar = part(() => { mEll(82, 34, 20, 12); mEll(82, 30.5, 13, 6.5, 0); },
      (x, y, v) => {
        const a = Math.atan2((y - 31) * 1.8, x - 82);
        return tone(RED, v + 0.04 + (Math.floor(a * 9 + 40) % 2 ? 0.11 : -0.11), x, y);
      }, { r: 4, bulge: 0.8, ol: OL, oh: OH });
    T = back.d;
    for (let y = 29; y <= 35; y++) for (let x = 77; x <= 87; x++) if (T[y * N + x]) T[y * N + x] = rgb(y === 29 ? "#fff6e0" : x > 84 ? "#d9bd92" : "#f3dfb8");
    ink([[79, 32], [84, 32]], "#a5453c");
    T = main;
    // 動きが同じ部品はまとめて1枚にする
    const arms = L.map(([arm, cuff], i) => sheet("arm" + i, () => { blit(arm); blit(cuff); }));
    const torso = sheet("torso", () => { blit(body); blit(hem); });
    const neck = sheet("neck", () => { blit(back); blit(collar); });
    return { arms, torso, neck };
  }

  function scene(f, a) {
    C = C || build();
    const bob = Math.round(Math.sin(a * 2) * 1.2);
    [-1, 1].forEach((d, i) => {
      const wx = y => d * 4.2 * Math.sin(a * 2 + 0.9 - y * 0.035) * clamp((y - 48) / 75) ** 1.4;
      blit(C.arms[i], 0, bob, { wx });
    });
    blit(C.torso, 0, bob, { wx: y => 3.4 * Math.sin(a * 2 - y * 0.04) * clamp((y - 66) / 74) ** 1.3 });
    blit(C.neck, 0, bob);
    twinkle(f, 6, 27, 36, 6);
    twinkle(f, 30, 137, 28, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_red_sweater_hi;
},
function(){
const cloth_white_shirt_hi = (() => {
  // 白いワイシャツ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  function spline(p, closed = true, k = 8) {
    const out = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function mirror(p) { return p.map(q => [164 - q[0], q[1]]); }
  const mask = new Uint8Array(N * N);
  function mPoly(p, v = 1) {
    let a = N, b = 0;
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    for (let y = Math.max(2, Math.floor(a)); y <= Math.min(N - 3, Math.ceil(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], w = p[j];
        if ((u[1] > s) !== (w[1] > s)) xs.push(u[0] + (s - u[1]) * (w[0] - u[0]) / (w[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.ceil(xs[i])); x <= Math.min(N - 3, Math.floor(xs[i + 1])); x++) mask[y * N + x] = v;
      }
    }
  }
  // 形(mask)の縁からの距離で丸みを作り、左上光源の陰影を付けて塗る
  const dist = new Float32Array(N * N), high = new Float32Array(N * N), lit = new Float32Array(N * N);
  function part(shape, paint, o = {}) {
    mask.fill(0); shape();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (mask[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const L = { d: o.out ? o.out.d : new Uint32Array(N * N), x0, y0, x1, y1, ol: o.ol ? rgb(o.ol) : 0, oh: o.oh ? rgb(o.oh) : o.ol ? rgb(o.ol) : 0 };
    if (o.out) L.d.fill(0);
    const R = o.r || 7;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      dist[i] = mask[i] ? Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * N + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (!mask[i]) { high[i] = 0; continue; }
      const q = 1 - Math.min(dist[i], R) / R;
      high[i] = R * (o.bulge || 0.55) * Math.sqrt(1 - q * q) + (o.fold ? o.fold(x, y) : 0);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, g = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - N] - high[i + N]) / 2;
      const dot = (-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1);
      const v = 0.14 + 0.76 * clamp(dot) + g * (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55);
      lit[i] = v;
      L.d[i] = paint(x, y, v, dist[i]);
    }
    return L;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  // 既に塗られた画素の上にだけ線を混ぜる（縫い目・しわ・ハイライト）
  function ink(p, color, a = 1, w = 1, dash = 0) {
    const c = rgb(color);
    let run = 0, last = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const u = p[i], v = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(u[0] + (v[0] - u[0]) * s / n), y = Math.round(u[1] + (v[1] - u[1]) * s / n);
        if (y * N + x === last) continue;
        last = y * N + x;
        if (dash && run++ % (dash * 2) >= dash) continue;
        for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) {
          const j = (y + q) * N + x + r;
          if (x + r > 0 && x + r < N - 1 && y + q > 0 && y + q < N - 1 && T[j]) T[j] = mix(T[j], c, a);
        }
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const WHITE = ramp("6c729a 8c94b6 aab4d2 c6cee6 dde3f4 edf1fc fafbff ffffff");
  const BLUE = ramp("0a1238 122060 1a3490 2650ba 3870da 609af0 a0c6ff");
  const OL = "#2c2f52", OH = "#585e8a";
  let C;

  function cotton(x, y) { return (x % 2 && y % 2 ? 0.025 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.06; }
  function white(o) { return (x, y, v) => tone(WHITE, v + (o || 0) + cotton(x, y), x, y); }
  // しわは影の線と、その隣の光の線の2本で表す
  function crease(p, a = 0.7) {
    ink(p, "#7f89b4", a, 1);
    ink(p.map(q => [q[0], q[1] + 1]), "#aeb8da", a * 0.8);
    ink(p.map(q => [q[0] - 1, q[1] - 1]), "#ffffff", a);
  }
  function button(x, y) {
    disc(x, y, 2.6, 2.6, rgb("#6b7199"));
    disc(x, y, 1.6, 1.6, rgb("#f4f6ff"));
    px(x - 1, y, rgb("#8d94bb")); px(x + 1, y, rgb("#8d94bb"));
  }

  function build() {
    const arms = [-1, 1].map(d => {
      const X = p => d < 0 ? p : mirror(p);
      const arm = part(() => mPoly(spline(X([[63, 29], [50, 33], [40, 48], [33, 76], [24, 116], [34, 122], [45, 120], [50, 94], [57, 70], [65, 50], [68, 38]]))),
        white(d < 0 ? 0.01 : -0.05), { r: 10, bulge: 0.6, ol: OL, oh: OH, fold: (x, y) => Math.sin((y + x * d * 0.6) * 0.21) * clamp((y - 52) / 40) * 1.1 });
      T = arm.d;
      crease(X([[55, 68], [47, 76], [38, 77]]));
      crease(X([[50, 85], [42, 90], [33, 88]]), 0.55);
      crease(X([[47, 102], [39, 108], [29, 105]]), 0.6);
      crease(X([[62, 36], [57, 52], [61, 62]]), 0.6);
      ink(X([[40, 58], [31, 96], [28, 116]]), "#9aa4ca", 0.6, 1, 3);
      T = main;
      const cuff = part(() => mPoly(X([[23, 115], [46, 121], [42, 136], [40, 138], [20, 132], [19, 130]])), white(0.06), { r: 5, ol: OL, oh: OH });
      T = cuff.d;
      ink(X([[22, 119], [44, 125]]), "#8c96c0", 0.75);
      ink(X([[21, 130], [40, 135]]), "#8c96c0", 0.6, 1, 2);
      button(d < 0 ? 37 : 127, 130);
      T = main;
      return sheet("arm" + d, () => { blit(arm); blit(cuff); });
    });

    const body = part(() => mPoly([[67, 24], [54, 31], [50, 39], [57, 60], [57, 100], [53, 133], [60, 138], [70, 139], [82, 136], [94, 139], [104, 138], [111, 133], [107, 100], [107, 60], [114, 39], [110, 31], [97, 24], [82, 34]]),
      white(0), { r: 11, ol: OL, oh: OH, fold: (x, y) => y > 70 ? Math.sin(x * 0.17 - y * 0.05) * 0.8 : 0 });
    T = body.d;
    crease([[60, 62], [66, 70], [69, 80]]);
    crease([[105, 72], [99, 82], [97, 94]]);
    crease([[58, 108], [67, 112], [72, 121]], 0.55);
    crease([[106, 110], [96, 116], [91, 128]], 0.55);
    ink([[65, 26], [59, 44], [57, 58]], "#8a93bd", 0.85);
    ink([[99, 26], [105, 44], [107, 58]], "#7a83ae", 0.85);
    ink([[77, 46], [77, 136]], "#8c96c0", 0.8);
    ink([[78, 46], [78, 136]], "#ffffff", 0.7);
    ink([[87, 46], [87, 136]], "#8c96c0", 0.8);
    button(82, 127); button(82, 134);
    T = main;
    const pocket = part(() => mPoly([[91, 60], [106, 60], [106, 77], [98.5, 82], [91, 77]]), white(0.02), { r: 3, ol: "#7c85b0" });
    T = pocket.d;
    ink([[92, 63], [105, 63]], "#8c96c0", 0.9);
    ink([[93, 66], [93, 76], [98, 79], [104, 76], [104, 66]], "#9aa4ca", 0.8, 1, 2);
    T = main;
    const torso = sheet("torso", () => { blit(body); blit(pocket); });

    const inner = part(() => mPoly([[68, 26], [72, 18], [92, 18], [96, 26], [82, 40]]),
      (x, y, v) => tone(WHITE, 0.2 + (y - 18) * 0.012, x, y), { r: 3, ol: OL });
    T = inner.d;
    ink([[73, 22], [91, 22]], "#c8d0ea", 0.9);
    ink([[79, 19], [85, 19]], "#3870da", 1, 2);
    T = main;
    const knot = part(() => mPoly([[75, 33], [89, 33], [87, 45], [77, 45]]),
      (x, y, v) => tone(BLUE, v + ((x + y) % 7 < 2 ? 0.18 : 0), x, y), { r: 5, bulge: 0.8, ol: "#060a22" });
    const collars = [-1, 1].map(d => {
      const X = p => d < 0 ? p : mirror(p);
      const flap = part(() => mPoly(X([[69, 16], [76, 24], [81, 35], [72, 49], [66, 42], [58, 30], [63, 22]])), white(d < 0 ? 0.08 : 0), { r: 4, ol: OL, oh: OH });
      T = flap.d;
      ink(X([[61, 30], [72, 45], [78, 35]]), "#8c96c0", 0.7, 1, 2);
      ink(X([[70, 19], [79, 34]]), "#ffffff", 0.8);
      T = main;
      return flap;
    });
    const neck = sheet("neck", () => { blit(inner); blit(knot); collars.forEach(p => blit(p)); });

    const blade = part(() => mPoly([[78, 45], [86, 45], [89, 62], [93, 106], [82, 119], [71, 106], [75, 62]]),
      (x, y, v) => {
        const s = (x + y) % 15;
        const stripe = s < 3 ? 0.27 : s === 4 ? 0.14 : 0;
        return tone(BLUE, v - 0.04 + stripe + ((x - y + 300) % 3 === 0 ? -0.05 : 0), x, y);
      }, { r: 6, bulge: 0.7, ol: "#060a22" });
    T = blade.d;
    ink([[82, 49], [81, 62], [80, 96]], "#8cbcff", 0.55);
    ink([[80, 46], [84, 46]], "#060a22", 0.7);
    T = main;
    const clip = part(() => mPoly([[73, 72], [92, 72], [92, 76], [73, 76]]),
      (x, y) => rgb(y < 74 ? (x % 9 < 3 ? "#fff6c0" : "#ffd45a") : "#c08a1c"), { r: 2, ol: "#5a3a08" });
    const tie = sheet("tie", () => { blit(blade); blit(clip, 0, 0, { shadow: false }); });
    return { arms, torso, neck, tie };
  }

  function scene(f, a) {
    C = C || build();
    const bob = Math.round(Math.sin(a * 2) * 1.1);
    [-1, 1].forEach((d, i) => {
      blit(C.arms[i], 0, bob, { wx: y => d * 2.6 * Math.sin(a * 2 + 1 - y * 0.03) * clamp((y - 50) / 80) ** 1.3 });
    });
    blit(C.torso, 0, bob);
    blit(C.tie, 0, bob, { wx: y => (4.2 * Math.sin(a * 2 - y * 0.05) + 2.4 * Math.sin(a * 4 - y * 0.09)) * clamp((y - 52) / 66) ** 1.5 });
    blit(C.neck, 0, bob);
    twinkle(f, 10, 90, 73 + bob, 5);
    twinkle(f, 26, 34, 34, 6);
    twinkle(f, 40, 130, 24, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_white_shirt_hi;
},
function(){
const cloth_yellow_raincoat_hi = (() => {
  // 黄色いレインコート　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  function spline(p, closed = true, k = 8) {
    const out = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function mirror(p) { return p.map(q => [164 - q[0], q[1]]); }
  const mask = new Uint8Array(N * N);
  function mPoly(p, v = 1) {
    let a = N, b = 0;
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    for (let y = Math.max(2, Math.floor(a)); y <= Math.min(N - 3, Math.ceil(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], w = p[j];
        if ((u[1] > s) !== (w[1] > s)) xs.push(u[0] + (s - u[1]) * (w[0] - u[0]) / (w[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.ceil(xs[i])); x <= Math.min(N - 3, Math.floor(xs[i + 1])); x++) mask[y * N + x] = v;
      }
    }
  }
  function mEll(cx, cy, rx, ry, v = 1) {
    for (let y = Math.max(2, Math.ceil(cy - ry)); y <= Math.min(N - 3, cy + ry); y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.max(2, Math.ceil(cx - s)); x <= Math.min(N - 3, cx + s); x++) mask[y * N + x] = v;
    }
  }
  // 形(mask)の縁からの距離で丸みを作り、左上光源の陰影を付けて塗る
  const dist = new Float32Array(N * N), high = new Float32Array(N * N), lit = new Float32Array(N * N);
  function part(shape, paint, o = {}) {
    mask.fill(0); shape();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (mask[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const L = { d: o.out ? o.out.d : new Uint32Array(N * N), x0, y0, x1, y1, ol: o.ol ? rgb(o.ol) : 0, oh: o.oh ? rgb(o.oh) : o.ol ? rgb(o.ol) : 0 };
    if (o.out) L.d.fill(0);
    const R = o.r || 7;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      dist[i] = mask[i] ? Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * N + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (!mask[i]) { high[i] = 0; continue; }
      const q = 1 - Math.min(dist[i], R) / R;
      high[i] = R * (o.bulge || 0.55) * Math.sqrt(1 - q * q) + (o.fold ? o.fold(x, y) : 0);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, g = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - N] - high[i + N]) / 2;
      const dot = (-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1);
      const v = 0.14 + 0.76 * clamp(dot) + g * (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55);
      lit[i] = v;
      L.d[i] = paint(x, y, v, dist[i]);
    }
    return L;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  // 既に塗られた画素の上にだけ線を混ぜる（縫い目・しわ・ハイライト）
  function ink(p, color, a = 1, w = 1, dash = 0) {
    const c = rgb(color);
    let run = 0, last = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const u = p[i], v = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(u[0] + (v[0] - u[0]) * s / n), y = Math.round(u[1] + (v[1] - u[1]) * s / n);
        if (y * N + x === last) continue;
        last = y * N + x;
        if (dash && run++ % (dash * 2) >= dash) continue;
        for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) {
          const j = (y + q) * N + x + r;
          if (x + r > 0 && x + r < N - 1 && y + q > 0 && y + q < N - 1 && T[j]) T[j] = mix(T[j], c, a);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) {
      const x = Math.round(x0 + (x1 - x0) * s / n), y = Math.round(y0 + (y1 - y0) * s / n);
      for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) px(x + r, y + q, c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const YEL = ramp("6e3604 9c5a04 c88206 eca80e ffc61c ffdd40 ffee80 fffbcc");
  const BTN = ramp("081440 122668 1e40a0 3264d0 62a0f4 c0e0ff");
  const OL = "#40200a", OH = "#72460a";
  let C;

  // ゴム引き生地：なめらかな面に強い照り返し
  function vinyl(o) {
    return (x, y, v) => tone(YEL, v + (o || 0) + (v > 0.82 ? 0.12 : 0) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08, x, y);
  }
  function gloss(p, w = 2) {
    ink(p, "#fffdf0", 0.85, w);
    ink(p.map(q => [q[0] + w, q[1]]), "#fff08a", 0.6);
  }
  function button(x, y) {
    const b = part(() => mEll(x, y, 4.6, 4.6), (i, j, v) => tone(BTN, v + 0.04, i, j), { r: 4, bulge: 0.9, ol: "#3c1c04", out: sheetBuf });
    blit(b);
    px(x - 2, y - 2, rgb("#ffffff")); px(x - 1, y - 2, rgb("#d4ecff"));
    px(x, y, rgb("#081440")); px(x + 1, y + 1, rgb("#081440"));
  }
  const sheetBuf = { d: new Uint32Array(N * N) };

  function build() {
    const arms = [-1, 1].map(d => {
      const X = p => d < 0 ? p : mirror(p);
      const arm = part(() => mPoly(spline(X([[62, 54], [50, 58], [39, 72], [28, 94], [23, 108], [31, 116], [43, 117], [50, 101], [59, 84], [66, 66]]))),
        vinyl(d < 0 ? 0 : -0.07), { r: 11, bulge: 0.7, ol: OL, oh: OH, fold: (x, y) => Math.sin((y - x * d * 0.5) * 0.24) * clamp((y - 68) / 30) });
      T = arm.d;
      ink(X([[57, 76], [48, 80], [41, 79]]), "#9c5a04", 0.75);
      ink(X([[53, 85], [46, 91], [34, 89]]), "#9c5a04", 0.6);
      gloss(X(spline([[52, 64], [42, 75], [33, 94]], false)), d < 0 ? 2 : 1);
      ink(X([[27, 103], [47, 110]]), "#8a4a04", 0.9);
      ink(X([[28, 101], [48, 108]]), "#fff4a0", 0.7);
      T = main;
      const strap = part(() => mPoly(X([[31, 105], [43, 109], [42, 114], [30, 110]])), vinyl(0.04), { r: 2, ol: "#7a4404" });
      T = strap.d;
      disc(d < 0 ? 39 : 125, 110, 1.4, 1.4, rgb("#1e40a0"));
      T = main;
      return sheet("arm" + d, () => { blit(arm); blit(strap); });
    });

    const coat = part(() => mPoly([[62, 50], [102, 50], [111, 68], [110, 94], [117, 116], [125, 136], [119, 140], [104, 142], [94, 139], [82, 142], [70, 139], [60, 142], [45, 140], [39, 136], [47, 116], [54, 94], [53, 68]]),
      vinyl(0), { r: 13, bulge: 0.6, ol: OL, oh: OH, fold: (x, y) => y > 92 ? Math.sin((x - 82) / (10 + (y - 92) * 0.14) * 3.1) * (y - 92) / 13 : 0 });
    T = coat.d;
    ink([[75, 66], [74, 141]], "#9c5a04", 0.9);
    ink([[76, 66], [75, 141]], "#fff08a", 0.8);
    ink([[89, 66], [90, 141]], "#9c5a04", 0.9);
    ink([[90, 66], [91, 141]], "#ffe456", 0.5);
    ink([[41, 133], [60, 138], [70, 135], [82, 138], [94, 135], [104, 138], [123, 133]], "#a86404", 0.75, 1, 2);
    gloss(spline([[59, 72], [59, 92], [52, 116], [47, 130]], false), 2);
    ink(spline([[66, 112], [62, 128], [60, 137]], false), "#fff6a8", 0.6, 2);
    T = main;
    const pockets = [-1, 1].map(d => {
      const X = p => d < 0 ? p : mirror(p);
      const bag = part(() => mPoly(X([[54, 104], [72, 104], [71, 124], [67, 127], [53, 125]])), vinyl(d < 0 ? 0.01 : -0.08), { r: 4, ol: "#8a4c04" });
      const flap = part(() => mPoly(X([[52, 100], [73, 100], [73, 107], [63, 112], [52, 107]])), vinyl(d < 0 ? 0.08 : -0.01), { r: 3, ol: "#7a3e02" });
      T = flap.d;
      ink(X([[54, 102], [71, 102]]), "#a86404", 0.8, 1, 1);
      disc(d < 0 ? 63 : 101, 107, 2, 2, rgb("#1e40a0"));
      px(d < 0 ? 62 : 100, 106, rgb("#c0e0ff"));
      T = main;
      return [bag, flap];
    });
    const flaps = [-1, 1].map(d => {
      const X = p => d < 0 ? p : mirror(p);
      const c = part(() => mPoly(X([[62, 50], [72, 54], [83, 64], [76, 76], [70, 70], [58, 62]])), vinyl(d < 0 ? 0.06 : -0.02), { r: 4, ol: OL, oh: OH });
      T = c.d;
      ink(X([[61, 61], [75, 72], [80, 65]]), "#a86404", 0.75, 1, 2);
      T = main;
      return c;
    });
    const body = sheet("body", () => {
      blit(coat);
      pockets.forEach(p => p.forEach(q => blit(q)));
      flaps.forEach(p => blit(p));
      button(82, 80); button(82, 99); button(82, 118);
    });

    const hood = part(() => mPoly(spline([[60, 58], [53, 42], [56, 24], [68, 14], [82, 11], [96, 14], [108, 24], [111, 42], [104, 58], [82, 65]])),
      vinyl(0), { r: 14, bulge: 0.75, ol: OL, oh: OH });
    T = hood.d;
    ink(spline([[82, 12], [84, 19], [82, 24]], false), "#9c5a04", 0.8);
    gloss(spline([[60, 40], [62, 27], [72, 18]], false), 2);
    ink([[101, 22], [105, 27]], "#fff6b0", 0.9, 2);
    T = main;
    const rim = part(() => mEll(82, 41, 21, 21), vinyl(0.08), { r: 4, bulge: 0.8, ol: "#7a4404" });
    const hole = part(() => mEll(82, 43, 16.5, 17), (x, y) => {
      const d = clamp((y - 29) / 32), e = Math.hypot((x - 82) / 16.5, (y - 43) / 17);
      return tone(YEL, 0.01 + d * 0.34 - e * e * 0.1 + ((x + y) % 4 === 0 ? 0.04 : 0), x, y);
    }, { r: 3, ol: "#5a2c02" });
    T = hole.d;
    ink(spline([[70, 36], [76, 29], [88, 29], [94, 36]], false), "#2e1402", 0.6, 2);
    ink([[82, 45], [82, 60]], "#2e1402", 0.5);
    T = main;
    const head = sheet("head", () => {
      blit(hood); blit(rim); blit(hole);
      for (const d of [-1, 1]) {
        line(82 + d * 9 - 1, 61, 82 + d * 10 - 1, 74, rgb("#7a4404"), 4);
        line(82 + d * 9, 60, 82 + d * 10, 74, rgb("#f4f6ff"), 2);
        disc(82 + d * 10 + 0.5, 77, 2.6, 3, rgb("#1e40a0"));
        px(82 + d * 10, 75, rgb("#c0e0ff"));
      }
    });
    return { arms, body, head };
  }

  function drop(x, y) {
    const E = rgb("#14468c"), A = rgb("#3c8cf0"), B = rgb("#8cccff"), W = rgb("#ffffff");
    const half = [0, 0, 1, 1, 2, 3, 3, 3, 2];
    for (let j = 0; j < half.length; j++) {
      const h = half[j];
      px(x - h - 1, y + j, E); px(x + h + 1, y + j, E);
      for (let i = -h; i <= h; i++) px(x + i, y + j, i < 0 && j > 3 ? B : A);
    }
    px(x, y - 1, E); px(x - 1, y + 9, E); px(x, y + 9, E); px(x + 1, y + 9, E);
    px(x - 1, y + 5, W); px(x - 1, y + 6, W);
  }

  // 当たって弾けるしずく
  function splash(x, y, k) {
    const E = rgb("#1c58a8"), B = rgb("#9cd4ff");
    for (const [a, b] of [[-1.5, -1], [-0.6, -1.7], [0.6, -1.7], [1.5, -1]]) {
      const X = x + a * (k + 1) * 1.5, Y = y + b * (k + 1) * 1.4 + k * k * 0.6;
      disc(X, Y, k < 3 ? 2.4 : 1.6, k < 3 ? 2.4 : 1.6, E);
      disc(X, Y, k < 3 ? 1.4 : 0.6, k < 3 ? 1.4 : 0.6, B);
    }
  }

  function scene(f, a) {
    C = C || build();
    [-1, 1].forEach((d, i) => {
      blit(C.arms[i], 0, 0, { wx: y => d * 2.2 * Math.sin(a * 2 + 0.6 - y * 0.04) * clamp((y - 60) / 55) });
    });
    blit(C.body, 0, 0, { wx: y => 4 * Math.sin(a * 2 - y * 0.06) * clamp((y - 74) / 66) ** 1.4 });
    blit(C.head);
    for (const [x, y, end, off] of [[32, 32, 70, 0], [44, 20, 48, 13], [132, 34, 74, 7], [122, 17, 44, 19], [29, 54, 86, 16]]) {
      const t = (f + off) % 24;
      if (t < 15) drop(x, Math.round(y + (end - y - 8) * t / 14));
      else if (t < 20) splash(x, end, t - 15);
    }
    const t = (f + 4) % 24;
    if (t >= 14 && t < 19) splash(66, 17, t - 14);
    twinkle(f, 14, 66, 22, 6);
    twinkle(f, 34, 54, 90, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_yellow_raincoat_hi;
},
function(){
const cloth_winter_coat_navy_hi = (() => {
  // 紺のダッフルコート　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  function spline(p, closed = true, k = 8) {
    const out = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function mirror(p) { return p.map(q => [164 - q[0], q[1]]); }
  const mask = new Uint8Array(N * N);
  function mPoly(p, v = 1) {
    let a = N, b = 0;
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    for (let y = Math.max(2, Math.floor(a)); y <= Math.min(N - 3, Math.ceil(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], w = p[j];
        if ((u[1] > s) !== (w[1] > s)) xs.push(u[0] + (s - u[1]) * (w[0] - u[0]) / (w[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.ceil(xs[i])); x <= Math.min(N - 3, Math.floor(xs[i + 1])); x++) mask[y * N + x] = v;
      }
    }
  }
  function mEll(cx, cy, rx, ry, v = 1) {
    for (let y = Math.max(2, Math.ceil(cy - ry)); y <= Math.min(N - 3, cy + ry); y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.max(2, Math.ceil(cx - s)); x <= Math.min(N - 3, cx + s); x++) mask[y * N + x] = v;
    }
  }
  // 形(mask)の縁からの距離で丸みを作り、左上光源の陰影を付けて塗る
  const dist = new Float32Array(N * N), high = new Float32Array(N * N), lit = new Float32Array(N * N);
  function part(shape, paint, o = {}) {
    mask.fill(0); shape();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (mask[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const L = { d: o.out ? o.out.d : new Uint32Array(N * N), x0, y0, x1, y1, ol: o.ol ? rgb(o.ol) : 0, oh: o.oh ? rgb(o.oh) : o.ol ? rgb(o.ol) : 0 };
    if (o.out) L.d.fill(0);
    const R = o.r || 7;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      dist[i] = mask[i] ? Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * N + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (!mask[i]) { high[i] = 0; continue; }
      const q = 1 - Math.min(dist[i], R) / R;
      high[i] = R * (o.bulge || 0.55) * Math.sqrt(1 - q * q) + (o.fold ? o.fold(x, y) : 0);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, g = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - N] - high[i + N]) / 2;
      const dot = (-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1);
      const v = 0.14 + 0.76 * clamp(dot) + g * (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55);
      lit[i] = v;
      L.d[i] = paint(x, y, v, dist[i]);
    }
    return L;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  // 既に塗られた画素の上にだけ線を混ぜる（縫い目・しわ・ハイライト）
  function ink(p, color, a = 1, w = 1, dash = 0) {
    const c = rgb(color);
    let run = 0, last = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const u = p[i], v = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(u[0] + (v[0] - u[0]) * s / n), y = Math.round(u[1] + (v[1] - u[1]) * s / n);
        if (y * N + x === last) continue;
        last = y * N + x;
        if (dash && run++ % (dash * 2) >= dash) continue;
        for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) {
          const j = (y + q) * N + x + r;
          if (x + r > 0 && x + r < N - 1 && y + q > 0 && y + q < N - 1 && T[j]) T[j] = mix(T[j], c, a);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) {
      const x = Math.round(x0 + (x1 - x0) * s / n), y = Math.round(y0 + (y1 - y0) * s / n);
      for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) px(x + r, y + q, c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const NAVY = ramp("080a20 10163a 1a2454 26346e 354988 4a63a6 6c88c4 98b2e0");
  const WOOD = ramp("34160a 5e2e0e 8a4c1c b47234 da9c50 f6cc8a");
  const LEATHER = ramp("2c1208 4c220e 6e3618 924c24 b46a36 d28e54");
  const OL = "#04061a", OH = "#161e48";
  let C;

  // 厚手ウール：杉綾の織り目と細かな毛羽
  function wool(o) {
    return (x, y, v) => {
      const h = (x >> 2) & 1 ? (x + y) % 4 : (y - x + 400) % 4;
      return tone(NAVY, v + (o || 0) + (h === 0 ? 0.07 : h === 2 ? -0.055 : 0) + (hash(x, y) - 0.5) * 0.09, x, y);
    };
  }
  function seam(p, a = 0.8) {
    ink(p, "#05071a", a);
    ink(p.map(q => [q[0], q[1] + 1]), "#7c9ad8", a * 0.55, 1, 2);
  }
  function patch(p) {
    return part(() => mPoly(p), (x, y, v) => tone(LEATHER, v + (noise(x * 0.7, y * 0.7) - 0.5) * 0.16, x, y), { r: 3, ol: "#1c0a04" });
  }

  function build() {
    const hood = part(() => mPoly(spline([[57, 50], [46, 40], [47, 24], [60, 13], [82, 9], [104, 13], [117, 24], [118, 40], [107, 50], [82, 56]])),
      wool(0.02), { r: 13, bulge: 0.75, ol: OL, oh: OH });
    T = hood.d;
    seam([[82, 10], [82, 20]]);
    seam(spline([[51, 40], [52, 25], [64, 17], [82, 14]], false), 0.55);
    T = main;
    const lining = part(() => mEll(82, 34, 23, 17), (x, y) => {
      const d = Math.hypot((x - 82) / 23, (y - 41) / 22);
      const X = (x + 300) % 11, Y = (y + 300) % 11;
      let c = X < 4 && Y < 4 ? "#0c2c24" : X < 4 || Y < 4 ? "#22563e" : X === 7 || Y === 7 ? "#d8b45c" : "#94283a";
      if ((x + y) % 2 && (X < 4) !== (Y < 4)) c = "#5c1c30";
      return mix(rgb("#0a0614"), rgb(c), clamp(d * 1.15));
    }, { r: 2, ol: "#05071a" });
    const top = sheet("hood", () => { blit(hood); blit(lining); });

    const arms = [-1, 1].map(d => {
      const X = p => d < 0 ? p : mirror(p);
      const arm = part(() => mPoly(spline(X([[62, 44], [49, 47], [40, 61], [33, 88], [27, 117], [37, 123], [50, 121], [53, 96], [59, 76], [65, 60]]))),
        wool(d < 0 ? 0 : -0.06), { r: 11, bulge: 0.7, ol: OL, oh: OH, fold: (x, y) => Math.sin((y + x * d * 0.5) * 0.19) * clamp((y - 70) / 35) });
      T = arm.d;
      ink(X([[57, 75], [49, 82], [40, 81]]), "#05071a", 0.6, 2);
      ink(X([[56, 73], [49, 79], [40, 78]]), "#7c9ad8", 0.4);
      ink(X([[29, 111], [52, 115]]), "#05071a", 0.85);
      ink(X([[29, 112], [52, 116]]), "#8ca8e4", 0.5, 1, 2);
      T = main;
      const strap = part(() => mPoly(X([[30, 101], [47, 104], [46, 110], [29, 107]])), wool(0.09), { r: 3, ol: "#05071a" });
      T = strap.d;
      const bx = d < 0 ? 42 : 122;
      disc(bx, 106, 2.6, 2.6, rgb("#34160a")); disc(bx, 106, 1.6, 1.6, rgb("#da9c50")); px(bx - 1, 105, rgb("#f6cc8a"));
      T = main;
      return sheet("arm" + d, () => { blit(arm); blit(strap); });
    });

    const coat = part(() => mPoly([[62, 40], [102, 40], [113, 56], [110, 92], [115, 118], [119, 141], [101, 144], [82, 142], [63, 144], [45, 141], [49, 118], [54, 92], [51, 56]]),
      wool(-0.01), { r: 12, bulge: 0.55, ol: OL, oh: OH, fold: (x, y) => y > 96 ? Math.sin((x - 82) * 0.2) * (y - 96) / 26 : 0 });
    T = coat.d;
    seam([[95, 68], [95, 143]], 0.95);
    ink([[94, 68], [94, 143]], "#6c88c4", 0.7);
    seam([[47, 137], [63, 140], [82, 138], [101, 140], [117, 137]], 0.65);
    T = main;
    const yoke = part(() => mPoly([[62, 41], [82, 52], [102, 41], [113, 56], [111, 66], [96, 68], [82, 66], [68, 68], [53, 66], [51, 56]]),
      wool(0.06), { r: 5, ol: "#05071a" });
    T = yoke.d;
    seam([[55, 63], [68, 65], [82, 63], [96, 65], [109, 63]]);
    T = main;
    const collar = [-1, 1].map(d => {
      const X = p => d < 0 ? p : mirror(p);
      const c = part(() => mPoly(X([[63, 37], [73, 43], [83, 53], [75, 62], [70, 55], [58, 48]])), wool(d < 0 ? 0.1 : 0.02), { r: 4, ol: OL, oh: OH });
      T = c.d;
      seam(X([[61, 47], [72, 54], [75, 59]]), 0.6);
      T = main;
      return c;
    });
    const pockets = [-1, 1].map(d => {
      const X = p => d < 0 ? p : mirror(p);
      const bag = part(() => mPoly(X([[52, 112], [74, 112], [74, 133], [70, 136], [51, 134]])), wool(d < 0 ? 0.04 : -0.05), { r: 5, ol: "#05071a" });
      T = bag.d;
      seam(X([[54, 116], [54, 131], [71, 133], [71, 116]]), 0.45);
      T = main;
      const flap = part(() => mPoly(X([[50, 107], [76, 107], [76, 115], [74, 117], [52, 117], [50, 115]])), wool(d < 0 ? 0.11 : 0.02), { r: 3, ol: "#05071a" });
      T = flap.d;
      seam(X([[52, 113], [74, 113]]), 0.6);
      T = main;
      return [bag, flap];
    });
    const tabs = [66, 84, 102].map(y => [-1, 1].map(d => {
      const X = p => d < 0 ? p : mirror(p);
      return patch(X([[64, y], [69, y - 4], [73, y - 3], [73, y + 4], [69, y + 5]]));
    }));
    const horns = [66, 84, 102].map(y => [part(() => mPoly([[73, y], [77, y - 3], [85, y - 3], [91, y], [87, y + 3], [77, y + 3]]),
      (x, j, v) => tone(WOOD, v + 0.04 + ((x + j * 3) % 7 === 0 ? -0.12 : 0), x, j), { r: 3, bulge: 0.9, ol: "#1c0a04" }), y]);
    const body = sheet("body", () => {
      blit(coat);
      pockets.forEach(p => p.forEach(q => blit(q)));
      blit(yoke);
      collar.forEach(p => blit(p));
      tabs.forEach(p => p.forEach(q => blit(q)));
      for (const [horn, y] of horns) {
        for (const d of [-1, 1]) {
          const X = x => d < 0 ? x : 164 - x;
          line(X(72), y - 2, X(79), y - 1, rgb("#2c1a0a"), 2);
          line(X(72), y - 2, X(79), y - 2, rgb("#e8cc94"));
          line(X(72), y + 2, X(79), y + 2, rgb("#c4a068"));
          px(X(67), y, rgb("#f6cc8a")); px(X(68), y, rgb("#2c1208"));
        }
        blit(horn);
        line(79, y - 4, 79, y + 4, rgb("#e8cc94"), 2);
        line(81, y - 4, 81, y + 4, rgb("#7c5a30"));
        px(84, y - 2, rgb("#fff0cc")); px(85, y - 2, rgb("#fff0cc"));
      }
    });
    return { top, arms, body };
  }

  function scene(f, a) {
    C = C || build();
    const bob = Math.round(Math.sin(a * 2) * 1.1);
    blit(C.top, 0, bob, { wx: y => 3.2 * Math.sin(a * 2 + 1.4) * clamp((44 - y) / 34) });
    [-1, 1].forEach((d, i) => {
      blit(C.arms[i], 0, bob, { wx: y => d * 2.8 * Math.sin(a * 2 + 0.7 - y * 0.03) * clamp((y - 56) / 66) ** 1.2 });
    });
    blit(C.body, 0, bob, { wx: y => 3.8 * Math.sin(a * 2 - y * 0.045) * clamp((y - 84) / 58) ** 1.3 });
    twinkle(f, 4, 85, 63 + bob, 5);
    twinkle(f, 20, 85, 99 + bob, 4);
    twinkle(f, 34, 130, 32, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_winter_coat_navy_hi;
},
function(){
const cloth_summer_dress_hi = (() => {
  // 水色のワンピース　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  function spline(p, closed = true, k = 8) {
    const out = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function mirror(p) { return p.map(q => [164 - q[0], q[1]]); }
  const mask = new Uint8Array(N * N);
  function mPoly(p, v = 1) {
    let a = N, b = 0;
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    for (let y = Math.max(2, Math.floor(a)); y <= Math.min(N - 3, Math.ceil(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], w = p[j];
        if ((u[1] > s) !== (w[1] > s)) xs.push(u[0] + (s - u[1]) * (w[0] - u[0]) / (w[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.ceil(xs[i])); x <= Math.min(N - 3, Math.floor(xs[i + 1])); x++) mask[y * N + x] = v;
      }
    }
  }
  function mEll(cx, cy, rx, ry, v = 1) {
    for (let y = Math.max(2, Math.ceil(cy - ry)); y <= Math.min(N - 3, cy + ry); y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.max(2, Math.ceil(cx - s)); x <= Math.min(N - 3, cx + s); x++) mask[y * N + x] = v;
    }
  }
  // 形(mask)の縁からの距離で丸みを作り、左上光源の陰影を付けて塗る
  const dist = new Float32Array(N * N), high = new Float32Array(N * N), lit = new Float32Array(N * N);
  function part(shape, paint, o = {}) {
    mask.fill(0); shape();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (mask[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const L = { d: o.out ? o.out.d : new Uint32Array(N * N), x0, y0, x1, y1, ol: o.ol ? rgb(o.ol) : 0, oh: o.oh ? rgb(o.oh) : o.ol ? rgb(o.ol) : 0 };
    if (o.out) L.d.fill(0);
    const R = o.r || 7;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      dist[i] = mask[i] ? Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * N + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (!mask[i]) { high[i] = 0; continue; }
      const q = 1 - Math.min(dist[i], R) / R;
      high[i] = R * (o.bulge || 0.55) * Math.sqrt(1 - q * q) + (o.fold ? o.fold(x, y) : 0);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, g = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - N] - high[i + N]) / 2;
      const dot = (-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1);
      const v = 0.14 + 0.76 * clamp(dot) + g * (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55);
      lit[i] = v;
      L.d[i] = paint(x, y, v, dist[i]);
    }
    return L;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  // 既に塗られた画素の上にだけ線を混ぜる（縫い目・しわ・ハイライト）
  function ink(p, color, a = 1, w = 1, dash = 0) {
    const c = rgb(color);
    let run = 0, last = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const u = p[i], v = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(u[0] + (v[0] - u[0]) * s / n), y = Math.round(u[1] + (v[1] - u[1]) * s / n);
        if (y * N + x === last) continue;
        last = y * N + x;
        if (dash && run++ % (dash * 2) >= dash) continue;
        for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) {
          const j = (y + q) * N + x + r;
          if (x + r > 0 && x + r < N - 1 && y + q > 0 && y + q < N - 1 && T[j]) T[j] = mix(T[j], c, a);
        }
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  // 頂点は[x,y,u,v]。内部の画素ごとに補間したu,vを返す
  function tri(a, b, c, fn) {
    const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (!d) return;
    for (let y = Math.floor(Math.min(a[1], b[1], c[1])); y <= Math.ceil(Math.max(a[1], b[1], c[1])); y++) {
      for (let x = Math.floor(Math.min(a[0], b[0], c[0])); x <= Math.ceil(Math.max(a[0], b[0], c[0])); x++) {
        const p = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d;
        const q = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d, r = 1 - p - q;
        if (p < -0.004 || q < -0.004 || r < -0.004) continue;
        fn(x, y, p * a[2] + q * b[2] + r * c[2], p * a[3] + q * b[3] + r * c[3]);
      }
    }
  }
  // 中心線に沿った帯。uは幅方向0〜1、vは長さ方向の画素数
  function ribbon(p, half, fn) {
    let len = 0, prev = null;
    for (let i = 0; i < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      if (i) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      const w = typeof half === "function" ? half(i / (p.length - 1)) : half;
      const cur = [[p[i][0] - dy / l * w, p[i][1] + dx / l * w, 1, len], [p[i][0] + dy / l * w, p[i][1] - dx / l * w, 0, len]];
      if (prev) { tri(prev[0], prev[1], cur[0], fn); tri(prev[1], cur[1], cur[0], fn); }
      prev = cur;
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const SKY = ramp("2a5282 3e70a6 5a92c8 7ab2e0 9acef2 baE4fc d8f4ff f2fcff");
  const RIB = ramp("7c84ae a8b0d0 ced4ea eceef8 ffffff");
  const OL = "#1c3660", OH = "#3a6496";
  let C;

  function weave(x, y) { return (noise(x * 0.5, y * 0.22) - 0.5) * 0.07; }
  function sky(o) { return (x, y, v) => tone(SKY, v + (o || 0) + weave(x, y), x, y); }
  function white(o) { return (x, y, v) => tone(RIB, v + (o || 0), x, y); }
  // 腰から扇状に広がるひだ
  function pleat(x, y) { return Math.sin(Math.atan2(x - 82, y - 26) * 15 + 1.4); }
  function flower(x, y) {
    for (const [a, b] of [[0, -2], [-2, 0], [2, 0], [-1, 2], [1, 2]]) disc(x + a, y + b, 1, 1, rgb("#ffffff"));
    px(x, y, rgb("#ffd44a")); px(x, y + 1, rgb("#e8a020"));
  }

  function build() {
    const hem = x => 138 + 5 * Math.cos((x - 82) / 60) - 5 + 3.2 * Math.sin((x - 82) * 0.23);
    const outline = [[65, 66], [99, 66], [109, 82], [119, 103], [130, 122], [139, 136]];
    for (let x = 134; x >= 30; x -= 4) outline.push([x, hem(x) + 2]);
    outline.push([25, 136], [34, 122], [45, 103], [55, 82]);
    const skirt = part(() => mPoly(outline), (x, y, v) => {
      const k = clamp((y - 68) / 24);
      return tone(SKY, v + pleat(x, y) * 0.17 * k + (pleat(x + 2, y) - pleat(x - 2, y)) * 0.06 * k + weave(x, y), x, y);
    }, { r: 14, bulge: 0.45, ol: OL, oh: OH });
    T = skirt.d;
    for (let x = 26; x <= 138; x++) {
      const y = Math.round(hem(x));
      ink([[x, y - 5], [x, y - 5]], "#ffffff", 0.95);
      ink([[x, y - 4], [x, y - 4]], x % 4 < 2 ? "#ffffff" : "#8cc2e8", 0.95);
      ink([[x, y - 1], [x, y + 6]], x % 6 < 4 ? "#ffffff" : "#dceafa", 0.95);
      if (x % 6 === 1) ink([[x, y], [x + 1, y]], "#5a92c8", 0.8);
    }
    for (const [x, y] of [[52, 104], [73, 92], [96, 98], [112, 112], [62, 122], [88, 118], [44, 126], [106, 127], [78, 107]]) flower(x, y);
    T = main;

    const bodice = part(() => mPoly([[66, 24], [73, 22], [82, 34], [91, 22], [98, 24], [108, 30], [102, 48], [99, 68], [65, 68], [62, 48], [56, 30]]),
      sky(0.02), { r: 9, ol: OL, oh: OH });
    T = bodice.d;
    ink([[70, 44], [73, 54], [72, 66]], "#3e70a6", 0.6);
    ink([[94, 44], [91, 54], [92, 66]], "#2a5282", 0.6);
    ink([[82, 36], [82, 62]], "#3e70a6", 0.7);
    for (const y of [43, 52]) { disc(82, y, 2, 2, rgb("#ffffff")); px(83, y + 1, rgb("#a8b0d0")); }
    T = main;
    const sleeves = [-1, 1].map(d => {
      const X = p => d < 0 ? p : mirror(p);
      const s = part(() => mPoly(spline(X([[66, 25], [53, 25], [43, 34], [38, 46], [40, 53], [53, 55], [60, 46], [65, 36]]))), sky(d < 0 ? 0.05 : -0.03),
        { r: 10, bulge: 0.9, ol: OL, oh: OH, fold: (x, y) => Math.sin(Math.atan2(y - 20, (x - 82) * d) * 16) * 0.8 });
      const band = part(() => mPoly(X([[37, 47], [55, 52], [53, 58], [38, 54]])), white(0.04), { r: 3, ol: "#3a6496" });
      T = band.d;
      ink(X([[39, 51], [53, 55]]), "#8cc2e8", 0.9, 1, 2);
      T = main;
      return sheet("sleeve" + d, () => { blit(s); blit(band); });
    });
    const collars = [-1, 1].map(d => {
      const X = p => d < 0 ? p : mirror(p);
      const c = part(() => mPoly(spline(X([[72, 21], [66, 23], [63, 31], [69, 39], [79, 39], [83, 34], [78, 28]]))), white(d < 0 ? 0.08 : 0), { r: 2.5, bulge: 0.45, ol: "#4a6ca0" });
      T = c.d;
      ink(X(spline([[67, 27], [68, 34], [75, 37], [80, 35]], false)), "#a8b0d0", 0.9, 1, 1);
      T = main;
      return c;
    });
    const top = sheet("top", () => { blit(bodice); sleeves.forEach(s => blit(s)); collars.forEach(c => blit(c)); });

    const band = part(() => mPoly([[63, 62], [101, 62], [102, 73], [62, 73]]), white(0), { r: 5, ol: "#4a5688" });
    T = band.d;
    ink([[63, 65], [101, 65]], "#ced4ea", 0.8);
    ink([[63, 70], [101, 70]], "#a8b0d0", 0.8);
    T = main;
    const loops = [-1, 1].map(d => {
      const X = p => d < 0 ? p : mirror(p);
      const l = part(() => mPoly(spline(X([[80, 66], [70, 57], [60, 57], [57, 66], [62, 76], [72, 74], [80, 70]]))), white(d < 0 ? 0.04 : -0.05), { r: 5, bulge: 0.65, ol: "#4a5688" });
      T = l.d;
      ink(X([[77, 67], [68, 63], [62, 65]]), "#8c94bc", 0.85, 2);
      ink(X([[76, 69], [68, 70], [63, 71]]), "#a8b0d0", 0.9, 2);
      ink(X([[72, 62], [67, 59], [62, 59]]), "#ffffff", 0.9, 2);
      T = main;
      return l;
    });
    const knot = part(() => mEll(82, 68, 6.5, 6.5), white(0.02), { r: 6, bulge: 0.9, ol: "#4a5688" });
    const bow = sheet("bow", () => { blit(band); loops.forEach(l => blit(l)); blit(knot); });
    return { skirt, top, bow };
  }

  function scene(f, a) {
    C = C || build();
    const bob = Math.round(Math.sin(a * 2) * 0.9);
    blit(C.skirt, 0, bob, {
      wx: y => 6.5 * Math.sin(a * 2 - (y - 68) * 0.03) * clamp((y - 72) / 68) ** 1.5,
      wy: x => 2.2 * Math.sin(x * 0.1 - a * 4) * clamp(Math.abs(x - 82) / 46)
    });
    blit(C.top, 0, bob);
    const tails = sheet("tails", () => {
      for (const d of [-1, 1]) {
        const p = [];
        for (let i = 0; i <= 10; i++) {
          const s = i / 10;
          p.push([82 + d * (3 + s * 13) + Math.sin(a * 2 - s * 4 + d) * 3.6 * s, 70 + bob + s * (30 + (d > 0 ? 6 : 0))]);
        }
        ribbon(p, s => 2.4 + s * 2.6, (x, y, u, v) => {
          if (v > 30 && Math.abs(u - 0.5) * 9 < v - 30 - (d > 0 ? 6 : 0)) return;
          px(x, y, tone(RIB, 0.66 + 0.24 * Math.sin(v * 0.17 - a * 2 + d) - (u > 0.75 ? 0.24 : 0) + (u < 0.25 ? 0.1 : 0), x, y));
        });
      }
    }, "#4a5688");
    blit(tails);
    blit(C.bow, 0, bob);
    twinkle(f, 8, 34, 82, 6);
    twinkle(f, 24, 126, 62, 5);
    twinkle(f, 40, 122, 24, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_summer_dress_hi;
},
function(){
const cloth_shorts_beige_hi = (() => {
  // ベージュの短パン　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  function spline(p, closed = true, k = 8) {
    const out = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function mirror(p) { return p.map(q => [164 - q[0], q[1]]); }
  const mask = new Uint8Array(N * N);
  function mPoly(p, v = 1) {
    let a = N, b = 0;
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    for (let y = Math.max(2, Math.floor(a)); y <= Math.min(N - 3, Math.ceil(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], w = p[j];
        if ((u[1] > s) !== (w[1] > s)) xs.push(u[0] + (s - u[1]) * (w[0] - u[0]) / (w[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.ceil(xs[i])); x <= Math.min(N - 3, Math.floor(xs[i + 1])); x++) mask[y * N + x] = v;
      }
    }
  }
  // 形(mask)の縁からの距離で丸みを作り、左上光源の陰影を付けて塗る
  const dist = new Float32Array(N * N), high = new Float32Array(N * N), lit = new Float32Array(N * N);
  function part(shape, paint, o = {}) {
    mask.fill(0); shape();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (mask[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const L = { d: o.out ? o.out.d : new Uint32Array(N * N), x0, y0, x1, y1, ol: o.ol ? rgb(o.ol) : 0, oh: o.oh ? rgb(o.oh) : o.ol ? rgb(o.ol) : 0 };
    if (o.out) L.d.fill(0);
    const R = o.r || 7;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      dist[i] = mask[i] ? Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * N + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (!mask[i]) { high[i] = 0; continue; }
      const q = 1 - Math.min(dist[i], R) / R;
      high[i] = R * (o.bulge || 0.55) * Math.sqrt(1 - q * q) + (o.fold ? o.fold(x, y) : 0);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, g = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - N] - high[i + N]) / 2;
      const dot = (-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1);
      const v = 0.14 + 0.76 * clamp(dot) + g * (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55);
      lit[i] = v;
      L.d[i] = paint(x, y, v, dist[i]);
    }
    return L;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  // 既に塗られた画素の上にだけ線を混ぜる（縫い目・しわ・ハイライト）
  function ink(p, color, a = 1, w = 1, dash = 0) {
    const c = rgb(color);
    let run = 0, last = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const u = p[i], v = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(u[0] + (v[0] - u[0]) * s / n), y = Math.round(u[1] + (v[1] - u[1]) * s / n);
        if (y * N + x === last) continue;
        last = y * N + x;
        if (dash && run++ % (dash * 2) >= dash) continue;
        for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) {
          const j = (y + q) * N + x + r;
          if (x + r > 0 && x + r < N - 1 && y + q > 0 && y + q < N - 1 && T[j]) T[j] = mix(T[j], c, a);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) {
      const x = Math.round(x0 + (x1 - x0) * s / n), y = Math.round(y0 + (y1 - y0) * s / n);
      for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) px(x + r, y + q, c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const BEIGE = ramp("6a4824 8e6636 b28850 ceA66a e2c288 f0d8a8 fbecc8 fff9e6");
  const NAVY = ramp("080d2c 121c4e 1e2e74 2e449c 4a66c4 7c96e4");
  const GOLD = ramp("6a4206 a87210 dca82a fcd654 fff4b0");
  const OL = "#40280e", OH = "#6c4a22";
  let C;

  // 綾織り（チノ生地）
  function twill(o) {
    return (x, y, v) => tone(BEIGE, v + (o || 0) + ((x + y) % 4 === 0 ? -0.07 : (x + y) % 4 === 2 ? 0.035 : 0) + (noise(x * 0.14, y * 0.14) - 0.5) * 0.09, x, y);
  }
  function stitch(p) {
    ink(p, "#8e6636", 0.9, 1, 2);
    ink(p.map(q => [q[0] + 1, q[1]]), "#fff4d4", 0.55, 1, 2);
  }
  function crease(p, a = 0.6) {
    ink(p, "#6a4824", a, 2);
    ink(p.map(q => [q[0] - 1, q[1] - 2]), "#fff2cc", a);
  }
  function button(x, y) {
    disc(x, y, 2.8, 2.8, rgb("#3c2408"));
    disc(x, y, 1.9, 1.9, rgb("#b28850"));
    px(x - 1, y - 1, rgb("#fff4d4")); px(x, y, rgb("#6a4824"));
  }

  function build() {
    const body = part(() => mPoly([[46, 30], [118, 30], [122, 44], [125, 66], [130, 100], [134, 126], [110, 132], [88, 132], [86, 102], [83, 76], [81, 76], [78, 102], [76, 132], [54, 132], [30, 126], [34, 100], [39, 66], [42, 44]]),
      twill(0), { r: 15, bulge: 0.55, ol: OL, oh: OH, fold: (x, y) => y > 70 ? Math.sin((y - Math.abs(x - 82) * 0.6) * 0.15) * 0.9 * clamp((y - 70) / 20) : 0 });
    T = body.d;
    ink([[82, 36], [82, 76]], "#6a4824", 0.9);
    ink([[83, 36], [83, 74]], "#fbecc8", 0.7);
    stitch(spline([[91, 40], [91, 58], [88, 65], [82, 68]], false));
    for (const d of [-1, 1]) {
      const X = p => d < 0 ? p : mirror(p);
      const curve = spline(X([[62, 40], [58, 52], [43, 60]]), false);
      ink(curve, "#5a3a14", 0.95);
      ink(curve.map(q => [q[0] - d, q[1] + 1]), "#fff2cc", 0.7);
      stitch(spline(X([[66, 40], [62, 55], [44, 65]]), false));
      crease(X([[80, 76], [70, 80], [62, 90]]));
      crease(X([[79, 92], [71, 99], [68, 106]]), 0.45);
      stitch(X([[56, 68], [53, 90], [51, 126]]));
    }
    T = main;
    const full = sheet("full", () => blit(body));
    const legs = [-1, 1].map(d => {
      const X = p => d < 0 ? p : mirror(p);
      const cuff = part(() => mPoly(X([[29, 123], [53, 129], [77, 127], [76, 142], [54, 144], [28, 138], [27, 135]])), twill(d < 0 ? 0.1 : 0), { r: 6, ol: OL, oh: OH });
      T = cuff.d;
      stitch(X([[30, 128], [53, 134], [76, 132]]));
      ink(X([[31, 126], [53, 131], [75, 130]]), "#fff6da", 0.6);
      T = main;
      const bag = part(() => mPoly(X([[35, 80], [55, 82], [54, 108], [50, 112], [34, 108], [32, 103]])), twill(d < 0 ? 0.05 : -0.05), { r: 6, ol: "#5a3a14" });
      T = bag.d;
      stitch(X([[37, 86], [36, 105], [50, 108], [52, 87]]));
      ink(X([[44, 86], [43, 108]]), "#6a4824", 0.55);
      T = main;
      const flap = part(() => mPoly(X([[35, 75], [57, 78], [56, 86], [46, 90], [34, 84]])), twill(d < 0 ? 0.13 : 0.02), { r: 3, ol: "#4c3010" });
      T = flap.d;
      stitch(X([[37, 79], [54, 81]]));
      button(d < 0 ? 46 : 118, 84);
      T = main;
      return sheet("leg" + d, () => {
        for (let y = 1; y < N - 1; y++) for (let x = d < 0 ? 1 : 82; x < (d < 0 ? 82 : N - 1); x++) if (full.d[y * N + x]) T[y * N + x] = full.d[y * N + x];
        blit(cuff); blit(bag); blit(flap);
      });
    });

    const waist = part(() => mPoly([[46, 18], [118, 18], [121, 39], [43, 39]]), twill(0.06), { r: 6, ol: OL, oh: OH });
    T = waist.d;
    stitch([[47, 21], [117, 21]]);
    stitch([[45, 36], [119, 36]]);
    T = main;
    const belt = part(() => mPoly([[44, 24], [120, 24], [121, 34], [43, 34]]),
      (x, y, v) => tone(NAVY, v + ((x + y * 2) % 4 === 0 ? 0.1 : 0) - 0.03, x, y), { r: 4, ol: "#05081e" });
    T = belt.d;
    ink([[44, 26], [120, 26]], "#7c96e4", 0.7, 1, 3);
    for (let x = 96; x <= 108; x += 5) disc(x, 29, 1.2, 1.2, rgb("#05081e"));
    T = main;
    const loops = [52, 66, 112].concat(98).map(x => part(() => mPoly([[x - 3, 20], [x + 3, 20], [x + 3, 38], [x - 3, 38]]), twill(0.1), { r: 3, ol: "#4c3010" }));
    const buckle = part(() => { mPoly([[73, 21], [92, 21], [92, 37], [73, 37]]); mPoly([[77, 25], [88, 25], [88, 33], [77, 33]], 0); },
      (x, y, v) => tone(GOLD, v + (x + y < 104 ? 0.14 : 0), x, y), { r: 3, bulge: 0.9, ol: "#3a2402" });
    const top = sheet("top", () => {
      blit(waist); blit(belt);
      loops.forEach(l => blit(l));
      blit(buckle);
      line(80, 29, 92, 29, rgb("#fff4b0"), 2);
      line(80, 31, 92, 31, rgb("#8a5a0a"));
    });
    return { legs, top };
  }

  function scene(f, a) {
    C = C || build();
    const bob = Math.round(Math.sin(a * 4) * 1.2);
    [-1, 1].forEach((d, i) => {
      const wx = y => 4.4 * Math.sin(a * 2 - (y - 50) * 0.02 + (d > 0 ? 1.8 : 0)) * clamp((y - 78) / 64) ** 1.2;
      blit(C.legs[i], 0, bob, { wx });
    });
    blit(C.top, 0, bob);
    twinkle(f, 12, 76, 24 + bob, 6);
    twinkle(f, 30, 138, 54, 5);
    twinkle(f, 40, 26, 64, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_shorts_beige_hi;
},
function(){
const cloth_red_scarf_knit_hi = (() => {
  // 赤いチェックマフラー　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spline(p, closed = true, k = 8) {
    const out = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  const mask = new Uint8Array(N * N);
  function mPoly(p, v = 1) {
    let a = N, b = 0;
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    for (let y = Math.max(2, Math.floor(a)); y <= Math.min(N - 3, Math.ceil(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], w = p[j];
        if ((u[1] > s) !== (w[1] > s)) xs.push(u[0] + (s - u[1]) * (w[0] - u[0]) / (w[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.ceil(xs[i])); x <= Math.min(N - 3, Math.floor(xs[i + 1])); x++) mask[y * N + x] = v;
      }
    }
  }
  function mEll(cx, cy, rx, ry, v = 1) {
    for (let y = Math.max(2, Math.ceil(cy - ry)); y <= Math.min(N - 3, cy + ry); y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.max(2, Math.ceil(cx - s)); x <= Math.min(N - 3, cx + s); x++) mask[y * N + x] = v;
    }
  }
  // 形(mask)の縁からの距離で丸みを作り、左上光源の陰影を付けて塗る
  const dist = new Float32Array(N * N), high = new Float32Array(N * N), lit = new Float32Array(N * N);
  function part(shape, paint, o = {}) {
    mask.fill(0); shape();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (mask[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const L = { d: o.out ? o.out.d : new Uint32Array(N * N), x0, y0, x1, y1, ol: o.ol ? rgb(o.ol) : 0, oh: o.oh ? rgb(o.oh) : o.ol ? rgb(o.ol) : 0 };
    if (o.out) L.d.fill(0);
    const R = o.r || 7;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      dist[i] = mask[i] ? Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * N + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (!mask[i]) { high[i] = 0; continue; }
      const q = 1 - Math.min(dist[i], R) / R;
      high[i] = R * (o.bulge || 0.55) * Math.sqrt(1 - q * q) + (o.fold ? o.fold(x, y) : 0);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, g = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - N] - high[i + N]) / 2;
      const dot = (-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1);
      const v = 0.14 + 0.76 * clamp(dot) + g * (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55);
      lit[i] = v;
      L.d[i] = paint(x, y, v, dist[i]);
    }
    return L;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  // 既に塗られた画素の上にだけ線を混ぜる（縫い目・しわ・ハイライト）
  function ink(p, color, a = 1, w = 1, dash = 0) {
    const c = rgb(color);
    let run = 0, last = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const u = p[i], v = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(u[0] + (v[0] - u[0]) * s / n), y = Math.round(u[1] + (v[1] - u[1]) * s / n);
        if (y * N + x === last) continue;
        last = y * N + x;
        if (dash && run++ % (dash * 2) >= dash) continue;
        for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) {
          const j = (y + q) * N + x + r;
          if (x + r > 0 && x + r < N - 1 && y + q > 0 && y + q < N - 1 && T[j]) T[j] = mix(T[j], c, a);
        }
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  // 頂点は[x,y,u,v]。内部の画素ごとに補間したu,vを返す
  function tri(a, b, c, fn) {
    const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (!d) return;
    for (let y = Math.floor(Math.min(a[1], b[1], c[1])); y <= Math.ceil(Math.max(a[1], b[1], c[1])); y++) {
      for (let x = Math.floor(Math.min(a[0], b[0], c[0])); x <= Math.ceil(Math.max(a[0], b[0], c[0])); x++) {
        const p = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d;
        const q = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d, r = 1 - p - q;
        if (p < -0.004 || q < -0.004 || r < -0.004) continue;
        fn(x, y, p * a[2] + q * b[2] + r * c[2], p * a[3] + q * b[3] + r * c[3]);
      }
    }
  }
  // 中心線に沿った帯。uは幅方向0〜1、vは長さ方向の画素数
  function ribbon(p, half, fn) {
    let len = 0, prev = null;
    for (let i = 0; i < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      if (i) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      const w = typeof half === "function" ? half(i / (p.length - 1)) : half;
      const cur = [[p[i][0] - dy / l * w, p[i][1] + dx / l * w, 1, len], [p[i][0] + dy / l * w, p[i][1] - dx / l * w, 0, len]];
      if (prev) { tri(prev[0], prev[1], cur[0], fn); tri(prev[1], cur[1], cur[0], fn); }
      prev = cur;
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const RED = ramp("46040e 74101c a41c28 cc2c34 e8463e fa7460 ffa88c");
  const DEEP = ramp("26020c 44061a 681022 8c1a2a ac2c36 cc4a48");
  const BLACK = ramp("0c060e 180c1a 281628 3c2640 563a56 745470");
  const CREAM = ramp("7c6c84 a292aa c6bac8 e4dce4 f8f4f6 ffffff");
  const OL = "#22040e", OH = "#4a0a1a";
  let C;

  // タータンの格子。u,vは布の上の位置
  function plaid(u, v, light, x, y) {
    const a = ((Math.round(u) % 20) + 20) % 20, b = ((Math.round(v) % 20) + 20) % 20;
    const ka = a < 7, kb = b < 7, wa = a === 13 || a === 14, wb = b === 13 || b === 14;
    const twill = (x + y) % 4 < 2;
    const l = light + ((x + y) % 4 === 0 ? -0.06 : (hash(x, y) - 0.5) * 0.07);
    if (wa || wb) return tone(ka || kb ? (twill ? CREAM : BLACK) : CREAM, l - (wa && wb ? -0.08 : 0.04), x, y);
    if (ka && kb) return tone(BLACK, l, x, y);
    if (ka || kb) return tone(twill ? DEEP : BLACK, l + 0.03, x, y);
    return tone(RED, l, x, y);
  }

  function build() {
    // 首に巻く輪
    const ring = part(() => { mEll(82, 41, 49, 27); mEll(82, 32, 22, 9.5, 0); }, (x, y, v) => {
      const ang = Math.atan2((y - 36) / 24, (x - 82) / 49), r = Math.hypot((x - 82) / 49, (y - 36) / 26);
      return plaid(ang * 40 + 100, r * 30 + 3, v + Math.sin(r * 11 + ang * 2) * 0.06 - (y > 56 ? 0.08 : 0), x, y);
    }, { r: 13, bulge: 0.8, ol: OL, oh: OH, fold: (x, y) => 1.8 * Math.sin(Math.hypot((x - 82) / 49, (y - 30) / 24) * 13) });
    T = ring.d;
    ink(spline([[40, 36], [52, 52], [82, 60], [112, 52], [126, 36]], false), "#26020c", 0.55, 2);
    ink(spline([[50, 27], [60, 40], [82, 45], [104, 40], [114, 27]], false), "#26020c", 0.45);
    ink(spline([[50, 25], [60, 38], [82, 43], [104, 38], [114, 25]], false), "#ffb0a0", 0.35);
    T = main;
    const wrap = part(() => mPoly(spline([[41, 40], [58, 52], [82, 54], [102, 46], [118, 34], [124, 45], [112, 62], [90, 70], [66, 70], [46, 58]])),
      (x, y, v) => plaid(x + y * 0.35, y - x * 0.35 + 60, v + 0.02, x, y), { r: 9, bulge: 0.8, ol: OL, oh: OH });
    T = wrap.d;
    ink(spline([[48, 50], [66, 61], [88, 61], [110, 50], [119, 40]], false), "#26020c", 0.4);
    T = main;
    return { ring, wrap };
  }

  function tail(name, a, x0, lean, len, half, phase, shift) {
    return sheet(name, () => {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const s = i / 14;
        pts.push([x0 + lean * s + Math.sin(a * 2 - s * 4.2 + phase) * 6.5 * s * s + Math.sin(a * 4 - s * 7 + phase) * 1.6 * s, 54 + s * len]);
      }
      let end = 0;
      const width = s => half * (0.72 + 0.34 * s);
      ribbon(pts, width, (x, y, u, v) => {
        if (v > end) end = v;
        const w = width(v / len) * 2;
        const fold = Math.sin(v * 0.085 - a * 2 + phase + u * 2.4);
        const light = 0.6 + fold * 0.14 + (u < 0.1 ? 0.16 : u > 0.88 ? -0.2 : 0) - (u - 0.5) * 0.16 - (v < 16 ? (16 - v) * 0.018 : 0);
        px(x, y, plaid(u * w + shift, v + 4, light, x, y));
      });
      // 端の房
      const tip = pts[14], before = pts[12];
      const dx = tip[0] - before[0], dy = tip[1] - before[1], l = Math.hypot(dx, dy);
      const w = width(1);
      for (let k = -w + 1.5, n = 0; k <= w - 1; k += 4.6, n++) {
        const sx = tip[0] + k * dy / l, sy = tip[1] - k * dx / l - 1;
        const swing = Math.sin(a * 4 + n * 0.9 + phase) * 2.6;
        const ramps = n % 3 === 1 ? BLACK : n % 3 === 2 ? CREAM : RED;
        for (let j = 0; j <= 12; j++) {
          const fx = sx + dx / l * j * 0.5 + swing * (j / 12) ** 2, fy = sy + j;
          px(fx - 1, fy, ramps[ramps.length - 4]); px(fx, fy, ramps[ramps.length - (j > 9 ? 5 : 3)]); px(fx + 1, fy, ramps[2]);
        }
        disc(sx + dx / l * 3 + swing * 0.05, sy + 3, 2, 1.4, ramps[3]);
      }
    }, OL, OH);
  }

  function scene(f, a) {
    C = C || build();
    const bob = Math.round(Math.sin(a * 4) * 0.8);
    blit(C.ring, 0, bob);
    blit(tail("back", a, 96, 14, 67, 14, 1.9, 6), 0, bob);
    blit(tail("front", a, 66, -13, 76, 15.5, 0, 0), 0, bob);
    blit(C.wrap, 0, bob);
    twinkle(f, 6, 30, 92, 6);
    twinkle(f, 22, 134, 36, 5);
    twinkle(f, 38, 140, 100, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_red_scarf_knit_hi;
},
function(){
const cloth_blue_sneakers_hi = (() => {
  // 青いスニーカー　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
  }
  function spline(p, closed = true, k = 8) {
    const out = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  const mask = new Uint8Array(N * N);
  function mPoly(p, v = 1) {
    let a = N, b = 0;
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    for (let y = Math.max(2, Math.floor(a)); y <= Math.min(N - 3, Math.ceil(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], w = p[j];
        if ((u[1] > s) !== (w[1] > s)) xs.push(u[0] + (s - u[1]) * (w[0] - u[0]) / (w[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.ceil(xs[i])); x <= Math.min(N - 3, Math.floor(xs[i + 1])); x++) mask[y * N + x] = v;
      }
    }
  }
  function mEll(cx, cy, rx, ry, v = 1) {
    for (let y = Math.max(2, Math.ceil(cy - ry)); y <= Math.min(N - 3, cy + ry); y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.max(2, Math.ceil(cx - s)); x <= Math.min(N - 3, cx + s); x++) mask[y * N + x] = v;
    }
  }
  // 形(mask)の縁からの距離で丸みを作り、左上光源の陰影を付けて塗る
  const dist = new Float32Array(N * N), high = new Float32Array(N * N), lit = new Float32Array(N * N);
  function part(shape, paint, o = {}) {
    mask.fill(0); shape();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (mask[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const L = { d: o.out ? o.out.d : new Uint32Array(N * N), x0, y0, x1, y1, ol: o.ol ? rgb(o.ol) : 0, oh: o.oh ? rgb(o.oh) : o.ol ? rgb(o.ol) : 0 };
    if (o.out) L.d.fill(0);
    const R = o.r || 7;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      dist[i] = mask[i] ? Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * N + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (!mask[i]) { high[i] = 0; continue; }
      const q = 1 - Math.min(dist[i], R) / R;
      high[i] = R * (o.bulge || 0.55) * Math.sqrt(1 - q * q) + (o.fold ? o.fold(x, y) : 0);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, g = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - N] - high[i + N]) / 2;
      const dot = (-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1);
      const v = 0.14 + 0.76 * clamp(dot) + g * (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55);
      lit[i] = v;
      L.d[i] = paint(x, y, v, dist[i]);
    }
    return L;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  // 既に塗られた画素の上にだけ線を混ぜる（縫い目・しわ・ハイライト）
  function ink(p, color, a = 1, w = 1, dash = 0) {
    const c = rgb(color);
    let run = 0, last = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const u = p[i], v = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(u[0] + (v[0] - u[0]) * s / n), y = Math.round(u[1] + (v[1] - u[1]) * s / n);
        if (y * N + x === last) continue;
        last = y * N + x;
        if (dash && run++ % (dash * 2) >= dash) continue;
        for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) {
          const j = (y + q) * N + x + r;
          if (x + r > 0 && x + r < N - 1 && y + q > 0 && y + q < N - 1 && T[j]) T[j] = mix(T[j], c, a);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) {
      const x = Math.round(x0 + (x1 - x0) * s / n), y = Math.round(y0 + (y1 - y0) * s / n);
      for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) px(x + r, y + q, c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const BLUE = ramp("081044 101a6e 182a9c 2442c6 3664e8 5a8cf8 8cb6ff cadcff");
  const SOLE = ramp("666c94 9298ba bcc2da dce0ee f2f4fc ffffff");
  const RUBBER = ramp("161830 262a48 3a3e62 565c84");
  const OL = "#080c30", OH = "#1a2266";
  let C;

  function mesh(o) {
    return (x, y, v) => tone(BLUE, v + (o || 0) + (x % 3 === 0 && (y + (x % 6 === 0 ? 1 : 0)) % 3 === 0 ? -0.2 : (x + 2) % 3 === 0 && y % 3 === 0 ? 0.1 : 0), x, y);
  }
  function solid(r, o) { return (x, y, v) => tone(r, v + (o || 0), x, y); }
  function stripe(p, w) {
    ink(p.map(q => [q[0], q[1] + w]), "#0a1250", 0.6, 1);
    ink(p, "#ffffff", 1, w);
    ink(p.map(q => [q[0], q[1] + w - 1]), "#c2cae4", 1, 1);
  }
  function lace(p, q) {
    line(p[0], p[1] + 1, q[0], q[1] + 1, rgb("#0a1048"), 3);
    line(p[0], p[1], q[0], q[1], rgb("#ffffff"), 2);
    line(p[0], p[1] + 2, q[0], q[1] + 2, rgb("#b0b8d8"));
  }

  // つま先を左にした1足分。原点は左上
  function shoe(name, dim) {
    const P = p => p.map(q => [q[0] + 30, q[1] + 30]);
    const tread = part(() => mPoly(P([[2, 46], [30, 49], [70, 46], [96, 41], [101, 45], [97, 52], [82, 55], [60, 54], [42, 57], [14, 57], [5, 54]])),
      solid(RUBBER, 0.02), { r: 4, ol: "#06081c" });
    T = tread.d;
    for (let x = 40; x < 122; x += 6) ink([[x, 84], [x + 2, 90]], "#06081c", 0.8, 2);
    T = main;
    const mid = part(() => mPoly(P(spline([[0, 38], [12, 36], [34, 40], [64, 37], [88, 29], [100, 31], [102, 40], [97, 46], [72, 50], [40, 52], [10, 52], [1, 47]]))),
      (x, y, v) => tone(SOLE, v + 0.1 - (y > 76 ? 0.1 : 0) - dim, x, y), { r: 7, bulge: 0.7, ol: "#1c2048", oh: "#3a406c" });
    T = mid.d;
    ink(P(spline([[3, 45], [30, 47], [62, 45], [99, 37]], false)), "#3664e8", 1, 2);
    ink(P(spline([[4, 43], [30, 45], [62, 43], [99, 35]], false)), "#ffffff", 0.9);
    for (let i = 0; i < 6; i++) ink(P([[68 + i * 5, 41 - i], [70 + i * 5, 46 - i]]), "#8c92b4", 0.9);
    T = main;
    const upper = part(() => mPoly(P(spline([[2, 37], [5, 29], [18, 23], [35, 19], [48, 8], [58, 6], [67, 11], [78, 11], [86, 3], [96, 4], [100, 17], [99, 31], [86, 33], [64, 40], [34, 43], [12, 40]]))),
      mesh(-dim), { r: 12, bulge: 0.7, ol: OL, oh: OH });
    const toe = part(() => mPoly(P(spline([[2, 37], [5, 29], [15, 24], [25, 25], [29, 33], [27, 42], [12, 40]]))), solid(BLUE, 0.07 - dim), { r: 7, bulge: 0.8, ol: "#0a1250" });
    T = toe.d;
    ink(P(spline([[8, 29], [17, 27], [23, 29], [26, 36]], false)), "#cadcff", 0.8, 1, 2);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) line(40 + i * 5 + j * 2, 60 + j * 5 - i, 41 + i * 5 + j * 2, 60 + j * 5 - i, rgb("#101a6e"), 2);
    T = main;
    const heel = part(() => mPoly(P([[82, 17], [99, 12], [101, 30], [96, 33], [84, 35], [79, 27]])), solid(BLUE, -0.06 - dim), { r: 5, ol: "#0a1250" });
    T = heel.d;
    ink(P([[84, 19], [96, 15]]), "#8cb6ff", 0.9, 1, 2);
    ink(P([[92, 18], [93, 30]]), "#ffffff", 0.9, 2);
    T = main;
    const hole = part(() => mPoly(P(spline([[66, 11], [74, 7], [84, 7], [88, 11], [82, 16], [72, 16]]))),
      (x, y) => tone(RUBBER, 0.1 + (y - 37) * 0.07, x, y), { r: 3, ol: "#8cb6ff" });
    const pad = part(() => mPoly(P(spline([[64, 11], [71, 16], [82, 17], [90, 9], [95, 3], [99, 7], [93, 16], [83, 22], [70, 21], [62, 15]]))), solid(BLUE, 0.1 - dim), { r: 4, bulge: 0.9, ol: OL });
    const tongue = part(() => mPoly(P(spline([[46, 10], [49, -1], [56, -4], [64, 1], [68, 12], [58, 15]]))), mesh(0.08 - dim), { r: 6, bulge: 0.8, ol: OL, oh: OH });
    const panel = part(() => mPoly(P([[31, 21], [48, 7], [58, 8], [66, 14], [55, 24], [43, 31]])), solid(BLUE, -0.02 - dim), { r: 4, ol: "#0a1250" });
    // 蝶結び
    const loops = [[[95, 34], [85, 24], [79, 26], [81, 34], [88, 38]], [[97, 33], [101, 20], [108, 19], [109, 27], [103, 34]]].map(p => {
      const loop = part(() => mPoly(spline(p)), (x, y, v) => tone(SOLE, v + 0.08 - dim, x, y), { r: 4, bulge: 0.9, ol: "#0a1048" });
      T = loop.d;
      const mx = (p[1][0] + p[2][0] + p[3][0]) / 3, my = (p[1][1] + p[2][1] + p[3][1]) / 3;
      ink([p[0], [mx, my]], "#101a6e", 0.9, 3);
      T = main;
      return loop;
    });
    const knot = part(() => mEll(96, 34, 3.6, 3.2), (x, y, v) => tone(SOLE, v + 0.06, x, y), { r: 3, bulge: 1, ol: "#0a1048" });
    return sheet(name, () => {
      blit(tread); blit(mid); blit(upper); blit(heel); blit(toe); blit(hole); blit(tongue); blit(pad); blit(panel);
      stripe(P(spline([[29, 34], [42, 37], [54, 31], [66, 28], [78, 29], [97, 21]], false)), 3);
      stripe(P(spline([[34, 39], [46, 41], [56, 37], [68, 34], [80, 34], [96, 27]], false)), 2);
      for (let i = 0; i < 4; i++) {
        const x = 68 + i * 8, y = 53 - i * 5;
        disc(x, y - 2, 2, 2, rgb("#cadcff")); disc(x + 9, y + 6, 2, 2, rgb("#cadcff"));
        lace([x, y - 2], [x + 9, y + 6]);
      }
      lace([96, 34], [92, 46]); lace([96, 34], [104, 44]);
      loops.forEach(l => blit(l));
      blit(knot);
    });
  }

  function build() {
    return { back: shoe("back", 0.1), front: shoe("front", 0) };
  }

  function puff(x, y, k) {
    const E = rgb("#6a7096"), F = rgb("#e8ecf8");
    const r = k < 2 ? 3 : k < 4 ? 2.4 : 1.6;
    for (const d of [-1, 1]) {
      const cx = x + d * (5 + k * 2.4), cy = y - k * 0.8;
      const lobes = [[cx, cy - 1, r], [cx - r, cy + 1, r * 0.7], [cx + r, cy + 1, r * 0.8]];
      for (const [i, j, q] of lobes) disc(i, j, q + 1.2, q + 1.2, E);
      for (const [i, j, q] of lobes) disc(i, j, q, q, F);
    }
  }

  function scene(f) {
    C = C || build();
    const t = f % 24;
    const hopA = t < 12 ? Math.sin(t / 12 * Math.PI) : 0;
    const hopB = t >= 12 ? Math.sin((t - 12) / 12 * Math.PI) : 0;
    // 影の代わりに着地のほこり
    if (t >= 12 && t < 18) puff(64, 86, t - 12);
    blit(C.back, -16, -5 - Math.round(10 * hopA), { ang: 0.13 * hopA, px: 82, py: 62, m: 10, shadow: false });
    if (t < 6) puff(88, 139, t);
    blit(C.front, 14, 48 - Math.round(10 * hopB), { ang: 0.13 * hopB, px: 82, py: 62, m: 10 });
    twinkle(f, 6, 120, 30, 6);
    twinkle(f, 20, 26, 100, 5);
    twinkle(f, 36, 134, 76, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_blue_sneakers_hi;
},
function(){
const cloth_wool_gloves_hi = (() => {
  // 灰色の毛糸手袋　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spline(p, closed = true, k = 8) {
    const out = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function mirror(p) { return p.map(q => [164 - q[0], q[1]]); }
  const mask = new Uint8Array(N * N);
  function mPoly(p, v = 1) {
    let a = N, b = 0;
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    for (let y = Math.max(2, Math.floor(a)); y <= Math.min(N - 3, Math.ceil(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], w = p[j];
        if ((u[1] > s) !== (w[1] > s)) xs.push(u[0] + (s - u[1]) * (w[0] - u[0]) / (w[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.ceil(xs[i])); x <= Math.min(N - 3, Math.floor(xs[i + 1])); x++) mask[y * N + x] = v;
      }
    }
  }
  function mEll(cx, cy, rx, ry, v = 1) {
    for (let y = Math.max(2, Math.ceil(cy - ry)); y <= Math.min(N - 3, cy + ry); y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.max(2, Math.ceil(cx - s)); x <= Math.min(N - 3, cx + s); x++) mask[y * N + x] = v;
    }
  }
  function mStroke(p, r0, r1 = r0) {
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= n; s++) {
        const t = s / n, r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
        mEll(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r, r);
      }
    }
  }
  // 形(mask)の縁からの距離で丸みを作り、左上光源の陰影を付けて塗る
  const dist = new Float32Array(N * N), high = new Float32Array(N * N), lit = new Float32Array(N * N);
  function part(shape, paint, o = {}) {
    mask.fill(0); shape();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (mask[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const L = { d: o.out ? o.out.d : new Uint32Array(N * N), x0, y0, x1, y1, ol: o.ol ? rgb(o.ol) : 0, oh: o.oh ? rgb(o.oh) : o.ol ? rgb(o.ol) : 0 };
    if (o.out) L.d.fill(0);
    const R = o.r || 7;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      dist[i] = mask[i] ? Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * N + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (!mask[i]) { high[i] = 0; continue; }
      const q = 1 - Math.min(dist[i], R) / R;
      high[i] = R * (o.bulge || 0.55) * Math.sqrt(1 - q * q) + (o.fold ? o.fold(x, y) : 0);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, g = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - N] - high[i + N]) / 2;
      const dot = (-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1);
      const v = 0.14 + 0.76 * clamp(dot) + g * (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55);
      lit[i] = v;
      L.d[i] = paint(x, y, v, dist[i]);
    }
    return L;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  // 既に塗られた画素の上にだけ線を混ぜる（縫い目・しわ・ハイライト）
  function ink(p, color, a = 1, w = 1, dash = 0) {
    const c = rgb(color);
    let run = 0, last = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const u = p[i], v = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(u[0] + (v[0] - u[0]) * s / n), y = Math.round(u[1] + (v[1] - u[1]) * s / n);
        if (y * N + x === last) continue;
        last = y * N + x;
        if (dash && run++ % (dash * 2) >= dash) continue;
        for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) {
          const j = (y + q) * N + x + r;
          if (x + r > 0 && x + r < N - 1 && y + q > 0 && y + q < N - 1 && T[j]) T[j] = mix(T[j], c, a);
        }
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const WOOL = ramp("464a66 646884 8488a4 a4a8c0 c2c6d8 dcdfea f0f2f8 ffffff");
  const RED = ramp("500614 7c0c20 ac1a2c d22e38 ee5450 ff8a78");
  const OL = "#24263c", OH = "#4a4e6c";
  let C;

  // メリヤス編みのV目と霜降り
  function knit(x, y, v) {
    const k = (x + 600) % 5, m = k <= 2 ? k : 4 - k, p = (y - m + 600) % 4;
    return tone(WOOL, v + (k === 4 ? -0.09 : p === 0 ? 0.08 : p === 3 ? -0.08 : 0) + (hash(x, y) - 0.5) * 0.11, x, y);
  }

  function build() {
    return [-1, 1].map(d => {
      const X = p => d < 0 ? p : mirror(p);
      const cuff = part(() => mPoly(X([[27, 104], [66, 104], [64, 124], [67, 143], [46, 146], [26, 143], [29, 124]])), (x, y, v) => {
        const rib = [0.1, 0.13, -0.02, -0.17][(x + 600) % 4];
        const l = v + rib;
        if ((y >= 113 && y < 118) || (y >= 128 && y < 133)) return tone(RED, l, x, y);
        if (y >= 118 && y < 128) return y >= 121 && y < 125 ? tone(RED, l, x, y) : tone(WOOL, l + 0.26, x, y);
        return tone(WOOL, l - 0.02, x, y);
      }, { r: 8, bulge: 0.55, ol: OL, oh: OH });
      T = cuff.d;
      ink(X([[28, 105], [66, 105]]), "#24263c", 0.8, 2);
      ink(X([[28, 109], [65, 109]]), "#646884", 0.8, 1, 2);
      ink(X([[27, 140], [46, 143], [66, 140]]), "#646884", 0.7, 1, 2);
      T = main;
      return cuff;
    });
  }

  // 手の部分は指の動きに合わせて毎コマ形を作り直す
  function hand(i, d, a) {
    const X = x => d < 0 ? x : 164 - x;
    const fingers = [[34, 72, 27, -0.2], [42.5, 68, 36, -0.07], [53, 68, 39, 0.05], [62.5, 71, 34, 0.18]];
    const tips = fingers.map(([x, y, len, base], k) => {
      const ang = base + 0.15 * Math.sin(a * 4 - k * 0.9 + (d > 0 ? 2.4 : 0));
      return [[X(x), y + 8], [X(x + Math.sin(ang * 0.5) * len * 0.55), y - Math.cos(ang * 0.5) * len * 0.55], [X(x + Math.sin(ang) * len), y - Math.cos(ang) * len]];
    });
    const wag = Math.sin(a * 4 + 1 + (d > 0 ? 2.4 : 0)) * 2;
    const thumb = [[X(56), 98], [X(68), 87], [X(73 + wag * 0.4), 72 + wag]];
    const L = part(() => {
      mPoly(spline([[30, 72], [46, 68], [66, 72], [67, 90], [64, 107], [46, 109], [29, 107], [28, 90]].map(q => [X(q[0]), q[1]]), true, 4));
      for (const p of tips) mStroke(spline(p, false, 4), 4.9, 4.4);
      mStroke(spline(thumb, false, 4), 7, 4.9);
    }, knit, { r: 7, bulge: 0.85, ol: OL, oh: OH, grad: 0.14, out: hands[i] });
    hands[i] = L;
    T = L.d;
    ink(spline([[X(52), 107], [X(55), 92], [X(64), 82], [X(68), 80]], false, 5), "#464a66", 0.75);
    ink(spline([[X(50), 107], [X(53), 91], [X(62), 80]], false, 5), "#ffffff", 0.6);
    for (let k = 0; k < 4; k++) {
      const [p] = tips[k];
      ink([[p[0] - 3, p[1] - 9], [p[0], p[1] - 7], [p[0] + 3, p[1] - 9]], "#646884", 0.55);
    }
    // 甲の雪の結晶
    const cx = X(46), cy = 89;
    for (const [u, v] of [[0, 1], [0.87, 0.5], [0.87, -0.5]]) {
      ink([[cx - u * 9, cy - v * 9], [cx + u * 9, cy + v * 9]], "#ffffff", 1);
      ink([[cx - u * 9 + 1, cy - v * 9 + 1], [cx + u * 9 + 1, cy + v * 9 + 1]], "#8488a4", 0.45);
    }
    for (let k = 0; k < 6; k++) disc(cx + Math.sin(k * Math.PI / 3) * 9, cy + Math.cos(k * Math.PI / 3) * 9, 1.3, 1.3, rgb("#ffffff"));
    disc(cx, cy, 2.2, 2.2, rgb("#d22e38")); px(cx - 1, cy - 1, rgb("#ff8a78"));
    T = main;
    return L;
  }
  const hands = [null, null];

  function scene(f, a) {
    C = C || build();
    [-1, 1].forEach((d, i) => {
      const bob = Math.round(Math.sin(a * 2 + i * Math.PI) * 1.6);
      blit(hand(i, d, a), 0, bob);
      blit(C[i], 0, bob);
    });
    twinkle(f, 8, 82, 42, 7);
    twinkle(f, 24, 20, 62, 5);
    twinkle(f, 40, 146, 56, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_wool_gloves_hi;
},
function(){
const cloth_beret_red_hi = (() => {
  // 赤いベレー帽　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  function spline(p, closed = true, k = 8) {
    const out = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  const mask = new Uint8Array(N * N);
  function mPoly(p, v = 1) {
    let a = N, b = 0;
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    for (let y = Math.max(2, Math.floor(a)); y <= Math.min(N - 3, Math.ceil(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], w = p[j];
        if ((u[1] > s) !== (w[1] > s)) xs.push(u[0] + (s - u[1]) * (w[0] - u[0]) / (w[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.ceil(xs[i])); x <= Math.min(N - 3, Math.floor(xs[i + 1])); x++) mask[y * N + x] = v;
      }
    }
  }
  function mEll(cx, cy, rx, ry, v = 1) {
    for (let y = Math.max(2, Math.ceil(cy - ry)); y <= Math.min(N - 3, cy + ry); y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.max(2, Math.ceil(cx - s)); x <= Math.min(N - 3, cx + s); x++) mask[y * N + x] = v;
    }
  }
  function mStroke(p, r0, r1 = r0) {
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= n; s++) {
        const t = s / n, r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
        mEll(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r, r);
      }
    }
  }
  // 形(mask)の縁からの距離で丸みを作り、左上光源の陰影を付けて塗る
  const dist = new Float32Array(N * N), high = new Float32Array(N * N), lit = new Float32Array(N * N);
  function part(shape, paint, o = {}) {
    mask.fill(0); shape();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (mask[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const L = { d: o.out ? o.out.d : new Uint32Array(N * N), x0, y0, x1, y1, ol: o.ol ? rgb(o.ol) : 0, oh: o.oh ? rgb(o.oh) : o.ol ? rgb(o.ol) : 0 };
    if (o.out) L.d.fill(0);
    const R = o.r || 7;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      dist[i] = mask[i] ? Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * N + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (!mask[i]) { high[i] = 0; continue; }
      const q = 1 - Math.min(dist[i], R) / R;
      high[i] = R * (o.bulge || 0.55) * Math.sqrt(1 - q * q) + (o.fold ? o.fold(x, y) : 0);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, g = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - N] - high[i + N]) / 2;
      const dot = (-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1);
      const v = 0.14 + 0.76 * clamp(dot) + g * (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55);
      lit[i] = v;
      L.d[i] = paint(x, y, v, dist[i]);
    }
    return L;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  // 既に塗られた画素の上にだけ線を混ぜる（縫い目・しわ・ハイライト）
  function ink(p, color, a = 1, w = 1, dash = 0) {
    const c = rgb(color);
    let run = 0, last = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const u = p[i], v = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(u[0] + (v[0] - u[0]) * s / n), y = Math.round(u[1] + (v[1] - u[1]) * s / n);
        if (y * N + x === last) continue;
        last = y * N + x;
        if (dash && run++ % (dash * 2) >= dash) continue;
        for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) {
          const j = (y + q) * N + x + r;
          if (x + r > 0 && x + r < N - 1 && y + q > 0 && y + q < N - 1 && T[j]) T[j] = mix(T[j], c, a);
        }
      }
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const FELT = ramp("300410 56081a 821024 ac1a2e d02a38 ea4644 fc705c ffa288");
  const BAND = ramp("24020c 420616 640c20 881628 ac2834 cc4a48");
  const OL = "#240210", OH = "#50081a";
  let C;

  // フェルトの細かな起毛
  function felt(x, y, v) {
    return tone(FELT, v + (hash(x, y) - 0.5) * 0.13 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.09, x, y);
  }

  function build() {
    const under = part(() => mPoly(spline([[25, 90], [45, 82], [82, 80], [121, 82], [142, 88], [130, 101], [104, 108], [60, 109], [36, 102]])),
      (x, y, v) => tone(BAND, v - 0.2, x, y), { r: 8, ol: OL });
    const band = part(() => mPoly(spline([[42, 96], [62, 101], [82, 102], [104, 100], [124, 94], [125, 107], [112, 115], [82, 119], [54, 117], [42, 110]])),
      (x, y, v) => tone(BAND, v + 0.08 + ((Math.floor((x - 82) * 0.33 + 60) % 2) ? 0.1 : -0.09), x, y), { r: 6, bulge: 0.8, ol: OL, oh: OH });
    T = band.d;
    ink(spline([[43, 101], [62, 106], [82, 107], [104, 105], [124, 99]], false), "#ff8a78", 0.55, 1, 2);
    ink(spline([[43, 110], [62, 115], [82, 116], [104, 113], [123, 107]], false), "#24020c", 0.7, 1, 2);
    T = main;
    const crown = part(() => mPoly(spline([[18, 80], [20, 62], [34, 45], [58, 33], [88, 29], [116, 35], [137, 49], [147, 68], [146, 84], [134, 94], [112, 99], [82, 98], [54, 101], [32, 99], [20, 91]])),
      felt, { r: 30, bulge: 0.75, ol: OL, oh: OH, grad: 0.24, fold: (x, y) => -4.5 * Math.exp(-(((y - 89 + (x - 82) ** 2 * 0.0016) / 4.5) ** 2)) });
    T = crown.d;
    // 6枚はぎの縫い目
    for (const p of [[[86, 35], [60, 45], [38, 62], [28, 84]], [[86, 35], [76, 52], [62, 72], [56, 94]], [[86, 35], [102, 50], [110, 70], [112, 93]], [[86, 35], [112, 40], [130, 56], [140, 80]]]) {
      const c = spline(p, false);
      ink(c, "#56081a", 0.55);
      ink(c.map(q => [q[0] - 1, q[1]]), "#ff9078", 0.3);
      ink(c.map(q => [q[0] + 2, q[1]]), "#56081a", 0.35, 1, 2);
    }
    ink(spline([[36, 58], [48, 47], [64, 40]], false), "#ffc0a8", 0.7, 3);
    ink(spline([[29, 70], [32, 65], [34, 62]], false), "#ffc0a8", 0.7, 3);
    ink(spline([[21, 84], [40, 92], [82, 90], [124, 89], [145, 79]], false), "#420616", 0.45);
    T = main;
    const stem = part(() => mStroke([[85, 36], [87, 28], [89, 22]], 4.6, 4.2), felt, { r: 5, bulge: 1, ol: OL, oh: OH });
    const base = part(() => mEll(86, 35, 8, 3.6), (x, y, v) => tone(FELT, v - 0.05, x, y), { r: 3, ol: OL });
    return sheet("hat", () => {
      blit(under); blit(band); blit(crown); blit(base); blit(stem);
      // 金の星ピン
      const star = part(() => {
        const p = [];
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 4.5 : 10, w = i * Math.PI / 5;
          p.push([119 + Math.sin(w) * r, 78 - Math.cos(w) * r]);
        }
        mPoly(p);
      }, (x, y, v) => rgb(v > 0.75 ? "#fff8c0" : v > 0.55 ? "#ffd848" : v > 0.38 ? "#eaa824" : "#b4700c"), { r: 5, bulge: 1, ol: "#4a2002" });
      blit(star);
    });
  }

  function scene(f, a) {
    C = C || build();
    const ang = -0.085 + 0.085 * Math.sin(a * 2);
    const bob = Math.round(12 + Math.sin(a * 4) * 2.4);
    blit(C, Math.round(2.4 * Math.sin(a * 2)), bob, { ang, px: 82, py: 90, m: 12, shadow: false });
    twinkle(f, 6, 26, 36, 7);
    twinkle(f, 22, 143, 50, 5);
    twinkle(f, 38, 24, 132, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_beret_red_hi;
}
]);
