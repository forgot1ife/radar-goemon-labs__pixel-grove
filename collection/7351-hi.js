window.pixelBatch("7351-hi",[
function(){
const circular_bar_cart_brass_hi = (() => {
  // 二段ガラスの真鍮丸型ワゴン　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const brass = [
    hex("#2d1914"), hex("#472617"), hex("#69391b"), hex("#8c5221"),
    hex("#b26e27"), hex("#d18e30"), hex("#e8b041"), hex("#f6ce63"),
    hex("#ffe68f"), hex("#fff5c8"), hex("#fffdf0")
  ];
  const glass = [
    hex("#163240"), hex("#224b5d"), hex("#31687c"), hex("#48889e"),
    hex("#67a9be"), hex("#8ac7d8"), hex("#addde9"), hex("#d2eff6"),
    hex("#edfaff"), hex("#ffffff")
  ];
  const tire = [
    hex("#1a1621"), hex("#272331"), hex("#3a3647"), hex("#514d62"),
    hex("#6f6a82"), hex("#9692aa")
  ];
  const inkD = hex("#261518");
  const inkM = hex("#45261b");
  const inkL = hex("#6d4121");
  const glintC = hex("#ffffff");
  const glintSoft = hex("#e5f8ff");
  const brassGlint = hex("#fffbe0");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.42);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Helper layer renderer for static cart body without wheels (wheels animate slightly)
  const bodyBuf = new Uint32Array(S * S);
  const bodyZ = new Float32Array(S * S);
  const glassMask = new Uint8Array(S * S); // 1 = top glass, 2 = bottom glass

  function clearBody() { bodyBuf.fill(0); bodyZ.fill(-999); glassMask.fill(0); }
  function put(x, y, z, col, gm) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    if (z >= bodyZ[i]) {
      bodyZ[i] = z;
      bodyBuf[i] = col;
      glassMask[i] = gm || 0;
    }
  }

  const cx = 82;
  const rx = 47, ry = 18;
  const yTop = 53, yBot = 104;

  function drawTubeSeg(x0, y0, z0, x1, y1, z1, rad, isBrass) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2.2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + dx * t, py = y0 + dy * t, pz = z0 + dz * t;
      const len = Math.hypot(dx, dy) || 1;
      const tx = dx / len, ty = dy / len;
      const rCeil = Math.ceil(rad + 1);
      for (let oy = -rCeil; oy <= rCeil; oy++) {
        for (let ox = -rCeil; ox <= rCeil; ox++) {
          const sx = Math.round(px + ox), sy = Math.round(py + oy);
          const ddx = sx - px, ddy = sy - py;
          const dist = Math.hypot(ddx, ddy);
          if (dist > rad) continue;
          const nz = Math.sqrt(Math.max(0, 1 - (dist / rad) * (dist / rad)));
          const along = ddx * tx + ddy * ty;
          const nx = (ddx - along * tx) / rad;
          const ny = (ddy - along * ty) / rad;
          const brushed = snoise(sx * 0.45 + s * 0.08, sy * 0.14);
          let v = 0.36 + 0.36 * nz - 0.24 * nx - 0.28 * ny + (brushed - 0.5) * 0.16;
          if (nz > 0.85 && ny < 0.15) v += 0.18;
          if (pz < 0) v -= 0.16;
          const col = isBrass ? pick(brass, v, sx, sy, 0.38) : pick(tire, v, sx, sy, 0.32);
          put(sx, sy, pz + nz * rad * 0.55, col, 0);
        }
      }
    }
  }

  function drawGlassShelf(cy, gId) {
    // Underside beveled brass rim skirt + tempered teal glass plate + inner brass bezel
    for (let y = Math.floor(cy - ry - 5); y <= Math.ceil(cy + ry + 9); y++) {
      for (let x = Math.floor(cx - rx - 4); x <= Math.ceil(cx + rx + 4); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = Math.hypot(dx, dy);
        // Glass recessed top plate
        if (d <= 0.94) {
          const z = dy * 12 + (gId === 1 ? 0 : 0);
          const grain = snoise(x * 0.16, y * 0.24) * 0.08;
          const diag = (dx * 0.72 + dy * 0.65);
          // Rich teal depth: darker near back/edges, bright ice-cyan sky reflection across middle
          let v = 0.44 - dx * 0.16 - dy * 0.24 + grain;
          if (Math.abs(diag + 0.24) < 0.13) v += 0.28;
          if (Math.abs(diag + 0.48) < 0.05) v += 0.22;
          if (Math.abs(diag - 0.32) < 0.09) v += 0.14;
          if (d > 0.82) v -= 0.24 * ((d - 0.82) / 0.12);
          if (dy < -0.58 && d > 0.78) v += 0.18; // rear beveled glass edge catching light
          put(x, y, z - 0.6, pick(glass, v, x, y, 0.35), gId);
        }
        // Thick glass front edge seen under top face
        const dyEdge = (y - (cy + 3)) / ry;
        const dEdge = Math.hypot(dx, dyEdge);
        if (dy > 0.02 && d > 0.90 && dEdge <= 0.96) {
          const gv = 0.24 + (1 - Math.abs(dx)) * 0.28 + (dEdge > 0.90 ? -0.10 : 0.12);
          put(x, y, dy * 12 - 0.2, pick(glass, gv, x, y, 0.3), gId);
        }
      }
    }
    // Back & front elliptical brass rim band with brushed highlight
    const segs = 128;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      // Lower skirt bezel
      drawTubeSeg(
        cx + Math.cos(a0) * rx, cy + 3 + Math.sin(a0) * ry, Math.sin(a0) * 14,
        cx + Math.cos(a1) * rx, cy + 3 + Math.sin(a1) * ry, Math.sin(a1) * 14,
        2.5, true
      );
      // Upper lip ring
      drawTubeSeg(
        cx + Math.cos(a0) * rx, cy - 1 + Math.sin(a0) * ry, Math.sin(a0) * 14 + 0.5,
        cx + Math.cos(a1) * rx, cy - 1 + Math.sin(a1) * ry, Math.sin(a1) * 14 + 0.5,
        2.3, true
      );
    }
  }

  function drawGuardRail(cy) {
    // Low raised gallery rail around the shelf perimeter
    const segs = 120;
    const ryG = cy - 9;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      // Slight dip near front so glass shines clearly
      drawTubeSeg(
        cx + Math.cos(a0) * rx, ryG + Math.sin(a0) * ry, Math.sin(a0) * 15,
        cx + Math.cos(a1) * rx, ryG + Math.sin(a1) * ry, Math.sin(a1) * 15,
        2.1, true
      );
    }
    // Cute vertical gallery posts linking rail to rim
    const postAngs = [0.4, 1.05, 1.57, 2.09, 2.74, 3.65, 4.71, 5.77];
    for (let k = 0; k < postAngs.length; k++) {
      const a = postAngs[k];
      const px = cx + Math.cos(a) * rx;
      const sy = Math.sin(a) * ry;
      const pz = Math.sin(a) * 15 - 0.3;
      drawTubeSeg(px, cy - 1 + sy, pz, px, ryG + sy, pz, 1.8, true);
    }
  }

  function drawPillarCap(px, py, pz) {
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        const d = Math.hypot(ox, oy);
        if (d > 3.6) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (d / 3.6) * (d / 3.6)));
        const v = 0.32 + 0.50 * nz - 0.22 * (ox / 3.6) - 0.26 * (oy / 3.6);
        put(Math.round(px + ox), Math.round(py + oy), pz + nz * 3, pick(brass, v, Math.round(px + ox), Math.round(py + oy), 0.35), 0);
      }
    }
  }

  // Build static cart body
  clearBody();
  // Arched rear handle hoop behind top shelf
  for (let i = 0; i < 64; i++) {
    const t0 = i / 64, t1 = (i + 1) / 64;
    const a0 = Math.PI + t0 * Math.PI, a1 = Math.PI + t1 * Math.PI;
    drawTubeSeg(
      cx + Math.cos(a0) * (rx - 2), yTop - 16 + Math.sin(a0) * 17, -14,
      cx + Math.cos(a1) * (rx - 2), yTop - 16 + Math.sin(a1) * 17, -14,
      3.0, true
    );
  }
  // Curved secondary brass side handle arcs connecting back posts
  const backAngles = [Math.PI * 1.16, Math.PI * 1.84];
  const frontAngles = [Math.PI * 0.26, Math.PI * 0.74];
  const allPosts = [backAngles[0], backAngles[1], frontAngles[0], frontAngles[1]];

  // Bottom glass shelf first, then lower pillars, then top shelf
  drawGlassShelf(yBot, 2);
  drawGuardRail(yBot);
  drawGlassShelf(yTop, 1);
  drawGuardRail(yTop);

  // 4 Vertical structural brass pillars from bottom fork socket up to top gallery knob
  for (let i = 0; i < allPosts.length; i++) {
    const a = allPosts[i];
    const px = cx + Math.cos(a) * rx;
    const sy = Math.sin(a) * ry;
    const pz = Math.sin(a) * 15 + 0.6;
    const topY = i < 2 ? yTop - 16 + sy : yTop - 10 + sy;
    drawTubeSeg(px, topY, pz, px, yBot + 14 + sy, pz, 3.2, true);
    drawPillarCap(px, topY - 1, pz + 1);
    // Decorative brass collar rings at shelf junctions
    drawPillarCap(px, yTop + 1 + sy, pz + 0.8);
    drawPillarCap(px, yBot + 1 + sy, pz + 0.8);
    // Fork mount socket at bottom of pillar
    drawTubeSeg(px, yBot + 10 + sy, pz, px, yBot + 18 + sy, pz, 3.8, true);
  }

  // Selective outline on bodyBuf -> staticSprite
  const bodyOut = new Uint32Array(S * S);
  const bodyOcc = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) if (bodyBuf[i]) bodyOcc[i] = 1;
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (bodyOcc[i]) { bodyOut[i] = bodyBuf[i]; continue; }
      if (bodyOcc[i - 1] || bodyOcc[i + 1] || bodyOcc[i - S] || bodyOcc[i + S]) {
        bodyOut[i] = y > 98 ? inkD : y < 44 ? inkL : inkM;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!bodyOut[i] && y > 105 && bodyOcc[i - S] && !bodyOcc[i + S]) bodyOut[i] = inkD;
    }
  }

  // Draw one rotating caster wheel directly onto frame buffer
  const wheelDefs = [
    { x: cx + Math.cos(backAngles[0]) * rx, y: yBot + 20 + Math.sin(backAngles[0]) * ry, r: 7, back: true },
    { x: cx + Math.cos(backAngles[1]) * rx, y: yBot + 20 + Math.sin(backAngles[1]) * ry, r: 7, back: true },
    { x: cx + Math.cos(frontAngles[1]) * rx, y: yBot + 22 + Math.sin(frontAngles[1]) * ry, r: 9, back: false },
    { x: cx + Math.cos(frontAngles[0]) * rx, y: yBot + 22 + Math.sin(frontAngles[0]) * ry, r: 9, back: false }
  ];

  function stampWheel(wx, wy, r, rotAng, isBack, shiftX) {
    const cxw = Math.round(wx + shiftX), cyw = Math.round(wy);
    const shadeMul = isBack ? 0.72 : 1.0;
    // Tire + brass hub + rolling spoke highlight + outline
    for (let oy = -r - 2; oy <= r + 2; oy++) {
      for (let ox = -r - 2; ox <= r + 2; ox++) {
        const px = cxw + ox, py = cyw + oy;
        if (px < 3 || px >= S - 3 || py < 3 || py >= S - 3) continue;
        const d = Math.hypot(ox, oy);
        if (d > r + 1.2) continue;
        if (d > r) {
          out[py * S + px] = oy > 0 ? inkD : inkM;
          continue;
        }
        if (d < r * 0.50) {
          // Brass center wheel hub with rotating highlight dot
          const ang = Math.atan2(oy, ox) - rotAng;
          const spoke = Math.cos(ang * 3) * 0.14;
          const v = clamp((0.52 + 0.25 * (1 - d / (r * 0.5)) - 0.18 * (oy / r) + spoke) * shadeMul, 0, 1);
          out[py * S + px] = d < 1.9 ? pick(brass, 0.25, px, py, 0.2) : pick(brass, v, px, py, 0.35);
        } else {
          // Dark molded rubber tire with subtle rotating tread
          const ang = Math.atan2(oy, ox) - rotAng;
          const tread = Math.sin(ang * 8) * 0.08;
          const v = clamp((0.36 - 0.20 * (oy / r) - 0.14 * (ox / r) + tread) * shadeMul, 0, 1);
          out[py * S + px] = pick(tire, v, px, py, 0.3);
        }
      }
    }
    // Brass caster fork yoke curving down around upper hub
    for (let oy = -r - 4; oy <= 1; oy++) {
      const fx = cxw - 1 + Math.round(oy * 0.18);
      const fy = cyw + oy;
      if (fx >= 4 && fx < S - 4 && fy >= 4 && fy < S - 4) {
        out[fy * S + fx] = pick(brass, (oy < -r ? 0.55 : 0.72) * shadeMul, fx, fy, 0.3);
        out[fy * S + fx + 1] = pick(brass, (oy < -r ? 0.42 : 0.56) * shadeMul, fx + 1, fy, 0.3);
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    const roll = Math.sin(ph) * 2.8;
    const shiftX = Math.round(roll);
    const wheelAng = roll * 0.32;

    // Back wheels first
    for (let i = 0; i < 2; i++) {
      const w = wheelDefs[i];
      stampWheel(w.x, w.y, w.r, wheelAng, true, shiftX);
    }

    // Main cart body shifted by shiftX + sweeping glass rim gleam & brass glint
    const glintPos = ((t / 48) * 185 - 52);
    for (let y = 12; y < S - 12; y++) {
      const srcRow = y * S;
      const dstRow = y * S;
      for (let x = 22; x < S - 22; x++) {
        const col = bodyOut[srcRow + x];
        if (!col) continue;
        const dx = x + shiftX;
        if (dx < 3 || dx >= S - 3) continue;
        let c = col;
        const gm = glassMask[srcRow + x];
        if (gm > 0) {
          const band = (x - cx) * 0.85 + (y - (gm === 1 ? yTop : yBot)) * 1.45 - glintPos;
          if (Math.abs(band) < 4.5 && ((x + y) & 1) === 0) c = glintSoft;
          if (Math.abs(band) < 2.2) c = glintC;
          if (Math.abs(band - 9) < 1.8) c = glintSoft;
        }
        out[dstRow + dx] = c;
      }
    }

    // Front wheels over bottom skirt rim
    for (let i = 2; i < 4; i++) {
      const w = wheelDefs[i];
      stampWheel(w.x, w.y, w.r, wheelAng, false, shiftX);
    }

    // Sparkling 4-point brass & glass edge twinkle stars
    const stars = [
      { x: 47, y: 49, p: 0.0 },
      { x: 118, y: 98, p: 0.35 },
      { x: 92, y: 54, p: 0.68 }
    ];
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const life = Math.sin(ph * 2 - st.p * Math.PI * 2);
      if (life > 0.55) {
        const sz = life > 0.82 ? 4 : 2;
        const sx = st.x + shiftX, sy = st.y;
        for (let k = -sz; k <= sz; k++) {
          out[sy * S + sx + k] = Math.abs(k) <= 1 ? glintC : brassGlint;
          out[(sy + k) * S + sx] = Math.abs(k) <= 1 ? glintC : brassGlint;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return circular_bar_cart_brass_hi;
},
function(){
const chelsea_elastic_boot_hi = (() => {
  // サイドゴアの黒革チェルシーブーツ　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Glossy black calfskin ramp with cool indigo-slate shadows & crisp pearl reflections
  const leather = [
    hex("#120f18"), hex("#1c1927"), hex("#272537"), hex("#35344b"),
    hex("#464663"), hex("#5d6082"), hex("#7a7fa6"), hex("#9da4c8"),
    hex("#c4cae4"), hex("#e5e9f7"), hex("#ffffff")
  ];
  const gore = [
    hex("#15141e"), hex("#222130"), hex("#313044"), hex("#44445c"),
    hex("#595b77"), hex("#727694")
  ];
  const soleR = [
    hex("#140f17"), hex("#201a24"), hex("#302836"), hex("#443a4d"),
    hex("#5b4f66"), hex("#7a6b84")
  ];
  const welt = [hex("#2d2229"), hex("#523a3f"), hex("#7e585a"), hex("#a87b76")];
  const lining = [hex("#1a1420"), hex("#2b2133"), hex("#43354d"), hex("#655370")];
  const inkD = hex("#0f0c14");
  const inkM = hex("#221e2e");
  const inkL = hex("#45425e");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.42);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Smooth boot silhouette polygons & curved SDF
  function segDist(px, py, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (x0 + dx * t), py - (y0 + dy * t));
  }
  function polyTopY(x, pts) {
    if (x <= pts[0][0]) return pts[0][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      if (x >= a[0] && x <= b[0]) {
        const t = (x - a[0]) / (b[0] - a[0] || 1);
        const s = t * t * (3 - 2 * t);
        return a[1] + (b[1] - a[1]) * s;
      }
    }
    return pts[pts.length - 1][1];
  }

  // Facing right boot profile (width ~120px: x=24..144, height ~128px: y=22..148)
  const collarTopPts = [[36, 39], [52, 41], [72, 45], [88, 37], [96, 39]];
  const vampPts = [[88, 37], [95, 42], [95, 67], [99, 80], [112, 91], [128, 97], [140, 106], [143, 118], [141, 129]];
  const backPts = [[36, 39], [33, 56], [33, 74], [34, 91], [29, 104], [28, 121], [31, 134]];
  const soleBotPts = [[29, 141], [48, 142], [62, 141], [67, 136], [79, 138], [102, 142], [129, 141], [142, 134]];

  // Mask classifications: 0 empty, 1 leather, 2 gore, 3 sole, 4 inside collar, 5 heel stack, 6 welt
  const mask = new Uint8Array(S * S);
  const baseBuf = new Uint32Array(S * S);
  const toeMask = new Uint8Array(S * S);

  function leftEdge(y) {
    for (let i = 0; i < backPts.length - 1; i++) {
      const a = backPts[i], b = backPts[i + 1];
      if (y >= a[1] && y <= b[1]) {
        const t = (y - a[1]) / (b[1] - a[1] || 1);
        return a[0] + (b[0] - a[0]) * (t * t * (3 - 2 * t));
      }
    }
    return 999;
  }
  function rightEdge(y) {
    for (let i = 0; i < vampPts.length - 1; i++) {
      const a = vampPts[i], b = vampPts[i + 1];
      if (y >= a[1] && y <= b[1]) {
        const t = (y - a[1]) / (b[1] - a[1] || 1);
        return a[0] + (b[0] - a[0]) * (t * t * (3 - 2 * t));
      }
    }
    return -999;
  }

  for (let y = 32; y <= 145; y++) {
    for (let x = 24; x <= 145; x++) {
      // Top collar ellipse opening (tilted back slightly)
      const edx = (x - 66) / 31;
      const edy = (y - 40) / 8.5;
      const inOpening = (edx * edx + edy * edy <= 1.0);
      const topY = polyTopY(x, collarTopPts);
      const le = leftEdge(y);
      const re = rightEdge(y);
      const soleY = polyTopY(x, soleBotPts);
      const weltY = soleY - (x < 64 ? 12 : x < 79 ? 6 : 9);

      let inBoot = false;
      if (y >= 32 && y <= 135 && x >= le && x <= re && y >= topY - (inOpening ? 8 : 0)) inBoot = true;
      // Add smooth rounded toe cap extending past rightEdge
      const toeD = Math.hypot((x - 122) / 21, (y - 115) / 14);
      if (toeD <= 1.0 && y <= 130) inBoot = true;
      // Chunky sole + raised heel block
      const inSole = (x >= 28 && x <= 142 && y >= weltY && y <= soleY && (y >= weltY || x <= 141));
      if (inOpening && y <= 46) {
        mask[y * S + x] = 4;
        continue;
      }
      if (inSole) {
        if (Math.abs(y - weltY) < 2.2) mask[y * S + x] = 6;
        else mask[y * S + x] = (x < 64 && y > weltY + 1) ? 5 : 3;
        continue;
      }
      if (!inBoot) continue;

      // Side elastic gore U-panel inside ankle shaft
      const goreHalfW = y < 74 ? 16 - (y - 44) * 0.05 : 14.5 * Math.sqrt(Math.max(0, 1 - ((y - 74) / 18) ** 2));
      const goreCenter = 61 + (y - 44) * 0.14;
      if (y >= 46 && y <= 92 && Math.abs(x - goreCenter) <= goreHalfW) {
        mask[y * S + x] = 2;
      } else {
        mask[y * S + x] = 1;
        if (x > 96 && y > 92) toeMask[y * S + x] = 1;
      }
    }
  }

  // Smooth the outer edge silhouette and shade each material with authentic textures
  for (let y = 30; y <= 146; y++) {
    for (let x = 22; x <= 146; x++) {
      const i = y * S + x;
      const m = mask[i];
      if (!m) continue;
      const grain = snoise(x * 0.45, y * 0.45);
      const fine = hash2(x, y);

      if (m === 4) {
        // Dark boot cuff interior lining
        const d = Math.hypot((x - 66) / 31, (y - 40) / 8.5);
        const v = 0.22 + (1 - d) * 0.22 + (x < 62 ? 0.18 : -0.10) + (fine - 0.5) * 0.10;
        baseBuf[i] = pick(lining, v, x, y, 0.35);
      } else if (m === 2) {
        // Elastic side gore panel with crisp vertical ribbed knit texture + stitched inset border
        const goreHalfW = y < 74 ? 16 - (y - 44) * 0.05 : 14.5 * Math.sqrt(Math.max(0, 1 - ((y - 74) / 18) ** 2));
        const goreCenter = 61 + (y - 44) * 0.14;
        const distBorder = goreHalfW - Math.abs(x - goreCenter);
        const rib = Math.sin((x - goreCenter) * 1.65) * 0.5 + 0.5;
        let v = 0.26 + rib * 0.34 - ((y - 46) / 48) * 0.14 + (fine - 0.5) * 0.12;
        if (distBorder < 2.1 || (y < 49)) v *= 0.48; // deep stitched recess shadow
        if (distBorder >= 2.1 && distBorder < 3.4) v += 0.18;
        baseBuf[i] = pick(gore, v, x, y, 0.4);
      } else if (m === 6) {
        // Subtle burgundy-brown stitched leather welt rim
        const stitch = (x % 5 === 0) ? 0.28 : 0.0;
        const v = 0.38 + stitch - (x > 125 ? 0.14 : 0) + (grain - 0.5) * 0.12;
        baseBuf[i] = pick(welt, v, x, y, 0.35);
      } else if (m === 3 || m === 5) {
        // Chunky stacked rubber sole + heel striations
        const soleY = polyTopY(x, soleBotPts);
        const fromBot = soleY - y;
        let v = 0.32 + (m === 5 ? 0.08 * Math.sin(y * 1.1) : 0) + (fromBot > 4 ? 0.12 : -0.10);
        if (fromBot < 2.2) {
          // Subtle tread lug notches at very bottom edge
          const lug = ((x + 2) % 7 < 4) ? 0.10 : -0.18;
          v += lug;
        }
        if (x > 128) v -= 0.12;
        baseBuf[i] = pick(soleR, v + (fine - 0.5) * 0.08, x, y, 0.35);
      } else if (m === 1) {
        // Glossy pebbled black calfskin leather!
        const pebble = (grain - 0.5) * 0.09 + (fine - 0.5) * 0.04;
        // 3D cylindrical shaft rounding + curved bulbous vamp + glossy rounded toe dome
        let v = 0.30 + pebble;
        if (y < 92) {
          // Vertical ankle shaft highlight on left-front curvature
          const shaftN = (x - 63) / 30;
          v = 0.34 - Math.abs(shaftN + 0.15) * 0.30 + (shaftN < -0.5 ? 0.08 : 0) + pebble;
          if (x > 82) v += 0.22 * (1 - Math.abs(x - 89) / 10); // crisp front shin crease shine
        } else {
          // Rounded curved vamp & glossy toe box
          const td = Math.hypot((x - 118) / 26, (y - 112) / 20);
          v = 0.34 + 0.26 * Math.max(0, 1 - td) + pebble;
          // Broad sky specular across instep curve
          const dInstep = segDist(x, y, 88, 79, 128, 106);
          if (dInstep < 12) v += 0.30 * (1 - dInstep / 12) ** 1.4;
          // Deep crease fold shadow right at ankle-vamp bend
          const dCrease = segDist(x, y, 82, 84, 104, 98);
          if (dCrease < 6) v -= 0.16 * (1 - dCrease / 6);
          // Rich glossy rounded toe box dome glint!
          const dToeG = Math.hypot((x - 125) / 13, (y - 109) / 7.5);
          if (dToeG < 1.0) v += 0.38 * (1 - dToeG) ** 1.2;
          // Grounded heel counter curving softly
          const dHeel = Math.hypot((x - 37) / 13, (y - 112) / 17);
          if (dHeel < 1.0 && x < 42) v += 0.22 * (1 - dHeel);
          // Subtle stitched heel-counter seam arc
          const dSeam = Math.abs(Math.hypot((x - 28) / 26, (y - 128) / 36) - 1.0);
          if (dSeam < 0.06 && x > 32 && x < 64) v -= 0.20;
          // Bottom bevel AO right above welt
          const weltY = polyTopY(x, soleBotPts) - (x < 64 ? 12 : x < 79 ? 6 : 9);
          if (weltY - y < 4) v -= 0.18 * (1 - (weltY - y) / 4);
        }
        // Top collar leather rolled rim edge
        const topY = polyTopY(x, collarTopPts);
        if (Math.abs(y - topY) < 3.0) v += 0.18;
        baseBuf[i] = pick(leather, v, x, y, 0.36);
      }
    }
  }

  // Selective crisp outline around boot
  const bootOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (mask[i]) { bootOut[i] = baseBuf[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
        bootOut[i] = y > 118 ? inkD : y < 56 ? inkL : inkM;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!bootOut[i] && y > 125 && mask[i - S] && !mask[i + S]) bootOut[i] = inkD;
    }
  }

  // Pre-rendered helper to draw the animated fabric pull tab loop at rear collar
  function drawPullTab(bendX, liftY) {
    // Anchor at (36, 41) curving up-left into a cute woven grosgrain loop (~18px tall!)
    const pts = [];
    for (let k = 0; k <= 24; k++) {
      const t = k / 24;
      const ang = t * Math.PI * 1.15;
      const lx = 39 - Math.sin(ang) * 9.5 + bendX * t;
      const ly = 41 - t * (19 + liftY) + Math.pow(t - 0.55, 2) * 5;
      pts.push([lx, ly]);
    }
    const loopPts = [];
    for (let k = 0; k <= 20; k++) {
      const t = k / 20;
      const lx = 43 - t * 14 + bendX * (0.9 - Math.abs(t - 0.5));
      const ly = 40 - Math.sin(t * Math.PI) * (20 + liftY);
      loopPts.push([lx, ly]);
    }
    // Draw loop dark edge + woven grosgrain highlight
    const tmp = [];
    for (let k = 0; k < loopPts.length; k++) {
      const p = loopPts[k];
      const cx = Math.round(p[0]), cy = Math.round(p[1]);
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= 2.3) tmp.push([cx + ox, cy + oy, k, d]);
        }
      }
    }
    // Outline first
    for (let i = 0; i < tmp.length; i++) {
      const [px, py] = tmp[i];
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        if (Math.abs(ox) + Math.abs(oy) === 1) {
          const idx = (py + oy) * S + (px + ox);
          if (!mask[idx] && py + oy > 12 && px + ox > 12) out[idx] = inkM;
        }
      }
    }
    // Inner woven ribbon fill
    for (let i = 0; i < tmp.length; i++) {
      const [px, py, k, d] = tmp[i];
      const weave = ((px + py) & 1) ? 0.14 : -0.05;
      const v = 0.42 + (1 - d / 2.3) * 0.25 + (k > 6 && k < 14 ? 0.16 : 0) + weave;
      if (px > 12 && py > 12) out[py * S + px] = pick(leather, v, px, py, 0.3);
    }
    // Stitched tiny loop tab bar
    for (let x = 35; x <= 44; x++) {
      out[40 * S + x] = inkM;
      if (x % 2 === 0) out[39 * S + x] = leather[7];
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;

    // Lively cheerful pull-tab flick at heel collar (frames 6..24 bounce!)
    let flick = 0;
    if (t >= 4 && t <= 26) {
      const u = (t - 4) / 22;
      flick = Math.sin(u * Math.PI * 3) * (1 - u) * 5.2;
    }
    const liftY = Math.max(0, flick * 0.55);
    const bendX = flick * 0.9 - Math.sin(ph) * 1.1;

    // Draw pull tab behind boot collar lip slightly
    drawPullTab(bendX, liftY);

    // Copy boot sprite
    for (let y = 26; y < S - 10; y++) {
      const row = y * S;
      for (let x = 22; x < S - 12; x++) {
        const col = bootOut[row + x];
        if (col) out[row + x] = col;
      }
    }

    // Sweeping specular gleam across glossy toe box & upper vamp
    const sweep = ((t / 48) * 90) + 84;
    for (let y = 92; y <= 130; y++) {
      const row = y * S;
      for (let x = 96; x <= 143; x++) {
        if (!toeMask[row + x]) continue;
        const d = (x - sweep) + (y - 108) * 0.85;
        if (Math.abs(d) < 3.6) {
          out[row + x] = Math.abs(d) < 1.5 ? leather[10] : leather[9];
        } else if (Math.abs(d - 6) < 1.4 && ((x + y) & 1) === 0) {
          out[row + x] = leather[8];
        }
      }
    }

    // Crisp 4-point sparkle glint on toe cap right as gleam peaks
    const spLife = Math.sin(ph - 1.1);
    if (spLife > 0.52) {
      const sx = 127, sy = 107;
      const sz = spLife > 0.84 ? 5 : 3;
      for (let k = -sz; k <= sz; k++) {
        out[sy * S + sx + k] = Math.abs(k) <= 1 ? leather[10] : leather[8];
        out[(sy + k) * S + sx] = Math.abs(k) <= 1 ? leather[10] : leather[8];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chelsea_elastic_boot_hi;
},
function(){
const african_mbira_gourd_hi = (() => {
  // ひょうたん共鳴器付きの親指楽器　12fps・36コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Warm calabash amber gourd ramp
  const gourd = [
    hex("#2c130d"), hex("#4c2011"), hex("#713014"), hex("#964418"),
    hex("#b95e1f"), hex("#d87d2a"), hex("#ee9e3c"), hex("#f9bf5b"),
    hex("#ffda86"), hex("#ffefc0")
  ];
  // Deep mahogany hardwood soundboard ramp
  const wood = [
    hex("#210f0d"), hex("#381912"), hex("#542617"), hex("#73371e"),
    hex("#944d28"), hex("#b56736"), hex("#d4864d")
  ];
  // Brushed silver-steel tine ramp
  const steel = [
    hex("#262b38"), hex("#3d4558"), hex("#57637a"), hex("#75839e"),
    hex("#96a4be"), hex("#b8c5db"), hex("#d8e2f0"), hex("#eef4fc"), hex("#ffffff")
  ];
  // Warm brass bridge & shell rattle buzzers
  const brass = [
    hex("#361d11"), hex("#633616"), hex("#95561c"), hex("#c77f26"),
    hex("#e8ab3b"), hex("#fbd264"), hex("#fff0aa")
  ];
  const inkD = hex("#220e0b");
  const inkM = hex("#451e12");
  const inkL = hex("#6c3417");
  const glintC = hex("#ffffff");
  const glintSoft = hex("#fff2c2");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.42);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const cx = 82, cy = 89;

  // Render static round calabash gourd body + top knob loop + dark recessed hollow + wood soundboard + brass buzzer shells
  for (let y = 18; y <= 148; y++) {
    for (let x = 18; x <= 146; x++) {
      const dx = (x - cx) / 56;
      const dy = (y - cy) / 51;
      const dGourd = Math.hypot(dx, dy);
      // Small curved calabash handle ring tab at very top center with crisp hollow hole
      const dCrown = Math.hypot((x - cx) / 15, (y - 33) / 11);
      const dCrownHole = Math.hypot((x - cx) / 6.5, (y - 32) / 4.2);
      const inGourd = (dGourd <= 1.0) || (dCrown <= 1.0 && y >= 22 && dCrownHole > 1.0);
      if (!inGourd) continue;

      const idx = y * S + x;
      occ[idx] = 1;
      const grain = snoise(x * 0.14, y * 0.14);
      const mottle = snoise(x * 0.08 + 4.1, y * 0.08 - 2.3);
      const fine = hash2(x, y);

      if (dCrown <= 1.0 && y < 40 && dGourd > 0.94) {
        // Upper wooden/calabash curved lip handle knob with bright top crest
        const ny = (y - 31) / 11;
        const nx = (x - cx) / 14;
        const nz = Math.sqrt(Math.max(0, 1 - dCrown * dCrown));
        const v = 0.42 + 0.40 * nz - 0.28 * ny - 0.14 * nx + (grain - 0.5) * 0.14;
        baseBuf[idx] = pick(gourd, v, x, y, 0.38);
        continue;
      }

      // Spherical gourd body shading with organic radial mottling & warm glossy top-left sheen
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, dGourd * dGourd)));
      let v = 0.28 + 0.50 * nz - 0.20 * dx - 0.26 * dy + (mottle - 0.5) * 0.22 + (grain - 0.5) * 0.12;
      // Subtle gourd vertical ribs
      v += Math.cos(Math.atan2(dx, dy + 1.2) * 14) * 0.035;
      // Warm glossy reflection crescent on lower-left and upper rim
      if (dGourd > 0.72 && dGourd < 0.92 && dy > 0.1 && dx < 0.2) v += 0.12;
      if (fine > 0.94) v -= 0.12; // natural calabash speckles
      baseBuf[idx] = pick(gourd, v, x, y, 0.40);

      // Inside recessed dark rim shadow surrounding wood soundboard
      const inOuterRim = Math.hypot((x - cx) / 45, (y - 82) / 38);
      if (inOuterRim < 1.0 && y >= 47 && y <= 116 && Math.abs(x - cx) <= 44) {
        baseBuf[idx] = pick(wood, 0.08 + (inOuterRim > 0.92 ? 0.14 : 0), x, y, 0.25);
      }

      // Wooden mbira soundboard slab sitting inside gourd bowl
      const inBoardX = Math.abs(x - cx) <= 38;
      const topCurve = 51 + Math.pow((x - cx) / 44, 2) * 4;
      const botCurve = 113 - Math.pow((x - cx) / 46, 2) * 3;
      if (inBoardX && y >= topCurve && y <= botCurve) {
        const wGrain = snoise(x * 0.55, y * 0.075);
        const wFine = snoise(x * 1.1, y * 0.12);
        let wv = 0.42 + (wGrain - 0.5) * 0.34 + (wFine - 0.5) * 0.16 - ((y - 52) / 64) * 0.18;
        // Beveled lit top lip of soundboard
        if (y - topCurve < 3.5) wv += 0.26;
        if (botCurve - y < 4.5) wv -= 0.22;
        if (Math.abs(x - cx) > 34) wv -= 0.18;
        // Deep hollow dark sound hole sitting under the central tines
        const dHole = Math.hypot((x - cx) / 21, (y - 90) / 14);
        if (dHole < 1.0) {
          wv = dHole > 0.85 ? 0.08 : 0.02;
        }
        baseBuf[idx] = pick(wood, wv, x, y, 0.36);
      }
    }
  }

  // Brass lower buzzer bottle-cap shells / pins riveted at bottom corners of gourd bowl
  const pins = [[55, 114], [64, 116], [100, 116], [109, 114], [52, 53], [112, 53]];
  for (let i = 0; i < pins.length; i++) {
    const [px, py] = pins[i];
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        const d = Math.hypot(ox, oy);
        if (d > 3.8) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (d / 3.8) ** 2));
        const v = 0.36 + 0.54 * nz - 0.24 * (ox / 3.8) - 0.26 * (oy / 3.8);
        baseBuf[(py + oy) * S + (px + ox)] = pick(brass, v, px + ox, py + oy, 0.32);
      }
    }
  }

  // Brass wire-wrapped upper crossbar bridge clamping the steel tines
  function drawBar(y0, thick, isBack) {
    for (let y = y0 - thick; y <= y0 + thick; y++) {
      for (let x = cx - 40; x <= cx + 40; x++) {
        const idx = y * S + x;
        const dy = (y - y0) / thick;
        const twist = Math.sin((x - cx) * 0.8 + dy * 1.4) * 0.14;
        let v = (isBack ? 0.32 : 0.52) - dy * 0.32 + twist;
        if (Math.abs(x - cx) > 35) v -= 0.18;
        baseBuf[idx] = pick(brass, v, x, y, 0.35);
      }
    }
  }
  drawBar(58, 2, true);

  // Selective outline of static gourd & handle
  const gourdOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { gourdOut[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        gourdOut[i] = y > 106 ? inkD : y < 44 ? inkL : inkM;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!gourdOut[i] && y > 110 && occ[i - S] && !occ[i + S]) gourdOut[i] = inkD;
    }
  }

  // 9 Graduated metallic steel tines fanning downward slightly from upper wood block!
  const tines = [
    { x: 54, len: 39, w: 5, tilt: -0.07, active: false },
    { x: 61, len: 47, w: 5, tilt: -0.05, active: false },
    { x: 68, len: 54, w: 5, tilt: -0.03, active: false },
    { x: 75, len: 62, w: 5, tilt: -0.01, active: true, phase: 0.0 },
    { x: 82, len: 65, w: 6, tilt:  0.00, active: true, phase: 0.28 },
    { x: 89, len: 60, w: 5, tilt:  0.01, active: false },
    { x: 96, len: 53, w: 5, tilt:  0.03, active: false },
    { x: 103, len: 46, w: 5, tilt:  0.05, active: false },
    { x: 110, len: 39, w: 5, tilt:  0.07, active: false }
  ];

  function drawTine(tn, bendX, bendY, flash) {
    const yStart = 53;
    const hw = tn.w * 0.5;
    // Soft cast shadow onto wood soundboard below tine
    for (let s = 0; s <= tn.len; s++) {
      const frac = s / tn.len;
      const sx = tn.x + s * tn.tilt + bendX * frac * frac;
      const sy = yStart + s + bendY * frac * frac;
      const rx = Math.round(sx + 2), ry = Math.round(sy + 4);
      for (let ox = -Math.floor(hw); ox <= Math.ceil(hw); ox++) {
        const px = rx + ox;
        if (px >= 20 && px < S - 20 && ry >= 20 && ry < S - 20 && occ[ry * S + px]) {
          out[ry * S + px] = wood[0];
        }
      }
    }
    // Crisp brushed steel tine blade with dark edge bevel & specular center strip
    for (let s = 0; s <= tn.len; s++) {
      const frac = s / tn.len;
      const sx = tn.x + s * tn.tilt + bendX * frac * frac;
      const sy = yStart + s + bendY * frac * frac;
      const cyi = Math.round(sy);
      const isTip = s >= tn.len - 2;
      const edgeW = hw + 1;
      for (let ox = -Math.ceil(edgeW); ox <= Math.ceil(edgeW); ox++) {
        const px = Math.round(sx) + ox;
        if (px < 10 || px >= S - 10 || cyi < 10 || cyi >= S - 10) continue;
        if (Math.abs(ox) > hw) {
          if (ox === Math.ceil(edgeW) || ox === -Math.ceil(edgeW)) {
            if (!out[cyi * S + px]) out[cyi * S + px] = inkD;
          } else {
            out[cyi * S + px] = inkD;
          }
          continue;
        }
        const nx = ox / hw;
        const brush = snoise(px * 0.15, cyi * 0.55) * 0.10;
        let v = 0.44 + 0.34 * (1 - Math.abs(nx + 0.18)) - frac * 0.12 + brush + flash * (0.25 + frac * 0.35);
        if (isTip) v += 0.24;
        if (Math.abs(frac - 0.52) < 0.08) v += 0.18; // metallic reflection band
        out[cyi * S + px] = pick(steel, v, px, cyi, 0.28);
      }
    }
    // Dark outline cap below tip
    const tipX = Math.round(tn.x + tn.len * tn.tilt + bendX);
    const tipY = Math.round(yStart + tn.len + bendY) + 1;
    for (let ox = -Math.floor(hw); ox <= Math.ceil(hw); ox++) {
      if (tipY < S - 4) out[tipY * S + tipX + ox] = inkD;
    }
  }

  // Front retaining crossbar (drawn OVER tines!)
  function drawFrontBridge() {
    for (let y = 62; y <= 67; y++) {
      const dy = (y - 64.5) / 2.5;
      for (let x = cx - 40; x <= cx + 40; x++) {
        const twist = Math.sin((x - cx) * 0.85 + dy * 1.1) * 0.15;
        let v = 0.56 - dy * 0.34 + twist;
        if (Math.abs(x - cx) > 35) v -= 0.20;
        out[y * S + x] = pick(brass, v, x, y, 0.32);
      }
    }
    // Dark shadow line directly below crossbar
    for (let x = cx - 39; x <= cx + 39; x++) out[68 * S + x] = wood[0];
    // Binding wire loops holding bridge at ends
    const ends = [cx - 34, cx + 34];
    for (let i = 0; i < ends.length; i++) {
      const bx = ends[i];
      for (let y = 59; y <= 70; y++) {
        out[y * S + bx] = brass[5];
        out[y * S + bx + 1] = brass[2];
        out[y * S + bx - 1] = inkD;
      }
    }
  }

  return function(frame = 0) {
    out.set(gourdOut);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;

    // Two central tines pluck and twang crisply at staggered beats
    let activeFlashMax = 0;
    for (let i = 0; i < tines.length; i++) {
      const tn = tines[i];
      let bx = 0, by = 0, fl = 0;
      if (tn.active) {
        const localT = (t + (tn.phase ? 18 : 0)) % 36;
        if (localT < 16) {
          const u = localT / 16;
          const vib = Math.sin(u * Math.PI * 6) * Math.pow(1 - u, 1.4);
          bx = vib * 2.8;
          by = Math.abs(vib) * 3.2;
          fl = Math.pow(1 - u, 1.6);
          if (fl > activeFlashMax) activeFlashMax = fl;
        }
      }
      drawTine(tn, bx, by, fl);
    }

    drawFrontBridge();

    // Cute bright acoustic chime arcs & sparkle glints when a central tine vibrates!
    for (let k = 0; k < 2; k++) {
      const lt = (t + k * 18) % 36;
      if (lt >= 1 && lt <= 13) {
        const tx = k === 0 ? 75 : 82;
        const ty = k === 0 ? 116 : 119;
        const life = 1 - (lt - 1) / 12;
        // 4-point star glint at tine tip
        const sz = life > 0.65 ? 5 : 3;
        for (let m = -sz; m <= sz; m++) {
          const c = Math.abs(m) <= 1 ? glintC : glintSoft;
          out[ty * S + tx + m] = c;
          out[(ty + m) * S + tx] = c;
        }
        // Subtle tiny acoustic ripple arc beside tip
        const rad = 5 + lt * 0.8;
        const side = k === 0 ? -1 : 1;
        for (let a = -0.7; a <= 0.7; a += 0.14) {
          const rx = Math.round(tx + side * Math.cos(a) * rad);
          const ry = Math.round(ty + Math.sin(a) * rad);
          if (rx > 12 && rx < S - 12 && ry > 12 && ry < S - 12) {
            out[ry * S + rx] = life > 0.5 ? glintC : glintSoft;
          }
        }
      }
    }

    // Gentle subtle warm sheen twinkle on gourd rim
    if (Math.sin(ph) > 0.6) {
      const sx = 42, sy = 76;
      for (let m = -2; m <= 2; m++) {
        out[sy * S + sx + m] = glintSoft;
        out[(sy + m) * S + sx] = glintSoft;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return african_mbira_gourd_hi;
},
function(){
const traditional_soy_brewery_hi = (() => {
  // 大きな木桶が覗く黒壁の醤油蔵　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Slate blue-grey kawara tile roof
  const tile = [
    hex("#161a26"), hex("#21273a"), hex("#2f3852"), hex("#414c6b"),
    hex("#556284"), hex("#6f7ea2"), hex("#90a0c4"), hex("#bcc9e4")
  ];
  // White lime shikkui plaster wall
  const plaster = [
    hex("#6b6a7a"), hex("#8c8b9c"), hex("#adaebc"), hex("#cacbd6"),
    hex("#e2e3ea"), hex("#f2f2f7"), hex("#fffdf9")
  ];
  // Charred dark cedar yakisugi plank wall
  const cedar = [
    hex("#151116"), hex("#231c24"), hex("#332934"), hex("#473947"),
    hex("#5c4b5b"), hex("#786575")
  ];
  // Warm aged timber kioke soy barrel inside shadowed entrance
  const barrel = [
    hex("#26120c"), hex("#432013"), hex("#64321b"), hex("#874825"),
    hex("#aa6232"), hex("#cc8044"), hex("#e6a262")
  ];
  // Braided bamboo barrel hoop
  const hoop = [hex("#241b12"), hex("#493821"), hex("#755b33"), hex("#a4844a"), hex("#cbb06e")];
  // Carved granite foundation stone
  const stone = [
    hex("#2b2b36"), hex("#414250"), hex("#5a5d6d"), hex("#777a8c"),
    hex("#989cad"), hex("#b9bdcc")
  ];
  // Crimson woven cotton noren curtain
  const noren = [
    hex("#380b13"), hex("#5b121c"), hex("#851c26"), hex("#b1282f"),
    hex("#d53e3e"), hex("#ec6458")
  ];
  const cream = hex("#f7efe0");
  const creamS = hex("#d8cbb5");
  const darkInt = hex("#180c0d");
  const inkD = hex("#141118");
  const inkM = hex("#2c2938");
  const inkL = hex("#4c516b");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.38);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const cx = 82;

  function setPx(x, y, col) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    baseBuf[y * S + x] = col;
    occ[y * S + x] = 1;
  }

  // 1) Main kura body: white shikkui upper/side walls, stone plinth base, yakisugi charred lower boards
  for (let y = 55; y <= 139; y++) {
    for (let x = 31; x <= 133; x++) {
      const pNoise = snoise(x * 0.14, y * 0.14);
      const fine = hash2(x, y);
      // Heavy granite foundation plinth blocks
      if (y >= 127) {
        const bx = (x - 31) % 17;
        const mortar = bx === 0 || y === 127 || (y === 133 && x % 17 > 0);
        let v = mortar ? 0.10 : 0.44 + (pNoise - 0.5) * 0.24 + (fine - 0.5) * 0.14;
        if (y === 128 && !mortar) v += 0.22;
        if (y >= 137) v -= 0.18;
        setPx(x, y, pick(stone, v, x, y, 0.36));
        continue;
      }
      // Side thick white shikkui pillars & upper frieze
      const isUpperFrieze = y <= 76;
      const isSideCorner = x <= 41 || x >= 123;
      if (isUpperFrieze || isSideCorner) {
        // Subtle rain weathering under eaves + trowel grain
        let v = 0.72 + (pNoise - 0.5) * 0.16 + (fine - 0.5) * 0.06;
        if (y < 64) v -= 0.28 * (1 - (y - 55) / 9); // deep eave shadow!
        if (isSideCorner && x >= 126) v -= 0.10;
        if (isSideCorner && x <= 35) v += 0.06;
        setPx(x, y, pick(plaster, v, x, y, 0.34));
      } else {
        // Vertical charred cedar yakisugi plank siding
        const plankW = 6;
        const px = (x - 42) % plankW;
        const plankSeed = hash2(Math.floor((x - 42) / plankW), 11);
        const grain = snoise(x * 0.85, y * 0.09);
        let v = 0.32 + (plankSeed - 0.5) * 0.18 + (grain - 0.5) * 0.22 + (fine - 0.5) * 0.08;
        if (px === 0) v = 0.06; // crisp vertical plank seam
        else if (px === 1) v += 0.14; // lit plank bevel edge
        if (y < 82) v -= 0.16 * (1 - (y - 76) / 6);
        setPx(x, y, pick(cedar, v, x, y, 0.38));
      }
    }
  }

  // Framing timber posts & lintel beams around doorway and corners
  for (let y = 74; y <= 127; y++) {
    for (let x = 40; x <= 43; x++) setPx(x, y, pick(cedar, 0.22 + (x === 41 ? 0.14 : 0), x, y, 0.3));
    for (let x = 121; x <= 124; x++) setPx(x, y, pick(cedar, 0.20 + (x === 122 ? 0.12 : 0), x, y, 0.3));
    for (let x = 56; x <= 59; x++) setPx(x, y, pick(cedar, 0.24 + (x === 57 ? 0.14 : 0), x, y, 0.3));
    for (let x = 105; x <= 108; x++) setPx(x, y, pick(cedar, 0.22 + (x === 106 ? 0.12 : 0), x, y, 0.3));
  }
  for (let y = 74; y <= 78; y++) {
    for (let x = 31; x <= 133; x++) {
      setPx(x, y, pick(cedar, y === 75 ? 0.42 : y === 78 ? 0.08 : 0.24, x, y, 0.3));
    }
  }
  // Tiny traditional latticed plaster-framed ventilation openings upper-left and upper-right
  const vents = [46, 108];
  for (let i = 0; i < vents.length; i++) {
    const vx = vents[i];
    for (let y = 63; y <= 72; y++) {
      for (let x = vx; x <= vx + 9; x++) {
        if (x === vx || x === vx + 9 || y === 63 || y === 72) {
          setPx(x, y, pick(cedar, 0.20, x, y, 0.25));
        } else if (x % 3 === 0) {
          setPx(x, y, pick(cedar, 0.38, x, y, 0.25));
        } else {
          setPx(x, y, darkInt);
        }
      }
    }
  }

  // 2) Recessed open wooden doorway revealing a HUGE cedar kioke soy barrel!
  for (let y = 79; y <= 139; y++) {
    for (let x = 60; x <= 104; x++) {
      if (y >= 134) {
        // Worn stone threshold slab
        setPx(x, y, pick(stone, 0.32 + ((x + y) % 5 === 0 ? 0.1 : 0), x, y, 0.3));
      } else {
        setPx(x, y, darkInt);
      }
    }
  }
  // Giant cedar fermentation barrel (kioke) glimpsed inside!
  for (let y = 94; y <= 133; y++) {
    const bulge = Math.sin(((y - 94) / 39) * Math.PI) * 3.5;
    const hw = 18 + bulge;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const nx = (x - cx) / hw;
      const staveW = 4.5;
      const inSeam = Math.abs(((x - cx + 22) % staveW) - 0.3) < 0.55;
      const grain = snoise(x * 0.65, y * 0.12);
      // Warm interior lantern light glowing softly on right-top staves
      let v = 0.58 - Math.abs(nx) * 0.44 + (grain - 0.5) * 0.20 - ((y - 94) / 42) * 0.20;
      if (inSeam) v = 0.12;
      // Braided bamboo hoops wrapping the kioke!
      if ((y >= 106 && y <= 109) || (y >= 119 && y <= 122) || (y >= 129 && y <= 131)) {
        const weave = ((x + y) & 1) ? 0.18 : -0.06;
        const hv = 0.62 - Math.abs(nx) * 0.46 + weave;
        setPx(x, y, pick(hoop, hv, x, y, 0.3));
      } else {
        setPx(x, y, pick(barrel, v, x, y, 0.35));
      }
    }
  }
  // Hanging small white paper lanterns / cedar sign plates flanking entrance
  for (let i = 0; i < 2; i++) {
    const lx = i === 0 ? 48 : 114;
    for (let y = 85; y <= 101; y++) {
      for (let x = lx - 3; x <= lx + 3; x++) {
        const lit = (Math.abs(x - lx) <= 2 && y >= 87 && y <= 98);
        if (lit) setPx(x, y, pick(plaster, 0.85 - (Math.abs(x - lx) * 0.12), x, y, 0.25));
        else setPx(x, y, pick(cedar, 0.22, x, y, 0.2));
      }
    }
    setPx(lx, 90, noren[3]);
    setPx(lx, 93, inkD);
    setPx(lx, 95, inkD);
  }
  // Tiny horizontal bamboo noren curtain rod across top of doorway
  for (let x = 57; x <= 107; x++) {
    setPx(x, 81, hoop[3]);
    setPx(x, 82, hoop[1]);
  }

  // 3) Grand sweeping dark-slate kawara tiled gable roof!
  for (let y = 26; y <= 57; y++) {
    const t = (y - 26) / 31;
    const hw = 48 + Math.pow(t, 0.92) * 14; // graceful slight outward sori flare
    const xL = Math.round(cx - hw), xR = Math.round(cx + hw);
    for (let x = xL; x <= xR; x++) {
      const fine = hash2(x, y);
      // Top ridge course (mune) with layered flat tiles
      if (y <= 32) {
        const cap = Math.abs(x - cx) > hw - 5;
        let v = cap ? 0.62 - Math.abs(y - 29) * 0.10 : 0.44 + (y === 26 ? 0.34 : y === 32 ? -0.24 : 0) + (fine - 0.5) * 0.10;
        if (cap && (y === 26 || y === 32)) v += 0.18;
        setPx(x, y, pick(tile, v, x, y, 0.32));
        continue;
      }
      // Curved vertical tile ribs radiating subtly outward
      const rx = (x - cx) / (1 + t * 0.16);
      const rib = (rx + 100) % 7;
      const rowStep = (y - 33) % 6;
      let v = 0.24 + Math.sin((rib / 7) * Math.PI) * 0.38 - (y - 33) * 0.004 + (fine - 0.5) * 0.06;
      if (rib < 1.1) v = 0.08;
      if (rowStep === 5) v -= 0.18;
      if (rowStep === 0 && rib > 2 && rib < 5) v += 0.14;
      // Round stamped eave end-caps (nokimarugawara) along bottom lip!
      if (y >= 53) {
        const cd = Math.hypot((rib - 3.5) / 2.6, (y - 54.8) / 2.4);
        if (cd < 1.0) v = 0.58 - (y - 53) * 0.10 + (cd > 0.72 ? -0.26 : 0.18);
        else v = 0.06;
      }
      // White corner ridge crest accents
      if (y <= 36 && Math.abs(x - cx) > hw - 5) v = 0.78;
      setPx(x, y, pick(tile, v, x, y, 0.34));
    }
  }
  // Ornamental white/slate onigawara ridge end finials at left & right roof peaks
  const onis = [cx - 49, cx + 49];
  for (let i = 0; i < onis.length; i++) {
    const ox = onis[i];
    for (let y = 23; y <= 33; y++) {
      for (let x = ox - 3; x <= ox + 3; x++) {
        if (Math.hypot((x - ox) / 3.5, (y - 28) / 5.2) <= 1.0) {
          setPx(x, y, pick(tile, 0.62 - (y - 23) * 0.05 + (x === ox ? 0.16 : 0), x, y, 0.25));
        }
      }
    }
  }

  // Selective outline around entire building
  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { staticOut[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        staticOut[i] = y > 118 ? inkD : y < 44 ? inkL : inkM;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!staticOut[i] && y > 125 && occ[i - S] && !occ[i + S]) staticOut[i] = inkD;
    }
  }

  // Animate 3-panel crimson cotton noren curtain swaying gently over entrance!
  function drawNoren(ph) {
    const panels = [61, 76, 91];
    const pw = 12;
    const topY = 82, len = 18;
    for (let p = 0; p < 3; p++) {
      const baseX = panels[p];
      const wave = Math.sin(ph + p * 0.55);
      for (let dy = 0; dy < len; dy++) {
        const frac = dy / (len - 1);
        const shift = Math.round(wave * frac * frac * 3.2);
        const y = topY + dy;
        const crease = Math.sin(frac * Math.PI * 1.4 + ph + p * 0.7) * 0.16;
        // Shadow cast onto barrel behind shifted hem
        for (let dx = 0; dx < pw; dx++) {
          const sx = baseX + dx + shift;
          if (y + 2 < 134 && sx >= 60 && sx <= 104) out[(y + 2) * S + sx] = barrel[0];
        }
        // Fabric panel with crisp woven cotton texture & white crest emblem
        for (let dx = 0; dx < pw; dx++) {
          const x = baseX + dx + shift;
          const weave = ((x + y) & 1) ? 0.04 : -0.04;
          let v = 0.56 + crease + weave - (dy < 3 ? 0.18 : 0) + (dx === 0 || dx === pw - 1 ? -0.18 : 0);
          let col = pick(noren, v, x, y, 0.30);
          // White ring crest emblem on each panel!
          const cd = Math.hypot((dx - (pw - 1) * 0.5) / 3.4, (dy - 9.5) / 3.4);
          if (p === 1) {
            if (cd >= 0.58 && cd <= 1.0) col = dy > 10 ? creamS : cream;
          } else {
            if (Math.abs(dy - 9) <= 1.1 && dx >= 3 && dx <= 8) col = cream;
          }
          // Bottom hem border
          if (dy === len - 1) col = noren[0];
          out[y * S + x] = col;
        }
        // Side hem dark thread
        out[y * S + baseX + shift - 1] = inkD;
        out[y * S + baseX + shift + pw] = inkD;
      }
    }
  }

  return function(frame = 0) {
    out.set(staticOut);
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;

    // Gentle warm interior shimmer across glimpses of the soy barrel
    const glow = Math.sin(ph) > 0.25 ? 1 : 0;
    if (glow) {
      for (let y = 100; y <= 116; y++) {
        const px = 88 + ((y * 3 + t) & 3);
        if (px >= 72 && px <= 96 && occ[y * S + px]) out[y * S + px] = barrel[5];
      }
    }

    drawNoren(ph);

    // Subtle tiny drifting white soy-blossom/dust motes near roof eave
    const motes = [[52, 118, 0], [112, 110, 0.5]];
    for (let i = 0; i < motes.length; i++) {
      const [mx, my, mp] = motes[i];
      const life = Math.sin(ph * 2 + mp * Math.PI * 2);
      if (life > 0.72) {
        const ry = Math.round(my - (life - 0.72) * 14);
        out[ry * S + mx] = cream;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return traditional_soy_brewery_hi;
},
function(){
const spring_petal_stone_step_hi = (() => {
  // 花びらが積もる古い苔石段　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Weathered cool granite/andesite stone ramp
  const stone = [
    hex("#21222e"), hex("#343646"), hex("#4a4e61"), hex("#63687d"),
    hex("#7f859b"), hex("#9ca2b7"), hex("#bac0d1"), hex("#d5dae6"), hex("#ebeef5")
  ];
  // Velvety multi-tone forest/olive moss cushions
  const moss = [
    hex("#162c1c"), hex("#244825"), hex("#37692c"), hex("#4f8a36"),
    hex("#6da841"), hex("#92c652"), hex("#bce074")
  ];
  // Delicate cherry blossom petals (rich magenta shadow -> soft blush -> crisp pale pink)
  const petal = [
    hex("#943c5d"), hex("#c25e82"), hex("#e386a6"), hex("#f6b2c8"),
    hex("#ffd5e3"), hex("#fff0f5")
  ];
  const inkD = hex("#1b1a24");
  const inkM = hex("#323444");
  const inkL = hex("#585d72");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.38);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, col) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    baseBuf[y * S + x] = col;
    occ[y * S + x] = 1;
  }

  // Three softly worn stone steps ascending slightly back-right in charming 3/4 view!
  // Span: x ~ 20..144 (124px), y ~ 50..141 (plus floating petals up to y ~ 20 -> total 121px = 74%, wait let's widen slightly to x=16..148 = 132px = 80.5%!)
  const steps = [
    { x0: 32, x1: 146, topY: 50, treadH: 17, riseH: 16, skew: -0.05 }, // top step (3)
    { x0: 25, x1: 140, topY: 81, treadH: 18, riseH: 16, skew: -0.05 }, // mid step (2)
    { x0: 18, x1: 132, topY: 112, treadH: 18, riseH: 16, skew: -0.05 } // bot step (1)
  ];

  // Draw side retaining bevel cheek walls so steps form a solid sculptural block
  for (let y = 52; y <= 143; y++) {
    const t = (y - 52) / 91;
    const lx = Math.round(32 - t * 14);
    const rx = Math.round(146 - t * 14);
    for (let x = lx; x <= rx; x++) {
      // Only fill areas behind steps for crisp solid block silhouette
      const inBlock = (x >= lx + 4 && x <= rx - 1);
      if (!inBlock) continue;
      const sn = snoise(x * 0.16, y * 0.16);
      const pit = hash2(x, y);
      let v = 0.24 + (sn - 0.5) * 0.18 + (pit - 0.5) * 0.08;
      if (x > rx - 14) v = 0.28 + (sn - 0.5) * 0.16 - ((x - (rx - 14)) / 14) * 0.12;
      put(x, y, pick(stone, v, x, y, 0.35));
    }
  }

  // Render each worn stone step (riser + rounded front nosing + gently hollowed tread)
  for (let sIdx = 0; sIdx < steps.length; sIdx++) {
    const st = steps[sIdx];
    const w = st.x1 - st.x0;
    for (let x = st.x0; x <= st.x1; x++) {
      const fx = (x - st.x0) / w;
      const chip = (snoise(x * 0.28, sIdx * 7.3) - 0.5) * 3.0;
      const wear = Math.sin(fx * Math.PI) * 3.2; // softly worn dip in center!
      const skewY = fx * w * st.skew;
      const yT = Math.round(st.topY + skewY + wear * 0.5 + chip * 0.3);
      const yEdge = Math.round(yT + st.treadH + wear * 0.35);
      const yBot = Math.round(yEdge + st.riseH + (sIdx === 2 ? -wear * 0.3 : 0));

      // Top tread face
      for (let y = yT; y < yEdge; y++) {
        const fy = (y - yT) / Math.max(1, yEdge - yT);
        const sn = snoise(x * 0.12 + sIdx * 3, y * 0.18);
        const sn2 = snoise(x * 0.38, y * 0.38);
        const pit = hash2(x, y);
        let v = 0.62 + (sn - 0.5) * 0.22 + (sn2 - 0.5) * 0.14 + (pit > 0.9 ? -0.14 : 0);
        // Darker AO right under upper step riser!
        if (sIdx > 0 && fy < 0.24) v -= 0.26 * (1 - fy / 0.24);
        // Subtle smoothed sunlit lip along front nosing
        if (fy > 0.78) v += 0.16;
        // Faint natural stone hairline cracks
        const crack = Math.abs(Math.sin((fx + sIdx * 0.37) * 9 + sn * 2.2));
        if (crack < 0.045 && pit > 0.35) v -= 0.24;
        // Stone joint gap dividing each slab naturally
        if ((sIdx === 0 && Math.abs(x - 86) < 1) || (sIdx === 1 && Math.abs(x - 62) < 1) || (sIdx === 2 && Math.abs(x - 94) < 1)) v = 0.14;
        put(x, y, pick(stone, v, x, y, 0.36));
      }

      // Rounded beveled stone front riser face
      for (let y = yEdge; y <= yBot; y++) {
        const fy = (y - yEdge) / Math.max(1, yBot - yEdge);
        const sn = snoise(x * 0.18 + sIdx * 5, y * 0.24);
        const pit = hash2(x, y);
        let v = 0.36 + (sn - 0.5) * 0.22 + (pit - 0.5) * 0.10 - fy * 0.14;
        if (fy < 0.16) v += 0.20; // sunlit rounded nosing ridge
        if (fy > 0.85) v -= 0.16; // recessed step joint base
        if ((sIdx === 0 && Math.abs(x - 86) < 1) || (sIdx === 1 && Math.abs(x - 62) < 1) || (sIdx === 2 && Math.abs(x - 94) < 1)) v = 0.08;
        put(x, y, pick(stone, v, x, y, 0.36));
      }
    }
  }

  // Lush velvety moss cushions nestled organically on step corners & cracks!
  const mossPads = [
    { x: 42, y: 63, rx: 14, ry: 7.5 },
    { x: 35, y: 74, rx: 9, ry: 6 },
    { x: 124, y: 58, rx: 12, ry: 6.5 },
    { x: 54, y: 92, rx: 13, ry: 6.5 },
    { x: 118, y: 94, rx: 18, ry: 9.5 },
    { x: 128, y: 103, rx: 10, ry: 6 },
    { x: 29, y: 124, rx: 12, ry: 7.5 },
    { x: 102, y: 123, rx: 11, ry: 6.5 },
    { x: 44, y: 136, rx: 8, ry: 5 }
  ];
  for (let i = 0; i < mossPads.length; i++) {
    const mp = mossPads[i];
    for (let oy = -Math.ceil(mp.ry + 3); oy <= Math.ceil(mp.ry + 3); oy++) {
      for (let ox = -Math.ceil(mp.rx + 3); ox <= Math.ceil(mp.rx + 3); ox++) {
        const px = mp.x + ox, py = mp.y + oy;
        const n = snoise(px * 0.34, py * 0.34);
        const d = Math.hypot(ox / mp.rx, oy / mp.ry) + (n - 0.5) * 0.45;
        if (d > 1.0) continue;
        // Soft shadow right below moss pad
        if (d > 0.85 && oy > 0 && occ[(py + 1) * S + px]) {
          baseBuf[(py + 1) * S + px] = stone[1];
        }
        const fine = hash2(px, py);
        const tuft = snoise(px * 0.7, py * 0.7);
        let v = 0.34 + (1 - d) * 0.34 - (oy / mp.ry) * 0.24 + (tuft - 0.5) * 0.28 + (fine - 0.5) * 0.14;
        if (d > 0.82 && oy > 1) v *= 0.55;
        put(px, py, pick(moss, v, px, py, 0.34));
      }
    }
  }

  // Drifts of fallen blush-pink spring petals nestled along the stone treads & moss rims
  const settled = [
    [47,56],[52,58],[58,54],[63,60],[71,56],[79,57],[94,55],[104,52],[112,56],[117,60],[129,52],
    [42,66],[49,64],[120,62],[125,65],[88,61],[68,62],[75,63],
    [39,87],[45,89],[50,86],[61,89],[69,85],[78,88],[86,87],[95,86],[104,90],[112,88],[119,86],[126,90],
    [52,96],[58,94],[113,97],[122,95],[74,93],[90,94],[100,93],
    [31,119],[36,121],[43,120],[50,118],[59,122],[67,119],[75,121],[83,118],[91,121],[100,119],[109,120],[116,118],
    [34,128],[40,127],[48,128],[70,126],[96,126],[106,126],[124,122]
  ];
  function stampPetal(cx, cy, ang, sc, buf, isFloat) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rx = 3.6 * sc, ry = 2.0 * sc;
    const lim = Math.ceil(Math.max(rx, ry) + 2);
    for (let oy = -lim; oy <= lim; oy++) {
      for (let ox = -lim; ox <= lim; ox++) {
        const px = Math.round(cx + ox), py = Math.round(cy + oy);
        if (px < 8 || px >= S - 8 || py < 8 || py >= S - 8) continue;
        const u = (ox * ca + oy * sa) / rx;
        const v = (-ox * sa + oy * ca) / ry;
        const d = Math.hypot(u, v);
        // Cute cherry-petal heart notch at right end
        const notch = (u > 0.45 && Math.abs(v) < 0.35) ? 0.25 : 0;
        if (d + notch <= 1.0) {
          const val = 0.56 - v * 0.24 - u * 0.14 + (d < 0.45 ? 0.22 : 0);
          const col = pick(petal, val, px, py, 0.25);
          if (isFloat) {
            // Crisp rosy outline on airborne petals
            for (let ny = -1; ny <= 1; ny++) for (let nx = -1; nx <= 1; nx++) {
              if (Math.abs(nx) + Math.abs(ny) === 1) {
                const ii = (py + ny) * S + (px + nx);
                if (!buf[ii]) buf[ii] = petal[0];
              }
            }
          }
          buf[py * S + px] = col;
        }
      }
    }
  }
  for (let i = 0; i < settled.length; i++) {
    const [px, py] = settled[i];
    const ang = (hash2(px, py) * 2 - 1) * 1.4;
    const sc = 0.85 + hash2(py, px) * 0.55;
    stampPetal(px, py, ang, sc, baseBuf, false);
  }

  // Selective crisp outline around stone steps
  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { staticOut[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        staticOut[i] = y > 118 ? inkD : y < 62 ? inkL : inkM;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!staticOut[i] && y > 125 && occ[i - S] && !occ[i + S]) staticOut[i] = inkD;
    }
  }

  // 7 fluttering spring petals rising gracefully in a soft looping breeze (stay strictly inside y >= 18!)
  const floaters = [
    { x0: 68, y0: 54, rise: 32, sway: 12, off: 0.0, sc: 1.05 },
    { x0: 89, y0: 66, rise: 38, sway: 15, off: 0.19, sc: 1.15 },
    { x0: 108, y0: 84, rise: 36, sway: 10, off: 0.37, sc: 0.95 },
    { x0: 58, y0: 96, rise: 34, sway: 14, off: 0.54, sc: 1.0 },
    { x0: 122, y0: 112, rise: 30, sway: 10, off: 0.71, sc: 0.9 },
    { x0: 76, y0: 115, rise: 28, sway: 11, off: 0.85, sc: 0.85 }
  ];

  return function(frame = 0) {
    out.set(staticOut);
    const t = frame % 48;

    for (let i = 0; i < floaters.length; i++) {
      const fl = floaters[i];
      const u = ((t / 48) + fl.off) % 1;
      const py = fl.y0 - Math.sin(u * Math.PI) * fl.rise;
      const px = fl.x0 + Math.sin(u * Math.PI * 2 + i) * fl.sway + (u - 0.5) * 14;
      const ang = u * Math.PI * 4 + i * 1.1;
      const sc = fl.sc * (0.65 + 0.45 * Math.sin(u * Math.PI));
      stampPetal(px, py, ang, sc, out, true);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spring_petal_stone_step_hi;
},
function(){
const heat_conduction_wax_rod_hi = (() => {
  // 熱が伝わる銅棒とろう玉実験　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Gleaming brushed copper ramp
  const copper = [
    hex("#361513"), hex("#5e2217"), hex("#8c371d"), hex("#b95124"),
    hex("#df7331"), hex("#f59946"), hex("#ffc272"), hex("#ffe4a8"), hex("#fff8de")
  ];
  // Glowing red-hot thermal conduction ramp
  const redHeat = [
    hex("#6b1414"), hex("#a41f18"), hex("#d8331c"), hex("#f75e25"),
    hex("#ff9838"), hex("#ffd25e"), hex("#fff6bf")
  ];
  // Heavy dark cast-iron lab stand ramp
  const iron = [
    hex("#161520"), hex("#242333"), hex("#343448"), hex("#484862"),
    hex("#5f607d"), hex("#7c7e9c"), hex("#a4a8c4")
  ];
  // Glass spirit alcohol lamp blue-tinted ramp
  const lampGlass = [
    hex("#1c3752"), hex("#2a547a"), hex("#4179a6"), hex("#65a3cf"),
    hex("#94caec"), hex("#c7e7f8"), hex("#eff9ff")
  ];
  // Paraffin white/ivory wax bead ramp
  const wax = [
    hex("#5d6276"), hex("#858ba0"), hex("#afb5c8"), hex("#d2d7e6"),
    hex("#eceff7"), hex("#fffaf2")
  ];
  // Bright dancing spirit flame ramp
  const flame = [
    hex("#9c2214"), hex("#db4418"), hex("#f77c1f"), hex("#ffbc2f"),
    hex("#ffeb6e"), hex("#fffce0")
  ];
  const brassCap = [hex("#452b18"), hex("#845724"), hex("#c88d35"), hex("#f5cc66")];
  const inkD = hex("#18131a");
  const inkM = hex("#322224");
  const inkL = hex("#5b3a2e");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.38);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const rodMask = new Uint8Array(S * S);
  function put(x, y, col, isRod) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    baseBuf[y * S + x] = col;
    occ[y * S + x] = 1;
    if (isRod) rodMask[y * S + x] = 1;
  }

  // 1) Heavy cast-iron lab retort stand on right: vertical rod (x=127..132), weighted flat base (x=101..144)
  // Upright iron post
  for (let y = 40; y <= 135; y++) {
    for (let x = 127; x <= 133; x++) {
      const nx = (x - 130) / 3.5;
      const pit = hash2(x, y);
      let v = 0.44 - Math.abs(nx + 0.25) * 0.46 + (pit - 0.5) * 0.14;
      if (y === 40) v += 0.24;
      put(x, y, pick(iron, v, x, y, 0.35), false);
    }
  }
  // Rounded finial knob atop iron post
  for (let oy = -3; oy <= 3; oy++) for (let ox = -4; ox <= 4; ox++) {
    const d = Math.hypot(ox / 4, oy / 3);
    if (d <= 1.0) put(130 + ox, 39 + oy, pick(iron, 0.65 - d * 0.35 - oy * 0.08, 130 + ox, 39 + oy, 0.3), false);
  }
  // Flat stepped cast-iron stand base
  for (let y = 132; y <= 141; y++) {
    const lx = y < 135 ? 108 : 103;
    const rx = y < 135 ? 143 : 146;
    for (let x = lx; x <= rx; x++) {
      const pit = snoise(x * 0.35, y * 0.45);
      let v = 0.36 + (pit - 0.5) * 0.18 - ((y - 132) / 9) * 0.18;
      if (y === 132 || y === 135) v += 0.20;
      if (y >= 139) v -= 0.16;
      put(x, y, pick(iron, v, x, y, 0.36), false);
    }
  }
  // Iron clamp collar gripping right end of copper rod (x=120..136, y=49..67)
  for (let y = 49; y <= 67; y++) {
    for (let x = 121; x <= 137; x++) {
      const pit = hash2(x, y);
      let v = 0.40 - ((y - 49) / 18) * 0.24 + (pit - 0.5) * 0.12;
      if (y === 49 || y === 50) v += 0.22;
      if (x === 121 || x === 137) v -= 0.14;
      put(x, y, pick(iron, v, x, y, 0.34), false);
    }
  }
  // Tiny brass thumbscrew on right edge of iron clamp
  for (let y = 55; y <= 61; y++) for (let x = 138; x <= 143; x++) {
    put(x, y, pick(brassCap, 0.58 - Math.abs(y - 58) * 0.12, x, y, 0.25), false);
  }

  // 2) Horizontal gleaming copper rod extending left-to-right (x=19..121, y=53..63)
  for (let y = 53; y <= 63; y++) {
    const ny = (y - 58) / 5.0; // -1 top .. +1 bottom
    const nz = Math.sqrt(Math.max(0, 1 - ny * ny));
    for (let x = 19; x <= 121; x++) {
      const brush = snoise(x * 0.08, y * 0.85);
      // Rounded end cap at left tip
      if (x < 22) {
        const dx = (22 - x) / 3.2;
        if (dx * dx + ny * ny > 1.0) continue;
      }
      let v = 0.36 + 0.46 * nz - 0.26 * ny + (brush - 0.5) * 0.14;
      if (Math.abs(ny + 0.42) < 0.22) v += 0.22; // crisp cylindrical copper sheen strip
      put(x, y, pick(copper, v, x, y, 0.36), true);
    }
  }

  // 3) Glass & brass spirit alcohol burner standing directly under left rod end (cx=31)
  const lx = 31;
  // Conical blue-tinted glass reservoir (y=101..140)
  for (let y = 102; y <= 140; y++) {
    const t = (y - 102) / 38;
    const hw = t < 0.35 ? 11 + t * 14 : 16 - Math.max(0, t - 0.82) * 8;
    for (let x = Math.round(lx - hw); x <= Math.round(lx + hw); x++) {
      const nx = (x - lx) / hw;
      const isLiquid = y >= 117 && y <= 137 && Math.abs(nx) < 0.88;
      let v = 0.46 + (1 - Math.abs(nx + 0.25)) * 0.30 - t * 0.12;
      if (isLiquid) v = 0.62 - Math.abs(nx + 0.15) * 0.35 - ((y - 117) / 22) * 0.22;
      if (y === 117 && Math.abs(nx) < 0.86) v = 0.88; // bright alcohol liquid meniscus line
      if (Math.abs(nx + 0.55) < 0.16 && y < 134) v += 0.24; // curved glass reflection streak
      if (y >= 138) v -= 0.24;
      put(x, y, pick(lampGlass, v, x, y, 0.32), false);
    }
  }
  // Brass wick collar cap atop glass lamp
  for (let y = 92; y <= 103; y++) {
    const hw = y < 96 ? 5 : 8;
    for (let x = lx - hw; x <= lx + hw; x++) {
      const nx = (x - lx) / hw;
      put(x, y, pick(brassCap, 0.62 - Math.abs(nx + 0.2) * 0.48 - (y === 103 ? 0.2 : 0), x, y, 0.3), false);
    }
  }
  // Dark braided wick peeking out
  for (let y = 87; y <= 92; y++) {
    put(lx - 1, y, inkD, false);
    put(lx, y, hex("#472e20"), false);
    put(lx + 1, y, inkD, false);
  }

  // Selective outline on static frame (stand, lamp, rod)
  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { staticOut[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        staticOut[i] = y > 122 ? inkD : y < 56 ? inkL : inkM;
      }
    }
  }

  // Four white paraffin wax balls hanging beneath copper rod at even spacing!
  const waxX = [52, 70, 88, 106];

  function drawWaxBall(bx, by, droop, swayX, glowHeat) {
    // Little clinging wax base fillet adhering under copper rod (y=63..by)
    for (let y = 63; y <= Math.round(by - 2); y++) {
      const t = (y - 63) / Math.max(1, by - 65);
      const sx = Math.round(bx + swayX * t * t);
      const hw = Math.max(1.2, 3.2 - t * 1.4);
      for (let ox = -Math.ceil(hw + 1); ox <= Math.ceil(hw + 1); ox++) {
        if (Math.abs(ox) > hw) { out[y * S + sx + ox] = inkM; continue; }
        const v = 0.65 - (ox / hw) * 0.25 + glowHeat * 0.14;
        out[y * S + sx + ox] = pick(wax, v, sx + ox, y, 0.28);
      }
    }
    // Plump round/teardrop paraffin wax bead
    const r = 5.4;
    const cy = by + 2.5 + droop;
    const cx = bx + swayX;
    for (let oy = -Math.ceil(r + 2); oy <= Math.ceil(r + 3); oy++) {
      for (let ox = -Math.ceil(r + 2); ox <= Math.ceil(r + 2); ox++) {
        const sx = Math.round(cx + ox), sy = Math.round(cy + oy);
        const elong = oy < 0 ? 1.18 : 0.94; // soft teardrop sag!
        const d = Math.hypot(ox / r, (oy / r) / elong);
        if (d > 1.16) continue;
        if (d > 1.0) { out[sy * S + sx] = inkM; continue; }
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        let v = 0.34 + 0.56 * nz - 0.18 * (ox / r) - 0.24 * (oy / r);
        // Subtle warm peach tint reflection from heated rod
        if (oy < -1 && glowHeat > 0.3) {
          out[sy * S + sx] = pick(redHeat, 0.58 + v * 0.22, sx, sy, 0.25);
        } else {
          out[sy * S + sx] = pick(wax, v, sx, sy, 0.30);
        }
      }
    }
  }

  function drawFlame(ph, t) {
    // Dancing layered spirit burner flame wrapping up around left tip of copper rod!
    const sway = Math.sin(ph * 3) * 2.2 + Math.cos(ph * 5) * 1.1;
    const tall = 27 + Math.sin(ph * 4) * 3.5;
    for (let y = Math.round(88 - tall); y <= 88; y++) {
      const f = (88 - y) / tall; // 0 base .. 1 tip
      const hw = Math.sin(Math.pow(f, 0.62) * Math.PI) * 9.5 + (1 - f) * 1.8;
      const cxF = lx + sway * Math.pow(f, 1.3);
      for (let ox = -Math.ceil(hw + 1); ox <= Math.ceil(hw + 1); ox++) {
        const px = Math.round(cxF + ox);
        const d = Math.abs(ox) / Math.max(1, hw);
        if (d > 1.0) continue;
        const flicker = snoise(px * 0.3, y * 0.3 - t * 0.35);
        let heat = (1 - d * 0.85) * (0.45 + (1 - f) * 0.45) + (flicker - 0.5) * 0.25;
        if (d < 0.42 && f < 0.52) heat = 0.96; // pure white-yellow hot inner core
        out[y * S + px] = pick(flame, clamp(heat, 0, 1), px, y, 0.28);
      }
    }
    // Cute floating heat spark motes rising past rod
    for (let i = 0; i < 3; i++) {
      const u = ((t / 24) + i * 0.33) % 1;
      const sy = Math.round(52 - u * 26);
      const sx = Math.round(lx + 4 + i * 8 + Math.sin(u * Math.PI * 2 + i) * 6);
      if (sy > 16 && sx > 16 && sx < 90) {
        out[sy * S + sx] = flame[4];
        if (u < 0.6) out[sy * S + sx + 1] = flame[3];
      }
    }
  }

  return function(frame = 0) {
    out.set(staticOut);
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    // Advancing red heat front sweeping smoothly left->right along copper rod!
    const heatFront = 22 + (t / 47) * 98;

    for (let y = 53; y <= 63; y++) {
      const ny = (y - 58) / 5.0;
      const row = y * S;
      for (let x = 19; x <= 121; x++) {
        if (!rodMask[row + x]) continue;
        // Glowing red conduction wave radiating from heated left tip
        const dFront = x - heatFront;
        const glow = clamp((heatFront - x + 16) / 34, 0, 1);
        const pulseBand = Math.exp(-(dFront * dFront) / 140) * 0.65;
        const hAmt = clamp(glow * 0.52 + pulseBand + (x < 34 ? 0.58 : 0), 0, 1);
        if (hAmt > 0.22 && ((x + y) & 1) === 0 || hAmt > 0.44) {
          const nz = Math.sqrt(Math.max(0, 1 - ny * ny));
          const hv = clamp(hAmt * 0.62 + nz * 0.28 - ny * 0.14, 0, 1);
          out[row + x] = pick(redHeat, hv, x, y, 0.30);
        }
      }
    }

    // Flame dances around left end of heated rod
    drawFlame(ph, t);

    // 4 wax beads react in sequence left-to-right (droop, wobble, dip downward cleanly!)
    for (let i = 0; i < 4; i++) {
      const bx = waxX[i];
      const arrival = bx - heatFront;
      let droop = 0, sway = 0, glowH = 0;
      if (arrival < 18 && arrival > -55) {
        const u = clamp((18 - arrival) / 50, 0, 1);
        // Quick wobble + satisfying gentle drop-stretch then soft reset
        droop = Math.sin(u * Math.PI) * (10 + (3 - i) * 1.4);
        sway = Math.sin(u * Math.PI * 5) * (1 - u) * 3.0;
        glowH = Math.sin(u * Math.PI);
      }
      drawWaxBall(bx, 68, droop, sway, glowH);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return heat_conduction_wax_rod_hi;
},
function(){
const street_chestnut_roaster_hi = (() => {
  // 焼き栗鍋を混ぜる冬の屋台おじさん　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Herringbone tweed slate flat cap (hunting cap)
  const cap = [
    hex("#1c2030"), hex("#2c334a"), hex("#414c69"), hex("#5a688a"),
    hex("#7b89ad"), hex("#a4b2d1")
  ];
  // Warm rosy winter skin ramp
  const skin = [
    hex("#8a4636"), hex("#b3624b"), hex("#d98566"), hex("#f0ab86"),
    hex("#fad0b2"), hex("#ffe8d6")
  ];
  const blush = [hex("#c7534a"), hex("#e6776a"), hex("#f7a494")];
  // Cozy chunky knit crimson scarf ramp
  const scarf = [
    hex("#420f17"), hex("#6b1620"), hex("#99212a"), hex("#c73234"),
    hex("#ea5246"), hex("#f9856b")
  ];
  // Navy wool winter coat / dark apron
  const coat = [
    hex("#141522"), hex("#212338"), hex("#323652"), hex("#484e70"), hex("#676f94")
  ];
  // Warm timber street cart counter
  const wood = [
    hex("#2d160e"), hex("#4d2716"), hex("#713b20"), hex("#97552d"),
    hex("#bb743f"), hex("#dc9759")
  ];
  // Heavy hammered cast-iron roasting pan
  const pan = [
    hex("#121017"), hex("#201c28"), hex("#312c3c"), hex("#464054"),
    hex("#605970"), hex("#847d96")
  ];
  // Glossy roasted chestnuts ramp
  const nut = [
    hex("#28110c"), hex("#4c1e12"), hex("#763018"), hex("#a44b20"),
    hex("#cc6e2d"), hex("#ec9b4b"), hex("#ffd17c")
  ];
  const steamC = [hex("#aeb6cc"), hex("#d2d9e8"), hex("#eef2fa"), hex("#ffffff")];
  const inkD = hex("#181216");
  const inkM = hex("#322224");
  const inkL = hex("#584a54");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.36);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Layer helper for static/base body + dynamic head/spatula/chestnuts/steam
  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, col) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    baseBuf[y * S + x] = col;
    occ[y * S + x] = 1;
  }

  // 1) Weathered wooden street-cart counter slab across bottom (y=114..143, x=20..124)
  for (let y = 114; y <= 143; y++) {
    for (let x = 20; x <= 128; x++) {
      const grain = snoise(x * 0.08, y * 0.55);
      const isTopLip = y <= 122;
      const isPlankGap = y === 123 || y === 134;
      let v = isTopLip ? 0.62 + (grain - 0.5) * 0.24 - ((y - 114) / 8) * 0.16
                       : 0.38 + (grain - 0.5) * 0.22 - ((y - 122) / 22) * 0.18;
      if (isPlankGap) v = 0.08;
      if (x < 24 || x > 124) v -= 0.14;
      put(x, y, pick(wood, v, x, y, 0.34));
    }
  }

  // 2) Vendor torso & chunky knit coat/shoulders (x=25..85, y=68..114)
  for (let y = 68; y <= 114; y++) {
    const hw = 27 + Math.sin(((y - 68) / 46) * Math.PI * 0.6) * 5;
    for (let x = Math.round(54 - hw); x <= Math.round(54 + hw); x++) {
      const nx = (x - 54) / hw;
      const knit = snoise(x * 0.35, y * 0.35);
      let v = 0.42 - Math.abs(nx + 0.15) * 0.36 + (knit - 0.5) * 0.16;
      // Warm orange-amber bounce glow reflecting off right shoulder from hot roasting pan!
      if (x > 64 && y > 82) v += 0.18;
      put(x, y, pick(coat, v, x, y, 0.34));
    }
  }

  // Thick cozy ribbed crimson knit scarf wrapped around neck + fluttering end tail on left!
  for (let y = 66; y <= 83; y++) {
    const curve = Math.sin(((y - 66) / 17) * Math.PI) * 3;
    for (let x = 28 - Math.round(curve); x <= 82; x++) {
      const rib = Math.sin((x + y * 0.3) * 1.1) * 0.16;
      const weave = ((x + y) & 1) ? 0.05 : -0.04;
      let v = 0.58 + rib + weave - ((y - 66) / 18) * 0.22;
      if (y === 66 || y === 83) v -= 0.16;
      if (Math.abs(x - 55) < 12 && y > 74) v += 0.12;
      put(x, y, pick(scarf, v, x, y, 0.34));
    }
  }
  // Trailing scarf tail hanging down left chest with fringe tassels
  for (let y = 80; y <= 104; y++) {
    const t = (y - 80) / 24;
    const lx = 26 - Math.round(t * 2);
    const rx = 40 - Math.round(t * 1);
    for (let x = lx; x <= rx; x++) {
      if (y >= 100 && (x % 3 === 1)) continue; // fringe!
      const rib = Math.sin((y + x * 0.2) * 1.0) * 0.14;
      put(x, y, pick(scarf, 0.54 + rib - t * 0.16, x, y, 0.34));
    }
  }

  // 3) Vendor charming warm face + herringbone tweed flat cap (hunting cap)
  for (let y = 39; y <= 71; y++) {
    for (let x = 35; x <= 79; x++) {
      const dx = (x - 56) / 19.5;
      const dy = (y - 56) / 16.5;
      if (dx * dx + dy * dy > 1.0) continue;
      const fine = hash2(x, y);
      let v = 0.56 + (1 - Math.hypot(dx + 0.18, dy + 0.20)) * 0.30 + (fine - 0.5) * 0.06;
      // Soft beard/stubble shadow around jaw & chin
      if (y > 60) v -= 0.18 * ((y - 60) / 11);
      // Warm rosy winter cheeks!
      const dCheekL = Math.hypot((x - 45) / 5.5, (y - 59) / 3.8);
      const dCheekR = Math.hypot((x - 67) / 5.5, (y - 59) / 3.8);
      if (dCheekL < 1.0 || dCheekR < 1.0) {
        put(x, y, pick(blush, 0.55 + (1 - Math.min(dCheekL, dCheekR)) * 0.35, x, y, 0.32));
        continue;
      }
      // Cute bulbous warm nose
      const dNose = Math.hypot((x - 56) / 4.2, (y - 57) / 3.2);
      if (dNose < 1.0) v += 0.16 * (1 - dNose);
      put(x, y, pick(skin, v, x, y, 0.30));
    }
  }
  // Happy squinting eyes, warm eyebrows, and cozy mustache/smile
  const eyes = [[48, 53], [64, 53]];
  for (let i = 0; i < 2; i++) {
    const [ex, ey] = eyes[i];
    put(ex - 1, ey, inkD); put(ex, ey - 1, inkD); put(ex + 1, ey, inkD);
    put(ex - 1, ey + 1, inkD); put(ex, ey, inkD); put(ex + 1, ey + 1, inkD);
    // Bushy tweed-grey brows
    for (let ox = -3; ox <= 3; ox++) put(ex + ox, ey - 4 + (Math.abs(ox) === 3 ? 1 : 0), cap[3]);
  }
  // Warm cheerful mustache & gentle smile
  for (let ox = -7; ox <= 7; ox++) {
    const arch = Math.abs(ox) < 2 ? 0 : Math.floor(Math.abs(ox) / 3);
    put(56 + ox, 63 + arch, cap[3]);
    put(56 + ox, 64 + arch, cap[1]);
  }
  // Textured slate-blue herringbone tweed flat cap (hunting cap) with curved visor peeking forward!
  for (let y = 24; y <= 49; y++) {
    for (let x = 31; x <= 87; x++) {
      const dx = (x - 57) / 27;
      const dy = (y - 38) / 13.5;
      const inDome = (dx * dx + dy * dy <= 1.0) && y <= 44;
      const inBrim = (y >= 39 && y <= 48 && x >= 44 && x <= 87 && Math.hypot((x - 67) / 20, (y - 43) / 5.5) <= 1.0);
      if (!inDome && !inBrim) continue;
      // Herringbone diagonal weave!
      const hb = (((x + y * (x % 6 < 3 ? 1 : -1)) & 3) === 0) ? 0.14 : -0.05;
      let v = 0.44 + (1 - Math.hypot(dx + 0.15, dy + 0.25)) * 0.36 + hb;
      if (inBrim && !inDome) v = 0.28 + (1 - Math.abs((x - 66) / 22)) * 0.22 + hb * 0.6;
      if (y === 43 && x >= 42 && x <= 81) v -= 0.18; // stitched crown seam
      put(x, y, pick(cap, v, x, y, 0.36));
    }
  }

  // 4) Large shallow hammered cast-iron roasting pan brimming with roasted chestnuts! (cx=100, cy=105)
  const pxC = 100, pyC = 106, prX = 43, prY = 23;
  // Outer thick cast-iron pan skirt & rim
  for (let y = 84; y <= 135; y++) {
    for (let x = 55; x <= 145; x++) {
      const dx = (x - pxC) / prX;
      const dy = (y - pyC) / prY;
      const dTop = Math.hypot(dx, dy);
      const dySkirt = (y - (pyC + 9)) / prY;
      const dSkirt = Math.hypot(dx, dySkirt);
      const ham = snoise(x * 0.45, y * 0.45);
      if (dTop <= 1.0) {
        // Dark interior soot & ember floor
        let v = dTop > 0.87 ? 0.62 - dy * 0.28 + (ham - 0.5) * 0.18 : 0.12 + (ham - 0.5) * 0.08;
        if (dTop > 0.94) v = 0.28;
        put(x, y, pick(pan, v, x, y, 0.32));
      } else if (dy > 0.05 && dSkirt <= 1.02) {
        // Rounded hammered iron outer wall with subtle warm ember glow at base
        let v = 0.26 + (1 - Math.abs(dx + 0.15)) * 0.22 - ((y - pyC) / 30) * 0.16 + (ham - 0.5) * 0.14;
        if (dSkirt > 0.95) v -= 0.14;
        put(x, y, pick(pan, v, x, y, 0.32));
      }
    }
  }
  // Heap of glossy plump roasted chestnuts inside the iron pan!
  const nuts = [
    [76,102],[86,98],[96,95],[108,96],[119,99],[126,105],
    [72,108],[82,106],[92,103],[103,102],[113,104],[122,110],
    [80,113],[91,111],[101,110],[112,112],[100,116],[89,117]
  ];
  for (let i = 0; i < nuts.length; i++) {
    const [nx0, ny0] = nuts[i];
    const r = 7.2 + (i % 3) * 0.8;
    for (let oy = -Math.ceil(r + 1); oy <= Math.ceil(r + 1); oy++) {
      for (let ox = -Math.ceil(r + 1); ox <= Math.ceil(r + 1); ox++) {
        const d = Math.hypot(ox / (r * 1.1), oy / (r * 0.82));
        if (d > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        let v = 0.28 + 0.58 * nz - 0.20 * (ox / r) - 0.26 * (oy / r);
        // Glossy roasted crack notch revealing warm golden inner flesh!
        if (Math.abs(ox + oy * 0.4) < 1.2 && oy > -2 && oy < 3 && (i % 2 === 0)) v = 0.88;
        put(nx0 + ox, ny0 + oy, pick(nut, v, nx0 + ox, ny0 + oy, 0.30));
      }
    }
  }

  // Selective crisp outline around static scene
  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { staticOut[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        staticOut[i] = y > 116 ? inkD : y < 44 ? inkL : inkM;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!staticOut[i] && y > 125 && occ[i - S] && !occ[i + S]) staticOut[i] = inkD;
    }
  }

  // Dynamic wooden spatula stirring the roasted chestnuts!
  function drawSpatula(ang, offX, offY) {
    // Anchor hand holding spatula near vendor right hand (62, 89)
    const hx = Math.round(52 + offX * 0.45), hy = Math.round(88 + offY * 0.35);
    const tx = Math.round(88 + offX), ty = Math.round(106 + offY);
    const steps = 40;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const sx = hx + (tx - hx) * t;
      const sy = hy + (ty - hy) * t;
      const hw = t > 0.72 ? 4.2 : 2.1;
      for (let oy = -Math.ceil(hw + 1); oy <= Math.ceil(hw + 1); oy++) {
        for (let ox = -Math.ceil(hw + 1); ox <= Math.ceil(hw + 1); ox++) {
          const d = Math.hypot(ox, oy);
          if (d > hw + 1.0) continue;
          const px = Math.round(sx + ox), py = Math.round(sy + oy);
          if (d > hw) { out[py * S + px] = inkD; continue; }
          out[py * S + px] = pick(wood, t > 0.72 ? 0.58 - oy * 0.08 : 0.72 - d * 0.14, px, py, 0.25);
        }
      }
    }
    // Cozy gloved/warm vendor hand clasping spatula handle
    for (let oy = -6; oy <= 6; oy++) for (let ox = -6; ox <= 6; ox++) {
      const d = Math.hypot(ox, oy);
      if (d <= 6.2) out[(hy + oy) * S + (hx + ox)] = d > 5.0 ? inkD : pick(skin, 0.52 + (1 - d / 6) * 0.32 - oy * 0.04, hx + ox, hy + oy, 0.28);
    }
  }

  // Graceful curling opaque winter steam ribbons rising warmly from roasted chestnuts!
  function drawSteamRibbon(baseX, baseY, height, phase, drift) {
    const steps = Math.floor(height);
    for (let s = 0; s <= steps; s++) {
      const f = s / steps; // 0 bottom .. 1 top tip
      const fade = Math.sin(f * Math.PI);
      if (fade < 0.14) continue;
      const w = 1.6 + fade * 4.2;
      const cx = baseX + Math.sin(f * Math.PI * 2.2 + phase) * 6.5 + f * drift;
      const cy = baseY - s;
      const lim = Math.ceil(w + 1);
      for (let ox = -lim; ox <= lim; ox++) {
        const px = Math.round(cx + ox), py = Math.round(cy);
        if (px < 10 || px >= S - 10 || py < 16 || py >= S - 10) continue;
        const d = Math.abs(ox) / w;
        if (d > 1.0) continue;
        if (d > 0.78 && ox > 0) out[py * S + px] = steamC[0];
        else if (d < 0.45 && fade > 0.45) out[py * S + px] = steamC[3];
        else out[py * S + px] = pick(steamC, 0.45 + fade * 0.42 - d * 0.28, px, py, 0.24);
      }
    }
  }

  return function(frame = 0) {
    out.set(staticOut);
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;

    // Gentle stirring arc of wooden spatula + chestnut glint sparkle
    const stirX = Math.sin(ph) * 9.5;
    const stirY = Math.cos(ph) * 4.0;
    drawSpatula(Math.sin(ph) * 0.2, stirX, stirY);

    // Three curling white winter steam ribbons rising gracefully on right side!
    for (let s = 0; s < 3; s++) {
      const u = ((t / 48) + s * 0.333) % 1;
      const lift = u * 18;
      const baseY = Math.round(92 - lift);
      const baseX = Math.round(98 + s * 13);
      const h = 34 + Math.sin(u * Math.PI) * 14;
      drawSteamRibbon(baseX, baseY, h, ph * 2 + s * 2.1, (s - 1) * 5);
    }

    // Golden warm roasted aroma glints rising near chestnut pile
    for (let g = 0; g < 3; g++) {
      const u = ((t / 24) + g * 0.33) % 1;
      if (u < 0.72) {
        const gx = Math.round(84 + g * 18 + Math.sin(ph * 2 + g) * 4);
        const gy = Math.round(94 - u * 26);
        out[gy * S + gx] = nut[6];
        if (u < 0.4) { out[gy * S + gx - 1] = nut[5]; out[gy * S + gx + 1] = nut[5]; }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_chestnut_roaster_hi;
},
function(){
const tin_acrobat_wheel_toy_hi = (() => {
  // 鉄輪の中で回るブリキの曲芸車　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Glossy painted crimson tinplate gear ring ramp
  const redTin = [
    hex("#380a14"), hex("#631420"), hex("#911e27"), hex("#bd2c2f"),
    hex("#e04538"), hex("#f66c4f"), hex("#ff9e78"), hex("#ffd4bc")
  ];
  // Inner machined brass track rail
  const brass = [
    hex("#3a2011"), hex("#6b3c17"), hex("#9e5d1e"), hex("#cc8329"),
    hex("#edb043"), hex("#fbd46d"), hex("#fff1b8")
  ];
  // Vintage yellow enameled tin toy car
  const yellowCar = [
    hex("#59300a"), hex("#8c5210"), hex("#bd7916"), hex("#e3a320"),
    hex("#f8ca36"), hex("#ffe666"), hex("#fff6b3"), hex("#ffffff")
  ];
  // Pale cyan car glazing
  const glass = [hex("#386578"), hex("#6ca5b8"), hex("#a8dce8"), hex("#e6f9ff")];
  // Dark rubber toy tires & hubcaps
  const tire = [hex("#16141e"), hex("#272433"), hex("#3c384e"), hex("#5a5670")];
  const chrome = [hex("#5e6478"), hex("#98a0b8"), hex("#d0d7e8"), hex("#ffffff")];
  const inkD = hex("#220e12");
  const inkM = hex("#45181c");
  const inkL = hex("#7a2d28");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.36);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  const cx = 82, cy = 82;
  const rInnerBrass = 42;
  const rBrassOuter = 47;
  const rRingOuter = 59;
  const rToothOuter = 66;
  const numTeeth = 14;

  // Precompute rotating tin gear ring pixel map around center (cx, cy)
  // Radius 66 -> diameter 132px (~80.5% occupancy, safe 16px margin on all edges!)
  const ringTex = new Uint8Array(S * S); // 0 empty, 1 red tin, 2 brass inner, 3 outline, 4 rivet

  // Precompute annular polar LUT (only ring pixels) + 24 fast quantized angles (~14ms init, <0.3ms/frame!)
  const ringPixels = [];
  for (let y = 14; y <= 150; y++) {
    const dy = y - cy;
    for (let x = 14; x <= 150; x++) {
      const dx = x - cx;
      const r = Math.hypot(dx, dy);
      if (r < rInnerBrass - 1.5 || r > rToothOuter + 1.5) continue;
      ringPixels.push({
        idx: y * S + x,
        dy, r,
        ang: Math.atan2(dy, dx),
        light: 0.56 - (dx / rToothOuter) * 0.20 - (dy / rToothOuter) * 0.26,
        dith: (bayer[y & 3][x & 3] / 16 - 0.5),
        // Fixed micro enamel grain gives crisp painted tin feel without slow per-angle snoise
        grain: (hash2(x, y) - 0.5) * 0.08
      });
    }
  }
  const maxLen = ringPixels.length;
  const ringCache = new Array(24);
  const redMax = redTin.length - 1;
  const brassMax = brass.length - 1;
  const pitchInv = numTeeth / (Math.PI * 2);
  const cellArc = (Math.PI * 2) / numTeeth;
  for (let f = 0; f < 24; f++) {
    const rotAng = -(f / 24) * cellArc;
    const tmpIdx = new Int32Array(maxLen);
    const tmpCol = new Uint32Array(maxLen);
    let cnt = 0;
    for (let k = 0; k < maxLen; k++) {
      const p = ringPixels[k];
      const rel = p.ang - rotAng;
      const toothWave = Math.cos(rel * numTeeth);
      const rMax = rRingOuter + (toothWave > 0.25 ? 7.0 : toothWave > -0.15 ? (toothWave + 0.15) * 17.5 : 0);
      if (p.r > rMax + 1.4 || p.r < rInnerBrass - 1.4) continue;
      let col;
      if (p.r > rMax || p.r < rInnerBrass) {
        col = (p.dy > 10) ? inkD : (p.dy < -25 ? inkL : inkM);
      } else if (p.r < rBrassOuter) {
        const bn = (p.r - rInnerBrass) / (rBrassOuter - rInnerBrass);
        let bv = p.light + Math.sin(bn * Math.PI) * 0.28 + toothWave * 0.04;
        if (bn > 0.85) bv -= 0.22;
        col = brass[clamp((bv * brassMax + p.dith * 0.30) | 0, 0, brassMax)];
      } else {
        const rn = (p.r - rBrassOuter) / (rRingOuter - rBrassOuter);
        let rv = p.light + p.grain + Math.sin(rel * 28) * 0.03;
        if (rn < 0.15) rv -= 0.16;
        else if (rn > 0.28 && rn < 0.72) rv += 0.14;
        if (p.r > rRingOuter) rv += toothWave > 0.6 ? 0.08 : -0.08;
        const rAng = rel * pitchInv;
        const fracR = rAng - Math.floor(rAng);
        const dxR = (fracR - 0.5) * p.r * cellArc;
        const dyR = p.r - 53.0;
        const rDistSq = dxR * dxR + dyR * dyR;
        if (rDistSq < 4.84) {
          col = rDistSq < 1.21 ? chrome[3] : chrome[clamp(((0.45 - Math.sqrt(rDistSq) * 0.136) * 3 + p.dith * 0.2) | 0, 0, 3)];
        } else {
          col = redTin[clamp((rv * redMax + p.dith * 0.32) | 0, 0, redMax)];
        }
      }
      tmpIdx[cnt] = p.idx;
      tmpCol[cnt] = col;
      cnt++;
    }
    ringCache[f] = { idx: tmpIdx.subarray(0, cnt), col: tmpCol.subarray(0, cnt) };
  }

  function renderRingFrame(fIdx) {
    const c = ringCache[fIdx % 24];
    const idxs = c.idx, cols = c.col;
    for (let i = 0; i < idxs.length; i++) out[idxs[i]] = cols[i];
  }

  // Cute vintage yellow tin toy car riding inside the lower inner brass rail!
  function drawToyCar(bx, by, bounceY, wheelSpin, ph) {
    const cxC = Math.round(bx), cyC = Math.round(by + bounceY);
    // Tiny headlight cream-yellow glow cone ahead of right nose
    for (let ox = 20; ox <= 29; ox++) {
      const spread = 1 + (ox - 20) * 0.45;
      for (let oy = -Math.round(spread); oy <= Math.round(spread); oy++) {
        const px = cxC + ox, py = cyC - 2 + oy;
        if (((px + py) & 1) === 0) out[py * S + px] = yellowCar[6];
      }
    }
    // Exhaust puff bouncing softly behind tailpipe
    const puffOff = (Math.floor(ph * 3) % 3) * 3;
    const exX = cxC - 22 - puffOff, exY = cyC + 2 - (puffOff >> 1);
    for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
      if (Math.hypot(ox, oy) <= 2.1 - puffOff * 0.15) out[(exY + oy) * S + (exX + ox)] = chrome[2];
    }

    // Car body silhouette helper: rounded lower sedan hull + cute dome cabin + bumpers
    const carOcc = new Uint8Array(48 * 34);
    const carCol = new Uint32Array(48 * 34);
    function cPut(lx, ly, col) {
      if (lx < 0 || lx >= 48 || ly < 0 || ly >= 34) return;
      carOcc[ly * 48 + lx] = 1;
      carCol[ly * 48 + lx] = col;
    }

    // Rounded cabin roof dome (centered lx=21, ly=11)
    for (let ly = 4; ly <= 17; ly++) {
      for (let lx = 10; lx <= 33; lx++) {
        const d = Math.hypot((lx - 21.5) / 11.5, (ly - 15) / 10.5);
        if (d > 1.0) continue;
        // Glazing cutout
        const inWin = (ly >= 8 && ly <= 14 && lx >= 13 && lx <= 30 && Math.abs(lx - 21) > 1);
        if (inWin) {
          const streak = (lx + ly * 0.8) % 8 < 2 ? 0.95 : 0.45 + (1 - (ly - 8) / 8) * 0.3;
          cPut(lx, ly, pick(glass, streak, lx, ly, 0.2));
        } else {
          const v = 0.56 + (1 - d) * 0.32 - (ly - 4) * 0.025;
          cPut(lx, ly, pick(yellowCar, v, lx, ly, 0.28));
        }
      }
    }
    // Lower vintage fendered body shell (lx=4..43, ly=14..26)
    for (let ly = 14; ly <= 26; ly++) {
      for (let lx = 4; lx <= 43; lx++) {
        // Taper nose & trunk smoothly
        if (ly === 14 && (lx < 6 || lx > 40)) continue;
        if (ly === 26 && (lx < 6 || lx > 41)) continue;
        const vBase = 0.62 - ((ly - 14) / 13) * 0.32 + (lx < 10 || lx > 37 ? -0.10 : 0);
        let col = pick(yellowCar, vBase, lx, ly, 0.30);
        // Classic bright crimson racing pinstripe across lower side door!
        if (ly === 20 || ly === 21) col = pick(redTin, ly === 20 ? 0.72 : 0.45, lx, ly, 0.2);
        // Curved glossy fender highlight
        if (ly === 15 && lx >= 10 && lx <= 36) col = yellowCar[6];
        // Chrome front/rear bumpers & headlight lens
        if ((lx <= 6 || lx >= 41) && ly >= 22 && ly <= 25) col = chrome[ly === 22 ? 3 : 1];
        if (lx >= 41 && ly >= 16 && ly <= 19) col = yellowCar[7];
        cPut(lx, ly, col);
      }
    }

    // Stamp car outline + body onto main output
    const ox0 = cxC - 24, oy0 = cyC - 22;
    for (let ly = 1; ly < 33; ly++) {
      for (let lx = 1; lx < 47; lx++) {
        const ci = ly * 48 + lx;
        if (carOcc[ci]) { out[(oy0 + ly) * S + (ox0 + lx)] = carCol[ci]; continue; }
        if (carOcc[ci - 1] || carOcc[ci + 1] || carOcc[ci - 48] || carOcc[ci + 48]) {
          out[(oy0 + ly) * S + (ox0 + lx)] = inkD;
        }
      }
    }

    // Spinning cute rubber toy wheels with bright spinning chrome hubcaps
    const wheels = [[ox0 + 13, oy0 + 26], [ox0 + 35, oy0 + 26]];
    for (let i = 0; i < 2; i++) {
      const [wx, wy] = wheels[i];
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.2) continue;
        if (d > 5.0) out[(wy + dy) * S + (wx + dx)] = inkD;
        else if (d < 2.6) {
          const ang = Math.atan2(dy, dx) - wheelSpin;
          out[(wy + dy) * S + (wx + dx)] = Math.cos(ang * 2) > 0.2 ? chrome[3] : chrome[1];
        } else {
          out[(wy + dy) * S + (wx + dx)] = pick(tire, 0.35 - dy * 0.08, wx + dx, wy + dy, 0.25);
        }
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    // Rotate seamlessly 2 exact tooth pitches across 48 frames using cached ring layers!
    renderRingFrame(t);

    // Subtle speed motion arcs hugging inner track rail behind speeding car!
    for (let k = 0; k < 2; k++) {
      const a0 = Math.PI * 0.62 + k * 0.08;
      for (let s = 0; s < 8; s++) {
        const a = a0 + s * 0.045;
        const rr = 35 + k * 4;
        const px = Math.round(cx + Math.cos(a) * rr);
        const py = Math.round(cy + Math.sin(a) * rr);
        if ((s + Math.floor(t / 2)) % 3 !== 0) out[py * S + px] = yellowCar[6];
      }
    }

    // Little yellow tin car bounces vigorously while racing along bottom inner brass track
    const sway = Math.sin(ph * 2) * 3.5;
    const bounce = Math.abs(Math.sin(ph * 4)) * -2.6;
    drawToyCar(cx + sway, cy + 32, bounce, ph * 8, ph);

    // Crisp gleam twinkle on upper-left red tin shoulder
    if (Math.sin(ph * 2) > 0.5) {
      const sx = 43, sy = 44;
      for (let m = -3; m <= 3; m++) {
        out[sy * S + sx + m] = Math.abs(m) <= 1 ? chrome[3] : redTin[7];
        out[(sy + m) * S + sx] = Math.abs(m) <= 1 ? chrome[3] : redTin[7];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_acrobat_wheel_toy_hi;
},
function(){
const woven_coaster_stack_hi = (() => {
  // 色違いが重なる布編みコースター　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Three tactile spiral-braided cotton rope palettes!
  const blueRope = [
    hex("#131d3d"), hex("#1d3163"), hex("#27498c"), hex("#3867b5"),
    hex("#558ad6"), hex("#7eb0ec"), hex("#b2d3f7"), hex("#e3f0ff")
  ];
  const creamRope = [
    hex("#4d3f32"), hex("#6f5c49"), hex("#968068"), hex("#baa488"),
    hex("#d7c5a9"), hex("#ecdfc8"), hex("#f8f1e3"), hex("#fffdf6")
  ];
  const redRope = [
    hex("#3e0e18"), hex("#681724"), hex("#96232e"), hex("#c23539"),
    hex("#e2554e"), hex("#f48573"), hex("#fbb8a4"), hex("#ffe5dc")
  ];
  const stitchC = hex("#fff9ea");
  const inkD = hex("#1b1318");
  const inkM = hex("#36262a");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.36);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Pre-render each plump spiral-stitched cotton rope coaster into a sprite buffer for ultra-fast animation!
  function buildCoaster(ramp, rx, ry, thick, seed, stitchCol) {
    const pad = 6;
    const w = Math.ceil(rx * 2 + pad * 2);
    const h = Math.ceil(ry * 2 + thick + pad * 2);
    const buf = new Uint32Array(w * h);
    const occ = new Uint8Array(w * h);
    const cx = w * 0.5, cy = pad + ry;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = (x - cx) / rx;
        const dyTop = (y - cy) / ry;
        const dTop = Math.hypot(dx, dyTop);
        const dyBot = (y - (cy + thick)) / ry;
        const dBot = Math.hypot(dx, dyBot);

        // Spiral cotton cord texture math
        const cotton = (hash2(x + seed, y) - 0.5) * 0.08 + (snoise(x * 0.65, y * 0.65) - 0.5) * 0.14;

        if (dTop <= 1.0) {
          // Flat top spiral coiled rope surface!
          const ang = Math.atan2(dyTop, dx);
          // Archimedes spiral coil coordinate (~6.5 plump turns)
          const spiral = dTop * 6.5 - ang / (Math.PI * 2);
          const frac = spiral - Math.floor(spiral); // 0..1 across rope width
          const coilBump = Math.sin(frac * Math.PI); // round tubular cross-section!
          // Diagonal twisted fiber strand twist inside each cotton cord
          const twist = Math.sin((ang * dTop * 26) + frac * 3.8 + seed) * 0.12;
          // Deep crevice shadow between neighboring rope coils
          const seam = Math.min(frac, 1 - frac);
          let v = 0.24 + coilBump * 0.52 + twist + cotton - dx * 0.12 - dyTop * 0.14;
          if (seam < 0.12) v = 0.08 + seam * 1.4;
          // Subtle soft fuzzy radial cotton zig-zag stitching holding coils together!
          const rayAng = ((ang + Math.PI) / (Math.PI * 2)) * 8;
          const rayDist = Math.abs(rayAng - Math.round(rayAng));
          const isStitch = (rayDist < 0.05 && dTop > 0.14 && dTop < 0.94 && seam < 0.22);
          if (isStitch) {
            buf[y * w + x] = stitchCol;
          } else {
            buf[y * w + x] = pick(ramp, v, x, y, 0.34);
          }
          occ[y * w + x] = 1;
        } else if (y > cy && dBot <= 1.0) {
          // Thick stacked rounded cotton rope sidewall (2 plump stacked cord courses!)
          const wallY = (y - (cy + ry * Math.sqrt(Math.max(0, 1 - dx * dx)))) / thick;
          const sideFrac = (wallY * 2.0);
          const sf = sideFrac - Math.floor(sideFrac);
          const bump = Math.sin(clamp(wallY, 0, 1) * Math.PI * 2) * 0.15 + Math.sin(clamp(sf, 0, 1) * Math.PI) * 0.34;
          const twist = Math.sin(dx * 22 + wallY * 9 + seed) * 0.10;
          let v = 0.22 + bump + twist + cotton - Math.abs(dx + 0.18) * 0.28;
          if (sf < 0.12 || Math.abs(wallY - 0.5) < 0.08) v -= 0.18;
          buf[y * w + x] = pick(ramp, v, x, y, 0.34);
          occ[y * w + x] = 1;
        }
      }
    }

    // Selective crisp outline around each coaster sprite
    const outBuf = new Uint32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (occ[i]) { outBuf[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - w] || occ[i + w]) {
          outBuf[i] = y > cy + ry * 0.3 ? inkD : inkM;
        }
      }
    }
    return { w, h, buf: outBuf, occ };
  }

  // Build static bottom cobalt-blue coaster, middle ecru/cream coaster, and floating crimson-red coaster!
  const cBlue = buildCoaster(blueRope, 48, 25, 13, 17, hex("#a8cef5"));
  const cCream = buildCoaster(creamRope, 48, 25, 13, 41, hex("#826f5a"));
  const cRed = buildCoaster(redRope, 48, 25, 13, 73, stitchC);

  function stampSprite(sp, cx, cy, shadowMode, shadowShiftY) {
    const ox = Math.round(cx - sp.w * 0.5);
    const oy = Math.round(cy - sp.h * 0.5);
    for (let y = 0; y < sp.h; y++) {
      const py = oy + y;
      if (py < 6 || py >= S - 6) continue;
      for (let x = 0; x < sp.w; x++) {
        const px = ox + x;
        if (px < 6 || px >= S - 6) continue;
        const c = sp.buf[y * sp.w + x];
        if (!c) continue;
        if (shadowMode) {
          // Cast crisp dark tinted contact shadow strictly onto coaster pixels beneath!
          if (out[py * S + px] && ((px + py) & 1) === 0) out[py * S + px] = creamRope[1];
        } else {
          out[py * S + px] = c;
        }
      }
    }
  }

  // Pre-build static lower two coasters (staggered playfully like 16bit ref!)
  const staticOut = new Uint32Array(S * S);
  const blueX = 83, blueY = 116;
  const creamX = 76, creamY = 89;

  // Render blue then cream + subtle blue contact shadow onto staticOut
  function initStatic() {
    out.fill(0);
    stampSprite(cBlue, blueX, blueY, false, 0);
    // Contact shadow of middle cream coaster onto bottom blue coaster
    const ox = Math.round(creamX - cCream.w * 0.5);
    const oy = Math.round(creamY + 11 - cCream.h * 0.5);
    for (let y = 0; y < cCream.h; y++) {
      const py = oy + y;
      for (let x = 0; x < cCream.w; x++) {
        const px = ox + x;
        if (cCream.occ[y * cCream.w + x] && out[py * S + px]) {
          out[py * S + px] = blueRope[0];
        }
      }
    }
    stampSprite(cCream, creamX, creamY, false, 0);
    staticOut.set(out);
  }
  initStatic();

  return function(frame = 0) {
    out.set(staticOut);
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;
    // Top crimson coaster floats buoyantly up & down (~10px bob + subtle horizontal sway!)
    const hover = Math.sin(ph) * 5.2 + 5.2; // 0..10.4 px lift
    const swayX = Math.sin(ph * 0.5) * 1.5;
    const redX = 87 + swayX;
    const redY = 58 - hover;

    // Subtle soft shadow projected onto middle cream coaster shrinks/softens as red rises!
    const shScale = 0.88 - hover * 0.015;
    for (let y = 60; y <= 102; y++) {
      for (let x = 35; x <= 125; x++) {
        if (!out[y * S + x]) continue;
        const d = Math.hypot((x - redX) / (44 * shScale), (y - 79) / (21 * shScale));
        if (d < 1.0 && ((x + y) & 1) === 0) out[y * S + x] = hover > 6.5 ? creamRope[2] : creamRope[1];
      }
    }

    // Floating top crimson-red cotton coaster
    stampSprite(cRed, redX, redY, false, 0);

    // Subtle crisp sparkle dot peeking off upper-right cotton rim at top of float
    if (hover > 7.5) {
      const sx = Math.round(redX + 34), sy = Math.round(redY - 12);
      for (let m = -2; m <= 2; m++) {
        out[sy * S + sx + m] = stitchC;
        out[(sy + m) * S + sx] = stitchC;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return woven_coaster_stack_hi;
},
function(){
const spinning_top_arena_hi = (() => {
  // 木製対戦皿のコマ対決　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Rich turned hardwood wooden battling dish ramp (walnut/oak)
  const wood = [
    hex("#24110b"), hex("#3e1f11"), hex("#5d3118"), hex("#7f4722"),
    hex("#a2612d"), hex("#c4803c"), hex("#df9f52"), hex("#f2bf74"), hex("#fde0a6")
  ];
  // Glossy lacquered royal-blue battling top
  const blueTop = [
    hex("#112147"), hex("#1a3875"), hex("#2656ab"), hex("#3a7bd9"),
    hex("#60a5f5"), hex("#96cbff"), hex("#d4edff"), hex("#ffffff")
  ];
  // Glossy lacquered fiery-red battling top
  const redTop = [
    hex("#3e0c14"), hex("#6b1620"), hex("#9e2228"), hex("#cf3634"),
    hex("#f25a48"), hex("#ff906f"), hex("#ffcca8"), hex("#ffffff")
  ];
  // Steel/brass axle stems & clash sparks
  const metal = [hex("#383d4f"), hex("#69718a"), hex("#a4adc4"), hex("#dce3f0"), hex("#ffffff")];
  const gold = [hex("#6b3c14"), hex("#b5731c"), hex("#f0b536"), hex("#ffe26e"), hex("#fff9cc")];
  const sparkC = [hex("#ff9234"), hex("#ffd447"), hex("#fff8c4"), hex("#ffffff")];
  const inkD = hex("#20100d");
  const inkM = hex("#452315");

  function pick(ramp, v, sx, sy, ds) {
    const d = (bayer[sy & 3][sx & 3] / 16 - 0.5) * (ds || 0.36);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Precompute wide shallow circular turned wooden bowl arena (rx=66 -> 132px wide = 80.5%!)
  const cx = 82, cy = 89, rx = 64, ry = 35, depthH = 14;
  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  for (let y = 44; y <= 146; y++) {
    for (let x = 14; x <= 150; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const dTop = Math.hypot(dx, dy);
      const dyBot = (y - (cy + depthH)) / ry;
      const dBot = Math.hypot(dx, dyBot);

      if (dTop <= 1.0) {
        // Concave dished wooden arena bowl with concentric lathe-turning rings + radial grain!
        const grain = snoise(dx * 3.8 + 1.2, dy * 12.0 - 0.7);
        const lathe = Math.sin(dTop * 26) * 0.06;
        const woodBand = Math.sin((dy * 7.5) + grain * 2.4) * 0.14;
        let v = 0.50 + woodBand + lathe;
        // Concave dish lighting: deeper shadow under rear-left lip, warm bright sweep on front-right inner slope!
        v += (dy * 0.16 + dx * 0.10) * (dTop > 0.3 ? 1 : 0.3);
        if (dTop > 0.85) {
          // Proud carved thick rounded wooden bowl rim lip!
          const rn = (dTop - 0.85) / 0.15;
          v = 0.58 + Math.sin(rn * Math.PI) * 0.28 - dy * 0.20 + (grain - 0.5) * 0.14;
          if (dTop < 0.88) v -= 0.26; // crisp inner recess ring groove
        } else if (dTop < 0.16) {
          v -= 0.12; // tiny worn center fighting divot ring
        }
        // Subtle ring wear scuff marks from previous top battles
        if (dTop > 0.32 && dTop < 0.56 && Math.abs(Math.sin(dTop * 38)) > 0.94) v += 0.12;
        baseBuf[y * S + x] = pick(wood, v, x, y, 0.34);
        occ[y * S + x] = 1;
      } else if (y > cy && dBot <= 1.0) {
        // Curved thick hardwood outer bowl wall beveling inward near bottom
        const t = (y - (cy + ry * Math.sqrt(Math.max(0, 1 - dx * dx)))) / depthH;
        const grain = snoise(dx * 5.0, t * 8.0);
        let v = 0.38 - Math.abs(dx + 0.2) * 0.34 - t * 0.22 + (grain - 0.5) * 0.16;
        if (t < 0.22) v += 0.20; // rim underside light catch
        baseBuf[y * S + x] = pick(wood, v, x, y, 0.34);
        occ[y * S + x] = 1;
      }
    }
  }

  // Selective crisp outline around arena tray
  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { staticOut[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        staticOut[i] = y > 95 ? inkD : inkM;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!staticOut[i] && y > 120 && occ[i - S] && !occ[i + S]) staticOut[i] = inkD;
    }
  }

  // Draw one glossy tilted spinning top (left blue or right red) with crisp metallic tip & motion stripes!
  function drawTop(tx, ty, tilt, ramp, stripeRamp, spinPhase) {
    const cxT = Math.round(tx), cyT = Math.round(ty);
    // Soft oval contact shadow on wooden dish floor
    for (let oy = -5; oy <= 5; oy++) for (let ox = -16; ox <= 16; ox++) {
      if (Math.hypot(ox / 15, oy / 4.5) <= 1.0 && occ[(cyT + oy) * S + (cxT + ox)]) {
        if (((cxT + ox + cyT + oy) & 1) === 0) out[(cyT + oy) * S + (cxT + ox)] = wood[0];
      }
    }
    // Transform local coordinates around spinning tip at (0, 0), axis tilted by `tilt`
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const localOcc = new Uint8Array(46 * 48);
    const localCol = new Uint32Array(46 * 48);

    // Height axis s = 0 (metal tip) .. 34 (handle top stem)
    for (let ly = 0; ly < 48; ly++) {
      for (let lx = 0; lx < 46; lx++) {
        const px = lx - 23;
        const py = 44 - ly; // 0 at tip bottom, positive upward
        // Inverse rotate into top local frame (u = radial X, s = axis height)
        const u = px * ct - py * st;
        const s = px * st + py * ct;
        if (s < -1 || s > 34) continue;

        let halfW = 0;
        let isStem = false, isTip = false;
        if (s < 7) { halfW = 1.0 + s * 0.45; isTip = true; }
        else if (s < 16) { halfW = 4.2 + (s - 7) * 1.65; } // tapering lower cone
        else if (s < 23) { halfW = 19.0 - Math.pow((s - 18) / 5.5, 2) * 3.8; } // wide plump rim!
        else if (s < 26) { halfW = 15.0 - (s - 23) * 3.8; } // flat domed shoulder
        else { halfW = 3.2; isStem = true; } // upper grip stem!

        if (Math.abs(u) > halfW) continue;
        const nu = u / Math.max(1, halfW);
        const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
        let col;
        if (isTip) {
          col = pick(metal, 0.35 + nz * 0.55 - nu * 0.25, lx, ly, 0.2);
        } else if (isStem) {
          col = pick(stripeRamp, 0.45 + nz * 0.45 - nu * 0.25 + (s > 31 ? 0.15 : 0), lx, ly, 0.22);
        } else {
          // Glossy lacquered spinning top body with spinning stripe blur ring!
          const band = (s >= 17 && s <= 21);
          const spinFlash = Math.sin(spinPhase * 3 + nu * 4) * 0.12;
          let v = 0.28 + 0.54 * nz - 0.22 * nu + (s > 20 ? 0.16 : -0.10) + spinFlash;
          if (Math.abs(nu + 0.42) < 0.22 && s > 11) v += 0.24; // specular gloss ribbon
          col = band ? pick(stripeRamp, v + 0.14, lx, ly, 0.26) : pick(ramp, v, lx, ly, 0.26);
        }
        localOcc[ly * 46 + lx] = 1;
        localCol[ly * 46 + lx] = col;
      }
    }
    // Stamp top with selective crisp outline
    const ox0 = cxT - 23, oy0 = cyT - 44;
    for (let ly = 1; ly < 47; ly++) {
      for (let lx = 1; lx < 45; lx++) {
        const ci = ly * 46 + lx;
        const gx = ox0 + lx, gy = oy0 + ly;
        if (localOcc[ci]) { out[gy * S + gx] = localCol[ci]; continue; }
        if (localOcc[ci - 1] || localOcc[ci + 1] || localOcc[ci - 46] || localOcc[ci + 46]) {
          out[gy * S + gx] = inkD;
        }
      }
    }
    // Subtle rapid spin motion arc around widest rim
    const rimX = cxT - Math.round(st * 19), rimY = cyT - Math.round(ct * 19);
    for (let k = -1; k <= 1; k += 2) {
      const mx = rimX + k * 21;
      if (((Math.floor(spinPhase * 4) + k) & 1) === 0) {
        out[rimY * S + mx] = ramp[6];
        out[(rimY + 1) * S + mx + k] = ramp[5];
      }
    }
  }

  function drawClashSparks(sx, sy, life) {
    // Crisp star burst flash & flying spark streaks on impact!
    const sz = Math.round(life * 14 + 3);
    for (let m = -sz; m <= sz; m++) {
      const c = Math.abs(m) < 4 ? sparkC[3] : Math.abs(m) < 8 ? sparkC[2] : sparkC[0];
      out[sy * S + sx + m] = c;
      out[(sy + m) * S + sx] = c;
    }
    const diag = Math.round(sz * 0.72);
    for (let m = -diag; m <= diag; m++) {
      const c = Math.abs(m) < 3 ? sparkC[3] : sparkC[1];
      out[(sy + m) * S + (sx + m)] = c;
      out[(sy - m) * S + (sx + m)] = c;
    }
    // Flying bouncing spark specks
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const dist = (1 - life) * 24 + 5;
      const px = Math.round(sx + Math.cos(a) * dist);
      const py = Math.round(sy + Math.sin(a) * dist * 0.7 - (1 - life) * 6);
      out[py * S + px] = sparkC[life > 0.5 ? 2 : 1];
      out[py * S + px + 1] = sparkC[0];
    }
  }

  return function(frame = 0) {
    out.set(staticOut);
    const t = frame % 48;
    const ph = (t / 48) * Math.PI * 2;

    // Both tops orbit dynamically around dish & clash sharply at frames 12 and 36!
    const clashA = Math.exp(-Math.pow(((t - 12 + 48) % 48) - 24 > 0 ? (t - 12) : t - 12, 2) / 14);
    const d1 = Math.min(Math.abs(t - 12), Math.abs(t - 12 + 48), Math.abs(t - 12 - 48));
    const d2 = Math.min(Math.abs(t - 36), Math.abs(t - 36 + 48), Math.abs(t - 36 - 48));
    const clash = Math.max(d1 < 5 ? 1 - d1 / 5 : 0, d2 < 5 ? 1 - d2 / 5 : 0);

    // Distance between tops closes tightly on clash frames, rebounds wide in between!
    const sep = 21 + Math.abs(Math.sin(ph)) * 16 - clash * 6;
    const orbX = Math.sin(ph) * 5;
    const orbY = Math.cos(ph * 2) * 5;

    const blueX = cx - sep + orbX, blueY = cy + 6 + orbY;
    const redX = cx + sep + orbX, redY = cy + 8 - orbY;

    // Draw rear top first for crisp overlap sorting
    if (blueY < redY) {
      drawTop(blueX, blueY, 0.24 - clash * 0.14, blueTop, gold, ph * 3);
      drawTop(redX, redY, -0.24 + clash * 0.14, redTop, metal, ph * 3 + 1.2);
    } else {
      drawTop(redX, redY, -0.24 + clash * 0.14, redTop, metal, ph * 3 + 1.2);
      drawTop(blueX, blueY, 0.24 - clash * 0.14, blueTop, gold, ph * 3);
    }

    if (clash > 0.12) {
      drawClashSparks(Math.round((blueX + redX) * 0.5), Math.round((blueY + redY) * 0.5 - 15), clash);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spinning_top_arena_hi;
}
]);
