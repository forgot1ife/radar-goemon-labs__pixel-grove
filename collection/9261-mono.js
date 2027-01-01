window.pixelBatch("9261-mono",[
function(){
const terr_pond_lily_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint8Array(S * S); // 0=none, 1=ink, 2=paper
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function putT(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4) return;
    tmp[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function commit(dest, lw) {
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - lw), y0 = Math.max(2, by0 - lw);
    const x1 = Math.min(S - 3, bx1 + lw), y1 = Math.min(S - 3, by1 + lw);
    if (lw > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let d = 1; d <= lw && !hit; d++) {
            if (x - d >= 0 && tmp[i - d]) hit = true;
            else if (x + d < S && tmp[i + d]) hit = true;
            else if (y - d >= 0 && tmp[i - d * S]) hit = true;
            else if (y + d < S && tmp[i + d * S]) hit = true;
          }
          if (!hit && lw >= 2) {
            if (tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1]) hit = true;
          }
          if (hit) dest[i] = 1;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      for (let x = Math.max(0, bx0); x <= Math.min(S - 1, bx1); x++) {
        const i = y * S + x;
        if (tmp[i]) { dest[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function dot(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) dest[y * S + x] = c;
  }
  function disc(dest, cx, cy, r, c) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) dot(dest, cx + i, cy + j, c);
      }
    }
  }
  function seg(dest, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(dest, x, y, c);
      else disc(dest, x, y, (w - 1) / 2, c);
    }
  }
  function tOval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const d = dx * dx + dy * dy;
        if (d > 1) continue;
        const c = fn(x, y, dx, dy, Math.sqrt(1 - d));
        if (c) putT(x, y, c);
      }
    }
  }
  function tSeg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) putT(x, y, c);
      else {
        const r = (w - 1) / 2, m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + 0.25) putT(x + a, y + b, c);
      }
    }
  }

  // Bake static grassy island cutaway, soil strata, sandy bank, rocks & meadow flowers
  const CX = 78, CY = 86, IRX = 64, IRY = 37;
  tOval(CX, 101, 63, 38, (x, y, dx, dy) => {
    // Rich woodcut soil skirt with striations and pebbles
    const shade = clamp(0.68 + dy * 0.26 + dx * 0.14, 0, 1);
    const strata = ((y + Math.round(Math.sin(x * 0.12) * 2)) % 6 === 0);
    if (strata && hash(x >> 1, y) > 0.35) return 1;
    if (hash(x >> 1, y >> 1) > 0.9 && y > 106) return 2;
    return bayer(x, y) < shade ? 1 : 2;
  });
  // Turf top surface with stippled meadow light from upper-left
  tOval(CX, CY, IRX, IRY, (x, y, dx, dy) => {
    const l = clamp(0.68 - 0.3 * dx - 0.42 * dy, 0, 1);
    const tuft = Math.sin(x * 0.31 + y * 0.22) * 0.08;
    const inkRate = clamp(0.56 - l * 0.55 + tuft, 0.08, 0.62);
    if (Math.hypot((x - CX) / 52, (y - (CY + 3)) / 29) < 1) return 2;
    return bayer(x, y) < inkRate ? 1 : 2;
  });
  // Scalloped hanging grass lip over soil edge
  for (let a = 0.12; a < Math.PI - 0.12; a += 0.13) {
    const gx = CX + Math.cos(a) * (IRX - 1);
    const gy = CY + Math.sin(a) * (IRY - 1) + 2;
    const drop = 4 + ((Math.round(a * 17) % 3) * 2);
    tOval(gx, gy + drop * 0.4, 4.2, drop * 0.65, (x, y, dx, dy) => {
      if (dy > 0.58) return 1;
      return bayer(x, y) < 0.22 + dy * 0.3 ? 1 : 2;
    });
  }
  commit(baseBuf, 3);

  // Recessed earthen lip & pale inner shore edge around pond
  const PCX = 78, PCY = 89, PRX = 48.5, PRY = 25.5;
  for (let y = Math.ceil(PCY - PRY - 6); y <= PCY + PRY + 5; y++) {
    for (let x = Math.ceil(PCX - PRX - 5); x <= PCX + PRX + 5; x++) {
      const dx = (x - PCX) / (PRX + 3.8), dy = (y - (PCY - 1.5)) / (PRY + 3.6);
      if (dx * dx + dy * dy <= 1) {
        if (dy < 0) {
          baseBuf[y * S + x] = ((x + y) & 1) === 0 || dy < -0.78 ? 1 : 2;
        } else {
          baseBuf[y * S + x] = bayer(x, y) < 0.24 ? 1 : 2;
        }
      }
    }
  }
  // Thin crisp shoreline contour line
  for (let a = 0; a < 180; a++) {
    const ang = a * TAU / 180;
    dot(baseBuf, PCX + Math.cos(ang) * (PRX + 3.6), PCY - 1.5 + Math.sin(ang) * (PRY + 3.4), 1);
  }
  // Clear water base contour (deep shadow rim north, airy bright center)
  for (let y = Math.ceil(PCY - PRY); y <= PCY + PRY; y++) {
    for (let x = Math.ceil(PCX - PRX); x <= PCX + PRX; x++) {
      const dx = (x - PCX) / PRX, dy = (y - PCY) / PRY;
      const r2 = dx * dx + dy * dy;
      if (r2 > 1) continue;
      const northRim = dy < -0.58 && r2 > 0.42;
      if (r2 > 0.92 && dy < 0.15) baseBuf[y * S + x] = 1;
      else if (northRim) baseBuf[y * S + x] = bayer(x, y) < 0.42 ? 1 : 2;
      else {
        const shade = clamp(0.11 + (1 - Math.sqrt(r2)) * 0.05 + dy * 0.08, 0.06, 0.22);
        baseBuf[y * S + x] = (y % 4 === 0 && bayer(x, y) < shade + 0.12) ? 1 : 2;
      }
    }
  }

  // Bank boulders with faceted cross-hatching
  function bakeRock(rx0, ry0, radx, rady) {
    tOval(rx0, ry0, radx, rady, (x, y, dx, dy, z) => {
      const l = -0.45 * dx - 0.58 * dy + 0.6 * z;
      if (l > 0.52) return 2;
      if (l > 0.2) return bayer(x, y) < 0.28 ? 1 : 2;
      if (l > -0.08) return ((x + y) % 3 === 0) ? 1 : 2;
      return ((x + y) % 2 === 0 || (x - y) % 4 === 0) ? 1 : 2;
    });
    commit(baseBuf, 2);
  }
  bakeRock(31, 74, 9.5, 6.8);
  bakeRock(40, 80, 5.8, 4.0);
  bakeRock(121, 98, 8.8, 6.0);
  bakeRock(112, 105, 4.8, 3.3);

  // Foreground tufts and tiny daisy blossoms on meadow rim
  const tufts = [[44, 114], [64, 119], [95, 119], [116, 111], [129, 86], [28, 88], [97, 56]];
  for (const [gx, gy] of tufts) {
    seg(baseBuf, gx, gy, gx - 3, gy - 5, 1, 1);
    seg(baseBuf, gx, gy, gx, gy - 6, 1, 1);
    seg(baseBuf, gx, gy, gx + 3, gy - 4, 1, 1);
    dot(baseBuf, gx - 1, gy - 5, 2);
  }
  const daisies = [[48, 112], [126, 77], [104, 118]];
  for (const [fx, fy] of daisies) {
    tOval(fx, fy, 3.2, 2.4, (x, y) => {
      if (Math.hypot(x - fx, y - fy) < 1.3) return 1;
      return 2;
    });
    commit(baseBuf, 1);
  }

  // Animated helpers
  function drawGoldfish(t) {
    const a = t;
    const fx = PCX + Math.cos(a) * 29;
    const fy = PCY + 2 + Math.sin(a) * 14.5;
    const vx = -Math.sin(a) * 29, vy = Math.cos(a) * 14.5;
    const len = Math.hypot(vx, vy) || 1;
    const dx = vx / len, dy = vy / len;
    const nx = -dy, ny = dx;
    const wag = Math.sin(t * 6) * 4.5;

    // Subtle dark stippled shadow below goldfish
    for (let s = -7; s <= 5; s += 2) {
      const sx = Math.round(fx + dx * s), sy = Math.round(fy + dy * s + 5);
      for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) {
        if (((sx + i + sy + j) & 1) === 0) dot(buf, sx + i, sy + j, 1);
      }
    }
    // Tail fin + pectoral fins + sculpted spotted body (ink-outlined for crispness)
    const tx0 = fx - dx * 7, ty0 = fy - dy * 7;
    tSeg(tx0, ty0, fx - dx * 15 + nx * (wag + 5), fy - dy * 15 + ny * (wag + 5), 2, 3);
    tSeg(tx0, ty0, fx - dx * 15 + nx * (wag - 5), fy - dy * 15 + ny * (wag - 5), 2, 3);
    tSeg(tx0, ty0, fx - dx * 13 + nx * wag, fy - dy * 13 + ny * wag, 1, 1);
    tOval(fx + nx * 4.5, fy + ny * 3.8, 3.0, 2.0, () => 2);
    tOval(fx - nx * 4.5, fy - ny * 3.8, 3.0, 2.0, () => 2);
    tOval(fx - dx * 4.0, fy - dy * 3.4, 3.8, 3.0, (x, y) => ((x + y) & 1) ? 1 : 2);
    tOval(fx + dx * 0.6, fy + dy * 0.5, 4.9, 3.8, (x, y) => bayer(x, y) < 0.62 ? 1 : 2);
    tOval(fx + dx * 4.8, fy + dy * 3.6, 3.6, 2.9, () => 2);
    putT(Math.round(fx + dx * 5.8 + nx * 1.4), Math.round(fy + dy * 4.4 + ny * 1.2), 1);
    commit(buf, 1);
  }

  function drawPad(cx, cy, rx, ry, notchAng, bobY, shadeBias) {
    const cyb = cy + bobY;
    // Soft horizontal water shadow lines just under south edge
    for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x += 2) {
      const dx = (x - cx) / rx;
      if (Math.abs(dx) >= 1) continue;
      const sy = Math.round(cyb + Math.sqrt(1 - dx * dx) * ry + 2.5);
      dot(buf, x, sy, 1);
    }
    for (let y = Math.ceil(cyb - ry - 1); y <= cyb + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cyb) / ry;
        const r2 = dx * dx + dy * dy;
        if (r2 > 1) continue;
        let ang = Math.atan2(dy, dx) - notchAng;
        while (ang > Math.PI) ang -= TAU;
        while (ang < -Math.PI) ang += TAU;
        if (Math.abs(ang) < 0.34 && r2 > 0.05) continue;
        const l = 0.25 + 0.72 * Math.max(0, -0.42 * dx - 0.55 * dy + 0.55 * Math.sqrt(1 - r2)) - shadeBias;
        const isBlack = r2 > 0.78 && dy > 0.15 ? true : bayer(x, y) < clamp(0.76 - l * 0.68, 0.15, 0.85);
        putT(x, y, isBlack ? 1 : 2);
      }
    }
    // Delicate pale sunlit radial leaf veins
    for (let k = -2; k <= 2; k++) {
      const a = notchAng + Math.PI + k * 0.58;
      tSeg(cx, cyb, cx + Math.cos(a) * rx * 0.72, cyb + Math.sin(a) * ry * 0.7, 2, 1);
    }
    putT(Math.round(cx), Math.round(cyb), 2);
    putT(Math.round(cx - 1), Math.round(cyb), 2);
    commit(buf, 2);
  }

  function drawLilyFlower(cx, cy, bobY, ph) {
    const y0 = cy + bobY, sw = Math.sin(ph) * 0.9;
    // Outer ring of pure white petals separated by crisp 1px ink
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + 0.22;
      const px0 = cx + Math.cos(a) * 8.4 + sw, py0 = y0 + Math.sin(a) * 5.2 + 0.6;
      tOval(px0, py0, 4.9, 3.2, (x, y, dx, dy) => (dy > 0.45 && i > 2 && bayer(x, y) < 0.35) ? 1 : 2);
    }
    commit(buf, 1);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + 0.68;
      const px0 = cx + Math.cos(a) * 5.8 + sw, py0 = y0 + Math.sin(a) * 3.5 - 1.2;
      tOval(px0, py0, 3.8, 2.7, () => 2);
    }
    commit(buf, 1);
    // Stippled dark stamen core with bright center dot
    tOval(cx + sw, y0 - 1.6, 2.8, 2.2, (x, y) => ((x + y) & 1) ? 1 : 2);
    putT(Math.round(cx + sw), Math.round(y0 - 2), 2);
    commit(buf, 1);
  }

  function drawBud(cx, cy, bobY) {
    const y0 = cy + bobY;
    tOval(cx, y0 - 2.6, 4.2, 5.2, (x, y, dx, dy) => (dx > 0.3 && dy > 0 && bayer(x, y) < 0.35) ? 1 : 2);
    tSeg(cx, y0 - 7, cx - 1, y0 + 2, 1, 1);
    commit(buf, 1);
  }

  function drawReed(bx, by, h, lean, t, hasCattail) {
    const sw = Math.sin(t + bx * 0.08) * 3.2;
    for (let k = 0; k <= h; k++) {
      const p = k / h;
      const x = bx + (lean + sw) * p * p;
      const y = by - k;
      tSeg(x, y, x + 1, y, p > 0.55 ? 2 : 1, 2);
      if (k % 9 === 0 && k > 4 && k < h * 0.7) {
        const dir = k % 18 === 0 ? -1 : 1;
        tSeg(x, y, x + dir * 7, y - 5, 2, 2);
      }
    }
    if (hasCattail) {
      const tx = bx + lean + sw, ty = by - h + 6;
      tOval(tx, ty, 2.5, 5.5, (x, y, dx) => dx > 0.2 ? 1 : (((x + y) & 1) ? 1 : 2));
    }
    commit(buf, 1);
  }

  function drawRipple(cx, cy, rx, ry) {
    const steps = 40;
    for (let i = 0; i < steps; i++) {
      if (i % 4 === 3) continue;
      const a = i * TAU / steps;
      const x = Math.round(cx + Math.cos(a) * rx);
      const y = Math.round(cy + Math.sin(a) * ry);
      const dx = (x - PCX) / (PRX - 2), dy = (y - PCY) / (PRY - 2);
      if (dx * dx + dy * dy < 1) dot(buf, x, y, 1);
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(buf, cx + i, cy - 1, 1); dot(buf, cx + i, cy + 1, 1);
      dot(buf, cx - 1, cy + i, 1); dot(buf, cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) { dot(buf, cx + i, cy, 2); dot(buf, cx, cy + i, 2); }
    dot(buf, cx, cy, 2);
  }

  const glints = [[48, 82, 0.2], [104, 80, 1.9], [72, 106, 3.1], [112, 95, 4.6], [62, 96, 2.4]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    buf.set(baseBuf);

    // Gentle moving horizontal water shimmer lines
    for (let row = 0; row < 5; row++) {
      const y = 74 + row * 7;
      const half = PRX * Math.sqrt(Math.max(0, 1 - ((y - PCY) / PRY) ** 2)) - 4;
      const x0 = Math.round(PCX - half * 0.7 + Math.sin(t + row * 1.4) * 6);
      const len = 8 + (row % 2) * 5;
      seg(buf, x0, y, x0 + len, y, 1, 1);
    }

    drawGoldfish(t);

    // Expanding gentle ripple ovals around swimming area
    const rip1 = (f / 24) % 1;
    if (rip1 < 0.85) drawRipple(PCX, PCY + 2, 10 + rip1 * 24, 5 + rip1 * 12);
    const rip2 = ((f + 12) / 24) % 1;
    if (rip2 < 0.75) drawRipple(PCX - 20, PCY + 1, 6 + rip2 * 15, 3.5 + rip2 * 8);

    // Floating lily pads with independent soft bobbing
    const b1 = Math.sin(t) * 2.2;
    const b2 = Math.sin(t + 2.1) * 2.0;
    const b3 = Math.sin(t + 4.2) * 2.2;
    drawPad(80, 79, 12.2, 7.0, -1.05, b3, 0.08);
    drawPad(57, 90, 16.5, 9.6, 0.55, b1, 0.0);
    drawPad(98, 95, 14.8, 8.6, 2.65, b2, 0.04);

    drawLilyFlower(55, 86, b1, t);
    drawBud(96, 90, b2);

    // Swaying tall back cattail reeds
    drawReed(44, 62, 26, -6, t, true);
    drawReed(51, 58, 32, -1, t + 0.5, true);
    drawReed(58, 59, 22, 4, t + 1.1, false);
    drawReed(108, 60, 29, 3, t + 2.0, true);
    drawReed(115, 63, 23, 7, t + 2.6, false);

    // Twinkling surface stars with crisp black ink halos
    for (const [gx, gy, ph] of glints) {
      const v = Math.sin(t * 2 + ph);
      if (v > 0.42) drawSparkle(gx, gy, v > 0.78 ? 4 : 2);
    }

    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_pond_lily_mono;
},
function(){
const terr_cave_entrance_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function putT(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4) return;
    tmp[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function commit(dest, lw) {
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - lw), y0 = Math.max(2, by0 - lw);
    const x1 = Math.min(S - 3, bx1 + lw), y1 = Math.min(S - 3, by1 + lw);
    if (lw > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let d = 1; d <= lw && !hit; d++) {
            if (tmp[i - d] || tmp[i + d] || tmp[i - d * S] || tmp[i + d * S]) hit = true;
          }
          if (!hit && lw >= 2 && (tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
          if (hit) dest[i] = 1;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      for (let x = Math.max(0, bx0); x <= Math.min(S - 1, bx1); x++) {
        const i = y * S + x;
        if (tmp[i]) { dest[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function dot(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) dest[y * S + x] = c;
  }
  function seg(dest, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(dest, x, y, c);
      else {
        const r = (w - 1) / 2, m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + 0.25) dot(dest, x + a, y + b, c);
      }
    }
  }
  function tOval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const d = dx * dx + dy * dy;
        if (d > 1) continue;
        const c = fn(x, y, dx, dy, Math.sqrt(1 - d));
        if (c) putT(x, y, c);
      }
    }
  }
  function inPoly(pts, px, py) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function tPoly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!inPoly(pts, x, y + 0.01)) continue;
        const c = fn(x, y);
        if (c) putT(x, y, c);
      }
    }
  }
  function woodcutRock(x, y, l) {
    if (l > 0.68) return 2;
    if (l > 0.48) return bayer(x, y) < 0.16 ? 1 : 2;
    if (l > 0.30) return (((x + y) % 4 === 0) ? 1 : 2);
    if (l > 0.15) return (((x + y) % 3 === 0 || bayer(x, y) < 0.25) ? 1 : 2);
    return (((x + y) % 2 === 0 || (x - y) % 4 === 0) ? 1 : 2);
  }

  const TX = 115, TY = 102;

  // 1. Ground rocky dirt plinth
  tOval(78, 121, 61, 18, (x, y, dx, dy) => {
    const shade = clamp(0.42 + dy * 0.45 + dx * 0.14, 0.12, 0.88);
    return ((y % 4 === 0 && x % 3 === 0) || bayer(x, y) < shade) ? 1 : 2;
  });
  tOval(78, 114, 62, 16.5, (x, y, dx, dy) => {
    const l = clamp(0.65 - dy * 0.34 - dx * 0.16, 0.15, 0.9);
    if (bayer(x, y) < clamp(0.55 - l * 0.5, 0.06, 0.45)) return 1;
    return 2;
  });
  commit(baseBuf, 3);

  // 2. Craggy angular rocky mountain body with sharp shoulders & engraved facet planes
  const mtn = [
    [18, 112], [19, 89], [28, 76], [26, 61], [38, 49], [44, 38],
    [59, 31], [72, 22], [86, 22], [99, 30], [116, 36], [122, 50],
    [133, 62], [130, 77], [137, 92], [138, 111], [122, 118], [33, 118]
  ];
  tPoly(mtn, (x, y) => {
    const nx = (x - 75) / 60, ny = (y - 68) / 52;
    const ridge = Math.sin(x * 0.13 + Math.sin(y * 0.11) * 1.9) * 0.15 + Math.cos(y * 0.16 - x * 0.06) * 0.1;
    const l = clamp(0.48 - 0.38 * nx - 0.32 * ny + ridge, 0.04, 0.92);
    return woodcutRock(x, y, l);
  });
  commit(baseBuf, 3);

  // Crisp rock fracture cracks and white sunlit facet bevels
  const cracks = [
    [[37, 50], [48, 70], [40, 91], [31, 106]],
    [[98, 34], [108, 56], [115, 79]],
    [[71, 29], [77, 45]],
    [[54, 41], [59, 54]]
  ];
  for (const ch of cracks) {
    for (let i = 1; i < ch.length; i++) {
      seg(baseBuf, ch[i - 1][0], ch[i - 1][1], ch[i][0], ch[i][1], 1, 2);
      seg(baseBuf, ch[i - 1][0] - 2, ch[i - 1][1] - 1, ch[i][0] - 2, ch[i][1] - 1, 2, 1);
    }
  }
  seg(baseBuf, 33, 66, 44, 56, 2, 2);
  seg(baseBuf, 82, 23, 93, 34, 2, 2);

  // Mossy turf ridge caps on mountain crown
  const mossCaps = [[61, 30, 17, 7.5], [82, 26, 20, 8], [101, 33, 15, 6.5], [47, 43, 12, 5.5]];
  for (const [cx, cy, rx, ry] of mossCaps) {
    tOval(cx, cy, rx, ry, (x, y, dx, dy) => {
      if (dy > 0.35) return 1;
      return bayer(x, y) < clamp(0.18 + dy * 0.28 + dx * 0.12, 0.05, 0.55) ? 1 : 2;
    });
  }
  commit(baseBuf, 2);
  for (const [mx, my] of [[53, 37], [69, 34], [87, 34], [104, 39]]) {
    seg(baseBuf, mx, my, mx, my + 5, 1, 2);
  }

  // 3. Sculpted keystone boulders ringing cave arch
  const arch = [
    [40, 108, 10.2, 7.4], [42, 93, 9.2, 7.0], [47, 78, 8.8, 6.8],
    [56, 65, 9.6, 6.9], [70, 58, 10.8, 6.8], [85, 59, 10.5, 6.8],
    [97, 68, 9.4, 6.9], [103, 83, 9.2, 7.2], [104, 99, 9.6, 7.8]
  ];
  for (const [sx, sy, rx, ry] of arch) {
    tOval(sx, sy, rx, ry, (x, y, dx, dy, z) => {
      const l = clamp(0.28 + 0.65 * (-0.38 * dx - 0.5 * dy + 0.5 * z), 0.05, 0.92);
      return woodcutRock(x, y, l);
    });
    commit(baseBuf, 2);
  }

  // 4. Deep pitch-black arched cave opening with radial rim ticks & stalactites
  const CCX = 72, CCY = 98, CRX = 26, CRY = 31;
  tOval(CCX, CCY, CRX, CRY, (x, y, dx, dy) => {
    if (y > 114) return 0;
    const r = Math.hypot(dx, dy);
    if (r > 0.85 && bayer(x, y) < 0.72) return 1;
    return 1;
  });
  // Rocky threshold floor inside mouth
  tOval(CCX, 114.5, 25, 6.8, (x, y, dx) => {
    return bayer(x, y) < clamp(0.62 - dx * 0.25, 0.25, 0.85) ? 1 : 2;
  });
  commit(baseBuf, 2);
  // Crisp white hanging stalactite teeth against dark cave ceiling
  for (const [sx, sh] of [[58, 11], [70, 15], [84, 10]]) {
    for (let j = 0; j < sh; j++) {
      const hw = Math.max(0.6, 3.2 * (1 - j / sh));
      seg(baseBuf, sx - hw, 68 + j, sx + hw, 68 + j, 2, 1);
      dot(baseBuf, sx + hw, 68 + j, 1);
    }
  }

  // Side boulders and grass tufts at cave entrance base
  tOval(30, 111, 10.5, 7.2, (x, y, dx, dy, z) => woodcutRock(x, y, clamp(0.35 - 0.3 * dx - 0.38 * dy + 0.4 * z, 0.1, 0.9)));
  tOval(126, 113, 9.6, 6.6, (x, y, dx, dy, z) => woodcutRock(x, y, clamp(0.42 - 0.25 * dx - 0.35 * dy + 0.4 * z, 0.1, 0.9)));
  commit(baseBuf, 2);
  for (const [gx, gy] of [[38, 121], [23, 106], [130, 105], [107, 126]]) {
    seg(baseBuf, gx, gy, gx - 3, gy - 6, 1, 1);
    seg(baseBuf, gx, gy, gx, gy - 7, 1, 1);
    seg(baseBuf, gx, gy, gx + 3, gy - 5, 1, 1);
  }

  // Standing wooden torch post + iron brazier cup
  tPoly([[TX - 3, TY], [TX + 3, TY], [TX + 3, TY + 21], [TX - 3, TY + 21]], (x) => (x < TX ? 2 : ((x + TX) & 1 ? 1 : 2)));
  tPoly([[TX - 6, TY - 5], [TX + 6, TY - 5], [TX + 5, TY + 2], [TX - 5, TY + 2]], (x, y) => (y === TY - 2 || x > TX + 2 ? 1 : 2));
  commit(baseBuf, 2);

  // Precompute torchlit radial zone mask around right arch wall and cave lip
  const glowMask = [];
  for (let y = 62; y <= 126; y++) {
    for (let x = 76; x <= 136; x++) {
      const i = y * S + x;
      if (!baseBuf[i]) continue;
      const d = Math.hypot(x - TX, (y - (TY - 10)) * 1.1);
      if (d < 42) glowMask.push(x, y, d);
    }
  }

  function drawFlame(t, flick) {
    const sway = Math.sin(t * 4) * 3.4;
    const h = 16 + Math.sin(t * 6) * 3.0;
    // Outer bright dithered radiance dots around flame
    for (let k = 0; k < 12; k++) {
      const ang = k * TAU / 12 + t;
      const rad = 12 + flick * 5 + (k % 2) * 3;
      const hx = Math.round(TX + Math.cos(ang) * rad);
      const hy = Math.round(TY - 14 + Math.sin(ang) * rad * 0.85);
      if (hx >= 5 && hy >= 5 && hx < S - 5 && hy < S - 5 && ((k + Math.floor(t * 6)) % 2 === 0)) {
        buf[hy * S + hx] = 2;
        buf[(hy - 1) * S + hx] = 1;
      }
    }
    // Classic inked flame teardrop
    tOval(TX, TY - 12, 8.2, 7.6, () => 2);
    tOval(TX + sway * 0.45, TY - 13 - h * 0.3, 6.2, 7.4, () => 2);
    tOval(TX + sway * 0.85, TY - 15 - h * 0.56, 3.6, 5.2, () => 2);
    // Subtle stippled flame tongue accent inside white body
    tOval(TX + sway * 0.35, TY - 13 - h * 0.15, 4.4, 4.4, (x, y) => bayer(x, y) < 0.18 ? 1 : 2);
    commit(buf, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    const flick = 0.68 + 0.22 * Math.sin(t * 4) + 0.1 * Math.sin(t * 7 + 1.2);
    buf.set(baseBuf);

    // Dynamic torchlight brightening adjacent cave wall, arch boulders & dirt apron
    const radMax = 38 * flick;
    for (let k = 0; k < glowMask.length; k += 3) {
      const x = glowMask[k], y = glowMask[k + 1], d = glowMask[k + 2];
      if (d > radMax) continue;
      const dx = (x - CCX) / CRX, dy = (y - CCY) / CRY;
      const inDarkCave = dx * dx + dy * dy < 0.9 && y < 110;
      const power = 1 - d / radMax;
      if (inDarkCave) {
        if (dx > 0.38 && power > 0.32 && bayer(x, y) < (power - 0.25) * 0.9) buf[y * S + x] = 2;
      } else if (baseBuf[y * S + x] === 1 && power > 0.38 && bayer(x, y) < (power - 0.32) * 0.95) {
        buf[y * S + x] = 2;
      }
    }

    // Subtle blinking curious cave eyes peering out once per loop
    if (f > 14 && f < 34 && f !== 23) {
      for (const ex of [62, 74]) {
        dot(buf, ex, 88, 2); dot(buf, ex + 1, 88, 2);
        dot(buf, ex, 89, 2); dot(buf, ex + 1, 89, 2);
      }
    }

    drawFlame(t, flick);

    // Rising inked spark embers
    for (let i = 0; i < 4; i++) {
      const p = ((f / 48) + i * 0.25) % 1;
      const ex = Math.round(TX + Math.sin(p * TAU * 2 + i * 2) * 8);
      const ey = Math.round(TY - 22 - p * 32);
      if (p < 0.85 && ey > 8) {
        dot(buf, ex, ey, 2);
        dot(buf, ex - 1, ey, 1); dot(buf, ex + 1, ey, 1);
        dot(buf, ex, ey - 1, 1); dot(buf, ex, ey + 1, 1);
      }
    }

    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_cave_entrance_mono;
},
function(){
const terr_wheat_field_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function putT(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 6 || y < 6 || x >= S - 6 || y >= S - 6) return;
    tmp[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function commit(dest, lw) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - lw), y0 = Math.max(4, by0 - lw);
    const x1 = Math.min(S - 5, bx1 + lw), y1 = Math.min(S - 5, by1 + lw);
    if (lw > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let d = 1; d <= lw && !hit; d++) {
            if (tmp[i - d] || tmp[i + d] || tmp[i - d * S] || tmp[i + d * S]) hit = true;
          }
          if (!hit && lw >= 2 && (tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
          if (hit) dest[i] = 1;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      for (let x = Math.max(0, bx0); x <= Math.min(S - 1, bx1); x++) {
        const i = y * S + x;
        if (tmp[i]) { dest[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function inPoly(pts, px, py) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function tPoly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!inPoly(pts, x, y + 0.01)) continue;
        const c = fn(x, y);
        if (c) putT(x, y, c);
      }
    }
  }
  function tRect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) putT(x + i, y + j, fn(x + i, y + j, i, j));
  }
  function tSeg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) putT(x, y, c);
      else {
        const r = (w - 1) / 2, m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + 0.25) putT(x + a, y + b, c);
      }
    }
  }
  function tOval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) putT(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function dot(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 6 && y >= 6 && x < S - 6 && y < S - 6) dest[y * S + x] = c;
  }

  // 1. Compact raised farm plot (clean ~82-86% occupancy with crisp margin)
  tPoly([[23, 107], [133, 107], [123, 128], [33, 128]], (x, y) => {
    const shade = clamp(0.48 + (y - 107) * 0.016, 0.3, 0.85);
    if (hash(x >> 1, y >> 1) > 0.9 && y > 112) return 2;
    return bayer(x, y) < shade ? 1 : 2;
  });
  tPoly([[36, 75], [120, 75], [133, 107], [23, 107]], (x, y) => {
    const furrow = Math.sin((y - 75) * 0.72) * 0.24;
    return bayer(x, y) < clamp(0.58 + furrow, 0.28, 0.9) ? 1 : 2;
  });
  commit(baseBuf, 3);

  // Crisp grass lip along front terrace rim
  for (let x = 27; x <= 129; x += 6) {
    tSeg(x, 107, x + 2, 103, 2, 2);
  }
  commit(baseBuf, 1);

  // 2. Split-rail wooden fence behind plot
  for (const ry of [40, 54]) {
    tRect(40, ry, 76, 5, (x, y, i, j) => {
      if (j === 0) return 2;
      if (j === 4) return 1;
      return ((i + j * 3) % 14 === 0) ? 1 : 2;
    });
  }
  for (const px0 of [43, 66, 90, 113]) {
    tRect(px0 - 3, 33, 6, 43, (x, y, i, j) => {
      if (j < 2 || i === 1) return 2;
      if (i >= 4) return 1;
      return (j % 8 === 0 && i > 1) ? 1 : 2;
    });
  }
  commit(baseBuf, 2);

  // Clean staggered rows of plump bright golden wheat ears (much crisper separation!)
  const rows = [
    { y: 76, x0: 38, x1: 118, n: 8, h: 24, shade: 0.28 },
    { y: 86, x0: 33, x1: 123, n: 9, h: 25, shade: 0.16 },
    { y: 96, x0: 29, x1: 127, n: 10, h: 26, shade: 0.08 },
    { y: 106, x0: 26, x1: 130, n: 10, h: 27, shade: 0.02 }
  ];

  function drawStalk(bx, by, h, wave, shade) {
    const sway = wave * (h / 26);
    const tx = bx + sway, ty = by - h;
    // Crisp slender stalk stem
    tSeg(bx, by, tx, ty, 2, 2);
    // Single graceful arching leaf low on stem
    const ldir = ((Math.round(bx) & 1) ? 1 : -1);
    tSeg(bx + sway * 0.2, by - h * 0.28, bx + sway * 0.4 + ldir * 6, by - h * 0.44, 2, 1);

    // Bright plump golden wheat head (clearly separated bright white kernels with fine ink outline)
    const bright = wave > 2.2 ? 0.0 : shade;
    for (let k = 0; k < 4; k++) {
      const p = k / 3;
      const hx = bx + sway * (0.48 + 0.52 * p);
      const hy = by - h * (0.52 + 0.46 * p);
      const off = (k === 3) ? 0 : 1.8;
      if (off > 0) {
        tOval(hx - off, hy, 2.3, 2.0, (x, y) => bayer(x, y) < bright ? 1 : 2);
        tOval(hx + off, hy - 0.8, 2.3, 2.0, (x, y) => bayer(x, y) < bright + 0.04 ? 1 : 2);
      } else {
        tOval(hx, hy - 1.2, 2.4, 2.8, () => 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    buf.set(baseBuf);

    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let i = 0; i < row.n; i++) {
        const u = i / (row.n - 1);
        const x = row.x0 + (row.x1 - row.x0) * u;
        const h = row.h + ((i + r) & 1) * 3;
        const wave = Math.sin(x * 0.075 - t * 2 + r * 0.65) * 4.2 + 1.8;
        drawStalk(x, row.y, h, wave, row.shade);
      }
      commit(buf, 1);
    }

    // Two clean field poppies along foreground grass edge
    for (const [fx, fy] of [[42, 108], [108, 108]]) {
      tSeg(fx, fy + 3, fx, fy - 1, 1, 2);
      tOval(fx - 2.6, fy - 2, 2.2, 2.0, () => 2);
      tOval(fx + 2.6, fy - 2, 2.2, 2.0, () => 2);
      tOval(fx, fy - 4, 2.1, 2.0, () => 2);
      putT(fx, fy - 2, 1);
      commit(buf, 1);
    }

    // Subtle sunlit chaff motes drifting above the crop
    for (let i = 0; i < 4; i++) {
      const p = ((f / 48) + i / 4) % 1;
      const mx = Math.round(36 + p * 84);
      const my = Math.round(32 + (i % 3) * 9 + Math.sin(p * TAU * 2 + i) * 3);
      dot(buf, mx, my, 2);
      dot(buf, mx - 1, my, 1); dot(buf, mx + 1, my, 1);
      dot(buf, mx, my - 1, 1); dot(buf, mx, my + 1, 1);
    }

    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_wheat_field_mono;
},
function(){
const terr_cherry_hill_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function putT(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4) return;
    tmp[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function commit(dest, lw) {
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - lw), y0 = Math.max(2, by0 - lw);
    const x1 = Math.min(S - 3, bx1 + lw), y1 = Math.min(S - 3, by1 + lw);
    if (lw > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let d = 1; d <= lw && !hit; d++) {
            if (tmp[i - d] || tmp[i + d] || tmp[i - d * S] || tmp[i + d * S]) hit = true;
          }
          if (!hit && lw >= 2 && (tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
          if (hit) dest[i] = 1;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      for (let x = Math.max(0, bx0); x <= Math.min(S - 1, bx1); x++) {
        const i = y * S + x;
        if (tmp[i]) { dest[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function dot(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) dest[y * S + x] = c;
  }
  function tOval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const d = dx * dx + dy * dy;
        if (d > 1) continue;
        const c = fn(x, y, dx, dy, Math.sqrt(1 - d));
        if (c) putT(x, y, c);
      }
    }
  }
  function tSeg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) putT(x, y, c);
      else {
        const r = (w - 1) / 2, m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + 0.25) putT(x + a, y + b, c);
      }
    }
  }

  // 1. Rounded spring hill base with cutaway soil edge & dappled tree shadow
  tOval(78, 121, 61, 17, (x, y, dx, dy) => (bayer(x, y) < clamp(0.46 + dy * 0.42 + dx * 0.12, 0.18, 0.85) ? 1 : 2));
  tOval(78, 115, 62, 27, (x, y, dx, dy, z) => {
    if (y > 128) return 0;
    const l = clamp(0.2 + 0.8 * Math.max(0, -0.35 * dx - 0.58 * dy + 0.54 * z), 0.05, 0.96);
    const inTreeShade = Math.hypot((x - 80) / 28, (y - 99) / 9.5) < 1;
    return bayer(x, y) < clamp(0.5 - l * 0.48 + (inTreeShade ? 0.26 : 0), 0.05, 0.62) ? 1 : 2;
  });
  for (let x = 24; x <= 132; x += 9) {
    const k = Math.sqrt(Math.max(0, 1 - ((x - 78) / 62) ** 2));
    tOval(x, 118 + k * 9.5, 5.2, 2.8, (px, py, dx, dy) => (dy > 0.35 ? 1 : 2));
  }
  commit(baseBuf, 3);

  // Scattered crisp fallen sakura petals on meadow
  for (const [fx, fy] of [[43, 108], [52, 113], [63, 105], [90, 103], [102, 110], [112, 116], [74, 119], [34, 117], [96, 121], [59, 121], [120, 105], [49, 101]]) {
    tOval(fx, fy, 2.8, 1.5, () => 2);
  }
  commit(baseBuf, 1);

  for (const [gx, gy] of [[37, 109], [106, 100], [122, 118], [50, 123]]) {
    tSeg(gx, gy, gx - 2, gy - 5, 1, 1);
    tSeg(gx, gy, gx + 2, gy - 4, 1, 1);
  }
  commit(baseBuf, 0);

  function blossomPuff(cx, cy, rx, ry, sw, shadeBias) {
    const lobes = [
      [-rx * 0.44, ry * 0.16, rx * 0.52, ry * 0.48],
      [rx * 0.47, ry * 0.14, rx * 0.50, ry * 0.46],
      [-rx * 0.14, -ry * 0.33, rx * 0.56, ry * 0.5],
      [rx * 0.28, -ry * 0.22, rx * 0.48, ry * 0.46],
      [0, ry * 0.08, rx * 0.62, ry * 0.52]
    ];
    for (const [ox, oy, sx, sy] of lobes) {
      const px0 = cx + ox + sw, py0 = cy + oy;
      tOval(px0, py0, sx, sy, (x, y, dx, dy, z) => {
        const l = 0.24 + 0.76 * Math.max(0, -0.45 * dx - 0.55 * dy + 0.58 * z) - shadeBias;
        const inkRate = clamp(0.38 - l * 0.44, 0, 0.42);
        return inkRate < 0.08 ? 2 : (bayer(x, y) < inkRate ? 1 : 2);
      });
    }
    // Tiny delicate 5-petal blossom clusters etched lightly on canopy
    for (let i = 0; i < 6; i++) {
      const a = i * 2.1 + 0.3;
      const fx = Math.round(cx + sw + Math.cos(a) * rx * 0.46);
      const fy = Math.round(cy + Math.sin(a) * ry * 0.34 - 2);
      putT(fx, fy, 1);
      putT(fx - 2, fy, 2); putT(fx + 2, fy, 2);
      putT(fx, fy - 2, 2); putT(fx, fy + 2, 2);
    }
  }

  function drawTrunk(sw) {
    // Graceful slender curved cherry trunk with natural mid-tone bark engraving (never a black wedge!)
    tSeg(74, 93, 62, 102, 2, 4);
    tSeg(81, 93, 93, 102, 2, 4);
    for (let y = 58; y <= 98; y++) {
      const p = (y - 58) / 40;
      const waist = 5.4 + Math.pow(Math.abs(p - 0.45), 1.6) * 8.5;
      const cx = 77 + Math.sin(p * Math.PI * 1.15) * 4.0;
      for (let x = Math.round(cx - waist); x <= Math.round(cx + waist); x++) {
        const u = (x - cx) / waist;
        // Horizontal cherry-bark lenticel dashes + lit left curve
        const lenticel = (y % 5 === 0 && u > -0.3 && u < 0.5);
        if (u < -0.25) putT(x, y, 2);
        else if (u > 0.65 || lenticel) putT(x, y, 1);
        else putT(x, y, bayer(x, y) < clamp(0.28 + u * 0.46, 0.16, 0.72) ? 1 : 2);
      }
    }
    // Delicate forked boughs reaching naturally into canopy
    tSeg(76, 68, 52 + sw * 0.6, 56, 2, 4);
    tSeg(81, 66, 103 + sw * 0.6, 54, 2, 4);
    tSeg(78, 63, 76 + sw * 0.8, 46, 2, 3);
    commit(buf, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    const sw = Math.sin(t) * 2.8;
    buf.set(baseBuf);

    blossomPuff(78, 65, 38, 21, sw * 0.6, 0.22);
    commit(buf, 2);

    drawTrunk(sw);

    blossomPuff(46, 54, 24, 18.5, sw * 0.78, 0.05);
    blossomPuff(108, 52, 24, 18, sw * 0.82, 0.08);
    blossomPuff(78, 36, 31, 22, sw, 0.0);
    blossomPuff(66, 48, 22, 16.5, sw * 0.9, 0.03);
    blossomPuff(92, 46, 21, 16, sw * 0.9, 0.06);
    commit(buf, 2);

    for (let i = 0; i < 10; i++) {
      const p = ((f / 48) + i / 10) % 1;
      const sx = 28 + ((i * 29) % 88);
      const x = Math.round(sx + Math.sin(p * TAU * 2 + i) * 9 + p * 18);
      const y = Math.round(36 + p * 86);
      if (x > 12 && x < 144 && y > 18 && y < 138) {
        const wide = Math.cos(p * TAU * 3 + i) > 0;
        dot(buf, x, y, 2); dot(buf, x + 1, y, 2);
        if (wide) dot(buf, x, y + 1, 2);
        dot(buf, x - 1, y, 1); dot(buf, x + 2, y, 1);
        dot(buf, x, y - 1, 1); dot(buf, x + 1, y + (wide ? 2 : 1), 1);
      }
    }

    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_cherry_hill_mono;
},
function(){
const bg_blue_sky_clouds_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 16, W = 132, H = 124, R = 14;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const baseSky = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * S + (X0 + i)] = 1;
  }

  // Precompute crisp horizontal-engraved zenith-to-horizon sky gradient
  for (let y = Y0; y < Y0 + H; y++) {
    const v = (y - Y0) / (H - 1);
    const skyDark = clamp(0.62 * Math.pow(1 - v, 1.35), 0.02, 0.64);
    for (let x = X0; x < X0 + W; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      // Subtle woodcut horizontal line texture blending smoothly with Bayer
      const lineBias = (y % 3 === 0) ? 0.08 : -0.04;
      baseSky[i] = bayer(x, y) < skyDark + lineBias ? 1 : 2;
    }
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (mask[i]) buf[i] = c;
  }
  function puff(cx, cy, rx, ry, shadeBias, rim) {
    const xA = Math.max(X0, Math.ceil(cx - rx - 2)), xB = Math.min(X0 + W - 1, Math.floor(cx + rx + 2));
    const yA = Math.max(Y0, Math.ceil(cy - ry - 2)), yB = Math.min(Y0 + H - 1, Math.floor(cy + ry + 2));
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * S + x;
        if (!mask[i]) continue;
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const r2 = dx * dx + dy * dy;
        if (r2 > 1.0) continue;
        if (rim && r2 > 0.86 && (dy > 0.2 || dx > 0.35 || dy < -0.55)) {
          buf[i] = 1;
          continue;
        }
        const z = Math.sqrt(1 - r2);
        const l = 0.22 + 0.88 * Math.max(0, -0.45 * dx - 0.6 * dy + 0.56 * z) - shadeBias;
        const inkRate = clamp(0.46 - l * 0.62, 0, 0.58);
        if (inkRate < 0.09) buf[i] = 2;
        else buf[i] = bayer(x, y) < inkRate ? 1 : 2;
      }
    }
  }
  function drawBorder() {
    for (let y = Y0 - 3; y <= Y0 + H + 2; y++) {
      for (let x = X0 - 3; x <= X0 + W + 2; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 6 && mask[(y + dy) * S + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
  }
  function drawSun(sx, sy, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2);
    // Crisp alternating white & ink rays radiating outward
    for (let a = 0; a < 12; a++) {
      const ang = a * TAU / 12 + t * 0.25;
      const len = 18 + (a % 2 === 0 ? 8 : 3.5) + pulse * 4;
      for (let r = 13.5; r <= len; r += 0.9) {
        const rx = sx + Math.cos(ang) * r, ry = sy + Math.sin(ang) * r;
        px(rx, ry, 2);
        if (a % 2 === 0 && r < len - 2) {
          px(rx - Math.sin(ang), ry + Math.cos(ang), 2);
        }
      }
    }
    // Crisp white sun halo ring + pure white disc
    for (let y = sy - 14; y <= sy + 14; y++) {
      for (let x = sx - 14; x <= sx + 14; x++) {
        const d = Math.hypot(x - sx, y - sy);
        if (d <= 10.6) px(x, y, 2);
        else if (d <= 12.2) px(x, y, 1);
      }
    }
  }
  function drawHills() {
    for (let y = 104; y < Y0 + H; y++) {
      for (let x = X0; x < X0 + W; x++) {
        const i = y * S + x;
        if (!mask[i]) continue;
        const h1 = 119 + Math.sin((x - X0) * 0.042 + 0.3) * 6 + Math.cos((x - X0) * 0.09) * 2.5;
        const h2 = 122 + Math.cos((x - X0) * 0.048 - 0.5) * 6.5;
        const nearH = Math.min(h1, h2);
        if (y < nearH) continue;
        const isBack = h2 < h1 && y < h1;
        const dy = y - nearH;
        if (dy < 2.0) buf[i] = 1;
        else if (dy < 4.5 && !isBack) buf[i] = 2;
        else if (isBack) {
          buf[i] = bayer(x, y) < 0.38 ? 1 : 2;
        } else {
          // Woodcut contour meadow hatching
          const hatch = ((x + y * 2) % 6 === 0) || (bayer(x, y) < clamp(0.24 + dy * 0.022, 0.2, 0.72));
          buf[i] = hatch ? 1 : 2;
        }
      }
    }
  }
  function drawSparkle(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, 2); px(cx, cy + i, 2);
    }
    px(cx - 1, cy - 1, 2); px(cx + 1, cy - 1, 2);
    px(cx - 1, cy + 1, 2); px(cx + 1, cy + 1, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    buf.set(baseSky);

    drawSun(35, 39, t);

    // Distant wispy low cloud on left horizon
    const lx = 31 + Math.sin(t + 1.6) * 5.2;
    puff(lx, 75, 13.5, 6.2, 0.08, true);
    puff(lx + 9, 71, 10.5, 5.8, 0.0, true);
    puff(lx - 8, 76, 8.8, 4.8, 0.14, true);

    // Monumental billowing summer cumulonimbus cloud (engraved woodcut domes!)
    const cx = 86 + Math.sin(t) * 4.5;
    // Shaded billowing underbelly puffs
    puff(cx - 30, 105, 18.5, 11.2, 0.34, true);
    puff(cx + 27, 105, 19.5, 11.8, 0.36, true);
    puff(cx - 3, 107, 23.0, 12.2, 0.32, true);
    puff(cx + 12, 102, 18.5, 10.6, 0.28, true);
    // Mid cauliflower tiers
    puff(cx - 26, 92, 22.0, 15.8, 0.14, true);
    puff(cx + 25, 90, 23.5, 17.5, 0.18, true);
    puff(cx - 2, 85, 24.5, 19.5, 0.08, true);
    puff(cx - 18, 69, 19.5, 16.5, 0.04, true);
    puff(cx + 20, 65, 21.0, 17.8, 0.10, true);
    puff(cx + 2, 49, 22.5, 19.5, -0.06, true);
    // Crisp bright sunlit snowy crown domes
    puff(cx - 2, 41, 15.2, 12.0, -0.22, false);
    puff(cx - 15, 60, 12.0, 9.2, -0.18, false);
    puff(cx + 14, 56, 11.0, 8.5, -0.14, false);
    puff(cx - 27, 83, 11.8, 8.2, -0.18, false);

    // Small foreground cloudlet gliding across lower meadow
    const fx = X0 - 16 + ((f * (W + 32)) / 48);
    if (fx > X0 - 14 && fx < X0 + W + 14) {
      puff(fx, 112, 11.5, 5.2, 0.02, true);
      puff(fx + 7, 110, 8.2, 4.6, -0.08, true);
    }

    drawHills();

    // Twinkling high-altitude glints
    for (const [gx, gy, ph] of [[58, 28, 0.2], [125, 34, 2.2], [23, 60, 4.1]]) {
      const v = Math.sin(t * 2 + ph);
      if (v > 0.58) drawSparkle(gx, gy, v > 0.85 ? 4 : 2);
    }

    drawBorder();
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_blue_sky_clouds_mono;
},
function(){
const bg_rainy_city_window_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 16, W = 132, H = 124, R = 14;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const glassBase = new Uint8Array(S * S);
  const frameLayer = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * S + (X0 + i)] = 1;
  }

  function put(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (mask[i]) dest[i] = c;
  }
  function fillRect(dest, x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      put(dest, x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function line(dest, x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(dest, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(dest, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) put(dest, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }

  // Bake overcast misty sky + distant blurred city skyline outside glass
  for (let y = Y0; y < 114; y++) {
    const v = (y - Y0) / (114 - Y0);
    const tone = clamp(0.66 - v * 0.44, 0.16, 0.68);
    for (let x = X0; x < X0 + W; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      const stripe = (y % 4 === 0) ? 0.06 : 0;
      glassBase[i] = bayer(x, y) < tone + stripe ? 1 : 2;
    }
  }
  // Distant hazy urban blocks
  const towers = [
    [20, 74, 21, 0.56], [39, 57, 18, 0.72], [55, 79, 16, 0.50],
    [72, 49, 21, 0.70], [92, 66, 18, 0.58], [108, 60, 21, 0.68], [126, 80, 16, 0.52]
  ];
  for (const [tx, ty, tw, shade] of towers) {
    fillRect(glassBase, tx, ty, tw, 114 - ty, (x, y) => {
      if (y === ty) return 2;
      if (x === tx) return 1;
      const mist = clamp((y - 84) / 36, 0, 0.34);
      return bayer(x, y) < shade - mist ? 1 : 2;
    });
    // Dim glowing distant apartment squares
    for (let ry = ty + 7; ry < 108; ry += 9) {
      for (let rx = tx + 4; rx < tx + tw - 5; rx += 6) {
        if ((rx * 5 + ry * 3) % 7 < 2) {
          fillRect(glassBase, rx, ry, 3, 4, 2);
        }
      }
    }
  }
  // Soft diagonal specular reflection sheen on left panes
  for (let k = -9; k <= 9; k++) {
    if (k === 0 || k === 1 || k === -1 || k === 6 || k === 7) {
      line(glassBase, 42 + k, 28, 25 + k, 70, 2);
      line(glassBase, 46 + k, 78, 32 + k, 108, 2);
    }
  }

  // Bake foreground sturdy dark-wood casement frame, cross muntin bars & deep sill
  function woodTone(x, y, litEdge, darkEdge) {
    if (litEdge) return 2;
    if (darkEdge) return 1;
    const grain = ((y % 5 === 0 && (x & 3) !== 0) || (x % 7 === 0 && (y & 3) === 0));
    return grain || bayer(x, y) < 0.72 ? 1 : 2;
  }
  // Center vertical mullion
  fillRect(frameLayer, 74, Y0, 9, 98, (x, y, i) => woodTone(x, y, i === 1, i === 0 || i === 8));
  // Horizontal transom bar
  fillRect(frameLayer, X0, 67, W, 8, (x, y, i, j) => woodTone(x, y, j === 1, j === 0 || j === 7));
  // Outer left, right & top frame jambs
  fillRect(frameLayer, X0, Y0, 9, 98, (x, y, i) => woodTone(x, y, i === 7, i === 8));
  fillRect(frameLayer, X0 + W - 9, Y0, 9, 98, (x, y, i) => woodTone(x, y, i === 1, i === 0));
  fillRect(frameLayer, X0, Y0, W, 9, (x, y, i, j) => woodTone(x, y, j === 7, j === 8));
  // Deep cozy wooden sill slab across bottom
  fillRect(frameLayer, X0, 113, W, 5, (x, y, i, j) => (j <= 1 ? 1 : (j === 4 ? 1 : 2)));
  fillRect(frameLayer, X0, 118, W, 22, (x, y, i, j) => {
    if (j === 0) return 1;
    const grain = Math.sin(x * 0.08 + j * 0.5) > 0.65 && (j % 3 === 0);
    return grain || bayer(x, y) < clamp(0.24 + j * 0.025, 0.2, 0.68) ? 1 : 2;
  });

  function drawPlant(t) {
    const px0 = 108, py0 = 115;
    const sw = Math.sin(t) * 1.8;
    // Soft cast shadow ellipse on sill
    oval(buf, px0 + 2, py0 + 3, 14, 3.2, (x, y) => ((x + y) & 1) ? 1 : 2);
    // Terracotta pot with woodcut horizontal hatching & rim highlight
    for (let y = py0 - 15; y <= py0 + 1; y++) {
      const p = (y - (py0 - 15)) / 16;
      const hw = 10.5 - p * 2.0;
      for (let x = Math.round(px0 - hw); x <= Math.round(px0 + hw); x++) {
        const u = (x - px0) / hw;
        if (Math.abs(x - (px0 - hw)) < 1.3 || Math.abs(x - (px0 + hw)) < 1.3 || y === py0 + 1) put(buf, x, y, 1);
        else if (u < -0.45) put(buf, x, y, 2);
        else put(buf, x, y, bayer(x, y) < clamp(0.22 + (u + 0.5) * 0.44, 0.14, 0.78) ? 1 : 2);
      }
    }
    // Flared pot lip rim
    fillRect(buf, px0 - 12, py0 - 20, 24, 6, (x, y, i, j) => {
      if (i === 0 || i === 23 || j === 0 || j === 5) return 1;
      if (j === 1 && i < 14) return 2;
      return bayer(x, y) < clamp(0.18 + i * 0.025, 0.12, 0.7) ? 1 : 2;
    });
    // Crisp dark soil rim inside pot top
    fillRect(buf, px0 - 9, py0 - 19, 18, 2, 1);
    // Swaying stem & plump ink-outlined sprout leaves
    line(buf, px0, py0 - 19, px0 + sw, py0 - 34, 1);
    line(buf, px0 + 1, py0 - 19, px0 + 1 + sw, py0 - 34, 1);
    const leaves = [
      [px0 - 7 + sw, py0 - 27, 6.2, 4.0],
      [px0 + 7 + sw, py0 - 28.5, 6.6, 4.2],
      [px0 + sw * 1.3, py0 - 36, 4.8, 5.8]
    ];
    for (const [lx, ly, rx, ry] of leaves) {
      oval(buf, lx, ly, rx + 1.5, ry + 1.5, 1);
      oval(buf, lx, ly, rx, ry, (x, y, dx, dy) => (dx > 0.25 && dy > 0.15 && ((x + y) & 1)) ? 1 : 2);
      line(buf, lx - rx * 0.5, ly + ry * 0.3, lx + rx * 0.4, ly - ry * 0.4, 1);
    }
  }

  function drawBorder() {
    for (let y = Y0 - 3; y <= Y0 + H + 2; y++) {
      for (let x = X0 - 3; x <= X0 + W + 2; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 6 && mask[(y + dy) * S + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    buf.set(glassBase);

    // Drifting raincloud streaks at top
    const cd = Math.round(Math.sin(t) * 5);
    for (const [cx, cy, rx, ry] of [[42 + cd, 34, 24, 9], [106 - cd, 32, 26, 10]]) {
      oval(buf, cx, cy, rx, ry, (x, y, dx, dy) => {
        if (bayer(x, y) < clamp(0.55 + dy * 0.28, 0.3, 0.85)) return 1;
        return 2;
      });
    }

    // Crisp diagonal rain streaks falling smoothly outside
    for (let i = 0; i < 18; i++) {
      const rx = 20 + ((i * 29 + Math.floor(f * 1.4)) % 116);
      const ry = 24 + ((i * 37 + f * 7) % 86);
      if (ry < 106) line(buf, rx, ry, rx - 3, ry + 8, 2);
    }

    // Sliding glistening raindrops with delicate trails down the panes
    for (let i = 0; i < 8; i++) {
      const p = ((f / 48) + i * 0.145) % 1;
      const dx = 28 + ((i * 33) % 100);
      const dy = 27 + p * 80;
      if (dy < 110) {
        for (let s = 2; s <= 12; s += 2) {
          if (dy - s > 25) put(buf, dx, dy - s, s <= 5 ? 2 : 1);
        }
        oval(buf, dx, dy, 2.3, 2.8, 1);
        oval(buf, dx - 0.4, dy - 0.6, 1.3, 1.7, 2);
      }
    }

    // Composite wooden sash frame and sill on top of glass
    for (let i = 0; i < S * S; i++) {
      if (frameLayer[i]) buf[i] = frameLayer[i];
    }

    drawPlant(t);

    // Subtle gleaming moisture bead resting on lower left frame ledge
    put(buf, 23, 111, Math.sin(t * 2) > 0.25 ? 2 : 1);
    put(buf, 24, 111, 2);

    drawBorder();
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_rainy_city_window_mono;
},
function(){
const bg_night_city_lights_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 16, W = 132, H = 124, R = 14;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const baseCity = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * S + (X0 + i)] = 1;
  }

  function put(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (mask[i]) dest[i] = c;
  }
  function fillRect(dest, x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      put(dest, x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }

  // Deep midnight sky gradient (inky zenith softening slightly toward horizon)
  for (let y = Y0; y < 120; y++) {
    const v = (y - Y0) / (120 - Y0);
    const inkRate = clamp(0.98 - Math.pow(v, 2.2) * 0.3, 0.65, 1.0);
    for (let x = X0; x < X0 + W; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      baseCity[i] = bayer(x, y) < inkRate ? 1 : 2;
    }
  }

  // Luminous crescent moon at upper right with soft stippled glow halo
  const MX = 114, MY = 37;
  for (let y = MY - 18; y <= MY + 18; y++) {
    for (let x = MX - 18; x <= MX + 18; x++) {
      const d1 = Math.hypot(x - MX, y - MY);
      const d2 = Math.hypot(x - (MX - 6.2), y - (MY - 2.6));
      if (d1 <= 12.6 && d2 > 10.2) put(baseCity, x, y, 2);
      else if (d1 > 12.6 && d1 <= 17.8 && bayer(x, y) < clamp((17.8 - d1) * 0.08, 0, 0.34)) {
        put(baseCity, x, y, 2);
      }
    }
  }

  // Distant hazy mid-tone towers behind the foreground skyline
  const backTowers = [[15, 76, 19], [31, 63, 21], [53, 67, 23], [78, 54, 21], [100, 70, 19], [118, 61, 24]];
  for (const [bx, by, bw] of backTowers) {
    fillRect(baseCity, bx, by, bw, 120 - by, (x, y, i, j) => {
      if (j === 0) return 2;
      if (i === 0) return ((y & 1) ? 2 : 1);
      return bayer(x, y) < 0.80 ? 1 : 2;
    });
  }

  // Bold foreground dark skyscrapers with crisp rim lights & antennas
  const frontTowers = [
    [12, 87, 20, 0], [31, 74, 18, 1], [47, 92, 16, 0], [61, 65, 22, 2],
    [82, 82, 18, 0], [98, 72, 20, 1], [116, 86, 18, 0], [131, 77, 15, 0]
  ];
  const paneList = [];
  const beacons = [];
  for (const [bx, by, bw, roof] of frontTowers) {
    fillRect(baseCity, bx, by, bw, 120 - by, (x, y, i, j) => {
      if (j === 0) return 2;
      if (i === 0) return 2;
      if (i === bw - 1 && (y & 3) === 0) return 2;
      return 1;
    });
    if (roof > 0) {
      const ax = bx + Math.floor(bw / 2);
      fillRect(baseCity, ax, by - 11, 2, 11, 2);
      if (roof === 2) fillRect(baseCity, ax - 3, by - 4, 8, 4, (x, y, i, j) => (j === 0 || i === 0 ? 2 : 1));
      beacons.push([ax, by - 13, bx]);
    }
    // Collect glowing apartment pane coordinates for live twinkle animation
    for (let ry = by + 6; ry < 116; ry += 7) {
      for (let rx = bx + 4; rx < bx + bw - 5; rx += 6) {
        const h = (rx * 13 + ry * 7) % 11;
        if (h < 6) paneList.push([rx, ry, h]);
      }
    }
  }

  // Harbor seawall line & dark water base
  fillRect(baseCity, X0, 120, W, 2, 2);
  fillRect(baseCity, X0, 122, W, 18, 1);

  function drawStar(sx, sy, r) {
    for (let i = -r; i <= r; i++) {
      put(buf, sx + i, sy, 2);
      put(buf, sx, sy + i, 2);
    }
  }

  const stars = [
    [25, 29, 0.0], [42, 41, 1.4], [58, 25, 2.7], [71, 38, 3.8],
    [88, 27, 0.8], [97, 48, 4.9], [32, 54, 2.0], [130, 52, 3.1], [67, 50, 5.5]
  ];

  function drawBorder() {
    for (let y = Y0 - 3; y <= Y0 + H + 2; y++) {
      for (let x = X0 - 3; x <= X0 + W + 2; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 6 && mask[(y + dy) * S + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    buf.set(baseCity);

    // Twinkling stars
    for (const [sx, sy, ph] of stars) {
      const v = Math.sin(t * 2 + ph);
      if (v > 0.55) drawStar(sx, sy, v > 0.86 ? 3 : 2);
      else if (v > -0.15) put(buf, sx, sy, 2);
    }

    // Blinking rooftop beacon lights
    for (const [ax, ay, seed] of beacons) {
      if (Math.sin(t * 2 + seed * 0.4) > 0.0) {
        drawStar(ax, ay, 2);
      }
    }

    // Twinkling skyscraper apartment lights
    for (let i = 0; i < paneList.length; i++) {
      const [rx, ry, h] = paneList[i];
      const v = Math.sin(t + rx * 0.14 + ry * 0.11 + h);
      if (v > -0.35) {
        fillRect(buf, rx, ry, 3, 4, 2);
      } else if (v > -0.75) {
        put(buf, rx, ry, 2);
        put(buf, rx + 2, ry + 2, 2);
      }
    }

    // Shimmering broken reflections along dark harbor bay water
    for (let ry = 124; ry < 138; ry += 3) {
      for (let rx = X0 + 4; rx < X0 + W - 4; rx += 5) {
        if ((rx * 3 + ry * 7) % 13 < 5) {
          const sw = Math.round(Math.sin(t * 2 + ry * 0.6 + rx * 0.08) * 2.5);
          fillRect(buf, rx + sw, ry, 3, 1, 2);
        }
      }
    }

    drawBorder();
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_night_city_lights_mono;
},
function(){
const bg_underwater_sea_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 16, W = 132, H = 124, R = 14;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const sandLayer = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * S + (X0 + i)] = 1;
  }

  function put(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (mask[i]) dest[i] = c;
  }
  function seg(dest, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(dest, x, y, c);
      else {
        const r = (w - 1) / 2, m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + 0.3) put(dest, x + a, y + b, c);
      }
    }
  }
  function oval(dest, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) put(dest, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }

  // Bake seafloor sandy dunes, pebbles, coral reefs & starfish
  for (let x = X0; x < X0 + W; x++) {
    const h = 119 + Math.sin((x - X0) * 0.065) * 6.5 + Math.cos((x - X0) * 0.032) * 3.5;
    for (let y = Math.round(h); y < Y0 + H; y++) {
      const d = (y - h) / 22;
      const rip = Math.sin(x * 0.16 + y * 0.42) > 0.72;
      const c = y < h + 2.2 ? 2 : (rip || bayer(x, y) < clamp(0.14 + d * 0.48, 0.12, 0.62)) ? 1 : 2;
      put(sandLayer, x, y, c);
    }
  }
  // Seafloor boulders
  oval(sandLayer, 62, 128, 10.5, 5.8, 1);
  oval(sandLayer, 61, 127, 9.0, 4.6, (x, y, dx, dy) => (dy > 0.25 || bayer(x, y) < 0.35 + dx * 0.3) ? 1 : 2);
  oval(sandLayer, 75, 130, 5.8, 3.4, (x, y, dx, dy) => (dy > 0.2 ? 1 : 2));

  // Branching staghorn coral left (crisp white inside thick black ink rim)
  const drawBranch = (x0, y0, x1, y1, w) => {
    seg(sandLayer, x0, y0, x1, y1, 1, w + 3);
  };
  const drawBranchFill = (x0, y0, x1, y1, w) => {
    seg(sandLayer, x0, y0, x1, y1, 2, w);
  };
  const coralL = [[49, 124, 42, 110, 6], [42, 110, 36, 98, 4], [42, 110, 47, 96, 4], [49, 124, 56, 108, 6], [56, 108, 63, 98, 4], [56, 108, 54, 94, 4]];
  for (const [a, b, c, d, w] of coralL) drawBranch(a, b, c, d, w);
  for (const [a, b, c, d, w] of coralL) drawBranchFill(a, b, c, d, w);
  for (const [cx, cy] of [[36, 99], [47, 97], [62, 99], [54, 96]]) put(sandLayer, cx, cy, 1);

  // Fan coral right (latticed ink branch structure)
  const coralR = [[108, 124, 99, 110, 5], [99, 110, 94, 98, 3], [108, 124, 108, 100, 4], [108, 124, 117, 108, 5], [117, 108, 120, 96, 3]];
  for (const [a, b, c, d, w] of coralR) drawBranch(a, b, c, d, w);
  for (const [a, b, c, d, w] of coralR) drawBranchFill(a, b, c, d, w);
  for (let y = 100; y <= 118; y += 4) seg(sandLayer, 97, y, 118, y + 1, 1, 1);

  // Cute 5-arm starfish resting on sandy bottom
  for (let k = 0; k < 5; k++) {
    const a = k * TAU / 5 - Math.PI / 2;
    seg(sandLayer, 88, 130, 88 + Math.cos(a) * 5.8, 130 + Math.sin(a) * 3.8, 1, 3);
    seg(sandLayer, 88, 130, 88 + Math.cos(a) * 4.5, 130 + Math.sin(a) * 2.8, 2, 1);
  }

  function drawKelp(bx, by, h, ph, t) {
    for (let k = 0; k < h; k++) {
      const p = k / h;
      const sx = bx + Math.sin(t + p * 3.5 + ph) * (3 + p * 5);
      const sy = by - k;
      seg(buf, sx - 1, sy, sx + 1, sy, 1, 2);
      if (k % 10 === 4 && k > 5) {
        const dir = (((k / 10) | 0) & 1) ? 1 : -1;
        oval(buf, sx + dir * 6, sy, 5.2, 2.5, 1);
        oval(buf, sx + dir * 6, sy, 3.6, 1.3, 2);
      }
    }
  }

  function drawFish(x, y, dir, bright) {
    const cBody = bright ? 2 : 1;
    const cRim = bright ? 1 : 2;
    oval(buf, x, y, 6.2, 3.6, cRim);
    oval(buf, x, y, 4.8, 2.6, cBody);
    put(buf, x + dir * 3.2, y - 0.5, bright ? 1 : 2);
    seg(buf, x - dir * 5.0, y, x - dir * 9.5, y - 3.6, cBody, 2);
    seg(buf, x - dir * 5.0, y, x - dir * 9.5, y + 3.6, cBody, 2);
  }

  function drawBorder() {
    for (let y = Y0 - 3; y <= Y0 + H + 2; y++) {
      for (let x = X0 - 3; x <= X0 + W + 2; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 6 && mask[(y + dy) * S + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;

    // Ocean depth gradient sliced by swaying diagonal sunlit god-rays
    for (let y = Y0; y < Y0 + H; y++) {
      const v = (y - Y0) / (H - 1);
      for (let x = X0; x < X0 + W; x++) {
        const i = y * S + x;
        if (!mask[i]) continue;
        const rayU = (x - 24) - (y - Y0) * 0.34;
        const r1 = Math.max(0, 1 - Math.abs(rayU - (18 + Math.sin(t) * 5.0)) / 14);
        const r2 = Math.max(0, 1 - Math.abs(rayU - (58 + Math.sin(t + 2.0) * 6.0)) / 17);
        const r3 = Math.max(0, 1 - Math.abs(rayU - (98 + Math.sin(t + 4.1) * 4.5)) / 13);
        const beam = Math.max(r1, r2, r3) * Math.max(0, 1 - v * 0.72);
        const light = clamp(0.86 - v * 0.8 + beam * 0.42, 0.08, 0.98);
        buf[i] = bayer(x, y) < (1 - light) ? 1 : 2;
      }
    }

    // Crisp sunlit undulating ocean surface ripples along top edge
    for (let x = X0; x < X0 + W; x++) {
      const wy = Y0 + 4 + Math.sin(x * 0.14 + t * 2) * 2.4;
      put(buf, x, wy, 2);
      put(buf, x, wy + 1, 2);
      put(buf, x, wy + 3, ((x + f) % 4 === 0) ? 2 : 1);
    }

    // Swimming little fish silhouettes across midwater
    for (let i = 0; i < 4; i++) {
      const p = ((f / 48) + i * 0.25) % 1;
      const fx = X0 + 6 + p * (W - 12);
      const fy = 48 + (i % 2) * 15 + Math.sin(t * 2 + i * 1.7) * 5.0;
      drawFish(fx, fy, 1, i % 2 === 1);
    }
    for (let i = 0; i < 2; i++) {
      const p = ((f / 48) + i * 0.5) % 1;
      const fx = X0 + W - 6 - p * (W - 12);
      const fy = 82 + i * 11 + Math.sin(t * 2 + i * 2.4) * 3.5;
      drawFish(fx, fy, -1, true);
    }

    // Swaying tall kelp fronds framing left and right
    drawKelp(26, 128, 56, 0.0, t);
    drawKelp(38, 130, 44, 1.4, t);
    drawKelp(129, 130, 52, 2.8, t);

    // Composite seafloor sand, coral reefs & starfish
    for (let i = 0; i < S * S; i++) {
      if (sandLayer[i]) buf[i] = sandLayer[i];
    }

    // Rising glossy white bubbles with ink rims & glint dots
    for (let i = 0; i < 11; i++) {
      const p = ((f / 48) + i / 11) % 1;
      const bx = 30 + ((i * 37) % 94) + Math.sin(p * TAU * 2 + i) * 4.0;
      const by = 118 - p * 98;
      if (by > Y0 + 6) {
        const r = i % 3 === 0 ? 3.8 : 2.2;
        oval(buf, bx, by, r + 1.0, r + 1.0, 1);
        oval(buf, bx, by, r, r, (x, y, dx, dy) => (dx < 0 && dy < 0) || (r < 3) ? 2 : (bayer(x, y) < 0.25 ? 1 : 2));
        if (r > 3) put(buf, bx - 1.2, by - 1.2, 2);
      }
    }

    drawBorder();
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_underwater_sea_mono;
},
function(){
const bg_space_nebula_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 16, W = 132, H = 124, R = 14;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const baseSpace = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * S + (X0 + i)] = 1;
  }

  function put(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (mask[i]) dest[i] = c;
  }

  // Bake deep space swirling nebula cloud (rich 1-bit cosmic stipple & glowing core ribbon)
  for (let y = Y0; y < Y0 + H; y++) {
    for (let x = X0; x < X0 + W; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      const u = (x - 78) / 64, v = (y - 78) / 60;
      const w1 = Math.sin(u * 2.6 + v * 1.8 + 0.6) * 0.34 + Math.cos(v * 3.5 - u * 2.0) * 0.24;
      const w2 = Math.cos(u * 3.7 - v * 2.5 + 1.1) * 0.2 + Math.sin(v * 2.8 + u * 4.1) * 0.14;
      const g1 = Math.exp(-((u + 0.36 + w1 * 0.26) ** 2 / 0.24 + (v - 0.16 + w2 * 0.28) ** 2 / 0.20));
      const g2 = Math.exp(-((u - 0.14 + w1 * 0.3) ** 2 / 0.22 + (v - 0.04 + w2 * 0.24) ** 2 / 0.17));
      const g3 = Math.exp(-((u - 0.20 + w2 * 0.34) ** 2 / 0.20 + (v + 0.30 - w1 * 0.18) ** 2 / 0.15));
      const ridge = Math.max(0, 1 - Math.abs(v + u * 0.48 - w1 * 0.58 - w2 * 0.36) * 2.0);
      const energy = clamp(g1 * 0.62 + g2 * 0.68 + g3 * 0.45 + ridge * 0.38, 0, 1.0);
      // Mostly deep inky cosmos with sweeping luminous nebula swirls
      const light = energy > 0.72 ? clamp((energy - 0.45) * 1.45, 0, 0.92)
        : energy > 0.28 ? (energy - 0.22) * 0.85 : energy * 0.16;
      baseSpace[i] = bayer(x, y) < light ? 2 : 1;
    }
  }

  // Fine scattered cosmic dust stars
  for (let i = 0; i < 42; i++) {
    const sx = X0 + 5 + ((i * 37 + 11) % (W - 10));
    const sy = Y0 + 5 + ((i * 43 + 13) % (H - 10));
    put(baseSpace, sx, sy, 2);
  }

  // Distant ringed planet (back ring -> striped planet -> front ring)
  const PX = 110, PY = 46, PR = 14.2;
  const paintRing = (front) => {
    for (let a = 0; a < 110; a++) {
      const ang = a * TAU / 110;
      const isFront = Math.sin(ang) > 0;
      if (isFront !== front) continue;
      for (const mult of [1.0, 0.86, 0.74]) {
        const rx = PX + Math.cos(ang) * 26.5 * mult - Math.sin(ang) * 2.6;
        const ry = PY + Math.sin(ang) * 6.8 * mult - Math.cos(ang) * 4.8 * mult;
        if (front || Math.hypot(rx - PX, ry - PY) > PR + 1) {
          put(baseSpace, rx, ry, mult === 0.86 ? 1 : 2);
          if (front && mult === 1.0) put(baseSpace, rx, ry + 1.4, 1);
        }
      }
    }
  };
  paintRing(false);
  for (let y = Math.ceil(PY - PR - 2); y <= PY + PR + 2; y++) {
    for (let x = Math.ceil(PX - PR - 2); x <= PX + PR + 2; x++) {
      const d = Math.hypot(x - PX, y - PY);
      if (d <= PR + 1.6 && d > PR) { put(baseSpace, x, y, 1); continue; }
      if (d > PR) continue;
      const dx = (x - PX) / PR, dy = (y - PY) / PR;
      const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
      const band = Math.sin(dy * 7.5 + dx * 1.8) * 0.14;
      const l = clamp(0.14 + 0.88 * Math.max(0, -0.56 * dx - 0.50 * dy + 0.58 * z) + band, 0, 1);
      put(baseSpace, x, y, bayer(x, y) < l ? 2 : 1);
    }
  }
  paintRing(true);

  // Small distant crescent moon at upper left
  const MX = 36, MY = 44;
  for (let y = MY - 8; y <= MY + 8; y++) {
    for (let x = MX - 8; x <= MX + 8; x++) {
      const d = Math.hypot(x - MX, y - MY);
      if (d <= 6.2) {
        const shade = Math.hypot(x - (MX + 3.2), y - (MY + 1.6)) < 5.6;
        put(baseSpace, x, y, shade ? 1 : 2);
      } else if (d <= 7.4) put(baseSpace, x, y, 1);
    }
  }

  const stars = [
    [25, 32, 0.0], [44, 57, 1.3], [64, 28, 2.5], [89, 78, 3.6],
    [29, 106, 4.7], [119, 112, 0.9], [76, 120, 2.1], [126, 70, 3.2],
    [54, 94, 5.1], [98, 29, 1.8], [36, 80, 4.2], [108, 96, 0.4]
  ];

  function drawStar(sx, sy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, sx + i, sy, 1);
      put(buf, sx, sy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      put(buf, sx + i, sy, 2);
      put(buf, sx, sy + i, 2);
    }
    if (r >= 4) {
      put(buf, sx - 1, sy - 1, 2); put(buf, sx + 1, sy - 1, 2);
      put(buf, sx - 1, sy + 1, 2); put(buf, sx + 1, sy + 1, 2);
    }
  }

  function drawBorder() {
    for (let y = Y0 - 3; y <= Y0 + H + 2; y++) {
      for (let x = X0 - 3; x <= X0 + W + 2; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 6 && mask[(y + dy) * S + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    buf.set(baseSpace);

    // Subtle twinkling halo shimmer inside core stars
    for (const [sx, sy, ph] of stars) {
      const v = Math.sin(t * 2 + ph);
      if (v > 0.50) drawStar(sx, sy, v > 0.85 ? 4 : 2);
      else if (v > -0.15) put(buf, sx, sy, 2);
    }

    // Smooth diagonal shooting star streaking cleanly across upper-to-lower cosmos
    const sp = f / 48;
    if (sp < 0.48) {
      const p = sp / 0.48;
      const hx = 24 + p * 86;
      const hy = 46 + p * 58;
      for (let k = 1; k <= 26; k++) {
        const tx = hx - k * 1.15;
        const ty = hy - k * 0.78;
        if (tx > X0 + 2 && ty > Y0 + 2) {
          if (k <= 7 || (k & 1) === 0) put(buf, tx, ty, 2);
          if (k <= 4) put(buf, tx, ty + 1, 2);
        }
      }
      drawStar(Math.round(hx), Math.round(hy), 3);
    }

    drawBorder();
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_space_nebula_mono;
},
function(){
const bg_bamboo_grove_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 16, W = 132, H = 124, R = 14;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const baseGrove = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * S + (X0 + i)] = 1;
  }

  function put(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (mask[i]) dest[i] = c;
  }
  function seg(dest, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(dest, x, y, c);
      else {
        const r = (w - 1) / 2, m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + 0.25) put(dest, x + a, y + b, c);
      }
    }
  }
  function oval(dest, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) put(dest, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }

  // Misty sumi-e grove backdrop glow
  for (let y = Y0; y < Y0 + H; y++) {
    const v = (y - Y0) / (H - 1);
    for (let x = X0; x < X0 + W; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      const gap = Math.max(0, 1 - Math.abs(x - 80) / 48) * Math.max(0, 1 - v * 0.85);
      const light = clamp(0.32 + (1 - v) * 0.42 + gap * 0.44, 0.14, 0.96);
      baseGrove[i] = bayer(x, y) < (1 - light) ? 1 : 2;
    }
  }

  function bakeStalk(x, w, nodeOff, tilt, depth) {
    const step = depth === 0 ? 22 : depth === 1 ? 24 : 26;
    for (let y = Y0; y < 126; y++) {
      const p = (y - Y0) / 110;
      const cx = Math.round(x + tilt * p);
      const mod = (y + nodeOff) % step;
      const isNode = mod === 0 || mod === 1;
      const isLip = mod === 2 || mod === 3;
      for (let i = 0; i < w; i++) {
        const u = w > 1 ? i / (w - 1) : 0.5;
        if (depth === 0) {
          put(baseGrove, cx + i, y, isNode ? 1 : (bayer(cx + i, y) < 0.48 ? 1 : 2));
        } else if (depth === 1) {
          put(baseGrove, cx + i, y, isNode ? 1 : isLip ? 2 : (u > 0.65 || bayer(cx + i, y) < 0.34 + u * 0.3 ? 1 : 2));
        } else {
          if (i === 0 || i === w - 1 || isNode) put(baseGrove, cx + i, y, 1);
          else if (isLip && u < 0.72) put(baseGrove, cx + i, y, 2);
          else {
            const shade = clamp(0.12 + Math.pow(u, 1.4) * 0.72, 0.08, 0.9);
            const stria = (i === Math.floor(w * 0.35) && y % 5 !== 0) ? 0.1 : 0;
            put(baseGrove, cx + i, y, bayer(cx + i, y) < shade - stria ? 1 : 2);
          }
        }
      }
    }
  }

  // Far misty stalks -> midground stalks
  bakeStalk(30, 5, 4, 1.2, 0);
  bakeStalk(54, 5, 13, -2.0, 0);
  bakeStalk(76, 4, 9, 0.0, 0);
  bakeStalk(95, 5, 17, 2.2, 0);
  bakeStalk(116, 5, 7, -1.0, 0);

  bakeStalk(41, 7, 11, -1.2, 1);
  bakeStalk(86, 7, 3, 2.2, 1);
  bakeStalk(125, 7, 15, -2.2, 1);

  // Mossy forest floor + quiet garden stepping stones
  for (let y = 116; y < Y0 + H; y++) {
    for (let x = X0; x < X0 + W; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      const d = clamp(0.45 + (y - 116) * 0.025 + Math.sin(x * 0.15) * 0.12, 0.25, 0.85);
      baseGrove[i] = bayer(x, y) < d ? 1 : 2;
    }
  }
  oval(baseGrove, 78, 128, 17, 4.8, 1);
  oval(baseGrove, 77, 127, 14.5, 3.2, 2);
  oval(baseGrove, 83, 136, 20, 4.6, 1);
  oval(baseGrove, 82, 135, 17.5, 3.0, (x, y) => bayer(x, y) < 0.2 ? 1 : 2);

  // Bold foreground bamboo culms framing the view
  bakeStalk(20, 10, 7, 1.0, 2);
  bakeStalk(59, 10, 18, -2.6, 2);
  bakeStalk(109, 10, 12, 1.8, 2);

  function leafSpray(cx, cy, dir, sw, dark) {
    // Graceful slender arching bamboo stem with delicate drooping tapered leaf blades
    seg(buf, cx, cy, cx + dir * 13 + sw * 0.6, cy + 2, 1, 1);
    const blades = [
      [3, 1, 12, 11], [6, 0, 19, 5], [9, 1, 22, 13], [5, -1, 15, -5]
    ];
    for (let i = 0; i < blades.length; i++) {
      const [ox, oy, dx, dy] = blades[i];
      const ax = cx + dir * ox + sw * 0.4, ay = cy + oy;
      const bx = cx + dir * dx + sw, by = cy + dy;
      const n = 14;
      for (let k = 0; k <= n; k++) {
        const p = k / n;
        const lx = ax + (bx - ax) * p;
        const ly = ay + (by - ay) * p + Math.sin(p * Math.PI) * 1.4;
        put(buf, lx, ly, 1);
        if (p > 0.2 && p < 0.72) {
          put(buf, lx, ly + 1, dark ? 1 : ((k & 1) ? 2 : 1));
        }
      }
    }
  }

  function drawBorder() {
    for (let y = Y0 - 3; y <= Y0 + H + 2; y++) {
      for (let x = X0 - 3; x <= X0 + W + 2; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 6 && mask[(y + dy) * S + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
  }

  const motes = [[50, 56, 0.0], [79, 73, 1.8], [99, 49, 3.2], [72, 101, 4.5], [44, 92, 2.6]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    const sw = Math.sin(t) * 3.2;
    buf.set(baseGrove);

    // Subtle slanting komorebi sunlight shafts brightening the misty air
    const shift = Math.sin(t * 2) * 2.2;
    for (let y = Y0 + 4; y < 114; y++) {
      const c1 = Math.round(52 + shift + (y - Y0) * 0.34);
      const c2 = Math.round(88 - shift * 0.7 + (y - Y0) * 0.34);
      for (let dx = -6; dx <= 6; dx++) {
        if (((y + dx) & 1) === 0 && Math.abs(dx) < 6) {
          put(buf, c1 + dx, y, 2);
          if (Math.abs(dx) < 5) put(buf, c2 + dx, y, 2);
        }
      }
    }

    // Swaying pointed bamboo leaf sprays
    leafSpray(28, 41, 1, sw, false);
    leafSpray(26, 68, 1, sw * 0.8, true);
    leafSpray(65, 32, 1, sw, false);
    leafSpray(62, 57, -1, sw * 0.7, true);
    leafSpray(111, 39, -1, sw * 0.9, false);
    leafSpray(109, 66, -1, sw * 0.8, false);
    leafSpray(128, 48, -1, sw * 0.6, true);

    // Soft floating komorebi light motes
    for (const [mx, my, ph] of motes) {
      const v = Math.sin(t * 2 + ph);
      if (v > 0.25) {
        const dx = Math.sin(t + ph) * 3.2, dy = Math.cos(t + ph) * 2.5;
        oval(buf, mx + dx, my + dy, 2.2, 2.2, 1);
        put(buf, mx + dx, my + dy, 2);
      }
    }

    drawBorder();
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_bamboo_grove_mono;
}
]);
