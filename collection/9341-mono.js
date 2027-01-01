window.pixelBatch("9341-mono",[
function(){
const deco_ribbon_bow_pink_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.96) return 2;
    if (l <= 0.04) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi + 1e-6) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawPoly(pts, shadeFn, lw = 2.6) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!pointInPoly(x, y, pts)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawLine(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const hr = (w - 1) / 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      if (w <= 1) plot(cx, cy, v);
      else {
        const rn = Math.ceil(hr);
        for (let dy = -rn; dy <= rn; dy++) {
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy <= hr * hr + 0.35) plot(cx + dx, cy + dy, v);
          }
        }
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r + 2, 1);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(cx + i, cy + j, 2);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  function buildTail(side, wavePhase, sway) {
    const steps = 18;
    const leftEdge = [], rightEdge = [];
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const rib = Math.sin(t * Math.PI * 1.35 - wavePhase) * (t * t) * 4.2;
      const drift = sway * t * t * 3.2;
      const cx = 78 + side * (10 + 27 * Math.pow(t, 0.88)) + rib + drift;
      const cy = 63 + 64 * t + Math.sin(t * Math.PI) * 2.5;
      const hw = 9.5 + 9.5 * Math.pow(t, 0.72);
      const nx = 0.94, ny = -0.34 * side;
      leftEdge.push([cx - nx * hw, cy - ny * hw]);
      rightEdge.push([cx + nx * hw, cy + ny * hw]);
    }
    const lastL = leftEdge[steps], lastR = rightEdge[steps];
    const midX = (lastL[0] + lastR[0]) * 0.5 - side * 1.4;
    const midY = (lastL[1] + lastR[1]) * 0.5 - 14.5;
    return { pts: leftEdge.concat([[midX, midY]], rightEdge.slice().reverse()), leftEdge, rightEdge, steps };
  }

  function renderTail(side, wavePhase, sway) {
    const { pts, leftEdge, rightEdge, steps } = buildTail(side, wavePhase, sway);
    drawPoly(pts, (x, y) => {
      const v = clamp((y - 63) / 65, 0, 1);
      const k = clamp(Math.round(v * steps), 0, steps);
      const a = leftEdge[k], b = rightEdge[k];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const wave = Math.sin(v * 6.0 - wavePhase * 0.9 + u * 2.0);
      let l = side < 0 ? (0.78 - u * 0.24 + wave * 0.14) : (0.54 + (1 - u) * 0.22 + wave * 0.14);
      if (v < 0.25) l -= (0.25 - v) * 2.0;
      const dMid = Math.abs(u - (side < 0 ? 0.36 : 0.42));
      if (dMid < 0.14 && v > 0.18 && v < 0.85) l += 0.25;
      if (Math.abs(u - 0.65) < 0.045 && v > 0.24 && v < 0.86 && ((x + y) & 1) === 0) return 1;
      if (u < 0.07 || u > 0.93) l -= 0.35;
      if (l < 0.36 && ((x + y * 2) % 4 === 0)) return 1;
      return tone(x, y, l);
    }, 2.6);

    for (let k = 5; k < steps - 2; k++) {
      const a = leftEdge[k], b = rightEdge[k];
      const a2 = leftEdge[k + 1], b2 = rightEdge[k + 1];
      const cx = a[0] + (b[0] - a[0]) * (side < 0 ? 0.65 : 0.62);
      const cy = a[1] + (b[1] - a[1]) * (side < 0 ? 0.65 : 0.62);
      const cx2 = a2[0] + (b2[0] - a2[0]) * (side < 0 ? 0.65 : 0.62);
      const cy2 = a2[1] + (b2[1] - a2[1]) * (side < 0 ? 0.65 : 0.62);
      drawLine(cx, cy, cx2, cy2, 1, 1);
    }
  }

  // Pre-bake the plump bow body & knot into an overlay sprite for ultra-fast animation!
  function buildBowOverlay() {
    buf.fill(0); msk.fill(0);
    for (const side of [-1, 1]) {
      const pts = [];
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        pts.push([78 + side * 34 + Math.cos(a) * 21, 59 + Math.sin(a) * 15]);
      }
      drawPoly(pts, (x, y) => {
        const d = Math.hypot((x - (78 + side * 34)) / 21, (y - 59) / 15);
        if (((x * 2 + y * side) % 3 === 0) && d < 0.8) return 1;
        return tone(x, y, 0.08 + d * 0.14);
      }, 2.4);
    }
    for (const side of [-1, 1]) {
      const pts = [];
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const pinch = ca * side < 0 ? 0.62 : 1.04;
        const ry = 25 * (0.48 + 0.54 * pinch) + (sa < 0 ? 2.0 : 0);
        pts.push([78 + side * (32 + ca * 24), 50 + sa * ry - (side * ca) * 4.0]);
      }
      drawPoly(pts, (x, y) => {
        const lx = (x - (78 + side * 34)) / 27;
        const ly = (y - 50) / 23;
        const out = side * lx;
        let l = 0.68 - 0.30 * ly - (side > 0 ? 0.14 : 0.04) - 0.16 * (lx * lx * 0.6 + ly * ly * 0.8);
        const crest = Math.hypot((lx + 0.18 * side) * 0.85, (ly + 0.38) * 1.45);
        if (crest < 0.62) l = 0.96;
        else if (crest < 0.82) l += 0.18;
        if (ly > 0.28) l -= (ly - 0.28) * 0.82;
        const distKnot = Math.hypot(x - (78 + side * 13), y - 52);
        if (distKnot < 16) l -= (16 - distKnot) * 0.032;
        const dFold = Math.hypot((x - (78 + side * 37)) / 16, (y - 55) / 10);
        if (out > -0.15 && dFold < 0.95 && ly > -0.15) {
          l = 0.18 + dFold * 0.18;
          if ((x - y * side) % 3 === 0) return 1;
        }
        const g = hash2(x >> 1, y >> 1);
        if (l < 0.45 && g > 0.86) l -= 0.12;
        return tone(x, y, l);
      }, 2.8);
      const kx = 78 + side * 12, ky = 52;
      drawLine(kx, ky - 4, kx + side * 19, ky - 10, 1, 2);
      drawLine(kx, ky + 4, kx + side * 21, ky + 6, 1, 2);
      drawLine(kx, ky + 1, kx + side * 14, ky - 1, 1, 1);
      for (let i = 0; i <= 12; i++) {
        const a = side < 0 ? (-2.55 + (i / 12) * 1.35) : (-1.95 + (i / 12) * 1.35);
        plot(Math.round(78 + side * 35 + Math.cos(a) * 23), Math.round(47 + Math.sin(a) * 16), 2);
        plot(Math.round(78 + side * 35 + Math.cos(a) * 23), Math.round(48 + Math.sin(a) * 16), 2);
      }
    }
    drawPoly([
      [67, 39], [78, 36], [89, 39], [92, 50], [89, 64], [78, 67], [67, 64], [64, 50]
    ], (x, y) => {
      const u = (x - 78) / 14, v = (y - 52) / 15;
      let l = 0.74 - 0.30 * u - 0.24 * v - 0.26 * (u * u * 0.8 + v * v * 0.7);
      if (Math.hypot((u + 0.24) * 1.15, (v + 0.34) * 1.35) < 0.56) l = 0.98;
      if (v > 0.52) l -= (v - 0.52) * 1.1;
      if (Math.abs(v - 0.14 - u * 0.18) < 0.06 && u > -0.6 && u < 0.5) return 1;
      return tone(x, y, l);
    }, 2.8);
    for (let dy = -3; dy <= 2; dy++) {
      for (let dx = -4; dx <= 3; dx++) {
        if ((dx * dx) / 16 + (dy * dy) / 7 <= 1) plot(74 + dx, 45 + dy, 2);
      }
    }
    const idx = [], val = [];
    for (let i = 0; i < N; i++) {
      if (buf[i]) { idx.push(i); val.push(buf[i]); }
    }
    return { idx: Int32Array.from(idx), val: Uint8Array.from(val) };
  }

  const bowSprite = buildBowOverlay();

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const swayL = Math.sin(ph) * 1.15;
    const swayR = Math.sin(ph - 0.75) * 1.15;
    const liftY = Math.round(Math.sin(ph + 0.3) * 1.5);

    buf.fill(0); msk.fill(0);
    renderTail(-1, ph, swayL);
    renderTail(1, ph - 0.85, swayR);

    // Composite pre-baked plump satin bow with gentle breathing vertical bob!
    const dyOff = liftY * S;
    for (let k = 0; k < bowSprite.idx.length; k++) {
      const ni = bowSprite.idx[k] + dyOff;
      if (ni >= 0 && ni < N) buf[ni] = bowSprite.val[k];
    }

    const sp1 = pulse(f, 4, 8, 12, 18);
    if (sp1 > 0.15) drawSparkle(45, 39 + liftY, Math.round(6 * sp1));
    const sp2 = pulse(f, 24, 28, 32, 38);
    if (sp2 > 0.15) drawSparkle(111, 41 + liftY, Math.round(6 * sp2));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_ribbon_bow_pink_mono;
},
function(){
const deco_ceramic_cat_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawOval(cx, cy, rx, ry, shadeFn, lw = 2.6, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 2;
    const xa = Math.max(4, Math.floor(cx - R)), xb = Math.min(S - 5, Math.ceil(cx + R));
    const ya = Math.max(4, Math.floor(cy - R)), yb = Math.min(S - 5, Math.ceil(cy + R));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v > 1) continue;
        const c = shadeFn(u, v, x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi + 1e-6) + xi)) inside = !inside;
    }
    return inside;
  }

  function drawPoly(pts, shadeFn, lw = 2.6) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!pointInPoly(x, y, pts)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawLine(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const hr = (w - 1) / 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      if (w <= 1) plot(cx, cy, v);
      else {
        const rn = Math.ceil(hr);
        for (let dy = -rn; dy <= rn; dy++) {
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy <= hr * hr + 0.35) plot(cx + dx, cy + dy, v);
          }
        }
      }
    }
  }

  function drawArc(cx, cy, rx, ry, a0, a1, v, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * (i / n);
      const nx = cx + Math.cos(a) * rx, ny = cy + Math.sin(a) * ry;
      drawLine(px, py, nx, ny, v, w);
      px = nx; py = ny;
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
    if (r >= 4) {
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(cx + i, cy + j, 2);
    }
  }

  function ceramicShade(u, v, x, y, glossX) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    // Pure snowy white porcelain look: reserve stipple strictly for right/lower curve!
    const ndl = clamp(-0.42 * u - 0.55 * v + 0.72 * z, 0, 1);
    let l = 0.80 + ndl * 0.28;
    if (u > 0.44 && v > 0.12) l -= (u - 0.34) * 0.45 + (v - 0.12) * 0.18;
    if (v > 0.68) l -= (v - 0.68) * 0.85;
    if (glossX !== null && Math.abs((x - glossX) + (y - 68) * 0.45) < 6 && u < 0.7 && v < 0.65) {
      l = 0.99;
    }
    if (u < 0.30 && v < 0.28 && u * u + v * v < 0.72) l = Math.max(l, 0.98);
    return tone(x, y, l);
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const breathe = Math.sin(ph) * 1.6;
    const glossX = -20 + ((f % 48) / 48) * 195;

    buf.fill(0); msk.fill(0);

    // Subtle porcelain base shadow oval beneath figurine
    drawOval(78, 128, 56, 7, (u, v, x, y) => {
      const r = u * u + v * v;
      if (r < 0.55) return tone(x, y, 0.18);
      return tone(x, y, 0.5 + r * 0.35);
    }, 0);

    // Curled ceramic tail wrapping snug on right side
    drawPoly([
      [96, 102], [118, 97], [134, 105], [136, 117], [126, 127],
      [98, 128], [86, 124], [86, 115], [116, 115], [118, 110], [99, 109]
    ], (x, y) => {
      const u = (x - 114) / 24, v = (y - 113) / 16;
      let l = 0.88 - 0.35 * v - 0.25 * Math.max(0, u);
      if (y > 121) l -= (y - 121) * 0.08;
      if (y < 105 && x > 106) l = 0.99;
      return tone(x, y, l);
    }, 2.8);

    // Plump curled ceramic body back
    const by = 99 - breathe * 0.55;
    drawOval(83, by, 44, 29 + breathe * 0.4, (u, v, x, y) => {
      return ceramicShade(u, v, x, y, glossX);
    }, 3.0);

    // Left tucked paw & right tucked paw
    drawOval(48, 119, 16, 9, (u, v, x, y) => {
      let l = 0.95 - 0.45 * Math.max(0, v) - 0.2 * Math.max(0, u);
      if (v > 0.55) l -= 0.2;
      return tone(x, y, l);
    }, 2.6);
    drawLine(43, 118, 42, 125, 1, 2);
    drawLine(51, 119, 50, 126, 1, 2);

    drawOval(78, 120, 17, 9, (u, v, x, y) => {
      let l = 0.93 - 0.48 * Math.max(0, v) - 0.18 * Math.max(0, u);
      if (v > 0.5) l -= 0.24;
      return tone(x, y, l);
    }, 2.6);
    drawLine(73, 119, 73, 126, 1, 2);
    drawLine(82, 119, 82, 126, 1, 2);

    // Red ceramic collar ribbon (deep inked halftone so bell pops!)
    const cy = 91 - breathe * 0.8;
    drawPoly([
      [42, cy - 8], [66, cy - 2], [90, cy - 10], [87, cy + 7],
      [65, cy + 16], [42, cy + 9]
    ], (x, y) => {
      const v = clamp((y - (cy - 10)) / 26, 0, 1);
      const u = clamp((x - 42) / 48, 0, 1);
      let l = 0.22 + 0.18 * Math.sin(u * Math.PI) - 0.14 * v;
      if (Math.abs(v - 0.24) < 0.08 && u > 0.15 && u < 0.85) l += 0.25;
      if (((x + y) % 3 === 0) && l < 0.35) return 1;
      return tone(x, y, l);
    }, 2.6);

    // Tiny collar ribbon side flap on left
    drawPoly([
      [42, cy + 4], [35, cy + 15], [44, cy + 14], [49, cy + 6]
    ], (x, y) => tone(x, y, 0.24), 2.4);

    // Head (drawn slightly tilted, plush cheeks)
    const hy = 58 - breathe;
    // Left Ear
    drawPoly([
      [34, hy - 14], [36, hy - 41], [61, hy - 25]
    ], (x, y) => {
      const u = (x - 44) / 14;
      return tone(x, y, 0.96 - Math.max(0, u) * 0.18);
    }, 2.9);
    // Left Inner Ear recess (soft mid stipple)
    drawPoly([
      [39, hy - 19], [40, hy - 34], [54, hy - 24]
    ], (x, y) => tone(x, y, 0.36 + (hy - 19 - y) * 0.015), 1.4);

    // Right Ear
    drawPoly([
      [75, hy - 26], [96, hy - 41], [100, hy - 12]
    ], (x, y) => {
      const u = (x - 86) / 14;
      return tone(x, y, 0.90 - Math.max(0, u) * 0.28);
    }, 2.9);
    // Right Inner Ear recess
    drawPoly([
      [81, hy - 24], [93, hy - 34], [95, hy - 17]
    ], (x, y) => tone(x, y, 0.28 + (hy - 17 - y) * 0.012), 1.4);

    // Main Head Dome
    drawOval(67, hy, 35, 31, (u, v, x, y) => {
      let l = 0.72 + clamp(-0.4 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)), 0, 1) * 0.36;
      if (u > 0.38) l -= (u - 0.38) * 0.62;
      if (v > 0.55) l -= (v - 0.55) * 0.62;
      if (u * u + v * v < 0.45 && v < 0.2) l = 0.99;
      // Moving porcelain gleam across brow
      if (Math.abs((x - glossX) + (y - hy) * 0.5) < 5.5 && v < 0.35 && u < 0.55) l = 0.99;
      // Soft dainty blush halftone cheeks
      if (Math.hypot((u + 0.52) * 1.4, (v - 0.22) * 1.9) < 0.30) l = Math.min(l, 0.72);
      if (Math.hypot((u - 0.42) * 1.4, (v - 0.20) * 1.9) < 0.30) l = Math.min(l, 0.66);
      return tone(x, y, l);
    }, 3.0, -0.06);

    // Subtle porcelain specular comma arc on upper-left brow
    drawArc(52, hy - 12, 13, 10, 3.35, 4.45, 1, 1);
    drawArc(52, hy - 10, 12, 9, 3.4, 4.35, 2, 2);

    // Peaceful curved closed sleeping eyes
    drawArc(48, hy + 2, 7.5, 4.8, 0.25, Math.PI - 0.25, 1, 2.5);
    drawArc(77, hy + 1, 7.5, 4.8, 0.25, Math.PI - 0.25, 1, 2.5);
    // Tiny cute eyelash ticks
    drawLine(40, hy + 3, 38, hy + 1, 1, 1);
    drawLine(84, hy + 2, 87, hy + 0, 1, 1);

    // Delicate blush diagonal tick lines
    drawLine(39, hy + 11, 41, hy + 8, 1, 1);
    drawLine(44, hy + 12, 46, hy + 9, 1, 1);
    drawLine(78, hy + 11, 80, hy + 8, 1, 1);
    drawLine(83, hy + 10, 85, hy + 7, 1, 1);

    // Tiny triangular nose & cozy sleeping cat mouth
    drawPoly([[60, hy + 8], [65, hy + 8], [62.5, hy + 12]], () => 1, 0.8);
    drawArc(58.5, hy + 13.5, 4.0, 3.4, 0.15, Math.PI - 0.1, 1, 1.8);
    drawArc(66.5, hy + 13.5, 4.0, 3.4, 0.1, Math.PI - 0.15, 1, 1.8);

    // Golden/red round ceramic bell at chest (gleaming bright white highlight!)
    const bellY = cy + 12;
    drawOval(64, bellY, 10.5, 10.5, (u, v, x, y) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = clamp(-0.45 * u - 0.55 * v + 0.72 * z, 0, 1);
      l = l > 0.7 ? 0.99 : l > 0.4 ? 0.72 : l > 0.18 ? 0.34 : 0.08;
      // Bell ring groove
      if (Math.abs(v - 0.15) < 0.11) l = 0.05;
      // Bottom keyhole slit
      if (Math.hypot(u, v - 0.55) < 0.20) return 1;
      if (v > 0.55 && Math.abs(u) < 0.09) return 1;
      return tone(x, y, l);
    }, 2.6);

    // Crisp ear sheen dot & cheek ceramic twinkle
    const spBell = pulse(f, 8, 13, 19, 27);
    if (spBell > 0.15) drawSparkle(61, bellY - 3, Math.round(9 * spBell));
    const spBack = pulse(f, 28, 33, 37, 44);
    if (spBack > 0.15) drawSparkle(108, Math.round(by - 14), Math.round(6 * spBack));

    // Tiny soft sleeping "z" dot sparkles floating upward
    const zFloat = (f % 48) / 48;
    const zy = Math.round(30 - zFloat * 14);
    if (zy > 10 && f > 6 && f < 42) {
      drawSparkle(114, zy, 3 + (f % 16 < 8 ? 1 : 0));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_ceramic_cat_mono;
},
function(){
const deco_framed_art_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function fillDisc(cx, cy, r, v) {
    const rn = Math.ceil(r);
    const r2 = r * r + 0.3;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= r2) plot(Math.round(cx + dx), Math.round(cy + dy), v);
      }
    }
  }

  function drawLine(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const hr = (w - 1) / 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      if (w <= 1) plot(cx, cy, v);
      else fillDisc(cx, cy, hr, v);
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
    if (r >= 4) {
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(cx + i, cy + j, 2);
    }
  }

  function rosette(cx, cy, r) {
    fillDisc(cx, cy, r + 2.2, 1);
    fillDisc(cx, cy, r, 2);
    fillDisc(cx, cy, r - 2.4, 1);
    fillDisc(cx, cy, r - 4.0, 2);
    plot(cx - 2, cy - 2, 2);
    plot(cx + 2, cy + 2, 1);
  }

  // Pre-bake static ornate frame & twilight landscape into base buffer
  const base = new Uint8Array(N);
  const fx0 = 22, fy0 = 33, fx1 = 134, fy1 = 136; // frame outer box
  const ix0 = 39, iy0 = 50, ix1 = 117, iy1 = 119; // painting inner box

  // Hanging wire triangle & top wall nail
  for (let pass = 0; pass < 2; pass++) {
    const col = pass === 0 ? 1 : 2;
    const w = pass === 0 ? 5 : 2;
    drawLine(78, 16, 46, fy0 + 2, col, w);
    drawLine(78, 16, 110, fy0 + 2, col, w);
  }
  // Ornate little crown crest on top center of frame
  fillDisc(78, 16, 6.2, 1);
  fillDisc(78, 16, 3.6, 2);
  fillDisc(78, 15, 1.5, 1);
  // Decorative side bead loops at frame anchor points
  for (const ax of [46, 110]) {
    fillDisc(ax, fy0 + 1, 4.5, 1);
    fillDisc(ax, fy0 + 1, 2.2, 2);
  }

  // Ornate gilded molding frame with 4 beveled steps + carved scroll beading
  for (let y = fy0 - 2; y <= fy1 + 2; y++) {
    for (let x = fx0 - 2; x <= fx1 + 2; x++) {
      if (x >= ix0 && x <= ix1 && y >= iy0 && y <= iy1) continue;
      // Outer ink border
      if (x < fx0 || x > fx1 || y < fy0 || y > fy1) {
        plot(x, y, 1);
        continue;
      }
      // Corner miter coordinates
      const dTop = y - fy0, dBot = fy1 - y, dLeft = x - fx0, dRight = fx1 - x;
      const d = Math.min(dTop, dBot, dLeft, dRight);
      let isTop = dTop === d, isBot = dBot === d, isLeft = dLeft === d, isRight = dRight === d;

      // Determine miter shading value (bright top-left, rich mid-right, dark bottom)
      let baseL = isTop ? 0.86 : isLeft ? 0.72 : isRight ? 0.42 : 0.24;
      // Molded profile ridges from outer edge inward
      if (d < 2) {
        plot(x, y, 1); continue;
      } else if (d < 5) {
        baseL += 0.18;
      } else if (d < 7) {
        baseL -= 0.46; // carved groove line
      } else if (d < 12) {
        // Beaded pearl molding channel
        const pos = (isTop || isBot) ? x : y;
        const bead = Math.abs((pos % 9) - 4.5);
        if (bead < 2.2) baseL += 0.30;
        else if (bead > 3.6) baseL -= 0.35;
      } else if (d < 14) {
        plot(x, y, 1); continue;
      } else if (d < 17) {
        // Inner mat fillet (crisp bright gilt bevel!)
        baseL = isTop || isLeft ? 0.96 : 0.45;
      }
      // Dark shadow lip right inside inner opening
      if (d === 16 && (isBot || isRight)) baseL = 0.08;
      plot(x, y, tone(x, y, baseL));
    }
  }

  // Ornate corner medallions / rosettes on all 4 corners
  rosette(fx0 + 7, fy0 + 7, 6.2);
  rosette(fx1 - 7, fy0 + 7, 6.2);
  rosette(fx0 + 7, fy1 - 7, 6.2);
  rosette(fx1 - 7, fy1 - 7, 6.2);

  // Small gilded crown crest clasp at middle of top rail
  for (let dx = -12; dx <= 12; dx++) {
    const h = Math.round(Math.cos(dx / 12 * Math.PI * 0.5) * 6);
    for (let dy = -h; dy <= 2; dy++) {
      const py = fy0 + dy;
      if (Math.abs(dx) === 12 || dy === -h || dy === 2) plot(78 + dx, py, 1);
      else plot(78 + dx, py, dy < -1 ? 2 : tone(78 + dx, py, 0.55));
    }
  }

  // Inner twilight mountain landscape painting
  function ridgeFar(x) {
    const u = (x - ix0) / (ix1 - ix0);
    return iy0 + 47 - Math.sin(u * Math.PI * 2.1 - 0.5) * 9 - Math.max(0, 1 - Math.abs(u - 0.62) * 3.8) * 10;
  }
  function ridgeNear(x) {
    const u = (x - ix0) / (ix1 - ix0);
    return iy0 + 57 - Math.max(0, 1 - Math.abs(u - 0.34) * 3.4) * 14 - Math.max(0, 1 - Math.abs(u - 0.78) * 4.0) * 11;
  }

  for (let y = iy0; y <= iy1; y++) {
    for (let x = ix0; x <= ix1; x++) {
      if (x === ix0 || x === ix1 || y === iy0 || y === iy1) {
        plot(x, y, 1); continue;
      }
      const rf = ridgeFar(x), rn = ridgeNear(x);
      if (y < rf) {
        // Dusk sky gradient: deep indigo ink top fading softly to luminous twilight horizon
        const v = (y - iy0) / Math.max(1, rf - iy0);
        let l = 0.04 + Math.pow(v, 1.45) * 0.78;
        // Soft dusk cloud wisps near horizon
        if (v > 0.62 && v < 0.85) {
          const wave = Math.sin(x * 0.14 + y * 0.25);
          if (wave > 0.6) l += 0.22;
        }
        plot(x, y, tone(x, y, l));
      } else if (y < rn) {
        // Far distant mountain range: airy mid-tone slope hatching
        const h = (y - rf) / Math.max(1, rn - rf);
        const slope = ridgeFar(x + 1) - ridgeFar(x - 1);
        let l = slope < 0 ? 0.44 : 0.26;
        if (y - rf < 2) l = slope < 0 ? 0.82 : 0.16; // crisp rim ridge
        if ((x - y) % 4 === 0 && l < 0.4) plot(x, y, 1);
        else plot(x, y, tone(x, y, l - h * 0.08));
      } else {
        // Foreground dark silhouette mountains with woodcut slope strokes
        const slope = ridgeNear(x + 1) - ridgeNear(x - 1);
        let l = slope < 0 ? 0.16 : 0.04;
        if (y - rn < 2.2) l = slope < 0 ? 0.56 : 0.08; // faint moonlit edge on left slope
        if (l > 0.1 && ((x + y) % 3 === 0)) plot(x, y, 1);
        else plot(x, y, tone(x, y, l));
      }
    }
  }

  // Crisp glowing crescent moon in upper-right dusk sky
  const mx = 96, my = 69, mr = 10.5;
  for (let y = my - 13; y <= my + 13; y++) {
    for (let x = mx - 13; x <= mx + 13; x++) {
      const d1 = Math.hypot(x - mx, y - my);
      const d2 = Math.hypot(x - (mx - 4.2), y - (my - 2.6));
      if (d1 <= mr && d2 >= mr * 0.82) plot(x, y, 2);
      else if (d1 <= mr + 1.8 && d2 >= mr * 0.72) {
        // Crisp ink separation halo so crescent glows brightly
        if (hash2(x, y) > 0.25 && ((x + y) & 1) === 0) plot(x, y, 1);
      }
    }
  }

  // Static tiny stars scattered in dusk sky
  const skyStars = [
    [47, 58, 0], [60, 62, 12], [75, 57, 22], [53, 73, 30], [83, 76, 6], [108, 57, 18], [68, 70, 38]
  ];
  for (const [sx, sy] of skyStars) plot(sx, sy, 2);

  base.set(buf);

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);

    // Gentle sky star twinkles
    for (const [sx, sy, lag] of skyStars) {
      const p = pulse((f - lag + 48) % 48, 0, 3, 5, 10);
      if (p > 0.35) {
        plot(sx - 1, sy, 2); plot(sx + 1, sy, 2);
        plot(sx, sy - 1, 2); plot(sx, sy + 1, 2);
      }
      if (p > 0.75) {
        plot(sx - 2, sy, 2); plot(sx + 2, sy, 2);
        plot(sx, sy - 2, 2); plot(sx, sy + 2, 2);
      }
    }

    // Moon twinkle sparkle & subtle diagonal sheen gliding across top-left frame molding
    const spMoon = pulse(f, 4, 9, 13, 21);
    if (spMoon > 0.15) drawSparkle(101, 66, Math.round(7 * spMoon));

    const spCornerL = pulse(f, 18, 22, 26, 33);
    if (spCornerL > 0.15) drawSparkle(fx0 + 5, fy0 + 5, Math.round(9 * spCornerL));

    const spCornerR = pulse(f, 34, 38, 41, 47);
    if (spCornerR > 0.15) drawSparkle(fx1 - 5, fy1 - 5, Math.round(8 * spCornerR));

    // Subtle specular wave moving along upper gilt frame edge
    const sxWave = fx0 + 18 + Math.round((f / 48) * 80);
    for (let dx = -6; dx <= 6; dx++) {
      const xx = sxWave + dx;
      if (xx > fx0 + 16 && xx < fx1 - 16) {
        plot(xx, fy0 + 3, 2);
        plot(xx, fy0 + 4, 2);
      }
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_framed_art_mono;
},
function(){
const deco_potpourri_bowl_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawOval(cx, cy, rx, ry, shadeFn, lw = 2.4, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 2;
    const xa = Math.max(4, Math.floor(cx - R)), xb = Math.min(S - 5, Math.ceil(cx + R));
    const ya = Math.max(4, Math.floor(cy - R)), yb = Math.min(S - 5, Math.ceil(cy + R));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v > 1) continue;
        const c = shadeFn(u, v, x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi + 1e-6) + xi)) inside = !inside;
    }
    return inside;
  }

  function drawPoly(pts, shadeFn, lw = 2.2) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!pointInPoly(x, y, pts)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  function drawMote(cx, cy, r) {
    const rn = Math.ceil(r + 1.5);
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) plot(Math.round(cx + dx), Math.round(cy + dy), 2);
        else if (d <= r + 1.4) plot(Math.round(cx + dx), Math.round(cy + dy), 1);
      }
    }
  }

  // Pre-bake lush bowl + dried flower petals + berries
  const base = new Uint8Array(N);

  // Subtle glass bowl cast shadow base
  drawOval(78, 129, 44, 7, (u, v, x, y) => tone(x, y, 0.24 + (u * u + v * v) * 0.5), 0);

  // Inside back lip of glass bowl
  drawOval(78, 72, 58, 22, (u, v, x, y) => {
    const l = 0.22 + (u < -0.1 ? 0.22 : 0) + (v < -0.5 ? 0.35 : 0);
    return tone(x, y, l);
  }, 2.8);

  // Delicate dark dried leaves peeking around edges
  const leaves = [
    [[29, 76], [24, 57], [38, 63], [39, 78]],
    [[119, 69], [129, 54], [116, 52], [110, 68]],
    [[56, 55], [47, 42], [63, 47], [65, 58]],
    [[101, 56], [108, 41], [95, 45], [91, 57]]
  ];
  for (const lf of leaves) {
    drawPoly(lf, (x, y) => ((x + y) % 3 === 0 ? 1 : tone(x, y, 0.16)), 2.0);
  }

  // Mound of dried flower petals: alternating light stippled pink petals & cross-hatched violet petals
  const petals = [
    [47, 68, 14, 9, -0.3, 0.86],
    [108, 68, 15, 9, 0.25, 0.42],
    [66, 61, 15, 10, -0.2, 0.90],
    [91, 61, 15, 10, 0.3, 0.82],
    [79, 56, 14, 9, 0.05, 0.46],
    [42, 74, 13, 8, -0.45, 0.38],
    [114, 74, 13, 8, 0.4, 0.88],
    [56, 72, 16, 9, 0.15, 0.92],
    [99, 71, 16, 9, -0.18, 0.44],
    [77, 67, 17, 10, -0.08, 0.86],
    [62, 77, 14, 8, 0.25, 0.45],
    [94, 77, 14, 8, -0.22, 0.90],
    [78, 76, 15, 9, 0.05, 0.84],
    [48, 79, 13, 7, 0.1, 0.92],
    [107, 79, 13, 7, -0.12, 0.42]
  ];
  for (const [px, py, rx, ry, rot, bright] of petals) {
    drawOval(px, py, rx, ry, (u, v, x, y) => {
      let l = bright - Math.max(0, v) * 0.28 - Math.max(0, u) * 0.14;
      // Dried petal delicate radial crease texture
      if (bright < 0.6 && ((x - y) % 4 === 0)) return 1;
      if (v < -0.25 && Math.abs(u) < 0.55) l = Math.min(0.99, l + 0.16);
      return tone(x, y, l);
    }, 2.0, rot);
  }

  // Round dark aromatic berries with crisp glossy white specular highlight
  const berries = [
    [66, 65, 6.2],
    [93, 68, 6.0],
    [80, 58, 5.2],
    [50, 72, 5.2],
    [106, 74, 5.2],
    [78, 76, 5.6]
  ];
  for (const [bx, by, r] of berries) {
    drawOval(bx, by, r, r, (u, v) => {
      if (Math.hypot(u + 0.36, v + 0.36) < 0.22) return 2;
      if (u + v < -0.35 && Math.hypot(u, v) < 0.68) return tone(bx + u, by + v, 0.34);
      return 1;
    }, 1.8);
  }

  // Flared white glass pedestal foot base
  drawPoly([
    [53, 118], [103, 118], [107, 127], [49, 127]
  ], (x, y) => {
    const u = (x - 78) / 29;
    let l = 0.78 - 0.32 * Math.max(0, u) - 0.18 * (y > 122 ? 1 : 0);
    if (u < -0.35 && u > -0.75) l = 0.99;
    if (u > 0.62) l = 0.18;
    return tone(x, y, l);
  }, 2.6);

  // Translucent white glass bowl belly (front half curving below y=72 rim)
  const bowlPts = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28;
    const a = t * Math.PI;
    bowlPts.push([78 - Math.cos(a) * 58, 76 + Math.sin(a) * 47]);
  }
  bowlPts.push([126, 79], [106, 86], [78, 88], [50, 86], [30, 79]);
  drawPoly(bowlPts, (x, y) => {
    const u = (x - 78) / 58;
    const v = clamp((y - 76) / 47, 0, 1);
    const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85));
    let l = 0.72 + (-0.38 * u - 0.25 * v + 0.32 * z) * 0.52;
    // Crisp dark rim shadow right underneath the hanging petals
    if (y - (78 + Math.sqrt(Math.max(0, 1 - u * u)) * 9) < 4) l -= 0.44;
    // Gorgeous sweeping white glass specular reflection band on left curve
    const refl = Math.abs(u + 0.56 - v * 0.18);
    if (refl < 0.12 && v > 0.14 && v < 0.82) l = 0.99;
    // Second thinner crisp reflection sliver on right glass belly
    if (Math.abs(u - 0.64 + v * 0.12) < 0.05 && v > 0.2 && v < 0.72) l = 0.96;
    // Cool deeper underside shadow toward bottom glass curve
    if (v > 0.74) l -= (v - 0.74) * 1.4;
    if (u > 0.35 && v > 0.35) l -= (u - 0.35) * 0.45;
    return tone(x, y, l);
  }, 3.0);

  // Crisp bright white thick front glass lip edge
  for (let i = 0; i <= 52; i++) {
    const t = i / 52;
    const a = t * Math.PI;
    const lx = Math.round(78 - Math.cos(a) * 57);
    const ly = Math.round(76 + Math.sin(a) * 12);
    plot(lx, ly, 1);
    plot(lx, ly + 1, 2);
    plot(lx, ly + 2, 2);
    plot(lx, ly + 3, 2);
    plot(lx, ly + 4, 1);
  }

  base.set(buf);

  const motes = [
    [49, 44, 0, 2.2, 10],
    [76, 36, 12, 2.6, 14],
    [104, 42, 24, 2.0, 11],
    [62, 48, 34, 1.8, 12],
    [92, 46, 40, 2.1, 13]
  ];

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);

    // Floating fragrant light motes gently rising & swaying above petals
    for (const [bx, by, lag, rad, amp] of motes) {
      const t = ((f - lag + 48) % 48) / 48;
      if (t < 0.85) {
        const u = t / 0.85;
        const y = by + 6 - u * 31;
        const x = bx + Math.sin(u * Math.PI * 2 + lag) * (amp * 0.42);
        const r = rad * Math.sin(u * Math.PI);
        if (r > 0.7) drawMote(x, y, r);
      }
    }

    // Crisp scent star sparkles twinkling above flower mound
    const s1 = pulse(f, 2, 7, 11, 18);
    if (s1 > 0.2) drawSparkle(56, 34, Math.round(7 * s1));
    const s2 = pulse(f, 18, 23, 27, 34);
    if (s2 > 0.2) drawSparkle(98, 30, Math.round(8 * s2));
    const s3 = pulse(f, 34, 39, 42, 47);
    if (s3 > 0.2) drawSparkle(74, 24, Math.round(6 * s3));

    // Tiny specular gleam winking on top berry & glass rim
    const s4 = pulse(f, 10, 14, 16, 22);
    if (s4 > 0.35) drawSparkle(48, 92, Math.round(4 * s4));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_potpourri_bowl_mono;
},
function(){
const mat_wood_plank_stack_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi + 1e-6) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawPoly(pts, shadeFn, lw = 2.4) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!pointInPoly(x, y, pts)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  // Helper to convert quad pixel (x,y) to local (u,v) in 0..1 using bilinear-ish projection
  function drawPlank(ax, ay, bx, by, cx, cy, thick, hasKnot, seed) {
    const dx = cx - bx, dy = cy - by;
    const d0 = [ax, ay], d1 = [bx, by], d2 = [cx, cy], d3 = [ax + dx, ay + dy];
    const b0 = [d0[0], d0[1] + thick], b1 = [d1[0], d1[1] + thick], b2 = [d2[0], d2[1] + thick];
    const b3 = [d3[0], d3[1] + thick];

    const uLen2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
    const vLen2 = dx * dx + dy * dy || 1;

    // 1. Long front face (d3 -> d2 -> b2 -> b3) OR (d0 -> d1 -> b1 -> b0) depending on lower edge
    const side1Front = d3[1] + d2[1] > d0[1] + d1[1];
    const sideA = side1Front ? [d3, d2, b2, b3] : [d0, d1, b1, b0];
    const endFace = d2[0] > d0[0] ? [d1, d2, b2, b1] : [d0, d3, b3, b0];

    // Draw long front side face (medium woodcut shade with lengthwise grain lines)
    drawPoly(sideA, (x, y) => {
      const origin = sideA[0], far = sideA[1];
      const u = clamp(((x - origin[0]) * (far[0] - origin[0]) + (y - origin[1]) * (far[1] - origin[1])) / uLen2, 0, 1);
      const yTop = origin[1] + u * (far[1] - origin[1]);
      const v = clamp((y - yTop) / thick, 0, 1);
      let l = 0.56 - v * 0.24 - u * 0.14;
      const g = Math.sin(v * 18 + Math.sin(u * 6 + seed) * 1.4);
      if (g > 0.72) l -= 0.24;
      if (v < 0.18) l = 0.92; // crisp white bevel lip
      if (v > 0.85) l -= 0.18;
      return tone(x, y, l);
    }, 2.4);

    // Draw end-grain cross-section face (rich dark rings!)
    drawPoly(endFace, (x, y) => {
      const p0 = endFace[0], p1 = endFace[1];
      const u = clamp(((x - p0[0]) * (p1[0] - p0[0]) + (y - p0[1]) * (p1[1] - p0[1])) / vLen2, 0, 1);
      const yTop = p0[1] + u * (p1[1] - p0[1]);
      const v = clamp((y - yTop) / thick, 0, 1);
      const r = Math.hypot((u - 0.52) * 1.1, (v - 0.48) * 1.65);
      const rings = Math.sin(r * 16 + seed) > 0.35;
      let l = 0.34 - v * 0.14 + (u < 0.12 ? 0.14 : 0);
      if (rings) l -= 0.22;
      if (v < 0.15) l += 0.22;
      return tone(x, y, l);
    }, 2.4);

    // Draw broad sunlit top face (crisp wood grain + optional oval dark knot)
    drawPoly([d0, d1, d2, d3], (x, y) => {
      // Solve affine inverse from d0, (d1-d0), (d3-d0)
      const px = x - d0[0], py = y - d0[1];
      const ux = d1[0] - d0[0], uy = d1[1] - d0[1];
      const det = ux * dy - uy * dx || 1;
      const u = clamp((px * dy - py * dx) / det, 0, 1);
      const v = clamp((ux * py - uy * px) / det, 0, 1);

      let l = 0.84 - v * 0.14 - u * 0.10;
      // Organic flowing wood grain curving around knot
      let warp = Math.sin(u * 5.2 + seed) * 0.45 + Math.cos(v * 3.1 + seed * 2) * 0.25;
      if (hasKnot) {
        const ku = (u - 0.67) * 3.8, kv = (v - 0.46) * 3.2;
        const kr = Math.hypot(ku, kv);
        if (kr < 0.34) return 1;
        if (kr < 0.56) return tone(x, y, 0.25 + (kr - 0.34) * 1.5);
        warp += Math.exp(-kr * kr * 1.2) * (v > 0.46 ? 0.8 : -0.8);
      }
      const grain = Math.sin((v * 11 + warp) * Math.PI);
      if (grain > 0.70) l -= 0.46;
      else if (grain > 0.46) l -= 0.16;
      // Crisp bright sunlit leading edge
      if (v < 0.08 || u < 0.05) l = 0.98;
      if (v > 0.92 || u > 0.95) l -= 0.20;
      return tone(x, y, l);
    }, 2.6);
  }

  // Pre-bake base stack & record plank mask so glossy sheen glides strictly inside wood!
  const base = new Uint8Array(N);

  // Subtle floor shadow under bottom plank
  drawPoly([[16, 118], [94, 138], [139, 108], [62, 88]], (x, y) => tone(x, y, 0.22 + ((x + y) & 1) * 0.12), 0);

  // Bottom plank (angled down-right, shifted right for unmistakable staggered ends)
  drawPlank(26, 94, 96, 116, 136, 92, 18, false, 1.3);
  // Middle plank (shifted slightly left & angled flatter for crisp silhouette separation)
  drawPlank(18, 63, 100, 82, 132, 57, 18, false, 2.7);
  // Top plank (fresh sunlit centerpiece with characteristic wood knot!)
  drawPlank(52, 18, 130, 42, 94, 67, 17, true, 0.4);

  base.set(buf);

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.set(base);

    // Sleek diagonal specular sheen band sliding smoothly across wood surfaces
    const pos = -28 + (f / 36) * 230;
    for (let y = 16; y <= 136; y++) {
      for (let x = 16; x <= 140; x++) {
        const i = y * S + x;
        if (base[i] === 0) continue;
        // Skip hard outer silhouette ink (keep interior clean!)
        if (base[i - 1] === 0 || base[i + 1] === 0 || base[i - S] === 0 || base[i + S] === 0) continue;
        const d = (x + y * 0.72) - pos;
        if (Math.abs(d) < 5.5) {
          buf[i] = 2;
        } else if (Math.abs(d) < 9.5 && bayer(x, y) > 0.45) {
          buf[i] = 2;
        }
      }
    }

    // Crisp little glint sparkles catching top plank corners
    const sp1 = pulse(f, 8, 12, 15, 20);
    if (sp1 > 0.15) drawSparkle(57, 22, Math.round(7 * sp1));
    const sp2 = pulse(f, 20, 24, 27, 32);
    if (sp2 > 0.15) drawSparkle(100, 68, Math.round(6 * sp2));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_wood_plank_stack_mono;
},
function(){
const mat_gold_nugget_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi + 1e-6) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawPoly(pts, shadeFn, lw = 0) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!pointInPoly(x, y, pts)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawLine(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const hr = (w - 1) / 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      if (w <= 1) plot(cx, cy, v);
      else {
        const rn = Math.ceil(hr);
        for (let dy = -rn; dy <= rn; dy++) {
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy <= hr * hr + 0.35) plot(cx + dx, cy + dy, v);
          }
        }
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
    if (r >= 4) {
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(cx + i, cy + j, 2);
    }
  }

  // Faceted natural gold nugget vertices & planes
  const base = new Uint8Array(N);
  const outer = [
    [60, 22], [86, 20], [110, 35], [129, 52], [134, 79], [130, 108],
    [104, 126], [70, 132], [44, 122], [32, 114], [19, 102], [23, 86],
    [30, 62], [36, 40]
  ];

  // Outer silhouette ink shell
  drawPoly(outer, () => 1, 3.0);

  // Subtle metallic plane facets: [pts, loLight, hiLight, hatchType] — bright gleaming gold!
  const facets = [
    // Bright sunlit upper-left crown plane
    { pts: [[60, 22], [86, 20], [82, 46], [49, 50], [36, 40]], lo: 0.94, hi: 0.99, h: 0 },
    // Upper-left sloped shoulder
    { pts: [[36, 40], [49, 50], [48, 80], [28, 82], [30, 62]], lo: 0.80, hi: 0.98, h: 0 },
    // Upper-right sunlit bevel plane
    { pts: [[86, 20], [110, 35], [98, 57], [82, 46]], lo: 0.84, hi: 0.98, h: 0 },
    // Far-right upper rock facet
    { pts: [[110, 35], [129, 52], [116, 75], [98, 57]], lo: 0.48, hi: 0.72, h: 1 },
    // Prominent center-front gleaming face
    { pts: [[49, 50], [82, 46], [98, 57], [84, 92], [48, 80]], lo: 0.72, hi: 0.94, h: 0 },
    // Right mid-shadow facet
    { pts: [[98, 57], [116, 75], [107, 106], [84, 92]], lo: 0.40, hi: 0.64, h: 1 },
    // Far-right deep metallic wall
    { pts: [[116, 75], [129, 52], [134, 79], [130, 108], [107, 106]], lo: 0.22, hi: 0.42, h: 2 },
    // Lower-left sloped bright bevel
    { pts: [[48, 80], [84, 92], [70, 114], [44, 108]], lo: 0.62, hi: 0.84, h: 0 },
    // Deep recessed underside left-bottom
    { pts: [[44, 108], [70, 114], [70, 132], [44, 122]], lo: 0.26, hi: 0.44, h: 2 },
    // Underside center-right shadow facet
    { pts: [[70, 114], [84, 92], [107, 106], [104, 126], [70, 132]], lo: 0.28, hi: 0.50, h: 1 },
    // Deep bottom-right corner bevel
    { pts: [[107, 106], [130, 108], [104, 126]], lo: 0.14, hi: 0.28, h: 2 },
    // Protruding small crystal node on lower-left (signature motif!)
    { pts: [[23, 86], [34, 82], [38, 97], [32, 114], [19, 102]], lo: 0.86, hi: 0.99, h: 0 },
    { pts: [[34, 82], [48, 80], [44, 108], [32, 114], [38, 97]], lo: 0.46, hi: 0.72, h: 1 }
  ];

  for (const f of facets) {
    drawPoly(f.pts, (x, y) => {
      const u = clamp((x - 20) / 114, 0, 1);
      const v = clamp((y - 20) / 112, 0, 1);
      let l = f.hi - (f.hi - f.lo) * clamp(u * 0.55 + v * 0.45, 0, 1);
      if (f.h === 2 && ((x - y) % 4 === 0)) return 1;
      if (f.h === 3 && ((x + y) % 3 === 0 || (x - y) % 5 === 0)) return 1;
      return tone(x, y, l);
    }, 0);
  }

  // Sharp engraved facet crease lines & bright gleaming white bevel edges!
  const creases = [
    [[60, 22], [49, 50], 2],
    [[86, 20], [82, 46], 2],
    [[49, 50], [82, 46], 2],
    [[82, 46], [98, 57], 2],
    [[49, 50], [48, 80], 2],
    [[48, 80], [84, 92], 1],
    [[84, 92], [98, 57], 1],
    [[98, 57], [116, 75], 1],
    [[84, 92], [107, 106], 1],
    [[48, 80], [70, 114], 1],
    [[70, 114], [84, 92], 1],
    [[116, 75], [107, 106], 1],
    [[34, 82], [38, 97], 1],
    [[38, 97], [32, 114], 1],
    [[23, 86], [34, 82], 2],
    [[36, 40], [49, 50], 2],
    [[110, 35], [98, 57], 1],
    [[107, 106], [130, 108], 1]
  ];
  for (const [a, b, col] of creases) {
    drawLine(a[0], a[1], b[0], b[1], 1, 2);
    if (col === 2) drawLine(a[0] + 1, a[1] + 1, b[0] + 1, b[1] + 1, 2, 1.5);
  }

  // Extra crisp white specular streaks hugging sunlit ridges
  drawLine(61, 25, 83, 24, 2, 2);
  drawLine(39, 43, 47, 50, 2, 2);
  drawLine(25, 89, 31, 98, 2, 2);
  drawLine(53, 54, 79, 51, 2, 2);

  base.set(buf);

  // Gleaming sparkle vertices
  const stars = [
    [66, 26, 0, 10],
    [104, 42, 12, 8],
    [25, 92, 22, 8],
    [82, 50, 31, 9],
    [118, 76, 40, 7]
  ];

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);

    // Subtle shifting metallic sheen across the central bright facet
    const pos = 30 + (f / 48) * 140;
    for (let y = 40; y <= 98; y++) {
      for (let x = 40; x <= 105; x++) {
        const i = y * S + x;
        if (base[i] === 0) continue;
        if (Math.abs((x + y * 0.6) - pos) < 4.0 && base[i] === 1 && ((x + y) & 1) === 0) {
          buf[i] = 2;
        }
      }
    }

    // Sequential crisp star bursts on nugget corners
    for (const [sx, sy, lag, maxR] of stars) {
      const p = pulse((f - lag + 48) % 48, 0, 4, 6, 13);
      if (p > 0.12) drawSparkle(sx, sy, Math.round(maxR * p));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_gold_nugget_mono;
},
function(){
const mat_silver_ore_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi + 1e-6) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawPoly(pts, shadeFn, lw = 0) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!pointInPoly(x, y, pts)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawLine(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const hr = (w - 1) / 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      if (w <= 1) plot(cx, cy, v);
      else {
        const rn = Math.ceil(hr);
        for (let dy = -rn; dy <= rn; dy++) {
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy <= hr * hr + 0.35) plot(cx + dx, cy + dy, v);
          }
        }
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
    if (r >= 4) {
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) plot(cx + i, cy + j, 2);
    }
  }

  const base = new Uint8Array(N);

  // Dark craggy host rock boulder silhouette (more jagged mineral outline!)
  const rock = [
    [54, 28], [78, 22], [100, 32], [120, 44], [135, 68], [131, 104],
    [114, 124], [76, 132], [38, 124], [21, 104], [20, 74], [31, 46]
  ];
  drawPoly(rock, (x, y) => {
    const u = (x - 76) / 60, v = (y - 78) / 56;
    let l = 0.28 - 0.14 * u - 0.18 * v;
    const n = hash2(x >> 2, y >> 2);
    if (n > 0.72) l -= 0.08;
    // Rough stone cross-hatching
    if ((x + y) % 4 === 0 && l < 0.28) return 1;
    if ((x - y) % 5 === 0 && l < 0.18) return 1;
    return tone(x, y, l);
  }, 3.2);

  // Distinct rock crag planes giving strong 3D boulder volume
  const rockPlanes = [
    { pts: [[60, 26], [96, 28], [86, 56], [48, 54], [38, 40]], l: 0.36 },
    { pts: [[22, 64], [38, 40], [48, 54], [46, 94], [19, 98]], l: 0.26 },
    { pts: [[96, 28], [122, 48], [116, 82], [86, 56]], l: 0.18 },
    { pts: [[116, 82], [136, 77], [132, 108], [108, 128], [94, 106]], l: 0.10 },
    { pts: [[32, 122], [46, 94], [94, 106], [108, 128], [68, 132]], l: 0.14 }
  ];
  for (const p of rockPlanes) {
    drawPoly(p.pts, (x, y) => {
      let l = p.l;
      if (((x - y) % 4 === 0) && l < 0.22) return 1;
      if (((x + y) % 3 === 0) && l < 0.14) return 1;
      return tone(x, y, l);
    }, 0);
  }
  // Sharp fractured ridge highlights on dark matrix stone
  drawLine(39, 41, 59, 28, 2, 1);
  drawLine(61, 28, 92, 30, 2, 1);
  drawLine(48, 54, 86, 56, 1, 2);
  drawLine(86, 56, 116, 82, 1, 2);

  // Gleaming winding silver veins slicing across the dark host rock!
  drawLine(44, 62, 62, 74, 2, 3.2);
  drawLine(62, 74, 92, 62, 2, 3.0);
  drawLine(92, 62, 112, 86, 2, 2.8);
  drawLine(50, 96, 76, 92, 2, 3.0);
  drawLine(76, 92, 104, 104, 2, 2.6);

  // Prominent protruding bright white faceted silver crystal nodes
  const nodes = [
    { pts: [[48, 54], [62, 46], [70, 56], [62, 68], [48, 66]], cx: 58, cy: 56 },
    { pts: [[86, 48], [102, 42], [112, 54], [103, 66], [88, 64]], cx: 98, cy: 54 },
    { pts: [[34, 82], [49, 76], [56, 88], [47, 102], [32, 96]], cx: 43, cy: 88 },
    { pts: [[68, 72], [86, 68], [94, 84], [81, 96], [66, 88]], cx: 79, cy: 82 },
    { pts: [[100, 82], [114, 78], [122, 92], [112, 102], [98, 96]], cx: 110, cy: 90 }
  ];
  for (const n of nodes) {
    drawPoly(n.pts, (x, y) => {
      const u = (x - n.cx) / 14, v = (y - n.cy) / 12;
      if (v < 0.08 && u < 0.35) return 2; // blazing paper-white top facet
      if (u > 0.25 && v > 0.05) return tone(x, y, 0.56); // silver mid bevel
      if (v > 0.45) return tone(x, y, 0.36);
      return 2;
    }, 2.4);
    drawLine(n.cx - 5, n.cy - 4, n.cx + 4, n.cy - 2, 2, 1.5);
  }

  base.set(buf);

  const sparkles = [
    [56, 52, 0, 9],
    [98, 48, 10, 10],
    [77, 77, 21, 9],
    [40, 84, 30, 8],
    [110, 85, 39, 8]
  ];

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);

    // Subtle crisp metallic sweep reflecting across the silver nodes
    const pos = 30 + (f / 48) * 120;
    for (const n of nodes) {
      if (Math.abs(n.cx - pos) < 12) {
        drawLine(n.cx - 4, n.cy - 5, n.cx + 5, n.cy + 3, 2, 2.5);
      }
    }

    // Sequential sharp silver glints flashing on veins & crystals
    for (const [sx, sy, lag, maxR] of sparkles) {
      const p = pulse((f - lag + 48) % 48, 0, 3, 6, 12);
      if (p > 0.14) drawSparkle(sx, sy, Math.round(maxR * p));
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_silver_ore_mono;
},
function(){
const mat_red_brick_stack_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi + 1e-6) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawPoly(pts, shadeFn, lw = 2.4) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!pointInPoly(x, y, pts)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  // Isometric brick helper: cx,cy = top center vertex
  function drawBrick(cx, cy, lw, rw, h, dimples, seed) {
    const T = [cx, cy - (lw + rw) * 0.25];
    const L = [cx - lw * 0.5, cy - (rw - lw) * 0.25];
    const R = [cx + rw * 0.5, cy - (lw - rw) * 0.25];
    const F = [cx, cy + (lw + rw) * 0.25];
    const LB = [L[0], L[1] + h];
    const RB = [R[0], R[1] + h];
    const FB = [F[0], F[1] + h];

    // Left front face (balanced mid-tone clay masonry)
    drawPoly([L, F, FB, LB], (x, y) => {
      const u = clamp((x - L[0]) / (F[0] - L[0] || 1), 0, 1);
      const yTop = L[1] + u * (F[1] - L[1]);
      const v = clamp((y - yTop) / h, 0, 1);
      let l = 0.52 - v * 0.14 - u * 0.08;
      // Porous kiln-brick pits & striations
      const n = hash2((x >> 1) + seed, (y >> 1) + seed);
      if (n > 0.87) l -= 0.34;
      if (v < 0.14) l = 0.90; // crisp bevel highlight
      if (u > 0.90) l = 0.78;
      if (v > 0.88) l -= 0.18;
      return tone(x, y, l);
    }, 2.4);

    // Right shadow face (deep cross-hatched shade!)
    drawPoly([F, R, RB, FB], (x, y) => {
      const u = clamp((x - F[0]) / (R[0] - F[0] || 1), 0, 1);
      const yTop = F[1] + u * (R[1] - F[1]);
      const v = clamp((y - yTop) / h, 0, 1);
      let l = 0.26 - v * 0.10 - u * 0.06;
      const n = hash2((x >> 1) + seed * 3, (y >> 1) + seed);
      if (n > 0.86) l -= 0.22;
      if ((x + y) % 4 === 0 && l < 0.26) return 1;
      if (v < 0.14) l += 0.20;
      return tone(x, y, l);
    }, 2.4);

    // Top sunlit face (crisp stippled light terracotta + optional brick frog dimples)
    drawPoly([T, R, F, L], (x, y) => {
      const ux = (x - T[0]) / 40, uy = (y - T[1]) / 24;
      let l = 0.76 - uy * 0.09 - ux * 0.06;
      const n = hash2((x >> 1) + seed * 5, (y >> 1) + seed * 2);
      if (n > 0.88) l -= 0.26;
      else if (n < 0.12) l += 0.14;
      // Crisp bright sunlit bevel edge near top-left & front rim
      if (Math.abs((y - L[1]) - (x - L[0]) * ((F[1] - L[1]) / (F[0] - L[0] || 1))) < 2.2) l = 0.96;
      if (Math.abs((y - T[1]) - (x - T[0]) * ((L[1] - T[1]) / (L[0] - T[0] || 1))) < 2.0) l = 0.96;
      // Optional 3 crisp recessed brick holes ("frog" dimples)
      if (dimples) {
        for (let k = -1; k <= 1; k++) {
          const hx = cx + k * 11, hy = cy + k * 4.5;
          const d = Math.hypot((x - hx) * 0.9, (y - hy) * 1.45);
          if (d < 3.4) return 1;
          if (d < 5.0 && y > hy) return 2;
        }
      }
      return tone(x, y, l);
    }, 2.6);
  }

  const base = new Uint8Array(N);

  // Crisp base floor shadow under stacked bricks
  drawPoly([[16, 108], [78, 138], [140, 106], [78, 78]], (x, y) => tone(x, y, 0.20 + ((x + y) & 1) * 0.12), 0);

  // Bottom row: two side-by-side angled bricks
  drawBrick(53, 88, 56, 48, 25, false, 11);
  drawBrick(103, 94, 56, 48, 25, false, 29);

  // Subtle dark cast shadow directly beneath overhanging top brick
  drawPoly([[48, 73], [78, 88], [112, 72], [82, 58]], (x, y) => tone(x, y, 0.08), 0);

  // Top centered interlocking brick straddling bottom bricks with frog holes!
  drawBrick(77, 50, 62, 52, 26, true, 53);

  base.set(buf);

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);

    // Subtle soft glint sweep skating along top brick leading ridge
    const pos = 30 + (f / 48) * 105;
    for (let y = 18; y <= 118; y++) {
      for (let x = 22; x <= 134; x++) {
        const i = y * S + x;
        if (base[i] === 0) continue;
        if (Math.abs((x + y * 0.5) - pos) < 3.0 && base[i] === 1 && ((x + y) & 1) === 0) {
          buf[i] = 2;
        }
      }
    }

    // Gentle crisp sparkles on masonry bevel corners
    const s1 = pulse(f, 4, 9, 13, 20);
    if (s1 > 0.15) drawSparkle(77, 22, Math.round(8 * s1));
    const s2 = pulse(f, 22, 27, 31, 37);
    if (s2 > 0.15) drawSparkle(46, 54, Math.round(7 * s2));
    const s3 = pulse(f, 36, 40, 43, 47);
    if (s3 > 0.15) drawSparkle(78, 80, Math.round(6 * s3));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_red_brick_stack_mono;
},
function(){
const mat_white_cloth_roll_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const idxBuf = new Int32Array(N);
  const valBuf = new Uint8Array(N);
  const scanMin = new Float32Array(S);
  const scanMax = new Float32Array(S);
  const clothDisc = (() => {
    const rn = 3, r2 = 2.8 * 2.8 + 0.35;
    const dx = [], dy = [];
    for (let y = -rn; y <= rn; y++) {
      for (let x = -rn; x <= rn; x++) {
        if (x * x + y * y <= r2) { dx.push(x); dy.push(y); }
      }
    }
    return { dx: Int8Array.from(dx), dy: Int8Array.from(dy), len: dx.length };
  })();
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi + 1e-6) + xi)) inside = !inside;
    }
    return inside;
  }

  function commit(idx, val, lw) {
    const rn = Math.ceil(lw);
    const r2 = lw * lw + 0.35;
    if (rn > 0) {
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const cx = i % S, cy = (i / S) | 0;
        for (let dy = -rn; dy <= rn; dy++) {
          const ny = cy + dy;
          if (ny < 3 || ny > S - 4) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = cx + dx;
            if (nx < 3 || nx > S - 4) continue;
            const ni = ny * S + nx;
            if (!msk[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      buf[i] = val[k];
      msk[i] = 0;
    }
  }

  function drawOval(cx, cy, rx, ry, shadeFn, lw = 2.6) {
    const R = Math.max(rx, ry) + 2;
    const xa = Math.max(4, Math.floor(cx - R)), xb = Math.min(S - 5, Math.ceil(cx + R));
    const ya = Math.max(4, Math.floor(cy - R)), yb = Math.min(S - 5, Math.ceil(cy + R));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        const c = shadeFn(u, v, x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function drawPoly(pts, shadeFn, lw = 2.6) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!pointInPoly(x, y, pts)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }

  function renderCoreRight(x0, y0, len, rad) {
    drawPoly([
      [x0, y0 - rad], [x0 + len, y0 - rad + 1], [x0 + len, y0 + rad + 1], [x0, y0 + rad]
    ], (x, y) => {
      const v = (y - y0) / rad;
      let l = 0.44 - v * 0.34;
      if (v < -0.25 && v > -0.68) l = 0.80;
      if ((x % 6 === 0) && v > 0.05) l -= 0.14;
      return tone(x, y, l);
    }, 2.6);
    drawOval(x0 + len, y0 + 1, rad * 0.62, rad, (u, v, x, y) => {
      const r = Math.hypot(u, v);
      let l = 0.34 - v * 0.16;
      if (Math.sin(r * 14) > 0.4) l -= 0.18;
      return tone(x, y, l);
    }, 2.6);
  }

  function renderDrapingCloth(ph) {
    // Graceful unfurled cotton sheet swaying softly in a light breeze
    const steps = 24;
    const lx = new Float32Array(steps + 1);
    const ly = new Float32Array(steps + 1);
    const rx = new Float32Array(steps + 1);
    const ry = new Float32Array(steps + 1);
    scanMin.fill(S);
    scanMax.fill(-1);
    let yMin = S, yMax = 0;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const sway = Math.sin(ph - t * 2.2) * (t * t) * 7.5;
      const foldLift = Math.sin(ph - t * 1.5) * t * 1.8;
      lx[k] = 41 + sway;
      ly[k] = 68 + t * 61 + foldLift;
      rx[k] = 110 + sway * 1.05;
      ry[k] = 68 + t * 61 - foldLift * 0.6;
      if (ly[k] < yMin) yMin = ly[k];
      if (ly[k] > yMax) yMax = ly[k];
      if (ry[k] < yMin) yMin = ry[k];
      if (ry[k] > yMax) yMax = ry[k];
    }

    function addEdge(x0, y0, x1, y1) {
      if (y0 > y1) { const tx = x0, ty = y0; x0 = x1; y0 = y1; x1 = tx; y1 = ty; }
      const dy = y1 - y0;
      const ys = Math.max(4, Math.ceil(y0));
      const ye = Math.min(S - 5, Math.floor(y1));
      if (dy < 1e-6) {
        const y = Math.round(y0);
        if (y >= 4 && y <= S - 5) {
          if (x0 < scanMin[y]) scanMin[y] = x0;
          if (x1 < scanMin[y]) scanMin[y] = x1;
          if (x0 > scanMax[y]) scanMax[y] = x0;
          if (x1 > scanMax[y]) scanMax[y] = x1;
        }
        return;
      }
      const invDy = (x1 - x0) / dy;
      for (let y = ys; y <= ye; y++) {
        const x = x0 + (y - y0) * invDy;
        if (x < scanMin[y]) scanMin[y] = x;
        if (x > scanMax[y]) scanMax[y] = x;
      }
    }

    for (let k = 0; k < steps; k++) {
      addEdge(lx[k], ly[k], lx[k + 1], ly[k + 1]);
      addEdge(rx[k], ry[k], rx[k + 1], ry[k + 1]);
    }
    addEdge(lx[0], ly[0], rx[0], ry[0]);
    addEdge(lx[steps], ly[steps], rx[steps], ry[steps]);

    const ya = Math.max(4, Math.ceil(yMin));
    const yb = Math.min(S - 5, Math.floor(yMax));
    let count = 0;
    for (let y = ya; y <= yb; y++) {
      const xl = scanMin[y];
      const xr = scanMax[y];
      if (xr < xl) continue;
      const xa = Math.max(4, Math.ceil(xl));
      const xb = Math.min(S - 5, Math.floor(xr));
      const v = clamp((y - 68) / 62, 0, 1);
      const k = clamp(Math.round(v * steps), 0, steps);
      const kxl = lx[k], kxr = rx[k];
      const invW = 1 / (kxr - kxl || 1);
      const wave = Math.sin(ph - v * 1.8) * 0.9;
      const row = y * S;
      for (let x = xa; x <= xb; x++) {
        const u = clamp((x - kxl) * invW, 0, 1);
        let l = 0.94 - u * 0.10;
        const drape = Math.sin(u * Math.PI * 2.8 + wave);
        l -= (0.5 - drape * 0.5) * (0.14 + v * 0.12);
        if (v < 0.22) l -= (0.22 - v) * 2.8;
        if (u > 0.86) l -= (u - 0.86) * 2.2;
        let c;
        if (v > 0.87 && v < 0.91 && (Math.round(u * 38) % 2 === 0)) {
          c = 1;
        } else if (l < 0.72 && ((x % 4 === 0 && y % 2 === 0) || (y % 4 === 0 && x % 2 === 0))) {
          c = 1;
        } else {
          c = tone(x, y, l);
        }
        const i = row + x;
        idxBuf[count] = i;
        valBuf[count] = c;
        msk[i] = 1;
        count++;
      }
    }

    const ddx = clothDisc.dx, ddy = clothDisc.dy, dlen = clothDisc.len;
    for (let k = 0; k < count; k++) {
      const i = idxBuf[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const cx = i % S, cy = (i / S) | 0;
      for (let d = 0; d < dlen; d++) {
        const nx = cx + ddx[d], ny = cy + ddy[d];
        if (nx < 3 || ny < 3 || nx > S - 4 || ny > S - 4) continue;
        const ni = ny * S + nx;
        if (!msk[ni]) buf[ni] = 1;
      }
    }
    for (let k = 0; k < count; k++) {
      const i = idxBuf[k];
      buf[i] = valBuf[k];
      msk[i] = 0;
    }

    // Subtle crisp left highlight edge line
    for (let k = 4; k < steps; k++) {
      plot(Math.round(lx[k]) + 3, Math.round(ly[k]), 2);
      plot(Math.round(lx[k]) + 4, Math.round(ly[k]), 2);
    }
  }

  // Pre-render static background and foreground layers once at init
  buf.fill(0); msk.fill(0);
  // Soft cast floor shadow behind cloth sheet
  drawPoly([[36, 126], [118, 126], [124, 134], [42, 134]], (x, y) => tone(x, y, 0.34), 0);
  // Right protruding wooden dowel rod (dark turned wood grain contrast!)
  renderCoreRight(114, 52, 22, 10.5);
  const bgBuf = new Uint8Array(buf);

  buf.fill(0); msk.fill(0);
  // Main plump rolled white cotton cloth cylinder body
  drawPoly([
    [34, 24], [116, 24], [116, 76], [34, 76]
  ], (x, y) => {
    const u = (x - 34) / 82;
    const v = (y - 50) / 26;
    const z = Math.sqrt(Math.max(0, 1 - v * v));
    let l = 0.62 + clamp(-0.55 * v + 0.72 * z, 0, 1) * 0.44 - u * 0.08;
    if (v < 0.05 && v > -0.78) l = 0.99;
    if (v > 0.45) l -= (v - 0.45) * 0.95;
    if (Math.abs(v - 0.25) < 0.03) return tone(x, y, 0.52);
    if (u > 0.88) l -= (u - 0.88) * 2.0;
    return tone(x, y, l);
  }, 3.0);

  // Right circular cloth edge contour lip
  drawOval(116, 50, 11, 26, (u, v, x, y) => {
    const r = Math.hypot(u, v);
    let l = 0.72 - v * 0.22;
    if (Math.sin(r * 19) > 0.55) l -= 0.24;
    if (r < 0.38) l = 0.20;
    return tone(x, y, l);
  }, 2.6);

  // Left circular rolled cloth end-cap showing spiral layers!
  drawOval(34, 50, 14, 26, (u, v, x, y) => {
    const r = Math.hypot(u, v);
    const ang = Math.atan2(v, u);
    const spiral = Math.sin(r * 22 + ang);
    let l = 0.88 - v * 0.16;
    if (spiral > 0.58 && r > 0.36) l -= 0.36;
    return tone(x, y, l);
  }, 2.8);

  // Left protruding wooden dowel rod nub poking out of the cloth spiral center
  drawPoly([
    [18, 43], [33, 43], [33, 57], [18, 57]
  ], (x, y) => {
    const v = (y - 50) / 7;
    let l = 0.48 - v * 0.32;
    if (v < -0.2 && v > -0.6) l = 0.84;
    return tone(x, y, l);
  }, 2.6);
  drawOval(19, 50, 5.5, 7, (u, v, x, y) => {
    const r = Math.hypot(u, v);
    return tone(x, y, Math.sin(r * 11) > 0.3 ? 0.18 : 0.42);
  }, 2.4);

  let fgCount = 0;
  for (let i = 0; i < N; i++) if (buf[i]) fgCount++;
  const fgIdx = new Int32Array(fgCount);
  const fgVal = new Uint8Array(fgCount);
  for (let i = 0, p = 0; i < N; i++) {
    if (buf[i]) { fgIdx[p] = i; fgVal[p] = buf[i]; p++; }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.set(bgBuf);

    // Draped cotton cloth hanging down from the front side of the bolt
    renderDrapingCloth(ph);

    // Overlay pre-rendered rolled cylinder, end caps, and left dowel
    for (let k = 0; k < fgCount; k++) {
      buf[fgIdx[k]] = fgVal[k];
    }

    // Subtle crisp moving sparkle gleam drifting over the swaying cloth edge
    const gx = Math.round(72 + Math.sin(ph) * 20);
    const gy = 39;
    plot(gx, gy, 2); plot(gx + 1, gy, 2); plot(gx - 1, gy, 2); plot(gx, gy - 1, 2);

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_white_cloth_roll_mono;
},
function(){
const mat_rope_yarn_blue_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const buf = new Uint8Array(N);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function tone(x, y, light) {
    const l = clamp(light, 0, 1);
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l > bayer(x, y) ? 2 : 1;
  }

  function plot(x, y, v) {
    if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) buf[y * S + x] = v;
  }

  function fillDisc(cx, cy, r, v) {
    const rn = Math.ceil(r);
    const r2 = r * r + 0.3;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= r2) plot(Math.round(cx + dx), Math.round(cy + dy), v);
      }
    }
  }

  function drawCurlyTail(ph) {
    const steps = 38;
    const pts = [];
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const whip = Math.sin(ph - t * 2.8) * (t * t) * 7.0;
      const x = 102 + Math.sin(t * Math.PI * 1.15) * 26 + t * 9 + whip * 0.55;
      const y = 111 + Math.sin(t * Math.PI) * 12 - Math.pow(t, 1.75) * 32 + whip;
      pts.push([x, y]);
    }
    for (let k = 0; k < pts.length; k++) fillDisc(pts[k][0], pts[k][1], 4.4, 1);
    for (let k = 0; k < pts.length; k++) {
      const [px, py] = pts[k];
      const ply = Math.sin(k * 1.05) > 0.5;
      fillDisc(px, py, 2.3, ply ? 1 : 2);
      plot(Math.round(px), Math.round(py - 1), 2);
    }
  }

  // Two-pass 3D bundled yarn band: draws crisp ink border first, then luminous curved strands on top!
  function drawYarnRibbon(cx, cy, R, inc, az, width, count) {
    const ci = Math.cos(inc), si = Math.sin(inc);
    const ca = Math.cos(az), sa = Math.sin(az);
    const halfBand = (count - 1) * 0.5;

    // Pre-sample visible points along the whole ribbon
    const ribW = halfBand * 0.145 + 0.08;
    // Pass 1: single crisp ink silhouette framing the entire curved bundle
    for (let j = 0; j < count; j++) {
      const off = (j - halfBand) * 0.17;
      for (let s = -1.52; s <= 1.52; s += 0.03) {
        const y0 = off * R;
        const ringR = Math.sqrt(Math.max(0.05, R * R - y0 * y0));
        const x0 = Math.sin(s) * ringR;
        const z0 = Math.cos(s) * ringR;
        const y1 = y0 * ci - z0 * si;
        const z1 = y0 * si + z0 * ci;
        if (z1 < -1) continue;
        const px = cx + (x0 * ca - y1 * sa);
        const py = cy + (x0 * sa + y1 * ca);
        if (Math.hypot(px - cx, py - cy) > R) continue;
        fillDisc(px, py, width + 1.15, 1);
      }
    }
    // Pass 2: crisp inner rounded yarn strand cores with subtle light-to-shadow sphere gradient!
    for (let j = 0; j < count; j++) {
      const off = (j - halfBand) * 0.17;
      for (let s = -1.52; s <= 1.52; s += 0.025) {
        const y0 = off * R;
        const ringR = Math.sqrt(Math.max(0.05, R * R - y0 * y0));
        const x0 = Math.sin(s) * ringR;
        const z0 = Math.cos(s) * ringR;
        const y1 = y0 * ci - z0 * si;
        const z1 = y0 * si + z0 * ci;
        if (z1 < -1) continue;
        const px = cx + (x0 * ca - y1 * sa);
        const py = cy + (x0 * sa + y1 * ca);
        const nx = (px - cx) / R, ny = (py - cy) / R, nz = z1 / R;
        if (nx * nx + ny * ny > 0.96) continue;
        const ndl = clamp(-0.44 * nx - 0.54 * ny + 0.72 * nz, 0, 1);
        const ply = Math.sin(s * 24 + j * 1.4) > 0.80;
        const col = ply ? 1 : tone(Math.round(px), Math.round(py), 0.34 + ndl * 0.72);
        fillDisc(px, py, width - 0.65, col);
        if (ndl > 0.58) plot(Math.round(px - 0.5), Math.round(py - 0.5), 2);
      }
      // Subtle dark separation hairline between adjacent individual yarn strands inside bundle
      if (j < count - 1) {
        const gOff = off + 0.085;
        for (let s = -1.48; s <= 1.48; s += 0.03) {
          const y0 = gOff * R;
          const ringR = Math.sqrt(Math.max(0.05, R * R - y0 * y0));
          const x0 = Math.sin(s) * ringR;
          const z0 = Math.cos(s) * ringR;
          const y1 = y0 * ci - z0 * si;
          const z1 = y0 * si + z0 * ci;
          if (z1 < 0) continue;
          const px = cx + (x0 * ca - y1 * sa);
          const py = cy + (x0 * sa + y1 * ca);
          if (Math.hypot(px - cx, py - cy) < R - 1) plot(Math.round(px), Math.round(py), 1);
        }
      }
    }
    return ribW;
  }

  // Pre-bake cozy wrapped yarn sphere once for ultra-fast animation!
  function buildYarnSphere() {
    const cx = 69, cy = 74, R = 48;
    buf.fill(0);
    for (let y = cy - R - 3; y <= cy + R + 3; y++) {
      for (let x = cx - R - 3; x <= cx + R + 3; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        const fluff = Math.sin(Math.atan2(dy, dx) * 16) * 1.1;
        if (d > R + 2.8 + fluff) continue;
        if (d > R - 0.8 + fluff) { plot(x, y, 1); continue; }
        const nx = dx / R, ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const ndl = clamp(-0.46 * nx - 0.56 * ny + 0.68 * nz, 0, 1);
        plot(x, y, tone(x, y, 0.28 + ndl * 0.72));
      }
    }
    drawYarnRibbon(cx, cy, R - 1, 0.45, -0.78, 3.0, 5);
    drawYarnRibbon(cx, cy, R - 1, -0.32, 0.52, 3.0, 5);
    drawYarnRibbon(cx, cy, R - 1, 0.50, 1.56, 3.0, 4);
    for (let y = cy - R - 3; y <= cy + R + 3; y++) {
      for (let x = cx - R - 3; x <= cx + R + 3; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        const fluff = Math.sin(Math.atan2(dy, dx) * 16) * 1.1;
        if (d > R - 0.5 + fluff && d <= R + 2.6 + fluff) plot(x, y, 1);
      }
    }
    const idx = [], val = [];
    for (let i = 0; i < N; i++) {
      if (buf[i]) { idx.push(i); val.push(buf[i]); }
    }
    return { idx: Int32Array.from(idx), val: Uint8Array.from(val) };
  }

  const ballSprite = buildYarnSphere();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const bobX = Math.round(Math.sin(ph) * 2.8);
    const bobY = Math.round(Math.abs(Math.sin(ph)) * -2.2);

    buf.fill(0);

    // Subtle soft cast shadow below yarn ball
    for (let y = 120; y <= 132; y++) {
      for (let x = 28; x <= 112; x++) {
        const u = (x - (69 + bobX * 0.5)) / 40;
        const v = (y - 125) / 5.5;
        if (u * u + v * v <= 1) plot(x, y, tone(x, y, 0.26 + (u * u + v * v) * 0.5));
      }
    }

    drawCurlyTail(ph);

    const off = bobY * S + bobX;
    for (let k = 0; k < ballSprite.idx.length; k++) {
      const ni = ballSprite.idx[k] + off;
      if (ni >= 0 && ni < N) buf[ni] = ballSprite.val[k];
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_rope_yarn_blue_mono;
}
]);
