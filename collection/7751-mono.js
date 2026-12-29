window.pixelBatch("7751-mono",[
function(){
const electric_heel_buffer_mono = (() => {
  // 電動角質ローラー　12fps・48コマ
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

  function roller(f) {
    const cx0 = 43, cx1 = 119, cy = 44, R = 24;
    // 円筒ヤスリ：回転角に沿って粒が流れる
    const skin = (x, y) => {
      const yy = y - (cy - (x - 81) * 0.1);
      const th = Math.asin(Math.max(-1, Math.min(1, yy / R)));
      const s = ((Math.floor(th * R + f * 2) % 24) + 24) % 24;
      const h = hash(x >> 1, s >> 1);
      const light = Math.abs(th + 0.55);
      let d = 0.3 + light * 0.5;
      if (s % 12 < 2) d += 0.28;
      if (h > 0.8) d += 0.45;
      if (h < 0.14) d -= 0.5;
      if (Math.abs(yy + 13) < 3) d -= 0.45;
      return d >= 0.96 ? 1 : d;
    };
    const top = [], bot = [];
    for (let x = cx0; x <= cx1; x += 4) {
      const c = cy - (x - 81) * 0.1;
      top.push([x, c - R]); bot.unshift([x, c + R]);
    }
    poly(top.concat(bot), skin, 3);
    // 両端の白い軸受け
    for (const [x, rx] of [[cx0, 10], [cx1, 11]]) {
      const c = cy - (x - 81) * 0.1;
      ell(x, c, rx, R + 2, ball(x, c, rx + 6, R + 8, 0, 0.6), 3);
      ell(x - 1, c, rx - 4, R - 9, 0.2, 2);
      const a = f / 48 * TAU * 4;
      seg(x - 1, c, x - 1 + Math.cos(a) * (rx - 6), c + Math.sin(a) * (R - 12), 1, 3);
      ell(x - 1, c, 2, 3, 0, 1);
    }
  }
  function handle() {
    const spine = bez([82, 84], [76, 118], [46, 104], [32, 130], 28);
    group(() => {
      for (let i = 0; i < spine.length - 1; i++) {
        const t = i / 27;
        const r = 14 - 5 * Math.sin(t * Math.PI) + t * 1.5;
        cap(spine[i][0], spine[i][1], spine[i + 1][0], spine[i + 1][1], r, r, 0, 0);
      }
    }, 3);
    // 右下側の影と滑り止め
    path(spine.map(p => [p[0] + 5, p[1] + 5]).slice(1, 26), 0.45, 6);
    path(spine.map(p => [p[0] + 8, p[1] + 7]).slice(2, 24), 0.75, 3);
    path(spine.map(p => [p[0] - 4, p[1] - 3]).slice(9, 26), 0.62, 5);
    for (let i = 10; i <= 24; i += 3) {
      const p = spine[i];
      seg(p[0] - 9, p[1] - 6, p[0] + 1, p[1] + 2, 1, 2);
    }
    ell(34, 129, 8, 7, ball(34, 129, 12, 11, 0.15, 0.9), 2);
    ell(34, 129, 3, 3, 0, 1);
  }
  function neck() {
    poly([[58, 62], [106, 57], [98, 80], [92, 92], [72, 92], [66, 78]], grad(62, 60, 104, 84, 0, 0.5), 3);
    path([[63, 68], [82, 73], [102, 65]], 1, 2);
    ell(82, 82, 6, 7, ball(82, 82, 9, 10, 0.2, 1), 2, 0.3);
    seg(80, 80, 82, 78, 0, 2);
  }
  function scene(f) {
    bake("handle", handle);
    bake("neck", neck);
    roller(f);
    twinkle(f, 2, 62, 32, 7);
    twinkle(f, 18, 98, 26, 6);
    twinkle(f, 32, 80, 40, 5);
    // 削れた粉
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 24) / 24;
      const x = 122 + t * (8 + (i % 3) * 4), y = 60 + i * 3 + t * t * 30;
      beads([[x, y, 2.2 * (1 - t)]]);
    }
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
return electric_heel_buffer_mono;
},
function(){
const eyelet_punch_pliers_mono = (() => {
  // ハトメパンチ　12fps・48コマ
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
  function rrect(x0, y0, w, h, r, tone, line) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    area(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 && dx * dx + dy * dy <= r * r + 0.8;
    }, tone, line);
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
  // 濃淡（左上から光）
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return hi - (hi - lo) * Math.min(1, l * 1.25);
  };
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

  const PX = 78, PY = 76;
  function arm(side, sq) {
    // side=1 は右の持ち手と左のあご
    const a = 0.43 - sq * 0.15;
    const hx = PX + side * Math.sin(a) * 34, hy = PY + Math.cos(a) * 34;
    const ex = PX + side * Math.sin(a * 0.75) * 57, ey = PY + Math.cos(a * 0.75) * 57;
    seg(PX, PY, hx, hy, tube(PX, PY, hx, hy, 6, 0, 0.75), 11, 2);
    const grip = bez([hx - side * 2, hy - 8], [hx + side * 8, hy + 8], [ex + side * 5, ey - 14], [ex - side * 2, ey], 14);
    group(() => {
      for (let i = 0; i < grip.length - 1; i++) cap(grip[i][0], grip[i][1], grip[i + 1][0], grip[i + 1][1], 9.5, 9.5, 0.72, 0);
    }, 3);
    path(grip.map(p => [p[0] - 4, p[1] - 1]).slice(1, 14), 0.15, 3);
    path(grip.map(p => [p[0] + 5, p[1] + 1]).slice(1, 14), 1, 4);
    for (let i = 4; i <= 11; i += 3) {
      const p = grip[i];
      seg(p[0] - 6, p[1] + side * 3, p[0] + 6, p[1] - side * 3, 1, 2);
      seg(p[0] - 5, p[1] + side * 3 + 2, p[0] + 1, p[1] + 1, 0, 1);
    }
  }
  function jaw(side, sq) {
    // side=-1 左あご, 1 右あご
    const gap = 17 - sq * 9;
    const pts = [[PX - side * 4, PY + 4], [PX + side * 16, PY - 10], [PX + side * (gap + 17), PY - 30],
      [PX + side * (gap + 14), PY - 48], [PX + side * (gap - 1), PY - 57], [PX + side * (gap - 8), PY - 52],
      [PX + side * (gap - 6), PY - 44], [PX + side * (gap + 1), PY - 42], [PX + side * (gap + 3), PY - 33],
      [PX + side * 6, PY - 18], [PX - side * 9, PY - 6]];
    poly(pts, grad(PX + side * (gap + 22), PY - 40, PX + side * (gap - 8), PY - 30, side > 0 ? 0.62 : 0.04, side > 0 ? 0.2 : 0.5), 3);
    path([pts[1], pts[2], pts[3], pts[4]].map(p => [p[0] - side * 4, p[1] + 2]), 0, 2);
    // 打ち込み用の歯
    const tx = PX + side * (gap - 7);
    rrect(tx - 3, PY - 46, 7, 9, 1, 0.55, 2);
    seg(tx - 1, PY - 44, tx - 1, PY - 40, 0, 1);
  }
  function eyelet(x, y, r, tilt) {
    ring(x, y, r, r * tilt, Math.max(3, r * 0.45), ball(x, y, r * 1.4, r * 1.4 * tilt, 0, 0.75), 2);
    path(oval(x, y, r - 2, r * tilt - 2, 3.4, 4.6, 8), 0, 2);
  }
  function scene(f, a) {
    let sq = 0;
    if (f >= 8 && f < 16) sq = (f - 8) / 8;
    else if (f >= 16 && f < 26) sq = 1;
    else if (f >= 26 && f < 36) sq = 1 - (f - 26) / 10;
    sq = sq * sq * (3 - 2 * sq);
    // ばね
    const w = 17 - sq * 7;
    const spring = [];
    for (let i = 0; i <= 8; i++) spring.push([PX - w + i * w / 4, 108 + (i % 2 ? -5 : 5)]);
    path(spring, 0, 2, 2);
    jaw(1, sq);
    arm(-1, sq);
    arm(1, sq);
    jaw(-1, sq);
    ell(PX, PY, 12, 12, ball(PX, PY, 15, 15, 0, 0.85), 3);
    ring(PX, PY, 7, 7, 2, 1, 0);
    seg(PX - 4, PY - 3, PX + 4, PY + 3, 1, 3);
    const gy = 22 + (sq > 0.9 ? 3 : 0) + Math.round(Math.sin(a * 2) * 1);
    eyelet(PX, gy + 4, 11, 0.72);
    eyelet(23, 58 + Math.sin(a) * 4, 11, 0.62);
    eyelet(134, 50 + Math.sin(a + 2) * 4, 10, 0.8);
    eyelet(129, 90 + Math.sin(a + 4) * 3, 9, 0.6);
    twinkle(f, 16, 92, 20, 7);
    twinkle(f, 20, 62, 22, 7);
    twinkle(f, 2, 29, 50, 6);
    twinkle(f, 30, 137, 46, 4);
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
return eyelet_punch_pliers_mono;
},
function(){
const moroccan_octagonal_table_mono = (() => {
  // 螺鈿の八角小机　12fps・48コマ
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

  const CX = 78, CY = 48, RX = 66, RY = 30;
  const V = i => [CX + Math.cos(i * TAU / 8 + TAU / 16) * RX, CY + Math.sin(i * TAU / 8 + TAU / 16) * RY];
  const wood = (base) => (x, y) => {
    const s = Math.sin(y * 0.9 + Math.sin(x * 0.11) * 2.4 + Math.sin(x * 0.037 + y * 0.05) * 3);
    return base + (s > 0.6 ? 0.22 : s < -0.75 ? -0.18 : 0);
  };
  function legs() {
    // 奥の脚
    poly([[50, 74], [60, 74], [58, 122], [51, 122]], 0.9, 2);
    poly([[96, 74], [106, 74], [105, 122], [98, 122]], 0.9, 2);
    // 透かしアーチの側板 3面
    const panel = (x0, x1, top, bot, tone) => {
      const w = x1 - x0, mid = (x0 + x1) / 2;
      const arch = [[x1 - 8, bot], [x1 - 8, top + 36]];
      const ay = top + 36;
      arch.push([x1 - 8, ay - 8], [x1 - 11, ay - 15], [mid + 4, ay - 19], [mid, ay - 26], [mid - 4, ay - 19], [x0 + 11, ay - 15], [x0 + 8, ay - 8], [x0 + 8, ay], [x0 + 8, bot]);
      poly([[x0, top], [x1, top], [x1, bot]].concat(arch, [[x0, bot]]), wood(tone), 3);
      path(arch.slice(1, -1), 0, 2);
      seg(x0 + 4, top + 16, x0 + 4, bot - 4, 0, 2);
      for (let y = top + 18; y < bot - 3; y += 9) ell(x0 + 4, y, 2, 2, 0, 1);
      if (w > 40) for (const sx of [-1, 1]) ell(mid + sx * (w / 2 - 13), top + 18, 2.5, 2.5, 0, 1);
    };
    panel(14, 45, 56, 130, 0.5);
    panel(111, 142, 56, 130, 0.92);
    panel(45, 111, 72, 142, 0.7);
  }
  function apron() {
    const faces = [[3, 2, 0.45], [2, 1, 0.62], [1, 0, 0.9]];
    for (const [i, j, t] of faces) {
      const p = V(i), q = V(j);
      poly([p, q, [q[0], q[1] + 14], [p[0], p[1] + 14]], wood(t), 3);
      seg(p[0] + 1, p[1] + 4, q[0] - 1, q[1] + 4, 0, 1);
      seg(p[0] + 1, p[1] + 11, q[0] - 1, q[1] + 11, 0, 1);
      const n = Math.max(2, Math.round((q[0] - p[0]) / 10));
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n;
        const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u + 7.5;
        poly([[x - 3, y], [x, y - 3], [x + 3, y], [x, y + 3]], 0, 1);
      }
    }
  }
  function top() {
    const pts = [0, 1, 2, 3, 4, 5, 6, 7].map(V);
    poly(pts, wood(0.66), 3);
    const at = (k) => pts.map(p => [CX + (p[0] - CX) * k, CY + (p[1] - CY) * k]);
    const loop = (k, t, w) => { const q = at(k); q.push(q[0]); path(q, t, w); };
    loop(0.9, 0, 2);
    loop(0.76, 1, 3);
    for (let i = 0; i < 16; i++) {
      const th = i * TAU / 16;
      ell(CX + Math.cos(th) * RX * 0.82, CY + Math.sin(th) * RY * 0.82, 1.6, 1.2, 0, 1);
    }
  }
  function star(f) {
    const pt = (r, i, n) => [CX + Math.cos(i * TAU / n) * RX * r, CY + Math.sin(i * TAU / n) * RY * r];
    // 貝光沢：回りながら模様が変わる
    const pearl = (seed) => (x, y) => {
      const th = Math.atan2((y - CY) / RY, (x - CX) / RX);
      const s = Math.sin(th * 2 - f / 48 * TAU * 2 + seed + Math.hypot(x - CX, (y - CY) * 2) * 0.12);
      return s > 0.55 ? 0 : s > 0 ? 0.14 : s > -0.5 ? 0.3 : 0.45;
    };
    const outer = [], inner = [];
    for (let i = 0; i < 16; i++) outer.push(pt(i % 2 ? 0.36 : 0.7, i, 16));
    for (let i = 0; i < 16; i++) inner.push(pt(i % 2 ? 0.2 : 0.4, i + 1, 16));
    poly(outer, pearl(0), 2);
    for (let i = 0; i < 16; i += 2) seg(CX, CY, outer[i][0], outer[i][1], 1, 1);
    poly(inner, pearl(2.5), 2);
    ell(CX, CY, 9, 5, 0.75, 2);
    ell(CX - 1, CY - 1, 4, 2, 0, 0);
  }
  function scene(f) {
    bake("legs", legs);
    bake("apron", apron);
    bake("top", top);
    star(f);
    twinkle(f, 0, 42, 40, 7);
    twinkle(f, 12, 88, 28, 6);
    twinkle(f, 24, 116, 52, 7);
    twinkle(f, 36, 66, 66, 5);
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
return moroccan_octagonal_table_mono;
},
function(){
const tape_echo_unit_mono = (() => {
  // テープエコー機　12fps・48コマ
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

  function cabinet() {
    // 持ち手
    path([[46, 34], [50, 23], [106, 23], [110, 34]], 0.3, 6, 3);
    path([[52, 22], [104, 22]], 0, 2);
    for (const x of [22, 118]) rrect(x, 126, 16, 12, 3, 0.8, 3);
    rrect(12, 32, 132, 97, 9, (x, y) => (hash(x, y) > 0.9 ? 0.6 : 1), 3);
    path([[17, 39], [21, 35], [135, 35]], 0, 2);
    path([[16, 42], [16, 118]], 0.5, 2);
    // テープ窓
    rrect(17, 40, 122, 54, 5, grad(17, 40, 139, 94, 0, 0.32), 2);
    path([[24, 46], [44, 46]], 0, 2);
    // 銀の操作盤
    rrect(17, 99, 122, 24, 3, grad(17, 99, 17, 123, 0, 0.5), 2);
    for (let x = 19; x < 138; x += 3) seg(x, 101, x, 102, 0.6, 1);
  }
  function reel(cx, cy, r, ang) {
    ell(cx, cy, r, r, 1, 2);
    ring(cx, cy, r - 2, r - 2, 3, ball(cx, cy, r, r, 0, 0.6), 0);
    ell(cx, cy, r - 6, r - 6, 0.15, 1);
    for (let k = 0; k < 3; k++) {
      const a = ang + k * TAU / 3;
      ell(cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10), 3.6, 3.6, 1, 0);
    }
    ell(cx, cy, 4, 4, 0, 2);
    dot(cx, cy, 1);
  }
  function roller(x, y, ang) {
    ell(x, y, 6, 6, 0, 2);
    seg(x - Math.cos(ang) * 4, y - Math.sin(ang) * 4, x + Math.cos(ang) * 4, y + Math.sin(ang) * 4, 1, 2);
  }
  function scene(f, a) {
    bake("cabinet", cabinet);
    const loop = [[34, 77], [33, 56], [44, 47], [58, 48], [78, 55], [98, 48], [112, 47], [123, 56], [122, 77], [100, 86], [78, 79], [56, 86], [34, 77]];
    reel(45, 64, 17, a * 2);
    reel(111, 64, 17, a * 2 + 1);
    // 磁気テープ：白い目印が流れる
    path(loop, 1, 4);
    let d = 0;
    for (let i = 1; i < loop.length; i++) {
      const p = loop[i - 1], q = loop[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      for (let s = 0; s < L; s++) {
        if ((((Math.floor(d + s - f * 1.5) % 12) + 12) % 12) < 3) dot(p[0] + (q[0] - p[0]) * s / L, p[1] + (q[1] - p[1]) * s / L, 2);
      }
      d += L;
    }
    roller(78, 49, a * 4);
    roller(56, 80, -a * 4);
    roller(100, 80, -a * 4);
    rrect(72, 85, 13, 7, 2, 0.75, 2);
    // つまみ
    for (let i = 0; i < 4; i++) {
      const x = 29 + i * 20, ang = -2.2 + i * 0.8 + Math.sin(a + i) * 0.18;
      ell(x, 112, 8, 8, ball(x, 112, 10, 10, 0.5, 1), 2);
      seg(x, 112, x + Math.cos(ang) * 6, 112 + Math.sin(ang) * 6, 0, 2);
    }
    // メーター
    rrect(105, 106, 12, 12, 1, 1, 1);
    for (let k = 0; k < 4; k++) {
      const h = 2 + Math.round(4 + 4 * Math.sin(a * 3 + k * 1.7));
      rrect(106 + k * 3, 117 - h, 2, h, 0, 0, 0);
    }
    // ランプの脈動
    const p = 0.5 + 0.5 * Math.sin(a * 2);
    ell(129, 112, 6, 6, 1, 2);
    ell(129, 112, 2 + p * 3, 2 + p * 3, 0, 0);
    if (p > 0.55) {
      for (let k = 0; k < 8; k++) {
        const t = k * TAU / 8;
        seg(129 + Math.cos(t) * 8, 112 + Math.sin(t) * 8, 129 + Math.cos(t) * (9 + p * 3), 112 + Math.sin(t) * (9 + p * 3), 1, 1);
      }
    }
    twinkle(f, 10, 28, 45, 5);
    twinkle(f, 34, 126, 40, 5);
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
return tape_echo_unit_mono;
},
function(){
const catalase_potato_foam_mono = (() => {
  // じゃがいも酵素の泡　12fps・48コマ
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

  function bubble(x, y, r) {
    ell(x, y, r, r, ball(x, y, r * 1.25, r * 1.25, 0, 0.5), r > 4 ? 2 : 1);
    if (r > 4) path(oval(x, y, r - 2.5, r - 2.5, 3.5, 4.5, 6), 0, 2);
  }
  function tubeGlass() {
    const body = [[48, 34]].concat(oval(78, 114, 30, 28, Math.PI, 0, 20), [[108, 34]]);
    poly(body, (x, y) => (x > 101 ? 0.4 : x > 96 ? 0.2 : x < 53 ? 0.25 : 0), 3);
  }
  function liquid(f) {
    const s = [];
    for (let x = 51; x <= 105; x += 3) s.push([x, 64 + Math.sin(x * 0.16 + f / 48 * TAU * 2) * 2]);
    const poly1 = s.concat(oval(78, 114, 27, 25, 0, Math.PI, 20));
    poly(poly1, (x, y) => (x > 97 ? 0.55 : x < 56 ? 0.45 : 0.18 + clamp((y - 100) / 70) * 0.5), 0);
    path(s, 1, 2);
  }
  function potato() {
    const p = [[53, 117], [66, 101], [90, 104], [103, 119], [96, 133], [80, 139], [62, 133]];
    poly(p, grad(62, 104, 96, 138, 0.25, 0.75), 3);
    poly([[53, 117], [66, 101], [90, 104], [78, 118]], 0.07, 2);
    seg(78, 118, 80, 137, 1, 2);
    for (let i = 0; i < 22; i++) {
      const x = 60 + (i * 13) % 37, y = 107 + (i * 7) % 26;
      dot(x, y, 1); if (i % 3 === 0) dot(x + 1, y, 1);
    }
  }
  function glassFront() {
    seg(55, 40, 55, 112, 0, 3);
    seg(60, 46, 60, 62, 0, 2);
    path(oval(78, 114, 24, 22, 2.0, 2.9, 10), 0, 3);
    for (let y = 72; y <= 108; y += 9) seg(95, y, 104, y, 1, 2);
    for (let y = 76; y <= 104; y += 9) seg(100, y, 104, y, 1, 1);
    rrect(43, 30, 71, 9, 4, grad(43, 30, 113, 38, 0, 0.45), 3);
    seg(48, 32, 66, 32, 0, 2);
  }
  function scene(f, a) {
    bake("glass", tubeGlass);
    liquid(f);
    bake("potato", potato);
    // 立ち昇る泡
    for (let i = 0; i < 16; i++) {
      const t = ((f + i * 3) % 48) / 48;
      const x = 62 + (i * 19) % 34 + Math.sin(t * 9 + i) * 3;
      const y = 101 - t * 40;
      bubble(x, y, 1.6 + (i % 4) * 0.7 + t * 2.2);
    }
    bake("front", glassFront);
    // 口からあふれる泡
    const foam = [[55, 56, 9], [70, 59, 8], [87, 58, 9], [101, 55, 8], [62, 47, 11], [80, 48, 12], [96, 45, 10], [53, 36, 9], [71, 35, 13], [89, 34, 12], [105, 34, 9], [62, 24, 9], [80, 22, 11], [96, 23, 8], [44, 44, 6], [113, 47, 6]];
    foam.forEach((b, i) => {
      const w = Math.sin(a * 2 + i * 1.9);
      bubble(b[0] + Math.cos(a * 2 + i) * 1.2, b[1] - w * 2, b[2] + w * 1.1);
    });
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 48) / 48;
      const side = i % 2 ? 1 : -1;
      bubble(78 + side * (34 + t * 12 + (i % 3) * 3), 34 - Math.sin(t * Math.PI) * 18 + t * 14, 3.6 * Math.sin(t * Math.PI) + 0.5);
    }
    twinkle(f, 4, 66, 30, 6);
    twinkle(f, 28, 94, 42, 6);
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
return catalase_potato_foam_mono;
},
function(){
const orchard_fruit_picker_mono = (() => {
  // 高枝果物採り　12fps・48コマ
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
  function group(fn, line) {
    const prev = g;
    const t = pool.pop() || new Uint8Array(N);
    g = t; fn(); g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; t[i] = 0; }
    pool.push(t);
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 濃淡（左上から光）
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return hi - (hi - lo) * Math.min(1, l * 1.25);
  };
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
    const ang = Math.sin(a) * 0.055;
    const c = Math.cos(ang), s = Math.sin(ang), ox = 24, oy = 140;
    const R = (x, y) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
    const P = pts => pts.map(p => R(p[0], p[1]));
    const p0 = R(21, 138), p1 = R(80, 84);
    // 木の柄
    seg(p0[0], p0[1], p1[0], p1[1], (x, y) => {
      const n = ((x - p0[0]) + (y - p0[1])) * 0.7071;
      const grain = Math.sin(n * 2.1 + Math.sin((x - y) * 0.13) * 2) > 0.55;
      return n > 1.8 ? 0.7 : n < -2.2 ? 0 : grain ? 0.75 : 0.2;
    }, 11, 3);
    for (let k = 0; k < 4; k++) {
      const u = 0.04 + k * 0.055;
      const x = p0[0] + (p1[0] - p0[0]) * u, y = p0[1] + (p1[1] - p0[1]) * u;
      seg(x - 4, y - 4, x + 4, y + 4, 1, 3);
    }
    // 奥の爪
    const prong = (pts, t) => { path(P(pts), t, 7, 3); path(P(pts.map(p => [p[0] - 1.5, p[1] - 1])), 0, 2); };
    prong([[90, 62], [81, 38], [88, 20], [99, 18]], 0.7);
    prong([[126, 62], [134, 38], [127, 20], [116, 19]], 0.75);
    // りんご
    const bounce = -Math.abs(Math.sin(a * 2)) * 7;
    const squash = Math.abs(Math.sin(a * 2)) < 0.3 ? 2 : 0;
    const A = R(108, 47 + bounce);
    const apple = () => {
      ell(A[0] - 7, A[1], 15 + squash, 20 - squash, 1, 0);
      ell(A[0] + 7, A[1], 15 + squash, 20 - squash, 1, 0);
    };
    group(apple, 3);
    ell(A[0], A[1], 20 + squash, 18 - squash, ball(A[0], A[1], 25, 24, 0, 0.85), 0);
    path(oval(A[0] - 4, A[1] - 2, 12, 12, 3.3, 4.5, 8), 0, 3);
    ell(A[0] - 10, A[1] + 2, 2, 2, 0, 0);
    path(oval(A[0], A[1] - 17 + squash, 6, 3, 0.4, 2.7, 8), 1, 2);
    path([[A[0], A[1] - 15 + squash], [A[0] + 2, A[1] - 25], [A[0] + 6, A[1] - 28]], 1, 3, 1);
    poly([[A[0] + 3, A[1] - 22], [A[0] + 12, A[1] - 29], [A[0] + 20, A[1] - 25], [A[0] + 12, A[1] - 19]], 0.5, 2);
    seg(A[0] + 4, A[1] - 22, A[0] + 17, A[1] - 25, 0, 1);
    // 布袋
    const sway = Math.sin(a * 2 - 0.9) * 3;
    const bag = [[86, 58], [128, 58], [129 + sway, 78], [122 + sway, 98], [109 + sway, 108], [96 + sway, 103], [87 + sway * 0.6, 86]];
    const weave = (x, y) => {
      const u = (x - R(108, 80)[0]) / 24;
      const d = u > 0.35 ? 0.42 : u < -0.6 ? 0.18 : 0;
      return ((x + y) % 5 === 0 && (x - y + 200) % 2 === 0) ? 1 : d;
    };
    poly(P(bag), weave, 3);
    path(P([[96, 64], [99, 82], [98 + sway, 98]]), 1, 1);
    path(P([[118, 64], [116, 84], [112 + sway, 100]]), 1, 1);
    path(P([[104, 72], [108, 86], [106 + sway, 96]]), 0.6, 2);
    path(P([[89, 65], [126, 65]]), 1, 1);
    for (let x = 91; x <= 124; x += 6) seg(...R(x, 62), ...R(x + 2, 62), 1, 2);
    // 手前の爪とかごの輪
    const hoop = P([[82, 55], [108, 60], [133, 55]]);
    path(hoop, 0.8, 8, 3);
    path(P([[84, 53], [108, 58], [131, 53]]), 0, 2);
    prong([[84, 58], [71, 45], [71, 29], [79, 25]], 0.6);
    prong([[130, 58], [143, 46], [144, 30], [136, 26]], 0.65);
    // 柄との金具
    const m0 = R(76, 87), m1 = R(95, 68);
    seg(m0[0], m0[1], m1[0], m1[1], tube(m0[0], m0[1], m1[0], m1[1], 8, 0.35, 1), 14, 3);
    for (const u of [0.25, 0.75]) ell(m0[0] + (m1[0] - m0[0]) * u, m0[1] + (m1[1] - m0[1]) * u, 2, 2, 0, 1);
    twinkle(f, 8, R(101, 40)[0], R(101, 40)[1], 6);
    twinkle(f, 32, 80, 32, 5);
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
return orchard_fruit_picker_mono;
},
function(){
const mon_star_origami_drake_mono = (() => {
  // 星図折り紙の竜　12fps・48コマ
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

  function stars(list) {
    for (let i = 0; i < list.length; i++) {
      const [x, y, big] = list[i];
      if (i) seg(list[i - 1][0], list[i - 1][1], x, y, (px, py) => ((px + py) % 3 ? 0 : 1), 1);
    }
    for (const [x, y, big] of list) {
      ell(x, y, big ? 2 : 1, big ? 2 : 1, 0, 0);
      if (big) { dot(x - 3, y, 2); dot(x + 3, y, 2); dot(x, y - 3, 2); dot(x, y + 3, 2); }
    }
  }
  function facet(p, t) {
    poly(p, t, 2);
    path(p.concat([p[0]]), 0, 1);
  }
  function wing(flap, far) {
    const k = far ? -1 : 1;
    const root = far ? [78, 76] : [88, 82];
    const tip = far ? [52 - flap * 8, 26 + flap * 34] : [134 + flap * 3, 22 + flap * 46];
    const mid = far ? [78 - flap * 3, 34 + flap * 22] : [106, 36 + flap * 30];
    const e1 = far ? [54, 56 + flap * 16] : [138 - flap * 2, 58 + flap * 28];
    const e2 = far ? [62, 62 + flap * 6] : [124, 70 + flap * 14];
    const e3 = far ? [66, 74] : [120, 92 + flap * 4];
    facet([root, mid, tip], far ? 0.5 : 0.62);
    facet([root, tip, e1, e2], far ? 0.8 : 0.9);
    facet([root, e2, e3], far ? 0.65 : 0.75);
    seg(root[0], root[1], tip[0], tip[1], 0, 2);
    if (!far) {
      stars([[root[0] + 8, root[1] - 8], [(root[0] + e1[0]) / 2 + 2, (root[1] + e1[1]) / 2 - 2, 1], [tip[0] - 8, tip[1] + 12]]);
      ell((root[0] + e3[0]) / 2 + 3, (root[1] + e3[1]) / 2 - 1, 1.5, 1.5, 0, 0);
    } else stars([[root[0] - 8, root[1] - 14], [mid[0] - 8, mid[1] + 6, 1]]);
  }
  function scene(f, a) {
    const flap = 0.5 - 0.5 * Math.cos(a * 2);
    const b = Math.round(Math.sin(a * 2 + 0.7) * 3);
    const Y = p => p.map(q => [q[0], q[1] + b]);
    group(() => wing(flap, true), 2);
    // 尾
    facet(Y([[96, 100], [128, 112], [112, 122]]), 0.85);
    facet(Y([[112, 122], [128, 112], [142, 96]]), 0.55);
    facet(Y([[142, 96], [132, 90], [147, 80], [146, 100]]), 0.18);
    // 脚
    facet(Y([[74, 106], [88, 108], [80, 134], [68, 134], [74, 126]]), 0.6);
    facet(Y([[92, 102], [110, 108], [108, 136], [95, 136], [100, 124]]), 0.88);
    for (const x of [68, 95]) for (let k = 0; k < 3; k++) facet(Y([[x + k * 4, 134], [x + k * 4 + 4, 134], [x + k * 4 - 1, 140]]), 0.05);
    // 胴
    facet(Y([[58, 78], [88, 82], [78, 112]]), 0.3);
    facet(Y([[88, 82], [110, 102], [78, 112]]), 0.8);
    facet(Y([[88, 82], [96, 100], [110, 102]]), 0.6);
    facet(Y([[58, 78], [78, 112], [62, 102]]), 0.06);
    for (let k = 0; k < 3; k++) seg(64 + k * 4, 88 + k * 7 + b, 76 + k * 3, 88 + k * 7 + b, 1, 1);
    // 首
    facet(Y([[48, 56], [62, 52], [58, 78]]), 0.55);
    facet(Y([[62, 52], [88, 82], [58, 78]]), 0.86);
    // 角
    facet(Y([[50, 34], [66, 12], [60, 38]]), 0.05);
    facet(Y([[60, 38], [80, 24], [66, 45]]), 0.3);
    // 頭
    facet(Y([[18, 57], [36, 36], [60, 34], [70, 46], [62, 60], [38, 66]]), 0.72);
    facet(Y([[18, 57], [36, 36], [46, 52]]), 0.42);
    facet(Y([[18, 57], [46, 56], [38, 66]]), 0.12);
    facet(Y([[60, 34], [70, 46], [62, 60]]), 0.9);
    ell(48, 47 + b, 7.5, 7.5, 0, 2);
    if (f === 30 || f === 31) seg(43, 48 + b, 53, 48 + b, 1, 3);
    else { ell(47, 48 + b, 4.5, 5.5, 1, 0); ell(45.5, 45.5 + b, 1.8, 1.8, 0, 0); }
    dot(24, 54 + b, 1); dot(25, 54 + b, 1); dot(24, 55 + b, 1);
    path(Y([[22, 60], [34, 60], [42, 57]]), 1, 1);
    stars(Y([[70, 84], [84, 92, 1], [92, 90], [100, 100]]));
    stars(Y([[56, 66], [66, 72, 1]]));
    group(() => wing(flap, false), 3);
    // 金星の粉
    for (let i = 0; i < 9; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const x = [24, 34, 130, 140, 48, 122, 20, 112, 56][i] + Math.sin(t * 6 + i) * 4;
      const y = [86, 108, 118, 66, 126, 132, 104, 16, 138][i] - t * 14 + 7;
      spark(x, y, 4.5 * Math.sin(t * Math.PI));
    }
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
return mon_star_origami_drake_mono;
},
function(){
const person_mosaic_tiler_mono = (() => {
  // モザイク職人　12fps・48コマ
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

  function torso() {
    poly([[30, 72], [44, 64], [76, 64], [90, 72], [94, 120], [26, 120]], grad(30, 66, 92, 110, 0.3, 0.65), 3);
    // 前掛け：市松の柄
    poly([[46, 70], [74, 70], [78, 86], [86, 90], [88, 122], [32, 122], [34, 90], [42, 86]], (x, y) => {
      const c = ((x >> 3) + (y >> 3)) & 1;
      return c ? 0.14 : (x % 4 === 0 && y % 4 === 0 ? 1 : 0);
    }, 2);
    seg(46, 70, 50, 62, 1, 3); seg(74, 70, 70, 62, 1, 3);
    rrect(46, 90, 28, 15, 3, 0.5, 2);
    seg(48, 93, 72, 93, 0, 1);
    seg(55, 90, 54, 82, 0, 3, 2); seg(64, 90, 66, 84, 0.5, 3, 2);
    // 首
    rrect(52, 56, 16, 12, 3, 0.18, 2);
  }
  function head(blink, tilt) {
    const x = 60 + tilt, y = 39;
    ell(x, y - 3, 27, 25, (px, py) => (Math.sin((px - py * 0.6) * 0.9) > 0.55 ? 0.35 : 0.85), 3);
    ell(x + 1, y + 5, 21, 20, ball(x + 1, y + 5, 30, 29, 0, 0.45), 2);
    ell(x - 22, y + 8, 4, 6, 0.12, 2);
    // 前髪と鉢巻き
    poly([[x - 24, y + 1], [x - 20, y - 18], [x, y - 25], [x + 20, y - 18], [x + 25, y - 2], [x + 16, y - 10], [x + 8, y - 6], [x + 2, y - 12], [x - 10, y - 7], [x - 18, y - 10]], (px, py) => (Math.sin((px + py) * 0.8) > 0.6 ? 0.4 : 0.9), 2);
    path([[x - 23, y - 9], [x - 10, y - 15], [x + 6, y - 16], [x + 23, y - 9]], 0, 5, 2);
    for (let k = -18; k <= 18; k += 6) ell(x + k, y - 14 + Math.abs(k) * 0.24, 1, 1, 1, 0);
    poly([[x - 24, y - 8], [x - 35, y - 13], [x - 33, y - 3]], 0.1, 2);
    for (const ex of [x - 7, x + 11]) {
      if (blink) path(oval(ex, y + 3, 4, 3, 3.4, 6.0, 6), 1, 2);
      else { ell(ex, y + 4, 2.6, 3.8, 1, 0); dot(ex - 1, y + 2, 2); dot(ex, y + 2, 2); }
      seg(ex - 4, y - 3, ex + 3, y - 4, 1, 2);
    }
    path([[x + 2, y + 7], [x + 4, y + 10], [x + 1, y + 11]], 1, 1);
    poly([[x - 5, y + 14], [x + 9, y + 14], [x + 7, y + 19], [x + 2, y + 21], [x - 3, y + 19]], 1, 0);
    seg(x - 2, y + 15, x + 6, y + 15, 0, 2);
    for (const bx of [x - 14, x + 17]) for (let k = -2; k <= 2; k++) { dot(bx + k * 2, y + 11, 1); dot(bx + k * 2 + 1, y + 13, 1); }
  }
  // 斜めに置いた星模様の板
  const B = (u, v) => [52 + u * 84 + v * 6 - u * 2, 92 + v * 46 + u * 2];
  function board() {
    poly([B(0, 0), B(1, 0), B(1, 1), B(0, 1)], 1, 3);
    poly([B(0, 1), B(1, 1), [B(1, 1)[0] - 1, B(1, 1)[1] + 6], [B(0, 1)[0] - 1, B(0, 1)[1] + 6]], 0.6, 3);
  }
  const STAR = ["...#...", "..#*#..", "##***##", ".#*+*#.", "##***##", "..#*#..", "...#..."];
  function tiles(f, placed, flash) {
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 7; i++) {
        const ch = STAR[j + 1][i];
        if (i === 3 && j === 0 && !placed) continue;
        const u0 = 0.03 + i * 0.135, v0 = 0.05 + j * 0.182;
        const q = [B(u0, v0), B(u0 + 0.115, v0), B(u0 + 0.115, v0 + 0.15), B(u0, v0 + 0.15)];
        let t = ch === "#" ? 0 : ch === "*" ? 0 : ch === "+" ? 0.5 : (i + j) % 2 ? 0.7 : 0.86;
        if (flash > 0 && Math.abs((i + j * 0.7) - flash) < 1.3) t = ch === "." ? 0.25 : 0;
        poly(q, t, 1);
        seg(q[0][0] + 2, q[0][1] + 2, q[0][0] + 5, q[0][1] + 2, 0, 1);
      }
    }
  }
  function scene(f, a) {
    const placed = f >= 16 && f < 42;
    const tilt = f >= 14 && f < 30 ? 1 : 0;
    bake("torso", torso);
    head(f >= 20 && f < 34, tilt);
    board();
    const flash = f >= 17 && f < 34 ? (f - 16) * 0.7 : 0;
    tiles(f, placed, flash);
    // 左手は板を支える
    path([[34, 78], [20, 100], [42, 112]], 0.45, 13, 3);
    ell(48, 113, 8, 7, ball(48, 113, 11, 10, 0, 0.45), 2);
    for (let k = 0; k < 3; k++) seg(49, 110 + k * 3, 55, 110 + k * 3, 1, 1);
    // 右手でタイルをはめ込む
    const slot = B(0.492, 0.125);
    let m;
    if (f < 16) m = clamp((f - 4) / 12);
    else if (f < 22) m = 1;
    else m = 1 - clamp((f - 22) / 14);
    m = m * m * (3 - 2 * m);
    const hx = 124 + (slot[0] + 6 - 124) * m, hy = 56 + (slot[1] - 7 - 56) * m;
    path([[82, 74], [(82 + hx) / 2 + 20, (74 + hy) / 2 + 8], [hx + 5, hy]], 0.45, 13, 3);
    if (!placed) {
      const tx = hx - 6, ty = hy + 7;
      poly([[tx - 5, ty - 3], [tx + 5, ty - 4], [tx + 6, ty + 4], [tx - 4, ty + 5]], 0.7, 2);
      seg(tx - 3, ty - 1, tx + 1, ty - 1, 0, 1);
    }
    ell(hx + 1, hy - 1, 8, 7, ball(hx + 1, hy - 1, 11, 10, 0, 0.45), 2);
    seg(hx - 3, hy - 2, hx - 6, hy + 5, 0.1, 4, 2);
    seg(hx + 2, hy, hx + 1, hy + 4, 1, 1);
    twinkle(f, 16, slot[0], slot[1] - 2, 10);
    twinkle(f, 20, 72, 108, 7);
    twinkle(f, 24, 126, 118, 7);
    twinkle(f, 28, 102, 128, 6);
    twinkle(f, 40, 132, 30, 7);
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
return person_mosaic_tiler_mono;
},
function(){
const ui_web_webhook_pulse_ring_mono = (() => {
  // 通知が広がるノードUI　12fps・48コマ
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
  // 濃淡（左上から光）
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return hi - (hi - lo) * Math.min(1, l * 1.25);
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

  const A = [78, 45], B = [43, 107], C = [113, 107];
  function link(p, q, f) {
    seg(p[0], p[1], q[0], q[1], 0.35, 9, 3);
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (let s = 0; s < L; s++) {
      if ((((Math.floor(s - f) % 8) + 8) % 8) < 4) {
        const x = p[0] + (q[0] - p[0]) * s / L, y = p[1] + (q[1] - p[1]) * s / L;
        dot(x, y, 2); dot(x + 1, y, 2); dot(x, y + 1, 2);
      }
    }
  }
  function node(p, r, style) {
    const [x, y] = p;
    ell(x, y, r, r, ball(x, y, r * 1.3, r * 1.3, 0, 0.6), 3);
    ring(x, y, r - 3, r - 3, 2, 1, 0);
    const k = r / 24;
    if (style === 0) {
      ell(x, y, r - 5, r - 5, ball(x, y, r, r, 0.55, 1), 0);
      poly([[x + 3 * k, y - 15 * k], [x - 9 * k, y + 2 * k], [x - 1 * k, y + 2 * k], [x - 4 * k, y + 15 * k], [x + 10 * k, y - 4 * k], [x + 2 * k, y - 4 * k], [x + 7 * k, y - 15 * k]], 0, 2);
    } else if (style === 1) {
      ell(x, y, r - 5, r - 5, (px, py) => ((px + py) % 4 < 2 ? 1 : 0), 0);
      group(() => {
        poly([[x - 10 * k, y + 6 * k], [x - 7 * k, y + 2 * k], [x - 6 * k, y - 7 * k], [x, y - 11 * k], [x + 6 * k, y - 7 * k], [x + 7 * k, y + 2 * k], [x + 10 * k, y + 6 * k]], 0, 0);
        ell(x, y - 11 * k, 2.5 * k, 2.5 * k, 0, 0);
        ell(x, y + 11 * k, 3.5 * k, 3 * k, 0, 0);
      }, 3);
    } else {
      ell(x, y, r - 5, r - 5, 0.14, 0);
      path([[x - 10 * k, y], [x - 3 * k, y + 8 * k], [x + 11 * k, y - 8 * k]], 1, 7 * k);
      path([[x - 10 * k, y], [x - 3 * k, y + 8 * k], [x + 11 * k, y - 8 * k]], 0, 2 * k);
    }
    path(oval(x, y, r - 2, r - 2, 3.4, 4.5, 8), 0, 2);
  }
  function wave(p, t) {
    if (t <= 0 || t >= 1) return;
    const r = 22 + t * 10;
    for (let i = 0; i < 2; i++) {
      const rr = r - i * 7;
      if (rr < 24) continue;
      const w = 4 - t * 2.5;
      ring(p[0], p[1], rr, rr, Math.max(1.6, w), t > 0.6 ? (x, y) => ((x + y) % 2 ? 1 : 0) : 1, 0);
    }
  }
  function scene(f) {
    link(A, B, f);
    link(A, C, f);
    link(B, C, f);
    const travel = clamp((f - 6) / 16);
    const arrive = (f - 22) / 20;
    wave(A, (f - 2) / 16);
    wave(B, arrive);
    wave(C, arrive);
    const pop = (d) => (d >= 0 && d < 8 ? Math.round(Math.sin(d / 8 * Math.PI) * 4) : 0);
    node(A, 24 + pop(f - 2), 0);
    node(B, 23 + pop(f - 22), 1);
    node(C, 23 + pop(f - 22), 2);
    if (travel > 0 && travel < 1) {
      const e = travel * travel * (3 - 2 * travel);
      for (const q of [B, C]) {
        const list = [];
        for (let k = 3; k >= 0; k--) {
          const u = clamp(e - k * 0.07);
          list.push([A[0] + (q[0] - A[0]) * u, A[1] + (q[1] - A[1]) * u, 6.5 - k * 1.4]);
        }
        beads(list, 2);
        const h = list[3];
        ring(h[0], h[1], 11, 11, 1.5, 1, 0);
      }
    }
    twinkle(f, 2, 104, 28, 7);
    twinkle(f, 24, 20, 80, 6);
    twinkle(f, 26, 135, 80, 6);
    twinkle(f, 38, 78, 86, 6);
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
return ui_web_webhook_pulse_ring_mono;
},
function(){
const beach_lifeguard_chair_mono = (() => {
  // 浜の監視台　12fps・48コマ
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

  const plank = (x, y) => ((y + (x >> 4)) % 7 === 0 ? 0.6 : 0);
  function beam(x0, y0, x1, y1, w, t) {
    seg(x0, y0, x1, y1, t === undefined ? tube(x0, y0, x1, y1, w / 2, 0, 0.6) : t, w, 2);
  }
  function tower() {
    // 奥の脚と筋交い
    beam(62, 82, 52, 132, 6, 0.6);
    beam(94, 82, 104, 132, 6, 0.6);
    beam(56, 112, 104, 96, 4, 0.5);
    beam(100, 112, 52, 96, 4, 0.5);
    // 手前の脚
    beam(52, 82, 30, 139, 8);
    beam(104, 82, 126, 139, 8);
    // はしご
    beam(66, 84, 60, 139, 5);
    beam(90, 84, 96, 139, 5);
    for (let k = 0; k < 6; k++) {
      const y = 90 + k * 9, d = k * 1.0;
      beam(65 - d, y, 91 + d, y, 4, 0.04);
    }
    // 台座と座面
    rrect(38, 74, 80, 11, 2, plank, 3);
    seg(40, 82, 116, 82, 0.5, 3);
    rrect(56, 50, 44, 23, 4, (x, y) => (x % 8 === 0 ? 1 : x % 8 === 1 ? 0 : 0.1), 3);
    rrect(52, 66, 52, 7, 3, 0.3, 2);
    // 手すり
    for (const x of [43, 113]) beam(x, 74, x, 58, 5);
    beam(40, 59, 60, 59, 4, 0.1);
    beam(96, 59, 116, 59, 4, 0.1);
  }
  function sand(f) {
    poly([[16, 140], [32, 132], [60, 137], [96, 133], [128, 137], [142, 141], [130, 144], [28, 144]], (x, y) => (hash(x, y) > 0.82 ? 1 : y > 141 ? 0.3 : 0.08), 2);
  }
  function buoy(cx, cy, r) {
    ell(cx, cy, r, r, (x, y) => {
      const th = Math.atan2(y - cy, x - cx);
      const band = Math.floor((th + TAU + 0.4) / (TAU / 8)) % 2;
      const d = Math.hypot(x - cx + 3, y - cy + 4) / (r * 1.6);
      return band ? 0.75 + d * 0.3 : d * 0.35;
    }, 3);
    ell(cx, cy, r * 0.46, r * 0.46, 1, 0);
    ell(cx, cy, r * 0.46 - 2, r * 0.46 - 2, 0.55, 0);
    path(oval(cx, cy, r - 3, r - 3, 3.5, 4.5, 8), 0, 2);
  }
  function umbrella(a) {
    const sw = Math.sin(a) * 3.5, puff = Math.sin(a * 2) * 2.5;
    beam(100, 66, 82 + sw, 24, 4, 0.3);
    const top = [80 + sw * 1.4, 17];
    const rim = [];
    for (let i = 0; i <= 6; i++) {
      const u = i / 6;
      rim.push([24 + u * 110 + sw, 46 - Math.sin(u * Math.PI) * 4 + (u - 0.5) * sw * 1.6]);
    }
    const dome = [];
    for (let i = 0; i <= 6; i++) {
      const p = rim[i], c = [top[0] + (p[0] - top[0]) * 0.62, top[1] + (p[1] - top[1]) * 0.3 - puff * Math.sin(i / 6 * Math.PI)];
      dome.push(bez(top, c, [p[0], p[1] - 14], p, 10));
    }
    for (let i = 0; i < 6; i++) {
      const hem = bez(rim[i], [rim[i][0] + 6, rim[i][1] + 7 + puff], [rim[i + 1][0] - 6, rim[i + 1][1] + 7 + puff], rim[i + 1], 8);
      const shade = i % 2 ? grad(30, 15, 130, 50, 0, 0.4) : grad(30, 15, 130, 50, 0.6, 0.95);
      poly(dome[i].concat(hem.slice(1), dome[i + 1].slice().reverse()), shade, 2);
    }
    path(dome[2].slice(2, 9), 0, 2);
    ell(top[0], top[1] - 2, 4, 3, 0.2, 2);
  }
  function scene(f, a) {
    sand(f);
    bake("tower", tower);
    buoy(116, 100, 17);
    seg(112, 80, 115, 85, 1, 3);
    umbrella(a);
    // 潮風
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const x = 14 + t * 22, y = 68 + i * 18;
      const len = Math.sin(t * Math.PI) * 14;
      if (len > 3) path([[x, y], [x + len * 0.6, y - 2], [x + len, y]], 0, 2, 2);
    }
    twinkle(f, 6, 136, 22, 6);
    twinkle(f, 30, 24, 100, 6);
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
return beach_lifeguard_chair_mono;
}
]);
