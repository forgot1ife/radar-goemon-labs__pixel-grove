window.pixelBatch("8921-mono",[
function(){
const fx_fire_ring_mono = (() => {
  // 炎の輪 12fps・24コマ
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
  const cx = 78, cy = 78;

  // Precompute polar lookup table for fast per-frame flame ring rendering
  const activeIdx = [];
  const activeR = [];
  const activeAng = [];
  const activeB = [];
  for (let y = 12; y < S - 12; y++) {
    const dy = y - cy;
    for (let x = 12; x < S - 12; x++) {
      const dx = x - cx;
      const r2 = dx * dx + dy * dy;
      if (r2 < 18 * 18 || r2 > 64 * 64) continue;
      activeIdx.push(y * S + x);
      activeR.push(Math.sqrt(r2));
      activeAng.push(Math.atan2(dy, dx));
      activeB.push((B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16);
    }
  }
  const pIdx = Int32Array.from(activeIdx);
  const pR = Float32Array.from(activeR);
  const pAng = Float32Array.from(activeAng);
  const pB = Float32Array.from(activeB);
  const pLen = pIdx.length;

  function drawEmber(ex, ey, r, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(r + 3);
    const x0 = Math.max(6, Math.floor(ex - rr)), x1 = Math.min(S - 7, Math.ceil(ex + rr));
    const y0 = Math.max(6, Math.floor(ey - rr)), y1 = Math.min(S - 7, Math.ceil(ey + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - ex, dy = y - ey;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const taper = u > 0 ? 1 + u * 0.22 : 1;
        const d = Math.hypot(u * 0.68, v * taper);
        if (d <= r) buf[y * S + x] = 2;
        else if (d <= r + 1.6) buf[y * S + x] = 1;
      }
    }
  }

  function drawSpark(sx, sy, r) {
    const ix = Math.round(sx), iy = Math.round(sy), ir = Math.round(r);
    if (ir < 1) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      if (ix + i >= 6 && ix + i <= S - 7) {
        buf[(iy - 1) * S + ix + i] = 1;
        buf[(iy + 1) * S + ix + i] = 1;
      }
      if (iy + i >= 6 && iy + i <= S - 7) {
        buf[(iy + i) * S + ix - 1] = 1;
        buf[(iy + i) * S + ix + 1] = 1;
      }
    }
    for (let i = -ir; i <= ir; i++) {
      if (ix + i >= 6 && ix + i <= S - 7) buf[iy * S + ix + i] = 2;
      if (iy + i >= 6 && iy + i <= S - 7) buf[(iy + i) * S + ix] = 2;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    for (let k = 0; k < pLen; k++) {
      const r = pR[k];
      const ang = pAng[k];
      // Dynamic spiraling flame tongues curving dramatically clockwise
      const aSpin = ang - ph + (r - 32) * 0.058;
      const w1 = 0.5 + 0.5 * Math.sin(aSpin * 7);
      const tongue = w1 * w1;
      const flick = 0.5 + 0.5 * Math.sin(aSpin * 14 + Math.cos(ph) * 0.8 + 0.6);
      const lickIn = 0.5 + 0.5 * Math.sin((ang - ph) * 5 - (44 - r) * 0.05);

      const rOuter = 44.5 + tongue * 15.5 + flick * 3.8;
      const rInner = 27.5 - lickIn * 4.2 + Math.sin((ang - ph) * 6 + 0.4) * 1.8;
      if (r > rOuter || r < rInner) continue;

      const idx = pIdx[k];
      const edgeOut = rOuter - r;
      const edgeIn = r - rInner;
      if (edgeOut < 1.8 || edgeIn < 1.7) {
        tmp[idx] = 1;
        continue;
      }

      // Layered flame tones: bright white core ribbons, lively woodcut mid-flame, crisp stippled outer tips
      const t = (r - rInner) / (rOuter - rInner);
      const ridge = Math.abs(Math.sin(aSpin * 7 - 0.15));
      const core = (t > 0.14 && t < 0.56) || (ridge < 0.45 && t < 0.72);
      const bv = pB[k];
      const groove = ((((aSpin * 24) % 2) + 2) % 2) < 0.42;

      if (core && t < 0.42) {
        tmp[idx] = 2; // blazing white inner flame
      } else if (t < 0.66) {
        const dens = (t - 0.25) * 0.75 + (1 - ridge) * 0.16;
        tmp[idx] = (groove && t > 0.44 && bv < 0.65) || bv < dens ? 1 : 2;
      } else {
        const dens = 0.42 + (t - 0.66) * 1.25;
        tmp[idx] = (bv < dens || (groove && bv < 0.85)) ? 1 : 2;
      }
    }

    // Crisp ink outer halo around flame silhouette
    for (let k = 0; k < pLen; k++) {
      const i = pIdx[k];
      if (tmp[i]) buf[i] = tmp[i];
      else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = 1;
    }

    // Trailing sparks / flame embers flung outward tangentially
    for (let k = 0; k < 7; k++) {
      const life = ((f / 24) + k * 0.142) % 1;
      const a = k * (Math.PI * 2 / 7) + ph * 0.5 + 0.25;
      const dist = 50 + life * 12;
      const ex = cx + Math.cos(a + life * 0.5) * dist;
      const ey = cy + Math.sin(a + life * 0.5) * dist;
      drawEmber(ex, ey, (1 - life) * 3.0 + 1.0, a + life * 0.5 + 1.2);
    }

    // Crisp 4-point twinkling sparks gleaming around flame ring
    for (let k = 0; k < 4; k++) {
      const phase = (f + k * 6) % 24;
      if (phase < 10) {
        const sa = k * Math.PI * 0.5 + 0.5 + ph;
        const sr = 36 + (k % 2) * 18;
        drawSpark(cx + Math.cos(sa) * sr, cy + Math.sin(sa) * sr, phase < 5 ? Math.min(3, phase) : Math.max(1, 9 - phase));
      }
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_fire_ring_mono;
},
function(){
const fx_ice_shards_mono = (() => {
  // 氷の結晶片 12fps・24コマ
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
  const cx = 78, cy = 78;

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-6) + xi)) hit = !hit;
    }
    return hit;
  }

  function stampPoly(pts, shadeFn, outline = 2) {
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
      for (let x = ix0; x <= ix1; x++) {
        tmp[y * S + x] = inside(pts, x + 0.1, y + 0.1) ? shadeFn(x, y) : 0;
      }
    }
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
        } else if (outline > 0) {
          let edge = false;
          for (let oy = -outline; oy <= outline && !edge; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4) {
                const nx = x + ox, ny = y + oy;
                if (nx >= ix0 && nx <= ix1 && ny >= iy0 && ny <= iy1 && tmp[ny * S + nx]) {
                  edge = true;
                  break;
                }
              }
            }
          }
          if (edge) buf[i] = 1;
        }
      }
    }
    for (let y = iy0; y <= iy1; y++) tmp.fill(0, y * S + ix0, y * S + ix1 + 1);
  }

  function inkLine(x0, y0, x1, y1, val = 1, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n);
      const py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) {
        for (let dx = 0; dx < w; dx++) {
          const tx = px + dx, ty = py + dy;
          if (tx >= 4 && ty >= 4 && tx <= S - 5 && ty <= S - 5) buf[ty * S + tx] = val;
        }
      }
    }
  }

  function drawSpark(sx, sy, r) {
    const ix = Math.round(sx), iy = Math.round(sy), ir = Math.round(r);
    if (ir < 1) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      for (const [px, py] of [[ix + i, iy - 1], [ix + i, iy + 1], [ix - 1, iy + i], [ix + 1, iy + i]]) {
        if (px >= 4 && py >= 4 && px <= S - 5 && py <= S - 5) buf[py * S + px] = 1;
      }
    }
    for (let i = -ir; i <= ir; i++) {
      if (ix + i >= 4 && ix + i <= S - 5 && iy >= 4 && iy <= S - 5) buf[iy * S + ix + i] = 2;
      if (ix >= 4 && ix <= S - 5 && iy + i >= 4 && iy + i <= S - 5) buf[(iy + i) * S + ix] = 2;
    }
  }

  function drawFacetedCrystal(ox, oy, ang, len, wid, litBias = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pt = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    const pTip = pt(len, 0);
    const pLeft = pt(len * 0.12, -wid);
    const pRight = pt(len * 0.12, wid);
    const pBack = pt(-len * 0.34, 0);
    const poly = [pTip, pRight, pBack, pLeft];

    // Cut-crystal faceted tone using directional hatching and Bayer stipple
    stampPoly(poly, (x, y) => {
      const dx = x - ox, dy = y - oy;
      const v = -dx * sa + dy * ca;
      const u = dx * ca + dy * sa;
      if (Math.abs(v) < 0.75) return 1;
      const sideDark = (v > 0 ? 0.50 : 0.10) + (u < 0 ? 0.18 : 0.0) - litBias;
      if (sideDark <= 0.14) return 2;
      if (sideDark < 0.36) return bayer(x, y) < 0.22 ? 1 : 2;
      // Diagonal engraved glass facet lines on shadow side
      const h = (((x + y * 2) % 5) + 5) % 5 === 0;
      return (h || bayer(x, y) < sideDark) ? 1 : 2;
    }, 2);

    // Specular white ridge edge on the sunlit top edge
    inkLine(pt(len * 0.85, -0.5)[0], pt(len * 0.85, -0.5)[1], pt(len * 0.16, -wid * 0.65)[0], pt(len * 0.16, -wid * 0.65)[1], 2, 1);
    inkLine(pBack[0], pBack[1], pTip[0], pTip[1], 1, 1);
    inkLine(pLeft[0], pLeft[1], pRight[0], pRight[1], 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    buf.fill(0);

    // Central 6-pointed star core crystal (rotates very gently while shimmering)
    const coreRot = Math.sin(ph) * 0.08 - Math.PI / 2;
    const starPts = [];
    for (let i = 0; i < 12; i++) {
      const a = coreRot + i * Math.PI / 6;
      const rad = i % 2 === 0 ? 31 : 13;
      starPts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    stampPoly(starPts, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) - coreRot;
      const sector = ((((a * 6) / Math.PI) % 2) + 2) % 2;
      const shade = (sector < 1 ? 0.05 : 0.44) + (dist / 31) * 0.18 + (dx * 0.4 + dy * 0.5) / 72;
      if (dist < 6.5) return 2;
      if (shade < 0.20) return 2;
      if (shade < 0.46) return bayer(x, y) < (shade - 0.12) * 1.1 ? 1 : 2;
      return ((((x - y) % 4) + 4) % 4 === 0 || bayer(x, y) < shade) ? 1 : 2;
    }, 2);

    // Crisp radial facet ink lines inside central ice star
    for (let i = 0; i < 12; i++) {
      const a = coreRot + i * Math.PI / 6;
      const rad = i % 2 === 0 ? 29 : 12;
      inkLine(cx, cy, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 1, 1);
    }
    // Crisp central hexagon highlight core
    const hexPts = [];
    for (let i = 0; i < 6; i++) {
      const a = coreRot + i * Math.PI / 3;
      hexPts.push([cx + Math.cos(a) * 9, cy + Math.sin(a) * 9]);
    }
    stampPoly(hexPts, (x, y) => (x + y < cx + cy + 2) ? 2 : (bayer(x, y) < 0.2 ? 1 : 2), 1);

    // 6 major radial pointed shards pulsing outward along hex axes
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + k * (Math.PI / 3) + Math.sin(ph) * 0.05;
      const pulse = Math.sin(ph + k * 1.047) * 5.0;
      const dist = 42.5 + pulse;
      const sx = cx + Math.cos(a) * dist;
      const sy = cy + Math.sin(a) * dist;
      const len = 18.5 + Math.cos(ph + k * 2) * 1.5;
      drawFacetedCrystal(sx, sy, a, len, 7.6, Math.cos(a + 2.3) * 0.16);
    }

    // 6 smaller orbiting diamond ice chips interleaved at 30 deg offsets
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + Math.PI / 6 + k * (Math.PI / 3) + Math.sin(ph + 1.2) * 0.09;
      const dist = 34 + Math.cos(ph + k * 1.047) * 4.2;
      const sx = cx + Math.cos(a) * dist;
      const sy = cy + Math.sin(a) * dist;
      const spin = a + Math.sin(ph * 2 + k) * 0.35;
      drawFacetedCrystal(sx, sy, spin, 8.8, 4.6, 0.1);
    }

    // Twinkling ice glint stars around perimeter
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 4) % 24;
      if (t < 8) {
        const a = k * (Math.PI / 3) + 0.3;
        const dist = 54 + (k % 2) * 7;
        const r = t < 4 ? t + 1 : 8 - t;
        drawSpark(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, r);
      }
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_ice_shards_mono;
},
function(){
const fx_thunder_bolt_mono = (() => {
  // 落雷の一撃 12fps・24コマ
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

  // Bake storm cloud once into sparse pixel lists for super fast per-frame shifting
  const puffs = [
    [52, 41, 16], [70, 31, 18], [91, 33, 17], [106, 43, 14], [76, 45, 19], [58, 46, 14], [95, 46, 15]
  ];
  const cloudX = [], cloudY = [], cloudV = [];
  for (let y = 12; y < 68; y++) {
    for (let x = 28; x < 132; x++) {
      let best = Infinity, cx0 = 78, cy0 = 40, r0 = 17;
      for (const [px, py, pr] of puffs) {
        const d = Math.hypot(x - px, y - py) - pr;
        if (d < best) { best = d; cx0 = px; cy0 = py; r0 = pr; }
      }
      if (best <= 0 && y <= 53) {
        const u = (x - cx0) / r0, v = (y - cy0) / r0;
        const lit = -0.4 * u - 0.65 * v;
        const cross = ((((x + y) % 5) + 5) % 5 === 0) && (y > 41);
        if (lit > 0.36 && y < 38) tmp[y * S + x] = bayer(x, y) < 0.20 ? 1 : 2;
        else if (lit > 0.04) tmp[y * S + x] = bayer(x, y) < 0.48 ? 1 : 2;
        else tmp[y * S + x] = (cross || bayer(x, y) < 0.78) ? 1 : 2;
      }
    }
  }
  for (let y = 10; y < 60; y++) {
    for (let x = 24; x < 134; x++) {
      const i = y * S + x;
      if (tmp[i]) {
        cloudX.push(x); cloudY.push(y); cloudV.push(tmp[i]);
      } else {
        let e = false;
        for (let oy = -2; oy <= 2 && !e; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (ox * ox + oy * oy <= 5 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
          }
        }
        if (e) { cloudX.push(x); cloudY.push(y); cloudV.push(1); }
      }
    }
  }
  const cX = Int16Array.from(cloudX), cY = Int16Array.from(cloudY), cV = Uint8Array.from(cloudV);
  const cLen = cX.length;
  tmp.fill(0);

  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-6) + xi)) hit = !hit;
    }
    return hit;
  }

  function stampPoly(pts, shadeFn, outline = 2) {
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
      for (let x = ix0; x <= ix1; x++) tmp[y * S + x] = inside(pts, x + 0.1, y + 0.1) ? shadeFn(x, y) : 0;
    }
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (outline > 0) {
          let hit = false;
          for (let oy = -outline; oy <= outline && !hit; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4) {
                if (tmp[(y + oy) * S + x + ox]) { hit = true; break; }
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
    for (let y = iy0; y <= iy1; y++) tmp.fill(0, y * S + ix0, y * S + ix1 + 1);
  }

  function thickSeg(x0, y0, x1, y1, r, val, outline = 0) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let pass = outline > 0 ? 0 : 1; pass < 2; pass++) {
      const cr = pass === 0 ? r + outline : r;
      const cv = pass === 0 ? 1 : val;
      const cr2 = cr * cr + 0.2;
      const ir = Math.ceil(cr);
      for (let i = 0; i <= n; i++) {
        const cx = x0 + (x1 - x0) * i / n, cy = y0 + (y1 - y0) * i / n;
        for (let dy = -ir; dy <= ir; dy++) {
          for (let dx = -ir; dx <= ir; dx++) {
            if (dx * dx + dy * dy <= cr2) {
              const px = Math.round(cx + dx), py = Math.round(cy + dy);
              if (px >= 4 && py >= 4 && px <= S - 5 && py <= S - 5) buf[py * S + px] = cv;
            }
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    buf.fill(0);

    const cloudBob = Math.round(Math.sin(ph) * 2);
    const jx = Math.round(Math.sin(ph * 3) * 2);
    const flash = (f % 6 === 0 || f % 6 === 1);
    const impactY = 123;

    // Ground impact spiky electric shockwave burst
    const blastPts = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const pulse = 1 + 0.14 * Math.sin(ph * 4 + i * 1.3);
      const rx = (i % 2 === 0 ? 45 : 20) * pulse;
      const ry = (i % 2 === 0 ? 12 : 5.5) * pulse;
      blastPts.push([78 + Math.cos(a) * rx, impactY + Math.sin(a) * ry]);
    }
    stampPoly(blastPts, (x, y) => {
      const dist = Math.hypot((x - 78) / 42, (y - impactY) / 11);
      if (dist < 0.45) return 2;
      return ((((x * 2 + y) % 4) + 4) % 4 === 0 && dist > 0.72) ? 1 : (bayer(x, y) < (dist - 0.35) * 0.9 ? 1 : 2);
    }, 2);

    // Secondary sharp crackling lightning forks branching outward cleanly
    thickSeg(69 + jx, 63, 47, 79, 1.5, 2, 1.6);
    thickSeg(47, 79, 55, 83, 1.3, 2, 1.5);
    thickSeg(55, 83, 39 + Math.round(Math.cos(ph * 2) * 2), 98, 1.1, 2, 1.4);

    thickSeg(89 + jx, 59, 108, 73, 1.5, 2, 1.6);
    thickSeg(108, 73, 101, 78, 1.3, 2, 1.5);
    thickSeg(101, 78, 118 + Math.round(Math.sin(ph * 2) * 2), 93, 1.1, 2, 1.4);

    // Classic razor-sharp jagged lightning bolt polygon (zero self-crossing)
    const bx = [0, -1, 1, 0][f % 4];
    const boltPoly = [
      [74 + jx, 42],
      [96 + jx, 42],
      [79 + bx, 70],
      [95 + bx, 70],
      [74, impactY + 1],
      [76 + bx, 80],
      [58 + bx, 80]
    ];
    stampPoly(boltPoly, (x, y) => {
      if (flash) return 2;
      return Math.abs(Math.sin(y * 0.18 + ph)) > 0.88 && bayer(x, y) < 0.25 ? 1 : 2;
    }, 3);

    // Stamp pre-baked storm cloud shifted horizontally by cloudBob
    for (let k = 0; k < cLen; k++) {
      const tx = cX[k] + cloudBob;
      if (tx >= 4 && tx <= S - 5) buf[cY[k] * S + tx] = cV[k];
    }
    // Bright glow along underside seam where bolt rips out of cloud
    thickSeg(72 + cloudBob, 53, 89 + cloudBob, 53, 1.6, 2, 0);

    // Flying sharp electric spark diamonds rebounding off ground impact
    for (let k = 0; k < 6; k++) {
      const life = ((f / 24) + k * 0.166) % 1;
      const side = k % 2 === 0 ? -1 : 1;
      const sx = 78 + side * (22 + life * 34);
      const sy = impactY - 6 - Math.sin(life * Math.PI) * (15 + (k % 3) * 7);
      const r = Math.max(1, Math.round((1 - life) * 4.2));
      if (sx > 8 && sx < S - 9 && sy > 8 && sy < S - 9) {
        stampPoly([[sx, sy - r - 1], [sx + r + 1, sy], [sx, sy + r + 1], [sx - r - 1, sy]], () => 2, 1);
      }
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_thunder_bolt_mono;
},
function(){
const fx_wind_spiral_mono = (() => {
  // 風の渦 12fps・24コマ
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

  // Sweep a tapered quadratic wind ribbon with crisp ink edge and manga speed-lines
  function drawSwirlStream(x0, y0, cx1, cy1, x1, y1, maxW, isBack, phaseShift) {
    const steps = 44;
    const minX = 6, maxX = S - 7, minY = 6, maxY = S - 7;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, mt = 1 - t;
        const px = mt * mt * x0 + 2 * mt * t * cx1 + t * t * x1;
        const py = mt * mt * y0 + 2 * mt * t * cy1 + t * t * y1;
        const w = Math.max(0.9, maxW * Math.pow(Math.sin(t * Math.PI), 0.85));
        const r = pass === 0 ? w + 1.8 : w;
        const ir = Math.ceil(r);
        for (let dy = -ir; dy <= ir; dy++) {
          const yy = Math.round(py + dy);
          if (yy < minY || yy > maxY) continue;
          for (let dx = -ir; dx <= ir; dx++) {
            const xx = Math.round(px + dx);
            if (xx < minX || xx > maxX) continue;
            if (dx * dx + dy * dy > r * r + 0.25) continue;
            if (pass === 0) {
              buf[yy * S + xx] = 1;
            } else if (isBack) {
              // Receding back ribbon: clean dark diagonal hatching for 3D funnel depth
              const h = (((xx + yy) % 4) + 4) % 4 === 0;
              buf[yy * S + xx] = (h || bayer(xx, yy) < 0.52) ? 1 : 2;
            } else {
              // Front wind ribbon: crisp white air stream with subtle engraved speed grooves
              const along = ((t * 10 + phaseShift) % 2 + 2) % 2;
              const groove = Math.abs(dy) < w * 0.2 && along < 1.15 && w > 2.4;
              const edgeShade = dy > w * 0.4 && bayer(xx, yy) < 0.28;
              buf[yy * S + xx] = (groove || edgeShade) ? 1 : 2;
            }
          }
        }
      }
    }
  }

  function drawLeaf(lx, ly, ang, sz) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(sz * 1.5 + 3);
    const x0 = Math.max(5, Math.floor(lx - rr)), x1 = Math.min(S - 6, Math.ceil(lx + rr));
    const y0 = Math.max(5, Math.floor(ly - rr)), y1 = Math.min(S - 6, Math.ceil(ly + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - lx, dy = y - ly;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        const nu = u / sz;
        if (Math.abs(nu) > 1.05) continue;
        if (Math.abs(v) <= sz * 0.52 * (1 - nu * nu)) {
          if (Math.abs(v) < 0.7 && Math.abs(nu) < 0.85) tmp[y * S + x] = 2;
          else if (v < 0) tmp[y * S + x] = bayer(x, y) < 0.22 ? 1 : 2;
          else tmp[y * S + x] = bayer(x, y) < 0.62 ? 1 : 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else {
          let e = false;
          for (let oy = -1; oy <= 1 && !e; oy++) {
            for (let ox = -1; ox <= 1; ox++) {
              if (tmp[(y + oy) * S + x + ox]) { e = true; break; }
            }
          }
          if (e) buf[i] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    buf.fill(0);

    // Build continuous helical vortex coils expanding gracefully from bottom point to wide top
    const turns = 4.0;
    const pts = [];
    const total = 96;
    for (let i = 0; i <= total; i++) {
      const t = i / total; // 0 = base tip, 1 = wide flared top
      const angle = t * turns * Math.PI * 2 + ph;
      const radius = 9 + Math.pow(t, 0.85) * 44;
      const y = 132 - t * 102 + Math.sin(angle) * (4 + t * 5);
      const x = 78 + Math.cos(angle) * radius;
      pts.push({ x, y, z: Math.sin(angle), t });
    }

    // Group continuous segments into back-side (z < 0) and front-side (z >= 0) passes
    function paintHalf(wantFront) {
      let seg = [];
      for (let i = 0; i <= total; i++) {
        const ok = wantFront ? pts[i].z >= 0 : pts[i].z < 0;
        if (ok) seg.push(pts[i]);
        if ((!ok || i === total) && seg.length > 2) {
          const p0 = seg[0], pm = seg[seg.length >> 1], p1 = seg[seg.length - 1];
          // Exaggerate quadratic control point outward for smooth rounded helical curve
          const cx1 = pm.x * 2 - (p0.x + p1.x) * 0.5;
          const cy1 = pm.y * 2 - (p0.y + p1.y) * 0.5;
          const thick = (3.4 + pm.t * 4.4) * (wantFront ? 1.0 : 0.78);
          drawSwirlStream(p0.x, p0.y, cx1, cy1, p1.x, p1.y, thick, !wantFront, f * 0.2);
          seg = [];
        } else if (!ok) {
          seg = [];
        }
      }
    }

    // Back helical ribbon loops
    paintHalf(false);

    // Subtle rising central wind trail core line
    const sway = Math.sin(ph) * 5;
    drawSwirlStream(78 - sway * 0.3, 134, 60 + sway, 84, 96 - sway, 32, 3.2, true, f * 0.3);

    // Back-side orbiting leaves
    const leaves = [
      { k: 0, sz: 10.5 }, { k: 1, sz: 8.8 }, { k: 2, sz: 9.8 }, { k: 3, sz: 8.2 }, { k: 4, sz: 9.2 }
    ];
    leaves.forEach(({ k, sz }) => {
      const life = ((f / 24) + k * 0.2) % 1;
      const a = life * Math.PI * 4 + k * 1.3;
      if (Math.sin(a) < 0) {
        const y = 128 - life * 102;
        const r = 18 + life * 40;
        drawLeaf(78 + Math.cos(a) * r, y, a + 0.6, sz);
      }
    });

    // Front luminous sweeping helical ribbons
    paintHalf(true);

    // Playful outer gust curls darting out from top edges
    const wS = Math.sin(ph) * 3;
    drawSwirlStream(24 + wS, 42, 16, 28, 36 + wS, 21, 2.8, false, 0.3);
    drawSwirlStream(126 - wS, 54, 140, 38, 128 - wS, 24, 2.8, false, 0.7);

    // Front-side orbiting leaves
    leaves.forEach(({ k, sz }) => {
      const life = ((f / 24) + k * 0.2) % 1;
      const a = life * Math.PI * 4 + k * 1.3;
      if (Math.sin(a) >= 0) {
        const y = 128 - life * 102;
        const r = 18 + life * 40;
        drawLeaf(78 + Math.cos(a) * r, y, a + 0.6, sz);
      }
    });

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_wind_spiral_mono;
},
function(){
const fx_dust_puff_mono = (() => {
  // 煙ぼこり 12fps・24コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const puffMask = new Uint8Array(N);
  const puffId = new Uint8Array(N);
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function drawPuffCluster(puffs) {
    puffMask.fill(0);
    puffId.fill(0);
    // Compute z-buffered sphere cluster for clean overlapping cloud puffs
    const depth = new Float32Array(N);
    depth.fill(-999);

    puffs.forEach((p, idx) => {
      const [px, py, pr, pz] = p;
      const x0 = Math.max(6, Math.floor(px - pr)), x1 = Math.min(S - 7, Math.ceil(px + pr));
      const y0 = Math.max(6, Math.floor(py - pr)), y1 = Math.min(S - 7, Math.ceil(py + pr));
      for (let y = y0; y <= y1; y++) {
        const dy = y - py;
        for (let x = x0; x <= x1; x++) {
          const dx = x - px;
          const d2 = dx * dx + dy * dy;
          if (d2 > pr * pr) continue;
          const z = pz + Math.sqrt(pr * pr - d2);
          const i = y * S + x;
          if (z > depth[i]) {
            depth[i] = z;
            puffMask[i] = 1;
            puffId[i] = idx + 1;
            // Spherical top-left shading with crisp 1-bit comic stipple crescents
            const nx = dx / pr, ny = dy / pr, nz = Math.sqrt(1 - d2 / (pr * pr));
            const lit = -0.48 * nx - 0.56 * ny + 0.67 * nz;
            if (lit > 0.44) {
              buf[i] = 2; // clean luminous white crown
            } else if (lit > 0.14) {
              buf[i] = bayer(x, y) < (0.44 - lit) * 0.72 ? 1 : 2;
            } else {
              // Subtle engraved lower crescent shadow (never a muddy flat blob)
              const hatch = (((x + y * 2) % 6) + 6) % 6 === 0 && lit < -0.02;
              buf[i] = (hatch || bayer(x, y) < 0.34 + (-lit) * 0.38) ? 1 : 2;
            }
          }
        }
      }
    });

    // Crisp selective interior overlap seam lines where a puff meets another deeper puff
    for (let y = 7; y < S - 7; y++) {
      for (let x = 7; x < S - 7; x++) {
        const i = y * S + x;
        if (!puffMask[i]) continue;
        const id = puffId[i];
        const dHere = depth[i];
        const nb = [[i - 1, dHere - depth[i - 1]], [i + 1, dHere - depth[i + 1]],
                    [i - S, dHere - depth[i - S]], [i + S, dHere - depth[i + S]]];
        for (const [ni, dz] of nb) {
          if (puffMask[ni] && puffId[ni] !== id && dz > 4.8) {
            buf[i] = 1;
            break;
          }
        }
      }
    }

    // Thick hand-inked outer cloud silhouette
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const i = y * S + x;
        if (puffMask[i]) continue;
        let hit = false;
        for (let oy = -2; oy <= 2 && !hit; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (ox * ox + oy * oy <= 6 && puffMask[(y + oy) * S + x + ox]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    buf.fill(0);

    const b1 = Math.sin(ph);
    const b2 = Math.cos(ph);
    const b3 = Math.sin(ph + 1.8);
    const breathe = 1 + 0.055 * b1;

    // Classic playful billowing RPG dust cloud cluster (upper, side, core, lower puffs)
    const puffs = [
      [44 - b2 * 2.5, 81 + b1 * 2.0, 23 * breathe, -2],
      [62 + b1 * 1.8, 56 - b2 * 2.0, 25 * breathe, 2],
      [88 - b1 * 1.5, 62 + b2 * 2.0, 24 * breathe, 0],
      [110 + b2 * 2.5, 83 - b1 * 1.5, 22 * breathe, -1],
      [96 + b3 * 2.0, 102 + b1 * 1.8, 22 * breathe, 1],
      [63 - b3 * 2.0, 103 - b2 * 1.5, 23 * breathe, 3],
      [78 + b1 * 1.5, 80 + b2 * 1.8, 29 * breathe, 6],
      // Floating comic pop pufflets expanding slightly outward
      [126 + Math.sin(ph) * 4.5, 42 - Math.cos(ph) * 3.0, 10.5 + b1 * 1.6, 0],
      [30 - Math.cos(ph) * 3.8, 108 + Math.sin(ph) * 2.5, 7.5 + b2 * 1.2, 0]
    ];

    drawPuffCluster(puffs);

    // Subtle curled comic swirl lines drawn inside main front puff for lively rolling feel
    const swR = 10;
    const sx = 76 + Math.round(b1 * 2), sy = 80 + Math.round(b2 * 1.5);
    for (let i = 0; i <= 14; i++) {
      const a = 0.3 + ph * 0.25 + i * 0.24;
      const rr = swR * (1 - i * 0.04);
      const px = Math.round(sx + Math.cos(a) * rr);
      const py = Math.round(sy + Math.sin(a) * rr);
      buf[py * S + px] = 1;
    }

    // Little trailing motion specks flicking away softly
    for (let k = 0; k < 4; k++) {
      const life = ((f / 24) + k * 0.25) % 1;
      const a = [2.6, 3.6, 0.25, -0.7][k];
      const dist = 50 + life * 16;
      const dx = Math.round(78 + Math.cos(a) * dist);
      const dy = Math.round(78 + Math.sin(a) * dist);
      const r = life < 0.65 ? 2 : 1;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r * r + 0.5) {
            const tx = dx + ox, ty = dy + oy;
            if (tx >= 5 && ty >= 5 && tx <= S - 6 && ty <= S - 6) {
              buf[ty * S + tx] = (ox === 0 && oy === 0 && r === 2) ? 2 : 1;
            }
          }
        }
      }
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_dust_puff_mono;
},
function(){
const fx_hit_star_mono = (() => {
  // 打撃ヒット光 12fps・24コマ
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
  const cx = 78, cy = 78;

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-6) + xi)) hit = !hit;
    }
    return hit;
  }

  function stampPoly(pts, shadeFn, outline = 2) {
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
      for (let x = ix0; x <= ix1; x++) {
        tmp[y * S + x] = inside(pts, x + 0.1, y + 0.1) ? shadeFn(x, y) : 0;
      }
    }
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (outline > 0) {
          let hit = false;
          for (let oy = -outline; oy <= outline && !hit; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4) {
                const nx = x + ox, ny = y + oy;
                if (nx >= ix0 && nx <= ix1 && ny >= iy0 && ny <= iy1 && tmp[ny * S + nx]) {
                  hit = true; break;
                }
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
    for (let y = iy0; y <= iy1; y++) tmp.fill(0, y * S + ix0, y * S + ix1 + 1);
  }

  const outerShape = [
    1.0, 0.34, 0.78, 0.32, 0.96, 0.35, 0.72, 0.30, 0.94, 0.33,
    0.76, 0.32, 0.98, 0.35, 0.70, 0.31, 0.90, 0.33, 0.78, 0.32
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    buf.fill(0);

    const rot = Math.sin(ph) * 0.09;
    const burst = 1 + Math.sin(ph * 2) * 0.07;

    // Layer 1: Bold jagged outer orange-red burst star with radial woodcut shading
    const outerPts = [];
    for (let i = 0; i < outerShape.length; i++) {
      const a = rot - Math.PI / 2 + (i / outerShape.length) * Math.PI * 2;
      const tipJitter = i % 2 === 0 ? Math.sin(ph * 2 + i * 1.4) * 5.0 : 0;
      const r = (outerShape[i] * 60 + tipJitter) * burst;
      outerPts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    stampPoly(outerPts, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      // Manga radial speed hatch lines near outer spikes
      const ray = Math.abs(Math.sin((ang - rot) * 20));
      if (dist > 34) return (ray < 0.36 || bayer(x, y) < (dist - 30) / 34) ? 1 : 2;
      return bayer(x, y) < 0.32 ? 1 : 2;
    }, 2);

    // Layer 2: Mid alternating bright star ring (fine stipple rim)
    const midPts = [];
    for (let i = 0; i < 16; i++) {
      const a = -rot * 0.8 + (i / 16) * Math.PI * 2 + 0.14;
      const r = (i % 2 === 0 ? 41 : 17) * (1 + Math.cos(ph * 2 + i) * 0.05);
      midPts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    stampPoly(midPts, (x, y) => {
      const dist = Math.hypot(x - cx, y - cy);
      return dist > 26 && bayer(x, y) < 0.25 ? 1 : 2;
    }, 2);

    // Layer 3: Razor-sharp central blazing white 8-point flash star
    const corePts = [];
    for (let i = 0; i < 16; i++) {
      const a = rot * 1.2 + (i / 16) * Math.PI * 2;
      const r = (i % 2 === 0 ? (i % 4 === 0 ? 31 : 23) : 8.5) * (1 + Math.sin(ph * 2) * 0.06);
      corePts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    stampPoly(corePts, () => 2, 1);

    // Flying sparks & sharp hit debris diamonds shooting radially outward
    for (let k = 0; k < 8; k++) {
      const life = ((f / 24) + k * 0.125) % 1;
      const a = k * (Math.PI / 4) + 0.35 + rot * 0.4;
      const dist = 42 + life * 24;
      const sx = cx + Math.cos(a) * dist;
      const sy = cy + Math.sin(a) * dist;
      const len = (1 - life) * 7 + 3;
      const wid = (1 - life) * 2.5 + 1.4;
      if (sx > 9 && sx < S - 10 && sy > 9 && sy < S - 10) {
        const ca = Math.cos(a), sa = Math.sin(a);
        const shard = [
          [sx + ca * len, sy + sa * len],
          [sx - sa * wid, sy + ca * wid],
          [sx - ca * len * 0.7, sy - sa * len * 0.7],
          [sx + sa * wid, sy - ca * wid]
        ];
        stampPoly(shard, () => 2, 1);
      }
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_hit_star_mono;
},
function(){
const bld_cottage_straw_mono = (() => {
  // わらぶき小屋 12fps・48コマ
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
      for (let x = ix0; x <= ix1; x++) {
        tmp[y * S + x] = inside(pts, x + 0.1, y + 0.1) ? fn(x, y) : 0;
      }
    }
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * S + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4) {
                const nx = x + ox, ny = y + oy;
                if (nx >= ix0 && nx <= ix1 && ny >= iy0 && ny <= iy1 && tmp[ny * S + nx]) {
                  e = true; break;
                }
              }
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
      for (let x = x0; x <= x1; x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) tmp[y * S + x] = fn(x, y);
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (outline > 0) {
          let e = false;
          for (let oy = -outline; oy <= outline && !e; oy++) {
            for (let ox = -outline; ox <= outline; ox++) {
              if (ox * ox + oy * oy <= outline * outline + 0.4) {
                if (tmp[(y + oy) * S + x + ox]) { e = true; break; }
              }
            }
          }
          if (e) target[i] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function drawBush(target, bx, by, r) {
    const blobs = [[bx - r * 0.65, by + 2, r * 0.68], [bx + r * 0.6, by + 3, r * 0.62], [bx, by - 2, r * 0.85]];
    for (const [px, py, pr] of blobs) {
      disc(target, px, py, pr, (x, y) => {
        const ny = (y - (py - pr)) / (pr * 2);
        const nx = (x - px) / pr;
        const leaf = hash(x >> 1, y >> 1) > 0.58;
        if (ny < 0.35 && nx < 0.3) return bayer(x, y) < 0.38 ? 1 : 2;
        if (ny < 0.68) return (leaf || bayer(x, y) < 0.62) ? 1 : 2;
        return bayer(x, y) < 0.86 ? 1 : 2;
      }, 2);
    }
  }

  // Bake static cottage base
  // Ground shadow line under foundation
  poly(staticBuf, [[20, 134], [136, 134], [132, 139], [24, 139]], (x, y) => bayer(x, y) < 0.65 ? 1 : 2, 0);

  // Stone chimney behind left roof slope
  rect(staticBuf, 34, 34, 16, 28, (x, y) => {
    const row = Math.floor(y / 6);
    const mortarY = y % 6 === 0;
    const mortarX = (x + (row % 2) * 5) % 10 === 0;
    if (mortarY || mortarX) return 1;
    return (x > 44 || bayer(x, y) < 0.34) ? (bayer(x, y) < 0.52 ? 1 : 2) : 2;
  }, 2);
  rect(staticBuf, 31, 31, 22, 6, (x, y) => y === 32 ? 2 : (bayer(x, y) < 0.25 ? 1 : 2), 2);

  // Main white plaster cottage wall
  rect(staticBuf, 32, 82, 92, 52, (x, y) => {
    // Timber corner posts
    if (x < 37 || x >= 119) return (((y % 4) === 0) || bayer(x, y) < 0.56) ? 1 : 2;
    // Deep roof overhang cast shadow along upper wall
    if (y < 91) {
      const s = 1 - (y - 82) / 9;
      return bayer(x, y) < 0.16 + s * 0.58 ? 1 : 2;
    }
    // Warm stone plinth foundation at bottom
    if (y >= 123) {
      const row = Math.floor((y - 123) / 6);
      const bx = (x + (row % 2) * 6) % 12;
      if (bx === 0 || (y - 123) % 6 === 0) return 1;
      return bayer(x, y) < 0.36 + (x > 90 ? 0.15 : 0) ? 1 : 2;
    }
    // Crisp white plaster with subtle stippled shadow on right side
    const rightShade = x > 105 ? (x - 105) * 0.025 : 0;
    return bayer(x, y) < 0.04 + rightShade ? 1 : 2;
  }, 2);

  // Vertical exposed timber wall beam separating glass pane & door
  rect(staticBuf, 71, 84, 5, 39, (x, y) => (x === 72 || x === 74) ? 2 : 1, 1);

  // Round cottage glass pane on left wall
  disc(staticBuf, 53, 104, 11.5, (x, y) => {
    if ((x - 53) ** 2 + (y - 104) ** 2 > 8.5 * 8.5) return bayer(x, y) < 0.62 ? 1 : 2;
    if (Math.abs(x - 53) < 1.2 || Math.abs(y - 104) < 1.2) return 1;
    // Diagonal glass glint
    if ((x + y >= 153 && x + y <= 156) && x < 55) return 2;
    return bayer(x, y) < 0.24 + (y > 104 ? 0.14 : 0) ? 1 : 2;
  }, 2);
  rect(staticBuf, 40, 116, 26, 4, (x, y) => y === 117 ? 2 : 1, 1);

  // Arched wooden plank door on right
  poly(staticBuf, [
    [83, 133], [83, 106], [86, 100], [92, 97], [98, 97], [104, 100], [107, 106], [107, 133]
  ], (x, y) => {
    // Inner plank grooves
    if (x === 89 || x === 95 || x === 101) return 1;
    // Iron hinge straps
    if ((y >= 109 && y <= 111 && x < 91) || (y >= 123 && y <= 125 && x < 91)) return 1;
    // Round knob
    if ((x - 102) ** 2 + (y - 117) ** 2 <= 2.5) return 2;
    if ((x - 102) ** 2 + (y - 117) ** 2 <= 6.2) return 1;
    return bayer(x, y) < 0.44 + (x > 98 ? 0.14 : 0) ? 1 : 2;
  }, 2);
  // Door stone step
  rect(staticBuf, 79, 131, 32, 5, (x, y) => y === 132 ? 2 : (bayer(x, y) < 0.3 ? 1 : 2), 1);

  // Thick overhanging golden thatched straw roof (signature scalloped woodcut layers)
  const roofPts = [
    [52, 41], [104, 41], [129, 59], [140, 81],
    [134, 87], [123, 84], [112, 88], [100, 83], [88, 87], [78, 82],
    [66, 87], [54, 83], [42, 88], [31, 84], [21, 87], [16, 81], [27, 59]
  ];
  poly(staticBuf, roofPts, (x, y) => {
    const t = (y - 41) / 46;
    // Upper ridge crest highlighted straw bundle
    if (y < 46) return (x % 4 === 0) ? 1 : 2;
    // Layered straw tiers fanning slightly outward from center ridge
    const fanX = x + (x - 78) * (1 - t) * 0.25;
    const tier = (y - 42) % 11;
    const scallop = Math.sin(fanX * 0.45 + Math.floor((y - 42) / 11) * 1.9) * 1.6;
    const inSeam = tier + scallop > 9.4;
    const stalk = ((Math.round(fanX) + Math.floor((y - 42) / 11) * 2) % 3) === 0;
    const rightShadow = x > 86 ? (x - 86) / 60 * 0.28 : 0;
    const lowerShadow = t > 0.72 ? (t - 0.72) * 0.9 : 0;
    if (inSeam) return 1;
    return (stalk && bayer(x, y) < 0.48 + rightShadow) || bayer(x, y) < 0.14 + rightShadow + lowerShadow ? 1 : 2;
  }, 2);

  // Attic dormer circular glass pane tucked under roof crown
  disc(staticBuf, 78, 63, 9.5, (x, y) => {
    if ((x - 78) ** 2 + (y - 63) ** 2 > 6.8 * 6.8) return bayer(x, y) < 0.65 ? 1 : 2;
    if (Math.abs(x - 78) < 1.1 || Math.abs(y - 63) < 1.1) return 1;
    return bayer(x, y) < 0.35 ? 1 : 2;
  }, 2);

  // Roof ridge top straw tufts
  for (let rx = 56; rx <= 100; rx += 8) {
    rect(staticBuf, rx, 38, 3, 4, (x, y) => y === 38 ? 2 : 1, 1);
  }

  // Leafy flanking bushes anchored at cottage corners
  drawBush(staticBuf, 28, 128, 10);
  drawBush(staticBuf, 127, 128, 10);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(staticBuf);

    // Rising puffy chimney smoke (4 seamless billowing puffs with ink contour)
    for (let k = 0; k < 4; k++) {
      const life = ((f / 48) + k * 0.25) % 1;
      const sx = 42 + Math.sin(life * Math.PI * 2 + k) * 5 + life * 9;
      const sy = 28 - life * 17;
      const r = 3.2 + Math.sin(life * Math.PI) * 3.6;
      disc(buf, sx, sy, r, (x, y) => {
        const ny = (y - (sy - r)) / (r * 2);
        return ny > 0.68 && bayer(x, y) < 0.35 ? 1 : 2;
      }, 2);
    }

    // Subtle warm twinkling candle glint inside left cottage glass
    const ph = (f / 48) * Math.PI * 2;
    if (Math.sin(ph * 2) > 0.25) {
      const wx = 50, wy = 101;
      buf[wy * S + wx] = 2;
      buf[wy * S + wx + 1] = 2;
      buf[(wy + 1) * S + wx] = 2;
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_cottage_straw_mono;
},
function(){
const bld_brick_house_mono = (() => {
  // レンガの家 12fps・48コマ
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

  function brickPattern(x, y, shadeAdd = 0) {
    const row = Math.floor(y / 6);
    const off = (row % 2) * 6;
    const bx = (x + off) % 12;
    const by = y % 6;
    // Crisp white-mortar engraved brickwork
    if (by === 0 || bx === 0) return 2;
    const v = hash(Math.floor((x + off) / 12), row);
    const dens = 0.44 + v * 0.24 + shadeAdd;
    return (by === 5 || bayer(x, y) < dens) ? 1 : 2;
  }

  function drawFlowerBox(target, wx, wy, ww) {
    // Glass frame + wooden box filled with tiny bright stippled flowers
    rect(target, wx, wy + 16, ww, 5, (x, y) => y === wy + 17 ? 2 : (bayer(x, y) < 0.7 ? 1 : 2), 1);
    for (let fx = wx + 3; fx <= wx + ww - 3; fx += 5) {
      disc(target, fx, wy + 14, 2.6, (x, y) => (x === fx && y === wy + 14) ? 1 : 2, 1);
    }
  }

  // Ground shadow base
  poly(staticBuf, [[20, 134], [136, 134], [132, 139], [24, 139]], (x, y) => bayer(x, y) < 0.65 ? 1 : 2, 0);

  // Brick chimney rising on right roof peak
  rect(staticBuf, 102, 30, 17, 26, (x, y) => brickPattern(x, y, 0.08), 2);
  rect(staticBuf, 99, 27, 23, 6, (x, y) => y === 28 ? 2 : (bayer(x, y) < 0.28 ? 1 : 2), 2);

  // Left side brick wall
  rect(staticBuf, 28, 78, 48, 56, (x, y) => {
    if (y < 84) return bayer(x, y) < 0.8 ? 1 : 2;
    if (y > 125) return bayer(x, y) < 0.68 ? 1 : 2;
    return brickPattern(x, y, 0.0);
  }, 2);

  // Front-facing triangular brick gable wing on right
  poly(staticBuf, [[68, 78], [98, 43], [128, 78], [128, 134], [68, 134]], (x, y) => {
    if (y > 125) return bayer(x, y) < 0.72 ? 1 : 2;
    return brickPattern(x, y, 0.08);
  }, 2);

  // Left-slope dark-blue slate shingle roof
  poly(staticBuf, [[20, 79], [40, 39], [98, 39], [68, 79]], (x, y) => {
    const row = Math.floor((y - 39) / 8);
    const off = (row % 2) * 5;
    const rx = (x + off) % 10;
    const ry = (y - 39) % 8;
    // Deep woodcut slate roof: dark tile body with crisp white sunlit top edge
    if (ry === 0) return 2;
    if (ry === 7 || rx === 0) return 1;
    const hatch = (x + y) % 3 === 0;
    return (hatch || bayer(x, y) < 0.68) ? 1 : 2;
  }, 2);

  // Thick gable roof fascia trim around right-facing triangle
  poly(staticBuf, [[62, 80], [98, 36], [134, 80], [128, 82], [98, 45], [68, 82]], (x, y) => (x + y) % 4 === 0 ? 1 : 2, 2);

  // Stone corner quoins separating brick sides cleanly
  for (let qy = 80; qy < 126; qy += 8) {
    const qw = (qy / 8) % 2 === 0 ? 7 : 5;
    rect(staticBuf, 67, qy, qw, 6, (x, y) => y === qy + 1 ? 2 : (bayer(x, y) < 0.25 ? 1 : 2), 1);
  }

  // Arched wooden front door centered under left side eave
  rect(staticBuf, 74, 98, 22, 36, (x, y) => {
    if (x === 81 || x === 88) return 1;
    if ((x - 91) ** 2 + (y - 117) ** 2 <= 2.3) return 2;
    if ((x - 91) ** 2 + (y - 117) ** 2 <= 5.5) return 1;
    return bayer(x, y) < 0.62 ? 1 : 2;
  }, 2);
  // Crisp little door awning
  poly(staticBuf, [[70, 98], [74, 93], [96, 93], [100, 98]], (x, y) => y === 94 ? 2 : 1, 1);

  // Side left glass + flower box
  rect(staticBuf, 39, 95, 20, 18, (x, y) => {
    if (x < 42 || x >= 56 || y < 98 || y >= 110) return 1;
    if (x === 49 || y === 104) return 1;
    return bayer(x, y) < 0.14 ? 1 : 2;
  }, 1);
  drawFlowerBox(staticBuf, 37, 96, 24);

  // Right wall glass + flower box
  rect(staticBuf, 102, 95, 19, 18, (x, y) => {
    if (x < 105 || x >= 118 || y < 98 || y >= 110) return 1;
    if (x === 111 || y === 104) return 1;
    return bayer(x, y) < 0.14 ? 1 : 2;
  }, 1);
  drawFlowerBox(staticBuf, 100, 96, 23);

  // Gable attic circular medallion glass
  disc(staticBuf, 98, 69, 9, (x, y) => {
    if ((x - 98) ** 2 + (y - 69) ** 2 > 6.5 * 6.5) return 1;
    if (Math.abs(x - 98) < 1 || Math.abs(y - 69) < 1) return 1;
    return 2;
  }, 2);

  // Flanking round green garden bushes
  for (const [bx, by] of [[25, 128], [130, 128]]) {
    disc(staticBuf, bx, by, 8.5, (x, y) => {
      const lit = (y - (by - 8.5)) / 17;
      return bayer(x, y) < 0.34 + lit * 0.56 ? 1 : 2;
    }, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.set(staticBuf);

    // Chimney smoke puffs drifting smoothly up and right
    for (let k = 0; k < 4; k++) {
      const life = ((f / 48) + k * 0.25) % 1;
      const sx = 110 + Math.sin(life * Math.PI * 2 + k) * 4 + life * 8;
      const sy = 25 - life * 15;
      const r = 3.0 + Math.sin(life * Math.PI) * 3.4;
      disc(buf, sx, sy, r, (x, y) => {
        const ny = (y - (sy - r)) / (r * 2);
        return ny > 0.65 && bayer(x, y) < 0.38 ? 1 : 2;
      }, 2);
    }

    // Gentle warm lantern shimmer across left/right/gable panes
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    if (glow > 0.6) {
      for (const [wx, wy] of [[44, 100], [107, 100], [95, 66]]) {
        buf[wy * S + wx] = 2; buf[wy * S + wx + 1] = 2;
        buf[(wy + 1) * S + wx] = 2; buf[(wy + 1) * S + wx + 1] = 2;
      }
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_brick_house_mono;
},
function(){
const bld_bakery_shop_mono = (() => {
  // 街のパン屋 12fps・48コマ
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

  // Ground shadow
  poly(staticBuf, [[30, 134], [138, 134], [135, 139], [33, 139]], (x, y) => bayer(x, y) < 0.65 ? 1 : 2, 0);

  // Brick chimney top left
  rect(staticBuf, 52, 26, 17, 22, (x, y) => {
    const r = Math.floor(y / 5);
    if (y % 5 === 0 || (x + (r % 2) * 5) % 10 === 0) return 2;
    return bayer(x, y) < 0.62 ? 1 : 2;
  }, 2);
  rect(staticBuf, 49, 24, 23, 5, (x, y) => y === 25 ? 2 : 1, 2);

  // Shopfront bright cream plaster walls
  rect(staticBuf, 38, 84, 92, 50, (x, y) => {
    if (y < 91) return bayer(x, y) < 0.62 - (y - 84) * 0.06 ? 1 : 2;
    if (y >= 123) {
      // Wainscoting dark timber base paneling
      if (x % 9 === 0) return 1;
      return bayer(x, y) < 0.38 ? 1 : 2;
    }
    return bayer(x, y) < 0.04 ? 1 : 2;
  }, 2);

  // Big bakery display glass with breads inside!
  rect(staticBuf, 46, 94, 44, 26, (x, y) => {
    if (x < 49 || x >= 87 || y < 97 || y >= 117) return 1;
    // Wooden shelf line
    if (y === 111) return 1;
    // Diagonal bright reflection streak
    if ((x + y >= 151 && x + y <= 155) || (x + y === 159)) return 2;
    return bayer(x, y) < 0.42 ? 1 : 2;
  }, 1);
  // Baked goods silhouettes sitting on display shelf
  disc(staticBuf, 57, 108, 4.2, (x, y) => y < 107 ? 2 : (bayer(x, y) < 0.4 ? 1 : 2), 1);
  disc(staticBuf, 68, 108, 4.5, (x, y) => y < 107 ? 2 : (bayer(x, y) < 0.35 ? 1 : 2), 1);
  poly(staticBuf, [[75, 109], [84, 101], [86, 103], [77, 111]], () => 2, 1);

  // Glass wooden frame divider
  rect(staticBuf, 67, 96, 2, 22, () => 1, 0);

  // Wooden bakery door on right
  rect(staticBuf, 98, 94, 22, 40, (x, y) => {
    if (x >= 102 && x <= 116 && y >= 98 && y <= 110) {
      return (x + y === 210 || x + y === 211) ? 2 : (bayer(x, y) < 0.25 ? 1 : 2);
    }
    if ((x - 102) ** 2 + (y - 118) ** 2 <= 2.3) return 2;
    if ((x - 102) ** 2 + (y - 118) ** 2 <= 5.5) return 1;
    return bayer(x, y) < 0.56 ? 1 : 2;
  }, 2);
  rect(staticBuf, 95, 131, 28, 4, (x, y) => y === 132 ? 2 : 1, 1);

  // Hanging iron bracket extending off left wall
  rect(staticBuf, 15, 75, 25, 3, () => 1, 1);
  poly(staticBuf, [[27, 78], [38, 78], [38, 89]], () => 1, 0);

  // Steep pitched scalloped roof
  poly(staticBuf, [[34, 67], [46, 37], [122, 37], [134, 67]], (x, y) => {
    const row = Math.floor((y - 37) / 7);
    const off = (row % 2) * 5;
    const rx = (x + off) % 10;
    const ry = (y - 37) % 7;
    if (ry === 0) return 2;
    if (ry === 6 || rx === 0) return 1;
    return (bayer(x, y) < 0.54 + (y - 37) * 0.005) ? 1 : 2;
  }, 2);

  // Classic alternating red/white striped awning with scalloped valance
  const awPts = [[29, 85], [34, 67], [134, 67], [139, 85]];
  for (let i = 0; i < 11; i++) {
    const sx = 31 + i * 9.8;
    awPts.push([sx + 4.9, 88]);
    awPts.push([sx + 9.8, 84]);
  }
  poly(staticBuf, [
    [31, 86], [34, 67], [134, 67], [137, 86],
    [131, 89], [125, 85], [119, 89], [113, 85], [107, 89], [101, 85],
    [95, 89], [89, 85], [83, 89], [77, 85], [71, 89], [65, 85],
    [59, 89], [53, 85], [47, 89], [41, 85], [35, 89]
  ], (x, y) => {
    // Slant stripes slightly outward like real awning perspective
    const slant = (x - 84) * (1 - (y - 67) / 22) * 0.14;
    const band = Math.floor((x + slant - 31) / 10);
    if (y === 82) return 1;
    if (band % 2 === 0) {
      // Dark "red" awning stripe with diagonal woodcut lines
      return ((x + y) % 3 === 0 || bayer(x, y) < 0.68) ? 1 : 2;
    }
    return bayer(x, y) < 0.05 ? 1 : 2;
  }, 2);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.set(staticBuf);

    // Gently swinging hanging croissant signboard
    const swing = Math.round(Math.sin(ph) * 2.5);
    const signX = 16 + swing;
    // Hanging chains
    for (let cy = 78; cy <= 83; cy++) {
      buf[cy * S + (signX + 4)] = 1;
      buf[cy * S + (signX + 16)] = 1;
    }
    rect(buf, signX, 83, 21, 18, (x, y) => {
      if (x === signX + 1 || x === signX + 19 || y === 84 || y === 99) return 2;
      if (x < signX + 3 || x > signX + 17 || y < 86 || y > 97) return 1;
      // Cute croissant arc silhouette inside sign
      const dx = x - (signX + 10.5), dy = y - 92;
      const d = Math.hypot(dx * 0.85, dy);
      if (d <= 5.2 && Math.hypot(dx, dy - 3.2) >= 2.8) return 2;
      return 1;
    }, 2);

    // Sweet baking steam puffs drifting out of chimney
    for (let k = 0; k < 4; k++) {
      const life = ((f / 48) + k * 0.25) % 1;
      const sx = 60 + Math.sin(life * Math.PI * 2 + k) * 4 + life * 7;
      const sy = 22 - life * 13;
      const r = 2.8 + Math.sin(life * Math.PI) * 3.1;
      disc(buf, sx, sy, r, (x, y) => {
        const ny = (y - (sy - r)) / (r * 2);
        return ny > 0.65 && bayer(x, y) < 0.35 ? 1 : 2;
      }, 2);
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_bakery_shop_mono;
},
function(){
const bld_stone_arch_bridge_mono = (() => {
  // 石のアーチ橋 12fps・48コマ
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

  // Bake static stone arch bridge structure + river bed mask
  const riverTop = 104, riverBot = 132, xL = 14, xR = 142;

  // Draw main bridge masonry body with parabolic curved deck and circular opening
  tmp.fill(0);
  for (let y = 36; y <= 116; y++) {
    for (let x = xL; x <= xR; x++) {
      const u = (x - 78) / 64;
      const topY = 44 + u * u * 26;
      const deckBot = 60 + u * u * 20;
      const pierL = 40, pierR = 116;
      const inArch = (x > pierL && x < pierR) &&
        Math.hypot((x - 78) / 38, (y - 108) / 38) < 1.0 && y <= 112;
      if (y < topY || y > 110 || inArch) continue;

      const distArch = Math.hypot((x - 78) / 38, (y - 108) / 38);
      // Coping stone cap row along curved bridge top
      if (y - topY < 6.5) {
        const seam = ((x % 12) === 0);
        tmp[y * S + x] = (seam || y - topY < 1.6) ? 1 : (y - topY < 3.6 ? 2 : (bayer(x, y) < 0.25 ? 1 : 2));
      } else if (y - deckBot < 2.2 && y > deckBot - 2.0) {
        // String course dividing parapet from arch wall
        tmp[y * S + x] = 1;
      } else if (distArch >= 1.0 && distArch <= 1.24 && x > 32 && x < 124) {
        // Radial stone voussoir wedge blocks framing the arch!
        const ang = Math.atan2(y - 108, x - 78);
        const wedge = Math.abs(((ang * 14 / Math.PI) % 1 + 1) % 1 - 0.5);
        const mortar = wedge > 0.43 || distArch > 1.20;
        const v = hash(Math.floor(ang * 14 / Math.PI), 7);
        tmp[y * S + x] = mortar ? 1 : (bayer(x, y) < 0.22 + v * 0.2 ? 1 : 2);
      } else {
        // Classic ashlar curved stone block wall
        const row = Math.floor(y / 8);
        const bx = (x + (row % 2) * 7) % 14;
        const by = y % 8;
        if (bx === 0 || by === 0) tmp[y * S + x] = 1;
        else {
          const v = hash(Math.floor((x + (row % 2) * 7) / 14), row);
          const shade = 0.18 + v * 0.22 + (x > 96 ? 0.16 : 0) + (y > 90 ? 0.14 : 0);
          tmp[y * S + x] = bayer(x, y) < shade ? 1 : 2;
        }
      }
    }
  }

  // Shadowy underside barrel vault inner wall inside back of arch
  for (let y = 72; y <= 105; y++) {
    for (let x = 42; x <= 114; x++) {
      const i = y * S + x;
      if (tmp[i]) continue;
      if (Math.hypot((x - 78) / 38, (y - 108) / 38) < 1.0 &&
          Math.hypot((x - 78) / 35, (y - 117) / 34) >= 1.0) {
        tmp[i] = ((((x + y) % 3) === 0) || bayer(x, y) < 0.78) ? 1 : 2;
      }
    }
  }

  // Ink outer silhouette of bridge
  for (let y = 32; y <= 114; y++) {
    for (let x = xL - 3; x <= xR + 3; x++) {
      const i = y * S + x;
      if (tmp[i]) staticBuf[i] = tmp[i];
      else {
        let e = false;
        for (let oy = -2; oy <= 2 && !e; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (ox * ox + oy * oy <= 5 && tmp[(y + oy) * S + x + ox]) { e = true; break; }
          }
        }
        if (e) staticBuf[i] = 1;
      }
    }
  }

  // Lush riverbank shrubs tucked on both ends
  for (const [bx, by] of [[24, 99], [31, 102], [131, 99], [124, 102]]) {
    disc(staticBuf, bx, by, 7.2, (x, y) => {
      const ny = (y - (by - 7)) / 14;
      return bayer(x, y) < 0.34 + ny * 0.56 ? 1 : 2;
    }, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.set(staticBuf);

    // Animated flowing river beneath the bridge arch
    const flow = f * 2;
    for (let y = riverTop; y <= riverBot; y++) {
      for (let x = xL; x <= xR; x++) {
        // Taper rounded water strip corners slightly for clean emblem silhouette
        const edgeX = Math.min(x - xL, xR - x);
        const edgeY = Math.min(y - riverTop, riverBot - y);
        if (edgeX < 3 && edgeY < 3) continue;
        if (y === riverTop || y === riverBot || x === xL || x === xR) {
          buf[y * S + x] = 1;
          continue;
        }
        if (y === riverTop + 1 || y === riverBot - 1 || x === xL + 1 || x === xR - 1) {
          buf[y * S + x] = 1;
          continue;
        }
        const wave = Math.sin((x - flow) * 0.14 + y * 0.48) + Math.cos((x + flow * 0.5) * 0.08 - y * 0.35);
        // Dark crisp engraving shadow under bridge arch center vs bright sparkling sides
        const underArch = (x > 40 && x < 116 && y < 115) ? 0.22 : 0;
        if (wave > 1.25 && (y % 4 === 2)) {
          buf[y * S + x] = 2; // scrolling white ripple crest
        } else {
          const hatch = (y % 3 === 0) && bayer(x, y) < 0.72 + underArch;
          buf[y * S + x] = (hatch || bayer(x, y) < 0.44 + underArch - wave * 0.12) ? 1 : 2;
        }
      }
    }

    // Crisp horizontal river wave glint dashes drifting smoothly
    for (let k = 0; k < 6; k++) {
      const wy = riverTop + 5 + (k % 4) * 6;
      const wx = xL + 8 + ((Math.round(k * 27 + f * 2.5)) % 104);
      const len = 7 + (k % 2) * 5;
      for (let i = 0; i < len; i++) {
        const px = wx + i;
        if (px > xL + 3 && px < xR - 3) {
          buf[wy * S + px] = 2;
          if (wy + 1 < riverBot - 2 && (i > 1 && i < len - 1)) buf[(wy + 1) * S + px] = 1;
        }
      }
    }

    // Subtle twinkling water sparkle
    if (Math.sin(ph * 3) > 0.3) {
      const sx = 78 + Math.round(Math.cos(ph) * 18), sy = 114;
      for (let i = -3; i <= 3; i++) { buf[sy * S + sx + i] = 2; buf[(sy + i) * S + sx] = 2; }
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_stone_arch_bridge_mono;
}
]);
