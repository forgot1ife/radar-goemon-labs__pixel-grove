window.pixelBatch("9421-mono",[
function(){
const drink_berry_lassi_mono = (() => {
  // いちごラッシー 12fps・48コマ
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
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const px = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > W - 6 || iy > W - 6) return;
    const v = typeof c === 'function' ? c(ix, iy) : c;
    if (!v) return;
    target[iy * W + ix] = v;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  };
  const layer = (fn, thick = 2) => {
    target = tmp; x0 = y0 = W; x1 = y1 = 0;
    fn();
    target = buf;
    if (x1 < x0) return;
    const r2 = thick * thick + 0.35;
    const n = Math.ceil(thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (!tmp[i]) continue;
        if (thick > 0 && !(tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W])) {
          for (let dy = -n; dy <= n; dy++) {
            for (let dx = -n; dx <= n; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx, ny = y + dy;
              if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) {
                buf[ny * W + nx] = 1;
              }
            }
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  };
  const poly = (pts, c) => {
    let lo = W, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.13;
      const xs = [];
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
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.7) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.5));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.15) px(cx + dx, cy + dy, c);
        }
      }
    }
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    layer(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 2); px(cx, cy + i, 2); }
      const k = Math.max(1, Math.floor(r * 0.28));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, 2);
        }
      }
    }, 1.4);
  };
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  // Bake static background straw & mint leaves silhouette logic per-frame for sway
  const drawStraw = () => {
    layer(() => {
      const pts = [[86, 52], [96, 54], [116, 17], [106, 14]];
      poly(pts, (x, y) => {
        const s = (x - 86) * 0.45 + (y - 14) * 1.0;
        const band = ((s % 14) + 14) % 14;
        if (band < 6.5) {
          const edge = (x - (86 + (52 - y) * 0.56)) / 10;
          if (edge > 0.72) return 1;
          return bayer(x, y) < 0.74 ? 1 : 2;
        }
        return bayer(x, y) < 0.08 ? 1 : 2;
      });
      // Top oval opening
      ell(111, 15.5, 5.2, 2.3, 2, 0.4);
      ell(111, 15.5, 3.0, 1.2, 1, 0.4);
    }, 2.3);
  };

  const drawMintLeaf = (cx, cy, len, wid, ang) => {
    layer(() => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const R = len + 4;
      for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
        for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
          const dx = x - cx, dy = y - cy;
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (u < -len * 0.55 || u > len * 0.55) continue;
          const t = (u + len * 0.55) / (len * 1.1);
          const ser = 1 + 0.08 * Math.sin(t * Math.PI * 10);
          const w = wid * Math.sin(Math.pow(t, 0.78) * Math.PI) * ser;
          if (Math.abs(v) <= w) {
            const vein = Math.abs(v) < 0.9 || Math.abs(((Math.abs(v) - u * 0.45) % 6 + 6) % 6) < 0.85 && Math.abs(v) > 2;
            const shade = clamp(0.45 + (v / (wid || 1)) * 0.25 + (1 - t) * 0.2 + (hash(x, y) - 0.5) * 0.08);
            const c = vein ? (v < 0 ? 2 : 1) : (bayer(x, y) < shade ? 1 : 2);
            px(x, y, c);
          }
        }
      }
      // Subtle center white highlight vein
      line(cx - ca * len * 0.42, cy - sa * len * 0.42, cx + ca * len * 0.34, cy + sa * len * 0.34, 2, 0.5);
    }, 2.2);
  };

  const drawStrawberry = (cx, cy, ang) => {
    layer(() => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let y = Math.floor(cy - 18); y <= Math.ceil(cy + 20); y++) {
        for (let x = Math.floor(cx - 16); x <= Math.ceil(cx + 16); x++) {
          const dx = x - cx, dy = y - cy;
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          const t = (v + 13) / 28;
          if (t < 0 || t > 1) continue;
          const hw = 12.5 * Math.sin(Math.pow(t, 0.58) * Math.PI) * (1 - 0.14 * t);
          if (Math.abs(u) <= hw) {
            const shade = clamp(0.42 + (u / 13) * 0.36 + t * 0.28);
            let c = bayer(x, y) < shade ? 1 : 2;
            // Highlight patch top-left
            if (u < -2 && u > -7.5 && v > -8 && v < 1) c = 2;
            px(x, y, c);
          }
        }
      }
      // Seeds
      const seeds = [[-5, -4], [0, -6], [5, -3], [-6, 3], [-1, 0], [4, 3], [-3, 8], [2, 8]];
      for (const [sx, sy] of seeds) {
        const px0 = cx + sx * ca - sy * sa, py0 = cy + sx * sa + sy * ca;
        px(px0, py0, 2); px(px0, py0 + 1, 1); px(px0 + 1, py0 + 1, 1);
      }
      // Green calyx cap
      for (let k = -2; k <= 2; k++) {
        const lx = cx + (k * 4.5) * ca - (-13) * sa;
        const ly = cy + (k * 4.5) * sa + (-13) * ca;
        ell(lx, ly, 3.6, 2.2, 1, ang + k * 0.45);
        px(lx - 1, ly - 1, 2);
      }
    }, 2.1);
  };

  // Pre-compute glass interior shape
  const glassTop = 44, glassBot = 138;
  const gHalfW = y => {
    const t = clamp((y - glassTop) / (glassBot - glassTop));
    return 37 - 12.5 * Math.pow(t, 0.92);
  };

  const drawGlassStatic = (phase) => {
    const cx = 78;
    // Glass outer shell and liquid layers
    layer(() => {
      // Base glass body silhouette
      for (let y = glassTop; y <= glassBot; y++) {
        const hw = gHalfW(y);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Glass thick bottom slab (y >= 122)
          if (y >= 122) {
            const bt = (y - 122) / 16;
            if (y < 126) {
              // Inner bottom reflection band
              const rim = Math.abs(u) > 0.72 || bt < 0.25;
              px(x, y, rim ? 1 : 2);
            } else {
              const d = clamp(0.28 + bt * 0.35 + Math.abs(u) * 0.32);
              let c = bayer(x, y) < d ? 1 : 2;
              if (u > -0.65 && u < -0.35 && bt < 0.72) c = 2;
              if (u > 0.42 && u < 0.62 && bt < 0.55) c = 2;
              px(x, y, c);
            }
            continue;
          }

          // Top cream dome & rim ellipse
          const liqY = 52;
          if (y < liqY) {
            px(x, y, bayer(x, y) < (0.06 + Math.max(0, u) * 0.14) ? 1 : 2);
            continue;
          }

          // Undulating strawberry/yogurt layer boundary
          const t = (y - liqY) / (122 - liqY);
          const wave1 = Math.sin(u * 3.1 + phase) * 5.2 + Math.cos(u * 5.7 - phase * 2) * 2.2;
          const wave2 = Math.sin(u * 2.2 - phase * 2) * 3.8;
          const boundY = 82 + wave1;
          const boundDeep = 98 + wave2;

          let c = 2;
          if (y < boundY) {
            // Creamy white yogurt top layer with soft shadow curve
            const edgeShade = Math.max(0, Math.abs(u) - 0.58) * 0.85;
            const sideR = u > 0.2 ? (u - 0.2) * 0.32 : 0;
            const streak = Math.sin(y * 0.18 + u * 2.8 + phase) > 0.86 && Math.abs(u) < 0.65;
            c = bayer(x, y) < clamp(0.03 + edgeShade + sideR + (streak ? 0.26 : 0)) ? 1 : 2;
            // Subtle swirl ribbons drifting near interface
            if (boundY - y < 8 && (y + x) % 5 === 0 && bayer(x, y) < 0.45) c = 1;
          } else if (y < boundDeep) {
            // Marbled berry swirl mid-layer (hatched + halftone)
            const mt = (y - boundY) / Math.max(1, boundDeep - boundY);
            const hatchLine = ((x + y) % 5 === 0) && u > -0.3;
            const d = clamp(0.32 + mt * 0.28 + Math.max(0, u) * 0.24 - (hatchLine ? 0.1 : 0));
            c = bayer(x, y) < d ? 1 : 2;
            // White strawberry seed specks & marble veins
            if (Math.sin(u * 4.5 + mt * 3.4 - phase) > 0.84) c = 2;
          } else {
            // Rich dark strawberry sauce bottom layer (deep halftone + crisp rim reflections)
            const bt = (y - boundDeep) / (122 - boundDeep);
            const d = clamp(0.64 + bt * 0.22 + Math.max(0, u) * 0.16);
            c = bayer(x, y) < d ? 1 : 2;
            // Crisp berry seeds / highlight flecks inside deep sauce
            if (hash(x >> 1, y >> 1) > 0.94 && (x & 1) === 0 && (y & 1) === 0) c = 2;
            // Deep diagonal cross-hatch accent on right side
            if (u > 0.4 && ((x - y) % 4 === 0)) c = 1;
          }

          // Glass side wall thick edge refraction
          if (u > -0.96 && u < -0.82) c = bayer(x, y) < 0.12 ? 1 : 2;
          if (u < -0.68 && u > -0.78 && y > 56 && y < 116) c = 2;
          if (u > 0.78 && u < 0.92 && ((y % 8) < 5)) c = 2;
          if (u > 0.90) c = 1;
          // Crisp vertical specular glass reflection on left side
          if (u > -0.62 && u < -0.47 && y > 55 && y < 118) {
            if ((y > 60 && y < 86) || (y > 92 && y < 112)) c = 2;
          }

          px(x, y, c);
        }
      }

      // Frothy top rim ellipse inside glass
      ell(cx, 44, 37, 8.5, (x, y) => {
        const dx = (x - cx) / 37, dy = (y - 44) / 8.5;
        const r = Math.hypot(dx, dy);
        if (r > 0.87) return 2;
        const foam = Math.sin(dx * 7 + phase) * 0.12;
        return bayer(x, y) < clamp(0.06 + (dy > 0 ? dy * 0.25 : 0.14) + foam) ? 1 : 2;
      });
      // Creamy top mound peek
      ell(cx - 2, 43, 27, 5.8, (x, y) => {
        const dy = (y - 43) / 5.8;
        return bayer(x, y) < (dy > 0.35 ? 0.16 : 0.0) ? 1 : 2;
      });
      // Inner rim crisp dark line
      for (let a = 0; a <= 60; a++) {
        const th = a / 60 * Math.PI * 2;
        const rx = cx + Math.cos(th) * 35.5;
        const ry = 44 + Math.sin(th) * 7.5;
        if (Math.sin(th) < -0.15) px(rx, ry, 1);
      }
      // Curved rim outline front arc
      for (let a = 0; a <= 60; a++) {
        const th = a / 60 * Math.PI;
        px(cx + Math.cos(th) * 36.8, 44 + Math.sin(th) * 8.4, 1);
        px(cx + Math.cos(th) * 36.5, 45 + Math.sin(th) * 8.4, 1);
      }
      // Solid thin horizontal glass base separator
      const bw = gHalfW(122);
      for (let x = Math.round(cx - bw + 3); x <= Math.round(cx + bw - 3); x++) {
        px(x, 122, 1); px(x, 123, 2);
      }
      // Tiny strawberry sauce rim dots along swirl
      for (let k = 0; k < 5; k++) {
        const bx = cx - 20 + k * 10 + Math.sin(phase + k * 1.4) * 2;
        const by = 64 + (k % 3) * 14 + Math.cos(phase + k * 1.7) * 1.5;
        ell(bx, by, 2.2, 2.2, 1);
        px(bx - 1, by - 1, 2);
      }
    }, 2.7);
  };

  // Condensation droplets on exterior glass
  const drops = [
    [54, 66, 2.6, 0], [103, 74, 3.0, 12], [60, 97, 2.8, 22],
    [98, 108, 2.4, 34], [49, 86, 2.0, 8], [107, 58, 2.2, 28]
  ];
  const drawDrop = (x, y, r) => {
    ell(x, y + 1, r, r * 1.25, 1);
    ell(x, y, r * 0.88, r * 1.05, 2);
    px(x - 0.5, y - 0.6, 2);
    px(x + 0.8, y + 1.0, 1);
  };

  const twinkles = [
    [43, 60, 4, 7], [112, 88, 18, 6], [62, 128, 28, 6], [94, 48, 38, 5]
  ];

  const drawFrame = (t) => {
    buf.fill(0);
    const phase = (t / F) * Math.PI * 2;
    const sway = Math.sin(phase) * 0.06;

    // Straw behind top rim
    drawStraw();
    // Main glass body & swirling berry/yogurt layers
    drawGlassStatic(phase);

    // Mint leaves perched on top-left rim
    drawMintLeaf(48, 36 + Math.sin(phase) * 1.2, 26, 10, -2.35 + sway);
    drawMintLeaf(64, 31 - Math.cos(phase) * 1.1, 24, 9.5, -1.05 - sway * 0.8);
    drawMintLeaf(57, 41, 18, 7.5, -0.25 + sway * 0.5);

    // Whole strawberry perched on right rim
    drawStrawberry(104, 42 + Math.sin(phase * 1.0 + 0.8) * 0.8, 0.36);

    // Condensation droplets with gentle shimmer/slide
    for (const [dx, dy, r, off] of drops) {
      const slide = ((t + off) % F) / F;
      const sy = dy + (slide < 0.35 ? slide * 9 : 0);
      drawDrop(dx, sy, r);
    }

    // Crisp rim sparkles
    for (const [sx, sy, off, maxR] of twinkles) {
      const p = pulse((t - off + F) % F, 0, 3, 6, 11);
      if (p > 0.25) sparkle(sx, sy, Math.round(maxR * p));
    }

    // Subtle grounded rim base shadow directly beneath glass contour
    for (let x = 52; x <= 104; x++) {
      const d = Math.abs(x - 78) / 26;
      if (d < 1) buf[140 * W + x] = 1;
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
return drink_berry_lassi_mono;
},
function(){
const drink_spinach_smoothie_mono = (() => {
  // ほうれん草スムージー 12fps・48コマ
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
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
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
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (!tmp[i] || thick <= 0) continue;
        if (tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W]) continue;
        for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const nx = x + dx, ny = y + dy;
          if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) buf[ny * W + nx] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
    }
  };
  const poly = (pts, c) => {
    let lo = W, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.17, xs = [];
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
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.7) => {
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
      const k = Math.max(1, Math.floor(r * 0.28));
      for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, 2);
      }
    }, 1.4);
  };
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  const drawStraw = () => {
    layer(() => {
      poly([[88, 56], [98, 58], [116, 17], [106, 14]], (x, y) => {
        const s = (x - 88) * 0.4 + (y - 14) * 0.95;
        const b = ((s % 13) + 13) % 13;
        if (b < 6.8) {
          const edge = (x - (88 + (56 - y) * 0.43)) / 10;
          return edge > 0.7 ? 1 : (bayer(x, y) < 0.78 ? 1 : 2);
        }
        return bayer(x, y) < 0.08 ? 1 : 2;
      });
      ell(111, 15.5, 5.2, 2.3, 2, 0.35);
      ell(111, 15.5, 2.8, 1.1, 1, 0.35);
    }, 2.3);
  };

  // Standalone layered ice cube (NEVER called inside another layer!)
  const drawIceCube = (cx, cy, s, rot) => {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const pts = [[-s, -s * 0.85], [s, -s * 0.85], [s * 0.92, s * 0.9], [-s * 0.92, s * 0.9]]
      .map(([a, b]) => [cx + a * ca - b * sa, cy + a * sa + b * ca]);
    layer(() => {
      poly(pts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / s, v = (-dx * sa + dy * ca) / s;
        if (u + v < -0.5) return 2;
        if (u > 0.50 || v > 0.54) return bayer(x, y) < 0.38 ? 1 : 2;
        return bayer(x, y) < 0.12 ? 1 : 2;
      });
      line(cx - s * 0.5 * ca + s * 0.45 * sa, cy - s * 0.5 * sa - s * 0.45 * ca,
           cx + s * 0.45 * ca + s * 0.45 * sa, cy + s * 0.45 * sa - s * 0.45 * ca, 2, 0.9);
      line(cx - s * 0.48 * ca - s * 0.5 * sa, cy - s * 0.48 * sa + s * 0.5 * ca,
           cx + s * 0.35 * ca + s * 0.18 * sa, cy + s * 0.35 * sa - s * 0.18 * ca, 1, 0.55);
    }, 1.9);
  };

  const drawKiwi = (cx, cy, r, sway) => {
    layer(() => {
      for (let y = Math.floor(cy - r - 2); y <= Math.ceil(cy + r + 2); y++) {
        for (let x = Math.floor(cx - r - 2); x <= Math.ceil(cx + r + 2); x++) {
          const dx = x - cx, dy = y - cy;
          const dist = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx) + sway;
          const fuzz = hash(x, y) > 0.65 ? 1.0 : 0;
          if (dist > r + fuzz) continue;
          if (dist > r - 3.2) {
            px(x, y, bayer(x, y) < (0.76 + (dy > 0 ? 0.14 : -0.06)) ? 1 : 2);
          } else if (dist > r * 0.34) {
            // Crisp radiating translucent kiwi flesh starburst
            const ray = Math.abs(Math.sin(ang * 13));
            const shade = clamp(0.24 + (dist / r) * 0.24 - (ray > 0.7 ? 0.18 : 0));
            px(x, y, bayer(x, y) < shade ? 1 : 2);
          } else {
            px(x, y, bayer(x, y) < (dist / (r * 0.34) > 0.8 ? 0.14 : 0.0) ? 1 : 2);
          }
        }
      }
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + sway;
        const sr = r * 0.45 + (i % 2) * 1.4;
        ell(cx + Math.cos(a) * sr, cy + Math.sin(a) * sr, 1.5, 0.9, 1, a);
      }
    }, 2.4);
  };

  const gTop = 44, gBot = 138;
  const gHalfW = y => 36 - 5.0 * clamp((y - gTop) / (gBot - gTop));

  const drawGlassBody = (phase) => {
    const cx = 80;
    layer(() => {
      for (let y = gTop; y <= gBot; y++) {
        const hw = gHalfW(y);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Rounded heavy glass bottom corners
          if (y > 132 && Math.abs(u) > 0.72 + (138 - y) * 0.045) continue;
          if (y >= 123) {
            const bt = (y - 123) / 15;
            if (y < 126) {
              px(x, y, Math.abs(u) > 0.76 ? 1 : 2);
            } else {
              let c = bayer(x, y) < clamp(0.28 + bt * 0.32 + Math.abs(u) * 0.28) ? 1 : 2;
              if (u > -0.68 && u < -0.35 && bt < 0.72) c = 2;
              if (u > 0.45 && u < 0.65 && bt < 0.52) c = 2;
              px(x, y, c);
            }
            continue;
          }
          const wave = Math.sin(u * 4.2 + phase) * 2.0;
          const liqTop = 53 + wave;
          if (y < liqTop) {
            px(x, y, bayer(x, y) < 0.08 ? 1 : 2);
            continue;
          }
          const t = (y - liqTop) / (123 - liqTop);
          // Rich leafy green smoothie halftone + crisp pulp highlights
          let d = clamp(0.46 + t * 0.24 + Math.max(0, u) * 0.20 - Math.max(0, -u - 0.15) * 0.18);
          if (((x + y) % 6 === 0) && u > 0.15) d += 0.10;
          let c = bayer(x, y) < d ? 1 : 2;
          const h = hash(Math.floor(x / 2), Math.floor(y / 2));
          if (h > 0.89 && (x & 1) === 0 && (y & 1) === 0) c = 2;
          if (h < 0.06 && t > 0.25) c = 1;
          if (y - liqTop < 3.6) c = bayer(x, y) < 0.14 ? 1 : 2;
          if (u > -0.94 && u < -0.80) c = bayer(x, y) < 0.10 ? 1 : 2;
          if (u > -0.60 && u < -0.45 && y > 58 && y < 118 && ((y < 86) || (y > 93 && y < 112))) c = 2;
          if (u > 0.80 && u < 0.91 && (y % 9) < 5) c = 2;
          if (u > 0.91) c = 1;
          px(x, y, c);
        }
      }
      // Top rim ellipse
      ell(cx, 44, 36, 7.2, (x, y) => {
        const dx = (x - cx) / 36, dy = (y - 44) / 7.2;
        if (Math.hypot(dx, dy) > 0.88) return 2;
        return bayer(x, y) < clamp(0.14 + (dy > 0 ? dy * 0.28 : 0.18)) ? 1 : 2;
      });
      for (let a = 0; a <= 64; a++) {
        const th = a / 64 * Math.PI * 2;
        px(cx + Math.cos(th) * 35.4, 44 + Math.sin(th) * 6.8, 1);
      }
      // Crisp horizontal glass base divider line
      for (let x = Math.round(cx - gHalfW(123) + 2); x <= Math.round(cx + gHalfW(123) - 2); x++) {
        px(x, 123, 1); px(x, 124, 2);
      }
    }, 2.7);
  };

  const drops = [[52, 82, 2.5, 0], [107, 74, 2.5, 16], [58, 108, 2.7, 30], [101, 104, 2.3, 6]];
  const drawDrop = (x, y, r) => {
    ell(x, y + 1, r, r * 1.2, 1);
    ell(x, y, r * 0.86, r * 1.0, 2);
    px(x + 0.7, y + 0.9, 1);
  };
  const twinkles = [[115, 76, 6, 6], [46, 94, 20, 6], [64, 130, 34, 6], [96, 42, 42, 5]];

  const drawFrame = (t) => {
    buf.fill(0);
    const phase = (t / F) * Math.PI * 2;
    const ice1 = 68 + Math.sin(phase) * 2.4;
    const ice2 = 71 - Math.sin(phase + 0.9) * 2.4;

    drawStraw();
    drawGlassBody(phase);
    // Draw floating ice cubes in their OWN layers so glass outline stays 100% intact!
    drawIceCube(68, ice1, 10.2, -0.24 + Math.sin(phase) * 0.05);
    drawIceCube(92, ice2, 9.6, 0.28 - Math.cos(phase) * 0.05);
    drawKiwi(46, 39 + Math.sin(phase + 0.5) * 0.7, 20, Math.sin(phase) * 0.04);

    for (const [dx, dy, r, off] of drops) {
      const s = ((t + off) % F) / F;
      drawDrop(dx, dy + (s < 0.35 ? s * 8 : 0), r);
    }
    for (const [sx, sy, off, mr] of twinkles) {
      const p = pulse((t - off + F) % F, 0, 3, 6, 11);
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
return drink_spinach_smoothie_mono;
},
function(){
const drink_veggie_juice_mono = (() => {
  // 野菜ミックスジュース 12fps・48コマ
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
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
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
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (!tmp[i] || thick <= 0) continue;
        if (tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W]) continue;
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) buf[ny * W + nx] = 1;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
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
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.7) => {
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
      const k = Math.max(1, Math.floor(r * 0.28));
      for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, 2);
      }
    }, 1.4);
  };
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  const drawBentStraw = () => {
    layer(() => {
      // Lower vertical-tilted stem entering glass
      poly([[84, 52], [93, 54], [103, 27], [94, 24]], (x, y) => {
        const b = (((x + y * 0.9) % 12) + 12) % 12;
        return b < 6 ? (bayer(x, y) < 0.72 ? 1 : 2) : 2;
      });
      // Ribbed bend joint
      ell(100, 26, 6.2, 5.2, (x, y) => (Math.round(x + y) % 3 === 0 ? 1 : 2));
      // Angled top arm reaching right
      poly([[99, 21], [126, 30], [123, 39], [96, 30]], (x, y) => {
        const b = (((x * 1.0 - y * 0.6) % 12) + 12) % 12;
        return b < 6 ? (bayer(x, y) < 0.72 ? 1 : 2) : 2;
      });
      ell(124.5, 34.5, 2.3, 4.8, 2, 0.35);
      ell(124.5, 34.5, 1.1, 2.6, 1, 0.35);
    }, 2.2);
  };

  const drawCarrot = (sway) => {
    // Feathery green carrot tops first
    layer(() => {
      const tufts = [[-22, -16, -2.5], [-16, -22, -1.9], [-9, -17, -1.3]];
      for (const [dx, dy, ang] of tufts) {
        const a = ang + sway;
        for (let i = 0; i < 4; i++) {
          const sx = 46 + Math.cos(a) * (4 + i * 4.5);
          const sy = 36 + Math.sin(a) * (4 + i * 4.5);
          ell(sx, sy, 6.5 - i * 0.6, 3.2, (x, y) => {
            return bayer(x, y) < (0.62 + (i % 2) * 0.14) ? 1 : 2;
          }, a + (i % 2 ? 0.25 : -0.25));
        }
        line(46, 36, 46 + dx, 36 + dy, 2, 0.6);
      }
    }, 2.0);
    // Tapered bright carrot root resting against left glass rim
    layer(() => {
      const ax = 48, ay = 39, bx = 35, by = 78;
      const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
      const nx = -dy / len, ny = dx / len;
      for (let y = 32; y <= 82; y++) {
        for (let x = 26; x <= 62; x++) {
          const t = ((x - ax) * dx + (y - ay) * dy) / (len * len);
          if (t < 0 || t > 1) continue;
          const d = (x - ax) * nx + (y - ay) * ny;
          const hw = 10.5 * Math.pow(1 - t, 0.68) * (t < 0.08 ? 0.8 + t * 2.5 : 1);
          if (Math.abs(d) <= hw) {
            const shade = clamp(0.42 + (d / (hw || 1) + 1) * 0.26 + t * 0.10);
            let c = bayer(x, y) < shade ? 1 : 2;
            // Bright ridge highlight on sun-facing left side
            if (d < -hw * 0.35 && d > -hw * 0.72) c = 2;
            // Characteristic carrot ring creases
            if ((Math.round(t * 14) % 2 === 0) && Math.abs((t * 14) % 1 - 0.5) < 0.12 && d > -hw * 0.25) c = 1;
            px(x, y, c);
          }
        }
      }
    }, 2.3);
  };

  const gTop = 44, gBot = 138;
  const gHalfW = y => 35 - 7.5 * clamp((y - gTop) / (gBot - gTop));

  const drawGlass = (phase) => {
    const cx = 81;
    layer(() => {
      for (let y = gTop; y <= gBot; y++) {
        const hw = gHalfW(y);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Rounded heavy glass bottom corners
          if (y > 132 && Math.abs(u) > 0.72 + (138 - y) * 0.045) continue;
          if (y >= 122) {
            const bt = (y - 122) / 16;
            if (y < 126) {
              px(x, y, Math.abs(u) > 0.75 ? 1 : 2);
            } else {
              let c = bayer(x, y) < clamp(0.28 + bt * 0.32 + Math.abs(u) * 0.3) ? 1 : 2;
              if (u > -0.66 && u < -0.34 && bt < 0.72) c = 2;
              if (u > 0.44 && u < 0.62 && bt < 0.5) c = 2;
              px(x, y, c);
            }
            continue;
          }
          const wave = Math.sin(u * 3.8 + phase) * 2.5 + Math.cos(u * 6.0 - phase) * 1.1;
          const liqTop = 53 + wave;
          if (y < liqTop) {
            px(x, y, bayer(x, y) < 0.08 ? 1 : 2);
            continue;
          }
          const t = (y - liqTop) / (122 - liqTop);
          // Bright airy orange veggie juice halftone
          let d = clamp(0.18 + t * 0.18 + Math.max(0, u) * 0.22 - Math.max(0, -u - 0.1) * 0.12);
          // Subtle horizontal shimmer waves drifting softly
          const ripple = Math.sin(y * 0.24 - phase + u * 2.0);
          if (ripple > 0.78 && Math.abs(u) < 0.68) d -= 0.18;
          if (ripple < -0.82 && u > 0.1) d += 0.12;
          let c = bayer(x, y) < d ? 1 : 2;
          // Fine suspended pulp specks
          const h = hash(Math.floor(x / 2), Math.floor(y / 2));
          if (h > 0.91 && (x & 1) === 0 && (y & 1) === 0) c = 1;
          if (h < 0.07 && t > 0.2 && t < 0.9) c = 2;
          // White frothy top edge band
          if (y - liqTop < 3.6) c = bayer(x, y) < 0.10 ? 1 : 2;
          // Clean glass walls & vertical specular highlights
          if (u > -0.95 && u < -0.80) c = bayer(x, y) < 0.12 ? 1 : 2;
          if (u > -0.60 && u < -0.44 && y > 58 && y < 116 && ((y < 85) || (y > 92 && y < 112))) c = 2;
          if (u > 0.79 && u < 0.91 && (y % 8) < 5) c = 2;
          if (u > 0.91) c = 1;
          px(x, y, c);
        }
      }
      // Top glass rim
      ell(cx, 44, 35, 7.0, (x, y) => {
        const dx = (x - cx) / 35, dy = (y - 44) / 7.0;
        if (Math.hypot(dx, dy) > 0.88) return 2;
        return bayer(x, y) < clamp(0.10 + (dy > 0 ? dy * 0.25 : 0.18)) ? 1 : 2;
      });
      for (let a = 0; a <= 64; a++) {
        const th = a / 64 * Math.PI * 2;
        px(cx + Math.cos(th) * 34.4, 44 + Math.sin(th) * 6.6, 1);
      }
      for (let x = Math.round(cx - gHalfW(122) + 2); x <= Math.round(cx + gHalfW(122) - 2); x++) {
        px(x, 122, 1); px(x, 123, 2);
      }
      // Rising tiny foam bubbles
      for (let k = 0; k < 4; k++) {
        const bx = cx - 18 + k * 12;
        const by = 114 - ((tGlobal + k * 12) % F) / F * 56;
        ell(bx, by, 2.0, 2.0, 1);
        px(bx - 0.5, by - 0.5, 2);
      }
    }, 2.7);
  };

  let tGlobal = 0;
  const drops = [[55, 70, 2.6, 0], [107, 82, 2.8, 14], [61, 102, 2.5, 28], [101, 110, 2.2, 38]];
  const drawDrop = (x, y, r) => {
    ell(x, y + 1, r, r * 1.25, 1);
    ell(x, y, r * 0.86, r * 1.0, 2);
    px(x + 0.7, y + 0.8, 1);
  };
  const twinkles = [[113, 66, 4, 6], [49, 98, 18, 6], [66, 130, 32, 6], [96, 42, 42, 5]];

  const drawFrame = (t) => {
    buf.fill(0);
    tGlobal = t;
    const phase = (t / F) * Math.PI * 2;
    drawBentStraw();
    drawGlass(phase);
    drawCarrot(Math.sin(phase) * 0.08);
    for (const [dx, dy, r, off] of drops) {
      const s = ((t + off) % F) / F;
      drawDrop(dx, dy + (s < 0.35 ? s * 9 : 0), r);
    }
    for (const [sx, sy, off, mr] of twinkles) {
      const p = pulse((t - off + F) % F, 0, 3, 6, 11);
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
return drink_veggie_juice_mono;
},
function(){
const drink_sparkling_water_mono = (() => {
  // 強炭酸水ボトル 12fps・48コマ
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
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (!tmp[i] || thick <= 0) continue;
        if (tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W]) continue;
        for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const nx = x + dx, ny = y + dy;
          if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) buf[ny * W + nx] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
    }
  };
  const ell = (cx, cy, rx, ry, c) => {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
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

  // Slim sparkling water bottle profile (half-width at y in 16..140)
  const bottleHalfW = y => {
    if (y < 29) return 11.5; // cap
    if (y < 34) return 12.2; // neck ring
    if (y < 52) {
      const t = (y - 34) / 18;
      return 11.5 + 17.5 * Math.pow(Math.sin(t * Math.PI * 0.5), 1.3); // sleek curved shoulder
    }
    if (y < 126) {
      const t = (y - 52) / 74;
      const waist = Math.sin(t * Math.PI) * -2.2; // slim molded grip waist
      const rib = (y > 68 && y < 118) ? Math.sin((y - 68) * 0.55) * 0.9 : 0;
      return 29.0 + waist + rib;
    }
    const bt = (y - 126) / 14;
    return 29.0 * Math.sqrt(Math.max(0.18, 1 - bt * bt * 0.72));
  };

  // Pre-seed continuous fizzy bubble streams
  const bubbles = [];
  for (let i = 0; i < 24; i++) {
    const lane = ((i * 37) % 100) / 100 * 1.56 - 0.78;
    const speed = 1 + (i % 3); // 1, 2, or 3 cycles per loop for perfect loop!
    const off = (i * 19) % F;
    const r = (i % 5 === 0) ? 3.2 : (i % 3 === 0) ? 2.3 : 1.5;
    bubbles.push({ lane, speed, off, r, amp: 1.5 + (i % 4) * 0.6 });
  }

  const drawBottle = (t) => {
    const cx = 78;
    const phase = (t / F) * Math.PI * 2;

    layer(() => {
      for (let y = 16; y <= 140; y++) {
        const hw = bottleHalfW(y);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Bottle cap (ribbed dark top)
          if (y < 29) {
            const ridge = Math.abs(Math.sin(u * 14));
            const capTop = y < 20;
            let c = bayer(x, y) < clamp((capTop ? 0.58 : 0.44) + Math.max(0, u) * 0.36 - (ridge < 0.25 ? 0.2 : 0)) ? 1 : 2;
            if (u > -0.68 && u < -0.35 && !capTop) c = 2;
            if (y === 28) c = 1;
            px(x, y, c);
            continue;
          }
          // Neck collar ring
          if (y < 34) {
            px(x, y, (y === 31 || y === 33) ? 1 : (u > 0.35 ? 1 : 2));
            continue;
          }
          // Clear airy sparkling water interior
          let d = 0.04;
          if (y < 43) {
            // Empty air neck reflection
            d = Math.abs(u) > 0.65 ? 0.35 : 0.05;
          } else {
            const wt = (y - 43) / 97;
            // Cool pale blue representation in 1-bit: light edges, crisp white core, molded wave ribs
            const edgeShade = Math.pow(Math.abs(u), 2.1) * 0.42 + (u > 0 ? u * 0.16 : 0);
            const ribLine = (y > 68 && y < 118) ? Math.sin((y - 68) * 0.55) : 0;
            d = clamp(0.05 + edgeShade + wt * 0.14 + (ribLine > 0.8 ? 0.22 : ribLine < -0.82 ? -0.05 : 0));
          }
          // Darker water meniscus ring right around y = 44
          if (y >= 43 && y <= 46) {
            const m = Math.sin(u * 3.1 + phase) * 0.8;
            if (Math.abs(y - 44.5 - m) < 1.1) d = 0.68;
          }
          // Petal-shaped thick base reflections near y >= 127
          if (y >= 127) {
            const bt = (y - 127) / 13;
            const lobe = Math.abs(Math.sin(u * Math.PI * 1.5));
            d = clamp(0.28 + bt * 0.36 + (lobe < 0.22 ? 0.32 : -0.1));
          }
          let c = bayer(x, y) < d ? 1 : 2;
          // Crisp vertical plastic specular strips
          if (u > -0.76 && u < -0.58 && y > 40 && y < 131) c = 2;
          if (u > -0.45 && u < -0.37 && y > 48 && y < 118 && (y % 11) < 8) c = 2;
          if (u > 0.68 && u < 0.80 && y > 54 && y < 120 && (y % 12) < 6) c = 2;
          // Subtle inner wall dark shadow contour line
          if (u > 0.86 || (u < -0.88 && y > 50)) c = 1;
          px(x, y, c);
        }
      }
      // Subtle molded clear band wave arcs (no text!)
      for (const ry of [76, 90, 104]) {
        const hw = bottleHalfW(ry) - 4;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          const wy = ry + Math.sin(u * Math.PI) * 3.5;
          if (Math.abs(u) < 0.88 && bayer(x, wy) < 0.55) px(x, wy, 1);
          if (Math.abs(u) < 0.72) px(x, wy + 1.5, 2);
        }
      }
      // Rising fizzy carbonation bubbles
      for (const b of bubbles) {
        const p = ((t * b.speed + b.off) % F) / F;
        const by = 128 - p * 83;
        if (by < 45 || by > 128) continue;
        const hw = bottleHalfW(by) - 4.5;
        const bx = cx + b.lane * hw + Math.sin(p * Math.PI * 4 + b.off) * b.amp;
        ell(bx, by, b.r, b.r, 1);
        if (b.r >= 2.0) {
          ell(bx, by, b.r - 1.0, b.r - 1.0, 2);
        } else {
          px(bx, by, 2);
        }
      }
      // Subtle cap top bevel rim
      for (let x = cx - 9; x <= cx + 9; x++) px(x, 18, 2);
    }, 2.6);

    // Floating crisp exterior fizz sparkles around shoulder
    const fx = [[44, 52, 0, 6], [114, 62, 16, 6], [42, 98, 28, 5], [112, 108, 38, 6], [98, 34, 10, 5]];
    for (const [sx, sy, off, mr] of fx) {
      const p = pulse((t - off + F) % F, 0, 3, 5, 10);
      if (p > 0.25) sparkle(sx, sy, Math.round(mr * p));
    }
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    buf.fill(0);
    drawBottle(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_sparkling_water_mono;
},
function(){
const drink_apple_cider_mono = (() => {
  // アップルサイダー 12fps・48コマ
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
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.7) => {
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

  // Thin crisp apple wedge garnish with dark red peel, pale crisp flesh, and core seed pips
  const drawAppleSlice = (cx, cy, r, ang) => {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    layer(() => {
      for (let y = Math.floor(cy - r - 2); y <= Math.ceil(cy + r + 2); y++) {
        for (let x = Math.floor(cx - r - 2); x <= Math.ceil(cx + r + 2); x++) {
          const dx = x - cx, dy = y - cy;
          const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
          if (v > 2) continue;
          const dist = Math.hypot(u, v);
          if (dist > r) continue;
          // Apple dimple notch at center top of slice!
          if (v < -r * 0.72 && Math.abs(u) < 4.5 && dist > r - 3.5) continue;
          if (dist > r - 4.0) {
            let c = bayer(x, y) < 0.88 ? 1 : 2;
            if (u < -4 && u > -11 && v < -12 && dist > r - 2.6) c = 2;
            px(x, y, c);
          } else {
            const shade = clamp(0.02 + Math.max(0, (dist - r * 0.56) / (r * 0.44)) * 0.14);
            px(x, y, bayer(x, y) < shade ? 1 : 2);
          }
        }
      }
      for (const sx of [-4, 4]) {
        const px0 = cx + sx * ca - (-6) * sa;
        const py0 = cy + sx * sa + (-6) * ca;
        ell(px0, py0, 2.0, 1.1, 1, ang + (sx < 0 ? 0.5 : -0.5));
      }
    }, 2.2);
  };

  // Standalone beveled floating ice cube (NEVER nested inside glass layer!)
  const drawIceCube = (cx, cy, s, rot) => {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const pts = [[-s, -s * 0.82], [s, -s * 0.82], [s * 0.9, s * 0.88], [-s * 0.9, s * 0.88]]
      .map(([a, b]) => [cx + a * ca - b * sa, cy + a * sa + b * ca]);
    layer(() => {
      poly(pts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / s, v = (-dx * sa + dy * ca) / s;
        if (u + v < -0.45) return 2;
        if (u > 0.48 || v > 0.52) return bayer(x, y) < 0.36 ? 1 : 2;
        return bayer(x, y) < 0.10 ? 1 : 2;
      });
      line(cx - s * 0.5 * ca + s * 0.42 * sa, cy - s * 0.5 * sa - s * 0.42 * ca,
           cx + s * 0.4 * ca + s * 0.42 * sa, cy + s * 0.4 * sa - s * 0.42 * ca, 2, 0.85);
      line(cx - s * 0.48 * ca - s * 0.45 * sa, cy - s * 0.48 * sa + s * 0.45 * ca,
           cx + s * 0.32 * ca + s * 0.16 * sa, cy + s * 0.32 * sa - s * 0.16 * ca, 1, 0.5);
    }, 1.9);
  };

  const bubbles = [];
  for (let i = 0; i < 24; i++) {
    bubbles.push({
      u: ((i * 29) % 100) / 100 * 1.66 - 0.83,
      speed: 1 + (i % 3),
      off: (i * 17) % F,
      r: (i % 4 === 0) ? 2.8 : (i % 2 === 0) ? 2.1 : 1.4
    });
  }

  const gTop = 50, gBot = 139;
  const gHalfW = y => 40 - 4.5 * clamp((y - gTop) / (gBot - gTop));

  const drawGlass = (t) => {
    const cx = 78;
    const phase = (t / F) * Math.PI * 2;
    layer(() => {
      for (let y = gTop; y <= gBot; y++) {
        const hw = gHalfW(y);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Rounded sturdy glass base corners
          if (y > 133 && Math.abs(u) > 0.72 + (139 - y) * 0.045) continue;
          if (y >= 122) {
            const bt = (y - 122) / 17;
            if (y < 126) {
              px(x, y, Math.abs(u) > 0.78 ? 1 : 2);
            } else {
              let c = bayer(x, y) < clamp(0.28 + bt * 0.34 + Math.abs(u) * 0.28) ? 1 : 2;
              if (u > -0.70 && u < -0.35 && bt < 0.72) c = 2;
              if (u > 0.44 && u < 0.64 && bt < 0.52) c = 2;
              px(x, y, c);
            }
            continue;
          }
          const liqTop = 60 + Math.sin(u * 4.5 + phase) * 1.8;
          if (y < liqTop) {
            px(x, y, bayer(x, y) < 0.06 ? 1 : 2);
            continue;
          }
          const vt = (y - liqTop) / (122 - liqTop);
          // Sparkling golden-amber cider: airy bright mid-tone so fizz bubbles shine!
          let d = clamp(0.22 + vt * 0.22 + Math.max(0, u) * 0.22 - Math.max(0, -u - 0.15) * 0.12);
          if (u > 0.38 && ((x - y) % 6 === 0)) d += 0.08;
          let c = bayer(x, y) < d ? 1 : 2;
          // White foamy carbonated head band
          if (y - liqTop < 5.5) {
            const fNoise = Math.sin(x * 0.9 + phase * 2) * 0.5;
            c = bayer(x, y) < clamp(0.06 + ((y - liqTop) / 5.5) * 0.18 + fNoise * 0.08) ? 1 : 2;
          }
          // Vertical specular glass highlights
          if (u > -0.95 && u < -0.82) c = bayer(x, y) < 0.10 ? 1 : 2;
          if (u > -0.64 && u < -0.49 && y > 66 && y < 116 && ((y < 88) || (y > 95 && y < 112))) c = 2;
          if (u > 0.80 && u < 0.92 && (y % 8) < 5) c = 2;
          if (u > 0.92) c = 1;
          px(x, y, c);
        }
      }
      // Crisp wide glass rim ellipse
      ell(cx, 50, 40, 7.6, (x, y) => {
        const dx = (x - cx) / 40, dy = (y - 50) / 7.6;
        if (Math.hypot(dx, dy) > 0.89) return 2;
        return bayer(x, y) < clamp(0.08 + (dy > 0 ? dy * 0.22 : 0.16)) ? 1 : 2;
      });
      for (let a = 0; a <= 68; a++) {
        const th = a / 68 * Math.PI * 2;
        px(cx + Math.cos(th) * 39.2, 50 + Math.sin(th) * 7.2, 1);
      }
      for (let x = Math.round(cx - gHalfW(122) + 2); x <= Math.round(cx + gHalfW(122) - 2); x++) {
        px(x, 122, 1); px(x, 123, 2);
      }
    }, 2.7);
  };

  const drawFrame = (t) => {
    buf.fill(0);
    const phase = (t / F) * Math.PI * 2;

    // Asymmetric stylish apple garnish behind rim: large right wedge + smaller tilted left wedge
    drawAppleSlice(104, 50 - Math.sin(phase + 0.7) * 0.8, 22, 0.78);
    drawAppleSlice(54, 49 + Math.sin(phase) * 0.7, 17, -0.58);

    // Rocks tumbler glass drawn cleanly
    drawGlass(t);

    // Floating beveled ice cubes drawn in their own layers (never clip outer rim!)
    drawIceCube(64, 79 + Math.sin(phase) * 2.3, 10.5, -0.45 + Math.sin(phase) * 0.05);
    drawIceCube(92, 74 - Math.sin(phase + 0.8) * 2.3, 9.6, 0.42 - Math.cos(phase) * 0.05);

    // Rising carbonation bubbles inside the glass (drawn over cider & beside ice)
    for (const b of bubbles) {
      const p = ((t * b.speed + b.off) % F) / F;
      const by = 119 - p * 57;
      if (by < 61 || by > 119) continue;
      const bx = 78 + b.u * (gHalfW(by) - 7) + Math.sin(p * Math.PI * 3 + b.off) * 1.4;
      ell(bx, by, b.r, b.r, 1);
      if (b.r >= 2.0) ell(bx, by, b.r - 1.0, b.r - 1.0, 2);
      else px(bx, by, 2);
    }

    // Popping fizz beads leaping cleanly above rim
    for (let k = 0; k < 5; k++) {
      const p = ((t + k * 9) % 24) / 24;
      const fx = 58 + k * 10 + Math.sin(k * 2.1) * 3;
      const fy = 46 - Math.sin(p * Math.PI) * (9 + (k % 2) * 5);
      if (p < 0.75) {
        ell(fx, fy, 1.8, 1.8, 1);
        px(fx, fy, 2);
      }
    }

    const twinkles = [[31, 76, 6, 6], [125, 68, 20, 6], [78, 28, 32, 5], [58, 130, 40, 6]];
    for (const [sx, sy, off, mr] of twinkles) {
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
return drink_apple_cider_mono;
},
function(){
const ani_beagle_dog_mono = (() => {
  // ビーグル犬 12fps・48コマ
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
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (!tmp[i] || thick <= 0) continue;
        if (tmp[i - 1] && tmp[i + 1] && tmp[i - W] && tmp[i + W]) continue;
        for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const nx = x + dx, ny = y + dy;
          if (nx >= 4 && ny >= 4 && nx <= W - 5 && ny <= W - 5 && !tmp[ny * W + nx]) buf[ny * W + nx] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
    }
  };
  const ell = (cx, cy, rx, ry, c, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  };
  const seg = (ax, ay, bx, by, r0, r1, c) => {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.floor(Math.min(ax, bx) - R), xb = Math.ceil(Math.max(ax, bx) + R);
    const ya = Math.floor(Math.min(ay, by) - R), yb = Math.ceil(Math.max(ay, by) + R);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2);
      const rr = r0 + (r1 - r0) * t;
      if ((x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= rr * rr) px(x, y, c);
    }
  };
  const line = (ax, ay, bx, by, c, r = 0.7) => seg(ax, ay, bx, by, r, r, c);

  // Coat shading helpers
  const tanCoat = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const d = clamp(0.32 + u * 0.18 + v * 0.22);
    const fur = ((Math.round(x * 0.7 + y * 0.9) % 6) === 0) ? 0.08 : 0;
    return bayer(x, y) < (d + fur) ? 1 : 2;
  };
  const blackSaddle = (x, y) => {
    // Rich dark saddle with fine diagonal sheen hatch so silhouette stays crisp
    const sheen = Math.hypot(x - 94, y - 82) < 11 && ((x + y) % 3 === 0);
    if (sheen) return 2;
    return bayer(x, y) < 0.88 ? 1 : 2;
  };
  const whiteCoat = (x, y) => {
    const edge = y > 116 || x > 82 ? 0.14 : 0.03;
    return bayer(x, y) < edge ? 1 : 2;
  };

  const drawFrame = (t) => {
    buf.fill(0);
    const ph = (t / F) * Math.PI * 2;
    // Energetic tail wag (3 cycles per 48f loop)
    const wag = Math.sin(ph * 3) * 10;
    // Sniffing nose bob (2 cycles per loop)
    const sniff = Math.sin(ph * 2) * 1.4;
    const breath = Math.sin(ph) * 0.8;
    const blink = (t >= 34 && t <= 36);

    // 1. Happy wagging beagle tail (tan base, iconic crisp white tip)
    layer(() => {
      const tipX = 123 + wag, tipY = 58 + Math.abs(wag) * 0.25;
      seg(108, 99, 118 + wag * 0.55, 79, 7.2, 5.8, (x, y) => bayer(x, y) < 0.45 ? 1 : 2);
      seg(118 + wag * 0.55, 79, tipX, tipY, 5.8, 4.2, (x, y) => bayer(x, y) < 0.08 ? 1 : 2);
      ell(tipX, tipY, 4.2, 4.2, 2);
    }, 2.4);

    // 2. Back far paw
    layer(() => {
      ell(94, 127, 11, 7, whiteCoat);
    }, 2.2);

    // 3. Seated torso with classic tricolor saddle
    layer(() => {
      // Main back & rump volume
      ell(86, 102 + breath * 0.5, 29, 26, (x, y) => {
        // Tricolor zones: white belly/front, tan flank/rump border, black saddle across upper back
        if (y < 97 && x > 68 && x < 112) return blackSaddle(x, y);
        if (x < 71 && y > 82) return whiteCoat(x, y);
        return tanCoat(86, 102, 29, 26)(x, y);
      }, -0.22);
      // Plump rounded haunch/thigh
      ell(98, 114, 19, 17, (x, y) => {
        if (y < 107 && x > 86) return blackSaddle(x, y);
        if (y > 120) return whiteCoat(x, y);
        return tanCoat(98, 114, 19, 17)(x, y);
      }, 0.2);
      // White fluffy chest front
      ell(64, 96 + breath * 0.6, 17, 21, (x, y) => {
        const d = (x - 62) / 18;
        return bayer(x, y) < clamp(0.02 + Math.max(0, d) * 0.24 + Math.max(0, y - 108) * 0.02) ? 1 : 2;
      }, 0.12);
      // Curved fur hatch lines on flank
      line(96, 105, 104, 110, 2, 0.5);
      line(90, 96, 98, 102, 2, 0.5);
      // Hind white paw planted solidly
      ell(105, 130, 11.5, 6.2, whiteCoat);
      line(100, 129, 100, 134, 1, 0.6);
      line(106, 130, 106, 134, 1, 0.6);
    }, 2.7);

    // 4. Front legs & paws
    layer(() => {
      // Far front leg
      seg(55, 103, 52, 128, 7.2, 6.2, whiteCoat);
      ell(49, 131, 9.2, 5.4, whiteCoat);
      line(45, 130, 45, 135, 1, 0.6);
      // Near front leg
      seg(67, 102 + breath * 0.4, 67, 129, 7.8, 6.8, (x, y) => y < 110 ? tanCoat(67, 105, 8, 8)(x, y) : whiteCoat(x, y));
      ell(63, 132, 10.2, 5.8, whiteCoat);
      line(58, 131, 58, 136, 1, 0.6);
      line(63, 132, 63, 136, 1, 0.6);
    }, 2.4);

    // 5. Collar band + small jingling round tag
    layer(() => {
      seg(50, 74 + breath * 0.5, 82, 71 + breath * 0.5, 4.4, 4.2, (x, y) => bayer(x, y) < 0.72 ? 1 : 2);
      ell(53, 82 + breath * 0.5, 4.6, 4.6, 2);
      px(52, 81 + breath * 0.5, 1);
    }, 1.9);

    // 6. Head & muzzle (with subtle sniffing bob)
    const hy = breath * 0.8 + sniff * 0.5;
    layer(() => {
      // Far ear peeking left-back
      ell(46, 52 + hy, 7, 15, (x, y) => bayer(x, y) < 0.55 ? 1 : 2, 0.35);
      // Round beagle skull (tan cap + white forehead blaze)
      ell(62, 52 + hy, 22, 20, (x, y) => {
        // White blaze between eyes down to muzzle
        if (x < 52 && y > 40 + hy) return whiteCoat(x, y);
        if (x > 46 && x < 55 && y > 46 + hy) return 2;
        if (y > 60 + hy && x < 64) return whiteCoat(x, y);
        return tanCoat(62, 52 + hy, 22, 20)(x, y);
      }, -0.1);
      // Prominent beagle muzzle jutting left
      ell(38, 56 + hy + sniff * 0.8, 14.5, 10.5, (x, y) => {
        const d = (y - (56 + hy)) / 10.5;
        return bayer(x, y) < clamp(0.02 + Math.max(0, d - 0.3) * 0.3) ? 1 : 2;
      }, -0.08);
      // Dark glossy nose bobbing on tip
      ell(27, 52 + hy + sniff * 1.1, 5.2, 4.2, 1);
      ell(25.5, 50.5 + hy + sniff * 1.1, 1.6, 1.1, 2);
      // Happy mouth line & cute peeking tongue
      line(31, 61 + hy + sniff * 0.6, 42, 62 + hy + sniff * 0.4, 1, 0.9);
      line(42, 62 + hy + sniff * 0.4, 46, 59 + hy + sniff * 0.4, 1, 0.8);
      ell(35, 65 + hy + sniff * 0.5, 3.8, 2.8, (x, y) => bayer(x, y) < 0.25 ? 1 : 2);
      // Expressive round beagle eye
      if (blink) {
        line(46, 46 + hy, 53, 47 + hy, 1, 1.2);
      } else {
        ell(50, 46 + hy, 4.2, 4.5, 1);
        ell(48.8, 44.5 + hy, 1.5, 1.6, 2);
        px(51.5, 48 + hy, 2);
      }
      // Subtle expressive brow mark
      line(45, 39 + hy, 52, 37.5 + hy, 2, 0.8);
      line(46, 39.5 + hy, 52, 38.5 + hy, 1, 0.6);
    }, 2.6);

    // 7. Signature long velvety floppy beagle ear (gentle bounce with sniff)
    layer(() => {
      const ey = hy + sniff * 0.7;
      for (let y = 39; y <= 84; y++) {
        const t = clamp((y - 39) / 45);
        const cx = 71 + Math.sin(t * 1.7) * 8 + t * 5;
        const hw = 7.5 + Math.sin(Math.pow(t, 0.7) * Math.PI) * 6.5;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          let d = clamp(0.42 + u * 0.24 + t * 0.22);
          // Silky vertical ear fur sheen lines
          if (Math.abs(u + 0.35) < 0.2 && t > 0.15 && t < 0.8) d -= 0.22;
          if (Math.abs(Math.round(u * 4)) % 2 === 0 && t > 0.3 && bayer(x, y) < 0.2) d += 0.12;
          px(x, y + ey, bayer(x, y) < d ? 1 : 2);
        }
      }
      line(69, 48 + ey, 72, 70 + ey, 2, 0.5);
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
return ani_beagle_dog_mono;
},
function(){
const ani_american_shorthair_mono = (() => {
  // アメショ猫 12fps・48コマ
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

  const silverFur = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const d = clamp(0.10 + Math.max(0, u) * 0.14 + Math.max(0, v) * 0.16);
    return bayer(x, y) < d ? 1 : 2;
  };

  const drawFrame = (t) => {
    buf.fill(0);
    const ph = (t / F) * Math.PI * 2;
    const sway = Math.sin(ph) * 10;
    const blink = (t >= 20 && t <= 22) || (t >= 44 && t <= 45);
    const breathe = Math.sin(ph * 2) * 0.7;

    // 1. Long gracefully swaying ringed tabby tail behind right flank
    layer(() => {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const s = i / 14;
        const tx = 98 + s * 28 + Math.sin(s * 2.2) * 4 + sway * s * s;
        const ty = 122 - s * 52 + Math.cos(s * 3.0) * 4;
        pts.push([tx, ty]);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        const stripe = (i % 3 === 1);
        seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 5.6 - i * 0.1, 5.5 - i * 0.1, (x, y) => {
          if (stripe) return bayer(x, y) < 0.92 ? 1 : 2;
          return bayer(x, y) < 0.14 ? 1 : 2;
        });
      }
      // Solid black tail tip
      const last = pts[pts.length - 1];
      ell(last[0], last[1], 4.6, 4.6, 1);
    }, 2.4);

    // 2. Seated plump body with signature classic bullseye tabby flank swirl!
    layer(() => {
      ell(76, 108 + breathe * 0.4, 28, 28, (x, y) => {
        // Classic American Shorthair flank bullseye swirl centered right side
        const dx = x - 86, dy = y - 108;
        const dist = Math.hypot(dx, dy);
        if (dx > -4 && y > 88 && y < 126) {
          if (dist < 4.5) return 1;
          if (dist > 7.8 && dist < 12.2) return 1;
          if (dist > 15.5 && dist < 19.8) return 1;
        }
        // Soft chest stripes across neck
        if (y > 82 && y < 94 && Math.abs(x - 67) < 16 && (Math.round(y) % 5 < 2)) {
          return 1;
        }
        return silverFur(76, 108, 28, 28)(x, y);
      });
      // Crisp light fluffy chest bib
      ell(64, 102 + breathe * 0.4, 12, 16, (x, y) => bayer(x, y) < (y > 110 ? 0.12 : 0.02) ? 1 : 2);
    }, 2.7);

    // 3. Cute front paws with tabby wrist bands
    layer(() => {
      seg(59, 106, 58, 128, 7.2, 6.2, (x, y) => (y === 116 || y === 117 || y === 123) ? 1 : silverFur(59, 118, 8, 14)(x, y));
      ell(56, 131, 9.0, 5.2, (x, y) => bayer(x, y) < 0.08 ? 1 : 2);
      line(53, 130, 53, 135, 1, 0.55);
      line(58, 131, 58, 135, 1, 0.55);

      seg(74, 106, 74, 129, 7.2, 6.2, (x, y) => (y === 116 || y === 117 || y === 123) ? 1 : silverFur(74, 118, 8, 14)(x, y));
      ell(73, 132, 9.2, 5.2, (x, y) => bayer(x, y) < 0.08 ? 1 : 2);
      line(70, 131, 70, 136, 1, 0.55);
      line(75, 131, 75, 136, 1, 0.55);
    }, 2.4);

    // 4. Ears (pointed upright tabby ears with soft inner tufts)
    const hy = breathe * 0.7;
    layer(() => {
      poly([[46, 48 + hy], [44, 19 + hy], [64, 34 + hy]], (x, y) => {
        if (x < 48 || y > 44 + hy) return silverFur(52, 34, 12, 16)(x, y);
        return bayer(x, y) < 0.25 ? 1 : 2;
      });
      // Ear tip ink edge
      line(45, 22 + hy, 48, 36 + hy, 1, 1.3);
      // Inner fluffy white ear hair
      line(49, 41 + hy, 54, 35 + hy, 2, 0.9);
      line(51, 44 + hy, 58, 39 + hy, 2, 0.8);

      poly([[78, 34 + hy], [96, 18 + hy], [95, 48 + hy]], (x, y) => {
        if (x > 91 || y > 44 + hy) return silverFur(88, 34, 12, 16)(x, y);
        return bayer(x, y) < 0.25 ? 1 : 2;
      });
      line(95, 22 + hy, 92, 36 + hy, 1, 1.3);
      line(90, 41 + hy, 85, 35 + hy, 2, 0.9);
    }, 2.4);

    // 5. Big round expressive tabby head with "M" mark & cheek stripes
    layer(() => {
      ell(70, 56 + hy, 29, 25, (x, y) => {
        const dx = x - 70, dy = y - (56 + hy);
        // Classic curved forehead "M" tabby markings
        if (dy < -8 && dy > -22 && Math.abs(dx) < 16) {
          const mCurve = Math.abs(dy + 13 + Math.cos(dx * 0.36) * 4.5);
          if (mCurve < 1.8 && Math.abs(dx) < 13) return 1;
          if (Math.abs(dx) < 1.6 && dy < -10) return 1;
        }
        // Soft curved cheek tabby stripes
        if (dy > 2 && dy < 9 && Math.abs(dx) > 17 && Math.abs(dx) < 27) {
          if (Math.abs(dy - (3 + (Math.abs(dx) - 17) * 0.15)) < 1.1) return 1;
          if (Math.abs(dy - (7.5 + (Math.abs(dx) - 17) * 0.12)) < 1.0) return 1;
        }
        // White muzzle pillow
        if (dy > 4 && Math.abs(dx) < 12) return 2;
        return silverFur(70, 56 + hy, 29, 25)(x, y);
      });

      // Big round luminous eyes
      for (const side of [-1, 1]) {
        const ex = 69 + side * 12.5, ey = 56 + hy;
        if (blink) {
          line(ex - 6, ey + 1, ex + 6, ey + 1, 1, 1.4);
          line(ex - 4, ey + 3, ex + 4, ey + 3, 1, 0.8);
        } else {
          // Outer eyeliner rim
          ell(ex, ey, 7.2, 7.6, 1);
          // Pale luminous iris (looks bright & lively in 1-bit!)
          ell(ex, ey, 5.5, 5.8, (x, y) => {
            const u = (x - ex) / 5.5, v = (y - ey) / 5.8;
            return bayer(x, y) < clamp(0.18 + Math.max(0, -v) * 0.28 + Math.abs(u) * 0.14) ? 1 : 2;
          });
          // Vertical oval black pupil
          ell(ex, ey + 0.3, 2.7, 4.3, 1);
          // Crisp twin white catchlights
          ell(ex - 2.2, ey - 2.2, 1.8, 1.8, 2);
          px(ex + 2.1, ey + 2.4, 2);
        }
      }
      // Cute triangle nose & "w" cat mouth
      poly([[66.5, 63.5 + hy], [71.5, 63.5 + hy], [69, 66.5 + hy]], 1);
      line(69, 66.5 + hy, 69, 69 + hy, 1, 0.65);
      line(69, 69 + hy, 64, 71.5 + hy, 1, 0.65);
      line(64, 71.5 + hy, 61, 69.5 + hy, 1, 0.6);
      line(69, 69 + hy, 74, 71.5 + hy, 1, 0.65);
      line(74, 71.5 + hy, 77, 69.5 + hy, 1, 0.6);
    }, 2.6);

    // 6. Delicate whiskers sweeping out symmetrically
    const ws = [[44, 62 + hy, 25, 59 + hy], [44, 66 + hy, 24, 67 + hy], [94, 62 + hy, 114, 59 + hy], [94, 66 + hy, 115, 67 + hy]];
    for (const [ax, ay, bx, by] of ws) {
      line(ax, ay, bx, by, 1, 0.65);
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
return ani_american_shorthair_mono;
},
function(){
const ani_munchkin_cat_mono = (() => {
  // マンチカン猫 12fps・48コマ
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

  // Soft fluffy cream fur tone
  const creamFur = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const d = clamp(0.18 + u * 0.14 + v * 0.16);
    return bayer(x, y) < d ? 1 : 2;
  };
  const whiteFluff = (x, y) => bayer(x, y) < (y > 116 ? 0.10 : 0.02) ? 1 : 2;

  const drawFrame = (t) => {
    buf.fill(0);
    const ph = (t / F) * Math.PI * 2;
    const wag = Math.sin(ph) * 8;
    const pawL = Math.sin(ph * 2) * 3.8;
    const pawR = Math.sin(ph * 2 + Math.PI) * 3.8;
    const bob = Math.sin(ph * 2) * 1.4;
    const blink = (t >= 28 && t <= 30);

    // 1. Fluffy curled tail swaying behind right side
    layer(() => {
      const tipX = 114 + wag, tipY = 76 + Math.abs(wag) * 0.3;
      seg(90, 114, 110 + wag * 0.45, 96, 9.2, 9.8, (x, y) => {
        const d = (y - 96) / 24;
        return bayer(x, y) < clamp(0.24 + d * 0.16) ? 1 : 2;
      });
      seg(110 + wag * 0.45, 96, tipX, tipY, 9.8, 7.6, (x, y) => bayer(x, y) < 0.10 ? 1 : 2);
      // Soft tail fluff scallops
      ell(tipX - 2, tipY + 1, 7.5, 6.5, (x, y) => bayer(x, y) < 0.06 ? 1 : 2);
    }, 2.4);

    // 2. Stubby standing munchkin hind feet
    layer(() => {
      ell(62, 131, 9.5, 6.0, whiteFluff);
      line(59, 130, 59, 135, 1, 0.55);
      line(64, 131, 64, 135, 1, 0.55);
      ell(88, 131, 9.5, 6.0, whiteFluff);
      line(85, 131, 85, 135, 1, 0.55);
      line(90, 130, 90, 135, 1, 0.55);
    }, 2.2);

    // 3. Standing plump pear-shaped body (cute meerkat pose!)
    layer(() => {
      ell(75, 105 + bob * 0.6, 25, 25, (x, y) => {
        // Creamy fluffy back flanks + bright snowy belly oval
        const dx = x - 75, dy = y - (107 + bob * 0.6);
        if ((dx * dx) / (15 * 15) + (dy * dy) / (19 * 19) < 1) return whiteFluff(x, y);
        return creamFur(75, 105, 25, 25)(x, y);
      });
      // Delicate neck ruff fur scallops
      ell(64, 83 + bob * 0.7, 7, 4.5, whiteFluff);
      ell(75, 85 + bob * 0.7, 8, 4.8, whiteFluff);
      ell(86, 83 + bob * 0.7, 7, 4.5, whiteFluff);
    }, 2.6);

    // 4. Short adorable munchkin front paws bobbing playfully
    layer(() => {
      // Left stubby paw
      seg(56, 91 + bob * 0.6, 52, 100 + pawL, 6.5, 6.2, creamFur(55, 96, 8, 10));
      ell(52, 101 + pawL, 6.6, 5.6, whiteFluff);
      // Cute subtle paw pad dots
      px(50, 101 + pawL, 1); px(54, 101 + pawL, 1); px(52, 103 + pawL, 1);
      // Right stubby paw
      seg(94, 91 + bob * 0.6, 98, 100 + pawR, 6.5, 6.2, creamFur(95, 96, 8, 10));
      ell(98, 101 + pawR, 6.6, 5.6, whiteFluff);
      px(96, 101 + pawR, 1); px(100, 101 + pawR, 1); px(98, 103 + pawR, 1);
    }, 2.3);

    // 5. Pointed fluffy cream ears
    const hy = bob;
    layer(() => {
      poly([[50, 46 + hy], [49, 19 + hy], [68, 34 + hy]], (x, y) => {
        if (x > 55 && y > 28 + hy && y < 44 + hy) return bayer(x, y) < 0.24 ? 1 : 2;
        return bayer(x, y) < 0.34 ? 1 : 2;
      });
      line(53, 41 + hy, 58, 34 + hy, 2, 0.9);
      poly([[82, 34 + hy], [101, 19 + hy], [100, 46 + hy]], (x, y) => {
        if (x < 95 && y > 28 + hy && y < 44 + hy) return bayer(x, y) < 0.24 ? 1 : 2;
        return bayer(x, y) < 0.34 ? 1 : 2;
      });
      line(96, 41 + hy, 91, 34 + hy, 2, 0.9);
    }, 2.4);

    // 6. Fluffy rounded head with warm cream crown & cheek tufts
    layer(() => {
      ell(75, 56 + hy, 29, 25, (x, y) => {
        const dx = x - 75, dy = y - (56 + hy);
        // Cute soft cream patch on forehead & outer cheeks
        if (dy < -2 && Math.abs(dx) < 28 && !(Math.abs(dx) < 6 && dy > -14)) {
          return creamFur(75, 48 + hy, 28, 22)(x, y);
        }
        // Subtle tabby forehead ticks
        if (dy < -11 && Math.abs(dx) < 10 && (Math.abs(dx) < 1.5 || Math.abs(Math.abs(dx) - 6) < 1.4)) {
          return bayer(x, y) < 0.6 ? 1 : 2;
        }
        return whiteFluff(x, y);
      });
      // Soft cheek fluff tufts
      ell(47, 61 + hy, 6, 4.5, whiteFluff);
      ell(103, 61 + hy, 6, 4.5, whiteFluff);

      // Big round adorable eyes
      for (const side of [-1, 1]) {
        const ex = 75 + side * 12, ey = 56 + hy;
        if (blink) {
          line(ex - 5.5, ey + 1, ex + 5.5, ey + 1, 1, 1.3);
        } else {
          ell(ex, ey, 6.8, 7.2, 1);
          ell(ex - 2.2, ey - 2.2, 2.2, 2.2, 2);
          ell(ex + 2.0, ey + 2.2, 1.1, 1.1, 2);
          // Delicate soft bottom iris crescent
          for (let a = 0.5; a < 2.6; a += 0.25) px(ex + Math.cos(a) * 4.2, ey + Math.sin(a) * 4.4, bayer(ex + a * 3, ey) < 0.5 ? 2 : 1);
        }
      }
      // Subtle cheek blush hatch marks
      for (const sx of [-20, 16]) {
        for (let k = 0; k < 3; k++) px(75 + sx + k * 2, 65 + hy, 1);
      }
      // Tiny cute triangle nose & smiling mouth
      ell(75, 64 + hy, 2.4, 1.7, 1);
      line(75, 65.5 + hy, 75, 68 + hy, 1, 0.6);
      line(75, 68 + hy, 70.5, 70.2 + hy, 1, 0.6);
      line(75, 68 + hy, 79.5, 70.2 + hy, 1, 0.6);
    }, 2.6);

    // Delicate whiskers
    line(48, 63 + hy, 31, 61 + hy, 1, 0.55);
    line(48, 67 + hy, 31, 68 + hy, 1, 0.55);
    line(102, 63 + hy, 119, 61 + hy, 1, 0.55);
    line(102, 67 + hy, 119, 68 + hy, 1, 0.55);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    drawFrame(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_munchkin_cat_mono;
},
function(){
const ani_golden_hamster_mono = (() => {
  // ゴールデンハムスター 12fps・48コマ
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
  const line = (ax, ay, bx, by, c, r = 0.65) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.5)), rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t;
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.15) px(cx + dx, cy + dy, c);
      }
    }
  };

  // Golden hamster coat: warm mid-halftone back & bright white puffy cheeks/belly
  const goldCoat = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const furTick = ((Math.round(x * 0.6 + y * 0.9) % 6) === 0) ? 0.08 : 0;
    return bayer(x, y) < clamp(0.32 + u * 0.22 + v * 0.20 + furTick) ? 1 : 2;
  };
  const whiteFur = (x, y) => bayer(x, y) < (y > 116 ? 0.10 : 0.02) ? 1 : 2;

  const drawFrame = (t) => {
    buf.fill(0);
    const ph = (t / F) * Math.PI * 2;
    // Fast adorable nibble rhythm (4 cycles per 48f loop)
    const nibble = Math.sin(ph * 4) * 2.2;
    const noseTw = Math.sin(ph * 4 + 0.8) * 1.1;
    const puff = Math.sin(ph * 2) * 1.3;
    const blink = (t >= 31 && t <= 33);

    // 1. Round fluffy tail nub peeking right-bottom
    layer(() => {
      ell(118, 121, 7.5, 7.0, whiteFur);
    }, 2.2);

    // 2. Round pink-toned feet peeking at bottom
    layer(() => {
      ell(59, 131, 9.5, 5.5, (x, y) => bayer(x, y) < 0.22 ? 1 : 2);
      ell(90, 131, 9.5, 5.5, (x, y) => bayer(x, y) < 0.22 ? 1 : 2);
    }, 2.2);

    // 3. Cute round ears sitting on golden head
    layer(() => {
      ell(53, 30, 10.5, 10.5, (x, y) => bayer(x, y) < 0.48 ? 1 : 2);
      ell(54, 31, 6.2, 6.2, (x, y) => bayer(x, y) < 0.24 ? 1 : 2);
      ell(95, 29, 10.5, 10.5, (x, y) => bayer(x, y) < 0.48 ? 1 : 2);
      ell(94, 30, 6.2, 6.2, (x, y) => bayer(x, y) < 0.24 ? 1 : 2);
    }, 2.3);

    // 4. Chubby pear-shaped golden body with big fluffy white belly
    layer(() => {
      ell(81, 99, 36 + puff * 0.3, 34, (x, y) => {
        const dx = x - 72, dy = y - 102;
        if ((dx * dx) / (23 * 23) + (dy * dy) / (29 * 29) < 1) return whiteFur(x, y);
        return goldCoat(81, 99, 36, 34)(x, y);
      });
      // Golden fluffy back fur contour strokes
      line(106, 94, 111, 99, 2, 0.6);
      line(104, 106, 109, 111, 2, 0.6);
    }, 2.8);

    // 5. Big round chubby head with puffed cheeks
    layer(() => {
      ell(74, 56, 32 + puff * 0.4, 26, (x, y) => {
        const dx = x - 72, dy = y - 56;
        // White fluffy cheeks & chin arc
        if (dy > 2 && Math.abs(dx) < 30 + puff * 0.4 && Math.abs(dx) / 30 > 0.15 - (dy / 26) * 0.5) {
          return whiteFur(x, y);
        }
        return goldCoat(74, 56, 32, 26)(x, y);
      });
      // Extra puffy cheek mounds expanding slightly with chew!
      ell(47 - puff * 0.4, 65, 11.5 + puff * 0.5, 9.5, whiteFur);
      ell(98 + puff * 0.4, 65, 11.5 + puff * 0.5, 9.5, whiteFur);

      // Cute cheek blush stipples
      for (const bx of [50, 91]) {
        for (let k = 0; k < 3; k++) px(bx + k * 2.5, 65, 1);
      }
      // Glossy round hamster eyes
      for (const ex of [59, 86]) {
        if (blink) {
          line(ex - 4.5, 53, ex + 4.5, 53, 1, 1.3);
        } else {
          ell(ex, 53, 5.2, 5.6, 1);
          ell(ex - 1.8, 51, 1.9, 1.9, 2);
          px(ex + 1.6, 55, 2);
        }
      }
      // Twitching cute little nose
      ell(71, 61 + noseTw, 3.0, 2.2, (x, y) => bayer(x, y) < 0.72 ? 1 : 2);
      px(70, 60.2 + noseTw, 2);
      // Tiny nibbling mouth & whisker lines
      line(71, 63 + noseTw, 71, 66 + noseTw * 0.5, 1, 0.6);
      line(71, 66 + noseTw * 0.5, 66, 68 + noseTw * 0.3, 1, 0.6);
      line(71, 66 + noseTw * 0.5, 76, 68 + noseTw * 0.3, 1, 0.6);
    }, 2.6);

    // 6. Striped sunflower seed held upright right in front of mouth!
    const sy = 80 + nibble;
    layer(() => {
      for (let y = Math.floor(sy - 13); y <= Math.ceil(sy + 14); y++) {
        const st = (y - (sy - 13)) / 27;
        const hw = 7.8 * Math.sin(Math.pow(st, 0.62) * Math.PI) * (0.85 + 0.25 * st);
        for (let x = Math.round(71 - hw); x <= Math.round(71 + hw); x++) {
          const u = (x - 71) / (hw || 1);
          // Classic dark sunflower seed shell with crisp pale stripes
          const stripe = Math.abs(u) < 0.16 || Math.abs(Math.abs(u) - 0.58) < 0.13;
          px(x, y, stripe ? 2 : 1);
        }
      }
    }, 1.9);

    // 7. Tiny adorable paws gripping both sides of sunflower seed
    layer(() => {
      ell(62, 81 + nibble * 0.85, 6.2, 4.8, (x, y) => bayer(x, y) < 0.14 ? 1 : 2);
      line(62, 79 + nibble * 0.85, 65, 81 + nibble * 0.85, 1, 0.5);
      line(61, 82 + nibble * 0.85, 65, 83 + nibble * 0.85, 1, 0.5);

      ell(80, 81 + nibble * 0.85, 6.2, 4.8, (x, y) => bayer(x, y) < 0.14 ? 1 : 2);
      line(80, 79 + nibble * 0.85, 77, 81 + nibble * 0.85, 1, 0.5);
      line(81, 82 + nibble * 0.85, 77, 83 + nibble * 0.85, 1, 0.5);
    }, 1.9);

    // Crisp whisker lines
    line(46, 63, 30, 61, 1, 0.55);
    line(46, 67, 30, 69, 1, 0.55);
    line(96, 63, 112, 61, 1, 0.55);
    line(96, 67, 112, 69, 1, 0.55);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    drawFrame(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_golden_hamster_mono;
},
function(){
const ani_netherland_dwarf_mono = (() => {
  // 白うさぎの子 12fps・48コマ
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
  const line = (ax, ay, bx, by, c, r = 0.65) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.5)), rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t;
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.15) px(cx + dx, cy + dy, c);
      }
    }
  };

  // Pure snowy white fur with cool airy bottom halftone shadow (never muddy!)
  const snowFur = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const sh = Math.max(0, v - 0.18) * 0.34 + Math.max(0, u - 0.35) * 0.22;
    return bayer(x, y) < clamp(sh) ? 1 : 2;
  };

  const drawFrame = (t) => {
    buf.fill(0);
    // Cute short hop arc (2 hops inside 48f loop: quiet crouch -> hop -> settle)
    const sub = t % 24;
    let hopY = 0;
    let earLag = 0;
    if (sub >= 4 && sub <= 16) {
      const p = (sub - 4) / 12;
      hopY = -Math.sin(p * Math.PI) * 15;
      earLag = Math.cos(p * Math.PI) * 0.16;
    } else if (sub >= 1 && sub < 4) {
      hopY = 2.0; // tiny squash anticipation
    }
    const whTw = Math.sin((t / F) * Math.PI * 8) * 2.0;
    const blink = (t >= 38 && t <= 40);
    const by = hopY;

    // 1. Fluffy round cotton-ball tail on right
    layer(() => {
      ell(118, 114 + by, 10.5, 10.0, snowFur(118, 114 + by, 10.5, 10.0));
      ell(121, 109 + by, 6.2, 5.8, 2);
    }, 2.4);

    // 2. Plump crouched white body with soft bottom shadow
    layer(() => {
      ell(86, 105 + by, 30, 26, snowFur(86, 105 + by, 30, 26), -0.18);
      // Rounded powerful bunny haunch
      ell(94, 112 + by, 21, 18, snowFur(94, 112 + by, 21, 18), 0.15);
      // Long soft folded hind foot planted forward
      ell(84, 126 + by, 16.5, 6.2, (x, y) => bayer(x, y) < (y > 128 + by ? 0.26 : 0.04) ? 1 : 2);
      // Subtle fur curve contour lines separating thigh
      for (let a = 1.6; a < 3.4; a += 0.2) {
        px(94 + Math.cos(a) * 19, 112 + by + Math.sin(a) * 16, 1);
      }
      // Small tucked front paw
      ell(59, 125 + by, 8.8, 5.5, (x, y) => bayer(x, y) < (y > 127 + by ? 0.24 : 0.04) ? 1 : 2);
      line(56, 125 + by, 56, 129 + by, 1, 0.55);
    }, 2.6);

    // 3. Iconic SHORT upright Netherland Dwarf rounded ears!
    layer(() => {
      // Back ear peeking left
      ell(52, 34 + by, 7.6, 15.5, (x, y) => {
        const dx = (x - 52) / 7.6;
        return bayer(x, y) < (Math.abs(dx) < 0.48 ? 0.24 : 0.02) ? 1 : 2;
      }, -0.22 - earLag);
      // Front ear slightly tilted back
      ell(68, 32 + by, 8.4, 16.5, (x, y) => {
        const dx = (x - 68) / 8.4;
        const dy = (y - (32 + by)) / 16.5;
        if (Math.abs(dx + 0.08) < 0.52 && dy > -0.62 && dy < 0.68) {
          return bayer(x, y) < 0.26 ? 1 : 2;
        }
        return bayer(x, y) < 0.02 ? 1 : 2;
      }, 0.08 - earLag);
    }, 2.4);

    // 4. Big super-round fluffy baby bunny head facing left-front
    layer(() => {
      ell(60, 68 + by, 30, 26.5, snowFur(60, 68 + by, 30, 26.5));
      // Soft rounded cheek puff
      ell(46, 75 + by, 12, 10, 2);
      // Soft fluffy fur curve hints on chest/cheek
      for (let a = 0.8; a < 1.8; a += 0.25) px(60 + Math.cos(a) * 20, 72 + by + Math.sin(a) * 16, 1);

      // Large bright ruby-tone dwarf eye (crisp dark rim, light halftone iris, bright catchlight)
      const ex = 48, ey = 66 + by;
      if (blink) {
        line(ex - 5, ey, ex + 5, ey, 1, 1.3);
      } else {
        ell(ex, ey, 5.8, 6.4, 1);
        ell(ex, ey, 4.1, 4.6, (x, y) => bayer(x, y) < 0.46 ? 1 : 2);
        ell(ex + 0.2, ey + 0.2, 2.2, 2.6, 1);
        ell(ex - 1.6, ey - 2.0, 1.8, 1.8, 2);
        px(ex + 1.4, ey + 2.2, 2);
      }
      // Subtle far eye rim on left edge
      if (!blink) {
        ell(32.5, 65 + by, 2.4, 4.6, 1);
        px(31.8, 63.6 + by, 2);
      }
      // Cute tiny pink-read nose & bunny Y-mouth
      ell(33.5, 73 + by, 2.3, 1.7, (x, y) => bayer(x, y) < 0.6 ? 1 : 2);
      line(33.5, 74.5 + by, 34, 78 + by, 1, 0.55);
      line(34, 78 + by, 31, 79.5 + by, 1, 0.55);
      line(34, 78 + by, 37, 79.5 + by, 1, 0.55);
    }, 2.6);

    // 5. Long expressive whiskers twitching delicately!
    line(41, 74 + by, 21, 70 + by + whTw, 1, 0.6);
    line(41, 77 + by, 20, 77 + by + whTw * 0.5, 1, 0.6);
    line(41, 80 + by, 22, 84 + by - whTw * 0.6, 1, 0.6);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    drawFrame(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_netherland_dwarf_mono;
}
]);
