window.pixelBatch("8071-mono",[
function(){
const brachistochrone_ramp_race_mono = (() => {
  const S = 156, N = S * S, PI = Math.PI, TAU = PI * 2;
  const canvas = document.createElement("canvas");
  const D = 164, M = 4; // 描画面Sの外側に余白M
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // g: 0=透明 1=黒 2=白
  const g = new Uint8Array(N), msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let len = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明度(0=黒, 1=白)を4x4の網点へ
  const ink = (v, x, y) => (v >= 0.97 ? 2 : v <= 0.03 ? 1 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  function tone(t, x, y, l) {
    if (typeof t === "number") return ink(t, x, y);
    if (typeof t === "function") { const v = t(x, y, l); return v === null ? 0 : ink(v, x, y); }
    return ink(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  const pset = (x, y, v) => { x = Math.round(x); y = Math.round(y); dot(x, y, ink(v, x, y)); };
  function add(x, y, v) {
    const i = y * S + x;
    if (!v || msk[i]) return;
    msk[i] = 1; ids[len] = i; vals[len++] = v;
  }
  // 集めた画素を、外側の輪郭(太さline, 色lc)付きで書き込む
  function commit(line, lc) {
    if (line > 0) {
      let r = discs[line];
      if (!r) {
        r = discs[line] = [];
        const n = Math.ceil(line);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= line * line + 0.3) r.push([a, b]);
      }
      const c = lc === 1 ? 2 : 1;
      for (let k = 0; k < len; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = c;
        }
      }
    }
    for (let k = 0; k < len; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    len = 0;
  }
  function area(x0, y0, x1, y1, fn, line, lc) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) add(x, y, fn(x, y));
    commit(line === undefined ? 2 : line, lc || 0);
  }
  function ell(cx, cy, rx, ry, t, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4));
    }, line);
  }
  function poly(p, t, line) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d)); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[i][0] + (s - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          add(x, y, tone(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5))));
        }
      }
    }
    commit(line === undefined ? 2 : line, 0);
  }
  const rect = (x, y, w, h, t, line) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  // 太さが変わる丸棒(円柱の陰影)
  function cap(x0, y0, x1, y1, r0, r1, t, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - u * ax, ey = y - y0 - u * ay, w = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      return tone(t, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さwの折れ線
  function path(p, w, t, edge, ec) {
    const h = w / 2, v = t === undefined ? 0 : t;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) add(x, y, ink(v, x, y));
      }
    }
    commit(edge || 0, ec || 0);
  }
  function arcp(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }
  // 黒ふちの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let j = -1; j <= 1; j++) { dot(x + k, y + j, 1); dot(x + j, y + k, 1); }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  // 部品を一度だけ描いて使い回す
  function grab(draw) {
    const save = g.slice();
    g.fill(0); draw();
    const p = [];
    for (let i = 0; i < N; i++) if (g[i]) p.push(i % S, (i / S) | 0, g[i]);
    g.set(save);
    return p;
  }
  function stamp(p, dx, dy, shear) {
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i] + dx;
      dot(x, p[i + 1] + dy + (shear ? shear(x) : 0), p[i + 2]);
    }
  }
  function anim(period, scene) {
    const base = g.slice();
    return function(frame = 0) {
      const t = ((Math.floor(frame) % period) + period) % period;
      g.set(base);
      scene(t);
      for (let y = 0, i = 0; y < S; y++) {
        for (let x = 0, o = (y + M) * D + M; x < S; x++, i++, o++) out[o] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 最速降下線の実験 48コマ
  const sx = 24, sy = 40, ex = 130, ey = 106, r0 = 33;
  const cyc = u => {
    const a = u * 3.2;
    return [sx + r0 * (a - Math.sin(a)) * ((ex - sx) / (r0 * (3.2 - Math.sin(3.2)))), sy + r0 * (1 - Math.cos(a)) * ((ey - sy) / (r0 * (1 - Math.cos(3.2))))];
  };
  const wood = base => (x, y) => (Math.sin(y * 1.3 + Math.sin(x * 0.09) * 2.4) > 0.84 ? base - 0.45 : base);
  // 土台と支柱
  rect(8, 130, 140, 9, wood(0.9), 3);
  rect(8, 139, 140, 8, wood(0.4), 3);
  rect(13, 34, 11, 96, (x, y) => (x < 16 ? 1 : x < 20 ? 0.65 : 0.3), 3);
  rect(132, 108, 10, 22, (x, y) => (x < 135 ? 1 : x < 139 ? 0.65 : 0.3), 3);
  rect(76, 74, 8, 56, (x, y) => (x < 78 ? 1 : x < 81 ? 0.65 : 0.3), 2.5);
  for (const [x, y] of [[18, 134], [78, 134], [137, 134]]) { ell(x, y, 2.6, 2.6, 0.8, 1.4); }
  // 直線の坂
  poly([[sx - 8, sy - 6], [ex + 9, ey + 4.6], [ex + 9, ey + 12], [sx - 8, sy + 2]], (x, y) => {
    const d = y - (sy + (x - sx) * (ey - sy) / (ex - sx));
    return d < -2 ? 1 : d < 2 ? 0.7 : 0.45;
  }, 2.8);
  // 曲線の坂
  const lane = [];
  for (let i = 0; i <= 40; i++) { const [x, y] = cyc(i / 40); lane.push([x, y + 11]); }
  path(lane, 11, 0.62, 2.8);
  path(lane.map(p => [p[0], p[1] - 3.5]), 2.6, 1);
  path(lane.map(p => [p[0], p[1] + 3.5]), 2.4, 0.2);
  rect(128, 113, 16, 8, wood(0.75), 2.5);
  // 到着側の止め板とスタートの仕切り
  rect(143, 76, 7, 45, (x, y) => ((y / 6 | 0) % 2 ? 0.1 : 1), 2.5);
  rect(13, 27, 11, 8, [0.5, 1.1], 2.5);
  const marble = (x, y, roll, red) => {
    ell(x, y, 9.5, 9.5, red ? (a, b, l) => (l > 0.88 ? 0.6 : l * 0.3) : (a, b, l) => clamp(0.35 + l * 0.85), 2.8);
    for (let k = 0; k < 2; k++) {
      const a = roll + k * PI;
      path([[x + Math.cos(a) * 3.5, y + Math.sin(a) * 3.5], [x + Math.cos(a) * 7, y + Math.sin(a) * 7]], 2.6, red ? 1 : 0);
    }
    rect(Math.round(x) - 5, Math.round(y) - 5, 3, 3, 1, 0);
  };
  return anim(48, t => {
    const reset = t >= 42;
    const tr = reset ? 0 : clamp((t - 6) / 20), tb = reset ? 0 : clamp((t - 6) / 29);
    // 青(白球)は直線、赤(黒球)は曲線
    const u = tb * tb;
    const bx = sx + (ex - sx) * u, by = sy + (ey - sy) * u - 15;
    marble(bx + 4, by, u * 15, false);
    const [rx, ry] = cyc(tr);
    if (tr > 0.08 && tr < 1) {
      for (let k = 3; k >= 1; k--) {
        const [x, y] = cyc(Math.max(0, tr - k * 0.085));
        ell(x + 1, y - 3, 7 - k * 1.5, 7 - k * 1.5, (a, b) => ((a + b) % 2 ? 1 : 0.3), 1);
      }
    }
    marble(rx + 2, ry - 4, tr * 19, true);
    if (t >= 26 && t < 37) {
      const s = Math.round(Math.sin((t - 26) / 10 * PI) * 7);
      spark(139, 83, s); spark(119, 89, s - 2); spark(139, 66, s - 3);
    }
    if (reset) {
      const s = Math.round(Math.sin((t - 42) / 6 * PI) * 6);
      spark(38, 16, s); spark(54, 33, s - 2);
    }
    // 計時ランプ
    for (let i = 0; i < 3; i++) ell(98 + i * 14, 22, 5, 5, t >= 6 + i * 10 && t < 42 ? 1 : 0.15, 2.5);
  });
})();
return brachistochrone_ramp_race_mono;
},
function(){
const pillow_lava_seafloor_mono = (() => {
  const S = 156, N = S * S, PI = Math.PI, TAU = PI * 2;
  const canvas = document.createElement("canvas");
  const D = 164, M = 4; // 描画面Sの外側に余白M
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // g: 0=透明 1=黒 2=白
  const g = new Uint8Array(N), msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let len = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明度(0=黒, 1=白)を4x4の網点へ
  const ink = (v, x, y) => (v >= 0.97 ? 2 : v <= 0.03 ? 1 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  function tone(t, x, y, l) {
    if (typeof t === "number") return ink(t, x, y);
    if (typeof t === "function") { const v = t(x, y, l); return v === null ? 0 : ink(v, x, y); }
    return ink(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  const pset = (x, y, v) => { x = Math.round(x); y = Math.round(y); dot(x, y, ink(v, x, y)); };
  function add(x, y, v) {
    const i = y * S + x;
    if (!v || msk[i]) return;
    msk[i] = 1; ids[len] = i; vals[len++] = v;
  }
  // 集めた画素を、外側の輪郭(太さline, 色lc)付きで書き込む
  function commit(line, lc) {
    if (line > 0) {
      let r = discs[line];
      if (!r) {
        r = discs[line] = [];
        const n = Math.ceil(line);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= line * line + 0.3) r.push([a, b]);
      }
      const c = lc === 1 ? 2 : 1;
      for (let k = 0; k < len; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = c;
        }
      }
    }
    for (let k = 0; k < len; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    len = 0;
  }
  function area(x0, y0, x1, y1, fn, line, lc) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) add(x, y, fn(x, y));
    commit(line === undefined ? 2 : line, lc || 0);
  }
  function ell(cx, cy, rx, ry, t, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4));
    }, line);
  }
  function poly(p, t, line) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d)); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[i][0] + (s - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          add(x, y, tone(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5))));
        }
      }
    }
    commit(line === undefined ? 2 : line, 0);
  }
  const rect = (x, y, w, h, t, line) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  // 太さが変わる丸棒(円柱の陰影)
  function cap(x0, y0, x1, y1, r0, r1, t, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - u * ax, ey = y - y0 - u * ay, w = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      return tone(t, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さwの折れ線
  function path(p, w, t, edge, ec) {
    const h = w / 2, v = t === undefined ? 0 : t;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) add(x, y, ink(v, x, y));
      }
    }
    commit(edge || 0, ec || 0);
  }
  function arcp(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }
  // 黒ふちの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let j = -1; j <= 1; j++) { dot(x + k, y + j, 1); dot(x + j, y + k, 1); }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  // 部品を一度だけ描いて使い回す
  function grab(draw) {
    const save = g.slice();
    g.fill(0); draw();
    const p = [];
    for (let i = 0; i < N; i++) if (g[i]) p.push(i % S, (i / S) | 0, g[i]);
    g.set(save);
    return p;
  }
  function stamp(p, dx, dy, shear) {
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i] + dx;
      dot(x, p[i + 1] + dy + (shear ? shear(x) : 0), p[i + 2]);
    }
  }
  function anim(period, scene) {
    const base = g.slice();
    return function(frame = 0) {
      const t = ((Math.floor(frame) % period) + period) % period;
      g.set(base);
      scene(t);
      for (let y = 0, i = 0; y < S; y++) {
        for (let x = 0, o = (y + M) * D + M; x < S; x++, i++, o++) out[o] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 海底の枕状溶岩 48コマ
  // 深い海の柱
  poly([[24, 8], [131, 8], [146, 23], [146, 104], [10, 104], [10, 23]], (x, y) => clamp(0.92 - (y - 8) / 100), 3);
  const water = g.slice();
  // 土台の岩盤
  poly([[9, 100], [147, 100], [149, 130], [132, 148], [26, 148], [7, 130]], (x, y) => {
    const s = (y + Math.round(Math.sin(x * 0.08) * 3)) % 9;
    return s === 0 ? 0.7 : hash(x >> 1, y >> 1) > 0.85 ? 0.45 : 0.1;
  }, 3);
  const pillow = (x, y, rx, ry, seed) => {
    ell(x, y, rx, ry, (a, b, l) => {
      const v = 0.03 + Math.max(0, l - 0.28) * 0.85;
      return hash(a >> 1, b >> 1) > 0.9 ? v + 0.22 : v;
    }, 3);
    path(arcp(x, y, rx - 4, ry - 3.5, 3.45, 4.55), 2.2, 1);
    pset(x - rx * 0.1, y - ry + 3, 1); pset(x - rx * 0.6, y - ry * 0.1, 1);
    // 冷え固まった割れ目
    path([[x + rx * 0.1, y - ry * 0.7], [x + rx * 0.32, y - ry * 0.15], [x + rx * 0.15, y + ry * 0.45]], 1.6, 0);
    path([[x + rx * 0.32, y - ry * 0.15], [x + rx * 0.72, y + ry * 0.05]], 1.4, 0);
    path([[x + rx * 0.36, y - ry * 0.15 + 2], [x + rx * 0.7, y + ry * 0.05 + 2]], 1, 0.7);
    if (seed % 2) path([[x - rx * 0.6, y + ry * 0.2], [x - rx * 0.25, y + ry * 0.38], [x - rx * 0.05, y + ry * 0.25]], 1.4, 0);
  };
  const rocks = [[50, 66, 20, 15, 1], [99, 60, 22, 17, 2], [31, 87, 18, 15, 3], [75, 83, 26, 19, 4], [124, 85, 20, 17, 5], [48, 110, 26, 17, 6], [105, 108, 28, 19, 7], [24, 126, 15, 11, 8], [77, 128, 22, 13, 9], [130, 126, 16, 13, 10]];
  g.set(water);
  poly([[9, 100], [147, 100], [149, 130], [132, 148], [26, 148], [7, 130]], (x, y) => ((y + Math.round(Math.sin(x * 0.08) * 3)) % 9 === 0 ? 0.6 : hash(x >> 1, y >> 1) > 0.85 ? 0.45 : 0.06), 3);
  for (const k of rocks) pillow(k[0], k[1], k[2], k[3], k[4]);
  return anim(48, t => {
    // 揺れる光の筋
    const sh = wave(t, 48) * 7;
    for (let y = 10; y < 74; y++) for (let x = 12; x < 145; x++) {
      const i = y * S + x;
      if (water[i] === 0 || g[i] !== water[i]) continue;
      const v = (x - y * 0.45 + sh + 200) % 34;
      if (v < 6 && y < 66) dot(x, y, ink(1.08 - (y - 8) / 120, x, y));
    }
    for (let j = 0; j < 3; j++) {
      const y = 18 + j * 9, x = 24 + j * 37 + wave(t, 48, j * 2) * 5;
      path([[x, y], [x + 6, y - 2], [x + 12, y]], 1.6, 1);
    }
    // 隙間の熱光
    for (const [x, y, ph] of [[74, 104, 0], [50, 90, 2], [101, 84, 4], [27, 109, 1], [125, 108, 3], [62, 130, 5], [101, 132, 2.5], [75, 61, 1.5]]) {
      const q = 0.5 + 0.5 * wave(t, 24, ph);
      if (q > 0.25) {
        ell(x, y, 2 + q * 2.6, 1.5 + q * 1.4, 1, 1.6);
        if (q > 0.75) { dot(x - 7, y, 2); dot(x + 7, y, 2); dot(x, y - 5, 2); dot(x + 1, y - 6, 2); }
      }
    }
    // 昇る気泡
    for (let i = 0; i < 8; i++) {
      const q = (t + i * 6) % 48, x0 = [75, 50, 101, 29, 125, 75, 101, 50][i], y0 = [66, 72, 56, 82, 80, 96, 72, 86][i];
      const x = x0 + Math.sin(q * TAU / 16 + i) * 3, y = y0 - q * 1.3;
      if (y < 13 || q > 44) continue;
      const r = i % 3 === 0 ? 4 : i % 3 === 1 ? 2.6 : 1.6;
      if (r > 2) { path(arcp(x, y, r, r, 0, TAU), 2, 1, 1.4); pset(x - 1, y - 1, 1); }
      else ell(x, y, r, r, 1, 1.4);
    }
  });
})();
return pillow_lava_seafloor_mono;
},
function(){
const bg_kyoto_bamboo_snow_night_mono = (() => {
  const S = 156, N = S * S, PI = Math.PI, TAU = PI * 2;
  const canvas = document.createElement("canvas");
  const D = 164, M = 4; // 描画面Sの外側に余白M
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // g: 0=透明 1=黒 2=白
  const g = new Uint8Array(N), msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let len = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明度(0=黒, 1=白)を4x4の網点へ
  const ink = (v, x, y) => (v >= 0.97 ? 2 : v <= 0.03 ? 1 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  function tone(t, x, y, l) {
    if (typeof t === "number") return ink(t, x, y);
    if (typeof t === "function") { const v = t(x, y, l); return v === null ? 0 : ink(v, x, y); }
    return ink(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  const pset = (x, y, v) => { x = Math.round(x); y = Math.round(y); dot(x, y, ink(v, x, y)); };
  function add(x, y, v) {
    const i = y * S + x;
    if (!v || msk[i]) return;
    msk[i] = 1; ids[len] = i; vals[len++] = v;
  }
  // 集めた画素を、外側の輪郭(太さline, 色lc)付きで書き込む
  function commit(line, lc) {
    if (line > 0) {
      let r = discs[line];
      if (!r) {
        r = discs[line] = [];
        const n = Math.ceil(line);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= line * line + 0.3) r.push([a, b]);
      }
      const c = lc === 1 ? 2 : 1;
      for (let k = 0; k < len; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = c;
        }
      }
    }
    for (let k = 0; k < len; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    len = 0;
  }
  function area(x0, y0, x1, y1, fn, line, lc) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) add(x, y, fn(x, y));
    commit(line === undefined ? 2 : line, lc || 0);
  }
  function ell(cx, cy, rx, ry, t, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4));
    }, line);
  }
  function poly(p, t, line) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d)); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[i][0] + (s - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          add(x, y, tone(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5))));
        }
      }
    }
    commit(line === undefined ? 2 : line, 0);
  }
  const rect = (x, y, w, h, t, line) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  // 太さが変わる丸棒(円柱の陰影)
  function cap(x0, y0, x1, y1, r0, r1, t, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - u * ax, ey = y - y0 - u * ay, w = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      return tone(t, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さwの折れ線
  function path(p, w, t, edge, ec) {
    const h = w / 2, v = t === undefined ? 0 : t;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) add(x, y, ink(v, x, y));
      }
    }
    commit(edge || 0, ec || 0);
  }
  function arcp(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }
  // 黒ふちの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let j = -1; j <= 1; j++) { dot(x + k, y + j, 1); dot(x + j, y + k, 1); }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  // 部品を一度だけ描いて使い回す
  function grab(draw) {
    const save = g.slice();
    g.fill(0); draw();
    const p = [];
    for (let i = 0; i < N; i++) if (g[i]) p.push(i % S, (i / S) | 0, g[i]);
    g.set(save);
    return p;
  }
  function stamp(p, dx, dy, shear) {
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i] + dx;
      dot(x, p[i + 1] + dy + (shear ? shear(x) : 0), p[i + 2]);
    }
  }
  function anim(period, scene) {
    const base = g.slice();
    return function(frame = 0) {
      const t = ((Math.floor(frame) % period) + period) % period;
      g.set(base);
      scene(t);
      for (let y = 0, i = 0; y < S; y++) {
        for (let x = 0, o = (y + M) * D + M; x < S; x++, i++, o++) out[o] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 雪の竹林小径と足元灯 48コマ
  const mid = 77.5;
  const frameShape = [[20, 11], [135, 11], [145, 21], [145, 135], [135, 145], [20, 145], [10, 135], [10, 21]];
  poly(frameShape, (x, y) => {
    if (y < 82) {
      const d = Math.hypot(x - mid, (y - 74) * 1.2);
      return d < 34 ? 0.34 - d * 0.008 + 0.02 : 0.02;
    }
    return clamp(0.55 + (y - 82) / 90);
  }, 3);
  // 奥の竹
  for (const [x, lean] of [[35, 2], [48, -2], [59, 1], [97, -1], [108, 2], [121, -2]]) {
    for (let y = 13; y < 90; y++) {
      const bx = x + Math.round(lean * (y - 45) / 30);
      for (let i = 0; i < 3; i++) pset(bx + i, y, y % 17 === 0 ? 0.8 : y % 17 === 1 ? 0 : i === 0 ? 0.5 : 0.22);
    }
  }
  // 石畳の小径
  poly([[72, 82], [83, 82], [116, 143], [39, 143]], (x, y) => {
    const d = y - 80, row = Math.floor(Math.sqrt(d) * 1.7), half = 5 + d * 0.57;
    const q = (x - mid) / half * 2.3 + (row % 2) * 0.5;
    if (Math.floor(Math.sqrt(d + 1.3) * 1.7) !== row) return 0.05;
    if (Math.floor((x + 1.3 - mid) / half * 2.3 + (row % 2) * 0.5) !== Math.floor(q)) return 0.1;
    return ((Math.floor(q) + row * 3) % 3 === 0 ? 0.38 : 0.55) + (hash(x, y) > 0.9 ? 0.35 : 0);
  }, 0);
  path([[72, 82], [39, 143]], 4, 1, 1.4); path([[83, 82], [116, 143]], 4, 1, 1.4);
  // 手前の太い竹
  const bamboo = (x, w, lean, ph) => {
    for (let y = 13; y < 134; y++) {
      const bx = x + Math.round(lean * (134 - y) / 80);
      pset(bx - 2, y, 0); pset(bx - 1, y, 0); pset(bx + w, y, 0); pset(bx + w + 1, y, 0);
      const node = (y + ph) % 27;
      for (let i = 0; i < w; i++) {
        const u = i / (w - 1);
        pset(bx + i, y, node < 2 ? 1 : node < 4 ? 0 : u < 0.2 ? 0.7 : u < 0.4 ? 1 : u < 0.75 ? 0.4 : 0.16);
      }
    }
    for (let y = 27 - ph % 27; y < 128; y += 27) {
      if (y < 18) continue;
      const bx = x + Math.round(lean * (134 - y) / 80);
      ell(bx + w / 2, y - 1, w / 2 + 2, 2.6, 1, 1.6);
    }
  };
  bamboo(19, 9, 3, 5); bamboo(39, 6, -2, 17); bamboo(127, 9, -3, 11); bamboo(111, 6, 2, 2);
  // 雪を被った葉
  for (const [x, y, s] of [[29, 25, 1], [52, 21, -1], [123, 27, -1], [101, 19, 1], [139, 50, -1], [16, 57, 1], [72, 16, 1]]) {
    for (let k = 0; k < 3; k++) {
      const dx = s * (15 - k * 4), dy = 4 + k * 6;
      path([[x, y], [x + dx * 0.6, y + dy * 0.4], [x + dx, y + dy]], 3.6, 0.3, 1.2);
      path([[x, y - 1], [x + dx * 0.6, y + dy * 0.4 - 1.5]], 1.8, 1);
    }
  }
  // 雪の土手
  for (const [x, y, rx, ry] of [[27, 134, 16, 8], [130, 132, 14, 8], [37, 115, 10, 5], [119, 115, 10, 5]]) ell(x, y, rx, ry, [0.55, 1.25], 2);
  const lamps = [[68, 90, 8, 0], [88, 90, 8, 2], [59, 104, 13, 4], [97, 104, 13, 1], [44, 129, 22, 3], [112, 129, 22, 5]];
  return anim(48, t => {
    for (const [x, y, h, ph] of lamps) {
      const f = Math.sin(t / 48 * TAU * 3 + ph) + Math.sin(t / 48 * TAU * 7 + ph * 2) * 0.5;
      const w = Math.round(h * 0.68), lx = x - (w >> 1);
      // 足元の光だまりとにじみ
      ell(x, y + 2, w * 0.95 + (f > 0 ? 1.5 : 0), Math.max(2, h * 0.2), (a, b) => ((a + b) % 2 ? 1 : 0.6), 1);
      const hr = h * 0.82 + (f > 0 ? 2 : 0);
      for (let k = 0; k < 14; k++) {
        const a = k * TAU / 14 + ph;
        pset(x + Math.cos(a) * hr * 0.86, y - h / 2 + Math.sin(a) * hr, 1);
      }
      rect(lx, y - h, w + 1, h, 1, 2);
      if (f < -0.4) rect(lx + 1, y - h + 1, w - 1, 2, 0.5, 0);
      path([[x, y - h], [x, y - 1]], h > 10 ? 1.4 : 1, 0);
      if (h > 10) path([[lx, y - h / 2], [lx + w, y - h / 2]], 1.4, 0);
      poly([[lx - 3, y - h - 1], [x, y - h - 3 - h * 0.22], [lx + w + 3, y - h - 1]], 1, 1.8);
      rect(lx - 1, y, w + 3, 3, 0.2, 1.4);
    }
    // 粉雪
    for (let i = 0; i < 42; i++) {
      const sp = i % 3 === 0 ? 2 : 1;
      const y = 15 + ((i * 47 + t * sp * 126 / 48) % 126);
      const x = 17 + (i * 61) % 121 + Math.round(Math.sin(t / 48 * TAU * 2 + i) * 2.5);
      const yy = Math.floor(y);
      if (yy > 96) { dot(x + 1, yy + 2, 1); dot(x + 2, yy + 1, 1); }
      dot(x, yy, 2); dot(x + 1, yy, 2); dot(x, yy + 1, 2); dot(x + 1, yy + 1, 2);
      if (i % 6 === 0) { dot(x - 1, yy, 2); dot(x + 2, yy + 1, 2); dot(x + 1, yy - 1, 2); dot(x, yy + 2, 2); }
    }
  });
})();
return bg_kyoto_bamboo_snow_night_mono;
},
function(){
const archery_bowstring_sight_mono = (() => {
  const S = 156, N = S * S, PI = Math.PI, TAU = PI * 2;
  const canvas = document.createElement("canvas");
  const D = 164, M = 4; // 描画面Sの外側に余白M
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // g: 0=透明 1=黒 2=白
  const g = new Uint8Array(N), msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let len = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明度(0=黒, 1=白)を4x4の網点へ
  const ink = (v, x, y) => (v >= 0.97 ? 2 : v <= 0.03 ? 1 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  function tone(t, x, y, l) {
    if (typeof t === "number") return ink(t, x, y);
    if (typeof t === "function") { const v = t(x, y, l); return v === null ? 0 : ink(v, x, y); }
    return ink(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  const pset = (x, y, v) => { x = Math.round(x); y = Math.round(y); dot(x, y, ink(v, x, y)); };
  function add(x, y, v) {
    const i = y * S + x;
    if (!v || msk[i]) return;
    msk[i] = 1; ids[len] = i; vals[len++] = v;
  }
  // 集めた画素を、外側の輪郭(太さline, 色lc)付きで書き込む
  function commit(line, lc) {
    if (line > 0) {
      let r = discs[line];
      if (!r) {
        r = discs[line] = [];
        const n = Math.ceil(line);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= line * line + 0.3) r.push([a, b]);
      }
      const c = lc === 1 ? 2 : 1;
      for (let k = 0; k < len; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = c;
        }
      }
    }
    for (let k = 0; k < len; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    len = 0;
  }
  function area(x0, y0, x1, y1, fn, line, lc) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) add(x, y, fn(x, y));
    commit(line === undefined ? 2 : line, lc || 0);
  }
  function ell(cx, cy, rx, ry, t, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4));
    }, line);
  }
  function poly(p, t, line) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d)); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[i][0] + (s - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          add(x, y, tone(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5))));
        }
      }
    }
    commit(line === undefined ? 2 : line, 0);
  }
  const rect = (x, y, w, h, t, line) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  // 太さが変わる丸棒(円柱の陰影)
  function cap(x0, y0, x1, y1, r0, r1, t, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - u * ax, ey = y - y0 - u * ay, w = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      return tone(t, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さwの折れ線
  function path(p, w, t, edge, ec) {
    const h = w / 2, v = t === undefined ? 0 : t;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) add(x, y, ink(v, x, y));
      }
    }
    commit(edge || 0, ec || 0);
  }
  function arcp(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }
  // 黒ふちの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let j = -1; j <= 1; j++) { dot(x + k, y + j, 1); dot(x + j, y + k, 1); }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  // 部品を一度だけ描いて使い回す
  function grab(draw) {
    const save = g.slice();
    g.fill(0); draw();
    const p = [];
    for (let i = 0; i < N; i++) if (g[i]) p.push(i % S, (i / S) | 0, g[i]);
    g.set(save);
    return p;
  }
  function stamp(p, dx, dy, shear) {
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i] + dx;
      dot(x, p[i + 1] + dy + (shear ? shear(x) : 0), p[i + 2]);
    }
  }
  function anim(period, scene) {
    const base = g.slice();
    return function(frame = 0) {
      const t = ((Math.floor(frame) % period) + period) % period;
      g.set(base);
      scene(t);
      for (let y = 0, i = 0; y < S; y++) {
        for (let x = 0, o = (y + M) * D + M; x < S; x++, i++, o++) out[o] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 洋弓の照準器 48コマ
  const cx = 63, cy = 68;
  // 取付ブラケット
  poly([[119, 73], [145, 77], [147, 138], [123, 142], [113, 128]], (x, y) => (x < 122 ? 0.55 : x > 140 ? 0.08 : hash(x, y) > 0.9 ? 0.5 : 0.22), 3);
  path([[120, 76], [143, 80]], 1.8, 1);
  rect(128, 89, 8, 42, 0, 1.2);
  for (const y of [89, 110, 126]) {
    ell(132, y, 6, 6, [0.4, 1.25], 2);
    path([[129, y - 2], [135, y + 2]], 2, 0);
  }
  // アーム
  poly([[99, 62], [126, 77], [128, 101], [117, 104], [95, 88]], (x, y) => {
    const d = y - (62 + (x - 99) * 0.56);
    return d < 4 ? 1 : d < 9 ? 0.55 : d < 22 ? 0.2 : 0.07;
  }, 3);
  for (let k = 0; k < 3; k++) path([[104 + k * 7, 76 + k * 4], [104 + k * 7, 88 + k * 4]], 3, 0, 1, 1);
  // 調整ノブ
  rect(105, 103, 19, 22, (x, y) => (x % 4 === 0 ? 0 : x % 4 === 1 ? 1 : 0.5), 2.8);
  rect(105, 103, 19, 5, [0.6, 1.1], 1.5);
  // 照準リング
  area(cx - 52, cy - 52, cx + 52, cy + 52, (x, y) => {
    const d = Math.hypot(x - cx, y - cy);
    if (d > 51 || d < 38) return 0;
    const lit = -(x - cx) * 0.0055 - (y - cy) * 0.007;
    const round = 1 - Math.abs(d - 44.5) / 7;
    return ink(clamp(0.02 + round * 0.3 + lit * 0.9), x, y);
  }, 3);
  path(arcp(cx, cy, 47, 47, 3.3, 4.7), 2.6, 1);
  path(arcp(cx, cy, 40.5, 40.5, 0.3, 1.6), 1.6, 1);
  for (let k = 0; k < 36; k++) {
    if (k % 9 > 4) continue;
    const a = k * TAU / 36;
    ell(cx + Math.cos(a) * 41.5, cy + Math.sin(a) * 41.5, 1.3, 1.3, 1, 0);
  }
  const ys = [50, 68, 86], ends = [53, 68, 83];
  ys.forEach((y, i) => {
    path([[108, ends[i]], [90, y]], 5, 0.75, 2);
    path([[92, y], [cx + 3, y]], 6, 0.75, 2);
    path([[92, y - 1], [cx + 5, y - 1]], 1.6, 1);
    path([[106, ends[i]], [90, y + 1], [cx + 5, y + 1]], 1.2, 0);
  });
  // 水準器
  rect(43, 123, 40, 14, [0.2, 0.8], 3);
  return anim(48, t => {
    ys.forEach((y, i) => {
      const q = 0.5 + 0.5 * wave(t, 24, -i * 2.1);
      ell(cx, y, 7, 7, 1, 2.5);
      if (i === 1) ell(cx, y, 3.6, 3.6, 0, 0);
      if (i === 2) { path(arcp(cx, y, 4, 4, 0, TAU), 1.6, 0); }
      rect(cx - 3, y - 4, 2, 2, 1, 0);
      if (q > 0.82) spark(cx, y, q > 0.96 ? 13 : 9);
      else if (q > 0.45) {
        for (let k = 0; k < 4; k++) {
          const a = PI / 4 + k * PI / 2;
          path([[cx + Math.cos(a) * 10, y + Math.sin(a) * 10], [cx + Math.cos(a) * 12.5, y + Math.sin(a) * 12.5]], 2, 1, 1.2);
        }
      }
    });
    rect(48, 126, 30, 8, (x, y) => (y < 128 ? 1 : 0.82), 1.5);
    const b = Math.round(wave(t, 48) * 7);
    ell(cx + b, 130, 4.5, 2.8, 1, 1.5);
    pset(cx + b - 2, 129, 1);
    path([[cx - 6, 126], [cx - 6, 133]], 1.2, 0); path([[cx + 6, 126], [cx + 6, 133]], 1.2, 0);
    for (const [at, x, y] of [[6, 30, 33], [30, 141, 81]]) {
      const q = (t - at + 48) % 48;
      if (q < 11) spark(x, y, Math.round(Math.sin(q / 10 * PI) * 7));
    }
  });
})();
return archery_bowstring_sight_mono;
},
function(){
const mexican_rebozo_shawl_mono = (() => {
  const S = 156, N = S * S, PI = Math.PI, TAU = PI * 2;
  const canvas = document.createElement("canvas");
  const D = 164, M = 4; // 描画面Sの外側に余白M
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // g: 0=透明 1=黒 2=白
  const g = new Uint8Array(N), msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let len = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明度(0=黒, 1=白)を4x4の網点へ
  const ink = (v, x, y) => (v >= 0.97 ? 2 : v <= 0.03 ? 1 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  function tone(t, x, y, l) {
    if (typeof t === "number") return ink(t, x, y);
    if (typeof t === "function") { const v = t(x, y, l); return v === null ? 0 : ink(v, x, y); }
    return ink(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  const pset = (x, y, v) => { x = Math.round(x); y = Math.round(y); dot(x, y, ink(v, x, y)); };
  function add(x, y, v) {
    const i = y * S + x;
    if (!v || msk[i]) return;
    msk[i] = 1; ids[len] = i; vals[len++] = v;
  }
  // 集めた画素を、外側の輪郭(太さline, 色lc)付きで書き込む
  function commit(line, lc) {
    if (line > 0) {
      let r = discs[line];
      if (!r) {
        r = discs[line] = [];
        const n = Math.ceil(line);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= line * line + 0.3) r.push([a, b]);
      }
      const c = lc === 1 ? 2 : 1;
      for (let k = 0; k < len; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = c;
        }
      }
    }
    for (let k = 0; k < len; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
    len = 0;
  }
  function area(x0, y0, x1, y1, fn, line, lc) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) add(x, y, fn(x, y));
    commit(line === undefined ? 2 : line, lc || 0);
  }
  function ell(cx, cy, rx, ry, t, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(t, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d) + 0.4) / 1.4));
    }, line);
  }
  function poly(p, t, line) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d)); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > s) !== (p[j][1] > s)) xs.push(p[i][0] + (s - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          add(x, y, tone(t, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5))));
        }
      }
    }
    commit(line === undefined ? 2 : line, 0);
  }
  const rect = (x, y, w, h, t, line) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  // 太さが変わる丸棒(円柱の陰影)
  function cap(x0, y0, x1, y1, r0, r1, t, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - u * ax, ey = y - y0 - u * ay, w = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      return tone(t, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さwの折れ線
  function path(p, w, t, edge, ec) {
    const h = w / 2, v = t === undefined ? 0 : t;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) add(x, y, ink(v, x, y));
      }
    }
    commit(edge || 0, ec || 0);
  }
  function arcp(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }
  // 黒ふちの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) for (let j = -1; j <= 1; j++) { dot(x + k, y + j, 1); dot(x + j, y + k, 1); }
    for (let k = -r; k <= r; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  // 部品を一度だけ描いて使い回す
  function grab(draw) {
    const save = g.slice();
    g.fill(0); draw();
    const p = [];
    for (let i = 0; i < N; i++) if (g[i]) p.push(i % S, (i / S) | 0, g[i]);
    g.set(save);
    return p;
  }
  function stamp(p, dx, dy, shear) {
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i] + dx;
      dot(x, p[i + 1] + dy + (shear ? shear(x) : 0), p[i + 2]);
    }
  }
  function anim(period, scene) {
    const base = g.slice();
    return function(frame = 0) {
      const t = ((Math.floor(frame) % period) + period) % period;
      g.set(base);
      scene(t);
      for (let y = 0, i = 0; y < S; y++) {
        for (let x = 0, o = (y + M) * D + M; x < S; x++, i++, o++) out[o] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 縞織りショール 48コマ
  // 掛け棒
  cap(17, 22, 139, 22, 4, 4, [0.25, 0.95], 2.8);
  for (const x of [13, 143]) ell(x, 22, 7, 7, [0.2, 1.1], 2.8);
  // 織りの縞: 0=黒 1=白 2=細点(赤) 3=斜線(群青)
  const STRIPE = [0, 0, 0, 1, 2, 2, 2, 2, 2, 1, 0, 3, 3, 3, 1, 1];
  const weave = (s, x, y, lit) => {
    if (s === 0) return lit > 0.6 && (x + y * 3) % 7 === 0 ? 1 : 0;
    if (s === 1) return lit < -0.55 && (x + y) % 2 ? 0 : 1;
    if (s === 2) return ink(clamp(0.5 + lit * 0.3), x, y);
    return (x + y) % 3 === 0 ? (lit > 0.3 ? 1 : 0.5) : 0.1;
  };
  const drape = grab(() => area(27, 16, 130, 58, (x, y) => {
    const u = (x - 28) / 101;
    if (u < 0 || u > 1) return 0;
    const sag = Math.sin(u * PI) * 24;
    if (y < 17 || y > 27 + sag) return 0;
    const d = (y - 17) / (10 + sag) * 15.9;
    const lit = Math.sin(d * 0.55 + Math.sin(u * 9) * 0.8);
    return ink(weave(STRIPE[Math.floor(d)], x, y, lit), x, y);
  }, 2.8));
  return anim(48, t => {
    const ph = t / 48 * TAU * 2;
    const panel = (x0, w, length, p, shift) => {
      const top = 24, bot = top + length;
      const off = y => Math.sin(ph - (y - top) * 0.065 + p) * 5 * Math.pow((y - top) / length, 1.4);
      for (let y = top; y <= bot + 2; y++) {
        const o = Math.round(off(y)), flare = Math.round((y - top) / length * 4);
        const fold = p + Math.sin(ph - y * 0.06) * 0.7;
        for (let i = -flare; i < w + flare; i++) {
          const u = (i + flare) / (w + flare * 2 - 1);
          const s = STRIPE[(Math.floor(u * (w - 1) / 2.6) + shift) % 16];
          const lit = Math.sin(u * PI * 3 + fold);
          const x = x0 + i + o;
          add(x, y, ink(clamp(weave(s, x, y, lit) - (y - top < 4 ? 0.3 : 0)), x, y));
        }
      }
      commit(2.8, 0);
      // 織り込んだ横帯
      for (const [yy, th] of [[bot - 16, 2], [bot - 11, 4], [bot - 4, 2]]) {
        const o = Math.round(off(yy)), flare = Math.round((yy - top) / length * 4);
        for (let i = -flare; i < w + flare; i++) for (let k = -1; k <= th; k++) {
          dot(x0 + i + o, yy + k, k < 0 || k === th ? 1 : th > 2 && ((i + k + 400) % 6 < 3) ? 1 : 2);
        }
      }
      // 白い編み房
      const o = Math.round(off(bot));
      rect(x0 - 4 + o, bot + 3, w + 8, 3, 1, 1.8);
      for (let i = 0; i <= w + 6; i += 7) {
        const n = x0 - 3 + i + o, s = Math.sin(ph - i * 0.16 + p) * 4;
        path([[n, bot + 6], [n + 3, bot + 10], [n + 6, bot + 6]], 2.6, 1, 1.3);
        ell(n + 3, bot + 12, 2.6, 2.4, 1, 1.3);
        const tip = [n + 3 + s * 1.3, bot + 27 - (i % 14 ? 3 : 0)];
        path([[n + 3, bot + 14], [n + 3 + s * 0.4, bot + 20], tip], 2.6, 1, 1.4);
      }
    };
    panel(83, 46, 96, 1.6, 4);
    panel(28, 46, 84, 0, 0);
    // 棒に掛けた折り返し
    stamp(drape, 0, 0);
    for (const [at, x, y] of [[12, 141, 52], [36, 16, 70]]) {
      const q = (t - at + 48) % 48;
      if (q < 9) spark(x, y, Math.round(Math.sin(q / 8 * PI) * 5));
    }
  });
})();
return mexican_rebozo_shawl_mono;
},
function(){
const taiwanese_aiyu_lemon_cup_mono = (() => {
  // ぷるぷる黄金ゼリーとレモンの愛玉子　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  function cupPath() {
    return [[23, 66], [131, 66], [128, 84], [121, 108], [112, 128], [102, 136], [52, 136], [42, 128], [33, 108], [26, 84]];
  }
  const back = layer(() => {
    // レモンの輪切り
    ell(101, 45, 29, 29, sph(101, 45, 29, 29, 0.15, 0.55), 3);
    ell(101, 45, 24, 24, "W", 0);
    for (let k = 0; k < 9; k++) {
      const a = k * TAU / 9 + 0.2, b = a + 0.56;
      poly([[101 + Math.cos(a + 0.28) * 4, 45 + Math.sin(a + 0.28) * 4], [101 + Math.cos(a) * 20, 45 + Math.sin(a) * 20],
        [101 + Math.cos(a + 0.28) * 22, 45 + Math.sin(a + 0.28) * 22], [101 + Math.cos(b) * 20, 45 + Math.sin(b) * 20]], grad(90, 30, 116, 62, 0.92, 0.55), 1);
    }
    ell(101, 45, 3, 3, "W", 1);
    // ミントの葉
    poly([[37, 56], [29, 45], [31, 34], [41, 33], [56, 38], [62, 50], [56, 60]], grad(30, 34, 60, 58, 0.55, 0.12), 3);
    line([[33, 37], [45, 47], [56, 58]], "W", 2);
    for (const [x, y] of [[41, 43], [48, 50]]) { line([[x, y], [x + 8, y - 3]], "W", 1); line([[x, y], [x - 3, y + 7]], "W", 1); }
    // 杯の奥とシロップ
    ell(77, 66, 54, 10, 0.9, 3);
    poly(cupPath(), grad(30, 70, 110, 138, 0.97, 0.72), 3);
  });
  function cube(x, y, s, sq) {
    const h = Math.round(s * 0.9) - sq, w = s + sq, t = Math.round(s * 0.5);
    poly([[x - w, y], [x, y + t], [x, y + t + h], [x - w, y + h]], grad(x - w, y, x, y + h + t, 0.8, 0.52), 2);
    poly([[x, y + t], [x + w, y], [x + w, y + h], [x, y + t + h]], grad(x, y, x + w, y + h, 0.45, 0.22), 2);
    poly([[x, y - t], [x + w, y], [x, y + t], [x - w, y]], 0.92, 2);
    line([[x - w + 2, y + 1], [x - 1, y + t + 1]], "W", 1);
    line([[x - w + 3, y + 3], [x - w + 3, y + h - 4]], "W", 2);
    dot(x - 2, y - t + 3, 2); dot(x - 3, y - t + 3, 2);
  }
  function ice(x, y, s, a) {
    const p = [];
    for (let k = 0; k < 4; k++) p.push([x + Math.cos(a + k * TAU / 4) * s, y + Math.sin(a + k * TAU / 4) * s]);
    poly(p, grad(x - s, y - s, x + s, y + s, 1, 0.7), 2);
    line([p[2], [x, y], p[3]], "K", 1);
    line([[x, y], p[0]], "K", 1);
    dot(x - 2, y - 3, 2);
  }
  function scene(f, a) {
    put(back);
    const j = k => Math.round(Math.sin(a * 2 + k * 1.7) * 1.6);
    const q = k => Math.round(Math.cos(a * 2 + k * 1.7) * 1.4);
    cube(54 + j(0), 79 + q(0) * 0, 13, q(0));
    cube(99 + j(2), 77, 12, q(2));
    ice(77 + q(1), 76 + j(1), 14, 0.5 + Math.sin(a) * 0.12);
    cube(78 + j(3), 96, 15, q(3));
    cube(49 + j(4), 104, 13, q(4));
    cube(107 + j(5), 102, 12, q(5));
    ice(94 + j(1), 122 + q(3), 11, 0.9 - Math.sin(a) * 0.15);
    cube(64 + j(6), 116, 12, q(6));
    // 手前のガラス
    line(curve([23, 66], [77, 88], [131, 66], 24), "K", 3);
    line(curve([27, 66], [77, 83], [127, 66], 24), "W", 2);
    line([[30, 78], [35, 100], [42, 116]], "W", 4);
    line([[46, 123], [49, 128]], "W", 3);
    line([[121, 84], [117, 98]], "W", 2);
    line(curve([50, 130], [77, 137], [104, 130], 14), "K", 2);
    twinkle(f, 2, 60, 74, 5, 48);
    twinkle(f, 18, 118, 34, 5, 48);
    twinkle(f, 30, 90, 93, 5, 48);
    twinkle(f, 40, 38, 100, 4, 48);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return taiwanese_aiyu_lemon_cup_mono;
},
function(){
const clockwork_hopping_bunny_mono = (() => {
  // 後ろ足を揃えて跳ねるブリキ兎玩具　1bit 12fps 24コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  function ear(x, y, tx, ty, w) {
    const mx = (x + tx) / 2, my = (y + ty) / 2;
    cap(x, y, mx, my, w * 0.72, w, cyl(x, y, tx, ty, w, 0.5, 1), 3);
    cap(mx, my, tx, ty, w, w * 0.55, cyl(x, y, tx, ty, w, 0.5, 1), 3);
    cap(mx, my, tx, ty, w, w * 0.55, cyl(x, y, tx, ty, w, 0.5, 1), 0);
    cap(x, y, mx, my, w * 0.72, w, cyl(x, y, tx, ty, w, 0.5, 1), 0);
    cap((x + mx) / 2, (y + my) / 2, (mx + tx) / 2, (my + ty) / 2, w * 0.36, w * 0.46, 0.38, 1);
  }
  function scene(f, a) {
    const p = f / 24, air = p < 0.72 ? Math.sin(p / 0.72 * Math.PI) : 0;
    const land = p >= 0.72 ? Math.sin((p - 0.72) / 0.28 * Math.PI) : 0;
    const lift = Math.round(air * 11), sq = Math.round(land * 5);
    // 接地影
    ell(83, 137, 40 - lift, 5, (x, y) => ((x + y) % 2 ? "K" : null), 0);
    const Y = v => v - lift + sq;
    // ぜんまい鍵
    const turn = Math.cos(p * TAU * 2), kh = 3 + Math.abs(turn) * 10;
    cap(55, Y(96), 40, Y(92), 4, 4, cyl(55, Y(96), 40, Y(92), 4, 0.2, 0.9), 2);
    for (const s of [-1, 1]) {
      ell(34, Y(91) + s * kh, 8, Math.max(3, kh * 0.8), sph(34, Y(91) + s * kh, 8, kh, 0.35, 1), 2);
      if (kh > 7) ell(34, Y(91) + s * kh, 2.5, kh * 0.3, "K", 0);
    }
    ell(40, Y(92), 4, 5, 0.6, 2);
    // 奥の耳
    const sway = air * 7 - land * 4;
    ear(91, Y(62), 77 - sway, Y(28) + sway * 0.6, 8);
    // しっぽと体
    ell(56, Y(105), 9, 9, sph(56, Y(105), 9, 9, 0.6, 1), 3);
    ell(78, Y(101), 26, 23 - sq * 0.5, sph(78, Y(101), 26, 23, 0.45, 1.05), 3);
    // 水色ズボン
    poly([[53, Y(103)], [104, Y(101)], [102, Y(116)], [88, Y(124)], [63, Y(122)], [55, Y(115)]], grad(58, Y(102), 98, Y(124), 0.72, 0.3), 2);
    line([[54, Y(105)], [103, Y(103)]], "K", 5);
    line([[56, Y(105)], [101, Y(103)]], "W", 1);
    ell(92, Y(109), 2.5, 2.5, "W", 1);
    line([[78, Y(109)], [80, Y(121)]], "K", 1);
    // 後ろ足
    const tuck = air * 7;
    cap(64, Y(116), 76, Y(130) - tuck, 13, 8, sph(68, Y(120), 20, 18, 0.4, 1), 3);
    cap(68, Y(130) - tuck * 0.4, 104, Y(132) - tuck * 1.3, 7, 7.5, grad(70, Y(124), 100, Y(140), 1, 0.65), 3);
    for (const d of [-4, 1]) line([[105, Y(132) + d - tuck * 1.3], [110, Y(133) + d - tuck * 1.3]], "K", 1);
    // 前足
    cap(96, Y(92), 112, Y(101) - air * 6, 7, 5.5, sph(102, Y(94), 16, 12, 0.5, 1), 3);
    // 頭
    ell(103, Y(70), 23, 21, sph(103, Y(70), 23, 21, 0.4, 1.12), 3);
    ear(103, Y(55), 106 - sway, Y(23) + sway * 0.4, 9);
    ell(112, Y(65), 4.5, 6, "K", 0);
    rect(110, Y(61), 2, 3, "W");
    ell(108, Y(78), 5, 3, 0.55, 0);
    poly([[122, Y(70)], [128, Y(71)], [125, Y(75)]], "K", 1);
    line([[125, Y(75)], [124, Y(79)], [119, Y(81)]], "K", 2);
    line([[121, Y(77)], [132, Y(75)]], "K", 1);
    line([[120, Y(80)], [131, Y(83)]], "K", 1);
    // ブリキのびょう
    for (const [x, y] of [[66, 90], [76, 85], [89, 62]]) { ell(x, Y(y), 1.5, 1.5, "W", 1); }
    if (land > 0.3) {
      beads([[45 - land * 5, 133, 3], [121 + land * 5, 133, 3], [39 - land * 5, 127, 2], [127 + land * 5, 126, 2]], 2);
    }
    twinkle(f, 3, 87, Y(91), 5, 24);
    twinkle(f, 14, 34, Y(77), 4, 24);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    g.fill(0);
    scene(f, f / 24 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_hopping_bunny_mono;
},
function(){
const nordic_straw_yule_goat_mono = (() => {
  // 麦わらと赤リボンで結んだ北欧ヤギ飾り　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  // 軸に沿ったわら束
  function straw(x0, y0, x1, y1, r0, r1, seed) {
    const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    const shade = cyl(x0, y0, x1, y1, Math.max(r0, r1), 0.3, 1.1);
    cap(x0, y0, x1, y1, r0, r1, (x, y) => {
      const u = (x - x0) * nx + (y - y0) * ny, t = ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / L;
      const band = Math.floor((u + 40) / 3), m = ((u + 40) % 3 + 3) % 3;
      if (m < 0.9 && hash(band, Math.floor((t + seed * 7) / 13)) > 0.22) return 0.12;
      return clamp(shade(x, y) + (hash(band, seed) - 0.5) * 0.25);
    }, 3);
  }
  function tie(x, y, a, w) {
    const c = Math.cos(a), s = Math.sin(a);
    const p = [[x - c * w, y - s * w], [x + c * w, y + s * w]];
    line(p, "K", 8);
    line([[p[0][0], p[0][1]], [p[1][0], p[1][1]]], 0.3, 4);
    line([[p[0][0] - s * 1.5, p[0][1] + c * 1.5 - 3], [p[1][0] - s * 1.5, p[1][1] + c * 1.5 - 3]], "W", 1);
  }
  const goat = layer(() => {
    straw(49, 92, 40, 133, 8, 9, 1);
    straw(99, 92, 108, 133, 8, 9, 2);
    straw(32, 76, 18, 56, 8, 4, 3);
    straw(32, 80, 106, 80, 21, 19, 4);
    straw(56, 92, 54, 135, 9, 10, 5);
    straw(89, 92, 92, 135, 9, 10, 6);
    straw(98, 78, 116, 44, 16, 11, 7);
    straw(111, 42, 137, 62, 12, 7, 8);
    // あごひげ
    for (let k = 0; k < 4; k++) line([[122 + k * 2, 62 + k], [118 + k * 3, 76 + k]], "K", 3);
    for (let k = 0; k < 3; k++) line([[123 + k * 2, 63 + k], [120 + k * 3, 74 + k]], "W", 1);
    ell(119, 44, 4, 4, "W", 2);
    ell(120, 45, 2.2, 2.4, "K", 0);
    // 反った角
    const horn = curve([113, 36], [100, -4], [68, 34], 30);
    for (let i = 0; i < horn.length - 1; i++) {
      const r = 8 - i * 0.17;
      cap(horn[i][0], horn[i][1], horn[i + 1][0], horn[i + 1][1], r, r, i % 4 < 1 ? 0.12 : cyl(horn[i][0], horn[i][1], horn[i + 1][0], horn[i + 1][1], r, 0.5, 1.1), 2);
    }
    line(curve([110, 33], [99, 4], [72, 32], 24), "W", 1);
    tie(48, 80, 1.57, 21); tie(73, 80, 1.57, 21);
    tie(43.5, 120, 0.2, 8); tie(105, 120, -0.2, 8); tie(55, 122, 0.04, 9); tie(91, 122, -0.04, 9);
    tie(27, 69, 2.2, 7);
  });
  function ribbon(x, y, dx, len, w) {
    const tx = x + dx, ty = y + len;
    poly([[x - 2, y], [x + 3, y], [tx + w, ty], [tx, ty - 5], [tx - w, ty + 1]], "K", 2);
    line([[x, y + 3], [(x + tx) / 2, (y + ty) / 2], [tx, ty - 8]], "W", 2);
  }
  function bow(x, y, s, sw) {
    ribbon(x, y, -5 + sw, 30 * s, 5);
    ribbon(x + 1, y, 9 + sw, 25 * s, 5);
    for (const d of [-1, 1]) {
      poly([[x, y - 1], [x + d * 8 * s, y - 10 * s], [x + d * 15 * s, y - 7 * s], [x + d * 13 * s, y + 2 * s], [x, y + 2]], "K", 2);
      line([[x + d * 5 * s, y - 3 * s], [x + d * 11 * s, y - 6 * s]], "W", 2);
    }
    ell(x, y, 4, 4, "K", 2);
    line([[x - 1, y - 1], [x, y - 1]], "W", 2);
  }
  function scene(f, a) {
    put(goat);
    line([[99, 57], [110, 68], [126, 70]], "K", 7);
    line([[100, 57], [111, 67], [125, 70]], "W", 1);
    bow(125, 71, 1, Math.round(Math.sin(a) * 3));
    bow(72, 33, 0.75, Math.round(Math.sin(a - 1.2) * 4));
    twinkle(f, 4, 44, 68, 6, 48);
    twinkle(f, 20, 126, 49, 5, 48);
    twinkle(f, 34, 74, 92, 6, 48);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nordic_straw_yule_goat_mono;
},
function(){
const raw_vanadinite_hex_cluster_mono = (() => {
  // 朱色の六角板結晶が群生する鉱石塊　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  function prism(cx, top, r, h, lean) {
    const ry = r * 0.46, bx = cx - lean, by = top + h;
    const P = [0, 1, 2, 3, 4, 5].map(k => [cx + Math.cos(k * TAU / 6) * r, top + Math.sin(k * TAU / 6) * ry]);
    const Q = P.map(p => [p[0] - lean, p[1] + h]);
    poly([P[0], Q[0], Q[1], Q[2], Q[3], P[3], P[4], P[5]], "K", 3);
    poly([P[0], P[1], Q[1], Q[0]], grad(cx, top, bx, by, 0.14, 0.02), 1);
    poly([P[1], P[2], Q[2], Q[1]], grad(cx, top, bx, by, 0.34, 0.12), 1);
    poly([P[2], P[3], Q[3], Q[2]], grad(cx, top, bx, by, 0.64, 0.3), 1);
    poly(P, grad(cx - r, top - ry, cx + r, top + ry, 0.85, 0.38), 1);
    poly(P.map(p => [cx + (p[0] - cx) * 0.5, top + (p[1] - top) * 0.5]), grad(cx - r / 2, top, cx + r / 2, top + 3, 0.18, 0.55), 1);
    line([P[3], P[2], P[1], P[0]], "W", 1);
    line([P[3], P[4], P[5], P[0]], "W", 1);
    line([[P[2][0] + 3, P[2][1] + 4], [Q[2][0] + 3, Q[2][1] - h * 0.4]], "W", 2);
    dot(P[1][0], P[1][1] + 3, 2); dot(P[1][0], P[1][1] + 4, 2);
  }
  const rock = layer(() => {
    // 母岩
    poly([[20, 112], [34, 98], [70, 94], [112, 96], [134, 108], [139, 122], [126, 136], [96, 140], [56, 141], [28, 134], [15, 123]],
      (x, y) => {
        const c = hash(x >> 2, y >> 2);
        const base = 0.72 - (y - 100) / 70 - (x - 80) / 260;
        return c > 0.86 ? 0.95 : c < 0.14 ? 0.08 : clamp(base);
      }, 3);
    for (let k = 0; k < 14; k++) {
      const x = 24 + (k * 37) % 106, y = 112 + (k * 13) % 24;
      line([[x, y], [x + 5, y - 2]], "K", 1);
      line([[x, y + 1], [x + 4, y]], "W", 1);
    }
    prism(62, 34, 17, 76, -5);
    prism(94, 24, 16, 86, 6);
    prism(36, 66, 15, 44, -8);
    prism(119, 58, 14, 52, 8);
    prism(81, 66, 18, 48, 1);
    prism(52, 88, 16, 30, -4);
    prism(108, 90, 15, 28, 5);
    prism(79, 108, 12, 18, 0);
    for (const [x, y, r] of [[28, 122, 6], [130, 119, 5], [62, 128, 4], [97, 129, 5]]) {
      poly([[x - r, y], [x - r / 2, y - r], [x + r / 2, y - r], [x + r, y], [x + r / 2, y + r * 0.6], [x - r / 2, y + r * 0.6]], grad(x - r, y - r, x + r, y + r, 0.9, 0.15), 2);
    }
  });
  function scene(f) {
    put(rock);
    const pts = [[53, 30], [87, 20], [110, 55], [74, 62], [28, 63], [46, 85], [102, 87], [74, 106]];
    for (let k = 0; k < pts.length; k++) twinkle(f, k * 6, pts[k][0], pts[k][1], 8, 48);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_vanadinite_hex_cluster_mono;
},
function(){
const chinese_suona_horn_mono = (() => {
  // 真鍮の朝顔口が広がる中国の嗩吶笛　1bit 12fps 24コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  // 軸座標: t は吹き口からの距離, u は軸に直交
  const AX = 0.7071, AY = -0.7071;
  const pt = (t, u) => [24 + AX * t + 0.7071 * u, 132 + AY * t + 0.7071 * u];
  function section(t0, t1, r0, r1, paint, ol) { poly([pt(t0, -r0), pt(t1, -r1), pt(t1, r1), pt(t0, r0)], paint, ol); }
  function metal(rad, lo, hi) {
    return (x, y) => {
      const u = ((x - 24) + (y - 132)) * 0.7071 / rad;
      if (u > -0.55 && u < -0.3) return 1;
      if (u > 0.45 && u < 0.62) return 0.8;
      return clamp(lo + (hi - lo) * Math.cos((u + 0.45) * 1.5));
    };
  }
  function horn(d) {
    // 吹き口の葦
    section(-2, 9, 1.5, 4, "W", 2);
    line([pt(0, 0), pt(8, 0)], "K", 1);
    section(9, 14, 5, 5, metal(5, 0.1, 0.9), 2);
    // 円盤飾り
    ell(pt(18, 0)[0], pt(18, 0)[1], 4.5, 14, metal(14, 0.25, 1), 2, -Math.PI / 4);
    ell(pt(18, 0)[0], pt(18, 0)[1], 1.5, 8, 0.4, 0, -Math.PI / 4);
    section(22, 28, 5, 5, metal(5, 0.2, 1), 2);
    // 木の管
    const wood = cyl(pt(28, 0)[0], pt(28, 0)[1], pt(84, 0)[0], pt(84, 0)[1], 9, 0.02, 0.62);
    section(28, 84, 6.5, 9, (x, y) => {
      const t = ((x - 24) - (y - 132)) * 0.7071, u = ((x - 24) + (y - 132)) * 0.7071;
      if (u < -2 && u > -5) return 0.85;
      return (Math.floor(u + 40) % 4 === 0 && hash(Math.floor(u + 40), Math.floor(t / 9)) > 0.4) ? 0.04 : wood(x, y);
    }, 3);
    for (let t = 37; t < 80; t += 9) {
      const p = pt(t, 0);
      ell(p[0], p[1], 3, 3, "K", 1);
      dot(p[0] + 1, p[1] + 1, 2);
    }
    for (const t of [28, 82]) section(t, t + 5, t < 40 ? 8 : 11, t < 40 ? 8 : 11, metal(10, 0.15, 1), 2);
    // ラッパ管
    const prof = [[87, 9], [96, 10.5], [106, 14], [115, 20], [123 + d, 30 + d]];
    poly(prof.map(q => pt(q[0], -q[1])).concat(prof.slice().reverse().map(q => pt(q[0], q[1]))), metal(25, 0.15, 0.95), 3);
    for (const [t, r] of [[96, 10.5], [108, 15]]) {
      line(curve(pt(t, -r), pt(t + 6, 0), pt(t, r), 12), "K", 2);
      line(curve(pt(t - 3, -r + 2), pt(t + 3, 0), pt(t - 3, r - 3), 12), "W", 1);
    }
    const c = pt(123 + d, 0);
    ell(c[0], c[1], 10, 31 + d, metal(31, 0.5, 1.1), 3, -Math.PI / 4);
    ell(c[0], c[1], 7, 25 + d, grad(c[0] - 18, c[1] - 18, c[0] + 18, c[1] + 18, 0.02, 0.6), 1, -Math.PI / 4);
    ell(c[0] - 2, c[1] + 2, 3, 9, "K", 0, -Math.PI / 4);
  }
  function scene(f, a) {
    horn(f % 4 < 2 ? 0 : 1);
    // 音の輪
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 12) % 24) / 24, R = 14 + p * 17, w = p < 0.7 ? 3 : 2;
      const c = pt(123, 0), arc = [];
      for (let i = -6; i <= 6; i++) {
        const th = -Math.PI / 4 + i * 0.13;
        arc.push([c[0] + Math.cos(th) * R * 1.35, c[1] + Math.sin(th) * R * 1.35]);
      }
      if (p < 0.92) { line(arc, "K", w + 3); line(arc, "W", w - 1); }
    }
    const m = pt(123, 0);
    twinkle(f, 2, m[0] - 20, m[1] - 20, 6, 24);
    twinkle(f, 14, 68, 82, 5, 24);
    // 房飾り
    const s = Math.sin(a) * 3, b = pt(84, 8);
    line([b, [b[0] + 8, b[1] + 10], [b[0] + 8 + s, b[1] + 22]], "K", 2);
    ell(b[0] + 8 + s, b[1] + 25, 5, 5, sph(b[0] + 8 + s, b[1] + 25, 5, 5, 0.1, 0.9), 2);
    for (let k = -2; k <= 2; k++) line([[b[0] + 8 + s, b[1] + 29], [b[0] + 8 + s * 1.8 + k * 3, b[1] + 43 - Math.abs(k)]], "K", 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    g.fill(0);
    scene(f, f / 24 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chinese_suona_horn_mono;
}
]);
