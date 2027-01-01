window.pixelBatch("9471-mono",[
function(){
const equip_knight_armor_silver_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.5) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(x, y, c);
      }
    }
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }
  function flush(fn) {
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      buf[i] = fn(i % S, (i / S) | 0);
      msk[i] = 0;
    }
    active.length = 0;
  }
  function poly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(5, Math.floor(x0)); y0 = Math.max(5, Math.floor(y0));
    x1 = Math.min(S - 6, Math.ceil(x1)); y1 = Math.min(S - 6, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        if (inPoly(x, y, pts)) { const i = row + x; msk[i] = 1; active.push(i); }
      }
    }
    flush(fn);
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(5, Math.floor(cx - rx)), x1 = Math.min(S - 6, Math.ceil(cx + rx));
    const y0 = Math.max(5, Math.floor(cy - ry)), y1 = Math.min(S - 6, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry, row = y * S;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1) { const i = row + x; msk[i] = 1; active.push(i); }
      }
    }
    flush(fn);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  function render(f) {
    buf.fill(0);
    const cx = 78;
    const ph = (f / 48) * Math.PI * 2;
    const sweep = ((f / 48) * 195) - 42;
    const sway = Math.round(Math.sin(ph) * 2.5);

    const silverShade = (x, y, x0, x1) => {
      const diag = (x - cx) + (y - 68) * 0.7;
      if (Math.abs(diag - sweep) < 9.5) return 2;
      const u = clamp((x - x0) / Math.max(1, x1 - x0), 0, 1);
      let d = 0.06 + u * 0.36;
      if (u > 0.14 && u < 0.30) return 2;
      if (u > 0.72) d += 0.20;
      return bayer(x, y) < clamp(d, 0.02, 0.78) ? 1 : 2;
    };

    // 1. Hollow neck collar backing shadow
    ell(cx, 27, 22, 11, (x, y) => y < 29 ? 1 : (bayer(x, y) < 0.72 ? 1 : 2));

    // 2. Layered hip tassets (left & right armored skirts)
    poly([[43, 94], [69, 94], [66, 128], [38, 123]], (x, y) => {
      if (Math.abs(y - 105) < 1.2 || Math.abs(y - 116) < 1.2) return 1;
      return silverShade(x, y, 38, 69);
    });
    poly([[87, 94], [113, 94], [118, 123], [90, 128]], (x, y) => {
      if (Math.abs(y - 105) < 1.2 || Math.abs(y - 116) < 1.2) return 1;
      return silverShade(x, y, 87, 118);
    });

    // 3. Central blue knight waistcloth / tabard swaying softly
    poly([
      [66, 94], [90, 94],
      [93 + sway, 134], [78 + sway, 138], [63 + sway, 134]
    ], (x, y) => {
      const localX = x - cx - sway * clamp((y - 94) / 42, 0, 1);
      // Gold vertical center trim border
      if (Math.abs(localX) > 9.5 && Math.abs(localX) < 12.2) return 2;
      if (y > 128 && y < 131) return 2;
      if (Math.abs(localX) < 1.4 && y > 106) return 1;
      const fold = Math.sin(localX * 0.42) * 0.14;
      return bayer(x, y) < clamp(0.66 + fold + (localX > 0 ? 0.12 : -0.06), 0.36, 0.90) ? 1 : 2;
    });

    // 4. Sculpted domed silver torso breastplate
    poly([
      [44, 34], [58, 28], [98, 28], [112, 34],
      [108, 64], [100, 90], [78, 96], [56, 90], [48, 64]
    ], (x, y) => {
      const diag = (x - cx) + (y - 60) * 0.7;
      if (Math.abs(diag - sweep) < 10.5) return 2;
      // Royal embossed cross emblem
      const onVert = Math.abs(x - cx) < 2.6 && y > 38 && y < 78;
      const onHoriz = Math.abs(y - 52) < 2.6 && Math.abs(x - cx) < 13;
      if (onVert || onHoriz) return 2;
      if ((Math.abs(x - cx) < 4.0 && y > 37 && y < 79) || (Math.abs(y - 52) < 4.0 && Math.abs(x - cx) < 14.5)) {
        return 1;
      }
      // Curved pectoral contour plate shadow
      if (y > 67 && y < 70 && Math.abs(x - cx) < 30) return 1;
      if (y > 79 && y < 81 && Math.abs(x - cx) < 24) return 1;
      // Polished silver bilateral bevel shading
      const dx = (x - cx) / 34;
      if (dx < -0.18 && dx > -0.68 && y > 34 && y < 76) return 2;
      let d = 0.08 + clamp((dx + 0.35) * 0.38, 0, 0.42) + (y > 68 ? 0.14 : 0);
      if (dx > 0.72) d += 0.18;
      return bayer(x, y) < clamp(d, 0.02, 0.74) ? 1 : 2;
    });

    // Raised waist belt + gold ornate buckle
    poly([[49, 86], [107, 86], [108, 95], [48, 95]], (x, y) => bayer(x, y) < 0.78 ? 1 : 2);
    poly([[69, 84], [87, 84], [87, 97], [69, 97]], (x, y) => {
      if (x > 73 && x < 83 && y > 88 && y < 93) return 1;
      return bayer(x, y) < (y < 89 ? 0.10 : 0.42) ? 1 : 2;
    });

    // 5. Large sweeping domed knight pauldrons (layered steel shoulder plates)
    for (const [px, side] of [[38, -1], [118, 1]]) {
      ell(px, 47, 23, 21, (x, y) => {
        const dx = (x - px) / 23, dy = (y - 47) / 21;
        // Layered plate grooves
        const band = dy + dx * side * 0.25;
        if (Math.abs(band - 0.15) < 0.07 || Math.abs(band - 0.52) < 0.07) return 1;
        const diag = (x - cx) + (y - 50) * 0.7;
        if (Math.abs(diag - sweep) < 9.5) return 2;
        if (dx < 0.0 && dy < 0.1 && Math.hypot(dx + 0.35, dy + 0.35) < 0.52) return 2;
        const d = 0.08 + clamp((dx + 0.4) * 0.42 + dy * 0.28, 0, 0.62);
        return bayer(x, y) < d ? 1 : 2;
      });
      // Outer rim rivets
      disc(px + side * 12, 37, 2.3, 1); plot(px + side * 12, 37, 2);
      disc(px + side * 14, 52, 2.3, 1); plot(px + side * 14, 52, 2);
    }

    // Gorget neck rim band
    ell(cx, 31, 21, 7, (x, y) => (y < 29 ? 1 : (bayer(x, y) < 0.22 ? 1 : 2)));

    // Specular silver gleam sparkle on upper-left breastplate & right pauldron
    if (f >= 12 && f < 24) sparkle(60, 44, Math.round(7 * Math.sin(((f - 12) / 12) * Math.PI)));
    if (f >= 30 && f < 40) sparkle(110, 38, Math.round(5 * Math.sin(((f - 30) / 10) * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 48) + 48) % 48);
  };
})();
return equip_knight_armor_silver_mono;
},
function(){
const equip_hooded_cloak_green_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.5) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }
  function flush(fn) {
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      buf[i] = fn(i % S, (i / S) | 0);
      msk[i] = 0;
    }
    active.length = 0;
  }
  function poly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(5, Math.floor(x0)); y0 = Math.max(5, Math.floor(y0));
    x1 = Math.min(S - 6, Math.ceil(x1)); y1 = Math.min(S - 6, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        if (inPoly(x, y, pts)) { const i = row + x; msk[i] = 1; active.push(i); }
      }
    }
    flush(fn);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  function render(f) {
    buf.fill(0);
    const cx = 78;
    const ph = (f / 48) * Math.PI * 2;
    const sw = (y, phaseShift) => Math.sin(ph + (y - 60) * 0.055 + phaseShift) * clamp((y - 54) / 76, 0, 1) * 5.2;

    // 1. Main flowing heavy forest-green mantle body with waving scalloped hem
    const cloakPts = [
      [51, 56], [105, 56],
      [120 + sw(95, 0.2), 102],
      [128 + sw(124, 0.4), 125],
      [113 + sw(132, 0.6), 130 + Math.sin(ph + 1.0) * 2],
      [98 + sw(126, 0.9), 125 + Math.sin(ph + 1.4) * 2],
      [81 + sw(134, 1.2), 132 + Math.sin(ph + 1.8) * 2.5],
      [63 + sw(126, 1.5), 126 + Math.sin(ph + 2.2) * 2],
      [45 + sw(133, 1.8), 131 + Math.sin(ph + 2.6) * 2],
      [29 + sw(125, 2.1), 124],
      [38 + sw(94, 1.9), 98]
    ];
    poly(cloakPts, (x, y) => {
      const t = clamp((y - 56) / 76, 0, 1);
      // Sweeping vertical fabric pleat waves radiating from collar shoulders
      const fanX = (x - cx - sw(y, 0.8) * 0.6) / (0.65 + t * 0.55);
      const fold = Math.sin(fanX * 0.25);
      // Crisp dark engraving line tucked inside deep fold valleys
      if (fold < -0.90) return 1;
      // Rich woodcut green fabric tone: pale upper fold ridges vs deep valley shading
      let dark = 0.46 + (x - cx) * 0.004 + t * 0.16 - fold * 0.26;
      // Cast shadow directly under collar capelet
      if (y < 76) dark += (76 - y) * 0.015;
      if (fold < -0.45 && (((x + y) % 5) + 5) % 5 === 0) return 1;
      return bayer(x, y) < clamp(dark, 0.18, 0.92) ? 1 : 2;
    });

    // 2. Shoulder capelet mantle overlay with subtle wave trim
    const capePts = [
      [46, 52], [110, 52],
      [120, 74 + Math.sin(ph) * 1.5],
      [100, 79 + Math.sin(ph + 0.8) * 2],
      [78, 72],
      [56, 79 + Math.sin(ph + 1.6) * 2],
      [36, 74 + Math.sin(ph + 2.2) * 1.5]
    ];
    poly(capePts, (x, y) => {
      const dx = (x - cx) / 42;
      const fold = Math.cos(dx * 5.2);
      // Stitched hem border dashes near capelet bottom
      if (y > 70 && y < 74 && (x % 5 < 2)) return 2;
      const d = 0.36 + dx * 0.16 - fold * 0.16 + (y - 52) * 0.008;
      return bayer(x, y) < clamp(d, 0.12, 0.84) ? 1 : 2;
    });

    // 3. Large draped traveler's hood crest with deep shadowed opening
    const hoodPts = [
      [72, 18], [94, 24], [108, 42], [104, 62],
      [78, 69], [52, 62], [47, 41], [59, 25]
    ];
    poly(hoodPts, (x, y) => {
      const dx = (x - cx) / 30, dy = (y - 42) / 26;
      const crease = Math.sin((x - 78) * 0.18 + (y - 24) * 0.15);
      let d = 0.34 + dx * 0.22 + dy * 0.14 - crease * 0.12;
      if (dx < -0.3 && dy < 0.0) d -= 0.18;
      return bayer(x, y) < clamp(d, 0.10, 0.86) ? 1 : 2;
    });
    // Deep pitch-black hollow hood interior shadow
    poly([
      [62, 34], [78, 28], [94, 34], [96, 54], [78, 64], [60, 54]
    ], (x, y) => {
      const dist = Math.hypot((x - 78) / 18, (y - 46) / 18);
      if (dist > 0.72) return bayer(x, y) < 0.78 ? 1 : 2;
      return 1;
    });

    // 4. Crisp gleaming golden leaf-shaped cloak clasp brooch
    const leaf = [
      [78, 57], [90, 65], [85, 73], [78, 76], [71, 73], [66, 65]
    ];
    poly(leaf, (x, y) => {
      // Fine central leaf midrib & angled side veins
      if (Math.abs(x - 78) < 1.0 && y > 60 && y < 74) return 1;
      if (Math.abs((y - 66) - Math.abs(x - 78) * 0.65) < 0.9 && Math.abs(x - 78) < 7) return 1;
      return y < 66 ? 2 : (bayer(x, y) < 0.26 ? 1 : 2);
    });

    // Soft gleam sparkle on the golden leaf brooch
    const sp = f % 32;
    if (sp < 10) sparkle(74, 62, Math.round(5 * Math.sin((sp / 10) * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 48) + 48) % 48);
  };
})();
return equip_hooded_cloak_green_mono;
},
function(){
const equip_winged_boots_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.2) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }
  function flush(fn) {
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      buf[i] = fn(i % S, (i / S) | 0);
      msk[i] = 0;
    }
    active.length = 0;
  }
  function poly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(5, Math.floor(x0)); y0 = Math.max(5, Math.floor(y0));
    x1 = Math.min(S - 6, Math.ceil(x1)); y1 = Math.min(S - 6, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        if (inPoly(x, y, pts)) { const i = row + x; msk[i] = 1; active.push(i); }
      }
    }
    flush(fn);
  }
  function drawWing(ax, ay, flap, scale) {
    // Broad iconic sweeping upward-back Hermes angel feathers!
    const feathers = [
      [48, 9.5, 0.36],
      [42, 8.5, 0.08],
      [34, 7.5, -0.20],
      [25, 6.5, -0.46]
    ];
    for (let idx = feathers.length - 1; idx >= 0; idx--) {
      const [len, wid, baseAng] = feathers[idx];
      const a = baseAng + flap;
      const ca = Math.cos(a), sa = Math.sin(a);
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const lx = -t * len * scale;
        const ly = -Math.sin(t * Math.PI) * wid * scale;
        pts.push([ax + lx * ca - ly * sa, ay + lx * sa + ly * ca]);
      }
      for (let i = 10; i >= 0; i--) {
        const t = i / 10;
        const lx = -t * len * scale;
        const ly = Math.sin(t * Math.PI) * wid * scale * 0.72;
        pts.push([ax + lx * ca - ly * sa, ay + lx * sa + ly * ca]);
      }
      poly(pts, (x, y) => {
        const dist = Math.hypot(x - ax, y - ay) / (len * scale);
        if (dist < 0.25) return 2;
        return bayer(x, y) < (y > ay + 4 ? 0.16 : 0.02) ? 1 : 2;
      });
    }
  }
  function drawBoot(ox, oy, flapAng, scale, shadeBias) {
    const body = [
      [ox, oy], [ox + 36 * scale, oy],
      [ox + 36 * scale, oy + 35 * scale],
      [ox + 60 * scale, oy + 46 * scale],
      [ox + 66 * scale, oy + 57 * scale],
      [ox + 60 * scale, oy + 64 * scale],
      [ox + 2 * scale, oy + 64 * scale],
      [ox - 2 * scale, oy + 52 * scale],
      [ox + 1 * scale, oy + 28 * scale]
    ];
    poly(body, (x, y) => {
      const ly = (y - oy) / scale;
      const lx = (x - ox) / scale;
      if (ly > 57) return bayer(x, y) < 0.80 ? 1 : 2;
      if (ly > 54 && ly <= 57) return 1;
      if (ly > 23 && ly < 30) {
        if (lx > 18 && lx < 28) return bayer(x, y) < 0.18 ? 1 : 2;
        return bayer(x, y) < 0.66 ? 1 : 2;
      }
      if (lx > 34 && lx < 44 && ly > 37 && ly < 51 && (Math.round(ly) % 4 === 0)) return 1;
      let d = shadeBias + Math.max(0, (ly - 28) / 48) * 0.16 + Math.max(0, (lx - 18) / 60) * 0.10;
      if (lx < 16 && ly > 8 && ly < 51) d = 0.0;
      return bayer(x, y) < clamp(d, 0.0, 0.56) ? 1 : 2;
    });

    poly([
      [ox + 1 * scale, oy + 1 * scale], [ox + 35 * scale, oy + 1 * scale],
      [ox + 32 * scale, oy + 9 * scale], [ox + 3 * scale, oy + 9 * scale]
    ], () => 1);
    poly([
      [ox - 4 * scale, oy + 3 * scale], [ox + 40 * scale, oy + 3 * scale],
      [ox + 39 * scale, oy + 14 * scale], [ox - 3 * scale, oy + 14 * scale]
    ], (x, y) => {
      const lx = (x - ox) / scale;
      return bayer(x, y) < (lx > 23 ? 0.28 + shadeBias : shadeBias) ? 1 : 2;
    });

    // Attach sweeping wings cleanly at ankle outer edge so feathers spread wide & proud!
    drawWing(ox + 9 * scale, oy + 27 * scale, flapAng, scale);
  }

  function render(f) {
    buf.fill(0);
    const ph = (f / 24) * Math.PI * 2;
    const flap1 = Math.sin(ph) * 0.38;
    const flap2 = Math.sin(ph - 0.6) * 0.38;
    const bob = Math.round(Math.sin(ph) * 2.5);

    drawBoot(58, 22 - bob, flap2 - 0.06, 0.88, 0.18);
    drawBoot(70, 65 + bob, flap1, 1.0, 0.04);

    // Crisp wind flutter arcs
    const wp = f % 24;
    if (wp < 12) {
      for (let i = 0; i < 6; i++) plot(18 + i, 54 + bob, 1);
      for (let i = 0; i < 5; i++) plot(26 + i, 102 + bob, 1);
    } else {
      for (let i = 0; i < 6; i++) plot(14 + i, 62 - bob, 1);
      for (let i = 0; i < 5; i++) plot(22 + i, 108 - bob, 1);
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 24) + 24) % 24);
  };
})();
return equip_winged_boots_mono;
},
function(){
const equip_ruby_amulet_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.4) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function mark(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= S - 6 && iy <= S - 6) {
      const i = iy * S + ix;
      if (!msk[i]) { msk[i] = 1; active.push(i); }
    }
  }
  function discMark(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) mark(x, y);
      }
    }
  }
  function flush(fn) {
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      buf[i] = fn(i % S, (i / S) | 0);
      msk[i] = 0;
    }
    active.length = 0;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(5, Math.floor(cx - rx)), x1 = Math.min(S - 6, Math.ceil(cx + rx));
    const y0 = Math.max(5, Math.floor(cy - ry)), y1 = Math.min(S - 6, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry, row = y * S;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1) { const i = row + x; msk[i] = 1; active.push(i); }
      }
    }
    flush(fn);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
    if (r >= 4) {
      plot(cx - 1, cy - 1, 2); plot(cx + 1, cy - 1, 2);
      plot(cx - 1, cy + 1, 2); plot(cx + 1, cy + 1, 2);
    }
  }

  function render(f) {
    buf.fill(0);
    const cx = 78, py = 92;
    const ph = (f / 36) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph);

    // 1. Delicate interlocking oval golden necklace chain links!
    const links = 14;
    for (let i = 0; i <= links; i++) {
      const t = i / links;
      const a = Math.PI * (0.14 + t * 0.72);
      const lx = cx + Math.cos(a) * 35;
      const ly = 58 - Math.sin(a) * 39;
      if ((i & 1) === 0) {
        // Broad flat golden oval ring with crisp dark hollow center
        const rx = Math.abs(Math.sin(a)) * 4.5 + 2.8;
        const ry = Math.abs(Math.cos(a)) * 4.5 + 2.8;
        ell(lx, ly, rx, ry, (x, y) => {
          if (Math.hypot((x - lx) / (rx * 0.45), (y - ly) / (ry * 0.45)) < 1) return 1;
          return y < ly ? 2 : (bayer(x, y) < 0.36 ? 1 : 2);
        });
      } else {
        // Narrow edge-on connecting bar link
        const tx = -Math.sin(a), ty = -Math.cos(a);
        for (let s = -4; s <= 4; s += 1.0) {
          discMark(lx + tx * s, ly + ty * s, 2.0);
        }
        flush((x, y) => bayer(x, y) < (y < ly ? 0.08 : 0.48) ? 1 : 2);
      }
    }

    // Small sculpted gold bail ring attaching pendant to chain
    ell(cx, 54, 7.5, 9, (x, y) => {
      if (Math.hypot((x - cx) / 3.5, (y - 54) / 4.2) < 1) return 1;
      return bayer(x, y) < (x < cx ? 0.12 : 0.46) ? 1 : 2;
    });

    // 2. Ornate scalloped golden bezel filigree bumps around pendant
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      discMark(cx + Math.cos(a) * 35, py + Math.sin(a) * 40, (i % 3 === 0) ? 7.8 : 5.4);
    }
    flush((x, y) => {
      const nx = (x - cx) / 42, ny = (y - py) / 46;
      return bayer(x, y) < clamp(0.18 + nx * 0.28 + ny * 0.26, 0.04, 0.72) ? 1 : 2;
    });

    // 3. Heavy sculpted oval golden crown frame
    ell(cx, py, 33, 38, (x, y) => {
      const nx = (x - cx) / 33, ny = (y - py) / 38;
      if (nx < -0.15 && ny < -0.1) return 2;
      return bayer(x, y) < clamp(0.18 + nx * 0.25 + ny * 0.28, 0.04, 0.68) ? 1 : 2;
    });

    // 4. Giant faceted royal oval ruby pulsing warmly from within!
    ell(cx, py, 24, 29, (x, y) => {
      const nx = (x - cx) / 24, ny = (y - py) / 29;
      const d = Math.hypot(nx, ny);
      const ang = Math.atan2(ny, nx);
      if (Math.hypot(nx + 0.32, ny + 0.36) < 0.24) return 2;
      if (nx > -0.58 && nx < -0.25 && ny > -0.10 && ny < 0.28 && d < 0.78) return 2;
      const table = Math.max(Math.abs(nx), Math.abs(ny)) < 0.44 && Math.abs(nx) + Math.abs(ny) < 0.68;
      if (table) {
        return bayer(x, y) < clamp(0.56 - pulse * 0.26 + ny * 0.14, 0.18, 0.78) ? 1 : 2;
      }
      if (Math.abs(Math.sin(ang * 4)) < 0.06 && d > 0.45 && d < 0.96) return 1;
      const radial = 0.62 + Math.cos(ang * 4 + 0.8) * 0.16 + ny * 0.14 - pulse * 0.14;
      if ((((x + y) % 6) + 6) % 6 === 0 && d > 0.55) return 1;
      return bayer(x, y) < clamp(radial, 0.32, 0.95) ? 1 : 2;
    });

    for (const [qx, qy] of [[-18, -21], [18, -21], [-18, 21], [18, 21]]) {
      ell(cx + qx, py + qy, 4.2, 4.2, (x, y) => bayer(x, y) < (x < cx + qx ? 0.08 : 0.46) ? 1 : 2);
    }

    const s1 = f % 36;
    if (s1 < 14) sparkle(cx - 9, py - 12, Math.round(7 * Math.sin((s1 / 14) * Math.PI)));
    const s2 = (f + 18) % 36;
    if (s2 < 12) sparkle(cx + 22, py + 14, Math.round(5 * Math.sin((s2 / 12) * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 36) + 36) % 36);
  };
})();
return equip_ruby_amulet_mono;
},
function(){
const equip_iron_helmet_horn_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.4) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function mark(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= S - 6 && iy <= S - 6) {
      const i = iy * S + ix;
      if (!msk[i]) { msk[i] = 1; active.push(i); }
    }
  }
  function discMark(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) mark(x, y);
      }
    }
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }
  function flush(fn) {
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      buf[i] = fn(i % S, (i / S) | 0);
      msk[i] = 0;
    }
    active.length = 0;
  }
  function poly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(5, Math.floor(x0)); y0 = Math.max(5, Math.floor(y0));
    x1 = Math.min(S - 6, Math.ceil(x1)); y1 = Math.min(S - 6, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        if (inPoly(x, y, pts)) { const i = row + x; msk[i] = 1; active.push(i); }
      }
    }
    flush(fn);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  function drawHorn(bx, by, dir, tiltY) {
    for (let t = 0; t <= 1; t += 0.025) {
      const hx = bx + dir * (t * 29 - t * t * 6);
      const hy = by + tiltY - Math.pow(t, 1.55) * 52 + t * 5;
      const r = 11.2 * (1 - t * 0.80);
      discMark(hx, hy, r);
    }
    flush((x, y) => {
      // Curved ivory growth rib lines
      const rib = ((Math.round((y - by) * 0.72 + (x - bx) * 0.25 * dir)) % 6 + 6) % 6;
      if (rib === 0 && y < by - 4) return 1;
      // Rich shadow underside along lower-outer curve of ivory horn
      const d = clamp(((y - (by - 40)) / 48) * 0.40 + (((x - bx) * dir) > 12 ? 0.14 : -0.10), 0.02, 0.56);
      if (y < by - 12 && (x - bx) * dir < 14) return bayer(x, y) < 0.06 ? 1 : 2;
      return bayer(x, y) < d ? 1 : 2;
    });
  }

  function render(f) {
    buf.fill(0);
    const cx = 78;
    const ph = (f / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.5);
    const tilt = Math.sin(ph) * 2.0;
    const sweep = ((f / 36) * 140) - 20;

    // 1. Magnificent sweeping curved ivory horns
    drawHorn(46, 77 + bob, -1, -tilt);
    drawHorn(110, 77 + bob, 1, tilt);

    // 2. Shadowed hollow interior cavity under helm rim
    poly([
      [44, 92 + bob], [112, 92 + bob], [108, 126 + bob], [78, 129 + bob], [48, 126 + bob]
    ], () => 1);

    // 3. Rounded dark forged steel Viking dome
    const domeY = 89 + bob;
    const x0 = 42, x1 = 114;
    for (let y = 32 + bob; y <= domeY; y++) {
      const ny = (y - domeY) / 53;
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / 36;
        if (nx * nx + ny * ny <= 1) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    flush((x, y) => {
      const nx = (x - cx) / 36;
      const ny = (y - domeY) / 53;
      // Sweeping metallic sheen traveling across steel helmet dome
      if (Math.abs((x - 42) + (y - 50 - bob) * 0.5 - sweep) < 8.5) return 2;
      // Center raised riveted steel ridge band
      if (Math.abs(nx) < 0.14) {
        if (Math.abs(Math.abs(nx) - 0.13) < 0.03) return 1;
        return bayer(x, y) < (nx < 0 ? 0.10 : 0.42) ? 1 : 2;
      }
      // Side panel seam curves
      if (Math.abs(nx) < 0.25 && Math.abs(ny) > 0.72) return 2;
      if (nx < -0.22 && nx > -0.60 && ny < -0.22 && ny > -0.78) return 2;
      let d = 0.28 + nx * 0.28 + (1 + ny) * 0.22;
      if ((((x - y) % 8) + 8) % 8 === 0 && nx > 0.18) return 1;
      return bayer(x, y) < clamp(d, 0.06, 0.88) ? 1 : 2;
    });

    // Ornate iron socket collar rings clamping horns onto dome
    for (const [sx, s] of [[42, -1], [114, 1]]) {
      poly([
        [sx - 4, 65 + bob], [sx + 6, 65 + bob], [sx + 6, 90 + bob], [sx - 4, 90 + bob]
      ], (x, y) => bayer(x, y) < (y < 76 + bob ? 0.22 : 0.68) ? 1 : 2);
      plot(sx + (s < 0 ? 2 : -1), 77 + bob, 2);
    }

    // 4. Heavy riveted steel brow band + fierce hanging cheek guards & T-noseguard
    poly([[40, 84 + bob], [116, 84 + bob], [115, 96 + bob], [41, 96 + bob]], (x, y) => {
      if (Math.abs(y - (90 + bob)) < 1.3 && ((x - 44) % 10 === 0 || (x - 45) % 10 === 0)) return 2;
      return bayer(x, y) < (y < 89 + bob ? 0.24 : 0.68) ? 1 : 2;
    });
    // Left & right angular cheek guards
    poly([[41, 95 + bob], [58, 95 + bob], [60, 128 + bob], [45, 120 + bob]], (x, y) => bayer(x, y) < 0.34 + (x - 41) * 0.015 ? 1 : 2);
    poly([[98, 95 + bob], [115, 95 + bob], [111, 120 + bob], [96, 128 + bob]], (x, y) => bayer(x, y) < 0.56 + (x - 98) * 0.015 ? 1 : 2);
    // Bold forged T-noseguard
    poly([[73, 92 + bob], [83, 92 + bob], [81, 121 + bob], [78, 126 + bob], [75, 121 + bob]], (x, y) => {
      if (x < 77) return 2;
      return bayer(x, y) < 0.44 ? 1 : 2;
    });

    // Subtle dome gleam sparkle
    if (f >= 8 && f < 18) sparkle(60, 50 + bob, Math.round(6 * Math.sin(((f - 8) / 10) * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 36) + 36) % 36);
  };
})();
return equip_iron_helmet_horn_mono;
},
function(){
const equip_ninja_scarf_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.5) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function mark(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= S - 6 && iy <= S - 6) {
      const i = iy * S + ix;
      if (!msk[i]) { msk[i] = 1; active.push(i); }
    }
  }
  function discMark(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) mark(x, y);
      }
    }
  }
  function flush(fn) {
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      buf[i] = fn(i % S, (i / S) | 0);
      msk[i] = 0;
    }
    active.length = 0;
  }

  function drawTail(sx, sy, ex, ey, amp, freq, phase, baseW, bias, notch) {
    const steps = 68;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const w = Math.sin(t * freq * Math.PI - phase) * amp * Math.pow(t, 0.80);
      const px = sx + (ex - sx) * t;
      const py = sy + (ey - sy) * t + w;
      const hw = baseW * (1 - t * 0.30);
      if (notch && t > 0.88) {
        // Forked fluttering shinobi scarf ribbon tip
        const spread = (t - 0.88) / 0.12 * 4.5;
        discMark(px, py - spread - 1.5, Math.max(2, hw * 0.44));
        discMark(px, py + spread + 1.5, Math.max(2, hw * 0.44));
      } else {
        discMark(px, py, hw);
      }
    }
    flush((x, y) => {
      const t = clamp((x - sx) / (ex - sx), 0, 1);
      const w = Math.sin(t * freq * Math.PI - phase) * amp * Math.pow(t, 0.80);
      const cy = sy + (ey - sy) * t + w;
      const dy = y - cy;
      const hw = baseW * (1 - t * 0.30);
      if (Math.abs(Math.abs(dy) - (hw - 2.6)) < 1.0 && (Math.round(x) % 5 < 3)) return 2;
      const ridge = Math.cos(t * freq * Math.PI - phase);
      const d = bias + dy * 0.042 - ridge * 0.16;
      if ((((x + y * 2) % 7) + 7) % 7 === 0 && dy > 1.5) return 1;
      return bayer(x, y) < clamp(d, 0.18, 0.92) ? 1 : 2;
    });
  }

  function render(f) {
    buf.fill(0);
    const ph = (f / 24) * Math.PI * 2;
    const coilY = 62 + Math.round(Math.sin(ph) * 2);

    // 1. Sleek wide billowing shinobi cloth streamers waving briskly rightward
    drawTail(64, coilY + 4, 138, 52, 9.5, 2.0, ph, 11.2, 0.54, true);
    drawTail(60, coilY + 14, 132, 98, 9.0, 2.0, ph - 0.85, 8.8, 0.66, false);

    // 2. Shadowed hollow back neck wrap
    for (let y = coilY - 22; y <= coilY + 6; y++) {
      const ny = (y - (coilY - 8)) / 14;
      const row = y * S;
      for (let x = 20; x <= 72; x++) {
        const nx = (x - 46) / 26;
        if (nx * nx + ny * ny <= 1) { const i = row + x; msk[i] = 1; active.push(i); }
      }
    }
    flush((x, y) => y < coilY - 6 ? 1 : (bayer(x, y) < 0.80 ? 1 : 2));

    // 3. Thick layered front neck coil
    for (let band = 0; band < 2; band++) {
      const by = coilY + band * 12 - 6;
      for (let a = 0; a <= Math.PI; a += 0.03) {
        discMark(46 - Math.cos(a) * 28, by + Math.sin(a) * 11, 8.8);
      }
      flush((x, y) => {
        const dx = (x - 46) / 29;
        if (y < by + 2 && Math.abs(dx) < 0.8 && (Math.round(x) % 5 < 2)) return 2;
        const d = (band === 0 ? 0.54 : 0.64) + dx * 0.14 + (y - by) * 0.032;
        if ((((x - y) % 8) + 8) % 8 === 0 && y > by + 4) return 1;
        return bayer(x, y) < clamp(d, 0.24, 0.90) ? 1 : 2;
      });
    }

    // 4. Chunky side knot joining collar & fluttering tails
    discMark(66, coilY + 8, 10.5);
    discMark(73, coilY + 12, 7.2);
    flush((x, y) => {
      const dx = (x - 66) / 10.5, dy = (y - (coilY + 8)) / 10.5;
      if (dx < -0.1 && dy < -0.1 && Math.hypot(dx + 0.3, dy + 0.3) < 0.45) return 2;
      return bayer(x, y) < clamp(0.48 + dx * 0.22 + dy * 0.28, 0.16, 0.88) ? 1 : 2;
    });

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 24) + 24) % 24);
  };
})();
return equip_ninja_scarf_mono;
},
function(){
const tool_elixir_gold_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.4) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(x, y, c);
      }
    }
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }
  function flush(fn) {
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      buf[i] = fn(i % S, (i / S) | 0);
      msk[i] = 0;
    }
    active.length = 0;
  }
  function poly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(5, Math.floor(x0)); y0 = Math.max(5, Math.floor(y0));
    x1 = Math.min(S - 6, Math.ceil(x1)); y1 = Math.min(S - 6, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        if (inPoly(x, y, pts)) { const i = row + x; msk[i] = 1; active.push(i); }
      }
    }
    flush(fn);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  function drawWing(ax, ay, side, flap) {
    const feathers = [[31, 7.5, -0.42], [26, 6.5, -0.10], [20, 5.5, 0.25]];
    for (let k = feathers.length - 1; k >= 0; k--) {
      const [len, wid, ba] = feathers[k];
      const a = ba + flap;
      const ca = Math.cos(a), sa = Math.sin(a);
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const lx = side * t * len;
        const ly = -Math.sin(t * Math.PI) * wid;
        pts.push([ax + lx * ca - side * ly * sa, ay + side * lx * sa + ly * ca]);
      }
      for (let i = 8; i >= 0; i--) {
        const t = i / 8;
        const lx = side * t * len;
        const ly = Math.sin(t * Math.PI) * wid * 0.7;
        pts.push([ax + lx * ca - side * ly * sa, ay + side * lx * sa + ly * ca]);
      }
      poly(pts, (x, y) => bayer(x, y) < (y > ay + 4 ? 0.14 : 0.02) ? 1 : 2);
    }
  }

  function render(f) {
    buf.fill(0);
    const cx = 78;
    const ph = (f / 48) * Math.PI * 2;
    const flap = Math.sin(ph * 2) * 0.14;

    // 1. Delicate angel wing ornaments flanking bottleneck
    drawWing(cx - 12, 54, -1, flap);
    drawWing(cx + 12, 54, 1, flap);

    // 2. Ribbed tapered cork stopper
    poly([[67, 18], [89, 18], [87, 36], [69, 36]], (x, y) => {
      const dx = (x - cx) / 11;
      const cork = ((x * 7 + y * 13) % 11 === 0) && y > 21;
      if (cork) return 1;
      return bayer(x, y) < clamp(0.28 + dx * 0.28 + (y > 28 ? 0.12 : 0), 0.10, 0.78) ? 1 : 2;
    });

    // 3. Slender glass bottle neck & flared lip
    poly([[66, 35], [90, 35], [89, 64], [67, 64]], (x, y) => {
      const dx = (x - cx) / 12;
      if (dx > -0.7 && dx < -0.25) return 2;
      return bayer(x, y) < clamp(0.16 + Math.abs(dx) * 0.42, 0.06, 0.74) ? 1 : 2;
    });
    // Flared collar lip
    poly([[63, 33], [93, 33], [92, 41], [64, 41]], (x, y) => {
      if (x > 66 && x < 75) return 2;
      return bayer(x, y) < 0.26 + Math.max(0, (x - cx) / 15) * 0.36 ? 1 : 2;
    });

    // 4. Round-bottomed clear alchemical glass bulb filled with luminous golden elixir
    const by = 99, rx = 38, ry = 37;
    for (let y = by - ry; y <= by + ry; y++) {
      const ny = (y - by) / ry, row = y * S;
      for (let x = cx - rx; x <= cx + rx; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1) { const i = row + x; msk[i] = 1; active.push(i); }
      }
    }
    flush((x, y) => {
      const nx = (x - cx) / rx, ny = (y - by) / ry;
      const d = Math.hypot(nx, ny);
      const meniscus = 84 + Math.sin((x - cx) * 0.12 + ph * 2) * 2.8;

      // Clear glass upper air cavity with bright curved specular reflection
      if (y < meniscus) {
        if (d > 0.72 && d < 0.88 && nx < -0.15) return 2;
        if (d > 0.88) return bayer(x, y) < 0.42 ? 1 : 2;
        return bayer(x, y) < 0.10 + (nx > 0 ? 0.16 : 0) ? 1 : 2;
      }
      // Surface foam/meniscus rim band
      if (y < meniscus + 3.2) return 2;
      if (y < meniscus + 4.8) return 1;

      // Luminous golden elixir: glowing radiant inner core, deeper warm shade near lower rim
      let shade = 0.26 + d * 0.36 + ny * 0.16 - (nx < -0.1 ? 0.14 : 0);
      // Curved bright glass reflection arc slicing across left belly
      if (nx < -0.32 && nx > -0.68 && ny > -0.32 && ny < 0.48 && d > 0.56 && d < 0.84) return 2;
      // Right bounce crescent highlight
      if (nx > 0.45 && ny > 0.20 && d > 0.74 && d < 0.88) return 2;
      // Rising radiant elixir glint speckles inside liquid
      if (y > 96 && d < 0.72 && (((x + y) % 13 === 0 && (x * 3 + y) % 17 < 2))) return 2;
      return bayer(x, y) < clamp(shade, 0.06, 0.84) ? 1 : 2;
    });

    // Neck ribbon collar & tiny crimson-ruby pendant seal knot
    poly([[65, 50], [91, 50], [91, 57], [65, 57]], (x, y) => bayer(x, y) < 0.68 ? 1 : 2);
    disc(cx, 54, 5.2, 1);
    disc(cx, 54, 3.3, 2);
    plot(cx + 1, 55, 1);

    // Rising sparkling elixir bubbles inside golden liquid
    for (const [bx, lag, maxR] of [[cx - 12, 0, 3.0], [cx + 8, 16, 2.5], [cx - 2, 32, 3.2]]) {
      const p = ((f + lag) % 48) / 48;
      const bby = 124 - p * 36;
      if (bby > 88) {
        disc(bx + Math.sin(p * 6) * 2, bby, maxR, 1);
        disc(bx + Math.sin(p * 6) * 2, bby, Math.max(1, maxR - 1.2), 2);
      }
    }

    // Floating starlight sparkles ascending around flask
    for (const [sx, sy, lag, maxR] of [[27, 84, 0, 6], [128, 76, 16, 7], [46, 30, 30, 5], [116, 36, 40, 5]]) {
      const t = (f - lag + 48) % 48;
      if (t < 16) {
        const p = t / 16;
        sparkle(sx, sy - Math.round(p * 12), Math.round(maxR * Math.sin(p * Math.PI)));
      }
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 48) + 48) % 48);
  };
})();
return tool_elixir_gold_mono;
},
function(){
const tool_mana_crystal_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.5) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }
  function flush(fn) {
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      buf[i] = fn(i % S, (i / S) | 0);
      msk[i] = 0;
    }
    active.length = 0;
  }
  function poly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(5, Math.floor(x0)); y0 = Math.max(5, Math.floor(y0));
    x1 = Math.min(S - 6, Math.ceil(x1)); y1 = Math.min(S - 6, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        if (inPoly(x, y, pts)) { const i = row + x; msk[i] = 1; active.push(i); }
      }
    }
    flush(fn);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
    if (r >= 4) {
      plot(cx - 1, cy - 1, 2); plot(cx + 1, cy - 1, 2);
      plot(cx - 1, cy + 1, 2); plot(cx + 1, cy + 1, 2);
    }
  }

  function drawOctahedron(cx, cy, w, h, sweep, ridgeOffset) {
    const top = [cx, cy - h];
    const bot = [cx, cy + h];
    const left = [cx - w, cy - 2];
    const right = [cx + w, cy - 2];
    const mid = [cx + ridgeOffset, cy + 3];

    // Outer unified black outline + crisp faceted plane shading
    poly([top, right, bot, left], (x, y) => {
      // Sweeping magical pulse shimmer across crystal planes
      if (Math.abs((x - cx) * 0.7 + (y - cy) * 0.9 - sweep) < 7.5 && w > 18) return 2;

      // Exact geometric plane classification relative to inner ridge vertices
      const crossL = (mid[0] - left[0]) * (y - left[1]) - (mid[1] - left[1]) * (x - left[0]);
      const crossR = (right[0] - mid[0]) * (y - mid[1]) - (right[1] - mid[1]) * (x - mid[0]);
      const crossV = (mid[0] - top[0]) * (y - top[1]) - (mid[1] - top[1]) * (x - top[0]);
      const crossVB = (bot[0] - mid[0]) * (y - mid[1]) - (bot[1] - mid[1]) * (x - mid[0]);
      const isUpper = (x < mid[0] ? crossL < 0 : crossR < 0);

      // Sharp razor ink facet dividing lines
      const dMid = Math.min(
        Math.abs(crossL) / Math.hypot(mid[0] - left[0], mid[1] - left[1]),
        Math.abs(crossR) / Math.hypot(right[0] - mid[0], right[1] - mid[1])
      );
      if (dMid < 1.1) return 1;
      if (isUpper && Math.abs(crossV) / Math.hypot(mid[0] - top[0], mid[1] - top[1]) < 1.0) return 1;
      if (!isUpper && Math.abs(crossVB) / Math.hypot(bot[0] - mid[0], bot[1] - mid[1]) < 1.0) return 1;

      const tY = (y - (cy - h)) / (h * 2);
      if (isUpper && x < mid[0]) {
        // Blazing sunlit upper-left crystal facet
        if (w > 18 && x > cx - w * 0.65 && tY > 0.14 && tY < 0.42) return 2;
        return bayer(x, y) < 0.08 + tY * 0.18 ? 1 : 2;
      }
      if (isUpper) {
        // Airy crisp upper-right facet
        return bayer(x, y) < 0.30 + tY * 0.16 ? 1 : 2;
      }
      if (x < mid[0]) {
        // Rich mid-toned lower-left crystal facet
        if ((((x + y) % 8) + 8) % 8 === 0) return 1;
        return bayer(x, y) < 0.50 + (tY - 0.5) * 0.34 ? 1 : 2;
      }
      // Deep velvety sapphire shadow on lower-right crystal facet
      if ((((x - y) % 6) + 6) % 6 === 0) return 1;
      return bayer(x, y) < clamp(0.72 + (tY - 0.5) * 0.36, 0.58, 0.94) ? 1 : 2;
    });
  }

  function render(f) {
    buf.fill(0);
    const ph = (f / 44) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 6);
    const satBob = Math.round(Math.cos(ph) * 7);
    const sweep = ((f / 44) * 140) - 70;

    // Hovering arcane satellite shards flanking main crystal
    drawOctahedron(28, 62 - satBob, 11, 17, 999, -2);
    drawOctahedron(128, 96 + satBob, 10, 15, 999, 2);

    // Main heroic floating octagonal mana crystal
    drawOctahedron(78, 78 + bob, 37, 56, sweep, -4);

    // Tiny sharp glint sparkles pulsing near facet tips
    const s1 = f % 22;
    if (s1 < 10) sparkle(62, 48 + bob, Math.round(7 * Math.sin((s1 / 10) * Math.PI)));
    const s2 = (f + 11) % 22;
    if (s2 < 10) sparkle(108, 42 - satBob, Math.round(5 * Math.sin((s2 / 10) * Math.PI)));
    const s3 = (f + 6) % 22;
    if (s3 < 9) sparkle(44, 116 + bob, Math.round(5 * Math.sin((s3 / 9) * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 44) + 44) % 44);
  };
})();
return tool_mana_crystal_mono;
},
function(){
const tool_iron_key_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.5) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  // Transform around bow center for smooth weighty pendulum sway
  const PIV_X = 48, PIV_Y = 108;

  function render(f) {
    buf.fill(0);
    msk.fill(0);
    active.length = 0;

    const ph = (f / 48) * Math.PI * 2;
    const ang = -Math.PI * 0.25 + Math.sin(ph) * 0.065;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const glint = ((f / 48) * 145) - 22;

    // Build entire ornate antique wrought-iron skeleton key silhouette cleanly in rotated key-space (u,v)
    for (let y = 12; y <= 144; y++) {
      const row = y * S;
      for (let x = 12; x <= 144; x++) {
        const dx = x - PIV_X, dy = y - PIV_Y;
        const u = dx * ca + dy * sa; // along shaft toward bit teeth
        const v = -dx * sa + dy * ca; // perpendicular (+v down-right)

        let solid = false;
        // Classic gothic quatrefoil/oval bow handle with twin inner cutouts
        const dBow = Math.hypot(u / 23, v / 20);
        if (dBow <= 1.0) {
          solid = true;
          // Ornate inner cutouts leaving central iron bar
          if (Math.hypot((u + 6) / 6.8, (v - 6) / 5.4) < 1) solid = false;
          if (Math.hypot((u + 6) / 6.8, (v + 6) / 5.4) < 1) solid = false;
          if (Math.hypot((u - 7) / 6.2, v / 9.5) < 1) solid = false;
        }
        // Decorative bow outer nubs
        if (Math.hypot(u + 24, v) <= 5.2) solid = true;
        if (Math.hypot(u, Math.abs(v) - 21) <= 4.5) solid = true;

        // Sculpted twin collar rings separating bow from shaft
        if (u >= 21 && u <= 31 && Math.abs(v) <= 9.2) solid = true;
        if (u >= 32 && u <= 37 && Math.abs(v) <= 7.8) solid = true;

        // Solid cylindrical iron shaft
        if (u >= 20 && u <= 116 && Math.abs(v) <= 5.4) solid = true;
        // Rounded key tip endcap
        if (Math.hypot(u - 116, v) <= 5.6) solid = true;

        // Asymmetric dungeon notched bit teeth hanging off upper-right tip
        if (u >= 84 && u <= 112 && v >= 3 && v <= 26) {
          let cut = false;
          if (u > 92 && u < 98 && v > 14) cut = true;
          if (u > 103 && u < 109 && v > 17) cut = true;
          if (u > 86 && u < 90 && v > 19) cut = true;
          if (!cut) solid = true;
        }

        if (solid) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }

    // Thick antique black iron ink outline
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }

    // Weathered aged dark wrought-iron shading with hammered pits & sliding dull sheen
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      const x = i % S, y = (i / S) | 0;
      const dx = x - PIV_X, dy = y - PIV_Y;
      const u = dx * ca + dy * sa;
      const v = -dx * sa + dy * ca;

      if (Math.abs(u - glint) < 6.5) { buf[i] = 2; continue; }
      const pit = hash(x >> 1, y >> 1) > 0.88 ? 0.24 : 0;
      // Upper-left dull specular ridge along shaft and bow
      if (v < -2.4 && u > 18 && u < 116) {
        buf[i] = bayer(x, y) < 0.20 + pit ? 1 : 2;
        continue;
      }
      if (u >= 25 && u <= 27) { buf[i] = 1; continue; }
      if (u >= 31 && u <= 32.5) { buf[i] = 1; continue; }
      // Deep aged iron core shading
      let d = 0.56 + clamp(v / 14, -0.22, 0.26) + pit;
      if (v > 10 && u > 82) d += 0.14;
      buf[i] = bayer(x, y) < clamp(d, 0.28, 0.90) ? 1 : 2;
    }

    // Subtle antique dull sparkle near bit teeth
    const sp = f % 36;
    if (sp < 12) sparkle(116, 40, Math.round(5 * Math.sin((sp / 12) * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 48) + 48) % 48);
  };
})();
return tool_iron_key_mono;
},
function(){
const tool_treasure_map_roll_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.4) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }
  function flush(fn) {
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      buf[i] = fn(i % S, (i / S) | 0);
      msk[i] = 0;
    }
    active.length = 0;
  }
  function poly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(5, Math.floor(x0)); y0 = Math.max(5, Math.floor(y0));
    x1 = Math.min(S - 6, Math.ceil(x1)); y1 = Math.min(S - 6, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        if (inPoly(x, y, pts)) { const i = row + x; msk[i] = 1; active.push(i); }
      }
    }
    flush(fn);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  const CX = 78, CY = 78;
  const UX = Math.SQRT1_2, UY = -Math.SQRT1_2; // along scroll toward top-right
  const VX = -Math.SQRT1_2, VY = -Math.SQRT1_2; // perpendicular (+v upper-left lit face)

  function render(f) {
    buf.fill(0);
    const ph = (f / 48) * Math.PI * 2;
    const sw = Math.sin(ph) * 4.5;
    const glint = ((f / 48) * 140) - 70;

    // 1. Peeking unrolled lower-right corner map flap with ocean waves, dotted trail & X mark!
    const flap = [
      [74, 86], [116, 48], [134, 72], [114, 108], [90, 114]
    ];
    poly(flap, (x, y) => {
      // Tiny hand-drawn ocean wave lines
      if (y > 90 && y < 105 && x > 92 && x < 122) {
        const wy = Math.round(97 + Math.sin(x * 0.45) * 2.2);
        if (Math.abs(y - wy) < 0.8) return 1;
      }
      // Dotted treasure trail leading to X mark
      const trailY = 82 + (x - 94) * 0.25;
      if (x > 90 && x < 110 && Math.abs(y - trailY) < 1.2 && (x % 5 < 2)) return 1;
      // Bold iconic 'X' marks the spot!
      const xd = x - 115, yd = y - 76;
      if (Math.abs(xd) < 6 && Math.abs(yd) < 6 && (Math.abs(xd - yd) < 1.5 || Math.abs(xd + yd) < 1.5)) {
        return 1;
      }
      return bayer(x, y) < 0.14 + (hash(x >> 1, y >> 1) - 0.5) * 0.08 ? 1 : 2;
    });

    // 2. Main rolled antique parchment scroll cylinder
    for (let y = 16; y <= 140; y++) {
      const row = y * S;
      for (let x = 16; x <= 140; x++) {
        const dx = x - CX, dy = y - CY;
        const u = dx * UX + dy * UY;
        const v = dx * VX + dy * VY;
        if (u >= -54 && u <= 54 && Math.abs(v) <= 21) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    flush((x, y) => {
      const dx = x - CX, dy = y - CY;
      const u = dx * UX + dy * UY;
      const v = dx * VX + dy * VY;
      if (Math.abs(u - glint) < 7.0) return 2;
      // Cylindrical aged parchment shading with warm weathered edge speckle
      const grain = (hash(x >> 1, y >> 1) - 0.5) * 0.10;
      let d = 0.20 + ((21 - v) / 42) * 0.34 + grain;
      if (v > 7 && v < 15) return bayer(x, y) < 0.06 ? 1 : 2;
      if (Math.abs(u) > 49) d += 0.18;
      // Tight aged parchment lip crease line
      if (Math.abs(v + 8) < 0.9 && Math.abs(u) < 46) return 1;
      return bayer(x, y) < clamp(d, 0.05, 0.72) ? 1 : 2;
    });

    // 3. Spiral rolled cross-section ends (tight concentric curl lines!)
    for (const endU of [-54, 54]) {
      for (let y = 16; y <= 140; y++) {
        const row = y * S;
        for (let x = 16; x <= 140; x++) {
          const dx = x - CX, dy = y - CY;
          const u = dx * UX + dy * UY - endU;
          const v = dx * VX + dy * VY;
          if ((u / 9.5) * (u / 9.5) + (v / 21) * (v / 21) <= 1) {
            const i = row + x; msk[i] = 1; active.push(i);
          }
        }
      }
      flush((x, y) => {
        const dx = x - CX, dy = y - CY;
        const u = dx * UX + dy * UY - endU;
        const v = dx * VX + dy * VY;
        const r = Math.hypot(u / 9.5, v / 21);
        const a = Math.atan2(v / 21, u / 9.5);
        // Hollow dark inner scroll core
        if (r < 0.24) return 1;
        // Tight spiral paper layers
        const spiral = ((r * 3.8 + a / (Math.PI * 2)) % 1 + 1) % 1;
        if (spiral < 0.28) return 1;
        return bayer(x, y) < (endU > 0 ? 0.14 : 0.34) ? 1 : 2;
      });
    }

    // 4. Bold dark crimson ribbon band wrapping tightly around waist
    for (let y = 48; y <= 108; y++) {
      const row = y * S;
      for (let x = 48; x <= 108; x++) {
        const dx = x - CX, dy = y - CY;
        const u = dx * UX + dy * UY;
        const v = dx * VX + dy * VY;
        if (Math.abs(u) <= 7.8 && Math.abs(v) <= 22.8) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    flush((x, y) => {
      const dx = x - CX, dy = y - CY;
      const u = dx * UX + dy * UY;
      const v = dx * VX + dy * VY;
      if (Math.abs(Math.abs(u) - 5.2) < 0.9) return 2;
      return bayer(x, y) < (v > 4 ? 0.50 : 0.80) ? 1 : 2;
    });

    // Fluttering loose ribbon tails swaying in light breeze
    poly([
      [69, 66], [76, 62], [61 + sw, 40], [54 + sw, 45]
    ], (x, y) => bayer(x, y) < 0.62 ? 1 : 2);
    poly([
      [63, 73], [69, 77], [46 + sw * 0.8, 63], [42 + sw * 0.8, 55]
    ], (x, y) => bayer(x, y) < 0.72 ? 1 : 2);

    // Lush sculpted crimson bow loops & center knot
    poly([[64, 68], [52, 54], [64, 46], [73, 62]], (x, y) => bayer(x, y) < (x < 60 ? 0.44 : 0.76) ? 1 : 2);
    poly([[70, 72], [58, 86], [49, 76], [62, 65]], (x, y) => bayer(x, y) < (y < 75 ? 0.48 : 0.82) ? 1 : 2);
    poly([[62, 62], [74, 62], [74, 74], [62, 74]], (x, y) => bayer(x, y) < (y < 67 ? 0.46 : 0.82) ? 1 : 2);

    // Discovery sparkle twinkling over peeking treasure 'X' mark
    const sp = f % 32;
    if (sp < 12) sparkle(118, 64, Math.round(6 * Math.sin((sp / 12) * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 48) + 48) % 48);
  };
})();
return tool_treasure_map_roll_mono;
}
]);
