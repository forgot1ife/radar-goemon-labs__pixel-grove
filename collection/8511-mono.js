window.pixelBatch("8511-mono",[
function(){
const bg_tea_drying_bamboo_terrace_mono = (() => {
  // 竹ざるに色とりどりの茶葉と花を干す山村景　1bit 12fps
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // n は黒の割合
  const dith = (n, x, y) => (n * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tn = n => (x, y) => dith(n, x, y);
  function put(x, y, c) { if (c && x >= 2 && y >= 2 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function commit(list, tone, line) {
    if (line > 0) {
      for (const i of list) mark[i] = 1;
      const r = Math.ceil(line), rr = line * line + 0.4;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - N] && mark[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b <= rr && !mark[i + b * N + a]) put(x + a, y + b, K);
          }
        }
      }
    }
    for (const i of list) {
      const c = typeof tone === "function" ? tone(i % N, (i / N) | 0) : tone;
      if (c) g[i] = c;
      mark[i] = 0;
    }
  }
  function finish() {
    const edge = [];
    for (let i = N; i < N * N - N; i++) if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) edge.push(i);
    for (const i of edge) g[i] = K;
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }
  function poly(p, tone, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(3, Math.round(lo)); y <= Math.min(N - 4, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x1 = Math.min(N - 4, Math.floor(xs[i + 1] + 0.35));
        for (let x = Math.max(3, Math.ceil(xs[i] - 0.35)); x <= x1; x++) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, list = [];
    for (let y = Math.max(3, Math.floor(cy - R)); y <= Math.min(N - 4, Math.ceil(cy + R)); y++) {
      for (let x = Math.max(3, Math.floor(cx - R)); x <= Math.min(N - 4, Math.ceil(cx + R)); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  function rect(x, y, w, h, tone, line = 0) {
    const list = [];
    x = Math.round(x); y = Math.round(y);
    for (let j = Math.max(3, y); j < Math.min(N - 3, y + h); j++) {
      for (let i = Math.max(3, x); i < Math.min(N - 3, x + w); i++) list.push(j * N + i);
    }
    commit(list, tone, line);
  }
  function ln(p, c, w = 1) {
    const o = (w - 1) / 2, cells = [];
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        if ((a - o) * (a - o) + (b - o) * (b - o) <= w * w / 4 + 0.3) cells.push([a - Math.floor(o), b - Math.floor(o)]);
      }
    }
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + dx * i / n), y = Math.round(y0 + dy * i / n);
        for (const q of cells) put(x + q[0], y + q[1], c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    ln(p, c, w);
  }
  // 左上から光が当たる球の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return dith(hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15), x, y);
    };
  }
  function hatch(dx, dy, gap, wd = 1, c = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < wd ? c : bg);
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function blit(layer) {
    for (let i = 0; i < N * N; i++) if (layer[i]) g[i] = layer[i];
  }

  // 竹ざる（中身 0:黒葉 1:唐辛子 2:刻み葉 3:花）
  const sieve = (x, y, rx, kind) => {
    const ry = rx * 0.62;
    ell(x, y, rx, ry, hatch(1, 1, 3), 1.5);
    const fill = [
      (i, j) => (noise(i, j) > 0.82 ? W : K),
      (i, j) => (((i + j * 2) % 5) < 2 ? K : W),
      (i, j) => dith(0.45, i, j),
      (i, j) => (((i % 4) === 1 && (j % 3) === 1) ? K : W)
    ][kind];
    ell(x, y, rx - 2.4, ry - 1.8, fill, 0);
    arc(x, y, rx - 2.4, ry - 1.8, 0, TAU, K);
  };
  const view = bake(() => {
    const clip = [[20, 13], [136, 13], [144, 21], [144, 137], [136, 145], [20, 145], [12, 137], [12, 21]];
    poly(clip, (x, y) => dith(clamp(0.2 - (y - 12) / 200), x, y), 3);
    // 雲と山
    for (const [cx, cy] of [[42, 28], [114, 36]]) {
      ell(cx, cy, 13, 5, W, 1); ell(cx + 9, cy + 2, 10, 4, W, 0); ell(cx - 2, cy - 4, 6, 4, W, 0);
    }
    poly([[12, 66], [36, 40], [62, 60], [92, 32], [120, 54], [144, 42], [144, 90], [12, 90]], (x, y) => dith(clamp(0.75 - (y - 32) / 120), x, y), 2);
    ln([[36, 40], [30, 52], [34, 50], [26, 62]], W);
    ln([[92, 32], [84, 46], [90, 44], [80, 56]], W);
    // 秋の林
    for (let i = 0; i < 30; i++) {
      const x = 17 + (i * 37) % 123, y = 60 + (i * 11) % 18;
      ell(x, y, 6, 5.5, ball(x, y, 6, 5.5, [0.05, 0.35, 0.6][i % 3], 0.95), 1);
    }
    // 斜面と石垣
    poly([[12, 78], [60, 78], [70, 96], [144, 100], [144, 136], [137, 144], [19, 144], [12, 136]], (x, y) => dith(noise(x >> 1, y >> 1) > 0.7 ? 0.85 : 0.6, x, y), 2);
    for (let y = 133; y < 143; y += 7) for (let x = 17 + (y % 2) * 6; x < 137; x += 13) rect(x, y, 10, 5, tn(0.12), 1);
    const house = (x0, x1, ry, base) => {
      rect(x0 + 6, ry + 20, x1 - x0 - 12, base - ry - 20, hatch(1, 0, 4), 2);
      for (let x = x0 + 13; x < x1 - 16; x += 18) { rect(x, ry + 25, 9, 9, W, 1.5); ln([[x + 4, ry + 25], [x + 4, ry + 33]], K); ln([[x, ry + 29], [x + 8, ry + 29]], K); }
      poly([[x0 + 8, ry], [x1 - 8, ry], [x1, ry + 22], [x0, ry + 22]], hatch(1, 0, 4, 2), 2.5);
      ln([[x0 + 9, ry + 1], [x1 - 9, ry + 1]], W, 2);
    };
    house(14, 74, 62, 97);
    sieve(30, 69, 10, 1); sieve(50, 69, 10, 3); sieve(40, 79, 10, 2); sieve(60, 79, 9, 0);
    house(78, 142, 70, 108);
    sieve(96, 77, 10, 0); sieve(118, 77, 10, 1); sieve(107, 87, 10, 3); sieve(128, 87, 9, 2);
    house(18, 106, 96, 130);
    sieve(36, 103, 11, 3); sieve(59, 103, 11, 1); sieve(82, 103, 11, 0);
    sieve(47, 112, 11, 2); sieve(70, 112, 11, 3); sieve(93, 112, 11, 1);
    ln([[106, 110], [142, 106]], K, 3); ln([[140, 106], [140, 136]], K, 3);
  });
  function art(f) {
    blit(view);
    // ひるがえる白布
    const top = [], bot = [];
    for (let i = 0; i <= 10; i++) {
      const x = 109 + i * 2.8, y = 111 - i * 0.3;
      const w = Math.sin(f * TAU / 16 - i * 0.65) * i * 0.6;
      top.push([x, y]); bot.push([x + w * 0.5, y + 22 + w]);
    }
    poly(top.concat(bot.reverse()), (x, y) => (Math.sin((x - 109) * 0.45 - f * TAU / 16) > 0.55 ? dith(0.35, x, y) : W), 2);
    ln([[110, 116], [136, 115]], K);
    // 山風
    for (const [x0, y, ph] of [[18, 48, 0], [62, 24, 24]]) {
      const x = x0 + ((f + ph) % 48) * 1.1;
      const p = [[x, y], [x + 10, y - 3], [x + 20, y], [x + 25, y - 4], [x + 21, y - 7]];
      ln(p, K, 4); ln(p, W, 2);
    }
    // 舞う落ち葉
    for (const [ph, y0] of [[0, 30], [16, 50], [32, 40]]) {
      const k = (f + ph) % 48;
      const x = 20 + k * 2.4, y = y0 + k * 0.7 + Math.sin(k * TAU / 12) * 4;
      const a = k * TAU / 16;
      ell(x, y, 4.5, 2.4, (px, py) => dith(0.55, px, py), 1.5, a);
      ln([[x - Math.cos(a) * 6, y - Math.sin(a) * 6], [x + Math.cos(a) * 3, y + Math.sin(a) * 3]], K);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return bg_tea_drying_bamboo_terrace_mono;
},
function(){
const sport_cricket_wickets_mono = (() => {
  // 三本の木杭と横木が立つクリケットの三柱門　1bit 12fps
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // n は黒の割合
  const dith = (n, x, y) => (n * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tn = n => (x, y) => dith(n, x, y);
  function put(x, y, c) { if (c && x >= 2 && y >= 2 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function commit(list, tone, line) {
    if (line > 0) {
      for (const i of list) mark[i] = 1;
      const r = Math.ceil(line), rr = line * line + 0.4;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - N] && mark[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b <= rr && !mark[i + b * N + a]) put(x + a, y + b, K);
          }
        }
      }
    }
    for (const i of list) {
      const c = typeof tone === "function" ? tone(i % N, (i / N) | 0) : tone;
      if (c) g[i] = c;
      mark[i] = 0;
    }
  }
  function finish() {
    const edge = [];
    for (let i = N; i < N * N - N; i++) if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) edge.push(i);
    for (const i of edge) g[i] = K;
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }
  function poly(p, tone, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(3, Math.round(lo)); y <= Math.min(N - 4, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x1 = Math.min(N - 4, Math.floor(xs[i + 1] + 0.35));
        for (let x = Math.max(3, Math.ceil(xs[i] - 0.35)); x <= x1; x++) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, list = [];
    for (let y = Math.max(3, Math.floor(cy - R)); y <= Math.min(N - 4, Math.ceil(cy + R)); y++) {
      for (let x = Math.max(3, Math.floor(cx - R)); x <= Math.min(N - 4, Math.ceil(cx + R)); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  // 太さ w の丸い折れ線
  function stroke(p, w, tone, line = 2) {
    const h = w / 2, list = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0, L = dx * dx + dy * dy || 1;
      const xa = Math.max(3, Math.floor(Math.min(x0, x0 + dx) - h)), xb = Math.min(N - 4, Math.ceil(Math.max(x0, x0 + dx) + h));
      const ya = Math.max(3, Math.floor(Math.min(y0, y0 + dy) - h)), yb = Math.min(N - 4, Math.ceil(Math.max(y0, y0 + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (mark[i]) continue;
          const t = clamp(((x - x0) * dx + (y - y0) * dy) / L), ex = x - x0 - t * dx, ey = y - y0 - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.2) { mark[i] = 1; list.push(i); }
        }
      }
    }
    for (const i of list) mark[i] = 0;
    commit(list, tone, line);
  }
  function rect(x, y, w, h, tone, line = 0) {
    const list = [];
    x = Math.round(x); y = Math.round(y);
    for (let j = Math.max(3, y); j < Math.min(N - 3, y + h); j++) {
      for (let i = Math.max(3, x); i < Math.min(N - 3, x + w); i++) list.push(j * N + i);
    }
    commit(list, tone, line);
  }
  function ln(p, c, w = 1) {
    const o = (w - 1) / 2, cells = [];
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        if ((a - o) * (a - o) + (b - o) * (b - o) <= w * w / 4 + 0.3) cells.push([a - Math.floor(o), b - Math.floor(o)]);
      }
    }
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + dx * i / n), y = Math.round(y0 + dy * i / n);
        for (const q of cells) put(x + q[0], y + q[1], c);
      }
    }
  }
  // 左上から光が当たる球の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return dith(hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15), x, y);
    };
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function blit(layer) {
    for (let i = 0; i < N * N; i++) if (layer[i]) g[i] = layer[i];
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const arms = (c, w) => {
      for (let i = -r; i <= r; i++) {
        for (let j = -w; j <= w; j++) { put(x + i, y + j, c); put(x + j, y + i, c); }
      }
    };
    arms(K, 1);
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    arms(W, 0);
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const field = bake(() => {
    poly([[21, 118], [135, 118], [142, 128], [135, 143], [21, 143], [14, 128]], (x, y) => dith(noise(x >> 1, y) > 0.6 ? 0.8 : 0.45, x, y), 3);
    poly([[40, 119], [116, 119], [124, 136], [32, 136]], tn(0.14), 1);
    ln([[26, 128], [130, 128]], W, 3); ln([[26, 130], [130, 130]], K);
    for (let i = 0; i < 24; i++) {
      const x = 16 + (i * 41) % 122, y = 139 + (i % 3);
      ln([[x - 2, y - 5], [x, y], [x + 2, y - 4]], i % 2 ? W : K);
    }
    for (const x of [58, 80, 102]) ell(x, 126, 9, 3, K, 0);
  });
  function art(f) {
    blit(field);
    const hit = f >= 14 && f < 40;
    const shake = f >= 14 && f < 24 ? Math.sin((f - 14) * 1.9) * (24 - f) * 0.45 : 0;
    // 三本の柱
    for (let k = 0; k < 3; k++) {
      const x = 58 + k * 22, s = shake * (k === 0 ? 1.4 : k === 1 ? 0.9 : 0.6);
      poly([[x - 5 + s, 52], [x + 5 + s, 52], [x + 5, 125], [x - 5, 125]], (px, py) => {
        const u = px - x - s * clamp((125 - py) / 73);
        return u > 1.5 ? dith(0.7, px, py) : u > -1 ? dith(0.22, px, py) : W;
      }, 2.5);
      ell(x + s, 52, 5, 2.2, W, 1.5);
      for (const y of [106, 112]) rect(Math.round(x - 5 + s * 0.2), y, 11, 3, K);
      ln([[x - 2 + s * 0.7, 62], [x - 2 + s * 0.2, 96]], K);
    }
    // 横木
    const bail = (x, y, a) => {
      const dx = Math.cos(a) * 9, dy = Math.sin(a) * 9;
      stroke([[x - dx, y - dy], [x + dx, y + dy]], 6, tn(0.18), 2);
      ell(x, y, 4, 4, ball(x, y, 4, 4, 0, 0.8), 1);
      ell(x - dx, y - dy, 1.8, 1.8, K, 0); ell(x + dx, y + dy, 1.8, 1.8, K, 0);
    };
    if (!hit) {
      const drop = f >= 40 ? Math.max(0, 43 - f) * 7 : 0;
      bail(69, 46 - drop, 0); bail(91, 46 - drop, 0);
    } else {
      const u = (f - 14) / 26;
      const y = 45 - Math.sin(u * Math.PI) * 21 + u * u * u * 66;
      bail(69 - u * 22, y, -u * 10); bail(91 + u * 40, y - Math.sin(u * Math.PI) * 4, u * 12);
    }
    // 赤い硬球
    let bx, by;
    if (f < 14) { bx = 30 + f * 1.7; by = 23 + f * 1.9; }
    else if (f < 30) { const u = (f - 14) / 16; bx = 52 - u * 24; by = 50 + u * u * 70 - Math.sin(u * Math.PI) * 14; }
    else { bx = 28; by = 120 - (f < 36 ? Math.sin((f - 30) / 6 * Math.PI) * 9 : 0); }
    if (f >= 40) { bx = 28 - (f - 40); by = 120 - (f - 40) * 12.1; }
    if (f < 14) for (let k = 1; k <= 3; k++) ln([[bx - k * 3 - 7, by - k * 2 - 4 + (k - 2) * 5], [bx - 9, by - 4 + (k - 2) * 5]], K, 2);
    ell(bx, by, 8.5, 8.5, ball(bx, by, 8.5, 8.5, 0.2, 1), 2.5);
    const a = f * 0.8, cx = Math.cos(a), cy = Math.sin(a);
    ln([[bx - cx * 7, by - cy * 7], [bx + cx * 7, by + cy * 7]], W, 2);
    for (let k = -4; k <= 4; k += 4) ln([[bx + cx * k + cy * 2.5, by + cy * k - cx * 2.5], [bx + cx * k - cy * 2.5, by + cy * k + cx * 2.5]], W);
    ell(bx - 3, by - 4, 1.5, 1.5, W, 0);
    if (f >= 14 && f < 19) {
      const r = 13 + (f - 14) * 3.5;
      for (let k = 0; k < 8; k++) {
        const t = k * TAU / 8 + 0.3;
        stroke([[55 + Math.cos(t) * r * 0.65, 54 + Math.sin(t) * r * 0.65], [55 + Math.cos(t) * r, 54 + Math.sin(t) * r]], 2.5, W, 1.5);
      }
    }
    twinkle(f, 2, 122, 66, 9);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return sport_cricket_wickets_mono;
},
function(){
const cloth_japanese_eboshi_hat_mono = (() => {
  // 漆黒の和紙に金紐が凛々しい平安の烏帽子　1bit 12fps
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // n は黒の割合
  const dith = (n, x, y) => (n * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tn = n => (x, y) => dith(n, x, y);
  function put(x, y, c) { if (c && x >= 2 && y >= 2 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function commit(list, tone, line) {
    if (line > 0) {
      for (const i of list) mark[i] = 1;
      const r = Math.ceil(line), rr = line * line + 0.4;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - N] && mark[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b <= rr && !mark[i + b * N + a]) put(x + a, y + b, K);
          }
        }
      }
    }
    for (const i of list) {
      const c = typeof tone === "function" ? tone(i % N, (i / N) | 0) : tone;
      if (c) g[i] = c;
      mark[i] = 0;
    }
  }
  function finish() {
    const edge = [];
    for (let i = N; i < N * N - N; i++) if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) edge.push(i);
    for (const i of edge) g[i] = K;
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }
  function poly(p, tone, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(3, Math.round(lo)); y <= Math.min(N - 4, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x1 = Math.min(N - 4, Math.floor(xs[i + 1] + 0.35));
        for (let x = Math.max(3, Math.ceil(xs[i] - 0.35)); x <= x1; x++) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, list = [];
    for (let y = Math.max(3, Math.floor(cy - R)); y <= Math.min(N - 4, Math.ceil(cy + R)); y++) {
      for (let x = Math.max(3, Math.floor(cx - R)); x <= Math.min(N - 4, Math.ceil(cx + R)); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  // 太さ w の丸い折れ線
  function stroke(p, w, tone, line = 2) {
    const h = w / 2, list = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0, L = dx * dx + dy * dy || 1;
      const xa = Math.max(3, Math.floor(Math.min(x0, x0 + dx) - h)), xb = Math.min(N - 4, Math.ceil(Math.max(x0, x0 + dx) + h));
      const ya = Math.max(3, Math.floor(Math.min(y0, y0 + dy) - h)), yb = Math.min(N - 4, Math.ceil(Math.max(y0, y0 + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (mark[i]) continue;
          const t = clamp(((x - x0) * dx + (y - y0) * dy) / L), ex = x - x0 - t * dx, ey = y - y0 - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.2) { mark[i] = 1; list.push(i); }
        }
      }
    }
    for (const i of list) mark[i] = 0;
    commit(list, tone, line);
  }
  function rect(x, y, w, h, tone, line = 0) {
    const list = [];
    x = Math.round(x); y = Math.round(y);
    for (let j = Math.max(3, y); j < Math.min(N - 3, y + h); j++) {
      for (let i = Math.max(3, x); i < Math.min(N - 3, x + w); i++) list.push(j * N + i);
    }
    commit(list, tone, line);
  }
  function ln(p, c, w = 1) {
    const o = (w - 1) / 2, cells = [];
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        if ((a - o) * (a - o) + (b - o) * (b - o) <= w * w / 4 + 0.3) cells.push([a - Math.floor(o), b - Math.floor(o)]);
      }
    }
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + dx * i / n), y = Math.round(y0 + dy * i / n);
        for (const q of cells) put(x + q[0], y + q[1], c);
      }
    }
  }
  // 左上から光が当たる球の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return dith(hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15), x, y);
    };
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function blit(layer) {
    for (let i = 0; i < N * N; i++) if (layer[i]) g[i] = layer[i];
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const arms = (c, w) => {
      for (let i = -r; i <= r; i++) {
        for (let j = -w; j <= w; j++) { put(x + i, y + j, c); put(x + j, y + i, c); }
      }
    };
    arms(K, 1);
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    arms(W, 0);
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const outline = [[43, 114], [45, 82], [49, 52], [58, 28], [71, 15], [90, 12], [106, 19], [112, 32], [108, 47], [105, 69], [110, 96], [113, 114]];
  const hat = bake(() => {
    poly(outline, K, 3);
    // シボの細かな点刻
    for (let y = 18; y < 106; y += 4) {
      for (let x = 46 + ((y >> 2) % 2) * 3; x < 112; x += 6) {
        const i = y * N + x;
        if (g[i] === K && g[i - 5] === K && g[i + 5] === K && g[i - 4 * N] === K && g[i + 4 * N] === K) {
          put(x, y, W);
          if (x > 56 && x < 80) put(x + 1, y - 1, W);
        }
      }
    }
    // 中央の折り目
    ln([[81, 20], [72, 44], [70, 72], [74, 100]], K, 5);
    ln([[84, 22], [75, 45], [73, 71], [77, 98]], W, 2);
    ln([[53, 68], [55, 48], [63, 29], [73, 20]], W, 2);
    for (let y = 30; y < 92; y++) if (y % 3) put(Math.round(101 - Math.sin((y - 30) * 0.05) * 2), y, W);
    // まねきと縁
    poly([[61, 89], [78, 99], [95, 89], [90, 104], [78, 108], [66, 104]], K, 2);
    ln([[61, 89], [78, 99], [95, 89]], W, 2);
    poly([[39, 111], [78, 117], [117, 111], [120, 124], [101, 131], [78, 133], [55, 131], [36, 124]], K, 3);
    ln([[41, 113], [60, 117], [78, 119], [98, 117], [115, 113]], W, 2);
    ln([[46, 125], [62, 128], [78, 129], [96, 128], [110, 125]], W);
    for (let x = 48; x < 112; x += 7) put(x, 123, W);
  });
  function art(f) {
    blit(hat);
    // 走る光沢
    const s = f * 4.4 - 40;
    for (let y = 18; y < 106; y++) {
      const x = Math.round(s + (100 - y) * 0.35 + 30);
      for (let k = 0; k < 7; k++) {
        const i = y * N + x + k;
        if (x + k > 44 && x + k < 112 && g[i] && g[i - 4] && g[i + 4] && ((x + k + y) & 1) === 0) g[i] = W;
      }
    }
    // 紫の掛け紐と房
    const purple = (x, y) => (((x + y) % 4) < 2 ? dith(0.75, x, y) : W);
    for (const d of [-1, 1]) {
      const sw = Math.sin(f * TAU / 24 + (d > 0 ? 0.9 : 0)) * 4.5;
      const ax = 78 + d * 36, ex = ax + d * 10 + sw;
      const p = [[78 + d * 18, 98], [ax - d * 3, 103], [ax + d * 7, 100]];
      for (let k = 1; k <= 8; k++) {
        const u = k / 8;
        p.push([ax + d * 7 + (ex - ax - d * 7) * u * u + d * Math.sin(u * Math.PI) * 4, 100 + u * 22]);
      }
      stroke(p, 5.5, purple, 2);
      ell(ax - d * 1, 101, 6.5, 5.5, purple, 2);
      ln([[ax - d * 4, 99], [ax + d * 2, 104]], K);
      poly([[ex - 4, 123], [ex + 4, 123], [ex + 8 + sw * 0.5, 141], [ex - 8 + sw * 0.5, 141]], (x, y) => ((Math.floor(x - (y - 123) * (x - ex) * 0.05) & 3) < 2 ? K : W), 2.5);
      ell(ex, 123, 5, 4.5, ball(ex, 123, 5, 5, 0, 0.9), 2);
      rect(Math.round(ex - 5), 128, 11, 3, W, 1.5);
    }
    twinkle(f, 12, 126, 29, 9);
    twinkle(f, 34, 29, 53, 8);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return cloth_japanese_eboshi_hat_mono;
},
function(){
const drink_japanese_kudzu_yu_mono = (() => {
  // とろりと透き通る温かな葛湯の和茶碗　1bit 12fps
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // n は黒の割合
  const dith = (n, x, y) => (n * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tn = n => (x, y) => dith(n, x, y);
  function put(x, y, c) { if (c && x >= 2 && y >= 2 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function commit(list, tone, line) {
    if (line > 0) {
      for (const i of list) mark[i] = 1;
      const r = Math.ceil(line), rr = line * line + 0.4;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - N] && mark[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b <= rr && !mark[i + b * N + a]) put(x + a, y + b, K);
          }
        }
      }
    }
    for (const i of list) {
      const c = typeof tone === "function" ? tone(i % N, (i / N) | 0) : tone;
      if (c) g[i] = c;
      mark[i] = 0;
    }
  }
  function finish() {
    const edge = [];
    for (let i = N; i < N * N - N; i++) if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) edge.push(i);
    for (const i of edge) g[i] = K;
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }
  function poly(p, tone, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(3, Math.round(lo)); y <= Math.min(N - 4, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x1 = Math.min(N - 4, Math.floor(xs[i + 1] + 0.35));
        for (let x = Math.max(3, Math.ceil(xs[i] - 0.35)); x <= x1; x++) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, list = [];
    for (let y = Math.max(3, Math.floor(cy - R)); y <= Math.min(N - 4, Math.ceil(cy + R)); y++) {
      for (let x = Math.max(3, Math.floor(cx - R)); x <= Math.min(N - 4, Math.ceil(cx + R)); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  // 太さ w の丸い折れ線
  function stroke(p, w, tone, line = 2) {
    const h = w / 2, list = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0, L = dx * dx + dy * dy || 1;
      const xa = Math.max(3, Math.floor(Math.min(x0, x0 + dx) - h)), xb = Math.min(N - 4, Math.ceil(Math.max(x0, x0 + dx) + h));
      const ya = Math.max(3, Math.floor(Math.min(y0, y0 + dy) - h)), yb = Math.min(N - 4, Math.ceil(Math.max(y0, y0 + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (mark[i]) continue;
          const t = clamp(((x - x0) * dx + (y - y0) * dy) / L), ex = x - x0 - t * dx, ey = y - y0 - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.2) { mark[i] = 1; list.push(i); }
        }
      }
    }
    for (const i of list) mark[i] = 0;
    commit(list, tone, line);
  }
  function rect(x, y, w, h, tone, line = 0) {
    const list = [];
    x = Math.round(x); y = Math.round(y);
    for (let j = Math.max(3, y); j < Math.min(N - 3, y + h); j++) {
      for (let i = Math.max(3, x); i < Math.min(N - 3, x + w); i++) list.push(j * N + i);
    }
    commit(list, tone, line);
  }
  function ln(p, c, w = 1) {
    const o = (w - 1) / 2, cells = [];
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        if ((a - o) * (a - o) + (b - o) * (b - o) <= w * w / 4 + 0.3) cells.push([a - Math.floor(o), b - Math.floor(o)]);
      }
    }
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + dx * i / n), y = Math.round(y0 + dy * i / n);
        for (const q of cells) put(x + q[0], y + q[1], c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    ln(p, c, w);
  }
  // 左上から光が当たる球の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return dith(hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15), x, y);
    };
  }
  function cylT(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dith(lo + (hi - lo) * clamp(Math.abs(u + 0.38) * 0.8 - 0.05), x, y);
    };
  }
  function vg(y0, y1, a, b) {
    return (x, y) => dith(a + (b - a) * clamp((y - y0) / (y1 - y0)), x, y);
  }
  function hatch(dx, dy, gap, wd = 1, c = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < wd ? c : bg);
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function blit(layer) {
    for (let i = 0; i < N * N; i++) if (layer[i]) g[i] = layer[i];
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const arms = (c, w) => {
      for (let i = -r; i <= r; i++) {
        for (let j = -w; j <= w; j++) { put(x + i, y + j, c); put(x + j, y + i, c); }
      }
    };
    arms(K, 1);
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    arms(W, 0);
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, W);
  }
  // ゆらぎながら昇る湯気の帯
  function steam(x, y, h, f, seed) {
    for (let j = 0; j < 2; j++) {
      const u = (f / 48 + j / 2 + seed * 0.17) % 1;
      const len = 4 + Math.sin(u * Math.PI) * 14, base = y - u * (h - len), p = [];
      for (let s = 0; s <= 6; s++) {
        const yy = base - len * s / 6;
        p.push([x + Math.sin(yy * 0.19 + seed * 2.1) * 4.5, yy]);
      }
      stroke(p, 1.5 + Math.sin(u * Math.PI) * 2.8, W, 1.5);
    }
  }

  const bowl = bake(() => {
    // 木の茶托
    ell(78, 126, 62, 17, (x, y) => (Math.sin(y * 1.6 + Math.sin(x * 0.06) * 3) > 0.8 ? K : dith(0.6 + (x - 78) / 300, x, y)), 3);
    arc(78, 124, 53, 11, 0, TAU, W, 2);
    // 高台と碗
    rect(56, 114, 45, 10, cylT(56, 101, 0.2, 0.9), 2.5);
    const body = [[22, 72], [134, 72], [130, 92], [116, 110], [98, 118], [58, 118], [40, 110], [26, 92]];
    const shade = cylT(22, 134, 0.08, 0.72);
    poly(body, (x, y) => (noise(x >> 1, y >> 1) > 0.93 ? K : shade(x, y)), 3);
    // 垂れる流れ釉
    const glaze = cylT(22, 134, 0.55, 1);
    poly([[23, 74], [133, 74], [130, 87], [121, 85], [114, 100], [105, 88], [89, 91], [79, 106], [70, 90], [53, 92], [47, 103], [40, 88], [26, 85]], glaze, 1);
    ln([[31, 82], [35, 98], [39, 103]], W, 2);
    ell(79, 101, 1.5, 2.5, W, 0); ell(47, 98, 1.2, 2, W, 0);
    // 口縁
    ell(78, 70, 57, 20, ball(78, 70, 57, 20, 0, 0.55), 3);
    ell(78, 71, 50, 16, K, 0);
    ell(78, 73, 48, 14, vg(58, 88, 0.3, 0.02), 0);
  });
  function art(f) {
    blit(bowl);
    const s = Math.sin(f * TAU / 48);
    // とろみの艶
    arc(78, 73, 39 + s * 2, 10, 0.25 + s * 0.3, 1.4 + s * 0.3, W, 3);
    arc(78, 74, 39 + s * 2, 10, 0.3 + s * 0.3, 1.3 + s * 0.3, K);
    arc(78, 73, 33, 8 + s, 2.1 - s * 0.3, 2.9 - s * 0.3, K);
    arc(78, 73, 42, 11, 3.6, 4.4, K, 2);
    ln([[46 + s * 4, 68], [56 + s * 4, 65]], W, 2);
    ell(107 - s * 4, 76, 2, 1.2, K, 0); ell(107 - s * 4, 75, 2, 1, W, 0);
    // すりおろし生姜
    ell(78, 70, 16, 8, ball(78, 70, 16, 8, 0, 0.65), 2);
    ell(76, 64, 9, 6, ball(76, 64, 9, 6, 0, 0.5), 1);
    for (const [x, y] of [[68, 70], [84, 68], [89, 73], [75, 61], [72, 73], [80, 65]]) ln([[x, y], [x + 3, y - 1]], K);
    // 金箔
    for (const [x, y, ph] of [[53, 76, 0], [99, 68, 16], [93, 81, 32]]) {
      const on = (f + ph) % 48 < 8;
      poly([[x - 5, y], [x, y - 4], [x + 5, y - 1], [x + 1, y + 3]], on ? W : hatch(1, 1, 3), 1.5);
      if (on) spark(x, y - 2, 5 - Math.abs(((f + ph) % 48) - 4));
    }
    steam(43, 57, 41, f, 0);
    steam(78, 50, 37, f, 1);
    steam(114, 57, 39, f, 2);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return drink_japanese_kudzu_yu_mono;
},
function(){
const toy_wooden_abacus_rainbow_mono = (() => {
  // 五段に虹色玉が並ぶ子ども用木製玉そろばん　1bit 12fps
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // n は黒の割合
  const dith = (n, x, y) => (n * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tn = n => (x, y) => dith(n, x, y);
  function put(x, y, c) { if (c && x >= 2 && y >= 2 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function commit(list, tone, line) {
    if (line > 0) {
      for (const i of list) mark[i] = 1;
      const r = Math.ceil(line), rr = line * line + 0.4;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - N] && mark[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b <= rr && !mark[i + b * N + a]) put(x + a, y + b, K);
          }
        }
      }
    }
    for (const i of list) {
      const c = typeof tone === "function" ? tone(i % N, (i / N) | 0) : tone;
      if (c) g[i] = c;
      mark[i] = 0;
    }
  }
  function finish() {
    const edge = [];
    for (let i = N; i < N * N - N; i++) if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) edge.push(i);
    for (const i of edge) g[i] = K;
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }
  function poly(p, tone, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(3, Math.round(lo)); y <= Math.min(N - 4, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x1 = Math.min(N - 4, Math.floor(xs[i + 1] + 0.35));
        for (let x = Math.max(3, Math.ceil(xs[i] - 0.35)); x <= x1; x++) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, list = [];
    for (let y = Math.max(3, Math.floor(cy - R)); y <= Math.min(N - 4, Math.ceil(cy + R)); y++) {
      for (let x = Math.max(3, Math.floor(cx - R)); x <= Math.min(N - 4, Math.ceil(cx + R)); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  function ln(p, c, w = 1) {
    const o = (w - 1) / 2, cells = [];
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        if ((a - o) * (a - o) + (b - o) * (b - o) <= w * w / 4 + 0.3) cells.push([a - Math.floor(o), b - Math.floor(o)]);
      }
    }
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + dx * i / n), y = Math.round(y0 + dy * i / n);
        for (const q of cells) put(x + q[0], y + q[1], c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    ln(p, c, w);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function blit(layer) {
    for (let i = 0; i < N * N; i++) if (layer[i]) g[i] = layer[i];
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const arms = (c, w) => {
      for (let i = -r; i <= r; i++) {
        for (let j = -w; j <= w; j++) { put(x + i, y + j, c); put(x + j, y + i, c); }
      }
    };
    arms(K, 1);
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    arms(W, 0);
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const frame0 = bake(() => {
    const wood = (x, y) => (Math.sin(x * 0.7 + Math.sin(y * 0.08) * 3) > 0.86 ? K : dith(0.12 + clamp((x - 40) / 260), x, y));
    const p = [];
    for (let i = 0; i <= 24; i++) { const a = Math.PI + i * Math.PI / 24; p.push([78 + Math.cos(a) * 62, 46 + Math.sin(a) * 30]); }
    p.push([140, 134], [16, 134]);
    poly(p, wood, 3);
    poly([[29, 48], [37, 34], [55, 28], [78, 26], [101, 28], [119, 34], [127, 48], [127, 126], [29, 126]], tn(0.06), 2.5);
    ln([[20, 50], [20, 130]], W, 2); ln([[21, 40], [32, 27], [52, 20]], W, 2);
    // 足
    poly([[12, 133], [144, 133], [144, 144], [12, 144]], (x, y) => dith(y > 139 ? 0.6 : 0.22, x, y), 3);
    ln([[14, 135], [142, 135]], W);
    for (const x of [22, 134]) for (const y of [46, 122]) { ell(x, y, 2.6, 2.6, W, 1); ln([[x - 1, y + 1], [x + 1, y - 1]], K); }
  });
  function art(f) {
    blit(frame0);
    // 色の違いは模様で表す
    const paint = [
      () => K,
      (x, y) => (((x + y) % 5) < 2 ? K : W),
      () => W,
      (x, y) => ((x % 4) < 2 && (y % 4) < 2 ? K : W),
      (x, y) => dith(0.55, x, y)
    ];
    const rows = [[42, 4, 0], [60, 5, 9], [78, 3, 18], [96, 5, 27], [113, 4, 36]];
    rows.forEach(([y, n, ph], r) => {
      ln([[29, y], [127, y]], K, 3); ln([[29, y - 1], [127, y - 1]], W);
      const t = (f + 48 - ph) % 48;
      const gap = 96 - n * 13;
      for (let i = 0; i < n; i++) {
        const delay = (n - 1 - i) * 2;
        let u = clamp((t - delay) / 5) - clamp((t - 24 - i * 2) / 5);
        u = u * u * (3 - 2 * u);
        const moves = i >= Math.floor(n / 2);
        const x = 36.5 + i * 13 + (moves ? gap * u : 0);
        ell(x, y, 5.6, 7.4, paint[r], 2);
        if (r === 0) { arc(x, y, 3.4, 5, 3.4, 4.6, W, 2); }
        else { ell(x - 2, y - 3.5, 1.5, 1.8, W, 0); arc(x, y, 4, 5.6, 0.2, 1.4, K); }
        if (moves && t - delay >= 5 && t - delay < 7 && u === 1) {
          ln([[x + 4, y - 9], [x + 7, y - 12]], K, 2); ln([[x - 4, y - 9], [x - 7, y - 12]], K, 2);
        }
      }
    });
    // てっぺんの星
    const p = [];
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - Math.PI / 2, r = i % 2 ? 4.5 : 10.5; p.push([78 + Math.cos(a) * r, 21 + Math.sin(a) * r]); }
    poly(p, tn(0.2), 2);
    ln([[78, 14], [75, 20], [71, 20]], W);
    twinkle(f, 22, 90, 17, 7);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return toy_wooden_abacus_rainbow_mono;
},
function(){
const deco_origami_kusudama_ball_mono = (() => {
  // 十二枚の和紙花を組んだ色鮮やかな薬玉飾り　1bit 12fps
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // n は黒の割合
  const dith = (n, x, y) => (n * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tn = n => (x, y) => dith(n, x, y);
  function put(x, y, c) { if (c && x >= 2 && y >= 2 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function commit(list, tone, line) {
    if (line > 0) {
      for (const i of list) mark[i] = 1;
      const r = Math.ceil(line), rr = line * line + 0.4;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - N] && mark[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b <= rr && !mark[i + b * N + a]) put(x + a, y + b, K);
          }
        }
      }
    }
    for (const i of list) {
      const c = typeof tone === "function" ? tone(i % N, (i / N) | 0) : tone;
      if (c) g[i] = c;
      mark[i] = 0;
    }
  }
  function finish() {
    const edge = [];
    for (let i = N; i < N * N - N; i++) if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) edge.push(i);
    for (const i of edge) g[i] = K;
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }
  function poly(p, tone, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(3, Math.round(lo)); y <= Math.min(N - 4, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x1 = Math.min(N - 4, Math.floor(xs[i + 1] + 0.35));
        for (let x = Math.max(3, Math.ceil(xs[i] - 0.35)); x <= x1; x++) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, list = [];
    for (let y = Math.max(3, Math.floor(cy - R)); y <= Math.min(N - 4, Math.ceil(cy + R)); y++) {
      for (let x = Math.max(3, Math.floor(cx - R)); x <= Math.min(N - 4, Math.ceil(cx + R)); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  // 太さ w の丸い折れ線
  function stroke(p, w, tone, line = 2) {
    const h = w / 2, list = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0, L = dx * dx + dy * dy || 1;
      const xa = Math.max(3, Math.floor(Math.min(x0, x0 + dx) - h)), xb = Math.min(N - 4, Math.ceil(Math.max(x0, x0 + dx) + h));
      const ya = Math.max(3, Math.floor(Math.min(y0, y0 + dy) - h)), yb = Math.min(N - 4, Math.ceil(Math.max(y0, y0 + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (mark[i]) continue;
          const t = clamp(((x - x0) * dx + (y - y0) * dy) / L), ex = x - x0 - t * dx, ey = y - y0 - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.2) { mark[i] = 1; list.push(i); }
        }
      }
    }
    for (const i of list) mark[i] = 0;
    commit(list, tone, line);
  }
  function rect(x, y, w, h, tone, line = 0) {
    const list = [];
    x = Math.round(x); y = Math.round(y);
    for (let j = Math.max(3, y); j < Math.min(N - 3, y + h); j++) {
      for (let i = Math.max(3, x); i < Math.min(N - 3, x + w); i++) list.push(j * N + i);
    }
    commit(list, tone, line);
  }
  function ln(p, c, w = 1) {
    const o = (w - 1) / 2, cells = [];
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        if ((a - o) * (a - o) + (b - o) * (b - o) <= w * w / 4 + 0.3) cells.push([a - Math.floor(o), b - Math.floor(o)]);
      }
    }
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + dx * i / n), y = Math.round(y0 + dy * i / n);
        for (const q of cells) put(x + q[0], y + q[1], c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    ln(p, c, w);
  }
  // 左上から光が当たる球の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return dith(hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15), x, y);
    };
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const arms = (c, w) => {
      for (let i = -r; i <= r; i++) {
        for (let j = -w; j <= w; j++) { put(x + i, y + j, c); put(x + j, y + i, c); }
      }
    };
    arms(K, 1);
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    arms(W, 0);
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const P = 1.618, LEN = Math.hypot(1, P), verts = [];
  for (const a of [-1, 1]) for (const b of [-P, P]) verts.push([0, a / LEN, b / LEN], [a / LEN, b / LEN, 0], [b / LEN, 0, a / LEN]);
  function art(f) {
    const sway = Math.sin(f * TAU / 48) * 3.5;
    const cx = 78 + sway * 0.6, cy = 65;
    // 吊り紐
    ln([[78, 21], [78 + sway * 0.2, 28], [cx, 36]], K, 3);
    arc(78, 18, 7, 5, 0, TAU, K, 5);
    arc(78, 18, 7, 5, 0, TAU, W, 1);
    // 正二十面体の頂点に花を置いて回す
    const ry = f * TAU / 48, tilt = 0.42;
    const list = verts.map((v, i) => {
      const x = v[0] * Math.cos(ry) + v[2] * Math.sin(ry), z0 = -v[0] * Math.sin(ry) + v[2] * Math.cos(ry);
      return [x, v[1] * Math.cos(tilt) - z0 * Math.sin(tilt), v[1] * Math.sin(tilt) + z0 * Math.cos(tilt), i % 3];
    }).sort((a, b) => a[2] - b[2]);
    ell(cx, cy, 38, 38, tn(0.8), 2);
    for (const [x, y, z, h] of list) {
      if (z < -0.35) continue;
      const fx = cx + x * 36, fy = cy + y * 36;
      const sq = 0.5 + 0.5 * Math.max(0, z), ang = Math.atan2(y, x);
      const tone = [
        () => W,
        (px, py) => dith(0.36, px, py),
        (px, py) => (((px - py + 200) % 4) === 0 ? K : W)
      ][h];
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 + ang + ry * 0.2;
        let dx = Math.cos(a) * 11.5, dy = Math.sin(a) * 11.5;
        const d = dx * Math.cos(ang) + dy * Math.sin(ang);
        dx -= Math.cos(ang) * d * (1 - sq); dy -= Math.sin(ang) * d * (1 - sq);
        ell(fx + dx, fy + dy, 6.4, 6.4, z < 0.15 ? (px, py) => dith(0.5, px, py) : tone, 1.5);
        ln([[fx + dx * 0.25, fy + dy * 0.25], [fx + dx * 0.95, fy + dy * 0.95]], K);
      }
      ell(fx, fy, 4.6, 4.6, ball(fx, fy, 4.6, 4.6, 0, 0.75), 1.5);
      ell(fx, fy, 1.4, 1.4, K, 0);
    }
    // 赤い絹房
    const tx = 78 - sway * 1.2;
    stroke([[cx, 105], [(cx + tx) / 2, 109], [tx, 113]], 3, W, 2);
    ell(tx, 115, 7, 6, ball(tx, 115, 7, 6, 0.3, 1), 2);
    const low = tx - sway * 1.3;
    poly([[tx - 6, 121], [tx + 6, 121], [low + 15, 141], [low + 8, 138], [low + 3, 143], [low - 4, 139], [low - 9, 142], [low - 15, 140]], (px, py) => {
      const u = (px - tx - (low - tx) * (py - 121) / 22) / (6 + (py - 121) * 0.42);
      return (Math.floor(u * 6 + 12) % 2) ? dith(0.85, px, py) : W;
    }, 2.5);
    rect(Math.round(tx - 7), 119, 15, 4, W, 1.5);
    twinkle(f, 6, 126, 31, 9);
    twinkle(f, 30, 28, 92, 8);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return deco_origami_kusudama_ball_mono;
},
function(){
const mat_raw_emerald_matrix_mono = (() => {
  // 白い石英母岩から翠の六角柱が覗く原石塊　1bit 12fps
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // n は黒の割合
  const dith = (n, x, y) => (n * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tn = n => (x, y) => dith(n, x, y);
  function put(x, y, c) { if (c && x >= 2 && y >= 2 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function commit(list, tone, line) {
    if (line > 0) {
      for (const i of list) mark[i] = 1;
      const r = Math.ceil(line), rr = line * line + 0.4;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - N] && mark[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b <= rr && !mark[i + b * N + a]) put(x + a, y + b, K);
          }
        }
      }
    }
    for (const i of list) {
      const c = typeof tone === "function" ? tone(i % N, (i / N) | 0) : tone;
      if (c) g[i] = c;
      mark[i] = 0;
    }
  }
  function finish() {
    const edge = [];
    for (let i = N; i < N * N - N; i++) if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) edge.push(i);
    for (const i of edge) g[i] = K;
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }
  function poly(p, tone, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(3, Math.round(lo)); y <= Math.min(N - 4, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x1 = Math.min(N - 4, Math.floor(xs[i + 1] + 0.35));
        for (let x = Math.max(3, Math.ceil(xs[i] - 0.35)); x <= x1; x++) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  function ln(p, c, w = 1) {
    const o = (w - 1) / 2, cells = [];
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        if ((a - o) * (a - o) + (b - o) * (b - o) <= w * w / 4 + 0.3) cells.push([a - Math.floor(o), b - Math.floor(o)]);
      }
    }
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + dx * i / n), y = Math.round(y0 + dy * i / n);
        for (const q of cells) put(x + q[0], y + q[1], c);
      }
    }
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function blit(layer) {
    for (let i = 0; i < N * N; i++) if (layer[i]) g[i] = layer[i];
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const arms = (c, w) => {
      for (let i = -r; i <= r; i++) {
        for (let j = -w; j <= w; j++) { put(x + i, y + j, c); put(x + j, y + i, c); }
      }
    };
    arms(K, 1);
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    arms(W, 0);
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const rock = bake(() => {
    poly([[14, 118], [21, 101], [36, 90], [52, 96], [64, 85], [82, 94], [98, 88], [114, 95], [133, 92], [143, 112], [136, 132], [116, 141], [82, 144], [46, 141], [23, 137]], tn(0.3), 3);
    // 母岩の面
    const facets = [
      [[[20, 102], [36, 92], [52, 98], [43, 112], [24, 115]], 0.06],
      [[[52, 98], [64, 87], [80, 96], [70, 114], [43, 112]], 0.25],
      [[[80, 96], [98, 90], [112, 97], [100, 110], [70, 114]], 0.02],
      [[[112, 97], [131, 95], [141, 112], [119, 115], [100, 110]], 0.42],
      [[[24, 115], [43, 112], [55, 136], [45, 139], [25, 134]], 0.6],
      [[[70, 114], [100, 110], [91, 132], [66, 129]], 0.28],
      [[[100, 110], [119, 115], [131, 128], [114, 139], [91, 132]], 0.72],
      [[[43, 112], [70, 114], [66, 129], [55, 136]], 0.14]
    ];
    for (const [p, d] of facets) poly(p, (x, y) => (noise(x, y) > 0.955 ? K : dith(d, x, y)), 1);
    ln([[22, 102], [36, 93], [50, 98]], W, 2); ln([[82, 96], [98, 90], [110, 96]], W, 2);
    for (const [x, y] of [[34, 108], [62, 104], [88, 122], [110, 104], [50, 124], [126, 108], [76, 136]]) ln([[x, y], [x + 4, y + 3], [x + 7, y + 2], [x + 10, y + 6]], K);
  });
  function art(f) {
    const t = f % 48;
    const crystal = (bx, by, tx, ty, w, lit) => {
      const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      const at = (u, v) => [bx + ux * u + nx * v, by + uy * u + ny * v];
      poly([at(0, -w), at(L, -w), at(L + 7, -w * 0.3), at(L + 7, w * 0.45), at(L, w), at(0, w)], K, 3);
      poly([at(0, -w), at(L, -w), at(L, -w * 0.32), at(0, -w * 0.32)], lit ? W : tn(0.2), 0);
      poly([at(0, -w * 0.32), at(L, -w * 0.32), at(L, w * 0.42), at(0, w * 0.42)], lit ? tn(0.22) : tn(0.56), 0);
      poly([at(0, w * 0.42), at(L, w * 0.42), at(L, w), at(0, w)], lit ? tn(0.55) : tn(0.86), 0);
      ln([at(0, -w * 0.32), at(L - 2, -w * 0.32)], K); ln([at(0, w * 0.42), at(L - 2, w * 0.42)], lit ? K : W);
      // 頭の六角面
      poly([at(L, -w), at(L + 7, -w * 0.3), at(L + 7, w * 0.45), at(L, w), at(L - 5, w * 0.45), at(L - 5, -w * 0.3)], lit ? W : tn(0.12), 1.5);
      ln([at(L - 5, -w * 0.3), at(L - 5, w * 0.45), at(L + 5, w * 0.3)], K);
      ln([at(8, -w * 0.66), at(L - 9, -w * 0.66)], lit ? K : W, lit ? 1 : 2);
      ln([at(L * 0.55, -w * 0.2), at(L * 0.68, w * 0.3), at(L * 0.63, w * 0.75)], W);
      ln([at(6, w * 0.06), at(L * 0.4, w * 0.06)], W);
    };
    crystal(50, 103, 27, 54, 11, t < 12);
    crystal(105, 103, 126, 52, 11, t >= 32 && t < 44);
    crystal(76, 105, 79, 24, 17, t >= 16 && t < 28);
    blit(rock);
    // 根元の小結晶
    for (const [x, y] of [[60, 104], [94, 101], [119, 104]]) {
      poly([[x - 5, y], [x - 3, y - 9], [x + 2, y - 13], [x + 5, y - 7], [x + 5, y]], (px) => (px < x - 1 ? W : px < x + 2 ? K : W), 2);
    }
    twinkle(f, 1, 30, 53, 9);
    twinkle(f, 17, 79, 29, 11);
    twinkle(f, 33, 121, 56, 9);
    twinkle(f, 40, 40, 126, 7);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return mat_raw_emerald_matrix_mono;
},
function(){
const inst_japanese_kokiriko_sticks_mono = (() => {
  // 細竹を二本打ち合わせる伝統打楽器こきりこ　1bit 12fps
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // n は黒の割合
  const dith = (n, x, y) => (n * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tn = n => (x, y) => dith(n, x, y);
  function put(x, y, c) { if (c && x >= 2 && y >= 2 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function commit(list, tone, line) {
    if (line > 0) {
      for (const i of list) mark[i] = 1;
      const r = Math.ceil(line), rr = line * line + 0.4;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - N] && mark[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b <= rr && !mark[i + b * N + a]) put(x + a, y + b, K);
          }
        }
      }
    }
    for (const i of list) {
      const c = typeof tone === "function" ? tone(i % N, (i / N) | 0) : tone;
      if (c) g[i] = c;
      mark[i] = 0;
    }
  }
  function finish() {
    const edge = [];
    for (let i = N; i < N * N - N; i++) if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) edge.push(i);
    for (const i of edge) g[i] = K;
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }
  function poly(p, tone, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(3, Math.round(lo)); y <= Math.min(N - 4, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x1 = Math.min(N - 4, Math.floor(xs[i + 1] + 0.35));
        for (let x = Math.max(3, Math.ceil(xs[i] - 0.35)); x <= x1; x++) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, list = [];
    for (let y = Math.max(3, Math.floor(cy - R)); y <= Math.min(N - 4, Math.ceil(cy + R)); y++) {
      for (let x = Math.max(3, Math.floor(cx - R)); x <= Math.min(N - 4, Math.ceil(cx + R)); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  // 太さ w の丸い折れ線
  function stroke(p, w, tone, line = 2) {
    const h = w / 2, list = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0, L = dx * dx + dy * dy || 1;
      const xa = Math.max(3, Math.floor(Math.min(x0, x0 + dx) - h)), xb = Math.min(N - 4, Math.ceil(Math.max(x0, x0 + dx) + h));
      const ya = Math.max(3, Math.floor(Math.min(y0, y0 + dy) - h)), yb = Math.min(N - 4, Math.ceil(Math.max(y0, y0 + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (mark[i]) continue;
          const t = clamp(((x - x0) * dx + (y - y0) * dy) / L), ex = x - x0 - t * dx, ey = y - y0 - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.2) { mark[i] = 1; list.push(i); }
        }
      }
    }
    for (const i of list) mark[i] = 0;
    commit(list, tone, line);
  }
  function ln(p, c, w = 1) {
    const o = (w - 1) / 2, cells = [];
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        if ((a - o) * (a - o) + (b - o) * (b - o) <= w * w / 4 + 0.3) cells.push([a - Math.floor(o), b - Math.floor(o)]);
      }
    }
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + dx * i / n), y = Math.round(y0 + dy * i / n);
        for (const q of cells) put(x + q[0], y + q[1], c);
      }
    }
  }
  // 左上から光が当たる球の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return dith(hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15), x, y);
    };
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const arms = (c, w) => {
      for (let i = -r; i <= r; i++) {
        for (let j = -w; j <= w; j++) { put(x + i, y + j, c); put(x + j, y + i, c); }
      }
    };
    arms(K, 1);
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    arms(W, 0);
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, W);
  }

  function art(f) {
    const t = f % 16;
    const open = t < 2 ? [0, 0.15][t] : t < 8 ? 0.15 + (t - 2) / 6 * 0.85 : t < 12 ? 1 : 1 - (t - 11) / 5;
    const tassel = (x, y, dark, ph) => {
      const s = Math.sin(f * TAU / 16 + ph) * 4;
      poly([[x - 4, y + 4], [x + 4, y + 4], [x + 9 + s, y + 24], [x + 3 + s, y + 21], [x - 2 + s, y + 26], [x - 9 + s, y + 23]], (px, py) => {
        const u = px - x - s * clamp((py - y - 4) / 20);
        const band = Math.floor(u * 0.7 + 20) % 2;
        return dark ? (band ? K : dith(0.45, px, py)) : (band ? W : dith(0.2, px, py));
      }, 2.5);
      ell(x, y + 3, 6, 6, ball(x, y + 3, 6, 6, dark ? 0.45 : 0, dark ? 1 : 0.55), 2);
    };
    const stick = d => {
      const a = 0.6 + open * 0.2;
      const mx = 78 - d * open * 7, my = 70;
      const ux = d * Math.sin(a), uy = -Math.cos(a);
      const at = (u, v) => [mx + ux * u - uy * v, my + uy * u + ux * v];
      stroke([at(-50, 0), at(62, 0)], 13, (x, y) => {
        const v = (-(x - mx) * uy + (y - my) * ux) * d;
        return v < -2.5 ? W : v < 1.5 ? dith(0.2, x, y) : dith(0.62, x, y);
      }, 3);
      for (const u of [-30, -2, 29]) {
        ln([at(u, -6), at(u, 6)], K, 3);
        ln([at(u + 3, -5), at(u + 3, 5)], W, 2);
      }
      ln([at(36, -3 * d), at(55, -3 * d)], W, 2);
      const tip = at(62, 0);
      ell(tip[0], tip[1], 5.5, 5.5, ball(tip[0], tip[1], 6, 6, 0, 0.5), 2);
      ell(tip[0], tip[1], 2, 2, K, 0);
      // 下端の紅白の巻き飾り
      stroke([at(-50, 0), at(-35, 0)], 15, (x, y) => {
        const u = (x - mx) * ux + (y - my) * uy;
        return Math.floor((u + 100) / 4) % 2 ? K : W;
      }, 2);
      const low = at(-50, 0);
      tassel(low[0], low[1], d > 0, d > 0 ? 0 : 1.7);
    };
    stick(-1);
    stick(1);
    if (t < 3) {
      const r = 15 + t * 5;
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + 0.4;
        stroke([[78 + Math.cos(a) * r, 70 + Math.sin(a) * r], [78 + Math.cos(a) * (r + 7), 70 + Math.sin(a) * (r + 7)]], 2.5, W, 1.5);
      }
      spark(78, 70, 11 - t * 3);
    }
    // 弾む音の粒
    [[-1, -0.5, 54, 54], [1, -0.5, 102, 54], [-1, 0.4, 52, 82], [1, 0.4, 104, 82]].forEach(([dx, dy, x0, y0], n) => {
      const k = t / 16;
      const x = x0 + dx * k * 32, y = y0 + dy * k * 20 - Math.sin(k * Math.PI) * 12;
      ell(x, y + 4, 4.5, 3.5, n % 2 ? K : W, 2, -0.3);
      stroke([[x + 4, y + 3], [x + 4, y - 8], [x + 9, y - 4]], 2, n % 2 ? K : W, 1.5);
    });
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return inst_japanese_kokiriko_sticks_mono;
},
function(){
const daily_wood_rice_tub_ohitsu_mono = (() => {
  // 銅の箍が引き締める白木のおひつと蓋　1bit 12fps
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // n は黒の割合
  const dith = (n, x, y) => (n * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tn = n => (x, y) => dith(n, x, y);
  function put(x, y, c) { if (c && x >= 2 && y >= 2 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function commit(list, tone, line) {
    if (line > 0) {
      for (const i of list) mark[i] = 1;
      const r = Math.ceil(line), rr = line * line + 0.4;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - N] && mark[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b <= rr && !mark[i + b * N + a]) put(x + a, y + b, K);
          }
        }
      }
    }
    for (const i of list) {
      const c = typeof tone === "function" ? tone(i % N, (i / N) | 0) : tone;
      if (c) g[i] = c;
      mark[i] = 0;
    }
  }
  function finish() {
    const edge = [];
    for (let i = N; i < N * N - N; i++) if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) edge.push(i);
    for (const i of edge) g[i] = K;
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }
  function poly(p, tone, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(3, Math.round(lo)); y <= Math.min(N - 4, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x1 = Math.min(N - 4, Math.floor(xs[i + 1] + 0.35));
        for (let x = Math.max(3, Math.ceil(xs[i] - 0.35)); x <= x1; x++) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, list = [];
    for (let y = Math.max(3, Math.floor(cy - R)); y <= Math.min(N - 4, Math.ceil(cy + R)); y++) {
      for (let x = Math.max(3, Math.floor(cx - R)); x <= Math.min(N - 4, Math.ceil(cx + R)); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  // 太さ w の丸い折れ線
  function stroke(p, w, tone, line = 2) {
    const h = w / 2, list = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0, L = dx * dx + dy * dy || 1;
      const xa = Math.max(3, Math.floor(Math.min(x0, x0 + dx) - h)), xb = Math.min(N - 4, Math.ceil(Math.max(x0, x0 + dx) + h));
      const ya = Math.max(3, Math.floor(Math.min(y0, y0 + dy) - h)), yb = Math.min(N - 4, Math.ceil(Math.max(y0, y0 + dy) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (mark[i]) continue;
          const t = clamp(((x - x0) * dx + (y - y0) * dy) / L), ex = x - x0 - t * dx, ey = y - y0 - t * dy;
          if (ex * ex + ey * ey <= h * h + 0.2) { mark[i] = 1; list.push(i); }
        }
      }
    }
    for (const i of list) mark[i] = 0;
    commit(list, tone, line);
  }
  function ln(p, c, w = 1) {
    const o = (w - 1) / 2, cells = [];
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        if ((a - o) * (a - o) + (b - o) * (b - o) <= w * w / 4 + 0.3) cells.push([a - Math.floor(o), b - Math.floor(o)]);
      }
    }
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + dx * i / n), y = Math.round(y0 + dy * i / n);
        for (const q of cells) put(x + q[0], y + q[1], c);
      }
    }
  }
  // 左上から光が当たる球の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return dith(hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15), x, y);
    };
  }
  function cylT(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dith(lo + (hi - lo) * clamp(Math.abs(u + 0.38) * 0.8 - 0.05), x, y);
    };
  }
  function hatch(dx, dy, gap, wd = 1, c = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < wd ? c : bg);
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function blit(layer) {
    for (let i = 0; i < N * N; i++) if (layer[i]) g[i] = layer[i];
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const arms = (c, w) => {
      for (let i = -r; i <= r; i++) {
        for (let j = -w; j <= w; j++) { put(x + i, y + j, c); put(x + j, y + i, c); }
      }
    };
    arms(K, 1);
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    arms(W, 0);
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // ゆらぎながら昇る湯気の帯
  function steam(x, y, h, f, seed) {
    for (let j = 0; j < 2; j++) {
      const u = (f / 48 + j / 2 + seed * 0.17) % 1;
      const len = 4 + Math.sin(u * Math.PI) * 14, base = y - u * (h - len), p = [];
      for (let s = 0; s <= 6; s++) {
        const yy = base - len * s / 6;
        p.push([x + Math.sin(yy * 0.19 + seed * 2.1) * 4.5, yy]);
      }
      stroke(p, 1.5 + Math.sin(u * Math.PI) * 2.8, W, 1.5);
    }
  }

  const tub = bake(() => {
    const shade = cylT(23, 133, 0.04, 0.72);
    const body = [[23, 76], [133, 76], [131, 120], [122, 131], [102, 139], [78, 141], [54, 139], [34, 131], [25, 120]];
    poly(body, (x, y) => (Math.sin(y * 0.35 + Math.sin(x * 0.3) * 2.5) > 0.97 && x % 3 ? K : shade(x, y)), 3);
    // 板の継ぎ目
    for (let k = -3; k <= 3; k++) {
      const u = k / 3.6, x = 78 + u * 55, dip = Math.sqrt(1 - u * u) * 15;
      ln([[x, 80 + dip], [x, 119 + dip]], K);
      ln([[x + 2, 82 + dip], [x + 2, 116 + dip]], W);
    }
    // 銅の箍
    for (const y of [86, 112]) {
      const top = [], bot = [];
      for (let i = 0; i <= 24; i++) {
        const u = i / 12 - 1, x = 78 + u * 55, dip = Math.sqrt(Math.max(0, 1 - u * u)) * 15;
        top.push([x, y + dip]); bot.push([x, y + dip + 8]);
      }
      poly(top.concat(bot.reverse()), cylT(23, 133, 0.35, 1), 2);
      ln(top.slice(3, 14).map(q => [q[0], q[1] + 2]), W, 2);
      for (const i of [5, 19]) ell(top[i][0], top[i][1] + 4.5, 1.6, 1.6, W, 1);
    }
    // 口と白飯
    ell(78, 74, 57, 20, ball(78, 74, 57, 20, 0, 0.45), 3);
    ell(78, 76, 49, 15, K, 0);
    ell(78, 76, 46, 12.5, tn(0.12), 0);
    ell(91, 70, 31, 16, ball(91, 70, 31, 16, 0, 0.28), 1.5);
    for (let i = 0; i < 85; i++) {
      const x = 38 + Math.floor(noise(i, 3) * 80), y = 58 + Math.floor(noise(i, 4) * 26);
      if (((x - 85) / 36) ** 2 + ((y - 72) / 12) ** 2 < 1) { ln([[x, y + 1], [x + 2, y]], K); put(x, y, W); }
    }
    // ずれた蓋
    poly([[11, 54], [12, 62], [28, 69], [52, 67], [78, 55], [84, 43], [83, 51], [52, 61], [28, 62]], hatch(1, 0, 4), 2.5);
    ell(48, 47, 40, 16, (x, y) => (Math.sin((y - 47 + (x - 48) * 0.2) * 0.75) > 0.92 ? K : dith(clamp((x - 20) / 180 + (y - 40) / 80), x, y)), 3, -0.2);
    poly([[33, 43], [61, 36], [66, 43], [38, 51]], tn(0.3), 2.5);
    ln([[35, 43], [60, 37]], W, 2);
  });
  function art(f) {
    blit(tub);
    steam(98, 61, 50, f, 0);
    steam(119, 70, 48, f, 1);
    steam(77, 52, 40, f, 2);
    twinkle(f, 20, 29, 98, 8);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return daily_wood_rice_tub_ohitsu_mono;
},
function(){
const fx_origami_shuriken_burst_mono = (() => {
  // 紅白の折り紙手裏剣が四方へ弾ける演出　1bit 12fps
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // n は黒の割合
  const dith = (n, x, y) => (n * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tn = n => (x, y) => dith(n, x, y);
  function put(x, y, c) { if (c && x >= 2 && y >= 2 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function commit(list, tone, line) {
    if (line > 0) {
      for (const i of list) mark[i] = 1;
      const r = Math.ceil(line), rr = line * line + 0.4;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - N] && mark[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            if (a * a + b * b <= rr && !mark[i + b * N + a]) put(x + a, y + b, K);
          }
        }
      }
    }
    for (const i of list) {
      const c = typeof tone === "function" ? tone(i % N, (i / N) | 0) : tone;
      if (c) g[i] = c;
      mark[i] = 0;
    }
  }
  function finish() {
    const edge = [];
    for (let i = N; i < N * N - N; i++) if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) edge.push(i);
    for (const i of edge) g[i] = K;
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }
  function poly(p, tone, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const list = [];
    for (let y = Math.max(3, Math.round(lo)); y <= Math.min(N - 4, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x1 = Math.min(N - 4, Math.floor(xs[i + 1] + 0.35));
        for (let x = Math.max(3, Math.ceil(xs[i] - 0.35)); x <= x1; x++) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, list = [];
    for (let y = Math.max(3, Math.floor(cy - R)); y <= Math.min(N - 4, Math.ceil(cy + R)); y++) {
      for (let x = Math.max(3, Math.floor(cx - R)); x <= Math.min(N - 4, Math.ceil(cx + R)); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) list.push(y * N + x);
      }
    }
    commit(list, tone, line);
  }
  function rect(x, y, w, h, tone, line = 0) {
    const list = [];
    x = Math.round(x); y = Math.round(y);
    for (let j = Math.max(3, y); j < Math.min(N - 3, y + h); j++) {
      for (let i = Math.max(3, x); i < Math.min(N - 3, x + w); i++) list.push(j * N + i);
    }
    commit(list, tone, line);
  }
  function ln(p, c, w = 1) {
    const o = (w - 1) / 2, cells = [];
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        if ((a - o) * (a - o) + (b - o) * (b - o) <= w * w / 4 + 0.3) cells.push([a - Math.floor(o), b - Math.floor(o)]);
      }
    }
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], dx = p[k][0] - x0, dy = p[k][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + dx * i / n), y = Math.round(y0 + dy * i / n);
        for (const q of cells) put(x + q[0], y + q[1], c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    ln(p, c, w);
  }
  // 黒ふち付きの十字の光
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const arms = (c, w) => {
      for (let i = -r; i <= r; i++) {
        for (let j = -w; j <= w; j++) { put(x + i, y + j, c); put(x + j, y + i, c); }
      }
    };
    arms(K, 1);
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    arms(W, 0);
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, W);
  }

  function art(f) {
    const shuriken = (x, y, r, a, red) => {
      if (r < 4) { spark(x, y, r); return; }
      const out = i => [x + Math.cos(a + i * TAU / 4) * r, y + Math.sin(a + i * TAU / 4) * r];
      const inn = i => [x + Math.cos(a + i * TAU / 4 + 1.15) * r * 0.42, y + Math.sin(a + i * TAU / 4 + 1.15) * r * 0.42];
      const p = [];
      for (let i = 0; i < 4; i++) p.push(out(i), inn(i));
      poly(p, red ? K : W, 2.5);
      for (let i = 0; i < 4; i++) {
        poly([[x, y], out(i), inn(i)], red ? (i < 2 ? tn(0.5) : K) : (i < 2 ? tn(0.3) : W), 0);
        ln([[x, y], out(i)], red ? W : K);
      }
      if (r > 8) { rect(Math.round(x) - 3, Math.round(y) - 3, 6, 6, W, 1.5); put(Math.round(x), Math.round(y), K); }
    };
    // 中央の閃光
    const beat = (f + 11) % 24;
    const core = 21 - Math.min(beat, 12) * 0.9;
    const spikes = [];
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + Math.floor(f / 3) * 0.13, r = i % 2 ? core * 0.52 : core * (i % 4 ? 1.2 : 1.55);
      spikes.push([78 + Math.cos(a) * r, 78 + Math.sin(a) * r]);
    }
    poly(spikes, (x, y) => dith(clamp((Math.hypot(x - 78, y - 78) - core * 0.45) / core * 0.8), x, y), 2.5);
    ell(78, 78, core * 0.36, core * 0.36, W, 0);
    if (beat < 10) {
      const r = 18 + beat * 4.2;
      arc(78, 78, r, r, 0, TAU, K, beat < 5 ? 4 : 2);
      if (beat < 5) arc(78, 78, r, r, 0, TAU, W, 1);
    }
    // 八枚の手裏剣
    for (let i = 0; i < 8; i++) {
      const u = ((f + 11 + (i % 2) * 3) % 24) / 24;
      const a = i * TAU / 8 + 0.12 + u * 0.35;
      const d = 12 + Math.pow(u, 0.75) * 46;
      const r = u < 0.2 ? 9 + u * 46 : u < 0.68 ? 18 : Math.max(0, 18 * (1 - u) / 0.32);
      if (u > 0.2 && u < 0.7) {
        const trail = [];
        for (let k = 1; k <= 4; k++) trail.push([78 + Math.cos(a - k * 0.04) * (d - 9 - k * 4), 78 + Math.sin(a - k * 0.04) * (d - 9 - k * 4)]);
        ln(trail, K, 3);
      }
      shuriken(78 + Math.cos(a) * d, 78 + Math.sin(a) * d, r, a + u * TAU * 1.5, i % 2 === 0);
    }
    // 紙片の火花
    for (let i = 0; i < 8; i++) {
      const u = ((f + 6 + i * 5) % 24) / 24;
      const a = i * TAU / 8 + TAU / 16;
      const d = 20 + u * 45;
      if (u < 0.85) {
        const s = u < 0.5 ? 5 : 3;
        rect(Math.round(78 + Math.cos(a) * d), Math.round(78 + Math.sin(a) * d), s, s, i % 2 ? W : K, 1.5);
      }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return fx_origami_shuriken_burst_mono;
}
]);
