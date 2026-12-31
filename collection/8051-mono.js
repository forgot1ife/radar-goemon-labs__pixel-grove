window.pixelBatch("8051-mono",[
function(){
const fx_solar_corona_wave_mono = (() => {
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

  // 炎の輪と衝撃波 48コマ
  const C = 77.5, list = [], rad = new Float32Array(N), ang = new Float32Array(N);
  for (let y = 4; y < 152; y++) for (let x = 4; x < 152; x++) {
    const r = Math.hypot(x - C, y - C);
    if (r > 71 || r < 25) continue;
    list.push(y * S + x); rad[y * S + x] = r; ang[y * S + x] = Math.atan2(y - C, x - C);
  }
  // 画素ごとの波は表引きで軽くする
  const SIN = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) SIN[i] = Math.sin(i / 1024 * TAU);
  const sn = v => SIN[(v * 1024 / TAU) & 1023];
  return anim(48, t => {
    const a = t / 48 * TAU, pulse = wave(t, 24) * 1.4;
    for (let k = 0; k < list.length; k++) {
      const i = list[k], r = rad[i], th = ang[i];
      if (r > 68) continue;
      const s = 0.5 + 0.5 * sn(9 * th - a * 3 + r * 0.13);
      const outer = 50 + 14 * s * s * s + 2 * sn(14 * th + a * 4) + pulse;
      const inner = 34 + 1.6 * sn(6 * th + a * 2) + pulse;
      if (r > outer || r < inner) continue;
      add(i % S, (i / S) | 0, 1);
    }
    for (let k = 0; k < len; k++) {
      const i = ids[k], x = i % S, y = (i / S) | 0;
      const r = rad[i], th = ang[i];
      const u = (r - 34) / 26;
      const swirl = sn(9 * th - a * 3 + r * 0.3);
      let v = u < 0.3 ? 1 : 1.12 - u * 0.85 + 0.2 * sn(5 * th + a * 2 - r * 0.2);
      if (swirl > 0.86 && u > 0.2) v = 0;
      else if (swirl < -0.8 && u < 0.75) v = 1;
      vals[k] = ink(clamp(v), x, y);
    }
    commit(2.5, 0);
    // 内側の熱の輪郭
    path(arcp(C, C, 37 + pulse, 37 + pulse, 0, TAU), 1.2, 0);
    // 中心から広がる衝撃の輪
    for (let j = 0; j < 2; j++) {
      const q = (t + j * 12) % 24, r = 13 + q * 0.85;
      if (r < 31) path(arcp(C, C, r, r, 0, TAU), q < 12 ? 2.6 : 1.4, 1, 1.5);
    }
    const c = 9 + Math.round(wave(t, 12) * 1.5);
    ell(C, C, c, c, (x, y) => clamp(1.25 - Math.hypot(x - C, y - C) / c * 0.75), 2);
    ell(C - 1, C - 1, 4, 4, 1, 0);
    // 火の粉の弧
    for (let i = 0; i < 6; i++) {
      const s = i * TAU / 6 + a / 6, rr = 66 + ((t + i * 8) % 24) / 8;
      path(arcp(C, C, rr, rr, s, s + 0.16), 2.4, 1, 1.5);
      pset(C + Math.cos(s + 0.27) * rr, C + Math.sin(s + 0.27) * rr, 0);
      pset(C + Math.cos(s + 0.31) * rr, C + Math.sin(s + 0.31) * rr, 0);
    }
  });
})();
return fx_solar_corona_wave_mono;
},
function(){
const ui_dungeon_torch_meter_mono = (() => {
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

  // 石枠の松明ゲージ 48コマ
  poly([[18, 30], [138, 30], [146, 38], [146, 118], [138, 126], [18, 126], [10, 118], [10, 38]], (x, y) => {
    const row = (y - 30) / 16 | 0, off = (row % 2) * 13, bx = (x + off) % 26, by = (y - 30) % 16;
    if (by === 0 || bx === 0) return 0;
    if (by === 1 || bx === 1) return 1;
    if (by === 15 || bx === 25) return 0.3;
    const n = hash((x + off) / 26 | 0, row);
    return 0.56 + n * 0.22 - (hash(x >> 1, y >> 1) > 0.93 ? 0.45 : 0);
  }, 3);
  // 松明を納める壁龕と残量の溝
  poly([[22, 48], [30, 38], [46, 38], [54, 48], [54, 118], [22, 118]], (x, y) => (hash(x, y) > 0.975 ? 1 : (y > 108 && (x + y) % 4 === 0 ? 1 : 0)), 3);
  path([[21, 119], [55, 119], [55, 48]], 2, 1);
  rect(62, 62, 77, 32, 0, 2);
  path([[62, 96], [140, 96], [140, 63]], 2, 1);
  // 鋲と下段の宝石
  for (const [x, y] of [[66, 46], [100, 46], [134, 46], [66, 116], [134, 116]]) {
    ell(x, y, 4.5, 4.5, [0.15, 1.1], 2);
    pset(x - 1, y - 2, 1); pset(x - 2, y - 1, 1);
  }
  for (let i = 0; i < 4; i++) {
    const x = 70 + i * 20;
    poly([[x, 100], [x + 7, 107], [x, 114], [x - 7, 107]], i < 3 ? [0.55, 1] : [0, 0.3], 2);
    path([[x - 7, 107], [x, 104], [x + 7, 107]], 1, 0);
    path([[x, 104], [x, 114]], 1, 0);
  }
  // 松明の柄と受け皿
  cap(38, 86, 38, 114, 5, 3.5, [0.2, 0.85], 2);
  for (const y of [94, 102]) path([[33, y], [43, y + 2]], 2, 0);
  poly([[28, 76], [48, 76], [44, 89], [32, 89]], [0.3, 1], 2);
  for (const x of [33, 38, 43]) path([[x, 79], [x, 86]], 1, 0);
  rect(26, 73, 25, 5, [0.6, 1], 2);
  return anim(48, t => {
    const f = t / 48 * TAU;
    const flame = (h, w, v, base, line) => {
      const l = [], r = [];
      for (let j = 0; j <= 12; j++) {
        const u = j / 12, hw = w * Math.sin(PI * (0.2 + u * 0.8)) * (1 - u * 0.15);
        const s = Math.sin(f * 4 - u * 4.5) * u * 4;
        l.push([38 + s - hw, base - u * h]); r.push([38 + s + hw, base - u * h]);
      }
      poly(l.concat(r.reverse()), v, line);
    };
    flame(29 + wave(t, 8) * 3, 13, [0.3, 0.75], 72, 2);
    flame(22 + wave(t, 12, 2) * 3, 9.5, 1, 72, 0);
    flame(13 + wave(t, 6, 1) * 2, 6, (x, y) => (y < 66 ? 0.65 : 0.85), 72, 0);
    flame(7, 3, 1, 72, 0);
    for (let i = 0; i < 4; i++) {
      const q = (t + i * 12) % 24;
      if (q < 15) {
        const x = Math.round(38 + Math.sin(q * 0.5 + i * 2) * 9), y = Math.round(51 - q * 0.5);
        dot(x, y, 2); if (q < 8) { dot(x + 1, y, 2); dot(x, y + 1, 2); }
      }
    }
    // 残量バー(脈打つ光)
    const lv = 52 + Math.round(wave(t, 48) * 5), glow = wave(t, 12);
    area(65, 66, 65 + lv, 89, (x, y) => {
      if (y < 69) return 2;
      const sh = (x - y - t * 2 + 960) % 24;
      if (sh < 5) return 2;
      return ink(y < 80 ? 0.72 + glow * 0.14 : y < 85 ? 0.45 : 0.25, x, y);
    }, 0);
    for (let i = 1; i < 6; i++) if (i * 12 < lv) path([[65 + i * 12, 66], [65 + i * 12, 89]], 1.4, 0);
    path([[66 + lv, 65], [66 + lv, 90]], 2.4, 1);
    if (glow > 0.3) spark(66 + lv, 67, glow > 0.8 ? 5 : 3);
    for (let x = 68; x < 134; x += 6) pset(x, 92, x < 65 + lv ? 1 : 0.25);
  });
})();
return ui_dungeon_torch_meter_mono;
},
function(){
const timber_dugout_canoe_mono = (() => {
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

  // 丸木舟 48コマ
  const boat = grab(() => {
    const top = [], bot = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 15 - 1, x = 78 + u * 64;
      top.push([x, 79 - Math.pow(Math.abs(u), 3) * 19]);
      bot.push([x, 111 - Math.pow(Math.abs(u), 4) * 43]);
    }
    poly(top.concat(bot.reverse()), (x, y) => {
      const u = (x - 78) / 64, lip = 79 - Math.pow(Math.abs(u), 3) * 19, low = 111 - Math.pow(Math.abs(u), 4) * 43;
      const d = (y - lip) / (low - lip + 1);
      const grain = Math.sin(d * 22 + Math.sin(x * 0.09) * 2.2 + Math.sin(x * 0.023) * 3);
      if (d < 0.1) return 0.95;
      if (grain > 0.9) return 0.02;
      return clamp(0.86 - d * 0.78);
    }, 3);
    // くり抜いた内側
    const inner = [], back = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 12 - 1, x = 78 + u * 49, y = 77 - Math.pow(Math.abs(u), 3) * 6;
      back.push([x, y - 2]); inner.push([x, y + (1 - u * u) * 13]);
    }
    poly(back.concat(inner.slice().reverse()), (x, y) => {
      const u = (x - 78) / 49, edge = 75 - Math.pow(Math.abs(u), 3) * 6;
      return y < edge + 4 ? 0 : (x + y * 2) % 7 === 0 ? 0.9 : 0.15 + (y - edge) * 0.018;
    }, 2);
    path(inner, 1.6, 1);
    for (const x of [55, 101]) { cap(x - 3, 73, x + 3, 86, 2.5, 2.5, [0.4, 1], 2); }
    // 両端の彫刻
    for (const [x, s] of [[17, 1], [139, -1]]) {
      ell(x, 61, 9, 9, [0.35, 1.05], 2.5);
      path(arcp(x, 61, 5.5, 5.5, 0, PI * 1.6), 1.6, 0);
      path(arcp(x, 61, 2, 2, PI, PI * 2.6), 1.4, 0);
      for (let k = 0; k < 3; k++) {
        const bx = x + s * (7 + k * 6);
        path([[bx, 81 + k], [bx + s * 4, 87 + k], [bx + s * 1, 93 + k]], 1.8, 0);
        path([[bx + s * 2, 81 + k], [bx + s * 6, 87 + k], [bx + s * 3, 93 + k]], 1, 1);
      }
    }
    // 櫂
    cap(44, 49, 102, 88, 2.8, 2.8, [0.35, 1], 2);
    cap(38, 45, 46, 50, 4.5, 3, [0.3, 0.95], 2);
    poly([[98, 82], [106, 83], [122, 95], [124, 103], [115, 104], [101, 95], [97, 88]], [0.4, 1], 2.5);
    path([[101, 87], [119, 99]], 1.4, 0);
  });
  return anim(48, t => {
    const bob = Math.round(wave(t, 24) * 2), tilt = wave(t, 24, 1.4) * 3.2;
    const shear = x => Math.round((x - 78) / 64 * tilt);
    stamp(boat, 0, bob, shear);
    // 手前の水波
    const top = x => 101 + Math.sin(x * 0.17 + t / 24 * TAU) * 2.6 + Math.sin(x * 0.07 - t / 48 * TAU) * 1.4;
    area(8, 94, 147, 134, (x, y) => {
      const e = 1 - Math.pow((x - 77.5) / 68, 2);
      if (e <= 0) return 0;
      const y0 = top(x), y1 = 108 + 24 * Math.sqrt(e);
      if (y < y0 || y > y1) return 0;
      const d = y - y0;
      if (d < 2) return 2;
      if (d < 4) return 1;
      const band = (y + Math.round(Math.sin(x * 0.13 - t / 24 * TAU) * 3)) % 7;
      return band === 0 ? 1 : ink(clamp(0.95 - d / 34), x, y);
    }, 2);
    for (const [x, y, p] of [[34, 116, 0], [70, 123, 9], [106, 118, 17], [88, 110, 5]]) {
      const q = (t + p) % 24;
      if (q < 17) path([[x + q * 0.5, y], [x + q * 0.5 + 9, y]], 3, 1, 1);
    }
    // 舟首のしぶき
    for (let i = 0; i < 10; i++) {
      const q = (t + i * 5) % 16, side = i % 2 ? 1 : -1;
      const x = 77.5 + side * (52 + q * 0.6 + (i % 3) * 3), y = 101 - q * 2.3 + q * q * 0.15 - (i % 3) * 2;
      if (q < 13) ell(x, y, q < 7 ? 2.2 : 1.3, q < 7 ? 2.2 : 1.3, 1, 1.3);
    }
    const s = (t % 24) / 24;
    spark(142, 87, Math.round(Math.sin(s * PI) * 4));
    spark(13, 90, Math.round(Math.abs(Math.cos(s * PI)) * 4) - 1);
  });
})();
return timber_dugout_canoe_mono;
},
function(){
const alpine_bell_foundry_barn_mono = (() => {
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

  // 鐘鋳造工房 48コマ
  // 煙突(レンガ)
  rect(78, 30, 20, 44, (x, y) => {
    const by = y % 6, bx = (x + ((y / 6 | 0) % 2) * 5) % 10;
    if (by === 0 || bx === 0) return 0.95;
    return x < 84 ? 0.55 : x < 92 ? 0.35 : 0.18;
  }, 2.5);
  rect(74, 25, 28, 7, [0.45, 1], 2.5);
  // 石壁
  const stone = (x, y) => {
    const row = y / 9 | 0, off = (row % 2) * 7 + (row % 3) * 2, c = (x + off) / 14 | 0;
    const bx = (x + off) % 14, by = y % 9;
    if (by === 0 || bx === 0) return 0;
    if (by === 1 || bx === 1) return 1;
    return 0.62 + hash(c, row) * 0.3 - (x > 86 ? 0.18 : 0) - (hash(x, y) > 0.95 ? 0.5 : 0);
  };
  poly([[16, 82], [57, 45], [98, 82], [98, 136], [16, 136]], stone, 3);
  // 屋根と積雪
  poly([[57, 35], [107, 78], [103, 88], [57, 49], [11, 88], [7, 78]], (x, y) => {
    const d = y - Math.abs(x - 57) * 0.86;
    if ((d | 0) % 5 === 0) return 1;
    return (x + ((d / 5 | 0) % 2) * 3) % 7 === 0 ? 0.85 : x < 57 ? 0.3 : 0.12;
  }, 3);
  for (const s of [-1, 1]) {
    const p = [[57, 33]];
    for (let k = 1; k <= 8; k++) p.push([57 + s * k * 6, 34 + k * 5.2 + (k % 2) * 1.5]);
    path(p, 6.5, 1, 1.5);
    path(p.map(q => [q[0], q[1] + 2]), 1.2, 0.6);
  }
  // 丸窓
  ell(57, 66, 8, 8, 0.95, 3);
  path([[57, 58], [57, 74]], 2, 0); path([[49, 66], [65, 66]], 2, 0);
  // 鋳造炉の入口
  ell(40, 104, 16, 14, [0.3, 0.9], 2.5);
  rect(24, 104, 33, 32, [0.3, 0.9], 2);
  ell(40, 105, 12, 11, 0, 0);
  rect(28, 105, 25, 31, 0, 0);
  for (let k = 0; k < 7; k++) {
    const a = PI + k * PI / 6;
    path([[40 + Math.cos(a) * 12, 105 + Math.sin(a) * 11], [40 + Math.cos(a) * 16, 104 + Math.sin(a) * 14]], 1.2, 0);
  }
  // 角窓と腰掛け台
  rect(72, 98, 18, 18, 0.95, 3);
  poly([[73, 99], [80, 99], [73, 106]], 0.7, 0);
  path([[80.5, 98], [80.5, 115]], 2, 0); path([[72, 106.5], [89, 106.5]], 2, 0);
  rect(69, 117, 24, 4, [0.5, 1], 2);
  rect(70, 125, 24, 6, [0.25, 0.8], 2);
  for (const x of [73, 89]) rect(x, 131, 3, 5, 0.3, 1.5);
  // 軒先の梁と方杖
  rect(97, 86, 46, 7, [0.35, 0.95], 2.5);
  cap(98, 108, 116, 93, 3, 3, [0.25, 0.85], 2);
  for (const x of [103, 137]) pset(x, 89, 0);
  // 雪の地面
  ell(72, 138, 62, 5.5, (x, y) => (y < 138 ? 1 : 0.65), 2.5);
  return anim(48, t => {
    // 白煙
    for (let i = 2; i >= 0; i--) {
      const u = ((t + i * 16) % 48) / 48;
      const r = 4 + (u < 0.7 ? u * 9 : (1 - u) * 21);
      const x = 88 + u * 28 + Math.sin(u * 7) * 3, y = 19 - u * 6;
      ell(x, Math.max(y, r + 8), r, r * 0.85, [0.7, 1.15], 1.8);
    }
    // 炉の炎
    const f = t / 48 * TAU;
    for (let i = 0; i < 5; i++) {
      const x = 31 + i * 4.5, h = 10 + Math.sin(f * 4 + i * 2.1) * 4 + (i === 2 ? 5 : 0);
      poly([[x - 4, 132], [x + Math.sin(f * 6 + i) * 2, 132 - h], [x + 4, 132]], i % 2 ? 0.75 : 1, 1);
    }
    rect(29, 131, 23, 4, (x, y) => (hash(x >> 1, y + (t >> 2) % 3) > 0.5 ? 1 : 0.35), 0);
    for (let i = 0; i < 4; i++) {
      const q = (t + i * 6) % 24;
      if (q < 16) pset(33 + i * 4 + Math.sin(q * 0.6 + i) * 2, 118 - q * 1.3, 1);
    }
    // 揺れる青銅の小鐘
    const a = wave(t, 24) * 0.32, c = Math.cos(a), s = Math.sin(a);
    const P = (dx, dy) => [126 + dx * c + dy * s, 93 - dx * s + dy * c];
    path([P(0, 0), P(0, 10)], 2, 0, 0);
    const clap = P(Math.sin(a) * 6, 34);
    ell(clap[0], clap[1], 3, 3, 0.5, 1.8);
    poly([P(-3, 10), P(3, 10), P(7, 13), P(8, 24), P(14, 31), P(-14, 31), P(-8, 24), P(-7, 13)], (x, y) => {
      const u = (x - 126) * c - (y - 93) * s;
      return u < -6 ? 0.55 : u < -2 ? 1 : u < 5 ? 0.45 : 0.18;
    }, 2.2);
    path([P(-10, 27), P(10, 27)], 1.4, 0);
    path([P(-13, 31), P(13, 31)], 1.4, 1);
    ell(P(0, 9)[0], P(0, 9)[1], 2.5, 2.5, 0.8, 1.5);
    if (Math.abs(a) > 0.27) {
      const d = a > 0 ? 1 : -1;
      for (const k of [0, 6]) path(arcp(126 + d * 3, 114, 12 + k, 12 + k, d > 0 ? -0.2 : PI - 0.35, d > 0 ? 0.35 : PI + 0.2), 1.4, 1, 1);
    }
    // 火床の照り返し
    if (wave(t, 16) > 0) for (let x = 27; x < 54; x += 3) pset(x, 137, 0.3);
  });
})();
return alpine_bell_foundry_barn_mono;
},
function(){
const clockwork_gear_buckler_mono = (() => {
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

  // 三連歯車の丸盾 48コマ
  const C = 77.5;
  ell(C, C, 66, 66, [0.12, 1.02], 3);
  path(arcp(C, C, 61, 61, 0, TAU), 1.2, 0);
  ell(C, C, 56, 56, (x, y) => {
    const r = Math.hypot(x - C, y - C), th = Math.atan2(y - C, x - C);
    if (r > 53) return 0;
    return Math.sin(th * 36) > 0.75 ? 0.45 : 0.1 + (x + y - 155) * 0.0022;
  }, 2.5);
  path(arcp(C, C, 57.5, 57.5, 0.15, 1.5), 1.6, 1);
  for (let i = 0; i < 12; i++) {
    const a = i * PI / 6 + PI / 12, x = C + Math.cos(a) * 61, y = C + Math.sin(a) * 61;
    ell(x, y, 3.6, 3.6, [0.3, 1.2], 1.8);
    pset(x - 1, y - 1, 1);
  }
  const face = g.slice();
  return anim(48, t => {
    const w = t / 48 * TAU / 5;
    const gear = (cx, cy, rot, bright) => {
      area(cx - 26, cy - 26, cx + 26, cy + 26, (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
        if (r > 25.2) return 0;
        const th = Math.atan2(dy, dx) - rot;
        const k = Math.cos(10 * th), R = 19.5 + 5.5 * clamp(k * 1.8 + 0.5);
        if (r > R) return 0;
        const lit = clamp(0.62 - (dx + dy * 1.2) / 62) + bright;
        if (r > 15.5 && r < 17) return 1;
        if (r > 7 && r < 15) {
          const h = ((th % (TAU / 5)) + TAU / 5) % (TAU / 5) - PI / 5;
          if (Math.abs(h) * r < 4.3 - (r > 12.5 || r < 9 ? 1 : 0)) return 1;
        }
        return ink(clamp(lit + (r > 17 && r < 18.3 ? 0.3 : 0)), x, y);
      }, 2.2);
      ell(cx, cy, 5.5, 5.5, [0.35, 1.2], 1.8);
      const s = rot;
      path([[cx - Math.cos(s) * 3.4, cy - Math.sin(s) * 3.4], [cx + Math.cos(s) * 3.4, cy + Math.sin(s) * 3.4]], 1.8, 0);
    };
    const top = w, p1 = Math.atan2(36, -27), p2 = Math.atan2(36, 27);
    gear(77.5, 51, top, 0.14);
    gear(50.5, 87, 2 * p1 + PI - top - PI / 10, 0.02);
    gear(104.5, 87, 2 * p2 + PI - top - PI / 10, 0.02);
    // 下側の軸受け飾り
    ell(77.5, 113, 7, 7, [0.25, 1.1], 2);
    path([[74, 113], [81, 113]], 1.6, 0); path([[77.5, 109.5], [77.5, 116.5]], 1.6, 0);
    // 縁を巡る反射光
    const a = a0 => a0 + t / 48 * TAU;
    path(arcp(C, C, 63.5, 63.5, a(3.5), a(3.85)), 2.6, 1);
    path(arcp(C, C, 63.5, 63.5, a(3.95), a(4.05)), 2, 1);
    for (const [at, x, y] of [[2, 62, 39], [18, 118, 80], [33, 41, 74]]) {
      const q = (t - at + 48) % 48;
      if (q < 9) spark(x, y, Math.round(Math.sin(q / 8 * PI) * 6));
    }
  });
})();
return clockwork_gear_buckler_mono;
},
function(){
const floating_water_chestnut_mono = (() => {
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

  // ヒシの葉のロゼット 48コマ
  const cx = 77.5, cy = 81;
  ell(cx, cy, 68, 52, (x, y) => {
    const d = Math.hypot((x - cx) / 68, (y - cy) / 52);
    if (d > 0.95) return 0.55;
    const row = (y + Math.round(Math.sin(x * 0.11) * 2)) % 6;
    if (row === 0 && hash(x / 9 | 0, y / 6 | 0) > 0.35) return 0.1;
    return 1.04 - d * 0.16 - (y > cy ? 0.08 : 0);
  }, 3);
  const leaf = (a, dist, L, wid) => grab(() => {
    const ux = Math.cos(a), uy = Math.sin(a);
    const P = (s, w) => [cx + ux * (dist + s) - uy * w, cy - 3 + (uy * (dist + s) + ux * w) * 0.74];
    path([[cx, cy - 3], P(3, 0)], 3, 0.6, 1.4);
    const q = [P(0, 0), P(L * 0.2, -wid * 0.55), P(L * 0.45, -wid)];
    for (let k = 1; k <= 4; k++) {
      const s = L * 0.45 + L * 0.55 * k / 4.6, w = wid * (1 - k / 4.8);
      q.push(P(s - 2, -w - 1.8), P(s, -w + 0.8));
    }
    q.push(P(L + 1, 0));
    for (let k = 4; k >= 1; k--) {
      const s = L * 0.45 + L * 0.55 * k / 4.6, w = wid * (1 - k / 4.8);
      q.push(P(s, w - 0.8), P(s - 2, w + 1.8));
    }
    q.push(P(L * 0.45, wid), P(L * 0.2, wid * 0.55));
    const lit = clamp(0.5 - ux * 0.3 - uy * 0.4);
    poly(q, (x, y) => {
      const side = (x - cx) * -uy + (y - cy + 3) / 0.74 * ux;
      return clamp(0.2 + lit * 0.5 + (side < 0 ? 0.22 : 0));
    }, 2.4);
    path([P(2, 0), P(L - 3, 0)], 1.8, 1);
    for (const s of [0.26, 0.45, 0.64]) {
      for (const e of [-1, 1]) path([P(L * s, 0), P(L * s + 6, e * wid * (0.75 - (s - 0.26) * 0.9))], 1.1, 1);
    }
  });
  const outer = [];
  for (let i = 0; i < 9; i++) outer.push(i * TAU / 9 + 0.2);
  outer.sort((a, b) => Math.sin(a) - Math.sin(b));
  const back = outer.map(a => leaf(a, 20, 40, 15));
  const inner = [];
  for (let i = 0; i < 6; i++) inner.push(i * TAU / 6 - 0.15);
  inner.sort((a, b) => Math.sin(a) - Math.sin(b));
  const front = inner.map(a => leaf(a, 6, 27, 11));
  const flower = grab(() => {
    for (const [a, rx] of [[-PI / 2 - 0.55, 8], [-PI / 2 + 0.55, 8], [PI - 0.15, 9], [0.15, 9]]) {
      ell(cx + Math.cos(a) * 8, cy - 9 + Math.sin(a) * 7, rx, 5.2, [0.75, 1.2], 2, a);
      path([[cx + Math.cos(a) * 4, cy - 9 + Math.sin(a) * 3.5], [cx + Math.cos(a) * 11, cy - 9 + Math.sin(a) * 9.6]], 1, 0.6);
    }
    ell(cx, cy - 8, 5, 4, [0.25, 0.85], 2);
    for (const [x, y] of [[-2, -9], [2, -9], [0, -7]]) pset(cx + x, cy + y, 1);
  });
  return anim(48, t => {
    // 波紋
    for (const off of [0, 24]) {
      const q = (t + off) % 48, rx = 48 + q * 0.38, ry = rx * 0.74;
      if (q < 42) for (const a0 of [0.35, 1.9, 3.45, 5.0]) {
        path(arcp(cx, cy, rx, ry, a0, a0 + (q < 24 ? 0.85 : 0.55)), q < 24 ? 2.2 : 1.2, 0);
      }
    }
    back.forEach((l, i) => stamp(l, 0, Math.round(wave(t, 24, i * 1.4) * 1.6)));
    front.forEach((l, i) => stamp(l, 0, Math.round(wave(t, 24, i * 1.9 + 2) * 1.4)));
    stamp(flower, 0, Math.round(wave(t, 24, 0.6) * 2));
    for (const [at, x, y] of [[4, 30, 100], [28, 122, 58]]) {
      const q = (t - at + 48) % 48;
      if (q < 10) spark(x, y, Math.round(Math.sin(q / 9 * PI) * 5));
    }
  });
})();
return floating_water_chestnut_mono;
},
function(){
const mon_matchstick_knight_mono = (() => {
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

  // マッチの小さな騎士 48コマ
  ell(72, 143, 40, 4.5, (x, y) => ((x + y) % 2 ? 0 : 0.5), 0);
  // 脚と靴
  cap(64, 110, 58, 135, 4.5, 4, [0.45, 1.1], 2.5);
  cap(84, 110, 90, 135, 4.5, 4, [0.4, 1], 2.5);
  for (const [x, s] of [[54, -1], [94, 1]]) {
    ell(x, 138, 10, 5.5, [0.05, 0.6], 2.5);
    path([[x + s * 6, 136], [x, 134]], 1.6, 1);
  }
  const body = grab(() => {
    // 白木の胴と革帯
    poly([[61, 72], [87, 72], [86, 114], [62, 114]], (x, y) => {
      const grain = Math.sin(x * 0.95 + Math.sin(y * 0.12) * 1.8);
      return grain > 0.88 ? 0.25 : x < 68 ? 1 : x < 79 ? 0.86 : 0.55;
    }, 2.5);
    rect(61, 97, 27, 8, [0.05, 0.45], 2);
    rect(70, 97, 9, 8, 1, 1.5);
    rect(73, 100, 3, 2, 0, 0);
    // 顔
    for (const x of [67, 81]) {
      ell(x, 84, 3.8, 5, 0, 0);
      rect(x - 2, 81, 2, 3, 1, 0); pset(x + 1, 86, 1);
    }
    for (const x of [61, 87]) for (let k = 0; k < 3; k++) pset(x + (x < 70 ? k * 2 : -k * 2), 90, 0);
    path([[71, 90], [73, 92], [76, 92], [78, 90]], 1.5, 0);
    // 燐の兜
    area(44, 24, 112, 74, (x, y) => {
      const u = (x - 74) / 29, v = (y - 52) / 27;
      if (u * u + v * v > 1 || y > 69) return 0;
      const z = Math.sqrt(1 - u * u - v * v);
      let lit = 0.05 + 0.65 * clamp(-0.55 * u - 0.6 * v + 0.55 * z);
      if (hash(x >> 1, y >> 1) > 0.9) lit += 0.3;
      return ink(clamp(lit), x, y);
    }, 3);
    path(arcp(74, 52, 23, 21, 3.45, 4.35), 4, 1);
    ell(56, 52, 2, 2.5, 1, 0);
    path([[74, 27], [74, 65]], 1.6, 0.75);
    rect(43, 66, 63, 8, [0.45, 1], 2.5);
    for (const x of [50, 62, 74, 86, 98]) { ell(x, 69.5, 2, 2, 0, 0); pset(x - 1, 69, 1); }
  });
  return anim(48, t => {
    const b = wave(t, 24) > 0.3 ? 2 : wave(t, 24) < -0.6 ? 0 : 1;
    // 縫い針の槍と赤い糸
    cap(119, 134 + b, 127, 32 + b, 2.8, 2.2, [0.4, 1.3], 2);
    poly([[124.5, 34 + b], [128.5, 14 + b], [130, 35 + b]], [0.5, 1.2], 2);
    path([[120.3, 119 + b], [120.8, 110 + b]], 1.8, 0);
    const sw = wave(t, 24, 1) * 3;
    path(bez([121, 115 + b], [134 + sw, 116], [130 - sw, 130], [138 + sw, 134], 14), 2, 0.3, 1);
    stamp(body, 0, b);
    // まばたき
    if (t === 30 || t === 31) for (const x of [67, 81]) {
      rect(x - 4, 78 + b, 9, 12, x < 68 ? 1 : 0.86, 0);
      path([[x - 3, 85 + b], [x, 86 + b], [x + 3, 85 + b]], 1.8, 0);
    }
    // 画びょうの盾
    ell(38, 101 + b, 22, 24, [0.4, 1.15], 3);
    path(arcp(38, 101 + b, 17, 19, 0, TAU), 1.8, 0);
    path(arcp(38, 101 + b, 14, 16, 0.2, 1.9), 3, 0.45);
    path(arcp(38, 101 + b, 19.5, 21.5, 3.4, 4.5), 1.8, 1);
    ell(38, 101 + b, 7.5, 8, [0.1, 0.95], 2);
    ell(36, 98 + b, 2, 2, 1, 0);
    // 腕と手
    ell(57, 108 + b, 5.5, 5.5, [0.55, 1.1], 2);
    cap(87, 90 + b, 112, 95 + b, 4, 3.6, [0.5, 1.1], 2.2);
    ell(120.5, 95 + b, 6.5, 6.5, [0.45, 1.15], 2.2);
    for (const y of [92, 96]) path([[118, y + b], [125, y + b]], 1, 0);
    // 兜の先の炎
    const s = wave(t, 16) * 3.5, h = wave(t, 12) * 2.5;
    poly([[74 + s, 7 - h], [78 + s * 0.6, 13], [83, 18 + b], [82, 24 + b], [77, 28 + b], [71, 28 + b], [66, 24 + b], [65, 18 + b], [69 + s * 0.4, 14]], [0.3, 0.9], 2.5);
    poly([[74 + s * 0.6, 13 - h], [79, 20 + b], [77, 26 + b], [71, 26 + b], [69, 21 + b]], 1, 1);
    ell(74, 23 + b, 2.5, 3, 0.6, 0);
    for (let i = 0; i < 3; i++) {
      const q = (t + i * 16) % 24;
      if (q < 12) ell(74 + (i - 1) * 13 + Math.sin(q * 0.5) * 3, 18 - q * 0.8, 1.2, 1.2, 1, 1.2);
    }
    for (const [at, x, y] of [[10, 24, 86], [34, 139, 22]]) {
      const q = (t - at + 48) % 48;
      if (q < 9) spark(x, y + b, Math.round(Math.sin(q / 8 * PI) * 5));
    }
  });
})();
return mon_matchstick_knight_mono;
},
function(){
const narwhal_spiral_tusk_mono = (() => {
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

  // イッカクの螺旋牙 48コマ
  const x0 = 36, y0 = 120, x1 = 139, y1 = 14;
  const Ln = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / Ln, uy = (y1 - y0) / Ln;
  const list = [];
  for (let y = 2; y < 154; y++) for (let x = 2; x < 154; x++) {
    const s = (x - x0) * ux + (y - y0) * uy, v = -(x - x0) * uy + (y - y0) * ux;
    if (s < 0 || s > Ln) continue;
    const w = 13.5 * Math.pow(1 - s / Ln, 0.85) + 1.4;
    if (Math.abs(v) <= w) list.push([x, y, s, v / w]);
  }
  // 流氷
  const ice = grab(() => {
    poly([[10, 128], [20, 108], [31, 120], [40, 116], [55, 131], [64, 128], [72, 136], [16, 141]], (x, y) => (x + y * 2 < 290 ? 1 : x < 42 ? 0.75 : 0.45), 2.5);
    path([[20, 109], [24, 124], [17, 133]], 1.4, 0);
    path([[40, 117], [39, 129], [47, 137]], 1.4, 0);
    poly([[88, 138], [97, 127], [104, 133], [113, 122], [127, 137], [120, 141], [94, 141]], (x, y) => (x < 112 ? 0.95 : 0.55), 2.5);
    path([[113, 123], [110, 134]], 1.4, 0);
  });
  return anim(48, t => {
    const bob = Math.round(wave(t, 48) * 1.5);
    const flow = (t % 24) / 24 * (Ln + 34) - 17;
    for (const [x, y, s, n] of list) {
      const gr = ((s - n * 9) % 13 + 13) % 13;
      let l = 0.82 - n * 0.42 - Math.max(0, n - 0.4) * 0.5;
      if (gr < 2.4) l = n < -0.55 ? 0.35 : 0;
      else if (gr < 5) l += 0.28;
      else if (gr > 10) l -= 0.22;
      const band = s - flow + n * 5;
      if (Math.abs(band) < 6) l = gr < 2.4 ? 0.3 : Math.abs(band) < 3.5 ? 1 : 0.95;
      else if (Math.abs(band) < 8 && gr >= 2.4) l = 0.25;
      add(x, y + bob, ink(clamp(l), x, y + bob));
    }
    commit(2.8, 0);
    // 根元の骨
    ell(36, 120 + bob, 16, 15, [0.1, 0.9], 2.8);
    path(arcp(36, 120 + bob, 11, 10, 2.9, 5.7), 2, 1);
    path(arcp(36, 120 + bob, 6, 6, 0.1, 3.4), 2, 0);
    for (const [x, y] of [[29, 128], [38, 131], [45, 125], [27, 119]]) { pset(x, y + bob, 0); pset(x + 1, y + bob, 0); }
    stamp(ice, 0, 0);
    // 波
    for (let j = 0; j < 2; j++) {
      const p = [];
      for (let x = 12 + j * 14; x <= 144 - j * 14; x += 3) p.push([x, 141 + j * 6 + Math.sin(x * 0.2 - t / 24 * TAU + j * 2) * 2]);
      path(p, j ? 1.6 : 2.6, j ? 0.55 : 1, 1.6);
    }
    for (const [at, x, y, r] of [[2, 137, 32, 6], [16, 64, 66, 5], [28, 120, 66, 6], [40, 90, 32, 5], [22, 30, 42, 4], [46, 44, 76, 3]]) {
      const q = (t - at + 48) % 48;
      if (q < 12) spark(x, y, Math.round(Math.sin(q / 11 * PI) * r));
    }
    // 舞う氷の粒
    for (const [x, y, p] of [[20, 24, 0], [110, 106, 16], [136, 80, 32], [56, 30, 8]]) {
      const q = (t + p) % 48;
      ell(x + Math.sin(q / 48 * TAU) * 3, y + q * 0.25, 1.6, 1.6, 1, 1.3);
    }
  });
})();
return narwhal_spiral_tusk_mono;
},
function(){
const char_origami_lamp_maker_mono = (() => {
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

  // 和紙の星灯を掲げる職人 48コマ
  ell(78, 146, 36, 3.5, (x, y) => ((x + y) % 2 ? 0 : 0.5), 0);
  // 脚・足袋・草履
  const cloth = (x, y) => ((x * 2 + y) % 9 === 0 ? 0.7 : x < 62 ? 0.3 : x > 94 ? 0.06 : 0.16);
  poly([[58, 112], [76, 112], [74, 138], [61, 138]], cloth, 2.5);
  poly([[80, 112], [98, 112], [95, 138], [82, 138]], cloth, 2.5);
  for (const x of [66, 90]) {
    ell(x, 144, 11, 3, [0.3, 0.9], 2);
    ell(x, 139, 9, 4.5, [0.65, 1.15], 2);
    path([[x, 137], [x, 143]], 1.6, 0);
  }
  const top = grab(() => {
    // 作務衣の胴と衿
    poly([[62, 68], [94, 68], [106, 80], [103, 118], [53, 118], [50, 80]], cloth, 2.8);
    path([[64, 69], [88, 100]], 5, 1, 1.5);
    path([[92, 69], [80, 82]], 5, 1, 1.5);
    path([[66, 71], [87, 99]], 1, 0.4);
    rect(54, 108, 49, 7, [0.45, 0.85], 2);
    path([[66, 111], [63, 122]], 3, 0.7, 1.5); path([[68, 111], [72, 121]], 3, 0.7, 1.5);
    // 髪(後ろ)と団子
    ell(78, 38, 27, 26, [0, 0.45], 3);
    ell(98, 16, 9, 8.5, [0, 0.55], 2.5);
    path([[93, 23], [103, 9]], 2.4, 1, 1.4);
    ell(104, 8, 3, 3, 0.7, 1.5);
    // 顔
    ell(78, 44, 21, 20, (x, y, l) => (y < 33 ? null : l > 0.4 ? 1 : 0.78), 2);
    // 前髪
    poly([[55, 40], [56, 25], [66, 17], [80, 14], [93, 20], [101, 31], [100, 42], [94, 34], [88, 30], [82, 38], [76, 31], [68, 35], [62, 33], [58, 44]], [0, 0.4], 2);
    path([[60, 27], [68, 20], [78, 18]], 1.6, 1);
    path([[63, 30], [69, 24]], 1.2, 0.7);
    path([[84, 19], [93, 25], [97, 33]], 1.2, 0.8);
    // にっこり目・頬・口
    for (const x of [69, 88]) {
      path([[x - 4, 48], [x - 2, 45], [x + 1, 44], [x + 4, 47]], 2.2, 0);
      for (let k = 0; k < 4; k++) pset(x - 4 + k * 3, 53, 0);
      for (let k = 0; k < 3; k++) pset(x - 3 + k * 3, 55, 0);
    }
    path([[73, 55], [76, 58], [81, 58], [84, 55]], 1.8, 0);
    // 耳
    for (const x of [56, 100]) { ell(x, 47, 3, 4.5, [0.6, 1], 1.8); }
  });
  return anim(48, t => {
    const b = wave(t, 48) > 0.4 ? 1 : 0;
    const glow = 0.5 + 0.5 * wave(t, 24, -PI / 2);
    stamp(top, 0, b);
    // 袖と腕
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v;
      cap(X(23), 78 + b, X(38), 99 + b, 8.5, 8, [0.08, 0.5], 2.5);
      cap(X(38), 100 + b, X(24), 108 + b, 7.5, 6, [0.08, 0.5], 2.5);
      path([[X(21), 108 + b], [X(29), 101 + b]], 2, 1);
    }
    // 星形の灯り
    const cx = 78, cy = 92 + b, pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -PI / 2 + i * PI / 5, r = i % 2 ? 14 : 29;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    poly(pts, 1, 3);
    for (let i = 0; i < 10; i++) {
      const p = pts[i], q = pts[(i + 1) % 10];
      // 折り面ごとの明暗が灯りで変わる
      if (i % 2) poly([[cx, cy], p, q], (x, y) => {
        const d = Math.hypot(x - cx, y - cy) / 29;
        return clamp(1.15 - d * (0.95 - glow * 0.8));
      }, 0);
      path([[cx, cy], p], 1.2, i % 2 ? 0.3 : 0);
    }
    path(pts.concat([pts[0]]), 1.4, 0);
    ell(cx, cy, 4 + glow * 4, 4 + glow * 4, 1, 0);
    // 光の放射
    for (let i = 0; i < 5; i++) {
      const a = -PI / 2 + PI / 5 + i * TAU / 5;
      if (i === 2) continue;
      const r0 = 24, r1 = 28 + glow * 6;
      path([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]], 2, 1, 1.4);
    }
    // 手
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v;
      ell(X(21), 109 + b, 7.5, 6, [0.7, 1.15], 2);
      for (let k = 0; k < 3; k++) path([[X(17 - k * 3), 110 + b + k], [X(14 - k * 3), 106 + b + k]], 3.2, 1, 1.2);
    }
    // 灯りの粒
    for (const [x, y, p] of [[24, 84, 0], [132, 78, 12], [32, 122, 24], [128, 118, 36], [30, 54, 30], [126, 50, 6]]) {
      const q = (t + p) % 24;
      if (q < 14) spark(x, y - (q >> 1), Math.round(Math.sin(q / 13 * PI) * 4));
    }
  });
})();
return char_origami_lamp_maker_mono;
},
function(){
const leather_edge_beveler_mono = (() => {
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

  // 革のヘリ落とし 48コマ
  // 革の帯(上面とコバ)
  poly([[10, 108], [142, 108], [147, 115], [147, 118], [10, 118]], (x, y) => (hash(x, y) > 0.93 ? 0.3 : y < 111 ? 1 : 0.7), 2.5);
  poly([[10, 120], [147, 120], [144, 137], [13, 137]], (x, y) => {
    if (hash(x >> 1, y >> 1) > 0.88) return 0.05;
    return 0.5 - (y - 120) * 0.022;
  }, 2.5);
  for (let x = 18; x < 138; x += 12) {
    path([[x, 130], [x + 7, 127]], 2.4, 1, 1.5);
    pset(x - 2, 131, 0); pset(x - 3, 131, 0);
  }
  // 端の切り屑
  for (const [x, a] of [[28, 3.1], [120, 2.4]]) path(arcp(x, 145, 6, 4, a, a + 3.6), 3, 0.7, 1.6);
  // 道具本体(刃先が 80,108)
  const P = d => [80 + d * 0.64, 108 - d * 0.77];
  const tool = grab(() => {
    const p = P, q = d => p(d);
    cap(q(8)[0], q(8)[1], q(52)[0], q(52)[1], 3.2, 4, (x, y, l) => (l > 0.75 ? 1 : l > 0.55 ? 0.5 : l > 0.35 ? 0.9 : 0.2), 2.5);
    // V字溝の刃先
    poly([[75, 110], [80, 93], [87, 95], [85, 101], [95, 98], [88, 108], [82, 110]], [0.4, 1.15], 2.5);
    path([[87, 95], [84, 103], [95, 98]], 1.6, 0);
    path([[78, 107], [82, 96]], 1.6, 1);
    // 口金
    cap(q(50)[0], q(50)[1], q(63)[0], q(63)[1], 7.5, 7.5, [0.2, 1.1], 2.5);
    for (const d of [53, 60]) path([[q(d)[0] - 6, q(d)[1] - 5], [q(d)[0] + 6, q(d)[1] + 5]], 1.4, 0);
    // 丸い木柄
    cap(q(66)[0], q(66)[1], q(80)[0], q(80)[1], 7, 9, [0.1, 0.9], 2.5);
    cap(q(80)[0], q(80)[1], q(102)[0], q(102)[1], 9, 16, (x, y, l) => {
      const gr = Math.sin((x * 0.77 + y * 0.64) * 0.75 + Math.sin((x * 0.64 - y * 0.77) * 0.09) * 2);
      return gr > 0.86 ? l * 0.3 : clamp(0.05 + l * 0.85);
    }, 2.5);
    const e = q(103);
    path(arcp(e[0] - 2, e[1] + 2, 10, 10, 3.5, 4.7), 3.2, 1);
    ell(e[0] - 9, e[1], 1.5, 1.5, 1, 0);
  });
  return anim(48, t => {
    const u = ease(t, 4, 32) - ease(t, 36, 47);
    const s = Math.round(u * 34);
    // 削った角の丸み
    if (s > 2) { path([[81 - s, 108], [81, 108]], 2, 0.6); path([[81 - s, 111], [81, 111]], 2.4, 1); }
    stamp(tool, -s, 0);
    // くるりと巻く削り屑
    const grow = ease(t, 6, 28), drop = ease(t, 33, 45);
    if (grow > 0.05 && drop < 0.98) {
      const hx = 77 - s, r = 5 + grow * 9;
      const x = drop > 0 ? 43 - 14 - drop * 8 : hx - 14;
      const y = drop > 0 ? 92 + drop * drop * 40 : 96 - grow * 4;
      const p = [];
      for (let i = 0; i <= 36; i++) {
        const a = 0.75 + i / 36 * grow * PI * 3.2, rr = r * (1 - i / 62);
        p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
      }
      if (drop === 0) p.unshift([hx - 1, 106]);
      path(p, 4.5, 0.55, 2);
      path(p, 1.2, 1);
    }
    for (const [at, x, y] of [[2, 80 - s, 92], [30, 128, 50], [20, 34, 62]]) {
      const q = (t - at + 48) % 48;
      if (q < 9) spark(x, y, Math.round(Math.sin(q / 8 * PI) * 5));
    }
    if (t > 8 && t < 32) for (let k = 0; k < 3; k++) path([[104 - s + k * 7, 100 - k * 2], [112 - s + k * 7, 100 - k * 2]], 1.6, 1, 1);
  });
})();
return leather_edge_beveler_mono;
}
]);
