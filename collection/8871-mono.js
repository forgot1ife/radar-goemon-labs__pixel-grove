window.pixelBatch("8871-mono",[
function(){
const equip_leather_armor_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && xi < S - 3 && yi > 2 && yi < S - 3) buf[yi * S + xi] = c;
  }

  function commit(edgeR, col = 1) {
    const r = Math.ceil(edgeR), r2 = edgeR * edgeR + 0.25;
    const hit = [];
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) if (mask[row + x]) hit.push(row + x);
    }
    if (edgeR > 0) {
      for (let k = 0; k < hit.length; k++) {
        const idx = hit[k];
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - S] && mask[idx + S]) continue;
        const x = idx % S, y = (idx / S) | 0;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx > 2 && nx < S - 3 && ny > 2 && ny < S - 3 && !mask[ny * S + nx]) {
              buf[ny * S + nx] = col;
            }
          }
        }
      }
    }
    for (let k = 0; k < hit.length; k++) {
      const idx = hit[k];
      buf[idx] = mask[idx];
      mask[idx] = 0;
    }
  }

  function insidePoly(pts, x, y) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }

  function mPoly(pts, fn) {
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of pts) {
      if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0];
      if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1];
    }
    xa = Math.max(4, Math.floor(xa)); xb = Math.min(S - 5, Math.ceil(xb));
    ya = Math.max(4, Math.floor(ya)); yb = Math.min(S - 5, Math.ceil(yb));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (insidePoly(pts, x, y)) {
          const c = typeof fn === 'function' ? fn(x, y) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function mEllipse(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === 'function' ? fn(x, y, u, v) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function mRect(x0, y0, w, h, rx, fn) {
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x0 + w));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y0 + h));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const cx = clamp(x, x0 + rx, x0 + w - rx);
        const cy = clamp(y, y0 + rx, y0 + h - rx);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rx * rx + 0.1) {
          const c = typeof fn === 'function' ? fn(x, y, (x - x0) / w, (y - y0) / h) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function starSpark(cx, cy, r) {
    if (r < 2) return;
    const ix = Math.round(cx), iy = Math.round(cy), ir = Math.round(r);
    for (let d = -ir - 1; d <= ir + 1; d++) {
      put(ix + d, iy - 1, 1); put(ix + d, iy + 1, 1);
      put(ix - 1, iy + d, 1); put(ix + 1, iy + d, 1);
    }
    put(ix - ir - 2, iy, 1); put(ix + ir + 2, iy, 1);
    put(ix, iy - ir - 2, 1); put(ix, iy + ir + 2, 1);
    for (let d = -ir; d <= ir; d++) {
      put(ix + d, iy, 2); put(ix, iy + d, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 2.5);
    const cx = 78;

    buf.fill(0);

    // Back dark collar hole recess
    mEllipse(cx, 35 + dy, 22, 12, (x, y, u, v) => (v > 0.2 ? 1 : bayer(x, y) < 0.85 ? 1 : 2));
    commit(2.4, 1);

    // Hanging pleated leather tasset skirt tabs below waist
    const tassets = [
      [cx - 32, 102 + dy, 19, 25, -0.06],
      [cx - 10, 104 + dy, 20, 26, 0.0],
      [cx + 12, 104 + dy, 20, 26, 0.0],
      [cx + 32, 102 + dy, 19, 25, 0.06]
    ];
    for (let k = 0; k < tassets.length; k++) {
      const [tx, ty, tw, th, skew] = tassets[k];
      const hw = tw / 2;
      mPoly([
        [tx - hw, ty], [tx + hw, ty],
        [tx + hw + skew * 22, ty + th], [tx - hw + skew * 22, ty + th]
      ], (x, y) => {
        const u = (x - tx) / hw;
        const v = (y - ty) / th;
        if (v < 0.14) return 1;
        // Stitched dashed edge border on leather panels
        if ((Math.abs(u) > 0.72 || v > 0.82) && ((x + y) % 4 === 0)) return 1;
        const sh = clamp(0.32 + u * 0.22 + v * 0.28 + (k >= 2 ? 0.14 : 0), 0.15, 0.86);
        return bayer(x, y) < sh ? 1 : 2;
      });
      commit(2.2, 1);
    }

    // Core tanned-leather chest cuirass
    const torso = [
      [cx - 34, 34 + dy], [cx - 18, 28 + dy], [cx - 12, 36 + dy],
      [cx, 40 + dy], [cx + 12, 36 + dy], [cx + 18, 28 + dy], [cx + 34, 34 + dy],
      [cx + 37, 68 + dy], [cx + 33, 102 + dy], [cx - 33, 102 + dy], [cx - 37, 68 + dy]
    ];
    mPoly(torso, (x, y) => {
      const u = (x - cx) / 36;
      const v = (y - (32 + dy)) / 70;
      // Layered horizontal cuirass plate seams
      const seam1 = Math.abs(v - 0.34 - Math.abs(u) * -0.05) < 0.025;
      const seam2 = Math.abs(v - 0.61 - Math.abs(u) * -0.04) < 0.025;
      if (seam1 || seam2) return 1;
      // Stitched line ticks just above seams
      if ((Math.abs(v - 0.30) < 0.015 || Math.abs(v - 0.57) < 0.015) && (x % 5 < 2)) return 1;
      // Center vertical leather lacing / seam
      if (Math.abs(u) < 0.04 && v > 0.12 && v < 0.82) return 1;
      // Crisp bright edge highlight along upper-left chest plate
      if (u < -0.25 && v > 0.16 && v < 0.28) return 2;
      // Rich woodcut cross-hatch shading on leather curves
      const sh = clamp(0.24 + u * 0.34 + v * 0.22 + Math.max(0, Math.abs(u) - 0.5) * 0.38, 0.08, 0.85);
      if (u > 0.3 && ((x + y) % 5 === 0)) return 1;
      return bayer(x, y) < sh ? 1 : 2;
    });
    commit(2.6, 1);

    // Diagonal leather baldric strap across chest with brass studs
    mPoly([
      [cx - 26, 36 + dy], [cx - 17, 36 + dy],
      [cx + 28, 92 + dy], [cx + 19, 96 + dy]
    ], (x, y) => {
      const d = (x - (cx - 22)) + (y - (36 + dy));
      if (Math.abs((x - cx) * 1.15 - (y - (66 + dy))) < 1.3) return 2;
      if ((Math.round(d) % 16) < 3) return 2;
      return bayer(x, y) < 0.68 ? 1 : 2;
    });
    commit(2.1, 1);

    // Rounded layered leather shoulder pauldrons with brass rivets
    for (const side of [-1, 1]) {
      const px = cx + side * 41, py = 54 + dy;
      mEllipse(px, py, 19.5, 22.0, (x, y, u, v) => {
        // Layered overlapping shoulder strap ridge
        if (Math.abs(v - 0.05) < 0.09) return 1;
        if (Math.abs(v - 0.45) < 0.08) return 1;
        if (side === -1 && u < 0.1 && v < -0.15) return 2;
        if (side === 1 && u < -0.25 && v < -0.2) return 2;
        const sh = clamp(0.26 + (side === 1 ? 0.18 : 0) + u * 0.28 + v * 0.34, 0.06, 0.86);
        if (v > 0.15 && ((x - y * side) % 4 === 0)) return 1;
        return bayer(x, y) < sh ? 1 : 2;
      });
      // Brass pauldron rivet dots
      for (const ryOff of [-9, 9]) {
        mEllipse(px + side * 5, py + ryOff, 2.4, 2.4, 2);
      }
      commit(2.6, 1);
    }

    // Thick horizontal waist belt
    mRect(cx - 35, 92 + dy, 70, 12, 3, (x, y, u, v) => {
      if (v < 0.22 && u < 0.65) return 2;
      if (v > 0.78) return 1;
      return bayer(x, y) < 0.56 + u * 0.22 ? 1 : 2;
    });
    commit(2.3, 1);

    // Prominent square gleaming brass belt buckle
    mRect(cx - 10, 90 + dy, 20, 16, 2, (x, y, u, v) => {
      if (u > 0.24 && u < 0.76 && v > 0.24 && v < 0.76) {
        return Math.abs(u - 0.5) < 0.08 && v < 0.6 ? 2 : 1;
      }
      return (u < 0.45 || v < 0.3) ? 2 : bayer(x, y) < 0.45 ? 1 : 2;
    });
    commit(2.0, 1);

    // Upper chest strap stud/buckle flashing in sync with belt buckle
    mEllipse(cx - 10, 52 + dy, 4.5, 4.5, (x, y, u, v) => (u < 0.2 && v < 0.2 ? 2 : 1));
    commit(1.6, 1);

    // Sparkle glints alternating between chest stud and brass waist buckle
    if (f >= 6 && f < 18) {
      const p = Math.sin(((f - 6) / 12) * Math.PI);
      starSpark(cx + 6, 94 + dy, Math.round(2 + p * 5.5));
    }
    if (f >= 28 && f < 40) {
      const p = Math.sin(((f - 28) / 12) * Math.PI);
      starSpark(cx - 12, 50 + dy, Math.round(2 + p * 4.5));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_leather_armor_mono;
},
function(){
const equip_steel_helm_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && xi < S - 3 && yi > 2 && yi < S - 3) buf[yi * S + xi] = c;
  }

  function commit(edgeR, col = 1) {
    const r = Math.ceil(edgeR), r2 = edgeR * edgeR + 0.25;
    const hit = [];
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) if (mask[row + x]) hit.push(row + x);
    }
    if (edgeR > 0) {
      for (let k = 0; k < hit.length; k++) {
        const idx = hit[k];
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - S] && mask[idx + S]) continue;
        const x = idx % S, y = (idx / S) | 0;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx > 2 && nx < S - 3 && ny > 2 && ny < S - 3 && !mask[ny * S + nx]) {
              buf[ny * S + nx] = col;
            }
          }
        }
      }
    }
    for (let k = 0; k < hit.length; k++) {
      const idx = hit[k];
      buf[idx] = mask[idx];
      mask[idx] = 0;
    }
  }

  function insidePoly(pts, x, y) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }

  function mPoly(pts, fn) {
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of pts) {
      if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0];
      if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1];
    }
    xa = Math.max(4, Math.floor(xa)); xb = Math.min(S - 5, Math.ceil(xb));
    ya = Math.max(4, Math.floor(ya)); yb = Math.min(S - 5, Math.ceil(yb));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (insidePoly(pts, x, y)) {
          const c = typeof fn === 'function' ? fn(x, y) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function mEllipse(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === 'function' ? fn(x, y, u, v) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function starSpark(cx, cy, r) {
    if (r < 2) return;
    const ix = Math.round(cx), iy = Math.round(cy), ir = Math.round(r);
    for (let d = -ir - 1; d <= ir + 1; d++) {
      put(ix + d, iy - 1, 1); put(ix + d, iy + 1, 1);
      put(ix - 1, iy + d, 1); put(ix + 1, iy + d, 1);
    }
    put(ix - ir - 2, iy, 1); put(ix + ir + 2, iy, 1);
    put(ix, iy - ir - 2, 1); put(ix, iy + ir + 2, 1);
    for (let d = -ir; d <= ir; d++) {
      put(ix + d, iy, 2); put(ix, iy + d, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 2.0);
    const cx = 78;
    // Moving curved white specular band gliding smoothly left -> right across steel dome
    const sheenU = f < 34 ? -1.1 + (f / 34) * 2.2 : 99;

    buf.fill(0);

    // Dark hollow neck/face interior opening visible beneath helmet dome
    mPoly([
      [cx - 39, 76 + dy], [cx + 39, 76 + dy],
      [cx + 35, 118 + dy], [cx - 35, 118 + dy]
    ], (x, y) => {
      const v = (y - (76 + dy)) / 42;
      if (v > 0.72) return bayer(x, y) < 0.78 ? 1 : 2;
      return 1;
    });
    commit(2.2, 1);

    // Rounded medieval domed steel skull bowl (lower rim flares outward)
    const bowl = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + (i / 24) * Math.PI;
      const rx = 44 + (Math.sin(a) > -0.2 ? 3 : 0);
      bowl.push([cx + Math.cos(a) * rx, 82 + dy + Math.sin(a) * 53]);
    }
    bowl.push([cx + 46, 86 + dy]);
    bowl.push([cx - 46, 86 + dy]);

    mPoly(bowl, (x, y) => {
      const u = (x - cx) / 45;
      const v = (y - (82 + dy)) / 53; // -1 at crown .. 0 at brow
      // Thick lower steel brow band trim
      if (v > -0.14) {
        if (v < -0.11) return 1;
        // Moving white sheen crossing brow trim
        if (Math.abs(u - sheenU) < 0.22) return 2;
        const bSh = clamp(0.26 + (u + 0.3) * 0.42, 0.1, 0.85);
        return bayer(x, y) < bSh ? 1 : 2;
      }

      // Smooth gliding highlight streak sweeping across curved steel dome
      if (Math.abs(u - sheenU - v * 0.28) < 0.18 && Math.abs(u) < 0.86) return 2;

      // Center vertical reinforced iron ridge band
      if (Math.abs(u) < 0.10) {
        if (Math.abs(u) > 0.08) return 1;
        // Highlight on left bevel of ridge, darker right bevel
        return u < 0 ? 2 : (bayer(x, y) < 0.56 ? 1 : 2);
      }

      // Static left-side crisp polished specular band
      if (u > -0.62 && u < -0.34 && v < -0.26) return 2;

      // Shaded right half rendered with engraved curved woodcut hatching + Bayer steel gradient
      const sh = clamp(0.14 + Math.max(0, u + 0.08) * 0.62 + Math.max(0, -v - 0.82) * 0.35 + (u > 0.4 ? (u - 0.4) * 0.4 : 0), 0.02, 0.88);
      if (u > 0.28 && ((Math.round((x - cx) * 0.7 + (y - dy) * 0.5)) & 3) === 0) return 1;
      return bayer(x, y) < sh ? 1 : 2;
    });
    commit(2.8, 1);

    // Rounded cheek guards flaring down left & right sides
    for (const side of [-1, 1]) {
      const cg = [
        [cx + side * 46, 82 + dy],
        [cx + side * 48, 118 + dy],
        [cx + side * 26, 126 + dy],
        [cx + side * 21, 99 + dy],
        [cx + side * 25, 84 + dy]
      ];
      mPoly(cg, (x, y) => {
        const u = ((x - cx) * side - 22) / 26;
        const v = (y - (84 + dy)) / 42;
        if (u < 0.18 || v > 0.86) return 1; // thick cheek guard rim
        if (side === -1 && u > 0.3 && u < 0.62 && v < 0.72) return 2;
        const sh = clamp(0.28 + (side === 1 ? 0.32 : 0.08) + v * 0.26, 0.12, 0.88);
        if (side === 1 && ((x + y) & 3) === 0) return 1;
        return bayer(x, y) < sh ? 1 : 2;
      });
      commit(2.6, 1);
    }

    // Prominent vertical nasal guard bar descending across face center
    mPoly([
      [cx - 6.5, 76 + dy], [cx + 6.5, 76 + dy],
      [cx + 8.0, 120 + dy], [cx, 124 + dy], [cx - 8.0, 120 + dy]
    ], (x, y) => {
      const u = (x - cx) / 7.5;
      if (Math.abs(u) < 0.15) return 1;
      if (u < 0) return bayer(x, y) < 0.12 ? 1 : 2;
      return bayer(x, y) < 0.56 ? 1 : 2;
    });
    commit(2.4, 1);

    // Rivet studs lining the brow band & center ridge
    for (const rx of [-36, -18, 18, 36]) {
      mEllipse(cx + rx, 81 + dy, 2.4, 2.4, 2);
    }
    for (const ry of [44, 58, 72]) {
      mEllipse(cx, ry + dy, 2.2, 2.2, 2);
    }
    commit(1.2, 1);

    // Decorative finial brass spike knob on crown apex
    mEllipse(cx, 25 + dy, 5.5, 5.5, (x, y, u, v) => (u < 0 && v < 0 ? 2 : bayer(x, y) < 0.48 ? 1 : 2));
    commit(2.1, 1);

    // Crisp sparkle bursts as white highlight passes crown & cheek edge
    if (f >= 12 && f < 24) {
      const p = Math.sin(((f - 12) / 12) * Math.PI);
      starSpark(cx - 19, 44 + dy, Math.round(2 + p * 6));
    }
    if (f >= 28 && f < 40) {
      const p = Math.sin(((f - 28) / 12) * Math.PI);
      starSpark(cx + 28, 78 + dy, Math.round(2 + p * 4));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_steel_helm_mono;
},
function(){
const equip_mage_hat_blue_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const mask = new Uint8Array(N);
  const hit = new Int32Array(N);
  let mx0 = S, my0 = S, mx1 = -1, my1 = -1;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function mark(x, y, c) {
    mask[y * S + x] = c;
    if (x < mx0) mx0 = x; if (x > mx1) mx1 = x;
    if (y < my0) my0 = y; if (y > my1) my1 = y;
  }

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && xi < S - 3 && yi > 2 && yi < S - 3) buf[yi * S + xi] = c;
  }

  function commit(edgeR, col = 1) {
    if (mx1 < mx0) return;
    const r = Math.ceil(edgeR), r2 = edgeR * edgeR + 0.25;
    let count = 0;
    for (let y = my0; y <= my1; y++) {
      const row = y * S;
      for (let x = mx0; x <= mx1; x++) if (mask[row + x]) hit[count++] = row + x;
    }
    if (edgeR > 0) {
      for (let k = 0; k < count; k++) {
        const idx = hit[k];
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - S] && mask[idx + S]) continue;
        const x = idx % S, y = (idx / S) | 0;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx > 2 && nx < S - 3 && ny > 2 && ny < S - 3 && !mask[ny * S + nx]) {
              buf[ny * S + nx] = col;
            }
          }
        }
      }
    }
    for (let k = 0; k < count; k++) {
      const idx = hit[k];
      buf[idx] = mask[idx];
      mask[idx] = 0;
    }
    mx0 = S; my0 = S; mx1 = -1; my1 = -1;
  }

  function mPoly(pts, fn) {
    let ya = S, yb = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < ya) ya = pts[i][1]; if (pts[i][1] > yb) yb = pts[i][1];
    }
    ya = Math.max(4, Math.floor(ya)); yb = Math.min(S - 5, Math.ceil(yb));
    const xs = [], n = pts.length;
    for (let y = ya; y <= yb; y++) {
      xs.length = 0;
      const sy = y + 0.01;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > sy) !== (yj > sy)) xs.push(xi + (sy - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(4, Math.ceil(xs[k]));
        const xb = Math.min(S - 5, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = typeof fn === 'function' ? fn(x, y) : fn;
          if (c) mark(x, y, c);
        }
      }
    }
  }

  function mEllipse(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx)), x1 = Math.min(S - 5, Math.ceil(cx + rx));
    const y0 = Math.max(4, Math.floor(cy - ry)), y1 = Math.min(S - 5, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry, v2 = v * v;
      if (v2 > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v2 <= 1) {
          const c = typeof fn === 'function' ? fn(x, y, u, v) : fn;
          if (c) mark(x, y, c);
        }
      }
    }
  }

  function drawStar5(cx, cy, ro, ri, rot) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = rot + (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 === 0 ? ro : ri;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    mPoly(pts, (x, y) => {
      if (y < cy + 1 && x < cx + 2) return 2;
      return bayer(x, y) < 0.25 ? 1 : 2;
    });
    commit(2.0, 1);
  }

  function starSpark(cx, cy, r) {
    if (r < 2) return;
    const ix = Math.round(cx), iy = Math.round(cy), ir = Math.round(r);
    for (let d = -ir - 1; d <= ir + 1; d++) {
      put(ix + d, iy - 1, 1); put(ix + d, iy + 1, 1);
      put(ix - 1, iy + d, 1); put(ix + 1, iy + d, 1);
    }
    put(ix - ir - 2, iy, 1); put(ix + ir + 2, iy, 1);
    put(ix, iy - ir - 2, 1); put(ix, iy + ir + 2, 1);
    for (let d = -ir; d <= ir; d++) {
      put(ix + d, iy, 2); put(ix, iy + d, 2);
    }
  }

  const cx = 75, brimY = 109;

  // Pre-bake static wide curved wizard brim
  buf.fill(0);
  mEllipse(cx + 2, brimY + 2, 57, 22, (x, y, u, v) => {
    if (v > 0.34) return ((x + y) & 3) === 0 ? 1 : (bayer(x, y) < 0.8 + (v - 0.34) * 0.3 ? 1 : 2);
    if (u < -0.25 && v > -0.15 && v < 0.35) return bayer(x, y) < 0.14 ? 1 : 2;
    const sh = clamp(0.38 + u * 0.28 + Math.max(0, v) * 0.32, 0.2, 0.86);
    if (((x - y) % 5 === 0) && v > -0.2) return 1;
    return bayer(x, y) < sh ? 1 : 2;
  });
  commit(2.7, 1);
  for (let i = -24; i <= 24; i++) {
    const a = (i / 24) * 1.15 + Math.PI * 0.5;
    const bx = cx + 2 + Math.cos(a) * 53;
    const by = brimY + 1 + Math.sin(a) * 18;
    if (by < brimY + 14) { put(bx, by, 2); put(bx, by - 1, 2); }
  }
  const brimIdx = [], brimCol = [];
  for (let i = 0; i < N; i++) if (buf[i]) { brimIdx.push(i); brimCol.push(buf[i]); }
  const bI = Int32Array.from(brimIdx), bC = Uint8Array.from(brimCol);

  // Pre-bake static gold sash band + star buckle
  buf.fill(0);
  const band = [];
  for (let i = -14; i <= 14; i++) {
    const u = i / 14;
    band.push([cx - 3 + u * 31, brimY - 12 + (1 - u * u) * 7]);
  }
  for (let i = 14; i >= -14; i--) {
    const u = i / 14;
    band.push([cx - 3 + u * 32, brimY + 1 + (1 - u * u) * 8]);
  }
  mPoly(band, (x, y) => {
    const u = (x - (cx - 3)) / 31;
    if (y < brimY - 9 + (1 - u * u) * 7) return 2;
    if (((Math.round(x * 0.4 + y * 0.4)) % 5) === 0) return 1;
    return bayer(x, y) < 0.22 + Math.max(0, u) * 0.4 ? 1 : 2;
  });
  commit(2.2, 1);
  drawStar5(cx - 2, brimY + 1, 13.5, 5.8, 0);
  const bandIdx = [], bandCol = [];
  for (let i = 0; i < N; i++) if (buf[i]) { bandIdx.push(i); bandCol.push(buf[i]); }
  const sI = Int32Array.from(bandIdx), sC = Uint8Array.from(bandCol);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 2.5);
    const sway = Math.sin(ph) * 6.5;
    const off = dy * S;

    buf.fill(0);

    // Pre-baked brim
    for (let k = 0; k < bI.length; k++) {
      const dst = bI[k] + off;
      if (dst >= 0 && dst < N) buf[dst] = bC[k];
    }

    // Dynamic swaying drooping cloth cone
    const steps = 28;
    const leftPts = [], rightPts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const t2 = t * t;
      const bend = t2 * 30 + t2 * t * (16 + sway);
      const midX = cx - 4 + bend * 0.9;
      const droop = t > 0.62 ? (t - 0.62) * (t - 0.62) * 194 : 0;
      const midY = brimY + dy - 4 - t * 88 + droop + sway * 0.32 * t;
      const hw = 32 * (1 - t * 0.93) + 2;
      leftPts.push([midX - hw * (1 - t * 0.4), midY - hw * t * 0.28]);
      rightPts.push([midX + hw * (1 - t * 0.4), midY + hw * t * 0.28]);
    }
    const cone = leftPts.concat(rightPts.reverse());
    const baseTop = brimY + dy - 4;
    mPoly(cone, (x, y) => {
      const t = clamp((baseTop - y) / 88, 0, 1);
      const t2 = t * t;
      const midX = cx - 4 + (t2 * 30 + t2 * t * (16 + sway)) * 0.9;
      const u = (x - midX) / Math.max(4, 32 * (1 - t));
      const crease = Math.sin((y - brimY - dy) * 0.14 + u * 2.1);
      if (crease > 0.88 && t > 0.18 && t < 0.78 && u > -0.4) return 1;
      if (u < -0.46 && t < 0.82) return bayer(x, y) < 0.12 ? 1 : 2;
      const sh = clamp(0.32 + u * 0.42 + (t > 0.6 ? 0.14 : 0), 0.14, 0.86);
      if (u > 0.18 && ((x + y) & 3) === 0) return 1;
      return bayer(x, y) < sh ? 1 : 2;
    });
    commit(2.7, 1);

    // Pre-baked sash band + 5-point star buckle
    for (let k = 0; k < sI.length; k++) {
      const dst = sI[k] + off;
      if (dst >= 0 && dst < N) buf[dst] = sC[k];
    }

    put(cx + 12, brimY + dy - 34, 2); put(cx + 11, brimY + dy - 34, 2); put(cx + 12, brimY + dy - 35, 2);
    put(cx - 12, brimY + dy - 22, 2); put(cx - 11, brimY + dy - 22, 2);

    if (f >= 8 && f < 20) {
      const p = Math.sin(((f - 8) / 12) * Math.PI);
      starSpark(cx - 2, brimY + dy - 2, Math.round(2 + p * 6));
    }
    if (f >= 28 && f < 40) {
      const p = Math.sin(((f - 28) / 12) * Math.PI);
      starSpark(cx + 42 + sway * 0.85, brimY + dy - 62 + sway * 0.3, Math.round(2 + p * 4.5));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_mage_hat_blue_mono;
},
function(){
const equip_travel_boots_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function commit(edgeR, col = 1) {
    const r = Math.ceil(edgeR), r2 = edgeR * edgeR + 0.25;
    const hit = [];
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) if (mask[row + x]) hit.push(row + x);
    }
    if (edgeR > 0) {
      for (let k = 0; k < hit.length; k++) {
        const idx = hit[k];
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - S] && mask[idx + S]) continue;
        const x = idx % S, y = (idx / S) | 0;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx > 2 && nx < S - 3 && ny > 2 && ny < S - 3 && !mask[ny * S + nx]) {
              buf[ny * S + nx] = col;
            }
          }
        }
      }
    }
    for (let k = 0; k < hit.length; k++) {
      const idx = hit[k];
      buf[idx] = mask[idx];
      mask[idx] = 0;
    }
  }

  function insidePoly(pts, x, y) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }

  function mPoly(pts, fn) {
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of pts) {
      if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0];
      if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1];
    }
    xa = Math.max(4, Math.floor(xa)); xb = Math.min(S - 5, Math.ceil(xb));
    ya = Math.max(4, Math.floor(ya)); yb = Math.min(S - 5, Math.ceil(yb));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (insidePoly(pts, x, y)) {
          const c = typeof fn === 'function' ? fn(x, y) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function mEllipse(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === 'function' ? fn(x, y, u, v) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function mRect(x0, y0, w, h, rx, fn) {
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x0 + w));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y0 + h));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const cx = clamp(x, x0 + rx, x0 + w - rx);
        const cy = clamp(y, y0 + rx, y0 + h - rx);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rx * rx + 0.1) {
          const c = typeof fn === 'function' ? fn(x, y, (x - x0) / w, (y - y0) / h) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function drawBoot(ox, oy, shadeBias) {
    // Dark hollow top opening inside folded leather cuff
    mEllipse(ox + 21, oy + 7, 19, 6.5, 1);
    commit(2.0, 1);

    // Boot lower shaft & curved rounded toe box (facing lower-right)
    const body = [
      [ox + 2, oy + 20], [ox + 40, oy + 20],
      [ox + 41, oy + 52],
      [ox + 59, oy + 58], [ox + 68, oy + 68],
      [ox + 67, oy + 80], [ox + 2, oy + 80]
    ];
    mPoly(body, (x, y) => {
      const lx = x - ox, ly = y - oy;
      // Curved ankle leather crease folds
      if (ly > 44 && ly < 58 && lx > 10 && lx < 42 && (Math.abs(ly - 49 - lx * 0.1) < 1.2 || Math.abs(ly - 55 + lx * 0.08) < 1.2)) return 1;
      // Scuffed leather bright highlight on rounded toe dome
      if (lx > 42 && lx < 58 && ly > 60 && ly < 69) return bayer(x, y) < 0.08 + shadeBias * 0.12 ? 1 : 2;
      // Vertical sunlit shaft edge highlight
      if (lx < 16 && ly < 65) return bayer(x, y) < 0.18 + shadeBias * 0.12 ? 1 : 2;
      const sh = clamp(0.28 + shadeBias + (lx / 68) * 0.34 + (ly > 64 ? 0.15 : 0), 0.12, 0.88);
      if (lx > 22 && ((x + y) % 5 === 0)) return 1;
      return bayer(x, y) < sh ? 1 : 2;
    });
    commit(2.5, 1);

    // Thick sturdy lugged sole with carved tread notches
    mRect(ox + 1, oy + 76, 68, 12, 2.5, (x, y, u, v) => {
      // Tread grooves along bottom rim
      if (v > 0.65 && ((x - ox) % 8 < 3)) return 2;
      if (v < 0.22 && u < 0.6) return bayer(x, y) < 0.45 ? 1 : 2;
      return 1;
    });
    // Heel step notch under arch
    mRect(ox + 1, oy + 85, 22, 4, 1, 1);
    commit(2.0, 1);

    // Turned-down thick leather cuff collar with dashed stitching
    mPoly([
      [ox - 1, oy + 5], [ox + 44, oy + 5],
      [ox + 43, oy + 24], [ox, oy + 24]
    ], (x, y) => {
      const u = (x - ox) / 44;
      const v = (y - (oy + 5)) / 19;
      if (v > 0.78 && ((x - ox) % 5 < 2)) return 1;
      if (u < 0.24 && v < 0.62) return bayer(x, y) < 0.15 + shadeBias * 0.12 ? 1 : 2;
      const sh = clamp(0.22 + shadeBias + u * 0.36 + v * 0.18, 0.1, 0.84);
      if (u > 0.4 && ((x - y) % 4 === 0)) return 1;
      return bayer(x, y) < sh ? 1 : 2;
    });
    commit(2.4, 1);

    // Side leather ankle strap + gleaming brass buckle
    mRect(ox + 2, oy + 56, 39, 8, 2, (x, y, u, v) => (v < 0.28 && u < 0.5 ? 2 : 1));
    commit(1.8, 1);
    mRect(ox + 27, oy + 54, 12, 12, 2, (x, y, u, v) => {
      if (u > 0.28 && u < 0.72 && v > 0.28 && v < 0.72) return 1;
      return 2;
    });
    commit(1.8, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    // Playful alternating stepping bounce between back boot and front boot
    const hopBack = Math.round(Math.max(0, Math.sin(ph * 2 + Math.PI)) * 7);
    const hopFront = Math.round(Math.max(0, Math.sin(ph * 2)) * 7);

    buf.fill(0);

    // Back boot (slightly higher & to the right)
    drawBoot(66, 26 - hopBack, 0.16);
    // Front boot (closer, slightly lower & left)
    drawBoot(22, 46 - hopFront, 0.0);

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_travel_boots_mono;
},
function(){
const equip_silver_ring_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && xi < S - 3 && yi > 2 && yi < S - 3) buf[yi * S + xi] = c;
  }

  function commit(edgeR, col = 1) {
    const r = Math.ceil(edgeR), r2 = edgeR * edgeR + 0.25;
    const hit = [];
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) if (mask[row + x]) hit.push(row + x);
    }
    if (edgeR > 0) {
      for (let k = 0; k < hit.length; k++) {
        const idx = hit[k];
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - S] && mask[idx + S]) continue;
        const x = idx % S, y = (idx / S) | 0;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx > 2 && nx < S - 3 && ny > 2 && ny < S - 3 && !mask[ny * S + nx]) {
              buf[ny * S + nx] = col;
            }
          }
        }
      }
    }
    for (let k = 0; k < hit.length; k++) {
      const idx = hit[k];
      buf[idx] = mask[idx];
      mask[idx] = 0;
    }
  }

  function insidePoly(pts, x, y) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }

  function mPoly(pts, fn) {
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of pts) {
      if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0];
      if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1];
    }
    xa = Math.max(4, Math.floor(xa)); xb = Math.min(S - 5, Math.ceil(xb));
    ya = Math.max(4, Math.floor(ya)); yb = Math.min(S - 5, Math.ceil(yb));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (insidePoly(pts, x, y)) {
          const c = typeof fn === 'function' ? fn(x, y) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function mEllipse(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === 'function' ? fn(x, y, u, v) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function starSpark(cx, cy, r) {
    if (r < 2) return;
    const ix = Math.round(cx), iy = Math.round(cy), ir = Math.round(r);
    for (let d = -ir - 1; d <= ir + 1; d++) {
      put(ix + d, iy - 1, 1); put(ix + d, iy + 1, 1);
      put(ix - 1, iy + d, 1); put(ix + 1, iy + d, 1);
    }
    put(ix - ir - 2, iy, 1); put(ix + ir + 2, iy, 1);
    put(ix, iy - ir - 2, 1); put(ix, iy + ir + 2, 1);
    for (let d = -ir; d <= ir; d++) {
      put(ix + d, iy, 2); put(ix, iy + d, 2);
    }
    if (ir >= 5) {
      put(ix - 1, iy - 1, 2); put(ix + 1, iy - 1, 2);
      put(ix - 1, iy + 1, 2); put(ix + 1, iy + 1, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 2.5);
    const cx = 78, cy = 88 + dy;
    const sheenAng = (f / 48) * Math.PI * 2 - Math.PI;

    buf.fill(0);

    // Thick 3D silver ring shank (inner hole stays transparent!)
    const outRX = 46, outRY = 46;
    const inRX = 27, inRY = 27;
    for (let y = Math.floor(cy - outRY - 2); y <= Math.ceil(cy + outRY + 2); y++) {
      for (let x = Math.floor(cx - outRX - 2); x <= Math.ceil(cx + outRX + 2); x++) {
        // Outer ellipse
        const uo = (x - cx) / outRX, vo = (y - cy) / outRY;
        const do2 = uo * uo + vo * vo;
        if (do2 > 1.0) continue;
        // Inner transparent bore ellipse shifted slightly up to reveal inner thickness
        const ui = (x - cx) / inRX, vi = (y - (cy - 4)) / inRY;
        const di2 = ui * ui + vi * vi;
        if (di2 < 1.0) continue;

        const ang = Math.atan2(vo, uo);
        // Inner dark bore wall shadow ring around the transparent hole
        if (di2 < 1.48 && vi > -0.25) {
          if (Math.abs(Math.sin(ang - sheenAng)) > 0.94 && vi < 0.4) {
            mask[y * S + x] = 2;
          } else {
            mask[y * S + x] = ((x + y) & 3) === 0 ? 1 : (bayer(x, y) < 0.72 + Math.max(0, vi) * 0.22 ? 1 : 2);
          }
          continue;
        }
        // Polished metallic silver ring band shading with bright moving gleam
        const aDiff = Math.abs(Math.atan2(Math.sin(ang - sheenAng), Math.cos(ang - sheenAng)));
        if (aDiff < 0.24) {
          mask[y * S + x] = 2;
          continue;
        }
        // Classic curved silver specular ribbon along left-upper bevel
        if (uo < 0.05 && vo < 0.25 && do2 > 0.56 && do2 < 0.86) {
          mask[y * S + x] = 2;
          continue;
        }
        // Thicker solid bottom weighted shadow & engraved woodcut lines
        const sh = clamp(0.18 + Math.max(0, uo + 0.15) * 0.44 + Math.max(0, vo + 0.15) * 0.48, 0.04, 0.85);
        if (vo > 0.35 && ((x - y) & 3) === 0) mask[y * S + x] = 1;
        else mask[y * S + x] = bayer(x, y) < sh ? 1 : 2;
      }
    }
    commit(2.7, 1);

    // Ornate crown mounting prongs cradling the central gem
    const gy = 39 + dy;
    mPoly([
      [cx - 19, gy + 12], [cx + 19, gy + 12],
      [cx + 14, gy + 2], [cx - 14, gy + 2]
    ], (x, y) => (x < cx ? 2 : bayer(x, y) < 0.56 ? 1 : 2));
    commit(2.1, 1);

    // Faceted lozenge/diamond crystal gemstone sitting atop the ring
    const gemPts = [
      [cx, gy - 19],
      [cx + 17, gy - 4],
      [cx + 11, gy + 11],
      [cx - 11, gy + 11],
      [cx - 17, gy - 4]
    ];
    mPoly(gemPts, (x, y) => {
      const lx = x - cx, ly = y - gy;
      // Bright inner diamond table facet
      if (Math.abs(lx) < 7 && ly > -8 && ly < 4) return 2;
      // Upper-left sunlit pure white facet
      if (lx < -1 && ly < -2) return 2;
      // Right-lower shaded crystal facet with engraved lines
      if (lx > 2 && ly > -2) {
        if ((x + y) % 4 === 0) return 1;
        return bayer(x, y) < 0.65 ? 1 : 2;
      }
      return bayer(x, y) < 0.32 ? 1 : 2;
    });
    commit(2.5, 1);

    // Crisp prong claws hugging left & right corners of gemstone
    for (const side of [-1, 1]) {
      mEllipse(cx + side * 14, gy + 1, 3.5, 5.2, (x, y, u, v) => (u * side < 0 ? 2 : 1));
    }
    commit(1.6, 1);

    // Sharp sparkling internal facet divider lines
    put(cx, gy - 16, 1); put(cx, gy - 15, 1); put(cx, gy - 14, 1); put(cx, gy - 13, 1);
    for (let i = 0; i <= 6; i++) {
      put(cx - 14 + i, gy - 4, 1);
      put(cx + 14 - i, gy - 4, 1);
    }

    // Alternating bright star sparkles between gemstone and silver band
    if (f >= 4 && f < 18) {
      const p = Math.sin(((f - 4) / 14) * Math.PI);
      starSpark(cx - 9, gy - 13, Math.round(3 + p * 7));
    }
    if (f >= 24 && f < 38) {
      const p = Math.sin(((f - 24) / 14) * Math.PI);
      starSpark(cx + 35, cy + 20, Math.round(2 + p * 6));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_silver_ring_mono;
},
function(){
const equip_hero_cape_red_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const mask = new Uint8Array(N);
  const hit = new Int32Array(N);
  let mx0 = S, my0 = S, mx1 = -1, my1 = -1;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function mark(x, y, c) {
    mask[y * S + x] = c;
    if (x < mx0) mx0 = x; if (x > mx1) mx1 = x;
    if (y < my0) my0 = y; if (y > my1) my1 = y;
  }

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && xi < S - 3 && yi > 2 && yi < S - 3) buf[yi * S + xi] = c;
  }

  function commit(edgeR, col = 1) {
    if (mx1 < mx0) return;
    const r = Math.ceil(edgeR), r2 = edgeR * edgeR + 0.25;
    let count = 0;
    for (let y = my0; y <= my1; y++) {
      const row = y * S;
      for (let x = mx0; x <= mx1; x++) if (mask[row + x]) hit[count++] = row + x;
    }
    if (edgeR > 0) {
      for (let k = 0; k < count; k++) {
        const idx = hit[k];
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - S] && mask[idx + S]) continue;
        const x = idx % S, y = (idx / S) | 0;
        for (let dy = -r; dy <= r; dy++) {
          const ny = y + dy;
          if (ny <= 2 || ny >= S - 3) continue;
          const nRow = ny * S;
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx > 2 && nx < S - 3 && !mask[nRow + nx]) buf[nRow + nx] = col;
          }
        }
      }
    }
    for (let k = 0; k < count; k++) {
      const idx = hit[k];
      buf[idx] = mask[idx];
      mask[idx] = 0;
    }
    mx0 = S; my0 = S; mx1 = -1; my1 = -1;
  }

  function mEllipse(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === 'function' ? fn(x, y, u, v) : fn;
          if (c) mark(x, y, c);
        }
      }
    }
  }

  function starSpark(cx, cy, r) {
    if (r < 2) return;
    const ix = Math.round(cx), iy = Math.round(cy), ir = Math.round(r);
    for (let d = -ir - 1; d <= ir + 1; d++) {
      put(ix + d, iy - 1, 1); put(ix + d, iy + 1, 1);
      put(ix - 1, iy + d, 1); put(ix + 1, iy + d, 1);
    }
    put(ix - ir - 2, iy, 1); put(ix + ir + 2, iy, 1);
    put(ix, iy - ir - 2, 1); put(ix, iy + ir + 2, 1);
    for (let d = -ir; d <= ir; d++) {
      put(ix + d, iy, 2); put(ix, iy + d, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const cx = 74;
    const topY = 30;
    const botBase = 122;

    buf.fill(0);

    // Back dark collar opening lining seen between the shoulders
    mEllipse(cx, 33, 30, 10, (x, y, u, v) => (v < -0.2 ? 2 : 1));
    commit(2.2, 1);

    // Dynamic waving hero cape geometry computed scanline by scanline
    for (let y = topY; y <= botBase + 11; y++) {
      const t = clamp((y - topY) / (botBase - topY), 0, 1.15);
      // Traveling wind wave pushing lower cloak gracefully right & billowing
      const wind = Math.sin(ph - t * 3.1) * (2.0 + t * t * 8.0);
      const shiftX = t * t * 5 + wind;
      const halfW = 32 + t * 21 + Math.sin(t * Math.PI) * 3;
      const xL = cx - halfW + shiftX * 0.72;
      const xR = cx + halfW + shiftX * 1.08;

      for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
        if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) continue;
        const u = ((x - xL) / (xR - xL)) * 2 - 1; // -1..+1 across cape width
        // Billowing scalloped bottom hem contour undulating with wind
        const hemWave = Math.sin(u * Math.PI * 2.2 + ph) * 5.2 + Math.cos(u * Math.PI * 1.1 - ph * 0.5) * 3.5;
        const hemY = botBase + hemWave * t - Math.pow(Math.abs(u), 2.5) * 4;
        if (y > hemY) continue;

        const distHem = hemY - y;
        const distSide = Math.min(x - xL, xR - x);

        // Ornate bright golden inner lining & border trim around hem and outer edges
        if (distHem < 8.5 || (distSide < 5.5 && t > 0.08)) {
          if (distHem > 6.8 && distSide >= 5.5) mark(x, y, 1); // crisp inner trim line
          else if (distHem < 2.2 || distSide < 1.8) mark(x, y, 1);
          else if (distHem < 5.2 && u < 0.4) mark(x, y, 2); // gleaming gold rim band
          else mark(x, y, bayer(x, y) < 0.25 + Math.max(0, u) * 0.35 ? 1 : 2);
          continue;
        }

        // Dramatic billowing vertical cloth folds moving slightly with the wind
        const foldPhase = u * 3.4 * Math.PI + Math.sin(ph - t * 2.2) * 0.65;
        const foldVal = Math.sin(foldPhase); // -1 (deep trough) .. +1 (lit crest)
        const baseShade = 0.44 + u * 0.14 + t * 0.10;
        let sh = baseShade - foldVal * 0.36;

        // Sharp engraved ink crease inside deepest cloth troughs
        if (foldVal < -0.78 && t > 0.12) {
          mark(x, y, 1);
          continue;
        }
        // Bright sunlit crimson crest highlight streaks
        if (foldVal > 0.72 && u < 0.35) {
          mark(x, y, bayer(x, y) < 0.08 ? 1 : 2);
          continue;
        }
        // Rich woodcut fabric hatching layered across shaded slopes
        if (foldVal < -0.15 && ((x + y) & 3) === 0) sh += 0.22;
        mark(x, y, bayer(x, y) < clamp(sh, 0.08, 0.9) ? 1 : 2);
      }
    }
    commit(2.7, 1);

    // Ornate golden clasp chain draped across collar throat
    for (let i = -18; i <= 18; i++) {
      const u = i / 18;
      const qx = cx + u * 30;
      const qy = 38 + (1 - u * u) * 14 + Math.sin(ph) * 1.2;
      if (i % 4 === 0) {
        mEllipse(qx, qy, 3.0, 2.8, (x, y, a, b) => (b < 0 ? 2 : 1));
      } else {
        mEllipse(qx, qy, 2.0, 2.0, 1);
      }
    }
    commit(1.5, 1);

    // Two large round gold shoulder clasp medallions
    for (const side of [-1, 1]) {
      const bx = cx + side * 32, by = 32;
      mEllipse(bx, by, 10.5, 10.5, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.76 && d < 0.88) return 1;
        if (u < -0.12 && v < -0.12) return 2;
        return bayer(x, y) < 0.28 + Math.max(0, u) * 0.4 + Math.max(0, v) * 0.38 ? 1 : 2;
      });
      commit(2.3, 1);
    }

    // Crisp sparkle bursts flashing on the gold clasp medallion and waving hem
    if (f >= 10 && f < 22) {
      const p = Math.sin(((f - 10) / 12) * Math.PI);
      starSpark(cx - 35, 29, Math.round(2 + p * 5));
    }
    if (f >= 30 && f < 42) {
      const p = Math.sin(((f - 30) / 12) * Math.PI);
      starSpark(cx + 39, 118, Math.round(2 + p * 4.5));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_hero_cape_red_mono;
},
function(){
const tool_red_potion_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && xi < S - 3 && yi > 2 && yi < S - 3) buf[yi * S + xi] = c;
  }

  function commit(edgeR, col = 1) {
    const r = Math.ceil(edgeR), r2 = edgeR * edgeR + 0.25;
    const hit = [];
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) if (mask[row + x]) hit.push(row + x);
    }
    if (edgeR > 0) {
      for (let k = 0; k < hit.length; k++) {
        const idx = hit[k];
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - S] && mask[idx + S]) continue;
        const x = idx % S, y = (idx / S) | 0;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx > 2 && nx < S - 3 && ny > 2 && ny < S - 3 && !mask[ny * S + nx]) {
              buf[ny * S + nx] = col;
            }
          }
        }
      }
    }
    for (let k = 0; k < hit.length; k++) {
      const idx = hit[k];
      buf[idx] = mask[idx];
      mask[idx] = 0;
    }
  }

  function mEllipse(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === 'function' ? fn(x, y, u, v) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function mRect(x0, y0, w, h, rx, fn) {
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x0 + w));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y0 + h));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const cx = clamp(x, x0 + rx, x0 + w - rx);
        const cy = clamp(y, y0 + rx, y0 + h - rx);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rx * rx + 0.1) {
          const c = typeof fn === 'function' ? fn(x, y, (x - x0) / w, (y - y0) / h) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function starSpark(cx, cy, r) {
    if (r < 2) return;
    const ix = Math.round(cx), iy = Math.round(cy), ir = Math.round(r);
    for (let d = -ir - 1; d <= ir + 1; d++) {
      put(ix + d, iy - 1, 1); put(ix + d, iy + 1, 1);
      put(ix - 1, iy + d, 1); put(ix + 1, iy + d, 1);
    }
    put(ix - ir - 2, iy, 1); put(ix + ir + 2, iy, 1);
    put(ix, iy - ir - 2, 1); put(ix, iy + ir + 2, 1);
    for (let d = -ir; d <= ir; d++) {
      put(ix + d, iy, 2); put(ix, iy + d, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const cx = 78, by = 92, R = 43;

    buf.fill(0);

    // Porous cork stopper protruding from bottle neck
    mRect(cx - 14, 18, 28, 20, 4, (x, y, u, v) => {
      // Taper slightly narrower toward bottom inserted end
      const t = v;
      if (Math.abs(u - 0.5) > 0.48 - t * 0.08) return 0;
      if (v < 0.22 && u < 0.72) return 2;
      // Organic cork pores stippling texture
      const pore = ((Math.imul(x, 37) ^ Math.imul(y, 73)) & 31) < 5;
      if (pore && u > 0.12) return 1;
      return bayer(x, y) < 0.22 + u * 0.48 ? 1 : 2;
    });
    commit(2.4, 1);

    // Cylindrical glass flask neck
    mRect(cx - 16, 36, 32, 24, 2, (x, y, u, v) => {
      if (u > 0.12 && u < 0.34) return 2;
      if (u > 0.72) return bayer(x, y) < 0.58 ? 1 : 2;
      return bayer(x, y) < 0.14 + Math.max(0, u - 0.4) * 0.5 ? 1 : 2;
    });
    commit(2.4, 1);

    // Main spherical round-bottom glass bottle bulb
    mEllipse(cx, by, R, R, (x, y, u, v) => {
      const r2 = u * u + v * v;
      // Double-wall curved glass thickness rim (outer clear white ring + inner ink line)
      if (r2 > 0.84) {
        if (u > 0.35 && v > 0.25) return bayer(x, y) < 0.72 ? 1 : 2;
        return 2;
      }
      if (r2 > 0.79 && r2 <= 0.84 && v < 0.65) {
        return bayer(x, y) < 0.65 ? 1 : 2;
      }

      // Gently sloshing red healing liquid surface across the middle
      const waveY = -0.02 + Math.sin(u * Math.PI * 1.4 + ph * 2) * 0.065;
      if (v > waveY) {
        const depth = clamp((v - waveY) / 0.9, 0, 1);
        // Bright undulating foam/meniscus crest line across liquid surface
        if (depth < 0.085) {
          return Math.abs(Math.sin(u * 4 + ph)) > 0.2 ? 2 : 1;
        }
        // Rich dark woodcut ruby-red potion (high ink density + sparkling bright inner dots!)
        const sh = clamp(0.68 + depth * 0.26 + Math.max(0, u) * 0.14, 0.55, 0.96);
        if (u < -0.35 && depth > 0.15 && depth < 0.68 && Math.hypot(u + 0.56, v - 0.28) < 0.16) return 2;
        return bayer(x, y) < sh ? 1 : 2;
      }

      // Empty clear upper glass dome: snowy pure white with delicate cool rim shading
      if (u > 0.4 && v < 0.05) return bayer(x, y) < 0.26 ? 1 : 2;
      return 2;
    });

    // Flared thick glass bottle lip ring at top of neck
    mEllipse(cx, 37, 22, 6.2, (x, y, u, v) => {
      if (v < -0.15 && u < 0.5) return 2;
      if (Math.abs(v - 0.1) < 0.25) return 1;
      return bayer(x, y) < 0.22 + u * 0.35 ? 1 : 2;
    });
    commit(2.8, 1);

    // Hemp twine rope collar tied around narrow neck with dangling ribbon tails
    for (let k = 0; k < 2; k++) {
      mRect(cx - 17, 45 + k * 4, 34, 4, 2, (x, y, u, v) => {
        if ((x % 5) < 1) return 1;
        return bayer(x, y) < 0.36 + u * 0.32 ? 1 : 2;
      });
    }
    commit(1.8, 1);
    // Dangling knotted twine bow ends swaying lightly
    const sway = Math.sin(ph) * 2.5;
    mRect(cx + 15, 48, 4, 15, 2, 1);
    mRect(cx + 18 + sway * 0.3, 50, 4, 13, 2, (x, y, u, v) => (u < 0.5 ? 2 : 1));
    commit(1.6, 1);

    // Crisp glossy white curved specular reflection arc along upper-left glass sphere
    for (let a = 3.25; a <= 4.32; a += 0.03) {
      const gx = cx + Math.cos(a) * 32;
      const gy = by + Math.sin(a) * 32;
      put(gx, gy, 2); put(gx + 1, gy, 2); put(gx, gy + 1, 2); put(gx + 1, gy + 1, 2);
    }
    // Lower-left liquid highlight oval reflected through glass
    for (let a = 2.15; a <= 2.95; a += 0.04) {
      const gx = cx + Math.cos(a) * 30;
      const gy = by + Math.sin(a) * 30;
      put(gx, gy, 2); put(gx + 1, gy, 2); put(gx + 2, gy, 2);
    }

    // Rising crisp white bubbles floating smoothly up through red liquid
    const bubbles = [
      [cx - 14, 0, 3.2],
      [cx + 6, 16, 4.0],
      [cx + 20, 32, 2.6],
      [cx - 4, 40, 2.8]
    ];
    for (const [bx0, lag, br] of bubbles) {
      const p = ((f + lag) % 48) / 48;
      const byPos = 122 - p * 34;
      const bxPos = bx0 + Math.sin(p * Math.PI * 2) * 3;
      const r = br * Math.sin(p * Math.PI);
      if (r >= 1.1) {
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) put(bxPos + dx, byPos + dy, 2);
            else if (d <= r + 1.2) put(bxPos + dx, byPos + dy, 1);
          }
        }
      }
    }

    // Floating sparkle motes rising delicately beside upper neck
    if (f >= 6 && f < 20) {
      const p = Math.sin(((f - 6) / 14) * Math.PI);
      starSpark(cx - 24, 58, Math.round(2 + p * 5));
    }
    if (f >= 26 && f < 40) {
      const p = Math.sin(((f - 26) / 14) * Math.PI);
      starSpark(cx + 29, 72, Math.round(2 + p * 4));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_red_potion_mono;
},
function(){
const tool_blue_potion_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && xi < S - 3 && yi > 2 && yi < S - 3) buf[yi * S + xi] = c;
  }

  function commit(edgeR, col = 1) {
    const r = Math.ceil(edgeR), r2 = edgeR * edgeR + 0.25;
    const hit = [];
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) if (mask[row + x]) hit.push(row + x);
    }
    if (edgeR > 0) {
      for (let k = 0; k < hit.length; k++) {
        const idx = hit[k];
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - S] && mask[idx + S]) continue;
        const x = idx % S, y = (idx / S) | 0;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx > 2 && nx < S - 3 && ny > 2 && ny < S - 3 && !mask[ny * S + nx]) {
              buf[ny * S + nx] = col;
            }
          }
        }
      }
    }
    for (let k = 0; k < hit.length; k++) {
      const idx = hit[k];
      buf[idx] = mask[idx];
      mask[idx] = 0;
    }
  }

  function insidePoly(pts, x, y) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }

  function mPoly(pts, fn) {
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of pts) {
      if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0];
      if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1];
    }
    xa = Math.max(4, Math.floor(xa)); xb = Math.min(S - 5, Math.ceil(xb));
    ya = Math.max(4, Math.floor(ya)); yb = Math.min(S - 5, Math.ceil(yb));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (insidePoly(pts, x, y)) {
          const c = typeof fn === 'function' ? fn(x, y) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function mRect(x0, y0, w, h, rx, fn) {
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x0 + w));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y0 + h));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const cx = clamp(x, x0 + rx, x0 + w - rx);
        const cy = clamp(y, y0 + rx, y0 + h - rx);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rx * rx + 0.1) {
          const c = typeof fn === 'function' ? fn(x, y, (x - x0) / w, (y - y0) / h) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function starSpark(cx, cy, r) {
    if (r < 2) return;
    const ix = Math.round(cx), iy = Math.round(cy), ir = Math.round(r);
    for (let d = -ir - 1; d <= ir + 1; d++) {
      put(ix + d, iy - 1, 1); put(ix + d, iy + 1, 1);
      put(ix - 1, iy + d, 1); put(ix + 1, iy + d, 1);
    }
    put(ix - ir - 2, iy, 1); put(ix + ir + 2, iy, 1);
    put(ix, iy - ir - 2, 1); put(ix, iy + ir + 2, 1);
    for (let d = -ir; d <= ir; d++) {
      put(ix + d, iy, 2); put(ix, iy + d, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const cx = 78, midY = 92;

    buf.fill(0);

    // Ornate faceted cork/crystal stopper
    mPoly([
      [cx - 11, 20], [cx + 11, 20],
      [cx + 14, 30], [cx + 11, 41],
      [cx - 11, 41], [cx - 14, 30]
    ], (x, y) => {
      if (x < cx - 2) return 2;
      if (Math.abs(x - cx) < 1.2) return 1;
      return bayer(x, y) < 0.42 + (y > 32 ? 0.2 : 0) ? 1 : 2;
    });
    commit(2.4, 1);

    // Flared collar glass neck
    mRect(cx - 15, 39, 30, 12, 2, (x, y, u, v) => {
      if (u > 0.14 && u < 0.42) return 2;
      return bayer(x, y) < 0.26 + u * 0.42 ? 1 : 2;
    });
    commit(2.2, 1);

    // Faceted octahedral diamond-cut glass flask body
    const body = [
      [cx - 14, 48], [cx + 14, 48],
      [cx + 50, midY],
      [cx, 134],
      [cx - 50, midY]
    ];
    mPoly(body, (x, y) => {
      const lx = x - cx, ly = y - midY;
      // Normalized diamond distance (1.0 on edge)
      const dEdge = Math.abs(lx) / 50 + Math.abs(ly) / 42;
      // Outer glass bevel rim frame
      if (dEdge > 0.87 && y > 53) {
        return lx > 10 && ly > -4 ? (bayer(x, y) < 0.68 ? 1 : 2) : 2;
      }

      // Gently undulating mystical mana liquid filling lower diamond
      const waveY = -7 + Math.sin(lx * 0.08 + ph * 2) * 3.8;
      if (ly > waveY) {
        const depth = clamp((ly - waveY) / 46, 0, 1);
        // Sparkling crisp meniscus crest
        if (depth < 0.09) return Math.abs(Math.sin(lx * 0.18 - ph)) > 0.18 ? 2 : 1;
        // Faceted inner crystal shading for luminous blue mana
        const rightFacet = lx > 2;
        const innerDiamond = Math.abs(lx) / 24 + Math.abs(ly - 12) / 22;
        if (innerDiamond < 0.72 && !rightFacet) return bayer(x, y) < 0.22 ? 1 : 2;
        const sh = clamp(0.42 + depth * 0.26 + (rightFacet ? 0.24 : 0), 0.2, 0.9);
        if (rightFacet && ((x + y) % 4 === 0)) return 1;
        return bayer(x, y) < sh ? 1 : 2;
      }

      // Empty clear top glass facets separated by crisp diagonal ridge lines
      if (lx < -2) return 2;
      if (Math.abs(lx) < 1.2 && y > 52) return 1;
      return bayer(x, y) < 0.16 + (lx / 50) * 0.25 ? 1 : 2;
    });
    commit(2.8, 1);

    // Crisp engraved internal facet bevel lines converging from top corners to bottom apex
    for (let t = 0; t <= 1; t += 0.015) {
      // Left inner facet crease
      put(cx - 10 + (cx - 22 - (cx - 10)) * t, 52 + (midY - 52) * t, 1);
      put(cx - 22 + (cx - (cx - 22)) * t, midY + (131 - midY) * t, 1);
      // Right inner facet crease
      put(cx + 10 + (cx + 22 - (cx + 10)) * t, 52 + (midY - 52) * t, 1);
      put(cx + 22 + (cx - (cx + 22)) * t, midY + (131 - midY) * t, 1);
    }

    // Bright glass specular slash along upper-left diamond face
    for (let i = 0; i < 18; i++) {
      put(cx - 35 + i * 0.9, 86 - i * 1.1, 2);
      put(cx - 34 + i * 0.9, 86 - i * 1.1, 2);
      put(cx - 33 + i * 0.9, 86 - i * 1.1, 2);
    }

    // Floating crystalline mana diamonds rising inside flask
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48;
      const mx = cx + (k === 0 ? -12 : 12) + Math.sin(p * Math.PI * 2) * 4;
      const my = 114 - p * 30;
      const r = Math.round(Math.sin(p * Math.PI) * 3.5);
      if (r >= 2) {
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const md = Math.abs(dx) + Math.abs(dy);
            if (md <= r - 1) put(mx + dx, my + dy, 2);
            else if (md === r) put(mx + dx, my + dy, 1);
          }
        }
      }
    }

    // Mystical outer sparkles twinkling around diamond edges
    if (f >= 4 && f < 18) {
      const p = Math.sin(((f - 4) / 14) * Math.PI);
      starSpark(cx - 42, 62, Math.round(2 + p * 5.5));
    }
    if (f >= 24 && f < 38) {
      const p = Math.sin(((f - 24) / 14) * Math.PI);
      starSpark(cx + 42, 114, Math.round(2 + p * 5));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_blue_potion_mono;
},
function(){
const tool_green_potion_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && xi < S - 3 && yi > 2 && yi < S - 3) buf[yi * S + xi] = c;
  }

  function commit(edgeR, col = 1) {
    const r = Math.ceil(edgeR), r2 = edgeR * edgeR + 0.25;
    const hit = [];
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) if (mask[row + x]) hit.push(row + x);
    }
    if (edgeR > 0) {
      for (let k = 0; k < hit.length; k++) {
        const idx = hit[k];
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - S] && mask[idx + S]) continue;
        const x = idx % S, y = (idx / S) | 0;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx > 2 && nx < S - 3 && ny > 2 && ny < S - 3 && !mask[ny * S + nx]) {
              buf[ny * S + nx] = col;
            }
          }
        }
      }
    }
    for (let k = 0; k < hit.length; k++) {
      const idx = hit[k];
      buf[idx] = mask[idx];
      mask[idx] = 0;
    }
  }

  function mEllipse(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === 'function' ? fn(x, y, u, v) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function mRect(x0, y0, w, h, rx, fn) {
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x0 + w));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y0 + h));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const cx = clamp(x, x0 + rx, x0 + w - rx);
        const cy = clamp(y, y0 + rx, y0 + h - rx);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rx * rx + 0.1) {
          const c = typeof fn === 'function' ? fn(x, y, (x - x0) / w, (y - y0) / h) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function drawLeaf(bx, by, ang, len, wid, shadeBias) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(by - len - wid); y <= Math.ceil(by + len + wid); y++) {
      for (let x = Math.floor(bx - len - wid); x <= Math.ceil(bx + len + wid); x++) {
        const lx = (x - bx) * ca + (y - by) * sa;
        const ly = -(x - bx) * sa + (y - by) * ca;
        if (lx < 0 || lx > len) continue;
        const t = lx / len;
        const hw = wid * Math.sin(Math.pow(t, 0.72) * Math.PI);
        if (Math.abs(ly) <= hw) {
          // Crisp dark central leaf vein & delicate diagonal side veins
          if (Math.abs(ly) < 0.85 && t < 0.88) mask[y * S + x] = 1;
          else if (Math.abs((lx - Math.abs(ly) * 1.4) % 7) < 0.9 && Math.abs(ly) > 2.2) mask[y * S + x] = 1;
          else if (ly < -1) mask[y * S + x] = bayer(x, y) < 0.1 + shadeBias ? 1 : 2;
          else mask[y * S + x] = bayer(x, y) < 0.36 + shadeBias ? 1 : 2;
        }
      }
    }
    commit(2.1, 1);
  }

  function starSpark(cx, cy, r) {
    if (r < 2) return;
    const ix = Math.round(cx), iy = Math.round(cy), ir = Math.round(r);
    for (let d = -ir - 1; d <= ir + 1; d++) {
      put(ix + d, iy - 1, 1); put(ix + d, iy + 1, 1);
      put(ix - 1, iy + d, 1); put(ix + 1, iy + d, 1);
    }
    put(ix - ir - 2, iy, 1); put(ix + ir + 2, iy, 1);
    put(ix, iy - ir - 2, 1); put(ix, iy + ir + 2, 1);
    for (let d = -ir; d <= ir; d++) {
      put(ix + d, iy, 2); put(ix, iy + d, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const cx = 72; // slightly left to balance fresh leaf garnish on right
    const leafSway = Math.sin(ph) * 0.08;

    buf.fill(0);

    // Cork stopper in narrow top neck
    mRect(cx - 10, 18, 20, 17, 3, (x, y, u, v) => {
      if (v < 0.2 && u < 0.7) return 2;
      const pore = ((Math.imul(x, 29) ^ Math.imul(y, 61)) & 31) < 5;
      if (pore && u > 0.1) return 1;
      return bayer(x, y) < 0.24 + u * 0.45 ? 1 : 2;
    });
    commit(2.2, 1);

    // Tall slender teardrop / bell antidote bottle profile (y: 34..134)
    for (let y = 34; y <= 134; y++) {
      let hw;
      if (y < 64) {
        hw = 13.5 + Math.pow((y - 34) / 30, 1.8) * 3.0;
      } else if (y < 104) {
        const t = (y - 64) / 40;
        hw = 16.5 + Math.pow(t, 1.4) * 20.5;
      } else {
        const t = clamp((y - 104) / 30, 0, 1);
        hw = 37.0 * Math.sqrt(Math.max(0, 1 - t * t));
      }
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = hw > 0.2 ? (x - cx) / hw : 0;
        // Double-wall clear glass rim
        if (Math.abs(u) > 0.87 || y > 130) {
          mask[y * S + x] = u > 0.45 && y > 96 ? (bayer(x, y) < 0.72 ? 1 : 2) : 2;
          continue;
        }
        // Herbal emerald potion filling lower bell bulb (y >= 91)
        const waveY = 92 + Math.sin(u * Math.PI * 1.6 + ph * 2) * 2.8;
        if (y >= waveY) {
          const depth = clamp((y - waveY) / 40, 0, 1);
          if (depth < 0.11) {
            mask[y * S + x] = Math.abs(Math.sin(u * 4 + ph)) > 0.25 ? 2 : 1;
            continue;
          }
          // Lighter clearer herbal midtone than deep red potion!
          const sh = clamp(0.28 + depth * 0.28 + Math.max(0, u) * 0.28, 0.16, 0.86);
          if (u < -0.2 && depth < 0.65 && depth > 0.2) mask[y * S + x] = bayer(x, y) < 0.15 ? 1 : 2;
          else if (u > 0.3 && ((x + y) % 5 === 0)) mask[y * S + x] = 1;
          else mask[y * S + x] = bayer(x, y) < sh ? 1 : 2;
          continue;
        }
        // Crisp bright clear glass upper neck
        if (u > -0.68 && u < -0.34) mask[y * S + x] = 2;
        else mask[y * S + x] = u > 0.45 ? (bayer(x, y) < 0.24 ? 1 : 2) : 2;
      }
    }
    commit(2.7, 1);

    // Flared thick glass bottle rim lip
    mEllipse(cx, 35, 17, 5.2, (x, y, u, v) => (v < 0 && u < 0.4 ? 2 : bayer(x, y) < 0.3 + u * 0.35 ? 1 : 2));
    commit(2.2, 1);

    // Fresh sprouting antidote leaves tied to right side of neck
    drawLeaf(cx + 12, 54, -0.58 + leafSway, 27, 9.5, 0.0);
    drawLeaf(cx + 12, 56, 0.28 + leafSway * 1.1, 24, 8.2, 0.22);

    // Hemp twine band wrapping narrow neck securing the leaves
    mRect(cx - 15, 51, 30, 8, 2.5, (x, y, u, v) => {
      if (Math.abs(v - 0.5) < 0.14) return 1;
      return bayer(x, y) < 0.38 + u * 0.3 ? 1 : 2;
    });
    commit(1.9, 1);

    // Crisp rising cleansing bubbles drifting up inside the herbal potion
    const bubs = [
      [cx - 10, 0, 3.0],
      [cx + 6, 16, 3.6],
      [cx - 2, 32, 2.5]
    ];
    for (const [bx0, lag, br] of bubs) {
      const p = ((f + lag) % 48) / 48;
      const by = 123 - p * 42;
      const bx = bx0 + Math.sin(p * Math.PI * 2) * 3;
      const r = br * Math.sin(p * Math.PI);
      if (r >= 1.1) {
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) put(bx + dx, by + dy, 2);
            else if (d <= r + 1.2) put(bx + dx, by + dy, 1);
          }
        }
      }
    }

    // Gentle pure sparkles dancing around the herbal leaf and glass flask
    if (f >= 8 && f < 22) {
      const p = Math.sin(((f - 8) / 14) * Math.PI);
      starSpark(cx + 42, 42, Math.round(2 + p * 4.5));
    }
    if (f >= 28 && f < 42) {
      const p = Math.sin(((f - 28) / 14) * Math.PI);
      starSpark(cx - 26, 86, Math.round(2 + p * 4));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_green_potion_mono;
},
function(){
const tool_gold_key_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && xi < S - 3 && yi > 2 && yi < S - 3) buf[yi * S + xi] = c;
  }

  function commit(edgeR, col = 1) {
    const r = Math.ceil(edgeR), r2 = edgeR * edgeR + 0.25;
    const hit = [];
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) if (mask[row + x]) hit.push(row + x);
    }
    if (edgeR > 0) {
      for (let k = 0; k < hit.length; k++) {
        const idx = hit[k];
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - S] && mask[idx + S]) continue;
        const x = idx % S, y = (idx / S) | 0;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx > 2 && nx < S - 3 && ny > 2 && ny < S - 3 && !mask[ny * S + nx]) {
              buf[ny * S + nx] = col;
            }
          }
        }
      }
    }
    for (let k = 0; k < hit.length; k++) {
      const idx = hit[k];
      buf[idx] = mask[idx];
      mask[idx] = 0;
    }
  }

  function insidePoly(pts, x, y) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }

  function mPoly(pts, fn) {
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of pts) {
      if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0];
      if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1];
    }
    xa = Math.max(4, Math.floor(xa)); xb = Math.min(S - 5, Math.ceil(xb));
    ya = Math.max(4, Math.floor(ya)); yb = Math.min(S - 5, Math.ceil(yb));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (insidePoly(pts, x, y)) {
          const c = typeof fn === 'function' ? fn(x, y) : fn;
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function starSpark(cx, cy, r) {
    if (r < 2) return;
    const ix = Math.round(cx), iy = Math.round(cy), ir = Math.round(r);
    for (let d = -ir - 1; d <= ir + 1; d++) {
      put(ix + d, iy - 1, 1); put(ix + d, iy + 1, 1);
      put(ix - 1, iy + d, 1); put(ix + 1, iy + d, 1);
    }
    put(ix - ir - 2, iy, 1); put(ix + ir + 2, iy, 1);
    put(ix, iy - ir - 2, 1); put(ix, iy + ir + 2, 1);
    for (let d = -ir; d <= ir; d++) {
      put(ix + d, iy, 2); put(ix, iy + d, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 3.0);
    // Gentle rocking tilt around diagonal key center
    const baseAng = -Math.PI / 4 + Math.sin(ph) * 0.05;
    const ux = Math.cos(baseAng), uy = Math.sin(baseAng);
    const vx = -uy, vy = ux;
    const ox = 72, oy = 84 + dy;
    const pt = (u, v) => [ox + u * ux + v * vx, oy + u * uy + v * vy];

    buf.fill(0);

    // Precision notched key bitting teeth descending from shaft tip (u: +34 .. +64)
    const teeth = [
      pt(34, 4), pt(61, 4), pt(61, 24),
      pt(53, 24), pt(53, 16), pt(48, 16),
      pt(48, 22), pt(41, 22), pt(41, 15), pt(34, 15)
    ];
    mPoly(teeth, (x, y) => {
      const rx = x - ox, ry = y - oy;
      const v = rx * vx + ry * vy;
      const u = rx * ux + ry * uy;
      if (u < 37 || v < 7) return 2;
      if (v > 20) return 1;
      return bayer(x, y) < 0.28 + ((v - 6) / 18) * 0.42 ? 1 : 2;
    });
    commit(2.5, 1);

    // Cylindrical golden key shaft (u: -18 .. +68)
    mPoly([pt(-18, -6.2), pt(66, -6.2), pt(68, -2), pt(68, 2), pt(66, 6.2), pt(-18, 6.2)], (x, y) => {
      const rx = x - ox, ry = y - oy;
      const v = rx * vx + ry * vy;
      // Moving golden sheen band gliding along shaft
      const sheenU = -20 + ((f % 36) / 36) * 92;
      const u = rx * ux + ry * uy;
      if (f < 36 && Math.abs(u - sheenU) < 6) return 2;
      if (v < -1.5) return 2;
      if (v > 2.5) return bayer(x, y) < 0.72 ? 1 : 2;
      return bayer(x, y) < 0.24 ? 1 : 2;
    });
    commit(2.5, 1);

    // Stepped decorative collar rings joining bow to shaft
    for (const cu of [-14, -6]) {
      mPoly([pt(cu - 3, -10.5), pt(cu + 3, -10.5), pt(cu + 3, 10.5), pt(cu - 3, 10.5)], (x, y) => {
        const rx = x - ox, ry = y - oy;
        const v = rx * vx + ry * vy;
        return v < -2 ? 2 : bayer(x, y) < 0.42 + Math.max(0, v) * 0.04 ? 1 : 2;
      });
    }
    commit(2.2, 1);

    // Ornate antique scalloped filigree round bow with pierced hollow cutouts!
    const bowCenter = pt(-38, 0);
    const bx = bowCenter[0], by = bowCenter[1];
    const outerR = 26.5;
    for (let y = Math.floor(by - outerR - 5); y <= Math.ceil(by + outerR + 5); y++) {
      for (let x = Math.floor(bx - outerR - 5); x <= Math.ceil(bx + outerR + 5); x++) {
        if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) continue;
        const lx = x - bx, ly = y - by;
        const d = Math.hypot(lx, ly);
        const a = Math.atan2(ly, lx);
        // Ornate 4-lobe baroque scallop contour
        const scallop = outerR + Math.cos((a - baseAng) * 4) * 3.8;
        if (d > scallop) continue;

        // Pierced hollow decorative cutouts (clover/diamond openings show clean transparency!)
        let hole = false;
        const hCenterDist = 11.2;
        for (let k = 0; k < 4; k++) {
          const ha = baseAng + (k * Math.PI) / 2 + Math.PI / 4;
          const hx = Math.cos(ha) * hCenterDist;
          const hy = Math.sin(ha) * hCenterDist;
          if (Math.hypot(lx - hx, ly - hy) < 5.6) { hole = true; break; }
        }
        if (Math.hypot(lx, ly) < 5.4) hole = true;
        if (hole) continue;

        // Rich engraved bevel gold shading across filigree scroll rim
        const lit = (lx * -0.65 + ly * -0.75) / outerR;
        if (lit > 0.25 && d > 14 && d < 23) mask[y * S + x] = 2;
        else if (d < 8.5) mask[y * S + x] = lit > -0.1 ? 2 : 1;
        else {
          const sh = clamp(0.32 - lit * 0.36 + (d > scallop - 3.5 ? 0.16 : 0), 0.12, 0.85);
          mask[y * S + x] = bayer(x, y) < sh ? 1 : 2;
        }
      }
    }
    commit(2.6, 1);

    // Sparkling 4-point golden stars twinkling on bow crown and key teeth
    if (f >= 4 && f < 18) {
      const p = Math.sin(((f - 4) / 14) * Math.PI);
      const sp1 = pt(-42, -24);
      starSpark(sp1[0], sp1[1], Math.round(2 + p * 6.5));
    }
    if (f >= 24 && f < 38) {
      const p = Math.sin(((f - 24) / 14) * Math.PI);
      const sp2 = pt(56, -9);
      starSpark(sp2[0], sp2[1], Math.round(2 + p * 6));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_gold_key_mono;
}
]);
