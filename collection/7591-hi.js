window.pixelBatch("7591-hi",[
function(){
const fx_stained_glass_burst_hi = (() => {
  // 色とりどりのステンド片が放射状に弾ける光　12fps・48コマ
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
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
  // 立ちのぼる湯気。48コマで一巡
  const wave = (t, p, ph = 0) => Math.sin((t / p + ph) * TAU);

  const JEWEL = [R("4c0418 80081c bc142c e83c3c ff7c68 ffc4b0"), R("08145c 10289c 204cd8 4484f8 84bcff d0ecff"), R("6c3c00 a86800 dc9804 fcc41c ffe45c fff8b8"), R("043c2c 086444 109460 34c47c 7ce8a4 d0fcd8")];
  const EDGE = C("#180c28");
  const RAY = R("fffbe0 ffe68c f8c450");
  const SHARDS = [];
  for (let i = 0; i < 26; i++) {
    SHARDS.push({
      a: (i + hash(i, 4) * 0.5) / 26 * TAU,
      ph: (((i * 11) % 26) + hash(i, 1) * 0.6) / 26,
      size: 9 + hash(i, 2) * 7,
      col: i % 4,
      turn: (i % 2 ? 1 : -1) * (1 + i % 2),
      pts: 3 + Math.floor(hash(i, 3) * 3),
      i
    });
  }
  function shard(s, k) {
    const r = 12 + 56 * (1 - Math.pow(1 - k, 1.7));
    const grow = Math.min(1, k * 4 + 0.35) * (k > 0.78 ? 1 - (k - 0.78) * 3.4 : 1);
    const size = s.size * grow;
    if (size < 2) return;
    const reach = Math.min(r, 70 - size);
    const cx = 82 + Math.cos(s.a) * reach, cy = 82 + Math.sin(s.a) * reach;
    const rot = k * TAU * s.turn * 0.5 + s.i;
    const pts = [];
    for (let j = 0; j < s.pts; j++) {
      const a = rot + j / s.pts * TAU + (hash(s.i, j) - 0.5) * 0.9;
      const d = size * (0.65 + hash(j, s.i) * 0.45);
      const squash = 0.45 + Math.abs(Math.cos(k * TAU * 1.5 + s.i)) * 0.55;
      const u = Math.cos(a) * d, v = Math.sin(a) * d * squash;
      pts.push([cx + u * Math.cos(rot) - v * Math.sin(rot), cy + u * Math.sin(rot) + v * Math.cos(rot)]);
    }
    const ramp = JEWEL[s.col];
    const flip = Math.sin(k * TAU * 2 + s.i) * 0.2;
    part(() => {
      for (let j = 0; j < pts.length; j++) {
        const p = pts[j], q = pts[(j + 1) % pts.length];
        const nx = (p[0] + q[0]) / 2 - cx, ny = (p[1] + q[1]) / 2 - cy, n = Math.hypot(nx, ny) || 1;
        const l = 0.52 - (nx * 0.6 + ny * 0.75) / n * 0.3 + flip;
        poly([[cx, cy], p, q], sh(ramp, (x, y) => l + (((x * 3 + y * 5) & 7) - 3.5) * 0.012));
      }
      for (let j = 0; j < pts.length; j++) {
        const p = pts[j], q = pts[(j + 1) % pts.length];
        const lit = (p[0] + q[0]) / 2 - cx + (p[1] + q[1]) / 2 - cy < 0;
        line(p[0], p[1], q[0], q[1], ramp[lit ? 5 : 3]);
        line(cx, cy, p[0], p[1], ramp[lit ? 4 : 1]);
      }
    }, EDGE);
  }
  function art(t) {
    const beat = (t % 12) / 12;
    // 放射する光条
    part(() => { for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU + t / T * TAU / 8;
      const len = (i % 2 ? 46 : 64) + wave(t, 12, i / 2) * 5;
      const x = 82 + Math.cos(a) * len, y = 82 + Math.sin(a) * len;
        poly([[82 + Math.cos(a + 1.57) * 4, 82 + Math.sin(a + 1.57) * 4], [x, y], [82 - Math.cos(a + 1.57) * 4, 82 - Math.sin(a + 1.57) * 4]], (i2, j2) => {
          const d = (i2 - 82) * (i2 - 82) + (j2 - 82) * (j2 - 82);
          return d < 676 ? RAY[0] : d < 1936 ? RAY[1] : RAY[2];
        });
    } }, C("#b86c28"));
    const list = SHARDS.map(s => ({ s, k: (t / T + s.ph) % 1 })).sort((m, n) => m.k - n.k);
    for (const { s, k } of list) shard(s, k);
    const r = 14 + Math.sin(beat * Math.PI) * 4;
    part(() => {
      ell(82, 82, r, r, (x, y) => pick([C("#f8c450"), C("#ffe68c"), C("#fff6c8"), WHITE, WHITE], 1.15 - Math.hypot(x - 82, y - 82) / r, x, y, 1));
    }, C("#d8902c"));
    glint(82, 82, r + 8, C("#ffe68c"), C("#b86c28"));
    ell(82, 82, 7, 7, WHITE);
    for (let i = 0; i < 10; i++) {
      const k = (t / 24 + hash(i, 91)) % 1, a = hash(i, 92) * TAU, d = 20 + k * 50;
      glint(82 + Math.cos(a) * d, 82 + Math.sin(a) * d, k < 0.5 ? 3 : 2, JEWEL[i % 4][4]);
    }
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_stained_glass_burst_hi;
},
function(){
const porcupine_quill_fan_hi = (() => {
  // 縞模様に逆立つヤマアラシの針　12fps・48コマ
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

  const PALE = R("8a7c78 b4a8a0 d8ccc0 f0e8da fffaf0");
  const DARK = R("140c12 24161c 382428 503438 6e4c4c");
  const FUR = R("140c10 241818 382620 52382c 705040 926c54");
  const EDGE = C("#180e1c");
  function quill(x0, y0, ang, len, w, seed, shake) {
    const dx = Math.sin(ang), dy = -Math.cos(ang), nx = -dy, ny = dx;
    // 先に一回り太い影で縁取り、その上に縞を塗る
    for (let pass = 0; pass < 2; pass++) {
      for (let s = 0; s <= len + 1 - pass; s += 0.8) {
        const k = Math.min(1, s / len);
        const bend = Math.sin(k * Math.PI) * 2.4 * ang + Math.sin(k * 3) * shake * k * 2;
        const half = w * (k < 0.12 ? 0.45 + k * 4.5 : Math.pow(1 - k, 0.7) * 1.1) + (pass ? 0 : 1);
        const x = x0 + dx * s + nx * bend, y = y0 + dy * s + ny * bend;
        const band = k > 0.93 ? 1 : Math.floor((k * 6.4 + hash(seed, 4) * 0.7) + 0.2) % 2;
        for (let o = -half; o <= half; o += 0.8) {
          const X = Math.round(x + nx * o), Y = Math.round(y + ny * o);
          if (!pass) { px(X, Y, EDGE); continue; }
          const u = o / (half + 0.4);
          const lit = k > 0.93 ? 0.9 : 0.66 - (u * nx + u * ny) * 0.55 - Math.abs(u) * 0.1 + (hash(seed, s | 0) - 0.5) * 0.1;
          px(X, Y, pick(band ? PALE : DARK, lit, X, Y, 0.4));
        }
      }
    }
  }
  const hide = bake(() => {
    part(() => { ell(82, 141, 32, 14, sh(FUR, Lball(78, 133, 38, 22))); }, EDGE);
    part(() => {
      for (let i = 0; i < 130; i++) {
        const x = 52 + hash(i, 51) * 60, y = 130 + hash(i, 52) * 22;
        if (((x - 82) / 33) ** 2 + ((y - 141) / 15) ** 2 > 1) continue;
        const u = (x - 82) / 33;
        bez([x, y + 4], [x + u * 3, y], [x + u * 8, y - 5 - hash(i, 53) * 3], FUR[Math.max(1, Math.min(5, Math.round(3.4 - u * 1.6 - (y - 136) / 8 + hash(i, 54))))]);
      }
    }, EDGE);
  });
  function art(t) {
    const layers = [[13, 1.36, 122, 2.6, 0], [10, 1.2, 100, 2.8, 1], [9, 1.0, 72, 3, 2]];
    for (const [n, spread, len, w, layer] of layers) {
      const list = [];
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n * 2 - 1;
        list.push([u, i]);
      }
      // 外側の針ほど手前に重ねず、先に立ち上がる
      list.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
      for (const [u, i] of list) {
        const start = 4 + (1 - Math.abs(u)) * 16 + layer * 2;
        const k = t < start ? 0 : t < start + 3 ? (t - start) / 3 * 1.12 : t < start + 6 ? 1.12 - (t - start - 3) * 0.04 : t < 36 ? 1 : Math.max(0, 1 - (t - 36) / 10);
        const shake = t > start + 2 && t < start + 12 ? Math.sin(t * 2.4 + i) * (start + 12 - t) / 8 : 0;
        const ang = u * spread * (0.74 + 0.26 * k) + shake * 0.02;
        const L = (len - Math.pow(Math.abs(u), 1.4) * len * 0.42 + (hash(i, layer) - 0.5) * 12) * (0.76 + 0.24 * k);
        const x0 = 82 + u * 18, y0 = 136 + Math.abs(u) * 4 + layer * 3;
        const reach = Math.min(L, (y0 - 14) / Math.max(0.2, Math.cos(ang)), 55 / Math.max(0.2, Math.abs(Math.sin(ang))));
        quill(x0, y0, ang, reach, w, i + layer * 40, shake);
      }
    }
    blit(hide);
    twinkle(t, 22, 46, 54, 5);
    twinkle(t, 26, 112, 40, 5);
    twinkle(t, 30, 140, 96, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return porcupine_quill_fan_hi;
},
function(){
const dental_scaler_ultrasonic_hi = (() => {
  // 水しぶきで歯石を取る超音波清掃器　12fps・48コマ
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

  const BODY = R("7880a0 a2acc4 c6cede e4eaf2 f8fafc ffffff");
  const BLUE = R("0c3c6c 14609c 2088c4 40b0dc 7cd0ec b8ecfa");
  const STEEL = R("282c40 464c64 6a728c 949eb4 bcc6d6 e2e8f0 ffffff");
  const EDGE = C("#141c34");
  const handle = bake(() => {
    // コード
    part(() => {
      btube([136, 126], [156, 146], [122, 148], 5, 5, BLUE);
      btube([122, 148], [88, 150], [66, 140], 5, 5, BLUE);
      btube([66, 140], [42, 130], [18, 144], 5, 4, BLUE);
    }, EDGE);
    part(() => { tube(127, 116, 138, 128, 9, 7, STEEL); }, EDGE);
    part(() => {
      tube(70, 60, 122, 111, 12, 14, BODY);
    }, EDGE);
    part(() => { tube(59, 49, 74, 64, 8, 12, BLUE); }, EDGE);
    // 滑り止めの溝と帯
    for (let i = 0; i < 6; i++) {
      const x = 82 + i * 5.4, y = 71.5 + i * 5.3;
      line(x - 7.5, y + 8, x + 7.5, y - 8, BLUE[2], 2);
      line(x - 6, y + 9, x + 9, y - 7, BLUE[5]);
    }
    for (const [x, y, r, ramp] of [[75, 65, 12.5, STEEL], [119, 108, 14, BLUE]]) {
      for (let o = -r; o <= r; o++) {
        const l = 0.55 - o / r * 0.45;
        for (let k = 0; k < 4; k++) px(x + o * 0.7 + k * 0.7, y - o * 0.72 + k * 0.7, pick(ramp, l, x + o | 0, y | 0));
      }
    }
    ell(114, 98, 4, 4, sh(BLUE, Lball(113, 97, 5, 5)));
    line(84, 62, 108, 86, WHITE, 3);
    line(112, 90, 116, 94, WHITE, 2);
  });
  function art(t) {
    const buzz = [[0, 0], [1, -1], [0, 0], [-1, 1]][t % 4];
    blit(handle);
    const bx = buzz[0], by = buzz[1];
    part(() => {
      tube(61 + bx, 51 + by, 48 + bx, 38 + by, 6, 4.5, STEEL);
      btube([49 + bx, 39 + by], [30 + bx, 20 + by], [21 + bx, 36 + by], 4, 2.6, STEEL);
      btube([21 + bx, 36 + by], [16 + bx, 50 + by], [30 + bx * 2, 60 + by * 2], 2.6, 0.6, STEEL);
    }, EDGE);
    bez([47 + bx, 35 + by], [31 + bx, 20 + by], [23 + bx, 33 + by], WHITE);
    for (let i = 0; i < 3; i++) line(52 + i * 2 + bx, 46 + i * 2 + by, 57 + i * 2 + bx, 41 + i * 2 + by, STEEL[1]);
    // 振動の波
    for (let k = 0; k < 2; k++) {
      const r = 9 + ((t + k * 6) % 12) * 1.1;
      for (let a = 1.7; a < 3.6; a += 0.06) px(30 + Math.cos(a) * r, 60 + Math.sin(a) * r, BLUE[r > 17 ? 4 : 2]);
    }
    // 白い水ミスト
    part(() => {
      for (let i = 0; i < 44; i++) {
        const k = ((t + hash(i, 1) * 48) % 16) / 16;
        const a = 0.55 + hash(i, 2) * 2.3;
        const d = 3 + k * (24 + hash(i, 3) * 32);
        const x = 31 + Math.cos(a) * d, y = 62 + Math.sin(a) * d + k * k * 14;
        const r = k < 0.55 ? (1 - Math.abs(k - 0.3) * 2) * (1.6 + hash(i, 4) * 2.6) : 0;
        if (r > 1) { ell(x, y, r, r, sh(BLUE.slice(3).concat(WHITE, WHITE, WHITE), Lball(x, y, r + 1, r + 1))); }
        else { px(x, y, WHITE); px(x + 1, y, BLUE[5]); }
      }
    }, C("#4c84b0"));
    ell(31, 62, 4 + (t % 2), 3, WHITE);
    for (let i = 0; i < 10; i++) {
      const k = (t / 24 + hash(i, 7)) % 1;
      const x = 16 + hash(i, 8) * 60 + k * 4, y = 80 + k * 46;
      if (k < 0.8) part(() => { px(x, y, BLUE[4]); px(x, y + 1, BLUE[3]); }, C("#4c84b0"));
    }
    twinkle(t, 4, 30, 26, 5);
    twinkle(t, 28, 100, 76, 5, C("#8ae4ff"));
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dental_scaler_ultrasonic_hi;
},
function(){
const animal_margay_branch_hi = (() => {
  // 大きな瞳と長い尾で枝を渡る美しいマーゲイ猫　12fps・48コマ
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
  function at(x, y) { return cur[Math.round(y) * N + Math.round(x)]; }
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
  const wave = (t, p, ph = 0) => Math.sin((t / p + ph) * TAU);

  const FUR = R("4a2008 6c320c 924c10 b86a18 d68a24 ecaa38 f8c860 ffe090");
  const CREAM = R("a88060 ccaa80 e8d0a4 f8e8c4 fffaea");
  const SPOT = R("1c0c08 2e150c 4a2410");
  const BARK = R("241008 3c1e10 563018 724220 8e5a30 ac7844 c89a60");
  const LEAF = R("14401c 24662a 3c8c34 62b038 98d048");
  const EDGE = C("#200e0c");
  // 毛並み：流れに沿った細かな明暗
  const coat = (cx, cy, rx, ry, ramp) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = 0.3 + 0.62 * Math.max(0, -0.4 * u - 0.6 * v + 0.65 * z) + (noise(x / 1.3, y / 3.4) - 0.5) * 0.26;
    return pick(ramp, l, x, y, 0.5);
  };
  function rosette(x, y, r, seed) {
    ell(x, y, r - 1, r - 2, FUR[2]);
    for (let i = 0; i < 5; i++) {
      if (i === seed % 5) continue;
      const a = i / 5 * TAU + seed;
      ell(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.75, 1.6, 1.2, SPOT[1]);
    }
  }
  function spotsOn(list) {
    for (const [x, y, r, s] of list) {
      if (FUR.includes(at(x, y))) rosette(x, y, r, s);
    }
  }
  const branch = bake(() => {
    part(() => {
      btube([23, 124], [72, 108], [145, 112], 9, 7, BARK);
      btube([46, 118], [37, 134], [28, 141], 4, 2, BARK);
      btube([130, 112], [138, 96], [144, 90], 3.4, 1.6, BARK);
    }, EDGE);
    for (let i = 0; i < 46; i++) {
      const x = 26 + hash(i, 1) * 116, y = 107 + hash(i, 2) * 14;
      if (BARK.includes(at(x, y))) { bez([x, y], [x + 4, y - 1], [x + 8 + hash(i, 3) * 4, y], BARK[i % 3 ? 1 : 5]); }
    }
    ell(30, 122, 4, 3, BARK[1]); ring(30, 122, 5, 4, 1, BARK[5]);
  });
  const cat = bake(() => {
    // 奥の脚
    part(() => { tube(62, 88, 58, 110, 7, 6, FUR.slice(0, 5)); tube(106, 86, 112, 108, 8, 6, FUR.slice(0, 5)); }, EDGE);
    // 胴
    part(() => {
      ell(88, 82, 34, 22, coat(84, 76, 40, 28, FUR));
      ell(108, 80, 22, 23, coat(104, 74, 30, 30, FUR));
    }, EDGE);
    ell(80, 97, 20, 6, coat(78, 92, 26, 14, CREAM));
    spotsOn([[78, 68, 4, 1], [92, 66, 5, 2], [106, 66, 4, 3], [118, 74, 5, 4], [86, 79, 5, 0], [101, 80, 4, 2], [112, 90, 4, 1], [74, 84, 4, 3], [96, 92, 4, 4], [124, 87, 3, 2]]);
    bez([72, 63], [96, 56], [124, 70], SPOT[1], 2);
    // 手前の脚
    part(() => { tube(116, 90, 124, 110, 9, 6, FUR); ell(124, 111, 9, 5, coat(122, 108, 12, 8, FUR)); }, EDGE);
    part(() => { tube(72, 90, 68, 110, 8, 6.5, FUR); ell(66, 112, 10, 5.5, coat(64, 108, 13, 9, FUR)); }, EDGE);
    for (const [x, y] of [[66, 112], [124, 111]]) for (let i = -1; i <= 1; i++) line(x + i * 4 - 2, y + 2, x + i * 4 - 2, y + 4, SPOT[0]);
    for (const [x, y] of [[72, 96], [70, 103], [119, 97], [122, 104]]) line(x - 4, y, x + 3, y + 1, SPOT[1], 2);
    // 耳
    for (const [bx, tx, s] of [[34, 27, -1], [68, 76, 1]]) {
      part(() => { poly([[bx - 10, 46], [tx - 3, 22], [tx + 3, 22], [bx + 10, 40]], sh(FUR, Llin(bx + 10, 50, bx - 10, 20))); }, EDGE);
      poly([[bx - 5, 42], [tx, 27], [bx + 5, 40]], C("#e8907c"));
      line(tx - 3, 22, tx + 3, 22, SPOT[0], 3);
      for (let i = 0; i < 4; i++) line(bx - 3 + i * 2, 42, bx - 3 + i * 2 + s, 34, CREAM[3]);
    }
    // 頭
    part(() => {
      ell(51, 61, 29, 26, coat(47, 55, 34, 32, FUR));
      poly([[25, 62], [16, 78], [30, 76], [28, 84], [42, 82]], sh(FUR, Llin(40, 90, 16, 60)));
      poly([[77, 62], [86, 78], [72, 76], [74, 84], [60, 82]], sh(FUR, Llin(86, 80, 66, 60)));
    }, EDGE);
    // 額の縞
    for (const [x0, x1] of [[45, 42], [51, 51], [57, 60]]) bez([x0, 48], [(x0 + x1) / 2, 42], [x1, 36], SPOT[1], 2);
    for (const s of [-1, 1]) {
      bez([51 + s * 8, 50], [51 + s * 16, 40], [51 + s * 22, 42], SPOT[1], 2);
      bez([51 + s * 20, 64], [51 + s * 25, 68], [51 + s * 30, 68], SPOT[1], 2);
      bez([51 + s * 18, 71], [51 + s * 23, 75], [51 + s * 27, 76], SPOT[1], 2);
      ell(51 + s * 22, 53, 2, 1.5, SPOT[1]);
    }
    // 目のまわりと口元
    for (const x of [38, 64]) ell(x, 60, 11, 11, CREAM[3]);
    ell(51, 77, 14, 9, sh(CREAM, Lball(49, 74, 18, 13)));
  });
  function eyes(blink) {
    for (const x of [38, 64]) {
      if (blink > 0.8) {
        ell(x, 60, 9, 9, coat(x, 56, 14, 14, FUR));
        bez([x - 8, 60], [x, 66], [x + 8, 60], SPOT[0], 2);
        continue;
      }
      ell(x, 60, 9, 9, SPOT[0]);
      ell(x, 60, 7.5, 7.5, sh(R("4a2c08 8a5810 c48c1c f0c838 ffec80"), (i, j) => 0.2 + (j - 53) / 14));
      ell(x, 60, 4.5, 6, C("#160a10"));
      rect(x - 4, 55, 3, 3, WHITE); rect(x + 2, 63, 2, 1, C("#fff0c0"));
      if (blink > 0) {
        const lid = 51 + blink * 17;
        for (let y = 50; y <= lid; y++) for (let i = x - 9; i <= x + 9; i++) if ((i - x) ** 2 + (y - 60) ** 2 <= 92) px(i, y, pick(FUR, 0.62, i, y));
        line(x - 7, lid, x + 7, lid, SPOT[0]);
      }
    }
  }
  function art(t) {
    const sw = wave(t, 48), sw2 = wave(t, 48, -0.16);
    // しっぽ
    const a = [124, 78], b = [143 + sw * 2, 80], c = [136 + sw * 6, 112];
    const d = [132 + sw2 * 14, 140], e = [110 + sw2 * 20, 143 - Math.abs(sw2) * 6];
    part(() => {
      btube(a, b, c, 9, 7.5, FUR);
      btube(c, d, e, 7.5, 5.5, FUR);
    }, EDGE);
    for (let i = 1; i < 11; i++) {
      const u = i / 11, p = u < 0.5 ? qp(a, b, c, u * 2) : qp(c, d, e, u * 2 - 1);
      const q = u < 0.5 ? qp(a, b, c, u * 2 + 0.04) : qp(c, d, e, u * 2 - 0.96);
      const dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy) || 1, w = 8.4 - u * 3;
      for (let o = -w; o <= w; o += 0.5) {
        const x = p[0] - dy / n * o, y = p[1] + dx / n * o;
        if (FUR.includes(at(x, y))) rect(x, y, 2, i % 2 ? 2 : 3, SPOT[Math.abs(o) > w * 0.55 ? 2 : 1]);
      }
    }
    part(() => { ell(e[0], e[1], 6, 5.5, sh(SPOT, Lball(e[0], e[1], 7, 7))); }, EDGE);
    blit(branch);
    const breathe = t % 24 < 12 ? 0 : 1;
    blit(cat, 0, breathe);
    const blink = t >= 34 && t < 40 ? [0.4, 0.8, 1, 1, 0.8, 0.4][t - 34] : 0;
    cur = main;
    const oy = breathe;
    const layer = bake(() => {
      eyes(blink);
      part(() => { poly([[46, 71], [56, 71], [52, 76], [50, 76]], C("#e06c70")); }, SPOT[0]);
      line(48, 72, 50, 72, C("#ffb0a8"));
      line(51, 76, 51, 79, SPOT[0]);
      bez([43, 79], [47, 84], [51, 79], SPOT[0]);
      bez([51, 79], [55, 84], [59, 79], SPOT[0]);
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          bez([51 + s * 10, 76 + k * 2], [51 + s * 24, 72 + k * 4], [51 + s * 36, 74 + k * 7 + (t % 24 < 3 ? 1 : 0)], WHITE);
          px(51 + s * (8 + k * 2), 77 + (k % 2) * 2, SPOT[1]);
        }
      }
    });
    blit(layer, 0, oy);
    for (const [x, y, ang] of [[143, 90, -1.1], [137, 96, 2.5], [29, 140, 2.2], [33, 141, 0.9]]) {
      const g = ang + wave(t, 24, x / 100) * 0.16;
      const tx = x + Math.cos(g) * 14, ty = y + Math.sin(g) * 14;
      const nx = -Math.sin(g) * 5, ny = Math.cos(g) * 5;
      part(() => {
        poly([[x, y], [(x + tx) / 2 + nx, (y + ty) / 2 + ny], [tx, ty], [(x + tx) / 2 - nx, (y + ty) / 2 - ny]], sh(LEAF, Llin(x + nx * 2, y + ny * 2, x - nx * 2, y - ny * 2)));
        line(x, y, tx, ty, LEAF[4]);
      }, C("#0c2810"));
    }
    twinkle(t, 10, 96, 40, 4);
    twinkle(t, 26, 24, 98, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_margay_branch_hi;
},
function(){
const food_masala_dosa_cone_hi = (() => {
  // 黄金色にパリッと巻いた円錐形の南印ドーサ　12fps・48コマ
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
  const wave = (t, p, ph = 0) => Math.sin((t / p + ph) * TAU);

  const DOSA = R("5c2408 86380a b0540e d67616 ee9a22 fcbc3c ffd766 ffeea4");
  const LEAF = R("0c3818 14541e 207428 349434 56b042 84cc56");
  const BOWL = R("3c4258 5c647c 8a92a8 b8c0d0 e0e6ee ffffff");
  const RED = R("580808 8c1408 bc2a0c e04818 f87030");
  const COCO = R("a89c84 ccc2a8 e8e0c8 fbf6e4 ffffff");
  const EDGE = C("#2c1008");
  const tip = [92, 26];
  const plate = bake(() => {
    part(() => {
      poly([[10, 122], [34, 104], [96, 99], [154, 108], [150, 130], [120, 148], [52, 151], [14, 140]], sh(LEAF, (x, y) => 0.68 - (x - 40) / 300 - (y - 100) / 130 + Math.sin((x - y * 1.7) / 3.2) * 0.07));
    }, C("#082410"));
    bez([12, 130], [80, 120], [153, 111], LEAF[5], 2);
    for (let i = 0; i < 12; i++) {
      const x = 22 + i * 11, y = 130 - i * 1.7;
      line(x, y, x + 12, y - 18, LEAF[4]); line(x, y, x + 9, y + 17, LEAF[3]);
    }
  });
  const dosa = bake(() => {
    // 円錐の本体。母線方向の焼き色と網目の焼きむら
    const base = [70, 112], half = 42;
    part(() => {
      for (let y = tip[1]; y <= 128; y++) for (let x = 20; x <= 122; x++) {
        const v = (y - tip[1]) / (base[1] - tip[1]);
        const cx = tip[0] + (base[0] - tip[0]) * v, w = half * v + 1.5;
        const u = (x - cx) / w;
        if (Math.abs(u) > 1) continue;
        if (y > base[1] + Math.sqrt(1 - u * u) * 13) continue;
        const ang = Math.asin(u);
        const radial = noise(ang * 6 + 9, v * 2.2);
        const spot = noise(ang * 11 + v * 3, v * 17);
        let l = 0.62 + Math.cos(ang + 0.55) * 0.3 - 0.22 + (radial - 0.5) * 0.42 + (noise(x / 1.4, y / 1.4) - 0.5) * 0.18;
        if (spot > 0.66) l -= 0.24;
        if (spot < 0.2) l += 0.14;
        px(x, y, pick(DOSA, l, x, y));
      }
    }, EDGE);
    // 巻き終わりの端
    bez(tip, [88, 70], [97, 112], DOSA[1], 3);
    bez([tip[0] - 1, tip[1] + 2], [85, 70], [93, 114], DOSA[7], 2);
    for (let i = 0; i < 20; i++) {
      const v = 0.25 + hash(i, 1) * 0.7;
      const x = tip[0] + (70 - tip[0]) * v + (hash(i, 2) - 0.5) * half * v * 1.5, y = tip[1] + 86 * v;
      line(x, y, x + 1, y - 1, DOSA[7]);
    }
    // 開口部と具
    part(() => { ell(70, 115, 36, 10, sh(DOSA, (x, y) => 0.12 + (y - 105) / 40)); }, DOSA[6]);
    const FILL = R("9c5c08 d0920c f4c01c ffe048 fff29c");
    for (let i = 0; i < 40; i++) {
      const x = 44 + hash(i, 5) * 52, y = 113 + hash(i, 6) * 9 - Math.abs(x - 70) / 14;
      const r = 2 + hash(i, 7) * 3;
      ell(x, y, r, r * 0.8, sh(FILL, Lball(x, y, r + 1, r + 1)));
    }
    for (let i = 0; i < 16; i++) { const x = 46 + hash(i, 8) * 48, y = 110 + hash(i, 9) * 10; px(x, y, i % 3 ? C("#3c8428") : C("#c42c14")); px(x + 1, y, i % 3 ? C("#66b040") : C("#f06434")); }
  });
  function bowl(cx, cy, ramp, seed, t) {
    part(() => {
      for (let y = cy; y <= cy + 17; y++) {
        const v = (y - cy) / 19, w = 21 * Math.sqrt(1 - v * v * 0.8);
        for (let x = Math.ceil(cx - w); x <= cx + w; x++) px(x, y, pick(BOWL, Lcyl(cx - 22, cx + 22)(x) * 0.7 + 0.2 - v * 0.2, x, y));
      }
    }, EDGE);
    part(() => { ell(cx, cy, 22, 8, sh(BOWL, Llin(cx - 14, cy + 9, cx + 14, cy - 9))); }, EDGE);
    ell(cx, cy, 18, 6, sh(ramp, (x, y) => 0.56 + (noise(x / 2.4 + seed, y / 1.6) - 0.5) * 0.6 - (x - cx) / 90));
    bez([cx - 9, cy - 1 + wave(t, 24) * 0.6], [cx, cy - 4], [cx + 7, cy], ramp[ramp.length - 1], 2);
    for (let i = 0; i < 9; i++) px(cx - 13 + hash(i, seed) * 26, cy - 3 + hash(seed, i) * 6, i % 2 ? C("#241408") : C("#4c9030"));
    line(cx - 15, cy + 9, cx - 12, cy + 13, WHITE, 2);
  }
  function art(t) {
    blit(plate);
    blit(dosa);
    bowl(127, 115, RED, 3, t);
    bowl(117, 135, COCO, 8, (t + 12) % T);
    steam(t, 93, 23, 14, 0.1, C("#b8947c"));
    steam(t, 86, 30, 20, 0.6, C("#b8947c"));
    steam(t, 104, 48, 30, 0.35, C("#b8947c"));
    twinkle(t, 6, 66, 80, 5);
    twinkle(t, 22, 55, 101, 4);
    twinkle(t, 36, 82, 56, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_masala_dosa_cone_hi;
},
function(){
const toy_sewing_machine_mini_hi = (() => {
  // ハンドルで針が上下する子ども用ミニミシン　12fps・48コマ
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

  const PINK = R("7c2450 a83a6c d05a88 f07ca4 ff9cbc ffbcd2 ffdae6 fff0f4");
  const YEL = R("8a5408 b87c0c e4a818 ffcc28 ffe464 fff6b4");
  const RED = R("58081c 8c1028 c01c34 e83c48 ff7c78");
  const STEEL = R("464a60 6e748c 9aa2b8 c8d0de f4f8fc");
  const CLOTH = R("2c6c88 3c94ac 58bcc8 88dcd8 c0f4e8");
  const EDGE = C("#401028");
  const body = bake(() => {
    // 台
    part(() => {
      poly([[20, 118], [134, 118], [140, 126], [14, 126]], sh(PINK, (x, y) => 0.82 - (x - 60) / 400));
      poly([[14, 126], [140, 126], [138, 142], [132, 148], [22, 148], [16, 142]], sh(PINK, (x, y) => 0.6 - (x - 60) / 360 - (y - 126) / 80));
    }, EDGE);
    line(15, 126, 139, 126, PINK[7]);
    for (const x of [26, 118]) part(() => { rect(x, 148, 14, 5, sh(YEL, Lcyl(x - 1, x + 15))); }, EDGE);
    for (let i = 0; i < 5; i++) {
      const x = 40 + i * 18;
      ell(x, 137, 3, 3, i % 2 ? YEL[4] : WHITE); ell(x, 137, 1, 1, PINK[2]);
      for (let k = 0; k < 4; k++) ell(x + Math.cos(k * TAU / 4) * 5, 137 + Math.sin(k * TAU / 4) * 4, 1.4, 1.4, PINK[6]);
    }
    // 柱と腕
    part(() => {
      poly([[96, 60], [126, 56], [132, 70], [132, 120], [98, 120], [101, 82]], sh(PINK, (x, y) => Lcyl(92, 136)(x) * 0.62 + 0.3 - (y - 80) / 320));
      poly([[34, 52], [44, 44], [112, 42], [128, 50], [132, 68], [110, 76], [60, 72], [56, 92], [34, 92]], sh(PINK, (x, y) => 0.72 - (y - 46) / 62 - (x - 70) / 420));
    }, EDGE);
    bez([40, 52], [46, 46], [112, 45], PINK[7], 3);
    bez([112, 48], [124, 52], [127, 64], PINK[6], 2);
    line(128, 76, 128, 112, PINK[5], 2);
    line(58, 72, 108, 76, PINK[1], 2);
    part(() => { rect(36, 90, 18, 5, sh(YEL, Lcyl(34, 56))); }, EDGE);
    // 飾りの花と名札の丸窓
    const fx = 82, fy = 59;
    for (let k = 0; k < 6; k++) ell(fx + Math.cos(k * TAU / 6) * 6, fy + Math.sin(k * TAU / 6) * 6, 3.4, 3.4, WHITE);
    ell(fx, fy, 3.5, 3.5, sh(YEL, Lball(fx - 1, fy - 1, 5, 5)));
    for (const x of [66, 98]) { ell(x, 59, 2, 2, YEL[3]); px(x - 1, 58, WHITE); }
    for (const [x, y] of [[43, 62], [43, 78]]) { ell(x, y, 3, 3, sh(YEL, Lball(x, y, 4, 4))); line(x - 1, y, x + 1, y, YEL[0]); }
    // 針板
    part(() => { rect(30, 116, 30, 5, sh(STEEL, Lcyl(28, 62))); }, EDGE);
    part(() => { rect(96, 28, 5, 16, STEEL[2]); }, EDGE);
  });
  function art(t) {
    const cyc = t % 8 / 8;
    const drop = Math.round((1 - Math.cos(cyc * TAU)) * 5);
    blit(body);
    // 赤い糸巻き
    part(() => {
      rect(88, 16, 21, 5, sh(YEL, Lcyl(86, 111)));
      rect(91, 21, 15, 17, sh(RED, Lcyl(89, 108)));
      rect(88, 38, 21, 5, sh(YEL, Lcyl(86, 111)));
    }, EDGE);
    for (let y = 23; y < 38; y += 3) line(91, y + (t % 3), 105, y + 1 + (t % 3), RED[1]);
    line(95, 22, 95, 36, RED[4]);
    // 針棒と針
    part(() => { rect(42, 95, 6, 6 + drop, sh(STEEL, Lcyl(40, 50))); }, EDGE);
    part(() => { line(44, 100 + drop, 44, 109 + drop, STEEL[4], 2); px(44, 110 + drop, STEEL[2]); }, EDGE);
    part(() => { line(36, 108, 36, 114, STEEL[2], 2); line(36, 114, 52, 114, STEEL[3], 2); }, EDGE);
    bez([93, 36], [56, 34], [44, 50 + drop * 0.4], RED[3]);
    bez([44, 62], [38 + drop * 0.4, 84], [45, 102 + drop], RED[3]);
    // 縫っている布
    const feed = (t % 24) * 1;
    part(() => {
      for (let x = 15; x <= 76; x++) {
        const y = 116 + Math.round(Math.sin(x / 9) * 1.2) + (x < 24 ? Math.round((24 - x) / 2) : 0);
        for (let k = 0; k < 6; k++) {
          const check = (Math.floor((x + feed) / 6) + Math.floor(k / 3)) % 2;
          px(x, y + k - 1, pick(CLOTH, 0.66 - k / 12 + (check ? 0.22 : -0.06), x, y + k));
        }
      }
    }, C("#123848"));
    for (let x = 48; x < 76; x++) if ((x - feed + 48) % 6 < 3) px(x, 117 + Math.sin(x / 9) * 1.2, RED[2]);
    // 手回しハンドル
    const hx = 129, hy = 76, a = t / 24 * TAU;
    part(() => { ell(hx, hy, 18, 18, sh(YEL, Lball(hx - 3, hy - 4, 22, 22))); }, EDGE);
    ell(hx, hy, 14, 14, YEL[1]);
    ell(hx, hy, 13, 13, sh(PINK, (x, y) => 0.32 + (x - hx + y - hy) / 120));
    for (let i = 0; i < 4; i++) tube(hx, hy, hx + Math.cos(a + i * TAU / 4) * 14, hy + Math.sin(a + i * TAU / 4) * 14, 2.6, 2.2, YEL);
    ell(hx, hy, 6, 6, sh(YEL, Lball(hx - 1, hy - 1, 7, 7)));
    ell(hx, hy, 2, 2, YEL[0]);
    const kx = hx + Math.cos(a) * 16, ky = hy + Math.sin(a) * 16;
    part(() => { ell(kx, ky, 6, 6, sh(RED, Lball(kx - 1, ky - 1, 7, 7))); px(kx - 2, ky - 2, WHITE); }, EDGE);
    if (drop > 8) for (const s of [-1, 1]) line(44 + s * 8, 111, 44 + s * 13, 108, YEL[1], 2);
    twinkle(t, 10, 112, 48, 5);
    twinkle(t, 34, 24, 140, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_sewing_machine_mini_hi;
},
function(){
const gymnastics_springboard_hi = (() => {
  // バネがしなる跳馬用の木製ロイター踏み板　12fps・48コマ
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

  const WOOD = R("3c1c0c 5c3014 80481c a66428 c68438 dea452 f0c274 fcdc9c");
  const FELT = R("500810 7c0c1c a8182a cc2838 e84048 fc6c68");
  const STEEL = R("1c2030 343a50 566078 8690a8 bcc6d8 f0f6fc");
  const MAT = R("10244c 1c3c74 2c5ca0 4480c4 6ca4e0");
  const EDGE = C("#1c0c10");
  const floor = bake(() => {
    part(() => {
      poly([[10, 134], [144, 126], [156, 138], [20, 150]], sh(MAT, (x, y) => 0.68 - (x - 40) / 320 + (noise(x / 2, y / 2) - 0.5) * 0.14));
      poly([[10, 134], [20, 150], [20, 155], [10, 140]], MAT[1]);
      poly([[20, 150], [156, 138], [156, 143], [20, 155]], sh(MAT.slice(0, 3), (x, y) => 0.7 - (x - 40) / 300));
    }, EDGE);
    line(21, 150, 155, 138, MAT[4]);
    // 下の土台板
    part(() => {
      poly([[24, 130], [130, 122], [144, 132], [36, 142]], sh(WOOD, (x, y) => 0.6 - (x - 40) / 300 + Math.sin((y + x / 13) * 1.6) * 0.09));
      poly([[36, 142], [144, 132], [144, 138], [36, 148]], sh(WOOD.slice(0, 5), (x, y) => 0.56 - (x - 40) / 350));
      poly([[24, 130], [36, 142], [36, 148], [24, 136]], WOOD[1]);
    }, EDGE);
    // 後ろの支え木
    part(() => { poly([[104, 108], [128, 106], [130, 128], [108, 130]], sh(WOOD, Lcyl(100, 134))); }, EDGE);
  });
  function spring(x, y0, y1) {
    const turns = 5, h = (y1 - y0) / turns;
    for (let back = 1; back >= 0; back--) {
      part(() => {
        for (let i = 0; i < turns; i++) {
          const y = y0 + i * h;
          for (let k = 0; k <= 20; k++) {
            const a = k / 20 * Math.PI + (back ? Math.PI : 0);
            const px1 = x + Math.cos(a) * 13, py = y + (back ? h : 0) * 0 + Math.sin(a) * 4 + (back ? 0 : 0) + (a / TAU) * h;
            const l = back ? 0.2 : 0.55 - Math.cos(a) * 0.4 + Math.sin(a) * 0.15;
            rect(px1 - 1, py - 1, 3, 3, pick(STEEL, l, k, i));
          }
        }
      }, EDGE);
    }
  }
  function art(t) {
    const press = t < 14 ? 0 : t < 22 ? Math.sin((t - 14) / 8 * Math.PI / 2) : t < 26 ? 1 : t < 30 ? 1 - (t - 26) / 4 * 1.35 : -0.35 * Math.cos((t - 30) / 5 * Math.PI) * Math.max(0, 1 - (t - 30) / 16);
    const dip = press * 17;
    blit(floor);
    const lift = x => 30 + (x - 18) / 110 * 0;
    // 踏み板の4点（手前が低く、奥が高い）
    const A = [14, 104 + dip * 0.35], B = [122, 52 + dip], C1 = [152, 66 + dip], D = [38, 120 + dip * 0.35];
    spring(62, 88 + dip * 0.64, 134);
    spring(108, 68 + dip * 0.86, 127);
    // 板の厚み
    part(() => {
      poly([[D[0], D[1]], [C1[0], C1[1]], [C1[0], C1[1] + 12], [D[0], D[1] + 12]], sh(WOOD, (x, y) => {
        const top = D[1] + (C1[1] - D[1]) * (x - D[0]) / (C1[0] - D[0]);
        const ply = Math.floor((y - top) / 3);
        return (ply % 2 ? 0.42 : 0.66) - (x - 40) / 500 + noise(x / 7, y) * 0.1;
      }));
      poly([A, D, [D[0], D[1] + 12], [A[0], A[1] + 9]], sh(WOOD.slice(0, 4), Llin(14, 130, 38, 104)));
    }, EDGE);
    part(() => { poly([A, B, C1, D], sh(WOOD, (x, y) => 0.72 - (x - 40) / 500)); }, EDGE);
    // 赤いフェルト
    const at4 = (u, v) => {
      const x0 = A[0] + (B[0] - A[0]) * u, y0 = A[1] + (B[1] - A[1]) * u;
      const x1 = D[0] + (C1[0] - D[0]) * u, y1 = D[1] + (C1[1] - D[1]) * u;
      return [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v];
    };
    poly([at4(0.08, 0.08), at4(0.96, 0.08), at4(0.96, 0.92), at4(0.08, 0.92)], sh(FELT, (x, y) => 0.68 - (x - 40) / 420 + (noise(x / 1.2, y / 1.2) - 0.5) * 0.36));
    for (const [u0, v0, u1, v1, c] of [[0.1, 0.14, 0.94, 0.14, FELT[5]], [0.1, 0.86, 0.94, 0.86, FELT[1]]]) {
      for (let k = 0; k < 30; k += 2) {
        const p = at4(u0 + (u1 - u0) * k / 30, v0), q = at4(u0 + (u1 - u0) * (k + 1) / 30, v1);
        line(p[0], p[1], q[0], q[1], c);
      }
    }
    for (const u of [0.66, 0.74]) { const p = at4(u, 0.1), q = at4(u, 0.9); line(p[0], p[1], q[0], q[1], WHITE, 3); }
    line(D[0], D[1], C1[0], C1[1], WOOD[7]);
    for (const [u, v] of [[0.03, 0.15], [0.03, 0.85], [0.99, 0.15], [0.99, 0.85]]) { const p = at4(u, v); ell(p[0], p[1], 2, 2, STEEL[4]); px(p[0] - 1, p[1] - 1, WHITE); }
    if (t >= 28 && t < 36) {
      const o = (t - 28) * 3;
      for (let i = 0; i < 4; i++) {
        const p = at4(0.3 + i * 0.18, 0);
        line(p[0], p[1] - 8 - o, p[0], p[1] - 16 - o * 0.6, C("#e8a020"), 2);
      }
    }
    if (t >= 20 && t < 28) for (const s of [0, 1]) for (let i = 0; i < 3; i++) line(s ? 130 + i * 3 : 38 - i * 3, s ? 106 + i * 6 : 140 + i * 3, s ? 142 + i * 3 : 24 - i * 3, s ? 101 + i * 7 : 142 + i * 4, STEEL[2], 2);
    twinkle(t, 6, 44, 96, 5);
    twinkle(t, 40, 120, 66, 5);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gymnastics_springboard_hi;
},
function(){
const fleece_zip_pullover_hi = (() => {
  // 胸ポケット付きの暖かいバイカラーフリース　12fps・48コマ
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
  const wave = (t, p, ph = 0) => Math.sin((t / p + ph) * TAU);

  const BOA = R("8a7460 aa9478 c8b498 dfceb0 efe2c6 faf2dc fffcf0");
  const NAVY = R("080e24 101a3a 1a2a56 283e74 3a5694 5474b4");
  const RED = R("58081c 8c1024 c01c2c e43c3c fc6c5c ffa088");
  const STEEL = R("464a60 7a8298 b0bacc e0e6f0 ffffff");
  const EDGE = C("#2c1c24");
  // もこもこ生地：小さな毛玉の凹凸
  function boa(shade) {
    return (x, y) => {
      const jx = x + (noise(x / 3, y / 3) - 0.5) * 3, jy = y + (noise(x / 3 + 9, y / 3) - 0.5) * 3;
      const gx = Math.floor(jx / 5), row = gx % 2 * 2.5;
      const gy = Math.floor((jy + row) / 5);
      const u = (jx - gx * 5 - 2.5) / 3, v = (jy + row - gy * 5 - 2.5) / 3;
      const curl = Math.max(-0.5, 0.5 - u * u - v * v) * 0.24 - (u + v) * 0.09;
      return pick(BOA, shade(x, y) + curl + (hash(gx, gy) - 0.5) * 0.12 + (noise(x, y) - 0.5) * 0.1, x, y, 0.5);
    };
  }
  function fluff(pts) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5);
      for (let k = 0; k < n; k++) {
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        ell(x, y, 2.6, 2.6, boa((i2, j2) => 0.66 - (i2 - 82) / 260));
      }
    }
  }
  const jacket = bake(() => {
    const torso = [[52, 38], [112, 38], [120, 60], [118, 100], [122, 140], [42, 140], [46, 100], [44, 60]];
    const arm = s => [[82 + s * 26, 40], [82 + s * 48, 48], [82 + s * 58, 66], [82 + s * 68, 128], [82 + s * 49, 133], [82 + s * 38, 88], [82 + s * 30, 70]];
    for (const s of [-1, 1]) {
      part(() => { const p = arm(s); poly(p, boa((x, y) => 0.6 - s * 0.14 - (y - 40) / 420 - Math.max(0, 52 - Math.abs(x - 82)) / 90)); fluff(p); }, EDGE);
      part(() => { poly([[82 + s * 48, 128], [82 + s * 70, 123], [82 + s * 71, 138], [82 + s * 51, 143]], sh(NAVY, (x, y) => 0.56 - s * 0.14 + (x % 3 === 0 ? -0.2 : 0.06))); }, EDGE);
      bez([82 + s * 40, 58], [82 + s * 38, 76], [82 + s * 40, 90], BOA[1], 2);
      bez([82 + s * 50, 96], [82 + s * 56, 104], [82 + s * 62, 101], BOA[2], 2);
    }
    part(() => { poly(torso, boa((x, y) => 0.68 - (x - 66) / 190 - (y - 60) / 500)); fluff(torso); }, EDGE);
    part(() => { poly([[42, 138], [122, 138], [120, 151], [44, 151]], sh(NAVY, (x, y) => Lcyl(36, 128)(x) * 0.6 + 0.2 + (x % 3 === 0 ? -0.22 : 0.06))); }, EDGE);
    line(43, 139, 121, 139, NAVY[5]);
    // 紺の襟
    part(() => {
      poly([[56, 40], [58, 20], [70, 14], [94, 14], [106, 20], [108, 40], [96, 46], [82, 50], [68, 46]], sh(NAVY, (x, y) => 0.68 - (x - 66) / 110 - (y - 14) / 120 + (noise(x / 1.3, y / 1.3) - 0.5) * 0.2));
    }, EDGE);
    ell(82, 24, 18, 7, sh(BOA, (x, y) => 0.14 + (y - 17) / 30 + noise(x / 2, y / 2) * 0.2));
    ring(82, 24, 19, 8, 1, NAVY[5]);
    for (const s of [-1, 1]) bez([82 + s * 22, 24], [82 + s * 18, 42], [82 + s * 3, 49], NAVY[4], 2);
    // 前ファスナー
    for (let y = 33; y <= 137; y++) {
      px(80, y, NAVY[1]); px(84, y, NAVY[1]); px(79, y, BOA[1]);
      px(81, y, y % 3 ? STEEL[1] : STEEL[3]); px(82, y, NAVY[0]); px(83, y, y % 3 === 1 ? STEEL[3] : STEEL[1]);
    }
    rect(79, 137, 7, 4, STEEL[2]);
    // 胸の赤いポケット
    part(() => {
      poly([[90, 62], [113, 60], [112, 88], [106, 93], [93, 93], [89, 88]], sh(RED, (x, y) => 0.66 - (x - 94) / 90 - (y - 66) / 90 + (noise(x / 1.2, y / 1.2) - 0.5) * 0.16));
    }, EDGE);
    line(91, 64, 111, 62, RED[5]);
    for (let y = 66; y < 89; y += 3) { px(92, y, RED[5]); px(93, y, RED[0]); px(110, y - 2, RED[5]); }
    line(94, 72, 109, 70, NAVY[0], 3);
    for (let x = 95; x < 109; x += 2) px(x, 72 - (x - 94) * 0.13, STEEL[3]);
    // 腰のポケット口
    for (const s of [-1, 1]) { bez([82 + s * 32, 104], [82 + s * 28, 116], [82 + s * 22, 128], NAVY[3], 4); bez([82 + s * 31, 104], [82 + s * 27, 116], [82 + s * 21, 128], NAVY[5]); }
  });
  function art(t) {
    blit(jacket);
    // 揺れる引き手
    const swing = wave(t, 24) * 0.5;
    const zx = 108, zy = 70;
    part(() => {
      ell(zx, zy + 1, 2.5, 2.5, STEEL[2]);
      const ex = zx + Math.sin(swing) * 14, ey = zy + Math.cos(swing) * 14;
      tube(zx, zy + 2, ex, ey, 1.6, 3.4, STEEL);
      ell(ex, ey + 1, 1, 1.4, RED[2]);
    }, EDGE);
    ring(82, 37, 3, 3, 1, STEEL[3]);
    part(() => { const x = 82 + wave(t, 24, 0.3) * 2; tube(82, 38, x, 47, 1.4, 2.6, STEEL); }, EDGE);
    // 温かさ
    for (let i = 0; i < 3; i++) {
      const k = (t / T + i / 3) % 1;
      for (const s of [-1, 1]) {
        const x = 82 + s * (48 + i * 8), y = 44 - k * 24;
        if (k < 0.85) bez([x, y], [x + s * 5 + wave(t, 12, i) * 2, y - 6], [x, y - 12], C(k < 0.5 ? "#f07830" : "#ffb060"), 2);
      }
    }
    twinkle(t, 4, zx + 4, zy + 8, 6);
    twinkle(t, 24, 60, 58, 4);
    twinkle(t, 38, 36, 112, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fleece_zip_pullover_hi;
},
function(){
const mazagran_iced_lemon_hi = (() => {
  // 珈琲とレモンが涼やかに香るマザグラン　12fps・48コマ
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

  const BREW = R("240a08 40140a 62240c 8a3a0e b45812 d87c1c f0a434 fccc64");
  const ICE = R("8a5c30 b88c58 dcc090 f0e4c0 fffaea");
  const LEMON = R("9a6c04 d0a00c f4cc14 ffe434 fff47c fffcc8");
  const GLASS = R("6c94b0 98bcd0 c4deea e8f6fc ffffff");
  const EDGE = C("#1c2c48");
  const LIT = Lcyl(40, 112);
  const half = y => 32 - (y - 36) * 0.07;
  function cube(cx, cy, s, ang) {
    const c = Math.cos(ang), n = Math.sin(ang);
    const P = (u, v) => [cx + u * c - v * n, cy + u * n + v * c];
    const pts = [P(-s, -s + 3), P(-s + 3, -s), P(s - 3, -s), P(s, -s + 3), P(s, s - 3), P(s - 3, s), P(-s + 3, s), P(-s, s - 3)];
    part(() => {
      poly(pts, (x, y) => {
        const under = cur[y * N + x] || main[y * N + x];
        const tint = pick(ICE, 0.6 - (x - cx + y - cy) / (s * 3.2), x, y);
        return under ? mix(under, tint, 0.56) : tint;
      });
    }, C("#d89c4c"));
    const a = P(-s + 3, -s + 3), b = P(s - 3, -s + 3), d = P(-s + 3, s - 3);
    line(a[0], a[1], b[0], b[1], ICE[4], 2);
    line(a[0], a[1], d[0], d[1], ICE[3], 2);
    const e = P(s - 2, s - 2);
    line(e[0], e[1], e[0] - c * s, e[1] - n * s, ICE[2]);
    px(cx + 2, cy + 1, ICE[4]); px(cx - 1, cy + 4, ICE[3]);
  }
  const coaster = bake(() => {
    part(() => { ell(76, 147, 42, 7, sh(R("3c1c10 5c3018 80481c a66428 c68438"), (x, y) => 0.6 - (x - 76) / 130 - (y - 142) / 24 + noise(x / 9, y) * 0.2)); }, C("#1c0c08"));
    ring(76, 145, 33, 4, 1, C("#5c3018"));
  });
  function art(t) {
    blit(coaster);
    // 飲み物
    part(() => {
      for (let y = 40; y <= 144; y++) {
        const w = half(y), low = y > 136 ? Math.sqrt(Math.max(0, 1 - ((y - 136) / 9) ** 2)) : 1;
        for (let x = Math.ceil(76 - w * low); x <= 76 + w * low; x++) {
          const lit = LIT(x);
          const surf = 50 + Math.sin(x / 10 + t / T * TAU) * 1.2;
          let c;
          if (y < surf) c = pick(GLASS, 0.66 + lit * 0.25, x, y);
          else if (y > 134) c = pick(GLASS, lit * 0.75, x, y);
          else c = pick(BREW, 0.1 + lit * 0.42 + Math.max(0, 1 - (y - surf) / 40) * 0.3 + (noise(x / 8, y / 8 - t / 12) - 0.5) * 0.14 + (x > 92 && y > 100 ? 0.14 : 0), x, y);
          px(x, y, c);
        }
      }
    }, EDGE);
    const bob = k => wave(t, 24, k) * 2.6;
    cube(64, 62 + bob(0), 13, -0.25 + wave(t, 48) * 0.06);
    cube(90, 66 + bob(0.35), 12, 0.34 + wave(t, 48, 0.3) * 0.06);
    cube(74, 89 + bob(0.6), 13, 0.12);
    cube(86, 114 + bob(0.2), 10, -0.5);
    ell(76, 50, 31, 3, sh(BREW, Llin(46, 54, 104, 46)));
    line(50, 49, 92, 49, BREW[7]);
    // 泡
    for (let i = 0; i < 10; i++) {
      const k = (t / T + hash(i, 3)) % 1;
      const x = 50 + hash(i, 4) * 52, y = 130 - k * 76;
      px(x, y, BREW[7]); if (i % 3 === 0) ring(x, y, 2, 2, 1, BREW[6]);
    }
    // グラス
    ell(76, 36, 33, 6, 0);
    ring(76, 36, 33, 7, 2, (x, y) => y > 36 ? GLASS[3] : GLASS[1]);
    ring(76, 36, 34, 8, 1, EDGE);
    for (let y = 37; y <= 42; y++) for (const s of [-1, 1]) { const x = Math.round(76 + s * half(y)); px(x, y, GLASS[2]); px(x + s, y, EDGE); }
    line(50, 56, 53, 128, glaze(WHITE, 0.7), 3);
    line(58, 60, 59, 92, glaze(WHITE, 0.4), 2);
    line(101, 58, 99, 128, glaze(WHITE, 0.45), 2);
    line(56, 139, 96, 139, glaze(WHITE, 0.5));
    // 水滴
    for (let i = 0; i < 16; i++) {
      const x = Math.round(48 + hash(i, 6) * 54);
      const slide = i < 3 ? ((t + i * 16) % 48) * 0.9 : 0;
      const y = Math.round(60 + hash(i, 7) * 60 + slide);
      if (y > 134) continue;
      px(x, y, WHITE); px(x, y + 1, GLASS[2]); px(x + 1, y + 1, GLASS[0]);
      if (slide) { px(x, y - 1, GLASS[3]); px(x, y - 2, GLASS[2]); px(x + 1, y, WHITE); }
    }
    // 縁の輪切りレモン
    const lx = 107, ly = 35;
    part(() => { ell(lx, ly, 25, 25, sh(LEMON, Lball(lx - 4, ly - 5, 30, 30))); }, C("#5c3c04"));
    ell(lx, ly, 21, 21, C("#fff9d0"));
    for (let y = ly - 19; y <= ly + 19; y++) for (let x = lx - 19; x <= lx + 19; x++) {
      const dx = x - lx, dy = y - ly, r = Math.hypot(dx, dy);
      if (r > 18.6 || r < 3) continue;
      const a = (Math.atan2(dy, dx) / TAU + 1) * 9 + 0.2;
      if ((a % 1) * r < 1.5) continue;
      const pulp = noise((a % 1) * 6 + Math.floor(a) * 7, r / 2.2);
      px(x, y, pick(LEMON, 0.5 + (pulp - 0.5) * 0.8 - (dx + dy) / 90, x, y));
    }
    ell(lx, ly, 2, 2, C("#fff9d0"));
    line(lx - 7, ly + 24, lx - 2, ly + 4, C("#5c3c04"));
    px(lx - 9, ly - 9, WHITE); px(lx - 8, ly - 10, WHITE);
    twinkle(t, 6, 52, 70, 5);
    twinkle(t, 22, 124, 22, 5);
    twinkle(t, 36, 96, 104, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mazagran_iced_lemon_hi;
},
function(){
const ceramic_tulip_vase_hi = (() => {
  // 多数の口から花を挿すオランダ青白花瓶　12fps・48コマ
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
  function at(x, y) { return cur[Math.round(y) * N + Math.round(x)]; }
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
  const wave = (t, p, ph = 0) => Math.sin((t / p + ph) * TAU);

  const WARE = R("6c789c 929ec0 b8c2da d8e0ee f0f4f8 ffffff");
  const DELFT = R("0c1450 14247c 2040a8 3864c8 6c94e0");
  const GREEN = R("0c3818 16581e 2c7c28 50a030 84c444");
  const REDT = R("5c081c 90102c c41c34 ec3c3c ff7460 ffb098");
  const YELT = R("9a5404 cc8408 f4b414 ffd830 fff070 fffbc0");
  const EDGE = C("#181838");
  const SPOUTS = [[[52, 94], [30, 78]], [[63, 85], [52, 64]], [[82, 82], [82, 58]], [[101, 85], [112, 64]], [[112, 94], [134, 78]]];
  const FLOWERS = [[0, 30, 56, REDT], [1, 50, 39, YELT], [2, 82, 30, REDT], [3, 114, 39, YELT], [4, 134, 56, REDT]];
  const vase = bake(() => {
    // 台座
    part(() => {
      poly([[62, 138], [102, 138], [112, 147], [108, 150], [56, 150], [52, 147]], sh(WARE, Lcyl(48, 116)));
    }, EDGE);
    line(58, 145, 106, 145, DELFT[2], 2);
    for (let x = 58; x < 108; x += 5) ell(x, 148, 1, 1, DELFT[3]);
    // 注ぎ口
    for (const [a, b] of SPOUTS) {
      part(() => { tube(a[0], a[1] + 4, b[0], b[1], 9, 4.5, WARE); }, EDGE);
      const dx = b[0] - a[0], dy = b[1] - a[1] - 4;
      for (const [k, w, col] of [[0.5, 8, DELFT[2]], [0.72, 6, DELFT[3]]]) {
        const n = Math.hypot(dx, dy), x = a[0] + dx * k, y = a[1] + 4 + dy * k;
        line(x - dy / n * w * 0.8, y + dx / n * w * 0.8, x + dy / n * w * 0.8, y - dx / n * w * 0.8, col, 2);
      }
    }
    // 胴
    part(() => { ell(82, 112, 34, 30, sh(WARE, (x, y) => Lball(76, 105, 42, 38)(x, y) * 1.06 + 0.04)); }, EDGE);
    const paint = (x, y, col) => { if (WARE.includes(at(x, y))) px(x, y, col); };
    const shade = (x, y) => DELFT[Math.max(0, Math.min(4, Math.round(3.4 - ((x - 60) + (y - 92)) / 22)))];
    for (let x = 48; x <= 116; x++) {
      const u = (x - 82) / 34;
      const top = 92 + (1 - u * u) * 5, bot = 128 + (1 - u * u) * 6;
      for (let k = 0; k < 3; k++) { paint(x, top + k, shade(x, top)); paint(x, bot + k, shade(x, bot)); }
      paint(x, top + 5, shade(x, top)); paint(x, bot - 3, shade(x, bot));
      paint(x, top + 8 + Math.abs(Math.sin(x / 3.2)) * 2, DELFT[3]);
    }
    // 中央の大きな花文様
    const fx = 82, fy = 115;
    for (let y = fy - 16; y <= fy + 16; y++) for (let x = fx - 17; x <= fx + 17; x++) {
      const dx = x - fx, dy = y - fy, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const petal = 9 + Math.abs(Math.cos(a * 4)) * 5.5;
      if (r < 3) paint(x, y, DELFT[0]);
      else if (r > 4.5 && r < petal - 4 && Math.abs(Math.cos(a * 4)) > 0.35) paint(x, y, shade(x, y));
      else if (Math.abs(r - petal) < 1.1) paint(x, y, DELFT[1]);
    }
    for (const s of [-1, 1]) {
      bez([82 + s * 17, 118], [82 + s * 24, 104], [82 + s * 32, 108], DELFT[2], 2);
      for (const [ox, oy] of [[22, 108], [28, 117], [23, 122]]) {
        ell(82 + s * ox, oy, 3, 2, shade(82 + s * ox, oy));
        paint(82 + s * ox, oy - 4, DELFT[3]);
      }
      bez([82 + s * 32, 108], [82 + s * 34, 116], [82 + s * 28, 111], DELFT[3]);
    }
    bez([56, 108], [58, 96], [72, 91], WHITE, 3);
    ell(59, 115, 2, 3, WHITE);
  });
  function tulip(x, y, ramp, tilt) {
    part(() => {
      const c = Math.cos(tilt), s = Math.sin(tilt);
      const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      poly([P(-10, -13), P(-4, -6), P(-2, -5), P(9, -2), P(7, 9), P(0, 12), P(-7, 9), P(-11, -1)], sh(ramp.slice(0, 4), Llin(x + 10, y + 8, x - 8, y - 8)));
      poly([P(10, -13), P(4, -6), P(-6, 1), P(-3, 10), P(3, 11), P(9, 6), P(11, -3)], sh(ramp.slice(0, 4), (i, j) => 0.45 - (i - x) / 30));
      poly([P(0, -15), P(6, -6), P(7, 4), P(3, 11), P(-3, 11), P(-7, 4), P(-6, -6)], sh(ramp, (i, j) => 0.66 - (i - x) / 18 - (j - y) / 40));
      const a = P(-3, -7), b = P(-4, 5);
      line(a[0], a[1], b[0], b[1], ramp[5], 2);
    }, C("#2c0c14"));
  }
  function art(t) {
    const tips = FLOWERS.map(([i, x, y]) => {
      const s = wave(t, 48, i * 0.21);
      return [x + s * 3, y + Math.abs(s) * 0.8, s * 0.14 + (x - 82) / 190];
    });
    FLOWERS.forEach(([i], n) => {
      const [a, b] = SPOUTS[i], [fx, fy] = tips[n];
      const mid = [b[0] + (b[0] - a[0]) * 0.4, b[1] - 12];
      part(() => { bez(b, mid, [fx, fy + 10], GREEN[3], 3); bez([b[0] + 1, b[1]], [mid[0] + 1, mid[1]], [fx + 1, fy + 10], GREEN[2]); }, C("#08240c"));
      const side = fx < 82 ? 1 : -1;
      part(() => {
        const base = [b[0], b[1] - 1], end = [fx + side * 13, fy + 17];
        poly([base, [(base[0] + end[0]) / 2 + side * 6, (base[1] + end[1]) / 2 + 2], end, [(base[0] + end[0]) / 2 - side * 1, (base[1] + end[1]) / 2 - 3]], sh(GREEN, Llin(base[0] + 8, base[1], end[0] - 8, end[1])));
        line(base[0], base[1], end[0], end[1], GREEN[4]);
      }, C("#08240c"));
    });
    blit(vase);
    for (const [a, b] of SPOUTS) {
      const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy);
      part(() => {
        line(b[0] - dy / n * 5, b[1] + dx / n * 5, b[0] + dy / n * 5, b[1] - dx / n * 5, DELFT[2], 3);
      }, EDGE);
      line(b[0] - 1, b[1] - 3, b[0] - 1, b[1] + 1, GREEN[3], 2);
    }
    FLOWERS.forEach(([i, x, y, ramp], n) => tulip(tips[n][0], tips[n][1], ramp, tips[n][2]));
    twinkle(t, 8, 66, 100, 5);
    twinkle(t, 24, 122, 24, 4);
    twinkle(t, 38, 100, 130, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_tulip_vase_hi;
}
]);
