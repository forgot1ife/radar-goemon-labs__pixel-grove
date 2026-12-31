window.pixelBatch("8061-mono",[
function(){
const ophthalmic_trial_lens_case_mono = (() => {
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

  // 検眼レンズの木箱 48コマ
  const grain = base => (x, y) => {
    const v = Math.sin(y * 0.9 + Math.sin(x * 0.07) * 2.5 + Math.sin(x * 0.19) * 0.7);
    return v > 0.86 ? base - 0.42 : base + (hash(x >> 2, y) > 0.9 ? -0.15 : 0);
  };
  // 開いた蓋
  poly([[26, 14], [130, 14], [137, 68], [19, 68]], grain(0.62), 3);
  poly([[33, 21], [123, 21], [128, 61], [28, 61]], (x, y) => (hash(x, y) > 0.94 ? 0.8 : 0.04 + (y - 21) * 0.004), 2);
  path([[34, 22], [122, 22]], 1.4, 1);
  // 蓋に収めた試験枠
  for (const x of [58, 98]) {
    path(arcp(x, 40, 14, 13, 0, TAU), 3.4, 1, 1);
    path(arcp(x, 40, 9.5, 9, 0, TAU), 1.2, 0.6);
    path([[x - 6, 43], [x + 3, 34]], 1.4, 1);
    rect(x - 2, 24, 5, 4, 0.8, 1);
    rect(x - 2, 54, 5, 3, 0.8, 1);
  }
  path([[72, 37], [75, 33], [81, 33], [84, 37]], 2.6, 1);
  path([[44, 39], [36, 33], [35, 52]], 2, 0.8); path([[112, 39], [120, 33], [121, 52]], 2, 0.8);
  // 本体の天面と前面
  poly([[19, 70], [137, 70], [148, 122], [8, 122]], grain(0.66), 3);
  poly([[26, 75], [130, 75], [138, 116], [18, 116]], (x, y) => (hash(x, y) > 0.93 ? 0.7 : 0.06), 2);
  rect(8, 124, 141, 18, grain(0.34), 3);
  path([[10, 125], [146, 125]], 1.6, 1);
  rect(66, 127, 25, 10, [0.55, 1.2], 2);
  rect(73, 130, 11, 4, 0, 0);
  path([[75, 131], [81, 131]], 1.2, 1);
  for (const x of [15, 136]) { rect(x, 129, 7, 8, [0.5, 1.2], 1.8); pset(x + 3, 133, 0); }
  // 検眼レンズ
  const lens = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 5; i++) {
    const x = Math.round(39 + i * 19.5 + (row ? (i - 2) * 1.6 : 0)), y = row ? 105 : 86;
    const style = row ? (i < 3 ? 1 : 2) : 0;
    lens.push([x, y, row]);
    rect(x - 2, y - 11, 5, 4, style === 2 ? 0.4 : 1, 1.4);
    ell(x, y, 9, 8.2, style === 2 ? 0.45 : 1, 2);
    if (style === 1) for (let k = 0; k < 10; k += 2) path(arcp(x, y, 7.4, 6.8, k * PI / 5, (k + 1) * PI / 5), 2.4, 0);
    ell(x, y, 5.8, 5.4, (a, b) => (a - x + b - y < -1 ? 1 : 0.68 - (a - x + b - y) * 0.045), 1.3);
    path([[x - 3, y], [x, y - 3]], 1.2, 1);
  }
  return anim(48, t => {
    const sweep = (t % 48) * 4 - 16;
    for (const [x, y, row] of lens) {
      const d = x + (row ? 6 : 0) - sweep;
      if (Math.abs(d) < 12) {
        path([[x - 5, y + 3], [x + 2, y - 4]], 2.6, 1);
        path([[x, y + 4], [x + 4, y]], 1.2, 1);
        if (Math.abs(d) < 5) spark(x - 3, y - 4, 6);
        else spark(x - 3, y - 4, 3);
      }
    }
    if (t >= 36 && t < 46) spark(130, 20, Math.round(Math.sin((t - 36) / 9 * PI) * 5));
  });
})();
return ophthalmic_trial_lens_case_mono;
},
function(){
const food_mille_crepe_slice_mono = (() => {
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

  // ミルクレープ 48コマ
  ell(78, 128, 70, 17, [0.55, 1.15], 3);
  path(arcp(78, 127, 59, 12.5, 0, TAU), 1.4, 0.45);
  path(arcp(78, 128, 65, 15, 0.3, 2.8), 1.2, 0);
  const slice = sq => grab(() => {
    const top = 56 + sq, H = 75 - sq;
    // 十二層の断面
    poly([[18, top], [101, top], [101, top + H], [18, top + H]], (x, y) => {
      const f = (y - top) * 12 / H + Math.sin(x * 0.13) * 0.07 + Math.sin(x * 0.41) * 0.04;
      const q = f - Math.floor(f);
      if (q < 0.22) return x > 90 ? 0 : 0.06;
      if (q < 0.4) return 0.5;
      return x > 94 ? 0.75 : hash(x, y) > 0.985 ? 0.4 : 1;
    }, 2.8);
    // 外周の焼けた側面
    poly([[103, top], [138, top - 19], [140, top - 19 + H], [103, top + H]], (x, y) => {
      const d = y - (top - (x - 103) * 0.54), f = d * 12 / H;
      const q = f - Math.floor(f);
      if (q < 0.25) return 0;
      return 0.55 - (x - 103) * 0.006;
    }, 2.8);
    // 焼き目の上面
    poly([[18, top - 2], [99, top - 34], [139, top - 21], [102, top - 2]], (x, y) => {
      const l = 1.04 - (x - 18) * 0.0022 - (top - y) * 0.0005;
      return hash(x >> 1, y >> 1) > 0.9 ? l - 0.4 : l - (((x + y * 2) % 13 === 0) ? 0.3 : 0);
    }, 2.8);
    for (const [x, y, rx, ry] of [[58, -10, 10, 3.5], [96, -22, 8, 3], [112, -17, 9, 4], [85, -9, 9, 3.5], [40, -7, 6, 2.5], [76, -18, 6, 2.5]]) {
      ell(x, top + y, rx, ry, (a, b) => (hash(a, b) > 0.75 ? 0.6 : 0.22), 0);
      path(arcp(x, top + y - 0.5, rx - 2, ry - 1, 3.5, 4.7), 1.2, 1);
    }
    path([[22, top - 2], [101, top - 2]], 1.6, 1);
  });
  const squish = [0, 1, 2, 3, 4, 5].map(slice);
  // こぼれたクリーム
  const drop = grab(() => {
    ell(34, 136, 9, 4, [0.7, 1.2], 2);
    ell(48, 139, 4, 2.5, [0.7, 1.2], 1.8);
    pset(57, 138, 0); pset(58, 138, 0);
  });
  return anim(48, t => {
    const sq = t < 18 ? Math.round(Math.abs(Math.sin(t / 18 * PI * 3)) * (5 - t / 4.5)) : 0;
    stamp(squish[Math.max(0, Math.min(5, sq))], 0, 0);
    stamp(drop, 0, 0);
    const u = ease(t, 20, 40), top = 56 + clamp(sq / 5) * 5;
    if (u > 0 && u < 1) {
      const x = 40 + u * 76, y = top - 8 - u * 17;
      path([[x - 6, y + 6], [x + 6, y - 5]], 4, 1);
      path([[x + 3, y + 7], [x + 9, y + 2]], 2, 1);
      spark(x + 6, y - 6, Math.round(Math.sin(u * PI) * 6));
    }
    for (const [at, x, y] of [[2, 127, 25], [30, 26, 36]]) {
      const q = (t - at + 48) % 48;
      if (q < 11) spark(x, y, Math.round(Math.sin(q / 10 * PI) * 6));
    }
  });
})();
return food_mille_crepe_slice_mono;
},
function(){
const web_kanban_card_drag_mono = (() => {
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

  // カンバンの付箋移動 48コマ
  const round = (x, y, w, h, r, v, line) => poly([[x + r, y], [x + w - r, y], [x + w, y + r], [x + w, y + h - r], [x + w - r, y + h], [x + r, y + h], [x, y + h - r], [x, y + r]], v, line);
  round(8, 18, 139, 120, 6, 1, 3);
  rect(10, 20, 136, 16, (x, y) => ((x + y) % 4 === 0 ? 0.6 : 0), 0);
  for (let i = 0; i < 3; i++) ell(19 + i * 10, 28, 3.2, 3.2, i === 0 ? 1 : i === 1 ? 0.7 : 0.4, 0);
  round(98, 24, 40, 8, 3, 0.85, 0);
  const cols = [14, 58, 102];
  cols.forEach((x, i) => {
    round(x, 42, 39, 90, 3, (a, b) => (a % 3 === 0 && b % 3 === 0 ? 0.35 : 0.92), 1.4);
    rect(x + 4, 46, 18, 5, i === 0 ? 0 : i === 1 ? (a, b) => ((a + b) % 3 ? 0 : 1) : (a, b) => ((a + b) % 2), 0);
    ell(x + 33, 48, 3, 3, 0, 0);
    pset(x + 33, 48, 1);
  });
  const card = (x, y, w, h, tag) => {
    rect(x, y, w, h, 1, 1.8);
    path([[x + 2, y + h + 1], [x + w, y + h + 1], [x + w, y + 3]], 1.6, 0);
    rect(x + 3, y + 3, 10, 4, tag, 1);
    path([[x + 3, y + 11], [x + w - 5, y + 11]], 1.8, 0.2);
    if (h > 18) path([[x + 3, y + 15], [x + w - 11, y + 15]], 1.8, 0.45);
  };
  card(18, 55, 30, 22, 0); card(18, 84, 30, 20, 0.5); card(62, 55, 30, 22, 0.25); card(106, 55, 30, 22, 0.7);
  const dash = (x, y) => {
    for (let i = 0; i < 30; i += 6) { path([[x + i, y], [x + i + 3, y]], 1.6, 0); path([[x + i, y + 22], [x + i + 3, y + 22]], 1.6, 0); }
    for (let j = 0; j < 22; j += 6) { path([[x, y + j], [x, y + j + 3]], 1.6, 0); path([[x + 31, y + j], [x + 31, y + j + 3]], 1.6, 0); }
  };
  // 水色カード(斜線の地)
  const blue = (x, y, w, h, tilt) => {
    if (h < 4) return;
    const q = [[x, y], [x + w, y + tilt], [x + w - tilt * 0.6, y + h + tilt], [x - tilt * 0.6, y + h]];
    poly(q, (a, b) => ((a - b + 400) % 4 === 0 ? 0.25 : 0.9), 3);
    if (h > 16) {
      path([[x + 4, y + 5 + tilt * 0.15], [x + 16, y + 5 + tilt * 0.55]], 4.5, 0, 1.4, 1);
      path([[x + 2, y + 13 + tilt * 0.15], [x + w - 7, y + 13 + tilt * 0.85]], 2.2, 0, 1.4, 1);
      path([[x + 1, y + 18 + tilt * 0.1], [x + w - 14, y + 18 + tilt * 0.65]], 2.2, 0, 1.4, 1);
    }
  };
  return anim(48, t => {
    const move = ease(t, 8, 28), lift = ease(t, 3, 10) - ease(t, 26, 33), shrink = ease(t, 40, 47);
    const bx = 62 + move * 44, by = 84 - lift * 16 - Math.sin(move * PI) * 9;
    if (move > 0.12 && t < 40) dash(61, 84);
    if (t < 30) {
      dash(105, 84);
      if (move > 0.6) rect(108, 87, 27, 17, 0.6, 0);
    }
    if (lift > 0.15) poly([[bx + 2, 108], [bx + 34, 111], [bx + 30, 116], [bx, 113]], (a, b) => ((a + b) % 2 ? 0 : 0.92), 0);
    const tilt = lift * 8;
    if (shrink < 1) blue(Math.round(bx), Math.round(by + shrink * 8), 30, Math.round(21 * (1 - shrink)), tilt);
    if (t >= 40) blue(62, 84 + Math.round((1 - shrink) * 8), 30, Math.round(21 * shrink), 0);
    if (t >= 30 && t < 40) {
      const r = Math.round(Math.sin((t - 30) / 9 * PI) * 7);
      spark(136, 82, r); spark(103, 108, r - 2); spark(139, 112, r - 3);
    }
    // ポインタ
    const back = ease(t, 32, 46);
    const mx = Math.round(t < 32 ? bx + 18 : 124 - back * 44), my = Math.round(t < 32 ? by + 12 + tilt * 0.5 : 96);
    poly([[mx, my], [mx, my + 25], [mx + 6, my + 20], [mx + 11, my + 30], [mx + 17, my + 27], [mx + 12, my + 17], [mx + 20, my + 17]], 1, 3);
    path([[mx + 2, my + 4], [mx + 2, my + 20]], 1.2, 0.7);
  });
})();
return web_kanban_card_drag_mono;
},
function(){
const animal_ringtail_cacomistle_mono = (() => {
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

  // 縞尾のカコミスル 48コマ
  ell(72, 143, 52, 4.5, (x, y) => ((x + y) % 2 ? 0 : 0.5), 0);
  const fur = (lo, hi) => (x, y, l) => clamp(lo + (hi - lo) * l + (hash(x, y >> 2) > 0.84 ? -0.3 : hash(x + 31, y >> 2) > 0.88 ? 0.25 : 0));
  const body = grab(() => {
    ell(63, 111, 29, 28, fur(0.25, 0.85), 3);
    ell(59, 117, 16, 21, fur(0.8, 1.2), 0);
    for (const [x, y] of [[42, 127], [85, 127]]) {
      ell(x, y, 14, 13, fur(0.3, 0.85), 2.5);
      path(arcp(x, y, 9, 9, 3.6, 5.4), 1.4, 0);
    }
    for (const x of [39, 89, 53, 70]) {
      ell(x, x === 53 || x === 70 ? 137 : 139, x === 53 || x === 70 ? 7 : 11, x === 53 || x === 70 ? 6 : 5, [0.6, 1.2], 2.5);
      for (const d of [-3, 2]) path([[x + d, 139], [x + d, 143]], 1.4, 0);
    }
  });
  const head = grab(() => {
    const hx = 60, hy = 66;
    for (const s of [-1, 1]) {
      const X = v => hx + s * v;
      poly([[X(10), hy - 21], [X(19), hy - 40], [X(27), hy - 43], [X(36), hy - 34], [X(35), hy - 10]], fur(0.2, 0.6), 3);
      poly([[X(16), hy - 24], [X(23), hy - 36], [X(28), hy - 36], [X(31), hy - 30], [X(27), hy - 17]], [0.75, 1.15], 1.6);
      path([[X(21), hy - 26], [X(24), hy - 33]], 1.4, 1);
      poly([[X(28), hy + 4], [X(43), hy + 18], [X(33), hy + 17], [X(36), hy + 24], [X(19), hy + 21]], fur(0.3, 0.75), 2.5);
    }
    ell(hx, hy, 35, 28, fur(0.3, 0.9), 3);
    path([[hx, hy - 26], [hx, hy - 12]], 4, 0.08);
    // 目の白い隈取りと黒瞳
    for (const s of [-1, 1]) {
      const ex = hx + s * 15;
      ell(ex, hy + 1, 13.5, 13.5, 1, 1.2);
      ell(ex, hy + 2, 9.5, 10, 0, 0);
      path(arcp(ex, hy + 2, 7, 7.5, 0.6, 2.4), 1.6, 0.45);
      rect(ex - 5, hy - 4, 5, 5, 1, 0);
      pset(ex + 4, hy + 6, 1); pset(ex + 5, hy + 6, 1);
      path([[ex - 8, hy - 15], [ex + 6 * s, hy - 16]], 2, 1);
    }
    ell(hx, hy + 18, 12.5, 9, [0.75, 1.2], 1.8);
    ell(hx, hy + 13, 4.5, 3.2, 0, 1);
    pset(hx - 2, hy + 12, 1); pset(hx - 1, hy + 12, 1);
    path([[hx - 7, hy + 21], [hx - 3, hy + 23], [hx, hy + 19], [hx + 3, hy + 23], [hx + 7, hy + 21]], 1.5, 0);
    for (const s of [-1, 1]) for (const [d, e] of [[-2, -4], [2, 2], [6, 8]]) {
      path([[hx + s * 12, hy + 18 + d], [hx + s * 34, hy + 16 + e]], 1.2, 0, 1, 1);
    }
  });
  return anim(48, t => {
    const sway = wave(t, 48) * 8, tilt = wave(t, 48, 1.2);
    // 縞の尾
    const pts = bez([74, 126], [156, 148], [146 + sway * 0.3, 42], [108 + sway, 21], 38);
    let run = 0;
    for (let i = 0; i <= 38; i++) {
      if (i) run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const u = i / 38, r = (u < 0.75 ? 9 + u * 9 : 15.75 - (u - 0.75) * 30) + (i % 2 === 0 ? 1.1 : 0);
      const dark = Math.floor(run / 14) % 2 === 1 || u > 0.94;
      ell(pts[i][0], pts[i][1], r, r, dark ? (x, y, l) => (l > 0.72 && hash(x, y) > 0.5 ? 0.6 : 0.04) : (x, y, l) => clamp(0.65 + l * 0.6 - (hash(x, y >> 1) > 0.86 ? 0.35 : 0)), 1.5);
    }
    stamp(body, 0, 0);
    const k = tilt * 0.11;
    stamp(head, Math.round(tilt * 3), 0, x => Math.round((x - 60) * k));
    if (t === 34 || t === 35) for (const s of [-1, 1]) {
      const ex = 60 + s * 15 + Math.round(tilt * 3), ey = 68 + Math.round(s * 15 * k);
      ell(ex, ey, 10, 10.5, 1, 0);
      path([[ex - 8, ey], [ex - 4, ey + 3], [ex + 4, ey + 3], [ex + 8, ey]], 2.2, 0);
    }
  });
})();
return animal_ringtail_cacomistle_mono;
},
function(){
const dutch_sjoelen_board_mono = (() => {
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

  // スヨレンの盤 48コマ
  const half = y => 37 + (y - 14) * 0.305;
  poly([[41, 14], [115, 14], [147, 128], [9, 128]], (x, y) => {
    const u = (x - 78) / half(y);
    const gr = Math.sin(u * 26 + Math.sin(y * 0.07 + u * 9) * 1.8);
    return gr > 0.9 ? 0.45 : 0.97 - Math.max(0, u) * 0.22 - (hash(x, y >> 3) > 0.93 ? 0.2 : 0);
  }, 3);
  for (const s of [-1, 1]) {
    const X = v => 78 + s * v;
    poly([[X(37), 14], [X(31), 14], [X(58), 128], [X(69), 128]], s < 0 ? 0.5 : 0.28, 2);
    path([[X(34.5), 16], [X(64), 126]], 1.6, 1);
  }
  rect(9, 130, 139, 14, (x, y) => (y < 133 ? 0.95 : Math.sin(y * 1.7 + Math.sin(x * 0.08) * 2) > 0.7 ? 0 : 0.35), 3);
  for (const x of [17, 139]) { ell(x, 137, 3, 3, [0.5, 1.2], 1.5); }
  // 奥の受け室
  rect(43, 14, 71, 20, 0.12, 2);
  for (let i = 1; i < 4; i++) rect(43 + i * 18 - 1, 14, 3, 20, 0.8, 1);
  const disc = (x, y, r) => {
    const ry = Math.max(3.5, r * 0.58), h = Math.max(2, r * 0.3);
    ell(x, y + h, r, ry, 0.15, 2);
    rect(Math.round(x - r), Math.round(y), Math.round(r * 2) + 1, Math.round(h), 0.2, 0);
    ell(x, y, r, ry, [0.55, 1.15], 1.8);
    path(arcp(x, y, r * 0.62, ry * 0.55, 0, TAU), 1.2, 0);
    pset(x, y, 0); pset(x + 1, y, 0);
  };
  disc(52, 23, 7); disc(106, 23, 7); disc(106, 17, 7);
  const gx = i => 51 + i * 18;
  for (let i = 0; i < 4; i++) { ell(gx(i), 41, 7.5, 7, 0, 0); rect(gx(i) - 7, 41, 15, 14, 0, 0); }
  // 門の横木(手前の円盤が下をくぐる)
  const gate = grab(() => {
    area(38, 26, 118, 55, (x, y) => {
      for (let i = 0; i < 4; i++) {
        const dx = x - gx(i);
        if (Math.abs(dx) <= 7 && (y >= 41 || dx * dx + (y - 41) * (y - 41) <= 52)) return 0;
      }
      return ink(y < 30 ? 1 : y < 33 ? 0.75 : Math.sin(y * 1.6 + Math.sin(x * 0.09) * 2) > 0.8 ? 0.1 : 0.48, x, y);
    }, 2.5);
    for (let i = 0; i < 4; i++) path(arcp(gx(i), 41, 9.5, 9, PI, TAU), 1.4, 1);
    for (const x of [41, 115]) { ell(x, 36, 2.2, 2.2, 1, 1.2); }
    // 点数の目印
    [2, 3, 4, 1].forEach((n, i) => {
      for (let k = 0; k < n; k++) rect(gx(i) - n * 2 + 1 + k * 4, 29, 2, 2, 0, 0);
    });
  });
  const wait = grab(() => { disc(30, 116, 14); disc(125, 118, 13); disc(117, 98, 11); });
  return anim(48, t => {
    const u = ease(t, 8, 28) * 0.4 + clamp((t - 8) / 20) * 0.6;
    const x = 74 + u * 13, y = 108 - u * 62, r = 14 - u * 8;
    if (t < 26) disc(x, y, r);
    stamp(gate, 0, 0);
    if (t >= 26 && t < 40) {
      const q = ease(t, 26, 30);
      disc(87, 49 - q * 3, 6);
    }
    if (t >= 40) disc(74, 108 - Math.round((1 - ease(t, 39, 47)) * 10), 14);
    stamp(wait, 0, 0);
    if (t >= 9 && t < 26) {
      for (const [dx, l] of [[-r - 2, 12], [0, 20], [r + 2, 12]]) path([[x + dx - 2, y + r + 3], [x + dx - 5, y + r + 3 + l]], 2, 0, 1.2, 1);
    }
    if (t >= 28 && t < 39) {
      const s = Math.round(Math.sin((t - 28) / 10 * PI) * 7);
      spark(87, 25, s); spark(100, 58, s - 3); spark(72, 57, s - 2);
    }
  });
})();
return dutch_sjoelen_board_mono;
},
function(){
const electric_sausage_roller_mono = (() => {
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

  // ソーセージ焼き機 24コマ
  // 奥の枠と受け皿
  rect(24, 34, 108, 84, (x, y) => (y % 4 === 0 && x % 2 ? 0.5 : 0.08), 3);
  rect(24, 26, 108, 13, [0.15, 0.75], 3);
  path([[28, 29], [126, 29]], 1.6, 1);
  // 左右の支柱
  for (const s of [-1, 1]) {
    const X = v => 78 + s * v;
    poly([[X(54), 30], [X(66), 26], [X(70), 124], [X(52), 124]], s < 0 ? (x, y) => (x < 14 ? 0.5 : x < 19 ? 0.95 : 0.3) : (x, y) => (x > 143 ? 0.08 : x > 137 ? 0.55 : 0.22), 3);
    for (const y of [46, 67, 88, 109]) ell(X(60), y, 4.5, 4.5, [0.4, 1.2], 2);
  }
  // 前面の操作盤
  rect(9, 123, 139, 20, (x, y) => (y < 126 ? 0.95 : 0.4 - (x - 9) * 0.0018), 3);
  for (const x of [32, 56]) {
    ell(x, 133, 7, 6.5, [0.45, 1.2], 2);
    path([[x, 133], [x + (x < 40 ? 3 : -3), 129]], 2, 0);
  }
  rect(80, 129, 54, 9, 0, 1.5);
  for (const x of [15, 129]) rect(x, 144, 13, 5, 0.25, 2);
  return anim(24, t => {
    const roller = y => {
      rect(25, y, 106, 11, (x, b) => {
        const r = b - y, band = (x + 4) % 21;
        if (band < 3) return (r + Math.floor(t / 2)) % 6 < 3 ? 0 : 0.6;
        if ((r + Math.floor(t / 2)) % 6 === 0 && band < 8) return 0.35;
        return [0.85, 1, 1, 1, 1, 1, 0.9, 0.8, 0.65, 0.55, 0.8][r];
      }, 2);
    };
    const sausage = (y, ph) => {
      for (const [x, d] of [[34, -1], [122, 1]]) path([[x, y], [x + d * 5, y - 3], [x + d * 4, y + 3], [x, y]], 2.6, 0, 1, 1);
      cap(43, y, 113, y, 9, 9, (x, b, l) => (l > 0.88 ? 0.85 : clamp(l * 0.46 - 0.04 + (hash(x, b) > 0.95 ? 0.3 : 0))), 3.2);
      // 回って見える焼き目
      for (let k = 0; k < 6; k++) {
        const v = ((t + ph + k * 4) % 24) / 24 * TAU;
        if (Math.cos(v) < -0.25) continue;
        const dy = Math.sin(v) * 5.5, x = 46 + k * 12;
        path([[x, y + dy - 2], [x + 7, y + dy + 2]], 2.2, 0);
        path([[x + 1, y + dy - 4], [x + 6, y + dy - 1]], 1, 0.85);
      }
      path([[45, y - 4], [68, y - 4]], 2.4, 1);
      path([[73, y - 4], [81, y - 4]], 2.2, 1);
      
    };
    roller(42);
    sausage(58, 0);
    roller(67);
    sausage(83, 8);
    roller(92);
    sausage(108, 16);
    roller(115);
    for (let i = 0; i < 5; i++) {
      const x = 85 + i * 10;
      if (((t >> 2) % 6) >= i) rect(x, 132, 6, 4, 1, 0);
      else { pset(x + 2, 133, 1); pset(x + 3, 134, 1); }
    }
    // 湯気
    for (let i = 0; i < 3; i++) {
      const q = (t + i * 8) % 24, x = 48 + i * 31;
      if (q < 20) {
        const p = [];
        for (let j = 0; j <= 7; j++) p.push([x + Math.sin((q + j * 1.6) * TAU / 12) * 3.5, 25 - q * 0.6 - j * 1.8 + 3]);
        path(p, q < 12 ? 3.2 : 2, 1, 1.5);
      }
    }
    for (const [at, x, y] of [[3, 16, 40], [15, 139, 70]]) {
      const q = (t - at + 24) % 24;
      if (q < 9) spark(x, y, Math.round(Math.sin(q / 8 * PI) * 5));
    }
  });
})();
return electric_sausage_roller_mono;
},
function(){
const brass_wing_page_anchor_mono = (() => {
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

  // 翼型の真鍮ページ留め 48コマ
  // 表紙
  poly([[15, 90], [70, 101], [78, 108], [86, 101], [141, 90], [145, 132], [86, 144], [78, 140], [70, 144], [11, 132]], (x, y) => (hash(x, y) > 0.88 ? 0.55 : 0.14), 3);
  path([[15, 130], [70, 141]], 1.4, 0.8); path([[86, 141], [141, 130]], 1.4, 0.8);
  // 見開きの頁
  for (const s of [-1, 1]) {
    const X = v => 78 + s * v;
    const shade = (x, y) => { const d = Math.abs(x - 78); return d < 5 ? 0.3 : d < 10 ? 0.6 : d < 16 ? 0.85 : 1; };
    poly([[X(0), 106], [X(16), 90], [X(38), 85], [X(62), 87], [X(68), 125], [X(40), 125], [X(17), 130], [X(0), 139]], shade, 2.8);
    for (let k = 0; k < 4; k++) {
      path([[X(19), 103 + k * 6], [X(36), 98 + k * 6]], 1.4, 0.2);
      path([[X(36), 98 + k * 6], [X(58 - (k === 3 ? 12 : 0)), 98 + k * 6]], 1.4, 0.2);
    }
    path([[X(2), 135], [X(17), 126], [X(39), 121], [X(66), 121]], 1.2, 0.3);
  }
  // U字の脚
  for (const [x, v] of [[68, 0.8], [88, 0.5]]) cap(x, 70, x, 122, 3.6, 3.6, [v - 0.5, v + 0.45], 2.5);
  cap(68, 122, 88, 122, 3.6, 3.6, [0.2, 0.9], 2.5);
  // 翼
  const metal = g.slice();
  g.fill(0);
  for (const s of [-1, 1]) {
    const X = v => 78 + s * v;
    const feathers = [[[14, 62], [48, 79], 7], [[22, 55], [60, 63], 7.5], [[30, 49], [64, 47], 8], [[34, 43], [65, 29], 8]];
    for (const [a, b, r] of feathers) {
      cap(X(a[0]), a[1], X(b[0]), b[1], r + 0.8, 3, (x, y, l) => clamp(0.3 + l * 0.6), 2.8);
      path([[X(a[0] + 4), a[1]], [X(b[0] - 5), b[1] + 1]], 1.4, 0);
    }
    poly([[X(2), 64], [X(14), 43], [X(30), 33], [X(52), 27], [X(66), 21], [X(58), 36], [X(40), 50], [X(20), 68], [X(6), 76]], (x, y, l) => clamp(0.45 + l * 0.55), 2.8);
    for (let k = 0; k < 4; k++) path(arcp(X(22 + k * 11), 49 - k * 6, 6, 6, 0.3, 2.7), 1.6, 0);
    path([[X(6), 62], [X(16), 45], [X(32), 36], [X(59), 25]], 2, 1);
    path([[X(8), 68], [X(20), 52], [X(36), 42]], 1.2, 0);
  }
  const wing = [];
  for (let i = 0; i < N; i++) {
    if (!g[i]) continue;
    wing.push(i % S, (i / S) | 0, g[i]);
    metal[i] = g[i];
  }
  g.set(metal);
  // 中央の留め玉
  ell(78, 66, 13, 15, [0.15, 1.05], 3);
  path(arcp(78, 66, 9.5, 11.5, 0, TAU), 1.4, 0);
  ell(78, 66, 6, 8, [0.05, 0.6], 1.6);
  const gem = grab(() => {
    ell(78, 66, 6, 8, (x, y) => (x + y < 141 ? 0.75 : 0.1), 1.6);
    rect(74, 61, 3, 3, 1, 0); pset(81, 71, 1);
  });
  return anim(48, t => {
    const band = (t % 48) * 4.2 - 20;
    for (let i = 0; i < wing.length; i += 3) {
      const x = wing[i], y = wing[i + 1];
      if (g[y * S + x] !== wing[i + 2]) continue;
      const d = x + (y - 50) * 0.55 - band;
      if (Math.abs(d) < 5) dot(x, y, 2);
      else if (Math.abs(d) < 8) dot(x, y, 1);
    }
    stamp(gem, 0, 0);
    for (const [at, x, y] of [[4, 27, 33], [20, 78, 46], [34, 138, 23]]) {
      const q = (t - at + 48) % 48;
      if (q < 11) spark(x, y, Math.round(Math.sin(q / 10 * PI) * 7));
    }
  });
})();
return brass_wing_page_anchor_mono;
},
function(){
const wicker_tilt_laundry_cabinet_mono = (() => {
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

  // 籐扉の傾く洗濯収納棚 48コマ
  const paint = v => (x, y) => (hash(x >> 3, y) > 0.94 ? v - 0.3 : v);
  for (const x of [32, 115]) poly([[x, 130], [x + 10, 130], [x + 8, 147], [x + 2, 147]], x < 80 ? [0.6, 1.1] : [0.35, 0.8], 2.5);
  rect(29, 32, 99, 101, (x, y) => (x < 35 ? 1 : x > 121 ? 0.45 : y > 127 ? 0.55 : 0.9), 3);
  poly([[31, 23], [125, 23], [134, 31], [22, 31]], 1, 2.5);
  rect(22, 32, 113, 8, (x, y) => (y > 36 ? 0.55 : 0.92), 2.5);
  // 天板の畳んだ布
  rect(40, 17, 33, 10, (x, y) => (y % 4 === 0 ? 0.1 : 0.6), 2.5);
  rect(44, 11, 27, 7, [0.75, 1.15], 2.5);
  rect(86, 16, 26, 11, (x, y) => ((x + y) % 6 < 2 ? 0.2 : 1), 2.5);
  // 開口部
  rect(39, 47, 79, 76, (x, y) => (y < 56 ? 0 : (x * 3 + y) % 11 === 0 ? 0.6 : 0.1), 2.5);
  // 白い布袋
  poly([[48, 63], [109, 63], [113, 87], [111, 121], [46, 121], [44, 87]], (x, y) => (x < 58 ? 1 : x > 101 ? 0.55 : 0.92), 2.5);
  ell(64, 63, 13, 8, [0.7, 1.15], 2); ell(91, 61, 15, 10, [0.7, 1.15], 2);
  path([[47, 72], [110, 72]], 3, 0.4, 0);
  path([[47, 70], [110, 70]], 1.2, 0); path([[47, 74], [110, 74]], 1.2, 0);
  for (const [a, b, c] of [[63, 66, 63], [93, 89, 94], [78, 80, 77]]) path([[a, 80], [b, 96], [c, 116]], 1.4, 0.45);
  return anim(48, t => {
    const o = ease(t, 8, 20) - ease(t, 30, 42);
    const top = Math.round(47 + o * 38), ext = o * 10;
    // 手前に傾く籐扉
    poly([[38 - ext, top], [118 + ext, top], [118, 122], [38, 122]], (x, y) => {
      const e = ext * (1 - (y - top) / (122 - top));
      if (x < 45 - e || x > 111 + e || y < top + 6 || y > 115) return x < 60 && y >= top + 6 ? 1 : 0.9;
      if (x < 46.5 - e || x > 109.5 + e || y < top + 7.5 || y > 113.5) return 0;
      const u = (x - 78) / (40 + e) * 40 + 120, v = (y - top) / (122 - top) * 75;
      const cx = Math.floor(u / 8), cy = Math.floor(v / 6);
      const fx = u - cx * 8, fy = v - cy * 6;
      if (fy < 1.2) return 0;
      if ((cx + cy) % 2) return fx < 1.5 ? 0.05 : fy < 2.6 ? 1 : fy < 4.6 ? 0.72 : 0.35;
      return fx < 1.5 ? 0.05 : fx < 3 ? 0.5 : fx < 5.5 ? 0.35 : 0.12;
    }, 3);
    path([[39 - ext, top + 1], [117 + ext, top + 1]], 1.4, 1);
    // 扉の上辺の厚み
    if (o > 0.08) rect(Math.round(38 - ext), top - 5, Math.round(80 + ext * 2) + 1, Math.round(3 + o * 3), 0.7, 2);
    rect(66, top + 2, 25, 6, [0.1, 0.75], 2);
    path([[69, top + 3], [87, top + 3]], 1.2, 1);
    if (o > 0.95) {
      spark(137, 76, 6); spark(20, 73, 4);
    }
    for (const [at, x, y] of [[2, 34, 45], [44, 119, 24]]) {
      const q = (t - at + 48) % 48;
      if (q < 9) spark(x, y, Math.round(Math.sin(q / 8 * PI) * 5));
    }
  });
})();
return wicker_tilt_laundry_cabinet_mono;
},
function(){
const portable_satellite_phone_mono = (() => {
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

  // 衛星携帯電話 24コマ
  // 太いアンテナ
  cap(86, 20, 86, 58, 7, 7, (x, y, l) => (l > 0.8 ? 0.8 : l > 0.62 ? 0.3 : 0.04), 2.8);
  path([[82, 22], [82, 56]], 1.4, 1);
  for (let y = 36; y < 56; y += 5) path([[84, y], [92, y]], 1.6, 0.6);
  rect(74, 57, 25, 12, [0.1, 0.7], 2.8);
  // 耐衝撃ボディ(黄の外装)
  poly([[49, 68], [106, 68], [115, 77], [112, 138], [103, 146], [53, 146], [44, 138], [41, 77]], (x, y) => (x < 49 ? 1 : x > 107 ? 0.45 : y < 73 ? 1 : 0.8), 3);
  poly([[53, 74], [102, 74], [107, 80], [104, 136], [98, 143], [58, 143], [52, 136], [49, 80]], (x, y) => (hash(x, y) > 0.9 ? 0.6 : 0.12), 2.2);
  // 角のゴムと側面キー
  for (const [a, b, c] of [[[43, 79], [50, 71], [57, 71]], [[113, 79], [105, 71], [98, 71]], [[46, 138], [54, 146], [61, 146]], [[110, 138], [102, 146], [95, 146]]]) path([a, b, c], 6, 0, 1, 1);
  for (const x of [43, 111]) for (const y of [91, 102, 113]) rect(x - 2, y, 5, 8, 0.25, 1.6);
  // スピーカー
  for (let x = 65; x <= 91; x += 5) { rect(x, 77, 3, 2, 1, 0); }
  // 画面
  rect(58, 83, 41, 29, 0.9, 2.5);
  path([[59, 112], [99, 112], [99, 84]], 1.4, 1);
  // キー
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = 60 + c * 13, y = 118 + r * 8;
    rect(x, y, 10, 5, r === 0 && c === 0 ? 0.65 : r === 0 && c === 2 ? 0.4 : 1, 1.4);
    pset(x + 4, y + 2, 0); pset(x + 5, y + 2, 0);
  }
  return anim(24, t => {
    // 三連の電波弧
    for (let i = 0; i < 3; i++) {
      const q = (t + i * 8) % 24, r = 16 + q * 1.55;
      const w = q < 8 ? 4.2 : q < 16 ? 3 : 1.8;
      for (const a of [0, PI]) {
        const x = 86 + (a ? -3 : 3);
        path(arcp(x, 25, r, r, a - 0.6, a + 0.6).filter(p => p[1] > 8), w, q < 16 ? 1 : 0.5, 2);
      }
    }
    ell(86, 17, 7, 5, t % 12 < 6 ? 1 : 0.35, 2.5);
    // 画面の表示(電波強度と衛星)
    const lv = Math.floor((t % 24) / 6);
    for (let i = 0; i < 4; i++) {
      const x = 62 + i * 6, h = 5 + i * 5;
      if (i <= lv) rect(x, 108 - h, 4, h, 0, 0);
      else path([[x, 107], [x + 3, 107]], 1.4, 0);
    }
    path(arcp(90, 95, 6.5, 6.5, 0, TAU), 1.2, 0);
    ell(90, 95, 2.5, 2.5, 0, 0);
    const a = t / 24 * TAU;
    ell(90 + Math.cos(a) * 6.5, 95 + Math.sin(a) * 6.5, 2, 2, 0, 1, 0);
    path([[62, 86], [76, 86]], 2, 0);
    for (let x = 62; x < 96; x += 4) rect(x, 110, 2, 1, x < 62 + (t % 24) * 1.5 ? 0 : 0.6, 0);
    for (const [at, x, y] of [[5, 52, 84], [17, 108, 128]]) {
      const q = (t - at + 24) % 24;
      if (q < 8) spark(x, y, Math.round(Math.sin(q / 7 * PI) * 5));
    }
  });
})();
return portable_satellite_phone_mono;
},
function(){
const stone_labyrinth_plaza_mono = (() => {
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

  // 同心円の石敷き迷路 48コマ
  const cx = 77.5, cy = 72, sq = 0.78, W0 = 9, R = 7 + 6 * W0 + 7;
  // 台座の側面
  for (let k = 14; k >= 1; k--) {
    ell(cx, cy + k, 71, 71 * sq, (x, y) => ((x % 17 === 0 || k === 8) ? 0 : x < 44 ? 0.75 : x < 110 ? 0.5 : 0.25), k === 14 ? 3 : 0);
  }
  ell(cx, cy, 71, 71 * sq, (x, y) => (hash(x, y) > 0.93 ? 0.4 : 0.9), 2.5);
  // 同心円の石敷き
  const gapOf = k => (k % 2 ? PI / 2 : -PI / 2) + (k % 3 - 1) * 0.45;
  const diff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  area(cx - R, cy - R * sq, cx + R, cy + R * sq, (x, y) => {
    const dx = x - cx, dy = (y - cy) / sq, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
    if (r > R) return 0;
    const n = (r - 7) / W0;
    if (n < 0) return 2;
    const ring = Math.floor(n), f = n - ring;
    const wall = f > 0.42 && ring < 7 && diff(th, gapOf(ring)) * r > 5.5;
    const count = 8 + ring * 6;
    const s = (th / TAU + 1) * count + ring * 0.4;
    const seam = (s - Math.floor(s)) * (r * TAU / count) < 1.3;
    if (wall) return ink(seam && f < 0.82 ? 1 : f < 0.56 ? 0.3 : 0, x, y);
    return 2;
  }, 2);
  // 中心へ向かう通路の道順
  const route = [];
  for (let k = 6; k >= 0; k--) {
    const r = 7 + k * W0 + W0 * 0.2;
    const from = k === 6 ? PI * 0.9 : gapOf(k), to = k === 0 ? gapOf(0) + 2 : gapOf(k - 1);
    const d = Math.atan2(Math.sin(to - from), Math.cos(to - from));
    const n = Math.max(2, Math.ceil(Math.abs(d) * r / 2));
    for (let i = 0; i <= n; i++) {
      const a = from + d * i / n;
      route.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * sq]);
    }
  }
  route.push([cx, cy]);
  // 四隅の石杭
  for (const [x, y] of [[14, 30], [141, 30], [14, 118], [141, 118]]) {
    rect(x - 5, y, 11, 16, (a, b) => (a < x - 2 ? 0.8 : a > x + 2 ? 0.2 : 0.5), 2.5);
    ell(x, y, 6, 4, [0.7, 1.2], 2);
  }
  return anim(48, t => {
    for (let m = 0; m < 2; m++) {
      const u = ((t + m * 24) % 48) / 48;
      const at = Math.min(route.length - 1, Math.floor(u * route.length));
      for (let k = 5; k >= 1; k--) {
        const q = route[at - k * 3];
        if (q) ell(q[0], q[1], k < 3 ? 2.2 : 1.4, k < 3 ? 2 : 1.3, 1, 1.6);
      }
      const [x, y] = route[at];
      ell(x, y, 4, 3.5, 1, 2.4);
      spark(x, y, t % 6 < 3 ? 5 : 7);
    }
    const gl = 0.5 + 0.5 * wave(t, 24);
    ell(cx, cy, 6, 5, [0.3, 1.2], 2.5);
    if (gl > 0.4) spark(cx, cy - 1, Math.round(4 + gl * 6));
    else { pset(cx - 1, cy - 1, 1); pset(cx, cy - 2, 1); }
  });
})();
return stone_labyrinth_plaza_mono;
}
]);
