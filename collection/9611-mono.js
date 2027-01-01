window.pixelBatch("9611-mono",[
function(){
const stat_pencil_bundle_mono = (() => {
  // 三本の黒鉛筆　1bit 12fps 48コマ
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

  // 六角鉛筆：(bx,by) が尻、(tx,ty) が芯先
  function pencil(bx, by, tx, ty) {
    const L = Math.hypot(tx - bx, ty - by), ax = (tx - bx) / L, ay = (ty - by) / L, nx = -ay, ny = ax;
    const w = 11.5;
    const P = (s, t) => [bx + ax * s + nx * t, by + ay * s + ny * t];
    poly([P(0, -w), P(L - 34, -w), P(L, 0), P(L - 34, w), P(0, w)], (x, y) => {
      const s = (x - bx) * ax + (y - by) * ay, t = (x - bx) * nx + (y - by) * ny, a = Math.abs(t);
      if (s < 10) return s > 7.5 ? 1 : s > 3 ? (t < 4 ? 0 : 0.3) : t < 0 ? 0.55 : 0.85;
      // 削り口の波形
      const cut = L - 34 + (a < 4 ? 4.5 - t * t / 4 : Math.max(0, 3.5 - (a - 8) * (a - 8) / 3));
      if (s < cut) {
        if (Math.abs(a - 4) < 0.7) return 1;
        if (t < -4) return t > -8.6 && t < -6.8 ? 0 : 0.5;
        return t < 4 ? 0.74 : 0.93;
      }
      if (s < cut + 1.3) return 1;
      if (s < L - 12) return Math.abs(t - 1.5) < 0.6 || Math.abs(t + 3.5) < 0.5 ? 0.45 : t > 3 ? 0.36 : t < -4 ? 0 : 0.08;
      return s > L - 11 && s < L - 4 && t < -0.6 && t > -2.2 ? 0 : 1;
    }, 2);
  }
  const left = layer(() => pencil(67, 139, 45, 24));
  const right = layer(() => pencil(89, 139, 111, 24));
  const mid = layer(() => pencil(78, 142, 78, 13));
  const band = layer(() => {
    poly(smooth([[50,95],[64,98],[78,99],[92,98],[106,95],[108,103],[105,109],[92,112],[78,113],[64,112],[51,109],[48,103]]), (x, y) => (y > 108 ? 0.93 : 0.8));
    path([[52,100],[64,103],[78,104],[92,103],[104,100]], 2, 2);
    path([[54,107],[68,109]], 2, 1);
    path([[68,97],[72,112]], 1, 1);
    path([[86,97],[83,112]], 1, 1);
  });
  function scene(f, T) {
    const sway = (a, ph) => shift(y => a * Math.sin(T - ph) * Math.max(0, 96 - y) / 82);
    const sl = sway(3.4, 0), sm = sway(2.4, 1), sr = sway(3.4, 2);
    blit(left, 0, 0, sl);
    blit(right, 0, 0, sr);
    blit(mid, 0, 0, sm);
    blit(band);
    // 芯先が左から順に光る
    twinkle(f, 2, 45 + sl[24], 23, 8);
    twinkle(f, 18, 78 + sm[14], 14, 8);
    twinkle(f, 34, 111 + sr[24], 23, 8);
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
return stat_pencil_bundle_mono;
},
function(){
const stat_paint_brush_set_mono = (() => {
  // 絵筆と水彩パレット　1bit 12fps 48コマ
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function paletteShape(dy) {
    return smooth([[13,92],[19,69],[41,52],[76,46],[110,54],[132,76],[132,102],[115,121],[88,130],[74,120],[60,129],[36,126],[18,113]].map(q => [q[0], q[1] + dy]));
  }
  const hole = (x, y) => ((x - 108) / 11) ** 2 + ((y - 103) / 8) ** 2 <= 1;
  function blob(cx, cy, r, fn, k) {
    const p = [];
    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9, q = r * (1 + 0.14 * Math.sin(i * 2.7 + k));
      p.push([cx + Math.cos(a) * q * 1.08, cy + Math.sin(a) * q * 0.9]);
    }
    poly(smooth(p, 5), fn, 2);
    path([[cx - r * 0.68, cy - r * 0.08],[cx - r * 0.5, cy - r * 0.42],[cx - r * 0.14, cy - r * 0.6]], 1, 4);
    path([[cx - r * 0.68, cy - r * 0.08],[cx - r * 0.5, cy - r * 0.42],[cx - r * 0.14, cy - r * 0.6]], 2, 2);
  }
  const board = layer(() => {
    poly(paletteShape(7), (x, y) => (hole(x, y - 2) ? null : x < 60 ? 0.35 : 0.6), 2);
    poly(paletteShape(0), (x, y) => {
      if (hole(x, y)) return null;
      const r = ((x - 72) / 60) ** 2 + ((y - 87) / 41) ** 2;
      return r > 0.76 && x + y > 160 ? 0.18 : 0;
    }, 2);
    blob(34, 84, 12.5, (x, y) => (x + y > 126 ? 0.92 : 0.65), 0);
    blob(49, 65, 11.5, (x, y) => (x + y > 122 ? 0.42 : 0.1), 2);
    blob(75, 59, 12.5, (x, y) => ((x + y) % 5 < 2 ? 0.95 : x + y > 144 ? 0.4 : 0.02), 4);
    blob(114, 79, 11.5, (x, y) => (x + y > 198 ? 1 : 0.86), 1);
    // 混色した絵の具のしみ
    poly(smooth([[47,107],[56,101],[64,105],[73,103],[71,112],[60,115],[52,113],[46,116]], 5), (x, y) => ((x + y) & 1 && x > 58 ? 0.8 : 0.25), 1);
    ell(80, 115, 2.6, 2, 0.6, 1);
  });
  function brush(a) {
    const c = Math.cos(a), s = Math.sin(a);
    const R = pts => pts.map(q => [96 + (q[0] - 96) * c - (q[1] - 72) * s, 72 + (q[0] - 96) * s + (q[1] - 72) * c, q[2]]);
    // 木の軸
    poly(R([[84,85],[106,58],[131,20],[139,13],[143,17],[139,27],[117,63],[92,91]]), (x, y) => (hash(x >> 2, y) > 0.85 ? 0.55 : 0.34), 2);
    path(R([[87,83],[108,57],[133,21],[139,16]]), 2, 2);
    path(R([[92,87],[115,61],[138,25]]), 1, 1);
    // 金具
    poly(R([[72,96],[83,83],[94,92],[83,105]]), (x, y) => {
      const k = ((x - y) % 7 + 14) % 7;
      return k === 0 ? 1 : k < 3 ? 0 : 0.5;
    }, 2);
    path(R([[76,93],[87,103]]), 1, 1);
    path(R([[81,87],[92,96]]), 1, 1);
    // 穂先
    poly(smooth(R([[72,96,1],[63,99],[53,110],[47,127,1],[63,120],[77,115],[83,105,1]]), 6), 0.88, 2);
    path(R([[71,101],[61,107],[53,118]]), 2, 1);
    path(R([[76,105],[68,112],[58,118]]), 2, 1);
    return R([[47,127]])[0];
  }
  function scene(f, T) {
    blit(board);
    const tip = brush(0.05 * Math.sin(T * 2));
    if (f % 24 >= 8 && f % 24 < 20) {
      const t = f % 24 - 8;
      ell(tip[0] - 2, tip[1] + 3 + t * 0.7, 2.6, 2.6 + (t > 8 ? -1 : 0), 0.88, 1);
    }
    twinkle(f, 0, 27, 77, 5);
    twinkle(f, 12, 43, 58, 5);
    twinkle(f, 24, 69, 51, 5);
    twinkle(f, 36, 109, 72, 5);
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
return stat_paint_brush_set_mono;
},
function(){
const stat_notebook_green_mono = (() => {
  // 緑のノート　1bit 12fps 48コマ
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

  // 表紙の布目
  const cloth = (x, y) => ((x + y * 2) % 5 === 0 ? 0.82 : (x * 2 - y + 160) % 7 === 0 ? 0.1 : 0.45);
  const back = layer(() => {
    poly([[40,16],[121,18],[125,22],[125,135],[121,139],[40,140]], 0.85);
    poly([[40,19],[119,21],[119,134],[40,136]], (x, y) => {
      if (x > 112) return x & 1 ? 0 : 0.6;
      if (y > 130) return y & 1 ? 0 : 0.6;
      return y % 9 === 0 && x > 56 && x < 108 ? 0.55 : 0;
    }, 1);
  });
  function scene(f, T) {
    const o = (1 - Math.cos(T)) / 2, xr = 119 - 27 * o, lift = 5 * o;
    const M = (u, v) => [33 + u * (xr - 33), 14 - lift * u + v * (120 + 2 * lift * u)];
    const Q = list => list.map(q => M(q[0], q[1]));
    // しおりひも
    const w = 4 * Math.sin(T * 2);
    poly([[92,132],[100,132],[101 + w * 0.5,139],[102 + w,145],[97 + w,141],[93 + w,145],[93 + w * 0.5,139]], (x) => (x < 97 + w * 0.7 ? 0.6 : 0.9), 2);
    blit(back);
    // 開いた表紙の影
    if (o > 0.1) path([M(1.03, 0.02), M(1.03, 0.98)], 1, 2);
    poly(Q([[0,0],[0.97,0],[1,0.025],[1,0.975],[0.97,1],[0,1]]), (x, y) => {
      const d = cloth(x, y);
      return (x - 33) / (xr - 33) > 0.88 ? d + 0.18 : d;
    }, 2);
    // 背の製本テープ
    poly(Q([[0,0],[0.15,0],[0.15,1],[0,1]]), (x) => (x < 37 ? 0.6 : 0.92), 2);
    path(Q([[0.11,0.03],[0.11,0.97]]), 2, 1, 4);
    // 見出し枠
    poly(Q([[0.29,0.13],[0.86,0.13],[0.86,0.42],[0.29,0.42]]), 0, 2);
    path(Q([[0.33,0.165],[0.82,0.165],[0.82,0.385],[0.33,0.385],[0.33,0.165]]), 1, 1);
    // 角あて
    poly(Q([[0.82,0],[0.97,0],[1,0.025],[1,0.13]]), 0.9, 1);
    poly(Q([[1,0.87],[1,0.975],[0.97,1],[0.82,1]]), 0.9, 1);
    // 若葉の型押し
    const leaf = smooth([[0.44,0.8,1],[0.47,0.65],[0.6,0.59],[0.74,0.6,1],[0.7,0.73],[0.58,0.8]].map(q => { const p = M(q[0], q[1]); return [p[0], p[1], q[2]]; }), 7);
    poly(leaf, (x, y) => (x + y > M(0.6, 0.7)[0] + M(0.6, 0.7)[1] ? 0.22 : 0), 2);
    path([M(0.4, 0.84), M(0.56, 0.73), M(0.68, 0.64)], 1, 1);
    twinkle(f, 18, 111, 42, 7);
    twinkle(f, 28, 108, 100, 5);
    twinkle(f, 42, 60, 24, 4);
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
return stat_notebook_green_mono;
},
function(){
const stat_ruler_triangle_mono = (() => {
  // 三角定規セット　1bit 12fps 48コマ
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

  const A = [[13,133],[13,37],[109,133]], AH = [[28,118],[28,73],[73,118]];
  const B = [[143,133],[143,19],[74,133]], BH = [[130,119],[130,63],[96,119]];
  const inA = (x, y) => inside(A, x, y) && !inside(AH, x, y);
  const inB = (x, y) => inside(B, x, y) && !inside(BH, x, y);
  // 透けるプレート：重なった所だけ網点が濃くなる
  const plate = layer(() => {
    area(12, 18, 144, 134, (x, y) => {
      const a = inA(x, y), b = inB(x, y);
      if (!a && !b) return null;
      return a && b ? 0.56 : a ? 0.2 : 0.32;
    }, 2);
  });
  const shineArea = layer(() => area(12, 18, 144, 134, (x, y) => (inA(x, y) || inB(x, y) ? 0 : null), 0));
  const marks = layer(() => {
    for (const p of [B, BH, A, AH]) path([p[0], p[1], p[2], p[0]], 1, 2);
    // 面取りの白い光
    path([[15,128],[15,43]], 2, 1);
    path([[141,128],[141,27]], 2, 1);
    path([[26,121],[26,69],[78,121],[26,121]], 2, 1);
    path([[132,122],[132,58],[93,122],[132,122]], 2, 1);
    // 目盛り
    for (let i = 0; i <= 20; i++) {
      const x = 18 + i * 4, l = i % 5 === 0 ? 9 : 5;
      path([[x,131],[x,131 - l]], 1, 1);
    }
    for (let i = 0; i <= 18; i++) {
      const y = 52 + i * 4, l = i % 5 === 0 ? 9 : 5;
      path([[15,y],[15 + l,y]], 1, 1);
    }
    for (let i = 0; i <= 11; i++) {
      const x = 94 + i * 4, l = i % 5 === 0 ? 9 : 5;
      path([[x,131],[x,131 - l]], 1, 1);
    }
    for (let i = 0; i <= 22; i++) {
      const y = 38 + i * 4, l = i % 5 === 0 ? 9 : 5;
      path([[141,y],[141 - l,y]], 1, 1);
    }
  });
  function scene(f) {
    blit(plate);
    const off = f * 7 - 20;
    for (let k = 0; k < shineArea.length; k += 2) {
      const i = shineArea[k], d = i % S + ((i / S) | 0) - off;
      if ((d >= 0 && d < 17) || (d >= 22 && d < 27)) g[i] = 2;
    }
    blit(marks);
    twinkle(f, 8, 36, 62, 6);
    twinkle(f, 24, 120, 58, 6);
    twinkle(f, 38, 104, 128, 4);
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
return stat_ruler_triangle_mono;
},
function(){
const stat_protractor_clear_mono = (() => {
  // 半円の分度器　1bit 12fps 48コマ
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

  const CX = 78, CY = 106, R = 66;
  const body = layer(() => {
    area(CX - R, CY - R, CX + R, CY + 18, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
      if (dy <= 0 ? r > R : dy > 17 || Math.abs(dx) > R - Math.max(0, dy - 12)) return null;
      if (dy < -5 && r < 27) return null;
      if (dy > 0) return dy > 12 ? 0.5 : 0.24;
      return r > 46 ? 0.34 : r < 31 ? 0.5 : 0.1;
    }, 2);
  });
  const shineFill = layer(() => {
    area(CX - R, CY - R, CX + R, CY + 17, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
      if (dy <= 0 ? r > R - 1 || r < 28 : dy > 15 || Math.abs(dx) > R - 2 - Math.max(0, dy - 12)) return null;
      return 0;
    }, 0);
  });
  const marks = layer(() => {
    const at = (deg, r) => [CX - Math.cos(deg * Math.PI / 180) * r, CY - Math.sin(deg * Math.PI / 180) * r];
    const arc = (r, c, w) => {
      const p = [];
      for (let d = 0; d <= 180; d += 3) p.push(at(d, r));
      path(p, c, w);
    };
    arc(R - 2, 2, 1);
    arc(45, 1, 1);
    arc(31, 1, 1);
    for (let d = 0; d <= 180; d += 5) {
      const len = d % 30 === 0 ? 17 : d % 10 === 0 ? 11 : 6;
      path([at(d, R - 2), at(d, R - 2 - len)], 1, d % 30 === 0 ? 2 : 1);
    }
    // 内側の目盛り
    for (let d = 10; d < 180; d += 10) path([at(d, 45), at(d, 41)], 1, 1);
    for (const d of [45, 90, 135]) path([at(d, 31), at(d, 45)], 1, 1, 3);
    path([[CX - R,CY],[CX + R,CY]], 1, 2);
    ell(CX, CY, 5, 5, 0, 1);
    path([[CX - 9,CY],[CX + 9,CY]], 1, 1);
    path([[CX,CY - 9],[CX,CY + 6]], 1, 1);
    for (let x = CX - 60; x <= CX + 60; x += 6) path([[x,CY + 17],[x,CY + ((x - CX) % 30 === 0 ? 9 : 13)]], 1, 1);
  });
  function scene(f) {
    blit(body);
    // 光沢が弧に沿って左から右へ滑り、底辺を通って戻る
    const arc = f < 36, a0 = -0.2 + f / 36 * (Math.PI + 0.4), bx = CX + 58 - (f - 36) * 10.5;
    for (let k = 0; k < shineFill.length; k += 2) {
      const i = shineFill[k], x = i % S, y = (i / S) | 0;
      if (arc && y <= CY) {
        const d = Math.atan2(CY - y, CX - x) - a0;
        if (Math.abs(d) < 0.19 || (d > 0.26 && d < 0.34)) g[i] = 2;
      } else if (!arc && y > CY) {
        const d = x - bx + (y - CY) * 0.8;
        if ((d > -9 && d < 9) || (d > 13 && d < 17)) g[i] = 2;
      }
    }
    blit(marks);
    if (arc) spark(CX - Math.cos(a0) * 56, CY - Math.sin(a0) * 56, a0 > 0 && a0 < Math.PI ? 6 : 3);
    else spark(bx, CY + 9, 4);
    twinkle(f, 20, 134, 46, 6);
    twinkle(f, 40, 22, 52, 5);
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
return stat_protractor_clear_mono;
},
function(){
const stat_kraft_tape_mono = (() => {
  // 茶色い梱包テープ　1bit 12fps 48コマ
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 手前の面の中心と、奥の面へのずれ
  const FX = 62, FY = 78, DX = 24, DY = -10, RX = 46, RY = 53;
  const through = (x, y) => ((x - FX) / 16) ** 2 + ((y - FY) / 19) ** 2 <= 1 && ((x - FX - 13) / 16) ** 2 + ((y - FY + 6) / 19) ** 2 <= 1;
  const roll = layer(() => {
    // 側面：奥から手前へ楕円を重ねて厚みを作る
    group(() => {
      for (let k = 8; k >= 0; k--) {
        const cx = FX + DX * k / 8, cy = FY + DY * k / 8;
        ell(cx, cy, RX, RY, (x, y) => {
          if (through(x, y)) return null;
          const a = (x - FX - 12) * 0.55 - (y - FY + 5) * 0.83;
          const d = a > 44 ? 0.16 : a > 0 ? 0.42 : a > -36 ? 0.62 : 0.8;
          return k === 4 ? d + 0.2 : d;
        }, 0);
      }
    }, 2);
    const front = [];
    for (let i = 0; i <= 40; i++) {
      const a = -2.35 + i / 40 * 1.75;
      front.push([FX + DX * 0.5 + Math.cos(a) * (RX - 2), FY + DY * 0.5 + Math.sin(a) * (RY - 2)]);
    }
    path(front, 2, 3);
    // 手前の面：巻き重なった層
    ell(FX, FY, RX, RY, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      if (r < 0.52) return null;
      if (r > 0.92) return u + v > 0.3 ? 0.55 : 0.3;
      if (Math.floor(r * 30) % 4 === 0) return 0.6;
      return (hash(x >> 1, y) > 0.9 ? 0.45 : 0.22) + (u + v > 0.6 ? 0.14 : u + v < -0.7 ? -0.14 : 0);
    }, 2);
    // 紙の芯
    ell(FX, FY, 23.5, 27, (x, y, u, v) => {
      if (((x - FX) / 16) ** 2 + ((y - FY) / 19) ** 2 <= 1) return null;
      return hash(x, y >> 2) > 0.85 ? 0.4 : u + v > 0.4 ? 0.2 : 0.04;
    }, 2);
    area(FX - 17, FY - 20, FX + 17, FY + 20, (x, y) => {
      if (((x - FX) / 16) ** 2 + ((y - FY) / 19) ** 2 > 1 || through(x, y)) return null;
      return x < FX - 7 ? 0.62 : 0.9;
    }, 1);
  });
  const flap = layer(() => {
    const p = [[72,128],[94,130],[112,126],[130,113],[145,108],[141,114],[147,118],[142,122],[147,127],[141,129],[126,136],[108,141],[86,138]];
    poly(p, (x, y) => {
      if (x > 130 && y < 118 + (x - 130) * 0.3) return (x + y) % 3 === 0 ? 0.5 : 0.05;
      return hash(x >> 2, y) > 0.86 ? 0.55 : y > 133 - (x - 100) * 0.3 ? 0.46 : 0.24;
    }, 2);
    path([[76,130],[94,133],[112,130],[128,119],[142,112]], 2, 2);
    path([[88,136],[108,138],[124,133]], 1, 1);
  });
  function scene(f, T) {
    blit(roll);
    const sy = shift(x => 4.5 * Math.sin(T - (x - 90) * 0.06) * Math.pow(Math.max(0, x - 92) / 55, 1.1));
    blit(flap, 0, 0, undefined, sy);
    twinkle(f, 6, 36, 46, 7);
    twinkle(f, 28, 96, 30, 6);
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
return stat_kraft_tape_mono;
},
function(){
const stat_push_pins_color_mono = (() => {
  // カラフル画びょう　1bit 12fps 48コマ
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

  // 頭の色ごとの塗り分け（赤・黄・青・緑）
  const COLORS = [
    () => 0.64,
    () => 0.1,
    () => 0.9,
    (x, y) => ((x + y) % 5 < 2 ? 0.92 : 0.1)
  ];
  function pin(cx, by, k) {
    const base = COLORS[k];
    const paint = (x, y) => {
      const e = x - cx, d = base(x, y);
      return e < -6 ? d * 0.55 : e > 6 ? Math.min(1, d + 0.24) : d;
    };
    // 金属の針
    poly([[cx - 3, by - 28],[cx + 3, by - 28],[cx + 2, by - 7],[cx, by + 1],[cx - 2, by - 7]], (x) => (x < cx ? 0 : 0.55), 2);
    // つば
    ell(cx, by - 27, 14.5, 6, (x, y) => Math.min(1, paint(x, y) + 0.2), 2);
    ell(cx, by - 30, 14.5, 5.5, paint, 1);
    // くびれた胴
    poly(smooth([[cx - 10, by - 32, 1],[cx + 10, by - 32, 1],[cx + 6.5, by - 44],[cx + 10, by - 56, 1],[cx - 10, by - 56, 1],[cx - 6.5, by - 44]]), paint, 2);
    // 丸い頭
    poly(smooth([[cx - 13, by - 58, 1],[cx - 12, by - 68],[cx - 6, by - 73],[cx + 6, by - 73],[cx + 12, by - 68],[cx + 13, by - 58, 1],[cx + 6, by - 53],[cx - 6, by - 53]]), paint, 2);
    path([[cx - 13, by - 58],[cx - 6, by - 55],[cx + 6, by - 55],[cx + 13, by - 58]], 1, 1);
    for (const [x0, y0, x1, y1, w] of [[-8,-68,-3,-71,3],[-10,-64,-10,-62,3],[-4,-50,-3,-37,2],[-9,-31,-5,-29,2]]) {
      path([[cx + x0, by + y0],[cx + x1, by + y1]], 1, w + 2);
      path([[cx + x0, by + y0],[cx + x1, by + y1]], 2, w);
    }
  }
  const SPOT = [[27,130],[61,116],[95,130],[129,116]];
  const pins = SPOT.map((p, k) => layer(() => pin(p[0], p[1], k)));
  function scene(f) {
    SPOT.forEach(([x, y], k) => {
      const t = (f - k * 12 + 48) % 48;
      const up = t < 12 ? Math.round(14 * Math.sin(Math.PI * t / 12)) : t === 12 || t === 13 ? -2 : 0;
      const w = 14 - Math.max(0, up) * 0.45;
      ell(x + 1, y + 6, w, 3.2, (a, b) => ((a + b) & 1 ? 0.99 : 0.01), 0);
      blit(pins[k], 0, -up);
      if (t >= 4 && t < 14) spark(x + 11, y - 74 - up, [3, 4, 6, 7, 7, 6, 5, 4, 3, 2][t - 4]);
      if (t >= 12 && t < 17) {
        for (const d of [-1, 1]) path([[x + d * (7 + (t - 12) * 2), y + 1],[x + d * (10 + (t - 12) * 2), y - 2]], 1, 2);
      }
    });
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
return stat_push_pins_color_mono;
},
function(){
const stat_cutting_mat_mono = (() => {
  // 緑のカッターマット　1bit 12fps 48コマ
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

  const M = (u, v) => [26 - 14 * v + u * (104 + 28 * v), 34 + 88 * v];
  const Q = list => list.map(q => M(q[0], q[1]));
  const top = Q([[0.035,0],[0.965,0],[0.992,0.02],[1,0.06],[1,0.95],[0.985,0.99],[0.955,1],[0.045,1],[0.015,0.99],[0,0.95],[0,0.06],[0.008,0.02]]);
  const mat = layer(() => {
    // 板の厚み
    poly([M(0, 0.94), M(1, 0.94), [144,128], [140,132], [16,132], [12,128]], 0.92, 2);
    path([[16,128],[140,128]], 2, 1, 5);
    poly(top, (x, y) => (x + y * 1.4 < 112 ? 0.76 : x + y * 1.4 > 232 ? 0.93 : 0.85), 2);
  });
  const face = layer(() => poly(top, 0.36, 0));
  const grid = layer(() => {
    // 外枠と方眼
    path(Q([[0.08,0.11],[0.93,0.11],[0.93,0.89],[0.08,0.89],[0.08,0.11]]), 2, 2);
    for (let i = 1; i < 8; i++) {
      const u = 0.08 + i * 0.85 / 8;
      path(Q([[u,0.11],[u,0.89]]), 2, 1);
    }
    for (let j = 1; j < 6; j++) {
      const v = 0.11 + j * 0.78 / 6;
      path(Q([[0.08,v],[0.93,v]]), 2, 1);
    }
    // 上と左の物差し目盛り
    for (let i = 0; i <= 32; i++) {
      const u = 0.08 + i * 0.85 / 32;
      path(Q([[u,0.105],[u,i % 4 === 0 ? 0.035 : 0.07]]), 2, 1);
    }
    for (let j = 0; j <= 24; j++) {
      const v = 0.11 + j * 0.78 / 24;
      path(Q([[0.075,v],[j % 4 === 0 ? 0.022 : 0.048,v]]), 2, 1);
    }
    // 角度の案内線（45度と60度）と円弧
    path(Q([[0.08,0.89],[0.68,0.11]]), 2, 1);
    path(Q([[0.08,0.89],[0.93,0.24]]), 2, 1);
    const arc = [];
    for (let i = 0; i <= 16; i++) {
      const a = i / 16 * Math.PI / 2;
      arc.push(M(0.08 + Math.cos(a) * 0.2, 0.89 - Math.sin(a) * 0.3));
    }
    path(arc, 2, 1);
    for (const u of [0.05, 0.965]) for (const v of [0.05, 0.945]) {
      const p = M(u, v);
      ell(p[0], p[1], 1.8, 1.6, 0, 1);
    }
  });
  function scene(f) {
    blit(mat);
    // 表面を斜めに滑る光沢
    const off = f * 7 - 30;
    for (let k = 0; k < face.length; k += 2) {
      const i = face[k], x = i % S, y = (i / S) | 0, d = x + y * 0.8 - off;
      if ((d >= 0 && d < 18) || (d >= 24 && d < 30)) g[i] = (d >= 4 && d < 12) ? 2 : face[k + 1];
    }
    blit(grid);
    twinkle(f, 14, 128, 38, 7);
    twinkle(f, 34, 34, 110, 6);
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
return stat_cutting_mat_mono;
},
function(){
const stat_rubber_band_ball_mono = (() => {
  // 輪ゴムの束　1bit 12fps 48コマ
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

  // 球に巻いた輪ゴム（大円）の模様を先に作り、弾むたびに引き伸ばして貼る
  const G = 128, tex = new Float32Array(G * G);
  const bands = [];
  for (let k = 0; k < 24; k++) {
    const z = 1 - (k + 0.5) / 24 * 1.7, r = Math.sqrt(Math.max(0, 1 - z * z)), a = k * 2.39996 + hash(k, 7) * 0.7;
    bands.push([Math.cos(a) * r, Math.sin(a) * r, z]);
  }
  bands.sort((p, q) => hash(p[0] * 999, p[1] * 999) - hash(q[0] * 999, q[1] * 999));
  for (let j = 0; j < G; j++) {
    for (let i = 0; i < G; i++) {
      const u = (i + 0.5) / 64 - 1, v = (j + 0.5) / 64 - 1, w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, -0.48 * u - 0.6 * v + 0.64 * w);
      let d = 0.8 - l * 0.2;
      for (let k = bands.length - 1; k >= 0; k--) {
        const n = bands[k], q = Math.abs(u * n[0] + v * n[1] + w * n[2]);
        if (q < 0.072) {
          d = q > 0.05 ? 1 : Math.max(0.04, 0.52 - 0.68 * l + [0, -0.12, 0.14][k % 3]);
          if (l > 0.55 && q < 0.02) d = 0;
          break;
        }
        // 上の輪ゴムが落とす細い影
        if (q < 0.092) { d = l > 0.6 ? 0.5 : 0.92; break; }
      }
      tex[j * G + i] = d;
    }
  }
  function loop(cx, cy, rx, ry, ang) {
    const p = [], c = Math.cos(ang), s = Math.sin(ang);
    for (let i = 0; i <= 40; i++) {
      const a = i / 40 * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      p.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    path(p, 1, 6);
    path(p, 2, 2);
  }
  function scene(f, T) {
    const q = Math.sin(T * 2), sx = 1 + 0.075 * q, sy = 1 - 0.075 * q, R = 55;
    const cx = 78, cy = 139 - R * sy - Math.round(3 * Math.max(0, -q));
    ell(78, 141, 44 * sx, 4.5, (x, y) => ((x + y) & 1 ? 0.99 : 0.01), 0);
    loop(cx - 31 * sx, cy - 36 * sy, 24 * sx, 11 * sy, 0.75 + 0.1 * Math.sin(T * 2 - 1));
    loop(cx + 37 * sx, cy + 20 * sy, 24 * sx, 11 * sy, -0.9 - 0.1 * Math.sin(T * 2 - 1.6));
    area(cx - R * sx, cy - R * sy, cx + R * sx, cy + R * sy, (x, y) => {
      const u = (x - cx) / (R * sx), v = (y - cy) / (R * sy);
      if (u * u + v * v > 1) return null;
      return tex[Math.min(G - 1, ((v + 1) * 64) | 0) * G + Math.min(G - 1, ((u + 1) * 64) | 0)];
    }, 2);
    loop(cx + 14 * sx, cy - 43 * sy, 27 * sx, 9 * sy, 0.32 + 0.08 * Math.sin(T * 2 - 2));
    twinkle(f, 8, 52, 58, 7);
    twinkle(f, 30, 122, 44, 6);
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
return stat_rubber_band_ball_mono;
},
function(){
const stat_index_tabs_mono = (() => {
  // カラフル見出し付箋　1bit 12fps 48コマ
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

  // 赤・橙・黄・緑・青
  const COLORS = [
    () => 0.66,
    () => 0.38,
    () => 0.08,
    (x, y) => ((x + y) % 5 < 2 ? 0.94 : 0.08),
    () => 0.9
  ];
  const hole = (x, y) => ((x - 62) / 11) ** 2 + ((y - 24) / 4.5) ** 2 <= 1;
  const card = layer(() => {
    poly([[35,13],[93,13],[97,17],[97,139],[93,143],[35,143],[31,139],[31,17]], (x, y) => {
      if (hole(x, y)) return null;
      return x > 91 || y > 137 ? 0.24 : 0.02;
    }, 2);
    path([[32,35],[96,35]], 1, 1);
    path([[38,18],[46,18]], 1, 2);
    path([[78,18],[88,18]], 1, 2);
  });
  const tabs = COLORS.map((fn, k) => layer(() => {
    const y = 42 + k * 20;
    // 透明な根元と、色のついた先端
    poly([[40,y],[80,y],[80,y + 14],[40,y + 14]], (x, yy) => (yy > y + 10 ? 0.2 : 0.07), 2);
    path([[44,y + 11],[54,y + 3]], 1, 1);
    path([[49,y + 11],[57,y + 4]], 1, 1);
    poly([[80,y],[135,y],[140,y + 3],[141,y + 7],[140,y + 11],[135,y + 14],[80,y + 14]], (x, yy) => {
      const d = fn(x, yy);
      return yy > y + 10 ? Math.min(1, d + 0.2) : d;
    }, 2);
    path([[85,y + 3],[124,y + 3]], 1, 4);
    path([[85,y + 3],[124,y + 3]], 2, 2);
    path([[129,y + 3],[132,y + 3]], 2, 2);
  }));
  function scene(f) {
    blit(card);
    tabs.forEach((tab, k) => {
      const t = (f - k * 8 + 48) % 48;
      const lift = t < 16 ? Math.sin(Math.PI * t / 16) : 0;
      const sy = shift(x => -9 * lift * Math.pow(Math.max(0, x - 70) / 70, 2));
      blit(tab, 0, 0, undefined, sy);
      if (t >= 4 && t < 13) spark(138, 42 + k * 20 - Math.round(8 * lift), [2, 3, 4, 5, 5, 4, 4, 3, 2][t - 4]);
    });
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
return stat_index_tabs_mono;
}
]);
