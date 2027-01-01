window.pixelBatch("9011-mono",[
function(){
const stat_fountain_pen_blue_mono = (() => {
  // 青い万年筆　12fps・48コマ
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

  // Axis frame: pen runs diagonally from lower-left nib tip (30, 126) up-right to finial (130, 26)
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2; // along barrel upward-right
  const nx = -uy, ny = ux; // perpendicular down-right
  const P = (s, d) => [30 + ux * s + nx * d, 126 + uy * s + ny * d];
  const localSD = (x, y) => {
    const dx = x - 30, dy = y - 126;
    return [dx * ux + dy * uy, dx * nx + dy * ny];
  };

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

  // Bake diagonal fountain pen body once
  const staticBuf = new Uint8Array(N);
  (function bakePen() {
    g.fill(0);

    // Classic sculpted golden nib (bright crisp metallic 1-bit tone)
    const nib = [
      P(0, 0), P(16, -6.5), P(28, -11.5), P(37, -8.5),
      P(37, 8.5), P(28, 11.5), P(16, 6.5)
    ];
    fillPoly(nib, (x, y) => {
      const [s, d] = localSD(x, y);
      // Center nib slit
      if (Math.abs(d) < 0.9 && s < 22) return 1;
      // Bright upper-left golden facet vs engraved shaded lower-right facet
      if (d < -1.5 && s > 12) return 2;
      if (d > 2.5) return bayer(x, y) < 0.44 ? 1 : 2;
      // Ornate shoulder scroll line
      if (Math.abs(s - 28) < 1.2 && Math.abs(d) > 3.5) return 1;
      return bayer(x, y) < 0.14 ? 1 : 2;
    }, 2.8);
    // Tiny dark heart-shaped breather hole at center of nib
    const bh = P(22, 0);
    oval(bh[0], bh[1], 2.5, 2.5, 1);

    // Tapered navy lacquered grip section
    const grip = [
      P(34, -8.8), P(55, -11.2), P(55, 11.2), P(34, 8.8)
    ];
    fillPoly(grip, (x, y) => {
      const [, d] = localSD(x, y);
      if (d > -6.5 && d < -3.0) return 2; // razor-white glossy lacquer highlight
      const dens = 0.68 + (d / 12) * 0.25;
      return bayer(x, y) < clamp(dens, 0.35, 0.96) ? 1 : 2;
    }, 2.8);

    // Gold decorative collar ring 1
    const ring1 = [P(54, -12.2), P(61, -12.6), P(61, 12.6), P(54, 12.2)];
    fillPoly(ring1, (x, y) => {
      const [, d] = localSD(x, y);
      if (d < -3.5) return 2;
      return d > 4 ? (bayer(x, y) < 0.55 ? 1 : 2) : 2;
    }, 2.4);

    // Main deep navy blue lacquered barrel (s = 60 .. 138)
    const barrel = [
      P(61, -12.2), P(108, -11.6), P(131, -8.5), P(138, -4.5),
      P(140, 0),
      P(138, 4.5), P(131, 8.5), P(108, 11.6), P(61, 12.2)
    ];
    fillPoly(barrel, (x, y) => {
      const [s, d] = localSD(x, y);
      // Bold razor-sharp white lacquer reflection stripe running down top side
      if (d >= -7.8 && d <= -3.6 && s > 64 && s < 126) return 2;
      if (d >= -1.8 && d <= -0.4 && s > 68 && s < 118 && ((x + y) % 3 !== 0)) return 2;
      // Cylindrical dark navy tone with fine engraved cross-lines on lower underside
      const norm = (d + 12) / 24;
      let dens = 0.58 + norm * 0.40;
      if (d > 5.0 && ((x + y) % 3 === 0)) return 1;
      if (s > 128) dens += 0.14;
      return bayer(x, y) < clamp(dens, 0.35, 0.96) ? 1 : 2;
    }, 3.0);

    // Gold decorative mid-barrel ring & tail finial band
    const ring2 = [P(88, -12.5), P(95, -12.4), P(95, 12.4), P(88, 12.5)];
    fillPoly(ring2, (x, y) => {
      const [, d] = localSD(x, y);
      return (d < -3.0 || (d > -0.5 && d < 2.2)) ? 2 : (bayer(x, y) < 0.52 ? 1 : 2);
    }, 2.2);

    const finial = [P(132, -8.0), P(139, -4.5), P(141, 0), P(139, 4.5), P(132, 8.0)];
    fillPoly(finial, (x, y) => {
      const [, d] = localSD(x, y);
      return d < -1 ? 2 : (bayer(x, y) < 0.45 ? 1 : 2);
    }, 2.2);

    // Pocket clip running along upper flank of barrel
    const clip = [P(86, -15.5), P(128, -12.5), P(129, -8.8), P(86, -11.5)];
    fillPoly(clip, (x, y) => {
      const [, d] = localSD(x, y);
      return d < -12 ? 2 : (bayer(x, y) < 0.38 ? 1 : 2);
    }, 2.0);
    // Tiny rounded clip ball end
    const cb = P(86, -13.5);
    oval(cb[0], cb[1], 3.2, 3.2, 1);
    dot(Math.round(cb[0]) - 1, Math.round(cb[1]) - 1, 2);

    staticBuf.set(g);
  })();

  function drawDrop(cx, cy, r) {
    if (r < 1.2) return;
    const idx = [], val = [];
    for (let y = Math.floor(cy - r * 1.5 - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const taper = dy < 0 ? 1 + dy / (r * 1.6) : 1;
        if (taper <= 0) continue;
        const d = Math.hypot(dx / (r * taper), dy / (dy < 0 ? r * 1.4 : r));
        if (d <= 1) {
          const i = y * S + x;
          if (x >= 3 && x < S - 3 && y >= 3 && y < S - 3) {
            idx.push(i);
            val.push(dx < -r * 0.15 && dy < r * 0.25 && d < 0.65 ? 2 : 1);
            msk[i] = 1;
          }
        }
      }
    }
    commit(idx, val, 1.5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.set(staticBuf);

    // Subtle animated ink droplet forming & dropping gently from nib tip (staying well inside bottom edge)
    const dCycle = t;
    if (dCycle < 0.45) {
      const r = 1.6 + (dCycle / 0.45) * 3.0;
      drawDrop(28, 128 + (dCycle / 0.45) * 2.5, r);
    } else if (dCycle < 0.78) {
      const u = (dCycle - 0.45) / 0.33;
      drawDrop(28, 130.5 + u * u * 11, 3.8 - u * 1.4);
    }

    // Moving white specular glint star traveling along barrel & nib
    const spNib = Math.max(0, 1 - Math.abs(((t * 48) - 10) / 5));
    if (spNib > 0.25) {
      const pNib = P(19, -7);
      sparkle(Math.round(pNib[0]), Math.round(pNib[1]), Math.round(8 * spNib));
    }
    const spMid = Math.max(0, 1 - Math.abs(((t * 48) - 32) / 6));
    if (spMid > 0.25) {
      const pMid = P(98, -7);
      sparkle(Math.round(pMid[0]), Math.round(pMid[1]), Math.round(7 * spMid));
    }

    // Tiny dashed ink flourish curve near nib tip
    if (dCycle > 0.55 && dCycle < 0.92) {
      dot(19, 123, 1); dot(22, 120, 1);
    }

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_fountain_pen_blue_mono;
},
function(){
const stat_pastel_markers_mono = (() => {
  // パステルマーカー束　12fps・48コマ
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

  // Distinct 1-bit tonal patterns representing pastel pink / sky / mint / yellow caps
  function capPattern(idx, x, y, cx) {
    const u = (x - (cx - 12)) / 24;
    if (u > 0.16 && u < 0.31) return 2; // razor-white glossy cylindrical highlight on every cap
    const sideDark = u > 0.68 ? 0.25 : 0.0;
    if (idx === 0) {
      // Pink cue: soft mid-density cross-dot stipple
      return bayer(x, y) < clamp(0.46 + sideDark, 0.2, 0.85) ? 1 : 2;
    } else if (idx === 1) {
      // Sky blue cue: crisp diagonal fine hatch
      return ((x + y) % 3 === 0) || bayer(x, y) < sideDark + 0.12 ? 1 : 2;
    } else if (idx === 2) {
      // Mint green cue: horizontal delicate engraving stripes
      return (y % 3 === 0) || bayer(x, y) < 0.18 + sideDark ? 1 : 2;
    } else {
      // Pastel yellow cue: airy bright light stipple
      return bayer(x, y) < clamp(0.14 + sideDark * 0.9, 0.05, 0.52) ? 1 : 2;
    }
  }

  function drawMarker(idx, cx, lift) {
    const yTop = 27 - lift;
    const capH = 40;
    const xL = cx - 12, xR = cx + 12;

    // White lower marker barrel (no text, clean cylindrical shade)
    fillPoly([
      [xL + 1, yTop + capH - 2], [xR - 1, yTop + capH - 2],
      [xR - 1, 126], [xL + 1, 126]
    ], (x, y) => {
      const u = (x - xL) / 24;
      if (u > 0.18 && u < 0.38) return 2;
      if (u > 0.72) return bayer(x, y) < 0.26 ? 1 : 2;
      return bayer(x, y) < 0.06 ? 1 : 2;
    }, 2.6);

    // Matching pastel color band ring near lower base
    fillPoly([
      [xL + 1, 114], [xR - 1, 114], [xR - 1, 121], [xL + 1, 121]
    ], (x, y) => capPattern(idx, x, y, cx), 1.6);

    // Rounded pastel marker cap
    const cap = [
      [xL + 4, yTop], [xR - 4, yTop],
      [xR, yTop + 6], [xR, yTop + capH],
      [xL, yTop + capH], [xL, yTop + 6]
    ];
    fillPoly(cap, (x, y) => capPattern(idx, x, y, cx), 2.8);

    // Molded vertical pocket clip groove on cap side
    line(cx + 6, yTop + 6, cx + 6, yTop + 31, 2.0, 1);
    line(cx + 4, yTop + 6, cx + 4, yTop + 29, 1.4, 2);

    // Crisp rim line at bottom of cap
    line(xL, yTop + capH - 2, xR, yTop + capH - 2, 1.8, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.fill(0);

    const centers = [41, 66, 91, 116];

    // Clear plastic tray back edge behind markers
    fillPoly([
      [23, 58], [134, 58], [134, 130], [23, 130]
    ], (x, y) => (bayer(x, y) < 0.08 ? 1 : 2), 2.8);

    // Four pastel markers sequentially bobbing smoothly
    for (let i = 0; i < 4; i++) {
      const ph = ((t * 4) - i + 4) % 4;
      const bounce = ph < 1 ? Math.sin(ph * Math.PI) * 7.0 : 0;
      drawMarker(i, centers[i], Math.round(bounce));
    }

    // Translucent clear front plastic pocket wall (semi-open engraving lines & diagonal sheen)
    const wallY0 = 64, wallY1 = 132;
    // Upper lip highlight bar
    line(22, wallY0, 135, wallY0, 5.2, 1);
    line(24, wallY0, 133, wallY0, 2.4, 2);
    // Crisp side framing walls
    line(22, wallY0, 22, wallY1, 5.2, 1);
    line(22, wallY0 + 2, 22, wallY1 - 2, 2.2, 2);
    line(135, wallY0, 135, wallY1, 5.2, 1);
    line(135, wallY0 + 2, 135, wallY1 - 2, 2.2, 2);
    // Thick clear tray base bar
    fillPoly([
      [21, 125], [136, 125], [136, 134], [21, 134]
    ], (x, y) => {
      if (y === 127 || y === 128) return 2;
      return bayer(x, y) < 0.25 ? 1 : 2;
    }, 2.8);

    // Diagonal crisp plastic glass sheen lines crossing the transparent front panel
    for (const sx of [38, 43, 98, 103]) {
      line(sx, 70, sx + 22, 120, sx % 5 === 0 ? 1.4 : 2.6, 2);
    }

    // Traveling sparkle hopping across the 4 caps in sequence
    const activeIdx = Math.floor(t * 4) % 4;
    const localT = (t * 4) - Math.floor(t * 4);
    const sp = Math.sin(localT * Math.PI);
    if (sp > 0.35) {
      sparkle(centers[activeIdx], 19, Math.round(7 * sp));
    }

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_pastel_markers_mono;
},
function(){
const stat_eraser_sleeve_mono = (() => {
  // プラスチック消しゴム　12fps・48コマ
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

  // Isometric box axes in native 156px coordinates
  // U runs down-left (eraser tip toward viewer), V runs up-right? Let's match crisp 3/4 view:
  // Back-top corner to Front-left tip along (-0.78, +0.62), width along (+0.78, +0.44), thickness downward (0, +28)
  function drawEraser(ang, bob) {
    const cx = 78, cy = 78 + bob;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (x, y) => [cx + (x - 78) * ca - (y - 78) * sa, cy + (x - 78) * sa + (y - 78) * ca];

    // Linear interpolation along 3D prism edges (s=0 back-right sleeve, s=1 front-left rubber tip)
    const A0 = [90, 22], B0 = [135, 50]; // back-right top corners
    const A1 = [22, 69], B1 = [67, 97]; // front-left top corners
    const H = 31; // vertical thickness

    const topPt = (s, w) => rot(
      (A0[0] + (A1[0] - A0[0]) * s) + ((B0[0] - A0[0]) + ((B1[0] - A1[0]) - (B0[0] - A0[0])) * s) * w,
      (A0[1] + (A1[1] - A0[1]) * s) + ((B0[1] - A0[1]) + ((B1[1] - A1[1]) - (B0[1] - A0[1])) * s) * w
    );
    const botPt = (s, w) => {
      const q = topPt(s, w);
      return [q[0], q[1] + H];
    };

    // Soft cast shadow dashes under eraser block
    for (let i = 0; i < 12; i++) {
      const p0 = botPt(i / 12, 0.15);
      const p1 = botPt(i / 12, 1.0);
      dot(Math.round((p0[0] + p1[0]) * 0.5) - 6, Math.round(p1[1] + 9), 1);
    }

    // Helper to draw a face strip from s0..s1 with distinct stripe tone
    // Classic 3-stripe paper sleeve: black band (0..0.24), white band (0.24..0.48), blue halftone band (0.48..0.72), exposed white plastic eraser (0.72..1.0)
    function stripeShade(band, face, x, y) {
      if (band === "rubber") {
        // Soft sunlit white plastic eraser rubber
        if (face === "top") return bayer(x, y) < 0.03 ? 1 : 2;
        if (face === "left") return bayer(x, y) < 0.18 ? 1 : 2;
        return bayer(x, y) < 0.34 ? 1 : 2;
      }
      if (band === "blue") {
        // Crisp mid-tone blue sleeve cue via diagonal hatch + Bayer
        if (face === "top") return ((x + y) % 4 === 0) || bayer(x, y) < 0.34 ? 1 : 2;
        return ((x + y) % 3 === 0) || bayer(x, y) < 0.58 ? 1 : 2;
      }
      if (band === "white") {
        if (face === "top") return 2;
        return bayer(x, y) < 0.22 ? 1 : 2;
      }
      // "black" classic dark band
      if (face === "top") return bayer(x, y) < 0.86 ? 1 : 2;
      return 1;
    }

    const bands = [
      ["black", 0.00, 0.24],
      ["white", 0.24, 0.48],
      ["blue",  0.48, 0.72],
      ["rubber", 0.72, 1.00]
    ];

    // Draw right/side thickness face (w = 1, s = 0..1)
    for (const [name, s0, s1] of bands) {
      fillPoly([
        topPt(s0, 1), topPt(s1, 1), botPt(s1, 1), botPt(s0, 1)
      ], (x, y) => stripeShade(name, "side", x, y), 1.6);
    }

    // Draw front-left thickness face (s = 1, w = 0..1)
    fillPoly([
      topPt(1, 0), topPt(1, 1), botPt(1, 1), botPt(1, 0)
    ], (x, y) => {
      return bayer(x, y) < 0.16 ? 1 : 2;
    }, 1.8);

    // Draw top sunlit face bands
    for (const [name, s0, s1] of bands) {
      fillPoly([
        topPt(s0, 0), topPt(s0, 1), topPt(s1, 1), topPt(s1, 0)
      ], (x, y) => stripeShade(name, "top", x, y), 1.4);
    }

    // Bold clean outer isometric silhouette ink frame (2.8px woodcut weight)
    const hull = [
      topPt(0, 0), topPt(0, 1), botPt(0, 1), botPt(1, 1), botPt(1, 0), topPt(1, 0)
    ];
    for (let i = 0; i < hull.length; i++) {
      const a = hull[i], b = hull[(i + 1) % hull.length];
      line(a[0], a[1], b[0], b[1], 3.2, 1);
    }
    // Crisp inner ridge bevel lines separating top/front/side
    const t01 = topPt(1, 1), t00 = topPt(1, 0), t10 = topPt(0, 1), b11 = botPt(1, 1);
    line(t00[0], t00[1], t01[0], t01[1], 2.2, 1);
    line(t10[0], t10[1], t01[0], t01[1], 2.2, 1);
    line(t01[0], t01[1], b11[0], b11[1], 2.2, 1);

    // Crisp sleeve mouth edge overlap lip at s = 0.72
    const slA = topPt(0.72, 0), slB = topPt(0.72, 1), slC = botPt(0.72, 1);
    line(slA[0], slA[1], slB[0], slB[1], 2.8, 1);
    line(slB[0], slB[1], slC[0], slC[1], 2.8, 1);
    // Razor-white specular highlight edge on exposed rubber corner
    const hA = topPt(0.76, 0.12), hB = topPt(0.95, 0.12);
    line(hA[0], hA[1], hB[0], hB[1], 2.4, 2);

    // Tiny subtle eraser crumb specks near tip
    const cr = botPt(1.06, 0.35);
    dot(Math.round(cr[0] - 8), Math.round(cr[1] + 2), 1);
    dot(Math.round(cr[0] - 11), Math.round(cr[1] + 5), 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.fill(0);

    const ang = Math.sin(t * Math.PI * 2) * 0.055;
    const bob = Math.sin(t * Math.PI * 2) * 2.5;
    drawEraser(ang, bob);

    // Crisp sparkle glinting on white rubber corner
    const sp1 = Math.max(0, 1 - Math.abs(((t * 48) - 14) / 5));
    if (sp1 > 0.25) sparkle(44, 72, Math.round(8 * sp1));
    const sp2 = Math.max(0, 1 - Math.abs(((t * 48) - 36) / 5));
    if (sp2 > 0.25) sparkle(98, 42, Math.round(6 * sp2));

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_eraser_sleeve_mono;
},
function(){
const stat_clear_ruler_mono = (() => {
  // 透明な定規　12fps・48コマ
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

  // Diagonal 15cm clear ruler axis running lower-left to upper-right (-40 deg)
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2;
  const nx = -uy, ny = ux; // perpendicular down-right
  const cx = 78, cy = 78;
  const P = (s, d) => [cx + ux * s + nx * d, cy + uy * s + ny * d];
  const localSD = (x, y) => {
    const dx = x - cx, dy = y - cy;
    return [dx * ux + dy * uy, dx * nx + dy * ny];
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.fill(0);

    // Subtle glass thickness extrusion on bottom-right side
    const len = 69, halfW = 16.5;
    const backPts = [
      P(-len + 2, -halfW + 3), P(len + 2, -halfW + 3),
      P(len + 2, halfW + 4), P(-len + 2, halfW + 4)
    ];
    fillPoly(backPts, (x, y) => {
      return ((x + y) % 3 === 0) ? 1 : 2;
    }, 2.4);

    // Sweeping glossy glass reflection band position
    const sheenPos = -95 + t * 190;

    // Main transparent ruler body (airy translucent stipple + sliding crisp white glare ribbon)
    const body = [
      P(-len, -halfW), P(len, -halfW),
      P(len, halfW), P(-len, halfW)
    ];
    fillPoly(body, (x, y) => {
      const [s, d] = localSD(x, y);
      // Punch out hanging eyelet hole near upper-right end
      const hd = Math.hypot(s - (len - 10), d - 2);
      if (hd < 4.5) return 0; // transparent hole showing background!
      if (hd < 6.4) return 1; // crisp ink ring around eyelet hole

      // Animated bright white diagonal specular sheen band sliding across clear plastic
      const glareDist = Math.abs((s + d * 0.6) - sheenPos);
      if (glareDist < 10.5 || (glareDist > 14 && glareDist < 17)) return 2;

      // Subtle bevel glass edge highlights
      if (d < -halfW + 3.2) return 2;
      if (d > halfW - 3.6) return bayer(x, y) < 0.28 ? 1 : 2;

      // Crisp translucent light-blue stipple tone
      return bayer(x, y) < 0.14 ? 1 : 2;
    }, 2.8);

    // Crisp razor-sharp millimeter/centimeter graduation tick marks along top edge (NO numbers/text)
    const tickCount = 30;
    for (let i = 0; i <= tickCount; i++) {
      const s = -len + 7 + (i / tickCount) * (len * 2 - 24);
      const isMajor = (i % 5 === 0);
      const isMid = (i % 5 === 2 || i % 5 === 3) ? false : false;
      const tickLen = isMajor ? 11.5 : (i % 5 === 2 ? 7.0 : 5.2);
      const w = isMajor ? 2.2 : 1.3;
      const a = P(s, -halfW);
      const b = P(s, -halfW + tickLen);
      line(a[0], a[1], b[0], b[1], w, 1);
      if (isMajor && i < tickCount && !isMid) {
        // Tiny crisp horizontal engraving bar accent dot below major tick
        const c = P(s, -halfW + tickLen + 3.8);
        dot(Math.round(c[0]), Math.round(c[1]), 1);
      }
    }

    // Subtle frosted bottom bevel line
    const bl0 = P(-len + 4, halfW - 4), bl1 = P(len - 4, halfW - 4);
    line(bl0[0], bl0[1], bl1[0], bl1[1], 1.3, 1);

    // Crisp specular sparkle riding alongside the glass reflection sweep
    if (sheenPos > -58 && sheenPos < 52) {
      const spPos = P(sheenPos, -2);
      sparkle(Math.round(spPos[0]), Math.round(spPos[1]), 6);
    }

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_clear_ruler_mono;
},
function(){
const stat_hole_punch_mono = (() => {
  // 二穴パンチ　12fps・48コマ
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

  // Bake static heavy base tray + paper guide + rubber feet
  const baseBuf = new Uint8Array(N);
  (function bakeBase() {
    g.fill(0);

    // Flat heavy steel bottom rubber base tray
    const tray = [
      [19, 108], [137, 108], [137, 121], [130, 127], [26, 127], [19, 121]
    ];
    fillPoly(tray, (x, y) => {
      if (y > 119) return 1; // thick dark rubber base cushion
      return bayer(x, y) < 0.72 ? 1 : 2;
    }, 3.0);

    // Metal deck platform above rubber tray
    const deck = [
      [21, 95], [133, 95], [136, 109], [20, 109]
    ];
    fillPoly(deck, (x, y) => {
      if (y < 99) return 2; // sunlit brushed metal lip
      const dens = 0.24 + ((y - 99) / 10) * 0.28 + (x > 102 ? 0.14 : 0);
      return bayer(x, y) < clamp(dens, 0.08, 0.78) ? 1 : 2;
    }, 2.8);

    // Center little sliding paper-guide tab & slot
    fillPoly([[58, 103], [78, 103], [78, 107], [58, 107]], () => 1, 0);

    // Rear metal upright hinge pillar supporting pivot axle
    const pillar = [
      [96, 68], [128, 68], [132, 97], [96, 97]
    ];
    fillPoly(pillar, (x, y) => {
      const dens = 0.56 + (x > 116 ? 0.22 : 0);
      return ((x + y) % 4 === 0) || bayer(x, y) < dens ? 1 : 2;
    }, 2.6);

    baseBuf.set(g);
  })();

  function drawConfetti(cx, cy, rx, ry, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const idx = [], val = [];
    const m = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - m); y <= Math.ceil(cy + m); y++) {
      for (let x = Math.floor(cx - m); x <= Math.ceil(cx + m); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) {
          const i = y * S + x;
          if (x >= 3 && x < S - 3 && y >= 3 && y < S - 3) {
            idx.push(i); val.push(2); msk[i] = 1;
          }
        }
      }
    }
    commit(idx, val, 1.8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.set(baseBuf);

    // Punch press animation: crisp downward snap around frame 10..20, smooth spring rebound
    let press = 0;
    if (t >= 0.14 && t < 0.26) {
      press = Math.sin(((t - 0.14) / 0.12) * Math.PI * 0.5);
    } else if (t >= 0.26 && t < 0.34) {
      press = 1.0;
    } else if (t >= 0.34 && t < 0.52) {
      press = Math.cos(((t - 0.34) / 0.18) * Math.PI * 0.5);
    }

    // Steel cylindrical punch blade post pushing down inside the paper slot
    const pinY = 69 + Math.round(press * 19);
    fillPoly([
      [42, pinY], [51, pinY], [51, 95], [42, 95]
    ], (x, y) => (x < 45 ? 2 : (bayer(x, y) < 0.55 ? 1 : 2)), 1.8);
    fillPoly([
      [68, pinY], [77, pinY], [77, 95], [68, 95]
    ], (x, y) => (x < 71 ? 2 : (bayer(x, y) < 0.55 ? 1 : 2)), 1.8);

    // Curved ergonomic blue metal handle pivoting around rear axle (112, 74)
    const ang = -0.34 + press * 0.36;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivot = (x, y) => [
      112 + (x - 112) * ca - (y - 74) * sa,
      74 + (x - 112) * sa + (y - 74) * ca
    ];
    const handle = [
      pivot(16, 63), pivot(24, 52), pivot(44, 42), pivot(72, 38),
      pivot(98, 42), pivot(121, 55), pivot(128, 72), pivot(123, 82),
      pivot(104, 80), pivot(84, 70), pivot(54, 68), pivot(26, 72), pivot(18, 70)
    ];

    fillPoly(handle, (x, y) => {
      // Transform back to handle local coords for consistent metallic sheen
      const dx = x - 112, dy = y - 74;
      const lx = 112 + dx * ca + dy * sa;
      const ly = 74 - dx * sa + dy * ca;
      // Bold crisp white glossy ridge curving along top of blue metal handle
      const archY = 44 + Math.pow((lx - 70) / 56, 2) * 20;
      if (ly >= archY - 2 && ly <= archY + 4.5 && lx > 28 && lx < 108) return 2;
      // Rich blue enamel halftone with darker lower flange
      let dens = 0.52 + ((ly - archY) / 30) * 0.36 + (lx > 98 ? 0.16 : 0);
      if (dens > 0.5 && ((Math.round(lx) + Math.round(ly)) % 4 === 0)) return 1;
      return bayer(x, y) < clamp(dens, 0.25, 0.94) ? 1 : 2;
    }, 3.2);

    // Subtle crisp lower handle lip highlight
    const hl0 = pivot(24, 66), hl1 = pivot(66, 62);
    line(hl0[0], hl0[1], hl1[0], hl1[1], 1.6, 2);

    // Steel pivot rivet bolt on rear hinge
    oval(112, 74, 6.2, 6.2, 1);
    oval(111, 73, 3.0, 3.0, 2);

    // Snap action ticks on press impact!
    if (press > 0.85) {
      line(18, 56, 25, 62, 1.8, 1);
      line(15, 67, 22, 69, 1.8, 1);
    }

    // Two tiny punched white paper confetti discs hopping cheerfully out the left side
    if (t >= 0.26 && t < 0.72) {
      const u = (t - 0.26) / 0.46;
      const c1x = 40 - u * 22;
      const c1y = 92 - Math.sin(u * Math.PI) * 24 + u * 24;
      drawConfetti(c1x, c1y, 5.0, 2.8 + Math.abs(Math.cos(u * Math.PI * 3)) * 2.0, u * 4.5);
      const c2x = 64 - u * 36;
      const c2y = 95 - Math.sin(u * Math.PI) * 18 + u * 28;
      drawConfetti(c2x, c2y, 4.4, 2.5 + Math.abs(Math.sin(u * Math.PI * 3)) * 2.0, -u * 5.0);
    }

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_hole_punch_mono;
},
function(){
const stat_clipboard_pad_mono = (() => {
  // クリップボード板　12fps・48コマ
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

  function rectBox(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(Math.round(x + i), Math.round(y + j), c);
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

  // Bake static wood-grain hardboard & lower stack rim
  const boardBuf = new Uint8Array(N);
  (function bakeBoard() {
    g.fill(0);

    // Thick wood board depth rim (bottom-right bevel shadow)
    const rim = [
      [34, 30], [122, 30], [128, 36], [128, 130], [122, 137],
      [34, 137], [28, 130], [28, 36]
    ];
    fillPoly(rim, () => 1, 2.6);

    // Warm engraved wooden hardboard face
    const face = [
      [35, 28], [121, 28], [125, 33], [125, 126], [121, 131],
      [35, 131], [31, 126], [31, 33]
    ];
    fillPoly(face, (x, y) => {
      // Flowing vertical engraved wood-grain lines
      const grain = Math.sin((x * 0.28) + Math.sin(y * 0.08) * 1.4);
      let dens = 0.56 + (x > 96 ? 0.14 : 0) + (y > 118 ? 0.16 : 0);
      if (grain > 0.72) return 1;
      if (x < 35 || y < 32) dens -= 0.22; // crisp sunlit board bevel highlight
      return bayer(x, y) < clamp(dens, 0.22, 0.90) ? 1 : 2;
    }, 2.4);

    // Crisp hanging loop peeking above top clip
    fillPoly([
      [69, 15], [87, 15], [90, 22], [90, 29], [66, 29], [66, 22]
    ], (x, y) => {
      const hd = Math.hypot(x - 78, y - 22);
      if (hd < 4.5) return 0; // transparent cutout hole!
      return bayer(x, y) < 0.35 ? 1 : 2;
    }, 2.6);

    boardBuf.set(g);
  })();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.set(boardBuf);

    const curl = 10 + Math.sin(t * Math.PI * 2) * 5.0;

    // Subtle dark cast shadow on wooden board beneath curling bottom-right paper corner
    fillPoly([
      [42, 42], [115, 42], [115, 122], [42, 122]
    ], (x, y) => {
      return (((x + y) % 3 === 0) ? 1 : 2);
    }, 0);

    // Crisp white checklist paper sheet with animated peeling bottom-right corner
    const sheet = [
      [40, 38], [113, 38], [113, 118 - curl],
      [113 - curl, 118], [40, 118]
    ];
    fillPoly(sheet, (x, y) => {
      // Soft hatched shadow near the upturned curl crease
      const creaseDist = (x + y) - (113 + 118 - curl);
      if (creaseDist > -10 && bayer(x, y) < clamp((creaseDist + 10) / 14 * 0.4, 0, 0.45)) return 1;
      // Soft shadow cast downward by silver spring clip
      if (y < 49 && x > 54 && x < 102) return bayer(x, y) < 0.35 ? 1 : 2;
      return 2;
    }, 2.4);

    // Curled-up triangular paper corner flap (shaded underside)
    const flap = [
      [113, 118 - curl], [113 - curl, 118],
      [113 - curl * 0.92, 118 - curl * 0.92]
    ];
    fillPoly(flap, (x, y) => {
      return bayer(x, y) < 0.24 ? 1 : 2;
    }, 2.2);

    // Three neat checklist rows (square checkbox + ruled line bar, NO text)
    const rowsY = [59, 78, 97];
    for (let i = 0; i < 3; i++) {
      const ry = rowsY[i];
      // Outer checkbox frame
      rectBox(49, ry, 11, 11, 1);
      rectBox(51, ry + 2, 7, 7, 2);
      // Clean dark ruled placeholder lines
      const lw = i === 0 ? 38 : (i === 1 ? 34 : 26);
      line(65, ry + 4, 65 + lw, ry + 4, 2.2, 1);
      line(65, ry + 9, 65 + lw - 10, ry + 9, 1.3, 1);
      // Top two boxes checked with crisp bold checkmarks
      if (i < 2) {
        line(51, ry + 5, 54, ry + 8, 2.2, 1);
        line(54, ry + 8, 61, ry + 0, 2.4, 1);
      }
    }

    // Brushed silver strong top spring clip clamping sheet
    const clip = [
      [55, 25], [101, 25], [104, 31], [104, 42],
      [52, 42], [52, 31]
    ];
    fillPoly(clip, (x, y) => {
      if (y < 30) return 2; // razor-white brushed metal highlight ridge
      if (y > 38) return bayer(x, y) < 0.52 ? 1 : 2;
      return bayer(x, y) < 0.20 ? 1 : 2;
    }, 2.6);
    // Clip rivets
    for (const rx of [61, 95]) {
      oval(rx, 35, 2.4, 2.4, 1);
      dot(rx, 34, 2);
    }
    // Lower bent clamping bar
    line(58, 43, 98, 43, 2.8, 1);

    // Sparkling glint traveling from checkbox 1 -> checkbox 2
    const spA = Math.max(0, 1 - Math.abs(((t * 48) - 12) / 5));
    if (spA > 0.25) sparkle(61, 57, Math.round(6 * spA));
    const spB = Math.max(0, 1 - Math.abs(((t * 48) - 32) / 5));
    if (spB > 0.25) sparkle(61, 76, Math.round(6 * spB));

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_clipboard_pad_mono;
},
function(){
const stat_sticky_notes_mono = (() => {
  // 付箋メモ束　12fps・48コマ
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

  // Isometric square sticky-note block vertices
  const T = [78, 39];
  const L = [22, 67];
  const R = [134, 67];
  const F = [78, 95];
  const H = 37; // stack height
  const LB = [L[0], L[1] + H];
  const RB = [R[0], R[1] + H];
  const FB = [F[0], F[1] + H];

  // Bake static isometric paper stack base once
  const baseBuf = new Uint8Array(N);
  (function bakeBase() {
    g.fill(0);

    // Subtle crisp left side wall: tightly stacked bright paper sheet striations
    fillPoly([L, F, FB, LB], (x, y) => {
      const u = (x - L[0]) / (F[0] - L[0]);
      const yTop = L[1] + u * (F[1] - L[1]);
      const sheetIdx = Math.round(y - yTop);
      if (sheetIdx % 4 === 0) return 1; // crisp individual paper sheet seam
      return bayer(x, y) < 0.22 + (sheetIdx / H) * 0.14 ? 1 : 2;
    }, 2.8);

    // Darker shaded right side wall: denser stacked paper lines + cross-tone
    fillPoly([F, R, RB, FB], (x, y) => {
      const u = (x - F[0]) / (R[0] - F[0]);
      const yTop = F[1] - u * (F[1] - R[1]);
      const sheetIdx = Math.round(y - yTop);
      if (sheetIdx % 3 === 0) return 1;
      return bayer(x, y) < 0.48 + (sheetIdx / H) * 0.18 ? 1 : 2;
    }, 2.8);

    // Flat top exposed sticky-note sheet underneath the peeling top note
    fillPoly([T, R, F, L], (x, y) => {
      // Soft faint adhesive strip shade along top-left back edge
      const d = (x - T[0]) * 0.5 + (y - T[1]);
      return bayer(x, y) < (d < 16 ? 0.14 : 0.05) ? 1 : 2;
    }, 2.4);

    // Re-ink strong crisp isometric ridge lines separating stack faces
    line(L[0], L[1], F[0], F[1], 2.4, 1);
    line(F[0], F[1], R[0], R[1], 2.4, 1);
    line(F[0], F[1], FB[0], FB[1], 2.6, 1);

    baseBuf.set(g);
  })();

  function drawCurledNote(lift) {
    // Soft hatched shadow cast beneath the curling bottom-right half of top sheet
    const shPoly = [
      [74, 43], [129, 66], [84, 93], [49, 77]
    ];
    fillPoly(shPoly, (x, y) => {
      const dist = clamp((x - 56) / 60, 0, 1);
      if (dist > 0.25 && ((x + y) % 3 === 0)) return 1;
      return bayer(x, y) < dist * 0.35 ? 1 : 2;
    }, 0);

    // Smooth curved fluttering sheet rising gracefully toward upper-right (yellow bright paper)
    const cols = 12;
    const backPts = [], frontPts = [];
    for (let i = 0; i <= cols; i++) {
      const u = i / cols; // 0=left-attached hinge edge (L->T), 1=right-peeling free edge
      // Attach along left back hinge edge (T->L)
      const pTopX = T[0] + (R[0] - T[0]) * u;
      const pTopY = T[1] + (R[1] - T[1]) * u - Math.pow(u, 1.8) * (18 + lift);
      const pBotX = L[0] + (F[0] - L[0]) * u;
      const pBotY = L[1] + (F[1] - L[1]) * u - Math.pow(u, 1.8) * (14 + lift * 0.9);
      backPts.push([pTopX, pTopY]);
      frontPts.push([pBotX, pBotY]);
    }
    const sheet = backPts.concat(frontPts.slice().reverse());

    fillPoly(sheet, (x, y) => {
      // Gentle bright curved surface shading with crisp sunlit upper-left plane
      const curlShade = clamp((x - 86) / 56, 0, 1);
      if (y < 46 && x < 98) return 2; // razor-white bright sheet face
      // Subtle paper fiber shading toward rising curled crest
      if (curlShade > 0.45 && ((x - y) % 5 === 0) && bayer(x, y) < 0.45) return 1;
      return bayer(x, y) < curlShade * 0.14 ? 1 : 2;
    }, 3.0);

    // Crisp faint ruled fold line highlighting the adhesive anchor strip on left
    line(T[0] - 8, T[1] + 5, L[0] + 10, L[1] - 4, 1.2, 1);
    // Razor-bright upper sheet thickness highlight along lifted right lip
    line(backPts[cols - 2][0], backPts[cols - 2][1] + 2, frontPts[cols - 2][0], frontPts[cols - 2][1] + 2, 1.8, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.set(baseBuf);

    const sway = Math.sin(t * Math.PI * 2);
    const lift = 6.5 + sway * 7.5;
    drawCurledNote(lift);

    // Tiny subtle breeze wave arcs near lifted corner
    if (sway > 0.25) {
      const wx = 128, wy = 34 - Math.round(lift * 0.3);
      line(wx, wy, wx + 8, wy - 4, 1.5, 1);
      line(wx + 2, wy + 7, wx + 9, wy + 4, 1.3, 1);
    }

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_sticky_notes_mono;
},
function(){
const stat_paper_clip_mono = (() => {
  // ゼムクリップ　12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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

  // Construct smooth sampled centerline of a classic double-loop Gem paperclip in local (u, v) coords
  // Oriented diagonally along +40 deg from bottom-left to top-right
  const ang = -0.78;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const cx = 78, cy = 78;
  const toScreen = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];

  const path = [];
  function addSeg(u0, v0, u1, v1, n) {
    for (let i = 0; i < n; i++) {
      const f = i / n;
      path.push(toScreen(u0 + (u1 - u0) * f, v0 + (v1 - v0) * f));
    }
  }
  function addArc(cu, cv, r, a0, a1, n) {
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * (i / n);
      path.push(toScreen(cu + Math.cos(a) * r, cv + Math.sin(a) * r));
    }
  }

  // True classic wire paperclip topology:
  // Start inside right -> straight left to small inner bend -> straight right -> big outer top bend -> straight left -> big outer bottom bend -> straight right end
  addSeg(22, 6, -24, 6, 36);
  addArc(-24, 0, 6, Math.PI * 0.5, Math.PI * 1.5, 16);
  addSeg(-24, -6, 36, -6, 48);
  addArc(36, 9, 15, -Math.PI * 0.5, Math.PI * 0.5, 28);
  addSeg(36, 24, -44, 24, 64);
  addArc(-44, 2, 22, Math.PI * 0.5, Math.PI * 1.5, 36);
  addSeg(-44, -20, 42, -20, 68);
  path.push(toScreen(42, -20));

  const totalPts = path.length;

  // Precompute nearest distance + path parameter s for crisp ultra-fast 1-bit metallic wire shading
  const distMap = new Float32Array(N);
  const sMap = new Float32Array(N);
  const sideMap = new Float32Array(N);
  distMap.fill(999);

  const wireR = 6.2;
  const maxR = wireR + 3.4;

  for (let i = 0; i < totalPts; i++) {
    const px = path[i][0], py = path[i][1];
    const pPrev = path[Math.max(0, i - 1)];
    const pNext = path[Math.min(totalPts - 1, i + 1)];
    const tx = pNext[0] - pPrev[0], ty = pNext[1] - pPrev[1];
    const tl = Math.hypot(tx, ty) || 1;
    // Normal pointing toward top-left sunlit direction
    const nx = -ty / tl, ny = tx / tl;

    const x0 = Math.max(3, Math.floor(px - maxR)), x1 = Math.min(S - 4, Math.ceil(px + maxR));
    const y0 = Math.max(3, Math.floor(py - maxR)), y1 = Math.min(S - 4, Math.ceil(py + maxR));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        const idx = y * S + x;
        if (d < distMap[idx]) {
          distMap[idx] = d;
          sMap[idx] = i / totalPts;
          sideMap[idx] = (dx * nx + dy * ny) / wireR;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.fill(0);

    // Subtle soft ground shadow offset down-right
    for (let y = 6; y < S - 4; y++) {
      for (let x = 6; x < S - 4; x++) {
        const sd = distMap[(y - 4) * S + (x - 4)];
        if (sd < wireR + 0.5 && bayer(x, y) < 0.25) {
          dot(x, y, 1);
        }
      }
    }

    // Two smooth sliding white highlight waves chasing around the steel wire loop
    const wave1 = t;
    const wave2 = (t + 0.5) % 1;

    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        const d = distMap[idx];
        if (d > wireR + 3.0) continue;
        // Bold crisp ink outer edge around shiny tubular wire
        if (d > wireR) {
          g[idx] = 1;
          continue;
        }
        const s = sMap[idx];
        const radial = d / wireR; // 0=center core, 1=outer edge
        const nDot = clamp(sideMap[idx], -1, 1);

        // Distance to gliding highlight pulses (wrapping smoothly along continuous loop)
        const d1 = Math.min(Math.abs(s - wave1), 1 - Math.abs(s - wave1));
        const d2 = Math.min(Math.abs(s - wave2), 1 - Math.abs(s - wave2));
        const glint = Math.max(Math.exp(-Math.pow(d1 / 0.055, 2)), Math.exp(-Math.pow(d2 / 0.045, 2)));

        // Chrome tubular steel shading: razor-white core reflection flanked by dark metal bands
        if (glint > 0.45 && radial < 0.78) {
          g[idx] = 2;
        } else if (radial < 0.46) {
          g[idx] = 2; // crisp sunlit steel specular spine
        } else if (nDot < -0.25) {
          // Underside chrome bounce shade
          g[idx] = bayer(x, y) < 0.62 ? 1 : 2;
        } else {
          // Airy light metallic edge bevel
          g[idx] = bayer(x, y) < 0.24 ? 1 : 2;
        }
      }
    }

    // Crisp traveling diamond sparkle riding on top of main steel glint wave
    const spPt = path[Math.floor(wave1 * (totalPts - 1))];
    sparkle(Math.round(spPt[0]), Math.round(spPt[1]), 8);
    const spPt2 = path[Math.floor(wave2 * (totalPts - 1))];
    sparkle(Math.round(spPt2[0]), Math.round(spPt2[1]), 5);

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_paper_clip_mono;
},
function(){
const stat_highlighter_yellow_mono = (() => {
  // 黄色い蛍光ペン　12fps・48コマ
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

  // Diagonal highlighter pen frame: pointing down-left toward glowing highlight stripe at bottom
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2;
  const nx = -uy, ny = ux;
  const P = (ox, oy, s, d) => [ox + ux * s + nx * d, oy + uy * s + ny * d];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.fill(0);

    // Smooth drawing stroke motion: pen slides horizontally while laying down a glowing bright marker ribbon
    const drawPhase = Math.sin(t * Math.PI * 2);
    const ox = 48 + drawPhase * 6.0;
    const oy = 109 + Math.abs(Math.cos(t * Math.PI * 2)) * 2.0;

    // Bright glowing neon-yellow highlight stripe painted horizontally across bottom (no text)
    const stripeL = 20;
    const stripeR = 88 + Math.round((drawPhase + 1) * 18);
    const stripe = [
      [stripeL, 118], [stripeR, 118],
      [stripeR - 8, 134], [stripeL - 3, 134]
    ];
    fillPoly(stripe, (x, y) => {
      // Pure luminous white core bordered by crisp stipple edge glow
      if (y === 120 || y === 121 || y === 131) return bayer(x, y) < 0.25 ? 1 : 2;
      return 2;
    }, 2.4);

    // Chisel marker felt tip angled flush onto the page
    const tip = [
      P(ox, oy, -2, -5.5), P(ox, oy, 11, -10.5),
      P(ox, oy, 11, 10.5), P(ox, oy, -4, 6.5)
    ];
    fillPoly(tip, (x, y) => {
      const dx = x - ox, dy = y - oy;
      const d = dx * nx + dy * ny;
      if (d < -1.5) return 2;
      return bayer(x, y) < 0.26 ? 1 : 2;
    }, 2.6);

    // Dark molded plastic grip collar holding chisel nib
    const collar = [
      P(ox, oy, 10, -14.5), P(ox, oy, 26, -16.8),
      P(ox, oy, 26, 16.8), P(ox, oy, 10, 14.5)
    ];
    fillPoly(collar, (x, y) => {
      const dx = x - ox, dy = y - oy;
      const d = dx * nx + dy * ny;
      if (d < -8 && d > -12) return 2; // crisp top collar gloss line
      return bayer(x, y) < 0.78 ? 1 : 2;
    }, 2.8);

    // Chunky rectangular/flattened neon yellow barrel (bright high-key white with sharp side shading, NO text)
    const barrel = [
      P(ox, oy, 25, -18.5), P(ox, oy, 98, -18.5),
      P(ox, oy, 98, 18.5), P(ox, oy, 25, 18.5)
    ];
    fillPoly(barrel, (x, y) => {
      const dx = x - ox, dy = y - oy;
      const s = dx * ux + dy * uy;
      const d = dx * nx + dy * ny;
      // Clean flat sunlit top face (pure white) with subtle bevel line
      if (d < -4.5) {
        if (d < -14.5) return bayer(x, y) < 0.14 ? 1 : 2;
        return 2;
      }
      // Subtle molded ridge line along flat barrel flank
      if (Math.abs(d + 4.5) < 1.2 && s > 30 && s < 93) return 1;
      // Lower cylindrical yellow shade (crisp halftone stepping for rounded 3D feel)
      const lower = clamp((d + 4) / 22, 0, 1);
      if (d > 11.0) return ((x + y) % 4 === 0) || bayer(x, y) < 0.44 ? 1 : 2;
      return bayer(x, y) < 0.08 + lower * 0.24 ? 1 : 2;
    }, 3.2);

    // Crisp decorative blank graphic band (geometric chevron motif, NO letters)
    const bandA = P(ox, oy, 54, -12), bandB = P(ox, oy, 76, -12);
    line(bandA[0], bandA[1], bandB[0], bandB[1], 2.2, 1);
    const bandC = P(ox, oy, 54, -6), bandD = P(ox, oy, 68, -6);
    line(bandC[0], bandC[1], bandD[0], bandD[1], 1.6, 1);

    // Rounded dark end plug cap on rear tail of highlighter
    const cap = [
      P(ox, oy, 97, -17.5), P(ox, oy, 111, -15.5),
      P(ox, oy, 114, 0),
      P(ox, oy, 111, 15.5), P(ox, oy, 97, 17.5)
    ];
    fillPoly(cap, (x, y) => {
      const dx = x - ox, dy = y - oy;
      const d = dx * nx + dy * ny;
      if (d > -12 && d < -7.5) return 2;
      return bayer(x, y) < 0.80 ? 1 : 2;
    }, 2.8);

    // Sparkling neon glow stars around chisel tip & fresh highlight stripe
    const sp1 = Math.max(0, 1 - Math.abs(((t * 48) - 14) / 6));
    if (sp1 > 0.25) sparkle(Math.round(ox - 10), Math.round(oy + 12), Math.round(8 * sp1));
    const sp2 = Math.max(0, 1 - Math.abs(((t * 48) - 34) / 6));
    if (sp2 > 0.25) sparkle(Math.round(stripeR - 14), 114, Math.round(6 * sp2));

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_highlighter_yellow_mono;
},
function(){
const stat_pencil_sharpener_mono = (() => {
  // 手動鉛筆削り　12fps・48コマ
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

  // Bake static retro red desktop sharpener body once
  const bodyBuf = new Uint8Array(N);
  (function bakeBody() {
    g.fill(0);

    // Dark sturdy rubber feet under base
    fillPoly([[29, 126], [47, 126], [47, 134], [29, 134]], () => 1, 1.4);
    fillPoly([[77, 126], [96, 126], [96, 134], [77, 134]], () => 1, 1.4);

    // Side extruded dark chassis wall (3/4 right perspective)
    const side = [
      [88, 25], [108, 35], [112, 54], [112, 118], [94, 128], [92, 42]
    ];
    fillPoly(side, (x, y) => {
      const xh = ((x + y) % 3 === 0) || ((x - y) % 4 === 0);
      return xh || bayer(x, y) < 0.72 ? 1 : 2;
    }, 2.8);

    // Main curved red metal top housing dome
    const housing = [
      [27, 42], [32, 27], [46, 20], [74, 20], [88, 25],
      [94, 42], [95, 89], [25, 89], [25, 58]
    ];
    fillPoly(housing, (x, y) => {
      // Bold curved enameled highlight band along top forehead
      if (y >= 24 && y <= 31 && x > 34 && x < 79) return 2;
      // Rich red enamel halftone with darker lower overhang shadow
      let dens = 0.56 + (x > 74 ? 0.20 : 0) + (y > 76 ? 0.16 : 0);
      if (dens > 0.55 && ((x + y) % 4 === 0)) return 1;
      return bayer(x, y) < clamp(dens, 0.35, 0.94) ? 1 : 2;
    }, 3.2);

    // Lower translucent plastic shavings tray drawer (showing wood shavings inside)
    const drawer = [
      [27, 88], [93, 88], [93, 124], [88, 129], [32, 129], [27, 124]
    ];
    fillPoly(drawer, (x, y) => {
      // Subtle translucent clear drawer diagonal shine lines
      if (Math.abs((x - 44) + (y - 96) * 0.7) < 4) return 2;
      if (Math.abs((x - 71) + (y - 96) * 0.7) < 2.2) return 2;
      return bayer(x, y) < 0.12 ? 1 : 2;
    }, 2.8);

    // Bottom red trim frame lip beneath drawer
    fillPoly([
      [26, 121], [94, 121], [94, 128], [26, 128]
    ], (x, y) => (y === 123 ? 2 : (bayer(x, y) < 0.74 ? 1 : 2)), 2.2);

    // Circular front silver pencil-entry bezel & dark conical chuck recess
    oval(60, 56, 20.5, 20.5, 1);
    oval(60, 56, 16.5, 16.5, 2);
    // Brushed metallic ring sheen inside bezel
    for (let y = 40; y <= 72; y++) {
      for (let x = 44; x <= 76; x++) {
        const d = Math.hypot(x - 60, y - 56);
        if (d > 11.5 && d < 16.0) {
          if (y > 60 || x > 68) dot(x, y, bayer(x, y) < 0.45 ? 1 : 2);
        }
      }
    }
    // Deep black pencil entry hole
    oval(60, 56, 9.2, 9.2, 1);
    // Tiny metallic guide teeth inside hole
    dot(54, 56, 2); dot(66, 56, 2); dot(60, 50, 2); dot(60, 62, 2);

    // Horizontal recessed chrome trim bar above drawer
    fillPoly([[28, 84], [92, 84], [92, 89], [28, 89]], (x, y) => (y === 85 ? 2 : 1), 1.4);

    // Side metal axle hub socket projecting on right side
    oval(112, 62, 5.5, 8.5, 1);
    oval(111, 61, 2.5, 4.0, 2);

    bodyBuf.set(g);
  })();

  function drawShaving(cx, cy, ang, sz) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pts = [
      [cx + (-sz) * ca - (-sz * 0.5) * sa, cy + (-sz) * sa + (-sz * 0.5) * ca],
      [cx + sz * ca - (-sz * 0.8) * sa, cy + sz * sa + (-sz * 0.8) * ca],
      [cx + (sz * 0.7) * ca - (sz * 0.7) * sa, cy + (sz * 0.7) * sa + (sz * 0.7) * ca],
      [cx + (-sz * 0.8) * ca - (sz * 0.4) * sa, cy + (-sz * 0.8) * sa + (sz * 0.4) * ca]
    ];
    fillPoly(pts, (x, y) => (bayer(x, y) < 0.34 ? 1 : 2), 1.6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48;
    g.set(bodyBuf);

    // Cute curled wooden pencil shavings gently tumbling inside clear lower bin
    const wob = Math.sin(t * Math.PI * 2);
    drawShaving(45, 108 + wob * 1.6, 0.3 + wob * 0.15, 7.5);
    drawShaving(61, 113 - wob * 1.4, -0.4 + wob * 0.12, 8.0);
    drawShaving(77, 106 + wob * 1.8, 0.8 - wob * 0.18, 7.0);

    // Rotating retro silver crank arm + red round spinning knob on right side!
    const theta = t * Math.PI * 2 * 2; // 2 brisk cheerful turns per 48-frame loop
    const hubX = 113, hubY = 62;
    const armLenY = Math.sin(theta) * 28;
    const armLenX = 14 + Math.cos(theta) * 7;
    const elbowX = hubX + armLenX;
    const elbowY = hubY + armLenY;
    const knobX = elbowX + 11;
    const knobY = elbowY;

    // Steel shaft exiting hub
    line(hubX, hubY, hubX + 10, hubY, 7.6, 1);
    line(hubX, hubY - 1, hubX + 10, hubY - 1, 3.0, 2);

    // Swept metallic L-crank arm
    line(hubX + 9, hubY, elbowX, elbowY, 8.2, 1);
    line(hubX + 9, hubY - 1, elbowX - 1, elbowY - 1, 3.4, 2);

    // Horizontal knob axle peg
    line(elbowX, elbowY, knobX, knobY, 6.2, 1);
    line(elbowX, elbowY - 1, knobX, knobY - 1, 2.2, 2);

    // Plump retro red crank knob rotating smoothly with depth shading
    const kR = 7.4 + Math.cos(theta) * 1.2;
    oval(knobX, knobY, kR + 1.8, kR + 1.8, 1);
    for (let y = Math.floor(knobY - kR); y <= Math.ceil(knobY + kR); y++) {
      for (let x = Math.floor(knobX - kR); x <= Math.ceil(knobX + kR); x++) {
        const dx = x - knobX, dy = y - knobY;
        if (dx * dx + dy * dy <= kR * kR) {
          if (dx < -1 && dy < -1 && Math.hypot(dx + 2.5, dy + 2.5) < 3.0) dot(x, y, 2);
          else dot(x, y, bayer(x, y) < 0.72 ? 1 : 2);
        }
      }
    }

    // Motion arc dash indicating brisk spinning crank
    const arcY0 = hubY - 32, arcY1 = hubY + 32;
    if (Math.sin(theta) > 0.2) {
      dot(132, arcY0 + 8, 1); dot(135, arcY0 + 13, 1);
    } else if (Math.sin(theta) < -0.2) {
      dot(132, arcY1 - 8, 1); dot(135, arcY1 - 13, 1);
    }

    for (let i = 0; i < N; i++) {
      out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_pencil_sharpener_mono;
}
]);
