window.pixelBatch("9941-mono",[
function(){
const deco_bunting_pastel_mono = (() => {
  // パステル三角旗　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  const flat = d => (x, y) => dz(x, y, d);
  // 左上から光が当たる球面の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.6 * v + 0.66 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return dz(x, y, hi - (hi - lo) * l);
    };
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const P = 48;
  const sy = x => { const t = clamp((x - 19) / 118); return 38 + 80 * t * (1 - t); };

  function inStar(u, v, R) {
    const s = TAU / 5, a = ((Math.atan2(u, -v) % s) + s) % s;
    const t = Math.abs(a - s / 2) / (s / 2);
    return Math.hypot(u, v) <= R * (0.44 + 0.56 * t * t);
  }
  // 水玉・斜めしま・星・チェックの四枚
  const CLOTH = [
    (u, v) => {
      const row = Math.floor((v + 2) / 8), du = ((u + (row & 1) * 5 + 200) % 10) - 5, dv = ((v + 2) % 8) - 4;
      return du * du + dv * dv <= 5.5 ? K : W;
    },
    (u, v) => (Math.floor(u + v + 300) % 9 < 4 ? K : W),
    (u, v, x, y) => (inStar(u, v - 27, 12) ? (inStar(u, v - 27, 5) ? W : K) : dz(x, y, 0.13)),
    (u, v, x, y) => {
      const c = (Math.floor((u + 303) / 6) & 1) + (Math.floor((v + 300) / 6) & 1);
      return c === 2 ? K : c === 1 ? dz(x, y, 0.5) : W;
    }
  ];

  function tassel(x, y, sway) {
    const end = [x + sway, y + 22];
    poly([[x - 2.5, y + 3], [x + 2.5, y + 3], [end[0] + 6, end[1]], [end[0] - 6, end[1]]], (X, Y) => {
      const u = X - x - sway * (Y - y) / 22;
      return Y > y + 8 && Math.floor(u + 40) % 3 === 0 ? K : W;
    }, 2);
    ell(x, y + 7, 3.6, 2, flat(0.6), 1.5);
    ell(x, y, 5, 5, ball(x, y, 5, 5, 0.05, 0.75), 2.4);
  }

  function scene(f) {
    const ph = f * TAU / P;
    [38, 65, 91, 118].forEach((cx, i) => {
      const sway = 6 * Math.sin(ph - i * 1.25) + 1.4 * Math.sin(2 * ph - i);
      const x0 = cx - 13, x1 = cx + 13, y0 = sy(x0) + 1, y1 = sy(x1) + 1, H = 68;
      const tip = [cx + sway, sy(cx) + H - Math.abs(sway) * 0.4];
      const top = [];
      for (let k = 0; k <= 6; k++) { const x = x0 + (x1 - x0) * k / 6; top.push([x, sy(x) + 1]); }
      const right = bez([x1, y1], [x1 - 2 + sway * 0.6, y1 + 20], [tip[0] + 6 - sway * 0.2, tip[1] - 19], tip, 14);
      const left = bez(tip, [tip[0] - 6 - sway * 0.2, tip[1] - 19], [x0 + 2 + sway * 0.6, y0 + 20], [x0, y0], 14);
      poly(top.concat(right.slice(1), left.slice(1, -1)), (x, y) => {
        const vp = y - sy(x), v = vp / H;
        if (vp < 8) {
          if (vp > 6.4) return K;
          return vp > 3 && vp <= 4.4 && (x % 5) < 3 ? K : W;
        }
        const u = x - cx - sway * v * v;
        let c = CLOTH[i](u, vp, x, y);
        const wave = Math.sin(v * 8 - ph * 2 + u * 0.16 + i * 1.7);
        if (c === W && wave > 0.3) c = dz(x, y, (wave - 0.3) * 0.5);
        return c;
      }, 2.4);
    });
    const cord = [];
    for (let x = 19; x < 137; x += 4) cord.push([x, sy(x)]);
    cord.push([137, sy(137)]);
    stroke(cord, 3.6, (x, y) => (Math.floor((x * 2 + y) / 3) % 3 === 0 ? K : W), 1.8);
    tassel(19, 38, 2.5 * Math.sin(ph - 0.4));
    tassel(137, 38, 2.5 * Math.sin(ph - 2.6));
    twinkle(f, P, 4, 34, 24, 7);
    twinkle(f, P, 20, 106, 27, 6);
    twinkle(f, P, 34, 78, 134, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_bunting_pastel_mono;
},
function(){
const deco_glass_bottle_sand_mono = (() => {
  // 彩り砂のガラス瓶　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 点列をなめらかにつなぐ曲線
  function spline(p, closed, n = 6) {
    const m = p.length, r = [];
    const at = i => (closed ? p[(i + m) % m] : p[Math.max(0, Math.min(m - 1, i))]);
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    if (!closed) r.push(p[m - 1]);
    return r;
  }
  const flat = d => (x, y) => dz(x, y, d);
  // 左上から光が当たる球面の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.6 * v + 0.66 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return dz(x, y, hi - (hi - lo) * l);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48;
  const mirror = half => half.concat(half.slice(0, -1).reverse().map(q => [156 - q[0], q[1]]));
  const GLASS = spline(mirror([[63, 30], [63, 45], [52, 50], [40, 60], [35, 74], [35, 100], [35, 122], [40, 135], [52, 140], [78, 140]]), true, 5);
  const INNER = spline(mirror([[68, 34], [68, 48], [56, 54], [46, 63], [41, 76], [41, 100], [41, 120], [45, 131], [54, 135], [78, 135]]), true, 5);

  const w0 = x => 72 + 4.5 * Math.sin(x * 0.11 + 0.4);
  const w1 = x => 86 + 5 * Math.sin(x * 0.09 + 2.4);
  const w2 = x => 101 + 5 * Math.sin(x * 0.1 + 4.1);
  const w3 = x => 116 + 4 * Math.sin(x * 0.12 + 1.2);

  function sand(x, y) {
    const a = w0(x), b = w1(x), c = w2(x), d = w3(x);
    if (y < a - 1.4) return x > 106 ? dz(x, y, 0.22) : W;
    if (y < a + 0.6 || Math.abs(y - b) < 1 || Math.abs(y - c) < 1 || Math.abs(y - d) < 1) return K;
    const h = hash(x, y);
    if (y < b) return h > 0.93 ? K : W;
    if (y < c) return ((x + (y >> 1 & 1) * 2) % 4 === 0 && y % 2 === 0) || h > 0.96 ? K : W;
    if (y < d) return (x + y) % 4 === 0 || (x - y + 200) % 8 === 0 ? K : dz(x, y, 0.3);
    const wave = (y - Math.round(2.4 * Math.sin(x * 0.28)) + 100) % 7;
    return wave < 1.5 ? W : h > 0.97 ? W : dz(x, y, 0.72);
  }

  function starfish(cx, cy, R, rot) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = rot + i * TAU / 10, r = i % 2 ? R * 0.46 : R;
      pts.push([cx + Math.sin(a) * r, cy - Math.cos(a) * r]);
    }
    poly(spline(pts, true, 4), ball(cx - 2, cy - 2, R, R, 0.15, 0.75), 2.4);
    for (let i = 0; i < 5; i++) {
      const a = rot + i * TAU / 5;
      for (const k of [0.25, 0.48, 0.68]) ell(cx + Math.sin(a) * R * k, cy - Math.cos(a) * R * k, 1.1, 1.1, W, 0);
    }
  }

  function shell(cx, cy) {
    const rim = [[cx - 3, cy + 14]];
    for (let i = 0; i <= 6; i++) {
      const a = -1.35 + i * 0.45;
      rim.push([cx + Math.sin(a) * 20, cy + 7 - Math.cos(a) * 21]);
      if (i < 6) rim.push([cx + Math.sin(a + 0.22) * 22.5, cy + 7 - Math.cos(a + 0.22) * 23.5]);
    }
    rim.push([cx + 3, cy + 14]);
    poly([[cx - 10, cy + 12], [cx + 10, cy + 12], [cx + 7, cy + 19], [cx - 7, cy + 19]], flat(0.3), 2.2);
    poly(rim, (x, y) => {
      const a = Math.atan2(x - cx, cy + 14 - y), t = ((a + 10) % 0.45) / 0.45;
      const r = Math.hypot(x - cx, y - cy - 14);
      if (t < 0.17) return K;
      if (t > 0.72) return dz(x, y, 0.35);
      return r > 22 && r < 24 ? dz(x, y, 0.5) : W;
    }, 2.4);
  }

  const base = bake(() => {
    poly(GLASS, W, 3.2);
    poly(INNER, sand, 1);
    for (let y = 62; y <= 126; y++) {
      const x = y < 72 ? 45 + Math.round((72 - y) * 0.6) : 45;
      for (let i = 0; i < 5; i++) if (y < 106 || y > 110) dot(x + i, y, i === 4 ? dz(x + i, y, 0.4) : W);
      if (y > 74 && y < 120) dot(x + 8, y, W);
      if (y > 70 && y < 124) dot(111, y, (y % 9 < 7) ? W : K);
    }
    // 口の縁
    poly([[59, 28], [62, 26], [94, 26], [97, 28], [97, 34], [94, 36], [62, 36], [59, 34]], (x, y) => (y < 30 ? W : y > 33 ? dz(x, y, 0.45) : x % 7 < 5 ? W : dz(x, y, 0.3)), 2.2);
    // コルク
    poly([[63, 11], [66, 9], [90, 9], [93, 11], [90, 25], [66, 25]], (x, y) => {
      if (y < 15) return hash(x, y) > 0.9 ? K : W;
      const d = 0.28 + clamp((x - 70) / 26) * 0.45;
      return hash(x >> 1, y >> 1) > 0.86 ? K : dz(x, y, d);
    }, 2.4);
    path([[64, 15], [92, 15]], K);
    // 麻ひもと蝶結び
    poly([[62, 39], [94, 39], [94, 46], [62, 46]], (x, y) => ((x + y) % 5 < 2 || y === 42 ? K : W), 1.8);
    stroke(bez([66, 43], [52, 30], [44, 44], [64, 45]), 3.6, (x, y) => dz(x, y, 0.25), 1.6);
    stroke(bez([66, 43], [54, 54], [50, 40], [64, 42]), 3.6, (x, y) => dz(x, y, 0.25), 1.6);
    stroke(bez([66, 44], [62, 52], [52, 56], [54, 66]), 3, (x, y) => dz(x, y, 0.25), 1.6);
    stroke(bez([68, 45], [72, 54], [64, 60], [68, 68]), 3, (x, y) => dz(x, y, 0.25), 1.6);
    ell(66, 43, 4, 4, flat(0.4), 1.8);
  });

  const glassMask = bake(() => poly(GLASS, W, 0));
  const front = bake(() => {
    starfish(38, 125, 18, -0.25);
    shell(115, 114);
  });

  function scene(f) {
    blit(base);
    const pos = -30 + f * 6;
    if (f < 34) {
      for (let y = 38; y < 139; y++) {
        for (let x = 36; x < 121; x++) {
          if (!glassMask[y * S + x]) continue;
          const d = x + (y - 40) * 0.55 - pos;
          if (d >= 0 && d < 7) dot(x, y, W);
          else if (d >= 10 && d < 13) dot(x, y, W);
          else if ((d >= -1.4 && d < 0) || (d >= 7 && d < 8.4)) dot(x, y, dz(x, y, 0.5));
        }
      }
    }
    blit(front);
    twinkle(f, P, 2, 54, 64, 7);
    twinkle(f, P, 14, 124, 100, 8);
    twinkle(f, P, 26, 100, 56, 6);
    twinkle(f, P, 36, 88, 108, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_glass_bottle_sand_mono;
},
function(){
const deco_table_candle_red_mono = (() => {
  // 赤いピラーキャンドル　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  const flat = d => (x, y) => dz(x, y, d);
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48;

  // 赤い蝋：濃い網点に左の縦ハイライト
  function wax(x, y) {
    const u = (x - 78) / 23;
    if (u > -0.66 && u < -0.46) return W;
    if (u >= -0.46 && u < -0.34) return dz(x, y, 0.45);
    if (u > 0.82 && u < 0.92) return dz(x, y, 0.45);
    return dz(x, y, 0.66 + u * 0.24 + clamp((y - 100) / 40) * 0.2);
  }

  function drip(x, y, len, w) {
    const melt = (X, Y) => (X < x - 1 ? W : X < x + 1 ? dz(X, Y, 0.3) : dz(X, Y, 0.55));
    stroke([[x, y], [x, y + len]], w, melt, 2);
    ell(x, y + len, w * 0.68, w * 0.72, melt, 2);
    fill(x - w, y - 4, x + w, y + len - 2, (X) => Math.abs(X - x) <= w / 2 - 0.6, melt, 0);
  }

  const base = bake(() => {
    // 白い小皿
    ell(78, 127, 58, 15, (x, y) => dz(x, y, 0.3 + clamp((x - 50) / 90) * 0.4), 2.6);
    ell(78, 121, 60, 16, (x, y) => dz(x, y, clamp((x - 96) / 60) * 0.45), 2.4);
    ell(78, 121, 49, 11.5, K, 0);
    ell(78, 122, 48, 11, (x, y) => dz(x, y, clamp((x - 66) / 60) * 0.35 + (y < 116 ? 0.28 : 0)), 0);
    ell(82, 122, 30, 8, flat(0.55), 0);
    // 胴
    poly([[55, 63], [101, 63], [101, 116], [96, 121], [88, 124], [78, 125], [68, 124], [60, 121], [55, 116]], wax, 2.6);
    // 上面
    ell(78, 63, 23, 7.5, (x, y) => dz(x, y, 0.22 + (x - 78) / 120), 2.4);
    ell(79, 64, 16, 4.6, flat(0.55), 0);
    ell(78, 63.6, 14, 3.4, (x, y) => (y < 63 ? dz(x, y, 0.75) : dz(x, y, 0.35)), 0);
    drip(62, 69, 22, 7);
    drip(91, 70, 13, 6);
    drip(74, 71, 6, 5);
    path([[58, 60], [63, 57], [71, 56]], W);
    path([[86, 69], [94, 67]], W);
  });

  function flame(f) {
    const ph = f * TAU / P;
    const sway = 2.6 * Math.sin(ph * 2) + 1.4 * Math.sin(ph * 5 + 1);
    const h = 35 + 2.5 * Math.sin(ph * 4) + 1.5 * Math.sin(ph * 6 + 2);
    const bx = 78, by = 55, tip = [bx + sway, by - h];
    const shape = (k, lift) => {
      const t = [bx + sway * k, by - lift - h * k];
      const w = 17 * k;
      return bez([bx, by - lift], [bx + w, by - lift], [bx + w * 0.9, by - lift - h * k * 0.5], t, 16)
        .concat(bez(t, [bx - w * 0.5 + sway * 0.5, by - lift - h * k * 0.55], [bx - w * 1.1, by - lift], [bx, by - lift], 16));
    };
    poly(shape(1, 0), (x, y) => dz(x, y, clamp((y - tip[1]) / h) * 0.16 + (x > bx + 4 ? 0.22 : 0.08)), 2.6);
    poly(shape(0.66, 2), W, 1);
    ell(bx, by - 6, 3.6, 6, flat(0.5), 0);
    stroke([[bx, 63], [bx + 1, 56], [bx, 51]], 3, K, 0);
    dot(bx, 51, W);
  }

  function glow(f) {
    for (const off of [0, 24]) {
      const t = ((f + off) % P) / P;
      const r = 29 + t * 13;
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16 + off * 0.008;
        const x = Math.round(78 + Math.cos(a) * r * 1.18), y = Math.round(39 + Math.sin(a) * r * 0.82);
        if (y > 52 || y < 7) continue;
        const s = t < 0.35 ? 2 : t < 0.75 ? 1 : 0;
        for (let b = -s - 1; b <= s + 1; b++) {
          for (let a = -s - 1; a <= s + 1; a++) {
            const m = Math.abs(a) + Math.abs(b);
            if (m <= s + 1) dot(x + a, y + b, m <= s ? W : K);
          }
        }
      }
    }
    const k = Math.sin(f * TAU / 24);
    for (const s of [-1, 1]) {
      for (const [a, len] of [[-0.62, 7], [-0.08, 10], [0.46, 7]]) {
        const r0 = 20 + k * 1.5, r1 = r0 + len + k * 2;
        stroke([[78 + s * Math.cos(a) * r0, 40 + Math.sin(a) * r0], [78 + s * Math.cos(a) * r1, 40 + Math.sin(a) * r1]], 1.6, W, 1.4);
      }
    }
  }

  function scene(f) {
    blit(base);
    glow(f);
    flame(f);
    twinkle(f, P, 8, 38, 116, 5);
    twinkle(f, P, 30, 124, 124, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_table_candle_red_mono;
},
function(){
const deco_ceramic_bird_mono = (() => {
  // 白い小鳥の置物　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 点列をなめらかにつなぐ曲線
  function spline(p, closed, n = 6) {
    const m = p.length, r = [];
    const at = i => (closed ? p[(i + m) % m] : p[Math.max(0, Math.min(m - 1, i))]);
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    if (!closed) r.push(p[m - 1]);
    return r;
  }
  const flat = d => (x, y) => dz(x, y, d);
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48;
  const BODY = spline([[56, 27], [73, 33], [82, 47], [84, 62], [96, 71], [113, 67], [132, 49], [143, 45], [144, 54], [134, 73], [127, 93], [116, 110], [98, 122], [74, 126], [52, 122], [36, 109], [29, 92], [30, 76], [33, 65], [30, 50], [35, 37], [44, 30]], true, 5);

  // 白磁：左上が明るく右下へ網点が深くなる
  function porcelain(x, y) {
    const head = Math.hypot(x - 49, y - 45) / 33;
    const body = Math.hypot((x - 64) / 56, (y - 80) / 38);
    const lit = Math.min(head, body);
    let d = clamp((lit - 0.72) * 1.15) * 0.75;
    if (x - y > 50) d = Math.max(d, 0.14);
    if (x < 40 || y < 36) d *= 0.4;
    if (y > 119) d *= 0.35;
    return dz(x, y, Math.min(0.58, d));
  }

  const base = bake(() => {
    // 木の台座
    ell(76, 136, 47, 9, (x, y) => (x % 9 === 0 || y === 140 ? K : dz(x, y, 0.5 + (x - 76) / 160)), 2.6);
    fill(29, 128, 123, 136, x => x >= 29 && x <= 123, (x, y) => (x % 11 < 1 && y > 132 ? K : dz(x, y, 0.55 + (x - 76) / 150)), 0);
    path([[27, 129], [27, 137]], K);
    path([[125, 129], [125, 137]], K);
    ell(76, 128, 47, 9, (x, y) => {
      const r = Math.hypot(x - 70, (y - 128) * 4.6);
      return r % 11 < 2.2 ? K : dz(x, y, 0.16);
    }, 2.2);
    ell(80, 126, 32, 4.5, flat(0.62), 0);
    poly(BODY, porcelain, 3);
    // くちばし
    poly([[32, 48], [24, 51], [13, 58], [24, 62], [33, 63]], (x, y) => (y > 57 ? dz(x, y, 0.6) : dz(x, y, 0.22)), 2.4);
    path([[15, 58], [24, 57], [33, 57]], K);
    path([[20, 53], [27, 51]], W);
    // 目とほお
    ell(46, 51, 4.8, 5.6, K, 1);
    ell(44.5, 49, 1.8, 2, W, 0);
    dot(48, 54, W);
    for (let i = 0; i < 4; i++) stroke([[45 + i * 5, 63], [42 + i * 5, 68]], 1.6, K, 0);
    // 翼
    const wing = spline([[60, 84], [74, 75], [94, 77], [112, 88], [121, 95], [108, 96], [112, 102], [98, 102], [99, 108], [84, 109], [68, 103]], true, 5);
    poly(wing, (x, y) => dz(x, y, clamp((x - 60 + (y - 76) * 1.5) / 110 - 0.12) * 0.7), 2);
    path(bez([72, 90], [84, 86], [96, 90], [106, 96]), K);
    path(bez([72, 98], [82, 95], [90, 98], [98, 102]), K);
    path(bez([66, 84], [74, 78], [90, 78], [102, 84]), K);
    path(bez([116, 70], [124, 66], [132, 58], [140, 50]), K);
    path(bez([117, 78], [124, 75], [131, 68], [137, 60]), K);
    path(bez([37, 44], [40, 36], [48, 32], [56, 32]), dz(1, 1, 0.5));
  });
  const mask = bake(() => poly(BODY, W, 0));

  function scene(f) {
    blit(base);
    const pos = 10 + f * 6.5;
    if (f < 30) {
      for (let y = 26; y < 127; y++) {
        for (let x = 26; x < 146; x++) {
          const i = y * S + x;
          if (!mask[i]) continue;
          if (Math.hypot(x - 46, y - 52) < 8 || (x < 70 && y > 62 && y < 70)) continue;
          const d = x + y * 0.62 - pos;
          if (d >= 0 && d < 8) g[i] = W;
          else if (d >= -2 && d < 0) g[i] = dz(x, y, 0.5);
          else if (d >= 8 && d < 10) g[i] = dz(x, y, 0.5);
          else if (d >= 13 && d < 15) g[i] = W;
        }
      }
    }
    twinkle(f, P, 6, 68, 38, 8);
    twinkle(f, P, 18, 136, 50, 7);
    twinkle(f, P, 30, 96, 116, 6);
    twinkle(f, P, 40, 128, 26, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_ceramic_bird_mono;
},
function(){
const mat_copper_ore_mono = (() => {
  // 銅鉱石の原石　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48;

  // 灰色の岩肌：面ごとの網点に粒と穴を混ぜる
  function stone(d) {
    return (x, y) => {
      const h = hash(x >> 1, y >> 1);
      if (h > 0.93) return d < 0.5 ? K : W;
      if (h < 0.08) return dz(x, y, Math.min(0.9, d + 0.3));
      return dz(x, y, d);
    };
  }
  // 赤銅の鉱脈：太い斜めの金属光沢
  function copper(x, y) {
    const s = (x + Math.round(y * 0.75) + 300) % 14;
    if (s < 7) return W;
    if (s < 9) return dz(x, y, 0.2);
    if (s < 11) return K;
    return dz(x, y, 0.3);
  }

  const VEINS = [
    [[55, 37], [66, 31], [80, 29], [82, 39], [72, 44], [76, 56], [66, 52], [60, 48], [52, 46]],
    [[28, 74], [40, 66], [48, 70], [55, 81], [43, 81], [46, 93], [34, 88], [36, 80]],
    [[73, 76], [86, 74], [96, 68], [101, 80], [90, 86], [97, 101], [84, 97], [80, 87], [70, 86]],
    [[110, 63], [124, 68], [130, 74], [137, 87], [123, 82], [119, 93], [115, 81], [105, 76]],
    [[68, 114], [84, 118], [98, 108], [112, 113], [106, 122], [92, 122], [80, 129], [74, 122]]
  ];

  function pebble(cx, cy, rx, ry) {
    poly([[cx - rx, cy + 2], [cx - rx * 0.5, cy - ry], [cx + rx * 0.4, cy - ry * 0.9], [cx + rx, cy], [cx + rx * 0.6, cy + ry], [cx - rx * 0.6, cy + ry * 0.9]], stone(0.52), 2.4);
    poly([[cx - rx + 2, cy + 1], [cx - rx * 0.45, cy - ry + 2], [cx + rx * 0.4, cy - ry + 2], [cx, cy]], stone(0.18), 0);
  }

  const base = bake(() => {
    const rock = [[18, 82], [30, 56], [46, 48], [59, 27], [88, 20], [112, 32], [119, 48], [136, 63], [144, 96], [134, 117], [108, 130], [68, 135], [36, 127], [18, 106]];
    poly(rock, stone(0.5), 3);
    poly([[30, 56], [46, 48], [59, 27], [88, 20], [112, 32], [119, 48], [94, 61], [64, 63]], stone(0.3), 0);
    poly([[18, 82], [30, 56], [64, 63], [52, 97], [18, 106]], stone(0.54), 0);
    poly([[64, 63], [94, 61], [108, 95], [86, 113], [52, 97]], stone(0.43), 0);
    poly([[94, 61], [119, 48], [136, 63], [144, 96], [108, 95]], stone(0.69), 0);
    poly([[18, 106], [52, 97], [86, 113], [68, 135], [36, 127]], stone(0.72), 0);
    poly([[86, 113], [108, 95], [144, 96], [134, 117], [108, 130], [68, 135]], stone(0.83), 0);
    const edges = [
      [[30, 56], [64, 63], [94, 61], [119, 48]],
      [[64, 63], [52, 97], [18, 106]],
      [[94, 61], [108, 95], [86, 113], [52, 97]],
      [[108, 95], [144, 96]],
      [[86, 113], [68, 135]]
    ];
    for (const e of edges) {
      stroke(e, 2.2, K, 0);
      path(e.map(q => [q[0] + 1, q[1] + 2]), W);
    }
    path([[33, 55], [47, 49], [60, 29], [86, 23]], W);
    path([[45, 49], [50, 54], [47, 58]], K);
    path([[120, 100], [114, 108], [118, 113], [112, 122]], K);
    path([[38, 104], [44, 110], [41, 118]], K);
    for (const v of VEINS) {
      poly(v, copper, 3.2);
      path([v[0], v[1], v[2]], W);
    }
    pebble(22, 132, 11, 9);
    pebble(134, 130, 12, 10);
    pebble(117, 139, 6, 4);
  });
  const veinMask = VEINS.map(v => bake(() => poly(v, W, 0)));

  function scene(f) {
    blit(base);
    const spots = [[68, 38], [37, 75], [88, 80], [124, 76], [94, 115]];
    for (let i = 0; i < 5; i++) {
      const t = (f - i * 9 + P) % P;
      if (t < 7) {
        const m = veinMask[i];
        for (let j = 0; j < N; j++) if (m[j]) g[j] = t < 3 ? W : dz(j % S, (j / S) | 0, 0.15);
      }
      twinkle(f, P, i * 9, spots[i][0], spots[i][1], 10);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_copper_ore_mono;
},
function(){
const mat_crystal_shard_pink_mono = (() => {
  // 桃色の水晶片　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48;

  // 六角柱の水晶。根元(bx,by)から角度 ang に長さ len。d は各面の網点の濃さの基準
  function crystal(bx, by, ang, len, w, d, glintH) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const pt = (a, h) => [bx + a * c + h * s, by + a * s - h * c];
    const hw = w / 2, e1 = -w * 0.24, e2 = w * 0.27, sh = len - w * 0.72;
    const apex = pt(0, len), l0 = pt(-hw, 0), l1 = pt(-hw, sh), m1 = pt(e1, sh - 5), m2 = pt(e2, sh - 5), r1 = pt(hw, sh), r0 = pt(hw, 0), b1 = pt(e1, -4), b2 = pt(e2, -4);
    poly([apex, r1, r0, b2, b1, l0, l1], W, 2.8);
    const face = (pts, k) => poly(pts, (x, y) => {
      const h = (x - bx) * s - (y - by) * c;
      if (glintH !== undefined && h > glintH && h < glintH + 7) return W;
      if (glintH !== undefined && h > glintH + 10 && h < glintH + 12.5) return W;
      return dz(x, y, clamp(d + k - clamp(h / len - 0.55) * 0.25));
    }, 0);
    face([l0, l1, m1, b1], -0.19);
    face([b1, m1, m2, b2], 0.04);
    face([b2, m2, r1, r0], 0.34);
    face([apex, l1, m1], -0.3);
    face([apex, m1, m2], -0.13);
    face([apex, m2, r1], 0.2);
    for (const ln of [[b1, m1], [b2, m2], [l1, m1], [m1, m2], [m2, r1], [m1, apex], [m2, apex]]) path(ln, K);
    path([pt(e1 + 1.6, 2), pt(e1 + 1.6, sh - 8)], W);
    path([pt(e1 + 1, sh - 2), pt(-1, len - 5)], W);
    path([pt(-hw + 3, 10), pt(-hw + 3, sh * 0.6)], W);
    path([pt(e1 + 5, sh * 0.25), pt(e2 - 3, sh * 0.5)], W);
    path([pt(e1 + 5, sh * 0.25 - 4), pt(e2 - 5, sh * 0.5 - 7)], W);
    path([pt(e2 + 2, sh * 0.62), pt(hw - 2, sh * 0.76)], W);
  }

  const rocks = bake(() => {
    const rock = (pts, d) => poly(pts, (x, y) => {
      const h = hash(x >> 1, y >> 1);
      return h > 0.92 ? W : h < 0.1 ? K : dz(x, y, d);
    }, 2.6);
    rock([[24, 128], [32, 113], [52, 108], [70, 122], [62, 138], [36, 139]], 0.55);
    rock([[84, 120], [106, 107], [126, 112], [136, 128], [118, 140], [92, 138]], 0.68);
    rock([[54, 124], [68, 113], [92, 116], [102, 130], [92, 142], [62, 142]], 0.44);
    path([[32, 115], [52, 110], [68, 122]], W);
    path([[57, 124], [68, 116], [91, 118]], W);
    path([[106, 110], [125, 114], [134, 127]], W);
  });

  function gem(x, y, r) {
    poly([[x, y - r * 1.5], [x + r, y], [x, y + r * 1.5], [x - r, y]], (X, Y) => (X < x ? W : dz(X, Y, 0.45)), 1.6);
  }

  function scene(f) {
    const ph = f * TAU / P;
    const beat = Math.sin(ph * 2);
    const h = f * 5 - 12;
    crystal(45, 118, -0.54, 68, 27, 0.3 + beat * 0.07, h - 40);
    crystal(110, 118, 0.6, 61, 25, 0.34 + beat * 0.07, h - 70);
    crystal(77, 125, 0.01, 115, 44, 0.27 - beat * 0.1, h);
    crystal(57, 128, -0.25, 38, 18, 0.26 + beat * 0.06);
    crystal(100, 128, 0.22, 32, 16, 0.36 - beat * 0.06);
    blit(rocks);
    gem(31, 38 + Math.round(2 * Math.sin(ph)), 4 + beat);
    gem(122, 43 + Math.round(2 * Math.sin(ph + 2)), 3.4 - beat);
    gem(45, 20 + Math.round(2 * Math.sin(ph + 4)), 2.6 + beat * 0.6);
    twinkle(f, P, 2, 68, 44, 9);
    twinkle(f, P, 14, 108, 24, 7);
    twinkle(f, P, 25, 24, 70, 6);
    twinkle(f, P, 36, 124, 84, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_crystal_shard_pink_mono;
},
function(){
const mat_wood_bark_piece_mono = (() => {
  // 丸い木の切り株板　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  const flat = d => (x, y) => dz(x, y, d);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48;
  const CX = 76, CY = 70, RX = 61, RY = 37, H = 33;

  // 年輪：中心を少しずらし、ゆらぎを付けた同心線
  function rings(x, y) {
    const u = x - 70, v = (y - 67) * 1.62, a = Math.atan2(v, u);
    const r = Math.hypot(u, v) + Math.sin(a * 3 + 1) * 1.6 + Math.sin(a * 7) * 0.7;
    const m = (r + 2) % 9;
    if (r < 3.5) return K;
    if (m < 1.5) return K;
    if (m < 2.8) return dz(x, y, 0.5);
    return dz(x, y, 0.1 + clamp((x - 70 + y - 67) / 90) * 0.22);
  }

  function bark(x, y) {
    const u = Math.asin(Math.max(-1, Math.min(1, (x - CX) / (RX + 1))));
    const s = u * 62 + Math.sin(y * 0.23 + u * 9) * 2.2;
    const m = ((s % 10) + 10) % 10;
    const dark = 0.5 + clamp((x - 50) / 90) * 0.3;
    if (m < 1.8) return K;
    if (m < 3.4) return dz(x, y, 0.18 + clamp((x - 80) / 60) * 0.45);
    if (hash(x >> 2, y >> 1) > 0.86) return K;
    return dz(x, y, dark);
  }

  function leaf(x, y, rx, ry, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const pt = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    const shape = bez(pt(-rx, 0), pt(-rx * 0.4, -ry * 1.5), pt(rx * 0.4, -ry * 1.2), pt(rx, 0), 12)
      .concat(bez(pt(rx, 0), pt(rx * 0.4, ry * 1.2), pt(-rx * 0.4, ry * 1.5), pt(-rx, 0), 12));
    poly(shape, (X, Y) => {
      const v = -(X - x) * s + (Y - y) * c;
      return v < 0 ? dz(X, Y, 0.18) : dz(X, Y, 0.56);
    }, 2.4);
    path([pt(-rx, 0), pt(rx * 0.7, 0)], K);
    for (const k of [-0.35, 0.15]) {
      path([pt(rx * k, 0), pt(rx * (k + 0.3), -ry * 0.6)], K);
      path([pt(rx * k, 0), pt(rx * (k + 0.3), ry * 0.6)], W);
    }
  }

  function moss(list) {
    for (const [x, y, r] of list) ell(x, y, r, r * 0.85, (X, Y) => (hash(X, Y) > 0.88 ? W : dz(X, Y, 0.45 + (Y - y) / r * 0.25)), 2);
    for (const [x, y, r] of list) {
      ell(x - r * 0.25, y - r * 0.35, r * 0.4, r * 0.3, flat(0.12), 0);
    }
  }

  const base = bake(() => {
    const side = [[CX - RX, CY]];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI - i * Math.PI / 24;
      const bump = i % 3 === 1 ? 1.8 : 0;
      side.push([CX + Math.cos(a) * (RX + bump * 0.4), CY + H + Math.sin(a) * (RY + bump)]);
    }
    side.push([CX + RX, CY]);
    poly(side, bark, 3);
    // 樹皮の縁
    ell(CX, CY, RX, RY, (x, y) => {
      const h = hash(x >> 1, y >> 1);
      return h > 0.9 ? W : dz(x, y, 0.72 + (h < 0.2 ? 0.2 : 0));
    }, 2.6);
    ell(CX, CY - 0.5, RX - 7, RY - 6, rings, 1.6);
    path(bez([CX - RX + 12, CY + 3], [CX - 44, CY + 24], [CX - 16, CY + 29], [CX + 4, CY + 29]), W);
    poly([[71, 66], [88, 76], [102, 80], [128, 88], [126, 92], [104, 83], [90, 81]], K, 0);
    path([[92, 78], [98, 74], [108, 74]], K);
    path([[62, 70], [50, 78], [40, 79]], K);
    moss([[20, 95, 7], [28, 104, 9], [40, 111, 7], [16, 86, 5], [50, 115, 4]]);
  });
  const face = bake(() => ell(CX, CY - 0.5, RX - 7, RY - 6, W, 0));

  const sprout = (sway) => {
    stroke(bez([108, 48], [106, 38], [110, 30], [113 + sway, 26]), 3.4, flat(0.4), 2);
    leaf(101 + sway, 23, 12, 6.2, 0.5 + sway * 0.04);
    leaf(125 + sway, 21, 13, 6.6, -0.42 + sway * 0.04);
  };

  function scene(f) {
    blit(base);
    const pos = 10 + f * 6.4;
    for (let y = CY - RY; y < CY + RY; y++) {
      for (let x = CX - RX; x < CX + RX; x++) {
        const i = y * S + x;
        if (!face[i]) continue;
        const d = x + y * 0.9 - pos;
        if (d >= 0 && d < 11) g[i] = g[i] === K ? dz(x, y, 0.5) : W;
        else if (d >= 15 && d < 19) g[i] = g[i] === K ? dz(x, y, 0.5) : W;
        else if ((d >= -2 && d < 0) || (d >= 11 && d < 13)) g[i] = dz(x, y, 0.55);
      }
    }
    sprout(Math.round(2 * Math.sin(f * TAU / 24)));
    twinkle(f, P, 6, 44, 52, 8);
    twinkle(f, P, 24, 112, 66, 7);
    twinkle(f, P, 38, 60, 96, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_wood_bark_piece_mono;
},
function(){
const mat_feather_white_mono = (() => {
  // 白い鳥の羽根　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const P = 48;
  const AX = 0.637, AY = -0.771, L = 156;
  // 軸に沿った反りと羽弁の幅は先に表にしておく
  const SPINE = Float64Array.from({ length: 2 * L + 1 }, (_, i) => 10 * Math.sin(Math.PI * i / (2 * L)));
  const WIDE = Float64Array.from({ length: 2 * L + 1 }, (_, i) => {
    const t = (i / 2 - 30) / (L - 30);
    return t <= 0 || t >= 1 ? 0 : Math.pow(Math.sin(Math.PI * Math.pow(t, 0.78)), 0.6);
  });

  // 軸座標(u:根元からの距離, v:右下が正) の純白の羽根
  function feather(ang, px, py) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const ax = AX * c - AY * s, ay = AX * s + AY * c;
    const pt = (u, v) => [px + u * ax - v * ay, py + u * ay + v * ax];
    const slot = u => (u <= 0 ? 0 : u >= L ? 2 * L : (u * 2 + 0.5) | 0);
    const spine = u => SPINE[slot(u)];
    // 根元の綿毛
    for (const [u, v, bu, bv] of [[34, -2, 40, -21], [32, -2, 22, -20], [36, 2, 50, 19], [31, 2, 30, 18], [28, -1, 14, -11], [29, 1, 17, 12]]) {
      const a = pt(u, v + spine(u)), d = pt(bu, bv + spine(bu));
      stroke(bez(a, pt((u + bu) / 2 - 2, v + bv * 0.25 + spine(u)), pt((u + bu) / 2 + 2, bv * 0.9 + spine(bu)), d), 2.8, W, 1.5);
    }
    const corners = [pt(30, -20), pt(30, 34), pt(L, -20), pt(L, 34)];
    const xs = corners.map(q => q[0]), ys = corners.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const dx = x - px, dy = y - py, u = dx * ax + dy * ay;
      if (u <= 30 || u >= L) return false;
      const v = -dx * ay + dy * ax - spine(u);
      const side = v < 0 ? -1 : 1, d = v < 0 ? -v : v, w = (side < 0 ? 27 : 21) * WIDE[slot(u)];
      if (d > w) return false;
      const b = u - d * 0.95;
      if (side < 0 && d > w * 0.28 && b > 56 && b < 60.5 - (w - d) * 0.14) return false;
      if (side > 0 && d > w * 0.34 && b > 88 && b < 92.5 - (w - d) * 0.14) return false;
      if (side < 0 && d > w * 0.62 && b > 100 && b < 102.5) return false;
      return true;
    }, (x, y) => {
      const dx = x - px, dy = y - py, u = dx * ax + dy * ay, v = -dx * ay + dy * ax - spine(u);
      const side = v < 0 ? -1 : 1, d = Math.abs(v), w = (side < 0 ? 27 : 21) * WIDE[slot(u)] || 1;
      const b = u - d * 0.95, k = d / w;
      if (((b % 6.5) + 6.5) % 6.5 < 1.05 && d > 4.5) return side > 0 || k > 0.3 ? K : W;
      if (side > 0) return dz(x, y, 0.08 + k * 0.3);
      return dz(x, y, clamp(k - 0.72) * 0.6);
    }, 2.6);
    // 羽軸
    const quill = [];
    for (let u = 0; u <= L - 9; u += 7) quill.push(pt(u, spine(u)));
    stroke(quill.slice(0, 7), 5.4, W, 1.9);
    stroke(quill.slice(6, 15), 3.8, W, 1.6);
    stroke(quill.slice(14), 2, W, 1.1);
    path(quill.slice(0, 5), dz(1, 2, 0.5));
    path([pt(0, 0), pt(-5, 0)], K);
  }

  function fluff(x, y, r, a) {
    const c = Math.cos(a) * r, s = Math.sin(a) * r;
    stroke([[x - c, y - s], [x + c, y + s]], 2.6, W, 1.6);
    stroke([[x, y], [x + s * 0.8, y - c * 0.8]], 2, W, 1.4);
  }

  function scene(f) {
    const ph = f * TAU / P;
    feather(0.05 * Math.sin(ph), 32 + 2 * Math.sin(ph + 1.6), 138 + 2.5 * Math.sin(2 * ph));
    fluff(30 + Math.sin(ph) * 6, 54 + Math.cos(ph) * 5, 5, 0.5 + Math.sin(ph) * 0.5);
    fluff(119 + Math.sin(ph + 2) * 7, 100 + Math.cos(ph + 2) * 6, 6, -0.6 + Math.sin(ph + 1) * 0.5);
    fluff(91 + Math.sin(ph + 4) * 5, 128 + Math.cos(ph + 4) * 4, 4, 1.1 + Math.sin(ph + 3) * 0.4);
    // そよ風の線
    for (const [x, y, off] of [[14, 76, 0], [106, 122, 24]]) {
      const t = (f + off) % P;
      if (t > 30) continue;
      const a = Math.max(0, t - 12), b = Math.min(18, t);
      const wind = [];
      for (let i = a; i <= b; i++) wind.push([x + i * 2, y - Math.sin(i * 0.3) * 4]);
      if (wind.length > 1) stroke(wind, 1.8, K, 0);
    }
    twinkle(f, P, 10, 66, 40, 8);
    twinkle(f, P, 27, 126, 62, 6);
    twinkle(f, P, 40, 52, 104, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_feather_white_mono;
},
function(){
const mat_rope_twine_ball_mono = (() => {
  // 麻ひも玉　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  const flat = d => (x, y) => dz(x, y, d);
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const P = 48, R = 49;
  const unit = v => { const m = Math.hypot(v[0], v[1], v[2]); return [v[0] / m, v[1] / m, v[2] / m]; };
  // 巻き帯：n が帯の軸、off と half が帯の位置と幅
  const BANDS = [
    { n: unit([0.75, 0.62, 0.25]), off: 0.1, half: 0.33 },
    { n: unit([-0.55, 0.8, 0.22]), off: -0.34, half: 0.27 },
    { n: unit([0.12, 0.93, -0.35]), off: 0.55, half: 0.3 }
  ];
  const BASE = unit([0.97, -0.18, 0.15]);

  function ball(cx, cy, turn) {
    const c = Math.cos(turn), s = Math.sin(turn);
    ell(cx, cy, R, R, (x, y) => {
      const u = (x - cx) / R, v = (y - cy) / R;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const p = u * c + v * s, q = v * c - u * s;
      const lit = clamp(-0.45 * u - 0.6 * v + 0.66 * z);
      let n = BASE, edge = false, shade = 0;
      for (const b of BANDS) {
        const k = p * b.n[0] + q * b.n[1] + z * b.n[2] - b.off, a = Math.abs(k);
        if (a < b.half) { n = b.n; edge = a > b.half - 0.035; break; }
        if (a < b.half + 0.08) shade = 0.22;
      }
      if (edge) return K;
      const m = (((p * n[0] + q * n[1] + z * n[2]) * R % 6) + 6) % 6;
      const d = clamp(0.66 - lit * 0.78 + shade);
      if (m < 1.15) return d < 0.04 ? dz(x, y, 0.5) : K;
      if (m < 2.6) return dz(x, y, d * 0.4);
      if (m > 4.9) return dz(x, y, Math.min(0.85, d + 0.28));
      return dz(x, y, d);
    }, 3);
  }

  function twist(x, y) {
    const m = ((x * 2 + y + 400) % 9);
    return m < 2 ? K : m < 4 ? W : dz(x, y, 0.24);
  }

  function scene(f) {
    const ph = f * TAU / P;
    const roll = Math.sin(ph), cx = 69 + roll * 4, cy = 77;
    const sw = Math.sin(ph - 0.9);
    const tail = bez([cx + 14, cy + 44], [cx + 38, cy + 62 - sw * 4], [116, 104 + sw * 6], [129 + sw * 3, 120 - sw * 5]);
    const end = tail[tail.length - 1];
    ball(cx, cy, roll * 0.13);
    stroke(tail, 8.4, twist, 2.4);
    for (const [dx, dy] of [[9, -2], [9, 5], [5, 10], [10, 1]]) {
      stroke([end, [end[0] + dx, end[1] + dy + sw * 2]], 2.4, dz(1, 2, 0.1), 1.3);
    }
    ell(end[0] - 1, end[1], 3.4, 5, flat(0.55), 1.4, -0.6);
    // ほつれ毛
    path(bez([cx - 42, cy - 26], [cx - 50, cy - 34], [cx - 44, cy - 41], [cx - 52, cy - 44 + sw * 3]), K);
    path(bez([cx + 37, cy - 32], [cx + 43, cy - 44], [cx + 52, cy - 38], [cx + 56, cy - 49 - sw * 3]), K);
    // 転がりの線
    if (Math.abs(Math.cos(ph)) > 0.55) {
      const dir = Math.cos(ph) > 0 ? -1 : 1;
      const ex = dir < 0 ? cx - R - 5 : cx + R + 5;
      const len = Math.round(3 * (Math.abs(Math.cos(ph)) - 0.55) / 0.45) + 2;
      stroke([[ex, cy + 14], [ex + dir * len, cy + 14]], 2, K, 0);
      stroke([[ex - dir * 3, cy + 25], [ex - dir * 3 + dir * (len + 2), cy + 25]], 2, K, 0);
    }
    twinkle(f, P, 6, cx - 22, cy - 28, 8);
    twinkle(f, P, 30, 128, 44, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_rope_twine_ball_mono;
},
function(){
const mat_button_assort_mono = (() => {
  // カラフルなボタン　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48, R = 35;

  // 赤=濃い網点 / 青=斜線 / 黄=淡い点 / 緑=格子
  const FACE = [
    (x, y, k) => dz(x, y, clamp(0.68 + k * 0.28)),
    (x, y, k) => {
      const m = (x + y) % 6;
      return m < (k > 0.3 ? 4 : k < -0.3 ? 2 : 3) ? K : W;
    },
    (x, y, k) => dz(x, y, clamp(0.13 + k * 0.22)),
    (x, y, k) => (x % 4 === 0 || y % 4 === 0 ? K : dz(x, y, clamp(k * 0.5)))
  ];
  const AT = [[51, 53], [105, 55], [51, 104], [104, 105]];

  function button(cx, cy, face) {
    const side = (x, y) => ((x - cx) + (y - cy)) / (R * 1.41);
    ell(cx, cy + 2.5, R, R, (x, y) => face(x, y, 0.9), 2.8);
    ell(cx, cy, R, R - 0.5, (x, y) => face(x, y, side(x, y) * 1.1), 1.6);
    ell(cx, cy, R - 8, R - 8, K, 0);
    ell(cx, cy, R - 10, R - 10, (x, y) => face(x, y, -side(x, y) * 0.9), 0);
    const hi = [], lo = [];
    for (let i = 0; i <= 10; i++) {
      const a = 3.45 + i * 0.14;
      hi.push([cx + Math.cos(a) * (R - 4), cy + Math.sin(a) * (R - 4)]);
      lo.push([cx + Math.cos(a - Math.PI) * (R - 11.5), cy + Math.sin(a - Math.PI) * (R - 11.5)]);
    }
    stroke(hi, 3, W, 1);
    stroke(lo, 2, W, 0.9);
    const holes = [[-9, -9], [9, -9], [-9, 9], [9, 9]];
    for (const [dx, dy] of holes) {
      ell(cx + dx, cy + dy, 5.8, 5.8, W, 1.3);
      ell(cx + dx, cy + dy, 4.4, 4.4, K, 0);
    }
    // 穴から穴へ斜めに渡した糸
    for (const s of [-1, 1]) stroke([[cx - 8, cy - 8 * s], [cx + 8, cy + 8 * s]], 2, W, 1.2);
  }

  const layers = AT.map(([x, y], i) => bake(() => button(x, y, FACE[i])));

  function scene(f) {
    const turn = Math.floor(f / 12), t = f % 12;
    const lift = [0, -2, -3, -4, -4, -3, -2, -1, 0, 0, 0, 0][t];
    for (let i = 0; i < 4; i++) blit(layers[i], 0, i === turn ? lift : 0);
    const order = [0, 1, 3, 2];
    const k = order.indexOf(turn);
    const a = order[k], b = order[(k + 2) % 4];
    twinkle(f, P, turn * 12, AT[a][0] - 17, AT[a][1] - 19 + lift, 10);
    twinkle(f, P, turn * 12 + 5, AT[b][0] + 20, AT[b][1] + 16, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_button_assort_mono;
}
]);
