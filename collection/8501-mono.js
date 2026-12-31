window.pixelBatch("8501-mono",[
function(){
const med_iv_drip_chamber_mono = (() => {
  // 滴が落ちる点滴の透明点滴筒　1bit 12fps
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

  const glass = bake(() => {
    // 上の管と穿刺キャップ
    rect(72, 17, 12, 19, cylT(72, 84, 0, 0.7), 2);
    poly([[66, 16], [90, 16], [88, 27], [68, 27]], cylT(66, 90, 0, 0.75), 2);
    for (let x = 71; x <= 86; x += 5) ln([[x, 18], [x, 25]], K);
    rect(63, 30, 30, 6, cylT(63, 93, 0.05, 0.8), 2);
    // 点滴筒
    poly([[56, 40], [100, 40], [104, 46], [104, 94], [98, 100], [58, 100], [52, 94], [52, 46]], W, 3);
    for (let y = 44; y < 98; y++) {
      for (let x = 54; x <= 102; x++) {
        const u = Math.abs(x - 78) / 26;
        put(x, y, dith(clamp((u - 0.62) * 1.5) + (x > 96 ? 0.15 : 0), x, y));
      }
    }
    rect(50, 36, 56, 6, cylT(50, 106, 0.05, 0.75), 2);
    // 滴下口
    poly([[73, 42], [83, 42], [81, 52], [75, 52]], cylT(73, 83, 0.1, 0.8), 1.5);
    // 下の口と管
    rect(60, 101, 36, 8, cylT(60, 96, 0.05, 0.8), 2);
    rect(70, 109, 16, 6, cylT(70, 86, 0, 0.6), 2);
    const tube = [];
    for (let y = 114; y <= 144; y += 3) tube.push([78 + Math.sin((y - 133) * 0.2) * (y > 133 ? 2 : 0), y]);
    stroke(tube, 8, W, 2);
    ln(tube.map(q => [q[0] + 2, q[1]]), K);
    // 青い流量ローラー
    poly([[58, 111], [96, 111], [102, 118], [96, 133], [60, 133], [54, 125]], cylT(54, 102, 0.3, 0.9), 2.5);
    poly([[62, 114], [94, 114], [98, 119], [93, 130], [63, 130], [59, 124]], tn(0.62), 1);
    ln([[60, 113], [94, 113]], W, 2);
    ln([[58, 123], [62, 130]], W);
  });
  function art(f) {
    blit(glass);
    const t = f % 24;
    // 薬液と水面
    const wave = t >= 14 ? Math.sin((t - 14) * 1.4) * Math.max(0, 2.5 - (t - 14) * 0.25) : 0;
    for (let y = 70; y < 99; y++) {
      for (let x = 55; x <= 101; x++) {
        const u = (x - 78) / 24;
        const surf = 76 + Math.sqrt(Math.max(0, 1 - u * u)) * 0 + wave * Math.cos(u * 5);
        if (y >= surf && Math.abs(u) < 0.96) put(x, y, dith(0.32 + Math.abs(u + 0.35) * 0.42 + (y - 76) / 90, x, y));
      }
    }
    arc(78, 76, 23, 5, 0, TAU, K);
    arc(78, 76, 21, 3.6, Math.PI * 1.05, Math.PI * 1.95, W);
    ln([[60, 82], [60, 93]], W, 2);
    // ふくらんで落ちる雫
    if (t < 9) {
      ell(78, 55 + t * 0.4, 1.5 + t * 0.34, 2 + t * 0.5, W, 2);
      put(77, Math.round(55 + t * 0.3), K);
    } else if (t < 14) {
      const y = [60, 62, 65, 69, 74][t - 9];
      ell(78, y, 4.2, 5, W, 2);
      poly([[75, y - 3], [78, y - 10], [81, y - 3]], W, 1.5);
      ln([[80, y - 1], [80, y + 2], [78, y + 3]], K);
    } else {
      const r = (t - 14) * 2.1;
      arc(78, 77, 4 + r, 1.2 + r * 0.19, 0, TAU, W);
      arc(78, 77, 2 + r, 0.8 + r * 0.14, 0, TAU, K);
      if (t < 19) {
        const d = (t - 14) * 3, h = 9 - Math.abs(t - 16) * 3.5;
        ell(72 - d, 73 - h, 1.6, 2, W, 1.5); ell(84 + d, 73 - h, 1.6, 2, W, 1.5);
      }
    }
    // ガラスの反射と目盛り
    ln([[58, 47], [58, 71]], W, 3); ln([[58, 47], [58, 71]], W);
    ln([[63, 46], [63, 56]], K);
    for (let y = 50; y <= 68; y += 6) ln([[y % 12 === 2 ? 90 : 93, y], [101, y]], K);
    // ローラー
    ell(78, 122, 9.5, 9.5, W, 2.5);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + f * TAU / 192;
      ln([[78 + Math.cos(a) * 4, 122 + Math.sin(a) * 4], [78 + Math.cos(a) * 10, 122 + Math.sin(a) * 10]], K, 2);
    }
    ell(78, 122, 3.6, 3.6, ball(78, 122, 4, 4, 0, 0.8), 1.5);
    twinkle(f, 14, 112, 48, 7);
    twinkle(f, 38, 42, 80, 6);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return med_iv_drip_chamber_mono;
},
function(){
const body_penguin_flipper_mono = (() => {
  // 海を飛ぶペンギンの流線翼びれ　1bit 12fps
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
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
    const t = f * TAU / 24;
    const n = 12, pts = [];
    let x = 114, y = 40, a = Math.PI * 0.77 + Math.sin(t) * 0.26;
    for (let i = 0; i <= n; i++) {
      pts.push([x, y, a]);
      a -= 0.028 + Math.sin(t - i * 0.3) * 0.022 - Math.sin(t) * 0.003;
      x += Math.cos(a) * 8.6; y += Math.sin(a) * 8.6;
    }
    const wid = [17, 19, 22, 25, 26, 25, 23, 21, 19, 17, 14, 10, 5];
    const side = (i, s) => {
      const p = pts[i];
      return [p[0] - Math.sin(p[2]) * wid[i] * s, p[1] + Math.cos(p[2]) * wid[i] * s];
    };
    const up = [], low = [], mid = [];
    for (let i = 0; i <= n; i++) {
      up.push(side(i, 1)); low.push(side(i, -1));
      mid.push(side(i, 0.06 - i * 0.05 + Math.sin(i * 1.7) * 0.03));
    }
    ell(pts[0][0], pts[0][1], 17, 17, K, 1);
    poly(up.concat(low.slice().reverse()), K, 3);
    ell(pts[n][0], pts[n][1], 4.5, 4.5, K, 1);
    // 白い腹側
    const belly = [];
    for (let i = 1; i <= n - 1; i++) belly.push(side(i, -0.93));
    const top = mid.slice(1, n);
    poly(top.concat(belly.slice().reverse()), (px, py) => (noise(px >> 1, py >> 1) > 0.95 ? K : W), 0);
    // 腹の縁の陰
    for (let i = 1; i < n - 1; i++) {
      const p = side(i, -0.76), q = side(i + 1, -0.76);
      ln([p, q], K);
      const r = side(i, -0.66);
      put(Math.round(r[0]), Math.round(r[1]), K);
    }
    ln(top, K, 2);
    // 黒い背の羽毛の光沢
    const rim = [];
    for (let i = 1; i <= n - 1; i++) rim.push(side(i, 0.8));
    ln(rim, W, 2);
    for (let i = 1; i < n - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const s = 0.6 - k * 0.19;
        if (s < 0.12 - i * 0.04) continue;
        const p = side(i, s), q = side(i + 1, s);
        const m = [p[0] + (q[0] - p[0]) * 0.45, p[1] + (q[1] - p[1]) * 0.45];
        if ((i + k) % 2 === 0) ln([p, m], W);
        else put(Math.round(m[0]), Math.round(m[1]), W);
      }
    }
    // 付け根の短い羽毛
    for (let row = 0; row < 4; row++) {
      for (let k = -2; k <= 2; k++) {
        const cx = pts[0][0] + k * 6 + (row % 2) * 3 - row * 2, cy = pts[0][1] - 11 + row * 6 + k * 2;
        if ((cx - pts[0][0]) ** 2 + (cy - pts[0][1]) ** 2 < 190) ln([[cx - 2, cy + 2], [cx, cy], [cx + 1, cy]], W);
      }
    }
    // 水泡
    const list = [[24, 126, 6, 0], [44, 136, 4, 17], [124, 122, 7, 30], [106, 134, 4, 8], [28, 50, 4, 39], [58, 30, 5, 22]];
    for (const [bx, by, r, ph] of list) {
      const k = (f + ph) % 48;
      const cy = by - k * 0.45, cx = bx + Math.sin(k * TAU / 16) * 3;
      if (k > 43) { spark(cx, cy, 48 - k); continue; }
      ell(cx, cy, r, r, W, 2);
      arc(cx, cy, r - 2, r - 2, 0.1, 1.5, K);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return body_penguin_flipper_mono;
},
function(){
const play_bagatelle_board_mono = (() => {
  // 釘のアーチを銀球が跳ねるバガテル盤　1bit 12fps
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
  function cylT(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dith(lo + (hi - lo) * clamp(Math.abs(u + 0.38) * 0.8 - 0.05), x, y);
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

  const arch = (x0, x1, y0, y1) => {
    const cx = (x0 + x1) / 2, r = (x1 - x0) / 2, p = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + i * Math.PI / 24;
      p.push([cx + Math.cos(a) * r, y0 + r * 0.85 + Math.sin(a) * r * 0.85]);
    }
    p.push([x1, y1], [x0, y1]);
    return p;
  };
  const board = bake(() => {
    poly(arch(23, 133, 15, 141), (x, y) => dith(0.22 + (Math.sin(x * 0.9 + Math.sin(y * 0.07) * 3) > 0.7 ? 0.5 : 0) + (x > 122 ? 0.2 : 0), x, y), 3);
    poly(arch(31, 125, 23, 134), tn(0.74), 2.5);
    ln(arch(26, 130, 18, 138).slice(0, 14), W, 2);
    // 打ち出しレーン
    rect(111, 60, 5, 74, cylT(111, 116, 0, 0.6), 1.5);
    // 釘
    const nails = [[52, 40], [70, 34], [88, 40], [40, 58], [57, 55], [90, 56], [103, 60], [46, 78], [63, 86], [82, 86], [100, 78], [37, 98], [53, 102], [71, 99], [89, 102], [103, 96]];
    for (const [x, y] of nails) {
      ln([[x + 1, y + 1], [x + 5, y + 4]], K, 2);
      ell(x, y, 2.4, 2.4, W, 1.5);
      put(x + 1, y + 1, K);
    }
    // 受け穴
    for (const x of [42, 61, 80, 99]) {
      ell(x, 123, 8, 7, ball(x, 123, 8, 7, 0, 0.7), 2);
      ell(x, 124, 4.5, 3.8, K, 0);
      arc(x, 124, 4.5, 3.8, 0.3, 1.8, W);
    }
    ell(72, 68, 9, 8, ball(72, 68, 9, 8, 0, 0.7), 2);
    ell(72, 69, 5, 4.4, K, 0);
    arc(72, 69, 5, 4.4, 0.3, 1.8, W);
    for (const x of [32, 52, 71, 90, 108]) ln([[x, 128], [x, 136]], W, 2);
    for (const [x, y] of [[27, 82], [129, 82], [27, 132], [129, 132]]) {
      ell(x, y, 2.6, 2.6, W, 1.5); ln([[x - 1, y + 1], [x + 1, y - 1]], K);
    }
  });
  const key = [[0, 121, 112], [2, 121, 98], [6, 119, 54], [9, 103, 33], [13, 78, 26], [17, 49, 36], [20, 39, 50], [23, 48, 72], [26, 38, 68], [29, 45, 92], [31, 62, 77], [34, 77, 95], [36, 70, 90], [39, 80, 111], [40, 80, 121], [43, 80, 121]];
  function art(f) {
    blit(board);
    // バネ棒
    const rod = f >= 40 ? Math.min(7, (f - 39) * 1.4) : f < 3 ? 7 - f * 3.5 : 0;
    const top = 118 + Math.max(0, rod);
    rect(117, top, 9, 4, W, 1.5);
    for (let y = top + 6; y < 133; y += 4) ln([[117, y + 2], [126, y - 1]], W, 2);
    rect(119, 134, 5, 5 + Math.max(0, rod), cylT(119, 124, 0, 0.5), 2);
    ell(121, 140 + Math.max(0, rod) * 0.4, 6, 3.4, ball(121, 140, 6, 4, 0.3, 1), 2);
    // 銀球
    let bx = 121, by = 112 + Math.max(0, rod);
    for (let i = 1; i < key.length; i++) {
      const a = key[i - 1], b = key[i];
      if (f >= a[0] && f < b[0]) {
        const u = (f - a[0]) / (b[0] - a[0]);
        bx = a[1] + (b[1] - a[1]) * u; by = a[2] + (b[2] - a[2]) * u;
      }
    }
    if (f >= 43 && f < 46) { bx = 80; by = 121; }
    if (f >= 3 && f < 14) for (let k = 1; k <= 3; k++) ell(bx + (f < 9 ? k : k * 6), by + (f < 9 ? k * 9 : k * 1.5), 3 - k * 0.6, 3 - k * 0.6, W, 1);
    ell(bx, by, 6.5, 6.5, ball(bx, by, 6.5, 6.5, 0, 0.85), 2.5);
    ell(bx - 2, by - 2.5, 1.5, 1.5, W, 0);
    if (f >= 26 && f < 30) spark(36, 62, 8 - (f - 26) * 2);
    if (f >= 34 && f < 38) spark(85, 94, 8 - (f - 34) * 2);
    if (f >= 13 && f < 17) spark(70, 22, 7 - (f - 13) * 2);
    twinkle(f, 40, 80, 109, 7);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return play_bagatelle_board_mono;
},
function(){
const appl_electric_rice_warmer_mono = (() => {
  // ご飯をふっくら保つ木目調の電気おひつ　1bit 12fps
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

  const body = bake(() => {
    // 台座
    poly([[36, 126], [120, 126], [116, 143], [108, 146], [48, 146], [40, 143]], cylT(36, 120, 0.55, 1), 2.5);
    ln([[42, 130], [68, 130]], W);
    // 取っ手
    ell(27, 92, 7, 13, ball(27, 92, 7, 13, 0.2, 1), 2);
    ell(129, 92, 7, 13, ball(129, 92, 7, 13, 0.4, 1), 2);
    // 木目の胴
    const side = [[30, 70], [126, 70], [130, 90], [128, 110], [118, 127], [100, 133], [56, 133], [38, 127], [28, 110], [26, 90]];
    const wood = cylT(27, 129, 0.12, 0.82);
    poly(side, (x, y) => {
      const u = (x - 78) / 52;
      const grain = Math.sin((Math.asin(clamp((u + 1) / 2) * 2 - 1)) * 17 + Math.sin(y * 0.09 + (x >> 4)) * 2.4);
      return grain > 0.9 ? K : wood(x, y);
    }, 3);
    for (const [x, y] of [[41, 112], [112, 94], [54, 84]]) { arc(x, y, 6, 3.4, 0, TAU, K); arc(x, y, 2.5, 1.4, 0, TAU, K); }
    ln([[41, 76], [40, 96], [44, 116]], W, 2);
    // 金の縁
    arc(78, 70, 52, 13, 0.05, Math.PI - 0.05, K, 6);
    arc(78, 70, 52, 13, 0.08, Math.PI - 0.08, W, 2);
    // 黒蓋
    ell(78, 68, 50, 13, K, 2);
    const dome = [];
    for (let i = 0; i <= 24; i++) { const a = Math.PI + i * Math.PI / 24; dome.push([78 + Math.cos(a) * 46, 64 + Math.sin(a) * 22]); }
    dome.push([106, 70], [78, 73], [50, 70]);
    poly(dome, K, 2);
    arc(78, 68, 49, 11, 0.15, Math.PI - 0.15, W);
    arc(78, 64, 38, 17, Math.PI * 1.08, Math.PI * 1.4, W, 3);
    arc(78, 64, 32, 13, Math.PI * 1.45, Math.PI * 1.55, W, 2);
    arc(78, 63, 40, 13, Math.PI * 0.2, Math.PI * 0.5, W);
    rect(68, 34, 20, 10, cylT(68, 88, 0.3, 0.95), 2);
    ell(78, 34, 13, 5, ball(78, 34, 13, 5, 0, 0.75), 2);
    // 操作板
    poly([[55, 94], [101, 94], [105, 101], [101, 123], [55, 123], [51, 101]], W, 2.5);
    poly([[59, 98], [97, 98], [100, 102], [97, 119], [59, 119], [56, 102]], tn(0.18), 1);
    for (const y of [106, 113]) { rect(83, y, 11, 4, W, 1.5); ln([[85, y + 2], [91, y + 2]], K); }
  });
  function art(f) {
    blit(body);
    // 保温ランプ
    const on = 0.5 + 0.5 * Math.sin(f * TAU / 24);
    ell(70, 109, 8, 8, K, 1);
    ell(70, 109, 5.5, 5.5, on > 0.5 ? ball(70, 109, 6, 6, 0, 0.2) : tn(0.6), 0);
    ell(68, 107, 1.6, 1.6, W, 0);
    if (on > 0.75) {
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8;
        ln([[70 + Math.cos(a) * 10, 109 + Math.sin(a) * 10], [70 + Math.cos(a) * 12, 109 + Math.sin(a) * 12]], K, 2);
      }
    }
    steam(40, 57, 44, f, 0);
    steam(115, 57, 46, f, 1);
    steam(99, 42, 30, f, 2);
    twinkle(f, 20, 52, 50, 7);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return appl_electric_rice_warmer_mono;
},
function(){
const stat_stapleless_stapler_mono = (() => {
  // 針なしで紙を留める青いエコステープラー　1bit 12fps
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
    let p = 0;
    if (f >= 8 && f < 14) p = (f - 8) / 6;
    else if (f >= 14 && f < 24) p = 1;
    else if (f >= 24 && f < 32) p = 1 - (f - 24) / 8;
    const slide = f >= 32 ? Math.sin((f - 32) / 16 * Math.PI) * 8 : 0;
    const d = p * 22, mid = tn(0.5);
    // 土台
    rect(40, 134, 18, 6, K, 1); rect(106, 134, 18, 6, K, 1);
    poly([[32, 114], [128, 111], [140, 118], [138, 130], [128, 135], [38, 135], [27, 126]], vg(112, 135, 0.42, 0.85), 3);
    ln([[34, 118], [126, 115]], W, 2);
    ln([[34, 130], [130, 129]], K, 2);
    // 紙の束
    const lift = Math.round(slide * 0.5);
    for (let k = 2; k >= 0; k--) {
      poly([[18 - slide * 0.6 + k * 3, 90 + k * 5 - lift], [78 - slide, 85 + k * 5], [84 - slide, 105 + k * 5], [24 - slide * 0.6 + k * 3, 111 + k * 4 - lift]], k ? tn(0.18) : W, 2);
    }
    for (let k = 0; k < 4; k++) ln([[24 - slide, 95 + k * 4 - lift * 0.8], [48 - slide, 93 + k * 4 - lift * 0.3]], K);
    // 切り折った舌
    if (f >= 16) {
      const x = 60 - slide;
      rect(x, 95, 10, 8, K, 0);
      poly([[x, 95], [x + 10, 95], [x + 8, 88], [x + 2, 88]], W, 1.5);
      ln([[x + 3, 90], [x + 7, 90]], K);
    }
    // 受け台
    poly([[76, 92], [126, 92], [136, 114], [76, 114]], (x, y) => (x + y > 224 ? dith(0.75, x, y) : dith(0.45, x, y)), 2.5);
    ln([[78, 95], [124, 95]], W, 2);
    ell(112, 104, 7, 7, ball(112, 104, 7, 7, 0, 0.7), 2);
    ell(112, 104, 2.5, 2.5, K, 0);
    // 押し刃
    rect(63, 66 + d, 12, Math.max(2, 17 - d * 0.8), cylT(63, 75, 0, 0.7), 2);
    // レバー
    const lever = [[136, 66], [138, 90], [116, 93], [68, 66 + d], [38, 66 + d], [27, 57 + d], [31, 44 + d], [45, 32 + d * 1.05], [76, 32 + d * 0.9], [112, 50 + d * 0.3], [130, 62]];
    poly(lever, (x, y) => {
      const lx = x - 27, ly = y - (36 + d) - Math.max(0, x - 70) * (0.45 - p * 0.2);
      return dith(clamp(0.18 + ly / 34 + (lx > 90 ? 0.12 : 0)), x, y);
    }, 3);
    ln([[36, 48 + d], [47, 38 + d], [74, 37 + d * 0.9], [104, 50 + d * 0.45]], W, 3);
    ln([[42, 50 + d], [50, 44 + d]], W, 2);
    ln([[31, 60 + d], [70, 61 + d], [120, 85 + d * 0.1]], K, 2);
    ell(52, 49 + d, 13, 5, W, 2);
    for (let k = -2; k <= 2; k++) ln([[52 + k * 4, 47 + d], [51 + k * 4, 51 + d]], K);
    // 支点のねじ
    ell(127, 75, 9, 9, ball(127, 75, 9, 9, 0, 0.75), 2.5);
    ln([[123, 75], [131, 75]], K, 2); ln([[127, 71], [127, 79]], K, 2);
    if (f < 8) {
      const k = f % 4 < 2 ? 0 : 2;
      for (const [x0, y0, x1, y1] of [[52, 14, 52, 23], [33, 19, 39, 27], [72, 18, 66, 27]]) ln([[x0, y0 + k], [x1, y1 + k]], K, 3);
    }
    if (f >= 14 && f < 20) { spark(24, 78, 8 - (f - 14)); spark(96, 124, 6 - (f - 14) * 0.7); }
    if (f >= 32 && f < 42) spark(65 - slide, 80, f < 37 ? 9 : 5);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return stat_stapleless_stapler_mono;
},
function(){
const furn_shoe_shine_box_stool_mono = (() => {
  // 足置きが付いた木製の靴磨き収納スツール　1bit 12fps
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

  const stool = bake(() => {
    const grain = (lo, hi, k) => (x, y) => {
      if (Math.sin(y * 0.85 + Math.sin(x * 0.06 + k) * 3.2) > 0.86) return K;
      return dith(lo + (hi - lo) * clamp((x - 20) / 90), x, y);
    };
    // 脚
    for (const [x, y] of [[23, 130], [91, 130], [124, 112]]) rect(x, y, 13, 13, cylT(x, x + 13, 0.45, 1), 2.5);
    // 正面・側面・天板
    poly([[21, 78], [104, 78], [104, 134], [21, 134]], grain(0.22, 0.46, 0), 3);
    poly([[104, 78], [136, 60], [136, 114], [104, 134]], (x, y) => (((x + y * 2) % 7) === 0 ? K : dith(0.68 + (y > 116 ? 0.15 : 0), x, y)), 3);
    poly([[21, 78], [52, 60], [136, 60], [104, 78]], (x, y) => (Math.sin(y * 1.5 + Math.sin(x * 0.07) * 2) > 0.9 ? K : dith(0.1, x, y)), 2.5);
    ln([[23, 79], [103, 79]], W, 2);
    for (const y of [87, 126]) { ln([[25, y], [100, y]], K, 2); ln([[25, y + 2], [100, y + 2]], W); }
    for (const x of [28, 96]) { ell(x, 82.5, 1.8, 1.8, W, 1); ell(x, 130, 1.8, 1.8, W, 1); }
    // 側面の板
    ln([[108, 90], [132, 76]], W); ln([[108, 118], [132, 103]], W);
    // 足置き台の首
    poly([[60, 63], [90, 63], [90, 48], [62, 46]], cylT(60, 90, 0.2, 0.75), 2.5);
    poly([[90, 63], [102, 56], [101, 42], [90, 48]], tn(0.75), 2);
    // 湾曲した足置き
    const foot = [[38, 42], [46, 32], [62, 31], [76, 38], [91, 36], [110, 24], [120, 25], [122, 33], [105, 47], [78, 54], [50, 49]];
    poly(foot, (x, y) => dith(clamp((y - 30) / 30 - 0.15 + (x - 38) / 400), x, y), 3);
    ln([[42, 40], [50, 36], [62, 36], [76, 43], [93, 41], [112, 28], [119, 28]], W, 3);
    ln([[44, 46], [60, 46], [76, 49], [100, 44], [118, 32]], K);
    ell(52, 40, 2.2, 1.6, K, 0); ell(112, 33, 2.2, 1.6, K, 0);
    // ワックス缶
    rect(27, 63, 20, 8, cylT(27, 47, 0.1, 0.8), 2);
    ell(37, 63, 10, 4, ball(37, 63, 10, 4, 0, 0.5), 2);
    ell(37, 62.5, 4.5, 1.6, K, 0);
  });
  function art(f) {
    blit(stool);
    const o = Math.round(6 - 6 * Math.cos(f * TAU / 48));
    // 引き出し
    rect(33, 95, 60, 28, K, 0);
    poly([[33, 95], [93, 95], [93 - o, 97 + o], [33 - o, 97 + o]], hatch(1, 0, 3), 1);
    poly([[33 - o, 97 + o], [93 - o, 97 + o], [93 - o, 121 + o * 0.5], [33 - o, 121 + o * 0.5]], (x, y) => (Math.sin(y * 0.9 + Math.sin(x * 0.09) * 2) > 0.88 ? K : dith(0.12 + (y - 97 - o) / 90, x, y)), 2.5);
    ln([[36 - o, 100 + o], [90 - o, 100 + o]], W, 2);
    ell(63 - o, 112 + o, 7, 4.5, ball(63 - o, 112 + o, 7, 5, 0.1, 1), 2);
    ell(61 - o, 110 + o, 1.6, 1.2, W, 0);
    // 覗く磨き布
    const cloth = [[68 - o, 90 + o], [88 - o, 90 + o], [92 - o, 103 + o], [89 - o, 117 + o], [82 - o, 110 + o], [74 - o, 115 + o], [71 - o, 101 + o]];
    poly(cloth, (x, y) => (((x + y + o) % 6) < 2 ? W : dith(0.75, x, y)), 2.5);
    ln([[76 - o, 92 + o], [80 - o, 108 + o]], W, 2);
    ln([[86 - o, 93 + o], [88 - o, 102 + o]], K);
    // 木肌の艶
    const s = f * 4 - 40;
    if (s > 0 && s < 66) for (let j = 0; j < 5; j++) ln([[s + 24 - j, 89 + j], [s + 29 - j, 89 + j]], W);
    twinkle(f, 6, 130, 27, 8);
    twinkle(f, 28, 24, 41, 7);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return furn_shoe_shine_box_stool_mono;
},
function(){
const dev_film_light_loupe_box_mono = (() => {
  // フィルムを並べて確認する透過ライト箱　1bit 12fps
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

  const frames = (x0, x1, y, kind) => {
    poly([[x0, y], [x1, y], [x1 + 2, y + 17], [x0 - 2, y + 17]], K, 1.5);
    for (let x = x0 + 2; x < x1 - 1; x += 6) { rect(x, y + 1, 3, 2, W); rect(x, y + 14, 3, 2, W); }
    const w = Math.floor((x1 - x0 - 4) / 4);
    for (let k = 0; k < 4; k++) {
      const x = x0 + 3 + k * w;
      rect(x, y + 4, w - 2, 9, tn(k % 2 ? 0.3 : 0.5));
      const t = (k + kind) % 4;
      if (t === 0) { poly([[x, y + 12], [x + 6, y + 6], [x + 11, y + 10], [x + 15, y + 8], [x + w - 3, y + 12]], K, 0); ell(x + w - 7, y + 6, 2, 2, W, 0); }
      else if (t === 1) { ell(x + w / 2 - 1, y + 7, 2.6, 2.6, W, 0); poly([[x + 4, y + 12], [x + 6, y + 9], [x + w - 8, y + 9], [x + w - 6, y + 12]], W, 0); }
      else if (t === 2) { poly([[x + 4, y + 12], [x + 4, y + 8], [x + 8, y + 5], [x + 12, y + 8], [x + 12, y + 12]], W, 0); rect(x + 7, y + 9, 2, 4, K); }
      else { rect(x + 8, y + 8, 2, 5, K); ell(x + 9, y + 7, 4, 3, W, 0); }
    }
  };
  const desk = bake(() => {
    // 筐体
    poly([[14, 104], [142, 104], [142, 130], [134, 138], [22, 138], [14, 130]], vg(104, 138, 0.45, 0.85), 3);
    poly([[31, 42], [125, 42], [142, 104], [14, 104]], tn(0.5), 3);
    ln([[31, 44], [125, 44]], W, 2);
    ln([[16, 107], [140, 107]], W, 2);
    // 通風口とランプ
    for (let x = 58; x < 98; x += 9) { rect(x, 114, 4, 16, K, 0); ln([[x + 5, 115], [x + 5, 129]], W); }
    rect(106, 117, 9, 9, K, 1); rect(120, 117, 7, 9, tn(0.3), 1.5);
  });
  function art(f) {
    const glow = 0.5 - 0.5 * Math.cos(f * TAU / 48);
    blit(desk);
    // ガラス天板
    poly([[34, 49], [122, 49], [134, 96], [22, 96]], (x, y) => {
      const dx = (x - 78) / 56, dy = (y - 72) / 26;
      return dith(clamp((dx * dx + dy * dy - 0.3 - glow * 0.7) * 0.55), x, y);
    }, 2.5);
    frames(39, 117, 54, 0);
    frames(33, 115, 76, 2);
    ln([[27, 92], [35, 60]], W, 2);
    // 黒いルーペ
    ell(112, 97, 18, 8, K, 2);
    arc(112, 97, 16, 6, 0.3, 2.8, W);
    rect(97, 82, 30, 15, cylT(97, 127, 0.72, 1), 2);
    ln([[100, 84], [100, 95]], W, 2);
    for (let x = 105; x < 126; x += 4) ln([[x, 91], [x, 96]], W);
    ell(112, 81, 16, 7, K, 2);
    arc(112, 81, 14, 5.5, Math.PI * 1.0, Math.PI * 1.7, W);
    ell(112, 81, 9, 4, ball(112, 81, 9, 4, 0, 0.6), 1);
    ln([[106 + glow * 6, 80], [110 + glow * 6, 79]], W, 2);
    // 電源つまみ
    ell(34, 121, 9, 9, ball(34, 121, 9, 9, 0, 0.8), 2.5);
    ln([[34, 121], [34 + Math.sin(glow * 2 - 1) * 7, 121 - Math.cos(glow * 2 - 1) * 7]], K, 3);
    if (glow > 0.3) { rect(108, 119, 5, 5, W); put(108, 119, K); }
    // 立ちのぼる白光
    const h = 4 + glow * 14;
    for (const [x, b, lean] of [[41, 0, -5], [59, 5, -2], [78, 9, 0], [97, 5, 2], [115, 0, 5]]) {
      stroke([[x, 38 - b * 0.4], [x + lean * h / 14, 38 - b * 0.4 - h]], 3, W, 1.5);
    }
    twinkle(f, 20, 132, 40, 8);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return dev_film_light_loupe_box_mono;
},
function(){
const street_tram_overhead_bell_mono = (() => {
  // 交差点の空に吊られた路面電車の合図鐘　1bit 12fps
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

  const wires = bake(() => {
    // 架線と碍子
    ln([[10, 22], [40, 29], [70, 31], [116, 29], [146, 22]], K, 3);
    ln([[26, 14], [70, 30]], K, 2); ln([[130, 14], [70, 30]], K, 2);
    for (const [x, y] of [[26, 25], [118, 28]]) {
      for (let k = -1; k <= 1; k++) ell(x + k * 5, y + (x < 70 ? k : -k), 2.6, 6.5, ball(x + k * 5, y, 3, 7, 0, 0.7), 1.5);
    }
    rect(63, 27, 16, 12, cylT(63, 79, 0.3, 0.9), 2);
    rect(68, 39, 6, 8, tn(0.75), 1.5);
    // 緑の円盤笠
    const p = [];
    for (let i = 0; i <= 24; i++) { const a = Math.PI + i * Math.PI / 24; p.push([70 + Math.cos(a) * 44, 68 + Math.sin(a) * 24]); }
    poly(p, ball(70, 68, 44, 25, 0.2, 0.95), 3);
    ell(70, 68, 46, 8, (x, y) => dith(x > 80 ? 0.75 : 0.45, x, y), 2.5);
    arc(70, 68, 43, 6, 0.15, Math.PI - 0.15, W, 2);
    arc(70, 66, 35, 18, Math.PI * 1.12, Math.PI * 1.42, W, 3);
    for (const x of [40, 55, 85, 100]) ell(x, 69, 1.8, 1.8, W, 1);
    ell(70, 45, 9, 5, ball(70, 45, 9, 5, 0, 0.8), 2);
    // 灯りの腕
    rect(105, 72, 7, 10, tn(0.7), 2);
    rect(101, 80, 22, 7, cylT(101, 123, 0.3, 0.9), 2);
    rect(104, 104, 18, 7, cylT(104, 122, 0.3, 0.9), 2);
  });
  function art(f) {
    blit(wires);
    const a = Math.sin(f * TAU / 16) * 0.2, sx = Math.sin(a), sy = Math.cos(a);
    const at = (u, v) => [62 + u * sy - v * sx, 73 + u * sx + v * sy];
    const clap = Math.sin(f * TAU / 16 - 1.1) * 8;
    // 舌
    stroke([at(0, 28), at(clap, 55)], 4, tn(0.7), 2);
    const c = at(clap, 57);
    ell(c[0], c[1], 5, 5, ball(c[0], c[1], 5, 5, 0, 0.8), 2);
    stroke([at(0, -2), at(0, 12)], 7, tn(0.5), 2);
    // 真鍮の鐘
    const shade = (x, y) => {
      const u = ((x - 62) * sy + (y - 73) * sx) / 24;
      return dith(clamp(Math.abs(u + 0.4) * 0.85 - 0.1), x, y);
    };
    poly([at(-6, 12), at(6, 12), at(13, 18), at(16, 38), at(23, 49), at(-23, 49), at(-16, 38), at(-13, 18)], shade, 3);
    stroke([at(-22, 49), at(22, 49)], 7, shade, 2);
    ln([at(-9, 19), at(-11, 33), at(-14, 43)], W, 3);
    ln([at(-15, 40), at(15, 40)], K, 2);
    ln([at(-13, 22), at(13, 22)], K);
    // 赤い合図灯
    const on = f % 16 < 8;
    ell(113, 94, 11, 11, on ? ball(113, 94, 11, 11, 0, 0.25) : ball(113, 94, 11, 11, 0.65, 1), 3);
    ell(109, 90, 2.6, 2.6, W, 0);
    if (on) {
      ell(113, 94, 5, 5, W, 0);
      for (const [dx, dy] of [[1, 0], [0.75, 0.75], [0, 1.45], [0.75, -0.75], [-0.8, 0.8]]) {
        ln([[113 + dx * 16, 94 + dy * 16], [113 + dx * 21, 94 + dy * 21]], K, 3);
      }
    }
    // 音の波紋
    for (let k = 0; k < 2; k++) {
      const r = 29 + (((f % 16) / 16 + k * 0.5) % 1) * 22;
      arc(62, 107, r, r * 0.72, Math.PI * 0.87, Math.PI * 1.13, K, 3);
      arc(62, 107, r, r * 0.72, Math.PI * 0.34, Math.PI * 0.66, K, 3);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return street_tram_overhead_bell_mono;
},
function(){
const sci_crookes_maltese_cross_mono = (() => {
  // 十字の影がくっきり映る陰極線管の実験　1bit 12fps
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

  const tube = [[12, 66], [38, 66], [55, 56], [75, 38], [98, 28], [116, 29], [130, 42], [135, 66], [130, 90], [116, 103], [98, 104], [75, 94], [55, 78], [38, 74], [12, 74]];
  const lab = bake(() => {
    // 木の台と支柱
    const wood = (x, y) => (Math.sin(y * 1.4 + Math.sin(x * 0.08) * 2.5) > 0.82 ? K : dith(0.2 + (x - 25) / 160, x, y));
    poly([[34, 132], [108, 132], [116, 146], [26, 146]], wood, 3);
    ln([[36, 134], [106, 134]], W, 2);
    rect(64, 100, 12, 32, cylT(64, 76, 0.1, 0.85), 2.5);
    rect(54, 100, 32, 7, wood, 2);
  });
  function art(f) {
    const glow = 0.5 - 0.5 * Math.cos(f * TAU / 24);
    blit(lab);
    // ガラス管
    poly(tube, (x, y) => {
      const u = (x - 90) / 46, v = (y - 66) / 40;
      return dith(clamp((Math.abs(v) - 0.45) * 0.7 + (u > 0.2 ? 0.06 : 0.1)), x, y);
    }, 3);
    // 端面の蛍光面
    ell(114, 66, 20, 34, (x, y) => {
      const u = (x - 114) / 20, v = (y - 66) / 34, d = u * u + v * v;
      return dith(clamp(0.62 - glow * 0.6 + d * d * 0.3), x, y);
    }, 2);
    // 十字の影
    poly([[111, 60], [104, 40], [124, 40], [117, 60], [117, 72], [124, 92], [104, 92], [111, 72]], K, 0);
    poly([[111, 63], [97, 52], [97, 80], [111, 69], [117, 69], [131, 80], [131, 52], [117, 63]], K, 0);
    // 電子線
    for (const [ty, y0] of [[38, 68], [52, 69], [82, 71], [94, 72]]) {
      for (let x = 30; x < 93; x++) {
        const u = (x - 30) / 63;
        if ((x - f * 3 + 480) % 12 < 6) {
          const y = Math.round(y0 + (ty - y0) * u * (x < 55 ? 0.7 : 1));
          put(x, y, K); put(x, y + 1, K); put(x, y - 1, W);
        }
      }
    }
    // 陰極と端子
    rect(22, 60, 7, 20, cylT(22, 29, 0, 0.7), 2);
    rect(14, 63, 8, 14, tn(0.6), 2);
    for (let x = 16; x < 21; x += 3) ln([[x, 64], [x, 76]], W);
    // 銀の十字板と支え
    rect(68, 82, 5, 18, cylT(68, 73, 0, 0.6), 1.5);
    poly([[62, 46], [78, 46], [75, 61], [89, 59], [89, 75], [75, 73], [78, 87], [62, 87], [65, 73], [51, 75], [51, 59], [65, 61]], (x, y) => {
      if (((x - y) % 6 + 6) % 6 === 0 && x > 70) return K;
      return dith(clamp((x - 55) / 80 + (y - 55) / 120), x, y);
    }, 2.5);
    ln([[64, 48], [76, 48]], W, 2);
    ln([[53, 61], [53, 72]], W, 2);
    ell(70, 67, 4, 4, ball(70, 67, 4, 4, 0, 0.8), 1.5);
    // ガラスの反射
    ln([[62, 46], [78, 35], [96, 31]], W, 3);
    ln([[63, 49], [79, 39]], K);
    ln([[18, 68], [36, 68]], W, 2);
    ln([[80, 93], [98, 101], [112, 101]], W, 2);
    if (glow > 0.45) {
      const l = 2 + (glow - 0.45) * 6;
      for (const [x, y, dx, dy] of [[136, 41, 0.8, -0.6], [139, 66, 1, 0], [136, 91, 0.8, 0.6]]) ln([[x, y], [x + dx * l, y + dy * l]], K, 3);
    }
    twinkle(f, 10, 42, 36, 8);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return sci_crookes_maltese_cross_mono;
},
function(){
const terr_peat_bog_boardwalk_mono = (() => {
  // 湿原の上を渡る素朴な木道タイル　1bit 12fps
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    ln(p, c, w);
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
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }

  const bog = bake(() => {
    // 泥炭の断面
    poly([[14, 110], [142, 110], [142, 133], [130, 144], [110, 139], [88, 146], [64, 141], [40, 145], [14, 136]], (x, y) => (noise(x >> 1, y >> 1) > 0.86 ? W : dith(0.72 + (y - 110) / 140, x, y)), 3);
    ln([[17, 126], [40, 129], [66, 124], [98, 131], [138, 123]], W);
    for (const [x, y] of [[30, 118], [58, 133], [92, 119], [120, 134]]) ln([[x, y], [x + 4, y + 5], [x + 2, y + 9], [x + 6, y + 12]], W);
    // 苔の上面
    poly([[28, 28], [128, 28], [142, 110], [14, 110]], (x, y) => dith(noise(x >> 2, y >> 2) > 0.55 ? 0.68 : 0.42, x, y), 3);
    for (let i = 0; i < 150; i++) {
      const x = 22 + Math.floor(noise(i, 1) * 112), y = 32 + Math.floor(noise(i, 2) * 74);
      ln([[x - 2, y - 2], [x, y], [x + 2, y - 3]], i % 2 ? W : K);
    }
    for (let x = 16; x <= 140; x += 3) ln([[x, 110], [x, 112 + noise(x, 9) * 7]], x % 2 ? K : W, 2);
    // 二列の濡れた木板
    for (const [t0, t1, b0, b1, ph] of [[52, 72, 45, 73, 0], [82, 102, 83, 111, 1]]) {
      const L = y => t0 + (b0 - t0) * (y - 24) / 90, R = y => t1 + (b1 - t1) * (y - 24) / 90;
      poly([[t0, 24], [t1, 24], [b1, 114], [b0, 114]], (x, y) => {
        const u = (x - L(y)) / (R(y) - L(y));
        if (Math.sin(u * 17 + Math.sin(y * 0.11 + ph * 3) * 2) > 0.9) return K;
        return dith(clamp(u * 0.45 - 0.05), x, y);
      }, 3);
      poly([[b0, 115], [b1, 115], [b1, 120], [b0, 120]], tn(0.65), 2);
      for (let y = 40 + ph * 9; y < 110; y += 22) {
        ln([[L(y), y], [R(y), y]], K, 3); ln([[L(y) + 1, y + 2], [R(y) - 1, y + 2]], W);
        put(Math.round(L(y) + 4), y + 6, K); put(Math.round(R(y) - 5), y - 4, K);
      }
    }
  });
  function art(f) {
    blit(bog);
    // 水溜まり
    for (const [x, y, rx, ry, ph] of [[32, 79, 14, 9, 0], [122, 54, 10, 7, 12]]) {
      ell(x, y, rx, ry, vg(y - ry, y + ry, 1, 0.6), 2);
      const k = (f + ph) % 24;
      if (k < 16) arc(x + 2, y + 1, 2 + k * 0.5, 1 + k * 0.28, 0, TAU, W);
      ln([[x - rx + 4, y - 3], [x - rx + 9, y - 4]], W, 2);
    }
    // 木板を流れる雨の光
    for (const [x, ph] of [[65, 0], [97, 24]]) {
      const s = (f + ph) % 48, y = 30 + s * 1.6;
      ln([[x - 3, y], [x + 1, y + 4]], W, 3); ln([[x - 2, y + 1], [x + 1, y + 4]], K);
    }
    // 白い小花
    for (const [x, y] of [[31, 45], [40, 56], [24, 100], [119, 83], [128, 98], [111, 37], [39, 34], [115, 102]]) {
      ln([[x, y], [x, y + 6]], K, 3);
      for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [-2, 3], [2, 3]]) ell(x + dx, y + dy, 1.8, 1.8, W, 1);
      ell(x, y, 1.2, 1.2, K, 0);
    }
    // そよぐ草穂
    for (const [bx, by, h, ph] of [[28, 68, 32, 0], [128, 80, 34, 2], [40, 108, 28, 4], [125, 110, 26, 1]]) {
      const s = Math.sin(f * TAU / 24 + ph) * 5;
      for (let k = -1; k <= 1; k++) {
        const tx = bx + k * 7 + s, ty = by - h + Math.abs(k) * 7;
        stroke([[bx + k, by], [bx + k * 4 + s * 0.4, by - h * 0.6], [tx, ty]], 2.2, W, 1.5);
        ell(tx, ty - 3, 2.6, 5, hatch(1, 1, 3), 1.5, s * 0.04);
      }
    }
    twinkle(f, 4, 33, 77, 7);
    twinkle(f, 28, 120, 52, 6);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return terr_peat_bog_boardwalk_mono;
}
]);
