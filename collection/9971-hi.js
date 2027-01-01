window.pixelBatch("9971-hi",[
function(){
const toy_building_castle_hi = (() => {
  // 積み木のお城　12fps・48コマ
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
  const join = (...s) => shape((x, y) => { let d = 1e9; for (const f of s) d = Math.min(d, f(x, y)); return d; },
    Math.min(...s.map(f => f.box[0])), Math.min(...s.map(f => f.box[1])), Math.max(...s.map(f => f.box[2])), Math.max(...s.map(f => f.box[3])));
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

  const RD = ramp("6a0c1c 941826 c42830 e84038 ff6a4c ff9e7a ffd0b0");
  const BL = ramp("10205c 1a3488 244cb4 2e6cdc 4a92f4 80bcff c4e4ff");
  const YE = ramp("86500a b0740c dc9c12 fac422 ffdc48 ffee84 fffac4");
  const NA = ramp("7a5636 a07a50 c4a070 e0c294 f4dcb2 fff0d2 fffaee");
  const grain = (x, y) => (Math.sin(y * 0.95 + noise(x * 0.07, y * 0.16) * 11) > 0.82 ? -0.11 : 0) + (noise(x * 0.25, y * 0.9) - 0.5) * 0.08;
  // 正面・上面・右側面をもつ積み木
  function block(x0, y0, x1, y1, r, k = 6) {
    add(poly([[x0, y0], [x0 + k, y0 - k], [x1 + k, y0 - k], [x1, y0]]), vol(r, 2, { bias: 0.2, tex: grain }), INK);
    add(poly([[x1, y0], [x1 + k, y0 - k], [x1 + k, y1 - k], [x1, y1]]), vol(r, 2, { bias: -0.24, tex: grain }), INK);
    add(rbox(x0, y0, x1, y1, 2), vol(r, 3.5, { gx: (x0 + x1) / 2, gy: (y0 + y1) / 2, rad: Math.max(x1 - x0, y1 - y0), tex: grain }), INK);
  }
  function cylinder(cx, w, y0, y1, r) {
    const body = join(rbox(cx - w, y0, cx + w, y1 - 3, 0), disc(cx, y1 - 5, w, 5));
    add(body, (x, y) => {
      const u = clamp((x + 0.5 - cx) / w, -1, 1);
      let t = 0.2 + 0.62 * Math.max(0, -0.6 * u + 0.7 * Math.sqrt(1 - u * u)) + grain(x, y);
      if (u > 0.72) t += 0.14;
      return tone(r, t, x, y);
    }, INK);
  }
  function cone(cx, w, y0, y1, r) {
    const body = join(poly([[cx, y0], [cx + w, y1], [cx - w, y1]]), disc(cx, y1, w, 5));
    add(body, (x, y) => {
      const half = Math.max(2, w * (y + 0.5 - y0) / (y1 - y0)), u = clamp((x + 0.5 - cx) / half, -1, 1);
      let t = 0.18 + 0.66 * Math.max(0, -0.62 * u + 0.68 * Math.sqrt(1 - u * u)) + grain(x, y) * 0.7;
      if (u > 0.76) t += 0.14;
      return tone(r, t, x, y);
    }, INK, 2);
    arc(cx, y1, w - 1, 4, 0.15, 3.0, r[1]);
  }
  function build() {
    const base = sprite(() => {
      // 左右の塔
      for (const cx of [32, 128]) {
        cylinder(cx, 15, 73, 112, YE);
        add(join(disc(cx, 92, 5, 5), rbox(cx - 5, 92, cx + 5, 102, 0)), vol(NA, 3, { bias: -0.1 }), YE[1]);
        add(join(disc(cx, 93, 2.5, 2.5), rbox(cx - 2.5, 93, cx + 2.5, 100, 0)), col("3a2038"), NA[1]);
        cone(cx, 19, 40, 73, BL);
      }
      // 中央の大きな積み木
      block(53, 73, 104, 104, NA);
      add(disc(79, 88, 10), vol(BL, 5, { spec: 0.99 }), INK, 2);
      add(join(rbox(76.5, 80.5, 81.5, 95.5, 1), rbox(71.5, 85.5, 86.5, 90.5, 1)), vol(NA, 2, { bias: 0.25 }), BL[1]);
      for (const x of [57, 95]) add(rbox(x, 79, x + 5, 98, 2), vol(RD, 2), NA[0]);
      // 土台
      block(15, 112, 50, 146, BL);
      block(108, 112, 143, 146, RD);
      const arch = cut(rbox(52, 106, 106, 146, 2), join(disc(79, 132, 12, 13), rbox(67, 132, 91, 150, 0)));
      add(poly([[52,106],[58,100],[112,100],[106,106]]), vol(NA, 2, { bias: 0.2, tex: grain }), INK);
      add(poly([[106,106],[112,100],[112,140],[106,146]]), vol(NA, 2, { bias: -0.24, tex: grain }), INK);
      add(join(disc(79, 132, 12, 13), rbox(67, 132, 91, 146, 0)), vol(ramp("24101c 42202a 66382c"), 9, { bias: -0.1 }), 0);
      add(arch, vol(NA, 3.5, { gx: 79, gy: 124, rad: 54, tex: grain }), INK);
      for (let i = 0; i <= 6; i++) {
        const a = Math.PI + i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a);
        stroke([[79 + c * 13, 132 + s * 14], [79 + c * 20, 132 + s * 21]], NA[1]);
      }
      arc(79, 132, 20.5, 21.5, Math.PI, Math.PI * 2, NA[1]);
      // 飾りの形抜き
      add(poly([[32.5,119],[41,136],[24,136]]), vol(YE, 3), BL[0], 1);
      add(disc(125.5, 129, 8.5), vol(YE, 4, { spec: 0.99 }), RD[0], 1);
      // 小さな積み木
      block(54, 66, 64, 74, RD, 4);
      block(94, 66, 104, 74, BL, 4);
    });
    const roof = sprite(() => {
      block(57, 62, 99, 72, YE);
      add(poly([[82,33],[110,56],[104,62],[76,39]]), vol(RD, 3, { bias: -0.12, tex: grain }), INK);
      add(poly([[76,34],[105,64],[50,64]]), vol(RD, 5, { gx: 72, gy: 46, rad: 40, tex: grain }), INK, 2);
      stroke([[75,40],[57,60]], RD[5], 2);
      add(disc(76, 55, 5), vol(NA, 4, { bias: 0.08 }), RD[0], 1);
      add(disc(76, 31, 5.5), vol(YE, 5, { spec: 0.975 }), INK, 2);
      dot(74, 29, WHITE);
    });
    return { base, roof };
  }
  function scene(f, S) {
    const hop = f >= 8 && f < 24 ? Math.sin((f - 8) / 16 * Math.PI) * 17 : f >= 24 && f < 31 ? Math.sin((f - 24) / 7 * Math.PI) * 4 : 0;
    stamp(S.base);
    stamp(S.roof, 0, -hop, INK, 3);
    // はためく旗
    for (const [cx, r, ph] of [[32, RD, 0], [128, YE, 1.8]]) {
      add(cap(cx, 40, cx, 25, 1.3), col("d8dcee"), INK);
      const s = cx < 80 ? -1 : 1, w = k => wave(f, 12, -k * 1.6 + ph) * k * 1.6;
      add(poly([[cx, 25], [cx + s * 8, 26 + w(1)], [cx + s * 16, 29 + w(2)], [cx + s * 8, 33 + w(1)], [cx, 35]]), vol(r, 4, { bias: 0.08 }), INK);
    }
    // 着地のほこり
    const t = f - 31;
    if (t >= -7 && t < 0) {
      for (const s of [-1, 1]) add(disc(80 + s * (34 + (t + 7) * 2), 66 - (t + 7), 3.5 + t * 0.35 + 0.8), col("e4e8f6"), col("6c7098"));
    }
    spark(52, 30, 7 * pulse(f, 12, 12));
    spark(110, 24, 6 * pulse(f, 18, 12), col("8cd2ff"));
    spark(146, 60, 4.5 * pulse(f, 36, 11));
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
return toy_building_castle_hi;
},
function(){
const toy_wooden_plane_hi = (() => {
  // 木のおもちゃ飛行機　12fps・48コマ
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

  const WD = ramp("4c220e 743812 9c5420 c47430 e29646 f6ba66 ffda94 ffefc4");
  const RD = ramp("5c0a18 881422 b4202c dc3034 fc5444 ff8c6c ffc4a4");
  const DK = ramp("3a1a10 5a2c14 7c421c");
  const grain = (x, y) => (Math.sin(y * 0.8 + noise(x * 0.05, y * 0.13) * 13) > 0.76 ? -0.14 : 0) + (noise(x * 0.14, y * 1.1) - 0.5) * 0.14;
  const wood = (s, depth, o) => add(s, vol(WD, depth, Object.assign({ tex: grain }, o)), INK, 2);
  const red = (s, depth, o) => add(s, vol(RD, depth, Object.assign({ spec: 0.99 }, o)), INK, 2);
  function peg(x, y, r = 3) {
    add(disc(x, y, r), vol(WD, r, { bias: 0.14 }), DK[0]);
    dot(x - 1, y - 1, WD[7]);
  }
  function build() {
    const plane = sprite(() => {
      // 尾翼
      red(blob([[11,43],[24,39],[35,48],[44,66],[46,78],[22,80],[12,62]]), 8);
      stroke([[17,51],[24,48],[31,54],[38,68]], RD[5], 2);
      peg(25, 63, 4);
      // 支柱
      for (const x of [55, 99]) { wood(rbox(x, 50, x + 9, 82, 3), 4, { bias: -0.1 }); }
      // 操縦士
      add(disc(80, 66, 11.5), vol(NA, 10, { spec: 0.992 }), INK, 2);
      add(both(disc(80, 66, 13), rbox(60, 50, 100, 63, 0)), vol(RD, 7, { spec: 0.99 }), INK);
      add(rbox(84, 59.5, 98, 64, 2), vol(RD, 2), INK);
      add(disc(85, 68, 1.6, 2.2), INK, 0);
      add(disc(91, 69, 1.4, 2), INK, 0);
      paint(disc(83, 72, 2.6, 1.6), col("ff8c84")); part(() => {}, 0);
      arc(88, 72, 4, 3, 0.4, 2.2, INK);
      // 上の翼
      wood(blob([[39,44],[56,38],[84,37],[112,40],[123,46],[115,54],[86,55],[54,55],[40,52]]), 7, { bias: 0.08, gx: 80, gy: 44, rad: 70 });
      red(both(blob([[39,44],[56,38],[84,37],[112,40],[123,46],[115,54],[86,55],[54,55],[40,52]]), rbox(106, 30, 130, 60, 0)), 6);
      red(both(blob([[39,44],[56,38],[84,37],[112,40],[123,46],[115,54],[86,55],[54,55],[40,52]]), rbox(30, 30, 52, 60, 0)), 6);
      peg(59.5, 46); peg(103.5, 46);
      // 胴体
      wood(blob([[17,81],[30,74],[52,73],[66,72],[76,77],[92,76],[110,73],[124,80],[128,92],[124,104],[108,112],[80,114],[54,108],[32,97],[18,90]]), 17, { gx: 76, gy: 86, rad: 62, spec: 0.995 });
      stroke([[64,74],[70,78],[80,80],[94,78],[100,74]], DK[0], 2);
      stroke([[65,77],[71,81],[80,83],[93,81],[100,77]], WD[6]);
      // 機首の赤い輪
      red(rbox(118, 78, 133, 107, 6), 8);
      stroke([[121,80],[121,104]], RD[1], 2);
      // 水平尾翼
      wood(blob([[9,80],[22,77],[40,80],[46,85],[36,91],[16,90],[9,86]]), 5, { bias: 0.06 });
      // 下の翼
      wood(blob([[44,96],[60,91],[92,91],[112,96],[116,102],[106,108],[76,110],[50,106]]), 7, { bias: 0.04 });
      red(both(blob([[44,96],[60,91],[92,91],[112,96],[116,102],[106,108],[76,110],[50,106]]), rbox(100, 80, 124, 120, 0)), 6);
      stroke([[52,98],[70,95],[96,96]], WD[6], 2);
      peg(59, 101); peg(92, 101);
      // 脚
      for (const x of [62, 108]) { add(cap(x + (x < 80 ? 6 : -6), 106, x, 128, 3.5), vol(WD, 3, { bias: -0.14 }), INK); }
      add(cap(62, 128, 108, 128, 2.5), vol(WD, 2, { bias: -0.2 }), INK);
      // 車輪
      for (const x of [62, 108]) {
        red(disc(x, 130, 16), 7);
        add(disc(x, 130, 9), vol(WD, 5, { tex: (u, v) => (Math.sin(Math.hypot(u - x, v - 130) * 1.8) > 0.6 ? -0.15 : 0) }), RD[0], 1);
        peg(x, 130, 3.4);
      }
    });
    return { plane };
  }
  const NA = ramp("86603c b08860 d4b084 ecd0a4 fce6c2 fff6e2");
  function blade(x, y, a, len, width, r) {
    const dx = Math.sin(a) * 0.16, dy = -Math.cos(a);
    const ex = x + dx * len, ey = y + dy * len;
    if (Math.abs(len * dy) < 4) return;
    add(disc((x + ex) / 2, (y + ey) / 2, Math.max(3, len * Math.abs(dy) / 2 + 2), width, Math.atan2(ey - y, ex - x)), vol(r, width, { spec: 0.988 }), INK, 1);
  }
  function scene(f, S) {
    const dy = Math.round(wave(f, 24) * 3), a = wave(f, 48) * 0.045;
    const ox = 8;
    // 風の線
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 5) % 12, y = [66, 100, 118][i] + dy;
      add(cap(30 - t * 2, y, 38 - t * 2, y, 1.2), col("cfe4ff"), col("5a78b8"));
    }
    spin(S.plane, 72, 90, a, ox, dy);
    // 車輪の回転
    for (const x of [62, 108]) {
      for (let k = 0; k < 3; k++) {
        const q = f * Math.PI / 12 + k * Math.PI * 2 / 3;
        const X = x + ox + Math.cos(q) * 12.5, Y = 130 + dy + (x - 72) * a + Math.sin(q) * 12.5;
        for (const [i, j] of [[0,0],[1,0],[0,1],[1,1]]) dot(X + i, Y + j, i + j ? RD[5] : WHITE);
      }
    }
    // プロペラ
    const hx = 137 + ox - 1, hy = 92 + dy + Math.round(63 * a);
    const q = (f % 12) * Math.PI / 12;
    for (const s of [0, Math.PI]) blade(hx, hy, q + s + Math.PI / 2, 37, 3.6, RD);
    for (const s of [0, Math.PI]) blade(hx, hy, q + s, 39, 5.5, RD);
    arc(hx - 2, hy, 9, 34, -1.1, -0.35, RD[5]);
    add(cap(hx - 6, hy, hx + 2, hy, 5.5, 5), vol(WD, 5, { spec: 0.98 }), INK, 2);
    add(disc(hx + 3, hy, 3.4), vol(RD, 3), INK);
    spark(30, 30, 7 * pulse(f, 8, 12));
    spark(134, 34, 6 * pulse(f, 24, 12), col("8cd2ff"));
    spark(20, 132, 5 * pulse(f, 38, 11));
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
return toy_wooden_plane_hi;
},
function(){
const toy_toy_boat_bath_hi = (() => {
  // お風呂の赤い船　12fps・48コマ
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

  const RD = ramp("54081a 820e22 b0182a da2a32 f84840 ff806a ffc0a8");
  const WH = ramp("7c7ea4 a4a8c8 c8cce4 e2e6f4 f4f6ff ffffff");
  const YE = ramp("7a4204 ac6808 da940e f8bc18 ffd834 ffec7c fffac8");
  const GL = ramp("0c2258 14468c 1e74c0 38a8e8 80d8ff d8f6ff");
  const SEA = ramp("0e2a74 143e9c 1c58c4 2878e0 409cf2 70c2ff b4e6ff f0fcff");
  function porthole(x, y) {
    add(disc(x, y, 9.5), vol(WH, 4, { bias: -0.14, spec: 0.98 }), INK, 2);
    add(disc(x, y, 6), vol(GL, 5, { gx: x, gy: y, rad: 8 }), GL[0]);
    arc(x, y, 3.6, 3.6, 3.3, 4.6, WHITE, 2);
    dot(x + 2, y + 2, GL[5]);
  }
  function build() {
    const boat = sprite(() => {
      // 煙突
      add(poly([[70,30],[94,30],[98,62],[66,62]]), vol(YE, 11, { gx: 78, gy: 44, rad: 30, spec: 0.99 }), INK);
      add(poly([[68.5,42],[95.5,42],[96.5,50],[67.5,50]]), vol(RD, 5), RD[0]);
      add(rbox(67, 24, 97, 33, 4), vol(ramp("121020 221e36 38325a 5a5282 8880b0"), 4, { spec: 0.98 }), INK, 2);
      // 屋根
      add(rbox(40, 57, 119, 69, 5), vol(RD, 5, { spec: 0.99 }), INK, 2);
      // 船室
      add(rbox(45, 68, 114, 98, 4), vol(WH, 6, { gx: 66, gy: 72, rad: 60, spec: 0.99 }), INK, 3);
      for (const x of [59, 80, 101]) porthole(x, 82);
      // 手すり
      for (let x = 22; x <= 44; x += 7) add(cap(x, 84, x, 96, 1.2), WH[3], INK);
      add(cap(22, 84, 44, 84, 1.6), vol(WH, 2, { bias: 0.2 }), INK);
      // 船体
      const hull = blob([[14,93],[26,95],[50,97],[90,97],[122,93],[140,86],[151,84],[149,98],[138,116],[124,130],[100,134],[62,134],[40,131],[27,119],[18,106]]);
      add(hull, vol(RD, 15, { gx: 70, gy: 100, rad: 80, spec: 0.993 }), INK, 3);
      add(both(hull, shape((x, y) => Math.abs(y - (112 - Math.max(0, x - 95) * 0.16)) - 4, 10, 95, 154, 118)), vol(WH, 3, { gx: 60, gy: 108, rad: 90 }), RD[1]);
      add(poly(curve([[13,91],[40,95],[92,95],[130,88],[152,82],[153,88],[132,94],[94,101],[40,101],[15,97]])), vol(YE, 3, { bias: 0.04 }), INK, 2);
      stroke([[30,103],[46,105],[62,105]], RD[6], 2);
      stroke([[68,105],[73,105]], RD[6], 2);
      for (let i = 0; i < 5; i++) { add(disc(44 + i * 19, 98, 1.6), YE[6], YE[1]); }
      // 浮き輪
      add(cut(disc(128, 104, 10), disc(128, 104, 4)), vol(WH, 3.5, { spec: 0.98 }), INK, 2);
      for (const a of [0.78, 2.36, 3.93, 5.5]) add(cap(128 + Math.cos(a) * 5.5, 104 + Math.sin(a) * 5.5, 128 + Math.cos(a) * 8.5, 104 + Math.sin(a) * 8.5, 2.4), RD[3], 0);
      // 旗の柱
      add(cap(127, 52, 127, 89, 1.8), vol(WH, 2, { bias: -0.1 }), INK);
      add(disc(127, 51, 3.4), vol(YE, 3), INK);
    });
    return { boat };
  }
  const poses = new Map();
  // 一度描いた姿勢は保存して使い回す
  function posed(key, draw, line) {
    let p = poses.get(key);
    if (!p) {
      const s = sprite(draw);
      p = { idx: s.idx, col: s.idx.map(i => s.buf[i] | 0) };
      poses.set(key, p);
    }
    part(() => { for (let k = 0; k < p.idx.length; k++) put(p.idx[k] % N, (p.idx[k] / N) | 0, p.col[k] >>> 0); }, line);
  }
  const crest = (x, f) => 123 + Math.sin(x * Math.PI / 16 - f * Math.PI / 6) * 3.4 + Math.sin(x * Math.PI / 9 + f * Math.PI / 12) * 1.3;
  function scene(f, S) {
    const a = wave(f, 48) * 0.07, dy = wave(f, 24, 0.7) * 2.6;
    spin(S.boat, 82, 115, a, 0, dy, 0.95, 1);
    // 旗
    const fy = v => v + dy + 45 * a;
    const w = k => wave(f, 12, -k * 1.5) * k * 1.4;
    add(poly([[128, fy(54)], [137, fy(56) + w(1)], [147, fy(59) + w(2)], [137, fy(64) + w(1)], [128, fy(68)]]), vol(RD, 5, { bias: 0.06 }), INK);
    // 湯気の泡
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      if (t < 40) {
        const x = 80 - t * 0.85 + Math.sin(t * 0.3) * 2, y = 21 + dy - t * 0.22, r = 2.5 + t * 0.14 - Math.max(0, t - 30) * 0.5;
        if (r > 1) add(join(disc(x, y, r), disc(x + r * 0.9, y + r * 0.2, r * 0.7)), vol(WH, r, { bias: 0.16 }), col("5a6494"));
      }
    }
    // 手前の水
    const tops = [];
    for (let i = 0; i <= N * 2; i++) tops[i] = crest(i / 2, f);
    const water = shape((x, y) => {
      const u = (x - 82) / 68;
      return Math.max(tops[Math.round(x * 2)] - y, y - (150 - u * u * u * u * 19), Math.abs(x - 82) - 68);
    }, 14, 117, 150, 151);
    posed(f % 24, () => add(water, (x, y) => {
      const d = y - tops[x * 2 + 1];
      if (d < 2.2) return d < 1.2 ? SEA[7] : SEA[6];
      const band = Math.sin(x * 0.17 + y * 0.42 + f * Math.PI / 12 + Math.sin(x * 0.07 - y * 0.15) * 1.8);
      let t = 0.72 - d / 34 + (band > 0.82 ? 0.22 : 0);
      return tone(SEA, t, x, y);
    }, col("0c1c50")), col("0c1c50"));
    // はじける泡
    for (const [x, y0, ph, r] of [[24, 114, 0, 5.5], [141, 112, 18, 5], [34, 108, 30, 3.6], [136, 70, 38, 4], [23, 70, 10, 3.2]]) {
      const t = (f + ph) % 24, y = y0 - t * 0.9;
      if (t < 18) {
        const R = r * Math.min(1, (t + 3) / 10);
        add(cut(disc(x, y, R), disc(x, y, R - 1.5)), SEA[6], col("2858a8"));
        for (const [i, j] of [[-1,-1],[0,-1],[-1,0]]) { add(disc(x + i + 0.5 - R * 0.2, y + j + 0.5 - R * 0.2, 0.8), WHITE, 0); }
      } else if (t < 22) {
        for (const [i, j] of [[-1,-1],[1,-1],[-1,1],[1,1]]) add(disc(x + i * (t - 14) * 1.2, y + j * (t - 14) * 1.2, 1.3), SEA[7], col("2858a8"));
      }
    }
    for (const [x, ph] of [[30, 0], [62, 9], [99, 17], [130, 5]]) {
      const t = (f + ph) % 24;
      if (t < 14) { const y = crest(x + 0.5, f) + 5; add(disc(x, y, 1.4 + Math.sin(t / 14 * Math.PI) * 1.8), vol(WH, 3, { bias: 0.15 }), SEA[2]); }
    }
    spark(108, 22, 7 * pulse(f, 10, 12));
    spark(24, 50, 6 * pulse(f, 30, 12), col("8cd2ff"));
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
return toy_toy_boat_bath_hi;
},
function(){
const toy_origami_boat_hi = (() => {
  // 青い折り紙の船　12fps・48コマ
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

  const BL = ramp("0b1a5c 122a84 1a42ae 235cd2 327ce8 4c9cf6 74bcff a4d8ff d4f0ff");
  const IN = ramp("080f3c 101c5c 182a7c 223a9a");
  const SEA = ramp("143a94 1e5cc0 2c84e0 4cacf4 84d2ff c8f0ff");
  const paper = (x, y) => (noise(x * 0.9, y * 0.9) - 0.5) * 0.075 + (noise((x + y) * 0.12, (x - y) * 0.7) - 0.5) * 0.08;
  // 平らな紙の面。a→bの向きに明るさが変わる
  function facet(pts, t0, t1, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
    add(poly(pts), (x, y) => tone(BL, t0 + (t1 - t0) * clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1) + paper(x, y), x, y), BL[0]);
  }
  function build() {
    const boat = sprite(() => {
      // 奥の帆
      facet([[82,15],[82,92],[51,91]], 0.92, 0.6, [60,40], [82,92]);
      facet([[82,15],[113,91],[82,92]], 0.5, 0.3, [84,30], [104,92]);
      stroke([[81,19],[54,88]], BL[8], 2);
      stroke([[83,20],[83,88]], BL[7]);
      stroke([[85,26],[85,88]], BL[2]);
      stroke([[71,56],[80,88]], BL[4]);
      stroke([[72,57],[81,89]], BL[7]);
      // 内側
      add(poly([[13,62],[50,86],[82,80],[114,86],[151,62],[120,98],[44,98]]), vol(IN, 5, { tex: paper }), BL[0]);
      // 両端のとがり
      facet([[12,59],[59,89],[45,111]], 0.86, 0.52, [16,60], [56,104]);
      facet([[152,59],[105,89],[119,111]], 0.5, 0.28, [148,60], [108,104]);
      // 手前の船体
      facet([[24,80],[82,96],[82,130],[45,130]], 0.76, 0.46, [40,86], [80,130]);
      facet([[82,96],[140,80],[119,130],[82,130]], 0.52, 0.24, [96,94], [120,130]);
      // 折り目
      facet([[24,80],[62,95],[45,130]], 0.66, 0.9, [56,110], [30,84]);
      facet([[140,80],[102,95],[119,130]], 0.4, 0.14, [104,100], [136,86]);
      facet([[62,96],[82,101],[102,96],[82,130]], 0.62, 0.5, [70,96], [94,126]);
      // 紙の白いふち
      stroke([[25,80],[45,86],[64,91],[82,96]], BL[8], 2);
      stroke([[82,96],[100,91],[120,86],[139,80]], BL[6], 2);
      stroke([[26,83],[45,89],[64,94],[82,99],[100,94],[120,89],[138,83]], BL[1]);
      stroke([[14,61],[57,88]], BL[8]);
      stroke([[150,61],[108,88]], BL[6]);
      stroke([[63,97],[81,129]], BL[7]);
      stroke([[101,97],[83,129]], BL[2]);
      stroke([[82,103],[82,127]], BL[7]);
      stroke([[27,82],[45,126]], BL[7]);
      stroke([[47,127],[80,127],[117,127]], BL[5]);
    });
    return { boat };
  }
  function swell(f, base, amp, dir, half, deep, cx) {
    const top = x => base + Math.sin(x * Math.PI / 14 + dir * f * Math.PI / 12) * amp;
    const s = shape((x, y) => {
      const u = (x - cx) / half;
      return Math.max(top(x) - y, y - top(x) - deep * (1 - u * u * u * u), Math.abs(u) - 1);
    }, cx - half, base - amp, cx + half, base + amp + deep);
    add(s, (x, y) => {
      const d = y - top(x + 0.5);
      return d < 1.5 ? SEA[5] : tone(SEA, 0.78 - d / 13, x, y);
    }, col("0c1c50"));
  }
  function scene(f, S) {
    const a = wave(f, 48) * 0.085, dy = wave(f, 24) * 3;
    swell(f, 120, 2.4, 1, 66, 9, 82);
    spin(S.boat, 82, 128, a, wave(f, 48, Math.PI / 2) * 1.5, dy - 1, 0.93, 1);
    swell(f, 131, 3.2, -1, 69, 10, 84);
    swell(f, 144, 2.6, 1, 50, 7, 76);
    // 水しぶき
    for (const [x, ph] of [[22, 0], [142, 12], [46, 18]]) {
      const t = (f + ph) % 24;
      if (t < 9) {
        for (const s of [-1, 1]) add(disc(x + s * t * 0.9, 128 - Math.sin(t / 9 * Math.PI) * 9, 2 - t * 0.12), SEA[4], col("14306c"));
      }
    }
    spark(126, 30, 8 * pulse(f, 6, 13));
    spark(30, 42, 6 * pulse(f, 26, 12), col("8cd2ff"));
    spark(140, 104, 4 * pulse(f, 40, 10));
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
return toy_origami_boat_hi;
},
function(){
const toy_rattle_baby_hi = (() => {
  // 赤ちゃんガラガラ　12fps・48コマ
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

  const PK = ramp("6e1044 981c5c c63278 ee5096 ff78b2 ffa4ce ffcce4 fff0f8");
  const YE = ramp("8a4c06 b87608 e2a212 fcc422 ffdc4c ffee8c fffac8");
  const IN = ramp("9c98c4 bab8dc d6d5ee ebeafa faf9ff ffffff");
  const BEADS = [
    ramp("6a0818 b01a2c ee3844 ff7c72 ffd0c8"), ramp("0c2470 1c4cc0 3484f4 74bcff d0ecff"),
    ramp("0c4830 128450 2cc470 74ec9c d4ffe0"), ramp("8a5206 d08c0c ffc422 ffe66c fff8c8"),
    ramp("3a1268 6a2cb4 9c54ec c894ff eed8ff"), ramp("842c06 cc520c ff8424 ffb866 ffe6c4")
  ];
  const HOME = [[-11,-9],[7,-12],[14,3],[3,13],[-13,9],[-1,0]];
  function build() {
    const toy = sprite(() => {
      // 持ち手
      add(rbox(75, 94, 89, 118, 6), vol(PK, 7, { spec: 0.98 }), INK);
      for (const y of [100, 107]) { stroke([[76, y + 3], [88, y - 2]], PK[6], 2); stroke([[76, y + 5], [88, y]], PK[2]); }
      add(cut(disc(82, 132, 21, 20), disc(82, 132, 9.5, 8.5)), vol(YE, 7, { gx: 76, gy: 124, rad: 28, spec: 0.985 }), INK, 2);
      arc(82, 132, 16, 15, 3.4, 4.5, WHITE, 2);
      for (const [x, y] of [[66,136],[98,136],[82,148]]) add(disc(x, y, 2.4), vol(PK, 2, { bias: 0.1 }), YE[1]);
      add(rbox(72, 111, 92, 119, 3), vol(YE, 4), INK, 1);
      // 首
      add(rbox(72, 91, 92, 101, 4), vol(YE, 5, { spec: 0.98 }), INK, 2);
      // こぶ
      for (const x of [42, 122]) {
        add(disc(x, 56, 10, 11), vol(YE, 8, { spec: 0.98 }), INK);
        arc(x, 56, 4, 4, 3.4, 4.6, WHITE, 2);
      }
      add(disc(82, 19, 9, 8), vol(YE, 7, { spec: 0.98 }), INK);
      // 本体の輪
      add(disc(82, 58, 39), vol(PK, 13, { gx: 72, gy: 46, rad: 48, spec: 0.987 }), INK, 2);
      add(disc(82, 58, 29), vol(IN, 10, { gx: 94, gy: 70, rad: 40, bias: -0.04 }), PK[1]);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + Math.PI / 8, x = 82 + Math.cos(a) * 34, y = 58 + Math.sin(a) * 34;
        add(disc(x, y, 2.6), vol(IN, 2.5, { bias: 0.12 }), PK[1]);
      }
      arc(82, 58, 34.5, 34.5, 3.5, 4.1, WHITE, 2);
    });
    return { toy };
  }
  function scene(f, S) {
    const env = f < 36 ? ease(f / 5) * ease((36 - f) / 5) : 0;
    const a = env * wave(f, 12) * 0.2;
    const py = 120;
    spin(S.toy, 82, py, a, 0, 0);
    const cx = 82 + (py - 58) * Math.sin(a), cy = py - (py - 58) * Math.cos(a);
    // 中の色玉
    HOME.forEach((h, i) => {
      const jx = env * Math.sin(f * Math.PI / 3 + i * 2.1) * 6.5, jy = env * Math.abs(Math.sin(f * Math.PI / 4 + i * 1.3)) * -7;
      let x = h[0] + jx, y = h[1] + jy + (1 - env) * 4;
      const d = Math.hypot(x, y);
      if (d > 20) { x *= 20 / d; y *= 20 / d; }
      add(disc(cx + x, cy + y, 7.6), vol(BEADS[i], 7.6, { spec: 0.975 }), BEADS[i][0], 2);
      dot(cx + x - 3, cy + y - 3, WHITE); dot(cx + x - 2, cy + y - 3, WHITE); dot(cx + x - 3, cy + y - 2, WHITE);
    });
    // ドームの反射
    arc(cx, cy, 25, 25, 3.4 + a, 4.35 + a, WHITE, 2);
    arc(cx, cy, 25, 25, 4.55 + a, 4.75 + a, WHITE, 2);
    arc(cx, cy, 25, 25, 0.5 + a, 1.1 + a, IN[5]);
    // 鳴る音の線
    if (env > 0.3) {
      const k = (f % 6) / 6;
      for (const s of [-1, 1]) {
        const c = s < 0 ? Math.PI : 0;
        for (const [r, h] of [[46 + k * 4, 0.34], [54 + k * 4, 0.22]]) {
          const p = [];
          for (let i = -4; i <= 4; i++) p.push([82 + s * 2 + Math.cos(c + i / 4 * h) * r, 58 + Math.sin(c + i / 4 * h) * r]);
          for (let i = 1; i < p.length; i++) part(() => paint(cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 1.1), col(k < 0.5 ? "ffd83c" : "ff9cc8")), 0);
        }
      }
    }
    spark(132, 20, 8 * pulse(f, 4, 11));
    spark(30, 24, 7 * pulse(f, 13, 11), col("ff9cc8"));
    spark(132, 110, 6 * pulse(f, 22, 11), col("8cd2ff"));
    spark(30, 112, 5 * pulse(f, 38, 10));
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
return toy_rattle_baby_hi;
},
function(){
const toy_slingshot_wood_hi = (() => {
  // 木のY字パチンコ　12fps・48コマ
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

  const WD = ramp("3e1c0a 622e10 8a4618 b26424 d48838 ecac56 fcd086 ffeebc");
  const LT = ramp("24100c 3e1c12 5c2c1a 7c3e22 9c542c c07840");
  const RD = ramp("580816 880e20 b8182a e42c34 ff564a ff9484");
  const ST = ramp("34344e 50526c 70748c 9498ac b8bccc dcdfe8 f8f9ff");
  const bark = (x, y) => (noise(x * 0.62 + noise(x * 0.1, y * 0.08) * 4, y * 0.075) - 0.5) * 0.46 + (noise(x * 0.3, y * 0.5) - 0.5) * 0.08;
  function wrap(x0, y0, x1, y1) {
    for (let i = 0; i < 4; i++) {
      const t = i * 4.2;
      add(cap(x0 + t * 0.35 * Math.sign(82 - x0), y0 + t, x1 + t * 0.35 * Math.sign(82 - x0), y1 + t, 2.5), vol(RD, 2.5, { bias: 0.04 }), RD[0], 1);
    }
  }
  function build() {
    const fork = sprite(() => {
      const wood = join(cap(82, 146, 82, 102, 12.5, 11), cap(82, 106, 62, 82, 11.5, 10.5), cap(62, 82, 42, 35, 10.5, 8.6),
        cap(82, 106, 102, 82, 11.5, 10.5), cap(102, 82, 122, 35, 10.5, 8.6));
      add(wood, vol(WD, 10, { gx: 74, gy: 80, rad: 76, tex: bark, spec: 0.994 }), INK);
      // 木目とふし
      stroke([[45,41],[56,68],[66,86],[77,99],[79,118]], WD[1]);
      stroke([[118,43],[108,66],[97,85],[86,99],[85,116]], WD[1]);
      stroke([[40,42],[52,72],[62,88],[74,104]], WD[6]);
      for (const [x, y, a] of [[64,81,1.0],[104,71,-1.15],[86,108,1.57]]) {
        add(disc(x, y, 5, 3, a), vol(WD, 3, { bias: -0.28 }), 0);
        add(disc(x, y, 2.4, 1.3, a), WD[0], 0);
      }
      // 先端の切り口
      for (const [x, a] of [[42, -0.4], [122, 0.4]]) {
        add(disc(x, 31, 9, 5.2, a), vol(WD, 4, { bias: 0.22 }), WD[1]);
        add(disc(x, 31, 4.6, 2.4, a), WD[4], WD[3]);
      }
      wrap(34, 41, 53, 35);
      wrap(130, 41, 111, 35);
      // 持ち手の革巻き
      add(rbox(68, 118, 96, 146, 4), vol(LT, 8, { gx: 78, gy: 124, rad: 26, tex: (x, y) => (noise(x * 0.9, y * 0.9) - 0.5) * 0.18 }), INK, 2);
      for (const y of [121, 129, 137]) {
        stroke([[69, y + 6], [82, y + 3], [95, y]], LT[1], 2);
        stroke([[69, y + 8], [82, y + 5], [95, y + 2]], LT[5]);
      }
      for (let y = 121; y < 145; y += 5) { stroke([[71, y], [71, y + 2]], WD[7]); stroke([[93, y], [93, y + 2]], WD[6]); }
      add(disc(82, 148, 14, 5), vol(WD, 5, { tex: bark }), INK);
    });
    return { fork };
  }
  function pouchY(f) {
    if (f < 6) return 57;
    if (f < 20) return 57 + ease((f - 6) / 14) * 52;
    if (f < 30) return 109 + (f > 22 ? (f % 2) : 0);
    if (f < 33) return [84, 48, 38][f - 30];
    const t = f - 33;
    return 57 - Math.cos(t * 1.25) * 19 * Math.exp(-t * 0.27);
  }
  function scene(f, S) {
    const y = pouchY(f), pull = clamp((y - 57) / 52, 0, 1);
    const x = 82 + (f > 22 && f < 30 ? (f % 2 ? 1 : -1) : 0);
    stamp(S.fork);
    const w = 12 + pull * 3, r = 4.6 - pull * 1.7;
    for (const s of [-1, 1]) {
      const tx = 82 + s * 39, ex = x + s * (w + 3);
      add(cap(tx, 47, ex, y, r + 0.6, r), vol(RD, r, { spec: 0.975 }), INK, 2);
      add(cap(tx - s * 2, 40, ex, y - 6, r * 0.75), vol(RD, r, { bias: -0.08 }), INK);
      stroke([[tx - s, 44], [ex, y - 2]], RD[5]);
    }
    // 石と革あて
    const R = 11.5 + pull * 2;
    add(disc(x, y - 7, R, R * 0.93), vol(ST, R, { spec: 0.982, tex: (u, v) => (noise((u - x) * 0.35, (v - y) * 0.35) - 0.5) * 0.3 }), INK, 2);
    stroke([[x - 5, y - 13], [x + 1, y - 10], [x + 6, y - 12]], ST[2]);
    const pad = blob([[x - w - 5, y - 6], [x - w + 2, y - 7], [x - 5, y - 1], [x + 5, y - 1], [x + w - 2, y - 7], [x + w + 5, y - 6], [x + w + 2, y + 7], [x, y + 12 + pull * 2], [x - w - 2, y + 7]]);
    add(pad, vol(LT, 7, { bias: 0.06 }), INK, 3);
    for (let i = -2; i <= 2; i++) stroke([[x + i * 4 - 1, y + 6 - Math.abs(i)], [x + i * 4 + 1, y + 6 - Math.abs(i)]], WD[7]);
    for (const s of [-1, 1]) add(disc(x + s * (w + 1), y - 1, 2.4), vol(ST, 2), INK);
    // 放したときの勢い
    if (f >= 30 && f < 36) {
      for (const [dx, y0, len] of [[-22, 72, 18], [0, 78, 26], [22, 72, 18]]) {
        add(cap(82 + dx, y0 + (f - 30) * 3, 82 + dx, y0 + (f - 30) * 3 + len * (1 - (f - 30) / 7), 1.6), col("ffe45c"), INK);
      }
      for (const s of [-1, 1]) add(cap(82 + s * 22, 24, 82 + s * 30, 16, 1.4), col("fff6c0"), INK);
    }
    // 引っ張り中の力み
    if (pull > 0.9) {
      for (const s of [-1, 1]) {
        const d = f % 4 < 2 ? 0 : 2;
        add(cap(82 + s * (30 + d), 108, 82 + s * (38 + d), 105, 1.4), col("cfe4ff"), col("5a78b8"));
        add(cap(82 + s * (29 + d), 117, 82 + s * (37 + d), 119, 1.4), col("cfe4ff"), col("5a78b8"));
      }
    }
    spark(132, 66, 7 * pulse(f, 2, 12));
    spark(82, 24, 9 * pulse(f, 33, 10));
    spark(32, 128, 5 * pulse(f, 40, 11), col("8cd2ff"));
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
return toy_slingshot_wood_hi;
},
function(){
const play_chess_king_b_hi = (() => {
  // 黒いキング駒　12fps・48コマ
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
  function rbox(x0, y0, x1, y1, r = 0) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r;
    return shape((x, y) => {
      const qx = Math.abs(x - cx) - hx, qy = Math.abs(y - cy) - hy;
      const a = qx > 0 ? qx : 0, b = qy > 0 ? qy : 0;
      return Math.sqrt(a * a + b * b) + Math.min(Math.max(qx, qy), 0) - r;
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

  const BK = ramp("07050f 0f0c1c 1a152a 261f3a 352c4e 4a3e68 6c5e90 9e90c0 d8d0f0 ffffff");
  const GD = ramp("5a3006 8a5208 c0820e ecb01c ffd640 fff0a0");
  const pol = (x, y) => (noise(x * 0.14, y * 0.6) - 0.5) * 0.05;
  // ろくろ引きの一段: 上半幅w0・下半幅w1・丸み
  function turn(y0, y1, w0, w1, round, bend) {
    const width = y => w0 + (w1 - w0) * Math.pow(clamp((y - y0) / (y1 - y0), 0, 1), bend);
    const s = shape((x, y) => {
      const qx = Math.abs(x - 82) - width(y) + round, qy = Math.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + round;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - round;
    }, 82 - Math.max(w0, w1), y0, 82 + Math.max(w0, w1), y1);
    add(s, (x, y) => {
      const u = clamp((x + 0.5 - 82) / width(y + 0.5), -1, 1), z = Math.sqrt(1 - u * u);
      let v = (width(y - 1.5) - width(y + 2)) * -0.2;
      if (round > 2) v += ((y + 0.5 - (y0 + y1) / 2) / (y1 - y0) * 2) * 0.72;
      let t = 0.1 + 0.4 * Math.max(0, -0.62 * u - 0.46 * v + 0.55 * z) + pol(x, y);
      if (u > -0.6 && u < -0.42) t += v > 0.5 ? 0.06 : 0.36;
      if (u > -0.54 && u < -0.47 && v < 0.2) t += 0.24;
      if (u > -0.34 && u < -0.24) t += 0.08;
      if (u > 0.74 && u < 0.9) t += 0.28;
      if (v < -0.45) t += 0.24;
      return tone(BK, t, x, y, 0.8);
    }, INK, 2);
  }
  function build() {
    const king = sprite(() => {
      // 台座
      turn(138, 151, 40, 41, 5, 1);
      turn(127, 140, 36, 36, 6.5, 1);
      turn(121, 128, 28, 30, 2, 1);
      turn(113, 123, 31, 31, 5, 1);
      // 胴
      turn(68, 114, 12.5, 25, 1, 2.3);
      // えり
      turn(64, 70, 23, 23, 3, 1);
      turn(57, 65, 18, 18, 2, 1);
      turn(51, 59, 22, 22, 4, 1);
      // 冠
      turn(30, 52, 25, 13, 2, 0.55);
      turn(27, 35, 25, 25, 4, 1);
      turn(21, 29, 16, 20, 3, 1);
      // 十字飾り
      const cross = join(rbox(77.5, 5, 86.5, 24, 2), rbox(70, 9.5, 94, 18, 2));
      add(cross, vol(BK, 4, { bias: 0.1, spec: 0.986 }), INK, 2);
      stroke([[79, 7], [79, 10]], BK[9]);
      stroke([[72, 11], [78, 11]], BK[8]);
      stroke([[85, 16], [91, 16]], BK[6]);
      stroke([[80, 13], [80, 21]], BK[7]);
      // 金の細い輪
      for (const [y, w] of [[34, 23], [69, 21], [126, 28], [139, 37]]) {
        stroke([[82 - w, y - 1], [82 - w * 0.5, y + 1], [82, y + 1.6], [82 + w * 0.5, y + 1], [82 + w, y - 1]], GD[1], 2);
        stroke([[82 - w + 2, y - 1], [82 - w * 0.5, y], [82 - 4, y + 1]], GD[4]);
        stroke([[82 - w * 0.62, y], [82 - w * 0.4, y + 1]], GD[5]);
      }
      arc(82, 147, 35, 2.5, 0.35, 2.8, BK[5]);
    });
    return { king };
  }
  function scene(f, S) {
    const a = wave(f, 48) * 0.065;
    spin(S.king, 82, 148, a, 0, -3, 1, 0.96);
    if (f >= 10 && f < 34) gleam(S.king, 20 + (f - 10) * 8, 0, -3, 6, 0.48);
    const tip = (x, y) => [82 + (x - 82) * Math.cos(a) - (y - 148) * Math.sin(a), 148 + (x - 82) * Math.sin(a) + (y - 148) * Math.cos(a)];
    const p = tip(94, 17), q = tip(60, 33), r = tip(110, 128);
    spark(p[0], p[1], 8 * pulse(f, 4, 13));
    spark(q[0], q[1], 6 * pulse(f, 24, 12), col("c8a8ff"));
    spark(r[0], r[1], 7 * pulse(f, 34, 12), col("c8a8ff"));
    spark(40, 60, 4.5 * pulse(f, 14, 11), col("c8a8ff"));
    spark(128, 48, 5 * pulse(f, 40, 11));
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
return play_chess_king_b_hi;
},
function(){
const play_card_diamond_ace_hi = (() => {
  // ダイヤのカード　12fps・48コマ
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

  const PA = ramp("a8aac8 c2c5de d8dbee e9ebf8 f5f6fd fdfdff ffffff");
  const RD = ramp("62061a 8e0c24 bc142c e4243a ff4650 ff767a ffa8a6 ffdcd8");
  const GD = ramp("8a5a10 c08a1c e8b834 ffdc6c fff2b8");
  const fiber = (x, y) => (noise(x * 0.9, y * 0.9) - 0.5) * 0.05 + (hash(x, y) > 0.965 ? -0.09 : 0);
  // 宝石のように4面＋中央に分けたひし形
  function gem(cx, cy, w, h, small) {
    const T = [cx, cy - h], R = [cx + w, cy], B = [cx, cy + h], L = [cx - w, cy];
    const side = (a, b) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return [a, [m[0] + (cx - m[0]) * 0.13, m[1] + (cy - m[1]) * 0.13], b]; };
    const outline = [].concat(side(T, R).slice(0, 2), side(R, B).slice(0, 2), side(B, L).slice(0, 2), side(L, T).slice(0, 2));
    add(poly(outline), RD[3], RD[0], small ? 1 : 2);
    const t = 0.48;
    const t2 = [cx, cy - h * t], r2 = [cx + w * t, cy], b2 = [cx, cy + h * t], l2 = [cx - w * t, cy];
    const face = (a, b, c, d, lo, hi) => add(poly([a, side(a, b)[1], b, c, d]), (x, y) => tone(RD, lo + (hi - lo) * clamp((cy + h - y) / (h * 1.4), 0, 1), x, y), 0);
    face(L, T, t2, l2, 0.55, 0.82);
    face(T, R, r2, t2, 0.4, 0.62);
    face(R, B, b2, r2, 0.12, 0.34);
    face(B, L, l2, b2, 0.24, 0.48);
    add(poly([t2, r2, b2, l2]), (x, y) => tone(RD, 0.42 + ((cx - x) / w + (cy - y) / h) * 0.34, x, y), 0);
    for (const [a, b] of [[T, t2], [L, l2]]) stroke([a, b], RD[6]);
    for (const [a, b] of [[R, r2], [B, b2]]) stroke([a, b], RD[2]);
    stroke([l2, t2, r2], RD[6]);
    stroke([r2, b2, l2], RD[1]);
    if (!small) {
      stroke([[cx - w + 7, cy - 4], [cx - w * 0.55, cy - h * 0.4], [cx - 5, cy - h + 10]], RD[7], 2);
      add(disc(cx - 7, cy - 9, 2.4, 4.4, 0.6), WHITE, 0);
      add(disc(cx - 11, cy - 2, 1.4), WHITE, 0);
    }
  }
  function build() {
    const card = sprite(() => {
      // 厚み
      add(rbox(43, 19, 128, 148, 10), vol(ramp("5c5e84 7e82a6 a0a4c4"), 3), INK);
      add(rbox(39, 16, 123, 145, 10), vol(PA, 4, { gx: 70, gy: 56, rad: 130, tex: fiber, bias: 0.1 }), INK, 2);
      // 内枠
      add(cut(rbox(44, 21, 118, 140, 6), rbox(46, 23, 116, 138, 5)), GD[2], 0);
      stroke([[45, 30], [45, 70]], GD[4]);
      stroke([[117, 90], [117, 130]], GD[1]);
      gem(81, 80.5, 29, 42, false);
      gem(55, 35, 6.5, 9, true);
      gem(107, 126, 6.5, 9, true);
      // 角の飾り線
      for (const [x, y, s] of [[112, 27, -1], [50, 134, 1]]) {
        stroke([[x, y], [x + s * 9, y]], GD[2], 2);
        stroke([[x, y], [x, y - s * 9]], GD[2], 2);
      }
    });
    return { card };
  }
  function scene(f, S) {
    const a = wave(f, 48) * 0.09, dy = wave(f, 24) * 2;
    const sx = 1 - Math.max(0, wave(f, 48, -0.9)) * 0.07;
    spin(S.card, 82, 82, a, 0, dy, sx, 1, INK);
    if (f >= 12 && f < 34) gleam(S.card, 44 + (f - 12) * 8, 0, dy, 7, 0.7);
    spark(100, 52 + dy, 10 * pulse(f, 24, 13));
    spark(66, 104 + dy, 6 * pulse(f, 31, 11), col("ff9c9c"));
    spark(26, 40, 6 * pulse(f, 4, 12), col("ff9c9c"));
    spark(140, 112, 7 * pulse(f, 14, 12));
    spark(138, 30, 4.5 * pulse(f, 38, 10), col("8cd2ff"));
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
return play_card_diamond_ace_hi;
},
function(){
const play_card_club_ace_hi = (() => {
  // クラブのカード　12fps・48コマ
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
  const join = (...s) => shape((x, y) => { let d = 1e9; for (const f of s) d = Math.min(d, f(x, y)); return d; },
    Math.min(...s.map(f => f.box[0])), Math.min(...s.map(f => f.box[1])), Math.max(...s.map(f => f.box[2])), Math.max(...s.map(f => f.box[3])));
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

  const PA = ramp("a4a8c4 bec2da d4d8ea e7e9f6 f4f5fc fdfdff ffffff");
  const BK = ramp("08060f 120e20 1e1832 2c2446 40355e 5c5082 8478ac b8aedc eae6ff");
  const VI = ramp("3a2a6c 5c46a0 8a70d0 bca4f4 e8dcff");
  const linen = (x, y) => (((x % 3 === 0) !== (y % 3 === 0)) ? -0.03 : 0.012) + (noise(x * 0.5, y * 0.5) - 0.5) * 0.035;
  // 三つ葉を cx,cy を中心に倍率kで描く
  function club(cx, cy, k, depth, line, shade) {
    const at = (x, y) => [cx + x * k, cy + y * k];
    const stem = poly(curve([at(-3, 6), at(3, 6), at(4, 24), at(8, 34), at(14, 39), at(0, 39.5), at(-14, 39), at(-8, 34), at(-4, 24)], 4));
    const leaf = join(stem, disc(...at(0, 2), 13 * k), ...[[-15.5, 8], [15.5, 8], [0, -16]].map(([x, y]) => disc(...at(x, y), 17.5 * k)));
    add(leaf, vol(BK, depth, { gx: cx, gy: cy, rad: 38 * k, spec: 0.994, bias: -0.06 }), line, shade);
  }
  function build() {
    const card = sprite(() => {
      // 厚み
      add(rbox(36, 19, 121, 148, 10), vol(ramp("565880 787ca2 9ca0c0"), 3), INK);
      add(rbox(41, 16, 125, 145, 10), vol(PA, 4, { gx: 72, gy: 56, rad: 130, tex: linen, bias: 0.1 }), INK, 2);
      // 二重の内枠
      add(cut(rbox(46, 21, 120, 140, 6), rbox(48, 23, 118, 138, 5)), VI[2], 0);
      add(cut(rbox(50, 25, 116, 136, 4), rbox(51, 26, 115, 135, 3)), VI[3], 0);
      for (const [x, y] of [[47,22],[118,22],[47,138],[118,138]]) add(disc(x, y, 2.8), vol(VI, 2.5), VI[0]);
      club(83, 76, 1.1, 6, BK[0], 2);
      // つや
      arc(83, 58.5, 14, 14, 3.35, 4.55, BK[7], 2);
      arc(83, 58.5, 14, 14, 3.75, 4.15, BK[8], 2);
      arc(66, 85, 14, 14, 3.0, 4.2, BK[6], 2);
      arc(100, 85, 14, 14, 0.2, 1.2, VI[1], 2);
      add(disc(76, 51, 2.2, 3.4, 0.8), BK[8], 0);
      dot(75, 50, WHITE); dot(76, 50, WHITE); dot(75, 51, WHITE);
      stroke([[83, 92], [83, 108], [80, 114]], BK[5]);
      club(59, 37, 0.24, 3, BK[0], 0);
      club(107, 121, 0.24, 3, BK[0], 0);
    });
    return { card };
  }
  function scene(f, S) {
    const a = wave(f, 48, Math.PI) * 0.085, dy = wave(f, 24, Math.PI / 2) * 2;
    const sx = 1 - Math.max(0, wave(f, 48, 1.4)) * 0.06;
    spin(S.card, 82, 82, a, 0, dy, sx, 1, INK);
    // 黒いマークを流れる紫の艶
    const pos = (f - 6) * 7 + 30;
    if (f >= 6 && f < 30) {
      for (let y = 34; y < 124; y++) {
        for (let x = 40; x < 126; x++) {
          const i = y * N + x, c = dst[i], d = x + y * 0.7 - pos;
          if (d < -7 || d > 7 || !c || c === INK) continue;
          if ((c >> 8 & 255) < 112 && (c >> 16 & 255) < 180) dst[i] = mix(c, VI[3], Math.abs(d) < 3 ? 0.6 : 0.32);
        }
      }
    }
    spark(97, 46 + dy, 10 * pulse(f, 22, 13), col("c8a8ff"));
    spark(58, 78 + dy, 6 * pulse(f, 31, 11), col("c8a8ff"));
    spark(138, 38, 6 * pulse(f, 2, 12));
    spark(24, 108, 7 * pulse(f, 14, 12), col("8cd2ff"));
    spark(28, 30, 4.5 * pulse(f, 40, 10), col("c8a8ff"));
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
return play_card_club_ace_hi;
},
function(){
const play_dice_red_clear_hi = (() => {
  // 赤い透明サイコロ　12fps・48コマ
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

  const RD = ramp("3c0214 5e0620 860c2c b41438 dc2244 f83c56 ff6672 ff969a ffc4c2 ffeae6");
  const HALF = 35, ROUND = 8;
  const DIM = col("c8a8c0"), SOFT = col("e8d4e0"), LOW = col("e4d0e0"), PALE = col("fff8f8");
  const found = { d: 0, du: 0, dv: 0 };
  // 面: 向き・横軸・縦軸・目
  const FACES = [
    [[0,1,0], [1,0,0], [0,0,-1], 1], [[0,-1,0], [1,0,0], [0,0,1], 6],
    [[0,0,1], [1,0,0], [0,1,0], 2], [[0,0,-1], [-1,0,0], [0,1,0], 5],
    [[1,0,0], [0,0,-1], [0,1,0], 3], [[-1,0,0], [0,0,1], [0,1,0], 4]
  ];
  const PIPS = {
    1: [[0,0]], 2: [[-1,1],[1,-1]], 3: [[-1,1],[0,0],[1,-1]], 4: [[-1,-1],[1,-1],[-1,1],[1,1]],
    5: [[-1,-1],[1,-1],[0,0],[-1,1],[1,1]], 6: [[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]
  };
  const poses = new Map();
  // 一度描いた姿勢は保存して使い回す
  function posed(key, draw) {
    let p = poses.get(key);
    if (!p) {
      p = new Uint32Array(N * N);
      dst = p; draw(); dst = fb;
      poses.set(key, p);
    }
    fb.set(p);
  }
  const MASK = {};
  for (const k in PIPS) MASK[k] = PIPS[k].reduce((m, [i, j]) => m | (1 << ((i + 1) * 3 + j + 1)), 0);
  function build() { return {}; }
  function turn(v, yaw, pitch, roll) {
    let [x, y, z] = v;
    let c = Math.cos(yaw), s = Math.sin(yaw);
    [x, z] = [x * c + z * s, z * c - x * s];
    c = Math.cos(pitch); s = Math.sin(pitch);
    [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(roll); s = Math.sin(roll);
    [x, y] = [x * c - y * s, x * s + y * c];
    return [x, y, z];
  }
  // 面内の位置(u,v)がどの目に当たるか（中心からの距離を返す）
  function pipAt(value, u, v) {
    const R = value === 1 ? 10 : 6.6, gap = value === 6 ? 17.5 : 17, tall = value === 6 ? 18.4 : 17;
    const i = value === 1 ? 0 : u > gap / 2 ? 1 : u < -gap / 2 ? -1 : 0, j = value === 1 ? 0 : v > tall / 2 ? 1 : v < -tall / 2 ? -1 : 0;
    if (!(MASK[value] >> ((i + 1) * 3 + j + 1) & 1)) return null;
    const du = u - i * gap, dv = v - j * tall, q = du * du + dv * dv;
    if (q >= (R + 2) * (R + 2)) return null;
    found.d = Math.sqrt(q) - R; found.du = du / R; found.dv = dv / R;
    return found;
  }
  function cube(cy, yaw, pitch, roll, sx, sy) {
    const faces = FACES.map(([n, a, b, value]) => {
      const N3 = turn(n, yaw, pitch, roll), A = turn(a, yaw, pitch, roll), B = turn(b, yaw, pitch, roll);
      return { n, a, b, value, N3, A, B, det: A[0] * B[1] - B[0] * A[1], front: N3[2] > 0.012 };
    });
    // 角の丸み: 手前の内側の角は丸めない
    const seen = d => faces.some(f => f.front && f.n[0] * d[0] + f.n[1] * d[1] + f.n[2] * d[2] > 0);
    const hidden = d => faces.some(f => !f.front && f.n[0] * d[0] + f.n[1] * d[1] + f.n[2] * d[2] > 0);
    for (const f of faces) {
      f.rounds = [];
      for (const i of [-1, 1]) for (const j of [-1, 1]) {
        const d = [0, 1, 2].map(k => f.n[k] + i * f.a[k] + j * f.b[k]);
        f.rounds[(i > 0 ? 2 : 0) + (j > 0 ? 1 : 0)] = seen(d) && hidden(d);
      }
    }
    const spot = [0, 0];
    const locate = (f, X, Y) => {
      const px = X - f.N3[0] * HALF, py = Y - f.N3[1] * HALF;
      const u = (px * f.B[1] - f.B[0] * py) / f.det, v = (f.A[0] * py - px * f.A[1]) / f.det;
      if (u > HALF || u < -HALF || v > HALF || v < -HALF) return false;
      spot[0] = u; spot[1] = v;
      return true;
    };
    const front = faces.filter(f => f.front), back = faces.filter(f => !f.front && Math.abs(f.det) > 0.05);
    const wide = HALF * 1.75;
    part(() => {
      for (let y = Math.max(2, Math.floor(cy - wide * sy)); y < Math.min(N - 2, cy + wide * sy); y++) {
        for (let x = Math.floor(82 - wide * sx); x < 82 + wide * sx; x++) {
          const X = (x + 0.5 - 82) / sx, Y = (cy - y - 0.5) / sy;
          if (X * X + Y * Y > HALF * HALF * 3.2) continue;
          for (const f of front) {
            if (!locate(f, X, Y)) continue;
            const u = spot[0], v = spot[1], au = Math.abs(u), av = Math.abs(v), flat = HALF - ROUND;
            if (au > flat && av > flat && f.rounds[(u > 0 ? 2 : 0) + (v > 0 ? 1 : 0)] && (au - flat) * (au - flat) + (av - flat) * (av - flat) > ROUND * ROUND) continue;
            put(x, y, shade(f, u, v, X, Y, x, y, back, locate, spot));
            break;
          }
        }
      }
    }, INK);
  }
  function shade(f, u, v, X, Y, x, y, back, locate, q) {
    const light = f.N3[0] * -0.5 + f.N3[1] * 0.74 + f.N3[2] * 0.44;
    const edge = Math.max(Math.abs(u), Math.abs(v)) / HALF;
    const hit = pipAt(f.value, u, v);
    if (hit && hit.d <= 0) {
      const s = hit.du * 0.5 - hit.dv * 0.6;
      if (light < 0.25) return s > 0.3 ? DIM : SOFT;
      return s > 0.42 ? LOW : s < -0.45 && hit.d > -3 ? WHITE : PALE;
    }
    if (hit && hit.d < 1.8) return RD[hit.dv < 0 ? 1 : 6];
    let t = 0.28 + Math.max(0, light) * 0.38;
    // 下に向かって光が透ける
    t += clamp(-Y / HALF, -1, 1) * 0.1 + clamp(X / HALF, -1, 1) * 0.04;
    const gu = u / HALF - 0.34, gv = v / HALF + 0.42, glow = Math.sqrt(gu * gu + gv * gv);
    if (glow < 0.5) t += (0.5 - glow) * 0.5;
    const streak = u + v;
    if (streak > -46 && streak < -36 && edge < 0.82) t += 0.15;
    if (edge > 0.86) t += v > 0 || light > 0.5 ? 0.2 : 0.1;
    if (edge > 0.955) t += 0.12;
    // 奥の面が透けて見える
    if (edge < 0.9) {
      for (const b of back) {
        if (!locate(b, X, Y)) continue;
        const p = pipAt(b.value, q[0], q[1]);
        if (p && p.d <= 0) { t += 0.24; break; }
        const m = Math.max(Math.abs(q[0]), Math.abs(q[1])) / HALF;
        if (m > 0.93) { t += 0.17; break; }
      }
    }
    return tone(RD, t, x, y, 0.8);
  }
  function scene(f) {
    const air = f >= 10 && f < 34 ? (f - 10) / 24 : -1;
    const h = air >= 0 ? Math.sin(air * Math.PI) * 19 : 0;
    const yaw = 0.7 + (air >= 0 ? ease(air) * Math.PI * 2 : 0);
    const roll = air >= 0 ? Math.sin(air * Math.PI * 2) * 0.22 : 0;
    const squash = pulse(f, 6, 5) * 0.08 + pulse(f, 34, 6) * 0.1;
    const cy = 93 - h + squash * 45;
    posed(air < 0 && !squash ? "rest" : f, () => cube(cy, yaw, 0.55, roll, 1 + squash * 0.7, 1 - squash));
    // 角のきらめき
    const N3 = turn([0, 1, 0], 0.7, 0.55, 0), A = turn([1, 0, 0], 0.7, 0.55, 0), B = turn([0, 0, -1], 0.7, 0.55, 0);
    const corner = [82 + (N3[0] - A[0] * 0.62 + B[0] * 0.62) * HALF, 93 - (N3[1] - A[1] * 0.62 + B[1] * 0.62) * HALF];
    spark(corner[0], corner[1], 9 * pulse(f, 42, 12));
    if (air > 0.1 && air < 0.9) {
      for (const [x, len] of [[54, 9], [82, 14], [110, 9]]) {
        add(cap(x, cy + 61, x, cy + 61 + len * Math.sin(air * Math.PI) * 0.6, 1.3), col("ffb4bc"), col("8a1838"));
      }
    }
    if (f >= 34 && f < 40) {
      for (const s of [-1, 1]) add(cap(82 + s * (50 + (f - 34) * 2), 138, 82 + s * (58 + (f - 34) * 2), 134 - (f - 34), 1.4), col("ffe45c"), INK);
    }
    spark(28, 46, 7 * pulse(f, 14, 12), col("ff9cb4"));
    spark(138, 36, 6 * pulse(f, 24, 12));
    spark(140, 106, 4.5 * pulse(f, 2, 11), col("ff9cb4"));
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
return play_dice_red_clear_hi;
}
]);
