window.pixelBatch("6641-mono",[
function(){
const obsidian_lava_ledge_mono = (() => {
  // 溶岩が脈打つ黒曜石の足場　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function putTo(dst, x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    dst[iy * S + ix] = col;
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function polyDist(px, py, pts) {
    let d = 999;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  // Faceted obsidian floating island silhouette (x: 13..143 -> 130px = 83.3%!)
  const topPoly = [
    [22, 62], [44, 46], [85, 42], [126, 48], [142, 64],
    [131, 79], [98, 86], [56, 85], [24, 78]
  ];
  const cliffPoly = [
    [14, 65], [22, 62], [24, 78], [56, 85], [98, 86], [131, 79], [142, 64],
    [140, 82], [129, 102], [120, 118], [108, 103], [96, 128],
    [82, 134], [71, 117], [58, 131], [44, 105], [32, 121], [23, 98], [15, 81]
  ];

  // Crisp jagged vertical rock facet ridges for crystalline obsidian look (lighter cross-hatch vs dark slab!)
  const facets = [
    { poly: [[14, 65], [24, 78], [32, 121], [23, 98], [15, 81]], ink: 0.46, hatch: 1 },
    { poly: [[24, 78], [56, 85], [44, 105], [32, 121]], ink: 0.68, hatch: 2 },
    { poly: [[44, 105], [56, 85], [71, 117], [58, 131]], ink: 0.40, hatch: 0 },
    { poly: [[56, 85], [98, 86], [82, 134], [71, 117]], ink: 0.62, hatch: 2 },
    { poly: [[98, 86], [108, 103], [96, 128], [82, 134]], ink: 0.38, hatch: 1 },
    { poly: [[98, 86], [131, 79], [120, 118], [108, 103]], ink: 0.72, hatch: 2 },
    { poly: [[131, 79], [142, 64], [140, 82], [129, 102], [120, 118]], ink: 0.54, hatch: 1 }
  ];

  // Bake cliff body facets
  for (let y = 40; y <= 138; y++) {
    for (let x = 10; x <= 146; x++) {
      const d = polyDist(x, y, cliffPoly);
      if (d < -0.3) continue;
      if (d < 2.8) {
        putTo(base, x, y, K);
        continue;
      }
      // Assign rock facet plane shading
      let fi = 0;
      for (let i = 0; i < facets.length; i++) {
        if (inPoly(x, y, facets[i].poly)) {
          fi = i;
          break;
        }
      }
      const f = facets[fi];
      const fEdge = polyDist(x, y, f.poly);
      // Razor-crisp obsidian sheen ridge highlights along sharp vertical edges!
      if (fEdge < 2.0) {
        putTo(base, x, y, (fi % 2 === 0 && x < 105) ? W : K);
        continue;
      }
      const v = clamp((y - 75) / 58, 0, 1);
      let ink = f.ink + v * 0.14;
      if (f.hatch === 1 && ((x + y) % 4 === 0)) ink += 0.18;
      if (f.hatch === 2 && ((x - y + 200) % 4 === 0)) ink += 0.16;
      // Glassy diagonal obsidian glint streak on sunlit facets
      if ((fi === 2 || fi === 4) && Math.abs((x - 52) * 0.5 - (y - 96)) < 3.0) {
        ink = 0.08;
      }
      putTo(base, x, y, bayer(x, y) < ink ? K : W);
    }
  }

  // Bake top flat glassy volcanic obsidian plateau
  for (let y = 40; y <= 90; y++) {
    for (let x = 18; x <= 146; x++) {
      const d = polyDist(x, y, topPoly);
      if (d < -0.3) continue;
      if (d < 2.7) {
        putTo(base, x, y, K);
        continue;
      }
      // Sharp crisp top-left obsidian rim catchlight
      if (d < 5.6 && y < 74 && x < 120) {
        putTo(base, x, y, bayer(x, y) < 0.20 ? K : W);
        continue;
      }
      const u = clamp((x - 22) / 120, 0, 1);
      const v = clamp((y - 42) / 44, 0, 1);
      let ink = 0.56 + u * 0.20 + v * 0.12;
      // Angular basalt cleavage planes across plateau
      if (x + y * 0.6 > 125 && x + y * 0.6 < 142) ink -= 0.18;
      if (Math.abs((x - 65) + (y - 60) * 1.4) < 12 && y < 70) ink = 0.26;
      // Engraved obsidian sheen lines
      if ((x - y + 200) % 9 === 0 && ink > 0.45) ink += 0.16;
      putTo(base, x, y, bayer(x, y) < ink ? K : W);
    }
  }

  // Sharp jagged lightning-bolt volcanic magma fissure veins tapering to glowing points!
  const fissures = [
    [[34, 64], [49, 61], [59, 66], [76, 62], [93, 66], [116, 62]],
    [[49, 61], [63, 52], [75, 50]],
    [[76, 62], [80, 74], [86, 84], [83, 101], [85, 119]],
    [[59, 66], [51, 77], [46, 94]],
    [[93, 66], [108, 75], [113, 94]]
  ];

  // Draw sharp tapered incandescent magma cracks with crisp dark scorched obsidian lips!
  function drawLava(pulseVal) {
    const baseCore = 1.15 + pulseVal * 0.9;
    const baseGlow = 2.6 + pulseVal * 1.4;
    const baseLip = 4.2 + pulseVal * 1.3;

    // Pass 1: scorched dark rock lip framing each crack
    for (let f = 0; f < fissures.length; f++) {
      const pts = fissures[f];
      for (let i = 1; i < pts.length; i++) {
        const ax = pts[i - 1][0], ay = pts[i - 1][1];
        const bx = pts[i][0], by = pts[i][1];
        const len = Math.ceil(Math.hypot(bx - ax, by - ay));
        for (let s = 0; s <= len; s++) {
          const u = s / Math.max(1, len);
          const taper = (i === pts.length - 1) ? (1 - u * 0.72) : 1.0;
          const lipW = baseLip * taper;
          const glowW = baseGlow * taper;
          const cx = ax + (bx - ax) * u;
          const cy = ay + (by - ay) * u;
          for (let dy = -Math.ceil(lipW); dy <= Math.ceil(lipW); dy++) {
            for (let dx = -Math.ceil(lipW); dx <= Math.ceil(lipW); dx++) {
              const d = Math.hypot(dx, dy);
              if (d <= lipW && d > glowW) {
                const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
                if (base[iy * S + ix]) putTo(buf, ix, iy, K);
              }
            }
          }
        }
      }
    }

    // Pass 2: stippled heat glow halo
    for (let f = 0; f < fissures.length; f++) {
      const pts = fissures[f];
      for (let i = 1; i < pts.length; i++) {
        const ax = pts[i - 1][0], ay = pts[i - 1][1];
        const bx = pts[i][0], by = pts[i][1];
        const len = Math.ceil(Math.hypot(bx - ax, by - ay));
        for (let s = 0; s <= len; s++) {
          const u = s / Math.max(1, len);
          const taper = (i === pts.length - 1) ? (1 - u * 0.72) : 1.0;
          const glowW = baseGlow * taper;
          const coreW = baseCore * taper;
          const cx = ax + (bx - ax) * u;
          const cy = ay + (by - ay) * u;
          for (let dy = -Math.ceil(glowW); dy <= Math.ceil(glowW); dy++) {
            for (let dx = -Math.ceil(glowW); dx <= Math.ceil(glowW); dx++) {
              const d = Math.hypot(dx, dy);
              if (d <= glowW && d > coreW) {
                const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
                if (base[iy * S + ix]) {
                  const ratio = (d - coreW) / Math.max(0.5, glowW - coreW);
                  putTo(buf, ix, iy, bayer(ix, iy) < ratio * 0.62 ? K : W);
                }
              }
            }
          }
        }
      }
    }

    // Pass 3: razor-bright white-hot molten core tapering cleanly to sharp crack tips!
    for (let f = 0; f < fissures.length; f++) {
      const pts = fissures[f];
      for (let i = 1; i < pts.length; i++) {
        const ax = pts[i - 1][0], ay = pts[i - 1][1];
        const bx = pts[i][0], by = pts[i][1];
        const len = Math.ceil(Math.hypot(bx - ax, by - ay));
        for (let s = 0; s <= len; s++) {
          const u = s / Math.max(1, len);
          const taper = (i === pts.length - 1) ? (1 - u * 0.78) : 1.0;
          const coreW = Math.max(0.6, baseCore * taper);
          const cx = ax + (bx - ax) * u;
          const cy = ay + (by - ay) * u;
          for (let dy = -Math.ceil(coreW); dy <= Math.ceil(coreW); dy++) {
            for (let dx = -Math.ceil(coreW); dx <= Math.ceil(coreW); dx++) {
              if (dx * dx + dy * dy <= coreW * coreW) {
                putTo(buf, cx + dx, cy + dy, W);
              }
            }
          }
        }
      }
    }
  }

  function drawSpark(sx, sy, r) {
    const ri = Math.round(r);
    for (let dy = -ri - 1; dy <= ri + 1; dy++) {
      for (let dx = -ri - 1; dx <= ri + 1; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d <= ri + 1) putTo(buf, sx + dx, sy + dy, d < ri ? W : K);
      }
    }
  }

  const embers = [
    { x: 58, ph: 0, h: 32 },
    { x: 85, ph: 16, h: 38 },
    { x: 108, ph: 30, h: 28 },
    { x: 42, ph: 22, h: 24 }
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const pulseVal = 0.5 + 0.5 * Math.sin(ph * 2);

    buf.set(base);
    drawLava(pulseVal);

    // Floating tiny incandescent lava embers drifting upward from glowing fissures
    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      const u = ((t + e.ph) % 48) / 48;
      if (u < 0.78) {
        const p = u / 0.78;
        const ey = 56 - p * e.h;
        const ex = e.x + Math.sin(p * Math.PI * 2 + i) * 4;
        const r = p < 0.55 ? 2.2 : 1.4;
        drawSpark(ex, ey, r);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return obsidian_lava_ledge_mono;
},
function(){
const knit_pom_earmuffs_mono = (() => {
  // ぽんぽん付き白いニット耳当て　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    buf[iy * S + ix] = col;
  }
  function disc(cx, cy, r, col) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, col);
      }
    }
  }
  function stroke(x0, y0, x1, y1, col, w) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (w <= 1.2) put(x, y, col);
      else disc(x, y, r, col);
    }
  }

  // Fluffy scalloped round pom-pom or wool earmuff cushion
  function drawFluff(cx, cy, r, lobes, shadeBias) {
    const x0 = Math.floor(cx - r - 4), x1 = Math.ceil(cx + r + 4);
    const y0 = Math.floor(cy - r - 4), y1 = Math.ceil(cy + r + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const ang = Math.atan2(dy, dx);
        const fluff = Math.sin(ang * lobes) * 0.065 + Math.cos(ang * (lobes + 3)) * 0.025;
        const d = Math.hypot(dx, dy) / (r * (1 + fluff));
        if (d > 1.07) continue;
        if (d > 0.90) {
          put(x, y, K);
          continue;
        }
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny)));
        const light = clamp(-0.46 * nx - 0.58 * ny + 0.67 * nz, 0, 1);

        // Soft snowy wool shading with gentle rounded stippled lower crescent (never heavy black bottom!)
        let ink = light < 0.62 ? Math.pow((0.62 - light) / 0.62, 1.4) * 0.42 + shadeBias : shadeBias * 0.16;
        // Delicate curved fleece tuft ticks inside shadow rim
        if (d > 0.56 && light < 0.56 && Math.abs(Math.sin(ang * lobes * 0.5 + d * 4)) < 0.15) {
          ink += 0.18;
        }
        // Pure white fluffy highlight patch upper-left
        if (Math.hypot(nx + 0.34, ny + 0.36) < 0.34) ink = 0.0;
        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }
  }

  // Cable-knit braided headband arch overhead
  function drawHeadband(cx, cy, lift) {
    const rMid = 44;
    const halfThick = 11.5;
    const y0 = Math.floor(cy - rMid - halfThick - 4);
    const y1 = Math.ceil(cy + 14);
    const x0 = Math.floor(cx - rMid - halfThick - 4);
    const x1 = Math.ceil(cx + rMid + halfThick + 4);

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - (cy - lift);
        if (dy > 9) continue;
        const r = Math.hypot(dx, dy);
        const off = r - rMid;
        if (Math.abs(off) > halfThick + 2.5) continue;
        if (Math.abs(off) > halfThick - 0.4) {
          put(x, y, K);
          continue;
        }
        const ang = Math.atan2(dy, dx); // -PI..0 across top arch
        const s = (ang + Math.PI) * rMid; // arc length
        const t = off / halfThick;        // -1 inner .. +1 outer

        // Classic braided cable-knit yarn twist!
        const braidPhase = s * 0.33;
        const strand1 = Math.sin(braidPhase) * 0.52;
        const strand2 = -strand1;
        const dist1 = Math.abs(t - strand1);
        const dist2 = Math.abs(t - strand2);
        const rib = Math.sin(s * 0.66);

        let ink = 0.06 + Math.max(0, -t * 0.24); // darker inner headband underside
        if (dx > 10) ink += 0.14;
        // Crisp dark groove lines separating twisted yarn braids
        const onGroove = (dist1 < 0.15 && Math.cos(braidPhase) > 0) ||
                         (dist2 < 0.15 && Math.cos(braidPhase) <= 0);
        if (onGroove) ink = 0.88;
        // Individual knit V-stitches along yarn ridges
        else if ((dist1 < 0.45 || dist2 < 0.45) && Math.abs(rib) > 0.78 && Math.abs(t) < 0.72) {
          ink += 0.32;
        }
        // Bright snowy highlight ridge running along upper edge
        if (t > 0.45 && t < 0.78 && dx < 18) ink *= 0.2;
        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }
  }

  // Clasp cuff connecting cable-knit band to fluffy round ear cushion
  function drawClasp(cx, cy) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const edge = Math.abs(dx) >= 10 || Math.abs(dy) >= 4.5;
        if (edge) put(cx + dx, cy + dy, K);
        else {
          let ink = 0.44 + (dy / 6) * 0.26 + (dx / 12) * 0.16;
          if (dx > -7 && dx < -1 && dy < 2) ink = 0.06; // metallic band highlight
          put(cx + dx, cy + dy, bayer(Math.round(cx + dx), Math.round(cy + dy)) < ink ? K : W);
        }
      }
    }
  }

  function star(cxS, cyS, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let d = -ri - 1; d <= ri + 1; d++) {
      put(cxS + d, cyS - 1, K);
      put(cxS + d, cyS + 1, K);
      put(cxS - 1, cyS + d, K);
      put(cxS + 1, cyS + d, K);
    }
    for (let d = -ri; d <= ri; d++) {
      put(cxS + d, cyS, W);
      put(cxS, cyS + d, W);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bounce = Math.sin(ph * 2) * 3.5;
    const sway = Math.sin(ph) * 2.5;
    const cx = 78;

    // 1. Cable-knit white headband arching cleanly overhead
    drawHeadband(cx, 73, bounce * 0.8);

    // 2. Fluffy white wool ear cushions left & right (x: 18..138 -> 120px = 77%!)
    const lx = 36 + sway * 0.6, rx = 120 + sway * 0.6;
    const ey = 92 - bounce * 0.7;
    drawFluff(lx, ey, 22, 10, 0.04);
    drawFluff(rx, ey, 22, 10, 0.12);

    // 3. Cute metallic clasp cuffs clamping headband into ear pads
    drawClasp(37 + sway * 0.3, 72 - bounce * 0.7);
    drawClasp(119 + sway * 0.3, 72 - bounce * 0.7);

    // 4. Braided yarn cords & bouncing round pom-poms swinging underneath!
    const lpx = 38 + sway * 1.4, lpy = 126 - bounce * 0.2;
    const rpx = 118 + sway * 1.4, rpy = 126 - bounce * 0.2;
    stroke(lx, ey + 17, lpx, lpy - 9, K, 4.0);
    stroke(lx - 0.5, ey + 17, lpx - 0.5, lpy - 9, W, 1.5);
    stroke(rx, ey + 17, rpx, rpy - 9, K, 4.0);
    stroke(rx - 0.5, ey + 17, rpx - 0.5, rpy - 9, W, 1.5);

    drawFluff(lpx, lpy, 12.5, 9, 0.06);
    drawFluff(rpx, rpy, 12.5, 9, 0.12);

    // Cozy tiny sparkles popping warmly beside the soft winter earmuffs
    const r1 = 8 * pulse(t, 4, 10, 14, 20) + 7 * pulse(t, 28, 34, 38, 44);
    const r2 = 7 * pulse(t, 16, 21, 25, 31);
    if (r1 >= 2) star(136, 36, r1);
    if (r2 >= 2) star(20, 44, r2);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return knit_pom_earmuffs_mono;
},
function(){
const spiced_chai_clay_cup_mono = (() => {
  // 素焼きカップの湯気立つチャイ　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function putTo(dst, x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    dst[iy * S + ix] = col;
  }
  function discTo(dst, cx, cy, r, col) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) putTo(dst, x, y, col);
      }
    }
  }

  // Bake rustic red-terracotta handleless clay cup (kulhad) + cinnamon bark stick
  const cx = 74;
  const yRim = 67;
  const yBot = 132;
  const rTop = 44;
  const rBot = 30;
  const ryTop = 18;
  const ryBot = 10;

  // 1. Subtle ground contact shadow beneath clay cup
  for (let x = cx - rBot - 8; x <= cx + rBot + 10; x++) {
    const nx = (x - (cx + 2)) / (rBot + 8);
    if (Math.abs(nx) >= 1) continue;
    for (let dy = 0; dy <= 3; dy++) {
      const py = yBot + ryBot + dy;
      if (bayer(x, py) < (1 - Math.abs(nx)) * (0.48 - dy * 0.14)) putTo(base, x, py, K);
    }
  }

  // 2. Tapered wheel-thrown terracotta body (horizontal lathe ribs + earthenware stipple!)
  for (let y = yRim; y <= yBot + ryBot + 2; y++) {
    const v = clamp((y - yRim) / (yBot - yRim), 0, 1);
    const hw = rTop + (rBot - rTop) * Math.pow(v, 0.92);
    const ry = ryTop + (ryBot - ryTop) * v;
    for (let x = Math.floor(cx - hw - 3); x <= Math.ceil(cx + hw + 3); x++) {
      const nx = (x - cx) / hw;
      if (Math.abs(nx) > 1.07) continue;
      const topArc = yRim + Math.sqrt(Math.max(0, 1 - nx * nx)) * ryTop;
      const botArc = yBot + Math.sqrt(Math.max(0, 1 - nx * nx)) * ryBot;
      if (y < topArc - 1 || y > botArc + 2.5) continue;
      if (Math.abs(nx) > 0.935 || y > botArc - 2.2) {
        putTo(base, x, y, K);
        continue;
      }
      // Classic earthenware cylinder light: warm stippled mid-tone left, balanced hatch right
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx)));
      const light = clamp(-0.52 * nx + 0.85 * nz - v * 0.14, 0, 1);
      let ink = 0.68 - light * 0.46;
      // Rustic horizontal potter's wheel ridges!
      const lathe = Math.sin(y * 0.95 - (nx * nx) * 2.4);
      if (lathe > 0.72) ink += 0.18;
      else if (lathe < -0.78 && nx < 0.2) ink -= 0.16;
      // Sandy terracotta mineral specks
      if (hash(x, y) > 0.93) ink += 0.22;
      // Diagonal cross-hatching on shadowed right curvature
      if (nx > 0.32 && ((x + y) % 3 === 0)) ink += 0.16;
      if (nx > 0.64 && ((x - y + 200) % 4 === 0)) ink += 0.14;
      // Crisp sunlit lip ridge just under rim
      if (y - topArc < 6 && nx < 0.3) ink = Math.min(ink, 0.22);
      // Darker foot ring near bottom of cup
      if (y > botArc - 11 && y < botArc - 2) ink += 0.18;
      putTo(base, x, y, bayer(x, y) < ink ? K : W);
    }
  }

  // 3. Thick rounded clay rim & creamy spiced chai surface!
  for (let y = yRim - ryTop - 3; y <= yRim + ryTop + 3; y++) {
    for (let x = cx - rTop - 3; x <= cx + rTop + 3; x++) {
      const nx = (x - cx) / rTop;
      const ny = (y - yRim) / ryTop;
      const d = Math.hypot(nx, ny);
      if (d > 1.07) continue;
      if (d > 0.935) {
        putTo(base, x, y, K);
        continue;
      }
      // Thick unglazed terracotta rim bevel
      if (d > 0.79) {
        let ink = 0.26 + Math.max(0, nx * 0.34) + Math.max(0, -ny * 0.22);
        if (d < 0.84) ink = Math.max(ink, 0.84); // inner lip border
        putTo(base, x, y, bayer(x, y) < ink ? K : W);
        continue;
      }
      // Creamy frothy chai milk tea surface (bright foamy top + subtle rim ring + spice specks!)
      let ink = 0.06 + d * 0.14 + Math.max(0, -ny * 0.12);
      // Froth ring swirling near edge
      if (d > 0.55 && d < 0.74 && Math.abs(Math.sin(Math.atan2(ny, nx) * 5)) > 0.4) ink = 0.02;
      // Tiny dark crushed cardamom/cinnamon spice dots scattered across foam!
      const h = hash(Math.floor(x / 2), Math.floor(y / 2));
      if (h > 0.93 && d < 0.72) ink = 0.95;
      else if (h < 0.07 && d < 0.65) ink = 0.0;
      putTo(base, x, y, bayer(x, y) < ink ? K : W);
    }
  }

  // 4. Angled cinnamon bark stick poking boldly out of upper-right rim!
  const s0 = [85, 65];
  const s1 = [126, 40];
  const dxS = s1[0] - s0[0], dyS = s1[1] - s0[1];
  const lenS = Math.hypot(dxS, dyS);
  const ux = dxS / lenS, uy = dyS / lenS;
  const vx = -uy, vy = ux;
  const stickHW = 6.2;

  for (let i = 0; i <= Math.ceil(lenS); i++) {
    const px = s0[0] + ux * i;
    const py = s0[1] + uy * i;
    for (let w = -stickHW - 2; w <= stickHW + 2; w += 0.5) {
      const ix = px + vx * w;
      const iy = py + vy * w;
      if (Math.abs(w) > stickHW + 0.2) {
        putTo(base, ix, iy, K);
        continue;
      }
      // Bark shading across stick width: bright left/top bevel, dark grooves & right underside
      const t = w / stickHW;
      let ink = 0.52 + t * 0.36;
      if (t < -0.35 && t > -0.82) ink = 0.10;
      if (Math.abs(Math.sin(t * 7.5)) > 0.85) ink += 0.28;
      if (i < 4) ink += 0.30; // dipped wet base into tea
      putTo(base, ix, iy, bayer(Math.round(ix), Math.round(iy)) < ink ? K : W);
    }
  }
  // Hollow curled end scroll at upper tip of cinnamon stick!
  discTo(base, s1[0], s1[1], stickHW + 1.4, K);
  discTo(base, s1[0], s1[1], stickHW - 1.0, W);
  discTo(base, s1[0] + 0.5, s1[1] + 0.5, 2.4, K);
  putTo(base, s1[0] - 1, s1[1] - 1, W);

  // Slender gracefully curling black-rimmed white aromatic steam wisps!
  function drawSteam(sx, sy, p, seed) {
    if (p <= 0 || p >= 1) return;
    const h = 42 * p;
    const fade = Math.sin(p * Math.PI);
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = sx + Math.sin(u * 5.6 + seed * 2.4 + p * 4.2) * (5.2 + u * 3.8);
      const py = sy - h * u;
      const r = (1.5 + Math.sin(u * Math.PI) * 2.5) * fade + 0.6;
      if (r < 0.8) continue;
      discTo(buf, px, py, r + 1.6, K);
    }
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = sx + Math.sin(u * 5.6 + seed * 2.4 + p * 4.2) * (5.2 + u * 3.8);
      const py = sy - h * u;
      const r = (1.5 + Math.sin(u * Math.PI) * 2.5) * fade;
      if (r < 0.7) continue;
      discTo(buf, px, py, r, W);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(base);

    const p1 = (t / 48) % 1;
    const p2 = ((t + 24) / 48) % 1;
    drawSteam(59, 60, p1, 0);
    drawSteam(82, 56, p2, 1.8);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spiced_chai_clay_cup_mono;
},
function(){
const wooden_marionette_cat_mono = (() => {
  // 糸で踊る木製あやつり黒猫　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    buf[iy * S + ix] = col;
  }
  function disc(cx, cy, r, col) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, col);
      }
    }
  }
  function stroke(x0, y0, x1, y1, col, w) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (w <= 1.2) put(x, y, col);
      else disc(x, y, r, col);
    }
  }

  // Dark carved wooden cat limb with crisp rim highlight and white wooden ball joint pin
  function drawLimb(x0, y0, x1, y1, r) {
    stroke(x0, y0, x1, y1, K, r * 2 + 3.2);
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const ddx = (x1 - x0) / n, ddy = (y1 - y0) / n;
    const nx = -ddy, ny = ddx;
    for (let i = 0; i <= n; i++) {
      const cx = x0 + ddx * i, cy = y0 + ddy * i;
      for (let w = -r; w <= r; w += 0.6) {
        const px = cx + nx * w, py = cy + ny * w;
        const lit = w < -r * 0.2;
        const ink = lit ? 0.34 : 0.78;
        put(px, py, bayer(Math.round(px), Math.round(py)) < ink ? K : W);
      }
    }
    // Paw tip & subtle joint ring
    disc(x1, y1, r + 1.8, K);
    disc(x1, y1, r - 0.5, bayer(Math.round(x1), Math.round(y1)) < 0.7 ? K : W);
    put(x1 - 1, y1 - 1, W);
    // Tiny white wooden marionette dowel joint pin at base!
    disc(x0, y0, 2.0, W);
    put(x0, y0, K);
  }

  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  function render(t) {
    const ph = (t / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.5;
    const bob = Math.abs(Math.sin(ph * 2)) * 4.5;
    const tilt = Math.sin(ph) * 0.14;

    const barY = 23 + Math.sin(ph * 2) * 1.5;
    const barL = [36, barY - Math.sin(ph) * 6];
    const barR = [120, barY + Math.sin(ph) * 6];
    const barC = [78, barY];

    // Cat puppet joints dancing playfully in opposite alternation!
    const headX = 78 + sway * 0.5;
    const headY = 64 - bob;
    const bodyX = 78 + sway * 0.8;
    const bodyY = 97 - bob;

    const armLiftL = Math.max(0, Math.sin(ph)) * 21;
    const armLiftR = Math.max(0, -Math.sin(ph)) * 21;
    const legLiftL = Math.max(0, -Math.sin(ph)) * 12;
    const legLiftR = Math.max(0, Math.sin(ph)) * 12;

    const shL = [bodyX - 15, bodyY - 9];
    const shR = [bodyX + 15, bodyY - 9];
    const pawL = [bodyX - 31, bodyY + 6 - armLiftL];
    const pawR = [bodyX + 31, bodyY + 6 - armLiftR];

    const hipL = [bodyX - 10, bodyY + 18];
    const hipR = [bodyX + 10, bodyY + 18];
    const footL = [bodyX - 17 - Math.sin(ph) * 4, bodyY + 38 - legLiftL];
    const footR = [bodyX + 17 - Math.sin(ph) * 4, bodyY + 38 - legLiftR];

    // 1. Marionette taut strings drawn cleanly behind cat head/paws!
    stroke(barL[0] + 6, barL[1] + 2, pawL[0], pawL[1], K, 1.3);
    stroke(barR[0] - 6, barR[1] + 2, pawR[0], pawR[1], K, 1.3);
    stroke(barC[0] - 11, barC[1] + 3, headX - 14, headY - 16, K, 1.2);
    stroke(barC[0] + 11, barC[1] + 3, headX + 14, headY - 16, K, 1.2);

    // 2. Wooden cross-controller bar hovering at top
    // Back cross-arm stub
    stroke(barC[0] - 8, barC[1] - 6, barC[0] + 8, barC[1] + 6, K, 6.2);
    stroke(barC[0] - 7, barC[1] - 5, barC[0] + 7, barC[1] + 5, W, 2.2);
    // Main horizontal crossbar
    stroke(barL[0], barL[1], barR[0], barR[1], K, 8.8);
    // Woodgrain highlights along crossbar
    const stepsB = 80;
    for (let i = 0; i <= stepsB; i++) {
      const u = i / stepsB;
      const bx = barL[0] + (barR[0] - barL[0]) * u;
      const by = barL[1] + (barR[1] - barL[1]) * u;
      for (let w = -2.4; w <= 2.4; w += 0.8) {
        let ink = 0.22 + (w / 2.4) * 0.34;
        if (Math.sin(u * 18 + w * 2) > 0.72) ink += 0.32;
        put(bx, by + w, bayer(Math.round(bx), Math.round(by + w)) < ink ? K : W);
      }
    }
    // Center metal eyelet ring
    disc(barC[0], barC[1], 3.2, K);
    put(barC[0] - 1, barC[1] - 1, W);

    // 3. Curling playful tail sweeping out right!
    const tailPts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const txT = bodyX + 13 + u * 23;
      const tyT = bodyY + 14 - Math.pow(u, 1.3) * 19 + Math.sin(ph * 2 + u * 3) * 5;
      tailPts.push([txT, tyT]);
    }
    for (let i = 1; i < tailPts.length; i++) {
      stroke(tailPts[i - 1][0], tailPts[i - 1][1], tailPts[i][0], tailPts[i][1], K, 8.2);
    }
    for (let i = 1; i < tailPts.length; i++) {
      stroke(tailPts[i - 1][0], tailPts[i - 1][1] - 1, tailPts[i][0], tailPts[i][1] - 1, bayer(i * 3, 2) < 0.65 ? K : W, 2.4);
    }

    // 4. Dancing wooden cat legs & arms
    drawLimb(hipL[0], hipL[1], footL[0], footL[1], 4.2);
    drawLimb(hipR[0], hipR[1], footR[0], footR[1], 4.2);
    drawLimb(shL[0], shL[1], pawL[0], pawL[1], 4.0);
    drawLimb(shR[0], shR[1], pawR[0], pawR[1], 4.0);

    // 5. Plump carved black-cat torso with white chest patch / sheen!
    for (let y = Math.floor(bodyY - 22); y <= Math.ceil(bodyY + 24); y++) {
      for (let x = Math.floor(bodyX - 20); x <= Math.ceil(bodyX + 20); x++) {
        const nx = (x - bodyX) / 17.5;
        const ny = (y - bodyY) / 21;
        const d = Math.hypot(nx, ny);
        if (d > 1.12) continue;
        if (d > 0.91) {
          put(x, y, K);
          continue;
        }
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        const light = clamp(-0.5 * nx - 0.5 * ny + 0.7 * nz, 0, 1);
        // Glossy charcoal wooden black cat body (crisp ink fur with smooth curved woodcut highlight!)
        let ink = 0.96 - light * 0.28;
        if (nx > -0.62 && nx < -0.26 && ny > -0.58 && ny < 0.08) ink = 0.14;
        // Clean cute pale belly patch
        if (Math.hypot(nx, ny - 0.18) < 0.42) ink = Math.min(ink, 0.34);
        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }

    // Cute bow collar & shining round bell under chin!
    stroke(headX - 14, bodyY - 16, headX + 14, bodyY - 16, K, 4.8);
    stroke(headX - 12, bodyY - 16, headX + 12, bodyY - 16, W, 1.6);
    disc(headX, bodyY - 13, 4.6, K);
    disc(headX, bodyY - 13, 2.7, W);
    put(headX, bodyY - 12, K);

    // 6. Pointed black cat ears
    const earL = [[headX - 24, headY - 8], [headX - 19, headY - 31], [headX - 4, headY - 16]];
    const earR = [[headX + 24, headY - 8], [headX + 19, headY - 31], [headX + 4, headY - 16]];
    for (const ear of [earL, earR]) {
      for (let y = Math.floor(headY - 33); y <= Math.ceil(headY - 5); y++) {
        for (let x = Math.floor(headX - 26); x <= Math.ceil(headX + 26); x++) {
          if (inTri(x, y, ear[0][0], ear[0][1], ear[1][0], ear[1][1], ear[2][0], ear[2][1])) {
            const inner = inTri(x, y,
              ear[0][0] * 0.72 + ear[1][0] * 0.14 + ear[2][0] * 0.14,
              ear[0][1] * 0.72 + ear[1][1] * 0.14 + ear[2][1] * 0.14,
              ear[1][0] * 0.72 + ear[0][0] * 0.14 + ear[2][0] * 0.14,
              ear[1][1] * 0.72 + ear[0][1] * 0.14 + ear[2][1] * 0.14,
              ear[2][0] * 0.72 + ear[0][0] * 0.14 + ear[1][0] * 0.14,
              ear[2][1] * 0.72 + ear[0][1] * 0.14 + ear[1][1] * 0.14
            );
            put(x, y, inner ? (bayer(x, y) < 0.25 ? K : W) : K);
          }
        }
      }
    }

    // 7. Expressive wooden black cat head (oval with bright sheen & huge cat eyes!)
    for (let y = Math.floor(headY - 22); y <= Math.ceil(headY + 21); y++) {
      for (let x = Math.floor(headX - 27); x <= Math.ceil(headX + 27); x++) {
        const nx = (x - headX) / 23.5;
        const ny = (y - headY) / 19;
        const d = Math.hypot(nx, ny);
        if (d > 1.1) continue;
        if (d > 0.90) {
          put(x, y, K);
          continue;
        }
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        const light = clamp(-0.48 * nx - 0.56 * ny + 0.67 * nz, 0, 1);
        let ink = 0.96 - light * 0.26;
        // Glossy curved wooden head forehead sheen
        if (Math.hypot(nx + 0.34, ny + 0.46) < 0.26) ink = 0.10;
        // Subtle reflected highlight near right cheek edge
        if (Math.hypot(nx - 0.62, ny - 0.18) < 0.18 && d < 0.88) ink = 0.48;
        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }

    // Huge adorable round cat eyes with vertical slit pupils & crisp eye shine!
    for (const exOff of [-9.5, 9.5]) {
      const ex = headX + exOff + Math.sin(ph) * 0.8;
      const ey = headY - 1;
      disc(ex, ey, 6.2, K);
      disc(ex, ey, 4.9, W);
      // Crisp vertical cat pupil
      for (let py = -3; py <= 3; py++) {
        put(ex, ey + py, K);
        put(ex + 1, ey + py, K);
      }
      put(ex - 2, ey - 2, W);
    }

    // Tiny pale nose triangle, smile & cute whisker ticks
    disc(headX, headY + 6.5, 1.9, W);
    put(headX, headY + 7.5, K);
    stroke(headX - 4, headY + 9, headX, headY + 10.5, W, 1.0);
    stroke(headX, headY + 10.5, headX + 4, headY + 9, W, 1.0);

    stroke(headX - 24, headY + 4, headX - 31, headY + 2 + tilt * 3, K, 1.5);
    stroke(headX - 24, headY + 8, headX - 31, headY + 10 + tilt * 3, K, 1.5);
    stroke(headX + 24, headY + 4, headX + 31, headY + 2 - tilt * 3, K, 1.5);
    stroke(headX + 24, headY + 8, headX + 31, headY + 10 - tilt * 3, K, 1.5);

    // Subtle motion hop lines under lifted feet
    if (legLiftL > 5) stroke(footL[0] - 4, footL[1] + 9, footL[0] + 4, footL[1] + 9, K, 1.5);
    if (legLiftR > 5) stroke(footR[0] - 4, footR[1] + 9, footR[0] + 4, footR[1] + 9, K, 1.5);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_marionette_cat_mono;
},
function(){
const brass_ship_bell_wall_mono = (() => {
  // 真鍮の壁掛けマリンベル　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function putTo(dst, x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    dst[iy * S + ix] = col;
  }
  function discTo(dst, cx, cy, r, col) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) putTo(dst, x, y, col);
      }
    }
  }
  function strokeTo(dst, x0, y0, x1, y1, col, w) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (w <= 1.2) putTo(dst, x, y, col);
      else discTo(dst, x, y, r, col);
    }
  }

  // Bake static ornate wall mounting flange plate & curved S-scroll brass arm (upper-left)
  const fcx = 34, fcy = 44;
  for (let y = fcy - 22; y <= fcy + 22; y++) {
    for (let x = fcx - 18; x <= fcx + 18; x++) {
      const nx = (x - fcx) / 14;
      const ny = (y - fcy) / 19;
      const d = Math.hypot(nx, ny);
      if (d > 1.15) continue;
      if (d > 0.92) {
        putTo(base, x, y, K);
        continue;
      }
      // Beveled bronze flange plate with rivets
      let ink = 0.54 + nx * 0.26 + ny * 0.16;
      if (d > 0.72 && nx < 0 && ny < 0) ink = 0.08;
      if (d < 0.55 && ((x + y) & 3) === 0) ink += 0.18;
      putTo(base, x, y, bayer(x, y) < ink ? K : W);
    }
  }
  // Corner rivets on mounting plate
  for (const ry of [fcy - 11, fcy + 11]) {
    discTo(base, fcx - 5, ry, 2.6, K);
    putTo(base, fcx - 6, ry - 1, W);
    discTo(base, fcx + 5, ry, 2.6, K);
    putTo(base, fcx + 4, ry - 1, W);
  }

  // Curved brass S-scroll bracket sweeping cleanly right to the bell crown pivot (82, 41)
  const armPts = [];
  for (let i = 0; i <= 26; i++) {
    const u = i / 26;
    const ax = 36 + u * 48;
    const ay = 40 - Math.sin(u * Math.PI * 1.1) * 14 + u * 2;
    armPts.push([ax, ay]);
  }
  for (let i = 1; i < armPts.length; i++) {
    strokeTo(base, armPts[i - 1][0], armPts[i - 1][1], armPts[i][0], armPts[i][1], K, 9.5);
  }
  for (let i = 1; i < armPts.length; i++) {
    strokeTo(base, armPts[i - 1][0], armPts[i - 1][1] - 1.5, armPts[i][0], armPts[i][1] - 1.5, W, 2.6);
    if ((i & 1) === 0) putTo(base, armPts[i][0], armPts[i][1] + 2.2, bayer(Math.round(armPts[i][0]), Math.round(armPts[i][1])) < 0.4 ? K : W);
  }
  // Ornate lower brace scroll curving under arm
  strokeTo(base, 40, 50, 62, 43, K, 5.5);
  strokeTo(base, 41, 49, 61, 42, W, 1.5);
  // Crown eyelet hanger boss
  discTo(base, 84, 41, 7.2, K);
  discTo(base, 84, 41, 4.4, W);
  discTo(base, 84, 41, 1.9, K);

  function star(cxS, cyS, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let d = -ri - 1; d <= ri + 1; d++) {
      putTo(buf, cxS + d, cyS - 1, K);
      putTo(buf, cxS + d, cyS + 1, K);
      putTo(buf, cxS - 1, cyS + d, K);
      putTo(buf, cxS + 1, cyS + d, K);
    }
    for (let d = -ri; d <= ri; d++) {
      putTo(buf, cxS + d, cyS, W);
      putTo(buf, cxS, cyS + d, W);
    }
  }

  function renderBell(t) {
    const ph = (t / 48) * Math.PI * 2;
    const ang = Math.sin(ph) * 0.21; // lively swinging ship bell (~±12 deg)
    const clapAng = Math.sin(ph - 0.6) * 0.28;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 84, pivY = 41;

    function toWorld(lx, ly) {
      return [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];
    }

    // 1. Braided rope lanyard & frayed tassel hanging from clapper bottom
    const clapTip = [pivX + Math.sin(clapAng) * 63, pivY + Math.cos(clapAng) * 63];
    const ropePts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const sway = Math.sin(ph - 1.1) * (u * u * 11);
      ropePts.push([clapTip[0] + sway, clapTip[1] + u * 31]);
    }
    for (let i = 1; i < ropePts.length; i++) {
      strokeTo(buf, ropePts[i - 1][0], ropePts[i - 1][1], ropePts[i][0], ropePts[i][1], K, 7.6);
    }
    for (let i = 1; i < ropePts.length; i++) {
      // Braided diagonal rope twist highlights
      const twist = ((i % 2) === 0);
      strokeTo(buf,
        ropePts[i - 1][0] + (twist ? -1.1 : 0.7), ropePts[i - 1][1],
        ropePts[i][0] + (twist ? -0.7 : 1.1), ropePts[i][1],
        W, 2.2
      );
    }
    // Knot bulb & splayed tassel strands at end of rope!
    const knot = ropePts[ropePts.length - 1];
    discTo(buf, knot[0], knot[1] - 4, 5.2, K);
    discTo(buf, knot[0], knot[1] - 4, 2.8, W);
    for (let k = -2; k <= 2; k++) {
      const spread = k * 2.8;
      strokeTo(buf, knot[0] + k * 1.1, knot[1], knot[0] + spread, knot[1] + 9, K, 3.2);
      strokeTo(buf, knot[0] + k * 1.0, knot[1] + 1, knot[0] + spread * 0.9, knot[1] + 7, W, 1.0);
    }

    // 2. Dark brass clapper peeking below swinging bell lip
    const cxClap = pivX + Math.sin(clapAng) * 58;
    const cyClap = pivY + Math.cos(clapAng) * 58;
    discTo(buf, cxClap, cyClap, 7.5, K);
    discTo(buf, cxClap - 1.5, cyClap - 1.5, 4.2, W);

    // 3. Flared conical brass ship bell body (rotated smoothly around crown pivot!)
    for (let y = 38; y <= 122; y++) {
      for (let x = 28; x <= 140; x++) {
        // Transform world pixel back into bell local coordinates
        const dx = x - pivX, dy = y - pivY;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (ly < 2 || ly > 68) continue;

        const v = (ly - 2) / 60; // 0 crown .. 1 wide rim lip
        // Classic flared ship bell profile!
        const hw = v < 0.16
          ? 12 + Math.sin((v / 0.16) * Math.PI * 0.5) * 6
          : 18 + Math.pow(v - 0.16, 1.55) * 32;
        if (ly > 56) {
          // Bottom elliptical mouth rim opening
          const mnx = lx / (hw + 2.5);
          const mny = (ly - 57) / 10;
          const md = Math.hypot(mnx, mny);
          if (md > 1.05) continue;
          if (ly > 57 && md <= 0.94) {
            // Deep hollow dark bell underside!
            if (md > 0.78) putTo(buf, x, y, K);
            else putTo(buf, x, y, bayer(x, y) < (0.86 - Math.max(0, -mnx * 0.25)) ? K : W);
            continue;
          }
        }
        const ax = Math.abs(lx);
        if (ax > hw + 2.6) continue;
        if (ax > hw - 0.4 || ly < 4.5 || Math.abs(ly - 56) < 2.2) {
          putTo(buf, x, y, K);
          continue;
        }
        // Gleaming high-contrast brass engraving!
        const nx = lx / Math.max(1, hw);
        let ink = 0.28 + Math.max(0, nx * 0.62) + Math.max(0, (nx - 0.25) * 0.35);
        // Blazing pure white vertical specular reflection ribbon curving down left-center!
        if (nx > -0.62 && nx < -0.14) ink = 0.0;
        else if (nx > -0.80 && nx < -0.62) ink = 0.16;
        // Subtle reflected warm bounce along far right bevel
        if (nx > 0.72 && nx < 0.88 && v < 0.9) ink = 0.32;
        // Raised horizontal cast brass decorative bands
        if (Math.abs(v - 0.18) < 0.035 || Math.abs(v - 0.83) < 0.04) {
          ink = nx < -0.1 ? 0.08 : 0.88;
        }
        // Crisp woodcut cross-hatching on deepest right brass curve
        if (nx > 0.26 && ((x + y) % 3 === 0)) ink += 0.20;
        if (nx > 0.54 && ((x - y + 200) % 4 === 0)) ink += 0.16;

        putTo(buf, x, y, bayer(x, y) < ink ? K : W);
      }
    }

    // 4. Crisp acoustic chime arcs & sparkling brass flashes at swing peaks!
    const peak = Math.abs(Math.sin(ph));
    if (peak > 0.72) {
      const side = Math.sin(ph) > 0 ? 1 : -1;
      const tip = toWorld(side * 44, 53);
      strokeTo(buf, tip[0] + side * 4, tip[1] - 5, tip[0] + side * 9, tip[1] - 1, K, 2.0);
      strokeTo(buf, tip[0] + side * 5, tip[1] + 5, tip[0] + side * 10, tip[1] + 8, K, 1.8);
      star(tip[0] + side * 8, tip[1] - 14, 7 * ((peak - 0.72) / 0.28 + 0.3));
    }
    // Sweeping specular gleam star floating crisply off the outer left brass flare (never on front surface!)
    const gP = 0.5 + 0.5 * Math.cos(ph * 2);
    if (gP > 0.52) {
      const sp = toWorld(-40, 26);
      star(sp[0], sp[1], 7 * ((gP - 0.52) / 0.48 + 0.25));
    }
  }

  return function(frame = 0) {
    buf.set(base);
    renderBell(((frame % 48) + 48) % 48);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_ship_bell_wall_mono;
},
function(){
const shuttlecock_feather_arc_mono = (() => {
  // 羽根が綺麗なバドミントンシャトル　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);
  let target = buf;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, thickness = 2) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - thickness);
    const x1 = Math.min(N - 3, bx1 + thickness);
    const y0 = Math.max(2, by0 - thickness);
    const y1 = Math.min(N - 3, by1 + thickness);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -thickness; dy <= thickness && !hit; dy++) {
          for (let dx = -thickness; dx <= thickness; dx++) {
            if (dx * dx + dy * dy <= thickness * thickness + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) buf[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const yStart = Math.max(2, Math.floor(minY));
    const yEnd = Math.min(N - 3, Math.ceil(maxY));
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.013;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xA = Math.max(2, Math.ceil(xs[k]));
        const xB = Math.min(N - 3, Math.floor(xs[k + 1]));
        for (let x = xA; x <= xB; x++) {
          const c = typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn;
          put(x, y, c);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (w <= 1) put(x, y, c);
      else {
        const r = Math.floor(w / 2);
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= (w * w) * 0.28 + 0.25) put(x + dx, y + dy, c);
          }
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    withOutline(() => {
      for (let i = -ri; i <= ri; i++) {
        put(cx + i, cy, W);
        put(cx, cy + i, W);
      }
      const k = Math.max(1, Math.floor(ri * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) put(cx + dx, cy + dy, W);
        }
      }
    }, 1);
  }

  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Transform from shuttlecock local space:
  // u along axis (0 = tip of cork, + = toward feathers tail)
  // v perpendicular (negative = upper-left lit side, positive = lower-right shadow side)
  function renderShuttle(cx, cy, angle, spinPhase) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const toWorld = (u, v) => [cx + u * cos - v * sin, cy + u * sin + v * cos];
    const toLocal = (wx, wy) => {
      const dx = wx - cx, dy = wy - cy;
      return [dx * cos + dy * sin, -dx * sin + dy * cos];
    };

    // Soft dashed flight arc trail behind feathers (engraving motion lines)
    for (let i = 0; i < 3; i++) {
      const arcOff = i * 9 - 8;
      const baseU = 68 + i * 6;
      const segLen = 22 - i * 4;
      const waveOff = Math.sin(spinPhase * 2 + i) * 3;
      const p0 = toWorld(baseU - segLen, arcOff * 2.4 + waveOff);
      const p1 = toWorld(baseU - segLen * 0.5, arcOff * 2.2 - waveOff * 0.4);
      const p2 = toWorld(baseU, arcOff * 2.5 + waveOff * 0.6);
      line(p0[0], p0[1], p1[0], p1[1], K, 1);
      if (i < 2) line(p1[0], p1[1], p2[0], p2[1], K, 1);
    }

    // Hollow dark interior skirt recess visible at tail mouth
    withOutline(() => {
      const pts = [];
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        pts.push(toWorld(64 + Math.cos(a) * 9, Math.sin(a) * 34));
      }
      poly(pts, (x, y) => {
        const [u, v] = toLocal(x, y);
        const cross = (((x + y) & 3) === 0) || (((x - y) & 7) === 0);
        const shade = 0.66 + (u - 58) * 0.015 + Math.abs(v) * 0.004;
        return (cross && bayer(x, y) < 0.85) || bayer(x, y) < shade ? K : W;
      });
    }, 2);

    // Draw overlapping back feathers first, then front feathers (spin shifts phase smoothly!)
    const fCount = 9;
    const order = [];
    for (let i = 0; i < fCount; i++) {
      const a = (i / fCount) * Math.PI * 2 + spinPhase;
      order.push({ idx: i, a, z: Math.cos(a), s: Math.sin(a) });
    }
    order.sort((p, q) => p.z - q.z);

    // Back-half feathers peeking inside rim
    for (const f of order) {
      if (f.z > 0.05) continue;
      const v0 = f.s * 14;
      const v1 = f.s * 34;
      const uTip = 62 + f.z * 11;
      const vSpread = 6.2 + (f.z + 1) * 1.4;
      const p = [
        toWorld(8, v0 - 2.4),
        toWorld(8, v0 + 2.4),
        toWorld(uTip - 4, v1 + vSpread),
        toWorld(uTip + 3, v1 + vSpread * 0.3),
        toWorld(uTip + 2, v1 - vSpread * 0.6),
        toWorld(uTip - 6, v1 - vSpread)
      ];
      withOutline(() => {
        poly(p, (x, y) => {
          const [u, v] = toLocal(x, y);
          const barb = Math.sin((u * 0.9 + Math.abs(v - v1) * 1.4)) > 0.52;
          const dark = 0.42 + (u - 20) * 0.004 + (f.s > 0 ? 0.12 : 0);
          if (barb && bayer(x, y) < 0.56) return K;
          return bayer(x, y) < dark ? K : W;
        });
      }, 2);
    }

    // Front feather crown (crisp goose-feather barbs & overlapping engraved shadows)
    for (const f of order) {
      if (f.z <= 0.05) continue;
      const v0 = f.s * 15;
      const v1 = f.s * 35.5;
      const uTip = 60 + f.z * 14;
      const halfW = 7.4 + f.z * 1.9;
      const midU = 33 + f.z * 5;
      const midV = (v0 + v1) * 0.52;
      const p = [
        toWorld(4, v0 - 3.6),
        toWorld(4, v0 + 3.6),
        toWorld(midU, midV + halfW * 0.72),
        toWorld(uTip - 5, v1 + halfW * 0.95),
        toWorld(uTip + 2, v1 + halfW * 0.35),
        toWorld(uTip + 4, v1 - halfW * 0.25),
        toWorld(uTip - 3, v1 - halfW * 0.85),
        toWorld(midU, midV - halfW * 0.65)
      ];
      withOutline(() => {
        poly(p, (x, y) => {
          const [u, v] = toLocal(x, y);
          const progress = clamp((u - 8) / 56, 0, 1);
          const centerV = v0 + (v1 - v0) * progress;
          const dv = v - centerV;
          // Crisp dark quill rachis line down the center of each feather
          if (Math.abs(dv) < 0.95 && u > 10 && u < uTip) {
            return dv > 0.1 ? K : W;
          }
          // Subtle diagonal feather-barb engraving strokes
          const barbCoord = (u * 0.55 - Math.abs(dv) * 0.9);
          const barbLine = ((Math.floor(barbCoord) & 3) === 0);
          // Upper-left feathers catch pure bright light; lower-right get woodcut shade
          let d = 0.08 + progress * 0.16;
          if (f.s > 0.15) d += (f.s - 0.15) * 0.38;
          if (dv > 0) d += 0.12;
          if (barbLine && u > 18) d += 0.26;
          if (f.s < -0.25 && dv < 0 && progress < 0.75) d = 0.04;
          return bayer(x, y) < d ? K : W;
        });
        // Add crisp inked spine on top of front feathers
        const s0 = toWorld(10, v0);
        const s1 = toWorld(uTip + 1, v1);
        line(s0[0], s0[1], s1[0], s1[1], K, 1);
      }, 2);
    }

    // Two woven twine binding rings across feather shafts (classic shuttlecock craft!)
    for (const ringU of [16, 30]) {
      const rSpan = ringU === 16 ? 19.5 : 24.5;
      withOutline(() => {
        const pts = [];
        for (let i = -8; i <= 8; i++) {
          const t = i / 8;
          pts.push(toWorld(ringU - 1.8 + Math.cos(t * 1.1) * 2.8, t * rSpan));
        }
        for (let i = 8; i >= -8; i--) {
          const t = i / 8;
          pts.push(toWorld(ringU + 2.2 + Math.cos(t * 1.1) * 2.8, t * rSpan));
        }
        poly(pts, (x, y) => {
          const [, v] = toLocal(x, y);
          const braid = ((Math.floor(v * 0.7) & 1) === 0);
          return (braid && bayer(x, y) < 0.85) || v > rSpan * 0.35 ? K : W;
        });
      }, 1);
    }

    // Striped leather collar band wrapping feather roots (red band -> rich cross-hatched woodcut ring)
    withOutline(() => {
      const pts = [];
      for (let i = -10; i <= 10; i++) {
        const t = i / 10;
        pts.push(toWorld(-11 + Math.cos(t * 1.2) * 3.5, t * 18.5));
      }
      for (let i = 10; i >= -10; i--) {
        const t = i / 10;
        pts.push(toWorld(9 + Math.cos(t * 1.2) * 3.8, t * 19.5));
      }
      poly(pts, (x, y) => {
        const [u, v] = toLocal(x, y);
        // White center racing stripe across the dark hatched band
        if (u > -3.5 && u < 1.5) {
          return v > 9 ? (bayer(x, y) < 0.45 ? K : W) : W;
        }
        const diag = ((x + y) % 4 === 0) || ((x - y) % 5 === 0);
        const shade = v < -8 ? 0.35 : v > 7 ? 0.82 : 0.62;
        return diag || bayer(x, y) < shade ? K : W;
      });
    }, 2);

    // Plump rounded cork nose pointing up-right with crisp stippled cork grain & glossy crescent
    withOutline(() => {
      const corkPts = [];
      for (let i = 0; i <= 20; i++) {
        const a = Math.PI * 0.48 + (i / 20) * Math.PI * 1.04;
        corkPts.push(toWorld(-11 + Math.cos(a) * 23, Math.sin(a) * 18.2));
      }
      poly(corkPts, (x, y) => {
        const [u, v] = toLocal(x, y);
        const nu = (u + 11) / 23;
        const nv = v / 18.2;
        // Bright crisp leather/cork highlight patch on upper-left nose
        if (nu < -0.2 && nv < -0.1 && Math.hypot(nu + 0.55, nv + 0.42) < 0.42) {
          return W;
        }
        // Subtle cork stipple grain pores
        const pore = hash(x >> 1, y >> 1) > 0.86 && (x & 1) === 0;
        let shade = 0.08 + Math.max(0, nv + 0.25) * 0.48 + Math.max(0, nu + 0.6) * 0.14;
        if (nv > 0.58) shade += 0.26;
        if (pore && shade > 0.1) return K;
        return bayer(x, y) < shade ? K : W;
      });
      // Specular rim notch line on top curve
      const h0 = toWorld(-27, -11);
      const h1 = toWorld(-18, -14.5);
      line(h0[0], h0[1], h1[0], h1[1], W, 2);
    }, 3);
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.fill(0);

    const ph = (t / 48) * Math.PI * 2;
    // Graceful arcing flight loop (matches upbeat floating badminton arc)
    const cx = 86 + Math.sin(ph) * 6;
    const cy = 72 + Math.sin(ph) * 10 - Math.cos(ph * 2) * 3;
    // Cork points up-right (~2.40 rad = feathers tail down-left)
    const angle = 2.38 + Math.cos(ph) * 0.11;
    const spinPhase = ph * 2;

    // Subtle flight arc ribbon behind shuttle
    for (let i = 0; i < 6; i++) {
      const a = 0.85 + i * 0.24;
      const sx = 30 + i * 16 + Math.sin(ph - i * 0.3) * 3;
      const sy = 122 - Math.sin(a * 0.9) * 36 + Math.cos(ph) * 4;
      if (i % 2 === 0) line(sx, sy, sx + 5, sy - 2, K, 1);
    }

    renderShuttle(cx, cy, angle, spinPhase);

    // Crisp twinkling glints around cork & wingtips
    const s1 = pulse(t, 4, 9, 14, 22);
    const s2 = pulse(t, 20, 26, 30, 38);
    const s3 = pulse(t, 34, 39, 43, 47);
    if (s1 > 0.15) sparkle(126, 36 + Math.sin(ph) * 4, 2 + s1 * 7);
    if (s2 > 0.15) sparkle(40, 44 - Math.cos(ph) * 3, 2 + s2 * 6);
    if (s3 > 0.15) sparkle(116, 98, 2 + s3 * 6);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shuttlecock_feather_arc_mono;
},
function(){
const brass_french_horn_mini_mono = (() => {
  // 渦巻き輝く小さなホルン楽器　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = base;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, t = 2, dst = base) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = dst;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t);
    const x1 = Math.min(N - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t);
    const y1 = Math.min(N - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          dst[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) dst[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function disc(cx, cy, r, c) {
    const r0 = Math.ceil(r + 0.4);
    for (let dy = -r0; dy <= r0; dy++) {
      for (let dx = -r0; dx <= r0; dx++) {
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          put(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }

  // Metallic engraved tube along polyline with variable radius
  function brassTube(pts, r0, r1) {
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const g = (i + u) / (pts.length - 1);
        segs.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * g]);
      }
    }
    withOutline(() => {
      // Draw core shading from top-left cylindrical highlight to bottom-right cross-shade
      for (const [cx, cy, r] of segs) {
        const ri = Math.ceil(r + 0.5);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > (r + 0.25) * (r + 0.25)) continue;
            const nx = dx / Math.max(1, r);
            const ny = dy / Math.max(1, r);
            const x = Math.round(cx + dx), y = Math.round(cy + dy);
            // Light from top-left (-0.55, -0.72) with crisp polished brass specular band
            const lit = -nx * 0.55 - ny * 0.72 + Math.sqrt(Math.max(0, 1 - d2 / ((r + 0.3) * (r + 0.3)))) * 0.42;
            let shade;
            if (lit > 0.62) shade = 0.0; // crisp mirror-brass white strip
            else if (lit > 0.32) shade = 0.14;
            else if (lit > 0.02) shade = 0.36;
            else if (lit > -0.25) shade = 0.62;
            else shade = 0.84;
            put(x, y, bayer(x, y) < shade ? K : W);
          }
        }
      }
    }, 2);
  }

  function poly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.max(2, Math.floor(minY)); y <= Math.min(N - 3, Math.ceil(maxY)); y++) {
      const sy = y + 0.013;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function oval(cx, cy, rx, ry, shadeFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  // Bake static ornate French horn into `base`
  const hcx = 64, hcy = 84;

  // Back inner tubing loop (darker)
  const backLoop = [];
  for (let i = 0; i <= 28; i++) {
    const a = -0.3 + (i / 28) * Math.PI * 1.68;
    backLoop.push([hcx + Math.cos(a) * 32, hcy + Math.sin(a) * 30]);
  }
  brassTube(backLoop, 5.2, 5.8);

  // Subtle dark brass bracing bars inside the center coil opening
  withOutline(() => {
    poly([[42, 74], [90, 74], [90, 78], [42, 78]], K);
    poly([[45, 92], [88, 92], [88, 96], [45, 96]], K);
  }, 1);

  // 3 classic rotary/piston valves & shiny caps inside the coil
  for (let v = 0; v < 3; v++) {
    const vx = 53 + v * 12;
    const vyTop = 64 + (v === 1 ? -1 : 1);
    const vyBot = 100;
    withOutline(() => {
      // Valve cylinder barrel
      poly([[vx - 4, vyTop + 5], [vx + 4, vyTop + 5], [vx + 4, vyBot], [vx - 4, vyBot]], (x, y) => {
        const u = (x - (vx - 4)) / 8;
        if (u > 0.16 && u < 0.42) return W;
        return bayer(x, y) < (u < 0.16 ? 0.55 : u < 0.7 ? 0.4 : 0.85) ? K : W;
      });
      // Top screw cap
      oval(vx, vyTop + 5, 5, 2.5, (x, y) => x < vx ? W : (bayer(x, y) < 0.7 ? K : W));
      // Bottom cap
      oval(vx, vyBot, 4.5, 2.5, K);
      // Finger paddle key lever extending slightly up-left
      poly([[vx - 3, vyTop + 2], [vx + 2, vyTop + 2], [vx + 1, vyTop - 5], [vx - 4, vyTop - 5]], W);
    }, 1);
  }

  // Mouthpiece stem extending upward-left from upper coil
  brassTube([
    [52, 52], [45, 43], [38, 35], [33, 29]
  ], 4.2, 2.6);
  // Flared silver/brass mouthpiece cup
  withOutline(() => {
    poly([[28, 32], [37, 24], [41, 28], [33, 37]], (x, y) => {
      return (x + y < 62) ? W : (bayer(x, y) < 0.65 ? K : W);
    });
    oval(32, 28, 5.2, 2.8, K);
  }, 2);

  // Main outer coiled horn body (clockwise wrap into dramatic flared bell!)
  const mainLoop = [];
  for (let i = 0; i <= 44; i++) {
    const u = i / 44;
    const a = -1.75 + u * Math.PI * 2.12;
    const rx = 38 + u * 8;
    const ry = 36 + u * 6;
    mainLoop.push([hcx + Math.cos(a) * rx, hcy + Math.sin(a) * ry]);
  }
  brassTube(mainLoop, 5.0, 12.2);

  // Crisp secondary connecting valve bow curving nicely at bottom
  brassTube([
    [40, 102], [52, 118], [76, 118], [88, 104]
  ], 4.6, 5.0);

  // Sweeping bell throat curving toward right-front
  const bellArm = [
    [98, 101], [107, 94], [112, 83], [114, 71], [115, 63]
  ];
  brassTube(bellArm, 10.5, 19.5);

  // Dramatic flared bell mouth facing front-right with engraved rim & deep inner throat
  const bcx = 113, bcy = 67;
  withOutline(() => {
    // Outer bell flared lip (bright shiny brass ring!)
    poly([
      [94, 52], [116, 40], [134, 49], [138, 72], [128, 93], [108, 98], [93, 81]
    ], (x, y) => {
      const dx = (x - bcx) / 24, dy = (y - bcy) / 28;
      const lit = -dx * 0.6 - dy * 0.7;
      if (lit > 0.38) return W;
      return bayer(x, y) < (0.3 + (1 - lit) * 0.32) ? K : W;
    });
    // Deep recessed bell oval mouth (concentric engraved hatching inside!)
    oval(bcx + 3, bcy + 1, 15.5, 22.5, (x, y) => {
      const u = (x - (bcx + 3)) / 15.5;
      const v = (y - (bcy + 1)) / 22.5;
      const d = Math.hypot(u, v);
      // Deep black throat center offset slightly down-left
      const core = Math.hypot(u + 0.16, v - 0.1);
      if (core < 0.42) return K;
      // Subtle engraved concentric lines curving inside the bell!
      const ring = Math.sin(d * 18) > 0.55;
      const shade = 0.88 - Math.max(0, u * 0.5 - v * 0.25) * 0.62 - (d > 0.75 ? 0.16 : 0);
      if (ring && shade > 0.25) return K;
      return bayer(x, y) < shade ? K : W;
    });
  }, 3);

  // Clean decorative white gleam crescent right on bell lip
  for (let i = -10; i <= 4; i++) {
    const a = 2.6 + i * 0.11;
    put(bcx + Math.cos(a) * 20, bcy + Math.sin(a) * 25, W);
    put(bcx + Math.cos(a) * 21, bcy + Math.sin(a) * 26, W);
  }

  // Animated overlay helpers: crisp music note, sparkles, brass glint sweep
  function drawNote(nx, ny, beamed, s) {
    if (s <= 0.1) return;
    withOutline(() => {
      if (beamed) {
        oval(nx - 5, ny + 6, 4, 3, K);
        oval(nx + 5, ny + 4, 4, 3, K);
        for (let y = ny - 9; y <= ny + 6; y++) { put(nx - 2, y, K); put(nx - 1, y, K); }
        for (let y = ny - 11; y <= ny + 4; y++) { put(nx + 8, y, K); put(nx + 9, y, K); }
        for (let x = nx - 2; x <= nx + 9; x++) {
          const yy = ny - 9 - Math.round((x - nx + 2) * 0.18);
          put(x, yy, K); put(x, yy + 1, K); put(x, yy + 2, K);
        }
      } else {
        oval(nx, ny + 5, 4.2, 3.2, K);
        for (let y = ny - 10; y <= ny + 5; y++) { put(nx + 3, y, K); put(nx + 4, y, K); }
        // Crisp curved eighth-note flag
        for (let i = 0; i <= 7; i++) {
          put(nx + 4 + Math.sin(i * 0.45) * 4.5, ny - 10 + i * 1.1, K);
          put(nx + 5 + Math.sin(i * 0.45) * 4.5, ny - 10 + i * 1.1, K);
        }
      }
    }, 2, buf);
  }

  function sparkle(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    withOutline(() => {
      for (let i = -ri; i <= ri; i++) {
        put(cx + i, cy, W);
        put(cx, cy + i, W);
      }
      const k = Math.max(1, Math.floor(ri * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) put(cx + dx, cy + dy, W);
        }
      }
    }, 1, buf);
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    // Subtle gentle breathing tilt-bob shift baked cleanly via blit
    const ox = Math.round(Math.sin(ph) * 1.4);
    const oy = Math.round(Math.sin(ph * 2) * 1.8);
    for (let y = 2; y < N - 2; y++) {
      const sy = y - oy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 2; x < N - 2; x++) {
        const sx = x - ox;
        if (sx < 0 || sx >= N) continue;
        const c = base[sy * N + sx];
        if (c) buf[y * N + x] = c;
      }
    }

    // Crisp musical notes floating upward-right from the bell mouth (kept compact for clean balance)
    const u1 = t / 48;
    const n1p = pulse(u1, 0.0, 0.14, 0.68, 0.92);
    if (n1p > 0.1) {
      drawNote(116 + u1 * 10 + Math.sin(u1 * 10) * 2, 42 - u1 * 18, false, n1p);
    }
    const u2 = ((t + 24) % 48) / 48;
    const n2p = pulse(u2, 0.0, 0.14, 0.68, 0.92);
    if (n2p > 0.1) {
      drawNote(108 + u2 * 12 - Math.cos(u2 * 8) * 2, 44 - u2 * 19, true, n2p);
    }

    // Sparkling glints dancing along coiled brass & floating notes
    const s1 = pulse(t, 2, 7, 11, 18);
    const s2 = pulse(t, 16, 22, 26, 33);
    const s3 = pulse(t, 30, 36, 40, 46);
    if (s1 > 0.15) sparkle(36 + ox, 62 + oy, 2 + s1 * 7);
    if (s2 > 0.15) sparkle(108 + ox, 44 + oy, 2 + s2 * 7);
    if (s3 > 0.15) sparkle(84 + ox, 116 + oy, 2 + s3 * 6);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_french_horn_mini_mono;
},
function(){
const polished_amber_fossil_mono = (() => {
  // 葉を閉じ込めた琥珀の原石　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = base;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, t = 2, dst = base) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = dst;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t);
    const x1 = Math.min(N - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t);
    const y1 = Math.min(N - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          dst[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) dst[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Organic smooth rounded-cabochon amber shape
  const cx = 78, cy = 78;
  function stoneRadius(theta) {
    return 56.5 + Math.cos(theta * 2 - 0.6) * 2.6 + Math.sin(theta * 3 + 0.4) * 1.9 + Math.cos(theta + 1.1) * 1.5;
  }

  // Prehistoric serrated leaf SDF in tilted local coordinates
  function leafSample(wx, wy) {
    const dx = wx - (cx - 1), dy = wy - (cy + 3);
    const ang = -0.58;
    const c = Math.cos(ang), s = Math.sin(ang);
    const lx = dx * c - dy * s; // across leaf
    const ly = dx * s + dy * c; // along midrib (-29 tip to +25 base)
    // Stem extending slightly downward-right
    if (ly >= 18 && ly <= 34 && Math.abs(lx - (ly - 18) * 0.14) < 1.9) {
      return { inLeaf: true, stem: true, u: lx / 2, v: ly / 34, edge: 1 - Math.abs(lx) / 2, lx, ly };
    }
    const v = (ly + 28) / 48; // 0 = pointed tip, 1 = broad rounded base
    if (v < 0 || v > 1.0) return { inLeaf: false };
    // Broad ancient oak/elm silhouette with crisp jagged teeth
    const baseW = 24 * Math.pow(Math.sin(Math.pow(v, 0.78) * Math.PI), 0.78);
    const tooth = Math.sin(v * Math.PI * 10.5) * 3.8 * Math.sin(v * Math.PI);
    const w = Math.max(0.8, baseW + tooth);
    if (Math.abs(lx) > w) return { inLeaf: false };
    const edge = (w - Math.abs(lx));
    const mid = Math.abs(lx);
    // Lateral branching pinnate veins fanning upward-outward
    const veinPhase = ((ly + 26 + Math.abs(lx) * 0.85) % 8.5 + 8.5) % 8.5;
    const onVein = veinPhase < 1.45 && mid > 1.5 && edge > 2.2;
    return { inLeaf: true, stem: false, u: lx / Math.max(1, w), v, edge, mid, onVein, lx, ly };
  }

  // Subtle internal trapped amber air bubbles
  const bubbles = [
    [52, 56, 4.2], [103, 52, 3.0], [108, 92, 4.5], [47, 101, 2.8], [91, 114, 2.6], [62, 116, 1.9]
  ];

  // Bake static polished amber stone & ancient leaf fossil into `base`
  for (let y = 12; y <= 144; y++) {
    for (let x = 12; x <= 144; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const rEdge = stoneRadius(Math.atan2(dy, dx));
      if (dist > rEdge) continue;

      const idx = y * N + x;
      // Clean hand-engraved black ink outline (slightly thicker on shadow underside)
      const rim = dy > 22 ? 3.2 : 2.6;
      if (dist > rEdge - rim) {
        base[idx] = K;
        continue;
      }

      const nx = dx / rEdge, ny = dy / rEdge;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const dToEdge = rEdge - dist;

      // Internal fossil leaf takes center stage with crisp dark woodcut contrast
      const leaf = leafSample(x, y);
      if (leaf.inLeaf) {
        if (leaf.stem) {
          base[idx] = leaf.lx > 0.3 ? K : W;
          continue;
        }
        // Crisp etched dark outline around leaf silhouette
        if (leaf.edge < 1.85) {
          base[idx] = K;
          continue;
        }
        // Central pale-lit midrib with dark ink groove beside it
        if (leaf.mid < 1.15) {
          base[idx] = W;
          continue;
        }
        if (leaf.mid < 2.2) {
          base[idx] = K;
          continue;
        }
        // Pinnate lateral veins stand out crisply inside shaded leaf blade
        if (leaf.onVein) {
          base[idx] = leaf.u < 0 ? W : (bayer(x, y) < 0.35 ? K : W);
          continue;
        }
        // Engraved leaf shading: left half medium-dark hatched, right half rich dark woodcut
        const hatch = ((x + y) % 4 === 0);
        const shade = leaf.u < 0 ? 0.56 + leaf.v * 0.14 : 0.72 + leaf.v * 0.14;
        base[idx] = (hatch && leaf.u > 0.1) || bayer(x, y) < shade ? K : W;
        continue;
      }

      // Soft cast amber depth halo right under the leaf (offset down-right!)
      const shadowLeaf = leafSample(x - 4, y - 5);
      let d = 0.04;
      // Top-left sunlit glassy dome -> rich warm Bayer halftone honey -> dark bottom-right crescent
      const lit = -nx * 0.58 - ny * 0.65 + nz * 0.48;
      if (lit > 0.68) d = 0.0;
      else if (lit > 0.46) d = 0.07;
      else if (lit > 0.22) d = 0.21;
      else if (lit > 0.0) d = 0.39;
      else if (lit > -0.22) d = 0.58;
      else d = 0.76;

      // Glassy internal bounce-light rim arc along bottom-right edge (translucent amber look!)
      if (dToEdge > 3.5 && dToEdge < 10.5 && ny > 0.18 && nx > -0.2) {
        d = 0.09;
      }
      // Subtle translucent dark ring close inside bottom border
      if (dToEdge < 6.0 && ny > 0.25) {
        d = Math.max(d, 0.72);
      }
      if (shadowLeaf.inLeaf) {
        d = Math.min(0.86, d + 0.24);
      }

      // Sweeping glossy white sheen highlight crescent at upper-left curve
      const specA = Math.atan2(ny, nx);
      if (specA > -2.85 && specA < -1.55 && dist > rEdge * 0.66 && dist < rEdge * 0.84) {
        d = 0.0;
      }
      // Tiny secondary crisp glint dot near top-left
      if (Math.hypot(x - 46, y - 47) < 3.6) {
        d = 0.0;
      }

      // Occasional tiny amber inclusion grain specks
      const sp = hash(x >> 1, y >> 1);
      if (sp > 0.94 && (x & 1) === 0 && (y & 1) === 0 && d > 0.15 && d < 0.65) {
        base[idx] = K;
        continue;
      }

      // Trapped glossy air bubbles inside resin
      let inBubble = false;
      for (const [bx, by, br] of bubbles) {
        const bd = Math.hypot(x - bx, y - by);
        if (bd < br && bd > br - 1.3) {
          base[idx] = K;
          inBubble = true;
          break;
        } else if (bd <= br - 1.3 && x < bx + 0.6 && y < by + 0.6) {
          base[idx] = W;
          inBubble = true;
          break;
        }
      }
      if (inBubble) continue;

      base[idx] = bayer(x, y) < d ? K : W;
    }
  }

  function sparkle(sx, sy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    withOutline(() => {
      for (let i = -ri; i <= ri; i++) {
        put(sx + i, sy, W);
        put(sx, sy + i, W);
      }
      const k = Math.max(1, Math.floor(ri * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) put(sx + dx, sy + dy, W);
        }
      }
    }, 1, buf);
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.set(base);

    // Subtle soft rotating diagonal sheen gleam sweeping across upper amber face
    const sweep = -110 + ((t / 48) * 240);
    for (let y = 26; y <= 130; y++) {
      for (let x = 26; x <= 130; x++) {
        const dx = x - cx, dy = y - cy;
        const rEdge = stoneRadius(Math.atan2(dy, dx));
        if (Math.hypot(dx, dy) > rEdge - 5) continue;
        const leaf = leafSample(x, y);
        if (leaf.inLeaf) continue;
        const band = x * 0.72 + y * 0.68 - 108 - sweep;
        if (Math.abs(band) < 4.5 && ((x + y) & 1) === 0 && dy < 16) {
          buf[y * N + x] = W;
        }
      }
    }

    // Crisp twinkling amber sparkles drifting gently inside & around stone rim
    const s1 = pulse(t, 2, 8, 13, 21);
    const s2 = pulse(t, 16, 22, 27, 35);
    const s3 = pulse(t, 30, 36, 40, 47);
    const s4 = pulse(t, 8, 14, 18, 25);
    if (s1 > 0.15) sparkle(44, 42 + Math.sin(ph) * 2, 2 + s1 * 7);
    if (s2 > 0.15) sparkle(108, 62, 2 + s2 * 7);
    if (s3 > 0.15) sparkle(56, 108, 2 + s3 * 6);
    if (s4 > 0.15) sparkle(124, 34, 2 + s4 * 6);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return polished_amber_fossil_mono;
},
function(){
const copper_kettle_whistle_mono = (() => {
  // 湯気吹く赤銅の丸いヤカン　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = base;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, t = 2, dst = base) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = dst;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t);
    const x1 = Math.min(N - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t);
    const y1 = Math.min(N - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          dst[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) dst[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.max(2, Math.floor(minY)); y <= Math.min(N - 3, Math.ceil(maxY)); y++) {
      const sy = y + 0.013;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function oval(cx, cy, rx, ry, shadeFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function thickCurve(pts, r0, r1, shadeFn) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const g = (i + u) / (pts.length - 1);
        const cx = a[0] + (b[0] - a[0]) * u;
        const cy = a[1] + (b[1] - a[1]) * u;
        const r = r0 + (r1 - r0) * g;
        oval(cx, cy, r, r, (x, y) => shadeFn(x, y, cx, cy, r, g));
      }
    }
  }

  const kcx = 64, kcy = 102;

  // Back-side arched brass/iron handle behind lid
  withOutline(() => {
    const hPts = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + (i / 24) * Math.PI;
      hPts.push([kcx + Math.cos(a) * 35, 76 + Math.sin(a) * 34]);
    }
    thickCurve(hPts, 4.5, 4.5, (x, y, cx, cy, r, g) => {
      // Turned dark wooden grip across top arch
      if (g > 0.25 && g < 0.75) {
        return y < cy - 1.2 ? W : (bayer(x, y) < 0.78 ? K : W);
      }
      return y < cy - 0.8 ? W : (bayer(x, y) < 0.45 ? K : W);
    });
    // Handle grip thickening sleeve
    const grip = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * 1.28 + (i / 14) * Math.PI * 0.44;
      grip.push([kcx + Math.cos(a) * 35, 76 + Math.sin(a) * 34]);
    }
    thickCurve(grip, 6.2, 6.2, (x, y, cx, cy) => {
      return y < cy - 2.3 ? W : ((((x + y) % 5 === 0) && bayer(x, y) < 0.9) || bayer(x, y) < 0.82 ? K : W);
    });
  }, 3);

  // S-curved pouring spout on the right side
  withOutline(() => {
    const spPts = [
      [92, 108], [105, 100], [113, 86], [116, 72], [119, 63]
    ];
    thickCurve(spPts, 10.5, 5.2, (x, y, cx, cy, r) => {
      const dx = (x - cx) / Math.max(1, r);
      const dy = (y - cy) / Math.max(1, r);
      // Bright metallic left edge of spout
      if (dx < -0.25 && dy < 0.35) return W;
      return bayer(x, y) < (0.28 + dx * 0.42 + dy * 0.22) ? K : W;
    });
    // Flared whistling spout nozzle lip
    poly([[112, 61], [126, 65], [124, 71], [111, 67]], (x, y) => x < 118 ? W : (bayer(x, y) < 0.68 ? K : W));
    oval(119, 63, 7, 2.8, K);
  }, 2);

  // Main bulbous turned-copper kettle body
  withOutline(() => {
    // Flared copper base foot ring
    poly([
      [34, 128], [94, 128], [98, 136], [30, 136]
    ], (x, y) => {
      const u = (x - 30) / 68;
      if (y < 130) return K;
      if (u > 0.14 && u < 0.34) return W;
      return bayer(x, y) < (0.28 + Math.abs(u - 0.3) * 0.85) ? K : W;
    });

    // Plump lower belly curving smoothly into shoulder
    const bodyPts = [];
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const rx = 44 + Math.sin(a) * 3.5;
      const ry = 29;
      bodyPts.push([kcx + Math.cos(a) * rx, kcy + Math.sin(a) * ry]);
    }
    poly(bodyPts, (x, y) => {
      const nx = (x - kcx) / 45;
      const ny = (y - kcy) / 29;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      // Classic engraved copper sheen: wide curved bright highlight glare on upper-left
      const inGloss = nx > -0.68 && nx < -0.18 && ny > -0.68 && ny < 0.18 && nz > 0.4;
      if (inGloss) return W;
      // Subtle horizontal lathe-turned copper band groove right along waist
      if (Math.abs(ny - 0.04) < 0.055) return K;
      if (Math.abs(ny + 0.02) < 0.04) return W;
      // Light from top-left (-0.52, -0.58, 0.62)
      const lit = -nx * 0.52 - ny * 0.58 + nz * 0.62;
      let d = 0.06;
      if (lit > 0.66) d = 0.04;
      else if (lit > 0.42) d = 0.18;
      else if (lit > 0.16) d = 0.36;
      else if (lit > -0.1) d = 0.58;
      else d = 0.8;
      // Fine curved horizontal engraving ticks on lower shadowed belly
      if (ny > 0.32 && (y % 4 === 0) && bayer(x, y) < 0.8) d = Math.max(d, 0.62);
      // Thin shadow collar directly beneath the domed lid rim
      if (ny < -0.78) d = 0.86;
      // Delicate bounce reflection along lower-right rim edge
      if (nx > 0.56 && nx < 0.78 && ny > 0.1 && ny < 0.58) d = 0.18;
      return bayer(x, y) < d ? K : W;
    });

    // Stepped metal collar & domed copper lid
    oval(kcx, 76, 26, 7.5, (x, y) => {
      const nx = (x - kcx) / 26;
      if (nx > -0.62 && nx < -0.12 && y < 78) return W;
      return bayer(x, y) < (0.28 + Math.abs(nx + 0.25) * 0.52) ? K : W;
    });
    oval(kcx, 72, 21, 9.5, (x, y) => {
      const nx = (x - kcx) / 21;
      const ny = (y - 72) / 9.5;
      if (nx > -0.62 && nx < -0.15 && ny < 0.1) return W;
      return bayer(x, y) < (0.16 + (nx + 0.4) * 0.45 + Math.max(0, ny) * 0.3) ? K : W;
    });
    // Round dark knob finial on top of lid with crisp white specular dot
    oval(kcx, 62, 6.2, 4.8, (x, y) => {
      if (Math.hypot(x - (kcx - 2), y - 60) < 2.2) return W;
      return K;
    });

    // Side rivets attaching handle brackets to shoulders
    for (const side of [-1, 1]) {
      const rx = kcx + side * 34;
      poly([[rx - 4, 77], [rx + 4, 77], [rx + 5, 86], [rx - 5, 86]], (x, y) => (x < rx ? W : K));
      oval(rx, 82, 1.8, 1.8, K);
    }
  }, 3);

  function steamPuff(cx, cy, r) {
    if (r < 2) return;
    withOutline(() => {
      oval(cx, cy, r, r * 0.9, (x, y) => {
        const u = (x - cx) / r, v = (y - cy) / (r * 0.9);
        // Fluffy white billow with crisp light engraving crescent shade bottom-right
        if (u * 0.55 + v * 0.72 > 0.48) {
          return bayer(x, y) < 0.32 ? K : W;
        }
        return W;
      });
    }, 2, buf);
  }

  function sparkle(sx, sy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    withOutline(() => {
      for (let i = -ri; i <= ri; i++) {
        put(sx + i, sy, W);
        put(sx, sy + i, W);
      }
    }, 1, buf);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    // Subtle brisk boiling vibration jitter!
    const jx = (t % 4 === 0) ? 1 : (t % 4 === 2 ? -1 : 0);
    const jy = Math.round(Math.sin(ph * 4) * 0.9);
    for (let y = 2; y < N - 2; y++) {
      const sy = y - jy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 2; x < N - 2; x++) {
        const sx = x - jx;
        if (sx < 0 || sx >= N) continue;
        const c = base[sy * N + sx];
        if (c) buf[y * N + x] = c;
      }
    }

    // Energetic looping steam plumes whistling straight up-right from the spout tip (119, 60)
    for (let i = 0; i < 4; i++) {
      const u = ((t / 48) + i * 0.25) % 1;
      const sx = 120 + u * 10 + Math.sin(u * Math.PI * 2.5 + i) * 5;
      const sy = 56 - u * 40;
      const env = Math.sin(u * Math.PI);
      const r = 4 + env * (6 + i * 0.7);
      steamPuff(sx, sy, r);
    }

    // Tiny crisp whistle-spark dashes right beside the spout lip
    const p1 = Math.sin(ph * 2) > 0;
    sparkle(p1 ? 133 : 129, p1 ? 58 : 54, p1 ? 5 : 4);
    if (Math.cos(ph * 2) > 0.2) sparkle(38, 86, 5);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return copper_kettle_whistle_mono;
},
function(){
const frost_crystal_burst_mono = (() => {
  // 弾け広がる氷結晶の衝撃波　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);
  let target = buf;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, t = 2) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t);
    const x1 = Math.min(N - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t);
    const y1 = Math.min(N - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) buf[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.max(2, Math.floor(minY)); y <= Math.min(N - 3, Math.ceil(maxY)); y++) {
      const sy = y + 0.013;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      put(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }

  const cx = 78, cy = 78;

  // Draw one faceted crystalline snowflake arm pointing along angle `ang`
  function drawArm(ang, armLen, widthScale) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    const hw = 7.2 * widthScale;

    // Lit left half facet (crisp bright white ice with tiny icy grain)
    poly([
      P(4, 0),
      P(armLen * 0.25, -hw),
      P(armLen * 0.72, -hw * 0.78),
      P(armLen, 0)
    ], (x, y) => bayer(x, y) < 0.08 ? K : W);

    // Shaded right half facet (crisp engraved diagonal hatching + Bayer cool tone)
    poly([
      P(4, 0),
      P(armLen, 0),
      P(armLen * 0.72, hw * 0.78),
      P(armLen * 0.25, hw)
    ], (x, y) => {
      const hatch = ((x - y) % 5 === 0);
      return hatch || bayer(x, y) < 0.36 ? K : W;
    });

    // Two pairs of sharp chevron side crystal spurs
    for (const [frac, spurLen, sw] of [[0.42, 22 * widthScale, 4.6], [0.68, 15 * widthScale, 3.6]]) {
      const baseU = armLen * frac;
      for (const side of [-1, 1]) {
        const sAng = side * 0.96;
        const sc = Math.cos(sAng), ss = Math.sin(sAng);
        const SP = (a, b) => P(baseU + a * sc - b * ss, side * 3 + a * ss + b * sc);
        poly([SP(0, -sw * 0.75), SP(spurLen * 0.55, -sw), SP(spurLen, 0), SP(0, 0)], W);
        poly([SP(0, 0), SP(spurLen, 0), SP(spurLen * 0.55, sw), SP(0, sw * 0.75)], (x, y) => {
          return bayer(x, y) < 0.42 ? K : W;
        });
        const sp0 = SP(0, 0), sp1 = SP(spurLen, 0);
        line(sp0[0], sp0[1], sp1[0], sp1[1], K);
      }
    }
    // Central crisp ridge ink line
    const p0 = P(8, 0), p1 = P(armLen - 2, 0);
    line(p0[0], p0[1], p1[0], p1[1], K);
  }

  function diamond(dx, dy, r) {
    if (r < 1.5) return;
    withOutline(() => {
      poly([[dx, dy - r], [dx + r * 0.72, dy], [dx, dy + r], [dx - r * 0.72, dy]], (x, y) => {
        return x > dx + 0.5 ? (bayer(x, y) < 0.45 ? K : W) : W;
      });
    }, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    // Expanding concentric icy shockwave rings of sparkling droplets & faceted dashes
    for (let ring = 0; ring < 2; ring++) {
      const u = ((t / 48) + ring * 0.5) % 1;
      const rad = 26 + u * 39;
      const count = 18;
      const fade = Math.sin(u * Math.PI);
      if (fade > 0.14) {
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + u * 0.28 + ring * 0.18;
          const px = cx + Math.cos(a) * rad;
          const py = cy + Math.sin(a) * rad;
          if (i % 3 === 0) {
            diamond(px, py, 2.2 + fade * 3.8);
          } else {
            diamond(px, py, 1.8 + fade * 2.2);
          }
        }
      }
    }

    // Subtle crisp pulsing scale on the 6-armed snowflake crystal
    const breath = 1 + Math.sin(ph * 2) * 0.045;
    const armLen = 54 * breath;
    const wScale = 0.94 + Math.sin(ph * 2) * 0.08;

    withOutline(() => {
      // 6 sharp major crystalline arms (every 60°)
      for (let i = 0; i < 6; i++) {
        drawArm(-Math.PI / 2 + (i * Math.PI) / 3, armLen, wScale);
      }

      // 6 delicate intermediate faceted ice spikes
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + Math.PI / 6 + (i * Math.PI) / 3;
        const c = Math.cos(a), s = Math.sin(a);
        const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
        const len = 29 * breath;
        poly([P(8, 0), P(len * 0.45, -4.5), P(len, 0)], W);
        poly([P(8, 0), P(len, 0), P(len * 0.45, 4.5)], (x, y) => bayer(x, y) < 0.5 ? K : W);
      }

      // Faceted hexagonal jewel core center
      const hex = [];
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 3;
        hex.push([cx + Math.cos(a) * 15, cy + Math.sin(a) * 15]);
      }
      poly(hex, (x, y) => {
        const nx = (x - cx) / 15, ny = (y - cy) / 15;
        if (Math.hypot(nx + 0.15, ny + 0.15) < 0.45) return W;
        return nx + ny > 0.2 ? (bayer(x, y) < 0.45 ? K : W) : (bayer(x, y) < 0.15 ? K : W);
      });
      // Crisp inner star bevel lines inside hexagon
      for (let i = 0; i < 6; i++) {
        line(cx, cy, hex[i][0], hex[i][1], K);
      }
    }, 2);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_crystal_burst_mono;
}
]);
