window.pixelBatch("6871-16bit",[
function(){
const wooden_balance_tower_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const gBuf = new Uint8Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function pset(x, y, col, g) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || xi >= S - 3 || yi < 3 || yi >= S - 3) return;
    const i = yi * S + xi;
    cBuf[i] = col;
    gBuf[i] = g;
  }

  function fillPoly(pts, fn, g) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(3, Math.floor(minY));
    const y1 = Math.min(S - 4, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(xi + ((y + 0.5) - yi) * (xj - xi) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(3, Math.ceil(xs[k] - 0.5));
        const x1 = Math.min(S - 4, Math.floor(xs[k + 1] + 0.5));
        for (let x = x0; x <= x1; x++) {
          const col = fn(x, y);
          if (col) pset(x, y, col, g);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, col, g) {
    let a = Math.round(x0), b = Math.round(y0);
    const c = Math.round(x1), d = Math.round(y1);
    const dx = Math.abs(c - a), dy = Math.abs(d - b);
    const sx = a < c ? 1 : -1, sy = b < d ? 1 : -1;
    let err = dx - dy;
    while (true) {
      pset(a, b, col, g);
      if (a === c && b === d) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; a += sx; }
      if (e2 < dx) { err += dx; b += sy; }
    }
  }

  function sparkle(cx, cy, r, col, core) {
    for (let d = -r; d <= r; d++) {
      pset(cx + d, cy, col, 9);
      pset(cx, cy + d, col, 9);
    }
    pset(cx, cy, core, 9);
  }

  function addOutline(col) {
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        if (srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S]) {
          cBuf[i] = col;
          gBuf[i] = 255;
        }
      }
    }
  }

  const INK = hx("#2f1a12");
  const SEAM = hx("#52311d");
  const AO = hx("#704728");
  const TOP = [hx("#e3c18a"), hx("#eed19e"), hx("#f9e6be")];
  const LEFT = [hx("#a87846"), hx("#ba8953"), hx("#cd9f66")];
  const RIGHT = [hx("#784d2a"), hx("#8c5e35"), hx("#9f6f41")];
  const END_L = [hx("#946338"), hx("#a97543"), hx("#be8a54")];
  const END_R = [hx("#6b4324"), hx("#7d502c"), hx("#926037")];
  const SPARK = hx("#fff6c9");
  const WHITE = hx("#ffffff");
  const DUST = hx("#e8cb99");

  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) & 255;
  }

  // Isometric basis: u along right-down, v along left-down, z upward
  const UX = 1, UY = 0.45;
  const VX = -1, VY = 0.45;
  const BW = 4.6;   // single block width
  const BL = 13.8;  // block length = 3 * BW
  const BH = 5.1;   // block height
  const TIERS = 9;

  function iso(cx, cy, u, v, z) {
    return [cx + u * UX + v * VX, cy + u * UY + v * VY - z];
  }

  function drawBox(cx, cy, u0, u1, v0, v1, z0, z1, orient, tid, idx, isActive) {
    const p000 = iso(cx, cy, u0, v0, z0);
    const p100 = iso(cx, cy, u1, v0, z0);
    const p010 = iso(cx, cy, u0, v1, z0);
    const p110 = iso(cx, cy, u1, v1, z0);
    const p001 = iso(cx, cy, u0, v0, z1);
    const p101 = iso(cx, cy, u1, v0, z1);
    const p011 = iso(cx, cy, u0, v1, z1);
    const p111 = iso(cx, cy, u1, v1, z1);

    const gSeed = tid * 17 + idx * 31;
    const isTopTier = tid === TIERS - 1;
    const leftPalette = orient === 0 ? END_L : LEFT;
    const rightPalette = orient === 0 ? RIGHT : END_R;

    // Left-front face (v = v1): from p01 to p11
    fillPoly([p011, p111, p110, p010], (x, y) => {
      const ly = y - p011[1];
      if (ly < 0.9 && !isActive && tid < TIERS - 1) return AO;
      const grain = ((x + y * 2 + gSeed) % 5 === 0) ? 0 : ((h2(x, y + gSeed) & 7) === 0 ? 0 : 1);
      if (isActive && (y < p011[1] + 2.2)) return TOP[0];
      return (y - (x - p011[0]) * 0.45) < p011[1] + 1.4 ? leftPalette[2] : leftPalette[grain];
    }, 2);

    // Right-front face (u = u1): from p11 to p10
    fillPoly([p111, p101, p100, p110], (x, y) => {
      const grain = ((x - y * 2 + gSeed) % 6 === 0) ? 0 : 1;
      const edgeTop = (y + (x - p111[0]) * 0.45) < p111[1] + 1.4;
      if (edgeTop && isActive) return rightPalette[2];
      return (h2(x + gSeed, y) & 11) === 0 ? rightPalette[0] : rightPalette[grain];
    }, 3);

    // Draw top face on top tier or pulled block
    if (isTopTier || isActive) {
      fillPoly([p001, p101, p111, p011], (x, y) => {
        const grain = ((x * 2 + y + gSeed) % 7 === 0) ? 0 : ((y + gSeed) % 4 === 0 ? 2 : 1);
        return TOP[grain];
      }, 1);
      line(p001[0], p001[1], p101[0], p101[1], TOP[2], 1);
      line(p001[0], p001[1], p011[0], p011[1], TOP[2], 1);
      line(p011[0], p011[1], p111[0], p111[1], TOP[2], 1);
    }

    // Crisp recessed seams separating every block and horizontal tier course
    line(p011[0], p011[1], p111[0], p111[1], isTopTier ? TOP[2] : SEAM, 2);
    line(p111[0], p111[1], p101[0], p101[1], isTopTier ? TOP[1] : SEAM, 3);
    line(p111[0], p111[1], p110[0], p110[1], SEAM, 3);
    line(p010[0], p010[1], p110[0], p110[1], SEAM, 2);
    line(p110[0], p110[1], p100[0], p100[1], SEAM, 3);
    line(p011[0], p011[1], p010[0], p010[1], SEAM, 2);
    line(p101[0], p101[1], p100[0], p100[1], SEAM, 3);

    // Subtle light bevel 1px below seam on each face so stacked courses read crisply
    line(p011[0], p011[1] + 1, p111[0], p111[1] + 1, leftPalette[2], 2);
    line(p111[0], p111[1] + 1, p101[0], p101[1] + 1, rightPalette[2], 3);

    // Subtle wood ring dot on end grain
    if (orient === 0) {
      const mx = Math.round((p011[0] + p110[0]) * 0.5);
      const my = Math.round((p011[1] + p110[1]) * 0.5);
      pset(mx, my, SEAM, 2);
      pset(mx - 1, my, leftPalette[0], 2);
    } else {
      const mx = Math.round((p111[0] + p100[0]) * 0.5);
      const my = Math.round((p111[1] + p100[1]) * 0.5);
      pset(mx, my, SEAM, 3);
    }
  }

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48;

    // Smooth ease-out slide cycle for middle tier (tier 4, center block idx 1)
    let pull = 0;
    if (ph < 0.35) {
      const s = ph / 0.35;
      pull = s * s * (3 - 2 * s);
    } else if (ph < 0.55) {
      pull = 1;
    } else if (ph < 0.90) {
      const s = (ph - 0.55) / 0.35;
      pull = 1 - s * s * (3 - 2 * s);
    } else {
      pull = 0;
    }

    const slideDist = pull * 10.5;
    // Slight wobble of the upper tower while block slides
    const wobble = Math.sin(ph * Math.PI * 6) * pull * 1.15;

    const baseCX = 33.5;
    const baseCY = 52.5;

    for (let tier = 0; tier < TIERS; tier++) {
      const orient = tier % 2; // 0: runs along u (front-left ends), 1: runs along v (front-right ends)
      const z0 = tier * BH;
      const z1 = z0 + BH;
      const tierShift = tier > 4 ? wobble * ((tier - 4) / 4) : (tier === 4 ? wobble * 0.15 : 0);
      const cx = baseCX + tierShift;
      const cy = baseCY;

      if (orient === 0) {
        // Draw back-to-front along v: idx 0 (v=0..BW), 1 (center), 2 (v=2BW..3BW)
        for (let idx = 0; idx < 3; idx++) {
          const isPull = (tier === 4 && idx === 1);
          const uShift = isPull ? slideDist : 0;
          const v0 = -BL * 0.5 + idx * BW;
          const v1 = v0 + BW;
          const u0 = -BL * 0.5 + uShift;
          const u1 = BL * 0.5 + uShift;
          drawBox(cx, cy, u0, u1, v0, v1, z0, z1, orient, tier, idx, isPull && pull > 0.12);
        }
      } else {
        // Draw back-to-front along u: idx 0..2
        for (let idx = 0; idx < 3; idx++) {
          const u0 = -BL * 0.5 + idx * BW;
          const u1 = u0 + BW;
          drawBox(cx, cy, u0, u1, -BL * 0.5, BL * 0.5, z0, z1, orient, tier, idx, false);
        }
      }
    }

    // Clean subtle detached motion tick & sparkle when center block slides far out
    if (pull > 0.45) {
      const mx = Math.round(baseCX + BL * 0.5 + slideDist + 4);
      const my = Math.round(baseCY + BL * 0.5 * UY - 4.5 * BH - 2);
      pset(mx, my, DUST, 9);
      pset(mx + 1, my, SPARK, 9);
      pset(mx, my + 4, DUST, 9);
    }
    if (pull > 0.72) {
      sparkle(Math.round(baseCX + 14 + slideDist * 0.4), Math.round(baseCY - 25), 2, SPARK, WHITE);
    }

    // Slight tension line near top corner on peak wobble
    if (Math.abs(wobble) > 0.65) {
      const side = wobble > 0 ? 1 : -1;
      const sx = Math.round(baseCX + side * 14);
      const sy = Math.round(baseCY - TIERS * BH + 3);
      pset(sx, sy, SPARK, 9);
      pset(sx + side, sy - 2, SPARK, 9);
      pset(sx + side * 2, sy + 1, DUST, 9);
    }

    addOutline(INK);
    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_balance_tower_16bit;
},
function(){
const colored_wax_crayon_box_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const gBuf = new Uint8Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function pset(x, y, col, g) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= S - 3 || yi < 3 || yi >= S - 3) return;
    const i = yi * S + xi;
    cBuf[i] = col;
    gBuf[i] = g;
  }

  function rect(x, y, w, h, fn, g) {
    const x0 = Math.max(3, Math.round(x));
    const y0 = Math.max(3, Math.round(y));
    const x1 = Math.min(S - 4, Math.round(x + w - 1));
    const y1 = Math.min(S - 4, Math.round(y + h - 1));
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const col = typeof fn === "function" ? fn(i - x0, j - y0, x1 - x0 + 1, y1 - y0 + 1) : fn;
        if (col) pset(i, j, col, g);
      }
    }
  }

  function fillPoly(pts, fn, g) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let y = Math.max(3, Math.floor(minY)); y <= Math.min(S - 4, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(xi + ((y + 0.5) - yi) * (xj - xi) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(3, Math.ceil(xs[k] - 0.5)); x <= Math.min(S - 4, Math.floor(xs[k + 1] + 0.5)); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) pset(x, y, col, g);
        }
      }
    }
  }

  function disc(cx, cy, r, col, g) {
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) pset(x, y, col, g);
      }
    }
  }

  function sparkle(cx, cy, r, col, core) {
    for (let d = -r; d <= r; d++) {
      pset(cx + d, cy, col, 9);
      pset(cx, cy + d, col, 9);
    }
    pset(cx, cy, core, 9);
  }

  function addOutline(col) {
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        if (srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S]) {
          cBuf[i] = col;
          gBuf[i] = 255;
        }
      }
    }
  }

  const INK = hx("#281a18");
  const BAND_INK = hx("#2b2322");
  const BOX_D = hx("#c4881a");
  const BOX_M = hx("#e8af2a");
  const BOX_B = hx("#f8d256");
  const BOX_H = hx("#fff0a8");
  const BOX_IN = hx("#694613");
  const BOX_IN2 = hx("#8f611b");
  const GRN_D = hx("#227545");
  const GRN_M = hx("#349e5c");
  const GRN_B = hx("#65cc7f");
  const CREAM = hx("#fff5da");
  const WHITE = hx("#ffffff");
  const SPARK = hx("#fff5b8");

  // Red, Orange, Yellow, Green, Blue, Purple crayon ramps (shadow, mid, light, shine)
  const CRAYONS = [
    [hx("#8f1e24"), hx("#d63232"), hx("#f56b5e"), hx("#ffb5a8")],
    [hx("#9c4211"), hx("#e36e1e"), hx("#fa9f44"), hx("#ffd69c")],
    [hx("#a87b11"), hx("#e3b522"), hx("#fae052"), hx("#fff7b3")],
    [hx("#1d6631"), hx("#32a34f"), hx("#68cf71"), hx("#b8f5b8")],
    [hx("#19418a"), hx("#2b73cf"), hx("#61aaf5"), hx("#b8e0ff")],
    [hx("#4d2478"), hx("#8244bd"), hx("#b57ce6"), hx("#e3c7ff")]
  ];

  const boxX = 11;
  const boxW = 50;
  const boxTop = 34;
  const boxBot = 60;

  function drawCrayon(cx, baseY, w, ramp, grp) {
    // Tapered wax tip
    const tipH = 8;
    const tipTop = baseY - tipH;
    for (let dy = 0; dy < tipH; dy++) {
      const t = dy / tipH;
      const half = 0.8 + t * (w * 0.5 - 0.8);
      const y = tipTop + dy;
      const x0 = Math.round(cx - half);
      const x1 = Math.round(cx + half);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / Math.max(0.5, half);
        let col = ramp[1];
        if (u > 0.45) col = ramp[0];
        else if (u < -0.15 && u > -0.65) col = ramp[2];
        if (u <= -0.3 && u >= -0.6 && dy >= 2 && dy <= 5) col = ramp[3];
        pset(x, y, col, grp);
      }
    }
    // Flat blunted wax tip highlight
    pset(Math.round(cx), tipTop, ramp[2], grp);
    // Flat shoulder seam
    for (let x = Math.round(cx - w * 0.5); x <= Math.round(cx + w * 0.5); x++) {
      pset(x, baseY, ramp[0], grp);
    }
    // Wax neck collar
    rect(Math.round(cx - w * 0.5), baseY + 1, w + 1, 2, (i, _j, rw) => {
      const u = i / Math.max(1, rw - 1);
      return u < 0.25 ? ramp[2] : u > 0.72 ? ramp[0] : ramp[1];
    }, grp);
    // Paper wrapper body
    rect(Math.round(cx - w * 0.5), baseY + 3, w + 1, 18, (i, j, rw) => {
      const u = i / Math.max(1, rw - 1);
      if (j === 1 || j === 2 || j === 5) return u > 0.75 ? BAND_INK : BAND_INK;
      if (j === 3 || j === 4) return u < 0.3 ? ramp[3] : ramp[2];
      return u < 0.28 ? ramp[2] : u > 0.72 ? ramp[0] : ramp[1];
    }, grp);
    // Crisp dark edge dividers between adjacent crayons
    for (let y = baseY + 1; y <= baseY + 20; y++) {
      pset(Math.round(cx - w * 0.5), y, INK, grp);
      pset(Math.round(cx + w * 0.5), y, INK, grp);
    }
  }

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 36 + 36) % 36;

    // Open back cardboard flap behind crayons
    fillPoly([
      [boxX + 1, boxTop + 2],
      [boxX + 4, 21],
      [boxX + boxW - 5, 21],
      [boxX + boxW - 2, boxTop + 2]
    ], (_x, y) => {
      if (y === 21 || y === 22) return BOX_H;
      if (y > 28) return BOX_IN;
      return y < 25 ? BOX_B : BOX_M;
    }, 1);
    // Inner dark pocket wall behind crayons
    rect(boxX + 2, 26, boxW - 4, 12, (_i, j) => j < 4 ? BOX_IN2 : BOX_IN, 1);

    // 6 bouncing rainbow crayons popping up in staggered wave order
    const step = 7.4;
    const startX = boxX + 6.5;
    for (let i = 0; i < 6; i++) {
      // Staggered phase: all six clearly peek above rim while taking turns jumping!
      const local = (t - i * 6 + 36) % 36;
      let lift = 0;
      if (local < 12) {
        const s = local / 12;
        lift = Math.sin(s * Math.PI) * 6.5;
      }
      const cx = startX + i * step;
      const baseY = 27 - Math.round(lift);
      drawCrayon(cx, baseY, 6, CRAYONS[i], 2 + i);
      if (lift > 5.4) {
        sparkle(Math.round(cx + 2), baseY - 10, 1, SPARK, WHITE);
      }
    }

    // Front yellow cardboard box body with side fold shading
    fillPoly([
      [boxX, boxTop],
      [boxX + 13, boxTop],
      [boxX + 16, boxTop + 5],
      [boxX + boxW - 16, boxTop + 5],
      [boxX + boxW - 13, boxTop],
      [boxX + boxW - 1, boxTop],
      [boxX + boxW - 1, boxBot],
      [boxX, boxBot]
    ], (x, y) => {
      // Left and right vertical fold shading
      if (x <= boxX + 2) return BOX_H;
      if (x >= boxX + boxW - 5) return BOX_D;
      // Top bevel highlight
      const rimY = (x > boxX + 14 && x < boxX + boxW - 14) ? boxTop + 5 : boxTop;
      if (y <= rimY + 1) return BOX_H;
      // Bottom fold shadow
      if (y >= boxBot - 2) return BOX_D;
      // Classic green curved decorative band across lower box front
      const wave = Math.sin((x - boxX) / boxW * Math.PI * 2) * 2.2;
      const gy = 48 + wave;
      if (y >= gy && y <= gy + 8) {
        if (y <= gy + 1.2) return GRN_B;
        if (y >= gy + 6.5) return GRN_D;
        return GRN_M;
      }
      return y < boxTop + 8 ? BOX_B : BOX_M;
    }, 10);

    // Subtle tiny rainbow dots + crisp "6" badge on front yellow card
    rect(boxX + 19, 41, 12, 8, (i, j) => {
      if (i === 0 || i === 11 || j === 0 || j === 7) return BOX_D;
      return CREAM;
    }, 11);
    for (let i = 0; i < 6; i++) {
      pset(boxX + 20 + i * 2, 46, CRAYONS[i][1], 11);
    }
    // Crisp cute mini "6" emblem on badge center
    const ex = boxX + 24, ey = 42;
    pset(ex + 1, ey, BAND_INK, 11); pset(ex + 2, ey, BAND_INK, 11);
    pset(ex, ey + 1, BAND_INK, 11);
    pset(ex, ey + 2, BAND_INK, 11); pset(ex + 1, ey + 2, BAND_INK, 11);
    pset(ex, ey + 3, BAND_INK, 11); pset(ex + 2, ey + 3, BAND_INK, 11);
    pset(ex + 1, ey + 3, CREAM, 11);

    // Bottom tiny color wave accent dots on green band
    disc(boxX + 11, 51, 1.1, BOX_B, 11);
    disc(boxX + 39, 53, 1.1, BOX_B, 11);

    // Clean inner ink seam around top rim dip
    for (let x = boxX + 13; x <= boxX + boxW - 13; x++) {
      const y = (x >= boxX + 16 && x <= boxX + boxW - 16) ? boxTop + 5 : boxTop + Math.min(5, Math.abs(x - (boxX + 13)) + 1);
      if (x >= boxX + 16 && x <= boxX + boxW - 16) pset(x, y, BOX_H, 10);
    }

    // Small corner bottom highlight sheen
    for (let x = boxX + 3; x <= boxX + boxW - 6; x++) {
      pset(x, boxBot - 1, BOX_D, 10);
    }

    addOutline(INK);
    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return colored_wax_crayon_box_16bit;
},
function(){
const wooden_bedside_caddy_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const gBuf = new Uint8Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function pset(x, y, col, g) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= S - 3 || yi < 3 || yi >= S - 3) return;
    const i = yi * S + xi;
    cBuf[i] = col;
    gBuf[i] = g;
  }

  function ellipse(cx, cy, rx, ry, fn, g) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const col = typeof fn === "function" ? fn(u, v, x, y) : fn;
          if (col) pset(x, y, col, g);
        }
      }
    }
  }

  function capsule(x0, y0, x1, y1, r0, r1, fn, g) {
    const mr = Math.max(r0, r1) + 1;
    const minX = Math.floor(Math.min(x0, x1) - mr);
    const maxX = Math.ceil(Math.max(x0, x1) + mr);
    const minY = Math.floor(Math.min(y0, y1) - mr);
    const maxY = Math.ceil(Math.max(y0, y1) + mr);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const r = r0 + (r1 - r0) * t;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) {
          const side = ((x - qx) * -dy + (y - qy) * dx) / (len * Math.max(0.4, r));
          const col = fn(t, side, x, y);
          if (col) pset(x, y, col, g);
        }
      }
    }
  }

  function fillPoly(pts, fn, g) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let y = Math.max(3, Math.floor(minY)); y <= Math.min(S - 4, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(xi + ((y + 0.5) - yi) * (xj - xi) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(3, Math.ceil(xs[k] - 0.5)); x <= Math.min(S - 4, Math.floor(xs[k + 1] + 0.5)); x++) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) pset(x, y, col, g);
        }
      }
    }
  }

  function addOutline(colFn) {
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        const nc = srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S];
        if (nc) {
          cBuf[i] = typeof colFn === "function" ? colFn(nc) : colFn;
          gBuf[i] = 255;
        }
      }
    }
  }

  const INK = hx("#2d1b15");
  const WOOD_T = [hx("#b88954"), hx("#d4a770"), hx("#eac694"), hx("#f9e2ba")];
  const WOOD_S = [hx("#6e4626"), hx("#8c5e36"), hx("#aa7a4a"), hx("#c89864")];
  const FOOT = hx("#52321b");
  const BRASS = hx("#e6bd5c");
  const BOOK = [hx("#692228"), hx("#a6363e"), hx("#d45558"), hx("#f08a84")];
  const PAGES = [hx("#c9c0ad"), hx("#ede5d5"), hx("#fffbf2")];
  const RIBBON = hx("#f2c84b");
  const MUG = [hx("#548582"), hx("#7db5b0"), hx("#b0dbd7"), hx("#e3f7f5")];
  const COFFEE = [hx("#3d1f12"), hx("#6b3b22")];
  const STEAM = [hx("#daeef2"), hx("#ffffff")];

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 1.2);
    const bob = Math.sin(ph * 2) > 0.5 ? 1 : 0;
    const cx = 36 + sway;
    const topY = 30 - bob;
    const sheenU = -1.2 + (t / 48) * 2.4;

    // 3 splayed tapered white-oak legs (back center drawn first)
    const legCol = (tt, side) => {
      if (tt > 0.87) return BRASS;
      if (tt > 0.80) return FOOT;
      if (side < -0.25) return WOOD_S[3];
      if (side > 0.35) return WOOD_S[0];
      return WOOD_S[1];
    };
    // Back middle leg
    capsule(cx + 1, topY + 6, cx + 1 + sway * 0.4, 57, 2.3, 1.5, (tt, side) => {
      if (tt > 0.88) return FOOT;
      return side < 0 ? WOOD_S[1] : WOOD_S[0];
    }, 1);
    // Front left splayed leg
    capsule(cx - 12, topY + 5, 19 + sway * 0.3, 62, 2.7, 1.7, legCol, 2);
    // Front right splayed leg
    capsule(cx + 12, topY + 5, 53 + sway * 0.3, 62, 2.7, 1.7, legCol, 2);

    // Recessed under-apron shadow rim
    ellipse(cx, topY + 6, 17, 6.5, WOOD_S[0], 3);
    // Thick beveled tabletop edge wall
    ellipse(cx, topY + 3.5, 24, 9.5, (u, v) => {
      if (u < -0.35) return WOOD_S[3];
      if (u < 0.25) return WOOD_S[2];
      if (u < 0.65) return WOOD_S[1];
      return WOOD_S[0];
    }, 4);

    // Round white-oak tabletop surface with warm flowing wood grain & sweeping sheen
    ellipse(cx, topY, 24, 9.2, (u, v) => {
      const grain = Math.sin(v * 11 + Math.sin(u * 3.5) * 1.4);
      const sheen = Math.abs(u - sheenU + v * 0.35) < 0.24;
      if (sheen) return WOOD_T[3];
      if (grain > 0.62) return WOOD_T[0];
      if (grain < -0.58) return WOOD_T[2];
      return v < -0.45 ? WOOD_T[2] : WOOD_T[1];
    }, 5);
    // Crisp bright front-top bevel edge
    for (let x = cx - 22; x <= cx + 22; x++) {
      const u = (x - cx) / 24;
      if (Math.abs(u) <= 0.96) {
        const y = topY + Math.sqrt(1 - u * u) * 9.2;
        pset(x, y, u < 0.2 ? WOOD_T[3] : WOOD_T[2], 5);
      }
    }

    // Contact shadows on tabletop beneath book and mug
    ellipse(cx - 8, topY + 1.5, 9, 3.6, WOOD_S[1], 5);
    ellipse(cx + 10, topY + 1.5, 6.5, 2.8, WOOD_S[1], 5);

    // Tiny charming tilted red hardcover book with white pages & bookmark ribbon
    const bx = cx - 9, by = topY - 1;
    // Lower hardcover shadow edge
    fillPoly([[bx - 10, by - 1], [bx + 1, by - 5], [bx + 9, by + 1], [bx - 2, by + 5]], BOOK[0], 6);
    // Creamy stacked pages front edges
    fillPoly([[bx - 9, by - 2], [bx - 2, by + 3], [bx - 2, by + 1], [bx - 9, by - 4]], PAGES[1], 6);
    fillPoly([[bx - 2, by + 3], [bx + 8, by - 1], [bx + 8, by - 3], [bx - 2, by + 1]], PAGES[0], 6);
    pset(bx + 2, by + 1, RIBBON, 6);
    pset(bx + 2, by + 2, RIBBON, 6);
    pset(bx + 3, by + 3, RIBBON, 6);
    // Book top crimson cover
    fillPoly([[bx - 10, by - 4], [bx + 1, by - 8], [bx + 9, by - 2], [bx - 2, by + 2]], (x, y) => {
      const dist = Math.abs((x - bx) + (y - (by - 3)) * 1.4);
      if (dist < 1.2) return BOOK[3];
      return y < by - 4 ? BOOK[2] : BOOK[1];
    }, 6);
    // Subtle gold cover emblem dot
    pset(bx - 1, by - 3, BRASS, 6);
    pset(bx, by - 3, BRASS, 6);
    pset(bx - 2, by - 4, BRASS, 6);

    // Cozy mint-ceramic mug with rounded handle and warm coffee
    const mx = cx + 10, my = topY - 1;
    // Mug handle on right
    for (let a = -1.3; a <= 1.3; a += 0.22) {
      const hx1 = mx + 5.5 + Math.cos(a) * 3.1;
      const hy1 = my - 5.5 + Math.sin(a) * 3.1;
      pset(hx1, hy1, a < 0 ? MUG[3] : MUG[0], 7);
      pset(hx1 + 0.8, hy1, MUG[1], 7);
    }
    // Mug cylindrical body
    for (let dy = 0; dy <= 10; dy++) {
      const y = my - dy;
      for (let dx = -5; dx <= 5; dx++) {
        const u = dx / 5;
        let col = MUG[1];
        if (dy === 0) col = MUG[0];
        else if (u < -0.35) col = MUG[3];
        else if (u < 0.1) col = MUG[2];
        else if (u > 0.55) col = MUG[0];
        pset(mx + dx, y, col, 7);
      }
    }
    // Mug rim & coffee liquid top
    ellipse(mx, my - 10, 5.2, 2.2, MUG[3], 7);
    ellipse(mx, my - 10, 3.8, 1.4, (u) => u < -0.1 ? COFFEE[1] : COFFEE[0], 7);

    // Delicate curling white steam wisp rising smoothly from the mug
    for (let k = 0; k < 2; k++) {
      const sp = ((t / 48) + k * 0.5) % 1;
      const sy = my - 12 - sp * 11;
      const sx = mx - 1 + k * 2 + Math.sin(sp * Math.PI * 2 + ph) * 2.2;
      if (sp < 0.88) {
        pset(sx, sy, sp < 0.4 ? STEAM[1] : STEAM[0], 9);
        if (sp > 0.15 && sp < 0.72) pset(sx, sy - 1, STEAM[1], 9);
      }
    }

    addOutline((nc) => (nc === STEAM[0] || nc === STEAM[1]) ? hx("#9fb8bf") : INK);
    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_bedside_caddy_16bit;
},
function(){
const glass_liebig_condenser_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const gBuf = new Uint8Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function pset(x, y, col, g) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= S - 3 || yi < 3 || yi >= S - 3) return;
    const i = yi * S + xi;
    cBuf[i] = col;
    gBuf[i] = g;
  }

  function disc(cx, cy, r, col, g) {
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) pset(x, y, col, g);
      }
    }
  }

  function rect(x, y, w, h, fn, g) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const col = typeof fn === "function" ? fn(i, j, w, h) : fn;
        if (col) pset(x + i, y + j, col, g);
      }
    }
  }

  function ellipse(cx, cy, rx, ry, fn, g) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const col = typeof fn === "function" ? fn(u, v) : fn;
          if (col) pset(x, y, col, g);
        }
      }
    }
  }

  function sparkle(cx, cy, r, col, core) {
    for (let d = -r; d <= r; d++) {
      pset(cx + d, cy, col, 9);
      pset(cx, cy + d, col, 9);
    }
    pset(cx, cy, core, 9);
  }

  function addOutline(col) {
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        if (srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S]) {
          cBuf[i] = col;
          gBuf[i] = 255;
        }
      }
    }
  }

  const INK = hx("#18283b");
  const GLASS_D = hx("#6ba4c7");
  const GLASS_M = hx("#b0e0f5");
  const GLASS_B = hx("#e3f8ff");
  const GLASS_IN = hx("#7cb7d9");
  const WHITE = hx("#ffffff");
  const STOP_D = hx("#344559");
  const STOP_M = hx("#546e87");
  const STOP_B = hx("#86a6c2");
  const COIL_EDGE = hx("#2d5a7d");
  const COIL_BACK = hx("#4e87ad");
  const COIL_FRONT = hx("#b8eeff");
  const LIQ = [hx("#114e9e"), hx("#1f7de0"), hx("#4cc4ff"), hx("#bdf2ff")];
  const SPARK = hx("#9cf0ff");

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36;
    const cx = 36;
    const jTop = 20;
    const jBot = 49;
    const jHW = 12;

    // Left lower inlet nozzle and right upper outlet side-arm
    rect(cx - jHW - 9, jBot - 7, 10, 5, (_i, j) => j === 0 ? WHITE : j === 1 ? GLASS_B : j === 4 ? GLASS_D : GLASS_M, 1);
    ellipse(cx - jHW - 9, jBot - 4.5, 2.0, 2.6, (u) => u < 0 ? GLASS_D : LIQ[1], 1);
    rect(cx + jHW, jTop + 3, 10, 5, (_i, j) => j === 0 ? WHITE : j === 1 ? GLASS_B : j === 4 ? GLASS_D : GLASS_M, 1);
    ellipse(cx + jHW + 9, jTop + 5.5, 2.0, 2.6, (u) => u > 0 ? GLASS_D : GLASS_B, 1);

    // Upper neck and flared glass funnel mouth (compact vertical span ~81% occ)
    rect(cx - 5, 13, 10, 7, (i) => i <= 2 ? GLASS_B : i >= 7 ? GLASS_D : GLASS_M, 2);
    rect(cx - 7, 10, 14, 3, (i, j) => j === 0 ? WHITE : i <= 3 ? GLASS_B : i >= 10 ? GLASS_D : GLASS_M, 2);
    ellipse(cx, 10, 7, 2.0, (_u, v) => v < 0 ? GLASS_B : LIQ[1], 2);

    // Dark teal-slate rubber stopper sealing top neck
    rect(cx - 7, 16, 14, 4, (i, j) => j === 0 ? STOP_B : i > 9 ? STOP_D : STOP_M, 3);

    // Lower tapered drip nozzle stem
    for (let dy = 0; dy < 6; dy++) {
      const hw = 4.4 - dy * 0.45;
      const y = jBot + 1 + dy;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / Math.max(0.5, hw);
        pset(x, y, u < -0.35 ? WHITE : u < 0.2 ? GLASS_B : u > 0.5 ? GLASS_D : LIQ[1], 2);
      }
    }

    // Outer wide clear cylindrical jacket backdrop
    rect(cx - jHW, jTop, jHW * 2 + 1, jBot - jTop + 1, (i, _j, w) => {
      const u = (i / (w - 1)) * 2 - 1;
      if (u < -0.75) return GLASS_M;
      if (u > 0.72) return GLASS_D;
      if (u < -0.3) return GLASS_B;
      return Math.abs(u) < 0.35 ? GLASS_IN : GLASS_M;
    }, 1);
    ellipse(cx, jTop, jHW + 0.4, 3.8, (_u, v) => v < -0.2 ? GLASS_B : GLASS_M, 1);
    ellipse(cx, jBot, jHW + 0.4, 3.8, (_u, v) => v > 0.2 ? GLASS_D : GLASS_M, 1);

    // Crisp continuous helical glass coil (3.5 loops) with clear edge borders
    const loops = 3.5;
    const steps = 180;
    const coilTop = jTop + 3;
    const coilBot = jBot - 2;
    for (let pass = 0; pass < 2; pass++) {
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const ang = u * Math.PI * 2 * loops;
        const isFront = Math.cos(ang) >= 0;
        if ((pass === 0 && isFront) || (pass === 1 && !isFront)) continue;
        const px = cx + Math.sin(ang) * 8.2;
        const py = coilTop + u * (coilBot - coilTop);

        // Dark coil glass border so each spiral loop reads unmistakably
        disc(px, py, isFront ? 2.6 : 2.1, COIL_EDGE, isFront ? 5 : 4);
      }
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const ang = u * Math.PI * 2 * loops;
        const isFront = Math.cos(ang) >= 0;
        if ((pass === 0 && isFront) || (pass === 1 && !isFront)) continue;
        const px = cx + Math.sin(ang) * 8.2;
        const py = coilTop + u * (coilBot - coilTop);

        const d1 = (u - ph + 1) % 1;
        const d2 = (u - (ph + 0.5) + 1) % 1;
        const flow = (d1 < 0.30 || d2 < 0.24);
        const head = (d1 < 0.08 || d2 < 0.07);

        let col;
        if (flow) {
          col = isFront ? (head ? LIQ[3] : LIQ[2]) : LIQ[0];
        } else {
          col = isFront ? COIL_FRONT : COIL_BACK;
        }
        disc(px, py, isFront ? 1.8 : 1.4, col, isFront ? 5 : 4);
        if (isFront && flow && head) pset(px - 0.5, py - 0.5, WHITE, 5);
      }
    }

    // Crisp outer glass specular reflection bars
    for (let y = jTop + 2; y <= jBot - 2; y++) {
      pset(cx - jHW + 2, y, WHITE, 6);
      pset(cx + jHW - 2, y, GLASS_D, 6);
    }

    // Bottom bright blue droplet forming and dropping neatly inside margin (y <= 62)
    const dp = ph;
    if (dp < 0.42) {
      const r = 1.0 + (dp / 0.42) * 1.3;
      disc(cx, 56 + r * 0.4, r, LIQ[1], 7);
      pset(cx - 0.5, 56, LIQ[3], 7);
    } else if (dp < 0.86) {
      const fd = (dp - 0.42) / 0.44;
      const dy = 56.5 + fd * 5.2;
      ellipse(cx, dy, 1.7, 2.2, (u, v) => (u < -0.2 && v < 0) ? WHITE : v > 0.3 ? LIQ[0] : LIQ[2], 7);
    } else {
      const sd = (dp - 0.86) / 0.14;
      pset(cx - 2 - sd, 61, LIQ[2], 7);
      pset(cx + 2 + sd, 61, LIQ[2], 7);
    }

    // Science sparkles blinking asynchronously
    if (t < 12 || (t >= 18 && t < 28)) {
      sparkle(16, 26, (t % 12 < 5) ? 2 : 1, SPARK, WHITE);
    }
    if (t >= 10 && t < 26) {
      sparkle(56, 42, (t >= 15 && t < 21) ? 2 : 1, SPARK, WHITE);
    }
    if (t >= 26 || t < 6) {
      sparkle(51, 14, 1, LIQ[3], WHITE);
    }

    addOutline(INK);
    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_liebig_condenser_16bit;
},
function(){
const pocket_gps_tracker_tag_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const gBuf = new Uint8Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function pset(x, y, col, g) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= S - 3 || yi < 3 || yi >= S - 3) return;
    const i = yi * S + xi;
    cBuf[i] = col;
    gBuf[i] = g;
  }

  function disc(cx, cy, r, fn, g) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const col = typeof fn === "function" ? fn(u, v, Math.sqrt(d2)) : fn;
          if (col) pset(x, y, col, g);
        }
      }
    }
  }

  function arcRing(cx, cy, r, thick, col, g, a0, a1) {
    const steps = Math.max(24, Math.ceil(r * 7));
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      for (let dr = -thick * 0.5; dr <= thick * 0.5; dr += 0.5) {
        pset(cx + Math.cos(a) * (r + dr), cy + Math.sin(a) * (r + dr), col, g);
      }
    }
  }

  function addOutline(colFn) {
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        const nc = srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S];
        if (nc) {
          cBuf[i] = colFn(nc);
          gBuf[i] = 255;
        }
      }
    }
  }

  const INK = hx("#232b40");
  const WAVE_INK = hx("#4fa2db");
  const SILV = [hx("#5a677d"), hx("#8c9bb0"), hx("#becad9"), hx("#edf3fa")];
  const SHELL = [hx("#c0cddc"), hx("#dce5f0"), hx("#f0f5fa"), hx("#ffffff")];
  const CYAN = [hx("#1658b5"), hx("#2380e6"), hx("#49afff"), hx("#b0e6ff")];
  const PULSE = [hx("#59c4ff"), hx("#99e3ff"), hx("#d6f5ff")];

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36;
    const cx = 36, cy = 36;

    // Two soft expanding sky-blue search ripple arcs radiating around the smart tag (~81% occ)
    for (let k = 0; k < 2; k++) {
      const rp = (ph + k * 0.5) % 1;
      const rr = 18.2 + rp * 8.6;
      const col = rp < 0.35 ? PULSE[0] : rp < 0.72 ? PULSE[1] : PULSE[2];
      const gap = 0.25 + rp * 0.14;
      arcRing(cx, cy, rr, rp < 0.5 ? 1.8 : 1.1, col, 8, -Math.PI * 0.25 + gap, Math.PI * 0.25 - gap);
      arcRing(cx, cy, rr, rp < 0.5 ? 1.8 : 1.1, col, 8, Math.PI * 0.25 + gap, Math.PI * 0.75 - gap);
      arcRing(cx, cy, rr, rp < 0.5 ? 1.8 : 1.1, col, 8, Math.PI * 0.75 + gap, Math.PI * 1.25 - gap);
      arcRing(cx, cy, rr, rp < 0.5 ? 1.8 : 1.1, col, 8, -Math.PI * 0.75 + gap, -Math.PI * 0.25 - gap);
    }

    // Small brushed-chrome top keyring eyelet loop
    disc(cx, 18.5, 4.0, (u, v, d) => {
      if (d < 0.42) return 0;
      return (-u - v) > 0.3 ? SILV[3] : v > 0.4 ? SILV[0] : SILV[2];
    }, 1);

    // Outer rounded silver chrome bezel rim
    disc(cx, cy, 16.2, (u, v) => {
      const l = -0.6 * u - 0.7 * v;
      if (l > 0.55) return SILV[3];
      if (l > 0.08) return SILV[2];
      if (l > -0.45) return SILV[1];
      return SILV[0];
    }, 2);

    // Domed pearl-white ceramic smart-tag face
    disc(cx, cy, 13.0, (u, v, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const l = -0.45 * u - 0.52 * v + 0.72 * nz;
      if (d > 0.90 && u + v > 0) return SHELL[0];
      if (l > 0.85) return SHELL[3];
      if (l > 0.52) return SHELL[2];
      if (l > 0.16) return SHELL[1];
      return SHELL[0];
    }, 3);

    // Crisp glossy arc glint at upper-left of white shell
    arcRing(cx, cy, 10.4, 1.2, SHELL[3], 4, -Math.PI * 0.82, -Math.PI * 0.38);

    // Central blinking locator pin & concentric signal icon
    const glow = Math.sin(ph * Math.PI * 2);
    const bright = glow > -0.1;
    const pinRing = glow > 0.45;
    if (pinRing) {
      arcRing(cx, cy - 0.5, 8.2, 1.1, CYAN[2], 4, 0, Math.PI * 2);
    }
    disc(cx, cy - 2.0, 4.3, (u, v) => {
      if (bright) return (-u - v > 0.4) ? CYAN[2] : CYAN[1];
      return (-u - v > 0.4) ? CYAN[1] : CYAN[0];
    }, 5);
    for (let dy = 0; dy < 5; dy++) {
      const hw = Math.max(0, 3.6 * (1 - dy / 5.0));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        pset(x, cy + 1.5 + dy, bright ? CYAN[1] : CYAN[0], 5);
      }
    }
    disc(cx, cy - 2.0, 1.8, SHELL[3], 5);
    pset(cx, cy + 8.6, bright ? CYAN[2] : SILV[1], 5);

    addOutline((nc) => {
      if (nc === PULSE[0] || nc === PULSE[1] || nc === PULSE[2]) return WAVE_INK;
      return INK;
    });
    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pocket_gps_tracker_tag_16bit;
},
function(){
const ornate_iron_bollard_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const gBuf = new Uint8Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function pset(x, y, col, g) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= S - 3 || yi < 3 || yi >= S - 3) return;
    const i = yi * S + xi;
    cBuf[i] = col;
    gBuf[i] = g;
  }

  function ellipse(cx, cy, rx, ry, fn, g) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const col = typeof fn === "function" ? fn(u, v) : fn;
          if (col) pset(x, y, col, g);
        }
      }
    }
  }

  function rect(x, y, w, h, fn, g) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const col = typeof fn === "function" ? fn(i, j, w, h) : fn;
        if (col) pset(x + i, y + j, col, g);
      }
    }
  }

  function sparkle(cx, cy, r, col, core) {
    for (let d = -r; d <= r; d++) {
      pset(cx + d, cy, col, 9);
      pset(cx, cy + d, col, 9);
    }
    pset(cx, cy, core, 9);
  }

  function addOutline(col) {
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        if (srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S]) {
          cBuf[i] = col;
          gBuf[i] = 255;
        }
      }
    }
  }

  const INK = hx("#121a17");
  const IRN = [hx("#12261e"), hx("#1f4232"), hx("#30634b"), hx("#4d8c6a"), hx("#8ac9a1")];
  const BRASS = [hx("#785a1c"), hx("#c49635"), hx("#f2d06b")];
  const CHN = [hx("#1e2126"), hx("#414954"), hx("#7d8b9e"), hx("#cad7e8")];
  const WHITE = hx("#eef7ff");

  function drawBollard(cx, baseY, h, sc, glintY, grp) {
    // Stepped octagonal base plinth
    const bw = Math.round(9 * sc);
    rect(cx - bw, baseY - 4, bw * 2 + 1, 5, (i, j, w) => {
      const u = (i / (w - 1)) * 2 - 1;
      if (j === 0) return u < 0.2 ? IRN[3] : IRN[1];
      if (j === 4) return IRN[0];
      return u < -0.45 ? IRN[3] : u < 0.15 ? IRN[2] : u > 0.6 ? IRN[0] : IRN[1];
    }, grp);
    // Flared base bell molding
    for (let dy = 0; dy < 7; dy++) {
      const t = dy / 6;
      const hw = Math.round((4.5 + (1 - t) * 3.5) * sc);
      const y = baseY - 5 - dy;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / Math.max(1, hw);
        const isGlint = Math.abs(y - glintY) < 1.8 && u < -0.1 && u > -0.65;
        let col = IRN[1];
        if (isGlint) col = IRN[4];
        else if (dy === 6) col = IRN[3];
        else if (u < -0.45) col = IRN[3];
        else if (u < 0.1) col = IRN[2];
        else if (u > 0.55) col = IRN[0];
        pset(x, y, col, grp);
      }
    }
    // Tapered fluted cast-iron column shaft
    const shaftTop = baseY - h + 15;
    const shaftBot = baseY - 12;
    for (let y = shaftTop; y <= shaftBot; y++) {
      const t = (y - shaftTop) / Math.max(1, shaftBot - shaftTop);
      const hw = Math.round((3.4 + t * 1.4) * sc);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / Math.max(1, hw);
        const flute = Math.cos(u * Math.PI * 2.5);
        const isGlint = Math.abs(y - glintY) < 2.2 && u < 0.05 && u > -0.65;
        let col = IRN[1];
        if (isGlint) col = IRN[4];
        else if (u < -0.35 && flute > -0.2) col = IRN[3];
        else if (u < 0.2 && flute > 0.1) col = IRN[2];
        else if (u > 0.45 || flute < -0.55) col = IRN[0];
        pset(x, y, col, grp);
      }
    }
    // Ornate raised decorative collar rings
    for (const ry of [shaftTop + 2, shaftTop + 8, shaftBot - 2]) {
      const rw = Math.round(5.2 * sc);
      rect(cx - rw, ry, rw * 2 + 1, 2, (i, j, w) => {
        const u = (i / (w - 1)) * 2 - 1;
        if (j === 1) return u < 0 ? IRN[1] : IRN[0];
        return u < -0.3 ? IRN[4] : u < 0.2 ? IRN[3] : IRN[1];
      }, grp);
    }
    // Subtle aged-brass medallion band on upper neck
    rect(cx - Math.round(4.4 * sc), shaftTop + 4, Math.round(8.8 * sc) + 1, 2, (i, _j, w) => {
      const u = (i / (w - 1)) * 2 - 1;
      return u < -0.25 ? BRASS[2] : u > 0.45 ? BRASS[0] : BRASS[1];
    }, grp);
    // Round giboshi finial orb perched on top
    const finY = shaftTop - 4;
    ellipse(cx, finY, 5.2 * sc, 5.6 * sc, (u, v) => {
      const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.48 * u - 0.52 * v + 0.7 * nz;
      if (Math.abs(finY + v * 5 - glintY) < 1.8 && u < 0 && v < 0.1) return IRN[4];
      if (l > 0.85) return IRN[4];
      if (l > 0.5) return IRN[3];
      if (l > 0.18) return IRN[2];
      if (l > -0.15) return IRN[1];
      return IRN[0];
    }, grp);
    // Tiny pointed lotus finial peak tip
    pset(cx, finY - Math.round(6.5 * sc), IRN[3], grp);
    pset(cx, finY - Math.round(7.5 * sc), IRN[2], grp);
  }

  function drawChain(x0, y0, x1, y1, sag, swayX, glintT, grp) {
    const links = 11;
    for (let k = 0; k <= links; k++) {
      const u = k / links;
      const arch = 4 * u * (1 - u);
      const px = x0 + (x1 - x0) * u + swayX * arch;
      const py = y0 + (y1 - y0) * u + sag * arch;
      const isFlat = (k % 2 === 0);
      const gl = Math.abs(u - glintT) < 0.13;
      if (isFlat) {
        // Horizontal oval link facing viewer
        ellipse(px, py, 2.8, 2.0, (uu, vv) => {
          const r = Math.hypot(uu, vv);
          if (r < 0.42) return 0;
          if (gl && vv < 0) return CHN[3];
          return vv < -0.25 ? CHN[2] : vv > 0.35 ? CHN[0] : CHN[1];
        }, grp);
      } else {
        // Vertical interlocking link turned sideways
        ellipse(px, py, 1.5, 2.6, (_uu, vv) => {
          if (gl && vv < 0.2) return CHN[3];
          return vv < -0.3 ? CHN[2] : CHN[0];
        }, grp);
      }
    }
  }

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sag = 13.5 + Math.sin(ph) * 2.4;
    const swayX = Math.sin(ph + 0.6) * 1.4;
    const glintY = 12 + (t / 48) * 52;
    const chainGlint = (t / 48);

    // Side forged attachment lugs
    const lx = 17, rx = 55;
    const baseY = 61;
    // Left bollard (foreground taller hero post)
    drawBollard(lx, baseY, 47, 1.0, glintY, 1);
    // Right bollard (matching corner companion post)
    drawBollard(rx, baseY - 2, 43, 0.94, glintY + 3, 2);

    // Forged ring lugs gripping both bollards
    ellipse(lx + 6, 30, 2.6, 2.6, (_u, v) => v < 0 ? CHN[2] : CHN[0], 3);
    ellipse(rx - 5.5, 31, 2.4, 2.4, (_u, v) => v < 0 ? CHN[2] : CHN[0], 3);

    // Draped black cast-iron catenary chain swaying softly between posts
    drawChain(lx + 6, 31, rx - 6, 32, sag, swayX, chainGlint, 4);

    // Subtle crisp metallic glints on finial & chain
    if (t >= 4 && t <= 16) {
      sparkle(lx - 2, 16, (t >= 8 && t <= 12) ? 2 : 1, IRN[4], WHITE);
    }
    if (t >= 26 && t <= 38) {
      sparkle(rx - 2, 18, (t >= 30 && t <= 34) ? 2 : 1, IRN[4], WHITE);
    }
    if (t >= 18 && t <= 28) {
      pset(36 + Math.round(swayX), Math.round(31 + sag - 1), WHITE, 9);
    }

    addOutline(INK);
    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ornate_iron_bollard_16bit;
},
function(){
const starry_alpine_lake_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function inCard(x, y) {
    const dx = Math.max(0, Math.abs(x - 35.5) - 21);
    const dy = Math.max(0, Math.abs(y - 35.5) - 21);
    return dx * dx + dy * dy <= 49;
  }

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi > 65 || yi < 6 || yi > 65) return;
    if (!inCard(xi, yi)) return;
    cBuf[yi * S + xi] = col;
  }

  const INK = hx("#0c1124");
  const RIM_T = hx("#7c9bc9");
  const RIM_B = hx("#28395e");
  const SKY = [hx("#0d1533"), hx("#162552"), hx("#223973"), hx("#345496"), hx("#5275b5")];
  const MILKY = hx("#2e4d8a");
  const STAR_W = hx("#ffffff");
  const STAR_B = hx("#b8e6ff");
  const STAR_G = hx("#ffe9a6");
  const MTN_FAR = [hx("#1d2f59"), hx("#2c467a")];
  const MTN_SH = hx("#17284a");
  const MTN_MD = hx("#284375");
  const SNOW_SH = hx("#8fb3de");
  const SNOW_LT = hx("#e8f4ff");
  const PINE_D = hx("#0b1726");
  const PINE_L = hx("#172e3d");
  const LAKE = [hx("#0d1b38"), hx("#152c54"), hx("#1f4073"), hx("#2e5894")];
  const REF_SNOW = hx("#6b91c4");
  const REF_SH = hx("#102140");
  const RIP = [hx("#78b0e3"), hx("#d6eeff")];
  const ROCK = [hx("#131c30"), hx("#24334f"), hx("#3c5070")];

  // Heightmap profile for sharp alpine peaks (x=6..65 -> y ridge)
  const ridgeMain = new Array(S);
  const ridgeFar = new Array(S);
  const snowSide = new Array(S);
  for (let x = 0; x < S; x++) {
    // Three dramatic peaks: left grand horn, center valley pass, right twin spires
    const p1 = Math.max(0, 22 - Math.abs(x - 21) * 1.42);
    const p2 = Math.max(0, 14 - Math.abs(x - 36) * 1.55);
    const p3 = Math.max(0, 20 - Math.abs(x - 50) * 1.38);
    const p4 = Math.max(0, 12 - Math.abs(x - 59) * 1.6);
    const p0 = Math.max(0, 11 - Math.abs(x - 10) * 1.5);
    ridgeMain[x] = 39 - Math.max(p0, p1, p2, p3, p4);

    // Subtle sunlit west vs shadowed east ridge flag
    snowSide[x] = (x < 21 || (x > 31 && x < 36) || (x > 41 && x < 50)) ? 1 : 0;

    // Distant softer alpine ridge behind main peaks
    const f1 = Math.max(0, 13 - Math.abs(x - 30) * 0.9);
    const f2 = Math.max(0, 11 - Math.abs(x - 44) * 1.1);
    ridgeFar[x] = 39 - Math.max(f1, f2);
  }

  const STARS = [
    [13, 12, 0], [18, 17, 1], [23, 10, 2], [29, 15, 0], [34, 11, 3],
    [40, 13, 1], [46, 10, 0], [54, 12, 2], [58, 18, 1], [11, 21, 0],
    [27, 21, 1], [37, 19, 2], [43, 21, 0], [52, 16, 3], [61, 14, 0],
    [16, 14, 2], [32, 12, 1], [49, 14, 0], [21, 15, 0], [41, 16, 2],
    [56, 23, 1], [14, 26, 0], [33, 23, 1], [45, 24, 0], [60, 25, 2]
  ];

  // Silhouette pines along shoreline
  const PINES = [9, 12, 15, 26, 29, 39, 43, 55, 58, 62];
  const shoreY = 40;

  return function(frame = 0) {
    cBuf.fill(0);

    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;

    // 1. Deep indigo starry night sky with smooth Bayer dithering
    for (let y = 7; y <= shoreY; y++) {
      for (let x = 7; x <= 64; x++) {
        if (!inCard(x, y)) continue;
        const v = (y - 7) / (shoreY - 7) * 4;
        const idx = Math.floor(v);
        const frac = v - idx;
        const b = BAYER[y & 3][x & 3] / 16;
        let col = SKY[Math.min(4, idx + (frac > b ? 1 : 0))];
        // Faint diagonal Milky Way dust ribbon
        const mw = Math.abs((x - 36) * 0.65 + (y - 17));
        if (mw < 4.5 && b > 0.38 && idx <= 2) col = MILKY;
        cBuf[y * S + x] = col;
      }
    }

    // 2. Tiny crescent moon glowing softly at upper right
    const mx = 56, my = 14;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d1 = Math.hypot(dx, dy);
        const d2 = Math.hypot(dx - 1.7, dy - 0.8);
        if (d1 <= 3.1 && d2 >= 2.6) pset(mx + dx, my + dy, d1 < 2 ? STAR_W : STAR_G);
      }
    }

    // 3. Asynchronous twinkling starfield
    for (let i = 0; i < STARS.length; i++) {
      const [sx, sy, kind] = STARS[i];
      if (sy >= ridgeMain[sx] - 1) continue;
      const tw = Math.sin(ph * (1 + (i % 2)) + i * 1.9);
      const baseCol = kind === 2 ? STAR_G : kind === 1 ? STAR_B : STAR_W;
      if (tw > 0.68 && (kind === 3 || i % 4 === 0)) {
        pset(sx, sy, STAR_W);
        pset(sx - 1, sy, STAR_B);
        pset(sx + 1, sy, STAR_B);
        pset(sx, sy - 1, STAR_B);
        pset(sx, sy + 1, STAR_B);
      } else if (tw > -0.35) {
        pset(sx, sy, baseCol);
      } else if (kind === 3) {
        pset(sx, sy, STAR_B);
      }
    }

    // Subtle fleeting shooting star across upper sky (frames 8..17)
    if (t >= 8 && t <= 16) {
      const sp = (t - 8) / 8;
      const hx1 = 15 + sp * 20;
      const hy1 = 11 + sp * 8;
      pset(hx1, hy1, STAR_W);
      pset(hx1 - 2, hy1 - 1, STAR_B);
      pset(hx1 - 4, hy1 - 2, MILKY);
    }

    // 4. Distant softer mountain ridge
    for (let x = 7; x <= 64; x++) {
      const top = Math.floor(ridgeFar[x]);
      for (let y = top; y < shoreY; y++) {
        if (!inCard(x, y)) continue;
        pset(x, y, x < 36 ? MTN_FAR[1] : MTN_FAR[0]);
      }
    }

    // 5. Sharp hero snow-capped alpine peaks
    for (let x = 7; x <= 64; x++) {
      const top = Math.floor(ridgeMain[x]);
      for (let y = top; y < shoreY; y++) {
        if (!inCard(x, y)) continue;
        const depth = y - top;
        const isLit = snowSide[x] === 1;
        // Jagged snowcap boundary following slope
        const snowLine = 7 + ((x * 5) % 4) + (isLit ? 2 : -1);
        let col;
        if (depth < snowLine) {
          col = isLit ? SNOW_LT : SNOW_SH;
        } else {
          col = isLit ? MTN_MD : MTN_SH;
        }
        pset(x, y, col);
      }
    }

    // 6. Dark alpine pine tree silhouettes along shoreline
    for (let i = 0; i < PINES.length; i++) {
      const px = PINES[i];
      const h = 4 + (i % 3);
      for (let dy = 0; dy < h; dy++) {
        const hw = Math.floor(dy * 0.55);
        for (let dx = -hw; dx <= hw; dx++) {
          pset(px + dx, shoreY - h + dy, dx < 0 ? PINE_L : PINE_D);
        }
      }
    }

    // 7. Mirror lake reflection with delicate horizontal light ripples
    for (let y = shoreY; y <= 64; y++) {
      const dist = y - shoreY;
      // Gentle traveling horizontal ripple displacement
      const wave = Math.sin(dist * 0.9 - ph * 2) > 0.45 ? 1 : (Math.sin(dist * 0.7 + ph * 2) < -0.6 ? -1 : 0);
      for (let x = 7; x <= 64; x++) {
        if (!inCard(x, y)) continue;
        const rx = Math.max(7, Math.min(64, x + wave));
        const mDepth = Math.floor((shoreY - ridgeMain[rx]) * 0.78);
        let col = LAKE[Math.min(3, Math.floor(dist / 7))];
        if (dist === 0) {
          col = LAKE[3];
        } else if (dist < mDepth) {
          const tip = mDepth - dist;
          if (tip < 5 && dist % 2 === 0) {
            col = snowSide[rx] ? REF_SNOW : LAKE[2];
          } else {
            col = snowSide[rx] ? LAKE[1] : REF_SH;
          }
        }
        // Fine horizontal shimmering starlight ripples across mirror lake
        const ripA = Math.sin(x * 0.28 + dist * 1.1 - ph * 2);
        const ripB = Math.sin(x * 0.18 - dist * 0.7 + ph);
        if (dist >= 2 && dist % 3 === 1 && ripA > 0.85 && ripB > 0.15) {
          col = RIP[dist < 13 ? 1 : 0];
        } else if (dist >= 4 && dist % 4 === 2 && ripA > 0.93) {
          col = RIP[0];
        }
        cBuf[y * S + x] = col;
      }
    }

    // 8. Reflected twinkling star glints in lake center
    for (let i = 0; i < 6; i++) {
      const [sx, sy] = STARS[i * 3];
      const ry = shoreY + Math.min(20, Math.round((shoreY - sy) * 0.72));
      if (ry <= 63 && Math.sin(ph * 2 + i * 2.1) > 0.25) {
        pset(sx, ry, STAR_B);
        pset(sx + 1, ry, RIP[0]);
      }
    }

    // 9. Dark rocky foreground corner shelves anchoring the vignette
    for (let y = 57; y <= 64; y++) {
      for (let x = 7; x <= 64; x++) {
        if (!inCard(x, y)) continue;
        const leftRock = x < 18 - (64 - y) * 0.9;
        const rightRock = x > 54 + (64 - y) * 0.85;
        if (leftRock || rightRock) {
          cBuf[y * S + x] = y === 57 || (y < 60 && (x === 14 || x === 58)) ? ROCK[2] : (y < 62 ? ROCK[1] : ROCK[0]);
        }
      }
    }

    // 10. Crisp rounded vignette rim highlight
    for (let y = 7; y <= 64; y++) {
      for (let x = 7; x <= 64; x++) {
        if (inCard(x, y) && (!inCard(x - 1, y) || !inCard(x + 1, y) || !inCard(x, y - 1) || !inCard(x, y + 1))) {
          cBuf[y * S + x] = y < 38 ? RIM_T : RIM_B;
        }
      }
    }

    // Outer deep navy ink outline
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        if (srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S]) {
          cBuf[i] = INK;
        }
      }
    }

    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starry_alpine_lake_16bit;
},
function(){
const red_brick_corner_step_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const gBuf = new Uint8Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function pset(x, y, col, g) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= S - 3 || yi < 3 || yi >= S - 3) return;
    const i = yi * S + xi;
    cBuf[i] = col;
    gBuf[i] = g;
  }

  function disc(cx, cy, r, col, g) {
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) pset(x, y, col, g);
      }
    }
  }

  function fillPoly(pts, fn, g) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let y = Math.max(3, Math.floor(minY)); y <= Math.min(S - 4, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(xi + ((y + 0.5) - yi) * (xj - xi) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(3, Math.ceil(xs[k] - 0.5)); x <= Math.min(S - 4, Math.floor(xs[k + 1] + 0.5)); x++) {
          const col = fn(x, y);
          if (col) pset(x, y, col, g);
        }
      }
    }
  }

  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) & 255;
  }

  function addOutline(col) {
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        if (srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S]) {
          cBuf[i] = col;
          gBuf[i] = 255;
        }
      }
    }
  }

  const INK = hx("#2e1816");
  const MORTAR = hx("#d9c2a6");
  const MORTAR_D = hx("#a88b70");
  const TOP = [hx("#cf5c3a"), hx("#de754d"), hx("#ed9568")];
  const FRONT = [hx("#8c2d20"), hx("#b3422b"), hx("#cc5c3b")];
  const SIDE = [hx("#591e1a"), hx("#782a21"), hx("#943c2b")];
  const VINE = hx("#2f572c");
  const LEAF = [hx("#28592b"), hx("#43873a"), hx("#6eb84b"), hx("#ace06a")];
  const POLLEN = hx("#fff4a8");

  function drawIsoBrickWall(p0, p1, h, palette, mortarCol, isLeft, grp) {
    const p2 = [p1[0], p1[1] + h];
    const p3 = [p0[0], p0[1] + h];
    fillPoly([p0, p1, p2, p3], (x, y) => {
      const u = (x - p0[0]) / Math.max(1, p1[0] - p0[0]);
      const baseY = p0[1] + (p1[1] - p0[1]) * u;
      const ly = y - baseY;
      const row = Math.floor(ly / 5);
      const ry = ly - row * 5;
      if (ry < 0.9) return mortarCol;
      const brickPos = (u * 26 + (row % 2) * 4.5);
      const bx = brickPos % 9;
      if (bx < 0.85) return mortarCol;
      const noise = h2(Math.floor(brickPos / 9) + (isLeft ? 3 : 9), row);
      if (ry < 1.8) return palette[2];
      if (ry > 3.9) return palette[0];
      return noise > 175 ? palette[2] : noise < 70 ? palette[0] : palette[1];
    }, grp);
  }

  function drawIsoTop(pts, origin, grp) {
    fillPoly(pts, (x, y) => {
      const dx = x - origin[0];
      const dy = y - origin[1];
      const u = (dx * 0.5 + dy);
      const v = (-dx * 0.5 + dy);
      const row = Math.floor(v / 5);
      const rv = ((v % 5) + 5) % 5;
      if (rv < 0.9) return MORTAR;
      const bu = u + (row % 2) * 5;
      const ru = ((bu % 10) + 10) % 10;
      if (ru < 0.9) return MORTAR;
      const n = h2(Math.floor(bu / 10), row);
      return n > 190 ? TOP[2] : n < 65 ? TOP[0] : TOP[1];
    }, grp);
  }

  function drawHeartLeaf(cx, cy, r, colHi, colMid, colSh, grp) {
    disc(cx - r * 0.35, cy - r * 0.25, r * 0.65, colHi, grp);
    disc(cx + r * 0.35, cy - r * 0.25, r * 0.65, colMid, grp);
    disc(cx, cy + r * 0.25, r * 0.72, colSh, grp);
    pset(cx, cy + r * 0.9, colSh, grp);
    pset(cx - r * 0.3, cy - r * 0.3, LEAF[3], grp);
  }

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 2.0;

    // Lower wide isometric step block
    const lTop = [[10, 39], [36, 26], [62, 39], [36, 52]];
    drawIsoTop(lTop, [36, 26], 1);
    drawIsoBrickWall([10, 39], [36, 52], 12, FRONT, MORTAR, true, 2);
    drawIsoBrickWall([36, 52], [62, 39], 12, SIDE, MORTAR_D, false, 3);
    // Crisp top bevel highlights along step lips
    for (let i = 0; i <= 26; i++) {
      pset(10 + i, 39 + i * 0.5, TOP[2], 1);
      pset(62 - i, 39 + i * 0.5, TOP[1], 1);
    }

    // Upper stepped corner block seated on the back-left quadrant
    const uTop = [[10, 27], [36, 14], [49, 20.5], [23, 33.5]];
    drawIsoTop(uTop, [36, 14], 4);
    drawIsoBrickWall([10, 27], [23, 33.5], 12, FRONT, MORTAR, true, 5);
    drawIsoBrickWall([23, 33.5], [49, 20.5], 12, SIDE, MORTAR_D, false, 6);
    for (let i = 0; i <= 13; i++) {
      pset(10 + i, 27 + i * 0.5, TOP[2], 4);
    }
    for (let i = 0; i <= 26; i++) {
      pset(23 + i, 33.5 - i * 0.5, TOP[1], 4);
    }

    // Small mossy tufts nestled in step crevice & corner
    disc(26, 36, 2.2, LEAF[0], 7);
    disc(25, 35, 1.5, LEAF[2], 7);
    disc(38, 30, 1.8, LEAF[1], 7);
    disc(15, 50, 1.9, LEAF[0], 7);
    disc(14, 49, 1.2, LEAF[2], 7);

    // Trailing ivy vine cascading over the right-front upper & lower corners
    // Vine 1: drapes from upper right edge down onto lower landing
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const vx = 43 + Math.sin(u * 4.2) * 2.0 + sway * u * 0.65;
      const vy = 22 + u * 20;
      pset(vx, vy, VINE, 8);
      if (s % 4 === 2) {
        const side = (s % 8 === 2) ? 1 : -1;
        drawHeartLeaf(vx + side * 2.6, vy + 0.5, 2.3, LEAF[2], LEAF[1], LEAF[0], 8);
      }
    }
    // Vine 2: long front-right cascading sprig swaying gently in the breeze
    for (let s = 0; s <= 22; s++) {
      const u = s / 22;
      const vx = 48 + Math.sin(u * 3.8 + 0.7) * 1.8 + sway * u * 1.15;
      const vy = 35 + u * 21;
      pset(vx, vy, VINE, 8);
      if (s % 4 === 1) {
        const side = (s % 8 === 1) ? -1 : 1;
        drawHeartLeaf(vx + side * 2.7, vy, 2.5, LEAF[2], LEAF[1], LEAF[0], 8);
      }
    }
    // Crown leaf cluster anchored on upper lip corner
    drawHeartLeaf(44, 21, 2.9, LEAF[3], LEAF[2], LEAF[0], 8);
    drawHeartLeaf(48, 23, 2.6, LEAF[2], LEAF[1], LEAF[0], 8);
    drawHeartLeaf(40, 24, 2.4, LEAF[2], LEAF[1], LEAF[0], 8);

    // Gentle sunlit pollen mote drifting softly near leaves
    const px = 54 + Math.sin(ph) * 4;
    const py = 26 + ((t / 48) * 18);
    if (py < 48) pset(px, py, POLLEN, 9);

    addOutline(INK);
    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_brick_corner_step_16bit;
},
function(){
const embroidered_apron_pocket_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const gBuf = new Uint8Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function pset(x, y, col, g) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= S - 3 || yi < 3 || yi >= S - 3) return;
    const i = yi * S + xi;
    cBuf[i] = col;
    gBuf[i] = g;
  }

  function line(x0, y0, x1, y1, w, col, g) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      for (let oy = -w; oy <= w; oy++) {
        for (let ox = -w; ox <= w; ox++) {
          if (ox * ox + oy * oy <= w * w) pset(x + ox, y + oy, col, g);
        }
      }
    }
  }

  function addOutline(col) {
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        if (srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S]) {
          cBuf[i] = col;
          gBuf[i] = 255;
        }
      }
    }
  }

  const INK = hx("#38111b");
  const RED = [hx("#661626"), hx("#962135"), hx("#c93645"), hx("#e85d63"), hx("#f78c8c")];
  const CREAM = [hx("#bcc4d1"), hx("#dfe5ee"), hx("#f4f7fb"), hx("#ffffff")];
  const STITCH = hx("#b83546");
  const GOLD = hx("#f5cf64");
  const BRASS = hx("#ab7a2b");
  const PINK = hx("#f792b2");
  const LEAF = hx("#4e9e54");
  const LEAF_B = hx("#82d175");
  const PETAL = hx("#ffffff");

  function drawFlower(cx, cy, petalCol, centerCol, grp) {
    pset(cx - 1, cy, petalCol, grp);
    pset(cx + 1, cy, petalCol, grp);
    pset(cx, cy - 1, petalCol, grp);
    pset(cx, cy + 1, petalCol, grp);
    pset(cx, cy, centerCol, grp);
  }

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 2.4;
    const billow = Math.cos(ph) * 1.3;
    const cx = 36;

    // 1. Curved neck strap arching cleanly overhead
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.04) {
      const sx = cx + Math.cos(a) * 8.5;
      const sy = 19 + Math.sin(a) * 10.5;
      pset(sx, sy, RED[1], 1);
      pset(sx, sy - 1, RED[3], 1);
      pset(sx, sy + 1, RED[0], 1);
    }

    // 2. Fluttering waist-tie ribbon tails draping gracefully down and outward
    for (let s = 0; s <= 15; s++) {
      const u = s / 15;
      const flL = Math.sin(ph - u * 2.4) * u * 2.2;
      const flR = Math.sin(ph - u * 2.4 + 0.9) * u * 2.2;
      const lx = cx - 12 - u * 10 + flL * 0.6;
      const ly = 32 + u * 12 + u * u * 3 + flL * 0.4;
      const rx = cx + 12 + u * 10 + flR * 0.6;
      const ry = 32 + u * 12 + u * u * 3 + flR * 0.4;
      const w = 1.5 - u * 0.35;
      line(lx, ly, lx, ly + 1.2, w, u < 0.25 ? RED[1] : RED[2], 1);
      pset(lx - 1, ly, RED[3], 1);
      line(rx, ry, rx, ry + 1.2, w, u < 0.25 ? RED[1] : RED[2], 1);
      pset(rx + 1, ry, RED[1], 1);
    }

    // 3. Red linen apron bib (upper torso panel)
    for (let y = 18; y <= 31; y++) {
      const u = (y - 18) / 13;
      const hw = 9 + u * 3.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nu = (x - cx) / hw;
        const weave = ((x + y) & 3) === 0 ? 1 : 0;
        let col = RED[2];
        if (y === 18) col = RED[4];
        else if (nu < -0.55) col = RED[3];
        else if (nu > 0.62) col = RED[0];
        else if (nu > 0.35) col = RED[1];
        else if (weave) col = RED[3];
        pset(x, y, col, 2);
      }
    }
    // Cute wooden/brass buttons anchoring neck strap to top corners of bib
    pset(cx - 8, 19, GOLD, 2); pset(cx - 8, 20, BRASS, 2);
    pset(cx + 8, 19, GOLD, 2); pset(cx + 8, 20, BRASS, 2);

    // 4. Tied red linen waistband belt
    for (let y = 30; y <= 33; y++) {
      for (let x = cx - 13; x <= cx + 13; x++) {
        const nu = (x - cx) / 13;
        pset(x, y, y === 30 ? RED[4] : y === 33 ? RED[0] : (nu > 0.4 ? RED[1] : RED[2]), 3);
      }
    }

    // 5. Gently swaying flared pleated red linen skirt (bottom flows in breeze)
    for (let y = 34; y <= 61; y++) {
      const v = (y - 34) / 27;
      const shiftX = sway * v * v;
      const hw = 13 + v * 9.5 + billow * v * 0.4;
      const x0 = Math.round(cx - hw + shiftX);
      const x1 = Math.round(cx + hw + shiftX);
      for (let x = x0; x <= x1; x++) {
        const nu = (x - (cx + shiftX)) / Math.max(1, hw);
        // Scalloped wave hem at the very bottom
        const hemWave = Math.sin(nu * Math.PI * 3.5 + ph * 0.8) * 1.4 * v;
        if (y > 60 + hemWave) continue;
        // Soft vertical pleated fabric folds
        const pleat = Math.sin(nu * Math.PI * 3);
        const weave = ((x + y) & 3) === 0;
        let col = RED[2];
        if (y === 34) col = RED[0];
        else if (pleat < -0.58) col = RED[0];
        else if (pleat < -0.15 || nu > 0.65) col = RED[1];
        else if (pleat > 0.58 && nu < 0.35) col = RED[4];
        else if (pleat > 0.15 || weave) col = RED[3];
        if (y > 57 + hemWave) col = RED[1];
        pset(x, y, col, 4);
      }
    }

    // 6. Crisp cream-white rounded pocket sewn onto center skirt (tracks gentle sway!)
    const pkShift = sway * 0.25;
    const pkTop = 41, pkBot = 55;
    for (let y = pkTop; y <= pkBot; y++) {
      const v = (y - pkTop) / (pkBot - pkTop);
      const cornerCut = v > 0.72 ? Math.round((v - 0.72) * 12) : 0;
      const x0 = Math.round(cx - 10 + cornerCut + pkShift);
      const x1 = Math.round(cx + 10 - cornerCut + pkShift);
      for (let x = x0; x <= x1; x++) {
        const nu = (x - (cx + pkShift)) / 10;
        // Pocket shadow along bottom/right fold and crisp top lip
        let col = CREAM[2];
        if (y === pkTop) col = CREAM[3];
        else if (y === pkTop + 1) col = CREAM[1];
        else if (x === x1 || y === pkBot) col = CREAM[0];
        else if (nu < -0.4 && y < pkBot - 2) col = CREAM[3];
        pset(x, y, col, 5);
      }
    }
    // Red dashed top-stitching seam along pocket top edge
    for (let x = Math.round(cx - 8 + pkShift); x <= Math.round(cx + 8 + pkShift); x += 2) {
      pset(x, pkTop + 2, STITCH, 5);
    }

    // 7. Adorable embroidered wildflowers & leaves on the white pocket!
    const px = Math.round(cx + pkShift);
    // Green stem & leaf accents
    pset(px - 5, 51, LEAF, 6); pset(px - 4, 50, LEAF, 6); pset(px - 3, 52, LEAF_B, 6);
    pset(px, 52, LEAF, 6); pset(px, 51, LEAF, 6); pset(px, 50, LEAF, 6);
    pset(px - 1, 51, LEAF_B, 6); pset(px + 1, 51, LEAF_B, 6);
    pset(px + 4, 51, LEAF, 6); pset(px + 5, 50, LEAF, 6); pset(px + 3, 52, LEAF_B, 6);
    // Center daisy, left pink blossom, right gold blossom
    drawFlower(px, 47, PETAL, GOLD, 6);
    pset(px - 2, 47, RED[3], 6); pset(px + 2, 47, RED[3], 6);
    drawFlower(px - 5, 48, PINK, GOLD, 6);
    drawFlower(px + 5, 48, PINK, RED[3], 6);
    // Tiny embroidered accent buds
    pset(px - 2, 45, GOLD, 6);
    pset(px + 2, 45, GOLD, 6);

    addOutline(INK);
    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return embroidered_apron_pocket_16bit;
},
function(){
const cinnamon_apple_cider_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const cBuf = new Uint32Array(S * S);
  const gBuf = new Uint8Array(S * S);
  const srcC = new Uint32Array(S * S);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function pset(x, y, col, g) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= S - 3 || yi < 3 || yi >= S - 3) return;
    const i = yi * S + xi;
    cBuf[i] = col;
    gBuf[i] = g;
  }

  function ellipse(cx, cy, rx, ry, fn, g) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const col = typeof fn === "function" ? fn(u, v) : fn;
          if (col) pset(x, y, col, g);
        }
      }
    }
  }

  function capsule(x0, y0, x1, y1, r, fn, g) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) {
          const side = ((x - qx) * -dy + (y - qy) * dx) / (len * Math.max(0.4, r));
          pset(x, y, fn(t, side), g);
        }
      }
    }
  }

  function addOutline(colFn) {
    srcC.set(cBuf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (srcC[i]) continue;
        const nc = srcC[i - 1] || srcC[i + 1] || srcC[i - S] || srcC[i + S];
        if (nc) {
          cBuf[i] = colFn(nc);
          gBuf[i] = 255;
        }
      }
    }
  }

  const INK = hx("#331c17");
  const STEAM_INK = hx("#a89b94");
  const GLASS = [hx("#7c9cb5"), hx("#b8d4e8"), hx("#e2f2fc"), hx("#ffffff")];
  const CIDER = [hx("#6e2908"), hx("#a6450d"), hx("#d9741a"), hx("#f5a933"), hx("#ffd97a")];
  const CINN = [hx("#3b1a0c"), hx("#6b3316"), hx("#995126"), hx("#c4753d")];
  const APPLE_PEEL = hx("#c42d33");
  const APPLE_FLESH = [hx("#e8cfa0"), hx("#fff4d1")];
  const SEED = hx("#47200f");
  const STEAM = [hx("#ebe4dc"), hx("#ffffff")];

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const bob = Math.sin(ph) * 0.9;
    const cx = 33;
    const mTop = 27;
    const mBot = 60;
    const mHW = 16;

    // 1. Thick curved clear glass D-handle on the right
    for (let a = -1.45; a <= 1.45; a += 0.08) {
      const hx1 = cx + mHW + 1 + Math.cos(a) * 8.5;
      const hy1 = 44 + Math.sin(a) * 9.5;
      ellipse(hx1, hy1, 2.5, 2.5, (_u, v) => v < -0.2 ? GLASS[3] : v > 0.35 ? GLASS[0] : GLASS[1], 1);
    }

    // 2. Cinnamon sticks leaning out upper-right rim behind front lip
    capsule(cx + 3, mTop + 4, cx + 17, mTop - 13, 2.8, (_tt, side) => {
      if (side < -0.45) return CINN[3];
      if (side > 0.45) return CINN[0];
      return side < 0 ? CINN[2] : CINN[1];
    }, 2);
    // Spiral hollow end on top of stick 1
    ellipse(cx + 17, mTop - 13, 2.7, 2.0, (u, v) => Math.hypot(u, v) < 0.4 ? CINN[0] : CINN[3], 2);

    capsule(cx + 1, mTop + 6, cx + 10, mTop - 11, 2.4, (_tt, side) => {
      if (side < -0.45) return CINN[3];
      if (side > 0.45) return CINN[0];
      return CINN[1];
    }, 2);
    ellipse(cx + 10, mTop - 11, 2.3, 1.8, (u, v) => Math.hypot(u, v) < 0.4 ? CINN[0] : CINN[2], 2);

    // 3. Back clear glass rim arc
    ellipse(cx, mTop, mHW, 5.8, (_u, v) => v < 0 ? GLASS[2] : CIDER[1], 3);

    // 4. Cylindrical thick glass mug body filled with warm glowing amber apple cider
    for (let y = mTop; y <= mBot; y++) {
      const v = (y - mTop) / (mBot - mTop);
      // Slight subtle taper toward bottom glass foot
      const hw = mHW - v * 1.6;
      const inLiquid = y >= mTop + 3 && y <= mBot - 5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (y > mBot - 5) {
          // Heavy clear glass base bottom
          pset(x, y, (u < -0.35 && y < mBot - 1) ? GLASS[3] : (y === mBot ? GLASS[0] : (u > 0.5 ? GLASS[0] : GLASS[1])), 4);
        } else if (Math.abs(u) > 0.85) {
          // Thick left/right clear glass side walls
          pset(x, y, u < 0 ? GLASS[2] : GLASS[0], 4);
        } else if (inLiquid) {
          // Smooth cylindrical honey-amber spiced cider glow (zero hard rectangle!)
          const gv = (y - (mTop + 3)) / (mBot - mTop - 8);
          const swirl = Math.sin(u * 3.8 + gv * 4.5 - ph) * 0.14;
          const lum = 0.72 - Math.abs(u + 0.15) * 0.55 - gv * 0.36 + swirl;
          let col;
          if (lum > 0.58) col = CIDER[4];
          else if (lum > 0.36) col = CIDER[3];
          else if (lum > 0.14) col = CIDER[2];
          else if (lum > -0.05) col = CIDER[1];
          else col = CIDER[0];
          // Tiny warm floating cinnamon flecks
          if (((x * 13 + y * 29) & 31) === 0 && gv > 0.45) col = CIDER[0];
          pset(x, y, col, 4);
        } else {
          pset(x, y, GLASS[1], 4);
        }
      }
    }
    // Rounded glass base bottom curve
    ellipse(cx, mBot - 1, mHW - 1.5, 4.2, (u, v) => v > 0.25 ? GLASS[0] : (u < -0.25 ? GLASS[3] : GLASS[1]), 4);

    // 5. Floating translucent apple wheel slice peeking right inside front rim
    const ay = mTop + 6 + bob;
    ellipse(cx - 5, ay + 2, 8.8, 4.6, (u, v) => {
      const r = Math.hypot(u, v);
      if (r > 0.80) return APPLE_PEEL;
      if (r < 0.22 && (Math.abs(u) > 0.07 || Math.abs(v) > 0.08)) return SEED;
      return v < -0.1 ? APPLE_FLESH[1] : APPLE_FLESH[0];
    }, 5);
    // Warm amber liquid meniscus line overlapping front edge of mug
    ellipse(cx, mTop + 2.5, mHW - 1.6, 4.8, (u, v) => {
      const r = Math.hypot(u, v);
      if (r > 0.90) return CIDER[4];
      if (r > 0.78) return null;
      return null;
    }, 6);

    // Bright cider surface meniscus highlight across front
    for (let x = cx - mHW + 3; x <= cx + mHW - 3; x++) {
      const u = (x - cx) / (mHW - 2);
      const my = mTop + 2.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.5;
      pset(x, my, Math.sin(u * 5 + ph) > 0.4 ? CIDER[4] : CIDER[3], 6);
    }

    // Floating tiny round apple foam/spice bubbles inside mug
    pset(cx + 5, mTop + 4 + bob * 0.6, CIDER[4], 6);
    pset(cx + 7, mTop + 5, CIDER[4], 6);

    // Crisp bright vertical glass specular highlight streaks
    for (let y = mTop + 8; y <= mBot - 7; y++) {
      pset(cx - mHW + 4, y, GLASS[3], 7);
      if (y % 2 === 0) pset(cx - mHW + 5, y, GLASS[2], 7);
    }

    // 6. Fragrant wavy white steam ribbons curling smoothly upward!
    for (let k = 0; k < 3; k++) {
      const baseX = cx - 9 + k * 7;
      const p0 = ((t / 48) + k * 0.33) % 1;
      for (let s = 0; s < 14; s++) {
        const u = s / 13;
        const life = (p0 + u * 0.55) % 1;
        const sy = mTop - 2 - life * 20;
        if (sy < 6 || sy > mTop - 1) continue;
        const sx = baseX + Math.sin(life * Math.PI * 3 + k + ph) * 2.6;
        const col = life < 0.62 ? STEAM[1] : STEAM[0];
        pset(sx, sy, col, 9);
        if (life > 0.12 && life < 0.72) pset(sx + 1, sy, STEAM[0], 9);
      }
    }

    addOutline((nc) => {
      if (nc === STEAM[0] || nc === STEAM[1]) return STEAM_INK;
      return INK;
    });
    out.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cinnamon_apple_cider_16bit;
}
]);
