window.pixelBatch("7411-hi",[
function(){
const floating_lotus_root_isle_hi = (() => {
  // 根を垂らして浮かぶ小草島　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const rampGrass = [
    hex("#164026"), hex("#215931"), hex("#32783e"), hex("#4c9a45"),
    hex("#6ebe4d"), hex("#96d95f"), hex("#bff080"), hex("#e2fbab")
  ];
  const rampSoil = [
    hex("#2d1914"), hex("#46281c"), hex("#633925"), hex("#814d31"),
    hex("#9e6540"), hex("#bd8054")
  ];
  const rampRoot = [
    hex("#2e1810"), hex("#4b2819"), hex("#6e3b24"), hex("#905333"),
    hex("#b46e46"), hex("#d28e60")
  ];
  const rampMoss = [
    hex("#1f3a36"), hex("#30564e"), hex("#487564"), hex("#689476"), hex("#8db892")
  ];
  const rampDrop = [
    hex("#184f8c"), hex("#2478bf"), hex("#45a6e6"), hex("#7dd2fc"),
    hex("#c4edff"), hex("#f2fbff")
  ];
  const P = {
    outG: hex("#152c1f"), outB: hex("#2b1710"), outW: hex("#153559"),
    flwP: hex("#f7a6c2"), flwW: hex("#fff2f5"), flwY: hex("#ffe06e"),
    pebL: hex("#86949c"), pebD: hex("#4d5963")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.48;
    const i = clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Static island buffer (turf mound, layered soil & mossy stone belly)
  const cx = 82;
  const island = new Uint32Array(size * size);
  const islOcc = new Uint8Array(size * size);
  // Precompute fast noise lookup table + root bark texture so draw() stays < 0.8ms!
  const lutN = 64;
  const barkLut = new Float32Array(lutN * lutN);
  for (let ly = 0; ly < lutN; ly++) {
    for (let lx = 0; lx < lutN; lx++) {
      barkLut[ly * lutN + lx] = noise(lx * 0.28, ly * 0.48);
    }
  }
  const soilStoneSpots = [
    { cx: 95, cy: 76, rx: 12, ry: 7.2 },
    { cx: 61, cy: 75, rx: 10, ry: 6.4 }
  ];

  for (let y = 18; y <= 104; y++) {
    for (let x = 20; x <= 144; x++) {
      const dx = (x - cx) / 53;
      const absDx = Math.abs(dx);
      if (absDx > 1.02) continue;
      // Lush undulating grassy dome top
      const nTop = noise(x * 0.08, y * 0.08) * 3.5 + noise(x * 0.22, 1.3) * 1.4;
      const dome = Math.sqrt(Math.max(0, 1 - dx * dx));
      const topY = 58 - dome * 28 - Math.sin((x - 45) * 0.075) * 3.2 - nTop * 0.45;
      // Sprout tufts & grass blades on top
      const tuftBoost = (Math.abs(x - 66) < 12 ? (1 - Math.abs(x - 66) / 12) * 9 : 0)
                      + (Math.abs(x - 98) < 9 ? (1 - Math.abs(x - 98) / 9) * 4.5 : 0);
      const bladeMask = noise(x * 0.55, y * 0.14);
      const grassTop = topY - (bladeMask > 0.64 ? 3.5 : 0) - tuftBoost * 0.45;
      // Tapered earthy floating underside
      const nBot = noise(x * 0.11 + 4.2, y * 0.10) * 8 + Math.sin(x * 0.16) * 3;
      const botY = 63 + Math.pow(dome, 0.72) * 24 + nBot * 0.45;

      // Overhanging turf lip curve
      const lipY = 62 + Math.sin(x * 0.17 + 0.6) * 4.2 + Math.cos(x * 0.36) * 2.1 + noise(x * 0.25, 3.1) * 3;

      if (y < grassTop || y > botY) continue;
      const idx = y * size + x;
      islOcc[idx] = 1;
      const fine = hash2(x, y);
      const nTex = noise(x * 0.18, y * 0.18);

      if (y <= lipY) {
        // Lush mossy turf mound with sunlit upper-left bias
        const hNorm = clamp((lipY - y) / Math.max(8, lipY - topY), 0, 1);
        let l = 0.24 + hNorm * 0.56 - dx * 0.16 + (nTex - 0.5) * 0.26;
        // Layered grass blade clusters
        const blade = Math.sin(x * 0.72 + nTex * 3.1) * 0.5 + 0.5;
        if (y < lipY - 2 && blade > 0.72 && fine > 0.35) l += 0.14;
        if (y > lipY - 4) l -= 0.28 * (1 - (lipY - y) / 4);
        // Deep moss pocket shadows
        if (nTex < 0.32 && hNorm < 0.55) l -= 0.15;
        // Soft sunlit ridge
        if (hNorm > 0.78 && dx < 0.35) l += 0.12;
        island[idx] = pick(rampGrass, clamp(l, 0, 1), x, y);
      } else {
        // Layered soil & embedded mossy stone underside
        const dDepth = clamp((y - lipY) / Math.max(8, botY - lipY), 0, 1);
        const strata = noise(x * 0.13 + y * 0.04, y * 0.26);
        let stoneD = 99;
        let stoneSc = null;
        for (const sc of soilStoneSpots) {
          const sd = Math.hypot((x - sc.cx) / sc.rx, (y - sc.cy) / sc.ry);
          if (sd < stoneD) { stoneD = sd; stoneSc = sc; }
        }
        if (stoneD < 1.0 && stoneSc) {
          if (stoneD > 0.82) {
            island[idx] = pick(rampSoil, 0.12, x, y); // crevice recess around stone
          } else {
            const sx = (x - stoneSc.cx) / stoneSc.rx;
            const sy = (y - stoneSc.cy) / stoneSc.ry;
            const crack = noise(x * 0.42 + 1.5, y * 0.42);
            let sl = 0.72 - stoneD * 0.28 - sx * 0.22 - sy * 0.24 + (crack - 0.5) * 0.28;
            if (sy < -0.25 && sx < 0.25 && stoneD < 0.72) sl += 0.16;
            island[idx] = pick(rampMoss, clamp(sl, 0, 1), x, y);
          }
        } else {
          let sl = 0.58 - dDepth * 0.44 - Math.abs(dx) * 0.16 + (strata - 0.5) * 0.28;
          // Deep ambient shadow directly under the turf lip overhang
          if (y - lipY < 4.5) sl -= 0.26 * (1 - (y - lipY) / 4.5);
          // Fibrous earth rootlets near lower crust
          if (fine > 0.86 && dDepth > 0.3) sl += 0.18;
          if (fine < 0.10) sl -= 0.16;
          island[idx] = pick(rampSoil, clamp(sl, 0, 1), x, y);
        }
      }
    }
  }

  // Cute sprout stems + tiny blossoms on top turf
  const sproutPixels = [
    [62,25],[61,23],[60,22],[63,24],[64,22],[65,21],[66,21],
    [62,26],[62,27],[62,28],[62,29],[61,29],[63,29],[63,30],
    [65,22],[67,22],[68,23],[60,21],[59,22]
  ];
  for (const [sx, sy] of sproutPixels) {
    if (sy >= 0 && sy < size && sx >= 0 && sx < size) {
      const i = sy * size + sx;
      islOcc[i] = 1;
      island[i] = sy < 24 ? rampGrass[6] : sy < 28 ? rampGrass[4] : rampGrass[2];
    }
  }
  const flowers = [[48,47,P.flwP],[97,46,P.flwW],[111,50,P.flwP],[76,43,P.flwW],[58,53,P.flwY]];
  for (const [fx, fy, col] of flowers) {
    const pts = [[0,0],[1,0],[-1,0],[0,1],[0,-1]];
    for (const [ox, oy] of pts) {
      const px = fx + ox, py = fy + oy;
      island[py * size + px] = ox === 0 && oy === 0 ? P.flwY : col;
      islOcc[py * size + px] = 1;
    }
  }
  // Tiny pebbles embedded along left dirt edge
  for (let py = 69; py <= 75; py++) {
    for (let px = 41; px <= 49; px++) {
      const d = Math.hypot((px - 45) / 4, (py - 72) / 3);
      if (d <= 1 && islOcc[py * size + px]) {
        island[py * size + px] = d < 0.65 && py < 72 ? P.pebL : P.pebD;
      }
    }
  }

  // Thick knotted dangling roots (4 main roots + 2 smaller side tendrils)
  const rootDefs = [
    { pts: [[48,79],[43,92],[40,104],[35,113]], r0: 6.2, r1: 2.3, dropAt: 0 },
    { pts: [[67,85],[64,99],[61,114],[56,125]], r0: 7.4, r1: 2.6, dropAt: 1 },
    { pts: [[94,86],[97,100],[94,114],[90,124]], r0: 6.8, r1: 2.4, dropAt: 2 },
    { pts: [[113,78],[118,90],[121,102],[127,111]], r0: 5.8, r1: 2.2, dropAt: 3 },
    { pts: [[79,86],[77,98],[81,107]], r0: 4.2, r1: 1.7, dropAt: -1 },
    { pts: [[106,82],[109,94],[106,102]], r0: 3.6, r1: 1.5, dropAt: -1 }
  ];

  function drawRoot(buf, occ, root, swayX, swayY, shadeBias) {
    const segs = root.pts;
    const total = segs.length - 1;
    // Stamp each root using squared-radius checks and precomputed bark LUT (fast!)
    for (let s = 0; s < total; s++) {
      const p0 = segs[s], p1 = segs[s + 1];
      const f0 = s / total, f1 = (s + 1) / total;
      const x0 = p0[0] + swayX * f0 * f0, y0 = p0[1] + swayY * f0;
      const x1 = p1[0] + swayX * f1 * f1, y1 = p1[1] + swayY * f1;
      const segLen = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(4, Math.ceil(segLen * 0.42));
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const ft = f0 + (f1 - f0) * t;
        const rx = x0 + (x1 - x0) * t;
        const ry = y0 + (y1 - y0) * t;
        const rad = root.r0 + (root.r1 - root.r0) * ft + Math.sin(ft * 14) * 0.6;
        const rad2 = rad * rad;
        const invR = 1 / Math.max(1, rad);
        const rCeil = Math.ceil(rad);
        const cxI = Math.round(rx), cyI = Math.round(ry);
        const knot = Math.sin(ft * 19) * 0.08;
        for (let oy = -rCeil; oy <= rCeil; oy++) {
          const py = cyI + oy;
          if (py < 6 || py >= size - 6) continue;
          const row = py * size;
          const oy2 = oy * oy;
          const ny = oy * invR;
          for (let ox = -rCeil; ox <= rCeil; ox++) {
            if (ox * ox + oy2 > rad2) continue;
            const px = cxI + ox;
            if (px < 6 || px >= size - 6) continue;
            const idx = row + px;
            occ[idx] = 1;
            const bark = barkLut[(py & 63) * lutN + (px & 63)];
            const l = 0.54 - (ox * invR) * 0.34 - ny * 0.14 - ft * 0.18 + (bark - 0.5) * 0.24 + knot + shadeBias;
            const b = (bayer[py & 3][px & 3] * 0.0625 - 0.5) * 0.48;
            const ri = clamp(Math.floor(clamp(l, 0, 1) * 5 + b), 0, 5);
            buf[idx] = rampRoot[ri];
          }
        }
      }
    }
  }

  function drawDrop(buf, occ, cxD, cyD, rx, ry) {
    const x0 = Math.floor(cxD - rx - 1), x1 = Math.ceil(cxD + rx + 1);
    const y0 = Math.floor(cyD - ry * 1.45 - 1), y1 = Math.ceil(cyD + ry + 1);
    for (let y = y0; y <= y1; y++) {
      if (y < 6 || y >= size - 6) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 6 || x >= size - 6) continue;
        const u = (x - cxD) / rx;
        const v = (y - cyD) / ry;
        // Classic plump teardrop silhouette
        const widthFactor = v < 0 ? clamp(1 + v * 0.68, 0.05, 1) : 1;
        const d = Math.hypot(u / widthFactor, v < 0 ? v * 0.72 : v);
        if (d > 1.0) continue;
        const idx = y * size + x;
        occ[idx] = 1;
        let l = 0.46 - u * 0.28 - v * 0.24 + (1 - d) * 0.25;
        if (u < -0.18 && u > -0.62 && v < 0.15 && v > -0.45) l = 0.96;
        if (v > 0.52 && d < 0.85) l += 0.16;
        buf[idx] = pick(rampDrop, clamp(l, 0, 1), x, y);
      }
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    const bobY = Math.round(Math.sin(phase) * 3.2);
    workBuf.fill(0);
    workOcc.fill(0);

    // 1. Roots behind/under island
    for (let i = 0; i < rootDefs.length; i++) {
      const r = rootDefs[i];
      const sway = Math.sin(phase + i * 1.15) * 2.4;
      const swayY = Math.cos(phase + i * 0.9) * 1.0;
      const moved = {
        pts: r.pts.map(([x, y]) => [x, y + bobY]),
        r0: r.r0, r1: r.r1
      };
      drawRoot(workBuf, workOcc, moved, sway, swayY, i >= 4 ? -0.14 : 0);
    }

    // 2. Island body over roots
    for (let y = 14; y < 110; y++) {
      const dy = y + bobY;
      if (dy < 6 || dy >= size - 6) continue;
      const srcRow = y * size;
      const dstRow = dy * size;
      for (let x = 14; x < size - 14; x++) {
        if (islOcc[srcRow + x]) {
          workOcc[dstRow + x] = 1;
          workBuf[dstRow + x] = island[srcRow + x];
        }
      }
    }

    // 3. Static clinging dew droplets at outer root tips
    const clingTips = [
      { idx: 0, swayIdx: 0 },
      { idx: 2, swayIdx: 2 },
      { idx: 3, swayIdx: 3 }
    ];
    for (const ct of clingTips) {
      const r = rootDefs[ct.idx];
      const tip = r.pts[r.pts.length - 1];
      const sway = Math.sin(phase + ct.swayIdx * 1.15) * 2.4;
      const swayY = Math.cos(phase + ct.swayIdx * 0.9) * 1.0;
      drawDrop(workBuf, workOcc, tip[0] + sway, tip[1] + bobY + swayY + 3.2, 3.2, 3.9);
    }

    // 4. Primary root tip (idx 1) swells and drops a glowing blue droplet
    const rMain = rootDefs[1];
    const mTip = rMain.pts[rMain.pts.length - 1];
    const mSway = Math.sin(phase + 1.15) * 2.4;
    const mSwayY = Math.cos(phase + 0.9) * 1.0;
    const dropBaseX = mTip[0] + mSway;
    const dropBaseY = mTip[1] + bobY + mSwayY + 2;
    const tNorm = f / 48;
    if (tNorm < 0.36) {
      const g = tNorm / 0.36;
      drawDrop(workBuf, workOcc, dropBaseX, dropBaseY + g * 2.5, 2.2 + g * 2.1, 2.4 + g * 2.7);
    } else if (tNorm < 0.86) {
      const d = (tNorm - 0.36) / 0.50;
      const fallY = dropBaseY + 3 + d * d * 19;
      const shrink = 1 - Math.max(0, (d - 0.72) / 0.28) * 0.82;
      if (fallY < 146) {
        drawDrop(workBuf, workOcc, dropBaseX + Math.sin(d * 4) * 0.6, fallY, 3.9 * shrink, 5.2 * shrink);
      }
      // Small rebound bead forming at tip
      const rb = clamp(d * 1.4, 0, 1);
      drawDrop(workBuf, workOcc, dropBaseX, dropBaseY + 0.5, 1.4 + rb * 1.1, 1.4 + rb * 1.3);
    } else {
      const g = (tNorm - 0.86) / 0.14;
      drawDrop(workBuf, workOcc, dropBaseX, dropBaseY + 0.5, 2.4 + g * 0.4, 2.6 + g * 0.4);
    }

    // 5. Selective tinted outlines (green top, warm brown roots/soil, cool navy drops)
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workBuf[i];
          continue;
        }
        const n1 = workOcc[i - 1], n2 = workOcc[i + 1], n3 = workOcc[i - size], n4 = workOcc[i + size];
        if (n1 || n2 || n3 || n4) {
          const nc = n1 ? workBuf[i - 1] : n2 ? workBuf[i + 1] : n3 ? workBuf[i - size] : workBuf[i + size];
          const b = (nc >>> 16) & 255;
          const g = (nc >>> 8) & 255;
          const r = nc & 255;
          if (b > r + 40) data[i] = P.outW;
          else if (g > r + 15) data[i] = P.outG;
          else data[i] = P.outB;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return floating_lotus_root_isle_hi;
},
function(){
const wooden_pop_toaster_toy_hi = (() => {
  // パンが跳ねる木製トースター玩具　12fps・32コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const rampBlue = [
    hex("#2d5a78"), hex("#477ea1"), hex("#6ba5c9"), hex("#93c6e3"),
    hex("#b9dff2"), hex("#dff3fc")
  ];
  const rampTrim = [
    hex("#59331e"), hex("#7f4b2b"), hex("#a8693e"), hex("#cf8f5a"), hex("#eac08e")
  ];
  const rampCrumb = [
    hex("#bf8b52"), hex("#d8a96e"), hex("#ecc78d"), hex("#f8e0b2"), hex("#fff2d4")
  ];
  const rampCrust = [
    hex("#4d2511"), hex("#753919"), hex("#a35624"), hex("#cb7832"), hex("#e49d4f")
  ];
  const rampRed = [
    hex("#6b1b1d"), hex("#a32929"), hex("#d94b45"), hex("#f47f72"), hex("#fcc2b6")
  ];
  const rampSteel = [
    hex("#363e4a"), hex("#5e6a7a"), hex("#8d9aad"), hex("#c2cddb"), hex("#edf3f8")
  ];
  const P = {
    outD: hex("#281a24"), outB: hex("#1d3247"), outW: hex("#3f2012"),
    slot: hex("#2c1e1d"), eye: hex("#23202e"), eyeGlint: hex("#ffffff"),
    cheek: hex("#f59eb3"), cheekD: hex("#de7d98")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.44;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  function roundedRectDist(px, py, cx, cy, hw, hh, r) {
    const qx = Math.max(Math.abs(px - cx) - (hw - r), 0);
    const qy = Math.max(Math.abs(py - cy) - (hh - r), 0);
    const inside = Math.min(Math.max(Math.abs(px - cx) - (hw - r), Math.abs(py - cy) - (hh - r)), 0);
    return Math.hypot(qx, qy) + inside - r;
  }

  function drawToast(buf, occ, cx, cy, tilt, w, h, seed) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const maxR = Math.ceil(Math.hypot(w, h) + 6);
    for (let y = Math.floor(cy - maxR); y <= Math.ceil(cy + maxR); y++) {
      if (y < 6 || y >= size - 6) continue;
      for (let x = Math.floor(cx - maxR); x <= Math.ceil(cx + maxR); x++) {
        if (x < 6 || x >= size - 6) continue;
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        // Bread loaf shape: arched puffy crown + rectangular bottom body
        let d;
        if (ly < -h * 0.25) {
          const lobe = Math.abs(lx) < w * 0.28 ? 0.8 : 1.0;
          d = Math.hypot(lx / (w * 0.62 * lobe), (ly + h * 0.22) / (h * 0.52)) - 1.0;
          d *= w * 0.45;
        } else {
          d = roundedRectDist(lx, ly, 0, h * 0.14, w * 0.48, h * 0.44, 5);
        }
        if (d > 0) continue;
        const idx = y * size + x;
        occ[idx] = 1;
        const pore = noise((lx + seed * 13) * 0.34, (ly + seed * 7) * 0.34);
        const fine = hash2(Math.round(lx + 40), Math.round(ly + 40));
        if (d > -4.6) {
          // Golden-brown toasted wooden bread crust
          const cl = clamp(0.62 - lx / (w * 1.4) - ly / (h * 1.8) + (pore - 0.5) * 0.24, 0, 1);
          buf[idx] = pick(rampCrust, cl, x, y);
        } else {
          // Warm cream toasted crumb with gentle wood pores
          let bl = 0.72 - lx / (w * 2.2) - ly / (h * 2.8) + (pore - 0.5) * 0.20;
          if (pore < 0.28 && fine > 0.55) bl -= 0.18;
          if (ly < -h * 0.12 && lx < 4) bl += 0.12;
          buf[idx] = pick(rampCrumb, clamp(bl, 0, 1), x, y);
        }
      }
    }
  }

  // Precompute static toaster front shell + wooden feet + base rim + knob dial
  const bodyBuf = new Uint32Array(size * size);
  const bodyOcc = new Uint8Array(size * size);

  // Wooden base feet (left & right rounded pegs)
  for (const fx of [43, 109]) {
    for (let y = 121; y <= 134; y++) {
      for (let x = fx - 12; x <= fx + 12; x++) {
        const d = roundedRectDist(x, y, fx, 127, 11, 6, 4);
        if (d > 0) continue;
        const idx = y * size + x;
        bodyOcc[idx] = 1;
        const l = clamp(0.62 - (x - fx) / 24 - (y - 127) / 14 + (noise(x * 0.28, y * 0.12) - 0.5) * 0.18, 0, 1);
        bodyBuf[idx] = pick(rampTrim, l, x, y);
      }
    }
  }

  // Wooden lower chassis tray
  for (let y = 114; y <= 126; y++) {
    for (let x = 26; x <= 126; x++) {
      const d = roundedRectDist(x, y, 76, 120, 49, 5.5, 4);
      if (d > 0) continue;
      const idx = y * size + x;
      bodyOcc[idx] = 1;
      const grain = noise(x * 0.08, y * 0.45);
      const l = clamp(0.66 - (y - 114) / 16 - (x - 76) / 120 + (grain - 0.5) * 0.22, 0, 1);
      bodyBuf[idx] = pick(rampTrim, l, x, y);
    }
  }

  // Pastel sky-blue painted wooden toaster body (3/4 cute front view)
  for (let y = 58; y <= 120; y++) {
    for (let x = 26; x <= 126; x++) {
      // Taper gently wider toward base, plump upper rounded shoulder
      const d = roundedRectDist(x, y, 76, 91, 47, 29, 17);
      if (d > 0) continue;
      const idx = y * size + x;
      bodyOcc[idx] = 1;
      const grain = noise(x * 0.07 + 2.1, y * 0.38);
      const normX = (x - 76) / 47;
      const normY = (y - 91) / 29;
      let l = 0.60 - normY * 0.28 - normX * 0.16 + (grain - 0.5) * 0.14;
      // Satin painted edge bevel highlight
      if (d > -4 && normY < 0.2 && normX < 0.4) l += 0.24;
      if (normY > 0.72) l -= 0.16;
      // Side bevel plane on right edge for chunky 3D toy volume
      if (x > 111) l -= 0.18 + (x - 111) * 0.012;
      // Subtle glossy horizontal paint glint near top front
      if (y >= 67 && y <= 73 && x >= 38 && x <= 104 && d < -3) l += 0.20 * (1 - Math.abs(y - 70) / 3.5);
      // Warm cream wooden decorative trim stripe near lower front
      if (y >= 111 && y <= 114 && x >= 30 && x <= 121) {
        bodyBuf[idx] = pick(rampTrim, clamp(0.68 - normX * 0.16, 0, 1), x, y);
      } else {
        bodyBuf[idx] = pick(rampBlue, clamp(l, 0, 1), x, y);
      }
    }
  }

  // Dark recessed top bread slot opening
  for (let y = 59; y <= 65; y++) {
    for (let x = 40; x <= 108; x++) {
      const d = roundedRectDist(x, y, 74, 62, 33, 2.6, 2);
      if (d <= 0) bodyBuf[y * size + x] = P.slot;
    }
  }

  // Cute turned walnut dial knob on front-left
  const kx = 48, ky = 97;
  for (let y = ky - 11; y <= ky + 11; y++) {
    for (let x = kx - 11; x <= kx + 11; x++) {
      const d = Math.hypot(x - kx, y - ky);
      if (d > 9.5) continue;
      const idx = y * size + x;
      if (d > 8.1) {
        bodyBuf[idx] = rampSteel[2];
      } else {
        const l = clamp(0.66 - (x - kx) / 14 - (y - ky) / 14 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.2, 0, 1);
        bodyBuf[idx] = pick(rampTrim, l, x, y);
        // Tiny engraved pointer notch
        if (Math.abs(x - kx - (y - ky) * 0.25) < 1.1 && y < ky - 2 && d < 7) {
          bodyBuf[idx] = P.outW;
        }
      }
    }
  }

  // Dark vertical lever track slot on right side
  for (let y = 78; y <= 105; y++) {
    for (let x = 117; x <= 122; x++) {
      const d = roundedRectDist(x, y, 119.5, 91.5, 2.2, 12.5, 2);
      if (d <= 0) bodyBuf[y * size + x] = P.slot;
    }
  }

  function drawCuteFace(buf, blink) {
    // Rosy cheeks
    for (const cxk of [69, 98]) {
      for (let y = 93; y <= 98; y++) {
        for (let x = cxk - 4; x <= cxk + 4; x++) {
          const d = Math.hypot((x - cxk) / 4.2, (y - 95.5) / 2.6);
          if (d <= 1) buf[y * size + x] = d < 0.68 ? P.cheek : P.cheekD;
        }
      }
    }
    // Glossy eyes (blink = flat happy curve)
    for (const ex of [73, 94]) {
      if (blink) {
        for (let ox = -3; ox <= 3; ox++) {
          const oy = Math.abs(ox) === 3 ? 1 : 0;
          buf[(90 + oy) * size + (ex + ox)] = P.eye;
          buf[(91 + oy) * size + (ex + ox)] = P.eye;
        }
      } else {
        for (let oy = -3; oy <= 3; oy++) {
          for (let ox = -3; ox <= 3; ox++) {
            const d = Math.hypot(ox, oy);
            if (d <= 3.1) {
              buf[(89 + oy) * size + (ex + ox)] = (ox <= -1 && oy <= -1 && d < 2.2) ? P.eyeGlint : P.eye;
            }
          }
        }
      }
    }
    // Tiny smiling w-mouth
    const mPts = [
      [80,93],[81,94],[82,94],[83,93],[84,93],[85,94],[86,94],[87,93]
    ];
    for (const [mx, my] of mPts) {
      buf[my * size + mx] = P.eye;
      buf[(my + 1) * size + mx] = P.eye;
    }
  }

  function drawLever(buf, occ, leverY) {
    // Steel horizontal stem from slot rightwards
    for (let y = leverY - 3; y <= leverY + 3; y++) {
      for (let x = 119; x <= 136; x++) {
        const idx = y * size + x;
        occ[idx] = 1;
        const l = clamp(0.75 - Math.abs(y - leverY + 1) * 0.22, 0.2, 1);
        buf[idx] = pick(rampSteel, l, x, y);
      }
    }
    // Glossy red wooden knob ball
    const bx = 138, by = leverY;
    for (let y = by - 8; y <= by + 8; y++) {
      for (let x = bx - 8; x <= bx + 8; x++) {
        const d = Math.hypot(x - bx, y - by);
        if (d > 7.4) continue;
        const idx = y * size + x;
        occ[idx] = 1;
        let l = 0.62 - (x - bx) / 11 - (y - by) / 11;
        if (x < bx - 1.5 && y < by - 1.5 && d < 4.5) l = 0.96;
        buf[idx] = pick(rampRed, clamp(l, 0, 1), x, y);
      }
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const f = ((frame % 32) + 32) % 32;
    const t = f / 32;
    // Lever smoothly pushes down (0..0.38), holds, then snaps up popping the toast (0.42..0.85)!
    let leverOffset = 0;
    let pop1 = 0, pop2 = 0;
    let bodySquashY = 0;
    let blink = false;
    if (t < 0.36) {
      const p = t / 0.36;
      leverOffset = Math.sin(p * Math.PI * 0.5) * 14;
      pop1 = -p * 8;
      pop2 = -p * 6;
      bodySquashY = Math.round(p * 1.5);
    } else if (t < 0.44) {
      leverOffset = 14;
      pop1 = -8;
      pop2 = -6;
      bodySquashY = 2;
      blink = true;
    } else if (t < 0.72) {
      const p = (t - 0.44) / 0.28;
      const bounce = Math.sin(p * Math.PI) * 19 + Math.sin(p * Math.PI * 2.1) * 4 * (1 - p);
      leverOffset = 14 * Math.max(0, 1 - p * 3.5);
      pop1 = -8 + bounce + p * 8;
      const p2 = clamp((p - 0.08) / 0.92, 0, 1);
      const b2 = Math.sin(p2 * Math.PI) * 16 + Math.sin(p2 * Math.PI * 2.0) * 3 * (1 - p2);
      pop2 = -6 + b2 + p2 * 6;
      bodySquashY = p < 0.25 ? -2 : 0;
      blink = p < 0.35;
    } else {
      const p = (t - 0.72) / 0.28;
      pop1 = Math.sin(p * Math.PI * 2) * 1.5;
      pop2 = Math.sin(p * Math.PI * 2 + 0.6) * 1.5;
    }

    workBuf.fill(0);
    workOcc.fill(0);

    // 1. Two wooden bread toast slices behind front rim
    drawToast(workBuf, workOcc, 89, 54 - Math.round(pop2) + bodySquashY, 0.14 + Math.sin(t * Math.PI * 2) * 0.03, 39, 41, 2);
    drawToast(workBuf, workOcc, 67, 51 - Math.round(pop1) + bodySquashY, -0.10 - Math.sin(t * Math.PI * 2) * 0.03, 41, 43, 1);

    // 2. Toaster body shifted with tiny squash bounce
    for (let y = 52; y <= 136; y++) {
      const sy = y - bodySquashY;
      if (sy < 0 || sy >= size) continue;
      for (let x = 22; x <= 130; x++) {
        const si = sy * size + x;
        if (bodyOcc[si]) {
          workOcc[y * size + x] = 1;
          workBuf[y * size + x] = bodyBuf[si];
        }
      }
    }

    // 3. Cute face on toaster front
    const faceBuf = new Uint32Array(size * size);
    drawCuteFace(faceBuf, blink);
    for (let y = 80; y <= 102; y++) {
      const dy = y + bodySquashY;
      for (let x = 62; x <= 105; x++) {
        const c = faceBuf[y * size + x];
        if (c) workBuf[dy * size + x] = c;
      }
    }

    // 4. Side lever & red ball knob
    drawLever(workBuf, workOcc, Math.round(85 + leverOffset) + bodySquashY);

    // 5. Selective tinted outlines
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workBuf[i];
          continue;
        }
        const n1 = workOcc[i - 1], n2 = workOcc[i + 1], n3 = workOcc[i - size], n4 = workOcc[i + size];
        if (n1 || n2 || n3 || n4) {
          const nc = n1 ? workBuf[i - 1] : n2 ? workBuf[i + 1] : n3 ? workBuf[i - size] : workBuf[i + size];
          const b = (nc >>> 16) & 255;
          const r = nc & 255;
          data[i] = y < 60 ? P.outW : (b > r + 25 ? P.outB : P.outD);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_pop_toaster_toy_hi;
},
function(){
const stencil_brush_stipple_hi = (() => {
  // ぽんぽん叩く丸筆ステンシルブラシ　12fps・28コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const rampBirch = [
    hex("#6b4f35"), hex("#8f6d4a"), hex("#b58f65"), hex("#d6b58b"),
    hex("#ecd4b0"), hex("#faf0d9")
  ];
  const rampFerrule = [
    hex("#3d4a5e"), hex("#5e7087"), hex("#889bb3"), hex("#b8c8db"),
    hex("#dde6f0"), hex("#f5f9fc")
  ];
  const rampBristle = [
    hex("#54453a"), hex("#786352"), hex("#9e8770"), hex("#c7b298"),
    hex("#e3d3ba"), hex("#f5ebd8")
  ];
  const rampPaint = [
    hex("#133a8a"), hex("#1c58bf"), hex("#2e7ee6"), hex("#5aa6fa"),
    hex("#94ceff"), hex("#d4edff")
  ];
  const P = {
    outW: hex("#3b281c"), outM: hex("#263142"), outB: hex("#132b5e")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.44;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Handle lathe profile half-width at normalized y in [0..1] (top knob y=0 -> ferrule collar y=1)
  function handleHalfW(t) {
    if (t < 0.08) return 22 * Math.sqrt(Math.max(0.08, t / 0.08));
    if (t < 0.36) return 22 + Math.sin(((t - 0.08) / 0.28) * Math.PI) * 3.5;
    if (t < 0.62) return 22 - Math.sin(((t - 0.36) / 0.26) * Math.PI) * 4.2;
    return 22 + ((t - 0.62) / 0.38) * 5.8;
  }

  // Precompute turned birch handle + brushed silver ferrule static sprite
  const topBuf = new Uint32Array(size * size);
  const topOcc = new Uint8Array(size * size);
  const cx = 82;

  for (let y = 20; y <= 71; y++) {
    const t = (y - 20) / 51;
    const hw = handleHalfW(t);
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const nx = (x - cx) / hw;
      if (Math.abs(nx) > 1) continue;
      const idx = y * size + x;
      topOcc[idx] = 1;
      // Cylindrical turned birch wood shading with warm lathe rings
      const grain = noise(x * 0.34, y * 0.09);
      const ring = Math.sin(y * 0.38 + grain * 1.6) * 0.05;
      const shade = Math.sqrt(Math.max(0, 1 - nx * nx));
      let l = 0.22 + shade * 0.62 - nx * 0.26 + (grain - 0.5) * 0.16 + ring;
      if (y < 29) l += 0.12 * (1 - (y - 20) / 9);
      if (y > 65) l -= 0.16 * ((y - 65) / 6);
      // Warm glossy satin highlight streak
      if (nx > -0.60 && nx < -0.24 && y > 24 && y < 66) l += 0.16;
      topBuf[idx] = pick(rampBirch, clamp(l, 0, 1), x, y);
    }
  }

  // Metallic crimped ferrule band (y=68..89) with slight gentle flare downward
  for (let y = 68; y <= 89; y++) {
    const t = (y - 68) / 21;
    const hw = 27.5 + t * 2.2;
    const curveDrop = Math.sin(t * 0.5) * 0;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const nx = (x - cx) / hw;
      if (Math.abs(nx) > 1) continue;
      const cy = Math.round(y + (1 - nx * nx) * 2.5 + curveDrop);
      const idx = cy * size + x;
      topOcc[idx] = 1;
      const brush = noise(x * 0.16, y * 0.65);
      // Classic brushed metallic vertical bands
      const spec = Math.exp(-Math.pow((nx + 0.36) / 0.22, 2)) * 0.44;
      const sec = Math.exp(-Math.pow((nx - 0.58) / 0.16, 2)) * 0.22;
      let l = 0.34 + spec + sec - Math.max(0, nx * 0.28) + (brush - 0.5) * 0.10;
      // Crimped horizontal bead ridges
      if (y === 70 || y === 71 || y === 86 || y === 87) l += 0.18;
      if (y === 72 || y === 85) l -= 0.26;
      // Tiny recessed crimp rivets
      if (y >= 77 && y <= 80 && (Math.abs(x - 62) <= 2 || Math.abs(x - 82) <= 2 || Math.abs(x - 102) <= 2)) {
        const rd = Math.min(Math.hypot(x - 62, y - 78.5), Math.hypot(x - 82, y - 78.5), Math.hypot(x - 102, y - 78.5));
        if (rd < 2.2) l = rd < 1.1 ? 0.90 : 0.16;
      }
      topBuf[idx] = pick(rampFerrule, clamp(l, 0, 1), x, cy);
    }
  }

  function drawBristles(buf, occ, topY, splay, droop) {
    const h = 37 - Math.round(splay * 4);
    for (let ry = 0; ry <= h; ry++) {
      const t = ry / h;
      const hw = 28.5 + t * (4.5 + splay * 7.5);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / hw;
        if (Math.abs(nx) > 1) continue;
        // Gently curved round bottom flat-trimmed silhouette
        const edgeDip = Math.round((1 - nx * nx) * (3.2 + droop));
        const py = Math.round(topY + ry + edgeDip);
        if (py < 6 || py >= size - 6) continue;
        const idx = py * size + x;
        occ[idx] = 1;
        // Dense vertical fibrous bristle strands
        const strand = noise(x * 0.85, ry * 0.08 + 4.1);
        const fine = hash2(x, Math.round(ry * 0.4));
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        // Vivid cobalt-blue wet paint creeping unevenly up from the stipple base
        const paintLine = 0.62 + (noise(x * 0.22 + 9.2, 2.3) - 0.5) * 0.22 - Math.abs(nx) * 0.08;
        if (t > paintLine) {
          const pT = clamp((t - paintLine) / Math.max(0.08, 1 - paintLine), 0, 1);
          let pl = 0.36 + cyl * 0.38 - nx * 0.20 + pT * 0.14 + (strand - 0.5) * 0.26;
          if (t < paintLine + 0.08) pl -= 0.18;
          if (nx < -0.20 && nx > -0.55 && pT > 0.35) pl += 0.18;
          buf[idx] = pick(rampPaint, clamp(pl, 0, 1), x, py);
        } else {
          let bl = 0.30 + cyl * 0.50 - nx * 0.24 + (strand - 0.5) * 0.32;
          if (ry < 4) bl -= 0.28 * (1 - ry / 4);
          if (fine < 0.12) bl -= 0.16;
          buf[idx] = pick(rampBristle, clamp(bl, 0, 1), x, py);
        }
      }
    }
  }

  function drawStar(buf, occ, sx, sy, rad, colMain, colHi) {
    const r = Math.round(rad);
    for (let oy = -r; oy <= r; oy++) {
      for (let ox = -r; ox <= r; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= r && (Math.abs(ox) <= 1 || Math.abs(oy) <= 1 || Math.abs(ox) + Math.abs(oy) <= Math.max(1, r - 1))) {
          const px = Math.round(sx + ox), py = Math.round(sy + oy);
          if (px < 6 || px >= size - 6 || py < 6 || py >= size - 6) continue;
          const idx = py * size + px;
          occ[idx] = 1;
          buf[idx] = (ox === 0 && oy === 0) ? colHi : colMain;
        }
      }
    }
  }

  function drawPaintDot(buf, occ, dx, dy, rad) {
    const r = Math.ceil(rad);
    for (let oy = -r; oy <= r; oy++) {
      for (let ox = -r; ox <= r; ox++) {
        const d = Math.hypot(ox, oy);
        if (d > rad) continue;
        const px = Math.round(dx + ox), py = Math.round(dy + oy);
        if (px < 6 || px >= size - 6 || py < 6 || py >= size - 6) continue;
        const idx = py * size + px;
        occ[idx] = 1;
        buf[idx] = d < rad * 0.52 && ox <= 0 && oy <= 0 ? rampPaint[5] : rampPaint[2];
      }
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const f = ((frame % 28) + 28) % 28;
    const t = f / 28;
    // Double-tap rhythmic stipple motion!
    const bouncePhase = (t * 2) % 1;
    let tapY = 0;
    let splay = 0;
    if (bouncePhase < 0.35) {
      const p = bouncePhase / 0.35;
      tapY = Math.sin(p * Math.PI * 0.5) * 9;
      splay = Math.pow(p, 2) * 0.9;
    } else if (bouncePhase < 0.55) {
      const p = (bouncePhase - 0.35) / 0.20;
      tapY = 9 * (1 - p);
      splay = 0.9 * (1 - p);
    } else {
      const p = (bouncePhase - 0.55) / 0.45;
      tapY = -Math.sin(p * Math.PI) * 4;
      splay = 0;
    }
    const shiftY = Math.round(tapY);

    workBuf.fill(0);
    workOcc.fill(0);

    // 1. Bristles below ferrule
    drawBristles(workBuf, workOcc, 89 + shiftY, splay, 1.2);

    // 2. Static wood handle + ferrule
    for (let y = 16; y <= 94; y++) {
      const dy = y + shiftY;
      if (dy < 6 || dy >= size - 6) continue;
      for (let x = 45; x <= 120; x++) {
        const si = y * size + x;
        if (topOcc[si]) {
          workOcc[dy * size + x] = 1;
          workBuf[dy * size + x] = topBuf[si];
        }
      }
    }

    // 3. Blooming cobalt paint stipple specks & tiny cross-sparkles under brush tip
    const pulse = Math.sin(t * Math.PI * 2);
    const bloom = clamp((Math.sin(bouncePhase * Math.PI * 2 - 1.1) + 0.65) * 0.72, 0.25, 1.0);
    drawStar(workBuf, workOcc, 58 - bloom * 4, 136 + pulse * 1.5, 2.5 + bloom * 2.5, rampPaint[3], rampPaint[5]);
    drawStar(workBuf, workOcc, 108 + bloom * 3, 134 - pulse * 1.5, 2.5 + bloom * 2.4, rampPaint[2], rampPaint[4]);
    drawStar(workBuf, workOcc, 83, 141 + bloom * 2, 2.2 + bloom * 2.2, rampPaint[3], rampPaint[5]);
    drawPaintDot(workBuf, workOcc, 48 - bloom * 3, 128, 2.1 + bloom * 0.9);
    drawPaintDot(workBuf, workOcc, 117 + bloom * 2, 126, 2.0 + bloom * 0.8);
    drawPaintDot(workBuf, workOcc, 71, 137 - bloom * 2, 2.0 + bloom * 0.8);
    drawPaintDot(workBuf, workOcc, 95, 139 - bloom * 1.5, 1.9 + bloom * 0.8);
    if (splay > 0.2) {
      drawPaintDot(workBuf, workOcc, 43, 122, 2.2);
      drawPaintDot(workBuf, workOcc, 121, 121, 2.2);
    }

    // 4. Selective tinted outlines
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workBuf[i];
          continue;
        }
        const n1 = workOcc[i - 1], n2 = workOcc[i + 1], n3 = workOcc[i - size], n4 = workOcc[i + size];
        if (n1 || n2 || n3 || n4) {
          const nc = n1 ? workBuf[i - 1] : n2 ? workBuf[i + 1] : n3 ? workBuf[i - size] : workBuf[i + size];
          const b = (nc >>> 16) & 255;
          const r = nc & 255;
          data[i] = b > r + 28 ? P.outB : (y + 2 > 68 + shiftY && y < 92 + shiftY ? P.outM : P.outW);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stencil_brush_stipple_hi;
},
function(){
const quick_command_bolt_ui_hi = (() => {
  // 即時実行を示す丸枠の稲妻UI　12fps・24コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const rampAmber = [
    hex("#6b2608"), hex("#9e3e08"), hex("#c95b08"), hex("#ea7e0e"),
    hex("#fa9f19"), hex("#ffbd29"), hex("#ffd84d"), hex("#ffec82"), hex("#fff7bd")
  ];
  const rampBolt = [
    hex("#e8c882"), hex("#fff0c4"), hex("#fff8e3"), hex("#fffdf5"), hex("#ffffff")
  ];
  const rampFlash = [
    hex("#fff8c7"), hex("#e8fdff"), hex("#ffffff"), hex("#ffffff")
  ];
  const P = {
    outD: hex("#3d1b0a"), outM: hex("#632f0a"), outL: hex("#8f4a0e"),
    boltShadow: hex("#ad4c06")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.42;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  function roundedRectDist(px, py, cx, cy, hw, hh, r) {
    const qx = Math.max(Math.abs(px - cx) - (hw - r), 0);
    const qy = Math.max(Math.abs(py - cy) - (hh - r), 0);
    const inside = Math.min(Math.max(Math.abs(px - cx) - (hw - r), Math.abs(py - cy) - (hh - r)), 0);
    return Math.hypot(qx, qy) + inside - r;
  }

  // Sharp lightning bolt polygon in local coordinates centered around (82, 80)
  const boltPoly = [
    [87, 36], [103, 36], [89, 71], [109, 71],
    [68, 123], [79, 84], [58, 84]
  ];

  function pointInPoly(px, py, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      const hit = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function boltEdgeDist(px, py) {
    let minD = 999;
    for (let i = 0, j = boltPoly.length - 1; i < boltPoly.length; j = i++) {
      const d = distToSegment(px, py, boltPoly[j][0], boltPoly[j][1], boltPoly[i][0], boltPoly[i][1]);
      if (d < minD) minD = d;
    }
    return minD;
  }

  // Precompute static beveled amber glass button buffer + bolt mask
  const baseBuf = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);
  const boltMask = new Uint8Array(size * size);
  const boltDist = new Float32Array(size * size);
  const cx = 82, cy = 82;

  for (let y = 14; y <= 150; y++) {
    for (let x = 14; x <= 150; x++) {
      const dFull = roundedRectDist(x, y, cx, cy, 62, 62, 23);
      if (dFull > 0) continue;
      const idx = y * size + x;
      baseOcc[idx] = 1;

      const dFace = roundedRectDist(x, y, cx, cy - 5, 58, 55, 20);
      const ny = (y - cy) / 62;
      const nx = (x - cx) / 62;
      const sheenGrain = hash2(x, y) * 0.03;

      if (dFace > 0) {
        // Thick glossy 3D lower beveled button lip
        let l = 0.24 - ny * 0.22 - Math.abs(nx) * 0.10 + sheenGrain;
        if (y < 60 && dFull > -6) l += 0.44;
        baseBuf[idx] = pick(rampAmber, clamp(l, 0, 1), x, y);
      } else {
        // Glossy beveled marigold glass face
        let l = 0.72 - ny * 0.36 - Math.abs(nx) * 0.08 + sheenGrain;
        // Raised outer bevel edge rim
        if (dFace > -5.5) {
          l += ny < 0 ? 0.22 : -0.14;
        }
        // Soft radial warm glow centered behind the bolt
        const rad = Math.hypot((x - 82) / 50, (y - 76) / 50);
        if (rad < 1.0) l += (1 - rad) * 0.15;
        // Top arched glassy highlight band
        if (y >= 26 && y <= 46 && dFace < -3) {
          const arc = 1 - Math.abs((y - 34) - Math.pow(nx, 2) * 8) / 11;
          if (arc > 0) l += arc * 0.20;
        }
        baseBuf[idx] = pick(rampAmber, clamp(l, 0, 1), x, y);
      }

      // Check recessed warm drop shadow for lightning bolt
      if (pointInPoly(x - 1, y - 5, boltPoly)) {
        if (!pointInPoly(x, y, boltPoly)) baseBuf[idx] = P.boltShadow;
      }

      if (pointInPoly(x, y, boltPoly)) {
        boltMask[idx] = 1;
        boltDist[idx] = boltEdgeDist(x, y);
      }
    }
  }

  function drawGlint(buf, gx, gy, rad) {
    const r = Math.ceil(rad);
    for (let oy = -r; oy <= r; oy++) {
      for (let ox = -r; ox <= r; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= r && (Math.abs(ox) === 0 || Math.abs(oy) === 0 || Math.abs(ox) + Math.abs(oy) <= 2)) {
          const px = Math.round(gx + ox), py = Math.round(gy + oy);
          if (px >= 10 && px < size - 10 && py >= 10 && py < size - 10) {
            buf[py * size + px] = (ox === 0 && oy === 0) ? rampFlash[3] : rampFlash[1];
          }
        }
      }
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const f = ((frame % 24) + 24) % 24;
    const t = f / 24;
    // Tactile button bounce + sharp top-to-bottom electric flash!
    const bounce = t < 0.25 ? Math.round(Math.sin((t / 0.25) * Math.PI) * 3.5) : (t > 0.72 ? -Math.round(Math.sin(((t - 0.72) / 0.28) * Math.PI) * 1.5) : 0);
    const sweepY = 24 + ((t * 1.35) % 1.35) * 108;
    const sheenX = -20 + t * 210;

    workBuf.fill(0);
    workOcc.fill(0);

    for (let y = 14; y <= 150; y++) {
      const dy = y + bounce;
      if (dy < 6 || dy >= size - 6) continue;
      for (let x = 14; x <= 150; x++) {
        const si = y * size + x;
        if (!baseOcc[si]) continue;
        const di = dy * size + x;
        workOcc[di] = 1;
        let col = baseBuf[si];

        if (boltMask[si]) {
          // Sharp crisp pure white lightning bolt + electric vertical cyan-white pulse sweep!
          const ed = boltDist[si];
          const band = Math.exp(-Math.pow((y - sweepY) / 14, 2));
          if (band > 0.42) {
            col = pick(rampFlash, clamp(0.45 + band * 0.55, 0, 1), x, dy);
          } else {
            const bl = clamp(0.86 - (y - 36) / 260 + (ed < 2.2 ? (y < 76 ? 0.16 : -0.26) : 0.08), 0, 1);
            col = pick(rampBolt, bl, x, dy);
          }
        } else {
          // Soft diagonal glossy light sheen drifting across button enamel
          const diag = (x + y * 0.7) - sheenX;
          if (diag > -10 && diag < 10 && y < 126 && x > 26 && x < 138) {
            const s = 1 - Math.abs(diag) / 10;
            if (s > 0.45) col = rampAmber[clamp(Math.floor(6.5 + s * 2), 0, 8)];
          }
        }
        workBuf[di] = col;
      }
    }

    // Sparkle glints matching top-to-bottom zap charge
    if (t > 0.12 && t < 0.42) {
      const g = Math.sin(((t - 0.12) / 0.30) * Math.PI);
      drawGlint(workBuf, 99, 44 + bounce, 2 + g * 5.5);
    }
    if (t > 0.36 && t < 0.68) {
      const g = Math.sin(((t - 0.36) / 0.32) * Math.PI);
      drawGlint(workBuf, 73, 114 + bounce, 2 + g * 5.5);
    }
    if (t > 0.05 && t < 0.32) {
      const g = Math.sin(((t - 0.05) / 0.27) * Math.PI);
      drawGlint(workBuf, 37, 36 + bounce, 1.5 + g * 3.8);
    }

    // Selective tinted warm brown-umber outline
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workBuf[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 118 ? P.outD : (y < 42 ? P.outL : P.outM);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return quick_command_bolt_ui_hi;
},
function(){
const volleyball_antenna_net_hi = (() => {
  // ネットに立つ赤白縞アンテナ棒　12fps・24コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const rampCanvas = [
    hex("#8a95a6"), hex("#abb6c7"), hex("#cad3e0"), hex("#e3eaf2"), hex("#f5f8fc")
  ];
  const rampCord = [
    hex("#1b2130"), hex("#2e374d"), hex("#475470"), hex("#697999"), hex("#91a2bf")
  ];
  const rampRed = [
    hex("#6b161b"), hex("#9e2226"), hex("#d13636"), hex("#f0594f"),
    hex("#ff8c7a"), hex("#ffd1c4")
  ];
  const rampWhite = [
    hex("#7c8aa3"), hex("#a4b2c9"), hex("#c9d4e6"), hex("#e6edf7"), hex("#fbfdff")
  ];
  const rampFlash = [
    hex("#ffe3dc"), hex("#fff7f2"), hex("#ffffff")
  ];
  const P = {
    outN: hex("#171c2b"), outR: hex("#4d1318"), outS: hex("#2c384f"),
    stitch: hex("#6e7e99")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.44;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Precompute static net section (top woven canvas headband + taut square cord mesh + bottom trim)
  const netBuf = new Uint32Array(size * size);
  const netOcc = new Uint8Array(size * size);
  const netLeft = 24, netRight = 140;
  const bandTop = 89, bandBot = 100;
  const meshBot = 143;

  // Woven white canvas top headband (with subtle top/bottom stitching)
  for (let y = bandTop; y <= bandBot; y++) {
    for (let x = netLeft; x <= netRight; x++) {
      const idx = y * size + x;
      netOcc[idx] = 1;
      const weave = ((x + y) & 1) ? 0.04 : -0.04;
      const grain = noise(x * 0.25, y * 0.45);
      const t = (y - bandTop) / (bandBot - bandTop);
      let l = 0.84 - t * 0.28 + weave + (grain - 0.5) * 0.14;
      if (y === bandTop || y === bandTop + 1) l += 0.14;
      if (y === bandBot) l -= 0.22;
      // Subtle stitched dashes along bottom fold
      if (y === bandBot - 2 && (x % 6 < 3)) {
        netBuf[idx] = P.stitch;
      } else {
        netBuf[idx] = pick(rampCanvas, clamp(l, 0, 1), x, y);
      }
    }
  }

  // Taut cord grid mesh below headband (7 columns x 3 rows of clean crisp squares)
  const vLines = [26, 42, 58, 74, 90, 106, 122, 138];
  const hLines = [101, 114, 127, 140];
  for (let y = bandBot + 1; y <= meshBot; y++) {
    for (let x = netLeft; x <= netRight; x++) {
      // Check if on vertical or horizontal twisted net cord
      let onV = false, onH = false, distV = 99, distH = 99;
      for (const vx of vLines) {
        const d = Math.abs(x - vx);
        if (d < distV) distV = d;
        if (d <= 2.2) onV = true;
      }
      for (const hy of hLines) {
        const d = Math.abs(y - hy);
        if (d < distH) distH = d;
        if (d <= 2.0) onH = true;
      }
      // Also render slightly heavier bottom rope border
      if (y >= meshBot - 3) onH = true;
      if (!onV && !onH) continue;
      const idx = y * size + x;
      netOcc[idx] = 1;
      const twist = Math.sin((x + y) * 1.4) * 0.12;
      let l = 0.36;
      if (onV && onH) {
        // Thick knotted intersection
        l = 0.56 - (distV + distH) * 0.08 + twist;
      } else if (onV) {
        l = 0.54 - distV * 0.16 + twist;
      } else {
        l = 0.48 - distH * 0.14 + twist;
      }
      if (y >= meshBot - 2) l = 0.30 + (meshBot - y) * 0.12;
      // Subtle ambient shadow behind the central antenna pole
      if (Math.abs(x - 82) < 9) l -= 0.16;
      netBuf[idx] = pick(rampCord, clamp(l, 0, 1), x, y);
    }
  }

  // Slight outer side canvas binding strips on left & right ends
  for (let y = bandBot + 1; y <= meshBot; y++) {
    for (let x = netLeft; x <= netLeft + 3; x++) {
      const i = y * size + x;
      netOcc[i] = 1;
      netBuf[i] = pick(rampCanvas, x === netLeft ? 0.72 : 0.46, x, y);
    }
    for (let x = netRight - 3; x <= netRight; x++) {
      const i = y * size + x;
      netOcc[i] = 1;
      netBuf[i] = pick(rampCanvas, x === netRight - 3 ? 0.62 : 0.38, x, y);
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const f = ((frame % 24) + 24) % 24;
    const t = f / 24;
    const phase = t * Math.PI * 2;
    // Springy post-spike wobble + vertical bounce!
    const netBounceY = Math.round(Math.sin(phase) * 2.2 + Math.sin(phase * 2) * 0.8);
    const poleFlexTop = Math.sin(phase - 0.35) * 4.8;
    const shineY = 148 - t * 145;

    workBuf.fill(0);
    workOcc.fill(0);

    // 1. Copy net with gentle wave warp
    for (let y = bandTop - 1; y <= meshBot; y++) {
      for (let x = netLeft; x <= netRight; x++) {
        const si = y * size + x;
        if (!netOcc[si]) continue;
        const centerFactor = 1 - Math.abs(x - 82) / 60;
        const wy = Math.round(y + netBounceY * (0.5 + centerFactor * 0.5));
        const wx = Math.round(x + Math.sin(phase) * 1.4 * ((meshBot - y) / 54));
        if (wx < 6 || wx >= size - 6 || wy < 6 || wy >= size - 6) continue;
        const di = wy * size + wx;
        workOcc[di] = 1;
        workBuf[di] = netBuf[si];
      }
    }

    // 2. White mounting sleeve strap gripping pole over headband
    const poleBaseY = 143 + netBounceY;
    const poleTopY = 20 + Math.round(netBounceY * 0.6);
    const poleLen = poleBaseY - poleTopY;

    // 3. Tall slender red-and-white striped fiberglass antenna pole!
    // Stripes alternate crisp 11px bands (red tip at top!)
    for (let y = poleTopY; y <= poleBaseY; y++) {
      const p = (poleBaseY - y) / poleLen; // 0 bottom -> 1 top
      const flexX = 82 + poleFlexTop * Math.pow(p, 1.85);
      // Very slight natural fiberglass taper (wider inside net pocket, slim sleek tip)
      const baseW = y > 96 + netBounceY ? 6.4 : (p > 0.94 ? 5.2 : 5.6);
      const isCap = y < poleTopY + 3;
      const capW = isCap ? baseW * Math.sqrt(Math.max(0.2, (y - poleTopY + 0.5) / 3)) : baseW;

      // Determine alternating red/white fiberglass stripe (topmost band is red)
      const stripeIdx = Math.floor((y - poleTopY) / 11.5);
      const isRed = (stripeIdx % 2) === 0;
      const edgeDist = Math.abs(((y - poleTopY) % 11.5) - 0.3);

      for (let x = Math.floor(flexX - capW - 1); x <= Math.ceil(flexX + capW + 1); x++) {
        const nx = (x - flexX) / capW;
        if (Math.abs(nx) > 1.0) continue;
        if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) continue;
        const idx = y * size + x;
        workOcc[idx] = 1;

        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        const spec = Math.exp(-Math.pow((nx + 0.36) / 0.24, 2)) * 0.44;
        const rim = nx > 0.55 ? 0.14 : 0;
        let l = 0.28 + cyl * 0.46 + spec + rim - Math.max(0, nx * 0.20);
        // Subtle crisp enamel band seam line
        if (edgeDist < 0.7 && y > poleTopY + 3) l -= 0.16;

        // Traveling vertical shine pulse racing up the antenna rod!
        const flashBand = Math.exp(-Math.pow((y - shineY) / 8, 2));
        if (flashBand > 0.52 && nx < 0.25) {
          workBuf[idx] = pick(rampFlash, clamp(0.35 + flashBand * 0.65, 0, 1), x, y);
        } else {
          workBuf[idx] = pick(isRed ? rampRed : rampWhite, clamp(l, 0, 1), x, y);
        }
      }
    }

    // Sewn white velcro strap collars clamping pole onto net top headband & bottom rope
    for (const clampY of [91 + netBounceY, 99 + netBounceY, 138 + netBounceY]) {
      for (let oy = -2; oy <= 2; oy++) {
        const y = clampY + oy;
        const p = (poleBaseY - y) / poleLen;
        const cx = 82 + poleFlexTop * Math.pow(clamp(p, 0, 1), 1.85);
        for (let ox = -8; ox <= 8; ox++) {
          const x = Math.round(cx + ox);
          if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) continue;
          const idx = y * size + x;
          workOcc[idx] = 1;
          const l = clamp(0.80 - Math.abs(ox) / 14 - Math.abs(oy) * 0.16, 0, 1);
          workBuf[idx] = pick(rampCanvas, l, x, y);
        }
      }
    }

    // 4. Selective tinted outlines
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workBuf[i];
          continue;
        }
        const n1 = workOcc[i - 1], n2 = workOcc[i + 1], n3 = workOcc[i - size], n4 = workOcc[i + size];
        if (n1 || n2 || n3 || n4) {
          const nc = n1 ? workBuf[i - 1] : n2 ? workBuf[i + 1] : n3 ? workBuf[i - size] : workBuf[i + size];
          const r = nc & 255;
          const b = (nc >>> 16) & 255;
          data[i] = r > b + 45 ? P.outR : (y < 87 + netBounceY ? P.outS : P.outN);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return volleyball_antenna_net_hi;
},
function(){
const acoustic_echo_sonar_hi = (() => {
  // 海底を測る黄色い小型ソナー魚雷　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const rampYellow = [
    hex("#6b4108"), hex("#9e650d"), hex("#cc8d14"), hex("#ebb31d"),
    hex("#ffd038"), hex("#ffe46b"), hex("#fff3a6")
  ];
  const rampRed = [
    hex("#591819"), hex("#8c2322"), hex("#bf342e"), hex("#e35444"), hex("#ff8870")
  ];
  const rampSlate = [
    hex("#1e2636"), hex("#324057"), hex("#4d6280"), hex("#728ba8"),
    hex("#9cb5cf"), hex("#cdddf0")
  ];
  const rampGlass = [
    hex("#143c5e"), hex("#1f648f"), hex("#3b95bd"), hex("#72c8e8"),
    hex("#b8edff"), hex("#f0fbff")
  ];
  const rampSonar = [
    hex("#11457d"), hex("#1e72bf"), hex("#37a5eb"), hex("#70d0ff"), hex("#ccf0ff")
  ];
  const P = {
    outD: hex("#1b2230"), outY: hex("#40280a"), outW: hex("#113054")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.42;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Precompute static streamlined yellow sonar torpedo pointing left!
  const hullBuf = new Uint32Array(size * size);
  const hullOcc = new Uint8Array(size * size);
  const cy = 58;

  // Tail stabilizer fins (dorsal, ventral, and rear horizontal fin behind hull)
  for (let x = 114; x <= 139; x++) {
    const t = (x - 114) / 25;
    // Upper dorsal swept fin
    const topY = Math.round(cy - 12 - t * 14);
    const botY = Math.round(cy - 6 - t * 2);
    for (let y = topY; y <= botY; y++) {
      if (y < 6) continue;
      const idx = y * size + x;
      hullOcc[idx] = 1;
      const l = clamp(0.76 - (y - topY) / Math.max(4, botY - topY) * 0.42 - t * 0.16, 0, 1);
      hullBuf[idx] = pick(rampSlate, l, x, y);
    }
    // Lower ventral swept fin
    const vTop = Math.round(cy + 6 + t * 2);
    const vBot = Math.round(cy + 13 + t * 13);
    for (let y = vTop; y <= vBot; y++) {
      const idx = y * size + x;
      hullOcc[idx] = 1;
      const l = clamp(0.46 - (y - vTop) / Math.max(4, vBot - vTop) * 0.28 - t * 0.12, 0, 1);
      hullBuf[idx] = pick(rampSlate, l, x, y);
    }
  }

  // Streamlined main torpedo hull (x=22..132, nose left, taper right)
  for (let x = 22; x <= 132; x++) {
    const u = (x - 22) / 110; // 0 nose tip -> 1 stern
    let halfH;
    if (u < 0.22) {
      halfH = 21 * Math.pow(u / 0.22, 0.56);
    } else if (u < 0.62) {
      halfH = 21 + Math.sin(((u - 0.22) / 0.40) * Math.PI) * 1.5;
    } else {
      halfH = 21 * (1 - Math.pow((u - 0.62) / 0.38, 1.35) * 0.62);
    }
    for (let y = Math.floor(cy - halfH); y <= Math.ceil(cy + halfH); y++) {
      const ny = (y - cy) / Math.max(1, halfH);
      if (Math.abs(ny) > 1) continue;
      const idx = y * size + x;
      hullOcc[idx] = 1;

      const brush = noise(x * 0.14, y * 0.65);
      const cyl = Math.sqrt(Math.max(0, 1 - ny * ny));
      const spec = Math.exp(-Math.pow((ny + 0.42) / 0.22, 2)) * 0.42;

      if (x <= 39) {
        // Dark anodized nose dome & glowing glass sonar eye
        const dx = (x - 29) / 10, dy = (y - cy) / 13;
        const dEye = Math.hypot(dx, dy);
        if (dEye < 0.85 && x < 34) {
          let gl = 0.52 + (1 - dEye) * 0.38 - ny * 0.18;
          if (dx < -0.15 && dy < -0.15 && dEye < 0.55) gl = 0.96;
          hullBuf[idx] = pick(rampGlass, clamp(gl, 0, 1), x, y);
        } else {
          const sl = clamp(0.32 + cyl * 0.34 - ny * 0.24 + (brush - 0.5) * 0.08, 0, 1);
          hullBuf[idx] = pick(rampSlate, sl, x, y);
        }
      } else if (x >= 88 && x <= 100) {
        // Crimson safety collar stripe band
        let rl = 0.36 + cyl * 0.38 + spec * 0.55 - Math.max(0, ny * 0.28);
        if (x === 88 || x === 100) rl -= 0.24;
        hullBuf[idx] = pick(rampRed, clamp(rl, 0, 1), x, y);
      } else if (x >= 122) {
        // Tail stern metallic nozzle ring
        const sl = clamp(0.34 + cyl * 0.36 + spec * 0.4 - Math.max(0, ny * 0.22), 0, 1);
        hullBuf[idx] = pick(rampSlate, sl, x, y);
      } else {
        // Brushed marine-yellow painted aluminum body
        let yl = 0.34 + cyl * 0.42 + spec - Math.max(0, ny * 0.28) + (brush - 0.5) * 0.10;
        // Hull panel seam lines
        if (x === 40 || x === 68 || x === 87 || x === 101 || x === 121) yl -= 0.26;
        // Subtle rivet dots along seam panels
        if ((x === 44 || x === 64 || x === 72 || x === 105) && (Math.abs(ny) > 0.58 && Math.abs(ny) < 0.68)) {
          yl -= 0.32;
        }
        // Horizontal side rudder fin strip near mid-rear
        if (x >= 104 && x <= 125 && Math.abs(y - (cy + 1)) <= 2) {
          hullBuf[idx] = pick(rampSlate, clamp(0.68 - Math.abs(y - cy) * 0.18, 0, 1), x, y);
        } else {
          hullBuf[idx] = pick(rampYellow, clamp(yl, 0, 1), x, y);
        }
      }
    }
  }

  // Belly sonar transducer pod hanging underneath center hull (x=64..84, y=77..87)
  for (let y = 76; y <= 88; y++) {
    for (let x = 63; x <= 84; x++) {
      const dx = (x - 73.5) / 10.5;
      const dy = (y - 79) / 8.5;
      if (dx * dx + dy * dy > 1.0 && y > 79) continue;
      const idx = y * size + x;
      hullOcc[idx] = 1;
      if (y >= 84) {
        // Glowing cyan acoustic emitter face
        const gl = clamp(0.75 - Math.abs(dx) * 0.42 + (y === 87 ? -0.15 : 0.12), 0, 1);
        hullBuf[idx] = pick(rampGlass, gl, x, y);
      } else {
        const sl = clamp(0.55 - dx * 0.24 - dy * 0.18, 0, 1);
        hullBuf[idx] = pick(rampSlate, sl, x, y);
      }
    }
  }

  // Small forward porthole bolt detail on nose shoulder
  for (let y = cy - 9; y <= cy - 3; y++) {
    for (let x = 49; x <= 55; x++) {
      const d = Math.hypot(x - 52, y - (cy - 6));
      if (d <= 3.0) {
        hullBuf[y * size + x] = d < 1.5 ? rampGlass[5] : rampSlate[1];
      }
    }
  }

  function drawSonarArc(buf, occ, cxA, cyA, rad, thick, intensity) {
    if (intensity < 0.08 || rad < 6) return;
    const angSpan = 0.88; // wide clean downward acoustic fan
    const y0 = Math.floor(cyA + rad * Math.cos(angSpan) - thick - 1);
    const y1 = Math.ceil(cyA + rad + thick + 1);
    const x0 = Math.floor(cxA - rad * Math.sin(angSpan) - thick - 1);
    const x1 = Math.ceil(cxA + rad * Math.sin(angSpan) + thick + 1);
    for (let y = y0; y <= y1; y++) {
      if (y < 6 || y >= size - 6) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 6 || x >= size - 6) continue;
        const dx = x - cxA, dy = y - cyA;
        if (dy < 0) continue;
        const d = Math.hypot(dx, dy);
        const ad = Math.abs(d - rad);
        if (ad > thick) continue;
        const ang = Math.abs(Math.atan2(dx, dy));
        if (ang > angSpan) continue;
        const idx = y * size + x;
        occ[idx] = 1;
        const core = 1 - ad / thick;
        const endFade = 1 - Math.pow(ang / angSpan, 3);
        const val = clamp(intensity * (0.36 + core * 0.64) * (0.65 + endFade * 0.35), 0, 1);
        buf[idx] = pick(rampSonar, val, x, y);
      }
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const phase = t * Math.PI * 2;
    const bobY = Math.round(Math.sin(phase) * 3.0);
    const driftX = Math.round(Math.cos(phase) * 1.6);

    workBuf.fill(0);
    workOcc.fill(0);

    // 1. Copy torpedo hull with gentle cruising bob
    for (let y = 26; y <= 92; y++) {
      const dy = y + bobY;
      if (dy < 6 || dy >= size - 6) continue;
      for (let x = 18; x <= 142; x++) {
        const si = y * size + x;
        if (!hullOcc[si]) continue;
        const dx = x + driftX;
        workOcc[dy * size + dx] = 1;
        workBuf[dy * size + dx] = hullBuf[si];
      }
    }

    // 2. Spinning rear stern propeller blade blur (x=134..143)
    const propSpan = Math.round(5 + Math.abs(Math.sin(f * 0.9)) * 7.5);
    const pxBase = 135 + driftX;
    for (let oy = -propSpan; oy <= propSpan; oy++) {
      const py = cy + bobY + oy;
      if (py < 6 || py >= size - 6) continue;
      const bw = Math.abs(oy) < 3 ? 4 : 3;
      for (let ox = 0; ox < bw; ox++) {
        const px = pxBase + ox;
        if (px >= size - 6) continue;
        const idx = py * size + px;
        workOcc[idx] = 1;
        const shade = oy < 0 ? 0.72 : (oy > 3 ? 0.28 : 0.50);
        workBuf[idx] = pick(rampSlate, shade, px, py);
      }
    }

    // 3. Expanding concentric cyan acoustic sonar wave arcs pulsing downward!
    const emitX = 74 + driftX;
    const emitY = 86 + bobY;
    for (let w = 0; w < 3; w++) {
      const p = (t + w / 3) % 1;
      const rad = 11 + p * 42;
      const thick = 2.6 + (1 - p) * 1.4;
      const fade = p < 0.14 ? p / 0.14 : (1 - Math.pow((p - 0.14) / 0.86, 1.8));
      drawSonarArc(workBuf, workOcc, emitX, emitY, rad, thick, fade * 1.05);
    }

    // 4. Tiny rising bubble glints near tail propeller (subtle life)
    for (let b = 0; b < 2; b++) {
      const bp = (t * 2 + b * 0.5) % 1;
      const bx = 140 + driftX + Math.round(bp * 5 + Math.sin(bp * 6 + b) * 1.8);
      const by = cy + bobY + (b === 0 ? -6 : 6) - Math.round(bp * 18);
      const br = b === 0 ? 2.2 : 1.7;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.hypot(ox, oy) <= br && bx + ox < size - 6 && by + oy > 6) {
            const idx = (by + oy) * size + (bx + ox);
            workOcc[idx] = 1;
            workBuf[idx] = (ox <= 0 && oy <= 0) ? rampGlass[5] : rampGlass[2];
          }
        }
      }
    }

    // 5. Selective tinted outlines
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workBuf[i];
          continue;
        }
        const n1 = workOcc[i - 1], n2 = workOcc[i + 1], n3 = workOcc[i - size], n4 = workOcc[i + size];
        if (n1 || n2 || n3 || n4) {
          const nc = n1 ? workBuf[i - 1] : n2 ? workBuf[i + 1] : n3 ? workBuf[i - size] : workBuf[i + size];
          const b = (nc >>> 16) & 255;
          const r = nc & 255;
          if (y > 89 + bobY && b > r + 40) data[i] = P.outW;
          else if (r > b + 60) data[i] = P.outY;
          else data[i] = P.outD;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return acoustic_echo_sonar_hi;
},
function(){
const dried_madder_root_bundle_hi = (() => {
  // 赤い染料の茜の根の乾燥束　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const rampMadder = [
    hex("#36110e"), hex("#5c1c16"), hex("#82281c"), hex("#a63622"),
    hex("#c74b2c"), hex("#e0683d"), hex("#f08c5c")
  ];
  const rampPith = [
    hex("#8a4630"), hex("#bd7652"), hex("#dba57c"), hex("#f0cfa9"), hex("#faebd2")
  ];
  const rampTwine = [
    hex("#806e58"), hex("#ab977d"), hex("#d1bf9e"), hex("#e8d9bd"),
    hex("#f5ebd6"), hex("#fffbf0")
  ];
  const P = {
    outM: hex("#30100e"), outT: hex("#453526"), dust: hex("#f28f6b"), dustHi: hex("#ffcab0")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.44;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Draw one fibrous gnarled madder root along curved axis from (x0,y0) to (x1,y1)
  function drawRootStick(buf, occ, x0, y0, x1, y1, r, bend, shadeBias, seed) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const tx = (x1 - x0) / len, ty = (y1 - y0) / len;
    const nx = -ty, ny = tx;
    const steps = Math.ceil(len * 1.4);

    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const arch = Math.sin(u * Math.PI) * bend + Math.sin(u * Math.PI * 3 + seed) * 1.4;
      const cx = x0 + (x1 - x0) * u + nx * arch;
      const cy = y0 + (y1 - y0) * u + ny * arch;
      // Waist cinch subtle pinch near center binding
      const waist = Math.exp(-Math.pow((u - 0.48) / 0.14, 2));
      const rad = r * (0.86 + 0.18 * Math.sin(u * 9 + seed)) * (1 - waist * 0.08);
      const rc = Math.ceil(rad + 1);
      for (let oy = -rc; oy <= rc; oy++) {
        for (let ox = -rc; ox <= rc; ox++) {
          const px = Math.round(cx + ox), py = Math.round(cy + oy);
          if (px < 6 || px >= size - 6 || py < 6 || py >= size - 6) continue;
          const d = Math.hypot(ox, oy);
          if (d > rad) continue;
          const idx = py * size + px;
          occ[idx] = 1;
          const perp = (ox * nx + oy * ny) / Math.max(1, rad);
          // Fibrous longitudinal madder bark grooves
          const fiber = noise(u * 14 + seed * 3.1, perp * 4.5 + seed * 1.7);
          const ridge = Math.sin(perp * 6.5 + fiber * 2.2) * 0.09;
          const cyl = Math.sqrt(Math.max(0, 1 - perp * perp));
          let l = 0.28 + cyl * 0.48 - perp * 0.24 + (fiber - 0.5) * 0.24 + ridge + shadeBias;
          // Deep crevice shadow under center twine tie
          if (Math.abs(u - 0.48) < 0.11) l -= 0.22 * (1 - Math.abs(u - 0.48) / 0.11);
          buf[idx] = pick(rampMadder, clamp(l, 0, 1), px, py);
        }
      }
    }
    // Snapped pale creamy-ochre pith cross-sections at both ends
    for (const [ex, ey, dir] of [[x0, y0, -1], [x1, y1, 1]]) {
      const er = r * 0.85;
      for (let oy = -Math.ceil(er); oy <= Math.ceil(er); oy++) {
        for (let ox = -Math.ceil(er); ox <= Math.ceil(er); ox++) {
          const px = Math.round(ex + ox), py = Math.round(ey + oy);
          const along = ox * tx + oy * ty;
          const across = ox * nx + oy * ny;
          const ed = Math.hypot(along / (er * 0.56), across / er);
          if (ed > 1.0) continue;
          const idx = py * size + px;
          occ[idx] = 1;
          const ring = Math.sin(ed * 9) * 0.08;
          const pl = clamp(0.68 - ed * 0.34 + ring + (dir > 0 ? 0.08 : -0.05), 0, 1);
          buf[idx] = pick(rampPith, pl, px, py);
        }
      }
    }
  }

  // Draw crisp clean ivory-linen twine collar tightly cinching bundle waist
  function drawTwineWrap(buf, occ) {
    const cx = 80, cy = 83;
    const ux = 0.77, uy = -0.63; // along bundle
    const vx = 0.63, vy = 0.77;  // across waist
    // 3 bold crisp wrapped cord bands around the waist
    for (const bandOff of [-5.5, 0, 5.5]) {
      for (let v = -21; v <= 21; v++) {
        const edge = 20.5;
        if (Math.abs(v) > edge) continue;
        for (let du = -2.2; du <= 2.2; du += 0.5) {
          const u = bandOff + du;
          const px = Math.round(cx + ux * u + vx * v);
          const py = Math.round(cy + uy * u + vy * v);
          const idx = py * size + px;
          occ[idx] = 1;
          const round = 1 - Math.abs(du) / 2.6;
          const twist = Math.sin(v * 0.85 + bandOff) * 0.08;
          const l = clamp(0.46 + round * 0.42 - (v / 26) * 0.24 + twist, 0, 1);
          buf[idx] = pick(rampTwine, l, px, py);
        }
      }
    }
    // Crisp dark tuck crevice around knot base so knot pops cleanly off the roots!
    for (let oy = -7; oy <= 7; oy++) {
      for (let ox = -8; ox <= 8; ox++) {
        if (Math.hypot(ox / 7.8, oy / 6.2) <= 1.0) {
          buf[(cy + 2 + oy) * size + (cx + 2 + ox)] = rampMadder[0];
        }
      }
    }
    // Neat plump linen bow loops peeking top-left & top-right of center knot
    const loops = [
      { cx: cx - 7, cy: cy - 8, rx: 6.8, ry: 4.4, ang: -0.55 },
      { cx: cx + 7, cy: cy - 9, rx: 6.4, ry: 4.2, ang: 0.48 }
    ];
    for (const lp of loops) {
      const ca = Math.cos(lp.ang), sa = Math.sin(lp.ang);
      for (let oy = -8; oy <= 8; oy++) {
        for (let ox = -8; ox <= 8; ox++) {
          const lx = ox * ca + oy * sa, ly = -ox * sa + oy * ca;
          const d = Math.hypot(lx / lp.rx, ly / lp.ry);
          if (d > 1.0 || d < 0.36) continue;
          const px = Math.round(lp.cx + ox), py = Math.round(lp.cy + oy);
          const idx = py * size + px;
          occ[idx] = 1;
          const l = clamp(0.84 - (d - 0.36) * 0.48 - oy * 0.04, 0, 1);
          buf[idx] = pick(rampTwine, l, px, py);
        }
      }
    }
    // Plump crisp central rounded knot
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -6; ox <= 6; ox++) {
        const d = Math.hypot(ox / 5.8, oy / 4.8);
        if (d > 1.0) continue;
        const px = Math.round(cx + 1 + ox), py = Math.round(cy + ox * 0.1 + oy);
        const idx = py * size + px;
        occ[idx] = 1;
        const l = clamp(0.88 - d * 0.34 - ox * 0.03 - oy * 0.05, 0, 1);
        buf[idx] = pick(rampTwine, l, px, py);
      }
    }
  }

  // Precompute static root bundle
  const bundleBuf = new Uint32Array(size * size);
  const bundleOcc = new Uint8Array(size * size);

  const sticks = [
    // Back layer (darker for rich bundle depth)
    [29, 108, 121, 31, 4.9, -4.5, -0.22, 1.1],
    [40, 124, 134, 48, 5.2, 5.0, -0.20, 2.3],
    [35, 118, 138, 37, 4.5, -2.5, -0.14, 3.7],
    // Mid layer
    [24, 114, 114, 36, 5.5, -3.0, -0.06, 4.2],
    [46, 129, 141, 56, 5.3, 4.2, -0.05, 5.5],
    [33, 123, 128, 39, 5.9, -1.2, 0.02, 6.1],
    // Front hero roots
    [27, 126, 126, 44, 6.0, 2.0, 0.08, 7.4],
    [39, 132, 136, 49, 5.6, 3.5, 0.12, 8.8],
    [31, 103, 120, 29, 4.8, -5.0, 0.04, 9.2]
  ];
  for (const s of sticks) {
    drawRootStick(bundleBuf, bundleOcc, s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7]);
  }
  drawTwineWrap(bundleBuf, bundleOcc);

  function drawTail(buf, occ, sx, sy, len, baseAng, sway) {
    const steps = 28;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const ang = baseAng + sway * t * t + Math.sin(t * 4.5) * 0.10;
      const px = sx + Math.sin(ang) * len * t;
      const py = sy + Math.cos(ang) * len * t;
      const rad = 2.6 - t * 0.9;
      const rc = Math.ceil(rad + 1);
      for (let oy = -rc; oy <= rc; oy++) {
        for (let ox = -rc; ox <= rc; ox++) {
          if (Math.hypot(ox, oy) > rad) continue;
          const x = Math.round(px + ox), y = Math.round(py + oy);
          if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) continue;
          const idx = y * size + x;
          occ[idx] = 1;
          const l = clamp(0.68 - ox * 0.12 - t * 0.18 + Math.sin(k * 1.4) * 0.09, 0, 1);
          buf[idx] = pick(rampTwine, l, x, y);
        }
      }
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const phase = t * Math.PI * 2;
    const bobY = Math.round(Math.sin(phase) * 1.8);
    const sway1 = Math.sin(phase - 0.5) * 0.24;
    const sway2 = Math.sin(phase - 0.9) * 0.28;

    workBuf.fill(0);
    workOcc.fill(0);

    // 1. Copy precomputed madder root bundle
    for (let y = 16; y <= 148; y++) {
      const dy = y + bobY;
      if (dy < 6 || dy >= size - 6) continue;
      for (let x = 14; x <= 150; x++) {
        const si = y * size + x;
        if (bundleOcc[si]) {
          workOcc[dy * size + x] = 1;
          workBuf[dy * size + x] = bundleBuf[si];
        }
      }
    }

    // 2. Softly swaying sleek dangling linen twine tails
    drawTail(workBuf, workOcc, 78, 86 + bobY, 26, -0.32, sway1);
    drawTail(workBuf, workOcc, 85, 86 + bobY, 31, 0.25, sway2);

    // 3. Subtle warm madder-red pigment dust motes drifting softly
    const motes = [
      [130, 32, 0.0], [142, 46, 0.35], [24, 134, 0.65], [116, 26, 0.2]
    ];
    for (const [mx, my, off] of motes) {
      const mp = (t + off) % 1;
      if (mp < 0.75) {
        const px = Math.round(mx + Math.sin(mp * Math.PI * 2) * 3);
        const py = Math.round(my - mp * 6 + bobY);
        if (px > 6 && px < size - 6 && py > 6 && py < size - 6) {
          workOcc[py * size + px] = 1;
          workBuf[py * size + px] = mp < 0.38 ? P.dustHi : P.dust;
          if (mp > 0.15 && mp < 0.55) {
            workOcc[py * size + px + 1] = 1;
            workBuf[py * size + px + 1] = P.dust;
          }
        }
      }
    }

    // 4. Selective tinted outlines
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workBuf[i];
          continue;
        }
        const n1 = workOcc[i - 1], n2 = workOcc[i + 1], n3 = workOcc[i - size], n4 = workOcc[i + size];
        if (n1 || n2 || n3 || n4) {
          const nc = n1 ? workBuf[i - 1] : n2 ? workBuf[i + 1] : n3 ? workBuf[i - size] : workBuf[i + size];
          const g = (nc >>> 8) & 255;
          const r = nc & 255;
          data[i] = g > r - 35 ? P.outT : P.outM;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dried_madder_root_bundle_hi;
},
function(){
const diagnostic_charger_dock_hi = (() => {
  // 充電台に立つ二連の診察ライト　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const rampPearl = [
    hex("#6b7f96"), hex("#91a5bd"), hex("#b9cae0"), hex("#dae6f5"),
    hex("#eef4fc"), hex("#ffffff")
  ];
  const rampDockRim = [
    hex("#253042"), hex("#3a4b63"), hex("#546a87"), hex("#768ea8"), hex("#a4bbd4")
  ];
  const rampTeal = [
    hex("#0b5e66"), hex("#12878c"), hex("#24b4b0"), hex("#52dbcc"),
    hex("#94f2e6"), hex("#d6fcf7")
  ];
  const rampNavy = [
    hex("#162133"), hex("#253654"), hex("#3c537a"), hex("#5e7ba6"), hex("#8aa6cf")
  ];
  const rampBulb = [
    hex("#3689c7"), hex("#63b8f2"), hex("#a1ddff"), hex("#d9f4ff"), hex("#ffffff")
  ];
  const rampLed = [
    hex("#0b4d2b"), hex("#138042"), hex("#22ba5f"), hex("#5cf08f"), hex("#c7ffd6")
  ];
  const P = {
    outD: hex("#1d2838"), outC: hex("#144954"), outG: hex("#235e82")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.42;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Static oval medical charging dock base (x=31..133, y=97..143)
  const staticBuf = new Uint32Array(size * size);
  const staticOcc = new Uint8Array(size * size);
  const cx = 82;

  for (let y = 96; y <= 145; y++) {
    for (let x = 28; x <= 136; x++) {
      const dx = (x - cx) / 51;
      // Upper oval dock deck vs vertical skirt base
      const dTop = Math.hypot(dx, (y - 110) / 15);
      const dBot = Math.hypot(dx, (y - 126) / 16);
      const inSide = Math.abs(dx) <= 1.0 && y >= 110 && y <= 126;
      if (dTop > 1.0 && dBot > 1.0 && !inSide) continue;
      const idx = y * size + x;
      staticOcc[idx] = 1;
      const satin = noise(x * 0.25, y * 0.25) * 0.05;

      if (dTop <= 1.0) {
        // Satin pearl-white molded top deck
        let l = 0.80 - (y - 96) / 48 - dx * 0.14 + satin;
        if (dTop > 0.86) l -= 0.16;
        // Twin dark-slate recessed charging wells
        const wL = Math.hypot((x - 57) / 13, (y - 109) / 6.5);
        const wR = Math.hypot((x - 107) / 13, (y - 109) / 6.5);
        if (wL < 1.0 || wR < 1.0) {
          staticBuf[idx] = pick(rampDockRim, 0.20, x, y);
        } else {
          staticBuf[idx] = pick(rampPearl, clamp(l, 0, 1), x, y);
        }
      } else if (y < 126 || dBot < 0.72) {
        // Front vertical ABS casing
        let l = 0.62 - (y - 110) / 36 - dx * 0.18 + satin;
        if (y === 120) l -= 0.18;
        staticBuf[idx] = pick(rampPearl, clamp(l, 0, 1), x, y);
      } else {
        // Dark-slate non-slip rubberized base rim skirt
        const l = clamp(0.38 - (y - 126) / 32 - Math.abs(dx) * 0.18, 0, 1);
        staticBuf[idx] = pick(rampDockRim, l, x, y);
      }
    }
  }

  // Twin sleek diagnostic penlights (left tilts slightly -0.09, right +0.09)
  const lights = [
    { bx: 57, by: 109, tilt: -0.095, len: 74, phaseOff: 0.0 },
    { bx: 107, by: 109, tilt: 0.095, len: 74, phaseOff: 0.45 }
  ];

  function drawPenlight(buf, occ, lDef, chargeWave, bulbGlow) {
    const ux = Math.sin(lDef.tilt), uy = -Math.cos(lDef.tilt);
    const nx = -uy, ny = ux;
    // Cylindrical shaft from well (s=0) up to lens neck (s=len)
    for (let s = 0; s <= lDef.len; s++) {
      const f = s / lDef.len;
      const sx = lDef.bx + ux * s;
      const sy = lDef.by + uy * s;
      // Sleek tapered stainless body -> frosted teal upper barrel
      const halfW = f < 0.45 ? 9.5 - f * 1.4 : (f < 0.88 ? 8.8 - (f - 0.45) * 1.2 : 8.2);
      for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w++) {
        const px = Math.round(sx + nx * w);
        const py = Math.round(sy + ny * w);
        if (px < 6 || px >= size - 6 || py < 6 || py >= size - 6) continue;
        const nw = w / halfW;
        if (Math.abs(nw) > 1.0) continue;
        const idx = py * size + px;
        occ[idx] = 1;
        const cyl = Math.sqrt(Math.max(0, 1 - nw * nw));
        const spec = Math.exp(-Math.pow((nw + 0.34) / 0.24, 2)) * 0.42;

        if (f < 0.40) {
          // Brushed dark-navy & silver lower grip housing with clip line
          let l = 0.26 + cyl * 0.34 + spec * 0.7 - Math.max(0, nw * 0.2);
          if (Math.abs(w) <= 1.2 && f > 0.14 && f < 0.38) l += 0.24; // metallic pocket clip sheen
          buf[idx] = pick(rampNavy, clamp(l, 0, 1), px, py);
        } else if (f < 0.46 || f > 0.90) {
          // Satin stainless collar trim rings
          let l = 0.44 + cyl * 0.36 + spec - Math.max(0, nw * 0.22);
          buf[idx] = pick(rampPearl, clamp(l, 0, 1), px, py);
        } else {
          // Translucent frosted cyan-teal medical barrel with subtle traveling charge pulse!
          const pulseDist = Math.abs(f - chargeWave);
          const pulseBoost = Math.exp(-Math.pow(pulseDist / 0.11, 2)) * 0.32;
          let l = 0.32 + cyl * 0.42 + spec * 0.75 + pulseBoost - Math.max(0, nw * 0.16);
          if (f > 0.56 && f < 0.60) l -= 0.18;
          buf[idx] = pick(rampTeal, clamp(l, 0, 1), px, py);
        }
      }
    }
    // Glowing frosted-glass dome diagnostic bulb tip on top!
    const tipX = lDef.bx + ux * (lDef.len + 7);
    const tipY = lDef.by + uy * (lDef.len + 7);
    const bulbR = 11.4;
    for (let oy = -13; oy <= 13; oy++) {
      for (let ox = -13; ox <= 13; ox++) {
        const d = Math.hypot(ox, oy) / bulbR;
        if (d > 1.0) continue;
        const px = Math.round(tipX + ox), py = Math.round(tipY + oy);
        if (px < 6 || px >= size - 6 || py < 6 || py >= size - 6) continue;
        const idx = py * size + px;
        occ[idx] = 1;
        let gl = 0.48 + (1 - d) * 0.38 - ox / 28 - oy / 30 + bulbGlow * 0.18;
        if (ox < -2 && oy < -2 && d < 0.72) gl = 0.98;
        buf[idx] = pick(rampBulb, clamp(gl, 0, 1), px, py);
      }
    }
  }

  function drawSpark(buf, occ, sx, sy, r) {
    const ri = Math.round(r);
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        if ((Math.abs(ox) === 0 && Math.abs(oy) <= ri) || (Math.abs(oy) === 0 && Math.abs(ox) <= ri)) {
          const px = Math.round(sx + ox), py = Math.round(sy + oy);
          if (px > 6 && px < size - 6 && py > 6 && py < size - 6) {
            occ[py * size + px] = 1;
            buf[py * size + px] = (ox === 0 && oy === 0) ? rampBulb[4] : rampBulb[2];
          }
        }
      }
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const ledPulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);

    workBuf.fill(0);
    workOcc.fill(0);

    // 1. Copy base charging dock
    for (let y = 94; y <= 146; y++) {
      for (let x = 26; x <= 138; x++) {
        const i = y * size + x;
        if (staticOcc[i]) {
          workOcc[i] = 1;
          workBuf[i] = staticBuf[i];
        }
      }
    }

    // 2. Twin diagnostic penlights standing cleanly inside the wells
    for (const lDef of lights) {
      const chargeWave = 0.44 + ((t + lDef.phaseOff) % 1) * 0.48;
      const bulbGlow = Math.exp(-Math.pow((chargeWave - 0.90) / 0.14, 2));
      drawPenlight(workBuf, workOcc, lDef, chargeWave, bulbGlow);
    }

    // 3. Soft emerald charging LED indicator button glowing in front center of dock
    const lx = cx, ly = 128;
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -7; ox <= 7; ox++) {
        const d = Math.hypot(ox / 6.5, oy / 4.2);
        if (d > 1.0) continue;
        const px = lx + ox, py = ly + oy;
        const idx = py * size + px;
        if (d > 0.72) {
          workBuf[idx] = rampDockRim[1];
        } else {
          const gl = clamp(0.42 + ledPulse * 0.48 + (1 - d) * 0.25, 0, 1);
          workBuf[idx] = pick(rampLed, gl, px, py);
        }
      }
    }

    // 4. Tiny glass glint cross-sparkles near bulb crowns
    const sp1 = Math.sin(t * Math.PI * 2);
    if (sp1 > 0.2) drawSpark(workBuf, workOcc, 38, 26, 2 + sp1 * 3.5);
    const sp2 = Math.sin(t * Math.PI * 2 + Math.PI);
    if (sp2 > 0.2) drawSpark(workBuf, workOcc, 126, 26, 2 + sp2 * 3.5);

    // 5. Selective tinted outlines
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workBuf[i];
          continue;
        }
        const n1 = workOcc[i - 1], n2 = workOcc[i + 1], n3 = workOcc[i - size], n4 = workOcc[i + size];
        if (n1 || n2 || n3 || n4) {
          const nc = n1 ? workBuf[i - 1] : n2 ? workBuf[i + 1] : n3 ? workBuf[i - size] : workBuf[i + size];
          const b = (nc >>> 16) & 255;
          const g = (nc >>> 8) & 255;
          const r = nc & 255;
          data[i] = y < 44 ? P.outG : (g > r + 40 && b > r + 35 ? P.outC : P.outD);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return diagnostic_charger_dock_hi;
},
function(){
const street_solar_beacon_stud_hi = (() => {
  // 先端が光る太陽光ロードスタッド　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const rampMetal = [
    hex("#131722"), hex("#1f2536"), hex("#2e374d"), hex("#414d69"),
    hex("#596887"), hex("#7889ab"), hex("#9fb0cf")
  ];
  const rampSolar = [
    hex("#0b1838"), hex("#122a5e"), hex("#1c4187"), hex("#2b60b5"),
    hex("#4f88d6"), hex("#9bc5f2")
  ];
  const rampAmberOff = [
    hex("#4a2d08"), hex("#73450b"), hex("#a66712"), hex("#d49222"), hex("#f0be4a")
  ];
  const rampAmberOn = [
    hex("#b5640b"), hex("#e69112"), hex("#ffc22b"), hex("#ffe46e"), hex("#fff7c2"), hex("#ffffff")
  ];
  const P = {
    outD: hex("#0e111a"), outT: hex("#26334d"), bolt: hex("#7c8ba6"), boltD: hex("#262f42"),
    busbar: hex("#7aa3d9")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.42;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Trapezoid road stud housing spanning x=18..146 (128px wide!), y=38..128
  const baseBuf = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);
  const cx = 82;

  function studHalfW(y) {
    // Upper back edge narrower (y=38 -> hw=46), lower front base widest (y=114 -> hw=64)
    if (y < 40) return 44;
    if (y <= 112) {
      const t = (y - 40) / 72;
      return 46 + t * 18.5;
    }
    return 64.5;
  }

  for (let y = 38; y <= 128; y++) {
    const hw = studHalfW(y);
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      if (adx > hw) continue;
      // Clean slight chamfer on far outer top & bottom corners
      if (y === 38 && adx > hw - 3) continue;
      if (y === 128 && adx > hw - 4) continue;
      if (y === 127 && adx > hw - 2) continue;

      const idx = y * size + x;
      baseOcc[idx] = 1;
      const speck = (hash2(x, y) - 0.5) * 0.14;
      const grain = noise(x * 0.25, y * 0.25);

      if (y < 112) {
        // Sloped top cast-aluminum dark deck with textured asphalt powder coat
        const slopeT = (y - 38) / 74;
        const sideBevel = hw - adx < 7.5;
        let l = 0.36 - slopeT * 0.12 - (dx / hw) * 0.10 + speck + (grain - 0.5) * 0.10;
        if (y <= 42) l += 0.32;
        if (sideBevel) l += dx < 0 ? 0.18 : -0.16;
        if (y === 82 || y === 83) l -= 0.18; // molded seam separating solar bay & LED bay
        if (y >= 109) l += 0.20 * (1 - Math.abs(y - 110) / 2); // crisp front bevel highlight

        // Upper recessed monocrystalline solar panel grid (y=46..78)
        const sHW = 37 + ((y - 46) / 32) * 8;
        if (y >= 46 && y <= 78 && adx <= sHW) {
          if (y === 46 || y === 78 || Math.abs(adx - sHW) < 1.8) {
            baseBuf[idx] = pick(rampMetal, 0.12, x, y);
          } else {
            // 6 cols x 2 rows photovoltaic cell array with crisp silver busbars
            const cellU = ((dx + sHW) / (sHW * 2)) * 6;
            const cellV = ((y - 47) / 30) * 2;
            const fu = cellU - Math.floor(cellU);
            const fv = cellV - Math.floor(cellV);
            const isGap = fu < 0.06 || fu > 0.94 || fv < 0.08 || fv > 0.92;
            const isBus = Math.abs(fu - 0.5) < 0.035;
            if (isGap) {
              baseBuf[idx] = pick(rampMetal, 0.22, x, y);
            } else if (isBus) {
              baseBuf[idx] = P.busbar;
            } else {
              let sl = 0.34 + (1 - slopeT) * 0.26 - (dx / sHW) * 0.12 + (grain - 0.5) * 0.08;
              // Crisp diagonal blue glass sky sheen band
              const skyBand = (x * 0.7 + y) - 96;
              if (skyBand > -7 && skyBand < 9) sl += 0.22 * (1 - Math.abs(skyBand) / 9);
              baseBuf[idx] = pick(rampSolar, clamp(sl, 0, 1), x, y);
            }
          }
        } else {
          // Corner recessed hex mounting bolts
          let isBolt = false;
          for (const [bx, by] of [[31, 96], [133, 96], [43, 52], [121, 52]]) {
            const bd = Math.hypot(x - bx, y - by);
            if (bd < 3.4) {
              baseBuf[idx] = bd < 1.6 ? P.bolt : P.boltD;
              isBolt = true;
            }
          }
          if (!isBolt) baseBuf[idx] = pick(rampMetal, clamp(l, 0, 1), x, y);
        }
      } else {
        // Thick vertical front armored skirt face with subtle vertical grip ribs
        const rib = (Math.abs(dx) > 46 && (x % 4 === 0)) ? -0.10 : 0;
        let l = 0.26 - (y - 112) / 30 - (dx / hw) * 0.08 + rib + speck * 0.6;
        if (y === 112 || y === 113) l += 0.22;
        if (y >= 125) l -= 0.14;
        baseBuf[idx] = pick(rampMetal, clamp(l, 0, 1), x, y);
      }
    }
  }

  // Three round recessed LED beacon positions
  const beacons = [
    { x: 52, y: 97, off: 0.0 },
    { x: 82, y: 97, off: 0.30 },
    { x: 112, y: 97, off: 0.60 }
  ];

  // Store static RGB for warm amber bounce light compositing
  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  function addAmberLight(col, amt) {
    const r = clamp((col & 255) + Math.round(amt * 120), 0, 255);
    const g = clamp(((col >>> 8) & 255) + Math.round(amt * 74), 0, 255);
    const b = clamp(((col >>> 16) & 255) - Math.round(amt * 10), 0, 255);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const glassSweep = 66 + t * 90;

    workBuf.fill(0);
    workOcc.fill(0);

    // 1. Copy base stud housing + compute sequential flare brightness for 3 LEDs
    const glowLevels = beacons.map(bc => {
      let d = (t - bc.off + 1) % 1;
      if (d > 0.5) d = 1 - d;
      const peak = Math.exp(-Math.pow(d / 0.16, 2));
      return clamp(0.15 + peak * 0.92, 0, 1);
    });

    for (let y = 38; y <= 128; y++) {
      for (let x = 16; x <= 148; x++) {
        const idx = y * size + x;
        if (!baseOcc[idx]) continue;
        workOcc[idx] = 1;
        let col = baseBuf[idx];

        // Subtle sweeping sky-blue glint across solar panel glass
        if (y >= 47 && y <= 77 && Math.abs(x - 82) <= 35 + ((y - 46) / 32) * 8) {
          const band = (x * 0.7 + y) - glassSweep;
          if (Math.abs(band) < 6 && col !== P.busbar) {
            col = rampSolar[band > -2 && band < 2 ? 5 : 4];
          }
        }

        // Subtle warm golden light bounce cast onto sloped housing face near active beacons
        let bounce = 0;
        if (y >= 84 && y <= 116) {
          for (let bi = 0; bi < beacons.length; bi++) {
            const bc = beacons[bi];
            const dist = Math.hypot((x - bc.x) / 1.15, (y - bc.y) / 0.85);
            if (dist < 22 && glowLevels[bi] > 0.25) {
              bounce = Math.max(bounce, (1 - dist / 22) * (glowLevels[bi] - 0.2) * 0.55);
            }
          }
        }
        if (bounce > 0.04) col = addAmberLight(col, bounce);
        workBuf[idx] = col;
      }
    }

    // 2. Render the 3 domed golden-amber Fresnel LED lenses
    for (let bi = 0; bi < beacons.length; bi++) {
      const bc = beacons[bi];
      const glow = glowLevels[bi];
      const rx = 10.6, ry = 8.4;
      for (let oy = -10; oy <= 10; oy++) {
        for (let ox = -12; ox <= 12; ox++) {
          const d = Math.hypot(ox / rx, oy / ry);
          if (d > 1.0) continue;
          const px = bc.x + ox, py = bc.y + oy;
          const idx = py * size + px;
          if (d > 0.82) {
            workBuf[idx] = rampMetal[0];
          } else {
            const fresnel = Math.sin(d * 10) * 0.06;
            const l = clamp(0.28 + (1 - d) * 0.52 - ox / 32 - oy / 24 + fresnel + glow * 0.26, 0, 1);
            const activeRamp = glow > 0.42 ? rampAmberOn : rampAmberOff;
            workBuf[idx] = pick(activeRamp, l, px, py);
            if (ox < -2 && oy < -2 && d < 0.55 && glow > 0.48) {
              workBuf[idx] = rampAmberOn[5];
            }
          }
        }
      }
      // Crisp tiny diamond star flare right on peak active beacon!
      if (glow > 0.78) {
        const sr = Math.round((glow - 0.72) * 26);
        for (let k = -sr; k <= sr; k++) {
          if (bc.x + k > 10 && bc.x + k < size - 10) {
            workOcc[bc.y * size + bc.x + k] = 1;
            workBuf[bc.y * size + bc.x + k] = Math.abs(k) < 3 ? rampAmberOn[5] : rampAmberOn[3];
          }
          if (bc.y + k > 10 && bc.y + k < size - 10) {
            workOcc[(bc.y + k) * size + bc.x] = 1;
            workBuf[(bc.y + k) * size + bc.x] = Math.abs(k) < 3 ? rampAmberOn[5] : rampAmberOn[3];
          }
        }
      }
    }

    // 3. Selective tinted outlines
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workBuf[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y < 44 ? P.outT : P.outD;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return street_solar_beacon_stud_hi;
},
function(){
const electric_scalp_massager_hi = (() => {
  // 四本爪の電動ヘッドスパ家電　12fps・24コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const rampPearl = [
    hex("#8a837b"), hex("#b3aaa0"), hex("#d4ccc2"), hex("#ebe5dc"),
    hex("#f7f3ec"), hex("#ffffff")
  ];
  const rampGold = [
    hex("#6b4f24"), hex("#96743d"), hex("#bf9a5c"), hex("#dec085"),
    hex("#f2ddb0"), hex("#fcf2d4")
  ];
  const rampSilicone = [
    hex("#1f4d8c"), hex("#3270bd"), hex("#5496de"), hex("#82bdf0"),
    hex("#b3dcfa"), hex("#e0f2ff")
  ];
  const rampLed = [
    hex("#115999"), hex("#2494db"), hex("#63c8ff"), hex("#c7f0ff"), hex("#ffffff")
  ];
  const P = {
    outB: hex("#1a2f54"), outW: hex("#4a3b2c"), outG: hex("#5e482b")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.42;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Seamless inverse-mapped satin matte-pearl dome + brushed champagne-gold collar ring!
  // Zero comb/skip artifacts!
  const bodyBuf = new Uint32Array(size * size);
  const bodyOcc = new Uint8Array(size * size);
  const cx = 82;

  function domeHalfW(y) {
    if (y < 18 || y > 96) return -1;
    if (y < 60) {
      const t = (y - 18) / 42;
      return 43.2 * Math.sqrt(Math.max(0.02, 1 - Math.pow(1 - t, 2)));
    }
    if (y < 76) return 43.2 + ((y - 60) / 16) * 2.4;
    const t = (y - 76) / 20;
    return 45.6 - t * 6.4;
  }

  for (let y = 18; y <= 98; y++) {
    for (let x = 34; x <= 130; x++) {
      const approxHW = 44.5;
      const approxNX = (x - cx) / approxHW;
      if (Math.abs(approxNX) > 1.08) continue;
      // Inverse vertical curvature so every destination pixel is smoothly evaluated once!
      const curveDrop = (1 - clamp(approxNX * approxNX, 0, 1)) * 4.5;
      const yLocal = y - curveDrop;
      const hw = domeHalfW(yLocal);
      if (hw <= 0) continue;
      const nx = (x - cx) / hw;
      if (Math.abs(nx) > 1.0) continue;
      const idx = y * size + x;
      bodyOcc[idx] = 1;
      const matte = (noise(x * 0.35, yLocal * 0.35) - 0.5) * 0.05;
      const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));

      if (yLocal >= 66.5 && yLocal <= 81.5) {
        // Brushed champagne-gold waist band with crisp machined double groove!
        const spec = Math.exp(-Math.pow((nx + 0.34) / 0.24, 2)) * 0.40;
        const sec = Math.exp(-Math.pow((nx - 0.55) / 0.16, 2)) * 0.18;
        let gl = 0.28 + cyl * 0.42 + spec + sec - Math.max(0, nx * 0.18) + matte;
        if (Math.abs(yLocal - 67.5) < 1.0 || Math.abs(yLocal - 80.5) < 1.0) gl -= 0.24;
        if (Math.abs(yLocal - 74.0) < 0.8) gl -= 0.15;
        bodyBuf[idx] = pick(rampGold, clamp(gl, 0, 1), x, y);
      } else if (yLocal > 81.5) {
        // Soft pearl-cream lower skirt curving cleanly into silicone prongs
        let pl = 0.24 + cyl * 0.48 - nx * 0.18 - ((yLocal - 81.5) / 14) * 0.22 + matte;
        if (yLocal < 83.2) pl -= 0.16;
        bodyBuf[idx] = pick(rampPearl, clamp(pl, 0, 1), x, y);
      } else {
        // Buttery smooth matte ceramic-pearl ergonomic dome body
        const topBias = clamp((66.5 - yLocal) / 48, 0, 1);
        let pl = 0.30 + cyl * 0.44 + topBias * 0.24 - nx * 0.20 + matte;
        if (nx > -0.62 && nx < -0.18 && yLocal > 23 && yLocal < 56) pl += 0.14;
        if (yLocal > 62.5) pl -= 0.16;
        bodyBuf[idx] = pick(rampPearl, clamp(pl, 0, 1), x, y);
      }
    }
  }

  // Fast prong stamp using squared radius + precomputed bayer/noise LUT (keeps frm < 0.7ms!)
  const discLut = new Float32Array(25 * 25);
  for (let py = 0; py < 25; py++) {
    for (let px = 0; px < 25; px++) {
      const dx = px - 12, dy = py - 12;
      discLut[py * 25 + px] = Math.sqrt(Math.max(0, 1 - Math.min(1, (dx * dx + dy * dy) / 121)));
    }
  }

  function drawProng(buf, occ, bx, by, tx, ty, depthShade) {
    const steps = 11;
    const invSteps = 1 / steps;
    for (let s = 0; s <= steps; s++) {
      const u = s * invSteps;
      const sx = bx + (tx - bx) * Math.pow(u, 1.15);
      const sy = by + (ty - by) * u;
      const rad = 10.2 - Math.sin(u * Math.PI * 0.72) * 2.2 + (u > 0.65 ? Math.sin(((u - 0.65) / 0.35) * Math.PI) * 2.4 : 0);
      const rad2 = rad * rad;
      const invR = 1 / rad;
      const rc = Math.ceil(rad);
      const cxI = Math.round(sx), cyI = Math.round(sy);
      const baseAdd = depthShade + (u < 0.16 ? -0.22 * (1 - u / 0.16) : 0);
      const nub = (u > 0.35 && u < 0.85) ? Math.sin(u * 26) * 0.04 : 0;
      const isLit = depthShade > -0.1;
      for (let oy = -rc; oy <= rc; oy++) {
        const py = cyI + oy;
        if (py < 6 || py >= size - 6) continue;
        const row = py * size;
        const oy2 = oy * oy;
        const ny = oy * invR;
        const lutRow = (clamp(oy + 12, 0, 24)) * 25;
        for (let ox = -rc; ox <= rc; ox++) {
          const d2 = ox * ox + oy2;
          if (d2 > rad2) continue;
          const px = cxI + ox;
          if (px < 6 || px >= size - 6) continue;
          const idx = row + px;
          occ[idx] = 1;
          const nx = ox * invR;
          const soft = discLut[lutRow + clamp(ox + 12, 0, 24)];
          let l = 0.28 + soft * 0.50 - nx * 0.24 - ny * 0.14 + baseAdd + nub;
          if (isLit && nx < -0.22 && ny < 0.05 && d2 < rad2 * 0.52) l += 0.14;
          const b = (bayer[py & 3][px & 3] * 0.0625 - 0.5) * 0.42;
          buf[idx] = rampSilicone[clamp(Math.floor(clamp(l, 0, 1) * 5 + b), 0, 5)];
        }
      }
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const f = ((frame % 24) + 24) % 24;
    const t = f / 24;
    const phase = t * Math.PI * 2;
    const breathY = Math.round(Math.sin(phase * 2) * 1.6);
    const ledPulse = 0.5 + 0.5 * Math.sin(phase * 2);

    workBuf.fill(0);
    workOcc.fill(0);

    // 1. Compute 3D elliptical kneading positions of the 4 silicone prongs!
    const prongs = [];
    for (let i = 0; i < 4; i++) {
      const ang = phase + (i * Math.PI) / 2 + 0.45;
      const bx = cx + Math.cos(ang) * 26;
      const by = 88 + breathY + Math.sin(ang) * 7;
      // Tips orbit slightly wider & wiggle organically like a spa massage!
      const tipAng = ang + Math.sin(phase + i * 1.5) * 0.18;
      const tx = cx + Math.cos(tipAng) * 32;
      const ty = 128 + breathY + Math.sin(tipAng) * 11;
      const depth = Math.sin(ang); // -1 back -> +1 front
      prongs.push({ bx, by, tx, ty, depth });
    }
    prongs.sort((a, b) => a.depth - b.depth);

    // Draw back prongs first (slightly darker cool blue depth shade)
    for (const p of prongs) {
      if (p.depth <= 0) drawProng(workBuf, workOcc, p.bx, p.by, p.tx, p.ty, -0.18 + p.depth * 0.08);
    }

    // 2. Copy static pearl/gold body
    for (let y = 16; y <= 98; y++) {
      const dy = y + breathY;
      if (dy < 6 || dy >= size - 6) continue;
      for (let x = 32; x <= 132; x++) {
        const si = y * size + x;
        if (bodyOcc[si]) {
          workOcc[dy * size + x] = 1;
          workBuf[dy * size + x] = bodyBuf[si];
        }
      }
    }

    // 3. Draw glowing sky-blue circular power button eye on front pearl dome
    const bx = cx, by = 54 + breathY;
    for (let oy = -10; oy <= 10; oy++) {
      for (let ox = -10; ox <= 10; ox++) {
        const d = Math.hypot(ox, oy);
        if (d > 9.2) continue;
        const px = bx + ox, py = by + oy;
        const idx = py * size + px;
        if (d > 7.4) {
          workBuf[idx] = pick(rampGold, clamp(0.66 - ox / 14 - oy / 14, 0, 1), px, py);
        } else if (d > 5.8) {
          workBuf[idx] = rampGold[0];
        } else {
          let gl = 0.42 + (1 - d / 5.8) * 0.36 + ledPulse * 0.22 - ox / 16 - oy / 16;
          if (ox < -1.2 && oy < -1.2 && d < 3.6) gl = 0.98;
          workBuf[idx] = pick(rampLed, clamp(gl, 0, 1), px, py);
        }
      }
    }

    // 4. Draw front prongs overlapping lower body skirt cleanly!
    for (const p of prongs) {
      if (p.depth > 0) drawProng(workBuf, workOcc, p.bx, p.by, p.tx, p.ty, 0.04 + p.depth * 0.06);
    }

    // 5. Selective tinted outlines
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workBuf[i];
          continue;
        }
        const n1 = workOcc[i - 1], n2 = workOcc[i + 1], n3 = workOcc[i - size], n4 = workOcc[i + size];
        if (n1 || n2 || n3 || n4) {
          const nc = n1 ? workBuf[i - 1] : n2 ? workBuf[i + 1] : n3 ? workBuf[i - size] : workBuf[i + size];
          const b = (nc >>> 16) & 255;
          const r = nc & 255;
          data[i] = b > r + 25 ? P.outB : (y > 66 + breathY && y < 86 + breathY ? P.outG : P.outW);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return electric_scalp_massager_hi;
}
]);
