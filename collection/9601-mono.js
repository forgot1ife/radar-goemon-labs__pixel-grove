window.pixelBatch("9601-mono",[
function(){
const cloth_red_sweater_mono = (() => {
  // 赤いセーター　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const tone = (d, x, y) => (d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2);
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line = 2) {
    const idx = [], val = [];
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const d = fn(x, y);
        if (d === null) continue;
        const i = y * S + x;
        idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, line);
  }
  function poly(p, fn, line = 2) {
    let a = S, b = 0;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.ceil(a)); y <= Math.min(S - 2, Math.floor(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= Math.min(S - 2, Math.floor(xs[k + 1])); x++) {
          const d = typeof fn === "function" ? fn(x, y) : fn;
          if (d === null) continue;
          const i = y * S + x;
          idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line);
  }
  function smooth(p, n = 6) {
    const r = [], L = p.length;
    for (let i = 0; i < L; i++) {
      const b = p[i], c = p[(i + 1) % L];
      const a = b[2] ? b : p[(i + L - 1) % L], d = c[2] ? c : p[(i + 2) % L];
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)));
      }
    }
    return r;
  }
  function ell(cx, cy, rx, ry, fn, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v > 1) return null;
      return typeof fn === "function" ? fn(x, y, u, v) : fn;
    }, line);
  }
  function path(p, c = 1, w = 1, dash = 0) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(len * 1.6));
      for (let k = 0; k <= n; k++) {
        if (dash && Math.floor((run + len * k / n) / dash) & 1) continue;
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w <= 1) dot(x, y, c);
        else if (w === 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
        else { const o = disc((w - 1) / 2); for (let j = 0; j < o.length; j++) dot(x + o[j][0], y + o[j][1], c); }
      }
      run += len;
    }
  }
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const a = [];
    for (let i = 0; i < N; i++) if (g[i]) a.push(i, g[i]);
    g = prev;
    return Int32Array.from(a);
  }
  function blit(L, dx = 0, dy = 0, sx, sy) {
    for (let k = 0; k < L.length; k += 2) {
      const x = L[k] % S, y = (L[k] / S) | 0;
      const X = x + dx + (sx ? sx[y] : 0), Y = y + dy + (sy ? sy[x] : 0);
      if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = L[k + 1];
    }
  }
  function shift(fn) {
    const a = new Int8Array(S);
    for (let i = 0; i < S; i++) a[i] = Math.round(fn(i));
    return a;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }

  const mir = (p, d) => p.map(q => [d < 0 ? q[0] : 156 - q[0], q[1], q[2]]);
  // 編み目（V字の目）。base は地の濃さ
  function knit(x, y, base) {
    const a = (x + 2) % 5, b = y % 4;
    return (b === 0 && (a === 0 || a === 4)) || (b === 1 && (a === 1 || a === 3)) || (b === 2 && a === 2) ? 1 : base;
  }
  // 2本の毛糸が交差する縄編み
  function cable(x, y, cx, A, w, per) {
    const k = Math.PI * 2 / per, p = (y - 34) * k;
    const s = Math.sin(p) * A, n = Math.hypot(1, A * k * Math.cos(p));
    const d1 = (x - cx - s) / n, d2 = (x - cx + s) / n;
    const top = Math.cos(p) >= 0 ? d1 : d2, low = Math.cos(p) >= 0 ? d2 : d1;
    const a = Math.abs(top), b = Math.abs(low);
    if (a <= w) return a > w - 0.9 ? 0.75 : top < w * 0.15 ? 0 : 0.3;
    if (a <= w + 1) return 1;
    if (b <= w) return b > w - 0.9 ? 0.8 : low < 0 ? 0.15 : 0.45;
    return 0.9;
  }
  function sleeve(d) {
    const X = x => (d < 0 ? x : 156 - x);
    poly(smooth(mir([[50,30,1],[36,38],[27,56],[20,84],[15,110,1],[36,114,1],[41,92],[46,72],[54,52,1]], d)), (x, y) => {
      const e = (d < 0 ? x : 156 - x) - (48 - (y - 30) * 0.42);
      const lit = d < 0 ? (e < 8 ? 0.08 : e < 17 ? 0.32 : 0.62) : (e < 5 ? 0.66 : e < 16 ? 0.45 : 0.68);
      return knit(x + d * (y >> 2), y, lit);
    });
    path([[X(41),43],[X(34),58],[X(28),80],[X(25),108]], 1, 4);
    path([[X(41),43],[X(34),58],[X(28),80],[X(25),108]], 2, 2, 4);
    path([[X(46),50],[X(40),68],[X(36),84],[X(31),108]], 1, 1);
    poly(mir([[15,110],[36,114],[33,131],[13,126]], d), (x, y) => {
      const c = (x - d * Math.floor(y / 4) + 90) % 4;
      return c === 0 ? 1 : c === 1 ? 0.1 : d < 0 ? 0.45 : 0.7;
    });
  }
  const armL = layer(() => sleeve(-1)), armR = layer(() => sleeve(1));
  const body = layer(() => {
    poly(smooth([[60,25,1],[96,25,1],[110,32],[112,52],[107,74],[110,120,1],[46,120,1],[49,74],[44,52],[46,32]]), (x, y) => {
      const e = Math.abs(x - 78);
      if (e <= 12) return e > 10.6 ? 1 : cable(x, y, 78, 6, 3.9, 28);
      for (const cx of [56, 100]) {
        const c = Math.abs(x - cx);
        if (c <= 6) return c > 4.8 ? 1 : cable(x, y, cx, 2.6, 2.2, 16);
      }
      let b = x < 60 ? 0.2 : x < 96 ? 0.36 : 0.62;
      if (y < 40) b -= 0.1;
      return knit(x, y, b);
    });
    for (const d of [-1, 1]) {
      const X = x => 78 + d * x;
      path([[X(15),28],[X(24),40],[X(28),56]], 1, 2);
      path([[X(18),28],[X(27),40],[X(31),54]], 2, 1, 3);
    }
  });
  const hem = layer(() => {
    poly([[45,119],[111,119],[110,136],[46,136]], (x, y) => {
      const c = x % 5;
      return y < 121 ? 1 : c === 0 ? 1 : c === 1 ? 0.08 : x > 94 ? 0.75 : 0.45;
    });
  });
  const collar = layer(() => {
    ell(78, 27, 20, 10, (x, y, u, v) => (Math.floor(Math.atan2(v, u) * 9 + 40) & 1 ? 0.85 : v > 0 ? 0.25 : 0.55));
    ell(78, 24, 13, 5.5, (x, y, u, v) => (v < 0.2 ? 1 : 0.7), 1);
    path([[74,27],[82,27]], 2, 2);
  });
  function scene(f, T) {
    blit(armL, 0, 0, shift(y => 2.7 * Math.sin(T) * Math.pow(Math.max(0, y - 50) / 80, 1.2)));
    blit(armR, 0, 0, shift(y => 2.7 * Math.sin(T - 0.9) * Math.pow(Math.max(0, y - 50) / 80, 1.2)));
    blit(body);
    blit(hem, 0, 0, shift(y => 2.2 * Math.sin(T - 1.6) * Math.pow(Math.max(0, y - 108) / 28, 1.4)));
    blit(collar);
    twinkle(f, 6, 126, 28, 6);
    twinkle(f, 30, 26, 34, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_red_sweater_mono;
},
function(){
const cloth_white_shirt_mono = (() => {
  // 白いワイシャツ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const tone = (d, x, y) => (d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2);
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line = 2) {
    const idx = [], val = [];
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const d = fn(x, y);
        if (d === null) continue;
        const i = y * S + x;
        idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, line);
  }
  function poly(p, fn, line = 2) {
    let a = S, b = 0;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.ceil(a)); y <= Math.min(S - 2, Math.floor(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= Math.min(S - 2, Math.floor(xs[k + 1])); x++) {
          const d = typeof fn === "function" ? fn(x, y) : fn;
          if (d === null) continue;
          const i = y * S + x;
          idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line);
  }
  function smooth(p, n = 6) {
    const r = [], L = p.length;
    for (let i = 0; i < L; i++) {
      const b = p[i], c = p[(i + 1) % L];
      const a = b[2] ? b : p[(i + L - 1) % L], d = c[2] ? c : p[(i + 2) % L];
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)));
      }
    }
    return r;
  }
  function ell(cx, cy, rx, ry, fn, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v > 1) return null;
      return typeof fn === "function" ? fn(x, y, u, v) : fn;
    }, line);
  }
  function path(p, c = 1, w = 1, dash = 0) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(len * 1.6));
      for (let k = 0; k <= n; k++) {
        if (dash && Math.floor((run + len * k / n) / dash) & 1) continue;
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w <= 1) dot(x, y, c);
        else if (w === 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
        else { const o = disc((w - 1) / 2); for (let j = 0; j < o.length; j++) dot(x + o[j][0], y + o[j][1], c); }
      }
      run += len;
    }
  }
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const a = [];
    for (let i = 0; i < N; i++) if (g[i]) a.push(i, g[i]);
    g = prev;
    return Int32Array.from(a);
  }
  function blit(L, dx = 0, dy = 0, sx, sy) {
    for (let k = 0; k < L.length; k += 2) {
      const x = L[k] % S, y = (L[k] / S) | 0;
      const X = x + dx + (sx ? sx[y] : 0), Y = y + dy + (sy ? sy[x] : 0);
      if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = L[k + 1];
    }
  }
  function shift(fn) {
    const a = new Int8Array(S);
    for (let i = 0; i < S; i++) a[i] = Math.round(fn(i));
    return a;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }

  const mir = (p, d) => p.map(q => [d < 0 ? q[0] : 156 - q[0], q[1], q[2]]);
  function sleeve(d) {
    const X = x => (d < 0 ? x : 156 - x);
    poly(smooth(mir([[50,28,1],[38,36],[28,58],[21,86],[17,112,1],[37,116,1],[41,92],[47,70],[54,46,1]], d)), (x, y) => {
      const e = (d < 0 ? x : 156 - x) - (48 - (y - 28) * 0.37);
      return d < 0 ? (e < 7 ? 0 : e < 15 ? 0.1 : 0.34) : (e < 4 ? 0.3 : e < 13 ? 0.14 : 0.42);
    });
    path([[X(44),52],[X(36),66],[X(33),80]], 1, 1);
    path([[X(27),76],[X(36),84]], 1, 1);
    path([[X(25),86],[X(33),90],[X(38),96]], 1, 1);
    path([[X(23),100],[X(30),103]], 1, 1);
    poly(mir([[17,112],[37,116],[34,131],[14,127]], d), d < 0 ? 0.03 : 0.16);
    path([[X(17),115],[X(36),119]], 1, 1);
    ell(X(29), 123, 2.4, 2.4, 0.5, 1);
  }
  const armL = layer(() => sleeve(-1)), armR = layer(() => sleeve(1));
  const body = layer(() => {
    poly(smooth([[62,20,1],[94,20,1],[110,28],[112,50],[106,74],[110,136,1],[94,141],[78,137,1],[62,141],[46,136,1],[50,74],[44,50],[46,28]]), (x, y) => {
      const e = Math.abs(x - 78);
      let d = e > 20 ? 0.1 + (e - 20) * 0.014 : 0;
      if (x > 96) d += 0.12;
      if (y > 124) d += 0.08;
      return d;
    });
    poly([[63,17],[93,17],[88,31],[68,31]], (x, y) => (y < 22 ? 0.7 : 0.35), 1);
    path([[70,44],[69,139]], 1, 1);
    path([[86,44],[87,139]], 1, 1);
    path([[88,46],[89,138]], 1, 1, 2);
    ell(78, 123, 2.8, 2.8, 0.4, 1);
    ell(78, 134, 2.8, 2.8, 0.4, 1);
    for (const d of [-1, 1]) {
      const X = x => 78 + d * x;
      path([[X(30),34],[X(25),52],[X(27),70]], 1, 1);
      path([[X(28),92],[X(17),101]], 1, 1);
      path([[X(30),112],[X(22),116],[X(17),122]], 1, 1);
    }
    poly([[90,56],[107,55],[107,75],[99,80],[90,75]], (x, y) => (x > 103 ? 0.25 : 0.04), 1);
    path([[90,60],[107,59]], 1, 1);
    poly([[99,48],[103,48],[103,61],[101,63],[99,61]], (x) => (x < 101 ? 0.45 : 0.9), 1);
  });
  const tie = layer(() => {
    const silk = (x, y) => ((x + y) % 11 < 2 ? 0.08 : (x + y) % 11 < 3 ? 1 : x < 77 ? 0.68 : 0.9);
    poly([[74,40],[82,40],[90,101],[78,117],[66,101]], silk);
    path([[75,44],[69,100],[76,110]], 2, 1);
  });
  const collar = layer(() => {
    poly([[71,29],[85,29],[82,42],[74,42]], (x, y) => (x < 76 ? 0.45 : x < 80 ? 0.72 : 0.92));
    path([[75,31],[76,39]], 2, 1);
    for (const d of [-1, 1]) {
      poly(mir([[66,13],[79,29],[67,46],[55,24]], d), (x, y) => (d < 0 ? (y > 36 ? 0.12 : 0) : (y > 34 ? 0.28 : 0.1)));
      path(mir([[64,19],[74,30],[66,41],[58,25]], d), 1, 1, 2);
    }
  });
  function scene(f, T) {
    blit(armL, 0, 0, shift(y => 1.6 * Math.sin(T - 1.2) * Math.max(0, y - 60) / 70));
    blit(armR, 0, 0, shift(y => 1.6 * Math.sin(T - 2) * Math.max(0, y - 60) / 70));
    blit(body);
    blit(tie, 0, 0, shift(y => 6 * Math.sin(T) * Math.pow(Math.max(0, y - 40) / 77, 1.4)));
    blit(collar);
    twinkle(f, 10, 30, 30, 6);
    twinkle(f, 34, 126, 34, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_white_shirt_mono;
},
function(){
const cloth_yellow_raincoat_mono = (() => {
  // 黄色いレインコート　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const tone = (d, x, y) => (d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2);
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line = 2) {
    const idx = [], val = [];
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const d = fn(x, y);
        if (d === null) continue;
        const i = y * S + x;
        idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, line);
  }
  function poly(p, fn, line = 2) {
    let a = S, b = 0;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.ceil(a)); y <= Math.min(S - 2, Math.floor(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= Math.min(S - 2, Math.floor(xs[k + 1])); x++) {
          const d = typeof fn === "function" ? fn(x, y) : fn;
          if (d === null) continue;
          const i = y * S + x;
          idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line);
  }
  function smooth(p, n = 6) {
    const r = [], L = p.length;
    for (let i = 0; i < L; i++) {
      const b = p[i], c = p[(i + 1) % L];
      const a = b[2] ? b : p[(i + L - 1) % L], d = c[2] ? c : p[(i + 2) % L];
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)));
      }
    }
    return r;
  }
  function ell(cx, cy, rx, ry, fn, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v > 1) return null;
      return typeof fn === "function" ? fn(x, y, u, v) : fn;
    }, line);
  }
  function path(p, c = 1, w = 1, dash = 0) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(len * 1.6));
      for (let k = 0; k <= n; k++) {
        if (dash && Math.floor((run + len * k / n) / dash) & 1) continue;
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w <= 1) dot(x, y, c);
        else if (w === 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
        else { const o = disc((w - 1) / 2); for (let j = 0; j < o.length; j++) dot(x + o[j][0], y + o[j][1], c); }
      }
      run += len;
    }
  }
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const a = [];
    for (let i = 0; i < N; i++) if (g[i]) a.push(i, g[i]);
    g = prev;
    return Int32Array.from(a);
  }
  function blit(L, dx = 0, dy = 0, sx, sy) {
    for (let k = 0; k < L.length; k += 2) {
      const x = L[k] % S, y = (L[k] / S) | 0;
      const X = x + dx + (sx ? sx[y] : 0), Y = y + dy + (sy ? sy[x] : 0);
      if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = L[k + 1];
    }
  }
  function shift(fn) {
    const a = new Int8Array(S);
    for (let i = 0; i < S; i++) a[i] = Math.round(fn(i));
    return a;
  }

  const mir = (p, d) => p.map(q => [d < 0 ? q[0] : 156 - q[0], q[1], q[2]]);
  // 明るい黄色は薄い点描、右側ほど陰
  const oil = (x, y) => (x < 58 ? 0.04 : x < 92 ? 0.11 : x < 104 ? 0.24 : 0.46);
  function sleeve(d) {
    const X = x => (d < 0 ? x : 156 - x);
    poly(smooth(mir([[55,56,1],[41,65],[31,86],[24,111,1],[43,116,1],[48,96],[57,76,1]], d)), (x, y) => {
      const e = (d < 0 ? x : 156 - x) - (52 - (y - 56) * 0.48);
      return d < 0 ? (e < 6 ? 0 : e < 14 ? 0.1 : 0.4) : (e < 5 ? 0.22 : e < 13 ? 0.12 : 0.5);
    });
    path([[X(46),66],[X(39),80],[X(35),96]], 2, 2);
    path([[X(27),103],[X(45),108]], 1, 2);
    ell(X(39), 108, 2.6, 2.6, 0.8, 1);
    path([[X(35),86],[X(45),92]], 1, 1);
  }
  const armL = layer(() => sleeve(-1)), armR = layer(() => sleeve(1));
  const coat = layer(() => {
    poly(smooth([[62,52,1],[94,52,1],[108,59],[111,90],[121,137,1],[78,141],[35,137,1],[45,90],[48,59]]), oil);
    path([[52,72],[50,92],[44,128]], 1, 1);
    path([[55,74],[53,94],[48,126]], 2, 2);
    path([[104,74],[107,96],[112,130]], 1, 1);
    path([[64,116],[60,139]], 1, 1);
    path([[96,114],[101,139]], 1, 1);
    path([[38,132],[78,136],[118,132]], 1, 1, 3);
    path([[76,66],[76,140]], 1, 2);
    path([[88,68],[88,139]], 1, 1);
    for (const d of [-1, 1]) {
      poly(mir([[50,99],[70,99],[70,106],[60,111],[50,106]], d), d < 0 ? 0.22 : 0.4);
      path(mir([[52,110],[52,122],[55,125],[66,125],[69,122],[69,110]], d), 1, 1);
      ell(d < 0 ? 60 : 96, 104, 2.4, 2.4, 0.85, 1);
    }
    for (const y of [72, 87, 102, 117]) {
      ell(82, y, 4.4, 4.4, 1, 1);
      dot(80, y - 2, 2); dot(81, y - 2, 2); dot(80, y - 1, 2);
    }
  });
  const hood = layer(() => {
    poly(smooth([[78,11],[98,16],[109,31],[108,49],[95,59],[78,62],[61,59],[48,49],[47,31],[58,16]]), (x, y) => (x + y * 0.4 < 74 ? 0 : x - y * 0.2 > 90 ? 0.45 : 0.1));
    path([[78,13],[77,19]], 1, 1);
    ell(78, 39, 23, 21, (x, y, u, v) => (u + v > 0.3 ? 0.35 : 0.06), 1);
    ell(78, 40, 18, 17, (x, y, u, v) => (v < -0.25 ? 1 : v < 0.35 ? 0.85 : 0.68), 2);
    path([[66,48],[72,53],[78,54],[84,53],[90,48]], 2, 1);
    for (const d of [-1, 1]) {
      poly(mir([[58,55],[78,64],[69,74],[55,62]], d), d < 0 ? 0.06 : 0.3);
    }
    path([[52,30],[55,23],[61,18]], 2, 2);
  });
  function drop(x, y, r) {
    poly(smooth([[x, y - r * 2.1, 1], [x + r, y], [x + r * 0.6, y + r * 0.8], [x, y + r], [x - r * 0.6, y + r * 0.8], [x - r, y]], 5), 0.55, 2);
    dot(x - 1, y - 1, 2); dot(x - 1, y, 2);
  }
  function splash(x, y, k) {
    for (const d of [-1, 1]) {
      const X = x + d * (3 + k), Y = y - 3 - k * 1.6 + k * k * 0.45;
      path([[X, Y], [X + d, Y - 1]], 1, 3);
      dot(X, Y, 2);
    }
    path([[x, y - 5 - k], [x, y - 3 - k]], 1, 2);
  }
  function scene(f, T) {
    const sw = shift(y => 3 * Math.sin(T) * Math.pow(Math.max(0, y - 88) / 52, 1.5));
    blit(armL, 0, 0, shift(y => 1.5 * Math.sin(T - 0.8) * Math.max(0, y - 70) / 45));
    blit(armR, 0, 0, shift(y => 1.5 * Math.sin(T - 1.5) * Math.max(0, y - 70) / 45));
    blit(coat, 0, 0, sw);
    blit(hood);
    // 左右の余白に降る雨と、当たって弾けるしずく
    for (const [x, off, top, end] of [[20, 0, 18, 70], [36, 11, 16, 58], [122, 6, 16, 58], [137, 17, 20, 72]]) {
      const t = (f + off) % 24;
      if (t < 18) drop(x, Math.round(top + t * (end - top) / 18), 3.4);
      else splash(x, end + 2, t - 18);
    }
    for (const [x, y, at] of [[62, 16, 4], [98, 19, 28]]) {
      const t = (f - at + 48) % 48;
      if (t < 6) splash(x, y, t);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_yellow_raincoat_mono;
},
function(){
const cloth_winter_coat_navy_mono = (() => {
  // 紺のダッフルコート　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const tone = (d, x, y) => (d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2);
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line = 2) {
    const idx = [], val = [];
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const d = fn(x, y);
        if (d === null) continue;
        const i = y * S + x;
        idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, line);
  }
  function poly(p, fn, line = 2) {
    let a = S, b = 0;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.ceil(a)); y <= Math.min(S - 2, Math.floor(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= Math.min(S - 2, Math.floor(xs[k + 1])); x++) {
          const d = typeof fn === "function" ? fn(x, y) : fn;
          if (d === null) continue;
          const i = y * S + x;
          idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line);
  }
  function smooth(p, n = 6) {
    const r = [], L = p.length;
    for (let i = 0; i < L; i++) {
      const b = p[i], c = p[(i + 1) % L];
      const a = b[2] ? b : p[(i + L - 1) % L], d = c[2] ? c : p[(i + 2) % L];
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)));
      }
    }
    return r;
  }
  function ell(cx, cy, rx, ry, fn, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v > 1) return null;
      return typeof fn === "function" ? fn(x, y, u, v) : fn;
    }, line);
  }
  function path(p, c = 1, w = 1, dash = 0) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(len * 1.6));
      for (let k = 0; k <= n; k++) {
        if (dash && Math.floor((run + len * k / n) / dash) & 1) continue;
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w <= 1) dot(x, y, c);
        else if (w === 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
        else { const o = disc((w - 1) / 2); for (let j = 0; j < o.length; j++) dot(x + o[j][0], y + o[j][1], c); }
      }
      run += len;
    }
  }
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const a = [];
    for (let i = 0; i < N; i++) if (g[i]) a.push(i, g[i]);
    g = prev;
    return Int32Array.from(a);
  }
  function blit(L, dx = 0, dy = 0, sx, sy) {
    for (let k = 0; k < L.length; k += 2) {
      const x = L[k] % S, y = (L[k] / S) | 0;
      const X = x + dx + (sx ? sx[y] : 0), Y = y + dy + (sy ? sy[x] : 0);
      if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = L[k + 1];
    }
  }
  function shift(fn) {
    const a = new Int8Array(S);
    for (let i = 0; i < S; i++) a[i] = Math.round(fn(i));
    return a;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const mir = (p, d) => p.map(q => [d < 0 ? q[0] : 156 - q[0], q[1], q[2]]);
  // 厚手ウール：濃い網点に白い毛羽を散らす
  const wool = base => (x, y) => (hash(x, y) > 0.94 ? 0.3 : base);
  function sleeve(d) {
    const X = x => (d < 0 ? x : 156 - x);
    poly(smooth(mir([[50,40,1],[36,51],[27,78],[20,113,1],[41,119,1],[46,95],[55,68,1]], d)), wool(d < 0 ? 0.72 : 0.88));
    path([[X(46),45],[X(36),54],[X(30),76],[X(25),102]], 2, d < 0 ? 2 : 1);
    path([[X(48),58],[X(42),76],[X(38),96]], 2, 1, 3);
    poly(mir([[21,100],[44,106],[43,113],[20,107]], d), d < 0 ? 0.4 : 0.55, 1);
    ell(X(38), 108, 2.8, 2.8, 0.1, 1);
  }
  const armL = layer(() => sleeve(-1)), armR = layer(() => sleeve(1));
  const hood = layer(() => {
    poly(smooth([[78,10],[101,15],[115,31],[113,49],[96,54],[60,54],[43,49],[41,31],[55,15]]), (x, y) => wool(x + y < 90 ? 0.6 : x > 98 ? 0.9 : 0.75)(x, y));
    ell(78, 31, 24, 14, (x, y, u, v) => (v < 0 ? 1 : 0.88), 2);
    path([[48,44],[46,32],[58,19],[78,14],[98,19],[110,32],[108,44]], 2, 2, 4);
  });
  const coat = layer(() => {
    poly(smooth([[60,35,1],[96,35,1],[111,42],[113,66],[110,94],[118,139,1],[78,142],[38,139,1],[46,94],[43,66],[45,42]]), (x, y) => wool(x < 62 ? 0.7 : x < 96 ? 0.8 : 0.9)(x, y));
    // 肩のヨークと縫い目
    path([[46,60],[62,66],[78,68],[94,66],[110,60]], 1, 3);
    path([[46,57],[62,63],[78,65],[94,63],[110,57]], 2, 1, 3);
    path([[87,68],[89,140]], 1, 3);
    path([[89,70],[91,139]], 2, 1);
    path([[43,134],[78,138],[113,134]], 2, 1, 3);
    for (const d of [-1, 1]) {
      path(mir([[48,116],[50,134],[68,135],[70,116]], d), 2, 1, 3);
      poly(mir([[46,108],[71,108],[71,117],[59,122],[46,117]], d), d < 0 ? 0.55 : 0.75, 1);
      path(mir([[49,111],[68,111]], d), 2, 1, 2);
      ell(d < 0 ? 59 : 97, 117, 2.5, 2.5, 0.05, 1);
    }
    for (const y of [76, 91]) toggle(y);
  });
  function toggle(y) {
    for (const d of [-1, 1]) poly([[78 + d * 24, y - 6],[78 + d * 16, y - 1],[78 + d * 24, y + 6],[78 + d * 29, y]], (x, yy) => ((x + yy) % 4 === 0 ? 0.8 : 0.2), 1);
    path([[58,y],[72,y - 3],[84,y]], 1, 5);
    path([[58,y],[72,y - 3],[84,y]], 2, 2);
    path([[100,y],[88,y + 3],[76,y + 1]], 1, 5);
    path([[100,y],[88,y + 3],[76,y + 1]], 2, 2);
    poly(smooth([[69,y - 1],[74,y - 4],[87,y - 3],[93,y + 1],[87,y + 4],[74,y + 3]], 5), (x, yy) => (yy < y - 1 ? 0 : yy > y + 1 ? 0.55 : 0.2), 2);
    path([[78,y - 3],[79,y + 3]], 1, 1);
    path([[83,y - 3],[84,y + 3]], 1, 1);
  }
  const collar = layer(() => {
    for (const d of [-1, 1]) {
      poly(mir([[59,33],[79,56],[66,63],[51,40]], d), (x, y) => wool(d < 0 ? 0.48 : 0.66)(x, y));
      path(mir([[60,38],[75,56],[66,59],[55,41]], d), 2, 1, 3);
    }
  });
  function scene(f, T) {
    // 冬の風に舞う雪
    for (const [x, off] of [[18, 0], [34, 26], [124, 38], [138, 14]]) {
      const t = (f + off) % 48;
      spark(x + Math.round(4 * Math.sin(T * 2 + off)), 14 + Math.round(t * 2.6), t % 12 < 6 ? 2 : 1);
    }
    blit(hood, 0, 0, shift(y => 2.4 * Math.sin(T) * Math.max(0, 54 - y) / 44));
    blit(armL, 0, 0, shift(y => 1.8 * Math.sin(T - 0.9) * Math.max(0, y - 56) / 60));
    blit(armR, 0, 0, shift(y => 1.8 * Math.sin(T - 1.6) * Math.max(0, y - 56) / 60));
    blit(coat, 0, 0, shift(y => 2.6 * Math.sin(T - 1) * Math.pow(Math.max(0, y - 100) / 40, 1.4)));
    blit(collar);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_winter_coat_navy_mono;
},
function(){
const cloth_summer_dress_mono = (() => {
  // 水色のワンピース　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const tone = (d, x, y) => (d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2);
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line = 2) {
    const idx = [], val = [];
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const d = fn(x, y);
        if (d === null) continue;
        const i = y * S + x;
        idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, line);
  }
  function poly(p, fn, line = 2) {
    let a = S, b = 0;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.ceil(a)); y <= Math.min(S - 2, Math.floor(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= Math.min(S - 2, Math.floor(xs[k + 1])); x++) {
          const d = typeof fn === "function" ? fn(x, y) : fn;
          if (d === null) continue;
          const i = y * S + x;
          idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line);
  }
  function smooth(p, n = 6) {
    const r = [], L = p.length;
    for (let i = 0; i < L; i++) {
      const b = p[i], c = p[(i + 1) % L];
      const a = b[2] ? b : p[(i + L - 1) % L], d = c[2] ? c : p[(i + 2) % L];
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)));
      }
    }
    return r;
  }
  function ell(cx, cy, rx, ry, fn, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v > 1) return null;
      return typeof fn === "function" ? fn(x, y, u, v) : fn;
    }, line);
  }
  function path(p, c = 1, w = 1, dash = 0) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(len * 1.6));
      for (let k = 0; k <= n; k++) {
        if (dash && Math.floor((run + len * k / n) / dash) & 1) continue;
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w <= 1) dot(x, y, c);
        else if (w === 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
        else { const o = disc((w - 1) / 2); for (let j = 0; j < o.length; j++) dot(x + o[j][0], y + o[j][1], c); }
      }
      run += len;
    }
  }
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const a = [];
    for (let i = 0; i < N; i++) if (g[i]) a.push(i, g[i]);
    g = prev;
    return Int32Array.from(a);
  }
  function blit(L, dx = 0, dy = 0, sx, sy) {
    for (let k = 0; k < L.length; k += 2) {
      const x = L[k] % S, y = (L[k] / S) | 0;
      const X = x + dx + (sx ? sx[y] : 0), Y = y + dy + (sy ? sy[x] : 0);
      if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = L[k + 1];
    }
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }

  const mir = (p, d) => p.map(q => [d < 0 ? q[0] : 156 - q[0], q[1], q[2]]);
  const top = layer(() => {
    poly(smooth([[63,22,1],[70,19,1],[78,31],[86,19,1],[93,22,1],[97,40],[92,66,1],[64,66,1],[59,40]]), (x, y) => (x < 68 ? 0.14 : x > 88 ? 0.42 : y > 52 && Math.abs(x - 78) < 9 ? 0.3 : 0.22));
    path([[70,30],[72,46],[70,59]], 1, 1);
    path([[86,30],[84,46],[86,59]], 1, 1);
    path([[70,20],[73,28],[78,32],[83,28],[86,20]], 1, 5);
    path([[70,20],[73,28],[78,32],[83,28],[86,20]], 2, 3);
    for (const d of [-1, 1]) {
      poly(smooth(mir([[64,21,1],[50,22],[39,32],[36,48,1],[49,55,1],[59,46],[62,32,1]], d)), (x, y) => (d < 0 ? (x < 48 && y < 36 ? 0 : 0.2) : x > 112 ? 0.46 : 0.3));
      path(mir([[58,23],[49,30],[45,40]], d), 1, 1);
      path(mir([[61,28],[56,36],[54,44]], d), 1, 1);
      path(mir([[38,44],[50,51]], d), 1, 3);
      path(mir([[38,44],[50,51]], d), 2, 1);
    }
  });
  function skirt(f, T) {
    const hemP = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const x = 134 - u * 112 + 4 * Math.sin(T - u * 4) ;
      const y = 128 + 5 * Math.abs(Math.sin(u * Math.PI * 7)) - 7 * Math.pow(Math.abs(u - 0.5) * 2, 2) + 2.2 * Math.sin(2 * T - u * 11);
      hemP.push([x, y]);
    }
    const shape = [[65,67],[91,67],[104,83],[119,105]].concat(hemP, [[37,105],[52,83]]);
    poly(shape, (x, y) => {
      const a = Math.atan2(x - 78, y - 36);
      const s = Math.sin(a * 17 + 0.9 * Math.sin(T - a * 3) * (y - 66) / 64);
      let d = s > 0.55 ? 0.5 : s < -0.6 ? 0.06 : 0.24;
      if (x > 104) d += 0.12;
      return y < 72 ? d + 0.2 : d;
    });
    // 裾の白いステッチと折り目
    path(hemP.map(q => [q[0] + (q[0] < 78 ? 2 : -2), q[1] - 7]), 1, 4);
    path(hemP.map(q => [q[0] + (q[0] < 78 ? 2 : -2), q[1] - 7]), 2, 2);
    for (const [x0, x1, ph] of [[69, 45, 0], [78, 76, 1.4], [87, 110, 2.6]]) {
      const w = 3 * Math.sin(T - ph);
      path([[x0, 74],[(x0 + x1) / 2 + w * 0.4, 96],[x1 + w, 118]], 1, 1);
    }
  }
  function scene(f, T) {
    skirt(f, T);
    blit(top);
    poly([[63,61],[93,61],[93,71],[63,71]], (x, y) => (y > 68 ? 0.22 : 0), 2);
    const s = Math.sin(T - 0.7);
    for (const d of [-1, 1]) {
      const k = 3.5 * s + d * 1.5 * Math.sin(2 * T);
      poly(smooth([[78 + d * 2, 67, 1],[78 + d * 7 + k * 0.4, 81],[78 + d * 9 + k, 99, 1],[78 + d * 13 + k, 94, 1],[78 + d * 17 + k, 98, 1],[78 + d * 13 + k * 0.4, 80],[78 + d * 7, 66, 1]], 5), d < 0 ? 0.02 : 0.16);
      path([[78 + d * 6, 71],[78 + d * 11 + k * 0.6, 90]], 1, 1);
      poly(smooth([[78 + d * 2, 64],[78 + d * 12, 55],[78 + d * 22, 57],[78 + d * 22, 72],[78 + d * 12, 74]], 6), (x) => (Math.abs(x - 78) < 9 ? 0.35 : d < 0 ? 0.02 : 0.14));
      path([[78 + d * 5, 65],[78 + d * 15, 62]], 1, 1);
      path([[78 + d * 5, 67],[78 + d * 14, 69]], 1, 1);
    }
    ell(78, 66, 5.4, 5.4, (x, y, u, v) => (u + v > 0.3 ? 0.35 : 0), 2);
    twinkle(f, 8, 30, 36, 6);
    twinkle(f, 32, 128, 66, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_summer_dress_mono;
},
function(){
const cloth_shorts_beige_mono = (() => {
  // ベージュの短パン　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const tone = (d, x, y) => (d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2);
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line = 2) {
    const idx = [], val = [];
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const d = fn(x, y);
        if (d === null) continue;
        const i = y * S + x;
        idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, line);
  }
  function poly(p, fn, line = 2) {
    let a = S, b = 0;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.ceil(a)); y <= Math.min(S - 2, Math.floor(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= Math.min(S - 2, Math.floor(xs[k + 1])); x++) {
          const d = typeof fn === "function" ? fn(x, y) : fn;
          if (d === null) continue;
          const i = y * S + x;
          idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line);
  }
  function smooth(p, n = 6) {
    const r = [], L = p.length;
    for (let i = 0; i < L; i++) {
      const b = p[i], c = p[(i + 1) % L];
      const a = b[2] ? b : p[(i + L - 1) % L], d = c[2] ? c : p[(i + 2) % L];
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)));
      }
    }
    return r;
  }
  function ell(cx, cy, rx, ry, fn, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v > 1) return null;
      return typeof fn === "function" ? fn(x, y, u, v) : fn;
    }, line);
  }
  function path(p, c = 1, w = 1, dash = 0) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(len * 1.6));
      for (let k = 0; k <= n; k++) {
        if (dash && Math.floor((run + len * k / n) / dash) & 1) continue;
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w <= 1) dot(x, y, c);
        else if (w === 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
        else { const o = disc((w - 1) / 2); for (let j = 0; j < o.length; j++) dot(x + o[j][0], y + o[j][1], c); }
      }
      run += len;
    }
  }
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const a = [];
    for (let i = 0; i < N; i++) if (g[i]) a.push(i, g[i]);
    g = prev;
    return Int32Array.from(a);
  }
  function blit(L, dx = 0, dy = 0, sx, sy) {
    for (let k = 0; k < L.length; k += 2) {
      const x = L[k] % S, y = (L[k] / S) | 0;
      const X = x + dx + (sx ? sx[y] : 0), Y = y + dy + (sy ? sy[x] : 0);
      if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = L[k + 1];
    }
  }
  function shift(fn) {
    const a = new Int8Array(S);
    for (let i = 0; i < S; i++) a[i] = Math.round(fn(i));
    return a;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }

  const mir = (p, d) => p.map(q => [d < 0 ? q[0] : 156 - q[0], q[1], q[2]]);
  // 綾織りの筋を薄く入れたベージュ
  const twill = base => (x, y) => ((x + y) % 6 === 0 ? base + 0.3 : base);
  function leg(d) {
    const X = x => (d < 0 ? x : 156 - x);
    poly(smooth(mir([[33,37,1],[79,37,1],[79,62],[77,74],[72,134,1],[22,128,1],[27,80],[30,50]], d)), (x, y) => {
      const e = d < 0 ? x : 156 - x;
      return twill(d < 0 ? (e < 40 ? 0.03 : e < 66 ? 0.13 : 0.3) : (e < 36 ? 0.3 : e < 62 ? 0.17 : 0.34))(x, y);
    });
    path([[X(34),42],[X(46),54],[X(52),42]], 1, 2);
    path([[X(35),47],[X(46),58],[X(55),43]], 1, 1, 2);
    path([[X(77),78],[X(66),68],[X(56),66]], 1, 1);
    path([[X(75),84],[X(62),80]], 1, 1);
    poly(mir([[25,81],[52,85],[50,112],[46,115],[23,110]], d), twill(d < 0 ? 0.05 : 0.24), 2);
    path(mir([[38,90],[36,112]], d), 1, 1);
    poly(mir([[23,76],[54,80],[53,91],[38,94],[22,87]], d), twill(d < 0 ? 0.16 : 0.34), 2);
    path(mir([[25,79],[51,83]], d), 1, 1, 2);
    ell(X(38), 88, 2.8, 2.8, 0.75, 1);
    poly(mir([[22,117],[73,123],[72,136],[21,130]], d), twill(d < 0 ? 0.06 : 0.22), 2);
    path(mir([[25,121],[70,126]], d), 1, 1, 3);
  }
  const legL = layer(() => leg(-1)), legR = layer(() => leg(1));
  const waist = layer(() => {
    poly([[35,20],[121,20],[124,41],[32,41]], twill(0.14));
    poly([[33,25],[123,25],[124,37],[32,37]], (x, y) => (y < 28 ? 0.7 : 0.9), 1);
    path([[34,28],[122,28]], 2, 1, 3);
    path([[34,34],[122,34]], 2, 1, 3);
    for (const x of [42, 58, 96, 112]) poly([[x,22],[x + 5,22],[x + 5,40],[x,40]], x < 70 ? 0.06 : 0.24, 1);
    poly([[69,23],[87,23],[87,39],[69,39]], (x, y) => (x + y < 104 ? 0 : 0.32), 2);
    poly([[73,27],[83,27],[83,35],[73,35]], 0.88, 1);
    path([[73,31],[81,31]], 2, 2);
  });
  function scene(f, T) {
    blit(legL, 0, 0, shift(y => 2.6 * Math.sin(2 * T) * Math.pow(Math.max(0, y - 70) / 66, 1.5)));
    blit(legR, 0, 0, shift(y => 2.6 * Math.sin(2 * T - 1.3) * Math.pow(Math.max(0, y - 70) / 66, 1.5)));
    blit(waist);
    path([[78,42],[78,76]], 1, 2);
    path([[85,42],[85,64],[83,70],[79,73]], 1, 1, 2);
    twinkle(f, 12, 72, 25, 5);
    twinkle(f, 36, 20, 56, 5);
    twinkle(f, 2, 136, 62, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_shorts_beige_mono;
},
function(){
const cloth_red_scarf_knit_mono = (() => {
  // 赤いチェックマフラー　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const tone = (d, x, y) => (d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2);
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function poly(p, fn, line = 2) {
    let a = S, b = 0;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.ceil(a)); y <= Math.min(S - 2, Math.floor(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= Math.min(S - 2, Math.floor(xs[k + 1])); x++) {
          const d = typeof fn === "function" ? fn(x, y) : fn;
          if (d === null) continue;
          const i = y * S + x;
          idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line);
  }
  function smooth(p, n = 6) {
    const r = [], L = p.length;
    for (let i = 0; i < L; i++) {
      const b = p[i], c = p[(i + 1) % L];
      const a = b[2] ? b : p[(i + L - 1) % L], d = c[2] ? c : p[(i + 2) % L];
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)));
      }
    }
    return r;
  }
  function path(p, c = 1, w = 1, dash = 0) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(len * 1.6));
      for (let k = 0; k <= n; k++) {
        if (dash && Math.floor((run + len * k / n) / dash) & 1) continue;
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w <= 1) dot(x, y, c);
        else if (w === 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
        else { const o = disc((w - 1) / 2); for (let j = 0; j < o.length; j++) dot(x + o[j][0], y + o[j][1], c); }
      }
      run += len;
    }
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const a = [];
    for (let i = 0; i < N; i++) if (g[i]) a.push(i, g[i]);
    g = prev;
    return Int32Array.from(a);
  }
  function blit(L, dx = 0, dy = 0, sx, sy) {
    for (let k = 0; k < L.length; k += 2) {
      const x = L[k] % S, y = (L[k] / S) | 0;
      const X = x + dx + (sx ? sx[y] : 0), Y = y + dy + (sy ? sy[x] : 0);
      if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = L[k + 1];
    }
  }
  function shift(fn) {
    const a = new Int8Array(S);
    for (let i = 0; i < S; i++) a[i] = Math.round(fn(i));
    return a;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }

  // タータン：太い黒帯の交差と細い白糸
  function plaid(u, v, sh) {
    const a = ((Math.floor(u) % 18) + 18) % 18, b = ((Math.floor(v) % 18) + 18) % 18;
    const d = (a < 7 ? 1 : 0) + (b < 7 ? 1 : 0);
    if (a === 12 || b === 12) return d ? 0.4 : 0.02;
    return d === 2 ? 1 : d === 1 ? 0.74 + sh : 0.4 + sh;
  }
  const tailR = layer(() => {
    poly(smooth([[78,60,1],[104,52,1],[108,78],[120,116,1],[91,124,1],[86,94]]), (x, y) => plaid(x - (y - 56) * 0.24, y + (x - 90) * 0.24, y < 78 ? 0.22 : x > 104 ? 0.14 : -0.02));
    path([[94,74],[99,96],[108,114]], 1, 1);
  });
  const tailL = layer(() => {
    poly(smooth([[46,54,1],[76,62,1],[72,96],[70,130,1],[37,125,1],[42,90]]), (x, y) => plaid(x + (y - 56) * 0.08, y, y < 78 ? 0.22 : x > 62 ? 0.1 : -0.06));
    path([[52,72],[49,96],[45,122]], 1, 1);
    path([[64,78],[62,102],[61,124]], 1, 1);
  });
  const loop = layer(() => {
    // 首の後ろ側の輪
    const hole = smooth([[57,28],[68,22],[88,22],[100,29],[92,40],[76,44],[62,38]]);
    poly(smooth([[34,34],[44,19],[66,12],[94,13],[114,22],[122,38],[114,52],[94,60],[64,60],[42,50]]), (x, y) => {
      if (inside(hole, x, y)) return null;
      const a = Math.atan2((y - 34) / 22, (x - 78) / 44);
      return plaid(a * 34, Math.hypot((x - 78) / 1.6, y - 32) + 4, 0.2);
    });
    // 内側に見える奥の布
    poly(smooth([[59,28,1],[68,23],[88,23],[99,29,1],[88,31],[72,30]]), (x) => (x % 3 === 0 ? 1 : 0.82), 1);
    path([[44,30],[52,20],[66,16],[80,15]], 2, 2);
    path([[56,22],[48,32],[50,42]], 1, 2);
    path([[102,22],[110,32],[108,44]], 1, 2);
  });
  const wrap = layer(() => {
    // 手前で斜めに巻き重なる一周
    poly(smooth([[33,35],[48,39],[68,47],[94,48],[120,34],[123,47],[112,62],[92,72],[68,71],[46,61],[35,49]]), (x, y) => plaid(x + y * 0.5 + 3, y - x * 0.32 + 6, y > 62 ? 0.08 : y < 52 ? -0.24 : -0.14));
    path([[38,40],[54,49],[72,56],[92,57],[108,50],[119,40]], 1, 3);
    path([[39,37],[54,45],[72,52],[91,53],[106,47],[118,37]], 2, 1);
    path([[39,45],[54,55],[72,62],[93,63],[108,56]], 1, 1);
    path([[62,70],[72,62],[76,54]], 1, 2);
  });
  function fringe(x0, y0, x1, y1, n, T, ph) {
    for (let i = 0; i < n; i++) {
      const x = x0 + (x1 - x0) * i / (n - 1), y = y0 + (y1 - y0) * i / (n - 1);
      const w = 2.8 * Math.sin(T - ph - i * 0.55);
      const p = [[x, y - 1],[x + w * 0.4, y + 7],[x + w, y + 13 + (i & 1)]];
      path(p, 1, 5);
      if (i & 1) path(p, 2, 1); else path([p[0], p[1]], 2, 3);
    }
  }
  function scene(f, T) {
    const sx = shift(y => 4.2 * Math.sin(T - (y - 56) * 0.035) * Math.pow(Math.max(0, y - 66) / 64, 1.2));
    const sr = shift(y => 4.2 * Math.sin(T - 1.4 - (y - 56) * 0.035) * Math.pow(Math.max(0, y - 66) / 58, 1.2));
    fringe(94 + sr[122], 123, 117 + sr[118], 117, 5, T, 2.2);
    blit(tailR, 0, 0, sr);
    fringe(40 + sx[125], 126, 67 + sx[129], 130, 6, T, 0.8);
    blit(tailL, 0, 0, sx);
    blit(loop);
    blit(wrap);
    twinkle(f, 14, 24, 76, 6);
    twinkle(f, 38, 132, 22, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_red_scarf_knit_mono;
},
function(){
const cloth_blue_sneakers_mono = (() => {
  // 青いスニーカー　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const tone = (d, x, y) => (d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2);
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line = 2) {
    const idx = [], val = [];
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const d = fn(x, y);
        if (d === null) continue;
        const i = y * S + x;
        idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, line);
  }
  function poly(p, fn, line = 2) {
    let a = S, b = 0;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.ceil(a)); y <= Math.min(S - 2, Math.floor(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= Math.min(S - 2, Math.floor(xs[k + 1])); x++) {
          const d = typeof fn === "function" ? fn(x, y) : fn;
          if (d === null) continue;
          const i = y * S + x;
          idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line);
  }
  function smooth(p, n = 6) {
    const r = [], L = p.length;
    for (let i = 0; i < L; i++) {
      const b = p[i], c = p[(i + 1) % L];
      const a = b[2] ? b : p[(i + L - 1) % L], d = c[2] ? c : p[(i + 2) % L];
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)));
      }
    }
    return r;
  }
  function ell(cx, cy, rx, ry, fn, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      if (u * u + v * v > 1) return null;
      return typeof fn === "function" ? fn(x, y, u, v) : fn;
    }, line);
  }
  function path(p, c = 1, w = 1, dash = 0) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(len * 1.6));
      for (let k = 0; k <= n; k++) {
        if (dash && Math.floor((run + len * k / n) / dash) & 1) continue;
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w <= 1) dot(x, y, c);
        else if (w === 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
        else { const o = disc((w - 1) / 2); for (let j = 0; j < o.length; j++) dot(x + o[j][0], y + o[j][1], c); }
      }
      run += len;
    }
  }
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const a = [];
    for (let i = 0; i < N; i++) if (g[i]) a.push(i, g[i]);
    g = prev;
    return Int32Array.from(a);
  }
  function blit(L, dx = 0, dy = 0, sx, sy) {
    for (let k = 0; k < L.length; k += 2) {
      const x = L[k] % S, y = (L[k] / S) | 0;
      const X = x + dx + (sx ? sx[y] : 0), Y = y + dy + (sy ? sy[x] : 0);
      if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = L[k + 1];
    }
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }

  // 靴の部品は靴内の座標（つま先が左）で指定する
  const P = pts => pts.map(q => [q[0] + 14, q[1] + 27, q[2]]);
  const shoe = layer(() => {
    poly(P([[5,47],[97,44],[98,49],[91,56],[16,56],[6,52]]), (x) => ((x - 14) % 9 < 2 ? 0.45 : 0.92), 2);
    poly(smooth(P([[3,40,1],[22,42],[60,42],[86,36],[100,35,1],[99,46],[92,50],[14,51],[4,47]]), 5), (x, y) => (y - 27 > 47 ? 0.22 : 0.02), 2);
    path(P([[9,47],[36,48],[64,47],[96,42]]), 1, 1, 3);
    poly(smooth(P([[3,41,1],[6,31],[18,25],[36,19],[50,7],[59,4],[66,9],[76,14],[86,8],[96,8],[100,20],[100,36,1],[86,37],[60,43],[22,43]])), (x, y) => {
      if (x % 3 === 0 && y % 3 === 0) return 0;
      return y - 27 < 17 ? 0.52 : y - 27 > 34 ? 0.86 : 0.68;
    });
    poly(smooth(P([[3,41,1],[6,31],[18,25],[27,28],[23,37],[15,42,1]])), 0.9, 1);
    path(P([[8,34],[17,29],[23,30],[20,36],[14,40]]), 2, 1, 2);
    poly(smooth(P([[82,13],[96,10],[100,22],[100,36,1],[82,39],[77,28]])), 0.88, 1);
    path(P([[85,17],[94,15],[96,32],[84,35]]), 2, 1, 2);
    // 波形の白いライン
    path(P([[25,39],[38,30],[50,27],[57,34],[68,33],[86,21]]), 1, 8);
    path(P([[25,39],[38,30],[50,27],[57,34],[68,33],[86,21]]), 2, 4);
    // はき口のパッド
    path(P([[62,8],[69,13],[78,16],[87,11],[96,10]]), 1, 6);
    path(P([[62,8],[69,13],[78,16],[87,11],[96,10]]), 2, 2);
    poly(smooth(P([[42,13],[50,1],[61,3],[64,9],[55,18]]), 5), (x, y) => (x - 14 > 56 ? 0.3 : 0.06), 2);
    for (let k = 0; k < 4; k++) {
      const a = P([[36 + k * 6, 19 - k * 3.6]])[0], b = P([[46 + k * 6, 26 - k * 3.6]])[0];
      path([a, b], 1, 5);
      path([a, b], 2, 2);
    }
    for (const loop of [[[58,7],[50,-3],[44,-1],[47,5],[58,8]], [[58,7],[66,-4],[73,-2],[69,5],[59,9]]]) {
      path(P(loop), 1, 5);
      path(P(loop), 2, 2);
    }
    path(P([[58,8],[53,17]]), 1, 4);
    path(P([[58,8],[53,17]]), 2, 2);
    ell(72, 35, 2.8, 2.8, 0.05, 1);
  });
  function puff(x, y, t) {
    for (const d of [-1, 1]) {
      const X = x + d * (2 + t * 1.7), r = t < 3 ? 3.2 : 2.2;
      ell(X, y - t * 0.8, r, r * 0.8, 0.05, 1);
    }
  }
  function scene(f) {
    const jump = k => {
      const t = (f + k) % 24;
      return t < 12 ? -Math.round(9 * Math.sin(Math.PI * t / 12)) : t === 12 || t === 13 ? 1 : 0;
    };
    const landed = k => (f + k) % 24 - 12;
    for (const [dx, dy, k] of [[0, 0, 0], [28, 59, 12]]) {
      const j = jump(k);
      // 地面の影は浮くほど小さくなる
      const w = 40 + Math.min(0, j) * 1.6;
      ell(66 + dx, 85 + dy, w, 2.6, (x, y) => ((x + y) & 1 ? 0.99 : 0.01), 0);
      blit(shoe, dx, dy + j);
      const t = landed(k);
      if (t >= 0 && t < 6) {
        puff(21 + dx, 82 + dy, t);
        if (dx === 0 || t < 4) puff(110 + dx, 80 + dy, t);
      }
    }
    twinkle(f, 6, 130, 32, 6);
    twinkle(f, 30, 24, 108, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_blue_sneakers_mono;
},
function(){
const cloth_wool_gloves_mono = (() => {
  // 灰色の毛糸手袋　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const tone = (d, x, y) => (d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2);
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line = 2) {
    const idx = [], val = [];
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const d = fn(x, y);
        if (d === null) continue;
        const i = y * S + x;
        idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, line);
  }
  function poly(p, fn, line = 2) {
    let a = S, b = 0;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.ceil(a)); y <= Math.min(S - 2, Math.floor(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= Math.min(S - 2, Math.floor(xs[k + 1])); x++) {
          const d = typeof fn === "function" ? fn(x, y) : fn;
          if (d === null) continue;
          const i = y * S + x;
          idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line);
  }
  function smooth(p, n = 6) {
    const r = [], L = p.length;
    for (let i = 0; i < L; i++) {
      const b = p[i], c = p[(i + 1) % L];
      const a = b[2] ? b : p[(i + L - 1) % L], d = c[2] ? c : p[(i + 2) % L];
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)));
      }
    }
    return r;
  }
  function path(p, c = 1, w = 1, dash = 0) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(len * 1.6));
      for (let k = 0; k <= n; k++) {
        if (dash && Math.floor((run + len * k / n) / dash) & 1) continue;
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w <= 1) dot(x, y, c);
        else if (w === 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
        else { const o = disc((w - 1) / 2); for (let j = 0; j < o.length; j++) dot(x + o[j][0], y + o[j][1], c); }
      }
      run += len;
    }
  }
  function group(fn, line = 2) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line);
  }
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const a = [];
    for (let i = 0; i < N; i++) if (g[i]) a.push(i, g[i]);
    g = prev;
    return Int32Array.from(a);
  }
  function blit(L, dx = 0, dy = 0, sx, sy) {
    for (let k = 0; k < L.length; k += 2) {
      const x = L[k] % S, y = (L[k] / S) | 0;
      const X = x + dx + (sx ? sx[y] : 0), Y = y + dy + (sy ? sy[x] : 0);
      if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = L[k + 1];
    }
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }

  function capsule(x0, y0, x1, y1, r, fn) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L));
      return Math.hypot(x - x0 - ax * t, y - y0 - ay * t) <= r ? fn(x, y) : null;
    }, 0);
  }
  // 明るい灰色のメリヤス編み
  const wool = (side) => (x, y) => {
    const a = x % 4, b = y % 4;
    const v = (b === 0 && a === 0) || (b === 1 && (a === 1 || a === 3)) || (b === 2 && a === 2);
    return v ? 1 : side(x, y);
  };
  function glove(d, T) {
    const X = x => (d < 0 ? x : 156 - x);
    // 指：小指・薬指・中指・人さし指・親指（付け根, 先, 太さ）
    const F = [[29,76,20,44,6.6], [38,72,33,27,7], [48,72,47,19,7.2], [57,74,60,30,6.8], [55,102,68,70,7.4]]
      .map((q, k) => {
        const w = Math.sin(2 * T - k * 0.85) * (k === 4 ? 1 : 3.4);
        return [X(q[0]), q[1], X(q[2]) + w, q[3] + Math.abs(w) * 0.35, q[4]];
      });
    const side = x => {
      const e = d < 0 ? x : 156 - x;
      return d < 0 ? (e < 30 ? 0.02 : e < 54 ? 0.1 : 0.3) : (e < 30 ? 0.34 : e < 54 ? 0.17 : 0.06);
    };
    group(() => {
      for (const q of F) capsule(q[0], q[1], q[2], q[3], q[4], wool(side));
      poly(smooth([[X(23),72],[X(36),65],[X(58),69],[X(63),91],[X(60),113],[X(27),113],[X(22),93]]), wool(side), 0);
    });
    // 指の境目
    for (let k = 0; k < 3; k++) {
      const a = F[k], b = F[k + 1];
      const x0 = (a[0] + b[0]) / 2, y0 = (a[1] + b[1]) / 2;
      const x1 = (a[0] + (a[2] - a[0]) * 0.74 + b[0] + (b[2] - b[0]) * 0.74) / 2;
      const y1 = (a[1] + (a[3] - a[1]) * 0.74 + b[1] + (b[3] - b[1]) * 0.74) / 2;
      path([[x0, y0 + 2], [x1, y1]], 1, 3);
    }
    path([[X(57),84],[X(54),93],[X(55),104]], 1, 2);
    path([[X(27),83],[X(32),98],[X(33),108]], 1, 1, 3);
  }
  function cuff(d) {
    const X = x => (d < 0 ? x : 156 - x);
    poly([[X(26),109],[X(61),109],[X(60),140],[X(27),140]], (x, y) => {
      const stripe = (y >= 117 && y < 124) || (y >= 129 && y < 136);
      if (stripe) return x % 4 === 0 ? 1 : x % 4 === 2 ? 0.7 : 0.94;
      return x % 4 === 0 ? 0.6 : 0;
    });
    path([[X(27),111],[X(60),111]], 1, 2);
  }
  const cuffs = layer(() => { cuff(-1); cuff(1); });
  function scene(f, T) {
    glove(-1, T);
    glove(1, T);
    blit(cuffs);
    twinkle(f, 10, 78, 40, 6);
    twinkle(f, 34, 18, 26, 5);
    twinkle(f, 22, 140, 98, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_wool_gloves_mono;
},
function(){
const cloth_beret_red_mono = (() => {
  // 赤いベレー帽　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const tone = (d, x, y) => (d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2);
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function poly(p, fn, line = 2) {
    let a = S, b = 0;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.ceil(a)); y <= Math.min(S - 2, Math.floor(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= Math.min(S - 2, Math.floor(xs[k + 1])); x++) {
          const d = typeof fn === "function" ? fn(x, y) : fn;
          if (d === null) continue;
          const i = y * S + x;
          idx.push(i); val.push(tone(d, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line);
  }
  function smooth(p, n = 6) {
    const r = [], L = p.length;
    for (let i = 0; i < L; i++) {
      const b = p[i], c = p[(i + 1) % L];
      const a = b[2] ? b : p[(i + L - 1) % L], d = c[2] ? c : p[(i + 2) % L];
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)));
      }
    }
    return r;
  }
  function path(p, c = 1, w = 1, dash = 0) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(len * 1.6));
      for (let k = 0; k <= n; k++) {
        if (dash && Math.floor((run + len * k / n) / dash) & 1) continue;
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w <= 1) dot(x, y, c);
        else if (w === 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
        else { const o = disc((w - 1) / 2); for (let j = 0; j < o.length; j++) dot(x + o[j][0], y + o[j][1], c); }
      }
      run += len;
    }
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function scene(f, T) {
    const ang = -0.11 + 0.1 * Math.sin(T), c = Math.cos(ang), s = Math.sin(ang);
    const cx = 78 + Math.round(2 * Math.sin(T)), cy = 90 + Math.round(1.5 * Math.sin(2 * T));
    const P = pts => pts.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c, q[2]]);
    const local = fn => (x, y) => fn((x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s, x, y);
    // てっぺんのちょぼ
    poly(smooth(P([[-1,-37,1],[1,-49],[6,-55],[12,-51],[9,-37,1]])), local((u) => (u < 4 ? 0.3 : 0.82)), 2);
    // かぶり口の帯
    poly(smooth(P([[-44,12,1],[46,12,1],[41,31],[10,38],[-20,37],[-40,29]])), local((u, v) => {
      const rib = ((Math.floor(u - v * u * 0.008) % 5) + 5) % 5;
      return rib === 0 ? 1 : rib === 1 ? 0.3 : u > 22 ? 0.85 : 0.65;
    }));
    // ふくらんだ本体
    const crown = P([[-64,2],[-59,-19],[-36,-35],[-2,-42],[33,-37],[58,-22],[67,-2],[57,15],[34,20],[0,15],[-32,19],[-56,15]]);
    poly(smooth(crown, 7), local((u, v, x, y) => {
      const nx = u / 66, ny = (v + 10) / 33;
      const l = Math.max(0, -0.46 * nx - 0.62 * ny + 0.64 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.9 - ny * ny * 0.8)));
      let d = 0.96 - 0.72 * l;
      if (hash(Math.floor(u), Math.floor(v)) > 0.9) d += 0.22;
      return d;
    }));
    path(P([[-55,9],[-34,12],[0,8],[32,13],[55,9]]), 1, 2);
    path(P([[-52,-14],[-40,-25],[-24,-31],[-8,-34]]), 2, 3);
    path(P([[3,-35],[10,-36]]), 2, 2);
    path(P([[-8,-38],[3,-33],[15,-37]]), 1, 2);
    path(P([[44,-22],[52,-10],[52,4]]), 1, 1);
    // 星のピンバッジ
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i & 1 ? 4.2 : 9.5;
      star.push([31 + Math.cos(a) * r, 0 + Math.sin(a) * r]);
    }
    poly(P(star), local((u, v) => (u + v > 33 ? 0.3 : 0)), 2);
    twinkle(f, 12, 126, 46, 6);
    twinkle(f, 36, 28, 118, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_beret_red_mono;
}
]);
