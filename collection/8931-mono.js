window.pixelBatch("8931-mono",[
function(){
const bld_stone_tower_mono = (() => {
  // 石の見張り塔 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint8Array(N);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-6) + xi)) hit = !hit;
    }
    return hit;
  }

  function poly(target, pts, fn, outline = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    const ix0 = Math.max(4, Math.floor(x0) - outline - 1);
    const ix1 = Math.min(S - 5, Math.ceil(x1) + outline + 1);
    const iy0 = Math.max(4, Math.floor(y0) - outline - 1);
    const iy1 = Math.min(S - 5, Math.ceil(y1) + outline + 1);
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) tmp[y * S + x] = inside(pts, x + 0.1, y + 0.1) ? fn(x, y) : 0;
    }
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * S + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) target[i] = 1;
        }
      }
    }
    for (let y = iy0; y <= iy1; y++) tmp.fill(0, y * S + ix0, y * S + ix1 + 1);
  }

  function rect(target, x, y, w, h, fn, outline = 1) {
    poly(target, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fn, outline);
  }

  function disc(target, cx, cy, r, fn, outline = 2) {
    const x0 = Math.max(4, Math.floor(cx - r) - outline - 1);
    const x1 = Math.min(S - 5, Math.ceil(cx + r) + outline + 1);
    const y0 = Math.max(4, Math.floor(cy - r) - outline - 1);
    const y1 = Math.min(S - 5, Math.ceil(cy + r) + outline + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) tmp[y * S + x] = fn(x, y);
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) target[i] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  // Ground shadow base
  poly(staticBuf, [[34, 136], [122, 136], [116, 141], [40, 141]], (x, y) => bayer(x, y) < 0.65 ? 1 : 2, 0);

  // Flagpole mast standing from roof peak
  rect(staticBuf, 76, 13, 4, 24, (x) => x === 77 ? 2 : 1, 1);
  disc(staticBuf, 78, 13, 3.0, () => 2, 1);

  // Slightly tapered cylindrical stone tower body with cylindrical woodcut shading
  poly(staticBuf, [[47, 75], [109, 75], [114, 137], [42, 137]], (x, y) => {
    const t = (y - 75) / 62;
    const hw = 31 + t * 5;
    const nx = (x - 78) / hw;
    // Slight arc along masonry courses for round cylinder feel
    const cy = y - Math.round((1 - nx * nx) * 2.5);
    const row = Math.floor(cy / 9);
    const mortarY = cy % 9 === 0;
    const mortarX = (x + (row % 2) * 8) % 16 === 0;
    if (mortarY || mortarX) return 1;
    const blockHash = hash(Math.floor((x + (row % 2) * 8) / 16), row);
    const shade = 0.14 + (nx + 1) * 0.34 + blockHash * 0.14 + (y < 82 ? 0.25 : 0);
    if (nx > 0.55 && (((x + y) % 4) === 0)) return 1;
    return bayer(x, y) < shade ? 1 : 2;
  }, 2);

  // Arched wooden door at tower base
  poly(staticBuf, [[68, 136], [68, 114], [71, 108], [78, 106], [85, 108], [88, 114], [88, 136]], (x, y) => {
    if (x === 74 || x === 81) return 1;
    if ((x - 84) ** 2 + (y - 122) ** 2 <= 2.2) return 2;
    return bayer(x, y) < 0.64 ? 1 : 2;
  }, 2);

  // Two arched narrow watch windows
  for (const [wx, wy] of [[61, 86], [90, 86]]) {
    poly(staticBuf, [[wx, wy + 13], [wx, wy + 3], [wx + 3, wy], [wx + 6, wy + 3], [wx + 6, wy + 13]], (x, y) => {
      if (y === wy + 12) return 2;
      return bayer(x, y) < 0.85 ? 1 : 2;
    }, 1);
  }

  // Corbel overhang ring + crenellated battlement crown
  rect(staticBuf, 41, 67, 74, 11, (x, y) => {
    const nx = (x - 78) / 37;
    if (y === 68) return 2;
    // Shadow brackets underneath
    if (y >= 74 && (x % 9) < 4) return 1;
    return bayer(x, y) < 0.26 + (nx + 1) * 0.28 ? 1 : 2;
  }, 2);

  // Battlement merlon teeth alternating open & raised
  for (let mx = 39; mx <= 107; mx += 13) {
    rect(staticBuf, mx, 59, 9, 10, (x, y) => {
      const nx = (x - 78) / 39;
      if (y === 60) return 2;
      return bayer(x, y) < 0.2 + (nx + 1) * 0.28 ? 1 : 2;
    }, 2);
  }

  // Conical dark slate shingle turret roof
  poly(staticBuf, [[38, 60], [78, 28], [118, 60]], (x, y) => {
    const t = (y - 28) / 32;
    const hw = Math.max(1, t * 40);
    const nx = (x - 78) / hw;
    // Curved shingle courses wrapping around cone
    const cy = y - Math.round((1 - nx * nx) * 3);
    const row = Math.floor((cy - 28) / 6);
    const ry = (cy - 28) % 6;
    const rx = (x + (row % 2) * 4) % 8;
    if (ry === 0 && nx < 0.35) return 2;
    if (ry === 5 || rx === 0) return 1;
    const shade = 0.38 + (nx + 1) * 0.28;
    return (((x - y) % 4 === 0 && nx > 0.1) || bayer(x, y) < shade) ? 1 : 2;
  }, 2);

  // Cute flanking foliage at base corners
  for (const [bx, by] of [[41, 131], [115, 131]]) {
    disc(staticBuf, bx, by, 7.5, (x, y) => bayer(x, y) < 0.4 + (y - (by - 7)) * 0.04 ? 1 : 2, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.set(staticBuf);

    // Animated waving swallowtail pennant flag rippling in the breeze
    const flagPts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const fx = 80 + t * 38;
      const wave = Math.sin(ph * 2 - t * 4.2) * (1.2 + t * 3.8);
      flagPts.push([fx, 14 + wave + t * 1.2]);
    }
    flagPts.push([108, 22 + Math.sin(ph * 2 - 3.0) * 3.2]);
    for (let i = 10; i >= 0; i--) {
      const t = i / 10;
      const fx = 80 + t * 38;
      const wave = Math.sin(ph * 2 - t * 4.2) * (1.2 + t * 3.8);
      flagPts.push([fx, 29 + wave - t * 1.5]);
    }
    poly(buf, flagPts, (x, y) => {
      const t = (x - 80) / 38;
      const slope = Math.cos(ph * 2 - t * 4.2);
      // Bold woodcut cloth folds: crisp white highlight crest vs dense hatched shadow trough
      if (slope > 0.55 && y < 23) return 2;
      return (((x + y) % 3 === 0) || bayer(x, y) < 0.66 - slope * 0.25) ? 1 : 2;
    }, 2);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_stone_tower_mono;
},
function(){
const bld_clock_house_mono = (() => {
  // 小さな時計店 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint8Array(N);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-6) + xi)) hit = !hit;
    }
    return hit;
  }

  function poly(target, pts, fn, outline = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    const ix0 = Math.max(4, Math.floor(x0) - outline - 1);
    const ix1 = Math.min(S - 5, Math.ceil(x1) + outline + 1);
    const iy0 = Math.max(4, Math.floor(y0) - outline - 1);
    const iy1 = Math.min(S - 5, Math.ceil(y1) + outline + 1);
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) tmp[y * S + x] = inside(pts, x + 0.1, y + 0.1) ? fn(x, y) : 0;
    }
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * S + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) target[i] = 1;
        }
      }
    }
    for (let y = iy0; y <= iy1; y++) tmp.fill(0, y * S + ix0, y * S + ix1 + 1);
  }

  function rect(target, x, y, w, h, fn, outline = 1) {
    poly(target, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fn, outline);
  }

  function disc(target, cx, cy, r, fn, outline = 2) {
    const x0 = Math.max(4, Math.floor(cx - r) - outline - 1);
    const x1 = Math.min(S - 5, Math.ceil(cx + r) + outline + 1);
    const y0 = Math.max(4, Math.floor(cy - r) - outline - 1);
    const y1 = Math.min(S - 5, Math.ceil(cy + r) + outline + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) tmp[y * S + x] = fn(x, y);
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) target[i] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function line(target, x0, y0, x1, y1, val, w = 2) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n);
      const py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) {
        for (let dx = 0; dx < w; dx++) {
          const tx = px + dx, ty = py + dy;
          if (tx >= 4 && ty >= 4 && tx <= S - 5 && ty <= S - 5) target[ty * S + tx] = val;
        }
      }
    }
  }

  // Ground shadow base
  poly(staticBuf, [[30, 134], [126, 134], [122, 139], [34, 139]], (x, y) => bayer(x, y) < 0.65 ? 1 : 2, 0);

  // Cute fairytale finial spire at roof apex
  rect(staticBuf, 77, 13, 2, 10, () => 1, 1);
  disc(staticBuf, 78, 13, 2.5, () => 2, 1);

  // Main bright plaster fairytale gable house body
  poly(staticBuf, [[42, 74], [78, 29], [114, 74], [114, 134], [42, 134]], (x, y) => {
    if (y >= 125) return bayer(x, y) < 0.56 ? 1 : 2;
    return bayer(x, y) < 0.05 ? 1 : 2;
  }, 2);

  // Half-timber dark brown beams framing facade
  rect(staticBuf, 42, 74, 5, 60, (x, y) => (x === 43 || y % 6 === 0) ? 2 : 1, 0);
  rect(staticBuf, 109, 74, 5, 60, (x, y) => (x === 110 || y % 6 === 0) ? 2 : 1, 0);
  rect(staticBuf, 42, 91, 72, 5, (x, y) => y === 92 ? 2 : 1, 1);
  // Angled gable corner braces
  line(staticBuf, 47, 74, 61, 91, 1, 4);
  line(staticBuf, 109, 74, 95, 91, 1, 4);
  line(staticBuf, 47, 74, 58, 56, 1, 3);
  line(staticBuf, 109, 74, 98, 56, 1, 3);

  // Steep pitched scalloped fairytale gable roof overhanging facade
  poly(staticBuf, [[25, 77], [78, 20], [131, 77], [123, 81], [78, 33], [33, 81]], (x, y) => {
    const row = Math.floor((y - 20) / 8);
    const ry = (y - 20) % 8;
    const rx = (x + (row % 2) * 5) % 10;
    if (ry === 0) return 2;
    if (ry === 7 || rx === 0) return 1;
    const side = x > 78 ? 0.14 : 0;
    return bayer(x, y) < 0.56 + side ? 1 : 2;
  }, 2);

  // Arched wooden door on left lower wall
  poly(staticBuf, [[51, 133], [51, 106], [54, 101], [60, 99], [66, 101], [69, 106], [69, 133]], (x, y) => {
    if (x === 57 || x === 63) return 1;
    if ((x - 65) ** 2 + (y - 118) ** 2 <= 2.2) return 2;
    return bayer(x, y) < 0.62 ? 1 : 2;
  }, 2);

  // Large iconic clock bezel mounted prominently in gable center
  disc(staticBuf, 78, 66, 20.5, (x, y) => {
    const d = Math.hypot(x - 78, y - 66);
    if (d > 17.5) return ((x + y) % 4 === 0) ? 2 : 1; // ornate dark bezel rim
    if (d > 15.8) return 1;
    return 2; // crisp pure white dial face
  }, 2);

  // 12 crisp clock hour ticks around dial
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const r0 = i % 3 === 0 ? 11.5 : 13.0;
    const r1 = 15.0;
    line(staticBuf, 78 + Math.cos(a) * r0, 66 + Math.sin(a) * r0, 78 + Math.cos(a) * r1, 66 + Math.sin(a) * r1, 1, i % 3 === 0 ? 2 : 1);
  }

  // Pendulum glass showcase box on right lower wall
  rect(staticBuf, 74, 98, 30, 30, (x, y) => {
    if (x < 77 || x >= 101 || y < 101 || y >= 125) return 1;
    return bayer(x, y) < 0.78 ? 1 : 2;
  }, 1);

  // Corner garden shrubs flanking base
  for (const [bx, by] of [[39, 128], [116, 128]]) {
    disc(staticBuf, bx, by, 7.5, (x, y) => bayer(x, y) < 0.42 + (y - (by - 7)) * 0.04 ? 1 : 2, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.set(staticBuf);

    // Animated ticking clock hands (step-tick motion for unmistakable clockwork feel!)
    const tick = Math.floor(f / 4); // 12 crisp ticks per loop
    const minAng = (tick / 12) * Math.PI * 2 - Math.PI / 2;
    const hrAng = ((2 + tick / 12) / 12) * Math.PI * 2 - Math.PI / 2;
    line(buf, 78, 66, 78 + Math.cos(hrAng) * 8.5, 66 + Math.sin(hrAng) * 8.5, 1, 2);
    line(buf, 78, 66, 78 + Math.cos(minAng) * 12.2, 66 + Math.sin(minAng) * 12.2, 1, 2);
    disc(buf, 78, 66, 2.2, () => 2, 1);

    // Animated brass-and-white pendulum swinging smoothly inside showcase box
    const swingAng = Math.sin(ph * 2) * 0.42;
    const px = 89 + Math.sin(swingAng) * 15;
    const py = 102 + Math.cos(swingAng) * 15;
    line(buf, 89, 102, px, py, 2, 1);
    disc(buf, px, py, 3.6, (x, y) => (x < px && y < py) ? 2 : (bayer(x, y) < 0.35 ? 1 : 2), 1);

    // Crisp subtle glass sheen line over pendulum pane
    line(buf, 79, 109, 86, 102, 2, 1);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_clock_house_mono;
},
function(){
const bld_log_cabin_mono = (() => {
  // 森のログハウス 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint8Array(N);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-6) + xi)) hit = !hit;
    }
    return hit;
  }

  function poly(target, pts, fn, outline = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    const ix0 = Math.max(4, Math.floor(x0) - outline - 1);
    const ix1 = Math.min(S - 5, Math.ceil(x1) + outline + 1);
    const iy0 = Math.max(4, Math.floor(y0) - outline - 1);
    const iy1 = Math.min(S - 5, Math.ceil(y1) + outline + 1);
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) tmp[y * S + x] = inside(pts, x + 0.1, y + 0.1) ? fn(x, y) : 0;
    }
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * S + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) target[i] = 1;
        }
      }
    }
    for (let y = iy0; y <= iy1; y++) tmp.fill(0, y * S + ix0, y * S + ix1 + 1);
  }

  function rect(target, x, y, w, h, fn, outline = 1) {
    poly(target, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fn, outline);
  }

  function disc(target, cx, cy, r, fn, outline = 2) {
    const x0 = Math.max(4, Math.floor(cx - r) - outline - 1);
    const x1 = Math.min(S - 5, Math.ceil(cx + r) + outline + 1);
    const y0 = Math.max(4, Math.floor(cy - r) - outline - 1);
    const y1 = Math.min(S - 5, Math.ceil(cy + r) + outline + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) tmp[y * S + x] = fn(x, y);
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) target[i] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function logShade(x, y, rowH = 8) {
    const ly = (y - 42) % rowH;
    // Cylindrical horizontal log shading: crisp seam, white sunlit top roll, textured bark underside
    if (ly === 0 || ly === rowH - 1) return 1;
    if (ly === 1 || ly === 2) return bayer(x, y) < 0.12 ? 1 : 2;
    if (ly >= rowH - 3) return bayer(x, y) < 0.56 ? 1 : 2;
    const grain = (Math.floor(x / 7) + Math.floor(y / rowH)) % 3 === 0 && ly === 4;
    return (grain || bayer(x, y) < 0.28) ? 1 : 2;
  }

  // Ground shadow base
  poly(staticBuf, [[20, 134], [136, 134], [132, 139], [24, 139]], (x, y) => bayer(x, y) < 0.65 ? 1 : 2, 0);

  // Cobblestone chimney rising on right roof side
  rect(staticBuf, 102, 34, 17, 36, (x, y) => {
    const row = Math.floor(y / 6);
    const bx = (x + (row % 2) * 5) % 9;
    const by = y % 6;
    if (by === 0 || bx === 0) return 1;
    return bayer(x, y) < 0.34 + (x > 111 ? 0.18 : 0) ? 1 : 2;
  }, 2);
  rect(staticBuf, 99, 31, 23, 5, (x, y) => y === 32 ? 2 : 1, 2);

  // Main horizontal log cabin gable body
  poly(staticBuf, [[30, 74], [78, 39], [126, 74], [126, 134], [30, 134]], (x, y) => logShade(x, y, 8), 2);

  // Interlocking protruding round log ends along left & right walls!
  for (let ly = 78; ly <= 126; ly += 8) {
    disc(staticBuf, 28, ly, 4.2, (x, y) => {
      const d = Math.hypot(x - 28, y - ly);
      return (d < 1.2 || (d > 2.4 && d < 3.2)) ? 1 : 2;
    }, 1);
    disc(staticBuf, 128, ly, 4.2, (x, y) => {
      const d = Math.hypot(x - 128, y - ly);
      return (d < 1.2 || (d > 2.4 && d < 3.2)) ? 1 : 2;
    }, 1);
  }

  // Thick forest-green gabled roof with overlapping scalloped wood shingles
  poly(staticBuf, [[17, 81], [78, 34], [139, 81], [131, 86], [78, 45], [25, 86]], (x, y) => {
    const row = Math.floor((y - 34) / 7);
    const ry = (y - 34) % 7;
    const rx = (x + (row % 2) * 5) % 10;
    if (ry === 0) return 2;
    if (ry === 6 || rx === 0) return 1;
    const shade = x > 78 ? 0.64 : 0.46;
    return (((x + y) % 4 === 0 && x > 78) || bayer(x, y) < shade) ? 1 : 2;
  }, 2);

  // Wooden front porch plank deck
  rect(staticBuf, 44, 129, 68, 6, (x, y) => (y === 130 ? 2 : (x % 8 === 0 ? 1 : (bayer(x, y) < 0.35 ? 1 : 2))), 1);

  // Cozy wooden cabin door centered on facade
  rect(staticBuf, 67, 94, 22, 36, (x, y) => {
    if (x === 74 || x === 81) return 1;
    if ((x - 84) ** 2 + (y - 113) ** 2 <= 2.3) return 2;
    if ((x - 84) ** 2 + (y - 113) ** 2 <= 5.5) return 1;
    return bayer(x, y) < 0.56 ? 1 : 2;
  }, 2);
  // Cute timber door awning
  poly(staticBuf, [[63, 94], [78, 86], [93, 94]], (x, y) => y < 90 ? 2 : 1, 1);

  // Flanking wood-framed glowing windows
  for (const wx of [40, 96]) {
    rect(staticBuf, wx, 97, 20, 18, (x, y) => {
      if (x < wx + 3 || x >= wx + 17 || y < 100 || y >= 112) return 1;
      if (x === wx + 10 || y === 106) return 1;
      if (x + y === wx + 106 || x + y === wx + 107) return 2;
      return bayer(x, y) < 0.16 ? 1 : 2;
    }, 1);
  }

  // Round forest bushes tucked by cabin corners
  for (const [bx, by] of [[24, 128], [132, 128]]) {
    disc(staticBuf, bx, by, 8.2, (x, y) => {
      const ny = (y - (by - 8)) / 16;
      return bayer(x, y) < 0.36 + ny * 0.54 ? 1 : 2;
    }, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(staticBuf);

    // Gentle rising puffy chimney woodsmoke drifting softly upward
    for (let k = 0; k < 4; k++) {
      const life = ((f / 48) + k * 0.25) % 1;
      const sx = 110 + Math.sin(life * Math.PI * 2 + k) * 4.5 + life * 8;
      const sy = 28 - life * 17;
      const r = 3.0 + Math.sin(life * Math.PI) * 3.5;
      disc(buf, sx, sy, r, (x, y) => {
        const ny = (y - (sy - r)) / (r * 2);
        return ny > 0.66 && bayer(x, y) < 0.34 ? 1 : 2;
      }, 2);
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_log_cabin_mono;
},
function(){
const bld_flower_shop_mono = (() => {
  // 街の花屋 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint8Array(N);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-6) + xi)) hit = !hit;
    }
    return hit;
  }

  function poly(target, pts, fn, outline = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    const ix0 = Math.max(4, Math.floor(x0) - outline - 1);
    const ix1 = Math.min(S - 5, Math.ceil(x1) + outline + 1);
    const iy0 = Math.max(4, Math.floor(y0) - outline - 1);
    const iy1 = Math.min(S - 5, Math.ceil(y1) + outline + 1);
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) tmp[y * S + x] = inside(pts, x + 0.1, y + 0.1) ? fn(x, y) : 0;
    }
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * S + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) target[i] = 1;
        }
      }
    }
    for (let y = iy0; y <= iy1; y++) tmp.fill(0, y * S + ix0, y * S + ix1 + 1);
  }

  function rect(target, x, y, w, h, fn, outline = 1) {
    poly(target, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fn, outline);
  }

  function disc(target, cx, cy, r, fn, outline = 2) {
    const x0 = Math.max(4, Math.floor(cx - r) - outline - 1);
    const x1 = Math.min(S - 5, Math.ceil(cx + r) + outline + 1);
    const y0 = Math.max(4, Math.floor(cy - r) - outline - 1);
    const y1 = Math.min(S - 5, Math.ceil(cy + r) + outline + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) tmp[y * S + x] = fn(x, y);
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) target[i] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function drawFlower(target, cx, cy, darkTone) {
    // 5-petal crisp blossom head + stem
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      disc(target, cx + Math.cos(a) * 3.0, cy + Math.sin(a) * 3.0, 2.3, (x, y) => {
        return darkTone ? (bayer(x, y) < 0.48 ? 1 : 2) : 2;
      }, 1);
    }
    disc(target, cx, cy, 1.8, () => darkTone ? 2 : 1, 0);
  }

  // Ground shadow base
  poly(staticBuf, [[20, 134], [136, 134], [132, 139], [24, 139]], (x, y) => bayer(x, y) < 0.65 ? 1 : 2, 0);

  // Clean sunlit plaster florist storefront
  rect(staticBuf, 30, 74, 96, 60, (x, y) => {
    if (y < 81) return bayer(x, y) < 0.56 - (y - 74) * 0.06 ? 1 : 2;
    if (y >= 122) {
      if (x % 10 === 0) return 1;
      return bayer(x, y) < 0.25 ? 1 : 2;
    }
    return bayer(x, y) < 0.04 ? 1 : 2;
  }, 2);

  // Large bright florist display glass
  rect(staticBuf, 38, 84, 48, 30, (x, y) => {
    if (x < 41 || x >= 83 || y < 87 || y >= 111) return 1;
    // Diagonal bright sheen reflection lines
    if ((x + y >= 145 && x + y <= 148) || x + y === 152) return 2;
    return bayer(x, y) < 0.34 ? 1 : 2;
  }, 1);
  rect(staticBuf, 61, 86, 2, 26, () => 1, 0);

  // Shop door on right with glass pane & knob
  rect(staticBuf, 94, 84, 24, 50, (x, y) => {
    if (x >= 98 && x <= 114 && y >= 88 && y <= 108) {
      return (x + y === 198 || x + y === 199) ? 2 : (bayer(x, y) < 0.32 ? 1 : 2);
    }
    if ((x - 98) ** 2 + (y - 117) ** 2 <= 2.3) return 2;
    if ((x - 98) ** 2 + (y - 117) ** 2 <= 5.5) return 1;
    return bayer(x, y) < 0.42 ? 1 : 2;
  }, 2);

  // Gently sloped pale green tile roof
  poly(staticBuf, [[29, 55], [40, 32], [116, 32], [127, 55]], (x, y) => {
    const row = Math.floor((y - 32) / 6);
    const ry = (y - 32) % 6;
    const rx = (x + (row % 2) * 5) % 10;
    if (ry === 0) return 2;
    if (ry === 5 || rx === 0) return 1;
    return bayer(x, y) < 0.28 + (x > 96 ? 0.14 : 0) ? 1 : 2;
  }, 2);

  // Alternating striped scalloped florist awning
  poly(staticBuf, [
    [22, 74], [29, 55], [127, 55], [134, 74],
    [127, 78], [120, 74], [113, 78], [106, 74], [99, 78], [92, 74],
    [85, 78], [78, 74], [71, 78], [64, 74], [57, 78], [50, 74],
    [43, 78], [36, 74], [29, 78]
  ], (x, y) => {
    const slant = (x - 78) * (1 - (y - 55) / 23) * 0.12;
    const band = Math.floor((x + slant - 22) / 11);
    if (y === 70) return 1;
    return (band % 2 === 0) ? (bayer(x, y) < 0.56 ? 1 : 2) : 2;
  }, 2);

  // Hanging floral emblem wreath centered under awning
  disc(staticBuf, 78, 79, 5.5, (x, y) => Math.hypot(x - 78, y - 79) < 2.6 ? 2 : 1, 1);

  // Wooden stepped flower planter shelf along front left
  rect(staticBuf, 28, 120, 62, 14, (x, y) => {
    if (y === 121) return 2;
    if (x % 15 === 0) return 1;
    return bayer(x, y) < 0.48 ? 1 : 2;
  }, 2);

  // 4 terracotta flower pots perched on shelf
  const pots = [37, 53, 69, 84];
  for (const px of pots) {
    poly(staticBuf, [[px - 5, 114], [px + 5, 114], [px + 4, 122], [px - 4, 122]], (x, y) => {
      if (y === 115) return 2;
      return bayer(x, y) < 0.52 ? 1 : 2;
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.set(staticBuf);

    // Gently swaying blossoms perched above each pot
    pots.forEach((px, idx) => {
      const sway = Math.round(Math.sin(ph + idx * 1.1) * 1.5);
      // Leafy stem base
      for (let sy = 107; sy <= 114; sy++) {
        buf[sy * S + (px + Math.round(sway * (114 - sy) / 7))] = 1;
      }
      drawFlower(buf, px + sway, 105 + (idx % 2), idx % 2 === 1);
    });

    // Small charming butterfly fluttering lazily above the flower boxes
    const bx = 56 + Math.sin(ph) * 26;
    const by = 92 + Math.sin(ph * 2) * 8;
    const flap = Math.abs(Math.sin(ph * 8));
    const ww = Math.max(1.5, 4.2 * flap);
    disc(buf, bx - ww, by - 1, 2.8, () => 2, 1);
    disc(buf, bx + ww, by - 1, 2.8, () => 2, 1);
    buf[Math.round(by) * S + Math.round(bx)] = 1;

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_flower_shop_mono;
},
function(){
const bld_bus_stop_hut_mono = (() => {
  // 小さなバス停 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint8Array(N);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-6) + xi)) hit = !hit;
    }
    return hit;
  }

  function poly(target, pts, fn, outline = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    const ix0 = Math.max(4, Math.floor(x0) - outline - 1);
    const ix1 = Math.min(S - 5, Math.ceil(x1) + outline + 1);
    const iy0 = Math.max(4, Math.floor(y0) - outline - 1);
    const iy1 = Math.min(S - 5, Math.ceil(y1) + outline + 1);
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) tmp[y * S + x] = inside(pts, x + 0.1, y + 0.1) ? fn(x, y) : 0;
    }
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * S + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) target[i] = 1;
        }
      }
    }
    for (let y = iy0; y <= iy1; y++) tmp.fill(0, y * S + ix0, y * S + ix1 + 1);
  }

  function rect(target, x, y, w, h, fn, outline = 1) {
    poly(target, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fn, outline);
  }

  function disc(target, cx, cy, r, fn, outline = 2) {
    const x0 = Math.max(4, Math.floor(cx - r) - outline - 1);
    const x1 = Math.min(S - 5, Math.ceil(cx + r) + outline + 1);
    const y0 = Math.max(4, Math.floor(cy - r) - outline - 1);
    const y1 = Math.min(S - 5, Math.ceil(cy + r) + outline + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) tmp[y * S + x] = fn(x, y);
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) target[i] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  // Sidewalk curb base platform
  rect(staticBuf, 16, 121, 124, 9, (x, y) => {
    if (y === 122) return 2;
    if (x % 24 === 0) return 1;
    return bayer(x, y) < 0.28 + (y > 126 ? 0.28 : 0) ? 1 : 2;
  }, 2);
  poly(staticBuf, [[18, 130], [138, 130], [134, 135], [22, 135]], (x, y) => bayer(x, y) < 0.65 ? 1 : 2, 0);

  // Glass back wall panels inside shelter
  for (const gx of [32, 68]) {
    rect(staticBuf, gx, 62, 33, 56, (x, y) => {
      if (y === 90) return 1;
      // Crisp diagonal glass shine streaks
      if ((x + y >= gx + 96 && x + y <= gx + 100) || x + y === gx + 104) return 2;
      return bayer(x, y) < 0.14 ? 1 : 2;
    }, 1);
  }

  // Sturdy steel support posts & cross frame
  for (const px of [27, 64, 100]) {
    rect(staticBuf, px, 58, 5, 64, (x) => x === px + 1 ? 2 : (bayer(x, px) < 0.6 ? 1 : 2), 1);
  }
  rect(staticBuf, 27, 115, 78, 4, () => 1, 0);

  // Friendly wooden slatted bench inside shelter
  rect(staticBuf, 34, 96, 62, 10, (x, y) => {
    if (y === 100) return 1;
    return bayer(x, y) < 0.44 ? 1 : 2;
  }, 1);
  rect(staticBuf, 36, 109, 58, 5, (x, y) => y === 110 ? 2 : (bayer(x, y) < 0.56 ? 1 : 2), 1);
  rect(staticBuf, 39, 106, 4, 16, () => 1, 0);
  rect(staticBuf, 87, 106, 4, 16, () => 1, 0);

  // Sloped ribbed shelter roof canopy
  poly(staticBuf, [[20, 62], [30, 44], [103, 44], [112, 62]], (x, y) => {
    if (y === 59 || y === 60) return 1;
    const rib = ((x - 20) % 10) === 0;
    const topLit = y < 48;
    if (topLit) return 2;
    return (rib || bayer(x, y) < 0.42 + (y - 44) * 0.01) ? 1 : 2;
  }, 2);
  rect(staticBuf, 19, 57, 94, 5, (x, y) => y === 58 ? 2 : (bayer(x, y) < 0.5 ? 1 : 2), 2);

  // Bus stop signpost pole on right side
  rect(staticBuf, 121, 56, 4, 65, (x) => x === 122 ? 2 : 1, 1);
  rect(staticBuf, 118, 117, 10, 5, () => 1, 1);

  // Circular graphic bus stop sign emblem (NO text!)
  disc(staticBuf, 123, 46, 14.5, (x, y) => {
    const d = Math.hypot(x - 123, y - 46);
    if (d > 11.2) return bayer(x, y) < 0.65 ? 1 : 2; // dark outer ring
    if (d > 9.4) return 1;
    return 2; // clean white interior disc
  }, 2);
  // Minimal iconic bus pictogram inside sign (zero letters)
  rect(staticBuf, 116, 41, 14, 9, (x, y) => {
    if (x >= 118 && x <= 128 && y >= 43 && y <= 46) return 2;
    return 1;
  }, 0);
  buf[0] = 0;
  staticBuf[51 * S + 119] = 1; staticBuf[51 * S + 127] = 1;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.set(staticBuf);

    // Swaying cute little leaf sprig resting on top-left corner of shelter roof
    const sway = Math.round(Math.sin(ph) * 2.2);
    poly(buf, [[26, 44], [21 + sway, 35], [27 + sway, 32], [32 + sway, 38]], (x, y) => {
      return (x + y) % 3 === 0 ? 1 : (bayer(x, y) < 0.25 ? 1 : 2);
    }, 1);
    poly(buf, [[29, 44], [32 - Math.round(sway * 0.5), 37], [37 - Math.round(sway * 0.5), 40]], () => 2, 1);

    // Crisp twinkling sparkle glint on the circular bus stop sign!
    const t = f % 24;
    if (t < 8) {
      const r = t < 4 ? t + 2 : 9 - t;
      const sx = 132, sy = 36;
      for (let i = -r - 1; i <= r + 1; i++) {
        for (const [px, py] of [[sx + i, sy - 1], [sx + i, sy + 1], [sx - 1, sy + i], [sx + 1, sy + i]]) {
          if (px >= 4 && py >= 4 && px <= S - 5 && py <= S - 5) buf[py * S + px] = 1;
        }
      }
      for (let i = -r; i <= r; i++) {
        buf[sy * S + sx + i] = 2;
        buf[(sy + i) * S + sx] = 2;
      }
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_bus_stop_hut_mono;
},
function(){
const bld_camp_tent_blue_mono = (() => {
  // 青い三角テント 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint8Array(N);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-6) + xi)) hit = !hit;
    }
    return hit;
  }

  function poly(target, pts, fn, outline = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    const ix0 = Math.max(4, Math.floor(x0) - outline - 1);
    const ix1 = Math.min(S - 5, Math.ceil(x1) + outline + 1);
    const iy0 = Math.max(4, Math.floor(y0) - outline - 1);
    const iy1 = Math.min(S - 5, Math.ceil(y1) + outline + 1);
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) tmp[y * S + x] = inside(pts, x + 0.1, y + 0.1) ? fn(x, y) : 0;
    }
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * S + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) target[i] = 1;
        }
      }
    }
    for (let y = iy0; y <= iy1; y++) tmp.fill(0, y * S + ix0, y * S + ix1 + 1);
  }

  function rect(target, x, y, w, h, fn, outline = 1) {
    poly(target, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fn, outline);
  }

  function disc(target, cx, cy, r, fn, outline = 2) {
    const x0 = Math.max(4, Math.floor(cx - r) - outline - 1);
    const x1 = Math.min(S - 5, Math.ceil(cx + r) + outline + 1);
    const y0 = Math.max(4, Math.floor(cy - r) - outline - 1);
    const y1 = Math.min(S - 5, Math.ceil(cy + r) + outline + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) tmp[y * S + x] = fn(x, y);
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) target[i] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function line(target, x0, y0, x1, y1, val, w = 2) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n);
      const py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) {
        for (let dx = 0; dx < w; dx++) {
          const tx = px + dx, ty = py + dy;
          if (tx >= 4 && ty >= 4 && tx <= S - 5 && ty <= S - 5) target[ty * S + tx] = val;
        }
      }
    }
  }

  // Ground shadow base
  poly(staticBuf, [[16, 129], [140, 129], [134, 136], [22, 136]], (x, y) => bayer(x, y) < 0.68 ? 1 : 2, 0);

  // Flagpole mast at tent apex
  rect(staticBuf, 76, 14, 4, 28, (x) => x === 77 ? 2 : 1, 1);
  disc(staticBuf, 78, 14, 2.5, () => 2, 1);

  // Guy lines anchored into tent stakes on left and right
  line(staticBuf, 44, 96, 20, 128, 1, 2);
  line(staticBuf, 112, 96, 136, 128, 1, 2);
  rect(staticBuf, 17, 125, 4, 8, () => 1, 0);
  rect(staticBuf, 135, 125, 4, 8, () => 1, 0);

  // Side perspective receding tent wall on right (darker cross-hatched blue/white stripes)
  poly(staticBuf, [[78, 38], [103, 42], [134, 129], [114, 129]], (x, y) => {
    const t = (y - 38) / 91;
    const stripe = Math.floor((x - (78 + t * 20)) / 9);
    if (stripe % 2 === 0) return (((x + y) % 3 === 0) || bayer(x, y) < 0.72) ? 1 : 2;
    return bayer(x, y) < 0.34 ? 1 : 2;
  }, 2);

  // Main front A-frame tent canopy with crisp alternating blue & white stripes!
  poly(staticBuf, [[78, 38], [122, 129], [34, 129]], (x, y) => {
    const t = Math.max(0.08, (y - 38) / 91);
    // Perspective stripes fanning from apex
    const fan = (x - 78) / t;
    const band = Math.floor((fan + 44) / 14);
    if (band % 2 === 0) {
      // Deep woodcut "blue" tent stripe with diagonal line engraving
      return (((x - y) % 4 === 0) || bayer(x, y) < 0.62) ? 1 : 2;
    }
    return bayer(x, y) < 0.06 ? 1 : 2;
  }, 2);

  // Parted tent doorway dark interior cutout (overlaid with animated lantern glow)
  poly(staticBuf, [[78, 62], [102, 129], [54, 129]], (x, y) => bayer(x, y) < 0.85 ? 1 : 2, 2);

  // Rolled-back curved front canvas door flaps framing opening
  poly(staticBuf, [[78, 62], [58, 129], [46, 126], [56, 102]], (x, y) => bayer(x, y) < 0.14 ? 1 : 2, 2);
  poly(staticBuf, [[78, 62], [98, 129], [110, 126], [100, 102]], (x, y) => bayer(x, y) < 0.28 ? 1 : 2, 2);

  // Cute round mossy rocks/tufts anchoring tent base
  for (const [rx, ry, rr] of [[28, 128, 6], [38, 130, 5], [118, 130, 5], [128, 128, 6]]) {
    disc(staticBuf, rx, ry, rr, (x, y) => bayer(x, y) < 0.35 + (y - (ry - rr)) * 0.06 ? 1 : 2, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.set(staticBuf);

    // Animated warm flickering lantern glow inside tent doorway
    const glowR = 19 + Math.sin(ph * 3) * 3.5;
    const lx = 78, ly = 113;
    for (let y = 74; y <= 128; y++) {
      for (let x = 58; x <= 98; x++) {
        // Clip strictly inside tent opening triangle
        const halfW = (y - 62) * 20 / 67;
        if (Math.abs(x - 78) > halfW - 1) continue;
        const d = Math.hypot(x - lx, y - ly);
        if (d < glowR * 0.45) buf[y * S + x] = 2;
        else if (d < glowR) buf[y * S + x] = bayer(x, y) < (d / glowR) * 0.85 ? 1 : 2;
        else buf[y * S + x] = bayer(x, y) < 0.88 ? 1 : 2;
      }
    }
    // Small hanging lantern silhouette glowing crisp white center
    rect(buf, 75, 111, 6, 8, (x, y) => (x >= 76 && x <= 79 && y >= 113 && y <= 116) ? 2 : 1, 1);

    // Animated fluttering pennant flag at peak
    const fPts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const fx = 80 + t * 34;
      const wy = Math.sin(ph * 2 - t * 3.8) * (1 + t * 3.2);
      fPts.push([fx, 15 + wy + t * 4.5]);
    }
    for (let i = 8; i >= 0; i--) {
      const t = i / 8;
      const fx = 80 + t * 34;
      const wy = Math.sin(ph * 2 - t * 3.8) * (1 + t * 3.2);
      fPts.push([fx, 29 + wy - t * 5.0]);
    }
    poly(buf, fPts, (x, y) => {
      const t = (x - 80) / 34;
      const ridge = Math.cos(ph * 2 - t * 3.8);
      return (ridge > 0.45 && y < 22) ? 2 : (((x + y) % 3 === 0) || bayer(x, y) < 0.56 ? 1 : 2);
    }, 2);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_camp_tent_blue_mono;
},
function(){
const veh_red_sedan_mono = (() => {
  // 赤い乗用車 12fps・24コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-6) + xi)) hit = !hit;
    }
    return hit;
  }

  function poly(pts, fn, outline = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    const ix0 = Math.max(4, Math.floor(x0) - outline - 1);
    const ix1 = Math.min(S - 5, Math.ceil(x1) + outline + 1);
    const iy0 = Math.max(4, Math.floor(y0) - outline - 1);
    const iy1 = Math.min(S - 5, Math.ceil(y1) + outline + 1);
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) tmp[y * S + x] = inside(pts, x + 0.1, y + 0.1) ? fn(x, y) : 0;
    }
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) buf[i] = 1;
        }
      }
    }
    for (let y = iy0; y <= iy1; y++) tmp.fill(0, y * S + ix0, y * S + ix1 + 1);
  }

  function disc(cx, cy, r, fn, outline = 2) {
    const x0 = Math.max(4, Math.floor(cx - r) - outline - 1);
    const x1 = Math.min(S - 5, Math.ceil(cx + r) + outline + 1);
    const y0 = Math.max(4, Math.floor(cy - r) - outline - 1);
    const y1 = Math.min(S - 5, Math.ceil(cy + r) + outline + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) tmp[y * S + x] = fn(x, y);
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) buf[i] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function drawWheel(wx, wy, rot) {
    disc(wx, wy, 15.5, (x, y) => {
      const dx = x - wx, dy = y - wy;
      const d = Math.hypot(dx, dy);
      if (d > 10.2) {
        // Rotating tire tread groove notches
        const a = Math.atan2(dy, dx) + rot;
        const notch = Math.sin(a * 10) > 0.72 && d > 13.5;
        return notch ? 2 : 1;
      }
      if (d > 8.2) return 1;
      // Bright hubcap face with 5 crisp rotating spokes
      const a = Math.atan2(dy, dx) + rot;
      const spoke = Math.abs(Math.sin(a * 2.5)) < 0.25 && d > 2.8;
      if (d < 2.8) return 1;
      return spoke ? 1 : 2;
    }, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 2.0);
    const wheelRot = -ph; // rotates cleanly forward (left)
    buf.fill(0);

    // Ground contact shadow ellipse underneath wheels
    for (let y = 113; y <= 120; y++) {
      for (let x = 22; x <= 134; x++) {
        if (Math.hypot((x - 78) / 56, (y - 116.5) / 3.5) <= 1) {
          buf[y * S + x] = bayer(x, y) < 0.65 ? 1 : 2;
        }
      }
    }

    // Crisp rounded compact sedan body silhouette (facing left)
    const bodyPts = [
      [18, 99 + bob], [19, 82 + bob], [26, 74 + bob], [48, 70 + bob],
      [62, 51 + bob], [73, 46 + bob], [107, 46 + bob], [119, 53 + bob],
      [130, 71 + bob], [139, 77 + bob], [140, 99 + bob],
      [134, 103 + bob], [23, 103 + bob]
    ];
    poly(bodyPts, (x, y) => {
      const ly = y - bob;
      // Bright roof crown highlight
      if (ly < 51) return bayer(x, y) < 0.08 ? 1 : 2;
      // Sleek curved specular white shoulder band across hood/doors/trunk
      if (ly >= 76 && ly <= 79 && x > 22 && x < 134) return 2;
      // Deep lower rocker panel shade
      if (ly > 93) return (((x + y) % 3 === 0) || bayer(x, y) < 0.78) ? 1 : 2;
      // Classic rich woodcut "red" body tone (diagonal engraving + medium Bayer)
      const hatch = ((x + y) % 4 === 0) && bayer(x, y) < 0.72;
      return (hatch || bayer(x, y) < 0.50) ? 1 : 2;
    }, 2);

    // Side & front/rear curved windows (bright airy contrast against dark red body)
    poly([[52, 70 + bob], [65, 53 + bob], [86, 52 + bob], [86, 70 + bob]], (x, y) => {
      const s = (x + y - bob) % 18;
      if (s >= 12 && s <= 15) return 2;
      return bayer(x, y) < 0.16 ? 1 : 2;
    }, 2);
    poly([[91, 52 + bob], [108, 52 + bob], [122, 70 + bob], [91, 70 + bob]], (x, y) => {
      const s = (x + y - bob) % 18;
      if (s >= 4 && s <= 7) return 2;
      return bayer(x, y) < 0.18 ? 1 : 2;
    }, 2);

    // Door seam vertical line & handle
    for (let y = 70 + bob; y <= 98 + bob; y++) buf[y * S + 88] = 1;
    for (let x = 77; x <= 83; x++) {
      buf[(81 + bob) * S + x] = 2;
      buf[(82 + bob) * S + x] = 1;
    }

    // Little side mirror
    disc(52, 72 + bob, 3.6, (x, y) => y < 71 + bob ? 2 : 1, 1);

    // Front & rear shiny chrome bumpers
    poly([[14, 93 + bob], [26, 93 + bob], [26, 100 + bob], [15, 100 + bob]], (x, y) => y === 94 + bob ? 2 : (bayer(x, y) < 0.3 ? 1 : 2), 2);
    poly([[132, 93 + bob], [142, 93 + bob], [142, 100 + bob], [132, 100 + bob]], (x, y) => y === 94 + bob ? 2 : (bayer(x, y) < 0.3 ? 1 : 2), 2);

    // Glowing front headlight & hatched rear taillight
    disc(22, 83 + bob, 4.5, () => 2, 2);
    poly([[133, 78 + bob], [139, 78 + bob], [139, 86 + bob], [133, 86 + bob]], (x, y) => bayer(x, y) < 0.65 ? 1 : 2, 1);

    // Dark wheel arches framing spinning tires
    disc(44, 101 + bob, 18.0, () => 1, 0);
    disc(112, 101 + bob, 18.0, () => 1, 0);

    // Animated spinning front & rear wheels (well-seated under wheel arches)
    drawWheel(44, 101, wheelRot);
    drawWheel(112, 101, wheelRot);

    // Crisp white headlight gleam rays shining left (kept neatly within bounds)
    const rayLen = 4 + Math.round(Math.sin(ph * 4) * 2.0);
    const hy = 83 + bob;
    for (let i = 0; i < rayLen; i++) {
      buf[hy * S + (14 - i)] = 2;
      buf[(hy - 1) * S + (14 - i)] = 1;
      buf[(hy + 1) * S + (14 - i)] = 1;
    }

    // Subtle speed line tick behind rear bumper
    const dShift = (f % 6);
    if (dShift < 4) {
      buf[(88 + bob) * S + 143] = 1;
      buf[(88 + bob) * S + 144] = 1;
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_red_sedan_mono;
},
function(){
const veh_yellow_taxi_mono = (() => {
  // 黄色いタクシー 12fps・24コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-6) + xi)) hit = !hit;
    }
    return hit;
  }

  function poly(pts, fn, outline = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    const ix0 = Math.max(4, Math.floor(x0) - outline - 1);
    const ix1 = Math.min(S - 5, Math.ceil(x1) + outline + 1);
    const iy0 = Math.max(4, Math.floor(y0) - outline - 1);
    const iy1 = Math.min(S - 5, Math.ceil(y1) + outline + 1);
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) tmp[y * S + x] = inside(pts, x + 0.1, y + 0.1) ? fn(x, y) : 0;
    }
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) buf[i] = 1;
        }
      }
    }
    for (let y = iy0; y <= iy1; y++) tmp.fill(0, y * S + ix0, y * S + ix1 + 1);
  }

  function disc(cx, cy, r, fn, outline = 2) {
    const x0 = Math.max(4, Math.floor(cx - r) - outline - 1);
    const x1 = Math.min(S - 5, Math.ceil(cx + r) + outline + 1);
    const y0 = Math.max(4, Math.floor(cy - r) - outline - 1);
    const y1 = Math.min(S - 5, Math.ceil(cy + r) + outline + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) tmp[y * S + x] = fn(x, y);
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) buf[i] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function drawWheel(wx, wy, rot) {
    disc(wx, wy, 15.5, (x, y) => {
      const dx = x - wx, dy = y - wy;
      const d = Math.hypot(dx, dy);
      if (d > 10.2) {
        const a = Math.atan2(dy, dx) + rot;
        return (Math.sin(a * 10) > 0.72 && d > 13.5) ? 2 : 1;
      }
      if (d > 8.2) return 1;
      const a = Math.atan2(dy, dx) + rot;
      if (d < 2.8) return 1;
      return Math.abs(Math.sin(a * 2.5)) < 0.25 ? 1 : 2;
    }, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 2.0);
    const wheelRot = -ph;
    buf.fill(0);

    // Road shadow ellipse
    for (let y = 113; y <= 120; y++) {
      for (let x = 22; x <= 134; x++) {
        if (Math.hypot((x - 78) / 56, (y - 116.5) / 3.5) <= 1) {
          buf[y * S + x] = bayer(x, y) < 0.65 ? 1 : 2;
        }
      }
    }

    // Taxi roof indicator lantern box
    poly([[74, 37 + bob], [96, 37 + bob], [99, 47 + bob], [71, 47 + bob]], (x, y) => {
      if (y === 38 + bob) return 2;
      return 2;
    }, 2);
    // Tiny center graphic stripe inside lantern (no text)
    for (let x = 77; x <= 93; x++) buf[(42 + bob) * S + x] = 1;

    // Bright yellow taxi body silhouette (clean light tone with lower shadow band)
    const bodyPts = [
      [18, 99 + bob], [19, 82 + bob], [26, 74 + bob], [48, 70 + bob],
      [62, 51 + bob], [72, 46 + bob], [108, 46 + bob], [119, 53 + bob],
      [130, 71 + bob], [139, 77 + bob], [140, 99 + bob],
      [134, 103 + bob], [23, 103 + bob]
    ];
    poly(bodyPts, (x, y) => {
      const ly = y - bob;
      // Iconic black-and-white checkered taxi band along side door panels!
      if (ly >= 80 && ly <= 89 && x >= 24 && x <= 134) {
        if (ly === 80 || ly === 89) return 1;
        const cx = Math.floor(x / 5);
        const cy = Math.floor((ly - 81) / 4);
        return ((cx + cy) % 2 === 0) ? 1 : 2;
      }
      // Bright yellow upper body stays clean luminous white/sparse stipple
      if (ly < 76) return bayer(x, y) < 0.08 ? 1 : 2;
      if (ly > 94) return bayer(x, y) < 0.56 ? 1 : 2;
      return bayer(x, y) < 0.16 ? 1 : 2;
    }, 2);

    // Side windows with dark tint & diagonal bright sheen streaks
    poly([[52, 70 + bob], [65, 53 + bob], [86, 52 + bob], [86, 70 + bob]], (x, y) => {
      const s = (x + y - bob) % 18;
      if (s >= 11 && s <= 15) return 2;
      return bayer(x, y) < 0.62 ? 1 : 2;
    }, 2);
    poly([[91, 52 + bob], [108, 52 + bob], [122, 70 + bob], [91, 70 + bob]], (x, y) => {
      const s = (x + y - bob) % 18;
      if (s >= 4 && s <= 8) return 2;
      return bayer(x, y) < 0.62 ? 1 : 2;
    }, 2);

    // Vertical door seam & chrome door handle
    for (let y = 70 + bob; y <= 98 + bob; y++) buf[y * S + 88] = 1;
    for (let x = 77; x <= 83; x++) {
      buf[(76 + bob) * S + x] = 2;
      buf[(77 + bob) * S + x] = 1;
    }

    // Side mirror, front/rear bumpers, headlight, taillight
    disc(52, 72 + bob, 3.6, () => 2, 1);
    poly([[14, 93 + bob], [26, 93 + bob], [26, 100 + bob], [15, 100 + bob]], () => 1, 2);
    poly([[132, 93 + bob], [142, 93 + bob], [142, 100 + bob], [132, 100 + bob]], () => 1, 2);
    disc(22, 83 + bob, 4.5, () => 2, 2);
    poly([[133, 78 + bob], [139, 78 + bob], [139, 86 + bob], [133, 86 + bob]], (x, y) => bayer(x, y) < 0.65 ? 1 : 2, 1);

    // Wheel wells & smooth-spinning wheels
    disc(44, 100 + bob, 17.5, () => 1, 0);
    disc(112, 100 + bob, 17.5, () => 1, 0);
    drawWheel(44, 101, wheelRot);
    drawWheel(112, 101, wheelRot);

    // Pulsing crisp 4-point sparkle burst around the taxi roof sign!
    const t = f % 24;
    if (t < 10) {
      const r = t < 5 ? t * 2 + 2 : (10 - t) * 2;
      const sx = 85, sy = 33 + bob;
      for (let i = -r; i <= r; i++) {
        if (sx + i >= 5 && sx + i <= S - 6) {
          buf[(sy - 1) * S + sx + i] = 1;
          buf[(sy + 1) * S + sx + i] = 1;
        }
        if (sy + i >= 5 && sy + i <= S - 6) {
          buf[(sy + i) * S + sx - 1] = 1;
          buf[(sy + i) * S + sx + 1] = 1;
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        if (sx + i >= 5 && sx + i <= S - 6) buf[sy * S + sx + i] = 2;
        if (sy + i >= 5 && sy + i <= S - 6) buf[(sy + i) * S + sx] = 2;
      }
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_yellow_taxi_mono;
},
function(){
const veh_delivery_van_mono = (() => {
  // 配達バン 12fps・24コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-6) + xi)) hit = !hit;
    }
    return hit;
  }

  function poly(pts, fn, outline = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    const ix0 = Math.max(4, Math.floor(x0) - outline - 1);
    const ix1 = Math.min(S - 5, Math.ceil(x1) + outline + 1);
    const iy0 = Math.max(4, Math.floor(y0) - outline - 1);
    const iy1 = Math.min(S - 5, Math.ceil(y1) + outline + 1);
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) tmp[y * S + x] = inside(pts, x + 0.1, y + 0.1) ? fn(x, y) : 0;
    }
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) buf[i] = 1;
        }
      }
    }
    for (let y = iy0; y <= iy1; y++) tmp.fill(0, y * S + ix0, y * S + ix1 + 1);
  }

  function disc(cx, cy, r, fn, outline = 2) {
    const x0 = Math.max(4, Math.floor(cx - r) - outline - 1);
    const x1 = Math.min(S - 5, Math.ceil(cx + r) + outline + 1);
    const y0 = Math.max(4, Math.floor(cy - r) - outline - 1);
    const y1 = Math.min(S - 5, Math.ceil(cy + r) + outline + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) tmp[y * S + x] = fn(x, y);
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) buf[i] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function drawWheel(wx, wy, rot) {
    disc(wx, wy, 14.5, (x, y) => {
      const dx = x - wx, dy = y - wy;
      const d = Math.hypot(dx, dy);
      if (d > 9.6) {
        const a = Math.atan2(dy, dx) + rot;
        return (Math.sin(a * 10) > 0.72 && d > 12.8) ? 2 : 1;
      }
      if (d > 7.8) return 1;
      const a = Math.atan2(dy, dx) + rot;
      if (d < 2.6) return 1;
      return Math.abs(Math.sin(a * 2.5)) < 0.25 ? 1 : 2;
    }, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 2.2);
    const wheelRot = -ph * 2;
    buf.fill(0);

    // Road shadow underneath van
    for (let y = 117; y <= 123; y++) {
      for (let x = 18; x <= 128; x++) {
        if (Math.hypot((x - 73) / 55, (y - 120) / 3) <= 1) {
          buf[y * S + x] = bayer(x, y) < 0.65 ? 1 : 2;
        }
      }
    }

    // Little exhaust tailpipe protruding rear
    poly([[122, 99 + bob], [131, 99 + bob], [131, 104 + bob], [122, 104 + bob]], () => 1, 1);

    // Main friendly boxy white delivery van silhouette (facing left)
    const vanPts = [
      [16, 103 + bob], [16, 86 + bob], [20, 77 + bob], [31, 51 + bob],
      [40, 44 + bob], [120, 44 + bob], [125, 49 + bob], [125, 103 + bob],
      [119, 106 + bob], [22, 106 + bob]
    ];
    poly(vanPts, (x, y) => {
      const ly = y - bob;
      // Clean bold blue stripe sweeping horizontally across cargo & cab panel!
      if (ly >= 80 && ly <= 88) {
        if (ly === 80 || ly === 88) return 1;
        return (((x - y) % 4 === 0) || bayer(x, y) < 0.64) ? 1 : 2;
      }
      if (ly >= 92 && ly <= 94) return 1;
      // Lower skirt shadow
      if (ly > 97) return bayer(x, y) < 0.45 ? 1 : 2;
      // Crisp bright white van cargo body
      return bayer(x, y) < 0.05 ? 1 : 2;
    }, 2);

    // Sloped front windshield + cab side glass
    poly([[26, 73 + bob], [34, 52 + bob], [55, 52 + bob], [55, 73 + bob]], (x, y) => {
      const s = (x + y - bob) % 16;
      if (s >= 10 && s <= 13) return 2;
      return bayer(x, y) < 0.56 ? 1 : 2;
    }, 2);

    // Small cargo peek glass showing stacked parcels inside!
    poly([[80, 54 + bob], [107, 54 + bob], [107, 73 + bob], [80, 73 + bob]], (x, y) => {
      if (y > 61 + bob && x > 84 && x < 98) {
        // Parcel tape cross
        return (x === 91 || y === 67 + bob) ? 1 : (bayer(x, y) < 0.25 ? 1 : 2);
      }
      if (y > 57 + bob && x > 96 && x < 105) {
        return (x === 100) ? 1 : (bayer(x, y) < 0.35 ? 1 : 2);
      }
      return bayer(x, y) < 0.68 ? 1 : 2;
    }, 2);

    // Cab door seam, handle & side panel rib line
    for (let y = 50 + bob; y <= 101 + bob; y++) buf[y * S + 59] = 1;
    for (let x = 50; x <= 56; x++) { buf[(77 + bob) * S + x] = 1; }

    // Front headlight, bumper & rear taillight
    poly([[13, 95 + bob], [22, 95 + bob], [22, 102 + bob], [14, 102 + bob]], () => 1, 2);
    poly([[16, 86 + bob], [22, 86 + bob], [22, 92 + bob], [16, 92 + bob]], () => 2, 1);
    poly([[121, 86 + bob], [125, 86 + bob], [125, 93 + bob], [121, 93 + bob]], () => 1, 0);

    // Wheel arches & spinning tires
    disc(40, 104 + bob, 17.0, () => 1, 0);
    disc(101, 104 + bob, 17.0, () => 1, 0);
    drawWheel(40, 106, wheelRot);
    drawWheel(101, 106, wheelRot);

    // Animated puffy white exhaust smoke popping smoothly out of tailpipe!
    for (let k = 0; k < 3; k++) {
      const life = ((f / 24) + k * 0.333) % 1;
      const sx = 130 + life * 11;
      const sy = 101 - life * 15 + Math.sin(life * Math.PI * 2) * 1.5;
      const r = 3.0 + Math.sin(life * Math.PI) * 4.2;
      disc(sx, sy, r, (x, y) => {
        const ny = (y - (sy - r)) / (r * 2);
        return ny > 0.65 && bayer(x, y) < 0.36 ? 1 : 2;
      }, 2);
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_delivery_van_mono;
},
function(){
const veh_city_bus_mono = (() => {
  // 路線バス 12fps・24コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-6) + xi)) hit = !hit;
    }
    return hit;
  }

  function poly(pts, fn, outline = 2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    const ix0 = Math.max(4, Math.floor(x0) - outline - 1);
    const ix1 = Math.min(S - 5, Math.ceil(x1) + outline + 1);
    const iy0 = Math.max(4, Math.floor(y0) - outline - 1);
    const iy1 = Math.min(S - 5, Math.ceil(y1) + outline + 1);
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) tmp[y * S + x] = inside(pts, x + 0.1, y + 0.1) ? fn(x, y) : 0;
    }
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) buf[i] = 1;
        }
      }
    }
    for (let y = iy0; y <= iy1; y++) tmp.fill(0, y * S + ix0, y * S + ix1 + 1);
  }

  function disc(cx, cy, r, fn, outline = 2) {
    const x0 = Math.max(4, Math.floor(cx - r) - outline - 1);
    const x1 = Math.min(S - 5, Math.ceil(cx + r) + outline + 1);
    const y0 = Math.max(4, Math.floor(cy - r) - outline - 1);
    const y1 = Math.min(S - 5, Math.ceil(cy + r) + outline + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) tmp[y * S + x] = fn(x, y);
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) buf[i] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function drawWheel(wx, wy, rot) {
    disc(wx, wy, 14.5, (x, y) => {
      const dx = x - wx, dy = y - wy;
      const d = Math.hypot(dx, dy);
      if (d > 9.6) {
        const a = Math.atan2(dy, dx) + rot;
        return (Math.sin(a * 10) > 0.72 && d > 12.8) ? 2 : 1;
      }
      if (d > 7.8) return 1;
      const a = Math.atan2(dy, dx) + rot;
      if (d < 2.6) return 1;
      return Math.abs(Math.sin(a * 2.5)) < 0.25 ? 1 : 2;
    }, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 1.6);
    const wheelRot = -ph;
    buf.fill(0);

    // Ground contact shadow band underneath bus
    for (let y = 114; y <= 121; y++) {
      for (let x = 14; x <= 142; x++) {
        if (Math.hypot((x - 78) / 64, (y - 117.5) / 3.5) <= 1) {
          buf[y * S + x] = bayer(x, y) < 0.65 ? 1 : 2;
        }
      }
    }

    // Roof vent hatch bumps on top of bus
    poly([[54, 41 + bob], [68, 41 + bob], [68, 46 + bob], [54, 46 + bob]], () => 2, 1);
    poly([[102, 41 + bob], [116, 41 + bob], [116, 46 + bob], [102, 46 + bob]], () => 2, 1);

    // Main boxy two-tone city bus silhouette (facing left)
    const busPts = [
      [16, 102 + bob], [16, 56 + bob], [22, 46 + bob], [134, 46 + bob],
      [141, 53 + bob], [141, 102 + bob], [135, 105 + bob], [22, 105 + bob]
    ];
    poly(busPts, (x, y) => {
      const ly = y - bob;
      // Clean white roof & upper glass band
      if (ly < 77) return bayer(x, y) < 0.05 ? 1 : 2;
      // Crisp dark accent waist belt stripe dividing two-tone colors
      if (ly >= 77 && ly <= 81) return (ly === 79) ? 2 : 1;
      // Lower skirt shadow
      if (ly > 97) return bayer(x, y) < 0.72 ? 1 : 2;
      // Bright light-blue lower bus panel (airy parallel woodcut hatch)
      return ((ly % 3 === 0) || bayer(x, y) < 0.34) ? 1 : 2;
    }, 2);

    // Front panoramic windshield wrapping front-left corner
    poly([[17, 54 + bob], [31, 54 + bob], [31, 74 + bob], [17, 74 + bob]], (x, y) => {
      const s = (x + y - bob) % 14;
      if (s >= 8 && s <= 11) return 2;
      return bayer(x, y) < 0.56 ? 1 : 2;
    }, 2);

    // Graphic destination header box (no text)
    poly([[20, 48 + bob], [39, 48 + bob], [39, 52 + bob], [20, 52 + bob]], (x) => (x % 3 === 0) ? 2 : 1, 0);

    // Tall folding passenger entry door panel behind front wheel
    poly([[35, 54 + bob], [48, 54 + bob], [48, 99 + bob], [35, 99 + bob]], (x, y) => {
      if (x === 41 || x === 42) return 1;
      if (y > 57 + bob && y < 74 + bob && x > 37 && x < 46) return bayer(x, y) < 0.52 ? 1 : 2;
      return bayer(x, y) < 0.25 ? 1 : 2;
    }, 1);

    // Row of 4 big crisp passenger side panes!
    const winXs = [52, 73, 94, 115];
    for (const wx of winXs) {
      poly([[wx, 54 + bob], [wx + 18, 54 + bob], [wx + 18, 74 + bob], [wx, 74 + bob]], (x, y) => {
        const s = (x - wx) + (y - (54 + bob));
        if (s >= 14 && s <= 17) return 2;
        if (s === 20) return 2;
        return bayer(x, y) < 0.54 ? 1 : 2;
      }, 2);
    }

    // Side mirror bracket reaching forward-left
    poly([[10, 61 + bob], [16, 61 + bob], [16, 70 + bob], [11, 70 + bob]], () => 1, 0);
    buf[(63 + bob) * S + 12] = 2;
    buf[(64 + bob) * S + 12] = 2;

    // Front bumper, round headlight, rear taillight
    poly([[13, 95 + bob], [22, 95 + bob], [22, 102 + bob], [13, 102 + bob]], () => 1, 2);
    disc(20, 88 + bob, 4.0, () => 2, 1);
    poly([[136, 86 + bob], [141, 86 + bob], [141, 93 + bob], [136, 93 + bob]], () => 1, 0);

    // Wheel arches & sturdy spinning bus tires
    disc(47, 101 + bob, 16.5, () => 1, 0);
    disc(115, 101 + bob, 16.5, () => 1, 0);
    drawWheel(47, 103, wheelRot);
    drawWheel(115, 103, wheelRot);

    // Headlight gleaming pulse beams ahead left
    const ray = 5 + Math.round(Math.sin(ph * 4) * 2.5);
    const hy = 88 + bob;
    for (let i = 0; i < ray; i++) {
      buf[hy * S + (13 - i)] = 2;
      buf[(hy - 1) * S + (13 - i)] = 1;
      buf[(hy + 1) * S + (13 - i)] = 1;
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_city_bus_mono;
}
]);
