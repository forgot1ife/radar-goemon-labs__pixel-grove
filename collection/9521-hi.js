window.pixelBatch("9521-hi",[
function(){
const fx_level_up_pillar_hi = (() => {
  // 昇格の光柱　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let G = main, cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 色の並び（暗い順）
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const INK = rgb("#2a1730"), WHITE = rgb("#ffffff");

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
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, t, x, y) {
    const i = Math.floor(t * r.length + (bayer(x, y) - 0.5) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  function put(x, y, c) {
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) put(x, y, v);
  }
  function area(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    const flat = typeof fn !== "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = flat ? fn : fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w <= 0 || h <= 0) return;
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const a = rx + 0.35, b = ry + 0.35, flat = typeof c !== "function";
    area(cx - a, cy - b, cx + a, cy + b, (x, y) => {
      const u = (x - cx) / a, v = (y - cy) / b;
      return u * u + v * v > 1 ? 0 : flat ? c : c(x, y);
    });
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
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 1) px(x, y, c);
      else if (W === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (W - 1) / 2, (W - 1) / 2, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 局所座標 u,v で回転した形を塗る
  function rot(cx, cy, a, u0, u1, v0, v1, fn) {
    const c = Math.cos(a), s = Math.sin(a), xs = [], ys = [];
    for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) { xs.push(cx + u * c - v * s); ys.push(cy + u * s + v * c); }
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = dy * c - dx * s;
      return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : fn(u, v, x, y);
    });
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : t || 1, col = edge || INK;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = G;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { G[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { G[i] = col; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない絵は一度だけ描いて使い回す
  function layer(draw) {
    const buf = new Uint32Array(N * N), pg = G, pc = cur;
    G = cur = buf; draw(); G = pg; cur = pc;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col) };
  }
  function stamp(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0);
    for (let k = 0; k < s.i.length; k++) G[s.i[k] + d] = s.c[k];
  }
  // すでに描いた画素を暗くする／明るくする
  function darken(x, y, w, h) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const k = j * N + i, c = G[k];
      if (c) G[k] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
  }
  function lighten(k) {
    const c = G[k];
    if (c) G[k] = (0xff000000 | (((c >>> 1) & 0x007f7f7f) + 0x007f7f7f)) >>> 0;
  }
  // 斜めに走る照り返し
  function shine(x0, y0, w, h, pos, band) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const d = x - x0 + (y - y0) * 0.6 - pos;
      if (d >= 0 && d < (band || 4)) lighten(y * N + x);
    }
  }
  // 明暗の塗り方
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y);
    };
  }
  function cyl(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0.05, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.65) * 1.15)), x, y);
  }
  function vg(y0, y1, r) { return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1), x, y); }
  // 瓦：段の重なり、丸い下端、一枚ごとの色むら
  function tiles(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1), col = Math.floor(sx / w);
      const u = (sx - col * w) / (w - 1) * 2 - 1, v = (y - row * h) / (h - 1);
      let t = base + (hash(col, row) - 0.5) * 0.24 + 0.14 - v * 0.2 - u * 0.07;
      if (v > 1 - u * u * 0.4 - 0.05) t -= 0.36;
      else if (sx - col * w === 0) t -= 0.24;
      else if (v > 0.45 && u < 0 && u > -0.6) t += 0.14;
      return pick(r, t, x, y);
    };
  }
  // 石積み：目地、面取りの光と影、ざらつき
  function stones(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1) + Math.floor(hash(row, 5) * 3), col = Math.floor(sx / w);
      const lx = sx - col * w, ly = y - row * h;
      if (lx === 0 || ly === 0) return pick(r, base - 0.45, x, y);
      let t = base + (hash(col, row) - 0.5) * 0.34 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.24;
      if (ly === 1 || lx === 1) t += 0.2;
      if (ly === h - 1 || lx === w - 1) t -= 0.18;
      return pick(r, t, x, y);
    };
  }
  // 板張り：継ぎ目と木目。vert が真なら縦板
  function planks(r, w, vert, base) {
    return (x, y) => {
      const a = vert ? x : y, b = vert ? y : x, n = Math.floor(a / w), l = a - n * w;
      if (l === 0) return pick(r, base - 0.42, x, y);
      let t = base + (hash(n, 9) - 0.5) * 0.18 + (noise(a * 0.9, b * 0.12 + n * 7) - 0.5) * 0.36;
      if (l === 1) t += 0.18;
      if (l === w - 1) t -= 0.12;
      if (noise(a * 0.45 + 31, b * 0.3) > 0.8) t -= 0.16;
      return pick(r, t, x, y);
    };
  }
  // 十字のきらめき
  function spark(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, WHITE);
      if (r > 4) { rect(x - 1, y - 1, 3, 3, WHITE); line(x - 2, y, x + 2, y, WHITE); line(x, y - 2, x, y + 2, WHITE); }
    }, e);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 周期 48 コマの波。k は 1 周のうちの往復回数
  function wave(f, k, ph) { return Math.sin(f / 48 * TAU * k + (ph || 0)); }
  function mod(a, b) { return ((a % b) + b) % b; }

  const BEAM = R("a9480a d9700c f59a14 ffc22c ffdf55 fff08f fffbd2 ffffff");
  const EDGE = rgb("#7a3406");
  const CX = 82, GY = 128;

  function ring(f, front) {
    const rx = 66, ry = 21;
    area(CX - rx - 1, front ? GY : GY - ry - 1, CX + rx + 1, front ? GY + ry + 1 : GY - 1, (x, y) => {
      const u = (x - CX) / rx, v = (y - GY) / ry, d = Math.sqrt(u * u + v * v);
      if (d > 1) return 0;
      const a = Math.atan2(v, u), spin = a + f / 48 * TAU / 8;
      if (d > 0.93) return pick(BEAM, 0.34 + 0.2 * Math.cos(a + 2.3), x, y);
      if (d > 0.86) return pick(BEAM, 0.78 + 0.18 * Math.sin(spin * 8), x, y);
      if (d > 0.66) {
        const seg = mod(spin * 16 / TAU, 1), n = mod(Math.floor(spin * 16 / TAU), 16);
        const q = (d - 0.66) / 0.2;
        const rune = seg > 0.24 && seg < 0.76 && q > 0.18 && q < 0.84 &&
          (seg < 0.38 || (n % 3 === 0 ? q < 0.34 : n % 3 === 1 ? q > 0.66 : Math.abs(q - 0.5) < 0.14));
        return pick(BEAM, rune ? 0.96 : 0.22 + 0.1 * u * -1, x, y);
      }
      if (d > 0.6) return BEAM[6];
      return pick(BEAM, 1.02 - d * 0.55 + 0.08 * Math.sin(d * 26 - f / 48 * TAU * 4), x, y);
    });
  }
  const STARS = [];
  for (let i = 0; i < 22; i++) {
    STARS.push([CX + (i % 2 ? 1 : -1) * (10 + hash(i, 1) * 50), mod(i * 41, 112), 2 + (hash(i, 2) * 4 | 0), 1 + (i % 3 === 0)]);
  }

  function scene(f) {
    part(() => { ring(f, false); ring(f, true); }, EDGE, 2);
    // 光柱本体
    part(() => {
      area(CX - 48, 12, CX + 48, GY + 8, (x, y) => {
        const low = Math.pow(Math.max(0, (y - 92) / 44), 2);
        const hw = 27 + low * 14 + 2.4 * Math.sin(y * TAU / 36 + f / 48 * TAU * 4) + Math.max(0, (44 - y) / 8);
        const dx = x - CX, d = Math.abs(dx) / hw;
        if (d > 1) return 0;
        if (y > GY + 8 * Math.sqrt(Math.max(0, 1 - d * d))) return 0;
        const fade = (y - 10) / 36;
        if (fade < 1 && bayer(x, y) > fade + (1 - d) * 0.35) return 0;
        if (y > 40 && Math.abs(dx) > hw - 1.2) return EDGE;
        const col = Math.floor((dx + 60) / 3);
        const s = Math.sin(y * TAU / 48 + f / 48 * TAU * (3 + (col % 3)) + hash(col, 3) * TAU);
        let t = 1.12 - d * d * 0.82 + (s > 0.45 ? 0.14 : s < -0.6 ? -0.14 : 0);
        if (d < 0.26) t = 1;
        return pick(BEAM, t, x, y);
      });
    }, 0);
    // 上昇する光の筋
    for (let i = 0; i < 10; i++) {
      const x = CX + (i % 2 ? 1 : -1) * (33 + (i >> 1) * 6.5);
      const y = 122 - mod(f * 2 + i * 29, 96);
      const len = 10 + (i % 3) * 5;
      part(() => {
        rect(x, y, 2, len, vg(y, y + len, [BEAM[6], BEAM[5], BEAM[4], BEAM[3], BEAM[2]]));
      }, EDGE);
    }
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i];
      const t = mod(s[1] + f * 112 / 48 * s[3], 112);
      const y = 132 - t;
      const r = s[2] * Math.min(1, t / 14, (112 - t) / 22);
      spark(s[0] + 3 * wave(f, 2, i), y, r, BEAM[5], EDGE);
    }
    // 輪の手前で弾ける小さな光
    for (let i = 0; i < 6; i++) {
      const t = mod(f + i * 8, 24);
      spark(CX + Math.cos(i * 1.047 + 0.3) * 58, GY + Math.sin(i * 1.047 + 0.3) * 17, 6 * pulse(t, 0, 6, 10, 18), BEAM[6], EDGE);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    G = cur = main;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_level_up_pillar_hi;
},
function(){
const fx_confetti_party_hi = (() => {
  // お祝い紙吹雪　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let G = main, cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 色の並び（暗い順）
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const INK = rgb("#2a1730"), WHITE = rgb("#ffffff");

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
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, t, x, y) {
    const i = Math.floor(t * r.length + (bayer(x, y) - 0.5) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  function put(x, y, c) {
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) put(x, y, v);
  }
  function area(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    const flat = typeof fn !== "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = flat ? fn : fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w <= 0 || h <= 0) return;
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const a = rx + 0.35, b = ry + 0.35, flat = typeof c !== "function";
    area(cx - a, cy - b, cx + a, cy + b, (x, y) => {
      const u = (x - cx) / a, v = (y - cy) / b;
      return u * u + v * v > 1 ? 0 : flat ? c : c(x, y);
    });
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
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 1) px(x, y, c);
      else if (W === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (W - 1) / 2, (W - 1) / 2, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 局所座標 u,v で回転した形を塗る
  function rot(cx, cy, a, u0, u1, v0, v1, fn) {
    const c = Math.cos(a), s = Math.sin(a), xs = [], ys = [];
    for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) { xs.push(cx + u * c - v * s); ys.push(cy + u * s + v * c); }
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = dy * c - dx * s;
      return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : fn(u, v, x, y);
    });
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : t || 1, col = edge || INK;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = G;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { G[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { G[i] = col; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない絵は一度だけ描いて使い回す
  function layer(draw) {
    const buf = new Uint32Array(N * N), pg = G, pc = cur;
    G = cur = buf; draw(); G = pg; cur = pc;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col) };
  }
  function stamp(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0);
    for (let k = 0; k < s.i.length; k++) G[s.i[k] + d] = s.c[k];
  }
  // すでに描いた画素を暗くする／明るくする
  function darken(x, y, w, h) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const k = j * N + i, c = G[k];
      if (c) G[k] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
  }
  function lighten(k) {
    const c = G[k];
    if (c) G[k] = (0xff000000 | (((c >>> 1) & 0x007f7f7f) + 0x007f7f7f)) >>> 0;
  }
  // 斜めに走る照り返し
  function shine(x0, y0, w, h, pos, band) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const d = x - x0 + (y - y0) * 0.6 - pos;
      if (d >= 0 && d < (band || 4)) lighten(y * N + x);
    }
  }
  // 明暗の塗り方
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y);
    };
  }
  function cyl(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0.05, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.65) * 1.15)), x, y);
  }
  function vg(y0, y1, r) { return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1), x, y); }
  // 瓦：段の重なり、丸い下端、一枚ごとの色むら
  function tiles(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1), col = Math.floor(sx / w);
      const u = (sx - col * w) / (w - 1) * 2 - 1, v = (y - row * h) / (h - 1);
      let t = base + (hash(col, row) - 0.5) * 0.24 + 0.14 - v * 0.2 - u * 0.07;
      if (v > 1 - u * u * 0.4 - 0.05) t -= 0.36;
      else if (sx - col * w === 0) t -= 0.24;
      else if (v > 0.45 && u < 0 && u > -0.6) t += 0.14;
      return pick(r, t, x, y);
    };
  }
  // 石積み：目地、面取りの光と影、ざらつき
  function stones(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1) + Math.floor(hash(row, 5) * 3), col = Math.floor(sx / w);
      const lx = sx - col * w, ly = y - row * h;
      if (lx === 0 || ly === 0) return pick(r, base - 0.45, x, y);
      let t = base + (hash(col, row) - 0.5) * 0.34 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.24;
      if (ly === 1 || lx === 1) t += 0.2;
      if (ly === h - 1 || lx === w - 1) t -= 0.18;
      return pick(r, t, x, y);
    };
  }
  // 板張り：継ぎ目と木目。vert が真なら縦板
  function planks(r, w, vert, base) {
    return (x, y) => {
      const a = vert ? x : y, b = vert ? y : x, n = Math.floor(a / w), l = a - n * w;
      if (l === 0) return pick(r, base - 0.42, x, y);
      let t = base + (hash(n, 9) - 0.5) * 0.18 + (noise(a * 0.9, b * 0.12 + n * 7) - 0.5) * 0.36;
      if (l === 1) t += 0.18;
      if (l === w - 1) t -= 0.12;
      if (noise(a * 0.45 + 31, b * 0.3) > 0.8) t -= 0.16;
      return pick(r, t, x, y);
    };
  }
  // 十字のきらめき
  function spark(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, WHITE);
      if (r > 4) { rect(x - 1, y - 1, 3, 3, WHITE); line(x - 2, y, x + 2, y, WHITE); line(x, y - 2, x, y + 2, WHITE); }
    }, e);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 周期 48 コマの波。k は 1 周のうちの往復回数
  function wave(f, k, ph) { return Math.sin(f / 48 * TAU * k + (ph || 0)); }
  function mod(a, b) { return ((a % b) + b) % b; }

  const HUES = [
    R("7d0f2c b81f38 e8383f ff6a5c ffb4a0"),
    R("14296e 1f4bb0 2f7ae6 55adff b4e2ff"),
    R("9a5a08 d18c0c f8bd1c ffe04c fff5ae"),
    R("0d5238 178048 2eb455 6fde6e c4f7a8"),
    R("8a1a5e c22f80 f256a2 ff8cc4 ffd0e6")
  ];
  const H = 132, TOP = 16;
  const BITS = [];
  for (let i = 0; i < 30; i++) {
    const col = i % 6, row = Math.floor(i / 6);
    BITS.push({
      x: 22 + col * 23.6 + (row & 1) * 8 + (hash(i, 1) - 0.5) * 8,
      y: mod(row * H / 5 + col * 11 + hash(i, 2) * 10, H),
      hue: HUES[(i * 3 + row) % 5],
      w: 4 + hash(i, 3) * 2.2,
      h: 2.6 + hash(i, 4) * 1.8,
      spin: (i % 2 ? 1 : -1) * (1 + (i % 3 === 0)),
      flip: 2 + (i % 3),
      ph: hash(i, 5) * TAU,
      kind: i % 7
    });
  }
  function bit(b, f) {
    const t = mod(b.y + f * H / 48, H), y = TOP + t;
    const x = b.x + 4.5 * wave(f, 1, b.ph);
    const k = Math.min(1, (t + 4) / 14, (H - t + 4) / 14);
    const a = b.ph + f / 48 * TAU * b.spin;
    const fl = Math.cos(f / 48 * TAU * b.flip + b.ph);
    const hw = b.w * k, hh = Math.max(1, b.h * Math.abs(fl) * k + 0.6);
    const r = b.hue;
    part(() => {
      if (b.kind === 3) {
        // 丸い紙片
        oval(x, y, hw * 0.85, Math.max(1.2, hw * 0.85 * Math.abs(fl)), ball(x, y, hw + 1, hw + 1, fl > 0 ? r : r.slice(0, 4)));
        return;
      }
      rot(x, y, a, -hw, hw, -hh, hh, (u, v, X, Y) => {
        if (b.kind === 5 && Math.abs(v) > hh * (1 - Math.abs(u) / (hw + 0.1)) + 0.6) return 0;
        const bend = u / hw * 0.22 - v / (hh + 1) * 0.18;
        let s = fl > 0 ? 0.62 - bend : 0.3 - bend * 0.6;
        if (fl > 0.55 && Math.abs(u + v * 1.2 + hw * 0.3) < 1.1) s = 0.98;
        return pick(r, s, X, Y);
      });
    });
  }
  function ribbon(x0, y0, hue, ph, f) {
    const t = mod(y0 + f * H / 48, H), y = TOP + t;
    const len = 30 * Math.min(1, (t + 6) / 24, (H - t) / 24);
    part(() => {
      for (let i = 0; i <= len; i += 0.6) {
        const tw = Math.sin(i * 0.36 + f / 48 * TAU * 3 + ph);
        const x = x0 + tw * 6.5;
        const yy = y - len / 2 + i;
        const w = 1.4 + 1.8 * Math.abs(Math.cos(i * 0.36 + f / 48 * TAU * 3 + ph));
        const c = Math.cos(i * 0.36 + f / 48 * TAU * 3 + ph);
        rect(x - w, yy, w * 2 + 1, 1, c > 0 ? hue[c > 0.75 ? 4 : 3] : hue[c < -0.7 ? 1 : 2]);
      }
    });
  }
  function star5(x, y, r, a, hue) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a + i * Math.PI / 5, d = i & 1 ? r * 0.46 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    part(() => {
      poly(p, ball(x, y, r + 2, r + 2, hue));
      px(x - 2, y - 2, WHITE); px(x - 3, y - 2, WHITE); px(x - 2, y - 3, WHITE);
    });
  }
  const STARS = [[34, 36, 11, 2], [126, 30, 9, 4], [82, 76, 13, 2], [38, 118, 9, 1], [130, 112, 11, 2]];

  function scene(f) {
    for (let i = 0; i < 15; i++) bit(BITS[i], f);
    ribbon(26, 70, HUES[4], 0, f);
    ribbon(136, 14, HUES[1], 2.1, f);
    ribbon(62, 4, HUES[3], 4, f);
    ribbon(108, 92, HUES[0], 1.2, f);
    for (let i = 15; i < 30; i++) bit(BITS[i], f);
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i];
      const k = 0.78 + 0.22 * wave(f, 2, i * 1.3);
      star5(s[0], s[1] + 3 * wave(f, 1, i * 2), s[2] * k, -Math.PI / 2 + 0.34 * wave(f, 1, i), HUES[s[3]]);
    }
    for (let i = 0; i < 12; i++) {
      const t = mod(f + i * 13, 24);
      spark(18 + hash(i, 8) * 128, 18 + hash(i, 9) * 126, 5 * pulse(t, 0, 5, 7, 12), HUES[2][3], HUES[2][0]);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    G = cur = main;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_confetti_party_hi;
},
function(){
const fx_dark_aura_hi = (() => {
  // 闇の揺らめき　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let G = main, cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 色の並び（暗い順）
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const INK = rgb("#2a1730"), WHITE = rgb("#ffffff");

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
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, t, x, y) {
    const i = Math.floor(t * r.length + (bayer(x, y) - 0.5) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  function put(x, y, c) {
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) put(x, y, v);
  }
  function area(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    const flat = typeof fn !== "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = flat ? fn : fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w <= 0 || h <= 0) return;
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const a = rx + 0.35, b = ry + 0.35, flat = typeof c !== "function";
    area(cx - a, cy - b, cx + a, cy + b, (x, y) => {
      const u = (x - cx) / a, v = (y - cy) / b;
      return u * u + v * v > 1 ? 0 : flat ? c : c(x, y);
    });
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
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 1) px(x, y, c);
      else if (W === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (W - 1) / 2, (W - 1) / 2, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 局所座標 u,v で回転した形を塗る
  function rot(cx, cy, a, u0, u1, v0, v1, fn) {
    const c = Math.cos(a), s = Math.sin(a), xs = [], ys = [];
    for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) { xs.push(cx + u * c - v * s); ys.push(cy + u * s + v * c); }
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = dy * c - dx * s;
      return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : fn(u, v, x, y);
    });
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : t || 1, col = edge || INK;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = G;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { G[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { G[i] = col; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない絵は一度だけ描いて使い回す
  function layer(draw) {
    const buf = new Uint32Array(N * N), pg = G, pc = cur;
    G = cur = buf; draw(); G = pg; cur = pc;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col) };
  }
  function stamp(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0);
    for (let k = 0; k < s.i.length; k++) G[s.i[k] + d] = s.c[k];
  }
  // すでに描いた画素を暗くする／明るくする
  function darken(x, y, w, h) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const k = j * N + i, c = G[k];
      if (c) G[k] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
  }
  function lighten(k) {
    const c = G[k];
    if (c) G[k] = (0xff000000 | (((c >>> 1) & 0x007f7f7f) + 0x007f7f7f)) >>> 0;
  }
  // 斜めに走る照り返し
  function shine(x0, y0, w, h, pos, band) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const d = x - x0 + (y - y0) * 0.6 - pos;
      if (d >= 0 && d < (band || 4)) lighten(y * N + x);
    }
  }
  // 明暗の塗り方
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y);
    };
  }
  function cyl(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0.05, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.65) * 1.15)), x, y);
  }
  function vg(y0, y1, r) { return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1), x, y); }
  // 瓦：段の重なり、丸い下端、一枚ごとの色むら
  function tiles(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1), col = Math.floor(sx / w);
      const u = (sx - col * w) / (w - 1) * 2 - 1, v = (y - row * h) / (h - 1);
      let t = base + (hash(col, row) - 0.5) * 0.24 + 0.14 - v * 0.2 - u * 0.07;
      if (v > 1 - u * u * 0.4 - 0.05) t -= 0.36;
      else if (sx - col * w === 0) t -= 0.24;
      else if (v > 0.45 && u < 0 && u > -0.6) t += 0.14;
      return pick(r, t, x, y);
    };
  }
  // 石積み：目地、面取りの光と影、ざらつき
  function stones(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1) + Math.floor(hash(row, 5) * 3), col = Math.floor(sx / w);
      const lx = sx - col * w, ly = y - row * h;
      if (lx === 0 || ly === 0) return pick(r, base - 0.45, x, y);
      let t = base + (hash(col, row) - 0.5) * 0.34 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.24;
      if (ly === 1 || lx === 1) t += 0.2;
      if (ly === h - 1 || lx === w - 1) t -= 0.18;
      return pick(r, t, x, y);
    };
  }
  // 板張り：継ぎ目と木目。vert が真なら縦板
  function planks(r, w, vert, base) {
    return (x, y) => {
      const a = vert ? x : y, b = vert ? y : x, n = Math.floor(a / w), l = a - n * w;
      if (l === 0) return pick(r, base - 0.42, x, y);
      let t = base + (hash(n, 9) - 0.5) * 0.18 + (noise(a * 0.9, b * 0.12 + n * 7) - 0.5) * 0.36;
      if (l === 1) t += 0.18;
      if (l === w - 1) t -= 0.12;
      if (noise(a * 0.45 + 31, b * 0.3) > 0.8) t -= 0.16;
      return pick(r, t, x, y);
    };
  }
  // 十字のきらめき
  function spark(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, WHITE);
      if (r > 4) { rect(x - 1, y - 1, 3, 3, WHITE); line(x - 2, y, x + 2, y, WHITE); line(x, y - 2, x, y + 2, WHITE); }
    }, e);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 周期 48 コマの波。k は 1 周のうちの往復回数
  function wave(f, k, ph) { return Math.sin(f / 48 * TAU * k + (ph || 0)); }
  function mod(a, b) { return ((a % b) + b) % b; }

  const AURA = R("0a0312 180828 2a0e44 451566 661f8a 8c2eac b642c6 e468da ffb0f0");
  const EMBER = R("7a0a1c c4142a ff3b30 ff8a50 ffe08a");
  const EDGE = rgb("#0b0412");
  // [中心, 根元の幅, 高さ, 揺れ, 位相, 往復数]
  const TONGUES = [
    [50, 22, 84, 1, 0.4, 2], [112, 23, 94, -1, 2.6, 2], [82, 30, 121, 0.8, 4.4, 1],
    [34, 15, 56, -0.8, 3.3, 3], [131, 14, 62, 0.9, 5.2, 3], [66, 17, 100, -1.1, 1.5, 2],
    [98, 16, 74, 1.1, 0.1, 3]
  ];
  const BASE = 136;

  // 行ごとに炎の中心と幅を先に求め、横方向へ塗り広げる
  const heat = new Float32Array(N * N);
  const grainMap = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) grainMap[y * N + x] = noise(x * 0.13, y * 0.09) * 7;
  const SIN = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) SIN[i] = Math.sin(i / 1024 * TAU);
  function fillHeat(f) {
    heat.fill(0);
    for (let i = 0; i < TONGUES.length; i++) {
      const g = TONGUES[i];
      const h = g[2] * (1 + 0.08 * Math.sin(f / 48 * TAU * g[5] + g[4]));
      for (let y = Math.max(8, Math.floor(BASE - h)); y <= 150; y++) {
        const v = (BASE - y) / h;
        if (v > 1 || v < -0.14) continue;
        const vv = Math.max(0, v);
        const xc = g[0] + g[3] * 13 * vv * Math.sin(vv * 5.2 - f / 48 * TAU * 2 + g[4]);
        let hw = g[1] * Math.pow(1 - vv, 0.82) * (0.86 + 0.2 * Math.sin(vv * 11 - f / 48 * TAU * 3 + g[4] * 2));
        if (v < 0) hw *= Math.sqrt(Math.max(0, 1 - (v / 0.14) * (v / 0.14)));
        for (let x = Math.ceil(xc - hw); x < xc + hw; x++) {
          const s = (1 - Math.abs(x - xc) / hw) * (1 - vv * 0.35) + (x < xc ? 0.04 : -0.02);
          const k = y * N + x;
          if (s > heat[k]) heat[k] = s;
        }
      }
    }
  }

  function scene(f) {
    // 足元の闇の渦
    part(() => {
      area(12, 118, 152, 154, (x, y) => {
        const u = (x - 82) / 63, v = (y - 137) / 15, d = Math.sqrt(u * u + v * v);
        if (d > 1) return 0;
        const s = Math.sin(d * 17 - f / 48 * TAU * 3 + Math.atan2(v, u) * 2);
        return AURA[d > 0.9 ? 4 : s > 0.55 ? 6 : s > 0.1 ? 4 : d < 0.5 ? 1 : 2];
      });
    }, EDGE);
    fillHeat(f);
    part(() => {
      const turn = f * 4096 / 48;
      for (let y = 8; y <= 150; y++) {
        const rise = y * 1024 / 24 + turn;
        for (let x = 14; x <= 150; x++) {
          const k = y * N + x;
          let s = heat[k];
          if (s <= 0) continue;
          const flow = SIN[(rise + grainMap[k] * 163) & 1023];
          s += flow * 0.055 + (bayer(x, y) - 0.5) * 0.05;
          put(x, y, s < 0.11 ? AURA[7] : s < 0.2 ? AURA[6] : s < 0.31 ? AURA[5] : s < 0.42 ? AURA[flow > 0.6 ? 5 : 4] :
            s < 0.53 ? AURA[3] : s < 0.66 ? AURA[flow > 0.7 ? 4 : 2] : s < 0.8 ? AURA[1] : AURA[0]);
        }
      }
    }, EDGE, 2);
    // 左上の縁に走る妖しい照り
    for (let y = 8; y < 140; y++) for (let x = 14; x < 150; x++) {
      const k = y * N + x;
      if (G[k] === AURA[7] && G[k - 2] === EDGE && bayer(x, y) < 0.55) G[k] = AURA[8];
    }
    // ちぎれて昇る闇の切れ端
    for (let i = 0; i < 9; i++) {
      const t = mod(f + i * 16, 48) / 48;
      const x = 30 + hash(i, 4) * 104 + 7 * Math.sin(t * TAU + i);
      const y = 92 - t * 72;
      const r = (3 + hash(i, 5) * 3) * Math.sin(t * Math.PI);
      if (r < 1) continue;
      part(() => {
        oval(x, y, r * 0.7, r, ball(x, y, r + 1, r + 2, AURA.slice(2, 7)));
        line(x, y + r, x - 2, y + r * 2.2, AURA[4]);
      }, EDGE);
    }
    // 赤い火の粉
    for (let i = 0; i < 20; i++) {
      const sp = 1 + (i % 2);
      const t = mod(f * sp + i * 19, 48) / 48;
      const x = 24 + hash(i, 6) * 116 + 6 * Math.sin(t * TAU * 2 + i);
      const y = 138 - t * (80 + hash(i, 7) * 42);
      const r = t < 0.75 ? (i % 3 ? 1 : 2) : 0;
      part(() => {
        if (r === 2) { rect(x - 1, y - 2, 3, 5, EMBER[2]); rect(x - 2, y - 1, 5, 3, EMBER[2]); px(x, y, EMBER[4]); px(x, y - 1, EMBER[3]); }
        else if (r === 1) { rect(x, y, 2, 2, EMBER[2]); px(x, y, EMBER[3]); px(x, y + 2, EMBER[1]); }
        else px(x, y, EMBER[1]);
      }, EDGE);
    }
    // 渦の中心で瞬く赤い光
    const g = 3 + 2 * wave(f, 3, 0);
    spark(82 + wave(f, 2, 1) * 2, 116, g + 1, EMBER[2], EMBER[0]);
    spark(68, 126, g - 1, EMBER[1], EDGE);
    spark(97, 125, 4 - g / 2, EMBER[1], EDGE);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    G = cur = main;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_dark_aura_hi;
},
function(){
const fx_holy_ray_hi = (() => {
  // 聖なる祝福光　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let G = main, cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 色の並び（暗い順）
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const INK = rgb("#2a1730"), WHITE = rgb("#ffffff");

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
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, t, x, y) {
    const i = Math.floor(t * r.length + (bayer(x, y) - 0.5) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  function put(x, y, c) {
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) put(x, y, v);
  }
  function area(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    const flat = typeof fn !== "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = flat ? fn : fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w <= 0 || h <= 0) return;
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const a = rx + 0.35, b = ry + 0.35, flat = typeof c !== "function";
    area(cx - a, cy - b, cx + a, cy + b, (x, y) => {
      const u = (x - cx) / a, v = (y - cy) / b;
      return u * u + v * v > 1 ? 0 : flat ? c : c(x, y);
    });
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
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 1) px(x, y, c);
      else if (W === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (W - 1) / 2, (W - 1) / 2, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 局所座標 u,v で回転した形を塗る
  function rot(cx, cy, a, u0, u1, v0, v1, fn) {
    const c = Math.cos(a), s = Math.sin(a), xs = [], ys = [];
    for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) { xs.push(cx + u * c - v * s); ys.push(cy + u * s + v * c); }
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = dy * c - dx * s;
      return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : fn(u, v, x, y);
    });
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : t || 1, col = edge || INK;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = G;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { G[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { G[i] = col; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない絵は一度だけ描いて使い回す
  function layer(draw) {
    const buf = new Uint32Array(N * N), pg = G, pc = cur;
    G = cur = buf; draw(); G = pg; cur = pc;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col) };
  }
  function stamp(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0);
    for (let k = 0; k < s.i.length; k++) G[s.i[k] + d] = s.c[k];
  }
  // すでに描いた画素を暗くする／明るくする
  function darken(x, y, w, h) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const k = j * N + i, c = G[k];
      if (c) G[k] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
  }
  function lighten(k) {
    const c = G[k];
    if (c) G[k] = (0xff000000 | (((c >>> 1) & 0x007f7f7f) + 0x007f7f7f)) >>> 0;
  }
  // 斜めに走る照り返し
  function shine(x0, y0, w, h, pos, band) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const d = x - x0 + (y - y0) * 0.6 - pos;
      if (d >= 0 && d < (band || 4)) lighten(y * N + x);
    }
  }
  // 明暗の塗り方
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y);
    };
  }
  function cyl(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0.05, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.65) * 1.15)), x, y);
  }
  function vg(y0, y1, r) { return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1), x, y); }
  // 瓦：段の重なり、丸い下端、一枚ごとの色むら
  function tiles(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1), col = Math.floor(sx / w);
      const u = (sx - col * w) / (w - 1) * 2 - 1, v = (y - row * h) / (h - 1);
      let t = base + (hash(col, row) - 0.5) * 0.24 + 0.14 - v * 0.2 - u * 0.07;
      if (v > 1 - u * u * 0.4 - 0.05) t -= 0.36;
      else if (sx - col * w === 0) t -= 0.24;
      else if (v > 0.45 && u < 0 && u > -0.6) t += 0.14;
      return pick(r, t, x, y);
    };
  }
  // 石積み：目地、面取りの光と影、ざらつき
  function stones(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1) + Math.floor(hash(row, 5) * 3), col = Math.floor(sx / w);
      const lx = sx - col * w, ly = y - row * h;
      if (lx === 0 || ly === 0) return pick(r, base - 0.45, x, y);
      let t = base + (hash(col, row) - 0.5) * 0.34 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.24;
      if (ly === 1 || lx === 1) t += 0.2;
      if (ly === h - 1 || lx === w - 1) t -= 0.18;
      return pick(r, t, x, y);
    };
  }
  // 板張り：継ぎ目と木目。vert が真なら縦板
  function planks(r, w, vert, base) {
    return (x, y) => {
      const a = vert ? x : y, b = vert ? y : x, n = Math.floor(a / w), l = a - n * w;
      if (l === 0) return pick(r, base - 0.42, x, y);
      let t = base + (hash(n, 9) - 0.5) * 0.18 + (noise(a * 0.9, b * 0.12 + n * 7) - 0.5) * 0.36;
      if (l === 1) t += 0.18;
      if (l === w - 1) t -= 0.12;
      if (noise(a * 0.45 + 31, b * 0.3) > 0.8) t -= 0.16;
      return pick(r, t, x, y);
    };
  }
  // 十字のきらめき
  function spark(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, WHITE);
      if (r > 4) { rect(x - 1, y - 1, 3, 3, WHITE); line(x - 2, y, x + 2, y, WHITE); line(x, y - 2, x, y + 2, WHITE); }
    }, e);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 周期 48 コマの波。k は 1 周のうちの往復回数
  function wave(f, k, ph) { return Math.sin(f / 48 * TAU * k + (ph || 0)); }
  function mod(a, b) { return ((a % b) + b) % b; }

  const GOLD = R("8c5410 bd7c14 e6a81e ffcd3c ffe478 fff3b4 fffce4 ffffff");
  const PLUME = R("8d86b0 b5aed2 d8d4ee f1eefc ffffff");
  const EDGE = rgb("#8a5512"), PEDGE = rgb("#5a4a78");
  const CX = 82;

  function beam(x0, w0, x1, w1, t, f, ph) {
    part(() => {
      for (let y = 12; y <= 134; y++) {
        const v = (y - 12) / 122;
        const xc = x0 + (x1 - x0) * v, w = w0 + (w1 - w0) * v;
        const flow = Math.sin(y * TAU / 40 - f / 48 * TAU * 4 + ph) * 0.08;
        const keep = Math.min(1, v * 4 + 0.15, (1 - v) * 5 + 0.2);
        for (let x = Math.ceil(xc - w); x <= xc + w; x++) {
          const d = Math.abs(x - xc) / w, th = bayer(x, y);
          if (d > 1 || (d > 0.55 && th > (1 - d) * 2.1 * keep) || th > keep + 0.25) continue;
          put(x, y, pick(GOLD, t + (1 - d) * 0.3 + flow, x, y));
        }
      }
    }, 0);
  }
  function feather(cx, cy, a, len, f) {
    part(() => {
      rot(cx, cy, a, -len, len + 4, -8, 8, (u, v, x, y) => {
        const s = u / len;
        if (s > 1) return Math.abs(v - s * s * 1.4) < 0.8 ? GOLD[2] : 0;
        const w = 6.4 * Math.pow(Math.max(0, 1 - s * s), 0.6) * (s > 0.3 ? 1 - (s - 0.3) * 0.35 : 1);
        const vv = v - s * s * 1.4;
        if (Math.abs(vv) > w) return 0;
        const barb = mod(u + Math.abs(vv) * 0.9, 4);
        if (Math.abs(vv) > w * 0.55 && barb < 0.9 && hash(Math.floor((u + Math.abs(vv) * 0.9) / 4), vv > 0 ? 1 : 2) > 0.62) return 0;
        if (Math.abs(vv) < 0.75 && s > -0.85) return GOLD[s > 0.4 ? 3 : 4];
        let t = vv < 0 ? 0.84 : 0.56;
        if (barb < 1) t -= 0.2;
        t -= Math.max(0, s - 0.45) * 0.3;
        return pick(PLUME, t, x, y);
      });
    }, PEDGE);
  }
  const FEATHERS = [[30, 0, 15], [132, 34, 16], [56, 66, 12], [112, 98, 13], [26, 84, 11], [138, 112, 10], [100, 20, 10]];

  function cross(cy, r, f) {
    const k = 1 + 0.1 * wave(f, 2, 0);
    part(() => {
      for (let j = 0; j < 2; j++) {
        const rr = r * k * (j ? 0.46 : 1);
        for (let q = 0; q < 4; q++) {
          const a = q * Math.PI / 2 + (j ? Math.PI / 4 : 0);
          const L = !j && q === 1 ? rr * 1.4 : rr;
          rot(CX, cy, a, 0, L, -7, 7, (u, v, x, y) => {
            const w = 6.4 * Math.pow(1 - u / L, 1.5) + 0.5;
            const d = Math.abs(v) / w;
            return d > 1 ? 0 : pick(GOLD, 1.05 - d * 0.55 - u / L * 0.25, x, y);
          });
        }
      }
      oval(CX, cy, 10 * k, 10 * k, ball(CX, cy, 22, 22, [GOLD[4], GOLD[5], GOLD[6], GOLD[7]]));
      oval(CX, cy, 5, 5, WHITE);
    }, EDGE);
  }

  function scene(f) {
    // 足元の祝福の輪
    part(() => {
      area(18, 122, 146, 152, (x, y) => {
        const u = (x - CX) / 60, v = (y - 137) / 13, d = Math.sqrt(u * u + v * v);
        if (d > 1) return 0;
        if (d > 0.965) return EDGE;
        if (d > 0.82) return pick(GOLD, 0.45 - u * 0.15 - v * 0.1, x, y);
        if (d > 0.68) return bayer(x, y) < 0.3 ? GOLD[3] : 0;
        if (d > 0.56) return pick(GOLD, 0.66, x, y);
        const s = Math.sin(d * 22 - f / 48 * TAU * 3);
        return bayer(x, y) < (1 - d) * (s > 0 ? 1.3 : 0.7) ? GOLD[s > 0 ? 6 : 5] : 0;
      });
    }, 0);
    beam(72, 5, 36, 17, 0.3, f, 0);
    beam(92, 5, 128, 17, 0.3, f, 2);
    beam(CX, 14, CX, 31, 0.42, f, 4);
    beam(CX, 6, CX, 14, 0.66, f, 1);
    cross(56, 34, f);
    for (let i = 0; i < FEATHERS.length; i++) {
      const s = FEATHERS[i];
      const t = mod(s[1] + f * 120 / 48, 120);
      const k = Math.min(1, (t + 5) / 18, (120 - t) / 18);
      const sw = wave(f, 1, i * 1.7);
      feather(s[0] + sw * 7, 24 + t, 0.5 + sw * 0.55 + (i & 1) * 1.9, s[2] * k, f);
    }
    for (let i = 0; i < 16; i++) {
      const t = mod(f + i * 9, 24);
      const x = 18 + hash(i, 3) * 128, y = 16 + hash(i, 4) * 122;
      spark(x, y + t * 0.3, (4 + hash(i, 5) * 3) * pulse(t, 0, 6, 9, 16), GOLD[i & 1 ? 5 : 4], EDGE);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    G = cur = main;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_holy_ray_hi;
},
function(){
const fx_smoke_poof_hi = (() => {
  // 変身の煙玉　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let G = main, cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 色の並び（暗い順）
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const INK = rgb("#2a1730"), WHITE = rgb("#ffffff");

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
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, t, x, y) {
    const i = Math.floor(t * r.length + (bayer(x, y) - 0.5) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  function put(x, y, c) {
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) put(x, y, v);
  }
  function area(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    const flat = typeof fn !== "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = flat ? fn : fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w <= 0 || h <= 0) return;
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const a = rx + 0.35, b = ry + 0.35, flat = typeof c !== "function";
    area(cx - a, cy - b, cx + a, cy + b, (x, y) => {
      const u = (x - cx) / a, v = (y - cy) / b;
      return u * u + v * v > 1 ? 0 : flat ? c : c(x, y);
    });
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
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 1) px(x, y, c);
      else if (W === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (W - 1) / 2, (W - 1) / 2, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 局所座標 u,v で回転した形を塗る
  function rot(cx, cy, a, u0, u1, v0, v1, fn) {
    const c = Math.cos(a), s = Math.sin(a), xs = [], ys = [];
    for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) { xs.push(cx + u * c - v * s); ys.push(cy + u * s + v * c); }
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = dy * c - dx * s;
      return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : fn(u, v, x, y);
    });
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : t || 1, col = edge || INK;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = G;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { G[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { G[i] = col; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない絵は一度だけ描いて使い回す
  function layer(draw) {
    const buf = new Uint32Array(N * N), pg = G, pc = cur;
    G = cur = buf; draw(); G = pg; cur = pc;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col) };
  }
  function stamp(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0);
    for (let k = 0; k < s.i.length; k++) G[s.i[k] + d] = s.c[k];
  }
  // すでに描いた画素を暗くする／明るくする
  function darken(x, y, w, h) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const k = j * N + i, c = G[k];
      if (c) G[k] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
  }
  function lighten(k) {
    const c = G[k];
    if (c) G[k] = (0xff000000 | (((c >>> 1) & 0x007f7f7f) + 0x007f7f7f)) >>> 0;
  }
  // 斜めに走る照り返し
  function shine(x0, y0, w, h, pos, band) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const d = x - x0 + (y - y0) * 0.6 - pos;
      if (d >= 0 && d < (band || 4)) lighten(y * N + x);
    }
  }
  // 明暗の塗り方
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y);
    };
  }
  function cyl(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0.05, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.65) * 1.15)), x, y);
  }
  function vg(y0, y1, r) { return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1), x, y); }
  // 瓦：段の重なり、丸い下端、一枚ごとの色むら
  function tiles(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1), col = Math.floor(sx / w);
      const u = (sx - col * w) / (w - 1) * 2 - 1, v = (y - row * h) / (h - 1);
      let t = base + (hash(col, row) - 0.5) * 0.24 + 0.14 - v * 0.2 - u * 0.07;
      if (v > 1 - u * u * 0.4 - 0.05) t -= 0.36;
      else if (sx - col * w === 0) t -= 0.24;
      else if (v > 0.45 && u < 0 && u > -0.6) t += 0.14;
      return pick(r, t, x, y);
    };
  }
  // 石積み：目地、面取りの光と影、ざらつき
  function stones(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1) + Math.floor(hash(row, 5) * 3), col = Math.floor(sx / w);
      const lx = sx - col * w, ly = y - row * h;
      if (lx === 0 || ly === 0) return pick(r, base - 0.45, x, y);
      let t = base + (hash(col, row) - 0.5) * 0.34 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.24;
      if (ly === 1 || lx === 1) t += 0.2;
      if (ly === h - 1 || lx === w - 1) t -= 0.18;
      return pick(r, t, x, y);
    };
  }
  // 板張り：継ぎ目と木目。vert が真なら縦板
  function planks(r, w, vert, base) {
    return (x, y) => {
      const a = vert ? x : y, b = vert ? y : x, n = Math.floor(a / w), l = a - n * w;
      if (l === 0) return pick(r, base - 0.42, x, y);
      let t = base + (hash(n, 9) - 0.5) * 0.18 + (noise(a * 0.9, b * 0.12 + n * 7) - 0.5) * 0.36;
      if (l === 1) t += 0.18;
      if (l === w - 1) t -= 0.12;
      if (noise(a * 0.45 + 31, b * 0.3) > 0.8) t -= 0.16;
      return pick(r, t, x, y);
    };
  }
  // 十字のきらめき
  function spark(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, WHITE);
      if (r > 4) { rect(x - 1, y - 1, 3, 3, WHITE); line(x - 2, y, x + 2, y, WHITE); line(x, y - 2, x, y + 2, WHITE); }
    }, e);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 周期 48 コマの波。k は 1 周のうちの往復回数
  function wave(f, k, ph) { return Math.sin(f / 48 * TAU * k + (ph || 0)); }
  function mod(a, b) { return ((a % b) + b) % b; }

  const SMOKE = R("6d6690 8f89b0 b2adcf d0ccE4 e6e4f2 f5f4fb ffffff".toLowerCase());
  const GOLD = R("9a5a0a e09a12 ffd23a fff08c");
  const EDGE = rgb("#453a66");
  const CX = 82, CY = 84;

  // もくもくした玉。下側に青紫の影、左上にまるい照り
  function puff(x, y, r) {
    if (r < 1.5) { if (r > 0.6) part(() => oval(x, y, r, r, SMOKE[4]), EDGE); return; }
    part(() => {
      area(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (X, Y) => {
        const u = (X - x) / r, v = (Y - y) / r, d2 = u * u + v * v;
        const lump = 1 + 0.07 * Math.sin(Math.atan2(v, u) * 7 + r);
        if (d2 > lump) return 0;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        let t = 0.3 + 0.72 * Math.max(0, -0.42 * u - 0.58 * v + 0.7 * z);
        if (v > 0.45 && d2 > 0.7) t += 0.08;
        t += (noise(X * 0.14, Y * 0.14) - 0.5) * 0.16;
        const hu = u + 0.36, hv = v + 0.44;
        if (hu * hu + hv * hv < 0.08) t += 0.2;
        return pick(SMOKE, t, X, Y);
      });
      if (r > 9) {
        for (let a = 0.5; a < 2.3; a += 0.04) px(x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66, SMOKE[2]);
        for (let a = 3.5; a < 4.4; a += 0.05) px(x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74, WHITE);
      }
    }, EDGE);
  }

  function scene(f) {
    const t = mod(f + 20, 48);
    const grow = 1 - Math.pow(1 - Math.min(1, t / 20), 3);
    const fade = Math.max(0, (t - 28) / 20);
    const bounce = 1 + 0.07 * Math.sin(t * 0.7) * (1 - fade);
    // 外へ飛ぶ短い衝撃の線
    if (t < 14) {
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU + 0.2, d0 = 24 + t * 3.1, d1 = d0 + 13 - t * 0.6;
        part(() => line(CX + Math.cos(a) * d0, CY + Math.sin(a) * d0, CX + Math.cos(a) * d1, CY + Math.sin(a) * d1, SMOKE[5], 3), EDGE);
      }
    }
    // 外周の玉
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU - 1.2;
      const d = 10 + 32 * grow + 12 * fade;
      const r = (12 + 6 * hash(i, 1)) * (0.45 + 0.55 * grow) * (1 - fade * 0.82) * bounce;
      puff(CX + Math.cos(a) * d, CY + Math.sin(a) * d * 0.9, r);
    }
    // ちぎれた小玉
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + 0.1;
      const d = 16 + 45 * grow + 7 * fade;
      puff(CX + Math.cos(a) * d, CY + Math.sin(a) * d * 0.92, (3 + 3 * hash(i, 2)) * Math.min(1, grow * 1.3) * (1 - fade * 0.7));
    }
    // 中心の大きな煙
    const core = (0.52 + 0.48 * grow) * (1 - fade * 0.6) * bounce;
    puff(CX - 15, CY - 13, 24 * core);
    puff(CX + 18, CY - 9, 22 * core);
    puff(CX - 19, CY + 14, 20 * core);
    puff(CX + 14, CY + 17, 23 * core);
    puff(CX, CY + 1, 29 * core);
    // 弾ける星
    const star = Math.min(1, t / 30);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU - 0.4;
      const d = 30 + 37 * (1 - Math.pow(1 - star, 2));
      const r = (i & 1 ? 6 : 9) * pulse(t, 3, 12, 24, 40);
      spark(CX + Math.cos(a) * d, CY + Math.sin(a) * d * 0.94, r, GOLD[2 + (i & 1)], GOLD[0]);
    }
    if (t >= 40 || t < 6) spark(CX, CY, 16 * pulse(mod(t + 8, 48), 0, 9, 10, 14), GOLD[3], GOLD[1]);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    G = cur = main;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_smoke_poof_hi;
},
function(){
const fx_speed_lines_hi = (() => {
  // 疾走の風筋　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let G = main, cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 色の並び（暗い順）
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const INK = rgb("#2a1730"), WHITE = rgb("#ffffff");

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
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, t, x, y) {
    const i = Math.floor(t * r.length + (bayer(x, y) - 0.5) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  function put(x, y, c) {
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) put(x, y, v);
  }
  function area(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    const flat = typeof fn !== "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = flat ? fn : fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w <= 0 || h <= 0) return;
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const a = rx + 0.35, b = ry + 0.35, flat = typeof c !== "function";
    area(cx - a, cy - b, cx + a, cy + b, (x, y) => {
      const u = (x - cx) / a, v = (y - cy) / b;
      return u * u + v * v > 1 ? 0 : flat ? c : c(x, y);
    });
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
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 1) px(x, y, c);
      else if (W === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (W - 1) / 2, (W - 1) / 2, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 局所座標 u,v で回転した形を塗る
  function rot(cx, cy, a, u0, u1, v0, v1, fn) {
    const c = Math.cos(a), s = Math.sin(a), xs = [], ys = [];
    for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) { xs.push(cx + u * c - v * s); ys.push(cy + u * s + v * c); }
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = dy * c - dx * s;
      return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : fn(u, v, x, y);
    });
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : t || 1, col = edge || INK;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = G;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { G[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { G[i] = col; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない絵は一度だけ描いて使い回す
  function layer(draw) {
    const buf = new Uint32Array(N * N), pg = G, pc = cur;
    G = cur = buf; draw(); G = pg; cur = pc;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col) };
  }
  function stamp(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0);
    for (let k = 0; k < s.i.length; k++) G[s.i[k] + d] = s.c[k];
  }
  // すでに描いた画素を暗くする／明るくする
  function darken(x, y, w, h) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const k = j * N + i, c = G[k];
      if (c) G[k] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
  }
  function lighten(k) {
    const c = G[k];
    if (c) G[k] = (0xff000000 | (((c >>> 1) & 0x007f7f7f) + 0x007f7f7f)) >>> 0;
  }
  // 斜めに走る照り返し
  function shine(x0, y0, w, h, pos, band) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const d = x - x0 + (y - y0) * 0.6 - pos;
      if (d >= 0 && d < (band || 4)) lighten(y * N + x);
    }
  }
  // 明暗の塗り方
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y);
    };
  }
  function cyl(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0.05, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.65) * 1.15)), x, y);
  }
  function vg(y0, y1, r) { return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1), x, y); }
  // 瓦：段の重なり、丸い下端、一枚ごとの色むら
  function tiles(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1), col = Math.floor(sx / w);
      const u = (sx - col * w) / (w - 1) * 2 - 1, v = (y - row * h) / (h - 1);
      let t = base + (hash(col, row) - 0.5) * 0.24 + 0.14 - v * 0.2 - u * 0.07;
      if (v > 1 - u * u * 0.4 - 0.05) t -= 0.36;
      else if (sx - col * w === 0) t -= 0.24;
      else if (v > 0.45 && u < 0 && u > -0.6) t += 0.14;
      return pick(r, t, x, y);
    };
  }
  // 石積み：目地、面取りの光と影、ざらつき
  function stones(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1) + Math.floor(hash(row, 5) * 3), col = Math.floor(sx / w);
      const lx = sx - col * w, ly = y - row * h;
      if (lx === 0 || ly === 0) return pick(r, base - 0.45, x, y);
      let t = base + (hash(col, row) - 0.5) * 0.34 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.24;
      if (ly === 1 || lx === 1) t += 0.2;
      if (ly === h - 1 || lx === w - 1) t -= 0.18;
      return pick(r, t, x, y);
    };
  }
  // 板張り：継ぎ目と木目。vert が真なら縦板
  function planks(r, w, vert, base) {
    return (x, y) => {
      const a = vert ? x : y, b = vert ? y : x, n = Math.floor(a / w), l = a - n * w;
      if (l === 0) return pick(r, base - 0.42, x, y);
      let t = base + (hash(n, 9) - 0.5) * 0.18 + (noise(a * 0.9, b * 0.12 + n * 7) - 0.5) * 0.36;
      if (l === 1) t += 0.18;
      if (l === w - 1) t -= 0.12;
      if (noise(a * 0.45 + 31, b * 0.3) > 0.8) t -= 0.16;
      return pick(r, t, x, y);
    };
  }
  // 十字のきらめき
  function spark(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, WHITE);
      if (r > 4) { rect(x - 1, y - 1, 3, 3, WHITE); line(x - 2, y, x + 2, y, WHITE); line(x, y - 2, x, y + 2, WHITE); }
    }, e);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 周期 48 コマの波。k は 1 周のうちの往復回数
  function wave(f, k, ph) { return Math.sin(f / 48 * TAU * k + (ph || 0)); }
  function mod(a, b) { return ((a % b) + b) % b; }

  const WIND = R("2f5c9c 4d86c4 76b2e0 a6d8f4 d4f0fd ffffff");
  const EDGE = rgb("#23406e");
  const LO = 12, HI = 152, SPAN = 170;
  // [高さ, 開始位置, 長さ, 太さ, 速さ, うねり]
  const STREAKS = [
    [27, 10, 62, 7, 1, 2], [38, 98, 40, 3, 2, 1], [51, 60, 96, 11, 1, 3], [66, 132, 48, 5, 2, 2],
    [79, 20, 108, 13, 1, 3], [95, 104, 66, 7, 2, 2], [107, 44, 90, 10, 1, 3], [121, 150, 46, 4, 2, 1],
    [133, 82, 70, 7, 1, 2], [59, 8, 30, 2, 2, 1], [114, 2, 28, 2, 2, 1], [88, 150, 26, 2, 2, 1]
  ];

  function streak(s, i, f) {
    const head = 14 + mod(s[1] + f * SPAN * s[4] / 48, SPAN);
    const len = s[2], half = s[3] / 2;
    part(() => {
      area(Math.max(LO, head - len), s[0] - half - 8, Math.min(HI, head + 1), s[0] + half + 8, (x, y) => {
        const p = (x - (head - len)) / len;
        if (p < 0 || p > 1 || x < LO || x > HI) return 0;
        const w = half * Math.min(1, (x - LO + 2) / 18, (HI - x + 2) / 14) * Math.pow(p, 0.8) * (p > 0.9 ? Math.sqrt(Math.max(0, 1 - Math.pow((p - 0.9) / 0.1, 2))) : 1) + 0.35;
        const yc = s[0] + Math.sin((x - head) * 0.055 + i) * s[5] * (1 - p * 0.6);
        const v = (y - yc) / w;
        if (Math.abs(v) > 1) return 0;
        let t = 0.34 + p * 0.66 - Math.max(0, v) * 0.5 + (v < -0.1 ? 0.14 : 0);
        if (s[3] > 6 && Math.abs(v - 0.28) < 1.1 / w && p < 0.82) t -= 0.3;
        return pick(WIND, t, x, y);
      });
    }, EDGE);
  }
  // 先端で巻き込む渦
  function curl(x0, y0, r, dir, size) {
    part(() => {
      for (let i = 0; i <= 60; i++) {
        const q = i / 60, a = Math.PI / 2 * dir - dir * q * 5.1;
        const rr = r * (1 - q * 0.66);
        const x = x0 + Math.cos(a) * rr, y = y0 + Math.sin(a) * rr;
        if (x > HI - 2 || x < LO + 2) continue;
        const w = size * (1 - q * 0.72);
        oval(x, y, w, w, pick(WIND, 0.96 - q * 0.34, Math.round(x), Math.round(y)));
      }
      for (let i = 0; i <= 30; i++) {
        const x = x0 - i, y = y0 + r * dir + Math.sin(i * 0.1) * dir;
        if (x > HI - 2 || x < LO + 2) continue;
        const w = size * (1 - i / 34);
        oval(x, y, w, w, WIND[i < 12 ? 5 : i < 22 ? 4 : 3]);
      }
    }, EDGE);
  }

  function scene(f) {
    for (let i = 0; i < STREAKS.length; i += 2) streak(STREAKS[i], i, f);
    const c1 = mod(64 + f * SPAN / 48, SPAN), c2 = mod(150 + f * SPAN / 48, SPAN);
    curl(14 + c1, 46, 13 * Math.min(1, c1 / 34, (SPAN - 30 - c1) / 24), -1, 2.8);
    curl(14 + c2, 108, 11 * Math.min(1, c2 / 34, (SPAN - 30 - c2) / 24), 1, 2.4);
    for (let i = 1; i < STREAKS.length; i += 2) streak(STREAKS[i], i, f);
    // 流れる風の粒
    for (let i = 0; i < 22; i++) {
      const x = 14 + mod(hash(i, 1) * SPAN + f * SPAN * (2 + (i & 1)) / 48, SPAN);
      const y = 20 + hash(i, 2) * 124;
      const len = 2 + (i % 4) * 2;
      if (x > HI || x - len < LO) continue;
      part(() => {
        rect(x - len, y, len + 1, i % 5 ? 1 : 2, WIND[3]);
        rect(x - 2, y, 3, i % 5 ? 1 : 2, WIND[5]);
      }, EDGE);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    G = cur = main;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_speed_lines_hi;
},
function(){
const bld_village_well_hi = (() => {
  // 村の石井戸　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let G = main, cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 色の並び（暗い順）
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const INK = rgb("#2a1730"), WHITE = rgb("#ffffff");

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
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, t, x, y) {
    const i = Math.floor(t * r.length + (bayer(x, y) - 0.5) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  function put(x, y, c) {
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) put(x, y, v);
  }
  function area(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    const flat = typeof fn !== "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = flat ? fn : fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w <= 0 || h <= 0) return;
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const a = rx + 0.35, b = ry + 0.35, flat = typeof c !== "function";
    area(cx - a, cy - b, cx + a, cy + b, (x, y) => {
      const u = (x - cx) / a, v = (y - cy) / b;
      return u * u + v * v > 1 ? 0 : flat ? c : c(x, y);
    });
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
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 1) px(x, y, c);
      else if (W === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (W - 1) / 2, (W - 1) / 2, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 局所座標 u,v で回転した形を塗る
  function rot(cx, cy, a, u0, u1, v0, v1, fn) {
    const c = Math.cos(a), s = Math.sin(a), xs = [], ys = [];
    for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) { xs.push(cx + u * c - v * s); ys.push(cy + u * s + v * c); }
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = dy * c - dx * s;
      return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : fn(u, v, x, y);
    });
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : t || 1, col = edge || INK;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = G;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { G[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { G[i] = col; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない絵は一度だけ描いて使い回す
  function layer(draw) {
    const buf = new Uint32Array(N * N), pg = G, pc = cur;
    G = cur = buf; draw(); G = pg; cur = pc;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col) };
  }
  function stamp(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0);
    for (let k = 0; k < s.i.length; k++) G[s.i[k] + d] = s.c[k];
  }
  // すでに描いた画素を暗くする／明るくする
  function darken(x, y, w, h) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const k = j * N + i, c = G[k];
      if (c) G[k] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
  }
  function lighten(k) {
    const c = G[k];
    if (c) G[k] = (0xff000000 | (((c >>> 1) & 0x007f7f7f) + 0x007f7f7f)) >>> 0;
  }
  // 斜めに走る照り返し
  function shine(x0, y0, w, h, pos, band) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const d = x - x0 + (y - y0) * 0.6 - pos;
      if (d >= 0 && d < (band || 4)) lighten(y * N + x);
    }
  }
  // 明暗の塗り方
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y);
    };
  }
  function cyl(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0.05, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.65) * 1.15)), x, y);
  }
  function vg(y0, y1, r) { return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1), x, y); }
  // 瓦：段の重なり、丸い下端、一枚ごとの色むら
  function tiles(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1), col = Math.floor(sx / w);
      const u = (sx - col * w) / (w - 1) * 2 - 1, v = (y - row * h) / (h - 1);
      let t = base + (hash(col, row) - 0.5) * 0.24 + 0.14 - v * 0.2 - u * 0.07;
      if (v > 1 - u * u * 0.4 - 0.05) t -= 0.36;
      else if (sx - col * w === 0) t -= 0.24;
      else if (v > 0.45 && u < 0 && u > -0.6) t += 0.14;
      return pick(r, t, x, y);
    };
  }
  // 石積み：目地、面取りの光と影、ざらつき
  function stones(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1) + Math.floor(hash(row, 5) * 3), col = Math.floor(sx / w);
      const lx = sx - col * w, ly = y - row * h;
      if (lx === 0 || ly === 0) return pick(r, base - 0.45, x, y);
      let t = base + (hash(col, row) - 0.5) * 0.34 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.24;
      if (ly === 1 || lx === 1) t += 0.2;
      if (ly === h - 1 || lx === w - 1) t -= 0.18;
      return pick(r, t, x, y);
    };
  }
  // 板張り：継ぎ目と木目。vert が真なら縦板
  function planks(r, w, vert, base) {
    return (x, y) => {
      const a = vert ? x : y, b = vert ? y : x, n = Math.floor(a / w), l = a - n * w;
      if (l === 0) return pick(r, base - 0.42, x, y);
      let t = base + (hash(n, 9) - 0.5) * 0.18 + (noise(a * 0.9, b * 0.12 + n * 7) - 0.5) * 0.36;
      if (l === 1) t += 0.18;
      if (l === w - 1) t -= 0.12;
      if (noise(a * 0.45 + 31, b * 0.3) > 0.8) t -= 0.16;
      return pick(r, t, x, y);
    };
  }
  // 十字のきらめき
  function spark(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, WHITE);
      if (r > 4) { rect(x - 1, y - 1, 3, 3, WHITE); line(x - 2, y, x + 2, y, WHITE); line(x, y - 2, x, y + 2, WHITE); }
    }, e);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 周期 48 コマの波。k は 1 周のうちの往復回数
  function wave(f, k, ph) { return Math.sin(f / 48 * TAU * k + (ph || 0)); }
  function mod(a, b) { return ((a % b) + b) % b; }
  const WOOD = R("351820 562822 763a24 98502a b96e34 d69048 ecb466");
  const DARKWOOD = R("24101c 3a1b22 522a28 6c3a2e 885036 a46a40");
  const STONE = R("332d48 4e4762 6c667c 8b8695 aaa7b0 c9c6ca e6e3df");
  const PLASTER = R("8d6e74 b09286 cfb59c e8d2b0 f8e8c8 fffaea");
  const REDROOF = R("440c22 6c142a 96222e bc3432 dc503a f07a50 fca478");
  const LEAF = R("0e3230 17503a 22703e 3c9440 68b844 9cd654 ccee78");
  const WARM = R("8a3408 bc5a0a e88614 fcb028 ffd450 fff094 fffde0");
  const COOL = R("18305e 264e8e 3874bc 569edc 8ccaf0 c8ecfc ffffff");
  const IRON = R("14101e 262234 3c384c 585468 767286");
  const GILT = R("6e3c0c a86a10 dc9c1c f8c83c ffe87c fffbd0");

  // 草地と土の台座
  function ground(cx, cy, rx, ry, top, side) {
    const g = top || LEAF, s = side || DARKWOOD;
    part(() => {
      oval(cx, cy + 5, rx, ry, (x, y) => pick(s, 0.6 - (x - cx) / rx * 0.25 + (noise(x * 0.3, y * 0.5) - 0.5) * 0.6, x, y));
      oval(cx, cy, rx, ry, (x, y) => {
        const v = (y - cy) / ry, u = (x - cx) / rx;
        let t = 0.6 - u * 0.12 + v * 0.1 + (noise(x * 0.22, y * 0.4) - 0.5) * 0.34;
        if (hash(x >> 1, y >> 1) > 0.9) t += 0.2;
        else if (hash(x, y >> 1) < 0.08) t -= 0.2;
        return pick(g, t, x, y);
      });
    });
  }
  function tuft(x, y, ramp) {
    const g = ramp || LEAF;
    part(() => {
      line(x, y, x - 4, y - 6, g[3]);
      line(x + 1, y, x, y - 9, g[4], 2);
      line(x + 2, y, x + 6, y - 6, g[3]);
      line(x - 1, y, x - 2, y - 4, g[5]);
      line(x + 3, y, x + 4, y - 4, g[5]);
      rect(x - 3, y, 9, 2, g[2]);
    });
  }
  function flower(x, y, c) {
    part(() => {
      rect(x - 1, y - 3, 3, 7, c); rect(x - 3, y - 1, 7, 3, c);
      rect(x - 1, y - 1, 3, 3, GILT[4]); px(x - 1, y - 1, WHITE);
    });
  }
  // 葉のかたまりを重ねた植え込み
  function bush(x, y, r) {
    part(() => {
      const balls = [[-r * 0.8, r * 0.15, r * 0.72], [r * 0.8, r * 0.2, r * 0.68], [0, -r * 0.3, r], [-r * 0.2, r * 0.3, r * 0.75]];
      for (const b of balls) {
        const bx = x + b[0], by = y + b[1], br = b[2];
        oval(bx, by, br, br, (X, Y) => {
          const u = (X - bx) / br, v = (Y - by) / br;
          let t = 0.52 - u * 0.24 - v * 0.34 + (noise(X * 0.55, Y * 0.55) - 0.5) * 0.55;
          if (u * u + v * v > 0.75 && u + v > 0.3) t -= 0.16;
          return pick(LEAF, t, X, Y);
        });
      }
    });
  }
  // 木枠の窓。glass は暗い順の色、arch でアーチ形
  function pane(x, y, w, h, glass, frame, arch) {
    const cx = x + (w - 1) / 2, rr = w / 2;
    const inShape = (X, Y, m) => {
      if (X < x - m || X > x + w - 1 + m || Y > y + h - 1 + m) return false;
      if (arch && Y < y + rr) { const dx = X - cx, dy = Y - (y + rr); return dx * dx + dy * dy <= (rr + m) * (rr + m); }
      return Y >= y - m;
    };
    part(() => {
      area(x - 3, y - 3, x + w + 2, y + h + 2, (X, Y) => {
        if (inShape(X, Y, 0)) {
          let t = 0.78 - (Y - y) / h * 0.42 - (X - x) / w * 0.2;
          const d = (X - x) + (Y - y) * 0.7;
          if ((d > w * 0.3 && d < w * 0.5) || (d > w * 0.66 && d < w * 0.74)) t += 0.22;
          if (Y < y + 2 || X < x + 2) t -= 0.3;
          return pick(glass, t, X, Y);
        }
        if (inShape(X, Y, 3)) return pick(frame || WOOD, 0.7 - (X - x) / w * 0.3 - (inShape(X, Y, 1.5) ? 0.35 : 0), X, Y);
        return 0;
      });
      const f = frame || WOOD;
      rect(Math.round(cx) - 1, y, 2, h, f[4]);
      rect(x, y + Math.round(h * 0.5), w, 2, f[4]);
      rect(x - 4, y + h + 2, w + 8, 3, f[5]);
      rect(x - 4, y + h + 4, w + 8, 1, f[2]);
    });
  }
  // 板張りの扉（上部アーチ）
  function door(x, y, w, h, ramp) {
    const cx = x + (w - 1) / 2, rr = w / 2, r = ramp || WOOD;
    const shape = (m) => (X, Y) => {
      if (Y < y + rr) { const dx = X - cx, dy = Y - (y + rr); return dx * dx + dy * dy <= (rr + m) * (rr + m); }
      return X >= x - m && X <= x + w - 1 + m && Y <= y + h - 1;
    };
    const outer = shape(3), inner = shape(0), tex = planks(r, 6, true, 0.55);
    part(() => {
      area(x - 3, y - 3, x + w + 2, y + h - 1, (X, Y) => {
        if (inner(X, Y)) return (Y < y + 4 || X < x + 2) ? r[1] : tex(X - x + 1, Y);
        return outer(X, Y) ? stones(STONE, 7, 6, 0.7)(X, Y) : 0;
      });
      for (const by of [y + rr + 2, y + h - 9]) {
        rect(x + 1, by, w - 2, 3, IRON[2]); rect(x + 1, by, w - 2, 1, IRON[4]);
        for (let i = x + 3; i < x + w - 2; i += 5) px(i, by + 1, IRON[0]);
      }
      oval(x + w - 6, y + h * 0.58, 2, 2, GILT[3]); px(x + w - 7, Math.round(y + h * 0.58) - 1, GILT[5]);
    });
  }
  // 煙や湯気のかたまり
  function puff(x, y, r, ramp, edge) {
    if (r < 1) return;
    part(() => {
      const rp = ramp || [STONE[3], STONE[4], STONE[5], STONE[6], WHITE];
      oval(x, y, r, r * 0.9, ball(x, y, r + 1, r + 1, rp));
      if (r > 3) oval(x - r * 0.55, y + r * 0.3, r * 0.6, r * 0.55, ball(x - r * 0.55, y + r * 0.3, r * 0.8, r * 0.8, rp));
    }, edge || rgb("#57506a"));
  }
  // 回る車輪
  function wheel(cx, cy, r, a) {
    part(() => {
      oval(cx, cy, r, r, ball(cx - 1, cy - 1, r + 2, r + 2, [IRON[0], IRON[1], IRON[1], IRON[2], IRON[3]]));
      for (let i = 0; i < 16; i++) {
        const q = a + i * TAU / 16;
        line(cx + Math.cos(q) * (r - 3), cy + Math.sin(q) * (r - 3), cx + Math.cos(q) * r, cy + Math.sin(q) * r, IRON[0]);
      }
      const h = r * 0.6;
      oval(cx, cy, h, h, ball(cx, cy, h + 1, h + 1, STONE.slice(2)));
      for (let i = 0; i < 5; i++) {
        const q = a + i * TAU / 5;
        oval(cx + Math.cos(q) * h * 0.55, cy + Math.sin(q) * h * 0.55, h * 0.2, h * 0.2, IRON[1]);
      }
      oval(cx, cy, h * 0.24, h * 0.24, STONE[6]);
      px(cx - 1, cy - 1, WHITE);
    });
  }

  const WATER = COOL.slice(0, 6);
  const CX = 82, RIM = 101;

  // 円筒に沿って曲がる石積み
  function wellStone(x, y) {
    const u = (x - CX) / 41, k = Math.sqrt(Math.max(0, 1 - u * u));
    const yy = y - k * 10, a = Math.asin(Math.max(-1, Math.min(1, u)));
    const row = Math.floor((yy - 100) / 9), s = a * 6.4 + (row & 1) * 0.5 + 20, col = Math.floor(s);
    const lx = (s - col) * 6.4 * k, ly = mod(yy - 100, 9);
    const light = 0.62 - u * 0.3 + (u < -0.82 ? -0.14 : 0);
    if (ly < 1.3 || lx < 1.2) return pick(STONE, light - 0.46, x, y);
    let t = light + (hash(col, row) - 0.5) * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.24;
    if (ly < 2.6 || lx < 2.4) t += 0.18;
    if (ly > 7.8) t -= 0.18;
    if (row >= 2 && noise(x * 0.17, y * 0.2) > 0.62) return pick(LEAF, t - 0.1, x, y);
    return pick(STONE, t, x, y);
  }
  const back = layer(() => {
    ground(CX, 139, 68, 11);
    part(() => {
      area(CX - 41, RIM, CX + 41, 147, (x, y) => {
        const u = (x - CX) / 41.4;
        return u * u > 1 || y > 134 + Math.sqrt(1 - u * u) * 10 ? 0 : wellStone(x, y);
      });
    });
    // 井戸の縁石
    part(() => {
      oval(CX, RIM, 45, 13, (x, y) => {
        const u = (x - CX) / 45, v = (y - RIM) / 13, a = Math.atan2(v, u);
        const s = (a + Math.PI) * 14 / TAU, col = Math.floor(s);
        if (s - col < 0.09) return STONE[2];
        return pick(STONE, 0.78 - u * 0.2 - v * 0.08 + (hash(col, 3) - 0.5) * 0.26 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.2, x, y);
      });
      area(CX - 45, RIM, CX + 45, RIM + 19, (x, y) => {
        const u = (x - CX) / 45.4, e = RIM + Math.sqrt(Math.max(0, 1 - u * u)) * 13;
        if (y <= e || y > e + 5) return 0;
        const s = (Math.atan2((e - RIM) / 13, u) + Math.PI) * 14 / TAU;
        return s - Math.floor(s) < 0.09 ? STONE[1] : pick(STONE, 0.45 - u * 0.25 - (y - e) * 0.03, x, y);
      });
    });
    // 支柱
    for (const x of [39, 118]) {
      part(() => {
        area(x, 44, x + 7, 100, (X, Y) => (X === x + 3 && noise(Y * 0.2, x) > 0.45) ? WOOD[1] : pick(WOOD, 0.82 - (X - x) / 8 * 0.62 + (noise(X * 0.9, Y * 0.12) - 0.5) * 0.34, X, Y));
        rect(x - 2, 96, 12, 8, DARKWOOD[3]); rect(x - 2, 96, 12, 2, DARKWOOD[5]);
      });
    }
    part(() => { line(48, 66, 60, 52, WOOD[3], 4); line(116, 66, 104, 52, WOOD[2], 4); });
    // 滑車の軸
    part(() => {
      area(36, 57, 128, 63, (x, y) => pick(WOOD, 0.82 - (y - 57) / 7 * 0.6 + (noise(x * 0.1, y) - 0.5) * 0.3, x, y));
    });
  });
  const roof = layer(() => {
    part(() => {
      poly([[82, 15], [146, 50], [146, 55], [18, 55], [18, 50]], (x, y) => {
        const slope = 15 + Math.abs(x - 82) * 35 / 64;
        if (y < slope + 4) return pick(DARKWOOD, x < 82 ? 0.88 : 0.55, x, y);
        return tiles(WOOD, 10, 8, x < 82 ? 0.66 : 0.46)(x, y);
      });
      area(18, 50, 146, 55, (x, y) => pick(DARKWOOD, y === 50 ? 0.95 : y === 55 ? 0.1 : 0.55 - (x - 82) / 200 + (noise(x * 0.15, y) - 0.5) * 0.4, x, y));
      for (let x = 24; x <= 142; x += 17) { px(x, 52, IRON[0]); px(x, 51, DARKWOOD[5]); }
    });
    part(() => {
      oval(82, 15, 5, 5, ball(82, 15, 6, 6, GILT));
    });
    darken(41, 56, 82, 5);
  });
  const deco = layer(() => {
    tuft(24, 142); tuft(137, 141); tuft(52, 148); tuft(108, 149);
    flower(30, 145, rgb("#ff7a9c")); flower(132, 146, rgb("#fff0f6")); flower(122, 149, rgb("#8ab4ff"));
    part(() => {
      for (const s of [[22, 134, 7, 4], [142, 135, 6, 4]]) oval(s[0], s[1], s[2], s[3], ball(s[0], s[1], s[2] + 1, s[3] + 2, STONE.slice(1)));
    });
  });

  function scene(f) {
    stamp(back);
    // 水面と波紋
    part(() => {
      oval(CX, RIM, 34, 8.5, (x, y) => {
        const u = (x - CX) / 34, v = (y - RIM) / 8.5;
        if (v < -0.45 + u * u * 0.3) return STONE[0];
        const d = Math.hypot(u, v), s = Math.sin(d * 13 - f / 48 * TAU * 4);
        let t = 0.3 + v * 0.22 + (s > 0.7 ? 0.28 : 0);
        if (Math.abs(v - 0.45 - 0.1 * Math.sin(x * 0.2 + f / 48 * TAU * 2)) < 0.12 && u < -0.1) t = 0.9;
        return pick(WATER, t, x, y);
      });
    }, STONE[1]);
    const lift = wave(f, 1, 0);
    const by = Math.round(75 + lift * 6);
    // 縄と滑車
    part(() => {
      line(82, 66, 82, by - 9, GILT[2], 2);
      for (let y = 66; y < by - 9; y += 3) px(82 + ((y >> 1) & 1), y, GILT[4]);
    });
    part(() => {
      oval(82, 62, 8, 8, ball(82, 62, 9, 9, WOOD.slice(1)));
      for (let i = 0; i < 4; i++) {
        const a = lift * 2.4 + i * Math.PI / 4;
        line(82 - Math.cos(a) * 6, 62 - Math.sin(a) * 6, 82 + Math.cos(a) * 6, 62 + Math.sin(a) * 6, DARKWOOD[2]);
      }
      oval(82, 62, 2, 2, IRON[4]); px(81, 61, WHITE);
    });
    // 木桶
    part(() => { path([[72, by], [74, by - 6], [82, by - 10], [90, by - 6], [92, by]], IRON[3], 2); });
    part(() => {
      area(70, by, 94, by + 19, (x, y) => {
        const v = (y - by) / 19, hw = 12 - v * 3;
        const u = (x - 82) / hw;
        if (Math.abs(u) > 1) return 0;
        if (y === by + 4 || y === by + 5 || y === by + 14 || y === by + 15) return pick(IRON, y === by + 4 || y === by + 14 ? 0.95 - u * 0.4 : 0.4 - u * 0.3, x, y);
        const s = Math.asin(u) * 4.2 + 9;
        return pick(WOOD, 0.72 - u * 0.3 + (hash(Math.floor(s), 4) - 0.5) * 0.2 - (s - Math.floor(s) < 0.18 ? 0.34 : 0), x, y);
      });
      oval(82, by, 12, 3.4, (x, y) => pick(WOOD, 0.92 - (x - 70) / 40, x, y));
      oval(82, by, 9, 2, (x, y) => pick(WATER, 0.55 + 0.3 * Math.sin(x * 0.5 + f / 48 * TAU * 3), x, y));
    });
    stamp(roof);
    // クランクの取っ手
    const a = lift * 3.1 + 0.6;
    part(() => {
      const hx = 132 + Math.cos(a) * 3, hy = 60 + Math.sin(a) * 9;
      line(125, 60, 132, 60, IRON[3], 3);
      line(132, 60, hx, hy, IRON[3], 3);
      line(hx, hy, hx + 7, hy, WOOD[5], 3);
    });
    stamp(deco);
    // 落ちるしずくと水はね
    for (let i = 0; i < 2; i++) {
      const t = mod(f + i * 24, 24);
      const x = 76 + i * 12;
      const y = by + 20 + t * t * 0.07;
      if (y < RIM - 2) part(() => { rect(x, y, 2, 3, COOL[4]); px(x, y - 1, COOL[5]); px(x, y, WHITE); }, COOL[1]);
      else {
        const r = (t - 8) * 0.5 + 2;
        if (r > 0 && r < 8) { px(x - r, RIM, COOL[5]); px(x + r + 1, RIM, COOL[5]); px(x - r + 2, RIM - 2, WHITE); px(x + r - 1, RIM - 2, WHITE); }
      }
    }
    spark(64, 103, 5 * pulse(f, 4, 10, 13, 20), COOL[5], COOL[1]);
    spark(95, by + 3, 6 * pulse(f, 26, 32, 35, 42), COOL[6], COOL[1]);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    G = cur = main;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_village_well_hi;
},
function(){
const bld_windmill_white_hi = (() => {
  // 白い風車小屋　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let G = main, cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 色の並び（暗い順）
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const INK = rgb("#2a1730"), WHITE = rgb("#ffffff");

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
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, t, x, y) {
    const i = Math.floor(t * r.length + (bayer(x, y) - 0.5) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  function put(x, y, c) {
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) put(x, y, v);
  }
  function area(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    const flat = typeof fn !== "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = flat ? fn : fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w <= 0 || h <= 0) return;
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const a = rx + 0.35, b = ry + 0.35, flat = typeof c !== "function";
    area(cx - a, cy - b, cx + a, cy + b, (x, y) => {
      const u = (x - cx) / a, v = (y - cy) / b;
      return u * u + v * v > 1 ? 0 : flat ? c : c(x, y);
    });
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
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 1) px(x, y, c);
      else if (W === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (W - 1) / 2, (W - 1) / 2, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 局所座標 u,v で回転した形を塗る
  function rot(cx, cy, a, u0, u1, v0, v1, fn) {
    const c = Math.cos(a), s = Math.sin(a), xs = [], ys = [];
    for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) { xs.push(cx + u * c - v * s); ys.push(cy + u * s + v * c); }
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = dy * c - dx * s;
      return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : fn(u, v, x, y);
    });
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : t || 1, col = edge || INK;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = G;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { G[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { G[i] = col; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない絵は一度だけ描いて使い回す
  function layer(draw) {
    const buf = new Uint32Array(N * N), pg = G, pc = cur;
    G = cur = buf; draw(); G = pg; cur = pc;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col) };
  }
  function stamp(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0);
    for (let k = 0; k < s.i.length; k++) G[s.i[k] + d] = s.c[k];
  }
  // すでに描いた画素を暗くする／明るくする
  function darken(x, y, w, h) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const k = j * N + i, c = G[k];
      if (c) G[k] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
  }
  function lighten(k) {
    const c = G[k];
    if (c) G[k] = (0xff000000 | (((c >>> 1) & 0x007f7f7f) + 0x007f7f7f)) >>> 0;
  }
  // 斜めに走る照り返し
  function shine(x0, y0, w, h, pos, band) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const d = x - x0 + (y - y0) * 0.6 - pos;
      if (d >= 0 && d < (band || 4)) lighten(y * N + x);
    }
  }
  // 明暗の塗り方
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y);
    };
  }
  function cyl(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0.05, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.65) * 1.15)), x, y);
  }
  function vg(y0, y1, r) { return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1), x, y); }
  // 瓦：段の重なり、丸い下端、一枚ごとの色むら
  function tiles(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1), col = Math.floor(sx / w);
      const u = (sx - col * w) / (w - 1) * 2 - 1, v = (y - row * h) / (h - 1);
      let t = base + (hash(col, row) - 0.5) * 0.24 + 0.14 - v * 0.2 - u * 0.07;
      if (v > 1 - u * u * 0.4 - 0.05) t -= 0.36;
      else if (sx - col * w === 0) t -= 0.24;
      else if (v > 0.45 && u < 0 && u > -0.6) t += 0.14;
      return pick(r, t, x, y);
    };
  }
  // 石積み：目地、面取りの光と影、ざらつき
  function stones(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1) + Math.floor(hash(row, 5) * 3), col = Math.floor(sx / w);
      const lx = sx - col * w, ly = y - row * h;
      if (lx === 0 || ly === 0) return pick(r, base - 0.45, x, y);
      let t = base + (hash(col, row) - 0.5) * 0.34 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.24;
      if (ly === 1 || lx === 1) t += 0.2;
      if (ly === h - 1 || lx === w - 1) t -= 0.18;
      return pick(r, t, x, y);
    };
  }
  // 板張り：継ぎ目と木目。vert が真なら縦板
  function planks(r, w, vert, base) {
    return (x, y) => {
      const a = vert ? x : y, b = vert ? y : x, n = Math.floor(a / w), l = a - n * w;
      if (l === 0) return pick(r, base - 0.42, x, y);
      let t = base + (hash(n, 9) - 0.5) * 0.18 + (noise(a * 0.9, b * 0.12 + n * 7) - 0.5) * 0.36;
      if (l === 1) t += 0.18;
      if (l === w - 1) t -= 0.12;
      if (noise(a * 0.45 + 31, b * 0.3) > 0.8) t -= 0.16;
      return pick(r, t, x, y);
    };
  }
  // 十字のきらめき
  function spark(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, WHITE);
      if (r > 4) { rect(x - 1, y - 1, 3, 3, WHITE); line(x - 2, y, x + 2, y, WHITE); line(x, y - 2, x, y + 2, WHITE); }
    }, e);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 周期 48 コマの波。k は 1 周のうちの往復回数
  function wave(f, k, ph) { return Math.sin(f / 48 * TAU * k + (ph || 0)); }
  function mod(a, b) { return ((a % b) + b) % b; }
  const WOOD = R("351820 562822 763a24 98502a b96e34 d69048 ecb466");
  const DARKWOOD = R("24101c 3a1b22 522a28 6c3a2e 885036 a46a40");
  const STONE = R("332d48 4e4762 6c667c 8b8695 aaa7b0 c9c6ca e6e3df");
  const PLASTER = R("8d6e74 b09286 cfb59c e8d2b0 f8e8c8 fffaea");
  const REDROOF = R("440c22 6c142a 96222e bc3432 dc503a f07a50 fca478");
  const LEAF = R("0e3230 17503a 22703e 3c9440 68b844 9cd654 ccee78");
  const WARM = R("8a3408 bc5a0a e88614 fcb028 ffd450 fff094 fffde0");
  const COOL = R("18305e 264e8e 3874bc 569edc 8ccaf0 c8ecfc ffffff");
  const IRON = R("14101e 262234 3c384c 585468 767286");
  const GILT = R("6e3c0c a86a10 dc9c1c f8c83c ffe87c fffbd0");

  // 草地と土の台座
  function ground(cx, cy, rx, ry, top, side) {
    const g = top || LEAF, s = side || DARKWOOD;
    part(() => {
      oval(cx, cy + 5, rx, ry, (x, y) => pick(s, 0.6 - (x - cx) / rx * 0.25 + (noise(x * 0.3, y * 0.5) - 0.5) * 0.6, x, y));
      oval(cx, cy, rx, ry, (x, y) => {
        const v = (y - cy) / ry, u = (x - cx) / rx;
        let t = 0.6 - u * 0.12 + v * 0.1 + (noise(x * 0.22, y * 0.4) - 0.5) * 0.34;
        if (hash(x >> 1, y >> 1) > 0.9) t += 0.2;
        else if (hash(x, y >> 1) < 0.08) t -= 0.2;
        return pick(g, t, x, y);
      });
    });
  }
  function tuft(x, y, ramp) {
    const g = ramp || LEAF;
    part(() => {
      line(x, y, x - 4, y - 6, g[3]);
      line(x + 1, y, x, y - 9, g[4], 2);
      line(x + 2, y, x + 6, y - 6, g[3]);
      line(x - 1, y, x - 2, y - 4, g[5]);
      line(x + 3, y, x + 4, y - 4, g[5]);
      rect(x - 3, y, 9, 2, g[2]);
    });
  }
  function flower(x, y, c) {
    part(() => {
      rect(x - 1, y - 3, 3, 7, c); rect(x - 3, y - 1, 7, 3, c);
      rect(x - 1, y - 1, 3, 3, GILT[4]); px(x - 1, y - 1, WHITE);
    });
  }
  // 葉のかたまりを重ねた植え込み
  function bush(x, y, r) {
    part(() => {
      const balls = [[-r * 0.8, r * 0.15, r * 0.72], [r * 0.8, r * 0.2, r * 0.68], [0, -r * 0.3, r], [-r * 0.2, r * 0.3, r * 0.75]];
      for (const b of balls) {
        const bx = x + b[0], by = y + b[1], br = b[2];
        oval(bx, by, br, br, (X, Y) => {
          const u = (X - bx) / br, v = (Y - by) / br;
          let t = 0.52 - u * 0.24 - v * 0.34 + (noise(X * 0.55, Y * 0.55) - 0.5) * 0.55;
          if (u * u + v * v > 0.75 && u + v > 0.3) t -= 0.16;
          return pick(LEAF, t, X, Y);
        });
      }
    });
  }
  // 木枠の窓。glass は暗い順の色、arch でアーチ形
  function pane(x, y, w, h, glass, frame, arch) {
    const cx = x + (w - 1) / 2, rr = w / 2;
    const inShape = (X, Y, m) => {
      if (X < x - m || X > x + w - 1 + m || Y > y + h - 1 + m) return false;
      if (arch && Y < y + rr) { const dx = X - cx, dy = Y - (y + rr); return dx * dx + dy * dy <= (rr + m) * (rr + m); }
      return Y >= y - m;
    };
    part(() => {
      area(x - 3, y - 3, x + w + 2, y + h + 2, (X, Y) => {
        if (inShape(X, Y, 0)) {
          let t = 0.78 - (Y - y) / h * 0.42 - (X - x) / w * 0.2;
          const d = (X - x) + (Y - y) * 0.7;
          if ((d > w * 0.3 && d < w * 0.5) || (d > w * 0.66 && d < w * 0.74)) t += 0.22;
          if (Y < y + 2 || X < x + 2) t -= 0.3;
          return pick(glass, t, X, Y);
        }
        if (inShape(X, Y, 3)) return pick(frame || WOOD, 0.7 - (X - x) / w * 0.3 - (inShape(X, Y, 1.5) ? 0.35 : 0), X, Y);
        return 0;
      });
      const f = frame || WOOD;
      rect(Math.round(cx) - 1, y, 2, h, f[4]);
      rect(x, y + Math.round(h * 0.5), w, 2, f[4]);
      rect(x - 4, y + h + 2, w + 8, 3, f[5]);
      rect(x - 4, y + h + 4, w + 8, 1, f[2]);
    });
  }
  // 板張りの扉（上部アーチ）
  function door(x, y, w, h, ramp) {
    const cx = x + (w - 1) / 2, rr = w / 2, r = ramp || WOOD;
    const shape = (m) => (X, Y) => {
      if (Y < y + rr) { const dx = X - cx, dy = Y - (y + rr); return dx * dx + dy * dy <= (rr + m) * (rr + m); }
      return X >= x - m && X <= x + w - 1 + m && Y <= y + h - 1;
    };
    const outer = shape(3), inner = shape(0), tex = planks(r, 6, true, 0.55);
    part(() => {
      area(x - 3, y - 3, x + w + 2, y + h - 1, (X, Y) => {
        if (inner(X, Y)) return (Y < y + 4 || X < x + 2) ? r[1] : tex(X - x + 1, Y);
        return outer(X, Y) ? stones(STONE, 7, 6, 0.7)(X, Y) : 0;
      });
      for (const by of [y + rr + 2, y + h - 9]) {
        rect(x + 1, by, w - 2, 3, IRON[2]); rect(x + 1, by, w - 2, 1, IRON[4]);
        for (let i = x + 3; i < x + w - 2; i += 5) px(i, by + 1, IRON[0]);
      }
      oval(x + w - 6, y + h * 0.58, 2, 2, GILT[3]); px(x + w - 7, Math.round(y + h * 0.58) - 1, GILT[5]);
    });
  }
  // 煙や湯気のかたまり
  function puff(x, y, r, ramp, edge) {
    if (r < 1) return;
    part(() => {
      const rp = ramp || [STONE[3], STONE[4], STONE[5], STONE[6], WHITE];
      oval(x, y, r, r * 0.9, ball(x, y, r + 1, r + 1, rp));
      if (r > 3) oval(x - r * 0.55, y + r * 0.3, r * 0.6, r * 0.55, ball(x - r * 0.55, y + r * 0.3, r * 0.8, r * 0.8, rp));
    }, edge || rgb("#57506a"));
  }
  // 回る車輪
  function wheel(cx, cy, r, a) {
    part(() => {
      oval(cx, cy, r, r, ball(cx - 1, cy - 1, r + 2, r + 2, [IRON[0], IRON[1], IRON[1], IRON[2], IRON[3]]));
      for (let i = 0; i < 16; i++) {
        const q = a + i * TAU / 16;
        line(cx + Math.cos(q) * (r - 3), cy + Math.sin(q) * (r - 3), cx + Math.cos(q) * r, cy + Math.sin(q) * r, IRON[0]);
      }
      const h = r * 0.6;
      oval(cx, cy, h, h, ball(cx, cy, h + 1, h + 1, STONE.slice(2)));
      for (let i = 0; i < 5; i++) {
        const q = a + i * TAU / 5;
        oval(cx + Math.cos(q) * h * 0.55, cy + Math.sin(q) * h * 0.55, h * 0.2, h * 0.2, IRON[1]);
      }
      oval(cx, cy, h * 0.24, h * 0.24, STONE[6]);
      px(cx - 1, cy - 1, WHITE);
    });
  }

  const WALL = R("6f6488 978ca6 bdb2c0 ddd3d2 f2eae0 fffcf2");
  const CX = 82, HY = 62;

  const base = layer(() => {
    ground(CX, 138, 62, 9);
    // 漆喰の円塔
    part(() => {
      area(46, 60, 118, 143, (x, y) => {
        const hw = 21 + (y - 60) * 0.155, u = (x - CX) / hw;
        if (Math.abs(u) > 1 || y > 137 + Math.sqrt(Math.max(0, 1 - u * u)) * 6) return 0;
        let t = 0.74 - u * 0.36 - (u < -0.86 ? 0.14 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.12 : 0);
        if (y > 129) return stones(STONE, 11, 7, 0.68 - u * 0.3)(x, y);
        if (y === 128 || y === 129) t -= 0.3;
        // 漆喰がはがれて見えるれんが
        for (const b of [[66, 74, 7], [100, 108, 8], [62, 118, 6]]) {
          const d = Math.hypot((x - b[0]) / 1.3, y - b[1]) + (noise(x * 0.4, y * 0.4) - 0.5) * 5;
          if (d < b[2]) return stones(REDROOF, 8, 5, 0.8 - u * 0.2)(x, y);
          if (d < b[2] + 1.2) t -= 0.22;
        }
        return pick(WALL, t, x, y);
      });
    });
    // 軒下の胴木
    part(() => {
      area(58, 61, 106, 66, (x, y) => pick(WOOD, 0.8 - (x - 58) / 70 - (y - 61) * 0.07, x, y));
    });
    darken(60, 67, 46, 4);
    pane(64, 92, 9, 14, WARM, WOOD, true);
    pane(93, 82, 8, 12, WARM, WOOD, true);
    door(72, 112, 21, 31);
    // 赤い円すい屋根
    part(() => {
      area(50, 24, 114, 63, (x, y) => {
        const v = (y - 26) / 36;
        if (v < 0) return 0;
        const hw = 4 + Math.pow(v, 0.78) * 28, u = (x - CX) / hw;
        if (Math.abs(u) > 1 || y > 58 + Math.sqrt(Math.max(0, 1 - u * u)) * 5) return 0;
        const bend = y - Math.sqrt(1 - u * u) * 4;
        return tiles(REDROOF, 9, 7, 0.62 - u * 0.34)(Math.round(CX + Math.asin(u) * hw * 0.8), Math.round(bend) + 3);
      });
      line(58, 61, 70, 64, GILT[2], 2); line(70, 64, 94, 64, GILT[3], 2); line(94, 64, 106, 61, GILT[1], 2);
    });
    part(() => { oval(CX, 25, 4, 4, ball(CX, 25, 5, 5, GILT)); });
    bush(38, 134, 10); bush(126, 136, 9);
    // 木の柵
    part(() => {
      rect(16, 136, 26, 3, WOOD[4]); rect(16, 139, 26, 1, WOOD[2]);
      for (let x = 17; x < 42; x += 8) { rect(x, 130, 4, 17, WOOD[5]); rect(x + 3, 130, 1, 17, WOOD[2]); px(x, 130, 0); }
    });
    tuft(52, 145); tuft(112, 146); tuft(144, 141);
    flower(60, 146, rgb("#ff8fb0")); flower(103, 146, rgb("#fff0f6")); flower(136, 146, rgb("#ffd23a")); flower(46, 142, rgb("#8ab4ff"));
  });

  // 格子の羽根。u は軸方向、v は帆の幅方向
  function blade(a) {
    part(() => {
      rot(CX, HY, a, 0, 52, -3, 17, (u, v, x, y) => {
        const lightSide = Math.cos(a - 2.3);
        if (v >= -2.4 && v <= 2.4) return pick(WOOD, 0.62 - v * 0.09 + lightSide * 0.18, x, y);
        if (u < 13 || v < 0) return 0;
        const frame = u < 15.6 || u > 49.4 || v > 14.4;
        const bar = mod(u - 14, 9.6) < 1.7 || Math.abs(v - 9) < 0.9;
        if (frame) return pick(WOOD, 0.82 + lightSide * 0.14 - (u > 49.4 || v > 14.4 ? 0.14 : 0), x, y);
        if (bar) return pick(WOOD, 0.5 + lightSide * 0.14, x, y);
        const shade = mod(u - 14, 9.6) < 3.4 ? -0.18 : mod(u - 14, 9.6) > 7.4 ? 0.12 : 0;
        return pick(PLASTER, 0.68 + lightSide * 0.14 + shade + (noise(u * 0.8, v * 0.8) - 0.5) * 0.14, x, y);
      });
    });
  }

  function scene(f) {
    stamp(base);
    const a0 = f / 48 * Math.PI / 2 + 0.36;
    for (let i = 0; i < 4; i++) blade(a0 + i * Math.PI / 2);
    part(() => {
      oval(CX, HY, 9, 9, ball(CX, HY, 10, 10, DARKWOOD));
      oval(CX, HY, 4, 4, ball(CX, HY, 5, 5, GILT));
      for (let i = 0; i < 4; i++) {
        const a = a0 + i * Math.PI / 2 + Math.PI / 4;
        px(CX + Math.cos(a) * 6.5, HY + Math.sin(a) * 6.5, IRON[4]);
      }
    });
    // 窓の灯りの揺れと蝶
    if (mod(f, 12) < 6) { rect(66, 96, 2, 2, WARM[6]); rect(95, 86, 2, 2, WARM[6]); }
    for (let i = 0; i < 2; i++) {
      const bx = (i ? 134 : 28) + 7 * wave(f, 1, i * 3), by = (i ? 112 : 106) + 5 * wave(f, 2, i);
      const w = 1 + 3 * Math.abs(wave(f, 8, i));
      part(() => {
        const c = i ? rgb("#fff08c") : rgb("#ffffff");
        oval(bx - w, by - 1, w, 3, c); oval(bx + w, by - 1, w, 3, c);
        rect(bx, by - 2, 1, 6, INK);
      });
    }
    spark(CX - 1, 23, 7 * pulse(f, 20, 26, 29, 36), GILT[4], GILT[0]);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    G = cur = main;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_windmill_white_hi;
},
function(){
const bld_wooden_barn_hi = (() => {
  // 赤い牧場小屋　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let G = main, cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 色の並び（暗い順）
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const INK = rgb("#2a1730"), WHITE = rgb("#ffffff");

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
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, t, x, y) {
    const i = Math.floor(t * r.length + (bayer(x, y) - 0.5) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  function put(x, y, c) {
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) put(x, y, v);
  }
  function area(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    const flat = typeof fn !== "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = flat ? fn : fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w <= 0 || h <= 0) return;
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const a = rx + 0.35, b = ry + 0.35, flat = typeof c !== "function";
    area(cx - a, cy - b, cx + a, cy + b, (x, y) => {
      const u = (x - cx) / a, v = (y - cy) / b;
      return u * u + v * v > 1 ? 0 : flat ? c : c(x, y);
    });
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
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 1) px(x, y, c);
      else if (W === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (W - 1) / 2, (W - 1) / 2, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 局所座標 u,v で回転した形を塗る
  function rot(cx, cy, a, u0, u1, v0, v1, fn) {
    const c = Math.cos(a), s = Math.sin(a), xs = [], ys = [];
    for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) { xs.push(cx + u * c - v * s); ys.push(cy + u * s + v * c); }
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = dy * c - dx * s;
      return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : fn(u, v, x, y);
    });
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : t || 1, col = edge || INK;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = G;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { G[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { G[i] = col; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない絵は一度だけ描いて使い回す
  function layer(draw) {
    const buf = new Uint32Array(N * N), pg = G, pc = cur;
    G = cur = buf; draw(); G = pg; cur = pc;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col) };
  }
  function stamp(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0);
    for (let k = 0; k < s.i.length; k++) G[s.i[k] + d] = s.c[k];
  }
  // すでに描いた画素を暗くする／明るくする
  function darken(x, y, w, h) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const k = j * N + i, c = G[k];
      if (c) G[k] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
  }
  function lighten(k) {
    const c = G[k];
    if (c) G[k] = (0xff000000 | (((c >>> 1) & 0x007f7f7f) + 0x007f7f7f)) >>> 0;
  }
  // 斜めに走る照り返し
  function shine(x0, y0, w, h, pos, band) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const d = x - x0 + (y - y0) * 0.6 - pos;
      if (d >= 0 && d < (band || 4)) lighten(y * N + x);
    }
  }
  // 明暗の塗り方
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y);
    };
  }
  function cyl(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0.05, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.65) * 1.15)), x, y);
  }
  function vg(y0, y1, r) { return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1), x, y); }
  // 瓦：段の重なり、丸い下端、一枚ごとの色むら
  function tiles(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1), col = Math.floor(sx / w);
      const u = (sx - col * w) / (w - 1) * 2 - 1, v = (y - row * h) / (h - 1);
      let t = base + (hash(col, row) - 0.5) * 0.24 + 0.14 - v * 0.2 - u * 0.07;
      if (v > 1 - u * u * 0.4 - 0.05) t -= 0.36;
      else if (sx - col * w === 0) t -= 0.24;
      else if (v > 0.45 && u < 0 && u > -0.6) t += 0.14;
      return pick(r, t, x, y);
    };
  }
  // 石積み：目地、面取りの光と影、ざらつき
  function stones(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1) + Math.floor(hash(row, 5) * 3), col = Math.floor(sx / w);
      const lx = sx - col * w, ly = y - row * h;
      if (lx === 0 || ly === 0) return pick(r, base - 0.45, x, y);
      let t = base + (hash(col, row) - 0.5) * 0.34 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.24;
      if (ly === 1 || lx === 1) t += 0.2;
      if (ly === h - 1 || lx === w - 1) t -= 0.18;
      return pick(r, t, x, y);
    };
  }
  // 板張り：継ぎ目と木目。vert が真なら縦板
  function planks(r, w, vert, base) {
    return (x, y) => {
      const a = vert ? x : y, b = vert ? y : x, n = Math.floor(a / w), l = a - n * w;
      if (l === 0) return pick(r, base - 0.42, x, y);
      let t = base + (hash(n, 9) - 0.5) * 0.18 + (noise(a * 0.9, b * 0.12 + n * 7) - 0.5) * 0.36;
      if (l === 1) t += 0.18;
      if (l === w - 1) t -= 0.12;
      if (noise(a * 0.45 + 31, b * 0.3) > 0.8) t -= 0.16;
      return pick(r, t, x, y);
    };
  }
  // 十字のきらめき
  function spark(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, WHITE);
      if (r > 4) { rect(x - 1, y - 1, 3, 3, WHITE); line(x - 2, y, x + 2, y, WHITE); line(x, y - 2, x, y + 2, WHITE); }
    }, e);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 周期 48 コマの波。k は 1 周のうちの往復回数
  function wave(f, k, ph) { return Math.sin(f / 48 * TAU * k + (ph || 0)); }
  function mod(a, b) { return ((a % b) + b) % b; }
  const WOOD = R("351820 562822 763a24 98502a b96e34 d69048 ecb466");
  const DARKWOOD = R("24101c 3a1b22 522a28 6c3a2e 885036 a46a40");
  const STONE = R("332d48 4e4762 6c667c 8b8695 aaa7b0 c9c6ca e6e3df");
  const PLASTER = R("8d6e74 b09286 cfb59c e8d2b0 f8e8c8 fffaea");
  const REDROOF = R("440c22 6c142a 96222e bc3432 dc503a f07a50 fca478");
  const LEAF = R("0e3230 17503a 22703e 3c9440 68b844 9cd654 ccee78");
  const WARM = R("8a3408 bc5a0a e88614 fcb028 ffd450 fff094 fffde0");
  const COOL = R("18305e 264e8e 3874bc 569edc 8ccaf0 c8ecfc ffffff");
  const IRON = R("14101e 262234 3c384c 585468 767286");
  const GILT = R("6e3c0c a86a10 dc9c1c f8c83c ffe87c fffbd0");

  // 草地と土の台座
  function ground(cx, cy, rx, ry, top, side) {
    const g = top || LEAF, s = side || DARKWOOD;
    part(() => {
      oval(cx, cy + 5, rx, ry, (x, y) => pick(s, 0.6 - (x - cx) / rx * 0.25 + (noise(x * 0.3, y * 0.5) - 0.5) * 0.6, x, y));
      oval(cx, cy, rx, ry, (x, y) => {
        const v = (y - cy) / ry, u = (x - cx) / rx;
        let t = 0.6 - u * 0.12 + v * 0.1 + (noise(x * 0.22, y * 0.4) - 0.5) * 0.34;
        if (hash(x >> 1, y >> 1) > 0.9) t += 0.2;
        else if (hash(x, y >> 1) < 0.08) t -= 0.2;
        return pick(g, t, x, y);
      });
    });
  }
  function tuft(x, y, ramp) {
    const g = ramp || LEAF;
    part(() => {
      line(x, y, x - 4, y - 6, g[3]);
      line(x + 1, y, x, y - 9, g[4], 2);
      line(x + 2, y, x + 6, y - 6, g[3]);
      line(x - 1, y, x - 2, y - 4, g[5]);
      line(x + 3, y, x + 4, y - 4, g[5]);
      rect(x - 3, y, 9, 2, g[2]);
    });
  }
  function flower(x, y, c) {
    part(() => {
      rect(x - 1, y - 3, 3, 7, c); rect(x - 3, y - 1, 7, 3, c);
      rect(x - 1, y - 1, 3, 3, GILT[4]); px(x - 1, y - 1, WHITE);
    });
  }
  // 葉のかたまりを重ねた植え込み
  function bush(x, y, r) {
    part(() => {
      const balls = [[-r * 0.8, r * 0.15, r * 0.72], [r * 0.8, r * 0.2, r * 0.68], [0, -r * 0.3, r], [-r * 0.2, r * 0.3, r * 0.75]];
      for (const b of balls) {
        const bx = x + b[0], by = y + b[1], br = b[2];
        oval(bx, by, br, br, (X, Y) => {
          const u = (X - bx) / br, v = (Y - by) / br;
          let t = 0.52 - u * 0.24 - v * 0.34 + (noise(X * 0.55, Y * 0.55) - 0.5) * 0.55;
          if (u * u + v * v > 0.75 && u + v > 0.3) t -= 0.16;
          return pick(LEAF, t, X, Y);
        });
      }
    });
  }
  // 木枠の窓。glass は暗い順の色、arch でアーチ形
  function pane(x, y, w, h, glass, frame, arch) {
    const cx = x + (w - 1) / 2, rr = w / 2;
    const inShape = (X, Y, m) => {
      if (X < x - m || X > x + w - 1 + m || Y > y + h - 1 + m) return false;
      if (arch && Y < y + rr) { const dx = X - cx, dy = Y - (y + rr); return dx * dx + dy * dy <= (rr + m) * (rr + m); }
      return Y >= y - m;
    };
    part(() => {
      area(x - 3, y - 3, x + w + 2, y + h + 2, (X, Y) => {
        if (inShape(X, Y, 0)) {
          let t = 0.78 - (Y - y) / h * 0.42 - (X - x) / w * 0.2;
          const d = (X - x) + (Y - y) * 0.7;
          if ((d > w * 0.3 && d < w * 0.5) || (d > w * 0.66 && d < w * 0.74)) t += 0.22;
          if (Y < y + 2 || X < x + 2) t -= 0.3;
          return pick(glass, t, X, Y);
        }
        if (inShape(X, Y, 3)) return pick(frame || WOOD, 0.7 - (X - x) / w * 0.3 - (inShape(X, Y, 1.5) ? 0.35 : 0), X, Y);
        return 0;
      });
      const f = frame || WOOD;
      rect(Math.round(cx) - 1, y, 2, h, f[4]);
      rect(x, y + Math.round(h * 0.5), w, 2, f[4]);
      rect(x - 4, y + h + 2, w + 8, 3, f[5]);
      rect(x - 4, y + h + 4, w + 8, 1, f[2]);
    });
  }
  // 板張りの扉（上部アーチ）
  function door(x, y, w, h, ramp) {
    const cx = x + (w - 1) / 2, rr = w / 2, r = ramp || WOOD;
    const shape = (m) => (X, Y) => {
      if (Y < y + rr) { const dx = X - cx, dy = Y - (y + rr); return dx * dx + dy * dy <= (rr + m) * (rr + m); }
      return X >= x - m && X <= x + w - 1 + m && Y <= y + h - 1;
    };
    const outer = shape(3), inner = shape(0), tex = planks(r, 6, true, 0.55);
    part(() => {
      area(x - 3, y - 3, x + w + 2, y + h - 1, (X, Y) => {
        if (inner(X, Y)) return (Y < y + 4 || X < x + 2) ? r[1] : tex(X - x + 1, Y);
        return outer(X, Y) ? stones(STONE, 7, 6, 0.7)(X, Y) : 0;
      });
      for (const by of [y + rr + 2, y + h - 9]) {
        rect(x + 1, by, w - 2, 3, IRON[2]); rect(x + 1, by, w - 2, 1, IRON[4]);
        for (let i = x + 3; i < x + w - 2; i += 5) px(i, by + 1, IRON[0]);
      }
      oval(x + w - 6, y + h * 0.58, 2, 2, GILT[3]); px(x + w - 7, Math.round(y + h * 0.58) - 1, GILT[5]);
    });
  }
  // 煙や湯気のかたまり
  function puff(x, y, r, ramp, edge) {
    if (r < 1) return;
    part(() => {
      const rp = ramp || [STONE[3], STONE[4], STONE[5], STONE[6], WHITE];
      oval(x, y, r, r * 0.9, ball(x, y, r + 1, r + 1, rp));
      if (r > 3) oval(x - r * 0.55, y + r * 0.3, r * 0.6, r * 0.55, ball(x - r * 0.55, y + r * 0.3, r * 0.8, r * 0.8, rp));
    }, edge || rgb("#57506a"));
  }
  // 回る車輪
  function wheel(cx, cy, r, a) {
    part(() => {
      oval(cx, cy, r, r, ball(cx - 1, cy - 1, r + 2, r + 2, [IRON[0], IRON[1], IRON[1], IRON[2], IRON[3]]));
      for (let i = 0; i < 16; i++) {
        const q = a + i * TAU / 16;
        line(cx + Math.cos(q) * (r - 3), cy + Math.sin(q) * (r - 3), cx + Math.cos(q) * r, cy + Math.sin(q) * r, IRON[0]);
      }
      const h = r * 0.6;
      oval(cx, cy, h, h, ball(cx, cy, h + 1, h + 1, STONE.slice(2)));
      for (let i = 0; i < 5; i++) {
        const q = a + i * TAU / 5;
        oval(cx + Math.cos(q) * h * 0.55, cy + Math.sin(q) * h * 0.55, h * 0.2, h * 0.2, IRON[1]);
      }
      oval(cx, cy, h * 0.24, h * 0.24, STONE[6]);
      px(cx - 1, cy - 1, WHITE);
    });
  }

  const BARN = R("3f0a1c 62101f 8a1a22 b02a28 ce4030 e4603c f4885a");
  const SHINGLE = R("1e1426 33202e 4a2e36 643e3e 82524a a06c58");
  const TRIM = R("8a7a96 bcb0c0 e4dcda fbf6ea ffffff");
  const HAY = R("7a4a10 a87018 d49a24 f0c038 ffdf68 fff2a8");
  const CX = 82;
  const WALL = [[30, 143], [30, 76], [42, 50], [62, 36], [82, 31], [102, 36], [122, 50], [134, 76], [134, 143]];
  const EDGEPTS = [[19, 82], [34, 47], [57, 29], [82, 22], [107, 29], [130, 47], [145, 82]];

  function hayTex(x, y) {
    const s = noise(x * 1.1 + y * 0.45, y * 0.35) - 0.5, t = noise(x * 0.4 - y * 0.9, x * 0.3) - 0.5;
    return pick(HAY, 0.6 + s * 0.8 + t * 0.5, x, y);
  }
  function trim(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, TRIM[2], w);
    line(x0, y0 - 1, x1, y1 - 1, TRIM[4]);
  }
  const base = layer(() => {
    ground(CX, 138, 69, 9);
    part(() => {
      poly(WALL, planks(BARN, 8, true, 0.56));
      for (let y = 37; y < 143; y++) for (let x = 30; x < 135; x++) {
        const k = y * N + x;
        if (cur[k] && x > 112) cur[k] = (cur[k] - ((cur[k] >>> 2) & 0x003f3f3f)) >>> 0;
      }
    });
    for (let x = 34; x < 134; x += 8) { px(x + 2, 80, IRON[3]); px(x + 2, 137, IRON[3]); }
    // 腰折れ屋根
    part(() => {
      const outer = EDGEPTS, inner = [[134, 80], [122, 52], [103, 39], [82, 33], [61, 39], [42, 52], [30, 80]];
      poly(outer.concat(inner), (x, y) => tiles(SHINGLE, 9, 6, x < 70 ? 0.72 : x < 100 ? 0.6 : 0.46)(x, y));
    });
    part(() => {
      for (let i = 0; i + 1 < EDGEPTS.length; i++) line(EDGEPTS[i][0], EDGEPTS[i][1], EDGEPTS[i + 1][0], EDGEPTS[i + 1][1], SHINGLE[i < 3 ? 5 : 3], 3);
      const inner = [[30, 79], [42, 52], [61, 39], [82, 33], [103, 39], [122, 52], [134, 79]];
      for (let i = 0; i + 1 < inner.length; i++) trim(inner[i][0], inner[i][1], inner[i + 1][0], inner[i + 1][1], 3);
    });
    // 屋根裏の干し草窓
    part(() => { rect(64, 46, 37, 29, TRIM[3]); rect(64, 74, 37, 1, TRIM[1]); });
    part(() => {
      rect(68, 50, 29, 22, DARKWOOD[0]);
      rect(68, 50, 29, 3, IRON[0]);
      poly([[68, 72], [68, 63], [73, 59], [78, 62], [84, 56], [91, 61], [97, 60], [97, 72]], hayTex);
    });
    part(() => {
      line(72, 71, 66, 77, HAY[3]); line(92, 71, 95, 79, HAY[4]); line(83, 72, 82, 77, HAY[2]);
      rect(61, 75, 43, 4, TRIM[2]); rect(61, 75, 43, 1, TRIM[4]);
    }, 0);
    // 両開き扉
    part(() => { rect(52, 89, 61, 54, TRIM[3]); rect(52, 89, 61, 2, TRIM[4]); rect(110, 91, 3, 52, TRIM[1]); });
    part(() => {
      for (const x of [56, 84]) {
        area(x, 94, x + 24, 142, planks(BARN, 5, true, 0.66));
        trim(x, 94, x + 24, 94, 3); trim(x, 118, x + 24, 118, 3);
        line(x + 1, 96, x + 23, 116, TRIM[2], 3); line(x + 23, 96, x + 1, 116, TRIM[3], 3);
        line(x + 1, 120, x + 23, 141, TRIM[2], 3); line(x + 23, 120, x + 1, 141, TRIM[3], 3);
      }
      rect(81, 93, 3, 50, DARKWOOD[1]);
      for (const x of [78, 85]) { rect(x, 114, 2, 9, IRON[1]); px(x, 115, IRON[4]); }
    });
    darken(52, 89, 61, 2);
    pane(36, 98, 10, 13, COOL, TRIM, false);
    pane(119, 98, 10, 13, COOL, TRIM, false);
    // 干し草の俵
    for (const b of [[12, 127, 30, 18], [20, 111, 24, 16]]) {
      part(() => {
        area(b[0], b[1], b[0] + b[2] - 1, b[1] + b[3] - 1, (x, y) => y < b[1] + 4 ? pick(HAY, 0.86 + (noise(x, y * 0.6) - 0.5) * 0.5, x, y) : hayTex(x, y));
        for (const k of [0.28, 0.72]) { rect(b[0] + Math.round(b[2] * k), b[1], 2, b[3], WOOD[2]); px(b[0] + Math.round(b[2] * k), b[1], WOOD[5]); }
      });
    }
    // 牧柵
    part(() => {
      for (const y of [126, 135]) { rect(134, y, 20, 4, WOOD[4]); rect(134, y, 20, 1, WOOD[6]); rect(134, y + 3, 20, 1, WOOD[2]); }
      for (const x of [138, 148]) { rect(x, 120, 5, 26, WOOD[3]); rect(x, 120, 2, 26, WOOD[5]); rect(x, 119, 5, 2, WOOD[6]); }
    });
    tuft(48, 146); tuft(116, 146); tuft(132, 144);
    flower(56, 146, rgb("#fff0f6")); flower(108, 146, rgb("#ffd23a"));
  });

  function vane(f) {
    part(() => {
      rect(81, 14, 2, 10, IRON[3]);
      rect(77, 19, 11, 1, IRON[4]); rect(76, 18, 2, 3, IRON[3]); rect(87, 18, 2, 3, IRON[3]);
    });
    const c = Math.cos(wave(f, 1, 0) * 1.25);
    const k = Math.max(0.25, c);
    part(() => {
      const P = (u, v) => [82 + u * k + wave(f, 2, 0) * 0.8, 16 + v];
      poly([P(-7, -1), P(-13, -7), P(-9, -7), P(-4, -3), P(3, -2), P(4, -7), P(8, -8), P(9, -5), P(12, -4), P(8, -2), P(6, 3), P(-2, 4)], (x, y) => pick(GILT, 0.8 - (y - 11) / 16 - (x - 82) / 60, x, y));
      const q = P(5, -9);
      rect(q[0], q[1], 3, 2, BARN[4]);
      const e = P(7, -6);
      px(e[0], e[1], INK);
    });
    rect(81, 20, 2, 3, IRON[2]);
  }

  function scene(f) {
    stamp(base);
    vane(f);
    // 白い枠を走る照り返し
    const pos = f * 5 - 40;
    shine(52, 89, 61, 6, pos);
    shine(61, 45, 43, 34, pos - 8, 5);
    shine(52, 95, 61, 47, pos + 10, 3);
    // 風にそよぐわら
    const s = Math.round(2 * wave(f, 3, 0));
    part(() => {
      line(70, 75, 67 + s, 83, HAY[3]); line(88, 75, 89 + s, 82, HAY[4]); line(96, 75, 99 + s, 80, HAY[3]);
      line(16, 127, 13 + s, 121, HAY[4]); line(28, 111, 27 + s, 105, HAY[4]);
    }, HAY[0]);
    spark(99, 49, 7 * pulse(f, 8, 14, 17, 24), TRIM[4], BARN[1]);
    spark(55, 93, 6 * pulse(f, 28, 34, 37, 44), TRIM[4], BARN[1]);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    G = cur = main;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_wooden_barn_hi;
},
function(){
const bld_small_church_hi = (() => {
  // 村の小さな教会　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let G = main, cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 色の並び（暗い順）
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const INK = rgb("#2a1730"), WHITE = rgb("#ffffff");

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
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, t, x, y) {
    const i = Math.floor(t * r.length + (bayer(x, y) - 0.5) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  function put(x, y, c) {
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) put(x, y, v);
  }
  function area(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    const flat = typeof fn !== "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = flat ? fn : fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w <= 0 || h <= 0) return;
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx <= 0 || ry <= 0) return;
    const a = rx + 0.35, b = ry + 0.35, flat = typeof c !== "function";
    area(cx - a, cy - b, cx + a, cy + b, (x, y) => {
      const u = (x - cx) / a, v = (y - cy) / b;
      return u * u + v * v > 1 ? 0 : flat ? c : c(x, y);
    });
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
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 1) px(x, y, c);
      else if (W === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (W - 1) / 2, (W - 1) / 2, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 局所座標 u,v で回転した形を塗る
  function rot(cx, cy, a, u0, u1, v0, v1, fn) {
    const c = Math.cos(a), s = Math.sin(a), xs = [], ys = [];
    for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) { xs.push(cx + u * c - v * s); ys.push(cy + u * s + v * c); }
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = dy * c - dx * s;
      return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : fn(u, v, x, y);
    });
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : t || 1, col = edge || INK;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = G;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { G[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { G[i] = col; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない絵は一度だけ描いて使い回す
  function layer(draw) {
    const buf = new Uint32Array(N * N), pg = G, pc = cur;
    G = cur = buf; draw(); G = pg; cur = pc;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col) };
  }
  function stamp(s, dx, dy) {
    const d = (dy || 0) * N + (dx || 0);
    for (let k = 0; k < s.i.length; k++) G[s.i[k] + d] = s.c[k];
  }
  // すでに描いた画素を暗くする／明るくする
  function darken(x, y, w, h) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const k = j * N + i, c = G[k];
      if (c) G[k] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
  }
  function lighten(k) {
    const c = G[k];
    if (c) G[k] = (0xff000000 | (((c >>> 1) & 0x007f7f7f) + 0x007f7f7f)) >>> 0;
  }
  // 斜めに走る照り返し
  function shine(x0, y0, w, h, pos, band) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const d = x - x0 + (y - y0) * 0.6 - pos;
      if (d >= 0 && d < (band || 4)) lighten(y * N + x);
    }
  }
  // 明暗の塗り方
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y);
    };
  }
  function cyl(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0.05, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.65) * 1.15)), x, y);
  }
  function vg(y0, y1, r) { return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1), x, y); }
  // 瓦：段の重なり、丸い下端、一枚ごとの色むら
  function tiles(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1), col = Math.floor(sx / w);
      const u = (sx - col * w) / (w - 1) * 2 - 1, v = (y - row * h) / (h - 1);
      let t = base + (hash(col, row) - 0.5) * 0.24 + 0.14 - v * 0.2 - u * 0.07;
      if (v > 1 - u * u * 0.4 - 0.05) t -= 0.36;
      else if (sx - col * w === 0) t -= 0.24;
      else if (v > 0.45 && u < 0 && u > -0.6) t += 0.14;
      return pick(r, t, x, y);
    };
  }
  // 石積み：目地、面取りの光と影、ざらつき
  function stones(r, w, h, base) {
    return (x, y) => {
      const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1) + Math.floor(hash(row, 5) * 3), col = Math.floor(sx / w);
      const lx = sx - col * w, ly = y - row * h;
      if (lx === 0 || ly === 0) return pick(r, base - 0.45, x, y);
      let t = base + (hash(col, row) - 0.5) * 0.34 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.24;
      if (ly === 1 || lx === 1) t += 0.2;
      if (ly === h - 1 || lx === w - 1) t -= 0.18;
      return pick(r, t, x, y);
    };
  }
  // 板張り：継ぎ目と木目。vert が真なら縦板
  function planks(r, w, vert, base) {
    return (x, y) => {
      const a = vert ? x : y, b = vert ? y : x, n = Math.floor(a / w), l = a - n * w;
      if (l === 0) return pick(r, base - 0.42, x, y);
      let t = base + (hash(n, 9) - 0.5) * 0.18 + (noise(a * 0.9, b * 0.12 + n * 7) - 0.5) * 0.36;
      if (l === 1) t += 0.18;
      if (l === w - 1) t -= 0.12;
      if (noise(a * 0.45 + 31, b * 0.3) > 0.8) t -= 0.16;
      return pick(r, t, x, y);
    };
  }
  // 十字のきらめき
  function spark(x, y, r, c, e) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, WHITE);
      if (r > 4) { rect(x - 1, y - 1, 3, 3, WHITE); line(x - 2, y, x + 2, y, WHITE); line(x, y - 2, x, y + 2, WHITE); }
    }, e);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 周期 48 コマの波。k は 1 周のうちの往復回数
  function wave(f, k, ph) { return Math.sin(f / 48 * TAU * k + (ph || 0)); }
  function mod(a, b) { return ((a % b) + b) % b; }
  const WOOD = R("351820 562822 763a24 98502a b96e34 d69048 ecb466");
  const DARKWOOD = R("24101c 3a1b22 522a28 6c3a2e 885036 a46a40");
  const STONE = R("332d48 4e4762 6c667c 8b8695 aaa7b0 c9c6ca e6e3df");
  const PLASTER = R("8d6e74 b09286 cfb59c e8d2b0 f8e8c8 fffaea");
  const REDROOF = R("440c22 6c142a 96222e bc3432 dc503a f07a50 fca478");
  const LEAF = R("0e3230 17503a 22703e 3c9440 68b844 9cd654 ccee78");
  const WARM = R("8a3408 bc5a0a e88614 fcb028 ffd450 fff094 fffde0");
  const COOL = R("18305e 264e8e 3874bc 569edc 8ccaf0 c8ecfc ffffff");
  const IRON = R("14101e 262234 3c384c 585468 767286");
  const GILT = R("6e3c0c a86a10 dc9c1c f8c83c ffe87c fffbd0");

  // 草地と土の台座
  function ground(cx, cy, rx, ry, top, side) {
    const g = top || LEAF, s = side || DARKWOOD;
    part(() => {
      oval(cx, cy + 5, rx, ry, (x, y) => pick(s, 0.6 - (x - cx) / rx * 0.25 + (noise(x * 0.3, y * 0.5) - 0.5) * 0.6, x, y));
      oval(cx, cy, rx, ry, (x, y) => {
        const v = (y - cy) / ry, u = (x - cx) / rx;
        let t = 0.6 - u * 0.12 + v * 0.1 + (noise(x * 0.22, y * 0.4) - 0.5) * 0.34;
        if (hash(x >> 1, y >> 1) > 0.9) t += 0.2;
        else if (hash(x, y >> 1) < 0.08) t -= 0.2;
        return pick(g, t, x, y);
      });
    });
  }
  function tuft(x, y, ramp) {
    const g = ramp || LEAF;
    part(() => {
      line(x, y, x - 4, y - 6, g[3]);
      line(x + 1, y, x, y - 9, g[4], 2);
      line(x + 2, y, x + 6, y - 6, g[3]);
      line(x - 1, y, x - 2, y - 4, g[5]);
      line(x + 3, y, x + 4, y - 4, g[5]);
      rect(x - 3, y, 9, 2, g[2]);
    });
  }
  function flower(x, y, c) {
    part(() => {
      rect(x - 1, y - 3, 3, 7, c); rect(x - 3, y - 1, 7, 3, c);
      rect(x - 1, y - 1, 3, 3, GILT[4]); px(x - 1, y - 1, WHITE);
    });
  }
  // 葉のかたまりを重ねた植え込み
  function bush(x, y, r) {
    part(() => {
      const balls = [[-r * 0.8, r * 0.15, r * 0.72], [r * 0.8, r * 0.2, r * 0.68], [0, -r * 0.3, r], [-r * 0.2, r * 0.3, r * 0.75]];
      for (const b of balls) {
        const bx = x + b[0], by = y + b[1], br = b[2];
        oval(bx, by, br, br, (X, Y) => {
          const u = (X - bx) / br, v = (Y - by) / br;
          let t = 0.52 - u * 0.24 - v * 0.34 + (noise(X * 0.55, Y * 0.55) - 0.5) * 0.55;
          if (u * u + v * v > 0.75 && u + v > 0.3) t -= 0.16;
          return pick(LEAF, t, X, Y);
        });
      }
    });
  }
  // 木枠の窓。glass は暗い順の色、arch でアーチ形
  function pane(x, y, w, h, glass, frame, arch) {
    const cx = x + (w - 1) / 2, rr = w / 2;
    const inShape = (X, Y, m) => {
      if (X < x - m || X > x + w - 1 + m || Y > y + h - 1 + m) return false;
      if (arch && Y < y + rr) { const dx = X - cx, dy = Y - (y + rr); return dx * dx + dy * dy <= (rr + m) * (rr + m); }
      return Y >= y - m;
    };
    part(() => {
      area(x - 3, y - 3, x + w + 2, y + h + 2, (X, Y) => {
        if (inShape(X, Y, 0)) {
          let t = 0.78 - (Y - y) / h * 0.42 - (X - x) / w * 0.2;
          const d = (X - x) + (Y - y) * 0.7;
          if ((d > w * 0.3 && d < w * 0.5) || (d > w * 0.66 && d < w * 0.74)) t += 0.22;
          if (Y < y + 2 || X < x + 2) t -= 0.3;
          return pick(glass, t, X, Y);
        }
        if (inShape(X, Y, 3)) return pick(frame || WOOD, 0.7 - (X - x) / w * 0.3 - (inShape(X, Y, 1.5) ? 0.35 : 0), X, Y);
        return 0;
      });
      const f = frame || WOOD;
      rect(Math.round(cx) - 1, y, 2, h, f[4]);
      rect(x, y + Math.round(h * 0.5), w, 2, f[4]);
      rect(x - 4, y + h + 2, w + 8, 3, f[5]);
      rect(x - 4, y + h + 4, w + 8, 1, f[2]);
    });
  }
  // 板張りの扉（上部アーチ）
  function door(x, y, w, h, ramp) {
    const cx = x + (w - 1) / 2, rr = w / 2, r = ramp || WOOD;
    const shape = (m) => (X, Y) => {
      if (Y < y + rr) { const dx = X - cx, dy = Y - (y + rr); return dx * dx + dy * dy <= (rr + m) * (rr + m); }
      return X >= x - m && X <= x + w - 1 + m && Y <= y + h - 1;
    };
    const outer = shape(3), inner = shape(0), tex = planks(r, 6, true, 0.55);
    part(() => {
      area(x - 3, y - 3, x + w + 2, y + h - 1, (X, Y) => {
        if (inner(X, Y)) return (Y < y + 4 || X < x + 2) ? r[1] : tex(X - x + 1, Y);
        return outer(X, Y) ? stones(STONE, 7, 6, 0.7)(X, Y) : 0;
      });
      for (const by of [y + rr + 2, y + h - 9]) {
        rect(x + 1, by, w - 2, 3, IRON[2]); rect(x + 1, by, w - 2, 1, IRON[4]);
        for (let i = x + 3; i < x + w - 2; i += 5) px(i, by + 1, IRON[0]);
      }
      oval(x + w - 6, y + h * 0.58, 2, 2, GILT[3]); px(x + w - 7, Math.round(y + h * 0.58) - 1, GILT[5]);
    });
  }
  // 煙や湯気のかたまり
  function puff(x, y, r, ramp, edge) {
    if (r < 1) return;
    part(() => {
      const rp = ramp || [STONE[3], STONE[4], STONE[5], STONE[6], WHITE];
      oval(x, y, r, r * 0.9, ball(x, y, r + 1, r + 1, rp));
      if (r > 3) oval(x - r * 0.55, y + r * 0.3, r * 0.6, r * 0.55, ball(x - r * 0.55, y + r * 0.3, r * 0.8, r * 0.8, rp));
    }, edge || rgb("#57506a"));
  }
  // 回る車輪
  function wheel(cx, cy, r, a) {
    part(() => {
      oval(cx, cy, r, r, ball(cx - 1, cy - 1, r + 2, r + 2, [IRON[0], IRON[1], IRON[1], IRON[2], IRON[3]]));
      for (let i = 0; i < 16; i++) {
        const q = a + i * TAU / 16;
        line(cx + Math.cos(q) * (r - 3), cy + Math.sin(q) * (r - 3), cx + Math.cos(q) * r, cy + Math.sin(q) * r, IRON[0]);
      }
      const h = r * 0.6;
      oval(cx, cy, h, h, ball(cx, cy, h + 1, h + 1, STONE.slice(2)));
      for (let i = 0; i < 5; i++) {
        const q = a + i * TAU / 5;
        oval(cx + Math.cos(q) * h * 0.55, cy + Math.sin(q) * h * 0.55, h * 0.2, h * 0.2, IRON[1]);
      }
      oval(cx, cy, h * 0.24, h * 0.24, STONE[6]);
      px(cx - 1, cy - 1, WHITE);
    });
  }

  const WALL = R("7c6682 a58e9c ccb6b0 e8d6c2 faeeda fffcf0");
  const CX = 82;
  const GLASS = [
    R("7a0c30 b81c3c e8404c ff8070"), R("14307c 2054c0 3888ec 70c0ff"), R("8a5208 cc8a0c f8c020 ffe870"),
    R("0c5238 148a48 30c060 80ec90"), R("46147a 7428b8 a850e8 d898ff")
  ];
  function plaster(u) {
    return (x, y) => pick(WALL, 0.76 - (x - CX) / 150 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.12 : 0) + (u || 0), x, y);
  }
  function quoins(x, y0, y1) {
    part(() => {
      for (let y = y0, i = 0; y < y1; y += 7, i++) {
        const w = i & 1 ? 6 : 9;
        area(x - (w >> 1), y, x + (w >> 1), Math.min(y1 - 1, y + 5), (X, Y) => pick(STONE, Y === y ? 0.95 : 0.66 - (X - x) / 30 + (noise(X * 0.6, Y * 0.6) - 0.5) * 0.2, X, Y));
      }
    }, STONE[1]);
  }
  const base = layer(() => {
    ground(CX, 137, 68, 9);
    // 本堂
    part(() => {
      poly([[30, 143], [30, 90], [82, 57], [134, 90], [134, 143]], plaster());
    });
    part(() => {
      area(30, 133, 133, 143, stones(STONE, 12, 6, 0.66));
    });
    quoins(34, 92, 133); quoins(130, 92, 133);
    // 切妻屋根
    part(() => {
      poly([[82, 48], [150, 90], [146, 98], [82, 61], [18, 98], [14, 90]], (x, y) => tiles(REDROOF, 9, 6, x < CX ? 0.72 : 0.48)(x, y));
    });
    part(() => {
      line(82, 48, 14, 90, REDROOF[5], 3); line(82, 48, 150, 90, REDROOF[3], 3);
      line(19, 97, 82, 61, PLASTER[5], 3); line(82, 61, 145, 97, PLASTER[3], 3);
    });
    // 鐘塔
    part(() => {
      rect(63, 35, 39, 34, plaster(0.06));
      area(95, 35, 101, 68, plaster(-0.24));
      rect(60, 66, 45, 5, PLASTER[4]); rect(60, 66, 45, 1, PLASTER[5]); rect(60, 70, 45, 1, WALL[1]);
    });
    quoins(66, 40, 64);
    part(() => {
      area(70, 39, 94, 65, (x, y) => {
        if (y < 51 && (x - 82) * (x - 82) + (y - 51) * (y - 51) > 156) return 0;
        return pick(DARKWOOD, 0.12 + (x - 70) / 90 + (y - 39) / 120, x, y);
      });
    }, STONE[3], 2);
    part(() => {
      poly([[82, 14], [108, 38], [56, 38]], (x, y) => tiles(REDROOF, 7, 5, x < CX ? 0.76 : 0.46)(x, y));
      line(82, 14, 56, 38, REDROOF[5], 2);
      rect(55, 37, 55, 3, PLASTER[4]); rect(55, 39, 55, 1, WALL[2]);
    });
    // 十字架
    part(() => {
      rect(80, 9, 5, 11, GILT[3]); rect(76, 11, 13, 4, GILT[3]);
      rect(80, 9, 2, 11, GILT[4]); rect(76, 11, 13, 1, GILT[5]); rect(83, 15, 2, 5, GILT[1]);
    });
    darken(62, 72, 41, 2);
    pane(42, 108, 11, 21, WARM, WOOD, true);
    pane(112, 108, 11, 21, WARM, WOOD, true);
    door(72, 113, 21, 30);
    part(() => {
      for (let i = 0; i < 2; i++) rect(68 - i * 4, 141 + i * 3, 29 + i * 8, 3, STONE[5 - i * 2]);
      rect(68, 141, 29, 1, STONE[6]);
    });
    bush(27, 135, 11); bush(137, 135, 11); bush(52, 141, 6); bush(112, 141, 6);
    flower(20, 135, rgb("#ff8fb0")); flower(31, 140, rgb("#fff0f6")); flower(143, 137, rgb("#ffd23a")); flower(132, 141, rgb("#ff8fb0"));
    tuft(48, 147); tuft(118, 147);
  });

  // 丸いステンドグラス
  function rose(f) {
    part(() => {
      oval(CX, 94, 16, 16, ball(CX, 94, 19, 19, STONE.slice(2)));
    });
    part(() => {
      oval(CX, 94, 12, 12, (x, y) => {
        const dx = x - CX, dy = y - 94, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + Math.PI + 0.001;
        const n = Math.floor(a / TAU * 8), la = a / TAU * 8 - n;
        if (d > 4 && (la * d < 0.85 || d > 11.2)) return IRON[1];
        if (d > 3.2 && d <= 4.4) return GILT[3];
        const glow = 0.5 + 0.5 * Math.sin(f / 48 * TAU * 2 - n * TAU / 8);
        if (d <= 3.2) return pick(WARM, 0.55 + glow * 0.4 - (dx + dy) * 0.05, x, y);
        const hue = GLASS[(n * 2) % 5];
        const t = 0.18 + glow * 0.5 + (d < 8 ? 0.18 : 0) - (dx + dy) * 0.012;
        return pick(hue, t, x, y);
      });
    });
  }

  function scene(f) {
    stamp(base);
    rose(f);
    const s = wave(f, 2, 0) * 0.34;
    part(() => {
      const bx = 82 + Math.sin(s) * 10, by = 43 + Math.cos(s) * 10;
      rot(82, 43, s, -9, 9, 0, 18, (u, v, x, y) => {
        const w = v < 3 ? 2 + v : v < 12 ? 5 + (v - 3) * 0.16 : 6.4 + (v - 12) * 0.75;
        if (Math.abs(u) > w) return 0;
        if (v > 15.2) return pick(GILT, 0.55 - u / 20, x, y);
        if (Math.abs(u + w * 0.45) < 1 && v > 4 && v < 13) return GILT[5];
        return pick(GILT, 0.66 - u / w * 0.34, x, y);
      });
      oval(bx + Math.sin(s) * 9, by + Math.cos(s) * 9 - 1, 2, 2, GILT[1]);
    });
    part(() => { rect(72, 41, 21, 3, WOOD[3]); rect(72, 41, 21, 1, WOOD[5]); });
    // ステンドグラスと窓からこぼれる暖かな光
    const g = 0.5 + 0.5 * wave(f, 2, 0);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + TAU / 16;
      const r = 18 + g * 3;
      if (g > 0.55) part(() => line(CX + Math.cos(a) * 18, 94 + Math.sin(a) * 18, CX + Math.cos(a) * r, 94 + Math.sin(a) * r, WARM[4]), 0);
    }
    if (mod(f, 16) < 8) { rect(44, 122, 3, 3, WARM[6]); rect(114, 122, 3, 3, WARM[6]); }
    spark(86, 14, 5 * pulse(f, 4, 10, 13, 20), GILT[4], GILT[0]);
    spark(70, 88, 6 * pulse(f, 22, 28, 31, 38), WARM[5], WARM[1]);
    // 舞う鳩
    for (let i = 0; i < 2; i++) {
      const x = (i ? 128 : 34) + 5 * wave(f, 1, i * 2.5), y = (i ? 40 : 52) + 4 * wave(f, 2, i * 2);
      const w = wave(f, 6, i);
      part(() => {
        oval(x, y, 4, 2.5, ball(x, y, 6, 4, [WALL[2], WALL[4], WHITE]));
        oval(x + (i ? -4 : 4), y - 2, 2, 2, WHITE);
        poly([[x - 3, y - 1], [x, y - 2 - w * 6], [x + 3, y - 1]], WALL[4]);
        px(x + (i ? -5 : 5), y - 2, INK); px(x + (i ? -7 : 7), y - 1, GILT[2]);
      });
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    G = cur = main;
    scene(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_small_church_hi;
}
]);
