window.pixelBatch("9491-hi",[
function(){
const ui_share_nodes_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16 & 255, n >> 8 & 255, n & 255);
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = a >> 8 & 255, ab = a >> 16 & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * t),
      Math.round(ag + ((b >> 8 & 255) - ag) * t),
      Math.round(ab + ((b >> 16 & 255) - ab) * t)
    );
  }
  function ramp(list, steps) {
    const s = list.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (s.length - 1);
      const k = Math.min(s.length - 2, Math.floor(p));
      r[i] = mix(s[k], s[k + 1], p - k);
    }
    return r;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const orbR = ramp(["#0c1e52", "#143d96", "#1c67d1", "#3394f0", "#76c6ff", "#c8eeff", "#ffffff"], 28);
  const rodR = ramp(["#112761", "#1a4aa3", "#2574d8", "#4ca4fa", "#96d4ff", "#e6f7ff"], 24);
  const metalR = ramp(["#2c3852", "#596a8c", "#95a8c9", "#d6e2f5", "#ffffff"], 16);
  const outCol = hex("#0f1c42");

  // Node positions forming wide crisp '<' share triangle (~80% span)
  const nodes = [
    { x: 40, y: 82, r: 22 },   // Left origin
    { x: 122, y: 38, r: 21 },  // Top-right
    { x: 122, y: 126, r: 21 }  // Bottom-right
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const tNorm = f / 36;
    out.fill(0);

    const occ = new Uint8Array(N * N);

    // 1) Draw sleek cylindrical connecting metallic-blue rods
    const edges = [[nodes[0], nodes[1]], [nodes[0], nodes[2]]];
    // Travel pulse position along edge [0..1]
    const pulseT = (tNorm * 1.45) % 1.45;
    for (let e = 0; e < 2; e++) {
      const a = edges[e][0], b = edges[e][1];
      const dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      const ux = dx / len, uy = dy / len;
      const nx = -uy, ny = ux;
      const halfW = 8.5;

      for (let y = 16; y < N - 16; y++) {
        for (let x = 20; x < N - 20; x++) {
          const rx = x - a.x, ry = y - a.y;
          const s = rx * ux + ry * uy;
          if (s < 10 || s > len - 10) continue;
          const perp = rx * nx + ry * ny;
          if (Math.abs(perp) > halfW) continue;
          const idx = y * N + x;
          occ[idx] = 1;
          const pn = perp / halfW;
          const nz = Math.sqrt(Math.max(0, 1 - pn * pn));
          let l = 0.24 + nz * 0.50 - pn * 0.24;
          // Bright specular ribbon traveling down center axis of rod
          const st = s / len;
          const dp = Math.abs(st - pulseT);
          if (dp < 0.14) l += (1 - dp / 0.14) * 0.55;
          // Brushed silver collar rings right where rods meet orbs
          if (s < 26 || s > len - 25) {
            out[idx] = pick(metalR, 0.30 + nz * 0.54 - pn * 0.22, x, y, 0.03);
          } else {
            out[idx] = pick(rodR, l, x, y, 0.04);
          }
        }
      }
    }

    // 2) Draw three plump glossy sapphire-glass spherical nodes
    const arrival = clamp(1 - Math.abs(pulseT - 0.92) / 0.26, 0, 1);
    const originGlow = clamp(1 - Math.abs(pulseT - 0.06) / 0.22, 0, 1);

    for (let n = 0; n < 3; n++) {
      const nd = nodes[n];
      const glow = n === 0 ? originGlow : arrival;
      const rad = nd.r + glow * 2.2;
      for (let y = Math.floor(nd.y - rad); y <= Math.ceil(nd.y + rad); y++) {
        for (let x = Math.floor(nd.x - rad); x <= Math.ceil(nd.x + rad); x++) {
          const dx = x - nd.x, dy = y - nd.y;
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const idx = y * N + x;
          occ[idx] = 1;
          const u = dx / rad, v = dy / rad;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const rn = d / rad;
          let l = 0.22 + Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z) * 0.66 + glow * 0.22;
          // Subtle polished outer bevel rim
          if (rn > 0.84) l = l * 0.82 + (v < 0 ? 0.16 : -0.10);
          // Crisp glossy crescent reflection dot on upper-left
          const spec = Math.hypot(u + 0.34, v + 0.36);
          if (spec < 0.27) l += (0.27 - spec) * 2.2;
          if (v > 0.42 && u > 0.12 && rn > 0.55) l += 0.16;
          out[idx] = pick(orbR, l, x, y, 0.04);
        }
      }
      // Crisp specular highlight cluster
      const hx = Math.round(nd.x - nd.r * 0.36), hy = Math.round(nd.y - nd.r * 0.36);
      out[hy * N + hx] = hex("#ffffff");
      out[hy * N + hx + 1] = hex("#e8f7ff");
      out[(hy + 1) * N + hx] = hex("#e8f7ff");
    }

    // Traveling glowing light orb dot riding cleanly along both edges
    if (pulseT > 0.16 && pulseT < 0.86) {
      for (const b of [nodes[1], nodes[2]]) {
        const px = Math.round(nodes[0].x + (b.x - nodes[0].x) * pulseT);
        const py = Math.round(nodes[0].y + (b.y - nodes[0].y) * pulseT);
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= 3.8) {
              out[(py + dy) * N + (px + dx)] = d < 1.8 ? hex("#ffffff") : hex("#9ce4ff");
            }
          }
        }
      }
    }

    // Clean colored outline around full icon
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = outCol;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_share_nodes_hi;
},
function(){
const ui_bookmark_star_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16 & 255, n >> 8 & 255, n & 255);
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = a >> 8 & 255, ab = a >> 16 & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * t),
      Math.round(ag + ((b >> 8 & 255) - ag) * t),
      Math.round(ab + ((b >> 16 & 255) - ab) * t)
    );
  }
  function ramp(list, steps) {
    const s = list.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (s.length - 1);
      const k = Math.min(s.length - 2, Math.floor(p));
      r[i] = mix(s[k], s[k + 1], p - k);
    }
    return r;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const goldR = ramp(["#6b2c0c", "#a34f12", "#d47c18", "#f0a922", "#ffd03d", "#ffea78", "#fff7ba", "#ffffff"], 32);
  const outGold = hex("#52230c");

  // Compute star radius with softly rounded points (in polar coords around center)
  function starBoundary(ang, outerR, innerR) {
    // 5-pointed star rotated so top point faces strictly upward (-pi/2)
    const a = ang + Math.PI / 2;
    const sector = Math.PI / 5;
    let t = ((a % (sector * 2)) + sector * 2) % (sector * 2);
    if (t > sector) t = sector * 2 - t;
    // Smooth cosine rounding near tip and inner valley
    const s = t / sector;
    const p1 = [0, outerR];
    const p2 = [Math.sin(sector) * innerR, Math.cos(sector) * innerR];
    // Ray-segment intersection with slight rounding blend
    const sinA = Math.sin(t), cosA = Math.cos(t);
    const ex = p2[0] - p1[0], ey = p2[1] - p1[1];
    const denom = sinA * ey - cosA * ex;
    const rawR = Math.abs(denom) > 0.0001 ? (p1[0] * ey - p1[1] * ex) / denom : outerR;
    // Softly chamfer extreme tip & inner valley for plump medallion silhouette
    const roundBias = Math.cos(s * Math.PI) * -2.8;
    return rawR + roundBias;
  }

  function sparkle(cx0, cy0, r, col, edge) {
    if (r < 1) return;
    cx0 = Math.round(cx0); cy0 = Math.round(cy0);
    for (let k = -r; k <= r; k++) {
      const ax = cx0 + k, ay = cy0 + k;
      if (ax > 2 && ax < N - 3 && cy0 > 2 && cy0 < N - 3) out[cy0 * N + ax] = Math.abs(k) === r ? edge : col;
      if (ay > 2 && ay < N - 3 && cx0 > 2 && cx0 < N - 3) out[ay * N + cx0] = Math.abs(k) === r ? edge : col;
    }
    if (r >= 2) out[cy0 * N + cx0] = hex("#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    // Subtle plump spring squash-and-stretch
    const pulse = Math.sin(ph) * 0.045;
    const sxMul = 1 + pulse;
    const syMul = 1 - pulse * 0.7;
    const outerR = 64;
    const innerR = 32;
    const cx = 82, cy = 84;
    const sweep = -95 + (f / 26) * 200;

    const occ = new Uint8Array(N * N);

    for (let y = 10; y < N - 10; y++) {
      const dy = (y - cy) / syMul;
      for (let x = 10; x < N - 10; x++) {
        const dx = (x - cx) / sxMul;
        const r = Math.hypot(dx, dy);
        if (r > outerR + 4) continue;
        const ang = Math.atan2(dy, dx);
        const bound = starBoundary(ang, outerR, innerR);
        if (r > bound) continue;

        const idx = y * N + x;
        occ[idx] = 1;

        // 10 crisp sculpted golden beveled facets meeting at the center apex!
        const aTop = ang + Math.PI / 2;
        const sector = Math.PI / 5;
        const facetIdx = Math.floor((((aTop % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / sector);
        const fAng = facetIdx * sector - Math.PI / 2 + sector * 0.5;
        const slope = 0.44;
        const nx = Math.cos(fAng) * slope;
        const ny = Math.sin(fAng) * slope;
        const nz = Math.sqrt(Math.max(0.1, 1 - nx * nx - ny * ny));
        const dotL = Math.max(0, -0.52 * nx - 0.58 * ny + 0.63 * nz);

        const rn = r / bound;
        let l = 0.24 + dotL * 0.62 + (1 - rn) * 0.14;

        // Crisp bevel ridge glint between facets
        const localA = ((((aTop % sector) + sector) % sector) / sector);
        if (localA < 0.08 || localA > 0.92) l += 0.12;
        // Raised outer golden lip bevel
        if (rn > 0.87) l = ny < 0 ? l + 0.14 : l - 0.20;
        // Center star pyramid apex glint
        if (r < 5) l = 0.94;

        // Sweeping diagonal metallic sheen across golden facets
        const sd = Math.abs((dx + dy * 0.8) - sweep);
        if (sd < 7) l += 0.28 * (1 - sd / 7);

        out[idx] = pick(goldR, l, x, y, 0.04);
      }
    }

    // Selective warm copper-brown outline (slightly firmer at bottom)
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = outGold;
        }
      }
    }

    // Twinkling corner sparkles orbiting outer points
    const t1 = (f + 4) % 36;
    if (t1 < 10) sparkle(30, 32, [0, 2, 4, 6, 5, 4, 3, 2, 1, 0][t1], hex("#fff09c"), hex("#b86b1a"));
    const t2 = (f + 18) % 36;
    if (t2 < 10) sparkle(134, 42, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][t2], hex("#fff8c9"), hex("#b8751d"));
    const t3 = (f + 28) % 36;
    if (t3 < 8) sparkle(132, 126, [0, 2, 3, 4, 3, 2, 1, 0][t3], hex("#ffe88a"), hex("#9e5c16"));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_bookmark_star_hi;
},
function(){
const ui_heart_like_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16 & 255, n >> 8 & 255, n & 255);
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = a >> 8 & 255, ab = a >> 16 & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * t),
      Math.round(ag + ((b >> 8 & 255) - ag) * t),
      Math.round(ab + ((b >> 16 & 255) - ab) * t)
    );
  }
  function ramp(list, steps) {
    const s = list.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (s.length - 1);
      const k = Math.min(s.length - 2, Math.floor(p));
      r[i] = mix(s[k], s[k + 1], p - k);
    }
    return r;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const heartR = ramp(["#470b28", "#7d123a", "#b81d4c", "#e3345e", "#f75c7e", "#ff91a8", "#ffc8d6", "#fff4f7"], 32);
  const outHeart = hex("#3a0b22");

  // Smooth exact heart SDF
  function heartSDF(px, py) {
    let x = Math.abs(px);
    let y = -py + 0.56;
    if (y + x > 1.0) return Math.hypot(x - 0.25, y - 0.75) - Math.SQRT2 / 4;
    const d1 = Math.hypot(x, y - 1.0);
    const t = Math.max(x + y, 0) * 0.5;
    const d2 = Math.hypot(x - t, y - t);
    return Math.min(d1, d2) * (x - y >= 0 ? 1 : -1);
  }

  // Pre-render plush canonical heart sprite once at init for fast frame blit
  const cx = 82, cy = 84, baseR = 84;
  const occ = new Uint8Array(N * N);
  const baseBuf = new Uint32Array(N * N);
  const rawDist = new Float32Array(N * N);

  for (let y = 12; y < N - 12; y++) {
    for (let x = 12; x < N - 12; x++) {
      const px = (x - cx) / baseR;
      const py = (y - cy) / baseR;
      const d = heartSDF(px, py);
      rawDist[y * N + x] = d;
      if (d <= 0.025) occ[y * N + x] = 1;
    }
  }

  // Smooth pillow depth field across heart interior to eliminate center crease seam
  for (let y = 14; y < N - 14; y++) {
    for (let x = 14; x < N - 14; x++) {
      const i = y * N + x;
      if (!occ[i]) continue;
      const px = (x - cx) / baseR;
      const py = (y - cy) / baseR;
      const d = rawDist[i];

      // Smooth outer-to-inner puff height + continuous cushion slope
      const h = Math.pow(clamp((-d + 0.025) / 0.42, 0, 1), 0.58);
      // Softly sampled wide gradient (smooths away sharp V-axis derivative jump!)
      const e = 7;
      const dxD = rawDist[y * N + (x + e)] - rawDist[y * N + (x - e)];
      const dyD = rawDist[(y + e) * N + x] - rawDist[(y - e) * N + x];
      const glen = Math.hypot(dxD, dyD) || 1;
      const slope = (1 - h) * 0.92;
      const nx = (dxD / glen) * slope;
      const ny = (dyD / glen) * slope;
      const nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));

      // Blend continuous spherical dome light + smooth pillow contour
      const dome = Math.max(0, -0.38 * px - 0.50 * py + 0.72 * (1 - Math.hypot(px, py) * 0.65));
      const bevel = Math.max(0, -0.45 * nx - 0.56 * ny + 0.70 * nz);
      let l = 0.22 + (bevel * 0.52 + dome * 0.48) * 0.62;

      // Soft warm ruby inner glow
      l += (1 - clamp(Math.hypot(px + 0.04, py + 0.12) / 0.72, 0, 1)) * 0.12;
      // Rosy bounce rim along lower-right curve
      if (h < 0.34 && py > 0.06 && px > 0.0) l += 0.18 * (1 - h / 0.34);
      // Crisp glossy curved crescent reflection on upper-left lobe
      const hl = Math.hypot((px + 0.31) * 1.45, (py + 0.25) * 1.0);
      if (hl < 0.22 && px < -0.10 && py < -0.02) {
        l += (0.22 - hl) * 2.8;
      }
      // Small secondary specular drop on upper-right lobe
      const hr = Math.hypot(px - 0.28, py + 0.30);
      if (hr < 0.10) l += (0.10 - hr) * 2.5;
      // Crisp tiny bright dot core
      if (Math.hypot(px + 0.36, py + 0.30) < 0.055) l = 1.0;

      baseBuf[i] = pick(heartR, l, x, y, 0.04);
    }
  }

  // Selective berry-burgundy outline baked directly onto canonical heart
  const baked = new Uint32Array(N * N);
  let minX = N, maxX = 0, minY = N, maxY = 0;
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (occ[i]) {
        baked[i] = baseBuf[i];
      } else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baked[i] = outHeart;
      } else continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  // Pre-build 16-bit integer-ish sparkle sprite drawer
  function sparkle(px, py, r) {
    if (r < 1) return;
    const cEdge = hex("#ff88a8");
    const cWht = hex("#ffffff");
    for (let k = -r; k <= r; k++) {
      out[py * N + px + k] = Math.abs(k) === r ? cEdge : cWht;
      out[(py + k) * N + px] = Math.abs(k) === r ? cEdge : cWht;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    // Double-beat lub-dub scale pulse
    const b1 = Math.exp(-Math.pow((f - 6) / 3.4, 2)) * 0.095;
    const b2 = Math.exp(-Math.pow((f - 14) / 2.8, 2)) * 0.055;
    const invS = 1 / (0.97 + b1 + b2);
    const lift = Math.round((b1 + b2) * 18);

    out.fill(0);
    const y0 = Math.max(4, Math.floor(cy + (minY - cy) / invS - 4));
    const y1 = Math.min(N - 5, Math.ceil(cy + (maxY - cy) / invS + 4));
    const x0 = Math.max(4, Math.floor(cx + (minX - cx) / invS - 4));
    const x1 = Math.min(N - 5, Math.ceil(cx + (maxX - cx) / invS + 4));

    for (let dy = y0; dy <= y1; dy++) {
      const sy = Math.round(cy + (dy + lift - cy) * invS);
      if (sy < minY || sy > maxY) continue;
      const srcRow = sy * N;
      const dstRow = dy * N;
      for (let dx = x0; dx <= x1; dx++) {
        const sx = Math.round(cx + (dx - cx) * invS);
        if (sx < minX || sx > maxX) continue;
        const c = baked[srcRow + sx];
        if (c) out[dstRow + dx] = c;
      }
    }

    // Glossy pink/white sparkles popping around heart on beat peak
    if (f >= 4 && f <= 20) {
      const kt = (f - 4) / 16;
      const s = Math.sin(kt * Math.PI);
      const pts = [
        [34, 34, -12, -10, 4],
        [130, 36, 12, -8, 4],
        [24, 96, -10, 6, 3],
        [138, 102, 10, 8, 3]
      ];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const px = Math.round(p[0] + p[2] * kt);
        const py = Math.round(p[1] + p[3] * kt);
        const r = Math.round(s * p[4]);
        if (px > 7 && px < N - 8 && py > 7 && py < N - 8) sparkle(px, py, r);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_heart_like_hi;
},
function(){
const ui_comment_bubble_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16 & 255, n >> 8 & 255, n & 255);
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = a >> 8 & 255, ab = a >> 16 & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * t),
      Math.round(ag + ((b >> 8 & 255) - ag) * t),
      Math.round(ab + ((b >> 16 & 255) - ab) * t)
    );
  }
  function ramp(list, steps) {
    const s = list.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (s.length - 1);
      const k = Math.min(s.length - 2, Math.floor(p));
      r[i] = mix(s[k], s[k + 1], p - k);
    }
    return r;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const bubbleR = ramp(["#0f245e", "#174299", "#2068cf", "#3392f0", "#6cc0ff", "#bce6ff", "#f2fbff"], 28);
  const pillR = ramp(["#7696c4", "#a8c0e0", "#d4e3f5", "#edf4fc", "#ffffff"], 18);
  const outCol = hex("#10204a");

  function inTail(x, y, bob) {
    // Plump curved speech tail pointing down-left
    const tx0 = 40, ty0 = 112 + bob;
    const tx1 = 68, ty1 = 112 + bob;
    const tipX = 36, tipY = 142 + bob;
    // Barycentric triangle check with soft curved left edge
    if (y < ty0 - 4 || y > tipY + 2) return false;
    const t = clamp((y - ty0) / (tipY - ty0), 0, 1);
    const leftX = tx0 + (tipX - tx0) * Math.pow(t, 0.72);
    const rightX = tx1 + (tipX - tx1) * Math.pow(t, 0.62);
    return x >= leftX && x <= rightX;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.5);
    out.fill(0);

    const cx = 82, cy = 70 + bob;
    const hw = 64, hh = 46, rad = 22;
    const occ = new Uint8Array(N * N);

    // 1) Sculpted rounded-rectangle enamel speech bubble + curved tail
    for (let y = 16; y < N - 10; y++) {
      for (let x = 14; x < N - 14; x++) {
        const ax = Math.max(0, Math.abs(x - cx) - (hw - rad));
        const ay = Math.max(0, Math.abs(y - cy) - (hh - rad));
        const bodyD = Math.hypot(ax, ay) - rad;
        const tailHit = inTail(x, y, bob);
        if (bodyD > 0 && !tailHit) continue;
        const idx = y * N + x;
        occ[idx] = 1;

        const vn = (y - (cy - hh)) / (hh * 2);
        const un = (x - cx) / hw;
        let l = 0.68 - vn * 0.36 - un * 0.14;
        // Soft glossy inner pillow bevel
        const inner = -bodyD;
        if (tailHit && bodyD > 0) {
          l = 0.38 - (y - (112 + bob)) / 36 * 0.18 - ((x - 42) / 26) * 0.08;
        } else {
          if (inner < 5.5) l = vn < 0.45 ? l + 0.24 : l - 0.18;
          else if (vn < 0.26 && inner > 6 && inner < 18) l += 0.12;
          // Crisp curved upper-left highlight arc
          if (y - (cy - hh) >= 5 && y - (cy - hh) <= 10 && x > cx - 42 && x < cx + 22) l += 0.20;
        }
        out[idx] = pick(bubbleR, l, x, y, 0.04);
      }
    }

    // Three crisp ivory-white rounded pill message lines clearly visible at frame 0, rippling top-to-bottom!
    const bars = [
      { x0: 44, x1: 120, y: 49 + bob, start: 14 },
      { x0: 44, x1: 112, y: 70 + bob, start: 20 },
      { x0: 44, x1: 92,  y: 91 + bob, start: 26 }
    ];
    for (let b = 0; b < 3; b++) {
      const br = bars[b];
      const fullW = br.x1 - br.x0;
      // Hold full & gleam brightly at frame 0, then softly pulse & re-draw in sequence
      const age = ((f - br.start + 36) % 36);
      let visFrac = 1.0;
      let shineX = -999;
      if (age < 7) visFrac = 0.25 + (age / 7) * 0.75;
      else if (age < 26) { visFrac = 1.0; shineX = br.x0 + ((age - 7) / 15) * fullW; }
      else visFrac = 1.0;

      const curEnd = br.x0 + Math.round(fullW * visFrac);
      const halfH = 6.2;

      // Soft indigo drop shadow underneath each white raised pill bar
      for (let y = Math.floor(br.y - halfH + 3); y <= Math.ceil(br.y + halfH + 3); y++) {
        for (let x = Math.floor(br.x0 + 1); x <= Math.ceil(curEnd + 2); x++) {
          const cxE = x < br.x0 + halfH ? br.x0 + halfH : x > curEnd - halfH ? curEnd - halfH : x;
          if (Math.hypot(x - cxE, y - (br.y + 3)) <= halfH && occ[y * N + x]) {
            out[y * N + x] = mix(out[y * N + x], hex("#0d225c"), 0.42);
          }
        }
      }

      // Main pill bar body
      for (let y = Math.floor(br.y - halfH); y <= Math.ceil(br.y + halfH); y++) {
        for (let x = br.x0; x <= curEnd; x++) {
          const cxE = x < br.x0 + halfH ? br.x0 + halfH : x > curEnd - halfH ? curEnd - halfH : x;
          const d = Math.hypot(x - cxE, y - br.y);
          if (d > halfH) continue;
          const vn = (y - br.y) / halfH;
          let l = 0.80 - vn * 0.24;
          if (Math.abs(x - shineX) < 10) l += 0.22;
          out[y * N + x] = pick(pillR, l, x, y, 0.03);
        }
      }
    }

    // Selective dark navy outline
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = outCol;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_comment_bubble_hi;
},
function(){
const ui_check_circle_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16 & 255, n >> 8 & 255, n & 255);
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = a >> 8 & 255, ab = a >> 16 & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * t),
      Math.round(ag + ((b >> 8 & 255) - ag) * t),
      Math.round(ab + ((b >> 16 & 255) - ab) * t)
    );
  }
  function ramp(list, steps) {
    const s = list.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (s.length - 1);
      const k = Math.min(s.length - 2, Math.floor(p));
      r[i] = mix(s[k], s[k + 1], p - k);
    }
    return r;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const jadeR = ramp(["#082924", "#0e4d3f", "#147a5e", "#1fa87c", "#42d49b", "#8cf0c4", "#d6ffea"], 30);
  const rimR = ramp(["#06211e", "#0c4237", "#196e57", "#32a37e", "#76ddb2", "#c8ffea"], 22);
  const chkR = ramp(["#8bb3a8", "#bad6ce", "#e2f0eb", "#f7fcfa", "#ffffff"], 18);
  const outCol = hex("#062620");

  // Segment distance helper for crisp thick rounded checkmark
  function segDist(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
  }

  // Pre-render sculptural beveled emerald circular medallion
  const cx = 82, cy = 82, R = 64;
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  for (let y = cy - R - 2; y <= cy + R + 2; y++) {
    for (let x = cx - R - 2; x <= cx + R + 2; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      const idx = y * N + x;
      occ[idx] = 1;
      const rn = d / R;
      const u = dx / R, v = dy / R;
      if (rn > 0.85) {
        // Polished outer emerald metallic bezel ring
        let l = 0.50 - v * 0.34 - u * 0.22;
        if (rn < 0.90) l += 0.16;
        if (rn > 0.94) l -= 0.18;
        baseBuf[idx] = pick(rimR, l, x, y, 0.03);
      } else {
        // Plump domed jade-emerald enamel face
        const ir = rn / 0.85;
        const z = Math.sqrt(Math.max(0, 1 - ir * ir));
        let l = 0.28 + Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z) * 0.62;
        // Soft glossy upper-left crescent highlight
        if (ir > 0.52 && ir < 0.84 && v < -0.15 && u < 0.28) {
          const arc = 1 - Math.abs(ir - 0.72) / 0.16;
          if (arc > 0) l += arc * 0.24;
        }
        // Subtle inner groove shadow separating bezel and dome
        if (rn > 0.81) l -= 0.16;
        // Bottom rim bounce light
        if (v > 0.42 && u > 0.1 && rn > 0.55) l += 0.16;
        baseBuf[idx] = pick(jadeR, l, x, y, 0.04);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    out.fill(0);
    out.set(baseBuf);

    // Full crisp checkmark visible at frame 0; bounces & gleams, then sweeps smoothly back in
    const pf = (f + 16) % 36;
    let drawT = 1.0;
    let pop = 0;
    if (pf < 12) drawT = clamp(pf / 10, 0.16, 1.0);
    else if (pf < 18) pop = Math.sin(((pf - 12) / 6) * Math.PI) * 1.5;
    else if (pf > 32) drawT = 1.0 - ((pf - 32) / 4) * 0.10;

    const p0 = [47, 84];
    const p1 = [72, 109];
    const p2 = [118, 56];
    const len1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const len2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const total = len1 + len2;
    const drawLen = total * drawT;
    const halfW = 10.5 + pop;
    const shinePos = -70 + ((pf - 12 + 36) % 36) * 12;

    // 1) Crisp soft dark-emerald cast shadow under checkmark
    for (let y = 40; y <= 130; y++) {
      for (let x = 32; x <= 136; x++) {
        const i = y * N + x;
        if (!occ[i]) continue;
        let d = 999;
        if (drawLen > 0) {
          const t1 = clamp(drawLen / len1, 0, 1);
          const e1x = p0[0] + (p1[0] - p0[0]) * t1;
          const e1y = p0[1] + (p1[1] - p0[1]) * t1;
          d = Math.min(d, segDist(x, y - 4, p0[0], p0[1], e1x, e1y));
        }
        if (drawLen > len1) {
          const t2 = clamp((drawLen - len1) / len2, 0, 1);
          const e2x = p1[0] + (p2[0] - p1[0]) * t2;
          const e2y = p1[1] + (p2[1] - p1[1]) * t2;
          d = Math.min(d, segDist(x, y - 4, p1[0], p1[1], e2x, e2y));
        }
        if (d <= halfW + 1.5) {
          out[i] = mix(out[i], hex("#06261f"), 0.44);
        }
      }
    }

    // 2) Raised crisp ivory-white rounded checkmark
    for (let y = 40; y <= 130; y++) {
      for (let x = 32; x <= 136; x++) {
        const i = y * N + x;
        if (!occ[i]) continue;
        let d = 999;
        if (drawLen > 0) {
          const t1 = clamp(drawLen / len1, 0, 1);
          const e1x = p0[0] + (p1[0] - p0[0]) * t1;
          const e1y = p0[1] + (p1[1] - p0[1]) * t1;
          d = Math.min(d, segDist(x, y, p0[0], p0[1], e1x, e1y));
        }
        if (drawLen > len1) {
          const t2 = clamp((drawLen - len1) / len2, 0, 1);
          const e2x = p1[0] + (p2[0] - p1[0]) * t2;
          const e2y = p1[1] + (p2[1] - p1[1]) * t2;
          d = Math.min(d, segDist(x, y, p1[0], p1[1], e2x, e2y));
        }
        if (d <= halfW) {
          const dn = d / halfW;
          let l = 0.88 - dn * 0.24;
          if (pf >= 12 && pf <= 26 && Math.abs((x - cx) + (y - cy) - shinePos) < 12) l = 1.0;
          out[i] = pick(chkR, l, x, y, 0.03);
        }
      }
    }

    // Diagonal gleam across green badge right after checkmark finishes drawing
    if (pf >= 13 && pf <= 25) {
      const sPos = -90 + (pf - 13) * 16;
      for (let y = cy - R + 6; y <= cy + R - 6; y++) {
        for (let x = cx - R + 6; x <= cx + R - 6; x++) {
          const i = y * N + x;
          if (!occ[i]) continue;
          const dist = Math.abs((x - cx) + (y - cy) * 0.7 - sPos);
          if (dist < 10) out[i] = mix(out[i], hex("#e6fff4"), 0.28 * (1 - dist / 10));
        }
      }
    }

    // Selective dark forest-emerald outline
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = outCol;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_check_circle_hi;
},
function(){
const ui_alert_triangle_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16 & 255, n >> 8 & 255, n & 255);
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = a >> 8 & 255, ab = a >> 16 & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * t),
      Math.round(ag + ((b >> 8 & 255) - ag) * t),
      Math.round(ab + ((b >> 16 & 255) - ab) * t)
    );
  }
  function ramp(list, steps) {
    const s = list.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (s.length - 1);
      const k = Math.min(s.length - 2, Math.floor(p));
      r[i] = mix(s[k], s[k + 1], p - k);
    }
    return r;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const amberR = ramp(["#73380d", "#b56210", "#de8d18", "#f7b522", "#ffd542", "#ffec7d", "#fff8c4"], 30);
  const rimR = ramp(["#5c2b0c", "#994c0e", "#d47f16", "#fab628", "#ffe470", "#fff7c4"], 22);
  const markR = ramp(["#110f1a", "#1e1b2c", "#322e46", "#4b4664"], 16);
  const outCol = hex("#45210c");

  // Rounded equilateral triangle SDF (returns < 0 inside)
  function triSDF(px, py, r) {
    const k = Math.sqrt(3.0);
    px = Math.abs(px) - r;
    py = py + r / k;
    if (px + k * py > 0) {
      const tx = (px - k * py) * 0.5;
      const ty = (-k * px - py) * 0.5;
      px = tx; py = ty;
    }
    px -= clamp(px, -2.0 * r, 0.0);
    return -Math.hypot(px, py) * Math.sign(py);
  }

  const cx = 82, cy = 96;
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  for (let y = 14; y < N - 12; y++) {
    for (let x = 10; x < N - 10; x++) {
      // Negative y flips upright triangle cleanly
      const d = triSDF(x - cx, -(y - cy), 52) - 16;
      if (d > 0) continue;
      const idx = y * N + x;
      occ[idx] = 1;

      const vn = (y - 24) / 118;
      const un = (x - cx) / 68;
      const edgeD = -d;

      if (edgeD < 11.5) {
        // Thick sculpted chamfered golden bezel border
        let l = 0.62 - vn * 0.34 - un * 0.22;
        if (edgeD < 3.5) l += (vn < 0.72 ? 0.20 : -0.14);
        if (edgeD > 9.0) l -= 0.16;
        baseBuf[idx] = pick(rimR, l, x, y, 0.04);
      } else {
        // Recessed satin amber warning face
        let l = 0.70 - vn * 0.26 - un * 0.12;
        // Soft glossy inner highlight triangle near top slope
        if (edgeD >= 11.5 && edgeD < 22 && vn < 0.68 && un < 0.15) l += 0.12;
        // Subtle bevel AO shadow along upper inner edge
        if (edgeD < 15.5 && vn < 0.70) l -= (15.5 - edgeD) * 0.03;
        baseBuf[idx] = pick(amberR, l, x, y, 0.04);
      }
    }
  }

  // Crisp dark-charcoal exclamation mark with soft recessed bevel edge
  for (let y = 52; y <= 122; y++) {
    for (let x = cx - 10; x <= cx + 10; x++) {
      const dx = x - cx;
      // Top vertical tapered pill bar
      const inBar = y >= 54 && y <= 96 && Math.abs(dx) <= (y < 60 ? Math.sqrt(Math.max(0, 36 - (60 - y) * (60 - y))) * 1.15 : y > 90 ? 5.5 + (96 - y) * 0.45 : 7.8 - ((y - 54) / 42) * 2.2);
      // Lower round exclamation dot
      const dotD = Math.hypot(dx, y - 112);
      const inDot = dotD <= 8.2;
      if (inBar || inDot) {
        const idx = y * N + x;
        const l = inDot ? (0.48 - dotD * 0.04 - (y - 112) * 0.03 - dx * 0.03) : (0.34 - (dx / 8) * 0.18 - (y - 54) / 42 * 0.14);
        baseBuf[idx] = pick(markR, l, x, y, 0.03);
        // Subtle bright inner lower edge bevel behind mark
        if (baseBuf[(y + 1) * N + x] && !inDot && y === 96) {
          baseBuf[(y + 2) * N + x] = mix(baseBuf[(y + 2) * N + x], hex("#fff6bd"), 0.55);
        }
      }
    }
  }

  // Selective warm bronze-brown outline
  const baked = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (occ[i]) { baked[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baked[i] = outCol;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    // Quick alert shake burst at start of cycle, calm breathing rest
    const shakeAmt = f < 14 ? Math.sin(f * 2.2) * (1 - f / 14) * 3.4 : 0;
    const sxOff = Math.round(shakeAmt);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const glowHi = hex("#fff8c4");

    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const sx = x - sxOff;
        if (sx < 3 || sx >= N - 3) continue;
        const c = baked[y * N + sx];
        if (!c) continue;
        if (c === outCol) {
          out[y * N + x] = c;
          continue;
        }
        // Subtle pulsing warning glow radiating along inner face
        const dCenter = Math.hypot((sx - cx) / 52, (y - 92) / 52);
        if (dCenter < 0.85 && pulse > 0.35 && ((c & 255) > 120)) {
          out[y * N + x] = mix(c, glowHi, (pulse - 0.35) * 0.34);
        } else {
          out[y * N + x] = c;
        }
      }
    }

    // Small warning glint dashes flicking softly beside the apex on shake peak
    if (f >= 2 && f <= 12) {
      const k = Math.sin(((f - 2) / 10) * Math.PI);
      const len = Math.round(4 + k * 7);
      const gc = hex("#ffe054"), ge = hex("#b06214");
      for (let i = 0; i < len; i++) {
        const ax1 = 44 - i, ay1 = 36 - Math.round(i * 0.55);
        const ax2 = 120 + i, ay2 = 36 - Math.round(i * 0.55);
        if (ax1 > 5 && ay1 > 5) out[ay1 * N + ax1] = i === len - 1 ? ge : gc;
        if (ax2 < N - 6 && ay2 > 5) out[ay2 * N + ax2] = i === len - 1 ? ge : gc;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_alert_triangle_hi;
},
function(){
const ui_info_circle_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16 & 255, n >> 8 & 255, n & 255);
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = a >> 8 & 255, ab = a >> 16 & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * t),
      Math.round(ag + ((b >> 8 & 255) - ag) * t),
      Math.round(ab + ((b >> 16 & 255) - ab) * t)
    );
  }
  function ramp(list, steps) {
    const s = list.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (s.length - 1);
      const k = Math.min(s.length - 2, Math.floor(p));
      r[i] = mix(s[k], s[k + 1], p - k);
    }
    return r;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const blueR = ramp(["#0c1e54", "#143b8c", "#1c62c9", "#2e8cf0", "#68bfff", "#b5e6ff", "#e8f8ff"], 30);
  const rimR = ramp(["#091742", "#12347a", "#1d5eb8", "#3d8ee8", "#88c8ff", "#d8f2ff"], 22);
  const ivoryR = ramp(["#7f98c4", "#b2c5e3", "#dce6f5", "#f2f7fc", "#ffffff"], 18);
  const outCol = hex("#0c1c45");

  const cx = 82, cy = 82, R = 64;
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  for (let y = cy - R - 2; y <= cy + R + 2; y++) {
    for (let x = cx - R - 2; x <= cx + R + 2; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      const idx = y * N + x;
      occ[idx] = 1;
      const rn = d / R;
      const u = dx / R, v = dy / R;
      if (rn > 0.85) {
        // Polished sapphire outer bezel ring
        let l = 0.52 - v * 0.34 - u * 0.22;
        if (rn < 0.90) l += 0.16;
        if (rn > 0.94) l -= 0.18;
        baseBuf[idx] = pick(rimR, l, x, y, 0.03);
      } else {
        const ir = rn / 0.85;
        const z = Math.sqrt(Math.max(0, 1 - ir * ir));
        let l = 0.26 + Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z) * 0.64;
        // Glossy curved upper-left dome highlight crescent
        if (ir > 0.50 && ir < 0.84 && v < -0.14 && u < 0.28) {
          const arc = 1 - Math.abs(ir - 0.70) / 0.17;
          if (arc > 0) l += arc * 0.24;
        }
        if (rn > 0.81) l -= 0.16;
        if (v > 0.42 && u > 0.10 && rn > 0.55) l += 0.16;
        baseBuf[idx] = pick(blueR, l, x, y, 0.04);
      }
    }
  }

  // Serifed lowercase info symbol mask (dot + rounded stem + small serifs)
  function inInfoMark(x, y) {
    const dx = x - cx;
    // Upper crisp dot
    if (Math.hypot(dx, y - 51) <= 9.2) return true;
    // Center pillar stem
    if (y >= 72 && y <= 114 && Math.abs(dx) <= 8.5) return true;
    // Left top serif tab
    if (y >= 71 && y <= 82 && dx >= -16 && dx <= 8.5 && Math.hypot(Math.max(0, -10.5 - dx), y - 76.5) <= 5.6) return true;
    // Wide bottom balanced serif bar
    if (y >= 106 && y <= 118 && Math.abs(dx) <= 21) {
      const cap = Math.max(0, Math.abs(dx) - 15.5);
      if (Math.hypot(cap, y - 112) <= 5.8) return true;
    }
    return false;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);
    out.set(baseBuf);

    // Calm radial light pulse emanating smoothly from center behind the 'i'
    const waveR = (f / 36) * 56;
    for (let y = cy - R + 8; y <= cy + R - 8; y++) {
      for (let x = cx - R + 8; x <= cx + R - 8; x++) {
        const i = y * N + x;
        if (!occ[i]) continue;
        const dist = Math.hypot(x - cx, y - cy);
        if (dist < 52) {
          const ring = Math.max(0, 1 - Math.abs(dist - waveR) / 9);
          if (ring > 0) {
            const fade = Math.sin((f / 36) * Math.PI);
            out[i] = mix(out[i], hex("#b8ecff"), ring * fade * 0.28);
          }
        }
      }
    }

    // Diagonal glassy reflection sweep across dome
    const shinePos = -90 + (f / 28) * 185;
    for (let y = cy - R + 10; y <= cy + R - 10; y++) {
      for (let x = cx - R + 10; x <= cx + R - 10; x++) {
        const i = y * N + x;
        if (!occ[i]) continue;
        const d = Math.abs((x - cx) + (y - cy) * 0.7 - shinePos);
        if (d < 8) out[i] = mix(out[i], hex("#e6f7ff"), 0.22 * (1 - d / 8));
      }
    }

    // Soft cast indigo shadow under raised ivory 'i'
    for (let y = 40; y <= 126; y++) {
      for (let x = 56; x <= 108; x++) {
        if (inInfoMark(x, y - 3) && occ[y * N + x]) {
          out[y * N + x] = mix(out[y * N + x], hex("#091947"), 0.44);
        }
      }
    }

    // Raised crisp ivory 'i' emblem with soft gentle breathing sheen
    const breath = 0.5 + 0.5 * Math.sin(ph);
    for (let y = 38; y <= 122; y++) {
      for (let x = 56; x <= 108; x++) {
        if (!inInfoMark(x, y)) continue;
        const vn = (y - 42) / 76;
        const l = clamp(0.86 - vn * 0.24 + breath * 0.08, 0, 1);
        out[y * N + x] = pick(ivoryR, l, x, y, 0.03);
      }
    }

    // Selective dark sapphire outline
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = outCol;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_info_circle_hi;
},
function(){
const ui_refresh_arrows_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16 & 255, n >> 8 & 255, n & 255);
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = a >> 8 & 255, ab = a >> 16 & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * t),
      Math.round(ag + ((b >> 8 & 255) - ag) * t),
      Math.round(ab + ((b >> 16 & 255) - ab) * t)
    );
  }
  function ramp(list, steps) {
    const s = list.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (s.length - 1);
      const k = Math.min(s.length - 2, Math.floor(p));
      r[i] = mix(s[k], s[k + 1], p - k);
    }
    return r;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const arrowR = ramp(["#0d2359", "#154399", "#1f6fd4", "#3498f2", "#74c6ff", "#c4ecff", "#f2fbff"], 30);
  const outCol = hex("#0f1e47");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cx = 82, cy = 82;
  const rMid = 46;
  const halfW = 10.5;

  // Pre-bake base arrow signed mask + packed shade attributes once at init (fast rotation blit!)
  const occ0 = new Uint8Array(N * N);
  const baseL = new Float32Array(N * N); // precomputed cylindrical + bevel shade offset
  const baseEdge = new Uint8Array(N * N); // 1 if near outer lip

  function evalArrow(ux, uy) {
    const r = Math.hypot(ux, uy);
    const ang = Math.atan2(uy, ux);

    for (const shift of [0, Math.PI]) {
      let a = ang - shift;
      while (a < -Math.PI) a += Math.PI * 2;
      while (a > Math.PI) a -= Math.PI * 2;
      const a0 = -2.18, a1 = -0.34;
      if (a >= a0 && a <= a1) {
        const dr = Math.abs(r - rMid);
        if (dr <= halfW) return { hit: true, edge: halfW - dr, rn: (r - rMid) / halfW };
      }
      const tx = Math.cos(a0 + shift) * rMid;
      const ty = Math.sin(a0 + shift) * rMid;
      const td = Math.hypot(ux - tx, uy - ty);
      if (td <= halfW) return { hit: true, edge: halfW - td, rn: (r - rMid) / halfW };

      const tipAng = a1 + 0.42 + shift;
      const tipX = Math.cos(tipAng) * rMid;
      const tipY = Math.sin(tipAng) * rMid;
      const baseAng = a1 - 0.04 + shift;
      const baseX = Math.cos(baseAng) * rMid;
      const baseY = Math.sin(baseAng) * rMid;
      const dirX = tipX - baseX, dirY = tipY - baseY;
      const dirL = Math.hypot(dirX, dirY) || 1;
      const fx = dirX / dirL, fy = dirY / dirL;
      const nx = -fy, ny = fx;

      const s = (ux - baseX) * fx + (uy - baseY) * fy;
      const p = (ux - baseX) * nx + (uy - baseY) * ny;
      const headLen = 28, headHW = 20.5;
      if (s >= -2 && s <= headLen) {
        const maxHW = headHW * (1 - clamp(s / headLen, 0, 1));
        if (Math.abs(p) <= maxHW) {
          return { hit: true, edge: Math.min(s + 2, maxHW - Math.abs(p)), rn: p / Math.max(1, maxHW) };
        }
      }
    }
    return { hit: false };
  }

  for (let y = 12; y < N - 12; y++) {
    for (let x = 12; x < N - 12; x++) {
      const res = evalArrow(x - cx, y - cy);
      if (!res.hit) continue;
      const i = y * N + x;
      occ0[i] = 1;
      const nz = Math.sqrt(clamp(1 - res.rn * res.rn * 0.72, 0.1, 1));
      let sh = 0.28 + nz * 0.42;
      if (res.rn < -0.15 && res.rn > -0.58) sh += 0.12;
      baseL[i] = sh;
      if (res.edge < 2.8) baseEdge[i] = 1;
    }
  }

  const maxIdx = arrowR.length - 1;
  const occ = new Uint8Array(N * N);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const rot = (f / 36) * Math.PI;
    const ca = Math.cos(-rot), sa = Math.sin(-rot);
    out.fill(0);
    occ.fill(0);

    // Tight annulus loop skips center hole & corners -> blazing fast!
    for (let y = 14; y < N - 14; y++) {
      const ry = y - cy;
      const ry2 = ry * ry;
      const vn = ry * (1 / 64);
      const rowOff = y * N;
      const bRow = (y & 3) * 4;
      const rySa = -ry * sa;
      const ryCa = ry * ca;
      for (let x = 14; x < N - 14; x++) {
        const rx = x - cx;
        const r2 = rx * rx + ry2;
        if (r2 > 4624 || r2 < 625) continue;
        const sx = Math.round(cx + rx * ca + rySa);
        const sy = Math.round(cy + rx * sa + ryCa);
        const si = sy * N + sx;
        if (!occ0[si]) continue;

        const di = rowOff + x;
        occ[di] = 1;
        let l = baseL[si] - vn * 0.24 - rx * (0.14 / 64);
        if (baseEdge[si]) l += vn < 0.1 ? 0.22 : -0.18;
        l += (B4[bRow + (x & 3)] * 0.0625 - 0.5) * 0.04;
        const k = Math.round(l * maxIdx);
        out[di] = arrowR[k < 0 ? 0 : k > maxIdx ? maxIdx : k];
      }
    }

    // Crisp selective outline over bounding ring only
    for (let y = 13; y < N - 13; y++) {
      const rowOff = y * N;
      for (let x = 13; x < N - 13; x++) {
        const i = rowOff + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = outCol;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_refresh_arrows_hi;
},
function(){
const ui_print_preview_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16 & 255, n >> 8 & 255, n & 255);
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = a >> 8 & 255, ab = a >> 16 & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * t),
      Math.round(ag + ((b >> 8 & 255) - ag) * t),
      Math.round(ab + ((b >> 16 & 255) - ab) * t)
    );
  }
  function ramp(list, steps) {
    const s = list.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (s.length - 1);
      const k = Math.min(s.length - 2, Math.floor(p));
      r[i] = mix(s[k], s[k + 1], p - k);
    }
    return r;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const bodyR = ramp(["#6c7690", "#95a0b8", "#bec7d9", "#e0e5f0", "#f4f6fb", "#ffffff"], 26);
  const darkR = ramp(["#151a2a", "#262e45", "#3b4663", "#576485", "#7a88a8"], 18);
  const paperR = ramp(["#9ba6bf", "#c4cde0", "#e3e8f4", "#f5f7fc", "#ffffff"], 18);
  const inkBlue = hex("#2f68c4");
  const inkLight = hex("#6aa3eb");
  const outCol = hex("#1d243b");

  // Rounded rectangle helper
  function rrect(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    const occ = new Uint8Array(N * N);

    // Subtle mechanical hum jitter while printing
    const feed = f < 22 ? Math.sin((f / 22) * Math.PI * 0.5) : 1.0 - Math.max(0, (f - 28) / 8) * 0.45;
    const bodyBump = (f >= 2 && f <= 20 && (f % 4 === 0)) ? 1 : 0;

    // 1) Upper blank paper input sheet tucked in top rear tray (slightly slides down as printing starts)
    const topDrop = Math.round(feed * 6);
    for (let y = 20 + topDrop; y <= 62; y++) {
      for (let x = 44; x <= 120; x++) {
        const d = rrect(x, y, 44, 20 + topDrop, 120, 62, 5);
        if (d > 0) continue;
        const idx = y * N + x;
        occ[idx] = 1;
        const vn = (y - (20 + topDrop)) / 42;
        const un = (x - 82) / 38;
        let l = 0.88 - vn * 0.24 - un * 0.08;
        if (y > 46) l -= (y - 46) / 16 * 0.24; // cast AO shadow into slot
        out[idx] = pick(paperR, l, x, y, 0.03);
      }
    }

    // 2) Main sculpted pearl-white compact desktop printer body (y in [54..116])
    const by0 = 54 + bodyBump, by1 = 114 + bodyBump;
    for (let y = by0; y <= by1; y++) {
      for (let x = 18; x <= 146; x++) {
        const d = rrect(x, y, 18, by0, 146, by1, 14);
        if (d > 0) continue;
        const idx = y * N + x;
        occ[idx] = 1;

        const vn = (y - by0) / (by1 - by0);
        const un = (x - 82) / 64;
        let l = 0.82 - vn * 0.34 - un * 0.14;

        // Dark recessed top paper input slit
        if (y >= by0 + 2 && y <= by0 + 10 && x >= 38 && x <= 126) {
          const sd = rrect(x, y, 38, by0 + 2, 126, by0 + 10, 3);
          if (sd <= 0) {
            out[idx] = pick(darkR, 0.20 + (y - by0) * 0.03, x, y, 0.03);
            continue;
          }
        }
        // Subtle lower dark casing lip / chassis skirt
        if (y > by1 - 22) {
          const sl = 0.44 - (y - (by1 - 22)) / 22 * 0.24 - un * 0.08;
          out[idx] = pick(darkR, sl, x, y, 0.03);
          continue;
        }
        // Recessed horizontal seam line between top cover and front face
        if (y === by0 + 21) l -= 0.26;
        else if (y === by0 + 22) l += 0.16;

        // Crisp bevel highlight along rounded top corners
        if (d > -3.2 && vn < 0.45) l += 0.14;

        // Front-left cooling vent louvers
        if (y >= by0 + 28 && y <= by0 + 38 && (x === 32 || x === 38 || x === 44)) {
          out[idx] = pick(darkR, 0.24, x, y, 0.02);
          continue;
        }
        // Small tactile button dots on right control panel
        if (Math.hypot(x - 114, y - (by0 + 31)) < 3.4) {
          out[idx] = pick(darkR, 0.34, x, y, 0.02);
          continue;
        }
        // Glowing emerald-teal power status LED pulsing smoothly
        const ledD = Math.hypot(x - 128, y - (by0 + 31));
        if (ledD < 3.6) {
          const blink = 0.5 + 0.5 * Math.sin(ph * 2);
          out[idx] = ledD < 1.8 ? hex("#c8fff0") : mix(hex("#1c8c68"), hex("#32e8a8"), blink);
          continue;
        }
        out[idx] = pick(bodyR, l, x, y, 0.04);
      }
    }

    // 3) Dark recessed lower output slot mouth (y in [96..106])
    for (let y = by1 - 16; y <= by1 - 6; y++) {
      for (let x = 36; x <= 128; x++) {
        if (rrect(x, y, 36, by1 - 16, 128, by1 - 6, 4) <= 0) {
          out[y * N + x] = pick(darkR, 0.10 + (y - (by1 - 16)) * 0.015, x, y, 0.02);
        }
      }
    }

    // 4) Emerging crisp printed paper sheet gliding downward out of front slot!
    const sheetBottom = Math.round(118 + feed * 22);
    const sheetTop = by1 - 13;
    for (let y = sheetTop; y <= sheetBottom; y++) {
      const flare = ((y - sheetTop) / 40) * 3.5;
      const sx0 = Math.round(44 - flare), sx1 = Math.round(120 + flare);
      for (let x = sx0; x <= sx1; x++) {
        const d = rrect(x, y, sx0, sheetTop - 4, sx1, sheetBottom, 3);
        if (d > 0) continue;
        const idx = y * N + x;
        occ[idx] = 1;
        const vn = (y - sheetTop) / Math.max(1, sheetBottom - sheetTop);
        const un = (x - 82) / 40;
        let l = 0.94 - vn * 0.14 - un * 0.08;
        // Soft overhang AO shadow straight under output slot mouth
        if (y - sheetTop < 8) l -= (8 - (y - sheetTop)) / 8 * 0.30;
        out[idx] = pick(paperR, l, x, y, 0.03);

        // Clean crisp blue printed bar graphic lines sliding out cleanly
        const relY = y - (sheetBottom - 36);
        if (relY >= 6 && relY <= 10 && x >= sx0 + 10 && x <= sx0 + 36) out[idx] = inkBlue;
        if (relY >= 15 && relY <= 18 && x >= sx0 + 10 && x <= sx1 - 12) out[idx] = inkLight;
        if (relY >= 22 && relY <= 25 && x >= sx0 + 10 && x <= sx1 - 18) out[idx] = inkLight;
        if (relY >= 29 && relY <= 31 && x >= sx0 + 10 && x <= sx0 + 48) out[idx] = hex("#9cbce8");
      }
    }

    // Selective dark navy-slate outline
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = outCol;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_print_preview_hi;
},
function(){
const ui_camera_photo_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16 & 255, n >> 8 & 255, n & 255);
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = a >> 8 & 255, ab = a >> 16 & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * t),
      Math.round(ag + ((b >> 8 & 255) - ag) * t),
      Math.round(ab + ((b >> 16 & 255) - ab) * t)
    );
  }
  function ramp(list, steps) {
    const s = list.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (s.length - 1);
      const k = Math.min(s.length - 2, Math.floor(p));
      r[i] = mix(s[k], s[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const navyR = ramp(["#0e1328", "#1a2445", "#293866", "#3d518a", "#5c73ad", "#8ca2d4"], 26);
  const silverR = ramp(["#343d54", "#5c6884", "#8a98b5", "#bcc7dc", "#e2e9f5", "#ffffff"], 24);
  const lensR = ramp(["#060d24", "#0e2259", "#16449e", "#2678e0", "#64baff", "#b8ecff", "#ffffff"], 30);
  const gripR = ramp(["#0b0e1e", "#141a33", "#20294a", "#303d69"], 16);
  const outCol = hex("#0b1024");

  function rrect(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  // Pre-render the detailed navy compact camera chassis + brushed metal top plate
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  const bx0 = 18, bx1 = 146, by0 = 42, by1 = 128;

  // Raised shutter button on top-right
  for (let y = 32; y <= 44; y++) {
    for (let x = 110; x <= 130; x++) {
      const idx = y * N + x;
      occ[idx] = 1;
      const un = (x - 120) / 10;
      baseBuf[idx] = pick(silverR, 0.72 - un * 0.28 - (y - 32) * 0.02, x, y, 0.03);
    }
  }
  // Raised viewfinder hump centered slightly left
  for (let y = 29; y <= 44; y++) {
    for (let x = 58; x <= 104; x++) {
      const d = rrect(x, y, 58, 29, 104, 48, 7);
      if (d > 0) continue;
      const idx = y * N + x;
      occ[idx] = 1;
      const un = (x - 81) / 23;
      let l = 0.62 - un * 0.22 - (y - 29) * 0.025;
      if (y < 33) l += 0.20;
      baseBuf[idx] = pick(navyR, l, x, y, 0.04);
    }
  }

  // Main rounded rectangular camera body
  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      const d = rrect(x, y, bx0, by0, bx1, by1, 14);
      if (d > 0) continue;
      const idx = y * N + x;
      occ[idx] = 1;

      const vn = (y - by0) / (by1 - by0);
      const un = (x - 82) / 64;
      const isGrip = (x < 44 || x > 124) && y > by0 + 18 && y < by1 - 10;

      if (y < by0 + 15) {
        // Brushed silver top cap plate strip
        let l = 0.68 - vn * 0.85 - un * 0.14;
        if (y === by0 + 14) l -= 0.22;
        if (d > -3.0) l += 0.16;
        baseBuf[idx] = pick(silverR, l, x, y, 0.03);
      } else if (isGrip) {
        // Subtle pebbled leatherette hand grip texture
        const pebble = (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.18;
        let l = 0.52 - vn * 0.28 - un * 0.14 + pebble;
        baseBuf[idx] = pick(gripR, l, x, y, 0.04);
      } else {
        // Deep matte navy-slate anodized body
        let l = 0.58 - vn * 0.34 - un * 0.16;
        if (d > -3.5) l += vn < 0.45 ? 0.18 : -0.16;
        baseBuf[idx] = pick(navyR, l, x, y, 0.04);
      }

      // Small red self-timer / recording indicator dot near upper-right
      const redD = Math.hypot(x - 130, y - 62);
      if (redD < 4.5) {
        baseBuf[idx] = redD < 2.0 ? hex("#ffb2aa") : redD < 3.4 ? hex("#e8383f") : hex("#73141c");
      }
    }
  }

  // Lens center
  const lx = 84, ly = 86;
  // Soft drop shadow cast beneath protruding lens barrel
  for (let y = ly - 32; y <= ly + 42; y++) {
    for (let x = lx - 36; x <= lx + 40; x++) {
      const d = Math.hypot(x - (lx + 2), y - (ly + 4));
      if (d < 37 && occ[y * N + x]) {
        baseBuf[y * N + x] = mix(baseBuf[y * N + x], hex("#070b1a"), 0.45);
      }
    }
  }

  function sparkle(cx0, cy0, r, col, edge) {
    if (r < 1) return;
    cx0 = Math.round(cx0); cy0 = Math.round(cy0);
    for (let k = -r; k <= r; k++) {
      const ax = cx0 + k, ay = cy0 + k;
      if (ax > 2 && ax < N - 3 && cy0 > 2 && cy0 < N - 3) out[cy0 * N + ax] = Math.abs(k) === r ? edge : col;
      if (ay > 2 && ay < N - 3 && cx0 > 2 && cx0 < N - 3) out[ay * N + cx0] = Math.abs(k) === r ? edge : col;
    }
    if (r >= 2) {
      out[(cy0 - 1) * N + cx0] = hex("#ffffff");
      out[(cy0 + 1) * N + cx0] = hex("#ffffff");
      out[cy0 * N + cx0 - 1] = hex("#ffffff");
      out[cy0 * N + cx0 + 1] = hex("#ffffff");
      out[cy0 * N + cx0] = hex("#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    // Crisp camera shutter click bounce & bright flash pop at f=10..18
    const click = (f === 10 || f === 11) ? 2 : (f === 12 ? 1 : 0);
    const flashAmt = f >= 9 && f <= 17 ? Math.exp(-Math.pow((f - 11.5) / 2.6, 2)) : 0;

    out.fill(0);
    const dstOcc = new Uint8Array(N * N);

    for (let y = 26; y <= 132; y++) {
      const dy = y + click;
      if (dy < 4 || dy > N - 5) continue;
      for (let x = 14; x <= 150; x++) {
        const si = y * N + x;
        if (!occ[si]) continue;
        const di = dy * N + x;
        dstOcc[di] = 1;
        out[di] = baseBuf[si];
      }
    }

    // Glossy white frosted flash module panel (upper-left)
    const fx0 = 28, fx1 = 54, fy0 = 58 + click, fy1 = 72 + click;
    for (let y = fy0; y <= fy1; y++) {
      for (let x = fx0; x <= fx1; x++) {
        if (rrect(x, y, fx0, fy0, fx1, fy1, 4) > 0) continue;
        const di = y * N + x;
        // Ribbed diffuser pattern inside flash panel
        const rib = (x % 3 === 0) ? -0.10 : 0.04;
        let col = pick(silverR, 0.80 + rib - (y - fy0) * 0.015, x, y, 0.02);
        if (flashAmt > 0.1) col = mix(col, hex("#ffffff"), flashAmt);
        out[di] = col;
      }
    }

    // Large protruding concentric metallic & deep blue glass lens barrel
    const lyCur = ly + click;
    const lensPulse = (f >= 10 && f <= 16) ? Math.sin(((f - 10) / 6) * Math.PI) : 0;
    for (let y = lyCur - 36; y <= lyCur + 36; y++) {
      for (let x = lx - 36; x <= lx + 36; x++) {
        const dx = x - lx, dy = y - lyCur;
        const d = Math.hypot(dx, dy);
        if (d > 35.5) continue;
        const di = y * N + x;
        dstOcc[di] = 1;
        const u = dx / 35.5, v = dy / 35.5;
        if (d > 29.0) {
          // Outer brushed silver mount ring with milled knurl tick
          const knurl = Math.sin(Math.atan2(dy, dx) * 28) * 0.06;
          let l = 0.56 - v * 0.34 - u * 0.22 + knurl;
          if (d > 33.5) l -= 0.16;
          out[di] = pick(silverR, l, x, y, 0.03);
        } else if (d > 23.0) {
          // Inner dark anodized lens barrel collar
          let l = 0.36 - v * 0.22 - u * 0.14;
          if (d > 27.5) l += 0.14;
          out[di] = pick(navyR, l, x, y, 0.03);
        } else {
          // Deep convex sapphire camera optical glass!
          const gn = d / 23.0;
          const gu = dx / 23.0, gv = dy / 23.0;
          const gz = Math.sqrt(Math.max(0, 1 - gn * gn));
          let l = 0.18 + Math.max(0, -0.45 * gu - 0.55 * gv + 0.72 * gz) * 0.58;
          // Deep iris pupil core at center
          if (gn < 0.34) l *= 0.45;
          // Vivid multi-colored optical anti-reflective sheen spots
          const s1 = Math.hypot(gu + 0.36, gv + 0.36);
          if (s1 < 0.30) l += (0.30 - s1) * 2.2;
          const s2 = Math.hypot(gu - 0.38, gv - 0.34);
          if (s2 < 0.22) l += (0.22 - s2) * 1.4;
          // Shutter iris gleam
          l += lensPulse * 0.28 * (1 - gn);
          out[di] = pick(lensR, l, x, y, 0.04);
        }
      }
    }

    // Selective dark navy outline around silhouette
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (dstOcc[i]) continue;
        if (dstOcc[i - 1] || dstOcc[i + 1] || dstOcc[i - N] || dstOcc[i + N]) {
          out[i] = outCol;
        }
      }
    }

    // Crisp bright radiating flash starburst over upper-left flash panel!
    if (flashAmt > 0.15) {
      const r = Math.round(flashAmt * 18);
      sparkle(41, 65 + click, r, hex("#fff8d6"), hex("#ffd466"));
      // Soft diagonal secondary rays
      const sr = Math.round(r * 0.6);
      for (let k = -sr; k <= sr; k++) {
        const c = Math.abs(k) === sr ? hex("#d9eaff") : hex("#ffffff");
        out[(65 + click + k) * N + (41 + k)] = c;
        out[(65 + click + k) * N + (41 - k)] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_camera_photo_hi;
}
]);
