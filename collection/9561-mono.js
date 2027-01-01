window.pixelBatch("9561-mono",[
function(){
const terr_frozen_lake_mono = (() => {
  // 凍った氷の湖　12fps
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
  const CX = 78, CY = 76, RX = 65, RY = 37;
  const edgeY = x => CY + RY * Math.sqrt(Math.max(0, 1 - ((x - CX) / RX) ** 2));
  const inLake = (x, y, pad) => {
    const u = (x - 76) / (45 + pad), v = (y - 79) / (22 + pad), a = Math.atan2(v, u);
    return Math.hypot(u, v) <= 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5 + 2);
  };
  function pine(x, y, h) {
    ell(x + 3, y + 1, h * 0.34, 3, 0.45, 0);
    cap(x, y - 5, x, y, 2, 2, 0.8, 1);
    for (const [a, b, w] of [[0.62, 0.9, 0.38], [0.8, 0.58, 0.31], [1, 0.3, 0.23]]) {
      const top = y - h * a, bot = y - h * b + h * 0.34 * (b > 0.6 ? 1.15 : 1) - h * 0.12, hw = h * w;
      const low = a === 0.62 ? y - 4 : a === 0.8 ? y - h * 0.3 : y - h * 0.55;
      poly([[x, top], [x + hw, low], [x + hw * 0.45, low - 2], [x, low + 2], [x - hw * 0.45, low - 2], [x - hw, low]], px => (px > x ? 0.88 : 0.6), 1.5);
      const m = (low - top);
      poly([[x, top], [x + hw * 0.5, top + m * 0.56], [x + hw * 0.2, top + m * 0.46], [x, top + m * 0.66], [x - hw * 0.28, top + m * 0.52], [x - hw * 0.66, top + m * 0.7]], px => (px > x + 1 ? 0.2 : 0), 0);
    }
  }
  function rock(x, y, r) {
    ell(x, y, r, r * 0.66, ball(x, y, r, r * 0.66, 0.25, 0.9), 1.5);
    ell(x - 1, y - r * 0.34, r * 0.7, r * 0.28, 0, 0);
  }

  const BASE = bake(() => {
    shape(CX - RX, CY, CX + RX, CY + RY + 28, (x, y) => y >= CY && y <= edgeY(x) + 21 + 3 * Math.sin(x * 0.23) + 2 * Math.sin(x * 0.61), (x, y) => {
      const k = y - edgeY(x);
      let d = 0.34 + 0.5 * clamp((x - 20) / 120);
      if (k > 13 && k < 15.5) d += 0.45;
      else if (k >= 15.5 && k < 17) d -= 0.35;
      return d + (noise(x >> 2, y >> 1) > 0.8 ? -0.2 : 0);
    }, 2);
    for (const x of [24, 40, 55, 69, 93, 108, 127]) {
      const y = edgeY(x) + 9;
      path([[x, y], [x + 3, y + 5], [x + 2, y + 9], [x + 5, y + 14]], K, 1);
      path([[x - 1, y], [x + 2, y + 5], [x + 1, y + 9]], W, 1);
    }
    ell(CX, CY, RX, RY, (x, y) => {
      const r = Math.hypot((x - CX) / RX, (y - CY) / RY);
      let d = r > 0.86 ? (r - 0.86) * 2.2 * clamp(0.4 + (x - CX) / 90) : 0;
      if (noise(x >> 1, y >> 1) > 0.955) d += 0.45;
      return d;
    }, 2);
    shape(CX - RX + 1, CY, CX + RX - 1, CY + RY + 12, (x, y) => y > CY + 8 && y > edgeY(x) - 2 && y <= edgeY(x) + 5 + 2.6 * Math.sin(x * 0.34) + Math.sin(x * 0.12),
      (x, y) => (y > edgeY(x) + 4 ? 0.28 : 0), 1.5);
    for (const [x, n] of [[27, 9], [33, 6], [47, 13], [53, 7], [72, 10], [86, 8], [98, 14], [104, 8], [121, 10], [129, 6]]) {
      const y = edgeY(x) + 4;
      poly([[x - 3, y], [x + 3.5, y], [x + 0.5, y + n + 3]], px => (px > x ? 0.34 : 0), 1.5);
      line(x - 1, y + 1, x - 1, y + n * 0.5, W, 1);
    }
    shape(20, 45, 134, 112, (x, y) => inLake(x, y, 0), (x, y) => {
      if (!inLake(x, y - 5, 0)) return 0.8;
      if (!inLake(x, y - 8, 0)) return 0.55;
      return 0.46 - 0.3 * clamp(((x - 45) + (y - 62) * 1.6) / 120);
    }, 2);
    for (const [x, y, n] of [[46, 82, 9], [51, 87, 5], [94, 68, 11], [103, 72, 6], [60, 92, 7]]) line(x, y, x + n, y - n * 0.55, W, 1);
  });

  const ICE = maskOf((x, y) => inLake(x, y, -1.5) && inLake(x, y - 6, 0));
  const CRACK = bake(() => {
    const cracks = [
      [[58, 64], [64, 73], [61, 80], [70, 87], [67, 96]],
      [[64, 73], [75, 71], [84, 76], [95, 73], [108, 79], [118, 77]],
      [[70, 87], [80, 88], [89, 95], [97, 96]],
      [[84, 76], [86, 83], [97, 87], [103, 94]],
      [[61, 80], [50, 78], [42, 82], [33, 80]]
    ];
    for (const c of cracks) {
      path(c.map(p => [p[0] + 1, p[1] + 1]), W, 1);
      path(c, K, 1);
    }
  });

  const DECOR = bake(() => {
    rock(120, 62, 8);
    pine(36, 62, 34);
    pine(53, 50, 29);
    pine(22, 72, 22);
    pine(108, 54, 37);
    pine(123, 61, 25);
    rock(35, 96, 8);
    rock(46, 101, 5);
    rock(122, 93, 7);
    for (const [x, y] of [[74, 46], [80, 48], [88, 105], [96, 104], [104, 101]]) {
      ell(x, y, 2.6, 1.4, 0.35, 0);
      put(x - 1, y - 2, K); put(x, y - 2, K);
    }
  });

  function render(f) {
    blit(BASE);
    const pos = f * 4 - 26;
    for (let i = 0; i < N; i++) {
      if (!ICE[i]) continue;
      const s = (i % S) - 30 + (((i / S) | 0) - 56) * 0.8;
      const k = s - pos;
      if ((k > -6 && k < 4) || (k > -13 && k < -10)) buf[i] = W;
      else if (k >= 4 && k < 6) buf[i] = dith(0.75, i % S, (i / S) | 0);
    }
    blit(CRACK);
    blit(DECOR);
    for (const [x0, y0] of [[20, 4], [44, 31], [68, 13], [86, 38], [135, 9], [134, 40], [18, 27], [96, 22]]) {
      for (let j = 0; j < 2; j++) {
        const y = 12 + ((y0 + f) % 48) + j * 48;
        const x = x0 + Math.round(3 * Math.sin((y + x0) * Math.PI / 24));
        if (y < 100) stamp(x - 2, y - 2, [".###.", "##o##", "#ooo#", "##o##", ".###."]);
      }
    }
    twinkle(f, 4, 29, 87, 4);
    twinkle(f, 20, 128, 80, 5);
    twinkle(f, 34, 68, 56, 4);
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
return terr_frozen_lake_mono;
},
function(){
const terr_flower_meadow_mono = (() => {
  // お花畑の草原　12fps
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

  const LOOP = 48;
  const CX = 78, CY = 78, RX = 65, RY = 41;
  const edgeY = x => CY + RY * Math.sqrt(Math.max(0, 1 - ((x - CX) / RX) ** 2));
  const HEADS = [
    ["..##.##..", ".#oo#oo#.", "#ooooooo#", "#oo###oo#", ".#o###o#.", "#oo###oo#", "#ooooooo#", ".#oo#oo#.", "..##.##.."],
    ["..oo.oo..", ".o##o##o.", "o#######o", "o##ooo##o", ".o#ooo#o.", "o##ooo##o", "o#######o", ".o##o##o.", "..oo.oo.."],
    ["##..#..##", "#o##o##o#", "#ooooooo#", "#ooooooo#", "#o#o#o#o#", "#oo#o#oo#", ".#o#o#o#.", "..#ooo#..", "...###..."],
    ["..###..", ".#ooo#.", "#ooooo#", "#oo#oo#", "#ooooo#", ".#ooo#.", "..###.."]
  ];
  const FLOWERS = [];
  for (let gy = 0; gy < 6; gy++) {
    for (let gx = 0; gx < 8; gx++) {
      const x = 20 + gx * 17 + (gy & 1) * 8 + Math.floor(noise(gx, gy) * 7) - 3;
      const y = 47 + gy * 13 + Math.floor(noise(gy + 7, gx + 3) * 6) - 3;
      if (((x - CX) / (RX - 7)) ** 2 + ((y - CY) / (RY - 4)) ** 2 > 1) continue;
      FLOWERS.push([x, y, (gx + gy * 3) % 4]);
    }
  }

  const BASE = bake(() => {
    shape(CX - RX, CY, CX + RX, CY + RY + 24, (x, y) => y >= CY && y <= edgeY(x) + 18 + 2 * Math.sin(x * 0.21) + Math.sin(x * 0.57), (x, y) => {
      let d = 0.5 + 0.42 * clamp((x - 24) / 118);
      if (noise(x >> 1, y >> 1) > 0.87) d -= 0.45;
      if (y - edgeY(x) > 15) d += 0.3;
      return d;
    }, 2);
    for (const [x, dy, r] of [[26, 9, 3], [45, 12, 4.5], [66, 11, 2.5], [84, 14, 3.5], [105, 11, 5], [125, 9, 3]]) {
      ell(x, edgeY(x) + dy, r, r * 0.7, ball(x, edgeY(x) + dy, r, r * 0.7, 0, 0.7), 1);
    }
    for (const x of [34, 55, 74, 96, 116]) {
      const y = edgeY(x) + 4;
      path([[x, y], [x - 2, y + 5], [x, y + 9], [x - 1, y + 13]], W, 1);
    }
    ell(CX, CY, RX, RY, (x, y) => 0.68 + 0.08 * clamp((y - 40) / 80) + 0.16 * clamp((x - 70) / 70), 2);
    for (let j = 0; j < 8; j++) {
      for (let i = 0; i < 10; i++) {
        const x = 22 + i * 13 + (j & 1) * 6 + Math.floor(noise(i, j + 40) * 4), y = 45 + j * 10 + Math.floor(noise(j, i + 90) * 4);
        if (((x - CX) / (RX - 6)) ** 2 + ((y - CY) / (RY - 6)) ** 2 > 1) continue;
        path([[x - 2, y - 3], [x, y], [x + 2, y - 3]], K, 1);
        path([[x - 1, y - 2], [x, y - 1]], W, 1);
      }
    }
    for (let x = CX - RX + 3; x <= CX + RX - 3; x += 5) {
      const y = edgeY(x), n = 4 + noise(x, 2) * 6;
      poly([[x - 3.5, y - 3], [x + 3.5, y - 3], [x + noise(x, 1) * 3 - 1.5, y + n]], px => (px > x ? 0.65 : 0.3), 1.2);
    }
  });

  function render(f) {
    blit(BASE);
    for (const [x, y, type] of FLOWERS) {
      const dx = Math.round(2.4 * Math.sin(f * Math.PI / 24 - x * 0.06 - y * 0.035));
      const h = HEADS[type], half = h.length >> 1;
      line(x, y + 8, x + dx, y + 1, K, 3);
      line(x, y + 8, x + dx, y + 2, W, 1);
      stamp(x + dx - half, y - half, h);
    }
    const a = f * Math.PI / 24;
    const bx = Math.round(78 + 38 * Math.cos(a)), by = Math.round(31 + 7 * Math.sin(a * 2));
    const open = f % 6 < 3;
    const wing = open ? 6 : 3;
    for (const s of [-1, 1]) {
      ell(bx + s * (wing * 0.75), by - 3, wing * 0.75, 4, 0, 1.5);
      ell(bx + s * (wing * 0.6), by + 3, wing * 0.55, 2.6, 0.3, 1.5);
      put(bx + s * Math.round(wing * 0.8), by - 3, K);
    }
    line(bx, by - 4, bx, by + 4, K, 2);
    line(bx - 1, by - 5, bx - 3, by - 8, K, 1);
    line(bx + 1, by - 5, bx + 3, by - 8, K, 1);
    twinkle(f, 6, 30, 58, 4);
    twinkle(f, 30, 122, 70, 4);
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
return terr_flower_meadow_mono;
},
function(){
const terr_wooden_fence_farm_mono = (() => {
  // 牧場の柵と草地　12fps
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
  function maskOf(test) {
    const m = new Uint8Array(N);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (test(x, y)) m[y * S + x] = 1;
    return m;
  }

  const LOOP = 48;
  const CX = 78, CY = 82, RX = 65, RY = 40;
  const edgeY = x => CY + RY * Math.sqrt(Math.max(0, 1 - ((x - CX) / RX) ** 2));

  const BASE = bake(() => {
    shape(CX - RX, CY, CX + RX, CY + RY + 22, (x, y) => y >= CY && y <= edgeY(x) + 14 + 2 * Math.sin(x * 0.27), (x, y) => {
      const k = y - edgeY(x);
      let d = 0.42 + 0.45 * clamp((x - 24) / 118);
      if (k > 8 && k < 10) d += 0.4;
      if (noise(x >> 1, y >> 1) > 0.88) d -= 0.4;
      return d;
    }, 2);
    for (let x = 24; x < 134; x += 17) {
      const y = edgeY(x) + 9 + (x % 3);
      ell(x, y, 3.5, 2, 0.1, 1);
    }
    ell(CX, CY, RX, RY, (x, y) => 0.1 + 0.2 * clamp((y - 50) / 70) + 0.14 * clamp((x - 80) / 60), 2);
    shape(14, 60, 142, 122, (x, y) => ((x - CX) / (RX - 2)) ** 2 + ((y - CY) / (RY - 2)) ** 2 < 1 && Math.abs(y - (101 + 9 * Math.sin((x - 20) * 0.055))) < 5, (x, y) => (noise(x, y) > 0.9 ? 0.8 : 0.02), 0);
    for (let j = 0; j < 12; j++) {
      for (let i = 0; i < 15; i++) {
        const x = 18 + i * 9 + Math.floor(noise(i + 5, j) * 6), y = 46 + j * 7 + Math.floor(noise(j + 2, i) * 4);
        if (((x - CX) / (RX - 4)) ** 2 + ((y - CY) / (RY - 4)) ** 2 > 1) continue;
        if (Math.abs(y - (101 + 9 * Math.sin((x - 20) * 0.055))) < 8) continue;
        path([[x - 2, y - 2], [x, y], [x + 1, y - 3]], K, 1);
      }
    }
    for (let x = CX - RX + 3; x <= CX + RX - 3; x += 5) {
      const y = edgeY(x);
      poly([[x - 3, y - 3], [x + 3, y - 3], [x + 1 - noise(x, 4) * 2, y + 3 + noise(x, 5) * 5]], 0.35, 1.2);
    }

    const posts = [[18, 85], [24, 68], [43, 55], [68, 48], [94, 49], [117, 57], [134, 72]];
    for (const [x, y] of posts) ell(x + 4, y + 2, 7, 2.5, 0.7, 0);
    for (let i = 0; i + 1 < posts.length; i++) {
      const [ax, ay] = posts[i], [bx, by] = posts[i + 1];
      for (const h of [20, 10]) {
        cap(ax, ay - h, bx, by - h, 2.4, 2.4, (x, y) => (y - (ay - h + (by - ay) * (x - ax) / (bx - ax || 1)) > 0.8 ? 0.4 : 0), 1.6);
      }
    }
    for (const [x, y] of posts) {
      poly([[x - 3.4, y], [x - 3.4, y - 26], [x, y - 31], [x + 3.4, y - 26], [x + 3.4, y]], px => (px > x + 1 ? 0.42 : 0), 1.8);
      put(x - 1, y - 19, K); put(x - 1, y - 9, K);
    }

    ell(108, 108, 27, 6, 0.75, 0);
    cap(95, 93, 115, 85, 19, 19, (x, y) => {
      const k = (y - 93 + (x - 95) * 0.4) / 19;
      return 0.46 + 0.4 * k;
    }, 2);
    clip = maskOf((x, y) => {
      const t = clamp(((x - 95) * 20 - (y - 93) * 8) / 464);
      return Math.hypot(x - 95 - 20 * t, y - 93 + 8 * t) < 18;
    });
    for (let i = 0; i < 120; i++) {
      const x = 90 + Math.floor(noise(i, 11) * 44), y = 68 + Math.floor(noise(i, 23) * 44);
      line(x, y, x + 6, y - 2, noise(i, 31) > 0.25 ? W : K, 1);
    }
    clip = null;
    ell(94, 94, 16, 18.5, (x, y) => (noise(x, y) > 0.86 ? 0.55 : 0.05), 2);
    const spiral = [];
    for (let i = 0; i <= 70; i++) {
      const a = i * 0.22, r = i * 0.205;
      spiral.push([94 + Math.cos(a) * r, 94 + Math.sin(a) * r * 1.14]);
    }
    path(spiral, K, 1);
    for (let i = 0; i < 44; i++) {
      const a = i * 2.4, r = 4 + noise(i, 77) * 10;
      line(94 + Math.cos(a) * r, 94 + Math.sin(a) * r * 1.14, 94 + Math.cos(a + 0.4) * (r + 2), 94 + Math.sin(a + 0.4) * (r + 2) * 1.14, K, 1);
    }
    for (const [a, n] of [[3.6, 6], [4.4, 5], [5.5, 7], [0.6, 6], [1.7, 5], [2.6, 7]]) {
      line(94 + Math.cos(a) * 17, 94 + Math.sin(a) * 19, 94 + Math.cos(a + 0.15) * (17 + n), 94 + Math.sin(a + 0.15) * (19 + n), K, 2);
      line(94 + Math.cos(a) * 16, 94 + Math.sin(a) * 18, 94 + Math.cos(a + 0.15) * (15 + n), 94 + Math.sin(a + 0.15) * (17 + n), W, 1);
    }

    ell(46, 113, 13, 3.5, 0.75, 0);
    poly([[37, 92], [55, 92], [55, 112], [51, 114], [41, 114], [37, 112]], cyl(37, 55, 0, 0.75), 2);
    poly([[41, 83], [51, 83], [55, 92], [37, 92]], cyl(37, 55, 0, 0.7), 2);
    rrect(40, 77, 12, 6, 2, cyl(40, 52, 0, 0.7), 2);
    ell(46, 77, 4, 1.6, 0.2, 1);
    path([[39, 85], [35, 88], [35, 94], [38, 96]], K, 2);
    path([[53, 85], [57, 88], [57, 94], [54, 96]], K, 2);
    line(38, 98, 54, 98, K, 1); line(38, 107, 54, 107, K, 1);

    for (const [x, y] of [[60, 70], [66, 74], [54, 116], [62, 112], [124, 96], [30, 76], [72, 62]]) {
      stamp(x - 2, y - 2, [".###.", "#o#o#", "##o##", "#o#o#", ".###."]);
    }
  });

  const TUFTS = [[24, 92], [56, 62], [84, 62], [108, 66], [58, 88], [70, 117], [88, 119], [122, 110], [129, 86], [31, 106]];

  function render(f) {
    blit(BASE);
    for (const [x, y] of TUFTS) {
      const s = Math.round(2.4 * Math.sin(f * Math.PI / 24 - x * 0.06));
      for (const [dx, h] of [[-4, 6], [-1, 10], [3, 8], [6, 5]]) {
        line(x + dx * 0.4, y, x + dx + s + 1, y - h, W, 1);
        line(x + dx * 0.4 - 1, y, x + dx + s, y - h, K, 1);
      }
      line(x - 3, y, x + 3, y, K, 1);
    }
    twinkle(f, 5, 86, 84, 4);
    twinkle(f, 21, 113, 74, 5);
    twinkle(f, 37, 103, 101, 3);
    const hop = f < 12 ? Math.round(3 * Math.sin(f / 12 * Math.PI)) : 0;
    const by = 13 - hop;
    ell(68, by, 5, 4, ball(68, by, 5, 4, 0, 0.8), 1.5);
    ell(72, by - 3, 3, 3, 0.2, 1.5);
    put(73, by - 4, K);
    line(75, by - 3, 77, by - 2, K, 1);
    line(63, by - 1, 59, by - 4, K, 2);
    line(67, by + 5, 67, by + 4 + (hop ? 1 : 0), K, 1);
    line(70, by + 5, 70, by + 4 + (hop ? 1 : 0), K, 1);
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
return terr_wooden_fence_farm_mono;
},
function(){
const terr_island_palm_mono = (() => {
  // ヤシの木の小島　12fps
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
  const CX = 78, CY = 108, RX = 66, RY = 29;
  const edgeY = x => CY + RY * Math.sqrt(Math.max(0, 1 - ((x - CX) / RX) ** 2));

  const SEA = bake(() => {
    shape(CX - RX, CY, CX + RX, CY + RY + 11, (x, y) => y >= CY && y <= edgeY(x) + 9, (x, y) => ((x * 2 + y * 5) % 23 < 4 && y > edgeY(x) + 2 ? 0.45 : 0.9), 2);
    ell(CX, CY, RX, RY, (x, y) => 0.78 - 0.34 * clamp((Math.hypot((x - CX) / 46, (y - CY) / 21) < 1 ? 1 : 0)) + 0.1 * clamp((x - 60) / 70), 2);
    for (let a = 0; a < 6.28; a += 0.028) {
      if (Math.sin(a * 9) > -0.5) put(CX + (RX - 2.5) * Math.cos(a), CY + (RY - 2) * Math.sin(a), W);
    }
  });
  const WATER = maskOf((x, y) => ((x - CX) / (RX - 4)) ** 2 + ((y - CY) / (RY - 3)) ** 2 < 1 && ((x - CX) / 38) ** 2 + ((y - CY + 1) / 17) ** 2 > 1);

  const LAND = bake(() => {
    shape(40, 100, 116, 128, (x, y) => ((x - CX) / 37) ** 2 + ((y - CY - 2) / 16) ** 2 <= 1, (x, y) => (noise(x, y) > 0.55 ? 0.8 : 0.45), 1.5);
    ell(CX, CY - 2, 36, 14, (x, y) => {
      let d = 0.04 + 0.22 * clamp((x - 80) / 36);
      if (noise(x, y) > 0.92) d += 0.55;
      return d;
    }, 1.5);
    ell(74, 105, 13, 4, 0.45, 0);
    const trunk = [[70, 105], [66, 82], [70, 62], [81, 43]];
    const at = t => {
      const u = 1 - t;
      const p = i => u * u * u * trunk[0][i] + 3 * u * u * t * trunk[1][i] + 3 * u * t * t * trunk[2][i] + t * t * t * trunk[3][i];
      return [p(0), p(1)];
    };
    for (let i = 0; i < 12; i++) {
      const a = at(i / 12), b = at((i + 1) / 12), r = 6.2 - i * 0.24;
      const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), ux = -dy / n, uy = dx / n;
      poly([[a[0] + ux * r * 0.82, a[1] + uy * r * 0.82], [b[0] + ux * r * 1.12, b[1] + uy * r * 1.12], [b[0] - ux * r * 1.12, b[1] - uy * r * 1.12], [a[0] - ux * r * 0.82, a[1] - uy * r * 0.82]],
        (x, y) => {
          const s = (x - a[0]) * ux + (y - a[1]) * uy;
          return s > r * 0.45 ? 0.12 : s > -r * 0.2 ? 0.42 : 0.82;
        }, 1.5);
    }
    for (const [x, y] of [[59, 112], [92, 115], [101, 111]]) stamp(x, y, [".##.", "#oo#", "#o##", ".##."]);
    stamp(50, 106, ["...#...", "..#o#..", "###o###", ".#ooo#.", "..#o#..", ".#o#o#.", ".##.##."]);

    ell(104, 111, 18, 4, 0.65, 0);
    poly([[88, 97], [111, 97], [111, 111], [88, 111]], (x, y) => (y % 5 === 1 ? 0.7 : 0.12), 2);
    poly([[111, 97], [119, 92], [119, 105], [111, 111]], 0.6, 2);
    poly([[88, 97], [89, 91], [93, 86], [100, 84], [106, 86], [110, 91], [111, 97]], (x, y) => (y < 89 ? 0 : 0.14), 2);
    poly([[100, 84], [108, 81], [114, 83], [118, 87], [119, 92], [111, 97], [110, 91], [106, 86]], (x, y) => ((x + y) % 4 === 0 ? 1 : 0.4), 2);
    for (const x of [92, 107]) {
      line(x, 90, x, 111, K, 3);
      line(x, 92, x, 108, W, 1);
    }
    line(88, 97, 119, 92, K, 1);
    line(88, 97, 111, 97, K, 3);
    rrect(96, 95, 8, 9, 2, 0, 1.6);
    put(99, 98, K); put(100, 98, K); put(99, 99, K); put(100, 99, K); put(99, 101, K);
  });

  const FRONDS = [
    [[72, 4], [50, 20], 8], [[92, 6], [118, 18], 8],
    [[50, 22], [25, 47], 10], [[112, 20], [135, 46], 10],
    [[56, 40], [42, 72], 9], [[108, 38], [122, 68], 9]
  ];
  function frond(ctrl, tip, wide) {
    const root = [81, 43];
    const spine = [], upper = [], lower = [];
    for (let i = 0; i <= 14; i++) spine.push(bez(root, ctrl, tip, i / 14));
    for (let i = 1; i < 14; i++) {
      const a = spine[i - 1], b = spine[i + 1], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      let ux = -(b[1] - a[1]) / n, uy = (b[0] - a[0]) / n;
      if (uy > 0) { ux = -ux; uy = -uy; }
      const w = wide * Math.sin(Math.PI * (i / 15) * 0.85 + 0.25);
      const fx = (b[0] - a[0]) / n, fy = (b[1] - a[1]) / n;
      const jag = i % 2 ? 1 : 0.62;
      upper.push([spine[i][0] + ux * w * 0.5 * jag + fx * 2, spine[i][1] + uy * w * 0.5 * jag + fy * 2]);
      lower.push([spine[i][0] - ux * w * jag + fx * 4, spine[i][1] - uy * w * jag + fy * 4]);
    }
    poly([root, ...lower, spine[14], ...spine.slice(1, 14).reverse()], (x, y) => 0.82, 2);
    poly([root, ...upper, spine[14], ...spine.slice(1, 14).reverse()], (x, y) => 0.12, 2);
    for (let i = 2; i < 13; i += 2) line(spine[i][0], spine[i][1], lower[i][0], lower[i][1], W, 1);
    path(spine, K, 1);
  }

  function render(f) {
    blit(SEA);
    const a = f * Math.PI / 24;
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      const rx = 39 + 25 * p, ry = 17 + 11 * p;
      for (let t = 0; t < 6.28; t += 0.022) {
        const x = Math.round(CX + rx * Math.cos(t)), y = Math.round(CY + ry * Math.sin(t));
        if (WATER[y * S + x] && Math.sin(t * 7 + k * 2) > p * 1.4 - 0.9) put(x, y, W);
      }
    }
    for (const [x, y, lag] of [[24, 104, 0], [128, 114, 9], [40, 124, 17], [104, 128, 26], [132, 100, 33]]) {
      const n = 3 + Math.round(2 * Math.sin(a + lag));
      line(x - n, y, x + n, y, W, 1);
      put(x - n - 1, y + 1, W); put(x + n + 1, y + 1, W);
    }
    blit(LAND);
    FRONDS.forEach(([ctrl, tip, wide], i) => {
      const s = Math.round(2.6 * Math.sin(a + i * 0.8)), l = Math.round(2 * Math.sin(a + i * 0.8 + 1.4));
      frond([ctrl[0] + s * 0.4, ctrl[1] + l * 0.4], [tip[0] + s, tip[1] + l], wide);
    });
    for (const [x, y] of [[76, 47], [86, 48], [81, 52]]) {
      ell(x, y, 5, 5, ball(x, y, 5, 5, 0.1, 0.95), 1.6);
      put(x - 2, y - 2, W);
    }
    twinkle(f, 12, 99, 87, 4);
    twinkle(f, 36, 57, 101, 3);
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
return terr_island_palm_mono;
},
function(){
const bg_morning_sunrise_mono = (() => {
  // 朝焼けの空と丘　12fps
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

  const LOOP = 96;
  const SX = 78, SY = 88, SR = 23;
  const h1 = x => 92 + 7 * Math.sin(x * 0.055 + 0.6);
  const h2 = x => 106 + 8 * Math.sin(x * 0.043 + 3.3);
  const h3 = x => 122 + 6 * Math.sin(x * 0.05 + 1.3);

  const sky = [];
  for (let y = 18; y < 104; y++) {
    for (let x = 18; x < 138; x++) {
      if (CARD[y * S + x]) sky.push([x, y, Math.hypot(x - SX, y - SY), Math.atan2(y - SY, x - SX)]);
    }
  }

  const LAND = bake(() => {
    clip = CARD;
    shape(18, 80, 137, 137, (x, y) => y >= h1(x), (x, y) => (y - h1(x) < 3 ? 0.06 : 0.3 + 0.12 * clamp((x - 40) / 100)), 1.5);
    shape(18, 94, 137, 137, (x, y) => y >= h2(x), (x, y) => {
      const k = y - h2(x);
      if (k < 2.5) return 0.15;
      return ((x + Math.floor(k * 2.2)) % 13 < 3 ? 0.3 : 0.62);
    }, 1.5);
    for (const [x, r] of [[27, 7], [37, 5], [45, 6], [128, 8], [117, 5]]) {
      const y = h2(x) + 1;
      line(x, y, x, y + 4, K, 2);
      ell(x, y - r * 0.6, r, r, ball(x, y - r * 0.6, r, r, 0.35, 1), 1.5);
    }
    const hy = Math.round(h2(103));
    poly([[96, hy + 6], [96, hy - 5], [110, hy - 5], [110, hy + 6]], 0.05, 1.5);
    poly([[93, hy - 4], [103, hy - 13], [113, hy - 4]], px => (px > 103 ? 0.95 : 0.7), 1.5);
    poly([[101, hy + 6], [101, hy], [105, hy], [105, hy + 6]], 1, 0);
    put(98, hy - 1, K); put(98, hy, K); put(108, hy - 1, K); put(108, hy, K);
    shape(18, 110, 137, 137, (x, y) => y >= h3(x), (x, y) => (y - h3(x) < 2 ? 0.45 : 0.86), 2);
    poly([[77, h3(78)], [82, h3(80)], [76, 127], [96, 138], [62, 138], [68, 128]], (x, y) => (noise(x, y) > 0.9 ? 0.6 : 0.05), 1.5);
    for (let i = 0; i < 70; i++) {
      const x = 19 + Math.floor(noise(i, 3) * 117), y = 116 + Math.floor(noise(i, 9) * 22);
      if (y < h3(x) + 4 || (x > 58 && x < 98)) continue;
      path([[x - 2, y - 2], [x, y], [x + 2, y - 3]], W, 1);
    }
    for (const [x, y] of [[30, 134], [44, 129], [110, 131], [124, 127], [52, 136]]) {
      stamp(x - 2, y - 2, [".#o#.", "#ooo#", "oo#oo", "#ooo#", ".#o#."]);
    }
  });

  function cloud(cx, cy, s) {
    const parts = [[-13, 0, 8], [-3, -5, 11], [9, -2, 9], [18, 2, 6]];
    shape(cx - 24 * s, cy - 18 * s, cx + 26 * s, cy + 6 * s, (x, y) => y <= cy + 4 * s && (parts.some(([dx, dy, r]) => Math.hypot(x - cx - dx * s, y - cy - dy * s) <= r * s) || (y >= cy && x > cx - 19 * s && x < cx + 22 * s)),
      (x, y) => (y > cy + s ? 0.36 : y > cy - 2 * s ? 0.1 : 0), 1.3);
  }

  function render(f) {
    clip = CARD;
    const step = Math.PI * 2 / 16, off = (f % 48) / 48 * step;
    for (const [x, y, r, a] of sky) {
      let d = 0.86 - 0.86 * clamp((y - 18) / 74);
      if (r <= SR) {
        d = 0;
        if (y > SY - 8 && (y - SY + 60) % 7 < 2) d = 0.5;
      } else if (r < SR + 1.6) d = 1;
      else {
        const k = (((a + off) / step) % 1 + 1) % 1;
        if (r < SR + 8) d *= 0.25;
        else if (k < 0.42) d = Math.max(0, d - 0.42 * clamp(1.25 - (r - SR) / 80)) * 0.8;
        else d = Math.min(1, d + 0.05);
      }
      buf[y * S + x] = dith(d, x, y);
    }
    for (let k = -1; k < 3; k++) {
      cloud(20 + k * 96 + f, 40, 1);
      cloud(72 + k * 96 + f, 60, 0.66);
    }
    blit(LAND);
    const flap = Math.floor(f / 6) % 2;
    for (const [x, y, s] of [[40, 30, 4], [53, 24, 3], [112, 34, 3]]) {
      const bx = x + Math.round(4 * Math.sin(f * Math.PI / 48)), up = flap ? -s * 0.6 : s * 0.4;
      for (const d of [1, -1]) {
        path([[bx, y], [bx + d * s * 0.6, y + up - 1], [bx + d * (s + 2), y + up * 0.5]], W, 3);
      }
      for (const d of [1, -1]) path([[bx, y], [bx + d * s * 0.6, y + up - 1], [bx + d * (s + 2), y + up * 0.5]], K, 1);
    }
    twinkle(f % 48, 10, 124, 58, 4);
    twinkle(f % 48, 32, 27, 72, 3);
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
return bg_morning_sunrise_mono;
},
function(){
const bg_twilight_town_mono = (() => {
  // 夕暮れの街並み　12fps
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

  const SKY = bake(() => {
    clip = CARD;
    shape(18, 18, 137, 137, () => true, lin(0, 20, 0.9, 0, 104, 0.04), 0);
    ell(58, 82, 21, 21, (x, y) => (y > 78 && (y - 79) % 6 < (y - 72) / 8 ? 0.75 : 0), 1.6);
    for (let i = 0; i < 26; i++) {
      const x = 20 + Math.floor(noise(i, 41) * 116), y = 21 + Math.floor(noise(i, 42) * 22);
      put(x, y, W);
    }
  });

  const BACK = bake(() => {
    clip = CARD;
    const tone = (x, y) => ((x + y) % 4 === 0 || y % 4 === 0 ? 0.95 : 0.55);
    poly([[18, 100], [18, 90], [28, 82], [39, 90], [39, 100]], tone, 1);
    poly([[38, 110], [38, 88], [56, 88], [56, 110]], tone, 1);
    poly([[60, 112], [60, 92], [71, 79], [82, 92], [82, 112]], tone, 1);
    poly([[84, 110], [84, 86], [88, 82], [100, 82], [104, 86], [104, 110]], tone, 1);
    poly([[110, 112], [110, 90], [124, 80], [138, 90], [138, 112]], tone, 1);
    for (const [x, y] of [[43, 93], [49, 93], [88, 89], [96, 89], [116, 94]]) rrect(x, y, 3, 3, 0, 0, 0);
  });

  const FRONT = bake(() => {
    clip = CARD;
    const house = (wall, roof) => {
      poly(wall, 1, 0);
      poly(roof, 1, 1.2);
      path(roof.concat([roof[0]]), W, 1);
    };
    rrect(27, 89, 5, 14, 0, 1, 1);
    line(26, 89, 32, 89, W, 1);
    house([[19, 138], [19, 108], [47, 108], [47, 138]], [[17, 109], [33, 95], [49, 109]]);
    house([[49, 138], [49, 112], [79, 112], [79, 138]], [[47, 113], [55, 102], [73, 102], [81, 113]]);
    house([[82, 138], [82, 104], [106, 104], [106, 138]], [[79, 105], [94, 90], [109, 105]]);
    house([[108, 138], [108, 112], [138, 112], [138, 138]], [[105, 113], [112, 103], [138, 100], [138, 113]]);
    for (const [x0, x1, y] of [[56, 72, 106], [54, 74, 110], [26, 40, 104], [86, 102, 100], [116, 136, 108]]) {
      for (let x = x0; x <= x1; x += 4) line(x, y, x + 1, y, W, 1);
    }
    ell(94, 98, 3, 3, 0, 1);
    line(94, 95, 94, 101, K, 1); line(91, 98, 97, 98, K, 1);
    line(64, 102, 64, 94, K, 1);
    line(60, 95, 68, 95, K, 1);
    line(61, 98, 67, 98, K, 1);
    rrect(18, 134, 120, 4, 0, 1, 0);
    for (let x = 20; x < 137; x += 9) line(x, 135, x + 3, 135, W, 1);

    rrect(117, 36, 4, 100, 1, 1, 1);
    line(118, 40, 118, 130, W, 1);
    for (const [y, w] of [[42, 12], [50, 9]]) {
      line(119 - w, y, 119 + w, y, K, 2);
      for (const x of [119 - w, 119 - w + 5, 119 + w - 5, 119 + w]) line(x, y - 3, x, y - 1, K, 2);
    }
    rrect(114, 58, 9, 11, 2, 1, 1);
    line(115, 60, 115, 66, W, 1);
    for (const [a, c, b] of [[[107, 40], [70, 58], [18, 45]], [[107, 40], [68, 66], [18, 57]], [[131, 40], [135, 46], [139, 45]], [[110, 49], [70, 78], [18, 70]]]) {
      for (let t = 0; t <= 1; t += 0.006) {
        const p = bez(a, c, b, t);
        put(p[0], p[1], K);
      }
    }
  });

  const PANES = [
    [22, 113, 6, 8, 0, 70], [35, 113, 6, 8, 34, 60], [28, 125, 7, 7, 60, 52],
    [53, 117, 6, 8, 20, 64], [66, 117, 8, 8, 48, 76], [58, 128, 6, 5, 80, 44],
    [86, 108, 7, 9, 10, 80], [97, 108, 6, 9, 66, 50], [86, 122, 7, 8, 44, 62], [97, 122, 6, 8, 88, 58],
    [112, 117, 7, 8, 28, 72], [126, 117, 7, 8, 72, 66], [118, 128, 7, 5, 52, 40]
  ];

  function streak(x, y, w) {
    cap(x, y, x + w, y, 2.6, 2.6, (px, py) => (py > y ? 0.55 : 0.06), 1);
    cap(x + w * 0.25, y - 3, x + w * 0.65, y - 3, 2, 2, 0.06, 0);
  }

  function render(f) {
    blit(SKY);
    clip = CARD;
    for (let k = -1; k < 3; k++) {
      streak(8 + k * 96 + f, 56, 26);
      streak(58 + k * 96 + f, 40, 18);
      streak(46 + k * 96 + f, 72, 14);
    }
    const flap = Math.floor(f / 6) % 2;
    for (const [x, y] of [[72, 30], [87, 36], [95, 26]]) {
      const up = flap ? -3 : 1, by = y + Math.round(2 * Math.sin(f * Math.PI / 24 + x));
      const wing = [[x - 6, by + up], [x - 3, by - 2], [x, by + 1], [x + 3, by - 2], [x + 6, by + up]];
      path(wing, K, 3);
      path(wing, W, 1);
    }
    blit(BACK);
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 48;
      const x = 30 + t * 0.22 + 2 * Math.sin(t * Math.PI / 12), y = 85 - t * 0.55;
      ell(x, y, 1.6 + t * 0.07, 1.4 + t * 0.055, t > 30 ? 0.3 : 0, 1);
    }
    blit(FRONT);
    for (const [x, y, w, h, lag, on] of PANES) {
      const t = (f + lag) % 96;
      const lit = t < on && !(t === 3 || t === 4);
      rrect(x, y, w, h, 0, lit ? 0 : 0.8, 1, W);
      if (lit) {
        line(x + (w >> 1), y, x + (w >> 1), y + h - 1, K, 1);
        line(x, y + (h >> 1), x + w - 1, y + (h >> 1), K, 1);
        for (let i = 0; i < w; i += 2) put(x + i, y + h + 2, W);
      }
    }
    twinkle(f % 48, 14, 34, 30, 3);
    twinkle(f % 48, 36, 104, 24, 3);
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
return bg_twilight_town_mono;
},
function(){
const bg_mystic_forest_mono = (() => {
  // 光さす深い森　12fps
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
  const deep = [];
  for (let y = 18; y < 138; y++) {
    for (let x = 18; x < 138; x++) {
      if (!CARD[y * S + x]) continue;
      let d = 0.52 + 0.5 * clamp(Math.hypot((x - 80) / 68, (y - 74) / 72) - 0.15);
      for (const [tx, w, v] of [[50, 3, 0.8], [66, 2, 0.7], [91, 2.5, 0.72], [105, 4, 0.86], [77, 1, 0.66]]) {
        const lean = tx + (y - 100) * (tx - 78) * 0.0016;
        if (Math.abs(x - lean) < w + (y > 104 ? (y - 104) * 0.3 : 0) && y < 118) d = v + (x > lean ? 0.06 : -0.08);
      }
      if (noise(x >> 1, y >> 1) > 0.9) d += 0.18;
      deep.push([x, y, d]);
    }
  }

  const lit = deep.map(([x, y, d]) => ({ x, y, d, i: y * S + x, u: x + (y - 18) * 0.42, fall: clamp(1.3 - (y - 30) / 110) }));

  const NEAR = bake(() => {
    clip = CARD;
    const bark = (pts, seed, x0, x1) => {
      poly(pts, 1, 1.5);
      for (let i = 0; i < 46; i++) {
        const x = x0 + Math.floor(noise(i, seed) * (x1 - x0)), y = 34 + Math.floor(noise(i, seed + 5) * 86);
        if (inPoly(pts, x, y) && inPoly(pts, x, y + 9)) path([[x, y], [x + 1, y + 3], [x, y + 6 + (i % 4)]], W, 1);
      }
    };
    bark([[18, 24], [37, 24], [34, 60], [36, 92], [39, 112], [52, 126], [40, 124], [42, 134], [33, 126], [18, 132]], 3, 19, 36);
    bark([[120, 24], [138, 24], [138, 130], [126, 126], [112, 132], [118, 120], [105, 121], [119, 111], [121, 88], [118, 56]], 9, 121, 136);
    path([[36, 27], [34, 60], [36, 92], [39, 112], [49, 123]], W, 1);
    path([[121, 27], [119, 56], [122, 88], [120, 111], [110, 119]], W, 1);
    ell(27, 74, 4, 6, 0, 1); ell(27, 75, 2, 3.5, 1, 0);

    shape(18, 108, 137, 137, (x, y) => y >= 120 + 4 * Math.sin(x * 0.07 + 1) + 2 * Math.sin(x * 0.23), (x, y) => {
      const k = y - 120 - 4 * Math.sin(x * 0.07 + 1) - 2 * Math.sin(x * 0.23);
      return k < 2 ? 0.45 : noise(x, y) > 0.86 ? 0.55 : 0.94;
    }, 1.5);

    const leaf = (x, y, r, a) => {
      const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      poly([[x - dx, y - dy], [x - dy * 0.55, y + dx * 0.55], [x + dx, y + dy], [x + dy * 0.55, y - dx * 0.55]], 1, 1.3);
      line(x - dx * 0.6, y - dy * 0.6, x + dx * 0.6, y + dy * 0.6, W, 1);
    };
    shape(18, 18, 137, 45, (x, y) => y < 25 + 6 * Math.abs(Math.sin(x * 0.11)) + 8 * clamp(Math.abs(x - 80) / 60), 1, 0);
    for (let i = 0; i < 74; i++) {
      const x = 18 + noise(i, 61) * 120;
      const edge = 24 + 6 * Math.abs(Math.sin(x * 0.11)) + 9 * clamp(Math.abs(x - 80) / 60);
      leaf(x, edge - 8 + noise(i, 62) * 13, 4.5 + noise(i, 63) * 2.5, noise(i, 64) * 3.14);
    }
    for (const [x, y] of [[26, 52], [31, 44], [126, 50], [132, 62], [116, 38], [44, 36]]) {
      for (let k = 0; k < 5; k++) leaf(x + 7 * Math.cos(k * 1.26 + x), y + 6 * Math.sin(k * 1.26 + x), 4.5, k * 1.26 + x);
    }

    const fern = (x, y, dx, dy) => {
      for (let i = 0; i <= 9; i++) {
        const t = i / 9, p = bez([x, y], [x + dx * 0.4, y + dy * 1.4], [x + dx, y + dy * 0.7], t);
        const w = 5 * (1 - t) + 1;
        line(p[0], p[1], p[0] + w * 0.4, p[1] - w, W, 1);
        line(p[0], p[1], p[0] + w * 0.9, p[1] + w * 0.5, W, 1);
        put(p[0], p[1], W);
      }
    };
    fern(58, 134, -20, -18); fern(60, 135, 16, -15); fern(98, 134, -16, -13); fern(100, 135, 20, -19);

    const shroom = (x, y, r) => {
      poly([[x - r * 0.3, y], [x + r * 0.3, y], [x + r * 0.42, y + r * 1.1], [x - r * 0.42, y + r * 1.1]], px => (px > x ? 0.4 : 0), 1.5);
      shape(x - r, y - r, x + r, y + 2, (px, py) => py <= y + 1 && ((px - x) / r) ** 2 + ((py - y) / (r * 0.8)) ** 2 <= 1, ball(x, y, r, r, 0, 0.55), 1.6);
      ell(x - r * 0.35, y - r * 0.35, r * 0.18, r * 0.16, 1, 0);
      ell(x + r * 0.35, y - r * 0.2, r * 0.16, r * 0.14, 1, 0);
      put(x, y - r * 0.6, K);
    };
    shroom(42, 123, 8); shroom(52, 129, 5); shroom(108, 126, 7); shroom(118, 131, 4);
  });

  const SPORES = [[48, 4, 0, 2], [62, 30, 2, 1], [72, 16, 4, 2], [86, 40, 1, 1], [97, 9, 3, 2], [108, 26, 5, 1], [56, 44, 3, 1], [92, 24, 0.5, 1]];

  function render(f) {
    clip = CARD;
    const a = f * Math.PI / 24;
    const beams = [[60, 7], [88, 11], [117, 6]].map(([c, w], k) => [c + 3 * Math.sin(a + k * 2), w, 0.56 + 0.14 * Math.sin(a * 1 + k * 2.6)]);
    for (const p of lit) {
      let v = p.d;
      for (let k = 0; k < 3; k++) {
        const b = beams[k];
        const near = 1 - Math.abs(p.u - b[0]) / b[1];
        if (near > 0) v -= b[2] * Math.min(1, near * 1.8) * p.fall;
      }
      buf[p.i] = dith(v, p.x, p.y);
    }
    blit(NEAR);
    for (const [X0, Y0, ph, r] of SPORES) {
      for (let j = 0; j < 2; j++) {
        const y = 26 + ((Y0 - f + 96) % 48) + j * 48;
        const x = Math.round(X0 + 4 * Math.sin(y * Math.PI / 24 + ph));
        if (r > 1) {
          for (let k = 0; k < 12; k++) put(x + 4 * Math.cos(k * 0.524 + a), y + 4 * Math.sin(k * 0.524 + a), k % 2 ? W : K);
          ell(x, y, 1.6, 1.6, 0, 1.2);
        } else {
          stamp(x - 2, y - 2, [".###.", "#####", "##o##", "#####", ".###."]);
          put(x - 1, y, W); put(x + 1, y, W); put(x, y - 1, W); put(x, y + 1, W);
        }
      }
    }
    twinkle(f, 6, 74, 52, 4);
    twinkle(f, 22, 101, 80, 3);
    twinkle(f, 38, 57, 92, 3);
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
return bg_mystic_forest_mono;
},
function(){
const bg_snowy_mountains_mono = (() => {
  // 雪山の銀世界　12fps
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

  const LOOP = 48;

  function pine(x, y, h) {
    line(x, y - 4, x, y + 2, K, 3);
    for (let i = 2; i >= 0; i--) {
      const top = y - h + i * h * 0.24, low = y - h + h * 0.46 + i * h * 0.25, w = h * (0.19 + i * 0.075);
      const mid = low - top;
      poly([[x, top], [x + w, low], [x + w * 0.45, low - 2], [x, low + 1], [x - w * 0.45, low - 2], [x - w, low]], 1, 1.2, W);
      poly([[x, top + 2], [x + 1, top + mid * 0.4], [x - w * 0.2, top + mid * 0.55], [x - w * 0.34, top + mid * 0.45], [x - w * 0.68, top + mid * 0.8]], 0, 0);
      line(x + 2, top + mid * 0.5, x + w * 0.5, top + mid * 0.76, W, 1);
    }
  }

  function mountain(px, py, left, right, base, ridge) {
    const h = base - py;
    const body = [[px - left, base], [px - left * 0.6, py + h * 0.5], [px - left * 0.42, py + h * 0.43], [px, py], [px + right * 0.2, py + h * 0.22], [px + right * 0.33, py + h * 0.24], [px + right, base]];
    poly(body, 0, 2);
    const shade = [[px, py], ...ridge, [px + right, base], [px + right * 0.33, py + h * 0.24], [px + right * 0.2, py + h * 0.22]];
    poly(shade, (x, y) => ((x * 1 + y) % 5 < 2 ? 0.9 : 0.34), 0);
    path([[px, py], ...ridge], K, 1);
    for (let i = 0; i < 16; i++) {
      const t = 0.35 + noise(i, px) * 0.55, u = noise(i, px + 7);
      const x = px - left * t * 0.9 * u, y = py + h * t;
      if (inPoly(body, x, y)) {
        line(x, y, x - 4, y + 6, K, 1);
        line(x, y + 1, x - 2, y + 4, K, 1);
      }
    }
    for (let i = 0; i < 9; i++) {
      const t = 0.3 + noise(i, px + 20) * 0.55, x = px + right * t * (0.15 + 0.7 * noise(i, px + 30)), y = py + h * t;
      if (inPoly(shade, x, y)) line(x, y, x + 4, y + 7, W, 1);
    }
  }

  const BASE = bake(() => {
    clip = CARD;
    shape(18, 18, 137, 137, () => true, lin(0, 18, 0.92, 0, 92, 0.3), 0);
    mountain(56, 34, 52, 56, 108, [[52, 48], [60, 58], [53, 72], [61, 84], [55, 108]]);
    mountain(105, 48, 41, 46, 110, [[101, 62], [109, 72], [102, 84], [110, 96], [106, 110]]);
    for (let i = 0; i < 25; i++) {
      const x = 19 + i * 5 + noise(i, 8) * 3, h = 9 + noise(i, 9) * 10;
      poly([[x, 112 - h], [x + 4, 112], [x - 4, 112]], 0.9, 1);
      line(x, 112 - h + 2, x - 2, 112 - h + 6, W, 1);
    }
    shape(18, 100, 137, 137, (x, y) => y >= 110 + 2.5 * Math.sin(x * 0.08) + Math.sin(x * 0.21), (x, y) => {
      let d = 0.02 + 0.32 * clamp((y - 112 - 12 * Math.sin(x * 0.045 + 2)) / 9) * clamp((126 + 8 * Math.sin(x * 0.045) - y) / 6);
      if (noise(x, y) > 0.95) d += 0.5;
      return d;
    }, 1.5);
    for (let i = 0; i < 7; i++) {
      const x = 70 + i * 2 + (i % 2) * 7, y = 136 - i * 3.6;
      ell(x, y, 2.6 - i * 0.2, 1.3, 0.75, 0);
    }
    for (const [x, y, h] of [[50, 118, 27], [110, 116, 24], [38, 128, 44], [22, 131, 33], [132, 126, 31], [118, 132, 46]]) {
      ell(x + 5, y + 1, h * 0.3, 2.5, 0.5, 0);
      pine(x, y, h);
    }
  });

  const FLAKES = [];
  for (let i = 0; i < 30; i++) {
    FLAKES.push([20 + (i * 47) % 160, (i * 29) % 64, noise(i, 5) * 6.28, i % 4 === 0]);
  }

  function flake(x, y, big) {
    const spots = big ? [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] : [[0, 0], [1, 0]];
    const inv = spots.map(([a, b]) => {
      const i = (y + b) * S + x + a;
      return buf[i] === W ? K : W;
    });
    spots.forEach(([a, b], k) => put(x + a, y + b, inv[k]));
  }

  function render(f) {
    blit(BASE);
    clip = CARD;
    for (const [X0, Y0, ph, big] of FLAKES) {
      for (let j = 0; j < 2; j++) {
        const y = 18 + ((Y0 + Math.floor(f * 4 / 3)) % 64) + j * 64;
        const x = Math.round(X0 - (y - 18) * 0.34 + 2 * Math.sin(y * Math.PI / 16 + ph));
        if (x > 19 && x < 136 && y < 136) flake(x, y, big);
      }
    }
    twinkle(f, 2, 56, 36, 6);
    twinkle(f, 18, 105, 49, 5);
    twinkle(f, 30, 84, 122, 3);
    twinkle(f, 40, 33, 64, 3);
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
return bg_snowy_mountains_mono;
},
function(){
const bg_classroom_sunny_mono = (() => {
  // 晴れた教室の窓　12fps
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
  function lin(x0, y0, d0, x1, y1, d1) {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / len);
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

  const WALL = bake(() => {
    clip = CARD;
    shape(18, 18, 137, 108, () => true, (x, y) => (x % 9 === 0 ? 0.2 : 0.07), 0);
    shape(18, 106, 137, 137, () => true, (x, y) => ((x + Math.floor((y - 106) / 8) * 17) % 34 === 0 || (y - 106) % 8 === 0 ? 0.92 : 0.5), 0);
    line(18, 105, 137, 105, K, 2);
    rrect(18, 25, 33, 68, 2, (x, y) => ((x + y) % 3 === 0 ? 0.9 : 0.35), 1.5);
    rrect(18, 29, 29, 59, 0, (x, y) => (noise(x, y) > 0.92 ? 0.8 : 1), 1);
    const chalk = (x, y, n) => {
      for (let i = 0; i < n; i += 4) {
        const h = 1 + Math.floor(noise(x + i, y) * 4);
        path([[x + i, y], [x + i + 1, y - h], [x + i + 2, y]], W, 1);
      }
    };
    chalk(21, 38, 22); chalk(21, 46, 16); chalk(23, 54, 20);
    path([[24, 77], [32, 63], [41, 77], [24, 77]], W, 1);
    for (let a = 0; a < 6.3; a += 0.12) put(36 + 6 * Math.cos(a), 70 + 6 * Math.sin(a), W);
    line(21, 83, 34, 83, W, 1);
    rrect(18, 90, 34, 4, 0, 0.2, 1.4);
    rrect(24, 89, 6, 2, 0, 0, 1); rrect(35, 89, 8, 2, 0, 0.3, 1);
  });

  const PANE = maskOf((x, y) => x >= 58 && x <= 131 && y >= 27 && y <= 90);
  const OUTSIDE = bake(() => {
    clip = PANE;
    poly([[100, 91], [100, 66], [116, 58], [132, 66], [132, 91]], 0.12, 1.2);
    line(100, 66, 116, 58, K, 2); line(116, 58, 132, 66, K, 2);
    for (const x of [105, 114, 123]) for (const y of [71, 80]) rrect(x, y, 5, 5, 0, 0.8, 0);
    for (const [x, y, r] of [[62, 86, 11], [76, 80, 12], [88, 88, 10], [71, 92, 14], [128, 91, 8], [97, 93, 9]]) {
      ell(x, y, r, r, ball(x, y, r, r, 0.2, 1), 1.4);
      for (let i = 0; i < r; i++) {
        const lx = x - r * 0.7 + noise(i, x) * r * 1.2, ly = y - r * 0.7 + noise(x, i) * r;
        path([[lx, ly], [lx + 1, ly - 1], [lx + 2, ly]], noise(i, y) > 0.5 ? W : K, 1);
      }
    }
  });

  const FRAMEWORK = bake(() => {
    clip = CARD;
    const bar = (x, y, w, h) => rrect(x, y, w, h, 0, 0, 1.5);
    bar(55, 23, 80, 5); bar(55, 89, 80, 4); bar(55, 26, 4, 65); bar(131, 26, 4, 65);
    bar(93, 27, 4, 63); bar(59, 54, 72, 3);
    line(95, 28, 95, 89, W, 2); line(59, 55, 131, 55, W, 1);
    rrect(91, 62, 2, 9, 0, 1, 0);
    poly([[52, 93], [137, 93], [137, 98], [55, 98]], (x, y) => (y > 95 ? 0.3 : 0), 1.5);
  });

  const DESK = bake(() => {
    clip = CARD;
    poly([[36, 114], [134, 114], [138, 130], [24, 130]], (x, y) => ((y * 3 + Math.floor(Math.sin(x * 0.11 + y * 0.3) * 4)) % 11 === 0 ? 0.85 : 0.22 + 0.2 * clamp((x - 80) / 60)), 2);
    poly([[24, 130], [138, 130], [138, 138], [24, 138]], (x, y) => (y === 131 ? 0 : 0.82), 2);
    poly([[50, 116], [68, 118], [65, 129], [44, 127]], 0, 1.6);
    poly([[68, 118], [87, 116], [91, 127], [65, 129]], px => (px < 71 ? 0.35 : 0), 1.6);
    for (let k = 0; k < 4; k++) {
      line(51 - k, 119 + k * 2.4, 63 - k, 120 + k * 2.4, K, 1);
      line(71 + k * 0.6, 120 + k * 2.3, 84 + k * 0.6, 119 + k * 2.3, K, 1);
    }
    cap(92, 126, 110, 118, 2.2, 2.2, (x, y) => (y > 122 - (x - 101) * 0.44 ? 0.7 : 0.1), 1.3);
    poly([[108, 117], [114, 116], [111, 121]], 0, 1.2); put(113, 116, K);
    ell(123, 115, 9, 2.5, 0.8, 0);
    ell(124, 112, 8, 8, ball(124, 112, 8, 8, 0.3, 1), 2);
    path([[120, 110], [120, 108], [122, 107]], W, 2);
    line(124, 104, 126, 99, K, 2);
    poly([[126, 101], [132, 97], [132, 102]], 0, 1.4);
  });

  function curtain(f, dir, outer, inner, ph) {
    const a = f * Math.PI / 24;
    const edge = y => {
      const t = clamp((y - 22) / 80);
      const tie = 8 * Math.sin(Math.PI * clamp(t * 1.15));
      return inner - dir * tie * 0.6 + 4.5 * t * Math.sin(a + ph - t * 4);
    };
    const pts = [[outer, 21]];
    for (let y = 21; y <= 101; y += 4) pts.push([edge(y), y + (y > 97 ? 2 * Math.sin(a + ph) : 0)]);
    pts.push([outer, 101]);
    poly(pts, (x, y) => {
      const u = (x - outer) / (edge(y) - outer || 1);
      const s = Math.sin(u * 13 + Math.sin(y * 0.05) * 1.5);
      return s > 0.55 ? 0.55 : s > 0.15 ? 0.2 : 0;
    }, 1.8);
  }

  function render(f) {
    blit(WALL);
    clip = PANE;
    shape(58, 27, 131, 90, () => true, lin(0, 27, 0.55, 0, 84, 0.04), 0);
    for (let k = -1; k < 2; k++) {
      for (const [x, y, s] of [[60, 40, 1], [110, 48, 0.7]]) {
        const cx = x + k * 96 + f;
        shape(cx - 20, y - 14, cx + 22, y + 5, (px, py) => py <= y + 3 * s && (Math.hypot(px - cx + 9 * s, py - y) < 6 * s || Math.hypot(px - cx, py - y + 4 * s) < 9 * s || Math.hypot(px - cx - 11 * s, py - y) < 7 * s), (px, py) => (py > y ? 0.22 : 0), 1);
      }
    }
    blit(OUTSIDE);
    clip = null;
    blit(FRAMEWORK);
    clip = CARD;
    curtain(f, -1, 52, 67, 0);
    curtain(f, 1, 140, 123, 1.8);
    line(48, 20, 138, 20, K, 3);
    line(50, 19, 136, 19, W, 1);
    blit(DESK);
    for (const [x, y, lag] of [[72, 104, 0], [110, 101, 30], [56, 100, 62]]) {
      const t = (f + lag) % 96;
      const px = x - t * 0.14, py = y + Math.sin(t * Math.PI / 24) * 3;
      put(px, py, W); put(px - 1, py, K); put(px + 1, py, K); put(px, py - 1, K); put(px, py + 1, K);
    }
    twinkle(f % 48, 8, 86, 38, 5);
    twinkle(f % 48, 30, 62, 122, 3);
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
return bg_classroom_sunny_mono;
},
function(){
const bg_cafe_interior_mono = (() => {
  // 温かなカフェ店内　12fps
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

  const LOOP = 48;
  const LAMPS = [[42, 45], [78, 38], [114, 45]];
  const bricks = [];
  for (let y = 18; y < 108; y++) {
    const row = Math.floor((y - 18) / 7), off = row & 1 ? 8 : 0;
    for (let x = 18; x < 138; x++) {
      if (!CARD[y * S + x]) continue;
      const mortar = (y - 18) % 7 === 0 || (x + off) % 16 === 0;
      const d = mortar ? 0.42 : 0.86 + (noise(Math.floor((x + off) / 16), row) - 0.5) * 0.24 - ((y - 18) % 7 === 1 ? 0.2 : 0);
      bricks.push([x, y, d]);
    }
  }

  const ROOM = bake(() => {
    clip = CARD;
    rrect(100, 55, 34, 27, 1, (x, y) => ((x + y) % 3 === 0 ? 0.9 : 0.3), 1.6);
    rrect(103, 58, 28, 21, 0, 1, 0);
    for (const [x, y, n] of [[106, 63, 22], [106, 74, 8], [106, 77, 11]]) for (let i = 0; i < n; i += 3) line(x + i, y - (i % 2), x + i + 1, y, W, 1);
    poly([[119, 68], [128, 68], [126, 75], [121, 75]], 0, 0);
    path([[128, 70], [130, 71], [129, 73], [127, 73]], W, 1);
    path([[122, 66], [123, 64], [122, 62]], W, 1); path([[126, 66], [127, 64], [126, 62]], W, 1);

    rrect(18, 85, 120, 20, 0, (x, y) => ((x % 10 === 0 || (y - 85) % 9 === 0) ? 0.55 : 0.05), 1.5);
    rrect(19, 66, 36, 4, 0, (x, y) => (y > 67 ? 0.4 : 0), 1.5);
    for (const [x, h, d] of [[22, 12, 0.35], [34, 9, 0.6], [45, 11, 0.2]]) {
      rrect(x, 66 - h, 8, h, 2, px => (px > x + 4 ? 0.3 : 0), 1.4);
      rrect(x + 1, 66 - h * 0.55, 6, h * 0.45, 0, d, 0);
      rrect(x + 1, 64 - h, 6, 2, 0, 1, 1);
    }

    shape(18, 106, 137, 137, (x, y) => y >= 108, (x, y) => {
      const k = (x - 20) % 17;
      if (k === 0) return 1;
      if (k === 1) return 0.1;
      return (x + Math.floor(Math.sin(y * 0.22 + Math.floor((x - 20) / 17) * 2) * 2.4)) % 5 === 0 ? 0.85 : 0.45;
    }, 1.5);
    rrect(18, 103, 120, 7, 0, (x, y) => (y < 106 ? 0 : y > 108 ? 0.6 : 0.2), 1.8);
    line(18, 112, 137, 112, K, 2);
    rrect(18, 131, 120, 7, 0, 0.88, 1.5);

    rrect(22, 78, 34, 26, 3, (x, y) => (x < 27 ? 0.55 : x > 50 ? 1 : 0.86), 2);
    rrect(20, 75, 38, 6, 2, px => (px < 30 ? 0.1 : 0.45), 1.6);
    line(25, 80, 25, 100, W, 1);
    rrect(29, 83, 20, 6, 1, 0.1, 1);
    for (const x of [33, 39, 45]) { put(x, 85, K); put(x + 1, 85, K); put(x, 86, K); put(x + 1, 86, K); }
    rrect(34, 89, 10, 4, 1, 0.3, 1.2);
    line(44, 91, 51, 93, K, 2);
    rrect(35, 96, 9, 7, 2, px => (px > 40 ? 0.35 : 0), 1.6);
    line(39, 93, 39, 95, W, 1);

    ell(78, 103, 17, 3, px => (px > 84 ? 0.3 : 0), 1.6);
    path([[87, 91], [93, 92], [92, 98], [86, 99]], K, 4);
    path([[87, 91], [92, 93], [91, 97], [86, 98]], W, 2);
    poly([[68, 88], [89, 88], [87, 98], [83, 102], [74, 102], [70, 98]], px => (px < 83 ? 0 : 0.3), 2);
    ell(78.5, 88, 10.5, 3, 0, 1.6);
    ell(78.5, 88.4, 8, 1.6, 0.9, 0);
    line(70, 95, 86, 95, K, 1);
    for (let x = 71; x < 86; x += 3) put(x, 97, K);

    ell(116, 102, 19, 3.5, px => (px > 124 ? 0.35 : 0), 1.6);
    poly([[106, 94], [118, 89], [128, 95], [128, 101], [106, 101]], (x, y) => (y > 97 && y < 99 ? 0.85 : 0.12), 1.4);
    poly([[106, 94], [118, 89], [128, 95], [116, 96]], 0, 1);
    ell(117, 90, 2.6, 2.6, 0.85, 1); put(116, 89, W);
    const dome = [];
    for (let a = Math.PI; a <= Math.PI * 2 + 0.01; a += 0.08) dome.push([116 + 16 * Math.cos(a), 101 + 18 * Math.sin(a)]);
    path(dome, K, 2);
    path([[103, 95], [105, 90], [110, 86]], K, 1);
    ell(116, 81, 2.6, 2, 0.2, 1.5);
  });

  function steam(x, y, f, ph) {
    const strand = [];
    for (let k = 0; k < 24; k++) strand.push([x + Math.sin(k * 0.36 - f * Math.PI / 12 + ph) * (1.5 + k * 0.1), y - k]);
    for (let pass = 0; pass < 2; pass++) {
      for (let k = 0; k < 23; k++) {
        if (((k - Math.floor(f / 2) + 48 + ph * 2) % 12) > 7) continue;
        line(strand[k][0], strand[k][1], strand[k + 1][0], strand[k + 1][1], pass ? W : K, pass ? (k < 14 ? 2 : 1) : (k < 14 ? 4 : 3));
      }
    }
  }

  function render(f) {
    clip = CARD;
    const a = f * Math.PI / 24;
    const lamps = LAMPS.map(([x, y], k) => [x + Math.round(1.6 * Math.sin(a + k * 1.4)), y, 30 + 2.5 * Math.sin(a * 2 + k * 2)]);
    for (const [x, y, d] of bricks) {
      let v = d;
      for (const [lx, ly, r] of lamps) {
        const q = Math.hypot((x - lx) * 1.15, (y - ly - 10) * 0.85) / r;
        if (q < 1) v -= 0.8 * Math.min(1, (1 - q) * 1.5);
      }
      buf[y * S + x] = dith(v, x, y);
    }
    blit(ROOM);
    lamps.forEach(([x, y], k) => {
      line(LAMPS[k][0], 18, x, y - 10, K, 3);
      line(LAMPS[k][0], 18, x, y - 10, W, 1);
      rrect(x - 3, y - 13, 6, 5, 1, 0.8, 1.2, W);
      ell(x, y + 3, 5, 4, 0, 1.4);
      shape(x - 13, y - 11, x + 13, y + 2, (px, py) => py <= y + 1 && ((px - x) / 12) ** 2 + ((py - y - 1) / 11) ** 2 <= 1,
        (px, py) => (px - x < -3 && px - x > -8 && py < y - 2 ? 0.35 : 1), 1.3, W);
      line(x - 12, y + 2, x + 12, y + 2, W, 1);
      line(x - 12, y + 3, x + 12, y + 3, K, 1);
      for (const [dx, dy] of [[-10, 8], [0, 12], [10, 8]]) {
        const s = 1 + ((f + k * 5) % 12) / 6;
        line(x + dx * (0.7 + s * 0.15), y + dy * (0.7 + s * 0.15), x + dx, y + dy, W, 1);
      }
    });
    steam(75, 83, f, 0);
    steam(83, 82, f, 3);
    twinkle(f, 10, 108, 84, 4);
    twinkle(f, 33, 28, 96, 3);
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
return bg_cafe_interior_mono;
}
]);
