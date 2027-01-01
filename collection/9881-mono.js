window.pixelBatch("9881-mono",[
function(){
const furn_curtain_blue_mono = (() => {
  // 水色の窓カーテン　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  const TOP = 30, TIE = 96, BOT = 132;
  function drape(side, t) {
    const X = x => (side < 0 ? x : 155 - x);
    const sway = y => (y <= TIE ? 0 : Math.sin(t * 2 - (y - TIE) * 0.07 + (side > 0 ? 1.4 : 0)) * 4 * (y - TIE) / (BOT - TIE)) * -side;
    const outer = y => (y < TIE ? 21 + 3 * Math.pow((y - TOP) / (TIE - TOP), 2) : 24 - 6 * Math.sin((y - TIE) / (BOT - TIE) * 1.45)) + sway(y);
    const inner = y => (y < TIE ? 38 + 36 * (1 - Math.pow((y - TOP) / (TIE - TOP), 2.1)) : 38 + 23 * Math.sin((y - TIE) / (BOT - TIE) * 1.5)) + sway(y);
    // 行ごとの左右端を先に求めて使い回す
    const lo = [], span = [];
    for (let y = TOP - 1; y <= BOT + 6; y++) { lo[y] = outer(y); span[y] = inner(y) - lo[y]; }
    const U = (x, y) => (X(x) - lo[y]) / span[y];
    const hem = u => BOT + 3.5 * Math.sin(u * TAU * 2.5 + t * 2 + side);
    shape(side < 0 ? 12 : 78, TOP, side < 0 ? 77 : 143, BOT + 5, (x, y) => {
      const u = U(x, y);
      return u >= 0 && u <= 1 && y <= BOT + 4 && (y < BOT - 4 || y <= hem(u));
    }, (x, y) => {
      const u = U(x, y);
      if (y > BOT - 10) { const h = hem(u); if (y > h - 6) return y > h - 4 ? 1 : 0; }
      const w = Math.sin(u * TAU * 3.25 + 0.6 + Math.sin(t * 2 + y * 0.05) * 0.25);
      if (w < -0.94) return 0;
      let l = 0.64 + 0.44 * w;
      if (y < 46) l -= (46 - y) * 0.03;
      return clamp(l - 0.12 * u);
    }, 2);
    // まとめ紐と房飾り
    const a = outer(TIE) - 3, b = inner(TIE) + 3, x0 = side < 0 ? a : 155 - b, w = b - a + 1;
    rrect(x0, TIE - 5, w, 10, 4, (x, y) => (mod(x + y, 6) < 2 ? 0.3 : 1), 2);
    const kx = X(outer(TIE) + 1), swing = Math.sin(t * 2 + side) * 2;
    seg(kx, TIE + 3, kx + swing, TIE + 12, 0, 2);
    poly([[kx + swing - 3, TIE + 13], [kx + swing + 3, TIE + 13], [kx + swing * 1.6 + 6, TIE + 25], [kx + swing * 1.6 - 6, TIE + 25]], (x) => (mod(x, 3) < 1 ? 0 : 1), 1.5);
    ell(kx + swing, TIE + 12, 4, 4, ball(kx + swing, TIE + 12, 4, 4, 0.3, 1), 1.5);
  }
  const rail = bake(() => {
    rrect(18, 19, 120, 8, 2, (x, y) => (y < 23 ? 1 : y < 25 ? 0.65 : 0.3), 2);
    for (const x of [18, 137]) {
      ell(x, 22.5, 6.5, 6.5, ball(x, 22.5, 6.5, 6.5, 0.2, 1), 2);
      dot(x - 2, 20, 1);
    }
  });
  const valance = bake(() => {
    const low = x => 35 + 7 * Math.abs(Math.sin((x - 24) * Math.PI / 21.6));
    shape(24, 27, 132, 44, (x, y) => y >= 27 && x >= 24 && x <= 132 && y <= low(x), (x, y) => {
      const p = mod(x - 24, 21.6) / 21.6;
      if (y > low(x) - 3) return 1;
      if (y > low(x) - 5) return 0;
      return clamp(0.28 + 0.75 * Math.sin(p * Math.PI) - (y < 31 ? 0.25 : 0));
    }, 2);
    for (let i = 0; i < 6; i++) {
      const x = 25 + i * 21.2;
      rrect(x - 2, 15, 6, 16, 3, (a) => (a < x + 1 ? 1 : 0.4), 1.5);
    }
  });
  function scene(f, t) {
    drape(-1, t);
    drape(1, t);
    paste(rail);
    paste(valance);
    twinkle(f, 4, 77, 66, 8);
    twinkle(f, 28, 70, 112, 6);
    twinkle(f, 18, 86, 91, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_curtain_blue_mono;
},
function(){
const furn_wall_mirror_round_mono = (() => {
  // 丸い壁掛け鏡　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  const CX = 78, CY = 84;
  const frame = bake(() => {
    // 吊り金具の飾り
    ell(CX, 22, 8, 8, ball(CX, 22, 8, 8, 0.25, 1), 2);
    ell(CX, 22, 3, 3, 0, 0);
    for (const s of [-1, 1]) {
      tube(curve([CX + s * 5, 29], [CX + s * 14, 18], [CX + s * 25, 22], [CX + s * 19, 29]), 2.6, (x, y) => (y < 24 ? 1 : 0.55), 1.8);
      ell(CX + s * 19, 29, 3.2, 3.2, 1, 1.8);
    }
    ell(CX, CY, 57, 57, (x, y) => {
      const d = Math.hypot(x - CX, y - CY), a = Math.atan2(y - CY, x - CX);
      const lit = Math.cos(a + 2.3), rim = (d - 45) / 12;
      if (d > 54.5) return clamp(0.55 + 0.5 * lit);
      if (rim < 0.3) return clamp(0.5 - 0.55 * lit);
      return clamp(0.68 + 0.38 * lit + 0.22 * Math.sin(rim * 3.14));
    }, 2.5);
    arc(CX, CY, 54, 54, 0, TAU, 0, 1);
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * TAU + 0.11, x = CX + Math.cos(a) * 50.5, y = CY + Math.sin(a) * 50.5;
      ell(x, y, 2.6, 2.6, ball(x, y, 2.6, 2.6, 0.35, 1.15), 1.2);
    }
    ell(CX, CY, 45.5, 45.5, 0, 0);
    ell(CX, CY, 43.5, 43.5, 1, 0);
    ell(CX, 142, 5, 4, ball(CX, 142, 5, 4, 0.2, 1), 2);
  });
  let glass;
  const pane = bake(() => {
    glass = ell(CX, CY, 42, 42, (x, y) => {
      const u = (x - CX) / 42, v = (y - CY) / 42, r = Math.hypot(u, v);
      let l = 0.86 - 0.34 * clamp((u + v) * 0.75 + 0.2);
      if (r > 0.86) l -= 0.18 * clamp(u + v + 0.6);
      return clamp(l);
    }, 1.5);
  });
  const deco = bake(() => {
    arc(CX, CY, 37, 37, 3.35, 4.3, 1, 3);
    arc(CX, CY, 37, 37, 4.45, 4.65, 1, 3);
    arc(CX, CY, 38, 38, 0.35, 1.0, 1, 1);
    for (let i = 0; i < 16; i++) { dot(CX - 24 + i, CY - 2 - i, 1); dot(CX - 17 + i, CY + 4 - i, 1); }
  });
  function scene(f) {
    paste(frame);
    paste(pane);
    paste(deco);
    shine(glass, 74 + f * 3.6, false, 11);
    twinkle(f, 2, 40, 45, 9);
    twinkle(f, 20, 121, 115, 7);
    twinkle(f, 34, 118, 40, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_wall_mirror_round_mono;
},
function(){
const app_fridge_white_mono = (() => {
  // 白い大型冷蔵庫　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  let door;
  const body = bake(() => {
    poly([[34, 20], [52, 10], [123, 10], [106, 20]], grad(40, 20, 120, 10, [[0, 0.88], [1, 0.62]]), 2);
    poly([[106, 20], [123, 10], [123, 128], [106, 136]], (x, y) => (mod(x + y, 5) < 1 ? 0.1 : stops([[0, 0.62], [0.35, 0.48], [1, 0.3]], (x - 106) / 17)), 2);
    for (const x of [38, 92]) rrect(x, 135, 11, 8, 2, (a, b) => (b < 139 ? 0.25 : 0), 1.5);
    rrect(109, 128, 9, 9, 2, 0.15, 1.5);
    door = rrect(34, 20, 73, 118, 5, (x, y) => {
      const u = (x - 34) / 72;
      return stops([[0, 0.86], [0.07, 1], [0.76, 1], [0.9, 0.82], [1, 0.62]], u) - (y > 130 ? 0.25 : 0);
    }, 2.5);
  });
  const parts = bake(() => {
    for (const y of [80, 109]) {
      rrect(34, y - 1, 73, 3, 0, 0, 0);
      for (let x = 36; x < 105; x++) { dot(x, y + 2, 1); dot(x, y + 3, x & 1); }
    }
    // 上段の縦ハンドル
    rrect(92, 33, 9, 40, 4, cyl(92, 100, [[0, 0.5], [0.3, 1], [0.6, 0.55], [1, 0.2]]), 2);
    seg(95, 37, 95, 67, 1, 1);
    // 引き出しの横ハンドル
    for (const y of [86, 115]) {
      rrect(50, y, 42, 8, 3, (a, b) => stops([[0, 0.7], [0.25, 1], [0.6, 0.5], [1, 0.2]], (b - y) / 7), 2);
      seg(54, y + 11, 90, y + 11, 0.5, 1);
    }
    seg(42, 127, 60, 127, 0, 1); seg(42, 130, 52, 130, 0, 1);
  });
  function heart(cx, cy, r, tone) {
    shape(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
      const u = (x - cx) / r, v = (cy - y) / r + 0.12, a = u * u + v * v - 0.72;
      return a * a * a - u * u * v * v * v <= 0;
    }, tone, 1.5);
  }
  function notes(t) {
    const s = Math.round(Math.sin(t * 2));
    poly([[44, 36], [69 , 34], [71 + s, 59], [46 + s, 62]], (x, y) => (y > 57 ? 0.82 : 1), 1.8);
    for (let i = 0; i < 4; i++) seg(49, 44 + i * 4, 65 - (i === 3 ? 8 : 0), 43 + i * 4, 0, 1);
    ell(56, 36, 5, 5, ball(56, 36, 5, 5, 0.05, 0.75), 1.5);
    dot(54, 34, 1); dot(55, 34, 1);
    heart(77, 44 + s, 8, ball(77, 43 + s, 8, 8, 0.15, 0.9));
    dot(74, 40 + s, 1);
    // いちごのマグネット
    poly([[51, 68], [58, 66], [66, 68], [63, 74], [58, 78], [54, 74]], (x, y) => (mod(x, 4) === 1 && mod(y, 3) === 0 ? 1 : 0.28), 1.8);
    poly([[53, 67], [55, 63], [58, 66], [62, 62], [64, 68], [58, 69]], 0.9, 1.2);
    ell(79, 66, 5, 5, ball(79, 66, 5, 5, 0.4, 1.1), 1.8);
    ell(79, 66, 1.5, 1.5, 0, 0);
  }
  function scene(f, t) {
    paste(body);
    shine(door, 24 + f * 5.2, false, 9);
    paste(parts);
    notes(t);
    twinkle(f, 10, 38, 22, 8);
    twinkle(f, 30, 101, 96, 7);
    twinkle(f, 40, 130, 34, 7);
    twinkle(f, 22, 24, 104, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_fridge_white_mono;
},
function(){
const app_washer_top_mono = (() => {
  // 縦型洗濯機　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  const WX = 78, WY = 66, RX = 37, RY = 17;
  const body = bake(() => {
    for (const x of [36, 108]) rrect(x, 136, 13, 7, 2, 0.15, 1.5);
    // 操作パネル（奥）
    poly([[38, 22], [43, 16], [113, 16], [118, 22], [120, 44], [36, 44]], (x, y) => (y < 21 ? 1 : cyl(36, 120, [[0, 0.62], [0.2, 0.9], [0.7, 0.8], [1, 0.42]])(x, y)), 2.5);
    poly([[36, 44], [120, 44], [130, 90], [26, 90]], grad(40, 44, 120, 92, [[0, 0.74], [0.3, 1], [0.75, 0.95], [1, 0.68]]), 2.5);
    rrect(26, 89, 105, 48, 7, (x, y) => {
      if (y < 92) return 1;
      return stops([[0, 0.74], [0.1, 1], [0.68, 0.96], [0.86, 0.68], [1, 0.4]], (x - 26) / 104) - (y > 130 ? 0.3 : 0);
    }, 2.5);
    rrect(28, 97, 101, 7, 0, (x, y) => (y === 97 || y === 103 ? 0 : cyl(28, 128, [[0, 0.4], [0.2, 0.85], [0.5, 0.55], [1, 0.2]])(x, y)), 0);
    // 前面の取っ手
    rrect(61, 112, 34, 13, 6, grad(61, 112, 61, 125, [[0, 0.25], [0.5, 0.6], [1, 1]]), 2);
    seg(66, 127, 90, 127, 0.5, 1);
    seg(33, 131, 123, 131, 0, 1);
    ell(WX, WY, 45, 22.5, (x, y) => (y > WY + 8 ? 0.72 : y < WY - 12 ? 0.55 : 1), 2.5);
    ell(WX, WY + 1, 40, 19, 0, 0);
    // 表示部とボタン
    rrect(47, 24, 30, 13, 3, 0, 1.5);
    for (const x of [86, 97, 108]) {
      ell(x, 31, 4.5, 4.5, ball(x, 31, 4.5, 4.5, 0.3, 1.1), 2);
    }
  });
  function water(t) {
    ell(WX, WY, RX, RY, (x, y) => {
      const u = (x - WX) / RX, v = (y - WY) / RY, r = Math.hypot(u, v), a = Math.atan2(v, u);
      const s = Math.sin(a * 2 + r * 10 - t * 6);
      if (r < 0.13) return 0;
      if (s > 0.55) return 1;
      if (s > 0.2) return 0.62;
      return clamp(0.12 + r * 0.2);
    }, 1.5);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + t * 2, r = 0.45 + 0.35 * hash(i, 5);
      puff(WX + Math.cos(a) * RX * r, WY + Math.sin(a) * RY * r, 1.5 + hash(i, 9) * 1.5, 1);
    }
    // 半透明ふたの反射
    for (let i = 0; i < 20; i++) { if (i % 7 !== 5) { dot(50 + i, 66 - i * 0.55, 1); dot(51 + i, 66 - i * 0.55, 1); } }
    for (let i = 0; i < 9; i++) dot(93 + i, 79 - i * 0.6, 1);
  }
  function foam(f) {
    const spots = [[20, 66, 7, 0], [135, 58, 6.5, 8], [24, 38, 5.5, 16], [134, 88, 5, 20], [22, 96, 4.5, 11], [130, 28, 5.5, 3]];
    for (const [x, y, r, d] of spots) {
      const a = mod(f + d, 24), yy = y - a * 0.35;
      if (a < 19) bubble(x + Math.sin((a + d) * 0.4) * 1.5, yy, r * (0.5 + 0.5 * Math.min(1, a / 10)));
      else if (a < 22) {
        for (let k = 0; k < 6; k++) {
          const q = k * TAU / 6 + 0.3, d0 = r * 0.6 + (a - 19) * 1.5;
          puff(x + Math.cos(q) * d0, yy + Math.sin(q) * d0, 1.3, 1);
        }
      }
    }
  }
  function scene(f, t) {
    paste(body);
    water(t);
    for (let i = 0; i < 4; i++) {
      const h = 2 + Math.round(3 + 3 * Math.sin(t * 3 + i * 1.7));
      rrect(52 + i * 6, 34 - h, 3, h, 0, 1, 0);
    }
    const on = mod(f, 12) < 7;
    ell(43, 31, 2.5, 2.5, on ? 1 : 0.25, 1.5);
    if (on) { dot(43, 25, 0); dot(43, 37, 0); }
    foam(f);
    twinkle(f, 14, 118, 72, 7);
    twinkle(f, 36, 40, 112, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_washer_top_mono;
},
function(){
const app_microwave_black_mono = (() => {
  // 黒い電子レンジ　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  const body = bake(() => {
    for (const x of [22, 101]) rrect(x, 119, 13, 8, 2, (a, b) => (b < 123 ? 0.2 : 0), 1.5);
    poly([[12, 48], [34, 34], [142, 34], [120, 48]], grad(12, 48, 142, 34, [[0, 0.55], [0.4, 0.34], [1, 0.2]]), 2.5);
    poly([[120, 48], [142, 34], [142, 107], [120, 121]], (x, y) => (mod(x + y, 6) < 1 ? 0.55 : 0.04), 2.5);
    rrect(12, 48, 109, 74, 5, (x, y) => (y > 116 ? 0.22 : x > 114 ? 0.12 : 0.02), 2.5);
    seg(16, 50, 116, 50, 1, 1); seg(14, 53, 14, 116, 1, 1);
    seg(36, 36, 138, 36, 1, 1);
    seg(121, 48, 141, 35, 1, 1); seg(121, 50, 121, 118, 0.6, 1);
    for (let i = 0; i < 5; i++) seg(126 + i * 3, 66 - i * 2, 126 + i * 3, 86 - i * 2, 0.7, 1);
    rrect(18, 55, 75, 60, 7, 0, 0);
    rrect(19, 56, 73, 58, 7, 1, 0);
    rrect(21, 58, 69, 54, 5, 0, 0);
    // 取っ手と操作部
    rrect(96, 55, 19, 15, 2, 0, 0);
    arc(105.5, 88, 10, 10, 0, TAU, 1, 1);
    for (const x of [97, 108]) {
      rrect(x, 103, 7, 5, 2, 0.8, 1); rrect(x, 111, 7, 5, 2, 0.5, 1);
    }
  });
  function food(t) {
    const items = [0, 1, 2].map(k => {
      const a = t + k * TAU / 3;
      return { k, x: 55 + Math.cos(a) * 14, y: 94 + Math.sin(a) * 4.5, z: Math.sin(a) };
    }).sort((a, b) => a.z - b.z);
    for (const o of items) {
      const x = o.x, y = o.y;
      if (o.k === 0) {
        ell(x, y - 2, 11.5, 7, ball(x, y - 3, 11.5, 7, 0.0, 0.62), 1.8);
        seg(x - 5, y - 6, x - 1, y, 0, 2); seg(x + 1, y - 7, x + 5, y - 1, 0, 2);
        dot(x - 6, y - 5, 1); dot(x - 5, y - 6, 1);
      } else if (o.k === 1) {
        ell(x, y - 1, 9, 5.5, 1, 1.8);
        ell(x + 0.5, y - 3, 4, 3.5, ball(x, y - 4, 4, 4, 0.3, 0.9), 1);
      } else {
        rrect(x - 2, y - 4, 5, 7, 1, 0.75, 1.5);
        for (const [dx, dy, r] of [[-5, -6, 4.5], [4, -6, 4.5], [0, -10, 5]]) {
          ell(x + dx, y + dy, r, r, (a, b) => (hash(a - Math.round(x), b - Math.round(y)) > 0.55 ? 0.15 : 0.5), 1.5);
        }
      }
    }
  }
  function scene(f, t) {
    paste(body);
    const glow = 0.04 * Math.sin(t * 4);
    const pane = rrect(23, 60, 65, 50, 4, (x, y) => {
      const d = Math.hypot((x - 55) / 40, (y - 78) / 34);
      return clamp(1.18 + glow - d * 0.5);
    }, 0);
    rrect(46, 61, 18, 4, 2, 1, 1.5);
    for (let i = 0; i < 5; i++) {
      const x = 35 + i * 10, len = 4 + 2 * Math.sin(t * 3 + i);
      seg(x, 68 + (i === 2 ? 2 : 0), 55 + (x - 55) * 1.25, 68 + len, 0, 1);
    }
    ell(55, 101, 30, 8.5, (x, y) => (y > 103 ? 0.4 : 0.85), 1.8);
    for (let i = 0; i < 12; i++) {
      const a = t + i * TAU / 12;
      brush(55 + Math.cos(a) * 26, 101 + Math.sin(a) * 6.5, 2, 0);
    }
    ell(55, 97, 25, 6.5, 1, 1.2);
    food(t);
    for (let k = 0; k < 2; k++) {
      const x = 44 + k * 22;
      for (let i = 0; i < 16; i++) {
        const y = 82 - i;
        if (mod(i - f / 2 + k * 5, 12) < 8) brush(x + Math.sin(y * 0.4 + t * 4 + k) * 2.5, y, 2, 0);
      }
    }
    for (let i = 0; i < 13; i++) { dot(25 + i, 76 - i, 0); dot(25 + i, 82 - i, i & 1); }
    // 表示バーとつまみ
    for (let i = 0; i < 4; i++) {
      const on = i <= mod(Math.floor(f / 6), 4);
      rrect(99 + i * 4, 59, 2, 7, 0, on ? 1 : 0.25, 0);
    }
    const a = -1.57 + Math.sin(t) * 1.3;
    ell(105.5, 88, 7.5, 7.5, ball(105.5, 88, 7.5, 7.5, 0.25, 1.1), 1.5);
    seg(105.5, 88, 105.5 + Math.cos(a) * 6, 88 + Math.sin(a) * 6, 0, 2);
    twinkle(f, 6, 86, 58, 7);
    twinkle(f, 28, 132, 45, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_microwave_black_mono;
},
function(){
const app_coffee_drip_mono = (() => {
  // ドリップコーヒー機　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  // 赤い本体の丸みのある陰影
  const red = (x0, x1) => cyl(x0, x1, [[0, 0.3], [0.14, 0.95], [0.22, 0.58], [0.65, 0.34], [1, 0.08]]);
  const body = bake(() => {
    rrect(89, 50, 29, 76, 4, red(89, 118), 2.5);
    rrect(28, 120, 96, 18, 7, (x, y) => (y < 124 ? 0.85 : red(28, 124)(x, y) - (y > 132 ? 0.18 : 0)), 2.5);
    for (const x of [36, 104]) rrect(x, 138, 12, 5, 1, 0.1, 1.5);
    rrect(40, 119, 46, 6, 2, (x, y) => (mod(x, 4) < 2 ? 0 : 0.55), 1.5);
    rrect(47, 12, 60, 12, 5, red(47, 106), 2.5);
    rrect(36, 20, 83, 35, 10, red(36, 118), 2.5);
    rrect(38, 46, 79, 4, 1, (x) => (mod(x, 9) < 1 ? 0.5 : 1), 1.5);
    seg(44, 26, 44, 42, 1, 2); seg(49, 24, 49, 26, 1, 2);
    // ろ過器
    poly([[46, 55], [82, 55], [75, 68], [53, 68]], (x, y) => (y < 58 ? 0.6 : cyl(46, 82, [[0, 0.15], [0.25, 0.55], [1, 0]])(x, y)), 2);
    rrect(61, 68, 7, 4, 1, 0.3, 1.5);
    // 水量の見える小窓
    rrect(96, 62, 14, 48, 5, 1, 2);
    ell(100, 34, 11, 11, ball(100, 34, 11, 11, 0.5, 1.2), 2);
    for (let i = 0; i < 7; i++) {
      const a = 3.5 + i * 0.4;
      dot(100 + Math.cos(a) * 8, 34 + Math.sin(a) * 8, 0);
    }
  });
  function tank(t) {
    for (let y = 80; y <= 107; y++) {
      const wave = y < 80 + 2 + Math.sin(t * 2) * 1.5;
      for (let x = 98; x <= 108; x++) if (!wave) dot(x, y, lv(x < 101 ? 0.85 : 0.35, x, y) === 2);
    }
    const top = 82 + Math.round(Math.sin(t * 2) * 1.5);
    seg(97, top, 108, top, 0, 1);
    for (let y = 68; y < 108; y += 8) seg(106, y, 109, y, 0, 1);
    puff(103, 102 - mod(t / TAU * 40, 20), 1.6, 1);
  }
  function pot(f, t) {
    const handle = curve([40, 82], [16, 78], [18, 116], [42, 110]);
    tube(handle, 4, (x, y) => (y < 90 ? 0.4 : 0.05), 2);
    path(curve([37, 82], [21, 80], [21, 96], [24, 100]), 1, 1);
    const glass = [[47, 76], [81, 76], [80, 83], [90, 93], [90, 110], [84, 117], [44, 117], [38, 110], [38, 93], [48, 83]];
    const level = 99 + Math.sin(t) * 1.5;
    const phase = mod(f - 10, 16);
    const ripple = phase < 5 ? (5 - phase) * 0.5 : 0;
    poly(glass, (x, y) => {
      const wave = level + Math.sin(x * 0.25 + t * 4) * (0.6 + ripple * Math.max(0, 1 - Math.abs(x - 64) / 18));
      if (y > wave) {
        if (y < wave + 2) return 0.75;
        return (x > 44 && x < 49) ? 0.7 : x > 82 ? 0.3 : 0.06;
      }
      return x > 78 ? 0.72 : x < 45 ? 0.85 : 1;
    }, 2.5);
    seg(44, 95, 44, 110, 1, 2); seg(50, 85, 44, 91, 0, 1); seg(84, 95, 86, 106, 0, 1);
    rrect(45, 71, 39, 8, 3, (x, y) => (y < 74 ? 0.55 : 0.1), 2);
    poly([[46, 73], [37, 74], [46, 81]], 0.2, 1.8);
    // 落ちる一滴
    const d = mod(f, 16);
    if (d < 10) {
      const y = 73 + d * d * 0.27;
      if (y < level - 3) { ell(64.5, y + 2, 2.2, 2.8, 0, 0); seg(64.5, y - 3, 64.5, y, 0, 1); dot(64, y + 1, 1); }
    } else if (d < 14) {
      const k = d - 9;
      seg(64 - k * 3, level - 5 + Math.abs(k - 2), 63 - k * 3, level - 4 + Math.abs(k - 2), 0, 2);
      seg(65 + k * 3, level - 5 + Math.abs(k - 2), 66 + k * 3, level - 4 + Math.abs(k - 2), 0, 2);
    }
  }
  function steam(f) {
    for (const [x, d, h] of [[20, 0, 38], [31, 9, 30]]) {
      const pts = [], base = 68 - Math.sin((f + d) * TAU / 24) * 3;
      for (let i = 0; i <= 14; i++) {
        const k = i / 14;
        pts.push([x + Math.sin(k * TAU * 1.4 - (f + d) * TAU / 16) * (2 + k * 3), base - k * h]);
      }
      tube(pts, 1.7, 1, 1.6);
    }
  }
  function scene(f, t) {
    paste(body);
    tank(t);
    pot(f, t);
    const a = -1.2 + Math.sin(t * 2) * 0.35;
    seg(100, 34, 100 + Math.cos(a) * 8, 34 + Math.sin(a) * 8, 0, 2);
    ell(100, 34, 1.8, 1.8, 0, 0);
    const on = mod(f, 16) < 9;
    ell(104, 129, 4, 4, on ? 1 : 0.2, 2);
    if (on) { seg(111, 129, 114, 129, 1, 1); seg(94, 129, 97, 129, 1, 1); }
    steam(f);
    twinkle(f, 12, 111, 14, 7);
    twinkle(f, 34, 128, 112, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_coffee_drip_mono;
},
function(){
const app_rice_cooker_red_mono = (() => {
  // 赤い炊飯器　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  const red = (x, y) => {
    const u = (x - 78) / 55, v = (y - 88) / 50;
    const spec = Math.hypot((u + 0.52) * 2.6, (v + 0.42) * 2);
    if (spec < 0.55) return 1;
    return clamp(0.5 - 0.34 * u - 0.22 * v - 0.32 * Math.pow(Math.abs(u), 3) + (spec < 1.1 ? 0.22 : 0));
  };
  const body = bake(() => {
    for (const x of [40, 101]) rrect(x, 132, 16, 10, 3, 0.1, 2);
    // 下の胴と台座
    shape(22, 80, 134, 137, (x, y) => {
      const v = (y - 84) / 52, w = 54 - 11 * Math.pow(clamp(v), 2.6);
      return y >= 80 && y <= 136 && Math.abs(x - 78) <= w;
    }, (x, y) => (y > 127 ? cyl(32, 124, [[0, 0.3], [0.2, 0.55], [1, 0.05]])(x, y) : red(x, y)), 2.5);
    seg(36, 127, 120, 127, 0, 2);
    // 丸いふた
    shape(22, 42, 134, 80, (x, y) => {
      const u = (x - 78) / 54.5, v = (y - 80) / 37;
      return y <= 79 && Math.pow(Math.abs(u), 2.4) + Math.pow(Math.abs(v), 2.2) <= 1;
    }, red, 2.5);
    arc(78, 82, 47, 33, 3.55, 4.15, 1, 2);
    rrect(23, 75, 111, 10, 3, (x, y) => (y > 82 ? 0.2 : cyl(23, 133, [[0, 0.5], [0.14, 1], [0.3, 0.6], [0.55, 1], [0.75, 0.7], [1, 0.3]])(x, y)), 2);
    rrect(66, 72, 24, 15, 5, grad(66, 72, 78, 87, [[0, 1], [0.6, 0.75], [1, 0.4]]), 2);
    seg(72, 80, 84, 80, 0, 2);
    // 蒸気口
    rrect(90, 40, 26, 11, 5, (x, y) => (y < 43 ? 1 : 0.4), 2);
    ell(103, 42, 7, 2, 0, 0);
    rrect(51, 91, 54, 33, 9, grad(51, 91, 105, 124, [[0, 1], [0.65, 0.92], [1, 0.6]]), 2.5);
    rrect(60, 95, 36, 13, 2, 0, 1.5);
    for (const x of [65, 78, 91]) ell(x, 116, 4.5, 4, ball(x, 116, 4.5, 4, 0.1, 0.9), 1.8);
  });
  function steam(f) {
    for (let i = 3; i >= 0; i--) {
      const u = mod(f / 24 + i / 4, 1), x = 103 + Math.sin(u * 5.5) * 6 + u * 8, y = 37 - u * 22;
      const r = u < 0.75 ? 3.5 + u * 8 : (1 - u) * 36;
      puff(x, y, r, 1.8);
      if (r > 6) arc(x - 1, y, r * 0.45, r * 0.45, 2.6, 4.2, 0, 1);
    }
  }
  function scene(f, t) {
    paste(body);
    for (let i = 0; i < 5; i++) {
      const on = i <= mod(Math.floor(f / 4), 6);
      rrect(63 + i * 6, 99, 4, 5, 0, on ? 1 : 0.22, 0);
    }
    seg(63, 106, 78, 106, 0.7, 1);
    const on = mod(f, 12) < 7;
    ell(42, 104, 5, 5, on ? ball(42, 104, 5, 5, 0.8, 1.4) : 0.06, 2);
    ell(42, 104, 7.5, 7.5, 0, 0);
    ell(42, 104, 4.5, 4.5, on ? 1 : 0.2, 0);
    if (on) {
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8;
        seg(42 + Math.cos(a) * 9.5, 104 + Math.sin(a) * 9.5, 42 + Math.cos(a) * 11.5, 104 + Math.sin(a) * 11.5, 1, 2);
      }
    } else dot(40, 102, 1);
    steam(f);
    twinkle(f, 6, 46, 55, 9);
    twinkle(f, 30, 124, 100, 7);
    twinkle(f, 18, 30, 44, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_rice_cooker_red_mono;
},
function(){
const app_curling_iron_mono = (() => {
  // カールアイロン　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  // 左下を始点にした斜めの座標（s: 軸方向, n: 左上向き）
  const AX = 34, AY = 122, R = Math.SQRT1_2;
  const P = (s, n) => [AX + (s - n) * R, AY + (-s - n) * R];
  const S_ = (x, y) => ((x - AX) - (y - AY)) * R;
  const N_ = (x, y) => (-(x - AX) - (y - AY)) * R;
  function band(s0, s1, h0, h1, tone, line, round = 3) {
    return poly([P(s0, -h0 + round), P(s0 + round, -h0), P(s1 - round, -h1), P(s1, -h1 + round), P(s1, h1 - round), P(s1 - round, h1), P(s0 + round, h0), P(s0, h0 - round)], tone, line);
  }
  let barrel;
  const body = bake(() => {
    const cord = curve(P(6, 0), [14, 139], [40, 145], [54, 133]);
    tube(cord, 3.4, 0.08, 2);
    path(curve([26, 130], [22, 136], [31, 139], [41, 138]), 1, 1);
    tube(curve([54, 133], [64, 121], [78, 134], [68, 137]), 3.4, 0.12, 2);
    ell(P(4, 0)[0], P(4, 0)[1], 8, 8, ball(P(4, 0)[0], P(4, 0)[1], 8, 8, 0.15, 0.85), 2);
    band(8, 63, 13, 13, (x, y) => stops([[0, 0.28], [0.25, 0.55], [0.62, 0.82], [0.8, 1], [1, 0.7]], (N_(x, y) + 13) / 26), 2.5, 7);
    band(59, 70, 12, 12, (x, y) => (mod(S_(x, y), 5) < 1.4 ? 0.05 : stops([[0, 0.1], [0.65, 0.7], [1, 0.4]], (N_(x, y) + 12) / 24)), 2);
    barrel = band(69, 127, 10, 10, (x, y) => stops([[0, 0.12], [0.18, 0.55], [0.34, 0.28], [0.6, 0.95], [0.82, 1], [1, 0.45]], (N_(x, y) + 10) / 20), 2.5, 1);
    band(126, 140, 8.5, 8.5, (x, y) => (N_(x, y) > 2 && N_(x, y) < 5 ? 0.9 : 0.08), 2.5, 6);
    seg(...P(127, -9), ...P(127, 9), 1, 1);
    for (const s of [27, 42]) {
      const p = P(s, 1);
      ell(p[0], p[1], 6, 4.5, ball(p[0], p[1], 6, 4.5, 0.2, 1.1), 2, -Math.PI / 4);
    }
    seg(...P(15, 7), ...P(53, 7), 1, 1);
    seg(...P(15, -8), ...P(54, -8), 0, 1);
  });
  function clip(t) {
    const open = (1 - Math.cos(t * 2)) * 4;
    const tip = 12 + open, tail = 19 - open * 0.75;
    poly([P(68, 11), P(76, 14), P(122, tip + 1), P(126, tip + 3.5), P(120, tip + 6.5), P(78, 20), P(68, 18)], (x, y) => {
      const s = S_(x, y), base = 14 + (tip - 12) * clamp((s - 70) / 52);
      return N_(x, y) > base + 2.5 ? 1 : N_(x, y) > base + 0.5 ? 0.55 : 0.2;
    }, 2);
    poly([P(68, 12), P(70, 19), P(52, tail + 4), P(46, tail + 2), P(49, tail - 2)], 0.6, 2);
    const q = P(69, 13);
    ell(q[0], q[1], 4, 4, ball(q[0], q[1], 4, 4, 0.2, 1.1), 1.8);
    dot(q[0], q[1], 0);
  }
  function heat(f) {
    for (const [x, y, d] of [[56, 60, 0], [75, 42, 6], [110, 98, 3], [130, 74, 11]]) {
      const u = mod(f + d, 24) / 24, len = 22 * Math.min(1, Math.sin(Math.PI * u) * 1.5), pts = [];
      if (len < 5) continue;
      for (let i = 0; i <= 10; i++) {
        const k = i / 10;
        pts.push([x + Math.sin(k * TAU * 1.25 - u * TAU * 2) * 3, y - u * 10 + (0.5 - k) * len]);
      }
      tube(pts, 1.6, 1, 1.5);
    }
  }
  function scene(f, t) {
    paste(body);
    const glint = 72 + mod(f * 2.4, 58);
    for (const i of barrel) {
      const x = i % S, y = (i / S) | 0, s = S_(x, y);
      if (Math.abs(s - glint) < 2 || Math.abs(s - glint + 6) < 0.8) g[i] = 2;
    }
    clip(t);
    heat(f);
    twinkle(f, 10, ...P(131, 13), 7);
    twinkle(f, 34, ...P(30, -24), 7);
    twinkle(f, 22, ...P(112, 14 + 12), 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_curling_iron_mono;
},
function(){
const app_electric_blanket_mono = (() => {
  // あったか電気毛布　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  // 上面の四隅の座標から布目の位置 (u, v) を求める
  const uv = (x, y) => {
    let u = clamp((x - 14) / 130), v = 0;
    for (let k = 0; k < 3; k++) {
      v = (y - lerp(56, 48, u)) / (lerp(108, 100, u) - lerp(56, 48, u));
      const xl = lerp(36, 12, v), xr = lerp(118, 142, v);
      u = (x - xl) / (xr - xl);
    }
    return [u, v];
  };
  const cells = [], cu = [];
  const body = bake(() => {
    const plaid = (u, v) => {
      const a = mod(u * 4.5, 1) < 0.5, b = mod(v * 3, 1) < 0.5;
      return a && b ? 0.18 : a || b ? 0.55 : 0.95;
    };
    // 下に重ねた折り返し
    poly([[12, 108], [142, 100], [144, 110], [140, 124], [78, 130], [18, 132], [10, 122]], (x, y) => {
      const edge = y - lerp(108, 100, (x - 12) / 130);
      if (edge > 11 && edge < 13) return 0;
      const base = plaid((x - 12) / 130, 0.1) * 0.75;
      return clamp(base - (edge < 4 ? 0.25 : 0) - (edge > 20 ? 0.2 : 0) + (edge > 13 && edge < 16 ? 0.35 : 0));
    }, 2.5);
    const top = poly([[36, 56], [118, 48], [132, 66], [143, 99], [78, 103], [13, 108], [22, 86]], (x, y) => {
      const [u, v] = uv(x, y);
      if ((Math.abs(mod(u * 4.5, 1) - 0.75) < 0.035 || Math.abs(mod(v * 3, 1) - 0.75) < 0.05) && ((x + y) & 3)) return 1;
      return clamp(plaid(u, v) - (v > 0.93 ? 0.2 : 0) - (u > 0.92 ? 0.15 : 0));
    }, 2.5);
    for (const i of top) { cells.push(i); cu.push(uv(i % S, (i / S) | 0)); }
    for (let x = 17; x < 140; x += 6) seg(x, lerp(108, 99, (x - 13) / 130) + 1, x - 1, lerp(108, 99, (x - 13) / 130) + 5, 1, 1);
  });
  const control = bake(() => {
    tube(curve([58, 124], [56, 150], [90, 122], [106, 130]), 2.6, 0.1, 2);
    rrect(104, 113, 40, 25, 8, grad(104, 113, 128, 140, [[0, 1], [0.6, 0.85], [1, 0.45]]), 2.5);
    rrect(108, 137, 32, 4, 2, 0.25, 1.5);
    ell(117, 125, 7.5, 7.5, ball(117, 125, 7.5, 7.5, 0.15, 0.85), 2);
  });
  function warmth(f) {
    for (const [x, d] of [[50, 0], [77, 8], [104, 4]]) {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const y = 45 - i * 2.2;
        pts.push([x + Math.sin(i * 0.65 - (f + d) * TAU / 16) * 4.5, y + Math.sin((f + d) * TAU / 24) * 2]);
      }
      tube(pts, 1.8, 1, 1.6);
    }
    for (let i = 0; i < 6; i++) {
      const u = mod(f / 48 * 2 + i / 6, 1), x = [30, 64, 91, 120, 136, 37][i], y = (i % 2 ? 48 : 60) - u * 36;
      spark(x + Math.sin(u * 7 + i) * 3, y, Math.round(5 * Math.sin(Math.PI * u)));
    }
  }
  function scene(f, t) {
    paste(body);
    // ぽかぽかした光の波
    const pos = f / 24;
    for (let k = 0; k < cells.length; k++) {
      const [u, v] = cu[k], d = mod(u * 0.7 + (1 - v) * 0.5 - pos, 1);
      if (d < 0.09 && g[cells[k]] === 1) {
        const x = cells[k] % S, y = (cells[k] / S) | 0;
        if ((x + y * 2) % 4 === 0) g[cells[k]] = 2;
      }
    }
    paste(control);
    const a = -2.2 + Math.sin(t) * 1.2;
    seg(117, 125, 117 + Math.cos(a) * 6, 125 + Math.sin(a) * 6, 1, 2);
    const on = mod(f, 24) < 16;
    ell(134, 121, 3.5, 3.5, on ? 1 : 0.15, 2);
    for (let i = 0; i < 3; i++) rrect(129 + i * 4, 129, 2, 5, 0, i <= mod(Math.floor(f / 8), 3) ? 0 : 0.75, 0);
    warmth(f);
    twinkle(f, 20, 16, 64, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_electric_blanket_mono;
},
function(){
const app_robot_mop_mono = (() => {
  // 白いお掃除ロボット　1bit 12fps 48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff181010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(S * S); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(S * S), discs = {};
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (v, m) => ((v % m) + m) % m;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0(黒)〜1(白) を網点にする
  const lv = (l, x, y) => (l * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.4) o.push([x, y]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c ? 2 : 1;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, tone, line = 2) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const ids = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { ids.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (line > 0) {
      const d = disc(line);
      for (const i of ids) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0;
      g[i] = lv(fn ? tone(x, y) : tone, x, y);
      mask[i] = 0;
    }
    return ids;
  }
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    return shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const rows = [];
    for (let y = Math.max(1, Math.floor(b)); y <= Math.min(S - 2, Math.ceil(d)); y++) {
      const v = y + 0.013, xs = (rows[y] = []);
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
      }
    }
    return shape(a, b, c, d, (x, y) => {
      let n = 0;
      for (const e of rows[y]) if (x + 0.01 < e) n++;
      return n % 2 === 1;
    }, tone, line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) return false;
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 折れ線状の太い帯（輪郭付き）
  function tube(p, r, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return shape(a - r, b - r, c + r, d + r, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.3) return true;
      }
      return false;
    }, tone, line);
  }
  function brush(x, y, w, c) {
    if (w <= 1) dot(x, y, c);
    else if (w === 2) { x = Math.round(x); y = Math.round(y); dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
    else for (const o of disc((w - 1) / 2)) dot(x + o[0], y + o[1], c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) brush(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, d, n = 18) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      o.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      brush(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, c);
    }
  }
  // 明るさの分布 stops: [[位置0〜1, 明るさ], ...]
  function stops(s, u) {
    if (u <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) {
      if (u <= s[i][0]) return lerp(s[i - 1][1], s[i][1], (u - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    }
    return s[s.length - 1][1];
  }
  const cyl = (x0, x1, s) => (x, y) => stops(s, (x - x0) / (x1 - x0));
  const grad = (ax, ay, bx, by, s) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => stops(s, ((x - ax) * dx + (y - ay) * dy) / L);
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lerp(lo, hi, clamp((-0.5 * u - 0.6 * v + 0.66 * z) * 1.1));
  };
  // 描いた結果を保存して使い回すレイヤー
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(S * S);
    const r = fn();
    const t = g, idx = [];
    g = prev;
    for (let i = 0; i < t.length; i++) if (t[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, k => t[k]), r };
  }
  function paste(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const x = (L.i[k] % S) + dx, y = ((L.i[k] / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }
  // 斜めの光沢帯。dark=暗い面用、false=白い面用（細い斜線を添える）
  function shine(ids, pos, dark, wide = 7) {
    for (const i of ids) {
      const x = i % S, y = (i / S) | 0, d = x + y - pos;
      if (d < -3 || d > wide + 8) continue;
      if (d >= 0 && d < wide) g[i] = 2;
      else if (dark) { if ((d >= wide + 3 && d < wide + 5) || (d === -1 && (x & 1))) g[i] = 2; }
      else if (d === -2 || d === -1 && (x & 1) || d === wide + 1 || d === wide + 5) g[i] = 1;
    }
  }
  // 四方に尖るきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 2) { if (r >= 1) shape(x - 1, y - 1, x + 1, y + 1, (a, b) => Math.abs(a - x) + Math.abs(b - y) <= 1, 1, 1); return; }
    shape(x - r, y - r, x + r, y + r, (a, b) => (Math.abs(a - x) + 0.7) * (Math.abs(b - y) + 0.7) <= r * 0.75 + 0.5, 1, 1.5);
  }
  function twinkle(f, at, x, y, r, len = 14) {
    const t = mod(f - at, 48);
    if (t < len) spark(x, y, Math.round(r * Math.sin(Math.PI * (t + 0.7) / (len + 0.4))));
  }
  // 丸い湯気・泡の粒
  function puff(x, y, r, line = 1.5) {
    if (r < 0.8) return;
    ell(x, y, r, r, (a, b) => ((a - x) * 0.6 + (b - y) * 0.8 > r * 0.45 ? 0.55 : 1), line);
  }
  function bubble(x, y, r) {
    if (r < 2) { puff(x, y, r, 1); return; }
    ell(x, y, r, r, (a, b) => {
      const d = Math.hypot(a - x, b - y) / r;
      return d > 0.62 && (a - x) + (b - y) > 0 ? 0.5 : 1;
    }, 1.5);
    if (r >= 4) { arc(x, y, r - 2, r - 2, 3.5, 4.5, 0); dot(x + r * 0.35, y + r * 0.35, 1); }
  }

  const CX = 90;
  const robot = bake(() => {
    // 下のモップ布
    shape(40, 82, 142, 112, (x, y) => {
      const u = (x - CX) / 47;
      if (Math.abs(u) > 1) return false;
      const low = 87 + 23 * Math.sqrt(1 - u * u) + Math.abs(Math.sin(x * 0.45)) * 3;
      return y >= 84 && y <= low;
    }, (x, y) => (hash(x, y >> 1) > 0.72 ? 0.05 : cyl(43, 137, [[0, 0.65], [0.3, 0.85], [1, 0.25]])(x, y)), 2);
    shape(38, 66, 143, 114, (x, y) => {
      const u = (x - CX) / 50.5;
      if (Math.abs(u) > 1) return false;
      return y >= 70 && y <= 78 + 25 * Math.sqrt(1 - u * u);
    }, (x, y) => {
      const u = (x - CX) / 50.5, seam = 70 + 24 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > seam && y < seam + 2) return 0;
      const l = cyl(40, 140, [[0, 0.62], [0.18, 1], [0.6, 0.86], [1, 0.25]])(x, y);
      return y > seam + 2 ? l * 0.6 : l;
    }, 2.5);
    ell(CX, 70, 50.5, 25.5, (x, y) => {
      const u = (x - CX) / 50, v = (y - 70) / 25, r = u * u + v * v;
      return r > 0.82 ? clamp(0.75 - 0.4 * (u + v)) : clamp(1.05 - 0.28 * clamp(u * 0.9 + v * 0.7));
    }, 2.5);
    arc(CX, 70, 44, 21.5, 0, TAU, 0, 1);
    // 正面のセンサー
    rrect(73, 96, 34, 9, 4, 0.05, 1.5);
    for (const x of [81, 99]) { ell(x, 100, 2.5, 2.5, 0.9, 0); dot(x, 100, 0); }
    rrect(86, 98, 8, 2, 0, 0.5, 0);
    // 中央の塔
    rrect(72, 48, 37, 13, 5, cyl(72, 108, [[0, 0.6], [0.25, 1], [1, 0.2]]), 2);
    ell(CX, 49, 18.5, 9, ball(CX, 49, 18.5, 9, 0.55, 1.15), 2);
    for (const x of [79, 90, 101]) rrect(x - 1, 59, 4, 3, 0, 0, 0);
  });
  // 拭いたあとの床。ひと続きのつややかな帯に光が流れる
  let floor;
  const wet = bake(() => {
    const upper = curve([58, 88], [36, 92], [16, 100], [11, 119]);
    const lower = curve([88, 108], [76, 128], [58, 141], [27, 141]);
    floor = poly(upper.concat([[17, 123], [12, 129], [21, 132], [19, 138]], lower.reverse()), (x, y) => {
      return y > 132 - (x - 30) * 0.15 ? 0.6 : 0.86;
    }, 1.6);
    for (const p of [
      curve([60, 100], [42, 104], [26, 110], [22, 121]),
      curve([72, 110], [58, 124], [44, 132], [29, 133])
    ]) for (let i = 0; i < p.length - 1; i++) if (i % 5 < 3) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 0, 1);
  });
  function trail(f) {
    paste(wet);
    for (const i of floor) {
      const x = i % S, y = (i / S) | 0, d = mod(x - y * 0.7 + f, 24);
      if (d < 4) g[i] = 2;
      else if (d < 5 && (y & 1)) g[i] = 1;
    }
    twinkle(f, 0, 28, 92, 9);
    twinkle(f, 12, 45, 122, 9);
    twinkle(f, 24, 16, 138, 7);
    twinkle(f, 34, 66, 136, 7);
    twinkle(f, 42, 136, 122, 7);
  }
  function scene(f, t) {
    trail(f);
    const dx = Math.round(Math.sin(t * 2) * 2.5), dy = Math.round(Math.abs(Math.sin(t * 4)) * -1.4);
    paste(robot, dx, dy);
    const glow = 0.5 - 0.5 * Math.cos(t * 4), x = CX + dx, y = 78 + dy;
    ell(x, y, 15, 7, (a, b) => {
      const d = Math.hypot((a - x) / 15, (b - y) / 7);
      return clamp(1.05 - d * (1.05 - glow * 0.7));
    }, 2.2);
    seg(x - 8, y - 3, x - 3, y - 4, 1, 2);
    if (glow > 0.55) {
      const k = (glow - 0.55) * 9;
      for (let n = 0; n < 28; n++) {
        const a = n / 28 * TAU;
        if (n % 2 === 0) brush(x + Math.cos(a) * (18 + k), y + Math.sin(a) * (9.5 + k * 0.5), 2, 0);
      }
    }
    ell(CX + dx, 49 + dy, 7, 3.5, glow > 0.5 ? 1 : 0.3, 1.5);
    twinkle(f, 8, 126 + dx, 52, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_robot_mop_mono;
}
]);
