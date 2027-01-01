window.pixelBatch("9151-mono",[
function(){
const char_tennis_player_mono = (() => {
  const S = 156, N = S * S;
  const K = 1, W = 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const stipple = (d) => (x, y) => (bayer(x, y) < d ? K : W);
  const hatch = (step, dx, dy, w = 1) => (x, y) => (((((x * dx + y * dy) % step) + step) % step) < w ? K : W);
  const xhatch = (step, w = 1) => (x, y) => {
    const a = ((((x + y) % step) + step) % step) < w;
    const b = ((((x - y) % step) + step) % step) < w;
    return a || b ? K : W;
  };

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= cx + sx; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let y0 = S, y1 = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const sy = clamp(y, y0 + 0.01, y1 - 0.01);
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else disc(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t), y0 = Math.max(2, by0 - t);
    const x1 = Math.min(S - 3, bx1 + t), y1 = Math.min(S - 3, by1 + t);
    if (edge && t > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let dy = -t; dy <= t && !hit; dy++) {
            for (let dx = -t; dx <= t; dx++) {
              if (dx * dx + dy * dy <= t * t + 0.5 && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
            }
          }
          if (hit) buf[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }

  function drawScene(t) {
    const phase = t * Math.PI * 2 / 48;
    const bounce = Math.round(Math.abs(Math.sin(phase)) * -6);
    const swing = Math.sin(phase) * 0.2;
    const pWave = Math.round(Math.sin(phase - 0.6) * 5);

    // High swinging ponytail behind left
    part(() => {
      poly([
        [43, 35 + bounce], [27, 31 + bounce + pWave], [19, 46 + bounce + pWave],
        [26, 57 + bounce + Math.round(pWave * 0.5)], [38, 49 + bounce], [45, 42 + bounce]
      ], hatch(4, 1, 1, 1));
      curve([[41, 35 + bounce], [28, 36 + bounce + pWave], [24, 49 + bounce + pWave]], W, 2);
      disc(43, 38 + bounce, 4, 4, W);
    }, K, 2);

    // Bouncing athletic legs & court sneakers
    part(() => {
      poly([[45, 108 + bounce], [57, 108 + bounce], [51, 127 + bounce * 0.5], [39, 127 + bounce * 0.5]], stipple(0.18));
      rect(37, 121 + bounce * 0.5, 15, 7, W);
      line(38, 123 + bounce * 0.5, 51, 123 + bounce * 0.5, K, 1);
      poly([[34, 127 + bounce * 0.5], [53, 127 + bounce * 0.5], [55, 136], [30, 136]], K);
      line(35, 131 + bounce * 0.3, 52, 131 + bounce * 0.3, W, 2);
    }, K, 2);
    part(() => {
      poly([[66, 108 + bounce], [79, 108 + bounce], [83, 127 + bounce * 0.4], [70, 127 + bounce * 0.4]], stipple(0.12));
      rect(69, 121 + bounce * 0.4, 15, 7, W);
      line(70, 123 + bounce * 0.4, 83, 123 + bounce * 0.4, K, 1);
      poly([[68, 127 + bounce * 0.4], [87, 127 + bounce * 0.4], [91, 136], [67, 136]], K);
      line(71, 131 + bounce * 0.3, 86, 131 + bounce * 0.3, W, 2);
    }, K, 2);

    // Crisp sporty tennis dress & pleated skirt with contrasting blue accents!
    part(() => {
      poly([[42, 95 + bounce], [79, 95 + bounce], [88, 115 + bounce], [33, 115 + bounce]], (x, y) => {
        if (y > 109 + bounce) return stipple(0.32)(x, y);
        return W;
      });
      for (const fx of [43, 53, 63, 73]) line(fx, 96 + bounce, fx + (fx - 58) * 0.35, 114 + bounce, K, 1.5);
      // Bold hatched sport waist stripe & hem band
      rect(42, 92 + bounce, 37, 6, xhatch(4, 1));
      curve([[35, 111 + bounce], [86, 111 + bounce]], K, 2);

      // Upper athletic polo torso
      poly([[41, 70 + bounce], [80, 70 + bounce], [79, 93 + bounce], [42, 93 + bounce]], W);
      poly([[41, 70 + bounce], [49, 70 + bounce], [48, 92 + bounce], [42, 92 + bounce]], xhatch(4, 1));
      poly([[72, 70 + bounce], [80, 70 + bounce], [79, 92 + bounce], [73, 92 + bounce]], xhatch(4, 1));
      // Bold sport collar & zip stripe!
      poly([[49, 68 + bounce], [61, 78 + bounce], [73, 68 + bounce]], hatch(3, 1, 1, 1));
      rect(59, 76 + bounce, 4, 15, stipple(0.45));
      // Small athletic badge dot on chest
      disc(69, 82 + bounce, 2.5, 2.5, K);

      // Left arm swinging back with wristband
      poly([[42, 72 + bounce], [29, 82 + bounce], [24, 92 + bounce], [32, 95 + bounce], [42, 83 + bounce]], stipple(0.14));
      rect(25, 86 + bounce, 8, 5, xhatch(4, 1));
      disc(26, 94 + bounce, 4.5, 4, W);
    }, K, 2);

    // Cheerful energetic face + crisp clearly layered sun visor!
    part(() => {
      disc(60, 52 + bounce, 18, 17, (x, y) => (x < 48 && y > 53 + bounce ? stipple(0.12)(x, y) : W));
      // Larger warm sparkling eyes!
      disc(53, 51 + bounce, 3.2, 4.4, K);
      rect(52, 48 + bobFix(bounce), 2, 2, W);
      disc(68, 51 + bounce, 3.2, 4.4, K);
      rect(67, 48 + bobFix(bounce), 2, 2, W);
      curve([[54, 59 + bounce], [61, 63 + bounce], [67, 58 + bounce]], K, 2);
      disc(47, 56 + bounce, 2.5, 1.5, stipple(0.36));
      disc(73, 56 + bounce, 2.5, 1.5, stipple(0.36));
      // Fluffy fuller hair crown above sun visor!
      poly([
        [41, 47 + bounce], [42, 29 + bounce], [52, 20 + bounce], [69, 20 + bounce],
        [79, 29 + bounce], [79, 44 + bounce], [69, 41 + bounce], [54, 42 + bounce]
      ], hatch(4, 1, 1, 1));
      curve([[48, 26 + bounce], [62, 22 + bounce], [73, 27 + bounce]], W, 2.5);
      // Iconic white-banded blue sports sun visor + crisp curved brim!
      rect(40, 34 + bounce, 41, 7, K);
      rect(42, 36 + bounce, 37, 3, W);
      poly([[60, 36 + bounce], [94, 38 + bounce], [91, 43 + bounce], [58, 41 + bounce]], K);
      line(63, 38 + bounce, 89, 39 + bounce, W, 1);
    }, K, 2);

    // Tennis racket swung rhythmically right
    const hx = 92, hy = 80 + bounce;
    const ra = -0.85 + swing;
    const ca = Math.cos(ra), sa = Math.sin(ra);
    const rp = (lx, ly) => [hx + lx * ca - ly * sa, hy + lx * sa + ly * ca];

    part(() => {
      poly([[76, 72 + bounce], [92, 76 + bounce], [91, 85 + bounce], [74, 83 + bounce]], stipple(0.14));
      rect(81, 74 + bounce, 6, 9, xhatch(4, 1));
      disc(hx, hy, 5, 4.5, W);
    }, K, 2);

    const hc = rp(40, 0);
    part(() => {
      line(rp(-6, 0)[0], rp(-6, 0)[1], rp(12, 0)[0], rp(12, 0)[1], K, 6);
      line(rp(-4, 0)[0], rp(-4, 0)[1], rp(10, 0)[0], rp(10, 0)[1], W, 2);
      line(rp(11, 0)[0], rp(11, 0)[1], rp(24, -10)[0], rp(24, -10)[1], hatch(3, 1, 1, 1), 4);
      line(rp(11, 0)[0], rp(11, 0)[1], rp(24, 10)[0], rp(24, 10)[1], hatch(3, 1, 1, 1), 4);
      const outer = [], inner = [];
      for (let i = 0; i < 20; i++) {
        const a = i * Math.PI * 2 / 20;
        outer.push(rp(40 + Math.cos(a) * 19, Math.sin(a) * 15));
        inner.push(rp(40 + Math.cos(a) * 14.5, Math.sin(a) * 11));
      }
      poly(outer, xhatch(4, 1));
      for (let i = 10; i <= 16; i++) line(outer[i][0], outer[i][1], outer[(i + 1) % 20][0], outer[(i + 1) % 20][1], W, 2);
      poly(inner, W);
      for (let s = -10; s <= 10; s += 5) {
        const p0 = rp(40 + s, -10.5), p1 = rp(40 + s, 10.5);
        line(p0[0], p0[1], p1[0], p1[1], K, 1);
      }
      for (let s = -7; s <= 7; s += 4.5) {
        const p0 = rp(27, s), p1 = rp(53, s);
        line(p0[0], p0[1], p1[0], p1[1], K, 1);
      }
      for (let i = 0; i < 20; i++) line(inner[i][0], inner[i][1], inner[(i + 1) % 20][0], inner[(i + 1) % 20][1], K, 1);
    }, K, 2);

    const ballY = 29 - Math.round(Math.abs(Math.sin(phase + 0.4)) * 11);
    const ballX = Math.round(hc[0] - 4);
    part(() => {
      disc(ballX, ballY, 7.5, 7.5, (x, y) => ((x - ballX) * 0.6 + (y - ballY) * 0.6 < -1.5 ? W : stipple(0.28)(x, y)));
      curve([[ballX - 5, ballY - 4], [ballX - 1, ballY], [ballX - 5, ballY + 4]], K, 1);
      curve([[ballX + 5, ballY - 4], [ballX + 1, ballY], [ballX + 5, ballY + 4]], K, 1);
    }, K, 2);
    if (ballY < 26) star(ballX + 10, ballY - 6, 4);
  }

  function bobFix(b) { return b; }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === W ? WHITE : buf[i] === K ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_tennis_player_mono;
},
function(){
const char_painter_artist_mono = (() => {
  const S = 156, N = S * S;
  const K = 1, W = 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const stipple = (d) => (x, y) => (bayer(x, y) < d ? K : W);
  const hatch = (step, dx, dy, w = 1) => (x, y) => (((((x * dx + y * dy) % step) + step) % step) < w ? K : W);
  const xhatch = (step, w = 1) => (x, y) => {
    const a = ((((x + y) % step) + step) % step) < w;
    const b = ((((x - y) % step) + step) % step) < w;
    return a || b ? K : W;
  };

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= cx + sx; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let y0 = S, y1 = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const sy = clamp(y, y0 + 0.01, y1 - 0.01);
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else disc(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t), y0 = Math.max(2, by0 - t);
    const x1 = Math.min(S - 3, bx1 + t), y1 = Math.min(S - 3, by1 + t);
    if (edge && t > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let dy = -t; dy <= t && !hit; dy++) {
            for (let dx = -t; dx <= t; dx++) {
              if (dx * dx + dy * dy <= t * t + 0.5 && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
            }
          }
          if (hit) buf[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }

  function drawScene(t) {
    const phase = t * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(phase) * 2);
    const strokeX = Math.round(Math.sin(phase * 2) * 5);
    const strokeY = Math.round(Math.cos(phase * 2) * 4);

    // Shoes & trousers
    part(() => {
      poly([[56, 118 + bob], [72, 118 + bob], [71, 131], [55, 131]], hatch(4, 1, 1, 1));
      poly([[78, 118 + bob], [94, 118 + bob], [95, 131], [79, 131]], hatch(4, 1, -1, 1));
      disc(62, 134, 10, 5, K);
      disc(60, 131, 5, 2, W);
      disc(87, 134, 10, 5, K);
      disc(85, 131, 5, 2, W);
    }, K, 2);

    // Fluffy painter's smock speckled with authentic paint splatters!
    part(() => {
      poly([
        [52, 74 + bob], [97, 74 + bob], [107, 121 + bob], [43, 121 + bob]
      ], (x, y) => {
        if (x > 92 || y > 113 + bob) return stipple(0.22)(x, y);
        return W;
      });
      // Cute sailor/artist neck ribbon tie
      poly([[60, 74 + bob], [90, 74 + bob], [75, 86 + bob]], stipple(0.32));
      poly([[68, 79 + bob], [82, 79 + bob], [75, 88 + bob]], K);
      poly([[71, 86 + bob], [66, 95 + bob], [74, 92 + bob]], K);
      poly([[79, 86 + bob], [84, 95 + bob], [76, 92 + bob]], K);

      // Paint smock creases
      line(60, 96 + bob, 55, 118 + bob, K, 1);
      line(91, 96 + bob, 97, 118 + bob, K, 1);
      // Pocket holding spare brush tip
      poly([[79, 98 + bob], [96, 98 + bob], [98, 112 + bob], [78, 112 + bob]], W);
      curve([[81, 101 + bob], [94, 101 + bob]], K, 1);
      // Paint splatters across smock!
      disc(57, 107 + bob, 2.5, 2, K);
      disc(65, 113 + bob, 2, 1.5, stipple(0.5));
      disc(73, 103 + bob, 2.2, 2.2, K);
      disc(92, 115 + bob, 1.8, 1.8, K);
      px(61, 101 + bob, K);
      px(70, 110 + bob, K);
      px(86, 108 + bob, K);
    }, K, 2);

    // Smiling head & curly hair poking out under tilted beret
    part(() => {
      disc(55, 58 + bob, 9, 10, xhatch(4, 1));
      disc(94, 58 + bob, 9, 10, xhatch(4, 1));
      disc(75, 54 + bob, 18, 17, (x, y) => (x < 62 && y > 55 + bob ? stipple(0.14)(x, y) : W));
      // Sparkly happy eyes
      disc(67, 52 + bob, 3, 4.2, K);
      rect(66, 49 + bob, 2, 2, W);
      disc(83, 52 + bob, 3, 4.2, K);
      rect(82, 49 + bob, 2, 2, W);
      // Cheerful rosy cheeks & grin
      disc(61, 58 + bob, 3, 1.6, stipple(0.38));
      disc(89, 58 + bob, 3, 1.6, stipple(0.38));
      curve([[69, 60 + bob], [75, 65 + bob], [81, 60 + bob]], K, 2);
      // Bangs
      poly([[56, 48 + bob], [60, 38 + bob], [90, 38 + bob], [93, 48 + bob], [83, 42 + bob], [75, 46 + bob], [66, 42 + bob]], hatch(4, 1, 1, 1));
    }, K, 2);

    // Iconic oversized French painter's beret tilted jauntily!
    part(() => {
      poly([
        [52, 42 + bob], [48, 28 + bob], [66, 20 + bob],
        [88, 20 + bob], [104, 28 + bob], [99, 41 + bob],
        [75, 36 + bob]
      ], (x, y) => {
        if (y < 28 + bob && x < 82) return stipple(0.28)(x, y);
        return hatch(4, 1, -1, 1)(x, y);
      });
      // Beret crown puff highlight & stem pip
      curve([[56, 28 + bob], [74, 22 + bob], [94, 27 + bob]], W, 2);
      curve([[55, 37 + bob], [76, 33 + bob], [96, 37 + bob]], K, 2);
      line(79, 20 + bob, 82, 14 + bob, K, 4);
      px(81, 15 + bob, W);
    }, K, 3);

    // Left arm holding large classic wooden palette!
    part(() => {
      poly([[55, 76 + bob], [42, 86 + bob], [45, 96 + bob], [59, 89 + bob]], W);
      // Wooden thumb-holed artist palette
      poly([
        [18, 92 + bob], [24, 79 + bob], [42, 76 + bob], [56, 84 + bob],
        [55, 99 + bob], [42, 108 + bob], [25, 105 + bob]
      ], (x, y) => (y < 86 + bob ? stipple(0.2)(x, y) : hatch(4, 0, 1, 1)(x, y)));
      // Thumb hole
      disc(47, 94 + bob, 3.8, 3, K);
      // Distinct paint dabs arranged around palette rim!
      disc(27, 87 + bob, 4, 3.5, K);
      px(26, 86 + bob, W);
      disc(37, 81 + bob, 4, 3.2, W);
      disc(48, 83 + bob, 3.5, 3, stipple(0.5));
      disc(27, 98 + bob, 4, 3.5, stipple(0.32));
      disc(37, 102 + bob, 3.8, 3.2, W);
      // Thumb peeking through hole
      disc(46, 95 + bob, 2.5, 2.2, W);
    }, K, 2);

    // Right arm gracefully sweeping paintbrush upward!
    const bx = 114 + strokeX, by = 78 + bob + strokeY;
    part(() => {
      poly([[92, 76 + bob], [112, by + 2], [110, by + 11], [89, 86 + bob]], W);
      disc(bx - 1, by + 4, 4.8, 4.5, W);
    }, K, 2);

    // Long slender wooden paintbrush & paint-dipped bristle tip
    part(() => {
      const tipX = bx + 11, tipY = by - 25;
      line(bx - 8, by + 24, tipX - 3, tipY + 8, K, 4);
      line(bx - 7, by + 23, tipX - 3, tipY + 9, W, 1);
      // Metal ferrule collar
      line(tipX - 5, tipY + 12, tipX - 2, tipY + 5, W, 4);
      // Soft teardrop brush tip loaded with glistening paint!
      poly([
        [tipX - 4, tipY + 6], [tipX + 2, tipY + 5], [tipX + 4, tipY - 5], [tipX - 2, tipY]
      ], K);
      px(tipX + 1, tipY - 1, W);
    }, K, 2);

    // Sparkles & floating paint droplets shimmering near brush tip!
    const dx1 = bx + 18 + Math.round(Math.sin(phase) * 3);
    const dy1 = by - 31 + Math.round(Math.cos(phase) * 4);
    part(() => {
      disc(dx1, dy1, 2.5, 3, W);
    }, K, 1);
    const g1 = Math.max(0, Math.sin(phase * 2));
    if (g1 > 0.25) star(bx + 15, by - 40, Math.round(2 + (g1 - 0.25) * 6));
    const g2 = Math.max(0, Math.sin(phase * 2 + 2.4));
    if (g2 > 0.35) star(22, 68 + bob, Math.round(2 + (g2 - 0.35) * 5));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === W ? WHITE : buf[i] === K ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_painter_artist_mono;
},
function(){
const mon_blue_slime_drop_mono = (() => {
  const S = 156, N = S * S;
  const K = 1, W = 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= cx + sx; x++) px(x, y, c);
    }
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else disc(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t), y0 = Math.max(2, by0 - t);
    const x1 = Math.min(S - 3, bx1 + t), y1 = Math.min(S - 3, by1 + t);
    if (edge && t > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let dy = -t; dy <= t && !hit; dy++) {
            for (let dx = -t; dx <= t; dx++) {
              if (dx * dx + dy * dy <= t * t + 0.5 && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
            }
          }
          if (hit) buf[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function drop(cx, cy, r, stretchY = 1.2) {
    part(() => {
      for (let y = Math.ceil(cy - r * stretchY - 2); y <= cy + r; y++) {
        const ny = (y - cy) / r;
        const hw = ny < 0 ? r * Math.pow(clamp(1 + ny / stretchY, 0, 1), 0.72) : r * Math.sqrt(Math.max(0, 1 - ny * ny));
        for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
          const l = (x - cx) / (r || 1) * 0.5 + (y - cy) / (r || 1) * 0.5;
          px(x, y, l < 0.15 ? W : bayer(x, y) < 0.35 ? K : W);
        }
      }
    }, K, 2);
  }

  function drawScene(t) {
    const phase = t * Math.PI * 2 / 48;
    // Elastic juicy squash-and-stretch vertical bounce!
    const bounce = Math.sin(phase);
    const sx = 1 - bounce * 0.11;
    const sy = 1 + bounce * 0.12;
    const baseY = 128 - Math.round(Math.max(0, bounce) * 14);
    const cx = 78;
    const wMax = 49 * sx;
    const hMax = 92 * sy;

    // Tiny soft stippled contact shadow ellipse below bouncing slime
    part(() => {
      const shW = Math.round(44 * (1 - Math.max(0, bounce) * 0.25));
      const shH = 6;
      for (let y = 132 - shH; y <= 132 + shH; y++) {
        for (let x = cx - shW; x <= cx + shW; x++) {
          const u = (x - cx) / shW, v = (y - 132) / shH;
          if (u * u + v * v <= 1 && bayer(x, y) < 0.48 * (1 - u * u)) px(x, y, K);
        }
      }
    }, 0, 0);

    // Classic iconic teardrop slime body (translucent engraved glass-like 1-bit shading!)
    part(() => {
      for (let y = Math.ceil(baseY - hMax); y <= baseY + 2; y++) {
        const v = clamp((baseY - y) / hMax, 0, 1); // 0=bottom, 1=tip
        // Smooth teardrop profile equation: wide plump base tapering to cute curved peak!
        let hw;
        if (v < 0.35) {
          const t0 = (0.35 - v) / 0.35;
          hw = wMax * Math.sqrt(Math.max(0, 1 - t0 * t0 * 0.88));
        } else {
          const t1 = (v - 0.35) / 0.65;
          hw = wMax * Math.pow(Math.max(0, 1 - t1), 0.78) * (1 + 0.18 * Math.sin(t1 * Math.PI));
        }
        if (hw < 0.5) continue;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          // Translucent liquid light physics: luminous upper body, deep stippled rim & glossy lower caustic!
          const distEdge = Math.abs(u);
          let dens = 0.08 + (1 - v) * 0.34 + distEdge * distEdge * 0.36;
          // Darker inner refraction pool near very bottom
          if (v < 0.22 && distEdge < 0.88) dens += (0.22 - v) * 1.45;
          // Upper right shade curve
          if (u > 0.28 && v > 0.2) dens += 0.28 * u;
          // Crisp luminous crescent reflection near bottom-center (caustic water glow!)
          if (v > 0.07 && v < 0.16 && Math.abs(u + 0.08) < 0.52) dens -= 0.45;
          // Big bold glass-like white specular highlight crescent upper-left!
          if (u > -0.78 && u < -0.22 && v > 0.38 && v < 0.72) {
            const hl = (u + 0.5) / 0.28;
            const hv = (v - 0.55) / 0.17;
            if (hl * hl + hv * hv < 1.0) { px(x, y, W); continue; }
          }
          // Secondary tiny crisp white highlight bubble lower-right
          if (u > 0.45 && u < 0.65 && v > 0.25 && v < 0.36) {
            px(x, y, W); continue;
          }
          px(x, y, bayer(x, y) < clamp(dens, 0, 0.92) ? K : W);
        }
      }

      // Glossy inner water droplets / bubbles suspended inside slime!
      const faceY = baseY - Math.round(33 * sy);
      disc(cx - 24 * sx, faceY - 22 * sy, 5, 6, W);
      disc(cx - 24 * sx, faceY - 22 * sy, 3.2, 4, W);
      disc(cx + 22 * sx, faceY + 12 * sy, 3.5, 3.5, W);
      disc(cx - 10 * sx, faceY - 37 * sy, 2.5, 2.5, W);

      // Cute shiny big round eyes!
      const eyeLX = cx - 17 * sx, eyeRX = cx + 17 * sx;
      disc(eyeLX, faceY, 7.5, 8.5, K);
      disc(eyeLX - 2.5, faceY - 3, 2.8, 3, W);
      px(eyeLX + 2.5, faceY + 3, W);

      disc(eyeRX, faceY, 7.5, 8.5, K);
      disc(eyeRX - 2.5, faceY - 3, 2.8, 3, W);
      px(eyeRX + 2.5, faceY + 3, W);

      // Rosy stippled cheeks
      disc(cx - 28 * sx, faceY + 9, 6, 3.2, (x, y) => (bayer(x, y) < 0.45 ? K : W));
      disc(cx + 28 * sx, faceY + 9, 6, 3.2, (x, y) => (bayer(x, y) < 0.45 ? K : W));

      // Happy open smiling mouth!
      const mW = 14 * sx;
      const mPts = [];
      for (let i = -10; i <= 10; i++) mPts.push([cx + i / 10 * mW, faceY + 11 + (1 - (i / 10) ** 2) * 9]);
      curve([[cx - mW, faceY + 11], [cx, faceY + 13], [cx + mW, faceY + 11]], K, 2.5);
      for (let y = faceY + 12; y <= faceY + 21; y++) {
        const ny = (y - (faceY + 12)) / 9;
        const hw = mW * Math.sqrt(Math.max(0, 1 - ny * ny));
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          px(x, y, y > faceY + 17 ? W : K);
        }
      }
    }, K, 3);

    // Flying splashed water droplets arcing cheerfully outward!
    const dCycle = (t % 24) / 24;
    const d1x = cx - 44 - dCycle * 22;
    const d1y = 74 - Math.sin(dCycle * Math.PI) * 34 + dCycle * 18;
    if (dCycle > 0.08 && dCycle < 0.92) drop(d1x, d1y, 5.5 - dCycle * 2);

    const dCycle2 = ((t + 12) % 24) / 24;
    const d2x = cx + 44 + dCycle2 * 22;
    const d2y = 76 - Math.sin(dCycle2 * Math.PI) * 32 + dCycle2 * 18;
    if (dCycle2 > 0.08 && dCycle2 < 0.92) drop(d2x, d2y, 5 - dCycle2 * 1.8);

    // Small glistening bubble rising left
    const by = 44 - (t % 48) * 0.45;
    if (by > 20) {
      part(() => {
        disc(28 + Math.sin(phase) * 3, by, 4, 4, W);
        px(27 + Math.sin(phase) * 3, by - 1, K);
      }, K, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === W ? WHITE : buf[i] === K ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_blue_slime_drop_mono;
},
function(){
const mon_goblin_archer_mono = (() => {
  const S = 156, N = S * S;
  const K = 1, W = 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const stipple = (d) => (x, y) => (bayer(x, y) < d ? K : W);
  const hatch = (step, dx, dy, w = 1) => (x, y) => (((((x * dx + y * dy) % step) + step) % step) < w ? K : W);
  const xhatch = (step, w = 1) => (x, y) => {
    const a = ((((x + y) % step) + step) % step) < w;
    const b = ((((x - y) % step) + step) % step) < w;
    return a || b ? K : W;
  };

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= cx + sx; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let y0 = S, y1 = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const sy = clamp(y, y0 + 0.01, y1 - 0.01);
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else disc(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t), y0 = Math.max(2, by0 - t);
    const x1 = Math.min(S - 3, bx1 + t), y1 = Math.min(S - 3, by1 + t);
    if (edge && t > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let dy = -t; dy <= t && !hit; dy++) {
            for (let dx = -t; dx <= t; dx++) {
              if (dx * dx + dy * dy <= t * t + 0.5 && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
            }
          }
          if (hit) buf[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }

  function drawScene(t) {
    const phase = t * Math.PI * 2 / 48;
    const draw = 0.5 + 0.5 * Math.sin(phase);
    const pull = Math.round(draw * 7);
    const bob = Math.round(Math.abs(Math.sin(phase * 2)) * -2);
    const stepL = Math.round(Math.max(0, Math.sin(phase * 2)) * 4);
    const stepR = Math.round(Math.max(0, -Math.sin(phase * 2)) * 4);

    // Leather arrow quiver slung behind goblin's back
    part(() => {
      poly([[42, 62 + bob], [55, 58 + bob], [59, 92 + bob], [46, 95 + bob]], xhatch(4, 1));
      line(46, 61 + bob, 41, 46 + bob, K, 2);
      poly([[38, 46 + bob], [42, 41 + bob], [46, 48 + bob]], W);
      line(51, 59 + bob, 49, 44 + bob, K, 2);
      poly([[46, 45 + bob], [51, 40 + bob], [53, 47 + bob]], W);
    }, K, 2);

    // Bare clawed goblin feet stepping energetically!
    part(() => {
      // Back leg
      poly([[52, 108 + bob], [66, 108 + bob], [63, 128 - stepL], [48, 128 - stepL]], stipple(0.45));
      disc(53, 130 - stepL, 10, 5, stipple(0.32));
      line(48, 130 - stepL, 45, 133 - stepL, K, 2);
      line(54, 131 - stepL, 53, 134 - stepL, K, 2);
      // Front leg
      poly([[71, 108 + bob], [86, 108 + bob], [89, 128 - stepR], [74, 128 - stepR]], stipple(0.36));
      disc(84, 130 - stepR, 11, 5, stipple(0.28));
      line(91, 130 - stepR, 94, 133 - stepR, K, 2);
      line(86, 131 - stepR, 87, 134 - stepR, K, 2);
    }, K, 2);

    // Ragged loincloth & stitched leather jerkin
    part(() => {
      poly([[49, 73 + bob], [85, 73 + bob], [89, 111 + bob], [46, 111 + bob]], hatch(4, 1, -1, 1));
      // Jagged ragged hem
      poly([[46, 108 + bob], [54, 116 + bob], [61, 109 + bob], [71, 117 + bob], [80, 109 + bob], [89, 116 + bob], [89, 106 + bob], [46, 106 + bob]], xhatch(4, 1));
      // Belt & crude bronze pouch buckle
      rect(47, 94 + bob, 41, 6, K);
      rect(73, 92 + bob, 9, 9, W);
      rect(76, 95 + bob, 3, 3, K);
      poly([[50, 99 + bob], [62, 99 + bob], [61, 108 + bob], [49, 108 + bob]], stipple(0.5));
    }, K, 2);

    // Huge sharp pointed goblin ears!
    part(() => {
      poly([[52, 49 + bob], [19, 39 + bob], [26, 53 + bob], [48, 61 + bob]], (x, y) => (y < 49 + bob ? stipple(0.2)(x, y) : stipple(0.45)(x, y)));
      curve([[49, 50 + bob], [25, 43 + bob]], K, 1.5);
    }, K, 2);

    // Mischievous snarling goblin head
    part(() => {
      disc(68, 54 + bob, 20, 17, (x, y) => {
        if (x < 56 && y > 54 + bob) return stipple(0.4)(x, y);
        return stipple(0.24)(x, y);
      });
      // Other pointed ear poking forward-right
      poly([[84, 48 + bob], [98, 39 + bob], [96, 52 + bob], [85, 57 + bob]], stipple(0.3));
      // Glowing wicked squinting eyes
      poly([[59, 46 + bob], [71, 49 + bob], [69, 54 + bob], [59, 53 + bob]], K);
      rect(62, 49 + bob, 3, 3, W);
      poly([[85, 46 + bob], [74, 49 + bob], [75, 54 + bob], [85, 53 + bob]], K);
      rect(79, 49 + bob, 3, 3, W);
      // Hooked goblin nose
      poly([[71, 53 + bob], [81, 58 + bob], [71, 61 + bob]], stipple(0.16));
      // Wide mischievous grin with crisp white fangs!
      poly([[57, 62 + bob], [83, 62 + bob], [78, 70 + bob], [61, 69 + bob]], K);
      poly([[60, 62 + bob], [63, 62 + bob], [62, 67 + bob]], W);
      poly([[67, 63 + bob], [70, 63 + bob], [69, 66 + bob]], W);
      poly([[73, 63 + bob], [76, 63 + bob], [75, 66 + bob]], W);
      poly([[78, 62 + bob], [81, 62 + bob], [80, 67 + bob]], W);
    }, K, 2);

    // Patched stitched leather hood cap!
    part(() => {
      poly([
        [45, 48 + bob], [48, 30 + bob], [62, 23 + bob],
        [79, 24 + bob], [90, 34 + bob], [91, 47 + bob],
        [74, 42 + bob], [55, 42 + bob]
      ], (x, y) => {
        if (y < 32 + bob) return stipple(0.32)(x, y);
        return xhatch(4, 1)(x, y);
      });
      // Stitched seam across cap
      curve([[53, 29 + bob], [62, 41 + bob]], W, 1);
      line(56, 33 + bob, 60, 31 + bob, K, 1);
      line(58, 37 + bob, 62, 35 + bob, K, 1);
      // Cap rim fold
      curve([[46, 44 + bob], [68, 39 + bob], [90, 44 + bob]], W, 2);
    }, K, 2);

    // Extended left arm gripping rough wooden bow
    part(() => {
      poly([[74, 77 + bob], [105, 77 + bob], [105, 85 + bob], [74, 86 + bob]], stipple(0.32));
      disc(107, 81 + bob, 4.5, 4.5, stipple(0.24));
    }, K, 2);

    // Gnarled wooden monster bow
    const topT = [90 - Math.round(draw * 3), 26];
    const botT = [90 - Math.round(draw * 3), 130];
    const ctrl = [122, 78];
    const handX = 76 - pull;
    const handY = 81 + bob;

    // Taut bowstring
    part(() => {
      line(topT[0], topT[1] + 2, handX, handY, K, 2);
      line(botT[0], botT[1] - 2, handX, handY, K, 2);
    }, W, 1);

    // Rustic knotty wooden bow shaft
    part(() => {
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const u = i / 18, mu = 1 - u;
        pts.push([mu * mu * topT[0] + 2 * mu * u * ctrl[0] + u * u * botT[0], mu * mu * topT[1] + 2 * mu * u * ctrl[1] + u * u * botT[1]]);
      }
      curve(pts, (x, y) => (x > 106 ? hatch(3, 0, 1, 1)(x, y) : W), 7);
      curve(pts.map(([x, y]) => [x + 2, y]), W, 2);
      rect(102, 74, 8, 14, K);
      line(103, 77, 109, 77, W, 1);
      line(103, 82, 109, 82, W, 1);
    }, K, 2);

    // Notched jagged iron arrow
    const tipX = 132 - pull;
    part(() => {
      line(handX, handY, tipX, handY, K, 3);
      line(handX, handY - 1, tipX - 4, handY - 1, W, 1);
      // Scruffy fletching
      poly([[handX, handY], [handX + 9, handY - 5], [handX + 13, handY - 1]], stipple(0.32));
      poly([[handX, handY], [handX + 9, handY + 5], [handX + 13, handY + 1]], W);
      // Barbed arrowhead
      poly([[tipX - 3, handY - 6], [tipX + 9, handY], [tipX - 3, handY + 6], [tipX + 1, handY]], W);
    }, K, 2);

    // Pulling goblin arm across torso
    part(() => {
      poly([[56, 78 + bob], [71, 78 + bob], [handX + 3, handY + 3], [handX - 2, handY - 3], [54, 84 + bob]], stipple(0.36));
      disc(handX + 1, handY, 4.5, 4, stipple(0.28));
    }, K, 2);

    if (draw > 0.72) star(tipX + 7, handY - 4, Math.round(2 + (draw - 0.72) * 14));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === W ? WHITE : buf[i] === K ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_goblin_archer_mono;
},
function(){
const mon_skeleton_mage_mono = (() => {
  const S = 156, N = S * S;
  const K = 1, W = 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const stipple = (d) => (x, y) => (bayer(x, y) < d ? K : W);
  const hatch = (step, dx, dy, w = 1) => (x, y) => (((((x * dx + y * dy) % step) + step) % step) < w ? K : W);
  const xhatch = (step, w = 1) => (x, y) => {
    const a = ((((x + y) % step) + step) % step) < w;
    const b = ((((x - y) % step) + step) % step) < w;
    return a || b ? K : W;
  };

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= cx + sx; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let y0 = S, y1 = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const sy = clamp(y, y0 + 0.01, y1 - 0.01);
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else disc(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t), y0 = Math.max(2, by0 - t);
    const x1 = Math.min(S - 3, bx1 + t), y1 = Math.min(S - 3, by1 + t);
    if (edge && t > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let dy = -t; dy <= t && !hit; dy++) {
            for (let dx = -t; dx <= t; dx++) {
              if (dx * dx + dy * dy <= t * t + 0.5 && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
            }
          }
          if (hit) buf[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }

  function drawScene(t) {
    const phase = t * Math.PI * 2 / 48;
    const hover = Math.round(Math.sin(phase) * 3.5);
    const sway = Math.round(Math.sin(phase - 0.8) * 4);
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);

    // Tattered flowing hood & ragged mage robe floating slightly
    part(() => {
      poly([
        [44, 72 + hover], [88, 72 + hover], [99, 108 + hover],
        [103 + sway, 127 + hover], [91, 120 + hover], [82 + Math.round(sway * 0.5), 132 + hover],
        [71, 122 + hover], [62 - Math.round(sway * 0.5), 133 + hover], [52, 121 + hover],
        [39 + sway, 130 + hover], [31, 118 + hover], [36, 98 + hover]
      ], (x, y) => {
        const fold = Math.sin((x - 66) * 0.25);
        if (fold > 0.55) return hatch(4, 1, 1, 1)(x, y);
        return xhatch(4, 1)(x, y);
      });
      // Vertical deep robe opening showing crisp bony ribs!
      poly([[55, 76 + hover], [77, 76 + hover], [75, 108 + hover], [57, 108 + hover]], K);
      // Crisp white spine, collarbones & curved ribcage bones!
      line(66, 76 + hover, 66, 105 + hover, W, 3);
      line(58, 79 + hover, 74, 79 + hover, W, 2);
      for (const ry of [84, 90, 96]) {
        curve([[59, ry + hover], [66, ry + 2 + hover], [73, ry + hover]], W, 2.5);
      }
      // Robe worn gold-style cord belt & rim highlights
      curve([[40, 101 + hover], [66, 106 + hover], [93, 101 + hover]], W, 2);
      curve([[46, 78 + hover], [36, 114 + hover]], W, 2);
      curve([[58, 108 + hover], [53, 122 + hover]], K, 2);
      curve([[76, 108 + hover], [84, 123 + hover]], K, 2);
    }, K, 3);

    // Tall ominous tattered cowl/hood framing skull!
    part(() => {
      poly([
        [36, 74 + hover], [31, 48 + hover], [43, 28 + hover],
        [63, 19 + hover], [83, 24 + hover], [97, 42 + hover],
        [99, 72 + hover], [84, 80 + hover], [48, 80 + hover]
      ], (x, y) => {
        if (y < 34 + hover && x < 72) return hatch(4, 1, -1, 1)(x, y);
        return xhatch(4, 1)(x, y);
      });
      // Highlight crease along hood brow
      curve([[35, 50 + hover], [45, 31 + hover], [64, 22 + hover], [82, 27 + hover]], W, 2);
      curve([[39, 72 + hover], [44, 48 + hover]], W, 1);
      // Pitch-black deep interior cavity of hood
      poly([
        [45, 70 + hover], [44, 46 + hover], [55, 34 + hover],
        [75, 34 + hover], [86, 46 + hover], [86, 70 + hover],
        [72, 76 + hover], [58, 76 + hover]
      ], K);
    }, K, 3);

    // Sculpted iconic ivory skull peeking menacingly from hood!
    part(() => {
      disc(66, 52 + hover, 15, 14, (x, y) => (x > 74 && y > 50 + hover ? stipple(0.28)(x, y) : W));
      // Cheekbone & upper jaw teeth block
      poly([[56, 61 + hover], [76, 61 + hover], [74, 71 + hover], [58, 71 + hover]], W);
      // Subtle skull crack suture on forehead
      line(71, 40 + hover, 68, 46 + hover, K, 1);
      line(68, 46 + hover, 72, 48 + hover, K, 1);
      // Deep dark eye sockets with tiny glowing undead pinpoints!
      disc(59, 53 + hover, 4.8, 5.2, K);
      disc(73, 53 + hover, 4.8, 5.2, K);
      if (pulse > 0.25) {
        rect(58, 52 + hover, 2, 2, W);
        rect(72, 52 + hover, 2, 2, W);
      }
      // Inverted triangular nasal cavity
      poly([[66, 57 + hover], [63, 62 + hover], [69, 62 + hover]], K);
      // Crisp individual skeleton teeth slots
      for (const tx of [60, 64, 68, 72]) line(tx, 65 + hover, tx, 70 + hover, K, 1.5);
    }, K, 2);

    // Outstretched left skeleton sleeve & bony hand gesturing
    part(() => {
      poly([[43, 76 + hover], [24, 92 + hover], [20, 108 + hover], [36, 106 + hover], [48, 88 + hover]], xhatch(4, 1));
      curve([[42, 79 + hover], [26, 94 + hover]], W, 2);
      // Bony hand & claws
      disc(25, 106 + hover, 4.5, 4, W);
      line(21, 107 + hover, 16, 110 + hover, W, 2);
      line(23, 110 + hover, 19, 114 + hover, W, 2);
    }, K, 2);

    // Bone staff held aloft on right side!
    const sb = Math.round(Math.sin(phase - 0.5) * 2.5);
    part(() => {
      // Crooked ivory staff shaft
      curve([
        [114, 134], [116, 106], [115, 78 + sb], [117, 56 + sb]
      ], W, 6);
      line(118, 58 + sb, 118, 130, stipple(0.4), 2);
      // Bone joints along shaft
      disc(115, 102 + sb * 0.4, 5, 3, W);
      disc(115, 76 + sb, 5, 3, W);
      // Claw-like bone crown cradle holding the gem!
      curve([[115, 58 + sb], [104, 51 + sb], [102, 37 + sb], [109, 28 + sb]], W, 4);
      curve([[118, 58 + sb], [129, 51 + sb], [131, 37 + sb], [124, 28 + sb]], W, 4);
    }, K, 2);

    // Right skeletal sleeve gripping bone staff
    part(() => {
      poly([[84, 76 + hover], [106, 80 + sb], [112, 92 + sb], [90, 92 + hover]], hatch(4, 1, 1, 1));
      disc(114, 86 + sb, 5, 5, W);
      line(111, 84 + sb, 117, 84 + sb, K, 1);
      line(111, 87 + sb, 117, 87 + sb, K, 1);
    }, K, 2);

    // Floating faceted cursed crystal gem pulsing in staff crown!
    const gx = 117, gy = 36 + sb;
    const gr = 10 + Math.round(pulse * 2);
    part(() => {
      poly([
        [gx, gy - gr - 3], [gx + gr, gy], [gx, gy + gr + 3], [gx - gr, gy]
      ], (x, y) => {
        if (x < gx && y < gy) return W;
        if (x > gx && y > gy) return K;
        return stipple(0.45)(x, y);
      });
      // Facet edges & bright core gleam
      line(gx - gr, gy, gx + gr, gy, K, 1);
      line(gx, gy - gr - 3, gx, gy + gr + 3, K, 1);
      disc(gx - 3, gy - 4, 3, 3, W);
    }, K, 2);

    // Pulsing radiating sparkles & dark magic ring ticks around gem
    const r1 = 4 + Math.round(pulse * 5);
    star(gx + 14, gy - 11, r1);
    star(gx - 15, gy + 10, Math.round(2 + (1 - pulse) * 4));
    if (pulse > 0.55) {
      part(() => {
        line(gx, gy - gr - 12, gx, gy - gr - 7, W, 2);
        line(gx + gr + 7, gy, gx + gr + 12, gy, W, 2);
      }, K, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === W ? WHITE : buf[i] === K ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_skeleton_mage_mono;
},
function(){
const mon_sand_golem_mono = (() => {
  const S = 156, N = S * S;
  const K = 1, W = 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const stipple = (d) => (x, y) => (bayer(x, y) < d ? K : W);

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= cx + sx; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let y0 = S, y1 = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const sy = clamp(y, y0 + 0.01, y1 - 0.01);
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else disc(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t), y0 = Math.max(2, by0 - t);
    const x1 = Math.min(S - 3, bx1 + t), y1 = Math.min(S - 3, by1 + t);
    if (edge && t > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let dy = -t; dy <= t && !hit; dy++) {
            for (let dx = -t; dx <= t; dx++) {
              if (dx * dx + dy * dy <= t * t + 0.5 && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
            }
          }
          if (hit) buf[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // Carved bevelled sandstone block with weathered grain & cracks!
  function stoneBlock(x, y, w, h, bevel = 4, shadeBias = 0) {
    part(() => {
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const rx = x + i, ry = y + j;
          const n = hash2(i >> 1, j >> 1);
          let dens = 0.16 + shadeBias + (i / w) * 0.24 + (j / h) * 0.26;
          // Crisp sandstone stratification horizontal grain bands
          if (j % 7 === 0 && i > 4 && i < w - 4) dens += 0.18;
          // Bright top-left sunlit bevel edge
          if (j < bevel || i < bevel - 1) dens = n > 0.72 ? 0.18 : 0.0;
          // Deep shaded right-bottom stone bevel
          else if (j >= h - bevel || i >= w - bevel) dens = 0.56 + (j >= h - 2 || i >= w - 2 ? 0.25 : 0);
          // Occasional tiny sand pit specks
          if (n > 0.91 && j >= bevel && j < h - bevel) dens += 0.45;
          px(rx, ry, bayer(rx, ry) < clamp(dens, 0, 0.94) ? K : W);
        }
      }
      // Subtle bevel miter lines
      line(x, y, x + bevel, y + bevel, K, 1);
      line(x + w - 1, y, x + w - bevel, y + bevel, K, 1);
      line(x, y + h - 1, x + bevel, y + h - bevel, K, 1);
      line(x + w - 1, y + h - 1, x + w - bevel, y + h - bevel, K, 1);
    }, K, 2);
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }

  function drawScene(t) {
    const phase = t * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(phase) * 2.5);
    const armL = Math.round(Math.sin(phase) * 5);
    const armR = Math.round(-Math.sin(phase) * 5);
    const runeGlow = 0.5 + 0.5 * Math.sin(phase * 2);

    // Floating dust shadow below golem
    part(() => {
      for (let y = 131; y <= 137; y++) {
        for (let x = 36; x <= 120; x++) {
          const u = (x - 78) / 42, v = (y - 134) / 3.5;
          if (u * u + v * v <= 1 && bayer(x, y) < 0.36 * (1 - u * u)) px(x, y, K);
        }
      }
    }, 0, 0);

    // Heavy stone pillar legs & feet
    stoneBlock(50, 108, 22, 26, 3, 0.08);
    stoneBlock(84, 108, 22, 26, 3, 0.14);
    part(() => {
      // Masonry crack on left knee
      line(56, 114, 62, 120, K, 1.5);
      line(62, 120, 58, 126, K, 1);
      line(96, 118, 90, 124, K, 1.5);
    }, 0, 0);

    // Pelvis / waist keystone block
    stoneBlock(56, 94 + bob, 44, 15, 3, 0.12);
    // Ancient waist band notches
    part(() => {
      for (const nx of [62, 72, 82, 92]) rect(nx, 99 + bob, 4, 5, K);
    }, 0, 0);

    // Massive carved sandstone torso chest block
    stoneBlock(48, 49 + bob, 60, 47, 5, 0.02);
    part(() => {
      // Weathered masonry fractures across chest corners
      line(54, 56 + bob, 61, 63 + bob, K, 1.5);
      line(61, 63 + bob, 57, 68 + bob, K, 1);
      line(98, 79 + bob, 92, 86 + bob, K, 1.5);
      // Recessed ancient frame framing the glowing chest core rune!
      poly([[78, 56 + bob], [96, 73 + bob], [78, 90 + bob], [60, 73 + bob]], K);
      // Glowing pulsing ancient diamond rune core!
      poly([[78, 59 + bob], [92, 73 + bob], [78, 87 + bob], [64, 73 + bob]], (x, y) => {
        const d = Math.abs(x - 78) + Math.abs(y - (73 + bob));
        if (d < 6 + runeGlow * 5) return W;
        return stipple(0.45 - runeGlow * 0.25)(x, y);
      });
      // Ancient inner rune cross glyph
      line(78, 63 + bob, 78, 83 + bob, K, 1.5);
      line(69, 73 + bob, 87, 73 + bob, K, 1.5);
      disc(78, 73 + bob, 3.2 + runeGlow * 1.2, 3.2 + runeGlow * 1.2, W);
    }, 0, 0);

    // Blocky sandstone head with ancient carved brow & glowing eyes
    stoneBlock(58, 22 + bob, 40, 26, 4, -0.02);
    // Tiny stone crest battlements on head top!
    stoneBlock(63, 17 + bob, 9, 6, 2, 0);
    stoneBlock(84, 17 + bob, 9, 6, 2, 0);
    part(() => {
      // Recessed carved eye visor slit
      rect(63, 32 + bob, 30, 8, K);
      // Piercing glowing rune eyes!
      rect(67, 34 + bob, 7, 4, W);
      rect(82, 34 + bob, 7, 4, W);
      if (runeGlow > 0.65) {
        px(70, 33 + bob, W);
        px(85, 33 + bob, W);
      }
      // Weathered nose ridge & mouth groove
      line(78, 29 + bob, 78, 32 + bob, K, 1);
      line(71, 43 + bob, 85, 43 + bob, K, 1.5);
    }, 0, 0);

    // Massive floating boulder shoulder pauldrons & heavy stone fists!
    // Left arm
    stoneBlock(22, 47 + bob + Math.round(armL * 0.5), 24, 24, 4, 0.0);
    stoneBlock(19, 76 + bob + armL, 26, 29, 4, 0.06);
    part(() => {
      // Cracked knuckle lines on giant stone fist
      line(24, 96 + bob + armL, 40, 96 + bob + armL, K, 2);
      line(29, 96 + bob + armL, 29, 103 + bob + armL, K, 1.5);
      line(35, 96 + bob + armL, 35, 103 + bob + armL, K, 1.5);
    }, 0, 0);

    // Right arm
    stoneBlock(110, 47 + bob + Math.round(armR * 0.5), 24, 24, 4, 0.1);
    stoneBlock(111, 76 + bob + armR, 26, 29, 4, 0.14);
    part(() => {
      line(116, 96 + bob + armR, 132, 96 + bob + armR, K, 2);
      line(121, 96 + bob + armR, 121, 103 + bob + armR, K, 1.5);
      line(127, 96 + bob + armR, 127, 103 + bob + armR, K, 1.5);
    }, 0, 0);

    // Falling square sand grains trickling off wrists & waist gaps!
    for (let i = 0; i < 6; i++) {
      const f = (t + i * 8) % 48;
      const sx = [29, 39, 118, 127, 65, 91][i] + Math.round(Math.sin(f * 0.4 + i) * 2);
      const sy = [106, 73, 106, 73, 109, 109][i] + Math.round(f * 0.65);
      if (sy < 134) {
        part(() => {
          const sz = f < 28 ? 3 : 2;
          rect(sx, sy, sz, sz, i % 2 === 0 ? W : stipple(0.45));
        }, K, 1);
      }
    }

    if (runeGlow > 0.62) {
      star(78, 73 + bob, Math.round(3 + (runeGlow - 0.62) * 11));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === W ? WHITE : buf[i] === K ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_sand_golem_mono;
},
function(){
const mon_poison_spider_mono = (() => {
  const S = 156, N = S * S;
  const K = 1, W = 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hatch = (step, dx, dy, w = 1) => (x, y) => (((((x * dx + y * dy) % step) + step) % step) < w ? K : W);

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= cx + sx; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let y0 = S, y1 = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const sy = clamp(y, y0 + 0.01, y1 - 0.01);
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else disc(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t), y0 = Math.max(2, by0 - t);
    const x1 = Math.min(S - 3, bx1 + t), y1 = Math.min(S - 3, by1 + t);
    if (edge && t > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let dy = -t; dy <= t && !hit; dy++) {
            for (let dx = -t; dx <= t; dx++) {
              if (dx * dx + dy * dy <= t * t + 0.5 && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
            }
          }
          if (hit) buf[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }

  function spiderLeg(pts) {
    part(() => {
      curve([pts[0], pts[1]], (x, y) => (bayer(x, y) < 0.72 ? K : W), 8);
      line(pts[0][0], pts[0][1] - 1, pts[1][0], pts[1][1] - 2, W, 2);
      curve([pts[1], pts[2]], (x, y) => (bayer(x, y) < 0.8 ? K : W), 6);
      line(pts[1][0], pts[1][1] - 1, pts[2][0], pts[2][1], W, 1);
      // Tapered spiky tarsus claw tip
      line(pts[2][0], pts[2][1], pts[3][0], pts[3][1], K, 3);
      // Joint knuckle ring highlights
      disc(pts[1][0], pts[1][1], 3.5, 3.5, hatch(3, 1, 1, 1));
      px(pts[1][0] - 1, pts[1][1] - 1, W);
      disc(pts[2][0], pts[2][1], 2.5, 2.5, W);
    }, K, 2);
  }

  function drawScene(t) {
    const phase = t * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(phase * 2) * 2.5);
    const sk = (i) => Math.round(Math.sin(phase * 4 + i * 1.45) * 4);
    const cx = 78;

    // 4 Rear-to-front articulated legs on LEFT side
    spiderLeg([[52, 72 + bob], [31, 46 + bob + sk(0)], [18, 68 + sk(0)], [14, 92]]);
    spiderLeg([[50, 78 + bob], [24, 62 + bob + sk(1)], [14, 86 + sk(1)], [15, 112]]);
    spiderLeg([[52, 86 + bob], [28, 78 + bob + sk(2)], [21, 102 + sk(2)], [27, 126]]);
    spiderLeg([[57, 94 + bob], [37, 96 + bob + sk(3)], [34, 116 + sk(3)], [44, 134]]);

    // 4 Rear-to-front articulated legs on RIGHT side (alternating gait!)
    spiderLeg([[104, 72 + bob], [125, 46 + bob + sk(2)], [138, 68 + sk(2)], [142, 92]]);
    spiderLeg([[106, 78 + bob], [132, 62 + bob + sk(3)], [142, 86 + sk(3)], [141, 112]]);
    spiderLeg([[104, 86 + bob], [128, 78 + bob + sk(0)], [135, 102 + sk(0)], [129, 126]]);
    spiderLeg([[99, 94 + bob], [119, 96 + bob + sk(1)], [122, 116 + sk(1)], [112, 134]]);

    // Huge menacing bulbous poison spider abdomen in back!
    const ay = 57 + bob;
    part(() => {
      disc(cx, ay, 36, 33, (x, y) => {
        const u = (x - cx) / 36, v = (y - ay) / 33;
        const r2 = u * u + v * v;
        if (u < -0.15 && v < -0.1 && r2 > 0.3 && r2 < 0.72) return W;
        return bayer(x, y) < clamp(0.68 + v * 0.25 + u * 0.16, 0.35, 0.96) ? K : W;
      });
      // Bold luminous poison warning emblem (classic chevron/diamond skull markings!)
      poly([[cx, ay - 22], [cx + 12, ay - 6], [cx, ay - 1], [cx - 12, ay - 6]], W);
      line(cx, ay - 18, cx, ay - 5, K, 2);
      poly([[cx - 16, ay + 6], [cx - 8, ay - 2], [cx - 5, ay + 10]], W);
      poly([[cx + 16, ay + 6], [cx + 8, ay - 2], [cx + 5, ay + 10]], W);
      disc(cx, ay + 12, 5, 4, W);
      // Engraved carapace highlight streak
      curve([[cx - 26, ay - 12], [cx - 17, ay - 24]], W, 3);
    }, K, 3);

    // Glossy cephalothorax head shield!
    const hy = 86 + bob;
    part(() => {
      disc(cx, hy, 25, 20, (x, y) => {
        const u = (x - cx) / 25, v = (y - hy) / 20;
        if (v < -0.45 && u < 0.2) return bayer(x, y) < 0.45 ? K : W;
        return bayer(x, y) < 0.88 ? K : W;
      });
      // Creepy gleaming cluster of 6 spider eyes (pure bright white glints!)
      disc(cx - 13, hy + 1, 3.5, 3.8, W);
      px(cx - 14, hy, K);
      disc(cx + 13, hy + 1, 3.5, 3.8, W);
      px(cx + 12, hy, K);

      disc(cx - 6, hy + 3, 5, 5.5, W);
      disc(cx - 5, hy + 4, 2, 2.2, K);
      disc(cx + 6, hy + 3, 5, 5.5, W);
      disc(cx + 5, hy + 4, 2, 2.2, K);

      disc(cx - 10, hy - 6, 2.2, 2.2, W);
      disc(cx + 10, hy - 6, 2.2, 2.2, W);
    }, K, 3);

    // Curved menacing venom fangs protruding downwards!
    part(() => {
      poly([[cx - 13, hy + 12], [cx - 16, hy + 28], [cx - 7, hy + 21], [cx - 5, hy + 13]], W);
      line(cx - 13, hy + 14, cx - 15, hy + 26, K, 1);
      poly([[cx + 13, hy + 12], [cx + 16, hy + 28], [cx + 7, hy + 21], [cx + 5, hy + 13]], W);
      line(cx + 13, hy + 14, cx + 15, hy + 26, K, 1);
    }, K, 2);

    // Glistening venom droplets forming and dripping off the fangs!
    const d1 = (t % 24) / 24;
    if (d1 < 0.82) {
      const dy = hy + 28 + d1 * d1 * 24;
      part(() => {
        disc(cx - 15, dy, 3.2 - d1 * 0.8, 4 - d1 * 0.8, W);
        px(cx - 14, dy + 1, K);
      }, K, 1);
    }
    const d2 = ((t + 12) % 24) / 24;
    if (d2 < 0.82) {
      const dy = hy + 28 + d2 * d2 * 24;
      part(() => {
        disc(cx + 15, dy, 3.2 - d2 * 0.8, 4 - d2 * 0.8, W);
        px(cx + 14, dy + 1, K);
      }, K, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === W ? WHITE : buf[i] === K ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_poison_spider_mono;
},
function(){
const mon_frost_spirit_mono = (() => {
  const S = 156, N = S * S;
  const K = 1, W = 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const stipple = (d) => (x, y) => (bayer(x, y) < d ? K : W);
  const hatch = (step, dx, dy, w = 1) => (x, y) => (((((x * dx + y * dy) % step) + step) % step) < w ? K : W);

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= cx + sx; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let y0 = S, y1 = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const sy = clamp(y, y0 + 0.01, y1 - 0.01);
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else disc(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t), y0 = Math.max(2, by0 - t);
    const x1 = Math.min(S - 3, bx1 + t), y1 = Math.min(S - 3, by1 + t);
    if (edge && t > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let dy = -t; dy <= t && !hit; dy++) {
            for (let dx = -t; dx <= t; dx++) {
              if (dx * dx + dy * dy <= t * t + 0.5 && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
            }
          }
          if (hit) buf[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function snowflake(cx, cy, r, rot) {
    part(() => {
      for (let i = 0; i < 6; i++) {
        const a = rot + i * Math.PI / 3;
        const ex = cx + Math.cos(a) * r, ey = cy + Math.sin(a) * r;
        line(cx, cy, ex, ey, W, 2);
        const mx = cx + Math.cos(a) * r * 0.58, my = cy + Math.sin(a) * r * 0.58;
        line(mx, my, mx + Math.cos(a + 0.9) * r * 0.34, my + Math.sin(a + 0.9) * r * 0.34, W, 1);
        line(mx, my, mx + Math.cos(a - 0.9) * r * 0.34, my + Math.sin(a - 0.9) * r * 0.34, W, 1);
      }
      disc(cx, cy, 2, 2, W);
    }, K, 1);
  }

  function drawScene(t) {
    const phase = t * Math.PI * 2 / 48;
    const hover = Math.round(Math.sin(phase) * 4);
    const sway = Math.round(Math.sin(phase - 0.6) * 6);
    const cx = 78;

    // Cascading long flowing spirit hair locks behind shoulders!
    part(() => {
      poly([
        [cx - 21, 39 + hover], [cx - 32 + Math.round(sway * 0.3), 66 + hover],
        [cx - 38 + Math.round(sway * 0.6), 92 + hover], [cx - 24 + Math.round(sway * 0.4), 86 + hover],
        [cx + 24 + Math.round(sway * 0.4), 86 + hover], [cx + 38 + Math.round(sway * 0.6), 92 + hover],
        [cx + 32 + Math.round(sway * 0.3), 66 + hover], [cx + 21, 39 + hover]
      ], (x, y) => (x < cx - 10 ? stipple(0.18)(x, y) : hatch(4, 1, -1, 1)(x, y)));
      curve([[cx - 22, 48 + hover], [cx - 32 + sway * 0.3, 82 + hover]], W, 2);
      curve([[cx + 22, 48 + hover], [cx + 32 + sway * 0.3, 82 + hover]], W, 1);
    }, K, 2);

    // Graceful floating wispy S-curved spirit gown & tail (no chunky cocoon!)
    part(() => {
      poly([
        [cx - 17, 72 + hover], [cx + 17, 72 + hover],
        [cx + 25, 96 + hover], [cx + 18 + Math.round(sway * 0.6), 114 + hover],
        [cx + 24 + sway, 132 + hover], [cx + 8 + Math.round(sway * 0.7), 124 + hover],
        [cx - 4 + sway, 134 + hover], [cx - 12 + Math.round(sway * 0.4), 118 + hover],
        [cx - 25, 98 + hover]
      ], (x, y) => {
        const ny = (y - (72 + hover)) / 62;
        if (x < cx - 4 && ny < 0.55) return W;
        return bayer(x, y) < clamp(0.1 + ny * 0.36 + (x - cx + 18) / 60 * 0.14, 0, 0.54) ? K : W;
      });
      // Delicate layered icy skirt folds & highlight edge
      curve([[cx - 16, 76 + hover], [cx - 20, 102 + hover]], W, 2);
      curve([[cx - 8, 96 + hover], [cx - 3 + sway * 0.6, 128 + hover]], K, 1.5);
      curve([[cx + 8, 95 + hover], [cx + 16 + sway * 0.7, 123 + hover]], K, 1.5);
      // Scalloped translucent shoulder cape collar
      poly([
        [cx - 26, 74 + hover], [cx + 26, 74 + hover],
        [cx + 18, 88 + hover], [cx + 8, 83 + hover],
        [cx, 91 + hover], [cx - 8, 83 + hover], [cx - 18, 88 + hover]
      ], stipple(0.2));
      // Glowing diamond ice clasp at throat
      poly([[cx, 74 + hover], [cx + 5, 81 + hover], [cx, 88 + hover], [cx - 5, 81 + hover]], W);
      line(cx, 76 + hover, cx, 86 + hover, K, 1);
    }, K, 2);

    // Delicate gesturing ethereal sleeves & tiny hands reaching toward snowflakes!
    part(() => {
      poly([[cx - 18, 74 + hover], [cx - 39, 68 + hover - Math.round(sway * 0.3)], [cx - 35, 81 + hover], [cx - 19, 86 + hover]], stipple(0.14));
      disc(cx - 41, 71 + hover - Math.round(sway * 0.3), 4, 3.5, W);
      poly([[cx + 18, 74 + hover], [cx + 39, 68 + hover + Math.round(sway * 0.3)], [cx + 35, 81 + hover], [cx + 19, 86 + hover]], stipple(0.24));
      disc(cx + 41, 71 + hover + Math.round(sway * 0.3), 4, 3.5, W);
    }, K, 2);

    // Serene ethereal face & parted ice bangs
    part(() => {
      disc(cx, 53 + hover, 17, 16, (x, y) => (x < cx - 7 && y > 54 + hover ? stipple(0.12)(x, y) : W));
      disc(cx - 7, 54 + hover, 3.2, 4.2, K);
      rect(cx - 8, 51 + hover, 2, 2, W);
      disc(cx + 7, 54 + hover, 3.2, 4.2, K);
      rect(cx + 6, 51 + hover, 2, 2, W);
      disc(cx - 12, 59 + hover, 2.5, 1.5, stipple(0.3));
      disc(cx + 12, 59 + hover, 2.5, 1.5, stipple(0.3));
      curve([[cx - 4, 61 + hover], [cx, 64 + hover], [cx + 4, 61 + hover]], K, 1.5);
      poly([
        [cx - 19, 50 + hover], [cx - 18, 34 + hover], [cx, 28 + hover],
        [cx + 18, 34 + hover], [cx + 19, 50 + hover],
        [cx + 9, 41 + hover], [cx, 47 + hover], [cx - 9, 41 + hover]
      ], stipple(0.26));
      curve([[cx - 13, 35 + hover], [cx, 30 + hover], [cx + 13, 35 + hover]], W, 2);
    }, K, 2);

    // Shimmering jagged ice crystal crown!
    part(() => {
      poly([
        [cx - 21, 36 + hover], [cx - 19, 20 + hover], [cx - 9, 29 + hover],
        [cx, 12 + hover], [cx + 9, 29 + hover], [cx + 19, 20 + hover], [cx + 21, 36 + hover]
      ], (x, y) => (x < cx - 1 || y < 22 + hover ? W : stipple(0.3)(x, y)));
      line(cx, 14 + hover, cx, 35 + hover, K, 1);
      line(cx - 17, 23 + hover, cx - 12, 35 + hover, K, 1);
      line(cx + 17, 23 + hover, cx + 12, 35 + hover, K, 1);
      curve([[cx - 20, 35 + hover], [cx, 32 + hover], [cx + 20, 35 + hover]], K, 2);
      disc(cx, 28 + hover, 2.5, 3, W);
    }, K, 2);

    // Orbiting spinning hexagonal snowflakes!
    snowflake(cx - 48 + Math.round(Math.cos(phase) * 5), 62 + Math.round(Math.sin(phase) * 14), 12, phase);
    snowflake(cx + 48 + Math.round(Math.cos(phase + Math.PI) * 5), 58 + Math.round(Math.sin(phase + Math.PI) * 14), 11, -phase);
    snowflake(cx + Math.round(Math.sin(phase * 2) * 32), 114 + Math.round(Math.cos(phase * 2) * 6), 7, phase * 1.5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === W ? WHITE : buf[i] === K ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_frost_spirit_mono;
},
function(){
const mon_baby_dragon_blue_mono = (() => {
  const S = 156, N = S * S;
  const K = 1, W = 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const stipple = (d) => (x, y) => (bayer(x, y) < d ? K : W);
  const hatch = (step, dx, dy, w = 1) => (x, y) => (((((x * dx + y * dy) % step) + step) % step) < w ? K : W);

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= cx + sx; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let y0 = S, y1 = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const sy = clamp(y, y0 + 0.01, y1 - 0.01);
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else disc(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t), y0 = Math.max(2, by0 - t);
    const x1 = Math.min(S - 3, bx1 + t), y1 = Math.min(S - 3, by1 + t);
    if (edge && t > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let dy = -t; dy <= t && !hit; dy++) {
            for (let dx = -t; dx <= t; dx++) {
              if (dx * dx + dy * dy <= t * t + 0.5 && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
            }
          }
          if (hit) buf[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }

  function drawScene(t) {
    const phase = t * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(phase) * 2.5);
    const flap = Math.round(Math.sin(phase * 2) * 11);
    const tailWag = Math.round(Math.sin(phase) * 5);

    // Back wing behind body
    part(() => {
      poly([
        [63, 73 + bob], [51, 47 + bob + Math.round(flap * 0.7)],
        [70, 56 + bob + Math.round(flap * 0.4)], [76, 72 + bob]
      ], stipple(0.45));
      line(63, 71 + bob, 53, 50 + bob + Math.round(flap * 0.7), W, 1);
    }, K, 2);

    // Curling wagging dragon tail with frosty tip fin!
    part(() => {
      poly([
        [61, 107 + bob], [42, 114 + bob], [28, 106 + bob + tailWag],
        [20, 92 + bob + tailWag], [30, 97 + bob + tailWag],
        [36, 105 + bob + tailWag * 0.5], [48, 102 + bob], [62, 95 + bob]
      ], (x, y) => {
        if (y < 103 + bob + tailWag * 0.5) return stipple(0.18)(x, y);
        return stipple(0.44)(x, y);
      });
      // Little ice spine fins along tail ridge
      poly([[42, 102 + bob], [39, 95 + bob + tailWag * 0.4], [46, 100 + bob]], W);
      poly([[31, 104 + bob + tailWag], [24, 99 + bob + tailWag], [33, 98 + bob + tailWag]], W);
    }, K, 2);

    // Back foot tucked softly
    part(() => {
      disc(93, 128, 9, 5, stipple(0.32));
      line(99, 127, 102, 131, K, 1.5);
    }, K, 2);

    // Plump adorable baby dragon body with bright white ribbed belly plates!
    part(() => {
      disc(79, 96 + bob, 24, 29, (x, y) => {
        const u = (x - 79) / 24, v = (y - (96 + bob)) / 29;
        // Stippled blue dragon scales texture on back & sides
        if (u < -0.25 && v < 0.2) return stipple(0.18)(x, y);
        return bayer(x, y) < clamp(0.28 + v * 0.24 - u * 0.14, 0.12, 0.55) ? K : W;
      });
      // Crisp bright white ribbed belly armor plates facing right-front!
      poly([
        [77, 74 + bob], [96, 78 + bob], [102, 98 + bob], [97, 118 + bob], [79, 118 + bob], [73, 98 + bob]
      ], W);
      for (const ry of [84, 92, 100, 108]) {
        curve([[75, ry + bob], [88, ry + 2 + bob], [99, ry + bob]], K, 1.5);
      }
      // Subtle RPG-ink dragon scale crescent marks on flank!
      for (const [sx, sy] of [[65, 86], [62, 95], [68, 103], [63, 112]]) {
        curve([[sx, sy + bob], [sx + 4, sy + 2 + bob], [sx + 2, sy + 5 + bob]], K, 1);
      }
    }, K, 2);

    // Sturdy sitting hind leg & tiny clawed foreleg
    part(() => {
      disc(74, 121 + bob * 0.4, 12, 11, stipple(0.28));
      poly([[68, 124], [88, 124], [91, 134], [65, 134]], stipple(0.22));
      // White dragon toe claws!
      poly([[84, 129], [91, 133], [84, 134]], W);
      poly([[78, 130], [83, 134], [77, 134]], W);
    }, K, 2);
    part(() => {
      poly([[84, 86 + bob], [104, 91 + bob], [106, 98 + bob], [87, 96 + bob]], stipple(0.22));
      disc(105, 95 + bob, 4, 4, W);
    }, K, 2);

    // Flapping ribbed bat-like dragon wing (front focal detail like approved.png!)
    part(() => {
      const wtX = 24, wtY = 44 + bob + flap;
      const wmX = 41, wmY = 69 + bob + Math.round(flap * 0.55);
      poly([
        [66, 79 + bob],
        [49, 53 + bob + Math.round(flap * 0.65)],
        [wtX, wtY],
        [wmX, wmY],
        [41, 86 + bob + Math.round(flap * 0.3)],
        [56, 87 + bob],
        [67, 89 + bob]
      ], (x, y) => {
        if (y < 60 + bob + flap * 0.6) return stipple(0.14)(x, y);
        return hatch(4, 1, -1, 1)(x, y);
      });
      // Thick leading wing bone ridge highlight!
      curve([[65, 78 + bob], [48, 53 + bob + flap * 0.65], [wtX + 2, wtY + 2]], W, 3);
      // Wing finger ribs radiating cleanly
      line(48, 54 + bob + flap * 0.65, wmX, wmY, K, 2);
      line(48, 54 + bob + flap * 0.65, 45, 84 + bob + flap * 0.3, K, 2);
      line(49, 56 + bob + flap * 0.65, 58, 86 + bob, K, 1.5);
    }, K, 2);

    // Cute sculpted dragon head with ivory horns & crest spines!
    part(() => {
      // Back & front curved ivory horns
      poly([[63, 35 + bob], [50, 17 + bob], [66, 26 + bob]], W);
      line(53, 21 + bob, 63, 31 + bob, stipple(0.45), 2);
      poly([[78, 33 + bob], [82, 16 + bob], [89, 31 + bob]], W);
      line(83, 19 + bob, 86, 30 + bob, stipple(0.45), 2);

      // Tiny neck crest spines
      poly([[59, 44 + bob], [52, 41 + bob], [58, 50 + bob]], W);
      poly([[59, 56 + bob], [52, 55 + bob], [59, 63 + bob]], W);
      poly([[61, 68 + bob], [55, 69 + bob], [62, 74 + bob]], W);

      // Dragon skull & rounded snout facing right
      poly([
        [60, 52 + bob], [59, 36 + bob], [73, 27 + bob],
        [93, 29 + bob], [104, 41 + bob], [115, 45 + bob],
        [116, 56 + bob], [103, 62 + bob], [88, 68 + bob],
        [69, 69 + bob], [60, 62 + bob]
      ], (x, y) => {
        if (y < 43 + bob && x < 92) return stipple(0.14)(x, y);
        return stipple(0.28)(x, y);
      });
      // Sunlit brow highlight
      curve([[64, 34 + bob], [78, 29 + bob], [93, 32 + bob]], W, 2);
      // Lower jaw & cheerful cute nostril
      curve([[95, 58 + bob], [112, 55 + bob]], K, 2);
      disc(110, 49 + bob, 1.8, 1.5, K);
      // Bright sparkling expressive dragon eye!
      disc(90, 45 + bob, 5.5, 6.2, K);
      disc(88, 43 + bob, 2.2, 2.4, W);
      px(92, 48 + bob, W);
      // Cute fierce brow ridge
      line(83, 39 + bob, 96, 41 + bob, K, 2);
      // White cheek plate glint
      curve([[69, 58 + bob], [80, 62 + bob]], W, 2);
    }, K, 2);

    // Puffing crisp frosty crystal breath bursts from snout!
    for (let i = 0; i < 4; i++) {
      const f = (t + i * 12) % 48;
      if (f > 36) continue;
      const u = f / 36;
      const bx = 120 + u * 21;
      const by = 52 + bob + Math.sin(u * 4.5 + i) * 5 - u * 5;
      const br = Math.round(2.5 + Math.sin(u * Math.PI) * 3.8);
      if (bx < 146) {
        part(() => {
          if (i % 2 === 0) {
            poly([[bx, by - br], [bx + br, by], [bx, by + br], [bx - br, by]], W);
          } else {
            for (let k = -br; k <= br; k++) { px(bx + k, by, W); px(bx, by + k, W); }
            rect(bx - 1, by - 1, 3, 3, W);
          }
        }, K, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === W ? WHITE : buf[i] === K ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_baby_dragon_blue_mono;
},
function(){
const mon_treasure_ghost_mono = (() => {
  const S = 156, N = S * S;
  const K = 1, W = 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const stipple = (d) => (x, y) => (bayer(x, y) < d ? K : W);
  const hatch = (step, dx, dy, w = 1) => (x, y) => (((((x * dx + y * dy) % step) + step) % step) < w ? K : W);

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= cx + sx; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let y0 = S, y1 = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const sy = clamp(y, y0 + 0.01, y1 - 0.01);
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else disc(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t), y0 = Math.max(2, by0 - t);
    const x1 = Math.min(S - 3, bx1 + t), y1 = Math.min(S - 3, by1 + t);
    if (edge && t > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let dy = -t; dy <= t && !hit; dy++) {
            for (let dx = -t; dx <= t; dx++) {
              if (dx * dx + dy * dy <= t * t + 0.5 && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
            }
          }
          if (hit) buf[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }
  // Engraved 1-bit gold coin with raised bevel rim & side thickness!
  function coin(cx, cy, rx, ry, thick = 4) {
    const ery = Math.max(3.6, ry * 0.72);
    part(() => {
      // Lower cylindrical milled edge with crisp dark ridges
      disc(cx, cy + thick, rx, ery, K);
      poly([[cx - rx, cy], [cx + rx, cy], [cx + rx, cy + thick], [cx - rx, cy + thick]], (x, y) => (x > cx + 2 ? K : ((x & 3) === 0 ? K : stipple(0.45)(x, y))));
      // Upper shiny flat gold coin face
      disc(cx, cy, rx, ery, (x, y) => {
        const dx = (x - cx) / rx, dy = (y - cy) / ery;
        const d2 = dx * dx + dy * dy;
        if (d2 > 0.68) return K;
        if (dx + dy < -0.05) return W;
        return stipple(0.22)(x, y);
      });
      // Crisp stamped inner circle & slot highlight
      line(cx - 2, cy, cx + 2, cy, K, 1);
      line(cx - Math.round(rx * 0.45), cy - 1, cx - 1, cy - Math.round(ery * 0.45), W, 1);
    }, K, 1);
  }

  // Deterministic heap of engraved treasure coins
  const coins = [
    [46, 98, 10, 6], [112, 99, 10, 6], [62, 94, 10, 6], [96, 94, 10, 6],
    [34, 109, 11, 6.5], [122, 108, 11, 6.5], [53, 107, 11, 6.5], [103, 106, 11, 6.5],
    [79, 104, 11, 6.5], [27, 121, 11, 6.5], [129, 121, 11, 6.5], [46, 118, 11, 6.5],
    [68, 116, 11, 6.5], [90, 116, 11, 6.5], [112, 119, 11, 6.5],
    [38, 129, 11, 6], [60, 129, 11, 6], [82, 129, 11, 6], [104, 129, 11, 6], [121, 129, 10, 6]
  ];

  function drawScene(t) {
    const phase = t * Math.PI * 2 / 48;
    const hover = Math.round(Math.sin(phase) * 5);
    const wave = Math.round(Math.sin(phase - 0.7) * 3);
    const cx = 78;

    // Back coin mound silhouette shadow
    part(() => {
      poly([[22, 128], [40, 96], [78, 88], [116, 96], [134, 128]], stipple(0.75));
    }, K, 2);

    // Cheeky floating sheet ghost emerging cheerfully from the gold heap!
    part(() => {
      // Smooth rounded ghost crown & waving arms
      const pts = [
        [cx - 32, 92 + hover],
        [cx - 36, 70 + hover],
        [cx - 33, 45 + hover],
        [cx - 21, 27 + hover],
        [cx, 22 + hover],
        [cx + 21, 27 + hover],
        [cx + 33, 45 + hover],
        [cx + 36, 70 + hover],
        [cx + 32, 92 + hover],
        [cx + 22, 99 + hover],
        [cx + 12, 92 + hover],
        [cx, 101 + hover],
        [cx - 12, 92 + hover],
        [cx - 22, 99 + hover]
      ];
      poly(pts, (x, y) => {
        // Pure crisp luminous sheet white with subtle curved ink stipple on right/lower folds!
        const dx = (x - cx) / 36;
        const dy = (y - (56 + hover)) / 42;
        if (dx > 0.35 && dy > -0.25) return stipple(clamp((dx - 0.3) * 0.45, 0.08, 0.32))(x, y);
        if (dy > 0.58) return stipple(0.16)(x, y);
        return W;
      });
      // Cute waving side ghost flippers!
      poly([
        [cx - 32, 64 + hover], [cx - 48, 56 + hover - wave],
        [cx - 44, 70 + hover - wave], [cx - 30, 74 + hover]
      ], W);
      poly([
        [cx + 32, 64 + hover], [cx + 48, 56 + hover + wave],
        [cx + 44, 70 + hover + wave], [cx + 30, 74 + hover]
      ], stipple(0.12));

      // Crisp specular highlight arc on crown top-left
      curve([[cx - 24, 42 + hover], [cx - 14, 30 + hover]], W, 3);
      // Expressive mischievous dark eyes with bright glints!
      disc(cx - 12, 50 + hover, 5.5, 6.8, K);
      rect(cx - 14, 46 + hover, 3, 3, W);
      disc(cx + 12, 50 + hover, 5.5, 6.8, K);
      rect(cx + 10, 46 + hover, 3, 3, W);
      // Playful cheeky rosy stipple cheeks
      disc(cx - 22, 57 + hover, 4, 2.2, stipple(0.36));
      disc(cx + 22, 57 + hover, 4, 2.2, stipple(0.36));
      // Huge wide mischievous grin!
      poly([
        [cx - 18, 61 + hover], [cx + 18, 61 + hover],
        [cx + 13, 74 + hover], [cx, 78 + hover], [cx - 13, 74 + hover]
      ], K);
      // Tiny cute ghost fang peek inside grin!
      poly([[cx - 11, 61 + hover], [cx - 7, 61 + hover], [cx - 9, 66 + hover]], W);
      poly([[cx + 11, 61 + hover], [cx + 7, 61 + hover], [cx + 9, 66 + hover]], W);
    }, K, 3);

    // Dense engraved foreground mound of glittering gold coins!
    for (const [cx0, cy0, rx, ry] of coins) {
      coin(cx0, cy0, rx, ry, 4);
    }

    // Sparkling faceted ruby-style treasure jewel perched right in the coins!
    part(() => {
      const jx = 113, jy = 104;
      poly([[jx, jy - 9], [jx + 9, jy - 2], [jx + 6, jy + 7], [jx - 6, jy + 7], [jx - 9, jy - 2]], (x, y) => {
        if (x < jx && y < jy) return W;
        return stipple(0.5)(x, y);
      });
      line(jx - 9, jy - 2, jx + 9, jy - 2, K, 1);
      line(jx, jy - 9, jx, jy + 7, K, 1);
      disc(jx - 3, jy - 3, 2, 2, W);
    }, K, 2);

    // Sparkling star bursts flashing randomly over the treasure pile!
    const g1 = Math.max(0, Math.sin(phase * 2));
    if (g1 > 0.25) star(116, 94, Math.round(2 + (g1 - 0.25) * 8));
    const g2 = Math.max(0, Math.sin(phase * 2 + 2.1));
    if (g2 > 0.3) star(41, 108, Math.round(2 + (g2 - 0.3) * 7));
    const g3 = Math.max(0, Math.sin(phase * 2 + 4.2));
    if (g3 > 0.35) star(84, 118, Math.round(2 + (g3 - 0.35) * 6));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === W ? WHITE : buf[i] === K ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_treasure_ghost_mono;
}
]);
