window.pixelBatch("9431-mono",[
function(){
const ani_budgie_blue_mono = (() => {
  // 青いセキセイインコ 12fps・48コマ
  const W = 156, N = W * W, F = 48;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let target = buf, x0 = W, y0 = W, x1 = 0, y1 = 0;

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const px = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > W - 6 || iy > W - 6) return;
    const v = typeof c === 'function' ? c(ix, iy) : c;
    if (!v) return;
    target[iy * W + ix] = v;
    if (ix < x0) x0 = ix; if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy; if (iy > y1) y1 = iy;
  };
  const layer = (fn, thick = 2) => {
    target = tmp; x0 = y0 = W; x1 = y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const r2 = thick * thick + 0.35, n = Math.ceil(thick);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (!tmp[i] || thick <= 0) continue;
      if (tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W]) continue;
      for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const nx = x + dx, ny = y + dy;
        if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) buf[ny * W + nx] = 1;
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
    }
  };
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  };
  const poly = (pts, c) => {
    let lo = W, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.13, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
      }
    }
  };
  const seg = (ax, ay, bx, by, r0, r1, c) => {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2);
        const rr = r0 + (r1 - r0) * t;
        if ((x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= rr * rr) px(x, y, c);
      }
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.65) => seg(ax, ay, bx, by, r, r, c);

  // Airy sky-blue budgie plumage rendered as light halftone + crisp white highlight
  const skyBlue = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return bayer(x, y) < clamp(0.18 + u * 0.16 + v * 0.18) ? 1 : 2;
  };

  const drawFrame = (t) => {
    buf.fill(0);
    const ph = (t / F) * Math.PI * 2;
    const headBob = Math.sin(ph * 2) * 1.6;
    const headTilt = Math.sin(ph) * 0.11;
    // Small cheerful wing flutter bursts
    const flutter = (t >= 10 && t <= 20) ? Math.sin((t - 10) * Math.PI * 0.5) * 5.2 : 0;
    const tailBob = Math.sin(ph * 2 - 0.6) * 2.5;
    const blink = (t >= 34 && t <= 36);

    // 1. Sturdy rustic branch perch with bark grain & cute tiny leaf
    layer(() => {
      for (let x = 24; x <= 122; x++) {
        const by = 112 + Math.sin((x - 24) * 0.05) * 3.0;
        const thick = 5.6 - (x > 98 ? (x - 98) * 0.1 : 0);
        for (let y = Math.floor(by - thick); y <= Math.ceil(by + thick); y++) {
          const v = (y - by) / thick;
          let c = bayer(x, y) < clamp(0.45 + v * 0.34) ? 1 : 2;
          if (v < -0.35 && ((x + Math.round(by)) % 9 < 5)) c = 2;
          if (Math.abs(v - 0.1) < 0.2 && ((x % 14) < 8)) c = 1;
          px(x, y, c);
        }
      }
      // Small leafy sprout on left twig
      ell(38, 102, 8.5, 4.2, (x, y) => Math.abs(y - 102) < 0.8 ? 2 : (bayer(x, y) < 0.55 ? 1 : 2), -0.45);
    }, 2.4);

    // 2. Long tapered sky-blue tail sloping down-right
    layer(() => {
      poly([[84, 88], [104, 88], [128, 134 + tailBob], [116, 137 + tailBob]], (x, y) => {
        const u = (y - 88) / 48;
        const shaft = Math.abs((x - 94) - u * 26) < 1.1;
        if (shaft) return 1;
        return bayer(x, y) < clamp(0.26 + u * 0.38) ? 1 : 2;
      });
    }, 2.4);

    // 3. Plump upright sky-blue body
    layer(() => {
      ell(74, 79, 23, 29, skyBlue(74, 79, 23, 29), -0.22);
      // Soft feather curve ticks on rounded breast
      for (let k = 0; k < 4; k++) {
        const fy = 74 + k * 7;
        line(58 + k * 1.5, fy, 64 + k * 1.5, fy + 2, 1, 0.55);
      }
    }, 2.6);

    // 4. Gripping slender budgie toes clasping the branch
    layer(() => {
      for (const fx of [62, 76]) {
        seg(fx, 103, fx - 2, 111, 2.3, 2.1, (x, y) => bayer(x, y) < 0.3 ? 1 : 2);
        ell(fx - 4, 111, 3.0, 4.5, (x, y) => bayer(x, y) < 0.3 ? 1 : 2);
        ell(fx + 1, 111, 3.0, 4.5, (x, y) => bayer(x, y) < 0.3 ? 1 : 2);
      }
    }, 1.8);

    // 5. Iconic barred/scalloped budgie wing (flutters outward lightly!)
    layer(() => {
      const wx = 84 + flutter * 0.85, wy = 77 - flutter * 0.55;
      ell(wx, wy, 15, 27, (x, y) => {
        const dx = (x - wx) / 15, dy = (y - wy) / 27;
        // Scalloped black-and-white budgie wing bar pattern!
        const row = Math.floor((y - (wy - 26)) / 6.5);
        const phaseX = (x + (row % 2) * 4) % 9;
        const localY = (y - (wy - 26)) % 6.5;
        // Characteristic dark scalloped crescent markings inside bright white feather edges
        const isDarkSpot = (phaseX > 1.5 && phaseX < 6.8 && localY > 1.5 && localY < 4.9);
        if (dy > 0.45) return bayer(x, y) < (isDarkSpot ? 0.85 : 0.35) ? 1 : 2;
        if (isDarkSpot) return 1;
        return bayer(x, y) < (Math.abs(dx) > 0.72 ? 0.14 : 0.04) ? 1 : 2;
      }, -0.34 - flutter * 0.06);
      // Shoulder feather bar highlight
      line(wx - 7, wy - 18, wx + 4, wy - 12, 2, 0.7);
    }, 2.4);

    // 6. Head with striped crown, clean white face mask, cheek patch & hooked beak!
    const hx = 64, hy = 41 + headBob;
    const ca = Math.cos(headTilt), sa = Math.sin(headTilt);
    const rot = (dx, dy) => [hx + dx * ca - dy * sa, hy + dx * sa + dy * ca];

    layer(() => {
      // Main rounded budgie skull
      ell(hx, hy, 21, 20, (x, y) => {
        const dx = x - hx, dy = y - hy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        // Crisp fine wavy black head-bars across top crown & nape!
        if (v < -4 || u > 6) {
          const bar = Math.sin((u * 0.12 + v * 0.92) * 1.45);
          if (bar > 0.32 && u > -11) return 1;
          return 2;
        }
        // Bright clean snowy-white budgie face mask
        return 2;
      }, headTilt);

      // Iconic blue-toned cheek patch (mid-tone dot) + 3 little throat necklace spots!
      const [cx1, cy1] = rot(-3, 7);
      ell(cx1, cy1, 4.2, 3.0, (x, y) => bayer(x, y) < 0.62 ? 1 : 2, headTilt);
      for (const [sx, sy] of [[-10, 12], [-5, 14.5], [1, 15.5]]) {
        const [tx, ty] = rot(sx, sy);
        ell(tx, ty, 2.0, 2.0, 1);
      }

      // Cere + cute curved hooked parakeet beak facing left
      const [bx0, by0] = rot(-20, -1);
      ell(bx0, by0, 4.4, 3.5, (x, y) => bayer(x, y) < 0.38 ? 1 : 2, headTilt);
      px(bx0 - 1.5, by0 - 0.8, 1); // nostril
      const bPts = [rot(-20, 1), rot(-28, 3), rot(-25, 10), rot(-18, 6)];
      poly(bPts, (x, y) => bayer(x, y) < 0.56 ? 1 : 2);
      const [tipX, tipY] = rot(-25, 8);
      line(bx0 - 2, by0 + 2, tipX, tipY, 1, 0.7);

      // Expressive round budgie eye with white iris ring & crisp glint
      const [ex, ey] = rot(-9, -3);
      if (blink) {
        const [l0, m0] = rot(-13, -3), [l1, m1] = rot(-5, -3);
        line(l0, m0, l1, m1, 1, 1.2);
      } else {
        ell(ex, ey, 4.8, 4.8, 1);
        ell(ex, ey, 3.2, 3.2, 2);
        ell(ex, ey, 2.4, 2.4, 1);
        px(ex - 1.1, ey - 1.1, 2);
      }
    }, 2.5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    drawFrame(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_budgie_blue_mono;
},
function(){
const ani_red_fox_cub_mono = (() => {
  // アカギツネ 12fps・48コマ
  const W = 156, N = W * W, F = 48;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let target = buf, x0 = W, y0 = W, x1 = 0, y1 = 0;

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const px = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > W - 6 || iy > W - 6) return;
    const v = typeof c === 'function' ? c(ix, iy) : c;
    if (!v) return;
    target[iy * W + ix] = v;
    if (ix < x0) x0 = ix; if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy; if (iy > y1) y1 = iy;
  };
  const layer = (fn, thick = 2) => {
    target = tmp; x0 = y0 = W; x1 = y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const r2 = thick * thick + 0.35, n = Math.ceil(thick);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (!tmp[i] || thick <= 0) continue;
      if (tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W]) continue;
      for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const nx = x + dx, ny = y + dy;
        if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) buf[ny * W + nx] = 1;
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
    }
  };
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  };
  const poly = (pts, c) => {
    let lo = W, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.13, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
      }
    }
  };
  const seg = (ax, ay, bx, by, r0, r1, c) => {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2);
        const rr = r0 + (r1 - r0) * t;
        if ((x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= rr * rr) px(x, y, c);
      }
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.65) => seg(ax, ay, bx, by, r, r, c);

  // Vivid fox orange-red coat rendered in rich woodcut halftone + diagonal fur strokes
  const foxCoat = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const fur = ((Math.round(x * 0.6 + y * 0.85) % 6) === 0) ? 0.08 : 0;
    return bayer(x, y) < clamp(0.42 + u * 0.20 + v * 0.18 + fur) ? 1 : 2;
  };
  const whiteFur = (x, y) => bayer(x, y) < (y > 112 ? 0.10 : 0.02) ? 1 : 2;
  const darkSock = (x, y) => {
    const sheen = (x % 4 === 0) && (y % 4 === 1);
    return sheen ? 2 : 1;
  };

  const drawFrame = (t) => {
    buf.fill(0);
    const ph = (t / F) * Math.PI * 2;
    const tailSway = Math.sin(ph) * 9;
    const breathe = Math.sin(ph * 2) * 0.9;
    const earTwitch = (t >= 12 && t <= 16) ? Math.sin((t - 12) / 4 * Math.PI) * 4.5 : 0;
    const blink = (t >= 32 && t <= 34);

    // 1. HUGE fluffy signature fox tail curving upward with snowy white zigzag tip!
    layer(() => {
      for (let i = 0; i <= 20; i++) {
        const s = i / 20;
        const tx = 88 + s * 36 + tailSway * s * s;
        const ty = 114 - Math.sin(s * 1.95) * 48 - s * 10;
        const r = 8 + Math.sin(Math.pow(s, 0.72) * Math.PI) * 11.5;
        ell(tx, ty, r, r * 0.92, (x, y) => {
          // Crisp jagged white fluffy tip
          const jag = Math.sin(y * 0.7 + x * 0.3) * 0.08;
          if (s + jag > 0.68) return whiteFur(x, y);
          return foxCoat(tx, ty, r, r)(x, y);
        });
      }
      // Subtle white highlight brush strokes on bushy tail
      line(103, 98, 108, 86, 2, 0.8);
      line(110, 92, 114, 80, 2, 0.7);
    }, 2.6);

    // 2. Seated fox body with snowy chest bib & sleek orange back
    layer(() => {
      ell(74, 100 + breathe * 0.4, 24, 26, (x, y) => {
        if (x < 68 && y > 76 && y < 116) return whiteFur(x, y);
        return foxCoat(74, 100, 24, 26)(x, y);
      }, -0.2);
      // Plump rounded fox haunch
      ell(86, 113, 18, 17, foxCoat(86, 113, 18, 17), 0.2);
      // Fluffy white chest ruff tuft
      ell(56, 92 + breathe * 0.5, 13, 16, whiteFur);
      line(50, 92, 46, 95, 2, 1.4);
      // Hind black sock leg planted
      seg(88, 120, 88, 131, 6.2, 5.2, darkSock);
      ell(83, 132, 9.2, 5.0, darkSock);
      px(80, 130, 2);
    }, 2.7);

    // 3. Signature black "sock" front legs
    layer(() => {
      seg(49, 104, 46, 130, 6.4, 5.0, (x, y) => y < 112 ? foxCoat(49, 106, 6, 8)(x, y) : darkSock(x, y));
      ell(43, 132, 8.2, 4.8, darkSock);
      px(41, 130, 2);

      seg(61, 104 + breathe * 0.4, 60, 130, 6.8, 5.4, (x, y) => y < 113 ? foxCoat(61, 106, 7, 9)(x, y) : darkSock(x, y));
      ell(57, 132, 8.6, 5.0, darkSock);
      px(55, 130, 2);
    }, 2.3);

    // 4. Big alert fox ears with dark tips (one twitches playfully!)
    const hy = breathe * 0.6;
    layer(() => {
      // Far left ear
      poly([[42, 46 + hy], [38 - earTwitch * 0.4, 18 + hy], [58, 34 + hy]], (x, y) => {
        if (y < 29 + hy) return darkSock(x, y);
        return foxCoat(48, 34, 12, 16)(x, y);
      });
      // Near right ear with crisp snowy inner fluff
      poly([[64, 34 + hy], [78 + earTwitch, 16 + hy], [80, 50 + hy]], (x, y) => {
        if (y < 27 + hy) return darkSock(x, y);
        if (x > 67 && x < 76 && y > 29 + hy && y < 44 + hy) return whiteFur(x, y);
        return foxCoat(72, 36, 12, 16)(x, y);
      });
      line(70, 42 + hy, 74, 34 + hy, 2, 0.9);
    }, 2.5);

    // 5. Fox head: sharp fiery orange mask, snowy cheek ruffs, slender muzzle!
    layer(() => {
      // Wide triangular cheek silhouette
      ell(57, 54 + hy, 24, 19, (x, y) => {
        const dx = x - 57, dy = y - (54 + hy);
        // Classic curved white fox cheek & throat mask
        if (dy > 2 - (Math.abs(dx - 2) * 0.14)) return whiteFur(x, y);
        return foxCoat(57, 54 + hy, 24, 19)(x, y);
      });
      // Fluffy white cheek fur tuft sticking right
      poly([[66, 56 + hy], [85, 58 + hy], [73, 68 + hy]], whiteFur);
      // Slender tapering fox muzzle jutting left
      poly([[38, 49 + hy], [21, 56 + hy], [22, 62 + hy], [44, 65 + hy]], (x, y) => {
        return y > 56 + hy ? whiteFur(x, y) : foxCoat(32, 54 + hy, 14, 8)(x, y);
      });
      // Shiny dark button nose
      ell(22, 55.5 + hy, 4.0, 3.3, 1);
      px(21, 54.4 + hy, 2);
      // Clever gentle fox smile
      line(24, 61.5 + hy, 35, 62.5 + hy, 1, 0.7);
      line(35, 62.5 + hy, 38, 60.5 + hy, 1, 0.6);

      // Alert expressive fox eye
      if (blink) {
        line(40, 48 + hy, 48, 47 + hy, 1, 1.2);
      } else {
        ell(44, 48 + hy, 4.4, 4.8, 1);
        ell(42.8, 46.5 + hy, 1.6, 1.6, 2);
        px(45.5, 50 + hy, 2);
      }
      // Subtle white brow dot
      px(41, 41 + hy, 2); px(42, 41 + hy, 2);
    }, 2.6);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    drawFrame(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_red_fox_cub_mono;
},
function(){
const ani_asian_black_bear_mono = (() => {
  // ツキノワグマ 12fps・48コマ
  const W = 156, N = W * W, F = 48;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let target = buf, x0 = W, y0 = W, x1 = 0, y1 = 0;

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const px = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > W - 6 || iy > W - 6) return;
    const v = typeof c === 'function' ? c(ix, iy) : c;
    if (!v) return;
    target[iy * W + ix] = v;
    if (ix < x0) x0 = ix; if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy; if (iy > y1) y1 = iy;
  };
  const layer = (fn, thick = 2) => {
    target = tmp; x0 = y0 = W; x1 = y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const r2 = thick * thick + 0.35, n = Math.ceil(thick);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (!tmp[i] || thick <= 0) continue;
      if (tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W]) continue;
      for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const nx = x + dx, ny = y + dy;
        if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) buf[ny * W + nx] = 1;
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
    }
  };
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  };
  const seg = (ax, ay, bx, by, r0, r1, c) => {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2);
        const rr = r0 + (r1 - r0) * t;
        if ((x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= rr * rr) px(x, y, c);
      }
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.65) => seg(ax, ay, bx, by, r, r, c);

  // Glossy jet-black bear coat sculpted with directional sheen highlights so it reads rich & velvety!
  const glossyBlackFur = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const rim = Math.max(0, -0.55 * u - 0.65 * v);
    const furHatch = (((x + y * 2) % 6) === 0 && rim > 0.25) ? -0.18 : 0;
    const d = clamp(0.84 - rim * 0.34 + furHatch);
    return bayer(x, y) < d ? 1 : 2;
  };

  const drawFrame = (t) => {
    buf.fill(0);
    const ph = (t / F) * Math.PI * 2;
    const wave = Math.sin(ph * 2) * 8.5;
    const headTilt = Math.sin(ph) * 0.08;
    const headSway = Math.sin(ph) * 2.2;
    const blink = (t >= 26 && t <= 28);

    // 1. Sturdy seated hind legs / paws with cute light paw-pads
    layer(() => {
      ell(57, 125, 13, 12, glossyBlackFur(57, 125, 13, 12));
      ell(56, 127, 6.2, 5.2, (x, y) => bayer(x, y) < 0.28 ? 1 : 2);
      px(52, 121, 2); px(56, 119, 2); px(60, 121, 2);

      ell(99, 125, 13, 12, glossyBlackFur(99, 125, 13, 12));
      ell(100, 127, 6.2, 5.2, (x, y) => bayer(x, y) < 0.28 ? 1 : 2);
      px(96, 121, 2); px(100, 119, 2); px(104, 121, 2);
    }, 2.4);

    // 2. Stout barrel torso with signature BRIGHT WHITE CRESCENT MOON chest mark!
    layer(() => {
      ell(78, 102, 29, 30, glossyBlackFur(78, 102, 29, 30));
      // Crisp bright snowy crescent moon ("ツキノワ") on chest!
      for (let y = 78; y <= 104; y++) {
        for (let x = 53; x <= 103; x++) {
          const outer = ((x - 78) ** 2) / (22 ** 2) + ((y - 83) ** 2) / (18 ** 2);
          const inner = ((x - 78) ** 2) / (17 ** 2) + ((y - 76) ** 2) / (15 ** 2);
          if (outer <= 1 && inner >= 1 && y >= 79) {
            px(x, y, 2);
          }
        }
      }
      // Subtle rim-light sheen strokes along rounded dark belly edges
      line(56, 106, 59, 116, 2, 0.7);
      line(60, 110, 62, 118, 2, 0.5);
      line(96, 103, 100, 112, 2, 0.6);
    }, 2.6);

    // 3. Friendly WAVING left arm raised up cheerfully!
    layer(() => {
      const px1 = 44 + wave * 0.7, py1 = 62 + Math.abs(wave) * 0.2;
      seg(55, 86, px1, py1, 10.5, 9.2, glossyBlackFur(48, 72, 14, 18));
      ell(px1, py1, 9.5, 9.0, glossyBlackFur(px1, py1, 9.5, 9.0));
      // Bright visible palm pad & toe beans waving at viewer!
      ell(px1, py1 + 2.0, 4.8, 3.8, 2);
      ell(px1 - 4.4, py1 - 3.4, 1.5, 1.5, 2);
      ell(px1, py1 - 4.8, 1.5, 1.5, 2);
      ell(px1 + 4.4, py1 - 3.4, 1.5, 1.5, 2);
    }, 2.4);

    // 4. Right arm resting calmly against sturdy hip
    layer(() => {
      seg(101, 86, 106, 110, 10.2, 8.8, glossyBlackFur(103, 98, 12, 16));
      ell(105, 112, 8.8, 7.6, glossyBlackFur(105, 112, 8.8, 7.6));
      // Glossy white rim arc
      line(108, 92, 111, 102, 2, 0.6);
    }, 2.4);

    // 5. Round bear ears & head swaying warmly
    const hx = 78 + headSway, hy = 49;
    const ca = Math.cos(headTilt), sa = Math.sin(headTilt);
    const rot = (dx, dy) => [hx + dx * ca - dy * sa, hy + dx * sa + dy * ca];

    layer(() => {
      const [elx, ely] = rot(-21, -20);
      ell(elx, ely, 10.5, 10.5, glossyBlackFur(elx, ely, 10.5, 10.5));
      ell(elx + 1, ely + 1, 5.2, 5.2, (x, y) => bayer(x, y) < 0.34 ? 1 : 2);
      const [erx, ery] = rot(21, -20);
      ell(erx, ery, 10.5, 10.5, glossyBlackFur(erx, ery, 10.5, 10.5));
      ell(erx - 1, ery + 1, 5.2, 5.2, (x, y) => bayer(x, y) < 0.34 ? 1 : 2);
    }, 2.3);

    layer(() => {
      ell(hx, hy, 27, 24, glossyBlackFur(hx, hy, 27, 24), headTilt);
      // Crisp bright white sheen arc on top-left glossy crown
      for (let a = 3.55; a < 4.55; a += 0.14) {
        const [sx, sy] = rot(Math.cos(a) * 20, Math.sin(a) * 18);
        px(sx, sy, 2); px(sx, sy + 1, 2);
      }
      // Pale warm muzzle oval for unmistakable adorable bear face!
      const [mx, my] = rot(0, 8);
      ell(mx, my, 11.5, 8.8, (x, y) => bayer(x, y) < (y > my + 3 ? 0.24 : 0.10) ? 1 : 2, headTilt);
      // Shiny black nose & gentle bear smile
      const [nx, ny] = rot(0, 5);
      ell(nx, ny, 4.4, 3.2, 1, headTilt);
      px(nx - 1.4, ny - 1.1, 2);
      const [m1x, m1y] = rot(0, 8), [m2x, m2y] = rot(-5, 12), [m3x, m3y] = rot(5, 12);
      line(m1x, m1y, m1x, m1y + 3, 1, 0.7);
      line(m1x, m1y + 3, m2x, m2y, 1, 0.7);
      line(m1x, m1y + 3, m3x, m3y, 1, 0.7);

      // Cute shiny eyes surrounded by clean white glint halo so they sparkle on dark fur!
      for (const side of [-1, 1]) {
        const [ex, ey] = rot(side * 12, -2);
        if (blink) {
          line(ex - 4, ey, ex + 4, ey, 2, 1.0);
        } else {
          // Subtle white sclera highlight crescent on glossy dark face
          ell(ex, ey, 4.8, 4.8, 2);
          ell(ex, ey, 3.5, 3.7, 1);
          ell(ex - 1.2, ey - 1.3, 1.4, 1.4, 2);
        }
      }
    }, 2.5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    drawFrame(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_asian_black_bear_mono;
},
function(){
const ani_red_king_crab_mono = (() => {
  // タラバガニ 12fps・48コマ
  const W = 156, N = W * W, F = 48;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let target = buf, x0 = W, y0 = W, x1 = 0, y1 = 0;

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const px = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > W - 6 || iy > W - 6) return;
    const v = typeof c === 'function' ? c(ix, iy) : c;
    if (!v) return;
    target[iy * W + ix] = v;
    if (ix < x0) x0 = ix; if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy; if (iy > y1) y1 = iy;
  };
  const layer = (fn, thick = 2) => {
    target = tmp; x0 = y0 = W; x1 = y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const r2 = thick * thick + 0.35, n = Math.ceil(thick);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (!tmp[i] || thick <= 0) continue;
      if (tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W]) continue;
      for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const nx = x + dx, ny = y + dy;
        if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) buf[ny * W + nx] = 1;
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
    }
  };
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  };
  const poly = (pts, c) => {
    let lo = W, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.13, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
      }
    }
  };
  const seg = (ax, ay, bx, by, r0, r1, c) => {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2);
        const rr = r0 + (r1 - r0) * t;
        if ((x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= rr * rr) px(x, y, c);
      }
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.65) => seg(ax, ay, bx, by, r, r, c);

  // Rich spiny red-crab armor texture (mid-dark halftone + bright specular ridge)
  const shellTone = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const d = clamp(0.46 + u * 0.16 + v * 0.28);
    return bayer(x, y) < d ? 1 : 2;
  };

  const drawLeg = (side, pts, w0, w1, w2) => {
    const [x0_, y0_, x1_, y1_, x2_, y2_, x3_, y3_] = pts.map((v, i) => i % 2 === 0 ? 78 + side * v : v);
    layer(() => {
      seg(x0_, y0_, x1_, y1_, w0, w1, (x, y) => bayer(x, y) < (y > (y0_ + y1_) * 0.5 ? 0.62 : 0.34) ? 1 : 2);
      seg(x1_, y1_, x2_, y2_, w1, w2, (x, y) => bayer(x, y) < (side * (x - x1_) > 0 ? 0.58 : 0.32) ? 1 : 2);
      seg(x2_, y2_, x3_, y3_, w2, 1.4, (x, y) => bayer(x, y) < 0.72 ? 1 : 2);
      // Bright armor highlight stripe along top segment
      line(x0_ + side * 2, y0_ - 2, x1_ - side * 1, y1_ - 2.5, 2, 0.75);
      // Characteristic spiky tubercles along king crab joints
      ell(x1_, y1_ - 3, 2.5, 2.5, 2);
      px(x1_, y1_ - 4, 1);
      ell((x1_ + x2_) * 0.5 + side * 2, (y1_ + y2_) * 0.5, 1.8, 1.8, 2);
    }, 2.1);
  };

  const drawClaw = (side, snap, lift) => {
    layer(() => {
      const shX = 78 + side * 18, shY = 66 + lift;
      const elX = 78 + side * 42, elY = 58 + lift;
      const wrX = 78 + side * 38, wrY = 39 + lift;
      // Muscular upper arm segments
      seg(shX, shY, elX, elY, 6.2, 7.6, shellTone(elX, elY, 16, 12));
      seg(elX, elY, wrX, wrY, 7.4, 8.6, shellTone(wrX, wrY, 12, 16));
      line(shX + side * 3, shY - 3, elX, elY - 4, 2, 0.75);

      // Massive crushing claw palm
      const palmX = 78 + side * 30, palmY = 30 + lift;
      ell(palmX, palmY, 14.5, 10.5, (x, y) => {
        const u = (x - palmX) / 14.5, v = (y - palmY) / 10.5;
        let c = bayer(x, y) < clamp(0.42 + v * 0.34 - side * u * 0.14) ? 1 : 2;
        if (v < -0.4 && Math.abs(u) < 0.6) c = 2;
        return c;
      }, side * -0.4);
      // Tiny crisp knuckle spines on palm
      for (let k = -1; k <= 1; k++) px(palmX + k * 5, palmY - 8, 2);

      // Curved serrated movable pincer finger
      const tipOff = snap * 5.0;
      seg(palmX - side * 5, palmY - 5, palmX - side * 14, palmY - 12 - tipOff * 0.6, 3.8, 2.8, (x, y) => bayer(x, y) < 0.56 ? 1 : 2);
      seg(palmX - side * 14, palmY - 12 - tipOff * 0.6, palmX - side * 22, palmY - 4 - tipOff, 2.8, 1.3, (x, y) => bayer(x, y) < 0.72 ? 1 : 2);
      // Curved sturdy lower fixed finger
      seg(palmX - side * 6, palmY + 3, palmX - side * 15, palmY + 6 + tipOff * 0.3, 3.6, 2.5, (x, y) => bayer(x, y) < 0.66 ? 1 : 2);
      seg(palmX - side * 15, palmY + 6 + tipOff * 0.3, palmX - side * 22, palmY + 1 + tipOff * 0.5, 2.5, 1.2, (x, y) => bayer(x, y) < 0.78 ? 1 : 2);
      // Crisp bright jaw highlights
      line(palmX - side * 7, palmY - 7, palmX - side * 14, palmY - 12 - tipOff * 0.5, 2, 0.65);
    }, 2.2);
  };

  const drawFrame = (t) => {
    buf.fill(0);
    const ph = (t / F) * Math.PI * 2;
    const bodyBob = Math.sin(ph * 2) * 1.6;
    const snap = Math.max(0, Math.sin(ph * 2));
    const stepA = Math.sin(ph * 2) * 3.5;
    const stepB = Math.sin(ph * 2 + Math.PI) * 3.5;

    // 1. Three stout pairs of spiky articulated walking legs sweeping symmetrically
    for (const side of [-1, 1]) {
      const s = side === -1 ? stepA : stepB;
      // Rear leg pair (sweeps down-out)
      drawLeg(side, [19, 91 + bodyBob, 36, 98 + bodyBob - s * 0.4, 48, 114 - s * 0.5, 42, 132], 5.2, 4.4, 3.0);
      // Middle leg pair (widest stance)
      drawLeg(side, [22, 82 + bodyBob, 44, 82 + bodyBob + s * 0.5, 58, 102 + s * 0.3, 56, 124], 5.8, 4.8, 3.2);
      // Front walking leg pair
      drawLeg(side, [22, 74 + bodyBob, 42, 68 + bodyBob - s * 0.4, 57, 86 - s * 0.3, 60, 107], 5.8, 4.8, 3.2);
    }

    // 2. Massive snapping king crab claws raised high!
    drawClaw(-1, snap, bodyBob * 0.7);
    drawClaw(1, Math.max(0, Math.sin(ph * 2 + 0.6)), bodyBob * 0.7);

    // 3. Heart-shaped knobby spiky king crab carapace!
    const cy = 77 + bodyBob;
    layer(() => {
      ell(78, cy, 27, 23, (x, y) => {
        const u = (x - 78) / 27, v = (y - cy) / 23;
        let d = clamp(0.46 + v * 0.26 + Math.abs(u) * 0.16);
        // Sculpted crab carapace armor groove lines
        if (Math.abs(Math.abs(u) - 0.35 + v * 0.18) < 0.08 && v > -0.6 && v < 0.6) return 1;
        if (Math.abs(v + 0.18 - u * u * 0.5) < 0.07) return 1;
        // Bright crown sheen highlights
        if (v < -0.3 && Math.abs(u) < 0.55) d -= 0.25;
        // Fine spiky stipple
        if ((x + y) % 5 === 0 && (x - y) % 3 === 0 && bayer(x, y) < 0.25) return 2;
        return bayer(x, y) < d ? 1 : 2;
      });
      // Characteristic spiky rim knobs along carapace crown
      for (const [sx, sy] of [[-18, -14], [-10, -19], [0, -21], [10, -19], [18, -14], [-24, -4], [24, -4]]) {
        ell(78 + sx, cy + sy, 2.8, 2.8, 2);
        px(78 + sx, cy + sy - 1.5, 1);
      }
      // Bold dorsal carapace tubercles
      for (const [sx, sy] of [[-10, -4], [10, -4], [0, 5], [-13, 8], [13, 8]]) {
        ell(78 + sx, cy + sy, 2.4, 2.0, 2);
        px(78 + sx, cy + sy + 1.2, 1);
      }
      // Fierce little front mouthparts & stern beak plate
      poly([[71, cy - 18], [78, cy - 26], [85, cy - 18]], (x, y) => bayer(x, y) < 0.58 ? 1 : 2);
      // Stalked glossy black eyes
      for (const side of [-1, 1]) {
        ell(78 + side * 8, cy - 19, 3.0, 3.5, 1);
        px(78 + side * 8 - 1, cy - 20.5, 2);
      }
      // Front smiling/stern mouth crest
      line(72, cy + 16, 84, cy + 16, 1, 1.0);
    }, 2.6);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    drawFrame(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_red_king_crab_mono;
},
function(){
const ani_turban_shell_mono = (() => {
  // サザエの貝 12fps・48コマ
  const W = 156, N = W * W, F = 48;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let target = buf, x0 = W, y0 = W, x1 = 0, y1 = 0;

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const px = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > W - 6 || iy > W - 6) return;
    const v = typeof c === 'function' ? c(ix, iy) : c;
    if (!v) return;
    target[iy * W + ix] = v;
    if (ix < x0) x0 = ix; if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy; if (iy > y1) y1 = iy;
  };
  const layer = (fn, thick = 2) => {
    target = tmp; x0 = y0 = W; x1 = y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const r2 = thick * thick + 0.35, n = Math.ceil(thick);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (!tmp[i] || thick <= 0) continue;
      if (tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W]) continue;
      for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const nx = x + dx, ny = y + dy;
        if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) buf[ny * W + nx] = 1;
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
    }
  };
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  };
  const poly = (pts, c) => {
    let lo = W, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.13, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
      }
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.65) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.5)), rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t;
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.15) px(cx + dx, cy + dy, c);
      }
    }
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    layer(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 2); px(cx, cy + i, 2); }
      const k = Math.max(1, Math.floor(r * 0.25));
      for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, 2);
      }
    }, 1.3);
  };
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  // Mottled marine-algae/olive-brown Sazae shell shading with engraved ridge bands
  const shellTex = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const band = Math.sin((x * 0.14 + y * 0.19) * 1.2) > 0.35 ? 0.22 : -0.08;
    const mottle = Math.sin(x * 0.31 - y * 0.24) * 0.12;
    const d = clamp(0.46 + u * 0.16 + v * 0.22 + band + mottle);
    return bayer(x, y) < d ? 1 : 2;
  };

  const drawFrame = (t) => {
    buf.fill(0);
    const ph = (t / F) * Math.PI * 2;
    const swayY = Math.sin(ph) * 2.2;
    const swayX = Math.cos(ph) * 1.4;
    const ox = swayX, oy = swayY;

    // 1. Rear conical spiral horn spikes protruding around silhouette
    const drawHorn = (bx, by, tx, ty, w) => {
      const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      layer(() => {
        poly([
          [bx + nx * w, by + ny * w],
          [tx, ty],
          [bx - nx * w, by - ny * w]
        ], (x, y) => {
          const side = ((x - bx) * nx + (y - by) * ny) / w;
          return bayer(x, y) < clamp(0.32 + side * 0.42) ? 1 : 2;
        });
        line(bx + nx * w * 0.35, by + ny * w * 0.35, tx, ty, 2, 0.6);
      }, 2.1);
    };

    // Protruding horn spines arranged around the turban shell whorls
    drawHorn(66 + ox, 39 + oy, 58 + ox, 20 + oy, 8.5);
    drawHorn(46 + ox, 58 + oy, 26 + ox, 52 + oy, 8.5);
    drawHorn(44 + ox, 86 + oy, 22 + ox, 92 + oy, 9.0);
    drawHorn(84 + ox, 44 + oy, 98 + ox, 29 + oy, 7.8);

    // 2. Sculpted stacked conical spiral whorls of the turban shell!
    layer(() => {
      // Apex tiny top tip whorl
      ell(68 + ox, 36 + oy, 11, 10, shellTex(68, 36, 11, 10), -0.35);
      // Upper mid whorl
      ell(64 + ox, 54 + oy, 24, 18, shellTex(64, 54, 24, 18), -0.38);
      // Main bulbous lower whorl
      ell(68 + ox, 82 + oy, 38, 32, shellTex(68, 82, 38, 32), -0.25);

      // Bold engraved spiral suture creases separating whorls
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        px(48 + ox + s * 36, 46 + oy - Math.sin(s * Math.PI) * 5 + s * 4, 1);
        px(48 + ox + s * 36, 47 + oy - Math.sin(s * Math.PI) * 5 + s * 4, 1);
      }
      for (let i = 0; i <= 32; i++) {
        const s = i / 32;
        px(36 + ox + s * 56, 72 + oy - Math.sin(s * Math.PI) * 8 + s * 8, 1);
        px(36 + ox + s * 56, 73 + oy - Math.sin(s * Math.PI) * 8 + s * 8, 1);
      }
      // Curved highlight ridge strokes
      line(46 + ox, 66 + oy, 64 + ox, 56 + oy, 2, 0.9);
      line(40 + ox, 92 + oy, 62 + ox, 78 + oy, 2, 1.0);
    }, 2.7);

    // 3. Foreground signature protruding blunt turban horns jutting forward
    drawHorn(62 + ox, 73 + oy, 50 + ox, 60 + oy, 6.2);
    drawHorn(56 + ox, 98 + oy, 40 + ox, 108 + oy, 6.5);

    // 4. Dramatic round recessed shell mouth sealed by thick white OPERCULUM LID!
    layer(() => {
      const lx = 90 + ox, ly = 100 + oy;
      // Thick pearly flared shell lip framing the circular lid
      ell(lx, ly, 29, 28, (x, y) => {
        const d = Math.hypot((x - lx) / 29, (y - ly) / 28);
        return bayer(x, y) < clamp(0.68 - d * 0.25) ? 1 : 2;
      });
      // Classic thick snowy-white calcareous round operculum lid!
      ell(lx + 1, ly + 1, 22, 21.5, (x, y) => {
        const dx = x - (lx + 1), dy = y - (ly + 1);
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        // Logarithmic spiral growth groove carved onto the white lid!
        const sp = Math.sin(r * 0.72 - ang);
        if (sp > 0.72 && r > 3.5 && r < 19.5) return bayer(x, y) < 0.72 ? 1 : 2;
        return bayer(x, y) < clamp(0.03 + Math.max(0, dy / 22) * 0.22 + (r > 18 ? 0.22 : 0)) ? 1 : 2;
      });
      // Clean pearl sheen highlight dome top-left on lid
      ell(lx - 7, ly - 7, 5.2, 3.6, 2, -0.5);
    }, 2.6);

    // 5. Gentle floating seawater bubbles rising around shell
    const bubs = [[124, 92, 0, 3.4], [116, 62, 16, 2.5], [28, 72, 26, 2.8], [130, 114, 34, 2.2]];
    for (const [bx0, by0, off, r] of bubs) {
      const p = ((t + off) % F) / F;
      const by = by0 - p * 32;
      const bx = bx0 + Math.sin(p * Math.PI * 4 + off) * 3.2;
      if (by > 14 && by < 130) {
        ell(bx, by, r, r, 1);
        ell(bx, by, Math.max(0.8, r - 1.1), Math.max(0.8, r - 1.1), 2);
      }
    }
    // Seawater sparkles
    const tw = [[122, 46, 6, 6], [24, 36, 22, 6], [108, 122, 38, 5]];
    for (const [sx, sy, off, mr] of tw) {
      const p = pulse((t - off + F) % F, 0, 3, 5, 10);
      if (p > 0.25) sparkle(sx, sy, Math.round(mr * p));
    }
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    drawFrame(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_turban_shell_mono;
},
function(){
const ani_yellowtail_fish_mono = (() => {
  // 泳ぐブリ 12fps・48コマ
  const W = 156, N = W * W, F = 48;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let target = buf, x0 = W, y0 = W, x1 = 0, y1 = 0;

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const px = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > W - 6 || iy > W - 6) return;
    const v = typeof c === 'function' ? c(ix, iy) : c;
    if (!v) return;
    target[iy * W + ix] = v;
    if (ix < x0) x0 = ix; if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy; if (iy > y1) y1 = iy;
  };
  const layer = (fn, thick = 2) => {
    target = tmp; x0 = y0 = W; x1 = y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const r2 = thick * thick + 0.35, n = Math.ceil(thick);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (!tmp[i] || thick <= 0) continue;
      if (tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W]) continue;
      for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const nx = x + dx, ny = y + dy;
        if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) buf[ny * W + nx] = 1;
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
    }
  };
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  };
  const poly = (pts, c) => {
    let lo = W, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.13, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
      }
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.65) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.5)), rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t;
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.15) px(cx + dx, cy + dy, c);
      }
    }
  };

  const drawFrame = (t) => {
    buf.fill(0);
    const ph = (t / F) * Math.PI * 2;
    const swimBob = Math.sin(ph) * 3.0;
    const tailWag = Math.sin(ph * 3) * 8.5;
    const finBeat = Math.sin(ph * 3 + 0.6) * 2.5;

    // 1. Dorsal spiny fins (back-top) & ventral/anal fins
    layer(() => {
      // Rear soft dorsal fin
      poly([[68, 56 + swimBob], [108, 62 + swimBob + tailWag * 0.25], [102, 70 + swimBob], [66, 65 + swimBob]],
        (x, y) => ((x - y) % 5 === 0) ? 1 : (bayer(x, y) < 0.42 ? 1 : 2));
      // Front dorsal ridge fin
      poly([[46, 62 + swimBob], [68, 55 + swimBob], [68, 64 + swimBob]],
        (x, y) => ((x + y) % 4 === 0) ? 1 : (bayer(x, y) < 0.56 ? 1 : 2));
      // Anal fin (underside rear)
      poly([[78, 97 + swimBob], [106, 91 + swimBob + tailWag * 0.2], [98, 102 + swimBob + tailWag * 0.15], [78, 102 + swimBob]],
        (x, y) => ((x + y) % 5 === 0) ? 1 : (bayer(x, y) < 0.28 ? 1 : 2));
      // Pelvic fin underneath belly
      poly([[49, 98 + swimBob], [64, 101 + swimBob], [60, 111 + swimBob + finBeat * 0.4]],
        (x, y) => bayer(x, y) < 0.34 ? 1 : 2);
    }, 2.1);

    // 2. Powerful forked crescent tail fin swinging briskly!
    layer(() => {
      const tx = 112, ty = 78 + swimBob + tailWag * 0.35;
      const topTipY = 51 + swimBob + tailWag;
      const botTipY = 105 + swimBob + tailWag;
      const notchX = 123, notchY = 78 + swimBob + tailWag * 0.72;
      poly([[tx, ty - 7], [139, topTipY], [notchX, notchY], [138, botTipY], [tx, ty + 7]], (x, y) => {
        const d = (x - tx) / 28;
        const ray = Math.abs(Math.sin((y - ty) * 0.42 - (x - tx) * 0.08));
        return bayer(x, y) < clamp(0.32 + d * 0.34 + (ray > 0.85 ? 0.22 : 0)) ? 1 : 2;
      });
      line(tx + 2, ty - 5, 134, topTipY + 4, 2, 0.7);
      line(tx + 2, ty + 5, 134, botTipY - 4, 2, 0.7);
    }, 2.3);

    // 3. Sleek streamlined torpedo body with iconic BLUE-BACK / YELLOW-BAND / SILVER-BELLY contrast!
    layer(() => {
      for (let x = 18; x <= 116; x++) {
        const u = (x - 18) / 98;
        const wave = Math.pow(u, 1.8) * tailWag * 0.35;
        const cy = 79 + swimBob + wave;
        // Authentic yellowtail fusiform contour
        const halfH = 22.5 * Math.sin(Math.pow(u, 0.76) * Math.PI) * (1 - 0.16 * Math.pow(u, 3)) + (u > 0.82 ? 3.5 : 0);
        for (let y = Math.floor(cy - halfH); y <= Math.ceil(cy + halfH); y++) {
          const v = (y - cy) / (halfH || 1);
          let c = 2;
          // Distinct lateral yellow stripe band running smoothly from snout -> tail!
          const stripeCenter = 0.04 + Math.sin(u * Math.PI) * -0.05;
          const stripeHalf = 0.19 * (u < 0.16 ? 0.4 + u * 3.7 : 1);
          if (u > 0.04 && Math.abs(v - stripeCenter) < stripeHalf) {
            c = bayer(x, y) < 0.10 ? 1 : 2;
            if (Math.abs(Math.abs(v - stripeCenter) - stripeHalf + 0.02) < 0.035 && u > 0.12) c = 1;
          } else if (v < stripeCenter) {
            // Deep blue-back represented with rich halftone + sleek specular ridge
            let d = clamp(0.64 - (v - (-1)) * 0.18 + (u > 0.65 ? 0.1 : 0));
            if (v > -0.68 && v < -0.45 && u > 0.16 && u < 0.78) d -= 0.24; // wet sunlight sheen
            c = bayer(x, y) < d ? 1 : 2;
            // Subtle overlapping dorsal scale texture hint
            if (((x + Math.floor((y - cy) * 1.4)) % 7 === 0) && ((y - cy) % 4 === 0) && v > -0.75) c = 2;
          } else {
            // Silvery bright white belly with soft underside shadow
            const d = clamp(0.02 + Math.max(0, v - 0.56) * 0.55);
            c = bayer(x, y) < d ? 1 : 2;
          }
          px(x, y, c);
        }
      }
      // Curved gill plate (operculum) arc & mouth crease
      for (let a = -1.0; a < 1.1; a += 0.12) {
        const gx = 41 + Math.cos(a) * 6;
        const gy = 79 + swimBob + Math.sin(a) * 12;
        px(gx, gy, 1); px(gx + 1, gy, 1);
      }
      line(18, 79 + swimBob, 28, 82 + swimBob, 1, 0.9);
      // Crisp bright glossy eye facing left
      const ex = 31, ey = 74 + swimBob;
      ell(ex, ey, 4.4, 4.4, 2);
      ell(ex, ey, 3.8, 3.8, 1);
      ell(ex, ey, 2.2, 2.2, 2);
      ell(ex, ey, 1.8, 1.8, 1);
      px(ex - 1.2, ey - 1.2, 2);
    }, 2.6);

    // 4. Sweeping rayed pectoral fin fluttering at side
    layer(() => {
      poly([[47, 81 + swimBob], [68, 84 + swimBob + finBeat], [63, 94 + swimBob + finBeat], [47, 88 + swimBob]],
        (x, y) => ((x - y * 2) % 4 === 0) ? 1 : (bayer(x, y) < 0.22 ? 1 : 2));
    }, 1.9);

    // 5. Trailing crisp water bubbles behind swimming yellowtail!
    const bubs = [[134, 42, 0, 3.2], [142, 62, 16, 2.5], [128, 108, 28, 2.8], [144, 88, 36, 2.0], [118, 48, 8, 2.2]];
    for (const [bx0, by0, off, r] of bubs) {
      const p = ((t + off) % F) / F;
      const bx = bx0 + p * 8;
      const by = by0 - p * 14 + Math.sin(p * Math.PI * 4) * 2.0;
      if (bx < 146 && by > 16) {
        ell(bx, by, r, r, 1);
        ell(bx, by, Math.max(0.7, r - 1.0), Math.max(0.7, r - 1.0), 2);
      }
    }
    // Dynamic motion dash lines near upper/lower wake
    const dashX = 108 + (t % 12) * 1.4;
    if (dashX < 134) {
      line(dashX, 46 + swimBob, dashX + 10, 46 + swimBob, 1, 0.7);
      line(dashX - 4, 114 + swimBob, dashX + 6, 114 + swimBob, 1, 0.7);
    }
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    drawFrame(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_yellowtail_fish_mono;
},
function(){
const ani_pufferfish_cute_mono = (() => {
  // ふぐの丸姿 12fps・48コマ
  const W = 156, N = W * W, F = 48;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let target = buf, x0 = W, y0 = W, x1 = 0, y1 = 0;

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const px = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > W - 6 || iy > W - 6) return;
    const v = typeof c === 'function' ? c(ix, iy) : c;
    if (!v) return;
    target[iy * W + ix] = v;
    if (ix < x0) x0 = ix; if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy; if (iy > y1) y1 = iy;
  };
  const layer = (fn, thick = 2) => {
    target = tmp; x0 = y0 = W; x1 = y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const r2 = thick * thick + 0.35, n = Math.ceil(thick);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (!tmp[i] || thick <= 0) continue;
      if (tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W]) continue;
      for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const nx = x + dx, ny = y + dy;
        if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) buf[ny * W + nx] = 1;
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
    }
  };
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  };
  const poly = (pts, c) => {
    let lo = W, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.13, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
      }
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.65) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.5)), rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t;
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.15) px(cx + dx, cy + dy, c);
      }
    }
  };

  // Leopard-spotted dorsal patch centers (normalized relative to puff body radius)
  const spots = [[-0.22, -0.58, 0.13], [0.16, -0.62, 0.14], [0.46, -0.35, 0.12], [-0.02, -0.34, 0.15], [0.28, -0.18, 0.11], [-0.36, -0.30, 0.10], [0.62, -0.05, 0.10]];

  const drawFrame = (t) => {
    buf.fill(0);
    const ph = (t / F) * Math.PI * 2;
    // Playful balloon puffing inhale/exhale cycle!
    const puff = 1 + Math.sin(ph) * 0.075;
    const flap = Math.sin(ph * 4) * 5.2;
    const bob = Math.sin(ph * 2) * 2.2;

    const cx = 72, cy = 78 + bob;
    const rx = 40 * puff, ry = 37 * puff;

    // 1. Small flapping rayed tail fin on right
    layer(() => {
      const tx = cx + rx - 4;
      poly([[tx, cy - 8], [tx + 24, cy - 19 - flap * 0.6], [tx + 26, cy + 16 - flap * 0.6], [tx, cy + 8]],
        (x, y) => {
          const ray = Math.abs(Math.sin((y - cy) * 0.45));
          return bayer(x, y) < clamp(0.18 + (ray > 0.8 ? 0.55 : 0)) ? 1 : 2;
        });
    }, 2.2);

    // 2. Small dorsal top fin
    layer(() => {
      poly([[cx + 6, cy - ry + 4], [cx + 22, cy - ry - 13 + flap * 0.3], [cx + 24, cy - ry + 11]],
        (x, y) => bayer(x, y) < clamp(0.28 + ((x - y) % 4 === 0 ? 0.4 : 0)) ? 1 : 2);
    }, 2.0);

    // 3. Cute little radial pufferfish spines poking gently around round body
    layer(() => {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        // Skip mouth and tail attachment zone
        if (Math.cos(a) < -0.82 && Math.abs(Math.sin(a)) < 0.35) continue;
        if (Math.cos(a) > 0.82 && Math.abs(Math.sin(a)) < 0.35) continue;
        const bx = cx + Math.cos(a) * (rx - 2);
        const by = cy + Math.sin(a) * (ry - 2);
        const sx = cx + Math.cos(a) * (rx + 5.5 + (puff - 1) * 28);
        const sy = cy + Math.sin(a) * (ry + 5.5 + (puff - 1) * 28);
        const nx = -Math.sin(a) * 3.0, ny = Math.cos(a) * 3.0;
        poly([[bx + nx, by + ny], [sx, sy], [bx - nx, by - ny]], 2);
      }
    }, 1.8);

    // 4. Round puffed balloon body: spotted warm brown back + crisp creamy belly!
    layer(() => {
      ell(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const border = -0.02 + Math.sin(u * 4.2) * 0.08;
        if (v < border) {
          // Dorsal spotted skin
          let isSpot = false;
          for (const [su, sv, sr] of spots) {
            if (Math.hypot(u - su, v - sv) < sr) { isSpot = true; break; }
          }
          if (isSpot) return bayer(x, y) < 0.84 ? 1 : 2;
          return bayer(x, y) < clamp(0.28 + u * 0.16 + Math.max(0, v - (-0.7)) * 0.18) ? 1 : 2;
        }
        // Plump snowy-cream belly with airy rounded shadow bottom
        const d = clamp(0.02 + Math.max(0, v - 0.32) * 0.44 + Math.max(0, u - 0.3) * 0.18);
        return bayer(x, y) < d ? 1 : 2;
      });
      // Delicate contour spine prickle ticks on belly
      for (const [su, sv] of [[-0.45, 0.45], [-0.1, 0.62], [0.28, 0.55], [0.48, 0.28], [-0.22, 0.28]]) {
        px(cx + su * rx, cy + sv * ry, 1);
        px(cx + su * rx + 1, cy + sv * ry + 1, 1);
      }

      // Cute wide-eyed pufferfish gaze facing left
      // Far tiny peeking eye edge
      ell(cx - rx * 0.86, cy - ry * 0.16, 4.0, 6.2, 2);
      ell(cx - rx * 0.88, cy - ry * 0.16, 2.8, 4.6, 1);
      px(cx - rx * 0.90, cy - ry * 0.22, 2);

      // Large expressive near eye
      const ex = cx - rx * 0.42, ey = cy - ry * 0.18;
      ell(ex, ey, 8.8, 9.2, 1);
      ell(ex, ey, 6.8, 7.2, 2);
      ell(ex - 0.8, ey, 4.0, 4.4, 1);
      ell(ex - 2.4, ey - 2.4, 1.9, 1.9, 2);

      // Adorable puckered round O-mouth pout!
      const mx = cx - rx * 0.95, my = cy + ry * 0.12;
      ell(mx, my, 5.2, 4.5, (x, y) => bayer(x, y) < 0.38 ? 1 : 2);
      ell(mx - 1.2, my, 2.6, 2.2, 1);
    }, 2.6);

    // 5. Tiny fluttering side pectoral fin right behind cheek!
    layer(() => {
      const fx = cx + rx * 0.24, fy = cy + ry * 0.22;
      poly([[fx, fy - 5], [fx + 17, fy - 10 + flap], [fx + 17, fy + 10 + flap], [fx, fy + 6]],
        (x, y) => ((y - fy) % 4 === 0) ? 1 : (bayer(x, y) < 0.16 ? 1 : 2));
    }, 2.0);

    // 6. Rising cheerful tiny ocean bubbles
    const bubs = [[24, 52, 0, 3.0], [18, 92, 16, 2.4], [122, 44, 24, 2.8], [134, 92, 36, 2.2]];
    for (const [bx0, by0, off, r] of bubs) {
      const p = ((t + off) % F) / F;
      const by = by0 - p * 26;
      const bx = bx0 + Math.sin(p * Math.PI * 4 + off) * 2.5;
      if (by > 14 && by < 138) {
        ell(bx, by, r, r, 1);
        ell(bx, by, Math.max(0.7, r - 1.0), Math.max(0.7, r - 1.0), 2);
      }
    }
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    drawFrame(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_pufferfish_cute_mono;
},
function(){
const ani_king_dragonfly_mono = (() => {
  // オニヤンマ 12fps・48コマ
  const W = 156, N = W * W, F = 48;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let target = buf, x0 = W, y0 = W, x1 = 0, y1 = 0;

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const px = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > W - 6 || iy > W - 6) return;
    const v = typeof c === 'function' ? c(ix, iy) : c;
    if (!v) return;
    target[iy * W + ix] = v;
    if (ix < x0) x0 = ix; if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy; if (iy > y1) y1 = iy;
  };
  const layer = (fn, thick = 2) => {
    target = tmp; x0 = y0 = W; x1 = y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const r2 = thick * thick + 0.35, n = Math.ceil(thick);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (!tmp[i] || thick <= 0) continue;
      if (tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W]) continue;
      for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const nx = x + dx, ny = y + dy;
        if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) buf[ny * W + nx] = 1;
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
    }
  };
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  };
  const seg = (ax, ay, bx, by, r0, r1, c) => {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2);
        const rr = r0 + (r1 - r0) * t;
        if ((x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= rr * rr) px(x, y, c);
      }
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.65) => seg(ax, ay, bx, by, r, r, c);

  // Translucent veined dragonfly wing with fine cell mesh & leading costal pterostigma spot
  const drawWing = (ox, oy, len, wid, ang, shimmer) => {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    layer(() => {
      for (let y = Math.floor(oy - len - 4); y <= Math.ceil(oy + len + 4); y++) {
        for (let x = Math.floor(ox - len - 4); x <= Math.ceil(ox + len + 4); x++) {
          const dx = x - ox, dy = y - oy;
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (u < 0 || u > len) continue;
          const t = u / len;
          const hw = wid * Math.sin(Math.pow(t, 0.72) * Math.PI) * (t < 0.15 ? 0.6 + t * 2.5 : 1);
          if (Math.abs(v) > hw) continue;
          // Crisp gossamer translucent wing cell lattice!
          const crossVein = ((Math.round(u) % 9 === 0) && Math.abs(v) < hw * 0.9);
          const longVein = (Math.abs(v) < 0.65 || Math.abs(v - hw * 0.48) < 0.55);
          // Classic dark pterostigma notch near leading wingtip
          const stigma = (t > 0.78 && t < 0.91 && v < -hw * 0.35);
          if (stigma) { px(x, y, 1); continue; }
          if (v < -hw + 1.8) { px(x, y, 1); continue; }
          if (longVein || crossVein) {
            px(x, y, bayer(x, y) < (shimmer ? 0.5 : 0.86) ? 1 : 2);
          } else {
            px(x, y, bayer(x, y) < (shimmer ? 0.0 : 0.05) ? 1 : 2);
          }
        }
      }
    }, 1.4);
  };

  const drawFrame = (t) => {
    buf.fill(0);
    const ph = (t / F) * Math.PI * 2;
    // Rapid high-speed hovering wing vibration (12 beats per 48f loop!)
    const buzz = Math.sin(ph * 12);
    const hoverY = Math.sin(ph * 2) * 2.8;
    const tx = 62, ty = 52 + hoverY;

    // 1. Four big wide gossamer wings spread cleanly apart from thorax!
    // Left forewing & hindwing (wide classic dragonfly dihedral!)
    drawWing(tx - 1, ty - 2, 54, 8.8, -2.55 + buzz * 0.15, buzz > 0);
    drawWing(tx - 3, ty + 4, 48, 10.6, 2.95 - buzz * 0.15, buzz < 0);
    // Right forewing & hindwing
    drawWing(tx + 3, ty - 4, 62, 8.8, -0.58 - buzz * 0.15, buzz > 0);
    drawWing(tx + 7, ty + 2, 56, 10.6, -0.02 + buzz * 0.15, buzz < 0);

    // 2. Subtle fast hover motion echo arcs beside wingtips
    if (buzz > 0.3) {
      line(18, 28 + hoverY, 26, 21 + hoverY, 1, 0.55);
      line(110, 24 + hoverY, 118, 30 + hoverY, 1, 0.55);
    } else if (buzz < -0.3) {
      line(14, 62 + hoverY, 22, 70 + hoverY, 1, 0.55);
      line(108, 72 + hoverY, 116, 65 + hoverY, 1, 0.55);
    }

    // 3. Long slender unmistakable Oniyanma BLACK-AND-WHITE/YELLOW banded abdomen!
    layer(() => {
      const segs = 9;
      for (let i = 0; i < segs; i++) {
        const s0 = i / segs, s1 = (i + 1) / segs;
        const ax = 68 + s0 * 58, ay = 60 + hoverY + s0 * 64;
        const bx = 68 + s1 * 58, by = 60 + hoverY + s1 * 64;
        const r = i === 0 ? 5.6 : (i === segs - 1 ? 3.2 : 4.2);
        seg(ax, ay, bx, by, r, r * 0.94, (x, y) => {
          const u = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1);
          // Crisp alternating jet-black segments and bright pale-yellow rings!
          if (u > 0.68 || u < 0.16) return bayer(x, y) < 0.08 ? 1 : 2;
          // Jet black glossy middle band with tiny top highlight line
          if (((x - y) % 5 === 0) && x < ax + 1) return 2;
          return 1;
        });
      }
      // Sharp forked tail claspers (cerci) at abdomen tip
      line(126, 124 + hoverY, 134, 130 + hoverY, 1, 1.0);
      line(124, 126 + hoverY, 130, 134 + hoverY, 1, 0.9);
    }, 2.2);

    // 4. Compact muscular black thorax with bold diagonal pale stripes
    layer(() => {
      ell(61, 51 + hoverY, 14, 10.5, (x, y) => {
        const d = (x - 61) * 0.7 + (y - (51 + hoverY)) * 0.8;
        if (Math.abs(d + 5) < 2.2 || Math.abs(d - 3) < 2.2) return bayer(x, y) < 0.1 ? 1 : 2;
        return 1;
      }, 0.78);
      // Tucked spindly insect legs beneath thorax
      line(55, 58 + hoverY, 47, 68 + hoverY, 1, 0.9);
      line(61, 61 + hoverY, 55, 72 + hoverY, 1, 0.9);
    }, 2.3);

    // 5. Big iconic domed compound eyes (luminous jewel-green sheen in 1-bit!)
    layer(() => {
      const hx = 47, hy = 38 + hoverY;
      // Front face triangle
      ell(hx - 4, hy - 3, 7, 6.5, (x, y) => bayer(x, y) < 0.15 ? 1 : 2);
      // Massive joined emerald-like compound eye domes
      ell(hx - 3, hy - 4, 8.8, 7.2, (x, y) => {
        const d = Math.hypot((x - (hx - 5)) / 8, (y - (hy - 6)) / 7);
        if (d < 0.48) return 2;
        // Fine compound-eye hexagonal lattice sheen
        return ((x + y) % 2 === 0 && bayer(x, y) < 0.55) ? 1 : (bayer(x, y) < 0.36 ? 1 : 2);
      }, -0.45);
      ell(hx + 4, hy + 2, 8.8, 7.2, (x, y) => {
        const d = Math.hypot((x - (hx + 2)) / 8, (y - (hy + 0)) / 7);
        if (d < 0.46) return 2;
        return ((x + y) % 2 === 0 && bayer(x, y) < 0.58) ? 1 : (bayer(x, y) < 0.42 ? 1 : 2);
      }, 0.45);
    }, 2.4);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    drawFrame(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_king_dragonfly_mono;
},
function(){
const ani_red_dragonfly_mono = (() => {
  // 赤とんぼ 12fps・48コマ
  const W = 156, N = W * W, F = 48;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let target = buf, x0 = W, y0 = W, x1 = 0, y1 = 0;

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const px = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > W - 6 || iy > W - 6) return;
    const v = typeof c === 'function' ? c(ix, iy) : c;
    if (!v) return;
    target[iy * W + ix] = v;
    if (ix < x0) x0 = ix; if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy; if (iy > y1) y1 = iy;
  };
  const layer = (fn, thick = 2) => {
    target = tmp; x0 = y0 = W; x1 = y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const r2 = thick * thick + 0.35, n = Math.ceil(thick);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (!tmp[i] || thick <= 0) continue;
      if (tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W]) continue;
      for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const nx = x + dx, ny = y + dy;
        if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) buf[ny * W + nx] = 1;
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
    }
  };
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  };
  const seg = (ax, ay, bx, by, r0, r1, c) => {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2);
        const rr = r0 + (r1 - r0) * t;
        if ((x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= rr * rr) px(x, y, c);
      }
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.65) => seg(ax, ay, bx, by, r, r, c);

  const drawWing = (ox, oy, len, wid, ang, shimmer) => {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    layer(() => {
      for (let y = Math.floor(oy - len - 4); y <= Math.ceil(oy + len + 4); y++) {
        for (let x = Math.floor(ox - len - 4); x <= Math.ceil(ox + len + 4); x++) {
          const dx = x - ox, dy = y - oy;
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (u < 0 || u > len) continue;
          const t = u / len;
          const hw = wid * Math.sin(Math.pow(t, 0.7) * Math.PI) * (t < 0.14 ? 0.6 + t * 2.8 : 1);
          if (Math.abs(v) > hw) continue;
          const stigma = (t > 0.76 && t < 0.90 && v < -hw * 0.35);
          if (stigma) { px(x, y, 1); continue; }
          if (v < -hw + 1.8) { px(x, y, 1); continue; }
          const cross = ((Math.round(u) % 9 === 0) && Math.abs(v) < hw * 0.88);
          const longV = (Math.abs(v) < 0.65 || Math.abs(v - hw * 0.48) < 0.55);
          if (cross || longV) {
            px(x, y, bayer(x, y) < (shimmer ? 0.5 : 0.84) ? 1 : 2);
          } else {
            px(x, y, bayer(x, y) < (shimmer ? 0.0 : 0.04) ? 1 : 2);
          }
        }
      }
    }, 1.3);
  };

  const drawFrame = (t) => {
    buf.fill(0);
    const ph = (t / F) * Math.PI * 2;
    // Gentle autumn drift floating up & down + light rapid wing flutter
    const driftY = Math.sin(ph * 2) * 5.5;
    const flutter = Math.sin(ph * 8);

    const tx = 96, ty = 52 + driftY;

    // 1. Four delicate wide-spread translucent veined wings (heading top-right!)
    drawWing(tx - 4, ty - 3, 60, 8.6, -2.62 + flutter * 0.13, flutter > 0);
    drawWing(tx - 6, ty + 3, 54, 10.2, 3.05 - flutter * 0.13, flutter < 0);
    drawWing(tx + 3, ty - 3, 46, 8.5, -0.58 - flutter * 0.13, flutter > 0);
    drawWing(tx + 5, ty + 4, 42, 10.0, 0.05 + flutter * 0.13, flutter < 0);

    // 2. Slender segmented crimson-value red dragonfly abdomen sloping down-left!
    layer(() => {
      const segs = 8;
      for (let i = 0; i < segs; i++) {
        const s0 = i / segs, s1 = (i + 1) / segs;
        const ax = 90 - s0 * 64, ay = 60 + driftY + s0 * 62;
        const bx = 90 - s1 * 64, by = 60 + driftY + s1 * 62;
        const r = i === 0 ? 4.6 : (i === segs - 1 ? 3.2 : 3.7);
        seg(ax, ay, bx, by, r, r * 0.96, (x, y) => {
          const u = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1);
          // Crisp dark segment joint ring
          if (u > 0.85) return 1;
          // Distinct warm mid-tone red halftone with bright top specular highlight
          const side = ((x - ax) * -(by - ay) + (y - ay) * (bx - ax)) / (Math.hypot(bx - ax, by - ay) * r || 1);
          if (side < -0.35) return 2;
          return bayer(x, y) < clamp(0.46 + side * 0.25) ? 1 : 2;
        });
      }
      // Subtle tail tip notch
      ell(25, 123 + driftY, 2.5, 2.5, 1);
    }, 2.1);

    // 3. Compact rounded red-tone thorax
    layer(() => {
      ell(96, 52 + driftY, 12, 9.2, (x, y) => {
        const u = (x - 96) / 12, v = (y - (52 + driftY)) / 9.2;
        if (Math.abs(u + v * 0.5) < 0.25) return 1;
        return bayer(x, y) < clamp(0.44 + v * 0.26) ? 1 : 2;
      }, -0.78);
      // Tucked slender insect legs
      line(96, 61 + driftY, 104, 70 + driftY, 1, 0.8);
      line(90, 62 + driftY, 96, 73 + driftY, 1, 0.8);
    }, 2.2);

    // 4. Round Akatonbo head with big glossy compound eyes
    layer(() => {
      const hx = 109, hy = 39 + driftY;
      ell(hx - 2, hy - 3, 7.6, 6.8, (x, y) => {
        if (Math.hypot(x - (hx - 4), y - (hy - 5)) < 2.8) return 2;
        return bayer(x, y) < 0.56 ? 1 : 2;
      });
      ell(hx + 4, hy + 2, 7.8, 6.8, (x, y) => {
        if (Math.hypot(x - (hx + 2), y - hy) < 2.6) return 2;
        return bayer(x, y) < 0.62 ? 1 : 2;
      });
      // Bright highlight dot on front forehead
      px(hx + 1, hy - 1, 2); px(hx + 2, hy - 1, 2);
    }, 2.3);

    // 5. Crisp breeze drift dashes showing gentle autumn float
    const dOff = (t % 24) / 24 * 6;
    line(42, 46 + dOff, 48, 40 + dOff, 1, 0.55);
    line(118, 92 - dOff, 124, 86 - dOff, 1, 0.55);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    drawFrame(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_red_dragonfly_mono;
},
function(){
const ani_giant_stag_mono = (() => {
  // オオクワガタ 12fps・48コマ
  const W = 156, N = W * W, F = 48;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  let target = buf, x0 = W, y0 = W, x1 = 0, y1 = 0;

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const px = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > W - 6 || iy > W - 6) return;
    const v = typeof c === 'function' ? c(ix, iy) : c;
    if (!v) return;
    target[iy * W + ix] = v;
    if (ix < x0) x0 = ix; if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy; if (iy > y1) y1 = iy;
  };
  const layer = (fn, thick = 2) => {
    target = tmp; x0 = y0 = W; x1 = y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const r2 = thick * thick + 0.35, n = Math.ceil(thick);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (!tmp[i] || thick <= 0) continue;
      if (tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W]) continue;
      for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const nx = x + dx, ny = y + dy;
        if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) buf[ny * W + nx] = 1;
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
    }
  };
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  };
  const poly = (pts, c) => {
    let lo = W, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.13, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
      }
    }
  };
  const seg = (ax, ay, bx, by, r0, r1, c) => {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2);
        const rr = r0 + (r1 - r0) * t;
        if ((x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= rr * rr) px(x, y, c);
      }
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.65) => seg(ax, ay, bx, by, r, r, c);

  // Lacquered obsidian stag beetle armor sculpted with dramatic mirror-white specular reflections!
  const chitin = (cx, cy, rx, ry, sheenPos) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const rim = Math.max(0, -0.55 * u - 0.55 * v);
    const sweep = Math.exp(-Math.pow((x - y * 0.4 - sheenPos) * 0.14, 2)) * 0.48;
    const d = clamp(0.88 - rim * 0.36 - sweep);
    return bayer(x, y) < d ? 1 : 2;
  };

  const drawLeg = (side, pts, w0, w1) => {
    const [x0_, y0_, x1_, y1_, x2_, y2_] = pts.map((v, i) => i % 2 === 0 ? 78 + side * v : v);
    layer(() => {
      seg(x0_, y0_, x1_, y1_, w0, w1, (x, y) => bayer(x, y) < 0.78 ? 1 : 2);
      seg(x1_, y1_, x2_, y2_, w1, 2.0, (x, y) => bayer(x, y) < 0.84 ? 1 : 2);
      // Glossy rim highlight line
      line(x0_ + side * 2, y0_ - 2, x1_ - side * 1, y1_ - 2, 2, 0.7);
      // Tiny characteristic serrated tibia spines
      px((x1_ + x2_) * 0.5 + side * 3, (y1_ + y2_) * 0.5, 1);
      px((x1_ + x2_) * 0.5 + side * 4, (y1_ + y2_) * 0.5, 1);
      // Tarsal claw tip
      line(x2_, y2_, x2_ + side * 4, y2_ + (y2_ < 80 ? -5 : 5), 1, 0.9);
    }, 1.8);
  };

  const drawMandible = (side, open, sheenPos) => {
    // Pivot right at front corner of heavy stag beetle head
    const px0 = 78 + side * 20, py0 = 56;
    const swing = open * 0.24;
    const ca = Math.cos(side * swing), sa = Math.sin(side * swing);
    const xf = (lx, ly) => {
      const dx = lx * side;
      return [px0 + dx * ca - ly * sa, py0 + dx * sa + ly * ca];
    };
    layer(() => {
      const segs = 12;
      for (let i = 0; i < segs; i++) {
        const s0 = i / segs, s1 = (i + 1) / segs;
        // Iconic wide bull-horn curve arching boldly outward then hooking inward!
        const lx0 = Math.sin(s0 * Math.PI) * 19 - s0 * 15;
        const ly0 = -s0 * 35;
        const lx1 = Math.sin(s1 * Math.PI) * 19 - s1 * 15;
        const ly1 = -s1 * 35;
        const [ax, ay] = xf(lx0, ly0);
        const [bx, by] = xf(lx1, ly1);
        const r0 = Math.max(1.2, 6.2 - s0 * 4.8);
        const r1 = Math.max(1.1, 6.2 - s1 * 4.8);
        seg(ax, ay, bx, by, r0, r1, (x, y) => {
          const outer = side * (x - (ax + bx) * 0.5) > 0;
          if (outer && s0 > 0.1 && s0 < 0.78) return bayer(x, y) < 0.28 ? 1 : 2;
          const glint = Math.exp(-Math.pow((x - sheenPos) * 0.25, 2)) > 0.65;
          return glint ? 2 : (bayer(x, y) < 0.90 ? 1 : 2);
        });
      }
      // Iconic stout inner triangular tooth projecting inward mid-mandible!
      const [t1x, t1y] = xf(6, -19);
      const [t2x, t2y] = xf(-4, -22);
      const [t3x, t3y] = xf(4, -26);
      poly([[t1x, t1y], [t2x, t2y], [t3x, t3y]], (x, y) => bayer(x, y) < 0.85 ? 1 : 2);
      // Crisp bright bevel slash along outer horn crest
      const [h1x, h1y] = xf(14, -10);
      const [h2x, h2y] = xf(18, -22);
      line(h1x, h1y, h2x, h2y, 2, 0.8);
    }, 2.1);
  };

  const drawFrame = (t) => {
    buf.fill(0);
    const ph = (t / F) * Math.PI * 2;
    // Powerful commanding clamp open-close rhythm (2 cycles per loop)
    const open = (Math.sin(ph * 2) * 0.5 + 0.5);
    // Dramatic moving specular sheen sweeping diagonally across lacquered armor!
    const sheenPos = 22 + ((t % F) / F) * 90;
    const legShift = Math.sin(ph * 2) * 2.0;

    // 1. Six stout jointed spiny beetle legs bracing symmetrically
    for (const side of [-1, 1]) {
      drawLeg(side, [22, 74, 42, 64 - legShift, 52, 49 - legShift], 4.6, 3.6); // front pair
      drawLeg(side, [24, 90, 44, 88 + legShift, 54, 102 + legShift], 4.8, 3.8); // middle pair
      drawLeg(side, [20, 108, 41, 114 - legShift, 48, 132], 5.0, 3.8); // rear pair
    }

    // 2. Massive curved Ookuwagata pincer mandibles!
    drawMandible(-1, open, sheenPos);
    drawMandible(1, open, sheenPos);

    // 3. Heavy sculpted beetle abdomen / wing-cover elytra
    layer(() => {
      ell(78, 108, 28, 30, chitin(78, 108, 28, 30, sheenPos));
      // Crisp center seam dividing left & right gleaming wing cases
      line(78, 82, 78, 136, 2, 0.7);
      line(79, 82, 79, 136, 1, 0.9);
      // Mirror-like vertical wing-case specular highlight bands (signature lacquered sheen!)
      for (let y = 89; y <= 125; y++) {
        const arc = Math.sin((y - 89) / 36 * Math.PI);
        px(62 - arc * 5, y, 2); px(63 - arc * 5, y, 2);
        if (y > 96 && y < 120) px(92 + arc * 5, y, 2);
      }
      // Subtle engraved parallel elytra micro-grooves
      for (const gx of [-14, -7, 7, 14]) {
        for (let y = 88; y <= 126; y += 2) px(78 + gx, y, bayer(78 + gx, y) < 0.35 ? 2 : 1);
      }
    }, 2.6);

    // 4. Broad armored pronotum (thorax shield)
    layer(() => {
      ell(78, 75, 29, 14, chitin(78, 75, 29, 14, sheenPos));
      // Crisp front & side bevel sheen ridge
      for (let x = 56; x <= 76; x++) px(x, 65, 2);
      for (let x = 60; x <= 74; x++) px(x, 66, 2);
    }, 2.5);

    // 5. Wide heavy squared-off head plate + bent antennae + tiny bright eyes
    layer(() => {
      poly([[56, 65], [58, 53], [98, 53], [100, 65]], chitin(78, 58, 22, 8, sheenPos));
      line(60, 56, 94, 56, 2, 0.75);
      // Small gleaming lateral eyes
      for (const side of [-1, 1]) {
        ell(78 + side * 21, 59, 3.0, 2.8, 2);
        px(78 + side * 21, 59, 1);
      }
      // Delicate elbowed antennae curving outward
      line(60, 54, 48, 49, 1, 0.9);
      line(48, 49, 44, 40, 1, 0.8);
      line(96, 54, 108, 49, 1, 0.9);
      line(108, 49, 112, 40, 1, 0.8);
    }, 2.3);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    drawFrame(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_giant_stag_mono;
}
]);
