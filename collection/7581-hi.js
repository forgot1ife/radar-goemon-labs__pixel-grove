window.pixelBatch("7581-hi",[
function(){
const electric_matcha_whisk_hi = (() => {
  // 茶筅がくるくる回る電動抹茶点て機　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function qp(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]];
  }
  function bez(a, b, c, col, w = 1) {
    let p = a;
    for (let i = 1; i <= 16; i++) {
      const q = qp(a, b, c, i / 16);
      line(p[0], p[1], q[0], q[1], col, w);
      p = q;
    }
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
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
  // 左上からの光
  function Lball(cx, cy, rx, ry) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  function Lcyl(x0, x1) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return Math.max(0.08, Math.cos((u + 0.4) * 1.15)) + (u > 0.82 ? 0.22 : 0);
    };
  }
  function Llin(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => ((x - x0) * dx + (y - y0) * dy) / L;
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const r = r0 + (r1 - r0) * k;
        const u = (x - x0 - dx * k) / (r + 0.35), v = (y - y0 - dy * k) / (r + 0.35);
        const q = u * u + v * v;
        if (q <= 1) px(x, y, pick(ramp, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - q)), x, y));
      }
    }
  }
  function btube(a, b, c, r0, r1, ramp) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = qp(a, b, c, i / 14);
      tube(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * i / 14, ramp);
      p = q;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N * N; i++) if (buf[i]) px(i % N + dx, (i / N | 0) + dy, buf[i]);
  }
  // (ox, oy) を軸に回して重ねる
  function mix(a, b, k) {
    const f = s => Math.round(((a >>> s) & 255) * (1 - k) + ((b >>> s) & 255) * k);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  }
  // 下の色を透かす塗り（出力は不透明）
  function glaze(col, k) {
    return (x, y) => {
      const v = cur[y * N + x] || main[y * N + x];
      return v ? mix(v, col, k) : col;
    };
  }
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  function twinkle(t, when, x, y, r = 4, col, edge) {
    const k = (t - when + T) % T;
    if (k < 12) glint(x, y, [1, 2, 3, r, r, r, r, 3, 3, 2, 1, 1][k], col, edge);
  }
  // 立ちのぼる湯気。48コマで一巡
  const wave = (t, p, ph = 0) => Math.sin((t / p + ph) * TAU);

  const BODY = R("8c94ac b4bccc d4dae2 eaeee8 fbfcf4 fffffa");
  const LEAF = R("3a6020 548028 74a034 96bc48 b8d464 d8ea90 ecf6b8");
  const BAM = R("5c4418 85662a ac8c40 ceb05a e8d07c faeaa8");
  const TEA = R("1c3a10 285014 3a681a 528220 6e9c2a 8cb438");
  const FOAM = R("7e9c34 9cb848 bcd262 d6e688 eaf4b0 f8fcd8");
  const EDGE = C("#232c34");
  const half = y => 46 - (y - 84) * 0.14;
  const motor = bake(() => {
    part(() => {
      for (let y = 18; y <= 60; y++) {
        const k = y < 34 ? Math.sqrt(Math.max(0, 1 - ((34 - y) / 17) ** 2)) : y > 54 ? 1 - ((y - 54) / 14) ** 2 : 1;
        const w = 27 * k, lit = Lcyl(55, 109);
        for (let x = Math.ceil(82 - w); x <= 82 + w; x++) {
          if (y < 41) px(x, y, pick(LEAF, lit(x) * 0.75 + (40 - y) / 90 + 0.1, x, y, 0.5));
          else px(x, y, pick(BODY, lit(x) * 0.8 + 0.18, x, y, 0.5));
        }
      }
    }, EDGE);
    line(56, 41, 108, 41, LEAF[1]);
    line(57, 42, 107, 42, C("#f6fae8"));
    part(() => { rect(78, 14, 10, 6, sh(BODY, Lcyl(77, 89))); }, EDGE);
    ell(82, 50, 6, 6, BODY[1]);
    ell(82, 50, 4, 4, sh(LEAF, Lball(82, 50, 5, 5)));
    px(80, 48, WHITE);
    line(64, 27, 62, 38, LEAF[6], 3);
    line(63, 45, 64, 54, WHITE, 2);
    part(() => { rect(72, 61, 20, 7, sh(BAM, Lcyl(72, 92))); }, EDGE);
  });
  function art(t) {
    const sp = t / 12 * TAU;
    // カップ奥
    part(() => { ell(82, 84, 46, 11, sh(R("b8cede d4e6ee ecf6f8"), Llin(36, 96, 128, 74))); }, EDGE);
    ell(82, 84, 43, 9, C("#c6dce6"));
    part(() => {
      for (let y = 98; y <= 146; y++) {
        const w = half(y) - 3, low = y > 138 ? Math.sqrt(Math.max(0, 1 - ((y - 138) / 9) ** 2)) : 1;
        for (let x = Math.ceil(82 - w * low); x <= 82 + w * low; x++) {
          const swirl = noise((x - 82) / 9 + Math.cos(sp) * 1.6, y / 5 + Math.sin(sp) * 1.6) - 0.5;
          px(x, y, pick(TEA, Lcyl(36, 128)(x) * 0.7 + 0.12 + swirl * 0.4 - (y - 100) / 260, x, y));
        }
      }
    }, 0);
    ell(82, 98, 41, 9, sh(TEA, (x, y) => 0.72 + noise(x / 6 + Math.cos(sp) * 2, y / 3 + Math.sin(sp) * 2) * 0.4));
    // 茶筅の穂
    for (let back = 0; back < 2; back++) {
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * TAU + t / 12 * TAU / 4 * 3, depth = Math.sin(a);
        if ((depth > 0 ? 1 : 0) !== back) continue;
        const x = Math.cos(a);
        const col = BAM[Math.max(0, Math.min(5, Math.round(2.6 + depth * 1.8 - x)))];
        btube([82 + x * 6, 68], [82 + x * 32, 82 + depth * 3], [82 + x * 19, 103 + depth * 6], 1.6, 0.8, [BAM[0], col, col, col]);
      }
    }
    part(() => { rect(75, 70, 14, 4, C("#3c2c18")); }, 0);
    for (let x = 76; x < 89; x += 3) px(x, 71, BAM[3]);
    // 盛り上がる泡
    const swell = 3 + wave(t, 24) * 2;
    part(() => {
      for (let i = 0; i < 34; i++) {
        const a = hash(i, 1) * TAU + t / T * TAU * 1, d = Math.sqrt(hash(i, 2));
        const x = 82 + Math.cos(a) * d * 37, y = 100 + Math.sin(a) * d * 6 - (1 - d) * swell;
        const r = 2 + hash(i, 3) * 3.4 + wave(t, 16, hash(i, 4)) * 0.8;
        ell(x, y, r, r * 0.72, sh(FOAM, Lball(x, y, r + 1, r * 0.72 + 1)));
        if (r > 3) px(x - 1, y - 1, WHITE);
      }
    }, C("#5c7c24"));
    for (let i = 0; i < 6; i++) {
      const k = (t + i * 8) % 24, a = i * 1.9;
      const x = 82 + Math.cos(a) * (14 + k * 1.3), y = 96 - Math.sin(k / 24 * Math.PI) * (10 + i % 3 * 4);
      if (k < 20) part(() => { ell(x, y, 2, 2, FOAM[4]); px(x - 1, y - 1, WHITE); }, C("#5c7c24"));
    }
    // ガラス手前
    for (let y = 85; y <= 146; y++) {
      const w = half(y), k = y > 138 ? Math.sqrt(Math.max(0, 1 - ((y - 138) / 9) ** 2)) : 1;
      for (const s of [-1, 1]) {
        const x = Math.round(82 + s * w * k);
        px(x, y, EDGE); px(x - s, y, C("#eefaff")); px(x - s * 2, y, C("#b8d2e2"));
      }
    }
    bez([45, 141], [82, 155], [119, 141], EDGE, 2);
    bez([46, 140], [82, 152], [118, 140], C("#d8ecf4"));
    ring(82, 84, 46, 11, 2, (x, y) => y > 84 ? (x < 82 ? C("#f4fcff") : C("#c4dce8")) : 0);
    line(45, 96, 49, 130, glaze(WHITE, 0.65), 3);
    line(117, 100, 114, 128, glaze(WHITE, 0.45), 2);
    blit(motor);
    for (const s of [-1, 1]) {
      const o = (t % 6) * 1.2;
      bez([82 + s * (33 + o), 34], [82 + s * (40 + o), 46], [82 + s * (33 + o), 58], LEAF[2], 2);
    }
    twinkle(t, 10, 122, 72, 5);
    twinkle(t, 32, 44, 112, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_matcha_whisk_hi;
},
function(){
const music_page_clip_clear_hi = (() => {
  // 透明な幅広クリップで楽譜を挟む文具　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
      }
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function qp(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]];
  }
  function bez(a, b, c, col, w = 1) {
    let p = a;
    for (let i = 1; i <= 16; i++) {
      const q = qp(a, b, c, i / 16);
      line(p[0], p[1], q[0], q[1], col, w);
      p = q;
    }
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
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
  // 左上からの光
  function Lball(cx, cy, rx, ry) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  function Llin(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => ((x - x0) * dx + (y - y0) * dy) / L;
  }
  // 太さが変わる丸棒
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N * N; i++) if (buf[i]) px(i % N + dx, (i / N | 0) + dy, buf[i]);
  }
  // (ox, oy) を軸に回して重ねる
  function mix(a, b, k) {
    const f = s => Math.round(((a >>> s) & 255) * (1 - k) + ((b >>> s) & 255) * k);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  }
  // 下の色を透かす塗り（出力は不透明）
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  function twinkle(t, when, x, y, r = 4, col, edge) {
    const k = (t - when + T) % T;
    if (k < 12) glint(x, y, [1, 2, 3, r, r, r, r, 3, 3, 2, 1, 1][k], col, edge);
  }
  // 立ちのぼる湯気。48コマで一巡

  const PAPER = R("b8a88c d4c6a6 eadfc0 f8efd6 fffaea");
  const ACRY = R("3c88b8 5cacd4 84cce8 aee4f4 d6f6fc");
  const STEEL = R("52586e 7a8298 a4aec0 ccd6e2 f0f6fa");
  const EDGE = C("#1e3a60");
  const sheet = bake(() => {
    const paper = (x, y) => 0.82 - (x - 82) / 500 - (y - 90) / 700 + (noise(x / 2, y / 2) - 0.5) * 0.1;
    part(() => { poly([[26, 36], [132, 30], [142, 148], [34, 152]], sh(PAPER, (x, y) => paper(x, y) - 0.34)); }, C("#4a3a44"));
    part(() => { poly([[20, 42], [132, 40], [134, 152], [20, 150]], sh(PAPER, paper)); }, C("#4a3a44"));
    const ink = C("#3a2c40");
    for (let s = 0; s < 4; s++) {
      const y0 = 76 + s * 19;
      for (let i = 0; i < 5; i++) line(27, y0 + i * 3, 127, y0 + i * 3 + 1, C("#8a7c80"));
      // ト音記号
      bez([33, y0 + 15], [38, y0 + 14], [34, y0 - 3], ink);
      bez([34, y0 - 3], [28, y0 + 4], [31, y0 + 9], ink);
      bez([31, y0 + 9], [38, y0 + 13], [38, y0 + 7], ink);
      ell(34, y0 + 7, 2, 2, ink);
      for (const bar of [70, 100, 127]) line(bar, y0, bar, y0 + 12, ink);
      for (let n = 0; n < 9; n++) {
        const x = 45 + n * 9 + (n > 2 ? 2 : 0) + (n > 5 ? 2 : 0), y = y0 + 1 + Math.floor(hash(s, n) * 8);
        ell(x, y + 1, 2, 1, ink);
        line(x + 2, y + 1, x + 2, y - 8, ink);
        if (hash(n, s + 5) > 0.66) line(x + 2, y - 8, x + 5, y - 5, ink);
      }
    }
    line(50, 67, 104, 67, ink, 2);
    line(63, 71, 91, 71, C("#8a7c80"));
    poly([[134, 152], [120, 152], [134, 138]], sh(PAPER, Llin(134, 152, 122, 140)));
    line(120, 152, 134, 138, C("#6a5860"));
  });
  function see(col, k) {
    return (x, y) => {
      const v = cur[y * N + x] || main[y * N + x];
      return v ? mix(v, col, k) : col;
    };
  }
  // 挟み口：上下に開く幅広の透明アクリル
  function jaw(y0, y1, lift, front) {
    const x0 = 34, x1 = 124;
    const shape = [[x0 + 7, y0], [x1 - 7, y0], [x1, y0 + 7], [x1, y1 - 4], [x1 - 4, y1], [x0 + 4, y1], [x0, y1 - 4], [x0, y0 + 7]].map(p => [p[0], p[1] - lift]);
    part(() => {
      poly(shape, (x, y) => {
        const u = (y - (y0 - lift)) / (y1 - y0);
        const under = main[y * N + x];
        const tint = pick(ACRY, 0.85 - u * 0.55 - (x - 80) / 320, x, y);
        return under ? mix(under, tint, front ? 0.66 : 0.8) : tint;
      });
    }, EDGE);
    for (let i = 1; i < shape.length + 1; i++) {
      const a = shape[i - 1], b = shape[i % shape.length];
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - lift;
      const inset = p => [p[0] + Math.sign(cx - p[0]) * 2, p[1] + Math.sign(cy - p[1]) * 2];
      const p = inset(a), q = inset(b);
      line(p[0], p[1], q[0], q[1], i <= 2 || i >= 7 ? C("#f4feff") : C("#3c88b8"));
    }
  }
  function art(t) {
    blit(sheet);
    const open = t < 10 ? 0 : t < 18 ? (t - 10) / 8 : t < 30 ? 1 : t < 34 ? 1 - (t - 30) / 4 : 0;
    const bite = t >= 34 && t < 38 ? (t % 2 ? 1 : -1) : 0;
    const gap = open * 11;
    // 背板の支え
    part(() => { rect(58, 26, 42, 20, sh(ACRY, Llin(58, 46, 100, 26))); }, EDGE);
    jaw(48, 72, gap - bite, true);
    jaw(32, 56, gap * 1.0 - bite, false);
    part(() => {
      for (let x = 44; x <= 114; x++) {
        const l = 0.35 + 0.5 * Math.abs(Math.sin(x / 2.6));
        for (let y = 0; y < 9; y++) px(x, 30 + y - gap * 0.5, pick(STEEL, y < 2 ? 1 : y > 6 ? 0.1 : l, x, y));
      }
    }, EDGE);
    for (const x of [44, 114]) part(() => { ell(x, 34 - gap * 0.5, 5, 6, sh(STEEL, Lball(x, 34 - gap * 0.5, 6, 7))); }, EDGE);
    // つまみ
    const py = 14 - gap * 0.2;
    part(() => {
      ell(79, py + 8, 20, 9, sh(ACRY, Lball(75, py + 6, 26, 14)));
    }, EDGE);
    ell(79, py + 8, 9, 3, ACRY[1]);
    ring(79, py + 8, 10, 4, 1, ACRY[4]);
    // 斜めの白い光沢
    const sweep = 10 + (t % 24) * 7;
    for (let y = 22; y < 74; y++) {
      for (let x = 34; x <= 124; x++) {
        const d = x + (y - 20) * 0.8 - sweep - 20;
        const v = main[y * N + x];
        if (v && v !== EDGE && ((d > 0 && d < 9) || (d > 13 && d < 16))) main[y * N + x] = mix(v, WHITE, 0.62);
      }
    }
    line(42, 56 - gap, 42, 68 - gap, WHITE, 2);
    if (open > 0.9) {
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(79 + s * (52 + i), 40 + i * 10, 79 + s * (60 + i), 37 + i * 12, C("#3c88b8"), 2);
    }
    twinkle(t, 34, 120, 58, 6, C("#8ae4ff"), EDGE);
    twinkle(t, 2, 40, 30, 5, C("#8ae4ff"), EDGE);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return music_page_clip_clear_hi;
},
function(){
const butler_tray_table_hi = (() => {
  // 取っ手盆が外せる優雅な執事トレイ台　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
      }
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function qp(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]];
  }
  function bez(a, b, c, col, w = 1) {
    let p = a;
    for (let i = 1; i <= 16; i++) {
      const q = qp(a, b, c, i / 16);
      line(p[0], p[1], q[0], q[1], col, w);
      p = q;
    }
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
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
  // 左上からの光
  function Lball(cx, cy, rx, ry) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  function Lcyl(x0, x1) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return Math.max(0.08, Math.cos((u + 0.4) * 1.15)) + (u > 0.82 ? 0.22 : 0);
    };
  }
  function Llin(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => ((x - x0) * dx + (y - y0) * dy) / L;
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const r = r0 + (r1 - r0) * k;
        const u = (x - x0 - dx * k) / (r + 0.35), v = (y - y0 - dy * k) / (r + 0.35);
        const q = u * u + v * v;
        if (q <= 1) px(x, y, pick(ramp, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - q)), x, y));
      }
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N * N; i++) if (buf[i]) px(i % N + dx, (i / N | 0) + dy, buf[i]);
  }
  // (ox, oy) を軸に回して重ねる
  // 下の色を透かす塗り（出力は不透明）
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  function twinkle(t, when, x, y, r = 4, col, edge) {
    const k = (t - when + T) % T;
    if (k < 12) glint(x, y, [1, 2, 3, r, r, r, r, 3, 3, 2, 1, 1][k], col, edge);
  }
  // 立ちのぼる湯気。48コマで一巡
  function steam(t, x, y, h, phase = 0, edge = C("#8d9ac0")) {
    part(() => {
      for (let i = 0; i < h; i++) {
        const k = i / h;
        const flow = (i / 26 - t / 24 + phase) * TAU;
        if (Math.sin(flow * 0.9 + 1) < -0.55 + k * 0.5) continue;
        const sx = x + Math.sin((i / 34 - t / T + phase) * TAU) * (2 + k * 6);
        const r = (1 - Math.abs(k - 0.4)) * 2.4;
        ell(sx, y - i, r, 1, WHITE);
        if (r > 1.4) px(sx + r, y - i, C("#d3dcf0"));
      }
    }, edge);
  }

  const WOOD = R("240c10 3c1612 561f14 722c18 8e3c1e aa5026 c46a32 de8c46 f2b266");
  const FELT = R("7a2a20 983a26 b44c2e");
  const BRASS = R("6c440c 9a6a14 c89220 eebc38 ffe474 fff8c0");
  const EDGE = C("#1a0810");
  const grain = (x, y, a, b) => (Math.sin(b * 1.7 + noise(a / 18, b / 4) * 8) * 0.08) + (noise(a / 2, b / 1.2) - 0.5) * 0.06;
  function leg(x0, y0, x1, y1, shade) {
    const dx = x1 - x0, dy = y1 - y0;
    part(() => {
      poly([[x0 - 4, y0], [x0 + 5, y0], [x1 + 4, y1], [x1 - 3, y1]], (x, y) => {
        const k = (y - y0) / dy, u = (x - (x0 + dx * k)) / 4;
        return pick(WOOD, 0.52 - u * 0.22 + shade + grain(x, y, y, x - dx * k), x, y);
      });
    }, EDGE);
    part(() => { rect(x1 - 4, y1 - 2, 9, 7, sh(BRASS, Lcyl(x1 - 4, x1 + 5))); }, EDGE);
  }
  const legs = bake(() => {
    leg(49, 82, 122, 137, -0.2);
    leg(115, 82, 42, 137, -0.2);
    part(() => { tube(66, 103, 100, 99, 3, 3, WOOD.slice(1, 6)); }, EDGE);
    leg(32, 90, 108, 146, 0.08);
    leg(132, 90, 56, 146, 0.02);
    for (const [x, y] of [[81, 122], [82, 107]]) {
      ell(x, y, 3, 3, sh(BRASS, Lball(x, y, 4, 4)));
      px(x, y, BRASS[0]);
    }
    part(() => { tube(56, 140, 104, 140, 2.5, 2.5, WOOD.slice(2, 8)); }, EDGE);
    for (const x of [44, 116]) part(() => { rect(x, 78, 8, 14, sh(WOOD, Lcyl(x - 1, x + 9))); }, EDGE);
  });
  // 持ち手穴のある側板
  function end(sx, s) {
    part(() => {
      poly([[sx, 62], [sx + s * 14, 40], [sx + s * 17, 34], [sx + s * 21, 34], [sx + s * 22, 42], [sx + s * 10, 70], [sx + s * 2, 80], [sx, 80]], sh(WOOD, (x, y) => 0.66 - s * 0.12 - (y - 34) / 200 + grain(x, y, y, x)));
    }, EDGE);
    line(sx + s * 17, 35, sx + s * 21, 35, WOOD[8]);
    bez([sx + s * 9, 58], [sx + s * 15, 46], [sx + s * 17, 43], EDGE, 6);
    bez([sx + s * 9, 58], [sx + s * 15, 46], [sx + s * 17, 43], WOOD[0], 4);
    bez([sx + s * 7, 61], [sx + s * 14, 54], [sx + s * 18, 46], WOOD[7]);
  }
  const tray = bake(() => {
    part(() => {
      poly([[42, 40], [122, 40], [132, 74], [32, 74]], sh(WOOD, (x, y) => 0.36 + grain(x, y, x, y) + (y - 40) / 260));
    }, EDGE);
    poly([[46, 45], [118, 45], [126, 71], [38, 71]], sh(FELT, (x, y) => 0.4 + (noise(x / 1.5, y / 1.5) - 0.5) * 0.6 + (y - 45) / 90));
    line(46, 45, 118, 45, WOOD[0], 2);
    part(() => {
      poly([[42, 30], [122, 30], [122, 42], [42, 42]], sh(WOOD, (x, y) => 0.56 + grain(x, y, x, y) - (x - 82) / 400));
    }, EDGE);
    line(43, 30, 121, 30, WOOD[8]);
    line(46, 36, 118, 36, BRASS[2]);
    end(42, -1);
    end(122, 1);
    part(() => {
      poly([[32, 68], [132, 68], [132, 84], [128, 87], [36, 87], [32, 84]], sh(WOOD, (x, y) => 0.68 - (x - 82) / 280 - (y - 68) / 90 + grain(x, y, x, y)));
    }, EDGE);
    line(33, 68, 131, 68, WOOD[8], 2);
    line(36, 82, 127, 82, WOOD[2]);
    line(36, 83, 127, 83, WOOD[7]);
    for (const x of [38, 124]) {
      rect(x, 72, 3, 3, BRASS[3]); px(x, 72, BRASS[5]); px(x + 2, 74, BRASS[0]);
    }
    // 盆の上のティーカップ
    part(() => { ell(100, 61, 13, 4, sh(R("a8a4c0 d8d6e4 fffdf6"), Llin(87, 66, 112, 56))); }, EDGE);
    part(() => {
      poly([[92, 48], [108, 48], [105, 58], [102, 61], [98, 61], [95, 58]], sh(R("8c88ac bcbad0 e2e0ea fffdf6"), Lcyl(92, 109)));
      ring(110, 53, 4, 4, 1, C("#e2e0ea"));
    }, EDGE);
    ell(100, 48, 7, 2, C("#c86a1c"));
    line(95, 47, 99, 47, C("#ffbc54"));
    line(94, 54, 106, 54, C("#3c70c0"));
  });
  function art(t) {
    const lift = t < 8 ? 0 : t < 20 ? Math.sin((t - 8) / 12 * Math.PI / 2) * 10 : t < 30 ? 10 : t < 38 ? 10 * (1 - ((t - 30) / 8) ** 2) : 0;
    const land = t >= 38 && t < 40 ? 1 : 0;
    ell(82, 151, 50, 3, C("#6c5866"));
    blit(legs, 0, 0);
    blit(tray, 0, -lift + land);
    steam(t, 98, 42 - lift, 24, 0.2);
    if (t >= 38 && t < 44) {
      const o = (t - 38) * 2;
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(82 + s * (54 + o), 80 + i * 7, 82 + s * (60 + o), 82 + i * 9, C("#8a6a50"), 2);
    }
    twinkle(t, 16, 40, 66 - lift, 5);
    twinkle(t, 40, 124, 72, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return butler_tray_table_hi;
},
function(){
const cable_tester_rj45_hi = (() => {
  // 緑ランプが順に流れるLANケーブル検査器　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
      }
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function qp(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]];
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
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
  // 左上からの光
  function Lball(cx, cy, rx, ry) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  function Lcyl(x0, x1) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return Math.max(0.08, Math.cos((u + 0.4) * 1.15)) + (u > 0.82 ? 0.22 : 0);
    };
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const r = r0 + (r1 - r0) * k;
        const u = (x - x0 - dx * k) / (r + 0.35), v = (y - y0 - dy * k) / (r + 0.35);
        const q = u * u + v * v;
        if (q <= 1) px(x, y, pick(ramp, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - q)), x, y));
      }
    }
  }
  function btube(a, b, c, r0, r1, ramp) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = qp(a, b, c, i / 14);
      tube(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * i / 14, ramp);
      p = q;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N * N; i++) if (buf[i]) px(i % N + dx, (i / N | 0) + dy, buf[i]);
  }
  // (ox, oy) を軸に回して重ねる
  // 下の色を透かす塗り（出力は不透明）
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  function twinkle(t, when, x, y, r = 4, col, edge) {
    const k = (t - when + T) % T;
    if (k < 12) glint(x, y, [1, 2, 3, r, r, r, r, 3, 3, 2, 1, 1][k], col, edge);
  }
  // 立ちのぼる湯気。48コマで一巡

  const CASE = R("14161e 22262f 30353f 414752 565d69 707886 919aa8 b8c0cc");
  const RUBBER = R("3a2a08 7a5a10 b88a18 e4b428 fcd850");
  const CABLE = R("0c2450 163a78 2256a8 3478d0 58a0ec 90ccff");
  const PLUG = R("7088a0 9cb4c8 c8dce8 eefaff");
  const GOLD = R("9a6a14 e0ac28 ffe474");
  const EDGE = C("#0a0a12");
  const OFF = R("0c2a18 123c20 1c5830");
  const ON = R("188c30 30c848 68f060 b4ff8c eaffd8");
  const units = [[24, 62], [94, 46]];
  function port(cx, y) {
    part(() => { rect(cx - 8, y, 17, 18, sh(PLUG, Lcyl(cx - 9, cx + 10))); rect(cx - 5, y - 9, 11, 9, sh(CABLE, Lcyl(cx - 6, cx + 7))); }, EDGE);
    for (let i = 0; i < 6; i++) rect(cx - 6 + i * 2 + (i > 2 ? 1 : 0), y + 11, 1, 6, GOLD[1 + (i % 2)]);
    line(cx - 6, y + 2, cx - 6, y + 9, WHITE);
    for (let i = 0; i < 3; i++) line(cx - 4, y - 8 + i * 3, cx + 4, y - 8 + i * 3, CABLE[1]);
  }
  const base = bake(() => {
    // ケーブル
    part(() => {
      btube([47, 25], [50, 4], [82, 18], 3.6, 3.6, CABLE);
      btube([82, 18], [112, 32], [117, 10], 3.6, 3.6, CABLE);
      btube([117, 10], [122, 6], [117, 24], 3.6, 3.6, CABLE);
    }, EDGE);
    units.forEach(([x, w], n) => {
      const cx = x + w / 2;
      port(cx, 25);
      part(() => {
        const x1 = x + w;
        poly([[x + 6, 40], [x1 - 6, 40], [x1, 46], [x1, 144], [x1 - 6, 150], [x + 6, 150], [x, 144], [x, 46]], sh(RUBBER, (i, j) => Lcyl(x - 2, x1 + 2)(i) * 0.8 + 0.12 - (j - 90) / 600));
      }, EDGE);
      part(() => {
        const x0 = x + 5, x1 = x + w - 5;
        poly([[x0 + 4, 45], [x1 - 4, 45], [x1, 49], [x1, 141], [x1 - 4, 145], [x0 + 4, 145], [x0, 141], [x0, 49]], sh(CASE, (i, j) => 0.6 - (i - cx) / (w * 1.6) - (j - 45) / 330 + (noise(i / 1.3, j / 1.3) - 0.5) * 0.1));
      }, EDGE);
      line(x0 = x + 9, 46, x + w - 9, 46, CASE[7]);
      line(x + 6, 50, x + 6, 139, CASE[6]);
      for (const sy of [49, 141]) for (const sx of [x + 10, x + w - 10]) { ell(sx, sy, 2, 2, CASE[1]); line(sx - 1, sy + 1, sx + 1, sy - 1, CASE[6]); }
      for (let i = 0; i < 8; i++) {
        const y = 56 + i * 11;
        ell(cx, y, 5, 5, CASE[0]);
        ring(cx, y + 1, 5, 5, 1, (i2, j2) => j2 > y + 1 ? CASE[6] : 0);
        if (!n) for (let k = 0; k < 3; k++) rect(cx - 17 + k * 3, y, 2, 1, CASE[6]);
      }
      if (!n) {
        part(() => { rect(x + w - 16, 66, 8, 20, sh(CASE, Lcyl(x + w - 17, x + w - 7))); }, EDGE);
        rect(x + w - 15, 68, 6, 8, C("#d8463c")); line(x + w - 15, 68, x + w - 10, 68, C("#ff9a80"));
        for (let k = 0; k < 4; k++) line(x + w - 15, 120 + k * 4, x + w - 9, 120 + k * 4, CASE[1]);
      }
    });
  });
  var x0;
  function lamp(cx, y, lit) {
    const ramp = lit === 2 ? ON : lit === 1 ? ON.slice(0, 3) : OFF;
    ell(cx, y, 4, 4, sh(ramp, Lball(cx - 1, y - 1, 5, 5)));
    if (lit === 2) { rect(cx - 2, y - 2, 2, 2, WHITE); ring(cx, y, 6, 6, 1, ON[2]); }
    else px(cx - 2, y - 2, lit ? ON[4] : C("#8acc9c"));
  }
  function art(t) {
    blit(base);
    const step = Math.floor(t / 6);
    units.forEach(([x, w]) => {
      const cx = x + w / 2;
      for (let i = 0; i < 8; i++) lamp(cx, 56 + i * 11, i === step ? 2 : i === (step + 7) % 8 && t % 6 < 3 ? 1 : 0);
    });
    // ケーブルを走る信号
    const u = t / T;
    const p = u < 0.5 ? qp([47, 25], [50, 4], [82, 18], u * 2) : qp([82, 18], [112, 32], [117, 10], u * 2 - 1);
    glint(p[0], p[1], 4, ON[2], EDGE);
    twinkle(t, 12, 30, 52, 4);
    twinkle(t, 36, 134, 132, 5);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cable_tester_rj45_hi;
},
function(){
const polarizing_sugar_tube_hi = (() => {
  // 砂糖水で偏光の色が変わる旋光性実験管　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
      }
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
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
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
  // 左上からの光
  function Lball(cx, cy, rx, ry) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  function Lcyl(x0, x1) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return Math.max(0.08, Math.cos((u + 0.4) * 1.15)) + (u > 0.82 ? 0.22 : 0);
    };
  }
  function Llin(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => ((x - x0) * dx + (y - y0) * dy) / L;
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const r = r0 + (r1 - r0) * k;
        const u = (x - x0 - dx * k) / (r + 0.35), v = (y - y0 - dy * k) / (r + 0.35);
        const q = u * u + v * v;
        if (q <= 1) px(x, y, pick(ramp, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - q)), x, y));
      }
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N * N; i++) if (buf[i]) px(i % N + dx, (i / N | 0) + dy, buf[i]);
  }
  // (ox, oy) を軸に回して重ねる
  function mix(a, b, k) {
    const f = s => Math.round(((a >>> s) & 255) * (1 - k) + ((b >>> s) & 255) * k);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  }
  // 下の色を透かす塗り（出力は不透明）
  function glaze(col, k) {
    return (x, y) => {
      const v = cur[y * N + x] || main[y * N + x];
      return v ? mix(v, col, k) : col;
    };
  }
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  function twinkle(t, when, x, y, r = 4, col, edge) {
    const k = (t - when + T) % T;
    if (k < 12) glint(x, y, [1, 2, 3, r, r, r, r, 3, 3, 2, 1, 1][k], col, edge);
  }
  // 立ちのぼる湯気。48コマで一巡
  const wave = (t, p, ph = 0) => Math.sin((t / p + ph) * TAU);

  const FRAME = R("12141c 1e222e 2e3442 444c5e 606a80 848ea6 b4bed0");
  const BRASS = R("5c3808 8a5a10 bc881c e4b434 fcdc68 fff4b0");
  const WOOD = R("240e0c 3e1a12 5c2a18 7c3c1e 9c5428 bc7038 d89050");
  const EDGE = C("#0c0c16");
  // 透過光：青→緑→黄金
  const HUES = [R("10307c 1c54b8 3484e4 60b4fc a4dcff e4f8ff"), R("0c5868 108c94 24bcac 5ce0bc a8f8cc eaffe8"), R("7a4404 b06c08 e09c14 fcc830 ffe874 fffbd0")];
  const blend = k => {
    const i = Math.min(1, Math.floor(k * 2)), f = k * 2 - i;
    return HUES[i].map((c, j) => mix(c, HUES[i + 1][j], f));
  };
  const STEPS = [];
  for (let i = 0; i <= 24; i++) STEPS.push(blend(i / 24));
  const stand = bake(() => {
    part(() => {
      poly([[22, 134], [142, 134], [146, 142], [18, 142]], sh(WOOD, (x, y) => 0.8 - (x - 82) / 500 + noise(x / 16, y / 1.4) * 0.2 - 0.1));
      rect(18, 142, 129, 11, sh(WOOD, (x, y) => 0.42 - (x - 82) / 500 + Math.sin(y * 1.8 + noise(x / 18, y / 3) * 7) * 0.12));
    }, EDGE);
    line(19, 142, 145, 142, WOOD[6]);
    for (const x of [38, 126]) part(() => { tube(x, 100, x, 136, 5, 6, FRAME); }, EDGE);
    for (const x of [62, 102]) part(() => {
      tube(x, 108, x, 136, 3, 3, BRASS);
      poly([[x - 9, 100], [x - 5, 110], [x + 5, 110], [x + 9, 100], [x + 5, 105], [x - 5, 105]], sh(BRASS, Lcyl(x - 10, x + 10)));
    }, EDGE);
  });
  function disc(cx, ang, ramp) {
    const cy = 80;
    part(() => { ell(cx, cy, 17, 40, sh(FRAME, Llin(cx + 20, 120, cx - 16, 40))); }, EDGE);
    ell(cx, cy, 12, 33, sh(ramp, (x, y) => 0.58 + Math.sin((x * Math.cos(ang) + y * Math.sin(ang)) / 2.2) * 0.2 - (x - cx + y - cy) / 110));
    ring(cx, cy, 13, 34, 1, EDGE);
    ring(cx, cy, 17, 40, 1, (x, y) => x < cx ? FRAME[6] : FRAME[3]);
    // 目盛りと回転つまみ
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU + ang;
      const x = cx + Math.cos(a) * 14.5, y = cy + Math.sin(a) * 36.5;
      line(x, y, cx + Math.cos(a) * 16, cy + Math.sin(a) * 39, i % 3 ? FRAME[6] : BRASS[4]);
    }
    const hx = cx + Math.cos(ang - Math.PI / 2) * 18, hy = cy + Math.sin(ang - Math.PI / 2) * 42;
    part(() => { ell(hx, hy, 5, 5, sh(BRASS, Lball(hx, hy, 6, 6))); }, EDGE);
  }
  function art(t) {
    const k = (1 - Math.cos(t / T * TAU)) / 2, out = blend(k);
    const white = R("7c84a8 a8b0cc d0d6e8 f0f2fa fffefa ffffff");
    blit(stand);
    // 光源の光
    for (let i = -1; i <= 1; i++) for (let x = 12 + ((t + i * 3 + 12) % 8); x < 26; x += 8) rect(x, 80 + i * 16, 4, 2, C("#ffe27a"));
    disc(38, 0.3, white);
    // ガラス円筒と砂糖水
    part(() => {
      for (let y = 62; y <= 98; y++) {
        const v = (y - 80) / 18;
        for (let x = 44; x <= 118; x++) {
          const phase = Math.min(1, Math.max(0, (x - 46) / 70));
          const ramp = STEPS[Math.round(k * phase * 24)];
          const l = 0.62 - v * 0.34 + Math.sin(x / 8 - v * 3 - t / T * TAU * 2) * 0.09 + (Math.abs(v + 0.45) < 0.12 ? 0.35 : 0);
          px(x, y, pick(ramp, l, x, y));
        }
      }
      ell(118, 80, 7, 18, sh(out, Lball(114, 74, 14, 24)));
    }, EDGE);
    ring(118, 80, 7, 18, 1, C("#eefaff"));
    line(50, 67, 108, 67, WHITE, 2);
    line(52, 71, 76, 71, glaze(WHITE, 0.6));
    line(48, 95, 112, 95, glaze(WHITE, 0.35));
    for (let i = 0; i < 5; i++) {
      const x = 52 + ((i * 17 + t * 0.6 * (i % 2 ? 1 : -1)) % 60 + 60) % 60, y = 74 + i * 4 + wave(t, 24, i / 5) * 2;
      ring(x, y, 2, 2, 1, glaze(WHITE, 0.7));
    }
    for (const x of [46, 114]) part(() => { rect(x - 3, 59, 7, 43, sh(BRASS, (i, j) => 0.7 - Math.abs(j - 70) / 55)); }, EDGE);
    disc(126, k * Math.PI / 2, out);
    for (let i = 0; i < 3; i++) {
      const x = 145 + ((t / 3 + i) % 3);
      line(x, 68 + i * 12, x + 4, 68 + i * 12 + (i - 1) * 3, out[3], 2);
    }
    twinkle(t, 4, 62, 66, 5);
    twinkle(t, 26, 126, 56, 5);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return polarizing_sugar_tube_hi;
},
function(){
const person_ship_in_bottle_maker_hi = (() => {
  // 細いピンセットで瓶に帆船を組む老船大工　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
      }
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function qp(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]];
  }
  function bez(a, b, c, col, w = 1) {
    let p = a;
    for (let i = 1; i <= 16; i++) {
      const q = qp(a, b, c, i / 16);
      line(p[0], p[1], q[0], q[1], col, w);
      p = q;
    }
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
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
  // 左上からの光
  function Lball(cx, cy, rx, ry) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  function Lcyl(x0, x1) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return Math.max(0.08, Math.cos((u + 0.4) * 1.15)) + (u > 0.82 ? 0.22 : 0);
    };
  }
  function Llin(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => ((x - x0) * dx + (y - y0) * dy) / L;
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const r = r0 + (r1 - r0) * k;
        const u = (x - x0 - dx * k) / (r + 0.35), v = (y - y0 - dy * k) / (r + 0.35);
        const q = u * u + v * v;
        if (q <= 1) px(x, y, pick(ramp, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - q)), x, y));
      }
    }
  }
  function btube(a, b, c, r0, r1, ramp) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = qp(a, b, c, i / 14);
      tube(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * i / 14, ramp);
      p = q;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N * N; i++) if (buf[i]) px(i % N + dx, (i / N | 0) + dy, buf[i]);
  }
  // (ox, oy) を軸に回して重ねる
  function mix(a, b, k) {
    const f = s => Math.round(((a >>> s) & 255) * (1 - k) + ((b >>> s) & 255) * k);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  }
  // 下の色を透かす塗り（出力は不透明）
  function glaze(col, k) {
    return (x, y) => {
      const v = cur[y * N + x] || main[y * N + x];
      return v ? mix(v, col, k) : col;
    };
  }
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  function twinkle(t, when, x, y, r = 4, col, edge) {
    const k = (t - when + T) % T;
    if (k < 12) glint(x, y, [1, 2, 3, r, r, r, r, 3, 3, 2, 1, 1][k], col, edge);
  }
  // 立ちのぼる湯気。48コマで一巡
  const wave = (t, p, ph = 0) => Math.sin((t / p + ph) * TAU);

  const SKIN = R("8a4230 b06046 d08262 e8a47c f8c49c ffdcb8");
  const HAIR = R("7c7890 a4a2b8 c8c8d8 e4e4ec f8f8f8 ffffff");
  const VEST = R("1c1c30 2a2e48 3a4464 4e5c80 687a9e");
  const SHIRT = R("8c8ca8 b4b4cc d8d8e4 f0eef4 fffdf6");
  const APRON = R("3a1c10 562c16 76401e 98582a b8743a d49452");
  const WOOD = R("240e0c 3e1a12 5c2a18 7c3c1e 9c5428 bc7038 d89050");
  const HULL = R("3a140c 6a2814 983e1c c45c28 e88440");
  const SAIL = R("a89878 d0c098 ecdcb4 fcf0d0 fffcec");
  const SEA = R("10386c 1c5c9c 3088c4 5cb8e0 b4e8f4");
  const EDGE = C("#1c1020");
  const man = bake(() => {
    part(() => {
      poly([[15, 118], [17, 84], [26, 68], [44, 62], [64, 68], [76, 86], [78, 118]], sh(SHIRT, (x, y) => 0.7 - (x - 40) / 90 - (y - 80) / 220 + (noise(x / 5, y / 9) - 0.5) * 0.2));
    }, EDGE);
    part(() => {
      poly([[18, 118], [20, 80], [32, 68], [44, 92], [56, 68], [68, 80], [70, 118]], sh(VEST, (x, y) => 0.6 - (x - 36) / 80 + (noise(x / 1.4, y / 1.4) - 0.5) * 0.2));
    }, EDGE);
    part(() => {
      poly([[30, 92], [58, 92], [62, 118], [26, 118]], sh(APRON, (x, y) => 0.68 - (x - 40) / 80 + noise(x / 2, y / 6) * 0.2 - 0.1));
      line(32, 92, 34, 70, APRON[3], 2); line(56, 92, 54, 70, APRON[2], 2);
    }, EDGE);
    for (const y of [78, 86]) ell(44, y + 2, 1, 1, C("#f0c040"));
    // 頭
    part(() => { ell(24, 42, 7, 14, sh(HAIR, Lball(26, 38, 12, 18))); ell(64, 42, 6, 13, sh(HAIR, Lball(60, 38, 12, 18))); }, EDGE);
    part(() => { ell(44, 36, 20, 24, sh(SKIN, Lball(42, 34, 24, 28))); }, EDGE);
    part(() => { ell(25, 42, 4, 6, sh(SKIN, Lball(23, 40, 6, 8))); }, EDGE);
    line(36, 18, 46, 17, SKIN[5], 2); line(36, 24, 52, 23, SKIN[2]); line(38, 28, 50, 27, SKIN[2]);
    for (let i = 0; i < 8; i++) {
      const x = 24 + (i % 4) * 2, y = 28 + i * 3;
      bez([x, y], [x - 5, y + 2], [x - 3, y + 7], HAIR[3], 2);
      bez([66 - i % 3, y], [70, y + 3], [66, y + 7], HAIR[2], 2);
    }
    // ひげ
    part(() => {
      for (const [x, y, r] of [[30, 56, 7], [36, 64, 9], [46, 68, 11], [56, 63, 9], [61, 54, 7], [46, 79, 7], [47, 87, 4], [46, 57, 10]]) ell(x, y, r, r, sh(HAIR, (i, j) => 0.66 - (i - x + j - y) / (r * 4) + (noise(i / 1.2, j / 3.5) - 0.5) * 0.45 - (j - 60) / 140));
    }, C("#4c4868"));
    part(() => { bez([47, 54], [38, 51], [32, 60], HAIR[4], 5); bez([47, 54], [56, 51], [63, 58], HAIR[3], 5); }, C("#6a6884"));
    bez([41, 61], [47, 65], [53, 60], C("#7a2c28"), 2);
    part(() => { ell(48, 47, 5, 6, sh(SKIN, Lball(46, 45, 7, 8))); }, C("#8a4230"));
    px(46, 44, WHITE);
    ell(33, 52, 3, 2, C("#e8806c")); ell(61, 51, 2, 2, C("#d86c60"));
    // 丸眼鏡
    for (const x of [38, 58]) {
      ell(x, 40, 7, 7, glaze(C("#bce8f8"), 0.5));
      ring(x, 40, 8, 8, 2, C("#8a5c10"));
      line(x - 5, 37, x - 2, 34, WHITE);
      bez([x - 6, 31], [x, 26], [x + 7, 31], HAIR[5], 3);
    }
    line(46, 38, 50, 38, C("#8a5c10"), 2);
    line(31, 39, 26, 40, C("#8a5c10"));
  });
  const table = bake(() => {
    part(() => {
      poly([[16, 112], [144, 112], [148, 126], [12, 126]], sh(WOOD, (x, y) => 0.74 - (x - 60) / 450 + Math.sin(y * 1.5 + noise(x / 20, y / 3) * 7) * 0.1));
      rect(12, 126, 137, 10, sh(WOOD, (x, y) => 0.4 - (x - 60) / 450 + noise(x / 18, y / 1.3) * 0.2 - 0.1));
      for (const x of [20, 132]) rect(x, 136, 10, 17, sh(WOOD, Lcyl(x - 1, x + 11)));
    }, EDGE);
    line(13, 126, 147, 126, WOOD[6]);
    // 糸巻きと道具
    part(() => { rect(18, 108, 12, 11, C("#c4303c")); rect(16, 105, 16, 3, WOOD[5]); rect(16, 119, 16, 3, WOOD[4]); }, EDGE);
    for (let y = 110; y < 118; y += 2) line(18, y, 29, y + 1, C("#ff7a70"));
    part(() => { for (const x of [84, 126]) poly([[x - 9, 116], [x - 5, 109], [x + 5, 109], [x + 9, 116]], sh(WOOD, Llin(x - 9, 118, x + 6, 106))); }, EDGE);
  });
  function ship(t, up) {
    const bob = wave(t, 24) * 0.8;
    part(() => {
      poly([[88, 98], [132, 98], [127, 104], [118, 107], [98, 107], [92, 104]], sh(HULL, (x, y) => 0.7 - (x - 100) / 90 - (y - 100) / 14));
    }, EDGE);
    line(89, 100, 130, 100, C("#ffd060"));
    for (let x = 98; x < 124; x += 7) px(x, 103, C("#ffe9a0"));
    const masts = [[99, 24], [113, 30], [125, 20]];
    for (const [x, h] of masts) {
      const top = 98 - h * up;
      line(x, 98, x + (1 - up) * 8, top + (1 - up) * 2, WOOD[1], 2);
      const sail = h * up - 6;
      if (sail > 3) {
        part(() => {
          poly([[x - 7, top + 3], [x + 7, top + 3], [x + 9 + bob, top + 3 + sail * 0.5], [x + 7, top + 3 + sail], [x - 7, top + 3 + sail], [x - 4 + bob, top + 3 + sail * 0.5]], sh(SAIL, (i, j) => 0.66 + Math.sin((i - x + 7) / 14 * Math.PI) * 0.3 - (j - top) / 90));
        }, C("#5a4840"));
        line(x - 6, top + 3 + sail * 0.5, x + 8, top + 3 + sail * 0.5, SAIL[1]);
      } else {
        tube(x, 96, x + 9, 94, 2, 2, SAIL);
      }
      if (up > 0.8) { poly([[x, top - 1], [x + 8, top + 1], [x, top + 3]], C("#e03848")); }
    }
    line(132, 98, 140, 92, WOOD[2]);
  }
  function art(t) {
    const up = t < 12 ? 0.15 : t < 22 ? 0.15 + 0.85 * (t - 12) / 10 : t < 40 ? 1 : 1 - 0.85 * (t - 40) / 8;
    const pull = t < 12 ? 0 : t < 24 ? (t - 12) / 12 : t < 38 ? 1 : 1 - (t - 38) / 10;
    blit(man);
    blit(table);
    // 瓶
    const inGlass = (x, y) => {
      const v = main[y * N + x];
      return v ? mix(v, C("#bfeadc"), 0.28) : C("#d4f4ea");
    };
    const shape = [[76, 80], [82, 74], [136, 74], [145, 82], [147, 96], [145, 108], [137, 114], [82, 114], [76, 108], [70, 102], [60, 101], [60, 87], [70, 86]];
    part(() => { poly(shape, inGlass); }, C("#1c5058"));
    part(() => {
      for (let x = 78; x <= 143; x++) {
        const surf = 106 + Math.sin(x / 6 + t / T * TAU * 2) * 1.6;
        for (let y = Math.round(surf); y <= 112; y++) px(x, y, pick(SEA, y < surf + 1 ? 0.95 : 0.55 - (y - 106) / 20, x, y));
      }
    }, 0);
    ship(t, up);
    // ピンセット
    const tip = 98 - pull * 15, ty = 93 + pull * 2;
    line(tip, ty, 98 - pull * 2 - 8 * (1 - pull), 98 - 14 * up, C("#f4ecd0"));
    const jx = 40 - pull * 14, jy = 93 + pull * 2;
    for (const [o, col] of [[-3, C("#e8eef8")], [3, C("#9aa4bc")]]) {
      part(() => { line(jx, jy, 66 - pull * 14, jy + o * 1.4, col); line(66 - pull * 14, jy + o * 1.4, tip, ty + (o < 0 ? -1 : 1), col); }, EDGE);
    }
    // 手
    const hx = 46 - pull * 14, hy = 94 + pull * 2;
    part(() => {
      btube([18, 76], [12, 108], [hx - 6, hy + 3], 7, 5.5, SHIRT);
    }, EDGE);
    part(() => {
      ell(hx, hy + 2, 8, 7, sh(SKIN, Lball(hx - 2, hy, 10, 9)));
      tube(hx, hy - 3, hx + 11, hy - 4, 3, 2.4, SKIN);
      tube(hx + 1, hy + 6, hx + 11, hy + 6, 3, 2.4, SKIN);
    }, EDGE);
    for (let i = 0; i < 3; i++) line(hx - 2 + i * 3, hy + 1, hx - 1 + i * 3, hy + 5, SKIN[1]);
    // ガラスの反射と口金
    line(86, 78, 132, 78, glaze(WHITE, 0.8), 2);
    line(82, 84, 80, 102, glaze(WHITE, 0.7), 2);
    line(141, 86, 142, 102, glaze(WHITE, 0.6), 2);
    line(94, 111, 128, 111, glaze(WHITE, 0.4));
    line(61, 87, 61, 90, C("#d4f4ea")); line(61, 98, 61, 101, C("#d4f4ea"));
    // 台の受け
    for (const x of [84, 126]) part(() => { poly([[x - 7, 116], [x - 5, 112], [x + 5, 112], [x + 7, 116]], sh(WOOD, Llin(x - 7, 118, x + 5, 110))); }, EDGE);
    twinkle(t, 22, 136, 66, 5);
    twinkle(t, 30, 63, 33, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return person_ship_in_bottle_maker_hi;
},
function(){
const egg_separator_chick_hi = (() => {
  // 卵黄だけを残す可愛いひよこ型の白身分け器　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
      }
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function qp(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]];
  }
  function bez(a, b, c, col, w = 1) {
    let p = a;
    for (let i = 1; i <= 16; i++) {
      const q = qp(a, b, c, i / 16);
      line(p[0], p[1], q[0], q[1], col, w);
      p = q;
    }
  }
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
  // 左上からの光
  function Lball(cx, cy, rx, ry) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  function Lcyl(x0, x1) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return Math.max(0.08, Math.cos((u + 0.4) * 1.15)) + (u > 0.82 ? 0.22 : 0);
    };
  }
  function Llin(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => ((x - x0) * dx + (y - y0) * dy) / L;
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const r = r0 + (r1 - r0) * k;
        const u = (x - x0 - dx * k) / (r + 0.35), v = (y - y0 - dy * k) / (r + 0.35);
        const q = u * u + v * v;
        if (q <= 1) px(x, y, pick(ramp, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - q)), x, y));
      }
    }
  }
  function btube(a, b, c, r0, r1, ramp) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = qp(a, b, c, i / 14);
      tube(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * i / 14, ramp);
      p = q;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N * N; i++) if (buf[i]) px(i % N + dx, (i / N | 0) + dy, buf[i]);
  }
  // (ox, oy) を軸に回して重ねる
  function spin(buf, ox, oy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const u = x - ox - dx, v = y - oy - dy;
        const i = Math.round(ox + u * c + v * s), j = Math.round(oy - u * s + v * c);
        if (i >= 0 && j >= 0 && i < N && j < N && buf[j * N + i]) px(x, y, buf[j * N + i]);
      }
    }
  }
  // 下の色を透かす塗り（出力は不透明）
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  function twinkle(t, when, x, y, r = 4, col, edge) {
    const k = (t - when + T) % T;
    if (k < 12) glint(x, y, [1, 2, 3, r, r, r, r, 3, 3, 2, 1, 1][k], col, edge);
  }
  // 立ちのぼる湯気。48コマで一巡

  const YEL = R("8a4c08 b87410 dc9c14 f4bc1c ffd634 ffe95c fff59a fffcd8");
  const BEAK = R("9a3c0c c85c10 ee8418 ffac34 ffd070");
  const YOLK = R("b84c04 e07004 fc9408 ffb41c ffd040 ffec8c");
  const ALB = R("a8c4d8 c8dce8 e2eef4 f4fafc ffffff");
  const BOWL = R("20486c 2c6894 3c8cb8 5cb0d4 90d4ea c8f0fa");
  const EDGE = C("#3c1c10");
  const chick = bake(() => {
    // 尾羽の持ち手
    part(() => {
      btube([40, 76], [18, 70], [16, 52], 8, 3, YEL);
      btube([42, 84], [18, 84], [13, 70], 7, 3, YEL);
    }, EDGE);
    part(() => {
      for (let y = 55; y <= 108; y++) {
        const v = (y - 55) / 53, w = 44 * Math.sqrt(Math.max(0, 1 - v * v * 0.82));
        for (let x = Math.ceil(73 - w); x <= 73 + w; x++) {
          const u = (x - 73) / 46;
          px(x, y, pick(YEL, 0.2 + 0.72 * Math.max(0, -0.45 * u - 0.45 * v + 0.75 * Math.sqrt(Math.max(0, 1 - u * u - v * v * 0.5))), x, y, 0.5));
        }
      }
    }, EDGE);
    // 器の口と中身
    part(() => { ell(73, 55, 44, 14, sh(YEL, Llin(40, 72, 100, 40))); }, EDGE);
    ell(73, 55, 38, 10, sh(YEL.slice(0, 5), (x, y) => (y - 45) / 20 + (x - 73) / 200));
    ell(73, 58, 34, 7, sh(ALB, (x, y) => 0.55 + Math.sin(x / 5 + y) * 0.15));
    part(() => { ell(70, 49, 18, 14, sh(YOLK, Lball(66, 46, 22, 17))); }, C("#8a3c04"));
    ell(63, 43, 5, 3, YOLK[5]);
    rect(60, 42, 3, 2, WHITE); px(74, 39, WHITE);
    // 前の縁
    for (let y = 55; y <= 70; y++) for (let x = 29; x <= 117; x++) {
      const d = ((x - 73) / 44) ** 2 + ((y - 55) / 14) ** 2, e = ((x - 73) / 38) ** 2 + ((y - 55) / 10) ** 2;
      if (d <= 1 && e > 1 && y > 57) px(x, y, pick(YEL, 0.92 - (x - 29) / 190, x, y));
    }
    // くちばし口
    part(() => { poly([[101, 62], [120, 61], [132, 68], [129, 71], [114, 71], [102, 74]], sh(BEAK, Llin(104, 76, 116, 58))); }, EDGE);
    part(() => { poly([[104, 77], [117, 74], [126, 76], [116, 82], [106, 83]], sh(BEAK, Llin(108, 86, 118, 72))); }, EDGE);
    line(107, 74, 126, 72, C("#5c1c08"), 3);
    // 顔
    ell(90, 75, 5, 7, C("#2c1420"));
    rect(87, 71, 3, 3, WHITE); px(92, 78, C("#8a6a80"));
    ell(84, 86, 6, 3, C("#ff9a70"));
    line(81, 85, 83, 84, C("#ffc8a0"));
    bez([50, 78], [44, 98], [70, 96], YEL[2], 3);
    bez([54, 82], [52, 94], [68, 92], YEL[6], 2);
    bez([33, 66], [34, 90], [50, 101], YEL[7], 3);
  });
  const bowl = bake(() => {
    part(() => {
      for (let y = 130; y <= 153; y++) {
        const v = (y - 130) / 25, w = 30 * Math.sqrt(1 - v * v * 0.75);
        for (let x = Math.ceil(120 - w); x <= 120 + w; x++) px(x, y, pick(BOWL, Lcyl(88, 152)(x) * 0.75 + 0.16 - v * 0.15, x, y));
      }
    }, C("#10203c"));
    part(() => { ell(120, 130, 31, 8, sh(BOWL, Llin(96, 142, 140, 118))); }, C("#10203c"));
    ell(120, 130, 27, 6, sh(BOWL.slice(0, 4), (x, y) => (y - 124) / 14));
    for (let i = 0; i < 6; i++) { const x = 98 + i * 9; ell(x, 143 - Math.abs(i - 2.5), 2, 2, WHITE); }
  });
  function art(t) {
    const tip = (1 - Math.cos(t / T * TAU)) / 2;
    ell(70, 118, 34, 5, C("#8a6a58"));
    blit(bowl);
    ell(120, 131, 20, 4, sh(ALB, (x, y) => 0.6 + Math.sin(x / 3 - t / 24 * TAU) * 0.2));
    const ang = 0.02 + tip * 0.13;
    spin(chick, 80, 108, ang);
    // とろんと垂れる白身
    const ox = 80 + 46 * Math.cos(ang) - (-33) * Math.sin(ang), oy = 108 + 46 * Math.sin(ang) - 33 * Math.cos(ang);
    const len = 18 + tip * (128 - oy - 18);
    part(() => {
      for (let i = 0; i <= len; i++) {
        const k = i / len;
        const x = ox + Math.min(1, k * 3) * 4 + Math.sin(k * 4 + t / 6 * 1) * 0.8;
        const w = 3.2 - Math.sin(k * Math.PI) * 1.9 + (k > 0.9 ? 1.4 : 0);
        ell(x, oy + i, w, 1, ALB[2]);
        px(x - 1, oy + i, WHITE);
        if (w > 2) px(x + w - 1, oy + i, ALB[0]);
      }
    }, C("#6c8ca8"));
    const d = (t % 16) / 16;
    if (tip > 0.6) part(() => { ell(ox + 4, oy + len + d * d * (129 - oy - len), 3, 4, ALB[2]); px(ox + 3, oy + len + d * d * (129 - oy - len) - 1, WHITE); }, C("#6c8ca8"));
    if (t % 24 < 14) ring(120, 131, 6 + (t % 24), 1 + (t % 24) / 5, 1, ALB[4]);
    twinkle(t, 8, 40, 66, 5);
    twinkle(t, 30, 82, 38, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return egg_separator_chick_hi;
},
function(){
const cast_iron_tree_grate_hi = (() => {
  // 街路樹の根元を囲む装飾模様の鉄格子枠　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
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
    const a = rx + 0.35, b = ry + 0.35;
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function qp(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]];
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
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
  // 左上からの光
  function Lball(cx, cy, rx, ry) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const r = r0 + (r1 - r0) * k;
        const u = (x - x0 - dx * k) / (r + 0.35), v = (y - y0 - dy * k) / (r + 0.35);
        const q = u * u + v * v;
        if (q <= 1) px(x, y, pick(ramp, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - q)), x, y));
      }
    }
  }
  function btube(a, b, c, r0, r1, ramp) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = qp(a, b, c, i / 14);
      tube(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * i / 14, ramp);
      p = q;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N * N; i++) if (buf[i]) px(i % N + dx, (i / N | 0) + dy, buf[i]);
  }
  // (ox, oy) を軸に回して重ねる
  function mix(a, b, k) {
    const f = s => Math.round(((a >>> s) & 255) * (1 - k) + ((b >>> s) & 255) * k);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  }
  // 下の色を透かす塗り（出力は不透明）
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  function twinkle(t, when, x, y, r = 4, col, edge) {
    const k = (t - when + T) % T;
    if (k < 12) glint(x, y, [1, 2, 3, r, r, r, r, 3, 3, 2, 1, 1][k], col, edge);
  }
  // 立ちのぼる湯気。48コマで一巡
  const wave = (t, p, ph = 0) => Math.sin((t / p + ph) * TAU);

  const IRON = R("0c0e16 181c26 252a36 353c4a 4a5262 667082 8c96a8");
  const STONE = R("6a6470 8a848c aaa4a8 c6c0c0 ded8d2 f0ece2");
  const SOIL = R("241008 3c1e10 563018 704424 8c5c34");
  const BARK = R("2c160c 482614 663a1e 86542a a87440 c89458");
  const LEAF = R("123c14 1e5a1a 307a20 4a9c28 72bc30 a4da40 d4f468");
  const EDGE = C("#0e0a14");
  const CX = 82, CY = 116;
  let grate = null, holes = null;
  function build() {
    grate = bake(() => {
      part(() => {
        poly([[34, 90], [130, 90], [155, 141], [9, 141]], sh(STONE, (x, y) => 0.7 - (x - 82) / 400 + (noise(x / 1.8, y / 1.8) - 0.5) * 0.35));
        poly([[9, 141], [155, 141], [155, 150], [9, 150]], sh(STONE.slice(0, 4), (x, y) => 0.6 - (x - 82) / 300 + (noise(x / 2, y / 2) - 0.5) * 0.3));
      }, EDGE);
      line(10, 141, 154, 141, STONE[5]);
      for (const x of [34, 82, 130]) line(x, 142, x, 149, STONE[0]);
      poly([[39, 93], [125, 93], [147, 137], [17, 137]], sh(SOIL, (x, y) => 0.3 + (noise(x / 2, y / 1.5) - 0.5) * 0.7));
      // 放射状の唐草格子（平面座標で判定）
      for (let y = 93; y <= 137; y++) {
        const k = (y - 93) / 44, hw = 43 + 22 * k;
        for (let x = Math.ceil(82 - hw); x <= 82 + hw; x++) {
          const gx = (x - 82) / hw * 64, gy = (k - 0.5) * 128 * (0.86 + 0.14 * k) + 4;
          const r = Math.hypot(gx, gy), a = Math.atan2(gy, gx);
          const edge = Math.max(Math.abs(gx), Math.abs(gy));
          const petal = Math.abs(Math.sin(a * 6));
          let on = edge > 57 || (r > 16 && r < 22) || (r > 51 && r < 56);
          if (r >= 22 && r <= 51) {
            on = on || Math.abs(Math.sin(a * 6 + Math.sin((r - 22) / 29 * Math.PI) * 1.1)) < 3.2 / r * 2.2;
            on = on || Math.abs(Math.sin(a * 6 - Math.sin((r - 22) / 29 * Math.PI) * 1.1)) < 3.2 / r * 2.2;
            on = on || Math.abs(r - 37 - (petal - 0.5) * 11) < 2.2;
          }
          if (r > 56 && edge <= 57) on = Math.abs(Math.hypot(Math.abs(gx) - 57, Math.abs(gy) - 57) - 13) < 3 || Math.hypot(Math.abs(gx) - 52, Math.abs(gy) - 52) < 3.4;
          if (r < 16) continue;
          if (on) px(x, y, pick(IRON, 0.52 - (gx + gy) / 420 + (noise(x / 1.4, y / 1.4) - 0.5) * 0.2, x, y));
        }
      }
      // 鋳鉄の立ち上がりの照り
      for (let y = 136; y > 93; y--) for (let x = 14; x < 150; x++) {
        const i = y * N + x;
        if (IRON.includes(cur[i]) && !IRON.includes(cur[i - N])) cur[i] = IRON[6];
        else if (IRON.includes(cur[i]) && !IRON.includes(cur[i + N])) cur[i] = IRON[0];
      }
      for (const [x, y] of [[42, 96], [122, 96], [23, 133], [141, 133]]) { ell(x, y, 3, 2, IRON[5]); px(x - 1, y - 1, WHITE); }
    });
  }
  const trunk = bake(() => {
    ell(82, 115, 17, 7, sh(SOIL, (x, y) => 0.45 + (noise(x / 1.5, y / 1.5) - 0.5) * 0.9));
    part(() => {
      btube([82, 117], [86, 90], [81, 56], 7, 4, BARK);
      btube([83, 78], [68, 66], [56, 52], 3.4, 2, BARK);
      btube([83, 70], [98, 60], [110, 46], 3.4, 2, BARK);
      btube([81, 58], [76, 44], [80, 32], 3, 1.6, BARK);
      tube(77, 116, 71, 118, 3, 1.5, BARK); tube(87, 116, 94, 118, 3, 1.5, BARK);
    }, EDGE);
    for (let y = 68; y < 112; y += 7) line(79 + (y % 3), y, 80 + (y % 3), y + 4, BARK[1]);
    for (let y = 72; y < 112; y += 9) line(83, y, 82, y + 3, BARK[5]);
  });
  const CLUMPS = [[52, 50, 20, 15], [112, 44, 22, 16], [66, 32, 21, 16], [96, 27, 21, 15], [82, 46, 22, 17], [45, 64, 13, 9], [122, 60, 14, 10]];
  function foliage(t) {
    CLUMPS.forEach(([x, y, rx, ry], n) => {
      const sway = wave(t, 48, n * 0.13 + (y < 40 ? 0.1 : 0)) * 2.2;
      part(() => {
        ell(x + sway, y, rx - 5, ry - 4, sh(LEAF.slice(0, 4), Lball(x + sway, y, rx, ry)));
        for (let i = 0; i < 46; i++) {
          const a = hash(n, i) * TAU, d = Math.sqrt(hash(i, n + 9));
          const lx = x + Math.cos(a) * d * (rx - 2) + sway + wave(t, 16, hash(i, 5)) * 0.8;
          const ly = y + Math.sin(a) * d * (ry - 2);
          const lit = 3 - (Math.cos(a) * 0.9 + Math.sin(a) * 1.6) * d * 1.3 + hash(i, n) * 1.2;
          const c = Math.max(1, Math.min(6, Math.round(lit)));
          const s = hash(i, n + 2) > 0.5 ? 1 : -1;
          poly([[lx - 4, ly], [lx, ly - 2.4 * s - 1], [lx + 4, ly + s], [lx, ly + 2]], LEAF[c]);
          line(lx - 2, ly, lx + 2, ly + s * 0.5, LEAF[c - 1]);
        }
      }, C("#0c2a14"));
    });
  }
  function art(t) {
    if (!grate) build();
    blit(grate);
    // 木漏れ日
    const sun = C("#ffe9a0");
    for (let i = 0; i < 9; i++) {
      const x = 34 + hash(i, 61) * 96 + wave(t, 48, i / 9) * 4, y = 104 + hash(i, 62) * 30;
      const rx = 3 + hash(i, 63) * 4 + wave(t, 24, i / 7) * 1.5;
      for (let j = -3; j <= 3; j++) for (let k = -Math.ceil(rx); k <= rx; k++) {
        const X = Math.round(x + k), Y = Math.round(y + j), v = cur[Y * N + X];
        if (v && (k / rx) ** 2 + (j / (rx * 0.5)) ** 2 <= 1) cur[Y * N + X] = mix(v, sun, 0.45);
      }
    }
    blit(trunk);
    foliage(t);
    const k = t / T, lx = 122 + Math.sin(k * TAU * 2) * 7, ly = 62 + k * 66;
    part(() => { const s = Math.cos(k * TAU * 3) * 3; poly([[lx - 4, ly], [lx, ly - s], [lx + 4, ly], [lx, ly + s + 1]], LEAF[5]); }, C("#0c2a14"));
    twinkle(t, 14, 44, 110, 4);
    twinkle(t, 38, 108, 30, 5);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cast_iron_tree_grate_hi;
},
function(){
const pingo_ice_mound_hi = (() => {
  // 凍土の下に氷塊が隆起するツンドラ小山　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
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
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上からの光
  // 太さが変わる丸棒
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N * N; i++) if (buf[i]) px(i % N + dx, (i / N | 0) + dy, buf[i]);
  }
  // (ox, oy) を軸に回して重ねる
  function mix(a, b, k) {
    const f = s => Math.round(((a >>> s) & 255) * (1 - k) + ((b >>> s) & 255) * k);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  }
  // 下の色を透かす塗り（出力は不透明）
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  function twinkle(t, when, x, y, r = 4, col, edge) {
    const k = (t - when + T) % T;
    if (k < 12) glint(x, y, [1, 2, 3, r, r, r, r, 3, 3, 2, 1, 1][k], col, edge);
  }
  // 立ちのぼる湯気。48コマで一巡

  const SNOW = R("7c8cbc a4b4da c8d6ee e4eefc f8fcff ffffff");
  const MOSS = R("2a1c10 46301a 644826 846432 a48444 bca45c");
  const SOIL = R("1c0e10 30181a 462620 5e382a 784c36 946446");
  const ICE = R("0c2c68 14488c 1c6cb4 309cd4 5cc8e8 9ce8f8 dcfcff");
  const EDGE = C("#141028");
  const dome = x => {
    const u = (x - 82) / 70;
    return 124 - 86 * Math.pow(Math.max(0, 1 - u * u), 1.25) - (noise(x / 9, 3) - 0.5) * 5;
  };
  const core = x => {
    const u = (x - 84) / 52;
    return 126 - 63 * Math.pow(Math.max(0, 1 - u * u), 0.9) - (noise(x / 5, 9) - 0.5) * 6;
  };
  const CRACKS = [[[62, 112], [70, 96], [68, 86], [78, 76]], [[84, 122], [88, 104], [99, 94], [96, 80]], [[108, 118], [112, 104], [122, 100]], [[70, 96], [56, 100], [48, 112]]];
  const land = bake(() => {
    part(() => {
      for (let x = 10; x <= 154; x++) {
        const u = (x - 82) / 72, top = x >= 13 && x <= 151 ? dome(x) : 124;
        const base = 150 - u * u * u * u * 12 + (noise(x / 6, 1) - 0.5) * 4;
        for (let y = Math.round(top); y <= base; y++) {
          const strata = Math.sin(y / 2.6 + noise(x / 14, y / 10) * 4) * 0.14;
          let l = 0.56 - u * 0.24 + strata + (noise(x / 2, y / 2) - 0.5) * 0.35;
          if (y > 138) l -= 0.18;
          px(x, y, pick(SOIL, l, x, y));
        }
      }
    }, EDGE);
    for (let i = 0; i < 34; i++) {
      const x = 16 + hash(i, 1) * 132, y = 126 + hash(i, 2) * 20;
      ell(x, y, 2 + hash(i, 3) * 2, 1.5, SOIL[1]);
      line(x - 1, y - 1, x + 1, y - 1, SOIL[5]);
    }
    part(() => {
      for (let x = 32; x <= 136; x++) for (let y = Math.round(core(x)); y <= 126; y++) {
        const facet = hash(Math.floor((x + y * 0.6) / 11), Math.floor((y - x * 0.35) / 12));
        let l = 0.72 - (y - 62) / 110 - (x - 84) / 260 + (facet - 0.5) * 0.34;
        if (y - core(x) < 3) l += 0.3;
        px(x, y, pick(ICE, l, x, y));
      }
    }, C("#0a1c48"));
    for (const c of CRACKS) for (let i = 1; i < c.length; i++) line(c[i - 1][0], c[i - 1][1], c[i][0], c[i][1], ICE[5]);
    for (let i = 0; i < 22; i++) { const x = 46 + hash(i, 11) * 76, y = 82 + hash(i, 12) * 40; if (y > core(x) + 4) ring(x, y, 1.5, 1.5, 1, ICE[4]); }
    // 苔と雪の表層
    part(() => {
      for (let x = 13; x <= 151; x++) {
        const top = dome(x), th = 9 + noise(x / 4, 7) * 7;
        for (let y = Math.round(top) - 1; y <= top + th; y++) {
          px(x, y, pick(MOSS, 0.62 - (x - 82) / 220 - (y - top) / 30 + (noise(x / 1.5, y / 1.5) - 0.5) * 0.7, x, y));
        }
      }
    }, EDGE);
    part(() => {
      for (let x = 20; x <= 144; x++) {
        const u = (x - 82) / 62;
        const th = (1 - u * u) * 13 + (noise(x / 5, 13) - 0.45) * 10;
        const top = dome(x) - 1;
        for (let y = Math.round(top); y < top + th; y++) px(x, y, pick(SNOW, 0.95 - (x - 56) / 150 - (y - top) / (th + 1) * 0.3 + (x > 108 ? -0.1 : 0), x, y));
      }
    }, C("#3c4878"));
    for (let i = 0; i < 26; i++) {
      const x = 18 + hash(i, 21) * 128, y = dome(x) + 8 + hash(i, 22) * 6;
      line(x, y, x + (hash(i, 23) - 0.5) * 5, y - 5, MOSS[4 + (i % 2)]);
    }
  });
  function art(t) {
    blit(land);
    const pulse = (1 - Math.cos(t / T * TAU)) / 2;
    const sweep = 30 + (t / T) * 150;
    for (let y = 60; y <= 126; y++) for (let x = 32; x <= 136; x++) {
      const v = main[y * N + x];
      const n = ICE.indexOf(v);
      if (n < 0) continue;
      const d = Math.abs(x + (y - 90) * 0.7 - sweep);
      const glow = Math.max(0, 1 - Math.hypot((x - 84) / 40, (y - 104) / 30)) * pulse * 0.45;
      main[y * N + x] = mix(v, C("#d8fcff"), Math.min(0.8, glow + (d < 6 ? 0.34 : 0)));
    }
    for (const c of CRACKS) {
      const s = (t / T * (c.length - 1) + c.length * 0.3) % (c.length - 1), i = Math.floor(s), f = s - i;
      const x = c[i][0] + (c[i + 1][0] - c[i][0]) * f, y = c[i][1] + (c[i + 1][1] - c[i][1]) * f;
      glint(x, y, 3, ICE[5], 0);
    }
    for (let i = 0; i < 16; i++) {
      const k = (t / T + hash(i, 31)) % 1;
      const x = 46 + hash(i, 32) * 72 + Math.sin((k + i / 5) * TAU) * 4 + k * 8;
      const y = 14 + k * (dome(x) - 16);
      if (i % 3 === 0) { rect(x - 1, y, 3, 1, SNOW[1]); rect(x, y - 1, 1, 3, SNOW[1]); px(x, y, WHITE); }
      else rect(x, y, 2, 2, SNOW[1]);
    }
    twinkle(t, 6, 62, 56, 5);
    twinkle(t, 20, 104, 92, 6, C("#9ce8f8"));
    twinkle(t, 34, 92, 42, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pingo_ice_mound_hi;
},
function(){
const bg_stained_glass_cloister_hi = (() => {
  // 色光が石床に落ちる修道院のアーチ回廊　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
      }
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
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
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
  // 左上からの光
  function Lcyl(x0, x1) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return Math.max(0.08, Math.cos((u + 0.4) * 1.15)) + (u > 0.82 ? 0.22 : 0);
    };
  }
  function Llin(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => ((x - x0) * dx + (y - y0) * dy) / L;
  }
  // 太さが変わる丸棒
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N * N; i++) if (buf[i]) px(i % N + dx, (i / N | 0) + dy, buf[i]);
  }
  // (ox, oy) を軸に回して重ねる
  function mix(a, b, k) {
    const f = s => Math.round(((a >>> s) & 255) * (1 - k) + ((b >>> s) & 255) * k);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  }
  // 下の色を透かす塗り（出力は不透明）
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  function twinkle(t, when, x, y, r = 4, col, edge) {
    const k = (t - when + T) % T;
    if (k < 12) glint(x, y, [1, 2, 3, r, r, r, r, 3, 3, 2, 1, 1][k], col, edge);
  }
  // 立ちのぼる湯気。48コマで一巡
  const wave = (t, p, ph = 0) => Math.sin((t / p + ph) * TAU);

  const STONE = R("241c34 382e48 4e425c 665a70 807486 9c909c bcb0b4 dcd0c8 f4ead8");
  const GLASS = [R("5c0c28 941434 d02c3c f45c50 ffa088"), R("0c1c6c 1c38b0 3064e4 5c9cfc b0d4ff"), R("7c4c04 b87c08 ecb41c ffdc4c fff4ac"), R("084c3c 107c54 24b06c 60dc88 bcfcc0")];
  const EDGE = C("#140c20");
  const BAYS = [[39, 21], [82, 25], [125, 21]];
  const inArch = (x, y, cx, hw, spring, base) => {
    if (Math.abs(x - cx) > hw || y > base) return false;
    if (y >= spring) return true;
    const R0 = hw * 1.5;
    return Math.hypot(x - (cx - hw + R0), y - spring) <= R0 && Math.hypot(x - (cx + hw - R0), y - spring) <= R0;
  };
  let wall = null, lights = null;
  function block(x, y, w, h) {
    const row = Math.floor(y / h), off = (row % 2) * w / 2, col = Math.floor((x + off) / w);
    const joint = y % h === 0 || Math.floor(x + off) % w === 0;
    const bevel = y % h === 1 ? 0.1 : 0;
    return joint ? -0.2 : (hash(col, row) - 0.5) * 0.18 + (noise(x / 2, y / 2) - 0.5) * 0.12 + bevel;
  }
  function build() {
    wall = bake(() => {
      part(() => {
        for (let y = 12; y <= 150; y++) for (let x = 12; x <= 152; x++) {
          if (y > 116) {
            // 遠近のある石畳
            const d = (y - 112) / 8, row = Math.floor(Math.sqrt(d) * 5.2);
            const u = (x - 82) / (y - 70) * 6.5 + (row % 2) * 0.5;
            const nrow = Math.floor(Math.sqrt((y - 111) / 8) * 5.2);
            const joint = row !== nrow || Math.abs(u - Math.round(u)) < 2.6 / (y - 70);
            px(x, y, pick(STONE, (joint ? 0.22 : 0.56) + (hash(Math.floor(u), row) - 0.5) * 0.16 + (noise(x / 2, y) - 0.5) * 0.14 - (y > 146 ? 0.14 : 0), x, y));
          } else {
            px(x, y, pick(STONE, 0.62 + block(x, y, 16, 8) - (x - 40) / 520 - (y > 108 ? 0.1 : 0), x, y));
          }
        }
      }, EDGE);
      for (const [cx, hw] of BAYS) {
        const spring = 52;
        for (let y = 14; y <= 116; y++) for (let x = cx - hw; x <= cx + hw; x++) {
          if (!inArch(x, y, cx, hw, spring, 116)) continue;
          const inner = inArch(x, y, cx, hw - 4, spring, 116);
          if (!inner) {
            const seg = Math.floor((Math.atan2(y - 60, x - cx) + 4) * 6);
            const next = Math.floor((Math.atan2(y - 60, x + 1 - cx) + 4) * 6);
            px(x, y, seg !== next ? STONE[3] : STONE[x < cx ? 7 : 5]);
          } else if (!inArch(x, y, cx, hw - 7, spring, 116)) px(x, y, STONE[x < cx ? 1 : 3]);
          else px(x, y, pick(STONE, 0.14 + (y - 20) / 420 + block(x, y, 12, 8) * 0.4, x, y));
        }
      }
      line(13, 116, 151, 116, STONE[1], 2);
      line(13, 13, 151, 13, STONE[8]);
      rect(13, 14, 139, 3, STONE[6]); line(13, 17, 151, 17, STONE[2]);
      for (const x of [18, 60, 104, 146]) {
        part(() => {
          rect(x - 4, 56, 9, 58, sh(STONE, (i, j) => Lcyl(x - 5, x + 6)(i) * 0.75 + 0.18));
          poly([[x - 7, 49], [x + 7, 49], [x + 7, 52], [x + 4, 57], [x - 4, 57], [x - 7, 52]], sh(STONE, Llin(x - 7, 60, x + 4, 46)));
          poly([[x - 4, 113], [x + 4, 113], [x + 6, 118], [x + 6, 122], [x - 6, 122], [x - 6, 118]], sh(STONE, Llin(x - 6, 126, x + 3, 110)));
        }, EDGE);
        line(x - 6, 50, x + 6, 50, STONE[8]);
        ell(x, 30, 4, 4, STONE[3]); ring(x, 30, 4, 4, 1, STONE[7]); px(x, 30, STONE[8]);
      }
    });
  }
  function windowPane(t, cx, hw, n) {
    const x0 = cx - hw, spring = 52, base = 92;
    for (let y = 22; y <= base; y++) for (let x = x0; x <= cx + hw; x++) {
      if (!inArch(x, y, cx, hw, spring, base)) continue;
      if (!inArch(x, y, cx, hw - 2, spring, base - 2)) { px(x, y, EDGE); continue; }
      const dx = x - cx, dy = y - 48;
      const rose = Math.hypot(dx, dy) < 8;
      let cell, lead;
      if (rose) {
        const a = (Math.atan2(dy, dx) / TAU + 1) * 6;
        cell = Math.floor(a) % 2 ? 2 : 0;
        lead = (a % 1) * Math.hypot(dx, dy) < 1 || Math.hypot(dx, dy) > 6.6;
        if (Math.hypot(dx, dy) < 3) { cell = 2; lead = Math.hypot(dx, dy) > 2; }
      } else {
        const gx = dx + hw + Math.abs((y % 14) - 7) * 0.4, gy = y - Math.abs(dx) * 0.6;
        const i = Math.floor(gx / 7), j = Math.floor(gy / 11);
        cell = (i + j * 3 + n * 2 + (i + 2 * j) % 3) % 4;
        lead = gx % 7 < 1 || Math.abs(dx) < 1 || Math.floor((gy - 1) / 11) !== j;
      }
      if (lead) px(x, y, EDGE);
      else {
        const shine = 0.55 + wave(t, 48, (x + y) / 90 + n * 0.3) * 0.18 - (x - x0 + y - 30) / 260 + (noise(x / 3, y / 3) - 0.5) * 0.35;
        px(x, y, pick(GLASS[cell], shine, x, y));
      }
    }
  }
  function art(t) {
    if (!wall) build();
    blit(wall);
    BAYS.forEach(([cx, hw], n) => windowPane(t, cx, hw - 10, n));
    for (const [cx, hw] of BAYS) { rect(cx - hw + 8, 93, (hw - 8) * 2 + 1, 3, STONE[6]); line(cx - hw + 8, 96, cx + hw - 8, 96, STONE[0]); }
    // 石床へ落ちる色光
    const beams = [[26, 47, 30, 0, 0], [52, 66, 40, 1, 0.3], [74, 90, 62, 2, 0.6], [112, 130, 92, 3, 0.15], [132, 142, 118, 0, 0.75]];
    for (const [a, b, dest, col, ph] of beams) {
      const sway = wave(t, 48, ph) * 4, breathe = 0.5 + wave(t, 24, ph) * 0.5;
      for (let y = 96; y <= 148; y++) {
        const k = (y - 96) / 52;
        const l = a + (dest - a) * k + sway * k, w = (b - a) * (1 + k * 0.5);
        for (let x = Math.round(l); x <= l + w; x++) {
          if (x < 14 || x > 150) continue;
          const i = y * N + x, v = main[i];
          if (!v || v === EDGE) continue;
          const soft = Math.min(1, Math.min(x - l, l + w - x) / 4);
          const floor = y > 120;
          const strength = floor ? 0.3 + breathe * 0.28 : 0.1 + breathe * 0.1;
          main[i] = mix(v, GLASS[col][floor ? 3 : 4], strength * (0.45 + soft * 0.55));
        }
      }
    }
    for (let i = 0; i < 12; i++) {
      const k = (t / T + hash(i, 81)) % 1;
      const x = 28 + hash(i, 82) * 100 + Math.sin(k * TAU + i) * 3, y = 130 - k * 60;
      px(x, y, WHITE); if (i % 3 === 0) px(x + 1, y, C("#ffe9a0"));
    }
    twinkle(t, 8, 82, 48, 5);
    twinkle(t, 24, 37, 66, 4);
    twinkle(t, 38, 127, 58, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_stained_glass_cloister_hi;
}
]);
