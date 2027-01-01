window.pixelBatch("9811-mono",[
function(){
const gui_skull_danger_mono = (() => {
  // 危険ドクロ警告　12fps・24コマ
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
  // 複雑な形は距離を一度だけ計算して使い回す
  function field(s) {
    const f = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f[y * N + x] = s.d(x, y);
    return shape(s.x0, s.y0, s.x1, s.y1, (x, y) => {
      const i = Math.round(x), j = Math.round(y);
      return i < 0 || j < 0 || i >= N || j >= N ? 99 : f[j * N + i];
    });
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
  const PLATE = field(rbox(78, 78, 61, 61, 24));
  const BONES = bake(() => {
    layer(() => {
      for (const [ax, ay, bx, by] of [[47, 55, 109, 109], [109, 55, 47, 109]]) {
        const len = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / len, ny = (bx - ax) / len;
        const knobs = [[ax, ay], [bx, by]].flatMap(([x, y]) => [circ(x + nx * 5, y + ny * 5, 6), circ(x - nx * 5, y - ny * 5, 6)]);
        const bone = uni(cap(ax, ay, bx, by, 5), ...knobs);
        paint(bone, (x, y, d) => (d > -5 && bone.d(x + 3, y + 3) > 0 ? tone(x, y, 0.45) : 2), 2.5);
      }
    }, 2);
  });
  const EYE = [[55, 64], [74, 73], [73, 83], [64, 87], [56, 82]];
  function art(t) {
    const alert = t % 12 < 6, off = Math.round((t * 16) / 24);
    const dy = Math.round(2 * Math.sin((t / LOOP) * TAU));
    paint(PLATE, (x, y, d) => {
      if (d > -2.5) return 2;
      if (d > -4.5) return 1;
      if (d > -15) return (x + y + off) % 16 < 8 ? 1 : 2;
      if (d > -17) return 1;
      if (d > (alert ? -20.5 : -19)) return 2;
      const r = Math.hypot(x - 78, y - 76);
      return tone(x, y, alert ? 0.56 + r / 105 : 0.82 + r / 260);
    }, 3);
    stamp(BONES);
    const skull = uni(ell(78, 66 + dy, 31, 28), rbox(78, 84 + dy, 23, 12, 8), rbox(78, 98 + dy, 16, 10, 6));
    paint(skull, (x, y, d) => {
      if (d > -4 && skull.d(x - 3, y - 3) > 0) return 2;
      return tone(x, y, clamp((x - 76) * 0.012 + (y - dy - 70) * 0.009 + (d > -5 ? 0.15 : 0)));
    }, 3.5);
    paint(poly(EYE.map(q => [q[0], q[1] + dy])), 1, 0);
    paint(poly(EYE.map(q => [156 - q[0], q[1] + dy])), 1, 0);
    for (const x of [65, 91]) paint(circ(x, 78 + dy, alert ? 3.6 : 2), (px, py, d) => (alert && d > -1.5 ? tone(px, py, 0.4) : 2), 0);
    paint(poly([[78, 84 + dy], [84, 94 + dy], [78, 91 + dy], [72, 94 + dy]]), 1, 0);
    paint(cap(66, 99 + dy, 90, 99 + dy, 1), 1, 0);
    for (const x of [70, 78, 86]) paint(cap(x, 99 + dy, x, 106 + dy, 0.9), 1, 0);
    paint(uni(cap(88, 40 + dy, 84, 48 + dy, 0.8), cap(84, 48 + dy, 90, 53 + dy, 0.8), cap(90, 53 + dy, 88, 59 + dy, 0.6)), 1, 0);
    paint(cap(57, 52 + dy, 66, 44 + dy, 1.6), 2, 0);
    if (alert) {
      for (const [x, y, sx, sy] of [[12, 12, 1, 1], [144, 12, -1, 1], [12, 144, 1, -1], [144, 144, -1, -1]]) {
        paint(cap(x, y, x + sx * 7, y + sy * 7, 2), 1, 1);
        paint(cap(x + sx, y + sy, x + sx * 6, y + sy * 6, 0.6), 2, 0);
      }
    }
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
return gui_skull_danger_mono;
},
function(){
const gui_arrow_up_buff_mono = (() => {
  // ステータス上昇印　12fps・48コマ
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
  const ell = (cx, cy, rx, ry) => shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return (Math.sqrt(u * u + v * v) - 1) * Math.min(rx, ry);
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
  const RING = bake(() => {
    paint(ell(78, 132, 50, 11), (x, y) => {
      const r = Math.hypot((x - 78) / 50, (y - 132) / 11);
      if (r > 0.74) return tone(x, y, y < 132 ? 0.16 : 0.5);
      return r > 0.62 ? 1 : tone(x, y, 0.06);
    });
  });
  // 左右対称の山形は、辺を総当たりせず1回の計算で距離を出す
  const SLOPE = 26 / 46, COS = 46 / Math.hypot(46, 26), SIN = SLOPE * COS;
  function chevron(cy, s, extra = 0) {
    const w = 46 * s, h = 26 * s, th = 17 * s + extra, top = cy - 22 * s;
    // 外側は斜辺2本と端の縦辺までの実距離にして、角を丸く保つ
    const edge = (u, v) => {
      const k = clamp(u * COS + v * SIN, 0, w / COS);
      return Math.hypot(u - k * COS, v - k * SIN);
    };
    return shape(78 - w, top, 78 + w, top + h + th, (x, y) => {
      const u = Math.abs(x - 78), v = y - top, a = v - SLOPE * u;
      const d = Math.max(-a * COS, (a - th) * COS, u - w);
      return d <= 0 ? d : Math.min(edge(u, v), edge(u, v - th), Math.hypot(u - w, v - clamp(v, h, h + th)));
    });
  }
  function arrow(cy, s, kind) {
    if (s < 0.12) return;
    const depth = Math.round(6 * s), half = Math.round(depth / 2);
    paint(chevron(cy + half, s, depth - half), (x, y) => ((x + y) % 4 < 3 ? 1 : 2), 2.5);
    const c = chevron(cy, s);
    paint(c, (x, y, d) => {
      if (d > -2.5) return 2;
      if (d > -4) return 1;
      if (kind) return (x - y + 300) % 7 < 3 ? 1 : 2;
      return tone(x, y, x < 78 ? 0.08 : 0.34);
    }, 2.5);
    if (s > 0.6) paint(cap(78 - 36 * s, cy + 6 * s, 78 - 10 * s, cy - 10 * s, 1.8), 2, 0.8);
  }
  function art(t) {
    const step = Math.floor(t / 24), p = (t % 24) / 24;
    stamp(RING);
    const q = 1 + 15 * p;
    paint(ell(78, 132, q * 2, q * 0.42), (x, y) => (Math.hypot((x - 78) / (q * 2), (y - 132) / (q * 0.42)) > 0.72 ? 1 : 0), 0);
    arrow(44 - 24 * p, 1 - p, step);
    arrow(80 - 36 * p, 1, 1 - step);
    arrow(116 - 36 * p, p, step);
    for (const [x, off, len] of [[17, 0, 22], [26, 13, 13], [130, 7, 14], [139, 17, 22]]) {
      const k = ((t + off) % 24) / 24;
      const y = Math.round(112 - k * 82), l = Math.round(len * Math.sin(k * Math.PI));
      if (l > 2) paint(cap(x, y, x, y + l + 4, 1.2, 0.2), 1, 0);
    }
    twinkle(t, 2, 24, 34, 9);
    twinkle(t, 14, 131, 28, 10);
    twinkle(t, 27, 22, 96, 7);
    twinkle(t, 38, 134, 92, 7);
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
return gui_arrow_up_buff_mono;
},
function(){
const gui_arrow_down_debuff_mono = (() => {
  // ステータス低下印　12fps・48コマ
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
  const ell = (cx, cy, rx, ry) => shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return (Math.sqrt(u * u + v * v) - 1) * Math.min(rx, ry);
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
  const POOL = bake(() => {
    paint(ell(78, 134, 47, 10), (x, y) => {
      const r = Math.hypot((x - 78) / 47, (y - 134) / 10);
      return tone(x, y, r > 0.72 ? 0.82 : 0.42);
    });
  });
  function chevron(cy, s) {
    const w = 44 * s, h = 25 * s, th = 17 * s, foot = cy + 22 * s;
    return poly([[78, foot], [78 + w, foot - h], [78 + w, foot - h - th], [78, foot - th], [78 - w, foot - h - th], [78 - w, foot - h]]);
  }
  function arrow(cy, s, kind) {
    if (s < 0.12) return;
    const depth = Math.round(6 * s);
    paint(uni(chevron(cy + depth, s), chevron(cy + Math.round(depth / 2), s)), (x, y) => tone(x, y, 0.42), 2.5);
    const c = chevron(cy, s);
    paint(c, (x, y, d) => {
      if (d > -2) return 1;
      if (d > -4.2) return 2;
      if (d > -6) return 1;
      if (kind) return (x + y) % 5 < 2 || (x - y + 300) % 5 < 2 ? 1 : 2;
      return tone(x, y, x < 78 ? 0.76 : 0.92);
    }, 2.5);
  }
  function art(t) {
    const step = Math.floor(t / 24), p = (t % 24) / 24;
    stamp(POOL);
    arrow(94 + 22 * p, 1 - p, 1 - step);
    arrow(58 + 36 * p, 1, step);
    arrow(22 + 36 * p, p, 1 - step);
    for (const [x, off] of [[18, 0], [138, 13], [27, 26], [129, 37]]) {
      const k = ((t + off) % 48) / 48;
      const y = 34 + k * 84, r = k < 0.1 || k > 0.9 ? 2 : 3.6;
      paint(uni(circ(x, y, r), cap(x, y, x, y - r * 3.4, r * 0.72, 0.2)), (px, py) => (px + py < x + y - 1 ? 2 : tone(px, py, off % 2 ? 0.8 : 0.5)), 1.8);
    }
    for (const [x, off, len] of [[12, 5, 20], [144, 29, 18], [38, 15, 12], [120, 3, 12]]) {
      const k = ((t + off) % 24) / 24;
      const y = Math.round(14 + k * 40), l = Math.round(len * Math.sin(k * Math.PI));
      if (l > 2) paint(cap(x, y, x, y + l, 0.4, 1.8), 1, 0);
    }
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
return gui_arrow_down_debuff_mono;
},
function(){
const gui_mail_gift_box_mono = (() => {
  // プレゼント受信箱　12fps・24コマ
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
  const JUMP = [0, 0, 0, 0, 3, 6, 8, 10, 11, 10, 8, 6, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const SQUASH = [0, 1, 3, 5, -3, -2, 0, 0, 0, 0, 0, -1, -2, 1, 5, 4, 1, -1, 0, 0, 0, 0, 0, 0];
  function art(t) {
    const j = JUMP[t], s = SQUASH[t], wide = Math.round(s / 2);
    const base = 136 - j, top = base - 60 + s, L = 28 - wide, R = 104 + wide;
    paint(ell(76, 141, 52 - j * 1.6, 4), (x, y) => tone(x, y, 0.62), 0);
    const red = (x, y) => ((x + y + t * 8) % 96 < 7 ? 2 : (x - y + 300) % 6 < 2 ? tone(x, y, 0.4) : 1);
    paint(poly([[R, top], [R + 20, top - 13], [R + 20, base - 13], [R, base]]), (x, y) => tone(x, y, 0.36 + (x - R) / 70), 2.5);
    paint(poly([[R + 7, top - 5], [R + 13, top - 9], [R + 13, base - 9], [R + 7, base - 5]]), red, 1.5);
    paint(poly([[L, top], [R, top], [R, base], [L, base]]), (x, y) => {
      if (y < top + 8) return tone(x, y, 0.4);
      if (y > base - 4) return tone(x, y, 0.28);
      return x > R - 12 ? tone(x, y, 0.14) : 2;
    }, 2.5);
    paint(rbox(66, (top + base) / 2, 10, (base - top) / 2), red, 2);
    paint(cap(61, top + 10, 61, base - 5, 0.7), 2, 0);
    paint(poly([[L - 5, top - 14], [L + 15, top - 27], [R + 25, top - 27], [R + 5, top - 14]]), (x, y) => tone(x, y, y < top - 23 ? 0.2 : 0.06), 2.5);
    paint(poly([[R + 5, top - 14], [R + 25, top - 27], [R + 25, top - 11], [R + 5, top + 2]]), (x, y) => tone(x, y, 0.5), 2.5);
    paint(poly([[56, top - 14], [76, top - 27], [96, top - 27], [76, top - 14]]), red, 2);
    paint(poly([[L - 5, top - 14], [R + 5, top - 14], [R + 5, top + 2], [L - 5, top + 2]]), (x, y) => {
      if (y < top - 11) return 2;
      return y > top - 3 ? tone(x, y, 0.3) : x > R - 8 ? tone(x, y, 0.14) : 2;
    }, 2.5);
    paint(rbox(66, top - 6, 10, 8), red, 2);
    const ky = top - 22;
    for (const dir of [-1, 1]) {
      paint(poly([[76 + dir * 2, ky + 1], [76 + dir * 22, ky + 7], [76 + dir * 15, ky + 9], [76 + dir * 19, ky + 16], [76 - dir * 2, ky + 7]]), red, 2.2);
      const loop = poly([[76, ky - 3], [76 + dir * 12, ky - 18], [76 + dir * 24, ky - 19], [76 + dir * 30, ky - 11], [76 + dir * 25, ky - 1], [76 + dir * 12, ky + 3], [76, ky + 3]]);
      paint(loop, (x, y, d) => (d > -2 ? 2 : tone(x, y, clamp(0.5 + (y - ky + 18) * 0.022))), 2.8);
      paint(poly([[76 + dir * 7, ky - 1], [76 + dir * 16, ky - 12], [76 + dir * 24, ky - 11], [76 + dir * 20, ky - 3]]), 1, 0);
      paint(cap(76 + dir * 13, ky - 15, 76 + dir * 22, ky - 16, 1.1), 2, 0);
    }
    paint(rbox(76, ky, 8, 7.5, 5), (x, y) => (x + y < 74 + ky ? 2 : red(x, y)), 2.5);
    const beat = t % 12 < 4 ? 1.5 : 0, by = 36 - Math.round(j * 0.5);
    paint(circ(130, by, 10.5 + beat), (x, y, d) => {
      if (d > -2.5) return 2;
      return tone(x, y, clamp(Math.hypot(x - 127, y - by + 3) / 14 + 0.62));
    }, 2.5);
    paint(circ(126, by - 4, 2), 2, 0);
    twinkle(t, 7, 24, 34, 9);
    twinkle(t, 16, 38, 22, 6);
    twinkle(t, 2, 16, 112, 7);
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
return gui_mail_gift_box_mono;
},
function(){
const gui_retry_loop_mono = (() => {
  // リトライやり直し　12fps・48コマ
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
  const PRESS = [0, 0, 0, 0, 0, 2, 5, 5, 3, 1];
  const SIDE = bake(() => {
    paint(circ(78, 83, 58), (x, y) => {
      if ((x + 2) % 13 < 2 && y > 93) return 2;
      return tone(x, y, 0.62 + ((x - 78) / 58) * 0.3);
    }, 3);
  });
  const FACE = bake(() => {
    paint(circ(78, 73, 58), (x, y, d) => {
      const lit = (x - 78 + y - 73) / 82;
      if (d > -3) return 2;
      if (d > -5) return 1;
      if (d > -11) return lit < -0.3 ? 2 : tone(x, y, 0.16 + clamp(lit + 0.3) * 0.44);
      if (d > -13) return lit < 0 ? 1 : 2;
      return tone(x, y, 0.3 + clamp((lit + 0.8) / 1.6) * 0.34);
    }, 2.5);
  });
  // 矢印の形は向きが変わった時だけ中心(78,78)で計算し、影と本体は位置をずらして使い回す
  const DIST = new Float32Array(N * N);
  let turned = -1;
  function turn(spin) {
    if (spin === turned) return;
    turned = spin;
    const start = 0.1 + spin, span = TAU * 0.72, tip = start + span;
    const at = (a, r) => [78 + Math.cos(a) * r, 78 + Math.sin(a) * r];
    const e0 = at(start, 26), e1 = at(tip, 26);
    const ring = shape(44, 44, 112, 112, (x, y) => {
      const a = (((Math.atan2(y - 78, x - 78) - start) % TAU) + TAU) % TAU;
      if (a <= span) return Math.abs(Math.hypot(x - 78, y - 78) - 26) - 7;
      return Math.min(Math.hypot(x - e0[0], y - e0[1]), Math.hypot(x - e1[0], y - e1[1])) - 7;
    });
    const whole = uni(ring, poly([at(tip, 42), at(tip + 0.72, 26), at(tip, 10)]));
    for (let y = 32; y <= 124; y++) for (let x = 32; x <= 124; x++) DIST[y * N + x] = whole.d(x, y);
  }
  function art(t) {
    const press = PRESS[t] || 0;
    const hop = t >= 32 && t < 40 ? -Math.round(5 * Math.sin(((t - 31) / 9) * Math.PI)) : 0;
    const cx = 78, cy = 73 + press + hop;
    stamp(SIDE, 0, hop);
    stamp(FACE, 0, press + hop);
    const u = clamp((t - 8) / 24);
    const spin = (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2) * TAU;
    turn(spin % TAU);
    const arrow = (ox, oy) => {
      const dx = ox, dy = cy + oy - 78;
      return shape(36 + dx, 36 + dy, 120 + dx, 120 + dy, (x, y) => DIST[(y - dy) * N + x - dx]);
    };
    paint(arrow(3, 4), 1, 2.5);
    const a = arrow(0, 0);
    paint(a, (x, y, d) => (d > -4 && a.d(x + 3, y + 3) > 0 ? tone(x, y, 0.3) : 2), 3);
    paint(uni(cap(34, cy - 16, 40, cy - 28, 2.5), cap(40, cy - 28, 50, cy - 38, 2.5)), 2, 0);
    paint(circ(31, cy - 5, 2.5), 2, 0);
    twinkle(t, 31, 134, 22, 10);
    twinkle(t, 36, 22, 128, 8);
    twinkle(t, 0, 24, 24, 7);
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
return gui_retry_loop_mono;
},
function(){
const gui_home_castle_mono = (() => {
  // 拠点へ戻る城印　12fps・48コマ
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
  const SKY = bake(() => {
    paint(circ(78, 78, 62), (x, y, d) => {
      if (d > -11) return 1;
      if (d > -12.5) return 2;
      const hill = 111 + (x - 78) * (x - 78) * 0.004;
      if (y > hill + 2) return tone(x, y, 0.1 + (y - hill) / 60);
      if (y > hill) return 1;
      return tone(x, y, 0.74 - ((y - 28) / 90) * 0.36);
    }, 3);
  });
  const bricks = (x0, w) => (x, y) => {
    if (x > x0 + w * 0.4) {
      if (y % 8 === 0 || (x + Math.floor(y / 8) * 5) % 10 === 0) return 1;
      return tone(x, y, 0.22);
    }
    return y % 8 === 0 && x % 12 < 5 ? 1 : 2;
  };
  const roof = cx => (x, y) => (x < cx ? ((x + y) % 6 < 2 ? 1 : 2) : (x - y + 300) % 4 < 3 ? 1 : 2);
  const CASTLE = bake(() => {
    for (const cx of [52, 104]) {
      paint(rbox(cx, 94, 9, 20), bricks(cx - 9, 18), 2.5);
      paint(rbox(cx, 74, 11, 3), (x, y) => (y < 74 ? 2 : tone(x, y, 0.35)), 2);
      paint(poly([[cx - 13, 71], [cx, 50], [cx + 13, 71]]), roof(cx), 2.5);
      paint(uni(circ(cx, 84, 3), rbox(cx, 88, 3, 4)), 1, 0);
    }
    paint(rbox(78, 84, 15, 23), bricks(63, 30), 2.5);
    paint(poly([[59, 61], [78, 40], [97, 61]]), roof(78), 2.5);
    paint(rbox(78, 102, 27, 12), bricks(51, 54), 2.5);
    for (const x of [57, 67, 89, 99]) paint(rbox(x, 89, 3, 3.5), 2, 2);
    paint(uni(circ(78, 102, 9), rbox(78, 108, 9, 6)), 1, 2);
    paint(uni(circ(78, 103, 6), rbox(78, 109, 6, 5)), (x, y) => (x % 5 === 3 || y % 5 === 0 ? 2 : 1), 0);
    paint(uni(circ(78, 72, 4.5), rbox(78, 76, 4.5, 4)), (x, y) => (x === 78 || y === 74 ? 2 : 1), 1.5);
  });
  function art(t) {
    const w = (t / LOOP) * TAU * 2;
    stamp(SKY);
    const beam = (t / LOOP) * TAU - 2.4;
    paint(circ(78, 78, 61), (x, y, d) => {
      if (d < -9.5) return 0;
      if (d > -2.5) return 2;
      const a = Math.atan2(y - 78, x - 78);
      const gap = Math.abs(Math.atan2(Math.sin(a - beam), Math.cos(a - beam)));
      const lit = (x + y - 156) / 88;
      return gap < 0.35 ? 2 : tone(x, y, gap < 0.7 ? 0.12 : 0.24 + clamp(lit + 0.3) * 0.36);
    }, 3);
    const breathe = Math.sin((t / LOOP) * TAU * 2);
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.02 + (i / 8) * 0.96), r = 43 + breathe * 2;
      if (i === 4) continue;
      paint(circ(78 + Math.cos(a) * r, 80 + Math.sin(a) * r, i % 2 ? 1.4 : 2), 2, 0);
    }
    stamp(CASTLE);
    paint(rbox(78, 34, 1.6, 7), 2, 1.8);
    const wave = x => 2.2 * ((x - 80) / 18) * Math.sin(((x - 80) / 18) * 6 - w);
    paint(shape(80, 25, 98, 42, (x, y) => Math.max(80 - x, x - 98, 29 + wave(x) - y, y - (39 - (x - 80) * 0.25 + wave(x)))),
      (x, y) => (y < 33 + wave(x) ? 2 : tone(x, y, Math.cos(((x - 80) / 18) * 6 - w) < -0.2 ? 0.6 : 0.25)), 2.2);
    twinkle(t, 4, 123, 32, 10);
    twinkle(t, 22, 29, 107, 7);
    twinkle(t, 36, 126, 112, 8);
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
return gui_home_castle_mono;
},
function(){
const fx_spark_electric_mono = (() => {
  // 青い電撃火花　12fps・24コマ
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
  function star(cx, cy, R, r, rot = 0, n = 5) {
    const q = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
      q.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]);
    }
    return q;
  }
  const rnd = n => {
    const v = Math.sin(n * 91.3458) * 47453.5453;
    return v - Math.floor(v);
  };
  function art(t) {
    const k = Math.floor(t / 2), cx = 78, cy = 78;
    const puff = [0, 4, 1, 3][t % 4];
    paint(circ(cx, cy, 34 + puff), (x, y) => {
      const r = Math.hypot(x - cx, y - cy);
      return tone(x, y, 0.5 * (1 - (r - 16) / (22 + puff))) === 1 ? 1 : 0;
    }, 0);
    const bolts = [], twigs = [];
    for (let i = 0; i < 7; i++) {
      const a = (i * TAU) / 7 - Math.PI / 2 + (rnd(i * 13 + k * 7) - 0.5) * 0.42;
      const len = 54 + rnd(i * 5 + k * 11) * 10 - ((i + k) % 2) * 7;
      const flip = rnd(i * 31 + k * 5) < 0.5 ? 1 : -1;
      const at = (r, o) => [cx + Math.cos(a) * r - Math.sin(a) * o, cy + Math.sin(a) * r + Math.cos(a) * o];
      const q = [at(8, 0)];
      for (let j = 1; j <= 5; j++) {
        const r = 8 + ((len - 8) * j) / 6 + (rnd(i * 41 + j * 3 + k) - 0.5) * 4;
        q.push(at(r, (j % 2 ? flip : -flip) * (3 + rnd(i * 7 + j * 11 + k * 3) * 3)));
      }
      q.push(at(len, 0));
      bolts.push(q);
      if ((i + k) % 2 === 0) {
        const s = q[3], b = a + flip * 0.75;
        const mid = [s[0] + Math.cos(b) * 8, s[1] + Math.sin(b) * 8];
        twigs.push([s, mid, [mid[0] + Math.cos(b - flip * 0.9) * 5, mid[1] + Math.sin(b - flip * 0.9) * 5],
          [mid[0] + Math.cos(b) * 10, mid[1] + Math.sin(b) * 10]]);
      }
    }
    const W = [4.2, 3.4, 2.8, 2.3, 1.7, 1.1, 0.4];
    const stroke = (q, w, grow, c) => {
      for (let j = 0; j < q.length - 1; j++) {
        paint(cap(q[j][0], q[j][1], q[j + 1][0], q[j + 1][1], w[j] + grow, w[j + 1] + grow), c, 0);
      }
    };
    for (const q of twigs) stroke(q, [1.5, 1, 0.6, 0.2], 1.9, 1);
    for (const q of twigs) stroke(q, [1.5, 1, 0.6, 0.2], 0, 2);
    for (const q of bolts) stroke(q, W, 2.4, 1);
    for (const q of bolts) stroke(q, W, 0, 2);
    paint(poly(star(cx, cy, 23 + puff, 11, k * 0.41, 8)), (x, y, d) => (d > -3 ? 2 : tone(x, y, 0.22)), 3);
    paint(poly(star(cx, cy, 15 + puff, 7, -k * 0.6, 6)), 2, 1.5);
    paint(circ(cx, cy, 6 + puff * 0.5), 2, 1.5);
    for (let i = 0; i < 7; i++) {
      const p = ((t + i * 5) % 12) / 12;
      const a = (i * TAU) / 7 + 0.25 + rnd(i * 29 + Math.floor((t + i * 5) / 12) % 2) * 0.4;
      const d = 30 + p * 33, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      const r = p < 0.5 ? 3.4 : 2.2;
      paint(poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]]), 2, 1.6);
    }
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
return fx_spark_electric_mono;
},
function(){
const fx_fire_ball_spin_mono = (() => {
  // 燃える火球　12fps・24コマ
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
  const uni = (...l) => shape(Math.min(...l.map(s => s.x0)), Math.min(...l.map(s => s.y0)),
    Math.max(...l.map(s => s.x1)), Math.max(...l.map(s => s.y1)), (x, y) => {
      let m = 1e9;
      for (let i = 0; i < l.length; i++) { const d = l[i].d(x, y); if (d < m) m = d; }
      return m;
    });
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
  const HX = 99, HY = 79;
  const LV = new Uint8Array(N * N);
  function level(s, v) {
    const xa = Math.max(1, Math.floor(s.x0)), xb = Math.min(N - 2, Math.ceil(s.x1));
    for (let y = Math.max(1, Math.floor(s.y0)); y <= Math.min(N - 2, Math.ceil(s.y1)); y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (LV[i] < v && s.d(x, y) <= 0) LV[i] = v;
      }
    }
  }
  function art(t) {
    const w = (t / LOOP) * TAU;
    LV.fill(0);
    const tongue = (v, dy, len, rise, width, ph) => {
      let px = HX - 4, py = HY + dy * 0.6, pr = width;
      for (let j = 1; j <= 7; j++) {
        const u = j / 7;
        const x = HX - 4 - len * u;
        const y = HY + dy * (0.6 + 0.5 * u) - rise * u * u + 8 * u * Math.sin(u * 6.8 - w * 2 + ph);
        const r = Math.max(0.5, width * Math.pow(1 - u, 1.05));
        level(cap(px, py, x, y, pr, r), v);
        px = x; py = y; pr = r;
      }
    };
    for (const [v, r, ox, k, s] of [[1, 34, 0, 1, 1], [2, 27, 2, 0.74, 0.68], [3, 18, 5, 0.48, 0.42]]) {
      level(circ(HX + ox, HY, r), v);
      tongue(v, -20 * s, 72 * k, 10, 15 * s, 0);
      tongue(v, 0, 80 * k, 2, 17 * s, 2.2);
      tongue(v, 21 * s, 60 * k, -8, 14 * s, 4.3);
      tongue(v, -30 * s, 36 * k, 7, 8 * s, 3.1);
      tongue(v, 30 * s, 32 * k, -12, 8 * s, 1.2);
    }
    layer(() => {
      for (let y = 4; y < 152; y++) {
        for (let x = 4; x < 152; x++) {
          const i = y * N + x, l = LV[i];
          if (!l) continue;
          if (l > 1 && (LV[i - 1] < l || LV[i + 1] < l || LV[i - N] < l || LV[i + N] < l)) { dot(x, y, 1); continue; }
          let v = l === 1 ? 0.78 : l === 2 ? 0.42 : 0.06;
          const dx = x - HX - 3, dy = y - HY, r = Math.sqrt(dx * dx + dy * dy);
          if (r < 31) {
            const s = Math.sin(Math.atan2(dy, dx) * 2 + r * 0.27 - w * 2);
            if (s > 0.55) v = r < 19 ? 0 : 0.1;
            else if (s > 0.36) { dot(x, y, r > 8 ? 1 : 2); continue; }
            else if (r < 9) v = 0;
          }
          dot(x, y, tone(x, y, clamp(v)));
        }
      }
    }, 3);
    paint(circ(HX + 3, HY, 5 + (t % 6 < 3 ? 1.5 : 0)), 2, 0);
    paint(uni(cap(106, 53, 118, 59, 1.8), cap(118, 59, 125, 69, 1.8)), 2, 0);
    for (let i = 0; i < 9; i++) {
      const p = (t / LOOP + i * 0.37) % 1;
      const lane = i % 2 ? 1 : -1;
      const x = 64 - p * 46 + (i % 3) * 5;
      const y = HY - 3 * p + lane * (42 + (i % 4) * 3 + p * 7) + 2 * Math.sin(p * 9 + i);
      const r = p < 0.35 ? 3 : p < 0.65 ? 2.4 : 1.7;
      if (p < 0.9) {
        paint(cap(x, y, x - r * 3.6, y - lane * r * 0.8, r, 0.2), (a, b) => (a > x - r * 0.7 ? 2 : tone(a, b, 0.6)), 1.8);
      }
    }
    twinkle(t, 5, 134, 38, 8);
    twinkle(t, 17, 130, 122, 7);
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
return fx_fire_ball_spin_mono;
},
function(){
const fx_ice_freeze_ring_mono = (() => {
  // 氷結の輪　12fps・48コマ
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
  function growth(t) {
    if (t < 22) return 1;
    if (t < 28) return 1 - (t - 21) / 6;
    const u = clamp((t - 27) / 15) - 1;
    return 1 + 2.2 * u * u * u + 1.2 * u * u;
  }
  function art(t) {
    const cx = 78, cy = 78, q = growth(t), k = 0.66 + 0.34 * q;
    const rot = (t / LOOP) * (TAU / 8);
    paint(circ(cx, cy, 39 * k), (x, y) => {
      const r = Math.hypot(x - cx, y - cy);
      if (r < 29 * k) return 0;
      if (r < 31 * k) return 1;
      return (x * 2 + y) % 7 < 2 ? 1 : 2;
    }, 2);
    const crystal = (a, tip, mid, foot, wide) => {
      const ux = Math.cos(a), uy = Math.sin(a);
      const at = (d, s) => [cx + ux * d - uy * s, cy + uy * d + ux * s];
      const lightSide = uy * 0.6 - ux * 0.8 > 0 ? 1 : -1;
      paint(poly([at(tip, 0), at(mid, wide), at(foot, 0), at(mid, -wide)]), (x, y, d) => {
        const s = ((x - cx) * -uy + (y - cy) * ux) * lightSide;
        const far = (x - cx) * ux + (y - cy) * uy;
        if (d > -2) return 2;
        if (Math.abs(s) < 0.8) return 1;
        if (s > 0) return far > mid ? 2 : tone(x, y, 0.16);
        return tone(x, y, far > mid ? 0.42 : 0.68);
      }, 2.5);
    };
    for (let i = 0; i < 8; i++) crystal(rot + ((i + 0.5) * TAU) / 8, 53 * k, 40 * k, 28 * k, 6.5 * k);
    for (let i = 0; i < 8; i++) crystal(rot + (i * TAU) / 8 - Math.PI / 2, 63 * k, 45 * k, 27 * k, 10 * k);
    const spin = (t / LOOP) * (TAU / 6);
    const arms = [];
    for (let i = 0; i < 6; i++) {
      const a = spin + (i * TAU) / 6 - Math.PI / 2;
      const ux = Math.cos(a), uy = Math.sin(a);
      arms.push([cx, cy, cx + ux * 22, cy + uy * 22, 1.8]);
      for (const [at, len] of [[10, 8], [16, 5]]) {
        const bx = cx + ux * at, by = cy + uy * at;
        for (const s of [-0.85, 0.85]) arms.push([bx, by, bx + Math.cos(a + s) * len, by + Math.sin(a + s) * len, 1.1]);
      }
    }
    for (const [ax, ay, bx, by, r] of arms) paint(cap(ax, ay, bx, by, r + 2), 1, 0);
    for (const [ax, ay, bx, by, r] of arms) paint(cap(ax, ay, bx, by, r), 2, 0);
    paint(poly(star(cx, cy, 8, 7, spin, 3)), 2, 1.5);
    paint(circ(cx, cy, 2.5), 1, 0);
    for (let i = 0; i < 8; i++) {
      const p = ((t + i * 13) % 24) / 24;
      const a = (i * TAU) / 8 + TAU / 32 + p * 0.25, d = 48 + p * 18;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      if (p > 0.08 && p < 0.9) {
        const r = p < 0.6 ? 3.6 : 2.4;
        paint(poly([[x, y - r], [x + r * 0.75, y], [x, y + r], [x - r * 0.75, y]]), 2, 1.6);
      }
    }
    twinkle(t, 0, 24, 24, 10);
    twinkle(t, 14, 132, 28, 8);
    twinkle(t, 28, 130, 130, 10);
    twinkle(t, 38, 26, 128, 8);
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
return fx_ice_freeze_ring_mono;
},
function(){
const fx_heal_plus_green_mono = (() => {
  // 緑の回復プラス　12fps・48コマ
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
  const uni = (...l) => shape(Math.min(...l.map(s => s.x0)), Math.min(...l.map(s => s.y0)),
    Math.max(...l.map(s => s.x1)), Math.max(...l.map(s => s.y1)), (x, y) => {
      let m = 1e9;
      for (let i = 0; i < l.length; i++) { const d = l[i].d(x, y); if (d < m) m = d; }
      return m;
    });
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
  const plus = (cx, cy, len, wide, r) => uni(rbox(cx, cy, wide, len, r), rbox(cx, cy, len, wide, r));
  const RISERS = [
    [24, 4, 11], [130, 22, 11], [36, 30, 8], [123, 40, 8],
    [28, 27, 7], [127, 2, 9], [22, 12, 6], [135, 34, 6]
  ];
  function cross(cx, cy, len, half) {
    const block = (hw, hh, c) => {
      for (let y = cy - hh; y <= cy + hh; y++) for (let x = cx - hw; x <= cx + hw; x++) dot(x, y, typeof c === "function" ? c(x, y) : c);
    };
    block(len + 2, half + 2, 1);
    block(half + 2, len + 2, 1);
    const body = (x, y) => (x - cx > half - 1 || y - cy > half - 1 ? tone(x, y, 0.4) : 2);
    block(len, half, body);
    block(half, len, body);
  }
  function art(t) {
    const w = (t / LOOP) * TAU;
    const q = (t % 24) / 24;
    paint(ell(78, 130, 50, 13), (x, y) => {
      const r = Math.hypot((x - 78) / 50, (y - 130) / 13);
      if (r < 0.74) return 0;
      if (r < 0.8) return 1;
      return tone(x, y, y < 130 ? 0.12 : 0.44);
    });
    const halo = 10 + q * 26;
    paint(ell(78, 130, halo, halo * 0.24), (x, y) => (Math.hypot((x - 78) / halo, (y - 130) / (halo * 0.24)) > 0.76 ? 1 : 0), 0);
    for (let i = 0; i < 9; i++) {
      const x = 50 + i * 7, head = 118 - ((t * 2 + i * 17) % 48);
      for (let y = head; y < head + 12; y++) {
        if ((y - head) % 4 < 2 && y < 124) { dot(x, y, 1); dot(x + 1, y, 1); }
      }
    }
    const cy = 66 + Math.round(3 * Math.sin(w));
    const breathe = Math.sin(w * 2);
    for (let i = 0; i < 16; i++) {
      const a = (i * TAU) / 16 + w / 8;
      const near = 39 + breathe * 2, far = near + (i % 2 ? 4 : 9);
      paint(cap(78 + Math.cos(a) * near, cy + Math.sin(a) * near, 78 + Math.cos(a) * far, cy + Math.sin(a) * far, 1.5, 0.5), 1, 0);
    }
    const main = plus(78, cy, 33, 14, 7);
    paint(main, (x, y, d) => {
      if (d > -3.5) return 2;
      if (d > -5.5) return 1;
      return tone(x, y, 0.38 + clamp((x - 78 + y - cy + 40) / 90) * 0.42);
    }, 3.5);
    paint(plus(78, cy, 22, 4.5, 2), (x, y) => (x > 79 && y > cy + 1 ? tone(x, y, 0.16) : 2), 1.8);
    paint(uni(cap(69, cy - 24, 69, cy - 18, 1.6), cap(50, cy - 7, 58, cy - 7, 1.6)), 2, 0);
    RISERS.forEach(([x, off, size], i) => {
      const p = ((t + off) % 48) / 48;
      const s = size * (p < 0.08 || p > 0.9 ? 0.45 : p < 0.18 || p > 0.78 ? 0.72 : 1);
      const px = Math.round(x + 2.5 * Math.sin(p * TAU + i)), py = Math.round(132 - p * 110);
      if (s < 3) { paint(circ(px, py, 2), 2, 1.6); return; }
      cross(px, py, Math.round(s), Math.max(1, Math.round(s * 0.3)));
      if (py + s + 9 < 140) {
        for (let y = py + Math.round(s) + 4; y < py + s + 10; y += 3) { dot(px, y, 1); dot(px, y + 1, 1); }
      }
    });
    twinkle(t, 6, 118, 24, 10);
    twinkle(t, 28, 38, 30, 9);
    twinkle(t, 42, 130, 88, 6);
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
return fx_heal_plus_green_mono;
}
]);
