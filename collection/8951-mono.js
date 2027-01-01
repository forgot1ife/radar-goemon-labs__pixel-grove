window.pixelBatch("8951-mono",[
function(){
const nat_red_tulip_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const mask = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) main[yi * N + xi] = c;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    const r = (w - 1) * 0.5;
    for (let s = 0; s <= steps; s++) {
      const cx = x0 + (x1 - x0) * s / steps;
      const cy = y0 + (y1 - y0) * s / steps;
      if (w <= 1.1) dot(cx, cy, c);
      else {
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.25) dot(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }
  function poly(pts, toneFn, edge = 0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
    }
    x0 = Math.max(3, Math.floor(x0) - 1); y0 = Math.max(3, Math.floor(y0) - 1);
    x1 = Math.min(N - 4, Math.ceil(x1) + 1); y1 = Math.min(N - 4, Math.ceil(y1) + 1);
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        const i = y * N + x;
        list.push(i, typeof toneFn === "function" ? toneFn(x, y) : toneFn);
        mask[i] = 1;
      }
    }
    if (edge > 0) {
      const re = Math.ceil(edge);
      for (let k = 0; k < list.length; k += 2) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let dy = -re; dy <= re; dy++) {
          for (let dx = -re; dx <= re; dx++) {
            if (dx * dx + dy * dy <= edge * edge + 0.25) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 3 && nx <= N - 4 && ny >= 3 && ny <= N - 4 && !mask[ny * N + nx]) main[ny * N + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      main[list[k]] = list[k + 1];
      mask[list[k]] = 0;
    }
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -ri; i <= ri; i++) { dot(cx + i, cy, 2); dot(cx, cy + i, 2); }
  }

  function drawScene(sway, leafLag, f) {
    // Anchor stem firmly at (78, 134), bend gracefully up to bloom base (78 + sway, 78)
    const bx = 78, by = 135;
    const hx = 78 + sway, hy = 76;
    const mx = 78 + sway * 0.4, my = 105;

    // Grounded subtle contact base bar shadow
    for (let x = 66; x <= 90; x++) {
      if ((x & 1) === 0) dot(x, 136, 1);
    }
    for (let x = 70; x <= 86; x++) dot(x, 135, 1);

    // Bold crisp continuous tulip stem curving smoothly up to flower cup
    for (let i = 0; i <= 52; i++) {
      const t = i / 52;
      const sx = (1 - t) * (1 - t) * bx + 2 * (1 - t) * t * mx + t * t * hx;
      const sy = (1 - t) * (1 - t) * by + 2 * (1 - t) * t * my + t * t * hy;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (Math.abs(dx) > 5.8) continue;
          const xx = Math.round(sx + dx), yy = Math.round(sy + dy);
          if (Math.abs(dx) > 3.6) dot(xx, yy, 1);
          else dot(xx, yy, dx < -0.5 ? 2 : (bayer(xx, yy) < 0.72 ? 2 : 1));
        }
      }
    }

    // Left sweeping broad lush tulip leaf (clean continuous contour, crisp curved veins!)
    const llPts = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      llPts.push([74 - u * 40 - Math.sin(u * Math.PI) * 10 + leafLag * u, 134 - u * 62]);
    }
    for (let i = 18; i >= 0; i--) {
      const u = i / 18;
      llPts.push([77 - u * 37 + Math.sin(u * Math.PI) * 12 + leafLag * u, 134 - u * 60 + 5 * u]);
    }
    poly(llPts, (x, y) => {
      const u = clamp((76 - x) / 48, 0, 1);
      const t = clamp((134 - y) / 62, 0, 1);
      // Clean parallel curved botanical leaf crease lines (no messy noise!)
      const spine = (76 - t * 38 + Math.sin(t * Math.PI) * 1 + leafLag * t) - x;
      if (Math.abs(spine) < 1.0 && t > 0.12 && t < 0.88) return 1;
      if (Math.abs(spine - 6) < 0.7 && t > 0.2 && t < 0.78) return 1;
      let lum = 0.84 - u * 0.14 - (t < 0.2 ? 0.2 : 0);
      return inkTone(clamp(lum, 0.42, 0.96), x, y);
    }, 2.4);

    // Right sweeping broad lush tulip leaf
    const rlPts = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      rlPts.push([82 + u * 40 + Math.sin(u * Math.PI) * 10 + leafLag * u, 134 - u * 58]);
    }
    for (let i = 18; i >= 0; i--) {
      const u = i / 18;
      rlPts.push([79 + u * 37 - Math.sin(u * Math.PI) * 12 + leafLag * u, 134 - u * 56 + 5 * u]);
    }
    poly(rlPts, (x, y) => {
      const u = clamp((x - 80) / 48, 0, 1);
      const t = clamp((134 - y) / 58, 0, 1);
      const spine = x - (80 + t * 38 - Math.sin(t * Math.PI) * 1 + leafLag * t);
      if (Math.abs(spine) < 1.0 && t > 0.12 && t < 0.88) return 1;
      if (Math.abs(spine - 6) < 0.7 && t > 0.2 && t < 0.78) return 1;
      let lum = 0.62 - u * 0.14 - (t < 0.2 ? 0.16 : 0);
      return inkTone(clamp(lum, 0.28, 0.82), x, y);
    }, 2.4);

    // Re-draw crisp stem front root overlap for solid layering
    for (let i = 0; i <= 10; i++) {
      const t = i / 30;
      const sx = 78 + sway * t * 0.3;
      const sy = 135 - t * 56;
      for (let dx = -5; dx <= 5; dx++) {
        dot(sx + dx, sy, Math.abs(dx) > 3.5 ? 1 : (dx < 0 ? 2 : (bayer(Math.round(sx + dx), Math.round(sy)) < 0.6 ? 2 : 1)));
      }
    }

    // Tulip flower head (rotates gently with sway!)
    const ang = sway * 0.018;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const xf = (lx, ly) => [hx + lx * ca - ly * sa, hy + lx * sa + ly * ca];

    // Inner back petal peak peeking inside cup
    const backCup = [
      xf(-15, -36), xf(-6, -54), xf(6, -54), xf(15, -36), xf(0, -16)
    ];
    poly(backCup, (x, y) => inkTone(0.28, x, y), 2.2);

    // Left outer sculpted velvety petal (crisp engraved ridges + bright white sunlit face!)
    const leftPetal = [
      xf(-2, -1), xf(-18, -5), xf(-29, -22), xf(-28, -42), xf(-16, -58), xf(-5, -45), xf(-1, -20)
    ];
    poly(leftPetal, (x, y) => {
      const dx = x - hx, dy = y - hy;
      const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
      if (lx > -24 && lx < -15 && ly > -48 && ly < -14) return 2;
      const grain = Math.sin(lx * 0.72 - ly * 0.04) > 0.70 ? -0.22 : 0;
      return inkTone(clamp(0.58 + (-lx - 10) * 0.015 + grain, 0.18, 0.88), x, y);
    }, 2.4);

    // Right outer sculpted velvety petal (balanced rich mid-dark woodcut shade!)
    const rightPetal = [
      xf(2, -1), xf(18, -5), xf(29, -22), xf(28, -42), xf(16, -58), xf(5, -45), xf(1, -20)
    ];
    poly(rightPetal, (x, y) => {
      const dx = x - hx, dy = y - hy;
      const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
      if (lx > 18 && lx < 23 && ly > -46 && ly < -20) return 2; // subtle rim catchlight!
      const grain = Math.sin(lx * 0.72 + ly * 0.04) > 0.70 ? -0.18 : 0;
      return inkTone(clamp(0.38 - lx * 0.006 + grain, 0.12, 0.62), x, y);
    }, 2.4);

    // Hero center front overlapping broad petal
    const centerPetal = [
      xf(0, 1), xf(-14, -4), xf(-20, -24), xf(-13, -49), xf(0, -58), xf(13, -49), xf(20, -24), xf(14, -4)
    ];
    poly(centerPetal, (x, y) => {
      const dx = x - hx, dy = y - hy;
      const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
      if (lx > -12 && lx < -5 && ly > -48 && ly < -14) return 2;
      const vein = Math.sin((lx * 0.68) / Math.max(0.5, 1 + (ly + 30) * 0.012));
      let lum = 0.54 - lx * 0.018 + (ly > -12 ? -0.14 : 0.08);
      if (vein > 0.78) lum -= 0.22;
      return inkTone(clamp(lum, 0.14, 0.88), x, y);
    }, 2.6);

    // Crisp morning dew sparkle winking off the sunlit left highlight
    const sp = Math.max(0, 1 - Math.abs(((f - 10 + 48) % 48) - 24) / 6);
    if (sp > 0.25) {
      const q = xf(-16, -34);
      star(q[0], q[1], 2 + 4 * sp);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 6.5;
    const leafLag = Math.sin(ph - 0.65) * 3.5;

    main.fill(0);
    drawScene(sway, leafLag, f);

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_red_tulip_mono;
},
function(){
const nat_yellow_sunflower_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const mask = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) main[yi * N + xi] = c;
  }
  function disc(cx, cy, r, toneFn) {
    const xa = Math.max(3, Math.floor(cx - r - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + r + 1));
    const ya = Math.max(3, Math.floor(cy - r - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + r + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) main[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, d) : toneFn;
      }
    }
  }
  function poly(pts, toneFn, edge = 0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
    }
    x0 = Math.max(3, Math.floor(x0) - 1); y0 = Math.max(3, Math.floor(y0) - 1);
    x1 = Math.min(N - 4, Math.ceil(x1) + 1); y1 = Math.min(N - 4, Math.ceil(y1) + 1);
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        const i = y * N + x;
        list.push(i, typeof toneFn === "function" ? toneFn(x, y) : toneFn);
        mask[i] = 1;
      }
    }
    if (edge > 0) {
      const re = Math.ceil(edge);
      for (let k = 0; k < list.length; k += 2) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let dy = -re; dy <= re; dy++) {
          for (let dx = -re; dx <= re; dx++) {
            if (dx * dx + dy * dy <= edge * edge + 0.25) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 3 && nx <= N - 4 && ny >= 3 && ny <= N - 4 && !mask[ny * N + nx]) main[ny * N + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      main[list[k]] = list[k + 1];
      mask[list[k]] = 0;
    }
  }

  function drawPetal(cx, cy, ang, len, halfW, isBack) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const pts = [];
    for (let i = 0; i <= 6; i++) {
      const u = i / 6;
      const w = Math.sin(Math.pow(u, 0.72) * Math.PI) * halfW;
      pts.push([cx + ca * (14 + u * len) + nx * w, cy + sa * (14 + u * len) + ny * w]);
    }
    for (let i = 6; i >= 0; i--) {
      const u = i / 6;
      const w = Math.sin(Math.pow(u, 0.72) * Math.PI) * halfW;
      pts.push([cx + ca * (14 + u * len) - nx * w, cy + sa * (14 + u * len) - ny * w]);
    }
    poly(pts, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const d = dx * ca + dy * sa - 14;
      const side = Math.abs(-dx * sa + dy * ca);
      if (isBack) {
        if (d < 10) return inkTone(0.55, x, y);
        return inkTone(0.84, x, y);
      }
      // Sunlit bright golden-white petal with subtle ink center vein crease
      if (side < 0.75 && d > 8 && d < len - 6) return 1;
      if (d < 7) return inkTone(0.76, x, y);
      return 2;
    }, 2.0);
  }

  function drawLeaf(ax, ay, side) {
    const pts = [
      [ax, ay],
      [ax + side * 14, ay - 9],
      [ax + side * 28, ay - 4],
      [ax + side * 34, ay + 6],
      [ax + side * 20, ay + 12],
      [ax + side * 6, ay + 7]
    ];
    poly(pts, (x, y) => {
      const d = Math.abs(x - ax);
      const ridge = Math.abs((y - ay) - (d * 0.14 - 2));
      if (ridge < 1.0 && d > 5 && d < 27) return 1;
      return inkTone(clamp(0.62 - d * 0.008 - (side > 0 ? 0.15 : 0), 0.18, 0.85), x, y);
    }, 2.2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -ri; i <= ri; i++) { dot(cx + i, cy, 2); dot(cx, cy + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 4.8;
    const headRot = sway * 0.022;
    const cx = 78 + sway;
    const cy = 60;

    main.fill(0);

    // Base grounding shadow bar
    for (let x = 67; x <= 89; x++) dot(x, 136, (x & 1) ? 1 : 0);
    for (let x = 70; x <= 86; x++) dot(x, 135, 1);

    // Sturdy vertical green stem curving slightly toward nodding flower head
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const sx = 78 + sway * Math.pow(t, 1.4);
      const sy = 135 - t * 62;
      for (let dx = -6; dx <= 6; dx++) {
        if (Math.abs(dx) > 5.4) continue;
        if (Math.abs(dx) > 3.8) dot(sx + dx, sy, 1);
        else dot(sx + dx, sy, dx < -0.5 ? 2 : (bayer(Math.round(sx + dx), Math.round(sy)) < 0.56 ? 2 : 1));
      }
    }

    // Two broad flanking sunflower leaves
    drawLeaf(77 + sway * 0.25, 114, -1);
    drawLeaf(79 + sway * 0.35, 108, 1);

    // Back staggered layer of pointed sunflower petals
    const count = 14;
    for (let i = 0; i < count; i++) {
      const a = headRot + (i + 0.5) * Math.PI * 2 / count;
      drawPetal(cx, cy, a, 28, 7.6, true);
    }
    // Hero front layer of bright sunlit sunflower petals
    for (let i = 0; i < count; i++) {
      const a = headRot + i * Math.PI * 2 / count;
      drawPetal(cx, cy, a, 29, 7.8, false);
    }

    // Plump dark brown Fibonacci diamond seed disc center!
    disc(cx, cy, 20.5, 1);
    disc(cx, cy, 18.2, (x, y, d) => {
      const dx = x - cx, dy = y - cy;
      // Crisscross diagonal diamond spiral seed mesh
      const a = Math.sin((dx + dy) * 1.15);
      const b = Math.sin((dx - dy) * 1.15);
      const lit = (-dx - dy) * 0.025 + 0.36;
      // Sparkling white sunlit seeds on upper-left quadrant
      if (d < 16 && a > 0.32 && b > 0.32) return 2;
      if (lit > 0.45 && (a > 0.55 || b > 0.55)) return bayer(x, y) < 0.5 ? 2 : 1;
      return 1;
    });

    // Cheerful sunny sparkles near upper petals
    const sp = Math.max(0, 1 - Math.abs(((f - 14 + 48) % 48) - 24) / 6);
    if (sp > 0.25) star(cx + 34, cy - 30, 2 + 3.5 * sp);

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_yellow_sunflower_mono;
},
function(){
const nat_white_daisy_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const mask = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) main[yi * N + xi] = c;
  }
  function disc(cx, cy, r, toneFn) {
    const xa = Math.max(3, Math.floor(cx - r - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + r + 1));
    const ya = Math.max(3, Math.floor(cy - r - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + r + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) main[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, d) : toneFn;
      }
    }
  }
  function poly(pts, toneFn, edge = 0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
    }
    x0 = Math.max(3, Math.floor(x0) - 1); y0 = Math.max(3, Math.floor(y0) - 1);
    x1 = Math.min(N - 4, Math.ceil(x1) + 1); y1 = Math.min(N - 4, Math.ceil(y1) + 1);
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        const i = y * N + x;
        list.push(i, typeof toneFn === "function" ? toneFn(x, y) : toneFn);
        mask[i] = 1;
      }
    }
    if (edge > 0) {
      const re = Math.ceil(edge);
      for (let k = 0; k < list.length; k += 2) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let dy = -re; dy <= re; dy++) {
          for (let dx = -re; dx <= re; dx++) {
            if (dx * dx + dy * dy <= edge * edge + 0.25) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 3 && nx <= N - 4 && ny >= 3 && ny <= N - 4 && !mask[ny * N + nx]) main[ny * N + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      main[list[k]] = list[k + 1];
      mask[list[k]] = 0;
    }
  }

  function drawSlenderPetal(cx, cy, ang, len, halfW, isBack) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const pts = [];
    for (let i = 0; i <= 7; i++) {
      const u = i / 7;
      // Slender rounded-tip marguerite silhouette
      const w = Math.sin(Math.pow(u, 0.58) * Math.PI) * halfW * (0.4 + 0.6 * Math.sin(u * Math.PI * 0.9));
      pts.push([cx + ca * (11 + u * len) + nx * w, cy + sa * (11 + u * len) + ny * w]);
    }
    for (let i = 7; i >= 0; i--) {
      const u = i / 7;
      const w = Math.sin(Math.pow(u, 0.58) * Math.PI) * halfW * (0.4 + 0.6 * Math.sin(u * Math.PI * 0.9));
      pts.push([cx + ca * (11 + u * len) - nx * w, cy + sa * (11 + u * len) - ny * w]);
    }
    poly(pts, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const d = dx * ca + dy * sa - 11;
      const side = Math.abs(-dx * sa + dy * ca);
      if (isBack) return d < 12 ? inkTone(0.76, x, y) : inkTone(0.92, x, y);
      if (d < 8) return inkTone(0.84, x, y);
      if (side < 0.6 && d > 10 && d < len - 10) return inkTone(0.55, x, y);
      return 2;
    }, 1.9);
  }

  function drawStemLeaf(ax, ay, side) {
    const pts = [
      [ax, ay],
      [ax + side * 10, ay - 7],
      [ax + side * 22, ay - 5],
      [ax + side * 28, ay - 1],
      [ax + side * 21, ay + 5],
      [ax + side * 9, ay + 6]
    ];
    poly(pts, (x, y) => {
      const d = Math.abs(x - ax);
      const mid = Math.abs((y - ay) + 1);
      if (mid < 0.9 && d > 4 && d < 22) return 1;
      return inkTone(clamp(0.58 - (side > 0 ? 0.14 : 0) - d * 0.008, 0.18, 0.82), x, y);
    }, 2.0);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -ri; i <= ri; i++) { dot(cx + i, cy, 2); dot(cx, cy + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 6.0;
    const tilt = sway * 0.025;
    const cx = 78 + sway;
    const cy = 58;

    main.fill(0);

    // Subtle ground line shadow
    for (let x = 68; x <= 88; x++) dot(x, 136, (x & 1) ? 1 : 0);
    for (let x = 71; x <= 85; x++) dot(x, 135, 1);

    // Graceful slender green stem
    for (let i = 0; i <= 34; i++) {
      const t = i / 34;
      const sx = 78 + sway * Math.pow(t, 1.5);
      const sy = 135 - t * 68;
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) > 4.2) continue;
        if (Math.abs(dx) > 2.8) dot(sx + dx, sy, 1);
        else dot(sx + dx, sy, dx < -0.5 ? 2 : (bayer(Math.round(sx + dx), Math.round(sy)) < 0.56 ? 2 : 1));
      }
    }

    drawStemLeaf(76 + sway * 0.18, 118, -1);
    drawStemLeaf(80 + sway * 0.30, 108, 1);

    // Elongated delicate white daisy petals (back + front layers)
    const count = 13;
    for (let i = 0; i < count; i++) {
      drawSlenderPetal(cx, cy, tilt + (i + 0.5) * Math.PI * 2 / count, 33, 6.2, true);
    }
    for (let i = 0; i < count; i++) {
      drawSlenderPetal(cx, cy, tilt + i * Math.PI * 2 / count, 34, 6.5, false);
    }

    // Plump sunlit domed yellow center cushion (airy stipple dome!)
    disc(cx, cy, 15.2, 1);
    disc(cx, cy, 13.0, (x, y, d) => {
      const u = (x - cx) / 13, v = (y - cy) / 13;
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
      const lit = clamp(-0.45 * u - 0.52 * v + 0.72 * nz, 0, 1);
      // Soft pollen dots clustering on lower crescent
      if (lit < 0.45) return inkTone(clamp(0.28 + lit * 0.85, 0.18, 0.65), x, y);
      if ((Math.round(x) + Math.round(y)) % 4 === 0 && (Math.round(x) * 3) % 5 === 0) return 1;
      return 2;
    });

    const sp = Math.max(0, 1 - Math.abs(((f - 18 + 48) % 48) - 24) / 6);
    if (sp > 0.25) star(cx - 32, cy - 26, 2 + 3.5 * sp);

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_white_daisy_mono;
},
function(){
const nat_four_leaf_clover_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) main[yi * N + xi] = c;
  }

  // Draw one plump heart-shaped clover leaflet rotated at `ang` around center (cx, cy)
  function drawLeaflet(cx, cy, ang, lightBias) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const bufR = 52;
    const x0 = Math.max(3, Math.floor(cx - bufR));
    const x1 = Math.min(N - 4, Math.ceil(cx + bufR));
    const y0 = Math.max(3, Math.floor(cy - bufR));
    const y1 = Math.min(N - 4, Math.ceil(cy + bufR));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        // Local coordinates: u runs along leaflet axis outward [0..42], v perpendicular
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (u < -2 || u > 46 || Math.abs(v) > 30) continue;

        // Implicit plump notched heart shape: two overlapping circular lobes at u=27, v=±11
        // tapering cleanly down toward the central knot (0,0)
        const dL = Math.hypot((u - 27) / 14.5, (v - 11.2) / 13.8) - 1;
        const dR = Math.hypot((u - 27) / 14.5, (v + 11.2) / 13.8) - 1;
        // Wedge triangle connecting lobes back smoothly to center knot (0,0)
        let dWedge = 1;
        if (u >= 0 && u <= 28) {
          const halfW = (u / 28) * 20.5;
          dWedge = (Math.abs(v) - halfW) / 14.0;
        }
        const d = Math.min(dL, dR, dWedge);
        // Subtle crisp cleft notch where heart lobes meet at top tip
        if (u > 32 && Math.abs(v) < (u - 31.5) * 0.48) continue;
        if (d > 0.16) continue;
        if (d >= -0.02) {
          main[y * N + x] = 1;
          continue;
        }

        // Botanical leaflet shading + curved central midrib vein & chevron side veins
        const distNorm = clamp(u / 40, 0, 1);
        const sideAbs = Math.abs(v);
        const isMidVein = sideAbs < 0.9 && u > 3 && u < 30;
        const isSideVein = sideAbs > 2.5 && Math.abs((u - sideAbs * 0.72) % 9 - 4.5) < 0.65 && d < -0.18;

        let lum = 0.64 + lightBias - (1 - distNorm) * 0.22 - (v > 0 ? 0.08 : -0.06);
        // Crisp bright white chevron-crescent highlight near sunlit outer lobe edges
        if (distNorm > 0.55 && distNorm < 0.85 && Math.abs(sideAbs - 11) < 5.5 && lightBias >= -0.05) {
          lum += 0.25;
        }
        // Dark crisp inner knot shadow
        if (u < 9) lum -= 0.24;
        if (isMidVein || isSideVein) {
          main[y * N + x] = 1;
        } else {
          main[y * N + x] = inkTone(clamp(lum, 0.16, 0.96), x, y);
        }
      }
    }
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -ri; i <= ri; i++) { dot(cx + i, cy, 2); dot(cx, cy + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const swayX = Math.sin(ph) * 4.5;
    const rot = Math.sin(ph - 0.3) * 0.07;

    main.fill(0);

    const cx = 76 + swayX;
    const cy = 68;

    // Graceful curved slender clover stem sweeping down-right
    const bx = 92, by = 135;
    const mx = 84 + swayX * 0.45, my = 104;
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const sx = (1 - t) * (1 - t) * cx + 2 * (1 - t) * t * mx + t * t * bx;
      const sy = (1 - t) * (1 - t) * cy + 2 * (1 - t) * t * my + t * t * by;
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) > 3.6) continue;
        if (Math.abs(dx) > 2.1) dot(sx + dx, sy, 1);
        else dot(sx + dx, sy, dx < -0.3 ? 2 : (bayer(Math.round(sx + dx), Math.round(sy)) < 0.52 ? 2 : 1));
      }
    }

    // Four plump symmetrical diagonal heart leaflets!
    const angles = [
      [-Math.PI * 0.75, 0.22], // top-left sunlit brightest
      [-Math.PI * 0.25, 0.08], // top-right bright
      [Math.PI * 0.75, -0.02], // bottom-left mid
      [Math.PI * 0.25, -0.14]  // bottom-right shaded deepest
    ];
    for (const [baseAng, bias] of angles) {
      drawLeaflet(cx, cy, baseAng + rot, bias);
    }

    // Tiny crisp central knot dot where all four leaves join
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.1 && d > 1.5) dot(cx + dx, cy + dy, 1);
        else if (d <= 1.5) dot(cx + dx, cy + dy, 2);
      }
    }

    // Sequential lucky sparkles blooming around the four-leaf clover
    const spList = [[34, 34, 0], [120, 42, 16], [116, 108, 32]];
    for (const [sx, sy, lag] of spList) {
      const p = Math.max(0, 1 - Math.abs(((f - lag + 48) % 48) - 24) / 6);
      if (p > 0.2) star(sx + swayX * 0.3, sy, 2 + 5 * p);
    }

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_four_leaf_clover_mono;
},
function(){
const nat_red_mushroom_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) main[yi * N + xi] = c;
  }
  function disc(cx, cy, rx, ry, toneFn) {
    const xa = Math.max(3, Math.floor(cx - rx - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + rx + 1));
    const ya = Math.max(3, Math.floor(cy - ry - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) main[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, u, v) : toneFn;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    const r = (w - 1) * 0.5;
    for (let s = 0; s <= steps; s++) {
      const x = x0 + (x1 - x0) * s / steps;
      const y = y0 + (y1 - y0) * s / steps;
      if (w <= 1.1) dot(x, y, c);
      else disc(x, y, r, r, c);
    }
  }

  // Foreshortened polka-dot spots wrapping across spherical mushroom cap: [ux, uy, rx, ry]
  const spots = [
    [-0.58, -0.22, 0.14, 0.19],
    [-0.22, -0.58, 0.17, 0.14],
    [0.24, -0.52, 0.15, 0.15],
    [0.02, -0.14, 0.19, 0.16],
    [0.54, -0.24, 0.14, 0.20],
    [-0.78, 0.08, 0.08, 0.12],
    [0.76, 0.06, 0.09, 0.12]
  ];

  function drawMushroom(bobY, squashX) {
    const cx = 78;
    const baseY = 132;

    // Grounded mossy grass tuft pad beneath stem
    disc(cx, baseY, 36, 8.2, (x, y, u, v) => {
      const r = u * u + v * v;
      if (r > 0.85) return 1;
      if (v > 0.12) return inkTone(0.24, x, y);
      return inkTone(0.70 - r * 0.25, x, y);
    });
    // Tiny grass blades hugging base
    for (const [gx, dir] of [[48, -1], [54, -0.4], [102, 0.4], [108, 1]]) {
      line(gx, baseY - 2, gx + dir * 4, baseY - 9, 1, 2.0);
    }

    // Stout plump creamy-white bulbous mushroom stalk
    const stemTop = 76 + bobY;
    const stemH = Math.max(20, baseY - stemTop);
    for (let y = Math.round(stemTop); y <= baseY - 1; y++) {
      const t = (y - stemTop) / stemH; // 0=under cap, 1=base
      // Gently wider bulbous bottom base
      const hw = (17.5 + Math.sin(t * Math.PI * 0.72) * 5.2 + t * 2.5) * (1 + (squashX - 1) * 0.35);
      for (let x = Math.round(cx - hw - 3); x <= Math.round(cx + hw + 3); x++) {
        const dx = Math.abs(x - cx);
        if (dx > hw + 2.5) continue;
        if (dx >= hw - 0.2 || y >= baseY - 1) {
          main[y * N + x] = 1;
          continue;
        }
        const u = (x - cx) / Math.max(1, hw); // -1..1
        // Strong cast overhang shadow directly under cap rim
        if (y < stemTop + 14) {
          const sh = (y - stemTop) / 14;
          main[y * N + x] = inkTone(clamp(0.18 + sh * 0.56 - u * 0.22, 0.08, 0.90), x, y);
          continue;
        }
        // Subtle vertical fibrous stem hatching on shaded right side
        let lum = 0.94 - Math.max(0, u + 0.1) * 0.48;
        if (u > 0.28 && Math.sin(x * 1.1) > 0.45) lum -= 0.22;
        if (y > baseY - 7) lum -= 0.18;
        main[y * N + x] = inkTone(clamp(lum, 0.18, 0.98), x, y);
      }
    }

    // Wide glossy domed storybook cap (bounces & widens elastically!)
    const capRX = 52 * squashX;
    const capRY = 41 / squashX;
    const capCY = 77 + bobY;
    // Recessed underside gill arch rim
    disc(cx, capCY + 3, capRX - 3, 13, (x, y, u, v) => {
      if (u * u + v * v > 0.85) return 1;
      const a = Math.atan2(y - (capCY - 8), x - cx);
      // Crisp radiating mushroom gills tucked in deep overhang shadow!
      return Math.sin(a * 28) > 0.15 ? 1 : inkTone(0.45, x, y);
    });

    // Main curved red cap dome (rich velvety woodcut halftone punched by bright white spots!)
    const xa = Math.max(3, Math.floor(cx - capRX - 3));
    const xb = Math.min(N - 4, Math.ceil(cx + capRX + 3));
    const ya = Math.max(3, Math.floor(capCY - capRY - 4));
    const yb = Math.min(N - 4, Math.ceil(capCY + 14));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / capRX;
        // Slightly curved bottom lip drooping at sides
        const botCurve = Math.sin(Math.min(1, Math.abs(u)) * Math.PI * 0.5) * 3.5;
        const v = (y - (capCY + botCurve)) / capRY;
        if (v > 0.08) continue;
        // Plump bell dome shape
        const dome = u * u + v * v;
        if (dome > 1.09) continue;
        if (dome > 0.91 || v > 0.01) {
          main[y * N + x] = 1;
          continue;
        }
        // Check white polka dots first (with crisp thin black ink contour!)
        let spotHit = -1;
        for (const [sx, sy, rx, ry] of spots) {
          const sd = Math.hypot((u - sx) / rx, (v - sy) / ry);
          if (sd <= 1.18) { spotHit = sd; break; }
        }
        if (spotHit >= 0) {
          main[y * N + x] = spotHit > 0.96 ? 1 : 2;
          continue;
        }
        // Velvety dark-mid crimson woodcut dome shading + crisp curved upper-left highlight!
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, dome)));
        const lit = clamp(-0.52 * u - 0.58 * v + 0.62 * nz, 0, 1);
        if (lit > 0.88 && u < -0.15 && v < -0.35) {
          main[y * N + x] = 2; // glossy sunlit reflection crescent
        } else {
          main[y * N + x] = inkTone(clamp(0.08 + lit * 0.44, 0.06, 0.56), x, y);
        }
      }
    }
  }

  function spore(cx, cy, r) {
    if (r < 1.2) return;
    disc(cx, cy, r + 1.1, r + 1.1, 1);
    disc(cx, cy, r, r, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    // Playful elastic squash-and-stretch mushroom bounce
    const bounce = Math.max(0, Math.sin(ph * 2));
    const bobY = bounce * 4.2;
    const squashX = 1 + bounce * 0.055;

    main.fill(0);
    drawMushroom(bobY, squashX);

    // Floating twinkling forest spores rising gently around the toadstool
    const sporeData = [
      [24, 0.0, 2.2], [38, 0.35, 1.5], [130, 0.2, 2.0], [118, 0.65, 1.6], [62, 0.82, 1.4]
    ];
    for (const [bx, off, sr] of sporeData) {
      const u = ((f / 48) + off) % 1;
      const sx = bx + Math.sin(u * Math.PI * 4 + bx) * 4.0;
      const sy = 96 - u * 64;
      const r = u < 0.8 ? sr : sr * (1 - u) / 0.2;
      if (sy >= 18 && r >= 1.1) spore(sx, sy, r);
    }

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_red_mushroom_mono;
},
function(){
const nat_crystal_cluster_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N);
  const work = new Uint8Array(N * N);
  const mask = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, w = 1, flip = false) {
    const p = flip ? x - y : x + y;
    return (((p % gap) + gap) % gap) < w;
  }

  let cur = base;
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) cur[yi * N + xi] = c;
  }
  function poly(pts, toneFn, edge = 0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
    }
    x0 = Math.max(3, Math.floor(x0) - 1); y0 = Math.max(3, Math.floor(y0) - 1);
    x1 = Math.min(N - 4, Math.ceil(x1) + 1); y1 = Math.min(N - 4, Math.ceil(y1) + 1);
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        const i = y * N + x;
        list.push(i, typeof toneFn === "function" ? toneFn(x, y) : toneFn);
        mask[i] = 1;
      }
    }
    if (edge > 0) {
      const re = Math.ceil(edge);
      for (let k = 0; k < list.length; k += 2) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let dy = -re; dy <= re; dy++) {
          for (let dx = -re; dx <= re; dx++) {
            if (dx * dx + dy * dy <= edge * edge + 0.25) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 3 && nx <= N - 4 && ny >= 3 && ny <= N - 4 && !mask[ny * N + nx]) cur[ny * N + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      cur[list[k]] = list[k + 1];
      mask[list[k]] = 0;
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const x = x0 + (x1 - x0) * s / steps;
      const y = y0 + (y1 - y0) * s / steps;
      dot(x, y, c);
      if (w > 1.4) { dot(x + 1, y, c); dot(x, y + 1, c); }
    }
  }

  // Draw one razor-sharp faceted hexagonal crystal prism radiating from base
  function drawSpire(bx, by, len, halfW, ang, tipH) {
    const ca = Math.cos(ang), sa = Math.sin(ang); // axis pointing UP/OUT
    const nx = -sa, ny = ca;
    const p = (u, v) => [bx + ca * u + nx * v, by + sa * u + ny * v];

    const bL = p(0, -halfW), bML = p(0, -halfW * 0.3), bMR = p(0, halfW * 0.38), bR = p(0, halfW);
    const tL = p(len, -halfW * 0.92), tML = p(len + tipH * 0.14, -halfW * 0.25);
    const tMR = p(len + tipH * 0.14, halfW * 0.35), tR = p(len, halfW * 0.92);
    const apex = p(len + tipH, 0);

    // Outer silhouette black ink contour
    poly([bL, tL, apex, tR, bR], 1, 2.5);

    // Left sunlit facet (pure glowing white ice-crystal plane!)
    poly([bL, tL, tML, bML], (x, y) => 2, 0);
    // Center front beveled facet (airy sky-blue delicate engraving!)
    poly([bML, tML, tMR, bMR], (x, y) => {
      const s = (x - bx) * 0.6 + (y - by) * 0.4;
      if (Math.abs(s % 16) < 2.2) return 2;
      return inkTone(0.76, x, y);
    }, 0);
    // Right shaded facet (rich cross-hatched blue crystal depth!)
    poly([bMR, tMR, tR, bR], (x, y) => {
      return hatch(x, y, 4, 2, true) ? 1 : inkTone(0.42, x, y);
    }, 0);

    // Pyramid crown tip facets
    poly([tL, apex, tML], 2, 0);
    poly([tML, apex, tMR], (x, y) => inkTone(0.82, x, y), 0);
    poly([tMR, apex, tR], (x, y) => inkTone(0.32, x, y), 0);

    // Crisp engraved internal ridge lines separating every crystal facet!
    line(bML[0], bML[1], tML[0], tML[1], 1, 1.5);
    line(bMR[0], bMR[1], tMR[0], tMR[1], 1, 1.5);
    line(tL[0], tL[1], tML[0], tML[1], 1, 1.2);
    line(tML[0], tML[1], tMR[0], tMR[1], 1, 1.2);
    line(tMR[0], tMR[1], tR[0], tR[1], 1, 1.2);
    line(tML[0], tML[1], apex[0], apex[1], 1, 1.5);
    line(tMR[0], tMR[1], apex[0], apex[1], 1, 1.5);

    return apex;
  }

  const spireSpecs = [
    // [bx, by, len, halfW, angle, tipH] - balanced inward so occupancy sits ~80-84%
    [52, 108, 36, 8.8, -Math.PI * 0.72, 14],  // far left angled
    [104, 108, 35, 8.8, -Math.PI * 0.28, 13], // far right angled
    [62, 107, 48, 11.2, -Math.PI * 0.59, 17], // mid left
    [95, 107, 46, 10.8, -Math.PI * 0.40, 16], // mid right
    [78, 105, 62, 14.5, -Math.PI * 0.50, 20]  // heroic tall center spire
  ];

  const apexPts = [];
  function buildCluster() {
    for (const s of spireSpecs) {
      apexPts.push(drawSpire(s[0], s[1], s[2], s[3], s[4], s[5]));
    }
    // Two cute small front shard stubs erupting from stone base
    drawSpire(58, 114, 21, 6.8, -Math.PI * 0.65, 9);
    drawSpire(98, 115, 20, 6.5, -Math.PI * 0.34, 9);

    // Chiseled angular dark slate stone base mound anchoring the crystals!
    const rock = [
      [30, 120], [38, 107], [58, 103], [78, 105], [100, 102], [120, 109],
      [125, 120], [116, 130], [90, 132], [62, 132], [36, 128]
    ];
    poly(rock, (x, y) => {
      if (y < 114 && x < 78) return inkTone(0.56, x, y);
      if (y > 122) return inkTone(0.16, x, y);
      return hatch(x, y, 4, 2, x > 78) ? 1 : inkTone(0.32, x, y);
    }, 2.6);
    line(38, 107, 54, 120, 1, 2.0);
    line(54, 120, 86, 117, 1, 1.8);
    line(86, 117, 120, 109, 1, 2.0);
    line(86, 117, 90, 132, 1, 1.8);
    line(54, 120, 62, 132, 1, 1.8);
    line(41, 108, 58, 105, 2, 1.4);
  }

  cur = base;
  buildCluster();
  cur = work;

  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    dot(cx - ri - 2, cy, 1); dot(cx + ri + 2, cy, 1);
    dot(cx, cy - ri - 2, 1); dot(cx, cy + ri + 2, 1);
    for (let i = -ri; i <= ri; i++) { dot(cx + i, cy, 2); dot(cx, cy + i, 2); }
    if (ri >= 4) {
      dot(cx - 1, cy - 1, 2); dot(cx + 1, cy - 1, 2);
      dot(cx - 1, cy + 1, 2); dot(cx + 1, cy + 1, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    work.set(base);
    cur = work;

    // Sequential shimmering glint sweep across main center crystal face
    const sweep = ((f % 24) / 24) * 90;
    const gy = 98 - sweep;
    if (gy > 26 && gy < 96) {
      for (let k = -8; k <= 8; k++) {
        const x = Math.round(78 + k);
        const y = Math.round(gy - k * 0.45);
        if (base[y * N + x] === 2 || (x >= 68 && x <= 88 && base[y * N + x])) {
          dot(x, y, 2);
          dot(x, y + 1, 2);
        }
      }
    }

    // Dazzling diamond sparkles firing sequentially at crystal apexes!
    const order = [4, 2, 3, 0, 1];
    for (let i = 0; i < order.length; i++) {
      const lag = i * 9;
      const p = Math.max(0, 1 - Math.abs(((f - lag + 48) % 48) - 24) / 5.5);
      if (p > 0.25) {
        const pt = apexPts[order[i]];
        const sx = clamp(pt[0], 24, 132);
        const sy = clamp(pt[1], 20, 132);
        star(sx, sy, 2 + 4.0 * p);
      }
    }

    for (let i = 0; i < N * N; i++) {
      const v = work[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_crystal_cluster_mono;
},
function(){
const terr_grass_island_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const islandBuf = new Uint8Array(N * N);
  const work = new Uint8Array(N * N);
  const mask = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, w = 1, flip = false) {
    const p = flip ? x - y : x + y;
    return (((p % gap) + gap) % gap) < w;
  }

  let cur = islandBuf;
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) cur[yi * N + xi] = c;
  }
  function disc(cx, cy, rx, ry, toneFn) {
    const xa = Math.max(3, Math.floor(cx - rx - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + rx + 1));
    const ya = Math.max(3, Math.floor(cy - ry - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) cur[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, u, v) : toneFn;
      }
    }
  }
  function poly(pts, toneFn, edge = 0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
    }
    x0 = Math.max(3, Math.floor(x0) - 1); y0 = Math.max(3, Math.floor(y0) - 1);
    x1 = Math.min(N - 4, Math.ceil(x1) + 1); y1 = Math.min(N - 4, Math.ceil(y1) + 1);
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        const i = y * N + x;
        list.push(i, typeof toneFn === "function" ? toneFn(x, y) : toneFn);
        mask[i] = 1;
      }
    }
    if (edge > 0) {
      const re = Math.ceil(edge);
      for (let k = 0; k < list.length; k += 2) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let dy = -re; dy <= re; dy++) {
          for (let dx = -re; dx <= re; dx++) {
            if (dx * dx + dy * dy <= edge * edge + 0.25) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 3 && nx <= N - 4 && ny >= 3 && ny <= N - 4 && !mask[ny * N + nx]) cur[ny * N + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      cur[list[k]] = list[k + 1];
      mask[list[k]] = 0;
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const x = x0 + (x1 - x0) * s / steps;
      const y = y0 + (y1 - y0) * s / steps;
      dot(x, y, c);
      if (w > 1.4) { dot(x + 1, y, c); dot(x, y + 1, c); }
    }
  }

  function drawMiniFlower(cx, cy) {
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) dot(cx + dx, cy + dy, 2);
    for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]]) dot(cx + dx, cy + dy, 1);
    dot(cx, cy, 1);
  }

  function buildIsland() {
    // Chunky faceted fantasy floating rock base (broad boulders, crisp woodcut planes!)
    const rock = [
      [27, 56], [129, 56], [125, 76], [114, 92], [107, 106],
      [94, 114], [83, 122], [73, 127], [60, 115], [47, 104],
      [35, 86], [29, 71]
    ];
    poly(rock, (x, y) => {
      const t = (y - 56) / 71;
      if (y < 65) return inkTone(0.14, x, y); // deep overhang shadow under lush turf
      // Clear chiseled rock planes separated by bold ridge cracks
      if (x < 68 && y < 104) return hatch(x, y, 6, 1, false) ? 1 : inkTone(0.68 - t * 0.14, x, y);
      if (x < 84) return hatch(x, y, 4, 1, true) ? 1 : inkTone(0.46 - t * 0.10, x, y);
      return hatch(x, y, 3, 2, true) ? 1 : inkTone(0.24, x, y);
    }, 2.6);

    // Bold chiseled stone facet seams & embedded dark boulders
    line(45, 64, 59, 92, 1, 2.2);
    line(59, 92, 73, 127, 1, 2.2);
    line(73, 127, 84, 92, 1, 2.0);
    line(84, 92, 111, 64, 1, 2.2);
    line(59, 92, 84, 92, 1, 2.0);
    line(34, 80, 56, 77, 1, 1.8);
    line(84, 92, 108, 96, 1, 1.8);
    // Crisp bright edge catch along sunlit rock ridges
    line(48, 70, 60, 89, 2, 1.4);
    line(62, 95, 72, 119, 2, 1.2);
    // Small chunky rock pebbles embedded in cliff wall
    disc(52, 83, 4.0, 3.2, (x, y, u, v) => (u * u + v * v > 0.72 ? 1 : (u + v < -0.1 ? 2 : inkTone(0.45, x, y))));
    disc(98, 86, 4.6, 3.6, (x, y, u, v) => (u * u + v * v > 0.72 ? 1 : (u + v < -0.2 ? inkTone(0.65, x, y) : 1)));

    // Hanging scalloped mossy turf skirt fringe!
    const skirtPts = [];
    for (let x = 21; x <= 135; x += 2) {
      const u = (x - 78) / 57;
      const baseY = 48 + Math.sqrt(Math.max(0, 1 - u * u)) * 12;
      const hang = 4 + Math.abs(Math.sin(x * 0.16 + 0.4)) * 10 + (Math.cos(x * 0.34) > 0.4 ? 3 : 0);
      skirtPts.push([x, baseY + hang]);
    }
    skirtPts.push([135, 45], [78, 32], [21, 45]);
    poly(skirtPts, (x, y) => {
      const u = (x - 78) / 57;
      if (y > 57) return inkTone(0.28 - (u > 0.2 ? 0.1 : 0), x, y);
      return inkTone(0.62 - u * 0.18, x, y);
    }, 2.4);

    // Clean luminous sunlit curved meadow lawn top ellipse (NO noisy checkerboard specks!)
    disc(78, 46, 55, 16, (x, y, u, v) => {
      const r = u * u + v * v;
      if (r > 0.87) return 1;
      if (v > 0.42) return inkTone(0.78 - r * 0.18, x, y);
      if (u > 0.55 && v > 0.05) return inkTone(0.84, x, y);
      return 2;
    });

    // Clean crisp tiny grass blades & cute white meadow daisy blooms!
    for (const [gx, gy] of [[39, 44], [58, 37], [71, 48], [94, 38], [114, 46], [86, 52]]) {
      line(gx, gy, gx - 2, gy - 6, 1, 1.4);
      line(gx, gy, gx + 2, gy - 5, 1, 1.3);
    }
    for (const [fx, fy] of [[49, 46], [79, 40], [103, 47]]) {
      drawMiniFlower(fx, fy);
    }
  }

  cur = islandBuf;
  buildIsland();
  cur = work;

  function drawPebble(cx, cy, r) {
    disc(cx, cy, r + 1.4, r * 0.85 + 1.4, 1);
    disc(cx, cy, r, r * 0.85, (x, y, u, v) => (u + v < -0.1 ? 2 : inkTone(0.32, x, y)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const dy = Math.round(Math.sin(ph) * 5.2);

    work.fill(0);
    for (let y = 3; y < N - 3; y++) {
      const sy = y - dy;
      if (sy < 3 || sy >= N - 3) continue;
      const ro = y * N, so = sy * N;
      for (let x = 3; x < N - 3; x++) {
        const v = islandBuf[so + x];
        if (v) work[ro + x] = v;
      }
    }

    // Orbiting/bobbing floating pebble fragments drifting below the sky island
    cur = work;
    drawPebble(44, 108 + Math.round(Math.sin(ph - 1.0) * 6.0), 4.6);
    drawPebble(114, 102 + Math.round(Math.sin(ph - 2.1) * 5.5), 4.0);
    drawPebble(76, 134 + Math.round(Math.sin(ph - 0.5) * 4.2), 2.8);
    drawPebble(94, 126 + Math.round(Math.sin(ph - 2.8) * 4.8), 3.4);

    for (let i = 0; i < N * N; i++) {
      const v = work[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_grass_island_mono;
},
function(){
const terr_sandy_beach_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) main[yi * N + xi] = c;
  }
  function disc(cx, cy, rx, ry, toneFn) {
    const xa = Math.max(3, Math.floor(cx - rx - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + rx + 1));
    const ya = Math.max(3, Math.floor(cy - ry - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) main[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, u, v) : toneFn;
      }
    }
  }

  function drawStarfish(cx, cy) {
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 10.6) continue;
        const a = Math.atan2(dy, dx) + 0.35;
        const arm = Math.cos(a * 5) * 0.5 + 0.5;
        const rMax = 3.8 + arm * 6.4;
        if (d <= rMax && d > rMax - 1.5) dot(cx + dx, cy + dy, 1);
        else if (d <= rMax - 1.5) dot(cx + dx, cy + dy, (d < 2.2) ? 1 : (bayer(Math.round(cx + dx), Math.round(cy + dy)) < 0.42 ? 1 : 2));
      }
    }
  }

  function drawShell(cx, cy) {
    // Classic spiral conch/scallop seashell resting clearly on warm beach sand
    disc(cx, cy, 10.5, 8.6, (x, y, u, v) => {
      const r = u * u + v * v;
      if (r > 0.72) return 1;
      const ang = Math.atan2(v + 0.32, u);
      const rib = Math.sin(ang * 9);
      if (rib > 0.68 && r < 0.66) return 1;
      return inkTone(clamp(0.92 - r * 0.34 + (u < 0 ? 0.08 : -0.1), 0.38, 0.99), x, y);
    });
    disc(cx, cy + 6.5, 3.8, 2.2, 1);
    dot(cx - 1, cy + 6, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -ri; i <= ri; i++) { dot(cx + i, cy, 2); dot(cx, cy + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    // Hypnotic tidal surge moving waves smoothly up and down the sand!
    const surge = Math.sin(ph) * 10.5;

    main.fill(0);

    const cx = 78, cy = 69;
    const rx = 59, ry = 42;
    const thick = 20; // beveled isometric cutaway slab depth!

    // Lower cutaway diorama earth/water edge wall
    for (let y = Math.round(cy - ry - 3); y <= Math.round(cy + ry + thick + 3); y++) {
      for (let x = Math.round(cx - rx - 3); x <= Math.round(cx + rx + 3); x++) {
        // Test top oval surface vs extruded vertical skirt below front half
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const topDist = Math.hypot(u, v);
        const isTop = topDist <= 1.0;

        // Check vertical front cutaway skirt
        const yEdge = cy + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        const inSkirt = Math.abs(u) <= 1.0 && y > yEdge && y <= yEdge + thick;

        if (!isTop && !inSkirt) {
          // Outer bold ink contour around the disc silhouette
          const vUp = (y - thick - cy) / ry;
          if (Math.hypot(u, v) <= 1.05 || (Math.abs(u) <= 1.04 && y > yEdge - 2 && y <= yEdge + thick + 2.6)) {
            main[y * N + x] = 1;
          }
          continue;
        }

        // Graceful organic S-curve bay shoreline dividing golden sand and curling ocean!
        const shoreCurve = Math.sin((x - cx) * 0.055) * 11.0 + Math.cos((x - cx) * 0.13 + ph * 0.0) * 3.5;
        const surfScallop = Math.sin((x - cx) * 0.22 + ph) * 2.8 + Math.sin((x - cx) * 0.45 - ph) * 1.4;
        const diag = (x - cx) * 0.42 + (y - cy) * 0.96;
        const tideLine = 6 - surge * 0.85 + shoreCurve;

        if (isTop) {
          if (topDist > 0.955) {
            main[y * N + x] = 1;
            continue;
          }
          if (diag < tideLine) {
            // Bright luminous warm sandy beach with subtle rippled wind dunes & wet sand band
            const dShore = tideLine - diag;
            const wet = dShore < 6.5 ? 0.26 : (dShore < 10 ? 0.10 : 0);
            const dune = Math.sin(x * 0.11 - y * 0.15) * 0.04;
            const speck = hash(Math.floor(x / 2), Math.floor(y / 2)) > 0.94 ? -0.32 : 0;
            main[y * N + x] = inkTone(clamp(0.96 - wet + dune + speck, 0.48, 0.99), x, y);
          } else {
            const distSea = diag - tideLine;
            const foamW = 7.2 + surfScallop;
            if (distSea < foamW) {
              // Crisp frothy bubbling pure-white wave foam crest!
              main[y * N + x] = 2;
            } else if (distSea < foamW + 2.0) {
              main[y * N + x] = 1;
            } else {
              // Soft organic curling sea depth & gentle wave crests (no hard parallel bars!)
              const depth = clamp((distSea - foamW) / 36, 0, 1);
              const swell = Math.sin((distSea * 0.24 - ph * 1.0) + Math.sin(x * 0.08) * 2.0);
              if (swell > 0.86 && distSea > foamW + 10) main[y * N + x] = 2;
              else main[y * N + x] = inkTone(clamp(0.58 - depth * 0.36 + swell * 0.08, 0.14, 0.72), x, y);
            }
          }
        } else {
          // Cutaway diorama cross-section wall along lower curve!
          const dy = y - yEdge;
          if (yEdge + thick - y <= 2.4 || dy <= 1.2 || Math.abs(u) > 0.96) {
            main[y * N + x] = 1;
          } else {
            const edgeShore = 6 - surge * 0.85 + Math.sin((x - cx) * 0.055) * 11.0;
            const seaEdge = (x - cx) * 0.42 + (yEdge - cy) * 0.96 >= edgeShore;
            if (seaEdge) {
              const d = dy / thick;
              main[y * N + x] = inkTone(clamp(0.38 - d * 0.24, 0.08, 0.50), x, y);
            } else {
              const strata = Math.abs(dy - thick * 0.48) < 1.3 ? -0.22 : 0;
              main[y * N + x] = inkTone(clamp(0.68 - (dy / thick) * 0.28 + strata, 0.26, 0.82), x, y);
            }
          }
        }
      }
    }

    // Crisp seashells & starfish perched high on dry warm sand
    drawShell(52, 56);
    drawStarfish(84, 48);

    // Sparkling sunlit water glints shimmering on the ocean half
    const sp1 = Math.max(0, 1 - Math.abs(((f - 8 + 48) % 48) - 24) / 6);
    if (sp1 > 0.25) star(108, 78, 2 + 3.5 * sp1);
    const sp2 = Math.max(0, 1 - Math.abs(((f - 30 + 48) % 48) - 24) / 6);
    if (sp2 > 0.25) star(86, 95, 2 + 3 * sp2);

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_sandy_beach_mono;
},
function(){
const terr_snowy_peak_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N);
  const work = new Uint8Array(N * N);
  const mask = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, w = 1, flip = false) {
    const p = flip ? x - y : x + y;
    return (((p % gap) + gap) % gap) < w;
  }

  let cur = base;
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) cur[yi * N + xi] = c;
  }
  function disc(cx, cy, rx, ry, toneFn) {
    const xa = Math.max(3, Math.floor(cx - rx - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + rx + 1));
    const ya = Math.max(3, Math.floor(cy - ry - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) cur[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, u, v) : toneFn;
      }
    }
  }
  function poly(pts, toneFn, edge = 0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
    }
    x0 = Math.max(3, Math.floor(x0) - 1); y0 = Math.max(3, Math.floor(y0) - 1);
    x1 = Math.min(N - 4, Math.ceil(x1) + 1); y1 = Math.min(N - 4, Math.ceil(y1) + 1);
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        const i = y * N + x;
        list.push(i, typeof toneFn === "function" ? toneFn(x, y) : toneFn);
        mask[i] = 1;
      }
    }
    if (edge > 0) {
      const re = Math.ceil(edge);
      for (let k = 0; k < list.length; k += 2) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let dy = -re; dy <= re; dy++) {
          for (let dx = -re; dx <= re; dx++) {
            if (dx * dx + dy * dy <= edge * edge + 0.25) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 3 && nx <= N - 4 && ny >= 3 && ny <= N - 4 && !mask[ny * N + nx]) cur[ny * N + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      cur[list[k]] = list[k + 1];
      mask[list[k]] = 0;
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const x = x0 + (x1 - x0) * s / steps;
      const y = y0 + (y1 - y0) * s / steps;
      dot(x, y, c);
      if (w > 1.4) { dot(x + 1, y, c); dot(x, y + 1, c); }
    }
  }

  function buildMountain() {
    // Grounded bevel silhouette of hero alpine summit with flanking crags
    const fullPeak = [
      [18, 130], [28, 108], [46, 86], [62, 54], [74, 24],
      [88, 56], [108, 84], [126, 104], [138, 128], [116, 134],
      [74, 136], [34, 134]
    ];

    // Sunlit left rocky alpine face vs dramatic shadowed eastern rock face
    poly(fullPeak, (x, y) => {
      // Ridge spine curving organically from summit (74, 24) through (70, 68) to (58, 135)
      const ridgeX = 74 - (y - 24) * 0.14 + Math.sin(y * 0.11) * 4.5;
      const isLeft = x < ridgeX;
      // Sharp jagged alpine snow-cap fingers dripping down couloirs (NO boxy ledges!)
      const snowBot = (isLeft ? 74 : 68)
        + Math.sin((x - 74) * 0.28) * 14
        + Math.cos((x - 74) * 0.12) * 8;
      if (y < snowBot) {
        if (isLeft) return 2;
        // Cool light-blue engraved shading across eastern snow cap
        return hatch(x, y, 5, 1, true) ? 1 : inkTone(0.84, x, y);
      }
      if (isLeft) {
        const strata = hatch(x, y, 7, 1, false);
        const lum = clamp(0.64 - (y - 60) * 0.002 + (x < 45 ? 0.08 : 0), 0.36, 0.80);
        return strata ? 1 : inkTone(lum, x, y);
      } else {
        // Dramatic diagonal eastern rock strata (zero rectangular blocks!)
        const crag = hatch(x, y, 4, 2, true);
        const fine = hatch(x, y, 6, 1, false);
        if (fine && y < 110 && x < 105) return inkTone(0.32, x, y);
        return crag ? 1 : inkTone(0.22, x, y);
      }
    }, 2.6);

    // Secondary sunlit foreground ridge rib separating main crags
    const leftRidge = [[18, 130], [38, 102], [49, 108], [58, 134], [34, 134]];
    poly(leftRidge, (x, y) => {
      if (y < 109 + Math.sin(x * 0.3) * 3) return 2;
      return hatch(x, y, 6, 1, false) ? 1 : inkTone(0.56, x, y);
    }, 1.8);

    // Bold engraved summit ridge line & dramatic gully fissures
    line(74, 24, 70, 56, 1, 1.8);
    line(70, 56, 75, 86, 1, 2.0);
    line(75, 86, 58, 134, 1, 2.2);
    line(70, 56, 46, 86, 1, 1.4);
    line(75, 86, 108, 114, 1, 1.8);
    line(88, 56, 106, 92, 1, 1.8);
    // Razor-crisp bright snow edge along sunlit ridge shoulder
    line(62, 54, 74, 24, 2, 1.6);
    line(47, 85, 61, 56, 2, 1.2);
  }

  cur = base;
  buildMountain();
  cur = work;

  function puff(cx, cy, r) {
    if (r < 1.2) return;
    disc(cx, cy, r + 1.4, r * 0.8 + 1.4, 1);
    disc(cx, cy, r, r * 0.8, (x, y, u, v) => (v > 0.38 && bayer(x, y) < 0.4 ? 1 : 2));
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -ri; i <= ri; i++) { dot(cx + i, cy, 2); dot(cx, cy + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    work.set(base);
    cur = work;

    // Dramatic alpine snow-plume banner streaming rightward off summit peak!
    for (let k = 0; k < 6; k++) {
      const p = (f + k * 8) % 48;
      const u = p / 48;
      const px = 76 + u * 54;
      const py = 25 + Math.sin(u * Math.PI * 1.4) * 5.0 - u * 4.0;
      const r = u < 0.35 ? 2.4 + u * 11 : (1 - u) / 0.65 * 6.2;
      if (r >= 1.3 && px + r <= 144) puff(px, py, r);
    }

    // Crisp icy sparkle dots drifting & glinting on snow cap
    const s1 = Math.max(0, 1 - Math.abs(((f - 10 + 48) % 48) - 24) / 6);
    if (s1 > 0.25) star(66, 46, 2 + 3.5 * s1);
    const s2 = Math.max(0, 1 - Math.abs(((f - 32 + 48) % 48) - 24) / 6);
    if (s2 > 0.25) star(74, 24, 2 + 3.5 * s2);

    for (let i = 0; i < N * N; i++) {
      const v = work[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_snowy_peak_mono;
},
function(){
const terr_volcano_mini_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N);
  const work = new Uint8Array(N * N);
  const mask = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, w = 1, flip = false) {
    const p = flip ? x - y : x + y;
    return (((p % gap) + gap) % gap) < w;
  }

  let cur = base;
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) cur[yi * N + xi] = c;
  }
  function disc(cx, cy, rx, ry, toneFn) {
    const xa = Math.max(3, Math.floor(cx - rx - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + rx + 1));
    const ya = Math.max(3, Math.floor(cy - ry - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) cur[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, u, v) : toneFn;
      }
    }
  }
  function poly(pts, toneFn, edge = 0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
    }
    x0 = Math.max(3, Math.floor(x0) - 1); y0 = Math.max(3, Math.floor(y0) - 1);
    x1 = Math.min(N - 4, Math.ceil(x1) + 1); y1 = Math.min(N - 4, Math.ceil(y1) + 1);
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        const i = y * N + x;
        list.push(i, typeof toneFn === "function" ? toneFn(x, y) : toneFn);
        mask[i] = 1;
      }
    }
    if (edge > 0) {
      const re = Math.ceil(edge);
      for (let k = 0; k < list.length; k += 2) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let dy = -re; dy <= re; dy++) {
          for (let dx = -re; dx <= re; dx++) {
            if (dx * dx + dy * dy <= edge * edge + 0.25) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 3 && nx <= N - 4 && ny >= 3 && ny <= N - 4 && !mask[ny * N + nx]) cur[ny * N + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      cur[list[k]] = list[k + 1];
      mask[list[k]] = 0;
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const x = x0 + (x1 - x0) * s / steps;
      const y = y0 + (y1 - y0) * s / steps;
      dot(x, y, c);
      if (w > 1.4) { dot(x + 1, y, c); dot(x, y + 1, c); }
    }
  }

  function buildVolcano() {
    // Rugged conical stratovolcano with flared base slopes (bold dark basaltic ink!)
    const cone = [
      [18, 130], [31, 108], [46, 84], [55, 68],
      [97, 68], [108, 86], [123, 108], [136, 128],
      [114, 135], [76, 136], [38, 134]
    ];
    poly(cone, (x, y) => {
      const t = clamp((y - 68) / 68, 0, 1);
      const u = (x - 76) / (21 + t * 38); // -1..1
      // Angled radiating basalt ridge grain fanning down from crater mouth!
      const grain = Math.sin(u * 14 + Math.sin(y * 0.14) * 0.8);
      if (u < -0.55) {
        // Rim backlight highlight along sunlit left volcanic wall
        return inkTone(clamp(0.46 + (grain > 0.5 ? 0.16 : -0.1), 0.14, 0.72), x, y);
      }
      if (u > 0.45) {
        return 1; // dramatic solid dark eastern shadow wall
      }
      return hatch(x, y, 3, 2, u > 0) ? 1 : inkTone(clamp(0.26 - t * 0.10 + (grain > 0.65 ? 0.14 : 0), 0.08, 0.48), x, y);
    }, 2.6);

    // Bold chiseled rocky gully cracks fanning from rim
    line(62, 74, 42, 132, 1, 2.2);
    line(76, 76, 70, 135, 1, 2.0);
    line(92, 75, 118, 132, 1, 2.2);
    // Faint volcanic rim catchlight highlight on left shoulder
    line(54, 70, 32, 108, 2, 1.4);

    // Concave scorched dark crater rim oval framing molten pool
    disc(76, 68, 22, 8.2, 1);
  }

  cur = base;
  buildVolcano();
  cur = work;

  function puff(cx, cy, r) {
    if (r < 1.2) return;
    disc(cx, cy, r + 1.5, r * 0.92 + 1.5, 1);
    disc(cx, cy, r, r * 0.92, (x, y, u, v) => {
      // Billowing dark-bellied ash cloud puffs catching bright top illumination!
      if (v > 0.25) return inkTone(0.36 - (v - 0.25) * 0.35, x, y);
      if (u > 0.4 && v > -0.1) return inkTone(0.55, x, y);
      return inkTone(0.90 - Math.max(0, u * 0.2), x, y);
    });
  }

  function drawLavaAndStream(pulse) {
    // Blazing molten lava pool inside crater rim (pure high-contrast bright white!)
    disc(76, 68, 18.0, 6.0, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      if (r > 0.88 - (1 - pulse) * 0.14) return bayer(x, y) < 0.45 ? 2 : 1;
      return 2;
    });
    // Jagged rim drips glowing over front crater edge
    for (const [dx, dy] of [[-10, 3], [5, 5], [13, 2]]) {
      disc(76 + dx, 70 + dy, 3.4, 2.8, 2);
    }

    // Main + forked secondary fiery lava rivulet snaking down the dark slope!
    // Pass 1: ALL outer dark ink halos FIRST (so step s+1 never erases step s's white core!)
    const mainFlow = [[81, 70], [85, 81], [80, 93], [88, 105], [95, 117], [90, 129]];
    const sideFlow = [[83, 94], [74, 103], [70, 114]];
    const streams = [
      [mainFlow, 4.0, 0.22],
      [sideFlow, 2.8, 0.35]
    ];
    for (let pass = 0; pass < 2; pass++) {
      for (const [pts, wBase, taper] of streams) {
        for (let i = 1; i < pts.length; i++) {
          const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
          const steps = 14;
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const x = x0 + (x1 - x0) * t;
            const y = y0 + (y1 - y0) * t;
            const glowW = Math.max(1.5, wBase - i * taper + Math.sin(t * 5 - pulse * 5) * 0.65);
            if (pass === 0) disc(x, y, glowW + 1.8, glowW + 1.5, 1);
            else disc(x, y, glowW, glowW * 0.9, 2);
          }
        }
      }
    }
    // Pulsing glowing ember beads creeping down lava stream
    for (let k = 0; k < 2; k++) {
      const p = (pulse + k * 0.5) % 1;
      const idx = Math.min(mainFlow.length - 2, Math.floor(p * (mainFlow.length - 1)));
      const lt = p * (mainFlow.length - 1) - idx;
      const ex = mainFlow[idx][0] + (mainFlow[idx + 1][0] - mainFlow[idx][0]) * lt;
      const ey = mainFlow[idx][1] + (mainFlow[idx + 1][1] - mainFlow[idx][1]) * lt;
      disc(ex, ey, 3.8, 3.2, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;

    work.set(base);
    cur = work;

    // Billowing ash/smoke cloud column rising & drifting cleanly rightward!
    for (let k = 0; k < 7; k++) {
      const p = (f + k * 6.85) % 48;
      const u = p / 48;
      const sx = 76 + u * 36 + Math.sin(u * Math.PI * 2 + k) * 4.5;
      const sy = 62 - u * 44;
      const r = u < 0.62 ? 4.2 + u * 16.5 : (1 - u) / 0.38 * 13.8;
      if (r >= 1.8 && sy - r >= 6 && sx + r <= 146) {
        puff(sx, sy, r);
      }
    }

    // Draw crater molten glow & pulsating lava stream over dark slope!
    drawLavaAndStream(pulse);

    // Small glowing ember sparks popping playfully out of crater mouth
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 16) % 48;
      if (p < 22) {
        const u = p / 22;
        const ex = 76 + (k - 1) * 10 + Math.sin(u * 4 + k) * 5;
        const ey = 62 - Math.sin(u * Math.PI) * (18 + k * 4);
        disc(ex, ey, 2.2, 2.2, 1);
        disc(ex, ey, 1.1, 1.1, 2);
      }
    }

    for (let i = 0; i < N * N; i++) {
      const v = work[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_volcano_mini_mono;
}
]);
