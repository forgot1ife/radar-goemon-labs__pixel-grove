window.pixelBatch("9801-mono",[
function(){
const ui_bar_chart_mono = (() => {
  // 縦棒グラフ　12fps・48コマ
  const LOOP = 48;
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // v は濃さ（0=白, 1=黒）の網点
  const tone = (x, y, v) => (v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 1 : 2);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形（符号付き距離）を塗り、外側に lw の黒い輪郭を付ける
  function paint(s, fill, lw = 2) {
    const xa = Math.max(1, Math.floor(s.x0 - lw - 1)), xb = Math.min(N - 2, Math.ceil(s.x1 + lw + 1));
    const ya = Math.max(1, Math.floor(s.y0 - lw - 1)), yb = Math.min(N - 2, Math.ceil(s.y1 + lw + 1));
    const call = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d <= 0) {
          const c = call ? fill(x, y, d) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= lw) g[y * N + x] = 1;
      }
    }
  }
  const shape = (x0, y0, x1, y1, d) => ({ x0, y0, x1, y1, d });
  const rbox = (cx, cy, hw, hh, r = 0) => shape(cx - hw, cy - hh, cx + hw, cy + hh, (x, y) => {
    const qx = Math.abs(x - cx) - hw + r, qy = Math.abs(y - cy) - hh + r;
    const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0;
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r;
  });
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    return shape(x0, y0, x1, y1, (x, y) => {
      let best = 1e9, s = 1;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
        let k = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const bx = wx - ex * k, by = wy - ey * k, d = bx * bx + by * by;
        if (d < best) best = d;
        const a = y >= p[i][1], b = y < p[j][1], c = ex * wy > ey * wx;
        if ((a && b && c) || (!a && !b && !c)) s = -s;
      }
      return s * Math.sqrt(best);
    });
  }
  function bake(fn) {
    const prev = g, t = new Uint8Array(N * N);
    g = t; fn(); g = prev;
    return t;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let y = 1; y < N - 1; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 1; x < N - 1; x++) {
        const c = L[sy * N + x - dx];
        if (c) g[y * N + x] = c;
      }
    }
  }
  const SPARKS = {};
  function spark(x, y, size) {
    const r = Math.round(size);
    if (r < 2) return;
    let s = SPARKS[r];
    if (!s) {
      const inside = (a, b) => Math.abs(a) <= r && Math.abs(b) <= r && Math.abs(a * b) <= r * 0.55;
      s = SPARKS[r] = [];
      for (let b = -r - 2; b <= r + 2; b++) {
        for (let a = -r - 2; a <= r + 2; a++) {
          if (inside(a, b)) { s.push([a, b, 2]); continue; }
          let near = false;
          for (let j = -2; j <= 2 && !near; j++) {
            for (let i = -2; i <= 2; i++) if (i * i + j * j <= 4 && inside(a + i, b + j)) { near = true; break; }
          }
          if (near) s.push([a, b, 1]);
        }
      }
    }
    for (const p of s) dot(x + p[0], y + p[1], p[2]);
  }
  function twinkle(t, at, x, y, r) {
    const k = ((t - at) % LOOP + LOOP) % LOOP;
    if (k < 8) spark(x, y, r * [0.4, 0.65, 0.9, 1, 1, 0.85, 0.6, 0.4][k]);
  }
  const BARS = [
    { x: 22, h: 42, face: (x, y, k) => tone(x, y, 0.52 + k * 0.24) },
    { x: 61, h: 66, face: (x, y) => ((x + y) % 6 < 3 ? 1 : 2) },
    { x: 100, h: 93, face: (x, y, k) => tone(x, y, 0.06 + k * 0.3) }
  ];
  const BW = 26, DX = 10, DY = -9, FOOT = 126;
  const FLOOR = bake(() => {
    paint(poly([[12, 129], [23, 118], [145, 118], [134, 129]]), (x, y) => tone(x, y, y < 121 ? 0.06 : 0.2));
    paint(poly([[134, 129], [145, 118], [145, 128], [134, 139]]), (x, y) => ((x + y * 2) % 5 < 3 ? 1 : 2));
    paint(rbox(73, 134, 61, 5), (x, y) => (y < 132 ? 2 : y < 133 ? 1 : tone(x, y, 0.38)));
    for (let x = 20; x < 130; x += 12) paint(rbox(x, 136, 2.5, 1), 1, 0);
  });
  function grow(t, i) {
    if (t < 24) return 1;
    if (t < 30) return 1 - ((t - 23) / 6) * 0.8;
    const u = clamp((t - 30 - i * 3) / 9) - 1;
    return 0.2 + 0.8 * (1 + 2.6 * u * u * u + 1.6 * u * u);
  }
  function art(t) {
    stamp(FLOOR);
    const sweep = t * 12 + 24;
    BARS.forEach((b, i) => {
      const h = Math.round(b.h * grow(t, i)), top = FOOT - h, x = b.x, r = x + BW - 1;
      const lit = (px, py) => t < 20 && Math.abs(px + py * 0.7 - sweep) < 6;
      paint(poly([[r, top], [r + DX, top + DY], [r + DX, FOOT + DY], [r, FOOT]]),
        (px, py) => (lit(px, py) ? tone(px, py, 0.35) : (px * 2 + py) % 5 < 4 ? 1 : 2));
      paint(poly([[x, top], [x + DX, top + DY], [r + DX, top + DY], [r, top]]),
        (px, py) => (py < top + DY + 3 ? 2 : tone(px, py, 0.1)));
      paint(rbox(x + BW / 2 - 0.5, top + h / 2, BW / 2 - 0.5, h / 2), (px, py) => {
        if (py < top + 3) return 2;
        if (px > x + 1 && px < x + 6 && py < FOOT - 4) return 2;
        if (lit(px, py)) return 2;
        if (px > r - 3) return tone(px, py, 0.85);
        return b.face(px, py, (py - top) / (h + 1));
      });
    });
    twinkle(t, 2, 136, 20, 9);
    twinkle(t, 12, 24, 72, 7);
    twinkle(t, 18, 66, 42, 6);
    twinkle(t, 42, 106, 25, 8);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_bar_chart_mono;
},
function(){
const ui_shield_check_mono = (() => {
  // 安全確認の盾　12fps・48コマ
  const LOOP = 48;
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // v は濃さ（0=白, 1=黒）の網点
  const tone = (x, y, v) => (v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 1 : 2);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形（符号付き距離）を塗り、外側に lw の黒い輪郭を付ける
  function paint(s, fill, lw = 2) {
    const xa = Math.max(1, Math.floor(s.x0 - lw - 1)), xb = Math.min(N - 2, Math.ceil(s.x1 + lw + 1));
    const ya = Math.max(1, Math.floor(s.y0 - lw - 1)), yb = Math.min(N - 2, Math.ceil(s.y1 + lw + 1));
    const call = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d <= 0) {
          const c = call ? fill(x, y, d) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= lw) g[y * N + x] = 1;
      }
    }
  }
  const shape = (x0, y0, x1, y1, d) => ({ x0, y0, x1, y1, d });
  const circ = (cx, cy, r) => shape(cx - r, cy - r, cx + r, cy + r, (x, y) => Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r);
  function cap(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape(Math.min(ax, bx) - R, Math.min(ay, by) - R, Math.max(ax, bx) + R, Math.max(ay, by) + R, (x, y) => {
      let k = ((x - ax) * dx + (y - ay) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x - ax - k * dx, ey = y - ay - k * dy;
      return Math.sqrt(ex * ex + ey * ey) - (r0 + (r1 - r0) * k);
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    return shape(x0, y0, x1, y1, (x, y) => {
      let best = 1e9, s = 1;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
        let k = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const bx = wx - ex * k, by = wy - ey * k, d = bx * bx + by * by;
        if (d < best) best = d;
        const a = y >= p[i][1], b = y < p[j][1], c = ex * wy > ey * wx;
        if ((a && b && c) || (!a && !b && !c)) s = -s;
      }
      return s * Math.sqrt(best);
    });
  }
  const uni = (...l) => shape(Math.min(...l.map(s => s.x0)), Math.min(...l.map(s => s.y0)),
    Math.max(...l.map(s => s.x1)), Math.max(...l.map(s => s.y1)), (x, y) => {
      let m = 1e9;
      for (let i = 0; i < l.length; i++) { const d = l[i].d(x, y); if (d < m) m = d; }
      return m;
    });
  // 複雑な形は距離を一度だけ計算して使い回す
  function field(s) {
    const f = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f[y * N + x] = s.d(x, y);
    return shape(s.x0, s.y0, s.x1, s.y1, (x, y) => {
      const i = Math.round(x), j = Math.round(y);
      return i < 0 || j < 0 || i >= N || j >= N ? 99 : f[j * N + i];
    });
  }
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  const SPARKS = {};
  function spark(x, y, size) {
    const r = Math.round(size);
    if (r < 2) return;
    let s = SPARKS[r];
    if (!s) {
      const inside = (a, b) => Math.abs(a) <= r && Math.abs(b) <= r && Math.abs(a * b) <= r * 0.55;
      s = SPARKS[r] = [];
      for (let b = -r - 2; b <= r + 2; b++) {
        for (let a = -r - 2; a <= r + 2; a++) {
          if (inside(a, b)) { s.push([a, b, 2]); continue; }
          let near = false;
          for (let j = -2; j <= 2 && !near; j++) {
            for (let i = -2; i <= 2; i++) if (i * i + j * j <= 4 && inside(a + i, b + j)) { near = true; break; }
          }
          if (near) s.push([a, b, 1]);
        }
      }
    }
    for (const p of s) dot(x + p[0], y + p[1], p[2]);
  }
  function twinkle(t, at, x, y, r) {
    const k = ((t - at) % LOOP + LOOP) % LOOP;
    if (k < 8) spark(x, y, r * [0.4, 0.65, 0.9, 1, 1, 0.85, 0.6, 0.4][k]);
  }
  const half = [
    ...bez([78, 17], [92, 27], [112, 31], [133, 31], 10),
    ...bez([133, 66], [133, 102], [112, 125], [78, 140], 16)
  ];
  const SH = field(poly(half.concat(half.slice(1, -1).reverse().map(q => [156 - q[0], q[1]]))));
  // 0=空 1=黒 2=白 3=左の盾面 4=右の盾面
  const REG = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const d = SH.d(x, y), left = x < 78;
      let c = 0;
      if (d > 0) c = d <= 3 ? 1 : 0;
      else if (d > -3) c = 2;
      else if (d > -10) c = tone(x, y, left ? 0.08 + y / 900 : 0.4 + y / 500);
      else if (d > -13) c = 1;
      else if (d > -14.5) c = 2;
      else c = left ? 3 : 4;
      REG[y * N + x] = c;
    }
  }
  function art(t) {
    const dy = Math.round(2 * Math.sin((t / LOOP) * TAU));
    const sweep = ((t + 6) % 24) * 13 - 30;
    for (let y = 4; y < 152; y++) {
      for (let x = 4; x < 152; x++) {
        const c = REG[(y - dy) * N + x];
        if (!c) continue;
        if (c < 3) { dot(x, y, c); continue; }
        const v = x + (y - dy) * 0.6 - sweep;
        if ((v >= 0 && v < 13) || (v >= 18 && v < 22)) dot(x, y, tone(x, y, 0.04));
        else dot(x, y, tone(x, y, (c === 3 ? 0.4 : 0.66) + (y - dy - 70) / 380));
      }
    }
    for (const [x, y] of [[32, 38], [124, 38], [36, 94], [120, 94]]) {
      paint(circ(x, y + dy, 2.5), 2, 1.5);
    }
    const mark = (ox, oy) => uni(cap(51 + ox, 75 + oy + dy, 70 + ox, 94 + oy + dy, 9.5), cap(70 + ox, 94 + oy + dy, 107 + ox, 55 + oy + dy, 9.5));
    paint(mark(4, 5), 1, 2);
    const m = mark(0, 0);
    paint(m, (x, y, d) => (d > -5 && m.d(x + 4, y + 4) > 0 ? tone(x, y, 0.35) : 2), 3);
    twinkle(t, 2, 135, 20, 9);
    twinkle(t, 18, 21, 118, 7);
    twinkle(t, 30, 132, 122, 8);
    twinkle(t, 40, 20, 18, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_shield_check_mono;
},
function(){
const gui_heart_half_mono = (() => {
  // 半分ハート体力　12fps・24コマ
  const LOOP = 24;
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // v は濃さ（0=白, 1=黒）の網点
  const tone = (x, y, v) => (v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 1 : 2);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形（符号付き距離）を塗り、外側に lw の黒い輪郭を付ける
  function paint(s, fill, lw = 2) {
    const xa = Math.max(1, Math.floor(s.x0 - lw - 1)), xb = Math.min(N - 2, Math.ceil(s.x1 + lw + 1));
    const ya = Math.max(1, Math.floor(s.y0 - lw - 1)), yb = Math.min(N - 2, Math.ceil(s.y1 + lw + 1));
    const call = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d <= 0) {
          const c = call ? fill(x, y, d) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= lw) g[y * N + x] = 1;
      }
    }
  }
  const shape = (x0, y0, x1, y1, d) => ({ x0, y0, x1, y1, d });
  const circ = (cx, cy, r) => shape(cx - r, cy - r, cx + r, cy + r, (x, y) => Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r);
  function cap(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape(Math.min(ax, bx) - R, Math.min(ay, by) - R, Math.max(ax, bx) + R, Math.max(ay, by) + R, (x, y) => {
      let k = ((x - ax) * dx + (y - ay) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x - ax - k * dx, ey = y - ay - k * dy;
      return Math.sqrt(ex * ex + ey * ey) - (r0 + (r1 - r0) * k);
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    return shape(x0, y0, x1, y1, (x, y) => {
      let best = 1e9, s = 1;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
        let k = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const bx = wx - ex * k, by = wy - ey * k, d = bx * bx + by * by;
        if (d < best) best = d;
        const a = y >= p[i][1], b = y < p[j][1], c = ex * wy > ey * wx;
        if ((a && b && c) || (!a && !b && !c)) s = -s;
      }
      return s * Math.sqrt(best);
    });
  }
  const uni = (...l) => shape(Math.min(...l.map(s => s.x0)), Math.min(...l.map(s => s.y0)),
    Math.max(...l.map(s => s.x1)), Math.max(...l.map(s => s.y1)), (x, y) => {
      let m = 1e9;
      for (let i = 0; i < l.length; i++) { const d = l[i].d(x, y); if (d < m) m = d; }
      return m;
    });
  // 複雑な形は距離を一度だけ計算して使い回す
  function field(s) {
    const f = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f[y * N + x] = s.d(x, y);
    return shape(s.x0, s.y0, s.x1, s.y1, (x, y) => {
      const i = Math.round(x), j = Math.round(y);
      return i < 0 || j < 0 || i >= N || j >= N ? 99 : f[j * N + i];
    });
  }
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  const SPARKS = {};
  function spark(x, y, size) {
    const r = Math.round(size);
    if (r < 2) return;
    let s = SPARKS[r];
    if (!s) {
      const inside = (a, b) => Math.abs(a) <= r && Math.abs(b) <= r && Math.abs(a * b) <= r * 0.55;
      s = SPARKS[r] = [];
      for (let b = -r - 2; b <= r + 2; b++) {
        for (let a = -r - 2; a <= r + 2; a++) {
          if (inside(a, b)) { s.push([a, b, 2]); continue; }
          let near = false;
          for (let j = -2; j <= 2 && !near; j++) {
            for (let i = -2; i <= 2; i++) if (i * i + j * j <= 4 && inside(a + i, b + j)) { near = true; break; }
          }
          if (near) s.push([a, b, 1]);
        }
      }
    }
    for (const p of s) dot(x + p[0], y + p[1], p[2]);
  }
  function twinkle(t, at, x, y, r) {
    const k = ((t - at) % LOOP + LOOP) % LOOP;
    if (k < 8) spark(x, y, r * [0.4, 0.65, 0.9, 1, 1, 0.85, 0.6, 0.4][k]);
  }
  const lobe = [
    ...bez([78, 42], [85, 23], [104, 16], [119, 24], 10),
    ...bez([119, 24], [143, 37], [144, 68], [126, 90], 14).slice(1),
    ...bez([126, 90], [112, 108], [92, 121], [78, 138], 12).slice(1)
  ];
  const HT = field(poly(lobe.concat(lobe.slice(1, -1).reverse().map(q => [156 - q[0], q[1]]))));
  const BEAT = [0, 1, 2, 3, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  function art(t) {
    const b = BEAT[t], s = 1 + b * 0.02;
    const both = shape(14, 14, 142, 142, (x, y) => (x < 78 ? HT.d((x - 78) / s + 78, (y - 80) / s + 80) : HT.d(x, y)));
    paint(both, (x, y, d) => {
      if (x >= 76 && x <= 79) return 1;
      if (x === 80 || x === 81) return 2;
      if (d > -3.5) return 2;
      if (d > -6) return 1;
      if (x < 76) {
        const q = Math.hypot(x - 48, y - 52);
        return tone(x, y, 0.6 + q / 110 - b * 0.03);
      }
      if ((x - y + 210) % 7 < 2) return 1;
      if (d > -18 && y > 58 && (x + y) % 7 < 2) return 1;
      return 2;
    }, 4);
    const lift = b;
    paint(uni(cap(34 - lift, 56 - lift, 37 - lift, 44 - lift, 3.5), cap(37 - lift, 44 - lift, 47 - lift, 36 - lift, 3.5)), 2, 0);
    paint(circ(34 - lift, 68 - lift, 3), 2, 0);
    paint(cap(90, 36, 104, 32, 2.5), 2, 1);
    if (b >= 2) {
      paint(cap(11, 30, 19, 37, 2), 1, 0);
      paint(cap(29, 12, 34, 20, 2), 1, 0);
      paint(cap(9, 56, 15, 58, 2), 1, 0);
      paint(cap(11, 30, 19, 37, 0.7), 2, 0);
      paint(cap(29, 12, 34, 20, 0.7), 2, 0);
    }
    twinkle(t, 10, 135, 20, 9);
    twinkle(t, 20, 24, 128, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_heart_half_mono;
},
function(){
const gui_star_three_mono = (() => {
  // 三つ星クリア評価　12fps・48コマ
  const LOOP = 48;
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // v は濃さ（0=白, 1=黒）の網点
  const tone = (x, y, v) => (v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 1 : 2);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形（符号付き距離）を塗り、外側に lw の黒い輪郭を付ける
  function paint(s, fill, lw = 2) {
    const xa = Math.max(1, Math.floor(s.x0 - lw - 1)), xb = Math.min(N - 2, Math.ceil(s.x1 + lw + 1));
    const ya = Math.max(1, Math.floor(s.y0 - lw - 1)), yb = Math.min(N - 2, Math.ceil(s.y1 + lw + 1));
    const call = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d <= 0) {
          const c = call ? fill(x, y, d) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= lw) g[y * N + x] = 1;
      }
    }
  }
  const shape = (x0, y0, x1, y1, d) => ({ x0, y0, x1, y1, d });
  const circ = (cx, cy, r) => shape(cx - r, cy - r, cx + r, cy + r, (x, y) => Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r);
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    return shape(x0, y0, x1, y1, (x, y) => {
      let best = 1e9, s = 1;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
        let k = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const bx = wx - ex * k, by = wy - ey * k, d = bx * bx + by * by;
        if (d < best) best = d;
        const a = y >= p[i][1], b = y < p[j][1], c = ex * wy > ey * wx;
        if ((a && b && c) || (!a && !b && !c)) s = -s;
      }
      return s * Math.sqrt(best);
    });
  }
  function star(cx, cy, R, r, rot = 0, n = 5) {
    const q = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
      q.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]);
    }
    return q;
  }
  const SPARKS = {};
  function spark(x, y, size) {
    const r = Math.round(size);
    if (r < 2) return;
    let s = SPARKS[r];
    if (!s) {
      const inside = (a, b) => Math.abs(a) <= r && Math.abs(b) <= r && Math.abs(a * b) <= r * 0.55;
      s = SPARKS[r] = [];
      for (let b = -r - 2; b <= r + 2; b++) {
        for (let a = -r - 2; a <= r + 2; a++) {
          if (inside(a, b)) { s.push([a, b, 2]); continue; }
          let near = false;
          for (let j = -2; j <= 2 && !near; j++) {
            for (let i = -2; i <= 2; i++) if (i * i + j * j <= 4 && inside(a + i, b + j)) { near = true; break; }
          }
          if (near) s.push([a, b, 1]);
        }
      }
    }
    for (const p of s) dot(x + p[0], y + p[1], p[2]);
  }
  function twinkle(t, at, x, y, r) {
    const k = ((t - at) % LOOP + LOOP) % LOOP;
    if (k < 8) spark(x, y, r * [0.4, 0.65, 0.9, 1, 1, 0.85, 0.6, 0.4][k]);
  }
  const STARS = [
    { x: 36, y: 86, R: 24, rot: -0.24, at: 4, gx: 48, gy: 122 },
    { x: 78, y: 59, R: 37, rot: 0, at: 17, gx: 78, gy: 130 },
    { x: 120, y: 86, R: 24, rot: 0.24, at: 30, gx: 108, gy: 122 }
  ];
  const STEP = TAU / 5;
  function big(cx, cy, R, rot, flash) {
    paint(poly(star(cx, cy, R, R * 0.5, rot)), (x, y, d) => {
      const rim = R > 30 ? 3 : 1.6;
      if (d > -rim) return 2;
      if (d > -rim - 1.3) return 1;
      const a = Math.atan2(y - cy, x - cx) - (rot - Math.PI / 2);
      const tip = Math.round(a / STEP), rel = Math.atan2(Math.sin(a - tip * STEP), Math.cos(a - tip * STEP));
      const dist = Math.hypot(x - cx, y - cy);
      if (Math.abs(rel) * dist < 0.9) return 2;
      if (Math.abs(Math.abs(rel) - STEP / 2) * dist < 0.7) return 1;
      const normal = rot - Math.PI / 2 + tip * STEP + (rel < 0 ? -1.3 : 1.3);
      const light = Math.cos(normal + Math.PI * 0.72);
      return tone(x, y, clamp(0.4 - light * 0.48) * (flash ? 0.3 : 1));
    }, 3);
    paint(circ(cx - R * 0.16, cy - R * 0.2, Math.max(1.8, R * 0.09)), 2, 0);
  }
  function art(t) {
    for (const i of [0, 2, 1]) {
      const s = STARS[i], k = t - s.at;
      const u = k >= 0 && k < 10 ? Math.sin((k / 10) * Math.PI) : 0;
      const dip = k === 10 || k === 11 ? 0.95 : 1;
      big(s.x, s.y - Math.round(7 * u), s.R * (1 + 0.08 * u) * dip, s.rot, u > 0.65);
    }
    STARS.forEach(s => {
      const lit = t >= s.at + 5 && t < 46;
      const r = lit && t < s.at + 10 ? 9 : 7;
      const gem = poly([[s.gx, s.gy - r], [s.gx + r, s.gy], [s.gx, s.gy + r], [s.gx - r, s.gy]]);
      paint(gem, (x, y, d) => {
        if (!lit) return d > -2 ? 2 : tone(x, y, 0.75);
        return x + y < s.gx + s.gy ? 2 : tone(x, y, 0.3);
      });
    });
    twinkle(t, 10, 20, 50, 8);
    twinkle(t, 24, 119, 30, 9);
    twinkle(t, 36, 136, 56, 7);
    twinkle(t, 43, 36, 24, 8);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_star_three_mono;
},
function(){
const gui_coin_gold_spin_mono = (() => {
  // 回転する金貨　12fps・24コマ
  const LOOP = 24;
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // v は濃さ（0=白, 1=黒）の網点
  const tone = (x, y, v) => (v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 1 : 2);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形（符号付き距離）を塗り、外側に lw の黒い輪郭を付ける
  function paint(s, fill, lw = 2) {
    const xa = Math.max(1, Math.floor(s.x0 - lw - 1)), xb = Math.min(N - 2, Math.ceil(s.x1 + lw + 1));
    const ya = Math.max(1, Math.floor(s.y0 - lw - 1)), yb = Math.min(N - 2, Math.ceil(s.y1 + lw + 1));
    const call = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d <= 0) {
          const c = call ? fill(x, y, d) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= lw) g[y * N + x] = 1;
      }
    }
  }
  const shape = (x0, y0, x1, y1, d) => ({ x0, y0, x1, y1, d });
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    return shape(x0, y0, x1, y1, (x, y) => {
      let best = 1e9, s = 1;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
        let k = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const bx = wx - ex * k, by = wy - ey * k, d = bx * bx + by * by;
        if (d < best) best = d;
        const a = y >= p[i][1], b = y < p[j][1], c = ex * wy > ey * wx;
        if ((a && b && c) || (!a && !b && !c)) s = -s;
      }
      return s * Math.sqrt(best);
    });
  }
  // 複雑な形は距離を一度だけ計算して使い回す
  function field(s) {
    const f = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f[y * N + x] = s.d(x, y);
    return shape(s.x0, s.y0, s.x1, s.y1, (x, y) => {
      const i = Math.round(x), j = Math.round(y);
      return i < 0 || j < 0 || i >= N || j >= N ? 99 : f[j * N + i];
    });
  }
  function star(cx, cy, R, r, rot = 0, n = 5) {
    const q = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
      q.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]);
    }
    return q;
  }
  // 部品をまとめて描き、全体の外周に黒い輪郭を付けて重ねる
  function layer(fn, lw = 2) {
    const prev = g, t = new Uint8Array(N * N);
    g = t; fn(); g = prev;
    const R = Math.ceil(lw), off = [];
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= lw * lw + 0.5) off.push([i, j]);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - N] && t[i + N])) continue;
        for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], 1);
      }
    }
    for (let i = 0; i < t.length; i++) if (t[i]) g[i] = t[i];
  }
  const SPARKS = {};
  function spark(x, y, size) {
    const r = Math.round(size);
    if (r < 2) return;
    let s = SPARKS[r];
    if (!s) {
      const inside = (a, b) => Math.abs(a) <= r && Math.abs(b) <= r && Math.abs(a * b) <= r * 0.55;
      s = SPARKS[r] = [];
      for (let b = -r - 2; b <= r + 2; b++) {
        for (let a = -r - 2; a <= r + 2; a++) {
          if (inside(a, b)) { s.push([a, b, 2]); continue; }
          let near = false;
          for (let j = -2; j <= 2 && !near; j++) {
            for (let i = -2; i <= 2; i++) if (i * i + j * j <= 4 && inside(a + i, b + j)) { near = true; break; }
          }
          if (near) s.push([a, b, 1]);
        }
      }
    }
    for (const p of s) dot(x + p[0], y + p[1], p[2]);
  }
  function twinkle(t, at, x, y, r) {
    const k = ((t - at) % LOOP + LOOP) % LOOP;
    if (k < 8) spark(x, y, r * [0.4, 0.65, 0.9, 1, 1, 0.85, 0.6, 0.4][k]);
  }
  const R = 59, TH = 15, CX = 78, CY = 78;
  const EM = field(poly(star(78, 81, 29, 13)));
  const FIFTH = TAU / 5;
  function face(u, v, r, x, y, t) {
    if (r > R - 2) return 1;
    const lit = (u + v) / R;
    if (r > R - 8) return lit < -0.25 ? 2 : tone(x, y, lit < 0.5 ? 0.14 + lit * 0.2 : 0.55);
    if (r > R - 10) return 1;
    if (r > R - 17) {
      const m = Math.round(Math.atan2(v, u) / (TAU / 24)) * (TAU / 24);
      const du = u - Math.cos(m) * (R - 13.5), dv = v - Math.sin(m) * (R - 13.5), q = du * du + dv * dv;
      return q < 4.5 ? 2 : q < 10 ? 1 : tone(x, y, 0.34 + lit * 0.16);
    }
    if (r > R - 19) return 1;
    const d = EM.d(u + 78, v + 78);
    if (d <= -1.5) {
      const a = Math.atan2(v - 3, u) + Math.PI / 2, tip = Math.round(a / FIFTH);
      const normal = tip * FIFTH - Math.PI / 2 + (a < tip * FIFTH ? -1.25 : 1.25);
      return tone(x, y, clamp(0.28 - Math.cos(normal + Math.PI * 0.75) * 0.36));
    }
    if (d <= 2) return 1;
    if (Math.abs(u + v - (t * 11 - 80)) < 6) return 2;
    if (EM.d(u + 74, v + 74) <= 0) return 1;
    return tone(x, y, clamp(0.24 + lit * 0.34));
  }
  function art(t) {
    const a = (t / LOOP) * Math.PI, c = Math.cos(a), s = Math.sin(a);
    const k = Math.max(0.07, Math.abs(c)), off = ((c >= 0 ? 1 : -1) * s * TH) / 2;
    const fx = CX + off, bx = CX - off, lo = Math.min(fx, bx), hi = Math.max(fx, bx);
    layer(() => {
      for (let y = CY - R; y <= CY + R; y++) {
        const v = y - CY, hw = R * k * Math.sqrt(Math.max(0, 1 - (v * v) / (R * R)));
        for (let x = Math.ceil(lo - hw); x <= hi + hw; x++) {
          const u = (x - fx) / k, r = Math.sqrt(u * u + v * v);
          if (r <= R) dot(x, y, face(u, v, r, x, y, t));
          else if ((y & 3) < 2) dot(x, y, 1);
          else dot(x, y, v < -R * 0.45 ? 2 : tone(x, y, 0.15 + ((v + R) / (2 * R)) * 0.6));
        }
      }
    }, 3);
    twinkle(t, 0, 128, 28, 11);
    twinkle(t, 12, 27, 128, 9);
    twinkle(t, 6, 22, 30, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_coin_gold_spin_mono;
},
function(){
const gui_gem_diamond_ui_mono = (() => {
  // 課金ダイヤ宝石　12fps・48コマ
  const LOOP = 48;
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // v は濃さ（0=白, 1=黒）の網点
  const tone = (x, y, v) => (v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 1 : 2);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形（符号付き距離）を塗り、外側に lw の黒い輪郭を付ける
  function paint(s, fill, lw = 2) {
    const xa = Math.max(1, Math.floor(s.x0 - lw - 1)), xb = Math.min(N - 2, Math.ceil(s.x1 + lw + 1));
    const ya = Math.max(1, Math.floor(s.y0 - lw - 1)), yb = Math.min(N - 2, Math.ceil(s.y1 + lw + 1));
    const call = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d <= 0) {
          const c = call ? fill(x, y, d) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= lw) g[y * N + x] = 1;
      }
    }
  }
  const shape = (x0, y0, x1, y1, d) => ({ x0, y0, x1, y1, d });
  function cap(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape(Math.min(ax, bx) - R, Math.min(ay, by) - R, Math.max(ax, bx) + R, Math.max(ay, by) + R, (x, y) => {
      let k = ((x - ax) * dx + (y - ay) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x - ax - k * dx, ey = y - ay - k * dy;
      return Math.sqrt(ex * ex + ey * ey) - (r0 + (r1 - r0) * k);
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    return shape(x0, y0, x1, y1, (x, y) => {
      let best = 1e9, s = 1;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
        let k = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const bx = wx - ex * k, by = wy - ey * k, d = bx * bx + by * by;
        if (d < best) best = d;
        const a = y >= p[i][1], b = y < p[j][1], c = ex * wy > ey * wx;
        if ((a && b && c) || (!a && !b && !c)) s = -s;
      }
      return s * Math.sqrt(best);
    });
  }
  const uni = (...l) => shape(Math.min(...l.map(s => s.x0)), Math.min(...l.map(s => s.y0)),
    Math.max(...l.map(s => s.x1)), Math.max(...l.map(s => s.y1)), (x, y) => {
      let m = 1e9;
      for (let i = 0; i < l.length; i++) { const d = l[i].d(x, y); if (d < m) m = d; }
      return m;
    });
  function bake(fn) {
    const prev = g, t = new Uint8Array(N * N);
    g = t; fn(); g = prev;
    return t;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let y = 1; y < N - 1; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 1; x < N - 1; x++) {
        const c = L[sy * N + x - dx];
        if (c) g[y * N + x] = c;
      }
    }
  }
  const SPARKS = {};
  function spark(x, y, size) {
    const r = Math.round(size);
    if (r < 2) return;
    let s = SPARKS[r];
    if (!s) {
      const inside = (a, b) => Math.abs(a) <= r && Math.abs(b) <= r && Math.abs(a * b) <= r * 0.55;
      s = SPARKS[r] = [];
      for (let b = -r - 2; b <= r + 2; b++) {
        for (let a = -r - 2; a <= r + 2; a++) {
          if (inside(a, b)) { s.push([a, b, 2]); continue; }
          let near = false;
          for (let j = -2; j <= 2 && !near; j++) {
            for (let i = -2; i <= 2; i++) if (i * i + j * j <= 4 && inside(a + i, b + j)) { near = true; break; }
          }
          if (near) s.push([a, b, 1]);
        }
      }
    }
    for (const p of s) dot(x + p[0], y + p[1], p[2]);
  }
  function twinkle(t, at, x, y, r) {
    const k = ((t - at) % LOOP + LOOP) % LOOP;
    if (k < 8) spark(x, y, r * [0.4, 0.65, 0.9, 1, 1, 0.85, 0.6, 0.4][k]);
  }
  const T0 = [45, 31], T1 = [66, 31], T2 = [90, 31], T3 = [111, 31];
  const G0 = [15, 63], G1 = [44, 63], G2 = [78, 63], G3 = [112, 63], G4 = [141, 63];
  const M1 = [61, 63], M2 = [95, 63], TIP = [78, 138];
  // [頂点, 濃さ, 線彫りか]
  const FACETS = [
    [[G0, T0, G1], 0.52, 0], [[T0, T1, G1], 0.16, 0], [[T1, G2, G1], 0.36, 0], [[T1, T2, G2], 0.05, 0],
    [[T2, G3, G2], 0.26, 0], [[T2, T3, G3], 0.12, 0], [[T3, G4, G3], 0.64, 0],
    [[G0, G1, TIP], 0.45, 1], [[G1, M1, TIP], 0.18, 0], [[M1, G2, TIP], 0.55, 1],
    [[G2, M2, TIP], 0.08, 0], [[M2, G3, TIP], 0.66, 1], [[G3, G4, TIP], 0.84, 0]
  ];
  const MAP = new Int8Array(N * N).fill(-1);
  const LINE = bake(() => {
    paint(poly([G0, T0, T3, G4, TIP]), 0, 3);
    FACETS.forEach((f, i) => {
      const s = poly(f[0]);
      for (let y = 31; y <= 138; y++) {
        for (let x = 15; x <= 141; x++) {
          const d = s.d(x, y);
          if (d > 0.3) continue;
          MAP[y * N + x] = i;
          if (d > -1.1) dot(x, y, 1);
          else if (d > -2.3 && s.d(x - 3, y - 3) > 0) dot(x, y, 2);
        }
      }
    });
  });
  function art(t) {
    const dy = Math.round(3 * Math.sin((t / LOOP) * TAU));
    const glint = ((t / LOOP) * 26) % 13;
    for (let y = 31; y <= 138; y++) {
      for (let x = 15; x <= 141; x++) {
        const i = MAP[y * N + x];
        if (i < 0) continue;
        const gap = Math.abs(((i - glint + 19.5) % 13) - 6.5);
        let v = FACETS[i][1] - (gap < 1 ? 0.4 : gap < 2 ? 0.18 : 0) + (gap > 5.5 ? 0.24 : 0);
        v = clamp(v);
        dot(x, y + dy, FACETS[i][2] ? ((x + y * 2) % 6 < v * 6 ? 1 : 2) : tone(x, y, v));
      }
    }
    stamp(LINE, 0, dy);
    paint(uni(cap(51, 40 + dy, 63, 35 + dy, 2), cap(35, 55 + dy, 44, 45 + dy, 2)), 2, 0);
    paint(cap(31, 70 + dy, 55, 99 + dy, 2.5, 0.5), 2, 0);
    paint(cap(60, 105 + dy, 65, 113 + dy, 1.5, 0.5), 2, 0);
    for (let i = 0; i < 4; i++) {
      const a = (t / LOOP) * TAU + (i * TAU) / 4 + 0.5;
      const x = 78 + Math.cos(a) * 62, y = 78 + Math.sin(a) * 44;
      if (y < 52 || y > 88) spark(Math.round(x), Math.round(y), 4);
    }
    twinkle(t, 0, 24, 30, 10);
    twinkle(t, 13, 130, 116, 9);
    twinkle(t, 25, 132, 30, 8);
    twinkle(t, 34, 26, 116, 8);
    twinkle(t, 42, 90, 52 + dy, 9);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_gem_diamond_ui_mono;
},
function(){
const gui_flag_checkpoint_mono = (() => {
  // 中間地点の赤旗　12fps・24コマ
  const LOOP = 24;
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // v は濃さ（0=白, 1=黒）の網点
  const tone = (x, y, v) => (v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 1 : 2);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形（符号付き距離）を塗り、外側に lw の黒い輪郭を付ける
  function paint(s, fill, lw = 2) {
    const xa = Math.max(1, Math.floor(s.x0 - lw - 1)), xb = Math.min(N - 2, Math.ceil(s.x1 + lw + 1));
    const ya = Math.max(1, Math.floor(s.y0 - lw - 1)), yb = Math.min(N - 2, Math.ceil(s.y1 + lw + 1));
    const call = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d <= 0) {
          const c = call ? fill(x, y, d) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= lw) g[y * N + x] = 1;
      }
    }
  }
  const shape = (x0, y0, x1, y1, d) => ({ x0, y0, x1, y1, d });
  const circ = (cx, cy, r) => shape(cx - r, cy - r, cx + r, cy + r, (x, y) => Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r);
  const ell = (cx, cy, rx, ry) => shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return (Math.sqrt(u * u + v * v) - 1) * Math.min(rx, ry);
  });
  const rbox = (cx, cy, hw, hh, r = 0) => shape(cx - hw, cy - hh, cx + hw, cy + hh, (x, y) => {
    const qx = Math.abs(x - cx) - hw + r, qy = Math.abs(y - cy) - hh + r;
    const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0;
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r;
  });
  function cap(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape(Math.min(ax, bx) - R, Math.min(ay, by) - R, Math.max(ax, bx) + R, Math.max(ay, by) + R, (x, y) => {
      let k = ((x - ax) * dx + (y - ay) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x - ax - k * dx, ey = y - ay - k * dy;
      return Math.sqrt(ex * ex + ey * ey) - (r0 + (r1 - r0) * k);
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    return shape(x0, y0, x1, y1, (x, y) => {
      let best = 1e9, s = 1;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
        let k = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const bx = wx - ex * k, by = wy - ey * k, d = bx * bx + by * by;
        if (d < best) best = d;
        const a = y >= p[i][1], b = y < p[j][1], c = ex * wy > ey * wx;
        if ((a && b && c) || (!a && !b && !c)) s = -s;
      }
      return s * Math.sqrt(best);
    });
  }
  function star(cx, cy, R, r, rot = 0, n = 5) {
    const q = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
      q.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]);
    }
    return q;
  }
  function bake(fn) {
    const prev = g, t = new Uint8Array(N * N);
    g = t; fn(); g = prev;
    return t;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let y = 1; y < N - 1; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 1; x < N - 1; x++) {
        const c = L[sy * N + x - dx];
        if (c) g[y * N + x] = c;
      }
    }
  }
  const SPARKS = {};
  function spark(x, y, size) {
    const r = Math.round(size);
    if (r < 2) return;
    let s = SPARKS[r];
    if (!s) {
      const inside = (a, b) => Math.abs(a) <= r && Math.abs(b) <= r && Math.abs(a * b) <= r * 0.55;
      s = SPARKS[r] = [];
      for (let b = -r - 2; b <= r + 2; b++) {
        for (let a = -r - 2; a <= r + 2; a++) {
          if (inside(a, b)) { s.push([a, b, 2]); continue; }
          let near = false;
          for (let j = -2; j <= 2 && !near; j++) {
            for (let i = -2; i <= 2; i++) if (i * i + j * j <= 4 && inside(a + i, b + j)) { near = true; break; }
          }
          if (near) s.push([a, b, 1]);
        }
      }
    }
    for (const p of s) dot(x + p[0], y + p[1], p[2]);
  }
  function twinkle(t, at, x, y, r) {
    const k = ((t - at) % LOOP + LOOP) % LOOP;
    if (k < 8) spark(x, y, r * [0.4, 0.65, 0.9, 1, 1, 0.85, 0.6, 0.4][k]);
  }
  const POST = bake(() => {
    paint(ell(44, 134, 31, 9), (x, y) => tone(x, y, y < 132 ? 0.14 : 0.45));
    paint(poly([[27, 134], [34, 117], [54, 117], [61, 134]]), (x, y) => {
      if (y === 125 || y === 126 || (y < 125 && x === 45) || (y > 126 && (x === 37 || x === 52))) return 1;
      if (y < 120) return 2;
      return tone(x, y, x < 44 ? 0.18 : 0.52);
    });
    for (const [x, y] of [[19, 136], [70, 136]]) {
      for (const [ox, h] of [[-5, 7], [0, 12], [5, 8]]) paint(cap(x, y, x + ox, y - h, 2, 0.5), 2, 1.5);
    }
    paint(rbox(44, 71, 4, 49, 2), x => (x < 43 ? 2 : x < 45 ? 1 : x < 47 ? 2 : 1));
    paint(rbox(44, 27, 6, 3, 1), (x, y) => (y < 27 ? 2 : tone(x, y, 0.5)));
    paint(circ(44, 18, 8), (x, y) => tone(x, y, clamp(Math.hypot(x - 41, y - 15) / 12 - 0.12)), 2.5);
  });
  function art(t) {
    const w = (t / LOOP) * TAU * 2;
    const wave = x => { const u = (x - 49) / 89; return 7 * u * Math.sin(u * 7.5 - w); };
    const top = x => 27 + ((x - 49) / 89) * 27 + wave(x);
    const foot = x => 84 - ((x - 49) / 89) * 27 + wave(x);
    stamp(POST);
    const flag = shape(49, 18, 137, 94, (x, y) => Math.max(49 - x, x - 137, top(x) - y, y - foot(x)));
    paint(flag, (x, y) => {
      const slope = Math.cos(((x - 49) / 89) * 7.5 - w);
      const a = y - top(x), b = foot(x) - y;
      if (a < 3) return 2;
      if (a < 5) return 1;
      if (b < 5) return 1;
      if (x < 53) return 1;
      if (slope > 0.55) return tone(x, y, 0.4);
      if (slope < -0.55) return tone(x, y, 0.94);
      return tone(x, y, 0.72);
    }, 3);
    const ey = (top(73) + foot(73)) / 2;
    paint(poly(star(73, ey, 13, 6)), (x, y) => (x < 74 ? 2 : tone(x, y, 0.16)), 2.5);
    for (const [y, off, len] of [[100, 0, 28], [114, 13, 22], [127, 7, 17]]) {
      const x = Math.round(60 + ((t + off) % 24) * 2.1);
      const curl = [[x, y]];
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI / 2 - (i / 8) * Math.PI * 1.5;
        curl.push([x + len + Math.cos(a) * 4, y - 4 + Math.sin(a) * 4]);
      }
      for (let i = 1; i < curl.length; i++) paint(cap(curl[i - 1][0], curl[i - 1][1], curl[i][0], curl[i][1], i === 1 ? 0.5 : 1.1, 1.1), 1, 0);
    }
    twinkle(t, 3, 55, 15, 7);
    twinkle(t, 15, 129, 128, 8);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_flag_checkpoint_mono;
},
function(){
const gui_key_gold_ui_mono = (() => {
  // 金の扉カギ印　12fps・48コマ
  const LOOP = 48;
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // v は濃さ（0=白, 1=黒）の網点
  const tone = (x, y, v) => (v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 1 : 2);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形（符号付き距離）を塗り、外側に lw の黒い輪郭を付ける
  function paint(s, fill, lw = 2) {
    const xa = Math.max(1, Math.floor(s.x0 - lw - 1)), xb = Math.min(N - 2, Math.ceil(s.x1 + lw + 1));
    const ya = Math.max(1, Math.floor(s.y0 - lw - 1)), yb = Math.min(N - 2, Math.ceil(s.y1 + lw + 1));
    const call = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d <= 0) {
          const c = call ? fill(x, y, d) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= lw) g[y * N + x] = 1;
      }
    }
  }
  const shape = (x0, y0, x1, y1, d) => ({ x0, y0, x1, y1, d });
  const circ = (cx, cy, r) => shape(cx - r, cy - r, cx + r, cy + r, (x, y) => Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r);
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    return shape(x0, y0, x1, y1, (x, y) => {
      let best = 1e9, s = 1;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
        let k = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const bx = wx - ex * k, by = wy - ey * k, d = bx * bx + by * by;
        if (d < best) best = d;
        const a = y >= p[i][1], b = y < p[j][1], c = ex * wy > ey * wx;
        if ((a && b && c) || (!a && !b && !c)) s = -s;
      }
      return s * Math.sqrt(best);
    });
  }
  function bake(fn) {
    const prev = g, t = new Uint8Array(N * N);
    g = t; fn(); g = prev;
    return t;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let y = 1; y < N - 1; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 1; x < N - 1; x++) {
        const c = L[sy * N + x - dx];
        if (c) g[y * N + x] = c;
      }
    }
  }
  const SPARKS = {};
  function spark(x, y, size) {
    const r = Math.round(size);
    if (r < 2) return;
    let s = SPARKS[r];
    if (!s) {
      const inside = (a, b) => Math.abs(a) <= r && Math.abs(b) <= r && Math.abs(a * b) <= r * 0.55;
      s = SPARKS[r] = [];
      for (let b = -r - 2; b <= r + 2; b++) {
        for (let a = -r - 2; a <= r + 2; a++) {
          if (inside(a, b)) { s.push([a, b, 2]); continue; }
          let near = false;
          for (let j = -2; j <= 2 && !near; j++) {
            for (let i = -2; i <= 2; i++) if (i * i + j * j <= 4 && inside(a + i, b + j)) { near = true; break; }
          }
          if (near) s.push([a, b, 1]);
        }
      }
    }
    for (const p of s) dot(x + p[0], y + p[1], p[2]);
  }
  function twinkle(t, at, x, y, r) {
    const k = ((t - at) % LOOP + LOOP) % LOOP;
    if (k < 8) spark(x, y, r * [0.4, 0.65, 0.9, 1, 1, 0.85, 0.6, 0.4][k]);
  }
  const FRAME = bake(() => {
    paint(circ(78, 78, 61), (x, y, d) => {
      const lit = (x + y - 156) / 86;
      if (d > -3) return lit < 0.15 ? 2 : tone(x, y, 0.5);
      if (d > -10) return lit < -0.35 ? 2 : tone(x, y, 0.16 + clamp(lit + 0.35) * 0.45);
      if (d > -11.5) return 1;
      if (d > -13) return lit > 0 ? 2 : 1;
      return tone(x, y, 0.72 + Math.hypot(x - 78, y - 78) / 160);
    }, 3);
    for (const [x, y] of [[78, 23], [133, 78], [78, 133], [23, 78]]) {
      paint(circ(x, y, 3.5), (px, py) => (px + py < x + y + 1 ? 2 : 1), 1.5);
    }
  });
  const box = (p, q, cp, cq, hp, hq) => Math.max(Math.abs(p - cp) - hp, Math.abs(q - cq) - hq);
  function art(t) {
    stamp(FRAME);
    const a = -Math.PI / 4 + 0.13 * Math.sin((t / LOOP) * TAU * 2);
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (x, y) => (x - 78) * ca + (y - 78) * sa;
    const Q = (x, y) => (y - 78) * ca - (x - 78) * sa;
    const key = shape(30, 30, 126, 126, (x, y) => {
      const p = P(x, y), q = Q(x, y), ring = Math.hypot(p + 23, q);
      return Math.min(Math.max(ring - 17, 7 - ring), box(p, q, 15, 0, 25, 4.5), box(p, q, -4, 0, 3, 8.5),
        box(p, q, 26, 9, 3.5, 8), box(p, q, 36, 8, 3.5, 7), Math.hypot(p - 40, q) - 5);
    });
    paint(key, (x, y, d) => {
      const p = P(x, y), q = Q(x, y), ring = Math.hypot(p + 23, q);
      if (ring < 18 && ring > 11 && ring < 12.6) return 1;
      if (p > 2 && p < 22 && Math.abs(q - 0.5) < 0.8) return 1;
      if (p > -2.5 && p < -0.8 && d < -0.5) return 1;
      if (ring <= 17) return (p + 23) * 0.4 + q > 4 ? tone(x, y, 0.38) : 2;
      return q > 1.6 ? tone(x, y, q > 10 ? 0.5 : 0.3) : 2;
    }, 3);
    const gx = 78 - 45 * ca, gy = 78 - 45 * sa;
    paint(poly([[gx, gy - 5], [gx + 5, gy], [gx, gy + 5], [gx - 5, gy]]), (x, y) => (x + y < gx + gy ? 2 : tone(x, y, 0.45)), 2);
    const pulse = t % 24;
    if (pulse < 14) spark(Math.round(78 + 44 * ca), Math.round(78 + 44 * sa) - 2, [3, 4, 6, 8, 10, 11, 11, 10, 8, 7, 5, 4, 3, 2][pulse]);
    twinkle(t, 14, 47, 45, 6);
    twinkle(t, 34, 103, 108, 7);
    twinkle(t, 44, 134, 24, 8);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_key_gold_ui_mono;
},
function(){
const gui_potion_slot_mono = (() => {
  // 薬瓶スロット印　12fps・48コマ
  const LOOP = 48;
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // v は濃さ（0=白, 1=黒）の網点
  const tone = (x, y, v) => (v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 1 : 2);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形（符号付き距離）を塗り、外側に lw の黒い輪郭を付ける
  function paint(s, fill, lw = 2) {
    const xa = Math.max(1, Math.floor(s.x0 - lw - 1)), xb = Math.min(N - 2, Math.ceil(s.x1 + lw + 1));
    const ya = Math.max(1, Math.floor(s.y0 - lw - 1)), yb = Math.min(N - 2, Math.ceil(s.y1 + lw + 1));
    const call = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d <= 0) {
          const c = call ? fill(x, y, d) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= lw) g[y * N + x] = 1;
      }
    }
  }
  const shape = (x0, y0, x1, y1, d) => ({ x0, y0, x1, y1, d });
  const circ = (cx, cy, r) => shape(cx - r, cy - r, cx + r, cy + r, (x, y) => Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r);
  const rbox = (cx, cy, hw, hh, r = 0) => shape(cx - hw, cy - hh, cx + hw, cy + hh, (x, y) => {
    const qx = Math.abs(x - cx) - hw + r, qy = Math.abs(y - cy) - hh + r;
    const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0;
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r;
  });
  function cap(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape(Math.min(ax, bx) - R, Math.min(ay, by) - R, Math.max(ax, bx) + R, Math.max(ay, by) + R, (x, y) => {
      let k = ((x - ax) * dx + (y - ay) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x - ax - k * dx, ey = y - ay - k * dy;
      return Math.sqrt(ex * ex + ey * ey) - (r0 + (r1 - r0) * k);
    });
  }
  const uni = (...l) => shape(Math.min(...l.map(s => s.x0)), Math.min(...l.map(s => s.y0)),
    Math.max(...l.map(s => s.x1)), Math.max(...l.map(s => s.y1)), (x, y) => {
      let m = 1e9;
      for (let i = 0; i < l.length; i++) { const d = l[i].d(x, y); if (d < m) m = d; }
      return m;
    });
  // 複雑な形は距離を一度だけ計算して使い回す
  function field(s) {
    const f = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f[y * N + x] = s.d(x, y);
    return shape(s.x0, s.y0, s.x1, s.y1, (x, y) => {
      const i = Math.round(x), j = Math.round(y);
      return i < 0 || j < 0 || i >= N || j >= N ? 99 : f[j * N + i];
    });
  }
  function bake(fn) {
    const prev = g, t = new Uint8Array(N * N);
    g = t; fn(); g = prev;
    return t;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let y = 1; y < N - 1; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 1; x < N - 1; x++) {
        const c = L[sy * N + x - dx];
        if (c) g[y * N + x] = c;
      }
    }
  }
  const SPARKS = {};
  function spark(x, y, size) {
    const r = Math.round(size);
    if (r < 2) return;
    let s = SPARKS[r];
    if (!s) {
      const inside = (a, b) => Math.abs(a) <= r && Math.abs(b) <= r && Math.abs(a * b) <= r * 0.55;
      s = SPARKS[r] = [];
      for (let b = -r - 2; b <= r + 2; b++) {
        for (let a = -r - 2; a <= r + 2; a++) {
          if (inside(a, b)) { s.push([a, b, 2]); continue; }
          let near = false;
          for (let j = -2; j <= 2 && !near; j++) {
            for (let i = -2; i <= 2; i++) if (i * i + j * j <= 4 && inside(a + i, b + j)) { near = true; break; }
          }
          if (near) s.push([a, b, 1]);
        }
      }
    }
    for (const p of s) dot(x + p[0], y + p[1], p[2]);
  }
  function twinkle(t, at, x, y, r) {
    const k = ((t - at) % LOOP + LOOP) % LOOP;
    if (k < 8) spark(x, y, r * [0.4, 0.65, 0.9, 1, 1, 0.85, 0.6, 0.4][k]);
  }
  const SLOT = bake(() => {
    paint(rbox(78, 78, 62, 62, 20), (x, y, d) => {
      const lit = (x + y - 156) / 124;
      if (d > -3) return lit < 0.25 ? 2 : tone(x, y, 0.5);
      if (d > -10) return tone(x, y, 0.2 + clamp(lit + 0.45) * 0.34);
      if (d > -11.5) return 2;
      if (d > -14) return 1;
      return tone(x, y, 0.73 + Math.hypot(x - 78, y - 88) / 170);
    }, 3);
    for (const [x, y] of [[26, 26], [130, 26], [26, 130], [130, 130]]) {
      paint(circ(x, y, 4.5), (px, py) => (px + py < x + y + 2 ? 2 : tone(px, py, 0.55)), 2);
      paint(circ(x, y, 1), 1, 0);
    }
  });
  const GLASS = field(uni(circ(78, 95, 31), rbox(78, 62, 11, 16, 3)));
  function art(t) {
    const w = (t / LOOP) * TAU;
    stamp(SLOT);
    const level = x => 86 + 3.5 * Math.sin(x * 0.12 + w * 3) + 1.5 * Math.sin(w * 2);
    paint(GLASS, (x, y, d) => {
      if (d > -2.5) return 2;
      if (d > -4) return 1;
      const k = y - level(x);
      if (k < 0) return tone(x, y, x > 90 ? 0.22 : 0.05);
      if (k < 2.5) return 2;
      if (k < 4.5) return 1;
      return tone(x, y, 0.56 + clamp((x - 58) / 50) * 0.42);
    }, 3);
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 24) / 24;
      const x = 68 + i * 8 + Math.sin(p * TAU + i) * 2.5, y = 117 - p * 30;
      if (y > level(x) + 6) paint(circ(x, y, i % 2 ? 2.8 : 1.8), 2, 1.2);
    }
    paint(uni(cap(54, 91, 56, 104, 2.5), cap(56, 104, 64, 115, 2.5)), 2, 0);
    paint(circ(56, 81, 2.5), 2, 0);
    paint(cap(71, 53, 71, 66, 1.5), 1, 0);
    paint(rbox(78, 47, 16, 5, 3), (x, y) => (y < 47 ? 2 : tone(x, y, x > 82 ? 0.5 : 0.18)), 2.5);
    paint(rbox(78, 34, 11, 8, 3), (x, y) => {
      if (y < 30) return 2;
      if ((x * 5 + y * 7) % 13 === 0) return 1;
      return tone(x, y, x > 82 ? 0.75 : 0.45);
    }, 2.5);
    // 枠を一周する光
    for (const [lag, size] of [[0, 10], [4, 5]]) {
      const a = ((t - lag) / LOOP) * TAU - (Math.PI * 3) / 4;
      const m = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
      let px = (Math.cos(a) / m) * 56, py = (Math.sin(a) / m) * 56;
      if (Math.abs(px) > 42 && Math.abs(py) > 42) {
        const ox = Math.sign(px) * 42, oy = Math.sign(py) * 42, n = Math.hypot(px - ox, py - oy);
        px = ox + ((px - ox) / n) * 14; py = oy + ((py - oy) / n) * 14;
      }
      spark(Math.round(78 + px), Math.round(78 + py), size);
    }
    twinkle(t, 6, 103, 62, 7);
    twinkle(t, 30, 50, 54, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_potion_slot_mono;
},
function(){
const gui_map_pin_quest_mono = (() => {
  // クエスト目的旗　12fps・24コマ
  const LOOP = 24;
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // v は濃さ（0=白, 1=黒）の網点
  const tone = (x, y, v) => (v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 1 : 2);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形（符号付き距離）を塗り、外側に lw の黒い輪郭を付ける
  function paint(s, fill, lw = 2) {
    const xa = Math.max(1, Math.floor(s.x0 - lw - 1)), xb = Math.min(N - 2, Math.ceil(s.x1 + lw + 1));
    const ya = Math.max(1, Math.floor(s.y0 - lw - 1)), yb = Math.min(N - 2, Math.ceil(s.y1 + lw + 1));
    const call = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d <= 0) {
          const c = call ? fill(x, y, d) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= lw) g[y * N + x] = 1;
      }
    }
  }
  const shape = (x0, y0, x1, y1, d) => ({ x0, y0, x1, y1, d });
  const circ = (cx, cy, r) => shape(cx - r, cy - r, cx + r, cy + r, (x, y) => Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r);
  const ell = (cx, cy, rx, ry) => shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return (Math.sqrt(u * u + v * v) - 1) * Math.min(rx, ry);
  });
  const rbox = (cx, cy, hw, hh, r = 0) => shape(cx - hw, cy - hh, cx + hw, cy + hh, (x, y) => {
    const qx = Math.abs(x - cx) - hw + r, qy = Math.abs(y - cy) - hh + r;
    const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0;
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r;
  });
  function cap(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape(Math.min(ax, bx) - R, Math.min(ay, by) - R, Math.max(ax, bx) + R, Math.max(ay, by) + R, (x, y) => {
      let k = ((x - ax) * dx + (y - ay) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x - ax - k * dx, ey = y - ay - k * dy;
      return Math.sqrt(ex * ex + ey * ey) - (r0 + (r1 - r0) * k);
    });
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    return shape(x0, y0, x1, y1, (x, y) => {
      let best = 1e9, s = 1;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1];
        let k = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const bx = wx - ex * k, by = wy - ey * k, d = bx * bx + by * by;
        if (d < best) best = d;
        const a = y >= p[i][1], b = y < p[j][1], c = ex * wy > ey * wx;
        if ((a && b && c) || (!a && !b && !c)) s = -s;
      }
      return s * Math.sqrt(best);
    });
  }
  const uni = (...l) => shape(Math.min(...l.map(s => s.x0)), Math.min(...l.map(s => s.y0)),
    Math.max(...l.map(s => s.x1)), Math.max(...l.map(s => s.y1)), (x, y) => {
      let m = 1e9;
      for (let i = 0; i < l.length; i++) { const d = l[i].d(x, y); if (d < m) m = d; }
      return m;
    });
  function bake(fn) {
    const prev = g, t = new Uint8Array(N * N);
    g = t; fn(); g = prev;
    return t;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let y = 1; y < N - 1; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 1; x < N - 1; x++) {
        const c = L[sy * N + x - dx];
        if (c) g[y * N + x] = c;
      }
    }
  }
  const SPARKS = {};
  function spark(x, y, size) {
    const r = Math.round(size);
    if (r < 2) return;
    let s = SPARKS[r];
    if (!s) {
      const inside = (a, b) => Math.abs(a) <= r && Math.abs(b) <= r && Math.abs(a * b) <= r * 0.55;
      s = SPARKS[r] = [];
      for (let b = -r - 2; b <= r + 2; b++) {
        for (let a = -r - 2; a <= r + 2; a++) {
          if (inside(a, b)) { s.push([a, b, 2]); continue; }
          let near = false;
          for (let j = -2; j <= 2 && !near; j++) {
            for (let i = -2; i <= 2; i++) if (i * i + j * j <= 4 && inside(a + i, b + j)) { near = true; break; }
          }
          if (near) s.push([a, b, 1]);
        }
      }
    }
    for (const p of s) dot(x + p[0], y + p[1], p[2]);
  }
  function twinkle(t, at, x, y, r) {
    const k = ((t - at) % LOOP + LOOP) % LOOP;
    if (k < 8) spark(x, y, r * [0.4, 0.65, 0.9, 1, 1, 0.85, 0.6, 0.4][k]);
  }
  const CX = 72, CY = 91;
  const MAPBASE = bake(() => {
    paint(circ(CX, CY, 51), (x, y, d) => {
      const lit = (x - CX + y - CY) / 72;
      if (d > -2.5) return 2;
      if (d > -10) return lit < -0.4 ? 2 : tone(x, y, 0.18 + clamp(lit + 0.4) * 0.46);
      if (d > -12.5) return 1;
      const river = Math.abs(x - (96 + 6 * Math.sin(y * 0.14)));
      if (y > 88 && river < 5) return river > 3.2 ? 1 : (y + Math.round(river)) % 5 < 1 ? 1 : 2;
      return tone(x, y, d > -17 ? 0.3 : 0.07);
    }, 3);
    for (const [x, y] of [[40, 82], [52, 74], [58, 90]]) {
      paint(rbox(x, y + 8, 1.2, 3), 1, 0);
      paint(poly([[x, y - 11], [x + 5, y - 3], [x + 2.5, y - 3], [x + 7, y + 5], [x - 7, y + 5], [x - 2.5, y - 3], [x - 5, y - 3]]),
        (px, py) => (px < x ? tone(px, py, 0.3) : tone(px, py, 0.8)), 1.8);
    }
    paint(poly([[84, 86], [97, 66], [110, 86]]), (x, y) => (x < 97 ? 2 : tone(x, y, 0.55)), 1.8);
    paint(poly([[97, 88], [105, 75], [114, 88]]), (x, y) => (x < 105 ? 2 : tone(x, y, 0.55)), 1.8);
    for (const [x, y] of [[47, 112], [54, 116], [62, 118], [70, 116], [75, 110], [75, 103]]) paint(circ(x, y, 2), 1, 0);
    paint(uni(cap(36, 102, 46, 112, 2), cap(46, 102, 36, 112, 2)), 1, 0);
    paint(ell(73, 98, 10, 3.5), 1, 0);
  });
  function art(t) {
    const w = (t / LOOP) * TAU;
    const lit = t % 12 < 6;
    stamp(MAPBASE);
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12 + TAU / 24;
      const on = (i + Math.floor(t / 2)) % 4 === 0;
      paint(circ(CX + Math.cos(a) * 45, CY + Math.sin(a) * 45, on ? 2.8 : 1.6), 2, 1.5);
    }
    if (lit) {
      for (const deg of [15, 45, 138, 166, 194]) {
        const a = (deg * Math.PI) / 180, far = 60 + (t % 12 < 3 ? 0 : 1);
        paint(cap(CX + Math.cos(a) * 56, CY + Math.sin(a) * 56, CX + Math.cos(a) * far, CY + Math.sin(a) * far, 1.6), 1, 0);
      }
    }
    paint(rbox(72, 58, 3, 40, 2), x => (x < 72 ? 2 : x < 74 ? 1 : 2), 2);
    const wave = x => { const u = (x - 76) / 61; return 5.5 * u * Math.sin(u * 7 - w); };
    const top = x => 18 + ((x - 76) / 61) * 18 + wave(x);
    const foot = x => 55 - ((x - 76) / 61) * 18 + wave(x);
    paint(shape(76, 12, 136, 62, (x, y) => Math.max(76 - x, x - 136, top(x) - y, y - foot(x))), (x, y) => {
      const slope = Math.cos(((x - 76) / 61) * 7 - w);
      if (y - top(x) < 3) return 2;
      if (y - top(x) < 4.5 || foot(x) - y < 3.5) return 1;
      return tone(x, y, slope > 0.5 ? 0.42 : slope < -0.5 ? 0.96 : 0.72);
    }, 3);
    const ey = (top(94) + foot(94)) / 2 + 1;
    paint(poly([[94, ey - 8], [101, ey], [94, ey + 8], [87, ey]]), (x, y) => (x + y < 94 + ey ? 2 : tone(x, y, 0.14)), 2);
    paint(circ(72, 15, 5.5), (x, y) => (x + y < 86 ? 2 : tone(x, y, 0.5)), 2);
    twinkle(t, 2, 35, 48, 9);
    twinkle(t, 14, 128, 124, 8);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_map_pin_quest_mono;
}
]);
