window.pixelBatch("9141-mono",[
function(){
const char_black_mage_mono = (() => {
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
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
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
              if (dx * dx + dy * dy <= t * t + 0.5 && tmp[(y + dy) * S + (x + dx)]) {
                hit = true; break;
              }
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
      if (r >= 4) {
        const k = Math.max(1, Math.floor(r * 0.28));
        rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
      }
    }, K, 1);
  }

  function mageHatTone(x, y, bob) {
    const ry = y - bob;
    const shade = (x - 52) / 76 * 0.45 + (ry - 14) / 56 * 0.35;
    if (ry < 28 && x > 84) return stipple(0.22)(x, y);
    if (ry > 46 && ry < 64) {
      const brim = (x - 86) / 48;
      if (brim < -0.25 && ry < 56) return bayer(x, y) < 0.24 ? K : W;
      return bayer(x, y) < clamp(0.45 + brim * 0.3 + (ry - 48) * 0.03, 0.2, 0.85) ? K : W;
    }
    if (shade < 0.28) return hatch(5, 1, 1, 1)(x, y);
    if (shade < 0.56) return bayer(x, y) < 0.42 ? K : W;
    return xhatch(5, 1)(x, y);
  }

  function robeTone(x, y, bob) {
    const ry = y - bob;
    const cx = 82;
    const fold = Math.sin((x - cx) * 0.22);
    const base = 0.42 + (x - 54) / 60 * 0.26 + (ry - 82) / 56 * 0.14 - fold * 0.16;
    if (fold > 0.6 && x < 98) return hatch(5, 1, -1, 1)(x, y);
    if (base > 0.62) return xhatch(4, 1)(x, y);
    return bayer(x, y) < clamp(base, 0.22, 0.78) ? K : W;
  }

  function drawScene(t) {
    const phase = t * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(phase) * 2.5);
    const staffBob = Math.round(Math.sin(phase - 0.5) * 2);
    const glow = 0.5 + 0.5 * Math.sin(phase * 2);

    // Back cape tail fluttering behind left
    const sway = Math.round(Math.sin(phase - 0.9) * 4);
    part(() => {
      poly([
        [62, 82 + bob],
        [44 + sway, 98 + bob],
        [38 + sway, 122 + bob],
        [52 + Math.round(sway * 0.5), 118 + bob],
        [64, 108 + bob]
      ], xhatch(4, 1));
      curve([[49 + sway, 98 + bob], [45 + sway, 113 + bob]], W, 1);
    }, K, 2);

    // Boots
    part(() => {
      disc(69, 134, 10, 6, K);
      disc(67, 131, 6, 2, W);
    }, K, 2);
    part(() => {
      disc(97, 134, 11, 6, K);
      disc(94, 131, 6, 2, W);
    }, K, 2);

    // Main wide wizard robe skirt
    part(() => {
      poly([
        [63, 86 + bob],
        [102, 86 + bob],
        [114, 118 + bob],
        [118, 129 + bob],
        [104, 131 + bob],
        [83, 133 + bob],
        [60, 131 + bob],
        [48, 128 + bob],
        [53, 115 + bob]
      ], (x, y) => robeTone(x, y, bob));
      // Ornate bottom hem trim
      curve([[50, 123 + bob], [83, 127 + bob], [116, 124 + bob]], K, 3);
      curve([[51, 125 + bob], [83, 129 + bob], [115, 126 + bob]], W, 2);
      curve([[53, 128 + bob], [83, 132 + bob], [113, 129 + bob]], K, 2);
      // Center vertical robe seam and folds
      curve([[81, 100 + bob], [80, 125 + bob]], K, 2);
      curve([[83, 101 + bob], [83, 124 + bob]], W, 1);
      curve([[67, 103 + bob], [60, 123 + bob]], K, 2);
      curve([[96, 103 + bob], [105, 123 + bob]], K, 2);
      // Sunlit left shoulder highlight edge
      curve([[64, 89 + bob], [55, 116 + bob]], W, 2);
    }, K, 3);

    // Belt and large engraved buckle
    part(() => {
      poly([
        [58, 97 + bob], [106, 97 + bob], [107, 103 + bob], [57, 103 + bob]
      ], K);
      rect(75, 95 + bob, 14, 10, W);
      rect(78, 98 + bob, 8, 4, K);
      line(60, 99 + bob, 73, 99 + bob, W, 1);
      line(91, 99 + bob, 104, 99 + bob, W, 1);
    }, K, 2);

    // High flared collar and scarf
    part(() => {
      poly([
        [56, 74 + bob], [108, 74 + bob], [114, 88 + bob],
        [96, 94 + bob], [82, 92 + bob], [66, 94 + bob], [50, 88 + bob]
      ], stipple(0.32));
      curve([[52, 85 + bob], [82, 91 + bob], [112, 85 + bob]], K, 2);
      curve([[55, 76 + bob], [82, 83 + bob], [109, 76 + bob]], W, 2);
    }, K, 2);

    // Shadowed hood face cavity with glowing twin eyes
    part(() => {
      disc(82, 68 + bob, 21, 15, K);
      // Subtle rim glow inside bottom edge
      curve([[66, 74 + bob], [82, 80 + bob], [98, 74 + bob]], stipple(0.75), 2);
      // Expressive glowing yellow-style eyes rendered in pure white
      disc(73, 68 + bob, 3.8, 5, W);
      disc(91, 68 + bob, 3.8, 5, W);
      // Tiny twinkle cut inside eyes on pulse
      if (glow > 0.72) {
        rect(72, 65 + bob, 2, 2, W);
        px(73, 62 + bob, W);
        px(91, 62 + bob, W);
      }
      // Subtle angry brow slant over eyes
      line(68, 63 + bob, 77, 65 + bob, K, 2);
      line(96, 63 + bob, 87, 65 + bob, K, 2);
    }, K, 2);

    // Wide-brimmed pointed wizard hat
    part(() => {
      // Brim
      poly([
        [29, 60 + bob], [48, 49 + bob], [82, 46 + bob],
        [117, 50 + bob], [134, 62 + bob], [118, 68 + bob],
        [82, 65 + bob], [46, 67 + bob]
      ], (x, y) => mageHatTone(x, y, bob));
      // Brim top rim highlight
      curve([[33, 59 + bob], [60, 49 + bob], [106, 50 + bob], [130, 61 + bob]], W, 2);
      curve([[35, 62 + bob], [82, 63 + bob], [128, 64 + bob]], K, 2);
    }, K, 3);

    part(() => {
      // Tall bent conical crown
      poly([
        [52, 51 + bob], [59, 30 + bob], [76, 17 + bob],
        [102, 14 + bob], [121, 22 + bob], [126, 30 + bob],
        [110, 27 + bob], [98, 29 + bob], [104, 41 + bob],
        [112, 51 + bob]
      ], (x, y) => mageHatTone(x, y, bob));
      // Fold creases & dramatic manga ink shadows
      curve([[62, 33 + bob], [84, 24 + bob], [104, 25 + bob]], K, 2);
      curve([[63, 35 + bob], [86, 26 + bob]], W, 2);
      curve([[88, 30 + bob], [99, 44 + bob]], K, 2);
      // Hat crown left highlight curve
      curve([[56, 48 + bob], [62, 31 + bob], [78, 19 + bob], [102, 16 + bob]], W, 2);
      // Hat band & buckle
      curve([[52, 48 + bob], [82, 44 + bob], [112, 48 + bob]], K, 5);
      curve([[54, 48 + bob], [82, 45 + bob], [110, 48 + bob]], W, 1);
      rect(75, 42 + bob, 14, 9, W);
      rect(78, 45 + bob, 8, 3, K);
    }, K, 3);

    // Gnarled wooden staff held on left side
    part(() => {
      curve([
        [34, 134], [35, 110], [36, 86], [35, 62 + staffBob], [33, 49 + staffBob]
      ], (x, y) => (x < 35 ? W : hatch(4, 1, 1, 1)(x, y)), 6);
      // Wood grain ink strokes
      line(37, 65 + staffBob, 37, 128, K, 1);
      line(33, 56 + staffBob, 33, 126, W, 1);
      // Twisted fork cradle at top of staff
      curve([[33, 52 + staffBob], [22, 46 + staffBob], [19, 34 + staffBob], [25, 25 + staffBob]], W, 4);
      curve([[35, 52 + staffBob], [45, 47 + staffBob], [48, 35 + staffBob], [43, 25 + staffBob]], hatch(3, 1, -1, 1), 4);
      // Leather grip wrap
      for (let i = 0; i < 4; i++) {
        line(31, 86 + i * 4, 39, 88 + i * 4, K, 2);
        line(32, 85 + i * 4, 38, 87 + i * 4, W, 1);
      }
    }, K, 2);

    // Right arm & gloved hand gripping staff
    part(() => {
      poly([
        [56, 86 + bob], [42, 89 + bob], [35, 92 + bob],
        [35, 102 + bob], [49, 103 + bob], [60, 99 + bob]
      ], stipple(0.45));
      curve([[53, 88 + bob], [39, 91 + bob]], W, 2);
      // Cuff
      disc(41, 96 + bob, 4, 7, stipple(0.18));
      // Gloved fingers
      disc(35, 96 + bob, 5, 5, W);
      line(33, 94 + bob, 37, 94 + bob, K, 1);
      line(33, 97 + bob, 37, 97 + bob, K, 1);
    }, K, 2);

    // Left sleeve slightly outstretched
    part(() => {
      poly([
        [102, 85 + bob], [116, 92 + bob], [122, 108 + bob],
        [107, 111 + bob], [100, 99 + bob]
      ], xhatch(4, 1));
      curve([[105, 88 + bob], [115, 96 + bob]], W, 1);
      disc(115, 111 + bob, 4.5, 4, W);
    }, K, 2);

    // Floating magic orb in staff cradle with crackling arcs
    const orbR = 10 + Math.round(glow * 1.5);
    const ox = 34, oy = 32 + staffBob;
    part(() => {
      disc(ox, oy, orbR, orbR, (x, y) => {
        const dx = (x - ox) / orbR, dy = (y - oy) / orbR;
        const d = dx * dx + dy * dy;
        if (d < 0.36 && dx < 0.25 && dy < 0.25) return W;
        return bayer(x, y) < clamp(0.28 + d * 0.65 + (dx + dy) * 0.25, 0.15, 0.92) ? K : W;
      });
      // Crisp specular glint
      disc(ox - 4, oy - 4, 3, 2.5, W);
      px(ox + 3, oy + 4, W);
    }, K, 2);

    // Orbiting magic sparkles & lightning crackles
    const sp1a = phase * 2;
    const sx1 = ox + Math.cos(sp1a) * 16;
    const sy1 = oy + Math.sin(sp1a) * 14;
    star(sx1, sy1, 4 + Math.round(glow * 3));
    const sx2 = ox + Math.cos(sp1a + 2.6) * 15;
    const sy2 = oy + Math.sin(sp1a + 2.6) * 13;
    star(sx2, sy2, 3 + Math.round((1 - glow) * 2));

    if (t % 12 < 5) {
      part(() => {
        const j = (t % 3) - 1;
        curve([
          [ox + 9, oy - 6], [ox + 15 + j, oy - 12], [ox + 19, oy - 8], [ox + 23, oy - 14]
        ], W, 1);
      }, K, 1);
    }
    if ((t + 6) % 12 < 5) {
      part(() => {
        const j = ((t + 1) % 3) - 1;
        curve([
          [ox - 9, oy + 4], [ox - 15 + j, oy + 10], [ox - 19, oy + 7]
        ], W, 1);
      }, K, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(t);
    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === W ? WHITE : buf[i] === K ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_black_mage_mono;
},
function(){
const char_archer_girl_mono = (() => {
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
    const wave1 = Math.round(Math.sin(phase) * 5);
    const wave2 = Math.round(Math.sin(phase - 1.1) * 7);
    const bob = Math.round(Math.sin(phase) * 1.5);

    // Flowing red cape fluttering behind left
    part(() => {
      poly([
        [62, 68 + bob],
        [43, 76 + bob + Math.round(wave1 * 0.4)],
        [24 + wave1, 86 + wave2 * 0.4],
        [18 + wave2, 107 + wave1 * 0.3],
        [34 + wave1, 104],
        [47, 111],
        [64, 102 + bob]
      ], xhatch(4, 1));
      curve([[58, 72 + bob], [38, 82 + wave1 * 0.3], [22 + wave2, 101]], W, 2);
      curve([[48, 88], [34 + wave1, 99]], K, 2);
      curve([[58, 86], [46, 106]], K, 2);
    }, K, 3);

    // Quiver strap & arrows peeking over shoulder
    part(() => {
      poly([[50, 56 + bob], [59, 53 + bob], [66, 74 + bob], [57, 77 + bob]], hatch(4, 1, -1, 1));
      line(52, 54 + bob, 47, 41 + bob, K, 2);
      poly([[44, 41 + bob], [48, 37 + bob], [51, 45 + bob], [46, 46 + bob]], W);
      line(56, 53 + bob, 54, 40 + bob, K, 2);
      poly([[51, 41 + bob], [56, 37 + bob], [58, 44 + bob], [53, 45 + bob]], W);
    }, K, 2);

    // Back leg and boot
    part(() => {
      poly([[60, 106 + bob], [71, 106 + bob], [70, 129], [56, 130]], stipple(0.28));
      poly([[54, 120], [72, 120], [74, 136], [52, 136]], hatch(4, 1, 1, 1));
      curve([[54, 121], [71, 121]], W, 2);
      curve([[53, 133], [73, 133]], K, 3);
    }, K, 2);

    // Front leg and boot
    part(() => {
      poly([[73, 106 + bob], [86, 106 + bob], [92, 129], [77, 130]], stipple(0.18));
      poly([[77, 120], [93, 120], [97, 136], [76, 136]], hatch(4, 1, -1, 1));
      curve([[78, 121], [92, 121]], W, 2);
      curve([[77, 133], [96, 133]], K, 3);
    }, K, 2);

    // Tunic skirt and torso
    part(() => {
      poly([
        [58, 69 + bob], [84, 69 + bob], [88, 94 + bob],
        [94, 111 + bob], [72, 114 + bob], [51, 110 + bob], [56, 93 + bob]
      ], (x, y) => {
        if (x < 68) return stipple(0.25)(x, y);
        return bayer(x, y) < 0.44 ? K : W;
      });
      // Pleats & rim
      curve([[64, 96 + bob], [60, 111 + bob]], K, 2);
      curve([[78, 96 + bob], [82, 112 + bob]], K, 2);
      curve([[53, 108 + bob], [72, 111 + bob], [92, 109 + bob]], W, 2);
      // Collar trim
      curve([[61, 70 + bob], [73, 75 + bob], [82, 70 + bob]], W, 2);
    }, K, 2);

    // Belt and satchel buckle
    part(() => {
      poly([[55, 89 + bob], [88, 89 + bob], [89, 95 + bob], [54, 95 + bob]], K);
      rect(71, 88 + bob, 9, 8, W);
      rect(74, 90 + bob, 3, 4, K);
      line(57, 91 + bob, 69, 91 + bob, W, 1);
      // Leather pouch on hip
      poly([[53, 94 + bob], [64, 94 + bob], [65, 104 + bob], [52, 104 + bob]], stipple(0.5));
      curve([[53, 97 + bob], [64, 97 + bob]], K, 2);
      px(58, 99 + bob, W);
    }, K, 2);

    // Ponytail trailing behind head
    part(() => {
      const pw = Math.round(wave1 * 0.5);
      poly([
        [52, 34 + bob], [38, 30 + bob + pw], [28 + pw, 42 + bob],
        [30 + pw, 56 + bob], [41, 49 + bob], [51, 44 + bob]
      ], hatch(4, 1, 1, 1));
      curve([[49, 36 + bob], [36, 35 + bob + pw], [31 + pw, 49 + bob]], W, 1);
      disc(52, 38 + bob, 4, 5, W);
    }, K, 2);

    // Head and face (crisp white skin, subtle shadow, sharp determined eyes)
    part(() => {
      disc(72, 48 + bob, 16, 17, (x, y) => {
        if (x < 62 && y > 46 + bob) return stipple(0.18)(x, y);
        return W;
      });
      // Focused archer eyes looking right toward target
      rect(71, 46 + bob, 4, 7, K);
      rect(71, 46 + bob, 2, 2, W);
      rect(81, 46 + bob, 4, 7, K);
      rect(81, 46 + bob, 2, 2, W);
      // Determined brows
      line(69, 43 + bob, 76, 44 + bob, K, 2);
      line(80, 44 + bob, 86, 42 + bob, K, 2);
      // Tiny cheek hatch blush
      line(65, 55 + bob, 67, 55 + bob, K, 1);
      line(67, 56 + bob, 69, 56 + bob, K, 1);
      // Nose & determined smirk
      px(79, 53 + bob, K);
      curve([[74, 58 + bob], [79, 57 + bob]], K, 1);
    }, K, 2);

    // Hair bangs, crown, headband
    part(() => {
      poly([
        [52, 47 + bob], [52, 32 + bob], [60, 22 + bob],
        [77, 19 + bob], [90, 29 + bob], [91, 43 + bob],
        [83, 39 + bob], [79, 44 + bob], [73, 36 + bob],
        [66, 44 + bob], [62, 38 + bob], [58, 53 + bob]
      ], (x, y) => {
        if (y < 29 + bob) return stipple(0.28)(x, y);
        return hatch(4, 1, -1, 1)(x, y);
      });
      // Glossy manga hair shine arc
      curve([[58, 30 + bob], [70, 23 + bob], [82, 25 + bob]], W, 3);
      // Headband with knot
      curve([[54, 34 + bob], [72, 30 + bob], [89, 34 + bob]], K, 4);
      curve([[56, 33 + bob], [72, 29 + bob], [87, 33 + bob]], W, 1);
    }, K, 2);

    // Extended left arm holding bow riser
    part(() => {
      poly([[78, 73 + bob], [107, 73 + bob], [108, 81 + bob], [78, 82 + bob]], stipple(0.32));
      // Wristguard bracer
      rect(95, 72 + bob, 9, 10, hatch(3, 1, 1, 1));
      curve([[81, 74 + bob], [104, 74 + bob]], W, 1);
      disc(109, 77 + bob, 4.5, 4.5, W);
    }, K, 2);

    // Curved tall wooden recurve bow
    const topTip = [93 - Math.round(draw * 3), 24];
    const botTip = [93 - Math.round(draw * 3), 130];
    const bowCtrl = [121, 77];

    // Bowstring (drawn taut back to pulling fingers!)
    const handX = 77 - pull;
    const handY = 77 + bob;
    part(() => {
      line(topTip[0], topTip[1] + 2, handX, handY, K, 2);
      line(botTip[0], botTip[1] - 2, handX, handY, K, 2);
    }, W, 1);

    // Wooden bow limbs
    part(() => {
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const mu = 1 - u;
        const bx = mu * mu * topTip[0] + 2 * mu * u * bowCtrl[0] + u * u * botTip[0];
        const by = mu * mu * topTip[1] + 2 * mu * u * bowCtrl[1] + u * u * botTip[1];
        pts.push([bx, by]);
      }
      curve(pts, (x, y) => (x > 107 ? hatch(4, 0, 1, 1)(x, y) : W), 7);
      // Wood highlight along front edge
      curve(pts.map(([x, y]) => [x + 2, y]), W, 2);
      // Dark leather grip wrap at center
      rect(104, 70, 8, 15, K);
      line(105, 73, 111, 73, W, 1);
      line(105, 78, 111, 78, W, 1);
      // Bow tips notched
      disc(topTip[0], topTip[1], 3, 3, W);
      disc(botTip[0], botTip[1], 3, 3, W);
    }, K, 2);

    // Arrow notched on string
    const arrowX = handX;
    const arrowTipX = 131 - pull;
    part(() => {
      line(arrowX, handY, arrowTipX, handY, K, 3);
      line(arrowX, handY - 1, arrowTipX - 4, handY - 1, W, 1);
      // Fletching feathers
      poly([[arrowX, handY], [arrowX + 10, handY - 5], [arrowX + 14, handY - 1]], W);
      poly([[arrowX, handY], [arrowX + 10, handY + 5], [arrowX + 14, handY + 1]], stipple(0.45));
      // Broadhead arrowhead
      poly([[arrowTipX - 2, handY - 6], [arrowTipX + 9, handY], [arrowTipX - 2, handY + 6], [arrowTipX + 1, handY]], W);
      line(arrowTipX + 1, handY - 2, arrowTipX + 6, handY, K, 1);
    }, K, 2);

    // Pulling right arm bent across chest
    part(() => {
      poly([
        [63, 73 + bob], [76, 73 + bob], [handX + 3, handY + 3], [handX - 2, handY - 3], [60, 78 + bob]
      ], stipple(0.32));
      disc(handX + 1, handY, 4.5, 4, W);
      line(handX, handY - 2, handX, handY + 2, K, 1);
    }, K, 2);

    // Crisp glint on arrowhead when fully drawn
    if (draw > 0.7) {
      star(arrowTipX + 7, handY - 4, Math.round(3 + (draw - 0.7) * 14));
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
return char_archer_girl_mono;
},
function(){
const char_paladin_shield_mono = (() => {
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
    const sBob = Math.round(Math.sin(phase + 0.6) * 2.5);
    const pWave = Math.round(Math.sin(phase) * 4);

    // Flowing helmet plume trailing behind left
    part(() => {
      poly([
        [63, 21 + bob], [48, 17 + bob + Math.round(pWave * 0.3)],
        [33 + pWave, 27 + bob], [29 + pWave, 41 + bob],
        [41, 37 + bob], [50, 32 + bob]
      ], (x, y) => (y < 27 + bob ? stipple(0.22)(x, y) : hatch(4, 1, -1, 1)(x, y)));
      curve([[59, 23 + bob], [44, 24 + bob], [33 + pWave, 36 + bob]], W, 2);
      curve([[48, 28 + bob], [39, 34 + bob]], K, 1);
    }, K, 2);

    // Royal mantle cape behind left shoulder
    part(() => {
      poly([
        [42, 74 + bob], [29 + Math.round(pWave * 0.5), 116 + bob],
        [48, 118 + bob], [66, 108 + bob]
      ], xhatch(5, 1));
      curve([[35 + Math.round(pWave * 0.3), 110 + bob], [44, 80 + bob]], W, 1);
    }, K, 2);

    // Armored greaves & sabatons
    part(() => {
      poly([[46, 112 + bob], [62, 112 + bob], [63, 134], [43, 134]], (x, y) => (x < 52 ? W : stipple(0.32)(x, y)));
      line(45, 123, 62, 123, K, 2);
      line(44, 131, 62, 131, K, 2);
      disc(52, 118, 3, 2, W);
    }, K, 2);
    part(() => {
      poly([[66, 112 + bob], [82, 112 + bob], [85, 134], [66, 134]], (x, y) => (x < 73 ? W : stipple(0.38)(x, y)));
      line(67, 123, 83, 123, K, 2);
      line(67, 131, 84, 131, K, 2);
    }, K, 2);

    // Armored torso breastplate & tabard
    part(() => {
      poly([
        [41, 70 + bob], [86, 70 + bob], [88, 100 + bob],
        [83, 112 + bob], [45, 112 + bob], [40, 99 + bob]
      ], (x, y) => (x < 60 && y < 94 + bob ? W : stipple(0.24)(x, y)));
      // Heavy belt & golden-trimmed tabard stripe
      rect(42, 92 + bob, 44, 7, K);
      rect(59, 90 + bob, 11, 10, W);
      rect(62, 93 + bob, 5, 4, K);
      // Tabard skirt center
      poly([[56, 99 + bob], [73, 99 + bob], [75, 118 + bob], [54, 118 + bob]], hatch(4, 1, 1, 1));
      curve([[64, 102 + bob], [64, 115 + bob]], W, 2);
      // Chest cross emblem
      line(64, 74 + bob, 64, 89 + bob, K, 3);
      line(56, 80 + bob, 72, 80 + bob, K, 3);
      line(64, 75 + bob, 64, 87 + bob, W, 1);
      line(58, 80 + bob, 70, 80 + bob, W, 1);
    }, K, 2);

    // Massive left-side pauldron shoulder plate
    part(() => {
      disc(40, 74 + bob, 13, 12, (x, y) => (x < 41 && y < 74 + bob ? W : stipple(0.32)(x, y)));
      curve([[30, 76 + bob], [40, 80 + bob], [50, 76 + bob]], K, 2);
      curve([[32, 71 + bob], [40, 74 + bob], [48, 70 + bob]], W, 1);
    }, K, 2);

    // Left gauntlet arm resting at side
    part(() => {
      poly([[29, 82 + bob], [43, 82 + bob], [42, 105 + bob], [28, 104 + bob]], stipple(0.28));
      rect(27, 99 + bob, 15, 7, W);
      line(29, 91 + bob, 41, 91 + bob, K, 2);
    }, K, 2);

    // Crested knight helmet
    part(() => {
      // Helmet dome
      poly([
        [47, 56 + bob], [45, 36 + bob], [54, 24 + bob],
        [72, 22 + bob], [86, 30 + bob], [89, 52 + bob],
        [77, 66 + bob], [56, 66 + bob]
      ], (x, y) => {
        if (x < 64 && y < 44 + bob) return W;
        return stipple(clamp((x - 48) / 48 * 0.45 + (y - 24) / 48 * 0.25, 0.08, 0.55))(x, y);
      });
      // Center crest ridge
      poly([[63, 18 + bob], [71, 16 + bob], [74, 34 + bob], [62, 34 + bob]], hatch(3, 1, 1, 1));
      curve([[65, 19 + bob], [66, 31 + bob]], W, 1);
      // Visor face opening (deep black with bright glint eye slot)
      poly([
        [52, 43 + bob], [84, 43 + bob], [82, 57 + bob], [68, 63 + bob], [54, 57 + bob]
      ], K);
      // Determined bright slit eyes peeking inside visor
      rect(59, 47 + bob, 6, 4, W);
      rect(73, 47 + bob, 6, 4, W);
      // Breathing vents on chin guard
      line(60, 56 + bob, 65, 59 + bob, W, 1);
      line(76, 56 + bob, 71, 59 + bob, W, 1);
      // Golden rim band across brow
      curve([[48, 39 + bob], [68, 35 + bob], [86, 39 + bob]], K, 3);
      curve([[50, 38 + bob], [68, 34 + bob], [84, 38 + bob]], W, 1);
      // Crisp specular streak
      curve([[51, 33 + bob], [58, 26 + bob]], W, 2);
    }, K, 3);

    // Massive ornate cross kite shield held prominently right
    const sx = 104, sy = 90 + sBob;
    const sweep = ((t * 5) % 130) - 35; // diagonal light sheen across shield face

    part(() => {
      const shPoly = [
        [sx - 27, sy - 34], [sx, sy - 41], [sx + 27, sy - 34],
        [sx + 29, sy - 4], [sx + 24, sy + 20], [sx, sy + 44],
        [sx - 24, sy + 20], [sx - 29, sy - 4]
      ];
      // Outer embossed shield rim (shaded mid-tone with crisp rivets)
      poly(shPoly, (x, y) => {
        const dx = x - sx;
        if (dx < -10 && y < sy - 10) return W;
        return hatch(4, 1, -1, 1)(x, y);
      });
      // Inner shield plate (clean snowy white plate with metallic bevel)
      const inPoly = [
        [sx - 20, sy - 27], [sx, sy - 33], [sx + 20, sy - 27],
        [sx + 22, sy - 4], [sx + 18, sy + 17], [sx, sy + 35],
        [sx - 18, sy + 17], [sx - 22, sy - 4]
      ];
      poly(inPoly, (x, y) => {
        const d = (x - sx) + (y - sy) * 0.7;
        // Traveling diagonal radiant shield sheen!
        if (Math.abs(d - sweep) < 6) return W;
        if (x > sx + 5 && y > sy + 2) return stipple(0.24)(x, y);
        return W;
      });
      // Inner bevel outline
      for (let i = 0; i < inPoly.length; i++) {
        const a = inPoly[i], b = inPoly[(i + 1) % inPoly.length];
        line(a[0], a[1], b[0], b[1], K, 2);
      }

      // Bold sacred cross emblem
      poly([
        [sx - 5, sy - 27], [sx + 5, sy - 27], [sx + 5, sy + 27], [sx - 5, sy + 27]
      ], (x, y) => {
        const d = (x - sx) + (y - sy) * 0.7;
        if (Math.abs(d - sweep) < 8) return W;
        return hatch(3, 1, 1, 1)(x, y);
      });
      poly([
        [sx - 19, sy - 11], [sx + 19, sy - 11], [sx + 19, sy - 1], [sx - 19, sy - 1]
      ], (x, y) => {
        const d = (x - sx) + (y - sy) * 0.7;
        if (Math.abs(d - sweep) < 8) return W;
        return hatch(3, 1, 1, 1)(x, y);
      });
      // Black ink trim framing the cross
      rect(sx - 6, sy - 28, 12, 56, K);
      rect(sx - 20, sy - 12, 40, 12, K);
      rect(sx - 4, sy - 26, 8, 52, (x, y) => (Math.abs((x - sx) + (y - sy) * 0.7 - sweep) < 8 ? W : stipple(0.32)(x, y)));
      rect(sx - 18, sy - 10, 36, 8, (x, y) => (Math.abs((x - sx) + (y - sy) * 0.7 - sweep) < 8 ? W : stipple(0.32)(x, y)));
      // White center gem diamond
      poly([[sx, sy - 12], [sx + 6, sy - 6], [sx, sy], [sx - 6, sy - 6]], W);
      line(sx - 1, sy - 10, sx + 3, sy - 6, K, 1);

      // Shield border rivets
      for (const [rx, ry] of [
        [sx - 23, sy - 26], [sx + 23, sy - 26], [sx, sy - 37],
        [sx - 25, sy + 2], [sx + 25, sy + 2], [sx, sy + 39]
      ]) {
        disc(rx, ry, 2, 2, W);
        px(rx + 1, ry + 1, K);
      }

      // Dramatic diagonal sheen band cutting brightly across shield edge
      if (sweep > -26 && sweep < 38) {
        const sx0 = sx - 20, sx1 = sx + 20;
        for (let y = sy - 30; y <= sy + 32; y++) {
          for (let x = sx0; x <= sx1; x++) {
            const d = (x - sx) + (y - sy) * 0.7;
            if (Math.abs(d - sweep) < 2.2) px(x, y, W);
          }
        }
      }
    }, K, 3);

    // Radiant sparkle pops near shield top corner when sheen sweeps
    if (t >= 12 && t < 24) {
      const p = Math.sin((t - 12) / 12 * Math.PI);
      star(sx + 24, sy - 32, Math.round(2 + p * 6));
    }
    if (t >= 26 && t < 38) {
      const p = Math.sin((t - 26) / 12 * Math.PI);
      star(sx - 24, sy + 14, Math.round(2 + p * 5));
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
return char_paladin_shield_mono;
},
function(){
const char_ninja_kunoichi_mono = (() => {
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
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function drawScene(t) {
    const phase = t * Math.PI * 2 / 48;
    const leap = Math.round(Math.sin(phase) * 5);
    const w1 = Math.sin(phase) * 6;
    const w2 = Math.sin(phase - 1.2) * 8;

    // Long billowing twin scarf tails (lighter airy hatch for vivid contrast!)
    part(() => {
      poly([
        [72, 66 + leap], [47, 62 + leap + Math.round(w1 * 0.4)],
        [22, 57 + leap + Math.round(w2 * 0.5)], [16, 70 + leap + Math.round(w2 * 0.6)],
        [29, 73 + leap + Math.round(w1 * 0.5)], [50, 72 + leap + Math.round(w1 * 0.2)], [72, 74 + leap]
      ], hatch(5, 1, -1, 1));
      curve([[68, 67 + leap], [44, 64 + leap + w1 * 0.3], [22, 64 + leap + w2 * 0.5]], W, 2);
    }, K, 2);

    part(() => {
      poly([
        [70, 72 + leap], [46, 81 + leap + Math.round(w1 * 0.3)],
        [25, 93 + leap + Math.round(w2 * 0.5)], [34, 102 + leap + Math.round(w2 * 0.4)],
        [52, 90 + leap + Math.round(w1 * 0.2)], [72, 78 + leap]
      ], hatch(4, 1, 1, 1));
      curve([[66, 75 + leap], [46, 84 + leap + w1 * 0.3], [30, 96 + leap + w2 * 0.4]], W, 2);
    }, K, 2);

    // Back arm with reverse-gripped kunai
    part(() => {
      poly([[66, 75 + leap], [51, 86 + leap], [43, 92 + leap], [48, 99 + leap], [67, 86 + leap]], K);
      curve([[64, 77 + leap], [48, 89 + leap]], W, 1);
      disc(44, 96 + leap, 4, 4, W);
      poly([[42, 97 + leap], [32, 114 + leap], [46, 103 + leap]], W);
      line(34, 112 + leap, 42, 100 + leap, K, 1);
    }, K, 2);

    // Dynamic leaping legs (bold dark ink + bright bandage shin wraps!)
    part(() => {
      poly([[71, 100 + leap], [58, 114 + leap], [44, 128 + leap], [53, 134 + leap], [73, 115 + leap]], K);
      line(52, 118 + leap, 59, 125 + leap, W, 3);
      line(47, 124 + leap, 54, 131 + leap, W, 3);
      disc(46, 132 + leap, 7, 4, K);
    }, K, 2);
    part(() => {
      poly([[83, 98 + leap], [103, 105 + leap], [105, 118 + leap], [94, 132 + leap], [84, 128 + leap], [93, 115 + leap], [77, 108 + leap]], K);
      curve([[85, 102 + leap], [99, 108 + leap]], W, 2);
      line(89, 119 + leap, 99, 123 + leap, W, 3);
      line(86, 124 + leap, 96, 128 + leap, W, 3);
      disc(90, 132 + leap, 9, 4.5, K);
      line(87, 130 + leap, 94, 130 + leap, W, 1);
    }, K, 2);

    // Sleek dark ninja torso with crisp white V-wrap collar & bold striped sash!
    part(() => {
      poly([[66, 70 + leap], [92, 70 + leap], [95, 96 + leap], [90, 108 + leap], [68, 108 + leap], [65, 95 + leap]], (x, y) => (x < 75 ? stipple(0.55)(x, y) : K));
      curve([[68, 72 + leap], [79, 88 + leap], [90, 72 + leap]], W, 3);
      // Bright high-contrast ninja obi sash!
      poly([[64, 92 + leap], [96, 92 + leap], [97, 100 + leap], [63, 100 + leap]], hatch(4, 1, -1, 1));
      curve([[65, 93 + leap], [95, 93 + leap]], W, 2);
      curve([[65, 99 + leap], [95, 99 + leap]], K, 2);
    }, K, 2);

    // Dynamic spiky high ponytail
    part(() => {
      const pw = Math.round(w1 * 0.45);
      poly([
        [67, 32 + leap], [50, 21 + leap + pw], [34 + pw, 23 + leap],
        [44, 30 + leap + pw], [31 + pw, 38 + leap], [47, 40 + leap], [65, 42 + leap]
      ], xhatch(4, 1));
      curve([[63, 33 + leap], [45, 27 + leap + pw]], W, 2);
      disc(64, 36 + leap, 4, 5, W);
    }, K, 2);

    // Rounded cute fierce head, headband, sharper eyes & neat mask!
    part(() => {
      disc(79, 44 + leap, 19, 17, xhatch(4, 1));
      curve([[64, 30 + leap], [79, 23 + leap], [92, 29 + leap]], W, 2.5);
      // Visible sharp eye slot (rounded corners!)
      poly([[64, 43 + leap], [94, 43 + leap], [94, 53 + leap], [64, 53 + leap]], W);
      rect(69, 45 + leap, 5, 6, K);
      rect(69, 45 + leap, 2, 2, W);
      rect(83, 45 + leap, 5, 6, K);
      rect(83, 45 + leap, 2, 2, W);
      line(66, 43 + leap, 75, 45 + leap, K, 2);
      line(81, 45 + leap, 91, 43 + leap, K, 2);
      // Forehead headband
      poly([[62, 34 + leap], [96, 34 + leap], [96, 41 + leap], [62, 41 + leap]], K);
      rect(70, 35 + leap, 18, 5, W);
      line(74, 37 + leap, 84, 37 + leap, K, 1);
      // Fitted crisp face mask with highlight rim!
      poly([[62, 52 + leap], [96, 52 + leap], [93, 66 + leap], [79, 71 + leap], [65, 66 + leap]], hatch(4, 1, -1, 1));
      curve([[64, 53 + leap], [79, 55 + leap], [94, 53 + leap]], W, 2);
      curve([[65, 60 + leap], [79, 64 + leap], [93, 60 + leap]], K, 1.5);
    }, K, 2);

    // Front arm & bold gleaming raised kunai dagger!
    const kBob = Math.round(Math.sin(phase + 0.5) * 3);
    part(() => {
      poly([[90, 74 + leap], [108, 76 + leap + kBob], [108, 84 + leap + kBob], [88, 83 + leap]], K);
      curve([[92, 76 + leap], [105, 78 + leap + kBob]], W, 1);
      disc(110, 78 + leap + kBob, 4.5, 4.5, W);
      disc(104, 83 + leap + kBob, 4, 4, K);
      disc(104, 83 + leap + kBob, 2, 2, W);
      poly([
        [108, 76 + leap + kBob], [116, 62 + leap + kBob],
        [131, 49 + leap + kBob], [125, 68 + leap + kBob], [113, 80 + leap + kBob]
      ], (x, y) => (x + y < 188 + leap + kBob ? W : hatch(3, 1, 1, 1)(x, y)));
      line(111, 77 + leap + kBob, 129, 51 + leap + kBob, K, 2);
    }, K, 2);

    const gl = pulse(t, 10, 16, 22, 30);
    if (gl > 0.1) star(128, 49 + leap + kBob, Math.round(2 + gl * 7));
    const gl2 = pulse(t, 30, 36, 40, 46);
    if (gl2 > 0.1) star(32, 113 + leap, Math.round(2 + gl2 * 5));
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
return char_ninja_kunoichi_mono;
},
function(){
const char_pirate_sailor_mono = (() => {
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
    const sway = Math.round(Math.sin(phase) * 4);
    const sLift = Math.round(Math.sin(phase) * 5);

    // Fluttering bandana tails left of head
    part(() => {
      poly([
        [46, 36 + bob], [29, 30 + bob + Math.round(sway * 0.4)],
        [19 + sway, 40 + bob], [31, 43 + bob], [47, 42 + bob]
      ], hatch(4, 1, 1, 1));
      poly([
        [46, 41 + bob], [25 + sway, 48 + bob], [23 + sway, 58 + bob], [37, 51 + bob], [48, 46 + bob]
      ], xhatch(4, 1));
      curve([[42, 37 + bob], [26, 35 + bob]], W, 1);
    }, K, 2);

    // Scabbard hanging on left hip
    part(() => {
      line(46, 98 + bob, 27, 114 + bob, K, 7);
      line(45, 99 + bob, 28, 113 + bob, hatch(3, 1, -1, 1), 3);
      rect(42, 95 + bob, 6, 6, W);
    }, K, 2);

    // Boots & wide pirate stance trousers
    part(() => {
      poly([[50, 102 + bob], [71, 102 + bob], [66, 125], [46, 124]], stipple(0.45));
      poly([[71, 102 + bob], [93, 102 + bob], [97, 124], [76, 125]], stipple(0.55));
      // Folded cuff leather boots
      poly([[44, 118], [67, 118], [68, 136], [42, 136]], K);
      rect(44, 118, 22, 5, hatch(3, 1, 1, 1));
      line(44, 132, 66, 132, W, 1);

      poly([[76, 118], [98, 118], [100, 136], [74, 136]], K);
      rect(76, 118, 22, 5, hatch(3, 1, 1, 1));
      line(76, 132, 98, 132, W, 1);
    }, K, 2);

    // Striped sailor shirt & open pirate vest
    part(() => {
      poly([
        [49, 68 + bob], [94, 68 + bob], [95, 101 + bob], [48, 101 + bob]
      ], (x, y) => {
        // Horizontal classic pirate sailor stripes!
        return Math.floor((y - bob) / 6) % 2 === 0 ? W : hatch(3, 1, 1, 1)(x, y);
      });
      // Left open waistcoat vest panel
      poly([[49, 68 + bob], [60, 68 + bob], [59, 97 + bob], [48, 97 + bob]], xhatch(4, 1));
      // Right open waistcoat vest panel
      poly([[83, 68 + bob], [94, 68 + bob], [95, 97 + bob], [84, 97 + bob]], xhatch(4, 1));
      // Gold vest buttons
      disc(57, 79 + bob, 1.5, 1.5, W);
      disc(86, 79 + bob, 1.5, 1.5, W);
    }, K, 2);

    // Red/hatched waist sash & broad buckled belt
    part(() => {
      poly([[46, 94 + bob], [97, 94 + bob], [98, 103 + bob], [45, 103 + bob]], hatch(3, 1, -1, 1));
      rect(46, 96 + bob, 50, 5, K);
      rect(66, 93 + bob, 12, 10, W);
      rect(69, 96 + bob, 6, 4, K);
    }, K, 2);

    // Left arm akimbo on hip
    part(() => {
      poly([[49, 71 + bob], [38, 82 + bob], [41, 95 + bob], [49, 92 + bob], [46, 84 + bob], [53, 77 + bob]], stipple(0.32));
      disc(45, 96 + bob, 4.5, 4, W);
    }, K, 2);

    // Jolly smiling head with golden hoop earring
    part(() => {
      // Big hoop earring left side
      disc(49, 53 + bob, 4.5, 4.5, W);
      disc(49, 53 + bob, 2.2, 2.2, K);
      // Face
      disc(72, 49 + bob, 19, 17, (x, y) => (x < 59 && y > 49 + bob ? stipple(0.16)(x, y) : W));
      // Cheerful squinting laugh eyes!
      curve([[60, 46 + bob], [65, 42 + bob], [69, 46 + bob]], K, 2);
      curve([[76, 46 + bob], [81, 42 + bob], [86, 46 + bob]], K, 2);
      // Thick laughing eyebrows
      line(59, 40 + bob, 68, 39 + bob, K, 2);
      line(77, 39 + bob, 86, 40 + bob, K, 2);
      // Broad grin showing bright teeth
      poly([[61, 52 + bob], [84, 52 + bob], [80, 62 + bob], [73, 64 + bob], [65, 61 + bob]], K);
      poly([[63, 53 + bob], [82, 53 + bob], [80, 56 + bob], [65, 56 + bob]], W);
      line(69, 53 + bob, 69, 56 + bob, K, 1);
      line(76, 53 + bob, 76, 56 + bob, K, 1);
      // Short hair sideburns peeking under bandana
      poly([[52, 42 + bob], [57, 41 + bob], [55, 52 + bob], [51, 50 + bob]], K);
      poly([[88, 41 + bob], [92, 42 + bob], [91, 50 + bob], [87, 51 + bob]], K);
    }, K, 2);

    // Classic pirate bandana wrap with polka/weave texture
    part(() => {
      poly([
        [49, 42 + bob], [50, 29 + bob], [61, 21 + bob],
        [78, 21 + bob], [92, 29 + bob], [94, 42 + bob],
        [72, 37 + bob]
      ], (x, y) => {
        if (y < 29 + bob && x < 74) return stipple(0.28)(x, y);
        return hatch(4, 1, -1, 1)(x, y);
      });
      // Classic bandana highlight crease & little woven dot pattern
      curve([[53, 32 + bob], [68, 24 + bob], [85, 28 + bob]], W, 2);
      disc(63, 31 + bob, 2, 2, W);
      disc(77, 29 + bob, 2, 2, W);
      disc(86, 35 + bob, 1.8, 1.8, W);
      // Bandana rim knot on left
      disc(48, 39 + bob, 5, 5, hatch(3, 1, 1, 1));
    }, K, 2);

    // Raised right arm holding gleaming curved cutlass!
    const hx = 109, hy = 70 + bob - Math.round(sLift * 0.4);
    part(() => {
      poly([[90, 72 + bob], [105, 67 + bob - sLift * 0.3], [110, 74 + bob - sLift * 0.3], [94, 83 + bob]], (x, y) => (Math.floor(x / 6) % 2 === 0 ? W : hatch(3, 1, 1, 1)(x, y)));
      disc(hx, hy, 4.5, 4.5, W);
    }, K, 2);

    // Cutlass sword arcing proudly upward
    part(() => {
      const tipX = 128 + Math.round(sLift * 0.5);
      const tipY = 23 - Math.round(sLift * 0.8);
      // Guard basket & hilt
      line(hx - 4, hy + 9, hx + 4, hy - 3, K, 4);
      curve([[hx - 7, hy - 2], [hx + 7, hy - 8], [hx + 9, hy - 3]], W, 3);
      // Wide curved steel cutlass blade
      poly([
        [hx + 2, hy - 7],
        [hx + 16, hy - 23],
        [tipX, tipY],
        [tipX + 4, tipY + 14],
        [hx + 18, hy - 14],
        [hx + 8, hy - 5]
      ], (x, y) => (x < hx + 16 ? W : hatch(4, 1, 1, 1)(x, y)));
      // Razor white edge highlight
      curve([[hx + 5, hy - 8], [hx + 17, hy - 21], [tipX + 1, tipY + 2]], W, 2);
      // Fuller groove ink line
      curve([[hx + 9, hy - 8], [hx + 20, hy - 20], [tipX + 1, tipY + 10]], K, 1);
    }, K, 2);

    // Sparkle gleam flashing along blade tip
    const p = Math.max(0, Math.sin(phase * 2));
    if (p > 0.35) star(128 + Math.round(sLift * 0.5), 25 - Math.round(sLift * 0.8), Math.round(2 + (p - 0.35) * 9));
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
return char_pirate_sailor_mono;
},
function(){
const char_bakery_staff_mono = (() => {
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
  function baguette(cx, cy, angle) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI * 2 / 16;
      const lx = Math.cos(a) * 20, ly = Math.sin(a) * 7.5;
      pts.push([cx + lx * ca - ly * sa, cy + lx * sa + ly * ca]);
    }
    part(() => {
      poly(pts, (x, y) => {
        const dl = (x - cx) * sa - (y - cy) * ca;
        if (dl > 2.5) return W;
        return stipple(clamp(0.28 - dl * 0.04, 0.14, 0.52))(x, y);
      });
      // Iconic diagonal crust score slashes!
      for (const s of [-10, -2, 6, 14]) {
        const sx0 = cx + s * ca - 4 * sa, sy0 = cy + s * sa + 4 * ca;
        const sx1 = cx + (s - 3) * ca + 4 * sa, sy1 = cy + (s - 3) * sa - 4 * ca;
        line(sx0, sy0, sx1, sy1, K, 2);
        line(sx0 + 1, sy0 - 1, sx1 + 1, sy1 - 1, W, 1);
      }
    }, K, 2);
  }
  function wisp(bx, by, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k += 2.2) {
        const phase = (t * 0.65 + k * 0.7 + seed * 5) % 24;
        if (phase > 14) continue;
        const wx = bx + Math.sin(k * 0.35 - t * 0.25 + seed) * 3.8;
        const wy = by - k;
        const r = k < h - 6 ? 2.1 : 1.3;
        disc(wx, wy, r, r, W);
      }
    }, K, 1);
  }

  function drawScene(t) {
    const phase = t * Math.PI * 2 / 48;
    const bounce = Math.round(Math.abs(Math.sin(phase)) * -3);
    const sway = Math.round(Math.sin(phase) * 2);

    // Tied headscarf tail peeking behind left
    part(() => {
      poly([
        [37, 45 + bounce], [22, 54 + bounce + sway], [26, 68 + bounce + sway], [40, 62 + bounce]
      ], stipple(0.24));
      curve([[35, 49 + bounce], [27, 61 + bounce + sway]], K, 1);
    }, K, 2);

    // Shoes
    part(() => {
      disc(49, 134, 11, 5.5, K);
      disc(47, 131, 6, 2, W);
      disc(74, 134, 11, 5.5, K);
      disc(72, 131, 6, 2, W);
    }, K, 2);

    // White puffed shirt base & skirt/trousers under apron
    part(() => {
      poly([
        [36, 75 + bounce], [85, 75 + bounce], [94, 118 + bounce], [29, 118 + bounce]
      ], W);
      // Soft side shading
      poly([[73, 76 + bounce], [85, 76 + bounce], [94, 118 + bounce], [77, 118 + bounce]], stipple(0.18));
      // Lower skirt peeking below apron
      poly([[31, 114 + bounce], [92, 114 + bounce], [94, 128 + bounce], [29, 128 + bounce]], stipple(0.32));
      curve([[31, 125 + bounce], [91, 125 + bounce]], K, 2);
      // Puffed left shirt sleeve
      disc(35, 86 + bounce, 10, 12, W);
      curve([[29, 88 + bounce], [35, 95 + bounce]], K, 1);
    }, K, 2);

    // Classic bakery brown apron (woodcut vertical hatching & stitched pocket)
    part(() => {
      poly([
        [45, 76 + bounce], [78, 76 + bounce], [81, 93 + bounce],
        [91, 119 + bounce], [33, 119 + bounce], [43, 93 + bounce]
      ], (x, y) => {
        if (x < 50 && y < 108 + bounce) return stipple(0.28)(x, y);
        return hatch(4, 1, 1, 1)(x, y);
      });
      // Straps over shoulders
      rect(46, 72 + bounce, 6, 15, hatch(3, 1, 1, 1));
      rect(71, 72 + bounce, 6, 15, hatch(3, 1, 1, 1));
      // Apron waist tie band
      rect(41, 92 + bounce, 42, 6, K);
      rect(42, 93 + bounce, 40, 2, W);
      // Front patch pocket
      poly([[47, 101 + bounce], [74, 101 + bounce], [75, 113 + bounce], [46, 113 + bounce]], stipple(0.45));
      curve([[49, 104 + bounce], [72, 104 + bounce]], W, 1);
      // Stitched bottom hem
      curve([[35, 116 + bounce], [88, 116 + bounce]], W, 1);
    }, K, 2);

    // Friendly round head & warm baker smile
    part(() => {
      // Side hair framing cheeks
      disc(40, 56 + bounce, 9, 13, hatch(4, 1, -1, 1));
      disc(81, 56 + bounce, 9, 13, hatch(4, 1, -1, 1));
      // Face
      disc(61, 54 + bounce, 18, 17, (x, y) => (x < 48 && y > 54 + bounce ? stipple(0.14)(x, y) : W));
      // Warm sparkling eyes
      disc(53, 52 + bounce, 3, 4.2, K);
      rect(52, 49 + bounce, 2, 2, W);
      disc(69, 52 + bounce, 3, 4.2, K);
      rect(68, 49 + bounce, 2, 2, W);
      // Rosy stippled cheeks
      disc(47, 59 + bounce, 3, 1.8, stipple(0.4));
      disc(75, 59 + bounce, 3, 1.8, stipple(0.4));
      // Happy wide smile
      curve([[55, 60 + bounce], [61, 64 + bounce], [67, 60 + bounce]], K, 2);
      // Soft front bangs
      poly([[43, 48 + bounce], [47, 36 + bounce], [75, 36 + bounce], [79, 48 + bounce], [70, 42 + bounce], [61, 45 + bounce], [51, 42 + bounce]], hatch(4, 1, 1, 1));
    }, K, 2);

    // Classic triangular linen baker headscarf (clean bright paper white + delicate edge shade)
    part(() => {
      poly([
        [37, 46 + bounce], [39, 31 + bounce], [51, 21 + bounce],
        [72, 21 + bounce], [83, 31 + bounce], [85, 45 + bounce],
        [70, 38 + bounce], [51, 38 + bounce]
      ], (x, y) => {
        if (y > 35 + bounce || x > 74) return stipple(0.24)(x, y);
        return W;
      });
      curve([[42, 34 + bounce], [61, 25 + bounce], [79, 34 + bounce]], K, 1);
      curve([[40, 42 + bounce], [61, 35 + bounce], [82, 42 + bounce]], K, 2);
      curve([[45, 29 + bounce], [60, 23 + bounce]], W, 2);
    }, K, 2);

    // Fresh crusty baguettes poking up out of basket!
    const by = bounce;
    baguette(96, 76 + by, -1.05);
    baguette(108, 72 + by, -1.25);
    baguette(121, 77 + by, -1.42);

    // Woven wicker bread basket held on right side
    part(() => {
      const bPts = [
        [76, 86 + by], [134, 86 + by], [126, 118 + by], [84, 118 + by]
      ];
      poly(bPts, (x, y) => {
        // Authentic woven wicker checkerboard hatch!
        const row = Math.floor((y - by) / 6);
        const col = Math.floor((x + (row & 1) * 4) / 8);
        const localY = ((y - by) % 6 + 6) % 6;
        const localX = ((x + (row & 1) * 4) % 8 + 8) % 8;
        if (localY === 0 || localX === 0) return K;
        if (localY < 2) return W;
        return (row + col) % 2 === 0 ? stipple(0.32)(x, y) : stipple(0.55)(x, y);
      });
      // Thick braided basket rim
      rect(73, 83 + by, 64, 7, W);
      for (let x = 76; x < 133; x += 6) {
        line(x, 83 + by, x + 3, 89 + by, K, 2);
      }
      // Subtle lower basket curve shadow
      line(84, 114 + by, 126, 114 + by, K, 2);
    }, K, 3);

    // Left arm & hand hugging basket front
    part(() => {
      poly([[35, 92 + by], [54, 102 + by], [78, 99 + by], [78, 108 + by], [50, 112 + by], [30, 99 + by]], W);
      disc(80, 103 + by, 5, 4.5, W);
      line(79, 101 + by, 83, 101 + by, K, 1);
      line(79, 104 + by, 83, 104 + by, K, 1);
    }, K, 2);

    // Rising warm aroma wisps & tiny golden sparkles above baguettes
    wisp(95, 56 + by, 24, t, 0);
    wisp(113, 50 + by, 26, t, 1.8);
    wisp(126, 58 + by, 20, t, 3.4);

    const g1 = Math.max(0, Math.sin(phase * 2));
    if (g1 > 0.35) star(100, 32 + by, Math.round(2 + (g1 - 0.35) * 6));
    const g2 = Math.max(0, Math.sin(phase * 2 + 2.1));
    if (g2 > 0.4) star(125, 38 + by, Math.round(2 + (g2 - 0.4) * 5));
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
return char_bakery_staff_mono;
},
function(){
const char_florist_staff_mono = (() => {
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
  function sunflower(cx, cy, r) {
    part(() => {
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI * 2 / 10;
        disc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 4, 4, W);
      }
      disc(cx, cy, r * 0.62, r * 0.62, (x, y) => (((x + y) & 1) === 0 ? K : ((x & 3) === 0 && (y & 3) === 0 ? W : stipple(0.75)(x, y))));
      disc(cx - 2, cy - 2, 1.5, 1.5, W);
    }, K, 2);
  }
  function tulip(cx, cy, tilt, dark) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const tr = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    part(() => {
      poly([
        tr(-9, -10), tr(-4, -2), tr(0, -12), tr(4, -2), tr(9, -10),
        tr(10, 4), tr(5, 11), tr(-5, 11), tr(-10, 4)
      ], dark ? stipple(0.36) : stipple(0.18));
      curve([tr(-6, -4), tr(-5, 5), tr(-1, 8)], W, 2);
      curve([tr(0, -8), tr(0, 7)], K, 1);
      curve([tr(6, -3), tr(5, 6)], K, 1);
    }, K, 2);
  }

  function drawScene(t) {
    const phase = t * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(phase) * 2);
    const sway = Math.round(Math.sin(phase) * 3);

    // Shoes
    part(() => {
      disc(44, 134, 10, 5, K);
      disc(42, 131, 5, 2, W);
      disc(69, 134, 10, 5, K);
      disc(67, 131, 5, 2, W);
    }, K, 2);

    // Soft rounded long bob hair flowing behind shoulders
    part(() => {
      poly([
        [30, 50 + bob], [26, 78 + bob], [36, 90 + bob], [76, 90 + bob],
        [86, 78 + bob], [82, 48 + bob]
      ], hatch(4, 1, -1, 1));
      curve([[31, 56 + bob], [29, 77 + bob]], W, 2);
      curve([[81, 56 + bob], [83, 76 + bob]], K, 1);
    }, K, 2);

    // White blouse & crisp pleated florist apron
    part(() => {
      poly([[33, 74 + bob], [79, 74 + bob], [84, 126 + bob], [28, 126 + bob]], W);
      poly([[37, 76 + bob], [75, 76 + bob], [82, 125 + bob], [30, 125 + bob]], (x, y) => {
        if (x < 44 && y < 110 + bob) return stipple(0.22)(x, y);
        return bayer(x, y) < 0.48 ? K : W;
      });
      rect(39, 72 + bob, 6, 12, hatch(3, 1, 1, 1));
      rect(67, 72 + bob, 6, 12, hatch(3, 1, 1, 1));
      rect(43, 98 + bob, 24, 14, stipple(0.32));
      line(45, 101 + bob, 65, 101 + bob, W, 1);
      // Little flower tag peeking from apron pocket
      poly([[56, 98 + bob], [59, 92 + bob], [62, 98 + bob]], W);
      rect(34, 90 + bob, 44, 5, K);
      rect(35, 91 + bob, 42, 1, W);
      curve([[31, 122 + bob], [80, 122 + bob]], W, 2);
      disc(29, 88 + bob, 8, 10, W);
      disc(26, 99 + bob, 4.5, 4.5, W);
    }, K, 2);

    // Cute rounded face + soft layered hair crown & side locks (no egg head!)
    part(() => {
      disc(56, 53 + bob, 18, 16, (x, y) => (x < 44 && y > 54 + bob ? stipple(0.14)(x, y) : W));
      // Warm sparkling eyes
      disc(48, 52 + bob, 3.2, 4.4, K);
      rect(47, 49 + bob, 2, 2, W);
      disc(64, 52 + bob, 3.2, 4.4, K);
      rect(63, 49 + bob, 2, 2, W);
      disc(42, 58 + bob, 3, 1.6, stipple(0.38));
      disc(70, 58 + bob, 3, 1.6, stipple(0.38));
      curve([[50, 59 + bob], [56, 63 + bob], [62, 59 + bob]], K, 2);
      // Full rounded fluffy hair crown & framing side locks
      poly([
        [30, 58 + bob], [29, 41 + bob], [37, 26 + bob], [56, 21 + bob],
        [74, 26 + bob], [83, 41 + bob], [82, 58 + bob],
        [73, 45 + bob], [64, 41 + bob], [56, 46 + bob],
        [46, 41 + bob], [39, 46 + bob]
      ], hatch(4, 1, 1, 1));
      curve([[35, 38 + bob], [48, 25 + bob], [66, 25 + bob]], W, 2.5);
      // Cute side bangs tucking around cheeks
      poly([[32, 48 + bob], [39, 47 + bob], [38, 66 + bob], [31, 61 + bob]], hatch(4, 1, -1, 1));
      poly([[73, 47 + bob], [80, 48 + bob], [81, 61 + bob], [74, 66 + bob]], hatch(4, 1, -1, 1));
      // Iconic bright flower/leaf hairclip on left bangs!
      disc(38, 35 + bob, 4.5, 4, W);
      disc(38, 35 + bob, 1.5, 1.5, K);
    }, K, 2);

    // Big overflowing bouquet with clearly separated tulips + sunflower!
    const bx = 104 + sway, by = 80 + bob;
    part(() => {
      poly([
        [bx - 27, by - 14], [bx + 29, by - 12], [bx + 12, by + 44], [bx - 12, by + 44]
      ], W);
      poly([
        [bx + 4, by - 12], [bx + 29, by - 12], [bx + 12, by + 44], [bx + 2, by + 44]
      ], stipple(0.24));
      line(bx - 17, by - 6, bx - 7, by + 39, K, 1);
      line(bx + 16, by - 6, bx + 7, by + 39, K, 1);
      // Crisp dark bow cinching paper wrap
      rect(bx - 16, by + 19, 32, 6, K);
      poly([[bx - 14, by + 22], [bx - 22, by + 15], [bx - 22, by + 29]], stipple(0.32));
      poly([[bx + 14, by + 22], [bx + 22, by + 15], [bx + 22, by + 29]], stipple(0.32));
      poly([[bx - 4, by + 22], [bx - 12, by + 37], [bx - 5, by + 35]], hatch(3, 1, 1, 1));
      poly([[bx + 4, by + 22], [bx + 12, by + 37], [bx + 5, by + 35]], hatch(3, 1, -1, 1));
    }, K, 2);

    // Bouquet leaves framing flowers
    part(() => {
      poly([[bx - 25, by - 10], [bx - 34, by - 27], [bx - 16, by - 17]], hatch(3, 1, 1, 1));
      poly([[bx + 24, by - 10], [bx + 34, by - 26], [bx + 15, by - 17]], hatch(3, 1, -1, 1));
      poly([[bx - 7, by - 22], [bx, by - 40], [bx + 7, by - 22]], hatch(3, 1, 1, 1));
    }, K, 2);

    // Distinct tulips flanking left & right + cheerful sunflower centered in front!
    tulip(bx - 19, by - 22, -0.42, true);
    tulip(bx + 19, by - 20, 0.42, false);
    sunflower(bx, by - 11, 11);

    // Right hand & sleeve cradling bouquet
    part(() => {
      poly([[63, 91 + bob], [82, 100 + bob], [bx - 6, by + 22], [bx - 10, by + 30], [75, 109 + bob], [59, 100 + bob]], W);
      disc(bx - 7, by + 25, 4.8, 4.5, W);
      line(bx - 8, by + 23, bx - 4, by + 23, K, 1);
      line(bx - 8, by + 26, bx - 4, by + 26, K, 1);
    }, K, 2);

    // Drifting crisp flower petals & sparkles
    for (let i = 0; i < 3; i++) {
      const f = (t + i * 16) % 48;
      const py = 26 + f * 1.45;
      const px0 = (i === 0 ? 131 : i === 1 ? 81 : 121) + Math.sin(f * 0.25 + i) * 7;
      if (py < 120) {
        part(() => {
          disc(px0, py, 3.2, 2, i % 2 === 0 ? W : stipple(0.28));
        }, K, 1);
      }
    }
    const g1 = Math.max(0, Math.sin(phase * 2));
    if (g1 > 0.3) star(128, 34 + bob, Math.round(2 + (g1 - 0.3) * 7));
    const g2 = Math.max(0, Math.sin(phase * 2 + 2.3));
    if (g2 > 0.35) star(85, 29 + bob, Math.round(2 + (g2 - 0.35) * 5));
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
return char_florist_staff_mono;
},
function(){
const char_train_driver_mono = (() => {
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
    const breath = Math.round(Math.sin(phase) * 1.5);
    const snap = Math.sin(phase) > 0.3 ? -2 : 0; // crisp pointing gesture beat

    // Polished conductor shoes
    part(() => {
      disc(44, 134, 11, 5.5, K);
      curve([[38, 131], [47, 131]], W, 2);
      disc(72, 134, 11, 5.5, K);
      curve([[66, 131], [75, 131]], W, 2);
    }, K, 2);

    // Crisp navy uniform trousers
    part(() => {
      poly([[37, 106 + breath], [57, 106 + breath], [55, 131], [35, 131]], xhatch(4, 1));
      poly([[59, 106 + breath], [79, 106 + breath], [81, 131], [61, 131]], xhatch(4, 1));
      // Center trouser crease highlights
      line(44, 110 + breath, 43, 128, W, 1);
      line(71, 110 + breath, 72, 128, W, 1);
    }, K, 2);

    // Left arm hanging neatly in white glove
    part(() => {
      poly([[30, 74 + breath], [41, 74 + breath], [39, 104 + breath], [28, 104 + breath]], xhatch(4, 1));
      line(31, 78 + breath, 30, 99 + breath, W, 1);
      // Sleeve cuff stripes
      line(29, 98 + breath, 39, 98 + breath, W, 2);
      // White glove
      disc(33, 107 + breath, 5, 5.5, W);
    }, K, 2);

    // Sharp double-breasted train driver coat
    part(() => {
      poly([
        [34, 71 + breath], [82, 71 + breath], [86, 111 + breath], [30, 111 + breath]
      ], (x, y) => {
        if (x < 46) return stipple(0.45)(x, y);
        return xhatch(4, 1)(x, y);
      });
      // Crisp white collared shirt V & red/dark tie
      poly([[50, 71 + breath], [66, 71 + breath], [58, 86 + breath]], W);
      poly([[56, 72 + breath], [60, 72 + breath], [61, 83 + breath], [58, 87 + breath], [55, 83 + breath]], K);
      // Coat lapels with white edge highlight
      curve([[48, 72 + breath], [55, 88 + breath]], W, 2);
      curve([[68, 72 + breath], [61, 88 + breath]], W, 2);
      // Shoulder epaulets
      rect(31, 69 + breath, 13, 5, W);
      rect(72, 69 + breath, 13, 5, W);
      // Double-breasted gleaming brass buttons (crisp white dots with dark ring)
      for (const ry of [88, 97, 105]) {
        disc(51, ry + breath, 2.3, 2.3, W);
        disc(65, ry + breath, 2.3, 2.3, W);
      }
      // Coat waist line & flap pocket
      line(31, 100 + breath, 84, 100 + breath, K, 2);
      rect(68, 99 + breath, 12, 3, W);
      // Chest badge pocket
      rect(39, 82 + breath, 9, 4, W);
      // Center seam
      line(58, 87 + breath, 58, 110 + breath, K, 2);
    }, K, 2);

    // Determined smiling conductor head
    part(() => {
      disc(58, 52 + breath, 17, 16, (x, y) => (x < 47 && y > 52 + breath ? stipple(0.14)(x, y) : W));
      // Hair sideburns under cap
      poly([[40, 44 + breath], [45, 44 + breath], [44, 57 + breath], [39, 55 + breath]], K);
      poly([[71, 44 + breath], [76, 44 + breath], [77, 55 + breath], [72, 57 + breath]], K);
      // Crisp confident eyes looking toward pointing hand
      rect(50, 50 + breath, 4, 6, K);
      rect(50, 50 + breath, 2, 2, W);
      rect(63, 50 + breath, 4, 6, K);
      rect(63, 50 + breath, 2, 2, W);
      // Sharp brows
      line(48, 46 + breath, 56, 47 + breath, K, 2);
      line(61, 47 + breath, 69, 46 + breath, K, 2);
      // Determined grin
      curve([[53, 60 + breath], [58, 62 + breath], [64, 59 + breath]], K, 1.5);
    }, K, 2);

    // Iconic peaked conductor visor cap!
    part(() => {
      // Flat flared navy crown
      poly([
        [33, 39 + breath], [28, 25 + breath], [48, 18 + breath],
        [72, 18 + breath], [88, 25 + breath], [83, 39 + breath]
      ], (x, y) => {
        if (y < 25 + breath) return stipple(0.32)(x, y);
        return xhatch(4, 1)(x, y);
      });
      // Glossy top piping highlight
      curve([[30, 26 + breath], [58, 19 + breath], [86, 26 + breath]], W, 2);
      // Cap band & shiny brass emblem badge
      rect(35, 36 + breath, 46, 7, K);
      line(37, 37 + breath, 79, 37 + breath, W, 1);
      // Winged emblem centerpiece
      poly([[48, 30 + breath], [68, 30 + breath], [65, 35 + breath], [51, 35 + breath]], W);
      disc(58, 32 + breath, 3.2, 3.2, K);
      px(58, 31 + breath, W);
      // Shiny dark lacquered visor brim angled forward
      poly([
        [35, 42 + breath], [81, 42 + breath], [77, 48 + breath], [39, 48 + breath]
      ], K);
      curve([[40, 44 + breath], [59, 45 + breath]], W, 2);
    }, K, 3);

    // Right arm decisively raised in "Pointing and Calling" (shisa kanko)!
    const hy = 72 + breath + snap;
    part(() => {
      poly([
        [78, 74 + breath], [108, hy - 3], [110, hy + 8], [80, 86 + breath]
      ], xhatch(4, 1));
      curve([[81, 76 + breath], [106, hy - 2]], W, 2);
      // Gold sleeve cuff stripes
      line(101, hy - 2, 102, hy + 8, W, 2);
      line(105, hy - 2, 106, hy + 7, W, 2);
    }, K, 2);

    // Crisp white gloved hand pointing straight forward!
    part(() => {
      disc(114, hy + 2, 6, 5.5, W);
      // Pointing index finger
      rect(116, hy - 2, 16, 4, W);
      // Curled thumb & knuckle detail
      disc(114, hy - 4, 3, 2.5, W);
      line(115, hy + 2, 119, hy + 2, K, 1);
      line(115, hy + 5, 119, hy + 5, K, 1);
    }, K, 2);

    // Sharp decisive "YOSH!" motion lines & sparkle on pointed fingertip & cap emblem!
    if (snap < 0) {
      part(() => {
        line(125, hy - 12, 130, hy - 7, W, 1);
        line(134, hy, 139, hy, W, 1);
        line(125, hy + 10, 130, hy + 6, W, 1);
      }, K, 1);
    }

    const g1 = Math.max(0, Math.sin(phase * 2));
    if (g1 > 0.35) star(133, hy - 5, Math.round(2 + (g1 - 0.35) * 7));
    const g2 = Math.max(0, Math.sin(phase * 2 + 2.5));
    if (g2 > 0.4) star(64, 29 + breath, Math.round(2 + (g2 - 0.4) * 5));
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
return char_train_driver_mono;
},
function(){
const char_lifeguard_beach_mono = (() => {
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
    const stepL = Math.round(Math.max(0, Math.sin(phase)) * 6);
    const stepR = Math.round(Math.max(0, -Math.sin(phase)) * 6);
    const bob = Math.round(Math.abs(Math.sin(phase)) * -3);

    // Stepping legs & beach flip-flops
    part(() => {
      poly([[44, 108 + bob], [58, 108 + bob], [57, 128 - stepL], [43, 128 - stepL]], stipple(0.22));
      rect(41, 126 - stepL, 18, 6, K);
      line(43, 129 - stepL, 57, 129 - stepL, W, 2);

      poly([[68, 108 + bob], [82, 108 + bob], [83, 128 - stepR], [69, 128 - stepR]], stipple(0.3));
      rect(67, 126 - stepR, 18, 6, K);
      line(69, 129 - stepR, 83, 129 - stepR, W, 2);
    }, K, 2);

    // Swim shorts with clean side racing stripes
    part(() => {
      poly([[39, 96 + bob], [87, 96 + bob], [90, 114 + bob], [66, 114 + bob], [63, 106 + bob], [60, 114 + bob], [36, 114 + bob]], xhatch(4, 1));
      line(41, 99 + bob, 38, 112 + bob, W, 2);
      line(85, 99 + bob, 88, 112 + bob, W, 2);
      curve([[60, 98 + bob], [63, 103 + bob], [66, 98 + bob]], W, 1);
    }, K, 2);

    // Clean hatched lifeguard shirt with bold rescue cross & gleaming whistle
    part(() => {
      poly([[36, 68 + bob], [90, 68 + bob], [92, 98 + bob], [34, 98 + bob]], (x, y) => {
        if (x < 50 && y < 86 + bob) return stipple(0.24)(x, y);
        return stipple(0.42)(x, y);
      });
      // Left arm & hand
      poly([[36, 68 + bob], [23, 79 + bob], [27, 91 + bob], [39, 84 + bob]], stipple(0.36));
      poly([[25, 86 + bob], [34, 86 + bob], [35, 102 + bob], [26, 102 + bob]], stipple(0.18));
      disc(30, 104 + bob, 5, 4.5, W);
      // White collar trim & lanyard
      curve([[51, 69 + bob], [63, 75 + bob], [75, 69 + bob]], W, 2);
      curve([[53, 72 + bob], [63, 86 + bob], [73, 72 + bob]], W, 2);
      // Crisp high-contrast whistle with black ink halo!
      disc(63, 87 + bob, 6, 4.5, K);
      poly([[59, 85 + bob], [69, 85 + bob], [69, 90 + bob], [61, 90 + bob]], W);
      disc(61, 88 + bob, 2.8, 2.8, W);
      px(61, 88 + bob, K);
    }, K, 2);

    // Warm tanned smiling head + rounded hair + unmistakable sunglasses
    part(() => {
      disc(63, 51 + bob, 19, 17, (x, y) => (x < 52 && y > 52 + bob ? stipple(0.2)(x, y) : W));
      // Clear friendly eyes!
      disc(55, 50 + bob, 3.2, 4.5, K);
      rect(54, 47 + bob, 2, 2, W);
      disc(71, 50 + bob, 3.2, 4.5, K);
      rect(70, 47 + bob, 2, 2, W);
      // Bright wide smile
      poly([[55, 57 + bob], [71, 57 + bob], [67, 63 + bob], [59, 63 + bob]], W);
      line(55, 57 + bob, 71, 57 + bob, K, 1.5);
      // Rounded fluffy beach hair (no pointy ears!)
      poly([
        [42, 48 + bob], [42, 33 + bob], [49, 23 + bob], [63, 20 + bob],
        [77, 23 + bob], [84, 33 + bob], [84, 48 + bob],
        [76, 41 + bob], [63, 39 + bob], [50, 41 + bob]
      ], xhatch(4, 1));
      curve([[48, 28 + bob], [63, 22 + bob], [76, 27 + bob]], W, 2.5);
      // Bold sunglasses perched neatly on forehead!
      poly([[46, 33 + bob], [60, 33 + bob], [59, 41 + bob], [47, 41 + bob]], K);
      poly([[66, 33 + bob], [80, 33 + bob], [79, 41 + bob], [67, 41 + bob]], K);
      line(60, 35 + bob, 66, 35 + bob, W, 2);
      line(49, 35 + bob, 54, 39 + bob, W, 2);
      line(69, 35 + bob, 74, 39 + bob, W, 2);
    }, K, 2);

    // Smooth rounded rescue torpedo tube hugged clearly on right side!
    const bx = 111, by = 92 + bob;
    part(() => {
      // Rounded capsule float (no sharp surfboard tip!)
      disc(bx, by - 25, 13, 13, (x, y) => (x < bx - 2 ? W : stipple(0.28)(x, y)));
      disc(bx, by + 23, 13, 13, (x, y) => (x < bx - 2 ? W : stipple(0.32)(x, y)));
      poly([[bx - 13, by - 25], [bx + 13, by - 25], [bx + 13, by + 23], [bx - 13, by + 23]], (x, y) => {
        if (x < bx - 3) return W;
        return stipple(clamp((x - bx + 4) / 17 * 0.44 + 0.14, 0.12, 0.56))(x, y);
      });
      // Ribbed horizontal grip straps
      for (const ry of [-14, 0, 14]) {
        curve([[bx - 13, by + ry], [bx, by + ry + 3], [bx + 13, by + ry]], K, 2.5);
        curve([[bx - 11, by + ry - 2], [bx, by + ry + 1]], W, 1);
      }
      // Glossy curved left highlight streak
      line(bx - 8, by - 25, bx - 8, by + 22, W, 2);
      // Thick white loop strap on top
      curve([[bx - 6, by - 36], [bx, by - 45], [bx + 6, by - 36]], W, 2.5);
    }, K, 3);

    // Right arm hugging rescue float clearly
    part(() => {
      poly([[84, 71 + bob], [100, 74 + bob], [116, 86 + bob], [110, 94 + bob], [92, 85 + bob], [82, 82 + bob]], stipple(0.18));
      disc(112, 90 + bob, 5, 4.5, W);
      line(110, 88 + bob, 114, 88 + bob, K, 1);
      line(110, 91 + bob, 114, 91 + bob, K, 1);
    }, K, 2);

    // Sparkling whistle & sunglasses glints!
    const g1 = Math.max(0, Math.sin(phase * 2));
    if (g1 > 0.25) star(64, 84 + bob, Math.round(2 + (g1 - 0.25) * 8));
    const g2 = Math.max(0, Math.sin(phase * 2 + 2.2));
    if (g2 > 0.4) star(77, 34 + bob, Math.round(2 + (g2 - 0.4) * 5));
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
return char_lifeguard_beach_mono;
},
function(){
const char_baseball_batter_mono = (() => {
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
    const waggle = Math.sin(phase) * 0.22; // smooth timing rock of the bat!
    const bob = Math.round(Math.sin(phase * 2) * 1.5);
    const kneeFlex = Math.round(Math.sin(phase) * 1.5);

    // Wooden baseball bat poised over shoulder (rotates smoothly around hands!)
    const hx = 68, hy = 72 + bob;
    const batAng = -2.35 + waggle;
    const ca = Math.cos(batAng), sa = Math.sin(batAng);
    const bp = (len, w) => [hx + len * ca - w * sa, hy + len * sa + w * ca];

    part(() => {
      // Tapered wood barrel with realistic woodgrain highlight line
      poly([
        bp(-10, -2.5), bp(16, -2.5), bp(42, -5.5), bp(62, -7.2),
        bp(67, -5.2), bp(67, 5.2), bp(62, 7.2), bp(42, 5.5), bp(16, 2.5), bp(-10, 2.5)
      ], (x, y) => {
        const proj = (x - hx) * (-sa) + (y - hy) * ca;
        if (proj < -1.5) return W;
        return hatch(4, 1, 1, 1)(x, y);
      });
      // Tape grip wrap at handle
      poly([bp(-10, -3), bp(14, -3), bp(14, 3), bp(-10, 3)], K);
      for (const s of [-5, 1, 7]) {
        const g0 = bp(s, -3), g1 = bp(s + 2, 3);
        line(g0[0], g0[1], g1[0], g1[1], W, 1);
      }
      // Knob
      const kn = bp(-12, 0);
      disc(kn[0], kn[1], 4, 4, W);
      // Barrel gloss streak
      const h0 = bp(28, -3.5), h1 = bp(58, -4.5);
      line(h0[0], h0[1], h1[0], h1[1], W, 2);
    }, K, 2);

    // Wide planted batting stance legs & pinstripe pants
    part(() => {
      // Back left leg
      poly([[71, 102 + bob], [91, 102 + bob], [88, 128], [67, 128]], (x, y) => (x % 7 === 0 ? K : W));
      // Dark stirrup socks
      rect(66, 118, 22, 11, xhatch(4, 1));
      // Cleat
      poly([[63, 128], [89, 128], [94, 136], [62, 136]], K);
      line(66, 131, 88, 131, W, 2);
    }, K, 2);
    part(() => {
      // Front stepped leg
      poly([[84 + kneeFlex, 102 + bob], [105 + kneeFlex, 102 + bob], [116, 128], [94, 128]], (x, y) => (x % 7 === 0 ? K : stipple(0.14)(x, y)));
      rect(93, 118, 23, 11, xhatch(4, 1));
      poly([[92, 128], [119, 128], [124, 136], [90, 136]], K);
      line(96, 131, 116, 131, W, 2);
    }, K, 2);

    // Classic pinstripe baseball jersey torso
    part(() => {
      poly([
        [72, 66 + bob], [104, 66 + bob], [107, 104 + bob], [69, 104 + bob]
      ], (x, y) => {
        if (Math.abs((x - 71) % 7) === 0) return K;
        return x > 94 ? stipple(0.22)(x, y) : W;
      });
      // Center jersey button line
      line(88, 68 + bob, 88, 98 + bob, K, 2);
      // Dark undershirt shoulder sleeve
      poly([[67, 68 + bob], [82, 68 + bob], [81, 84 + bob], [66, 84 + bob]], hatch(4, 1, -1, 1));
      // Belt & buckle
      rect(69, 98 + bob, 37, 6, K);
      rect(85, 97 + bob, 9, 8, W);
      rect(88, 99 + bob, 3, 4, K);
    }, K, 2);

    // Determined focused face looking toward pitcher right
    part(() => {
      disc(91, 47 + bob, 16, 15, (x, y) => (x < 81 && y > 48 + bob ? stipple(0.16)(x, y) : W));
      // Sharp focused eye looking right
      rect(95, 45 + bob, 4, 6, K);
      rect(95, 45 + bob, 2, 2, W);
      line(93, 42 + bob, 102, 43 + bob, K, 2);
      // Jawline & focused expression
      line(97, 55 + bob, 102, 54 + bob, K, 1.5);
    }, K, 2);

    // Batting helmet with glossy shell highlight & earflap!
    part(() => {
      poly([
        [72, 48 + bob], [73, 30 + bob], [84, 21 + bob],
        [102, 21 + bob], [112, 31 + bob], [112, 40 + bob],
        [94, 38 + bob], [82, 42 + bob], [82, 53 + bob], [73, 53 + bob]
      ], (x, y) => {
        if (y < 29 + bob && x < 98) return stipple(0.28)(x, y);
        return xhatch(4, 1)(x, y);
      });
      // Glossy helmet shell shine arc
      curve([[79, 29 + bob], [92, 23 + bob], [103, 27 + bob]], W, 3);
      // Prominent right-facing visor bill
      poly([[102, 34 + bob], [125, 36 + bob], [123, 41 + bob], [101, 40 + bob]], K);
      line(105, 36 + bob, 121, 37 + bob, W, 1);
      // Earflap hole rivet
      disc(79, 47 + bob, 2.2, 2.2, W);
    }, K, 3);

    // Arms & batting gloves gripping bat handle tightly
    part(() => {
      // Back arm
      poly([[94, 70 + bob], [80, 68 + bob], [70, 70 + bob], [70, 78 + bob], [95, 79 + bob]], W);
      // Front arm sleeve & forearm crossing body
      poly([[71, 69 + bob], [66, 77 + bob], [72, 82 + bob], [82, 76 + bob]], stipple(0.22));
      // Batting gloves clasped at handle
      disc(hx - 1, hy + 2, 5, 4.5, W);
      disc(hx + 3, hy - 3, 5, 4.5, W);
      line(hx - 3, hy + 1, hx + 5, hy - 1, K, 1);
    }, K, 2);

    // Dynamic bat waggle arcs & glint sparkle on barrel tip
    const tip = bp(63, 0);
    if (Math.abs(Math.sin(phase)) > 0.72) {
      part(() => {
        line(tip[0] - 8, tip[1] - 10, tip[0] + 4, tip[1] - 14, W, 1);
        line(tip[0] - 11, tip[1] - 4, tip[0] - 3, tip[1] - 7, W, 1);
      }, K, 1);
    }
    const gl = Math.max(0, Math.sin(phase * 2));
    if (gl > 0.35) star(tip[0] + 2, tip[1] - 4, Math.round(2 + (gl - 0.35) * 7));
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
return char_baseball_batter_mono;
}
]);
