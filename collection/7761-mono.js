window.pixelBatch("7761-mono",[
function(){
const fragile_glass_walkway_mono = (() => {
  // ひびが光るガラス足場　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の上だけに模様を置く
  function area(x0, y0, x1, y1, hit, tone, line) {
    const clip = line === "in";
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(lo)); y <= Math.min(S - 3, Math.ceil(hi)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x < xs[k + 1] && x <= S - 3; x++) {
          const i = y * S + x;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 && dx * dx + dy * dy <= r * r + 0.8;
    }, tone, line);
  }
  // 太さ w の折れ線。edge は黒ふちの太さ
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, t2 = h * h + 0.2, idx = [], val = [];
    const c0 = tone === undefined ? 1 : tone;
    for (let k = 1; k < p.length; k++) {
      const q = p[k - 1], r = p[k], ax = r[0] - q[0], ay = r[1] - q[1], L = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(q[0], r[0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(q[1], r[1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(q[1], r[1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(q[0], r[0]) - h)); x <= xb; x++) {
          const i = y * S + x;
          if (msk[i]) continue;
          const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / L);
          const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
          if (ex * ex + ey * ey > t2) continue;
          idx.push(i); val.push(ink(c0, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 軸に直交する向きの丸み。half は半径
  const tube = (x0, y0, x1, y1, half, lo, hi) => {
    let dx = x1 - x0, dy = y1 - y0;
    const L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.2 < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / half;
      return lo + (hi - lo) * clamp(Math.abs(s + 0.45) * 0.75);
    };
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }

  function scene(f, a) {
    const b = Math.round(Math.sin(a) * 3);
    const P = pts => pts.map(p => [p[0], p[1] + b]);
    const T = [[44, 36], [112, 36], [142, 90], [14, 90]];
    // 厚みのある側面
    poly(P([[14, 90], [142, 90], [142, 109], [14, 109]]), (x, y) => {
      const s = (x * 2 + y - b * 1) % 46;
      return s < 5 ? 0 : s < 9 ? 0.2 : y - b > 102 ? 0.75 : 0.5;
    }, 3);
    seg(16, 94 + b, 140, 94 + b, 0, 2);
    // 天面
    poly(P(T), (x, y) => {
      const yy = y - b, s = ((x + yy * 1.3) % 62 + 62) % 62;
      if (s < 8) return 0;
      if (s > 14 && s < 18) return 0.02;
      return 0.12 + clamp((yy - 36) / 54) * 0.3;
    }, 3);
    path(P([[48, 41], [108, 41], [134, 85], [22, 85], [48, 41]]), 0, 1);
    seg(46, 39 + b, 110, 39 + b, 0, 2);
    // 四隅の銀枠
    const clip = (x, y, sx, sy) => {
      poly(P([[x, y], [x + sx * 22, y], [x + sx * 20, y + sy * 7], [x + sx * 8, y + sy * 8], [x + sx * 6, y + sy * 16], [x - sx * 2, y + sy * 13]]),
        grad(x - 10, y - 8 + b, x + 12, y + 14 + b, 0, 0.55), 3);
      ell(x + sx * 4, y + sy * 4 + b, 2.5, 2.5, 0.8, 1);
      dot(x + sx * 4 - 1, y + sy * 4 - 1 + b, 2);
    };
    clip(44, 36, 1, 1);
    clip(112, 36, -1, 1);
    clip(15, 89, 1, -1);
    clip(141, 89, -1, -1);
    for (const x of [14, 127]) {
      rrect(x, 90 + b, 16, 21, 2, tube(x, 90 + b, x, 110 + b, 9, 0, 0.7), 3);
      ell(x + 7, 101 + b, 2.5, 2.5, 0.8, 1);
    }
    // ひび：走って光り、戻る
    const cracks = [
      [[76, 62], [68, 57], [70, 51], [58, 47], [56, 42]],
      [[76, 62], [88, 58], [92, 62], [106, 55], [110, 46]],
      [[76, 62], [72, 70], [80, 73], [70, 84], [72, 89]],
      [[76, 62], [62, 66], [52, 63], [44, 72], [30, 73]],
      [[92, 62], [100, 72], [96, 76], [116, 83]],
      [[76, 62], [76, 62]]
    ];
    let len = 0;
    if (f >= 8 && f < 16) len = (f - 7) / 8;
    else if (f >= 16 && f < 32) len = 1;
    else if (f >= 32 && f < 42) len = 1 - (f - 31) / 11;
    const run = (pts, u) => {
      const n = (pts.length - 1) * u, o = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        if (i <= n) o.push(pts[i]);
        else {
          const k = n - (i - 1);
          if (k > 0) o.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]);
          break;
        }
      }
      return o;
    };
    // いつも残る薄い傷
    for (const c of cracks.slice(0, 3)) path(P(c.slice(0, 3)), 0.55, 1);
    if (len > 0) {
      const lines = cracks.map(c => P(run(c, len)));
      for (const l of lines) if (l.length > 1) path(l, 1, 5);
      for (const l of lines) if (l.length > 1) path(l, 0, f >= 16 && f < 22 ? 3 : 2);
      if (f >= 14 && f < 28) spark(76, 62 + b, 10 * Math.sin((f - 13) / 15 * Math.PI));
    }
    // 浮かぶ欠片
    const shard = (x, y, s, ph) => {
      const yy = y + Math.sin(a * 2 + ph) * 3.5;
      poly([[x, yy - s], [x + s * 0.8, yy - 1], [x + 1, yy + s], [x - s * 0.7, yy]], grad(x - s, yy - s, x + s, yy + s, 0, 0.55), 2);
      seg(x - 1, yy - s + 3, x - s * 0.4, yy - 1, 0, 1);
    };
    shard(40, 127, 9, 0);
    shard(76, 134, 8, 2);
    shard(114, 125, 10, 4);
    shard(60, 119, 4, 1);
    shard(96, 120, 4, 3);
    twinkle(f, 0, 36, 56, 7);
    twinkle(f, 24, 122, 70, 6);
    twinkle(f, 34, 120, 26, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fragile_glass_walkway_mono;
},
function(){
const bg_desert_star_caravan_mono = (() => {
  // 星夜の隊商　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  const pool = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の上だけに模様を置く
  function area(x0, y0, x1, y1, hit, tone, line) {
    const clip = line === "in";
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const p = (x - cx) * c + (y - cy) * s, q = (y - cy) * c - (x - cx) * s;
      const u = p / (rx + 0.3), v = q / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const m = p / (rx - w), n = q / (ry - w);
      return m * m + n * n > 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(lo)); y <= Math.min(S - 3, Math.ceil(hi)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x < xs[k + 1] && x <= S - 3; x++) {
          const i = y * S + x;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 && dx * dx + dy * dy <= r * r + 0.8;
    }, tone, line);
  }
  // 太さ w の折れ線。edge は黒ふちの太さ
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, t2 = h * h + 0.2, idx = [], val = [];
    const c0 = tone === undefined ? 1 : tone;
    for (let k = 1; k < p.length; k++) {
      const q = p[k - 1], r = p[k], ax = r[0] - q[0], ay = r[1] - q[1], L = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(q[0], r[0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(q[1], r[1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(q[1], r[1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(q[0], r[0]) - h)); x <= xb; x++) {
          const i = y * S + x;
          if (msk[i]) continue;
          const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / L);
          const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
          if (ex * ex + ey * ey > t2) continue;
          idx.push(i); val.push(ink(c0, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  function group(fn, line) {
    const prev = g;
    const t = pool.pop() || new Uint8Array(N);
    g = t; fn(); g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; t[i] = 0; }
    pool.push(t);
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }

  const ridge = x => 92 + Math.sin(x * 0.043 + 1.2) * 7 + Math.sin(x * 0.11) * 2;
  const ridge2 = x => 114 + Math.sin(x * 0.036 + 4.2) * 9;
  function within(top) {
    const p = [];
    for (let x = 13; x <= 143; x += 5) p.push([x, top(x)]);
    return p.concat([[143, 134], [137, 140], [19, 140], [13, 134]]);
  }
  function sky() {
    rrect(12, 15, 133, 127, 10, (x, y) => {
      const d = (y - 16) / (ridge(x) - 16);
      const halo = Math.hypot(x - 116, y - 40);
      let t = 1 - clamp((d - 0.25) / 0.6) * 0.95;
      if (halo < 26) t -= (26 - halo) / 26 * 0.5;
      return t;
    }, 3);
    for (let i = 0; i < 70; i++) {
      const x = 18 + Math.floor(hash(i, 3) * 120), y = 20 + Math.floor(hash(i, 7) * 40);
      if (Math.hypot(x - 116, y - 40) > 22) dot(x, y, 2);
    }
    // 三日月
    group(() => {
      for (let y = 24; y <= 56; y++) for (let x = 100; x <= 132; x++) {
        if (Math.hypot(x - 116, y - 40) <= 15 && Math.hypot(x - 108, y - 36) > 13.5) dot(x, y, 2);
      }
    }, 1);
  }
  function dunes() {
    poly(within(ridge), (x, y) => {
      const d = y - ridge(x);
      const wind = Math.sin(d * 0.8 + Math.sin(x * 0.08) * 3) > 0.8;
      return d < 3 ? 0 : (wind ? 0.55 : 0.2 + clamp(d / 40) * 0.25);
    }, 2);
    poly(within(ridge2), (x, y) => {
      const d = y - ridge2(x);
      const wind = Math.sin(d * 0.9 - x * 0.09) > 0.82;
      if (d < 2) return 0;
      return wind ? 0.3 : 0.62 + clamp(d / 30) * 0.3;
    }, 2);
    path([[20, 134], [34, 130], [50, 133]], 0.3, 2);
    path([[92, 135], [112, 131], [134, 133]], 0.3, 2);
  }
  // 荷と乗り手を載せた駱駝の影
  function camel(x, step, bob) {
    const y = Math.round(ridge(x) + 5 - bob);
    group(() => {
      ell(x - 1, y - 18, 10, 4.5, 1, 0);
      ell(x - 3, y - 22, 5.5, 5, 1, 0);
      path(bez([x + 7, y - 16], [x + 15, y - 14], [x + 11, y - 26], [x + 15, y - 29], 8), 1, 4);
      ell(x + 17, y - 29, 4, 2.6, 1, 0);
      seg(x + 14, y - 33, x + 15, y - 31, 1, 2);
      for (const [dx, ph] of [[-9, 0], [-4, Math.PI], [3, 1.6], [7, 4.7]]) {
        const s = Math.sin(step + ph) * 3.5;
        path([[x + dx, y - 15], [x + dx + s * 0.4, y - 8], [x + dx + s, y - 1]], 1, 2);
      }
      seg(x - 9, y - 19, x - 13, y - 13, 1, 2);
      // 乗り手と灯りの竿
      poly([[x - 4, y - 24], [x + 3, y - 24], [x, y - 32], [x - 2, y - 32]], 1, 0);
      ell(x - 1, y - 33, 2.6, 2.6, 1, 0);
      path([[x, y - 28], [x + 5, y - 40], [x + 9, y - 40]], 1, 1);
    }, 1);
    seg(x - 7, y - 20, x + 3, y - 20, 0, 1);
    dot(x + 18, y - 30, 2);
  }
  function lantern(x, y, sw, p) {
    const lx = x + sw, ly = y + 2;
    seg(x, y - 5, lx, ly - 3, 1, 1);
    const r = 6 + p * 2.5;
    ell(lx, ly, r, r, (px, py) => {
      const d = Math.hypot(px - lx, py - ly) / r;
      return (px + py) % 2 === 0 && d < 0.95 ? 0 : d < 0.5 ? 0 : 1;
    }, 0);
    ell(lx, ly, 3, 3.5, 0, 1);
    seg(lx - 2, ly - 4, lx + 2, ly - 4, 1, 1);
  }
  function scene(f, a) {
    bake("sky", sky);
    const tw = [[24, 28], [48, 22], [72, 36], [92, 24], [34, 50], [60, 56], [134, 68], [86, 52], [26, 70]];
    tw.forEach((s, i) => twinkle(f, (i * 16) % 48, s[0], s[1], 4 + (i % 3)));
    // 流れ星
    if (f >= 30 && f < 40) {
      const t = (f - 30) / 10, x = 76 - t * 40, y = 24 + t * 18;
      seg(x, y, x + 12 * (1 - t) + 3, y - 5 * (1 - t) - 1, 0, 1);
      spark(x, y, 3);
    }
    bake("dunes", dunes);
    const xs = [33, 73, 113];
    xs.forEach((x, i) => {
      const bob = Math.abs(Math.sin(a * 2 + i)) * 1.6;
      camel(x, a * 2 + i * 1.3, bob);
    });
    xs.forEach((x, i) => {
      lantern(x + 9, ridge(x) - 35 - Math.abs(Math.sin(a * 2 + i)) * 1.6, Math.sin(a * 2 + i * 2) * 2, 0.5 + 0.5 * Math.sin(a * 3 + i * 2));
    });
    ring(78, 78, 68, 66, 0, 1, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_desert_star_caravan_mono;
},
function(){
const toy_wooden_bowling_animals_mono = (() => {
  // 動物の木製ボウリング　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の上だけに模様を置く
  function area(x0, y0, x1, y1, hit, tone, line) {
    const clip = line === "in";
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const p = (x - cx) * c + (y - cy) * s, q = (y - cy) * c - (x - cx) * s;
      const u = p / (rx + 0.3), v = q / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const m = p / (rx - w), n = q / (ry - w);
      return m * m + n * n > 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(lo)); y <= Math.min(S - 3, Math.ceil(hi)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x < xs[k + 1] && x <= S - 3; x++) {
          const i = y * S + x;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 && dx * dx + dy * dy <= r * r + 0.8;
    }, tone, line);
  }
  // 太さ w の折れ線。edge は黒ふちの太さ
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, t2 = h * h + 0.2, idx = [], val = [];
    const c0 = tone === undefined ? 1 : tone;
    for (let k = 1; k < p.length; k++) {
      const q = p[k - 1], r = p[k], ax = r[0] - q[0], ay = r[1] - q[1], L = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(q[0], r[0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(q[1], r[1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(q[1], r[1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(q[0], r[0]) - h)); x <= xb; x++) {
          const i = y * S + x;
          if (msk[i]) continue;
          const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / L);
          const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
          if (ex * ex + ey * ey > t2) continue;
          idx.push(i); val.push(ink(c0, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function oval(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 24); i++) {
      const a = a0 + (a1 - a0) * i / (n || 24);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 濃淡（左上から光）
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return hi - (hi - lo) * Math.min(1, l * 1.25);
  };
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }

  function pin(bx, by, ang, kind, blink) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (x, y) => [bx + x * c - y * s, by + x * s + y * c];
    const E = (x, y, rx, ry, t, line) => { const p = P(x, y); ell(p[0], p[1], rx, ry, t, line, ang); };
    const L = (pts, t, w) => path(pts.map(q => P(q[0], q[1])), t, w);
    // 耳
    if (kind === 1) {
      for (const sx of [-1, 1]) {
        const e = P(sx * 8, -92);
        ell(e[0], e[1], 6, 14, 0, 3, ang + sx * 0.16);
        ell(e[0], e[1] + 1, 2.5, 9, 0.4, 0, ang + sx * 0.16);
      }
    } else {
      for (const sx of [-1, 1]) {
        E(sx * 13, -90, 7.5, 7.5, kind === 2 ? 0.92 : 0.6, 3);
        E(sx * 13, -90, 3.5, 3.5, kind === 2 ? 0.7 : 0.15, 0);
      }
    }
    // 胴と頭
    const half = [[9, 0], [15, -10], [17, -24], [14, -38], [9, -46], [9, -52]];
    const body = half.map(q => P(q[0], q[1])).concat(half.slice().reverse().map(q => P(-q[0], q[1])));
    const wood = (x, y) => {
      const u = ((x - bx) * c + (y - by) * s) / 17, v = -(x - bx) * s + (y - by) * c;
      const grain = Math.sin(u * 7 + Math.sin(v * 0.09) * 2) > 0.8;
      return clamp(Math.abs(u + 0.4) * 0.5) + (grain ? 0.3 : 0);
    };
    poly(body, wood, 3);
    // 帯の模様
    const band = [[16, -16], [16.5, -30], [-16.5, -30], [-16, -16]].map(q => P(q[0], q[1]));
    poly(band, kind === 0 ? hatch(5, 1, 1, 3) : kind === 1 ? (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 1 : 0) : 0.8, 2);
    E(0, -23, 4.5, 4.5, 0, 2);
    E(0, -23, 1.5, 1.5, 1, 0);
    E(0, -68, 20, 21, kind === 0 ? (x, y) => ((x * 2 + y) % 5 === 0 ? 0.9 : 0.34) : ball(P(0, -68)[0], P(0, -68)[1], 30, 30, 0, 0.3), 3);
    if (kind === 0) {
      E(0, -61, 10, 8, 0, 1);
    } else if (kind === 2) {
      E(-8, -69, 7, 8.5, 1, 0);
      E(8, -69, 7, 8.5, 1, 0);
    }
    for (const sx of [-1, 1]) {
      if (blink) L([[sx * 8 - 3, -69], [sx * 8, -71], [sx * 8 + 3, -69]], kind === 2 ? 0 : 1, 2);
      else {
        E(sx * 8, -70, 2.8, 3.6, 1, 0);
        const h = P(sx * 8 - 1, -72);
        dot(h[0], h[1], 2); dot(h[0] + 1, h[1], 2);
        if (kind === 2) { const q = P(sx * 8, -70); ring(q[0], q[1], 4, 4.6, 1, 0, 0); }
      }
      if (kind !== 2) for (let k = -1; k <= 1; k++) { const q = P(sx * 13 + k * 2, -60); dot(q[0], q[1], 1); dot(q[0] - 1, q[1] + 1, 1); }
    }
    E(0, -63, 3.4, 2.4, 1, 0);
    L([[0, -61], [0, -58], [-4, -56]], 1, 1.5);
    L([[0, -58], [4, -56]], 1, 1.5);
    if (kind === 1) { const q = P(0, -54); rrect(q[0] - 2, q[1] - 1, 5, 4, 1, 0, 1); }
    L([[-9, -47], [9, -47]], 1, 3);
  }
  function ball3(x, y, r, roll) {
    ell(x, y, r, r, ball(x, y, r * 1.15, r * 1.15, 0.25, 1), 3);
    for (let k = 0; k < 2; k++) {
      const a = roll + k * Math.PI;
      ell(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, 2.5, 2.5, 0.15, 1);
    }
    path(oval(x, y, r - 4, r - 4, 3.4, 4.4, 8), 0, 3);
    dot(x - r * 0.3, y - r * 0.55, 2);
  }
  function scene(f, a) {
    // 床の影
    for (const [x, y] of [[50, 130], [80, 123], [110, 130]]) ell(x, y + 2, 19, 5, (px, py) => ((px + py) % 2 ? 1 : 0), 0);
    // 当たった瞬間から揺れる
    const hit = f >= 18 ? (f - 18) : -1;
    const wob = (delay, amp) => {
      const t = hit - delay;
      return hit < 0 || t < 0 ? 0 : Math.sin(t * 0.55) * amp * Math.max(0, 1 - t / 26);
    };
    pin(80, 123, wob(3, 0.1), 1, f >= 20 && f < 28);
    pin(110, 130, wob(6, 0.11), 2, f >= 24 && f < 32);
    pin(50, 130, wob(0, 0.13), 0, f >= 18 && f < 26);
    // 赤い球（黒く塗る）
    let x, y = 129;
    if (f < 18) x = 22 + (f / 18) * (f / 18) * 13;
    else if (f < 24) x = 35 - (f - 18) * 1.1;
    else x = 28.4 - (f - 24) / 24 * 6.4;
    ball3(x + 1, y + 1, 13, (x - 22) / 13 * 2.4);
    if (f >= 7 && f < 17) for (let i = 0; i < 3; i++) seg(12, 108 + i * 5, 18 + (i === 1 ? 3 : 0), 108 + i * 5, 0, 2, 1);
    if (f >= 18 && f < 28) {
      const r = 3 + (f - 18);
      for (let k = 0; k < 5; k++) {
        const t = -2.6 + k * 0.5;
        seg(42 + Math.cos(t) * r, 112 + Math.sin(t) * r, 42 + Math.cos(t) * (r + 5), 112 + Math.sin(t) * (r + 5), 0, 2, 2);
      }
    }
    twinkle(f, 22, 22, 64, 7);
    twinkle(f, 28, 133, 56, 6);
    twinkle(f, 40, 62, 20, 6);
    twinkle(f, 4, 104, 26, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_wooden_bowling_animals_mono;
},
function(){
const resistance_band_loop_mono = (() => {
  // 伸びる運動バンド　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 太さ w の折れ線。edge は黒ふちの太さ
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, t2 = h * h + 0.2, idx = [], val = [];
    const c0 = tone === undefined ? 1 : tone;
    for (let k = 1; k < p.length; k++) {
      const q = p[k - 1], r = p[k], ax = r[0] - q[0], ay = r[1] - q[1], L = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(q[0], r[0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(q[1], r[1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(q[1], r[1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(q[0], r[0]) - h)); x <= xb; x++) {
          const i = y * S + x;
          if (msk[i]) continue;
          const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / L);
          const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
          if (ex * ex + ey * ey > t2) continue;
          idx.push(i); val.push(ink(c0, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }

  function loopPath(cx, cy, rx, ry, tilt, a0, a1) {
    const o = [], c = Math.cos(tilt), s = Math.sin(tilt);
    for (let i = 0; i <= 40; i++) {
      const t = a0 + (a1 - a0) * i / 40;
      const x = Math.cos(t) * rx, y = Math.sin(t) * ry;
      o.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return o;
  }
  // 丸いゴムの帯：影・本体・照り返し
  function tubeBand(pts, w, kind, ticks) {
    path(pts, kind ? 0.12 : 0.74, w, 3);
    path(pts.map(p => [p[0] + 2, p[1] + 3]), kind ? 0.5 : 1, w * 0.36);
    path(pts.map(p => [p[0] - 2, p[1] - 2.5]), kind ? 0 : 0.35, w * 0.28);
    for (let i = 3; i < pts.length - 2; i += 4) {
      const p = pts[i], q = pts[i + 1];
      const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
      const nx = -dy / L * w * 0.32, ny = dx / L * w * 0.32;
      if (ticks) seg(p[0] + nx, p[1] + ny, p[0] - nx, p[1] - ny, kind ? 1 : 0, 1);
    }
  }
  function scene(f, a) {
    let k;
    if (f < 6) k = 0;
    else if (f < 20) { const t = (f - 6) / 14; k = t * t * (3 - 2 * t); }
    else if (f < 28) k = 1 + Math.sin((f - 20) * 1.6) * 0.03;
    else if (f < 34) k = 1 - (f - 28) / 6;
    else k = Math.sin((f - 34) * 0.9) * 0.22 * Math.max(0, 1 - (f - 34) / 14);
    const rx = 32 + k * 6, ry = 42 - k * 14;
    const dx = 16 + k * 5;
    const w = 17 - k * 4;
    const L = [78 - dx, 72], R = [78 + dx, 84];
    tubeBand(loopPath(L[0], L[1], rx, ry, -0.22, 0, TAU), w, 0, true);
    tubeBand(loopPath(R[0], R[1], rx, ry, -0.22, 0, TAU), w, 1, true);
    // 上側の交差だけ左の輪を手前に重ねて鎖状にする
    const back = loopPath(L[0], L[1], rx, ry, -0.22, -1.6, 0.0);
    tubeBand(back, w, 0, true);
    // 伸びる勢いの線
    if (k > 0.5) {
      const n = Math.round((k - 0.5) * 16);
      for (let i = -1; i <= 1; i++) {
        seg(9, 75 + i * 14, 9 + n, 75 + i * 14, 1, 2);
        seg(147, 81 + i * 14, 147 - n, 81 + i * 14, 1, 2);
      }
    }
    if (f >= 33 && f < 42) {
      const r = (f - 33) * 1.5;
      for (const [x, y, s] of [[78, 31, -1], [78, 125, 1]]) {
        for (let i = -1; i <= 1; i++) seg(x + i * 10, y + s * r * 0.5, x + i * (13 + r * 0.5), y + s * (r + 6), 1, 2);
      }
    }
    twinkle(f, 14, 40, 34, 7);
    twinkle(f, 22, 120, 118, 7);
    twinkle(f, 40, 122, 40, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return resistance_band_loop_mono;
},
function(){
const beefeater_tudor_bonnet_mono = (() => {
  // チュードル帽　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の上だけに模様を置く
  function area(x0, y0, x1, y1, hit, tone, line) {
    const clip = line === "in";
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(lo)); y <= Math.min(S - 3, Math.ceil(hi)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x < xs[k + 1] && x <= S - 3; x++) {
          const i = y * S + x;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 太さ w の折れ線。edge は黒ふちの太さ
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, t2 = h * h + 0.2, idx = [], val = [];
    const c0 = tone === undefined ? 1 : tone;
    for (let k = 1; k < p.length; k++) {
      const q = p[k - 1], r = p[k], ax = r[0] - q[0], ay = r[1] - q[1], L = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(q[0], r[0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(q[1], r[1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(q[1], r[1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(q[0], r[0]) - h)); x <= xb; x++) {
          const i = y * S + x;
          if (msk[i]) continue;
          const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / L);
          const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
          if (ex * ex + ey * ey > t2) continue;
          idx.push(i); val.push(ink(c0, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function oval(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 24); i++) {
      const a = a0 + (a1 - a0) * i / (n || 24);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 濃淡（左上から光）
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return hi - (hi - lo) * Math.min(1, l * 1.25);
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }

  function base() {
    // つば
    ell(78, 112, 65, 23, grad(20, 92, 130, 134, 0.72, 1), 3);
    path(oval(78, 111, 60, 19, 0.35, 2.8, 30), 0, 2);
    path(oval(78, 112, 53, 15, 0.6, 2.5, 26), 0.55, 1);
    for (let i = 0; i <= 12; i++) {
      const t = 0.5 + i * 0.18;
      dot(78 + Math.cos(t) * 56, 111.5 + Math.sin(t) * 17, 2);
    }
    // 胴の飾帯
    const sides = [[38, 62]].concat(oval(78, 98, 41, 13, Math.PI, 0, 24), [[118, 62]]);
    poly(sides, 0.92, 3);
    const curve = (off) => oval(78, off, 41, 11, Math.PI - 0.03, 0.03, 30);
    path(curve(79), 0, 7, 2);
    path(curve(87), (x, y) => ((x >> 1) + (y >> 1)) % 2 ? 1 : 0.55, 8, 2);
    path(curve(95), 0, 7, 2);
    // 縦の縞リボン
    for (let i = 0; i < 9; i++) {
      const t = Math.PI - 0.25 - i * 0.33;
      const x = 78 + Math.cos(t) * 40, y = Math.sin(t) * 11;
      seg(x, 76 + y, x, 98 + y, 1, 3);
    }
    // 金の飾り鋲
    for (let i = 0; i < 7; i++) {
      const t = Math.PI - 0.3 - i * 0.42;
      const x = 78 + Math.cos(t) * 39, y = 87 + Math.sin(t) * 11;
      ell(x, y, 4.5, 4.5, ball(x, y, 6, 6, 0, 0.6), 2);
      ell(x, y, 1.5, 1.5, 1, 0);
      dot(x - 1, y - 2, 2);
    }
  }
  function scene(f, a) {
    const sw = Math.sin(a) * 3;
    bake("base", base);
    // ひだを寄せた山
    const n = 18, rim = [];
    for (let i = 0; i <= n * 4; i++) {
      const t = i / (n * 4) * TAU;
      const lobe = Math.abs(Math.sin(t * n / 2));
      const lift = Math.sin(t * 2 + a) * 2.2;
      rim.push([78 + sw * 0.5 + Math.cos(t) * (56 + lobe * 6), 54 + Math.sin(t) * (25 + lobe * 4) + lift]);
    }
    const hub = [78 + sw, 40];
    poly(rim, (x, y) => {
      const ex = x - hub[0], ey = (y - hub[1]) * 2.1;
      const d = Math.hypot(ex, ey), th = Math.atan2(ey, ex);
      const fold = Math.sin(th * n + Math.sin(d * 0.09 - a) * 0.9);
      const light = (-ex - ey) / 90;
      if (d < 16) return 0.9;
      if (fold > 0.86 && d < 56) return clamp(0.35 - light * 0.35);
      if (fold > 0.45) return clamp(0.75 - light * 0.25);
      return 0.97;
    }, 3);
    path(rim.slice(38, 62).map(p => [p[0], p[1] - 3]), 0, 1);
    path(rim.slice(3, 33).map(p => [p[0], p[1] - 4]), 0.5, 2);
    // 中央のつまみ
    ell(hub[0], hub[1], 11, 6, ball(hub[0], hub[1], 14, 9, 0.2, 1), 3);
    path(oval(hub[0], hub[1], 7, 3, 3.4, 4.8, 8), 0, 2);
    // 横のロゼット
    const rx = 124, ry = 92;
    poly([[rx - 3, ry + 6], [rx - 6 + sw, ry + 30], [rx, ry + 25], [rx + 3 + sw, ry + 29], [rx + 3, ry + 6]], hatch(5, 1, 0, 2), 2);
    for (let i = 0; i < 10; i++) {
      const t = i * TAU / 10;
      ell(rx + Math.cos(t) * 8, ry + Math.sin(t) * 8, 4.5, 4.5, i % 2 ? 0.05 : 0.6, 2);
    }
    ell(rx, ry, 7, 7, ball(rx, ry, 9, 9, 0, 0.7), 2);
    ell(rx, ry, 2.5, 2.5, 1, 0);
    twinkle(f, 0, 54, 95, 8);
    twinkle(f, 12, 89, 99, 8);
    twinkle(f, 24, 124, 90, 9);
    twinkle(f, 34, 70, 98, 7);
    twinkle(f, 8, 40, 36, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beefeater_tudor_bonnet_mono;
},
function(){
const oat_milk_maple_latte_mono = (() => {
  // メープルオーツラテ　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  const pool = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の上だけに模様を置く
  function area(x0, y0, x1, y1, hit, tone, line) {
    const clip = line === "in";
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const p = (x - cx) * c + (y - cy) * s, q = (y - cy) * c - (x - cx) * s;
      const u = p / (rx + 0.3), v = q / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const m = p / (rx - w), n = q / (ry - w);
      return m * m + n * n > 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(lo)); y <= Math.min(S - 3, Math.ceil(hi)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x < xs[k + 1] && x <= S - 3; x++) {
          const i = y * S + x;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 太さ w の折れ線。edge は黒ふちの太さ
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, t2 = h * h + 0.2, idx = [], val = [];
    const c0 = tone === undefined ? 1 : tone;
    for (let k = 1; k < p.length; k++) {
      const q = p[k - 1], r = p[k], ax = r[0] - q[0], ay = r[1] - q[1], L = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(q[0], r[0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(q[1], r[1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(q[1], r[1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(q[0], r[0]) - h)); x <= xb; x++) {
          const i = y * S + x;
          if (msk[i]) continue;
          const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / L);
          const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
          if (ex * ex + ey * ey > t2) continue;
          idx.push(i); val.push(ink(c0, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  function oval(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 24); i++) {
      const a = a0 + (a1 - a0) * i / (n || 24);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  function group(fn, line) {
    const prev = g;
    const t = pool.pop() || new Uint8Array(N);
    g = t; fn(); g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; t[i] = 0; }
    pool.push(t);
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 濃淡（左上から光）
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return hi - (hi - lo) * Math.min(1, l * 1.25);
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・泡・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        if (q[2] < 0.5) continue;
        const r = Math.round((pass ? q[2] : q[2] + (edge || 1.4)) * 2) / 2;
        for (const o of disc(r)) dot(Math.round(q[0]) + o[0], Math.round(q[1]) + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      const m = (((k - f + seed * 7) % 24) + 24) % 24;
      if (m >= 15) continue;
      const fade = Math.sin((m + 1) / 16 * Math.PI);
      list.push([x + Math.sin(k * 0.22 - f / 48 * TAU * 2 + seed) * 3.2, y - k, 2.1 * fade * (1 - k / h * 0.45)]);
    }
    beads(list, 1.3);
  }

  function cup() {
    // 受け皿
    ell(72, 131, 60, 13, grad(14, 122, 130, 146, 0.1, 0.65), 3);
    ell(72, 129, 46, 8, 0.45, 1);
    path(oval(72, 132, 56, 11, 0.5, 2.3, 20), 0, 2);
    // 取っ手
    ring(117, 93, 22, 23, 9, ball(117, 93, 28, 29, 0, 0.6), 3);
    // 本体
    const body = [[28, 66], [30, 94], [38, 116], [50, 128], [72, 131], [94, 128], [106, 116], [114, 94], [116, 66]];
    poly(body, (x, y) => {
      const u = (x - 72) / 44;
      const d = u > 0.25 ? (u - 0.25) * 0.85 : u < -0.82 ? 0.25 : 0;
      return d + (hash(x, y) > 0.965 ? 1 : 0);
    }, 3);
    path([[37, 76], [39, 96], [45, 110]], 0, 3);
    path([[34, 75], [36, 96], [43, 112], [53, 122]], 0.45, 1);
    // 楓の葉
    const leaf = [[72, 85], [76, 94], [83, 91], [81, 100], [91, 99], [86, 106], [89, 110], [78, 111], [79, 116], [73, 113], [73, 122], [71, 122], [71, 113], [65, 116], [66, 111], [55, 110], [58, 106], [53, 99], [63, 100], [61, 91], [68, 94]];
    poly(leaf, grad(56, 86, 90, 116, 0.45, 0.95), 2);
    for (const p of [[72, 90], [86, 101], [58, 101], [82, 95], [62, 95]]) seg(72, 110, p[0], p[1], 0, 1);
    seg(72, 110, 72, 118, 1, 2);
  }
  function scene(f, a) {
    bake("cup", cup);
    // 口と泡
    ell(72, 66, 45, 13, grad(30, 60, 114, 74, 0, 0.5), 3);
    const puffs = [[46, 62, 13], [98, 62, 13], [58, 54, 16], [86, 54, 15], [72, 46, 17], [72, 62, 17]];
    group(() => {
      puffs.forEach((p, i) => ell(p[0], p[1] - Math.round(Math.sin(a + i * 1.4) * 1.2), p[2], p[2] * 0.74, 0, 0));
    }, 3);
    puffs.forEach((p, i) => {
      const y = p[1] - Math.round(Math.sin(a + i * 1.4) * 1.2);
      path(oval(p[0], y, p[2] - 2, p[2] * 0.74 - 2, 0.2, 1.9, 12), 0.4, 3);
    });
    for (let i = 0; i < 60; i++) {
      const x = 40 + (i * 37) % 66, y = 50 + (i * 11) % 22;
      if (i % 3) dot(x, y, 1);
    }
    // 楓蜜の筋
    const syrup = [[46, 52], [58, 44], [62, 58], [74, 40], [80, 60], [90, 46], [96, 66], [104, 56]];
    const curve = [];
    for (let i = 0; i < syrup.length - 1; i++) {
      const p = syrup[i], q = syrup[i + 1];
      const part = bez(p, [(p[0] + q[0]) / 2, p[1]], [(p[0] + q[0]) / 2, q[1]], q, 8);
      curve.push(...(i ? part.slice(1) : part));
    }
    path(curve, 0.78, 6, 2);
    path(curve.map(p => [p[0] - 1, p[1] - 1]), 0.45, 2);
    // ふちから垂れる蜜
    const drip = 16 + Math.round(Math.sin(a) * 4);
    seg(97, 66, 97, 66 + drip, 0.75, 7, 2);
    ell(97, 68 + drip, 5, 6, ball(97, 68 + drip, 7, 8, 0.45, 1), 2);
    dot(95, 66 + drip, 2); dot(95, 67 + drip, 2);
    // 艶の移動
    const g0 = (f % 48) / 48 * (curve.length + 14) - 7;
    for (let i = 0; i < curve.length; i++) if (Math.abs(i - g0) < 4) { const p = curve[i]; dot(p[0] - 1, p[1] - 1, 2); dot(p[0], p[1] - 1, 2); dot(p[0] - 1, p[1], 2); }
    if (g0 >= 0 && g0 < curve.length) spark(curve[Math.floor(g0)][0], curve[Math.floor(g0)][1] - 1, 5);
    // 湯気
    steam(46, 36, 16, f, 0);
    steam(73, 29, 14, f, 2);
    steam(101, 36, 16, f, 4);
    twinkle(f, 14, 42, 84, 6);
    twinkle(f, 34, 124, 48, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oat_milk_maple_latte_mono;
},
function(){
const enamel_cloisonne_jar_mono = (() => {
  // 七宝の蓋壺　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の上だけに模様を置く
  function area(x0, y0, x1, y1, hit, tone, line) {
    const clip = line === "in";
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(lo)); y <= Math.min(S - 3, Math.ceil(hi)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x < xs[k + 1] && x <= S - 3; x++) {
          const i = y * S + x;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 && dx * dx + dy * dy <= r * r + 0.8;
    }, tone, line);
  }
  // 太さ w の折れ線。edge は黒ふちの太さ
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, t2 = h * h + 0.2, idx = [], val = [];
    const c0 = tone === undefined ? 1 : tone;
    for (let k = 1; k < p.length; k++) {
      const q = p[k - 1], r = p[k], ax = r[0] - q[0], ay = r[1] - q[1], L = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(q[0], r[0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(q[1], r[1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(q[1], r[1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(q[0], r[0]) - h)); x <= xb; x++) {
          const i = y * S + x;
          if (msk[i]) continue;
          const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / L);
          const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
          if (ex * ex + ey * ey > t2) continue;
          idx.push(i); val.push(ink(c0, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge || 0);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  function oval(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 24); i++) {
      const a = a0 + (a1 - a0) * i / (n || 24);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 濃淡（左上から光）
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return hi - (hi - lo) * Math.min(1, l * 1.25);
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }

  const half = [[30, 40], [28, 46], [42, 52], [55, 64], [60, 80], [58, 98], [48, 114], [34, 126], [30, 130]];
  const shape = half.map(p => [78 - p[0], p[1]]).concat(half.slice().reverse().map(p => [78 + p[0], p[1]]));
  function within(x, y) {
    let r = false;
    for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
      const p = shape[i], q = shape[j];
      if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) r = !r;
    }
    return r;
  }
  // 金線：黒地の上の白い線
  const wire = (pts, w) => path(pts, 0, w || 2);
  function scroll(x, y, r, dir) {
    const o = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20 * TAU * 1.25, rr = r * (1 - i / 26);
      o.push([x + Math.cos(t * dir) * rr, y + Math.sin(t * dir) * rr]);
    }
    wire(o, 1.6);
  }
  function petal(cx, cy, ang, len, wid, tone) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (u, v) => [cx + u * c - v * s, cy + (u * s + v * c)];
    const p = [P(2, 0), P(len * 0.45, -wid * 0.8), P(len * 0.85, -wid), P(len, -wid * 0.45), P(len * 0.9, 0), P(len, wid * 0.45), P(len * 0.85, wid), P(len * 0.45, wid * 0.8)];
    poly(p, tone, 2);
    path(p.concat([p[0]]), 0, 1);
    wire([P(5, 0), P(len * 0.68, 0)], 1);
  }
  function body() {
    rrect(52, 128, 52, 9, 3, grad(52, 128, 104, 136, 0, 0.6), 3);
    rrect(46, 135, 64, 7, 3, grad(46, 135, 110, 141, 0.1, 0.8), 3);
    poly(shape, (x, y) => {
      const u = (x - 78) / 60;
      return u < -0.62 && u > -0.78 ? 0.6 : u > 0.82 ? 0.82 : 0.96;
    }, 3);
    scroll(34, 80, 9, 1); scroll(122, 80, 9, -1);
    scroll(48, 62, 7, -1); scroll(108, 62, 7, 1);
    scroll(46, 116, 7, 1); scroll(110, 116, 7, -1);
    // 葉
    for (const [x, y, a] of [[52, 104, 2.7], [104, 104, 0.45], [58, 68, 3.75], [98, 68, -0.6]]) {
      const c = Math.cos(a), s = Math.sin(a);
      const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      const leaf = [P(0, 0), P(7, -7), P(15, -5), P(21, 0), P(14, 6), P(6, 6)];
      poly(leaf, hatch(4, 1, 1, 2), 2);
      path(leaf.concat([leaf[0]]), 0, 1);
      wire([P(2, 0), P(17, 0)], 1);
    }
    // 牡丹
    for (let i = 0; i < 8; i++) petal(78, 90, i * TAU / 8 + 0.39, 30, 11, 0.42);
    for (let i = 0; i < 6; i++) petal(78, 89, i * TAU / 6, 21, 10, 0.14);
    for (let i = 0; i < 5; i++) petal(78, 88, i * TAU / 5 - 1.57, 13, 7, 0);
    ell(78, 89, 6, 5, 0.75, 2);
    for (let i = 0; i < 6; i++) dot(78 + Math.cos(i) * 3, 89 + Math.sin(i) * 2, 2);
    // 上下の帯
    const band = (y, rx) => {
      const top = oval(78, y, rx, 5, 0.1, Math.PI - 0.1, 20);
      path(top, 0.1, 6, 2);
      for (let i = 2; i < 20; i += 3) ell(top[i][0], top[i][1], 1.3, 1.3, 1, 0);
    };
    band(46, 30);
    band(122, 37);
  }
  function lid() {
    const dome = [[46, 40]].concat(bez([46, 40], [50, 18], [106, 18], [110, 40], 20));
    poly(dome, (x, y) => { const u = (x - 78) / 32; return u < -0.5 && u > -0.7 ? 0.55 : 0.95; }, 3);
    for (const k of [-1, -0.5, 0, 0.5, 1]) wire(bez([78 + k * 8, 24], [78 + k * 22, 27], [78 + k * 29, 33], [78 + k * 30, 39], 10), 1.5);
    for (const k of [-0.75, -0.25, 0.25, 0.75]) ell(78 + k * 26, 34, 2.6, 2.6, 0.2, 1);
    rrect(45, 38, 67, 6, 3, grad(45, 38, 111, 43, 0, 0.55), 2);
    rrect(70, 21, 17, 5, 2, 0.15, 2);
    ell(78, 15, 8, 7, ball(78, 15, 10, 9, 0, 0.8), 3);
    dot(75, 12, 2); dot(76, 12, 2);
  }
  function scene(f, a) {
    bake("body", body);
    bake("lid", lid);
    // 金線を走る光
    const s = (f / 48) * 220 - 40;
    for (let y = 46; y < 128; y++) {
      for (let k = 0; k < 6; k++) {
        const x = Math.round(s - (y - 46) * 0.6) + k;
        if (x > 2 && x < 153 && g[y * S + x] === 1 && within(x, y) && within(x - 4, y) && within(x + 4, y) && (x + y) % 3 === 0) dot(x, y, 2);
      }
    }
    twinkle(f, 0, 75, 15, 6);
    twinkle(f, 10, 36, 72, 7);
    twinkle(f, 20, 116, 96, 7);
    twinkle(f, 30, 96, 30, 6);
    twinkle(f, 38, 62, 108, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return enamel_cloisonne_jar_mono;
},
function(){
const raw_rubber_crepe_sheet_mono = (() => {
  // 天然ゴムのクレープシート　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の上だけに模様を置く
  function area(x0, y0, x1, y1, hit, tone, line) {
    const clip = line === "in";
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(lo)); y <= Math.min(S - 3, Math.ceil(hi)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x < xs[k + 1] && x <= S - 3; x++) {
          const i = y * S + x;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 太さ w の折れ線。edge は黒ふちの太さ
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, t2 = h * h + 0.2, idx = [], val = [];
    const c0 = tone === undefined ? 1 : tone;
    for (let k = 1; k < p.length; k++) {
      const q = p[k - 1], r = p[k], ax = r[0] - q[0], ay = r[1] - q[1], L = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(q[0], r[0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(q[1], r[1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(q[1], r[1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(q[0], r[0]) - h)); x <= xb; x++) {
          const i = y * S + x;
          if (msk[i]) continue;
          const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / L);
          const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
          if (ex * ex + ey * ey > t2) continue;
          idx.push(i); val.push(ink(c0, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 軸に直交する向きの丸み。half は半径
  const tube = (x0, y0, x1, y1, half, lo, hi) => {
    let dx = x1 - x0, dy = y1 - y0;
    const L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.2 < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / half;
      return lo + (hi - lo) * clamp(Math.abs(s + 0.45) * 0.75);
    };
  };
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 0);
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }

  function scene(f, a) {
    // 左端がぷるんと持ち上がる
    let k;
    if (f < 8) k = 0;
    else if (f < 18) k = Math.sin((f - 8) / 10 * Math.PI / 2);
    else k = Math.cos((f - 18) * 0.52) * Math.max(0, 1 - (f - 18) / 28);
    if (k < 0) k *= 0.4;
    const table = [];
    for (let i = 0; i <= 100; i++) table.push(-Math.pow(1 - i / 100, 2) * 22 * k + Math.sin(i * 0.06 + a) * 1.2);
    const lift = (u) => table[(u * 100 + 0.5) | 0];
    // u: 左右, v: 手前奥
    const M = (u, v) => [14 + u * 92 + (1 - v) * 24, 56 + v * 60 - u * 4 + lift(u) + Math.sin(v * 3) * 2];
    const edge = (v, n) => { const o = []; for (let i = 0; i <= n; i++) o.push(M(i / n, v)); return o; };
    const side = [];
    for (let j = 0; j <= 6; j++) side.push(M(0, j / 6));
    const front = edge(1, 16), back = edge(0, 16);
    const drop = p => [p[0], p[1] + 13];
    // 下に重なったもう一枚
    const under = p => [p[0] + 3, p[1] + 25];
    poly(front.map(drop).concat(front.map(under).reverse()), hatch(3, 1, 0, 1), 3);
    // 厚み
    poly(front.concat(front.map(drop).reverse()), (x, y) => {
      const u = clamp((x - 20) / 100);
      return 0.45 + u * 0.3;
    }, 3);
    path(front.map(p => [p[0], p[1] + 5]), 0.15, 2);
    path(front.map(p => [p[0], p[1] + 9]), 1, 1);
    poly(side.concat(side.map(drop).reverse()), 0.25, 3);
    // 表面の細かい波型
    const zig = [];
    for (let i = 0; i <= 200; i++) zig.push(Math.sin(i / 200 * TAU * 9) * 0.42);
    const top = back.concat(front.slice().reverse(), side.slice(1, 6).reverse());
    poly(top, (x, y) => {
      // 画面座標から布の座標を逆算
      let u = clamp((x - 26) / 92);
      const v = clamp((y - 56 + u * 4 - lift(u)) / 60);
      u = clamp((x - 14 - (1 - v) * 24) / 92);
      const row = v * 8 + zig[(u * 200) | 0];
      const p = row - Math.floor(row);
      const light = u < 0.2 ? -0.08 : (u - 0.2) * 0.12;
      if (p < 0.18) return 0.95;
      if (p < 0.45) return 0.42 + light;
      if (p < 0.6) return 0.12 + light;
      return 0;
    }, 3);
    path(back.map(p => [p[0], p[1] + 2]), 0, 1);
    // 右端の巻き
    const A = M(1, 0), B = M(1, 1);
    const R = 12, ex = B[0] + 7, ey = B[1] - 2, fx = A[0] + 4, fy = A[1] - 2;
    poly([[fx - 2, fy - R], [ex - 2, ey - R], [ex - 2, ey + R], [fx + 4, fy + R]], tube(fx, fy, ex, ey, R, 0, 0.75), 0);
    cap(fx, fy, ex, ey, R, R, (x, y) => {
      const dx = ex - fx, dy = ey - fy, L = Math.hypot(dx, dy);
      const s = ((x - fx) * dy - (y - fy) * dx) / L / R;
      const t = ((x - fx) * dx + (y - fy) * dy) / L;
      const wave = ((t + Math.sin(s * 9) * 2.4) % 8 + 8) % 8;
      return clamp(Math.abs(s - 0.35) * 0.5) + (wave < 1.6 ? 0.6 : 0);
    }, 3);
    ell(ex, ey, R, R, 0.08, 3);
    const spiral = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48 * TAU * 2.4 - 1.4, r = R - 2 - i * 0.19;
      spiral.push([ex + Math.cos(t) * r, ey + Math.sin(t) * r]);
    }
    path(spiral, 1, 2.4);
    path(spiral.map(p => [p[0] + 1.5, p[1] + 1.5]).slice(0, 34), 0.5, 1.5);
    // 弾力の線
    if (f >= 14 && f < 24) {
      const p = M(0, 0.15), d = (f - 14) * 0.8;
      for (let i = 0; i < 3; i++) seg(p[0] + i * 9 - 8, p[1] - 8 - d, p[0] + i * 11 - 12, p[1] - 17 - d, 1, 2);
    }
    const g1 = (f % 48) / 48;
    for (let i = -2; i <= 2; i++) { const p = M(g1, 0.5 + i * 0.09); if (g1 < 0.9) dot(p[0] - i * 3, p[1], 2); }
    twinkle(f, 4, 56, 74, 7);
    twinkle(f, 20, 104, 90, 6);
    twinkle(f, 34, 136, 40, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_rubber_crepe_sheet_mono;
},
function(){
const cuatro_venezuela_guitar_mono = (() => {
  // クアトロ　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  const pool = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の上だけに模様を置く
  function area(x0, y0, x1, y1, hit, tone, line) {
    const clip = line === "in";
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const p = (x - cx) * c + (y - cy) * s, q = (y - cy) * c - (x - cx) * s;
      const u = p / (rx + 0.3), v = q / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const m = p / (rx - w), n = q / (ry - w);
      return m * m + n * n > 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(lo)); y <= Math.min(S - 3, Math.ceil(hi)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x < xs[k + 1] && x <= S - 3; x++) {
          const i = y * S + x;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 太さ w の折れ線。edge は黒ふちの太さ
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, t2 = h * h + 0.2, idx = [], val = [];
    const c0 = tone === undefined ? 1 : tone;
    for (let k = 1; k < p.length; k++) {
      const q = p[k - 1], r = p[k], ax = r[0] - q[0], ay = r[1] - q[1], L = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(q[0], r[0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(q[1], r[1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(q[1], r[1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(q[0], r[0]) - h)); x <= xb; x++) {
          const i = y * S + x;
          if (msk[i]) continue;
          const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / L);
          const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
          if (ex * ex + ey * ey > t2) continue;
          idx.push(i); val.push(ink(c0, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function group(fn, line) {
    const prev = g;
    const t = pool.pop() || new Uint8Array(N);
    g = t; fn(); g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; t[i] = 0; }
    pool.push(t);
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 濃淡（左上から光）
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return hi - (hi - lo) * Math.min(1, l * 1.25);
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }

  // u: 胴の底からネック方向の距離, v: 横方向
  const AX = 30, AY = 128, UX = 0.707, UY = -0.707;
  const Z = 0.93;
  const M = (u, v) => [78 + (AX + u * UX - v * UY - 78) * Z, 77 + (AY + u * UY + v * UX - 78) * Z];
  const U = (x, y) => ((x - 78) / Z + 78 - AX) * UX + ((y - 77) / Z + 78 - AY) * UY;
  const V = (x, y) => -((x - 78) / Z + 78 - AX) * UY + ((y - 77) / Z + 78 - AY) * UX;
  const side = [[0, 0], [2, 17], [9, 27], [20, 32], [32, 29], [40, 22], [47, 21], [55, 25], [64, 22], [70, 13], [72, 0]];
  const outline = side.map(p => M(p[0], p[1])).concat(side.slice(1, -1).reverse().map(p => M(p[0], -p[1])));
  const shrink = (k) => outline.map(p => {
    const c = M(36, 0);
    return [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k];
  });
  function quad(u0, u1, w0, w1, tone, line) {
    poly([M(u0, -w0), M(u1, -w1), M(u1, w1), M(u0, w0)], tone, line);
  }
  function guitar() {
    // 側板の厚み
    group(() => poly(outline.map(p => [p[0] + 5, p[1] + 5]), 0.85, 0), 3);
    // 表板の木目
    poly(outline, (x, y) => {
      const u = U(x, y), v = V(x, y);
      const grain = Math.sin(v * 0.95 + Math.sin(u * 0.07) * 2.2) > 0.72;
      const d = Math.hypot((u - 36) / 40, v / 32);
      return 0.16 + clamp((d - 0.55) * 1.1) * 0.4 + (grain ? 0.34 : 0);
    }, 3);
    const rim = shrink(0.91);
    path(rim.concat([rim[0]]), 0, 2);
    const rim2 = shrink(0.85);
    path(rim2.concat([rim2[0]]), 1, 1);
    // ピックガード
    poly([M(30, 7), M(42, 8), M(54, 14), M(52, 22), M(40, 18), M(28, 25), M(19, 22), M(24, 12)], 0.96, 2);
    path([M(26, 21), M(36, 17), M(48, 19)], 0, 1);
    // サウンドホール
    const h = M(48, 0);
    ell(h[0], h[1], 14, 14, 0, 2);
    ring(h[0], h[1], 13, 13, 2, 1, 0);
    ell(h[0], h[1], 9, 9, 1, 0);
    // ネックと指板
    quad(62, 132, 8, 6.5, 0.9, 3);
    for (let u = 70; u < 130; u += 4 + (130 - u) * 0.07) {
      const a = M(u, -7), b = M(u, 7);
      seg(a[0], a[1], b[0], b[1], 0, 1);
    }
    for (const u of [84, 98, 116]) { const p = M(u, 0); ell(p[0], p[1], 1.5, 1.5, 0, 0); }
    // ヘッドと糸巻き
    for (const sv of [-1, 1]) for (const u of [139, 151]) {
      const a = M(u, sv * 8), b = M(u, sv * 15);
      seg(a[0], a[1], b[0], b[1], 0.2, 3, 2);
      ell(b[0], b[1], 4.5, 3.5, ball(b[0], b[1], 6, 5, 0, 0.6), 2, -0.785);
    }
    poly([M(131, -7), M(136, -10), M(158, -10), M(155, -4), M(159, 0), M(155, 4), M(158, 10), M(136, 10), M(131, 7)], grad(M(132, -10)[0], M(132, -10)[1], M(156, 10)[0], M(156, 10)[1], 0.3, 0.75), 3);
    // ブリッジ
    quad(17, 23, 12, 12, 1, 2);
    for (let i = 0; i < 4; i++) { const p = M(19, -6 + i * 4); dot(p[0], p[1], 2); }
  }
  function note(x, y, s) {
    group(() => {
      ell(x, y, 4 * s, 3 * s, 1, 0, -0.4);
      seg(x + 3 * s, y, x + 3 * s, y - 12 * s, 1, 2);
      path([[x + 3 * s, y - 12 * s], [x + 8 * s, y - 9 * s], [x + 8 * s, y - 5 * s]], 1, 2.4);
    }, 0);
  }
  function scene(f, a) {
    bake("guitar", guitar);
    // 弦の振動：8コマごとのストローク
    const beat = f % 8, amp = beat < 6 ? (6 - beat) / 6 : 0;
    for (let i = 0; i < 4; i++) {
      const v0 = -4.5 + i * 3;
      const pts = [];
      for (let k = 0; k <= 24; k++) {
        const u = 20 + k * (133 - 20) / 24;
        const w = Math.sin(k / 24 * Math.PI) * amp * 2.4 * ((beat + i) % 2 ? 1 : -1);
        pts.push(M(u, v0 + w));
      }
      path(pts, 1, 2.6);
      path(pts, 0, 1);
      if (amp > 0.6) path(pts.map(p => [p[0] + (i < 2 ? -1 : 1) * 1.2, p[1] + (i < 2 ? -1 : 1) * 1.2]).slice(3, 11), 0, 1);
    }
    // かき鳴らしの弧
    if (amp > 0.4) {
      const c = M(36, 0), r = 8 + beat * 1.6;
      for (const s of [-1, 1]) path([M(34 - r * 0.2, s * (r + 1)), M(36, s * (r + 4)), M(40 + r * 0.2, s * (r + 1))], 0, 2, 1);
    }
    // 音符
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48;
      const p = [[28, 66], [104, 130], [50, 38], [122, 98]][i];
      const s = Math.min(1.15, Math.sin(t * Math.PI) * 1.6);
      if (s > 0.35) note(p[0] + Math.sin(t * TAU) * 5, p[1] - t * 18 + 8, s);
    }
    twinkle(f, 6, 62, 92, 6);
    twinkle(f, 30, 122, 22, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cuatro_venezuela_guitar_mono;
},
function(){
const swan_curved_neck_mono = (() => {
  // 白鳥の首　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {};
  const pool = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ t: 0=白 1=黒、中間は網点
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t >= 1) return 1;
    if (t <= 0) return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形を置き、外側に黒い輪郭を付ける
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        if (x < 6 || y < 6 || x > S - 7 || y > S - 7) {
          for (const o of r) if (!msk[i + o[1] * S + o[0]]) dot(x + o[0], y + o[1], 1);
        } else {
          for (let k = 0; k < r.length; k++) {
            const j = i + r[k][1] * S + r[k][0];
            if (!msk[j]) g[j] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の上だけに模様を置く
  function area(x0, y0, x1, y1, hit, tone, line) {
    const clip = line === "in";
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, val, clip ? 0 : line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(lo)); y <= Math.min(S - 3, Math.ceil(hi)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x < xs[k + 1] && x <= S - 3; x++) {
          const i = y * S + x;
          idx.push(i); val.push(ink(tone, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 太さ w の折れ線。edge は黒ふちの太さ
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, t2 = h * h + 0.2, idx = [], val = [];
    const c0 = tone === undefined ? 1 : tone;
    for (let k = 1; k < p.length; k++) {
      const q = p[k - 1], r = p[k], ax = r[0] - q[0], ay = r[1] - q[1], L = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(q[0], r[0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(q[1], r[1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(q[1], r[1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(q[0], r[0]) - h)); x <= xb; x++) {
          const i = y * S + x;
          if (msk[i]) continue;
          const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / L);
          const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
          if (ex * ex + ey * ey > t2) continue;
          idx.push(i); val.push(ink(c0, x, y)); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  function oval(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 24); i++) {
      const a = a0 + (a1 - a0) * i / (n || 24);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  function group(fn, line) {
    const prev = g;
    const t = pool.pop() || new Uint8Array(N);
    g = t; fn(); g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; t[i] = 0; }
    pool.push(t);
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 濃淡（左上から光）
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return hi - (hi - lo) * Math.min(1, l * 1.25);
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  };
  function spark(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R, period) {
    const p = period || 48, t = (((f - at) % p) + p) % p;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }

  function water() {
    ell(78, 132, 64, 12, (x, y) => (Math.sin(y * 1.3 + Math.sin(x * 0.11) * 2) > 0.45 ? 0.8 : 0.22), 3);
  }
  function feather(x, y, len, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    const p = [P(0, -5), P(len * 0.6, -6), P(len, 0), P(len * 0.6, 4), P(0, 4)];
    poly(p, grad(x, y - 4, x + 4, y + 6, 0, 0.35), 0);
    path(p.slice(0, 4), 0.55, 1);
    path([P(0, 4), P(len * 0.6, 4), P(len, 0)], 1, 1.4);
    path([P(2, -1), P(len * 0.7, -1)], 0.5, 1);
  }
  function bodyBack() {
    const b = [[50, 106], [72, 96], [96, 92], [118, 94], [134, 80], [143, 74], [140, 96], [134, 114], [116, 127], [84, 131], [56, 126], [44, 116]];
    poly(b, grad(60, 90, 130, 132, 0, 0.45), 3);
  }
  function wing() {
    const w = [[70, 106], [88, 94], [112, 92], [127, 88], [141, 76], [134, 102], [122, 116], [96, 120]];
    poly(w, 0.05, 2);
    for (let i = 0; i < 5; i++) feather(112 + i * 2, 118 - i * 8, 20 - i, -0.55 - i * 0.04);
    for (let i = 0; i < 4; i++) feather(90 + i * 3, 116 - i * 6, 22, -0.18 - i * 0.05);
    for (let i = 0; i < 4; i++) path(oval(80 + i * 9, 103 - (i % 2) * 3, 7, 5, 0.1, 2.4, 8), 0.55, 1);
  }
  function scene(f, a) {
    bake("water", water);
    bake("back", bodyBack);
    bake("wing", () => group(wing, 3));
    const s = Math.sin(a), t = Math.sin(a - 0.7);
    // S字の首
    const p0 = [62, 112], p1 = [20 - s * 3, 90], p2 = [100 + s * 9, 74], p3 = [74 + t * 7, 38];
    const p4 = [62 + t * 9, 20 + s * 2], head = [50 + t * 7, 30 + s * 4 - t * 2];
    const neck = bez(p0, p1, p2, p3, 18).concat(bez(p3, p4, [head[0] + 14, head[1] - 15], head, 8).slice(1));
    const n = neck.length;
    group(() => {
      for (let i = 0; i < n - 1; i++) {
        const u = i / (n - 1);
        const r = 14 - Math.min(1, u * 1.8) * 7;
        cap(neck[i][0], neck[i][1], neck[i + 1][0], neck[i + 1][1], r, r, 0, 0);
      }
    }, 3);
    // 右側の陰と羽毛
    const sidePt = (i, k) => {
      const p = neck[i], q = neck[i + 1];
      const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
      const r = 14 - Math.min(1, i / (n - 1) * 1.8) * 7;
      return [p[0] - dy / L * r * k, p[1] + dx / L * r * k];
    };
    const shade = (k, from, to) => { const o = []; for (let i = from; i < to; i++) o.push(sidePt(i, k)); return o; };
    path(shade(0.62, 1, 24), 0.35, 4);
    path(shade(0.82, 2, 23), 0.7, 2);
    for (let i = 2; i < 21; i += 2) {
      const p = sidePt(i, i % 2 ? 0.15 : -0.25);
      path([[p[0] - 2, p[1] - 1], [p[0], p[1] + 1], [p[0] + 2, p[1] - 1]], 0.55, 1);
    }
    // 頭とくちばし
    const hx = head[0], hy = head[1];
    ell(hx, hy, 11.5, 9.5, ball(hx, hy, 18, 16, 0, 0.4), 3, -0.45);
    poly([[hx - 8, hy - 3], [hx - 16, hy + 3], [hx - 29, hy + 17], [hx - 28, hy + 20], [hx - 22, hy + 19], [hx - 11, hy + 11], [hx - 5, hy + 6]], grad(hx - 18, hy + 2, hx - 10, hy + 14, 0.3, 0.7), 3);
    path([[hx - 8, hy + 4], [hx - 27, hy + 18]], 1, 1.4);
    path([[hx - 12, hy + 2], [hx - 21, hy + 10]], 0, 1.4);
    poly([[hx - 29, hy + 16], [hx - 25, hy + 14], [hx - 24, hy + 19], [hx - 28, hy + 20]], 1, 0);
    poly([[hx - 12, hy - 2], [hx - 3, hy - 5], [hx + 1, hy - 1], [hx - 6, hy + 5], [hx - 11, hy + 2]], 1, 0);
    if (f >= 36 && f < 39) seg(hx - 4, hy - 2, hx + 1, hy - 3, 0, 2);
    else { ell(hx - 2, hy - 2, 2.6, 2.6, 1, 0); dot(hx - 3, hy - 3, 2); }
    // 手前の水面と波紋
    group(() => {
      for (let x = 22; x <= 138; x += 2) {
        const y = 123 + Math.sin(x * 0.13 - a * 2) * 2.2;
        const bottom = 134 + Math.sqrt(Math.max(0, 1 - ((x - 80) / 58) * ((x - 80) / 58))) * 8;
        for (let yy = Math.round(y); yy < bottom; yy++) {
          const stripe = Math.sin((yy - y) * 1.15 + Math.sin(x * 0.09 + a) * 2) > 0.5;
          dot(x, yy, ink(stripe ? 0.85 : yy - y < 2 ? 0 : 0.28, x, yy));
          dot(x + 1, yy, ink(stripe ? 0.85 : yy - y < 2 ? 0 : 0.28, x + 1, yy));
        }
      }
    }, 2);
    const r = (f % 24) / 24;
    for (const sgn of [-1, 1]) path(oval(80, 130, 40 + r * 26, 6 + r * 7, sgn < 0 ? 2.5 : -0.6, sgn < 0 ? 3.8 : 0.7, 10), 0, 2, 1);
    twinkle(f, 8, 108, 62, 7);
    twinkle(f, 26, 122, 42, 6);
    twinkle(f, 40, 24, 110, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return swan_curved_neck_mono;
}
]);
