window.pixelBatch("9361-hi",[
function(){
const sport_golf_ball_tee_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const BALL_RAMP = [
    "#55628a", "#6e7ca6", "#8896be", "#a5b2d4",
    "#c3cee8", "#dce4f5", "#eef2fc", "#f9fbff", "#ffffff"
  ].map(rgb);
  const TEE_RAMP = [
    "#3d0a16", "#5c1020", "#821728", "#ab1f31",
    "#d42e38", "#ef4c46", "#ff7766", "#ffa795", "#ffd6cc"
  ].map(rgb);
  const TEE_IN_DARK = rgb("#2b0711");
  const TEE_WOOD = rgb("#d99c7c");
  const LINE_BALL = rgb("#323a5c");
  const LINE_BALL_TOP = rgb("#5d6a96");
  const LINE_TEE = rgb("#360b18");
  const LINE_TEE_LIT = rgb("#691826");
  const W = rgb("#ffffff");
  const SPARK_GOLD = rgb("#ffe36e");
  const SPARK_ICE = rgb("#bceaff");
  const SPARK_RIM = rgb("#8f601d");
  const SPARK_ICE_RIM = rgb("#466e9c");

  function sampleRamp(ramp, v, d) {
    const t = clamp(v + d, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.round(t), 0, ramp.length - 1)];
  }

  function putTmp(x, y, c) {
    if (x >= 5 && y >= 5 && x <= N - 6 && y <= N - 6) {
      const i = y * N + x;
      tmp[i] = c;
      mask[i] = 1;
    }
  }

  function stampLayer(x0, y0, x1, y1, darkEdge, litEdge, thickBottom) {
    const ax = Math.max(4, x0 - 2), bx = Math.min(N - 5, x1 + 2);
    const ay = Math.max(4, y0 - 2), by = Math.min(N - 5, y1 + 2);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (mask[i]) {
          scene[i] = tmp[i];
          continue;
        }
        const nL = mask[i - 1], nR = mask[i + 1], nU = mask[i - N], nD = mask[i + N];
        if (nL || nR || nU || nD) {
          scene[i] = nU && !nD ? darkEdge : (nD || nR) && !nU ? litEdge : darkEdge;
        } else if (thickBottom && (mask[i - N * 2] || (mask[i - N - 1] && mask[i - N]))) {
          scene[i] = darkEdge;
        }
      }
    }
    for (let y = ay; y <= by; y++) {
      const row = y * N;
      tmp.fill(0, row + ax, row + bx + 1);
      mask.fill(0, row + ax, row + bx + 1);
    }
  }

  // Fibonacci lattice for 180 crisp sculpted dimples on the 164px sphere
  const dimples = [];
  const goldAng = Math.PI * (3 - Math.sqrt(5));
  const dimCount = 176;
  for (let i = 0; i < dimCount; i++) {
    const y = 1 - (i / (dimCount - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = goldAng * i;
    dimples.push([Math.cos(th) * r, y, Math.sin(th) * r]);
  }

  // Pre-render high-detail red lacquered wooden tee (y: 92..150, center x=82)
  const teeBuf = new Uint32Array(N * N);
  const teeMask = new Uint8Array(N * N);
  (function buildTee() {
    const cx = 82;
    const yTop = 94, yBot = 149;
    for (let y = yTop; y <= yBot; y++) {
      let half = 0;
      if (y <= 101) {
        const t = (y - yTop) / 7;
        half = 23.5 - Math.pow(t, 1.15) * 4.5;
      } else if (y <= 113) {
        const t = (y - 101) / 12;
        half = 19.0 - Math.pow(t, 0.72) * 10.6;
      } else if (y <= 135) {
        const t = (y - 113) / 22;
        half = 8.4 - t * 2.2;
      } else {
        const t = (y - 135) / 14;
        half = 6.2 * Math.pow(1 - t, 0.85) + 0.6;
      }
      const x0 = Math.floor(cx - half), x1 = Math.ceil(cx + half);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / Math.max(1, half);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        // Subtle vertical wood grain under glossy red lacquer
        const grain = (noise(x * 0.48, y * 0.09) - 0.5) * 0.08 + Math.sin(u * 10 + noise(x * 0.15, y * 0.12) * 2) * 0.035;
        let lit = 0.18 + 0.72 * Math.max(0, -0.54 * u + 0.68 * z);
        if (y <= 100) lit += 0.10;
        if (y >= 103 && y <= 112) lit -= 0.18 * (1 - Math.abs((y - 107.5) / 5)); // under-cup shadow
        if (y >= 134) lit -= (y - 134) * 0.015;
        // Glossy vertical lacquer streak on left shoulder
        if (u > -0.62 && u < -0.34 && y >= 99 && y <= 138) lit += 0.24 * (1 - Math.abs(u + 0.48) / 0.14);
        // Right subtle warm rim bounce
        if (u > 0.62 && y > 100 && y < 140) lit += 0.11;
        // Turned lathe horizontal rings on stem
        if (y === 116 || y === 128) lit -= 0.08;
        if (y === 117 || y === 129) lit += 0.06;
        // Top rim bevel and hollowed dark tee cup
        let c;
        if (y === yTop) {
          c = Math.abs(u) < 0.88 ? mix(TEE_RAMP[4], TEE_WOOD, 0.35) : TEE_RAMP[7];
        } else if (y <= yTop + 4) {
          const cupRy = 3.8;
          const cupU = (x - cx) / 21.5;
          const cupV = (y - (yTop + 1.5)) / cupRy;
          if (cupU * cupU + cupV * cupV < 0.82 && y > yTop) {
            c = cupV < 0 ? TEE_IN_DARK : TEE_RAMP[0];
          } else {
            c = sampleRamp(TEE_RAMP, lit + grain, bayer(x, y) * 0.16);
          }
        } else {
          c = sampleRamp(TEE_RAMP, lit + grain, bayer(x, y) * 0.16);
          // Crisp vertical specular dot line on lacquer edge
          if (u > -0.58 && u < -0.45 && y >= 98 && y <= 131 && noise(x * 0.3, y * 0.12) > 0.28) {
            c = mix(c, W, y < 110 ? 0.72 : 0.42);
          }
          if (y === 148 && u > 0.1) c = TEE_RAMP[0];
        }
        const idx = y * N + x;
        teeBuf[idx] = c;
        teeMask[idx] = 1;
      }
    }
    // Bake cup rim front crescent
    for (let x = cx - 23; x <= cx + 23; x++) {
      const u = (x - cx) / 23;
      if (Math.abs(u) > 0.98) continue;
      const arcY = Math.round(97.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 3.4);
      const idx = arcY * N + x;
      if (teeMask[idx]) {
        teeBuf[idx] = u < -0.1 ? mix(TEE_RAMP[7], W, 0.45) : (u < 0.45 ? TEE_RAMP[6] : TEE_RAMP[3]);
      }
      if (arcY + 1 < N && teeMask[(arcY + 1) * N + x]) {
        teeBuf[(arcY + 1) * N + x] = u < 0 ? TEE_RAMP[5] : TEE_RAMP[2];
      }
    }
  })();

  function drawTee(swayX) {
    // Contact shadow cast by the swaying ball inside/onto the tee cup
    const shadowX = 82 + swayX * 0.7;
    for (let y = 94; y <= 150; y++) {
      const row = y * N;
      for (let x = 56; x <= 108; x++) {
        const i = row + x;
        if (!teeMask[i]) continue;
        let c = teeBuf[i];
        if (y <= 106) {
          const dist = Math.hypot((x - shadowX) / 18, (y - 97) / 8.5);
          if (dist < 1.0) {
            c = mix(c, TEE_IN_DARK, clamp((1 - dist) * 0.78, 0, 0.72));
          }
        }
        tmp[i] = c;
        mask[i] = 1;
      }
    }
    stampLayer(54, 92, 110, 152, LINE_TEE, LINE_TEE_LIT, true);
  }

  // Reusable spatial grid & micro-grain map so drawBall allocates zero objects per frame (<0.9ms)
  const GS = 9;
  const cellLen = new Int32Array(GS * GS);
  const cellData = new Int32Array(GS * GS * 8);
  const visX = new Float32Array(dimCount);
  const visY = new Float32Array(dimCount);
  const visZ = new Float32Array(dimCount);
  const grainMap = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) grainMap[y * N + x] = (hash(x, y) - 0.5) * 0.03;
  }

  // Draw crisp 164px golf ball with ray-shaded spherical dimples
  function drawBall(cx, cy, R, rotY, rotX, sheenPhase) {
    const cyR = Math.cos(rotY), syR = Math.sin(rotY);
    const cxR = Math.cos(rotX), sxR = Math.sin(rotX);

    cellLen.fill(0);
    let vc = 0;
    for (let i = 0; i < dimples.length; i++) {
      const p = dimples[i];
      const x1 = p[0] * cyR + p[2] * syR;
      const z1 = -p[0] * syR + p[2] * cyR;
      const y2 = p[1] * cxR - z1 * sxR;
      const z2 = p[1] * sxR + z1 * cxR;
      if (z2 > -0.15) {
        visX[vc] = x1; visY[vc] = y2; visZ[vc] = z2;
        const gx = clamp(Math.floor((x1 * 0.5 + 0.5) * GS), 0, GS - 1);
        const gy = clamp(Math.floor((y2 * 0.5 + 0.5) * GS), 0, GS - 1);
        const gi = gy * GS + gx;
        const cnt = cellLen[gi];
        if (cnt < 8) { cellData[gi * 8 + cnt] = vc; cellLen[gi] = cnt + 1; }
        vc++;
      }
    }

    const rInt = Math.ceil(R + 1);
    const x0 = Math.max(8, Math.floor(cx - rInt)), x1 = Math.min(N - 9, Math.ceil(cx + rInt));
    const y0 = Math.max(8, Math.floor(cy - rInt)), y1 = Math.min(N - 9, Math.ceil(cy + rInt));
    const lx = -0.48, ly = -0.56, lz = 0.67;
    const invR = 1 / R;
    const dimRad = 0.145, dimRad2 = dimRad * dimRad, invDimRad = 1 / dimRad;
    const redBounce = rgb("#d96a6e");

    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) * invR;
      const dy2 = dy * dy;
      if (dy2 > 1) continue;
      const gy = clamp(Math.floor((dy * 0.5 + 0.5) * GS), 0, GS - 1);
      const gy0 = gy > 0 ? gy - 1 : 0, gy1 = gy < GS - 1 ? gy + 1 : GS - 1;
      const row = y * N;
      const xSpan = Math.floor(Math.sqrt(1 - dy2) * R) + 1;
      const xa = Math.max(x0, Math.floor(cx - xSpan)), xb = Math.min(x1, Math.ceil(cx + xSpan));
      for (let x = xa; x <= xb; x++) {
        const dx = (x - cx) * invR;
        const d2 = dx * dx + dy2;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);

        let nx = dx, ny = dy, nz = z;
        const gx = clamp(Math.floor((dx * 0.5 + 0.5) * GS), 0, GS - 1);
        const gx0 = gx > 0 ? gx - 1 : 0, gx1 = gx < GS - 1 ? gx + 1 : GS - 1;
        let inDimple = 0, dimEdge = 0, bestDot = -1;
        let bdx = 0, bdy = 0, bdz = 0;
        for (let yy = gy0; yy <= gy1; yy++) {
          const gRow = yy * GS;
          for (let xx = gx0; xx <= gx1; xx++) {
            const gi = gRow + xx;
            const cnt = cellLen[gi];
            const base = gi * 8;
            for (let k = 0; k < cnt; k++) {
              const id = cellData[base + k];
              const vx = dx - visX[id], vy = dy - visY[id], vz = z - visZ[id];
              const dd = vx * vx + vy * vy + vz * vz;
              if (dd < dimRad2) {
                const dot = dx * visX[id] + dy * visY[id] + z * visZ[id];
                if (dot > bestDot) {
                  bestDot = dot; bdx = vx; bdy = vy; bdz = vz;
                  inDimple = 1 - dd / dimRad2;
                  dimEdge = Math.sqrt(dd) * invDimRad;
                }
              }
            }
          }
        }
        if (inDimple > 0) {
          const bowl = 1.65 * Math.pow(dimEdge, 0.7) * invDimRad;
          nx -= bdx * bowl; ny -= bdy * bowl; nz -= bdz * bowl;
          const invL = 1 / (Math.hypot(nx, ny, nz) || 1);
          nx *= invL; ny *= invL; nz *= invL;
        }

        const ndl = nx * lx + ny * ly + nz * lz;
        let lit = 0.24 + 0.74 * (ndl > 0 ? ndl : 0);
        if (inDimple > 0) lit -= inDimple * 0.14;
        if (dy > 0.58) lit += (dy - 0.58) * 0.34;
        const spec = nx * -0.3 + ny * -0.35 + nz * 0.89;
        if (spec > 0.94) lit += (spec - 0.94) * 5.2;
        const diag = dx * 0.72 + dy * 0.69 - sheenPhase;
        const isGlint = Math.abs(diag) < 0.13 && lit > 0.45;
        if (isGlint) lit += 0.24;

        let c = sampleRamp(BALL_RAMP, lit + grainMap[row + x], bayer(x, y) * 0.12);
        if (dy > 0.78 && Math.abs(dx) < 0.55) {
          c = mix(c, redBounce, clamp((dy - 0.78) * 1.45 * (1 - Math.abs(dx) / 0.55), 0, 0.38));
        }
        const spDist = Math.hypot(dx + 0.41, dy + 0.43);
        if (spDist < 0.13) c = W;
        else if (spDist < 0.22 && inDimple < 0.55) c = mix(c, W, 0.9);
        if (isGlint && Math.abs(diag) < 0.075 && dx + dy < 0.25) c = W;
        if (inDimple > 0 && dimEdge > 0.76 && bdx * lx + bdy * ly < -0.02 && lit > 0.52) {
          c = mix(c, W, 0.55);
        }
        if (d2 > 0.92 && (dx * 0.5 + dy * 0.7 > 0.2)) c = mix(c, BALL_RAMP[0], 0.35);

        putTmp(x, y, c);
      }
    }
    stampLayer(x0, y0, x1, y1, LINE_BALL, LINE_BALL_TOP, true);
  }

  function drawStar(cx, cy, r, coreCol, rimCol) {
    if (r < 1) return;
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) {
      const f = Math.abs(i) / ir;
      const c = f > 0.65 ? coreCol : W;
      putTmp(cx + i, cy, c);
      putTmp(cx, cy + i, c);
    }
    const mid = Math.max(1, Math.floor(ir * 0.35));
    for (let dy = -mid; dy <= mid; dy++) {
      for (let dx = -mid; dx <= mid; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= mid + 1) putTmp(cx + dx, cy + dy, W);
      }
    }
    stampLayer(cx - ir - 1, cy - ir - 1, cx + ir + 1, cy + ir + 1, rimCol, rimCol, false);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const phase = (f / 48) * Math.PI * 2;
    const sway = Math.sin(phase) * 3.8;
    const lift = Math.abs(Math.sin(phase)) * 1.8;
    const rotY = Math.sin(phase) * 0.25;
    const rotX = -0.14 + Math.cos(phase * 2) * 0.08;
    const sheen = ((f % 24) / 24) * 3.2 - 1.6;

    drawTee(sway);
    drawBall(82 + sway * 0.9, 57 - lift * 0.6, 41.5, rotY, rotX, sheen);

    // Three staggered glossy sparkles
    const a = (f - 4 + 48) % 48;
    if (a < 10) drawStar(132, 26, [0, 3, 6, 9, 11, 9, 6, 4, 2, 0][a], SPARK_GOLD, SPARK_RIM);
    const b = (f - 22 + 48) % 48;
    if (b < 9) drawStar(31, 34, [0, 3, 6, 8, 9, 7, 4, 2, 0][b], SPARK_ICE, SPARK_ICE_RIM);
    const c = (f - 36 + 48) % 48;
    if (c < 8) drawStar(118, 110, [0, 2, 4, 6, 5, 3, 1, 0][c], SPARK_GOLD, SPARK_RIM);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_golf_ball_tee_hi;
},
function(){
const sport_bowling_strike_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  // Warm ivory-pearl maple lacquer pin palette with cool shadow side
  const PIN_RAMP = [
    "#4f597d", "#6c789e", "#8f9bbf", "#b5bfd9",
    "#d4dbed", "#e9edf7", "#f5f7fc", "#ffffff"
  ].map(rgb);
  const RED_RAMP = [
    "#4f0b1c", "#7a1228", "#a81c30", "#d42c37",
    "#ee4d49", "#ff7f6e", "#ffc0b3"
  ].map(rgb);
  const BASE_RING = [rgb("#3c4463"), rgb("#616c91"), rgb("#8b96b8")];
  const LINE_DARK = rgb("#2b2640");
  const LINE_LIT = rgb("#646d91");
  const GOLD_TRIM = rgb("#ffd870");
  const W = rgb("#ffffff");
  const SPARK_GOLD = rgb("#ffe36e");
  const SPARK_RIM = rgb("#99611a");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }

  function put(x, y, c) {
    if (x >= 5 && y >= 5 && x <= N - 6 && y <= N - 6) {
      const i = y * N + x;
      tmp[i] = c;
      mask[i] = 1;
    }
  }

  function commit(x0, y0, x1, y1, darkEdge, litEdge, thickBot) {
    const ax = Math.max(4, x0 - 2), bx = Math.min(N - 5, x1 + 2);
    const ay = Math.max(4, y0 - 2), by = Math.min(N - 5, y1 + 2);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (mask[i]) {
          scene[i] = tmp[i];
          continue;
        }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) {
          scene[i] = nU && !nD ? darkEdge : (nD && !nU ? litEdge : darkEdge);
        } else if (thickBot && mask[i - N * 2]) {
          scene[i] = darkEdge;
        }
      }
    }
    for (let y = ay; y <= by; y++) {
      const r = y * N;
      tmp.fill(0, r + ax, r + bx + 1);
      mask.fill(0, r + ax, r + bx + 1);
    }
  }

  // Authentic USBC bowling pin silhouette curve (normalized v: 0=crown, 1=base)
  function pinHalfW(v) {
    if (v < 0 || v > 1) return 0;
    if (v < 0.145) {
      const t = v / 0.145;
      return 0.445 * Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t)));
    }
    if (v < 0.28) {
      const t = (v - 0.145) / 0.135;
      return 0.445 - 0.115 * Math.sin(t * Math.PI * 0.65);
    }
    if (v < 0.40) {
      const t = (v - 0.28) / 0.12;
      return 0.343 + 0.082 * t * t;
    }
    if (v < 0.69) {
      const t = (v - 0.40) / 0.29;
      return 0.425 + 0.575 * Math.sin(t * Math.PI * 0.5);
    }
    const t = (v - 0.69) / 0.31;
    return 1.0 - 0.44 * Math.pow(t, 1.32);
  }

  // Approximate slope of silhouette for realistic 3D cylinder-lathe normal ny
  function pinSlope(v) {
    const dv = 0.008;
    return (pinHalfW(clamp(v + dv, 0, 1)) - pinHalfW(clamp(v - dv, 0, 1))) / (2 * dv);
  }

  // Lookup tables for pin radius, slope, and subtle maple lacquer grain (<0.9ms/frame!)
  const hwLUT = new Float32Array(513);
  const slLUT = new Float32Array(513);
  for (let i = 0; i <= 512; i++) hwLUT[i] = pinHalfW(i / 512);
  for (let i = 0; i <= 512; i++) slLUT[i] = pinSlope(i / 512);
  const STRIPE_REF = rgb("#d97e82");
  const grainLUT = new Float32Array(128 * 128);
  for (let gy = 0; gy < 128; gy++) {
    for (let gx = 0; gx < 128; gx++) {
      grainLUT[gy * 128 + gx] = (noise(gx * 0.18, gy * 0.11) - 0.5) * 0.035;
    }
  }

  function drawPin(bx, by, h, maxR, tilt, gleam, shadeBias, id) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const padX = Math.ceil(maxR * 1.4 + 28);
    const y0 = Math.max(6, Math.floor(by - h - 10));
    const y1 = Math.min(N - 7, Math.ceil(by + 10));
    const x0 = Math.max(6, Math.floor(bx - padX));
    const x1 = Math.min(N - 7, Math.ceil(bx + padX));
    const invH = 1 / h;
    const radRatio = maxR * invH;
    const ribbonU = -0.44 + gleam * 0.14;
    const idOff = (id * 23) & 127;

    for (let py = y0; py <= y1; py++) {
      const dy = py - by;
      const gRow = ((py + idOff) & 127) * 128;
      for (let px = x0; px <= x1; px++) {
        const dx = px - bx;
        const lx = dx * ct + dy * st;
        const ly = -dx * st + dy * ct;
        const v = (ly + h) * invH;
        if (v < 0 || v > 1.0) continue;
        const vi = (v * 512) | 0;
        const r = hwLUT[vi] * maxR;
        if (lx > r || lx < -r) continue;
        const u = lx / (r > 1 ? r : 1);
        const z = Math.sqrt(Math.max(0, 1 - u * u));

        const nyRaw = -slLUT[vi] * radRatio * z;
        const invL = 1 / (Math.hypot(u, nyRaw, z) || 1);
        const nx = u * invL, ny = nyRaw * invL, nz = z * invL;
        const ndl = -0.52 * nx - 0.36 * ny + 0.77 * nz;
        let lit = 0.25 + 0.72 * (ndl > 0 ? ndl : 0) + shadeBias;

        const ru = (u - ribbonU) / 0.19;
        const specBand = ru > -1 && ru < 1 ? (1 - ru * ru) : 0;
        if (v > 0.04 && v < 0.90) lit += specBand * 0.28;
        if (u > 0.60 && u < 0.78 && v > 0.48 && v < 0.84) lit += 0.14;
        if (v < 0.12) lit += (0.12 - v) * 1.1;
        if (v > 0.84) lit -= (v - 0.84) * 1.45;
        if (v > 0.18 && v < 0.28) lit -= 0.06;

        const grain = grainLUT[gRow + ((px + idOff) & 127)];
        const d = bayer(px, py) * 0.13;
        const sCurve = v - 0.036 * (1 - u * u);
        const stripe1 = sCurve > 0.295 && sCurve < 0.342;
        const stripe2 = sCurve > 0.378 && sCurve < 0.425;
        const goldEdge = Math.abs(sCurve - 0.295) < 0.009 || Math.abs(sCurve - 0.425) < 0.009;

        let c;
        if (v > 0.945) {
          c = BASE_RING[clamp(Math.floor((0.25 + lit * 0.75) * 3), 0, 2)];
        } else if (stripe1 || stripe2) {
          c = sample(RED_RAMP, lit + grain, d);
          if (Math.abs(sCurve - 0.30) < 0.011 || Math.abs(sCurve - 0.383) < 0.011) {
            c = mix(c, RED_RAMP[6], 0.35);
          }
          if (specBand > 0.72 && u < 0.0) c = mix(c, W, 0.72);
        } else if (goldEdge && u > -0.7 && u < 0.5) {
          c = mix(sample(PIN_RAMP, lit, d), GOLD_TRIM, 0.42);
        } else {
          c = sample(PIN_RAMP, lit + grain, d);
          if (specBand > 0.62 && v > 0.07 && v < 0.85) c = mix(c, W, 0.85);
          if (v < 0.09 && Math.hypot(u + 0.32, (v - 0.05) * 4) < 0.28) c = W;
          if ((sCurve > 0.275 && sCurve <= 0.295) || (sCurve >= 0.342 && sCurve <= 0.378) || (sCurve >= 0.425 && sCurve < 0.445)) {
            c = mix(c, STRIPE_REF, 0.14);
          }
        }
        put(px, py, c);
      }
    }
    commit(x0, y0, x1, y1, LINE_DARK, LINE_LIT, true);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) {
      const c = Math.abs(i) > ir * 0.6 ? SPARK_GOLD : W;
      put(cx + i, cy, c);
      put(cx, cy + i, c);
    }
    if (ir >= 5) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) put(cx + dx, cy + dy, W);
        }
      }
    }
    commit(cx - ir - 1, cy - ir - 1, cx + ir + 1, cy + ir + 1, SPARK_RIM, SPARK_RIM, false);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;

    const bobL = Math.max(0, Math.sin(p)) * 4.5;
    const bobR = Math.max(0, Math.sin(p - 2.1)) * 4.5;
    const bobC = Math.max(0, Math.sin(p - 4.2)) * 5.2;

    const tiltL = Math.sin(p + 0.4) * 0.095 - 0.055;
    const tiltR = Math.sin(p - 1.7) * 0.095 + 0.055;
    const tiltC = Math.sin(p - 3.6) * 0.07;

    const gleamL = Math.sin(p) * 0.85;
    const gleamR = Math.sin(p - 1.8) * 0.85;
    const gleamC = Math.sin(p - 3.4) * 0.85;

    // Back row pins slightly cooler/deeper for rich figure-ground separation
    drawPin(45, 134 - bobL, 108, 22.5, tiltL, gleamL, -0.07, 1);
    drawPin(119, 134 - bobR, 108, 22.5, tiltR, gleamR, -0.07, 2);
    // Front king pin slightly brighter and taller
    drawPin(82, 148 - bobC, 118, 25.0, tiltC, gleamC, 0.02, 3);

    const a = (f - 6 + 48) % 48;
    if (a < 9) drawStar(28, 34, [0, 3, 6, 8, 9, 7, 4, 2, 0][a]);
    const b = (f - 28 + 48) % 48;
    if (b < 9) drawStar(136, 36, [0, 3, 6, 8, 9, 7, 4, 2, 0][b]);
    const c = (f - 18 + 48) % 48;
    if (c < 8) drawStar(82, 19, [0, 2, 5, 7, 6, 4, 2, 0][c]);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_bowling_strike_hi;
},
function(){
const sport_boxing_gloves_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const LEATHER = [
    "#330714", "#4f0c1d", "#751426", "#9f1d2f",
    "#c92935", "#e83f42", "#ff685c", "#ff9b8b", "#ffd4ca"
  ].map(rgb);
  const CUFF_W = [
    "#6b6f8c", "#959cb8", "#bec5db", "#e0e4f0", "#f4f6fc", "#ffffff"
  ].map(rgb);
  const LACE = [
    "#6b5444", "#997d65", "#c7ab8e", "#e6d2b8", "#f7ecdc", "#fffaf2"
  ].map(rgb);
  const GOLD = rgb("#ffe366");
  const W = rgb("#ffffff");
  const BRASS = rgb("#d9a43d");
  const LINE_L = rgb("#2e0916");
  const LINE_L_LIT = rgb("#691926");
  const LINE_ROPE = rgb("#4a3629");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) {
          scene[i] = nD && !nU ? litEdge : darkEdge;
        }
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  function capsule(x0, y0, x1, y1, r, ramp, twistFreq, stitch) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const steps = Math.max(2, Math.ceil(len * 1.4));
    const ir = Math.ceil(r + 1);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          const d2 = (ox * ox + oy * oy) / (r * r);
          if (d2 > 1) continue;
          const z = Math.sqrt(1 - d2);
          let lit = 0.25 + 0.72 * Math.max(0, -0.46 * (ox / r) - 0.56 * (oy / r) + 0.68 * z);
          // Twisted rope braid diagonal ribbing
          if (twistFreq) {
            const along = (s * 0.7) + ((-uy * ox + ux * oy) * 1.3);
            lit += Math.sin(along * twistFreq) * 0.16;
          }
          // Dotted leather cuff stitching
          if (stitch && ((s % 5) < 2) && Math.abs(ox * (-uy) + oy * ux) < 0.75) {
            put(cx + ox, cy + oy, rgb("#6b525a"));
            continue;
          }
          put(cx + ox, cy + oy, sample(ramp, lit, bayer(Math.round(cx + ox), Math.round(cy + oy)) * 0.1));
        }
      }
    }
  }

  function ropeCurve(pts, r, twist) {
    for (let i = 0; i < pts.length - 1; i++) {
      capsule(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, LACE, twist, false);
    }
  }

  // Sculpted leather lobe with authentic pebbled grain & crease shadows
  function leatherOval(cx, cy, rx, ry, rot, ramp, specHi, creaseSide) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const pad = Math.ceil(Math.max(rx, ry) + 2);
    const y0 = Math.max(6, Math.floor(cy - pad)), y1 = Math.min(N - 7, Math.ceil(cy + pad));
    const x0 = Math.max(6, Math.floor(cx - pad)), x1 = Math.min(N - 7, Math.ceil(cx + pad));
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const dx = px - cx, dy = py - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        // Pebbled cowhide grain
        const pebble = (noise(px * 0.55, py * 0.55) - 0.5) * 0.09 + (hash(px, py) - 0.5) * 0.035;
        let lit = 0.19 + 0.78 * Math.max(0, -0.45 * nx - 0.54 * ny + 0.71 * z);
        // Subtle glossy stretched leather arc on knuckle dome
        if (specHi) {
          const sp = Math.hypot(nx + 0.34, ny + 0.42);
          if (sp < 0.46) lit += (0.46 - sp) * 0.52;
        }
        // Ambient rim reflection along bottom leather curl
        if (ny > 0.62 && d2 > 0.55) lit += 0.10;
        // Faint leather seam/wrinkle shadow
        if (creaseSide && Math.abs(u - creaseSide * 0.42) < 0.06 && v > -0.25 && v < 0.55) {
          lit -= 0.16;
        }
        let c = sample(ramp, lit + pebble, bayer(px, py) * 0.14);
        if (specHi && Math.hypot(nx + 0.36, ny + 0.44) < 0.14) c = mix(c, W, 0.55);
        put(px, py, c);
      }
    }
  }

  function drawGlove(side, pivotX, pivotY, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    function xf(lx, ly) {
      return [pivotX + (lx * side) * ca - ly * sa, pivotY + (lx * side) * sa + ly * ca];
    }

    // Wrist cuff cylinder with stitched cream patch & piping
    const wrist = xf(0, 44);
    leatherOval(wrist[0], wrist[1], 19.0, 14.0, ang, LEATHER, false, 0);
    // Piped leather wrist trim ring
    const trim0 = xf(-17, 54), trim1 = xf(17, 54);
    capsule(trim0[0], trim0[1], trim1[0], trim1[1], 2.8, [LEATHER[0], LEATHER[2], LEATHER[4]], 0, false);
    // Cream lace-up wrist label strap
    const b0 = xf(-15, 42), b1 = xf(15, 42);
    capsule(b0[0], b0[1], b1[0], b1[1], 5.2, CUFF_W, 0, true);
    // Brass eyelets & criss-cross laces
    for (const ey of [36, 42, 48]) {
      const eL = xf(-5, ey), eR = xf(5, ey);
      put(eL[0], eL[1], BRASS); put(eL[0] + 1, eL[1], BRASS);
      put(eR[0], eR[1], BRASS); put(eR[0] + 1, eR[1], BRASS);
    }
    const lc0 = xf(-5, 36), lc1 = xf(5, 42), lc2 = xf(-5, 48), lc3 = xf(5, 36), lc4 = xf(-5, 42), lc5 = xf(5, 48);
    capsule(lc0[0], lc0[1], lc1[0], lc1[1], 1.5, LACE, 0.9, false);
    capsule(lc3[0], lc3[1], lc4[0], lc4[1], 1.5, LACE, 0.9, false);
    capsule(lc4[0], lc4[1], lc5[0], lc5[1], 1.5, LACE, 0.9, false);
    capsule(lc1[0], lc1[1], lc2[0], lc2[1], 1.5, LACE, 0.9, false);
    commit(LINE_L, LINE_L_LIT);

    // Main padded boxing fist dome
    const fist = xf(0, 76);
    const knuc = xf(1.5, 90);
    leatherOval(fist[0], fist[1], 22.8, 27.5, ang - side * 0.08, LEATHER, true, -0.45);
    leatherOval(knuc[0], knuc[1], 20.5, 16.5, ang - side * 0.08, LEATHER, true, 0);

    // Crisp glossy stretched-leather knuckle sheen strokes
    for (let k = -2; k <= 2; k++) {
      const s0 = xf(12 - k * 1.2, 65 + k * 4.8);
      const s1 = xf(6.8 - k * 1.2, 66.5 + k * 4.8);
      capsule(s0[0], s0[1], s1[0], s1[1], Math.abs(k) <= 1 ? 1.8 : 1.2, [LEATHER[6], LEATHER[8], W], 0, false);
    }
    // Deep folded leather palm-to-fist crease
    const cr0 = xf(-11.0, 69), cr1 = xf(-8.5, 91);
    capsule(cr0[0], cr0[1], cr1[0], cr1[1], 1.8, [LEATHER[0], LEATHER[1]], 0, false);
    // Subtle stitching seam along outer contour
    for (let k = 0; k < 6; k++) {
      const t = k / 5;
      const p0 = xf(-12 + t * 3.5, 69 + t * 23);
      put(p0[0], p0[1], mix(LEATHER[0], LEATHER[4], 0.4));
    }
    // Tiny leather vent holes along inner palm
    for (let k = 0; k < 3; k++) {
      const v = xf(-4 + k * 3.2, 74 + k * 3.6);
      put(v[0], v[1], LEATHER[0]); put(v[0] + 1, v[1], LEATHER[0]);
    }
    commit(LINE_L, LINE_L_LIT);

    // Rounded thumb tucked neatly on the inner side facing the partner glove
    const thumb = xf(-17.5, 73);
    leatherOval(thumb[0], thumb[1], 10.6, 17.0, ang + side * 0.22, LEATHER, true, 0);
    // Attached leather thumb-lock strap bridge
    const tl0 = xf(-9.5, 73), tl1 = xf(-14.5, 73);
    capsule(tl0[0], tl0[1], tl1[0], tl1[1], 2.0, [LEATHER[1], LEATHER[3]], 0, false);
    // Crisp specular arc on thumb tip
    const th0 = xf(-20, 65), th1 = xf(-21.2, 74);
    capsule(th0[0], th0[1], th1[0], th1[1], 1.4, [LEATHER[7], W], 0, false);
    commit(LINE_L, LINE_L_LIT);
  }

  function drawImpact(cx, cy, r) {
    if (r < 2) return;
    const rays = 8;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2 + 0.15;
      const d1 = r * (i % 2 === 0 ? 1.15 : 0.78);
      const d0 = d1 * 0.35;
      capsule(cx + Math.cos(a) * d0, cy + Math.sin(a) * d0, cx + Math.cos(a) * d1, cy + Math.sin(a) * d1, i % 2 === 0 ? 2.1 : 1.5, [GOLD, W], 0, false);
    }
    commit(rgb("#7a4612"), rgb("#9e621c"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;
    // Positive angL tilts bottom fist LEFT; negative angR tilts bottom fist RIGHT
    const knock = Math.sin(p) * 0.11;
    const angL = 0.17 - knock;
    const angR = -0.17 + knock;

    const anchorX = 82, anchorY = 26;
    const cuffLx = anchorX - 15 - Math.sin(angL) * 40;
    const cuffLy = anchorY + 8 + Math.cos(angL) * 40;
    const cuffRx = anchorX + 15 - Math.sin(angR) * 40;
    const cuffRy = anchorY + 8 + Math.cos(angR) * 40;

    // Braided hanging loop & hanging bow lace ends
    ropeCurve([
      [anchorX - 22, anchorY + 28],
      [anchorX - 22, anchorY + 12],
      [anchorX - 12, anchorY - 1],
      [anchorX, anchorY - 4],
      [anchorX + 12, anchorY - 1],
      [anchorX + 22, anchorY + 12],
      [anchorX + 22, anchorY + 28]
    ], 3.0, 0.9);
    ropeCurve([[anchorX - 20, anchorY + 28], [cuffLx, cuffLy]], 2.7, 0.9);
    ropeCurve([[anchorX + 20, anchorY + 28], [cuffRx, cuffRy]], 2.7, 0.9);
    ropeCurve([[anchorX - 22, anchorY + 26], [anchorX - 30, anchorY + 34], [anchorX - 33, anchorY + 44]], 2.0, 1.0);
    ropeCurve([[anchorX + 22, anchorY + 26], [anchorX + 30, anchorY + 34], [anchorX + 33, anchorY + 44]], 2.0, 1.0);
    commit(LINE_ROPE, rgb("#7d624c"));

    // Pair of distinct leather boxing gloves swinging inward to tap knuckles
    drawGlove(-1, anchorX - 15, anchorY + 8, angL);
    drawGlove(1, anchorX + 15, anchorY + 8, angR);

    // Impact burst right when gloves knock together
    if (f >= 7 && f <= 17) {
      const k = Math.sin(((f - 7) / 10) * Math.PI);
      drawImpact(82, 108, 5 + k * 12.0);
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_boxing_gloves_hi;
},
function(){
const sport_kickboard_swim_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const FOAM = [
    "#0f4382", "#1661b5", "#1f84db", "#3ba9f2",
    "#68ccfc", "#9de3ff", "#cdf3ff", "#f0fbff"
  ].map(rgb);
  const FOAM_SIDE = [rgb("#0a2c5c"), rgb("#135096"), rgb("#e8f4fc")];
  const STRIPE = [rgb("#0b529e"), rgb("#1a89db"), rgb("#7ee0ff"), rgb("#ffffff")];
  const WATER = [
    "#073466", "#0e58a3", "#1882d4", "#36b4f5",
    "#7ae3ff", "#c4f6ff", "#ffffff"
  ].map(rgb);
  const LINE_BOARD = rgb("#122e59");
  const LINE_BOARD_LIT = rgb("#2d669e");
  const LINE_WATER = rgb("#0d3666");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
      if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
      if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
    }
  }
  function commit(darkEdge, litEdge) {
    if (bx1 < bx0) return;
    const ax = Math.max(4, bx0 - 1), bx = Math.min(N - 5, bx1 + 1);
    const ay = Math.max(4, by0 - 1), by = Math.min(N - 5, by1 + 1);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    for (let y = ay; y <= by; y++) {
      const row = y * N;
      tmp.fill(0, row + ax, row + bx + 1);
      mask.fill(0, row + ax, row + bx + 1);
    }
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Ergonomic curved swim kickboard SDF in local board coordinates
  function boardMask(lx, ly) {
    if (ly < -50 || ly > 46) return false;
    const t = (ly + 50) / 96;
    const halfW = ly < -14
      ? 23.5 + 20.5 * Math.sqrt(Math.max(0, 1 - Math.pow((ly + 14) / 36, 2)))
      : 44.0 - (t - 0.375) * 8.2;
    if (ly > 32) {
      const cx = halfW - 13.0, cy = 46 - 13.0;
      if (Math.abs(lx) > cx) {
        const dx = Math.abs(lx) - cx, dy = ly - cy;
        return dx * dx + dy * dy <= 13.0 * 13.0;
      }
    }
    return Math.abs(lx) <= halfW;
  }

  function gripSlotDist(lx, ly) {
    const span = 12.6;
    const sy = ly + 31.5 + Math.abs(lx) * 0.085;
    const dx = Math.max(0, Math.abs(lx) - span);
    return Math.hypot(dx, sy);
  }

  // Precompute local closed-cell EVA foam stipple map once at init for fast <0.8ms rendering
  const foamMap = new Float32Array(112 * 112);
  for (let y = 0; y < 112; y++) {
    for (let x = 0; x < 112; x++) {
      const lx = x - 56, ly = y - 56;
      foamMap[y * 112 + x] = (noise(lx * 0.65, ly * 0.65) - 0.5) * 0.11 + (hash(x, y) - 0.5) * 0.04;
    }
  }
  function getFoam(lx, ly) {
    const ix = clamp(Math.round(lx + 56), 0, 111), iy = clamp(Math.round(ly + 56), 0, 111);
    return foamMap[iy * 112 + ix];
  }

  function drawBoard(cx, cy, ang, wavePh) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const x0 = Math.max(8, Math.floor(cx - 64)), x1 = Math.min(N - 9, Math.ceil(cx + 70));
    const y0 = Math.max(8, Math.floor(cy - 62)), y1 = Math.min(N - 9, Math.ceil(cy + 66));

    // Single fast screen-space pass evaluating top surface OR 3-layer sandwiched rim!
    for (let py = y0; py <= y1; py++) {
      const dy = py - cy;
      for (let px = x0; px <= x1; px++) {
        const dx = px - cx;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const onTop = boardMask(lx, ly);
        const gDist = onTop ? gripSlotDist(lx, ly) : 99;
        if (onTop && gDist >= 6.4) {
          let grad = 0.72 - lx * 0.007 - ly * 0.0085;
          const cell = getFoam(lx, ly);
          const thumbL = Math.hypot(lx + 27, (ly + 14) * 0.55);
          const thumbR = Math.hypot(lx - 27, (ly + 14) * 0.55);
          if (thumbL < 7.5) grad -= (1 - thumbL / 7.5) * 0.14;
          if (thumbR < 7.5) grad -= (1 - thumbR / 7.5) * 0.14;
          let c = sample(FOAM, grad + cell, bayer(px, py) * 0.12);

          const diag = ly - lx * 0.34;
          const w1 = Math.sin((lx * 0.13) + wavePh * 1.4) * 4.2;
          if (Math.abs(diag - (-6 + w1)) < 4.6) {
            c = mix(STRIPE[3], FOAM[6], Math.max(0, (cell + 0.05) * 1.4));
          } else if (Math.abs(diag - (1.2 + w1)) < 2.6) {
            c = STRIPE[1];
          } else if (Math.abs(diag - (14.5 + w1)) < 4.2) {
            c = mix(STRIPE[2], FOAM[5], Math.max(0, cell));
          } else if (Math.abs(diag - (20.2 + w1)) < 2.2) {
            c = STRIPE[0];
          } else if (diag > 24) {
            c = sample(FOAM, grad - 0.14 + cell, bayer(px, py) * 0.1);
          }

          if (!boardMask(lx - 2.8, ly - 2.8) && ly < 22 && lx < 18) c = mix(c, W, 0.78);
          if (!boardMask(lx + 2.8, ly + 2.8)) c = mix(c, FOAM[0], 0.55);
          if (gDist < 9.4) {
            c = (lx * 0.25 + (ly + 31.5) > 0) ? mix(c, W, 0.65) : mix(c, FOAM[0], 0.65);
          }
          put(px, py, c);
        } else {
          // Check sandwiched 3-layer side thickness (outer blue, white core, dark blue base)
          if (boardMask(lx - 4.4, ly - 5.0) && gripSlotDist(lx - 4.4, ly - 5.0) >= 6.4) {
            put(px, py, mix(FOAM_SIDE[2], FOAM[3], ly > 20 ? 0.35 : 0.12));
          } else if (boardMask(lx - 2.2, ly - 2.5) && gripSlotDist(lx - 2.2, ly - 2.5) >= 6.4) {
            put(px, py, mix(FOAM_SIDE[1], W, clamp(getFoam(lx, ly) + 0.1, 0, 0.22)));
          } else if (boardMask(lx - 8.2, ly - 9.4) && gripSlotDist(lx - 8.2, ly - 9.4) >= 6.4) {
            put(px, py, mix(FOAM_SIDE[0], W, clamp(getFoam(lx, ly), 0, 0.16)));
          } else if (boardMask(lx - 6.2, ly - 7.1) && gripSlotDist(lx - 6.2, ly - 7.1) >= 6.4) {
            put(px, py, mix(FOAM_SIDE[1], FOAM_SIDE[0], 0.45));
          }
        }
      }
    }
    commit(LINE_BOARD, LINE_BOARD_LIT);
  }

  // Stylized multi-tier dynamic swimming pool splash waves
  function drawWaves(phase) {
    const x0 = 15, x1 = 149;
    for (let x = x0; x <= x1; x++) {
      const u = (x - 82) / 67;
      const env = Math.max(0, 1 - Math.pow(Math.abs(u), 2.3));
      const crest = 117.5 + Math.sin(x * 0.105 - phase) * 5.8 + Math.sin(x * 0.21 + phase * 1.6) * 2.1 - env * 5.2;
      const bot = 138.0 + env * 7.2 + Math.cos(x * 0.095 + phase) * 1.6;
      const span = Math.max(1, bot - crest);
      for (let y = Math.floor(crest); y <= Math.ceil(bot); y++) {
        const d = (y - crest) / span;
        const foamNoise = noise(x * 0.24 - phase * 0.8, y * 0.3);
        let c;
        if (y < crest + 3.4 + (foamNoise - 0.5) * 2.2) {
          c = W;
        } else if (y < crest + 6.8 + foamNoise * 2.0) {
          c = WATER[5];
        } else {
          let lit = 0.84 - d * 0.78 + (foamNoise - 0.5) * 0.14;
          c = sample(WATER, lit, bayer(x, y) * 0.14);
        }
        // Dancing caustic pool glint ribbons inside deeper swell
        if (Math.sin(x * 0.16 + phase * 1.8) > 0.62 && y >= crest + 8.5 && y <= crest + 12.0) {
          c = WATER[4];
        }
        if (Math.cos(x * 0.22 - phase * 1.2) > 0.78 && d > 0.55 && d < 0.72) {
          c = WATER[3];
        }
        put(x, y, c);
      }
    }
    commit(LINE_WATER, rgb("#2e73b8"));
  }

  function droplet(cx, cy, r) {
    if (r < 2) return;
    const ry = r * 1.32;
    const irx = Math.ceil(r + 1), iry = Math.ceil(ry + 1);
    for (let dy = -iry; dy <= iry; dy++) {
      for (let dx = -irx; dx <= irx; dx++) {
        const w = dy < 0 ? r * Math.max(0.22, 1 + dy / ry) : r;
        const d2 = (dx / w) * (dx / w) + (dy / ry) * (dy / ry);
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const lit = 0.4 + 0.65 * Math.max(0, -0.45 * dx / w - 0.55 * dy / ry + 0.65 * z);
        let c = sample(WATER, lit, 0);
        if (dx < -r * 0.15 && dy < -ry * 0.05) c = W;
        put(cx + dx, cy + dy, c);
      }
    }
    commit(LINE_WATER, rgb("#3b88c9"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const bobY = Math.sin(p) * 4.6;
    const bobX = Math.cos(p) * 2.2;
    const ang = -0.32 + Math.sin(p - 0.5) * 0.08;

    drawBoard(79 + bobX, 74 + bobY, ang, p);
    drawWaves(p * 2);

    const a1 = p;
    droplet(23 + Math.sin(a1) * 4.5, 96 - Math.abs(Math.sin(a1)) * 20, 3.2 + Math.abs(Math.sin(a1)) * 2.0);
    const a2 = ((f + 16) % 48) / 48 * Math.PI * 2;
    droplet(139 + Math.cos(a2) * 4.5, 96 - Math.abs(Math.sin(a2)) * 22, 3.0 + Math.abs(Math.sin(a2)) * 2.1);
    const a3 = ((f + 32) % 48) / 48 * Math.PI * 2;
    droplet(125 + Math.sin(a3) * 3.0, 50 - Math.abs(Math.sin(a3)) * 12, 2.3 + Math.abs(Math.sin(a3)) * 1.8);

    // Subtle crisp sparkle glint near nose corner
    const s = (f - 10 + 48) % 48;
    if (s < 8) {
      const r = [0, 3, 5, 7, 5, 3, 1, 0][s];
      if (r >= 1) {
        for (let k = -r; k <= r; k++) {
          put(39 + k, 34, W); put(39, 34 + k, W);
        }
        commit(rgb("#3376b0"), rgb("#3376b0"));
      }
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_kickboard_swim_hi;
},
function(){
const sport_skate_board_blue_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const BLUE = [
    "#0c2963", "#124296", "#1866cc", "#2e94f0",
    "#5ec2ff", "#9ee0ff", "#d4f4ff"
  ].map(rgb);
  const PLY_WOOD = [rgb("#8a5d3b"), rgb("#c9986b"), rgb("#e8c39b")];
  const GRIP = [rgb("#1a1e2b"), rgb("#293042"), rgb("#3d465e"), rgb("#596480")];
  const METAL = [rgb("#39445c"), rgb("#5f6f8f"), rgb("#91a4c4"), rgb("#cbd8ed"), rgb("#f0f5fc")];
  const URETHANE = [
    "#6e3106", "#a85609", "#de8a0f", "#f7b81e",
    "#ffd94a", "#fff199", "#ffffff"
  ].map(rgb);
  const BUSH = rgb("#e63e49");
  const LINE_DARK = rgb("#1c1c36");
  const LINE_LIT = rgb("#3f5482");
  const DUST = rgb("#c9eeff");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
      if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
      if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
    }
  }
  function commit(darkEdge, litEdge) {
    if (bx1 < bx0) return;
    const ax = Math.max(4, bx0 - 1), bx = Math.min(N - 5, bx1 + 1);
    const ay = Math.max(4, by0 - 1), by = Math.min(N - 5, by1 + 1);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    for (let y = ay; y <= by; y++) {
      const row = y * N;
      tmp.fill(0, row + ax, row + bx + 1);
      mask.fill(0, row + ax, row + bx + 1);
    }
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function capsule(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0;
    const n = Math.max(2, Math.ceil(Math.hypot(dx, dy) * 1.4));
    const ir = Math.ceil(r + 1);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          const d2 = (ox * ox + oy * oy) / (r * r);
          if (d2 > 1) continue;
          const lit = 0.28 + 0.7 * Math.max(0, -0.4 * ox / r - 0.6 * oy / r + 0.65 * Math.sqrt(1 - d2));
          put(cx + ox, cy + oy, sample(ramp, lit, 0));
        }
      }
    }
  }

  function drawWheel(cx, cy, r, spinAng, isBack) {
    const rad = isBack ? r * 0.91 : r;
    const ir = Math.ceil(rad + 1);
    const y0 = Math.floor(cy - ir), y1 = Math.ceil(cy + ir);
    const x0 = Math.floor(cx - ir), x1 = Math.ceil(cx + ir);
    // Side tread thickness ellipse behind face for genuine 3D wheel width
    for (let py = y0; py <= y1; py++) {
      for (let px = x0 - 4; px <= x1 + 4; px++) {
        const u = (px - (cx + 3.8)) / rad;
        const v = (py - (cy - 1.2)) / rad;
        if (u * u + v * v > 1) continue;
        const z = Math.sqrt(1 - u * u - v * v);
        const lit = (isBack ? 0.08 : 0.22) + 0.56 * Math.max(0, -0.35 * u - 0.55 * v + 0.65 * z);
        put(px, py, sample(URETHANE, lit, bayer(px, py) * 0.1));
      }
    }
    // Front urethane wheel face with curved lip, metallic bearing shield, spinning spokes & hex nut
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const u = (px - cx) / rad, v = (py - cy) / rad;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const d = Math.sqrt(d2), z = Math.sqrt(1 - d2);
        let lit = (isBack ? 0.12 : 0.28) + 0.72 * Math.max(0, -0.45 * u - 0.54 * v + 0.70 * z);
        let c;
        if (d < 0.20) {
          c = METAL[isBack ? 1 : 2];
          if (Math.hypot(u + 0.06, v + 0.06) < 0.08) c = W;
        } else if (d < 0.30) {
          // Brushed steel axle locknut collar
          c = METAL[isBack ? 0 : 1];
        } else if (d < 0.48) {
          // Metallic ball-bearing race & spinning grease shield dots
          const ang = Math.atan2(v, u) + spinAng;
          const shield = Math.sin(ang * 5) > 0.35;
          c = METAL[isBack ? (shield ? 1 : 0) : (shield ? 3 : 2)];
        } else {
          // Bright translucent-yellow street urethane wheel
          const ang = Math.atan2(v, u) + spinAng;
          const spoke = Math.sin(ang * 4) > 0.58;
          if (d > 0.80) lit += 0.08;
          if (spoke && d > 0.52 && d < 0.82) lit += isBack ? -0.18 : (v < 0 ? 0.24 : -0.22);
          c = sample(URETHANE, lit, bayer(px, py) * 0.12);
          if (d > 0.80 && u < 0.15 && v < 0.15 && !isBack) c = mix(c, W, 0.45);
          if (Math.hypot(u + 0.48, v + 0.48) < 0.14 && !isBack) c = W;
        }
        put(px, py, c);
      }
    }
    commit(LINE_DARK, LINE_LIT);
  }

  function kickLift(u) {
    if (u < -0.60) {
      const t = (-0.60 - u) / 0.40;
      return -t * t * 14.5;
    }
    if (u > 0.60) {
      const t = (u - 0.60) / 0.40;
      return -t * t * 16.5;
    }
    return 0;
  }

  function drawDeck(cx, cy, tilt) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    function xf(lx, ly) {
      return [cx + lx * ct - ly * st, cy + lx * st + ly * ct];
    }

    // 7-ply maple wood & vivid blue laminated deck with mineral grip tape sparkle
    for (let u = -1; u <= 1; u += 0.014) {
      const lx = u * 63;
      const halfW = 21.5 * Math.sqrt(Math.max(0.05, 1 - Math.pow(Math.max(0, Math.abs(u) - 0.58) / 0.44, 2)));
      const ly = kickLift(u);
      for (let w = -halfW; w <= halfW; w += 0.92) {
        const [px, py] = xf(lx + w * 0.46, w * 0.42 + ly);
        const ix = Math.round(px), iy = Math.round(py);
        const isRail = w < -halfW + 3.0 || w > halfW - 3.0;
        const isFrontEdge = w > halfW - 1.6;
        // Top mineral grip tape surface
        const gRand = hash(ix, iy);
        let tc = gRand > 0.86 ? GRIP[3] : (gRand > 0.55 ? GRIP[2] : (gRand > 0.22 ? GRIP[1] : GRIP[0]));
        if (Math.abs(u) < 0.035 && Math.abs(w) < halfW * 0.86) tc = BLUE[3];
        if (isRail) tc = BLUE[w < 0 ? 5 : 3];
        put(ix, iy, tc);
        put(ix, iy + 1, tc);
        // Only paint 7-ply laminate thickness along exposed front rail & nose/tail edge!
        if (isFrontEdge || Math.abs(u) > 0.95) {
          put(ix, iy + 2, Math.abs(u) < 0.5 ? mix(BLUE[5], W, 0.35) : BLUE[4]);
          put(ix, iy + 3, PLY_WOOD[2]);
          put(ix, iy + 4, BLUE[3]);
          put(ix, iy + 5, PLY_WOOD[1]);
          put(ix, iy + 6, BLUE[2]);
          put(ix, iy + 7, Math.abs(u) < 0.48 ? BLUE[4] : BLUE[1]);
          put(ix, iy + 8, BLUE[0]);
        }
      }
    }

    // 8 chrome deck hardware mounting bolts (4 nose + 4 tail)
    for (const bx of [-30, 30]) {
      for (const bw of [-5.2, 5.2]) {
        const [px, py] = xf(bx + bw * 0.46, bw * 0.42 + kickLift(bx / 63));
        put(px, py, METAL[4]); put(px + 1, py, METAL[3]);
        put(px, py + 1, METAL[2]); put(px + 1, py + 1, METAL[1]);
      }
    }
    commit(LINE_DARK, LINE_LIT);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const spin = p * 4;
    const hop = Math.abs(Math.sin(p * 2)) * 9.0;
    const cx = 83, cy = 81 - hop;
    const tilt = -0.10 + Math.sin(p * 2 - 0.5) * 0.072;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    function xf(lx, ly) {
      return [cx + lx * ct - ly * st, cy + lx * st + ly * ct];
    }

    // Back aluminum trucks + bushings + rear yellow urethane wheels
    const wBL = xf(-19, 28), wBR = xf(44, 28);
    const tBL = xf(-28, 12), tBR = xf(33, 12);
    capsule(tBL[0], tBL[1], wBL[0], wBL[1], 4.2, METAL);
    capsule(tBR[0], tBR[1], wBR[0], wBR[1], 4.2, METAL);
    put(tBL[0] + 2, tBL[1] + 4, BUSH); put(tBR[0] + 2, tBR[1] + 4, BUSH);
    commit(LINE_DARK, LINE_LIT);
    drawWheel(wBL[0], wBL[1], 13.0, spin, true);
    drawWheel(wBR[0], wBR[1], 13.0, spin, true);

    drawDeck(cx, cy, tilt);

    // Front aluminum trucks + kingpin bushings + front yellow urethane wheels
    const wFL = xf(-39, 32), wFR = xf(22, 32);
    const tFL = xf(-32, 13), tFR = xf(29, 13);
    capsule(tFL[0], tFL[1], wFL[0], wFL[1], 4.6, METAL);
    capsule(tFR[0], tFR[1], wFR[0], wFR[1], 4.6, METAL);
    for (const tb of [tFL, tFR]) {
      put(tb[0], tb[1] + 5, BUSH); put(tb[0] + 1, tb[1] + 5, BUSH);
      put(tb[0], tb[1] + 6, BUSH); put(tb[0] + 1, tb[1] + 6, BUSH);
    }
    commit(LINE_DARK, LINE_LIT);
    drawWheel(wFL[0], wFL[1], 14.5, spin, false);
    drawWheel(wFR[0], wFR[1], 14.5, spin, false);

    // Kinetic speed streaks streaming behind wheels
    for (let i = 0; i < 3; i++) {
      const k = ((f + i * 16) % 48) / 48;
      if (k < 0.5) {
        const len = Math.round(14 * (1 - k * 2));
        const sx = 28 - Math.round(k * 16);
        const sy = 104 + i * 9 - Math.round(hop * 0.3);
        for (let d = 0; d < len; d++) {
          put(sx - d, sy, d < 3 ? W : DUST);
          if (len > 6 && d < len - 2) put(sx - d, sy + 1, DUST);
        }
      }
    }
    commit(rgb("#3671a8"), rgb("#4a91c9"));

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_skate_board_blue_hi;
},
function(){
const sport_whistle_silver_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const CHROME = [
    "#29324a", "#435273", "#64789c", "#8ea4c7",
    "#bacce6", "#dde7f7", "#f2f6ff", "#ffffff"
  ].map(rgb);
  const BRASS = [
    "#542d0a", "#854b10", "#b87416", "#e0a528", "#ffcf4a", "#fff099", "#ffffff"
  ].map(rgb);
  const STRAP = [
    "#470a18", "#6e1022", "#9e192d", "#cc2836", "#eb4648", "#ff756b", "#ffb8ad"
  ].map(rgb);
  const WAVE = [rgb("#52b8f5"), rgb("#9ce2ff"), rgb("#dcf7ff"), rgb("#ffffff")];
  const SLOT = rgb("#181c2e");
  const W = rgb("#ffffff");
  const LINE_MTL = rgb("#21263d");
  const LINE_MTL_LIT = rgb("#526487");
  const LINE_RED = rgb("#380a18");
  const LINE_WAVE = rgb("#2a6ba6");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  // Woven scarlet braided neck lanyard with delicate cream stitching along both edges
  function drawLanyard(cx, cy, rx, ry, halfW, sway) {
    const steps = 140;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const sx = cx + Math.cos(a) * rx + Math.sin(a) * sway;
      const sy = cy + Math.sin(a) * ry;
      const tx = -Math.sin(a) * rx;
      const ty = Math.cos(a) * ry;
      const len = Math.hypot(tx, ty) || 1;
      const nx = -ty / len, ny = tx / len;
      const frontSide = Math.sin(a) > 0;
      for (let w = -halfW; w <= halfW; w += 0.55) {
        const u = (w / halfW + 1) * 0.5;
        let lit = frontSide ? (0.76 - u * 0.50) : (0.50 - u * 0.42);
        // Subtle woven herringbone strap fiber
        const weave = (((Math.round(i + w) & 2) === 0) ? 0.055 : -0.055);
        let c = sample(STRAP, lit + weave, bayer(Math.round(sx + nx * w), Math.round(sy + ny * w)) * 0.12);
        // Fine edge seam stitching
        if (Math.abs(Math.abs(w) - (halfW - 1.3)) < 0.42 && ((i >> 1) & 1) === 0 && frontSide) {
          c = STRAP[6];
        }
        put(sx + nx * w, sy + ny * w, c);
      }
    }
    commit(LINE_RED, rgb("#7a1b2b"));
  }

  // Chrome referee pea whistle with authentic horizon-band metallic reflections
  function drawWhistle(cx, cy, ang, gleam) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    function xf(lx, ly) {
      return [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    }

    // Brass swivel ring loop & collar stud on rear
    const ringC = xf(-36, 4.5);
    for (let a = 0; a < Math.PI * 2; a += 0.04) {
      const cos = Math.cos(a), sin = Math.sin(a);
      for (let t = -3.0; t <= 3.0; t += 0.55) {
        const lit = 0.52 - 0.34 * cos - 0.42 * sin + (1 - Math.abs(t) / 3) * 0.18;
        put(ringC[0] + cos * (10.5 + t), ringC[1] + sin * (10.5 + t), sample(BRASS, lit, 0));
      }
    }
    // Small brass rivet collar attaching ring
    const colC = xf(-28, 3.5);
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        if (ox * ox + oy * oy <= 20) {
          put(colC[0] + ox, colC[1] + oy, sample(BRASS, 0.55 - oy * 0.08, 0));
        }
      }
    }
    commit(rgb("#3d2208"), rgb("#784915"));

    // Tapered chrome mouthpiece tube extending right-upward
    for (let lx = -6; lx <= 44; lx += 0.55) {
      const t = (lx + 6) / 50;
      const yTop = -24.5 + t * 10.6;
      const yBot = 2.0 - t * 5.2;
      for (let ly = yTop; ly <= yBot; ly += 0.55) {
        const v = (ly - yTop) / (yBot - yTop);
        // Classic chrome cylinder reflection bands (sky, dark horizon line, bright bounce!)
        let lit = 0.85 - v * 0.62;
        if (v > 0.14 && v < 0.28) lit = 0.96;
        else if (v > 0.44 && v < 0.56) lit = 0.24;
        else if (v > 0.66 && v < 0.82) lit = 0.58;
        if (Math.abs(lx - (18 + gleam * 18)) < 5.5) lit += 0.26;
        const micro = (hash(Math.round(lx), Math.round(ly)) - 0.5) * 0.03;
        const [px, py] = xf(lx, ly);
        let c = sample(CHROME, lit + micro, bayer(Math.round(px), Math.round(py)) * 0.10);
        // Mouthpiece dark blow slot on tip edge
        if (t > 0.91 && v > 0.24 && v < 0.76) c = SLOT;
        // Raised lip stop ridge on mouthpiece tip
        if (t > 0.85 && t <= 0.91 && v < 0.85) c = mix(c, W, 0.35);
        put(px, py, c);
      }
    }

    // Rounded chrome resonant chamber sphere with air-split slot & internal pea shadow
    const rX = 28.5, rY = 28.0;
    for (let ly = -rY - 1; ly <= rY + 1; ly += 0.55) {
      for (let lx = -34; lx <= 24; lx += 0.55) {
        const dx = (lx + 5) / rX, dy = ly / rY;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        // Environment-mapped spherical chrome shading
        let lit = 0.22 + 0.78 * Math.max(0, -0.45 * dx - 0.60 * dy + 0.66 * z);
        const horiz = dy + 0.15 * dx;
        if (horiz > -0.06 && horiz < 0.12) lit *= 0.42; // dark horizon reflection band
        if (horiz >= 0.12 && horiz < 0.34) lit += 0.22; // bright ground bounce reflection
        if (dx * -0.5 + dy * -0.66 > 0.54 && d2 < 0.70) lit += 0.34;
        if (Math.abs(dx - gleam * 0.52) < 0.14 && dy < 0.24) lit += 0.24;
        const [px, py] = xf(lx, ly);
        let c = sample(CHROME, lit, bayer(Math.round(px), Math.round(py)) * 0.10);
        // Subtle warm bounce of the red lanyard onto the bottom of the chrome sphere!
        if (dy > 0.66 && d2 < 0.96) {
          c = mix(c, rgb("#d95964"), clamp((dy - 0.66) * 1.1, 0, 0.30));
        }
        // Dark sculpted fipple air-split slot at top
        if (dx > -0.26 && dx < 0.36 && dy > -0.96 && dy < -0.68) {
          c = dy > -0.76 ? rgb("#3a4463") : SLOT;
        }
        // Subtle side seam line around chamber
        if (Math.abs(d2 - 0.82) < 0.045 && dy > -0.6) c = mix(c, CHROME[0], 0.32);
        // Mirror specular highlight patch
        if (Math.hypot(dx + 0.35, dy + 0.38) < 0.22) c = W;
        else if (Math.hypot(dx + 0.52, dy + 0.12) < 0.09) c = mix(c, W, 0.7);
        put(px, py, c);
      }
    }
    commit(LINE_MTL, LINE_MTL_LIT);
  }

  function soundWave(ox, oy, rad, span, thick, colIdx) {
    const steps = Math.max(18, Math.ceil(rad * span * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = -span * 0.5 + (i / steps) * span - 0.34;
      const cx = ox + Math.cos(a) * rad;
      const cy = oy + Math.sin(a) * rad;
      const taper = thick * (0.65 + 0.45 * Math.sin((i / steps) * Math.PI));
      for (let t = -taper; t <= taper; t += 0.55) {
        const edge = Math.abs(t) > taper * 0.55;
        put(cx + Math.cos(a) * t, cy + Math.sin(a) * t, edge ? WAVE[Math.max(0, colIdx - 1)] : WAVE[colIdx]);
      }
    }
    commit(LINE_WAVE, rgb("#4f91cc"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const blow = 0.5 + 0.5 * Math.sin(p * 2);
    const jitterY = Math.round(Math.sin(f * 1.9) * blow * 2.0);
    const sway = Math.sin(p) * 3.8;
    const ang = -0.30 + Math.sin(p * 2) * 0.04;

    drawLanyard(58 + sway * 0.5, 108, 27, 32, 6.2, sway);
    drawWhistle(68, 63 + jitterY, ang, Math.sin(p));

    // Three energetic radiating sonic arcs from mouthpiece
    for (let k = 0; k < 3; k++) {
      const prog = ((f * 1.5 + k * 24) % 48) / 48;
      if (prog < 0.88) {
        const rad = 11 + prog * 36.5;
        const thick = prog < 0.52 ? 3.2 : 2.1;
        const cIdx = prog < 0.36 ? 3 : prog < 0.65 ? 2 : 1;
        soundWave(102, 46 + jitterY, rad, 1.24, thick, cIdx);
      }
    }

    // Crisp glint near sonic burst
    const s = (f - 6 + 48) % 48;
    if (s < 8) {
      const r = [0, 3, 5, 7, 5, 3, 1, 0][s];
      if (r >= 1) {
        for (let i = -r; i <= r; i++) {
          put(134 + i, 27, W); put(134, 27 + i, W);
        }
        commit(rgb("#3b7fb8"), rgb("#3b7fb8"));
      }
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_whistle_silver_hi;
},
function(){
const sport_stopwatch_gold_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const GOLD = [
    "#472006", "#6b3309", "#944e0c", "#bf7212",
    "#e39e1c", "#f7c431", "#ffe161", "#fff2a6", "#ffffff"
  ].map(rgb);
  const RED = [
    "#4a0a18", "#751226", "#ab1c2e", "#d92b36", "#f55047", "#ff8d78", "#ffd4c9"
  ].map(rgb);
  const DIAL = [
    "#9ca9c7", "#bdcae3", "#d8e2f5", "#edf2fc", "#f9fbff", "#ffffff"
  ].map(rgb);
  const HAND = rgb("#1f1a2e");
  const TICK = rgb("#332c4a");
  const SUB_RING = rgb("#7886a8");
  const GLASS = rgb("#eef7ff");
  const LINE_G = rgb("#3d1f0a");
  const LINE_G_LIT = rgb("#8a541a");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  function drawLine(x0, y0, x1, y1, r, c) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const ir = Math.ceil(r);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      if (r <= 0.8) {
        put(cx, cy, c);
      } else {
        for (let oy = -ir; oy <= ir; oy++) {
          for (let ox = -ir; ox <= ir; ox++) {
            if (ox * ox + oy * oy <= r * r) put(cx + ox, cy + oy, c);
          }
        }
      }
    }
  }

  function drawBowRing(cx, cy, ro, ri) {
    const y0 = Math.floor(cy - ro - 1), y1 = Math.ceil(cy + ro + 1);
    const x0 = Math.floor(cx - ro - 1), x1 = Math.ceil(cx + ro + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > ro || d < ri) continue;
        const tubeU = Math.abs((d - (ri + ro) * 0.5) / ((ro - ri) * 0.5));
        const lit = 0.28 + 0.62 * (1 - tubeU * 0.65) - (dx / ro) * 0.30 - (dy / ro) * 0.32;
        put(x, y, sample(GOLD, lit, bayer(x, y) * 0.1));
      }
    }
    commit(LINE_G, LINE_G_LIT);
  }

  function drawSidePusher(cx, cy, press) {
    const ang = -0.78;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const baseD = 53.5 - press * 5.2;
    for (let s = 0; s <= 17; s += 0.5) {
      const isCap = s >= 6.8;
      const half = isCap ? (s > 15 ? 8.2 : 9.8) : 6.0;
      for (let w = -half; w <= half; w += 0.5) {
        const lx = baseD + s, ly = w;
        const px = cx + lx * ca - ly * sa;
        const py = cy + lx * sa + ly * ca;
        const lit = 0.72 - (w / half) * 0.44 + (isCap && s > 13.5 ? 0.18 : 0);
        put(px, py, sample(isCap ? RED : GOLD, lit, bayer(Math.round(px), Math.round(py)) * 0.12));
      }
    }
    commit(LINE_G, LINE_G_LIT);
  }

  function drawCrown(cx, cy, press) {
    const topY = cy - 70.5 + press * 5.6;
    // Neck stem
    for (let y = Math.floor(topY + 9); y <= Math.ceil(cy - 48); y++) {
      for (let x = Math.floor(cx - 9); x <= Math.ceil(cx + 9); x++) {
        const u = (x - cx) / 9;
        put(x, y, sample(GOLD, 0.58 - u * 0.46 + (Math.abs(u + 0.35) < 0.15 ? 0.22 : 0), bayer(x, y) * 0.1));
      }
    }
    // Knurled crown cap with machined ridges
    for (let y = Math.floor(topY); y <= Math.ceil(topY + 12); y++) {
      for (let x = Math.floor(cx - 15.5); x <= Math.ceil(cx + 15.5); x++) {
        const u = (x - cx) / 15.5;
        let lit = 0.64 - u * 0.44;
        if (y > topY + 1 && y < topY + 11) {
          lit += Math.sin((x - cx) * 1.15) * 0.14; // fine knurling grooves
        }
        if (y <= topY + 1) lit += 0.22;
        if (y >= topY + 11) lit -= 0.16;
        put(x, y, sample(GOLD, lit, bayer(x, y) * 0.1));
      }
    }
    commit(LINE_G, LINE_G_LIT);
  }

  // Static case + porcelain dial baked once for super fast frame drawing!
  const caseBuf = new Uint32Array(N * N);
  const caseMask = new Uint8Array(N * N);
  const caseCX = 80, caseCY = 91, R = 53.0, faceR = 40.5;
  (function bakeCase() {
    for (let y = caseCY - R - 2; y <= caseCY + R + 2; y++) {
      for (let x = caseCX - R - 2; x <= caseCX + R + 2; x++) {
        const dx = (x - caseCX) / R, dy = (y - caseCY) / R;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const d = Math.sqrt(d2), z = Math.sqrt(1 - d2);
        const rimT = (d - 0.74) / 0.26;
        let lit = 0.26 + 0.74 * Math.max(0, -0.5 * dx - 0.56 * dy + 0.66 * z);
        // Sculpted double-stepped brushed gold bezel reflection
        const ang = Math.atan2(dy, dx);
        const radialSheen = Math.cos(ang * 2 + 1.4) * 0.12;
        if (rimT > 0.0) {
          lit += radialSheen;
          if (rimT < 0.24) lit += 0.22;
          else if (rimT > 0.45 && rimT < 0.55) lit -= 0.16;
          else if (rimT > 0.80) lit -= 0.22;
        }
        if (dx * -0.55 + dy * -0.62 > 0.56) lit += 0.22;
        let c = sample(GOLD, lit, bayer(x, y) * 0.11);
        // Inner porcelain-white dial recessed behind curved bezel shadow
        if (d <= faceR / R) {
          const fd = d / (faceR / R);
          const fdx = (x - caseCX) / faceR, fdy = (y - caseCY) / faceR;
          let dLit = 0.88 - fdx * 0.12 - fdy * 0.14;
          if (fd > 0.84) dLit -= (fd - 0.84) * 1.9;
          if (fdy < -0.45 && fd > 0.70) dLit -= 0.24; // bezel overhang cast shadow
          c = sample(DIAL, dLit, bayer(x, y) * 0.08);
          // Outer railroad track ring
          if (Math.abs(fd - 0.895) < 0.015) c = mix(c, SUB_RING, 0.75);
        } else if (d < faceR / R + 0.035) {
          // Polished gold chapter ring inner chamfer
          c = mix(c, dy < 0 ? GOLD[1] : GOLD[7], 0.55);
        }
        const i = Math.round(y) * N + Math.round(x);
        caseBuf[i] = c;
        caseMask[i] = 1;
      }
    }
  })();

  function drawCaseAndDial(cx, cy, mainAng, subAng, glassShift) {
    const oy = Math.round(cy - caseCY);
    for (let y = 34; y <= 148; y++) {
      const sy = y - oy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 24; x <= 136; x++) {
        const si = sy * N + x;
        if (!caseMask[si]) continue;
        let c = caseBuf[si];
        // Diagonal crystal glass specular sweep across recessed dial
        const fdx = (x - cx) / faceR, fdy = (y - cy) / faceR;
        const fd = Math.hypot(fdx, fdy);
        if (fd < 0.96) {
          const band = fdx * 0.72 + fdy * 0.69 - glassShift;
          if (band > -0.17 && band < 0.04) c = mix(c, GLASS, 0.72);
          else if (band > 0.10 && band < 0.15) c = mix(c, GLASS, 0.35);
        }
        put(x, y, c);
      }
    }

    // Sub-dial circle at 6 o'clock (no text, crisp micro ticks)
    const sx = cx, sy = cy + 15.0;
    for (let a = 0; a < Math.PI * 2; a += 0.07) {
      put(sx + Math.cos(a) * 10.6, sy + Math.sin(a) * 10.6, SUB_RING);
    }
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const r0 = (k % 3 === 0) ? 7.6 : 8.8;
      drawLine(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0, sx + Math.cos(a) * 10.0, sy + Math.sin(a) * 10.0, 0.55, HAND);
    }
    drawLine(sx, sy, sx + Math.sin(subAng) * 8.2, sy - Math.cos(subAng) * 8.2, 1.0, RED[3]);
    put(sx, sy, GOLD[3]);

    // 60 precision second ticks around main dial (12 bold cardinal ticks, 12 o'clock crimson!)
    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * Math.PI * 2;
      const isCard = k % 15 === 0;
      const isFive = k % 5 === 0;
      const r0 = isCard ? 28.0 : (isFive ? 30.8 : 33.4);
      const r1 = 36.2;
      drawLine(
        cx + Math.sin(a) * r0, cy - Math.cos(a) * r0,
        cx + Math.sin(a) * r1, cy - Math.cos(a) * r1,
        isCard ? 1.55 : (isFive ? 1.15 : 0.6),
        k === 0 ? RED[3] : (isFive ? TICK : SUB_RING)
      );
    }

    // Main sweeping chronograph hand with soft drop shadow & red pointer tip
    const hx = cx + Math.sin(mainAng) * 30.5, hy = cy - Math.cos(mainAng) * 30.5;
    const tx = cx - Math.sin(mainAng) * 10.5, ty = cy + Math.cos(mainAng) * 10.5;
    drawLine(tx + 1.5, ty + 2, hx + 1.5, hy + 2, 1.8, DIAL[0]);
    drawLine(tx, ty, hx, hy, 1.85, HAND);
    drawLine(cx + Math.sin(mainAng) * 21.5, cy - Math.cos(mainAng) * 21.5, hx, hy, 1.35, RED[3]);

    // Turned gold center pinion cap with ruby jewel center
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 22) {
          put(cx + dx, cy + dy, d2 <= 5 ? (dx < 0 && dy < 0 ? RED[6] : RED[3]) : sample(GOLD, 0.7 - dx * 0.08 - dy * 0.08, 0));
        }
      }
    }
    commit(LINE_G, LINE_G_LIT);
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) {
      const c = Math.abs(i) > ir * 0.6 ? GOLD[6] : W;
      put(cx + i, cy, c); put(cx, cy + i, c);
    }
    commit(LINE_G_LIT, LINE_G_LIT);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const press = (f < 8) ? Math.sin((f / 8) * Math.PI) : 0;
    const hop = (f < 6) ? Math.sin((f / 6) * Math.PI) * 3.2 : Math.sin(p * 2) * 1.4;
    const cx = 80, cy = Math.round(91 - hop);
    const glassShift = Math.sin(p) * 0.68 - 0.12;

    drawBowRing(cx, cy - 67.0 + press * 4.0, 16.5, 10.6);
    drawSidePusher(cx, cy, press);
    drawCrown(cx, cy, press);
    drawCaseAndDial(cx, cy, p, p * 2, glassShift);

    const a = (f - 2 + 48) % 48;
    if (a < 9) drawStar(132, 34, [0, 3, 6, 8, 7, 5, 3, 1, 0][a]);
    const b = (f - 26 + 48) % 48;
    if (b < 8) drawStar(26, 52, [0, 2, 5, 6, 5, 3, 1, 0][b]);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_stopwatch_gold_hi;
},
function(){
const sport_ski_poles_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const RED = [
    "#470a18", "#701022", "#9e192d", "#cc2735", "#eb4546", "#ff7266", "#ffb8ab"
  ].map(rgb);
  const PEARL = [
    "#7888ab", "#9fb0cf", "#c4d1e8", "#e1e9f7", "#f2f6fc", "#ffffff"
  ].map(rgb);
  const EDGE_ST = [rgb("#455470"), rgb("#95a8c9"), rgb("#e8f0fc")];
  const POLE = [rgb("#3a4866"), rgb("#637596"), rgb("#9eb2d1"), rgb("#d9e4f5"), rgb("#ffffff")];
  const GRIP = [rgb("#1a1e2e"), rgb("#2d344a"), rgb("#485270"), rgb("#737f9e")];
  const BIND = [rgb("#1b1d2e"), rgb("#30364f"), rgb("#525c7d"), rgb("#95a4c2")];
  const ICE = rgb("#b8eeff");
  const GOLD = rgb("#ffe36b");
  const W = rgb("#ffffff");
  const LINE_DARK = rgb("#241b30");
  const LINE_LIT = rgb("#5d5e80");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  function skiHalfW(ly) {
    if (ly < -40) {
      const t = (-40 - ly) / 24;
      return 11.4 * Math.sqrt(Math.max(0.06, 1 - t * t));
    }
    if (ly < 0) return 11.4 - (ly + 40) * 0.05; // graceful carving waist
    if (ly < 49) return 9.4 + ly * 0.036;
    return 11.1 - (ly - 49) * 0.56;
  }

  function drawSki(cx, cy, ang, sheenPos) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    function xf(lx, ly) {
      return [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    }

    // Main metallic carving ski body with brushed steel edges & dynamic chevron stripes
    for (let ly = -64; ly <= 64; ly += 0.55) {
      const hw = skiHalfW(ly);
      for (let lx = -hw; lx <= hw; lx += 0.55) {
        const u = lx / Math.max(1, hw);
        const [px, py] = xf(lx, ly);
        // Subtle carbon-weave diamond sheen under glossy red clearcoat
        const weave = (((Math.round(lx) + Math.round(ly)) & 3) === 0 ? 0.03 : -0.02);
        let lit = 0.64 - u * 0.42 + weave;
        if (ly < -44) lit += 0.14; // upturned curved tip catches sky light!
        const chev = Math.abs(lx) * 0.8 + ly;
        const isWhite = (chev > -35 && chev < -24) || (chev > -17 && chev < -9) || (chev > 33 && chev < 43);
        const isSheen = Math.abs(ly - sheenPos) < 5.5;
        let c;
        if (Math.abs(u) > 0.84) {
          // Polished steel carving edge rail
          c = u < 0 ? EDGE_ST[2] : EDGE_ST[0];
        } else if (isSheen && u < 0.48) {
          c = W;
        } else if (isWhite) {
          c = sample(PEARL, lit, bayer(Math.round(px), Math.round(py)) * 0.1);
        } else {
          c = sample(RED, lit, bayer(Math.round(px), Math.round(py)) * 0.12);
          // Thin gold/white pinstripe accent bordering racing chevrons
          if (Math.abs(chev - (-24)) < 1.3 || Math.abs(chev - 33) < 1.3) c = mix(c, W, 0.55);
        }
        if (Math.abs(u) <= 0.12 && ly < -48) c = EDGE_ST[2]; // metallic tip bumper cap
        put(px, py, c);
      }
    }

    // Detailed matte-charcoal & titanium alpine binding (toe piece, plate, heel lever & brake arm)
    for (let ly = -5; ly <= 22; ly += 0.55) {
      const isPlate = ly > 2 && ly < 14;
      const hw = isPlate ? 7.2 : 9.4;
      for (let lx = -hw; lx <= hw; lx += 0.55) {
        const [px, py] = xf(lx, ly);
        let c;
        if (isPlate) {
          c = Math.abs(lx) > 5.2 ? BIND[2] : BIND[0];
        } else {
          const bLit = 0.58 - (lx / hw) * 0.36 + (ly < -1 || ly > 18 ? 0.2 : 0);
          c = sample(BIND, bLit, 0);
          // Small red safety indicator latch on toe/heel piece
          if (Math.abs(lx) < 3.0 && ((ly > -2 && ly < 1) || (ly > 16 && ly < 19))) c = RED[4];
        }
        put(px, py, c);
      }
    }
    commit(LINE_DARK, LINE_LIT);
  }

  function drawPole(x0, y0, x1, y1, strapSway, side) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;

    // Woven nylon wrist strap hanging softly
    const sbX = x0 + ux * 5, sbY = y0 + uy * 5;
    for (let a = -0.45; a <= Math.PI * 1.15; a += 0.08) {
      const sx = sbX + side * (7.5 + Math.sin(a) * 6.5) + strapSway;
      const sy = sbY + 6.5 + Math.cos(a) * 9.0;
      put(sx, sy, GRIP[2]);
      put(sx + 1, sy, GRIP[1]);
      put(sx, sy + 1, GRIP[0]);
    }
    commit(LINE_DARK, LINE_LIT);

    // Shaft + contoured ergonomic rubber grip with finger grooves
    for (let s = 0; s <= len; s += 0.55) {
      const px = x0 + ux * s, py = y0 + uy * s;
      const isGrip = s < 25;
      const isRing = s >= 24 && s < 27;
      const rad = isGrip ? (5.6 - (Math.sin(s * 0.85) > 0.35 ? 0.55 : 0)) : (isRing ? 4.2 : 2.55);
      for (let w = -rad; w <= rad; w += 0.55) {
        const u = w / rad;
        if (isGrip) {
          put(px + nx * w, py + ny * w, sample(GRIP, 0.56 - u * 0.42 + (s < 3 ? 0.2 : 0), 0));
        } else if (isRing) {
          put(px + nx * w, py + ny * w, RED[u < 0 ? 5 : 2]);
        } else {
          put(px + nx * w, py + ny * w, sample(POLE, 0.65 - u * 0.48, 0));
        }
      }
    }

    // Star-toothed snow basket near tip
    const bx = x0 + ux * (len - 12), by = y0 + uy * (len - 12);
    for (let a = 0; a < Math.PI * 2; a += 0.05) {
      const tooth = Math.sin(a * 6) > 0.35 ? 2.5 : 0;
      const rOut = 12.2 + tooth;
      for (let r = 8.0; r <= rOut; r += 0.8) {
        put(bx + Math.cos(a) * r, by + Math.sin(a) * r * 0.46, Math.sin(a) < 0 ? GRIP[2] : GRIP[0]);
      }
    }
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      for (let r = 0; r <= 9; r += 0.8) {
        put(bx + Math.cos(a) * r, by + Math.sin(a) * r * 0.46, GRIP[3]);
      }
    }
    commit(LINE_DARK, LINE_LIT);
  }

  function drawSnowflake(cx, cy, r, alt) {
    if (r < 2) return;
    const ir = Math.round(r);
    const c = alt ? ICE : W;
    for (let i = -ir; i <= ir; i++) {
      put(cx + i, cy, Math.abs(i) === ir ? c : W);
      put(cx, cy + i, Math.abs(i) === ir ? c : W);
    }
    const diag = Math.round(ir * 0.7);
    for (let i = -diag; i <= diag; i++) {
      put(cx + i, cy + i, c);
      put(cx + i, cy - i, c);
    }
    commit(rgb("#4882b8"), rgb("#6ba4d6"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const sway = Math.sin(p) * 3.2;
    const sheenA = ((f % 48) / 48) * 168 - 84;
    const sheenB = (((f + 24) % 48) / 48) * 168 - 84;

    drawPole(28, 30, 129, 130, sway, -1);
    drawPole(136, 30, 35, 130, -sway, 1);
    drawSki(82, 82, 0.38, sheenA);
    drawSki(82, 82, -0.38, sheenB);

    const flakes = [
      { x: 56, y: 26, off: 0, maxR: 7, alt: false },
      { x: 112, y: 34, off: 12, maxR: 5, alt: true },
      { x: 26, y: 78, off: 24, maxR: 5, alt: true },
      { x: 138, y: 82, off: 36, maxR: 6, alt: false },
      { x: 82, y: 128, off: 8, maxR: 5, alt: true }
    ];
    for (let i = 0; i < flakes.length; i++) {
      const fl = flakes[i];
      const t = (f - fl.off + 48) % 48;
      if (t < 18) {
        const dy = (t / 18) * 15;
        const r = Math.round(fl.maxR * Math.sin((t / 18) * Math.PI));
        drawSnowflake(fl.x + Math.sin(t * 0.4) * 2.5, fl.y + dy, r, fl.alt);
      }
    }

    const g = (f - 14 + 48) % 48;
    if (g < 8) {
      const r = [0, 3, 5, 7, 5, 3, 1, 0][g];
      if (r >= 1) {
        for (let i = -r; i <= r; i++) {
          put(108 + i, 40, Math.abs(i) > r * 0.6 ? GOLD : W);
          put(108, 40 + i, Math.abs(i) > r * 0.6 ? GOLD : W);
        }
        commit(rgb("#94621c"), rgb("#94621c"));
      }
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_ski_poles_hi;
},
function(){
const toy_plush_bear_white_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  // Soft snowy plush fur ramp with delicate lavender-cool shadow tint
  const FUR = [
    "#736f8f", "#9692b3", "#b8b5cf", "#d6d4e6",
    "#eae9f5", "#f6f5fc", "#ffffff"
  ].map(rgb);
  const EAR_IN = [rgb("#d999ad"), rgb("#f0bccd"), rgb("#fad9e3")];
  const PAD = [rgb("#cc8a9e"), rgb("#e8afc1"), rgb("#f7cdd9")];
  const BOW = [
    "#134d7d", "#1e74b5", "#35a2eb", "#66c7ff", "#a6e2ff", "#e0f6ff"
  ].map(rgb);
  const BLUSH = rgb("#ffa1bd");
  const NOSE = [rgb("#381f28"), rgb("#5c3642"), rgb("#916270")];
  const STITCH = rgb("#8d88a8");
  const EYE = rgb("#211626");
  const LINE_FUR = rgb("#4e4666");
  const LINE_FUR_LIT = rgb("#857fa1");
  const LINE_BOW = rgb("#123963");
  const SPARK = rgb("#ffe36b");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  // Precompute curly fleece tuft map once so every frame runs under 1ms!
  const tuftMap = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      tuftMap[y * N + x] = (noise(x * 0.36 + y * 0.08, y * 0.28) - 0.5) * 0.22 + (hash(x, y) - 0.5) * 0.04;
    }
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
      if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
      if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
    }
  }
  function commit(darkEdge, litEdge) {
    if (bx1 < bx0) return;
    const ax = Math.max(4, bx0 - 1), bx = Math.min(N - 5, bx1 + 1);
    const ay = Math.max(4, by0 - 1), by = Math.min(N - 5, by1 + 1);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    for (let y = ay; y <= by; y++) {
      const row = y * N;
      tmp.fill(0, row + ax, row + bx + 1);
      mask.fill(0, row + ax, row + bx + 1);
    }
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Soft curly plush bear silhouette with directional micro-fur tufts
  function plushOval(cx, cy, rx, ry, bumps, amp, ramp, furry) {
    const pad = Math.ceil(Math.max(rx, ry) + amp + 2);
    const y0 = Math.max(6, Math.floor(cy - pad)), y1 = Math.min(N - 7, Math.ceil(cy + pad));
    const x0 = Math.max(6, Math.floor(cx - pad)), x1 = Math.min(N - 7, Math.ceil(cx + pad));
    const invRx = 1 / rx, invRy = 1 / ry;
    const maxF2 = Math.pow(1 + amp * invRx, 2);
    const rLen = ramp.length - 1;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) * invRy, dy2 = dy * dy;
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) * invRx;
        const rawD2 = dx * dx + dy2;
        if (rawD2 > maxF2) continue;
        let fluff = 1.0;
        if (bumps > 0) {
          const ang = Math.atan2(dy, dx);
          fluff = 1 + (amp * invRx) * (Math.sin(ang * bumps) * 0.6 + Math.cos(ang * bumps * 1.7 + 1.1) * 0.4);
        }
        const d2 = rawD2 / (fluff * fluff);
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const ndl = -0.45 * dx - 0.56 * dy + 0.68 * z;
        let lit = 0.34 + 0.66 * (ndl > 0 ? ndl : 0);
        if (d2 < 0.42 && dy > -0.1) lit += 0.12;
        if (furry) lit += tuftMap[row + x];
        const t = clamp(lit + bayer(x, y) * 0.12, 0, 1);
        put(x, y, ramp[Math.round(t * rLen)]);
      }
    }
  }

  function limb(x0, y0, x1, y1, r0, r1) {
    const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.55));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      const r = r0 + (r1 - r0) * t;
      const ir = Math.ceil(r);
      const r2 = r * r, invR = 1 / r;
      for (let dy = -ir; dy <= ir; dy++) {
        const py = Math.round(cy + dy);
        if (py < 5 || py > N - 6) continue;
        const row = py * N;
        for (let dx = -ir; dx <= ir; dx++) {
          const d2 = (dx * dx + dy * dy) / r2;
          if (d2 > 1) continue;
          const px = Math.round(cx + dx);
          if (px < 5 || px > N - 6) continue;
          const ndl = -0.45 * (dx * invR) - 0.55 * (dy * invR) + 0.66 * Math.sqrt(1 - d2);
          const lit = 0.36 + 0.62 * (ndl > 0 ? ndl : 0) + tuftMap[row + px] * 0.82;
          put(px, py, sample(FUR, lit, bayer(px, py) * 0.1));
        }
      }
    }
  }

  function drawBow(cx, cy, bob) {
    const ry = cy + bob * 0.5;
    for (let s = -1; s <= 1; s += 2) {
      // Satin bow loops with soft fold shadows
      for (let t = 0; t <= 22; t += 0.65) {
        const u = t / 22;
        const bx = cx + s * (5.5 + t);
        const by = ry + t * 0.08;
        const hw = 3.8 + Math.sin(u * Math.PI * 0.88) * 7.6;
        for (let w = -hw; w <= hw; w += 0.65) {
          const vw = w / hw;
          let lit = 0.72 - vw * 0.44 - (u < 0.25 ? 0.22 : 0);
          if (Math.abs(vw) < 0.24 && u > 0.22 && u < 0.75) lit -= 0.18; // pinched satin fold
          if (vw < -0.3 && vw > -0.62 && u > 0.28) lit += 0.22; // glossy satin highlight
          put(bx, by + w, sample(BOW, lit, bayer(Math.round(bx), Math.round(by + w)) * 0.1));
        }
      }
      // Flowing ribbon tails with notched ends
      for (let t = 0; t <= 19; t += 0.65) {
        const tx = cx + s * (4.5 + t * 0.68);
        const ty = ry + 6.5 + t * 0.92;
        const hw = 4.0 + (t / 19) * 1.4;
        for (let w = -hw; w <= hw; w += 0.65) {
          if (t > 16.5 && Math.abs(w) < (t - 16.5) * 1.4) continue;
          const lit = 0.58 - (w / hw) * 0.36 - (t < 3 ? 0.18 : 0);
          put(tx + w, ty, sample(BOW, lit, 0));
        }
      }
    }
    plushOval(cx, ry + 1.2, 7.6, 6.6, 0, 0, BOW, false);
    commit(LINE_BOW, rgb("#256fa8"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const breath = Math.sin(p) * 2.4;
    const wave = Math.sin(p * 2) * 0.42;
    const earTwitch = (f >= 16 && f <= 21) ? Math.sin(((f - 16) / 5) * Math.PI) * 5.6 : 0;
    const blink = f === 38 || f === 39;

    const cx = 82;
    const hy = 57 + breath * 0.6;
    const by = 107 + breath * 0.35;

    // Fluffy ears with velvet pink inner cups
    plushOval(cx - 28, hy - 26 + earTwitch, 14.0, 14.0, 7, 1.8, FUR, true);
    plushOval(cx - 28, hy - 25 + earTwitch, 7.8, 7.8, 0, 0, EAR_IN, false);
    plushOval(cx + 28, hy - 26, 14.0, 14.0, 7, 1.8, FUR, true);
    plushOval(cx + 28, hy - 25, 7.8, 7.8, 0, 0, EAR_IN, false);
    commit(LINE_FUR, LINE_FUR_LIT);

    // Resting left arm
    limb(cx - 28, by - 12, cx - 42, by + 7, 12.2, 11.2);
    commit(LINE_FUR, LINE_FUR_LIT);

    // Waving right arm showing cute pink paw pad
    const wx = cx + 44 + Math.sin(wave) * 8.2;
    const wy = by - 28 - Math.cos(wave) * 7.0;
    limb(cx + 28, by - 12, wx, wy, 12.2, 10.8);
    plushOval(wx, wy, 6.2, 5.4, 0, 0, PAD, false);
    commit(LINE_FUR, LINE_FUR_LIT);

    // Round cuddly plush torso with stitched center seam
    plushOval(cx, by, 34.0 + breath * 0.35, 30.5 - breath * 0.2, 12, 2.0, FUR, true);
    for (let y = Math.floor(by - 12); y <= Math.ceil(by + 16); y += 5) {
      put(cx, y, STITCH); put(cx, y + 1, STITCH);
    }
    commit(LINE_FUR, LINE_FUR_LIT);

    // Seated chunky feet with velvet paw pads & 3 cute toe beans each
    for (const side of [-1, 1]) {
      const fx = cx + side * 24, fy = by + 27;
      plushOval(fx, fy, 14.8, 13.0, 6, 0.9, FUR, true);
      plushOval(fx, fy + 1.8, 7.6, 6.2, 0, 0, PAD, false);
      for (const tx of [-5.8, 0, 5.8]) {
        plushOval(fx + tx, fy - 6.8 + (tx === 0 ? -1.8 : 0), 2.5, 2.2, 0, 0, PAD, false);
      }
    }
    commit(LINE_FUR, LINE_FUR_LIT);

    // Satin sky-blue ribbon tied around neck
    drawBow(cx, 84, breath);

    // Plush sculpted head
    plushOval(cx, hy, 39.0, 32.5, 14, 2.1, FUR, true);
    // Soft raised snowy muzzle
    plushOval(cx, hy + 10.5, 16.0, 12.2, 0, 0, [FUR[5], FUR[6]], false);
    // Glossy stitched brown-plum bear nose with soft highlight
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d2 = (dx * dx) / 34 + (dy * dy) / 14;
        if (d2 <= 1) put(cx + dx, hy + 5.8 + dy, sample(NOSE, 0.35 - dx * 0.08 - dy * 0.14, 0));
      }
    }
    put(cx - 2, hy + 4, W); put(cx - 1, hy + 4, W);
    // Sweet embroidered mouth smile lines
    for (let k = 0; k <= 5; k++) put(cx, hy + 9.5 + k, NOSE[0]);
    for (let k = 1; k <= 7; k++) {
      const yy = hy + 14.5 + Math.sin((k / 7) * Math.PI) * 1.6 - k * 0.28;
      put(cx - k, yy, NOSE[0]); put(cx + k, yy, NOSE[0]);
    }

    // Airbrushed rosy cheeks
    for (const side of [-1, 1]) {
      const chx = cx + side * 22, chy = hy + 6.5;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const q = Math.hypot(dx / 8, dy / 5);
          if (q < 1 && (q < 0.52 || bayer(Math.round(chx + dx), Math.round(chy + dy)) + 0.5 > (q - 0.52) * 2.0)) {
            put(chx + dx, chy + dy, mix(BLUSH, W, q * 0.28));
          }
        }
      }
    }

    // Glossy glass button eyes with dual catchlights (or gentle blink!)
    if (blink) {
      for (const side of [-1, 1]) {
        const ex = cx + side * 15.5, ey = hy - 3.5;
        for (let dx = -5; dx <= 5; dx++) {
          const arc = Math.round(Math.pow(dx / 5, 2) * 2);
          put(ex + dx, ey + arc, EYE);
          put(ex + dx, ey + arc + 1, EYE);
        }
      }
    } else {
      for (const side of [-1, 1]) {
        const ex = cx + side * 15.5, ey = hy - 4.2;
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            if (dx * dx + dy * dy <= 24) put(ex + dx, ey + dy, EYE);
          }
        }
        put(ex - 2, ey - 2, W); put(ex - 1, ey - 2, W);
        put(ex - 2, ey - 1, W); put(ex + 2, ey + 2, rgb("#d4ccf0"));
      }
    }
    commit(LINE_FUR, LINE_FUR_LIT);

    const a = (f - 10 + 48) % 48;
    if (a < 8) {
      const r = [0, 3, 5, 7, 5, 3, 1, 0][a];
      if (r >= 1) {
        for (let i = -r; i <= r; i++) {
          put(128 + i, 33, Math.abs(i) > r * 0.6 ? SPARK : W);
          put(128, 33 + i, Math.abs(i) > r * 0.6 ? SPARK : W);
        }
        commit(rgb("#94641e"), rgb("#94641e"));
      }
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_plush_bear_white_hi;
},
function(){
const toy_rubik_cube_mini_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  const CORE = [rgb("#191724"), rgb("#292638"), rgb("#413c54"), rgb("#595370")];
  // Glossy beveled vinyl sticker ramps (Red, Blue, Yellow, Green, Pearl-White, Vivid Orange)
  const STICK = [
    ["#6e101d", "#ad1c2a", "#e3323a", "#ff685c", "#ffb8ad"].map(rgb),
    ["#0e2e6e", "#1854b8", "#2d85f5", "#70beff", "#cceaff"].map(rgb),
    ["#7a4f06", "#c48a0c", "#f5be1b", "#ffe259", "#fff7b8"].map(rgb),
    ["#0c4a2b", "#158046", "#28b863", "#6ee89a", "#c9ffdc"].map(rgb),
    ["#7b88a8", "#aab8d4", "#d6e0f2", "#eef3fc", "#ffffff"].map(rgb),
    ["#7a2a08", "#c45012", "#f57e1f", "#ffb55e", "#ffe5bd"].map(rgb)
  ];
  const LINE_DARK = rgb("#1a1626");
  const LINE_LIT = rgb("#4c4566");
  const SPARK = rgb("#fff08a");
  const W = rgb("#ffffff");

  function sample(ramp, v, d) {
    return ramp[clamp(Math.round(clamp(v + d, 0, 1) * (ramp.length - 1)), 0, ramp.length - 1)];
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) {
      const i = iy * N + ix;
      tmp[i] = c;
      mask[i] = 1;
    }
  }
  function commit(darkEdge, litEdge) {
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) { scene[i] = tmp[i]; continue; }
        const nU = mask[i - N], nD = mask[i + N], nL = mask[i - 1], nR = mask[i + 1];
        if (nU || nD || nL || nR) scene[i] = nD && !nU ? litEdge : darkEdge;
      }
    }
    tmp.fill(0); mask.fill(0);
  }

  const LAYOUT = [
    [[2, 4, 0], [4, 2, 1], [3, 5, 2]],
    [[0, 2, 5], [5, 0, 4], [1, 3, 0]],
    [[1, 4, 3], [3, 1, 2], [5, 4, 1]],
    [[5, 3, 4], [2, 5, 1], [0, 2, 3]],
    [[3, 0, 2], [4, 3, 5], [2, 1, 4]]
  ];

  const YAW = 0.72, PITCH = 0.56;
  const cY = Math.cos(YAW), sY = Math.sin(YAW);
  const cP = Math.cos(PITCH), sP = Math.sin(PITCH);

  function proj(x, y, z, bobY, twist, isTop) {
    let rx = x, rz = z;
    if (isTop && twist !== 0) {
      const ct = Math.cos(twist), st = Math.sin(twist);
      rx = x * ct + z * st;
      rz = -x * st + z * ct;
    }
    const x1 = rx * cY + rz * sY;
    const z1 = -rx * sY + rz * cY;
    const y2 = y * cP - z1 * sP;
    const z2 = y * sP + z1 * cP;
    const scale = 37.5;
    return [82 + x1 * scale, 84 - y2 * scale + bobY, z2];
  }

  // Smooth glossy quad rasterizer with chamfered sticker corners & specular sweep
  function fillQuad(pts, baseFn) {
    let minX = N, maxX = 0, minY = N, maxY = 0;
    for (const p of pts) {
      minX = Math.min(minX, Math.floor(p[0]));
      maxX = Math.max(maxX, Math.ceil(p[0]));
      minY = Math.min(minY, Math.floor(p[1]));
      maxY = Math.max(maxY, Math.ceil(p[1]));
    }
    const ax = pts[0][0], ay = pts[0][1];
    const bx = pts[1][0], by = pts[1][1];
    const cx = pts[2][0], cy = pts[2][1];
    const dx = pts[3][0], dy = pts[3][1];
    function cross(px, py, x0, y0, x1, y1) {
      return (px - x0) * (y1 - y0) - (py - y0) * (x1 - x0);
    }
    const area = cross(cx, cy, ax, ay, bx, by);
    const sign = area >= 0 ? 1 : -1;
    const absA = Math.abs(area) || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const e0 = cross(x, y, ax, ay, bx, by) * sign;
        const e1 = cross(x, y, bx, by, cx, cy) * sign;
        const e2 = cross(x, y, cx, cy, dx, dy) * sign;
        const e3 = cross(x, y, dx, dy, ax, ay) * sign;
        if (e0 < 0 || e1 < 0 || e2 < 0 || e3 < 0) continue;
        put(x, y, baseFn(x, y, e0 / absA, e1 / absA, e2 / absA, e3 / absA));
      }
    }
  }

  function makeFace(cubies, bobY, twist, isTop, shadeBias, baseCol, stickRamp, norm, gleamX) {
    const pPts = cubies.map(q => proj(q[0], q[1], q[2], bobY, twist, isTop));
    const zAvg = (pPts[0][2] + pPts[1][2] + pPts[2][2] + pPts[3][2]) * 0.25;
    let rn = norm;
    if (isTop && twist !== 0) {
      const ct = Math.cos(twist), st = Math.sin(twist);
      rn = [norm[0] * ct + norm[2] * st, norm[1], -norm[0] * st + norm[2] * ct];
    }
    const nx1 = rn[0] * cY + rn[2] * sY;
    const nz1 = -rn[0] * sY + rn[2] * cY;
    const nz2 = rn[1] * sP + nz1 * cP;
    if (nz2 <= 0.02) return null;

    const uX = cubies[1][0] - cubies[0][0], uY = cubies[1][1] - cubies[0][1], uZ = cubies[1][2] - cubies[0][2];
    const vX = cubies[3][0] - cubies[0][0], vY = cubies[3][1] - cubies[0][1], vZ = cubies[3][2] - cubies[0][2];
    const pad = 0.135;
    const sPts = [
      proj(cubies[0][0] + uX * pad + vX * pad, cubies[0][1] + uY * pad + vY * pad, cubies[0][2] + uZ * pad + vZ * pad, bobY, twist, isTop),
      proj(cubies[0][0] + uX * (1 - pad) + vX * pad, cubies[0][1] + uY * (1 - pad) + vY * pad, cubies[0][2] + uZ * (1 - pad) + vZ * pad, bobY, twist, isTop),
      proj(cubies[0][0] + uX * (1 - pad) + vX * (1 - pad), cubies[0][1] + uY * (1 - pad) + vY * pad, cubies[0][2] + uZ * (1 - pad) + vZ * (1 - pad), bobY, twist, isTop),
      proj(cubies[0][0] + uX * pad + vX * (1 - pad), cubies[0][1] + uY * pad + vY * (1 - pad), cubies[0][2] + uZ * pad + vZ * (1 - pad), bobY, twist, isTop)
    ];
    // Fix exact v coordinate on vertex 2 (copy-safety check!)
    sPts[2] = proj(cubies[0][0] + uX * (1 - pad) + vX * (1 - pad), cubies[0][1] + uY * (1 - pad) + vY * (1 - pad), cubies[0][2] + uZ * (1 - pad) + vZ * (1 - pad), bobY, twist, isTop);

    const lum = clamp(0.45 - 0.34 * nx1 + 0.48 * rn[1] + 0.42 * nz2 + shadeBias, 0.08, 0.92);
    return {
      z: zAvg,
      draw: () => {
        // ABS black plastic cubie housing with subtle chamfer edge glint
        fillQuad(pPts, (x, y, e0, e1, e2, e3) => {
          const m = Math.min(e0, e1, e2, e3);
          if (m < 0.08 && Math.min(e0, e3) < Math.min(e1, e2)) return CORE[3];
          return baseCol;
        });
        // Glossy raised vinyl sticker tile with rounded beveled highlights
        fillQuad(sPts, (x, y, e0, e1, e2, e3) => {
          const m = Math.min(e0, e1, e2, e3);
          // Slight rounded corner clipping back into black ABS plastic
          if (e0 + e3 < 0.14 || e0 + e1 < 0.14 || e1 + e2 < 0.14 || e2 + e3 < 0.14) return baseCol;
          let lv = lum;
          // Glossy bevel rim catchlight top-left, darker bevel bottom-right
          if (m < 0.11) {
            lv += Math.min(e0, e3) < Math.min(e1, e2) ? 0.28 : -0.26;
          }
          // Subtle soft vinyl diagonal gloss stripe across each tile
          const isGleam = gleamX !== null && Math.abs(x - gleamX) < 11;
          if (isGleam) lv += 0.26;
          // Micro reflection band top-left of tile
          if (e0 + e3 > 0.14 && e0 + e3 < 0.40 && m >= 0.06) lv += 0.08;
          let c = sample(stickRamp, lv, bayer(x, y) * 0.09);
          if (isGleam && Math.abs(x - gleamX) < 5 && m > 0.08) c = mix(c, W, 0.55);
          return c;
        });
      }
    };
  }

  function renderSlice(yLayer, bobY, twist, gleamX) {
    const faces = [];
    const s = 2 / 3;
    const y0 = -1 + yLayer * s, y1 = y0 + s;
    const isTop = yLayer === 2;
    const rowFromTop = 2 - yLayer;

    for (let ix = 0; ix < 3; ix++) {
      for (let iz = 0; iz < 3; iz++) {
        const x0 = -1 + ix * s, x1 = x0 + s;
        const z0 = -1 + iz * s, z1 = z0 + s;
        if (yLayer === 2) {
          const f = makeFace([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], bobY, twist, true, 0.20, CORE[2], STICK[LAYOUT[0][iz][ix]], [0, 1, 0], gleamX);
          if (f) faces.push(f);
        }
        if (yLayer === 0) {
          const f = makeFace([[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], bobY, twist, isTop, -0.32, CORE[0], STICK[4], [0, -1, 0], null);
          if (f) faces.push(f);
        }
        if (iz === 2) {
          const f = makeFace([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], bobY, twist, isTop, 0.02, CORE[1], STICK[LAYOUT[1][rowFromTop][ix]], [0, 0, 1], gleamX);
          if (f) faces.push(f);
        }
        if (iz === 0) {
          const f = makeFace([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], bobY, twist, isTop, -0.10, CORE[0], STICK[LAYOUT[3][rowFromTop][2 - ix]], [0, 0, -1], gleamX);
          if (f) faces.push(f);
        }
        if (ix === 2) {
          const f = makeFace([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], bobY, twist, isTop, 0.08, CORE[1], STICK[LAYOUT[2][rowFromTop][2 - iz]], [1, 0, 0], gleamX);
          if (f) faces.push(f);
        }
        if (ix === 0) {
          const f = makeFace([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], bobY, twist, isTop, -0.18, CORE[0], STICK[LAYOUT[4][rowFromTop][iz]], [-1, 0, 0], gleamX);
          if (f) faces.push(f);
        }
      }
    }
    faces.sort((a, b) => a.z - b.z);
    for (let i = 0; i < faces.length; i++) faces[i].draw();
  }

  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    const bobY = Math.sin((f / 48) * Math.PI * 2) * 4.2;
    const step = Math.floor(f / 12);
    const sub = f % 12;
    const turn = sub < 8 ? ease(sub / 8) : 1;
    const twist = (step + turn) * (Math.PI * 0.5);
    const gleamX = (sub >= 7 && sub <= 11) ? 46 + (sub - 7) * 19 : null;

    renderSlice(0, bobY, 0, null);
    renderSlice(1, bobY, 0, null);
    commit(LINE_DARK, LINE_LIT);
    renderSlice(2, bobY, twist, gleamX);
    commit(LINE_DARK, LINE_LIT);

    if (sub >= 8 && sub <= 11) {
      const r = [3, 7, 5, 2][sub - 8];
      const sx = 128, sy = 38 + Math.round(bobY);
      for (let i = -r; i <= r; i++) {
        put(sx + i, sy, Math.abs(i) > r * 0.6 ? SPARK : W);
        put(sx, sy + i, Math.abs(i) > r * 0.6 ? SPARK : W);
      }
      commit(rgb("#8c6018"), rgb("#8c6018"));
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_rubik_cube_mini_hi;
}
]);
