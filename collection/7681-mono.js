window.pixelBatch("7681-mono",[
function(){
const burn_gel_dressing_mono = (() => {
  // 潤いジェルを湛えた医療用救急シート　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  function art(t) {
    const lift = x => Math.round(Math.sin(x / 19 - t * TAU / 24) * 3.5);
    // 波打つ角丸シート（x0..x1、上下の辺）
    const sheet = (x0, x1, y0, y1, r, tone, dy, slant = 0) => {
      for (let x = x0; x <= x1; x++) {
        const e = Math.min(x - x0, x1 - x);
        const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e) * (r - e))) : 0;
        const d = lift(x) + dy - Math.round((x - 78) * slant);
        for (let y = y0 + cut; y <= y1 - cut; y++) px(x, y + d, tone);
      }
    };
    part(() => sheet(14, 141, 42, 124, 13, D(0.55), 7, 0.07));
    part(() => sheet(14, 141, 40, 120, 13, (x, y) => {
      if (mod(x, 4) === 0 && mod(y, 4) < 2) return K;
      if (mod(y, 4) === 0 && mod(x, 4) === 2) return K;
      return x + y > 210 ? D(0.25)(x, y) : W;
    }, 0, 0.07));
    const band = mod(t * 4, 192) - 36;
    part(() => sheet(31, 124, 53, 107, 15, (x, y) => {
      const s = x - 31 + (y - 53) * 0.8 - band;
      if (s >= 0 && s < 10) return W;
      if (s >= 14 && s < 18) return W;
      const u = (x - 31) / 93, v = (y - 53) / 54;
      return dith(x, y) < 0.08 + 0.55 * clamp(u * 0.55 + v * 0.65 - 0.2) ? K : W;
    }, -1, 0.07), 2);
    // ジェルの縁の光
    const edgeAt = (x, y) => y + lift(x) - Math.round((x - 78) * 0.07) - 1;
    for (let x = 41; x < 100; x++) {
      px(x, edgeAt(x, 57), W); px(x, edgeAt(x, 58), W);
      if (x < 66) px(x, edgeAt(x, 61), W);
    }
    for (let x = 44; x < 118; x++) { px(x, edgeAt(x, 102), D(0.6)); px(x, edgeAt(x, 103), D(0.75)); }
    [[48, 90, 5], [104, 68, 6], [78, 94, 3], [66, 72, 3], [112, 90, 4], [89, 81, 2]].forEach(([x, y, r], k) => {
      const yy = edgeAt(x, y) + Math.round(wave(t, 24, k * 1.7) * 2);
      ell(x, yy, r, r, K);
      ell(x, yy, r - 1, r - 1, ball(x + 2, yy + 2, r + 2, r + 2, 0, 0.5));
      rect(x - r * 0.5, yy - r * 0.5, r > 3 ? 2 : 1, r > 3 ? 2 : 1, W);
    });
    // めくれた角
    const cy = x => lift(x) - Math.round((x - 78) * 0.07);
    part(() => poly([[116, 40 + cy(116)], [141, 60 + cy(141)], [120, 63 + cy(120)]], grad(118, 62, 134, 46, 0, 0.55)));
    // 医療用の十字
    const py = cy(27);
    part(() => { rect(24, 101 + py, 7, 17, K); rect(19, 106 + py, 17, 7, K); }, 2, W);
    // 冷気の粒
    [[30, 34, 0], [66, 28, 17], [101, 24, 33], [134, 93, 9], [14, 76, 25], [52, 140, 40], [110, 137, 21]].forEach(([x, y, ph]) => {
      const p = mod(t + ph, 48);
      const yy = y - Math.round(p / 4);
      const r = Math.round(Math.min(6, p / 2.5, (48 - p) / 2.5));
      if (r < 2) return;
      part(() => {
        line(x - r, yy, x + r, yy, W); line(x, yy - r, x, yy + r, W);
        const q = Math.round(r * 0.6);
        line(x - q, yy - q, x + q, yy + q, W); line(x - q, yy + q, x + q, yy - q, W);
        ell(x, yy, 1.5, 1.5, W);
      }, 1);
    });
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return burn_gel_dressing_mono;
},
function(){
const toy_wooden_toolbox_mono = (() => {
  // 木のノコギリと釘が入った大工ごっこ箱　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const wood = (base, gap) => (x, y) => {
    const g = mod(y + Math.round(Math.sin(x / 11) * 2 + Math.sin(x / 4.3)), gap);
    if (g === 0) return mod(x, 37) < 29 ? K : W;
    return dith(x, y) < base ? K : W;
  };
  const back = bake(() => {
    part(() => poly([[22, 76], [134, 76], [126, 98], [30, 98]], D(0.75)));
  });
  const box = bake(() => {
    // 両端の板と持ち手
    for (const [x, side] of [[14, 0], [127, 1]]) {
      part(() => {
        poly([[x, 92], [x + 2, 62], [x + 6, 56], [x + 11, 56], [x + 15, 62], [x + 17, 92]], wood(side ? 0.3 : 0.08, 8));
      });
      part(() => ell(x + 8.5, 66, 4.5, 4.5, D(0.6)), 1);
      ell(x + 8.5, 66, 2, 2, K);
    }
    part(() => rect(29, 62, 100, 9, cylv(62, 71, 0, 0.85)));
    line(33, 64, 124, 64, W, 2);
    // 箱の前板と側面
    part(() => poly([[134, 92], [145, 83], [145, 128], [134, 141]], hatch(3, 1, 1, 1)));
    on(() => poly([[134, 120], [145, 108], [145, 128], [134, 141]], D(0.65)));
    part(() => rect(14, 92, 121, 50, wood(0.07, 11)));
    on(() => {
      rect(14, 92, 121, 4, W);
      line(14, 117, 134, 117, K, 2);
      line(14, 119, 134, 119, W, 1);
      rect(14, 136, 121, 6, D(0.45));
      for (const [x, y, r] of [[48, 106, 4], [98, 128, 3]]) { ell(x, y, r * 2, r, K); ell(x, y, r * 2 - 2, r - 1, W); ell(x, y, r - 1, r / 2, D(0.7)); }
    });
    for (const x of [21, 127]) for (const y of [101, 129]) {
      part(() => ell(x, y, 3.5, 3.5, ball(x - 1, y - 1, 5, 5, 0, 0.8)), 1);
      line(x - 2, y + 1, x + 2, y - 1, K);
    }
    line(16, 94, 132, 94, K);
  });
  function art(t) {
    const hop = ph => -Math.round(Math.max(0, Math.sin((t + ph) * TAU / 16)) * 6);
    stamp(back);
    // ハンマー
    off(0, hop(0), () => {
      part(() => line(48, 40, 56, 106, D(0.55), 10));
      on(() => { line(45, 42, 52, 102, W, 2); for (let y = 76; y < 92; y += 5) line(47, y, 60, y - 3, K, 2); });
      part(() => poly([[27, 22], [34, 17], [66, 15], [70, 20], [72, 38], [66, 41], [34, 45], [27, 40]], wood(0.2, 6)));
      part(() => { poly([[27, 22], [35, 19], [37, 43], [27, 40]], D(0.7)); poly([[62, 16], [70, 20], [72, 38], [63, 41]], D(0.7)); }, 1);
      line(30, 24, 31, 38, W, 2); line(65, 20, 67, 36, W, 2);
      line(39, 21, 59, 19, W, 2);
    });
    // のこぎり
    off(0, hop(11), () => {
      const teeth = [[74, 44]];
      for (let i = 0; i < 9; i++) teeth.push([73 + i * 0.9 - 5, 49 + i * 6.3], [74 + i * 0.9, 50 + i * 6.3]);
      teeth.push([88, 108], [99, 108], [90, 42]);
      part(() => poly(teeth, grad(70, 50, 98, 80, 0, 0.4)));
      line(82, 48, 92, 102, W, 2);
      line(86, 50, 95, 100, D(0.5), 2);
      part(() => poly([[69, 30], [84, 15], [97, 19], [102, 32], [95, 45], [74, 46]], hatch(3, 1, 1, 2)));
      part(() => ell(86, 30, 7, 6, K, -0.6), 1, W);
      for (const [x, y] of [[76, 39], [91, 40]]) { ell(x, y, 2.5, 2.5, W); px(x, y, K); }
      line(74, 29, 84, 19, W, 2);
    });
    // スパナ
    off(0, hop(5), () => {
      part(() => { line(116, 44, 108, 106, D(0.18), 11); ell(118, 34, 15, 15, D(0.18)); });
      on(() => {
        ell(118, 34, 15, 15, ball(112, 28, 22, 22, 0, 0.55));
        line(115, 50, 108, 102, D(0.18), 11);
        line(113, 50, 106, 100, W, 3);
        line(120, 52, 113, 102, D(0.6), 2);
      });
      part(() => poly([[112, 14], [124, 14], [123, 32], [118, 37], [113, 32]], K), 1, K);
      arc(118, 34, 12, 12, 1.9, 3.7, W, 2);
    });
    // 釘
    for (const [x, ph] of [[62, 3], [69, 9]]) {
      off(0, hop(ph), () => {
        part(() => { line(x, 80, x + 2, 100, W, 3); ell(x, 78, 5, 2, D(0.3)); }, 1);
      });
    }
    stamp(box);
    spark(30, 14, 8 * pulse(t, 6, 10, 13, 19));
    spark(137, 55, 7 * pulse(t, 28, 32, 36, 43));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_wooden_toolbox_mono;
},
function(){
const bmx_quarter_ramp_mono = (() => {
  // 弧を描いて跳び上がる競技用ランプ台　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  // 滑走面の曲線（q=0 地面 → q=1 リップ）
  const curve = q => [25 + 89 * Math.sin(q * 1.36), 132 - 96 * (1 - Math.cos(q * 1.36)) / (1 - Math.cos(1.36))];
  const ramp = bake(() => {
    const front = [];
    for (let i = 0; i <= 24; i++) front.push(curve(i / 24));
    const lip = front[24], dx = -13, dy = -17;
    const back = front.map(p => [p[0] + dx, p[1] + dy]);
    // デッキと手すり
    part(() => { line(lip[0] + dx + 4, lip[1] + dy, lip[0] + dx + 4, 8, D(0.3), 4); line(138 + dx + 4, lip[1] + dy, 138 + dx + 4, 8, D(0.3), 4); line(lip[0] + dx + 4, 8, 138 + dx + 4, 8, W, 4); }, 1);
    part(() => poly([[lip[0] + dx, lip[1] + dy], [141 + dx, lip[1] + dy], [141, lip[1]], [lip[0], lip[1]]], D(0.2)));
    // 滑走面
    part(() => {
      for (let i = 0; i < 24; i++) {
        const a = front[i], b = front[i + 1];
        poly([a, b, back[i + 1], back[i]], D(0.05 + 0.5 * Math.pow(i / 23, 1.6)));
      }
    });
    for (let i = 4; i < 24; i += 4) line(front[i][0], front[i][1], back[i][0], back[i][1], K);
    path(back, D(0.8), 2);
    path(front.map(p => [p[0] - 7, p[1] - 9]), W, 2);
    // 側面の板と青い枠
    part(() => poly(front.concat([[138, lip[1]], [138, 140], [25, 140]]), W));
    on(() => {
      poly([[25, 140], [138, 140], [138, 122], [25, 122]], D(0.12));
      for (let i = 0; i < 24; i++) line(front[i][0] + 1, front[i][1] + 6, front[i + 1][0] + 1, front[i + 1][1] + 6, hatch(3, 1, 1, 2), 8);
      for (const x of [62, 94, 126]) rect(x, 30, 9, 112, hatch(4, 1, 1, 2));
      line(70, 134, 94, 100, hatch(3, 1, -1, 2), 7);
      line(103, 134, 126, 82, hatch(3, 1, -1, 2), 7);
      for (const x of [62, 94, 126]) { line(x - 1, 30, x - 1, 140, K); line(x + 9, 30, x + 9, 140, K); line(x + 1, 30, x + 1, 140, W); }
      rect(25, 133, 113, 8, D(0.75));
      line(25, 133, 138, 133, K);
      line(25, 135, 138, 135, W);
    });
    for (const x of [46, 66, 98, 130]) for (const y of [137]) { ell(x, y, 1.5, 1.5, W); }
    path(front, K, 3);
    path(front.map(p => [p[0] - 1, p[1] - 3]), W, 2);
    // コーピング
    part(() => line(lip[0], lip[1], lip[0] + dx, lip[1] + dy, D(0.25), 9));
    line(lip[0] - 2, lip[1] - 1, lip[0] + dx - 2, lip[1] + dy - 1, W, 2);
    part(() => ell(lip[0], lip[1], 4, 4, D(0.6)), 1);
    // デッキ手前の警告縞
    part(() => rect(119, lip[1] - 1, 22, 7, (x, y) => (mod(x + y, 10) < 5 ? K : W)));
    part(() => rect(137, lip[1] + 6, 5, 140 - lip[1] - 6, D(0.7)), 1);
  });
  function art(t) {
    stamp(ramp);
    for (let k = 0; k < 3; k++) {
      const p = mod(t + k * 8, 24) / 24;
      const a0 = clamp(p * 1.4 - 0.4), a1 = clamp(p * 1.4);
      if (a1 - a0 < 0.06) continue;
      const [sx, sy] = [[-7, -9], [-18, -23], [-3, -20]][k];
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const q = curve(a0 + (a1 - a0) * i / 12);
        pts.push([q[0] + sx, q[1] + sy]);
      }
      part(() => {
        path(pts, W, 1);
        path(pts.slice(4), W, 2);
        path(pts.slice(8), W, 3);
      }, 1);
      const h = pts[12];
      spark(h[0], h[1], 5);
    }
    spark(114, 33, 9 * pulse(mod(t, 24), 15, 19, 20, 23));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bmx_quarter_ramp_mono;
},
function(){
const linen_wrap_apron_dress_mono = (() => {
  // 後ろで紐を結ぶ生成りリネンのエプロン服　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const weave = (x, y, lo) => ((mod(x + 2 * y, 7) === 0 && mod(x, 3) === 0) || dith(x, y) < lo ? K : W);
  const linen = lo => (x, y) => weave(x, y, lo);
  const top = bake(() => {
    // ハンガー
    part(() => path(arcPts(78, 16, 6, 6, 2.9, 7.6).concat([[78, 29]]), D(0.45), 3), 1);
    part(() => path([[44, 48], [52, 40], [78, 29], [104, 40], [112, 48]], D(0.6), 7));
    path([[47, 43], [78, 28], [100, 37]], W, 2);
    // 肩ひもと胸当て
    part(() => { poly([[51, 40], [62, 35], [70, 72], [58, 72]], linen(0.06)); poly([[105, 40], [94, 35], [86, 72], [98, 72]], linen(0.3)); });
    path([[55, 41], [63, 69]], D(0.5), 1); path([[101, 41], [93, 69]], D(0.7), 1);
    part(() => poly([[56, 56], [100, 56], [104, 80], [52, 80]], (x, y) => weave(x, y, 0.02 + clamp((x - 70) / 60))));
    line(58, 59, 98, 59, K); for (let x = 60; x < 98; x += 5) line(x, 62, x + 2, 62, K);
    for (const x of [61, 95]) { part(() => ell(x, 49, 3.5, 3.5, D(0.75)), 1); px(x - 1, 48, W); px(x + 1, 50, W); }
  });
  function art(t) {
    const sw = wave(t, 24);
    stamp(top);
    // Aラインのスカート
    part(() => {
      for (let y = 74; y <= 145; y++) {
        const k = (y - 74) / 66;
        const half = 26 + 33 * Math.pow(Math.min(1.05, k), 0.85);
        const c = 78 + sw * 4 * k * k;
        for (let x = Math.round(c - half); x <= c + half; x++) {
          const u = (x - c) / half;
          // 裾の波は下側の行だけ計算する
          const hem = y < 122 ? 200 : 134 + Math.sin(u * 8.5 + sw * 0.9) * 4 + (1 - u * u) * 5 + Math.sin(x / 9 - t * TAU / 24) * 1.5;
          if (y > hem) continue;
          const fold = Math.sin(u * 8.5 + sw * 0.9 * k);
          const slope = Math.cos(u * 8.5 + sw * 0.9 * k);
          let d = 0.06 + Math.max(0, u - 0.2) * 0.45;
          if (k > 0.18) d += Math.max(0, slope) * 0.34 * Math.min(1, (k - 0.18) * 2) - (fold > 0.7 ? 0.1 : 0);
          if (y > hem - 5) d = y > hem - 4 && y < hem - 2.5 ? 0.9 : d;
          px(x, y, weave(x, y, d));
          if (k > 0.3 && slope > 0.96 && u < 0.85) px(x, y, K);
        }
      }
    });
    // ポケット
    for (const [x, d] of [[34, 0.05], [99, 0.3]]) {
      off(sw * 1.6, 0, () => {
        part(() => poly([[x + 2, 100], [x + 23, 98], [x + 23, 116], [x + 13, 121], [x + 3, 117]], linen(d)), 1);
        line(x + 3, 104, x + 22, 102, K);
        for (let i = x + 4; i < x + 22; i += 4) px(i, 107 - Math.round((i - x) / 10), K);
      });
    }
    // 腰ひも
    part(() => rect(50, 76, 57, 9, linen(0.16)));
    line(52, 77, 104, 77, W, 2); line(52, 83, 104, 83, D(0.6), 2);
    // 垂れるひも
    const tail = (dir, ph) => {
      const a = Math.sin(t * TAU / 24 + ph) * 3;
      const p = bez([78 + dir * 3, 84], [78 + dir * 10, 96], [78 + dir * 6 + a, 108], [78 + dir * 19 + a * 1.6, 122], 8);
      part(() => path(p, linen(dir < 0 ? 0.05 : 0.25), 9), 2);
      path(p.map(q => [q[0] + dir * 2, q[1]]), D(0.55), 1);
    };
    tail(-1, 0);
    tail(1, 1.7);
    // 大きなリボン
    const f = Math.sin(t * TAU / 24 + 0.8) * 1.5;
    for (const dir of [-1, 1]) {
      const X = v => 78 + dir * v;
      part(() => poly([[X(3), 79], [X(16), 67 - f], [X(28), 66 - f], [X(33), 72], [X(32), 90 + f], [X(24), 95 + f], [X(12), 88], [X(3), 84]], linen(dir < 0 ? 0.04 : 0.22)));
      part(() => poly([[X(9), 80], [X(24), 73 - f], [X(28), 76], [X(27), 85 + f], [X(22), 87]], D(0.5)), 1);
      path([[X(8), 77], [X(22), 69 - f]], D(0.7), 2);
      path([[X(8), 85], [X(20), 91 + f]], D(0.7), 2);
    }
    part(() => rrect(71, 73, 15, 17, 5, ball(75, 77, 12, 13, 0, 0.6)));
    path([[74, 76], [76, 86]], D(0.7), 1); path([[81, 75], [82, 87]], D(0.7), 1);
    spark(132, 72, 7 * pulse(t, 8, 12, 16, 22));
    spark(24, 108, 7 * pulse(t, 28, 32, 36, 43));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return linen_wrap_apron_dress_mono;
},
function(){
const cranberry_spiced_wassail_mono = (() => {
  // 焼き林檎が浮かぶ冬の祝祭ワッセイル杯　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const mug = bake(() => {
    // 受け影
    ell(72, 139, 46, 6, D(0.5));
    // 取っ手（濃い色）
    part(() => path(arcPts(112, 100, 27, 25, -1.6, 1.65), D(0.82), 13));
    path(arcPts(112, 100, 30, 28, -1.35, 0.35), W, 2);
    part(() => {
      poly([[28, 72], [118, 72], [116, 112], [108, 130], [96, 139], [50, 139], [38, 130], [30, 112]], cyl(24, 124, 0, 0.85));
    });
    on(() => {
      // 帯の装飾
      rect(26, 86, 96, 3, K); rect(28, 118, 90, 3, K);
      rect(26, 90, 96, 1, K); rect(28, 116, 90, 1, K);
      for (let x = 34; x < 118; x += 14) {
        poly([[x, 103], [x + 4, 97], [x + 8, 103], [x + 4, 109]], D(0.8));
        ell(x + 11, 103, 1.5, 1.5, K);
      }
      line(38, 76, 39, 114, W, 4); line(45, 79, 46, 84, W, 2);
    });
    part(() => ell(73, 73, 46, 15, grad(30, 60, 116, 88, 0, 0.45)));
    part(() => ell(73, 74, 40, 11, D(0.55)), 1);
    ell(73, 76, 39, 9, K);
    arc(73, 74, 30, 7, 0.5, 2.1, D(0.4), 2);
    arc(73, 73, 43, 13, 3.5, 4.6, W, 2);
  });
  function steam(x0, ph, topY, t) {
    part(() => {
      for (let y = 60; y >= topY; y--) {
        const k = (60 - y) / (60 - topY);
        if (mod((60 - y) - t + ph * 9, 24) >= 18) continue;
        const x = x0 + Math.sin(y * 0.17 + t * TAU / 24 + ph) * (2 + k * 7);
        const w = k < 0.15 || k > 0.85 ? 1 : 3;
        for (let i = 0; i < w; i++) { px(x + i, y, W); px(x + i, y + 1, W); }
      }
    }, 1);
  }
  function art(t) {
    stamp(mug);
    steam(40, 0, 20, t);
    steam(63, 2.1, 10, t);
    steam(84, 4.2, 22, t);
    const bob = Math.round(wave(t, 24) * 1.5);
    // 焼き林檎の輪切り
    off(0, bob, () => {
      part(() => ell(52, 71, 17, 9, D(0.75), -0.15));
      part(() => ell(52, 69, 14, 6.5, ball(46, 65, 20, 12, 0, 0.35), -0.15), 1);
      for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 1.4; line(52 + Math.cos(a) * 2, 69 + Math.sin(a), 52 + Math.cos(a) * 5, 69 + Math.sin(a) * 2.6, K); }
      ell(52, 69, 1.5, 1, K);
    });
    // 八角
    off(0, -bob, () => {
      const p = [];
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8 + 0.2, r = k % 2 ? 4 : 13;
        p.push([83 + Math.cos(a) * r, 77 + Math.sin(a) * r * 0.6]);
      }
      part(() => poly(p, D(0.45)), 2, W);
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.2; line(83 + Math.cos(a) * 4, 77 + Math.sin(a) * 2.4, 83 + Math.cos(a) * 9, 77 + Math.sin(a) * 5.4, K); ell(83 + Math.cos(a) * 7, 77 + Math.sin(a) * 4, 1, 1, W); }
      ell(83, 77, 2.5, 1.8, W);
    });
    // クランベリー
    for (const [x, y, ph] of [[64, 81, 1], [100, 70, -1]]) {
      off(0, bob * ph, () => {
        part(() => ell(x, y, 4.5, 4.5, ball(x - 1, y - 1, 6, 6, 0.3, 1)), 1, W);
        rect(x - 2, y - 2, 2, 2, W);
      });
    }
    // シナモンスティック
    part(() => line(88, 72, 123, 30, hatch(4, 1, 1, 2), 10));
    line(85, 69, 119, 27, W, 2);
    line(91, 75, 126, 33, D(0.8), 2);
    part(() => ell(123, 30, 6, 5, D(0.25)), 1);
    path(arcPts(123, 30, 3.5, 3, 0, 5), K, 1);
    px(123, 30, K);
    spark(134, 62, 8 * pulse(t, 6, 10, 14, 21));
    spark(20, 58, 8 * pulse(t, 28, 32, 36, 43));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cranberry_spiced_wassail_mono;
},
function(){
const filigree_hair_comb_mono = (() => {
  // 繊細な銀の透かし彫りと真珠の髪挿し櫛　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const scroll = (cx, cy, r, a0, dir, turns = 1.6) => {
    const p = [];
    for (let i = 0; i <= 36; i++) {
      const s = i / 36, a = a0 + dir * s * turns * TAU, q = r * (1 - s * 0.72);
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return p;
  };
  const comb = bake(() => {
    // 櫛の歯
    part(() => {
      for (let k = 0; k < 11; k++) {
        const x = 28 + k * 10, lean = (k - 5) * 1.1, len = 138 - Math.abs(k - 5) * 2.6;
        poly([[x - 3, 94], [x + 3, 94], [x + lean + 1.2, len], [x + lean - 0.8, len]], (i, j) => (i - x - (j - 94) * lean / 44 < -0.5 ? W : D(0.55)(i, j)));
      }
    });
    const wire = [];
    wire.push(arcPts(78, 90, 64, 61, Math.PI, TAU, 48));
    wire.push(arcPts(78, 90, 54, 50, Math.PI * 1.04, Math.PI * 1.96, 40));
    for (const d of [-1, 1]) {
      const X = v => 78 + d * v;
      wire.push(scroll(X(20), 74, 13, d < 0 ? 0 : Math.PI, -d));
      wire.push(scroll(X(43), 77, 10, d < 0 ? Math.PI : 0, d));
      wire.push(scroll(X(27), 52, 8, Math.PI / 2, d, 1.4));
      wire.push(bez([X(4), 88], [X(2), 64], [X(14), 52], [X(12), 42]));
      wire.push(bez([X(31), 87], [X(32), 70], [X(48), 66], [X(52), 57]));
      wire.push(bez([X(52), 88], [X(58), 78], [X(52), 68], [X(62), 72]));
      wire.push(bez([X(6), 62], [X(14), 68], [X(16), 58], [X(20), 61]));
    }
    part(() => { for (const p of wire) path(p, W, 3); }, 1);
    wire.forEach(p => path(p.map(q => [q[0] + 1, q[1] + 1]), D(0.35), 1));
    line(78, 44, 78, 90, K, 4); line(77, 44, 77, 90, W, 2);
    // 蔓の葉
    for (const d of [-1, 1]) {
      for (const [x, y, a] of [[10, 62, 1.2], [36, 62, 0.5], [57, 80, 1.4], [15, 36, 0.3]]) {
        part(() => ell(78 + d * x, y, 6, 3, W, a * d), 1);
        line(78 + d * x - d * 3 * Math.cos(a), y - 3 * Math.sin(a), 78 + d * x + d * 3 * Math.cos(a), y + 3 * Math.sin(a), D(0.6));
      }
    }
    // 背の金具
    part(() => rrect(17, 88, 123, 11, 5, cylv(88, 99, 0, 0.9)));
    line(22, 90, 134, 90, W, 2);
    for (let x = 26; x < 134; x += 9) { ell(x, 94, 2, 2, K); px(x - 1, 93, W); }
  });
  const pearls = [[24, 56, 8], [45, 34, 9], [78, 27, 12], [111, 34, 9], [132, 56, 8]];
  function pearl(x, y, r) {
    part(() => ell(x, y, r + 2, r + 2, D(0.6)), 1);
    part(() => ell(x, y, r, r, ball(x - r * 0.2, y - r * 0.2, r * 1.3, r * 1.3, 0, 0.75)), 1);
    ell(x - r * 0.38, y - r * 0.4, r * 0.22, r * 0.22, W);
    px(x + r * 0.45, y + r * 0.5, W); px(x + r * 0.3, y + r * 0.6, W);
  }
  function art(t) {
    off(0, Math.round(wave(t, 48)), () => {
      stamp(comb, 0, oy);
      // 銀の上を走る光
      const band = mod(t * 4.5, 216) - 30;
      for (let i = 0; i <= 60; i++) {
        const a = Math.PI + i / 60 * Math.PI, x = 78 + Math.cos(a) * 64, y = 90 + Math.sin(a) * 61;
        if (Math.abs(x - band) < 5 && i > 4 && i < 56) spark(x, y, 4);
      }
      pearls.forEach(([x, y, r], k) => {
        pearl(x, y, r);
        const p = pulse(mod(t - k * 9, 48), 0, 4, 6, 11);
        spark(x - r * 0.5, y - r * 0.5, (r + 3) * p);
      });
      pearl(78, 72, 5);
      spark(62, 94, 7 * pulse(t, 40, 43, 44, 47));
    });
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return filigree_hair_comb_mono;
},
function(){
const terrazzo_stone_slab_mono = (() => {
  // 色とりどりの石片が散る人造大理石板　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const chipTone = [D(0.97), hatch(3, 1, 1, 2), D(0.45), cross(4)];
  const chips = [[36, 38, 10, 0], [62, 31, 6, 2], [87, 40, 11, 1], [114, 33, 7, 3], [50, 57, 8, 3], [72, 61, 12, 0], [106, 58, 9, 2], [128, 54, 6, 0], [32, 73, 7, 2], [52, 85, 11, 1], [92, 80, 7, 3], [119, 82, 12, 1], [34, 102, 9, 3], [74, 95, 8, 2], [101, 104, 11, 0], [130, 107, 6, 2], [56, 111, 7, 0], [83, 117, 7, 1], [118, 118, 5, 3], [23, 89, 4, 0], [22, 55, 5, 1], [134, 70, 4, 3], [44, 121, 4, 2], [66, 45, 3, 1]];
  const shard = ([x, y, r, c], k) => {
    const n = 4 + k % 3, p = [];
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + k * 0.9, q = r * (0.8 + mod(k + i * 3, 4) * 0.16);
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 0.85]);
    }
    return p;
  };
  const slab = bake(() => {
    part(() => poly([[14, 126], [132, 126], [132, 142], [14, 142]], grad(14, 126, 14, 144, 0.25, 0.6)));
    part(() => poly([[132, 126], [144, 114], [144, 130], [132, 142]], D(0.8)));
    part(() => poly([[132, 20], [144, 12], [144, 114], [132, 126]], D(0.6)));
    for (let k = 0; k < 14; k++) ell(20 + k * 8.4, 132 + mod(k * 5, 7), 2 + k % 2, 1.5, k % 3 ? K : W);
    for (let k = 0; k < 9; k++) ell(138, 30 + k * 11, 2, 2 + k % 2, k % 2 ? K : D(0.2));
    part(() => poly([[14, 20], [26, 12], [144, 12], [132, 20]], D(0.1)));
    part(() => rect(14, 20, 119, 107, (x, y) => {
      if (mod(x * 7 + y * 13, 53) === 0 || mod(x * 11 + y * 5, 71) === 0) return K;
      return dith(x, y) < 0.02 + clamp((x + y - 110) / 140) * 0.2 ? K : W;
    }));
  });
  function art(t) {
    stamp(slab);
    const band = mod(t * 6, 288) - 30;
    const lit = (x, y) => { const s = x + y - 34 - band; return (s >= 0 && s < 17) || (s >= 23 && s < 28); };
    chips.forEach((c, k) => {
      const p = shard(c, k), tone = chipTone[c[3]];
      part(() => poly(p, (x, y) => (lit(x, y) ? (tone(x, y) === K && mod(x + y, 2) === 0 ? K : W) : tone(x, y))), 1);
      line(p[2][0], p[2][1], p[3][0], p[3][1], c[3] === 0 ? D(0.5) : K);
      if (c[2] > 6) px(c[0] - 2, c[1] - 2, W);
    });
    // 磨き面を走る斜めの光
    for (let y = 21; y < 126; y++) {
      for (let x = 15; x < 132; x++) {
        const s = x + y - 34 - band;
        if (s >= 0 && s < 17 && dest[y * N + x] === K && s > 3 && s < 13 && mod(x + y, 3)) px(x, y, W);
        else if (s === -2 || s === -1 || s === 30) px(x, y, D(0.55));
      }
    }
    line(15, 21, 130, 21, W, 2); line(15, 21, 15, 124, W, 2);
    spark(30, 28, 11 * pulse(t, 2, 6, 10, 17));
    spark(120, 104, 11 * pulse(t, 25, 29, 33, 41));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terrazzo_stone_slab_mono;
},
function(){
const sanshin_okinawa_lute_mono = (() => {
  // 蛇皮模様の胴が映える沖縄の三線楽器　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const R2 = Math.SQRT1_2, BX = 52, BY = 101;
  // 棹に沿った座標（u=右上方向、v=直角）
  const at = (u, v) => [BX + (u + v) * R2, BY + (v - u) * R2];
  const uv = (x, y) => [((x - BX) - (y - BY)) * R2, ((x - BX) + (y - BY)) * R2];
  const bodyShape = (du, dv, tone) => {
    for (let y = BY - 56; y <= BY + 52; y++) {
      for (let x = BX - 52; x <= BX + 52; x++) {
        const [u, v] = uv(x, y);
        if (Math.pow(Math.abs(u / du), 2.8) + Math.pow(Math.abs(v / dv), 2.8) <= 1) px(x, y, tone);
      }
    }
  };
  const lute = bake(() => {
    // 棹と糸蔵
    part(() => line(...at(30, 0), ...at(95, 0), D(0.93), 10));
    line(...at(32, -3), ...at(92, -3), W, 1);
    part(() => path(bez(at(93, 0), at(108, 0), at(113, -5), at(111, -17)), D(0.93), 11));
    path(bez(at(95, -3), at(105, -3), at(110, -7), at(109, -15)), W, 1);
    for (const [u, d] of [[97, -1], [90, 1], [82, -1]]) {
      part(() => line(...at(u, d * 5), ...at(u, d * 18), D(0.7), 5), 1);
      part(() => ell(...at(u, d * 20), 4.5, 4.5, ball(...at(u, d * 20), 5, 5, 0, 0.55)), 1);
    }
    // 胴：側板 → 表の蛇皮
    part(() => bodyShape(34, 36, D(0.9)));
    on(() => path([at(-30, -20), at(-32, 0), at(-28, 24)], W, 2));
    // 胴巻き（金襴）
    part(() => bodyShape(31, 33, (x, y) => {
      const [u, v] = uv(x, y);
      const a = mod(u + 3, 11), b = mod(v, 11);
      if (Math.abs(a - 5) + Math.abs(b - 5) < 3) return W;
      if (Math.abs(a - 5) + Math.abs(b - 5) === 3) return K;
      return dith(x, y) < 0.68 ? K : W;
    }), 1);
    part(() => bodyShape(25, 27, (x, y) => {
      const [u, v] = uv(x, y);
      const row = Math.floor((u + 50) / 5);
      const s = v + (row % 2 ? 3.5 : 0) + Math.sin(u / 5) * 1.5;
      const e = mod(u + 50, 5), f = mod(s + 49, 7);
      const blotch = Math.sin(u * 0.19 + 1) * Math.sin(v * 0.23) + Math.sin((u + v) * 0.11);
      const edge = e < 1.1 || Math.abs(f - (e * 0.6)) < 0.9;
      if (edge) return blotch > 0.35 ? D(0.95)(x, y) : K;
      if (blotch > 0.55) return D(0.62)(x, y);
      return u - v > 22 ? W : dith(x, y) < 0.04 + clamp((v - u + 10) / 80) * 0.35 ? K : W;
    }), 2, K);
    path(arcPts(BX, BY, 23, 23, 3.5, 4.3), W, 2);
    part(() => line(...at(-14, -9), ...at(-14, 9), W, 4), 1);
    part(() => line(...at(-27, -8), ...at(-27, 8), hatch(3, 1, 1, 2), 7), 1);
  });
  function note(x, y, ph, t) {
    const p = mod(t + ph, 24);
    if (p > 20) return;
    const xx = x + Math.round(Math.sin(p / 4) * 3), yy = y - Math.floor(p * 0.6);
    part(() => {
      ell(xx, yy, 4, 3, K, -0.3);
      line(xx + 3, yy - 1, xx + 3, yy - 15, K, 2);
      path([[xx + 4, yy - 15], [xx + 8, yy - 11], [xx + 10, yy - 7]], K, 3);
    }, 2, W);
  }
  function art(t) {
    stamp(lute);
    [-6, 0, 6].forEach((v, k) => {
      const s = mod(t - k * 8, 24);
      const amp = s < 16 ? 3.6 * (1 - s / 16) : 0;
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const q = i / 24, u = -14 + q * 106;
        pts.push(at(u, v * (1 - q * 0.62) + Math.sin(Math.min(1, q * 1.3) * Math.PI) * amp * Math.sin(t * 2.4 + k)));
      }
      path(pts.map(p => [p[0] + 1, p[1] + 1]), K);
      path(pts, W);
      if (amp > 2.4) path(pts.slice(2, 10).map(p => [p[0] - 2, p[1] - 2]), D(0.6));
    });
    line(...at(88, -5), ...at(88, 5), W, 2);
    note(28, 54, 0, t);
    note(56, 36, 9, t);
    note(116, 111, 17, t);
    spark(...at(100, -2), 8 * pulse(t, 34, 38, 41, 46));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sanshin_okinawa_lute_mono;
},
function(){
const bridge_love_lock_fence_mono = (() => {
  // 色とりどりの南京錠が掛かる橋の鉄格子柵　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const iron = D(0.82);
  const fence = bake(() => {
    part(() => {
      for (let k = -5; k < 10; k++) {
        for (let y = 36; y <= 118; y++) {
          const a = 20 + k * 20 + (y - 36) * 0.6, b = 20 + k * 20 + 48 - (y - 36) * 0.6;
          for (const v of [a, b]) {
            if (v > 26 && v < 130) { px(v - 1, y, D(0.35)); px(v, y, K); px(v + 1, y, iron); px(v + 2, y, K); }
          }
        }
      }
    }, 1);
    for (const x of [15, 127]) {
      part(() => rect(x, 30, 15, 104, cyl(x, x + 15, 0.3, 1)));
      line(x + 4, 33, x + 4, 131, W, 1);
      part(() => ell(x + 7, 24, 8, 8, ball(x + 5, 22, 10, 10, 0.2, 1)));
      ell(x + 4, 20, 2, 2, W);
      part(() => rrect(x - 3, 30, 21, 7, 2, cyl(x - 3, x + 18, 0.2, 0.9)), 1);
      part(() => rrect(x - 4, 130, 23, 11, 3, cyl(x - 4, x + 19, 0.3, 1)), 1);
    }
    for (const [y, h] of [[34, 13], [114, 12]]) {
      part(() => rect(29, y, 99, h, cylv(y, y + h, 0.2, 1)));
      line(30, y + 3, 126, y + 3, W, 1);
      for (let x = 38; x < 124; x += 17) { ell(x, y + h / 2 + 1, 2, 2, K); px(x - 1, y + h / 2, W); }
    }
  });
  // style: 0=白 1=薄網 2=斜線 3=黒
  function padlock(x, y, w, h, style, sw, heart) {
    const bx = x + sw;
    part(() => path([[x - w * 0.28, y - 2]].concat(arcPts(x + sw * 0.4, y - 4, w * 0.3, w * 0.34, Math.PI, TAU, 10), [[x + w * 0.28 + sw, y + 2]]), D(0.2), 3), 2);
    const tone = style === 0 ? ball(bx - 4, y + 2, w, h, 0, 0.3) : style === 1 ? ball(bx - 4, y + 2, w, h, 0.15, 0.7) : style === 2 ? hatch(4, 1, 1, 2) : D(0.9);
    part(() => {
      if (heart) {
        ell(bx - w * 0.22, y + h * 0.32, w * 0.3, h * 0.3, tone);
        ell(bx + w * 0.22, y + h * 0.32, w * 0.3, h * 0.3, tone);
        poly([[bx - w * 0.52, y + h * 0.36], [bx + w * 0.52, y + h * 0.36], [bx, y + h]], tone);
      } else rrect(bx - w / 2, y, w + 1, h, 4, tone);
    }, 2, K);
    line(bx - w * 0.32, y + 3, bx - w * 0.1, y + 3, W, 2);
    ell(bx, y + h * 0.45, 3, 3, W);
    ell(bx, y + h * 0.45, 1.6, 1.6, K);
    rect(bx - 1, y + h * 0.45, 3, 6, K);
  }
  const locks = [
    [38, 51, 21, 18, 0, false, 0], [62, 48, 18, 17, 3, false, -1], [88, 52, 22, 20, 1, false, 2], [116, 49, 18, 18, 2, true, -1],
    [50, 79, 22, 21, 2, true, -1], [77, 76, 19, 17, 0, false, 3], [104, 80, 21, 19, 3, false, 1],
    [33, 90, 15, 14, 3, false, -1], [64, 106, 21, 18, 1, false, 5], [122, 95, 16, 16, 0, true, 4],
    [91, 107, 17, 16, 2, false, -1], [39, 117, 17, 15, 0, false, -1], [115, 119, 16, 15, 1, false, -1]
  ];
  function art(t) {
    stamp(fence);
    for (const [x, y, w, h, s, heart, ph] of locks) {
      padlock(x, y, w, h, s, ph < 0 ? 0 : Math.round(Math.sin(t * TAU / 24 + ph * 1.3) * 3), heart);
    }
    [[31, 55], [99, 56], [44, 85], [72, 80], [58, 111], [118, 99]].forEach(([x, y], k) => {
      spark(x, y, 9 * pulse(mod(t - k * 8, 48), 0, 3, 5, 11));
    });
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bridge_love_lock_fence_mono;
},
function(){
const cobble_gutter_stream_mono = (() => {
  // 石畳の脇をさらさら流れる小さなせせらぎ溝　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const mid = y => 82 + Math.sin((y - 12) / 29) * 12;
  const HW = 19;
  function stone(x, y, rx, ry, seed) {
    part(() => {
      const p = [];
      for (let i = 0; i < 11; i++) {
        const a = i * TAU / 11 + seed, q = 0.9 + mod(seed * 7 + i * 5, 4) * 0.055;
        p.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]);
      }
      poly(p, ball(x - rx * 0.15, y - ry * 0.2, rx * 1.15, ry * 1.2, 0.02, 0.8));
    }, 2);
    for (let k = 0; k < 4; k++) {
      px(x - rx * 0.5 + mod(seed * 13 + k * 5, 9) * rx / 9, y - ry * 0.4 + mod(seed * 3 + k * 7, 7) * ry / 9, K);
    }
    arc(x, y, rx * 0.65, ry * 0.62, 3.5, 4.5, W, 2);
  }
  const ground = bake(() => {
    part(() => rrect(10, 14, 137, 128, 14, D(0.82)));
    // 丸石
    let seed = 1;
    for (let r = 0; r < 6; r++) {
      const y = 25 + r * 21.5, m = mid(y) - HW - 9;
      let x = 13 + (r % 2 ? 0 : 0);
      const n = r % 2 ? [13, 20, 17, 14] : [19, 15, 20, 12];
      for (let i = 0; x < m - 8; i++) {
        let w = n[i % 4];
        if (m - (x + w) < 13) w = m - x;
        stone(x + w / 2 + 1, y + (i % 2 ? 1 : -1), w / 2 - 1, 9.5, seed++);
        x += w;
      }
    }
    for (let r = 0; r < 6; r++) {
      const y = 25 + r * 21.5, m = mid(y) + HW + 11;
      const w = 145 - m;
      if (w > 30) { stone(m + w * 0.28, y, w * 0.26, 9, seed++); stone(m + w * 0.76, y + 2, w * 0.22, 8.5, seed++); }
      else stone(m + w / 2, y, w / 2 - 1, 9.5, seed++);
    }
    // 水路の底
    for (let y = 13; y <= 143; y++) span(mid(y) - HW - 2, mid(y) + HW + 2, y, K);
  });
  function art(t) {
    stamp(ground);
    for (let y = 13; y <= 143; y++) {
      const m = Math.round(mid(y));
      for (let x = m - HW + 1; x <= m + HW - 1; x++) {
        const d = x - m;
        const flow = mod(y - t * 2 + Math.round(Math.sin(d * 0.28) * 5 + Math.abs(d) * 0.3), 24);
        const lane = mod(d + Math.floor(mod(y - t * 2, 96) / 24) * 11, 17);
        let v = dith(x, y) < 0.62 + d / HW * 0.22 ? K : W;
        if (flow < 2 && lane > 4) v = W;
        else if (flow < 4 && lane > 4) v = K;
        if (mod(flow - 12, 24) < 1 && lane < 6) v = W;
        if (d < -HW + 4) v = dith(x, y) < 0.2 ? K : W;
        px(x, y, v);
      }
    }
    // 縁石
    for (const side of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const y0 = 13 + k * 22 + (side > 0 ? 8 : 0), y1 = Math.min(143, y0 + 21);
        const a = [], b = [];
        for (let y = k === 0 ? 13 : y0; y <= y1; y += 3) { a.push([mid(y) + side * (HW + 1), y]); b.push([mid(y) + side * (HW + 8), y]); }
        if (a.length > 1) {
          part(() => poly(a.concat(b.reverse()), side < 0 ? D(0.08) : D(0.3)), 2);
          path(a.map(p => [p[0] + side * 2, p[1] + 1]), W, 1);
        }
      }
    }
    // 流れる葉
    const ly = 4 + mod(t + 22, 48) / 48 * 152;
    const lx = mid(ly) + Math.round(Math.sin(t * TAU / 24) * 4);
    for (const r of [13, 18]) {
      const p = arcPts(lx + 1, ly + 4, r, r * 0.55, 3.5, 5.9).filter(q => q[1] > 16 && q[1] < 140 && Math.abs(q[0] - mid(q[1])) < HW - 2);
      path(p, W, 1);
    }
    if (ly > 8 && ly < 150) {
      const clipTone = tone => (x, y) => (y > 12 && y < 144 ? (typeof tone === "function" ? tone(x, y) : tone) : null);
      part(() => poly([[lx - 13, ly + 9], [lx - 11, ly - 2], [lx - 1, ly - 9], [lx + 14, ly - 13], [lx + 9, ly + 1], [lx, ly + 8]], clipTone((x, y) => ((x - lx) * 0.6 + (y - ly) > 0 ? D(0.5)(x, y) : W))), 2);
      line(lx - 16, ly + 12, lx + 10, ly - 10, clipTone(K), 2);
      for (let k = -1; k < 2; k++) line(lx + k * 6, ly - k * 5, lx + k * 6 + 1, ly - k * 5 - 6, clipTone(K));
    }
    spark(mid(44) + 6, 44, 6 * pulse(t, 6, 9, 12, 17));
    spark(mid(108) - 7, 108, 6 * pulse(t, 28, 31, 34, 39));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cobble_gutter_stream_mono;
}
]);
