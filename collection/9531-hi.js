window.pixelBatch("9531-hi",[
function(){
const bld_wooden_inn_hi = (() => {
  // 冒険者の宿屋　12fps・48コマ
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

  const BLUE = R("14183a 222c58 30427a 425c9a 5a7cb4 7ca0cc a8c6e2");
  const CX = 82;
  const beamTex = (x, y) => pick(DARKWOOD, 0.66 - (x - CX) / 260 + (noise(x * 0.7, y * 0.7) - 0.5) * 0.36, x, y);
  const plaster = (x, y) => pick(PLASTER, 0.74 - (x - CX) / 170 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.18 + (hash(x, y) > 0.95 ? 0.12 : 0), x, y);
  function timber(x0, y0, x1, y1, w) { line(x0, y0, x1, y1, DARKWOOD[1], w + 1); line(x0, y0, x1, y1, DARKWOOD[3], w - 1); }

  const base = layer(() => {
    ground(CX, 138, 68, 9, STONE.slice(1), DARKWOOD);
    // 煙突
    part(() => {
      area(108, 30, 125, 70, (x, y) => stones(REDROOF, 8, 5, x < 118 ? 0.66 : 0.4)(x, y));
      rect(105, 27, 24, 5, STONE[4]); rect(105, 27, 24, 1, STONE[6]); rect(105, 31, 24, 1, STONE[1]);
    });
    // 一階
    part(() => {
      area(30, 100, 134, 142, plaster);
      area(30, 130, 134, 142, stones(STONE, 11, 7, 0.62));
    });
    part(() => {
      for (const x of [30, 60, 103, 131]) rect(x, 100, 4, 31, beamTex);
      rect(30, 127, 105, 4, beamTex);
    }, DARKWOOD[0]);
    // 二階（張り出し）
    part(() => { area(24, 62, 140, 100, plaster); });
    part(() => {
      rect(24, 62, 117, 4, beamTex); rect(22, 96, 121, 6, beamTex); rect(22, 96, 121, 1, WOOD[5]);
      for (const x of [24, 45, 69, 92, 116, 137]) rect(x, 62, 4, 36, beamTex);
      timber(29, 96, 44, 67, 3); timber(136, 96, 121, 67, 3);
      timber(72, 96, 91, 82, 3); timber(92, 96, 73, 82, 3);
      for (let x = 28; x <= 136; x += 12) rect(x, 101, 5, 4, DARKWOOD[2]);
    }, DARKWOOD[0]);
    darken(30, 102, 105, 5);
    // 大屋根
    part(() => {
      poly([[44, 30], [120, 30], [150, 67], [14, 67]], tiles(BLUE, 10, 7, 0.6));
      for (let y = 31; y < 67; y++) for (let x = 112; x < 150; x++) {
        const k = y * N + x;
        if (cur[k] && x > 120 - (y - 30) * 0.2) cur[k] = (cur[k] - ((cur[k] >>> 2) & 0x003f3f3f)) >>> 0;
      }
    });
    part(() => {
      line(44, 30, 14, 66, BLUE[5], 3); line(120, 30, 150, 66, BLUE[3], 3);
      rect(42, 27, 81, 5, BLUE[2]); rect(42, 27, 81, 2, BLUE[5]);
      for (let x = 46; x < 122; x += 9) rect(x, 27, 1, 5, BLUE[0]);
      rect(13, 65, 139, 5, DARKWOOD[3]); rect(13, 65, 139, 1, WOOD[5]);
    });
    darken(25, 70, 115, 4);
    // 屋根窓
    part(() => { poly([[82, 34], [101, 50], [101, 60], [63, 60], [63, 50]], plaster); });
    part(() => { poly([[82, 30], [106, 50], [103, 54], [82, 37], [61, 54], [58, 50]], (x, y) => pick(BLUE, x < CX ? 0.75 : 0.45, x, y)); });
    pane(75, 44, 14, 14, WARM, DARKWOOD, true);
    pane(31, 75, 11, 15, WARM, WOOD, false);
    pane(52, 75, 12, 15, WARM, WOOD, false);
    pane(100, 75, 12, 15, WARM, WOOD, false);
    pane(122, 75, 11, 15, WARM, WOOD, false);
    for (const x of [28, 96]) {
      part(() => { rect(x + (x > 50 ? 2 : 0), 92, 19, 4, WOOD[3]); });
      for (let i = 0; i < 4; i++) flower(x + 3 + i * 5 + (x > 50 ? 2 : 0), 91, rgb(i & 1 ? "#ff6a7a" : "#ffd23a"));
    }
    pane(39, 110, 15, 13, WARM, WOOD, false);
    door(69, 109, 26, 33);
    pane(108, 110, 15, 13, WARM, WOOD, false);
    // 樽と木箱
    part(() => {
      area(123, 122, 143, 146, (x, y) => {
        const v = (y - 122) / 24, hw = 8 + Math.sin(v * Math.PI) * 2.4, u = (x - 133) / hw;
        if (Math.abs(u) > 1) return 0;
        if (y === 126 || y === 127 || y === 140 || y === 141) return pick(IRON, 0.8 - u * 0.4, x, y);
        return pick(WOOD, 0.7 - u * 0.32 - (mod(x, 5) === 0 ? 0.3 : 0), x, y);
      });
      oval(133, 122, 8, 2.5, WOOD[5]);
    });
    bush(27, 138, 9);
    tuft(52, 147); tuft(110, 147);
    part(() => { for (let i = 0; i < 3; i++) rect(70 - i * 3, 141 + i * 3, 24 + i * 6, 3, STONE[5 - i]); });
    // 看板の腕木
    part(() => { rect(16, 101, 22, 3, IRON[2]); rect(16, 101, 22, 1, IRON[4]); line(31, 104, 26, 110, IRON[1], 2); });
  });

  // ベッドの絵の吊り看板
  function sign(f) {
    const a = wave(f, 1, 0) * 0.17;
    part(() => {
      rot(26, 103, a, -14, 14, 0, 31, (u, v, x, y) => {
        if (v < 7) return Math.abs(Math.abs(u) - 8) < 1 ? IRON[3] : 0;
        if (v < 9.5 || v > 28.5 || Math.abs(u) > 11.5) return pick(WOOD, v < 9.5 ? 0.9 : 0.45, x, y);
        if (u > -9 && u < -6 && v > 13 && v < 26) return WOOD[0];
        if (u > 7 && u < 9.5 && v > 17 && v < 26) return WOOD[0];
        if (u >= -6 && u <= -1 && v > 16 && v < 19.5) return v < 17.5 ? WHITE : STONE[5];
        if (u >= -6 && u <= 7 && v >= 19.5 && v < 23) return v < 20.6 ? REDROOF[5] : u > -1 ? REDROOF[3] : STONE[6];
        return pick(PLASTER, 0.9 - (u + v - 18) / 80, x, y);
      });
    });
  }

  function scene(f) {
    // 煙突の煙
    for (let i = 2; i >= 0; i--) {
      const t = mod(f + i * 16, 48) / 48;
      const x = 117 + t * 12 + 3 * Math.sin(t * TAU);
      puff(x, 24 - t * 12, 4.5 + 4 * t - Math.max(0, t - 0.7) * 16);
    }
    stamp(base);
    sign(f);
    // 窓明かりの揺らめきと戸口のランタン
    const wins = [[31, 75, 11, 15], [52, 75, 12, 15], [100, 75, 12, 15], [122, 75, 11, 15], [39, 110, 15, 13], [108, 110, 15, 13], [75, 47, 14, 11]];
    for (let i = 0; i < wins.length; i++) {
      const w = wins[i];
      if (Math.sin(f / 48 * TAU * 3 + i * 2.1) > 0.35) {
        for (let y = w[1] + 2; y < w[1] + w[3] - 1; y++) for (let x = w[0] + 2; x < w[0] + w[2] - 2; x++) {
          const k = y * N + x, c = G[k];
          if (c === WARM[3]) G[k] = WARM[4];
          else if (c === WARM[4]) G[k] = WARM[5];
          else if (c === WARM[2]) G[k] = WARM[3];
        }
      }
    }
    const fl = Math.round(wave(f, 6, 0));
    part(() => {
      rect(99, 106, 1, 6, IRON[2]);
      rect(95, 112, 9, 10, IRON[2]); rect(97, 114, 5, 6, WARM[4]); rect(98, 115 + fl, 3, 3, WARM[6]);
      rect(96, 110, 7, 2, IRON[4]);
    });
    spark(79, 48, 6 * pulse(f, 10, 16, 19, 26), WARM[6], WARM[1]);
    spark(45, 34, 6 * pulse(f, 28, 34, 37, 44), WHITE, BLUE[1]);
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
return bld_wooden_inn_hi;
},
function(){
const bld_item_shop_hi = (() => {
  // 街の道具屋　12fps・48コマ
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

  const GREEN = R("0a2a28 10463a 18664a 248a54 3cae5a 68cc64 a4e878");
  const REDLIQ = R("5c0a26 9a1430 d4283a f45a50 ffa890");
  const CX = 80;
  const plaster = (x, y) => pick(PLASTER, 0.76 - (x - CX) / 170 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.18 + (hash(x, y) > 0.95 ? 0.12 : 0), x, y);
  const beamTex = (x, y) => pick(WOOD, 0.56 - (x - CX) / 260 + (noise(x * 0.8, y * 0.2) - 0.5) * 0.4, x, y);

  function bottle(x, y, h, liq, round) {
    part(() => {
      const r = round ? 4.5 : 3.5, cy = y - r;
      if (round) oval(x, cy, r, r, ball(x, cy, r + 1, r + 1, liq));
      else rect(x - 3, y - h, 7, h, cyl(x - 3, x + 4, liq));
      const top = round ? cy - r - 3 : y - h - 3;
      rect(x - 1, top, 3, 4, COOL[4]); rect(x - 1, top - 2, 3, 2, WOOD[5]);
      px(x - 2, round ? cy - 2 : y - h + 2, WHITE); px(x - 2, round ? cy - 1 : y - h + 3, WHITE);
    }, DARKWOOD[0]);
  }

  const base = layer(() => {
    ground(CX, 138, 68, 9);
    // 壁
    part(() => {
      poly([[26, 143], [26, 78], [80, 34], [134, 78], [134, 143]], plaster);
      area(26, 132, 134, 143, stones(STONE, 11, 7, 0.62));
    });
    part(() => {
      rect(26, 72, 5, 60, beamTex); rect(130, 72, 5, 60, beamTex);
      rect(26, 74, 109, 5, beamTex); rect(26, 74, 109, 1, WOOD[6]);
      rect(26, 128, 109, 4, beamTex);
    }, DARKWOOD[0]);
    // 緑の三角屋根
    part(() => {
      poly([[80, 16], [152, 75], [147, 84], [80, 30], [13, 84], [8, 75]], (x, y) => tiles(GREEN, 10, 7, x < CX ? 0.7 : 0.46)(x, y));
    });
    part(() => {
      line(80, 16, 9, 74, GREEN[6], 3); line(80, 16, 151, 74, GREEN[4], 3);
      line(14, 83, 80, 30, WOOD[5], 4); line(80, 30, 146, 83, WOOD[3], 4);
    });
    part(() => { oval(80, 17, 5, 5, ball(80, 17, 6, 6, GILT)); });
    // 丸窓
    part(() => { oval(80, 56, 14, 14, ball(80, 56, 17, 17, WOOD.slice(1))); });
    part(() => {
      oval(80, 56, 10, 10, (x, y) => pick(COOL, 0.75 - (x - 70 + y - 46) / 46 + (Math.abs(x + y - 133) < 2 ? 0.25 : 0), x, y));
      rect(79, 46, 2, 21, WOOD[4]); rect(70, 55, 21, 2, WOOD[4]);
    });
    // 陳列窓
    part(() => { rect(33, 86, 60, 43, WOOD[3]); rect(33, 86, 60, 2, WOOD[6]); });
    part(() => {
      area(37, 90, 88, 123, (x, y) => {
        let t = 0.32 - (y - 90) / 120;
        return pick(DARKWOOD, t + (x % 13 === 0 ? -0.1 : 0.08), x, y);
      });
      for (const y of [106, 122]) { rect(37, y, 52, 3, WOOD[5]); rect(37, y + 2, 52, 1, WOOD[1]); }
    }, DARKWOOD[0]);
    bottle(44, 105, 10, REDLIQ, true);
    bottle(55, 105, 11, COOL.slice(1, 6), false);
    bottle(65, 105, 10, LEAF.slice(1, 6), true);
    bottle(77, 105, 12, WARM.slice(0, 6), false);
    bottle(46, 121, 11, GILT, false);
    bottle(58, 121, 10, R("2c0c5c 521c94 8234cc b464f0 e4b0ff"), true);
    bottle(70, 121, 9, COOL.slice(1, 6), true);
    bottle(82, 121, 11, REDLIQ, false);
    part(() => {
      rect(62, 88, 2, 36, WOOD[4]);
      rect(31, 126, 64, 5, WOOD[5]); rect(31, 126, 64, 1, WOOD[6]); rect(31, 130, 64, 1, WOOD[1]);
    });
    door(102, 96, 23, 47, DARKWOOD);
    part(() => { rect(108, 110, 11, 9, WARM[3]); rect(113, 110, 1, 9, WOOD[2]); rect(108, 110, 11, 2, WARM[4]); });
    part(() => { for (let i = 0; i < 2; i++) rect(98 - i * 3, 142 + i * 3, 31 + i * 6, 3, STONE[5 - i]); });
    // 木箱
    for (const b of [[14, 127, 18, 18], [30, 134, 13, 13]]) {
      part(() => {
        area(b[0], b[1], b[0] + b[2] - 1, b[1] + b[3] - 1, planks(WOOD, 4, false, 0.66));
        line(b[0] + 1, b[1] + b[3] - 2, b[0] + b[2] - 2, b[1] + 1, WOOD[2], 2);
        rect(b[0], b[1], b[2], 2, WOOD[5]); rect(b[0], b[1] + b[3] - 2, b[2], 2, WOOD[3]);
        rect(b[0], b[1], 2, b[3], WOOD[5]); rect(b[0] + b[2] - 2, b[1], 2, b[3], WOOD[2]);
      });
    }
    bush(137, 138, 9);
    tuft(62, 147); tuft(90, 147);
    flower(70, 145, rgb("#ff8fb0")); flower(54, 146, rgb("#fff0f6")); flower(144, 136, rgb("#ffd23a"));
    // 看板の腕木
    part(() => { rect(130, 89, 18, 3, IRON[2]); rect(130, 89, 18, 1, IRON[4]); line(134, 101, 141, 92, IRON[1], 2); });
  });

  // 赤い薬瓶の吊り看板
  function sign(f) {
    const a = wave(f, 1, 0) * 0.15;
    part(() => {
      rot(139, 91, a, -11, 11, 0, 34, (u, v, x, y) => {
        if (v < 8) return Math.abs(u) < 1 ? (v % 3 < 1.5 ? IRON[4] : IRON[2]) : 0;
        if (v < 13) return Math.abs(u) <= 3.5 ? pick(WOOD, 0.9 - u / 10, x, y) : 0;
        if (v < 18) return Math.abs(u) <= 3 ? pick(COOL, 0.75 - u / 9, x, y) : 0;
        const d = Math.hypot(u, v - 26);
        if (d > 9.6) return 0;
        if (d > 7.8) return pick(COOL, 0.62 - (u + v - 26) / 30, x, y);
        if (Math.hypot(u + 3.4, v - 23) < 1.8) return WHITE;
        if (v < 23 + Math.sin(u * 0.55 + f / 48 * TAU * 2) * 1.3) return pick(COOL, 0.82, x, y);
        return pick(REDLIQ, 0.62 - (u + v - 26) / 22, x, y);
      });
    });
  }

  function scene(f) {
    stamp(base);
    sign(f);
    // 窓のきらめきと泡
    const pos = f * 4 - 50;
    shine(37, 90, 25, 34, pos, 5);
    shine(64, 90, 25, 34, pos - 24, 5);
    shine(70, 46, 21, 21, pos - 40, 3);
    shine(108, 110, 11, 9, pos - 56, 3);
    for (let i = 0; i < 4; i++) {
      const t = mod(f + i * 12, 24);
      const x = [44, 65, 58, 70][i], y = [103, 103, 119, 119][i] - (t >> 2);
      px(x + (i & 1), y, WHITE);
      px(x - 2 + (i & 1), y + 2, COOL[5]);
    }
    spark(47, 95, 6 * pulse(f, 6, 12, 15, 22), WHITE, COOL[1]);
    spark(78, 111, 6 * pulse(f, 30, 36, 39, 46), WARM[5], WARM[1]);
    spark(82, 14, 7 * pulse(f, 18, 24, 27, 34), GILT[4], GILT[0]);
    // 屋根にとまる小鳥
    const hop = f % 24 < 6 ? Math.round(Math.sin((f % 24) / 6 * Math.PI) * 3) : 0;
    part(() => {
      oval(41, 43 - hop, 5, 4, ball(41, 43 - hop, 6, 5, COOL.slice(1, 6)));
      oval(45, 39 - hop, 3, 3, COOL[4]);
      px(46, 38 - hop, INK); rect(48, 39 - hop, 3, 2, GILT[3]);
      line(36, 43 - hop, 32, 40 - hop, COOL[2], 2);
      rect(40, 47 - hop, 1, 3, GILT[1]); rect(43, 47 - hop, 1, 3, GILT[1]);
    });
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
return bld_item_shop_hi;
},
function(){
const bld_weapon_smithy_hi = (() => {
  // 街の鍛冶屋　12fps・48コマ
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

  const SLATE = R("171828 242840 343a56 474f6e 5e6886 7c88a2 a2aec2");
  const FIRE = R("6e0c0c b01c08 e8440a ff8010 ffb824 ffe45c fffbd0");
  const CX = 80;
  const wall = stones(STONE, 14, 9, 0.56);

  const base = layer(() => {
    ground(CX, 138, 69, 9, STONE.slice(0, 6), DARKWOOD);
    // 大煙突
    part(() => {
      area(104, 27, 126, 72, (x, y) => stones(STONE, 10, 7, x < 117 ? 0.66 : 0.4)(x, y));
      rect(100, 23, 31, 7, STONE[3]); rect(100, 23, 31, 2, STONE[5]); rect(100, 29, 31, 1, STONE[0]);
    });
    // 石壁
    part(() => {
      area(24, 72, 136, 143, (x, y) => wall(x, y));
      for (let y = 72; y < 144; y++) for (let x = 118; x < 137; x++) {
        const k = y * N + x;
        if (cur[k]) cur[k] = (cur[k] - ((cur[k] >>> 2) & 0x003f3f3f)) >>> 0;
      }
    });
    // 石瓦の屋根
    part(() => {
      poly([[34, 42], [128, 42], [149, 76], [11, 76]], tiles(SLATE, 11, 7, 0.58));
    });
    part(() => {
      line(34, 42, 11, 75, SLATE[5], 3); line(128, 42, 149, 75, SLATE[3], 3);
      rect(32, 38, 99, 6, SLATE[2]); rect(32, 38, 99, 2, SLATE[5]);
      for (let x = 37; x < 130; x += 10) rect(x, 38, 1, 6, SLATE[0]);
      rect(10, 74, 141, 6, WOOD[2]); rect(10, 74, 141, 1, WOOD[5]);
      for (let x = 18; x < 148; x += 14) px(x, 77, IRON[4]);
    });
    darken(25, 80, 111, 6);
    // 炉の石組み
    part(() => {
      area(50, 90, 104, 143, (x, y) => {
        const dx = x - 77, dy = y - 117;
        if (y < 117 && dx * dx + dy * dy > 27 * 27) return 0;
        const r = y < 117 ? Math.hypot(dx, dy) : Math.abs(dx);
        if (r < 20) return 0;
        const seg = y < 117 ? mod(Math.atan2(dy, dx) * 8.5, 4) < 0.45 : mod(y - 117, 9) < 1.2;
        return seg ? REDROOF[0] : pick(REDROOF, 0.68 - dx / 80 - (r - 20) / 26 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.24, x, y);
      });
      rect(48, 137, 59, 7, STONE[3]); rect(48, 137, 59, 2, STONE[5]);
    });
    // 道具掛け
    part(() => {
      rect(108, 90, 22, 3, WOOD[4]);
      line(112, 93, 112, 112, WOOD[3], 2); rect(108, 93, 9, 5, IRON[3]); rect(108, 93, 9, 1, IRON[4]);
      line(123, 93, 121, 112, IRON[4], 2); line(123, 93, 126, 112, IRON[3], 2); rect(122, 97, 3, 3, IRON[2]);
    });
    pane(29, 82, 13, 10, WARM, DARKWOOD, false);
    // 水桶
    part(() => {
      area(12, 130, 34, 147, (x, y) => (y === 134 || y === 143) ? pick(IRON, 0.8 - (x - 12) / 40, x, y) : pick(WOOD, 0.72 - (x - 12) / 40 - (x % 5 === 0 ? 0.3 : 0), x, y));
      oval(23, 130, 11, 3, WOOD[5]); oval(23, 130, 9, 2, COOL[3]); rect(17, 129, 6, 1, COOL[5]);
    });
    // 看板の腕木
    part(() => { rect(12, 82, 27, 3, IRON[2]); rect(12, 82, 27, 1, IRON[4]); });
    tuft(44, 148); tuft(146, 138);
  });
  const anvil = layer(() => {
    part(() => {
      poly([[111, 135], [134, 135], [137, 148], [108, 148]], planks(WOOD, 5, true, 0.56));
      rect(111, 134, 24, 3, WOOD[5]);
    });
    part(() => {
      poly([[100, 116], [108, 114], [142, 114], [142, 121], [132, 122], [128, 127], [132, 134], [113, 134], [117, 127], [113, 122], [108, 121]], (x, y) => {
        if (y < 117) return pick(IRON, 0.98 - (x - 100) / 140, x, y);
        return pick(IRON, 0.6 - (x - 100) / 90 - (y - 116) / 60 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14, x, y);
      });
      rect(108, 114, 34, 1, STONE[6]);
    });
  });

  // 炉の中でゆらめく炎
  function forge(f) {
    part(() => {
      area(57, 96, 97, 137, (x, y) => {
        const dx = x - 77, dy = y - 117;
        if (y < 117 && dx * dx + dy * dy > 400) return 0;
        const v = (136 - y) / 38;
        let best = 0;
        for (let i = 0; i < 5; i++) {
          const bx = 63 + i * 7;
          const h = (i === 2 ? 0.86 : i & 1 ? 0.64 : 0.46) * (1 + 0.2 * Math.sin(f / 48 * TAU * (3 + i % 3) + i * 2.2));
          if (v >= h) continue;
          const xc = bx + Math.sin(v * 7 - f / 48 * TAU * 4 + i) * 3 * v;
          const s = (1 - Math.abs(x - xc) / (7.5 * (1 - v / h) + 0.6)) * (1 - v * 0.4);
          if (s > best) best = s;
        }
        if (y > 129) {
          const n = noise(x * 0.4, y * 0.5 + 9) + 0.22 * Math.sin(f / 48 * TAU * 2 + x * 0.5);
          return n > 0.72 ? FIRE[5] : n > 0.54 ? FIRE[3] : n > 0.4 ? FIRE[1] : IRON[1];
        }
        if (best <= 0) return pick([IRON[0], FIRE[0], FIRE[1]], 0.1 + Math.max(0, 1 - Math.hypot(dx / 22, (y - 130) / 26)), x, y);
        return pick(FIRE, 0.22 + best * 0.95, x, y);
      });
    }, IRON[0]);
  }
  // 剣の吊り看板
  function sign(f) {
    const a = wave(f, 1, 1) * 0.15;
    part(() => {
      rot(23, 84, a, -12, 12, 0, 37, (u, v, x, y) => {
        if (v < 7) return Math.abs(Math.abs(u) - 7) < 1 ? IRON[3] : 0;
        if (Math.abs(u) > 11 || (v > 30 && Math.abs(u) > 11 - (v - 30) * 1.7)) return 0;
        if (v < 9 || Math.abs(u) > 9 || (v > 29 && Math.abs(u) > 9 - (v - 29) * 1.7)) return pick(GILT, 0.7 - (u + v - 20) / 50, x, y);
        if (Math.abs(u) < 2.4 && v > 10 && v < 25) return pick(STONE, u < 0 ? 0.98 : 0.64, x, y);
        if (Math.abs(u) < 2.4 - (v - 25) * 0.9 && v >= 25) return STONE[5];
        if (Math.abs(u) < 6.4 && v > 14.5 && v < 17.5) return pick(GILT, 0.8 - u / 30, x, y);
        return pick(WOOD, 0.34 - u / 70 + (noise(x * 0.8, y * 0.2) - 0.5) * 0.3, x, y);
      });
    });
  }

  function scene(f) {
    const SMOKE = [STONE[1], STONE[2], STONE[3], STONE[4], STONE[5]];
    for (let i = 2; i >= 0; i--) {
      const t = mod(f + i * 16, 48) / 48;
      puff(115 + t * 18 + 3 * Math.sin(t * TAU), 20 - t * 7, 5 + 5 * t - Math.max(0, t - 0.68) * 18, SMOKE, STONE[0]);
    }
    stamp(base);
    forge(f);
    // 炎の照り返し
    const glow = wave(f, 4, 0) > 0;
    for (let y = 137; y < 144; y++) for (let x = 56; x < 99; x++) {
      if (bayer(x, y) < (glow ? 0.55 : 0.3) * (1 - Math.abs(x - 77) / 24)) G[y * N + x] = y < 139 ? FIRE[4] : FIRE[2];
    }
    stamp(anvil);
    sign(f);
    for (let i = 0; i < 12; i++) {
      const t = mod(f * 2 + i * 8, 48) / 48;
      const x = 77 + (hash(i, 1) - 0.5) * 30 + Math.sin(t * 9 + i) * 3 + (hash(i, 2) - 0.5) * 16 * t;
      const y = 126 - t * 52;
      if (t < 0.85) part(() => { rect(x, y, t < 0.5 ? 2 : 1, t < 0.5 ? 2 : 1, FIRE[t < 0.4 ? 5 : 3]); }, t < 0.5 ? FIRE[0] : 0);
    }
    // 金床の火花
    const hit = mod(f, 24);
    if (hit < 8) {
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI + 0.35 + i * 0.49;
        const d = 4 + hit * 2.6;
        part(() => line(121 + Math.cos(a) * d, 112 + Math.sin(a) * d * 0.8 + hit * hit * 0.12, 121 + Math.cos(a) * (d + 4), 112 + Math.sin(a) * (d + 4) * 0.8 + hit * hit * 0.12, FIRE[5]), FIRE[1]);
      }
      spark(121, 112, 7 - hit, FIRE[5], FIRE[1]);
    }
    if (mod(f, 16) < 8) { rect(31, 85, 3, 2, WARM[6]); }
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
return bld_weapon_smithy_hi;
},
function(){
const bld_ramen_stall_hi = (() => {
  // 屋台のラーメン屋　12fps・48コマ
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

  const CLOTH = R("4a0818 78101e a81c24 d02e2a e84a34 f8704a ffa070");
  const LAMP = R("6e0a14 a8161c da2c22 f45428 ff8434 ffb450 ffe08a");
  const BOWL = R("7a6a90 a89cbc d4cce0 f4f0f6 ffffff");
  const CX = 80;

  const base = layer(() => {
    // 地面の影と石畳
    part(() => {
      oval(CX, 146, 69, 7, (x, y) => {
        const s = mod(x + (y < 146 ? 7 : 0), 15) === 0 || y === 146;
        return pick(STONE, (s ? 0.18 : 0.42) + (noise(x * 0.4, y * 0.6) - 0.5) * 0.3, x, y);
      });
    });
    // 奥の板壁と柱
    part(() => {
      area(30, 48, 128, 103, (x, y) => pick(DARKWOOD, 0.3 - (y < 58 ? 0.14 : 0) + (mod(x, 11) === 0 ? -0.16 : 0) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.24, x, y));
    });
    part(() => {
      for (const x of [25, 128]) {
        area(x, 42, x + 6, 104, (X, Y) => pick(WOOD, 0.8 - (X - x) / 7 * 0.6 + (noise(X, Y * 0.12) - 0.5) * 0.3, X, Y));
      }
    });
    // 品書きの札（絵のみ）
    part(() => {
      for (let i = 0; i < 4; i++) {
        const x = 76 + i * 12;
        rect(x, 76, 9, 15, PLASTER[4]); rect(x, 76, 9, 2, WOOD[4]);
        oval(x + 4, 85, 3, 2, i & 1 ? CLOTH[3] : WOOD[3]); rect(x + 2, 81, 5, 1, DARKWOOD[2]);
      }
    });
    // 屋根
    part(() => {
      poly([[30, 20], [130, 20], [148, 40], [12, 40]], (x, y) => {
        const s = mod(x - 80 + (x - 80) * (40 - y) / 90, 11);
        return pick(WOOD, (s < 1.4 ? 0.24 : s < 3 ? 0.82 : 0.6) - (x - 80) / 320 - (y - 20) / 130 + (noise(x * 0.2, y * 0.5) - 0.5) * 0.24, x, y);
      });
    });
    part(() => {
      rect(28, 15, 105, 7, CLOTH[2]); rect(28, 15, 105, 2, CLOTH[5]); rect(28, 21, 105, 1, CLOTH[0]);
      for (const x of [28, 128]) { rect(x, 14, 5, 9, GILT[2]); rect(x, 14, 2, 9, GILT[4]); }
      rect(10, 39, 141, 8, CLOTH[2]); rect(10, 39, 141, 2, CLOTH[5]); rect(10, 46, 141, 1, CLOTH[0]);
      for (let x = 18; x < 150; x += 16) { oval(x, 43, 1.6, 1.6, GILT[3]); px(x - 1, 42, GILT[5]); }
    });
    darken(31, 48, 97, 5);
    // 屋台の胴
    part(() => {
      area(22, 107, 138, 133, (x, y) => {
        if (y < 110 || y > 130) return pick(WOOD, 0.62 - (x - 22) / 340 + (y === 107 || y === 131 ? 0.24 : 0), x, y);
        const s = mod(x - 22, 29);
        if (s < 4) return pick(WOOD, 0.8 - s * 0.14, x, y);
        if (s < 6 || y < 112) return CLOTH[0];
        return pick(CLOTH, 0.58 - (x - 22) / 400 + (noise(x * 0.9, y * 0.15) - 0.5) * 0.26, x, y);
      });
      for (let i = 0; i < 4; i++) {
        const x = 39 + i * 29;
        oval(x, 120, 6, 6, GILT[2]); oval(x, 120, 4, 4, CLOTH[2]); rect(x - 1, 117, 3, 7, GILT[4]); rect(x - 3, 119, 7, 3, GILT[4]);
      }
    });
    // 引き手
    part(() => { line(136, 114, 149, 108, WOOD[4], 4); line(147, 106, 150, 112, WOOD[5], 4); });
    part(() => {
      rect(17, 100, 126, 8, WOOD[4]); rect(17, 100, 126, 2, WOOD[6]); rect(17, 106, 126, 2, WOOD[2]);
      for (let x = 20; x < 140; x += 23) rect(x, 103, 9, 1, WOOD[3]);
    });
  });
  const counter = layer(() => {
    // 寸胴鍋
    part(() => {
      area(34, 80, 62, 99, cyl(34, 63, STONE));
      rect(34, 84, 29, 2, STONE[2]); rect(34, 93, 29, 1, STONE[5]);
      oval(48, 80, 14, 3.5, STONE[5]); oval(48, 80, 11, 2.2, WARM[2]);
      rect(29, 85, 5, 3, IRON[3]); rect(63, 85, 5, 3, IRON[2]);
    });
    // どんぶり
    for (const b of [[97, 98], [124, 98]]) {
      const x = b[0];
      part(() => {
        poly([[x - 12, 89], [x + 12, 89], [x + 7, 99], [x - 7, 99]], cyl(x - 12, x + 13, BOWL));
        rect(x - 11, 92, 23, 2, CLOTH[3]);
        oval(x, 89, 12.5, 4, BOWL[4]);
        oval(x, 89, 10, 2.8, (X, Y) => pick(WARM, 0.45 - (X - x) / 40, X, Y));
        for (let i = -7; i <= 6; i += 2) px(x + i, 89 + (i & 2 ? 1 : 0), WARM[5]);
        oval(x - 4, 87, 3.5, 2.4, PLASTER[5]); oval(x - 4, 87, 2, 1.2, WARM[3]);
        oval(x + 4, 87, 4, 2.4, REDROOF[4]); px(x + 4, 87, PLASTER[4]);
        rect(x, 86, 2, 3, LEAF[4]); px(x + 1, 85, LEAF[5]);
      });
    }
    part(() => { line(101, 86, 114, 80, WOOD[5], 1); line(103, 88, 116, 83, WOOD[5], 1); }, WOOD[1]);
    // 調味料の瓶
    part(() => { rect(73, 90, 7, 10, CLOTH[3]); rect(74, 87, 5, 3, IRON[3]); rect(74, 91, 2, 7, CLOTH[5]); });
    part(() => { rect(83, 92, 6, 8, DARKWOOD[3]); rect(84, 89, 4, 3, CLOTH[2]); rect(84, 93, 2, 5, DARKWOOD[5]); });
  });

  function noren(f) {
    for (let i = 0; i < 6; i++) {
      const x0 = 34 + i * 15.6;
      const sw = Math.sin(f / 48 * TAU * 2 - i * 0.8);
      part(() => {
        for (let y = 48; y < 73; y++) {
          const v = (y - 48) / 24, dx = sw * 2.8 * v * v;
          for (let k = 0; k < 14; k++) {
            const x = Math.round(x0 + dx + k);
            let t = 0.6 + 0.26 * Math.sin(k / 13 * TAU + sw * v * 2) - (y < 53 ? 0.2 : 0);
            if (y > 68 && y < 71) { px(x, y, pick([PLASTER[2], PLASTER[4], PLASTER[5]], t, x, y)); continue; }
            const d = Math.hypot(k - 6.5, y - 60);
            if (d < 4.4 && d > 2.6) { px(x, y, PLASTER[d > 3.4 ? 5 : 4]); continue; }
            px(x, y, pick(CLOTH, t, x, y));
          }
        }
      }, CLOTH[0]);
    }
    part(() => { rect(32, 47, 96, 3, WOOD[4]); rect(32, 47, 96, 1, WOOD[6]); });
  }
  function lantern(cx, f, ph) {
    const a = Math.sin(f / 48 * TAU + ph) * 0.085;
    const glow = 0.08 * Math.sin(f / 48 * TAU * 4 + ph * 3);
    part(() => {
      rot(cx, 47, a, -12, 12, 0, 49, (u, v, x, y) => {
        if (v < 9) return Math.abs(u) < 1 ? IRON[2] : 0;
        if (v < 14 || (v >= 40 && v < 45)) return Math.abs(u) <= 6.5 ? pick(IRON, 0.7 - u / 12, x, y) : 0;
        if (v >= 45) return Math.abs(u) < 1.2 || (v > 46.5 && Math.abs(u) < 2.6) ? pick(GILT, 0.8 - u / 6, x, y) : 0;
        const q = (v - 27) / 14, w = 11.5 * Math.sqrt(Math.max(0, 1 - q * q * 0.72));
        if (Math.abs(u) > w) return 0;
        let t = 0.82 - Math.pow(u / w, 2) * 0.55 - q * q * 0.16 - u / 60 + glow;
        if (mod(v - 14, 4.4) < 1) t -= 0.22;
        if (Math.hypot(u, v - 27) < 5 && Math.hypot(u, v - 27) > 3) t += 0.3;
        return pick(LAMP, t, x, y);
      });
    });
  }

  function scene(f) {
    stamp(base);
    stamp(counter);
    noren(f);
    wheel(47, 135, 15, 0.3);
    wheel(113, 135, 15, 0.3);
    lantern(24, f, 0);
    lantern(136, f, 2);
    // 立ちのぼる湯気
    const STEAM = [STONE[5], STONE[6], WHITE, WHITE, WHITE];
    for (let i = 0; i < 4; i++) {
      const t = mod(f + i * 12, 48) / 48;
      puff(47 + Math.sin(t * TAU + i) * 5 + t * 5, 75 - t * 24, 2.5 + 4.5 * t - Math.max(0, t - 0.66) * 17, STEAM, STONE[3]);
    }
    for (let i = 0; i < 4; i++) {
      const t = mod(f + i * 12 + 6, 48) / 48;
      const x = (i & 1 ? 124 : 97) + Math.sin(t * TAU * 2 + i) * 3;
      puff(x, 83 - t * 14, 1.6 + 2 * t - Math.max(0, t - 0.6) * 8, STEAM, STONE[3]);
    }
    spark(36, 17, 6 * pulse(f, 14, 20, 23, 30), GILT[5], CLOTH[0]);
    spark(55, 84, 5 * pulse(f, 32, 37, 40, 46), WHITE, STONE[1]);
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
return bld_ramen_stall_hi;
},
function(){
const bld_beach_hut_hi = (() => {
  // 海の家小屋　12fps・48コマ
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

  const WHITEWOOD = R("7488ac a2b6d0 ccdbe8 eaf2f6 ffffff");
  const BLUE = R("0e2458 164286 2266b4 3492d8 5cbcec 96dcf6 d0f4ff");
  const RED = R("5c0a20 94121e c8221e ee4430 ff7450 ffa880");
  const SAND = R("9a6c40 bc8e54 d8b06c eccc88 fae2a8 fff4cc");
  const CX = 82;

  const base = layer(() => {
    // 砂浜
    part(() => {
      oval(CX, 140, 70, 11, (x, y) => {
        let t = 0.72 - (x - CX) / 300 - (y - 140) / 40 + (noise(x * 0.4, y * 0.7) - 0.5) * 0.3;
        if (hash(x, y) > 0.94) t += 0.25; else if (hash(y, x) < 0.06) t -= 0.25;
        return pick(SAND, t, x, y);
      });
    });
    // 小屋の板壁
    part(() => {
      area(36, 64, 130, 134, (x, y) => {
        const n = Math.floor((x - 36) / 8), l = (x - 36) % 8;
        const r = n & 1 ? BLUE.slice(2) : WHITEWOOD;
        let t = (n & 1 ? 0.56 : 0.72) - (x - CX) / 260 + (noise(x * 0.9, y * 0.1) - 0.5) * 0.24;
        if (l === 0) t -= 0.35; else if (l === 1) t += 0.14;
        return pick(r, t, x, y);
      });
    });
    // 売り場の開口部
    part(() => {
      rect(47, 82, 68, 36, WOOD[4]); rect(47, 82, 68, 2, WOOD[6]);
    });
    part(() => {
      area(51, 86, 110, 114, (x, y) => pick(DARKWOOD, 0.34 + (y - 86) / 90 + (mod(y, 9) === 0 ? -0.2 : 0), x, y));
      rect(53, 97, 56, 2, WOOD[4]);
      for (let i = 0; i < 6; i++) {
        const x = 56 + i * 9;
        rect(x, 90, 4, 7, [BLUE[4], RED[3], GILT[3], LEAF[4], COOL[4], RED[4]][i]); rect(x + 1, 87, 2, 3, WHITEWOOD[3]); px(x, 91, WHITE);
      }
    }, DARKWOOD[0]);
    // かき氷
    [[63, RED], [81, BLUE.slice(1)], [99, GILT]].forEach(([x, syrup]) => {
      part(() => {
        poly([[x - 6, 107], [x + 7, 107], [x + 3, 114], [x - 2, 114]], cyl(x - 6, x + 8, COOL.slice(2)));
        oval(x, 106, 7, 5.5, (X, Y) => Y > 107 ? 0 : Y < 104 + Math.sin(X * 1.3) * 1.6 ? pick(syrup, 0.68 - (X - x) / 22, X, Y) : pick(WHITEWOOD, 0.8 - (X - x) / 20, X, Y));
        px(x - 3, 102, WHITE);
      });
    });
    part(() => {
      rect(44, 114, 74, 7, WOOD[5]); rect(44, 114, 74, 2, WOOD[6]); rect(44, 120, 74, 1, WOOD[2]);
      for (let x = 50; x < 114; x += 8) rect(x, 123, 3, 10, BLUE[2]);
    });
    // 三角屋根（青い板ぶき）
    part(() => {
      poly([[83, 24], [146, 64], [146, 68], [20, 68], [20, 64]], (x, y) => tiles(BLUE, 10, 7, x < CX ? 0.68 : 0.46)(x, y));
    });
    part(() => {
      line(83, 24, 21, 63, WHITEWOOD[4], 3); line(83, 24, 145, 63, WHITEWOOD[2], 3);
      rect(20, 66, 127, 5, WOOD[4]); rect(20, 66, 127, 1, WOOD[6]);
    });
    // サーフボード
    part(() => {
      rot(27, 104, 0.09, -12, 12, -39, 39, (u, v, x, y) => {
        const q = v / 39, w = 11 * Math.pow(Math.max(0, 1 - q * q), 0.62);
        if (Math.abs(u) > w) return 0;
        const d = v + Math.abs(u) * 1.1;
        let t = 0.72 - u / 22;
        if (Math.abs(u) < 1) return pick(RED, t, x, y);
        if (d > -10 && d < -2) return pick(RED, t, x, y);
        if (d > 2 && d < 8) return pick(BLUE, t, x, y);
        if (Math.abs(u) > w - 1.6) return pick(GILT, t - 0.1, x, y);
        return pick(GILT, t + 0.24, x, y);
      });
    });
    // 浮き輪
    part(() => {
      area(108, 98, 140, 130, (x, y) => {
        const dx = x - 124, dy = y - 114, d = Math.hypot(dx, dy);
        if (d > 15.4 || d < 6.4) return 0;
        const q = (d - 10.9) / 4.5;
        const seg = Math.floor(mod(Math.atan2(dy, dx) + Math.PI / 8, TAU) / (Math.PI / 4)) & 1;
        const t = 0.82 - q * q * 0.4 - (dx + dy) / 48 * (1 - q * q * 0.3);
        return seg ? pick(WHITEWOOD, t, x, y) : pick(RED, t - 0.06, x, y);
      });
    });
    // 貝殻とヒトデ
    part(() => {
      const p = [];
      for (let i = 0; i < 10; i++) { const a = -1.4 + i * Math.PI / 5, r = i & 1 ? 2.6 : 7; p.push([46 + Math.cos(a) * r, 140 + Math.sin(a) * r * 0.75]); }
      poly(p, ball(46, 140, 9, 7, RED.slice(1)));
      px(46, 139, RED[5]); px(44, 140, RED[5]); px(48, 140, RED[5]);
    });
    part(() => {
      oval(122, 141, 5, 3.6, ball(122, 141, 6, 5, [SAND[2], PLASTER[3], PLASTER[5], WHITE]));
      for (let i = -3; i <= 3; i += 2) line(122, 144, 122 + i, 138, PLASTER[2]);
    });
  });

  function awning(f) {
    part(() => {
      for (let x = 38; x <= 128; x++) {
        const s = Math.floor((x - 38) / 10), l = (x - 38) % 10;
        const wob = Math.sin(f / 48 * TAU * 2 - x * 0.09);
        const scallop = Math.sin((l + 0.5) / 10 * Math.PI) * 4;
        const bottom = Math.round(79 + scallop + wob * 2);
        for (let y = 71; y <= bottom; y++) {
          let t = 0.74 - (y - 71) / 34 + Math.sin(x * 0.19 - f / 48 * TAU * 2) * 0.14 - (y < 73 ? 0.24 : 0);
          px(x, y, s & 1 ? pick(WHITEWOOD, t + 0.14, x, y) : pick(RED, t, x, y));
        }
      }
    });
  }
  function flag(f) {
    part(() => { rect(82, 11, 2, 14, WOOD[5]); oval(83, 11, 2, 2, GILT[4]); });
    part(() => {
      for (let i = 0; i <= 28; i++) {
        const x = 85 + i;
        const dy = Math.sin(i * 0.28 - f / 48 * TAU * 3) * 2.6 * Math.min(1, i / 10);
        const half = 7 - i * 0.14;
        const slope = Math.cos(i * 0.28 - f / 48 * TAU * 3);
        for (let y = -Math.round(half); y <= Math.round(half); y++) {
          const stripe = Math.abs(y) < 2;
          px(x, 17 + dy + y, pick(stripe ? WHITEWOOD : RED, 0.64 + slope * 0.2 - y / 40, x, y + 17));
        }
      }
    });
  }
  function water(f) {
    part(() => {
      for (let x = 14; x <= 150; x++) {
        const u = (x - CX) / 69;
        if (Math.abs(u) > 1) continue;
        const wob = Math.sin(x * 0.17 - f / 48 * TAU * 2) * 1.6 + Math.sin(x * 0.07 + f / 48 * TAU) * 1.2;
        const top = Math.round(146 + wob - Math.abs(u) * 1);
        const bot = Math.round(146 + Math.sqrt(1 - u * u) * 5);
        for (let y = top; y <= bot; y++) {
          let c = pick(COOL, 0.7 - (y - top) * 0.07 + Math.sin(x * 0.3 + y * 0.9 + f / 48 * TAU * 3) * 0.12, x, y);
          if (y <= top + 1) c = WHITE;
          else if (y === top + 2) c = COOL[5];
          px(x, y, c);
        }
      }
    }, COOL[1]);
  }

  function scene(f) {
    flag(f);
    stamp(base);
    awning(f);
    water(f);
    const GLINTS = [[36, 148], [70, 149], [100, 148], [132, 147], [56, 148], [116, 148]];
    for (let i = 0; i < GLINTS.length; i++) {
      const t = mod(f + i * 8, 48);
      spark(GLINTS[i][0], GLINTS[i][1], 4 * pulse(t, 0, 5, 8, 14), WHITE, COOL[2]);
    }
    spark(20, 76, 6 * pulse(f, 6, 12, 15, 22), WHITE, GILT[1]);
    spark(133, 108, 6 * pulse(f, 26, 32, 35, 42), WHITE, RED[1]);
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
return bld_beach_hut_hi;
},
function(){
const bld_igloo_snow_hi = (() => {
  // 雪のかまくら小屋　12fps・48コマ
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

  const SNOW = R("4a5a90 6c84b8 94b0d8 bcd4ec dcecf8 f2faff ffffff");
  const PINE = R("08262a 0e3c36 175640 24724a 3a9054");
  const CX = 80, FLOOR = 134, RX = 62, RY = 78;

  // 球面に沿った雪ブロックの目地
  function blocks(x, y) {
    const u = (x - CX) / RX, v = (FLOOR - y) / RY;
    const k = Math.sqrt(Math.max(0.001, 1 - v * v));
    const lat = Math.asin(Math.max(0, Math.min(1, v))) / (Math.PI / 2);
    const row = Math.floor(lat * 6.2);
    const lon = Math.asin(Math.max(-1, Math.min(1, u / k)));
    const s = lon * 3.3 + (row & 1) * 0.5 + 10, col = Math.floor(s);
    const lx = (s - col) / 3.3 * RX * k * Math.max(0.3, Math.cos(lon));
    const ly = (lat * 6.2 - row) * 19;
    const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    let t = 0.24 + 0.72 * Math.max(0, -0.46 * u + 0.5 * v + 0.66 * nz) + (hash(col, row) - 0.5) * 0.13 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.12;
    if (ly < 1.3 || (row < 5 && lx < 1.3)) t -= 0.27;
    else if (ly < 3 || (row < 5 && lx < 2.8)) t -= 0.08;
    else if (ly > 13 || lx > 17) t += 0.08;
    if (u > 0.3 && nz < 0.42) t += 0.07;
    return pick(SNOW, t, x, y);
  }
  function pine(x, y, s) {
    part(() => { rect(x - 2, y - 6, 5, 8, DARKWOOD[3]); });
    for (let i = 0; i < 3; i++) {
      const top = y - 14 * s - i * 11 * s, w = (15 - i * 3) * s, bot = top + 15 * s;
      part(() => {
        poly([[x, top - 5 * s], [x + w, bot], [x - w, bot]], (X, Y) => pick(PINE, 0.62 - (X - x) / (w * 2.6) + (noise(X * 0.6, Y * 0.9) - 0.5) * 0.5, X, Y));
        poly([[x, top - 5 * s], [x + w * 0.5, top + 4 * s], [x + w * 0.2, top + 2 * s], [x - w * 0.15, top + 6 * s], [x - w * 0.55, top + 4 * s]], (X, Y) => pick(SNOW, 0.9 - (X - x) / (w * 2), X, Y));
      });
    }
  }

  const base = layer(() => {
    pine(23, 130, 1);
    pine(139, 122, 0.85);
    // 雪原
    part(() => {
      oval(CX, 139, 70, 12, (x, y) => {
        const n = noise(x * 0.09, y * 0.22);
        let t = 0.8 - (x - CX) / 300 - (y - 139) / 36 + (n - 0.5) * 0.4;
        if (hash(x, y) > 0.96) t = 1;
        return pick(SNOW, t, x, y);
      });
    }, SNOW[0]);
    // かまくら本体
    part(() => {
      area(CX - RX, FLOOR - RY, CX + RX, FLOOR + 5, (x, y) => {
        const u = (x - CX) / RX, v = (FLOOR - y) / RY;
        if (v >= 0) return u * u + v * v > 1 ? 0 : blocks(x, y);
        return Math.abs(u) > 1 - v * v * 30 ? 0 : pick(SNOW, 0.34 - u * 0.2, x, y);
      });
    }, SNOW[0]);
    // 入り口のアーチ
    part(() => {
      area(50, 82, 112, 143, (x, y) => {
        const dx = x - 80, dy = y - 113;
        const r = dy < 0 ? Math.hypot(dx, dy) : Math.abs(dx);
        if (r > 30) return 0;
        const seg = dy < 0 ? mod(Math.atan2(dy, dx) * 9.6, 5) * r / 9.6 < 1.3 : mod(dy, 12) < 1.3;
        let t = 0.82 - dx / 90 - (r > 26 ? 0.18 : 0) - (dy < -20 ? -0.08 : 0) + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14;
        if (seg && r > 21) t -= 0.34;
        return pick(SNOW, t, x, y);
      });
    }, SNOW[0]);
    part(() => {
      area(59, 92, 101, 141, (x, y) => {
        const dx = x - 80, dy = y - 113;
        const r = dy < 0 ? Math.hypot(dx, dy) : Math.abs(dx);
        return r > 21 ? 0 : pick(SNOW, 0.2 + dx / 70 + r / 90, x, y);
      });
    }, SNOW[1]);
    // 雪だるま
    part(() => { oval(128, 138, 11, 10, ball(128, 138, 12, 11, SNOW.slice(1))); });
    part(() => { oval(128, 123, 8, 7.5, ball(128, 123, 9, 9, SNOW.slice(1))); });
    part(() => {
      rect(121, 129, 15, 4, REDROOF[3]); rect(121, 129, 15, 1, REDROOF[5]); rect(131, 133, 4, 8, REDROOF[2]); rect(131, 133, 1, 8, REDROOF[4]);
    });
    part(() => {
      rect(121, 114, 14, 3, IRON[3]); rect(123, 107, 10, 7, IRON[2]); rect(123, 107, 3, 7, IRON[4]); rect(123, 112, 10, 2, REDROOF[3]);
    });
    px(125, 121, INK); px(126, 121, INK); px(131, 121, INK); px(132, 121, INK);
    rect(128, 123, 5, 2, WARM[2]); rect(128, 123, 3, 1, WARM[4]);
    px(128, 136, INK); px(128, 141, INK);
    // 手前の雪の盛り上がり
    part(() => {
      for (const s of [[44, 142, 12, 6], [58, 147, 9, 4], [108, 146, 11, 5]]) oval(s[0], s[1], s[2], s[3], ball(s[0], s[1], s[2] + 2, s[3] + 3, SNOW.slice(2)));
    }, SNOW[1]);
  });

  // 奥の灯り
  function hearth(f) {
    const flick = 0.07 * wave(f, 5, 0) + 0.05 * wave(f, 9, 2);
    for (let y = 96; y <= 140; y++) for (let x = 63; x <= 97; x++) {
      const dx = x - 80, dy = y - 116;
      const r = dy < 0 ? Math.hypot(dx, dy) : Math.abs(dx);
      if (r > 17) continue;
      const d = Math.hypot(dx / 20, (y - 126) / 27);
      px(x, y, pick(WARM, 1.02 - d * 0.85 + flick, x, y));
    }
    // 木箱の上のランタン
    part(() => {
      rect(69, 130, 23, 11, planks(WOOD, 6, false, 0.52));
      rect(69, 130, 23, 2, WOOD[6]); rect(69, 139, 23, 2, WOOD[2]); rect(69, 130, 2, 11, WOOD[5]); rect(90, 130, 2, 11, WOOD[2]);
      line(71, 138, 89, 132, WOOD[2], 2);
    }, DARKWOOD[0]);
    part(() => {
      rect(73, 127, 15, 3, IRON[2]); rect(73, 127, 15, 1, IRON[4]);
      rect(73, 108, 15, 3, IRON[2]); rect(73, 108, 15, 1, IRON[4]); rect(76, 105, 9, 3, IRON[3]);
      for (let a = 3.3; a < 6.2; a += 0.08) px(80 + Math.cos(a) * 6, 105 + Math.sin(a) * 6, IRON[2]);
      rect(74, 111, 13, 16, (x, y) => pick([WARM[3], WARM[4], WARM[5], WARM[6]], 1.05 - Math.hypot((x - 80) / 8, (y - 120) / 10) * 0.8 + flick, x, y));
      rect(74, 111, 1, 16, IRON[2]); rect(86, 111, 1, 16, IRON[2]);
    }, IRON[0]);
    part(() => {
      const h = 10 + 2.4 * wave(f, 5, 0), lean = wave(f, 7, 1) * 1.6;
      poly([[76, 123], [78, 119], [80 + lean, 125 - h], [83, 119], [85, 123], [83, 126], [78, 126]], vg(125 - h, 126, [WARM[2], WARM[2], WARM[3], WARM[4]]));
      oval(80, 123, 2, 2.6, WHITE);
    }, WARM[0]);
    // 雪面にこぼれる明かり
    for (let y = 141; y <= 150; y++) for (let x = 60; x <= 100; x++) {
      const k = y * N + x;
      if (G[k] && bayer(x, y) < (0.75 + flick * 2) * (1 - Math.hypot((x - 80) / 20, (y - 141) / 10))) G[k] = y < 145 ? WARM[5] : WARM[4];
    }
  }
  const FLAKES = [];
  for (let i = 0; i < 24; i++) FLAKES.push([18 + (i * 53) % 128 + hash(i, 1) * 6, hash(i, 2) * 128, i % 6 === 0 ? 4 : i % 3 === 0 ? 2 : 1]);

  function scene(f) {
    stamp(base);
    hearth(f);
    for (let i = 0; i < FLAKES.length; i++) {
      const s = FLAKES[i];
      const t = mod(s[1] + f * 128 / 48, 128);
      const x = Math.round(s[0] + 3.5 * wave(f, 2, i)), y = Math.round(16 + t);
      part(() => {
        const r = s[2];
        if (r === 4) {
          line(x - 4, y, x + 4, y, SNOW[5]); line(x, y - 4, x, y + 4, SNOW[5]);
          line(x - 3, y - 3, x + 3, y + 3, SNOW[4]); line(x - 3, y + 3, x + 3, y - 3, SNOW[4]);
          rect(x - 1, y - 1, 3, 3, WHITE);
        } else if (r === 2) { rect(x - 1, y, 3, 1, WHITE); rect(x, y - 1, 1, 3, WHITE); }
        else rect(x, y, 2, 2, SNOW[6]);
      }, SNOW[1]);
    }
    spark(52, 72, 6 * pulse(f, 8, 14, 17, 24), WHITE, SNOW[1]);
    spark(106, 92, 5 * pulse(f, 30, 36, 39, 46), WHITE, SNOW[1]);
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
return bld_igloo_snow_hi;
},
function(){
const veh_ambulance_mini_hi = (() => {
  // 小さな救急車　12fps・48コマ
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

  const BODY = R("6a6490 948eb4 bcb8d2 dedcea f4f2f8 ffffff");
  const RED = R("56081e 8e0e22 c41a24 ea3a30 ff6a4c ffa484");
  const AMB = R("8a4006 d8780c ffb020 ffe070 fff8d0");

  const body = layer(() => {
    // 後部の箱
    part(() => {
      poly([[16, 54], [22, 48], [100, 48], [106, 54], [106, 120], [12, 120], [12, 60]], (x, y) => {
        let t = 0.82 - (y - 48) / 150 - (x - 12) / 700;
        if (y < 56) t += 0.16;
        if (y > 112) t -= 0.3;
        if (Math.abs(x - y * 0.6 + 8) < 7 || Math.abs(x - y * 0.6 - 8) < 2) t += 0.14;
        return pick(BODY, t, x, y);
      });
    });
    // 運転席
    part(() => {
      poly([[104, 64], [127, 64], [134, 69], [143, 88], [151, 93], [152, 120], [104, 120]], (x, y) => {
        let t = 0.76 - (y - 64) / 150 - (x - 104) / 260;
        if (y < 69) t += 0.2;
        if (y > 112) t -= 0.3;
        return pick(BODY, t, x, y);
      });
    });
    // 赤い帯
    part(() => {
      area(13, 92, 151, 103, (x, y) => {
        if (x > 105 && y < 95 && x > 145) return 0;
        return pick(RED, 0.7 - (y - 92) / 22 - (x - 13) / 600, x, y);
      });
      area(13, 106, 151, 107, RED[2]);
    }, RED[0]);
    // 後部ドアと合わせ目
    part(() => { rect(34, 56, 1, 62, BODY[1]); rect(35, 56, 1, 62, BODY[5]); rect(94, 56, 1, 62, BODY[1]); rect(95, 56, 1, 62, BODY[5]); }, 0);
    part(() => { rect(29, 78, 3, 9, IRON[3]); rect(29, 78, 1, 9, STONE[5]); rect(115, 96, 9, 3, IRON[3]); rect(115, 96, 9, 1, STONE[5]); }, BODY[0]);
    // 後部の小窓
    pane(17, 61, 12, 17, COOL, BODY, false);
    // ハートの紋章
    part(() => {
      oval(64, 71, 18, 18, ball(64, 71, 21, 21, BODY.slice(2)));
    }, BODY[0]);
    part(() => {
      area(50, 58, 78, 86, (x, y) => {
        const u = (x - 64) / 12, v = (70 - y) / 11.5;
        const q = u * u + v * v - 1;
        if (q * q * q - u * u * v * v * v > 0) return 0;
        return pick(RED, 0.66 - u * 0.24 + v * 0.22, x, y);
      });
      oval(58, 65, 2.5, 2, RED[5]); px(57, 64, WHITE);
    }, RED[0]);
    // 運転席の窓とドア
    part(() => {
      poly([[110, 69], [126, 69], [131, 72], [139, 89], [110, 89]], (x, y) => {
        const d = x + y * 0.7;
        let t = 0.62 - (y - 69) / 48;
        if ((d > 176 && d < 184) || (d > 188 && d < 191)) t += 0.34;
        return pick(COOL, t, x, y);
      });
      // 運転手
      oval(121, 83, 5, 5, ball(121, 83, 6, 6, [PLASTER[1], PLASTER[2], PLASTER[3], PLASTER[4]]));
      poly([[115, 82], [118, 76], [125, 77], [127, 81]], BODY[4]);
      rect(120, 78, 3, 2, RED[3]);
      rect(116, 87, 11, 3, COOL[1]);
      px(124, 83, INK); px(124, 84, INK);
    }, IRON[2]);
    part(() => { rect(107, 66, 1, 52, BODY[1]); rect(142, 91, 1, 27, BODY[1]); }, 0);
    part(() => { rect(138, 80, 5, 9, IRON[2]); rect(139, 81, 2, 5, STONE[5]); });
    // 前後の灯火とバンパー
    part(() => { rect(147, 97, 5, 8, AMB[3]); rect(147, 97, 2, 8, AMB[4]); });
    part(() => { rect(12, 94, 4, 12, RED[3]); rect(12, 94, 2, 5, AMB[2]); });
    part(() => {
      rect(10, 116, 144, 7, STONE[3]); rect(10, 116, 144, 2, STONE[6]); rect(10, 122, 144, 1, STONE[1]);
    });
    // タイヤ周りの張り出し
    for (const x of [40, 124]) {
      part(() => { area(x - 21, 99, x + 21, 122, (X, Y) => Math.hypot(X - x, Y - 123) > 21 ? 0 : Math.hypot(X - x, Y - 123) > 19 ? BODY[1] : IRON[0]); });
    }
    // 屋根の台座
    part(() => { rect(24, 44, 22, 5, IRON[3]); rect(111, 60, 20, 5, IRON[3]); rect(58, 44, 30, 4, BODY[2]); rect(58, 44, 30, 1, BODY[5]); });
  });

  function beacon(cx, cy, on, f, dy) {
    part(() => {
      oval(cx, cy + dy, 9, 10, (x, y) => {
        if (y > cy + dy + 1) return 0;
        const u = (x - cx) / 9;
        return pick(on ? [RED[2], RED[3], RED[4], AMB[2], AMB[4]] : [RED[0], RED[1], RED[2], RED[3]], 0.66 - u * 0.3 - (y - cy - dy) / 30, x, y);
      });
      rect(cx - 9, cy + dy + 1, 19, 3, IRON[2]);
      rect(cx - 5, cy + dy - 6, 3, 4, on ? WHITE : RED[4]);
    });
    if (!on) return;
    const k = mod(f, 6) < 3 ? 1 : 0.72;
    part(() => {
      for (let i = 0; i < 5; i++) {
        const a = Math.PI + i * Math.PI / 4;
        const r0 = 14, r1 = 14 + (i & 1 ? 7 : 10) * k;
        line(cx + Math.cos(a) * r0, cy + dy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + dy + Math.sin(a) * r1, AMB[3], 3);
      }
    }, RED[2]);
  }

  function scene(f) {
    const dy = -Math.round(1.4 + 1.4 * wave(f, 4, 0));
    // 路面の影と走行線
    part(() => { oval(82, 139, 68, 5, (x, y) => bayer(x, y) < 0.7 ? STONE[2] : STONE[1]); }, 0);
    for (let i = 0; i < 4; i++) {
      const x = 134 - mod(f * 4 + i * 48, 192) * 0.6;
      part(() => { rect(x, 145, 14, 2, STONE[4]); }, STONE[1]);
    }
    stamp(body, 0, dy);
    const first = mod(f, 16) < 8;
    beacon(35, 40, first, f, dy);
    beacon(121, 56, !first, f, dy);
    wheel(40, 123, 17, f / 48 * TAU * 4);
    wheel(124, 123, 17, f / 48 * TAU * 4);
    // 車体の照り返し
    shine(14, 50 + dy, 90, 40, f * 5 - 50, 5);
    spark(96, 56 + dy, 6 * pulse(f, 20, 26, 29, 36), WHITE, BODY[0]);
    // 排気の煙
    for (let i = 0; i < 2; i++) {
      const t = mod(f + i * 12, 24) / 24;
      puff(17 - t * 4, 130 - t * 8, 2 + 3 * t - Math.max(0, t - 0.7) * 10, [STONE[4], STONE[5], STONE[6], WHITE], STONE[1]);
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
return veh_ambulance_mini_hi;
},
function(){
const veh_fire_truck_mini_hi = (() => {
  // 小さな消防車　12fps・48コマ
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

  const RED = R("43061c 720a1e a41020 d0241e ee4228 ff7040 ffaa78");
  const SILVER = R("3e4266 646a8c 8e96ae b8c0ce dce2e8 ffffff");
  const AMB = R("8a4006 d8780c ffb020 ffe070 fff8d0");
  const paint = (x, y, base) => pick(RED, base + (y < 76 ? 0.06 : 0), x, y);

  const body = layer(() => {
    // 荷台
    part(() => {
      area(12, 76, 106, 119, (x, y) => {
        let t = 0.62 - (y - 76) / 130 - (x - 12) / 700;
        if (y < 80) t += 0.24;
        if (y > 112) t -= 0.24;
        return pick(RED, t, x, y);
      });
    });
    // 運転席
    part(() => {
      poly([[106, 56], [139, 56], [145, 60], [152, 86], [153, 119], [106, 119]], (x, y) => {
        let t = 0.64 - (y - 56) / 170 - (x - 106) / 280;
        if (y < 62) t += 0.24;
        if (y > 112) t -= 0.24;
        return pick(RED, t, x, y);
      });
    });
    // 収納扉（銀のシャッター）
    for (const d of [[17, 83, 22], [43, 83, 26], [73, 83, 28]]) {
      part(() => {
        area(d[0], d[1], d[0] + d[2] - 1, d[1] + 17, (x, y) => pick(SILVER, (mod(y - d[1], 4) === 0 ? 0.34 : mod(y - d[1], 4) === 1 ? 0.84 : 0.66) - (x - d[0]) / (d[2] * 4), x, y));
        rect(d[0] + (d[2] >> 1) - 4, d[1] + 13, 9, 3, IRON[3]);
        rect(d[0] + (d[2] >> 1) - 4, d[1] + 13, 9, 1, STONE[5]);
      }, RED[0]);
    }
    // 白帯と下回り
    part(() => {
      rect(12, 106, 141, 5, SILVER[4]); rect(12, 106, 141, 1, SILVER[5]); rect(12, 110, 141, 1, SILVER[2]);
    }, RED[0]);
    // 窓
    part(() => {
      poly([[112, 62], [138, 62], [141, 65], [147, 84], [112, 84]], (x, y) => {
        const d = x + y * 0.7;
        let t = 0.6 - (y - 62) / 52;
        if ((d > 171 && d < 180) || (d > 184 && d < 187)) t += 0.34;
        return pick(COOL, t, x, y);
      });
      oval(126, 78, 5, 5, ball(126, 78, 6, 6, [PLASTER[1], PLASTER[2], PLASTER[3], PLASTER[4]]));
      poly([[120, 76], [122, 70], [130, 70], [133, 76]], GILT[3]);
      rect(124, 71, 5, 2, GILT[5]);
      px(129, 78, INK); px(129, 79, INK);
      rect(120, 82, 13, 3, IRON[2]);
    }, SILVER[1]);
    part(() => { rect(109, 59, 1, 59, RED[1]); rect(141, 87, 1, 31, RED[1]); rect(110, 87, 31, 1, RED[5]); }, 0);
    part(() => { rect(114, 91, 8, 3, SILVER[4]); rect(114, 91, 8, 1, SILVER[5]); }, RED[0]);
    // 金の紋章
    part(() => {
      oval(131, 98, 6, 6, ball(131, 98, 8, 8, GILT));
      const p = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i & 1 ? 2.2 : 5; p.push([131 + Math.cos(a) * r, 98 + Math.sin(a) * r]); }
      poly(p, RED[2]); px(130, 97, RED[4]);
    }, GILT[0]);
    part(() => { rect(147, 93, 6, 9, AMB[3]); rect(147, 93, 2, 9, AMB[4]); });
    part(() => { rect(150, 70, 3, 10, IRON[3]); rect(149, 66, 5, 7, IRON[2]); rect(150, 67, 2, 4, SILVER[4]); });
    part(() => { rect(12, 95, 3, 9, AMB[2]); });
    part(() => {
      rect(9, 115, 146, 7, SILVER[2]); rect(9, 115, 146, 2, SILVER[5]); rect(9, 121, 146, 1, SILVER[0]);
    });
    for (const x of [31, 65, 128]) {
      part(() => { area(x - 19, 100, x + 19, 122, (X, Y) => { const d = Math.hypot(X - x, Y - 123); return d > 19 ? 0 : d > 17 ? RED[1] : IRON[0]; }); });
    }
    // 巻き取りホース
    part(() => {
      oval(97, 98, 10, 10, (x, y) => {
        const d = Math.hypot(x - 97, y - 98), a = Math.atan2(y - 98, x - 97);
        if (d < 2.6) return SILVER[4];
        return pick(PLASTER, (mod(d + a / TAU * 3.2, 3.2) < 1.1 ? 0.28 : 0.66) - (x + y - 195) / 40, x, y);
      });
    }, IRON[1]);
    part(() => { line(97, 108, 92, 112, PLASTER[3], 3); rect(87, 110, 6, 4, GILT[3]); }, IRON[1]);
    // はしごの支え
    part(() => {
      rect(22, 66, 8, 11, SILVER[2]); rect(22, 66, 3, 11, SILVER[4]);
      rect(86, 64, 12, 13, SILVER[2]); rect(86, 64, 4, 13, SILVER[4]);
      oval(92, 64, 5, 5, ball(92, 64, 6, 6, SILVER));
    });
    part(() => { rect(114, 52, 24, 5, IRON[3]); rect(114, 52, 24, 1, SILVER[3]); });
  });

  // はしご（下段と、伸び縮みする上段）
  function ladder(x0, y, len, h) {
    part(() => {
      for (let x = x0 + 5; x < x0 + len - 3; x += 9) { rect(x, y + 3, 3, h - 5, SILVER[3]); rect(x, y + 3, 1, h - 5, SILVER[5]); }
      rect(x0, y, len, 3, SILVER[3]); rect(x0, y, len, 1, SILVER[5]);
      rect(x0, y + h - 3, len, 3, SILVER[2]); rect(x0, y + h - 3, len, 1, SILVER[4]);
      rect(x0, y, 3, h, SILVER[3]);
    }, SILVER[0]);
  }
  function beacon(cx, cy, on, dy) {
    part(() => {
      oval(cx, cy + dy, 6, 7, (x, y) => y > cy + dy + 1 ? 0 : pick(on ? [RED[3], RED[4], RED[5], AMB[2], AMB[4]] : [RED[0], RED[1], RED[2], RED[3]], 0.66 - (x - cx) / 20 - (y - cy - dy) / 22, x, y));
      rect(cx - 6, cy + dy + 1, 13, 3, IRON[2]);
      rect(cx - 3, cy + dy - 4, 2, 3, on ? WHITE : RED[5]);
    });
    if (!on) return;
    part(() => {
      for (let i = 0; i < 5; i++) {
        const a = Math.PI + i * Math.PI / 4;
        line(cx + Math.cos(a) * 10, cy + dy + Math.sin(a) * 10, cx + Math.cos(a) * (i & 1 ? 14 : 17), cy + dy + Math.sin(a) * (i & 1 ? 14 : 17), AMB[3], 2);
      }
    }, RED[3]);
  }

  function scene(f) {
    const dy = -Math.round(1.5 + 1.5 * wave(f, 4, 0));
    part(() => { oval(82, 138, 70, 5, (x, y) => bayer(x, y) < 0.7 ? STONE[2] : STONE[1]); }, 0);
    for (let i = 0; i < 4; i++) {
      const x = 134 - mod(f * 4 + i * 48, 192) * 0.6;
      part(() => { rect(x, 144, 14, 2, STONE[4]); }, STONE[1]);
    }
    stamp(body, 0, dy);
    const ext = Math.round(12 + 12 * wave(f, 1, -Math.PI / 2));
    ladder(14 + 24 - ext, 46 + dy, 68, 11);
    ladder(20, 56 + dy, 80, 13);
    const first = mod(f, 16) < 8;
    beacon(120, 48, first, dy);
    beacon(134, 48, !first, dy);
    for (const x of [31, 65, 128]) wheel(x, 123, 16, f / 48 * TAU * 4);
    shine(12, 78 + dy, 94, 38, f * 5 - 50, 4);
    shine(106, 57 + dy, 46, 58, f * 5 - 130, 4);
    spark(18, 80 + dy, 6 * pulse(f, 6, 12, 15, 22), WHITE, RED[1]);
    spark(96, 66 + dy, 6 * pulse(f, 28, 34, 37, 44), WHITE, SILVER[0]);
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
return veh_fire_truck_mini_hi;
},
function(){
const veh_police_car_mini_hi = (() => {
  // 小さなパトカー　12fps・48コマ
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

  const BLACK = R("0e0c1c 1b1a30 2b2c48 424668 5e668c 8890b4");
  const BODY = R("6a6490 948eb4 bcb8d2 dedcea f4f2f8 ffffff");
  const RED = R("56081e 8e0e22 c41a24 ea3a30 ff6a4c ffa484");
  const AMB = R("8a4006 d8780c ffb020 ffe070 fff8d0");

  // 車体の丸み：上の稜線を明るく、裾へ向けて暗く、中ほどに映り込み
  const gloss = (r, base) => (x, y) => {
    let t = base - Math.max(0, y - 98) / 55 + (y < 92 ? 0.2 : 0) - (x - 82) / 620;
    if (y >= 94 && y <= 96) t += 0.24;
    if (y > 112) t -= 0.14;
    return pick(r, t, x, y);
  };
  const SHELL = [[13, 92], [17, 86], [34, 83], [48, 58], [56, 53], [100, 53], [109, 58], [124, 83], [144, 89], [151, 96], [152, 112], [148, 119], [14, 119], [11, 112]];

  const body = layer(() => {
    part(() => { poly(SHELL, gloss(BLACK, 0.5)); });
    // 白いドアと屋根
    part(() => { poly([[50, 84], [110, 84], [108, 116], [54, 116]], gloss(BODY, 0.78)); }, BLACK[0]);
    part(() => { poly([[49, 60], [56, 54], [100, 54], [107, 60]], (x, y) => pick(BODY, y < 57 ? 0.96 : 0.74 - (x - 78) / 240, x, y)); }, BLACK[0]);
    // 窓
    const glass = (x, y) => {
      const d = x + y * 0.7;
      let t = 0.62 - (y - 61) / 44;
      if ((d > 105 && d < 114) || (d > 119 && d < 122) || (d > 146 && d < 153)) t += 0.32;
      return pick(COOL, t, x, y);
    };
    part(() => { poly([[53, 61], [76, 61], [76, 82], [40, 82]], glass); }, BODY[0]);
    part(() => { poly([[81, 61], [102, 61], [117, 82], [81, 82]], glass); }, BODY[0]);
    // 乗っている警察官
    part(() => {
      oval(94, 75, 6, 6, ball(94, 75, 7, 7, [PLASTER[1], PLASTER[2], PLASTER[3], PLASTER[4]]));
      poly([[87, 72], [89, 66], [99, 66], [102, 72]], BLACK[3]);
      rect(87, 71, 16, 2, BLACK[1]); oval(95, 69, 2, 2, GILT[4]);
      px(97, 75, INK); px(97, 76, INK); px(92, 75, INK); px(92, 76, INK);
      rect(88, 80, 13, 3, BLACK[2]);
    }, BLACK[0]);
    // 合わせ目と取っ手
    part(() => { rect(79, 60, 1, 56, BLACK[2]); rect(80, 85, 1, 31, BODY[5]); rect(50, 84, 60, 1, BODY[5]); }, 0);
    part(() => { rect(64, 89, 9, 3, STONE[4]); rect(64, 89, 9, 1, STONE[6]); rect(96, 89, 9, 3, STONE[4]); rect(96, 89, 9, 1, STONE[6]); }, BLACK[1]);
    // 金の星章
    part(() => {
      const p = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i & 1 ? 5 : 11; p.push([80 + Math.cos(a) * r, 103 + Math.sin(a) * r]); }
      poly(p, ball(79, 101, 13, 13, GILT));
      oval(80, 103, 3, 3, ball(80, 103, 4, 4, BLACK.slice(1)));
      px(77, 99, WHITE); px(78, 98, WHITE);
    }, GILT[0]);
    part(() => { rect(112, 80, 8, 6, BLACK[2]); rect(113, 80, 6, 2, BLACK[4]); });
    // 灯火とバンパー
    part(() => { oval(147, 98, 5, 6, ball(146, 96, 7, 8, [AMB[1], AMB[2], AMB[3], AMB[4], WHITE])); });
    part(() => { rect(11, 93, 6, 10, RED[3]); rect(11, 93, 6, 3, RED[4]); rect(11, 100, 6, 3, AMB[2]); });
    part(() => {
      rect(9, 111, 146, 7, STONE[3]); rect(9, 111, 146, 2, STONE[6]); rect(9, 117, 146, 1, STONE[1]);
      for (let x = 144; x < 154; x += 3) rect(x, 106, 1, 4, STONE[5]);
    });
    for (const x of [39, 123]) {
      part(() => { area(x - 21, 98, x + 21, 119, (X, Y) => { const d = Math.hypot(X - x, Y - 119); return d > 21 ? 0 : d > 19 ? BLACK[4] : IRON[0]; }); });
    }
    part(() => { rect(60, 49, 40, 5, STONE[3]); rect(60, 49, 40, 1, STONE[6]); });
    part(() => { line(36, 82, 30, 62, STONE[4]); oval(30, 61, 2, 2, STONE[6]); });
  });

  function lightbar(f, dy) {
    const a = f / 48 * TAU * 4;
    part(() => {
      area(66, 38 + dy, 94, 48 + dy, (x, y) => {
        const u = (x - 80) / 14.4, v = (48 + dy - y) / 11;
        if (u * u + v * v * 0.9 > 1) return 0;
        const sweep = Math.cos(Math.asin(Math.max(-1, Math.min(1, u))) - a);
        const t = 0.56 + sweep * 0.24 + v * 0.14;
        if (sweep > 0.9) return pick(AMB, sweep * 6 - 5.2 + v * 0.2, x, y);
        return pick(RED, t, x, y);
      });
      rect(72, 40 + dy, 2, 3, WHITE);
    });
    // 左右へ回る光
    const s = Math.sin(a), c = Math.cos(a);
    part(() => {
      for (const side of [-1, 1]) {
        const k = Math.max(0, s * side);
        if (k < 0.15) continue;
        for (let i = -1; i <= 1; i++) line(80 + side * 19, 42 + dy + i * 5, 80 + side * (21 + 17 * k), 42 + dy + i * (6 + 6 * k), i ? RED[4] : AMB[3], 3);
      }
      if (c > 0.3) for (let i = -1; i <= 1; i++) line(80 + i * 7, 34 + dy, 80 + i * (8 + 6 * c), 34 + dy - 10 * c, i ? RED[4] : AMB[3], 3);
    }, RED[1]);
  }

  function scene(f) {
    const dy = -Math.round(1.3 + 1.3 * wave(f, 4, 0));
    part(() => { oval(81, 137, 70, 5, (x, y) => bayer(x, y) < 0.7 ? STONE[2] : STONE[1]); }, 0);
    for (let i = 0; i < 4; i++) {
      const x = 134 - mod(f * 4 + i * 48, 192) * 0.6;
      part(() => { rect(x, 143, 14, 2, STONE[4]); }, STONE[1]);
    }
    // 走り抜ける風の線
    for (let i = 0; i < 3; i++) {
      const t = mod(f + i * 8, 24) / 24;
      const x = 28 - t * 12, len = 14 * Math.sin(t * Math.PI);
      if (len > 2) part(() => { rect(x - len * 0.4, 62 + i * 9, len, 2, COOL[5]); }, COOL[2]);
    }
    stamp(body, 0, dy);
    lightbar(f, dy);
    wheel(39, 120, 17, f / 48 * TAU * 4);
    wheel(123, 120, 17, f / 48 * TAU * 4);
    shine(14, 86 + dy, 138, 24, f * 6 - 40, 5);
    shine(40, 61 + dy, 78, 21, f * 6 - 70, 3);
    spark(20, 88 + dy, 6 * pulse(f, 30, 36, 39, 46), WHITE, BLACK[1]);
    spark(140, 92 + dy, 7 * pulse(f, 8, 14, 17, 24), WHITE, BLACK[1]);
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
return veh_police_car_mini_hi;
},
function(){
const veh_yellow_school_bus_hi = (() => {
  // 黄色いスクールバス　12fps・48コマ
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

  const YEL = R("6a300a a4580c d88a0e f8b418 ffd22c ffe860 fff8b4");
  const BLACK = R("120e1e 221c32 36304a 524c68");
  const RED = R("56081e 8e0e22 c41a24 ea3a30 ff6a4c");
  const HAIR = [WOOD[2], IRON[1], GILT[2], REDROOF[2], DARKWOOD[1]];
  const SHIRT = [RED[3], COOL[2], LEAF[3], GILT[3], RED[4]];

  const body = layer(() => {
    part(() => {
      poly([[14, 58], [18, 50], [26, 46], [116, 46], [126, 50], [132, 58], [134, 84], [146, 88], [152, 94], [153, 118], [12, 118], [12, 66]], (x, y) => {
        let t = 0.7 - Math.max(0, y - 86) / 90 - (x - 12) / 800;
        if (y < 53) t += 0.24;
        else if (y < 56) t += 0.1;
        if (y >= 86 && y <= 88) t += 0.2;
        if (y > 110) t -= 0.18;
        return pick(YEL, t, x, y);
      });
    });
    // 屋根の縁と黒い帯
    part(() => { rect(17, 56, 113, 2, YEL[2]); rect(17, 54, 112, 2, YEL[6]); }, 0);
    part(() => {
      for (const y of [91, 105]) { rect(12, y, 141, 4, BLACK[1]); rect(12, y, 141, 1, BLACK[3]); }
    }, YEL[1]);
    // ボンネット
    part(() => { rect(134, 89, 1, 29, YEL[2]); rect(135, 89, 1, 29, YEL[5]); }, 0);
    part(() => { for (let y = 96; y <= 104; y += 3) rect(144, y, 8, 2, BLACK[2]); }, YEL[1]);
    part(() => { oval(148, 112, 4, 4, ball(147, 111, 6, 6, [GILT[2], GILT[3], GILT[4], GILT[5], WHITE])); });
    // 乗降口
    part(() => { rect(112, 61, 19, 55, BLACK[2]); }, YEL[0]);
    part(() => {
      for (const x of [114, 122]) {
        area(x, 64, x + 6, 88, (X, Y) => pick(COOL, 0.64 - (Y - 64) / 52 + (mod(X + Y * 0.6, 18) < 3 ? 0.3 : 0), X, Y));
        area(x, 93, x + 6, 112, (X, Y) => pick(YEL, 0.56 - (X - x) / 30 - (Y - 93) / 90, X, Y));
      }
      rect(121, 62, 1, 54, BLACK[0]);
    }, 0);
    // 窓枠
    for (let i = 0; i < 5; i++) {
      part(() => { rect(18 + i * 18.6, 61, 16, 27, BLACK[2]); }, YEL[1]);
    }
    part(() => { rect(128, 96, 3, 1, STONE[5]); }, 0);
    // 停止灯とミラー
    part(() => { rect(12, 96, 4, 8, RED[3]); rect(12, 96, 2, 4, RED[4]); });
    part(() => { line(133, 66, 145, 70, IRON[3], 2); rect(143, 68, 8, 13, BLACK[2]); rect(145, 70, 4, 8, COOL[4]); rect(145, 70, 2, 4, WHITE); });
    part(() => { oval(147, 116, 2, 2, GILT[2]); }, 0);
    part(() => {
      rect(10, 114, 145, 8, BLACK[2]); rect(10, 114, 145, 2, BLACK[3]); rect(10, 121, 145, 1, BLACK[0]);
    });
    for (const x of [40, 118]) {
      part(() => { area(x - 20, 100, x + 20, 122, (X, Y) => { const d = Math.hypot(X - x, Y - 123); return d > 20 ? 0 : d > 18 ? YEL[1] : BLACK[0]; }); });
    }
    part(() => { rect(30, 42, 22, 5, YEL[2]); rect(30, 42, 22, 1, YEL[5]); rect(98, 42, 13, 5, IRON[3]); rect(20, 42, 7, 5, IRON[3]); });
  });

  // 窓ごとの子ども。揺れに合わせて頭が上下する
  function kid(i, f, dy) {
    const x = 20 + i * 18.6 + 6, y = 78 + dy + Math.round(1.3 * wave(f, 4, i * 1.4));
    const wx = Math.round(20 + i * 18.6), wy = 63 + dy;
    area(wx, wy, wx + 11, wy + 22, (X, Y) => pick(COOL, 0.82 - (Y - wy) / 44, X, Y));
    const inWin = (c) => (X, Y) => X >= wx && X <= wx + 11 && Y <= wy + 22 ? c : 0;
    // 服
    oval(x, y + 8, 6, 5, inWin(SHIRT[i]));
    // 顔
    oval(x, y - 1, 5, 5.5, (X, Y) => X >= wx && X <= wx + 11 ? pick([PLASTER[2], PLASTER[3], PLASTER[4]], 0.8 - (X - x) / 14, X, Y) : 0);
    // 髪
    oval(x, y - 3, 5.6, 4.6, (X, Y) => X >= wx && X <= wx + 11 && (Y < y - 4 || X < x - 3 + (i & 1) * 7 && Y < y) ? pick([HAIR[i], HAIR[i], PLASTER[1]], 0.3 - (Y - y + 6) / 30, X, Y) : 0);
    const blink = mod(f + i * 11, 48) < 2;
    px(x - 2, y, INK); px(x + 2, y, INK);
    if (!blink) { px(x - 2, y - 1, INK); px(x + 2, y - 1, INK); }
    px(x - 3, y + 2, RED[4]); px(x + 3, y + 2, RED[4]);
    rect(x - 1, y + 3, 3, 1, RED[2]);
    // ガラスの照り
    for (let k = 0; k < 9; k++) { const gx = wx + 8 - k, gy = wy + 1 + k; if (gx >= wx) lighten(gy * N + gx); }
  }

  function scene(f) {
    const dy = -Math.round(1.6 + 1.6 * wave(f, 4, 0));
    part(() => { oval(82, 138, 70, 5, (x, y) => bayer(x, y) < 0.7 ? STONE[2] : STONE[1]); }, 0);
    for (let i = 0; i < 4; i++) {
      const x = 134 - mod(f * 4 + i * 48, 192) * 0.6;
      part(() => { rect(x, 144, 14, 2, STONE[4]); }, STONE[1]);
    }
    stamp(body, 0, dy);
    for (let i = 0; i < 5; i++) kid(i, f, dy);
    // 屋根の点滅灯
    const on = mod(f, 16) < 8;
    for (const [x, lit] of [[23, on], [104, !on]]) {
      part(() => {
        oval(x, 41 + dy, 4.5, 4.5, (X, Y) => Y > 42 + dy ? 0 : pick(lit ? [RED[3], RED[4], GILT[3], GILT[5]] : [RED[0], RED[1], RED[2]], 0.7 - (X - x) / 14, X, Y));
        px(x - 2, 39 + dy, lit ? WHITE : RED[4]);
      });
      if (lit) part(() => {
        for (let i = -1; i <= 1; i++) line(x + i * 7, 34 + dy + Math.abs(i) * 3, x + i * 11, 29 + dy + Math.abs(i) * 4, GILT[4], 2);
      }, GILT[0]);
    }
    wheel(40, 123, 16, f / 48 * TAU * 4);
    wheel(118, 123, 16, f / 48 * TAU * 4);
    shine(14, 47 + dy, 118, 13, f * 5 - 50, 5);
    shine(14, 95 + dy, 138, 10, f * 5 - 70, 5);
    spark(70, 49 + dy, 6 * pulse(f, 14, 20, 23, 30), WHITE, YEL[0]);
    for (let i = 0; i < 2; i++) {
      const t = mod(f + i * 12, 24) / 24;
      puff(17 - t * 4, 129 - t * 8, 2 + 3 * t - Math.max(0, t - 0.7) * 10, [STONE[4], STONE[5], STONE[6], WHITE], STONE[1]);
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
return veh_yellow_school_bus_hi;
}
]);
