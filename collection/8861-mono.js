window.pixelBatch("8861-mono",[
function(){
const mon_ghost_lantern_mono = (() => {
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
  const buf = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && xi < S - 3 && yi > 2 && yi < S - 3) buf[yi * S + xi] = c;
  }

  function commitLayer(edgeR, edgeCol = 1) {
    const r = Math.ceil(edgeR);
    const r2 = edgeR * edgeR + 0.25;
    const hit = [];
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        if (mask[row + x]) hit.push(row + x);
      }
    }
    if (edgeR > 0) {
      for (let k = 0; k < hit.length; k++) {
        const idx = hit[k];
        const x = idx % S, y = (idx / S) | 0;
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - S] && mask[idx + S]) continue;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx > 2 && nx < S - 3 && ny > 2 && ny < S - 3 && !mask[ny * S + nx]) {
              buf[ny * S + nx] = edgeCol;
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

  function mPut(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 3 && xi < S - 4 && yi > 3 && yi < S - 4) mask[yi * S + xi] = c;
  }

  function mEllipse(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = fn(x, y, u, v);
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
          const c = fn(x, y, (x - x0) / w, (y - y0) / h);
          if (c) mask[y * S + x] = c;
        }
      }
    }
  }

  function mThickLine(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    const rr = Math.ceil(r);
    const r2 = r * r + 0.2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + dx * t, py = y0 + dy * t;
      for (let oy = -rr; oy <= rr; oy++) {
        for (let ox = -rr; ox <= rr; ox++) {
          if (ox * ox + oy * oy <= r2) {
            const c = typeof fn === 'function' ? fn(px + ox, py + oy, t, ox, oy) : fn;
            if (c) mPut(px + ox, py + oy, c);
          }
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
    put(ix, iy - ir - 2, 1); put(ix, iy + ir - 2, 1);
    put(ix, iy + ir + 2, 1);
    for (let d = -ir; d <= ir; d++) {
      put(ix + d, iy, 2); put(ix, iy + d, 2);
    }
    if (ir >= 4) {
      put(ix - 1, iy - 1, 2); put(ix + 1, iy - 1, 2);
      put(ix - 1, iy + 1, 2); put(ix + 1, iy + 1, 2);
    }
  }

  function renderLanternBody(dy) {
    const cx = 78, cy = 73 + dy;

    // Top wire bail arch
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.02) {
      const wx = cx + Math.cos(a) * 19;
      const wy = 31 + dy + Math.sin(a) * 12;
      mThickLine(wx, wy, wx, wy, 2.0, (x, y) => {
        const ang = Math.atan2(y - (31 + dy), x - cx);
        return ang > -2.5 && ang < -1.85 ? 2 : 1;
      });
    }
    commitLayer(1.6, 1);

    // Top hanger knob + ring
    mEllipse(cx, 20 + dy, 4.5, 4.5, (x, y, u, v) => (u < 0.1 && v < 0.1 ? 2 : 1));
    commitLayer(1.5, 1);

    // Bottom hanging tassel cord & flared skirt (behind base lip)
    const swing = Math.round(dy * 0.45);
    mThickLine(cx, 114 + dy, cx + swing, 126 + dy, 2.0, 1);
    for (let k = 0; k < 5; k++) {
      const ang = -0.36 + k * 0.18;
      const tx = cx + swing + Math.sin(ang) * 14;
      const ty = 136 + dy + Math.cos(ang) * 3;
      mThickLine(cx + swing, 123 + dy, tx, ty, 2.2, (x, y, t) => {
        if (t < 0.25) return 2;
        if (k === 1 || k === 2) return bayer(x, y) < 0.35 + t * 0.35 ? 1 : 2;
        return bayer(x, y) < 0.65 + t * 0.25 ? 1 : 2;
      });
    }
    commitLayer(1.6, 1);

    // Main oval white washi paper body
    const rx = 47, ry = 41;
    mEllipse(cx, cy, rx, ry, (x, y, u, v) => {
      // Mouth opening curve across middle (gently smiling upper & wide lower arc)
      const normX = u;
      if (Math.abs(normX) < 0.87) {
        const span = 1 - Math.pow(normX / 0.87, 2);
        const topLip = cy - 1 + span * 10 - (1 - span) * 1;
        const botLip = cy + 6 + span * 20;
        if (y > topLip && y < botLip) {
          // Dark cavernous inside mouth
          const depth = (y - topLip) / (botLip - topLip);
          if (depth < 0.14 || Math.abs(normX) > 0.78) return 1;
          if (depth > 0.86) return bayer(x, y) < 0.82 ? 1 : 2;
          // Subtle rib striations in far dark interior
          if (y % 6 === 0 && depth > 0.28 && depth < 0.78 && Math.abs(u) < 0.6) {
            return bayer(x, y) < 0.78 ? 1 : 2;
          }
          return 1;
        }
      }
      // Subtle spherical curved paper shading (stronger on right & lower rim)
      const shade = clamp(
        0.16 * (u + 0.5) +
        0.26 * Math.max(0, v + 0.1) +
        0.48 * Math.max(0, u * u + v * v - 0.52),
        0, 0.82
      );
      // Horizontal bamboo lantern ribs curving along sphere
      const ribPhase = Math.sin(((y - cy) / ry) * Math.PI * 5.0 + (u * u) * 1.1);
      const isRib = Math.abs(ribPhase) > 0.91 && Math.abs(v) < 0.92;
      const isRibShadow = Math.sin(((y - 2 - cy) / ry) * Math.PI * 5.0 + (u * u) * 1.1) > 0.92;
      if (isRib) return bayer(x, y) < 0.78 + shade * 0.2 ? 1 : 2;
      if (isRibShadow) return bayer(x, y) < shade + 0.24 ? 1 : 2;
      // Crisp bright highlight on top-left paper
      if (u < -0.25 && v < -0.35 && u * u + v * v < 0.55) return 2;
      // Delicate woodcut horizontal stroke clusters on right shadow side
      if (u > 0.48 && (y & 3) === 0 && bayer(x, y) < shade + 0.25) return 1;
      return bayer(x, y) < shade ? 1 : 2;
    });

    // Crisp rim outline around mouth opening & jagged paper lip thickness
    for (let x = cx - 41; x <= cx + 41; x++) {
      const u = (x - cx) / rx;
      if (Math.abs(u) >= 0.87) continue;
      const span = 1 - Math.pow(u / 0.87, 2);
      const topLip = cy - 1 + span * 10 - (1 - span) * 1;
      const botLip = cy + 6 + span * 20;
      mPut(x, topLip - 1, 1); mPut(x, topLip, 1);
      mPut(x, topLip - 2, 2);
      mPut(x, botLip, 1); mPut(x, botLip + 1, 1);
      if (Math.abs(u) < 0.78) mPut(x, botLip + 2, 2);
      // Small torn paper teeth notches along top rim
      if (Math.abs(u) < 0.65 && Math.abs((x - cx) % 14) < 2) {
        mPut(x, topLip + 1, 2);
        mPut(x, topLip + 2, 1);
      }
    }
    commitLayer(2.8, 1);

    // Top wooden lacquer collar & rim cap
    mRect(cx - 26, 29 + dy, 52, 8, 3, (x, y, u, v) => {
      if (v < 0.28 && u > 0.08 && u < 0.72) return 2;
      if (v > 0.78) return 1;
      if ((x + y) % 5 === 0 && u > 0.55) return 1;
      return bayer(x, y) < 0.26 + u * 0.48 + v * 0.22 ? 1 : 2;
    });
    commitLayer(2.2, 1);
    mRect(cx - 21, 25 + dy, 42, 5, 2, (x, y, u, v) => (v < 0.45 && u < 0.7 ? 2 : 1));
    commitLayer(1.8, 1);

    // Bottom wooden base collar
    mRect(cx - 24, 108 + dy, 48, 8, 3, (x, y, u, v) => {
      if (v < 0.26 && u > 0.08 && u < 0.68) return 2;
      if (v > 0.72) return 1;
      return bayer(x, y) < 0.34 + u * 0.46 + v * 0.22 ? 1 : 2;
    });
    commitLayer(2.2, 1);
  }

  function renderEye(dy, lookX, lookY, blink) {
    const cx = 78, cy = 53 + dy;
    if (blink) {
      // Cheeky winking closed eye arc
      for (let t = -1; t <= 1; t += 0.03) {
        const ex = cx + t * 14;
        const ey = cy + 2 - (1 - t * t) * 5;
        mThickLine(ex, ey, ex, ey, 2.2, 1);
      }
      commitLayer(0, 1);
      return;
    }
    // Outer expressive eye socket frame
    mEllipse(cx, cy, 15.5, 14.5, (x, y, u, v) => {
      // Crisp eyelid upper crease
      if (v < -0.78) return 1;
      // Inner subtle shading along top-right of white sclera
      const sh = clamp((u * 0.15 - v * 0.25) * 0.4 + Math.max(0, u * u + v * v - 0.68) * 0.55, 0, 0.5);
      return bayer(x, y) < sh ? 1 : 2;
    });
    commitLayer(2.8, 1);

    // Pupil glancing playfully
    const px = cx + lookX, py = cy + lookY;
    mEllipse(px, py, 7.2, 7.6, (x, y, u, v) => {
      // Crisp bright star-like catchlights inside dark pupil
      const d1 = Math.hypot(x - (px - 2.6), y - (py - 2.8));
      const d2 = Math.hypot(x - (px + 2.8), y - (py + 2.5));
      if (d1 < 2.7) return 2;
      if (d2 < 1.3) return 2;
      return 1;
    });
    commitLayer(0.9, 1);

    // Cute raised eyebrow flicks
    mThickLine(cx - 17, cy - 11, cx - 9, cy - 16, 1.3, 1);
    mThickLine(cx + 9, cy - 16, cx + 17, cy - 11, 1.3, 1);
    commitLayer(0, 1);
  }

  function renderTongue(dy, phase) {
    const cx = 78;
    const baseY = 77 + dy;
    const sway1 = Math.sin(phase) * 9;
    const sway2 = Math.cos(phase * 1.0 - 0.5) * 14;
    const len = 34 + Math.sin(phase * 2) * 3;
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const tx = cx + sway1 * t * t + sway2 * Math.pow(t, 2.7) * 0.48;
      const ty = baseY + t * len;
      // Taper smoothly toward rounded tongue tip
      const w = 10.5 * (1 - 0.25 * t) * Math.sqrt(Math.max(0.08, 1 - Math.pow(Math.max(0, t - 0.62) / 0.38, 2)));
      const x0 = Math.floor(tx - w), x1 = Math.ceil(tx + w);
      for (let x = x0; x <= x1; x++) {
        const u = (x - tx) / w;
        if (Math.abs(u) > 1) continue;
        const y = Math.round(ty);
        if (y < 4 || y >= S - 4 || x < 4 || x >= S - 4) continue;
        // Center furrow line running down upper half of tongue
        if (Math.abs(u) < 0.14 && t < 0.72) {
          mask[y * S + x] = 1;
        } else if (u < -0.22 && u > -0.64 && t > 0.16 && t < 0.76) {
          // Glossy wet highlight band along left curve
          mask[y * S + x] = bayer(x, y) < 0.15 + Math.abs(u + 0.42) * 0.4 ? 1 : 2;
        } else {
          // Rich stippled/hatched fleshy midtone
          const shade = 0.46 + 0.28 * Math.max(0, u) + 0.18 * (1 - t);
          const hatch = ((x - y) % 4 === 0 && u > 0.05) ? 0.22 : 0;
          mask[y * S + x] = bayer(x, y) < shade + hatch ? 1 : 2;
        }
      }
    }
    commitLayer(2.4, 1);
  }

  function renderWisps(t) {
    // Tiny spirit embers/sparkles orbiting gracefully around lantern
    const sp1 = (t) % 48;
    const p1 = sp1 < 12 ? Math.sin((sp1 / 12) * Math.PI) : 0;
    if (p1 > 0.2) starSpark(24, 52 + Math.sin(t * 0.13) * 6, Math.round(2 + p1 * 5));

    const sp2 = (t + 22) % 48;
    const p2 = sp2 < 12 ? Math.sin((sp2 / 12) * Math.PI) : 0;
    if (p2 > 0.2) starSpark(131, 90 + Math.cos(t * 0.13) * 5, Math.round(2 + p2 * 4));

    // Tiny floating spirit dot wisps
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 24) % 48) / 48;
      const wx = (k === 0 ? 31 : 125) + Math.sin(p * Math.PI * 2) * 4;
      const wy = 114 - p * 68;
      const r = Math.sin(p * Math.PI) * 3.0;
      if (r >= 1.1) {
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) put(wx + dx, wy + dy, 2);
            else if (d <= r + 1.4) put(wx + dx, wy + dy, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 4.5);
    const lookX = Math.sin(ph) * 3.2;
    const lookY = Math.cos(ph * 2) * 1.4;
    const blink = f === 33 || f === 34;

    buf.fill(0);
    renderLanternBody(dy);
    renderEye(dy, lookX, lookY, blink);
    renderTongue(dy, ph);
    renderWisps(f);

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_ghost_lantern_mono;
},
function(){
const mon_crystal_crab_mono = (() => {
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

  function mPoly(pts, fn) {
    let ya = S, yb = 0;
    for (let i = 0; i < pts.length; i++) {
      const py = pts[i][1];
      if (py < ya) ya = py; if (py > yb) yb = py;
    }
    ya = Math.max(4, Math.floor(ya)); yb = Math.min(S - 5, Math.ceil(yb));
    const xs = [];
    const n = pts.length;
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

  function mLine(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.1));
    const rr = Math.ceil(r), r2 = r * r + 0.2;
    for (let i = 0; i <= steps; i++) {
      const px = x0 + dx * (i / steps), py = y0 + dy * (i / steps);
      for (let oy = -rr; oy <= rr; oy++) {
        const yi = Math.round(py + oy);
        if (yi <= 3 || yi >= S - 4) continue;
        for (let ox = -rr; ox <= rr; ox++) {
          if (ox * ox + oy * oy <= r2) {
            const xi = Math.round(px + ox);
            if (xi > 3 && xi < S - 4) mark(xi, yi, c);
          }
        }
      }
    }
  }

  function crystalSpire(bx, by, len, halfW, tilt) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pt = (u, v) => [bx + u * ca - v * sa, by + u * sa + v * ca];
    const tip = pt(0, -len);
    const shL = pt(-halfW, -len * 0.66);
    const shR = pt(halfW, -len * 0.66);
    const baseL = pt(-halfW * 0.88, 0);
    const baseR = pt(halfW * 0.88, 0);
    const ridgeTop = pt(-halfW * 0.14, -len * 0.69);
    const ridgeBot = pt(-halfW * 0.10, 0);

    mPoly([tip, shL, baseL, ridgeBot, ridgeTop], (x, y) => (bayer(x, y) < 0.08 ? 1 : 2));
    mPoly([tip, ridgeTop, ridgeBot, baseR, shR], (x, y) => {
      if (((x + y) & 3) === 0) return 1;
      const d = (x - bx) * ca + (y - by) * sa;
      return bayer(x, y) < clamp(0.68 - Math.abs(d) * 0.008, 0.3, 0.78) ? 1 : 2;
    });
    mPoly([tip, shL, ridgeTop], 2);
    mLine(tip[0], tip[1], ridgeTop[0], ridgeTop[1], 0.9, 1);
    mLine(ridgeTop[0], ridgeTop[1], ridgeBot[0], ridgeBot[1], 0.9, 1);
    mLine(shL[0], shL[1], ridgeTop[0], ridgeTop[1], 0.8, 1);
    mLine(shR[0], shR[1], ridgeTop[0], ridgeTop[1], 0.8, 1);
    commit(2.3, 1);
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

  function drawLeg(hipX, hipY, kneeX, kneeY, footX, footY, side) {
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      mEllipse(hipX + (kneeX - hipX) * t, hipY + (kneeY - hipY) * t, 4.8, 4.6, (x, y, u, v) => {
        return (v > 0.2 || u * side > 0.4) ? (bayer(x, y) < 0.72 ? 1 : 2) : 2;
      });
    }
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const r = 4.2 * (1 - t * 0.7);
      mEllipse(kneeX + (footX - kneeX) * t, kneeY + (footY - kneeY) * t, r, r, (x, y, u) => {
        return (t > 0.55 || u * side > 0) ? (bayer(x, y) < 0.7 ? 1 : 2) : 2;
      });
    }
    commit(2.0, 1);
  }

  function drawPincer(cx, cy, side, openAng) {
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const ax = (78 + side * 24) * (1 - t) + cx * t;
      const ay = (cy + 14) * (1 - t) + (cy + 8) * t;
      mEllipse(ax, ay, 5.2, 4.8, (x, y, u, v) => (bayer(x, y) < 0.25 + Math.max(0, v) * 0.52 ? 1 : 2));
    }
    commit(2.1, 1);

    const jAng = openAng * 0.4;
    mPoly([
      [cx - side * 4, cy + 10],
      [cx + side * 12, cy + 9 + jAng * 5],
      [cx + side * 19, cy + 1 + jAng * 10],
      [cx + side * 10, cy - 1 + jAng * 8],
      [cx + side * 3, cy + 3]
    ], (x, y) => (bayer(x, y) < clamp(0.45 + (y - cy) * 0.03, 0.28, 0.86) ? 1 : 2));
    commit(2.1, 1);

    const ca = Math.cos(openAng * side * -1), sa = Math.sin(openAng * side * -1);
    const pivotX = cx - side * 4, pivotY = cy + 2;
    const rot = (lx, ly) => [pivotX + lx * ca - ly * sa, pivotY + lx * sa + ly * ca];
    const outer = [];
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 1.15 - Math.PI * 0.25;
      outer.push(rot(side * (5 + Math.cos(a) * 15), -11 + Math.sin(a) * 13));
    }
    outer.push(rot(side * 2, 1));
    outer.push(rot(side * -5, -4));
    mPoly(outer, (x, y) => {
      const relY = y - (cy - 9);
      const relX = (x - cx) * side;
      if (relY < -4 && relX < 8) return 2;
      const sh = clamp(0.18 + (relY + 5) * 0.035 + Math.max(0, relX) * 0.02, 0.05, 0.78);
      if ((x - y) % 5 === 0 && relY > 0) return 1;
      return bayer(x, y) < sh ? 1 : 2;
    });
    const h0 = rot(side * -1, -16), h1 = rot(side * 7, -18);
    mLine(h0[0], h0[1], h1[0], h1[1], 0.9, 2);
    commit(2.2, 1);
  }

  // Pre-bake static crystal cluster + carapace once for blazing fast per-frame animation
  buf.fill(0);
  crystalSpire(46, 68, 33, 10, -0.54);
  crystalSpire(110, 68, 31, 10, 0.52);
  crystalSpire(61, 66, 39, 11.5, -0.22);
  crystalSpire(95, 66, 37, 11.0, 0.26);
  crystalSpire(78, 65, 45, 13.5, -0.02);

  mEllipse(78, 92, 34, 23, (x, y, u, v) => {
    if (v > 0.35) return bayer(x, y) < clamp(0.42 + v * 0.45 + Math.abs(u) * 0.22, 0.35, 0.9) ? 1 : 2;
    const domeShade = clamp(0.18 + Math.max(0, v + 0.1) * 0.35 + Math.max(0, u * u + v * v - 0.46) * 0.65 + u * 0.12, 0.02, 0.78);
    if (Math.abs(v + 0.36) < 0.08 && Math.abs(u) < 0.68) return 2;
    if (Math.abs(v - 0.32) < 0.05 && Math.abs(u) < 0.76) return 1;
    if (((x * 3 + y * 5) & 31) === 0 && v < 0.2 && Math.abs(u) < 0.7) return 1;
    return bayer(x, y) < domeShade ? 1 : 2;
  });
  mPoly([[50, 72], [67, 65], [78, 69], [89, 65], [106, 72], [100, 78], [56, 78]], (x, y) => (y < 71 ? 2 : bayer(x, y) < 0.42 ? 1 : 2));
  commit(2.4, 1);

  for (const ex of [65, 91]) {
    mEllipse(ex, 85, 5.8, 6.5, 1);
    commit(0.9, 2);
    put(ex - 2, 82, 2); put(ex - 1, 82, 2);
    put(ex - 2, 83, 2); put(ex - 1, 83, 2);
    put(ex + 2, 87, 2);
  }
  mLine(73, 96, 78, 98, 1.0, 1);
  mLine(78, 98, 83, 96, 1.0, 1);
  commit(0, 1);

  const torsoIdxList = [];
  const torsoColList = [];
  for (let i = 0; i < N; i++) if (buf[i]) { torsoIdxList.push(i); torsoColList.push(buf[i]); }
  const torsoIdx = Int32Array.from(torsoIdxList);
  const torsoCol = Uint8Array.from(torsoColList);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.0);
    let snap = 0;
    if (f >= 6 && f < 14) snap = Math.sin(((f - 6) / 8) * Math.PI) * 0.5;
    else if (f >= 15 && f < 22) snap = Math.sin(((f - 15) / 7) * Math.PI) * 0.42;
    else snap = 0.06 + 0.06 * Math.sin(ph * 2);
    const stepL = Math.sin(ph * 2) * 3;
    const stepR = -stepL;

    buf.fill(0);

    // Walking legs behind shell
    drawLeg(48, 98 + bob, 32, 103 + bob + stepL * 0.5, 22, 123 + stepL * 0.4, -1);
    drawLeg(53, 106 + bob, 39, 114 + bob - stepL * 0.4, 34, 132 - stepL * 0.3, -1);
    drawLeg(60, 111 + bob, 50, 121 + bob + stepL * 0.3, 47, 134 + stepL * 0.2, -1);

    drawLeg(108, 98 + bob, 124, 103 + bob + stepR * 0.5, 134, 123 + stepR * 0.4, 1);
    drawLeg(103, 106 + bob, 117, 114 + bob - stepR * 0.4, 122, 132 - stepR * 0.3, 1);
    drawLeg(96, 111 + bob, 106, 121 + bob + stepR * 0.3, 109, 134 + stepR * 0.2, 1);

    // Blit pre-baked crystal cluster + armored shell shifted by bob
    const off = bob * S;
    for (let k = 0; k < torsoIdx.length; k++) {
      const dst = torsoIdx[k] + off;
      if (dst >= 0 && dst < N) buf[dst] = torsoCol[k];
    }

    // Front snapping pincers
    drawPincer(36, 78 + bob - Math.round(snap * 4), -1, snap);
    drawPincer(120, 78 + bob - Math.round(snap * 4), 1, snap);

    // Sparkling crystal tip glints
    const g1 = f % 48;
    if (g1 < 12) starSpark(78, 22 + bob, Math.round(2 + Math.sin((g1 / 12) * Math.PI) * 5));
    const g2 = (f + 16) % 48;
    if (g2 < 12) starSpark(53, 33 + bob, Math.round(2 + Math.sin((g2 / 12) * Math.PI) * 4));
    const g3 = (f + 32) % 48;
    if (g3 < 12) starSpark(104, 34 + bob, Math.round(2 + Math.sin((g3 / 12) * Math.PI) * 4));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_crystal_crab_mono;
},
function(){
const mon_cloud_spirit_mono = (() => {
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

  function mLine(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const rr = Math.ceil(r), r2 = r * r + 0.2;
    for (let i = 0; i <= steps; i++) {
      const px = x0 + dx * (i / steps), py = y0 + dy * (i / steps);
      for (let oy = -rr; oy <= rr; oy++) {
        for (let ox = -rr; ox <= rr; ox++) {
          if (ox * ox + oy * oy <= r2) {
            const xi = Math.round(px + ox), yi = Math.round(py + oy);
            if (xi > 3 && xi < S - 4 && yi > 3 && yi < S - 4) mask[yi * S + xi] = c;
          }
        }
      }
    }
  }

  function drawDroplet(cx, cy, s) {
    if (s < 0.3) return;
    const r = 6.2 * s;
    const topY = cy - r * 1.75;
    for (let y = Math.floor(topY); y <= Math.ceil(cy + r); y++) {
      const t = clamp((y - topY) / (cy + r - topY), 0, 1);
      const halfW = t < 0.56 ? r * Math.pow(t / 0.56, 0.85) * 0.96 : r * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.56) / 0.44, 2)));
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const u = halfW > 0.1 ? (x - cx) / halfW : 0;
        const isGlint = u < -0.25 && u > -0.7 && t > 0.42 && t < 0.72;
        const c = isGlint ? 2 : (bayer(x, y) < 0.18 + Math.max(0, u) * 0.36 + t * 0.28 ? 1 : 2);
        if (x > 3 && x < S - 4 && y > 3 && y < S - 4) mask[y * S + x] = c;
      }
    }
    commit(1.9, 1);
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
    const dy = Math.round(Math.sin(ph) * 4.5);
    const puff = 1 + Math.sin(ph * 2) * 0.025;
    const waveL = Math.sin(ph * 2) * 5;
    const waveR = Math.sin(ph * 2 + 1.1) * 5;
    const blink = f === 35 || f === 36;

    buf.fill(0);

    // Define plump scalloped cloud lobes [cx, cy, rx, ry]
    const cx = 78, cy = 67 + dy;
    const lobes = [
      [cx, cy - 22, 26 * puff, 23 * puff],
      [cx - 24, cy - 11, 23 * puff, 22 * puff],
      [cx + 25, cy - 10, 23 * puff, 22 * puff],
      [cx - 38, cy + 7, 20 * puff, 19 * puff],
      [cx + 39, cy + 8, 20 * puff, 19 * puff],
      [cx - 24, cy + 20, 24 * puff, 18 * puff],
      [cx + 24, cy + 20, 24 * puff, 18 * puff],
      [cx, cy + 21, 26 * puff, 18 * puff],
      [cx, cy + 2, 39 * puff, 24 * puff]
    ];

    // Cute tiny waving cloud arms sticking slightly out behind/beside cheeks
    mEllipse(cx - 56, cy + 4 + waveL, 10.5, 9.5, (x, y, u, v) => {
      return bayer(x, y) < clamp((v + u * 0.25) * 0.35 + 0.05, 0, 0.45) ? 1 : 2;
    });
    mEllipse(cx + 56, cy + 4 + waveR, 10.5, 9.5, (x, y, u, v) => {
      return bayer(x, y) < clamp((v - u * 0.25) * 0.35 + 0.05, 0, 0.45) ? 1 : 2;
    });
    commit(2.4, 1);

    // Base pure white cloud puff silhouette with subtle airy underside crescent shade
    for (const [lx, ly, rx, ry] of lobes) {
      mEllipse(lx, ly, rx, ry, (x, y, u, v) => {
        // Light airy engraved puff shading only near lower underside curves
        const relY = (y - (cy + 14)) / 28;
        const rim = u * u + v * v;
        if (relY > 0.15 && v > 0.25 && rim > 0.45) {
          const sh = clamp((relY - 0.15) * 0.32 + (v - 0.25) * 0.35, 0, 0.44);
          return bayer(x, y) < sh ? 1 : 2;
        }
        return 2;
      });
    }

    // Soft interior cloud tuft contour wisps (gentle hand-drawn manga arcs!)
    const arcs = [
      [cx - 26, cy - 12, 16, 1.9, 2.8],
      [cx + 26, cy - 11, 16, 0.2, 1.1],
      [cx - 22, cy + 16, 14, 0.6, 1.9],
      [cx + 22, cy + 16, 14, 1.25, 2.5],
      [cx, cy + 20, 14, 0.7, 2.3]
    ];
    for (const [ax, ay, ar, a0, a1] of arcs) {
      for (let a = a0; a <= a1; a += 0.05) {
        const px = Math.round(ax + Math.cos(a) * ar);
        const py = Math.round(ay + Math.sin(a) * ar);
        if (px > 4 && px < S - 5 && py > 4 && py < S - 5 && mask[py * S + px]) {
          mask[py * S + px] = bayer(px, py) < 0.72 ? 1 : 2;
          if (mask[(py + 1) * S + px]) mask[(py + 1) * S + px] = 1;
        }
      }
    }

    // Stronger lower underside engraving line for grounded fluffy volume
    for (let x = cx - 50; x <= cx + 50; x++) {
      for (let y = cy + 24; y < S - 10; y++) {
        if (mask[y * S + x] && (!mask[(y + 4) * S + x] || !mask[(y + 6) * S + x])) {
          if (bayer(x, y) < 0.42 && !mask[(y + 2) * S + x] === false) {
            mask[y * S + x] = 1;
          }
        }
      }
    }

    // Crisp hand-inked outer cloud outline
    commit(2.7, 1);

    // Subtle tiny crisp highlight swoosh on upper-left top puff
    for (let a = 3.6; a <= 4.35; a += 0.08) {
      const px = Math.round(cx + Math.cos(a) * 19);
      const py = Math.round(cy - 22 + Math.sin(a) * 16);
      put(px, py, 2);
      put(px + 1, py + 1, 2);
    }

    // Sweet gentle round eyes
    if (blink) {
      for (const ex of [cx - 16, cx + 16]) {
        for (let t = -1; t <= 1; t += 0.04) {
          mLine(ex + t * 6.5, cy + 4 - (1 - t * t) * 3.5, ex + t * 6.5, cy + 4 - (1 - t * t) * 3.5, 1.4, 1);
        }
      }
      commit(0, 1);
    } else {
      for (const ex of [cx - 16, cx + 16]) {
        mEllipse(ex, cy + 4, 5.2, 6.2, (x, y) => {
          if (Math.hypot(x - (ex - 1.8), y - (cy + 1.8)) < 2.2) return 2;
          if (Math.hypot(x - (ex + 1.9), y - (cy + 6.5)) < 1.0) return 2;
          return 1;
        });
      }
      commit(0, 1);
    }

    // Cute tiny happy smile
    for (let t = -1; t <= 1; t += 0.05) {
      mLine(cx + t * 6.5, cy + 9 + (1 - t * t) * 3.8, cx + t * 6.5, cy + 9 + (1 - t * t) * 3.8, 1.2, 1);
    }
    commit(0, 1);

    // Delicate blush dots/lines on cheeks
    for (const bx of [cx - 28, cx + 28]) {
      for (let d = -4; d <= 4; d += 3) {
        put(bx + d, cy + 12, 1);
        put(bx + d - 1, cy + 13, 1);
      }
    }

    // Tiny falling glistening droplets below cloud
    const d1t = (f / 48);
    const d1y = 104 + d1t * 30;
    const d1s = Math.sin(d1t * Math.PI) * 1.05;
    if (d1y < 136) drawDroplet(cx - 17, d1y, d1s);

    const d2t = ((f + 24) % 48) / 48;
    const d2y = 102 + d2t * 32;
    const d2s = Math.sin(d2t * Math.PI) * 1.2;
    if (d2y < 136) drawDroplet(cx + 15, d2y, d2s);

    // Subtle sparkle glints beside drifting droplets
    if (f >= 10 && f < 22) starSpark(cx + 34, 114, Math.round(2 + Math.sin(((f - 10) / 12) * Math.PI) * 4));
    if (f >= 32 && f < 44) starSpark(cx - 39, 108, Math.round(2 + Math.sin(((f - 32) / 12) * Math.PI) * 3.5));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_cloud_spirit_mono;
},
function(){
const mon_clockwork_knight_mono = (() => {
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

  function mLine(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const rr = Math.ceil(r), r2 = r * r + 0.2;
    for (let i = 0; i <= steps; i++) {
      const px = x0 + dx * (i / steps), py = y0 + dy * (i / steps);
      for (let oy = -rr; oy <= rr; oy++) {
        for (let ox = -rr; ox <= rr; ox++) {
          if (ox * ox + oy * oy <= r2) {
            const xi = Math.round(px + ox), yi = Math.round(py + oy);
            if (xi > 3 && xi < S - 4 && yi > 3 && yi < S - 4) mask[yi * S + xi] = c;
          }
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

  function drawWindupKey(kx, ky, angle) {
    // Rotating shaft emerging horizontally from knight's back
    mRect(kx - 14, ky - 4, 30, 8, 2, (x, y, u, v) => {
      if (v < 0.34) return 2;
      if (v > 0.72) return 1;
      return bayer(x, y) < 0.35 ? 1 : 2;
    });
    commit(2.2, 1);

    // 3D foreshortened dual-loop brass bow rotating smoothly
    const cosA = Math.cos(angle);
    const loopSpread = 16 * Math.abs(cosA) + 2.5;
    const loopRX = 13.5;
    const loopRY = 15.5 * Math.abs(cosA) + 4.5;
    const bowX = kx + 18;

    const ring = (cy, shadeOff) => {
      for (let y = Math.max(4, Math.floor(cy - loopRY - 2)); y <= Math.min(S - 5, Math.ceil(cy + loopRY + 2)); y++) {
        for (let x = Math.max(4, Math.floor(bowX - loopRX - 2)); x <= Math.min(S - 5, Math.ceil(bowX + loopRX + 2)); x++) {
          const u = (x - bowX) / loopRX;
          const v = (y - cy) / loopRY;
          const d = u * u + v * v;
          if (d <= 1.0 && d >= 0.28) {
            const hl = (v < -0.25 && u < 0.35) ? 2 : 0;
            const sh = clamp(0.28 + shadeOff + Math.max(0, v) * 0.4 + Math.max(0, u) * 0.25, 0.1, 0.85);
            mask[y * S + x] = hl || (bayer(x, y) < sh ? 1 : 2);
          }
        }
      }
      commit(2.2, 1);
    };

    if (cosA >= 0) {
      ring(ky - loopSpread, 0.08);
      ring(ky + loopSpread, 0.22);
    } else {
      ring(ky + loopSpread, 0.22);
      ring(ky - loopSpread, 0.08);
    }

    // Center collar knob uniting the loops
    mEllipse(bowX - 11, ky, 5.5, 8.5, (x, y, u, v) => (v < -0.15 ? 2 : bayer(x, y) < 0.45 ? 1 : 2));
    commit(2.0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 3.5);
    const stepL = Math.round(Math.sin(ph * 2) * 5.5);
    const stepR = -stepL;
    const cx = 62;
    const hy = 52 - bob;
    const by = 92 - bob;

    buf.fill(0);

    // Huge rotating wind-up key attached to the back
    drawWindupKey(90, by - 6, ph * 2);

    // Helmet feather crest plume curving back
    const sway = Math.sin(ph * 2) * 3;
    for (let t = 0; t <= 1; t += 0.03) {
      const px = cx - 4 + t * 24 + sway * t;
      const py = hy - 28 + t * t * 18 - Math.sin(t * Math.PI) * 5;
      const r = 8.5 * Math.sin(t * Math.PI * 0.85 + 0.15);
      mEllipse(px, py, r + 1, r, (x, y, u, v) => {
        // Engraved feather lines curving along plume
        if (((x + y * 2) & 3) === 0) return 1;
        return bayer(x, y) < 0.56 + v * 0.25 ? 1 : 2;
      });
    }
    commit(2.2, 1);
    // Brass plume holder stud
    mEllipse(cx - 2, hy - 27, 4.5, 4.5, (x, y, u, v) => (v < 0 ? 2 : 1));
    commit(1.8, 1);

    // Marching armored boots/feet (back foot behind torso)
    mEllipse(cx + 12, 123 - Math.max(0, stepR), 13.5, 10.5, (x, y, u, v) => {
      if (v > 0.35) return 1;
      if (u < -0.15 && v < -0.15) return 2;
      return bayer(x, y) < 0.38 + u * 0.35 + v * 0.2 ? 1 : 2;
    });
    commit(2.3, 1);
    mEllipse(cx - 10, 125 - Math.max(0, stepL), 14.5, 11.0, (x, y, u, v) => {
      if (v > 0.38) return 1;
      if (u < -0.1 && v < -0.2) return 2;
      return bayer(x, y) < 0.28 + u * 0.38 + v * 0.2 ? 1 : 2;
    });
    commit(2.3, 1);

    // Back arm swinging opposite
    const armR = -stepL * 0.7;
    mRect(cx + 18, by - 11 + armR, 14, 24, 5, (x, y, u, v) => {
      if (v > 0.65) return bayer(x, y) < 0.65 ? 1 : 2;
      return bayer(x, y) < 0.32 + u * 0.38 ? 1 : 2;
    });
    commit(2.2, 1);

    // Rounded steel automaton torso cuirass
    mEllipse(cx, by, 26, 26, (x, y, u, v) => {
      // Brass waist belt trim
      if (v > 0.42 && v < 0.62) {
        if (Math.abs(u) < 0.24) return 2;
        return ((x + y) & 3) === 0 ? 1 : (bayer(x, y) < 0.48 ? 1 : 2);
      }
      // Crisp vertical specular reflection band across armor chest
      if (u > -0.58 && u < -0.22 && v > -0.58 && v < 0.32) return 2;
      // Rivet studs near collar
      if (Math.hypot(u + 0.52, v + 0.45) < 0.09 || Math.hypot(u - 0.52, v + 0.45) < 0.09) return 1;
      const sh = clamp(0.16 + Math.max(0, u + 0.1) * 0.52 + Math.max(0, v - 0.15) * 0.42, 0.05, 0.85);
      if (u > 0.35 && ((x - y) % 5 === 0)) return 1;
      return bayer(x, y) < sh ? 1 : 2;
    });
    // Brass chest emblem medallion
    mEllipse(cx - 2, by - 4, 5.5, 5.5, (x, y, u, v) => (u < 0.15 && v < 0.1 ? 2 : bayer(x, y) < 0.55 ? 1 : 2));
    commit(2.6, 1);

    // Front swinging pauldron + armored arm
    const armL = stepL * 0.7;
    mRect(cx - 33, by - 11 + armL, 15, 25, 5, (x, y, u, v) => {
      if (v > 0.66) return bayer(x, y) < 0.62 ? 1 : 2;
      if (u > 0.15 && u < 0.45 && v < 0.55) return 2;
      return bayer(x, y) < 0.22 + (1 - u) * 0.25 + v * 0.3 ? 1 : 2;
    });
    commit(2.2, 1);
    // Brass pauldron dome on front shoulder
    mEllipse(cx - 24, by - 12 + armL * 0.5, 11.5, 10.5, (x, y, u, v) => {
      if (u < 0 && v < -0.1) return 2;
      return bayer(x, y) < 0.3 + u * 0.3 + v * 0.35 ? 1 : 2;
    });
    commit(2.3, 1);

    // Large cute rounded steel helmet
    mEllipse(cx, hy, 29, 25, (x, y, u, v) => {
      // Dark curved face visor recess
      if (v > -0.16 && v < 0.46 && u > -0.78 && u < 0.48) {
        return 1;
      }
      // Mirror-white vertical curved steel highlight
      if (u > -0.62 && u < -0.24 && v < -0.2) return 2;
      // Diagonal woodcut hatching on right shaded steel side
      if (u > 0.38 && ((x + y) % 4 === 0)) return 1;
      const sh = clamp(0.14 + Math.max(0, u + 0.05) * 0.55 + Math.max(0, v - 0.35) * 0.42, 0.02, 0.84);
      return bayer(x, y) < sh ? 1 : 2;
    });
    // Neck collar ring
    mRect(cx - 24, hy + 19, 48, 6, 3, (x, y, u, v) => (v < 0.45 && u < 0.5 ? 2 : 1));
    commit(2.6, 1);

    // Two cheerful glowing rectangular-oval eyes inside the dark visor slit
    for (const ex of [cx - 12, cx - 1]) {
      mRect(ex - 3, hy + 1, 6.2, 8.5, 2.5, 2);
    }
    commit(0, 1);

    // Crisp ear-side bolt rivet on helmet
    mEllipse(cx + 21, hy + 4, 6.0, 6.0, (x, y, u, v) => (u < -0.1 && v < -0.1 ? 2 : bayer(x, y) < 0.45 ? 1 : 2));
    commit(2.0, 1);
    put(cx + 21, hy + 4, 1); put(cx + 22, hy + 4, 1);

    // Occasional sparkle glint off the spinning brass key
    if (f >= 12 && f < 22) starSpark(118, 56, Math.round(2 + Math.sin(((f - 12) / 10) * Math.PI) * 4.5));
    if (f >= 36 && f < 46) starSpark(42, 34 - bob, Math.round(2 + Math.sin(((f - 36) / 10) * Math.PI) * 4));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_clockwork_knight_mono;
},
function(){
const equip_bronze_sword_mono = (() => {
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
    if (ir >= 4) {
      put(ix - 1, iy - 1, 2); put(ix + 1, iy - 1, 2);
      put(ix - 1, iy + 1, 2); put(ix + 1, iy + 1, 2);
    }
  }

  // Axis along diagonal bottom-left -> top-right (u = along blade, v = perpendicular)
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2;
  const vx = Math.SQRT1_2, vy = Math.SQRT1_2;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 2.5);
    const ox = 78, oy = 78 + dy;
    const pt = (u, v) => [ox + u * ux + v * vx, oy + u * uy + v * vy];

    // Gliding white sheen position sweeping smoothly from crossguard (-12) to tip (+70)
    const sheenPos = f < 34 ? -22 + (f / 34) * 104 : 999;

    buf.fill(0);

    // Tapered broadsword bronze blade (u: -14 .. +72)
    const bladePts = [
      pt(-16, -13),
      pt(46, -10.5),
      pt(71, 0),
      pt(46, 10.5),
      pt(-16, 13)
    ];
    mPoly(bladePts, (x, y) => {
      const rx = x - ox, ry = y - oy;
      const u = rx * ux + ry * uy;
      const v = rx * vx + ry * vy;
      const halfW = u < 46 ? 13 - ((u + 16) / 62) * 2.5 : 10.5 * Math.max(0.01, (71 - u) / 25);

      // Sharp gliding white specular sweep across entire blade edge
      if (Math.abs(u - sheenPos) < 6.5 && v < halfW * 0.85) return 2;
      if (Math.abs(u - sheenPos) < 8.5 && Math.abs(v) < 2.2) return 1;

      // Crisp forged center ridge line
      if (Math.abs(v) < 1.1 && u < 64) return 1;
      // Subtle fuller groove flanking lower-middle center ridge
      if (u > -10 && u < 36 && v > -3.5 && v < -1.2) return 2;
      if (u > -10 && u < 36 && v > 1.2 && v < 3.6) return bayer(x, y) < 0.72 ? 1 : 2;

      if (v < 0) {
        // Sunlit upper-left bevel: clean bright bronze surface with delicate warm stipple
        const edgeRatio = Math.abs(v) / halfW;
        if (edgeRatio > 0.74) return 2;
        const sh = 0.14 + (1 - edgeRatio) * 0.12;
        if (((x * 7 + y * 13) & 31) === 0 && edgeRatio < 0.6) return 1;
        return bayer(x, y) < sh ? 1 : 2;
      } else {
        // Shaded lower-right bevel: classic diagonal woodcut hatching + Bayer bronze depth
        const edgeRatio = v / halfW;
        const sh = 0.44 + (1 - edgeRatio) * 0.22;
        if (edgeRatio > 0.78) return bayer(x, y) < 0.22 ? 1 : 2; // honed bright edge lip
        if (((Math.round(u + v * 1.4)) & 3) === 0) return 1;
        return bayer(x, y) < sh ? 1 : 2;
      }
    });
    commit(2.6, 1);

    // Forged leather-wrapped hilt grip (u: -52 .. -22)
    mPoly([pt(-54, -6.2), pt(-22, -7.2), pt(-22, 7.2), pt(-54, 6.2)], (x, y) => {
      const rx = x - ox, ry = y - oy;
      const u = rx * ux + ry * uy;
      const v = rx * vx + ry * vy;
      // Spiral diagonal leather strap creases
      const wrap = ((u + v * 0.85) + 120) % 7.5;
      if (wrap < 1.8) return 1;
      if (v < -1.8) return bayer(x, y) < 0.25 ? 1 : 2;
      return bayer(x, y) < 0.68 ? 1 : 2;
    });
    commit(2.4, 1);

    // Round bronze pommel cap at hilt base
    const pCenter = pt(-58, 0);
    mEllipse(pCenter[0], pCenter[1], 10.5, 10.5, (x, y, u, v) => {
      if (u < -0.15 && v < -0.15) return 2;
      return bayer(x, y) < 0.26 + Math.max(0, u + 0.1) * 0.45 + Math.max(0, v + 0.1) * 0.4 ? 1 : 2;
    });
    // Pommel end button rivet
    mEllipse(pCenter[0] - 4, pCenter[1] + 4, 2.5, 2.5, 2);
    commit(2.5, 1);

    // Sturdy bronze crossguard bar with flared knobs
    mPoly([
      pt(-23, -23), pt(-14, -23), pt(-12, -16),
      pt(-12, 16), pt(-14, 23), pt(-23, 23),
      pt(-25, 16), pt(-25, -16)
    ], (x, y) => {
      const rx = x - ox, ry = y - oy;
      const u = rx * ux + ry * uy;
      const v = rx * vx + ry * vy;
      // Raised rim & center bevel
      if (Math.abs(u + 18.5) < 1.4 && Math.abs(v) < 18) return 2;
      if (Math.abs(v) > 15 && u > -18) return bayer(x, y) < 0.6 ? 1 : 2;
      if (u > -15) return 1;
      if (v < -6) return bayer(x, y) < 0.22 ? 1 : 2;
      return bayer(x, y) < 0.48 + (v > 8 ? 0.25 : 0) ? 1 : 2;
    });
    // Crossguard center diamond collar
    mPoly([pt(-11, 0), pt(-18.5, -7.5), pt(-26, 0), pt(-18.5, 7.5)], (x, y) => {
      const rx = x - ox, ry = y - oy;
      const v = rx * vx + ry * vy;
      return v < -1 ? 2 : bayer(x, y) < 0.55 ? 1 : 2;
    });
    commit(2.5, 1);

    // Crisp sparkle burst near blade tip as sheen reaches the point
    if (f >= 24 && f < 40) {
      const p = Math.sin(((f - 24) / 16) * Math.PI);
      const tip = pt(64, -3);
      starSpark(tip[0], tip[1], Math.round(2 + p * 7));
    }
    if (f >= 6 && f < 16) {
      const p = Math.sin(((f - 6) / 10) * Math.PI);
      const g = pt(-16, -22);
      starSpark(g[0], g[1], Math.round(2 + p * 4));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_bronze_sword_mono;
},
function(){
const equip_steel_dagger_mono = (() => {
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
          const c = fn(x, y, u, v);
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
      put(ix - 2, iy - 2, 1); put(ix + 2, iy - 2, 1);
      put(ix - 2, iy + 2, 1); put(ix + 2, iy + 2, 1);
      put(ix - 1, iy - 1, 2); put(ix + 1, iy - 1, 2);
      put(ix - 1, iy + 1, 2); put(ix + 1, iy + 1, 2);
    }
  }

  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2;
  const vx = Math.SQRT1_2, vy = Math.SQRT1_2;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 2.5);
    const ox = 76, oy = 80 + dy;
    const pt = (u, v) => [ox + u * ux + v * vx, oy + u * uy + v * vy];
    const sheenU = f < 28 ? -20 + (f / 28) * 96 : 999;

    buf.fill(0);

    // Wide razor leaf-like double-edged steel blade tapering sharply to point
    const blade = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const u = -14 + t * 84;
      const hw = 16.5 * Math.pow(1 - t, 0.85) + (t < 0.16 ? 1.5 * (0.16 - t) / 0.16 : 0);
      blade.push(pt(u, -hw));
    }
    blade.push(pt(72, 0));
    for (let i = 16; i >= 0; i--) {
      const t = i / 16;
      const u = -14 + t * 84;
      const hw = 16.5 * Math.pow(1 - t, 0.85) + (t < 0.16 ? 1.5 * (0.16 - t) / 0.16 : 0);
      blade.push(pt(u, hw));
    }

    mPoly(blade, (x, y) => {
      const rx = x - ox, ry = y - oy;
      const u = rx * ux + ry * uy;
      const v = rx * vx + ry * vy;
      const t = Math.max(0, Math.min(1, (u + 14) / 86));
      const hw = 16.5 * Math.pow(1 - t, 0.85);

      // Razor flash sweep racing up steel blade
      if (Math.abs(u - sheenU) < 5.5) return 2;
      if (Math.abs(u - sheenU) < 7.2 && Math.abs(v) < 2) return 1;

      // Crisp dark center spine ridge
      if (Math.abs(v) < 1.2 && u < 66) return 1;

      if (v < 0) {
        // Mirror-white upper steel facet with delicate cool edge stippling near spine
        const dist = Math.abs(v) / (hw || 1);
        if (dist > 0.65) return 2;
        if (dist < 0.25 && ((Math.round(u + v)) % 5 === 0)) return 1;
        return bayer(x, y) < 0.08 + (1 - dist) * 0.1 ? 1 : 2;
      } else {
        // High-contrast engraved steel shadow facet
        const dist = v / (hw || 1);
        if (dist > 0.84) return 2; // razor bright cutting lip
        if (((Math.round(u - v * 0.8)) & 3) === 0 && dist < 0.78) return 1;
        const sh = 0.56 + (1 - dist) * 0.24;
        return bayer(x, y) < sh ? 1 : 2;
      }
    });
    commit(2.7, 1);

    // Ribbed dark leather grip handle (u: -52 .. -22)
    mPoly([pt(-52, -7.8), pt(-22, -8.5), pt(-22, 8.5), pt(-52, 7.8)], (x, y) => {
      const rx = x - ox, ry = y - oy;
      const u = rx * ux + ry * uy;
      const v = rx * vx + ry * vy;
      const rib = ((u + 90) % 6.2);
      if (rib < 1.8) return 1;
      // Crisp dark handle with subtle specular highlight ribs on sunlit top edge
      if (v < -2.6 && rib > 2.2 && rib < 4.5) return 2;
      return bayer(x, y) < 0.68 + Math.max(0, v) * 0.04 ? 1 : 2;
    });
    commit(2.5, 1);

    // Bulbous round steel pommel
    const pom = pt(-57, 0);
    mEllipse(pom[0], pom[1], 11.5, 11.5, (x, y, u, v) => {
      if (u < -0.18 && v < -0.18 && Math.hypot(u + 0.3, v + 0.3) < 0.52) return 2;
      if (((x + y) & 3) === 0 && u > 0.2) return 1;
      return bayer(x, y) < 0.3 + u * 0.36 + v * 0.34 ? 1 : 2;
    });
    commit(2.6, 1);

    // Swept crescent steel crossguard curving subtly toward blade
    const guard = [];
    for (let i = 0; i <= 14; i++) {
      const s = i / 14 * 2 - 1;
      guard.push(pt(-13 + s * s * 6.5, s * 25));
    }
    for (let i = 14; i >= 0; i--) {
      const s = i / 14 * 2 - 1;
      guard.push(pt(-22 + s * s * 5.0, s * 24));
    }
    mPoly(guard, (x, y) => {
      const rx = x - ox, ry = y - oy;
      const u = rx * ux + ry * uy;
      const v = rx * vx + ry * vy;
      if (u > -15.5 && v < 8) return 2;
      return bayer(x, y) < 0.34 + Math.max(0, v + 5) * 0.02 + Math.max(0, -16 - u) * 0.06 ? 1 : 2;
    });
    commit(2.5, 1);

    // Crisp piercing star flash near the tip
    if (f >= 18 && f < 34) {
      const p = Math.sin(((f - 18) / 16) * Math.PI);
      const tPos = pt(63, -5);
      starSpark(tPos[0], tPos[1], Math.round(3 + p * 8));
    }
    if (f >= 38 && f < 46) {
      const p = Math.sin(((f - 38) / 8) * Math.PI);
      const gPos = pt(26, -15);
      starSpark(gPos[0], gPos[1], Math.round(2 + p * 4));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_steel_dagger_mono;
},
function(){
const equip_oak_staff_mono = (() => {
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

  function mLine(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.2));
    const rr = Math.ceil(r), r2 = r * r + 0.2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + dx * t, py = y0 + dy * t;
      for (let oy = -rr; oy <= rr; oy++) {
        const yi = Math.round(py + oy);
        if (yi <= 3 || yi >= S - 4) continue;
        for (let ox = -rr; ox <= rr; ox++) {
          if (ox * ox + oy * oy <= r2) {
            const xi = Math.round(px + ox);
            if (xi > 3 && xi < S - 4) {
              const c = typeof fn === 'function' ? fn(xi, yi, t, ox, oy) : fn;
              if (c) mark(xi, yi, c);
            }
          }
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

  function drawSproutLeaf(bx, by, flutter) {
    mLine(bx, by, bx - 10, by - 5 + flutter * 0.4, 2.1, 1);
    commit(0, 1);
    const lx = bx - 16, ly = by - 9 + flutter;
    for (let y = Math.floor(ly - 13); y <= Math.ceil(ly + 11); y++) {
      for (let x = Math.floor(lx - 13); x <= Math.ceil(lx + 11); x++) {
        const u = (x - lx) * 0.72 + (y - ly) * 0.69;
        const v = -(x - lx) * 0.69 + (y - ly) * 0.72;
        if (Math.abs(u) <= 12 && Math.abs(v) <= 8.5 * Math.cos(u * 0.125)) {
          if (Math.abs(v) < 0.9) mark(x, y, 1);
          else if (v < -0.9) mark(x, y, bayer(x, y) < 0.15 ? 1 : 2);
          else mark(x, y, ((x + y) % 4 === 0) ? 1 : (bayer(x, y) < 0.56 ? 1 : 2));
        }
      }
    }
    commit(2.0, 1);
  }

  // Pre-bake gnarled oak shaft, butt ferrule, leather collar, and back prong
  const x0 = 29, y0 = 128, x1 = 99, y1 = 56;
  const orbX = 113, orbY = 44;

  buf.fill(0);
  for (let i = 0; i <= 90; i++) {
    const t = i / 90;
    const sway = Math.sin(t * Math.PI * 2.4) * 2.8;
    const cx = x0 + (x1 - x0) * t + sway * 0.7;
    const cy = y0 + (y1 - y0) * t - sway * 0.7;
    const knot = Math.exp(-Math.pow((t - 0.42) / 0.08, 2)) * 2.6 + Math.exp(-Math.pow((t - 0.78) / 0.09, 2)) * 2.4;
    const rad = 6.2 + t * 1.4 + knot;
    const rr = Math.ceil(rad);
    for (let oy = -rr; oy <= rr; oy++) {
      for (let ox = -rr; ox <= rr; ox++) {
        if (ox * ox + oy * oy <= rad * rad + 0.1) {
          const xi = Math.round(cx + ox), yi = Math.round(cy + oy);
          if (xi > 3 && xi < S - 4 && yi > 3 && yi < S - 4) {
            const across = (ox + oy) / (rad || 1);
            const barkGrain = Math.sin(t * 28 + across * 4.5 + Math.sin(across * 3)) > 0.78;
            let c;
            if (barkGrain && across > -0.5) c = 1;
            else if (across < -0.26) c = bayer(xi, yi) < 0.2 ? 1 : 2;
            else c = bayer(xi, yi) < clamp(0.46 + across * 0.42, 0.22, 0.88) ? 1 : 2;
            mark(xi, yi, c);
          }
        }
      }
    }
  }
  commit(2.5, 1);

  mEllipse(x0 - 2, y0 + 2, 7.6, 7.6, (x, y, u, v) => (u < -0.1 && v < -0.1 ? 2 : bayer(x, y) < 0.45 + u * 0.3 ? 1 : 2));
  commit(2.2, 1);

  mLine(x0 + (x1 - x0) * 0.76, y0 + (y1 - y0) * 0.76, x0 + (x1 - x0) * 0.85, y0 + (y1 - y0) * 0.85, 8.2, (x, y, t, ox, oy) => {
    if ((t * 18) % 3 < 0.8) return 1;
    return ox + oy < -1 ? 2 : bayer(x, y) < 0.56 ? 1 : 2;
  });
  commit(2.2, 1);

  mLine(94, 59, 97, 37, 5.0, (x, y, t, ox) => (ox < -1 ? 2 : bayer(x, y) < 0.58 ? 1 : 2));
  mLine(97, 37, 107, 29, 3.6, (x, y, t, ox, oy) => (oy < 0 ? 2 : 1));
  commit(2.2, 1);

  const shaftIdxList = [], shaftColList = [];
  for (let i = 0; i < N; i++) if (buf[i]) { shaftIdxList.push(i); shaftColList.push(buf[i]); }
  const sIdx = Int32Array.from(shaftIdxList), sCol = Uint8Array.from(shaftColList);

  // Pre-bake front oak claw separately so it renders above the glowing orb
  buf.fill(0);
  mLine(96, 61, 118, 60, 5.2, (x, y, t, ox, oy) => (oy < -1 ? 2 : bayer(x, y) < 0.62 ? 1 : 2));
  mLine(118, 60, 129, 49, 3.8, (x, y, t, ox) => (ox < 0 ? 2 : 1));
  commit(2.2, 1);
  const clawIdxList = [], clawColList = [];
  for (let i = 0; i < N; i++) if (buf[i]) { clawIdxList.push(i); clawColList.push(buf[i]); }
  const cIdx = Int32Array.from(clawIdxList), cCol = Uint8Array.from(clawColList);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 2.5);
    const off = dy * S;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const flutter = Math.sin(ph * 2) * 2.2;

    buf.fill(0);

    // Pre-baked shaft & back prong
    for (let k = 0; k < sIdx.length; k++) {
      const dst = sIdx[k] + off;
      if (dst >= 0 && dst < N) buf[dst] = sCol[k];
    }

    // Fluttering sprout leaf on mid-shaft
    drawSproutLeaf(57, 94 + dy, flutter);

    // Clean short radiant ticks around magic orb
    if (pulse > 0.35) {
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + ph * 0.5;
        const r0 = 20 + pulse * 2.5;
        const rx = orbX + Math.cos(a) * r0;
        const ry = orbY + dy + Math.sin(a) * r0;
        if (rx > 8 && rx < S - 8 && ry > 8 && ry < S - 8) {
          mLine(rx, ry, rx + Math.cos(a) * 3.5, ry + Math.sin(a) * 3.5, 1.0, 2);
        }
      }
      commit(1.1, 1);
    }

    // Pulsing faceted magic crystal sphere cradled at top
    mEllipse(orbX, orbY + dy, 15.5, 15.5, (x, y, u, v) => {
      const d = Math.hypot(u + 0.34, v + 0.36);
      if (d < 0.42 + pulse * 0.16) return 2;
      const facet = Math.sin(Math.atan2(v, u) * 3 + 0.6);
      if (Math.abs(u + v) < 0.08 && Math.hypot(u, v) < 0.72) return 2;
      const sh = clamp(0.18 + Math.hypot(u + 0.3, v + 0.3) * 0.45 + (facet > 0 ? 0.18 : 0) - pulse * 0.15, 0.04, 0.78);
      return bayer(x, y) < sh ? 1 : 2;
    });
    commit(2.5, 1);

    // Pre-baked front oak claw
    for (let k = 0; k < cIdx.length; k++) {
      const dst = cIdx[k] + off;
      if (dst >= 0 && dst < N) buf[dst] = cCol[k];
    }

    // Floating crisp black-outlined magic motes rising from orb
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      const mx = orbX + Math.sin(p * Math.PI * 2 + k * 2.1) * 18;
      const my = orbY + dy - 4 - p * 22 + (k === 2 ? 16 : 0);
      const r = Math.sin(p * Math.PI) * 2.8;
      if (r >= 1.1 && my > 8 && mx < 146) starSpark(mx, my, Math.round(r + 1));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_oak_staff_mono;
},
function(){
const equip_round_shield_mono = (() => {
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
    const tilt = Math.sin(ph) * 2.5;
    const cx = 78 + Math.round(tilt * 0.5), cy = 78 + dy;
    const rx = 50, ry = 55;
    const glintX = -65 + ((f / 36) * 140);

    buf.fill(0);

    // 3D thick bottom-right wooden shield thickness rim behind front face
    mEllipse(cx + 6, cy + 5, rx, ry, (x, y, u, v) => {
      return ((x + y) & 3) === 0 ? 1 : (bayer(x, y) < 0.78 ? 1 : 2);
    });
    commit(2.6, 1);

    // Main circular wooden plank face inside iron rim
    mEllipse(cx, cy, rx, ry, (x, y, u, v) => {
      const dist = u * u + v * v;
      // Outer hammered iron border ring
      if (dist > 0.68) {
        if (dist < 0.73) return 1; // inner seam ring
        // Specular gleam sweeping diagonally across iron rim
        const diag = (x - cx) + (y - cy);
        if (f < 36 && Math.abs(diag - glintX) < 10) return 2;
        const rimShade = clamp(0.32 + u * 0.34 + v * 0.32, 0.14, 0.88);
        if (dist > 0.9 && v > 0) return 1;
        return bayer(x, y) < rimShade ? 1 : 2;
      }

      // Horizontal iron reinforcement brace band across shield center
      if (Math.abs(v) < 0.13) {
        if (Math.abs(v) > 0.105) return 1;
        const braceSh = clamp(0.28 + u * 0.32 + (v > 0 ? 0.2 : -0.1), 0.1, 0.8);
        return bayer(x, y) < braceSh ? 1 : 2;
      }

      // Vertical oak timber planks separated by crisp engraved seams
      const plankPos = (x - cx + 60) % 21;
      if (plankPos < 2) return 1;
      const plankIdx = Math.floor((x - cx + 60) / 21);
      // Slight tone alternation between adjacent wood planks
      const plankTone = (plankIdx % 2 === 0 ? 0.08 : 0.24);
      // Wavy organic woodgrain hatching lines running vertically
      const grain = Math.sin((x - cx) * 0.75 + Math.sin((y - cy) * 0.08 + plankIdx * 1.7) * 2.2);
      if (grain > 0.82 && Math.abs(u) < 0.8) return 1;
      const sh = clamp(plankTone + u * 0.18 + v * 0.26 + Math.max(0, dist - 0.36) * 0.4, 0.06, 0.76);
      return bayer(x, y) < sh ? 1 : 2;
    });
    commit(2.7, 1);

    // 8 dome rivets spaced neatly around the iron rim
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const rvX = cx + Math.cos(a) * rx * 0.90;
      const rvY = cy + Math.sin(a) * ry * 0.90;
      mEllipse(rvX, rvY, 3.6, 3.6, (x, y, u, v) => (u < 0.15 && v < 0.15 ? 2 : 1));
    }
    commit(1.6, 1);

    // Prominent domed steel shield boss in center
    mEllipse(cx, cy, 18.5, 20.0, (x, y, u, v) => {
      // Spherical metal shading from bright top-left crescent to dark rim
      const d = Math.hypot(u + 0.32, v + 0.32);
      if (d < 0.44) return 2;
      if (f < 36 && Math.abs((x - cx) + (y - cy) - glintX) < 8) return 2;
      const sh = clamp(0.12 + d * 0.52 + (v > 0.3 ? 0.22 : 0), 0.05, 0.88);
      if (u > 0.25 && ((x + y) & 3) === 0) return 1;
      return bayer(x, y) < sh ? 1 : 2;
    });
    commit(2.6, 1);

    // Bright crisp sparkle bursts flashing off the boss and top rivet
    if (f >= 12 && f < 24) {
      const p = Math.sin(((f - 12) / 12) * Math.PI);
      starSpark(cx - 7, cy - 8, Math.round(2 + p * 6));
    }
    if (f >= 28 && f < 40) {
      const p = Math.sin(((f - 28) / 12) * Math.PI);
      starSpark(cx + 29, cy - 39, Math.round(2 + p * 4.5));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_round_shield_mono;
},
function(){
const equip_iron_axe_mono = (() => {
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

  const ex = 86, ey = 51;
  const ux = 0.68, uy = -0.73;
  const vx = 0.73, vy = 0.68;
  const pt = (u, v) => [ex + u * ux + v * vx, ey + u * uy + v * vy];

  // Pre-bake base axe geometry and edge mask once during initialization
  buf.fill(0);
  for (let i = 0; i <= 90; i++) {
    const t = i / 90;
    const curve = Math.sin(t * Math.PI * 1.15) * -9.5;
    const cx = 27 + t * 72 + curve * 0.65;
    const cy = 128 - t * 88 + curve * 0.65;
    const r = 7.6 - t * 0.8 + (t < 0.08 ? (0.08 - t) * 18 : 0);
    const rr = Math.ceil(r);
    for (let oy = -rr; oy <= rr; oy++) {
      for (let ox = -rr; ox <= rr; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.15) {
          const xi = Math.round(cx + ox), yi = Math.round(cy + oy);
          if (xi > 3 && xi < S - 4 && yi > 3 && yi < S - 4) {
            if (t > 0.08 && t < 0.28) {
              const band = (t * 48) % 2.4;
              if (band < 0.7) mark(xi, yi, 1);
              else mark(xi, yi, ox + oy < -1.5 ? 2 : (bayer(xi, yi) < 0.66 ? 1 : 2));
            } else {
              const across = (ox + oy) / (r || 1);
              const g = Math.sin(across * 5.2 + Math.sin(t * 14) * 1.4);
              if (g > 0.78 && across > -0.45) mark(xi, yi, 1);
              else if (across < -0.25) mark(xi, yi, bayer(xi, yi) < 0.16 ? 1 : 2);
              else mark(xi, yi, bayer(xi, yi) < clamp(0.4 + across * 0.42, 0.2, 0.82) ? 1 : 2);
            }
          }
        }
      }
    }
  }
  commit(2.6, 1);

  const blade = [];
  blade.push(pt(15, -11));
  blade.push(pt(15, 7));
  blade.push(pt(29, 36));
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    blade.push(pt(29 - t * 68, 36 + Math.sin(t * Math.PI) * 16 + t * 8));
  }
  blade.push(pt(-19, 19));
  blade.push(pt(-11, 5));
  blade.push(pt(-13, -11));

  const edgeIdxList = [];
  const edgeTList = [];
  mPoly(blade, (x, y) => {
    const rx = x - ex, ry = y - ey;
    const u = rx * ux + ry * uy;
    const v = rx * vx + ry * vy;
    const t = clamp((29 - u) / 68, 0, 1);
    const edgeV = 36 + Math.sin(t * Math.PI) * 16 + t * 8;
    const edgeDist = edgeV - v;
    if (edgeDist < 10.5 && v > 15) {
      if (edgeDist > 9.0) return 1;
      edgeIdxList.push(y * S + x);
      edgeTList.push(t);
      if (edgeDist < 3.5) return 2;
      return bayer(x, y) < 0.1 + (edgeDist / 10.5) * 0.16 ? 1 : 2;
    }
    const hammer = Math.sin(x * 0.45) * Math.cos(y * 0.45);
    const sh = clamp(0.46 + (v < 8 ? 0.18 : 0.08) + (u < -4 ? 0.18 : 0) + (hammer > 0.5 ? 0.18 : -0.1), 0.25, 0.9);
    if (v > 6 && v < 26 && ((Math.round(u + v)) & 3) === 0) return 1;
    return bayer(x, y) < sh ? 1 : 2;
  });
  commit(2.7, 1);

  mPoly([pt(-11, -9), pt(12, -9), pt(12, 7), pt(-11, 7)], (x, y) => {
    const u = (x - ex) * ux + (y - ey) * uy;
    return u > 5 ? 2 : (bayer(x, y) < 0.56 ? 1 : 2);
  });
  commit(2.1, 1);
  const rv = pt(1, -1);
  put(rv[0], rv[1], 2); put(rv[0] + 1, rv[1], 2); put(rv[0], rv[1] + 1, 2);

  const axeIdxList = [];
  const axeColList = [];
  for (let i = 0; i < N; i++) if (buf[i]) { axeIdxList.push(i); axeColList.push(buf[i]); }
  const axeIdx = Int32Array.from(axeIdxList);
  const axeCol = Uint8Array.from(axeColList);
  const edgeIdx = Int32Array.from(edgeIdxList);
  const edgeT = Float32Array.from(edgeTList);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 2.5);
    const off = dy * S;
    const sheenT = f < 32 ? f / 32 : -1;

    buf.fill(0);
    for (let k = 0; k < axeIdx.length; k++) {
      const dst = axeIdx[k] + off;
      if (dst >= 0 && dst < N) buf[dst] = axeCol[k];
    }
    if (sheenT >= 0) {
      for (let k = 0; k < edgeIdx.length; k++) {
        if (Math.abs(edgeT[k] - sheenT) < 0.14) {
          const dst = edgeIdx[k] + off;
          if (dst >= 0 && dst < N) buf[dst] = 2;
        }
      }
    }
    if (f >= 14 && f < 30) {
      const p = Math.sin(((f - 14) / 16) * Math.PI);
      const sp = pt(-4, 48);
      starSpark(sp[0], sp[1] + dy, Math.round(2 + p * 6));
    }
    if (f >= 32 && f < 42) {
      const p = Math.sin(((f - 32) / 10) * Math.PI);
      const sp2 = pt(20, 36);
      starSpark(sp2[0], sp2[1] + dy, Math.round(2 + p * 4));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_iron_axe_mono;
},
function(){
const equip_hunting_bow_mono = (() => {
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

  function mLine(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.6));
    const rr = Math.ceil(r), r2 = r * r + 0.2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + dx * t, py = y0 + dy * t;
      for (let oy = -rr; oy <= rr; oy++) {
        for (let ox = -rr; ox <= rr; ox++) {
          if (ox * ox + oy * oy <= r2) {
            const xi = Math.round(px + ox), yi = Math.round(py + oy);
            if (xi > 3 && xi < S - 4 && yi > 3 && yi < S - 4) {
              const c = typeof fn === 'function' ? fn(xi, yi, t, ox, oy) : fn;
              if (c) mask[yi * S + xi] = c;
            }
          }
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

  // Oriented frame: bow faces upper-right, string pulled back toward lower-left
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2; // along arrow forward (+u)
  const vx = Math.SQRT1_2, vy = Math.SQRT1_2;  // along bow height (-v .. +v)

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 2.0);
    // Gentle draw-back cycle (bows string slightly taut & relaxes smoothly)
    const draw = 0.5 - 0.5 * Math.cos(ph);
    const pull = draw * 13.0;
    const flex = draw * 3.8;

    const ox = 72, oy = 80 + dy;
    const pt = (u, v) => [ox + u * ux + v * vx, oy + u * uy + v * vy];

    buf.fill(0);

    // Bowstring tips flex inward slightly during draw
    const tipTop = pt(-13 - flex, -62 + flex * 0.6);
    const tipBot = pt(-13 - flex, 62 - flex * 0.6);
    const nock = pt(-15 - pull, 0);

    // Taut bowstring (crisp 1.6px dark cord with white micro halo for clarity)
    mLine(tipTop[0], tipTop[1], nock[0], nock[1], 1.1, 1);
    mLine(nock[0], nock[1], tipBot[0], tipBot[1], 1.1, 1);
    commit(0.8, 2);

    // Graceful recurve wooden bow limbs
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const s = (i / steps) * 2 - 1; // -1..+1
      const a = Math.abs(s);
      const u = 21 * (1 - a * a) - (a > 0.72 ? (a - 0.72) * 15 : 0) - 11 * a * a - flex * a * a;
      const v = s * (64 - flex * 0.6);
      const p = pt(u, v);
      // Thicker rounded grip at center, gracefully tapering limbs toward nocks
      const r = 6.8 * (1 - a * 0.42) + (a < 0.2 ? (0.2 - a) * 12 : 0);
      const rr = Math.ceil(r);
      for (let oy2 = -rr; oy2 <= rr; oy2++) {
        for (let ox2 = -rr; ox2 <= rr; ox2++) {
          if (ox2 * ox2 + oy2 * oy2 <= r * r + 0.1) {
            const xi = Math.round(p[0] + ox2), yi = Math.round(p[1] + oy2);
            if (xi > 3 && xi < S - 4 && yi > 3 && yi < S - 4) {
              if (a < 0.18) {
                // Wrapped leather center handle grip
                const wrap = ((s + 1) * 32) % 2.2;
                mask[yi * S + xi] = wrap < 0.65 ? 1 : (ox2 + oy2 < -1 ? 2 : (bayer(xi, yi) < 0.62 ? 1 : 2));
              } else {
                // Laminated wood limb with crisp sunlit front edge & shaded belly
                const edge = ox2 * ux + oy2 * uy;
                if (edge > 1.2) mask[yi * S + xi] = 2;
                else if (Math.abs(s * 14 % 1) < 0.15 && edge < 0) mask[yi * S + xi] = 1;
                else mask[yi * S + xi] = bayer(xi, yi) < (edge < -1 ? 0.65 : 0.34) ? 1 : 2;
              }
            }
          }
        }
      }
    }
    commit(2.4, 1);

    // Tip horn nock caps
    for (const tp of [tipTop, tipBot]) {
      mLine(tp[0], tp[1], tp[0], tp[1], 3.2, 2);
      commit(1.9, 1);
    }

    // Feathered arrow nocked straight across bow center
    const arrowTip = pt(63 - pull, 0);
    const arrowTail = pt(-19 - pull, 0);

    // Arrow tail fletching feathers
    const fTop = [pt(-15 - pull, -2), pt(-33 - pull, -12), pt(-24 - pull, -1)];
    const fBot = [pt(-15 - pull, 2), pt(-33 - pull, 12), pt(-24 - pull, 1)];
    mPoly(fTop, (x, y) => ((x + y) % 4 === 0 ? 1 : 2));
    mPoly(fBot, (x, y) => ((x - y) % 4 === 0 ? 1 : (bayer(x, y) < 0.45 ? 1 : 2)));
    commit(1.8, 1);

    // Wooden arrow shaft
    mLine(arrowTail[0], arrowTail[1], arrowTip[0], arrowTip[1], 2.4, (x, y, t, ox, oy) => (ox + oy < 0 ? 2 : 1));
    commit(1.5, 1);

    // Sharp faceted broadhead iron arrowhead
    const head = [
      pt(73 - pull, 0),
      pt(50 - pull, -10.5),
      pt(55 - pull, 0),
      pt(50 - pull, 10.5)
    ];
    mPoly(head, (x, y) => {
      const rx = x - ox, ry = y - oy;
      const v = rx * vx + ry * vy;
      if (v < -0.5) return 2;
      return bayer(x, y) < 0.62 ? 1 : 2;
    });
    commit(2.2, 1);

    // Glinting sparkle bursts on the arrowhead as bow draws back taut
    if (f >= 18 && f < 34) {
      const p = Math.sin(((f - 18) / 16) * Math.PI);
      const sp = pt(70 - pull, -5);
      starSpark(sp[0], sp[1], Math.round(2 + p * 6.5));
    }
    if (f >= 4 && f < 14) {
      const p = Math.sin(((f - 4) / 10) * Math.PI);
      const sp2 = pt(16, -24);
      starSpark(sp2[0], sp2[1], Math.round(2 + p * 3.5));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_hunting_bow_mono;
}
]);
