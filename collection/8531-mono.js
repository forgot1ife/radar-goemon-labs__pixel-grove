window.pixelBatch("8531-mono",[
function(){
const food_japanese_hiyayakko_tofu_mono = (() => {
  // 冷奴　1bit 12fps 48コマ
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

  const dish = layer(() => {
    const top = [[78, 79], [144, 112], [78, 137], [12, 112]];
    poly([[12, 112], [78, 137], [78, 147], [12, 121]], dn(0.82), 2);
    poly([[78, 137], [144, 112], [144, 121], [78, 147]], dn(0.94), 2);
    poly(top, dn(0.75), 2);
    poly([[78, 85], [132, 112], [78, 132], [24, 112]], grad(30, 100, 0.55, 126, 126, 0.92), 0);
    line([[14, 112], [78, 136], [142, 112]], W, 2);
    line([[24, 112], [78, 85], [132, 112]], W);
    for (const [x, y] of [[25, 108], [37, 120], [120, 118], [131, 109], [53, 128], [104, 126]]) { dot(x, y, W); dot(x + 1, y, W); }
    // 豆腐
    poly([[38, 74], [78, 92], [78, 125], [38, 106]], grad(38, 74, 0.02, 78, 126, 0.25), 2);
    poly([[78, 92], [118, 74], [118, 106], [78, 125]], grad(80, 80, 0.28, 118, 120, 0.5), 2);
    poly([[38, 74], [78, 56], [118, 74], [78, 92]], W, 2);
    line([[40, 76], [78, 93], [116, 76]], K);
    for (const [x, y] of [[46, 90], [55, 104], [68, 99], [62, 114], [90, 106], [104, 92]]) line([[x, y], [x + 3, y + 1]], K);
    // 醤油
    tube([[99, 76], [106, 83], [105, 100]], 5, 2.6, K, 0);
    ell(105, 102, 3.4, 4.2, K, 0);
    line([[97, 76], [103, 81], [103, 92]], W);
    // 生姜
    poly([[40, 75], [46, 62], [53, 57], [62, 64], [66, 75], [54, 80]], dn(0.18), 2);
    for (let i = 0; i < 26; i++) dot(45 + (i * 7) % 18, 63 + (i * 5) % 14, K);
    // 青ねぎ
    for (const [x, y] of [[62, 80], [74, 84], [86, 80], [96, 72], [70, 75], [83, 71], [93, 62], [79, 62]]) {
      ell(x, y, 6, 4.6, dn(0.55), 1.8, 0.3);
      ell(x, y - 0.5, 2.6, 1.8, W, 0, 0.3);
      dot(x, y, K);
    }
  });
  function scene(t) {
    put(dish);
    // 削り節
    const flakes = [[60, 66, -22, 40, 0], [88, 62, 20, 37, 2], [74, 66, -2, 48, 4]];
    for (const [x, y, lean, h, p] of flakes) {
      const s = wave(t, 2, p) * 4;
      const tx = x + lean + s, ty = y - h;
      poly([[x - 7, y], [x - 9 + lean * 0.4 + s * 0.4, y - h * 0.55], [tx - 11, ty + 9], [tx - 3, ty + 11], [tx + 1, ty], [tx + 6, ty + 8], [tx + 13, ty + 5], [x + 10 + lean * 0.4 + s * 0.4, y - h * 0.4], [x + 7, y + 2]], grad(x, y, 0.45, tx, ty, 0.02), 1.6);
      line(bez([x, y - 1], [x - 4 + lean * 0.3, y - h * 0.4], [tx + 3, ty + h * 0.45], [tx + 1, ty + 4], 14), K);
      line([[x + 3, y - 6], [tx + 9, ty + 10]], K);
    }
    // 涼風
    const k = t % 48;
    for (const [bx, by, lag] of [[13, 44, 0], [106, 32, 22]]) {
      const u = (k - lag + 48) % 48;
      if (u > 25) continue;
      const x = bx + u * 0.6;
      const p = [[x, by], [x + 9, by - 2], [x + 18, by], [x + 24, by - 1], [x + 25, by - 5], [x + 21, by - 6]];
      line(p, W, 4); line(p, K, 2);
    }
    twinkle(t, 10, 45, 96, 6);
    twinkle(t, 30, 134, 104, 5);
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
return food_japanese_hiyayakko_tofu_mono;
},
function(){
const med_spinal_board_mono = (() => {
  // 全身固定板　1bit 12fps 48コマ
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
  // 傾けた座標系
  function frameAt(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
  }
  // 斜めの光の帯（描かれた面の上だけ）
  function glint(pos, w, region) {
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -2 || d > w + 2 || !G[y * S + x] || !region(x, y)) continue;
      if (d >= 0 && d <= w) G[y * S + x] = W;
      else if ((x + y) & 1) G[y * S + x] = W;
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

  const base = frameAt(78, 78, -0.98), F = (u, v) => base(u * 0.93, v * 0.93);
  const quad = (u0, v0, u1, v1) => [F(u0, v0), F(u1, v0), F(u1, v1), F(u0, v1)];
  const capsule = (h, w) => {
    const p = [];
    for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + Math.PI * i / 12; p.push(F(h - w * 0.75 + Math.cos(a) * w * 0.75, Math.sin(a) * w)); }
    for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 + Math.PI * i / 12; p.push(F(-h + w * 0.75 + Math.cos(a) * w * 0.75, Math.sin(a) * w)); }
    return p;
  };
  const board = layer(() => {
    // 板の厚み
    poly(capsule(77, 28).map(q => [q[0] + 5, q[1] + 4]), dn(0.82), 2.4);
    poly(capsule(77, 28), grad(...F(0, -28), 0.03, ...F(0, 28), 0.34), 2.4);
    line(capsule(73, 24).concat([capsule(73, 24)[0]]), W, 2);
    // 持ち手穴
    for (const u of [-55, -25, 6]) for (const v of [-19, 19]) {
      tube([F(u - 5, v), F(u + 5, v)], 2.8, 2.8, K, 1);
      line([F(u - 5, v + 3), F(u + 6, v + 3)], W);
    }
    // 頭部固定枕
    for (const s of [-1, 1]) {
      poly(quad(41, s * 6, 68, s * 19), grad(...F(41, s * 6), 0.5, ...F(68, s * 19), 0.82), 2);
      line([F(44, s * 9), F(65, s * 9)], W, 2);
      const h = F(54, s * 14);
      ell(h[0], h[1], 4, 4, K, 0); ell(h[0], h[1], 1.6, 1.6, W, 0);
    }
    line([F(39, -13), F(39, 13)], K, 2);
  });
  const belts = layer(() => {
    for (const u of [-40, -10, 22]) {
      poly(quad(u - 3.5, -31, u + 3.5, 31), dn(0.93), 2);
      line([F(u - 1.5, -28), F(u - 1.5, 28)], W);
      for (let v = -24; v <= 24; v += 4) dot(...F(u + 2, v), W);
    }
  });
  function scene(t) {
    put(board);
    const pos = 2 + t * 5.2;
    glint(pos, 7, (x, y) => true);
    put(belts);
    // バックル（順にカチッと締まる）
    [-40, -10, 22].forEach((u, i) => {
      const k = (t - 6 - i * 10 + 48) % 48, press = k < 3 ? 3 - k : 0;
      poly(quad(u - 8, -9 + press, u - 0.5, 9 - press), grad(...F(u - 8, -8), 0, ...F(u, 8), 0.45), 2);
      poly(quad(u + 0.5 - press * 0.4, -8, u + 8 - press * 0.4, 8), dn(0.3), 2);
      line([F(u - 5, -4), F(u - 5, 4)], K, 2);
      line([F(u + 4, -5), F(u + 4, 5)], K);
      if (k >= 2 && k < 11) star(...F(u + 2, -11), 6 * Math.sin((k - 1) / 10 * Math.PI));
    });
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
return med_spinal_board_mono;
},
function(){
const body_crab_eyestalk_mono = (() => {
  // カニの眼柄　1bit 12fps 48コマ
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

  const shellFill = (x, y) => {
    const u = (x - 78) / 66, v = (y - 122) / 24;
    if (((x * 7 + y * 13) % 61 === 0)) return W;
    return th(x, y) < 0.22 + 0.55 * lim(v * 0.75 + u * 0.35 + 0.35) ? K : W;
  };
  const shell = layer(() => {
    // 脚とはさみ
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      tube([[78 + s * (44 - i * 14), 130], [78 + s * (60 - i * 14), 137 + i * 2], [78 + s * (60 - i * 12), 145]], 4.5, 1.6, dn(0.6), 1.8);
    }
    ell(78, 121, 64, 22, shellFill, 2.4);
    for (let i = -5; i <= 5; i++) {
      const x = 78 + i * 11.6, y = 121 - 22 * Math.sqrt(1 - (i * 11.6 / 65) ** 2);
      if (Math.abs(i) !== 2 && i !== -3 && i !== 3) poly([[x - 5, y + 3], [x + (i < 0 ? -3 : 3), y - 7], [x + 5, y + 3]], dn(0.35), 1.8);
    }
    line(arc(78, 119, 52, 15, 3.5, 4.3), W, 2);
    line(arc(78, 116, 56, 22, 0.35, 2.8), K);
    for (const [x, y, r] of [[36, 119, 3], [54, 132, 2.5], [112, 130, 3.5], [124, 117, 2], [93, 137, 2], [30, 128, 2]]) {
      ell(x, y, r, r * 0.8, W, 1.2);
    }
    // 口とほっぺ
    line(arc(78, 119, 9, 7, 0.35, 2.8, 10), K, 2);
    for (const x of [58, 98]) for (let i = 0; i < 4; i++) line([[x - 6 + i * 4, 122], [x - 8 + i * 4, 127]], K);
    for (const x of [48, 108]) ell(x, 105, 11, 6, dn(0.7), 2);
  });
  function scene(t) {
    put(shell);
    const look = Math.round(wave(t) * 3.4);
    for (const [bx, p, side] of [[48, 0, -1], [108, Math.PI, 1]]) {
      const s = wave(t, 2, p), top = 45 - s * 9, x = bx + side * 2 + wave(t, 1, p) * 3;
      tube([[bx, 104], [bx + side * 3, 80], [x, top + 14]], 8, 6, rod(bx, 104, x, top, 8, 0.08, 0.78), 2.2);
      for (let i = 1; i < 4; i++) {
        const k = i / 4, cx = bx + (x - bx) * k + side * 2, cy = 104 + (top + 14 - 104) * k;
        line([[cx - 7, cy], [cx, cy + 3], [cx + 7, cy]], K);
      }
      ell(x, top, 19, 19, W, 2.4);
      ell(x, top, 16.5, 16.5, ball(x - 3, top - 3, 24, 24, 0.72, 1.3), 0);
      ell(x - 6 + look, top - 6, 5.5, 5.5, W, 0);
      ell(x + 5 + look, top + 6, 2.2, 2.2, W, 0);
      line(arc(x, top, 12.5, 12.5, 0.5, 1.5, 8), W);
    }
    twinkle(t, 6, 78, 66, 6);
    twinkle(t, 22, 78, 88, 4);
    twinkle(t, 34, 138, 74, 5);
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
return body_crab_eyestalk_mono;
},
function(){
const play_arcade_ticket_ribbon_mono = (() => {
  // 赤い抽選券束　1bit 12fps 48コマ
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

  const starMark = (x, y, c) => {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.6 : 6.2;
      p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    poly(p, c, 1);
  };
  const machine = layer(() => {
    poly([[18, 26], [34, 12], [138, 12], [122, 26]], grad(20, 12, 0.1, 138, 26, 0.45), 2);
    poly([[122, 26], [138, 12], [138, 40], [122, 56]], dn(0.82), 2);
    box(18, 26, 104, 30, grad(20, 26, 0.45, 120, 56, 0.75), 2.4);
    line([[20, 29], [120, 29]], W, 2);
    round(34, 44, 72, 8, 3, K, 1.4);
    line([[36, 53], [104, 53]], W);
  });
  // 折り返しながら下りる券の帯
  const path = [[[70, 50], [112, 72]], [[112, 72], [46, 100]], [[46, 100], [98, 126]]];
  function segment(n, t) {
    const [a, b] = path[n], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len, hw = 14, shift = (t / 48) * 24;
    let nx = -uy, ny = ux;
    if (ny < 0) { nx = -nx; ny = -ny; }
    const q = (s, v) => [a[0] + ux * s, a[1] + uy * s + v];
    poly([q(-4, -hw), q(len + 4, -hw), q(len + 4, hw), q(-4, hw)], dn(n === 1 ? 0.66 : 0.4), 2.4);
    line([q(-2, -hw + 3), q(len + 2, -hw + 3)], W);
    line([q(-2, hw - 3), q(len + 2, hw - 3)], W);
    for (let s = shift - 24; s < len + 4; s += 24) {
      if (s > -1) for (let v = -hw + 1; v < hw; v += 4) { const p = q(s, v); dot(p[0], p[1], W); dot(p[0], p[1] + 1, W); dot(p[0] + 1, p[1], K); }
      const m = s + 12;
      if (m > 6 && m < len - 4) { const p = q(m, 0); starMark(p[0], p[1], W); }
    }
  }
  function scene(t) {
    segment(2, t);
    segment(1, t);
    segment(0, t);
    // 折り目の厚み
    for (const [x, y, s] of [[115, 72, 1], [43, 100, -1]]) {
      tube([[x - s * 2, y - 13], [x + s * 3, y - 5], [x + s * 3, y + 5], [x - s * 2, y + 13]], 3.4, 3.4, dn(0.78), 1.6);
    }
    put(machine);
    for (let i = 0; i < 6; i++) {
      const x = 30 + i * 16, on = ((t >> 2) + i) % 3 === 0;
      ell(x, 36, 4.6, 4.6, on ? W : dn(0.85), 2);
      if (on) { line([[x - 7, 36], [x - 6, 36]], W); line([[x + 6, 36], [x + 7, 36]], W); }
    }
    twinkle(t, 5, 132, 62, 7);
    twinkle(t, 20, 27, 84, 6);
    twinkle(t, 33, 126, 116, 6);
    twinkle(t, 42, 28, 130, 5);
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
return play_arcade_ticket_ribbon_mono;
},
function(){
const appl_bread_proofer_box_mono = (() => {
  // パン発酵器　1bit 12fps 48コマ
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

  const cabinet = layer(() => {
    poly([[17, 30], [33, 14], [142, 14], [126, 30]], grad(30, 14, 0, 140, 30, 0.22), 2.4);
    poly([[126, 30], [142, 14], [142, 123], [126, 139]], grad(126, 30, 0.45, 142, 130, 0.75), 2.4);
    round(17, 30, 109, 109, 6, grad(17, 30, -0.02, 130, 139, 0.2), 2.4);
    for (const x of [28, 106]) box(x, 141, 14, 4, dn(0.85), 1.6);
    for (let i = 0; i < 6; i++) line([[132, 62 + i * 8 - 8], [137, 57 + i * 8 - 8]], K, 2);
    round(24, 36, 95, 76, 7, dn(0.3), 2);
    round(29, 41, 85, 66, 4, grad(70, 41, 0.6, 70, 107, 0.9), 2);
    // 庫内の棚
    for (const y of [50, 62]) line([[31, y], [112, y]], dn(0.3)(0, 0), 1);
    line([[30, 98], [40, 88], [103, 88], [113, 98]], W);
    box(30, 98, 83, 6, grad(30, 98, 0, 113, 104, 0.5), 1.6);
    line([[18, 116], [125, 116]], K);
    round(25, 120, 42, 13, 3, K, 1.6);
  });
  function scene(t) {
    put(cabinet);
    const g = (1 - Math.cos(t / 48 * TAU)) / 2;
    for (const [x, r, p] of [[52, 15, 0], [92, 17, 1]]) {
      const rx = r + g * 5, ry = r * 0.66 + g * 6;
      ell(x, 98 - ry, rx, ry, ball(x, 98 - ry, rx + 2, ry + 3, -0.3, 0.55), 2);
      line(arc(x, 98 - ry, rx * 0.55, ry * 0.5, 3.7 + p * 0.3, 5.2 + p * 0.3, 8), K);
      for (let i = 0; i < 5; i++) dot(x - 6 + i * 3 + p, 98 - ry * 0.55 + (i & 1) * 3, K);
    }
    // 窓の映り込み
    line([[34, 62], [48, 46]], W, 3);
    line([[34, 74], [39, 68]], W, 2);
    // 表示と操作部
    const digit = (x, y) => { box(x, y, 5, 7, W, 0); box(x + 2, y + 2, 2, 1, K, 0); box(x + 2, y + 4, 2, 1, K, 0); };
    digit(30, 123); digit(38, 123);
    if ((t >> 3) % 2) { box(47, 124, 2, 2, W, 0); box(47, 128, 2, 2, W, 0); }
    digit(52, 123); digit(59, 123);
    const lit = (1 - Math.cos(t / 48 * TAU * 2)) / 2;
    ell(84, 126, 6, 6, lit > 0.5 ? W : dn(0.8 - lit), 2);
    if (lit > 0.6) for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8;
      line([[84 + Math.cos(a) * 9, 126 + Math.sin(a) * 9], [84 + Math.cos(a) * 11, 126 + Math.sin(a) * 11]], K);
    }
    ell(108, 126, 8, 8, ball(108, 126, 9, 9, 0, 0.55), 2);
    const a = -2 + g * 1.6;
    line([[108, 126], [108 + Math.cos(a) * 7, 126 + Math.sin(a) * 7]], K, 2);
    for (let i = 0; i < 3; i++) if ((t + i * 16) % 48 < 30) {
      const k = (t + i * 16) % 48;
      line([[45 + i * 24 + Math.sin(k / 3) * 2, 57 - k * 0.3], [45 + i * 24 + Math.sin(k / 3 + 1) * 2, 52 - k * 0.3]], W);
    }
    twinkle(t, 18, 119, 36, 6);
    twinkle(t, 36, 34, 22, 5);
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
return appl_bread_proofer_box_mono;
},
function(){
const stat_brass_seal_chop_box_mono = (() => {
  // 漆塗りの印箱　1bit 12fps 48コマ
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

  const lacquer = (x, y) => (th(x, y) < 0.94 ? K : W);
  const lid = layer(() => {
    poly([[29, 19], [127, 19], [133, 80], [23, 80]], lacquer, 2.4);
    poly([[36, 26], [120, 26], [124, 73], [32, 73]], grad(40, 26, 0.45, 116, 73, 0.75), 1);
    line([[36, 26], [120, 26], [124, 73], [32, 73], [36, 26]], W);
    line([[31, 22], [125, 22]], W, 2);
    line([[29, 26], [26, 70]], W);
    // 蒔絵の花
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * TAU / 5;
      ell(78 + Math.cos(a) * 9, 49 + Math.sin(a) * 9, 7, 6, W, 1.6, a);
      line([[78 + Math.cos(a) * 5, 49 + Math.sin(a) * 5], [78 + Math.cos(a) * 11, 49 + Math.sin(a) * 11]], K);
    }
    ell(78, 49, 4.5, 4.5, dn(0.6), 1.4);
    for (const [x, y] of [[44, 34], [52, 61], [108, 36], [101, 64], [113, 55], [40, 50], [62, 33], [95, 30]]) {
      dot(x, y, W); dot(x + 1, y, W); dot(x, y + 1, W);
    }
  });
  const tray = layer(() => {
    for (const x of [42, 108]) box(x, 76, 10, 9, grad(x, 76, 0, x + 10, 85, 0.6), 1.6);
    poly([[23, 84], [133, 84], [146, 121], [10, 121]], lacquer, 2.4);
    poly([[31, 90], [125, 90], [134, 115], [22, 115]], grad(30, 90, 0.75, 126, 115, 0.42), 1);
    line([[31, 90], [125, 90], [134, 115], [22, 115], [31, 90]], W);
    line([[25, 87], [131, 87]], W);
    box(10, 121, 136, 20, lacquer, 2.4);
    line([[13, 124], [143, 124]], W, 2);
    line([[16, 134], [60, 134]], W); line([[106, 134], [134, 134]], W);
    box(68, 117, 20, 17, grad(68, 117, 0, 88, 134, 0.55), 2);
    ell(78, 126, 3, 3, K, 0); box(77, 127, 3, 4, K, 0);
    for (const x of [15, 138]) { box(x, 128, 4, 8, W, 1); }
    // 印鑑
    tube([[36, 107], [72, 95]], 8, 8, rod(36, 107, 72, 95, 8, -0.1, 0.68), 2);
    ell(36, 107, 5, 8, grad(32, 100, 0.05, 40, 114, 0.4), 1.6, -0.32);
    line([[62, 92], [66, 104]], K, 2); line([[58, 93], [62, 106]], K);
    tube([[72, 95], [79, 93]], 6, 5, dn(0.85), 1.8);
  });
  function scene(t) {
    const k = t % 48, shake = k < 16 ? Math.round(Math.sin(k / 16 * TAU * 2) * 2 * (1 - k / 16)) : 0;
    put(lid, shake, 0);
    put(tray);
    // 朱肉
    ell(108, 105, 23, 12, grad(88, 96, 0.05, 130, 116, 0.6), 2);
    ell(108, 102, 19, 9, W, 1.6);
    ell(108, 101, 17, 8, ball(108, 101, 18, 10, 0.55, 1.0), 1);
    const gx = 96 + (t % 24);
    line([[gx, 99], [gx + 6, 97]], W, 2);
    line(arc(108, 101, 12, 5, 0.3, 1.4, 8), W);
    twinkle(t, 10, 112, 96, 6);
    twinkle(t, 26, 88, 41, 6);
    twinkle(t, 38, 74, 118, 5);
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
return stat_brass_seal_chop_box_mono;
},
function(){
const furn_stained_glass_banker_lamp_mono = (() => {
  // バンカーズ灯　1bit 12fps 48コマ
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

  const brass = (cx, r) => (x, y) => {
    const u = (x - cx) / r;
    const d = Math.abs(u + 0.45) < 0.14 ? 0 : 0.12 + 0.62 * lim(Math.abs(u + 0.4) * 0.8);
    return th(x, y) < d ? K : W;
  };
  const stand = layer(() => {
    ell(72, 134, 45, 10, brass(72, 46), 2.4);
    ell(72, 130, 44, 9, grad(30, 122, 0, 116, 138, 0.45), 2);
    ell(72, 124, 29, 7, brass(72, 30), 2);
    ell(72, 121, 27, 5, grad(46, 116, 0, 98, 126, 0.4), 1.6);
    tube([[72, 120], [72, 72]], 5.5, 4.5, brass(72, 6), 2);
    for (const y of [112, 100, 76]) ell(72, y, 10, 4, brass(72, 11), 1.8);
    ell(72, 93, 7, 6, brass(72, 8), 1.8);
    // 笠を支える腕
    for (const s of [-1, 1]) tube([[72, 84], [72 + s * 40, 80], [72 + s * 61, 56]], 3, 3, dn(0.3), 1.8);
  });
  const shade = layer(() => {
    const hood = bez([12, 60], [14, 24], [26, 19], [44, 19], 14).concat(bez([100, 19], [118, 19], [130, 24], [132, 60], 14));
    const glass = (x, y) => {
      const v = (y - 19) / 41, d = v < 0.14 ? 0.55 : v < 0.3 ? 0.18 : 0.45 + (v - 0.3) * 0.75;
      return th(x, y) < d + lim((x - 92) / 60) * 0.3 ? K : W;
    };
    poly(hood, glass, 2.6);
    for (let x = 30; x <= 114; x += 14) { line([[x, 21], [x + (x - 72) * 0.12, 56]], K); line([[x + 1, 28], [x + 1 + (x - 72) * 0.1, 52]], W); }
    line(bez([18, 48], [20, 28], [30, 25], [56, 25], 16), W, 3);
    for (const s of [-1, 1]) {
      ell(72 + s * 56, 46, 9, 15, grad(72 + s * 56 - 8, 32, 0.45, 72 + s * 56 + 8, 60, 0.9), 2);
      line(arc(72 + s * 56, 46, 6, 11, 3.5, 4.8, 8), W);
    }
    round(8, 57, 128, 9, 4, (x, y) => (y < 61 ? W : th(x, y) < 0.15 + lim((x - 10) / 130) * 0.55 ? K : W), 2);
    for (const x of [11, 133]) ell(x, 56, 6, 7, brass(x, 7), 2);
    box(62, 16, 20, 4, brass(72, 10), 1.8);
    ell(72, 13.5, 5, 3, brass(72, 6), 1.8);
  });
  function scene(t) {
    put(stand);
    // 灯り
    const pulse = (1 - Math.cos(t / 48 * TAU)) / 2;
    ell(72, 68, 44, 3, W, 1.6);
    for (const i of [-3, -2, 2, 3]) {
      const x = 72 + i * 13, y = Math.abs(i) === 2 ? 98 : 88, len = 4 + pulse * 7;
      line([[x + i * 1.5, y], [x + i * 1.5 + i * len * 0.3, y + len]], W, 4);
      line([[x + i * 1.5, y], [x + i * 1.5 + i * len * 0.3, y + len]], K, 2);
    }
    put(shade);
    // 引き鎖
    const sw = wave(t, 2) * 5 * (0.4 + 0.6 * (1 - t / 48));
    for (let i = 0; i <= 7; i++) {
      const k = i / 7;
      ell(106 + sw * k * k, 68 + i * 5, 2, 2.2, W, 1.5);
    }
    ell(106 + sw, 108, 4.5, 6, brass(106 + sw, 5), 2);
    twinkle(t, 8, 36, 40, 7);
    twinkle(t, 28, 126, 58, 5);
    twinkle(t, 40, 56, 130, 6);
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
return furn_stained_glass_banker_lamp_mono;
},
function(){
const dev_polaroid_printer_dock_mono = (() => {
  // 携帯プリンター　1bit 12fps 48コマ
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

  const body = layer(() => {
    poly([[14, 92], [30, 76], [126, 76], [142, 92]], grad(30, 76, 0, 140, 92, 0.2), 2.4);
    poly([[32, 82], [124, 82], [128, 88], [28, 88]], dn(0.8), 1.6);
    round(14, 92, 128, 46, 9, (x, y) => (y < 108 ? (th(x, y) < 0.02 + lim((x - 80) / 90) * 0.3 ? K : W) : th(x, y) < 0.25 + lim((x - 20) / 130) * 0.5 ? K : W), 2.4);
    line([[16, 108], [140, 108]], K, 2);
    line([[18, 111], [138, 111]], W);
    ell(78, 123, 12, 10, W, 2);
    ell(78, 123, 8, 7, ball(78, 123, 9, 8, 0.6, 1.1), 1.4);
    ell(75, 120, 2.4, 2, W, 0);
    for (let i = 0; i < 4; i++) { round(104 + i * 7, 116, 3, 14, 1, K, 1); line([[108 + i * 7, 118], [108 + i * 7, 128]], W); }
    for (const x of [30, 112]) box(x, 140, 16, 4, dn(0.85), 1.6);
    line([[22, 96], [44, 96]], K);
  });
  function card(y) {
    round(44, y, 68, 82, 3, W, 2.4);
    const px = 50, py = y + 6;
    box(px, py, 56, 56, grad(78, py, 0.45, 78, py + 40, 0.08), 1.4);
    ell(px + 43, py + 12, 7, 7, W, 1.4);
    poly([[px, py + 46], [px + 19, py + 17], [px + 29, py + 31], [px + 38, py + 23], [px + 56, py + 45], [px + 56, py + 56], [px, py + 56]], dn(0.72), 1);
    poly([[px + 12, py + 28], [px + 19, py + 17], [px + 26, py + 27], [px + 21, py + 25], [px + 18, py + 29], [px + 16, py + 26]], W, 0);
    poly([[px + 33, py + 27], [px + 38, py + 23], [px + 44, py + 29], [px + 39, py + 28]], W, 0);
    poly([[px, py + 45], [px + 22, py + 40], [px + 56, py + 49], [px + 56, py + 56], [px, py + 56]], dn(0.3), 1);
    for (let i = 0; i < 8; i++) line([[px + 4 + i * 7, py + 53], [px + 7 + i * 7, py + 47 + (i % 3)]], K);
    line([[58, y + 72], [72, y + 69], [80, y + 73], [96, y + 70]], K);
  }
  function scene(t) {
    const e = t < 30 ? (1 - Math.cos(t / 30 * Math.PI)) / 2 : t < 40 ? 1 : (1 + Math.cos((t - 40) / 8 * Math.PI)) / 2;
    const y = Math.round(52 - e * 42);
    put(body);
    // 上の口より上だけに写真を出す
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; card(y); G = prev;
    for (let i = 0; i < 85 * S; i++) if (buf[i]) G[i] = buf[i];
    line([[36, 85], [120, 85]], K, 2);
    line([[30, 88], [126, 88]], W);
    const on = (t >> 2) % 2 === 0 || t >= 30;
    ell(32, 123, 6, 6, on ? W : dn(0.85), 2.2);
    if (on) { ell(30, 121, 1.6, 1.6, W, 0); for (const [a, b] of [[-10, 0], [10, 0], [0, -10], [0, 10]]) line([[32 + a, 123 + b], [32 + a * 0.85, 123 + b * 0.85]], W, 2); }
    else ell(32, 123, 2, 2, W, 0);
    twinkle(t, 30, 122, 30, 7);
    twinkle(t, 36, 30, 44, 6);
    twinkle(t, 14, 134, 70, 5);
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
return dev_polaroid_printer_dock_mono;
},
function(){
const street_milk_churn_stand_mono = (() => {
  // 牛乳缶の集荷台　1bit 12fps 48コマ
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
  // 斜めの光の帯（描かれた面の上だけ）
  function glint(pos, w, region) {
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -2 || d > w + 2 || !G[y * S + x] || !region(x, y)) continue;
      if (d >= 0 && d <= w) G[y * S + x] = W;
      else if ((x + y) & 1) G[y * S + x] = W;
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

  const stand = layer(() => {
    for (const x of [27, 119]) box(x, 108, 10, 32, grad(x, 108, 0.3, x + 10, 108, 0.75), 2.2);
    tube([[35, 112], [120, 137]], 2.8, 2.8, dn(0.5), 1.8);
    tube([[120, 112], [35, 137]], 2.8, 2.8, dn(0.25), 1.8);
    poly([[14, 101], [28, 90], [138, 90], [142, 101]], grad(20, 90, 0.02, 140, 101, 0.3), 2.2);
    for (const y of [94, 97]) line([[26 - (y - 94) * 1.3, y], [139, y]], K);
    box(14, 101, 128, 11, dn(0.45), 2.4);
    line([[16, 103], [140, 103]], W);
    for (const x of [46, 80, 112]) line([[x, 102], [x, 111]], K, 2);
    for (const x of [20, 40, 52, 74, 86, 106, 118, 136]) { dot(x, 107, W); dot(x + 1, 107, W); dot(x + 1, 108, K); }
    line(bez([50, 107], [60, 104], [66, 110], [76, 106], 10), K);
  });
  const metal = (cx, r) => (x, y) => {
    const u = (x - cx) / r;
    let d = 0.04 + 0.75 * lim(Math.abs(u + 0.3) * 0.72 - 0.08);
    if (u > 0.5 && u < 0.66) d = 0.95;
    if (u > 0.82) d = 0.25;
    return th(x, y) < d ? K : W;
  };
  const churn = cx => {
    ell(cx, 96, 21, 5, metal(cx, 22), 2.2);
    box(cx - 21, 58, 42, 38, metal(cx, 21), 2.4);
    poly([[cx - 21, 58], [cx - 12, 44], [cx + 12, 44], [cx + 21, 58]], metal(cx, 21), 2.2);
    box(cx - 12, 34, 24, 11, metal(cx, 12), 2.2);
    ell(cx, 33, 16, 5, metal(cx, 16), 2.2);
    ell(cx, 29, 10, 4, metal(cx, 11), 2);
    ell(cx, 24, 4, 3.5, metal(cx, 4), 1.8);
    for (const y of [59, 66, 88]) { line([[cx - 20, y], [cx + 20, y]], K, 2); line([[cx - 18, y + 2], [cx + 12, y + 2]], W); }
    for (const s of [-1, 1]) tube(bez([cx + s * 12, 39], [cx + s * 24, 37], [cx + s * 25, 50], [cx + s * 18, 56], 10), 2.6, 2.6, metal(cx + s * 22, 4), 1.8);
  };
  const cans = layer(() => {
    churn(52);
    churn(104);
    round(93, 71, 22, 12, 2, W, 1.6);
    line([[97, 75], [110, 75]], K, 2); line([[99, 79], [108, 79]], K);
  });
  const sun = [22, 27];
  function scene(t) {
    put(stand);
    put(cans);
    const pos = 34 + t * 4.4;
    glint(pos, 6, (x, y) => y > 34 && y < 98 && ((x > 34 && x < 70) || (x > 86 && x < 122)));
    ell(sun[0], sun[1], 8, 8, W, 2);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + t / 48 * TAU / 8, r = 14 + (i % 2 ? 0 : 2);
      line([[sun[0] + Math.cos(a) * 11, sun[1] + Math.sin(a) * 11], [sun[0] + Math.cos(a) * r, sun[1] + Math.sin(a) * r]], K, 2);
    }
    // 草
    for (const [gx, n] of [[17, 0], [63, 1], [92, 2], [126, 3]]) {
      for (let i = 0; i < 4; i++) {
        const x = gx + i * 4, s = wave(t, 1, n + i * 0.6) * 1.8;
        poly([[x - 3, 144], [x + (i - 1.5) * 2 + s, 128 + (i % 2) * 6], [x + 2, 144]], i % 2 ? dn(0.55) : dn(0.15), 1.6);
      }
    }
    twinkle(t, 12, 42, 50, 7);
    twinkle(t, 32, 94, 62, 6);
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
return street_milk_churn_stand_mono;
},
function(){
const sci_double_cone_uphill_mono = (() => {
  // 二重円錐実験　1bit 12fps 48コマ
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

  const rails = layer(() => {
    poly([[12, 134], [32, 118], [146, 118], [132, 134]], grad(20, 118, 0.1, 140, 134, 0.4), 2.2);
    box(12, 134, 120, 9, dn(0.62), 2.2);
    poly([[132, 134], [146, 118], [146, 127], [132, 143]], dn(0.85), 2.2);
    line([[14, 136], [130, 136]], W);
    // 支柱（低い左端と高い右端）
    box(20, 109, 7, 22, rod(23, 109, 23, 131, 4, 0, 0.7), 2);
    for (const [x, top, bot] of [[134, 58, 124], [119, 76, 132]]) box(x, top, 7, bot - top, rod(x + 3, top, x + 3, bot, 4, 0, 0.7), 2);
    tube([[22, 110], [137, 57]], 3.6, 3.6, rod(22, 110, 137, 57, 4, 0, 0.7), 2);
  });
  const near = layer(() => {
    tube([[22, 112], [122, 77]], 3.8, 3.8, rod(22, 112, 122, 77, 4, 0, 0.7), 2);
    ell(21, 111, 5, 5, ball(21, 111, 5, 5, 0, 0.7), 2);
    ell(122, 76, 5, 5, ball(122, 76, 5, 5, 0, 0.7), 2);
    ell(137, 56, 5, 5, ball(137, 56, 5, 5, 0, 0.7), 2);
  });
  function scene(t) {
    put(rails);
    const e = (1 - Math.cos(t / 48 * TAU)) / 2;
    const cx = 40 + e * 62, cy = 90 - e * 26, spin = e * TAU * 2.5;
    const tipA = [cx - 11, cy - 31], tipB = [cx + 11, cy + 31];
    const rim = [];
    for (let i = 0; i <= 20; i++) {
      const a = i * Math.PI / 20, c = Math.cos(a) * 25, v = Math.sin(a) * 9;
      rim.push([cx + c * 0.94 - v * -0.34, cy + c * -0.34 + v * 0.94]);
    }
    put(near);
    poly([tipA, ...rim], grad(cx - 24, cy, 0.1, cx + 24, cy - 12, 0.72), 2.6);
    poly([tipB, ...rim], grad(cx - 20, cy + 6, 0.45, cx + 26, cy - 2, 0.95), 2.6);
    for (let i = 0; i < 5; i++) {
      const k = (spin / TAU * 5 + i) % 5;
      const q = rim[Math.min(20, Math.floor(k * 4.2))];
      line([q, [q[0] + (tipA[0] - q[0]) * 0.86, q[1] + (tipA[1] - q[1]) * 0.86]], W, 2);
      line([q, [q[0] + (tipB[0] - q[0]) * 0.86, q[1] + (tipB[1] - q[1]) * 0.86]], K, 2);
    }
    line(rim, K, 4);
    line(rim, W, 1);
    for (const p of [tipA, tipB]) ell(p[0], p[1], 3.5, 3.5, W, 2);
    // 進む向きの矢印
    const dir = t < 24 ? 1 : -1, shift = ((t % 12) / 12) * 8 * dir;
    const A = frameAt(56 + shift * 0.92, 36 - shift * 0.4, dir > 0 ? -0.41 : Math.PI - 0.41);
    poly([A(-22, -4), A(4, -4), A(4, -11), A(22, 0), A(4, 11), A(4, 4), A(-22, 4)], W, 2.4);
    line([A(-18, 0), A(6, 0)], K, 2);
    twinkle(t, 10, 137, 40, 6);
    twinkle(t, 30, 60, 128, 5);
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
return sci_double_cone_uphill_mono;
}
]);
