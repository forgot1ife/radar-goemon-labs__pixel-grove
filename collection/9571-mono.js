window.pixelBatch("9571-mono",[
function(){
const bg_harbor_sea_mono = (() => {
  // 青い港と水平線　12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N);
  let buf = new Uint8Array(N), clip = null;
  // d は黒の濃さ（0=白, 1=黒）
  function dith(d, x, y) { return d > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? K : W; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || clip[i]) buf[i] = c;
  }
  // test の内側を fill で塗り、外側に line px の縁取りを付ける
  function shape(x0, y0, x1, y1, test, fill, line = 0, edge = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { mark[y * S + x] = 1; list.push(y * S + x); }
      }
    }
    if (line) {
      const n = Math.ceil(line), r2 = line * line + line * 0.6;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - S] && mark[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b <= r2 && !mark[(y + b) * S + x + a]) put(x + a, y + b, edge);
          }
        }
      }
    }
    for (const i of list) {
      mark[i] = 0;
      const x = i % S, y = (i / S) | 0;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v >= 0 && (!clip || clip[i])) buf[i] = dith(v, x, y);
    }
  }
  function flush() {
    for (let i = 0; i < N; i++) screen[i] = buf[i] === K ? 0xff1a1010 : buf[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line, edge) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x + 0.01, y + 0.013), fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, edge) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, fill, line, edge);
  }
  function inRR(x, y, l, t, w, h, r) {
    if (x < l || y < t || x >= l + w || y >= t + h) return false;
    const dx = Math.max(l + r - x - 0.5, 0, x + 0.5 - (l + w - r));
    const dy = Math.max(t + r - y - 0.5, 0, y + 0.5 - (t + h - r));
    return dx * dx + dy * dy <= r * r;
  }
  function rrect(l, t, w, h, r, fill, line, edge) {
    shape(l, t, l + w - 1, t + h - 1, (x, y) => inRR(x, y, l, t, w, h, r), fill, line, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function lin(x0, y0, d0, x1, y1, d1) {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / len);
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) { put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K); }
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) { put(x - 1, y - 1, W); put(x + 1, y - 1, W); put(x - 1, y + 1, W); put(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  function bake(fn) {
    const prev = buf, saved = clip, layer = new Uint8Array(N);
    buf = layer; clip = null; fn(); buf = prev; clip = saved;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let i = 0; i < N; i++) if (layer[i]) put(i % S + dx, ((i / S) | 0) + dy, layer[i]);
  }
  function maskOf(test) {
    const m = new Uint8Array(N);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  const CARD = maskOf((x, y) => inRR(x, y, 18, 18, 120, 120, 10));
  const FRAME = bake(() => {
    rrect(14, 14, 128, 128, 14, (x, y) => inRR(x, y, 18, 18, 120, 120, 10) ? -1 : inRR(x, y, 17, 17, 122, 122, 11) ? 1 : inRR(x, y, 16, 16, 124, 124, 12) ? 0 : 1);
  });

  const LOOP = 96;
  const HZ = 78;

  const SEA = bake(() => {
    clip = CARD;
    shape(18, HZ, 137, 137, () => true, (x, y) => {
      const k = (y - HZ) / 58;
      return y < HZ + 2 ? 0.95 : 0.34 + 0.5 * k;
    }, 0);
    poly([[18, HZ], [18, 70], [26, 68], [33, 73], [42, 71], [52, HZ]], 0.55, 1.2);
    for (const x of [23, 29, 38]) rrect(x, 73, 3, 3, 0, 0, 0);
    line(18, HZ, 137, HZ, K, 1);
  });

  const SHORE = bake(() => {
    clip = CARD;
    poly([[88, 97], [95, 88], [102, 87], [108, 76], [132, 72], [138, 74], [138, 100], [122, 103], [108, 99]], (x, y) => ((x * 2 + y * 3) % 7 === 0 ? 0.95 : 0.5), 2);
    poly([[95, 88], [102, 87], [108, 76], [121, 75], [116, 85], [104, 90], [100, 95]], (x, y) => (noise(x, y) > 0.88 ? 0.7 : 0.1), 1);
    path([[121, 76], [118, 86], [124, 94], [122, 102]], K, 2);
    path([[104, 90], [110, 93], [108, 99]], K, 1);
    poly([[106, 78], [116, 73], [138, 71], [138, 76], [120, 79]], (x, y) => ((x + y * 2) % 3 === 0 ? 0.9 : 0.3), 1.2);
    const towerL = y => 110 + (74 - y) * 0.11, towerR = y => 128 - (74 - y) * 0.11;
    poly([[110, 75], [114, 41], [124, 41], [128, 75]], (x, y) => {
      const band = (y > 49 && y <= 56) || (y > 63 && y <= 70);
      const side = x > (towerL(y) + towerR(y)) / 2 + 2;
      return band ? (side ? 1 : 0.8) : side ? 0.32 : 0;
    }, 2);
    rrect(117, 70, 5, 6, 2, 1, 0);
    rrect(118, 45, 3, 3, 0, 1, 0);
    rrect(109, 38, 20, 4, 0, 0.1, 1.6);
    for (let x = 110; x < 129; x += 3) line(x, 34, x, 37, K, 1);
    line(109, 34, 128, 34, K, 1);
    rrect(114, 29, 10, 9, 0, 0, 1.6);
    line(117, 30, 117, 37, K, 1); line(121, 30, 121, 37, K, 1);
    poly([[111, 29], [119, 21], [127, 29]], px => (px < 116 ? 0.6 : 1), 1.6);
    line(119, 17, 119, 21, K, 2);

    poly([[18, 111], [66, 111], [78, 122], [18, 122]], (x, y) => ((y - 111) % 4 === 0 ? 0.8 : (x * 3 + y) % 17 === 0 ? 0.7 : 0.08), 2);
    poly([[18, 122], [78, 122], [78, 127], [18, 127]], 0.85, 1.6);
    for (const x of [28, 50, 72]) {
      rrect(x - 3, 124, 7, 14, 0, px => (px < x - 1 ? 0.3 : 0.9), 1.6);
      line(x - 5, 135, x + 6, 135, W, 1);
    }
    poly([[33, 117], [34, 106], [42, 106], [43, 117]], px => (px < 37 ? 0.55 : 1), 1.6, W);
    ell(38, 105, 6, 2.6, 0.9, 1.4, W);
    line(35, 108, 35, 114, W, 1);
    for (let a = 0; a < 6.3; a += 0.1) {
      put(54 + 6 * Math.cos(a), 116 + 3 * Math.sin(a), K);
      put(54 + 3.5 * Math.cos(a), 116 + 1.6 * Math.sin(a), K);
    }
    line(59, 116, 64, 118, K, 1);
  });

  function cloud(cx, cy, s) {
    const parts = [[-11, 0, 7], [-1, -5, 10], [10, -1, 8], [18, 2, 5]];
    shape(cx - 20 * s, cy - 17 * s, cx + 25 * s, cy + 5 * s, (x, y) => y <= cy + 4 * s && parts.some(([dx, dy, r]) => Math.hypot(x - cx - dx * s, y - cy - dy * s) <= r * s),
      (x, y) => (y > cy + s ? 0.3 : 0), 1.2);
  }

  function render(f) {
    clip = CARD;
    shape(18, 18, 137, HZ - 1, () => true, lin(0, 20, 0.72, 0, 74, 0.02), 0);
    for (let k = -1; k < 3; k++) {
      cloud(24 + k * 96 + f, 42, 1);
      cloud(70 + k * 96 + f, 60, 0.65);
    }
    blit(SEA);
    const a = f * Math.PI / 24;
    for (let row = 0; row < 8; row++) {
      const y = HZ + 5 + row * 7 + (row > 3 ? row - 3 : 0);
      for (let k = -1; k < 8; k++) {
        const x = 20 + k * 22 + ((row * 13) % 22) + Math.round(4 * Math.sin(a + row * 1.3));
        const n = 2 + row * 0.6 + 2 * Math.sin(a * 2 + k + row);
        if (n < 1.5) continue;
        line(x, y, x + n, y, W, 1);
        line(x + 2, y + 1, x + n + 2, y + 1, K, 1);
      }
    }
    blit(SHORE);
    const bob = Math.round(1.5 * Math.sin(a * 2)), bx = 78;
    line(bx - 1, 62 + bob, bx - 1, 99 + bob, K, 3);
    poly([[bx + 1, 64 + bob], [bx + 9, 79 + bob], [bx + 17, 94 + bob], [bx + 1, 94 + bob]], (x, y) => ((y - bob) % 10 === 4 ? 0.5 : x > bx + 9 ? 0.18 : 0), 1.8);
    poly([[bx - 4, 70 + bob], [bx - 18, 94 + bob], [bx - 4, 94 + bob]], (x, y) => ((x - y + 160) % 5 === 0 ? 0.8 : 0.18), 1.8);
    poly([[bx - 1, 58 + bob], [bx + 8 + Math.round(Math.sin(a * 4)), 61 + bob], [bx - 1, 64 + bob]], 1, 1, W);
    poly([[bx - 21, 97 + bob], [bx + 20, 97 + bob], [bx + 13, 106 + bob], [bx - 13, 106 + bob]], (x, y) => (y === 100 + bob || y === 101 + bob ? 0 : 0.94), 2, W);
    for (const [dx, n] of [[-14, 9], [1, 12], [-7, 6]]) {
      const y = 109 + bob + (dx === 1 ? 2 : dx === -7 ? 4 : 0);
      line(bx + dx, y, bx + dx + n, y, W, 1);
    }
    const flap = Math.floor(f / 6) % 2;
    for (const [x, y, s, ph] of [[42, 30, 7, 0], [64, 24, 5, 2], [95, 42, 6, 4]]) {
      const gx = x + Math.round(6 * Math.sin(f * Math.PI / 48 + ph)), gy = y + Math.round(2 * Math.sin(a + ph));
      const up = flap ^ (ph & 2 ? 1 : 0) ? -s * 0.55 : s * 0.15;
      const wing = [[gx - s, gy + up], [gx - s * 0.5, gy - 2 + up * 0.3], [gx, gy + 1], [gx + s * 0.5, gy - 2 + up * 0.3], [gx + s, gy + up]];
      path(wing, K, 3);
      path(wing, W, 1);
    }
    if (f % 24 < 12) {
      ell(119, 33, 3, 3, 0, 0);
      for (const [dx, dy] of [[-1, 0], [1, 0], [-1, -0.6], [1, -0.6]]) {
        line(119 + dx * 9, 33 + dy * 9, 119 + dx * 16, 33 + dy * 16, W, 3);
        line(119 + dx * 9, 33 + dy * 9, 119 + dx * 15, 33 + dy * 15, K, 1);
      }
    }
    for (const [x, y, at] of [[60, 86, 0], [32, 96, 12], [99, 114, 24], [118, 126, 36]]) twinkle(f % 48, at, x, y, 4);
    clip = null;
    blit(FRAME);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    buf.fill(0);
    clip = null;
    render(f);
    flush();
    return canvas;
  };
})();
return bg_harbor_sea_mono;
},
function(){
const bg_festival_night_mono = (() => {
  // 夏祭りの提灯通り　12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N);
  let buf = new Uint8Array(N), clip = null;
  // d は黒の濃さ（0=白, 1=黒）
  function dith(d, x, y) { return d > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? K : W; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || clip[i]) buf[i] = c;
  }
  // test の内側を fill で塗り、外側に line px の縁取りを付ける
  function shape(x0, y0, x1, y1, test, fill, line = 0, edge = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { mark[y * S + x] = 1; list.push(y * S + x); }
      }
    }
    if (line) {
      const n = Math.ceil(line), r2 = line * line + line * 0.6;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - S] && mark[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b <= r2 && !mark[(y + b) * S + x + a]) put(x + a, y + b, edge);
          }
        }
      }
    }
    for (const i of list) {
      mark[i] = 0;
      const x = i % S, y = (i / S) | 0;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v >= 0 && (!clip || clip[i])) buf[i] = dith(v, x, y);
    }
  }
  function flush() {
    for (let i = 0; i < N; i++) screen[i] = buf[i] === K ? 0xff1a1010 : buf[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line, edge) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x + 0.01, y + 0.013), fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, edge) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, fill, line, edge);
  }
  function inRR(x, y, l, t, w, h, r) {
    if (x < l || y < t || x >= l + w || y >= t + h) return false;
    const dx = Math.max(l + r - x - 0.5, 0, x + 0.5 - (l + w - r));
    const dy = Math.max(t + r - y - 0.5, 0, y + 0.5 - (t + h - r));
    return dx * dx + dy * dy <= r * r;
  }
  function rrect(l, t, w, h, r, fill, line, edge) {
    shape(l, t, l + w - 1, t + h - 1, (x, y) => inRR(x, y, l, t, w, h, r), fill, line, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) { put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K); }
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) { put(x - 1, y - 1, W); put(x + 1, y - 1, W); put(x - 1, y + 1, W); put(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  function stamp(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") put(x + i, y + j, rows[j][i] === "#" ? K : W);
      }
    }
  }
  function bake(fn) {
    const prev = buf, saved = clip, layer = new Uint8Array(N);
    buf = layer; clip = null; fn(); buf = prev; clip = saved;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let i = 0; i < N; i++) if (layer[i]) put(i % S + dx, ((i / S) | 0) + dy, layer[i]);
  }
  function maskOf(test) {
    const m = new Uint8Array(N);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  const CARD = maskOf((x, y) => inRR(x, y, 18, 18, 120, 120, 10));
  const FRAME = bake(() => {
    rrect(14, 14, 128, 128, 14, (x, y) => inRR(x, y, 18, 18, 120, 120, 10) ? -1 : inRR(x, y, 17, 17, 122, 122, 11) ? 1 : inRR(x, y, 16, 16, 124, 124, 12) ? 0 : 1);
  });

  const LOOP = 48;

  const STREET = bake(() => {
    clip = CARD;
    poly([[68, 98], [88, 98], [112, 138], [44, 138]], (x, y) => (noise(x, y) > 0.9 ? 0.1 : 0.9 - 0.45 * clamp((y - 100) / 36)), 1.2);
    line(68, 98, 44, 137, W, 1); line(88, 98, 112, 137, W, 1);
    line(68, 82, 68, 99, W, 3); line(88, 82, 88, 99, W, 3);
    poly([[60, 79], [96, 79], [94, 83], [62, 83]], 0, 1.3);
    line(64, 87, 92, 87, W, 2);

    const stall = (x0, x1, flip) => {
      const cx = (x0 + x1) / 2;
      rrect(x0 + 2, 99, x1 - x0 - 4, 39, 0, (x, y) => (y < 116 ? 0.4 - 0.4 * clamp(1 - Math.hypot(x - cx, y - 106) / 20) : 0.9), 1.5);
      line(x0 + 4, 98, x0 + 4, 122, K, 3); line(x1 - 4, 98, x1 - 4, 122, K, 3);
      poly([[x0 + 4, 88], [x1 - 4, 88], [x1 + 2, 99], [x0 - 2, 99]], (x, y) => (Math.floor((x - cx) * 14 / (y - 70) + 40) % 2 ? 1 : 0), 1.8, W);
      for (let x = x0 + 1; x <= x1; x += 8) {
        const odd = Math.floor((x - x0) / 8) % 2;
        shape(x - 5, 99, x + 5, 104, (px, py) => py > 99 && Math.hypot(px - x, py - 99) <= 4, odd ? 1 : 0, 1);
      }
      rrect(x0, 116, x1 - x0, 5, 0, 0, 1.6);
      for (let k = 0; k < 4; k++) {
        const x = x0 + 8 + k * 8 + (flip ? 2 : 0);
        line(x, 115, x, 111, W, 1);
        ell(x, 109, 3, 3, ball(x, 109, 3, 3, 0, 0.9), 1.2);
      }
      for (let x = x0 + 4; x < x1; x += 7) line(x, 123, x, 137, W, 1);
      rrect(x0 + 9, 125, x1 - x0 - 18, 8, 1, 0, 1);
      for (let x = x0 + 12; x < x1 - 12; x += 5) stamp(x, 127, [".#.", "###", "#.#"]);
    };
    stall(15, 55, false);
    stall(101, 141, true);

    const person = (x, y, r, kimono) => {
      poly([[x - r * 1.9, 138], [x - r * 1.5, y + r * 1.5], [x - r * 0.6, y + r * 0.9], [x + r * 0.6, y + r * 0.9], [x + r * 1.5, y + r * 1.5], [x + r * 1.9, 138]], kimono, 1.4, W);
      line(x - r * 1.5, y + r * 2.8, x + r * 1.5, y + r * 2.8, W, 2);
      path([[x - r * 0.6, y + r], [x, y + r * 2], [x + r * 0.6, y + r]], W, 1);
      ell(x, y, r, r * 1.05, 1, 1.4, W);
      line(x - r * 0.5, y - r * 0.5, x - 1, y - r * 0.7, W, 1);
      ell(x + r * 0.8, y - r * 0.8, r * 0.4, r * 0.4, 1, 1, W);
    };
    person(68, 112, 3, (x, y) => ((x + y) % 4 === 0 ? 0 : 1));
    person(60, 124, 5, (x, y) => (x % 4 === 0 && y % 4 === 0 ? 0 : 0.85));
    person(95, 121, 5, (x, y) => ((x + y) % 5 === 0 ? 0.2 : 0.75));
  });

  const BURSTS = [[44, 62, 21, 0], [110, 60, 19, 16], [78, 66, 16, 32]];

  function burst(cx, cy, r, t) {
    if (t < 8) {
      for (let k = 0; k < 7; k++) put(cx, cy + (7 - t) * 3 + k * 1.5, k % 2 && k > 2 ? K : W);
      return;
    }
    if (t >= 36) return;
    const q = (t - 8) / 28, grow = 1 - (1 - q) ** 2.4;
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8, c = Math.cos(a), s = Math.sin(a);
      for (const [m, w] of [[1, q < 0.55 ? 2 : 1], [0.78, 1], [0.5, 1]]) {
        if ((m < 1 && q > 0.6) || (q > 0.75 && (i + t) % 3 === 0)) continue;
        const x = Math.round(cx + c * r * grow * m), y = Math.round(cy + s * r * grow * m + q * q * 5);
        put(x, y, W);
        if (w > 1) { put(x + 1, y, W); put(x, y + 1, W); put(x + 1, y + 1, W); }
      }
    }
    if (q < 0.3) spark(cx, cy, 4);
  }

  function lantern(x, y, rx, ry, red, glow) {
    for (let j = -ry - 6; j <= ry + 6; j++) {
      for (let i = -rx - 6; i <= rx + 6; i++) {
        const q = Math.hypot(i / (rx + 4 + glow), j / (ry + 3 + glow));
        if (q <= 1 && (i + j & 1) === 0 && ((i & 1) === 0 || q < 0.82)) put(x + i, y + j, W);
      }
    }
    ell(x, y, rx, ry, (px, py) => {
      const u = (px - x) / rx;
      if ((py - y + 40) % 4 === 0) return red ? 1 : 0.5;
      if (red) return u < -0.3 && u > -0.65 ? 0.15 : 0.62;
      return u > 0.5 ? 0.3 : 0;
    }, 1.8);
    for (const s of [-1, 1]) {
      rrect(x - rx * 0.55, y + s * (ry + 1) - 1, rx * 1.1 + 1, 3, 0, 1, 1, W);
    }
    line(x, y + ry + 4, x, y + ry + 5 + (ry > 6 ? 2 : 0), W, 1);
  }

  function render(f) {
    clip = CARD;
    shape(18, 18, 137, 137, () => true, (x, y) => (y < 56 ? 1 : 1 - 0.34 * clamp((y - 56) / 44)), 0);
    for (let i = 0; i < 26; i++) {
      const x = 20 + Math.floor(noise(i, 71) * 116), y = 22 + Math.floor(noise(i, 72) * 56);
      if ((f + i * 7) % 24 > 3) put(x, y, W);
      if (i % 6 === 0 && (f + i * 3) % 16 < 5) { put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W); }
    }
    for (const [x, y, r, lag] of BURSTS) burst(x, y, r, (f + 48 - lag) % 48);
    blit(STREET);
    const a = f * Math.PI / 24;
    const sag = (x, y, d) => y + d * (1 - ((x - 78) / 62) ** 2);
    for (const [y, d] of [[21, 9], [74, 8]]) {
      for (let x = 18; x < 138; x++) if (y < 40 || x < 62 || x > 94) put(x, sag(x, y, d), W);
    }
    for (const [x, i] of [[36, 0], [56, 1], [100, 2], [120, 3]]) {
      const s = Math.round(1.6 * Math.sin(a + i * 1.6 + 1));
      lantern(x + s, Math.round(sag(x, 74, 8)) + 7, 4, 5, i % 2 === 1, 0);
    }
    [28, 53, 78, 103, 128].forEach((x, i) => {
      const s = Math.round(2 * Math.sin(a + i * 1.25));
      const top = Math.round(sag(x, 21, 9));
      line(x, top, x + s, top + 6, W, 1);
      lantern(x + s, top + 15, 7, 8, i % 2 === 0, Math.sin(a * 2 + i * 2) > 0.3 ? 1 : 0);
    });
    twinkle(f, 14, 44, 108, 3);
    twinkle(f, 37, 114, 108, 3);
    clip = null;
    blit(FRAME);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    buf.fill(0);
    clip = null;
    render(f);
    flush();
    return canvas;
  };
})();
return bg_festival_night_mono;
},
function(){
const furn_wooden_chair_mono = (() => {
  // 木のダイニング椅子　12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N);
  let buf = new Uint8Array(N), clip = null;
  // d は黒の濃さ（0=白, 1=黒）
  function dith(d, x, y) { return d > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? K : W; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || clip[i]) buf[i] = c;
  }
  // test の内側を fill で塗り、外側に line px の縁取りを付ける
  function shape(x0, y0, x1, y1, test, fill, line = 0, edge = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { mark[y * S + x] = 1; list.push(y * S + x); }
      }
    }
    if (line) {
      const n = Math.ceil(line), r2 = line * line + line * 0.6;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - S] && mark[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b <= r2 && !mark[(y + b) * S + x + a]) put(x + a, y + b, edge);
          }
        }
      }
    }
    for (const i of list) {
      mark[i] = 0;
      const x = i % S, y = (i / S) | 0;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v >= 0 && (!clip || clip[i])) buf[i] = dith(v, x, y);
    }
  }
  function flush() {
    for (let i = 0; i < N; i++) screen[i] = buf[i] === K ? 0xff1a1010 : buf[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line, edge) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x + 0.01, y + 0.013), fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, edge) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, fill, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line, edge) {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / len));
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, fill, line, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) { put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K); }
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) { put(x - 1, y - 1, W); put(x + 1, y - 1, W); put(x - 1, y + 1, W); put(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  function stamp(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") put(x + i, y + j, rows[j][i] === "#" ? K : W);
      }
    }
  }
  function bake(fn) {
    const prev = buf, saved = clip, layer = new Uint8Array(N);
    buf = layer; clip = null; fn(); buf = prev; clip = saved;
    return layer;
  }

  const LOOP = 48;

  // 木目: 面の濃さに流れる年輪を重ねる
  const grain = (base, sx, sy) => (x, y) => {
    const k = (x * sx + y * sy + 5 * Math.sin((x * sy - y * sx) * 0.085) + 400) % 9;
    return k < 1.1 ? 0.95 : k < 2.1 ? Math.max(0, base - 0.3) : base;
  };

  const CHAIR = bake(() => {
    const leg = (x0, y0, x1, y1, w, lit) => {
      cap(x0, y0, x1, y1, w, w - 0.8, (x, y) => {
        const s = x - (x0 + (x1 - x0) * clamp((y - y0) / (y1 - y0)));
        return s < -w * 0.45 ? lit * 0.5 : s < -w * 0.1 ? 0.04 : s > w * 0.4 ? lit + 0.45 : lit;
      }, 2);
    };
    leg(65, 82, 65, 115, 4, 0.55);
    cap(65, 106, 117, 111, 2.4, 2.4, 0.6, 1.6);
    cap(38, 116, 65, 101, 2.4, 2.4, 0.55, 1.6);
    leg(117, 82, 119, 122, 4.6, 0.45);

    leg(64, 72, 61, 19, 4.6, 0.3);
    leg(117, 78, 118, 25, 4.6, 0.3);
    for (const x of [75, 89, 103]) {
      const low = 70 + (x - 62) * 0.1;
      poly([[x - 4, 27], [x + 4, 28], [x + 3.4, low], [x - 3.4, low]], (px, py) => (px < x - 1 ? 0.06 : px > x + 1 ? 0.6 : grain(0.3, 3, 0.25)(px, py)), 1.8);
    }
    const rail = [[57, 19], [64, 13], [76, 10], [92, 10], [108, 14], [119, 20], [123, 26], [121, 38], [108, 33], [92, 30], [76, 30], [64, 34], [58, 33]];
    poly(rail, grain(0.28, 0.3, 1.4), 2);
    path([[60, 19], [66, 15], [76, 13], [92, 13], [108, 17], [119, 23]], W, 2);
    path([[61, 31], [76, 27], [92, 27], [108, 30], [119, 35]], K, 1);
    stamp(84, 15, [
      ".####...####.",
      "######.######",
      "#############",
      "#############",
      ".###########.",
      "..#########..",
      "...#######...",
      "....#####....",
      ".....###.....",
      "......#......"
    ]);
    for (const [x, y] of [[62, 24], [117, 28]]) { ell(x, y, 2, 2, 0.1, 1); put(x, y, K); }

    const FL = [32, 90], FR = [95, 97], BR = [125, 76], BL = [60, 69];
    poly([FL, FR, [95, 107], [33, 99]], grain(0.5, 0.15, 2), 2);
    poly([FR, BR, [124, 85], [95, 107]], grain(0.72, -0.9, 1.6), 2);
    poly([FL, BL, BR, FR], grain(0.2, -0.28, 2.3), 2);
    path([[33, 91], [95, 98], [124, 77]], W, 2);
    path([[37, 89], [95, 95], [119, 77]], K, 1);
    ell(70, 80, 4, 2, 0.75, 1);
    ell(70, 80, 1.4, 0.6, 0, 0);

    leg(38, 101, 34, 134, 5, 0.3);
    cap(36, 120, 92, 126, 2.6, 2.6, (x, y) => (y < 120 + (x - 36) * 0.11 ? 0.05 : 0.55), 1.6);
    cap(92, 126, 119, 110, 2.4, 2.4, 0.66, 1.6);
    leg(91, 106, 93, 139, 5.4, 0.3);
  });

  function render(f) {
    const hop = f < 16 ? Math.round(3 * Math.sin(f / 16 * Math.PI)) : f < 24 ? Math.round(2 * Math.sin((f - 16) / 8 * Math.PI)) : 0;
    ell(52, 135, 19 - hop, 4, (x, y) => ((x + y) & 1 ? 1 : -1), 0);
    ell(108, 138, 17 - hop, 4, (x, y) => ((x + y) & 1 ? 1 : -1), 0);
    ell(80, 128, 36 - hop * 2, 8 - hop * 0.4, (x, y) => (x % 3 === 0 && (x + y) % 2 === 0 ? 1 : -1), 0);
    const sweep = (f - 22) * 9;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let v = CHAIR[i];
        if (!v) continue;
        const k = x + y * 0.55 - sweep;
        if (f >= 22 && k >= 0 && k < 14 && v === K && CHAIR[i - 1] === W && CHAIR[i + 1] === W) v = W;
        put(x, y - hop, v);
      }
    }
    if (f >= 16 && f < 23) {
      const d = f - 16;
      for (const [x, s] of [[30, -1], [99, 1], [124, 1]]) {
        ell(x + s * d * 1.6, 137 - d * 0.5, 4 - d * 0.45, 3 - d * 0.35, 0, 1.3);
      }
    }
    twinkle(f, 26, 47, 85, 6);
    twinkle(f, 36, 106, 17, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    buf.fill(0);
    clip = null;
    render(f);
    flush();
    return canvas;
  };
})();
return furn_wooden_chair_mono;
},
function(){
const furn_study_lamp_mono = (() => {
  // 白いデスクライト　12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N);
  let buf = new Uint8Array(N), clip = null;
  // d は黒の濃さ（0=白, 1=黒）
  function dith(d, x, y) { return d > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? K : W; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || clip[i]) buf[i] = c;
  }
  // test の内側を fill で塗り、外側に line px の縁取りを付ける
  function shape(x0, y0, x1, y1, test, fill, line = 0, edge = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { mark[y * S + x] = 1; list.push(y * S + x); }
      }
    }
    if (line) {
      const n = Math.ceil(line), r2 = line * line + line * 0.6;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - S] && mark[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b <= r2 && !mark[(y + b) * S + x + a]) put(x + a, y + b, edge);
          }
        }
      }
    }
    for (const i of list) {
      mark[i] = 0;
      const x = i % S, y = (i / S) | 0;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v >= 0 && (!clip || clip[i])) buf[i] = dith(v, x, y);
    }
  }
  function flush() {
    for (let i = 0; i < N; i++) screen[i] = buf[i] === K ? 0xff1a1010 : buf[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line, edge) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x + 0.01, y + 0.013), fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, edge) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, fill, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line, edge) {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / len));
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, fill, line, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) { put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K); }
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) { put(x - 1, y - 1, W); put(x + 1, y - 1, W); put(x - 1, y + 1, W); put(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  function stamp(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") put(x + i, y + j, rows[j][i] === "#" ? K : W);
      }
    }
  }
  function bake(fn) {
    const prev = buf, saved = clip, layer = new Uint8Array(N);
    buf = layer; clip = null; fn(); buf = prev; clip = saved;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let i = 0; i < N; i++) if (layer[i]) put(i % S + dx, ((i / S) | 0) + dy, layer[i]);
  }

  const LOOP = 48;
  const inCone = (x, y) => y >= 56 && y <= 121 && x >= 88 - (y - 56) * 0.26 && x <= 130 + (y - 56) * 0.19;

  const LAMP = bake(() => {
    const rod = (x0, y0, x1, y1) => {
      const d = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / d * 4, ny = (x1 - x0) / d * 4;
      for (const s of [-1, 1]) {
        cap(x0 + nx * s, y0 + ny * s, x1 + nx * s, y1 + ny * s, 2.6, 2.6, (x, y) => {
          const off = ((x - x0 - nx * s) * -(y1 - y0) + (y - y0 - ny * s) * (x1 - x0)) / d;
          return off * s > 0.8 ? 0.5 : 0.04;
        }, 1.8);
      }
    };
    const joint = (x, y, r) => {
      ell(x, y, r, r, ball(x, y, r, r, 0, 0.7), 2);
      ell(x, y, r * 0.42, r * 0.42, 1, 0);
      put(x - 1, y - 1, W);
    };
    ell(44, 133, 30, 5, (x, y) => ((x + y) & 1 ? 1 : -1), 0);
    shape(18, 118, 72, 138, (x, y) => ((x - 44) / 25) ** 2 + ((y - 128) / 8) ** 2 <= 1 || (Math.abs(x - 44) <= 25 && y >= 122 && y <= 128), cyl(19, 69, 0.05, 0.75), 2);
    ell(44, 122, 25, 8, (x, y) => 0.02 + 0.3 * clamp((x - 44 + (y - 122) * 2) / 30), 1.4);
    ell(57, 123, 5, 2.4, 0.55, 1.4);
    put(56, 122, W); put(57, 122, W);
    ell(38, 119, 9, 3.6, 0.35, 1.4);

    rod(38, 115, 24, 74);
    rod(24, 74, 74, 30);
    cap(33, 100, 30, 84, 1.2, 1.2, 1, 0);
    for (let k = 0; k < 6; k++) line(31 - k * 0.5, 100 - k * 3, 35 - k * 0.5, 98 - k * 3, K, 1);
    joint(38, 115, 6.5);
    joint(24, 74, 7.5);
    joint(74, 30, 6.5);

    cap(77, 30, 92, 29, 4.5, 4.5, (x, y) => (y > 30 ? 0.55 : 0.05), 1.8);
    const shade = [[86, 24], [94, 18], [106, 17], [118, 22], [127, 32], [133, 45], [134, 52], [84, 58], [82, 46], [83, 34]];
    poly(shade, (x, y) => {
      const u = (x - 103) / 30, v = (y - 42) / 27;
      return clamp((u * 0.75 + v * 0.55 - 0.08) * 0.95);
    }, 2.4);
    path([[89, 34], [95, 25], [104, 22]], W, 2);
    path([[90, 40], [91, 37]], W, 2);
    path([[84, 49], [108, 46], [132, 43]], K, 1);
    cap(97, 17, 108, 16, 2.6, 2.6, 0.45, 1.6);
    ell(109, 55, 25, 6, 1, 2);
    ell(109, 56, 20, 4, 0, 0);
    for (let x = 93; x <= 126; x += 5) put(x, 56, K);

    ell(108, 134, 33, 5, (x, y) => ((x + y) & 1 ? 1 : -1), 0);
    poly([[75, 120], [108, 124], [141, 118], [143, 134], [108, 139], [73, 136]], (x, y) => (y > 133 ? 0.9 : 0.6), 1.8);
    poly([[77, 115], [92, 113], [108, 119], [108, 134], [92, 130], [75, 132]], (x, y) => (x > 102 ? 0.28 : 0), 1.6);
    poly([[108, 119], [123, 112], [139, 113], [141, 129], [124, 129], [108, 134]], (x, y) => (x < 113 ? 0.28 : 0), 1.6);
    for (let k = 0; k < 4; k++) {
      for (let x = 81; x < 101; x += 2) if (noise(x, k) > 0.22) line(x, 119 + k * 3.2 + (x - 81) * 0.14, x + 1, 119 + k * 3.2 + (x - 80) * 0.14, K, 1);
      for (let x = 114; x < 135; x += 2) if (noise(x, k + 9) > 0.22) line(x, 121 + k * 3 - (x - 114) * 0.2, x + 1, 121 + k * 3 - (x - 113) * 0.2, K, 1);
    }
    line(108, 119, 108, 134, K, 1);
    poly([[120, 130], [124, 130], [126, 139], [122, 137], [119, 139]], 0.8, 1);
  });

  function render(f) {
    const flow = f % 16;
    for (let y = 60; y <= 112; y++) {
      for (let x = 70; x <= 145; x++) {
        if (!inCone(x, y)) continue;
        const d = Math.hypot((x - 109) * 0.72, y - 40);
        const band = (((d - flow) % 16) + 16) % 16;
        if (band < 1.5) { if ((x + y) % 3 === 0) put(x, y, K); else put(x, y, W); }
        else if (band < 6) { if ((x + y * 2) % 4 === 0) put(x, y, W); }
        else if (x % 6 === 0 && (y - flow + 64) % 8 === 0) put(x, y, K);
      }
    }
    for (let y = 62; y <= 112; y++) {
      if ((y - flow + 80) % 8 < 4) {
        for (const x of [88 - (y - 56) * 0.26, 130 + (y - 56) * 0.19]) { put(x, y, K); put(x + 1, y, W); }
      }
    }
    blit(LAMP);
    const a = f * Math.PI / 24;
    const n = 2 + Math.round(1.5 + 1.5 * Math.sin(a * 2));
    for (const [x, y, dx, dy] of [[84, 63, -1, 0.7], [94, 66, -0.35, 1], [124, 65, 0.35, 1], [135, 59, 1, 0.7]]) {
      line(x, y, x + dx * (n + 2), y + dy * (n + 2), K, 1);
      line(x + 1, y, x + 1 + dx * (n + 2), y + dy * (n + 2), W, 1);
    }
    for (const [x0, y0, lag] of [[96, 76, 0], [118, 88, 16], [104, 96, 32]]) {
      const t = (f + lag) % 48;
      const x = x0 + 3 * Math.sin(t * Math.PI / 24), y = y0 + t * 0.3;
      stamp(Math.round(x) - 1, Math.round(y) - 1, [".#.", "#o#", ".#."]);
    }
    twinkle(f, 6, 97, 29, 5);
    twinkle(f, 28, 130, 107, 4);
    twinkle(f, 38, 40, 117, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    buf.fill(0);
    clip = null;
    render(f);
    flush();
    return canvas;
  };
})();
return furn_study_lamp_mono;
},
function(){
const furn_rug_round_mono = (() => {
  // 丸い編みラグ　12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N);
  let buf = new Uint8Array(N), clip = null;
  // d は黒の濃さ（0=白, 1=黒）
  function dith(d, x, y) { return d > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? K : W; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || clip[i]) buf[i] = c;
  }
  // test の内側を fill で塗り、外側に line px の縁取りを付ける
  function shape(x0, y0, x1, y1, test, fill, line = 0, edge = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { mark[y * S + x] = 1; list.push(y * S + x); }
      }
    }
    if (line) {
      const n = Math.ceil(line), r2 = line * line + line * 0.6;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - S] && mark[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b <= r2 && !mark[(y + b) * S + x + a]) put(x + a, y + b, edge);
          }
        }
      }
    }
    for (const i of list) {
      mark[i] = 0;
      const x = i % S, y = (i / S) | 0;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v >= 0 && (!clip || clip[i])) buf[i] = dith(v, x, y);
    }
  }
  function flush() {
    for (let i = 0; i < N; i++) screen[i] = buf[i] === K ? 0xff1a1010 : buf[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function ell(cx, cy, rx, ry, fill, line, edge) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, fill, line, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) { put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K); }
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) { put(x - 1, y - 1, W); put(x + 1, y - 1, W); put(x - 1, y + 1, W); put(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  function bake(fn) {
    const prev = buf, saved = clip, layer = new Uint8Array(N);
    buf = layer; clip = null; fn(); buf = prev; clip = saved;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let i = 0; i < N; i++) if (layer[i]) put(i % S + dx, ((i / S) | 0) + dy, layer[i]);
  }

  const LOOP = 48;
  const CX = 78, CY = 76, RX = 60, RY = 47;
  const polar = [];
  for (let y = 20; y < 140; y++) {
    for (let x = 8; x < 148; x++) {
      const u = (x - CX) / RX, v = (y - CY) / RY;
      if (u * u + v * v >= 1.12) continue;
      const t = Math.atan2(v, u);
      polar.push({ x, y, i: y * S + x, r: Math.hypot(u, v), t, s6: Math.sin(t * 6), c6: Math.cos(t * 6), s11: Math.sin(t * 11), c11: Math.cos(t * 11), q: 0 });
    }
  }
  // [外周の位置, 地の濃さ, 編み目の数, 編み目の濃さ]
  const RINGS = [
    [0.16, 0, 8, 1],
    [0.31, 0.5, 14, 1],
    [0.45, 0, 20, 0.6],
    [0.6, 0.22, 24, 0.85],
    [0.75, 0.58, 30, 1],
    [0.87, 0.02, 34, 0.55],
    [1.01, 0.3, 40, 0.95]
  ];
  const top = new Uint8Array(N);
  const SHADOW = bake(() => ell(CX + 5, CY + 11, 58, 45, (x, y) => ((x + y) & 1 ? 1 : -1), 0));

  function render(f) {
    const a = f * Math.PI / 24;
    const wob = t => 0.95 + 0.022 * Math.sin(t * 6 + a) + 0.008 * Math.sin(t * 11 - a * 2);
    blit(SHADOW);
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(a * 2), sb = Math.sin(a * 2);
    top.fill(0);
    for (const p of polar) {
      p.q = p.r / (0.95 + 0.022 * (p.s6 * ca + p.c6 * sa) + 0.008 * (p.s11 * cb - p.c11 * sb));
      if (p.q <= 1) top[p.i] = 1;
    }
    for (const { x, y, i } of polar) {
      if (top[i]) continue;
      if (top[i - S] || top[i - S * 2] || top[i - S * 3] || top[i - S * 4] || top[i - S * 5]) buf[i] = dith((x + y) % 4 === 0 ? 0.2 : 0.8, x, y);
      else if (top[i - S * 6] || top[i - S * 7] || top[i - 1] || top[i + 1] || top[i + S]) buf[i] = K;
      if (top[i - S] || top[i - 1] || top[i + 1] || top[i + S]) buf[i] = K;
    }
    for (const { x, y, i, t, q } of polar) {
      if (!top[i]) continue;
      let k = 0;
      while (k < RINGS.length - 1 && q > RINGS[k][0]) k++;
      const ring = RINGS[k], edge = ring[0], base = ring[1], n = ring[2], ink = ring[3];
      const inner = k ? RINGS[k - 1][0] : 0;
      const w = (q - inner) / (edge - inner);
      const turn = t / (Math.PI * 2) * n + (k % 2 ? 1 : -1) * Math.abs(w - 0.5) * 0.9 + 40;
      const s = turn - Math.floor(turn);
      let d = base + 0.16 * clamp((x - CX + (y - CY) * 1.4) / 100);
      if (k && s < 0.2) d = ink;
      else if (k && s < 0.42) d = Math.max(0, d - 0.3);
      if (k < RINGS.length - 1 && edge - q < 0.022) d = 1;
      if (w < 0.2 && k) d = Math.max(0, d - 0.2);
      buf[i] = dith(d, x, y);
    }
    ell(CX, CY, 7, 5.3, 0, 1.6);
    for (let k = 0; k < 6; k++) {
      const t = k * Math.PI / 3 + 0.3;
      ell(CX + 4.6 * Math.cos(t), CY + 3.5 * Math.sin(t), 2.4, 1.9, 0.3, 1);
    }
    ell(CX, CY, 2.4, 1.8, 0, 1.3);
    for (let k = 0; k < 30; k++) {
      const t = k * Math.PI / 15;
      const sway = 0.035 * Math.sin(a + k * 0.9);
      const r = wob(t) + 0.02;
      const x0 = CX + RX * r * Math.cos(t), y0 = CY + RY * r * Math.sin(t) + 2;
      const x1 = CX + RX * (r + 0.085) * Math.cos(t + sway), y1 = CY + RY * (r + 0.085) * Math.sin(t + sway) + 2;
      line(x0, y0, x1, y1, K, 3);
      line(x0, y0, x1, y1, W, 1);
      ell(x1, y1, 3.2, 3, ball(x1, y1, 3.2, 3, 0, k % 2 ? 0.3 : 0.9), 1.4);
    }
    twinkle(f, 4, 48, 56, 4);
    twinkle(f, 26, 104, 92, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    buf.fill(0);
    clip = null;
    render(f);
    flush();
    return canvas;
  };
})();
return furn_rug_round_mono;
},
function(){
const furn_wall_shelf_mono = (() => {
  // 壁掛け木製棚　12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N);
  let buf = new Uint8Array(N), clip = null;
  // d は黒の濃さ（0=白, 1=黒）
  function dith(d, x, y) { return d > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? K : W; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || clip[i]) buf[i] = c;
  }
  // test の内側を fill で塗り、外側に line px の縁取りを付ける
  function shape(x0, y0, x1, y1, test, fill, line = 0, edge = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { mark[y * S + x] = 1; list.push(y * S + x); }
      }
    }
    if (line) {
      const n = Math.ceil(line), r2 = line * line + line * 0.6;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - S] && mark[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b <= r2 && !mark[(y + b) * S + x + a]) put(x + a, y + b, edge);
          }
        }
      }
    }
    for (const i of list) {
      mark[i] = 0;
      const x = i % S, y = (i / S) | 0;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v >= 0 && (!clip || clip[i])) buf[i] = dith(v, x, y);
    }
  }
  function flush() {
    for (let i = 0; i < N; i++) screen[i] = buf[i] === K ? 0xff1a1010 : buf[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line, edge) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x + 0.01, y + 0.013), fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, edge) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, fill, line, edge);
  }
  function inRR(x, y, l, t, w, h, r) {
    if (x < l || y < t || x >= l + w || y >= t + h) return false;
    const dx = Math.max(l + r - x - 0.5, 0, x + 0.5 - (l + w - r));
    const dy = Math.max(t + r - y - 0.5, 0, y + 0.5 - (t + h - r));
    return dx * dx + dy * dy <= r * r;
  }
  function rrect(l, t, w, h, r, fill, line, edge) {
    shape(l, t, l + w - 1, t + h - 1, (x, y) => inRR(x, y, l, t, w, h, r), fill, line, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) { put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K); }
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) { put(x - 1, y - 1, W); put(x + 1, y - 1, W); put(x - 1, y + 1, W); put(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  function stamp(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") put(x + i, y + j, rows[j][i] === "#" ? K : W);
      }
    }
  }
  function bake(fn) {
    const prev = buf, saved = clip, layer = new Uint8Array(N);
    buf = layer; clip = null; fn(); buf = prev; clip = saved;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let i = 0; i < N; i++) if (layer[i]) put(i % S + dx, ((i / S) | 0) + dy, layer[i]);
  }

  const LOOP = 48;

  const SHELF = bake(() => {
    shape(16, 108, 140, 130, (x, y) => y >= 108 && y < 116 && x >= 20 && x <= 139 && (x + y) % 3 === 0, 1, 0);
    const bracket = x => {
      poly([[x, 107], [x + 8, 107], [x + 8, 137], [x, 137]], px => (px < x + 3 ? 0.35 : 0.85), 2);
      poly([[x + 8, 108], [x + 24, 108], [x + 22, 113], [x + 14, 118], [x + 11, 126], [x + 8, 130]], 0.6, 2);
      path([[x + 9, 127], [x + 12, 119], [x + 17, 113], [x + 23, 109]], W, 1);
      for (const y of [112, 131]) { ell(x + 4, y, 2, 2, 0, 1); put(x + 4, y, K); }
    };
    bracket(28);
    bracket(108);
    poly([[20, 90], [136, 90], [144, 100], [12, 100]], (x, y) => (((y * 4 + Math.round(3 * Math.sin(x * 0.09 + y))) % 11 === 0) ? 0.9 : 0.12), 2);
    poly([[12, 100], [144, 100], [144, 108], [12, 108]], (x, y) => (y < 101 ? 0 : ((y + Math.round(2 * Math.sin(x * 0.13))) % 4 === 0 ? 0.95 : 0.45)), 2);
    ell(27, 104, 2.4, 1.6, 0.9, 1);
    ell(118, 104, 3.5, 1.5, 0.15, 1);

    ell(39, 96, 19, 3, 0.7, 0);
    ell(82, 96, 20, 3, 0.7, 0);
    ell(120, 96, 17, 3, 0.7, 0);

    poly([[24, 75], [52, 75], [48, 96], [28, 96]], (x, y) => {
      const s = cyl(24, 52, 0.15, 0.85)(x);
      return y > 84 && y < 88 ? (x % 4 < 2 ? 0.1 : 0.9) : s;
    }, 2);
    rrect(22, 70, 33, 7, 1, cyl(22, 54, 0.05, 0.75), 2);
    ell(38, 70, 14, 2.6, (x, y) => (noise(x, y) > 0.6 ? 0.4 : 0.95), 1);

    const book = (x, w, t, tone, band) => {
      rrect(x, t, w, 96 - t, 1, px => (px < x + 2 ? Math.max(0, tone - 0.4) : px > x + w - 4 ? Math.min(1, tone + 0.2) : tone), 2);
      for (const y of [t + 5, t + 9, 84, 88]) line(x, y, x + w - 1, y, band, 1);
      rrect(x + 2, t + 14, w - 4, 16, 1, band === W ? 0 : 1, 1, band === W ? K : W);
      for (let y = t + 17; y < t + 28; y += 3) line(x + 4, y, x + w - 5, y, band === W ? K : W, 1);
    };
    book(62, 14, 46, 0.9, W);
    book(78, 14, 53, 0.14, K);

    path([[126, 75], [134, 76], [136, 82], [132, 88], [125, 89]], K, 6);
    path([[126, 75], [133, 77], [134, 82], [131, 86], [125, 88]], W, 2);
    poly([[103, 68], [127, 68], [127, 90], [123, 96], [107, 96], [103, 90]], cyl(103, 127, 0, 0.6), 2);
    ell(115, 68, 12, 3, 0, 1.8);
    ell(115, 68.5, 9, 1.8, 0.9, 0);
    stamp(108, 76, [
      ".###...###.",
      "#####.#####",
      "###o#######",
      "##o########",
      ".#########.",
      "..#######..",
      "...#####...",
      "....###....",
      ".....#....."
    ]);
  });

  const LEAVES = [
    [-18, -6, 5], [18, -8, 5], [-13, -19, 5.5], [13, -21, 5.5], [-1, -28, 6], [-8, -10, 5], [8, -11, 5], [1, -15, 4.5]
  ];

  function render(f) {
    blit(SHELF);
    const a = f * Math.PI / 24;
    LEAVES.forEach(([dx, dy, w], i) => {
      const sway = 2.2 * Math.sin(a + i * 0.7) * (-dy / 24);
      const bx = 38 + dx * 0.14, by = 70, tx = 38 + dx + sway, ty = 68 + dy;
      const n = Math.hypot(tx - bx, ty - by), ux = -(ty - by) / n, uy = (tx - bx) / n;
      const mx = bx + (tx - bx) * 0.52, my = by + (ty - by) * 0.52;
      poly([[bx - ux * 2, by - uy * 2], [mx - ux * w, my - uy * w], [tx, ty], [mx + ux * w, my + uy * w], [bx + ux * 2, by + uy * 2]],
        (x, y) => (((x - bx) * ux + (y - by) * uy) > 0 ? 0.55 : 0.1), 1.8);
      line(bx, by, bx + (tx - bx) * 0.7, by + (ty - by) * 0.7, W, 1);
      put(tx, ty, K);
    });
    const strands = [[110, 0], [119, 2.4]];
    for (const [x0, ph] of strands) {
      const pts = [];
      for (let k = 0; k < 22; k++) pts.push([x0 + Math.sin(k * 0.38 - a * 2 + ph) * (1 + k * 0.12), 62 - k]);
      for (let pass = 0; pass < 2; pass++) {
        for (let k = 0; k < 21; k++) {
          if (((k - Math.floor(f / 2) + 48 + Math.round(ph * 2)) % 12) > 7) continue;
          line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], pass ? W : K, pass ? (k < 14 ? 2 : 1) : (k < 14 ? 4 : 3));
        }
      }
    }
    twinkle(f, 8, 107, 73, 4);
    twinkle(f, 24, 65, 50, 4);
    twinkle(f, 40, 29, 79, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    buf.fill(0);
    clip = null;
    render(f);
    flush();
    return canvas;
  };
})();
return furn_wall_shelf_mono;
},
function(){
const furn_floor_cushion_mint_mono = (() => {
  // ミントの大クッション　12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N);
  let buf = new Uint8Array(N), clip = null;
  // d は黒の濃さ（0=白, 1=黒）
  function dith(d, x, y) { return d > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? K : W; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || clip[i]) buf[i] = c;
  }
  // test の内側を fill で塗り、外側に line px の縁取りを付ける
  function shape(x0, y0, x1, y1, test, fill, line = 0, edge = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { mark[y * S + x] = 1; list.push(y * S + x); }
      }
    }
    if (line) {
      const n = Math.ceil(line), r2 = line * line + line * 0.6;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - S] && mark[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b <= r2 && !mark[(y + b) * S + x + a]) put(x + a, y + b, edge);
          }
        }
      }
    }
    for (const i of list) {
      mark[i] = 0;
      const x = i % S, y = (i / S) | 0;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v >= 0 && (!clip || clip[i])) buf[i] = dith(v, x, y);
    }
  }
  function flush() {
    for (let i = 0; i < N; i++) screen[i] = buf[i] === K ? 0xff1a1010 : buf[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function ell(cx, cy, rx, ry, fill, line, edge) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, fill, line, edge);
  }
  function inRR(x, y, l, t, w, h, r) {
    if (x < l || y < t || x >= l + w || y >= t + h) return false;
    const dx = Math.max(l + r - x - 0.5, 0, x + 0.5 - (l + w - r));
    const dy = Math.max(t + r - y - 0.5, 0, y + 0.5 - (t + h - r));
    return dx * dx + dy * dy <= r * r;
  }
  function rrect(l, t, w, h, r, fill, line, edge) {
    shape(l, t, l + w - 1, t + h - 1, (x, y) => inRR(x, y, l, t, w, h, r), fill, line, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) { put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K); }
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) { put(x - 1, y - 1, W); put(x + 1, y - 1, W); put(x - 1, y + 1, W); put(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  function stamp(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") put(x + i, y + j, rows[j][i] === "#" ? K : W);
      }
    }
  }

  const LOOP = 48;

  function render(f) {
    const s = Math.sin(f * Math.PI / 12) * (f < 24 ? 1 : 0.55);
    const wide = 57 * (1 + 0.06 * s), up = 49 * (1 - 0.13 * s), down = 25 * (1 - 0.06 * s);
    const yc = 104 + 3 * s, floor = yc + down;
    const X = u => 78 + u * wide;
    const Y = v => yc - v * up;
    const body = (x, y) => {
      const u = Math.abs(x - 78) / wide;
      const v = y < yc ? (yc - y) / up : (y - yc) / down;
      return (y < yc ? u ** 2.3 + v ** 2.1 : u ** 2.6 + v ** 2.8) <= 1;
    };
    ell(80, floor + 1, wide + 3, 7, (x, y) => ((x + y) & 1 ? 1 : -1), 0);
    shape(78 - wide, yc - up, 78 + wide, floor, body, (x, y) => {
      const u = (x - 78) / wide, v = (yc - y) / (y < yc ? up : down);
      let d = 0.02 + 0.62 * clamp(u * 0.55 - v * 0.6 + 0.12 + 0.55 * clamp(u * u + v * v - 0.55));
      const wx = x - Math.round(u * s * 4), wy = y - Math.round(yc) + 100;
      if (d < 0.2 && (wx + wy * 2) % 5 === 0 && wy % 2 === 0) d = 1;
      return d;
    }, 2.6);
    const button = [78, Y(0.72)];
    const seams = [[-0.97, -0.05], [-0.62, -0.42], [0, -0.55], [0.62, -0.42], [0.97, -0.05], [-0.5, 0.86], [0.5, 0.86]];
    for (const [u, v] of seams) {
      const end = [X(u), v < 0 ? yc - v * down * 1.6 : Y(v)];
      const ctrl = [78 + u * wide * 0.72, v > 0.5 ? Y(0.92) : Y(0.62 + v * 0.3)];
      for (let i = 0; i <= 90; i++) {
        const p = bez(button, ctrl, end, i / 90);
        if (!body(p[0], p[1])) continue;
        put(p[0], p[1], K);
        put(p[0] + 1, p[1], K);
        if (i % 9 < 4) put(p[0] - 2, p[1], W);
        put(p[0] - 1, p[1], W);
      }
    }
    for (let u = -0.9; u <= 0.9; u += 0.006) {
      const x = X(u), y = yc + down * (0.6 - 0.28 * u * u);
      if (body(x, y)) { put(x, y, K); put(x, y + 1, W); }
    }
    ell(button[0], button[1], 9, 4.5, 0.12, 1.8);
    ell(button[0], button[1] - 1, 5.5, 2.8, ball(button[0], button[1] - 1, 5.5, 2.8, 0, 0.7), 1.6);
    put(77, button[1] - 2, K); put(79, button[1] - 2, K);
    for (const d of [-1, 1]) {
      path([[78 + d * 11, button[1] - 2], [78 + d * 15, button[1] - 3]], K, 1);
      path([[78 + d * 10, button[1] + 3], [78 + d * 14, button[1] + 5]], K, 1);
    }
    path([[X(-0.78), Y(0.3)], [X(-0.7), Y(0.55)], [X(-0.56), Y(0.7)]], W, 3);
    path([[X(-0.82), Y(0.1)], [X(-0.81), Y(0.17)]], W, 3);

    const tx = Math.round(X(0.74)), ty = Math.round(Y(-0.02));
    rrect(tx, ty, 13, 18, 1, px => (px > tx + 9 ? 0.25 : 0), 1.8);
    stamp(tx + 3, ty + 4, ["..#..", ".###.", "##o##", "#ooo#", ".###."]);
    line(tx + 2, ty + 12, tx + 10, ty + 12, K, 1);
    line(tx + 2, ty + 15, tx + 8, ty + 15, K, 1);

    if (s > 0.45) {
      const n = Math.round((s - 0.45) * 12);
      for (const d of [-1, 1]) {
        for (const [dy, len] of [[-24, 4], [-12, 6], [0, 4]]) {
          const x = 78 + d * (wide + 2 - Math.abs(dy) * 0.22), y = yc + dy - 6;
          line(x + d * 2, y, x + d * Math.min(7, 2 + len * n / 4), y - 2 - dy * 0.05, K, 2);
        }
      }
    }
    if (s < -0.4) {
      for (const x of [44, 78, 112]) {
        line(x, floor + 9, x, floor + 9 - Math.round((-s - 0.4) * 8), K, 1);
      }
    }
    twinkle(f, 3, 48, 76, 5);
    twinkle(f, 27, 110, 70, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    buf.fill(0);
    clip = null;
    render(f);
    flush();
    return canvas;
  };
})();
return furn_floor_cushion_mint_mono;
},
function(){
const furn_kitchen_cabinet_mono = (() => {
  // 白い食器棚　12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N);
  let buf = new Uint8Array(N), clip = null;
  // d は黒の濃さ（0=白, 1=黒）
  function dith(d, x, y) { return d > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? K : W; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || clip[i]) buf[i] = c;
  }
  // test の内側を fill で塗り、外側に line px の縁取りを付ける
  function shape(x0, y0, x1, y1, test, fill, line = 0, edge = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { mark[y * S + x] = 1; list.push(y * S + x); }
      }
    }
    if (line) {
      const n = Math.ceil(line), r2 = line * line + line * 0.6;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - S] && mark[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b <= r2 && !mark[(y + b) * S + x + a]) put(x + a, y + b, edge);
          }
        }
      }
    }
    for (const i of list) {
      mark[i] = 0;
      const x = i % S, y = (i / S) | 0;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v >= 0 && (!clip || clip[i])) buf[i] = dith(v, x, y);
    }
  }
  function flush() {
    for (let i = 0; i < N; i++) screen[i] = buf[i] === K ? 0xff1a1010 : buf[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line, edge) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x + 0.01, y + 0.013), fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, edge) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, fill, line, edge);
  }
  function inRR(x, y, l, t, w, h, r) {
    if (x < l || y < t || x >= l + w || y >= t + h) return false;
    const dx = Math.max(l + r - x - 0.5, 0, x + 0.5 - (l + w - r));
    const dy = Math.max(t + r - y - 0.5, 0, y + 0.5 - (t + h - r));
    return dx * dx + dy * dy <= r * r;
  }
  function rrect(l, t, w, h, r, fill, line, edge) {
    shape(l, t, l + w - 1, t + h - 1, (x, y) => inRR(x, y, l, t, w, h, r), fill, line, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) { put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K); }
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) { put(x - 1, y - 1, W); put(x + 1, y - 1, W); put(x - 1, y + 1, W); put(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  function stamp(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") put(x + i, y + j, rows[j][i] === "#" ? K : W);
      }
    }
  }
  function bake(fn) {
    const prev = buf, saved = clip, layer = new Uint8Array(N);
    buf = layer; clip = null; fn(); buf = prev; clip = saved;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let i = 0; i < N; i++) if (layer[i]) put(i % S + dx, ((i / S) | 0) + dy, layer[i]);
  }
  function maskOf(test) {
    const m = new Uint8Array(N);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (test(x, y)) m[y * S + x] = 1;
    return m;
  }

  const LOOP = 48;
  const GLASS = maskOf((x, y) => y >= 30 && y <= 80 && ((x >= 37 && x <= 71) || (x >= 81 && x <= 115)));

  const CAB = bake(() => {
    ell(82, 140, 56, 4, (x, y) => ((x + y) & 1 ? 1 : -1), 0);
    for (const x of [31, 113]) poly([[x, 132], [x + 11, 132], [x + 8, 141], [x + 3, 141]], px => (px < x + 4 ? 0.1 : 0.6), 2);
    poly([[122, 22], [133, 18], [133, 130], [122, 134]], (x, y) => (x % 4 === 0 ? 0.85 : 0.45), 2);
    poly([[30, 22], [122, 22], [122, 134], [30, 134]], (x, y) => (x > 118 ? 0.3 : x < 33 ? 0 : 0.03), 2);
    poly([[24, 14], [128, 14], [128, 19], [123, 24], [29, 24], [24, 19]], (x, y) => (y > 20 ? 0.45 : y === 18 ? 0.9 : 0), 2);
    poly([[128, 14], [138, 11], [138, 16], [133, 21], [123, 24], [128, 19]], 0.6, 2);
    poly([[24, 14], [34, 11], [138, 11], [128, 14]], 0.2, 2);

    for (const x0 of [34, 78]) {
      rrect(x0, 27, 41, 57, 1, (x, y) => (x > x0 + 38 ? 0.3 : 0), 1.8);
      rrect(x0 + 3, 30, 35, 51, 0, (x, y) => (y < 33 || x < x0 + 5 ? 0.82 : 0.56), 1.4);
      for (let k = 0; k < 3; k++) {
        const x = x0 + 9 + k * 11.5;
        ell(x, 43, 7.5, 10.5, (px, py) => ((px - x) / 4.5) ** 2 + ((py - 43) / 7) ** 2 < 1 ? 0.2 : 0, 1.6);
        for (let a = 0; a < 6.3; a += 0.18) put(x + 4.8 * Math.cos(a), 43 + 7.4 * Math.sin(a), a > 2.6 && a < 5.4 ? K : K);
        line(x - 3, 40, x - 2, 38, W, 1);
      }
      rrect(x0 + 3, 54, 35, 3, 0, (x, y) => (y > 54 ? 0.3 : 0), 1.2);
      rrect(x0 + 3, 79, 35, 2, 0, 0, 1.2);
      const looks = x0 === 34 ? [0, 1, 2] : [3, 0, 1];
      looks.forEach((look, k) => {
        const x = x0 + 5 + k * 11.5, y = 66 + (k === 1 ? -1 : 1);
        path([[x + 7, y + 2], [x + 9, y + 3], [x + 9, y + 6], [x + 6, y + 8]], K, 3);
        path([[x + 7, y + 3], [x + 8, y + 4], [x + 7, y + 7]], W, 1);
        rrect(x, y, 8, 78 - y, 2, (px, py) => {
          if (look === 1) return py % 4 < 2 ? 0 : 1;
          if (look === 2) return (px % 3 === 0 && py % 3 === 0) ? 0 : 0.9;
          if (look === 3) return px > x + 4 ? 0.7 : 0.4;
          return px > x + 4 ? 0.25 : 0;
        }, 1.6);
        line(x + 1, y, x + 6, y, W, 1);
        if (look === 0) stamp(x + 2, y + 4, ["#.#", "###", ".#."]);
      });
    }
    ell(72, 58, 1.6, 4, 0.8, 1.2);
    ell(80, 58, 1.6, 4, 0.8, 1.2);

    poly([[26, 86], [126, 86], [126, 92], [26, 92]], (x, y) => (y > 89 ? 0.4 : 0), 2);
    poly([[126, 86], [135, 83], [135, 89], [126, 92]], 0.65, 2);
    const knob = (x, y) => {
      ell(x, y, 2.6, 2.6, ball(x, y, 2.6, 2.6, 0.2, 1), 1.4);
      put(x - 1, y - 1, W);
    };
    for (const x0 of [34, 78]) {
      rrect(x0, 95, 40, 11, 1, (x, y) => (y > 102 ? 0.3 : 0), 1.6);
      line(x0 + 3, 98, x0 + 36, 98, K, 1);
      knob(x0 + 14, 101); knob(x0 + 26, 101);
      rrect(x0, 109, 40, 22, 1, (x, y) => (x > x0 + 37 ? 0.3 : 0), 1.6);
      rrect(x0 + 5, 113, 30, 14, 2, (x, y) => (x > x0 + 31 || y > 123 ? 0.45 : x < x0 + 7 || y < 115 ? 0.7 : 0.06), 1);
    }
    knob(69, 120); knob(83, 120);
  });

  function render(f) {
    blit(CAB);
    const pos = f * 5 - 40;
    for (let i = 0; i < N; i++) {
      if (!GLASS[i]) continue;
      const x = i % S, y = (i / S) | 0;
      const k = x + y * 0.7 - 37 - pos;
      if (k >= 0 && k < 9) { if (k < 2 || (x + y) % 2 === 0) buf[i] = W; }
      else if (k >= 13 && k < 16 && (x + y) % 2 === 0) buf[i] = W;
    }
    for (const d of [[40, 35], [84, 35]]) {
      line(d[0], d[1] + 7, d[0] + 6, d[1], W, 1);
      line(d[0], d[1] + 12, d[0] + 3, d[1] + 9, W, 1);
    }
    twinkle(f, 6, 46, 37, 4);
    twinkle(f, 20, 106, 68, 4);
    twinkle(f, 34, 91, 101, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    buf.fill(0);
    clip = null;
    render(f);
    flush();
    return canvas;
  };
})();
return furn_kitchen_cabinet_mono;
},
function(){
const furn_mirror_vanity_mono = (() => {
  // 小さなドレッサー　12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N);
  let buf = new Uint8Array(N), clip = null;
  // d は黒の濃さ（0=白, 1=黒）
  function dith(d, x, y) { return d > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? K : W; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || clip[i]) buf[i] = c;
  }
  // test の内側を fill で塗り、外側に line px の縁取りを付ける
  function shape(x0, y0, x1, y1, test, fill, line = 0, edge = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { mark[y * S + x] = 1; list.push(y * S + x); }
      }
    }
    if (line) {
      const n = Math.ceil(line), r2 = line * line + line * 0.6;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - S] && mark[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b <= r2 && !mark[(y + b) * S + x + a]) put(x + a, y + b, edge);
          }
        }
      }
    }
    for (const i of list) {
      mark[i] = 0;
      const x = i % S, y = (i / S) | 0;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v >= 0 && (!clip || clip[i])) buf[i] = dith(v, x, y);
    }
  }
  function flush() {
    for (let i = 0; i < N; i++) screen[i] = buf[i] === K ? 0xff1a1010 : buf[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line, edge) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x + 0.01, y + 0.013), fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, edge) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, fill, line, edge);
  }
  function inRR(x, y, l, t, w, h, r) {
    if (x < l || y < t || x >= l + w || y >= t + h) return false;
    const dx = Math.max(l + r - x - 0.5, 0, x + 0.5 - (l + w - r));
    const dy = Math.max(t + r - y - 0.5, 0, y + 0.5 - (t + h - r));
    return dx * dx + dy * dy <= r * r;
  }
  function rrect(l, t, w, h, r, fill, line, edge) {
    shape(l, t, l + w - 1, t + h - 1, (x, y) => inRR(x, y, l, t, w, h, r), fill, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line, edge) {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / len));
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, fill, line, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) { put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K); }
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) { put(x - 1, y - 1, W); put(x + 1, y - 1, W); put(x - 1, y + 1, W); put(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  function stamp(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") put(x + i, y + j, rows[j][i] === "#" ? K : W);
      }
    }
  }
  function bake(fn) {
    const prev = buf, saved = clip, layer = new Uint8Array(N);
    buf = layer; clip = null; fn(); buf = prev; clip = saved;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let i = 0; i < N; i++) if (layer[i]) put(i % S + dx, ((i / S) | 0) + dy, layer[i]);
  }
  function maskOf(test) {
    const m = new Uint8Array(N);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (test(x, y)) m[y * S + x] = 1;
    return m;
  }

  const LOOP = 48;
  const MX = 78, MY = 45;
  const GLASS = maskOf((x, y) => Math.hypot(x - MX, y - MY) < 24.5);

  const BACK = bake(() => {
    ell(78, 139, 60, 4, (x, y) => ((x + y) & 1 ? 1 : -1), 0);
    for (const d of [-1, 1]) {
      cap(78 + d * 36, 78, 78 + d * 33, 48, 3, 2.5, x => ((x - 78) * d > 34 ? 0.45 : 0), 1.8);
      ell(78 + d * 32, 46, 4, 4, ball(78 + d * 32, 46, 4, 4, 0, 0.8), 1.8);
    }
    ell(MX, MY, 30, 30, ball(MX, MY, 30, 30, 0, 0.55), 2.4);
    for (let a = 0; a < 6.28; a += 0.262) {
      ell(MX + 27.5 * Math.cos(a), MY + 27.5 * Math.sin(a), 1.2, 1.2, 0, 1);
    }
    ell(MX, MY, 24.5, 24.5, (x, y) => clamp((x - MX + y - MY + 20) / 90) * 0.55 + 0.06, 1.6);
  });

  const FRONT = bake(() => {
    const leg = (x, d) => {
      const pts = [];
      for (let i = 0; i <= 12; i++) pts.push(bez([x, 96], [x + d * 9, 112], [x - d * 1, 136], i / 12));
      path(pts, K, 9);
      path(pts, W, 5);
      path(pts.map(p => [p[0] + 1.5, p[1]]), K, 1);
      ell(x - d * 1, 137, 4.5, 2.5, 0.5, 1.6);
    };
    leg(31, -1);
    leg(125, 1);
    poly([[24, 85], [132, 85], [130, 101], [26, 101]], (x, y) => (y < 88 ? 0.55 : x > 120 ? 0.3 : 0.02), 2);
    for (const x of [30, 100]) {
      rrect(x, 89, 26, 10, 2, (px, py) => (py > 96 ? 0.3 : 0), 1.4);
      ell(x + 13, 94, 2.6, 2.2, ball(x + 13, 94, 2.6, 2.2, 0.15, 1), 1.3);
    }
    path([[58, 101], [68, 97], [78, 101], [88, 97], [98, 101]], K, 1);
    poly([[18, 77], [138, 77], [138, 83], [134, 86], [22, 86], [18, 83]], (x, y) => (y > 82 ? 0.45 : 0), 2);
    line(22, 80, 134, 80, W, 1);

    ell(36, 68, 10, 9, ball(36, 68, 10, 9, 0, 0.85), 2);
    poly([[30, 68], [42, 68], [40, 74], [32, 74]], 0.5, 0);
    rrect(33, 55, 7, 5, 1, cyl(33, 40, 0, 0.7), 1.6);
    rrect(34, 51, 5, 4, 1, 1, 1);
    path([[39, 53], [44, 52], [47, 55]], K, 2);
    ell(49, 57, 3.6, 3.6, ball(49, 57, 3.6, 3.6, 0.3, 1), 1.6);
    path([[30, 65], [31, 63], [33, 62]], W, 2);

    rrect(50, 67, 6, 10, 1, 0.9, 1.6);
    rrect(50, 63, 6, 4, 0, 0.1, 1.6);
    poly([[51, 63], [55, 63], [55, 58], [51, 61]], 0.55, 1.4);
    line(51, 69, 51, 75, W, 1);

    rrect(104, 57, 13, 20, 3, (x, y) => (y > 65 ? (x > 112 ? 0.8 : 0.45) : (x > 112 ? 0.3 : 0.05)), 2);
    rrect(108, 52, 5, 5, 0, 0.2, 1.6);
    rrect(106, 46, 9, 6, 2, cyl(106, 115, 0.3, 1), 1.6);
    line(106, 60, 106, 73, W, 1);
    rrect(107, 68, 7, 5, 1, 0, 1);
    ell(127, 70, 6.5, 6.5, ball(127, 70, 6.5, 6.5, 0.1, 0.9), 2);
    rrect(125, 60, 5, 4, 1, 0.9, 1.6);
    put(124, 67, W); put(124, 68, W); put(125, 66, W);

    for (const x of [58, 98]) {
      cap(x, 120, x + (x < 78 ? -4 : 4), 139, 3.2, 2, px => (px > x + (x < 78 ? -2 : 2) ? 0.5 : 0), 2);
    }
    rrect(52, 116, 52, 8, 2, (x, y) => (y > 121 ? 0.4 : 0), 2);
    shape(52, 104, 104, 118, (x, y) => inRR(x, y, 51, 106, 54, 12, 6), (x, y) => {
      const d = 0.25 + 0.5 * clamp((x - 60) / 50 + (y - 110) / 14);
      return ((x - 58 + (y - 106)) % 12 === 0 || (x - 58 - (y - 106) + 120) % 12 === 0) ? 0.95 : y < 109 ? 0.08 : d;
    }, 2);
    for (const x of [64, 76, 88]) { ell(x, 112, 1.5, 1.5, 0, 1); put(x, 112, K); }
  });

  function render(f) {
    blit(BACK);
    const pos = f * 4.5 - 58;
    for (let i = 0; i < N; i++) {
      if (!GLASS[i]) continue;
      const x = i % S, y = (i / S) | 0;
      const k = (x - MX) + (y - MY) * 0.8 - pos;
      if ((k >= 0 && k < 7) || (k >= 10 && k < 13)) buf[i] = W;
    }
    path([[61, 40], [65, 32], [72, 27]], W, 2);
    path([[60, 47], [60, 45]], W, 2);
    const a = f * Math.PI / 24;
    const sway = Math.round(2 * Math.sin(a));
    for (const d of [-1, 1]) {
      poly([[78 + d * 2, 15], [78 + d * 8 + sway, 28], [78 + d * 12 + sway, 26], [78 + d * 14 + sway, 29], [78 + d * 8, 14]], 0.3, 1.8);
      poly([[78 + d * 2, 13], [78 + d * 13, 6], [78 + d * 18, 9], [78 + d * 17, 19], [78 + d * 12, 21], [78 + d * 2, 17]], (x, y) => (Math.abs(x - 78) > 13 ? 0.55 : 0.3), 2);
      path([[78 + d * 5, 14], [78 + d * 12, 11]], K, 1);
      path([[78 + d * 5, 16], [78 + d * 12, 17]], W, 1);
    }
    rrect(74, 11, 9, 9, 3, ball(78, 15, 5, 5, 0, 0.6), 1.8);
    blit(FRONT);
    const t = f % 24;
    if (t < 12) {
      for (let k = 0; k < 5; k++) {
        const x = 30 - t * 0.7 - (k % 2) * 2, y = 52 - (k - 2) * (1 + t * 0.35);
        stamp(Math.round(x) - 1, Math.round(y) - 1, t < 8 ? [".#.", "#o#", ".#."] : ["#"]);
      }
    }
    twinkle(f, 14, 112, 61, 4);
    twinkle(f, 30, 93, 30, 6);
    twinkle(f, 40, 127, 68, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    buf.fill(0);
    clip = null;
    render(f);
    flush();
    return canvas;
  };
})();
return furn_mirror_vanity_mono;
},
function(){
const furn_umbrella_stand_mono = (() => {
  // 傘立てスタンド　12fps
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mark = new Uint8Array(N);
  let buf = new Uint8Array(N), clip = null;
  // d は黒の濃さ（0=白, 1=黒）
  function dith(d, x, y) { return d > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? K : W; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || clip[i]) buf[i] = c;
  }
  // test の内側を fill で塗り、外側に line px の縁取りを付ける
  function shape(x0, y0, x1, y1, test, fill, line = 0, edge = K) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { mark[y * S + x] = 1; list.push(y * S + x); }
      }
    }
    if (line) {
      const n = Math.ceil(line), r2 = line * line + line * 0.6;
      for (const i of list) {
        if (mark[i - 1] && mark[i + 1] && mark[i - S] && mark[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b <= r2 && !mark[(y + b) * S + x + a]) put(x + a, y + b, edge);
          }
        }
      }
    }
    for (const i of list) {
      mark[i] = 0;
      const x = i % S, y = (i / S) | 0;
      const v = typeof fill === "function" ? fill(x, y) : fill;
      if (v >= 0 && (!clip || clip[i])) buf[i] = dith(v, x, y);
    }
  }
  function flush() {
    for (let i = 0; i < N; i++) screen[i] = buf[i] === K ? 0xff1a1010 : buf[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
  }
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line, edge) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x + 0.01, y + 0.013), fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, edge) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, fill, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line, edge) {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / len));
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, fill, line, edge);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a - (w >> 1), y + b - (w >> 1), c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) { put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K); }
    put(x - r - 1, y, K); put(x + r + 1, y, K); put(x, y - r - 1, K); put(x, y + r + 1, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) { put(x - 1, y - 1, W); put(x + 1, y - 1, W); put(x - 1, y + 1, W); put(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  function stamp(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") put(x + i, y + j, rows[j][i] === "#" ? K : W);
      }
    }
  }
  function bake(fn) {
    const prev = buf, saved = clip, layer = new Uint8Array(N);
    buf = layer; clip = null; fn(); buf = prev; clip = saved;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let i = 0; i < N; i++) if (layer[i]) put(i % S + dx, ((i / S) | 0) + dy, layer[i]);
  }

  const LOOP = 48;
  const CX = 78, TOP = 90, BOT = 131, R = 31;

  const INNER = bake(() => {
    ell(84, 137, 40, 6, (x, y) => ((x + y) & 1 ? 1 : -1), 0);
    ell(CX, TOP, R, 9, (x, y) => (y < TOP - 4 ? 0.55 : 0.92), 2);
  });

  const BODY = bake(() => {
    shape(CX - R, TOP, CX + R, BOT + 10, (x, y) => {
      const u = (x - CX) / R;
      if (Math.abs(u) > 1) return false;
      const arc = 9 * Math.sqrt(1 - u * u);
      return y >= TOP + arc - 0.5 && y <= BOT + arc;
    }, (x, y) => {
      const u = (x - CX) / R, k = y - 9 * Math.sqrt(Math.max(0, 1 - u * u));
      const d = clamp(Math.abs(u + 0.35) * 0.75 - 0.1) + (u > 0.82 ? 0.15 : 0);
      if ((k > 95 && k < 99) || (k > 123 && k < 127)) return d + 0.55;
      return d;
    }, 2);
    for (let x = CX - R; x <= CX + R; x++) {
      const u = (x - CX) / R, arc = 9 * Math.sqrt(Math.max(0, 1 - u * u));
      for (const y of [94, 100, 122, 128]) put(x, y + arc, K);
      put(x, TOP + arc + 1, W); put(x, TOP + arc + 2, W);
      put(x, TOP + arc + 3, K);
    }
    stamp(65, 107, [
      ".#.........#.",
      ".##.......##.",
      ".###########.",
      "#############",
      "##oo#####oo##",
      "##o#######o##",
      "######o######",
      ".####o#o####.",
      "..#########.."
    ]);
  });

  function umbrella(px, py, th, side, fabric, f) {
    const ux = Math.sin(th), uy = -Math.cos(th), nx = Math.cos(th), ny = Math.sin(th);
    const P = (s, t) => [px + s * ux + t * nx, py + s * uy + t * ny];
    const handle = [P(74, 0), P(88, 0), P(94, side * 1), P(97, side * 6), P(95, side * 12), P(89, side * 14), P(84, side * 12)];
    path(handle, K, 9);
    path(handle, W, 5);
    for (let i = 1; i < handle.length; i++) {
      const a = handle[i - 1], b = handle[i];
      for (let k = 0; k < 1; k += 0.12) put(a[0] + (b[0] - a[0]) * k + 1, a[1] + (b[1] - a[1]) * k + 1, (Math.round(k * 25) % 3 === 0) ? K : W);
    }
    path(handle.map(p => [p[0] + 1, p[1] + 1]), K, 1);
    cap(...P(72, 0), ...P(79, 0), 3.6, 3.6, 0.15, 1.8);
    const body = [P(-2, -3), P(20, -7), P(44, -11), P(62, -13), P(70, -12), P(66, -7), P(72, -4), P(67, 0), P(73, 4), P(66, 7), P(70, 12), P(62, 13), P(44, 11), P(20, 7), P(-2, 3)];
    poly(body, (x, y) => {
      const s = (x - px) * ux + (y - py) * uy, t = (x - px) * nx + (y - py) * ny;
      return fabric(s, t, t / (4 + 9 * clamp(s / 60)));
    }, 2.4);
    for (const k of [-0.45, 0.2, 0.62]) {
      path([P(4, k * 4), P(34, k * 9), P(66, k * 11)], K, 1);
      path([P(14, k * 5 - 1), P(34, k * 9 - 1), P(58, k * 11 - 1)], W, 1);
    }
    cap(...P(36, -10), ...P(36, 10), 3, 3, (x, y) => (((x - px) * nx + (y - py) * ny) > 3 ? 0.9 : 0.6), 1.6);
    const b = P(36, -2);
    ell(b[0], b[1], 2.4, 2.4, 0, 1.4);
    put(b[0], b[1], K);
    const g = (f % 48) * 2.6 - 16;
    if (g > -4 && g < 66) {
      const from = P(g, -4 - 4 * clamp(g / 50)), to = P(g + 13, -4 - 4 * clamp((g + 13) / 50));
      line(from[0], from[1], to[0], to[1], K, 4);
      line(from[0], from[1], to[0], to[1], W, 2);
    }
  }

  function render(f) {
    blit(INNER);
    const a = f * Math.PI / 24;
    umbrella(66, 111, -0.25 + 0.035 * Math.sin(a), -1, (s, t, u) => (u < -0.55 ? 0 : u > 0.45 ? 0.62 : (s + t * 2 + 200) % 7 < 1.5 ? 0.6 : 0.2), f);
    umbrella(90, 111, 0.25 + 0.035 * Math.sin(a + 1.6), 1, (s, t, u) => (u < -0.55 ? 0.6 : u > 0.45 ? 1 : (s % 7 < 1.6 && (t + 100) % 6 < 1.6) ? 0 : 0.88), (f + 24) % 48);
    blit(BODY);
    twinkle(f, 5, 60, 104, 4);
    twinkle(f, 21, 30, 46, 4);
    twinkle(f, 33, 124, 44, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    buf.fill(0);
    clip = null;
    render(f);
    flush();
    return canvas;
  };
})();
return furn_umbrella_stand_mono;
}
]);
