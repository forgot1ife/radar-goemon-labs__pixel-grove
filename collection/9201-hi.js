window.pixelBatch("9201-hi",[
function(){
const ui_zoom_reset_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (c1, c2, t) => {
    t = clamp(t, 0, 1);
    const r = ((c1 & 255) + ((c2 & 255) - (c1 & 255)) * t) | 0;
    const g = (((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * t) | 0;
    const b = (((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * t) | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  };
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_BLUE = hex("#18203c");
  const OL_BRASS = hex("#3e2612");
  const OL_DARK = hex("#14192e");
  const WHITE = hex("#ffffff");
  const BLUE_METAL = ["#132852", "#1c3c7a", "#2655a8", "#3572d4", "#4f92f0", "#76b4ff", "#a7d5ff", "#dff0ff"].map(hex);
  const GRIP_BLUE = ["#121f3d", "#1b3364", "#24498a", "#3264b3", "#4a84d9", "#74aaf2", "#a8cffc"].map(hex);
  const BRASS = ["#57330c", "#855215", "#b87a1f", "#e0a52f", "#f7cc54", "#ffe68a", "#fff6c7"].map(hex);
  const GLASS = ["#143c69", "#1d5891", "#2c7ab8", "#449cd6", "#66bce8", "#91d8f7", "#bfeaff", "#e6f8ff"].map(hex);
  const CHROME = ["#3a4661", "#5f6e8f", "#8a9ab8", "#bac9e0", "#e3ecfa", "#ffffff"].map(hex);
  const GOLD_SPARK = hex("#ffe878");
  const CYAN_SPARK = hex("#bdf0ff");

  // Base static lens+handle sprite (centered at lx=68, ly=66)
  const lx = 68, ly = 66;
  const baseBuf = new Uint32Array(N * N);
  const rimMask = new Uint8Array(N * N);
  const glassMask = new Uint8Array(N * N);
  const partBuf = new Uint32Array(N * N);
  const partMask = new Uint8Array(N * N);

  function addLayer(drawFn, olColor, thick) {
    partBuf.fill(0);
    partMask.fill(0);
    drawFn(partBuf, partMask);
    // selective 4-neighbor outline
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (partMask[i]) {
          baseBuf[i] = partBuf[i];
          continue;
        }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (partMask[i - k] || partMask[i + k] || partMask[i - k * N] || partMask[i + k * N]) {
            hit = true;
            break;
          }
        }
        if (hit && !baseBuf[i]) baseBuf[i] = olColor;
      }
    }
    // inner dark crease on overlapping layer
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (!partMask[i] && (partMask[i - 1] || partMask[i + 1] || partMask[i - N] || partMask[i + N])) {
          baseBuf[i] = olColor;
        }
      }
    }
  }

  function capsuleDraw(dst, mask, ax, ay, bx, by, r0, r1, shadeFn) {
    const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1;
    const minX = Math.max(6, Math.floor(Math.min(ax, bx) - Math.max(r0, r1) - 2));
    const maxX = Math.min(N - 7, Math.ceil(Math.max(ax, bx) + Math.max(r0, r1) + 2));
    const minY = Math.max(6, Math.floor(Math.min(ay, by) - Math.max(r0, r1) - 2));
    const maxY = Math.min(N - 7, Math.ceil(Math.max(ay, by) + Math.max(r0, r1) + 2));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = clamp(((x - ax) * vx + (y - ay) * vy) / l2, 0, 1);
        const px = ax + t * vx, py = ay + t * vy;
        const r = r0 + (r1 - r0) * t;
        const ex = x - px, ey = y - py;
        const d2 = ex * ex + ey * ey;
        if (d2 <= r * r) {
          const i = y * N + x;
          dst[i] = shadeFn(x, y, ex / r, ey / r, Math.sqrt(d2) / r, t);
          mask[i] = 1;
        }
      }
    }
  }

  // 1) Ergonomic ribbed handle
  addLayer((dst, mask) => {
    capsuleDraw(dst, mask, 108, 106, 134, 132, 9.5, 11.4, (x, y, nx, ny, d, t) => {
      // Cross-axis normal perpendicular to (1,1)
      const across = (nx - ny) * 0.7071;
      const nz = Math.sqrt(Math.max(0, 1 - across * across));
      const rib = Math.sin(t * Math.PI * 10);
      const grain = (hash(x, y) - 0.5) * 0.05;
      const ridgeShade = rib > 0.55 ? 0.08 : rib < -0.55 ? -0.17 : 0;
      const endCap = t > 0.90 ? -0.18 * ((t - 0.90) / 0.10) : t < 0.08 ? -0.14 : 0;
      let lum = 0.24 + 0.56 * Math.max(0, -0.55 * across + 0.82 * nz) + ridgeShade + endCap + grain;
      if (across < -0.45 && t > 0.1 && t < 0.88 && rib > -0.2) lum += 0.18;
      if (across > 0.55 && t > 0.12 && t < 0.86) lum += 0.07; // cool rim bounce
      return pick(GRIP_BLUE, lum, x, y, 0.55);
    });
    // End brass pommel cap
    capsuleDraw(dst, mask, 132, 130, 136, 134, 10.6, 8.8, (x, y, nx, ny, d, t) => {
      const across = (nx - ny) * 0.7071;
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const lum = 0.30 + 0.65 * Math.max(0, -0.55 * across - 0.35 * (nx + ny) * 0.5 + 0.72 * nz) - (t > 0.7 ? 0.18 : 0);
      return pick(BRASS, lum, x, y, 0.45);
    });
  }, OL_BLUE, 2);

  // 2) Fluted brushed-brass collar ferrule joining rim & handle
  addLayer((dst, mask) => {
    capsuleDraw(dst, mask, 96, 94, 110, 108, 10.2, 10.2, (x, y, nx, ny, d, t) => {
      const across = (nx - ny) * 0.7071;
      const nz = Math.sqrt(Math.max(0, 1 - across * across));
      const ring = (Math.abs(t - 0.18) < 0.09 || Math.abs(t - 0.82) < 0.09) ? 0.14 : (Math.abs(t - 0.5) < 0.07 ? -0.18 : 0);
      const brushed = Math.sin((x + y) * 1.4) * 0.04;
      let lum = 0.28 + 0.66 * Math.max(0, -0.62 * across + 0.78 * nz) + ring + brushed;
      if (across < -0.52 && across > -0.78) lum += 0.22;
      return pick(BRASS, lum, x, y, 0.42);
    });
  }, OL_BRASS, 2);

  // 3) Beveled metallic blue bezel ring (outer R=47, inner R=34.2)
  const rOut = 47.0, rIn = 34.0;
  addLayer((dst, mask) => {
    for (let y = Math.floor(ly - rOut - 1); y <= Math.ceil(ly + rOut + 1); y++) {
      for (let x = Math.floor(lx - rOut - 1); x <= Math.ceil(lx + rOut + 1); x++) {
        const dx = x - lx, dy = y - ly;
        const dist = Math.hypot(dx, dy);
        if (dist > rOut || dist < rIn) continue;
        const i = y * N + x;
        const nx = dx / dist, ny = dy / dist;
        const t = (dist - rIn) / (rOut - rIn); // 0 inner, 1 outer
        const bevelN = Math.cos((t - 0.5) * Math.PI); // 1 top ridge, 0 edges
        const bevelSlope = -(t - 0.5) * 1.45; // inner edge faces outward
        const dirDot = -0.58 * nx - 0.72 * ny;
        const micro = (hash(x, y) - 0.5) * 0.04;
        const iRef = (t < 0.14) ? (dirDot > -0.15 ? 0.34 : -0.22) : 0;
        const oRef = (t > 0.88) ? (dirDot > 0.2 ? 0.16 : -0.28) : 0;
        let lum = 0.36 + dirDot * 0.34 + bevelN * 0.22 + bevelSlope * 0.16 + iRef + oRef + micro;
        if (t > 0.35 && t < 0.62 && dirDot > 0.62) lum += 0.22; // bright anodized specular arc
        if (t > 0.24 && t < 0.76 && dirDot < -0.78) lum += 0.12; // soft reflected bounce bottom-right
        if (t < 0.11) {
          dst[i] = pick(CHROME, clamp(0.45 + dirDot * 0.45, 0, 1), x, y, 0.3);
        } else {
          dst[i] = pick(BLUE_METAL, lum, x, y, 0.52);
        }
        mask[i] = 1;
        rimMask[i] = 1;
      }
    }
    // 4 machined chrome bezel rivets
    const rivets = [[0, -40.8], [40.8, 0], [0, 40.8], [-40.8, 0]];
    for (const [rx, ry] of rivets) {
      const cx = lx + rx, cy = ly + ry;
      for (let y = Math.floor(cy - 3.5); y <= Math.ceil(cy + 3.5); y++) {
        for (let x = Math.floor(cx - 3.5); x <= Math.ceil(cx + 3.5); x++) {
          const ux = (x - cx) / 2.7, uy = (y - cy) / 2.7;
          const d2 = ux * ux + uy * uy;
          if (d2 > 1.35) continue;
          const i = y * N + x;
          if (d2 > 0.96) dst[i] = OL_BLUE;
          else {
            const nz = Math.sqrt(Math.max(0, 1 - d2));
            const lum = 0.22 + 0.78 * Math.max(0, -0.55 * ux - 0.6 * uy + 0.62 * nz);
            dst[i] = pick(CHROME, lum, x, y, 0.25);
          }
        }
      }
    }
    // Inner crisp highlight arc along top-left bezel bevel
    for (let a = 3.45; a <= 4.55; a += 0.025) {
      const px = Math.round(lx + Math.cos(a) * 41.2);
      const py = Math.round(ly + Math.sin(a) * 41.2);
      dst[py * N + px] = WHITE;
      if (a > 3.65 && a < 4.35) dst[(py + 1) * N + px] = BLUE_METAL[7];
    }
  }, OL_DARK, 2);

  // Inner glass base (precomputed for ultra-fast per-frame lens composite)
  const glassBase = new Uint32Array(N * N);
  const glassCoords = [];
  for (let y = Math.floor(ly - rIn); y <= Math.ceil(ly + rIn); y++) {
    for (let x = Math.floor(lx - rIn); x <= Math.ceil(lx + rIn); x++) {
      const dx = x - lx, dy = y - ly;
      const dist = Math.hypot(dx, dy);
      if (dist >= rIn) continue;
      const i = y * N + x;
      if (dist >= rIn - 1.4) {
        baseBuf[i] = OL_DARK;
        continue;
      }
      glassMask[i] = 1;
      const u = dx / (rIn - 1.4), v = dy / (rIn - 1.4);
      const r2 = u * u + v * v;
      const z = Math.sqrt(Math.max(0, 1 - r2));
      // Subtle translucent dome shading + inner recessed shadow rim
      const ao = r2 > 0.70 ? -(r2 - 0.70) * 0.95 : 0;
      let lum = 0.56 - 0.28 * v - 0.16 * u + 0.18 * (1 - z) + ao;
      // Subtle radial magnification rings
      const ring = Math.sin(Math.sqrt(r2) * 18) * 0.018;
      lum += ring;
      // Bottom-right soft caustic glow inside lens
      if (u > 0.12 && v > 0.16 && r2 > 0.34 && r2 < 0.86) {
        lum += 0.24 * Math.pow(1 - Math.abs(Math.sqrt(r2) - 0.68) * 3.2, 2);
      }
      // Curved upper-left specular reflection arc
      if (u < -0.05 && v < -0.05 && r2 > 0.40 && r2 < 0.78) {
        const arc = Math.abs(u + 0.34) * 0.7 + Math.abs(v + 0.34) * 0.7;
        if (arc < 0.48 && (dx + dy) < -18) lum = 1.0;
      }
      const c = lum >= 0.98 ? WHITE : pick(GLASS, lum, x, y, 0.48);
      glassBase[i] = c;
      glassCoords.push([x, y, i, dx, dy]);
    }
  }

  function putPx(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  function drawStar(cx, cy, r, col) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const cc = Math.abs(k) <= Math.ceil(r * 0.4) ? WHITE : col;
      putPx(cx + k, cy, cc);
      putPx(cx, cy + k, cc);
    }
    if (r >= 4) {
      for (let d = 1; d <= Math.floor(r * 0.45); d++) {
        putPx(cx + d, cy + d, col);
        putPx(cx - d, cy - d, col);
        putPx(cx + d, cy - d, col);
        putPx(cx - d, cy + d, col);
      }
    }
    putPx(cx - 1, cy - 1, WHITE);
    putPx(cx + 1, cy - 1, WHITE);
    putPx(cx - 1, cy + 1, WHITE);
    putPx(cx + 1, cy + 1, WHITE);
  }

  function drawBracket(cx, cy, sx, sy, arm, thick, colMain, colHi, colShd, shdOff) {
    // Drop shadow onto glass
    for (let i = 0; i <= arm; i++) {
      for (let t = 0; t < thick; t++) {
        putPx(cx - sx * i + shdOff, cy + sy * t + shdOff, GLASS[0]);
        putPx(cx + sx * t + shdOff, cy - sy * i + shdOff, GLASS[0]);
      }
    }
    // 1px dark rim around bracket
    const rim = OL_DARK;
    for (let i = -1; i <= arm + 1; i++) {
      putPx(cx - sx * i, cy - sy, rim);
      putPx(cx - sx * i, cy + sy * thick, rim);
      putPx(cx - sx, cy - sy * i, rim);
      putPx(cx + sx * thick, cy - sy * i, rim);
    }
    // Fill bracket with top/left specular bevel & bottom/right shadow bevel
    for (let i = 0; i <= arm; i++) {
      for (let t = 0; t < thick; t++) {
        const isOuter = t === 0;
        const isInner = t === thick - 1;
        let cc = colMain;
        if (isOuter) cc = (sy < 0 || sx < 0) ? colHi : colShd;
        else if (isInner) cc = (sy < 0 || sx < 0) ? colShd : colHi;
        if (i === 0 && t <= 1) cc = WHITE;
        putPx(cx - sx * i, cy + sy * t, cc);

        let cv = colMain;
        if (isOuter) cv = (sx < 0 || sy < 0) ? colHi : colShd;
        else if (isInner) cv = (sx < 0 || sy < 0) ? colShd : colHi;
        if (i === 0 && t <= 1) cv = WHITE;
        putPx(cx + sx * t, cy - sy * i, cv);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    const bob = Math.round(Math.sin(t * Math.PI * 2) * 1.4);
    out.fill(0);

    // Copy static bezel/handle with vertical bob shift
    const shift = bob * N;
    for (let y = 5; y < N - 5; y++) {
      const sy = y - bob;
      if (sy < 5 || sy >= N - 5) continue;
      const srcRow = sy * N, dstRow = y * N;
      for (let x = 5; x < N - 5; x++) {
        const c = baseBuf[srcRow + x];
        if (c) out[dstRow + x] = c;
      }
    }

    // Animated diagonal sheen band inside the glass lens
    const sweepPos = -64 + ((f * 4.0) % 128);
    for (let k = 0; k < glassCoords.length; k++) {
      const [x, y, idx, dx, dy] = glassCoords[k];
      const gy = y + bob;
      if (gy < 5 || gy >= N - 5) continue;
      let c = glassBase[idx];
      const sDist = (dx * 0.72 + dy * 0.69) - sweepPos;
      if (Math.abs(sDist) < 3.6) c = WHITE;
      else if (Math.abs(sDist) < 7.2 && c !== WHITE) c = GLASS[7];
      out[gy * N + x] = c;
    }

    // Keep upper-left crisp fixed glass crescent on top of sweep edge
    for (let k = 0; k < glassCoords.length; k++) {
      const [x, y, , dx, dy] = glassCoords[k];
      const d = Math.hypot(dx, dy);
      if (d > 22 && d < 28 && dx < -8 && dy < -8 && dx + dy < -30) {
        out[(y + bob) * N + x] = WHITE;
      }
    }

    // Equal-scale 1:1 frame snap animation inside the lens
    // Smooth open -> quick snap -> golden aligned lock hold -> soft release
    const cycle = t;
    let expand = 0;
    let lockGlow = 0;
    if (cycle < 0.28) {
      const u = cycle / 0.28;
      expand = 6.5 * Math.sin(u * Math.PI * 0.5);
    } else if (cycle < 0.42) {
      const u = (cycle - 0.28) / 0.14;
      expand = 6.5 * (1 - u * u * u);
    } else if (cycle < 0.76) {
      const u = (cycle - 0.42) / 0.34;
      lockGlow = Math.sin(u * Math.PI);
    } else {
      const u = (cycle - 0.76) / 0.24;
      expand = 1.5 * Math.sin(u * Math.PI);
    }

    const fr = Math.round(14 + expand);
    const arm = 10;
    const colMain = lockGlow > 0.45 ? BRASS[5] : WHITE;
    const colHi = lockGlow > 0.45 ? BRASS[6] : WHITE;
    const colShd = lockGlow > 0.45 ? BRASS[3] : GLASS[6];

    const cly = ly + bob;
    // Slight subtle tick crosshair guides during lock
    if (lockGlow > 0.25) {
      const guideC = lockGlow > 0.6 ? BRASS[4] : GLASS[6];
      for (let g = 7; g <= 10; g++) {
        putPx(lx - g, cly, guideC);
        putPx(lx + g, cly, guideC);
        putPx(lx, cly - g, guideC);
        putPx(lx, cly + g, guideC);
      }
    }
    drawBracket(lx - fr, cly - fr, -1, -1, arm, 3, colMain, colHi, colShd, 2);
    drawBracket(lx + fr, cly - fr, 1, -1, arm, 3, colMain, colHi, colShd, 2);
    drawBracket(lx - fr, cly + fr, -1, 1, arm, 3, colMain, colHi, colShd, 2);
    drawBracket(lx + fr, cly + fr, 1, 1, arm, 3, colMain, colHi, colShd, 2);

    // Center equal-size precision square jewel (no text)
    const sq = 4;
    for (let dy = -sq; dy <= sq; dy++) {
      for (let dx = -sq; dx <= sq; dx++) {
        const edge = Math.abs(dx) === sq || Math.abs(dy) === sq;
        if (edge) putPx(lx + dx, cly + dy, OL_DARK);
        else if (dx === -sq + 1 || dy === -sq + 1) putPx(lx + dx, cly + dy, WHITE);
        else putPx(lx + dx, cly + dy, lockGlow > 0.45 ? BRASS[4] : GLASS[7]);
      }
    }
    putPx(lx, cly, WHITE);

    // Crisp twinkle stars on lock alignment and rim
    if (f >= 15 && f <= 26) {
      const sr = [1, 3, 5, 7, 8, 7, 5, 4, 3, 2, 1, 0][f - 15];
      drawStar(lx + 34, cly - 34, sr, GOLD_SPARK);
    }
    if (f >= 20 && f <= 29) {
      const sr = [1, 2, 4, 5, 4, 3, 2, 2, 1, 0][f - 20];
      drawStar(lx - 32, cly + 29, sr, CYAN_SPARK);
    }
    if (f >= 14 && f <= 22) {
      const sr = [0, 2, 3, 5, 4, 3, 2, 1, 0][f - 14];
      drawStar(lx - 13, cly - 13, sr, WHITE);
    }

    // Subtle shifting gleam dot on gold collar
    if (f % 18 < 7) {
      const gr = [0, 1, 2, 3, 2, 1, 0][f % 18];
      drawStar(101, 100 + bob, gr, BRASS[6]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_zoom_reset_hi;
},
function(){
const ui_pin_remove_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_RED = hex("#3a101d");
  const OL_STEEL = hex("#1f2433");
  const OL_BAR = hex("#232836");
  const WHITE = hex("#ffffff");
  const RED_ENAMEL = ["#521121", "#7a162a", "#aa1f33", "#d42c3e", "#f04c56", "#ff777a", "#ffadb0", "#ffdcd9"].map(hex);
  const STEEL = ["#363d52", "#55607a", "#7885a1", "#9eadc7", "#c6d3e6", "#e6eef9", "#ffffff"].map(hex);
  const BAR = ["#2f3545", "#485063", "#636d82", "#818ca3", "#a2aec4", "#c5d0e3", "#e6edf7"].map(hex);
  const GOLD = hex("#ffe885");
  const PALE = hex("#f0f5ff");

  // Pre-rendered tilted pushpin (axis points from bottom-left tip to top-right head)
  const pinBuf = new Uint32Array(N * N);
  const pinMask = new Uint8Array(N * N);
  // Pre-rendered diagonal slash cancel bar
  const barBuf = new Uint32Array(N * N);
  const barMask = new Uint8Array(N * N);

  const cx = 82, cy = 82;
  const ang = -Math.PI * 0.255; // ~ -46deg: head upper-right, needle bottom-left
  const ax = Math.cos(ang), ay = Math.sin(ang); // along pin (+ toward head)
  const px = -ay, py = ax; // perpendicular (+ bottom-right side)

  // Build pushpin in rotated local coordinates (u along axis, v perpendicular)
  const rawPin = new Uint32Array(N * N);
  const rawMask = new Uint8Array(N * N);
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const dx = x - cx, dy = y - cy;
      const u = dx * ax + dy * ay;
      const v = dx * px + dy * py;
      const av = Math.abs(v);
      const i = y * N + x;

      // 1) Steel needle: u in [-66, -15]
      if (u >= -68 && u <= -15) {
        const taper = clamp((u + 68) / 53, 0, 1);
        const halfW = 0.7 + taper * 3.1;
        if (av <= halfW) {
          const nv = v / Math.max(halfW, 0.5);
          const nz = Math.sqrt(Math.max(0, 1 - nv * nv));
          let lum = 0.34 + 0.62 * Math.max(0, -0.68 * nv + 0.73 * nz) + (taper > 0.85 ? -0.18 : 0);
          if (u < -56) lum += 0.14; // sharp polished needle point
          if (nv < -0.25 && nv > -0.65) lum += 0.18;
          rawPin[i] = pick(STEEL, lum, x, y, 0.35);
          rawMask[i] = 2; // 2 = metal
          continue;
        }
      }

      // 2) Flared collar base flange: u in [-16, -2]
      let profile = -1;
      let isPin = false;
      if (u >= -16 && u <= 58) {
        if (u < -5) {
          // Wide rounded flange disc facing slightly toward viewer
          const t = (u + 16) / 11;
          profile = 21.5 - Math.pow((t - 0.5) * 2, 2) * 3.2;
          isPin = true;
        } else if (u < 22) {
          // Concave sculpted grip waist
          const t = (u + 5) / 27;
          const sag = Math.sin(t * Math.PI);
          profile = 19.2 - sag * 7.4 + t * 2.5;
          isPin = true;
        } else if (u <= 58) {
          // Rounded domed pushpin top cap
          const t = (u - 22) / 36;
          if (t < 0.72) {
            profile = 21.7 + Math.sin(t / 0.72 * Math.PI * 0.5) * 3.5;
          } else {
            const cap = (t - 0.72) / 0.28;
            profile = 25.2 * Math.sqrt(Math.max(0, 1 - cap * cap * 0.92));
          }
          isPin = true;
        }
      }

      if (isPin && av <= profile) {
        // Compute cylindrical + domed shading normal
        const nv = v / Math.max(profile, 1);
        const nz = Math.sqrt(Math.max(0, 1 - nv * nv));
        let nu = 0;
        if (u > 44) nu = (u - 44) / 14;
        else if (u < -10) nu = -0.35;
        else if (u > 6 && u < 18) nu = (12 - u) * 0.03;

        // World normal approximation (light from top-left)
        const wnx = nu * ax + nv * px;
        const wny = nu * ay + nv * py;
        const micro = (hash(x, y) - 0.5) * 0.025;
        let lum = 0.22 + 0.64 * Math.max(0, -0.52 * wnx - 0.56 * wny + 0.64 * nz) + micro;

        // Crisp glossy lacquer bands on red enamel
        if (nv < -0.22 && nv > -0.68 && u > -12 && u < 52) {
          lum += 0.26 * (1 - Math.abs(nv + 0.45) / 0.23);
        }
        // Subtle flange rim groove shadow
        if (u > -7 && u < -3) lum -= 0.20;
        if (u > 20 && u < 24) lum -= 0.14;
        // Subtle back rim bounce
        if (nv > 0.66 && u > -10 && u < 48) lum += 0.16;
        // High-gloss crescent reflection on top dome
        const dCap = Math.hypot((u - 37) / 11, (v + 12) / 6.5);
        if (dCap < 0.72) lum = 0.98;
        else if (dCap < 1.0) lum += 0.22;
        // Small enamel sheen oval on front flange
        const dFl = Math.hypot((u + 10) / 3.5, (v + 11) / 4.2);
        if (dFl < 0.9) lum = 0.92;

        // Circular cap face bevel on very top
        if (u > 50 && av < 20) lum += 0.08;

        rawPin[i] = lum >= 0.97 ? WHITE : pick(RED_ENAMEL, lum, x, y, 0.48);
        rawMask[i] = 1;
      }
    }
  }

  // Selective outline around pushpin
  for (let y = 8; y < N - 8; y++) {
    const row = y * N;
    for (let x = 8; x < N - 8; x++) {
      const i = row + x;
      if (rawMask[i]) {
        pinBuf[i] = rawPin[i];
        pinMask[i] = 1;
        continue;
      }
      let near = 0;
      for (let k = 1; k <= 2; k++) {
        if (rawMask[i - k] || rawMask[i + k] || rawMask[i - k * N] || rawMask[i + k * N]) {
          near = rawMask[i - k] || rawMask[i + k] || rawMask[i - k * N] || rawMask[i + k * N];
          break;
        }
      }
      if (near) {
        pinBuf[i] = near === 2 ? OL_STEEL : OL_RED;
        pinMask[i] = 1;
      }
    }
  }

  // Build diagonal cancel slash bar (upper-left to lower-right)
  const barCoords = [];
  const rawBar = new Uint32Array(N * N);
  const rawBarMask = new Uint8Array(N * N);
  const bx = 0.7071, by = 0.7071; // along slash
  const qx = 0.7071, qy = -0.7071; // perpendicular (+ upper-right)
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const dx = x - cx, dy = y - cy;
      const s = dx * bx + dy * by; // length along bar
      const w = dx * qx + dy * qy; // width across bar
      const halfL = 74.0, rCap = 9.5;
      let dist = 0;
      if (Math.abs(s) <= halfL) dist = Math.abs(w);
      else dist = Math.hypot(Math.abs(s) - halfL, w);
      if (dist <= rCap) {
        const i = y * N + x;
        const edge = dist > rCap - 2.2;
        const nw = w / rCap;
        const brushed = Math.sin(w * 2.2 + s * 0.08) * 0.04;
        const nz = Math.sqrt(Math.max(0, 1 - nw * nw));
        let lum = 0.30 + 0.56 * Math.max(0, 0.55 * nw + 0.80 * nz) + brushed;
        // Machined chamfer top/bottom grooves
        if (Math.abs(nw) > 0.76 && nw > 0) lum += 0.24;
        if (Math.abs(nw) > 0.72 && nw < 0) lum -= 0.26;
        if (edge && nw < -0.2) lum -= 0.16;
        rawBar[i] = pick(BAR, lum, x, y, 0.44);
        rawBarMask[i] = 1;
      }
    }
  }

  for (let y = 8; y < N - 8; y++) {
    const row = y * N;
    for (let x = 8; x < N - 8; x++) {
      const i = row + x;
      if (rawBarMask[i]) {
        barBuf[i] = rawBar[i];
        barMask[i] = 1;
        const dx = x - cx, dy = y - cy;
        barCoords.push([i, dx * bx + dy * by, dx * qx + dy * qy]);
        continue;
      }
      let near = false;
      for (let k = 1; k <= 2; k++) {
        if (rawBarMask[i - k] || rawBarMask[i + k] || rawBarMask[i - k * N] || rawBarMask[i + k * N]) {
          near = true;
          break;
        }
      }
      if (near) {
        barBuf[i] = OL_BAR;
        barMask[i] = 2;
      }
    }
  }

  function putPx(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  function star(sx, sy, r, col) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const cc = Math.abs(k) <= Math.ceil(r * 0.4) ? WHITE : col;
      putPx(sx + k, sy, cc);
      putPx(sx, sy + k, cc);
    }
    putPx(sx - 1, sy - 1, WHITE);
    putPx(sx + 1, sy - 1, WHITE);
    putPx(sx - 1, sy + 1, WHITE);
    putPx(sx + 1, sy + 1, WHITE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    // Pushpin gently floats upward-right as if unpinned
    const floatWave = Math.sin(t * Math.PI * 2);
    const pdx = Math.round(floatWave * 2.2);
    const pdy = Math.round(-floatWave * 3.0);
    out.fill(0);

    // 1) Draw pushpin first (behind cancel bar)
    for (let y = 8; y < N - 8; y++) {
      const ty = y + pdy;
      if (ty < 4 || ty >= N - 4) continue;
      const srcRow = y * N, dstRow = ty * N;
      for (let x = 8; x < N - 8; x++) {
        const c = pinBuf[srcRow + x];
        if (!c) continue;
        const tx = x + pdx;
        if (tx >= 4 && tx < N - 4) out[dstRow + tx] = c;
      }
    }

    // 2) Cast crisp shadow from the cancel slash bar onto the pushpin
    for (let y = 8; y < N - 12; y++) {
      const row = y * N;
      for (let x = 8; x < N - 12; x++) {
        if (!barMask[row + x]) continue;
        const si = (y + 4) * N + (x + 2);
        const cur = out[si];
        if (cur && cur !== OL_RED && cur !== OL_STEEL) {
          out[si] = ((cur & 0x00fcfcfc) >>> 1) | 0xff000000;
        }
      }
    }

    // 3) Draw slash bar with smooth metallic traveling sheen
    for (let y = 8; y < N - 8; y++) {
      const row = y * N;
      for (let x = 8; x < N - 8; x++) {
        const i = row + x;
        if (barMask[i]) out[i] = barBuf[i];
      }
    }

    const sweep = -110 + ((f * 7.2) % 240);
    for (let k = 0; k < barCoords.length; k++) {
      const [i, s, w] = barCoords[k];
      const ds = Math.abs(s + w * 0.45 - sweep);
      if (ds < 5.5) out[i] = WHITE;
      else if (ds < 11.5) {
        const c = out[i];
        out[i] = c === BAR[6] ? WHITE : BAR[5];
      }
    }

    // Highlight spark traveling with sheen & needle point gleam
    if (f >= 10 && f <= 19) {
      star(37 + pdx, 127 + pdy, [0, 2, 3, 5, 6, 5, 4, 2, 1, 0][f - 10], PALE);
    }
    if (f >= 20 && f <= 30) {
      star(114 + pdx, 51 + pdy, [0, 2, 4, 6, 7, 6, 4, 3, 2, 1, 0][f - 20], GOLD);
    }
    if (f >= 4 && f <= 13) {
      star(54, 54, [0, 1, 3, 4, 4, 3, 2, 1, 1, 0][f - 4], WHITE);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_pin_remove_hi;
},
function(){
const gui_auto_save_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_DISK = hex("#161d38");
  const OL_ARROW = hex("#2f426b");
  const OL_METAL = hex("#323a4f");
  const WHITE = hex("#ffffff");
  const DISK = ["#152b5e", "#1d3d85", "#2652b0", "#336ad4", "#4b88ee", "#73adff", "#a5ceff"].map(hex);
  const SHUTTER = ["#4c566e", "#6f7d99", "#94a2bd", "#bac7dc", "#dce5f2", "#f7faff"].map(hex);
  const LABEL = ["#bab4a8", "#d4cec2", "#ebe6dc", "#f7f4ec", "#fffdf7"].map(hex);
  const RED_BAND = ["#962134", "#c92e44", "#ed4d5d", "#ff8289"].map(hex);
  const ARROW = ["#748db8", "#9cb4db", "#c6d7f0", "#e5efff", "#f7fbff", "#ffffff"].map(hex);
  const LED_OFF = hex("#183b36");
  const LED_DIM = hex("#278a6a");
  const LED_MID = hex("#3fd994");
  const LED_HI = hex("#b0ffd6");
  const LINE_RULE = hex("#7d90b3");

  const cx = 82, cy = 82;

  // Precompute static detailed 3.5" floppy disk centered at (82, 82)
  const diskBuf = new Uint32Array(N * N);
  const diskMask = new Uint8Array(N * N);
  const rawDisk = new Uint32Array(N * N);
  const rawMask = new Uint8Array(N * N);

  const dx0 = 42, dx1 = 122, dy0 = 40, dy1 = 124;
  for (let y = dy0; y <= dy1; y++) {
    for (let x = dx0; x <= dx1; x++) {
      // Chamfered top-right corner, slightly rounded other corners
      const rx = x - dx0, ry = y - dy0;
      const w = dx1 - dx0, h = dy1 - dy0;
      if (rx + (h - ry) > w + h - 10) continue; // safety no-op
      if ((w - rx) + ry < 11) continue; // classic diagonal corner cut
      if (rx < 3 && ry < 3 && rx + ry < 3) continue;
      if (rx < 3 && (h - ry) < 3 && rx + (h - ry) < 3) continue;
      if ((w - rx) < 3 && (h - ry) < 3 && (w - rx) + (h - ry) < 3) continue;

      const i = y * N + x;
      const nx = (x - cx) / 40, ny = (y - cy) / 42;
      const grain = (hash(x, y) - 0.5) * 0.04;
      let lum = 0.54 - 0.22 * nx - 0.24 * ny + grain;

      // Molded plastic bevel border
      const edgeL = rx < 3, edgeT = ry < 3, edgeR = (w - rx) < 4, edgeB = (h - ry) < 4;
      if (edgeT || edgeL) lum += 0.26;
      if (edgeB || edgeR) lum -= 0.24;
      if ((w - rx) + ry < 15) lum += 0.12; // chamfer bevel highlight

      // Recessed upper shutter bay
      if (x >= 55 && x <= 111 && y >= dy0 && y <= 67) {
        if (x === 55 || x === 111 || y === 67) lum = 0.06;
        else lum = 0.18;
      }

      rawDisk[i] = pick(DISK, lum, x, y, 0.45);
      rawMask[i] = 1;
    }
  }

  // Brushed steel sliding shutter (x: 61..110, y: 41..66)
  for (let y = 41; y <= 66; y++) {
    for (let x = 61; x <= 110; x++) {
      const i = y * N + x;
      if (!rawMask[i]) continue;
      const hair = Math.sin(x * 1.15) * 0.04 + (hash(x >> 1, y) - 0.5) * 0.05;
      const t = (x - 61) / 49;
      let lum = 0.62 - 0.28 * t - (y - 41) * 0.008 + hair;
      if (y === 41 || x === 61) lum += 0.25;
      if (y === 66 || x === 110) lum -= 0.30;
      // Diagonal metallic glint stripe
      if (Math.abs((x - 74) + (y - 41) * 0.5) < 4.5) lum += 0.22;

      // Rectangular shutter read slot
      if (x >= 94 && x <= 104 && y >= 45 && y <= 61) {
        if (x === 94 || y === 45) rawDisk[i] = OL_METAL;
        else if (x === 104 || y === 61) rawDisk[i] = SHUTTER[4];
        else rawDisk[i] = OL_DISK;
        continue;
      }
      // Small engraved thumb ridge grooves on left of shutter
      if (x >= 65 && x <= 71 && y >= 46 && y <= 60 && (x % 2 === 0)) lum -= 0.18;

      rawDisk[i] = pick(SHUTTER, lum, x, y, 0.35);
    }
  }

  // Paper label recess (x: 52..112, y: 74..122)
  for (let y = 74; y <= 122; y++) {
    for (let x = 52; x <= 112; x++) {
      const i = y * N + x;
      if (x === 52 || x === 112 || y === 74) {
        rawDisk[i] = OL_DISK;
        continue;
      }
      const fib = (hash(x, y) - 0.5) * 0.03;
      const yNorm = (y - 74) / 48;
      // Red top header band (no text!)
      if (y >= 75 && y <= 84) {
        let rl = 0.65 - (x - 52) / 60 * 0.28 + (y === 75 ? 0.2 : y === 84 ? -0.24 : 0) + fib;
        rawDisk[i] = pick(RED_BAND, rl, x, y, 0.3);
        continue;
      }
      let lum = 0.88 - yNorm * 0.24 - ((x - 52) / 60) * 0.08 + fib;
      if (y === 85) lum -= 0.18; // crease under red header
      // Subtle ruled lines across label
      if (y === 94 || y === 103 || y === 112) {
        if (x >= 57 && x <= 107) {
          rawDisk[i] = LINE_RULE;
          continue;
        }
      }
      // Subtle faint blue ink bar marks simulating a save entry without text
      if (y >= 90 && y <= 92 && x >= 58 && x <= 90) {
        rawDisk[i] = DISK[4];
        continue;
      }
      if (y >= 99 && y <= 101 && x >= 58 && x <= 82) {
        rawDisk[i] = SHUTTER[2];
        continue;
      }
      if (y >= 108 && y <= 110 && x >= 58 && x <= 96) {
        rawDisk[i] = SHUTTER[3];
        continue;
      }
      rawDisk[i] = pick(LABEL, lum, x, y, 0.32);
    }
  }

  // Write-protect notch corner opening & LED housing
  for (let y = 114; y <= 119; y++) {
    for (let x = 46; x <= 50; x++) rawDisk[y * N + x] = OL_DISK;
  }
  for (let y = 113; y <= 120; y++) {
    for (let x = 114; x <= 120; x++) rawDisk[y * N + x] = OL_DISK;
  }

  // Selective outline for disk
  for (let y = dy0 - 2; y <= dy1 + 2; y++) {
    const row = y * N;
    for (let x = dx0 - 2; x <= dx1 + 2; x++) {
      const i = row + x;
      if (rawMask[i]) {
        diskBuf[i] = rawDisk[i];
        diskMask[i] = 1;
        continue;
      }
      if (rawMask[i - 1] || rawMask[i + 1] || rawMask[i - N] || rawMask[i + N] ||
          rawMask[i - 2] || rawMask[i + 2] || rawMask[i - N * 2] || rawMask[i + N * 2]) {
        diskBuf[i] = OL_DISK;
        diskMask[i] = 1;
      }
    }
  }

  // Helper: test if pixel (x,y) belongs to one of 2 symmetric orbiting arrows at angle theta
  const arrowMaskBuf = new Uint8Array(N * N);
  const arrowColBuf = new Uint32Array(N * N);

  function drawArrowLayer(theta) {
    arrowMaskBuf.fill(0);
    arrowColBuf.fill(0);
    const rMin = 50.0, rMax = 61.5, rMid = 55.75;
    const span = Math.PI * 0.66; // length of each curved arc
    const headLen = 0.25; // angular length of triangular arrowhead

    // Scan bounding box of orbit
    const R = 70;
    for (let y = cy - R; y <= cy + R; y++) {
      if (y < 6 || y >= N - 6) continue;
      for (let x = cx - R; x <= cx + R; x++) {
        if (x < 6 || x >= N - 6) continue;
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r < rMin - 7 || r > rMax + 7) continue;
        let a = Math.atan2(dy, dx);
        // Check against both symmetric arrows (offset by PI)
        for (let s = 0; s < 2; s++) {
          let rel = a - (theta + s * Math.PI);
          rel = ((rel % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          if (rel > span + headLen) continue;
          let hit = false;
          let lum = 0.5;
          if (rel <= span) {
            if (r >= rMin && r <= rMax) {
              hit = true;
              const nr = (r - rMid) / ((rMax - rMin) * 0.5);
              // Curved ribbon lit from top-left plus bright leading edge
              const dir = -0.52 * (dx / r) - 0.68 * (dy / r);
              const lead = Math.pow(rel / span, 2) * 0.28;
              lum = 0.56 + dir * 0.26 - Math.abs(nr) * 0.14 + lead;
              if (nr > 0.68) lum -= 0.18;
              if (nr < -0.68) lum += 0.12;
            }
          } else {
            // Sharp curved arrowhead pointing clockwise along tangent
            const u = (rel - span) / headLen; // 0 base -> 1 tip
            const halfW = (1 - u) * 12.2;
            if (Math.abs(r - rMid) <= halfW) {
              hit = true;
              const dir = -0.5 * (dx / r) - 0.65 * (dy / r);
              lum = 0.72 + dir * 0.22 + (1 - Math.abs(r - rMid) / Math.max(halfW, 1)) * 0.16;
              if (r > rMid + halfW * 0.65) lum -= 0.24;
            }
          }
          if (hit) {
            const i = y * N + x;
            arrowMaskBuf[i] = 1;
            arrowColBuf[i] = lum > 0.90 ? WHITE : pick(ARROW, lum, x, y, 0.35);
            break;
          }
        }
      }
    }

    // Cast subtle shadow onto floppy disk beneath the arrows
    for (let y = cy - R; y <= cy + R; y++) {
      if (y < 6 || y >= N - 10) continue;
      for (let x = cx - R; x <= cx + R; x++) {
        if (x < 6 || x >= N - 10) continue;
        const i = y * N + x;
        if (!arrowMaskBuf[i]) continue;
        const si = (y + 3) * N + (x + 2);
        if (diskMask[si] && out[si] !== OL_DISK) {
          out[si] = ((out[si] & 0x00fcfcfc) >>> 1) | 0xff000000;
        }
      }
    }

    // Draw selective crisp slate-blue outline + white arrow ribbon body
    for (let y = cy - R - 2; y <= cy + R + 2; y++) {
      if (y < 5 || y >= N - 5) continue;
      const row = y * N;
      for (let x = cx - R - 2; x <= cx + R + 2; x++) {
        if (x < 5 || x >= N - 5) continue;
        const i = row + x;
        if (arrowMaskBuf[i]) {
          out[i] = arrowColBuf[i];
          continue;
        }
        if (arrowMaskBuf[i - 1] || arrowMaskBuf[i + 1] || arrowMaskBuf[i - N] || arrowMaskBuf[i + N] ||
            arrowMaskBuf[i - 2] || arrowMaskBuf[i + 2] || arrowMaskBuf[i - N * 2] || arrowMaskBuf[i + N * 2]) {
          out[i] = OL_ARROW;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    // Two-fold symmetric arrows rotate exactly PI per 36 frames = seamless continuous orbit!
    const theta = -0.35 + t * Math.PI;
    out.fill(0);

    // 1) Copy static floppy disk
    out.set(diskBuf);

    // 2) Blinking emerald save LED indicator in bottom-right corner
    const blink = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
    const ledCol = blink > 0.72 ? LED_HI : blink > 0.40 ? LED_MID : blink > 0.16 ? LED_DIM : LED_OFF;
    for (let y = 115; y <= 118; y++) {
      for (let x = 115; x <= 119; x++) out[y * N + x] = ledCol;
    }
    if (blink > 0.60) {
      out[115 * N + 116] = WHITE;
      out[115 * N + 117] = WHITE;
      // Subtle pixel bloom halo around glowing LED
      const hx = 117, hy = 116;
      for (let k = -4; k <= 4; k++) {
        if (Math.abs(k) > 2) {
          out[hy * N + hx + k] = LED_MID;
          out[(hy + k) * N + hx] = LED_MID;
        }
      }
    }

    // 3) Subtle animated diagonal write-activity glint sweeping across metal shutter
    const glintX = 62 + ((f * 2.8) % 52);
    for (let y = 42; y <= 65; y++) {
      for (let x = 62; x <= 109; x++) {
        if (x >= 94 && x <= 104 && y >= 45 && y <= 61) continue;
        if (Math.abs(x + (y - 42) * 0.45 - glintX) < 1.8) {
          out[y * N + x] = WHITE;
        }
      }
    }

    // 4) Orbiting double white arrows with drop shadow
    drawArrowLayer(theta);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_auto_save_hi;
},
function(){
const gui_fast_travel_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_MAP = hex("#382315");
  const OL_WING = hex("#182c5c");
  const OL_GOLD = hex("#4f2f0c");
  const WHITE = hex("#ffffff");
  const PAPER = ["#8f683f", "#b58b59", "#d6b078", "#ebd09d", "#f8e6be", "#fff6dc"].map(hex);
  const TREE_G = ["#2b5432", "#417843", "#639e56"].map(hex);
  const WATER = ["#3a7eb0", "#63aede", "#a8dcff"].map(hex);
  const TRAIL = hex("#b83333");
  const WING_B = ["#1b428a", "#2663c2", "#3a8ee8", "#6ec0ff", "#a8e0ff", "#e0f7ff", "#ffffff"].map(hex);
  const ARROW_B = ["#1b4e96", "#2a75c9", "#44a6f0", "#7cd2ff", "#c4f0ff", "#ffffff"].map(hex);
  const GOLD = ["#7a480e", "#b8741a", "#e6a62e", "#ffd452", "#fff0a8"].map(hex);

  // Precompute static folded parchment map at bottom half
  const mapBuf = new Uint32Array(N * N);
  const mapMask = new Uint8Array(N * N);
  const rawMap = new Uint32Array(N * N);
  const rawMapMask = new Uint8Array(N * N);

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  // Three-fold zig-zag perspective map panels
  const pLeft = [[23, 102], [63, 94], [61, 134], [19, 143]];
  const pMid  = [[63, 94], [101, 100], [103, 140], [61, 134]];
  const pRight = [[101, 100], [141, 93], [145, 133], [103, 140]];
  const panels = [
    { pts: pLeft, shade: 0.09, foldX: 62 },
    { pts: pMid, shade: -0.07, foldX: 102 },
    { pts: pRight, shade: 0.03, foldX: 141 }
  ];

  for (let y = 90; y <= 146; y++) {
    for (let x = 16; x <= 148; x++) {
      let panelIdx = -1;
      for (let k = 0; k < 3; k++) {
        if (inPoly(panels[k].pts, x, y)) { panelIdx = k; break; }
      }
      if (panelIdx < 0) continue;
      const i = y * N + x;
      const fib = (hash(x, y) - 0.5) * 0.06;
      const crease = panelIdx === 0 ? Math.abs(x - 62) : panelIdx === 1 ? Math.min(Math.abs(x - 62), Math.abs(x - 102)) : Math.abs(x - 102);
      const borderTop = (y < 97 && panelIdx !== 1) || (panelIdx === 1 && y < 99);
      const borderBot = y > 136;
      let lum = 0.72 + panels[panelIdx].shade - (y - 94) * 0.006 + fib;
      if (crease < 4) lum -= (4 - crease) * 0.07;
      if (borderTop) lum += 0.14;
      if (borderBot) lum -= 0.18;

      let c = pick(PAPER, lum, x, y, 0.45);
      // Small winding river on right panel
      const riverX = 123 + Math.sin(y * 0.14) * 6;
      if (panelIdx === 2 && Math.abs(x - riverX) < 2.2 && y > 100 && y < 134) {
        c = Math.abs(x - riverX) < 1.0 ? WATER[1] : WATER[0];
      }
      // Subtle forest triangles on left panel
      for (const [tx, ty] of [[36, 114], [46, 110], [42, 122]]) {
        const dy = y - ty, dx = Math.abs(x - tx);
        if (dy >= 0 && dy <= 7 && dx <= dy * 0.65) {
          c = x < tx ? TREE_G[2] : TREE_G[0];
        }
        if (dy >= 8 && dy <= 9 && dx <= 1) c = OL_MAP;
      }
      // Tiny mountain peaks on right
      for (const [mx, my] of [[116, 108], [131, 116]]) {
        const dy = y - my, dx = x - mx;
        if (dy >= 0 && dy <= 6 && Math.abs(dx) <= dy * 0.9) {
          c = dx < 0 ? PAPER[4] : PAPER[0];
        }
      }
      // Dashed red travel trail crossing panels
      const trY = 120 + Math.sin((x - 30) * 0.065) * 9;
      if (x > 34 && x < 132 && Math.abs(y - trY) < 1.2 && (Math.floor(x / 5) % 2 === 0)) {
        c = TRAIL;
      }
      // Edge paper bevel wear
      if (panelIdx === 0 && x < 24 && (y % 7 < 3)) c = PAPER[1];
      rawMap[i] = c;
      rawMapMask[i] = 1;
    }
  }
  // Tiny paper thickness drop edge beneath map panels
  for (let y = 92; y <= 145; y++) {
    for (let x = 18; x <= 147; x++) {
      const i = y * N + x;
      if (!rawMapMask[i] && rawMapMask[i - N * 2] && !rawMapMask[i + N * 2]) {
        rawMap[i] = PAPER[0];
        rawMapMask[i] = 2;
      }
    }
  }

  for (let y = 88; y <= 148; y++) {
    const row = y * N;
    for (let x = 15; x <= 150; x++) {
      const i = row + x;
      if (rawMapMask[i]) {
        mapBuf[i] = rawMap[i];
        mapMask[i] = 1;
        continue;
      }
      if (rawMapMask[i - 1] || rawMapMask[i + 1] || rawMapMask[i - N] || rawMapMask[i + N] ||
          rawMapMask[i - 2] || rawMapMask[i + 2] || rawMapMask[i - N * 2] || rawMapMask[i + N * 2]) {
        mapBuf[i] = OL_MAP;
        mapMask[i] = 1;
      }
    }
  }

  // Reusable wing/arrow scratch buffers for fast crisp outlines
  const dynBuf = new Uint32Array(N * N);
  const dynMask = new Uint8Array(N * N);

  function putDyn(x, y, c, tag) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    const i = y * N + x;
    dynBuf[i] = c;
    dynMask[i] = tag || 1;
  }

  function polyDyn(pts, shadeFn, tag) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.max(6, Math.floor(lo)); y <= Math.min(N - 7, Math.ceil(hi)); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          const idx = y * N + x;
          dynBuf[idx] = shadeFn(x, y);
          dynMask[idx] = tag || 1;
        }
      }
    }
  }

  function drawFeather(bx, by, tx, ty, w, side, shadeBase) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len * side, ny = dx / len * side;
    const mx = bx + dx * 0.52 + nx * w * 0.55;
    const my = by + dy * 0.52 + ny * w * 0.55;
    const qx = bx + dx * 0.45 - nx * w * 0.72;
    const qy = by + dy * 0.45 - ny * w * 0.72;
    polyDyn([[bx, by], [mx, my], [tx, ty], [qx, qy]], (x, y) => {
      const u = ((x - bx) * dx + (y - by) * dy) / (len * len);
      const v = ((x - bx) * nx + (y - by) * ny) / (w + 0.01);
      const shaft = Math.abs(v) < 0.14 ? 0.16 : 0;
      const lum = shadeBase + u * 0.48 + (v > 0 ? 0.10 : -0.14) + shaft;
      return lum > 0.90 ? WHITE : pick(WING_B, lum, x, y, 0.35);
    }, 1);
  }

  function drawSpark(cx, cy, r, col) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.ceil(r * 0.38) ? WHITE : col;
      const x1 = Math.round(cx + k), y1 = Math.round(cy + k);
      if (x1 >= 5 && x1 < N - 5) out[Math.round(cy) * N + x1] = c;
      if (y1 >= 5 && y1 < N - 5) out[y1 * N + Math.round(cx)] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    const bob = Math.sin(t * Math.PI * 2) * 3.8;
    const flap = Math.sin(t * Math.PI * 4) * 10.5;
    out.fill(0);

    // 1) Static folded map
    out.set(mapBuf);

    // 2) Pulsing portal magic circle projected on center panel of the map
    const pcx = 82, pcy = 114;
    const pScale = 1.0 + 0.08 * Math.sin(t * Math.PI * 4);
    for (let y = pcy - 14; y <= pcy + 14; y++) {
      for (let x = pcx - 24; x <= pcx + 24; x++) {
        const u = (x - pcx) / (21 * pScale), v = (y - pcy) / (10 * pScale);
        const d = Math.hypot(u, v);
        if (d < 1.02) {
          if (d > 0.84) out[y * N + x] = d > 0.93 ? GOLD[3] : WHITE;
          else if (d > 0.56 && d < 0.72) out[y * N + x] = ARROW_B[4];
          else if (d < 0.38) out[y * N + x] = WHITE;
          else if (d < 0.56) out[y * N + x] = ARROW_B[3];
        }
      }
    }

    // 3) Build wings + soaring crystal arrow into dynamic buffer
    dynBuf.fill(0);
    dynMask.fill(0);
    const ay = 66 + bob;

    // Wing pair (5 layered sweeping feathers per side + upper covert feathers)
    for (const side of [-1, 1]) {
      const rootX = 82 + side * 8;
      const rootY = ay + 10;
      const specs = [
        [side * 56, -24 + flap, 8.8, 0.36],
        [side * 51, -9 + flap * 0.82, 8.0, 0.30],
        [side * 42, 4 + flap * 0.65, 7.2, 0.24],
        [side * 32, 16 + flap * 0.45, 6.2, 0.18],
        [side * 22, 23 + flap * 0.25, 5.2, 0.14]
      ];
      for (let k = specs.length - 1; k >= 0; k--) {
        const [ox, oy, w, sb] = specs[k];
        drawFeather(rootX, rootY + k * 2.5, rootX + ox, rootY + oy, w, side, sb);
      }
      // Bright inner covert ridge
      for (let k = 0; k < 3; k++) {
        drawFeather(rootX + side * 2, rootY - 2 + k * 3.5, rootX + side * (25 - k * 4), rootY - 12 + flap * 0.65 + k * 8, 5.8, side, 0.55);
      }
    }

    // Central soaring winged arrow shaft & faceted crystal arrowhead
    const tipY = 17 + bob;
    // Lower glowing energy trail cone
    polyDyn([[75, ay + 46], [89, ay + 46], [86, ay + 20], [78, ay + 20]], (x, y) => {
      const v = (ay + 46 - y) / 26;
      const u = Math.abs(x - 82) / 6;
      return (u < 0.35 || v > 0.72) ? WHITE : pick(ARROW_B, 0.45 + v * 0.45 - u * 0.25, x, y, 0.3);
    }, 1);

    // Arrow main metallic/blue shaft
    polyDyn([[77, ay + 36], [87, ay + 36], [87, tipY + 24], [77, tipY + 24]], (x, y) => {
      const u = (x - 82) / 5;
      const lum = 0.64 - u * 0.38;
      if (Math.abs(u + 0.15) < 0.22) return WHITE;
      return pick(ARROW_B, lum, x, y, 0.3);
    }, 1);

    // Ornate golden collar/crossguard around arrow waist
    polyDyn([[70, ay + 2], [94, ay + 2], [90, ay + 10], [74, ay + 10]], (x, y) => {
      const u = (x - 82) / 12, v = (y - (ay + 2)) / 8;
      return pick(GOLD, 0.85 - v * 0.45 - u * 0.25, x, y, 0.28);
    }, 2);

    // Faceted broad crystal warp arrowhead
    polyDyn([[82, tipY], [99, tipY + 27], [88, tipY + 25], [82, tipY + 30], [76, tipY + 25], [65, tipY + 27]], (x, y) => {
      const rx = x - 82, ry = y - tipY;
      const leftSide = rx <= 0;
      const rim = Math.abs(rx) > ry * 0.56;
      if (Math.abs(rx) <= 1.2) return WHITE;
      if (leftSide) return rim ? WHITE : pick(ARROW_B, 0.82 - ry * 0.012, x, y, 0.28);
      return rim ? ARROW_B[4] : pick(ARROW_B, 0.46 - ry * 0.010, x, y, 0.32);
    }, 1);

    // Golden finial diamond gem in arrowhead center
    polyDyn([[82, tipY + 14], [86, tipY + 20], [82, tipY + 26], [78, tipY + 20]], (x, y) => {
      return x <= 82 && y <= tipY + 20 ? WHITE : pick(GOLD, 0.65 - (y - (tipY + 14)) * 0.04, x, y, 0.2);
    }, 2);

    // Composite dynamic wings+arrow with crisp selective outline
    for (let y = 7; y < N - 7; y++) {
      const row = y * N;
      for (let x = 7; x < N - 7; x++) {
        const i = row + x;
        if (dynMask[i]) {
          out[i] = dynBuf[i];
          continue;
        }
        let near = 0;
        for (let k = 1; k <= 2; k++) {
          const n = dynMask[i - k] || dynMask[i + k] || dynMask[i - k * N] || dynMask[i + k * N];
          if (n) { near = n; break; }
        }
        if (near) out[i] = near === 2 ? OL_GOLD : OL_WING;
      }
    }

    // 4) Rising warp light particles
    const motes = [
      [56, 0.0, 4], [108, 0.17, 3], [67, 0.33, 3], [98, 0.50, 4],
      [44, 0.66, 2], [120, 0.82, 3], [82, 0.42, 3], [32, 0.22, 2], [132, 0.58, 2]
    ];
    for (let k = 0; k < motes.length; k++) {
      const [mx, ph, mr] = motes[k];
      const u = (t + ph) % 1;
      const py = Math.round(112 - u * 88);
      const px = Math.round(mx + Math.sin(u * Math.PI * 3 + k) * 4);
      const r = u < 0.2 ? Math.round(mr * u * 5) : u > 0.78 ? Math.round(mr * (1 - u) / 0.22) : mr;
      drawSpark(px, py, r, k % 2 ? GOLD[4] : ARROW_B[4]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_fast_travel_hi;
},
function(){
const gui_inventory_bag_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_LEATHER = hex("#2c1512");
  const OL_GLASS = hex("#22324d");
  const WHITE = hex("#ffffff");
  const LEATHER = ["#3b1c12", "#592b19", "#7c3f22", "#a3582d", "#c7743c", "#e09555", "#f0b77c"].map(hex);
  const STRAP = ["#2e150e", "#4d2314", "#6e341c", "#964d2a", "#bd6d3c"].map(hex);
  const BRASS = ["#59350b", "#8a5614", "#bd7e1e", "#e8ad2e", "#ffd452", "#fff2a8"].map(hex);
  const PAPER = ["#8c6b42", "#b8905c", "#d9b780", "#f0d8a8", "#fff3d1"].map(hex);
  const RED_RIB = ["#7a1626", "#b82838", "#e84a55"].map(hex);
  const POTION = ["#540d1e", "#87172b", "#be2539", "#e63b49", "#ff6870", "#ffa8ad", "#ffdce0"].map(hex);
  const GLASS = ["#5e91ba", "#8dc0e6", "#c4eaff", "#e8f8ff"].map(hex);
  const CORK = ["#6e4c2a", "#9c7040", "#c7965c", "#e3bb84"].map(hex);
  const STITCH = hex("#f0d399");

  // Pre-render the detailed backpack body sprite into an offscreen buffer (centered at 76, 95)
  const bagBuf = new Uint32Array(N * N);
  const bagMask = new Uint8Array(N * N);
  const layerBuf = new Uint32Array(N * N);
  const layerMask = new Uint8Array(N * N);

  function commitLayer(olColor, thick) {
    for (let y = 6; y < N - 6; y++) {
      const row = y * N;
      for (let x = 6; x < N - 6; x++) {
        const i = row + x;
        if (layerMask[i]) {
          bagBuf[i] = layerBuf[i];
          bagMask[i] = 1;
          continue;
        }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layerMask[i - k] || layerMask[i + k] || layerMask[i - k * N] || layerMask[i + k * N]) {
            hit = true; break;
          }
        }
        if (hit) {
          bagBuf[i] = olColor;
          bagMask[i] = 1;
        }
      }
    }
    layerBuf.fill(0);
    layerMask.fill(0);
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.max(8, Math.floor(cy - ry - 1)); y <= Math.min(N - 9, Math.ceil(cy + ry + 1)); y++) {
      for (let x = Math.max(8, Math.floor(cx - rx - 1)); x <= Math.min(N - 9, Math.ceil(cx + rx + 1)); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const i = y * N + x;
          const c = fn(x, y, u, v, d2);
          if (c) { layerBuf[i] = c; layerMask[i] = 1; }
        }
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    for (let y = Math.max(8, Math.round(y0)); y <= Math.min(N - 9, Math.round(y1)); y++) {
      for (let x = Math.max(8, Math.round(x0)); x <= Math.min(N - 9, Math.round(x1)); x++) {
        const i = y * N + x;
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) { layerBuf[i] = c; layerMask[i] = 1; }
      }
    }
  }

  const bx = 76, by = 98;

  // 1) Rolled parchment scroll tucked into left pocket
  rect(27, by - 46, 42, by - 6, (x, y) => {
    const u = (x - 27) / 15;
    if (y >= by - 31 && y <= by - 25) return pick(RED_RIB, 0.72 - u * 0.65, x, y, 0.25);
    const fib = (hash(x, y) - 0.5) * 0.05;
    return pick(PAPER, 0.88 - u * 0.68 + fib, x, y, 0.4);
  });
  ell(34.5, by - 46, 7.8, 3.6, (x, y, u, v, d2) => {
    if (d2 < 0.16) return PAPER[0];
    if (d2 > 0.36 && d2 < 0.58) return PAPER[1];
    return pick(PAPER, 0.85 - v * 0.25, x, y, 0.3);
  });
  commitLayer(OL_LEATHER, 2);

  // 2) Red glass healing potion peeking prominently from right pocket
  const px = 123, py = by - 22;
  // Cork stopper with porous texture
  rect(px - 6, py - 24, px + 6, py - 14, (x, y) => {
    const u = (x - (px - 6)) / 12;
    const pore = (hash(x, y) > 0.85 ? -0.18 : 0);
    return pick(CORK, 0.84 - u * 0.56 + pore, x, y, 0.38);
  });
  // Glass flared neck lip
  rect(px - 9, py - 15, px + 9, py - 11, (x, y) => {
    const u = (x - px) / 9;
    return u < -0.25 ? WHITE : pick(GLASS, 0.72 - u * 0.42, x, y, 0.25);
  });
  rect(px - 7, py - 11, px + 7, py - 4, (x, y) => {
    const u = (x - px) / 7;
    return u < -0.35 ? WHITE : pick(GLASS, 0.62 - u * 0.45, x, y, 0.25);
  });
  // Bulbous round glass flask with glowing ruby liquid
  ell(px, py + 11, 18.0, 17.5, (x, y, u, v, d2) => {
    const d = Math.sqrt(d2);
    if (d > 0.88) return (u < -0.1 && v < 0.2) ? WHITE : pick(GLASS, 0.68 - 0.35 * u - 0.2 * v, x, y, 0.3);
    if (v < -0.38) {
      if (d > 0.74 && u < 0) return WHITE;
      return pick(GLASS, 0.65 - 0.25 * u, x, y, 0.25);
    }
    if (v >= -0.38 && v < -0.26) return pick(POTION, 0.90 - Math.abs(u) * 0.2, x, y, 0.2);
    const z = Math.sqrt(Math.max(0, 1 - d2));
    let lum = 0.25 + 0.68 * Math.max(0, -0.45 * u - 0.38 * v + 0.72 * z);
    if (d > 0.68 && u > 0.25 && v > 0.25) lum += 0.26; // glass caustic rim bounce
    // Curved specular crescent on flask glass
    if (u < -0.22 && v > -0.22 && v < 0.32 && d > 0.45 && d < 0.76) return WHITE;
    // Tiny inner bubble highlight
    if (Math.hypot(u - 0.25, v - 0.22) < 0.12) return POTION[6];
    return pick(POTION, lum, x, y, 0.44);
  });
  commitLayer(OL_GLASS, 2);

  // 3) Top arched leather carry handle loop
  for (let a = Math.PI; a <= Math.PI * 2; a += 0.025) {
    const hx = bx + Math.cos(a) * 14.5;
    const hy = by - 58 + Math.sin(a) * 11.5;
    ell(hx, hy, 3.6, 3.6, (x, y, u, v) => pick(STRAP, 0.72 - Math.sin(a) * 0.22 - v * 0.25, x, y, 0.3));
  }
  commitLayer(OL_LEATHER, 2);

  // 4) Main plump leather adventurer backpack
  ell(bx, by + 6, 44.5, 40.5, (x, y, u, v, d2) => {
    const z = Math.sqrt(Math.max(0, 1 - d2));
    const grain = (noise(x * 0.28, y * 0.28) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.04;
    let lum = 0.28 + 0.66 * Math.max(0, -0.45 * u - 0.42 * v + 0.74 * z) + grain;
    if (v > 0.58) lum -= 0.26; // dark reinforced leather base
    if (v > 0.56 && v < 0.60) return STITCH;
    if (u > 0.48 && v > 0.15) lum += 0.08;
    return pick(LEATHER, lum, x, y, 0.48);
  });
  // Left stitched side pocket
  ell(34, by + 10, 14.5, 19.5, (x, y, u, v, d2) => {
    const grain = (noise(x * 0.3, y * 0.3) - 0.5) * 0.10;
    const lum = 0.34 + 0.56 * Math.max(0, -0.5 * u - 0.35 * v + 0.7 * Math.sqrt(Math.max(0, 1 - d2))) + grain;
    return pick(LEATHER, lum, x, y, 0.45);
  });
  rect(22, by - 5, 45, by + 1, (x, y) => (y === by - 5 ? LEATHER[6] : pick(STRAP, 0.62 - (y - (by - 5)) * 0.08, x, y, 0.3)));
  // Right stitched pocket cradling the healing potion
  ell(120, by + 14, 18.0, 18.5, (x, y, u, v, d2) => {
    const grain = (noise(x * 0.3, y * 0.3) - 0.5) * 0.10;
    const lum = 0.28 + 0.52 * Math.max(0, -0.45 * u - 0.35 * v + 0.68 * Math.sqrt(Math.max(0, 1 - d2))) + grain;
    return pick(LEATHER, lum, x, y, 0.45);
  });
  rect(103, by - 1, 136, by + 5, (x, y) => (y === by - 1 ? LEATHER[5] : pick(STRAP, 0.56 - (y - (by - 1)) * 0.09, x, y, 0.3)));
  for (let sx = 107; sx <= 132; sx += 5) { layerBuf[(by + 3) * N + sx] = STITCH; layerBuf[(by + 3) * N + sx + 1] = STITCH; }

  // Plump front lower pouch with curved top stitch seam
  ell(bx, by + 19, 29.0, 17.5, (x, y, u, v, d2) => {
    if (v < -0.78) return LEATHER[6];
    const grain = (noise(x * 0.28, y * 0.28) - 0.5) * 0.10;
    const lum = 0.32 + 0.58 * Math.max(0, -0.45 * u - 0.4 * v + 0.72 * Math.sqrt(Math.max(0, 1 - d2))) + grain;
    return pick(LEATHER, lum, x, y, 0.45);
  });
  for (let sx = bx - 22; sx <= bx + 22; sx += 5) {
    const sy = by + 7;
    layerBuf[sy * N + sx] = STITCH;
    layerBuf[sy * N + sx + 1] = STITCH;
  }

  // Gathered drawstring bag collar & flared ruffled cloth mouth
  ell(bx, by - 36, 33.0, 15.0, (x, y, u, v, d2) => {
    const pleat = Math.sin(u * 14) * 0.22;
    const grain = (noise(x * 0.3, y * 0.3) - 0.5) * 0.08;
    const lum = 0.48 - 0.32 * v - 0.24 * u + pleat + grain;
    return pick(LEATHER, lum, x, y, 0.46);
  });
  ell(bx, by - 49, 27.0, 11.0, (x, y, u, v) => {
    const pleat = Math.sin(u * 16) * 0.26;
    const lum = 0.58 - 0.36 * v + pleat;
    return pick(LEATHER, lum, x, y, 0.42);
  });
  // Dark interior pinch folds
  for (const fx of [-16, -7, 0, 7, 16]) {
    for (let t = 0; t <= 16; t++) {
      const gx = Math.round(bx + fx * (1 - t * 0.032));
      const gy = Math.round(by - 52 + t);
      layerBuf[gy * N + gx] = LEATHER[0];
      layerBuf[gy * N + gx + 1] = LEATHER[1];
    }
  }

  // Twin vertical dark leather straps with machined brass buckles & keeper pins
  for (const s of [-21, 21]) {
    rect(bx + s - 4, by - 25, bx + s + 4, by + 29, (x, y) => {
      const u = (x - (bx + s)) / 4;
      if (y === by - 25 || x === bx + s - 4) return STRAP[4];
      return pick(STRAP, 0.62 - u * 0.42, x, y, 0.28);
    });
    // Stitch notches along straps
    for (let sy = by - 20; sy <= by + 24; sy += 6) {
      layerBuf[sy * N + bx + s - 2] = STITCH;
      layerBuf[sy * N + bx + s + 2] = STITCH;
    }
    // Belt buckle holes
    for (const hy of [by + 18, by + 23]) {
      layerBuf[hy * N + bx + s] = OL_LEATHER;
      layerBuf[hy * N + bx + s + 1] = OL_LEATHER;
    }
    // Brass buckle frame
    rect(bx + s - 6, by + 2, bx + s + 6, by + 13, (x, y) => {
      if (Math.abs(x - (bx + s)) <= 2 && y >= by + 5 && y <= by + 10) return STRAP[0];
      const u = (x - (bx + s)) / 6, v = (y - (by + 7.5)) / 5.5;
      return pick(BRASS, 0.78 - u * 0.36 - v * 0.28, x, y, 0.25);
    });
    // Brass tongue pin
    rect(bx + s - 1, by + 4, bx + s + 1, by + 9, BRASS[5]);
  }

  // Horizontal golden drawstring cord encircling the gathered neck
  rect(bx - 27, by - 33, bx + 27, by - 27, (x, y) => {
    const twist = Math.sin(x * 0.7 + y * 0.5) * 0.16;
    const v = (y - (by - 33)) / 6;
    return pick(BRASS, 0.78 - v * 0.54 + twist, x, y, 0.3);
  });
  // Center braided knot
  ell(bx, by - 30, 6.2, 5.2, (x, y, u, v, d2) => {
    const lum = 0.35 + 0.65 * Math.max(0, -0.5 * u - 0.5 * v + 0.7 * Math.sqrt(Math.max(0, 1 - d2)));
    return pick(BRASS, lum, x, y, 0.3);
  });

  commitLayer(OL_LEATHER, 2);

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  function drawTassel(x0, y0, x1, y1) {
    const steps = 22;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const sx = x0 + (x1 - x0) * u;
      const sy = y0 + (y1 - y0) * u;
      for (let d = -2; d <= 2; d++) {
        putPx(sx + d, sy, Math.abs(d) === 2 ? OL_LEATHER : d < 0 ? BRASS[5] : d === 0 ? BRASS[3] : BRASS[1]);
      }
    }
    // Bead end knob
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        putPx(x1 + dx, y1 + dy, d > 2.2 ? OL_LEATHER : dx + dy < 0 ? BRASS[5] : BRASS[2]);
      }
    }
  }

  function spark(cx, cy, r) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.ceil(r * 0.4) ? WHITE : POTION[6];
      putPx(cx + k, cy, c);
      putPx(cx, cy + k, c);
    }
    putPx(cx - 1, cy - 1, WHITE); putPx(cx + 1, cy - 1, WHITE);
    putPx(cx - 1, cy + 1, WHITE); putPx(cx + 1, cy + 1, WHITE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    // Playful RPG bounce + slight squash on landing
    const sWave = Math.abs(Math.sin(t * Math.PI * 2));
    const lift = Math.round(sWave * 7.0);
    const sx = sWave < 0.14 ? 1.04 : sWave > 0.85 ? 0.97 : 1.0;
    const sy = sWave < 0.14 ? 0.95 : sWave > 0.85 ? 1.03 : 1.0;
    const sway = Math.sin(t * Math.PI * 2 - 0.85) * 4.5;
    out.fill(0);

    // Nearest-neighbor squash/stretch blit of pre-rendered backpack
    const invX = 1 / sx, invY = 1 / sy;
    const anchorY = 136;
    for (let y = 10; y < N - 6; y++) {
      const dy = (y - (anchorY - lift)) * invY + anchorY;
      const syi = Math.round(dy);
      if (syi < 6 || syi >= N - 6) continue;
      const sRow = syi * N, dRow = y * N;
      for (let x = 10; x < N - 10; x++) {
        const sxi = Math.round((x - bx) * invX + bx);
        if (sxi < 6 || sxi >= N - 6) continue;
        const c = bagBuf[sRow + sxi];
        if (c) out[dRow + x] = c;
      }
    }

    // Swinging braided drawstring tassels with delayed momentum
    const knotY = Math.round((by - 30 - anchorY) * sy + anchorY - lift);
    drawTassel(bx - 3, knotY + 2, bx - 13 + sway, knotY + 22);
    drawTassel(bx + 3, knotY + 2, bx + 14 + sway, knotY + 24);

    // Subtle rising potion bubble inside glass bottle
    const bPhase = (t * 2) % 1;
    const popY = Math.round((py + 16 - bPhase * 15 - anchorY) * sy + anchorY - lift);
    const popX = Math.round(px - 2 + Math.sin(bPhase * Math.PI * 2) * 3);
    putPx(popX, popY, WHITE);
    putPx(popX + 1, popY + 1, POTION[6]);

    // Crisp sparkle glints on the red healing potion flask
    const sp1 = f % 18;
    if (sp1 < 10) {
      spark(px - 10, Math.round((py - 2 - anchorY) * sy + anchorY - lift), [0, 2, 4, 6, 7, 5, 4, 2, 1, 0][sp1]);
    }
    if (f >= 18 && f <= 28) {
      spark(px + 12, Math.round((py + 12 - anchorY) * sy + anchorY - lift), [0, 1, 3, 5, 6, 4, 3, 2, 1, 0, 0][f - 18]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_inventory_bag_hi;
},
function(){
const gui_equipment_slot_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_GOLD = hex("#3a220c");
  const OL_DARK = hex("#1b192e");
  const OL_STEEL = hex("#222a3d");
  const WHITE = hex("#ffffff");
  const GOLD = ["#59320a", "#854e12", "#b8741a", "#e0a02c", "#f7cc4d", "#ffe88a", "#fff7c7"].map(hex);
  const NAVY = ["#131833", "#1a244c", "#24346b", "#30488c", "#3e5ca8"].map(hex);
  const SHIELD_B = ["#142a5e", "#1d3f8f", "#275bc2", "#3a80eb", "#64aeff", "#a2d4ff", "#d9f0ff"].map(hex);
  const STEEL = ["#384259", "#546280", "#7687a8", "#9eb0cf", "#c7d4eb", "#e8effa", "#ffffff"].map(hex);
  const RUBY = ["#5c0e20", "#8f1930", "#c92b40", "#f05462", "#ff9ea6", "#ffe3e6"].map(hex);
  const GRIP = ["#381c11", "#5c301b", "#874a28", "#b36c3e"].map(hex);

  const cx = 82, cy = 82;
  const baseBuf = new Uint32Array(N * N);
  const metalTag = new Uint8Array(N * N); // 1 = sheenable metal/enamel
  const tmpBuf = new Uint32Array(N * N);
  const tmpMask = new Uint8Array(N * N);

  function flushLayer(olCol, thick, tagVal) {
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (tmpMask[i]) {
          baseBuf[i] = tmpBuf[i];
          if (tagVal) metalTag[i] = tagVal;
          continue;
        }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmpMask[i - k] || tmpMask[i + k] || tmpMask[i - k * N] || tmpMask[i + k * N]) {
            hit = true; break;
          }
        }
        if (hit && !baseBuf[i]) baseBuf[i] = olCol;
        else if (hit && tmpMask[i - 1] + tmpMask[i + 1] + tmpMask[i - N] + tmpMask[i + N] > 0) baseBuf[i] = olCol;
      }
    }
    tmpBuf.fill(0);
    tmpMask.fill(0);
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function fillPoly(pts, shadeFn) {
    let x0 = N, x1 = 0, y0 = N, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, Math.floor(p[0]));
      x1 = Math.max(x1, Math.ceil(p[0]));
      y0 = Math.min(y0, Math.floor(p[1]));
      y1 = Math.max(y1, Math.ceil(p[1]));
    }
    for (let y = Math.max(6, y0); y <= Math.min(N - 7, y1); y++) {
      for (let x = Math.max(6, x0); x <= Math.min(N - 7, x1); x++) {
        if (inPoly(pts, x, y)) {
          const i = y * N + x;
          tmpBuf[i] = shadeFn(x, y);
          tmpMask[i] = 1;
        }
      }
    }
  }

  // 1) Circular ornate golden medallion frame + sunburst indigo interior
  const rOut = 63, rIn = 49.5;
  for (let y = 16; y <= 148; y++) {
    for (let x = 16; x <= 148; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > rOut) continue;
      const i = y * N + x;
      if (r < rIn) {
        // Textured radial sunburst deep navy background
        const ang = Math.atan2(dy, dx);
        const ray = Math.sin(ang * 12) * 0.14;
        const grain = (hash(x, y) - 0.5) * 0.04;
        const lum = 0.68 - (r / rIn) * 0.56 + ray + grain;
        tmpBuf[i] = pick(NAVY, lum, x, y, 0.48);
        tmpMask[i] = 1;
        continue;
      }
      const nx = dx / r, ny = dy / r;
      const t = (r - rIn) / (rOut - rIn);
      const ridge = Math.cos((t - 0.5) * Math.PI);
      const dir = -0.58 * nx - 0.68 * ny;
      const micro = (hash(x, y) - 0.5) * 0.04;
      let lum = 0.38 + dir * 0.34 + ridge * 0.24 + micro;
      // Stepped inner & outer engraved bezel rings
      if (t < 0.12) lum = dir > -0.1 ? 0.92 : 0.12;
      else if (t > 0.84) lum -= 0.22;
      else if (Math.abs(t - 0.5) < 0.08 && Math.abs(Math.sin(Math.atan2(dy, dx) * 16)) > 0.72) lum += 0.12;
      tmpBuf[i] = pick(GOLD, lum, x, y, 0.42);
      tmpMask[i] = 1;
    }
  }
  // 4 cardinal ruby cabochon jewels set into the golden medallion
  for (const [rx, ry] of [[0, -56.2], [56.2, 0], [0, 56.2], [-56.2, 0]]) {
    const jx = cx + rx, jy = cy + ry;
    for (let y = Math.floor(jy - 8); y <= Math.ceil(jy + 8); y++) {
      for (let x = Math.floor(jx - 8); x <= Math.ceil(jx + 8); x++) {
        const d = Math.hypot(x - jx, y - jy);
        if (d > 7.4) continue;
        const i = y * N + x;
        if (d > 5.4) {
          // gold bezel prong ring
          tmpBuf[i] = d > 6.5 ? OL_GOLD : pick(GOLD, 0.55 - (x - jx + y - jy) * 0.06, x, y, 0.2);
        } else {
          const u = (x - jx) / 5.4, v = (y - jy) / 5.4;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          let lum = 0.22 + 0.76 * Math.max(0, -0.45 * u - 0.5 * v + 0.72 * z);
          if (Math.hypot(u + 0.35, v + 0.35) < 0.28) tmpBuf[i] = WHITE;
          else tmpBuf[i] = pick(RUBY, lum, x, y, 0.3);
        }
        tmpMask[i] = 1;
      }
    }
  }
  // Small corner gold rivets between rubies
  for (const ang of [Math.PI * 0.25, Math.PI * 0.75, -Math.PI * 0.25, -Math.PI * 0.75]) {
    const rx = cx + Math.cos(ang) * 56.2, ry = cy + Math.sin(ang) * 56.2;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.8) continue;
        const i = Math.round(ry + dy) * N + Math.round(rx + dx);
        tmpBuf[i] = d > 2.0 ? OL_GOLD : dx + dy < 0 ? GOLD[6] : GOLD[2];
        tmpMask[i] = 1;
      }
    }
  }
  flushLayer(OL_GOLD, 2, 1);

  // Subtle shadow inside medallion behind shield
  for (let y = 50; y <= 130; y++) {
    for (let x = 40; x <= 108; x++) {
      const i = y * N + x;
      if (Math.hypot((x - 73) / 30, (y - 90) / 34) < 1.0 && Math.hypot(x - cx, y - cy) < rIn - 1) {
        const c = baseBuf[i];
        baseBuf[i] = ((c & 0x00fcfcfc) >>> 1) | 0xff000000;
      }
    }
  }

  // 2) Royal-blue heater shield with embossed gold trim & cross
  const sx = 72, sy = 86;
  const outerShield = [
    [sx - 29, sy - 26], [sx, sy - 33], [sx + 29, sy - 26],
    [sx + 29, sy - 1], [sx + 21, sy + 21], [sx, sy + 36],
    [sx - 21, sy + 21], [sx - 29, sy - 1]
  ];
  const innerShield = [
    [sx - 23, sy - 20], [sx, sy - 26], [sx + 23, sy - 20],
    [sx + 23, sy - 2], [sx + 16, sy + 16], [sx, sy + 28],
    [sx - 16, sy + 16], [sx - 23, sy - 2]
  ];

  fillPoly(outerShield, (x, y) => {
    const lum = 0.62 - (x - sx) * 0.011 - (y - sy) * 0.011;
    return pick(GOLD, lum, x, y, 0.38);
  });
  fillPoly(innerShield, (x, y) => {
    const dx = x - sx, dy = y - sy;
    // Heraldic two-tone bevel split down center spine
    let lum = (dx <= 0 ? 0.64 : 0.42) - dy * 0.008 - Math.abs(dx) * 0.005;
    if (Math.abs(dx) < 1.2) lum = dx <= 0 ? 0.85 : 0.25;
    if (dy < -18) lum += 0.14;
    return pick(SHIELD_B, lum, x, y, 0.42);
  });
  // Gold shield cross emblem
  fillPoly([[sx - 3, sy - 24], [sx + 3, sy - 24], [sx + 3, sy + 24], [sx - 3, sy + 24]], (x, y) => {
    const u = (x - sx) / 3;
    return pick(GOLD, 0.65 - u * 0.28 - (y - sy) * 0.006, x, y, 0.28);
  });
  fillPoly([[sx - 18, sy - 9], [sx + 18, sy - 9], [sx + 18, sy - 2], [sx - 18, sy - 2]], (x, y) => {
    const v = (y - (sy - 5.5)) / 3.5;
    return pick(GOLD, 0.72 - v * 0.30 - (x - sx) * 0.008, x, y, 0.28);
  });
  // Center diamond azure gem on shield cross
  fillPoly([[sx, sy - 14], [sx + 8, sy - 5.5], [sx, sy + 3], [sx - 8, sy - 5.5]], (x, y) => {
    if (x <= sx && y <= sy - 5.5) return WHITE;
    if (x > sx && y > sy - 5.5) return SHIELD_B[0];
    return SHIELD_B[4];
  });
  // Shield silver rim rivets
  for (const [rx, ry] of [[-25, -21], [25, -21], [0, -29], [-24, 3], [24, 3], [0, 31]]) {
    const px = sx + rx, py = sy + ry;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) tmpBuf[(py + dy) * N + (px + dx)] = dx + dy < 0 ? WHITE : STEEL[1];
    }
  }
  flushLayer(OL_DARK, 2, 1);

  // Subtle sword shadow cast onto the blue shield
  const bladePoly = [[109, 95], [47, 33], [31, 31], [33, 47], [95, 109]];
  for (let y = 30; y <= 116; y++) {
    for (let x = 30; x <= 116; x++) {
      if (inPoly(bladePoly, x - 4, y - 4) && metalTag[y * N + x]) {
        const c = baseBuf[y * N + x];
        baseBuf[y * N + x] = ((c & 0x00fcfcfc) >>> 1) | 0xff000000;
      }
    }
  }

  // 3) Diagonal polished silver broadsword crossing in front of the shield
  fillPoly(bladePoly, (x, y) => {
    const dAxis = (x - y); // perpendicular signed distance
    const distTip = Math.hypot(x - 31, y - 31);
    if (Math.abs(dAxis) <= 1.2) return WHITE; // central crisp ridge highlight
    if (Math.abs(dAxis) <= 3.0) return dAxis > 0 ? STEEL[4] : STEEL[1]; // recessed fuller
    if (dAxis > 0) {
      // Bright lit lower-left / upper-right bevel
      return pick(STEEL, 0.86 - dAxis * 0.028 - distTip * 0.002, x, y, 0.35);
    } else {
      // Cool shaded opposite bevel
      return pick(STEEL, 0.38 - Math.abs(dAxis) * 0.018 + (distTip < 22 ? 0.14 : 0), x, y, 0.38);
    }
  });
  // Ornate swept gold crossguard
  fillPoly([[86, 114], [114, 86], [122, 94], [94, 122]], (x, y) => {
    const t = ((x + y) - 200) / 16;
    const across = ((x - y) + 0) / 28;
    const lum = 0.72 - t * 0.38 - Math.abs(across) * 0.12;
    return pick(GOLD, lum, x, y, 0.32);
  });
  // Guard quillions end caps
  for (const [gx, gy] of [[89, 117], [117, 89]]) {
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.6) {
        const i = (gy + dy) * N + (gx + dx);
        tmpBuf[i] = pick(GOLD, 0.65 - (dx + dy) * 0.09, gx + dx, gy + dy, 0.25);
        tmpMask[i] = 1;
      }
    }
  }
  // Leather-wrapped grip handle
  for (let s = 0; s <= 18; s += 0.5) {
    const gx = 109 + s * 0.82, gy = 109 + s * 0.82;
    const wrap = Math.sin(s * 1.45) * 0.16;
    for (let w = -5.5; w <= 5.5; w += 0.5) {
      const px = Math.round(gx + w * 0.7071), py = Math.round(gy - w * 0.7071);
      const nw = w / 5.5;
      const i = py * N + px;
      tmpBuf[i] = pick(GRIP, 0.58 - nw * 0.36 + wrap, px, py, 0.28);
      tmpMask[i] = 1;
    }
  }
  // Faceted gold pommel jewel
  const pmx = 128, pmy = 128;
  for (let dy = -9; dy <= 9; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 8.2) continue;
      const i = (pmy + dy) * N + (pmx + dx);
      if (d < 4.0) {
        tmpBuf[i] = dx + dy < 0 ? WHITE : pick(RUBY, 0.65 - (dx + dy) * 0.1, pmx + dx, pmy + dy, 0.2);
      } else {
        tmpBuf[i] = pick(GOLD, 0.66 - (dx + dy) * 0.055, pmx + dx, pmy + dy, 0.3);
      }
      tmpMask[i] = 1;
    }
  }
  flushLayer(OL_STEEL, 2, 2);

  // Precompute sheen lookup coordinates so animation stays blazing fast
  const sheenIdx = [];
  const sheenPos = [];
  const sheenKind = [];
  for (let y = 16; y < N - 16; y++) {
    const row = y * N;
    for (let x = 16; x < N - 16; x++) {
      const i = row + x;
      if (metalTag[i]) {
        sheenIdx.push(i);
        sheenPos.push(x * 0.76 + y * 0.65);
        sheenKind.push(metalTag[i]);
      }
    }
  }

  function star(cx, cy, r, col) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.ceil(r * 0.38) ? WHITE : col;
      const x1 = cx + k, y1 = cy + k;
      if (x1 >= 4 && x1 < N - 4) out[cy * N + x1] = c;
      if (y1 >= 4 && y1 < N - 4) out[y1 * N + cx] = c;
    }
    if (r >= 4) {
      out[(cy - 1) * N + cx - 1] = WHITE; out[(cy - 1) * N + cx + 1] = WHITE;
      out[(cy + 1) * N + cx - 1] = WHITE; out[(cy + 1) * N + cx + 1] = WHITE;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    out.set(baseBuf);

    // Smooth diagonal specular sweep passing across shield, sword & gold frame
    const sweep = 20 + f * 6.8;
    for (let k = 0; k < sheenIdx.length; k++) {
      const d = Math.abs(sheenPos[k] - sweep);
      if (d < 4.5) {
        const i = sheenIdx[k];
        if (sheenKind[k] === 2) out[i] = WHITE;
        else if (d < 3.0) out[i] = WHITE;
        else out[i] = GOLD[6];
      } else if (d < 9.5 && sheenKind[k] === 2) {
        out[sheenIdx[k]] = STEEL[5];
      }
    }

    // Crisp twinkle stars on sword tip, top ruby & shield gem
    if (f >= 4 && f <= 14) {
      star(34, 34, [0, 2, 4, 6, 8, 7, 5, 4, 2, 1, 0][f - 4], STEEL[5]);
    }
    if (f >= 13 && f <= 23) {
      star(72, 81, [0, 2, 3, 5, 6, 5, 4, 2, 1, 0, 0][f - 13], SHIELD_B[6]);
    }
    if (f >= 21 && f <= 31) {
      star(123, 39, [0, 2, 4, 6, 7, 6, 4, 3, 2, 1, 0][f - 21], GOLD[6]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_equipment_slot_hi;
},
function(){
const gui_magic_book_ui_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_PLUM = hex("#261336");
  const OL_GOLD = hex("#4d2c0b");
  const WHITE = hex("#ffffff");
  const COVER = ["#2d1447", "#431e69", "#5e2b8f", "#7a3fb0", "#9c5ed1", "#bd87eb"].map(hex);
  const GOLD = ["#6b3c0b", "#9e5c13", "#d48c1e", "#f7bf3e", "#ffe078", "#fff5c2"].map(hex);
  const PAGE = ["#9c8369", "#baa286", "#d6c2a5", "#ede0c7", "#f8f0dc", "#fffaf0"].map(hex);
  const EDGE = ["#7d654d", "#a68b6c", "#ccb391", "#e6d2b3"].map(hex);
  const RIBBON = ["#611127", "#991e3a", "#d1324a", "#f55d6e"].map(hex);
  const INK_P = hex("#6c4b9e");
  const INK_G = hex("#c78c28");
  const CYAN_G = hex("#8ce8ff");

  // Pre-rendered open spellbook base sprite (pages spread across x: 18..146, y: 74..140)
  const bookBuf = new Uint32Array(N * N);
  const rawBuf = new Uint32Array(N * N);
  const rawMask = new Uint8Array(N * N);

  function setRaw(x, y, c, tag) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    const i = y * N + x;
    rawBuf[i] = c;
    rawMask[i] = tag || 1;
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  // 1) Thick purple leather hardcover + corner brass guards
  const covPoly = [[15, 86], [28, 76], [82, 92], [136, 76], [149, 86], [141, 134], [82, 144], [23, 134]];
  for (let y = 74; y <= 146; y++) {
    for (let x = 14; x <= 150; x++) {
      if (!inPoly(covPoly, x, y)) continue;
      const u = (x - 82) / 67;
      const grain = (hash(x, y) - 0.5) * 0.08;
      let lum = 0.52 - u * 0.16 - (y - 80) * 0.004 + grain;
      // Golden brass corner reinforcements
      const isCorner = (x < 30 && y > 118) || (x > 134 && y > 118) || (x < 32 && y < 86) || (x > 132 && y < 86);
      if (isCorner) {
        setRaw(x, y, pick(GOLD, 0.72 - u * 0.15 - (y - 110) * 0.005, x, y, 0.35), 2);
      } else {
        setRaw(x, y, pick(COVER, lum, x, y, 0.45), 1);
      }
    }
  }
  // Golden spine clasp cap below book gutter
  for (let y = 132; y <= 144; y++) {
    for (let x = 72; x <= 92; x++) {
      const u = (x - 82) / 10;
      setRaw(x, y, pick(GOLD, 0.75 - Math.abs(u) * 0.42 - (y - 132) * 0.025, x, y, 0.25), 2);
    }
  }

  // 2) Stacked parchment page block edges (visible thick stratified lines)
  const blockPoly = [[21, 88], [82, 102], [143, 88], [137, 128], [82, 138], [27, 128]];
  for (let y = 86; y <= 140; y++) {
    for (let x = 20; x <= 144; x++) {
      if (!inPoly(blockPoly, x, y)) continue;
      const side = x < 82 ? -1 : 1;
      const strata = Math.sin(y * 1.9 + Math.abs(x - 82) * 0.05) * 0.20;
      const lum = (side < 0 ? 0.62 : 0.44) + strata - (y - 115) * 0.006;
      setRaw(x, y, pick(EDGE, lum, x, y, 0.35), 1);
    }
  }

  // 3) Curved open parchment left & right pages
  function drawPage(side) {
    for (let sx = 0; sx <= 58; sx++) {
      const u = sx / 58; // 0 = gutter spine, 1 = outer edge
      const px = Math.round(82 + side * (2 + sx));
      // Graceful arched book curve
      const arch = Math.sin(u * Math.PI * 0.85) * 14.5;
      const topY = Math.round(92 - arch + u * 6);
      const botY = Math.round(130 - arch * 0.75 + u * 2);
      for (let py = topY; py <= botY; py++) {
        const v = (py - topY) / Math.max(1, botY - topY);
        const fib = (hash(px, py) - 0.5) * 0.05;
        // Deep warm shadow down the center gutter spine
        const gutter = u < 0.24 ? -(0.24 - u) * 2.1 : 0;
        const slope = side < 0 ? 0.14 : -0.06;
        let lum = 0.82 + slope - v * 0.18 + Math.sin(u * Math.PI) * 0.10 + gutter + fib;
        let c = pick(PAGE, lum, px, py, 0.4);

        // Decorative arcane rules and geometric diagram marks (no readable text!)
        if (v > 0.18 && v < 0.84 && u > 0.18 && u < 0.84) {
          if (side < 0) {
            // Left page: delicate arcane diamond sigil + golden corner brackets
            const du = (u - 0.50) * 1.1, dv = (v - 0.48) * 1.1;
            const md = Math.abs(du) + Math.abs(dv);
            if (Math.abs(md - 0.24) < 0.025 || Math.hypot(du, dv) < 0.08) c = INK_G;
            else if (Math.abs(v - 0.18) < 0.025 || Math.abs(v - 0.82) < 0.025) c = INK_P;
            else if ((v > 0.76 && v < 0.78) || (v > 0.22 && v < 0.24)) c = INK_G;
          } else {
            // Right page: glowing script-like horizontal rune bars & gold star dot
            if (v > 0.24 && v < 0.28 && u > 0.24 && u < 0.78) c = INK_G;
            else if ((Math.abs(v - 0.39) < 0.02 || Math.abs(v - 0.50) < 0.02 || Math.abs(v - 0.61) < 0.02 || Math.abs(v - 0.72) < 0.02) && u > 0.24 && u < 0.72) {
              c = INK_P;
            }
          }
        }
        setRaw(px, py, c, 1);
      }
    }
  }
  drawPage(-1);
  drawPage(1);

  // Dark crease along center book gutter
  for (let y = 92; y <= 132; y++) {
    setRaw(82, y, OL_PLUM, 1);
    setRaw(81, y, PAGE[0], 1);
  }

  // Crimson silk bookmark ribbon draping over the front spine edge
  for (let y = 96; y <= 146; y++) {
    const sway = Math.sin((y - 96) * 0.12) * 1.8;
    const mid = 82 + sway;
    const halfW = y < 126 ? 3.2 : 4.2;
    for (let dx = -halfW; dx <= halfW; dx++) {
      // Classic notched swallowtail bottom cut
      if (y > 140 && Math.abs(dx) < (y - 140) * 0.75) continue;
      const u = dx / halfW;
      const edgeTrim = Math.abs(u) > 0.72;
      setRaw(mid + dx, y, edgeTrim ? GOLD[3] : pick(RIBBON, 0.72 - u * 0.32 - (y - 96) * 0.004, mid + dx, y, 0.25), 1);
    }
  }

  // Selective outline around book
  for (let y = 72; y <= 150; y++) {
    const row = y * N;
    for (let x = 12; x <= 152; x++) {
      const i = row + x;
      if (rawMask[i]) {
        bookBuf[i] = rawBuf[i];
        continue;
      }
      let near = 0;
      for (let k = 1; k <= 2; k++) {
        const n = rawMask[i - k] || rawMask[i + k] || rawMask[i - k * N] || rawMask[i + k * N];
        if (n) { near = n; break; }
      }
      if (near) bookBuf[i] = near === 2 ? OL_GOLD : OL_PLUM;
    }
  }

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  // Draw crisp 5-point or 4-point golden magic star rising from book
  function drawMagicStar(cx, cy, rOuter, rot, isGold) {
    if (rOuter < 2) return;
    const rInner = rOuter * 0.44;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = rot + i * Math.PI / 5 - Math.PI * 0.5;
      const r = i % 2 === 0 ? rOuter : rInner;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const R = Math.ceil(rOuter + 2);
    // Thin dark outline pass
    const ol = isGold ? OL_GOLD : OL_PLUM;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (!inPoly(pts, x, y)) {
          if (inPoly(pts, x - 1, y) || inPoly(pts, x + 1, y) || inPoly(pts, x, y - 1) || inPoly(pts, x, y + 1)) {
            putPx(x, y, ol);
          }
        }
      }
    }
    // Luminous filled faceted body
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (!inPoly(pts, x, y)) continue;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / rOuter;
        if (d < 0.28) putPx(x, y, WHITE);
        else if (isGold) {
          const lum = 0.88 - dx * 0.025 - dy * 0.025 - d * 0.22;
          putPx(x, y, pick(GOLD, lum, x, y, 0.28));
        } else {
          putPx(x, y, d < 0.55 ? WHITE : CYAN_G);
        }
      }
    }
  }

  function sparkleCross(cx, cy, r, col) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.ceil(r * 0.35) ? WHITE : col;
      putPx(cx + k, cy, c);
      putPx(cx, cy + k, c);
    }
  }

  // Flipping page helper (theta goes 0 -> PI from right page to left page)
  function drawFlipPage(phase) {
    const theta = phase * Math.PI; // 0 = right, PI/2 = vertical, PI = left
    const cosT = Math.cos(theta), sinT = Math.sin(theta);
    const width = 54;
    // Draw curving arc strip from spine to lifting page edge
    for (let s = 0; s <= width; s++) {
      const u = s / width;
      const arcLift = Math.sin(u * Math.PI * 0.85) * 14 * Math.abs(cosT) + sinT * u * 36;
      const fx = 82 + cosT * s;
      const fyTop = 92 - arcLift - sinT * 6;
      const fyBot = 128 - arcLift * 0.68 - sinT * 4;
      const xInt = Math.round(fx);
      for (let y = Math.round(fyTop); y <= Math.round(fyBot); y++) {
        if (y === Math.round(fyTop) || y === Math.round(fyBot) || s === width) {
          putPx(xInt, y, OL_GOLD);
          continue;
        }
        const shade = 0.72 + cosT * 0.16 - ((y - fyTop) / Math.max(1, fyBot - fyTop)) * 0.18 + Math.sin(u * Math.PI) * 0.12;
        let c = pick(PAGE, shade, xInt, y, 0.3);
        // Subtle rune line marks on flipping leaf
        const v = (y - fyTop) / Math.max(1, fyBot - fyTop);
        if (u > 0.25 && u < 0.78 && (Math.abs(v - 0.35) < 0.03 || Math.abs(v - 0.56) < 0.03)) {
          c = INK_P;
        }
        putPx(xInt, y, c);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    out.fill(0);

    // 1) Static richly detailed open grimoire
    out.set(bookBuf);

    // 2) Graceful looping page flip (eased arc)
    const flipP = t < 0.65 ? (t / 0.65) : 0;
    if (flipP > 0.02 && flipP < 0.98) {
      const eased = flipP * flipP * (3 - 2 * flipP);
      drawFlipPage(eased);
    }

    // 3) Soft golden aura sparkles fanning up from open gutter
    const motes = [
      [56, 0.05, 5, true], [82, 0.22, 7, true], [108, 0.40, 5, true],
      [42, 0.60, 4, false], [122, 0.78, 4, false], [68, 0.52, 3, true],
      [98, 0.12, 3, false], [82, 0.72, 4, true]
    ];
    for (let k = 0; k < motes.length; k++) {
      const [bx, ph, mr, isCross] = motes[k];
      const u = (t + ph) % 1;
      const py = Math.round(92 - u * 70);
      const px = Math.round(bx + Math.sin(u * Math.PI * 2 + k) * 6);
      const r = u < 0.18 ? Math.round(mr * u / 0.18) : u > 0.80 ? Math.round(mr * (1 - u) / 0.20) : mr;
      if (isCross) sparkleCross(px, py, r, k % 2 ? GOLD[4] : CYAN_G);
      else if (r >= 2) {
        putPx(px, py, WHITE);
        putPx(px - 1, py, GOLD[4]); putPx(px + 1, py, GOLD[4]);
        putPx(px, py - 1, GOLD[4]); putPx(px, py + 1, GOLD[4]);
      }
    }

    // 4) Three main floating golden five-pointed stars emerging above the pages
    drawMagicStar(82, 44 + Math.sin(t * Math.PI * 2) * 5.0, 14.5 + Math.sin(t * Math.PI * 4) * 1.4, Math.sin(t * Math.PI * 2) * 0.22, true);
    drawMagicStar(48, 60 + Math.sin(t * Math.PI * 2 + 2.1) * 4.5, 9.8 + Math.sin(t * Math.PI * 4 + 1) * 1.0, -0.25 + Math.cos(t * Math.PI * 2) * 0.2, true);
    drawMagicStar(116, 56 + Math.sin(t * Math.PI * 2 + 4.2) * 4.5, 10.6 + Math.sin(t * Math.PI * 4 + 2) * 1.0, 0.22 + Math.sin(t * Math.PI * 2) * 0.2, true);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_magic_book_ui_hi;
},
function(){
const gui_map_compass_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_MAP = hex("#3b2514");
  const OL_BRASS = hex("#3e240c");
  const WHITE = hex("#ffffff");
  const PAPER = ["#855e36", "#ad8352", "#cfa872", "#e8c892", "#f5e0b4", "#fff4d6"].map(hex);
  const FOREST = ["#244d2d", "#37703c", "#549650", "#76b868"].map(hex);
  const RIVER = ["#285e8c", "#3f87ba", "#6bb6e6", "#a8dcff"].map(hex);
  const TRAIL = hex("#b82f35");
  const BRASS = ["#57310b", "#875013", "#ba771d", "#e3a62e", "#ffd252", "#fff0a6"].map(hex);
  const DIAL = ["#c4b89f", "#dfd5be", "#f2ecdc", "#fffdf5"].map(hex);
  const NEEDLE_R = ["#7a1626", "#bd2438", "#e8434e", "#ff848a"].map(hex);
  const NEEDLE_S = ["#59657d", "#8795ad", "#c0cce0", "#f0f5ff"].map(hex);

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  // Precompute static 3-fold world map + brass pocket compass housing
  const baseBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);
  const tmpMask = new Uint8Array(N * N);

  function flush(olCol, thick) {
    for (let y = 6; y < N - 6; y++) {
      const row = y * N;
      for (let x = 6; x < N - 6; x++) {
        const i = row + x;
        if (tmpMask[i]) { baseBuf[i] = tmpBuf[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmpMask[i - k] || tmpMask[i + k] || tmpMask[i - k * N] || tmpMask[i + k * N]) { hit = true; break; }
        }
        if (hit && !baseBuf[i]) baseBuf[i] = olCol;
        else if (hit && (tmpMask[i - 1] || tmpMask[i + 1] || tmpMask[i - N] || tmpMask[i + N])) baseBuf[i] = olCol;
      }
    }
    tmpBuf.fill(0);
    tmpMask.fill(0);
  }

  // 1) Three-fold parchment map panels (x: 17..141, y: 24..132)
  const panels = [
    { pts: [[18, 34], [58, 23], [58, 121], [18, 132]], lit: 0.12 },
    { pts: [[58, 23], [98, 34], [98, 132], [58, 121]], lit: -0.09 },
    { pts: [[98, 34], [139, 24], [139, 122], [98, 132]], lit: 0.04 }
  ];
  for (let y = 20; y <= 136; y++) {
    for (let x = 16; x <= 142; x++) {
      let pIdx = -1;
      for (let k = 0; k < 3; k++) if (inPoly(panels[k].pts, x, y)) { pIdx = k; break; }
      if (pIdx < 0) continue;
      const i = y * N + x;
      const fib = (hash(x, y) - 0.5) * 0.06;
      const fold = Math.min(Math.abs(x - 58), Math.abs(x - 98));
      const burntEdge = Math.min(Math.abs(x - 18), Math.abs(x - 139));
      let lum = 0.72 + panels[pIdx].lit - (y - 25) * 0.002 + fib;
      if (fold < 5) lum -= (5 - fold) * 0.05;
      if (burntEdge < 4) lum -= 0.18;
      let c = pick(PAPER, lum, x, y, 0.45);

      // Subtle coastline & winding blue river across panels
      const riverY = 74 + Math.sin((x - 18) * 0.075) * 14 + Math.cos(x * 0.03) * 6;
      if (Math.abs(y - riverY) < 4.5 && x > 22 && x < 134) {
        c = Math.abs(y - riverY) < 2.2 ? RIVER[2] : RIVER[0];
      }
      // Delicate pine forest clusters
      const trees = [[34, 48], [43, 55], [29, 60], [38, 102], [49, 95], [116, 46], [126, 52]];
      for (const [tx, ty] of trees) {
        const dy = y - ty, dx = x - tx;
        if (dy >= 0 && dy <= 11 && Math.abs(dx) <= dy * 0.65) {
          c = dx < 0 ? FOREST[3] : FOREST[1];
        } else if (dy >= 12 && dy <= 14 && Math.abs(dx) <= 1.2) {
          c = OL_MAP;
        }
      }
      // Crisp small mountain peaks on middle panel
      const peaks = [[76, 42], [86, 49]];
      for (const [mx, my] of peaks) {
        const dy = y - my, dx = x - mx;
        if (dy >= 0 && dy <= 12 && Math.abs(dx) <= dy * 0.85) {
          if (dy < 4) c = WHITE;
          else c = dx < 0 ? PAPER[4] : PAPER[0];
        }
      }
      // Dashed crimson route leading toward X marker
      const routeY = 92 - Math.sin((x - 24) * 0.055) * 20;
      if (x > 26 && x < 110 && Math.abs(y - routeY) < 1.5 && (Math.floor(x / 6) % 2 === 0)) {
        c = TRAIL;
      }
      // Little painted X destination mark on upper-left panel
      const xx = 34, xy = 88;
      if (Math.abs(x - xx) <= 5 && Math.abs(y - xy) <= 5) {
        if (Math.abs(Math.abs(x - xx) - Math.abs(y - xy)) <= 1.2) c = TRAIL;
      }
      tmpBuf[i] = c;
      tmpMask[i] = 1;
    }
  }
  flush(OL_MAP, 2);

  // Drop shadow of compass onto lower-right parchment map
  const ccx = 109, ccy = 105, cRad = 34;
  for (let y = ccy - cRad; y <= ccy + cRad + 8; y++) {
    for (let x = ccx - cRad; x <= ccx + cRad + 8; x++) {
      if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) continue;
      if (Math.hypot(x - (ccx - 4), y - (ccy - 5)) <= cRad && baseBuf[y * N + x]) {
        const c = baseBuf[y * N + x];
        baseBuf[y * N + x] = ((c & 0x00fcfcfc) >>> 1) | 0xff000000;
      }
    }
  }

  // 2) Top brass hanging loop ring on compass
  for (let y = 58; y <= 76; y++) {
    for (let x = ccx - 10; x <= ccx + 10; x++) {
      const d = Math.hypot(x - ccx, y - 66);
      if (d >= 5.2 && d <= 8.6) {
        const i = y * N + x;
        tmpBuf[i] = pick(BRASS, 0.72 - (x - ccx) * 0.04 - (y - 66) * 0.04, x, y, 0.28);
        tmpMask[i] = 1;
      }
    }
  }
  // Brass crown knob stem
  for (let y = 68; y <= 74; y++) {
    for (let x = ccx - 5; x <= ccx + 5; x++) {
      const i = y * N + x;
      tmpBuf[i] = pick(BRASS, 0.72 - (x - ccx) * 0.08, x, y, 0.25);
      tmpMask[i] = 1;
    }
  }

  // 3) Ornate brushed brass compass casing & ivory rose dial (no text!)
  for (let y = ccy - cRad - 1; y <= ccy + cRad + 1; y++) {
    for (let x = ccx - cRad - 1; x <= ccx + cRad + 1; x++) {
      const dx = x - ccx, dy = y - ccy;
      const r = Math.hypot(dx, dy);
      if (r > cRad) continue;
      const i = y * N + x;
      if (r >= 26.5) {
        const t = (r - 26.5) / (cRad - 26.5);
        const dir = -0.58 * (dx / r) - 0.68 * (dy / r);
        const bevel = Math.cos((t - 0.5) * Math.PI);
        let lum = 0.36 + dir * 0.36 + bevel * 0.22;
        if (t < 0.14) lum = dir > -0.2 ? 0.90 : 0.12;
        tmpBuf[i] = pick(BRASS, lum, x, y, 0.38);
      } else {
        // Ivory compass face + decorative 16-tick rose markings
        const ang = Math.atan2(dy, dx);
        const edgeShadow = r > 22.8 ? -(r - 22.8) * 0.12 : 0;
        let lum = 0.88 - (dx * 0.008 + dy * 0.010) + edgeShadow;
        let c = pick(DIAL, lum, x, y, 0.32);
        // Inner decorative ring
        if (Math.abs(r - 19.5) < 0.7) c = BRASS[2];
        // Cardinal & intercardinal tick notches (no letters!)
        const seg8 = Math.abs(((ang + Math.PI * 2) % (Math.PI / 4)) - Math.PI / 8);
        const isCard = Math.abs(Math.sin(ang * 2)) < 0.08;
        if (r > 20.5 && r < 24.5 && (isCard || seg8 > 0.34)) {
          c = isCard ? (Math.abs(dx) < 3 && dy < 0 ? NEEDLE_R[2] : OL_MAP) : BRASS[1];
        }
        // Subtle 4-point compass star background motif on dial
        const md = (Math.abs(dx) * 0.28 + Math.abs(dy)) < 16 && Math.abs(dx) < 4 ||
                   (Math.abs(dy) * 0.28 + Math.abs(dx)) < 16 && Math.abs(dy) < 4;
        if (md && r > 4 && r < 18) c = PAPER[3];
        tmpBuf[i] = c;
      }
      tmpMask[i] = 1;
    }
  }
  flush(OL_BRASS, 2);

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  function fillNeedleHalf(pts, colLit, colShd, midX, midY, nx, ny) {
    let x0 = N, x1 = 0, y0 = N, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, Math.floor(p[0])); x1 = Math.max(x1, Math.ceil(p[0]));
      y0 = Math.min(y0, Math.floor(p[1])); y1 = Math.max(y1, Math.ceil(p[1]));
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (inPoly(pts, x, y)) {
          const side = (x - midX) * nx + (y - midY) * ny;
          putPx(x, y, side >= 0 ? colLit : colShd);
        } else if (inPoly(pts, x - 1, y) || inPoly(pts, x + 1, y) || inPoly(pts, x, y - 1) || inPoly(pts, x, y + 1)) {
          putPx(x, y, OL_MAP);
        }
      }
    }
  }

  function spark(cx, cy, r, col) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.ceil(r * 0.4) ? WHITE : col;
      putPx(cx + k, cy, c);
      putPx(cx, cy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    out.set(baseBuf);

    // Subtle sheen gliding across the upper-left map fold
    const mapShine = 24 + ((f * 3.8) % 130);
    for (let y = 26; y <= 118; y++) {
      for (let x = 22; x <= 132; x++) {
        if (Math.hypot(x - ccx, y - ccy) < cRad + 2) continue;
        if (Math.abs((x + y * 0.6) - mapShine) < 2.2 && baseBuf[y * N + x] === PAPER[4]) {
          out[y * N + x] = PAPER[5];
        }
      }
    }

    // Swinging magnetic needle (North-red, South-silver)
    const ang = -0.68 + Math.sin(t * Math.PI * 2) * 0.62 + Math.sin(t * Math.PI * 4) * 0.14;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const nx = -uy, ny = ux;
    const len = 21.5, w = 5.4;

    // North red needle tip
    const tipN = [ccx + ux * len, ccy + uy * len];
    const sideL = [ccx + nx * w, ccy + ny * w];
    const sideR = [ccx - nx * w, ccy - ny * w];
    const tipS = [ccx - ux * len, ccy - uy * len];
    fillNeedleHalf([tipN, sideL, sideR], NEEDLE_R[2], NEEDLE_R[0], ccx, ccy, nx, ny);
    fillNeedleHalf([tipS, sideR, sideL], NEEDLE_S[3], NEEDLE_S[1], ccx, ccy, -nx, -ny);

    // Center brass pivot pin
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.0) continue;
        putPx(ccx + dx, ccy + dy, d > 3.0 ? OL_BRASS : dx + dy < -0.5 ? BRASS[5] : dx + dy < 1.2 ? BRASS[3] : BRASS[1]);
      }
    }

    // Subtle specular glass glint arc over lower compass face
    for (let a = 3.55; a <= 4.30; a += 0.04) {
      const gx = Math.round(ccx + Math.cos(a) * 21.5);
      const gy = Math.round(ccy + Math.sin(a) * 21.5);
      putPx(gx, gy, WHITE);
    }

    // Crisp glints on brass rim & map landmark
    if (f >= 5 && f <= 14) spark(86, 82, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][f - 5], BRASS[5]);
    if (f >= 20 && f <= 29) spark(34, 88, [0, 1, 3, 4, 5, 4, 3, 2, 1, 0][f - 20], PAPER[5]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_map_compass_hi;
},
function(){
const gui_daily_mission_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_BLUE = hex("#162140");
  const OL_STEEL = hex("#262f45");
  const OL_GOLD = hex("#59320c");
  const WHITE = hex("#ffffff");
  const BOARD = ["#152d63", "#1e428f", "#295bc2", "#3a78e6", "#60a2fc", "#9bcaff"].map(hex);
  const PAPER = ["#c2c9d9", "#dbe1ed", "#edf1f7", "#f8faff", "#ffffff"].map(hex);
  const STEEL = ["#3d4761", "#606e8c", "#8897b5", "#b2c0d9", "#dbe4f2", "#ffffff"].map(hex);
  const GOLD = ["#703f0b", "#a66414", "#db9621", "#ffca47", "#ffe680", "#fff7c7"].map(hex);
  const STAR_OFF = ["#5d6882", "#838fa8", "#adb7cc", "#d3dae8"].map(hex);
  const BAR_DONE = ["#2c63b8", "#4d8ee6", "#87c0ff"].map(hex);
  const BAR_IDLE = ["#8a97b0", "#b0bbd1", "#d4dce8"].map(hex);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  // Precompute static blue clipboard, white mission sheet, chrome clamp
  const baseBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);
  const tmpMask = new Uint8Array(N * N);

  function flush(olCol, thick) {
    for (let y = 6; y < N - 6; y++) {
      const row = y * N;
      for (let x = 6; x < N - 6; x++) {
        const i = row + x;
        if (tmpMask[i]) { baseBuf[i] = tmpBuf[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmpMask[i - k] || tmpMask[i + k] || tmpMask[i - k * N] || tmpMask[i + k * N]) { hit = true; break; }
        }
        if (hit && !baseBuf[i]) baseBuf[i] = olCol;
        else if (hit && (tmpMask[i - 1] || tmpMask[i + 1] || tmpMask[i - N] || tmpMask[i + N])) baseBuf[i] = olCol;
      }
    }
    tmpBuf.fill(0);
    tmpMask.fill(0);
  }

  // 1) Blue rigid clipboard casing with lower depth edge
  for (let y = 24; y <= 147; y++) {
    for (let x = 27; x <= 137; x++) {
      if (!inRoundRect(x, y, 28, 25, 136, 146, 12)) continue;
      const i = y * N + x;
      const grain = (hash(x, y) - 0.5) * 0.04;
      const bevelT = y < 30, bevelL = x < 33, bevelR = x > 130, bevelB = y > 139;
      let lum = 0.56 - (x - 82) / 54 * 0.22 - (y - 84) / 60 * 0.16 + grain;
      if (bevelT || bevelL) lum += 0.24;
      if (bevelR || bevelB) lum -= 0.26;
      if (y > 141) lum = 0.10; // molded bottom lip thickness
      tmpBuf[i] = pick(BOARD, lum, x, y, 0.44);
      tmpMask[i] = 1;
    }
  }
  flush(OL_BLUE, 2);

  // Drop shadow of paper onto blue clipboard
  for (let y = 39; y <= 138; y++) {
    for (let x = 39; x <= 128; x++) {
      const i = y * N + x;
      if (inRoundRect(x, y, 40, 40, 128, 137, 4) && baseBuf[i]) {
        const c = baseBuf[i];
        baseBuf[i] = ((c & 0x00fcfcfc) >>> 1) | 0xff000000;
      }
    }
  }

  // 2) Crisp mission paper sheet with subtle curled corner shadow
  for (let y = 36; y <= 134; y++) {
    for (let x = 38; x <= 125; x++) {
      if (!inRoundRect(x, y, 38, 36, 125, 134, 4)) continue;
      // Dog-ear cut at bottom right
      const cornerD = (x - 110) + (y - 119);
      if (cornerD > 16) continue;
      const i = y * N + x;
      const fib = (hash(x, y) - 0.5) * 0.03;
      let lum = 0.90 - (y - 36) / 98 * 0.20 - (x - 38) / 88 * 0.08 + fib;
      if (y < 48) lum -= 0.14; // ambient shadow under chrome clip
      if (x > 110 && y > 119 && cornerD > 10) {
        tmpBuf[i] = PAPER[1]; // tiny folded corner flap
      } else {
        tmpBuf[i] = pick(PAPER, lum, x, y, 0.34);
      }
      tmpMask[i] = 1;
    }
  }
  // Subtle divider lines between the 3 daily mission rows
  for (const ry of [72, 98]) {
    for (let x = 47; x <= 116; x++) {
      tmpBuf[ry * N + x] = PAPER[1];
    }
  }
  flush(OL_BLUE, 1);

  // 3) Machined chrome top binder clip with hanging loop and twin rivets
  // Hanging hoop
  for (let y = 13; y <= 28; y++) {
    for (let x = 68; x <= 96; x++) {
      const d = Math.hypot(x - 82, y - 22);
      if (d <= 10.5 && d >= 5.2 && y <= 24) {
        const i = y * N + x;
        tmpBuf[i] = pick(STEEL, 0.72 - (x - 82) * 0.04, x, y, 0.28);
        tmpMask[i] = 1;
      }
    }
  }
  // Horizontal clamp plate
  for (let y = 21; y <= 41; y++) {
    for (let x = 57; x <= 107; x++) {
      if (!inRoundRect(x, y, 57, 21, 107, 41, 5)) continue;
      const i = y * N + x;
      const v = (y - 21) / 20;
      const brush = Math.sin(x * 1.1) * 0.03;
      let lum = 0.85 - Math.abs(v - 0.36) * 0.90 + brush;
      if (v > 0.75) lum = 0.22;
      if (y === 22) lum = 0.98;
      tmpBuf[i] = pick(STEEL, lum, x, y, 0.32);
      tmpMask[i] = 1;
    }
  }
  // Twin dome brass-silver rivets
  for (const rx of [65, 99]) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 2.8) continue;
      tmpBuf[(31 + dy) * N + (rx + dx)] = dx + dy < 0 ? WHITE : STEEL[1];
    }
  }
  flush(OL_STEEL, 2);

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  function drawStar(cx, cy, rOuter, litAmount) {
    const rInner = rOuter * 0.44;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 - Math.PI * 0.5;
      const r = i % 2 === 0 ? rOuter : rInner;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const R = Math.ceil(rOuter + 2);
    const ol = litAmount > 0.45 ? OL_GOLD : OL_STEEL;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (inPoly(pts, x, y)) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy) / rOuter;
          const ramp = litAmount > 0.45 ? GOLD : STAR_OFF;
          let lum = 0.78 - dx * 0.025 - dy * 0.025 - d * 0.25 + (litAmount > 0.8 ? 0.25 : 0);
          putPx(x, y, lum > 0.94 && litAmount > 0.5 ? WHITE : pick(ramp, lum, x, y, 0.3));
        } else if (inPoly(pts, x - 1, y) || inPoly(pts, x + 1, y) || inPoly(pts, x, y - 1) || inPoly(pts, x, y + 1)) {
          putPx(x, y, ol);
        }
      }
    }
  }

  function spark(cx, cy, r, col) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.ceil(r * 0.38) ? WHITE : col;
      putPx(cx + k, cy, c);
      putPx(cx, cy + k, c);
    }
  }

  const rowYs = [59, 85, 111];
  const barWidths = [41, 36, 44];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const bob = Math.round(Math.sin(f / TOTAL * Math.PI * 2) * 1.2);
    out.fill(0);

    // Blit static clipboard with tiny breathing bob
    for (let y = 10; y < N - 6; y++) {
      const sy = y - bob;
      if (sy < 8 || sy >= N - 8) continue;
      const srcRow = sy * N, dstRow = y * N;
      for (let x = 20; x < N - 20; x++) {
        const c = baseBuf[srcRow + x];
        if (c) out[dstRow + x] = c;
      }
    }

    // Sequential daily mission star light-up: 1 -> 2 -> 3 -> full hold -> reset
    const phaseF = (f + 8) % TOTAL;
    for (let r = 0; r < 3; r++) {
      const onAt = 3 + r * 8;
      const ry = rowYs[r] + bob;
      let lit = 0;
      let pop = 0;
      if (phaseF >= onAt && phaseF < 31) {
        lit = 1;
        const dt = phaseF - onAt;
        if (dt < 6) pop = Math.sin(dt / 6 * Math.PI) * 2.2;
      } else if (phaseF >= 31) {
        lit = (36 - phaseF) / 5;
      }

      // Row task bars (no text!)
      const barRamp = lit > 0.5 ? BAR_DONE : BAR_IDLE;
      const bw = barWidths[r];
      for (let y = ry - 6; y <= ry - 1; y++) {
        for (let x = 74; x <= 74 + bw; x++) {
          const edge = x === 74 || x === 74 + bw || y === ry - 6 || y === ry - 1;
          putPx(x, y, edge ? barRamp[0] : y === ry - 5 ? barRamp[2] : barRamp[1]);
        }
      }
      for (let y = ry + 3; y <= ry + 6; y++) {
        for (let x = 74; x <= 74 + bw - 10; x++) {
          putPx(x, y, y === ry + 3 ? BAR_IDLE[2] : BAR_IDLE[1]);
        }
      }

      // Glowing star checkmark with bounce pulse
      drawStar(56, ry, 10.2 + pop, lit);

      // Flash sparkle on activation beat
      if (phaseF >= onAt && phaseF <= onAt + 6) {
        spark(65, ry - 8, [1, 3, 5, 4, 2, 1, 0][phaseF - onAt], GOLD[5]);
      }
    }

    // Subtle celebration shimmer across top chrome clip when all 3 missions shine
    if (phaseF >= 20 && phaseF <= 28) {
      const sx = 60 + (phaseF - 20) * 5.2;
      for (let y = 22; y <= 38; y++) {
        const px = Math.round(sx + (y - 22) * 0.35);
        if (px >= 58 && px <= 105) putPx(px, y + bob, WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_daily_mission_hi;
},
function(){
const gui_event_banner_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_RED = hex("#38101c");
  const OL_DARK = hex("#1d1e33");
  const OL_GOLD = hex("#59320a");
  const WHITE = hex("#ffffff");
  const RED = ["#591022", "#87182c", "#ba2233", "#e33844", "#ff666b", "#ffaaad"].map(hex);
  const CREAM = ["#9e9896", "#c4bebc", "#e3deda", "#f5f2ed", "#ffffff"].map(hex);
  const GRIP = ["#242a40", "#3a435e", "#546080", "#7684a6", "#a2b0cf"].map(hex);
  const GOLD = ["#703f0b", "#a66414", "#de9922", "#ffcf4a", "#ffeb8a", "#fff9d1"].map(hex);
  const CONFETTI = ["#ff5c8a", "#48c6ff", "#5ce68a", "#ffd447", "#ff9b4a", "#c48aff"].map(hex);

  // Precompute angled megaphone sprite pointing upper-right (mouth at ~100, 66)
  const megaBuf = new Uint32Array(N * N);
  const megaRaw = new Uint32Array(N * N);
  const megaMask = new Uint8Array(N * N);

  const ox = 66, oy = 88;
  const ang = -0.52; // tilted upward right
  const ax = Math.cos(ang), ay = Math.sin(ang);
  const nx = -ay, ny = ax;

  // Build handle grip behind cone
  for (let y = 78; y <= 144; y++) {
    for (let x = 22; x <= 86; x++) {
      const dx = x - ox, dy = y - oy;
      const u = dx * ax + dy * ay;
      const v = dx * nx + dy * ny;
      // Ergonomic grip angled down
      const gu = u * 0.90 - v * 0.42;
      const gv = u * 0.42 + v * 0.90;
      if (gu >= -18 && gu <= -2 && gv >= 10 && gv <= 46) {
        const across = (gu + 10) / 8;
        const rib = Math.sin(gv * 1.1) * 0.14;
        const nz = Math.sqrt(Math.max(0, 1 - across * across));
        const lum = 0.28 + 0.62 * Math.max(0, -0.5 * across + 0.78 * nz) + rib;
        const i = y * N + x;
        megaRaw[i] = pick(GRIP, lum, x, y, 0.35);
        megaMask[i] = 2;
      }
      // Small red trigger button beneath barrel
      if (u >= -10 && u <= -2 && v >= 13 && v <= 20) {
        const i = y * N + x;
        megaRaw[i] = v < 16 ? RED[4] : RED[2];
        megaMask[i] = 1;
      }
    }
  }

  // Build red flared cone barrel + cream collar + rear cap + white horn mouth
  for (let y = 20; y <= 132; y++) {
    for (let x = 14; x <= 122; x++) {
      const dx = x - ox, dy = y - oy;
      const u = dx * ax + dy * ay; // -38 (back) to +38 (mouth front)
      const v = dx * nx + dy * ny; // perpendicular width
      const i = y * N + x;

      // Rear dome cap
      if (u >= -44 && u < -32) {
        const t = (u + 32) / -12;
        const r = 13.5 * Math.sqrt(Math.max(0, 1 - t * t));
        if (Math.abs(v) <= r) {
          const nv = v / Math.max(r, 1);
          const lum = 0.34 + 0.56 * Math.max(0, -0.58 * nv + 0.68 * Math.sqrt(Math.max(0, 1 - nv * nv)));
          megaRaw[i] = pick(GRIP, lum, x, y, 0.35);
          megaMask[i] = 2;
          continue;
        }
      }

      // Flaring main cone body
      if (u >= -33 && u <= 38) {
        const t = (u + 33) / 71; // 0 rear -> 1 front lip
        const halfW = 12.2 + Math.pow(t, 1.25) * 26.5;
        if (Math.abs(v) <= halfW) {
          const nv = v / halfW;
          const nz = Math.sqrt(Math.max(0, 1 - nv * nv));
          const micro = (hash(x, y) - 0.5) * 0.03;
          let lum = 0.28 + 0.64 * Math.max(0, -0.58 * nv + 0.72 * nz) + micro;
          if (nv < -0.25 && nv > -0.62) lum += 0.24; // glossy red highlight band
          if (nv > 0.65) lum += 0.10; // warm bounce underside
          // White decorative stripes near back and mid cone
          if (t < 0.22 || (t > 0.88 && t <= 1.0)) {
            megaRaw[i] = pick(CREAM, lum + 0.12, x, y, 0.35);
          } else {
            megaRaw[i] = pick(RED, lum, x, y, 0.44);
          }
          megaMask[i] = 1;
        }
      }
    }
  }

  // Hollow dark elliptical mouth opening facing upper-right + inner metallic speaker dome
  const mx = ox + ax * 36.5, my = oy + ay * 36.5;
  for (let y = 20; y <= 116; y++) {
    for (let x = 70; x <= 128; x++) {
      const dx = x - mx, dy = y - my;
      const u = dx * ax + dy * ay;
      const v = dx * nx + dy * ny;
      const e = (u / 13.5) * (u / 13.5) + (v / 37.5) * (v / 37.5);
      if (e <= 1.0) {
        const i = y * N + x;
        if (e > 0.72) {
          // Thick white rolled rim lip
          const nv = v / 37.5;
          megaRaw[i] = pick(CREAM, 0.82 - nv * 0.38, x, y, 0.28);
          megaMask[i] = 1;
        } else {
          // Deep shaded horn cavity
          const innerD = Math.hypot(u / 8, v / 12);
          if (innerD < 1.0) {
            megaRaw[i] = pick(RED, 0.62 - innerD * 0.45, x, y, 0.25);
          } else {
            megaRaw[i] = OL_RED;
          }
          megaMask[i] = 1;
        }
      }
    }
  }

  // Selective outline around megaphone
  for (let y = 16; y <= 148; y++) {
    const row = y * N;
    for (let x = 10; x <= 132; x++) {
      const i = row + x;
      if (megaMask[i]) { megaBuf[i] = megaRaw[i]; continue; }
      let near = 0;
      for (let k = 1; k <= 2; k++) {
        const n = megaMask[i - k] || megaMask[i + k] || megaMask[i - k * N] || megaMask[i + k * N];
        if (n) { near = n; break; }
      }
      if (near) megaBuf[i] = near === 2 ? OL_DARK : OL_RED;
    }
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  function drawStar(cx, cy, rOuter, rot) {
    if (rOuter < 2.5) return;
    const rInner = rOuter * 0.44;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = rot + i * Math.PI / 5 - Math.PI * 0.5;
      const r = i % 2 === 0 ? rOuter : rInner;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const R = Math.ceil(rOuter + 2);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (inPoly(pts, x, y)) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy) / rOuter;
          const lum = 0.88 - dx * 0.025 - dy * 0.025 - d * 0.24;
          putPx(x, y, d < 0.28 ? WHITE : pick(GOLD, lum, x, y, 0.28));
        } else if (inPoly(pts, x - 1, y) || inPoly(pts, x + 1, y) || inPoly(pts, x, y - 1) || inPoly(pts, x, y + 1)) {
          putPx(x, y, OL_GOLD);
        }
      }
    }
  }

  function drawRibbon(cx, cy, len, wid, ang, col) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pts = [
      [cx - ca * len - sa * wid, cy - sa * len + ca * wid],
      [cx + ca * len - sa * wid, cy + sa * len + ca * wid],
      [cx + ca * len + sa * wid, cy + sa * len - ca * wid],
      [cx - ca * len + sa * wid, cy - sa * len - ca * wid]
    ];
    let x0 = N, x1 = 0, y0 = N, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, Math.floor(p[0])); x1 = Math.max(x1, Math.ceil(p[0]));
      y0 = Math.min(y0, Math.floor(p[1])); y1 = Math.max(y1, Math.ceil(p[1]));
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (inPoly(pts, x, y)) putPx(x, y, col);
        else if (inPoly(pts, x - 1, y) || inPoly(pts, x + 1, y) || inPoly(pts, x, y - 1) || inPoly(pts, x, y + 1)) putPx(x, y, OL_DARK);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    // Playful shout recoil bounce (two bursts per loop)
    const pulse = Math.pow(Math.abs(Math.sin(t * Math.PI * 2)), 2);
    const sc = 1.0 + pulse * 0.045;
    const rx = Math.round(-pulse * 3.0);
    const ry = Math.round(pulse * 1.8);
    out.fill(0);

    // 1) Render megaphone scaled slightly from handle anchor
    const inv = 1 / sc;
    for (let y = 14; y < N - 10; y++) {
      const sy = Math.round((y - oy - ry) * inv + oy);
      if (sy < 14 || sy >= N - 10) continue;
      const srcRow = sy * N, dstRow = y * N;
      for (let x = 10; x < N - 24; x++) {
        const sx = Math.round((x - ox - rx) * inv + ox);
        if (sx < 10 || sx >= N - 24) continue;
        const c = megaBuf[srcRow + sx];
        if (c) out[dstRow + x] = c;
      }
    }

    // 2) Punchy animated golden shout arcs right at mouth
    for (let k = 0; k < 2; k++) {
      const u = (t * 2 + k * 0.5) % 1;
      const rad = 18 + u * 22;
      if (u > 0.85) continue;
      for (let a = -0.95; a <= 0.15; a += 0.05) {
        const sx = Math.round(mx + Math.cos(a) * rad);
        const sy = Math.round(my + Math.sin(a) * rad);
        putPx(sx, sy, u < 0.5 ? WHITE : GOLD[3]);
        putPx(sx + 1, sy, GOLD[4]);
      }
    }

    // 3) Bursting golden stars flying out of the horn
    const stars = [
      [112, 34, 0.0, 12, 0.8],
      [134, 52, 0.25, 10, -0.7],
      [126, 80, 0.55, 8.5, 1.1],
      [96, 22, 0.72, 7.5, -1.0]
    ];
    for (let i = 0; i < stars.length; i++) {
      const [bx, by, ph, sz, spin] = stars[i];
      const u = (t + ph) % 1;
      const hop = Math.sin(u * Math.PI) * 9;
      const sx = bx + Math.sin(u * Math.PI * 2 + i) * 5;
      const sy = by - hop + u * 4;
      const scR = sz * (0.76 + 0.30 * Math.sin(u * Math.PI));
      drawStar(sx, sy, scR, u * Math.PI * 2 * spin);
    }

    // 4) Colorful tumbling confetti strips
    const strips = [
      [104, 24, 0.0, 0], [122, 30, 0.15, 1], [142, 40, 0.32, 2],
      [142, 68, 0.48, 3], [136, 94, 0.64, 4], [116, 48, 0.80, 5],
      [100, 40, 0.22, 3], [130, 62, 0.70, 0]
    ];
    for (let i = 0; i < strips.length; i++) {
      const [bx, by, ph, ci] = strips[i];
      const u = (t + ph) % 1;
      const cx = bx + Math.sin(u * Math.PI * 2 + i) * 6;
      const cy = by + Math.cos(u * Math.PI * 2 + i * 1.4) * 5;
      drawRibbon(cx, cy, 4.8, 2.2, u * Math.PI * 2 + i, CONFETTI[ci]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_event_banner_hi;
}
]);
