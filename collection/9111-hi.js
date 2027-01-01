window.pixelBatch("9111-hi",[
function(){
const food_old_fashioned_donut_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.32);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const cakeR = ["#4d1e08", "#78320d", "#a64f16", "#cf7221", "#eb9938", "#fcbd5d", "#ffe091", "#fff2c2"].map(col);
  const chocR = ["#160b0a", "#26120f", "#3d1e18", "#572d22", "#784132", "#a36552", "#d9a594", "#f5dcd2"].map(col);

  const cx = 82, cy = 83;
  const R = 38.5; // ring major radius
  const tr = 22.5; // tube radius
  const sySquash = 0.80; // 3/4 tilt perspective

  // Ray-ish layered 3D torus SDF evaluation (renders thick lower flank + cracked top face!)
  function torusField(x, y, zOff) {
    const dx = x - cx;
    const dy = (y - (cy + zOff)) / sySquash;
    const ang = Math.atan2(dy, dx);
    // Craggy old-fashioned fluted lobes & radial splits
    const lobes = 0.095 * Math.cos(ang * 8 + 0.5) + 0.045 * Math.sin(ang * 16 - 0.4);
    const crag = (noise(x * 0.25, y * 0.25) - 0.5) * 2.4;
    const distR = Math.hypot(dx, dy) - (R + lobes * 10);
    return Math.abs(distR) - (tr + crag);
  }

  // Dip boundary for glossy half-dipped dark chocolate ganache
  function isChoc(x, y) {
    const dx = (x - cx) / 56;
    const dy = (y - cy) / 48;
    const wave = 0.09 * Math.sin(dy * 9.5 + 0.8) + 0.045 * Math.cos(dx * 11 - 0.4);
    return dx + dy * 0.26 + wave > 0.02;
  }

  // Pass 1: lower baked fried cake ring flank
  for (let y = 26; y <= 148; y++) {
    for (let x = 14; x <= 150; x++) {
      const sdf = torusField(x, y, 10);
      if (sdf <= 0) {
        const dx = x - cx, dy = (y - (cy + 10)) / sySquash;
        const dCenter = Math.hypot(dx, dy);
        const insideWall = dCenter < R - 2;
        const n = noise(x * 0.52, y * 0.52);
        let t = insideWall ? 0.22 + (dy > 0 ? 0.14 : -0.1) : 0.26 - dx * 0.004 - dy * 0.005;
        t += (n - 0.5) * 0.18;
        if (isChoc(x, y) && y < cy + 16 && !insideWall) {
          // Chocolate drip pooling down outer rim
          const dripWave = Math.sin(Math.atan2(dy, dx) * 10 + 1.2) * 5;
          if (y < cy + 10 + dripWave) {
            base[y * N + x] = rampPick(chocR, clamp(0.18 + (dx < 0 ? 0.12 : 0) - (y - cy) * 0.015, 0, 1), x, y, 0.22);
            mask[y * N + x] = 3;
            continue;
          }
        }
        base[y * N + x] = rampPick(cakeR, clamp(t, 0, 1), x, y, 0.28);
        mask[y * N + x] = 1;
      }
    }
  }

  // Pass 2: plump cracked top face of old-fashioned donut ring
  const chocGlints = [];
  for (let y = 18; y <= 140; y++) {
    for (let x = 14; x <= 150; x++) {
      const dx = x - cx, dy = (y - cy) / sySquash;
      const ang = Math.atan2(dy, dx);
      const rad = Math.hypot(dx, dy);
      const lobes = 0.095 * Math.cos(ang * 8 + 0.5) + 0.045 * Math.sin(ang * 16 - 0.4);
      const crag = (noise(x * 0.26, y * 0.26) - 0.5) * 2.2;
      const rShift = rad - (R + lobes * 10);
      const effTR = tr + crag;
      if (Math.abs(rShift) <= effTR) {
        const tubeU = rShift / effTR; // -1 inner -> +1 outer
        const z = Math.sqrt(Math.max(0, 1 - tubeU * tubeU));
        const nx = (dx / (rad || 1)) * tubeU;
        const ny = (dy / (rad || 1)) * tubeU;
        const light = clamp(-0.42 * nx - 0.58 * ny + 0.68 * z, 0, 1);

        const choc = isChoc(x, y);
        // Check proximity to dip border for crisp chocolate edge lip
        const nearDip = !choc && (isChoc(x + 2, y) || isChoc(x, y - 1) || isChoc(x, y + 1));
        if (choc) {
          let ct = 0.16 + 0.68 * light;
          // Broad glossy chocolate dome reflection ribbons
          const spec1 = Math.hypot((nx - 0.28) / 0.55, (ny + 0.55) / 0.34);
          const spec2 = Math.hypot((nx - 0.72) / 0.28, (ny + 0.05) / 0.45);
          if (spec1 < 0.72 && z > 0.62) ct += 0.34 * (1 - spec1);
          if (spec2 < 0.65 && z > 0.55) ct += 0.22;
          // Subtle chocolate bevel along dipped edge
          if (!isChoc(x - 2, y)) ct += 0.12;
          base[y * N + x] = rampPick(chocR, clamp(ct, 0, 1), x, y, 0.22);
          mask[y * N + x] = 3;
          if (ct > 0.76 && z > 0.72 && hash(x, y) > 0.90) chocGlints.push([x, y]);
        } else {
          // Cracked golden-brown old-fashioned cake ridge petals!
          const crackWave = Math.cos(ang * 8 + 0.5 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.55);
          const ringSplit = Math.abs(tubeU - 0.05 + (noise(x * 0.25, y * 0.25) - 0.5) * 0.28);
          let kt = 0.24 + 0.70 * light;
          const pore = (noise(x * 0.65, y * 0.65) - 0.5) * 0.16;
          kt += pore;
          // Classic deep golden-cocoa flower cracks
          if (ringSplit < 0.13) kt = 0.14 + ringSplit * 1.4;
          else if (ringSplit < 0.24) kt += 0.14;
          if (crackWave < -0.78 && Math.abs(tubeU) < 0.75) kt -= 0.34;
          if (crackWave > 0.5 && ringSplit > 0.22) kt += 0.10;
          // Cast dark chocolate lip shadow onto exposed cake right beside dip
          if (nearDip) kt -= 0.28;
          // Extra crisp golden ridge rim on upper left
          if (tubeU > -0.5 && tubeU < 0.2 && ny < -0.3) kt += 0.08;
          base[y * N + x] = rampPick(cakeR, clamp(kt, 0, 1), x, y, 0.26);
          mask[y * N + x] = 2;
        }
      }
    }
  }

  // Selective warm brown / dark cocoa outlines
  const outlinedBase = new Uint32Array(N * N);
  const outCake = col("#381506");
  const outCakeHi = col("#7a3a14");
  const outChoc = col("#140808");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      const n = mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N];
      if (n) outlinedBase[i] = n === 3 ? outChoc : (y < 64 ? outCakeHi : outCake);
    }
  }
  for (let y = 104; y < N - 2; y++) {
    for (let x = 18; x < N - 18; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) {
        outlinedBase[i] = mask[i - N] === 3 ? outChoc : outCake;
      }
    }
  }

  // Crisp static white curved reflection arc on upper-right chocolate dome
  const arcPts = [[96, 48], [97, 47], [98, 47], [99, 46], [101, 46], [102, 46], [104, 47], [106, 48], [108, 49]];
  for (const [ax, ay] of arcPts) {
    if (mask[ay * N + ax] === 3) {
      outlinedBase[ay * N + ax] = col("#ffffff");
      if (mask[(ay + 1) * N + ax] === 3) outlinedBase[(ay + 1) * N + ax] = chocR[6];
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.fill(0);

    // Gentle buoyant ring bob
    const dy = Math.round(Math.sin(f * Math.PI / 24) * 2.0);
    for (let y = 14; y < N - 10; y++) {
      const sy = y + dy;
      if (sy < 0 || sy >= N) continue;
      const src = sy * N, dst = y * N;
      for (let x = 10; x < N - 10; x++) {
        const c = outlinedBase[src + x];
        if (c) out[dst + x] = c;
      }
    }

    // Smooth glossy sheen band sweeping across dark chocolate glaze across all 48 frames
    const bandY = 34 + ((f * 1.95) % 94);
    for (let y = Math.max(24, Math.floor(bandY - 4)); y <= Math.min(132, Math.ceil(bandY + 4)); y++) {
      const sy = y + dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 78; x <= 146; x++) {
        if (mask[sy * N + x] === 3 && Math.abs((y - bandY) + (x - 108) * 0.22) < 2.2) {
          out[y * N + x] = Math.abs((y - bandY) + (x - 108) * 0.22) < 1.0 ? chocR[6] : chocR[5];
        }
      }
    }

    // Animated glossy gleam sliding along dark chocolate side
    const sp = Math.sin(f * Math.PI / 24);
    for (let i = 0; i < chocGlints.length; i++) {
      const [gx, gy] = chocGlints[i];
      if ((i + Math.floor((sp + 1) * 3)) % 4 === 0) put(out, gx, gy - dy, col("#fff7f2"));
    }
    if (sp > 0.55) {
      const sx = 105, sy = 47 - dy;
      put(out, sx, sy, col("#ffffff"));
      const arm = sp > 0.85 ? 3 : 2;
      for (let k = 1; k <= arm; k++) {
        const c = k === arm ? chocR[6] : col("#ffffff");
        put(out, sx - k, sy, c); put(out, sx + k, sy, c);
        put(out, sx, sy - k, c); put(out, sx, sy + k, c);
      }
    }
    const sp2 = Math.sin((f + 24) * Math.PI / 24);
    if (sp2 > 0.62) {
      const sx = 123, sy = 88 - dy;
      put(out, sx, sy, col("#ffffff"));
      put(out, sx - 1, sy, chocR[6]); put(out, sx + 1, sy, chocR[6]);
      put(out, sx, sy - 1, chocR[6]); put(out, sx, sy + 1, chocR[6]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_old_fashioned_donut_hi;
},
function(){
const food_apple_danish_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.30);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const pastryR = ["#54240a", "#823c10", "#b35e1c", "#d9842c", "#f0aa4d", "#fccb79", "#ffe6ad", "#fff6d9"].map(col);
  const custR = ["#9e6919", "#c9922c", "#e8bd4c", "#fae07a", "#fff3ad", "#fffbe0"].map(col);
  const appleSkinR = ["#6e101c", "#a61c26", "#d43332", "#f05948", "#ff8d70", "#ffc8b0"].map(col);
  const appleFleshR = ["#a86824", "#d19036", "#ebba5c", "#f7dc8a", "#fff1bf", "#fffbe8"].map(col);

  // Isometric diamond geometry: top face centered at (82, 74), extruded 32px down
  const cx = 82, cy = 74;
  const rx = 64, ry = 33;
  const depth = 31;

  // Front-left & front-right laminated flaky puff pastry strata walls
  for (let x = cx - rx; x <= cx + rx; x++) {
    const tX = Math.abs(x - cx) / rx;
    const topY = Math.round(cy + (1 - tX) * ry);
    const botY = topY + depth;
    const isLeft = x < cx;
    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / depth; // 0 top lip -> 1 base
      const n = noise(x * 0.25, y * 0.25);
      // Alternating crisp laminated puff pastry layers!
      const layerWave = Math.sin((v * 8.5 + n * 0.65) * Math.PI * 2);
      const isGap = layerWave < -0.52;
      const isFlakeRidge = layerWave > 0.45;
      let light = (isLeft ? 0.62 : 0.34) - v * 0.14;
      if (isGap) light -= 0.34;
      else if (isFlakeRidge) light += 0.16;
      // Caramelized crisp top lip & base edge
      if (v < 0.12 || v > 0.88) light -= 0.16;
      light += (noise(x * 0.5, y * 0.5) - 0.5) * 0.12;
      base[y * N + x] = rampPick(pastryR, clamp(light, 0, 1), x, y, 0.24);
      mask[y * N + x] = 1;
    }
  }

  // Top puff pastry diamond frame (puffed rim border + recessed custard well)
  for (let y = cy - ry - 3; y <= cy + ry + 3; y++) {
    for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
      const u = (x - cx) / rx;
      const v = (y - cy) / ry;
      const dm = Math.abs(u) + Math.abs(v);
      const wob = 0.025 * (noise(x * 0.22, y * 0.22) - 0.5);
      if (dm <= 1.0 + wob) {
        if (dm < 0.62) {
          // Recessed velvety custard cream bed
          let ct = 0.62 - u * 0.18 - v * 0.22 - (dm < 0.58 ? 0 : 0.24);
          ct += (noise(x * 0.35, y * 0.35) - 0.5) * 0.08;
          base[y * N + x] = rampPick(custR, clamp(ct, 0, 1), x, y, 0.26);
          mask[y * N + x] = 2;
        } else {
          // Toasted golden puffed pastry border with flaky ridges & powdered sugar
          const bevel = Math.sin(((dm - 0.62) / 0.38) * Math.PI);
          let pt = 0.42 + 0.38 * bevel - u * 0.16 - v * 0.20;
          pt += (noise(x * 0.42, y * 0.42) - 0.5) * 0.16;
          // Crisp darker inner rim shadow into custard well
          if (dm < 0.67) pt -= 0.22;
          // Fine white powdered sugar dusting on pastry corners
          if (dm > 0.72 && hash(x * 5, y * 7) > 0.91 && (u < 0.4 || v < 0.2)) {
            base[y * N + x] = col("#fff9ed");
          } else {
            base[y * N + x] = rampPick(pastryR, clamp(pt, 0, 1), x, y, 0.26);
          }
          mask[y * N + x] = 1;
        }
      }
    }
  }

  // Caramelized glossy fanned apple slices crowning the custard well!
  const glints = [];
  function drawAppleSlice(ax, ay, rxS, ryS, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = Math.floor(ay - ryS - 8); y <= Math.ceil(ay + ryS + 6); y++) {
      for (let x = Math.floor(ax - rxS - 6); x <= Math.ceil(ax + rxS + 6); x++) {
        const u = ((x - ax) * ca + (y - ay) * sa) / rxS;
        const v = ((y - ay) * ca - (x - ax) * sa) / ryS;
        // Arched crescent half-moon apple slice shape
        const arch = v + 0.42 * u * u;
        if (Math.abs(u) <= 1.0 && arch >= -0.78 && arch <= 0.16) {
          const isSkin = arch < -0.50;
          const depthEdge = arch > 0.02;
          // Subtle cast shadow onto slice/custard beneath
          if (depthEdge && y + 2 < N && mask[(y + 2) * N + x] >= 2) {
            base[(y + 2) * N + x] = custR[0];
          }
          if (isSkin) {
            let st = 0.50 - u * 0.26 - (arch + 0.65) * 1.1;
            base[y * N + x] = rampPick(appleSkinR, clamp(st, 0, 1), x, y, 0.24);
            if (arch > -0.66 && arch < -0.54 && u < 0.3 && u > -0.6) glints.push([x, y]);
          } else {
            let ft = 0.58 - u * 0.20 + arch * 0.45;
            if (depthEdge) ft -= 0.24;
            ft += (noise(x * 0.4, y * 0.4) - 0.5) * 0.08;
            base[y * N + x] = rampPick(appleFleshR, clamp(ft, 0, 1), x, y, 0.24);
          }
          mask[y * N + x] = 3;
        }
      }
    }
    // Crisp dark caramelized outline along top arch of each slice
    for (let u = -0.95; u <= 0.95; u += 0.05) {
      const lx = u * rxS;
      const ly = (-0.79 - 0.42 * u * u) * ryS;
      const px = Math.round(ax + lx * ca - ly * sa);
      const py = Math.round(ay + lx * sa + ly * ca);
      put(base, px, py, appleSkinR[0]);
    }
  }

  // Fan 5 overlapping plump apple slices across the center diamond
  drawAppleSlice(74, 62, 20, 14, -0.35);
  drawAppleSlice(90, 62, 20, 14, 0.35);
  drawAppleSlice(66, 72, 21, 14, -0.25);
  drawAppleSlice(96, 72, 21, 14, 0.25);
  drawAppleSlice(82, 78, 22, 15, 0.0);

  // Subtle cinnamon glaze flecks on apples
  for (let i = 0; i < 14; i++) {
    const px = Math.round(62 + hash(i, 7) * 40);
    const py = Math.round(58 + hash(i, 19) * 26);
    if (mask[py * N + px] === 3) base[py * N + px] = col("#822c0c");
  }

  // Selective warm brown outlines
  const outlinedBase = new Uint32Array(N * N);
  const outPastry = col("#381506");
  const outPastryHi = col("#8a4618");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        outlinedBase[i] = y < 64 ? outPastryHi : outPastry;
      }
    }
  }
  for (let y = 100; y < N - 2; y++) {
    for (let x = 18; x < N - 18; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outPastry;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlinedBase);

    // Glossy honey glaze sheen gliding diagonally across fanned apple slices
    const sweep = 52 + ((f * 1.8) % 64);
    for (let i = 0; i < glints.length; i++) {
      const [gx, gy] = glints[i];
      if (Math.abs(gx - sweep) < 9) {
        out[gy * N + gx] = Math.abs(gx - sweep) < 4 ? col("#ffffff") : col("#ffe4d6");
      }
    }

    // Two twinkling apricot-white sugar sparkles on apple crown
    const p1 = Math.sin(f * Math.PI / 24);
    if (p1 > 0.56) {
      const s = p1 > 0.85 ? 4 : 2;
      const sx = 76, sy = 64;
      put(out, sx, sy, col("#ffffff"));
      for (let k = 1; k <= s; k++) {
        const c = k > s - 2 ? col("#ffe9c2") : col("#ffffff");
        put(out, sx - k, sy, c); put(out, sx + k, sy, c);
        put(out, sx, sy - k, c); put(out, sx, sy + k, c);
      }
    }
    const p2 = Math.sin((f + 24) * Math.PI / 24);
    if (p2 > 0.64) {
      const sx = 98, sy = 70;
      put(out, sx, sy, col("#ffffff"));
      put(out, sx - 1, sy, col("#ffe9c2")); put(out, sx + 1, sy, col("#ffe9c2"));
      put(out, sx, sy - 1, col("#ffe9c2")); put(out, sx, sy + 1, col("#ffe9c2"));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_apple_danish_hi;
},
function(){
const food_teriyaki_burger_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.30);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const bunR = ["#5e2508", "#8c3f12", "#bd611e", "#e08a34", "#f5b458", "#ffd485", "#ffebb5", "#fff7db"].map(col);
  const bunCrumbR = ["#b58e5e", "#d6b687", "#edd4ab", "#faebd0"].map(col);
  const lettuceR = ["#164718", "#277024", "#459e34", "#70c947", "#a6e86e", "#d9f7ab"].map(col);
  const mayoR = ["#b8b39e", "#dedbcc", "#f2f0e4", "#fafaf2", "#ffffff"].map(col);
  const pattyR = ["#260b07", "#42150b", "#632210", "#873318", "#b04d24", "#d9753b", "#f7b377"].map(col);
  const glazeR = ["#1f0603", "#400f06", "#6b1f09", "#9c3812", "#cf6324", "#f7b060", "#fff0d1"].map(col);
  const seedR = ["#b8935c", "#e0c28b", "#f5e3be", "#fffaf0"].map(col);

  const cx = 82;
  const seeds = [
    [60, 42], [75, 36], [92, 37], [107, 43],
    [48, 52], [65, 49], [82, 46], [99, 49], [116, 53],
    [40, 62], [56, 59], [73, 56], [89, 58], [106, 59], [123, 62],
    [64, 65], [82, 65], [99, 65], [47, 67], [115, 67]
  ];

  // Build bottom bun + patty + lettuce + mayo + top bun dynamically for plump elastic bounce
  function renderLayerScene(bounce) {
    work.fill(0);
    mask.fill(0);

    // 1. Bottom toasted bun heel
    const botY = 122;
    for (let y = 108; y <= 142; y++) {
      for (let x = 28; x <= 136; x++) {
        const u = (x - cx) / 51, v = (y - botY) / 18;
        const effV = v > 0 ? v : v * 1.4;
        const d = Math.pow(Math.abs(u), 2.8) + Math.pow(Math.abs(effV), 2.4);
        if (d <= 1.0) {
          let t = 0.56 - u * 0.28 - v * 0.28 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.1;
          if (y < 116) {
            work[y * N + x] = rampPick(bunCrumbR, clamp(0.65 - u * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14, 0, 1), x, y, 0.24);
          } else {
            work[y * N + x] = rampPick(bunR, clamp(t, 0, 1), x, y, 0.26);
          }
          mask[y * N + x] = 1;
        }
      }
    }

    // 2. Juicy seared teriyaki beef patty with dark glazed sauce drips!
    const patY = 102 + Math.round(bounce * 0.35);
    for (let y = patY - 12; y <= patY + 20; y++) {
      for (let x = 24; x <= 140; x++) {
        const u = (x - cx) / 54, v = (y - patY) / 13.5;
        const crag = 1 + 0.06 * (noise(x * 0.45, y * 0.45) - 0.5);
        const d = Math.pow(Math.abs(u), 3.0) + Math.pow(Math.abs(v), 2.4);
        // Glossy downward teriyaki sauce drips spilling over lower rim
        const drip = 0.22 * Math.pow(0.5 + 0.5 * Math.sin(u * 13.0 + 0.9), 3.0)
                   + 0.16 * Math.pow(0.5 + 0.5 * Math.sin(u * 21.0 - 0.5), 4.0);
        const inDrip = y > patY + 5 && Math.abs(u) < 0.88 && v < 1.0 + drip;
        if (d <= crag || inDrip) {
          const n = noise(x * 0.55, y * 0.55);
          let t = 0.42 - u * 0.22 - v * 0.32 + (n - 0.5) * 0.26;
          if (inDrip) {
            work[y * N + x] = rampPick(glazeR, clamp(0.45 - u * 0.16 - (v - 0.9) * 0.3 + (n > 0.65 ? 0.28 : 0), 0, 1), x, y, 0.22);
          } else {
            // Glossy dark soy-teriyaki sheen band across upper patty curve
            if (v > -0.55 && v < 0.05 && n > 0.48) t += 0.28;
            if (v > 0.68) t -= 0.20;
            work[y * N + x] = rampPick(pattyR, clamp(t, 0, 1), x, y, 0.26);
          }
          mask[y * N + x] = 2;
        }
      }
    }
    // Crisp white wet highlight flecks on teriyaki glaze
    for (const [gx, gy] of [[52, patY - 1], [68, patY + 2], [92, patY + 1], [112, patY - 2], [58, patY + 12], [85, patY + 14]]) {
      put(work, gx, gy, glazeR[6]);
      put(work, gx + 1, gy, col("#ffffff"));
    }

    // 3. Wavy ruffled bright green crisp lettuce leaves peeking out wide
    const letY = 85 + Math.round(bounce * 0.65);
    for (let x = 18; x <= 146; x++) {
      const u = (x - cx) / 62;
      if (Math.abs(u) > 1.0) continue;
      const arch = Math.sqrt(Math.max(0, 1 - u * u * 0.65));
      const ruffle = Math.sin(u * 13.5 + 0.4) * 5.2 + Math.cos(u * 23.0) * 2.1;
      const yTop = letY - 8 * arch;
      const yBot = letY + 7 + ruffle * 0.9;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        const v = (y - yTop) / Math.max(1, yBot - yTop);
        const fold = Math.cos(u * 13.5 + 0.4);
        let t = 0.42 + 0.34 * fold * 0.5 - v * 0.26 - u * 0.14;
        if (v > 0.80) t += 0.26; // crisp ruffled lime-lit outer edge
        if (v < 0.18) t -= 0.22; // shadow under mayo/bun
        work[y * N + x] = rampPick(lettuceR, clamp(t, 0, 1), x, y, 0.26);
        mask[y * N + x] = 3;
      }
    }

    // 4. Creamy ivory-white mayonnaise ribbon scallops peeking generously
    const mayoY = 77 + Math.round(bounce * 0.8);
    for (let x = 29; x <= 135; x++) {
      const u = (x - cx) / 53;
      const scallop = Math.pow(0.5 + 0.5 * Math.sin(u * 14.0 - 0.3), 1.4) * 5.5;
      const yTop = mayoY - 5;
      const yBot = mayoY + 2 + scallop;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        const v = (y - yTop) / Math.max(1, yBot - yTop);
        let t = 0.72 - u * 0.14 - v * 0.32;
        if (v > 0.82) t -= 0.16;
        work[y * N + x] = rampPick(mayoR, clamp(t, 0, 1), x, y, 0.22);
        mask[y * N + x] = 4;
      }
    }

    // 5. Plump toasted sesame-seed brioche top bun dome
    const topY = 71 + Math.round(bounce * 1.0);
    for (let y = 20; y <= topY + 6; y++) {
      for (let x = 24; x <= 140; x++) {
        const u = (x - cx) / 55;
        const v = (y - topY) / 45;
        if (v > 0.08) continue;
        // Classic soft mushroom-domed burger bun profile
        const d2 = u * u + v * v * 1.04;
        if (d2 <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d2));
          let t = 0.22 + 0.76 * clamp(-0.40 * u - 0.56 * v + 0.70 * z, 0, 1);
          // Warm paler un-browned edge near bottom rim of dome
          if (v > -0.10) {
            work[y * N + x] = rampPick(bunCrumbR, clamp(0.45 + 0.35 * z - u * 0.2, 0, 1), x, y, 0.26);
          } else {
            // Soft brioche top highlight patch & subtle baked pore noise
            if (u < -0.05 && v < -0.35 && z > 0.55) t += 0.12;
            t += (noise(x * 0.42, y * 0.42) - 0.5) * 0.08;
            work[y * N + x] = rampPick(bunR, clamp(t, 0, 1), x, y, 0.26);
          }
          mask[y * N + x] = 5;
        }
      }
    }

    // Individual oval pale-ivory sesame seeds nestled across upper bun
    for (const [sx, sy] of seeds) {
      const syB = sy + Math.round(bounce * 1.0);
      const tilt = (sx - cx) * 0.008;
      // Tiny dimple shadow under seed
      put(work, sx, syB + 1, bunR[1]);
      put(work, sx + 1, syB + 1, bunR[1]);
      // Seed body
      put(work, sx - 1, syB, seedR[2]);
      put(work, sx, syB, seedR[3]);
      put(work, sx + 1, syB, seedR[2]);
      put(work, sx, syB - 1, tilt > 0 ? seedR[3] : seedR[2]);
    }
  }

  const outBun = col("#3d1706");
  const outBunHi = col("#8a4319");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const bounce = Math.sin(f * Math.PI / 24) * 2.2;
    renderLayerScene(bounce);

    // Selective colored outline
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (mask[i]) { out[i] = work[i]; continue; }
        const n = mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N];
        if (n) out[i] = n === 5 && y < 48 ? outBunHi : outBun;
      }
    }
    for (let y = 118; y < N - 2; y++) {
      for (let x = 22; x < N - 22; x++) {
        const i = y * N + x;
        if (!out[i] && mask[i - N] && !mask[i + N]) out[i] = outBun;
      }
    }

    // Smoothly traveling glossy teriyaki glaze sheen across patty drips
    const sweepX = 32 + ((f * 2.15) % 104);
    const pyMid = 102 + Math.round(bounce * 0.35);
    for (let y = pyMid - 5; y <= pyMid + 16; y++) {
      for (let x = Math.max(28, Math.floor(sweepX - 5)); x <= Math.min(136, Math.ceil(sweepX + 5)); x++) {
        if (mask[y * N + x] === 2 && Math.abs((x - sweepX) + (y - pyMid) * 0.3) < 2.0) {
          out[y * N + x] = glazeR[6];
        }
      }
    }

    // Sparkling teriyaki sauce glint pulsing along glossy glaze
    const sp = Math.sin(f * Math.PI / 24);
    if (sp > 0.56) {
      const sy = 104 + Math.round(bounce * 0.35);
      const sx = 68;
      put(out, sx, sy, col("#ffffff"));
      const arm = sp > 0.85 ? 3 : 2;
      for (let k = 1; k <= arm; k++) {
        const c = k === arm ? glazeR[6] : col("#ffffff");
        put(out, sx - k, sy, c); put(out, sx + k, sy, c);
        put(out, sx, sy - k, c); put(out, sx, sy + k, c);
      }
    }
    const sp2 = Math.sin((f + 24) * Math.PI / 24);
    if (sp2 > 0.65) {
      const sx = 60, sy = 38 + Math.round(bounce);
      put(out, sx, sy, col("#ffffff"));
      put(out, sx - 1, sy, bunR[7]); put(out, sx + 1, sy, bunR[7]);
      put(out, sx, sy - 1, bunR[7]); put(out, sx, sy + 1, bunR[7]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_teriyaki_burger_hi;
},
function(){
const food_oyakodon_egg_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.30);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const ironR = ["#15131c", "#24202e", "#383247", "#504863", "#706885", "#9991ad", "#c7c0d9"].map(col);
  const eggR = ["#ad5a12", "#d67e18", "#f0a524", "#ffc83d", "#ffe266", "#fff29e", "#fffbe0", "#ffffff"].map(col);
  const chickR = ["#5e2c14", "#8a4620", "#b56534", "#d98952", "#f0b480"].map(col);
  const onionR = ["#a8814a", "#cfab6d", "#e8d09e", "#faebc7"].map(col);
  const leafR = ["#123b1c", "#21632c", "#3a913d", "#63bf54", "#9be378", "#d6f7b5"].map(col);

  const cx = 73, rimY = 98;

  // Classic riveted angled oyakodon iron handle extending sharply up-right!
  const hx0 = 114, hy0 = 84, hx1 = 144, hy1 = 36;
  const hLen = Math.hypot(hx1 - hx0, hy1 - hy0);
  const dxH = (hx1 - hx0) / hLen, dyH = (hy1 - hy0) / hLen;
  const nxH = -dyH, nyH = dxH;
  for (let y = 26; y <= 98; y++) {
    for (let x = 104; x <= 154; x++) {
      const rx = x - hx0, ry = y - hy0;
      const along = rx * dxH + ry * dyH;
      const across = rx * nxH + ry * nyH;
      const hw = 4.2 + (along / hLen) * 2.2;
      if (along >= -6 && along <= hLen + 5 && Math.abs(across) <= hw) {
        // Eyelet hole near handle tip
        if (Math.hypot(along - (hLen - 2), across) < 2.2) continue;
        let t = 0.25 + 0.55 * (1 - Math.abs(across) / hw) - (across > 0 ? 0.16 : -0.14);
        if (along < 4) t -= 0.12;
        base[y * N + x] = rampPick(ironR, clamp(t, 0, 1), x, y, 0.26);
        mask[y * N + x] = 1;
      }
    }
  }
  // Tiny rivet dots on handle base
  put(base, 117, 81, ironR[6]); put(base, 121, 75, ironR[6]);

  // Shallow rounded black-iron oyakodon pan body
  for (let y = 98; y <= 142; y++) {
    const v = (y - 98) / 44;
    const hw = 52 * Math.sqrt(Math.max(0, 1 - v * v * 0.58));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (y > 129 + (1 - u * u) * 11) continue;
      const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.85));
      let t = 0.12 + 0.54 * clamp(-0.52 * u - 0.18 * v + 0.68 * nz, 0, 1);
      if (u > -0.70 && u < -0.45 && v > 0.12 && v < 0.72) t += 0.24;
      if (v > 0.78) t -= 0.14;
      t += (noise(x * 0.45, y * 0.45) - 0.5) * 0.12;
      base[y * N + x] = rampPick(ironR, clamp(t, 0, 1), x, y, 0.28);
      mask[y * N + x] = 1;
    }
  }

  // Thick matte iron pan rim lip
  for (let y = 70; y <= 126; y++) {
    for (let x = 16; x <= 130; x++) {
      const dx = x - cx, dy = y - rimY;
      const d = Math.hypot(dx / 52, dy / 24);
      if (d <= 1.0 && d >= 0.86) {
        let t = (d > 0.92 ? 0.58 : 0.30) - dx * 0.004 - dy * 0.012;
        t += (noise(x * 0.45, y * 0.45) - 0.5) * 0.10;
        base[y * N + x] = rampPick(ironR, clamp(t, 0, 1), x, y, 0.26);
        mask[y * N + x] = 1;
      } else if (d < 0.86) {
        const eD = Math.hypot(dx / 45, (dy - 2) / 20);
        if (eD > 1.0) {
          base[y * N + x] = rampPick(ironR, clamp(0.18 - dx * 0.003, 0, 1), x, y, 0.24);
          mask[y * N + x] = 1;
        }
      }
    }
  }

  // Marbled silky half-set golden egg surface (drawn into base + animated bubbles/jiggle)
  const eggGlints = [];
  for (let y = 76; y <= 124; y++) {
    for (let x = 24; x <= 122; x++) {
      const dx = x - cx, dy = y - (rimY + 2);
      const d = Math.hypot(dx / 45, dy / 20);
      if (d <= 1.0) {
        const n1 = noise(x * 0.16, y * 0.18);
        const n2 = noise(x * 0.36 + 5, y * 0.34 - 3);
        const swirl = Math.sin(dx * 0.11 + dy * 0.15 + n1 * 4.5);
        // Marbled mix of deep amber yolk, sunny golden curds, & soft ivory albumen!
        let t = 0.52 + 0.22 * swirl + (n2 - 0.5) * 0.28 - d * 0.16;
        if (d > 0.85) t -= 0.24; // savory soy-dashi browned pool at pan rim
        base[y * N + x] = rampPick(eggR, clamp(t, 0, 1), x, y, 0.26);
        mask[y * N + x] = 2;
        if (t > 0.72 && d < 0.78 && hash(x * 3, y * 5) > 0.94) eggGlints.push([x, y]);
      }
    }
  }

  // Translucent simmered sweet onion slivers peeking through egg
  for (const [ox, oy, rx, ry, rot] of [[49, 98, 10, 3.2, -0.4], [93, 104, 9.5, 3.0, 0.35], [70, 86, 8.5, 2.8, 0.15]]) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = Math.floor(oy - 6); y <= Math.ceil(oy + 6); y++) {
      for (let x = Math.floor(ox - 12); x <= Math.ceil(ox + 12); x++) {
        const u = ((x - ox) * ca + (y - oy) * sa) / rx;
        const v = ((y - oy) * ca - (x - ox) * sa) / ry;
        if (u * u + v * v <= 1.0 && mask[y * N + x] === 2) {
          base[y * N + x] = rampPick(onionR, clamp(0.66 - Math.abs(v) * 0.4, 0, 1), x, y, 0.22);
        }
      }
    }
  }

  // Tender seared browned chicken chunks glazed in egg/dashi
  function drawChicken(chx, chy, rx, ry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = Math.floor(chy - ry - 2); y <= Math.ceil(chy + ry + 2); y++) {
      for (let x = Math.floor(chx - rx - 2); x <= Math.ceil(chx + rx + 2); x++) {
        const u = ((x - chx) * ca + (y - chy) * sa) / rx;
        const v = ((y - chy) * ca - (x - chx) * sa) / ry;
        const d2 = (u * u + v * v) / (1 + 0.12 * noise(x * 0.4, y * 0.4));
        if (d2 <= 1.18 && d2 > 1.0 && mask[y * N + x] === 2) base[y * N + x] = eggR[0];
        if (d2 <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d2));
          let t = 0.24 + 0.72 * clamp(-0.42 * u - 0.56 * v + 0.68 * z, 0, 1);
          if (hash(x * 3, y * 5) > 0.88) t -= 0.18;
          base[y * N + x] = rampPick(chickR, clamp(t, 0, 1), x, y, 0.28);
          mask[y * N + x] = 3;
        }
      }
    }
    put(base, chx - rx * 0.28, chy - ry * 0.3, col("#fff0d6"));
  }
  drawChicken(54, 96, 10.5, 7.6, -0.3);
  drawChicken(95, 95, 9.8, 7.2, 0.25);
  drawChicken(73, 108, 10.0, 6.8, 0.1);

  // Selective colored outlines around iron pan & handle
  const outlinedBase = new Uint32Array(N * N);
  const outIron = col("#0f0c14");
  const outIronHi = col("#4f4761");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        outlinedBase[i] = y < 80 ? outIronHi : outIron;
      }
    }
  }
  for (let y = 114; y < N - 2; y++) {
    for (let x = 18; x < N - 18; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outIron;
    }
  }

  // Fresh green 3-leaf mitsuba trefoil garnish sprite
  function drawMitsubaLeaf(ox, oy, ang, scale) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let ly = -12; ly <= 12; ly++) {
      for (let lx = -12; lx <= 12; lx++) {
        const u = (lx * ca + ly * sa) / (7.5 * scale);
        const v = (ly * ca - lx * sa) / (9.5 * scale);
        if (v < -0.95 || v > 0.45) continue;
        const env = Math.sin(clamp((v + 0.95) / 1.4, 0, 1) * Math.PI);
        const dent = 0.12 * Math.sin(v * 11);
        if (Math.abs(u) <= env + dent) {
          const mid = Math.abs(u) < 0.11;
          const t = mid ? 0.78 : clamp(0.46 - u * 0.28 - v * 0.25, 0, 1);
          put(out, ox + lx, oy + ly, rampPick(leafR, t, ox + lx, oy + ly, 0.22));
        } else if (Math.abs(u) <= env + dent + 0.16 && Math.abs(v + 0.25) < 0.75) {
          put(out, ox + lx, oy + ly, leafR[0]);
        }
      }
    }
  }

  // Opaque steam wisps
  const stBuf = new Uint8Array(N * N);
  const stBody = col("#fffdf7"), stShade = col("#ebdfd0"), stEdge = col("#9e9080");
  function stampPuff(cx0, cy0, rad) {
    const r2 = rad * rad;
    for (let y = Math.max(10, Math.floor(cy0 - rad)); y <= Math.min(N - 11, Math.ceil(cy0 + rad)); y++) {
      for (let x = Math.max(10, Math.floor(cx0 - rad)); x <= Math.min(N - 11, Math.ceil(cx0 + rad)); x++) {
        if ((x - cx0) * (x - cx0) + (y - cy0) * (y - cy0) <= r2) stBuf[y * N + x] = 1;
      }
    }
  }
  function drawSteam(bx, by, h, f, phase) {
    for (let k = 0; k <= h; k += 0.9) {
      const cyc = ((k * 0.72 - f * 0.75 + phase * 11) % 36 + 36) % 36;
      if (cyc > 26) continue;
      const sx = bx + Math.sin(k * 0.22 - f * Math.PI / 24 + phase) * 3.8;
      const r = (1.1 + 1.9 * Math.sin(clamp(cyc / 26, 0, 1) * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      stampPuff(sx, by - k, r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlinedBase);

    // Subtle silky half-set egg jiggle glint & tiny simmering edge bubbles
    const wob = Math.sin(f * Math.PI / 24);
    for (let i = 0; i < eggGlints.length; i++) {
      const [gx, gy] = eggGlints[i];
      if (((f + i * 5) % 24) < 9) {
        put(out, gx, gy, col("#ffffff"));
        put(out, gx + 1, gy, eggR[6]);
      }
    }
    const bub = ((f + 6) % 24) / 24;
    if (bub < 0.75) {
      const br = Math.round(1 + bub * 2.2);
      for (let a = 0; a < 8; a++) {
        put(out, 36 + Math.cos(a * Math.PI / 4) * br, 100 + Math.sin(a * Math.PI / 4) * br * 0.6, eggR[6]);
      }
    }
    const bub2 = ((f + 18) % 24) / 24;
    if (bub2 < 0.75) {
      const br = Math.round(1 + bub2 * 2.0);
      for (let a = 0; a < 8; a++) {
        put(out, 108 + Math.cos(a * Math.PI / 4) * br, 106 + Math.sin(a * Math.PI / 4) * br * 0.6, eggR[6]);
      }
    }

    // Fresh 3-leaf mitsuba garnish bobbing gently on jiggly egg
    const bobY = Math.round(wob * 1.3);
    const sway = wob * 0.08;
    drawMitsubaLeaf(66, 91 + bobY, -0.85 + sway, 0.95);
    drawMitsubaLeaf(82, 91 + bobY, 0.85 + sway, 0.95);
    drawMitsubaLeaf(74, 86 + bobY, 0.0 + sway, 1.05);

    stBuf.fill(0);
    drawSteam(50, 74, 46, f, 0.2);
    drawSteam(73, 70, 50, f, 2.0);
    drawSteam(98, 75, 44, f, 3.6);
    for (let y = 10; y < 80; y++) {
      for (let x = 28; x < 120; x++) {
        const i = y * N + x;
        if (stBuf[i]) out[i] = (stBuf[i + 1] && stBuf[i + N]) ? stBody : stShade;
        else if (!out[i] && (stBuf[i - 1] || stBuf[i + 1] || stBuf[i - N] || stBuf[i + N])) out[i] = stEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_oyakodon_egg_hi;
},
function(){
const food_wakame_soup_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.28);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const lacR = ["#120912", "#211220", "#362033", "#52354c", "#78536d", "#ad859f", "#e3c9d9"].map(col);
  const redR = ["#4f0912", "#7d121c", "#b02026", "#de3a37", "#f56856", "#ffa68a"].map(col);
  const brothR = ["#5c3712", "#8a5a1e", "#b8822e", "#dbab4b", "#f0cf78", "#fae7b0"].map(col);
  const wakameR = ["#0d261a", "#16422c", "#246640", "#398f58", "#5eb873", "#98de9c"].map(col);
  const negiR = ["#2d6b28", "#54a13c", "#8fd461", "#d4f5a6"].map(col);
  const sesCol = col("#fff0c9");

  const cx = 82, rimY = 89;

  // Glossy black urushi lacquer exterior bowl & crimson-rimmed stepped foot!
  for (let y = 89; y <= 145; y++) {
    const v = (y - 89) / 56;
    let hw;
    if (v < 0.72) {
      const k = v / 0.72;
      hw = 58 * Math.sqrt(Math.max(0, 1 - k * k * 0.72));
    } else {
      hw = 28.5 - (v - 0.72) * 12;
    }
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (v > 0.72 && y > 136 + (1 - u * u) * 6) continue;
      if (v <= 0.72 && y > 129 + (1 - u * u) * 8) continue;
      const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.85));
      let t = 0.08 + 0.56 * clamp(-0.52 * u - 0.16 * v + 0.68 * nz, 0, 1);
      // Signature wide curved glossy lacquer highlight ribbon on left belly!
      if (u > -0.72 && u < -0.44 && v > 0.12 && v < 0.62) t += 0.34;
      if (u > -0.34 && u < -0.26 && v > 0.20 && v < 0.55) t += 0.16;
      if (u > 0.54 && u < 0.80 && v > 0.18 && v < 0.60) t += 0.18;
      // Stepped vermilion-red foot base ring
      if (v > 0.76) {
        base[y * N + x] = rampPick(redR, clamp(0.18 + 0.58 * nz - u * 0.25, 0, 1), x, y, 0.25);
      } else {
        base[y * N + x] = rampPick(lacR, clamp(t, 0, 1), x, y, 0.26);
      }
      mask[y * N + x] = 1;
    }
  }

  // Glossy vermilion-crimson inner rim lip & inner curved wall
  for (let y = 62; y <= 118; y++) {
    for (let x = 22; x <= 142; x++) {
      const dx = x - cx, dy = y - rimY;
      const d = Math.hypot(dx / 58, dy / 25);
      if (d <= 1.0 && d >= 0.90) {
        const outer = d > 0.95;
        let t = (outer ? 0.62 : 0.44) - dx * 0.005 - dy * 0.012;
        base[y * N + x] = rampPick(redR, clamp(t, 0, 1), x, y, 0.24);
        mask[y * N + x] = 1;
      } else if (d < 0.90) {
        const sD = Math.hypot(dx / 49, (dy - 4) / 20);
        if (sD > 1.0) {
          let t = 0.36 - dx * 0.005 + dy * 0.009;
          if (d > 0.84) t += 0.12;
          base[y * N + x] = rampPick(redR, clamp(t, 0, 1), x, y, 0.26);
          mask[y * N + x] = 1;
        }
      }
    }
  }

  // Clear golden-amber dashi broth base
  const brothMask = new Uint8Array(N * N);
  for (let y = 70; y <= 114; y++) {
    for (let x = 32; x <= 132; x++) {
      const dx = x - cx, dy = y - (rimY + 4);
      const d = Math.hypot(dx / 49, dy / 20);
      if (d <= 1.0) {
        const n = noise(x * 0.16, y * 0.16);
        let t = 0.62 - d * 0.32 - dx * 0.002 - dy * 0.004 + (n - 0.5) * 0.10;
        if (d > 0.86) t -= 0.18;
        base[y * N + x] = rampPick(brothR, clamp(t, 0, 1), x, y, 0.24);
        mask[y * N + x] = 2;
        brothMask[y * N + x] = 1;
      }
    }
  }

  // Selective colored outline around black/red lacquer bowl
  const outlinedBase = new Uint32Array(N * N);
  const outBowl = col("#140814");
  const outRedHi = col("#8f242c");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        outlinedBase[i] = y < 82 ? outRedHi : outBowl;
      }
    }
  }
  for (let y = 116; y < N - 2; y++) {
    for (let x = 22; x < N - 22; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outBowl;
    }
  }

  // Floating ingredients data (animated gently inside broth)
  const negiRings = [[58, 96], [96, 86], [76, 102], [108, 96], [66, 84], [88, 98]];
  const sesames = [[48, 91], [62, 102], [74, 88], [86, 85], [99, 98], [112, 88], [81, 105], [53, 86], [104, 101], [70, 95], [92, 91], [63, 91]];

  // Steam wisps
  const stBuf = new Uint8Array(N * N);
  const stBody = col("#fffdf7"), stShade = col("#ebdfd0"), stEdge = col("#9e9080");
  function stampPuff(cx0, cy0, rad) {
    const r2 = rad * rad;
    for (let y = Math.max(10, Math.floor(cy0 - rad)); y <= Math.min(N - 11, Math.ceil(cy0 + rad)); y++) {
      for (let x = Math.max(10, Math.floor(cx0 - rad)); x <= Math.min(N - 11, Math.ceil(cx0 + rad)); x++) {
        if ((x - cx0) * (x - cx0) + (y - cy0) * (y - cy0) <= r2) stBuf[y * N + x] = 1;
      }
    }
  }
  function drawSteam(bx, by, h, f, phase) {
    for (let k = 0; k <= h; k += 0.9) {
      const cyc = ((k * 0.72 - f * 0.75 + phase * 11) % 36 + 36) % 36;
      if (cyc > 26) continue;
      const sx = bx + Math.sin(k * 0.22 - f * Math.PI / 24 + phase) * 3.8;
      const r = (1.1 + 1.9 * Math.sin(clamp(cyc / 26, 0, 1) * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      stampPuff(sx, by - k, r);
    }
  }

  function drawWakameRibbon(wx0, wy0, len, swayPh, depth) {
    for (let s = 0; s <= 26; s++) {
      const u = s / 26;
      const px = wx0 + (u - 0.5) * len + Math.sin(u * 5.2 + swayPh) * 3.2;
      const py = wy0 + Math.cos(u * 4.2 + swayPh * 0.7) * 4.0;
      const rw = 2.6 + 2.2 * Math.sin(u * Math.PI);
      for (let oy = -Math.ceil(rw); oy <= Math.ceil(rw); oy++) {
        for (let ox = -Math.ceil(rw); ox <= Math.ceil(rw); ox++) {
          const dd = Math.hypot(ox, oy);
          if (dd > rw) continue;
          const ix = Math.round(px + ox), iy = Math.round(py + oy);
          if (!brothMask[iy * N + ix]) continue;
          const crease = Math.sin(u * 9.0 + ox * 0.45);
          let t = depth + 0.24 * crease + (oy < 0 ? 0.14 : -0.14);
          out[iy * N + ix] = rampPick(wakameR, clamp(t, 0, 1), ix, iy, 0.22);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    out.set(outlinedBase);

    // Undulating deep-emerald wakame seaweed ribbons inside broth
    drawWakameRibbon(66, 94, 40, ph, 0.32);
    drawWakameRibbon(94, 92, 42, ph + 1.8, 0.42);
    drawWakameRibbon(80, 99, 38, ph + 3.2, 0.52);

    // Bobbing chopped green scallion (negi) rings
    for (let i = 0; i < negiRings.length; i++) {
      const [nx, ny] = negiRings[i];
      const ox = Math.round(nx + Math.sin(ph + i * 1.1) * 1.3);
      const oy = Math.round(ny + Math.cos(ph + i * 0.9) * 0.8);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx / 3, dy / 2);
          if (d <= 1.05 && d >= 0.45 && brothMask[(oy + dy) * N + (ox + dx)]) {
            out[(oy + dy) * N + (ox + dx)] = dy < 0 ? negiR[2] : negiR[1];
          }
        }
      }
    }

    // Floating toasted white sesame seeds
    for (let i = 0; i < sesames.length; i++) {
      const [sx, sy] = sesames[i];
      const ox = Math.round(sx + Math.sin(ph + i * 0.8) * 1.1);
      const oy = Math.round(sy + Math.cos(ph + i * 1.3) * 0.7);
      if (brothMask[oy * N + ox]) {
        out[oy * N + ox] = sesCol;
        if (i % 2 === 0 && brothMask[oy * N + ox + 1]) out[oy * N + ox + 1] = brothR[4];
      }
    }

    // Subtle broth surface shimmer flecks
    const sh = Math.sin(ph);
    if (sh > 0.5) {
      put(out, 47, 89, brothR[5]); put(out, 48, 89, col("#fffbe8"));
    }
    if (sh < -0.45) {
      put(out, 113, 95, brothR[5]); put(out, 114, 95, col("#fffbe8"));
    }

    stBuf.fill(0);
    drawSteam(56, 68, 42, f, 0.3);
    drawSteam(82, 65, 48, f, 2.0);
    drawSteam(108, 69, 41, f, 3.6);
    for (let y = 10; y < 74; y++) {
      for (let x = 34; x < 130; x++) {
        const i = y * N + x;
        if (stBuf[i]) out[i] = (stBuf[i + 1] && stBuf[i + N]) ? stBody : stShade;
        else if (!out[i] && (stBuf[i - 1] || stBuf[i + 1] || stBuf[i - N] || stBuf[i + N])) out[i] = stEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_wakame_soup_hi;
},
function(){
const drink_barley_tea_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.26);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const glassR = ["#3b5d78", "#5f8aab", "#8dbbd4", "#b8dce8", "#daf0f7", "#f2fbfe", "#ffffff"].map(col);
  const teaR = ["#2e0e04", "#541c06", "#853109", "#b54f0d", "#db7618", "#f5a52c", "#ffd266"].map(col);
  const subIceR = ["#7a3a12", "#b3621c", "#e39b3d", "#f7cc77", "#ffeab8"].map(col);
  const topIceR = ["#5d86a3", "#8cb9d4", "#b8dff0", "#ddf4fc", "#f5fcff", "#ffffff"].map(col);

  const cx = 82;
  const topY = 26, botY = 144, liqY = 39;

  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 43 - v * 10.5;
  }

  // Heavy clear glass body & thick bottom refraction base
  for (let y = topY; y <= botY; y++) {
    const v = (y - topY) / (botY - topY);
    const hw = halfW(y);
    const baseLine = 135;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const curveY = y - (1 - u * u) * (v > 0.8 ? 5.5 : 8);
      if (y > 138 + (1 - u * u) * 5.5) continue;
      const isEdge = Math.abs(u) > 0.88;
      const isThickBase = y > baseLine - (1 - u * u) * 2.5;
      if (isThickBase) {
        // Thick clear glass foot with warm amber caustic bounce
        const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.7));
        let t = 0.24 + 0.56 * nz - (u > 0 ? 0.14 : -0.10);
        if (y < baseLine + 3 && Math.abs(u) < 0.72) {
          base[y * N + x] = rampPick(teaR, clamp(0.42 + 0.4 * nz, 0, 1), x, y, 0.24);
        } else {
          if (Math.abs(u) > 0.62 && Math.abs(u) < 0.78) t += 0.22;
          base[y * N + x] = rampPick(glassR, clamp(t, 0, 1), x, y, 0.24);
        }
        mask[y * N + x] = 1;
        continue;
      }
      if (isEdge) {
        let gt = 0.36 + (u < -0.8 ? 0.36 : 0.08) + (Math.abs(u) > 0.94 ? -0.18 : 0);
        base[y * N + x] = rampPick(glassR, clamp(gt, 0, 1), x, y, 0.22);
        mask[y * N + x] = 1;
        continue;
      }
      if (curveY < liqY - 6) {
        // Upper empty glass air rim space
        base[y * N + x] = rampPick(glassR, clamp(0.55 - u * 0.22 - (curveY - topY) * 0.008, 0, 1), x, y, 0.22);
        mask[y * N + x] = 1;
      } else {
        // Rich chilled amber barley tea liquid (darker edges, glowing golden core!)
        const core = 1 - Math.abs(u) * 0.85;
        const vert = clamp((y - liqY) / (baseLine - liqY), 0, 1);
        let t = 0.24 + 0.58 * core * (0.72 + 0.28 * vert) - (Math.abs(u) > 0.74 ? 0.22 : 0);
        t += (noise(x * 0.14, y * 0.14) - 0.5) * 0.06;
        base[y * N + x] = rampPick(teaR, clamp(t, 0, 1), x, y, 0.24);
        mask[y * N + x] = 2;
      }
    }
  }

  // Faceted submerged ice cubes refracting golden amber light
  function drawIceCube(ix, iy, sz, rot, isSub) {
    const ramp = isSub ? subIceR : topIceR;
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = Math.floor(iy - sz - 3); y <= Math.ceil(iy + sz + 3); y++) {
      for (let x = Math.floor(ix - sz - 3); x <= Math.ceil(ix + sz + 3); x++) {
        const lx = (x - ix) * ca + (y - iy) * sa;
        const ly = (y - iy) * ca - (x - ix) * sa;
        const qx = Math.max(Math.abs(lx) - (sz - 3), 0);
        const qy = Math.max(Math.abs(ly) - (sz - 3), 0);
        const sdf = Math.hypot(qx, qy) + Math.min(Math.max(Math.abs(lx) - (sz - 3), Math.abs(ly) - (sz - 3)), 0) - 3;
        if (sdf <= 0) {
          if (isSub && mask[y * N + x] !== 2) continue;
          const border = sdf > -2.0;
          const topFacet = ly < -sz * 0.22;
          const leftFacet = lx < -sz * 0.22;
          let t = isSub ? 0.45 : 0.62;
          if (topFacet) t += 0.26;
          else if (leftFacet) t += 0.12;
          else t -= 0.18;
          if (border) t = (topFacet || leftFacet) ? 0.92 : 0.16;
          // Crisp internal fracture glint
          if (Math.abs(lx + ly * 0.8) < 1.0 && Math.abs(lx) < sz * 0.55) t += 0.22;
          base[y * N + x] = rampPick(ramp, clamp(t, 0, 1), x, y, 0.20);
          mask[y * N + x] = isSub ? 2 : 3;
        }
      }
    }
  }
  drawIceCube(71, 108, 12.5, 0.28, true);
  drawIceCube(95, 92, 12.0, -0.32, true);
  drawIceCube(65, 74, 11.5, -0.22, true);

  // Subtle horizontal clear glass rim band
  for (let y = topY - 12; y <= topY + 14; y++) {
    for (let x = 36; x <= 128; x++) {
      const dx = x - cx, dy = y - topY;
      const d = Math.hypot(dx / 43, dy / 11);
      if (d <= 1.0 && d >= 0.88) {
        base[y * N + x] = rampPick(glassR, clamp(0.76 - dx * 0.004 - dy * 0.015, 0, 1), x, y, 0.20);
        mask[y * N + x] = 1;
      } else if (d < 0.88 && dy > -6 && !mask[y * N + x]) {
        base[y * N + x] = rampPick(glassR, clamp(0.50 - dx * 0.003, 0, 1), x, y, 0.22);
        mask[y * N + x] = 1;
      }
    }
  }

  // Selective colored outline around tumbler
  const outlinedBase = new Uint32Array(N * N);
  const outGlass = col("#1f354a");
  const outGlassHi = col("#5c85a6");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        outlinedBase[i] = y < 48 ? outGlassHi : outGlass;
      }
    }
  }
  for (let y = 132; y < N - 2; y++) {
    for (let x = 42; x < N - 42; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outGlass;
    }
  }

  // Condensation droplet list clinging to cold exterior glass wall
  const drops = [
    [52, 58, 2.2], [60, 82, 1.8], [55, 114, 2.5], [107, 66, 2.4],
    [110, 96, 1.9], [102, 121, 2.3], [78, 69, 2.0], [87, 118, 2.1],
    [66, 98, 1.7], [97, 79, 1.6], [73, 126, 1.8]
  ];

  // Dynamic top ice cube bobbing helper
  function drawFloatIce(buf, ix, iy, sz, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = Math.floor(iy - sz - 3); y <= Math.ceil(iy + sz + 3); y++) {
      for (let x = Math.floor(ix - sz - 3); x <= Math.ceil(ix + sz + 3); x++) {
        const lx = (x - ix) * ca + (y - iy) * sa;
        const ly = (y - iy) * ca - (x - ix) * sa;
        const qx = Math.max(Math.abs(lx) - (sz - 3), 0);
        const qy = Math.max(Math.abs(ly) - (sz - 3), 0);
        const sdf = Math.hypot(qx, qy) + Math.min(Math.max(Math.abs(lx) - (sz - 3), Math.abs(ly) - (sz - 3)), 0) - 3;
        if (sdf <= 0 && sdf > -1.3) {
          put(buf, x, y, col("#284863"));
        } else if (sdf <= -1.3) {
          const topF = ly < -sz * 0.15;
          const leftF = lx < -sz * 0.15;
          let t = 0.56 + (topF ? 0.30 : 0) + (leftF ? 0.14 : -0.14);
          put(buf, x, y, rampPick(topIceR, clamp(t, 0, 1), x, y, 0.18));
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    out.set(outlinedBase);

    // Floating faceted translucent ice cubes bobbing gently at the top meniscus
    const b1 = Math.sin(ph) * 1.8;
    const b2 = Math.sin(ph + 2.1) * 1.6;
    drawFloatIce(out, 66, 36 + b1, 10.2, -0.35 + Math.sin(ph) * 0.05);
    drawFloatIce(out, 96, 39 + b2, 9.8, 0.30 - Math.sin(ph) * 0.04);
    drawFloatIce(out, 81, 43 + b1 * 0.7, 9.2, 0.08);

    // Front glass rim lip re-drawn subtly over ice bases
    for (let x = 42; x <= 122; x++) {
      const dx = x - cx;
      const dy = Math.round(topY + Math.sqrt(Math.max(0, 1 - (dx / 43) * (dx / 43))) * 10);
      put(out, x, dy, glassR[5]);
      put(out, x, dy + 1, glassR[4]);
    }

    // Crisp vertical specular reflection ribbon running down left curved glass wall
    for (let y = 40; y <= 130; y++) {
      const hw = halfW(y);
      const sx = Math.round(cx - hw * 0.64);
      put(out, sx, y, col("#ffffff"));
      put(out, sx + 1, y, glassR[5]);
      if (y % 5 !== 0) put(out, sx + 2, y, glassR[4]);
      // Subtle thin secondary rim glint on right side
      const rx = Math.round(cx + hw * 0.72);
      if (y % 2 === 0) put(out, rx, y, glassR[4]);
    }

    // Sparkling condensation droplets clinging to chilled glass
    for (let i = 0; i < drops.length; i++) {
      const [dx0, dy0, rad] = drops[i];
      const slide = (i === 3 || i === 5) ? Math.floor(((f + i * 9) % 48) / 16) : 0;
      const dy = dy0 + slide;
      for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
        for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= rad) {
            if (oy > 0.6) put(out, dx0 + ox, dy + oy, teaR[0]);
            else if (ox < 0 && oy < 0) put(out, dx0 + ox, dy + oy, col("#ffffff"));
            else put(out, dx0 + ox, dy + oy, glassR[4]);
          }
        }
      }
      if (((f + i * 7) % 24) < 5) {
        put(out, dx0 - 1, dy - 1, col("#ffffff"));
        put(out, dx0 - 2, dy - 1, glassR[5]);
        put(out, dx0 - 1, dy - 2, glassR[5]);
      }
    }

    // Crisp chill twinkle floating beside upper ice
    const sp = Math.sin(ph);
    if (sp > 0.60) {
      const sx = 32, sy = 44;
      put(out, sx, sy, col("#ffffff"));
      const arm = sp > 0.86 ? 4 : 2;
      for (let k = 1; k <= arm; k++) {
        const c = k === arm ? glassR[4] : col("#ffffff");
        put(out, sx - k, sy, c); put(out, sx + k, sy, c);
        put(out, sx, sy - k, c); put(out, sx, sy + k, c);
      }
    }
    const sp2 = Math.sin(ph + 3.14);
    if (sp2 > 0.62) {
      const sx = 132, sy = 62;
      put(out, sx, sy, col("#ffffff"));
      put(out, sx - 1, sy, glassR[4]); put(out, sx + 1, sy, glassR[4]);
      put(out, sx, sy - 1, glassR[4]); put(out, sx, sy + 1, glassR[4]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_barley_tea_hi;
},
function(){
const drink_roasted_tea_cup_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.28);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const clayR = ["#2e1b13", "#4f3122", "#754c35", "#9c6d4e", "#c2946e", "#dec09e", "#f2dfc4"].map(col);
  const footR = ["#1f110c", "#382117", "#543425", "#734b38"].map(col);
  const hojiR = ["#260f07", "#471c0a", "#6e2e10", "#994618", "#bf6324", "#e39042", "#fac782"].map(col);

  const cx = 82, rimY = 74;

  // Earthy wheel-thrown stoneware yunomi body tapering down to unglazed clay foot
  for (let y = rimY; y <= 144; y++) {
    const v = (y - rimY) / (144 - rimY); // 0 rim -> 1 foot
    let hw;
    if (v < 0.80) {
      const k = v / 0.80;
      hw = 46 - k * k * 14 + Math.sin(k * Math.PI) * 3.5;
    } else {
      hw = 32 - (v - 0.80) * 18;
    }
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (v > 0.82 && y > 138 + (1 - u * u) * 5) continue;
      if (v <= 0.82 && y > 132 + (1 - u * u) * 7) continue;
      const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.86));
      if (v > 0.82) {
        // Unglazed darker stoneware clay foot ring
        const ft = clamp(0.18 + 0.56 * nz - u * 0.28 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14, 0, 1);
        base[y * N + x] = rampPick(footR, ft, x, y, 0.26);
        mask[y * N + x] = 1;
        continue;
      }
      // Subtle wheel-thrown horizontal pottery ridges
      const ringY = y - (1 - u * u) * 9;
      const wheel = Math.sin(ringY * 0.62 + noise(x * 0.14, y * 0.25) * 1.1) * 0.08;
      // Rich earthy glaze drip gradient (darker roasted lip & lower base wash)
      let t = 0.24 + 0.58 * clamp(-0.48 * u - 0.14 * v + 0.68 * nz, 0, 1) + wheel;
      if (ringY < rimY + 11) t -= 0.18;
      if (v > 0.64 && v <= 0.82) t -= (v - 0.64) * 1.5;
      // Iron-brown pottery mineral speckles
      const sp = hash(x * 5 + 3, y * 7 + 11);
      if (sp > 0.945) t -= 0.34;
      else if (sp < 0.045) t += 0.18;
      // Soft matte left glaze highlight
      if (u > -0.66 && u < -0.40 && v > 0.10 && v < 0.68) t += 0.14;
      base[y * N + x] = rampPick(clayR, clamp(t, 0, 1), x, y, 0.26);
      mask[y * N + x] = 1;
    }
  }

  // Thick handmade rounded rim & warm hojicha tea interior
  const teaMask = new Uint8Array(N * N);
  for (let y = 52; y <= 96; y++) {
    for (let x = 34; x <= 130; x++) {
      const dx = x - cx, dy = y - rimY;
      const d = Math.hypot(dx / 46, dy / 19);
      if (d <= 1.0 && d >= 0.84) {
        let t = (d > 0.92 ? 0.56 : 0.32) - dx * 0.005 - dy * 0.012;
        if (hash(x * 3, y * 5) > 0.93) t -= 0.25;
        base[y * N + x] = rampPick(clayR, clamp(t, 0, 1), x, y, 0.24);
        mask[y * N + x] = 1;
      } else if (d < 0.84) {
        const lD = Math.hypot(dx / 39, (dy - 2.5) / 15.5);
        if (lD > 1.0) {
          base[y * N + x] = rampPick(clayR, clamp(0.24 - dx * 0.004 + dy * 0.008, 0, 1), x, y, 0.24);
          mask[y * N + x] = 1;
        } else {
          // Warm roasted chestnut-amber hojicha surface
          let ht = 0.58 - lD * 0.38 - dx * 0.003 - dy * 0.008;
          ht += (noise(x * 0.2, y * 0.2) - 0.5) * 0.08;
          base[y * N + x] = rampPick(hojiR, clamp(ht, 0, 1), x, y, 0.22);
          mask[y * N + x] = 2;
          teaMask[y * N + x] = 1;
        }
      }
    }
  }

  // Selective earthy brown outline
  const outlinedBase = new Uint32Array(N * N);
  const outClay = col("#21110b");
  const outClayHi = col("#6b4430");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        outlinedBase[i] = y < 68 ? outClayHi : outClay;
      }
    }
  }
  for (let y = 114; y < N - 2; y++) {
    for (let x = 28; x < N - 28; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outClay;
    }
  }

  // Gentle curling opaque steam ribbons
  const stBuf = new Uint8Array(N * N);
  const stBody = col("#fffcf7"), stShade = col("#e8ddd0"), stEdge = col("#9c8a7a");
  function stampPuff(cx0, cy0, rad) {
    const r2 = rad * rad;
    for (let y = Math.max(10, Math.floor(cy0 - rad)); y <= Math.min(N - 11, Math.ceil(cy0 + rad)); y++) {
      for (let x = Math.max(10, Math.floor(cx0 - rad)); x <= Math.min(N - 11, Math.ceil(cx0 + rad)); x++) {
        if ((x - cx0) * (x - cx0) + (y - cy0) * (y - cy0) <= r2) stBuf[y * N + x] = 1;
      }
    }
  }
  function drawSteam(bx, by, h, f, phase) {
    for (let k = 0; k <= h; k += 0.9) {
      const cyc = ((k * 0.72 - f * 0.75 + phase * 11) % 36 + 36) % 36;
      if (cyc > 26) continue;
      const sx = bx + Math.sin(k * 0.22 - f * Math.PI / 24 + phase) * 4.0;
      const r = (1.1 + 1.95 * Math.sin(clamp(cyc / 26, 0, 1) * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      stampPuff(sx, by - k, r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    out.set(outlinedBase);

    // Subtle warm curved reflection shimmering on roasted tea surface
    const shift = Math.round(Math.sin(ph) * 2.0);
    for (let a = 0; a < 14; a++) {
      const ang = 2.1 + a * 0.14;
      const px = Math.round(cx + Math.cos(ang) * 25 + shift * 0.4);
      const py = Math.round(rimY + 2 + Math.sin(ang) * 9.5);
      if (teaMask[py * N + px]) put(out, px, py, a > 3 && a < 10 ? hojiR[6] : hojiR[5]);
    }
    const sp = Math.sin(ph);
    if (sp > 0.56) {
      const sx = 64, sy = 71;
      put(out, sx, sy, col("#fff7e8"));
      put(out, sx - 1, sy, hojiR[6]); put(out, sx + 1, sy, hojiR[6]);
      put(out, sx, sy - 1, hojiR[6]); put(out, sx, sy + 1, hojiR[6]);
    }

    stBuf.fill(0);
    drawSteam(62, 62, 42, f, 0.2);
    drawSteam(82, 59, 44, f, 2.0);
    drawSteam(102, 63, 40, f, 3.7);
    for (let y = 10; y < 70; y++) {
      for (let x = 40; x < 124; x++) {
        const i = y * N + x;
        if (stBuf[i]) out[i] = (stBuf[i + 1] && stBuf[i + N]) ? stBody : stShade;
        else if (!out[i] && (stBuf[i - 1] || stBuf[i + 1] || stBuf[i - N] || stBuf[i + N])) out[i] = stEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_roasted_tea_cup_hi;
},
function(){
const drink_genmaicha_cup_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.26);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const porcR = ["#697c99", "#8ba1bf", "#b2c3d9", "#d4dfed", "#eaf0f7", "#f7f9fc", "#ffffff"].map(col);
  const cobaltR = ["#1f3a70", "#3158a3", "#4f7ec9", "#80aae8"].map(col);
  const teaR = ["#4f6318", "#789124", "#a3bd3c", "#c8db63", "#e2eb94", "#f5f7cc"].map(col);
  const grainR = ["#6e4115", "#a36526", "#cf9146", "#ebd08d", "#fff6d9"].map(col);

  const cx = 82, rimY = 74;

  // Classic crisp white porcelain Japanese yunomi cup with curved cobalt stripes & geometric dots
  for (let y = rimY; y <= 144; y++) {
    const v = (y - rimY) / (144 - rimY);
    let hw;
    if (v < 0.80) {
      const k = v / 0.80;
      hw = 45 - k * k * 12 + Math.sin(k * Math.PI) * 2.5;
    } else {
      hw = 33 - (v - 0.80) * 18;
    }
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (v > 0.82 && y > 138 + (1 - u * u) * 5) continue;
      if (v <= 0.82 && y > 132 + (1 - u * u) * 7) continue;
      const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.86));
      let t = 0.24 + 0.66 * clamp(-0.52 * u - 0.14 * v + 0.68 * nz, 0, 1);
      if (u > -0.68 && u < -0.45 && v > 0.10 && v < 0.72) t += 0.28;
      if (v > 0.84) t -= 0.20;

      // Curved perspective coordinate along cup height
      const cyCurve = y - (1 - u * u) * 9.5;
      const band1 = cyCurve > 92 && cyCurve < 96;
      const band2 = cyCurve > 110 && cyCurve < 113;
      const dotBand = cyCurve >= 99 && cyCurve <= 107;
      if (band1 || band2) {
        base[y * N + x] = rampPick(cobaltR, clamp(0.26 + 0.66 * nz - u * 0.24, 0, 1), x, y, 0.24);
      } else if (dotBand) {
        const ang = Math.asin(clamp(u, -0.99, 0.99));
        const slot = (ang * 5.2 + 10) % 1.0;
        const isDot = slot > 0.30 && slot < 0.70 && cyCurve > 100.5 && cyCurve < 105.5;
        if (isDot) base[y * N + x] = rampPick(cobaltR, clamp(0.32 + 0.60 * nz - u * 0.22, 0, 1), x, y, 0.22);
        else base[y * N + x] = rampPick(porcR, clamp(t, 0, 1), x, y, 0.24);
      } else {
        base[y * N + x] = rampPick(porcR, clamp(t, 0, 1), x, y, 0.24);
      }
      mask[y * N + x] = 1;
    }
  }

  // White porcelain rim & luminous pale yellow-green genmaicha surface
  const teaMask = new Uint8Array(N * N);
  for (let y = 52; y <= 95; y++) {
    for (let x = 35; x <= 129; x++) {
      const dx = x - cx, dy = y - rimY;
      const d = Math.hypot(dx / 45, dy / 18);
      if (d <= 1.0 && d >= 0.87) {
        let t = (d > 0.93 ? 0.86 : 0.62) - dx * 0.005 - dy * 0.012;
        base[y * N + x] = rampPick(porcR, clamp(t, 0, 1), x, y, 0.22);
        mask[y * N + x] = 1;
      } else if (d < 0.87) {
        const lD = Math.hypot(dx / 39, (dy - 2.2) / 14.5);
        if (lD > 1.0) {
          base[y * N + x] = rampPick(porcR, clamp(0.56 - dx * 0.004 + dy * 0.008, 0, 1), x, y, 0.22);
          mask[y * N + x] = 1;
        } else {
          let tt = 0.66 - lD * 0.42 - dx * 0.003 - dy * 0.008;
          tt += (noise(x * 0.22, y * 0.22) - 0.5) * 0.08;
          base[y * N + x] = rampPick(teaR, clamp(tt, 0, 1), x, y, 0.22);
          mask[y * N + x] = 2;
          teaMask[y * N + x] = 1;
        }
      }
    }
  }

  // Selective slate-blue outline
  const outlinedBase = new Uint32Array(N * N);
  const outCup = col("#2d3c59");
  const outCupHi = col("#6b82ab");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        outlinedBase[i] = y < 68 ? outCupHi : outCup;
      }
    }
  }
  for (let y = 114; y < N - 2; y++) {
    for (let x = 28; x < N - 28; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outCup;
    }
  }

  // Floating roasted brown-rice grains (genmai) + popped white rice puff
  const grains = [
    [66, 76, 0.4, false], [88, 72, -0.3, true], [79, 80, 0.1, false],
    [98, 77, 0.5, false], [57, 72, -0.4, false], [74, 71, 0.2, true]
  ];

  // Steam wisps
  const stBuf = new Uint8Array(N * N);
  const stBody = col("#f9fcf7"), stShade = col("#dce6d8"), stEdge = col("#859985");
  function stampPuff(cx0, cy0, rad) {
    const r2 = rad * rad;
    for (let y = Math.max(10, Math.floor(cy0 - rad)); y <= Math.min(N - 11, Math.ceil(cy0 + rad)); y++) {
      for (let x = Math.max(10, Math.floor(cx0 - rad)); x <= Math.min(N - 11, Math.ceil(cx0 + rad)); x++) {
        if ((x - cx0) * (x - cx0) + (y - cy0) * (y - cy0) <= r2) stBuf[y * N + x] = 1;
      }
    }
  }
  function drawSteam(bx, by, h, f, phase) {
    for (let k = 0; k <= h; k += 0.9) {
      const cyc = ((k * 0.72 - f * 0.75 + phase * 11) % 36 + 36) % 36;
      if (cyc > 26) continue;
      const sx = bx + Math.sin(k * 0.22 - f * Math.PI / 24 + phase) * 4.0;
      const r = (1.1 + 1.95 * Math.sin(clamp(cyc / 26, 0, 1) * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      stampPuff(sx, by - k, r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    out.set(outlinedBase);

    // Floating toasted genmai rice grains & popped puffs bobbing on surface
    for (let i = 0; i < grains.length; i++) {
      const [gx0, gy0, , popped] = grains[i];
      const gx = Math.round(gx0 + Math.sin(ph + i * 1.4) * 1.2);
      const gy = Math.round(gy0 + Math.cos(ph + i * 1.1) * 0.7);
      if (popped) {
        // Cute puffed pale-ivory popped rice flower
        put(out, gx, gy, grainR[4]);
        put(out, gx - 1, gy, grainR[3]); put(out, gx + 1, gy, grainR[3]);
        put(out, gx, gy - 1, col("#ffffff")); put(out, gx, gy + 1, grainR[2]);
      } else {
        put(out, gx - 1, gy, grainR[2]); put(out, gx, gy, grainR[3]);
        put(out, gx + 1, gy, grainR[2]); put(out, gx, gy + 1, grainR[0]);
      }
    }

    // Subtle tea surface sparkle
    const sp = Math.sin(ph);
    if (sp > 0.55) {
      const sx = 63, sy = 77;
      put(out, sx, sy, col("#ffffff"));
      put(out, sx - 1, sy, teaR[5]); put(out, sx + 1, sy, teaR[5]);
      put(out, sx, sy - 1, teaR[5]); put(out, sx, sy + 1, teaR[5]);
    }
    if (sp < -0.58) {
      put(out, 105, 74, col("#ffffff"));
      put(out, 104, 74, teaR[5]); put(out, 106, 74, teaR[5]);
    }

    stBuf.fill(0);
    drawSteam(62, 62, 42, f, 0.4);
    drawSteam(82, 59, 44, f, 2.2);
    drawSteam(102, 63, 40, f, 3.8);
    for (let y = 10; y < 70; y++) {
      for (let x = 40; x < 124; x++) {
        const i = y * N + x;
        if (stBuf[i]) out[i] = (stBuf[i + 1] && stBuf[i + N]) ? stBody : stShade;
        else if (!out[i] && (stBuf[i - 1] || stBuf[i + 1] || stBuf[i - N] || stBuf[i + N])) out[i] = stEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_genmaicha_cup_hi;
},
function(){
const drink_jasmine_tea_pot_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.24);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const glassR = ["#446680", "#6b93b0", "#9ac0d6", "#c4dfed", "#e3f2f8", "#f7fcfe", "#ffffff"].map(col);
  const goldR = ["#6e3b09", "#a15c10", "#cf8419", "#eba82a", "#fac948", "#ffe47a", "#fff5b8"].map(col);
  const petalR = ["#b5c0d1", "#dbe2eb", "#f0f4f7", "#ffffff"].map(col);

  const cx = 74, rimY = 74;

  // Delicate curved clear-glass handle extending right
  for (let y = 78; y <= 128; y++) {
    for (let x = 110; x <= 148; x++) {
      const u = (x - 117) / 26;
      const v = (y - 103) / 22;
      const d = Math.hypot(u, v);
      if (d <= 1.0 && d >= 0.64 && x >= 112) {
        const ring = Math.abs(d - 0.82) / 0.18;
        let t = 0.72 - ring * 0.42 - v * 0.16;
        if (d > 0.78 && d < 0.87 && v < 0) t += 0.25;
        base[y * N + x] = rampPick(glassR, clamp(t, 0, 1), x, y, 0.20);
        mask[y * N + x] = 1;
      }
    }
  }

  // Clear rounded glass teacup body holding luminous golden jasmine tea
  for (let y = rimY; y <= 144; y++) {
    const v = (y - rimY) / (144 - rimY);
    let hw;
    if (v < 0.80) {
      const k = v / 0.80;
      hw = 46 - k * k * 15;
    } else {
      hw = 31 - (v - 0.80) * 16;
    }
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (v > 0.82 && y > 138 + (1 - u * u) * 5) continue;
      if (v <= 0.82 && y > 132 + (1 - u * u) * 8) continue;
      const isGlassWall = Math.abs(u) > 0.88;
      const isThickFoot = v > 0.78;
      if (isThickFoot) {
        const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.75));
        if (v < 0.87 && Math.abs(u) < 0.68) {
          base[y * N + x] = rampPick(goldR, clamp(0.46 + 0.44 * nz, 0, 1), x, y, 0.22);
        } else {
          base[y * N + x] = rampPick(glassR, clamp(0.28 + 0.56 * nz - u * 0.16, 0, 1), x, y, 0.22);
        }
        mask[y * N + x] = 1;
      } else if (isGlassWall) {
        const gt = u < -0.8 ? 0.74 : 0.42;
        base[y * N + x] = rampPick(glassR, gt, x, y, 0.20);
        mask[y * N + x] = 1;
      } else {
        // Radiant honey-gold tea volume with warm bottom caustic glow!
        const core = 1 - Math.abs(u) * 0.78;
        let t = 0.28 + 0.56 * core * (0.72 + 0.28 * v);
        if (v > 0.58 && v < 0.78 && Math.abs(u) < 0.55) t += 0.14;
        if (Math.abs(u) > 0.72) t -= 0.20;
        base[y * N + x] = rampPick(goldR, clamp(t, 0, 1), x, y, 0.22);
        mask[y * N + x] = 2;
      }
    }
  }

  // Crisp translucent rim oval & luminous tea surface
  const teaMask = new Uint8Array(N * N);
  for (let y = 52; y <= 96; y++) {
    for (let x = 26; x <= 122; x++) {
      const dx = x - cx, dy = y - rimY;
      const d = Math.hypot(dx / 46, dy / 19);
      if (d <= 1.0 && d >= 0.89) {
        base[y * N + x] = rampPick(glassR, clamp(0.80 - dx * 0.004 - dy * 0.015, 0, 1), x, y, 0.18);
        mask[y * N + x] = 1;
      } else if (d < 0.89) {
        const lD = Math.hypot(dx / 41, (dy - 2.5) / 16);
        if (lD > 1.0) {
          base[y * N + x] = rampPick(glassR, clamp(0.56 - dx * 0.004, 0, 1), x, y, 0.20);
          mask[y * N + x] = 1;
        } else {
          let tt = 0.70 - lD * 0.36 - dx * 0.003 - dy * 0.006;
          tt += (noise(x * 0.2, y * 0.2) - 0.5) * 0.06;
          base[y * N + x] = rampPick(goldR, clamp(tt, 0, 1), x, y, 0.22);
          mask[y * N + x] = 2;
          teaMask[y * N + x] = 1;
        }
      }
    }
  }

  // Bold vertical glass reflection highlight ribbon down left side (stopping above thick glass foot)
  for (let y = 84; y <= 118; y++) {
    const v = (y - rimY) / (144 - rimY);
    const hw = 46 - (v / 0.80) * (v / 0.80) * 15;
    const sx = Math.round(cx - hw * 0.62);
    put(base, sx, y, col("#ffffff"));
    put(base, sx + 1, y, glassR[5]);
    put(base, sx + 2, y, goldR[6]);
  }

  // Selective slate-blue glass outline
  const outlinedBase = new Uint32Array(N * N);
  const outGlass = col("#28425c");
  const outGlassHi = col("#6b92b5");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        outlinedBase[i] = y < 68 ? outGlassHi : outGlass;
      }
    }
  }
  for (let y = 116; y < N - 2; y++) {
    for (let x = 32; x < N - 32; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outGlass;
    }
  }

  // Delicate floating 5-petal white jasmine flower renderer
  function drawFlower(fx, fy, rad, angle) {
    // Soft golden shadow ring underneath flower on meniscus
    for (let oy = -7; oy <= 8; oy++) {
      for (let ox = -9; ox <= 9; ox++) {
        if (Math.hypot(ox / 8.5, (oy - 1.5) / 5.5) <= 1.0 && teaMask[(fy + oy) * N + (fx + ox)]) {
          put(out, fx + ox, fy + oy, goldR[2]);
        }
      }
    }
    for (let p = 0; p < 5; p++) {
      const a = angle + p * (Math.PI * 2 / 5);
      const px = fx + Math.cos(a) * rad * 1.15;
      const py = fy + Math.sin(a) * rad * 0.72;
      for (let oy = -4; oy <= 4; oy++) {
        for (let ox = -4; ox <= 4; ox++) {
          const d = Math.hypot(ox / 3.4, oy / 2.6);
          if (d <= 1.0) {
            const c = d > 0.78 ? petalR[1] : oy < -0.5 ? col("#ffffff") : petalR[2];
            put(out, px + ox, py + oy, c);
          }
        }
      }
    }
    // Warm amber blossom center
    put(out, fx, fy, col("#e8a825"));
    put(out, fx + 1, fy, col("#ffe078"));
    put(out, fx, fy - 1, col("#ffe078"));
  }

  // Soft curling opaque steam wisps
  const stBuf = new Uint8Array(N * N);
  const stBody = col("#fffef9"), stShade = col("#ede6d5"), stEdge = col("#9e9482");
  function stampPuff(cx0, cy0, rad) {
    const r2 = rad * rad;
    for (let y = Math.max(10, Math.floor(cy0 - rad)); y <= Math.min(N - 11, Math.ceil(cy0 + rad)); y++) {
      for (let x = Math.max(10, Math.floor(cx0 - rad)); x <= Math.min(N - 11, Math.ceil(cx0 + rad)); x++) {
        if ((x - cx0) * (x - cx0) + (y - cy0) * (y - cy0) <= r2) stBuf[y * N + x] = 1;
      }
    }
  }
  function drawSteam(bx, by, h, f, phase) {
    for (let k = 0; k <= h; k += 0.9) {
      const cyc = ((k * 0.72 - f * 0.75 + phase * 11) % 36 + 36) % 36;
      if (cyc > 26) continue;
      const sx = bx + Math.sin(k * 0.22 - f * Math.PI / 24 + phase) * 4.0;
      const r = (1.1 + 1.9 * Math.sin(clamp(cyc / 26, 0, 1) * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      stampPuff(sx, by - k, r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    out.set(outlinedBase);

    // Floating white jasmine flowers gently bobbing & rotating on the golden surface
    const fx1 = Math.round(62 + Math.sin(ph) * 2.0);
    const fy1 = Math.round(74 + Math.cos(ph) * 1.0);
    drawFlower(fx1, fy1, 4.4, ph * 0.16);
    const fx2 = Math.round(88 + Math.sin(ph + 2.2) * 1.8);
    const fy2 = Math.round(78 + Math.cos(ph + 2.0) * 1.0);
    drawFlower(fx2, fy2, 3.8, -ph * 0.14 + 0.6);

    // Warm golden sparkle on front rim
    const sp = Math.sin(ph);
    if (sp > 0.56) {
      const sx = 54, sy = 71;
      put(out, sx, sy, col("#ffffff"));
      put(out, sx - 1, sy, goldR[6]); put(out, sx + 1, sy, goldR[6]);
      put(out, sx, sy - 1, goldR[6]); put(out, sx, sy + 1, goldR[6]);
    }

    stBuf.fill(0);
    drawSteam(56, 62, 40, f, 0.3);
    drawSteam(76, 58, 44, f, 2.0);
    drawSteam(96, 63, 39, f, 3.6);
    for (let y = 10; y < 70; y++) {
      for (let x = 34; x < 120; x++) {
        const i = y * N + x;
        if (stBuf[i]) out[i] = (stBuf[i + 1] && stBuf[i + N]) ? stBody : stShade;
        else if (!out[i] && (stBuf[i - 1] || stBuf[i + 1] || stBuf[i - N] || stBuf[i + N])) out[i] = stEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_jasmine_tea_pot_hi;
},
function(){
const drink_rooibos_tea_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, t, x, y, amt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * (amt || 0.24);
    return r[clamp(Math.floor(t * (r.length - 1) + d), 0, r.length - 1)];
  }
  function put(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    buf[y * N + x] = c;
  }

  const glassR = ["#44647d", "#6a91ad", "#99bdd4", "#c2ddeb", "#e0f0f7", "#f5fbfe", "#ffffff"].map(col);
  const rubyR = ["#3b0512", "#69091c", "#9c1327", "#cf2335", "#ed424a", "#ff7570", "#ffb8ad"].map(col);

  const cx = 74, rimY = 72;

  // Chunky straight-sided clear glass D-handle extending right
  for (let y = 78; y <= 134; y++) {
    for (let x = 110; x <= 148; x++) {
      const u = (x - 115) / 29;
      const v = (y - 106) / 25;
      const d = Math.hypot(u, v);
      if (d <= 1.0 && d >= 0.62 && x >= 112) {
        const ring = Math.abs(d - 0.81) / 0.19;
        let t = 0.72 - ring * 0.42 - v * 0.16;
        if (d > 0.77 && d < 0.86 && v < 0.1) t += 0.25;
        base[y * N + x] = rampPick(glassR, clamp(t, 0, 1), x, y, 0.20);
        mask[y * N + x] = 1;
      }
    }
  }

  // Straight-sided thick-walled clear glass mug filled with vivid ruby-red rooibos tea
  for (let y = rimY; y <= 144; y++) {
    const v = (y - rimY) / (144 - rimY);
    const hw = 44 - v * 5.5;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (y > 136 + (1 - u * u) * 6) continue;
      const isGlassWall = Math.abs(u) > 0.86;
      const isThickFoot = v > 0.80;
      if (isThickFoot) {
        const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.75));
        if (v < 0.89 && Math.abs(u) < 0.70) {
          // Glowing ruby-coral caustic bounce inside thick glass foot!
          base[y * N + x] = rampPick(rubyR, clamp(0.46 + 0.42 * nz, 0, 1), x, y, 0.22);
        } else {
          base[y * N + x] = rampPick(glassR, clamp(0.28 + 0.56 * nz - u * 0.16, 0, 1), x, y, 0.22);
        }
        mask[y * N + x] = 1;
      } else if (isGlassWall) {
        const gt = u < -0.78 ? 0.76 : 0.42;
        base[y * N + x] = rampPick(glassR, gt, x, y, 0.20);
        mask[y * N + x] = 1;
      } else {
        // Luminous jewel-like ruby-red herbal tea volume
        const core = 1 - Math.abs(u) * 0.78;
        let t = 0.24 + 0.60 * core * (0.76 + 0.24 * v);
        if (v > 0.52 && v < 0.78 && Math.abs(u) < 0.52) t += 0.14;
        if (Math.abs(u) > 0.72) t -= 0.22;
        base[y * N + x] = rampPick(rubyR, clamp(t, 0, 1), x, y, 0.22);
        mask[y * N + x] = 2;
      }
    }
  }

  // Crisp translucent rim oval & deep garnet-ruby top tea surface
  const teaMask = new Uint8Array(N * N);
  for (let y = 50; y <= 94; y++) {
    for (let x = 28; x <= 120; x++) {
      const dx = x - cx, dy = y - rimY;
      const d = Math.hypot(dx / 44, dy / 17.5);
      if (d <= 1.0 && d >= 0.88) {
        base[y * N + x] = rampPick(glassR, clamp(0.82 - dx * 0.004 - dy * 0.015, 0, 1), x, y, 0.18);
        mask[y * N + x] = 1;
      } else if (d < 0.88) {
        const lD = Math.hypot(dx / 38.5, (dy - 2.4) / 14.5);
        if (lD > 1.0) {
          base[y * N + x] = rampPick(glassR, clamp(0.56 - dx * 0.004, 0, 1), x, y, 0.20);
          mask[y * N + x] = 1;
        } else {
          let rt = 0.68 - lD * 0.36 - dx * 0.003 - dy * 0.006;
          rt += (noise(x * 0.2, y * 0.2) - 0.5) * 0.06;
          base[y * N + x] = rampPick(rubyR, clamp(rt, 0, 1), x, y, 0.22);
          mask[y * N + x] = 2;
          teaMask[y * N + x] = 1;
        }
      }
    }
  }

  // Crisp vertical glass specular reflection bar along left mug wall
  for (let y = 84; y <= 129; y++) {
    const v = (y - rimY) / (144 - rimY);
    const hw = 44 - v * 5.5;
    const sx = Math.round(cx - hw * 0.62);
    put(base, sx, y, col("#ffffff"));
    put(base, sx + 1, y, glassR[5]);
    if (y % 4 !== 0) put(base, sx + 2, y, rubyR[6]);
  }

  // Selective slate-blue glass outline
  const outlinedBase = new Uint32Array(N * N);
  const outGlass = col("#284059");
  const outGlassHi = col("#6b90b3");
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (mask[i]) { outlinedBase[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        outlinedBase[i] = y < 66 ? outGlassHi : outGlass;
      }
    }
  }
  for (let y = 122; y < N - 2; y++) {
    for (let x = 32; x < N - 32; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && mask[i - N] && !mask[i + N]) outlinedBase[i] = outGlass;
    }
  }

  // Soft curling opaque steam wisps
  const stBuf = new Uint8Array(N * N);
  const stBody = col("#fffafb"), stShade = col("#ebd9de"), stEdge = col("#9e8289");
  function stampPuff(cx0, cy0, rad) {
    const r2 = rad * rad;
    for (let y = Math.max(10, Math.floor(cy0 - rad)); y <= Math.min(N - 11, Math.ceil(cy0 + rad)); y++) {
      for (let x = Math.max(10, Math.floor(cx0 - rad)); x <= Math.min(N - 11, Math.ceil(cx0 + rad)); x++) {
        if ((x - cx0) * (x - cx0) + (y - cy0) * (y - cy0) <= r2) stBuf[y * N + x] = 1;
      }
    }
  }
  function drawSteam(bx, by, h, f, phase) {
    for (let k = 0; k <= h; k += 0.9) {
      const cyc = ((k * 0.72 - f * 0.75 + phase * 11) % 36 + 36) % 36;
      if (cyc > 26) continue;
      const sx = bx + Math.sin(k * 0.22 - f * Math.PI / 24 + phase) * 4.0;
      const r = (1.1 + 1.9 * Math.sin(clamp(cyc / 26, 0, 1) * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      stampPuff(sx, by - k, r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    out.set(outlinedBase);

    // Subtle ruby glint arc drifting across the warm tea surface
    const shift = Math.round(Math.sin(ph) * 2.0);
    for (let a = 0; a < 14; a++) {
      const ang = 2.1 + a * 0.14;
      const px = Math.round(cx + Math.cos(ang) * 24 + shift * 0.4);
      const py = Math.round(rimY + 2 + Math.sin(ang) * 9.0);
      if (teaMask[py * N + px]) put(out, px, py, a > 3 && a < 10 ? col("#fff0ed") : rubyR[6]);
    }
    // Pulsing rosy twinkle highlight
    const sp = Math.sin(ph);
    if (sp > 0.56) {
      const sx = 64, sy = 76;
      put(out, sx, sy, col("#ffffff"));
      const arm = sp > 0.86 ? 3 : 2;
      for (let k = 1; k <= arm; k++) {
        const c = k === arm ? rubyR[6] : col("#ffffff");
        put(out, sx - k, sy, c); put(out, sx + k, sy, c);
        put(out, sx, sy - k, c); put(out, sx, sy + k, c);
      }
    }
    const sp2 = Math.sin(ph + 2.8);
    if (sp2 > 0.62) {
      const sx = 92, sy = 72;
      put(out, sx, sy, col("#ffffff"));
      put(out, sx - 1, sy, rubyR[6]); put(out, sx + 1, sy, rubyR[6]);
      put(out, sx, sy - 1, rubyR[6]); put(out, sx, sy + 1, rubyR[6]);
    }

    stBuf.fill(0);
    drawSteam(56, 61, 41, f, 0.2);
    drawSteam(76, 57, 45, f, 2.0);
    drawSteam(96, 62, 40, f, 3.7);
    for (let y = 10; y < 68; y++) {
      for (let x = 34; x < 120; x++) {
        const i = y * N + x;
        if (stBuf[i]) out[i] = (stBuf[i + 1] && stBuf[i + N]) ? stBody : stShade;
        else if (!out[i] && (stBuf[i - 1] || stBuf[i + 1] || stBuf[i - N] || stBuf[i + N])) out[i] = stEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_rooibos_tea_hi;
}
]);
