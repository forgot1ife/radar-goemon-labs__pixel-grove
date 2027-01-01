window.pixelBatch("9001-mono",[
function(){
const cloth_white_tshirt_mono = (() => {
  // 白いTシャツ　12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=transparent 1=ink 2=paper
  const msk = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, edge) {
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      const ri = Math.ceil(edge);
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let dy = -ri; dy <= ri; dy++) {
          const ny = y + dy;
          if (ny < 2 || ny >= S - 2) continue;
          const row = ny * S;
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 2 && nx < S - 2 && !msk[row + nx]) {
              g[row + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      g[i] = val[k];
      msk[i] = 0;
    }
  }

  function fillPoly(pts, shadeFn, edge = 0) {
    let y0 = S, y1 = 0;
    for (const p of pts) {
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    y0 = Math.max(3, Math.floor(y0)); y1 = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    const n = pts.length;
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > sy) !== (yj > sy)) {
          xs.push(pts[i][0] + (sy - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      if (xs.length < 2) continue;
      if (xs.length > 2) xs.sort((a, b) => a - b);
      else if (xs[0] > xs[1]) { const tmp = xs[0]; xs[0] = xs[1]; xs[1] = tmp; }
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(3, Math.ceil(xs[k] - 0.5));
        const xb = Math.min(S - 4, Math.floor(xs[k + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = shadeFn(x, y);
          if (!c) continue;
          const i = y * S + x;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, edge);
  }

  function line(x0, y0, x1, y1, w, colFn) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    const ri = Math.ceil(r);
    const r2 = r * r + 0.35;
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r2) {
            const c = typeof colFn === "function" ? colFn(cx + dx, cy + dy) : colFn;
            if (c) dot(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function curve(pts, w, col) {
    for (let i = 1; i < pts.length; i++) {
      line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, col);
    }
  }

  function windLine(x, y, len, waveAmp, phase) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const px = x + t * len;
      const py = y + Math.sin(t * Math.PI * 2 + phase) * waveAmp;
      pts.push([px, py]);
    }
    // White halo behind ink breeze streak
    curve(pts, 3, 2);
    curve(pts, 1, 1);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 1);
      dot(cx, cy + i, 1);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) dot(cx + dx, cy + dy, 1);
      }
    }
    for (let i = -r + 2; i <= r - 2; i++) {
      dot(cx + i, cy, 2);
      dot(cx, cy + i, 2);
    }
    dot(cx, cy, 2);
  }

  function buildShirt(t) {
    const sway = Math.sin(t * Math.PI * 2);
    const sway2 = Math.sin(t * Math.PI * 2 + 1.1);
    const hemShift = Math.round(sway * 5.0);
    const hemLift = Math.round(sway2 * 2.6);
    const slvL = Math.round(sway * 2.8);
    const slvR = Math.round(sway2 * 3.0);

    // Back collar interior crescent (dark cross-hatched interior shadow)
    const backCollar = [
      [54, 24], [65, 22], [78, 21], [91, 22], [102, 24],
      [97, 36], [86, 40], [78, 41], [70, 40], [59, 36]
    ];
    fillPoly(backCollar, (x, y) => {
      const band = (y - 22) / 19;
      if (band < 0.25) return bayer(x, y) < 0.5 ? 1 : 2;
      const hatch = (((x + y) & 3) === 0) || (((x - y) & 3) === 0 && band > 0.45);
      return hatch || bayer(x, y) < 0.55 + band * 0.35 ? 1 : 2;
    }, 2.4);

    // Main white cotton T-shirt body + sleeves silhouette
    const body = [];
    // Neckline front scoop
    body.push([54, 24], [62, 31], [72, 36], [78, 37], [84, 36], [94, 31], [102, 24]);
    // Right shoulder to right sleeve outer edge
    body.push([113, 27], [124, 32], [132, 42], [140 + slvR, 59 + Math.round(slvR * 0.3)]);
    // Right sleeve cuff
    body.push([123 + Math.round(slvR * 0.7), 73 + Math.round(slvR * 0.2)], [111 + Math.round(slvR * 0.3), 60]);
    // Right torso side gently billowing
    const mR = Math.round(sway * 3.0);
    body.push([111, 74], [112 + Math.round(mR * 0.5), 95], [113 + hemShift, 114], [115 + hemShift, 129 - hemLift]);
    // Bottom hem curved gently across
    for (let i = 0; i <= 10; i++) {
      const u = 1 - i / 10;
      const bx = 41 + u * 74 + hemShift * (0.65 + 0.35 * u);
      const ripple = Math.sin(u * Math.PI * 2 + t * Math.PI * 2) * 1.6;
      const by = 127 + Math.sin(u * Math.PI) * 3.8 + ripple - hemLift * (u - 0.5) * 0.6;
      body.push([bx, by]);
    }
    // Left torso side
    body.push([41 + Math.round(hemShift * 0.65), 114], [43 + Math.round(mR * 0.35), 93], [45, 72], [45, 60]);
    // Left sleeve cuff
    body.push([33 + Math.round(slvL * 0.3), 72 + Math.round(slvL * 0.3)], [16 + slvL, 58 + Math.round(slvL * 0.35)]);
    // Left sleeve upper edge to left shoulder
    body.push([24, 41], [33, 32], [43, 27]);

    fillPoly(body, (x, y) => {
      // Crisp white cotton surface with tasteful woodcut edge & fold shading
      const fold1 = Math.sin((x - 56) * 0.12 - sway * 0.9) * ((y - 60) / 70);
      const fold2 = Math.sin((x - 95) * 0.15 + sway2 * 0.8) * ((y - 64) / 70);
      const relY = clamp((y - 24) / 108, 0, 1);

      // Right-hand shadow side of torso (woodcut engraving band)
      const rightEdge = 112 + hemShift * relY;
      const dR = rightEdge - x;
      let dens = 0.0;

      if (dR >= 0 && dR < 15 && y > 56) {
        dens = Math.max(dens, (1 - dR / 15) * 0.42);
      }
      // Subtle underarm shadow wedges
      const uArmL = Math.hypot(x - 44, y - 62);
      const uArmR = Math.hypot(x - 112, y - 62);
      if (uArmL < 12) dens = Math.max(dens, (1 - uArmL / 12) * 0.45);
      if (uArmR < 13) dens = Math.max(dens, (1 - uArmR / 13) * 0.50);

      // Right sleeve underside shading
      if (x > 113 && y > 52 && y < 74 + slvR) {
        dens = Math.max(dens, clamp((y - 52) / 22, 0, 1) * 0.36);
      }
      // Soft left sleeve bottom edge
      if (x < 43 && y > 56 && y < 74 + slvL) {
        dens = Math.max(dens, clamp((y - 56) / 18, 0, 1) * 0.25);
      }

      // Billowing fabric fold valleys
      if (y > 68) {
        if (fold1 > 0.35) dens = Math.max(dens, (fold1 - 0.35) * 0.55);
        if (fold2 < -0.35) dens = Math.max(dens, (-fold2 - 0.35) * 0.52);
      }
      // Crisp lower hem shadow band
      if (y > 121 && relY > 0.88) {
        dens = Math.max(dens, 0.20 + (relY - 0.88) * 2.2);
      }

      // Combine Bayer stipple with fine diagonal engraving ticks in deeper shadows
      if (dens > 0.32 && ((x + y) % 4 === 0)) return 1;
      if (dens > 0.04 && bayer(x, y) < dens) return 1;
      return 2;
    }, 3.0);

    // Crew-neck ribbed collar band (clean thick ink outline + subtle vertical ribs)
    const collarOuter = [];
    const collarInner = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const a = u * Math.PI;
      const cx = 78 - Math.cos(a) * 25;
      const cy = 24 + Math.sin(a) * 14.5;
      collarInner.push([cx, cy]);
      collarOuter.push([78 - Math.cos(a) * 29.5, 24 + Math.sin(a) * 21.5]);
    }
    const collarBand = collarOuter.concat(collarInner.slice().reverse());
    fillPoly(collarBand, (x, y) => {
      if (Math.abs(x - 78) % 6 === 0 && (y % 2 === 0)) return 1;
      return bayer(x, y) < 0.14 ? 1 : 2;
    }, 2.0);

    // Sleeve seams & cuff double-stitch lines
    curve([[45, 58], [43, 44], [44, 29]], 1.8, 1);
    curve([[111, 58], [113, 44], [112, 29]], 1.8, 1);
    // Dashed cuff stitches
    for (let i = 0; i < 6; i++) {
      const f = i / 6;
      const lx = 20 + slvL * (1 - f) + f * 15;
      const ly = 56 + slvL * 0.35 + f * 13;
      if (i % 2 === 0) line(lx, ly, lx + 2, ly + 2, 1.3, 1);
      const rx = 136 + slvR * (1 - f) - f * 15;
      const ry = 56 + slvR * 0.3 + f * 13;
      if (i % 2 === 0) line(rx, ry, rx - 2, ry + 2, 1.3, 1);
    }

    // Engraved dynamic cloth fold lines
    curve([
      [58 + Math.round(sway * 1.2), 78],
      [56 + Math.round(sway * 2.5), 98],
      [57 + Math.round(hemShift * 0.7), 120]
    ], 1.6, 1);
    curve([
      [76 + Math.round(sway * 0.8), 96],
      [79 + Math.round(hemShift * 0.6), 119]
    ], 1.2, 1);
    curve([
      [97 + Math.round(sway2 * 1.4), 74],
      [99 + Math.round(sway2 * 2.6), 97],
      [96 + Math.round(hemShift * 0.85), 118]
    ], 1.8, 1);

    // Bottom hem horizontal stitch dashed line
    for (let i = 1; i < 19; i += 2) {
      const u = i / 20;
      const bx0 = 44 + u * 68 + hemShift * (0.62 + 0.32 * u);
      const r0 = Math.sin(u * Math.PI * 2 + t * Math.PI * 2) * 1.6;
      const by0 = 122 + Math.sin(u * Math.PI) * 3.8 + r0 - hemLift * (u - 0.5) * 0.6;
      line(bx0, by0, bx0 + 2.5, by0, 1.2, 1);
    }

    // Crisp left-chest small embroidered diamond logo patch (navy/blue cue in 1-bit)
    const ex = 95 + Math.round(sway * 0.9);
    const ey = 59;
    const emblem = [
      [ex, ey - 7], [ex + 6, ey], [ex, ey + 7], [ex - 6, ey]
    ];
    fillPoly(emblem, (x, y) => {
      if (Math.abs(x - ex) <= 1 && Math.abs(y - ey) <= 1) return 2;
      return 1;
    }, 1.2);
    // Cross-stitch sparkle inside emblem
    dot(ex, ey - 3, 2);
    dot(ex, ey + 3, 2);
    dot(ex - 3, ey, 2);
    dot(ex + 3, ey, 2);

    // Crisp shoulder highlight line (white bevel contrast check)
    curve([[33, 36], [42, 30], [50, 29]], 2.0, 2);

    // Animated breeze streaks passing around the shirt
    const wA = (t + 0.0) % 1;
    if (wA < 0.72) {
      const wx = 12 + wA * 22;
      windLine(wx, 94 + Math.round(Math.sin(t * Math.PI * 2) * 3), 18, 2.2, t * Math.PI * 4);
    }
    const wB = (t + 0.5) % 1;
    if (wB < 0.72) {
      const wx = 114 + wB * 18;
      windLine(wx, 82 + Math.round(Math.cos(t * Math.PI * 2) * 3), 17, 2.0, t * Math.PI * 4 + 1.4);
    }

    // Fresh cotton sparkle glints
    const sp1 = Math.max(0, 1 - Math.abs(((t * 48) - 10) / 5));
    if (sp1 > 0.2) sparkle(63, 49, Math.round(7 * sp1));
    const sp2 = Math.max(0, 1 - Math.abs(((t * 48) - 34) / 5));
    if (sp2 > 0.2) sparkle(101, 108, Math.round(6 * sp2));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    buildShirt(f / 48);
    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_white_tshirt_mono;
},
function(){
const cloth_blue_jeans_mono = (() => {
  // 青いジーンズ　12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const msk = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, edge) {
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      const ri = Math.ceil(edge);
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        const x = i % S, y = (i / S) | 0;
        if (x > 2 && x < S - 3 && y > 2 && y < S - 3 &&
            msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 2 && nx < S - 2 && ny >= 2 && ny < S - 2 && !msk[ny * S + nx]) {
              g[ny * S + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      g[idx[k]] = val[k];
      msk[idx[k]] = 0;
    }
  }

  function fillPoly(pts, shadeFn, edge = 0) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(3, Math.floor(x0)); x1 = Math.min(S - 4, Math.ceil(x1));
    y0 = Math.max(3, Math.floor(y0)); y1 = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(pts, x + 0.5, y + 0.5)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, edge);
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(Math.round(x + i), Math.round(y + j), c);
  }

  function oval(cx, cy, rx, ry, colFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof colFn === "function" ? colFn(x, y) : colFn);
      }
    }
  }

  function line(x0, y0, x1, y1, w, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    const ri = Math.ceil(r);
    const r2 = r * r + 0.35;
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r2) dot(cx + dx, cy + dy, col);
        }
      }
    }
  }

  function dashLine(x0, y0, x1, y1, step, duty, col) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.ceil(dist));
    for (let i = 0; i <= n; i++) {
      if ((i % step) < duty) {
        dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col);
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
    dot(cx - 1, cy - 1, 2); dot(cx + 1, cy + 1, 2);
  }

  function denimTone(x, y, legCenter, thighNorm, sheenU) {
    // Diagonal denim twill weave ((x + y) % 3) modulated by cylindrical leg lighting
    const distCenter = Math.abs(x - legCenter) / 18;
    // Faded vintage knee/thigh wash highlight in center-left of each leg
    const wash = Math.exp(-Math.pow((thighNorm - 0.38) / 0.36, 2)) * Math.exp(-Math.pow((distCenter - 0.1) / 0.65, 2));
    // Traveling subtle light glint across denim weave
    const glint = Math.exp(-Math.pow((thighNorm - sheenU) / 0.08, 2)) * 0.25;
    let inkProb = 0.44 + distCenter * 0.42 - wash * 0.34 - glint;
    // Stronger edge darkness
    if (distCenter > 0.78) inkProb += 0.18;
    // Crisp twill ridge every 3px diagonally
    const twill = ((x + y) % 3 === 0);
    if (twill) inkProb += 0.24;
    if (((x + y + 1) % 6 === 0) && wash > 0.45) inkProb -= 0.18;
    return bayer(x, y) < clamp(inkProb, 0.1, 0.96) ? 1 : 2;
  }

  function drawJeans(t) {
    const swayL = Math.sin(t * Math.PI * 2) * 3.8;
    const swayR = Math.sin(t * Math.PI * 2 + 0.55) * 3.8;
    const sheenU = ((t * 1.4) % 1) * 1.2 - 0.1;

    // Back dark interior waist rim
    fillPoly([[40, 17], [116, 17], [116, 26], [40, 26]], (x, y) => {
      return (((x + y) & 1) === 0 || y > 21) ? 1 : 2;
    }, 2.4);

    // Main trousers silhouette
    const pants = [
      [38, 19], [118, 19],
      [120, 44], [119, 64],
      [118 + swayR * 0.5, 96], [117 + swayR, 132],
      [89 + swayR, 133], [88 + swayR * 0.5, 95],
      [83, 62], [78, 56], [73, 62],
      [68 + swayL * 0.5, 95], [67 + swayL, 133],
      [39 + swayL, 132], [38 + swayL * 0.5, 96],
      [37, 64], [36, 44]
    ];

    fillPoly(pants, (x, y) => {
      if (y < 58) {
        // Upper hip block
        const u = Math.abs(x - 78) / 41;
        let dens = 0.48 + u * 0.36;
        if ((x + y) % 3 === 0) dens += 0.22;
        if (Math.abs(x - 78) < 12 && y > 34) dens -= 0.10;
        // Whisker creases near crotch
        const wl = Math.abs((y - 50) - (68 - x) * 0.28);
        const wr = Math.abs((y - 50) - (x - 88) * 0.28);
        if (y > 42 && y < 56 && ((x < 72 && wl < 1.2) || (x > 84 && wr < 1.2))) return 1;
        return bayer(x, y) < clamp(dens, 0.16, 0.94) ? 1 : 2;
      }
      const thighNorm = clamp((y - 52) / 76, 0, 1);
      if (x < 78) {
        const cx = 56 + swayL * thighNorm;
        return denimTone(x, y, cx, thighNorm, sheenU);
      } else {
        const cx = 100 + swayR * thighNorm;
        return denimTone(x, y, cx, thighNorm, sheenU + 0.08);
      }
    }, 3.0);

    // Waistband strip
    fillPoly([[38, 19], [118, 19], [118, 29], [38, 29]], (x, y) => {
      let dens = 0.62;
      if ((x + y) % 3 === 0) dens += 0.22;
      if (y <= 21) dens = 0.18; // Crisp sunlit upper lip
      return bayer(x, y) < dens ? 1 : 2;
    }, 2.0);
    // Contrast top/bottom waistband orange-cue white stitches
    dashLine(40, 22, 116, 22, 4, 2, 2);
    dashLine(40, 27, 116, 27, 4, 2, 2);

    // Center fly & J-stitch seam
    line(78, 29, 78, 56, 2.2, 1);
    dashLine(81, 30, 81, 47, 4, 2, 2);
    for (let i = 0; i <= 8; i++) {
      const a = i / 8 * (Math.PI * 0.5);
      if (i % 2 === 0) dot(Math.round(78 + Math.sin(a) * 5.5), Math.round(47 + Math.cos(a) * 6.5), 2);
    }

    // Center button (bright metal rivet with dark ring)
    oval(78, 24, 3.8, 3.8, 1);
    oval(78, 24, 2.3, 2.3, 2);
    dot(78, 24, 1);

    // Belt loops (5 crisp dark loops with highlight edge)
    for (const bx of [47, 65, 91, 109]) {
      fillPoly([[bx - 2.5, 19], [bx + 2.5, 19], [bx + 2.5, 31], [bx - 2.5, 31]], (x, y) => {
        if (x === bx - 2 || x === bx + 2) return 1;
        return y === 21 || y === 29 ? 2 : (bayer(x, y) < 0.72 ? 1 : 2);
      }, 1.2);
    }

    // Left & right curved front pockets with crisp white double-stitch + rivets
    const pL = [[38, 35], [47, 36], [55, 39], [60, 44], [61, 49]];
    const pR = [[118, 35], [109, 36], [101, 39], [96, 44], [95, 49]];
    for (let i = 1; i < pL.length; i++) {
      line(pL[i - 1][0], pL[i - 1][1], pL[i][0], pL[i][1], 2.2, 1);
      dashLine(pL[i - 1][0] - 1, pL[i - 1][1] + 2, pL[i][0] - 1, pL[i][1] + 2, 4, 2, 2);
      line(pR[i - 1][0], pR[i - 1][1], pR[i][0], pR[i][1], 2.2, 1);
      dashLine(pR[i - 1][0] + 1, pR[i - 1][1] + 2, pR[i][0] + 1, pR[i][1] + 2, 4, 2, 2);
    }
    // Small coin pocket on right hip
    rect(101, 32, 10, 8, 1);
    rect(102, 33, 8, 6, 2);
    line(103, 34, 109, 34, 1, 1);
    // Copper rivets rendered as crisp tiny white studs inside dark rings
    for (const [rx, ry] of [[41, 37], [60, 48], [96, 48], [115, 37]]) {
      oval(rx, ry, 2.2, 2.2, 1);
      dot(rx, ry, 2);
    }

    // Side seam double-stitch highlights + cuffed bottom hems
    dashLine(40, 52, 42 + swayL, 124, 5, 2, 2);
    dashLine(116, 52, 114 + swayR, 124, 5, 2, 2);
    // Inseams
    dashLine(71, 63, 66 + swayL, 124, 5, 2, 2);
    dashLine(85, 63, 90 + swayR, 124, 5, 2, 2);

    // Rolled denim cuffs at bottom of both legs (lighter inside weft face)
    const cuffL = [
      [38 + swayL, 124], [68 + swayL, 124],
      [67 + swayL, 134], [39 + swayL, 134]
    ];
    const cuffR = [
      [88 + swayR, 124], [118 + swayR, 124],
      [117 + swayR, 134], [89 + swayR, 134]
    ];
    for (const cuff of [cuffL, cuffR]) {
      fillPoly(cuff, (x, y) => {
        if (y === 126 || y === 127) return 2;
        if (y === 131) return ((x % 3) !== 0) ? 2 : 1; // orange-cue stitch
        return bayer(x, y) < 0.35 ? 1 : 2;
      }, 2.2);
    }

    // Animated denim glint sparkles
    const sp1 = Math.max(0, 1 - Math.abs(((t * 48) - 12) / 5));
    if (sp1 > 0.25) sparkle(56, 86, Math.round(6 * sp1));
    const sp2 = Math.max(0, 1 - Math.abs(((t * 48) - 36) / 5));
    if (sp2 > 0.25) sparkle(100, 96, Math.round(6 * sp2));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    drawJeans(f / 48);
    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_blue_jeans_mono;
},
function(){
const cloth_hoodie_gray_mono = (() => {
  // グレーのパーカー　12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const msk = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, edge) {
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      const ri = Math.ceil(edge);
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        const x = i % S, y = (i / S) | 0;
        if (x > 2 && x < S - 3 && y > 2 && y < S - 3 &&
            msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 2 && nx < S - 2 && ny >= 2 && ny < S - 2 && !msk[ny * S + nx]) {
              g[ny * S + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      g[idx[k]] = val[k];
      msk[idx[k]] = 0;
    }
  }

  function fillPoly(pts, shadeFn, edge = 0) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(3, Math.floor(x0)); x1 = Math.min(S - 4, Math.ceil(x1));
    y0 = Math.max(3, Math.floor(y0)); y1 = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(pts, x + 0.5, y + 0.5)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, edge);
  }

  function line(x0, y0, x1, y1, w, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    const ri = Math.ceil(r);
    const r2 = r * r + 0.35;
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r2) dot(cx + dx, cy + dy, col);
        }
      }
    }
  }

  function curve(pts, w, col) {
    for (let i = 1; i < pts.length; i++) {
      line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, col);
    }
  }

  function oval(cx, cy, rx, ry, col) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, col);
      }
    }
  }

  // Bake static hoodie body once for ultra-fast animation frames
  const staticBuf = new Uint8Array(N);
  (function bakeBase() {
    g.fill(0);

    // Sleeves (slightly puffy cozy fleece silhouettes)
    const sleeveL = [
      [48, 42], [33, 52], [23, 72], [18, 96], [19, 114],
      [35, 116], [40, 102], [44, 78], [49, 64]
    ];
    const sleeveR = [
      [108, 42], [123, 52], [133, 72], [138, 96], [137, 114],
      [121, 116], [116, 102], [112, 78], [107, 64]
    ];
    fillPoly(sleeveL, (x, y) => {
      const u = clamp((x - 18) / 28, 0, 1);
      const dens = 0.20 + u * 0.22 + (y > 95 ? 0.16 : 0) - (x < 28 && y < 88 ? 0.12 : 0);
      return bayer(x, y) < clamp(dens, 0.08, 0.65) ? 1 : 2;
    }, 3.0);
    fillPoly(sleeveR, (x, y) => {
      const u = clamp((x - 108) / 30, 0, 1);
      const dens = 0.30 + u * 0.24 + (y > 95 ? 0.14 : 0);
      if (dens > 0.44 && ((x - y) % 5 === 0)) return 1;
      return bayer(x, y) < clamp(dens, 0.15, 0.72) ? 1 : 2;
    }, 3.0);

    // Ribbed sleeve cuffs
    fillPoly([[19, 114], [35, 115], [34, 125], [20, 124]], (x, y) => {
      if (x % 3 === 0) return 1;
      return bayer(x, y) < 0.35 ? 1 : 2;
    }, 2.4);
    fillPoly([[121, 115], [137, 114], [136, 124], [122, 125]], (x, y) => {
      if (x % 3 === 0) return 1;
      return bayer(x, y) < 0.44 ? 1 : 2;
    }, 2.4);

    // Main fleece torso
    const torso = [
      [50, 40], [106, 40],
      [114, 52], [116, 78], [115, 108], [113, 124],
      [43, 124], [41, 108], [40, 78], [42, 52]
    ];
    fillPoly(torso, (x, y) => {
      // Soft heather-gray fleece tone (light-mid Bayer pattern)
      const relX = (x - 78) / 38;
      let dens = 0.22 + (relX + 0.3) * 0.18;
      // Right-hand shadow crease & underarms
      if (relX > 0.55) dens += (relX - 0.55) * 0.42;
      if (y > 108) dens += 0.12;
      if (x < 52 && y < 74) dens -= 0.10; // sunlit shoulder/chest highlight
      // Soft cotton fleck
      if (dens > 0.45 && ((x + y) % 5 === 0)) return 1;
      return bayer(x, y) < clamp(dens, 0.08, 0.72) ? 1 : 2;
    }, 3.0);

    // Ribbed bottom waistband
    fillPoly([[43, 123], [113, 123], [111, 136], [45, 136]], (x, y) => {
      if (x % 4 === 0) return 1;
      return bayer(x, y) < 0.32 + (x > 85 ? 0.14 : 0) ? 1 : 2;
    }, 2.6);

    // Raglan / armhole curve seams
    curve([[46, 74], [49, 58], [52, 43]], 1.8, 1);
    curve([[110, 74], [107, 58], [104, 43]], 1.8, 1);

    // Kangaroo front pocket
    const pocket = [
      [56, 89], [100, 89], [106, 105], [105, 122], [51, 122], [50, 105]
    ];
    fillPoly(pocket, (x, y) => {
      let dens = 0.26 + ((x - 78) / 32) * 0.18;
      if (y < 93) dens = 0.10; // crisp upper pocket rim highlight
      if (y > 117) dens += 0.22; // underside pocket shadow
      return bayer(x, y) < clamp(dens, 0.06, 0.68) ? 1 : 2;
    }, 2.4);
    // Dark pocket entry shadow lips on both sides
    curve([[56, 90], [50, 105], [51, 118]], 2.6, 1);
    curve([[100, 90], [106, 105], [105, 118]], 2.6, 1);
    // Pocket stitch accent along top
    for (let x = 58; x <= 98; x += 4) dot(x, 92, 1);

    // Plump outer hood arching nicely at the top
    const hoodOuter = [
      [50, 44], [52, 29], [60, 19], [72, 15], [84, 15],
      [96, 19], [104, 29], [106, 44],
      [94, 52], [78, 56], [62, 52]
    ];
    fillPoly(hoodOuter, (x, y) => {
      const distTop = Math.hypot((x - 72) / 30, (y - 26) / 22);
      let dens = 0.14 + distTop * 0.24;
      if (x > 92) dens += 0.16;
      return bayer(x, y) < clamp(dens, 0.05, 0.65) ? 1 : 2;
    }, 3.0);

    // Hood interior deep cross-hatched cavity
    const hoodIn = [
      [58, 43], [60, 31], [67, 24], [78, 22], [89, 24], [96, 31], [98, 43],
      [88, 50], [78, 52], [68, 50]
    ];
    fillPoly(hoodIn, (x, y) => {
      const depth = clamp((50 - y) / 28, 0, 1);
      const xh = ((x + y) % 3 === 0) || (((x - y) % 4 === 0) && depth < 0.7);
      if (depth < 0.4) return xh || bayer(x, y) < 0.78 ? 1 : 2;
      return xh || bayer(x, y) < 0.56 ? 1 : 2;
    }, 2.4);

    // Crisp front collar lip highlight & seam overlap
    curve([[53, 42], [65, 51], [78, 55], [91, 51], [103, 42]], 2.2, 1);
    curve([[57, 25], [68, 18], [79, 17]], 2.0, 2); // sunlit hood crown highlight

    // Grommet eyelets for drawstrings
    for (const gx of [68, 88]) {
      oval(gx, 49, 2.8, 2.8, 1);
      dot(gx, 49, 2);
    }

    // Soft elbow crease strokes on both sleeves
    curve([[28, 80], [34, 83]], 1.4, 1);
    curve([[128, 80], [122, 83]], 1.4, 1);

    staticBuf.set(g);
  })();

  function drawString(ox, oy, amp, phase) {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const sx = ox + Math.sin(u * 1.8) * amp * u + Math.sin(phase) * 7.5 * u * u;
      const sy = oy + u * 27;
      pts.push([sx, sy]);
    }
    // Crisp dark border around plump white drawstring
    curve(pts, 5.2, 1);
    curve(pts, 2.4, 2);
    // Aglet tip at bottom
    const tip = pts[pts.length - 1];
    oval(tip[0], tip[1] + 1, 2.6, 3.0, 1);
    dot(Math.round(tip[0]) - 1, Math.round(tip[1]), 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.set(staticBuf);

    // Smooth dual-phase swinging hood drawstrings
    const ph1 = t * Math.PI * 2;
    const ph2 = t * Math.PI * 2 - 0.7;
    drawString(68, 50, -0.8, ph1);
    drawString(88, 50, 0.8, ph2);

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_hoodie_gray_mono;
},
function(){
const cloth_knit_beanie_mono = (() => {
  // 赤いニット帽　12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const msk = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, edge) {
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      const ri = Math.ceil(edge);
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        const x = i % S, y = (i / S) | 0;
        if (x > 2 && x < S - 3 && y > 2 && y < S - 3 &&
            msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 2 && nx < S - 2 && ny >= 2 && ny < S - 2 && !msk[ny * S + nx]) {
              g[ny * S + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      g[idx[k]] = val[k];
      msk[idx[k]] = 0;
    }
  }

  function fillPoly(pts, shadeFn, edge = 0) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(3, Math.floor(x0)); x1 = Math.min(S - 4, Math.ceil(x1));
    y0 = Math.max(3, Math.floor(y0)); y1 = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(pts, x + 0.5, y + 0.5)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, edge);
  }

  function line(x0, y0, x1, y1, w, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    const ri = Math.ceil(r);
    const r2 = r * r + 0.35;
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r2) dot(cx + dx, cy + dy, col);
        }
      }
    }
  }

  function curve(pts, w, col) {
    for (let i = 1; i < pts.length; i++) {
      line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, col);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 1); dot(cx, cy + i, 1);
    }
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) dot(cx + dx, cy + dy, 1);
    }
    for (let i = -r + 2; i <= r - 2; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
    dot(cx, cy, 2);
  }

  // Bake static knit crown + thick folded ribbed cuff
  const staticBuf = new Uint8Array(N);
  (function bakeBase() {
    g.fill(0);

    // Rounded knit dome
    const dome = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + (i / 24) * Math.PI;
      const rx = 50, ry = 56;
      dome.push([78 + Math.cos(a) * rx, 98 + Math.sin(a) * ry]);
    }
    dome.push([128, 102], [28, 102]);

    fillPoly(dome, (x, y) => {
      // Polar rib channels radiating from crown top (78, 41)
      const dy = Math.max(4, y - 39);
      const nx = (x - 78) / (30 + dy * 0.42);
      const ribCoord = (nx + 1.2) * 5.2;
      const ribFrac = ribCoord - Math.floor(ribCoord);
      // Center of each rib stays bright with knit V-stitch; groove is crisp dark ink
      const light = clamp(1 - (x - 58) / 86, 0.15, 0.95);
      if (ribFrac < 0.18 || ribFrac > 0.88) return 1; // crisp rib channel ink line
      // V-stitch chevron inside each rib
      const vPattern = Math.abs(ribFrac - 0.53) * 14 + ((y % 6) * 0.5);
      const isStitch = (Math.floor(vPattern) % 3 === 0);
      let dens = 0.72 - light * 0.42;
      if (x > 96) dens += 0.18;
      if (isStitch) dens += 0.22;
      // Soft top highlight ring on sunlit left side
      if (x < 70 && y < 74 && Math.abs(ribFrac - 0.5) < 0.22) dens -= 0.24;
      // Dark shadow band tucked right above the folded cuff
      if (y > 90) dens += 0.20;
      return bayer(x, y) < clamp(dens, 0.14, 0.95) ? 1 : 2;
    }, 3.2);

    // Wide folded ribbed cuff curving gently forward
    const cuff = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const x = 23 + u * 110;
      const arch = Math.sin(u * Math.PI) * 5.5;
      cuff.push([x, 96 - arch]);
    }
    for (let i = 16; i >= 0; i--) {
      const u = i / 16;
      const x = 24 + u * 108;
      const arch = Math.sin(u * Math.PI) * 6.0;
      cuff.push([x, 128 + arch]);
    }

    fillPoly(cuff, (x, y) => {
      const u = (x - 23) / 110;
      const rib = ((x - 23) % 10);
      const archTop = 96 - Math.sin(u * Math.PI) * 5.5;
      // Highlight along top fold lip of cuff
      if (y < archTop + 3.8 && rib !== 0 && rib !== 1) return bayer(x, y) < 0.25 ? 1 : 2;
      if (rib === 0 || rib === 1) return 1; // thick vertical knit rib divider
      // Crisp herringbone / V-stitch yarn texture down cuff
      const stitch = ((Math.abs(rib - 5) + y) % 5 === 0);
      let dens = 0.42 + u * 0.34;
      if (y > 122) dens += 0.22; // bottom shadow weight
      if (stitch) dens += 0.26;
      if (x < 62 && Math.abs(rib - 5) < 2) dens -= 0.18;
      return bayer(x, y) < clamp(dens, 0.18, 0.95) ? 1 : 2;
    }, 3.2);

    staticBuf.set(g);
  })();

  function drawPomPom(cx, cy, tilt) {
    const idx = [], val = [];
    const rx = 18.5, ry = 17.5;
    for (let y = Math.floor(cy - ry - 4); y <= Math.ceil(cy + ry + 4); y++) {
      for (let x = Math.floor(cx - rx - 4); x <= Math.ceil(cx + rx + 4); x++) {
        const dx = x - cx, dy = y - cy;
        const a = Math.atan2(dy, dx);
        const tuft = Math.sin(a * 9 + tilt) * 2.1 + Math.cos(a * 5 - tilt * 1.5) * 1.3;
        const d = Math.hypot(dx / rx, dy / ry);
        const rEdge = 1 + tuft / 18;
        if (d > rEdge) continue;
        // Fluffy snowy white yarn ball with crisp shaded underside crescent
        let c = 2;
        const shade = (dx * 0.45 + dy * 0.72) / 22;
        if (shade > 0.25 && bayer(x, y) < (shade - 0.25) * 1.2) c = 1;
        // Cute delicate radiating fluff strand ticks
        const strand = Math.abs(Math.sin(a * 7 + tilt));
        if (d > 0.56 && d < 0.85 && strand > 0.94) c = 1;
        const i = y * S + x;
        if (x >= 3 && x < S - 3 && y >= 3 && y < S - 3) {
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, 2.8);
    // Tiny inner ink fluff curves for tactile wool feel
    curve([[cx - 6, cy - 3], [cx - 2, cy - 7]], 1.2, 1);
    curve([[cx + 3, cy + 5], [cx + 7, cy + 1]], 1.2, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.set(staticBuf);

    // Playfully bouncing & swaying white pom-pom
    const sway = Math.sin(t * Math.PI * 2);
    const bounce = Math.abs(Math.sin(t * Math.PI * 2)) * 2.6;
    const px = 78 + sway * 5.2;
    const py = 33 - bounce;
    drawPomPom(px, py, sway * 0.4);

    // Tiny sparkle near fluffy pom-pom
    const sp = Math.max(0, 1 - Math.abs(((t * 48) - 18) / 5));
    if (sp > 0.25) sparkle(108, 28, Math.round(7 * sp));
    const sp2 = Math.max(0, 1 - Math.abs(((t * 48) - 40) / 5));
    if (sp2 > 0.25) sparkle(44, 48, Math.round(6 * sp2));

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_knit_beanie_mono;
},
function(){
const cloth_striped_scarf_mono = (() => {
  // 縞模様のマフラー　12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const msk = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, edge) {
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      const ri = Math.ceil(edge);
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        const x = i % S, y = (i / S) | 0;
        if (x > 2 && x < S - 3 && y > 2 && y < S - 3 &&
            msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 2 && nx < S - 2 && ny >= 2 && ny < S - 2 && !msk[ny * S + nx]) {
              g[ny * S + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      g[idx[k]] = val[k];
      msk[idx[k]] = 0;
    }
  }

  function fillPoly(pts, shadeFn, edge = 0) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(3, Math.floor(x0)); x1 = Math.min(S - 4, Math.ceil(x1));
    y0 = Math.max(3, Math.floor(y0)); y1 = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(pts, x + 0.5, y + 0.5)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, edge);
  }

  function line(x0, y0, x1, y1, w, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    const ri = Math.ceil(r);
    const r2 = r * r + 0.35;
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r2) dot(cx + dx, cy + dy, col);
        }
      }
    }
  }

  // Alternating wool stripe texture: red-cue dark woven cross-hatch vs cream-cue bright knitted white
  function stripePixel(x, y, bandPos, edgeShade) {
    const bandIdx = Math.floor(bandPos);
    const frac = bandPos - bandIdx;
    if (frac < 0.08 || frac > 0.94) return 1; // crisp seam dividing stripes
    const isDark = (bandIdx & 1) === 0;
    if (isDark) {
      // Rich red wool engraving (diagonal weave + Bayer)
      const weave = ((x + y) % 3 === 0) || (((x - y) % 5 === 0) && edgeShade > 0.25);
      return weave || bayer(x, y) < 0.58 + edgeShade * 0.32 ? 1 : 2;
    } else {
      // Cozy cream stripe (mostly crisp white with gentle edge stipple)
      const dens = edgeShade * 0.28 + ((x % 6 === 0 && y % 4 === 0) ? 0.14 : 0);
      return bayer(x, y) < dens ? 1 : 2;
    }
  }

  function drawTail(cxTop, yTop, wTop, len, phase, seed) {
    const slices = 14;
    const leftEdge = [], rightEdge = [];
    for (let i = 0; i <= slices; i++) {
      const u = i / slices;
      const sway = Math.sin(phase - u * 1.4 + seed) * (u * u * 11.5);
      const cx = cxTop + sway + (seed === 0 ? -u * 4 : u * 5);
      const y = yTop + u * len;
      const w = wTop + u * 6;
      leftEdge.push([cx - w * 0.5, y]);
      rightEdge.push([cx + w * 0.5, y]);
    }
    const poly = leftEdge.concat(rightEdge.slice().reverse());
    fillPoly(poly, (x, y) => {
      const u = clamp((y - yTop) / len, 0, 1);
      const sway = Math.sin(phase - u * 1.4 + seed) * (u * u * 11.5);
      const cx = cxTop + sway + (seed === 0 ? -u * 4 : u * 5);
      const w = wTop + u * 6;
      const nx = Math.abs(x - cx) / (w * 0.5);
      const edgeShade = clamp(nx * 0.72 + (x > cx ? 0.24 : 0.0), 0, 1);
      // Slight curved band tilt following flutter
      const tilt = (x - cx) * Math.sin(phase + seed) * 0.04;
      const bandPos = ((y - yTop + tilt) / 14.0) + (seed === 0 ? 0.0 : 0.9);
      return stripePixel(x, y, bandPos, edgeShade);
    }, 3.0);

    // Fluttering knotted white fringe tassels at tail bottom
    const tipL = leftEdge[slices];
    const tipR = rightEdge[slices];
    const tassels = 7;
    for (let i = 0; i < tassels; i++) {
      const f = (i + 0.5) / tassels;
      const bx = tipL[0] + (tipR[0] - tipL[0]) * f;
      const by = tipL[1] + (tipR[1] - tipL[1]) * f;
      const flutter = Math.sin(phase * 1.0 - 2.0 + i * 0.6 + seed) * 4.5;
      const tx = bx + flutter;
      const ty = by + 13 + (i % 2) * 2.5;
      // Ink outline behind crisp white tassel cord
      line(bx, by, tx, ty, 5.2, 1);
      line(bx, by, tx, ty, 2.2, 2);
      // Little knot dot at base
      dot(Math.round(bx), Math.round(by + 1), 1);
    }
  }

  function drawCollar(phase) {
    // Back dark inner neck hole crescent
    fillPoly([
      [48, 22], [65, 16], [91, 16], [108, 22],
      [104, 34], [78, 39], [52, 34]
    ], (x, y) => {
      const xh = ((x + y) % 2 === 0) || ((x - y) % 3 === 0);
      return xh || y > 26 ? 1 : 2;
    }, 2.6);

    // Wrapped cozy front neck ring (thick plush pillowy scarf loop)
    const ring = [];
    for (let i = 0; i <= 18; i++) {
      const a = Math.PI + (i / 18) * Math.PI;
      ring.push([78 + Math.cos(a) * 45, 36 + Math.sin(a) * 20]);
    }
    ring.push([123, 46], [116, 59], [96, 66], [78, 68], [60, 66], [40, 59], [33, 46]);

    fillPoly(ring, (x, y) => {
      // Curved diagonal scarf stripe coordinates wrapping around the neck
      const nx = (x - 78) / 45;
      const ny = (y - 44) / 22;
      const bandPos = (nx + 1.1) * 4.0 + ny * 0.65 + Math.sin(phase) * 0.04;
      const shade = clamp(ny * 0.55 + Math.abs(nx) * 0.45, 0, 1);
      return stripePixel(x, y, bandPos, shade);
    }, 3.2);

    // Soft wrap crease separating front neck roll
    for (let i = -3; i <= 3; i++) {
      const x = 78 + i * 10;
      const y = 34 + (i * i) * 0.5;
      line(x - 3, y, x + 3, y + 1, 1.4, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    const phase = t * Math.PI * 2;
    g.fill(0);

    // Draw back hanging tail (left) slightly higher, front hanging tail (right) overlapping nicely
    drawTail(56, 56, 25, 62, phase, 0);
    drawTail(94, 54, 28, 67, phase - 0.5, 1.2);
    // Front thick neck loop overlaps top of both tails cleanly
    drawCollar(phase);

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_striped_scarf_mono;
},
function(){
const cloth_sneakers_red_mono = (() => {
  // 赤いスニーカー　12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const msk = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, edge) {
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      const ri = Math.ceil(edge);
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        const x = i % S, y = (i / S) | 0;
        if (x > 2 && x < S - 3 && y > 2 && y < S - 3 &&
            msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 2 && nx < S - 2 && ny >= 2 && ny < S - 2 && !msk[ny * S + nx]) {
              g[ny * S + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      g[idx[k]] = val[k];
      msk[idx[k]] = 0;
    }
  }

  function fillPoly(pts, shadeFn, edge = 0) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(3, Math.floor(x0)); x1 = Math.min(S - 4, Math.ceil(x1));
    y0 = Math.max(3, Math.floor(y0)); y1 = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(pts, x + 0.5, y + 0.5)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, edge);
  }

  function line(x0, y0, x1, y1, w, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    const ri = Math.ceil(r);
    const r2 = r * r + 0.35;
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r2) dot(cx + dx, cy + dy, col);
        }
      }
    }
  }

  function oval(cx, cy, rx, ry, col) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, col);
      }
    }
  }

  // Draw one classic low-top red canvas sneaker oriented left-heel to right-toe
  function drawShoe(ox, oy, isBack) {
    const p = (x, y) => [ox + x, oy + y];
    const baseShade = isBack ? 0.14 : 0.0;

    // Tongue peeking up behind laces
    fillPoly([
      p(29, 10), p(37, 2), p(46, 5), p(47, 17), p(33, 18)
    ], (x, y) => {
      const weave = ((x + y) % 3 === 0);
      return weave || bayer(x, y) < 0.62 + baseShade ? 1 : 2;
    }, 2.4);

    // Collar opening interior (deep shadow inside ankle collar)
    fillPoly([
      p(4, 14), p(18, 12), p(34, 14), p(35, 22), p(16, 25), p(6, 22)
    ], (x, y) => {
      const xh = ((x + y) % 2 === 0) || ((x - y) % 3 === 0);
      return xh ? 1 : 2;
    }, 2.2);

    // Main red canvas upper body
    const upper = [
      p(2, 16), p(10, 14), p(21, 18), p(31, 16),
      p(38, 10), p(46, 13), p(57, 22), p(71, 27),
      p(83, 30), p(87, 36), p(86, 42),
      p(2, 42), p(0, 32)
    ];
    fillPoly(upper, (x, y) => {
      const lx = x - ox, ly = y - oy;
      // Rich red canvas cross-weave texture with top-left light falloff
      const shade = clamp((ly - 14) / 30 * 0.42 + (lx > 52 ? 0.12 : 0) + baseShade, 0, 0.55);
      const weave = ((x + y) % 4 === 0) || (((x - y) % 4 === 0) && shade > 0.3);
      if (lx < 26 && ly < 29) {
        return bayer(x, y) < 0.48 + baseShade ? 1 : 2;
      }
      return weave || bayer(x, y) < 0.56 + shade * 0.65 ? 1 : 2;
    }, 2.8);

    // Crisp white canvas topstitch seam curving across heel/side quarter
    const stitchPts = [p(8, 29), p(20, 33), p(36, 30), p(47, 21)];
    for (let i = 1; i < stitchPts.length; i++) {
      const a = stitchPts[i - 1], b = stitchPts[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        if ((k % 4) < 2) {
          dot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), 2);
        }
      }
    }

    // Rounded glossy white rubber toe cap
    const toeCap = [
      p(66, 28), p(76, 28), p(85, 32), p(88, 38), p(87, 43), p(63, 43), p(61, 35)
    ];
    fillPoly(toeCap, (x, y) => {
      const lx = x - ox, ly = y - oy;
      if (ly < 32 && lx < 80) return 2; // crisp sunlit rubber glare
      if (ly > 39) return bayer(x, y) < 0.32 ? 1 : 2;
      return bayer(x, y) < 0.08 + baseShade * 0.4 ? 1 : 2;
    }, 2.2);

    // Thick white vulcanized rubber sole with dark foxing stripe & tread edge
    const sole = [
      p(0, 40), p(88, 40), p(89, 47), p(84, 52), p(4, 52), p(0, 48)
    ];
    fillPoly(sole, (x, y) => {
      const lx = x - ox, ly = y - oy;
      if (ly === 42 || ly === 43) return 1; // iconic dark foxing racing stripe
      if (ly >= 49) return ((lx % 4) < 2) ? 1 : 2; // vulcanized rubber waffle lip
      return bayer(x, y) < (isBack ? 0.14 : 0.04) ? 1 : 2;
    }, 2.6);

    // Diagonal toe bumper diamond hatch ticks on front rubber edge
    for (let i = 0; i < 4; i++) {
      line(ox + 68 + i * 4, oy + 44, ox + 71 + i * 4, oy + 48, 1.0, 1);
    }

    // Tiny metal vent eyelets along side panel
    for (const ex of [32, 41]) {
      oval(ox + ex, oy + 35, 2.3, 2.3, 1);
      dot(ox + ex, oy + 35, 2);
    }

    // Crisp white flat shoelaces crisscrossing down the instep
    const laces = [
      [p(37, 13), p(48, 15)],
      [p(42, 17), p(53, 19)],
      [p(47, 21), p(58, 23)],
      [p(53, 25), p(63, 27)]
    ];
    for (const [a, b] of laces) {
      line(a[0], a[1], b[0], b[1], 4.6, 1);
      line(a[0], a[1], b[0], b[1], 2.1, 2);
    }
    // Cute fluttering white bow loop on top eyelet
    line(ox + 41, oy + 12, ox + 35, oy + 7, 4.0, 1);
    line(ox + 41, oy + 12, ox + 35, oy + 7, 1.8, 2);
    line(ox + 44, oy + 12, ox + 51, oy + 8, 4.0, 1);
    line(ox + 44, oy + 12, ox + 51, oy + 8, 1.8, 2);

    // Iconic side white patch edge on ankle cuff
    line(ox + 5, oy + 19, ox + 17, oy + 20, 1.6, 2);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 1); dot(cx, cy + i, 1);
    }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) dot(cx + dx, cy + dy, 1);
    for (let i = -r + 2; i <= r - 2; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
    dot(cx, cy, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.fill(0);

    // Playful alternating stepping bounce
    const stepA = Math.max(0, Math.sin(t * Math.PI * 2)) * 5.0;
    const stepB = Math.max(0, Math.sin(t * Math.PI * 2 + Math.PI)) * 5.0;

    // Ground bounce shadow dashes (crisp 1-bit comic feel, well inside margin)
    const sh1 = Math.round(stepA * 0.4);
    for (let x = 22 + sh1; x <= 96 - sh1; x += 3) dot(x, 89, 1);
    const sh2 = Math.round(stepB * 0.4);
    for (let x = 44 + sh2; x <= 126 - sh2; x += 3) dot(x, 129, 1);

    // Back shoe (upper-left)
    drawShoe(16, Math.round(33 - stepA), true);
    // Front shoe (lower-right hero)
    drawShoe(49, Math.round(69 - stepB), false);

    // Crisp action hop tick marks near heel on push-off
    if (stepB > 2.2) {
      line(34, 114, 41, 111, 1.8, 1);
      line(36, 121, 43, 120, 1.6, 1);
    }
    if (stepA > 2.2) {
      line(108, 49, 115, 45, 1.8, 1);
      line(110, 56, 117, 54, 1.6, 1);
    }

    // Glint sparkle over front white toe cap
    const sp = Math.max(0, 1 - Math.abs(((t * 48) - 18) / 5));
    if (sp > 0.25) sparkle(128, 95, Math.round(7 * sp));

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_sneakers_red_mono;
},
function(){
const cloth_baseball_cap_mono = (() => {
  // 野球帽　12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const msk = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, edge) {
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      const ri = Math.ceil(edge);
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        const x = i % S, y = (i / S) | 0;
        if (x > 2 && x < S - 3 && y > 2 && y < S - 3 &&
            msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 2 && nx < S - 2 && ny >= 2 && ny < S - 2 && !msk[ny * S + nx]) {
              g[ny * S + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      g[idx[k]] = val[k];
      msk[idx[k]] = 0;
    }
  }

  function fillPoly(pts, shadeFn, edge = 0) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(3, Math.floor(x0)); x1 = Math.min(S - 4, Math.ceil(x1));
    y0 = Math.max(3, Math.floor(y0)); y1 = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(pts, x + 0.5, y + 0.5)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, edge);
  }

  function line(x0, y0, x1, y1, w, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    const ri = Math.ceil(r);
    const r2 = r * r + 0.35;
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r2) dot(cx + dx, cy + dy, col);
        }
      }
    }
  }

  function dashCurve(pts, step, col) {
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const ax = pts[i - 1][0], ay = pts[i - 1][1];
      const bx = pts[i][0], by = pts[i][1];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let k = 0; k < n; k++) {
        if ((acc % step) < 2) {
          dot(Math.round(ax + (bx - ax) * k / n), Math.round(ay + (by - ay) * k / n), col);
        }
        acc++;
      }
    }
  }

  function oval(cx, cy, rx, ry, col) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, col);
      }
    }
  }

  function starPoly(cx, cy, rOut, rIn, rot) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = rot + (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? rOut : rIn;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 1); dot(cx, cy + i, 1);
    }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) dot(cx + dx, cy + dy, 1);
    for (let i = -r + 2; i <= r - 2; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
    dot(cx, cy, 2);
  }

  function drawCap(ang, bob, sheen) {
    const cx = 78, cy = 78 + bob;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const xf = (x, y) => [cx + (x - 78) * ca - (y - 78) * sa, cy + (x - 78) * sa + (y - 78) * ca];

    // Deep dark underside brim shadow
    const visorUnder = [
      xf(32, 95), xf(17, 108), xf(22, 118), xf(45, 121),
      xf(74, 114), xf(94, 102), xf(80, 91)
    ];
    fillPoly(visorUnder, (x, y) => {
      return (((x + y) % 2 === 0) || ((x - y) % 3 === 0)) ? 1 : 2;
    }, 2.6);

    // Classic 6-panel navy baseball cap crown
    const crown = [];
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI + (i / 20) * Math.PI;
      crown.push(xf(84 + Math.cos(a) * 51, 86 + Math.sin(a) * 44));
    }
    crown.push(xf(134, 96), xf(124, 106), xf(96, 109), xf(52, 102), xf(33, 94));

    fillPoly(crown, (x, y) => {
      // Inverse transform back to local cap space for consistent fabric shading
      const dx = x - cx, dy = y - cy;
      const lx = 78 + dx * ca + dy * sa;
      const ly = 78 - dx * sa + dy * ca;
      const u = (lx - 72) / 55;
      const v = (ly - 42) / 62;
      // Rich dark navy cotton twill texture with crisp sunlit upper-left crown band
      const light = Math.exp(-Math.pow((lx - 66) / 30, 2) - Math.pow((ly - 58) / 22, 2));
      const glint = Math.exp(-Math.pow(((lx + ly * 0.4) - sheen) / 7, 2)) * 0.45;
      let dens = 0.72 + (u * 0.25 + v * 0.16) - light * 0.34 - glint;
      if (lx > 106) dens += 0.18;
      // Diagonal cotton twill engraving
      if ((Math.round(lx) + Math.round(ly)) % 4 === 0 && dens > 0.35) return 1;
      return bayer(x, y) < clamp(dens, 0.22, 0.94) ? 1 : 2;
    }, 3.2);

    // Top stitched seam lines separating crown panels
    dashCurve([xf(80, 42), xf(64, 58), xf(51, 78), xf(45, 96)], 4, 2);
    dashCurve([xf(82, 42), xf(90, 59), xf(96, 80), xf(96, 106)], 4, 2);
    dashCurve([xf(84, 42), xf(111, 56), xf(124, 78), xf(126, 102)], 4, 2);

    // Embroidered white eyelet ventilation holes
    for (const [ex, ey] of [[61, 61], [103, 60], [119, 73]]) {
      const ep = xf(ex, ey);
      oval(ep[0], ep[1], 3.0, 2.5, 1);
      oval(ep[0], ep[1], 1.5, 1.3, 2);
    }

    // Button finial on top of crown
    const topBtn = xf(81, 42);
    oval(topBtn[0], topBtn[1], 6.5, 4.0, 1);
    oval(topBtn[0] - 1, topBtn[1] - 1, 3.2, 1.8, 2);

    // Prominent crisp white 5-point star emblem on front panel
    const sc = xf(66, 76);
    fillPoly(starPoly(sc[0], sc[1], 14.5, 6.2, ang - 0.12), (x, y) => {
      const d = Math.hypot(x - sc[0], y - sc[1]);
      if (d < 3.5) return 2;
      if (y > sc[1] + 5 && bayer(x, y) < 0.24) return 1;
      return 2;
    }, 2.4);

    // Curved stiff visor brim projecting boldly down-left
    const brim = [
      xf(34, 86), xf(55, 89), xf(80, 92), xf(92, 99),
      xf(74, 111), xf(45, 117), xf(23, 114), xf(16, 105), xf(21, 95)
    ];
    fillPoly(brim, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const lx = 78 + dx * ca + dy * sa;
      const ly = 78 - dx * sa + dy * ca;
      const glint = Math.exp(-Math.pow(((lx + ly * 0.6) - sheen * 0.92) / 6.5, 2));
      let dens = 0.66 + (ly - 94) * 0.012 - glint * 0.55;
      // Crisp bright front lip highlight
      if (ly > 109 && lx < 62 && lx > 24) dens -= 0.24;
      if (dens > 0.36 && (Math.round(lx) - Math.round(ly)) % 4 === 0) return 1;
      return bayer(x, y) < clamp(dens, 0.18, 0.92) ? 1 : 2;
    }, 3.0);

    // Concentric curved baseball cap bill topstitch rows
    for (const off of [0, 5, 10]) {
      dashCurve([
        xf(24 + off * 0.5, 106 - off * 0.6),
        xf(46 + off * 0.4, 111 - off * 0.7),
        xf(72 + off * 0.3, 105 - off * 0.7)
      ], 4, 2);
    }

    // Crisp specular edge highlight along upper visor curve
    const h0 = xf(22, 109), h1 = xf(44, 113);
    line(h0[0], h0[1], h1[0], h1[1], 1.5, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.fill(0);

    const ang = Math.sin(t * Math.PI * 2) * 0.065;
    const bob = Math.sin(t * Math.PI * 2) * 2.5;
    const sheen = 42 + ((t * 1.0) % 1) * 140;

    drawCap(ang, bob, sheen);

    // Sparkling glint near the star emblem
    const sp = Math.max(0, 1 - Math.abs(((t * 48) - 16) / 5));
    if (sp > 0.25) sparkle(50, 54, Math.round(7 * sp));
    const sp2 = Math.max(0, 1 - Math.abs(((t * 48) - 36) / 5));
    if (sp2 > 0.25) sparkle(108, 42, Math.round(6 * sp2));

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_baseball_cap_mono;
},
function(){
const cloth_rain_boots_yellow_mono = (() => {
  // 黄色い長靴　12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const msk = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, edge) {
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      const ri = Math.ceil(edge);
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        const x = i % S, y = (i / S) | 0;
        if (x > 2 && x < S - 3 && y > 2 && y < S - 3 &&
            msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 2 && nx < S - 2 && ny >= 2 && ny < S - 2 && !msk[ny * S + nx]) {
              g[ny * S + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      g[idx[k]] = val[k];
      msk[idx[k]] = 0;
    }
  }

  function fillPoly(pts, shadeFn, edge = 0) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(3, Math.floor(x0)); x1 = Math.min(S - 4, Math.ceil(x1));
    y0 = Math.max(3, Math.floor(y0)); y1 = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(pts, x + 0.5, y + 0.5)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, edge);
  }

  function line(x0, y0, x1, y1, w, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    const ri = Math.ceil(r);
    const r2 = r * r + 0.35;
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r2) dot(cx + dx, cy + dy, col);
        }
      }
    }
  }

  function drawBoot(ox, oy, isBack) {
    // Orient toe facing left, shiny glossy bright rubber (bright paper white vs dark navy cuff & lug sole)
    const p = (x, y) => [ox + x, oy + y];
    const extraShade = isBack ? 0.14 : 0.0;

    // Dark interior shaft cavity visible inside curved top opening
    fillPoly([
      p(24, 6), p(57, 6), p(56, 13), p(25, 13)
    ], (x, y) => (((x + y) % 2 === 0) ? 1 : 2), 2.2);

    // Glossy yellow rubber boot body
    const boot = [
      p(22, 8), p(58, 8), p(57, 62), p(58, 79), p(56, 90),
      p(18, 91), p(5, 89), p(2, 82), p(5, 72),
      p(18, 65), p(24, 56), p(23, 24)
    ];
    fillPoly(boot, (x, y) => {
      const lx = x - ox, ly = y - oy;
      let dens = 0.06 + extraShade;
      // Cylindrical rubber shading on right side of shaft
      if (lx > 42 && ly < 84) dens += ((lx - 42) / 16) * 0.42;
      // Crisp vertical razor-white glossy rubber shine streak on front-left shaft
      if (lx >= 28 && lx <= 33 && ly > 22 && ly < 62) return 2;
      // Lower curved ankle fold shadow
      if (ly > 64 && lx > 34) dens += 0.14;
      // Slight glossy shading along very bottom edge of rounded toe
      if (ly > 82 && lx < 36) dens += 0.12;
      if (lx < 16 && ly > 72 && ly < 78) return 2; // specular toe highlight
      // Soft woodcut cross lines on deeper right curve
      if (dens > 0.34 && ((x - y) % 5 === 0)) return 1;
      return bayer(x, y) < dens ? 1 : 2;
    }, 3.0);

    // Bold dark navy collar trim band around the top opening
    const collar = [
      p(21, 7), p(59, 7), p(59, 18), p(21, 18)
    ];
    fillPoly(collar, (x, y) => {
      const lx = x - ox, ly = y - oy;
      if (ly === 10 && lx < 44) return 2; // crisp top collar gloss line
      const dens = 0.72 + (lx > 45 ? 0.18 : 0);
      return bayer(x, y) < dens ? 1 : 2;
    }, 2.4);

    // Subtle ankle strap / pull-tab detail on back heel
    fillPoly([p(56, 20), p(61, 20), p(61, 30), p(56, 30)], () => 2, 1.8);
    // Crisp curved rubber seam around toe mudguard
    line(ox + 26, oy + 62, ox + 36, oy + 76, 1.4, 1);

    // Heavy dark lugged rubber sole & heel
    const sole = [
      p(1, 86), p(58, 86), p(58, 95), p(54, 98),
      p(40, 98), p(37, 94), p(24, 94), p(21, 98), p(6, 98), p(1, 93)
    ];
    fillPoly(sole, (x, y) => {
      const lx = x - ox, ly = y - oy;
      if (ly === 89 && lx < 48 && lx % 8 < 5) return 2; // crisp rubber edge highlight
      return 1;
    }, 1.8);

    // Cute bold white gloss drop highlight near shin
    line(ox + 30, oy + 26, ox + 30, oy + 46, 3.0, 2);
    dot(ox + 30, oy + 52, 2);
    line(ox + 10, oy + 75, ox + 17, oy + 72, 2.2, 2);
  }

  function drawDrop(cx, cy, r) {
    if (r < 1.2) return;
    const idx = [], val = [];
    for (let y = Math.floor(cy - r * 1.5 - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = x - cx, dy = y - cy;
        // Teardrop contour pointing slightly upward
        const taper = dy < 0 ? 1 + dy / (r * 1.7) : 1;
        if (taper <= 0) continue;
        const d = Math.hypot(dx / (r * taper), dy / (dy < 0 ? r * 1.45 : r));
        if (d <= 1) {
          const i = y * S + x;
          if (x >= 3 && x < S - 3 && y >= 3 && y < S - 3) {
            idx.push(i);
            val.push(dx < 0 && dy < 0.2 ? 2 : (bayer(x, y) < 0.28 ? 1 : 2));
            msk[i] = 1;
          }
        }
      }
    }
    commit(idx, val, 1.8);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 1); dot(cx, cy + i, 1);
    }
    for (let i = -r + 2; i <= r - 2; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
    dot(cx, cy, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.fill(0);

    // Subtle cheerful rain-puddle ground ripples beneath boots
    for (let x = 18; x <= 136; x += 4) {
      if ((x + Math.round(t * 16)) % 12 < 8) dot(x, 134, 1);
    }

    // Back boot slightly right/higher, front boot left/lower (harmonizing with 16bit composition)
    drawBoot(72, 24, true);
    drawBoot(24, 34, false);

    // Animated splashing water droplets arcing off the boots
    const d1 = (t + 0.0) % 1;
    if (d1 < 0.65) {
      const u = d1 / 0.65;
      drawDrop(22 - u * 11, 114 - Math.sin(u * Math.PI) * 18, 3.6 - u * 1.4);
    }
    const d2 = (t + 0.45) % 1;
    if (d2 < 0.62) {
      const u = d2 / 0.62;
      drawDrop(133 + u * 8, 92 - Math.sin(u * Math.PI) * 16, 3.2 - u * 1.2);
    }
    const d3 = (t + 0.25) % 1;
    if (d3 < 0.55) {
      const u = d3 / 0.55;
      drawDrop(98 - u * 8, 56 - Math.sin(u * Math.PI) * 15, 2.8 - u * 1.0);
    }

    // Sparkles on wet glossy yellow rubber
    const sp1 = Math.max(0, 1 - Math.abs(((t * 48) - 10) / 5));
    if (sp1 > 0.25) sparkle(52, 68, Math.round(7 * sp1));
    const sp2 = Math.max(0, 1 - Math.abs(((t * 48) - 32) / 5));
    if (sp2 > 0.25) sparkle(104, 62, Math.round(6 * sp2));

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_rain_boots_yellow_mono;
},
function(){
const cloth_mittens_winter_mono = (() => {
  // 冬のミトン手袋　12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const msk = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, edge) {
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      const ri = Math.ceil(edge);
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        const x = i % S, y = (i / S) | 0;
        if (x > 2 && x < S - 3 && y > 2 && y < S - 3 &&
            msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 2 && nx < S - 2 && ny >= 2 && ny < S - 2 && !msk[ny * S + nx]) {
              g[ny * S + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      g[idx[k]] = val[k];
      msk[idx[k]] = 0;
    }
  }

  function fillPoly(pts, shadeFn, edge = 0) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(3, Math.floor(x0)); x1 = Math.min(S - 4, Math.ceil(x1));
    y0 = Math.max(3, Math.floor(y0)); y1 = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(pts, x + 0.5, y + 0.5)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, edge);
  }

  function line(x0, y0, x1, y1, w, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    const ri = Math.ceil(r);
    const r2 = r * r + 0.35;
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r2) dot(cx + dx, cy + dy, col);
        }
      }
    }
  }

  function drawSnowflake(cx, cy, r) {
    // Crisp white 8-spoke woven snowflake on dark wool knit
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 4;
      const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      line(cx - dx, cy - dy, cx + dx, cy + dy, 2.2, 2);
      if (k % 2 === 0) {
        // Tiny chevron arms on main axes
        const mx = Math.cos(a) * r * 0.62, my = Math.sin(a) * r * 0.62;
        const px = -Math.sin(a) * r * 0.28, py = Math.cos(a) * r * 0.28;
        line(cx + mx, cy + my, cx + mx * 1.25 + px, cy + my * 1.25 + py, 1.5, 2);
        line(cx + mx, cy + my, cx + mx * 1.25 - px, cy + my * 1.25 - py, 1.5, 2);
        line(cx - mx, cy - my, cx - mx * 1.25 + px, cy - my * 1.25 + py, 1.5, 2);
        line(cx - mx, cy - my, cx - mx * 1.25 - px, cy - my * 1.25 - py, 1.5, 2);
      }
    }
    dot(Math.round(cx), Math.round(cy), 1);
  }

  function drawMitten(px, py, flip, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Pivot around wrist cuff top (px, py)
    const xf = (x, y) => [px + (x * flip) * ca - y * sa, py + (x * flip) * sa + y * ca];

    // Thumb sticking inward/outward charmingly
    const thumb = [
      xf(19, 34), xf(33, 27), xf(41, 33), xf(38, 45), xf(27, 53), xf(16, 49)
    ];
    fillPoly(thumb, (x, y) => {
      const weave = ((x + y) % 3 === 0);
      return weave || bayer(x, y) < 0.66 ? 1 : 2;
    }, 3.2);

    // Plump rounded main mitten body
    const body = [];
    body.push(xf(-23, 15), xf(23, 15), xf(26, 40));
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI;
      body.push(xf(Math.cos(a) * 26, 58 + Math.sin(a) * 28));
    }
    body.push(xf(-26, 40));
    fillPoly(body, (x, y) => {
      // Transform back to local mitten coordinates for crisp yarn knit rows
      const dx = x - px, dy = y - py;
      const lx = (dx * ca + dy * sa) * flip;
      const ly = -dx * sa + dy * ca;
      const light = clamp(1 - (lx + 12) / 42, 0.15, 0.9);
      const knit = ((Math.round(ly) % 5 === 0) && (Math.round(lx + ly) % 3 === 0));
      let dens = 0.72 - light * 0.22;
      if (ly > 71) dens += 0.18;
      if (Math.abs(lx) > 20) dens += 0.14;
      if (knit) dens += 0.22;
      return bayer(x, y) < clamp(dens, 0.42, 0.95) ? 1 : 2;
    }, 3.2);

    // Woven white Scandinavian snowflake centered on palm
    const sc = xf(0, 50);
    drawSnowflake(sc[0], sc[1], 13.0);

    // White fluffy ribbed cuff at top of mitten (hanging downward from wrist)
    const cuff = [
      xf(-27, -5), xf(-17, -8), xf(-6, -4), xf(6, -8), xf(17, -4), xf(27, -7),
      xf(25, 17), xf(13, 20), xf(0, 17), xf(-13, 20), xf(-25, 17)
    ];
    fillPoly(cuff, (x, y) => {
      const dx = x - px, dy = y - py;
      const lx = (dx * ca + dy * sa) * flip;
      const ly = -dx * sa + dy * ca;
      // Gentle vertical ribbing & soft lower shade
      if (Math.round(lx + 34) % 7 === 0 && ly > 2 && ly < 16) return 1;
      return ly > 13 && bayer(x, y) < 0.30 ? 1 : 2;
    }, 3.0);

    // Cute white trim dot border just below cuff
    for (let i = -3; i <= 3; i++) {
      const d = xf(i * 7, 24);
      dot(Math.round(d[0]), Math.round(d[1]), 2);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 1); dot(cx, cy + i, 1);
    }
    for (let i = -r + 2; i <= r - 2; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
    dot(cx, cy, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.fill(0);

    const swayL = Math.sin(t * Math.PI * 2) * 0.085 - 0.11;
    const swayR = -Math.sin(t * Math.PI * 2 + 0.4) * 0.085 + 0.11;
    const bobL = Math.sin(t * Math.PI * 2) * 2.0;
    const bobR = Math.cos(t * Math.PI * 2) * 2.0;

    // Arching braided yarn cord connecting both mittens smoothly
    const p0 = [46, 51 + bobL], p1 = [78, 16], p2 = [110, 51 + bobR];
    const pts = [];
    for (let i = 0; i <= 22; i++) {
      const u = i / 22, mu = 1 - u;
      pts.push([
        mu * mu * p0[0] + 2 * mu * u * p1[0] + u * u * p2[0],
        mu * mu * p0[1] + 2 * mu * u * p1[1] + u * u * p2[1]
      ]);
    }
    for (let i = 1; i < pts.length; i++) {
      line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 8.6, 1);
    }
    for (let i = 1; i < pts.length; i++) {
      line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 4.4, (i % 3 === 0) ? 1 : 2);
    }

    // Left and right mittens swaying playfully
    drawMitten(45, 50 + bobL, 1, swayL);
    drawMitten(111, 50 + bobR, -1, swayR);

    // Subtle floating winter snow glints
    const s1 = Math.max(0, 1 - Math.abs(((t * 48) - 14) / 6));
    if (s1 > 0.25) sparkle(30, 34, Math.round(6 * s1));
    const s2 = Math.max(0, 1 - Math.abs(((t * 48) - 36) / 6));
    if (s2 > 0.25) sparkle(126, 36, Math.round(6 * s2));

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_mittens_winter_mono;
},
function(){
const cloth_knit_cardigan_mono = (() => {
  // ニットカーディガン　12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);
  const msk = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, edge) {
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      const ri = Math.ceil(edge);
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        const x = i % S, y = (i / S) | 0;
        if (x > 2 && x < S - 3 && y > 2 && y < S - 3 &&
            msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 2 && nx < S - 2 && ny >= 2 && ny < S - 2 && !msk[ny * S + nx]) {
              g[ny * S + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      g[idx[k]] = val[k];
      msk[idx[k]] = 0;
    }
  }

  function fillPoly(pts, shadeFn, edge = 0) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(3, Math.floor(x0)); x1 = Math.min(S - 4, Math.ceil(x1));
    y0 = Math.max(3, Math.floor(y0)); y1 = Math.min(S - 4, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(pts, x + 0.5, y + 0.5)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, edge);
  }

  function oval(cx, cy, rx, ry, col) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, col);
      }
    }
  }

  function line(x0, y0, x1, y1, w, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    const ri = Math.ceil(r);
    const r2 = r * r + 0.35;
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r2) dot(cx + dx, cy + dy, col);
        }
      }
    }
  }

  // Tactile warm beige cable-knit braided twist pattern in 1-bit
  function cableKnit(x, y, baseLight) {
    const col = ((x - 36) % 16);
    // Vertical groove separating cable braids
    if (col === 0 || col === 15) return bayer(x, y) < 0.78 ? 1 : 2;
    // Interlocking S-twist diagonal braid relief
    const period = y % 18;
    const wave = Math.sin((period / 18) * Math.PI * 2) * 3.4 + 7.5;
    const wave2 = -Math.sin((period / 18) * Math.PI * 2) * 3.4 + 7.5;
    const d1 = Math.abs(col - wave);
    const d2 = Math.abs(col - wave2);
    const ridge = Math.min(d1, d2);
    if (ridge < 1.1) return 1; // crisp engraved twist shadow crease
    let dens = 0.24 - baseLight * 0.14;
    if (ridge < 2.6) dens = 0.06; // bright yarn highlight crest
    else if (col < 3 || col > 12) dens += 0.16;
    if (y % 6 === 0 && (col & 1) === 0) dens += 0.12;
    return bayer(x, y) < clamp(dens, 0.05, 0.72) ? 1 : 2;
  }

  function drawCardigan(sway) {
    // Back dark collar interior behind V-neck
    fillPoly([
      [54, 19], [102, 19], [95, 42], [78, 63], [61, 42]
    ], (x, y) => {
      const xh = ((x + y) % 2 === 0) || ((x - y) % 3 === 0);
      return xh || y > 35 ? 1 : 2;
    }, 2.4);

    // Sleeves (left & right with subtle diagonal rib knit)
    const slvL = [
      [44, 24], [28, 42], [18, 72], [16, 114], [32, 116], [39, 82], [44, 62]
    ];
    const slvR = [
      [112, 24], [128, 42], [138, 72], [140, 114], [124, 116], [117, 82], [112, 62]
    ];
    fillPoly(slvL, (x, y) => {
      const light = clamp(1 - (x - 16) / 30, 0.1, 0.9);
      return cableKnit(x + Math.round(y * 0.18), y, light);
    }, 3.0);
    fillPoly(slvR, (x, y) => {
      const light = clamp((132 - x) / 36, 0.0, 0.65);
      return cableKnit(x - Math.round(y * 0.18), y, light * 0.6);
    }, 3.0);

    // Ribbed cuffs at wrists
    fillPoly([[16, 113], [32, 115], [32, 126], [17, 125]], (x, y) => {
      return (x % 4 === 0) || bayer(x, y) < 0.24 ? 1 : 2;
    }, 2.4);
    fillPoly([[124, 115], [140, 113], [139, 125], [124, 126]], (x, y) => {
      return (x % 4 === 0) || bayer(x, y) < 0.34 ? 1 : 2;
    }, 2.4);

    // Main cardigan torso with gentle bottom hem breeze flutter
    const fl = sway * 3.8;
    const torso = [
      [44, 24], [58, 21], [78, 66], [98, 21], [112, 24],
      [116, 56], [116 + fl * 0.35, 92], [118 + fl, 124],
      [38 + fl, 124], [40 + fl * 0.35, 92], [40, 56]
    ];
    fillPoly(torso, (x, y) => {
      const light = clamp(1 - (x - 42) / 76, 0.0, 0.95);
      return cableKnit(x, y, light);
    }, 3.2);

    // Ribbed bottom hem band fluttering slightly
    const hem = [
      [38 + fl, 122], [118 + fl, 122], [118 + fl, 134], [38 + fl, 134]
    ];
    fillPoly(hem, (x, y) => {
      if (Math.round(x - fl) % 4 === 0) return 1;
      return bayer(x, y) < (x > 84 ? 0.35 : 0.22) ? 1 : 2;
    }, 2.6);

    // Twin cozy hip patch pockets
    for (const [px0, px1] of [[46, 66], [90, 110]]) {
      const pocket = [
        [px0 + fl * 0.4, 93], [px1 + fl * 0.4, 93],
        [px1 + fl * 0.7, 114], [px0 + fl * 0.7, 114]
      ];
      fillPoly(pocket, (x, y) => {
        if (y < 97) return (x % 3 === 0) ? 1 : 2; // ribbed pocket rim
        return cableKnit(x, y, px0 < 78 ? 0.7 : 0.35);
      }, 2.2);
    }

    // Ribbed V-neck placket strip framing center opening
    const placketL = [[53, 21], [62, 21], [80, 66], [80 + fl, 133], [71 + fl, 133], [71, 66]];
    const placketR = [[94, 21], [103, 21], [85, 66], [85 + fl, 133], [76 + fl, 133], [76, 66]];
    fillPoly(placketL, (x, y) => ((y % 4 === 0) ? 1 : (bayer(x, y) < 0.22 ? 1 : 2)), 2.0);
    fillPoly(placketR, (x, y) => ((y % 4 === 0) ? 1 : (bayer(x, y) < 0.26 ? 1 : 2)), 2.0);

    // Crisp center seam dividing overlapping cardigan fronts
    line(78, 65, 78 + fl, 134, 2.0, 1);

    // Classic chunky brown-cue round buttons with glossy white specular dots
    for (let i = 0; i < 4; i++) {
      const by = 74 + i * 16;
      const bx = 78 + fl * ((by - 60) / 74);
      oval(bx, by, 4.2, 4.2, 1);
      dot(Math.round(bx) - 1, Math.round(by) - 1, 2);
      dot(Math.round(bx) + 1, Math.round(by) + 1, 2);
    }

    // Shoulder seam accent lines
    line(44, 25, 42, 62, 2.0, 1);
    line(112, 25, 114, 62, 2.0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.fill(0);

    const sway = Math.sin(t * Math.PI * 2);
    drawCardigan(sway);

    // Subtle soft breeze dash beside fluttering bottom hem
    if (Math.abs(sway) > 0.35) {
      const wx = sway > 0 ? 124 : 18;
      line(wx, 120, wx + (sway > 0 ? 10 : -10), 119, 1.5, 1);
      line(wx + (sway > 0 ? 2 : -2), 125, wx + (sway > 0 ? 9 : -9), 125, 1.3, 1);
    }

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_knit_cardigan_mono;
}
]);
