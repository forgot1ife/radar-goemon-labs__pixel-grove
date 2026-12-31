window.pixelBatch("8521-mono",[
function(){
const gui_boss_phase_gems_mono = (() => {
  // 強敵の残り段階を示す三連の紅玉マークUI　1bit 12fps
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

  const plate = bake(() => {
    // 両端の角飾り
    for (const d of [-1, 1]) {
      const X = v => 78 + d * v;
      for (const s of [-1, 1]) {
        const Y = v => 78 + s * v;
        poly([[X(48), Y(22)], [X(62), Y(52)], [X(59), Y(28)], [X(65), Y(16)], [X(57), Y(10)]], tn(0.45), 3);
        ln([[X(52), Y(23)], [X(59), Y(43)]], W, 2);
      }
    }
    // 鉄枠
    poly([[24, 46], [132, 46], [142, 64], [142, 92], [132, 110], [24, 110], [14, 92], [14, 64]], vg(46, 110, 0.25, 0.85), 3);
    ln([[24, 49], [132, 49]], W, 2); ln([[17, 65], [25, 50]], W, 2);
    poly([[27, 55], [129, 55], [136, 66], [136, 90], [129, 101], [27, 101], [20, 90], [20, 66]], tn(0.9), 2);
    ln([[28, 103], [128, 103]], W);
    for (const [x, y] of [[17, 68], [139, 68], [17, 88], [139, 88], [55, 50], [101, 50], [55, 106], [101, 106]]) {
      ell(x, y, 2.6, 2.6, ball(x, y, 3, 3, 0, 0.6), 1.5);
    }
    // 上下の紋
    poly([[64, 46], [78, 24], [92, 46], [78, 54]], (x, y) => (x < 78 ? dith(0.1, x, y) : dith(0.6, x, y)), 3);
    poly([[66, 110], [78, 130], [90, 110], [78, 104]], (x, y) => (x < 78 ? dith(0.25, x, y) : dith(0.72, x, y)), 3);
    ln([[78, 27], [78, 33]], K); ln([[78, 116], [78, 126]], K);
  });
  function art(f) {
    blit(plate);
    const pulse = 0.5 - 0.5 * Math.cos(f * TAU / 16);
    ell(78, 39, 5, 5, pulse > 0.5 ? ball(78, 39, 5, 5, 0, 0.2) : ball(78, 39, 5, 5, 0.5, 1), 2);
    [43, 78, 113].forEach((x, i) => {
      const hot = i === 2 && pulse > 0.55, y = 78;
      poly([[x, y - 24], [x + 17, y], [x, y + 24], [x - 17, y]], (px, py) => dith(px + py < x + y ? 0.08 : 0.55, px, py), 2.5);
      poly([[x, y - 18], [x + 13, y], [x, y + 18], [x - 13, y]], K, 0);
      // 紅玉の切子面
      const face = [[x, y - 17], [x + 12, y], [x, y + 17], [x - 12, y]];
      const mid = [[x, y - 8], [x + 6, y], [x, y + 8], [x - 6, y]];
      const tones = hot ? [0, 0.18, 0.4, 0.08] : [0.45, 0.72, 0.92, 0.6];
      [[3, 0], [0, 1], [1, 2], [2, 3]].forEach(([a, b], k) => {
        const order = [0, 1, 2, 3][k];
        poly([face[a], face[b], mid[b], mid[a]], tn(tones[order]), 0);
      });
      poly(mid, hot ? W : tn(0.6), 0);
      for (let k = 0; k < 4; k++) ln([face[k], mid[k]], hot ? K : W);
      ln(mid.concat([mid[0]]), hot ? K : W);
      ln([[x - 8, y - 3], [x - 2, y - 11]], W, 3);
      ell(x + 3, y + 9, 1.3, 1.3, W, 0);
      const g1 = (f - i * 6 + 48) % 48;
      if (g1 < 8) {
        const s = y - 13 + g1 * 3.6, w = Math.max(0, 11 - Math.abs(s - y) * 0.7);
        ln([[x - w, s + 3], [x + w, s - 3]], W, 2);
      }
    });
    if (pulse > 0.55) {
      const r = (pulse - 0.55) * 12;
      for (const [dx, dy] of [[-0.6, -1], [0.6, -1], [-0.6, 1], [0.6, 1]]) {
        stroke([[113 + dx * 22, 78 + dy * (28 + r)], [113 + dx * (27 + r), 78 + dy * (36 + r)]], 3, W, 2);
      }
      spark(109, 70, pulse > 0.85 ? 10 : 6);
    }
    twinkle(f, 30, 30, 30, 9);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return gui_boss_phase_gems_mono;
},
function(){
const veh_airport_pushback_tug_mono = (() => {
  // 旅客機を押し出す黄色いプッシュバック車　1bit 12fps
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
  function vg(y0, y1, a, b) {
    return (x, y) => dith(a + (b - a) * clamp((y - y0) / (y1 - y0)), x, y);
  }
  function hatch(dx, dy, gap, wd = 1, c = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < wd ? c : bg);
  }

  function art(f) {
    const bob = f % 8 < 4 ? 0 : 1;
    // 牽引バー
    stroke([[18, 105], [46, 101]], 7, hatch(1, 0, 5), 2.5);
    arc(17, 105, 6, 6, 0, TAU, K, 6);
    arc(17, 105, 6, 6, 0, TAU, W, 2);
    rect(31, 96, 7, 14, tn(0.7), 2);
    // 車体
    const body = [[34, 80], [42, 70], [78, 68], [86, 38], [119, 38], [126, 68], [141, 74], [144, 108], [134, 116], [44, 116], [32, 104]];
    poly(body.map(q => [q[0], q[1] + bob]), (x, y) => dith(clamp((y - 68) / 90 - 0.22 + (x > 126 ? 0.18 : 0)), x, y), 3);
    ln([[44, 72 + bob], [76, 70 + bob]], W, 2); ln([[88, 41 + bob], [117, 41 + bob]], W, 2);
    // 運転席の窓
    poly([[88, 45 + bob], [116, 45 + bob], [120, 67 + bob], [82, 67 + bob]], vg(45, 68, 0.95, 0.55), 2);
    ln([[103, 45 + bob], [103, 66 + bob]], K, 4);
    ln([[89, 61 + bob], [97, 49 + bob]], W, 2); ln([[94, 63 + bob], [99, 56 + bob]], W);
    // 腰の警戒縞
    poly([[36, 87 + bob], [141, 87 + bob], [141, 96 + bob], [36, 96 + bob]], (x, y) => ((x + y - bob) % 12 < 6 ? K : W), 1.5);
    ell(41, 79 + bob, 5.5, 5.5, ball(41, 79, 6, 6, 0, 0.45), 2);
    rect(136, 77 + bob, 5, 9, K, 1);
    for (let y = 75; y < 85; y += 3) ln([[53, y + bob], [72, y + bob]], K);
    // 太い車輪
    for (const x of [59, 117]) {
      arc(x, 114, 27, 27, Math.PI * 1.1, Math.PI * 1.9, K, 7);
      arc(x, 114, 27, 27, Math.PI * 1.15, Math.PI * 1.85, W, 2);
      ell(x, 114, 23, 23, K, 2);
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12 - f * TAU / 48;
        ln([[x + Math.cos(a) * 17, 114 + Math.sin(a) * 17], [x + Math.cos(a) * 21, 114 + Math.sin(a) * 21]], W, 3);
      }
      ell(x, 114, 13, 13, ball(x, 114, 13, 13, 0, 0.8), 1.5);
      for (let k = 0; k < 4; k++) {
        const a = k * TAU / 4 - f * TAU / 24;
        ln([[x, 114], [x + Math.cos(a) * 10, 114 + Math.sin(a) * 10]], K, 3);
      }
      ell(x, 114, 3.5, 3.5, W, 2);
    }
    // 青い回転灯
    const ph = Math.floor(f / 3) % 4;
    rect(48, 62 + bob, 20, 8, tn(0.7), 2);
    poly([[50, 63 + bob], [50, 54 + bob], [54, 49 + bob], [62, 49 + bob], [66, 54 + bob], [66, 63 + bob]], tn(0.55), 2);
    rect(51 + ph * 3, 52 + bob, 5, 11, W);
    const d = ph < 2 ? -1 : 1, len = ph % 2 ? 1 : 0.65;
    for (const dy of [-0.55, 0, 0.55]) {
      stroke([[58 + d * 15, 56 + bob + dy * 15], [58 + d * (17 + 14 * len), 56 + bob + dy * (17 + 14 * len)]], 3, W, 1.5);
    }
    stroke([[58, 41 + bob], [58, 36 + bob - (ph % 2) * 4]], 3, W, 1.5);
    // 排気の煙
    for (const off of [0, 8]) {
      const k = (f + off) % 16;
      if (k < 11) ell(139 - k * 0.3, 132 - k * 1.6, 2 + k * 0.35, 2 + k * 0.35, k < 6 ? W : tn(0.2), 1.5);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return veh_airport_pushback_tug_mono;
},
function(){
const bld_wooden_beehouse_alpine_mono = (() => {
  // 色分け巣箱の入口が並ぶアルプスの養蜂館　1bit 12fps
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

  const house = bake(() => {
    // 石積みの基礎
    poly([[22, 124], [134, 124], [138, 141], [18, 141]], tn(0.25), 3);
    for (let y = 130; y < 140; y += 7) {
      ln([[21, y], [136, y]], K, 2);
      for (let x = 28 + ((y >> 2) % 2) * 8; x < 132; x += 17) ln([[x, y - 6], [x, y]], K, 2);
    }
    // 板壁
    poly([[25, 66], [78, 32], [131, 66], [131, 124], [25, 124]], (x, y) => (y % 8 === 0 ? K : dith(0.3 + (x - 78) / 400, x, y)), 3);
    // 屋根窓
    ell(78, 52, 9, 9, W, 3);
    ln([[70, 52], [86, 52]], K, 2); ln([[78, 44], [78, 60]], K, 2);
    // 色分け巣箱パネル（模様で塗り分け）
    rect(32, 66, 92, 55, K, 1);
    const paint = [
      () => W,
      (x, y) => (((x + y) % 5) < 2 ? K : W),
      (x, y) => dith(0.6, x, y),
      (x, y) => ((x % 4) < 2 && (y % 4) < 2 ? K : W)
    ];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const x = 34 + c * 23, y = 68 + r * 18, h = (c + r * 2 + (r === 2 ? 1 : 0)) % 4;
        rect(x, y, 19, 14, paint[h]);
        ln([[x, y], [x + 18, y]], W); ln([[x, y], [x, y + 13]], W);
        rect(x + 4, y + 7, 11, 4, K);
        ln([[x + 3, y + 11], [x + 15, y + 11]], W, 2);
      }
    }
    // 大屋根
    for (const d of [-1, 1]) {
      const X = v => 78 + d * v;
      poly([[X(0), 18], [X(65), 62], [X(65), 74], [X(0), 31]], (x, y) => dith(d < 0 ? 0.55 : 0.82, x, y), 3);
      ln([[X(1), 20], [X(63), 62]], W, 2);
      for (let v = 8; v < 64; v += 9) ln([[X(v), 18 + v * 0.67], [X(v - 2), 30 + v * 0.66]], K, 2);
    }
    rect(22, 121, 112, 6, tn(0.15), 2);
  });
  function art(f) {
    blit(house);
    // 風見
    const a = Math.sin(f * TAU / 48) * 0.9 + 0.2;
    const w = Math.cos(a) * 19, s = w < 0 ? -1 : 1;
    ln([[78, 12], [78, 20]], K, 3);
    stroke([[78 - w, 13], [78 + w, 13]], 3, W, 1.5);
    poly([[78 + w, 8], [78 + w + s * 7, 13], [78 + w, 18]], W, 1.5);
    poly([[78 - w, 13], [78 - w - s * 6, 8], [78 - w + s * 2, 8], [78 - w + s * 6, 13], [78 - w + s * 2, 18], [78 - w - s * 6, 18]], hatch(1, 1, 3), 1.5);
    // 出入りする蜜蜂
    const bees = [[43, 78, 22, 40, 0], [112, 96, 135, 72, 12], [66, 114, 21, 110, 24], [89, 78, 135, 115, 36]];
    for (const [hx, hy, ax, ay, ph] of bees) {
      const k = (f + ph) % 48;
      const u = k < 24 ? k / 24 : 1 - (k - 24) / 24;
      const x = hx + (ax - hx) * u + Math.sin(k * TAU / 12) * 4 * u, y = hy + (ay - hy) * u + Math.cos(k * TAU / 8) * 4 * u;
      if (f % 4 < 2) { ell(x - 1, y - 5, 2.6, 4, W, 1.5, -0.5); ell(x + 3, y - 5, 2.6, 4, W, 1.5, 0.5); }
      else { ell(x - 2, y - 3, 4, 2.2, W, 1.5); ell(x + 4, y - 3, 4, 2.2, W, 1.5); }
      ell(x, y, 5, 3.6, (px) => (Math.floor(px - x + 20) % 4 < 2 ? W : K), 2);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return bld_wooden_beehouse_alpine_mono;
},
function(){
const eq_origami_crane_bow_mono = (() => {
  // 折り鶴の翼が弓幹を成す和紙と竹の霊弓　1bit 12fps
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
  function hatch(dx, dy, gap, wd = 1, c = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < wd ? c : bg);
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
    const s = Math.sin(f * TAU / 48), flap = Math.sin(f * TAU / 24) * 4.5;
    // 弓弦
    const string = [[48, 18], [24, 78], [48, 138]];
    ln(string, K, 4); ln(string, W, 1);
    // 竹の弓幹
    const limb = [[44, 17], [58, 19], [78, 28], [96, 43], [105, 61], [101, 75], [105, 91], [96, 109], [78, 126], [58, 137], [44, 139]];
    stroke(limb, 10, (x, y) => dith(clamp(0.05 + Math.max(0, y - 40) / 260), x, y), 3);
    ln(limb.map(q => [q[0] - 2, q[1] + (q[1] < 78 ? 2 : -2)]), K);
    for (const [x, y, k] of [[73, 26, -1], [103, 56, -0.2], [103, 98, 0.2], [73, 129, 1]]) {
      ln([[x - 5, y - k * 3 + 2], [x + 4, y + k * 3 - 2]], K, 3);
    }
    for (const [x, y] of [[47, 18], [47, 138]]) ell(x, y, 5.5, 5.5, ball(x, y, 6, 6, 0.3, 1), 2);
    // 折り紙の翼（上は紅、下は白）
    const wing = (d, red) => {
      const Y = v => 78 + d * v;
      const tip = [130 + flap * 0.6, Y(55 + flap)];
      poly([[96, Y(9)], [103, Y(31)], tip, [115, Y(20)]], red ? tn(0.75) : tn(0.1), 2.5);
      poly([[101, Y(15)], [103, Y(31)], tip], red ? K : tn(0.35), 0);
      ln([[101, Y(15)], tip], red ? W : K);
      poly([[98, Y(6)], [131, Y(17 + flap * 0.6)], [137, Y(36 + flap)], [111, Y(21)]], red ? tn(0.5) : W, 2.5);
      poly([[104, Y(11)], [130, Y(31 + flap)], [111, Y(21)]], red ? tn(0.85) : tn(0.25), 1);
      ln([[99, Y(7)], [137, Y(36 + flap)]], red ? W : K);
      ln([[108, Y(9)], [133, Y(18 + flap * 0.6)]], red ? W : K);
    };
    wing(-1, true);
    wing(1, false);
    // 鶴の首と尾
    poly([[102, 69], [119, 60], [126, 42 - flap * 0.5], [129, 57], [121, 72], [106, 76]], (x, y) => dith(clamp((x - 112) / 34), x, y), 2.5);
    poly([[126, 42 - flap * 0.5], [140, 50 - flap * 0.5], [128, 50 - flap * 0.3]], tn(0.7), 2);
    put(127, Math.round(47 - flap * 0.5), K);
    poly([[102, 85], [136, 104 + flap], [112, 93], [104, 93]], tn(0.6), 2.5);
    // 握り
    rect(93, 65, 16, 27, (x, y) => ((x + y) % 6 < 3 ? K : dith(0.45, x, y)), 2);
    // 光の矢
    rect(17, 76, 108, 5, W, 2.5);
    for (let x = 20; x < 122; x += 2) put(x, 80, K);
    poly([[117, 67], [141, 78], [117, 89], [125, 78]], (x, y) => (y > 78 ? dith(0.3, x, y) : W), 2.5);
    for (const d of [-1, 1]) {
      poly([[19, 78], [13, 78 + d * 15], [27, 78 + d * 13], [40, 78 + d * 3]], d < 0 ? hatch(1, 1, 4) : hatch(1, -1, 4), 2);
    }
    for (let k = 0; k < 3; k++) {
      const x = 34 + ((f * 4 + k * 32) % 82);
      ln([[x, 78], [x + 5, 78]], K);
    }
    // 光の粒と穂先の瞬き
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 12) % 48) / 48;
      const x = 86 - u * 62, y = 78 + (k % 2 ? 1 : -1) * (10 + u * 18 + s * 2);
      if (u < 0.85) {
        const r = u < 0.45 ? 4 : 2;
        poly([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], W, 1.5);
      }
    }
    const t = f % 24;
    spark(134, 78, t < 12 ? [3, 5, 7, 9, 9, 8, 7, 6, 5, 4, 3, 3][t] : 3);
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return eq_origami_crane_bow_mono;
},
function(){
const nat_snow_plant_crimson_mono = (() => {
  // 雪解けの森から突き出る真っ赤なユキノハナ　1bit 12fps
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

  const soil = bake(() => {
    ell(78, 128, 64, 15, (x, y) => dith(noise(x >> 1, y >> 1) > 0.6 ? 0.9 : 0.6, x, y), 3);
    for (let i = 0; i < 46; i++) {
      const x = 22 + Math.floor(noise(i, 7) * 108), y = 119 + Math.floor(noise(i, 8) * 20);
      ln([[x, y], [x + 7, y + (i % 2 ? 3 : -3)]], i % 3 ? W : K);
    }
    for (const [cx, cy, rx, ry] of [[36, 122, 26, 13], [22, 127, 12, 8], [117, 124, 25, 12], [133, 128, 11, 7]]) {
      ell(cx, cy, rx, ry, ball(cx, cy, rx, ry, 0, 0.42), 2);
    }
  });
  const stem = bake(() => {
    stroke([[78, 123], [78, 56]], 28, cylT(64, 92, 0.3, 1), 3);
  });
  const front = bake(() => {
    for (const [cx, cy, rx, ry] of [[54, 132, 19, 9], [98, 133, 21, 8], [77, 137, 15, 6]]) {
      ell(cx, cy, rx, ry, ball(cx, cy, rx, ry, 0, 0.36), 2);
    }
    // 針葉樹の落葉
    for (const [x0, y0, x1, y1] of [[16, 134, 37, 141], [27, 141, 43, 130], [106, 140, 130, 133], [119, 137, 128, 143], [62, 141, 77, 134], [33, 115, 44, 118], [112, 117, 123, 113]]) {
      ln([[x0, y0], [x1, y1]], K, 4); ln([[x0, y0], [x1, y1]], W, 1);
      ln([[(x0 + x1) >> 1, (y0 + y1) >> 1], [((x0 + x1) >> 1) + 5, ((y0 + y1) >> 1) - 4]], K, 2);
    }
  });
  function art(f) {
    blit(soil);
    blit(stem);
    const sw = Math.sin(f * TAU / 48) * 1.8;
    // 炎形の鱗片（先は上外へ反る）
    const scale = (x, y, d, w, h, light) => {
      const tip = [x + d * (w + 3) + sw * (d || 1), y - h];
      poly([[x - w * 0.8, y - 2], [x - w * 0.65, y - h * 0.5], tip, [x + w * 0.75, y - h * 0.45], [x + w * 0.8, y], [x, y + 6]],
        (px, py) => dith(clamp((light ? 0.34 : 0.62) + (py - y + h * 0.4) / h * 0.45 + (px - x) / 40), px, py), 2.5);
      ln([[x, y + 1], [x + d * w * 0.4, y - h * 0.5], tip], W, 2);
      put(Math.round(tip[0]), Math.round(tip[1]), W);
    };
    // 下向きの小さな鐘花
    const bell = (x, y) => {
      poly([[x - 4, y - 5], [x + 4, y - 5], [x + 6, y + 5], [x + 9, y + 8], [x - 9, y + 8], [x - 6, y + 5]], (px, py) => dith(clamp(0.05 + (px - x) / 20 + 0.25), px, py), 2.5);
      ln([[x - 6, y + 6], [x + 6, y + 6]], K);
      ln([[x - 3, y - 3], [x - 4, y + 3]], W, 2);
      for (let k = -4; k <= 4; k += 4) ell(x + k, y + 10, 1.4, 1.4, W, 1.5);
    };
    // 下の鱗片
    scale(62, 116, -1, 8, 25, false); scale(94, 115, 1, 8, 27, false);
    scale(65, 98, -1, 7, 27, true); scale(91, 95, 1, 7, 27, false);
    scale(78, 39, 0, 8, 24, true);
    scale(72, 49, -1, 9, 23, false); scale(85, 49, 1, 9, 23, false);
    scale(78, 60, 0, 10, 22, true);
    scale(67, 69, -1, 10, 24, true); scale(90, 67, 1, 10, 24, false);
    bell(78, 59);
    scale(78, 83, 0, 10, 20, false);
    scale(64, 92, -1, 11, 24, true); scale(92, 90, 1, 11, 24, false);
    bell(68, 76); bell(89, 79);
    scale(78, 103, 0, 11, 20, true);
    scale(64, 112, -1, 11, 24, false); scale(92, 110, 1, 11, 24, true);
    bell(78, 98);
    scale(73, 123, -1, 10, 20, true); scale(85, 121, 1, 10, 20, false);
    bell(65, 106); bell(92, 103);
    blit(front);
    // 瑞々しい光の移動
    const k = f % 48;
    if (k < 30) { const y = 108 - k * 2.6; ln([[71, y], [71, y - 4], [74, y - 8]], W, 3); }
    // きらめく雪粒
    twinkle(f, 0, 27, 112, 8);
    twinkle(f, 12, 126, 51, 9);
    twinkle(f, 24, 32, 45, 9);
    twinkle(f, 36, 119, 117, 8);
    for (const [x, y0, ph] of [[22, 18, 0], [46, 14, 30], [110, 12, 14], [135, 28, 40], [128, 70, 6], [25, 70, 22]]) {
      const t = (f + ph) % 48;
      ell(x + Math.sin(t * TAU / 24) * 4, y0 + t * 0.7, 2, 2, W, 1.5);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    return finish();
  };
})();
return nat_snow_plant_crimson_mono;
},
function(){
const mon_music_box_fox_mono = (() => {
  // オルゴール狐　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const grad = (ax, ay, a, bx, by, b) => (x, y) => {
    const u = bx - ax, v = by - ay;
    return th(x, y) < a + (b - a) * lim(((x - ax) * u + (y - ay) * v) / (u * u + v * v)) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = lim(-0.5 * u - 0.6 * v + 0.64 * z);
    return th(x, y) < hi - (hi - lo) * l * 1.2 ? K : W;
  };
  // 軸に沿った丸棒の陰影
  const rod = (ax, ay, bx, by, r, lo, hi) => {
    const L = Math.hypot(bx - ax, by - ay) || 1;
    let nx = -(by - ay) / L, ny = (bx - ax) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - ax) * nx + (y - ay) * ny) / r;
      return th(x, y) < lo + (hi - lo) * lim(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function twinkle(t, at, x, y, r) {
    const k = (t - at + 48) % 48;
    if (k < 12) star(x, y, (r || 6) * Math.sin((k + 1) / 13 * Math.PI));
  }
  // 白ふちの黒い音符
  function note(x, y, s) {
    for (let pass = 0; pass < 2; pass++) {
      const c = pass ? K : W, e = pass ? 0 : 1.6;
      ell(x, y, 3.2 * s + e, 2.4 * s + e, c, 0, -0.4);
      line([[x + 2.5 * s, y], [x + 2.5 * s, y - 11 * s]], c, pass ? 2 : 5);
      line([[x + 3 * s, y - 11 * s], [x + 7 * s, y - 7 * s], [x + 6 * s, y - 4 * s]], c, pass ? 2 : 5);
    }
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  const glaze = (cx, cy, rx, ry) => ball(cx, cy, rx, ry, -0.25, 0.62);
  const tail = layer(() => {
    const p = bez([82, 128], [46, 146], [18, 122], [36, 90], 22);
    tube(p.slice(0, 13), 9, 14, glaze(48, 122, 30, 26), 2);
    tube(p.slice(11), 14, 5, glaze(32, 108, 20, 26), 2);
    ell(36, 118, 10, 15, glaze(34, 114, 12, 18), 0, 0.6);
    line(bez([60, 133], [44, 136], [28, 124], [27, 108], 14), K);
    line(bez([52, 126], [42, 122], [36, 114], [36, 102], 10), K);
    box(31, 82, 10, 9, rod(36, 82, 36, 92, 5, 0.05, 0.8), 2);
    line([[31, 86], [41, 86]], K);
  });
  const fox = layer(() => {
    ell(97, 108, 27, 28, glaze(94, 100, 32, 34), 2);
    ell(78, 124, 19, 16, glaze(76, 118, 22, 20), 2);
    ell(74, 139, 13, 5, W, 2);
    for (const x of [95, 115]) {
      tube([[x, 106], [x + 1, 137]], 7, 6, rod(x, 106, x + 1, 137, 7, -0.1, 0.6), 2);
      ell(x + 2, 139, 9, 5, W, 2);
      line([[x + 1, 139], [x + 1, 143]], K); line([[x + 5, 139], [x + 5, 143]], K);
    }
    // 背の音盤櫛
    ell(77, 107, 17, 13, dn(0.75), 2, -0.25);
    ell(77, 107, 14, 10, grad(66, 98, 0.05, 90, 118, 0.6), 0, -0.25);
    for (let i = 0; i < 7; i++) line([[67 + i * 3.6, 101 - i * 0.6], [68 + i * 3.6, 114 - i * 1.6]], K);
    line([[65, 103], [88, 97]], K, 2);
    // 耳
    for (const [a, b, c] of [[[79, 56], [78, 17], [100, 43]], [[106, 42], [128, 18], [128, 58]]]) {
      poly([a, b, c], W, 2);
      const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
      poly([[a[0] * 0.55 + m[0] * 0.45, a[1] - 6], [b[0] * 0.8 + m[0] * 0.2, b[1] * 0.8 + m[1] * 0.2], [c[0] * 0.55 + m[0] * 0.45, c[1] - 1]], dn(0.45), 1);
    }
    poly([[78, 60], [85, 45], [104, 39], [123, 45], [131, 62], [141, 74], [124, 80], [106, 87], [86, 81], [75, 72]], glaze(100, 56, 38, 34), 2);
    // 頬の毛
    line([[79, 70], [86, 73], [82, 76]], K); line([[129, 70], [123, 74], [128, 76]], K);
    for (const x of [92, 117]) {
      ell(x, 62, 3.6, 4.6, K, 0);
      box(x - 2, 59, 1.6, 1.6, W, 0);
      line([[x - 5, 56], [x - 1, 54], [x + 4, 55]], K);
    }
    poly([[102, 71], [110, 71], [106, 76]], K, 0);
    line([[106, 75], [106, 78], [102, 80]], K); line([[106, 78], [110, 80]], K);
    for (const x of [85, 124]) for (let i = 0; i < 3; i++) line([[x + i * 3, 71], [x + i * 3 - 2, 74]], K);
    line([[106, 43], [106, 52]], K, 2); line([[101, 46], [103, 51]], K); line([[111, 46], [109, 51]], K);
    // 首輪と鈴
    tube(bez([83, 82], [94, 92], [112, 94], [123, 80], 14), 3.2, 3.2, dn(0.7), 1.5);
    ell(105, 96, 7, 7, ball(105, 96, 7, 7, 0, 0.7), 2);
    line([[99, 97], [111, 97]], K); box(104, 99, 2, 3, K, 0);
  });
  function scene(t) {
    put(tail);
    // 回るぜんまい鍵
    const c = Math.abs(Math.cos(t / 48 * TAU * 2)), w = 3 + 11 * c;
    box(34, 66, 4, 16, rod(36, 66, 36, 82, 2.5, 0, 0.7), 2);
    for (const s of [-1, 1]) {
      const x = 36 + s * w;
      ell(x, 57, 2 + 9 * c, 12, ball(x, 57, 12, 13, -0.1, 0.75), 2);
      if (c > 0.25) ell(x, 57, 4.5 * c, 5.5, K, 0);
    }
    ell(36, 62, 4, 7, rod(36, 55, 36, 69, 4, 0, 0.8), 2);
    put(fox, 0, 0);
    twinkle(t, 6, 29 - 5 * c, 52, 6);
    twinkle(t, 26, 92, 92, 5);
    twinkle(t, 38, 122, 102, 4);
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48;
      if (k < 40) note([22, 52, 62][i] + Math.sin(k / 6 + i) * 4, 44 - k * 0.55, k > 33 ? 0.7 : 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_music_box_fox_mono;
},
function(){
const char_washi_paper_maker_mono = (() => {
  // 紙漉き職人　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const grad = (ax, ay, a, bx, by, b) => (x, y) => {
    const u = bx - ax, v = by - ay;
    return th(x, y) < a + (b - a) * lim(((x - ax) * u + (y - ay) * v) / (u * u + v * v)) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = lim(-0.5 * u - 0.6 * v + 0.64 * z);
    return th(x, y) < hi - (hi - lo) * l * 1.2 ? K : W;
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function twinkle(t, at, x, y, r) {
    const k = (t - at + 48) % 48;
    if (k < 12) star(x, y, (r || 6) * Math.sin((k + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  const man = layer(() => {
    poly([[53, 62], [66, 55], [91, 55], [104, 62], [110, 100], [47, 100]], grad(50, 60, 0.55, 108, 96, 0.92), 2);
    poly([[68, 56], [79, 76], [89, 56], [83, 55], [79, 66], [74, 55]], W, 1);
    line([[70, 58], [84, 80], [86, 98]], W, 2);
    line([[88, 58], [80, 72]], W, 2);
    ell(78, 36, 20, 21, ball(78, 34, 27, 28, -0.3, 0.45), 2);
    // 髪と鉢巻き
    poly([[57, 34], [57, 22], [66, 13], [80, 10], [93, 15], [99, 25], [99, 34], [94, 27], [62, 27]], K, 1);
    line([[68, 16], [78, 14]], W); line([[82, 16], [90, 19]], W);
    poly([[57, 24], [78, 21], [99, 24], [99, 32], [78, 29], [57, 32]], W, 2);
    box(74, 23, 8, 5, dn(0.7), 1);
    poly([[99, 25], [112, 17], [110, 26]], W, 2);
    poly([[99, 29], [113, 31], [108, 38]], W, 2);
    ell(99, 28, 3, 4, W, 1.5);
    for (const x of [69, 87]) {
      line([[x - 4, 40], [x - 2, 37], [x + 2, 37], [x + 4, 40]], K, 2);
      line([[x - 4, 34], [x + 4, 33]], K);
      for (let i = 0; i < 3; i++) line([[x - 4 + i * 3, 46], [x - 5 + i * 3, 48]], K);
    }
    line([[78, 39], [79, 43], [77, 44]], K);
    poly([[71, 47], [85, 47], [82, 52], [74, 52]], K, 1);
    line([[75, 51], [81, 51]], W);
  });
  const vat = layer(() => {
    poly([[14, 99], [142, 99], [131, 140], [25, 140]], grad(20, 100, 0.15, 136, 138, 0.65), 2);
    for (let x = 28; x <= 128; x += 14) line([[x, 110], [78 + (x - 78) * 0.9, 139]], K);
    for (const y of [119, 132]) {
      poly([[16 + (y - 99) * 0.27, y], [140 - (y - 99) * 0.27, y], [139 - (y - 99) * 0.27, y + 4], [17 + (y - 99) * 0.27, y + 4]], dn(0.75), 1);
      for (let x = 34; x < 126; x += 18) dot(x, y + 1, W);
    }
    for (const y of [113, 127]) for (let x = 32; x < 118; x += 27) line([[x, y], [x + 7, y - 1], [x + 14, y]], K);
    poly([[10, 94], [146, 94], [142, 107], [14, 107]], grad(78, 94, 0.05, 78, 108, 0.45), 2);
    poly([[18, 96], [138, 96], [134, 105], [22, 105]], dn(0.6), 1);
  });
  function scene(t) {
    const s = wave(t, 2), dy = Math.round(s * 3), tilt = Math.round(wave(t, 2, 1.2) * 3);
    put(man, 0, dy > 1 ? 1 : 0);
    put(vat);
    for (let i = 0; i < 6; i++) {
      const x = 22 + i * 20 + Math.round(wave(t, 1, i) * 4);
      line([[x, 101 + (i & 1) * 2], [x + 8, 101 + (i & 1) * 2]], W);
    }
    // 簀桁
    const ly = 82 + dy - tilt, ry = 82 + dy + tilt;
    poly([[38, ly], [118, ry], [127, ry + 17], [29, ly + 17]], dn(0.55), 2);
    poly([[41, ly + 3], [115, ry + 3], [121, ry + 14], [35, ly + 14]], W, 1);
    for (let i = 1; i < 15; i++) {
      const u = i / 15;
      line([[41 + 74 * u, ly + 3 + (ry - ly) * u], [35 + 86 * u, ly + 14 + (ry - ly) * u]], (i % 5) ? W : K);
      if (i % 5) for (let k = 5; k < 14; k += 3) dot(41 + 74 * u - k * 0.4 + 2, ly + k + (ry - ly) * u, K);
    }
    line([[29, ly + 19], [127, ry + 19]], K, 2);
    // 腕と手
    for (const [sx, hx, hy, side] of [[57, 35, ly + 9, -1], [100, 122, ry + 9, 1]]) {
      tube([[sx, 64 + (dy > 1 ? 1 : 0)], [sx + side * 17, 76 + dy * 0.5], [hx + side * 2, hy - 8]], 9, 6.5, dn(0.75), 2);
      line([[sx + side * 3, 62], [sx + side * 17, 72 + dy * 0.5], [hx + side * 4, hy - 13]], W);
      line([[hx - 5, hy - 10], [hx + 6, hy - 6]], W, 2);
      ell(hx, hy, 6.5, 5.5, ball(hx, hy, 8, 7, -0.3, 0.5), 2);
      line([[hx - 3, hy], [hx - 3, hy + 4]], K); line([[hx + 1, hy + 1], [hx + 1, hy + 5]], K);
    }
    // 水しぶき
    for (let i = 0; i < 5; i++) {
      const k = (t + i * 5) % 24, side = i & 1 ? 1 : -1;
      if (k > 13) continue;
      const x = 78 + side * (53 + k * 0.8 + i), y = 94 - Math.sin(k / 13 * Math.PI) * (13 + i * 2);
      ell(x, y, k < 9 ? 1.8 : 1, k < 9 ? 2.4 : 1, W, 1.3);
    }
    twinkle(t, 4, 26, 74, 6);
    twinkle(t, 27, 133, 70, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_washi_paper_maker_mono;
},
function(){
const tool_wood_mortise_gauge_mono = (() => {
  // 白木毛引　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const grad = (ax, ay, a, bx, by, b) => (x, y) => {
    const u = bx - ax, v = by - ay;
    return th(x, y) < a + (b - a) * lim(((x - ax) * u + (y - ay) * v) / (u * u + v * v)) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = lim(-0.5 * u - 0.6 * v + 0.64 * z);
    return th(x, y) < hi - (hi - lo) * l * 1.2 ? K : W;
  };
  // 軸に沿った丸棒の陰影
  const rod = (ax, ay, bx, by, r, lo, hi) => {
    const L = Math.hypot(bx - ax, by - ay) || 1;
    let nx = -(by - ay) / L, ny = (bx - ax) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - ax) * nx + (y - ay) * ny) / r;
      return th(x, y) < lo + (hi - lo) * lim(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function twinkle(t, at, x, y, r) {
    const k = (t - at + 48) % 48;
    if (k < 12) star(x, y, (r || 6) * Math.sin((k + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  const plank = layer(() => {
    poly([[12, 124], [32, 112], [146, 112], [128, 124]], grad(12, 112, 0.02, 146, 124, 0.3), 2);
    poly([[12, 124], [128, 124], [128, 139], [12, 139]], dn(0.4), 2);
    poly([[128, 124], [146, 112], [146, 127], [128, 139]], dn(0.72), 2);
    for (const y of [128, 133]) line(bez([14, y], [44, y + 4], [84, y - 4], [126, y + 1], 20), K);
    for (const r of [3, 7]) line(arc(137, 126, r, r * 0.8, 0, TAU), W);
    line([[36, 114], [60, 115], [92, 114]], K);
  });
  const fence = layer(() => {
    // 胴（上面・正面・側面）
    poly([[55, 49], [70, 37], [103, 37], [88, 49]], grad(55, 37, 0, 103, 49, 0.25), 2);
    poly([[55, 49], [88, 49], [88, 113], [55, 113]], grad(56, 50, 0.08, 90, 112, 0.42), 2);
    poly([[88, 49], [103, 37], [103, 101], [88, 113]], dn(0.68), 2);
    for (const x of [60, 68, 80]) line(bez([x, 51], [x + 6, 70], [x - 4, 92], [x + 2, 111], 20), K);
    line(arc(74, 62, 3, 7, 0, TAU), K);
    for (const x of [93, 98]) line([[x, 100 - (x - 88)], [x, 52 - (x - 88)]], K);
    // 真鍮の締めネジ
    ell(79, 40, 9, 4, dn(0.55), 2);
    box(75, 27, 8, 13, rod(79, 27, 79, 40, 4, 0, 0.8), 2);
    for (const y of [31, 35]) line([[75, y], [83, y]], K);
    ell(79, 22, 14, 9, ball(79, 22, 15, 10, -0.15, 0.85), 2);
    for (let i = -2; i <= 2; i++) line([[79 + i * 5, 25 + (Math.abs(i) < 2 ? 2 : 0)], [79 + i * 5, 29 - Math.abs(i)]], K);
    line([[72, 19], [78, 17]], W, 2);
    // 通し穴
    poly([[57, 68], [75, 68], [75, 90], [57, 90]], K, 1);
  });
  function scene(t) {
    const d = Math.round(wave(t) * 8);
    put(plank);
    // 罫書き線
    for (const y of [115, 120]) line([[34 + (120 - y), y], [117 + d, y]], K, 1);
    // 奥へ抜ける棹
    const back = 26 + d;
    poly([[back, 69], [back + 14, 60], [88, 60], [74, 69]], grad(back, 60, 0, 80, 70, 0.2), 2);
    put(fence);
    const end = 130 + d;
    poly([[back, 69], [62, 69], [62, 89], [back, 89]], grad(back, 69, 0.05, 64, 89, 0.4), 2);
    poly([[60, 69], [end, 69], [end, 89], [60, 89]], grad(60, 70, 0.05, 64, 89, 0.42), 2);
    poly([[end, 69], [end + 11, 61], [end + 11, 81], [end, 89]], dn(0.65), 2);
    poly([[103, 69], [114, 61], [end + 11, 61], [end, 69]], grad(103, 60, 0, 140, 70, 0.2), 2);
    for (const r of [3, 6]) line(arc(end + 5, 75, r * 0.7, r, 0, TAU), W);
    for (const y of [74, 81]) line(bez([back + 2, y], [60, y + 3], [92, y - 3], [end - 2, y], 24), K);
    for (let x = back + 8; x < end - 8; x += 13) line([[x, 71], [x + 4, 71]], K);
    // 銀針二本
    for (const x of [end - 14, end - 4]) {
      box(x - 3, 89, 6, 5, dn(0.5), 1.5);
      poly([[x - 2, 94], [x + 3, 94], [x + 0.5, 115]], rod(x, 94, x, 114, 3, 0, 0.75), 1.5);
    }
    twinkle(t, 3, 70, 18, 7);
    twinkle(t, 22, end - 6, 112, 5);
    twinkle(t, 34, 89, 24, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_wood_mortise_gauge_mono;
},
function(){
const ui_pipette_gradient_bar_mono = (() => {
  // グラデUI　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const grad = (ax, ay, a, bx, by, b) => (x, y) => {
    const u = bx - ax, v = by - ay;
    return th(x, y) < a + (b - a) * lim(((x - ax) * u + (y - ay) * v) / (u * u + v * v)) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = lim(-0.5 * u - 0.6 * v + 0.64 * z);
    return th(x, y) < hi - (hi - lo) * l * 1.2 ? K : W;
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 傾けた座標系
  function frameAt(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function twinkle(t, at, x, y, r) {
    const k = (t - at + 48) % 48;
    if (k < 12) star(x, y, (r || 6) * Math.sin((k + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  const panel = layer(() => {
    round(13, 74, 131, 68, 14, grad(78, 74, 0.0, 78, 150, 0.35), 2.6);
    line([[27, 78], [129, 78]], K);
    for (let i = 0; i < 5; i++) {
      const x = 27 + i * 22;
      round(x, 122, 15, 12, 3, dn(0.1 + i * 0.21), 2);
      line([[x + 3, 125], [x + 6, 125]], W);
    }
  });
  const swatch = layer(() => {
    round(16, 24, 40, 40, 9, W, 2.6);
  });
  function scene(t) {
    const s = wave(t), kx = Math.round(78 + s * 27), mid = lim((kx - 40) / 76);
    put(panel);
    put(swatch);
    round(23, 31, 26, 26, 5, dn(0.12 + mid * 0.76), 1.5);
    line([[27, 35], [33, 35]], W, 2); line([[27, 35], [27, 41]], W, 2);
    // 帯
    const drift = wave(t, 2) * 0.05;
    round(34, 93, 88, 16, 8, (x, y) => (y < 97 && y > 94 ? W : th(x, y) < 0.04 + lim((x - 40) / 76 + drift) * 0.9 ? K : W), 2);
    ell(32, 101, 14, 14, ball(32, 101, 15, 15, 0.02, 0.6), 2.4);
    ell(124, 101, 14, 14, ball(124, 101, 15, 15, 0.45, 1.15), 2.4);
    ell(27, 95, 3, 2, W, 0); ell(119, 95, 3, 2, W, 0);
    // つまみ
    ell(kx, 101, 13, 13, W, 2.6);
    ell(kx, 101, 8, 8, dn(0.12 + mid * 0.76), 1.5);
    line(arc(kx, 101, 11, 11, 0.3, 1.9, 8), K);
    // スポイト
    const bob = Math.round(wave(t, 2, 0.6) * 3), F = frameAt(kx + 12, 56 + bob, 0.62);
    poly([F(-4, 6), F(4, 6), F(5, -18), F(-5, -18)], W, 2);
    poly([F(-3, 6), F(3, 6), F(4, -5), F(-4, -5)], dn(0.12 + mid * 0.76), 0);
    poly([F(-4, 6), F(4, 6), F(1, 20), F(-1, 20)], W, 2);
    poly([F(-9, -18), F(9, -18), F(9, -24), F(-9, -24)], dn(0.55), 2);
    tube([F(0, -28), F(0, -40)], 7, 8, dn(0.85), 2);
    line([F(-3, -28), F(-4, -40)], W, 2);
    line([F(-2, -2), F(-2, -15)], K);
    const tip = F(0, 24), k = t % 16;
    if (k < 10) ell(tip[0] - k * 0.3, tip[1] + k * 0.9, 2, 2.6, dn(0.12 + mid * 0.76), 1.3);
    twinkle(t, 8, 60, 36, 6);
    twinkle(t, 30, 136, 68, 5);
    twinkle(t, 40, 20, 68, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_pipette_gradient_bar_mono;
},
function(){
const ani_tufted_deer_mono = (() => {
  // マエガミジカ　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = lim(-0.5 * u - 0.6 * v + 0.64 * z);
    return th(x, y) < hi - (hi - lo) * l * 1.2 ? K : W;
  };
  // 軸に沿った丸棒の陰影
  const rod = (ax, ay, bx, by, r, lo, hi) => {
    const L = Math.hypot(bx - ax, by - ay) || 1;
    let nx = -(by - ay) / L, ny = (bx - ax) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - ax) * nx + (y - ay) * ny) / r;
      return th(x, y) < lo + (hi - lo) * lim(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 傾けた座標系
  function frameAt(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function twinkle(t, at, x, y, r) {
    const k = (t - at + 48) % 48;
    if (k < 12) star(x, y, (r || 6) * Math.sin((k + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  const fur = (lo, hi) => (x, y) => (((x * 3 + y * 5) % 17 === 0) && th(x, y) > 0.3 ? W : th(x, y) < lo + (hi - lo) * lim((y - 62) / 58) ? K : W);
  const trunk = layer(() => {
    for (const [x, k] of [[46, 0.86], [86, 0.86]]) {
      tube([[x, 103], [x + 3, 119], [x + 1, 136]], 6, 3.5, dn(k), 2);
      box(x - 3, 135, 9, 6, K, 1);
    }
    ell(20, 82, 8, 11, W, 2, -0.5);
    line([[17, 80], [21, 85]], K); line([[20, 76], [23, 80]], K);
    ell(59, 94, 41, 23, fur(0.45, 0.82), 2.4);
    ell(36, 92, 17, 20, fur(0.4, 0.82), 0);
    line(arc(38, 94, 17, 19, -1.0, 1.1, 14), K);
    for (const x of [33, 72]) {
      tube([[x, 101], [x + 2, 120], [x, 136]], 7.5, 3.8, rod(x, 100, x, 136, 7, 0.35, 0.9), 2);
      box(x - 4, 135, 10, 6, K, 1);
      line([[x - 2, 136], [x + 1, 136]], W);
    }
    ell(20, 86, 4, 6, W, 0, -0.5);
  });
  const skull = layer(() => {
    tube([[86, 92], [103, 66]], 14, 13, fur(0.4, 0.75), 2.2);
    ell(107, 60, 21, 19, ball(103, 54, 30, 28, 0.12, 0.85), 2.2);
    poly([[113, 55], [135, 68], [137, 77], [128, 83], [108, 76]], ball(122, 64, 24, 20, 0.05, 0.75), 2);
    ell(133, 72, 5, 5, K, 0);
    dot(132, 70, W); dot(133, 70, W);
    line([[136, 77], [128, 79], [118, 75]], K, 2);
    ell(113, 58, 5.5, 6, W, 0);
    ell(114, 59, 3.8, 4.4, K, 0);
    box(112, 56, 2, 2, W, 0);
    line([[107, 52], [113, 49], [119, 52]], K, 2);
    // 小さな牙
    for (const [x, y] of [[122, 80], [130, 80]]) poly([[x - 2.5, y - 2], [x + 2.5, y - 2], [x + 1, y + 10]], W, 1.6);
  });
  function scene(t) {
    const k = t % 48, hop = Math.round(Math.max(0, wave(t, 2)) * 3);
    const ear = (k < 8 ? Math.sin(k / 8 * Math.PI) : k >= 24 && k < 32 ? Math.sin((k - 24) / 8 * Math.PI) * 0.7 : 0);
    const sway = wave(t, 2, -0.8) * 2.4;
    for (let i = 0; i < 13; i++) {
      const x = [19, 23, 28, 53, 58, 96, 101, 106, 124, 129, 134, 138, 61][i];
      poly([[x - 2, 143], [x + (i % 3 - 1) * 3 + wave(t, 1, i) * 1.5, 131 + (i % 3) * 3], [x + 2, 143]], i % 2 ? dn(0.5) : W, 1.4);
    }
    put(trunk, 0, -hop);
    // 耳
    const E = (ox, oy, a) => {
      const F = frameAt(ox, oy - hop, a);
      poly([F(-7, 0), F(-10, -17), F(-3, -30), F(6, -19), F(7, 0)], fur(0.7, 0.7), 2.2);
      poly([F(-3, -4), F(-6, -17), F(-2, -24), F(3, -17), F(3, -4)], dn(0.25), 1);
      line([F(-2, -8), F(-3, -18)], W);
      line([F(-8, -18), F(-3, -29)], W, 2);
    };
    E(94, 50, -0.85 - ear * 0.35);
    put(skull, 0, -hop);
    E(122, 46, 0.6 + ear * 0.45);
    // 黒い前髪
    const y = -hop;
    poly([[94, 49 + y], [94 + sway, 35 + y], [101, 40 + y], [103 + sway, 24 + y], [108, 36 + y], [115 + sway, 21 + y], [114, 37 + y], [124 + sway, 31 + y], [119, 46 + y], [112, 50 + y], [106, 47 + y], [101, 51 + y]], K, 1.6);
    line([[103, 43 + y], [104 + sway * 0.7, 31 + y]], W);
    line([[110, 41 + y], [113 + sway * 0.7, 29 + y]], W);
    line([[99, 45 + y], [97 + sway * 0.5, 40 + y]], W);
    twinkle(t, 14, 138, 52, 5);
    twinkle(t, 34, 70, 48, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_tufted_deer_mono;
}
]);
