window.pixelBatch("9481-hi",[
function(){
const tool_wooden_barrel_hi = (() => {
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
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (s.length - 1);
      const k = Math.min(s.length - 2, Math.floor(p));
      res[i] = mix(s[k], s[k + 1], p - k);
    }
    return res;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5; }
  function pick(r, v, x, y, amt) {
    const i = Math.round(clamp(v + dither(x, y) * amt, 0, 1) * (r.length - 1));
    return r[i];
  }

  const woodR = ramp(["#331814", "#55281a", "#7e3d21", "#a65928", "#c87a35", "#e29d49", "#f4c06c", "#ffe09a"], 28);
  const lidR = ramp(["#2c1512", "#4c2419", "#6f3720", "#955026", "#b86f32", "#d89043", "#eab260"], 24);
  const ironR = ramp(["#14151e", "#222533", "#363b4e", "#50576e", "#707a94", "#98a4be", "#cad4e8", "#f1f6ff"], 24);
  const bungR = ramp(["#3d1d16", "#6b331d", "#9f5429", "#cc7e3c", "#eba85a"], 14);
  const outWarm = hex("#2a1312");
  const outIron = hex("#141520");

  // Barrel geometry centered slightly lower for tilt clearance
  const cx = 82;
  const topY = 30;
  const botY = 130;
  const H = botY - topY;
  const lidRy = 14;
  const lidRx = 42;
  const midRx = 58;
  const botRx = 46;

  function radiusAt(v) {
    // v in [0..1] from top rim to bottom edge
    const bulge = Math.sin(v * Math.PI);
    const base = lidRx + (botRx - lidRx) * v;
    return base + (midRx - (lidRx + botRx) * 0.5) * Math.pow(bulge, 0.85);
  }
  function bandY(u, v) {
    // Cylindrical front-facing curve droops downward toward center
    const droop = Math.sqrt(Math.max(0, 1 - u * u)) * (lidRy * 0.88 + 4 * v);
    return topY + v * H + droop * 0.55;
  }

  // Pre-render barrel body plus metallic hoop mask so sheen animates cleanly
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const hoopMask = new Uint8Array(N * N); // 1=upper, 2=lower, 3=rivet
  const hoopU = new Float32Array(N * N);

  const staveAngles = [-0.99, -0.78, -0.50, -0.18, 0.16, 0.49, 0.78, 0.99];

  // Top rim and recessed lid
  for (let y = topY - lidRy - 4; y <= topY + lidRy + 8; y++) {
    for (let x = cx - lidRx - 4; x <= cx + lidRx + 4; x++) {
      const dx = (x - cx) / lidRx;
      const dy = (y - topY - 4) / (lidRy * 0.92);
      const d = dx * dx + dy * dy;
      if (d > 1.0) continue;
      const idx = y * N + x;
      occ[idx] = 1;

      const innerRx = 0.83;
      const innerRy = 0.74;
      const di = (dx * dx) / (innerRx * innerRx) + ((dy + 0.05) * (dy + 0.05)) / (innerRy * innerRy);
      if (di >= 1.0) {
        // Thick coopered oak rim top bevel
        const ang = Math.atan2(dy, dx);
        const seam = Math.min(...staveAngles.map(a => Math.abs(Math.sin(ang * 0.5) - a * 0.5)));
        const n = snoise(x * 0.25, y * 0.25);
        let l = 0.54 - dy * 0.22 - dx * 0.18 + (n - 0.5) * 0.14;
        if (di < 1.12) l -= 0.18;
        if (seam < 0.04) l -= 0.22;
        if (dy < -0.55) l += 0.10;
        baseBuf[idx] = pick(woodR, l, x, y, 0.05);
      } else {
        // Recessed horizontal wooden lid planks
        const plank = Math.floor((y - (topY - 8)) / 7);
        const py = ((y - (topY - 8)) % 7);
        const grain = snoise(x * 0.12 + plank * 3.1, y * 0.9 + Math.sin(x * 0.08 + plank) * 1.4);
        let l = 0.42 + grain * 0.26 - dx * 0.16 - dy * 0.14;
        // Shadow cast by upper back lip
        const rimShadow = Math.sqrt(di);
        if (dy < -0.15 && rimShadow > 0.62) l -= (rimShadow - 0.62) * 1.05;
        if (py === 0) l = 0.08;
        else if (py === 1) l += 0.11;
        else if (py === 6) l -= 0.12;
        baseBuf[idx] = pick(lidR, l, x, y, 0.05);
      }
    }
  }

  // Barrel curved front stave wall
  const hoopV = [[0.20, 0.31], [0.69, 0.80]];
  for (let y = topY; y <= botY + lidRy + 4; y++) {
    for (let x = cx - midRx - 4; x <= cx + midRx + 4; x++) {
      // Solve cylindrical coordinate v via small iteration
      let v = clamp((y - topY) / H, 0, 1);
      let r = radiusAt(v);
      let u = (x - cx) / r;
      if (Math.abs(u) > 1.0) continue;
      for (let it = 0; it < 4; it++) {
        const yCurve = topY + v * H + Math.sqrt(Math.max(0, 1 - u * u)) * (lidRy * 0.78 + 4 * v);
        v += (y - yCurve) / H;
        if (v < -0.05 || v > 1.05) break;
        r = radiusAt(clamp(v, 0, 1));
        u = (x - cx) / r;
        if (Math.abs(u) > 1.02) break;
      }
      if (v < 0 || v > 1 || Math.abs(u) > 1) continue;
      const idx = y * N + x;
      const z = Math.sqrt(Math.max(0, 1 - u * u));

      // Check iron hoops
      let onHoop = 0;
      let hoopLocal = 0;
      for (let h = 0; h < 2; h++) {
        const a = hoopV[h][0], b = hoopV[h][1];
        if (v >= a && v <= b) {
          onHoop = h + 1;
          hoopLocal = (v - a) / (b - a);
          break;
        }
      }

      if (onHoop) {
        occ[idx] = 1;
        hoopMask[idx] = onHoop;
        hoopU[idx] = u;
        const pNoise = snoise(x * 0.35, y * 0.35);
        const hSpec = Math.pow(clamp(1 - Math.abs(u + 0.32) * 1.45, 0, 1), 2.1);
        let l = 0.24 + z * 0.24 - u * 0.14 + hSpec * 0.32 + (pNoise - 0.5) * 0.10;
        if (hoopLocal < 0.16) l += 0.20;
        else if (hoopLocal > 0.84) l -= 0.18;
        // Slight warm ground bounce on lower hoop
        if (onHoop === 2 && hoopLocal > 0.58 && u > -0.3 && u < 0.5) l += 0.08;
        // Rivets on hoops
        const rivets = onHoop === 1 ? [-0.68, -0.20, 0.30, 0.72] : [-0.64, -0.15, 0.35, 0.74];
        for (const ru of rivets) {
          const dR = Math.hypot((u - ru) * 52, (hoopLocal - 0.5) * 12);
          if (dR < 2.7) {
            hoopMask[idx] = 3;
            l = dR < 1.2 && (u - ru) < 0 && hoopLocal < 0.55 ? 0.90 : dR > 2.0 ? 0.12 : 0.48 - (hoopLocal - 0.5) * 0.4;
          }
        }
        baseBuf[idx] = pick(ironR, l, x, y, 0.04);
      } else {
        // Oak stave wood
        let sIdx = 0;
        for (let s = 0; s < staveAngles.length - 1; s++) {
          if (u >= staveAngles[s] && u <= staveAngles[s + 1]) { sIdx = s; break; }
        }
        const sa = staveAngles[sIdx], sb = staveAngles[sIdx + 1];
        const sPos = (u - sa) / (sb - sa);
        const sDist = Math.min(sPos, 1 - sPos);
        const archWarp = Math.sin((v * 5.2 + sIdx * 1.7) + snoise(sPos * 4 + sIdx, v * 5) * 2.2);
        const grain = snoise(sPos * 10 + sIdx * 4.3, v * 2.8 + archWarp * 0.16);
        const micro = (hash(x, y) - 0.5) * 0.06;

        // Cylindrical lighting from upper-left
        let l = 0.22 + z * 0.46 - u * 0.22 + (grain - 0.5) * 0.22 + micro;
        // Stave crown rounding
        l += Math.sin(sPos * Math.PI) * 0.07;
        // Slight stave color variation
        l += ((sIdx * 37) % 5 - 2) * 0.032;

        // Stave groove seam
        if (sDist * (sb - sa) * r < 1.25) l = 0.07;
        else if (sPos * (sb - sa) * r < 2.3) l += 0.11;
        else if ((1 - sPos) * (sb - sa) * r < 2.3) l -= 0.12;

        // Contact AO under and above iron hoops
        for (let h = 0; h < 2; h++) {
          const da = Math.abs(v - hoopV[h][0]);
          const db = Math.abs(v - hoopV[h][1]);
          if (v < hoopV[h][0] && da < 0.035) l -= (1 - da / 0.035) * 0.28;
          if (v > hoopV[h][1] && db < 0.055) l -= (1 - db / 0.055) * 0.34;
        }
        // Bottom taper shadow
        if (v > 0.88) l -= ((v - 0.88) / 0.12) * 0.20;
        // Wood knot on center-right stave
        if (sIdx === 3) {
          const dk = Math.hypot((sPos - 0.58) * 14, (v - 0.50) * 32);
          if (dk < 4.5) {
            const ring = Math.sin(dk * 2.1);
            l = dk < 1.4 ? 0.14 : l * 0.65 + (ring > 0 ? 0.10 : -0.14);
          }
        }
        // Recessed wooden bung/tap plug on stave 4
        if (sIdx === 4 && Math.abs(u - 0.28) < 0.12) {
          const bx = (u - 0.28) * r;
          const by = (v - 0.50) * H;
          const db = Math.hypot(bx, by);
          if (db < 6.8 && db > 5.0) l -= 0.26;
          if (db <= 5.0) {
            const bl = 0.45 - (bx * 0.06 + by * 0.08) + (snoise(x * 0.4, y * 0.4) - 0.5) * 0.14;
            occ[idx] = 1;
            baseBuf[idx] = pick(bungR, db > 3.6 ? bl - 0.18 : bl, x, y, 0.04);
            continue;
          }
        }
        // Rim inner highlight along top band edge
        if (v < 0.035) l += 0.10;

        occ[idx] = 1;
        baseBuf[idx] = pick(woodR, l, x, y, 0.05);
      }
    }
  }

  // Selective colored outline (1px top/lit, 2px firm bottom/shadow)
  const sprite = new Uint32Array(N * N);
  const spriteHoop = new Uint8Array(N * N);
  const spriteU = new Float32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) {
        sprite[i] = baseBuf[i];
        spriteHoop[i] = hoopMask[i];
        spriteU[i] = hoopU[i];
        continue;
      }
      const n1 = occ[i - 1], n2 = occ[i + 1], n3 = occ[i - N], n4 = occ[i + N];
      if (n1 || n2 || n3 || n4) {
        const nearHoop = hoopMask[i - 1] || hoopMask[i + 1] || hoopMask[i - N] || hoopMask[i + N];
        sprite[i] = nearHoop ? outIron : outWarm;
      } else if (y > 106 && occ[i - N * 2]) {
        sprite[i] = outWarm;
      }
    }
  }

  // Tight bounding box for fast per-frame blit
  let minX = N, maxX = 0, minY = N, maxY = 0;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (sprite[y * N + x]) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  function sparkle(x0, y0, r, col, edge) {
    if (r < 1) return;
    x0 = Math.round(x0); y0 = Math.round(y0);
    for (let k = -r; k <= r; k++) {
      const ax = x0 + k, ay = y0 + k;
      if (ax > 2 && ax < N - 3 && y0 > 2 && y0 < N - 3) out[y0 * N + ax] = Math.abs(k) === r ? edge : col;
      if (ay > 2 && ay < N - 3 && x0 > 2 && x0 < N - 3) out[ay * N + x0] = Math.abs(k) === r ? edge : col;
    }
    if (r >= 2) {
      out[y0 * N + x0] = hex("#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    // Gentle tavern knock tilt pivoted near barrel base
    const ang = Math.sin(ph) * 0.055 + Math.sin(ph * 2) * 0.015;
    const bounce = Math.round(Math.abs(Math.sin(ph)) * 2.4);
    const pivotX = 82, pivotY = 138;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);

    // Glint wave sweeping across iron bands
    const sweep1 = -1.35 + (f / 26) * 2.7;
    const sweep2 = -1.35 + (((f + 12) % 36) / 26) * 2.7;
    const glintC = hex("#edf5ff");
    const glintW = hex("#ffffff");

    const y0 = Math.max(4, minY - 6), y1 = Math.min(N - 5, maxY + 4);
    const x0 = Math.max(4, minX - 8), x1 = Math.min(N - 5, maxX + 8);
    for (let dy = y0; dy <= y1; dy++) {
      const ry = (dy + bounce) - pivotY;
      for (let dx = x0; dx <= x1; dx++) {
        const rx = dx - pivotX;
        const sx = Math.round(pivotX + rx * ca - ry * sa);
        const sy = Math.round(pivotY + rx * sa + ry * ca);
        if (sx < minX || sx > maxX || sy < minY || sy > maxY) continue;
        const si = sy * N + sx;
        const c = sprite[si];
        if (!c) continue;
        const hm = spriteHoop[si];
        if (hm === 1 || hm === 2) {
          const u = spriteU[si];
          const d = Math.abs(u - (hm === 1 ? sweep1 : sweep2));
          if (d < 0.08) out[dy * N + dx] = glintW;
          else if (d < 0.17) out[dy * N + dx] = mix(c, glintC, 0.58);
          else out[dy * N + dx] = c;
        } else {
          out[dy * N + dx] = c;
        }
      }
    }

    // Brief twinkle on upper & lower metal bands
    const t1 = (f + 30) % 36;
    if (t1 < 8) sparkle(63, 62 - bounce, [0, 2, 4, 5, 4, 3, 2, 1][t1], hex("#e6f2ff"), hex("#5e76a4"));
    const t2 = (f + 12) % 36;
    if (t2 < 8) sparkle(106, 110 - bounce, [0, 1, 3, 4, 3, 2, 1, 0][t2], hex("#fff2c2"), hex("#8c6b32"));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wooden_barrel_hi;
},
function(){
const tool_wooden_crate_hi = (() => {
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
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * amt;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const pineR = ramp(["#341812", "#592819", "#833d20", "#ac5b27", "#cf7f34", "#eaa548", "#f8c96b", "#ffeba8"], 28);
  const darkR = ramp(["#210f0d", "#3d1b15", "#5f2c1b", "#844223", "#a85c2b", "#c87a38"], 24);
  const ironR = ramp(["#151620", "#2f3344", "#5d647c", "#9da7bf", "#eef4ff"], 12);
  const outlineCol = hex("#261212");

  // Oblique 3-quarter wooden crate vertices
  // Top face: TL, TR, FR, FL
  const TL = [56, 20], TR = [142, 34], FR = [110, 62], FL = [22, 48];
  const B_FL = [22, 134], B_FR = [110, 146], B_TR = [142, 114];

  // Solve bilinear UV inside a quad (p00, p10, p11, p01)
  function invQuad(px, py, p00, p10, p01) {
    const vx = p10[0] - p00[0], vy = p10[1] - p00[1];
    const wx = p01[0] - p00[0], wy = p01[1] - p00[1];
    const det = vx * wy - vy * wx;
    const dx = px - p00[0], dy = py - p00[1];
    return [(dx * wy - dy * wx) / det, (vx * dy - vy * dx) / det];
  }

  function woodTex(u, v, seed, hor) {
    const gu = hor ? u * 2.2 : u * 11.0;
    const gv = hor ? v * 11.0 : v * 2.2;
    const warp = snoise(gu * 0.9 + seed, gv * 0.9 - seed) * 2.1;
    const wave = Math.sin((hor ? gv : gu) * 1.9 + warp) * 0.5 + 0.5;
    const fine = snoise(gu * 2.6 + seed * 3, gv * 2.6);
    return wave * 0.16 + (fine - 0.5) * 0.12;
  }

  function drawNail(buf, occ, cx, cy) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.8) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 2 || x >= N - 2 || y < 2 || y >= N - 2) continue;
        const i = y * N + x;
        occ[i] = 1;
        if (d > 2.1) buf[i] = hex("#261210");
        else if (dx <= -0.5 && dy <= -0.5) buf[i] = ironR[10];
        else if (dx >= 1 && dy >= 1) buf[i] = ironR[2];
        else buf[i] = ironR[5];
      }
    }
  }

  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const edgeTag = new Uint8Array(N * N); // 1=bevel edge for glint sweep

  // Rasterize each face cleanly
  // 1) Top face (bright warm sunlit pine planks)
  for (let y = 16; y <= 66; y++) {
    for (let x = 18; x <= 146; x++) {
      const [u, v] = invQuad(x, y, TL, TR, FL);
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const idx = y * N + x;
      occ[idx] = 1;

      const border = Math.min(u, 1 - u, v, 1 - v);
      let l = 0.72 - u * 0.16 - v * 0.08;
      if (border < 0.11) {
        // Outer top frame planks
        const isTB = v < 0.11 || v > 0.89;
        l += woodTex(u, v, isTB ? 1.2 : 4.6, isTB);
        if (border < 0.025) l += 0.18;
        if (Math.abs(v - 0.11) < 0.015 || Math.abs(v - 0.89) < 0.015 || Math.abs(u - 0.11) < 0.015 || Math.abs(u - 0.89) < 0.015) l = 0.12;
        if (border < 0.045) edgeTag[idx] = 1;
      } else {
        // Recessed horizontal slat planks
        const pv = (v - 0.11) / 0.78 * 4;
        const plank = Math.floor(pv);
        const pf = pv - plank;
        l -= 0.07;
        l += woodTex(u, pf, 7.1 + plank * 2.3, true) + ((plank % 2) ? 0.04 : -0.02);
        if (pf < 0.06) l = 0.10;
        else if (pf < 0.15) l += 0.11;
        else if (pf > 0.90) l -= 0.12;
        // Shadow from top-left inner frame lip
        if (v < 0.17 || u < 0.16) l -= 0.16;
      }
      baseBuf[idx] = pick(pineR, l, x, y, 0.05);
    }
  }

  // 2) Front face (with sturdy border frame + diagonal cross-brace!)
  for (let y = 44; y <= 150; y++) {
    for (let x = 18; x <= 114; x++) {
      const [u, v] = invQuad(x, y, FL, FR, B_FL);
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const idx = y * N + x;
      occ[idx] = 1;

      const m = 0.14;
      const inFrame = u < m || u > 1 - m || v < m || v > 1 - m;
      // Diagonal brace running from top-left to bottom-right
      const dDiag = Math.abs((u - v));
      const inBrace = !inFrame && dDiag < 0.155;

      let l = 0.56 - v * 0.14 - u * 0.08;
      if (inFrame) {
        const isVert = (u < m || u > 1 - m) && !(v < m || v > 1 - m);
        l += woodTex(u, v, isVert ? 12.1 : 15.4, !isVert);
        if (u < 0.03 || v < 0.03) { l += 0.18; edgeTag[idx] = 1; }
        if (u > 0.96) { l += 0.10; edgeTag[idx] = 1; }
        if (v > 0.94) l -= 0.16;
        // Crisp inner bevel seam
        if (!isVert && (Math.abs(v - m) < 0.018 || Math.abs(v - (1 - m)) < 0.018)) l = 0.10;
        if (isVert && (Math.abs(u - m) < 0.018 || Math.abs(u - (1 - m)) < 0.018)) l = 0.10;
        // Corner miter joints
        if (u < m && v < m && Math.abs(v - m) < 0.018) l = 0.10;
        if (u > 1 - m && v < m && Math.abs(v - m) < 0.018) l = 0.10;
        if (u < m && v > 1 - m && Math.abs(v - (1 - m)) < 0.018) l = 0.10;
        if (u > 1 - m && v > 1 - m && Math.abs(v - (1 - m)) < 0.018) l = 0.10;
      } else if (inBrace) {
        const su = (u + v) * 0.5, sv = (u - v) / 0.155;
        l += 0.04 + woodTex(su, sv * 0.4, 21.7, true);
        if (Math.abs(sv) > 0.88) l = 0.12;
        else if (sv > 0.65) l += 0.14;
        else if (sv < -0.65) l -= 0.14;
      } else {
        // Deep recessed inner slats
        const pv = (v - m) / (1 - 2 * m) * 4;
        const plank = Math.floor(pv);
        const pf = pv - plank;
        l -= 0.19;
        l += woodTex(u, pf, 28.0 + plank * 3.1, true) + ((plank === 1) ? -0.04 : 0.02);
        if (pf < 0.07) l = 0.06;
        else if (pf < 0.16) l += 0.09;
        // Contact AO cast by frame & diagonal brace
        if (v - m < 0.09) l -= (0.09 - (v - m)) * 2.2;
        if (u - m < 0.08) l -= (0.08 - (u - m)) * 2.0;
        if (dDiag >= 0.155 && dDiag < 0.23 && u < v) l -= (0.23 - dDiag) * 2.6;
        if (dDiag >= 0.155 && dDiag < 0.20 && u > v) l -= (0.20 - dDiag) * 1.4;
      }
      baseBuf[idx] = pick(pineR, l, x, y, 0.05);
    }
  }

  // 3) Right side face (shaded darker timber + reverse diagonal brace)
  for (let y = 30; y <= 148; y++) {
    for (let x = 106; x <= 146; x++) {
      const [u, v] = invQuad(x, y, FR, TR, B_FR);
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const idx = y * N + x;
      occ[idx] = 1;

      const m = 0.16;
      const inFrame = u < m || u > 1 - m || v < m || v > 1 - m;
      const dDiag = Math.abs(u - (1 - v));
      const inBrace = !inFrame && dDiag < 0.19;

      let l = 0.56 - u * 0.22 - v * 0.16;
      if (inFrame) {
        const isVert = (u < m || u > 1 - m) && !(v < m || v > 1 - m);
        l += woodTex(u, v, isVert ? 33.4 : 38.2, !isVert);
        if (u < 0.06) { l += 0.14; edgeTag[idx] = 1; }
        if (v < 0.05) l += 0.08;
        if (Math.abs(u - m) < 0.025 || Math.abs(u - (1 - m)) < 0.025 || Math.abs(v - m) < 0.02 || Math.abs(v - (1 - m)) < 0.02) l = 0.10;
      } else if (inBrace) {
        const sv = (u - (1 - v)) / 0.19;
        l += 0.03 + woodTex((u + 1 - v) * 0.5, sv * 0.4, 42.1, true);
        if (Math.abs(sv) > 0.85) l = 0.08;
        else if (sv < -0.60) l += 0.12;
      } else {
        const pv = (v - m) / (1 - 2 * m) * 4;
        const plank = Math.floor(pv);
        const pf = pv - plank;
        l -= 0.18;
        l += woodTex(u, pf, 49.0 + plank * 1.9, true);
        if (pf < 0.08) l = 0.05;
        if (v - m < 0.08) l -= 0.14;
        if (dDiag >= 0.19 && dDiag < 0.26) l -= 0.16;
      }
      baseBuf[idx] = pick(darkR, l, x, y, 0.05);
    }
  }

  // Wrought-iron corner & brace nails
  const nails = [
    [29, 58], [102, 70], [29, 126], [102, 138],
    [35, 68], [95, 130], [116, 68], [136, 46],
    [116, 134], [136, 108], [60, 27], [128, 37]
  ];
  for (const [nx, ny] of nails) drawNail(baseBuf, occ, nx, ny);

  // Colored warm-dark outline
  const sprite = new Uint32Array(N * N);
  const spriteEdge = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) {
        sprite[i] = baseBuf[i];
        spriteEdge[i] = edgeTag[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        sprite[i] = outlineCol;
      } else if (y > 118 && occ[i - N * 2]) {
        sprite[i] = outlineCol;
      }
    }
  }

  let minX = N, maxX = 0, minY = N, maxY = 0;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (sprite[y * N + x]) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  function sparkle(cx, cy, r, col, edge) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let k = -r; k <= r; k++) {
      const x1 = cx + k, y1 = cy + k;
      if (x1 > 2 && x1 < N - 3) out[cy * N + x1] = Math.abs(k) === r ? edge : col;
      if (y1 > 2 && y1 < N - 3) out[y1 * N + cx] = Math.abs(k) === r ? edge : col;
    }
    out[cy * N + cx] = hex("#fffdf2");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    // Light springy crate hop
    const hop = Math.max(0, Math.sin(ph));
    const lift = Math.round(hop * hop * 6.5);
    const sxMul = 1 + (hop > 0.05 ? 0.015 * Math.cos(ph * 2) : -0.02);
    const syMul = 1 / sxMul;
    const pivotX = 82, pivotY = 148;

    // Warm bevel gleam traveling along front-top and corner wood edge
    const sweepPos = -30 + (f / 28) * 230;
    const warmHi = hex("#fff3be");

    for (let dy = Math.max(4, minY - 10); dy <= Math.min(N - 5, maxY + 4); dy++) {
      const sy = Math.round(pivotY + (dy + lift - pivotY) * syMul);
      if (sy < minY || sy > maxY) continue;
      for (let dx = Math.max(4, minX - 4); dx <= Math.min(N - 5, maxX + 4); dx++) {
        const sx = Math.round(pivotX + (dx - pivotX) * sxMul);
        if (sx < minX || sx > maxX) continue;
        const si = sy * N + sx;
        const c = sprite[si];
        if (!c) continue;
        if (spriteEdge[si]) {
          const d = Math.abs((sx + sy * 0.7) - sweepPos);
          if (d < 10) out[dy * N + dx] = mix(c, warmHi, 0.72 * (1 - d / 10));
          else out[dy * N + dx] = c;
        } else {
          out[dy * N + dx] = c;
        }
      }
    }

    // Crisp corner glint on upper-left beveled wood corner
    const t1 = (f + 26) % 36;
    if (t1 < 10) sparkle(109, 62 - lift, [0, 2, 4, 6, 6, 5, 3, 2, 1, 0][t1], hex("#ffe998"), hex("#9e6222"));
    const t2 = (f + 10) % 36;
    if (t2 < 8) sparkle(28, 48 - lift, [0, 2, 4, 4, 3, 2, 1, 0][t2], hex("#fff0b5"), hex("#8c5522"));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wooden_crate_hi;
},
function(){
const tool_fishing_rod_wood_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);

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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const rodR = ramp(["#3c1c12", "#68321b", "#995125", "#c97936", "#eaab56", "#ffda8c"], 20);
  const corkR = ramp(["#5a3420", "#8e5834", "#bc7f4a", "#dfa66c", "#f4cd95"], 14);
  const wrapR = ramp(["#47101d", "#841c2c", "#bd2d3b", "#eb585f"], 10);
  const brassR = ramp(["#4e3212", "#916322", "#d09c3b", "#f8d46e", "#fff4b8"], 12);
  const blueR = ramp(["#0f1f4a", "#173c82", "#2064ba", "#3990e6", "#7cc2ff", "#dff3ff"], 20);
  const steelR = ramp(["#1e2436", "#424c66", "#7684a3", "#b8c5de", "#f3f7ff"], 14);
  const bobRedR = ramp(["#520e1e", "#8f1628", "#c82734", "#eb4d4b", "#ff8478", "#ffd4cc"], 20);
  const bobWhtR = ramp(["#64708a", "#9ba7bf", "#cfd8ea", "#ecf1fb", "#ffffff"], 16);
  const outWood = hex("#261210");
  const outCool = hex("#131c36");
  const outBob = hex("#2e1118");

  const lineCol = hex("#eef4ff");
  const lineEdge = hex("#5c749e");

  function bezier(p0, p1, p2, t) {
    const u = 1 - t;
    return [
      u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
      u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]
    ];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && x <= N - 4 && y >= 3 && y <= N - 4) buf[y * N + x] = c;
  }
  function disc(buf, cx, cy, r, fn) {
    const rr = Math.ceil(r + 0.5);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const c = fn(dx, dy, d / r);
        if (c) put(buf, cx + dx, cy + dy, c);
      }
    }
  }
  function strokeLine(buf, x0, y0, x1, y1, r, fn) {
    const len = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= len; i++) {
      const t = i / len;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      disc(buf, cx, cy, r, (dx, dy, rn) => fn(dx, dy, rn, t));
    }
  }

  function addOutline(buf, edgeCol, extraMap) {
    const res = new Uint32Array(buf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) {
          res[i] = extraMap ? extraMap(x, y) : edgeCol;
        }
      }
    }
    return res;
  }

  function renderPart(drawFn, outlineCol) {
    work.fill(0);
    drawFn(work);
    const withEdge = addOutline(work, outlineCol);
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) {
      if (withEdge[i]) { idx.push(i); col.push(withEdge[i]); }
    }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }

  function drawBobber(buf, bx, by, r, tilt) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    // Brass eyelet cap on top
    disc(buf, bx - st * (r + 3), by - ct * (r + 3), 4.0, (dx, dy, rn) =>
      pick(brassR, 0.55 - dx * 0.1 - dy * 0.1, dx + bx, dy + by, 0.04));
    put(buf, bx - st * (r + 4), by - ct * (r + 4), hex("#1e1312"));
    // Plump painted sphere (top crimson, bottom cream-white)
    disc(buf, bx, by, r, (dx, dy, rn) => {
      const rx = dx * ct - dy * st;
      const ry = dx * st + dy * ct;
      const nx = dx / r, ny = dy / r, nz = Math.sqrt(Math.max(0, 1 - rn * rn));
      let l = 0.25 + Math.max(0, -0.45 * nx - 0.55 * ny + 0.72 * nz) * 0.65;
      // Warm specular gloss dot
      const h = Math.hypot(nx + 0.35, ny + 0.38);
      if (h < 0.22) l += (0.22 - h) * 1.9;
      if (ny > 0.45 && nx > 0.1) l += 0.10;
      const isRed = ry < -1.0;
      if (Math.abs(ry + 1.0) < 1.1) return hex("#3b1520");
      return pick(isRed ? bobRedR : bobWhtR, l, Math.round(bx + dx), Math.round(by + dy), 0.05);
    });
    // Small bottom tapered cork peg
    disc(buf, bx + st * (r + 2), by + ct * (r + 2), 3.6, (dx, dy) =>
      pick(bobRedR, 0.42 - dx * 0.1 - dy * 0.08, Math.round(bx + dx), Math.round(by + dy), 0.04));
    // Glossy windowless curved highlight streak
    for (let k = -4; k <= 2; k++) {
      put(buf, bx - r * 0.42 + k * 0.7, by - r * 0.45 + Math.abs(k + 1) * 0.45, hex("#fff5f2"));
    }
    put(buf, bx - r * 0.48, by - r * 0.25, hex("#ffffff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    // Bobber tug profile: dips down with lively spring bounce
    const tug = Math.pow(Math.max(0, Math.sin(ph)), 2.2) * 10 - Math.sin(ph * 3) * 1.8;
    const flex = tug * 0.55;

    // 1. Curved bamboo/wood rod arching from lower-left to upper-right
    const p0 = [24, 134];
    const p1 = [54, 48 + flex * 0.35];
    const p2 = [132, 26 + flex];

    work.fill(0);
    const tipPts = [];
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [rx, ry] = bezier(p0, p1, p2, t);
      if (i % 20 === 0 || i === steps) tipPts.push([rx, ry, t]);
      const rad = t < 0.22 ? 6.8 - t * 3.5 : 5.4 - t * 3.9;
      disc(work, rx, ry, rad, (dx, dy, rn) => {
        const px = Math.round(rx + dx), py = Math.round(ry + dy);
        const nz = Math.sqrt(Math.max(0, 1 - rn * rn));
        let l = 0.28 + nz * 0.42 - (dy / rad) * 0.28 - (dx / rad) * 0.14;
        if (t < 0.20) {
          // Textured cork handle with fine warm pores
          const pore = hash(px * 3, py * 3);
          l += (pore > 0.85 ? -0.18 : pore < 0.15 ? 0.10 : 0);
          return pick(corkR, l, px, py, 0.05);
        } else if (t < 0.23 || (t > 0.42 && t < 0.45) || (t > 0.66 && t < 0.69) || (t > 0.84 && t < 0.865)) {
          // Decorative crimson thread wrap / bamboo node ring
          return pick(wrapR, l + 0.08, px, py, 0.04);
        } else if (t < 0.255 || (t > 0.45 && t < 0.465)) {
          // Brass ferrule band
          return pick(brassR, l + 0.14, px, py, 0.04);
        }
        // Varnished golden bamboo wood grain
        const varn = Math.sin(t * 26) * 0.05;
        return pick(rodR, l + varn, px, py, 0.05);
      });
    }
    // Cork butt cap
    disc(work, p0[0] - 1, p0[1] + 2, 6.2, (dx, dy, rn) =>
      pick(brassR, 0.42 - dx * 0.08 - dy * 0.08, Math.round(p0[0] + dx), Math.round(p0[1] + dy), 0.04));

    // Tiny metal wire guides beneath the rod
    for (let g = 1; g < tipPts.length - 1; g++) {
      const [gx, gy] = tipPts[g];
      disc(work, gx + 1, gy + 5.5, 2.2, (dx, dy, rn) =>
        rn > 0.55 ? pick(steelR, 0.68 - dy * 0.1, dx + gx, dy + gy, 0.03) : 0);
    }

    // Blue spinning reel mounted beneath upper-left handle section
    const reelX = 56, reelY = 92;
    // Mounting stem
    strokeLine(work, 47, 74, reelX, reelY - 11, 2.6, (dx, dy) =>
      pick(steelR, 0.55 - dx * 0.12 - dy * 0.08, dx + 50, dy + 80, 0.04));
    // Rounded glossy cobalt reel body
    disc(work, reelX, reelY, 15, (dx, dy, rn) => {
      const nz = Math.sqrt(Math.max(0, 1 - rn * rn));
      let l = 0.20 + Math.max(0, -0.45 * dx / 15 - 0.55 * dy / 15 + 0.72 * nz) * 0.72;
      if (Math.hypot(dx + 5, dy + 6) < 4) l += 0.22;
      // Silver inner spool flange ring
      if (rn > 0.52 && rn < 0.72) return pick(steelR, l + 0.15, Math.round(reelX + dx), Math.round(reelY + dy), 0.04);
      return pick(blueR, l, Math.round(reelX + dx), Math.round(reelY + dy), 0.04);
    });
    // Reel crank handle arm & dark grip knob
    const crankAng = ph * 0.35 - 0.4;
    const kx = reelX + Math.cos(crankAng) * 14, ky = reelY + Math.sin(crankAng) * 12;
    strokeLine(work, reelX, reelY, kx, ky, 2.3, (dx, dy) =>
      pick(steelR, 0.68 - dy * 0.12, dx + reelX, dy + reelY, 0.03));
    disc(work, kx, ky, 4.0, (dx, dy) =>
      pick(corkR, 0.45 - dx * 0.1 - dy * 0.12, Math.round(kx + dx), Math.round(ky + dy), 0.04));
    // Center reel cap nut
    disc(work, reelX, reelY, 3.2, (dx, dy) =>
      pick(brassR, 0.7 - dx * 0.1 - dy * 0.1, Math.round(reelX + dx), Math.round(reelY + dy), 0.03));

    // Subtle crisp outline for rod & reel
    const outlinedRod = addOutline(work, outWood, (x, y) => Math.hypot(x - reelX, y - reelY) < 22 ? outCool : outWood);
    out.set(outlinedRod);

    // 2. Crisp white fishing line from reel to tip and down to bobber
    const tip = bezier(p0, p1, p2, 1.0);
    const bobX = 123;
    const bobY = 104 + Math.round(tug);

    function drawLinePixel(x, y) {
      x = Math.round(x); y = Math.round(y);
      if (x < 3 || x > N - 4 || y < 3 || y > N - 4) return;
      out[y * N + x] = lineCol;
      if (!out[y * N + x + 1]) out[y * N + x + 1] = lineEdge;
    }

    // Reel to tip slack guide line
    const lPts = 52;
    for (let i = 0; i <= lPts; i++) {
      const t = i / lPts;
      const lx = reelX + 10 + (tip[0] - (reelX + 10)) * t;
      const ly = reelY - 8 + (tip[1] - (reelY - 8)) * t + Math.sin(t * Math.PI) * 14;
      const ix = Math.round(lx), iy = Math.round(ly);
      if (iy > 4 && iy < N - 5 && ix > 4 && ix < N - 5 && !out[iy * N + ix]) {
        out[iy * N + ix] = lineCol;
        if (!out[(iy + 1) * N + ix]) out[(iy + 1) * N + ix] = lineEdge;
      }
    }
    // Tip vertical line down to bobber eyelet
    const vLen = Math.max(1, Math.round(bobY - 22 - tip[1]));
    for (let i = 0; i <= vLen; i++) {
      const t = i / vLen;
      const sway = Math.sin(t * Math.PI) * (tip[0] - bobX) * -0.18 + Math.sin(ph) * Math.sin(t * Math.PI) * 1.8;
      drawLinePixel(tip[0] + (bobX - tip[0]) * t + sway, tip[1] + i);
    }

    // 3. Plump red & white enameled bobber
    work.fill(0);
    drawBobber(work, bobX, bobY, 17, Math.sin(ph) * 0.09);
    const bobOut = addOutline(work, outBob);
    for (let i = 0; i < N * N; i++) if (bobOut[i]) out[i] = bobOut[i];

    // Water ripple rings subtly pulsing around the bobber on the tug!
    const rip = Math.max(0, Math.sin(ph - 0.5));
    if (rip > 0.15) {
      const rx = 20 + rip * 16;
      const ry = 5 + rip * 4;
      const ripY = bobY + 14;
      const ripCol = rip > 0.55 ? hex("#9be2ff") : hex("#5aa8e8");
      for (let a = 0; a < 44; a++) {
        const ang = (a / 44) * Math.PI * 2;
        if (Math.sin(ang) < -0.25) continue;
        const wx = Math.round(bobX + Math.cos(ang) * rx);
        const wy = Math.round(ripY + Math.sin(ang) * ry);
        if (wx > 3 && wx < N - 4 && wy > 3 && wy < N - 4 && !out[wy * N + wx]) {
          out[wy * N + wx] = ripCol;
        }
      }
    }

    // Small water drop glints popping beside bobber at peak pull
    if (f >= 6 && f <= 16) {
      const dt = (f - 6) / 10;
      const dx1 = Math.round(bobX - 24 - dt * 10);
      const dy1 = Math.round(bobY + 4 - Math.sin(dt * Math.PI) * 14);
      const dx2 = Math.round(bobX + 24 + dt * 9);
      const dy2 = Math.round(bobY + 8 - Math.sin(dt * Math.PI) * 11);
      const dc = hex("#c8f0ff"), de = hex("#2f6ea8");
      for (const [qx, qy] of [[dx1, dy1], [dx2, dy2]]) {
        if (qx > 4 && qx < N - 5 && qy > 4 && qy < N - 5) {
          out[qy * N + qx] = dc;
          out[qy * N + qx + 1] = de;
          out[(qy + 1) * N + qx] = de;
        }
      }
    }

    // Reel sparkle glint
    const ts = (f + 22) % 36;
    if (ts < 8) {
      const r = [0, 2, 3, 4, 3, 2, 1, 0][ts];
      const sx = reelX - 8, sy = reelY - 10;
      for (let k = -r; k <= r; k++) {
        out[sy * N + sx + k] = Math.abs(k) === r ? hex("#5c98e0") : hex("#ffffff");
        out[(sy + k) * N + sx] = Math.abs(k) === r ? hex("#5c98e0") : hex("#ffffff");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_fishing_rod_wood_hi;
},
function(){
const tool_hammer_wood_hi = (() => {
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
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const steelR = ramp(["#151822", "#272d3d", "#40485e", "#5d6882", "#828ea8", "#aeb9cf", "#dbe4f5", "#f8fbff"], 28);
  const woodR = ramp(["#341812", "#5e2b18", "#8d4720", "#bb6a2c", "#e09441", "#f4be66", "#ffe4a0"], 26);
  const gripR = ramp(["#1c1118", "#35202e", "#523244", "#704a5d", "#94687d"], 16);
  const outIron = hex("#131520");
  const outWood = hex("#281210");

  // Render hammer upright in local coordinates (origin at head-neck center)
  // Handle runs down along +y, head spans left (-x striking face) to right (+x curved claw)
  const sprite = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const matTag = new Uint8Array(N * N); // 1=iron, 2=wood

  // Local origin centered so rotated hammer fits generously inside 164x164
  const ox = 76, oy = 48;

  // 1. Hickory wood handle (tapered ergonomic curve extending down to +96)
  for (let ly = 0; ly <= 96; ly++) {
    const t = ly / 96;
    const hw = 7.4 + t * 3.8 + Math.sin(t * Math.PI * 1.4 - 0.5) * 2.2 - (t < 0.25 ? (0.25 - t) * 4 : 0);
    const bulge = t > 0.85 ? ((t - 0.85) / 0.15) * 2.6 : 0;
    const halfW = hw + bulge;
    const cx = Math.sin(t * 2.4) * 1.6;
    for (let lx = Math.floor(cx - halfW - 1); lx <= Math.ceil(cx + halfW + 1); lx++) {
      const u = (lx - cx) / halfW;
      if (Math.abs(u) > 1.0) continue;
      if (ly > 92 && Math.abs(u) > 0.72) continue;
      const sx = Math.round(ox + lx), sy = Math.round(oy + ly);
      if (sx < 4 || sx >= N - 4 || sy < 4 || sy >= N - 4) continue;
      const idx = sy * N + sx;
      occ[idx] = 1;
      matTag[idx] = 2;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      if (t > 0.76) {
        // Dark ribbed leather grip at handle butt
        const rib = Math.sin(ly * 0.95) * 0.14;
        const l = 0.24 + nz * 0.44 - u * 0.22 + rib + (hash(sx, sy) - 0.5) * 0.05;
        sprite[idx] = pick(gripR, l, sx, sy, 0.04);
      } else {
        const warp = snoise(u * 2.2, t * 4.5) * 2.0;
        const grain = Math.sin(u * 9.5 + warp) * 0.12 + (snoise(u * 4, t * 14) - 0.5) * 0.14;
        let l = 0.24 + nz * 0.48 - u * 0.24 + grain;
        // Contact AO under iron collar
        if (ly < 10) l -= (1 - ly / 10) * 0.34;
        // Subtle brass ring separating leather grip
        if (t > 0.735 && t <= 0.76) {
          sprite[idx] = pick(ramp(["#4e3214", "#b8842e", "#f7d478"], 10), 0.3 + nz * 0.6 - u * 0.2, sx, sy, 0.03);
        } else {
          sprite[idx] = pick(woodR, l, sx, sy, 0.05);
        }
      }
    }
  }

  // 2. Forged iron hammer head spanning lx in [-42..46], curved claw on right
  for (let ly = -28; ly <= 22; ly++) {
    for (let lx = -44; lx <= 48; lx++) {
      let hit = false;
      let l = 0.35;
      const pit = (snoise(lx * 0.38, ly * 0.38) - 0.5) * 0.14;
      const brush = (snoise(lx * 0.16, ly * 1.1) - 0.5) * 0.08;

      // Central collar cheek & eye socket around handle
      if (lx >= -14 && lx <= 13 && ly >= -14 && ly <= 13) {
        const corner = Math.hypot(Math.max(0, Math.abs(lx) - 10), Math.max(0, Math.abs(ly) - 9));
        if (corner <= 4.2) {
          hit = true;
          const yn = ly / 13;
          l = 0.52 - yn * 0.28 - lx * 0.008 + pit * 0.6 + brush;
          if (ly < -8) l += 0.18;
          if (Math.abs(lx) < 8 && ly > 7) l -= 0.15;
        }
      }
      // Neck taper & flared octagonal striking face on the left
      if (lx >= -42 && lx < -12) {
        const t = (-12 - lx) / 30;
        const neckW = t < 0.48 ? 10.5 - Math.sin(t / 0.48 * Math.PI) * 3.0 : 9.5 + (t - 0.48) / 0.52 * 5.2;
        if (Math.abs(ly) <= neckW) {
          hit = true;
          const yn = ly / neckW;
          const isFace = lx <= -35;
          l = (isFace ? 0.62 : 0.48) - yn * 0.34 + pit * 0.5 + brush;
          if (yn < -0.52) l += 0.26;
          else if (yn > 0.56) l -= 0.18;
          // Crisp chamfer rim before striking face
          if (lx > -37 && lx <= -33) l += 0.20;
          // Subtle bevel ridge line
          if (Math.abs(yn + 0.18) < 0.09) l += 0.10;
        }
      }
      // Curved sharp carpenter's claw on the right with split center notch
      if (lx > 10 && lx <= 46) {
        const t = (lx - 10) / 36;
        const centerY = -4 + t * t * 18;
        const halfH = 12 * (1 - t * 0.78);
        const dist = ly - centerY;
        if (Math.abs(dist) <= halfH) {
          // Subtle claw split shadow near tip
          hit = true;
          const yn = dist / Math.max(2, halfH);
          l = 0.54 - yn * 0.32 - t * 0.08 + pit * 0.4 + brush;
          if (yn < -0.45) l += 0.24;
          if (t > 0.55 && Math.abs(dist - 0.8) < 1.1) l = 0.08;
        }
      }

      if (hit) {
        const sx = Math.round(ox + lx), sy = Math.round(oy + ly);
        if (sx < 4 || sx >= N - 4 || sy < 4 || sy >= N - 4) continue;
        const idx = sy * N + sx;
        occ[idx] = 1;
        matTag[idx] = 1;
        sprite[idx] = pick(steelR, l, sx, sy, 0.04);
      }
    }
  }

  // Selective colored outline around upright hammer
  const baked = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { baked[i] = sprite[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        const isMetal = matTag[i - 1] === 1 || matTag[i + 1] === 1 || matTag[i - N] === 1 || matTag[i + N] === 1;
        baked[i] = isMetal ? outIron : outWood;
      }
    }
  }

  function star(cx, cy, r, col, edge) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let k = -r; k <= r; k++) {
      const ax = cx + k, ay = cy + k;
      if (ax > 2 && ax < N - 3 && cy > 2 && cy < N - 3) out[cy * N + ax] = Math.abs(k) === r ? edge : col;
      if (ay > 2 && ay < N - 3 && cx > 2 && cx < N - 3) out[ay * N + cx] = Math.abs(k) === r ? edge : col;
    }
    out[cy * N + cx] = hex("#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    // Rhythmic tap-tap hammer motion pivoted near lower grip
    let swing = 0;
    if (f < 8) swing = Math.sin((f / 8) * Math.PI * 0.5) * 0.28; // pull back
    else if (f < 12) swing = 0.28 - ((f - 8) / 4) * 0.52;       // brisk strike forward
    else if (f < 16) swing = -0.24 + Math.sin(((f - 12) / 4) * Math.PI * 0.5) * 0.24; // rebound
    else swing = Math.sin(((f - 16) / 8) * Math.PI) * 0.04;

    const baseAngle = -0.44 + swing;
    const ca = Math.cos(-baseAngle), sa = Math.sin(-baseAngle);
    const destPx = 94, destPy = 128;
    const srcPx = ox, srcPy = oy + 82;

    out.fill(0);
    for (let dy = 4; dy < N - 4; dy++) {
      const ry = dy - destPy;
      for (let dx = 4; dx < N - 4; dx++) {
        const rx = dx - destPx;
        const sx = Math.round(srcPx + rx * ca - ry * sa);
        const sy = Math.round(srcPy + rx * sa + ry * ca);
        if (sx < 2 || sx >= N - 2 || sy < 2 || sy >= N - 2) continue;
        const c = baked[sy * N + sx];
        if (c) out[dy * N + dx] = c;
      }
    }

    // Impact sparkle right after the strike hits
    if (f >= 11 && f <= 17) {
      const k = [3, 6, 8, 6, 4, 2, 1][f - 11];
      star(32, 74, k, hex("#ffe985"), hex("#a8641c"));
      star(26, 94, Math.max(0, k - 3), hex("#fff8cc"), hex("#966824"));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_hammer_wood_hi;
},
function(){
const tool_wrench_silver_hi = (() => {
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
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const chromeR = ramp(["#1d2436", "#37425c", "#586684", "#7e8eab", "#a8b6cf", "#ced8eb", "#ecf2fc", "#ffffff"], 32);
  const recessR = ramp(["#252d42", "#424f6c", "#667696", "#90a0bd", "#bcc8de"], 20);
  const outlineCol = hex("#182034");

  // Render spanner horizontally in local space (x from -66 to +66), then rotate cleanly per frame
  const cx0 = 82, cy0 = 82;
  const sprite = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const localU = new Float32Array(N * N);
  const localV = new Float32Array(N * N);

  function jawSDF(lx, ly, cx, cy, outerR, openAng, slotW, slotDepth) {
    const dx = lx - cx, dy = ly - cy;
    const d = Math.hypot(dx, dy) - outerR;
    const ca = Math.cos(openAng), sa = Math.sin(openAng);
    const u = dx * ca + dy * sa;
    const v = -dx * sa + dy * ca;
    // Open U-shaped hex jaw cutout
    const cutX = Math.max(0, slotDepth - u);
    const cutY = Math.max(0, Math.abs(v) - slotW);
    const slot = (u > -slotDepth * 0.2 && Math.abs(v) < slotW) ? Math.min(u + slotDepth * 0.2, slotW - Math.abs(v)) : -Math.hypot(cutX, cutY);
    const back = u < 0 ? 1 : -1;
    // Simple exact union: inside disk AND outside mouth box
    const inDisk = Math.hypot(dx, dy) <= outerR;
    const inMouth = u > -3.5 && Math.abs(v) < slotW;
    if (!inDisk || inMouth) return -1;
    // Return edge closeness for bevel shading
    const edgeD = Math.min(outerR - Math.hypot(dx, dy), Math.max(u > -3.5 ? Math.abs(v) - slotW : 99, -3.5 - u));
    return edgeD + 0.001 + (back * 0);
  }

  for (let y = 14; y < N - 14; y++) {
    for (let x = 14; x < N - 14; x++) {
      const lx = x - cx0;
      const ly = y - cy0;
      // Elongated beam shaft along x in [-44..44]
      let inShape = false;
      let edgeDist = 99;
      let inRecess = false;
      let jawType = 0;

      const beamW = 9.5 + Math.max(0, (Math.abs(lx) - 24) / 20) * 3.8;
      if (Math.abs(lx) <= 44 && Math.abs(ly) <= beamW) {
        inShape = true;
        edgeDist = beamW - Math.abs(ly);
        if (Math.abs(lx) <= 30 && Math.abs(ly) <= 4.8) inRecess = true;
      }

      // Larger lower-left open jaw (x=-48, y=1, mouth opening left-up)
      const jL = jawSDF(lx, ly, -47, 1, 23.5, Math.PI - 0.14, 9.6, 22);
      if (jL >= 0) {
        inShape = true;
        jawType = 1;
        edgeDist = Math.min(edgeDist, jL);
        if (Math.abs(lx + 47) < 16 && Math.abs(ly) < 14) inRecess = false;
      }
      // Slightly smaller upper-right open jaw (x=47, y=-1, mouth opening right-down)
      const jR = jawSDF(lx, ly, 47, -1, 21.5, -0.14, 8.6, 20);
      if (jR >= 0) {
        inShape = true;
        jawType = 2;
        edgeDist = Math.min(edgeDist, jR);
        if (Math.abs(lx - 47) < 15 && Math.abs(ly) < 13) inRecess = false;
      }

      if (!inShape) continue;
      const idx = y * N + x;
      occ[idx] = 1;
      localU[idx] = lx;
      localV[idx] = ly;

      // Brushed stainless steel striations along shaft
      const brush = (snoise(lx * 0.10, ly * 1.45) - 0.5) * 0.09 + (hash(x, y) - 0.5) * 0.03;
      // Chromatic reflection gradient (bright top-left, cool slate bottom-right, sky bounce!)
      let l = 0.56 - (ly / 22) * 0.36 - (lx / 95) * 0.10 + brush;

      if (inRecess) {
        // Sunken satin I-beam groove panel along the center of the handle
        const ry = ly / 4.8;
        let rl = 0.36 + ry * 0.14 + brush * 1.1;
        if (Math.abs(ly) > 3.6) rl = ry < 0 ? 0.14 : 0.72;
        if (Math.abs(lx) > 28) rl = lx < 0 ? 0.18 : 0.66;
        sprite[idx] = pick(recessR, rl, x, y, 0.04);
      } else {
        // Bright chamfered outer bevels on jaws and shaft
        if (edgeDist < 2.2) {
          if (ly < 0) l += 0.24;
          else l -= 0.18;
        }
        // Subtle crisp ridge specular on the jaw flats
        if (jawType && edgeDist > 2.2 && edgeDist < 5.5) l += 0.10;
        // Cool horizon bounce along lower edge
        if (edgeDist > 0.8 && edgeDist < 3.4 && ly > 4) l += 0.18;
        // Slight crisp milled notch inner shadow near jaw roots
        if (Math.abs(lx) > 31 && Math.abs(lx) < 35 && !inRecess && Math.abs(ly) < 5.5) l -= 0.12;
        sprite[idx] = pick(chromeR, l, x, y, 0.04);
      }
    }
  }

  // Selective steel-navy outline
  const baked = new Uint32Array(N * N);
  const bakedU = new Float32Array(N * N);
  const bakedV = new Float32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) {
        baked[i] = sprite[i];
        bakedU[i] = localU[i];
        bakedV[i] = localV[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baked[i] = outlineCol;
      }
    }
  }

  function sparkle(cx, cy, r, col, edge) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let k = -r; k <= r; k++) {
      const ax = cx + k, ay = cy + k;
      if (ax > 2 && ax < N - 3) out[cy * N + ax] = Math.abs(k) === r ? edge : col;
      if (ay > 2 && ay < N - 3) out[ay * N + cx] = Math.abs(k) === r ? edge : col;
    }
    out[cy * N + cx] = hex("#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    // Smooth slight tilt around center
    const angle = -0.78 + Math.sin(ph) * 0.14;
    const ca = Math.cos(-angle), sa = Math.sin(-angle);
    const sheenPos = -95 + (f / 28) * 195;
    const hiC = hex("#f7fbff");

    for (let dy = 5; dy < N - 5; dy++) {
      const ry = dy - cy0;
      for (let dx = 5; dx < N - 5; dx++) {
        const rx = dx - cx0;
        const sx = Math.round(cx0 + rx * ca - ry * sa);
        const sy = Math.round(cy0 + rx * sa + ry * ca);
        if (sx < 4 || sx >= N - 4 || sy < 4 || sy >= N - 4) continue;
        const si = sy * N + sx;
        const c = baked[si];
        if (!c) continue;
        if (c === outlineCol) {
          out[dy * N + dx] = c;
          continue;
        }
        const d = Math.abs((bakedU[si] + bakedV[si] * 0.9) - sheenPos);
        if (d < 4.5) out[dy * N + dx] = hex("#ffffff");
        else if (d < 12) out[dy * N + dx] = mix(c, hiC, 0.58 * (1 - d / 12));
        else out[dy * N + dx] = c;
      }
    }

    // Crisp star glints on upper-right & lower-left jaws
    const t1 = (f + 16) % 36;
    if (t1 < 10) sparkle(114, 46, [0, 2, 4, 6, 5, 4, 3, 2, 1, 0][t1], hex("#e8f5ff"), hex("#4d6e9e"));
    const t2 = (f + 34) % 36;
    if (t2 < 8) sparkle(44, 114, [0, 2, 3, 4, 3, 2, 1, 0][t2], hex("#f0f8ff"), hex("#5a749c"));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wrench_silver_hi;
},
function(){
const tool_screwdriver_red_hi = (() => {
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const redR = ramp(["#3f0b18", "#751120", "#b01b27", "#dc3232", "#f55e4c", "#ff957e", "#ffd4c8", "#fff6f2"], 28);
  const darkGripR = ramp(["#220912", "#470f1d", "#721826", "#9f2830", "#cf4b49"], 18);
  const steelR = ramp(["#1d2438", "#3b4764", "#687899", "#9aaac7", "#cdd8eb", "#eef4ff", "#ffffff"], 26);
  const tipR = ramp(["#161b28", "#2d354a", "#4e5973", "#7e8ba6", "#bcc8de"], 18);
  const outRed = hex("#2e0a14");
  const outSteel = hex("#182034");

  // Compute radius profile in upright screwdriver coordinates:
  // u along axis from handle butt (-72) to Phillips tip (+72)
  function radiusAt(u) {
    if (u < -86 || u > 86) return 0;
    if (u < -76) {
      // Domed handle butt
      const t = (u + 86) / 10;
      return Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t))) * 18.0;
    }
    if (u < -16) {
      // Main ergonomic fluted handle
      const t = (u + 76) / 60;
      const swell = Math.sin(t * Math.PI * 0.92 + 0.15) * 3.8;
      return 16.5 + swell;
    }
    if (u < -9) {
      // Finger guard bolster collar ring
      const t = (u + 16) / 7;
      return 19.2 - Math.abs(t - 0.5) * 1.4;
    }
    if (u < -2) {
      // Narrow neck waist
      const t = (u + 9) / 7;
      return 15.5 - t * 5.2;
    }
    if (u < 7) {
      // Chrome ferrule collar
      const t = (u + 2) / 9;
      return 9.8 - t * 3.6;
    }
    if (u < 66) {
      // Cylindrical steel shaft
      return 6.0;
    }
    // Tapered machined Phillips cross-point tip
    const t = (u - 66) / 20;
    return 6.0 * (1 - t * 0.65);
  }

  const cx = 82, cy = 82;
  const ang = -Math.PI / 4; // diagonal pointing upper-right
  const ca = Math.cos(-ang), sa = Math.sin(-ang);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const spin = (f / 36) * Math.PI * 2;
    out.fill(0);

    const occ = new Uint8Array(N * N);
    const mat = new Uint8Array(N * N); // 1=red, 2=steel

    for (let y = 8; y < N - 8; y++) {
      const dy = y - cy;
      for (let x = 8; x < N - 8; x++) {
        const dx = x - cx;
        // Transform into screwdriver axis space (u along handle->tip, v perpendicular)
        const u = dx * ca - dy * sa;
        const v = dx * sa + dy * ca;
        const r = radiusAt(u);
        if (r <= 0 || Math.abs(v) > r) continue;

        const idx = y * N + x;
        const vn = clamp(v / r, -1, 1);
        const nz = Math.sqrt(Math.max(0, 1 - vn * vn));
        const theta = Math.asin(vn); // angle around cylindrical cross-section

        occ[idx] = 1;
        if (u < -2) {
          mat[idx] = 1;
          // 6 deep anti-slip handle flutes rotating with axial spin
          const fluteAng = theta * 3.0 + spin;
          const flute = Math.sin(fluteAng);
          const inChannel = u > -72 && u < -22;
          const micro = (hash(x, y) - 0.5) * 0.03;

          let l = 0.20 + nz * 0.52 - vn * 0.26 + micro;
          if (inChannel) {
            // Sharp specular highlight on ridge crests, rich ruby groove valleys
            l += flute * 0.22;
            if (flute > 0.72 && vn < 0.25) l += 0.20;
            if (flute < -0.70) l -= 0.14;
            // Endcap fade of flute channels
            const endFade = Math.min(u + 72, -22 - u);
            if (endFade < 3) l *= 0.92;
          }
          // Glossy plastic rim highlight streak running lengthwise
          if (vn < -0.35 && vn > -0.62 && u > -76 && u < -12) l += 0.22;
          // Guard ring groove shadow
          if (Math.abs(u + 16) < 1.3 || Math.abs(u + 9) < 1.3) l = 0.08;
          else if (u >= -16 && u <= -9) {
            // Dark glossy collar flange
            out[idx] = pick(darkGripR, l + 0.08, x, y, 0.04);
            continue;
          }
          // Butt dome bright cap highlight
          if (u < -76 && vn < 0.2) l += 0.14;
          out[idx] = pick(redR, l, x, y, 0.04);
        } else if (u < 7) {
          // Brushed chrome bolster transition ring
          mat[idx] = 2;
          const l = 0.30 + nz * 0.52 - vn * 0.28 + Math.sin(theta * 4 + spin) * 0.08;
          out[idx] = pick(steelR, l, x, y, 0.03);
        } else if (u < 66) {
          // Rotating brushed steel cylindrical shaft
          mat[idx] = 2;
          const streak = Math.sin(theta * 2 + spin * 2) * 0.14;
          let l = 0.34 + nz * 0.44 - vn * 0.28 + streak;
          // Razor-sharp moving specular glint strip down shaft
          const shine = Math.cos(theta + 0.65);
          if (shine > 0.88) l += 0.36;
          // Small collar shadow next to handle
          if (u < 11) l -= (11 - u) * 0.06;
          out[idx] = pick(steelR, l, x, y, 0.03);
        } else {
          // Hardened dark-steel machined Phillips cross-point tip rotating cleanly!
          mat[idx] = 2;
          const wing = Math.cos((theta + spin) * 2.0);
          let l = 0.28 + nz * 0.36 - vn * 0.24 + wing * 0.26;
          if (u > 76) l += 0.12;
          if (wing < -0.55) l = 0.10;
          out[idx] = pick(tipR, l, x, y, 0.04);
        }
      }
    }

    // Selective tinted outline
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          const isMetal = mat[i - 1] === 2 || mat[i + 1] === 2 || mat[i - N] === 2 || mat[i + N] === 2;
          out[i] = isMetal ? outSteel : outRed;
        }
      }
    }

    // Small twisting sparkle on steel shaft/tip
    const ts = (f + 4) % 18;
    if (ts < 8) {
      const r = [0, 2, 3, 5, 4, 3, 1, 0][ts];
      const sx = 122, sy = 36;
      for (let k = -r; k <= r; k++) {
        out[sy * N + sx + k] = Math.abs(k) === r ? hex("#7397cc") : hex("#ffffff");
        out[(sy + k) * N + sx] = Math.abs(k) === r ? hex("#7397cc") : hex("#ffffff");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_screwdriver_red_hi;
},
function(){
const tool_paint_bucket_hi = (() => {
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
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const tinR = ramp(["#252b3d", "#48526c", "#74819c", "#a3b1c9", "#cfd9e8", "#eef4fc", "#ffffff"], 26);
  const paintR = ramp(["#0b2159", "#133f96", "#1a68cc", "#2892f0", "#5cc2ff", "#a8e6ff", "#e8fbff"], 28);
  const woodRedR = ramp(["#470e1c", "#7d1624", "#b5252d", "#dd4741", "#f47864", "#ffb5a2"], 22);
  const bristleR = ramp(["#5a3b2a", "#8f6544", "#c49668", "#e8c493", "#fff0c8"], 16);
  const outMetal = hex("#182034");
  const outBlue = hex("#0d1c44");
  const outBrush = hex("#321016");

  // Can center on left-middle so leaning brush fits cleanly on right
  const cx = 64;
  const topY = 48;
  const botY = 132;
  const rx = 44;
  const ry = 16;

  // Pre-render static metallic paint can + leaning red paintbrush
  const staticBuf = new Uint32Array(N * N);
  const staticOcc = new Uint8Array(N * N);
  const staticMat = new Uint8Array(N * N); // 1=tin, 2=brush, 3=paint

  // 1) Steel bucket cylinder wall
  for (let y = topY; y <= botY + ry; y++) {
    for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
      const u = (x - cx) / rx;
      if (Math.abs(u) > 1.0) continue;
      const droop = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
      if (y < topY + droop * 0.25 || y > botY + droop) continue;
      const idx = y * N + x;
      staticOcc[idx] = 1;
      staticMat[idx] = 1;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const brush = (snoise(x * 0.14, y * 1.1) - 0.5) * 0.08;
      // Realistic vertical chrome cylinder reflection bands
      const band1 = Math.exp(-Math.pow((u + 0.44) * 5.2, 2)) * 0.42;
      const band2 = Math.exp(-Math.pow((u - 0.35) * 6.5, 2)) * 0.22;
      let l = 0.30 + z * 0.26 - u * 0.14 + band1 + band2 + brush;
      // Rolled bottom seam bead
      const distBot = (botY + droop) - y;
      if (distBot < 4.5) l += distBot < 2 ? -0.22 : 0.16;
      // Subtle tin rib line near top
      const distTop = y - (topY + droop);
      if (distTop > 4 && distTop < 7) l -= 0.16;
      staticBuf[idx] = pick(tinR, l, x, y, 0.04);
    }
  }

  // 2) Top open metal rim ellipse & deep blue paint pool inside
  for (let y = topY - ry - 3; y <= topY + ry + 3; y++) {
    for (let x = cx - rx - 4; x <= cx + rx + 4; x++) {
      const dx = (x - cx) / (rx + 2);
      const dy = (y - topY) / (ry + 1);
      const d = dx * dx + dy * dy;
      if (d > 1.0) continue;
      const idx = y * N + x;
      staticOcc[idx] = 1;
      if (d > 0.78) {
        staticMat[idx] = 1;
        const l = 0.62 - dy * 0.24 - dx * 0.16;
        staticBuf[idx] = pick(tinR, d > 0.92 ? l - 0.15 : l + 0.12, x, y, 0.03);
      } else {
        staticMat[idx] = 3;
        const poolL = 0.56 - Math.sqrt(d) * 0.22 - dy * 0.20 - dx * 0.18;
        staticBuf[idx] = pick(paintR, poolL, x, y, 0.04);
      }
    }
  }

  // Side wire bail attachment ear lug on left side
  for (let y = topY + 12; y <= topY + 26; y++) {
    for (let x = cx - rx - 5; x <= cx - rx + 2; x++) {
      const idx = y * N + x;
      staticOcc[idx] = 1;
      staticMat[idx] = 1;
      staticBuf[idx] = pick(tinR, 0.42 - (y - topY - 12) * 0.02, x, y, 0.03);
    }
  }

  // 3) Wire handle draped down left-front side of can
  for (let t = 0; t <= 90; t++) {
    const a = Math.PI - (t / 90) * Math.PI * 0.92;
    const wx = cx + Math.cos(a) * (rx + 3.5);
    const wy = topY + 18 + Math.sin(a) * 44;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) > 2.2) continue;
        const ix = Math.round(wx + dx), iy = Math.round(wy + dy);
        if (ix < 4 || ix >= N - 4 || iy < 4 || iy >= N - 4) continue;
        const idx = iy * N + ix;
        staticOcc[idx] = 1;
        staticMat[idx] = 1;
        staticBuf[idx] = pick(tinR, 0.52 - dy * 0.14 - dx * 0.12, ix, iy, 0.03);
      }
    }
  }

  // 4) Leaning red-handled paintbrush on the right side (handle up-right, bristles dipping down!)
  for (let y = 26; y <= 142; y++) {
    for (let x = 96; x <= 148; x++) {
      // Slightly angled brush axis
      const u = (x - 122) * 0.97 + (y - 84) * 0.24;
      const v = -(x - 122) * 0.24 + (y - 84) * 0.97;
      let hit = false;
      let col = 0;
      let mTag = 2;

      if (v >= -58 && v < 4) {
        // Contoured red varnished wooden handle
        const t = (v + 58) / 62;
        const hw = t < 0.25 ? 5.5 + (t / 0.25) * 4.5 : t < 0.65 ? 10.0 - Math.sin((t - 0.25) / 0.40 * Math.PI) * 3.2 : 10.0 + ((t - 0.65) / 0.35) * 4.0;
        if (Math.abs(u) <= hw) {
          // Small hanging hole near top end
          const hole = Math.hypot(u, v + 48);
          if (hole > 2.4) {
            hit = true;
            const un = u / hw;
            const nz = Math.sqrt(Math.max(0, 1 - un * un));
            let l = 0.24 + nz * 0.50 - un * 0.24;
            if (hole < 3.6) l -= 0.22;
            col = pick(woodRedR, l, x, y, 0.04);
          }
        }
      } else if (v >= 4 && v < 22) {
        // Metal crimped ferrule band
        const hw = 14.2 + ((v - 4) / 18) * 1.4;
        if (Math.abs(u) <= hw) {
          hit = true;
          mTag = 1;
          const un = u / hw;
          const nz = Math.sqrt(Math.max(0, 1 - un * un));
          const crimp = (v > 8 && v < 10) || (v > 14 && v < 16) ? -0.18 : 0.06;
          col = pick(tinR, 0.32 + nz * 0.48 - un * 0.22 + crimp, x, y, 0.03);
        }
      } else if (v >= 22 && v <= 56) {
        // Dense bristle tuft saturated with blue paint toward the bottom tip
        const t = (v - 22) / 34;
        const flare = t * 3.8;
        const hw = 15.6 + flare;
        const bristleEdge = Math.sin(u * 2.1) * 1.6;
        if (Math.abs(u) <= hw && v <= 53 + bristleEdge) {
          hit = true;
          const strand = Math.sin(u * 2.8 + snoise(u * 0.6, v * 0.2) * 1.5);
          const wetLine = 0.42 + Math.sin(u * 0.35 + 1.2) * 0.14;
          const un = u / hw;
          let l = 0.38 - un * 0.18 + strand * 0.16;
          if (t > wetLine) {
            mTag = 3;
            col = pick(paintR, l + 0.14, x, y, 0.04);
          } else {
            mTag = 2;
            col = pick(bristleR, l + 0.08, x, y, 0.05);
          }
        }
      }

      if (hit) {
        const idx = y * N + x;
        staticOcc[idx] = 1;
        staticMat[idx] = mTag;
        staticBuf[idx] = col;
      }
    }
  }

  // Animated overflowing wet blue paint drips wrapping over front rim
  const dripSpecs = [
    { u: -0.78, len: 24, w: 0.12, ph: 0.0 },
    { u: -0.45, len: 46, w: 0.15, ph: 1.4 },
    { u: -0.10, len: 30, w: 0.14, ph: 2.6 },
    { u: 0.28, len: 52, w: 0.16, ph: 0.8 },
    { u: 0.64, len: 28, w: 0.13, ph: 3.8 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    const occ = new Uint8Array(staticOcc);
    const mat = new Uint8Array(staticMat);
    out.set(staticBuf);

    // Subtle slosh & glossy drip wave
    for (let y = topY - ry - 2; y <= botY; y++) {
      for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.03) continue;
        const droop = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))) * (ry + 1);
        const lipY = topY + droop;

        // Thick glossy overflow paint coat covering upper rim and front drips
        let dripDepth = 10 + Math.sin(u * 9.0 + ph) * 2.5;
        let isDripHead = false;
        let headDist = 99;
        for (const d of dripSpecs) {
          const du = Math.abs(u - d.u) / d.w;
          if (du < 1.35) {
            const stretch = Math.sin(ph + d.ph) * 5.0;
            const curLen = d.len + stretch;
            const lobe = du < 1.0 ? curLen * Math.pow(Math.cos(du * Math.PI * 0.5), 0.55) : 0;
            if (lobe > dripDepth) dripDepth = lobe;
            const hx = cx + d.u * rx;
            const hy = lipY + curLen - 5;
            const hd = Math.hypot((x - hx) / 6.5, (y - hy) / 6.5);
            if (hd < 1.0) { isDripHead = true; headDist = hd; }
          }
        }
        // Only paint front overflow section (plus gentle top meniscus ripple)
        if (y >= lipY - 4 && y <= lipY + dripDepth) {
          const idx = y * N + x;
          occ[idx] = 1;
          mat[idx] = 3;
          const depthN = clamp((y - (lipY - 4)) / Math.max(8, dripDepth), 0, 1);
          const z = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u)));
          let l = 0.44 + z * 0.22 - u * 0.14;
          // Wet specular highlight streak near top curve and along swollen drip tips
          if (depthN < 0.24) l += 0.22;
          if (depthN > 0.85) l -= 0.16;
          if (isDripHead && headDist < 0.55 && (x - (cx + dripSpecs[0].u * rx)) % 12 < 8) l += 0.26;
          if (Math.abs(u + 0.35) < 0.08 && y < lipY + 26) l += 0.26;
          out[idx] = pick(paintR, l, x, y, 0.04);
        }
        // Soft glossy ripple rings on top liquid pool
        if (y < lipY - 3) {
          const dy = (y - topY) / (ry - 3);
          const dx = (x - cx) / (rx - 4);
          const rad = Math.hypot(dx, dy);
          if (rad < 0.96 && rad > 0.15) {
            const w = Math.sin(rad * 12 - ph * 2);
            if (w > 0.72) {
              out[y * N + x] = pick(paintR, 0.76 - rad * 0.18, x, y, 0.03);
            }
          }
        }
      }
    }

    // Small glistening falling paint drop detaching gently from front-right drip
    const dropT = ((f + 8) % 36) / 36;
    if (dropT > 0.25 && dropT < 0.82) {
      const k = (dropT - 0.25) / 0.57;
      const dx0 = cx + 0.28 * rx;
      const dy0 = topY + ry + 52 + k * k * 24;
      if (dy0 < 145) {
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const shape = Math.hypot(dx / 3.4, (dy - 1) / (dy < 0 ? 4.8 : 3.2));
            if (shape <= 1.0) {
              const ix = Math.round(dx0 + dx), iy = Math.round(dy0 + dy);
              const idx = iy * N + ix;
              occ[idx] = 1; mat[idx] = 3;
              out[idx] = dx <= -1 && dy <= 0 ? hex("#c8f2ff") : pick(paintR, 0.55 - dy * 0.08 - dx * 0.08, ix, iy, 0.03);
            }
          }
        }
      }
    }

    // Selective colored outline around entire composite
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          const m = mat[i - 1] || mat[i + 1] || mat[i - N] || mat[i + N];
          out[i] = m === 3 ? outBlue : m === 2 ? outBrush : outMetal;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_paint_bucket_hi;
},
function(){
const tool_feather_quill_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const featherBuf = new Uint32Array(N * N);
  const featherOcc = new Uint8Array(N * N);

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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const glassR = ramp(["#34476e", "#5b739c", "#8ea6c9", "#bfcfe6", "#e4edf8", "#f7fbff", "#ffffff"], 26);
  const inkR = ramp(["#070b1e", "#0f1942", "#172d75", "#2248a8", "#3d74db", "#7eb2ff"], 24);
  const brassR = ramp(["#472c12", "#87591d", "#c79434", "#f0cb68", "#fff3ba"], 16);
  const featherR = ramp(["#5a6380", "#8792b0", "#b3bdd4", "#d6dced", "#eef1f8", "#fafbfe", "#ffffff"], 28);
  const shaftR = ramp(["#4a435c", "#7c7794", "#b5b2c9", "#e6e4f2", "#ffffff"], 14);
  const outGlass = hex("#1b2644");
  const outFeather = hex("#363f5c");

  // Pre-render the base feathered quill in a clean curved pose anchored at neck (68, 72)
  const pivotX = 68, pivotY = 72;

  function drawFeather(angle) {
    featherBuf.fill(0);
    featherOcc.fill(0);
    const tipDist = 84;
    const baseAngle = -0.78 + angle;
    const dirX = Math.cos(baseAngle), dirY = Math.sin(baseAngle);
    const norX = -dirY, norY = dirX;

    for (let y = 8; y < 102; y++) {
      for (let x = 52; x < 156; x++) {
        const rx = x - pivotX, ry = y - pivotY;
        // Local coordinates along the quill spine with subtle natural upward bow
        const along = rx * dirX + ry * dirY;
        if (along < -2 || along > tipDist) continue;
        const t = along / tipDist;
        const bend = Math.sin(t * Math.PI) * 5.5 + t * t * -4.0;
        const perp = (rx * norX + ry * norY) - bend;

        // Tapered central quill rachis/shaft
        const shaftW = Math.max(0.7, 2.2 * (1 - t * 0.72));
        if (Math.abs(perp) <= shaftW) {
          const idx = y * N + x;
          featherOcc[idx] = 1;
          // Dark ink-stained base tip dipped into bottle
          if (t < 0.14) featherBuf[idx] = pick(inkR, 0.25 + t * 2.5, x, y, 0.03);
          else featherBuf[idx] = pick(shaftR, 0.62 - (perp / shaftW) * 0.28 + t * 0.16, x, y, 0.03);
          continue;
        }

        // Feathery vane plume starts after bare quill barrel (t > 0.24)
        if (t < 0.24) continue;
        const ft = (t - 0.24) / 0.76;
        // Asymmetric sculpted plume outline (wider on outer top side, slimmer inner lower)
        const env = Math.sin(Math.pow(ft, 0.78) * Math.PI);
        const sideW = perp < 0 ? 22.0 * env : 17.5 * env;
        const barbAngle = along - Math.abs(perp) * 0.62;
        const notchWave = Math.sin(barbAngle * 0.75);

        // Two subtle classic feather splits along the outer vane
        const split1 = Math.abs(ft - 0.42 - Math.abs(perp) * 0.008) < 0.022 && perp < -4;
        const split2 = Math.abs(ft - 0.70 - Math.abs(perp) * 0.006) < 0.020 && perp > 4;
        if (split1 || split2) continue;

        const raggedEdge = sideW * (0.94 + notchWave * 0.06);
        if (Math.abs(perp) <= raggedEdge) {
          const idx = y * N + x;
          featherOcc[idx] = 1;
          const pn = Math.abs(perp) / Math.max(1, sideW);
          // Crisp delicate angled barb striations
          const barb = Math.sin(barbAngle * 2.15 + hash(Math.round(barbAngle), 7) * 0.6);
          const barbLight = barb * 0.10;
          // Top-left plume bright snowy white, lower-right cool blue-lavender shadow
          let l = (perp < 0 ? 0.84 : 0.64) - pn * 0.16 + ft * 0.12 + barbLight;
          if (pn > 0.86) l -= 0.12;
          // Soft sheen running beside central shaft
          if (Math.abs(perp) < 4.5 && perp < 0) l += 0.14;
          featherBuf[idx] = pick(featherR, l, x, y, 0.04);
        }
      }
    }
  }

  // Inkwell bottle geometry centered bottom-left under the quill pivot
  const bx = 68, by = 114;
  const bw = 38, bh = 28; // rounded faceted square bottle half-dims

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    // 1. Draw gently swaying feather quill behind neck rim
    const sway = Math.sin(ph) * 0.085 + Math.sin(ph * 2) * 0.015;
    drawFeather(sway);

    // 2. Render thick faceted glass inkwell body + sloshing cobalt ink inside
    const glassBuf = new Uint32Array(N * N);
    const glassOcc = new Uint8Array(N * N);

    // Bottle neck collar & flared glass lip (y in [64..86])
    for (let y = 64; y <= 88; y++) {
      const hw = y < 71 ? 22 : y < 79 ? 17 : 20 + (y - 79) * 1.4;
      for (let x = Math.round(bx - hw); x <= Math.round(bx + hw); x++) {
        const un = (x - bx) / hw;
        const idx = y * N + x;
        glassOcc[idx] = 1;
        if (y >= 67 && y <= 76) {
          // Brass threaded inkwell collar
          const nz = Math.sqrt(Math.max(0, 1 - un * un));
          let l = 0.28 + nz * 0.50 - un * 0.22;
          if (y === 68 || y === 74) l += 0.18;
          if (y === 72) l -= 0.16;
          glassBuf[idx] = pick(brassR, l, x, y, 0.03);
        } else {
          // Thick beveled clear glass shoulder/lip
          const nz = Math.sqrt(Math.max(0, 1 - un * un));
          const l = 0.45 + nz * 0.42 - un * 0.18;
          glassBuf[idx] = pick(glassR, l, x, y, 0.03);
        }
      }
    }

    // Main square cut-glass inkwell body (rounded corners)
    const slosh = Math.sin(ph - 0.6) * 2.2;
    for (let y = by - bh; y <= by + bh; y++) {
      for (let x = bx - bw; x <= bx + bw; x++) {
        const ax = Math.abs(x - bx) - (bw - 10);
        const ay = Math.abs(y - by) - (bh - 10);
        const d = Math.hypot(Math.max(0, ax), Math.max(0, ay));
        if (d > 10.2) continue;
        const idx = y * N + x;
        glassOcc[idx] = 1;

        const isWall = Math.abs(x - bx) > bw - 6 || y > by + bh - 8 || y < by - bh + 4 || d > 5.8;
        const inkLevel = by - 5 + Math.sin((x - bx) * 0.09) * 1.4 + ((x - bx) / bw) * slosh;

        if (isWall) {
          // Thick refracting glass walls with crisp diagonal side bevel highlights
          const un = (x - bx) / bw;
          const vn = (y - by) / bh;
          let l = 0.56 - vn * 0.24 - un * 0.18;
          // Crisp vertical specular reflection band on left edge
          if (x > bx - bw + 2 && x < bx - bw + 6 && y > by - bh + 6 && y < by + bh - 6) l = 0.94;
          // Thick dark-tinted glass base reflecting ink color
          if (y > by + bh - 7) {
            l = 0.26 + (1 - (y - (by + bh - 7)) / 7) * 0.34;
            glassBuf[idx] = pick(mix ? glassR : glassR, l, x, y, 0.03);
            if (x > bx - 22 && x < bx + 18 && y === by + bh - 5) glassBuf[idx] = hex("#9cc6ff");
            continue;
          }
          if (y < by - bh + 4) l += 0.24;
          if (d > 8.2) l -= 0.18;
          glassBuf[idx] = pick(glassR, l, x, y, 0.03);
        } else if (y >= inkLevel) {
          // Deep saturated sapphire-indigo liquid ink pool!
          const depth = clamp((y - inkLevel) / (by + bh - 8 - inkLevel), 0, 1);
          const un = (x - bx) / (bw - 6);
          let l = 0.48 - depth * 0.34 - Math.abs(un) * 0.12;
          // Bright luminous curved meniscus top surface!
          if (y - inkLevel < 3.5) l = 0.84 - Math.abs(un) * 0.22;
          else if (y - inkLevel < 6.0) l = 0.62;
          // Internal blue refraction highlight glow on lower-left corner
          if (depth > 0.65 && un < -0.25) l += 0.16;
          glassBuf[idx] = pick(inkR, l, x, y, 0.04);
        } else {
          // Clear empty upper glass cavity with curved diagonal reflection
          const un = (x - bx) / bw;
          let l = 0.72 - un * 0.14 - (y - (by - bh)) * 0.008;
          if (Math.abs((x - bx) + (y - by) * 0.65 + 14) < 3.5) l = 0.98;
          glassBuf[idx] = pick(glassR, l, x, y, 0.03);
        }
      }
    }

    // Crisp diagonal glass glare gleam traveling gently across the front pane
    const shineX = bx - 30 + ((f + 10) % 36) * 2.2;
    for (let y = by - bh + 8; y < by + bh - 9; y++) {
      const sx = Math.round(shineX + (y - by) * 0.45);
      if (sx > bx - bw + 6 && sx < bx + bw - 6) {
        if (Math.abs(sx - (bx - 22)) < 5 || Math.abs(sx - bx) < 3) {
          glassBuf[y * N + sx] = mix(glassBuf[y * N + sx], hex("#f0f8ff"), 0.38);
        }
      }
    }

    // Layer feather (behind rim lip) and inkwell glass cleanly with individual selective outlines
    const occF = featherOcc;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (occF[i]) out[i] = featherBuf[i];
        else if (occF[i - 1] || occF[i + 1] || occF[i - N] || occF[i + N]) out[i] = outFeather;
      }
    }
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (glassOcc[i]) out[i] = glassBuf[i];
        else if (glassOcc[i - 1] || glassOcc[i + 1] || glassOcc[i - N] || glassOcc[i + N]) out[i] = outGlass;
      }
    }

    // Tiny subtle sparkle twinkling near feather plume tip & glass corner
    const t1 = (f + 24) % 36;
    if (t1 < 8) {
      const r = [0, 1, 3, 4, 3, 2, 1, 0][t1];
      const sx = 128, sy = 22;
      for (let k = -r; k <= r; k++) {
        out[sy * N + sx + k] = Math.abs(k) === r ? hex("#7e94c9") : hex("#ffffff");
        out[(sy + k) * N + sx] = Math.abs(k) === r ? hex("#7e94c9") : hex("#ffffff");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_feather_quill_hi;
},
function(){
const ui_home_solid_hi = (() => {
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
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, a) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * a;
    return r[Math.round(clamp(v + d, 0, 1) * (r.length - 1))];
  }

  const roofR = ramp(["#0d2052", "#163b87", "#1e5ec4", "#3286eb", "#64b2ff", "#b0e0ff", "#e8f8ff"], 26);
  const wallR = ramp(["#928e9e", "#b9b6c4", "#dcd8e0", "#f0ece8", "#fbf8f2", "#ffffff"], 22);
  const stoneR = ramp(["#474b5c", "#6c7285", "#949bad", "#bac0cf", "#dfe3ec"], 16);
  const doorR = ramp(["#3c1c12", "#69321b", "#964d24", "#c27034", "#e09a4e"], 20);
  const glowR = ramp(["#b35c14", "#e68e1e", "#ffbd33", "#ffe169", "#fff7b8"], 18);
  const outBlue = hex("#0f1f48");
  const outWall = hex("#362e3c");

  // Pre-render the cozy stucco house walls + door base
  const wallBuf = new Uint32Array(N * N);
  const wallOcc = new Uint8Array(N * N);
  const wallTag = new Uint8Array(N * N); // 1=wall, 2=door pane

  const cx = 82;
  for (let y = 52; y <= 142; y++) {
    const halfW = 48;
    for (let x = cx - halfW; x <= cx + halfW; x++) {
      // Triangular gable peak tucked under roof
      const gableY = 28 + Math.abs(x - cx) * 0.92;
      if (y < gableY) continue;
      // Rounded bottom wall corners
      if (y > 134 && (Math.abs(x - cx) > halfW - 6)) {
        if (Math.hypot(Math.abs(x - cx) - (halfW - 6), y - 134) > 6.2) continue;
      }
      const idx = y * N + x;
      wallOcc[idx] = 1;
      wallTag[idx] = 1;

      const stucco = (snoise(x * 0.28, y * 0.28) - 0.5) * 0.08 + (hash(x, y) - 0.5) * 0.03;
      const un = (x - cx) / halfW;
      let l = 0.72 - un * 0.16 - ((y - 68) / 76) * 0.14 + stucco;
      // Soft ambient overhang shadow under the eaves
      if (y < 88) l -= (88 - y) / 24 * 0.28;
      // Cozy stone plinth base along bottom of house
      if (y >= 131) {
        const block = Math.floor((x + ((y > 136) ? 10 : 0)) / 16);
        const bx = ((x + ((y > 136) ? 10 : 0)) % 16);
        let sl = 0.52 - un * 0.14 + (snoise(x * 0.35, y * 0.35) - 0.5) * 0.16;
        if (y === 131 || y === 136 || bx === 0) sl -= 0.26;
        else if (y === 132 || y === 137) sl += 0.16;
        wallBuf[idx] = pick(stoneR, sl, x, y, 0.04);
      } else {
        wallBuf[idx] = pick(wallR, l, x, y, 0.04);
      }
    }
  }

  // Arched warm wooden door centered in the wall (x in [66..98], y in [96..141])
  for (let y = 94; y <= 141; y++) {
    for (let x = 64; x <= 100; x++) {
      const dx = x - cx;
      const inArch = y < 110 ? Math.hypot(dx / 16, (y - 110) / 14) <= 1.0 : Math.abs(dx) <= 16;
      if (!inArch) continue;
      const idx = y * N + x;
      wallOcc[idx] = 1;
      // Stone arch trim border around door
      const inOuter = y < 110 ? Math.hypot(dx / 16, (y - 110) / 14) > 0.84 : Math.abs(dx) >= 13;
      if (inOuter) {
        wallBuf[idx] = pick(stoneR, 0.44 - dx * 0.015 + (hash(x, y) - 0.5) * 0.08, x, y, 0.04);
        continue;
      }
      // Door wood plank interior
      const seam = (Math.abs(dx) === 5) || (Math.abs(dx) === 11);
      const grain = (snoise(x * 0.65, y * 0.16) - 0.5) * 0.14;
      let dl = 0.52 - dx * 0.014 - ((y - 98) / 44) * 0.14 + grain;
      if (seam) dl = 0.12;
      // Small glowing arched 4-pane opening inside upper door
      if (y >= 103 && y <= 117 && Math.abs(dx) <= 7.5 && Math.hypot(dx / 7.5, (y - 110) / 7.5) <= 1.05) {
        if (Math.abs(dx) <= 0.9 || Math.abs(y - 110) <= 0.9) {
          wallBuf[idx] = hex("#3c1d12");
        } else {
          wallTag[idx] = 2; // mark animated warm hearth glow pane
          wallBuf[idx] = glowR[12];
        }
        continue;
      }
      // Brass doorknob
      if (Math.hypot(dx - 8, y - 126) < 2.3) {
        wallBuf[idx] = hex(Math.hypot(dx - 7.3, y - 125.3) < 1.1 ? "#fff2a8" : "#c78b2e");
        continue;
      }
      wallBuf[idx] = pick(doorR, dl, x, y, 0.04);
    }
  }

  // Soft hearth light spill on cream wall below the eaves around door
  function drawRoof(buf, occ, yOff) {
    const peakY = 22 + yOff;
    const eaveY = 82 + yOff;
    const maxHalf = 64;
    for (let y = peakY - 4; y <= eaveY + 12; y++) {
      for (let x = cx - maxHalf - 4; x <= cx + maxHalf + 4; x++) {
        const dx = x - cx;
        const dy = y - peakY;
        // Plump gently rounded triangular shingle roof
        const span = 6 + (dy / (eaveY - peakY)) * (maxHalf - 6);
        const capDist = Math.hypot(dx / 9.5, (y - (peakY + 7)) / 9.5);
        const onCap = y < peakY + 11 && capDist <= 1.0;
        const onSlope = dy >= 2 && dy <= eaveY - peakY && Math.abs(dx) <= span + 3;
        const onLip = dy > eaveY - peakY && dy <= eaveY - peakY + 8 && Math.abs(dx) <= maxHalf + 3 && Math.hypot(Math.max(0, Math.abs(dx) - (maxHalf - 3)), dy - (eaveY - peakY + 2)) <= 6.2;

        if (!onCap && !onSlope && !onLip) continue;
        // Slight scalloped curved overhang base edge
        if (y > eaveY + 5 && Math.abs(dx) < maxHalf - 2) {
          const arc = Math.abs(dx) * 0.08;
          if (y > eaveY + 7 - arc * 0.5) continue;
        }
        const idx = y * N + x;
        occ[idx] = 1;

        const row = Math.floor((y - peakY) / 11);
        const ry = ((y - peakY) % 11) / 11;
        const stagger = (row & 1) * 7;
        const tx = ((x + stagger) % 14) / 14;
        const un = dx / maxHalf;
        // Rich blue ceramic/slate tile shading
        let l = 0.58 - un * 0.24 - (dy / 65) * 0.16;
        // Scalloped shingle tile bevel & overlapping shadow
        const tileShade = (snoise(Math.floor((x + stagger) / 14) * 3.1, row * 2.7) - 0.5) * 0.12;
        l += tileShade;
        if (ry < 0.16) l -= 0.22;
        else if (ry < 0.30) l += 0.16;
        if (tx < 0.10 || tx > 0.90) l -= 0.14;
        // Crisp curved light ridge along left roof slope
        if (dx < 0 && Math.abs(Math.abs(dx) - span + 3) < 4.5) l += 0.22;
        // Smooth underside lip shadow
        if (dy > eaveY - peakY + 1) l -= 0.20;
        // Top rounded ridge crest highlight
        if (onCap) l = 0.72 - Math.abs(dx) * 0.03 - (y - peakY) * 0.025;
        // Gentle specular gleam down the middle-left slope
        if (dx < -4 && dx > -24 && dy > 16 && dy < 48) l += 0.08;

        buf[idx] = pick(roofR, l, x, y, 0.04);
      }
    }
  }

  function sparkle(cx0, cy0, r, col, edge) {
    if (r < 1) return;
    cx0 = Math.round(cx0); cy0 = Math.round(cy0);
    for (let k = -r; k <= r; k++) {
      const ax = cx0 + k, ay = cy0 + k;
      if (ax > 2 && ax < N - 3) out[cy0 * N + ax] = Math.abs(k) === r ? edge : col;
      if (ay > 2 && ay < N - 3) out[ay * N + cx0] = Math.abs(k) === r ? edge : col;
    }
    out[cy0 * N + cx0] = hex("#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    // Cheerful little pop bounce for the roof & warm pulsing door glow
    const pop = Math.max(0, Math.sin(ph));
    const roofLift = -Math.round(Math.pow(pop, 1.5) * 6.5);
    const bodyLift = -Math.round(Math.pow(pop, 1.8) * 2.2);
    const glowAmt = 0.5 + 0.5 * Math.sin(ph * 2 - 0.6);

    const compOcc = new Uint8Array(N * N);
    const compTag = new Uint8Array(N * N); // 1=wall, 2=roof

    // Composite walls + door with warm hearth glow
    for (let y = 50; y <= 142; y++) {
      const dy = y + bodyLift;
      if (dy < 4 || dy > N - 5) continue;
      for (let x = 28; x <= 136; x++) {
        const si = y * N + x;
        if (!wallOcc[si]) continue;
        const di = dy * N + x;
        compOcc[di] = 1;
        compTag[di] = 1;
        if (wallTag[si] === 2) {
          // Warm hearth light pulsing inside door panes
          const centerDist = Math.hypot((x - cx) / 7.5, (y - 110) / 7.5);
          const gl = clamp(0.62 + glowAmt * 0.36 - centerDist * 0.28, 0, 1);
          out[di] = glowR[Math.round(gl * (glowR.length - 1))];
        } else {
          // Subtle warm light rim cast onto adjacent door frame when hearth pulses
          const nearWin = Math.hypot(x - cx, y - 110);
          let col = wallBuf[si];
          if (nearWin > 7 && nearWin < 18 && y > 100 && y < 126) {
            col = mix(col, hex("#ffd675"), glowAmt * 0.22 * (1 - (nearWin - 7) / 11));
          }
          out[di] = col;
        }
      }
    }

    // Soft cast shadow band on upper wall right underneath lifted roof eaves
    for (let y = 80 + roofLift; y <= 94 + bodyLift; y++) {
      for (let x = 34; x <= 130; x++) {
        const di = y * N + x;
        if (compOcc[di]) {
          out[di] = mix(out[di], hex("#2e2640"), 0.25 * (1 - clamp((y - (80 + roofLift)) / 14, 0, 1)));
        }
      }
    }

    // Draw plump blue shingle roof on top
    const roofOcc = new Uint8Array(N * N);
    const roofBuf = new Uint32Array(N * N);
    drawRoof(roofBuf, roofOcc, roofLift);

    // Outline walls then roof cleanly so roof cleanly overlaps wall!
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (compOcc[i]) continue;
        if (compOcc[i - 1] || compOcc[i + 1] || compOcc[i - N] || compOcc[i + N]) {
          out[i] = outWall;
        }
      }
    }
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (roofOcc[i]) out[i] = roofBuf[i];
        else if (roofOcc[i - 1] || roofOcc[i + 1] || roofOcc[i - N] || roofOcc[i + N]) out[i] = outBlue;
      }
    }

    // Crisp sparkles around roof peak when bouncing
    const t1 = (f + 2) % 36;
    if (t1 < 10) sparkle(128, 38 + roofLift, [0, 2, 4, 6, 5, 4, 2, 1, 0, 0][t1], hex("#fff2a6"), hex("#2e66b8"));
    const t2 = (f + 20) % 36;
    if (t2 < 8) sparkle(34, 46 + roofLift, [0, 2, 3, 4, 3, 2, 1, 0][t2], hex("#b8e6ff"), hex("#2b5aa8"));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_home_solid_hi;
},
function(){
const ui_settings_sliders_hi = (() => {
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

  const metalR = ramp(["#1e2538", "#3d4864", "#667494", "#98a7c4", "#cad5e8", "#edf3fc"], 24);
  const trackBgR = ramp(["#141928", "#22293e", "#353e59", "#4e597a"], 16);
  const fillR = ramp(["#0e2b6b", "#174ea8", "#2278e0", "#42a4ff", "#88d4ff", "#d4f2ff"], 24);
  const knobR = ramp(["#0d235c", "#154399", "#1d6bd4", "#3696f2", "#74c2ff", "#c4ebff", "#ffffff"], 28);
  const ringR = ramp(["#2c364f", "#5e6e8f", "#a3b3cf", "#dce6f5", "#ffffff"], 18);
  const outCol = hex("#131a30");

  const trackYs = [38, 82, 126];
  const xL = 20, xR = 144; // 124px span -> ~77% width + knob overhang -> ~81%
  const trackH = 10;       // inner slot half-height + bevel frame

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    // Three smoothly gliding sliders out of phase
    const positions = [
      0.34 + Math.sin(ph) * 0.24,
      0.72 + Math.sin(ph + 2.15) * 0.21,
      0.30 + Math.sin(ph + 4.25) * 0.23
    ];

    const occ = new Uint8Array(N * N);

    for (let s = 0; s < 3; s++) {
      const cy = trackYs[s];
      const kx = Math.round(xL + 14 + positions[s] * (xR - xL - 28));

      // 1) Sleek beveled horizontal slider track
      for (let y = cy - trackH; y <= cy + trackH; y++) {
        for (let x = xL; x <= xR; x++) {
          const cxEnd = x < xL + trackH ? xL + trackH : x > xR - trackH ? xR - trackH : x;
          const d = Math.hypot(x - cxEnd, y - cy);
          if (d > trackH) continue;
          const idx = y * N + x;
          occ[idx] = 1;

          const vn = (y - cy) / trackH;
          if (d > trackH - 3.6) {
            // Outer brushed metallic bezel lip
            let l = 0.56 - vn * 0.34;
            if (y < cy - trackH + 2) l += 0.22;
            out[idx] = pick(metalR, l, x, y, 0.03);
          } else if (x <= kx) {
            // Luminous active blue enamel progress bar fill
            let l = 0.58 - vn * 0.28;
            if (vn < -0.25 && vn > -0.62) l += 0.24;
            if (vn > 0.55) l -= 0.16;
            // Subtle travelling highlight shimmer inside active bar
            const shim = ((f * 3.2 - x + s * 40) % 140 + 140) % 140;
            if (shim < 18) l += (1 - shim / 18) * 0.26;
            out[idx] = pick(fillR, l, x, y, 0.04);
          } else {
            // Recessed cool slate empty track groove
            let l = 0.32 + vn * 0.22;
            if (vn < -0.45) l -= 0.16;
            out[idx] = pick(trackBgR, l, x, y, 0.03);
          }
        }
      }

      // Soft cast shadow beside the knob onto the track
      for (let y = cy - trackH + 2; y <= cy + trackH - 2; y++) {
        for (let x = kx + 10; x <= Math.min(xR - 4, kx + 20); x++) {
          const i = y * N + x;
          if (occ[i]) out[i] = mix(out[i], hex("#0c1228"), 0.35 * (1 - (x - kx - 10) / 10));
        }
      }

      // 2) Plump metallic-rimmed sapphire-glass spherical control knob
      const kr = 17.5;
      for (let y = Math.floor(cy - kr); y <= Math.ceil(cy + kr); y++) {
        for (let x = Math.floor(kx - kr); x <= Math.ceil(kx + kr); x++) {
          const dx = x - kx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d > kr) continue;
          const idx = y * N + x;
          occ[idx] = 1;
          const rn = d / kr;
          if (rn > 0.77) {
            // Crisp polished silver bezel ring
            const l = 0.56 - (dy / kr) * 0.34 - (dx / kr) * 0.18 + (rn > 0.88 ? -0.10 : 0.16);
            out[idx] = pick(ringR, l, x, y, 0.03);
          } else {
            // Deep faceted royal-blue glass dome
            const u = dx / (kr * 0.77), v = dy / (kr * 0.77);
            const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
            let l = 0.24 + Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z) * 0.66;
            // Bright glossy curved reflection spot on upper-left
            const spec = Math.hypot(u + 0.36, v + 0.36);
            if (spec < 0.28) l += (0.28 - spec) * 2.1;
            // Bottom-right rim bounce
            if (v > 0.45 && u > 0.12) l += 0.16;
            out[idx] = pick(knobR, l, x, y, 0.04);
          }
        }
      }
      // Subtle specular glint dot inside knob
      out[(cy - 7) * N + (kx - 6)] = hex("#ffffff");
      out[(cy - 7) * N + (kx - 5)] = hex("#e8f7ff");
      out[(cy - 6) * N + (kx - 6)] = hex("#e8f7ff");
    }

    // Clean 1px tinted dark-navy outline around entire silhouette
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
return ui_settings_sliders_hi;
}
]);
