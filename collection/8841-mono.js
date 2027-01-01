window.pixelBatch("8841-mono",[
function(){
const char_knight_hero_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const dither = (d) => (x, y) => bay(x, y) < d ? 1 : 2;
  const hatch = (gap, dx, dy, w = 1, base = 2) => (x, y) => {
    const m = ((x * dx + y * dy) % gap + gap) % gap;
    return m < w ? 1 : base;
  };
  const cross = (gap, w = 1) => (x, y) => {
    const a = ((x + y) % gap + gap) % gap;
    const b = ((x - y) % gap + gap) % gap;
    return (a < w || b < w) ? 1 : 2;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    const xa = Math.max(2, Math.floor(cx - R)), xb = Math.min(N - 3, Math.ceil(cx + R));
    const ya = Math.max(2, Math.floor(cy - R)), yb = Math.min(N - 3, Math.ceil(cy + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (!temp[i]) continue;
          if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
              const ti = ty * N + tx;
              if (!temp[ti]) main[ti] = 1;
            }
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 2); px(cx, cy + i, 2); }
      if (r >= 4) { px(cx - 1, cy - 1, 2); px(cx + 1, cy - 1, 2); px(cx - 1, cy + 1, 2); px(cx + 1, cy + 1, 2); }
    }, 1);
  }
  function litOrb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.48 * u - 0.56 * v + 0.67 * z, 0, 1);
      const d = hi - (hi - lo) * l;
      return bay(x, y) < d ? 1 : 2;
    };
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.6);
    const wave1 = Math.sin(ph * 2) * 5;
    const wave2 = Math.sin(ph * 2 - 1.1) * 7;
    const thrust = Math.sin(ph) * 0.5 + 0.5;
    const blink = f === 29 || f === 30 || f === 31;
    main.fill(0);

    // 1. Billowing blue hero cape sweeping left
    part(() => {
      const capePts = [
        [64, 67 + bob],
        [48, 72 + bob + wave1 * 0.3],
        [30, 82 + bob + wave1 * 0.7],
        [15, 96 + bob + wave2],
        [24, 108 + bob + wave2 * 0.8],
        [21, 121 + bob + wave2],
        [38, 126 + bob + wave1 * 0.7],
        [52, 120 + bob + wave1 * 0.4],
        [72, 125 + bob],
        [94, 118 + bob],
        [98, 78 + bob],
        [86, 66 + bob]
      ];
      poly(capePts, (x, y) => {
        const u = clamp((x - 16) / 80, 0, 1);
        const v = clamp((y - 66) / 58, 0, 1);
        const fold = Math.sin((x + y * 0.55) * 0.22 + wave1 * 0.15) * 0.14;
        const d = clamp(0.42 + v * 0.22 + (1 - u) * 0.08 + fold, 0.22, 0.85);
        return bay(x, y) < d ? 1 : 2;
      });
      // Sunlit upper cape rim
      stroke([[62, 69 + bob], [45, 75 + bob + wave1 * 0.3], [29, 85 + bob + wave1 * 0.7]], 2, 2);
      // Dark woodcut fold ridges
      stroke([[56, 76 + bob], [39, 97 + bob + wave1 * 0.6], [28, 118 + bob + wave2 * 0.8]], 1, 2);
      stroke([[68, 82 + bob], [52, 103 + bob + wave1 * 0.4], [40, 122 + bob + wave1 * 0.6]], 1, 2);
      // Trim stripe near bottom edge
      stroke([[24, 117 + bob + wave2 * 0.8], [39, 121 + bob + wave1 * 0.7], [53, 116 + bob + wave1 * 0.4]], 2, 1);
    }, 3);

    // 2. Boots and armored greaves
    part(() => {
      // Back/left leg
      cap(67, 113 + bob, 63, 129, 6.5, 5.5, litOrb(65, 121, 9, 11, 0.15, 0.62));
      ell(59, 134, 11, 5.8, (x, y) => y > 135 ? 1 : (bay(x, y) < 0.62 ? 1 : 2));
      line(51, 132, 66, 131, 2, 1);
      // Front/right leg
      cap(87, 113 + bob, 91, 129, 6.5, 5.5, litOrb(89, 121, 9, 11, 0.1, 0.58));
      ell(95, 134, 11.5, 6, (x, y) => y > 135 ? 1 : (bay(x, y) < 0.58 ? 1 : 2));
      line(86, 132, 102, 131, 2, 1);
      // Boot cuffs
      cap(59, 126, 68, 125, 3, 3, 2);
      cap(85, 126, 95, 125, 3, 3, 2);
    }, 2);

    // 3. Torso cuirass, tunic skirt, belt
    part(() => {
      // Tunic skirt
      poly([
        [60, 96 + bob], [94, 96 + bob],
        [99, 116 + bob], [55, 116 + bob]
      ], (x, y) => {
        const fold = Math.sin((x - 77) * 0.35) * 0.15;
        return bay(x, y) < (0.48 + fold) ? 1 : 2;
      });
      // Center tunic white panel
      poly([[71, 99 + bob], [83, 99 + bob], [84, 115 + bob], [70, 115 + bob]], dither(0.08));
      line(77, 100 + bob, 77, 114 + bob, 1, 1);

      // Steel chestplate
      poly([
        [60, 71 + bob], [94, 71 + bob],
        [92, 96 + bob], [62, 96 + bob]
      ], (x, y) => {
        const u = (x - 77) / 17, v = (y - 71 - bob) / 25;
        const d = clamp(0.08 + Math.max(0, u * 0.45 + v * 0.25) - (Math.abs(u + 0.3) < 0.25 ? 0.18 : 0), 0, 0.72);
        return bay(x, y) < d ? 1 : 2;
      });
      // Plate crease + white emblem diamond
      stroke([[65, 76 + bob], [77, 81 + bob], [89, 76 + bob]], 1, 1);
      poly([[77, 79 + bob], [82, 85 + bob], [77, 91 + bob], [72, 85 + bob]], 1);
      poly([[77, 81 + bob], [80, 85 + bob], [77, 89 + bob], [74, 85 + bob]], 2);

      // Leather belt & square buckle
      poly([[59, 93 + bob], [95, 93 + bob], [95, 100 + bob], [59, 100 + bob]], 1);
      poly([[71, 91.5 + bob], [83, 91.5 + bob], [83, 101.5 + bob], [71, 101.5 + bob]], 2);
      poly([[74, 93.8 + bob], [80, 93.8 + bob], [80, 99.2 + bob], [74, 99.2 + bob]], 1);
      px(77, 96 + bob, 2);
      // Belt rivets
      for (const rx of [63, 67, 87, 91]) px(rx, 96 + bob, 2);
    }, 2);

    // 4. Right arm + wooden training sword angled steeply up-right (keeps occ ~82%)
    const swTilt = -0.82 + thrust * 0.2;
    const handX = 102, handY = 82 + bob - Math.round(thrust * 3);
    const sx = Math.cos(swTilt), sy = Math.sin(swTilt);
    const perpX = -sy, perpY = sx;
    part(() => {
      // Pauldron (right shoulder)
      ell(94, 74 + bob, 11, 8.5, litOrb(91, 70 + bob, 11, 9, 0.0, 0.65));
      px(91, 73 + bob, 1); px(99, 75 + bob, 1);
      // Arm sleeve & gauntlet
      cap(93, 76 + bob, handX, handY, 5.2, 4.8, (x, y) => bay(x, y) < 0.35 ? 1 : 2);
      ell(handX, handY, 5.2, 5, 2);

      // Wooden sword blade (pointed up-right!)
      const b0x = handX + sx * 6, b0y = handY + sy * 6;
      const b1x = handX + sx * 42, b1y = handY + sy * 42;
      const tipX = handX + sx * 50, tipY = handY + sy * 50;
      const blade = [
        [b0x + perpX * 4.5, b0y + perpY * 4.5],
        [b1x + perpX * 3.8, b1y + perpY * 3.8],
        [tipX, tipY],
        [b1x - perpX * 3.8, b1y - perpY * 3.8],
        [b0x - perpX * 4.5, b0y - perpY * 4.5]
      ];
      poly(blade, (x, y) => {
        const side = (x - b0x) * perpX + (y - b0y) * perpY;
        if (Math.abs(side) < 0.9) return 1; // crisp central ridge line
        return side < 0 ? 2 : (bay(x, y) < 0.42 ? 1 : 2); // upper-left bright, lower-right wood-shaded
      });
      // Wood grain ticks on lower bevel
      for (let t = 13; t <= 36; t += 9) {
        const gx = handX + sx * t + perpX * 2.1, gy = handY + sy * t + perpY * 2.1;
        line(gx, gy, gx + sx * 4.5, gy + sy * 4.5, 1, 1);
      }
      // Hilt & crossguard
      const p0x = handX - sx * 12, p0y = handY - sy * 12;
      cap(p0x, p0y, handX, handY, 2.8, 2.8, 1);
      ell(p0x, p0y, 3.8, 3.8, 2);
      cap(
        handX + sx * 5 - perpX * 10, handY + sy * 5 - perpY * 10,
        handX + sx * 5 + perpX * 10, handY + sy * 5 + perpY * 10,
        3.1, 3.1, litOrb(handX + sx * 4, handY + sy * 4, 10, 10, 0.08, 0.55)
      );
      // Grip finger wraps
      for (let k = -2; k <= 2; k += 2) px(handX + perpX * k, handY + perpY * k, 1);
    }, 2);

    // 5. Left arm & hero round bossed shield
    const shX = 48, shY = 93 + bob + Math.round(Math.sin(ph * 2 + 0.5) * 1.2);
    part(() => {
      // Pauldron (left shoulder)
      ell(60, 74 + bob, 11, 8.5, litOrb(58, 70 + bob, 11, 9, 0.0, 0.55));
      // Outer steel shield rim
      ell(shX, shY, 19.5, 22, litOrb(shX - 6, shY - 8, 20, 22, 0.05, 0.72));
      // Inner shield face (blue crest halftone with crisp cross-hatching)
      ell(shX, shY, 14.5, 16.5, (x, y) => {
        const dx = (x - shX) / 14.5, dy = (y - shY) / 16.5;
        if (Math.abs(dx) < 0.22 || Math.abs(dy) < 0.2) return 2; // white hero cross!
        const d = clamp(0.42 + dx * 0.22 + dy * 0.22, 0.24, 0.78);
        return bay(x, y) < d ? 1 : 2;
      });
      // Center steel boss dome
      ell(shX, shY, 6, 6.8, litOrb(shX - 2, shY - 2.5, 6.5, 7, 0.0, 0.75));
      // Rim rivets around steel ring
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        px(shX + Math.cos(a) * 16.8, shY + Math.sin(a) * 19.1, 1);
        px(shX + Math.cos(a) * 16.8 - 1, shY + Math.sin(a) * 19.1 - 1, 2);
      }
      // Sunlit arc glint on top-left rim
      stroke([[shX - 16, shY - 5], [shX - 13, shY - 14], [shX - 6, shY - 18]], 2, 2);
    }, 3);

    // 6. Clasp brooch on cape neck
    part(() => {
      cap(63, 70 + bob, 91, 70 + bob, 3.2, 3.2, 1);
      ell(77, 70 + bob, 5, 4.2, 2);
      ell(77, 70 + bob, 2.2, 1.8, 1);
    }, 2);

    // 7. Helmet plume crest (bounces behind head)
    const crestSway = Math.sin(ph * 2 - 0.6) * 4;
    part(() => {
      poly([
        [75, 22 + bob],
        [66, 15 + bob + crestSway * 0.3],
        [52, 16 + bob + crestSway * 0.7],
        [43, 24 + bob + crestSway],
        [56, 26 + bob + crestSway * 0.6],
        [68, 28 + bob]
      ], (x, y) => {
        if (y < 19 + bob + crestSway * 0.4) return 2;
        return hatch(4, 1, 1, 1)(x, y);
      });
      stroke([[45, 24 + bob + crestSway], [58, 23 + bob + crestSway * 0.6], [71, 24 + bob]], 1, 1);
    }, 2);

    // 8. Head, face, bangs, open-face silver helmet
    const hy = 45 + bob;
    part(() => {
      // Face oval
      ell(77, hy + 5, 21.5, 19.5, (x, y) => {
        const u = (x - 77) / 21.5, v = (y - hy - 5) / 19.5;
        if (u > 0.35 && v > 0.25 && bay(x, y) < 0.22) return 1;
        return 2;
      });
      // Soft hair bangs framing forehead
      poly([
        [56, hy - 3], [63, hy - 6], [73, hy - 4], [83, hy - 6], [96, hy - 2],
        [98, hy + 10], [92, hy + 3], [86, hy + 9], [80, hy + 1], [72, hy + 7],
        [66, hy + 0], [60, hy + 8], [55, hy + 3]
      ], (x, y) => cross(4, 1)(x, y) === 1 ? 1 : (bay(x, y) < 0.55 ? 1 : 2));

      // Helmet dome
      poly([
        [51, hy - 2], [53, hy - 14], [61, hy - 22], [77, hy - 25],
        [93, hy - 22], [101, hy - 14], [103, hy - 2],
        [95, hy - 6], [77, hy - 9], [59, hy - 6]
      ], (x, y) => {
        const u = (x - 77) / 26, v = (y - (hy - 12)) / 14;
        const d = clamp(0.06 + Math.max(0, u * 0.52 + v * 0.16), 0, 0.72);
        // Bright curved specular reflection band on upper-left steel dome
        if (u > -0.68 && u < -0.15 && v > -0.7 && v < 0.25) return 2;
        return bay(x, y) < d ? 1 : 2;
      });
      // Brow rim band + center ridge
      stroke([[52, hy - 2], [65, hy - 7], [77, hy - 8], [89, hy - 7], [102, hy - 2]], 1, 2);
      stroke([[54, hy - 5], [65, hy - 9], [77, hy - 10], [89, hy - 9], [100, hy - 5]], 2, 1.6);
      line(77, hy - 24, 77, hy - 10, 1, 2);
      // Cheek guards flanking face
      poly([[52, hy - 1], [59, hy - 2], [61, hy + 16], [54, hy + 14]], litOrb(55, hy + 6, 8, 12, 0.12, 0.65));
      poly([[95, hy - 2], [102, hy - 1], [100, hy + 14], [93, hy + 16]], litOrb(95, hy + 6, 8, 12, 0.22, 0.78));
      // Helmet crest socket
      ell(77, hy - 25, 4.5, 3, 2);

      // Eyes
      if (blink) {
        stroke([[65, hy + 7], [70, hy + 9], [75, hy + 7]], 1, 2);
        stroke([[82, hy + 7], [87, hy + 9], [92, hy + 7]], 1, 2);
      } else {
        // Viewer-left eye
        ell(70, hy + 7, 4.2, 5.2, 1);
        ell(68.8, hy + 5, 1.8, 2.0, 2);
        px(71.5, hy + 9.2, 2);
        // Viewer-right eye
        ell(87, hy + 7, 4.2, 5.2, 1);
        ell(85.8, hy + 5, 1.8, 2.0, 2);
        px(88.5, hy + 9.2, 2);
        // Determined eyebrows
        line(65, hy + 0.5, 74, hy + 2.2, 1, 1.8);
        line(83, hy + 2.2, 92, hy + 0.5, 1, 1.8);
      }
      // Cheek stipples + cheerful hero grin
      for (const cx of [64, 93]) { px(cx, hy + 12, 1); px(cx + 2, hy + 12, 1); }
      stroke([[74, hy + 15], [79, hy + 17.5], [84, hy + 15]], 1, 1.8);
    }, 3);

    // 9. Animated glint sparkles on sword tip & shield boss
    const sp1 = Math.sin(ph * 2 - 0.8);
    if (sp1 > 0.35) star(handX + sx * 46, handY + sy * 46, Math.round((sp1 - 0.35) * 14));
    const sp2 = Math.sin(ph * 2 + 1.8);
    if (sp2 > 0.45) star(shX - 7, shY - 12, Math.round((sp2 - 0.45) * 12));

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_knight_hero_mono;
},
function(){
const char_white_mage_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hatch = (gap, dx, dy, w = 1) => (x, y) => (((x * dx + y * dy) % gap + gap) % gap < w ? 1 : 2);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(N - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(N - 3, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 2); px(cx, cy + i, 2); }
      const k = Math.max(0, Math.floor(r / 3));
      if (k) for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= k) px(cx + dx, cy + dy, 2);
      }
    }, 1);
  }
  function mote(cx, cy, r) {
    part(() => ell(cx, cy, r, r, 2), 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph) * 2.2);
    const sway = Math.sin(ph) * 2.4;
    const blink = f === 24 || f === 25 || f === 26;
    main.fill(0);

    // 1. Back white cloak/hood tail peeking softly behind robe
    part(() => {
      poly([
        [45, 58 + bob], [35, 92 + bob + sway * 0.6], [42, 108 + bob], [60, 96 + bob]
      ], (x, y) => bay(x, y) < 0.25 ? 1 : 2);
    }, 2);

    // 2. Cute slippers peeking beneath robe hem
    part(() => {
      ell(54, 134 + Math.round(bob * 0.3), 8.5, 4.8, (x, y) => bay(x, y) < 0.58 ? 1 : 2);
      ell(82, 134 + Math.round(bob * 0.3), 8.5, 4.8, (x, y) => bay(x, y) < 0.68 ? 1 : 2);
      line(49, 132, 57, 132, 2, 1);
      line(77, 132, 85, 132, 2, 1);
    }, 2);

    // 3. Flowing white robe with iconic red (cross-hatched) scalloped trim triangles
    part(() => {
      const robe = [
        [52, 70 + bob], [84, 70 + bob],
        [98, 108 + bob], [104 + sway * 0.6, 131 + Math.round(bob * 0.4)],
        [32 + sway * 0.6, 131 + Math.round(bob * 0.4)], [38, 108 + bob]
      ];
      poly(robe, (x, y) => {
        const u = (x - 68) / 36, v = (y - 70 - bob) / 61;
        // Soft airy shading only on lower right side & deep folds
        const fold = Math.sin((x - 68) * 0.22 + v * 0.8) * 0.14;
        let d = 0.03 + Math.max(0, u * 0.18 + v * 0.12 + fold);
        if (u > 0.35) d += (u - 0.35) * 0.25;
        return bay(x, y) < clamp(d, 0, 0.42) ? 1 : 2;
      });
      // Classic crimson robe trim band at hem (45% Bayer + crisp diamond points)
      const hemY = 123 + Math.round(bob * 0.4);
      poly([
        [34 + sway * 0.6, hemY], [102 + sway * 0.6, hemY],
        [104 + sway * 0.6, hemY + 8], [32 + sway * 0.6, hemY + 8]
      ], (x, y) => bay(x, y) < 0.62 ? 1 : 2);
      // White-trimmed red sawtooth triangles rising from hem band
      for (let i = 0; i < 6; i++) {
        const tx = 40 + i * 11 + sway * 0.55;
        poly([[tx - 5, hemY], [tx, hemY - 9], [tx + 5, hemY]], (x, y) => bay(x, y) < 0.52 ? 1 : 2);
        stroke([[tx - 5, hemY], [tx, hemY - 9], [tx + 5, hemY]], 1, 1.4);
      }
      stroke([[34 + sway * 0.6, hemY], [102 + sway * 0.6, hemY]], 2, 1.2);
      // Soft cloth crease lines
      stroke([[56, 86 + bob], [50, 114 + bob]], 1, 1.3);
      stroke([[78, 86 + bob], [86, 114 + bob]], 1, 1.3);

      // Shoulder capelet / mantle over chest
      poly([
        [44, 71 + bob], [92, 71 + bob], [97, 89 + bob],
        [81, 86 + bob], [68, 92 + bob], [55, 86 + bob], [39, 89 + bob]
      ], (x, y) => {
        if (y > 83 + bob) return bay(x, y) < 0.55 ? 1 : 2;
        return bay(x, y) < (0.04 + Math.max(0, (x - 68) / 40 * 0.14)) ? 1 : 2;
      });
      // Center waist ribbon sash & bow
      poly([[50, 96 + bob], [86, 96 + bob], [86, 102 + bob], [50, 102 + bob]], (x, y) => bay(x, y) < 0.55 ? 1 : 2);
      ell(68, 99 + bob, 4.5, 4, 2);
      px(68, 99 + bob, 1);
      // Ribbon tails falling down center
      poly([[66, 102 + bob], [62, 117 + bob], [66, 115 + bob], [69, 103 + bob]], (x, y) => bay(x, y) < 0.5 ? 1 : 2);
      poly([[70, 102 + bob], [74, 117 + bob], [70, 115 + bob], [67, 103 + bob]], (x, y) => bay(x, y) < 0.5 ? 1 : 2);

      // Left arm tucked gently across chest/side
      poly([[42, 75 + bob], [32, 95 + bob], [48, 100 + bob], [52, 84 + bob]], (x, y) => bay(x, y) < 0.12 ? 1 : 2);
      line(33, 93 + bob, 48, 98 + bob, 1, 2.5);
      ell(49, 95 + bob, 4.8, 4.5, 2);
    }, 3);

    // 4. Ornate wooden crystal staff held on viewer RIGHT
    const stX = 114, stTilt = Math.sin(ph) * 0.04;
    const cryY = 36 + bob + Math.round(Math.sin(ph) * 1.5);
    const cryX = 117 + Math.round(Math.sin(ph) * 1.5);
    part(() => {
      // Staff shaft
      cap(111, 134, cryX, cryY + 14, 3.2, 3.2, (x, y) => {
        const shade = (x - 111) > 1 ? 0.72 : 0.25;
        return bay(x, y) < shade ? 1 : 2;
      });
      // Wood grain knot
      px(113, 98, 1); px(112, 114, 1);
      // Curved bronze/gold ferrule rings
      cap(cryX - 5, cryY + 14, cryX + 5, cryY + 14, 2.6, 2.6, 2);
      // Ornate crescent cradle wrapping the crystal
      stroke([[cryX - 4, cryY + 14], [cryX - 11, cryY + 6], [cryX - 11, cryY - 4], [cryX - 6, cryY - 10]], 2, 3);
      stroke([[cryX + 4, cryY + 14], [cryX + 11, cryY + 6], [cryX + 11, cryY - 4], [cryX + 6, cryY - 10]], 2, 3);
      stroke([[cryX - 4, cryY + 14], [cryX - 11, cryY + 6], [cryX - 11, cryY - 4], [cryX - 6, cryY - 10]], 1, 1);
      stroke([[cryX + 4, cryY + 14], [cryX + 11, cryY + 6], [cryX + 11, cryY - 4], [cryX + 6, cryY - 10]], 1, 1);
      // Faceted white crystal diamond
      const cPts = [[cryX, cryY - 11], [cryX + 8, cryY], [cryX, cryY + 11], [cryX - 8, cryY]];
      poly(cPts, (x, y) => {
        const right = x > cryX + 1, bot = y > cryY + 1;
        if (right && bot) return bay(x, y) < 0.35 ? 1 : 2;
        if (right || bot) return bay(x, y) < 0.14 ? 1 : 2;
        return 2;
      });
      // Internal crystal facet lines
      line(cryX, cryY - 10, cryX, cryY + 10, 1, 1);
      line(cryX - 7, cryY, cryX + 7, cryY, 1, 1);
      ell(cryX - 2.5, cryY - 3, 2, 2.5, 2);
      // Tiny lower finial cap
      ell(111, 134, 4, 3.5, 2);
    }, 2);

    // 5. Right sleeve reaching out to grip staff
    part(() => {
      poly([[84, 77 + bob], [112, 79 + bob], [111, 93 + bob], [86, 94 + bob]], (x, y) => {
        return bay(x, y) < (0.06 + (y - 77 - bob) / 30 * 0.25) ? 1 : 2;
      });
      // Red sleeve cuff band
      cap(106, 79 + bob, 106, 92 + bob, 3, 3, (x, y) => bay(x, y) < 0.55 ? 1 : 2);
      // Gentle hand gripping staff
      ell(114, 83 + bob + Math.round(stTilt * 10), 5.2, 4.8, 2);
      line(112, 81 + bob, 117, 81 + bob, 1, 1);
      line(112, 84 + bob, 117, 84 + bob, 1, 1);
    }, 2);

    // 6. Iconic white rounded hood, shadowed inner recess, sweet face
    const hy = 46 + bob;
    part(() => {
      // Outer crisp white hood dome
      ell(68, hy, 28, 27, (x, y) => {
        const u = (x - 68) / 28, v = (y - hy) / 27;
        const d = clamp(0.03 + Math.max(0, u * 0.22 + v * 0.16), 0, 0.36);
        return bay(x, y) < d ? 1 : 2;
      });
      // Hood tip swooping softly back-left
      poly([[46, hy - 14], [34, hy - 5], [31, hy + 10], [45, hy + 16]], (x, y) => bay(x, y) < 0.22 ? 1 : 2);
      // Decorative red border band framing the face opening
      for (let i = 0; i <= 18; i++) {
        const a = Math.PI * 0.72 + (Math.PI * 1.56) * i / 18;
        const rx = 68 + Math.cos(a) * 23, ry = hy + 3 + Math.sin(a) * 21.5;
        ell(rx, ry, 3.2, 3.2, (x, y) => bay(x, y) < 0.58 ? 1 : 2);
      }
      // Deep shadow interior recess behind hair/face
      ell(68, hy + 4, 20.5, 19.5, (x, y) => hatch(3, 1, -1, 1)(x, y) === 1 ? 1 : (bay(x, y) < 0.65 ? 1 : 2));
      // Soft hair framing face
      poly([
        [51, hy + 14], [52, hy - 6], [68, hy - 12], [84, hy - 6], [85, hy + 14],
        [79, hy + 2], [72, hy - 4], [64, hy - 4], [57, hy + 2]
      ], (x, y) => bay(x, y) < 0.4 ? 1 : 2);
      // Sweet face oval
      ell(68, hy + 6, 16.5, 15, 2);
      // Gentle bangs across brow
      poly([
        [53, hy - 3], [60, hy - 8], [76, hy - 8], [83, hy - 3],
        [80, hy + 3], [73, hy - 2], [68, hy + 4], [63, hy - 2], [56, hy + 3]
      ], (x, y) => bay(x, y) < 0.42 ? 1 : 2);
      // Eyes
      if (blink) {
        stroke([[58, hy + 7], [62, hy + 9], [66, hy + 7]], 1, 1.8);
        stroke([[71, hy + 7], [75, hy + 9], [79, hy + 7]], 1, 1.8);
      } else {
        ell(62, hy + 7, 3.4, 4.4, 1);
        ell(61, hy + 5.3, 1.4, 1.6, 2);
        ell(75, hy + 7, 3.4, 4.4, 1);
        ell(74, hy + 5.3, 1.4, 1.6, 2);
      }
      // Rosy stippled cheeks & sweet gentle smile
      px(57, hy + 11, 1); px(59, hy + 11.5, 1);
      px(78, hy + 11, 1); px(80, hy + 11.5, 1);
      stroke([[65, hy + 13.5], [68.5, hy + 15.8], [72, hy + 13.5]], 1, 1.6);
      // Little white clasp pin under chin
      ell(68, hy + 23, 3.8, 3.4, 2);
      px(68, hy + 23, 1);
    }, 3);

    // 7. Rising healing light motes & radiant sparkles around crystal
    const starPulse = Math.sin(ph * 2) * 0.5 + 0.5;
    star(cryX, cryY - 1, Math.round(4 + starPulse * 4));
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48;
      const mx = cryX + Math.sin(t * Math.PI * 2 + i * 1.9) * (10 + i * 2.5);
      const my = cryY - 6 - t * 24;
      if (my > 10 && mx < 146) {
        if (i % 2 === 0 && t > 0.15 && t < 0.85) {
          star(mx, my, Math.round(Math.sin(t * Math.PI) * 5.5));
        } else {
          const r = 1.6 + Math.sin(t * Math.PI) * 2.2;
          if (r > 1.8) mote(mx, my, r);
        }
      }
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_white_mage_mono;
},
function(){
const char_thief_rogue_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const cross = (gap, w = 1) => (x, y) => {
    const a = ((x + y) % gap + gap) % gap;
    const b = ((x - y) % gap + gap) % gap;
    return (a < w || b < w) ? 1 : 2;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    const xa = Math.max(2, Math.floor(cx - R)), xb = Math.min(N - 3, Math.ceil(cx + R));
    const ya = Math.max(2, Math.floor(cy - R)), yb = Math.min(N - 3, Math.ceil(cy + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 2); px(cx, cy + i, 2); }
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const hop = Math.round(Math.abs(Math.sin(ph * 2)) * 5);
    const bob = -hop;
    const sway = Math.sin(ph * 2) * 5;
    const blink = f === 35 || f === 36;
    main.fill(0);

    // 1. Billowing hooded forest-green cloak sweeping far left
    part(() => {
      poly([
        [62, 68 + bob], [42, 74 + bob + sway * 0.4],
        [20, 86 + bob + sway * 0.9], [16, 102 + bob + sway],
        [27, 106 + bob + sway * 0.7], [22, 118 + bob + sway],
        [38, 121 + bob + sway * 0.6], [56, 114 + bob + sway * 0.2],
        [86, 118 + bob], [96, 82 + bob]
      ], (x, y) => {
        const fold = Math.sin((x + y * 0.7) * 0.24 + sway * 0.14) * 0.16;
        const d = clamp(0.56 + (1 - (x - 16) / 80) * 0.14 + fold, 0.34, 0.88);
        return bay(x, y) < d ? 1 : 2;
      });
      // Bright upper cloak edge rim
      stroke([[60, 70 + bob], [42, 76 + bob + sway * 0.4], [22, 88 + bob + sway * 0.85]], 2, 2);
      // Dynamic fold lines
      stroke([[56, 78 + bob], [38, 98 + bob + sway * 0.6], [28, 114 + bob + sway * 0.8]], 1, 2);
      stroke([[66, 84 + bob], [50, 106 + bob + sway * 0.4]], 1, 2);
    }, 3);

    // 2. Nimble crouched legs & cuffed rogue boots
    part(() => {
      // Back bent leg
      cap(68, 106 + bob, 57, 120 + bob * 0.5, 6.2, 5.2, (x, y) => bay(x, y) < 0.74 ? 1 : 2);
      cap(57, 120 + bob * 0.5, 58, 132, 5.2, 4.6, (x, y) => bay(x, y) < 0.48 ? 1 : 2);
      ell(56, 135, 10.5, 5.5, (x, y) => bay(x, y) < (y < 133 ? 0.32 : 0.75) ? 1 : 2);
      cap(53, 126, 62, 126, 2.8, 2.8, 2);
      // Front nimble leg
      cap(85, 105 + bob, 94, 119 + bob * 0.5, 6.4, 5.4, (x, y) => bay(x, y) < 0.68 ? 1 : 2);
      cap(94, 119 + bob * 0.5, 91, 132, 5.4, 4.8, (x, y) => bay(x, y) < 0.42 ? 1 : 2);
      ell(94, 135, 11, 5.6, (x, y) => bay(x, y) < (y < 133 ? 0.25 : 0.7) ? 1 : 2);
      cap(87, 126, 96, 126, 2.8, 2.8, 2);
    }, 2);

    // 3. Agile tunic, cross-strap leather bandolier, belt
    part(() => {
      poly([
        [61, 69 + bob], [92, 69 + bob],
        [95, 105 + bob], [59, 105 + bob]
      ], (x, y) => {
        const d = clamp(0.46 + (x - 75) / 40 * 0.18, 0.28, 0.72);
        return cross(4, 1)(x, y) === 1 ? 1 : (bay(x, y) < d ? 1 : 2);
      });
      // Diagonal chest leather strap with buckle
      cap(63, 72 + bob, 91, 95 + bob, 3.2, 3.2, 1);
      stroke([[64, 72 + bob], [90, 94 + bob]], 2, 1);
      ell(76, 83 + bob, 3.4, 3.4, 2); px(76, 83 + bob, 1);

      // Belt & waist sash
      poly([[58, 93 + bob], [96, 93 + bob], [96, 100 + bob], [58, 100 + bob]], 1);
      poly([[73, 92 + bob], [82, 92 + bob], [82, 101 + bob], [73, 101 + bob]], 2);
      px(77.5, 96.5 + bob, 1);
      // Cuffed waist tunic flaps
      stroke([[62, 101 + bob], [92, 101 + bob]], 2, 1.4);
    }, 2);

    // 4. Dangling plump coin pouch at hip
    const pSwing = Math.sin(ph * 2 - 0.5) * 3.5;
    const px0 = 56 + pSwing, py0 = 104 + bob;
    part(() => {
      // Tie cord
      cap(62, 96 + bob, px0, py0 - 7, 1.8, 1.8, 2);
      // Ruffled pouch top
      poly([[px0 - 5, py0 - 9], [px0 + 5, py0 - 9], [px0 + 2.5, py0 - 5], [px0 - 2.5, py0 - 5]], 2);
      // Plump pouch body with crisp stipple highlight
      ell(px0, py0 + 2, 9.5, 8.8, (x, y) => {
        const u = (x - px0) / 9.5, v = (y - (py0 + 2)) / 8.8;
        if (u < -0.15 && v < -0.1) return 2;
        return bay(x, y) < clamp(0.28 + u * 0.25 + v * 0.2, 0.1, 0.65) ? 1 : 2;
      });
      // Tie ring & little coin emblem glint
      cap(px0 - 4, py0 - 5, px0 + 4, py0 - 5, 1.6, 1.6, 1);
      px(px0 - 2, py0 + 1, 1); px(px0 + 2, py0 + 3, 1);
      line(px0 - 3, py0 + 7, px0 + 3, py0 + 7, 1, 1);
    }, 2);

    // 5. Raised off-hand clutching cloak & angled curved dagger
    const dagSpin = Math.sin(ph) * 0.35;
    const hx = 104, hy = 86 + bob;
    part(() => {
      // Front arm reaching forward-right
      cap(90, 74 + bob, hx, hy, 5.2, 4.6, (x, y) => bay(x, y) < 0.58 ? 1 : 2);
      // Wrist guard wrap
      cap(hx - 6, hy - 2, hx - 2, hy - 1, 4.8, 4.8, 1);
      line(hx - 5, hy - 5, hx - 4, hy + 2, 2, 1.2);
      ell(hx, hy, 4.8, 4.5, 2);

      // Curved gleaming steel dagger (pointing right-up!)
      const ang = -0.35 + dagSpin;
      const sx = Math.cos(ang), sy = Math.sin(ang), nx = -sy, ny = sx;
      const tipX = hx + sx * 36, tipY = hy + sy * 36 - 4;
      const blade = [
        [hx + sx * 5 + nx * 4, hy + sy * 5 + ny * 4],
        [hx + sx * 22 + nx * 4.5, hy + sy * 22 + ny * 4.5],
        [tipX, tipY],
        [hx + sx * 22 - nx * 3.5, hy + sy * 22 - ny * 3.5],
        [hx + sx * 5 - nx * 4, hy + sy * 5 - ny * 4]
      ];
      poly(blade, (x, y) => {
        const side = (x - (hx + sx * 5)) * nx + (y - (hy + sy * 5)) * ny;
        if (side < 0.2) return 2; // razor white edge
        return bay(x, y) < 0.48 ? 1 : 2; // shaded steel spine
      });
      // Center blood-groove fuller line
      line(hx + sx * 7, hy + sy * 7, hx + sx * 26, hy + sy * 26 - 2, 1, 1);
      // Guard + wrapped pommel
      cap(hx + sx * 4 - nx * 8, hy + sy * 4 - ny * 8, hx + sx * 4 + nx * 8, hy + sy * 4 + ny * 8, 2.3, 2.3, 1);
      cap(hx - sx * 10, hy - sy * 10, hx, hy, 2.5, 2.5, 1);
      ell(hx - sx * 11, hy - sy * 11, 3.2, 3.2, 2);
    }, 2);

    // 6. Deep pointed hood, shadowed recess, glinting white eyes, masked scarf
    const headY = 47 + bob;
    part(() => {
      // Pointed hood peak swooping back-left
      poly([
        [75, headY - 25], [56, headY - 20], [34, headY - 8 + sway * 0.4],
        [24, headY + 4 + sway * 0.5], [46, headY + 12], [58, headY - 2]
      ], (x, y) => {
        const d = clamp(0.54 + (y - headY + 24) * 0.008, 0.42, 0.8);
        return bay(x, y) < d ? 1 : 2;
      });
      // Hood bright top-left highlight crease
      stroke([[74, headY - 22], [56, headY - 17], [37, headY - 6 + sway * 0.3]], 2, 2);

      // Main hood cowl
      ell(76, headY, 24.5, 23, (x, y) => {
        const u = (x - 76) / 24.5, v = (y - headY) / 23;
        return bay(x, y) < clamp(0.58 + u * 0.16 + v * 0.12, 0.38, 0.86) ? 1 : 2;
      });
      // Deep pure-INK shadow opening inside hood!
      ell(79, headY + 4, 17, 16, 1);
      // Hood rim stitched trim highlight
      stroke([[61, headY + 8], [62, headY - 9], [77, headY - 17], [93, headY - 10], [96, headY + 8]], 2, 1.8);

      // Bright sharp rogue eyes glowing fiercely inside the ink shadow
      if (blink) {
        line(68, headY + 2, 76, headY + 3, 2, 1.8);
        line(83, headY + 3, 91, headY + 2, 2, 1.8);
      } else {
        poly([[67, headY - 1], [76, headY + 2], [75, headY + 6], [68, headY + 5]], 2);
        px(73, headY + 3, 1); px(74, headY + 3, 1);
        poly([[82, headY + 2], [91, headY - 1], [90, headY + 5], [83, headY + 6]], 2);
        px(88, headY + 3, 1); px(87, headY + 3, 1);
      }

      // Wrapped cloth neck scarf/mask covering lower face
      poly([
        [57, headY + 12], [97, headY + 12], [96, headY + 25], [76, headY + 27], [58, headY + 24]
      ], (x, y) => {
        const fold = Math.sin(y * 0.8) > 0.35 ? 0.12 : 0.42;
        return bay(x, y) < fold ? 1 : 2;
      });
      stroke([[59, headY + 16], [77, headY + 19], [95, headY + 16]], 1, 1.4);
      stroke([[61, headY + 21], [78, headY + 24], [93, headY + 21]], 1, 1.4);
      // Trailing scarf tail fluttering left
      poly([
        [60, headY + 19], [40, headY + 27 + sway * 0.5], [44, headY + 34 + sway * 0.6], [62, headY + 25]
      ], (x, y) => bay(x, y) < 0.3 ? 1 : 2);
    }, 3);

    // 7. Blade flash sparkle & coin glint
    const glint = Math.sin(ph * 2 - 1.0);
    if (glint > 0.42) {
      const ang = -0.35 + dagSpin;
      star(hx + Math.cos(ang) * 33, hy + Math.sin(ang) * 33 - 4, Math.round((glint - 0.42) * 14));
    }
    const coinG = Math.sin(ph * 2 + 1.4);
    if (coinG > 0.6) star(px0 - 4, py0 - 1, Math.round((coinG - 0.6) * 12));

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_thief_rogue_mono;
},
function(){
const char_martial_monk_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hatch = (gap, dx, dy, w = 1) => (x, y) => (((x * dx + y * dy) % gap + gap) % gap < w ? 1 : 2);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(N - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(N - 3, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const stance = Math.round(Math.sin(ph * 2) * 2.5);
    const rib1 = Math.sin(ph * 2) * 5;
    const rib2 = Math.sin(ph * 2 - 1.1) * 7;
    const punch = Math.pow(Math.max(0, Math.sin(ph)), 2);
    const blink = f === 38 || f === 39;
    main.fill(0);

    // 1. Dynamic streaming red headband ribbons flying left behind head
    part(() => {
      const topR = [
        [60, 38 + stance], [42, 34 + stance + rib1 * 0.5],
        [24, 30 + stance + rib2 * 0.8], [16, 36 + stance + rib2],
        [30, 41 + stance + rib1 * 0.7], [58, 43 + stance]
      ];
      poly(topR, (x, y) => bay(x, y) < 0.62 ? 1 : 2);
      stroke([[56, 39 + stance], [34, 34 + stance + rib1 * 0.6], [20, 34 + stance + rib2 * 0.9]], 2, 1.3);

      const botR = [
        [58, 43 + stance], [40, 48 + stance + rib1 * 0.6],
        [20, 56 + stance + rib2], [28, 63 + stance + rib2 * 0.8],
        [46, 54 + stance + rib1 * 0.5], [60, 47 + stance]
      ];
      poly(botR, (x, y) => hatch(3, 1, 1, 1)(x, y) === 1 ? 1 : (bay(x, y) < 0.55 ? 1 : 2));
      stroke([[56, 46 + stance], [34, 54 + stance + rib1 * 0.7]], 2, 1.1);
    }, 2);

    // 2. Wide martial arts stance baggy trousers & slip-on shoes
    part(() => {
      // Left leg
      poly([
        [60, 99 + stance], [78, 99 + stance],
        [72, 128], [50, 128]
      ], (x, y) => bay(x, y) < (x > 66 ? 0.16 : 0.03) ? 1 : 2);
      stroke([[64, 108 + stance], [57, 122]], 1, 1.4);
      // Right leg
      poly([
        [79, 99 + stance], [98, 99 + stance],
        [108, 128], [86, 128]
      ], (x, y) => bay(x, y) < (x > 91 ? 0.25 : 0.05) ? 1 : 2);
      stroke([[93, 108 + stance], [99, 122]], 1, 1.4);

      // Ankle wraps + martial shoes
      cap(52, 128, 70, 128, 3, 3, 1);
      line(53, 127, 69, 127, 2, 1);
      ell(56, 134, 11.5, 5.5, 1);
      line(48, 132, 62, 131, 2, 1.8);

      cap(88, 128, 106, 128, 3, 3, 1);
      line(89, 127, 105, 127, 2, 1);
      ell(101, 134, 11.5, 5.5, 1);
      line(94, 131, 108, 132, 2, 1.8);
    }, 2);

    // 3. Crisp white sleeveless martial arts gi & black belt with swinging ends
    part(() => {
      poly([
        [58, 66 + stance], [100, 66 + stance],
        [98, 99 + stance], [60, 99 + stance]
      ], (x, y) => {
        const u = (x - 79) / 21;
        return bay(x, y) < clamp(0.02 + Math.max(0, u * 0.2), 0, 0.24) ? 1 : 2;
      });
      // Classic wrap-over V-collar neckline
      stroke([[66, 66 + stance], [80, 88 + stance], [92, 66 + stance]], 1, 2.6);
      stroke([[69, 67 + stance], [79, 83 + stance], [89, 67 + stance]], 2, 1.5);
      // Exposed chest neck V
      poly([[71, 66 + stance], [87, 66 + stance], [79, 81 + stance]], (x, y) => bay(x, y) < 0.08 ? 1 : 2);
      // Dynamic gi fold lines
      stroke([[64, 83 + stance], [70, 95 + stance]], 1, 1.2);
      stroke([[94, 81 + stance], [88, 95 + stance]], 1, 1.2);

      // Thick solid INK black belt
      poly([[58, 93 + stance], [100, 93 + stance], [100, 101 + stance], [58, 101 + stance]], 1);
      stroke([[60, 95 + stance], [98, 95 + stance]], 2, 1);
      // Knot
      ell(79, 97 + stance, 5.5, 4.5, 1);
      line(76, 95 + stance, 82, 95 + stance, 2, 1);
      // Swinging black belt tails
      const bt = rib1 * 0.6;
      poly([[76, 99 + stance], [65 + bt, 118 + stance], [72 + bt, 119 + stance], [80, 100 + stance]], 1);
      poly([[81, 99 + stance], [92 + bt, 118 + stance], [86 + bt, 119 + stance], [79, 100 + stance]], 1);
      line(68 + bt, 114 + stance, 76, 102 + stance, 2, 1);
    }, 2);

    // 4. Back/left arm cocked at chest/side in guard
    part(() => {
      cap(60, 72 + stance, 45, 83 + stance, 6, 5.2, 2);
      cap(45, 83 + stance, 52, 90 + stance, 5.2, 4.8, 2);
      // Wrist cloth wrap
      cap(48, 86 + stance, 53, 89 + stance, 5.4, 5.4, (x, y) => bay(x, y) < 0.55 ? 1 : 2);
      line(47, 86 + stance, 52, 90 + stance, 2, 1);
      // Clenched fist
      ell(56, 86 + stance, 7.2, 6.8, 2);
      line(53, 83 + stance, 53, 87 + stance, 1, 1.1);
      line(56, 83 + stance, 56, 87 + stance, 1, 1.1);
      line(59, 83 + stance, 59, 87 + stance, 1, 1.1);
      line(52, 88 + stance, 61, 88 + stance, 1, 1.2);
    }, 2);

    // 5. Lead/right arm delivering rhythmic guard / kia punch!
    const fx = 114 + Math.round(punch * 13);
    const fy = 78 + stance - Math.round(punch * 3);
    part(() => {
      cap(97, 72 + stance, fx - 10, fy + 2, 6.2, 5.6, 2);
      // Forearm cloth wrap
      cap(fx - 13, fy + 1, fx - 6, fy + 1, 5.8, 5.8, (x, y) => bay(x, y) < 0.6 ? 1 : 2);
      line(fx - 11, fy - 4, fx - 10, fy + 6, 2, 1.2);
      line(fx - 8, fy - 4, fx - 7, fy + 6, 2, 1.2);
      // Big expressive clenched fist
      ell(fx, fy, 8.2, 7.6, 2);
      // Clean curled finger grooves & thumb ridge
      line(fx - 1, fy - 4, fx + 4, fy - 4, 1, 1.1);
      line(fx - 1, fy - 1, fx + 4, fy - 1, 1, 1.1);
      line(fx - 2, fy + 2.5, fx + 4, fy + 2.5, 1, 1.2);
      line(fx - 4, fy - 2, fx - 4, fy + 4, 1, 1.2);
    }, 2);

    // Crisp kinetic impact lines when punching forward
    if (punch > 0.35) {
      part(() => {
        const d = Math.round(punch * 6);
        stroke([[fx + 10, fy - 6], [fx + 15 + d, fy - 9]], 2, 2);
        stroke([[fx + 11, fy], [fx + 17 + d, fy]], 2, 2.2);
        stroke([[fx + 10, fy + 6], [fx + 15 + d, fy + 9]], 2, 2);
      }, 1);
    }

    // 6. Head, spiky hair, red headband, fierce determined grin
    const hy = 46 + stance;
    part(() => {
      // Face oval
      ell(79, hy + 4, 21, 19, 2);
      // Crisp spiky martial-artist ink hair crown
      poly([
        [56, hy - 2], [49, hy - 14], [59, hy - 15], [56, hy - 27],
        [68, hy - 21], [74, hy - 31], [82, hy - 21], [92, hy - 29],
        [93, hy - 17], [106, hy - 19], [100, hy - 7], [105, hy + 2],
        [98, hy + 3], [96, hy - 8], [62, hy - 8], [59, hy + 3]
      ], (x, y) => {
        // Stylized white highlight slashes across spiky ink hair
        if (y < hy - 15 && ((x + y) % 9 < 2) && x < 90) return 2;
        return 1;
      });
      // Red headband wrapping across brow
      poly([[56, hy - 8], [102, hy - 8], [102, hy - 1], [56, hy - 1]], (x, y) => {
        if (y === hy - 6) return 2;
        return bay(x, y) < 0.62 ? 1 : 2;
      });
      // Sideburn tufts
      poly([[57, hy - 1], [61, hy - 1], [59, hy + 10]], 1);
      poly([[97, hy - 1], [101, hy - 1], [99, hy + 10]], 1);

      // Determined eyes + fierce angled eyebrows
      if (blink) {
        line(65, hy + 7, 74, hy + 8, 1, 2);
        line(84, hy + 8, 93, hy + 7, 1, 2);
      } else {
        ell(70, hy + 7.5, 4.0, 4.6, 1);
        ell(68.8, hy + 5.7, 1.6, 1.8, 2);
        ell(88, hy + 7.5, 4.0, 4.6, 1);
        ell(86.8, hy + 5.7, 1.6, 1.8, 2);
        stroke([[64, hy + 1], [75, hy + 4]], 1, 2.2);
        stroke([[83, hy + 4], [94, hy + 1]], 1, 2.2);
      }
      // Confident kiai shout/grin
      poly([[73, hy + 14], [85, hy + 14], [83, hy + 18.5], [75, hy + 18.5]], 1);
      line(74.5, hy + 15.2, 83.5, hy + 15.2, 2, 1.2);
    }, 3);

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_martial_monk_mono;
},
function(){
const char_ranger_scout_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hatch = (gap, dx, dy, w = 1) => (x, y) => (((x * dx + y * dy) % gap + gap) % gap < w ? 1 : 2);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    const xa = Math.max(2, Math.floor(cx - R)), xb = Math.min(N - 3, Math.ceil(cx + R));
    const ya = Math.max(2, Math.floor(cy - R)), yb = Math.min(N - 3, Math.ceil(cy + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.4);
    const sway = Math.sin(ph) * 4.5;
    const lookX = Math.round(Math.sin(ph) * 2.2);
    const blink = f === 28 || f === 29;
    main.fill(0);

    // 1. Short bow & taut string slung diagonally across back (peeking right)
    part(() => {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const a = -1.25 + t * 2.5;
        pts.push([102 + Math.cos(a) * 26, 78 + bob + Math.sin(a) * 34]);
      }
      stroke(pts, 1, 5.2);
      stroke(pts, (x, y) => bay(x, y) < 0.35 ? 1 : 2, 2.4);
      // Bowstring
      line(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1], 1, 1.3);
      // Nock caps
      ell(pts[0][0], pts[0][1], 3, 3, 2);
      ell(pts[pts.length - 1][0], pts[pts.length - 1][1], 3, 3, 2);
    }, 1);

    // 2. Quiver packed with feathered arrows peeking over viewer-left shoulder
    part(() => {
      poly([[40, 56 + bob], [52, 52 + bob], [62, 76 + bob], [50, 80 + bob]], (x, y) => bay(x, y) < 0.52 ? 1 : 2);
      cap(41, 57 + bob, 51, 53 + bob, 2.2, 2.2, 2);
      // Three arrow fletchings
      for (const [dx, dy] of [[-4, -13], [1, -16], [6, -12]]) {
        line(47 + dx * 0.5, 55 + bob, 47 + dx, 55 + bob + dy, 1, 1.8);
        poly([[47 + dx, 55 + bob + dy], [47 + dx - 3, 55 + bob + dy + 5], [47 + dx + 3, 55 + bob + dy + 4]], 2);
        line(47 + dx, 55 + bob + dy, 47 + dx, 55 + bob + dy + 6, 1, 1);
      }
    }, 2);

    // 3. Fluttering leaf-green ranger cloak behind body
    part(() => {
      const cloak = [
        [54, 68 + bob], [35, 76 + bob + sway * 0.35],
        [20, 94 + bob + sway * 0.8], [26, 114 + bob + sway],
        [44, 111 + bob + sway * 0.6], [62, 116 + bob + sway * 0.25],
        [92, 116 + bob], [106, 98 + bob + sway * 0.2], [96, 70 + bob]
      ];
      poly(cloak, (x, y) => {
        const fold = Math.sin((x + y * 0.6) * 0.22 + sway * 0.1) * 0.15;
        return bay(x, y) < clamp(0.5 + fold + (y > 95 ? 0.12 : 0), 0.28, 0.78) ? 1 : 2;
      });
      // Light trim rim + woodcut crease strokes
      stroke([[53, 70 + bob], [36, 78 + bob + sway * 0.35], [22, 94 + bob + sway * 0.75]], 2, 2);
      stroke([[48, 82 + bob], [34, 110 + bob + sway * 0.8]], 1, 1.8);
      stroke([[90, 76 + bob], [99, 102 + bob]], 1, 1.8);
    }, 3);

    // 4. Tall turned-down forest leather boots & legs
    part(() => {
      // Left leg
      cap(67, 109 + bob, 64, 128, 5.8, 5, (x, y) => bay(x, y) < 0.28 ? 1 : 2);
      cap(63, 121, 63, 134, 6.2, 5.6, (x, y) => bay(x, y) < 0.62 ? 1 : 2);
      cap(56, 121, 70, 121, 3.2, 3.2, (x, y) => bay(x, y) < 0.38 ? 1 : 2);
      ell(60, 135, 10.5, 5.2, (x, y) => bay(x, y) < (y < 133 ? 0.38 : 0.78) ? 1 : 2);
      // Right leg
      cap(84, 109 + bob, 88, 128, 5.8, 5, (x, y) => bay(x, y) < 0.34 ? 1 : 2);
      cap(88, 121, 89, 134, 6.2, 5.6, (x, y) => bay(x, y) < 0.68 ? 1 : 2);
      cap(81, 121, 95, 121, 3.2, 3.2, (x, y) => bay(x, y) < 0.44 ? 1 : 2);
      ell(92, 135, 11, 5.2, (x, y) => bay(x, y) < (y < 133 ? 0.44 : 0.8) ? 1 : 2);
    }, 2);

    // 5. Leather jerkin tunic, lacing, scalloped green capelet, buckled belt
    part(() => {
      // Skirt hem
      poly([[58, 95 + bob], [93, 95 + bob], [97, 112 + bob], [55, 112 + bob]], (x, y) => {
        return hatch(4, 1, 1, 1)(x, y) === 1 ? 1 : (bay(x, y) < 0.36 ? 1 : 2);
      });
      // Center slit
      line(76, 100 + bob, 76, 111 + bob, 1, 1.4);
      // Jerkin torso
      poly([[59, 71 + bob], [92, 71 + bob], [92, 96 + bob], [59, 96 + bob]], (x, y) => {
        const u = (x - 75.5) / 17;
        return bay(x, y) < clamp(0.32 + u * 0.16, 0.18, 0.56) ? 1 : 2;
      });
      // Chest lacing crisscross
      for (let i = 0; i < 3; i++) {
        const ly = 75 + bob + i * 5;
        line(72, ly, 79, ly + 3, 2, 1.2);
        line(79, ly, 72, ly + 3, 2, 1.2);
      }
      // Belt + brass buckle + pouch
      poly([[57, 92 + bob], [94, 92 + bob], [94, 98 + bob], [57, 98 + bob]], 1);
      poly([[71, 91 + bob], [80, 91 + bob], [80, 99 + bob], [71, 99 + bob]], 2);
      px(75.5, 95 + bob, 1);
      ell(89, 101 + bob, 5.2, 5, (x, y) => bay(x, y) < 0.42 ? 1 : 2);
      line(85, 99 + bob, 93, 99 + bob, 2, 1);

      // Scalloped leaf-green shoulder mantle
      poly([
        [48, 71 + bob], [102, 71 + bob], [105, 83 + bob],
        [93, 79 + bob], [85, 85 + bob], [75, 79 + bob],
        [66, 85 + bob], [57, 79 + bob], [45, 83 + bob]
      ], (x, y) => bay(x, y) < (y < 76 + bob ? 0.34 : 0.58) ? 1 : 2);
      // Leaf brooch clasp
      ell(76, 72 + bob, 4.8, 3.6, 2);
      px(76, 72 + bob, 1);

      // Arms + gloves
      cap(56, 79 + bob, 48, 94 + bob, 4.8, 4.4, (x, y) => bay(x, y) < 0.38 ? 1 : 2);
      ell(47, 97 + bob, 4.8, 4.8, (x, y) => bay(x, y) < 0.65 ? 1 : 2);
      cap(95, 79 + bob, 104, 93 + bob, 4.8, 4.4, (x, y) => bay(x, y) < 0.44 ? 1 : 2);
      ell(105, 96 + bob, 4.8, 4.8, (x, y) => bay(x, y) < 0.65 ? 1 : 2);
    }, 2);

    // 6. Head, alert eyes scanning left/right, jaunty feathered ranger hat
    const hy = 46 + bob;
    part(() => {
      // Face oval
      ell(76, hy + 5, 19.5, 18, 2);
      // Soft hair framing sides
      poly([[57, hy + 1], [63, hy - 5], [89, hy - 5], [95, hy + 1], [95, hy + 14], [90, hy + 4], [62, hy + 4], [57, hy + 14]], (x, y) => bay(x, y) < 0.56 ? 1 : 2);

      // Eyes scanning left/right
      if (blink) {
        line(65, hy + 7, 72, hy + 8, 1, 1.8);
        line(80, hy + 8, 87, hy + 7, 1, 1.8);
      } else {
        ell(69, hy + 7, 3.6, 4.5, 1);
        ell(68 + lookX * 0.6, hy + 5.2, 1.4, 1.7, 2);
        ell(83, hy + 7, 3.6, 4.5, 1);
        ell(82 + lookX * 0.6, hy + 5.2, 1.4, 1.7, 2);
        line(64, hy + 1, 72, hy + 2.5, 1, 1.5);
        line(80, hy + 2.5, 88, hy + 1, 1, 1.5);
      }
      // Subtle confident scout smirk
      stroke([[73, hy + 15], [77, hy + 16.5], [81, hy + 14.5]], 1, 1.5);

      // Jaunty feathered hat brim + peaked crown
      ell(76, hy - 4, 29, 7.5, (x, y) => bay(x, y) < 0.55 ? 1 : 2, -0.1);
      poly([
        [54, hy - 6], [62, hy - 22], [86, hy - 26], [96, hy - 8], [76, hy - 4]
      ], (x, y) => {
        const d = clamp(0.42 + (x - 70) / 36 * 0.25, 0.22, 0.72);
        return bay(x, y) < d ? 1 : 2;
      });
      // Hat band highlight
      stroke([[56, hy - 6], [76, hy - 4], [95, hy - 10]], 2, 2.2);
      // Long curved white feather plume waving up-left
      const fw = sway * 0.7;
      poly([
        [63, hy - 11], [52, hy - 24 + fw * 0.4], [38, hy - 31 + fw],
        [45, hy - 19 + fw * 0.6], [58, hy - 10]
      ], (x, y) => (x + y) % 5 === 0 ? 1 : 2);
      stroke([[61, hy - 11], [49, hy - 22 + fw * 0.5], [39, hy - 29 + fw]], 1, 1.4);
    }, 3);

    // 7. Gentle drifting forest leaf
    const lt = f / 48;
    const lx = 128 - lt * 108, ly = 116 + Math.sin(lt * Math.PI * 4) * 14;
    if (lx > 12 && lx < 142 && ly > 18 && ly < 142) {
      part(() => {
        ell(lx, ly, 4.5, 2.2, 2, -0.5 + Math.sin(ph * 2) * 0.4);
        line(lx - 3, ly + 1, lx + 3, ly - 1, 1, 1);
      }, 1);
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_ranger_scout_mono;
},
function(){
const char_alchemist_girl_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const cross = (gap, w = 1) => (x, y) => {
    const a = ((x + y) % gap + gap) % gap;
    const b = ((x - y) % gap + gap) % gap;
    return (a < w || b < w) ? 1 : 2;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(N - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(N - 3, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 2); px(cx, cy + i, 2); }
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.8);
    const flLift = Math.round(Math.sin(ph) * 3.5);
    const blink = f === 22 || f === 23 || f === 24;
    main.fill(0);

    // 1. Back wavy hair & fluffy twin braids peeking left/right
    const hy = 48 + bob;
    const braidSway = Math.sin(ph * 2 - 0.6) * 2.5;
    part(() => {
      ell(41 + braidSway, hy + 16, 12, 13, (x, y) => bay(x, y) < 0.36 ? 1 : 2);
      ell(35 + braidSway * 1.2, hy + 28, 9, 9, (x, y) => bay(x, y) < 0.44 ? 1 : 2);
      stroke([[45 + braidSway, hy + 9], [36 + braidSway, hy + 22]], 1, 1.5);
      ell(91 - braidSway, hy + 14, 11, 12, (x, y) => bay(x, y) < 0.46 ? 1 : 2);
      ell(66, hy + 6, 26, 24, (x, y) => bay(x, y) < 0.38 ? 1 : 2);
    }, 3);

    // 2. Leather boots & stockings
    part(() => {
      cap(55, 114 + bob, 54, 127, 5, 4.5, 2);
      ell(53, 133, 9.5, 5.2, (x, y) => bay(x, y) < (y < 131 ? 0.38 : 0.78) ? 1 : 2);
      cap(48, 126, 60, 126, 2.8, 2.8, (x, y) => bay(x, y) < 0.55 ? 1 : 2);

      cap(77, 114 + bob, 78, 127, 5, 4.5, 2);
      ell(81, 133, 9.5, 5.2, (x, y) => bay(x, y) < (y < 131 ? 0.42 : 0.8) ? 1 : 2);
      cap(72, 126, 84, 126, 2.8, 2.8, (x, y) => bay(x, y) < 0.58 ? 1 : 2);
    }, 2);

    // 3. White puffed-sleeve blouse, flared skirt, textured leather apron
    part(() => {
      // Skirt under apron
      poly([[45, 97 + bob], [87, 97 + bob], [96, 121 + bob], [36, 121 + bob]], (x, y) => {
        const fold = Math.sin((x - 66) * 0.28) * 0.12;
        return bay(x, y) < clamp(0.14 + fold + (y > 113 + bob ? 0.15 : 0), 0.04, 0.38) ? 1 : 2;
      });
      // Blouse torso
      poly([[49, 71 + bob], [83, 71 + bob], [85, 98 + bob], [47, 98 + bob]], (x, y) => bay(x, y) < 0.05 ? 1 : 2);
      // Heavy leather apron over blouse & skirt
      poly([
        [54, 77 + bob], [78, 77 + bob],
        [84, 119 + bob], [48, 119 + bob]
      ], (x, y) => {
        const u = (x - 66) / 18;
        return cross(4, 1)(x, y) === 1 ? 1 : (bay(x, y) < clamp(0.46 + u * 0.14, 0.3, 0.68) ? 1 : 2);
      });
      // Apron neck straps & waist belt with buckle
      cap(56, 70 + bob, 57, 81 + bob, 2.3, 2.3, 1);
      cap(76, 70 + bob, 75, 81 + bob, 2.3, 2.3, 1);
      poly([[46, 94 + bob], [86, 94 + bob], [86, 100 + bob], [46, 100 + bob]], 1);
      poly([[62, 93 + bob], [70, 93 + bob], [70, 101 + bob], [62, 101 + bob]], 2);
      px(66, 97 + bob, 1);
      // Front apron pocket holding two tiny corked test tubes!
      poly([[56, 103 + bob], [76, 103 + bob], [75, 114 + bob], [57, 114 + bob]], (x, y) => bay(x, y) < 0.58 ? 1 : 2);
      line(56, 104 + bob, 76, 104 + bob, 2, 1.2);
      cap(61, 103 + bob, 61, 98 + bob, 2.2, 2.2, 2);
      cap(69, 103 + bob, 69, 97 + bob, 2.2, 2.2, 2);
      px(61, 96 + bob, 1); px(69, 95 + bob, 1);

      // Left puffed blouse sleeve + brown glove
      ell(42, 79 + bob, 9.5, 8.5, (x, y) => bay(x, y) < 0.08 ? 1 : 2);
      cap(41, 86 + bob, 36, 99 + bob, 4.5, 4.2, (x, y) => bay(x, y) < 0.55 ? 1 : 2);
      ell(35, 102 + bob, 4.8, 4.8, (x, y) => bay(x, y) < 0.65 ? 1 : 2);
    }, 3);

    // 4. Right arm raised holding glowing round glass potion flask!
    const fx = 116, fy = 82 + bob - flLift;
    part(() => {
      ell(87, 79 + bob, 9, 8, (x, y) => bay(x, y) < 0.1 ? 1 : 2);
      cap(90, 82 + bob, 106, fy + 10, 4.6, 4.2, (x, y) => bay(x, y) < 0.5 ? 1 : 2);
      ell(105, fy + 12, 5.2, 4.8, (x, y) => bay(x, y) < 0.62 ? 1 : 2);
    }, 2);

    part(() => {
      // Round glass flask body
      ell(fx, fy + 6, 18.5, 18.5, (x, y) => {
        const dx = x - fx, dy = y - (fy + 6);
        const r = Math.hypot(dx, dy);
        // Surface wave of bubbling potion inside
        const level = fy + 4 + Math.sin((dx) * 0.28 + ph * 2) * 1.8;
        if (y >= level && r < 16.5) {
          // Dark sparkling alchemical potion with bright internal rim
          if (r > 13.8 && dy > 2) return 2;
          return bay(x, y) < clamp(0.66 + (y - level) * 0.015, 0.52, 0.92) ? 1 : 2;
        }
        // Clear upper glass
        return 2;
      });
      // Flask neck & thick glass lip
      poly([[fx - 6.5, fy - 18], [fx + 6.5, fy - 18], [fx + 6, fy - 8], [fx - 6, fy - 8]], 2);
      cap(fx - 8.5, fy - 18, fx + 8.5, fy - 18, 2.8, 2.8, 2);
      // Curved glass specular crescent on upper-left
      stroke([[fx - 12, fy + 3], [fx - 11, fy - 4], [fx - 6, fy - 8]], 2, 2.6);
      stroke([[fx - 13, fy + 1], [fx - 12, fy - 5]], 1, 1);
      // Surface foam glint rim line
      for (let dx = -15; dx <= 15; dx++) {
        const sy = fy + 4 + Math.sin(dx * 0.28 + ph * 2) * 1.8;
        if (Math.hypot(dx, sy - (fy + 6)) < 16) px(fx + dx, sy, 2);
      }
      // Crisp animated bubbles popping inside potion!
      for (let i = 0; i < 4; i++) {
        const t = ((f + i * 11) % 36) / 36;
        const bx = fx - 9 + i * 6 + Math.sin(t * Math.PI * 2 + i) * 2;
        const by = fy + 19 - t * 14;
        const br = i % 2 === 0 ? 2.6 : 1.9;
        if (Math.hypot(bx - fx, by - (fy + 6)) < 14) {
          ell(bx, by, br, br, 2);
          px(bx - 0.8, by - 0.8, 1);
        }
      }
    }, 2);

    // Rising magic potion sparkles/bubbles floating out of the flask neck
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48;
      const bx = fx + Math.sin(t * Math.PI * 2 + i * 1.7) * 9;
      const by = fy - 22 - t * 32;
      if (by > 10) {
        if (i % 2 === 0) {
          const r = 2 + Math.sin(t * Math.PI) * 2.5;
          part(() => ell(bx, by, r, r, 2), 1);
        } else if (t > 0.12 && t < 0.88) {
          star(bx, by, Math.round(Math.sin(t * Math.PI) * 5.5));
        }
      }
    }

    // 5. Head, cute curious face, fluffy bangs, iconic oversized brass goggles
    part(() => {
      // Face oval
      ell(66, hy + 5, 19.5, 18.2, 2);
      // Hair crown & bangs
      poly([
        [44, hy - 2], [47, hy - 18], [66, hy - 24], [85, hy - 18], [88, hy - 2],
        [83, hy + 4], [76, hy - 3], [69, hy + 5], [63, hy - 3], [56, hy + 5], [49, hy - 2]
      ], (x, y) => {
        if (y < hy - 11 && ((x + y * 2) % 7 < 2)) return 2;
        return bay(x, y) < 0.42 ? 1 : 2;
      });
      // Leather goggle strap around hair
      poly([[43, hy - 14], [89, hy - 14], [89, hy - 7], [43, hy - 7]], 1);

      // Twin big round alchemist goggles pushed up on forehead!
      for (const gx of [55, 77]) {
        // Outer metal goggle housing
        ell(gx, hy - 11, 10.5, 9.8, (x, y) => bay(x, y) < 0.65 ? 1 : 2);
        // Thick inner lens ring
        ell(gx, hy - 11, 7.6, 7.0, 2);
        // Diagonal glass reflection shine streaks
        line(gx - 4.5, hy - 8.5, gx - 0.5, hy - 14.5, 1, 1.3);
        line(gx + 0.5, hy - 7.5, gx + 4.5, hy - 13.5, 1, 1.3);
        // Rim rivet
        px(gx, hy - 20, 2);
      }
      // Goggle nose bridge strap
      cap(63, hy - 11, 69, hy - 11, 2.2, 2.2, 1);

      // Eyes
      if (blink) {
        stroke([[55, hy + 7], [59, hy + 9], [63, hy + 7]], 1, 1.8);
        stroke([[70, hy + 7], [74, hy + 9], [78, hy + 7]], 1, 1.8);
      } else {
        ell(59, hy + 7.5, 3.8, 4.7, 1);
        ell(57.8, hy + 5.7, 1.6, 1.8, 2);
        ell(74, hy + 7.5, 3.8, 4.7, 1);
        ell(72.8, hy + 5.7, 1.6, 1.8, 2);
      }
      // Curious smile & blush specks
      px(53, hy + 12, 1); px(55, hy + 12, 1);
      px(78, hy + 12, 1); px(80, hy + 12, 1);
      stroke([[63, hy + 15], [66.5, hy + 17.5], [70, hy + 14.5]], 1, 1.7);
    }, 3);

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_alchemist_girl_mono;
},
function(){
const char_chef_cook_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hatch = (gap, dx, dy, w = 1) => (x, y) => (((x * dx + y * dy) % gap + gap) % gap < w ? 1 : 2);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    const xa = Math.max(2, Math.floor(cx - R)), xb = Math.min(N - 3, Math.ceil(cx + R));
    const ya = Math.max(2, Math.floor(cy - R)), yb = Math.min(N - 3, Math.ceil(cy + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, 2); px(cx, cy + i, 2); }
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.8);
    const waveAng = Math.sin(ph * 2) * 0.28;
    const blink = f === 32 || f === 33 || f === 34;
    main.fill(0);

    // 1. Dark trousers & sturdy kitchen shoes
    part(() => {
      poly([[52, 114 + bob], [68, 114 + bob], [66, 130], [50, 130]], (x, y) => bay(x, y) < 0.72 ? 1 : 2);
      poly([[70, 114 + bob], [86, 114 + bob], [88, 130], [72, 130]], (x, y) => bay(x, y) < 0.78 ? 1 : 2);
      ell(54, 135, 10.5, 5.2, 1);
      line(47, 133, 60, 132, 2, 1.5);
      ell(84, 135, 10.5, 5.2, 1);
      line(77, 132, 91, 133, 2, 1.5);
    }, 2);

    // 2. White double-breasted chef jacket, buttons, apron, red neckerchief
    part(() => {
      // Lower apron wrapped over waist
      poly([[46, 102 + bob], [92, 102 + bob], [94, 122 + bob], [44, 122 + bob]], (x, y) => {
        const fold = Math.sin((x - 69) * 0.32) * 0.08;
        return bay(x, y) < clamp(0.06 + (x > 75 ? 0.14 : 0) + fold, 0, 0.28) ? 1 : 2;
      });
      // Jacket torso
      poly([[47, 74 + bob], [91, 74 + bob], [93, 105 + bob], [45, 105 + bob]], (x, y) => {
        const u = (x - 69) / 22;
        return bay(x, y) < clamp(0.02 + Math.max(0, u * 0.18), 0, 0.24) ? 1 : 2;
      });
      // Double-breasted center seam + 2 columns of crisp buttons
      line(67, 78 + bob, 67, 102 + bob, 1, 1.5);
      for (let i = 0; i < 3; i++) {
        const by = 84 + bob + i * 7;
        ell(61, by, 2.1, 2.1, 1); px(60.5, by - 0.5, 2);
        ell(75, by, 2.1, 2.1, 1); px(74.5, by - 0.5, 2);
      }
      // Waist sash band
      poly([[45, 102 + bob], [93, 102 + bob], [93, 107 + bob], [45, 107 + bob]], (x, y) => bay(x, y) < 0.48 ? 1 : 2);
      // Left arm cheerfully resting near hip
      cap(46, 79 + bob, 36, 97 + bob, 5.8, 5.2, (x, y) => bay(x, y) < 0.08 ? 1 : 2);
      cap(32, 95 + bob, 42, 96 + bob, 2.4, 2.4, 1);
      ell(37, 102 + bob, 5.4, 5, 2);

      // Iconic knotted red neckerchief at collar (rich dark hatched/Bayer)
      poly([[55, 74 + bob], [83, 74 + bob], [79, 82 + bob], [59, 82 + bob]], (x, y) => bay(x, y) < 0.62 ? 1 : 2);
      // Hanging triangular scarf tip
      poly([[64, 80 + bob], [74, 80 + bob], [72, 92 + bob], [66, 88 + bob]], (x, y) => hatch(3, 1, 1, 1)(x, y) === 1 ? 1 : (bay(x, y) < 0.55 ? 1 : 2));
      ell(69, 80 + bob, 4.2, 3.6, (x, y) => bay(x, y) < 0.42 ? 1 : 2);
    }, 3);

    // 3. Right arm waving wooden spatula energetically!
    const hx = 109, hy = 82 + bob - Math.round(Math.sin(ph * 2) * 3);
    part(() => {
      cap(90, 79 + bob, hx - 4, hy + 4, 5.8, 5.2, (x, y) => bay(x, y) < 0.14 ? 1 : 2);
      ell(hx, hy, 5.5, 5.2, 2);
      // Rotating wooden spatula
      const ang = -1.25 + waveAng;
      const sx = Math.cos(ang), sy = Math.sin(ang), nx = -sy, ny = sx;
      const p0x = hx - sx * 6, p0y = hy - sy * 6;
      const p1x = hx + sx * 24, p1y = hy + sy * 24;
      cap(p0x, p0y, p1x, p1y, 2.5, 2.2, (x, y) => bay(x, y) < 0.5 ? 1 : 2);
      // Wide rounded wooden spatula paddle (bright clean face + wood slots)
      const spCx = hx + sx * 34, spCy = hy + sy * 34;
      poly([
        [p1x + nx * 6.5, p1y + ny * 6.5],
        [spCx + sx * 7 + nx * 8.5, spCy + sy * 7 + ny * 8.5],
        [spCx + sx * 9, spCy + sy * 9],
        [spCx + sx * 7 - nx * 8.5, spCy + sy * 7 - ny * 8.5],
        [p1x - nx * 6.5, p1y - ny * 6.5]
      ], (x, y) => {
        const g = (x - spCx) * nx + (y - spCy) * ny;
        if (g < -2) return 2;
        return bay(x, y) < clamp(0.14 + Math.max(0, g * 0.03), 0.04, 0.36) ? 1 : 2;
      });
      // Wood slot cut-outs in spatula
      line(spCx - sx * 3 + nx * 3.2, spCy - sy * 3 + ny * 3.2, spCx + sx * 4 + nx * 3.2, spCy + sy * 4 + ny * 3.2, 1, 1.6);
      line(spCx - sx * 3 - nx * 3.2, spCy - sy * 3 - ny * 3.2, spCx + sx * 4 - nx * 3.2, spCy + sy * 4 - ny * 3.2, 1, 1.6);
    }, 2);

    // 4. Smiling chef head + tall pleated fluffy white toque hat!
    const hy0 = 59 + bob;
    part(() => {
      // Hair wisps under hat
      poly([[47, hy0 - 2], [91, hy0 - 2], [91, hy0 + 8], [86, hy0 + 2], [52, hy0 + 2], [47, hy0 + 8]], (x, y) => bay(x, y) < 0.6 ? 1 : 2);
      // Warm round face
      ell(69, hy0 + 6, 19.5, 16.5, 2);
      // Ears
      ell(49, hy0 + 6, 3.6, 4.4, 2);
      ell(89, hy0 + 6, 3.6, 4.4, 2);
      // Happy eyes
      if (blink) {
        stroke([[58, hy0 + 6], [62, hy0 + 4], [66, hy0 + 6]], 1, 1.8);
        stroke([[72, hy0 + 6], [76, hy0 + 4], [80, hy0 + 6]], 1, 1.8);
      } else {
        ell(62, hy0 + 5.5, 3.2, 4.0, 1);
        ell(61, hy0 + 4, 1.3, 1.5, 2);
        ell(76, hy0 + 5.5, 3.2, 4.0, 1);
        ell(75, hy0 + 4, 1.3, 1.5, 2);
      }
      // Rosy stippled cheeks & joyful clean smile
      px(56, hy0 + 10, 1); px(58, hy0 + 10.5, 1);
      px(80, hy0 + 10, 1); px(82, hy0 + 10.5, 1);
      stroke([[63, hy0 + 12.5], [69, hy0 + 16.5], [75, hy0 + 12.5]], 1, 2);

      // Tall white chef toque hat band
      poly([[47, hy0 - 15], [91, hy0 - 15], [91, hy0 - 2], [47, hy0 - 2]], (x, y) => {
        const u = (x - 69) / 22;
        return bay(x, y) < clamp(0.03 + Math.max(0, u * 0.25), 0, 0.32) ? 1 : 2;
      });
      // Fluffy pleated toque mushroom crown!
      ell(51, hy0 - 26, 13.5, 12.5, (x, y) => bay(x, y) < 0.04 ? 1 : 2);
      ell(69, hy0 - 30, 18.5, 13.5, (x, y) => {
        const u = (x - 69) / 18.5;
        return bay(x, y) < clamp(0.02 + Math.max(0, u * 0.18), 0, 0.24) ? 1 : 2;
      });
      ell(87, hy0 - 26, 13.5, 12.5, (x, y) => bay(x, y) < clamp(0.18 + (x - 78) * 0.02, 0.1, 0.42) ? 1 : 2);
      // Merge pleated body connecting crown to band
      poly([[46, hy0 - 25], [92, hy0 - 25], [91, hy0 - 14], [47, hy0 - 14]], (x, y) => {
        const u = (x - 69) / 23;
        return bay(x, y) < clamp(0.04 + Math.max(0, u * 0.24), 0, 0.3) ? 1 : 2;
      });
      // Clean vertical hat pleats
      stroke([[56, hy0 - 15], [54, hy0 - 26]], 1, 1.4);
      stroke([[65, hy0 - 15], [64, hy0 - 30]], 1, 1.4);
      stroke([[74, hy0 - 15], [75, hy0 - 30]], 1, 1.4);
      stroke([[83, hy0 - 15], [84, hy0 - 26]], 1, 1.4);
    }, 3);

    // 5. Rising delicious aroma wisps & twinkle stars near spatula
    for (let i = 0; i < 2; i++) {
      const ox = 114 + i * 16;
      const pts = [];
      for (let k = 0; k <= 14; k++) {
        const t = ((k - f * 0.45 + i * 7 + 48) % 16);
        if (t > 11) continue;
        const wx = ox + Math.sin(k * 0.55 - ph * 2 + i) * 3.2;
        const wy = 44 - k * 2.1;
        if (wy > 12 && wx < 145) pts.push([wx, wy]);
      }
      if (pts.length > 2) {
        part(() => {
          for (const [wx, wy] of pts) ell(wx, wy, 1.9, 1.9, 2);
        }, 1);
      }
    }
    const sp = Math.sin(ph * 2 - 0.5);
    if (sp > 0.3) star(124, 28, Math.round((sp - 0.3) * 10));
    const sp2 = Math.sin(ph * 2 + 1.9);
    if (sp2 > 0.45) star(36, 36, Math.round((sp2 - 0.45) * 10));

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_chef_cook_mono;
},
function(){
const char_mail_carrier_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const cross = (gap, w = 1) => (x, y) => {
    const a = ((x + y) % gap + gap) % gap;
    const b = ((x - y) % gap + gap) % gap;
    return (a < w || b < w) ? 1 : 2;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    const xa = Math.max(2, Math.floor(cx - R)), xb = Math.min(N - 3, Math.ceil(cx + R));
    const ya = Math.max(2, Math.floor(cy - R)), yb = Math.min(N - 3, Math.ceil(cy + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const step = Math.sin(ph * 2);
    const bob = Math.round(Math.abs(step) * 2.5);
    const legL = Math.round(step * 4);
    const legR = -legL;
    const blink = f === 20 || f === 21;
    main.fill(0);

    // 1. Stepping legs & dark shiny carrier shoes (subtle rim highlights)
    part(() => {
      cap(63, 108 - bob, 61, 129 - Math.max(0, legL), 6.2, 5.4, (x, y) => x < 59 ? (bay(x, y) < 0.34 ? 1 : 2) : (bay(x, y) < 0.64 ? 1 : 2));
      ell(58, 134 - Math.max(0, legL), 10.5, 5.2, 1);
      line(51, 132 - Math.max(0, legL), 64, 131 - Math.max(0, legL), 2, 1.4);

      cap(81, 108 - bob, 84, 129 - Math.max(0, legR), 6.2, 5.4, (x, y) => x < 81 ? (bay(x, y) < 0.38 ? 1 : 2) : (bay(x, y) < 0.68 ? 1 : 2));
      ell(87, 134 - Math.max(0, legR), 10.5, 5.2, 1);
      line(80, 131 - Math.max(0, legR), 94, 132 - Math.max(0, legR), 2, 1.4);
    }, 2);

    // 2. Blue uniform jacket, white collar, cross-strap satchel
    part(() => {
      poly([[52, 72 - bob], [92, 72 - bob], [94, 111 - bob], [50, 111 - bob]], (x, y) => {
        const u = (x - 72) / 20;
        return bay(x, y) < clamp(0.42 + u * 0.16, 0.28, 0.65) ? 1 : 2;
      });
      // Crisp shirt collar & button placket
      poly([[63, 72 - bob], [81, 72 - bob], [72, 83 - bob]], 2);
      line(72, 82 - bob, 72, 109 - bob, 1, 1.5);
      for (const by of [88, 95, 102]) {
        ell(72, by - bob, 1.9, 1.9, 2);
      }
      // Pocket badge on chest
      poly([[78, 81 - bob], [88, 81 - bob], [88, 86 - bob], [78, 86 - bob]], 2);
      line(80, 83.5 - bob, 86, 83.5 - bob, 1, 1);
      // Belt & buckle
      poly([[50, 101 - bob], [94, 101 - bob], [94, 106 - bob], [50, 106 - bob]], 1);
      poly([[68, 100 - bob], [76, 100 - bob], [76, 107 - bob], [68, 107 - bob]], 2);
      // Diagonal leather satchel strap
      cap(86, 73 - bob, 50, 102 - bob, 3.2, 3.2, 1);
      stroke([[85, 74 - bob], [51, 101 - bob]], 2, 1);

      // Left arm swinging beside satchel
      cap(52, 77 - bob, 44, 96 - bob - step * 2, 5.2, 4.6, (x, y) => bay(x, y) < 0.48 ? 1 : 2);
      ell(43, 98 - bob - step * 2, 4.8, 4.5, 2);
    }, 3);

    // 3. Large leather mail satchel at hip with white letters peeking out!
    const bagY = 104 - bob + Math.round(Math.abs(step) * 1.2);
    part(() => {
      // Back flap + white letters sticking out above opening
      poly([[24, bagY - 11], [54, bagY - 11], [54, bagY + 12], [24, bagY + 12]], (x, y) => {
        return cross(4, 1)(x, y) === 1 ? 1 : (bay(x, y) < 0.48 ? 1 : 2);
      });
      // Two bright white envelopes peeking neatly out of top!
      poly([[28, bagY - 18], [44, bagY - 22], [47, bagY - 8], [31, bagY - 4]], 2);
      stroke([[28, bagY - 18], [38, bagY - 11], [44, bagY - 22]], 1, 1.3);
      poly([[37, bagY - 17], [51, bagY - 19], [52, bagY - 7], [38, bagY - 6]], 2);
      stroke([[37, bagY - 17], [45, bagY - 11], [51, bagY - 19]], 1, 1.3);
      // Satchel leather front flap & brass buckle clasp
      poly([[23, bagY - 8], [55, bagY - 8], [53, bagY + 4], [25, bagY + 4]], (x, y) => bay(x, y) < 0.56 ? 1 : 2);
      stroke([[25, bagY - 6], [53, bagY - 6]], 2, 1);
      poly([[36, bagY + 1], [42, bagY + 1], [42, bagY + 8], [36, bagY + 8]], 2);
      px(39, bagY + 4.5, 1);
    }, 2);

    // 4. Right arm extended cheerfully offering a crisp white letter!
    const lLift = Math.round(step * 3.5);
    const ex = 122, ey = 80 - bob - lLift;
    part(() => {
      cap(90, 77 - bob, 108, ey + 6, 5.2, 4.6, (x, y) => bay(x, y) < 0.52 ? 1 : 2);
      cap(103, ey + 4, 107, ey + 6, 4.8, 4.8, 2);
      // Crisp white envelope tilted dynamically
      poly([
        [ex - 14, ey - 10], [ex + 14, ey - 16],
        [ex + 18, ey + 4], [ex - 10, ey + 10]
      ], 2);
      // Envelope triangle flap + red/dark wax stamp seal
      stroke([[ex - 14, ey - 10], [ex + 3, ey - 1], [ex + 14, ey - 16]], 1, 1.5);
      stroke([[ex - 10, ey + 10], [ex - 2, ey - 2]], 1, 1);
      stroke([[ex + 18, ey + 4], [ex + 7, ey - 4]], 1, 1);
      ell(ex + 3, ey - 2, 3, 3, (x, y) => bay(x, y) < 0.62 ? 1 : 2);
      // Friendly hand holding bottom corner
      ell(ex - 10, ey + 6, 5, 4.6, 2);
    }, 2);

    // 5. Head, friendly smile, iconic peaked red postal cap with badge
    const hy = 49 - bob;
    part(() => {
      ell(72, hy + 5, 19.5, 17.5, 2);
      // Neat short hair under cap
      poly([[52, hy + 1], [92, hy + 1], [92, hy + 11], [87, hy + 3], [57, hy + 3], [52, hy + 11]], (x, y) => bay(x, y) < 0.72 ? 1 : 2);
      // Ears
      ell(52, hy + 6, 3.6, 4.4, 2);
      ell(92, hy + 6, 3.6, 4.4, 2);
      // Eyes
      if (blink) {
        stroke([[61, hy + 6], [65, hy + 8], [69, hy + 6]], 1, 1.8);
        stroke([[75, hy + 6], [79, hy + 8], [83, hy + 6]], 1, 1.8);
      } else {
        ell(65, hy + 6.5, 3.4, 4.3, 1);
        ell(64, hy + 4.8, 1.4, 1.6, 2);
        ell(79, hy + 6.5, 3.4, 4.3, 1);
        ell(78, hy + 4.8, 1.4, 1.6, 2);
      }
      // Rosy specks & friendly open smile
      px(59, hy + 11, 1); px(61, hy + 11, 1);
      px(83, hy + 11, 1); px(85, hy + 11, 1);
      stroke([[67, hy + 14], [72, hy + 17], [77, hy + 14]], 1, 1.8);

      // Peaked mail carrier cap crown
      ell(72, hy - 14, 24, 13, (x, y) => {
        const u = (x - 72) / 24;
        if (u < -0.25 && y < hy - 15) return bay(x, y) < 0.2 ? 1 : 2;
        return bay(x, y) < clamp(0.46 + u * 0.22, 0.25, 0.74) ? 1 : 2;
      });
      // Cap band & shiny curved visor brim
      poly([[50, hy - 8], [94, hy - 8], [94, hy - 2], [50, hy - 2]], 1);
      poly([[52, hy - 2], [96, hy - 2], [100, hy + 3], [58, hy + 3]], 1);
      stroke([[56, hy - 0.5], [90, hy - 0.5]], 2, 1.3);
      // White postal emblem badge on front of cap
      ell(73, hy - 14, 5.2, 4.6, 2);
      line(70, hy - 14, 76, hy - 14, 1, 1.3);
      line(70, hy - 16, 76, hy - 16, 1, 1.3);
      line(70, hy - 12, 76, hy - 12, 1, 1.3);
    }, 3);

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_mail_carrier_mono;
},
function(){
const char_bus_driver_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(N - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(N - 3, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function ring(cx, cy, rOut, rIn, c) {
    const xa = Math.max(2, Math.floor(cx - rOut - 1)), xb = Math.min(N - 3, Math.ceil(cx + rOut + 1));
    const ya = Math.max(2, Math.floor(cy - rOut - 1)), yb = Math.min(N - 3, Math.ceil(cy + rOut + 1));
    const ro2 = rOut * rOut, ri2 = rIn * rIn;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d2 <= ro2 && d2 >= ri2) px(x, y, c);
    }
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.4);
    const turn = Math.sin(ph); // safety check left/right & steering turn
    const headShift = Math.round(turn * 2.5);
    const wheelAng = turn * 0.45;
    const blink = f === 19 || f === 20 || f === 21;
    main.fill(0);

    // 1. Navy uniform trousers & neat black shoes (brightened rim highlights for clean separation)
    part(() => {
      poly([[56, 110 + bob], [76, 110 + bob], [74, 130], [54, 130]], (x, y) => {
        if (x < 60) return bay(x, y) < 0.35 ? 1 : 2;
        return bay(x, y) < 0.68 ? 1 : 2;
      });
      poly([[80, 110 + bob], [100, 110 + bob], [102, 130], [82, 130]], (x, y) => {
        if (x < 85) return bay(x, y) < 0.42 ? 1 : 2;
        return bay(x, y) < 0.76 ? 1 : 2;
      });
      ell(59, 135, 11, 5.2, 1);
      line(52, 133, 66, 132, 2, 1.4);
      ell(97, 135, 11, 5.2, 1);
      line(90, 132, 104, 133, 2, 1.4);
    }, 2);

    // 2. Navy uniform jacket, crisp white shirt, necktie, epaulettes, gold buttons
    part(() => {
      poly([[47, 70 + bob], [109, 70 + bob], [104, 114 + bob], [52, 114 + bob]], (x, y) => {
        const u = (x - 78) / 31;
        return bay(x, y) < clamp(0.5 + u * 0.16, 0.34, 0.76) ? 1 : 2;
      });
      // Jacket lapels highlight
      stroke([[63, 71 + bob], [72, 92 + bob]], 2, 1.8);
      stroke([[93, 71 + bob], [84, 92 + bob]], 2, 1.8);
      // White shirt V & sharp necktie
      poly([[66, 70 + bob], [90, 70 + bob], [78, 92 + bob]], 2);
      poly([[75, 72 + bob], [81, 72 + bob], [80, 77 + bob], [82, 87 + bob], [78, 92 + bob], [74, 87 + bob], [76, 77 + bob]], 1);
      line(77, 74 + bob, 79, 74 + bob, 2, 1);
      // Epaulette straps on shoulders
      poly([[47, 70 + bob], [60, 70 + bob], [60, 74 + bob], [47, 74 + bob]], 2);
      poly([[96, 70 + bob], [109, 70 + bob], [109, 74 + bob], [96, 74 + bob]], 2);
      // Nameplate badge
      poly([[88, 82 + bob], [98, 82 + bob], [98, 86 + bob], [88, 86 + bob]], 2);
      // Uniform sleeve sides
      cap(48, 76 + bob, 42, 97 + bob, 6.2, 5.5, (x, y) => bay(x, y) < 0.66 ? 1 : 2);
      cap(108, 76 + bob, 114, 97 + bob, 6.2, 5.5, (x, y) => bay(x, y) < 0.72 ? 1 : 2);
    }, 3);

    // 3. Prominent rotating steering wheel + crisp white gloved hands!
    const wx = 78, wy = 101 + bob;
    const wr = 24;
    part(() => {
      // Steering column peeking underneath wheel
      poly([[73, wy + 18], [83, wy + 18], [84, wy + 31], [72, wy + 31]], (x, y) => bay(x, y) < 0.55 ? 1 : 2);
      // Thick dark wheel spokes rotated by wheelAng!
      for (const a0 of [Math.PI, 0, Math.PI * 0.5]) {
        const a = a0 + wheelAng;
        cap(wx, wy, wx + Math.cos(a) * (wr - 2), wy + Math.sin(a) * (wr - 2), 3.6, 3.0, (x, y) => bay(x, y) < 0.55 ? 1 : 2);
      }
      // Outer thick steering wheel rim
      ring(wx, wy, wr, wr - 6.8, (x, y) => {
        const ny = (y - wy) / wr, nx = (x - wx) / wr;
        if (ny < -0.25 && nx < 0.35) return 2; // crisp bright highlight arc on wheel rim
        return bay(x, y) < clamp(0.65 + ny * 0.25, 0.35, 0.92) ? 1 : 2;
      });
      // Center horn pad
      ell(wx, wy, 7.6, 6.8, (x, y) => bay(x, y) < 0.3 ? 1 : 2);
      ell(wx, wy, 3.2, 2.8, 1);

      // Iconic white gloved driver hands gripping left & right rim!
      const glx = wx + Math.cos(Math.PI + wheelAng * 0.7) * (wr - 3.5);
      const gly = wy + Math.sin(Math.PI + wheelAng * 0.7) * (wr - 3.5);
      const grx = wx + Math.cos(wheelAng * 0.7) * (wr - 3.5);
      const gry = wy + Math.sin(wheelAng * 0.7) * (wr - 3.5);
      // White cuffs
      cap(glx - 9, gly + 2, glx - 3, gly + 1, 5.2, 5.2, 2);
      cap(grx + 9, gry + 2, grx + 3, gry + 1, 5.2, 5.2, 2);
      // Gloves
      ell(glx, gly, 7.2, 6.2, 2);
      line(glx - 3, gly - 2, glx + 4, gly - 2, 1, 1.3);
      line(glx - 3, gly + 2, glx + 4, gly + 2, 1, 1.3);
      ell(grx, gry, 7.2, 6.2, 2);
      line(grx - 4, gry - 2, grx + 3, gry - 2, 1, 1.3);
      line(grx - 4, gry + 2, grx + 3, gry + 2, 1, 1.3);
    }, 2);

    // 4. Head, eyes checking mirrors left/right, peaked navy driver cap
    const hx = 78 + headShift * 0.5, hy = 46 + bob;
    part(() => {
      ell(hx, hy + 6, 20.5, 18.5, 2);
      // Neat side hair
      poly([[hx - 20, hy + 1], [hx + 20, hy + 1], [hx + 20, hy + 12], [hx + 15, hy + 4], [hx - 15, hy + 4], [hx - 20, hy + 12]], (x, y) => bay(x, y) < 0.72 ? 1 : 2);
      ell(hx - 20, hy + 7, 3.6, 4.4, 2);
      ell(hx + 20, hy + 7, 3.6, 4.4, 2);

      // Eyes glancing left & right for safety check
      if (blink) {
        stroke([[hx - 12, hy + 7], [hx - 7, hy + 9], [hx - 2, hy + 7]], 1, 1.8);
        stroke([[hx + 2, hy + 7], [hx + 7, hy + 9], [hx + 12, hy + 7]], 1, 1.8);
      } else {
        const pxShift = headShift * 0.75;
        ell(hx - 7.5 + pxShift * 0.35, hy + 7, 3.4, 4.2, 1);
        ell(hx - 8.5 + pxShift * 0.5, hy + 5.3, 1.3, 1.6, 2);
        ell(hx + 7.5 + pxShift * 0.35, hy + 7, 3.4, 4.2, 1);
        ell(hx + 6.5 + pxShift * 0.5, hy + 5.3, 1.3, 1.6, 2);
        line(hx - 12, hy + 1.5, hx - 3, hy + 2.5, 1, 1.7);
        line(hx + 3, hy + 2.5, hx + 12, hy + 1.5, 1, 1.7);
      }
      // Dependable warm smile
      stroke([[hx - 5, hy + 15], [hx, hy + 17.5], [hx + 5, hy + 15]], 1, 1.8);

      // Tall structured peaked driver cap (solid dark navy + crisp white crown edge)
      poly([
        [hx - 24, hy - 8], [hx - 29, hy - 20], [hx, hy - 27],
        [hx + 29, hy - 20], [hx + 24, hy - 8]
      ], (x, y) => {
        const u = (x - hx) / 28, v = (y - (hy - 18)) / 10;
        if (u < -0.1 && v < -0.25) return bay(x, y) < 0.35 ? 1 : 2;
        return bay(x, y) < clamp(0.68 + u * 0.16, 0.5, 0.92) ? 1 : 2;
      });
      // Crisp white cap piping ridge
      stroke([[hx - 27, hy - 19], [hx, hy - 25], [hx + 27, hy - 19]], 2, 1.6);
      // Lower band & glossy curved visor brim
      poly([[hx - 23, hy - 8], [hx + 23, hy - 8], [hx + 23, hy - 1], [hx - 23, hy - 1]], 1);
      ell(hx, hy + 1, 24, 5.2, 1);
      stroke([[hx - 17, hy + 1], [hx + 14, hy + 1]], 2, 1.5);
      // Winged emblem badge on center of cap
      poly([[hx, hy - 21], [hx + 7, hy - 17], [hx + 4, hy - 10], [hx - 4, hy - 10], [hx - 7, hy - 17]], 2);
      ell(hx, hy - 15, 2.5, 2.5, 1);
    }, 3);

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_bus_driver_mono;
},
function(){
const char_waitress_cafe_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, x0b = N, y0b = N, x1b = 0, y1b = 0;

  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === 'function' ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0b) x0b = x; if (x > x1b) x1b = x;
    if (y < y0b) y0b = y; if (y > y1b) y1b = y;
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    const xa = Math.max(2, Math.floor(cx - R)), xb = Math.min(N - 3, Math.ceil(cx + R));
    const ya = Math.max(2, Math.floor(cy - R)), yb = Math.min(N - 3, Math.ceil(cy + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const ya = Math.max(2, Math.floor(lo)), yb = Math.min(N - 3, Math.ceil(hi));
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.round(xs[i])), xb = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, c) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    const xa = Math.max(2, Math.floor(Math.min(ax, bx) - R)), xb = Math.min(N - 3, Math.ceil(Math.max(ax, bx) + R));
    const ya = Math.max(2, Math.floor(Math.min(ay, by) - R)), yb = Math.min(N - 3, Math.ceil(Math.max(ay, by) + R));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      const ex = x - ax - dx * t, ey = y - ay - dy * t, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c); else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function stroke(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = 2) {
    cur = temp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = main;
    if (x1b < x0b) return;
    const r2 = edge * edge + 0.35;
    const ya = Math.max(2, y0b), yb = Math.min(N - 3, y1b);
    const xa = Math.max(2, x0b), xb = Math.min(N - 3, x1b);
    if (edge > 0) {
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let dy = -edge; dy <= edge; dy++) {
          const ty = y + dy; if (ty < 2 || ty > N - 3) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const tx = x + dx; if (tx < 2 || tx > N - 3) continue;
            const ti = ty * N + tx;
            if (!temp[ti]) main[ti] = 1;
          }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      const row = y * N;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const step = Math.sin(ph * 2);
    const bob = Math.round(Math.abs(step) * 2.2);
    const blink = f === 26 || f === 27 || f === 28;
    main.fill(0);

    // 1. Hair back bob/bun silhouette
    const hy = 46 - bob;
    part(() => {
      ell(62, hy + 5, 25, 23, (x, y) => bay(x, y) < 0.62 ? 1 : 2);
      ell(38, hy + 16, 10, 12, (x, y) => bay(x, y) < 0.56 ? 1 : 2);
      ell(86, hy + 16, 9, 11, (x, y) => bay(x, y) < 0.68 ? 1 : 2);
      // White bow holding low bun/tail
      poly([[35, hy + 1], [44, hy + 6], [35, hy + 11]], 2);
    }, 3);

    // 2. Cheerful stepping legs & Mary-Jane shoes
    part(() => {
      cap(50, 116 - bob, 48, 130 - Math.max(0, Math.round(step * 3)), 4.6, 4.2, 2);
      ell(46, 135 - Math.max(0, Math.round(step * 3)), 8.5, 4.8, 1);
      line(41, 133 - Math.max(0, Math.round(step * 3)), 50, 133 - Math.max(0, Math.round(step * 3)), 2, 1.4);

      cap(74, 116 - bob, 76, 130 - Math.max(0, Math.round(-step * 3)), 4.6, 4.2, 2);
      ell(78, 135 - Math.max(0, Math.round(-step * 3)), 8.5, 4.8, 1);
      line(73, 133 - Math.max(0, Math.round(-step * 3)), 82, 133 - Math.max(0, Math.round(-step * 3)), 2, 1.4);
    }, 2);

    // 3. Dark cafe dress & crisp white ruffled apron!
    part(() => {
      // Flared dark cafe skirt
      poly([
        [43, 94 - bob], [81, 94 - bob],
        [95, 122 - bob], [29, 122 - bob]
      ], (x, y) => {
        const fold = Math.sin((x - 62) * 0.25) * 0.14;
        return bay(x, y) < clamp(0.68 + fold, 0.48, 0.88) ? 1 : 2;
      });
      // White ruffled hem trim under skirt
      for (let i = 0; i <= 10; i++) {
        ell(32 + i * 6, 122 - bob, 4.2, 3.6, 2);
      }
      // Bodice
      poly([[46, 70 - bob], [78, 70 - bob], [82, 95 - bob], [42, 95 - bob]], (x, y) => bay(x, y) < 0.72 ? 1 : 2);
      // White collar + cute chest bow
      poly([[48, 70 - bob], [76, 70 - bob], [62, 82 - bob]], 2);
      poly([[56, 75 - bob], [62, 78 - bob], [56, 82 - bob]], 1);
      poly([[68, 75 - bob], [62, 78 - bob], [68, 82 - bob]], 1);
      ell(62, 78.5 - bob, 2.2, 2.2, 2);

      // Iconic crisp WHITE frilly apron over dress!
      poly([[41, 94 - bob], [83, 94 - bob], [88, 117 - bob], [36, 117 - bob]], (x, y) => {
        const fold = Math.sin((x - 62) * 0.35) * 0.08;
        return bay(x, y) < clamp(0.03 + Math.max(0, fold + (x > 72 ? 0.12 : 0)), 0, 0.24) ? 1 : 2;
      });
      // Apron ruffles around hem
      for (let i = 0; i <= 8; i++) {
        ell(38 + i * 6, 117 - bob, 4.0, 3.2, 2);
      }
      // Apron waistband & bib
      poly([[50, 77 - bob], [74, 77 - bob], [77, 94 - bob], [47, 94 - bob]], 2);
      poly([[41, 92 - bob], [83, 92 - bob], [83, 97 - bob], [41, 97 - bob]], 2);
      line(42, 94.5 - bob, 82, 94.5 - bob, 1, 1);
      // Delicate ruffle edge ticks
      for (let i = 0; i <= 6; i++) px(42 + i * 6.5, 116 - bob, 1);

      // Left arm cheerfully bent at waist
      ell(42, 76 - bob, 7.5, 7, (x, y) => bay(x, y) < 0.65 ? 1 : 2);
      cap(39, 80 - bob, 32, 96 - bob, 4.2, 3.8, 2);
      ell(35, 97 - bob, 4.5, 4.2, 2);
    }, 3);

    // 4. Right arm gracefully carrying round serving tray + steaming coffee cup!
    const tx = 114, ty = 85 - bob + Math.round(Math.sin(ph * 2) * 1.2);
    part(() => {
      // Sleeve & extended forearm supporting tray underneath
      ell(82, 76 - bob, 7.5, 7, (x, y) => bay(x, y) < 0.68 ? 1 : 2);
      cap(85, 79 - bob, 102, ty + 7, 4.2, 3.8, 2);
      // White gloved/open supporting hand palm under tray
      ell(106, ty + 5, 7.5, 3.8, 2);

      // Round cafe serving tray (elliptical 3/4 view)
      ell(tx, ty + 1, 25, 7, (x, y) => y > ty + 2 ? 1 : (bay(x, y) < 0.25 ? 1 : 2));
      ell(tx, ty - 1, 23, 5.2, (x, y) => bay(x, y) < 0.08 ? 1 : 2);
      // Saucer with crisp rim shadow
      ell(tx, ty - 3, 13, 3.6, 2);
      stroke([[tx - 11, ty - 2], [tx, ty - 0.5], [tx + 11, ty - 2]], 1, 1.2);
      // Porcelain coffee cup with crisp curve handle & dark coffee surface!
      ell(tx + 9, ty - 12, 4.8, 5.2, 2);
      ell(tx + 9, ty - 12, 2.5, 3, 1);
      poly([
        [tx - 9.5, ty - 18], [tx + 9.5, ty - 18],
        [tx + 7.5, ty - 4], [tx - 7.5, ty - 4]
      ], (x, y) => {
        const u = (x - tx) / 9.5;
        return bay(x, y) < clamp(0.03 + Math.max(0, u * 0.25), 0, 0.34) ? 1 : 2;
      });
      ell(tx, ty - 18, 9.5, 3.2, 2);
      ell(tx, ty - 18, 7.2, 2.1, 1); // rich hot coffee inside cup!
      px(tx - 3, ty - 18.5, 2); px(tx - 2, ty - 18.5, 2); // glossy coffee glint
    }, 2);

    // Rising white-beaded steam wisps curling softly from coffee cup!
    for (let i = 0; i < 2; i++) {
      const sx0 = tx - 3 + i * 7;
      part(() => {
        for (let k = 0; k <= 14; k++) {
          const cycle = (k - f * 0.4 + i * 7 + 48) % 14;
          if (cycle > 9) continue;
          const sx = sx0 + Math.sin(k * 0.52 - ph * 2 + i) * 3.0;
          const sy = ty - 23 - k * 2.2;
          if (sy > 16) ell(sx, sy, k < 10 ? 1.8 : 1.1, k < 10 ? 1.8 : 1.1, 2);
        }
      }, 1);
    }

    // 5. Smiling head + cute ruffled white cafe headband
    part(() => {
      // Face oval
      ell(62, hy + 5, 19.5, 18, 2);
      // Soft hair bangs
      poly([
        [43, hy - 2], [48, hy - 14], [62, hy - 18], [76, hy - 14], [81, hy - 2],
        [77, hy + 4], [71, hy - 3], [64, hy + 4], [58, hy - 3], [52, hy + 4], [47, hy - 2]
      ], (x, y) => {
        if (y < hy - 8 && ((x + y) % 8 < 2)) return 2;
        return bay(x, y) < 0.58 ? 1 : 2;
      });
      // Iconic ruffled white cafe headband across crown!
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI * 1.12 + Math.PI * 0.76 * i / 8;
        const hx = 62 + Math.cos(a) * 20.5, hhy = hy + Math.sin(a) * 19.5;
        ell(hx, hhy - 2, 4.4, 4.2, 2);
      }
      // Subtle center headband crease ticks
      stroke([[45, hy - 10], [62, hy - 17], [79, hy - 10]], 1, 1.3);

      // Eyes
      if (blink) {
        stroke([[51, hy + 7], [55, hy + 5], [59, hy + 7]], 1, 1.8);
        stroke([[66, hy + 7], [70, hy + 5], [74, hy + 7]], 1, 1.8);
      } else {
        ell(55, hy + 7, 3.6, 4.5, 1);
        ell(54, hy + 5.2, 1.5, 1.7, 2);
        ell(70, hy + 7, 3.6, 4.5, 1);
        ell(69, hy + 5.2, 1.5, 1.7, 2);
      }
      // Cheerful rosy specks & open smile
      px(49, hy + 11.5, 1); px(51, hy + 11.5, 1);
      px(73, hy + 11.5, 1); px(75, hy + 11.5, 1);
      stroke([[59, hy + 14.5], [62.5, hy + 17.5], [66, hy + 14.5]], 1, 1.8);
    }, 3);

    for (let i = 0; i < N * N; i++) {
      out[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_waitress_cafe_mono;
}
]);
