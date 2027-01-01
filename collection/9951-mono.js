window.pixelBatch("9951-mono",[
function(){
const mat_ice_cube_block_mono = (() => {
  // 透き通る氷ブロック　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48;
  const TOP = [[78, 18], [84, 19], [129, 44], [131, 48], [126, 52], [83, 76], [78, 77], [73, 76], [30, 52], [25, 48], [27, 44], [72, 19]];
  const LEFT = [[25, 48], [73, 76], [78, 78], [78, 138], [72, 136], [28, 111], [24, 105]];
  const RIGHT = [[78, 78], [83, 76], [131, 48], [132, 105], [128, 111], [84, 136], [78, 138]];
  const OUTER = [[72, 19], [78, 17], [84, 19], [129, 44], [132, 49], [132, 105], [128, 111], [84, 136], [78, 139], [72, 136], [28, 111], [24, 105], [24, 49], [27, 44]];

  // 破線で透けて見える奥の稜線
  function ghost(x0, y0, x1, y1) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (i % 5 < 3) dot(x, y, K);
      dot(x, y + 1.6, W);
      dot(x, y + 2.6, W);
    }
  }

  function bubble(x, y, r) {
    ell(x, y, r, r, (X, Y) => (X - x + Y - y > r * 0.5 ? dz(X, Y, 0.4) : W), 1.2);
  }

  const puddle = bake(() => {
    ell(78, 129, 66, 15, (x, y) => {
      const r = Math.hypot((x - 78) / 66, (y - 129) / 15);
      if (r > 0.72 && r < 0.8 && x % 23 > 5) return K;
      return dz(x, y, 0.22 + clamp((y - 126) / 24) * 0.25);
    }, 2.2);
    path(bez([18, 131], [22, 136], [32, 139], [42, 140]), W);
  });

  const cube = bake(() => {
    poly(OUTER, W, 3);
    poly(TOP, (x, y) => {
      const s = (x - y * 1.7 + 300) % 46;
      if (s < 7) return dz(x, y, 0.16);
      if (s > 11 && s < 13) return dz(x, y, 0.3);
      return dz(x, y, clamp((x - 96) / 90) * 0.25);
    }, 0);
    poly(LEFT, (x, y) => {
      const s = (x + y * 0.62 + 300) % 38;
      const d = 0.16 + clamp((y - 70) / 70) * 0.28;
      return s < 8 ? dz(x, y, d * 0.3) : dz(x, y, d);
    }, 0);
    poly(RIGHT, (x, y) => {
      const s = (x + y * 0.62 + 300) % 38;
      const d = 0.44 + clamp((y - 60) / 80) * 0.24;
      return s < 7 ? dz(x, y, d * 0.4) : dz(x, y, d);
    }, 0);
    ghost(78, 24, 78, 74);
    ghost(74, 80, 30, 104);
    ghost(82, 80, 126, 104);
    // 手前の稜線と面取りの光
    for (const e of [[[26, 49], [76, 77]], [[80, 77], [130, 49]], [[78, 80], [78, 136]]]) {
      stroke(e, 5, W, 0);
      path(e, K);
    }
    path([[30, 47], [72, 23]], W);
    path([[28, 56], [28, 102]], W);
    path([[29, 56], [29, 96]], W);
    path([[81, 83], [81, 130]], W);
    path([[34, 107], [70, 129]], W);
    // 内部のひびと気泡
    stroke([[44, 72], [52, 84], [48, 92], [58, 104], [56, 112]], 2.4, W, 0.9);
    stroke([[52, 84], [62, 88], [66, 96]], 1.4, W, 0.9);
    stroke([[116, 70], [104, 82], [108, 90], [98, 102]], 1.8, W, 0.9);
    bubble(38, 90, 4);
    bubble(44, 101, 2.4);
    bubble(94, 112, 5);
    bubble(104, 104, 2.6);
    bubble(118, 88, 3.4);
    bubble(96, 38, 3);
    bubble(62, 52, 2.2);
  });
  const mask = bake(() => poly(OUTER, W, 0));

  // 六方に伸びる冷気の結晶
  function flake(x, y, r) {
    if (r < 2) return;
    const arms = [];
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI / 3 + Math.PI / 6;
      arms.push([[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]]);
    }
    for (const a of arms) stroke(a, 2.6, K, 0);
    for (const a of arms) path(a, W);
    dot(x, y, K);
  }

  function scene(f) {
    blit(puddle);
    blit(cube);
    const pos = -10 + f * 7;
    for (let y = 16; y < 140; y++) {
      for (let x = 24; x < 133; x++) {
        const i = y * S + x;
        if (!mask[i]) continue;
        const d = x + y * 0.75 - pos;
        if (d >= 0 && d < 10) g[i] = g[i] === K ? dz(x, y, 0.55) : W;
        else if (d >= 14 && d < 18) g[i] = g[i] === K ? dz(x, y, 0.55) : W;
        else if ((d >= -2 && d < 0) || (d >= 10 && d < 11.5)) g[i] = dz(x, y, 0.5);
      }
    }
    for (const [x, base, off, r] of [[18, 104, 0, 6], [140, 92, 16, 5], [20, 52, 30, 5], [132, 40, 38, 6], [38, 33, 12, 5]]) {
      const t = (f + off) % P;
      const size = r * Math.sin(Math.PI * t / P) * 1.15;
      flake(x + Math.round(2 * Math.sin(t * TAU / 24)), base - t * 0.5, Math.min(r, size));
    }
    twinkle(f, P, 4, 40, 44, 8);
    twinkle(f, P, 20, 114, 58, 9);
    twinkle(f, P, 34, 68, 120, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_ice_cube_block_mono;
},
function(){
const mat_star_dust_jar_mono = (() => {
  // 星砂の小瓶　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  const flat = d => (x, y) => dz(x, y, d);
  // 左上から光が当たる球面の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.6 * v + 0.66 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return dz(x, y, hi - (hi - lo) * l);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48;
  const CX = 75, CY = 92, R = 51;
  const surface = x => 82 + 4 * Math.sin(x * 0.085 + 1.2) + 2.5 * Math.sin(x * 0.21);

  function star(x, y, r, rot, tone) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = rot + i * TAU / 10, k = i % 2 ? r * 0.48 : r;
      pts.push([x + Math.sin(a) * k, y - Math.cos(a) * k]);
    }
    poly(pts, tone, 2.2);
  }

  const jar = bake(() => {
    poly([[59, 30], [91, 30], [91, 50], [59, 50]], W, 3);
    ell(CX, CY, R, R, W, 3);
    fill(60, 40, 90, 52, (x, y) => x >= 60 && x <= 90, W, 0);
    // 星の砂
    ell(CX, CY, R - 5, R - 5, (x, y) => {
      const top = surface(x);
      if (y < top) {
        const e = Math.hypot(x - CX, y - CY) / (R - 5);
        return e > 0.86 && x > CX ? dz(x, y, 0.3) : W;
      }
      if (y < top + 2) return K;
      if (y < top + 4) return dz(x, y, 0.12);
      const h = hash(x >> 1, y >> 1);
      if (h > 0.9) return W;
      if (h < 0.09) return K;
      const u = (x - CX) / R, v = (y - CY) / R;
      return dz(x, y, clamp(0.5 + (u * 0.5 + v * 0.7) * 0.42));
    }, 0);
    for (const [x, y, r, a] of [[57, 103, 11, 0.3], [89, 115, 12, -0.25], [76, 94, 7.5, 0.1], [101, 96, 8, 0.5], [62, 127, 8, -0.4], [108, 113, 6, 0], [41, 97, 6, -0.2]]) {
      star(x, y, r, a, ball(x - 1, y - 1, r, r, 0, 0.42));
    }
    // ガラスの反射
    const arc = [];
    for (let i = 0; i <= 14; i++) {
      const a = 2.5 + i * 0.1;
      arc.push([CX + Math.cos(a) * (R - 9), CY + Math.sin(a) * (R - 9)]);
    }
    stroke(arc, 4.5, W, 0.9);
    ell(CX + Math.cos(4.12) * (R - 10), CY + Math.sin(4.12) * (R - 10), 3, 3, W, 1);
    path(bez([115, 76], [121, 88], [121, 100], [115, 112]), W);
    // 口の縁とコルク
    poly([[55, 30], [58, 27], [92, 27], [95, 30], [95, 35], [92, 38], [58, 38], [55, 35]], (x, y) => (y < 31 ? W : y > 35 ? dz(x, y, 0.5) : x % 9 < 7 ? W : dz(x, y, 0.4)), 2.4);
    poly([[60, 11], [64, 9], [86, 9], [90, 11], [87, 26], [63, 26]], (x, y) => {
      if (y < 15) return hash(x, y) > 0.88 ? K : dz(x, y, 0.06);
      return hash(x >> 1, y >> 1) > 0.85 ? K : dz(x, y, 0.28 + clamp((x - 66) / 26) * 0.45);
    }, 2.4);
    path([[61, 15], [89, 15]], K);
    // リボンと星の飾り
    poly([[57, 40], [93, 40], [93, 47], [57, 47]], (x, y) => ((x - y + 200) % 6 < 2 ? K : dz(x, y, 0.2)), 2);
    const tie = (a, b, c, d) => stroke(bez(a, b, c, d), 4.4, (x, y) => dz(x, y, 0.22), 1.7);
    tie([91, 44], [98, 50], [96, 58], [101, 64]);
    tie([91, 45], [110, 48], [112, 54], [116, 60]);
    tie([91, 43], [104, 28], [116, 40], [93, 45]);
    tie([91, 43], [96, 30], [80, 30], [89, 42]);
    ell(92, 44, 4.5, 4.5, flat(0.5), 2);
  });

  const inside = bake(() => ell(CX, CY, R - 7, R - 7, W, 0));
  const charm = bake(() => {
    path([[116, 60], [124, 66], [126, 72]], K);
    star(126, 81, 10, 0, ball(124, 79, 10, 10, 0.02, 0.5));
    ell(126, 81, 2, 2, K, 0);
  });

  // 砂の中で瞬く小さな光
  const GLINTS = [[49, 111], [70, 109], [84, 101], [98, 124], [74, 132], [106, 104], [52, 92], [92, 89], [80, 122], [44, 118], [66, 91], [112, 92]];

  function scene(f) {
    blit(jar);
    blit(charm, 0, Math.sin(f * TAU / P) * 1.2);
    GLINTS.forEach(([x, y], i) => {
      const t = (f + i * 17) % 24;
      if (t < 8) spark(x, y, [2, 3, 4, 5, 4, 3, 2, 2][t]);
    });
    // 空きの部分に舞う星屑
    for (const [x, off, r] of [[55, 0, 4], [70, 13, 3], [97, 27, 4], [84, 38, 3]]) {
      const t = (f + off) % P;
      const y = 80 - t * 0.5, X = x + Math.round(3 * Math.sin(t * TAU / P * 2));
      if (!inside[Math.round(y) * S + X]) continue;
      const k = Math.sin(Math.PI * t / P);
      if (k < 0.35) dot(X, y, K);
      else {
        const s = k > 0.75 ? r : r - 1;
        stroke([[X - s, y], [X + s, y]], 1.6, K, 0);
        stroke([[X, y - s], [X, y + s]], 1.6, K, 0);
        dot(X, y, W);
      }
    }
    twinkle(f, P, 3, 36, 46, 9);
    twinkle(f, P, 19, 130, 40, 8);
    twinkle(f, P, 33, 22, 136, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_star_dust_jar_mono;
},
function(){
const inst_grand_mini_piano_mono = (() => {
  // 黒いミニピアノ　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 点列をなめらかにつなぐ曲線
  function spline(p, closed, n = 6) {
    const m = p.length, r = [];
    const at = i => (closed ? p[(i + m) % m] : p[Math.max(0, Math.min(m - 1, i))]);
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    if (!closed) r.push(p[m - 1]);
    return r;
  }
  const flat = d => (x, y) => dz(x, y, d);
  // 左上から光が当たる球面の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.6 * v + 0.66 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return dz(x, y, hi - (hi - lo) * l);
    };
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // ドット絵パターンを白ふち付きで置く
  function stamp(rows, x, y) {
    x = Math.round(x); y = Math.round(y);
    for (let pass = 0; pass < 3; pass++) {
      const e = [3, 2, 0][pass], c = [K, W, K][pass];
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== "#") continue;
          for (let b = -e; b <= e; b++) for (let a = -e; a <= e; a++) if (Math.abs(a) + Math.abs(b) <= e) dot(x + i + a, y + j + b, c);
        }
      });
    }
  }
  const NOTE1 = [
    ".....##....",
    ".....###...",
    ".....####..",
    ".....##.##.",
    ".....##..##",
    ".....##..##",
    ".....##.##.",
    ".....##....",
    ".....##....",
    ".#####.....",
    "######.....",
    "######.....",
    ".####......"
  ];
  const NOTE2 = [
    "....##########",
    "....##########",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    ".#####...#####",
    "######..######",
    "######..######",
    ".####....####."
  ];
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48;
  const KEYS = 14, KX = 23, KW = 7.2;

  // 黒い鏡面：黒地に斜めの映り込み
  function lacquer(x, y) {
    const s = (x - y * 0.7 + 300) % 52;
    if (s < 2) return W;
    if (s < 7) return dz(x, y, 0.72);
    return K;
  }

  function leg(x, y0, y1, w) {
    poly([[x - w, y0], [x + w, y0], [x + w * 0.6, y1 - 7], [x - w * 0.6, y1 - 7]], K, 2);
    path([[x - w + 2, y0 + 1], [x - w * 0.6 + 2, y1 - 9]], W);
    poly([[x - w * 0.8, y1 - 7], [x + w * 0.8, y1 - 7], [x + w * 0.8, y1 - 3], [x - w * 0.8, y1 - 3]], (X, Y) => (Y < y1 - 5 ? W : dz(X, Y, 0.5)), 2);
    ell(x, y1, 3.6, 3.6, ball(x, y1, 3.6, 3.6, 0.1, 0.9), 2);
  }

  const body = bake(() => {
    leg(94, 100, 130, 4.5);
    // 屋根(内側)
    const lid = spline([[22, 68], [21, 40], [25, 20], [40, 12], [62, 15], [80, 27], [92, 36], [112, 38], [128, 44], [132, 54], [124, 60], [80, 66], [40, 72]], true, 5);
    poly(lid, K, 3);
    path(spline([[26, 64], [25, 40], [29, 24], [41, 17], [60, 19], [77, 31], [91, 41], [111, 43], [125, 48], [127, 53]], false, 5), W);
    path(bez([31, 58], [31, 40], [36, 26], [50, 23]), W);
    path(bez([34, 58], [34, 44], [38, 32], [46, 28]), W);
    poly([[48, 54], [68, 30], [74, 34], [54, 58]], flat(0.76), 0);
    poly([[76, 54], [89, 40], [92, 42], [80, 56]], flat(0.8), 0);
    // 内部の金色の板と弦
    poly([[18, 82], [24, 68], [46, 62], [70, 64], [92, 57], [118, 61], [132, 70], [134, 82]], lacquer, 2.6);
    poly([[25, 80], [30, 71], [47, 66], [70, 68], [93, 61], [116, 65], [126, 72], [127, 80]], (x, y) => ((x + y * 2 + 300) % 6 < 2 ? K : dz(x, y, 0.14)), 1.4);
    for (const [x, y] of [[40, 73], [58, 72], [112, 72]]) ell(x, y, 3.2, 2.2, flat(0.62), 1.2);
    path([[30, 71], [47, 67], [70, 69], [93, 62], [116, 66]], W);
    // 突き上げ棒
    stroke([[100, 74], [113, 45]], 3.2, W, 1.8);
    path([[101, 74], [113, 47]], dz(1, 2, 0.5));
    // 鍵盤ぶた
    poly([[16, 80], [136, 80], [136, 92], [16, 92]], K, 2);
    path([[19, 82], [133, 82]], W);
    path([[19, 88], [133, 88]], dz(1, 2, 0.5));
    for (let x = 62; x <= 90; x += 4) dot(x, 85, W);
    leg(26, 112, 142, 6);
    leg(126, 112, 142, 6);
    // ペダル
    for (const x of [68, 82]) stroke([[x, 112], [x, 133]], 2.6, K, 1.4);
    poly([[64, 130], [86, 130], [86, 135], [64, 135]], K, 2);
    path([[67, 132], [83, 132]], W);
    for (const x of [70, 75, 80]) ell(x, 138, 1.8, 2.6, W, 1.6);
    // 手前の框
    poly([[14, 110], [138, 110], [136, 118], [16, 118]], K, 2);
    path([[18, 112], [134, 112]], W);
    path([[22, 115], [58, 115]], dz(1, 2, 0.5));
  });

  function keyboard(f) {
    const step = Math.floor(f * KEYS / P);
    const down = i => i === step || i === (step + 7) % KEYS;
    for (let i = 0; i < KEYS; i++) {
      const x0 = Math.round(KX + i * KW), x1 = Math.round(KX + (i + 1) * KW);
      const d = down(i) ? 3 : 0;
      for (let y = 92; y < 110; y++) {
        for (let x = x0; x < x1; x++) {
          let c = W;
          if (x === x0) c = K;
          else if (y >= 107 + d) c = dz(x, y, 0.4);
          else if (d && y > 100) c = dz(x, y, 0.5);
          dot(x, y, c);
        }
      }
    }
    for (let i = 1; i < KEYS; i++) {
      if (i % 7 === 3 || i % 7 === 0) continue;
      const x = Math.round(KX + i * KW);
      for (let y = 92; y < 101; y++) for (let a = -2; a <= 2; a++) dot(x + a, y, K);
      path([[x - 1, 93], [x - 1, 97]], W);
    }
    for (const x of [15, 124]) {
      const w = x < 60 ? 8 : 13;
      for (let y = 90; y < 112; y++) for (let a = 0; a <= w; a++) dot(x + a, y, K);
      path([[x + 2, 93], [x + 2, 108]], W);
    }
  }

  function scene(f) {
    blit(body);
    keyboard(f);
    // 屋根の下から昇る音の光
    for (const [x, off, note] of [[104, 0, NOTE1], [60, 24, NOTE2]]) {
      const t = (f + off) % P;
      const y = 52 - t * 0.9, X = x + Math.round(5 * Math.sin(t * TAU / 24)) + (note === NOTE1 ? t * 0.5 : t * 0.9);
      if (t < 40) stamp(note, X, Math.max(12, y));
      else spark(X + 6, Math.max(15, y), 6 - (t - 40) * 0.5);
    }
    twinkle(f, P, 6, 140, 74, 7);
    twinkle(f, P, 20, 34, 30, 8);
    twinkle(f, P, 34, 136, 22, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_grand_mini_piano_mono;
},
function(){
const inst_electric_bass_red_mono = (() => {
  // 赤いエレキベース　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  // 点列をなめらかにつなぐ曲線
  function spline(p, closed, n = 6) {
    const m = p.length, r = [];
    const at = i => (closed ? p[(i + m) % m] : p[Math.max(0, Math.min(m - 1, i))]);
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    if (!closed) r.push(p[m - 1]);
    return r;
  }
  // 左上から光が当たる球面の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.6 * v + 0.66 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return dz(x, y, hi - (hi - lo) * l);
    };
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // ドット絵パターンを白ふち付きで置く
  function stamp(rows, x, y) {
    x = Math.round(x); y = Math.round(y);
    for (let pass = 0; pass < 3; pass++) {
      const e = [3, 2, 0][pass], c = [K, W, K][pass];
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== "#") continue;
          for (let b = -e; b <= e; b++) for (let a = -e; a <= e; a++) if (Math.abs(a) + Math.abs(b) <= e) dot(x + i + a, y + j + b, c);
        }
      });
    }
  }
  const NOTE1 = [
    ".....##....",
    ".....###...",
    ".....####..",
    ".....##.##.",
    ".....##..##",
    ".....##..##",
    ".....##.##.",
    ".....##....",
    ".....##....",
    ".#####.....",
    "######.....",
    "######.....",
    ".####......"
  ];
  const NOTE2 = [
    "....##########",
    "....##########",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    ".#####...#####",
    "######..######",
    "######..######",
    ".####....####."
  ];
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48;
  // u: ブリッジ側からネック先端へ / v: 右下が正
  const C = 0.682, OX = 28, OY = 133;
  const at = (u, v) => [OX + (u + v) * C, OY + (v - u) * C];
  const uOf = (x, y) => (x - OX - y + OY) / (2 * C);
  const vOf = (x, y) => (x - OX + y - OY) / (2 * C);
  const map = pts => pts.map(q => at(q[0], q[1]));

  // 赤い塗装：濃い網点に艶の帯
  function red(x, y) {
    const v = vOf(x, y);
    if (v > -23 && v < -20) return dz(x, y, 0.4);
    return dz(x, y, clamp(0.76 + v / 110));
  }

  function body() {
    const shell = spline(map([[2, -4], [5, -20], [17, -30], [31, -28], [41, -19], [52, -21], [66, -30], [77, -26], [68, -17], [60, -8], [60, 8], [68, 12], [72, 20], [62, 23], [48, 19], [40, 22], [28, 31], [13, 29], [4, 17]]), true, 5);
    poly(shell, red, 3.2);
    path(spline(map([[7, -18], [17, -26], [30, -24], [41, -15], [53, -18], [66, -26], [72, -25]]), false, 6), W);
    path(spline(map([[8, -17], [17, -24], [29, -22]]), false, 6), W);
    const guard = spline(map([[20, -13], [31, -16], [42, -11], [54, -14], [61, -7], [59, 9], [51, 13], [40, 11], [26, 14], [19, 9]]), true, 5);
    poly(guard, (x, y) => dz(x, y, clamp(vOf(x, y) / 60) * 0.4), 2);
    // ピックアップとブリッジ
    for (const u of [29, 45]) {
      poly(map([[u, -10], [u + 7, -10], [u + 7, 10], [u, 10]]), K, 1);
      for (const v of [-6, -2, 2, 6]) ell(...at(u + 3.5, v), 1.2, 1.2, W, 0);
    }
    poly(map([[10, -10], [19, -10], [19, 10], [10, 10]]), (x, y) => ((x - y) % 4 === 0 ? K : W), 2);
    for (const [u, v] of [[15, 20], [25, 23], [35, 17]]) {
      const c = at(u, v);
      ell(c[0], c[1], 4.6, 4.6, ball(c[0], c[1], 4.6, 4.6, 0, 0.8), 2);
      path([c, [c[0] - 2, c[1] - 3]], K);
    }
  }

  const base = bake(() => {
    body();
    poly(map([[58, -7], [134, -5.6], [134, 5.6], [58, 7]]), (x, y) => {
      const u = uOf(x, y);
      return dz(x, y, u % 13 < 2 ? 0.7 : 0.9);
    }, 2.4);
    for (let u = 64, gap = 9; u < 132; u += gap, gap *= 0.94) {
      stroke([at(u, -5.4), at(u, 5.4)], 1.7, W, 0);
    }
    for (const u of [81, 97, 110]) ell(...at(u, 0), 2.2, 2.2, W, 0.8);
    // ヘッドと糸巻き
    for (const u of [137, 144, 151, 158]) {
      stroke([at(u, -6), at(u - 1, -15)], 2.6, W, 1.4);
      const c = at(u - 1, -17);
      ell(c[0], c[1], 4.2, 3, ball(c[0], c[1], 4.2, 4.2, 0, 0.7), 1.8, -0.785);
    }
    poly(spline(map([[133, -6], [140, -10], [151, -9], [161, -11], [165, -5], [160, 2], [150, 3], [140, 7], [133, 6]]), true, 5), red, 2.8);
    path(map([[140, -6.5], [158, -7.5]]), W);
    stroke([at(134, -6), at(134, 6)], 2.4, W, 1);
  });

  function strings(f) {
    const ph = f * TAU / P;
    for (let s = 0; s < 4; s++) {
      const v = -4.5 + s * 3;
      const amp = (1.2 + 1.4 * Math.max(0, Math.sin(ph * 2 - s * 1.5))) * Math.sin(f * Math.PI / 2 + s * 1.9);
      for (let u = 15; u <= 134; u += 0.6) {
        const q = at(u, v + amp * Math.sin(Math.PI * (u - 15) / 119));
        const i = Math.round(q[1]) * S + Math.round(q[0]);
        dot(q[0], q[1], base[i] === K ? W : K);
      }
      const peg = at([137, 144, 151, 158][s], -5);
      path([at(134, v), peg], W);
    }
  }

  // ぷるんと広がる振動の線
  function waves(f) {
    const t = f % 12;
    if (t > 8) return;
    for (const side of [-1, 1]) {
      const v = side * (12 + t * 1.4);
      stroke(map([[84 - t, v - side * 2], [94, v + side * 1.5], [104 + t, v - side * 2]]), 2, K, t < 5 ? 0 : 0);
    }
  }

  function scene(f) {
    blit(base);
    strings(f);
    waves(f);
    const ph = f * TAU / P;
    stamp(NOTE1, 26 + Math.round(3 * Math.sin(ph)), 36 + Math.round(5 * Math.sin(ph * 2)));
    stamp(NOTE2, 112 + Math.round(3 * Math.sin(ph + 2)), 110 + Math.round(5 * Math.sin(ph * 2 + 2.5)));
    twinkle(f, P, 4, 32, 98, 8);
    twinkle(f, P, 18, 128, 38, 7);
    twinkle(f, P, 32, 72, 132, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_electric_bass_red_mono;
},
function(){
const inst_acoustic_cello_mono = (() => {
  // 小さなチェロ　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 点列をなめらかにつなぐ曲線
  function spline(p, closed, n = 6) {
    const m = p.length, r = [];
    const at = i => (closed ? p[(i + m) % m] : p[Math.max(0, Math.min(m - 1, i))]);
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    if (!closed) r.push(p[m - 1]);
    return r;
  }
  const flat = d => (x, y) => dz(x, y, d);
  // 左上から光が当たる球面の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.6 * v + 0.66 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return dz(x, y, hi - (hi - lo) * l);
    };
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // ドット絵パターンを白ふち付きで置く
  function stamp(rows, x, y) {
    x = Math.round(x); y = Math.round(y);
    for (let pass = 0; pass < 3; pass++) {
      const e = [3, 2, 0][pass], c = [K, W, K][pass];
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== "#") continue;
          for (let b = -e; b <= e; b++) for (let a = -e; a <= e; a++) if (Math.abs(a) + Math.abs(b) <= e) dot(x + i + a, y + j + b, c);
        }
      });
    }
  }
  const NOTE1 = [
    ".....##....",
    ".....###...",
    ".....####..",
    ".....##.##.",
    ".....##..##",
    ".....##..##",
    ".....##.##.",
    ".....##....",
    ".....##....",
    ".#####.....",
    "######.....",
    "######.....",
    ".####......"
  ];
  const NOTE2 = [
    "....##########",
    "....##########",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    ".#####...#####",
    "######..######",
    "######..######",
    ".####....####."
  ];
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48, CX = 74;
  const HALF = [[0, 56], [16, 57], [25, 65], [28, 76], [26, 86], [20, 91], [19, 98], [21, 105], [29, 108], [35, 117], [36, 126], [30, 135], [17, 140], [0, 141]];
  const outline = (k, dy = 0) => {
    const pts = HALF.map(q => [CX + q[0] * k, 100 + (q[1] - 100) * k + dy])
      .concat(HALF.slice(1, -1).reverse().map(q => [CX - q[0] * k, 100 + (q[1] - 100) * k + dy]));
    return spline(pts, true, 5);
  };

  // 飴色の表板：縦の木目と左上の艶
  function amber(x, y) {
    const u = (x - CX) / 35, v = (y - 100) / 42;
    const grain = (x - CX + Math.round(1.6 * Math.sin(y * 0.09 + x * 0.05)) + 200) % 7;
    const d = 0.25 + clamp((u * 0.6 + v * 0.5 + 0.2)) * 0.34;
    return dz(x, y, grain === 0 ? d + 0.34 : d);
  }

  function fHole(x, dir) {
    stroke(bez([x - dir * 3, 95], [x + dir * 5, 95], [x - dir * 5, 115], [x + dir * 3, 115]), 3, K, 0);
    ell(x - dir * 3, 96, 2.4, 2.4, K, 0);
    ell(x + dir * 3, 114, 2.4, 2.4, K, 0);
    path([[x - 3, 105], [x + 3, 105]], K);
  }

  function scroll() {
    ell(CX + 1, 20, 9, 9, ball(CX + 1, 20, 9, 9, 0.2, 0.9), 2.8);
    const spiral = [];
    for (let i = 0; i <= 26; i++) {
      const a = 1.9 - i * 0.36, r = 7.4 - i * 0.24;
      spiral.push([CX + 1 + Math.cos(a) * r * 0.95, 20 + Math.sin(a) * r * 0.95]);
    }
    path(spiral, W);
    ell(CX + 2, 20, 1.8, 1.8, W, 1);
  }

  const base = bake(() => {
    stroke([[CX, 138], [CX, 144]], 3.4, W, 1.8);
    // ネックと糸倉
    poly([[CX - 5.5, 24], [CX + 5.5, 24], [CX + 6.5, 62], [CX - 6.5, 62]], flat(0.6), 2.6);
    scroll();
    for (const [y, s] of [[30, -1], [35, 1], [41, -1], [46, 1]]) {
      stroke([[CX, y], [CX + s * 10, y]], 3.2, W, 1.6);
      ell(CX + s * 13, y, 3.6, 4.4, flat(0.72), 2);
      dot(CX + s * 12, y - 2, W);
    }
    poly(outline(1), flat(0.75), 3.2);
    poly(outline(0.86), amber, 0);
    const purf = outline(0.91);
    path(purf.concat([purf[0]]), K);
    path(bez([CX - 28, 120], [CX - 33, 111], [CX - 22, 108], [CX - 17, 103]), W);
    path(bez([CX - 19, 73], [CX - 21, 64], [CX - 14, 60], [CX - 7, 60]), W);
    fHole(CX - 16, -1);
    fHole(CX + 16, 1);
    // 指板
    poly([[CX - 4.5, 34], [CX + 4.5, 34], [CX + 7, 94], [CX - 7, 94]], K, 1.4);
    path([[CX - 5, 40], [CX - 7, 92]], W);
    // 緒止め板と駒
    poly([[CX - 8, 113], [CX + 8, 113], [CX + 4, 135], [CX - 4, 135]], K, 2);
    path([[CX - 6, 116], [CX - 3, 133]], W);
    poly([[CX - 10, 104], [CX + 10, 104], [CX + 11, 109], [CX + 6, 108], [CX + 4, 110], [CX - 4, 110], [CX - 6, 108], [CX - 11, 109]], W, 1.8);
  });

  function strings() {
    [-3.6, -1.2, 1.2, 3.6].forEach((o, i) => {
      for (let y = 28; y <= 116; y++) {
        const x = Math.round(CX + o * (1 + clamp((y - 30) / 80) * 0.35));
        const j = y * S + x;
        const dark = base[j] === K || (y > 34 && y < 94) || y >= 111;
        dot(x, y, dark ? W : i % 2 ? K : dz(x, y, 0.7));
      }
    });
  }

  // 弓は右手側の持ち手(frog)から左の先端へ
  function bow(shift) {
    const ang = -0.2, c = Math.cos(ang), s = Math.sin(ang);
    const pt = (a, b) => [76 + (a + shift) * c - b * s, 104 + (a + shift) * s + b * c];
    stroke([pt(-49, 3), pt(47, 3)], 2.4, W, 1.5);
    stroke(bez(pt(-52, 1), pt(-34, -8), pt(20, -8), pt(49, -3)), 3.4, K, 1);
    path(bez(pt(-49, -1), pt(-32, -8), pt(20, -8), pt(46, -4)), W);
    poly([pt(41, -6), pt(52, -6), pt(52, 6), pt(41, 6)], K, 1.6);
    ell(...pt(46.5, 0.5), 2.2, 2.2, W, 0);
    poly([pt(-53, -2), pt(-47, -1), pt(-47, 5), pt(-52, 4)], K, 1);
  }

  function scene(f) {
    const ph = f * TAU / P;
    blit(base);
    strings();
    bow(Math.round(Math.sin(ph * 2) * 11));
    stamp(NOTE1, 22 + Math.round(3 * Math.sin(ph)), 42 + Math.round(6 * Math.sin(ph * 2)));
    stamp(NOTE2, 112 + Math.round(3 * Math.sin(ph + 2)), 38 + Math.round(6 * Math.sin(ph * 2 + 2)));
    twinkle(f, P, 6, 52, 74, 7);
    twinkle(f, P, 22, 100, 128, 7);
    twinkle(f, P, 36, 91, 22, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_acoustic_cello_mono;
},
function(){
const inst_clarinet_black_mono = (() => {
  // 黒いクラリネット　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  const flat = d => (x, y) => dz(x, y, d);
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // ドット絵パターンを白ふち付きで置く
  function stamp(rows, x, y) {
    x = Math.round(x); y = Math.round(y);
    for (let pass = 0; pass < 3; pass++) {
      const e = [3, 2, 0][pass], c = [K, W, K][pass];
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== "#") continue;
          for (let b = -e; b <= e; b++) for (let a = -e; a <= e; a++) if (Math.abs(a) + Math.abs(b) <= e) dot(x + i + a, y + j + b, c);
        }
      });
    }
  }
  const NOTE1 = [
    ".....##....",
    ".....###...",
    ".....####..",
    ".....##.##.",
    ".....##..##",
    ".....##..##",
    ".....##.##.",
    ".....##....",
    ".....##....",
    ".#####.....",
    "######.....",
    "######.....",
    ".####......"
  ];
  const NOTE2 = [
    "....##########",
    "....##########",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    ".#####...#####",
    "######..######",
    "######..######",
    ".####....####."
  ];
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48;
  // u: ベル先端から吹き口へ / v: 右下が正
  const C = 0.7071, OX = 27, OY = 129;
  const at = (u, v) => [OX + (u + v) * C, OY + (v - u) * C];
  const uOf = (x, y) => (x - OX - y + OY) / (2 * C);
  const vOf = (x, y) => (x - OX + y - OY) / (2 * C);
  const map = pts => pts.map(q => at(q[0], q[1]));

  // 黒い管体：上側に二本の白い艶
  const wood = half => (x, y) => {
    const k = vOf(x, y) / half;
    if (k > -0.62 && k < -0.38) return W;
    if (k > -0.18 && k < -0.02) return dz(x, y, 0.75);
    if (k > 0.66) return dz(x, y, 0.88);
    return K;
  };
  // 銀の金属：帯状の光沢
  const silver = half => (x, y) => {
    const k = vOf(x, y) / half;
    if (k < -0.1) return W;
    if (k < 0.12) return dz(x, y, 0.6);
    if (k < 0.55) return dz(x, y, 0.16);
    return dz(x, y, 0.55);
  };

  function tube(u0, u1, h0, h1, tone, line) {
    poly(map([[u0, -h0], [u1, -h1], [u1, h1], [u0, h0]]), tone, line);
  }

  const base = bake(() => {
    // ベル
    const bell = bez([30, -9.5], [18, -10], [8, -13], [1, -20], 12).concat(bez([1, 20], [8, 13], [18, 10], [30, 9.5], 12));
    poly(map(bell), wood(16), 3);
    ell(...at(1, 0), 20.5, 7, silver(20), 2.4, Math.PI / 4);
    ell(...at(0.4, 0), 16, 4.4, K, 0, Math.PI / 4);
    ell(...at(1.4, 1.4), 11, 2.2, flat(0.75), 0, Math.PI / 4);
    tube(30, 93, 9.5, 9.5, wood(9.5), 2.8);
    tube(96, 139, 9, 9, wood(9), 2.8);
    tube(139, 153, 10.5, 10, wood(10.5), 2.8);
    poly(map([[153, -8], [161, -6], [167, -2.5], [168, 2], [163, 4.5], [153, 8]]), wood(8), 2.6);
    poly(map([[154, 4], [164, 2.5], [167, 3], [163, 6.5], [154, 8.5]]), (x, y) => dz(x, y, 0.22), 1.4);
    for (const [u, w, h] of [[29, 5, 11], [91, 6, 11.5], [138, 3.5, 11.5], [150, 3.5, 11]]) tube(u, u + w, h, h, silver(h), 1.8);
    tube(157, 159.5, 7, 6.5, silver(7), 1);
    // 連結棒
    for (const [u0, u1, v] of [[38, 86, 4.5], [100, 134, 4.5], [46, 74, 8.5], [108, 128, -9]]) {
      stroke([at(u0, v), at(u1, v)], 2, W, 1.1);
      for (const u of [u0, (u0 + u1) / 2, u1]) ell(...at(u, v), 1.8, 1.8, W, 1);
    }
    // キー
    for (const u of [42, 55, 68, 81, 104, 117, 129]) {
      stroke([at(u, -2), at(u - 2, 5)], 2.2, W, 1);
      ell(...at(u, -3), 5.2, 5.2, W, 1.8);
      const c = at(u, -3);
      ell(c[0] + 0.5, c[1] + 0.5, 2.6, 2.6, (x, y) => (x - c[0] + y - c[1] > 0 ? K : dz(x, y, 0.5)), 0);
    }
    for (const [u, v, du] of [[49, -14, -7], [74, -13, 6], [111, -13.5, -6], [134, 13, -8], [62, 13.5, -6]]) {
      stroke([at(u + du, v * 0.35), at(u, v)], 2.4, W, 1.3);
      ell(...at(u, v), 3.8, 2.6, silver(40), 1.6, -Math.PI / 4);
    }
  });

  function scene(f) {
    const ph = f * TAU / P;
    blit(base);
    // 管に沿って走る光
    const pos = f * 5 - 14;
    if (f < 38) {
      for (let i = 0; i < N; i++) {
        if (!base[i]) continue;
        const x = i % S, y = (i / S) | 0, u = uOf(x, y) + vOf(x, y) * 0.5;
        const d = u - pos;
        if (d >= 0 && d < 8) g[i] = base[i] === K ? (d > 1.5 && d < 6.5 ? dz(x, y, 0.25) : dz(x, y, 0.6)) : W;
        else if (d >= 11 && d < 13.5 && base[i] === K) g[i] = dz(x, y, 0.55);
      }
    }
    stamp(NOTE2, 24 + Math.round(3 * Math.sin(ph)), 36 + Math.round(6 * Math.sin(ph * 2)));
    stamp(NOTE1, 60 + Math.round(3 * Math.sin(ph + 4)), 16 + Math.round(3 * Math.sin(ph * 2 + 1)));
    stamp(NOTE1, 112 + Math.round(3 * Math.sin(ph + 2)), 100 + Math.round(6 * Math.sin(ph * 2 + 2.5)));
    twinkle(f, P, 5, 62, 88, 7);
    twinkle(f, P, 20, 112, 40, 7);
    twinkle(f, P, 34, 134, 24, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_clarinet_black_mono;
},
function(){
const inst_brass_trombone_mono = (() => {
  // 金のトロンボーン　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // ドット絵パターンを白ふち付きで置く
  function stamp(rows, x, y) {
    x = Math.round(x); y = Math.round(y);
    for (let pass = 0; pass < 3; pass++) {
      const e = [3, 2, 0][pass], c = [K, W, K][pass];
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== "#") continue;
          for (let b = -e; b <= e; b++) for (let a = -e; a <= e; a++) if (Math.abs(a) + Math.abs(b) <= e) dot(x + i + a, y + j + b, c);
        }
      });
    }
  }
  const NOTE1 = [
    ".....##....",
    ".....###...",
    ".....####..",
    ".....##.##.",
    ".....##..##",
    ".....##..##",
    ".....##.##.",
    ".....##....",
    ".....##....",
    ".#####.....",
    "######.....",
    "######.....",
    ".####......"
  ];
  const NOTE2 = [
    "....##########",
    "....##########",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    ".#####...#####",
    "######..######",
    "######..######",
    ".####....####."
  ];
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48;

  // 金色の管：中心線からの位置で上は白、下へ向けて網点と映り込み
  function pipe(pts, w) {
    stroke(pts, w, W, 2.4);
    const h = w / 2;
    const shift = (dx, dy) => pts.map(q => [q[0] + dx, q[1] + dy]);
    stroke(shift(h * 0.18, h * 0.46), Math.max(1.6, w * 0.4), (x, y) => dz(x, y, 0.5), 0);
    path(shift(h * 0.1, h * 0.12), dz(1, 2, 0.5));
    if (w > 6) path(shift(h * 0.28, h * 0.72), K);
  }

  function ring(x, y, h) {
    poly([[x - 2.5, y - h], [x + 2.5, y - h], [x + 2.5, y + h], [x - 2.5, y + h]], (X, Y) => (X < x ? W : dz(X, Y, Y > y ? 0.65 : 0.3)), 1.6);
  }

  function bell() {
    const top = bez([68, 49], [100, 48], [122, 43], [136, 28], 20);
    const bottom = bez([136, 82], [122, 67], [100, 62], [68, 61], 20);
    poly(top.concat(bottom), (x, y) => {
      const t = clamp((x - 68) / 68), half = 6 + 21 * t * t * t;
      const k = (y - 55) / half;
      if (k < -0.5) return W;
      if (k < -0.32) return dz(x, y, 0.35);
      if (k < 0.02) return W;
      if (k < 0.2) return dz(x, y, 0.75);
      if (k < 0.62) return dz(x, y, 0.28);
      return dz(x, y, 0.62);
    }, 3);
    ell(136, 55, 8.5, 28, (x, y) => (x < 134 ? dz(x, y, 0.2) : W), 2.8);
    ell(137, 55, 5, 23.5, (x, y) => dz(x, y, clamp(0.86 - (y - 40) / 60)), 1.2);
    ell(138.5, 58, 2, 8, K, 0);
  }

  const inner = bake(() => {
    // ベル後ろの曲げ管と内側のスライド
    const bend = [];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI / 2 + i * Math.PI / 16;
      bend.push([46 + Math.cos(a) * 20, 78 + Math.sin(a) * 23]);
    }
    pipe([[76, 101], [62, 101], [50, 101]].concat(bend), 9);
    pipe([[46, 55], [72, 55]], 10);
    bell();
    pipe([[18, 82], [104, 82]], 6);
    pipe([[60, 101], [106, 101]], 6);
    // 支柱
    stroke([[54, 57], [54, 82]], 4, W, 2);
    stroke([[70, 59], [70, 100]], 3.4, W, 1.8);
    path([[55, 60], [55, 80]], dz(1, 2, 0.5));
    ring(50, 55, 7);
    ring(62, 55, 7.5);
    // 吹き口
    poly([[11, 73], [16, 74], [19, 79], [27, 80], [27, 84], [19, 85], [16, 90], [11, 91]], (x, y) => (y < 82 ? W : dz(x, y, 0.5)), 2.4);
    path([[13, 76], [13, 88]], K);
  });

  function slide(ext) {
    const x1 = 112 + ext;
    const u = [[66 + ext, 82]];
    for (let i = 0; i <= 14; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 14;
      u.push([x1 + Math.cos(a) * 9.5, 91.5 + Math.sin(a) * 9.5]);
    }
    u.push([66 + ext, 101]);
    pipe(u, 8.6);
    ring(66 + ext, 82, 6);
    ring(66 + ext, 101, 6);
    stroke([[76 + ext, 85], [76 + ext, 98]], 3.4, W, 1.6);
    ell(x1 + 12, 91.5, 2.6, 4.4, W, 1.6);
  }

  function scene(f) {
    const ph = f * TAU / P;
    const ext = Math.round(9 - 9 * Math.cos(ph * 2));
    blit(inner);
    slide(ext);
    // 伸び縮みの勢い線
    const v = Math.sin(ph * 2);
    if (Math.abs(v) > 0.6) {
      const s = v > 0 ? 1 : -1, x = s > 0 ? 70 + ext : 98 + ext;
      stroke([[x, 112], [x - s * 14 * Math.abs(v), 112]], 2, K, 0);
      stroke([[x + s * 8, 119], [x + s * 8 - s * 12 * Math.abs(v), 119]], 2, K, 0);
    }
    stamp(NOTE1, 24 + Math.round(3 * Math.sin(ph)), 30 + Math.round(5 * Math.sin(ph * 2)));
    stamp(NOTE2, 54 + Math.round(3 * Math.sin(ph + 2)), 20 + Math.round(5 * Math.sin(ph * 2 + 2)));
    stamp(NOTE1, 94 + Math.round(3 * Math.sin(ph + 4)), 22 + Math.round(5 * Math.sin(ph * 2 + 4)));
    twinkle(f, P, 4, 128, 36, 9);
    twinkle(f, P, 20, 34, 112, 7);
    twinkle(f, P, 34, 86, 50, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_brass_trombone_mono;
},
function(){
const inst_wood_bongo_mono = (() => {
  // 木製ボンゴ太鼓　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  const flat = d => (x, y) => dz(x, y, d);
  // 左上から光が当たる球面の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.6 * v + 0.66 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return dz(x, y, hi - (hi - lo) * l);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // ドット絵パターンを白ふち付きで置く
  function stamp(rows, x, y) {
    x = Math.round(x); y = Math.round(y);
    for (let pass = 0; pass < 3; pass++) {
      const e = [3, 2, 0][pass], c = [K, W, K][pass];
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== "#") continue;
          for (let b = -e; b <= e; b++) for (let a = -e; a <= e; a++) if (Math.abs(a) + Math.abs(b) <= e) dot(x + i + a, y + j + b, c);
        }
      });
    }
  }
  const NOTE1 = [
    ".....##....",
    ".....###...",
    ".....####..",
    ".....##.##.",
    ".....##..##",
    ".....##..##",
    ".....##.##.",
    ".....##....",
    ".....##....",
    ".#####.....",
    "######.....",
    "######.....",
    ".####......"
  ];
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 24;

  function arc(cx, cy, rx, ry, a0, a1) {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return pts;
  }

  // 木胴の太鼓。top は打面の高さ、dip は叩かれた打面の沈み
  function drum(cx, top, rx, ry, h, dip) {
    const bx = rx * 0.8, by = top + h;
    const half = y => {
      const t = clamp((y - top) / h);
      return rx + (bx - rx) * t + Math.sin(Math.PI * t) * rx * 0.1;
    };
    const side = [];
    for (let i = 0; i <= 10; i++) { const y = top + h * i / 10; side.push([cx + half(y), y]); }
    const low = arc(cx, by, bx, ry * 0.65, 0, Math.PI);
    const left = side.map(q => [2 * cx - q[0], q[1]]).reverse();
    poly(side.concat(low, left), (x, y) => {
      const k = (x - cx) / half(y);
      const s = Math.asin(Math.max(-1, Math.min(1, k))) * 3.6 + 20.5;
      if (k > -0.66 && k < -0.46) return dz(x, y, 0.12);
      if (s % 1 < 0.08) return K;
      const d = 0.6 + k * 0.28;
      const grain = (y + Math.round(2.4 * Math.sin(x * 0.17 + Math.floor(s) * 2))) % 11;
      return dz(x, y, grain === 0 ? d + 0.3 : d);
    }, 3);
    // 下の金属帯
    const yb = top + h * 0.7;
    stroke(arc(cx, yb, half(yb), ry * 0.72, 0.04, Math.PI - 0.04), 6.4, (x, y) => (x - cx < -rx * 0.2 ? W : dz(x, y, 0.35)), 1.8);
    // 締めボルト
    for (const a of [2.12, 1.02]) {
      const x = cx + Math.cos(a) * rx * 0.97, y0 = top + Math.sin(a) * ry + 2, y1 = yb + Math.sin(a) * ry * 0.72;
      const xb = cx + Math.cos(a) * half(yb) * 0.99;
      stroke([[x, y0], [xb, y1]], 2.4, W, 1.5);
      ell(x, y0 + 5, 3, 2.4, W, 1.6);
      ell(xb, y1 + 2, 3.6, 3.2, ball(xb, y1 + 2, 3.6, 3.2, 0, 0.7), 1.8);
    }
    // リムと打面
    ell(cx, top + 3, rx + 2.5, ry + 1.5, flat(0.6), 2.6);
    ell(cx, top, rx + 2.5, ry + 1.5, (x, y) => (x < cx ? W : dz(x, y, 0.28)), 2);
    ell(cx, top + 0.5, rx - 2.5, ry - 2, (x, y) => {
      const r = Math.hypot((x - cx) / (rx - 2.5), (y - top - 0.5) / (ry - 2));
      const shade = y < top - ry * 0.4 ? 0.35 : 0;
      if (hash(x, y) > 0.965) return K;
      return dz(x, y, clamp((r - 0.62) * 0.7) + shade);
    }, 1.6);
    if (dip) {
      path(arc(cx, top + 2, rx * 0.5, ry * 0.42, 0, TAU), K);
      path(arc(cx, top + 2, rx * 0.22, ry * 0.18, 0, TAU), K);
    } else {
      ell(cx, top + 1, rx * 0.32, ry * 0.3, flat(0.22), 0);
    }
  }

  // 静止形と叩かれた形を先に描き、沈む分だけずらして重ねる
  const LEFT = [false, true].map(d => bake(() => drum(44, 70, 26, 9.5, 56, d)));
  const RIGHT = [false, true].map(d => bake(() => drum(105, 64, 36, 12.5, 68, d)));

  // 打面から広がる音の輪
  function waves(cx, cy, rx, t) {
    if (t > 9) return;
    for (let k = 0; k < 2; k++) {
      const r = t * 2.4 + k * 9;
      if (k === 1 && t < 2) continue;
      stroke(arc(cx, cy - 2, rx * 0.5 + r, 8 + r, -2.35, -0.8), t > 6 ? 1.6 : 2.6, K, 0);
    }
  }

  function hit(cx, y, rx) {
    for (const s of [-1, 1]) {
      stroke([[cx + s * (rx + 4), y - 4], [cx + s * (rx + 11), y - 9]], 2.4, K, 0);
      stroke([[cx + s * (rx + 6), y + 3], [cx + s * (rx + 13), y + 2]], 2.4, K, 0);
    }
  }

  function scene(f) {
    const push = t => (t < 5 ? [3, 3, 2, 1, 1][t] : 0);
    const left = f % P, right = (f + 12) % P;
    const a = push(left), b = push(right);
    // つなぎの木片
    poly([[62, 82 + (a + b) / 2], [82, 80 + (a + b) / 2], [82, 101 + (a + b) / 2], [62, 103 + (a + b) / 2]], (x, y) => (y % 6 === 0 ? K : dz(x, y, 0.55)), 2.8);
    blit(LEFT[a > 1 ? 1 : 0], 0, a);
    blit(RIGHT[b > 1 ? 1 : 0], 0, b);
    waves(44, 56, 26, left);
    waves(105, 48, 36, right);
    if (left < 3) hit(44, 66 + a, 20);
    if (right < 3) hit(105, 60, 27);
    const ph = f * TAU / P;
    stamp(NOTE1, 66 + Math.round(3 * Math.sin(ph)), 30 + Math.round(4 * Math.cos(ph)));
    twinkle(f, P, 4, 30, 100, 6);
    twinkle(f, P, 14, 88, 98, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_wood_bongo_mono;
},
function(){
const inst_bell_glockenspiel_mono = (() => {
  // 銀の鉄琴　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  // 左上から光が当たる球面の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.6 * v + 0.66 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return dz(x, y, hi - (hi - lo) * l);
    };
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48;
  const barX = i => 19 + i * 15;
  const barTop = i => 40 + i * 2.6;
  const barBottom = i => 118 - i * 2.2;

  // 青いケース
  const base = bake(() => {
    poly([[12, 128], [144, 110], [144, 121], [12, 141]], (x, y) => dz(x, y, 0.86), 2.8);
    path([[14, 133], [142, 114]], W);
    for (const x of [34, 122]) {
      const y = 134.5 - (x - 14) * 0.148;
      poly([[x - 5, y - 2], [x + 5, y - 3.4], [x + 5, y + 2.6], [x - 5, y + 4]], (X, Y) => (Y < y ? W : dz(X, Y, 0.45)), 1.6);
    }
    poly([[12, 34], [144, 54], [144, 110], [12, 128]], (x, y) => dz(x, y, 0.62), 3);
    path([[14, 38], [142, 57], [142, 107], [14, 124], [14, 38]], W);
    path([[15, 39], [141, 58]], W);
    // 音板を支える二本の桟
    for (const pts of [[[15, 52], [141, 66]], [[15, 108], [141, 100]]]) {
      stroke(pts, 6, K, 0);
      path(pts.map(q => [q[0], q[1] - 1]), dz(1, 2, 0.5));
    }
  });

  function bar(i, lift, flash) {
    const x = barX(i), t = barTop(i) - lift, b = barBottom(i) - lift;
    poly([[x, b - 2], [x + 11, b - 3.5], [x + 11, b + 2], [x, b + 3.5]], (X, Y) => dz(X, Y, 0.62), 2);
    poly([[x, t], [x + 2, t - 1.5], [x + 11, t], [x + 11, b - 3], [x, b - 1.5]], (X, Y) => {
      const u = X - x;
      if (flash) return u > 8 ? dz(X, Y, 0.2) : W;
      if (u < 4) return W;
      if (u < 5) return dz(X, Y, 0.5);
      if (u < 8) return dz(X, Y, 0.14 + clamp((Y - t) / (b - t)) * 0.2);
      return dz(X, Y, 0.55);
    }, 2);
    for (const y of [t + 7, b - 9]) {
      ell(x + 5.5, y, 2.4, 2.4, W, 1.4);
      path([[x + 4, y + 1], [x + 7, y - 1]], K);
    }
  }

  function mallet(hx, hy, tx, ty) {
    stroke([[hx, hy], [tx, ty]], 3.6, (x, y) => dz(x, y, 0.2), 2);
    path([[hx, hy - 1], [tx, ty - 1]], W);
    ell(hx, hy, 8.5, 8.5, ball(hx, hy, 8.5, 8.5, 0.28, 1), 2.6);
    ell(hx - 3, hy - 3, 2.2, 1.8, W, 0, -0.7);
  }

  function scene(f) {
    blit(base);
    const now = Math.floor(f / 6), t = f % 6;
    for (let i = 0; i < 8; i++) {
      const on = i === now;
      bar(i, on ? [1, 4, 4, 3, 2, 1][t] : 0, on && t > 0 && t < 4);
    }
    // 叩くバチは音板を左から右へ渡り、折り返しは手前を戻る
    const next = (now + 1) % 8;
    const k = clamp((t - 2) / 4);
    const x = barX(now) + 5.5 + (barX(next) - barX(now)) * k;
    const hop = [3, 0, 3, 9, 13, 9][t];
    const y = barBottom(now) + (barBottom(next) - barBottom(now)) * k - 22 - hop;
    mallet(22, 137, 66, 146);
    mallet(x, y, Math.min(140, x + 17), Math.min(146, y + 50));
    const cx = barX(now) + 5.5;
    if (t >= 1 && t <= 4) spark(cx - 1, barTop(now) - 4, [0, 7, 10, 8, 5][t]);
    if (t >= 1 && t <= 3) {
      for (const s of [-1, 1]) stroke([[cx + s * 7, barTop(now) - 10 - t], [cx + s * 11, barTop(now) - 15 - t * 1.5]], 2.2, K, 0);
    }
    twinkle(f, P, 12, 132, 36, 7);
    twinkle(f, P, 36, 30, 22, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_bell_glockenspiel_mono;
},
function(){
const inst_music_stand_sheet_mono = (() => {
  // 譜面台と楽譜　1-bit 12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const mk = new Uint8Array(N);
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d (0=白 1=黒) の網点
  const dz = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 印を付けた画素を塗り、外周に太さ line の黒線を引く
  function commit(list, tone, line) {
    if (line > 0) {
      const r = Math.ceil(line), rr = line * line + 0.5;
      for (const i of list) {
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b > rr) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of list) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c) g[i] = c;
      mk[i] = 0;
    }
  }
  function fill(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const list = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (hit(x, y)) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 3, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.3)); x <= xb; x++) { list.push(y * S + x); mk[y * S + x] = 1; }
      }
    }
    commit(list, tone, line);
  }
  function stroke(p, w, tone, line) {
    const h = w / 2, list = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const xa = Math.max(2, Math.floor(Math.min(ax, ax + dx) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(ax, ax + dx) + h));
      const ya = Math.max(2, Math.floor(Math.min(ay, ay + dy) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(ay, ay + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const j = y * S + x;
          if (mk[j]) continue;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
          const ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.1) { mk[j] = 1; list.push(j); }
        }
      }
    }
    commit(list, tone, line);
  }
  // 1px のくっきりした折れ線
  function path(p, c) {
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 点列をなめらかにつなぐ曲線
  function spline(p, closed, n = 6) {
    const m = p.length, r = [];
    const at = i => (closed ? p[(i + m) % m] : p[Math.max(0, Math.min(m - 1, i))]);
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n;
        r.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    if (!closed) r.push(p[m - 1]);
    return r;
  }
  // 左上から光が当たる球面の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.6 * v + 0.66 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return dz(x, y, hi - (hi - lo) * l);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 黒ふち付きの白い十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const e = Math.abs(i) < r * 0.5 ? 2 : 1;
      for (let j = -e; j <= e; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 0 : 1)) dot(x + i, y + j, W);
  }
  // 周期 P のうち at から10コマだけ瞬く
  function twinkle(f, P, at, x, y, R) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // ドット絵パターンを白ふち付きで置く
  function stamp(rows, x, y) {
    x = Math.round(x); y = Math.round(y);
    for (let pass = 0; pass < 3; pass++) {
      const e = [3, 2, 0][pass], c = [K, W, K][pass];
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== "#") continue;
          for (let b = -e; b <= e; b++) for (let a = -e; a <= e; a++) if (Math.abs(a) + Math.abs(b) <= e) dot(x + i + a, y + j + b, c);
        }
      });
    }
  }
  const NOTE1 = [
    ".....##....",
    ".....###...",
    ".....####..",
    ".....##.##.",
    ".....##..##",
    ".....##..##",
    ".....##.##.",
    ".....##....",
    ".....##....",
    ".#####.....",
    "######.....",
    "######.....",
    ".####......"
  ];
  const NOTE2 = [
    "....##########",
    "....##########",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    "....##......##",
    ".#####...#####",
    "######..######",
    "######..######",
    ".####....####."
  ];
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const r = g;
    g = prev;
    return r;
  }
  function blit(layer, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N; i++) {
      if (!layer[i]) continue;
      if (!dx && !dy) g[i] = layer[i];
      else dot(i % S + dx, ((i / S) | 0) + dy, layer[i]);
    }
  }

  const P = 48;
  const NOTES = [];

  // 五線と音符。slope はページの傾き
  function staff(x0, x1, y0, slope, seed) {
    for (let k = 0; k < 5; k++) path([[x0, y0 + k * 3], [x1, y0 + k * 3 + (x1 - x0) * slope]], k % 4 ? dz(1, 2, 0.5) : K);
    path([[x1, y0 + (x1 - x0) * slope], [x1, y0 + 12 + (x1 - x0) * slope]], K);
    for (let i = 0, x = x0 + 12; x < x1 - 4; i++, x += 10) {
      const step = Math.floor(hash(i + seed, seed * 7) * 8);
      const y = Math.round(y0 + 1.5 + step * 1.5 + (x - x0) * slope);
      ell(x, y, 2.6, 2, K, 0, -0.4);
      const up = step > 3;
      path([[x + (up ? 2 : -2), y], [x + (up ? 2 : -2), y + (up ? -10 : 10)]], K);
      if (i % 3 === seed % 3) path([[x + (up ? 2 : -2), y + (up ? -10 : 10)], [x + (up ? 6 : 2), y + (up ? -6 : 6)]], K);
      NOTES.push([x, y]);
    }
    // 音部記号
    const c = [x0 + 4, y0 + 6 + 4 * slope];
    path(bez([c[0], c[1] + 9], [c[0] + 2, c[1] - 2], [c[0] + 3, c[1] - 10], [c[0], c[1] - 9]), K);
    path(bez([c[0], c[1] - 9], [c[0] - 3, c[1] - 6], [c[0] + 6, c[1] - 1], [c[0] + 2, c[1] + 3]), K);
    path(bez([c[0] + 2, c[1] + 3], [c[0] - 4, c[1] + 6], [c[0] - 5, c[1] - 3], [c[0] + 1, c[1] - 2]), K);
    ell(c[0] - 0.5, c[1] + 9, 1.8, 1.8, K, 0);
  }

  function leg(x0, y0, x1, y1) {
    stroke([[x0, y0], [x1, y1]], 5, K, 1.6);
    path([[x0 - 1, y0], [x1 - 1, y1 - 2]], W);
    ell(x1, y1, 4.4, 3, K, 1.4);
    path([[x1 - 2, y1 - 1], [x1 + 1, y1 - 1]], W);
  }

  const base = bake(() => {
    // 三脚と支柱
    leg(76, 122, 36, 139);
    leg(80, 122, 120, 139);
    leg(78, 122, 78, 143);
    stroke([[57, 131], [78, 135], [99, 131]], 2.6, K, 1.4);
    stroke([[78, 90], [78, 124]], 6.4, K, 1.8);
    path([[76, 93], [76, 121]], W);
    for (const y of [103, 124]) {
      poly([[71, y - 4], [85, y - 4], [85, y + 3], [71, y + 3]], K, 1.8);
      path([[73, y - 2], [82, y - 2]], W);
    }
    ell(88, 103, 3.4, 3.4, ball(88, 103, 3.4, 3.4, 0, 0.8), 1.8);
    // 背板
    const desk = spline([[15, 29], [30, 20], [55, 17], [78, 13], [101, 17], [126, 20], [141, 29], [142, 58], [141, 86], [110, 89], [78, 90], [46, 89], [15, 86], [14, 58]], true, 4);
    poly(desk, K, 2);
    path(spline([[17, 60], [17, 32], [32, 23], [56, 20], [78, 16]], false, 6), W);
    // 楽譜の紙
    const page = (pts, shade) => poly(pts, shade, 2.2);
    page(bez([19, 27], [36, 20], [60, 22], [77, 29]).concat([[77, 83]], bez([77, 83], [60, 77], [38, 77], [20, 81])), (x, y) => dz(x, y, clamp((x - 66) / 16) * 0.4));
    page(bez([79, 29], [96, 22], [120, 20], [137, 27]).concat([[136, 81]], bez([136, 81], [118, 77], [96, 77], [79, 83])), (x, y) => dz(x, y, clamp((90 - x) / 16) * 0.35));
    [31, 47, 63].forEach((y, i) => {
      staff(24, 71, y, 0.02, i + 1);
      staff(85, 132, y + 1, -0.02, i + 5);
    });
    path([[78, 29], [78, 82]], K);
    // 受け皿
    poly([[14, 83], [142, 83], [139, 93], [17, 93]], K, 2.2);
    path([[17, 85], [139, 85]], W);
    path([[20, 90], [60, 90]], dz(1, 2, 0.5));
  });

  // そよ風でめくれる右ページの端
  function curl(k) {
    const s = 9 + k * 7;
    const a = [137 - s * 1.5, 24], b = [137, 27 + s * 1.5];
    poly([a, [139, 25 - k * 2], b], K, 0);
    const fold = [137 - s * 1.25 - k * 2, 27 + s * 1.2 + k * 2];
    poly(bez(a, [a[0] - 1, a[1] + 8], [fold[0] - 3, fold[1] - 5], fold, 10).concat(bez(fold, [fold[0] + 7, fold[1] + 3], [b[0] - 6, b[1] + 1], b, 10)), (x, y) => dz(x, y, clamp((x - y - (a[0] - a[1]) + 16) / 34) * 0.55), 2);
  }

  function scene(f) {
    const ph = f * TAU / P;
    blit(base);
    curl(0.5 - 0.5 * Math.cos(ph * 2));
    // 音符が順に光る
    const order = Math.floor(f / 4);
    const pick = NOTES[(order * 5) % NOTES.length];
    const t = f % 4;
    spark(pick[0], pick[1], [4, 7, 7, 5][t]);
    stamp(NOTE1, 20 + Math.round(3 * Math.sin(ph)), 104 + Math.round(6 * Math.sin(ph * 2)));
    stamp(NOTE2, 118 + Math.round(3 * Math.sin(ph + 2)), 106 + Math.round(6 * Math.sin(ph * 2 + 2.5)));
    twinkle(f, P, 8, 138, 16, 7);
    twinkle(f, P, 30, 18, 16, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_music_stand_sheet_mono;
}
]);
