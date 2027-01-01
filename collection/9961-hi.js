window.pixelBatch("9961-hi",[
function(){
const sport_baseball_helmet_hi = (() => {
  // 青い野球ヘルメット　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = fb;
  let ax0 = N, ay0 = N, ax1 = -1, ay1 = -1;

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wave = (f, p, ph = 0) => Math.sin(f / p * Math.PI * 2 + ph);
  const pulse = (f, at, len) => { const t = ((f - at) % 48 + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y, d = 0.7) {
    const n = r.length - 1;
    const k = Math.floor(t * n + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // 形（内側が負の距離）
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function disc(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const a = u / rx, b = v / ry, q = Math.sqrt(a * a + b * b), k = Math.sqrt(a * a / (rx * rx) + b * b / (ry * ry));
      return k ? q * (q - 1) / k : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const u = x - x0 - t * dx, v = y - y0 - t * dy;
      return Math.sqrt(u * u + v * v) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const n = p.length, e = new Float64Array(n * 6);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + n - 1) % n], ex = r[0] - q[0], ey = r[1] - q[1];
      e.set([q[0], q[1], ex, ey, 1 / (ex * ex + ey * ey || 1), r[1]], i * 6);
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return shape((x, y) => {
      // 外側の離れた点は矩形までの距離で足りる
      const ox = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, oy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
      if (ox > 3 || oy > 3) return ox > oy ? ox : oy;
      let d = 1e9, sign = 1;
      for (let k = 0; k < n * 6; k += 6) {
        const wx = x - e[k], wy = y - e[k + 1], ex = e[k + 2], ey = e[k + 3];
        let t = (wx * ex + wy * ey) * e[k + 4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = wx - ex * t, py = wy - ey * t, q = px * px + py * py;
        if (q < d) d = q;
        if ((e[k + 1] > y) !== (e[k + 5] > y) && wx < wy * ex / ey) sign = -sign;
      }
      return Math.sqrt(d) * sign;
    }, x0, y0, x1, y1);
  }
  // 閉じた点列をなめらかな曲線にする
  function curve(p, k = 3) {
    const out = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let s = 0; s < k; s++) {
        const t = s / k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    return out;
  }
  const blob = p => poly(curve(p));
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || !c) return;
    lay[y * N + x] = c;
    if (x < ax0) ax0 = x;
    if (x > ax1) ax1 = x;
    if (y < ay0) ay0 = y;
    if (y > ay1) ay1 = y;
  }
  function paint(s, shader) {
    const b = s.box, fn = typeof shader === "function";
    const xa = Math.max(1, Math.floor(b[0])), xb = Math.min(N - 2, Math.ceil(b[2]));
    const ya = Math.max(1, Math.floor(b[1])), yb = Math.min(N - 2, Math.ceil(b[3]));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s(x + 0.5, y + 0.5);
        if (d <= 0) put(x, y, fn ? shader(x, y, -d, s) : shader);
      }
    }
  }
  // 左上光源の丸み付き陰影
  function vol(r, depth, o = {}) {
    const { gx = 0, gy = 0, rad = 0, tex, spec = 0, bias = 0, dith = 0.7 } = o;
    return (x, y, d, s) => {
      const px = x + 0.5, py = y + 0.5;
      const q = d >= depth ? 1 : d / depth;
      let nx = 0, ny = 0;
      if (q < 1) {
        const a = s(px + 1, py) + d, b = s(px, py + 1) + d;
        const k = (1 - q) / (Math.sqrt(a * a + b * b) || 1);
        nx = a * k; ny = b * k;
      }
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let t = 0.12 + 0.72 * (nx * -0.48 + ny * -0.62 + nz * 0.62) + bias;
      if (rad) t -= ((px - gx) * 0.6 + (py - gy) * 0.8) / rad * 0.24;
      if (q < 0.25 && nx * 0.6 + ny * 0.8 > 0.5) t += 0.18;
      if (spec && nx * -0.27 + ny * -0.35 + nz * 0.9 > spec) return r[r.length - 1];
      if (tex) t += tex(x, y);
      return tone(r, t, x, y, dith);
    };
  }
  // 部品を重ねる（下の絵と接する所に輪郭、必要なら影）
  function part(draw, line = INK, shade = 0) {
    draw();
    if (ax1 < 0) return;
    if (shade) {
      for (let y = ay0; y <= Math.min(N - 2, ay1 + shade); y++) {
        for (let x = ax0; x <= Math.min(N - 2, ax1 + shade); x++) {
          const i = y * N + x;
          if (!lay[i] && dst[i] && lay[i - shade * N - (shade >> 1)]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    for (let y = Math.max(1, ay0 - 1); y <= Math.min(N - 2, ay1 + 1); y++) {
      for (let x = Math.max(1, ax0 - 1); x <= Math.min(N - 2, ax1 + 1); x++) {
        const i = y * N + x;
        if (lay[i]) dst[i] = lay[i];
        else if (line && dst[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) dst[i] = line;
      }
    }
    for (let y = ay0; y <= ay1; y++) lay.fill(0, y * N + ax0, y * N + ax1 + 1);
    ax0 = N; ay0 = N; ax1 = -1; ay1 = -1;
  }
  const add = (s, shader, line, shade) => part(() => paint(s, shader), line, shade);
  // すでに塗った所にだけ描く細部
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && dst[y * N + x]) dst[y * N + x] = c;
  }
  function stroke(p, c, w = 1) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) dot(x + u, y + v, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const p = [];
    for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    stroke(p, c, w);
  }
  function spark(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const m = Math.floor(r / 3);
      for (let k = -r; k <= r; k++) { const v = Math.abs(k) > r * 0.6 ? c : WHITE; put(x + k, y, v); put(x, y + k, v); }
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) if (Math.abs(i) + Math.abs(j) <= m + 1) put(x + i, y + j, Math.abs(i) + Math.abs(j) > m ? c : WHITE);
    });
  }
  // 描いた絵を部品として保存し、動かして貼る
  function sprite(draw) {
    const prev = dst, buf = new Uint32Array(N * N);
    dst = buf; draw(); dst = prev;
    const idx = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      idx.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, idx: Int32Array.from(idx), box: [x0, y0, x1, y1] };
  }
  function twice(s) {
    const M = N * 2, out = new Uint32Array(M * M), b = s.buf;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x, p = b[i], a = b[i - N], r = b[i + 1], l = b[i - 1], d = b[i + N], o = y * 2 * M + x * 2;
        out[o] = l === a && l !== d && a !== r ? a : p;
        out[o + 1] = a === r && a !== l && r !== d ? r : p;
        out[o + M] = d === l && d !== r && l !== a ? l : p;
        out[o + M + 1] = r === d && r !== a && d !== l ? d : p;
      }
    }
    return out;
  }
  // 支点(px,py)まわりに回転・伸縮して貼る
  function spin(s, px, py, ang, dx = 0, dy = 0, sx = 1, sy = 1, line = INK, shade = 0) {
    if (!s.big) s.big = twice(s);
    const c = Math.cos(ang), n = Math.sin(ang), b = s.box;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [u, v] of [[b[0], b[1]], [b[2] + 1, b[1]], [b[0], b[3] + 1], [b[2] + 1, b[3] + 1]]) {
      const X = px + dx + (u - px) * sx * c - (v - py) * sy * n, Y = py + dy + (u - px) * sx * n + (v - py) * sy * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    part(() => {
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
        for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
          const X = x + 0.5 - px - dx, Y = y + 0.5 - py - dy;
          const u = px + (X * c + Y * n) / sx, v = py + (Y * c - X * n) / sy;
          if (u >= 0 && v >= 0 && u < N && v < N) put(x, y, s.big[Math.floor(v * 2) * N * 2 + Math.floor(u * 2)]);
        }
      }
    }, line, shade);
  }
  // 斜めに走る光の帯（部品の形の上だけ）
  function gleam(s, pos, dx = 0, dy = 0, w = 6, k = 0.55) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (const i of s.idx) {
      const x = i % N, y = (i / N) | 0, d = x + y * 0.6 - pos;
      if (d < -w || d > w + 7) continue;
      if (d > w && d < w + 4) continue;
      const j = (y + dy) * N + x + dx, c = dst[j];
      if (!c || (c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 170) continue;
      dst[j] = mix(c, WHITE, d > w ? k * 0.7 : Math.abs(d) < w * 0.45 ? k : k * 0.55);
    }
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        screen[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N] ? INK : 0);
      }
    }
    for (let y = N - 2; y > 2; y--) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!screen[i] && screen[i - N] === INK && fb[i - N * 2]) screen[i] = INK;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const BL = ramp("0d1650 131f72 1a309a 2148c4 2a68e4 3c8cfa 6cb2ff aedcff eaf8ff");
  const PAD = ramp("100e1e 1c192e 2b2844 3f3b5e 58537c 7a759c");
  const SV = ramp("3a3e58 6a7090 a8aecb e2e6f4 ffffff");
  function build() {
    const body = sprite(() => {
      // 後ろ側の内張り
      add(blob([[94,78],[126,76],[124,92],[108,108],[90,106]]), vol(PAD, 9, { tex: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.18 }));
      const shell = blob([[25,92],[21,70],[27,49],[42,32],[62,22],[86,19],[108,25],[123,39],[131,57],[133,76],[113,80],[103,82],[99,98],[92,114],[80,125],[65,127],[53,120],[46,104],[42,96],[32,98]]);
      add(shell, vol(BL, 36, { gx: 76, gy: 70, rad: 62, spec: 0.994, bias: -0.02 }), INK);
      // 成型リブ
      stroke([[30,70],[35,52],[48,38],[68,29],[90,28],[108,34],[121,47],[126,62]], BL[6], 2);
      stroke([[32,71],[37,54],[50,41],[69,32],[90,31],[106,37],[118,49],[123,62]], BL[2], 2);
      // 通気口
      for (const [x0, y0, x1, y1] of [[56,44,68,39],[79,37,92,38],[101,43,112,52]]) {
        add(cap(x0, y0, x1, y1, 3.4), vol(PAD, 4, { bias: -0.2 }), BL[1]);
        stroke([[x0, y0 + 5], [x1, y1 + 5]], BL[6]);
      }
      // 耳あての台座と穴
      add(disc(70, 99, 20, 21), vol(BL, 7, { bias: 0.04, spec: 0.99 }), BL[1], 2);
      add(disc(70, 99, 11, 12), vol(PAD, 5, { bias: -0.1 }), BL[0]);
      add(disc(71, 100, 7, 8), vol(ramp("07060f 100e1e 1c192e"), 6), PAD[3]);
      arc(70, 99, 15, 16, 2.7, 4.5, BL[7], 2);
      arc(70, 99, 15, 16, -0.3, 1.5, BL[1], 2);
      // ふちのゴム
      stroke([[26,91],[34,96],[43,95],[47,104],[54,118],[65,124],[79,122],[90,112],[97,97],[100,81],[114,78],[131,74]], PAD[2], 3);
      stroke([[27,90],[34,94],[43,93],[49,103],[55,115],[66,121],[78,119],[88,110],[94,96],[98,79],[113,76],[130,72]], BL[5]);
      // つば
      add(poly(curve([[102,81],[114,84],[132,87],[146,89],[141,96],[126,96],[108,93]])), vol(BL, 5, { bias: -0.34 }), INK);
      add(poly(curve([[103,66],[120,65],[138,70],[150,78],[153,86],[146,90],[132,87],[114,83],[101,81]])), vol(BL, 7, { bias: 0.06, gx: 124, gy: 76, rad: 30, spec: 0.992 }), INK, 2);
      stroke([[108,69],[122,69],[136,73],[146,79]], BL[7], 2);
      stroke([[108,80],[122,82],[138,86],[148,86]], BL[3]);
      for (const [x, y] of [[42,84],[108,73],[31,82]]) {
        add(disc(x, y, 3.6), vol(SV, 3), BL[0]);
        dot(x - 1, y - 1, WHITE);
      }
      // 光沢
      arc(73, 72, 43, 43, 3.45, 4.15, BL[7], 3);
      arc(73, 72, 43, 43, 3.6, 4.0, WHITE, 2);
      add(disc(42, 66, 2.6, 4, 0.5), WHITE, BL[6]);
      arc(76, 72, 50, 48, 0.2, 0.55, BL[5], 2);
    });
    return { body };
  }
  function scene(f, S) {
    const dy = 8 + wave(f, 24) * 2.4, a = wave(f, 48) * 0.07;
    spin(S.body, 80, 76, a, -5, dy);
    if (f >= 6 && f < 34) gleam(S.body, 10 + (f - 6) * 7.5, -5, dy, 7, 0.62);
    spark(134, 38, 8 * pulse(f, 26, 14));
    spark(26, 130, 5.5 * pulse(f, 40, 12), col("8cd2ff"));
    spark(122, 128, 4 * pulse(f, 4, 10), col("8cd2ff"));
  }

  let parts = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    fb.fill(0);
    scene(f, parts);
    return finish();
  };
})();
return sport_baseball_helmet_hi;
},
function(){
const sport_soccer_shoes_hi = (() => {
  // 青いサッカー靴　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = fb;
  let ax0 = N, ay0 = N, ax1 = -1, ay1 = -1;

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wave = (f, p, ph = 0) => Math.sin(f / p * Math.PI * 2 + ph);
  const pulse = (f, at, len) => { const t = ((f - at) % 48 + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y, d = 0.7) {
    const n = r.length - 1;
    const k = Math.floor(t * n + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // 形（内側が負の距離）
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function disc(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const a = u / rx, b = v / ry, q = Math.sqrt(a * a + b * b), k = Math.sqrt(a * a / (rx * rx) + b * b / (ry * ry));
      return k ? q * (q - 1) / k : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const u = x - x0 - t * dx, v = y - y0 - t * dy;
      return Math.sqrt(u * u + v * v) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function rbox(x0, y0, x1, y1, r = 0) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r;
    return shape((x, y) => {
      const qx = Math.abs(x - cx) - hx, qy = Math.abs(y - cy) - hy;
      const a = qx > 0 ? qx : 0, b = qy > 0 ? qy : 0;
      return Math.sqrt(a * a + b * b) + Math.min(Math.max(qx, qy), 0) - r;
    }, x0, y0, x1, y1);
  }
  function poly(p) {
    const n = p.length, e = new Float64Array(n * 6);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + n - 1) % n], ex = r[0] - q[0], ey = r[1] - q[1];
      e.set([q[0], q[1], ex, ey, 1 / (ex * ex + ey * ey || 1), r[1]], i * 6);
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return shape((x, y) => {
      // 外側の離れた点は矩形までの距離で足りる
      const ox = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, oy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
      if (ox > 3 || oy > 3) return ox > oy ? ox : oy;
      let d = 1e9, sign = 1;
      for (let k = 0; k < n * 6; k += 6) {
        const wx = x - e[k], wy = y - e[k + 1], ex = e[k + 2], ey = e[k + 3];
        let t = (wx * ex + wy * ey) * e[k + 4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = wx - ex * t, py = wy - ey * t, q = px * px + py * py;
        if (q < d) d = q;
        if ((e[k + 1] > y) !== (e[k + 5] > y) && wx < wy * ex / ey) sign = -sign;
      }
      return Math.sqrt(d) * sign;
    }, x0, y0, x1, y1);
  }
  // 閉じた点列をなめらかな曲線にする
  function curve(p, k = 3) {
    const out = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let s = 0; s < k; s++) {
        const t = s / k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    return out;
  }
  const blob = p => poly(curve(p));
  const both = (a, b) => shape((x, y) => Math.max(a(x, y), b(x, y)),
    Math.max(a.box[0], b.box[0]), Math.max(a.box[1], b.box[1]), Math.min(a.box[2], b.box[2]), Math.min(a.box[3], b.box[3]));
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || !c) return;
    lay[y * N + x] = c;
    if (x < ax0) ax0 = x;
    if (x > ax1) ax1 = x;
    if (y < ay0) ay0 = y;
    if (y > ay1) ay1 = y;
  }
  function paint(s, shader) {
    const b = s.box, fn = typeof shader === "function";
    const xa = Math.max(1, Math.floor(b[0])), xb = Math.min(N - 2, Math.ceil(b[2]));
    const ya = Math.max(1, Math.floor(b[1])), yb = Math.min(N - 2, Math.ceil(b[3]));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s(x + 0.5, y + 0.5);
        if (d <= 0) put(x, y, fn ? shader(x, y, -d, s) : shader);
      }
    }
  }
  // 左上光源の丸み付き陰影
  function vol(r, depth, o = {}) {
    const { gx = 0, gy = 0, rad = 0, tex, spec = 0, bias = 0, dith = 0.7 } = o;
    return (x, y, d, s) => {
      const px = x + 0.5, py = y + 0.5;
      const q = d >= depth ? 1 : d / depth;
      let nx = 0, ny = 0;
      if (q < 1) {
        const a = s(px + 1, py) + d, b = s(px, py + 1) + d;
        const k = (1 - q) / (Math.sqrt(a * a + b * b) || 1);
        nx = a * k; ny = b * k;
      }
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let t = 0.12 + 0.72 * (nx * -0.48 + ny * -0.62 + nz * 0.62) + bias;
      if (rad) t -= ((px - gx) * 0.6 + (py - gy) * 0.8) / rad * 0.24;
      if (q < 0.25 && nx * 0.6 + ny * 0.8 > 0.5) t += 0.18;
      if (spec && nx * -0.27 + ny * -0.35 + nz * 0.9 > spec) return r[r.length - 1];
      if (tex) t += tex(x, y);
      return tone(r, t, x, y, dith);
    };
  }
  // 部品を重ねる（下の絵と接する所に輪郭、必要なら影）
  function part(draw, line = INK, shade = 0) {
    draw();
    if (ax1 < 0) return;
    if (shade) {
      for (let y = ay0; y <= Math.min(N - 2, ay1 + shade); y++) {
        for (let x = ax0; x <= Math.min(N - 2, ax1 + shade); x++) {
          const i = y * N + x;
          if (!lay[i] && dst[i] && lay[i - shade * N - (shade >> 1)]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    for (let y = Math.max(1, ay0 - 1); y <= Math.min(N - 2, ay1 + 1); y++) {
      for (let x = Math.max(1, ax0 - 1); x <= Math.min(N - 2, ax1 + 1); x++) {
        const i = y * N + x;
        if (lay[i]) dst[i] = lay[i];
        else if (line && dst[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) dst[i] = line;
      }
    }
    for (let y = ay0; y <= ay1; y++) lay.fill(0, y * N + ax0, y * N + ax1 + 1);
    ax0 = N; ay0 = N; ax1 = -1; ay1 = -1;
  }
  const add = (s, shader, line, shade) => part(() => paint(s, shader), line, shade);
  // すでに塗った所にだけ描く細部
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && dst[y * N + x]) dst[y * N + x] = c;
  }
  function stroke(p, c, w = 1) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) dot(x + u, y + v, c);
      }
    }
  }
  function spark(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const m = Math.floor(r / 3);
      for (let k = -r; k <= r; k++) { const v = Math.abs(k) > r * 0.6 ? c : WHITE; put(x + k, y, v); put(x, y + k, v); }
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) if (Math.abs(i) + Math.abs(j) <= m + 1) put(x + i, y + j, Math.abs(i) + Math.abs(j) > m ? c : WHITE);
    });
  }
  // 描いた絵を部品として保存し、動かして貼る
  function sprite(draw) {
    const prev = dst, buf = new Uint32Array(N * N);
    dst = buf; draw(); dst = prev;
    const idx = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      idx.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, idx: Int32Array.from(idx), box: [x0, y0, x1, y1] };
  }
  function twice(s) {
    const M = N * 2, out = new Uint32Array(M * M), b = s.buf;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x, p = b[i], a = b[i - N], r = b[i + 1], l = b[i - 1], d = b[i + N], o = y * 2 * M + x * 2;
        out[o] = l === a && l !== d && a !== r ? a : p;
        out[o + 1] = a === r && a !== l && r !== d ? r : p;
        out[o + M] = d === l && d !== r && l !== a ? l : p;
        out[o + M + 1] = r === d && r !== a && d !== l ? d : p;
      }
    }
    return out;
  }
  // 支点(px,py)まわりに回転・伸縮して貼る
  function spin(s, px, py, ang, dx = 0, dy = 0, sx = 1, sy = 1, line = INK, shade = 0) {
    if (!s.big) s.big = twice(s);
    const c = Math.cos(ang), n = Math.sin(ang), b = s.box;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [u, v] of [[b[0], b[1]], [b[2] + 1, b[1]], [b[0], b[3] + 1], [b[2] + 1, b[3] + 1]]) {
      const X = px + dx + (u - px) * sx * c - (v - py) * sy * n, Y = py + dy + (u - px) * sx * n + (v - py) * sy * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    part(() => {
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
        for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
          const X = x + 0.5 - px - dx, Y = y + 0.5 - py - dy;
          const u = px + (X * c + Y * n) / sx, v = py + (Y * c - X * n) / sy;
          if (u >= 0 && v >= 0 && u < N && v < N) put(x, y, s.big[Math.floor(v * 2) * N * 2 + Math.floor(u * 2)]);
        }
      }
    }, line, shade);
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        screen[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N] ? INK : 0);
      }
    }
    for (let y = N - 2; y > 2; y--) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!screen[i] && screen[i - N] === INK && fb[i - N * 2]) screen[i] = INK;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const LM = ramp("1e4210 2e6414 46901a 66ba1e 90dc28 bcf43c e0fc78 f8ffc4");
  const BL = ramp("101c58 182e88 2048b8 2c6cdc 4896f8 84c2ff c8e6ff");
  const SOLE = ramp("1a1c36 2c3052 464c74 6a72a0 9aa2c8 ccd2ea ffffff");
  const DARK = ramp("0e0c1c 1a1830 2a2846 3c3a5e");
  const knit = (x, y) => (((x + y * 2) % 5 === 0) ? -0.09 : 0) + (noise(x * 0.6, y * 0.6) - 0.5) * 0.07;
  function boot(ox, oy) {
    const p = a => a.map(q => [ox + q[0] * 1.1, oy + q[1] * 1.1]);
    const at = (x, y) => [ox + x * 1.1, oy + y * 1.1];
    return sprite(() => {
      // スタッド
      for (const x of [9, 23, 59, 74, 88]) {
        add(poly(p([[x,50],[x+11,50],[x+8.5,60],[x+2.5,60]])), vol(SOLE, 3, { bias: -0.06 }), INK);
        stroke([at(x + 3.5, 54), at(x + 4, 58)], SOLE[5]);
      }
      const upper = blob(p([[5,40],[3,24],[7,9],[14,5],[22,11],[32,16],[40,9],[49,5],[57,11],[64,20],[78,25],[93,30],[102,37],[103,44],[92,48],[60,48],[30,48],[9,47]]));
      add(upper, vol(LM, 15, { gx: ox + 55, gy: oy + 28, rad: 55, tex: knit, spec: 0.995 }), INK);
      // かかと・つま先の青い切り替え
      add(both(upper, blob(p([[-4,14],[10,18],[18,30],[20,44],[16,52],[-4,52]]))), vol(BL, 9), BL[0]);
      add(both(upper, blob(p([[84,28],[110,28],[112,52],[80,52],[88,42]]))), vol(BL, 9, { bias: 0.04, spec: 0.992 }), BL[0]);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const q = at(88 + i * 3.4 + j, 37 + j * 3.4); dot(q[0], q[1], BL[5]); }
      // 流線ライン
      add(both(upper, blob(p([[16,38],[30,27],[46,30],[66,41],[86,44],[60,46],[42,39],[30,37],[20,45]]))), vol(BL, 5, { bias: 0.08 }), LM[1]);
      add(both(upper, poly(p([[26,45],[40,39],[52,45],[44,46],[39,43],[32,47]]))), vol(ramp("b8c4ec e0e8ff ffffff"), 3), BL[1]);
      stroke(p([[19,36],[31,26],[46,28],[66,38],[82,41]]), WHITE);
      // 縫い目
      for (let i = 0; i < 15; i++) { const q = at(20 + i * 4.6, 45.5); stroke([q, [q[0] + 2, q[1]]], LM[6]); }
      // 履き口
      add(blob(p([[8,9],[14,8],[22,14],[31,19],[24,21],[14,16]])), vol(DARK, 5), BL[2]);
      stroke(p([[7,9],[13,4],[22,10],[32,15],[39,10]]), BL[3], 3);
      stroke(p([[8,8],[13,5],[22,11],[31,15]]), BL[5]);
      // ベロ
      add(blob(p([[37,12],[45,3],[54,6],[60,18],[50,20],[41,18]])), vol(LM, 6, { bias: 0.08, tex: knit }), INK, 1);
      add(rbox(at(46, 6)[0], at(46, 6)[1], at(53, 11)[0], at(53, 11)[1], 2), vol(BL, 2), BL[0]);
      // 靴ひも
      for (let i = 0; i < 5; i++) {
        const x = 40 + i * 7.6, y = 16 + i * 2.6;
        add(cap(...at(x, y + 7), ...at(x + 8, y), 1.7), vol(SOLE, 2, { bias: 0.3 }), LM[1]);
        add(cap(...at(x + 1, y), ...at(x + 8, y + 7), 1.3), vol(SOLE, 2, { bias: 0.18 }), LM[1]);
      }
      add(disc(...at(41, 17), 4, 2.6, -0.6), vol(SOLE, 2, { bias: 0.3 }), LM[0]);
      // 靴底
      const sole = blob(p([[4,45],[30,48],[66,48],[94,47],[104,42],[104,49],[96,54],[66,53],[38,55],[10,54],[4,51]]));
      add(sole, vol(SOLE, 5, { bias: -0.05 }), INK, 2);
      stroke(p([[7,47.5],[30,50],[66,50],[94,49],[101,45.5]]), SOLE[6], 2);
      stroke(p([[10,52],[38,53],[66,51.5],[94,52]]), BL[3], 2);
    });
  }
  function build() {
    return { boot: boot(13, 25) };
  }
  function scene(f, S) {
    const ha = Math.max(0, wave(f, 24)) * 11, hb = Math.max(0, wave(f, 24, Math.PI)) * 11;
    spin(S.boot, 24, 68, -ha * 0.009, 0, -ha);
    spin(S.boot, 24, 68, -hb * 0.009, 22, 60 - hb);
    for (const [at, x, y] of [[12, 36, 95], [0, 27, 145]]) {
      const t = (f - at + 48) % 24;
      if (t < 7) {
        for (const [dx, dy, r] of [[-t * 1.7, -t * 0.6, 5], [-9 - t * 1.4, 2, 3.4], [7 - t, -2 - t, 2.6]]) {
          add(disc(x + dx, y + dy, r - t * 0.45), vol(ramp("9aa0c0 c2c8e0 e4e8f6 ffffff"), 4), col("5c6088"));
        }
      }
    }
    spark(141, 40, 8 * pulse(f, 6, 12));
    spark(18, 100, 6 * pulse(f, 20, 12), col("8cd2ff"));
    spark(146, 78, 5 * pulse(f, 34, 11), col("c8fa52"));
  }

  let parts = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    fb.fill(0);
    scene(f, parts);
    return finish();
  };
})();
return sport_soccer_shoes_hi;
},
function(){
const sport_badminton_birdie_hi = (() => {
  // 白い羽根シャトル　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = fb;
  let ax0 = N, ay0 = N, ax1 = -1, ay1 = -1;

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wave = (f, p, ph = 0) => Math.sin(f / p * Math.PI * 2 + ph);
  const pulse = (f, at, len) => { const t = ((f - at) % 48 + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y, d = 0.7) {
    const n = r.length - 1;
    const k = Math.floor(t * n + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // 形（内側が負の距離）
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function disc(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const a = u / rx, b = v / ry, q = Math.sqrt(a * a + b * b), k = Math.sqrt(a * a / (rx * rx) + b * b / (ry * ry));
      return k ? q * (q - 1) / k : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const u = x - x0 - t * dx, v = y - y0 - t * dy;
      return Math.sqrt(u * u + v * v) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const n = p.length, e = new Float64Array(n * 6);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + n - 1) % n], ex = r[0] - q[0], ey = r[1] - q[1];
      e.set([q[0], q[1], ex, ey, 1 / (ex * ex + ey * ey || 1), r[1]], i * 6);
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return shape((x, y) => {
      // 外側の離れた点は矩形までの距離で足りる
      const ox = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, oy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
      if (ox > 3 || oy > 3) return ox > oy ? ox : oy;
      let d = 1e9, sign = 1;
      for (let k = 0; k < n * 6; k += 6) {
        const wx = x - e[k], wy = y - e[k + 1], ex = e[k + 2], ey = e[k + 3];
        let t = (wx * ex + wy * ey) * e[k + 4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = wx - ex * t, py = wy - ey * t, q = px * px + py * py;
        if (q < d) d = q;
        if ((e[k + 1] > y) !== (e[k + 5] > y) && wx < wy * ex / ey) sign = -sign;
      }
      return Math.sqrt(d) * sign;
    }, x0, y0, x1, y1);
  }
  // 閉じた点列をなめらかな曲線にする
  function curve(p, k = 3) {
    const out = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let s = 0; s < k; s++) {
        const t = s / k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    return out;
  }
  const join = (...s) => shape((x, y) => { let d = 1e9; for (const f of s) d = Math.min(d, f(x, y)); return d; },
    Math.min(...s.map(f => f.box[0])), Math.min(...s.map(f => f.box[1])), Math.max(...s.map(f => f.box[2])), Math.max(...s.map(f => f.box[3])));
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || !c) return;
    lay[y * N + x] = c;
    if (x < ax0) ax0 = x;
    if (x > ax1) ax1 = x;
    if (y < ay0) ay0 = y;
    if (y > ay1) ay1 = y;
  }
  function paint(s, shader) {
    const b = s.box, fn = typeof shader === "function";
    const xa = Math.max(1, Math.floor(b[0])), xb = Math.min(N - 2, Math.ceil(b[2]));
    const ya = Math.max(1, Math.floor(b[1])), yb = Math.min(N - 2, Math.ceil(b[3]));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s(x + 0.5, y + 0.5);
        if (d <= 0) put(x, y, fn ? shader(x, y, -d, s) : shader);
      }
    }
  }
  // 左上光源の丸み付き陰影
  function vol(r, depth, o = {}) {
    const { gx = 0, gy = 0, rad = 0, tex, spec = 0, bias = 0, dith = 0.7 } = o;
    return (x, y, d, s) => {
      const px = x + 0.5, py = y + 0.5;
      const q = d >= depth ? 1 : d / depth;
      let nx = 0, ny = 0;
      if (q < 1) {
        const a = s(px + 1, py) + d, b = s(px, py + 1) + d;
        const k = (1 - q) / (Math.sqrt(a * a + b * b) || 1);
        nx = a * k; ny = b * k;
      }
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let t = 0.12 + 0.72 * (nx * -0.48 + ny * -0.62 + nz * 0.62) + bias;
      if (rad) t -= ((px - gx) * 0.6 + (py - gy) * 0.8) / rad * 0.24;
      if (q < 0.25 && nx * 0.6 + ny * 0.8 > 0.5) t += 0.18;
      if (spec && nx * -0.27 + ny * -0.35 + nz * 0.9 > spec) return r[r.length - 1];
      if (tex) t += tex(x, y);
      return tone(r, t, x, y, dith);
    };
  }
  // 部品を重ねる（下の絵と接する所に輪郭、必要なら影）
  function part(draw, line = INK, shade = 0) {
    draw();
    if (ax1 < 0) return;
    if (shade) {
      for (let y = ay0; y <= Math.min(N - 2, ay1 + shade); y++) {
        for (let x = ax0; x <= Math.min(N - 2, ax1 + shade); x++) {
          const i = y * N + x;
          if (!lay[i] && dst[i] && lay[i - shade * N - (shade >> 1)]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    for (let y = Math.max(1, ay0 - 1); y <= Math.min(N - 2, ay1 + 1); y++) {
      for (let x = Math.max(1, ax0 - 1); x <= Math.min(N - 2, ax1 + 1); x++) {
        const i = y * N + x;
        if (lay[i]) dst[i] = lay[i];
        else if (line && dst[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) dst[i] = line;
      }
    }
    for (let y = ay0; y <= ay1; y++) lay.fill(0, y * N + ax0, y * N + ax1 + 1);
    ax0 = N; ay0 = N; ax1 = -1; ay1 = -1;
  }
  const add = (s, shader, line, shade) => part(() => paint(s, shader), line, shade);
  // すでに塗った所にだけ描く細部
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && dst[y * N + x]) dst[y * N + x] = c;
  }
  function stroke(p, c, w = 1) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) dot(x + u, y + v, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const p = [];
    for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    stroke(p, c, w);
  }
  function spark(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const m = Math.floor(r / 3);
      for (let k = -r; k <= r; k++) { const v = Math.abs(k) > r * 0.6 ? c : WHITE; put(x + k, y, v); put(x, y + k, v); }
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) if (Math.abs(i) + Math.abs(j) <= m + 1) put(x + i, y + j, Math.abs(i) + Math.abs(j) > m ? c : WHITE);
    });
  }
  // 描いた絵を部品として保存し、動かして貼る
  function sprite(draw) {
    const prev = dst, buf = new Uint32Array(N * N);
    dst = buf; draw(); dst = prev;
    const idx = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      idx.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, idx: Int32Array.from(idx), box: [x0, y0, x1, y1] };
  }
  function twice(s) {
    const M = N * 2, out = new Uint32Array(M * M), b = s.buf;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x, p = b[i], a = b[i - N], r = b[i + 1], l = b[i - 1], d = b[i + N], o = y * 2 * M + x * 2;
        out[o] = l === a && l !== d && a !== r ? a : p;
        out[o + 1] = a === r && a !== l && r !== d ? r : p;
        out[o + M] = d === l && d !== r && l !== a ? l : p;
        out[o + M + 1] = r === d && r !== a && d !== l ? d : p;
      }
    }
    return out;
  }
  // 支点(px,py)まわりに回転・伸縮して貼る
  function spin(s, px, py, ang, dx = 0, dy = 0, sx = 1, sy = 1, line = INK, shade = 0) {
    if (!s.big) s.big = twice(s);
    const c = Math.cos(ang), n = Math.sin(ang), b = s.box;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [u, v] of [[b[0], b[1]], [b[2] + 1, b[1]], [b[0], b[3] + 1], [b[2] + 1, b[3] + 1]]) {
      const X = px + dx + (u - px) * sx * c - (v - py) * sy * n, Y = py + dy + (u - px) * sx * n + (v - py) * sy * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    part(() => {
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
        for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
          const X = x + 0.5 - px - dx, Y = y + 0.5 - py - dy;
          const u = px + (X * c + Y * n) / sx, v = py + (Y * c - X * n) / sy;
          if (u >= 0 && v >= 0 && u < N && v < N) put(x, y, s.big[Math.floor(v * 2) * N * 2 + Math.floor(u * 2)]);
        }
      }
    }, line, shade);
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        screen[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N] ? INK : 0);
      }
    }
    for (let y = N - 2; y > 2; y--) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!screen[i] && screen[i - N] === INK && fb[i - N * 2]) screen[i] = INK;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const FE = ramp("6c6e96 8e92b8 b2b8d6 d2d8ee e8ecf8 f8f9ff ffffff");
  const BACK = ramp("45466c 5a5c86 72769e 8c92b8 a8aecc");
  const CORK = ramp("7e7686 a8a0ac cec8cc e8e4e0 f8f5ee ffffff");
  const GR = ramp("0c3a30 12604a 1c8a62 30b47c 6cdca0 c0fad8");
  // 軸方向u・横方向vを画面座標へ
  const T = (u, v) => [45 + (u + v) * 0.7071, 119 + (v - u) * 0.7071];
  const P = a => a.map(q => T(q[0], q[1]));
  function feather(u1, v1, w, r, edge, barb) {
    const u0 = 20, v0 = v1 * 0.24;
    const c = t => [u0 + (u1 - u0) * t, v0 + (v1 - v0) * t];
    const prof = [[0.34,0.5],[0.46,0.42],[0.56,0.68],[0.7,0.92],[0.83,1],[0.93,0.9],[0.99,0.55]];
    const left = prof.map(([t, k]) => { const q = c(t); return [q[0], q[1] - w * k]; });
    const right = prof.map(([t, k]) => { const q = c(t); return [q[0], q[1] + w * k]; });
    const pts = P(left.concat([c(1.015)], right.reverse()));
    add(poly(pts), vol(r, 4.5, { gx: 95, gy: 65, rad: 60, tex: (x, y) => (noise((x - y) * 0.55, (x + y) * 0.12) - 0.5) * 0.14 }), edge);
    for (let t = 0.42; t < 0.9; t += 0.085) {
      const a = c(t), m = c(Math.min(1, t + 0.1)), k = w * Math.min(1, (t - 0.28) * 1.7) * 0.8;
      stroke(P([a, [m[0], m[1] - k]]), barb);
      stroke(P([a, [m[0], m[1] + k]]), barb);
    }
    stroke(P([[u0 - 2, v0], c(0.93)]), CORK[3], 2);
    stroke(P([[u0, v0 + 1.6], c(0.75)]), CORK[1]);
    stroke(P([[u0, v0 - 0.6], c(0.6)]), CORK[5]);
  }
  function build() {
    const body = sprite(() => {
      for (let i = 0; i < 7; i++) {
        const v = -34 + i * 11.3;
        feather(99 - v * v * 0.006, v, 7.5, BACK, col("34345a"), col("6a6e98"));
      }
      // 羽根の奥の暗がり
      add(poly(P([[20,-6],[62,-21],[70,0],[62,21],[20,6]])), vol(BACK, 10, { bias: -0.2 }), 0);
      for (const i of [0, 7, 1, 6, 2, 5, 3, 4]) {
        const v = -40 + i * 11.43;
        feather(103 - v * v * 0.009, v, 8, FE, col("585a84"), col("b4bada"));
      }
      // 糸の帯
      for (const [u, h] of [[34, 15], [50, 23]]) {
        const pts = [];
        for (let i = 0; i <= 10; i++) { const v = -h + h * i / 5; pts.push(T(u + 5 * (1 - v * v / h / h), v)); }
        stroke(pts, col("8a1830"), 3);
        stroke(pts, col("ff6070"), 2);
        for (let i = 0; i <= 10; i += 2) dot(pts[i][0], pts[i][1], WHITE);
      }
      // コルク
      const cork = join(disc(...T(0, 0), 21), poly(P([[0,-21],[15,-19],[15,19],[0,21]])));
      add(cork, vol(CORK, 17, { spec: 0.992, tex: (x, y) => (hash(x, y) > 0.9 ? -0.13 : 0) + (noise(x * 0.4, y * 0.4) - 0.5) * 0.08 }), INK, 2);
      // 緑の帯
      add(poly(curve(P([[10,-21],[17,-20],[21,-10],[22,0],[21,10],[17,20],[10,21],[14,8],[15,0],[14,-8]]), 4)), vol(GR, 5, { bias: 0.06 }), GR[0]);
      stroke(P([[12.5,-17],[17,-8],[18,0],[17,8],[12.5,17]]), GR[4]);
      stroke(P([[-3,-18],[0,-8],[1,0],[0,8],[-3,18]]), CORK[2]);
      arc(45, 119, 15, 15, 2.5, 3.9, WHITE, 2);
    });
    return { body };
  }
  function scene(f, S) {
    const dx = wave(f, 48) * 4, dy = -wave(f, 24, Math.PI / 2) * 4;
    // 風の筋
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 8) % 24, v = [-19, 3, 22][i], u = -26 - t * 0.55, len = 13 * Math.sin((t + 1) / 25 * Math.PI);
      add(cap(...T(u, v), ...T(u - len, v), 1.2), col("cfe4ff"), col("5a78b8"));
    }
    spin(S.body, 85, 82, wave(f, 48, Math.PI / 2) * 0.08, dx, dy);
    spark(36, 40, 7 * pulse(f, 10, 13), col("8cd2ff"));
    spark(139, 118, 6 * pulse(f, 28, 13));
    spark(70, 24, 4 * pulse(f, 40, 10));
  }

  let parts = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    fb.fill(0);
    scene(f, parts);
    return finish();
  };
})();
return sport_badminton_birdie_hi;
},
function(){
const sport_table_tennis_ball_hi = (() => {
  // 卓球の白球と網　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = fb;
  let ax0 = N, ay0 = N, ax1 = -1, ay1 = -1;

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const pulse = (f, at, len) => { const t = ((f - at) % 48 + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y, d = 0.7) {
    const n = r.length - 1;
    const k = Math.floor(t * n + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // 形（内側が負の距離）
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function disc(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const a = u / rx, b = v / ry, q = Math.sqrt(a * a + b * b), k = Math.sqrt(a * a / (rx * rx) + b * b / (ry * ry));
      return k ? q * (q - 1) / k : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const u = x - x0 - t * dx, v = y - y0 - t * dy;
      return Math.sqrt(u * u + v * v) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function rbox(x0, y0, x1, y1, r = 0) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r;
    return shape((x, y) => {
      const qx = Math.abs(x - cx) - hx, qy = Math.abs(y - cy) - hy;
      const a = qx > 0 ? qx : 0, b = qy > 0 ? qy : 0;
      return Math.sqrt(a * a + b * b) + Math.min(Math.max(qx, qy), 0) - r;
    }, x0, y0, x1, y1);
  }
  function poly(p) {
    const n = p.length, e = new Float64Array(n * 6);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + n - 1) % n], ex = r[0] - q[0], ey = r[1] - q[1];
      e.set([q[0], q[1], ex, ey, 1 / (ex * ex + ey * ey || 1), r[1]], i * 6);
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return shape((x, y) => {
      // 外側の離れた点は矩形までの距離で足りる
      const ox = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, oy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
      if (ox > 3 || oy > 3) return ox > oy ? ox : oy;
      let d = 1e9, sign = 1;
      for (let k = 0; k < n * 6; k += 6) {
        const wx = x - e[k], wy = y - e[k + 1], ex = e[k + 2], ey = e[k + 3];
        let t = (wx * ex + wy * ey) * e[k + 4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = wx - ex * t, py = wy - ey * t, q = px * px + py * py;
        if (q < d) d = q;
        if ((e[k + 1] > y) !== (e[k + 5] > y) && wx < wy * ex / ey) sign = -sign;
      }
      return Math.sqrt(d) * sign;
    }, x0, y0, x1, y1);
  }
  const join = (...s) => shape((x, y) => { let d = 1e9; for (const f of s) d = Math.min(d, f(x, y)); return d; },
    Math.min(...s.map(f => f.box[0])), Math.min(...s.map(f => f.box[1])), Math.max(...s.map(f => f.box[2])), Math.max(...s.map(f => f.box[3])));
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || !c) return;
    lay[y * N + x] = c;
    if (x < ax0) ax0 = x;
    if (x > ax1) ax1 = x;
    if (y < ay0) ay0 = y;
    if (y > ay1) ay1 = y;
  }
  function paint(s, shader) {
    const b = s.box, fn = typeof shader === "function";
    const xa = Math.max(1, Math.floor(b[0])), xb = Math.min(N - 2, Math.ceil(b[2]));
    const ya = Math.max(1, Math.floor(b[1])), yb = Math.min(N - 2, Math.ceil(b[3]));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s(x + 0.5, y + 0.5);
        if (d <= 0) put(x, y, fn ? shader(x, y, -d, s) : shader);
      }
    }
  }
  // 左上光源の丸み付き陰影
  function vol(r, depth, o = {}) {
    const { gx = 0, gy = 0, rad = 0, tex, spec = 0, bias = 0, dith = 0.7 } = o;
    return (x, y, d, s) => {
      const px = x + 0.5, py = y + 0.5;
      const q = d >= depth ? 1 : d / depth;
      let nx = 0, ny = 0;
      if (q < 1) {
        const a = s(px + 1, py) + d, b = s(px, py + 1) + d;
        const k = (1 - q) / (Math.sqrt(a * a + b * b) || 1);
        nx = a * k; ny = b * k;
      }
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let t = 0.12 + 0.72 * (nx * -0.48 + ny * -0.62 + nz * 0.62) + bias;
      if (rad) t -= ((px - gx) * 0.6 + (py - gy) * 0.8) / rad * 0.24;
      if (q < 0.25 && nx * 0.6 + ny * 0.8 > 0.5) t += 0.18;
      if (spec && nx * -0.27 + ny * -0.35 + nz * 0.9 > spec) return r[r.length - 1];
      if (tex) t += tex(x, y);
      return tone(r, t, x, y, dith);
    };
  }
  // 部品を重ねる（下の絵と接する所に輪郭、必要なら影）
  function part(draw, line = INK, shade = 0) {
    draw();
    if (ax1 < 0) return;
    if (shade) {
      for (let y = ay0; y <= Math.min(N - 2, ay1 + shade); y++) {
        for (let x = ax0; x <= Math.min(N - 2, ax1 + shade); x++) {
          const i = y * N + x;
          if (!lay[i] && dst[i] && lay[i - shade * N - (shade >> 1)]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    for (let y = Math.max(1, ay0 - 1); y <= Math.min(N - 2, ay1 + 1); y++) {
      for (let x = Math.max(1, ax0 - 1); x <= Math.min(N - 2, ax1 + 1); x++) {
        const i = y * N + x;
        if (lay[i]) dst[i] = lay[i];
        else if (line && dst[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) dst[i] = line;
      }
    }
    for (let y = ay0; y <= ay1; y++) lay.fill(0, y * N + ax0, y * N + ax1 + 1);
    ax0 = N; ay0 = N; ax1 = -1; ay1 = -1;
  }
  const add = (s, shader, line, shade) => part(() => paint(s, shader), line, shade);
  // すでに塗った所にだけ描く細部
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && dst[y * N + x]) dst[y * N + x] = c;
  }
  function stroke(p, c, w = 1) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) dot(x + u, y + v, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const p = [];
    for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    stroke(p, c, w);
  }
  function spark(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const m = Math.floor(r / 3);
      for (let k = -r; k <= r; k++) { const v = Math.abs(k) > r * 0.6 ? c : WHITE; put(x + k, y, v); put(x, y + k, v); }
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) if (Math.abs(i) + Math.abs(j) <= m + 1) put(x + i, y + j, Math.abs(i) + Math.abs(j) > m ? c : WHITE);
    });
  }
  // 描いた絵を部品として保存し、動かして貼る
  function sprite(draw) {
    const prev = dst, buf = new Uint32Array(N * N);
    dst = buf; draw(); dst = prev;
    const idx = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      idx.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, idx: Int32Array.from(idx), box: [x0, y0, x1, y1] };
  }
  function stamp(s, dx = 0, dy = 0, line = INK, shade = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    part(() => { for (const i of s.idx) put(i % N + dx, ((i / N) | 0) + dy, s.buf[i]); }, line, shade);
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        screen[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N] ? INK : 0);
      }
    }
    for (let y = N - 2; y > 2; y--) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!screen[i] && screen[i - N] === INK && fb[i - N * 2]) screen[i] = INK;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const RUB = ramp("0c1448 12206c 1a3296 2448bc 2e62da 4a86f2 86b8ff");
  const WOOD = ramp("3a180c 5e2c12 86461c b06828 d68c3a f0b458 ffd888");
  const POST = ramp("0e1a50 1c3090 2c56c8 4a86ec 90c0ff e0f0ff");
  const BALL = ramp("74769c 989bbc bcc0da dadcee f0f1fa ffffff");
  const SV = ramp("44486a 6e749a a0a8c8 d2d8ec ffffff");
  const GRIP = ramp("16121e 262032 3a3248 524862 706682");
  function build() {
    const net = sprite(() => {
      // 網目
      part(() => {
        for (let x = 30; x <= 136; x += 8) paint(cap(x, 62, x, 94, 0.8), col("8a90b4"));
        for (let y = 68; y <= 96; y += 7) paint(cap(26, y, 138, y, 0.8), col("a8aecb"));
      }, 0);
      add(rbox(24, 55, 140, 66, 3), vol(BALL, 4, { bias: 0.1 }), INK);
      for (let x = 30; x < 136; x += 5) stroke([[x, 63], [x + 2, 63]], BALL[1]);
      for (const x of [22, 142]) {
        add(rbox(x - 5, 50, x + 5, 102, 3), vol(POST, 5, { spec: 0.98 }), INK);
        add(disc(x, 50, 6.5, 5), vol(SV, 5, { spec: 0.97 }), INK, 1);
        add(rbox(x - 8, 96, x + 8, 106, 3), vol(POST, 4, { bias: -0.1 }), INK);
      }
    });
    const racket = sprite(() => {
      // 柄
      add(poly([[96,110],[117,108],[120,128],[102,130]]), vol(WOOD, 7), INK);
      add(cap(111, 121, 142, 139, 9.5, 9), vol(WOOD, 9, { spec: 0.99 }), INK);
      add(cap(119, 125.5, 140, 138, 10, 9.6), vol(GRIP, 8, { tex: (x, y) => ((x * 2 + y) % 7 < 2 ? 0.14 : -0.02) }), INK);
      add(disc(143, 139.5, 5.5, 9.5, -1.03), vol(WOOD, 5, { bias: 0.1 }), INK);
      for (const t of [0, 1, 2, 3]) dot(122 + t * 5.2, 125 + t * 3.1, col("c8c0e0"));
      // 面（厚みと赤くないゴム）
      const side = disc(68, 118, 53, 27, 0.08), face = disc(68, 109, 53, 27, 0.08);
      add(join(side, poly([[15.5,106],[121,111],[121,120],[15.5,115]])), vol(WOOD, 7, { bias: -0.08, tex: (x, y) => (noise(x * 0.1, y * 0.8) - 0.5) * 0.28 }), INK, 2);
      stroke([[19,118],[28,128],[46,138],[68,142],[92,140],[110,133],[119,125]], WOOD[1], 2);
      add(face, vol(RUB, 10, { gx: 68, gy: 109, rad: 50, tex: (x, y) => ((x % 4 === 0 && y % 3 === 0) ? 0.13 : 0) }), INK);
      arc(68, 109, 49, 23, 3.2, 4.4, RUB[6], 2);
      arc(68, 109, 49, 23, 0.4, 1.5, RUB[1], 2);
    });
    return { net, racket };
  }
  function scene(f, S) {
    const p = (f % 24) / 24, h = 4 * p * (1 - p);
    const hit = p < 0.09 || p > 0.91;
    const dip = p < 0.14 ? Math.round(3 * Math.sin((p + 0.02) / 0.16 * Math.PI)) : 0;
    stamp(S.net);
    stamp(S.racket, 0, dip, INK, 2);
    // 球の影
    const sh = disc(66, 109 + dip, 17 - h * 8, 7 - h * 3);
    for (let y = 98; y < 122; y++) {
      for (let x = 44; x < 90; x++) {
        const i = y * N + x;
        if (sh(x + 0.5, y + 0.5) <= 0 && dst[i]) dst[i] = mix(dst[i], INK, 0.42);
      }
    }
    const sx = hit ? 1.14 : 1, sy = hit ? 0.86 : 1;
    const cx = 66, cy = 105 + dip - 18 * sy - h * 54;
    add(disc(cx, cy, 18.5 * sx, 18.5 * sy), vol(BALL, 18, { spec: 0.982, tex: (x, y) => (hash(x - Math.round(cx), y - Math.round(cy)) > 0.93 ? -0.07 : 0) }), INK, 3);
    arc(cx - 16 * sx, cy - 2, 22 * sx, 21 * sy, -0.5, 0.52, col("e8b468"));
    add(disc(cx - 7, cy - 8 * sy, 3.6, 2.6, -0.7), WHITE, 0);
    if (hit) {
      for (const [a, b, c, d] of [[-27,2,-37,-2],[-24,10,-32,14],[27,2,37,-2],[24,10,32,14]]) {
        add(cap(cx + a, 100 + b, cx + c, 100 + d, 1.4), col("ffe45c"), INK);
      }
    }
    if (p > 0.1 && p < 0.34) {
      for (const dx of [-11, 0, 11]) add(cap(cx + dx, cy + 23, cx + dx, cy + 23 + (dx ? 6 : 10), 1.1), col("cfe4ff"), col("5a78b8"));
    }
    spark(126, 32, 8 * pulse(f, 12, 12));
    spark(28, 36, 6 * pulse(f, 36, 12), col("8cd2ff"));
  }

  let parts = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    fb.fill(0);
    scene(f, parts);
    return finish();
  };
})();
return sport_table_tennis_ball_hi;
},
function(){
const sport_basket_ring_hi = (() => {
  // 赤いバスケリング　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = fb;
  let ax0 = N, ay0 = N, ax1 = -1, ay1 = -1;

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wave = (f, p, ph = 0) => Math.sin(f / p * Math.PI * 2 + ph);
  const pulse = (f, at, len) => { const t = ((f - at) % 48 + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y, d = 0.7) {
    const n = r.length - 1;
    const k = Math.floor(t * n + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // 形（内側が負の距離）
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function disc(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const a = u / rx, b = v / ry, q = Math.sqrt(a * a + b * b), k = Math.sqrt(a * a / (rx * rx) + b * b / (ry * ry));
      return k ? q * (q - 1) / k : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const u = x - x0 - t * dx, v = y - y0 - t * dy;
      return Math.sqrt(u * u + v * v) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function rbox(x0, y0, x1, y1, r = 0) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r;
    return shape((x, y) => {
      const qx = Math.abs(x - cx) - hx, qy = Math.abs(y - cy) - hy;
      const a = qx > 0 ? qx : 0, b = qy > 0 ? qy : 0;
      return Math.sqrt(a * a + b * b) + Math.min(Math.max(qx, qy), 0) - r;
    }, x0, y0, x1, y1);
  }
  function poly(p) {
    const n = p.length, e = new Float64Array(n * 6);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + n - 1) % n], ex = r[0] - q[0], ey = r[1] - q[1];
      e.set([q[0], q[1], ex, ey, 1 / (ex * ex + ey * ey || 1), r[1]], i * 6);
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return shape((x, y) => {
      // 外側の離れた点は矩形までの距離で足りる
      const ox = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, oy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
      if (ox > 3 || oy > 3) return ox > oy ? ox : oy;
      let d = 1e9, sign = 1;
      for (let k = 0; k < n * 6; k += 6) {
        const wx = x - e[k], wy = y - e[k + 1], ex = e[k + 2], ey = e[k + 3];
        let t = (wx * ex + wy * ey) * e[k + 4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = wx - ex * t, py = wy - ey * t, q = px * px + py * py;
        if (q < d) d = q;
        if ((e[k + 1] > y) !== (e[k + 5] > y) && wx < wy * ex / ey) sign = -sign;
      }
      return Math.sqrt(d) * sign;
    }, x0, y0, x1, y1);
  }
  const cut = (a, b) => shape((x, y) => Math.max(a(x, y), -b(x, y)), ...a.box);
  const both = (a, b) => shape((x, y) => Math.max(a(x, y), b(x, y)),
    Math.max(a.box[0], b.box[0]), Math.max(a.box[1], b.box[1]), Math.min(a.box[2], b.box[2]), Math.min(a.box[3], b.box[3]));
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || !c) return;
    lay[y * N + x] = c;
    if (x < ax0) ax0 = x;
    if (x > ax1) ax1 = x;
    if (y < ay0) ay0 = y;
    if (y > ay1) ay1 = y;
  }
  function paint(s, shader) {
    const b = s.box, fn = typeof shader === "function";
    const xa = Math.max(1, Math.floor(b[0])), xb = Math.min(N - 2, Math.ceil(b[2]));
    const ya = Math.max(1, Math.floor(b[1])), yb = Math.min(N - 2, Math.ceil(b[3]));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s(x + 0.5, y + 0.5);
        if (d <= 0) put(x, y, fn ? shader(x, y, -d, s) : shader);
      }
    }
  }
  // 左上光源の丸み付き陰影
  function vol(r, depth, o = {}) {
    const { gx = 0, gy = 0, rad = 0, tex, spec = 0, bias = 0, dith = 0.7 } = o;
    return (x, y, d, s) => {
      const px = x + 0.5, py = y + 0.5;
      const q = d >= depth ? 1 : d / depth;
      let nx = 0, ny = 0;
      if (q < 1) {
        const a = s(px + 1, py) + d, b = s(px, py + 1) + d;
        const k = (1 - q) / (Math.sqrt(a * a + b * b) || 1);
        nx = a * k; ny = b * k;
      }
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let t = 0.12 + 0.72 * (nx * -0.48 + ny * -0.62 + nz * 0.62) + bias;
      if (rad) t -= ((px - gx) * 0.6 + (py - gy) * 0.8) / rad * 0.24;
      if (q < 0.25 && nx * 0.6 + ny * 0.8 > 0.5) t += 0.18;
      if (spec && nx * -0.27 + ny * -0.35 + nz * 0.9 > spec) return r[r.length - 1];
      if (tex) t += tex(x, y);
      return tone(r, t, x, y, dith);
    };
  }
  // 部品を重ねる（下の絵と接する所に輪郭、必要なら影）
  function part(draw, line = INK, shade = 0) {
    draw();
    if (ax1 < 0) return;
    if (shade) {
      for (let y = ay0; y <= Math.min(N - 2, ay1 + shade); y++) {
        for (let x = ax0; x <= Math.min(N - 2, ax1 + shade); x++) {
          const i = y * N + x;
          if (!lay[i] && dst[i] && lay[i - shade * N - (shade >> 1)]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    for (let y = Math.max(1, ay0 - 1); y <= Math.min(N - 2, ay1 + 1); y++) {
      for (let x = Math.max(1, ax0 - 1); x <= Math.min(N - 2, ax1 + 1); x++) {
        const i = y * N + x;
        if (lay[i]) dst[i] = lay[i];
        else if (line && dst[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) dst[i] = line;
      }
    }
    for (let y = ay0; y <= ay1; y++) lay.fill(0, y * N + ax0, y * N + ax1 + 1);
    ax0 = N; ay0 = N; ax1 = -1; ay1 = -1;
  }
  const add = (s, shader, line, shade) => part(() => paint(s, shader), line, shade);
  // すでに塗った所にだけ描く細部
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && dst[y * N + x]) dst[y * N + x] = c;
  }
  function stroke(p, c, w = 1) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) dot(x + u, y + v, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const p = [];
    for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    stroke(p, c, w);
  }
  function spark(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const m = Math.floor(r / 3);
      for (let k = -r; k <= r; k++) { const v = Math.abs(k) > r * 0.6 ? c : WHITE; put(x + k, y, v); put(x, y + k, v); }
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) if (Math.abs(i) + Math.abs(j) <= m + 1) put(x + i, y + j, Math.abs(i) + Math.abs(j) > m ? c : WHITE);
    });
  }
  // 描いた絵を部品として保存し、動かして貼る
  function sprite(draw) {
    const prev = dst, buf = new Uint32Array(N * N);
    dst = buf; draw(); dst = prev;
    const idx = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      idx.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, idx: Int32Array.from(idx), box: [x0, y0, x1, y1] };
  }
  function stamp(s, dx = 0, dy = 0, line = INK, shade = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    part(() => { for (const i of s.idx) put(i % N + dx, ((i / N) | 0) + dy, s.buf[i]); }, line, shade);
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        screen[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N] ? INK : 0);
      }
    }
    for (let y = N - 2; y > 2; y--) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!screen[i] && screen[i - N] === INK && fb[i - N * 2]) screen[i] = INK;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const FR = ramp("2a2e4e 424870 606892 848cb4 acb4d2 d6dcee ffffff");
  const GL = ramp("a4b0d4 bcc8e6 d4def4 e6eefc f6f9ff ffffff");
  const RD = ramp("5c0818 8a0e1e bc1a24 e42e2c ff584a ff9a80");
  const OR = ramp("6a1804 9c2e06 cc4608 f0640e ff8a1c ffb43c ffe490");
  const rim = disc(82, 99, 35, 10);
  const hoop = shape((x, y) => Math.abs(rim(x, y)) - 3.6, 43, 85, 121, 113);
  function build() {
    const board = sprite(() => {
      add(rbox(18, 12, 146, 95, 8), vol(FR, 6, { gx: 82, gy: 53, rad: 70, spec: 0.985 }), INK);
      add(rbox(26, 20, 138, 87, 3), vol(GL, 4, { gx: 70, gy: 40, rad: 70, bias: 0.06, tex: (x, y) => { const d = x + y; return (d > 66 && d < 82) || (d > 88 && d < 93) ? 0.24 : (d > 176 && d < 190 ? 0.14 : 0); } }), FR[1]);
      // 四角い目印
      add(cut(rbox(55, 35, 109, 81, 3), rbox(63, 43, 101, 73, 1)), vol(RD, 4, { spec: 0.99 }), RD[0], 2);
      for (const [x, y] of [[23,17],[141,17],[23,90],[141,90]]) {
        add(disc(x, y, 3.2), vol(FR, 3, { bias: 0.15 }), FR[0]);
        stroke([[x - 1, y + 1], [x + 1, y - 1]], FR[1]);
      }
      // 取り付け金具
      add(rbox(65, 74, 99, 96, 4), vol(RD, 6, { spec: 0.99 }), INK, 3);
      for (const [x, y] of [[70,79],[94,79],[70,90],[94,90]]) { add(disc(x, y, 2.6), vol(FR, 2, { bias: 0.1 }), RD[0]); }
      add(poly([[74,84],[90,84],[94,96],[70,96]]), vol(OR, 4), OR[0]);
      add(both(hoop, rbox(40, 80, 124, 99)), vol(OR, 3.5, { bias: -0.08 }), OR[0], 2);
    });
    const front = sprite(() => {
      add(both(hoop, rbox(40, 99, 124, 116)), vol(OR, 3.6, { spec: 0.985, bias: 0.05 }), OR[0]);
      for (let i = 1; i < 8; i++) {
        const a = i * Math.PI / 8, x = 82 + Math.cos(a) * 35, y = 99 + Math.sin(a) * 10;
        add(cap(x, y + 1, x, y + 5, 2), vol(OR, 2, { bias: 0.1 }), OR[0]);
      }
      arc(82, 98, 35, 10, 1.8, 2.7, OR[6], 2);
    });
    return { board, front };
  }
  function scene(f, S) {
    const swish = pulse(f, 10, 22);
    const sway = wave(f, 24) * 1.6 + swish * Math.sin((f - 10) / 11 * Math.PI * 2) * 8;
    const point = (level, k) => {
      const a = k * Math.PI / 12, q = level / 4;
      const rx = 33 - level * 3.4 + swish * level * (level - 4) * 0.5, ry = 9 - level * 0.8;
      return [82 + Math.cos(a) * rx + sway * q * q, 101 + level * (10.5 + swish * 1.3) + Math.sin(a) * ry];
    };
    stamp(S.board);
    for (const side of [-1, 1]) {
      const ink = side < 0 ? col("9098bc") : col("f4f6ff"), low = side < 0 ? col("747ca4") : col("c8cee8");
      part(() => {
        for (let l = 0; l < 4; l++) {
          for (let k = l % 2; k <= 12; k += 2) {
            for (const d of [-1, 1]) {
              if (k + d < 0 || k + d > 12) continue;
              const a = point(l, k * side), b = point(l + 1, (k + d) * side);
              paint(cap(a[0], a[1], b[0], b[1], 1.15), d > 0 ? low : ink);
            }
          }
        }
        for (let k = 0; k < 12; k++) {
          const a = point(4, k * side), b = point(4, (k + 1) * side);
          paint(cap(a[0], a[1], b[0], b[1], 1.4), ink);
        }
      }, side > 0 ? col("585e86") : 0);
    }
    stamp(S.front);
    // リングを走る光
    const a = (f % 24) / 24 * Math.PI;
    const gx = 82 - Math.cos(a) * 35, gy = 99 + Math.sin(a) * 10;
    for (const [i, j] of [[0,0],[1,0],[0,-1],[-1,0],[0,1]]) dot(gx + i, gy + j, WHITE);
    spark(45, 96, 8 * pulse(f, 14, 12));
    spark(122, 104, 7 * pulse(f, 24, 12));
    spark(130, 30, 6 * pulse(f, 38, 12), col("8cd2ff"));
  }

  let parts = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    fb.fill(0);
    scene(f, parts);
    return finish();
  };
})();
return sport_basket_ring_hi;
},
function(){
const sport_running_medal_hi = (() => {
  // 銀メダルと青リボン　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = fb;
  let ax0 = N, ay0 = N, ax1 = -1, ay1 = -1;

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wave = (f, p, ph = 0) => Math.sin(f / p * Math.PI * 2 + ph);
  const pulse = (f, at, len) => { const t = ((f - at) % 48 + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y, d = 0.7) {
    const n = r.length - 1;
    const k = Math.floor(t * n + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // 形（内側が負の距離）
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function disc(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const a = u / rx, b = v / ry, q = Math.sqrt(a * a + b * b), k = Math.sqrt(a * a / (rx * rx) + b * b / (ry * ry));
      return k ? q * (q - 1) / k : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function rbox(x0, y0, x1, y1, r = 0) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r;
    return shape((x, y) => {
      const qx = Math.abs(x - cx) - hx, qy = Math.abs(y - cy) - hy;
      const a = qx > 0 ? qx : 0, b = qy > 0 ? qy : 0;
      return Math.sqrt(a * a + b * b) + Math.min(Math.max(qx, qy), 0) - r;
    }, x0, y0, x1, y1);
  }
  function poly(p) {
    const n = p.length, e = new Float64Array(n * 6);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + n - 1) % n], ex = r[0] - q[0], ey = r[1] - q[1];
      e.set([q[0], q[1], ex, ey, 1 / (ex * ex + ey * ey || 1), r[1]], i * 6);
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return shape((x, y) => {
      // 外側の離れた点は矩形までの距離で足りる
      const ox = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, oy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
      if (ox > 3 || oy > 3) return ox > oy ? ox : oy;
      let d = 1e9, sign = 1;
      for (let k = 0; k < n * 6; k += 6) {
        const wx = x - e[k], wy = y - e[k + 1], ex = e[k + 2], ey = e[k + 3];
        let t = (wx * ex + wy * ey) * e[k + 4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = wx - ex * t, py = wy - ey * t, q = px * px + py * py;
        if (q < d) d = q;
        if ((e[k + 1] > y) !== (e[k + 5] > y) && wx < wy * ex / ey) sign = -sign;
      }
      return Math.sqrt(d) * sign;
    }, x0, y0, x1, y1);
  }
  const cut = (a, b) => shape((x, y) => Math.max(a(x, y), -b(x, y)), ...a.box);
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || !c) return;
    lay[y * N + x] = c;
    if (x < ax0) ax0 = x;
    if (x > ax1) ax1 = x;
    if (y < ay0) ay0 = y;
    if (y > ay1) ay1 = y;
  }
  function paint(s, shader) {
    const b = s.box, fn = typeof shader === "function";
    const xa = Math.max(1, Math.floor(b[0])), xb = Math.min(N - 2, Math.ceil(b[2]));
    const ya = Math.max(1, Math.floor(b[1])), yb = Math.min(N - 2, Math.ceil(b[3]));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s(x + 0.5, y + 0.5);
        if (d <= 0) put(x, y, fn ? shader(x, y, -d, s) : shader);
      }
    }
  }
  // 左上光源の丸み付き陰影
  function vol(r, depth, o = {}) {
    const { gx = 0, gy = 0, rad = 0, tex, spec = 0, bias = 0, dith = 0.7 } = o;
    return (x, y, d, s) => {
      const px = x + 0.5, py = y + 0.5;
      const q = d >= depth ? 1 : d / depth;
      let nx = 0, ny = 0;
      if (q < 1) {
        const a = s(px + 1, py) + d, b = s(px, py + 1) + d;
        const k = (1 - q) / (Math.sqrt(a * a + b * b) || 1);
        nx = a * k; ny = b * k;
      }
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let t = 0.12 + 0.72 * (nx * -0.48 + ny * -0.62 + nz * 0.62) + bias;
      if (rad) t -= ((px - gx) * 0.6 + (py - gy) * 0.8) / rad * 0.24;
      if (q < 0.25 && nx * 0.6 + ny * 0.8 > 0.5) t += 0.18;
      if (spec && nx * -0.27 + ny * -0.35 + nz * 0.9 > spec) return r[r.length - 1];
      if (tex) t += tex(x, y);
      return tone(r, t, x, y, dith);
    };
  }
  // 部品を重ねる（下の絵と接する所に輪郭、必要なら影）
  function part(draw, line = INK, shade = 0) {
    draw();
    if (ax1 < 0) return;
    if (shade) {
      for (let y = ay0; y <= Math.min(N - 2, ay1 + shade); y++) {
        for (let x = ax0; x <= Math.min(N - 2, ax1 + shade); x++) {
          const i = y * N + x;
          if (!lay[i] && dst[i] && lay[i - shade * N - (shade >> 1)]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    for (let y = Math.max(1, ay0 - 1); y <= Math.min(N - 2, ay1 + 1); y++) {
      for (let x = Math.max(1, ax0 - 1); x <= Math.min(N - 2, ax1 + 1); x++) {
        const i = y * N + x;
        if (lay[i]) dst[i] = lay[i];
        else if (line && dst[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) dst[i] = line;
      }
    }
    for (let y = ay0; y <= ay1; y++) lay.fill(0, y * N + ax0, y * N + ax1 + 1);
    ax0 = N; ay0 = N; ax1 = -1; ay1 = -1;
  }
  const add = (s, shader, line, shade) => part(() => paint(s, shader), line, shade);
  // すでに塗った所にだけ描く細部
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && dst[y * N + x]) dst[y * N + x] = c;
  }
  function stroke(p, c, w = 1) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) dot(x + u, y + v, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const p = [];
    for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    stroke(p, c, w);
  }
  function spark(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const m = Math.floor(r / 3);
      for (let k = -r; k <= r; k++) { const v = Math.abs(k) > r * 0.6 ? c : WHITE; put(x + k, y, v); put(x, y + k, v); }
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) if (Math.abs(i) + Math.abs(j) <= m + 1) put(x + i, y + j, Math.abs(i) + Math.abs(j) > m ? c : WHITE);
    });
  }
  // 描いた絵を部品として保存し、動かして貼る
  function sprite(draw) {
    const prev = dst, buf = new Uint32Array(N * N);
    dst = buf; draw(); dst = prev;
    const idx = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      idx.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, idx: Int32Array.from(idx), box: [x0, y0, x1, y1] };
  }
  function stamp(s, dx = 0, dy = 0, line = INK, shade = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    part(() => { for (const i of s.idx) put(i % N + dx, ((i / N) | 0) + dy, s.buf[i]); }, line, shade);
  }
  function twice(s) {
    const M = N * 2, out = new Uint32Array(M * M), b = s.buf;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x, p = b[i], a = b[i - N], r = b[i + 1], l = b[i - 1], d = b[i + N], o = y * 2 * M + x * 2;
        out[o] = l === a && l !== d && a !== r ? a : p;
        out[o + 1] = a === r && a !== l && r !== d ? r : p;
        out[o + M] = d === l && d !== r && l !== a ? l : p;
        out[o + M + 1] = r === d && r !== a && d !== l ? d : p;
      }
    }
    return out;
  }
  // 支点(px,py)まわりに回転・伸縮して貼る
  function spin(s, px, py, ang, dx = 0, dy = 0, sx = 1, sy = 1, line = INK, shade = 0) {
    if (!s.big) s.big = twice(s);
    const c = Math.cos(ang), n = Math.sin(ang), b = s.box;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [u, v] of [[b[0], b[1]], [b[2] + 1, b[1]], [b[0], b[3] + 1], [b[2] + 1, b[3] + 1]]) {
      const X = px + dx + (u - px) * sx * c - (v - py) * sy * n, Y = py + dy + (u - px) * sx * n + (v - py) * sy * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    part(() => {
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
        for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
          const X = x + 0.5 - px - dx, Y = y + 0.5 - py - dy;
          const u = px + (X * c + Y * n) / sx, v = py + (Y * c - X * n) / sy;
          if (u >= 0 && v >= 0 && u < N && v < N) put(x, y, s.big[Math.floor(v * 2) * N * 2 + Math.floor(u * 2)]);
        }
      }
    }, line, shade);
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        screen[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N] ? INK : 0);
      }
    }
    for (let y = N - 2; y > 2; y--) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!screen[i] && screen[i - N] === INK && fb[i - N * 2]) screen[i] = INK;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const RB = ramp("0a1648 10246e 183898 2250c2 3070e4 4c94fa 8ec2ff d4eaff");
  const WS = ramp("8c96c4 b4bee2 dae0f6 f4f6ff ffffff");
  const SV = ramp("30344e 4a4f6e 686f92 8a91b2 adb4ce cdd2e4 e8ebf6 ffffff");
  const weave = (x, y) => (((x + y) % 4 === 0) ? -0.08 : 0) + ((x - y + 160) % 4 === 0 ? 0.05 : 0);
  function build() {
    const ribbon = sprite(() => {
      const strap = (m, shadeBias) => {
        const p = a => a.map(q => [m < 0 ? q[0] : 164 - q[0], q[1]]);
        add(poly(p([[29,13],[62,13],[94,76],[74,88]])), vol(RB, 5, { gx: 82, gy: 30, rad: 70, tex: weave, bias: shadeBias }), INK, 3);
        add(poly(p([[40,14],[50,14],[87,80],[81,83]])), vol(WS, 3, { tex: weave, bias: shadeBias }), RB[2]);
        stroke(p([[33,15],[76,85]]), RB[6]);
        stroke(p([[59,15],[91,76]]), RB[2], 2);
        // 折り返し
        add(poly(p([[28,11],[63,11],[67,19],[32,19]])), vol(RB, 4, { bias: shadeBias + 0.12 }), INK, 2);
        stroke(p([[33,16],[64,16]]), RB[1]);
      };
      strap(-1, 0.03);
      strap(1, -0.1);
    });
    const medal = sprite(() => {
      // 吊り金具
      add(cut(disc(82, 83, 10), disc(82, 82, 4.5)), vol(SV, 4, { spec: 0.98 }), INK, 2);
      add(rbox(75, 87, 89, 96, 3), vol(SV, 4, { spec: 0.98 }), INK);
      add(disc(82, 118, 33), vol(SV, 7, { gx: 82, gy: 118, rad: 40, spec: 0.986 }), INK, 2);
      for (let i = 0; i < 36; i++) {
        const a = i * Math.PI / 18;
        dot(82 + Math.cos(a) * 29.5, 118 + Math.sin(a) * 29.5, Math.cos(a) + Math.sin(a) < 0 ? SV[7] : SV[2]);
      }
      add(disc(82, 118, 26), vol(SV, 3, { gx: 88, gy: 124, rad: 34, bias: -0.06, tex: (x, y) => Math.sin(Math.hypot(x - 82, y - 118) * 1.9) * 0.035 }), SV[2]);
      arc(82, 118, 25, 25, 0.1, 1.6, SV[6]);
      // 月桂樹
      for (const s of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          const a = Math.PI / 2 + s * (0.42 + i * 0.34), x = 82 + Math.cos(a) * 19.5, y = 118 + Math.sin(a) * 19.5;
          add(disc(x, y, 5, 2.3, a + Math.PI / 2 - s * 0.6), vol(SV, 3, { bias: 0.13 }), SV[1]);
        }
        arc(82, 118, 19.5, 19.5, Math.PI / 2 + s * 0.2, Math.PI / 2 + s * 2.4, SV[2]);
      }
      const star = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5.6 : 13.5; star.push([82 + Math.cos(a) * r, 117 + Math.sin(a) * r]); }
      add(poly(star), vol(SV, 5, { bias: 0.1, spec: 0.975 }), SV[0], 2);
      for (let i = 0; i < 10; i += 2) stroke([[82, 117], star[i]], SV[3]);
      stroke([[82, 117], star[0]], SV[7]);
      arc(82, 118, 30, 30, 3.5, 4.35, WHITE, 2);
    });
    return { ribbon, medal };
  }
  function scene(f, S) {
    const a = wave(f, 48) * 0.13;
    stamp(S.ribbon);
    spin(S.medal, 82, 80, a, 0, 0, 1, 1, INK, 3);
    // 盤面を横切る白い反射
    const cx = 82 - 38 * Math.sin(a), cy = 80 + 38 * Math.cos(a);
    const pos = ((f + 40) % 48) * 4.4 - 52;
    for (let y = Math.round(cy - 32); y <= cy + 32; y++) {
      for (let x = Math.round(cx - 32); x <= cx + 32; x++) {
        const u = x - cx, v = y - cy, d = u * 0.8 + v * 0.6 - pos, i = y * N + x;
        if (u * u + v * v < 32 * 32 && dst[i] && dst[i] !== INK && ((d > -6 && d < 3) || (d > 6 && d < 9))) dst[i] = mix(dst[i], WHITE, d < 3 ? 0.62 : 0.4);
      }
    }
    spark(cx - 26, cy - 20, 9 * pulse(f, 4, 13));
    spark(cx + 28, cy + 18, 7 * pulse(f, 20, 12), col("8cd2ff"));
    spark(132, 62, 5 * pulse(f, 34, 12));
    spark(30, 100, 6 * pulse(f, 38, 11), col("8cd2ff"));
  }

  let parts = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    fb.fill(0);
    scene(f, parts);
    return finish();
  };
})();
return sport_running_medal_hi;
},
function(){
const sport_water_bottle_sport_hi = (() => {
  // スポーツスクイズ瓶　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = fb;
  let ax0 = N, ay0 = N, ax1 = -1, ay1 = -1;

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const pulse = (f, at, len) => { const t = ((f - at) % 48 + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y, d = 0.7) {
    const n = r.length - 1;
    const k = Math.floor(t * n + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // 形（内側が負の距離）
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function disc(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const a = u / rx, b = v / ry, q = Math.sqrt(a * a + b * b), k = Math.sqrt(a * a / (rx * rx) + b * b / (ry * ry));
      return k ? q * (q - 1) / k : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function rbox(x0, y0, x1, y1, r = 0) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r;
    return shape((x, y) => {
      const qx = Math.abs(x - cx) - hx, qy = Math.abs(y - cy) - hy;
      const a = qx > 0 ? qx : 0, b = qy > 0 ? qy : 0;
      return Math.sqrt(a * a + b * b) + Math.min(Math.max(qx, qy), 0) - r;
    }, x0, y0, x1, y1);
  }
  function poly(p) {
    const n = p.length, e = new Float64Array(n * 6);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + n - 1) % n], ex = r[0] - q[0], ey = r[1] - q[1];
      e.set([q[0], q[1], ex, ey, 1 / (ex * ex + ey * ey || 1), r[1]], i * 6);
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return shape((x, y) => {
      // 外側の離れた点は矩形までの距離で足りる
      const ox = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, oy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
      if (ox > 3 || oy > 3) return ox > oy ? ox : oy;
      let d = 1e9, sign = 1;
      for (let k = 0; k < n * 6; k += 6) {
        const wx = x - e[k], wy = y - e[k + 1], ex = e[k + 2], ey = e[k + 3];
        let t = (wx * ex + wy * ey) * e[k + 4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = wx - ex * t, py = wy - ey * t, q = px * px + py * py;
        if (q < d) d = q;
        if ((e[k + 1] > y) !== (e[k + 5] > y) && wx < wy * ex / ey) sign = -sign;
      }
      return Math.sqrt(d) * sign;
    }, x0, y0, x1, y1);
  }
  const join = (...s) => shape((x, y) => { let d = 1e9; for (const f of s) d = Math.min(d, f(x, y)); return d; },
    Math.min(...s.map(f => f.box[0])), Math.min(...s.map(f => f.box[1])), Math.max(...s.map(f => f.box[2])), Math.max(...s.map(f => f.box[3])));
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || !c) return;
    lay[y * N + x] = c;
    if (x < ax0) ax0 = x;
    if (x > ax1) ax1 = x;
    if (y < ay0) ay0 = y;
    if (y > ay1) ay1 = y;
  }
  function paint(s, shader) {
    const b = s.box, fn = typeof shader === "function";
    const xa = Math.max(1, Math.floor(b[0])), xb = Math.min(N - 2, Math.ceil(b[2]));
    const ya = Math.max(1, Math.floor(b[1])), yb = Math.min(N - 2, Math.ceil(b[3]));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s(x + 0.5, y + 0.5);
        if (d <= 0) put(x, y, fn ? shader(x, y, -d, s) : shader);
      }
    }
  }
  // 左上光源の丸み付き陰影
  function vol(r, depth, o = {}) {
    const { gx = 0, gy = 0, rad = 0, tex, spec = 0, bias = 0, dith = 0.7 } = o;
    return (x, y, d, s) => {
      const px = x + 0.5, py = y + 0.5;
      const q = d >= depth ? 1 : d / depth;
      let nx = 0, ny = 0;
      if (q < 1) {
        const a = s(px + 1, py) + d, b = s(px, py + 1) + d;
        const k = (1 - q) / (Math.sqrt(a * a + b * b) || 1);
        nx = a * k; ny = b * k;
      }
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let t = 0.12 + 0.72 * (nx * -0.48 + ny * -0.62 + nz * 0.62) + bias;
      if (rad) t -= ((px - gx) * 0.6 + (py - gy) * 0.8) / rad * 0.24;
      if (q < 0.25 && nx * 0.6 + ny * 0.8 > 0.5) t += 0.18;
      if (spec && nx * -0.27 + ny * -0.35 + nz * 0.9 > spec) return r[r.length - 1];
      if (tex) t += tex(x, y);
      return tone(r, t, x, y, dith);
    };
  }
  // 部品を重ねる（下の絵と接する所に輪郭、必要なら影）
  function part(draw, line = INK, shade = 0) {
    draw();
    if (ax1 < 0) return;
    if (shade) {
      for (let y = ay0; y <= Math.min(N - 2, ay1 + shade); y++) {
        for (let x = ax0; x <= Math.min(N - 2, ax1 + shade); x++) {
          const i = y * N + x;
          if (!lay[i] && dst[i] && lay[i - shade * N - (shade >> 1)]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    for (let y = Math.max(1, ay0 - 1); y <= Math.min(N - 2, ay1 + 1); y++) {
      for (let x = Math.max(1, ax0 - 1); x <= Math.min(N - 2, ax1 + 1); x++) {
        const i = y * N + x;
        if (lay[i]) dst[i] = lay[i];
        else if (line && dst[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) dst[i] = line;
      }
    }
    for (let y = ay0; y <= ay1; y++) lay.fill(0, y * N + ax0, y * N + ax1 + 1);
    ax0 = N; ay0 = N; ax1 = -1; ay1 = -1;
  }
  const add = (s, shader, line, shade) => part(() => paint(s, shader), line, shade);
  // すでに塗った所にだけ描く細部
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && dst[y * N + x]) dst[y * N + x] = c;
  }
  function stroke(p, c, w = 1) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) dot(x + u, y + v, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const p = [];
    for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    stroke(p, c, w);
  }
  function spark(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const m = Math.floor(r / 3);
      for (let k = -r; k <= r; k++) { const v = Math.abs(k) > r * 0.6 ? c : WHITE; put(x + k, y, v); put(x, y + k, v); }
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) if (Math.abs(i) + Math.abs(j) <= m + 1) put(x + i, y + j, Math.abs(i) + Math.abs(j) > m ? c : WHITE);
    });
  }
  // 描いた絵を部品として保存し、動かして貼る
  function sprite(draw) {
    const prev = dst, buf = new Uint32Array(N * N);
    dst = buf; draw(); dst = prev;
    const idx = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      idx.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, idx: Int32Array.from(idx), box: [x0, y0, x1, y1] };
  }
  function twice(s) {
    const M = N * 2, out = new Uint32Array(M * M), b = s.buf;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x, p = b[i], a = b[i - N], r = b[i + 1], l = b[i - 1], d = b[i + N], o = y * 2 * M + x * 2;
        out[o] = l === a && l !== d && a !== r ? a : p;
        out[o + 1] = a === r && a !== l && r !== d ? r : p;
        out[o + M] = d === l && d !== r && l !== a ? l : p;
        out[o + M + 1] = r === d && r !== a && d !== l ? d : p;
      }
    }
    return out;
  }
  // 支点(px,py)まわりに回転・伸縮して貼る
  function spin(s, px, py, ang, dx = 0, dy = 0, sx = 1, sy = 1, line = INK, shade = 0) {
    if (!s.big) s.big = twice(s);
    const c = Math.cos(ang), n = Math.sin(ang), b = s.box;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [u, v] of [[b[0], b[1]], [b[2] + 1, b[1]], [b[0], b[3] + 1], [b[2] + 1, b[3] + 1]]) {
      const X = px + dx + (u - px) * sx * c - (v - py) * sy * n, Y = py + dy + (u - px) * sx * n + (v - py) * sy * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    part(() => {
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
        for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
          const X = x + 0.5 - px - dx, Y = y + 0.5 - py - dy;
          const u = px + (X * c + Y * n) / sx, v = py + (Y * c - X * n) / sy;
          if (u >= 0 && v >= 0 && u < N && v < N) put(x, y, s.big[Math.floor(v * 2) * N * 2 + Math.floor(u * 2)]);
        }
      }
    }, line, shade);
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        screen[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N] ? INK : 0);
      }
    }
    for (let y = N - 2; y > 2; y--) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!screen[i] && screen[i - N] === INK && fb[i - N * 2]) screen[i] = INK;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const BL = ramp("0a2466 0e3892 1250bc 186cdc 248cf2 40aafc 74ccff bae8ff");
  const WS = ramp("6c74a4 949cc6 bcc4e4 dee3f6 f6f8ff ffffff");
  const AQ = ramp("1470a8 1e98cc 38c0e8 74e0f8 c4f6ff");
  const HALF = [[46,17],[50,23],[56,31],[66,33],[80,33],[90,28],[96,25],[104,25],[112,28],[122,32],[136,33],[144,32],[149,28],[151,22]];
  const halfW = y => {
    let i = 1;
    while (i < HALF.length - 1 && HALF[i][0] < y) i++;
    const a = HALF[i - 1], b = HALF[i];
    return a[1] + (b[1] - a[1]) * clamp((y - a[0]) / (b[0] - a[0]), 0, 1);
  };
  const body = shape((x, y) => Math.max(Math.abs(x - 82) - halfW(y), 46 - y, y - 151), 48, 46, 116, 151);
  const cyl = (r, bias) => (x, y) => {
    const u = clamp((x + 0.5 - 82) / halfW(y + 0.5), -1, 1), z = Math.sqrt(1 - u * u);
    let t = 0.16 + 0.62 * Math.max(0, -0.6 * u + 0.72 * z) + bias;
    t += (halfW(y - 2) - halfW(y + 3)) * -0.03;
    if (u > 0.74 && u < 0.9) t += 0.2;
    if (y > 145) t -= (y - 145) * 0.06;
    if (u > -0.66 && u < -0.46 && y > 54 && y < 142) return r[r.length - 1];
    if (u > -0.38 && u < -0.3 && y > 58 && y < 138) t += 0.24;
    return tone(r, t, x, y);
  };
  function drop(x, y, r) {
    add(join(disc(x, y, r), poly([[x - r * 0.86, y - r * 0.4], [x, y - r * 2.2], [x + r * 0.86, y - r * 0.4]])), vol(AQ, r, { bias: 0.08 }), col("10386c"));
    dot(x - r * 0.35, y - r * 0.2, WHITE);
  }
  function build() {
    const bottle = sprite(() => {
      add(body, cyl(BL, 0), INK);
      // 白い波の帯
      const wv = shape((x, y) => Math.max(body(x, y), 114 + Math.sin(x * 0.13) * 5 - y, y - (130 + Math.sin(x * 0.13 + 1) * 5)), 48, 108, 116, 136);
      add(wv, cyl(WS, 0.06), BL[2]);
      const wv2 = shape((x, y) => Math.max(body(x, y), 133 + Math.sin(x * 0.13 + 1) * 5 - y, y - (137 + Math.sin(x * 0.13 + 1.6) * 5)), 48, 127, 116, 143);
      add(wv2, cyl(AQ, 0.04), 0);
      // 握りの溝
      for (const y of [93, 99, 105]) {
        const w = halfW(y) - 3;
        stroke([[82 - w, y - 1], [82 - w / 2, y + 1], [82, y + 2], [82 + w / 2, y + 1], [82 + w, y - 1]], BL[1], 2);
        stroke([[82 - w, y + 1], [82 - w / 2, y + 3], [82, y + 4], [82 + w / 2, y + 3], [82 + w, y + 1]], BL[6]);
      }
      arc(82, 60, 28, 7, 0.3, 2.84, BL[2], 2);
      arc(82, 141, 30, 7, 0.2, 2.94, BL[1], 2);
      // ふた
      add(rbox(60, 34, 104, 49, 4), vol(WS, 5, { gx: 76, gy: 38, rad: 30, tex: x => (x % 5 < 2 ? -0.18 : 0.02) }), INK, 3);
      add(rbox(63, 31, 101, 36, 2), vol(WS, 3, { bias: 0.1 }), INK);
      stroke([[62, 46], [102, 46]], BL[4], 2);
      add(poly([[71,32],[74,22],[90,22],[93,32]]), vol(WS, 7, { spec: 0.98 }), INK, 1);
      add(rbox(76, 14, 88, 23, 4), vol(WS, 5, { spec: 0.975 }), INK);
      stroke([[77, 21], [87, 21]], BL[4], 2);
      dot(79, 17, WHITE);
      // 結露
      for (const [x, y, r] of [[99,72,2.8],[104,84,1.8],[94,88,1.5],[66,126,2.2],[100,106,2],[62,68,1.6]]) {
        add(disc(x, y, r, r * 1.2), vol(AQ, 2, { bias: 0.1 }), BL[1]);
        dot(x - 1, y - 1, WHITE);
      }
    });
    return { bottle };
  }
  function scene(f, S) {
    const p = (f % 24) / 24;
    const h = p < 0.72 ? 4 * (p / 0.72) * (1 - p / 0.72) * 6 : 0;
    const q = p < 0.72 ? 0 : Math.sin((p - 0.72) / 0.28 * Math.PI);
    spin(S.bottle, 82, 151, 0, 0, -h, 1 + q * 0.06, 1 - q * 0.055);
    for (const [x, y0, ph, r] of [[34, 62, 0, 5], [130, 46, 16, 4.4], [136, 96, 32, 5], [29, 108, 24, 3.6]]) {
      const t = (f + ph) % 48;
      if (t < 30) drop(x, y0 + t * t * 0.028, r * Math.min(1, (t + 2) / 8));
      else if (t < 36) for (const s of [-1, 1]) add(disc(x + s * (t - 28) * 1.2, y0 + 25 - (t - 30) * 0.8, 1.6), AQ[3], col("10386c"));
    }
    spark(109, 58, 7 * pulse(f, 8, 12));
    spark(56, 30, 5 * pulse(f, 30, 12), col("8cd2ff"));
  }

  let parts = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    fb.fill(0);
    scene(f, parts);
    return finish();
  };
})();
return sport_water_bottle_sport_hi;
},
function(){
const sport_gym_barbell_hi = (() => {
  // 黒いバーベル　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = fb;
  let ax0 = N, ay0 = N, ax1 = -1, ay1 = -1;

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const pulse = (f, at, len) => { const t = ((f - at) % 48 + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y, d = 0.7) {
    const n = r.length - 1;
    const k = Math.floor(t * n + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // 形（内側が負の距離）
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const u = x - x0 - t * dx, v = y - y0 - t * dy;
      return Math.sqrt(u * u + v * v) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function rbox(x0, y0, x1, y1, r = 0) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r;
    return shape((x, y) => {
      const qx = Math.abs(x - cx) - hx, qy = Math.abs(y - cy) - hy;
      const a = qx > 0 ? qx : 0, b = qy > 0 ? qy : 0;
      return Math.sqrt(a * a + b * b) + Math.min(Math.max(qx, qy), 0) - r;
    }, x0, y0, x1, y1);
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || !c) return;
    lay[y * N + x] = c;
    if (x < ax0) ax0 = x;
    if (x > ax1) ax1 = x;
    if (y < ay0) ay0 = y;
    if (y > ay1) ay1 = y;
  }
  function paint(s, shader) {
    const b = s.box, fn = typeof shader === "function";
    const xa = Math.max(1, Math.floor(b[0])), xb = Math.min(N - 2, Math.ceil(b[2]));
    const ya = Math.max(1, Math.floor(b[1])), yb = Math.min(N - 2, Math.ceil(b[3]));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s(x + 0.5, y + 0.5);
        if (d <= 0) put(x, y, fn ? shader(x, y, -d, s) : shader);
      }
    }
  }
  // 左上光源の丸み付き陰影
  function vol(r, depth, o = {}) {
    const { gx = 0, gy = 0, rad = 0, tex, spec = 0, bias = 0, dith = 0.7 } = o;
    return (x, y, d, s) => {
      const px = x + 0.5, py = y + 0.5;
      const q = d >= depth ? 1 : d / depth;
      let nx = 0, ny = 0;
      if (q < 1) {
        const a = s(px + 1, py) + d, b = s(px, py + 1) + d;
        const k = (1 - q) / (Math.sqrt(a * a + b * b) || 1);
        nx = a * k; ny = b * k;
      }
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let t = 0.12 + 0.72 * (nx * -0.48 + ny * -0.62 + nz * 0.62) + bias;
      if (rad) t -= ((px - gx) * 0.6 + (py - gy) * 0.8) / rad * 0.24;
      if (q < 0.25 && nx * 0.6 + ny * 0.8 > 0.5) t += 0.18;
      if (spec && nx * -0.27 + ny * -0.35 + nz * 0.9 > spec) return r[r.length - 1];
      if (tex) t += tex(x, y);
      return tone(r, t, x, y, dith);
    };
  }
  // 部品を重ねる（下の絵と接する所に輪郭、必要なら影）
  function part(draw, line = INK, shade = 0) {
    draw();
    if (ax1 < 0) return;
    if (shade) {
      for (let y = ay0; y <= Math.min(N - 2, ay1 + shade); y++) {
        for (let x = ax0; x <= Math.min(N - 2, ax1 + shade); x++) {
          const i = y * N + x;
          if (!lay[i] && dst[i] && lay[i - shade * N - (shade >> 1)]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    for (let y = Math.max(1, ay0 - 1); y <= Math.min(N - 2, ay1 + 1); y++) {
      for (let x = Math.max(1, ax0 - 1); x <= Math.min(N - 2, ax1 + 1); x++) {
        const i = y * N + x;
        if (lay[i]) dst[i] = lay[i];
        else if (line && dst[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) dst[i] = line;
      }
    }
    for (let y = ay0; y <= ay1; y++) lay.fill(0, y * N + ax0, y * N + ax1 + 1);
    ax0 = N; ay0 = N; ax1 = -1; ay1 = -1;
  }
  const add = (s, shader, line, shade) => part(() => paint(s, shader), line, shade);
  // すでに塗った所にだけ描く細部
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && dst[y * N + x]) dst[y * N + x] = c;
  }
  function stroke(p, c, w = 1) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) dot(x + u, y + v, c);
      }
    }
  }
  function spark(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const m = Math.floor(r / 3);
      for (let k = -r; k <= r; k++) { const v = Math.abs(k) > r * 0.6 ? c : WHITE; put(x + k, y, v); put(x, y + k, v); }
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) if (Math.abs(i) + Math.abs(j) <= m + 1) put(x + i, y + j, Math.abs(i) + Math.abs(j) > m ? c : WHITE);
    });
  }
  // 描いた絵を部品として保存し、動かして貼る
  function sprite(draw) {
    const prev = dst, buf = new Uint32Array(N * N);
    dst = buf; draw(); dst = prev;
    const idx = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      idx.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, idx: Int32Array.from(idx), box: [x0, y0, x1, y1] };
  }
  function stamp(s, dx = 0, dy = 0, line = INK, shade = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    part(() => { for (const i of s.idx) put(i % N + dx, ((i / N) | 0) + dy, s.buf[i]); }, line, shade);
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        screen[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N] ? INK : 0);
      }
    }
    for (let y = N - 2; y > 2; y--) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!screen[i] && screen[i - N] === INK && fb[i - N * 2]) screen[i] = INK;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const BK = ramp("0a0812 141120 201c30 302a46 46405e 66607e 928cac d4d0ea");
  const SV = ramp("34385a 52587a 767e9e 9ea6c2 c4cadc e6e9f6 ffffff");
  const grain = (x, y) => (hash(x, y) > 0.9 ? 0.07 : 0) + (noise(x * 0.5, y * 0.5) - 0.5) * 0.06;
  function plates(m) {
    const X = x => (m < 0 ? x : 164 - x);
    const box = (a, y0, b, y1, r) => rbox(Math.min(X(a), X(b)), y0, Math.max(X(a), X(b)), y1, r);
    return sprite(() => {
      // 外側の軸先
      add(box(10, 76, 24, 90, 3), vol(SV, 6, { spec: 0.975 }), INK);
      add(box(10, 74, 14, 92, 2), vol(SV, 3), INK);
      // 小さい重り
      add(box(21, 55, 36, 111, 6), vol(BK, 7, { gx: X(28), gy: 74, rad: 36, spec: 0.982, tex: grain }), INK);
      stroke([[X(25), 62], [X(25), 104]], BK[5], 2);
      stroke([[X(32), 60], [X(32), 106]], BK[1], 2);
      // 大きい重り
      add(box(35, 39, 54, 127, 8), vol(BK, 9, { gx: X(42), gy: 62, rad: 52, spec: 0.982, tex: grain }), INK, 3);
      stroke([[X(39), 48], [X(39), 118]], BK[5], 2);
      stroke([[X(40), 52], [X(40), 72]], BK[6]);
      stroke([[X(47), 44], [X(47), 122]], BK[1], 2);
      stroke([[X(49), 46], [X(49), 120]], BK[4]);
      for (const y of [56, 110]) { stroke([[X(38), y], [X(51), y]], BK[1], 2); stroke([[X(38), y + 2], [X(51), y + 2]], BK[5]); }
      // 留め具
      add(box(53, 69, 63, 97, 3), vol(SV, 6, { spec: 0.975 }), INK, 2);
      stroke([[X(58), 72], [X(58), 94]], SV[1]);
      add(box(56, 63, 61, 71, 2), vol(SV, 2), INK);
    });
  }
  function build() {
    return { l: plates(-1), r: plates(1) };
  }
  function scene(f, S) {
    const up = ease((f - 6) / 12) - ease((f - 30) / 12);
    const bend = 4 * pulse(f, 6, 9) - 2.6 * pulse(f, 15, 7) - 2.4 * pulse(f, 30, 8) + 3.4 * pulse(f, 41, 7);
    const y = 91 - Math.round(up * 16);
    const dy = y - 83, b = Math.round(bend);
    const mid = x => y + bend * ((x - 82) / 55) ** 2;
    add(shape((x, v) => Math.max(Math.abs(v - mid(x)) - 5.2, Math.abs(x - 82) - 40), 42, y - 10, 122, y + 12), (x, v, d) => {
      const u = clamp((v + 0.5 - mid(x + 0.5)) / 5.2, -1, 1);
      let t = 0.24 + 0.58 * Math.max(0, -0.7 * u + 0.6 * Math.sqrt(1 - u * u));
      if (u > 0.55) t += 0.16;
      if (Math.abs(x - 82) < 17 && ((x + v) % 4 === 0 || (x - v + 200) % 4 === 0)) t -= 0.22;
      if (u > -0.6 && u < -0.25) t += 0.26;
      return tone(SV, t, x, v);
    }, INK);
    for (const x of [63, 101]) add(rbox(x - 1.5, mid(x) - 6.5, x + 1.5, mid(x) + 6.5, 1), vol(SV, 2), INK);
    stamp(S.l, 0, dy + b, INK, 2);
    stamp(S.r, 0, dy + b, INK, 2);
    // 持ち上げる勢いの線
    const lift = pulse(f, 7, 13);
    if (lift > 0.25) {
      for (const [x, h] of [[27, 9], [45, 13], [119, 13], [137, 9]]) {
        const top = y + (x > 30 && x < 130 ? 51 : 35);
        add(cap(x, top, x, top + h * lift, 1.5), col("cfe4ff"), col("5a78b8"));
      }
    }
    spark(82, y - 30, 11 * pulse(f, 19, 12));
    spark(66, y - 20, 5 * pulse(f, 23, 10));
    spark(103, y - 24, 4 * pulse(f, 26, 9), col("8cd2ff"));
    spark(76, y + 30, 5 * pulse(f, 44, 10), col("8cd2ff"));
  }

  let parts = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    fb.fill(0);
    scene(f, parts);
    return finish();
  };
})();
return sport_gym_barbell_hi;
},
function(){
const toy_plush_panda_hi = (() => {
  // パンダぬいぐるみ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = fb;
  let ax0 = N, ay0 = N, ax1 = -1, ay1 = -1;

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wave = (f, p, ph = 0) => Math.sin(f / p * Math.PI * 2 + ph);
  const pulse = (f, at, len) => { const t = ((f - at) % 48 + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y, d = 0.7) {
    const n = r.length - 1;
    const k = Math.floor(t * n + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // 形（内側が負の距離）
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function disc(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const a = u / rx, b = v / ry, q = Math.sqrt(a * a + b * b), k = Math.sqrt(a * a / (rx * rx) + b * b / (ry * ry));
      return k ? q * (q - 1) / k : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const u = x - x0 - t * dx, v = y - y0 - t * dy;
      return Math.sqrt(u * u + v * v) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function rbox(x0, y0, x1, y1, r = 0) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r;
    return shape((x, y) => {
      const qx = Math.abs(x - cx) - hx, qy = Math.abs(y - cy) - hy;
      const a = qx > 0 ? qx : 0, b = qy > 0 ? qy : 0;
      return Math.sqrt(a * a + b * b) + Math.min(Math.max(qx, qy), 0) - r;
    }, x0, y0, x1, y1);
  }
  function poly(p) {
    const n = p.length, e = new Float64Array(n * 6);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + n - 1) % n], ex = r[0] - q[0], ey = r[1] - q[1];
      e.set([q[0], q[1], ex, ey, 1 / (ex * ex + ey * ey || 1), r[1]], i * 6);
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return shape((x, y) => {
      // 外側の離れた点は矩形までの距離で足りる
      const ox = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, oy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
      if (ox > 3 || oy > 3) return ox > oy ? ox : oy;
      let d = 1e9, sign = 1;
      for (let k = 0; k < n * 6; k += 6) {
        const wx = x - e[k], wy = y - e[k + 1], ex = e[k + 2], ey = e[k + 3];
        let t = (wx * ex + wy * ey) * e[k + 4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = wx - ex * t, py = wy - ey * t, q = px * px + py * py;
        if (q < d) d = q;
        if ((e[k + 1] > y) !== (e[k + 5] > y) && wx < wy * ex / ey) sign = -sign;
      }
      return Math.sqrt(d) * sign;
    }, x0, y0, x1, y1);
  }
  // 閉じた点列をなめらかな曲線にする
  function curve(p, k = 3) {
    const out = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let s = 0; s < k; s++) {
        const t = s / k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    return out;
  }
  const blob = p => poly(curve(p));
  const join = (...s) => shape((x, y) => { let d = 1e9; for (const f of s) d = Math.min(d, f(x, y)); return d; },
    Math.min(...s.map(f => f.box[0])), Math.min(...s.map(f => f.box[1])), Math.max(...s.map(f => f.box[2])), Math.max(...s.map(f => f.box[3])));
  const fuzz = (a, amp, sc) => shape((x, y) => a(x, y) + (noise(x * sc, y * sc) - 0.5) * amp, a.box[0] - amp, a.box[1] - amp, a.box[2] + amp, a.box[3] + amp);

  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || !c) return;
    lay[y * N + x] = c;
    if (x < ax0) ax0 = x;
    if (x > ax1) ax1 = x;
    if (y < ay0) ay0 = y;
    if (y > ay1) ay1 = y;
  }
  function paint(s, shader) {
    const b = s.box, fn = typeof shader === "function";
    const xa = Math.max(1, Math.floor(b[0])), xb = Math.min(N - 2, Math.ceil(b[2]));
    const ya = Math.max(1, Math.floor(b[1])), yb = Math.min(N - 2, Math.ceil(b[3]));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s(x + 0.5, y + 0.5);
        if (d <= 0) put(x, y, fn ? shader(x, y, -d, s) : shader);
      }
    }
  }
  // 左上光源の丸み付き陰影
  function vol(r, depth, o = {}) {
    const { gx = 0, gy = 0, rad = 0, tex, spec = 0, bias = 0, dith = 0.7 } = o;
    return (x, y, d, s) => {
      const px = x + 0.5, py = y + 0.5;
      const q = d >= depth ? 1 : d / depth;
      let nx = 0, ny = 0;
      if (q < 1) {
        const a = s(px + 1, py) + d, b = s(px, py + 1) + d;
        const k = (1 - q) / (Math.sqrt(a * a + b * b) || 1);
        nx = a * k; ny = b * k;
      }
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let t = 0.12 + 0.72 * (nx * -0.48 + ny * -0.62 + nz * 0.62) + bias;
      if (rad) t -= ((px - gx) * 0.6 + (py - gy) * 0.8) / rad * 0.24;
      if (q < 0.25 && nx * 0.6 + ny * 0.8 > 0.5) t += 0.18;
      if (spec && nx * -0.27 + ny * -0.35 + nz * 0.9 > spec) return r[r.length - 1];
      if (tex) t += tex(x, y);
      return tone(r, t, x, y, dith);
    };
  }
  // 部品を重ねる（下の絵と接する所に輪郭、必要なら影）
  function part(draw, line = INK, shade = 0) {
    draw();
    if (ax1 < 0) return;
    if (shade) {
      for (let y = ay0; y <= Math.min(N - 2, ay1 + shade); y++) {
        for (let x = ax0; x <= Math.min(N - 2, ax1 + shade); x++) {
          const i = y * N + x;
          if (!lay[i] && dst[i] && lay[i - shade * N - (shade >> 1)]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    for (let y = Math.max(1, ay0 - 1); y <= Math.min(N - 2, ay1 + 1); y++) {
      for (let x = Math.max(1, ax0 - 1); x <= Math.min(N - 2, ax1 + 1); x++) {
        const i = y * N + x;
        if (lay[i]) dst[i] = lay[i];
        else if (line && dst[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) dst[i] = line;
      }
    }
    for (let y = ay0; y <= ay1; y++) lay.fill(0, y * N + ax0, y * N + ax1 + 1);
    ax0 = N; ay0 = N; ax1 = -1; ay1 = -1;
  }
  const add = (s, shader, line, shade) => part(() => paint(s, shader), line, shade);
  // すでに塗った所にだけ描く細部
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && dst[y * N + x]) dst[y * N + x] = c;
  }
  function stroke(p, c, w = 1) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) dot(x + u, y + v, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const p = [];
    for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    stroke(p, c, w);
  }
  function spark(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const m = Math.floor(r / 3);
      for (let k = -r; k <= r; k++) { const v = Math.abs(k) > r * 0.6 ? c : WHITE; put(x + k, y, v); put(x, y + k, v); }
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) if (Math.abs(i) + Math.abs(j) <= m + 1) put(x + i, y + j, Math.abs(i) + Math.abs(j) > m ? c : WHITE);
    });
  }
  // 描いた絵を部品として保存し、動かして貼る
  function sprite(draw) {
    const prev = dst, buf = new Uint32Array(N * N);
    dst = buf; draw(); dst = prev;
    const idx = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      idx.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, idx: Int32Array.from(idx), box: [x0, y0, x1, y1] };
  }
  function stamp(s, dx = 0, dy = 0, line = INK, shade = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    part(() => { for (const i of s.idx) put(i % N + dx, ((i / N) | 0) + dy, s.buf[i]); }, line, shade);
  }
  function twice(s) {
    const M = N * 2, out = new Uint32Array(M * M), b = s.buf;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x, p = b[i], a = b[i - N], r = b[i + 1], l = b[i - 1], d = b[i + N], o = y * 2 * M + x * 2;
        out[o] = l === a && l !== d && a !== r ? a : p;
        out[o + 1] = a === r && a !== l && r !== d ? r : p;
        out[o + M] = d === l && d !== r && l !== a ? l : p;
        out[o + M + 1] = r === d && r !== a && d !== l ? d : p;
      }
    }
    return out;
  }
  // 支点(px,py)まわりに回転・伸縮して貼る
  function spin(s, px, py, ang, dx = 0, dy = 0, sx = 1, sy = 1, line = INK, shade = 0) {
    if (!s.big) s.big = twice(s);
    const c = Math.cos(ang), n = Math.sin(ang), b = s.box;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [u, v] of [[b[0], b[1]], [b[2] + 1, b[1]], [b[0], b[3] + 1], [b[2] + 1, b[3] + 1]]) {
      const X = px + dx + (u - px) * sx * c - (v - py) * sy * n, Y = py + dy + (u - px) * sx * n + (v - py) * sy * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    part(() => {
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
        for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
          const X = x + 0.5 - px - dx, Y = y + 0.5 - py - dy;
          const u = px + (X * c + Y * n) / sx, v = py + (Y * c - X * n) / sy;
          if (u >= 0 && v >= 0 && u < N && v < N) put(x, y, s.big[Math.floor(v * 2) * N * 2 + Math.floor(u * 2)]);
        }
      }
    }, line, shade);
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        screen[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N] ? INK : 0);
      }
    }
    for (let y = N - 2; y > 2; y--) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!screen[i] && screen[i - N] === INK && fb[i - N * 2]) screen[i] = INK;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const WH = ramp("6e6890 948eac b6b0c8 d4d0e2 e9e7f2 f8f7fc ffffff");
  const BK = ramp("0c0a14 17121f 241d30 352c46 4b405e 685c80");
  const RD = ramp("5e0820 8c1030 bc1a3a e63044 ff5c64 ff9c98");
  const PAD = ramp("7a4c60 a8748a cc9cac eac2c8 ffe2e2");
  const fur = (x, y) => (noise(x * 0.85 + y * 0.35, y * 0.32) - 0.5) * 0.22 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1;
  const plush = (s, r, depth, o) => add(fuzz(s, 2.6, 0.55), vol(r, depth, Object.assign({ tex: fur }, o)), INK, 2);
  function head() {
    return sprite(() => {
      for (const x of [49, 115]) {
        plush(disc(x, 31, 17), BK, 10, { bias: 0.05 });
        add(disc(x, 33, 8), vol(ramp("100c1a 1c1628 2a2238"), 5, { bias: -0.05, tex: fur }), 0);
      }
      plush(join(disc(82, 60, 43, 37), disc(57, 74, 16, 14), disc(107, 74, 16, 14)), WH, 26, { gx: 74, gy: 50, rad: 54 });
      // 頭の毛束
      add(poly([[75,26],[78,16],[83,23],[89,15],[90,27]]), vol(WH, 4, { tex: fur, bias: 0.08 }), WH[1]);
      for (const s of [-1, 1]) {
        const x = 82 + s * 19;
        add(fuzz(disc(x + s * 2, 63, 11.5, 15.5, s * -0.62 + Math.PI), 1.4, 0.6), vol(BK, 7, { tex: fur, bias: 0.04 }), WH[1]);
        add(disc(x, 61, 6.6, 7), col("d8d2ea"), INK);
        add(disc(x + s * -0.3, 61.4, 5.4, 6), vol(ramp("06040c 140e1e 2a1c2a 553640"), 5, { bias: -0.08 }), 0);
        add(disc(x - 2, 58.6, 2.3), WHITE, 0);
        dot(x + 2, 64, col("ffd0d8")); dot(x + 3, 64, col("ffd0d8"));
      }
      // 口もと
      add(disc(82, 77, 14, 11), vol(WH, 9, { bias: 0.14, tex: fur }), 0);
      arc(82, 77, 14, 11, 0.6, 2.54, WH[2]);
      add(blob([[76,70],[82,68.5],[88,70],[85,75],[82,76.5],[79,75]]), vol(BK, 4, { bias: 0.12 }), INK);
      dot(79, 71, WH[3]); dot(80, 71, WH[3]); dot(80, 70, WH[5]);
      stroke([[82,76],[82,80],[78,83],[75,81]], INK, 2);
      stroke([[82,80],[86,83],[89,81]], INK, 2);
      add(disc(82, 84.5, 3.6, 2.2), vol(RD, 2, { bias: 0.15 }), 0);
      for (const x of [54, 110]) {
        paint(disc(x, 78, 7.5, 4.5), (px, py) => ((px + py) & 1 ? col("ffa8c0") : 0));
        paint(disc(x, 78, 4.5, 2.5), col("ff94b0"));
        part(() => {}, 0);
      }
    });
  }
  function closed(open) {
    return sprite(() => {
      stamp(open, 0, 0, 0);
      for (const x of [63, 101]) {
        add(disc(x, 61, 7.4, 7.8), (px, py) => tone(BK, 0.34 + fur(px, py), px, py), 0);
        arc(x, 60, 6, 4, 0.25, 2.9, WH[4], 2);
      }
    });
  }
  function arm(s) {
    return sprite(() => {
      plush(cap(82 + s * 24, 102, 82 + s * 47, 87, 10.5, 12.5), BK, 10, {});
      add(disc(82 + s * 49, 85, 7, 7.5, s * 0.6), vol(PAD, 5, { bias: 0.04 }), BK[1]);
      for (const [dx, dy] of [[-4,-9],[2,-10],[7,-6]]) add(disc(82 + s * (49 + dx), 85 + dy, 2.4), PAD[3], BK[1]);
    });
  }
  function build() {
    const body = sprite(() => {
      plush(disc(82, 114, 34, 31), WH, 20, { gx: 74, gy: 104, rad: 42 });
      for (const y of [122, 128, 134, 140]) stroke([[82, y], [82, y + 2]], WH[1], 2);
      for (const s of [-1, 1]) {
        const x = 82 + s * 32;
        plush(disc(x, 134, 21, 16, s * 0.18), BK, 13, { bias: 0.03 });
        add(disc(x + s * 3, 137, 9.5, 8), vol(PAD, 7), BK[0], 1);
        for (const [dx, dy] of [[-8,-8],[0,-11],[8,-8]]) add(disc(x + s * 3 + dx, 137 + dy, 2.8, 2.6), vol(PAD, 2, { bias: 0.1 }), BK[0]);
      }
    });
    const bow = sprite(() => {
      for (const s of [-1, 1]) {
        add(poly([[82 + s * 1, 99], [82 + s * 7, 101], [82 + s * 19, 122], [82 + s * 12, 119], [82 + s * 7, 124]]), vol(RD, 4, { bias: -0.08 }), INK, 2);
      }
      for (const s of [-1, 1]) {
        add(blob([[82, 95], [82 + s * 13, 86], [82 + s * 24, 87], [82 + s * 25, 99], [82 + s * 22, 108], [82 + s * 11, 106], [82, 101]]), vol(RD, 8, { gx: 70, gy: 90, rad: 30, spec: 0.993 }), INK, 3);
        stroke([[82 + s * 7, 97], [82 + s * 18, 93]], RD[1], 2);
        stroke([[82 + s * 7, 100], [82 + s * 17, 102]], RD[1]);
        arc(82 + s * 17, 97, 6, 8, s < 0 ? 3.3 : 5.0, s < 0 ? 4.4 : 6.1, RD[5], 2);
      }
      add(rbox(76, 92, 88, 106, 5), vol(RD, 6, { spec: 0.99 }), INK, 2);
      dot(79, 95, WHITE); dot(80, 95, WHITE); dot(79, 96, WHITE);
    });
    const open = head();
    return { body, bow, open, shut: closed(open), left: arm(-1), right: arm(1) };
  }
  function scene(f, S) {
    const a = wave(f, 48) * 0.12, w = wave(f, 12) * 0.22;
    const dy = Math.abs(wave(f, 24)) * -1.6;
    stamp(S.body);
    spin(S.left, 58, 103, w + 0.06, 0, dy * 0.5);
    spin(S.right, 106, 103, w - 0.06, 0, dy * 0.5);
    spin(f >= 30 && f < 34 ? S.shut : S.open, 82, 94, a, 0, dy, 1, 1, INK, 3);
    stamp(S.bow, a * 14, dy * 0.5, INK, 2);
    spark(141, 40, 7 * pulse(f, 8, 12), col("ff9cb4"));
    spark(23, 44, 6 * pulse(f, 26, 12));
    spark(146, 118, 4.5 * pulse(f, 38, 11));
  }

  let parts = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    fb.fill(0);
    scene(f, parts);
    return finish();
  };
})();
return toy_plush_panda_hi;
},
function(){
const toy_plush_penguin_hi = (() => {
  // ペンギンぬいぐるみ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let dst = fb;
  let ax0 = N, ay0 = N, ax1 = -1, ay1 = -1;

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wave = (f, p, ph = 0) => Math.sin(f / p * Math.PI * 2 + ph);
  const pulse = (f, at, len) => { const t = ((f - at) % 48 + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y, d = 0.7) {
    const n = r.length - 1;
    const k = Math.floor(t * n + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  // 形（内側が負の距離）
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function disc(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const a = u / rx, b = v / ry, q = Math.sqrt(a * a + b * b), k = Math.sqrt(a * a / (rx * rx) + b * b / (ry * ry));
      return k ? q * (q - 1) / k : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const u = x - x0 - t * dx, v = y - y0 - t * dy;
      return Math.sqrt(u * u + v * v) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const n = p.length, e = new Float64Array(n * 6);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let i = 0; i < n; i++) {
      const q = p[i], r = p[(i + n - 1) % n], ex = r[0] - q[0], ey = r[1] - q[1];
      e.set([q[0], q[1], ex, ey, 1 / (ex * ex + ey * ey || 1), r[1]], i * 6);
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return shape((x, y) => {
      // 外側の離れた点は矩形までの距離で足りる
      const ox = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, oy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
      if (ox > 3 || oy > 3) return ox > oy ? ox : oy;
      let d = 1e9, sign = 1;
      for (let k = 0; k < n * 6; k += 6) {
        const wx = x - e[k], wy = y - e[k + 1], ex = e[k + 2], ey = e[k + 3];
        let t = (wx * ex + wy * ey) * e[k + 4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = wx - ex * t, py = wy - ey * t, q = px * px + py * py;
        if (q < d) d = q;
        if ((e[k + 1] > y) !== (e[k + 5] > y) && wx < wy * ex / ey) sign = -sign;
      }
      return Math.sqrt(d) * sign;
    }, x0, y0, x1, y1);
  }
  // 閉じた点列をなめらかな曲線にする
  function curve(p, k = 3) {
    const out = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let s = 0; s < k; s++) {
        const t = s / k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    return out;
  }
  const blob = p => poly(curve(p));
  const join = (...s) => shape((x, y) => { let d = 1e9; for (const f of s) d = Math.min(d, f(x, y)); return d; },
    Math.min(...s.map(f => f.box[0])), Math.min(...s.map(f => f.box[1])), Math.max(...s.map(f => f.box[2])), Math.max(...s.map(f => f.box[3])));
  const fuzz = (a, amp, sc) => shape((x, y) => a(x, y) + (noise(x * sc, y * sc) - 0.5) * amp, a.box[0] - amp, a.box[1] - amp, a.box[2] + amp, a.box[3] + amp);

  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || !c) return;
    lay[y * N + x] = c;
    if (x < ax0) ax0 = x;
    if (x > ax1) ax1 = x;
    if (y < ay0) ay0 = y;
    if (y > ay1) ay1 = y;
  }
  function paint(s, shader) {
    const b = s.box, fn = typeof shader === "function";
    const xa = Math.max(1, Math.floor(b[0])), xb = Math.min(N - 2, Math.ceil(b[2]));
    const ya = Math.max(1, Math.floor(b[1])), yb = Math.min(N - 2, Math.ceil(b[3]));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s(x + 0.5, y + 0.5);
        if (d <= 0) put(x, y, fn ? shader(x, y, -d, s) : shader);
      }
    }
  }
  // 左上光源の丸み付き陰影
  function vol(r, depth, o = {}) {
    const { gx = 0, gy = 0, rad = 0, tex, spec = 0, bias = 0, dith = 0.7 } = o;
    return (x, y, d, s) => {
      const px = x + 0.5, py = y + 0.5;
      const q = d >= depth ? 1 : d / depth;
      let nx = 0, ny = 0;
      if (q < 1) {
        const a = s(px + 1, py) + d, b = s(px, py + 1) + d;
        const k = (1 - q) / (Math.sqrt(a * a + b * b) || 1);
        nx = a * k; ny = b * k;
      }
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let t = 0.12 + 0.72 * (nx * -0.48 + ny * -0.62 + nz * 0.62) + bias;
      if (rad) t -= ((px - gx) * 0.6 + (py - gy) * 0.8) / rad * 0.24;
      if (q < 0.25 && nx * 0.6 + ny * 0.8 > 0.5) t += 0.18;
      if (spec && nx * -0.27 + ny * -0.35 + nz * 0.9 > spec) return r[r.length - 1];
      if (tex) t += tex(x, y);
      return tone(r, t, x, y, dith);
    };
  }
  // 部品を重ねる（下の絵と接する所に輪郭、必要なら影）
  function part(draw, line = INK, shade = 0) {
    draw();
    if (ax1 < 0) return;
    if (shade) {
      for (let y = ay0; y <= Math.min(N - 2, ay1 + shade); y++) {
        for (let x = ax0; x <= Math.min(N - 2, ax1 + shade); x++) {
          const i = y * N + x;
          if (!lay[i] && dst[i] && lay[i - shade * N - (shade >> 1)]) dst[i] = mix(dst[i], INK, 0.34);
        }
      }
    }
    for (let y = Math.max(1, ay0 - 1); y <= Math.min(N - 2, ay1 + 1); y++) {
      for (let x = Math.max(1, ax0 - 1); x <= Math.min(N - 2, ax1 + 1); x++) {
        const i = y * N + x;
        if (lay[i]) dst[i] = lay[i];
        else if (line && dst[i] && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) dst[i] = line;
      }
    }
    for (let y = ay0; y <= ay1; y++) lay.fill(0, y * N + ax0, y * N + ax1 + 1);
    ax0 = N; ay0 = N; ax1 = -1; ay1 = -1;
  }
  const add = (s, shader, line, shade) => part(() => paint(s, shader), line, shade);
  // すでに塗った所にだけ描く細部
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && dst[y * N + x]) dst[y * N + x] = c;
  }
  function stroke(p, c, w = 1) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) dot(x + u, y + v, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const p = [];
    for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    stroke(p, c, w);
  }
  function spark(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const m = Math.floor(r / 3);
      for (let k = -r; k <= r; k++) { const v = Math.abs(k) > r * 0.6 ? c : WHITE; put(x + k, y, v); put(x, y + k, v); }
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) if (Math.abs(i) + Math.abs(j) <= m + 1) put(x + i, y + j, Math.abs(i) + Math.abs(j) > m ? c : WHITE);
    });
  }
  // 描いた絵を部品として保存し、動かして貼る
  function sprite(draw) {
    const prev = dst, buf = new Uint32Array(N * N);
    dst = buf; draw(); dst = prev;
    const idx = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < buf.length; i++) {
      if (!buf[i]) continue;
      idx.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, idx: Int32Array.from(idx), box: [x0, y0, x1, y1] };
  }
  function stamp(s, dx = 0, dy = 0, line = INK, shade = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    part(() => { for (const i of s.idx) put(i % N + dx, ((i / N) | 0) + dy, s.buf[i]); }, line, shade);
  }
  function twice(s) {
    const M = N * 2, out = new Uint32Array(M * M), b = s.buf;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x, p = b[i], a = b[i - N], r = b[i + 1], l = b[i - 1], d = b[i + N], o = y * 2 * M + x * 2;
        out[o] = l === a && l !== d && a !== r ? a : p;
        out[o + 1] = a === r && a !== l && r !== d ? r : p;
        out[o + M] = d === l && d !== r && l !== a ? l : p;
        out[o + M + 1] = r === d && r !== a && d !== l ? d : p;
      }
    }
    return out;
  }
  // 支点(px,py)まわりに回転・伸縮して貼る
  function spin(s, px, py, ang, dx = 0, dy = 0, sx = 1, sy = 1, line = INK, shade = 0) {
    if (!s.big) s.big = twice(s);
    const c = Math.cos(ang), n = Math.sin(ang), b = s.box;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [u, v] of [[b[0], b[1]], [b[2] + 1, b[1]], [b[0], b[3] + 1], [b[2] + 1, b[3] + 1]]) {
      const X = px + dx + (u - px) * sx * c - (v - py) * sy * n, Y = py + dy + (u - px) * sx * n + (v - py) * sy * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    part(() => {
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
        for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
          const X = x + 0.5 - px - dx, Y = y + 0.5 - py - dy;
          const u = px + (X * c + Y * n) / sx, v = py + (Y * c - X * n) / sy;
          if (u >= 0 && v >= 0 && u < N && v < N) put(x, y, s.big[Math.floor(v * 2) * N * 2 + Math.floor(u * 2)]);
        }
      }
    }, line, shade);
  }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        screen[i] = fb[i] || (fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N] ? INK : 0);
      }
    }
    for (let y = N - 2; y > 2; y--) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!screen[i] && screen[i - N] === INK && fb[i - N * 2]) screen[i] = INK;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const AQ = ramp("28447c 35609c 4a80bc 659ed6 86bcea acd6f8 d2ecff eefaff");
  const WH = ramp("808cb4 a8b4d2 ccd6ea e4ebf6 f6f8ff ffffff");
  const YE = ramp("7a3e06 a8600a d48a10 f4b01c ffcc34 ffe466 fff6b0");
  const OR = ramp("72240a a4400c d4640e f88a14 ffae34 ffd676");
  const fur = (x, y) => (noise(x * 0.75 - y * 0.2, y * 0.38) - 0.5) * 0.2 + (hash(x, y) > 0.95 ? 0.1 : 0);
  const knit = (x, y) => ((x + (y >> 1)) % 4 === 0 ? -0.12 : 0) + (y % 3 === 0 ? 0.05 : -0.02);
  function trunk() {
    return sprite(() => {
      // 頭の毛
      add(blob([[76,33],[70,20],[79,24],[82,12],[88,22],[97,18],[90,33]]), vol(AQ, 5, { tex: fur, bias: 0.05 }), INK);
      const body = blob([[82,26],[106,31],[121,49],[126,72],[133,98],[128,122],[113,137],[82,143],[51,137],[36,122],[31,98],[38,72],[43,49],[58,31]]);
      add(fuzz(body, 2, 0.6), vol(AQ, 30, { gx: 72, gy: 62, rad: 66, tex: fur }), INK);
      // 白い顔とおなか
      const face = blob([[82,50],[93,40],[108,45],[113,61],[108,77],[113,98],[113,118],[101,133],[82,138],[63,133],[51,118],[51,98],[56,77],[51,61],[56,45],[71,40]]);
      add(fuzz(face, 1.6, 0.6), vol(WH, 20, { gx: 74, gy: 70, rad: 60, tex: fur, bias: 0.06 }), AQ[3]);
      for (let y = 108; y < 134; y += 6) stroke([[82, y], [82, y + 2]], WH[1]);
      // 目
      for (const x of [66, 98]) {
        add(disc(x, 61, 5.6, 6.6), vol(ramp("06040c 161022 342a4a"), 6, { bias: -0.05 }), INK);
        add(disc(x - 1.8, 58.4, 2.4), WHITE, 0);
        dot(x + 2, 65, col("b8d4ff")); dot(x + 1, 65, col("b8d4ff"));
        arc(x, 58, 9, 9, 3.9, 5.4, AQ[3]);
        paint(disc(x < 82 ? 58 : 106, 73, 7, 4.2), (px, py) => ((px + py) & 1 ? col("ff9cbc") : col("ffc2d4")));
        part(() => {}, 0);
      }
      // くちばし
      add(blob([[72,70],[77,66],[82,64],[87,66],[92,70],[87,75],[82,80],[77,75]]), vol(OR, 7, { spec: 0.99 }), INK, 2);
      stroke([[73,71],[78,72],[82,73],[86,72],[91,71]], OR[0]);
      dot(79, 67, OR[5]); dot(80, 67, OR[5]);
      // マフラーの垂れ
      const tail = poly([[97,94],[115,92],[124,124],[107,129]]);
      add(tail, vol(YE, 6, { tex: knit, bias: -0.03 }), INK, 3);
      stroke([[101,111],[119,107]], OR[3], 3);
      stroke([[103,119],[121,115]], OR[3], 2);
      for (let i = 0; i < 5; i++) add(cap(108.5 + i * 3.7, 128 - i * 1.1, 110 + i * 3.8, 135 - i * 1.2, 1.4), YE[3], INK);
      // マフラー
      const band = blob([[39,82],[52,87],[66,91],[82,92],[98,91],[112,87],[126,80],[130,92],[116,101],[100,105],[82,107],[64,105],[48,101],[34,93]]);
      add(band, vol(YE, 9, { gx: 74, gy: 90, rad: 55, tex: knit }), INK, 4);
      stroke([[38,89],[52,95],[66,98],[82,99],[98,98],[112,94],[127,87]], OR[3], 3);
      stroke([[38,87],[52,93],[66,96],[82,97],[98,96],[112,92],[127,85]], YE[6]);
      add(disc(104, 98, 9, 8), vol(YE, 7, { tex: knit, bias: 0.04 }), INK, 2);
      arc(104, 98, 5, 4, 2.6, 5.6, YE[1]);
    });
  }
  function closed(open) {
    return sprite(() => {
      stamp(open, 0, 0, 0);
      for (const x of [66, 98]) {
        add(disc(x, 61, 7, 8), (px, py) => tone(WH, 0.8 + fur(px, py), px, py), 0);
        arc(x, 60, 6, 4, 0.25, 2.9, INK, 2);
      }
    });
  }
  function wing(s) {
    return sprite(() => {
      const x = v => 82 + s * v;
      const p = [[x(43),80],[x(55),90],[x(61),104],[x(62),117],[x(56),119],[x(47),112],[x(41),98]];
      add(fuzz(blob(p), 1.6, 0.6), vol(AQ, 9, { tex: fur, bias: s < 0 ? 0.08 : -0.05 }), INK);
      stroke([[x(46),90],[x(54),103],[x(58),112]], AQ[2]);
    });
  }
  function build() {
    const feet = sprite(() => {
      for (const s of [-1, 1]) {
        const x = 82 + s * 23;
        add(join(disc(x, 142, 14, 8), disc(x + s * 10, 145, 5.5, 5), disc(x, 147, 6, 5), disc(x - s * 9, 145, 5, 4.5)), vol(OR, 7, { spec: 0.992 }), INK);
        for (const d of [-5, 5]) stroke([[x + d, 145], [x + d, 150]], OR[1], 2);
      }
    });
    const open = trunk();
    return { feet, open, shut: closed(open), left: wing(-1), right: wing(1) };
  }
  function scene(f, S) {
    const h = Math.abs(wave(f, 24)) * 6;
    const sq = Math.max(0, 1 - h / 3);
    const flap = 0.02 + wave(f, 12) * 0.2;
    stamp(S.feet);
    spin(f >= 34 && f < 37 ? S.shut : S.open, 82, 143, 0, 0, -h, 1 + sq * 0.035, 1 - sq * 0.035);
    spin(S.left, 39, 84, flap, -sq * 2, -h + sq * 3);
    spin(S.right, 125, 84, -flap, sq * 2, -h + sq * 3);
    spark(134, 34, 8 * pulse(f, 6, 12));
    spark(28, 40, 6 * pulse(f, 22, 12), col("8cd2ff"));
    spark(146, 134, 4.5 * pulse(f, 36, 11), col("8cd2ff"));
  }

  let parts = null;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    fb.fill(0);
    scene(f, parts);
    return finish();
  };
})();
return toy_plush_penguin_hi;
}
]);
