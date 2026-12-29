window.pixelBatch("7421-hi",[
function(){
const thread_spool_spider_hi = (() => {
  // 虹色糸を紡ぐ木製糸巻きグモ　12fps・48コマ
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
  const rampWood = [
    hex("#4d2d18"), hex("#734525"), hex("#9e6536"), hex("#c78a4e"),
    hex("#e3b074"), hex("#f5d49e")
  ];
  const rampSilk = [
    hex("#5c1018"), hex("#8c1922"), hex("#bf262d"), hex("#e64042"),
    hex("#fa7069"), hex("#ffb0a3")
  ];
  const rampLeg = [
    hex("#2b1812"), hex("#472619"), hex("#693924"), hex("#8f5232"), hex("#b57348")
  ];
  const rampPrism = [
    hex("#ff8fc2"), hex("#ffdc73"), hex("#fff7bd"), hex("#9bf0ff"), hex("#d8b0ff")
  ];
  const P = {
    outD: hex("#261410"), outR: hex("#4d1016"), hole: hex("#29170f"),
    eye: hex("#24151c"), eyeHi: hex("#ffffff"), cheek: hex("#ff96a8"),
    threadL: hex("#c7d9ed"), threadH: hex("#f7fbff")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.42;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Draw jointed spider leg from hip -> knee -> foot with warm amber joint highlights
  function drawLeg(buf, occ, x0, y0, kx, ky, fx, fy, rad0, shadeBias) {
    const segs = [[x0, y0, kx, ky, rad0, rad0 * 0.78], [kx, ky, fx, fy, rad0 * 0.78, 2.2]];
    for (const [ax, ay, bx, by, r0, r1] of segs) {
      const steps = 18;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const px = ax + (bx - ax) * u;
        const py = ay + (by - ay) * u;
        const rad = r0 + (r1 - r0) * u;
        const rc = Math.ceil(rad + 1);
        for (let oy = -rc; oy <= rc; oy++) {
          for (let ox = -rc; ox <= rc; ox++) {
            const d = Math.hypot(ox, oy);
            if (d > rad) continue;
            const ix = Math.round(px + ox), iy = Math.round(py + oy);
            if (ix < 6 || ix >= size - 6 || iy < 6 || iy >= size - 6) continue;
            const idx = iy * size + ix;
            occ[idx] = 1;
            const l = clamp(0.46 - ox / (rad * 1.8) - oy / (rad * 1.4) + (1 - d / rad) * 0.24 + shadeBias, 0, 1);
            buf[idx] = pick(rampLeg, l, ix, iy);
          }
        }
      }
    }
    // Tiny warm amber joint knob at knee
    for (let oy = -3; oy <= 3; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= 2.6) {
          const ix = Math.round(kx + ox), iy = Math.round(ky + oy);
          if (ix > 6 && ix < size - 6 && iy > 6 && iy < size - 6) {
            occ[iy * size + ix] = 1;
            buf[iy * size + ix] = (ox <= 0 && oy <= 0) ? rampWood[4] : rampLeg[2];
          }
        }
      }
    }
  }

  // Precompute static wooden thread spool body (top flange, coiled red silk barrel, bottom flange)
  const spoolBuf = new Uint32Array(size * size);
  const spoolOcc = new Uint8Array(size * size);
  const cx = 82;

  function drawFlange(cyF, rx, ry, thick, hasHole) {
    // Cylindrical vertical wooden rim first
    for (let dy = 0; dy <= thick; dy++) {
      for (let ox = -rx; ox <= rx; ox++) {
        const nx = ox / rx;
        const rimDrop = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * ry);
        const py = cyF + dy + rimDrop;
        const px = cx + ox;
        if (py < 6 || py >= size - 6) continue;
        const idx = py * size + px;
        spoolOcc[idx] = 1;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        const grain = noise(px * 0.22, py * 0.45);
        let l = 0.26 + cyl * 0.46 - nx * 0.20 + (grain - 0.5) * 0.16;
        if (dy === 0) l += 0.14;
        if (dy === thick) l -= 0.16;
        spoolBuf[idx] = pick(rampWood, clamp(l, 0, 1), px, py);
      }
    }
    // Flat oval top face with concentric turned woodgrain rings
    for (let oy = -ry; oy <= ry; oy++) {
      for (let ox = -rx; ox <= rx; ox++) {
        const d = Math.hypot(ox / rx, oy / ry);
        if (d > 1.0) continue;
        const px = cx + ox, py = cyF + oy;
        const idx = py * size + px;
        spoolOcc[idx] = 1;
        if (hasHole && d < 0.34) {
          spoolBuf[idx] = P.hole;
        } else {
          const ring = Math.sin(d * 18 + noise(px * 0.15, py * 0.15) * 1.8) * 0.08;
          const grain = (noise(px * 0.4, py * 0.18) - 0.5) * 0.12;
          let l = 0.66 - (oy / ry) * 0.16 - (ox / rx) * 0.14 + ring + grain;
          if (d > 0.88) l -= 0.16;
          spoolBuf[idx] = pick(rampWood, clamp(l, 0, 1), px, py);
        }
      }
    }
  }

  // Lower wooden spool flange
  drawFlange(90, 32, 11, 8, false);

  // Coiled crimson silk thread barrel (y=42..90)
  for (let y = 42; y <= 92; y++) {
    const t = (y - 42) / 50;
    const bulge = Math.sin(t * Math.PI) * 3.5;
    const hw = 25 + bulge;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const nx = (x - cx) / hw;
      if (Math.abs(nx) > 1.0) continue;
      const curveY = Math.round(y + (1 - nx * nx) * 4.5);
      const idx = curveY * size + x;
      spoolOcc[idx] = 1;
      // Individual coiled horizontal silk thread ridges
      const threadPhase = (y * 0.25 + nx * 0.18) % 1;
      const ridge = Math.sin(threadPhase * Math.PI) * 0.24 - 0.12;
      const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
      const spec = Math.exp(-Math.pow((nx + 0.36) / 0.22, 2)) * 0.28;
      let l = 0.30 + cyl * 0.42 + spec + ridge - Math.max(0, nx * 0.22);
      if (y < 47 || y > 87) l -= 0.18;
      spoolBuf[idx] = pick(rampSilk, clamp(l, 0, 1), x, curveY);
    }
  }

  // Upper wooden spool flange with dark central bobbin hole!
  drawFlange(34, 33, 12, 8, true);

  // Cute shy eyes, rosy cheeks & tiny mouth painted/embroidered on the red thread belly!
  for (const chx of [68, 96]) {
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        if (Math.hypot(ox / 3.2, oy / 2.2) <= 1) spoolBuf[(74 + oy) * size + (chx + ox)] = P.cheek;
      }
    }
  }
  for (const ex of [73, 91]) {
    for (let oy = -3; oy <= 3; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= 2.9) spoolBuf[(68 + oy) * size + (ex + ox)] = (ox <= -1 && oy <= -1 && d < 2.1) ? P.eyeHi : P.eye;
      }
    }
  }
  for (const [mx, my] of [[79,72],[80,73],[81,73],[82,72],[83,73],[84,73],[85,72]]) {
    spoolBuf[my * size + mx] = P.eye;
  }

  // Draw shimmering prismatic 4-point star charm hanging from silk thread
  function drawPrismStar(buf, occ, sx, sy, rad, colorShift) {
    const r = Math.ceil(rad);
    for (let oy = -r; oy <= r; oy++) {
      for (let ox = -r; ox <= r; ox++) {
        const adx = Math.abs(ox) / rad, ady = Math.abs(oy) / rad;
        const d = Math.pow(adx, 0.72) + Math.pow(ady, 0.72);
        if (d > 1.05) continue;
        const px = Math.round(sx + ox), py = Math.round(sy + oy);
        if (px < 6 || px >= size - 6 || py < 6 || py >= size - 6) continue;
        const idx = py * size + px;
        occ[idx] = 1;
        if (d < 0.34) {
          buf[idx] = rampPrism[2];
        } else {
          const ci = Math.floor(((Math.atan2(oy, ox) + Math.PI) / (Math.PI * 2) * 5 + colorShift) % 5);
          buf[idx] = rampPrism[ci];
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
    const bobY = Math.round(Math.sin(phase * 2) * 2.5);

    workBuf.fill(0);
    workOcc.fill(0);

    // 1. Eight jointed wooden/chitin spider legs stepping playfully out of phase!
    const legPairs = [
      // [yHipOff, xKnee, yKnee, xFoot, yFoot, rad, stepPhase, shade]
      [-10, 35, 38, 22, 62, 4.4, 0.0, -0.10],
      [-2, 28, 52, 19, 80, 4.8, 1.6, -0.02],
      [6, 30, 68, 23, 98, 4.8, 3.1, 0.05],
      [14, 38, 86, 32, 114, 4.4, 4.7, 0.10]
    ];
    for (let i = 0; i < legPairs.length; i++) {
      const [yOff, kx, ky, fx, fy, rad, pOff, sh] = legPairs[i];
      const liftL = Math.sin(phase * 2 + pOff) * 4.5;
      const liftR = Math.sin(phase * 2 + pOff + Math.PI) * 4.5;
      // Left leg
      drawLeg(workBuf, workOcc, cx - 24, 68 + bobY + yOff, kx, ky + bobY + liftL * 0.5, fx, fy + liftL, rad, sh);
      // Right leg (mirrored)
      drawLeg(workBuf, workOcc, cx + 24, 68 + bobY + yOff, size - kx, ky + bobY + liftR * 0.5, size - fx, fy + liftR, rad, sh);
    }

    // 2. Dangling vertical silk thread + twinkling prismatic star drop
    const swayX = Math.sin(phase) * 5.2;
    const threadTop = 104 + bobY;
    const threadBot = 132 + Math.round(Math.sin(phase * 2 - 0.6) * 2.5);
    for (let y = threadTop; y <= threadBot; y++) {
      const u = (y - threadTop) / Math.max(1, threadBot - threadTop);
      const tx = Math.round(cx + swayX * u * u);
      workOcc[y * size + tx] = 1;
      workBuf[y * size + tx] = ((y + f) % 6 < 3) ? P.threadH : P.threadL;
    }
    const starX = cx + swayX;
    const starY = threadBot + 6;
    drawPrismStar(workBuf, workOcc, starX, starY, 9.2 + Math.sin(phase * 4) * 1.2, t * 5);

    // 3. Copy spool spirit torso over leg sockets
    for (let y = 20; y <= 112; y++) {
      const dy = y + bobY;
      if (dy < 6 || dy >= size - 6) continue;
      for (let x = 44; x <= 120; x++) {
        const si = y * size + x;
        if (spoolOcc[si]) {
          workOcc[dy * size + x] = 1;
          workBuf[dy * size + x] = spoolBuf[si];
        }
      }
    }

    // Subtle rainbow sheen twinkle traveling across coiled silk thread!
    const sheenX = 56 + ((t * 1.4) % 1) * 54;
    for (let y = 48 + bobY; y <= 82 + bobY; y++) {
      for (let x = Math.round(sheenX - 2); x <= Math.round(sheenX + 2); x++) {
        if (x > 60 && x < 104 && Math.abs(y - (69 + bobY)) > 7 && workOcc[y * size + x]) {
          const cur = workBuf[y * size + x];
          if ((cur & 255) > 150 && ((cur >>> 8) & 255) < 110) {
            workBuf[y * size + x] = rampPrism[Math.floor((y + f) / 6) % 5];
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
          const r = nc & 255;
          const b = (nc >>> 16) & 255;
          data[i] = r > b + 65 && y < 96 + bobY ? P.outR : P.outD;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return thread_spool_spider_hi;
},
function(){
const leather_falconer_glove_hi = (() => {
  // 鷹が止まる厚革の肘丈手袋　12fps・48コマ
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
  const rampLeather = [
    hex("#2b140d"), hex("#4a2214"), hex("#6e351e"), hex("#944d2a"),
    hex("#b8693b"), hex("#d68a52"), hex("#eba96f")
  ];
  const rampCuffIn = [
    hex("#1c0d09"), hex("#331810"), hex("#4d2518")
  ];
  const rampBrass = [
    hex("#4f330c"), hex("#8c5e14"), hex("#c79124"), hex("#f0c44d"), hex("#fff0a8")
  ];
  const rampTassel = [
    hex("#4d0c16"), hex("#801522"), hex("#b5222c"), hex("#e03c40"), hex("#ff736b")
  ];
  const P = {
    outD: hex("#26100a"), outR: hex("#420b12"), stitch: hex("#e0b277")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.42;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Helper: draw rounded capsule along segment (x0,y0)->(x1,y1) with leather grain
  function drawCapsule(buf, occ, x0, y0, x1, y1, r0, r1, shadeBias) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.ceil(len * 1.4);
    const tx = (x1 - x0) / (len || 1), ty = (y1 - y0) / (len || 1);
    const nx = -ty, ny = tx;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const rad = r0 + (r1 - r0) * u;
      const rc = Math.ceil(rad + 1);
      for (let oy = -rc; oy <= rc; oy++) {
        for (let ox = -rc; ox <= rc; ox++) {
          const d = Math.hypot(ox, oy);
          if (d > rad) continue;
          const px = Math.round(cx + ox), py = Math.round(cy + oy);
          if (px < 6 || px >= size - 6 || py < 6 || py >= size - 6) continue;
          const idx = py * size + px;
          occ[idx] = 1;
          const perp = (ox * nx + oy * ny) / Math.max(1, rad);
          // Pebble vegetable-tanned leather grain
          const pebble = noise(px * 0.42, py * 0.42);
          const crease = Math.sin(u * 18 + pebble * 1.4) * 0.04;
          const cyl = Math.sqrt(Math.max(0, 1 - perp * perp));
          let l = 0.22 + cyl * 0.52 - perp * 0.26 + (pebble - 0.5) * 0.10 + crease + shadeBias;
          // Crisp oiled-leather specular highlight along upper curve
          if (perp > -0.58 && perp < -0.16) l += 0.14;
          // Crisp dark seam shadow along underside & between fingers
          if (d > rad - 2.6 && perp > 0.22) l -= 0.28;
          buf[idx] = pick(rampLeather, clamp(l, 0, 1), px, py);
        }
      }
    }
  }

  // Precompute static elbow-length leather falconer gauntlet sweeping bottom-left -> top-right!
  const gloveBuf = new Uint32Array(size * size);
  const gloveOcc = new Uint8Array(size * size);

  // Dark inner cuff opening visible at far bottom-left wrist
  drawCapsule(gloveBuf, gloveOcc, 28, 125, 42, 114, 15.5, 14.5, -0.45);
  for (let y = 108; y <= 141; y++) {
    for (let x = 18; x <= 48; x++) {
      const dx = (x - 30) / 14, dy = (y - 125) / 12;
      if (Math.hypot(dx, dy) < 0.72) {
        gloveBuf[y * size + x] = pick(rampCuffIn, 0.35 + (dx + dy) * 0.2, x, y);
      }
    }
  }

  // Long thick reinforced forearm gauntlet sleeve (bottom-left -> palm)
  drawCapsule(gloveBuf, gloveOcc, 34, 121, 95, 68, 17.5, 19.5, 0.0);

  // Thick folded reinforced wrist cuff overlay flap
  drawCapsule(gloveBuf, gloveOcc, 34, 120, 48, 108, 19.5, 18.8, 0.08);
  drawCapsule(gloveBuf, gloveOcc, 76, 82, 92, 68, 21.5, 20.5, 0.06);

  // Sturdy palm pad
  drawCapsule(gloveBuf, gloveOcc, 94, 68, 114, 52, 20.5, 17.5, 0.06);

  // Thumb sticking gracefully up-left (thick leather falcon-perch thumb!)
  drawCapsule(gloveBuf, gloveOcc, 89, 55, 86, 30, 9.2, 7.6, 0.14);

  // Four thick articulated leather fingers pointing top-right (back -> front for crisp depth)
  drawCapsule(gloveBuf, gloveOcc, 109, 39, 126, 25, 7.2, 6.2, -0.06);
  drawCapsule(gloveBuf, gloveOcc, 114, 47, 136, 31, 7.6, 6.6, 0.04);
  drawCapsule(gloveBuf, gloveOcc, 117, 56, 140, 42, 7.4, 6.4, 0.08);
  drawCapsule(gloveBuf, gloveOcc, 114, 65, 133, 55, 6.8, 5.8, -0.04);

  // Heavy contrast saddle-stitching dashes along cuff edge & palm gusset!
  for (let i = 0; i < 6; i++) {
    const px = 42 + i * 7.5;
    const py = 104 - i * 6.5;
    gloveBuf[Math.round(py) * size + Math.round(px)] = P.stitch;
    gloveBuf[Math.round(py) * size + Math.round(px + 1)] = P.stitch;
    gloveBuf[Math.round(py + 1) * size + Math.round(px)] = P.stitch;
  }
  for (let i = 0; i < 5; i++) {
    const px = 68 + i * 4.2;
    const py = 74 + i * 5.2;
    gloveBuf[Math.round(py) * size + Math.round(px)] = P.stitch;
    gloveBuf[Math.round(py + 1) * size + Math.round(px + 1)] = P.stitch;
  }

  // Four burnished brass grommet eyelets + laced golden leather cord along lower forearm seam!
  const eyelets = [[55, 112], [65, 103], [75, 94], [85, 85]];
  for (let i = 0; i < eyelets.length; i++) {
    const [ex, ey] = eyelets[i];
    // Lacing cord to next eyelet
    if (i < eyelets.length - 1) {
      const [nx, ny] = eyelets[i + 1];
      for (let k = 0; k <= 12; k++) {
        const lx = Math.round(ex + (nx - ex) * (k / 12));
        const ly = Math.round(ey + (ny - ey) * (k / 12));
        gloveBuf[ly * size + lx] = rampBrass[3];
        gloveBuf[(ly + 1) * size + lx] = rampBrass[1];
      }
    }
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        const d = Math.hypot(ox, oy);
        if (d > 4.2) continue;
        const px = ex + ox, py = ey + oy;
        if (d < 1.9) {
          gloveBuf[py * size + px] = rampCuffIn[0];
        } else {
          const bl = clamp(0.66 - ox / 6 - oy / 6, 0, 1);
          gloveBuf[py * size + px] = pick(rampBrass, bl, px, py);
        }
      }
    }
  }

  // Draw plump swinging crimson silk tassel with braided gold collar hanging from wrist eyelet (85, 85)
  function drawTassel(buf, occ, ax, ay, swingAng) {
    // Gold hanging cord
    const cordLen = 11;
    const capX = ax + Math.sin(swingAng) * cordLen;
    const capY = ay + Math.cos(swingAng) * cordLen;
    for (let k = 0; k <= 12; k++) {
      const px = Math.round(ax + (capX - ax) * (k / 12));
      const py = Math.round(ay + (capY - ay) * (k / 12));
      occ[py * size + px] = 1;
      buf[py * size + px] = rampBrass[3];
      occ[py * size + px + 1] = 1;
      buf[py * size + px + 1] = rampBrass[2];
    }
    // Braided gold tassel collar bead
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -5; ox <= 5; ox++) {
        const d = Math.hypot(ox / 5.0, oy / 4.2);
        if (d > 1.0) continue;
        const px = Math.round(capX + ox), py = Math.round(capY + oy);
        occ[py * size + px] = 1;
        buf[py * size + px] = pick(rampBrass, clamp(0.72 - ox / 8 - oy / 8, 0, 1), px, py);
      }
    }
    // Multi-strand fluttering crimson silk tassel skirt!
    const skLen = 30;
    for (let s = 3; s <= skLen; s++) {
      const u = (s - 3) / (skLen - 3);
      const flare = 4.2 + u * 6.2;
      const lagAng = swingAng * (1 + u * 0.45);
      const cxS = capX + Math.sin(lagAng) * s;
      const cyS = capY + Math.cos(lagAng) * s;
      for (let ox = -Math.ceil(flare); ox <= Math.ceil(flare); ox++) {
        const nx = ox / flare;
        if (Math.abs(nx) > 1.0) continue;
        const px = Math.round(cxS + ox);
        const py = Math.round(cyS + (Math.sin(nx * 14) > 0.25 && u > 0.85 ? 2 : 0));
        if (px < 6 || px >= size - 6 || py < 6 || py >= size - 6) continue;
        const idx = py * size + px;
        occ[idx] = 1;
        const strand = Math.sin(nx * 16) * 0.18;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        let tl = 0.26 + cyl * 0.46 - nx * 0.16 + strand - u * 0.12;
        if (u < 0.18) tl += 0.14;
        buf[idx] = pick(rampTassel, clamp(tl, 0, 1), px, py);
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
    const swing = Math.sin(phase - 0.4) * 0.22;
    const sheenPos = 22 + ((t * 1.3) % 1.3) * 126;

    workBuf.fill(0);
    workOcc.fill(0);

    // 1. Copy precomputed leather gauntlet + traveling warm oiled-leather sheen!
    for (let y = 16; y <= 146; y++) {
      const dy = y + bobY;
      if (dy < 6 || dy >= size - 6) continue;
      for (let x = 14; x <= 148; x++) {
        const si = y * size + x;
        if (!gloveOcc[si]) continue;
        workOcc[dy * size + x] = 1;
        let col = gloveBuf[si];
        // Subtle warm sheen sweeping up the oiled forearm leather
        const diag = (x - y * 0.7) - (sheenPos - 65);
        if (Math.abs(diag) < 5 && col !== P.stitch && y < 118 && y > 48 && x > 40 && x < 112) {
          const idxR = rampLeather.indexOf(col);
          if (idxR >= 1 && idxR <= 5) col = rampLeather[clamp(idxR + 1, 0, 6)];
        }
        workBuf[dy * size + x] = col;
      }
    }

    // 2. Swinging crimson silk tassel attached to wrist brass eyelet
    drawTassel(workBuf, workOcc, 85, 86 + bobY, swing);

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
        const n1 = workOcc[i - 1], n2 = workOcc[i + 1], n3 = workOcc[i - size], n4 = workOcc[i + size];
        if (n1 || n2 || n3 || n4) {
          const nc = n1 ? workBuf[i - 1] : n2 ? workBuf[i + 1] : n3 ? workBuf[i - size] : workBuf[i + size];
          const r = nc & 255;
          const g = (nc >>> 8) & 255;
          data[i] = (y > 96 + bobY && r > g * 2.1) ? P.outR : P.outD;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return leather_falconer_glove_hi;
},
function(){
const cocoa_nama_chocolate_hi = (() => {
  // ココアを纏う四角い生チョコレート　12fps・48コマ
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
  const rampCocoaTop = [
    hex("#3f2217"), hex("#593020"), hex("#75412b"), hex("#945538"),
    hex("#b06846"), hex("#cc805c")
  ];
  const rampCocoaSideL = [
    hex("#24120e"), hex("#361b14"), hex("#4a261b"), hex("#613324")
  ];
  const rampCocoaSideR = [
    hex("#1c0d0c"), hex("#291411"), hex("#381c17"), hex("#4a261e")
  ];
  const rampSilver = [
    hex("#3e475c"), hex("#68768f"), hex("#96a6bf"), hex("#c7d4e6"),
    hex("#e8f0f8"), hex("#ffffff")
  ];
  const rampTray = [
    hex("#170c0d"), hex("#261414"), hex("#381d1c")
  ];
  const P = {
    outD: hex("#1a0c0c"), outM: hex("#332f3d"),
    dust: hex("#b87553"), dustHi: hex("#e3a884")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.44;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Isometric basis vectors for 3x3 diamond arrangement of 9 ganache cubes
  // Centered around (82, 92) so full 3x3 diamond spans ~x=19..145 (126px wide!)
  const originX = 82, originY = 67;
  const ux = 19.5, uy = 10.6; // step right-front (+col)
  const vx = -19.5, vy = 10.6; // step left-front (+row)
  const cubeHalf = 0.88; // slight gap between adjacent pillowy squares
  const cubeH = 14;

  // Draw one plump rounded-edge velvety cocoa-dusted ganache cube!
  function drawCube(buf, occ, cx, cy, seed) {
    const ax = ux * cubeHalf, ay = uy * cubeHalf;
    const bx = vx * cubeHalf, by = vy * cubeHalf;
    // Left-front side face
    const pTop = [cx, cy - uy * cubeHalf - vy * cubeHalf];
    const pLeft = [cx - ax + bx, cy - ay + by];
    const pFront = [cx + ax + bx, cy + ay + by];
    const pRight = [cx + ax - bx, cy + ay - by];

    const minX = Math.floor(pLeft[0] - 2), maxX = Math.ceil(pRight[0] + 2);
    const minY = Math.floor(pTop[1] - 2), maxY = Math.ceil(pFront[1] + cubeH + 2);

    // 1. Left & right vertical chocolate walls
    for (let x = minX; x <= maxX; x++) {
      if (x < 6 || x >= size - 6) continue;
      if (x <= pFront[0]) {
        const u = clamp((x - pLeft[0]) / Math.max(1, pFront[0] - pLeft[0]), 0, 1);
        const yEdge = pLeft[1] + (pFront[1] - pLeft[1]) * u;
        for (let dy = 0; dy <= cubeH; dy++) {
          const y = Math.round(yEdge + dy);
          if (y < 6 || y >= size - 6) continue;
          const idx = y * size + x;
          occ[idx] = 1;
          const v = dy / cubeH;
          const powder = noise((x + seed * 11) * 0.45, (y + seed * 7) * 0.45);
          const fine = hash2(x, y);
          // Velvety cocoa dusting thicker near top lip, damp dark ganache lower down
          let l = 0.62 - v * 0.42 + (powder - 0.5) * 0.28 + (fine > 0.85 ? 0.14 : 0);
          if (dy < 2) l += 0.16;
          buf[idx] = pick(rampCocoaSideL, clamp(l, 0, 1), x, y);
        }
      } else {
        const u = clamp((x - pFront[0]) / Math.max(1, pRight[0] - pFront[0]), 0, 1);
        const yEdge = pFront[1] + (pRight[1] - pFront[1]) * u;
        for (let dy = 0; dy <= cubeH; dy++) {
          const y = Math.round(yEdge + dy);
          if (y < 6 || y >= size - 6) continue;
          const idx = y * size + x;
          occ[idx] = 1;
          const v = dy / cubeH;
          const powder = noise((x + seed * 17) * 0.45, (y + seed * 5) * 0.45);
          const fine = hash2(x, y);
          let l = 0.50 - v * 0.40 + (powder - 0.5) * 0.24 + (fine > 0.86 ? 0.12 : 0);
          if (dy < 2) l += 0.10;
          buf[idx] = pick(rampCocoaSideR, clamp(l, 0, 1), x, y);
        }
      }
    }

    // 2. Plump pillowy diamond top face dusted with velvety cocoa powder
    const det = ax * by - bx * ay;
    for (let y = minY; y <= Math.ceil(pFront[1] + 2); y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        const lu = (dx * by - bx * dy) / det;
        const lv = (ax * dy - dx * ay) / det;
        if (Math.abs(lu) > 1.0 || Math.abs(lv) > 1.0) continue;
        // Softly rounded chamfered cube corners
        const edgeDist = 1 - Math.max(Math.abs(lu), Math.abs(lv));
        if (Math.abs(lu) > 0.84 && Math.abs(lv) > 0.84 && Math.hypot(Math.abs(lu) - 0.84, Math.abs(lv) - 0.84) > 0.16) continue;
        const idx = y * size + x;
        occ[idx] = 1;
        const powder = noise((x + seed * 23) * 0.36, (y + seed * 19) * 0.36);
        const fine = hash2(x + seed * 3, y - seed * 5);
        const clump = noise((x + seed * 9) * 0.14, (y - seed * 13) * 0.14);
        // Sunlit upper-left bevel + matte cocoa velvet dome
        let l = 0.56 - lu * 0.14 - lv * 0.14 + (powder - 0.5) * 0.30 + (clump - 0.5) * 0.18;
        // Rounded cushion bevel rim highlight/shadow
        if (edgeDist < 0.18) {
          l += (lu + lv < 0) ? 0.24 : -0.18;
        }
        // Rich dusty cocoa powder micro-grains
        if (fine > 0.88) l += 0.20;
        if (fine < 0.10) l -= 0.18;
        buf[idx] = pick(rampCocoaTop, clamp(l, 0, 1), x, y);
      }
    }
  }

  // Precompute static 3x3 cocoa ganache block tray!
  const chocoBuf = new Uint32Array(size * size);
  const chocoOcc = new Uint8Array(size * size);

  // Subtle dark espresso tray/plate bevel rim beneath the 9 cubes
  for (let y = 84; y <= 139; y++) {
    for (let x = 18; x <= 146; x++) {
      const dx = x - 82, dy = y - 109;
      const du = Math.abs(dx / 65 + dy / 36);
      const dv = Math.abs(-dx / 65 + dy / 36);
      if (Math.max(du, dv) <= 1.0 && y > 96) {
        const idx = y * size + x;
        chocoOcc[idx] = 1;
        chocoBuf[idx] = pick(rampTray, y > 131 ? 0.25 : 0.55, x, y);
      }
    }
  }

  // Draw all 9 cubes cleanly back-to-front (painter's order by row + col)
  for (let sum = 0; sum <= 4; sum++) {
    for (let r = 0; r < 3; r++) {
      const c = sum - r;
      if (c < 0 || c > 2) continue;
      const cx = originX + c * ux + r * vx;
      const cy = originY + c * uy + r * vy;
      drawCube(chocoBuf, chocoOcc, cx, cy, r * 3 + c + 1);
    }
  }

  // Sleek brushed silver 2-tine mini dessert fork stuck into center-top cube (angled up-right!)
  function drawPick(buf, occ, swayAng) {
    const baseX = 83, baseY = 82;
    const uxF = Math.sin(0.30 + swayAng);
    const uyF = -Math.cos(0.30 + swayAng);
    const nxF = -uyF, nyF = uxF;

    // Two sharp silver tines dipping cleanly into the ganache cube (s = 0..22)
    for (const off of [-3.6, 3.6]) {
      for (let s = 0; s <= 22; s++) {
        const w = s < 14 ? 1.5 : 1.7;
        const cx = baseX + uxF * s + nxF * off;
        const cy = baseY + uyF * s + nyF * off;
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (Math.hypot(ox, oy) > w) continue;
            const px = Math.round(cx + ox), py = Math.round(cy + oy);
            const idx = py * size + px;
            occ[idx] = 1;
            buf[idx] = pick(rampSilver, clamp(0.68 - (ox * nxF + oy * nyF) * 0.25, 0, 1), px, py);
          }
        }
      }
    }
    // Rounded fork shoulder bridge (s = 20..26)
    for (let s = 20; s <= 26; s++) {
      const u = (s - 20) / 6;
      const hw = 5.4 - u * 2.2;
      const cx = baseX + uxF * s, cy = baseY + uyF * s;
      for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w++) {
        const px = Math.round(cx + nxF * w), py = Math.round(cy + nyF * w);
        const idx = py * size + px;
        occ[idx] = 1;
        buf[idx] = pick(rampSilver, clamp(0.72 - (w / hw) * 0.34, 0, 1), px, py);
      }
    }
    // Sleek tapered handle rising up to decorative rounded finial (s = 26..66)
    for (let s = 26; s <= 66; s++) {
      const u = (s - 26) / 40;
      const hw = u < 0.88 ? 2.4 + u * 2.1 : 4.5 * Math.sqrt(Math.max(0.1, (1 - u) / 0.12));
      const cx = baseX + uxF * s, cy = baseY + uyF * s;
      for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w++) {
        const px = Math.round(cx + nxF * w), py = Math.round(cy + nyF * w);
        if (px < 6 || px >= size - 6 || py < 6 || py >= size - 6) continue;
        const idx = py * size + px;
        occ[idx] = 1;
        const nw = w / Math.max(1, hw);
        let l = 0.56 - nw * 0.32 + Math.exp(-Math.pow((nw + 0.35) / 0.25, 2)) * 0.36;
        if (s > 56) l += 0.12;
        buf[idx] = pick(rampSilver, clamp(l, 0, 1), px, py);
      }
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const phase = t * Math.PI * 2;
    const pickSway = Math.sin(phase) * 0.045;
    const sheenPos = 24 + t * 140;

    workBuf.fill(0);
    workOcc.fill(0);

    // 1. Copy 9 cocoa ganache cubes + subtle drifting velvet shimmer
    for (let y = 44; y <= 142; y++) {
      for (let x = 16; x <= 148; x++) {
        const idx = y * size + x;
        if (!chocoOcc[idx]) continue;
        workOcc[idx] = 1;
        let col = chocoBuf[idx];
        const diag = (x + y * 0.8) - sheenPos;
        if (Math.abs(diag) < 7 && y < 118) {
          const ri = rampCocoaTop.indexOf(col);
          if (ri >= 1 && ri <= 4) col = rampCocoaTop[ri + 1];
        }
        workBuf[idx] = col;
      }
    }

    // 2. Brushed silver dessert pick with gentle sway
    drawPick(workBuf, workOcc, pickSway);

    // 3. Delicate sparkle glint along the silver pick shaft
    const sp = Math.sin(phase * 2);
    if (sp > 0.35) {
      const gx = 98, gy = 36;
      const r = Math.round(1 + (sp - 0.35) * 6);
      for (let k = -r; k <= r; k++) {
        if (gx + k > 6 && gx + k < size - 6) {
          workOcc[gy * size + gx + k] = 1;
          workBuf[gy * size + gx + k] = k === 0 ? rampSilver[5] : rampSilver[4];
        }
        if (gy + k > 6 && gy + k < size - 6) {
          workOcc[(gy + k) * size + gx] = 1;
          workBuf[(gy + k) * size + gx] = k === 0 ? rampSilver[5] : rampSilver[4];
        }
      }
    }

    // 4. Tiny warm cocoa powder motes floating softly above cubes
    const motes = [[46, 62, 0.0], [118, 66, 0.42], [62, 50, 0.72]];
    for (const [mx, my, off] of motes) {
      const mp = (t + off) % 1;
      if (mp < 0.7) {
        const px = Math.round(mx + Math.sin(mp * Math.PI * 2) * 2.5);
        const py = Math.round(my - mp * 5);
        workOcc[py * size + px] = 1;
        workBuf[py * size + px] = mp < 0.35 ? P.dustHi : P.dust;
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
          data[i] = (y < 68 && b > r - 8) ? P.outM : P.outD;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cocoa_nama_chocolate_hi;
},
function(){
const wooden_clothes_pegs_bag_hi = (() => {
  // 洗濯ばさみが覗く布製ピンチ袋　12fps・48コマ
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
  const rampNavy = [
    hex("#162340"), hex("#223661"), hex("#324e85"), hex("#4a6ca8"), hex("#7292c7")
  ];
  const rampCream = [
    hex("#8a95a8"), hex("#b3bdd0"), hex("#d4dce8"), hex("#ebeff5"), hex("#f7f9fc")
  ];
  const rampWood = [
    hex("#6b4423"), hex("#966335"), hex("#bf864c"), hex("#dba96c"), hex("#f0caa0")
  ];
  const rampWire = [
    hex("#404c61"), hex("#6f7e99"), hex("#a4b4cf"), hex("#dce5f2")
  ];
  const P = {
    outN: hex("#141d33"), outW: hex("#3b2615"), outH: hex("#2e3a52"),
    bagIn: hex("#11192e"), stitch: hex("#d4dce8"), rivet: hex("#d9e0eb"), rivetD: hex("#596882")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.42;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Draw one wooden spring clothes peg tilted at angle ang
  function drawPeg(buf, occ, bx, by, ang, len, seed) {
    const ux = Math.sin(ang), uy = -Math.cos(ang);
    const nx = -uy, ny = ux;
    for (let s = 0; s <= len; s++) {
      const u = s / len;
      const cx = bx + ux * s, cy = by + uy * s;
      const hw = u > 0.85 ? 4.4 : 4.8;
      for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w++) {
        const px = Math.round(cx + nx * w), py = Math.round(cy + ny * w);
        if (px < 6 || px >= size - 6 || py < 6 || py >= size - 6) continue;
        // Thin gap slit down center between the two wooden legs
        if (Math.abs(w) < 0.75 && u > 0.12 && u < 0.72) continue;
        const idx = py * size + px;
        occ[idx] = 1;
        const grain = noise((px + seed * 7) * 0.65, (py + seed * 5) * 0.14);
        let l = 0.62 - (w / hw) * 0.24 - (1 - u) * 0.14 + (grain - 0.5) * 0.18;
        // Metallic coiled spring wire band around mid-waist!
        if (u >= 0.46 && u <= 0.56) {
          buf[idx] = pick(rampWire, clamp(0.68 - Math.abs(w / hw) * 0.42, 0, 1), px, py);
        } else {
          // Carved grip notch indent near upper handle
          if (u > 0.68 && u < 0.78 && Math.abs(w) > 3.2) l -= 0.26;
          buf[idx] = pick(rampWood, clamp(l, 0, 1), px, py);
        }
      }
    }
  }

  // Precompute static canvas pouch parts in local coordinates centered at (82, 82)
  // Hanger hook + navy yoke collar + plump vertical navy-and-cream striped cotton pouch!
  const localBuf = new Uint32Array(size * size);
  const localOcc = new Uint8Array(size * size);
  const cx = 82;

  // 1. Enameled white-blue curved hanger hook at top (y=17..43)
  for (let a = -0.3; a <= 4.35; a += 0.04) {
    const hx = cx + Math.cos(a - Math.PI * 0.65) * 9.5;
    const hy = 27 + Math.sin(a - Math.PI * 0.65) * 9.5;
    for (let oy = -3; oy <= 3; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        const d = Math.hypot(ox, oy);
        if (d > 2.8) continue;
        const px = Math.round(hx + ox), py = Math.round(hy + oy);
        const idx = py * size + px;
        localOcc[idx] = 1;
        localBuf[idx] = pick(rampCream, clamp(0.76 - ox * 0.14 - oy * 0.14, 0, 1), px, py);
      }
    }
  }
  // Vertical neck stem into navy yoke
  for (let y = 34; y <= 45; y++) {
    for (let ox = -3; ox <= 3; ox++) {
      const px = cx + ox;
      const idx = y * size + px;
      localOcc[idx] = 1;
      localBuf[idx] = pick(rampCream, clamp(0.74 - ox * 0.16, 0, 1), px, y);
    }
  }

  // 2. Dark navy canvas yoke / shoulder backing & hanger sleeve (y=41..84)
  for (let y = 41; y <= 84; y++) {
    const t = (y - 41) / 43;
    const hw = 18 + Math.pow(t, 0.65) * 20;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const nx = (x - cx) / hw;
      if (Math.abs(nx) > 1.0) continue;
      const idx = y * size + x;
      localOcc[idx] = 1;
      const weave = (((x + y) & 1) ? 0.04 : -0.04) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.10;
      let l = 0.54 - t * 0.14 - Math.abs(nx) * 0.18 + weave;
      // Dark rounded interior pouch shadow behind wooden clothespins
      const inMouth = Math.hypot((x - cx) / 29, (y - 78) / 14);
      if (inMouth < 1.0) {
        localBuf[idx] = P.bagIn;
      } else {
        if (y === 42 || y === 43) l += 0.14;
        localBuf[idx] = pick(rampNavy, clamp(l, 0, 1), x, y);
      }
    }
  }
  // Tiny glossy silver rivet / button snaps near yoke shoulders!
  for (const [rx, ry] of [[82, 49], [68, 57], [96, 57]]) {
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -2; ox <= 2; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= 2.3) localBuf[(ry + oy) * size + (rx + ox)] = d < 1.2 ? P.rivet : P.rivetD;
      }
    }
  }

  // 3. Wooden pegs peeking out of open pouch mouth (baked behind front striped lip!)
  const pegs = [
    [60, 86, -0.34, 30, 1],
    [71, 86, -0.16, 33, 2],
    [82, 86, 0.02, 35, 3],
    [93, 86, 0.17, 32, 4],
    [104, 86, 0.34, 29, 5]
  ];
  for (const p of pegs) drawPeg(localBuf, localOcc, p[0], p[1], p[2], p[3], p[4]);

  // 4. Front plump vertical navy-and-cream striped cotton pouch body (y=79..142)
  for (let y = 78; y <= 143; y++) {
    const t = (y - 78) / 65; // 0 mouth rim -> 1 bottom hem
    // Rounded pouch silhouette: slightly wider mid-belly, plump rounded bottom
    let hw;
    if (t < 0.58) hw = 37 + Math.sin((t / 0.58) * Math.PI * 0.5) * 4.5;
    else hw = 41.5 * Math.sqrt(Math.max(0.05, 1 - Math.pow((t - 0.58) / 0.42, 2.2)));
    // Softly dipping smile-curved open mouth lip at top
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const nx = (x - cx) / hw;
      if (Math.abs(nx) > 1.0) continue;
      const mouthLipY = 78 + (1 - nx * nx) * 8.5;
      if (y < mouthLipY) continue;
      const idx = y * size + x;
      localOcc[idx] = 1;
      // Bending vertical ticking stripes curving gracefully over the plump belly!
      const bulgeU = nx * (1 - t * 0.08 + Math.sin(t * Math.PI) * 0.08);
      const stripePos = (bulgeU + 1.0) * 3.5; // 7 crisp bold stripes across front
      const isNavy = (Math.floor(stripePos) % 2) === 0;
      // Soft woven fabric grain + plump cylindrical shadow + slight fold creases
      const weave = ((x & 1) === (y & 1)) ? 0.03 : -0.03;
      const grain = (noise(x * 0.25, y * 0.25) - 0.5) * 0.08;
      const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
      const fold = Math.sin(nx * 9 + t * 2) * 0.05 * t;
      let l = 0.28 + cyl * 0.50 - nx * 0.14 - t * 0.12 + weave + grain + fold;
      // Soft upper hem rim shadow & white topstitch dashes along lip!
      if (y - mouthLipY < 3.2) {
        l += 0.14;
        if (Math.abs(y - (mouthLipY + 2.5)) < 0.7 && (x % 6 < 3) && isNavy) {
          localBuf[idx] = P.stitch;
          continue;
        }
      }
      if (y > 136) l -= 0.18;
      localBuf[idx] = pick(isNavy ? rampNavy : rampCream, clamp(l, 0, 1), x, y);
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const phase = t * Math.PI * 2;
    // Gentle clothesline breeze pendulum pivoted at hanger hook (82, 18)!
    const ang = Math.sin(phase) * 0.105;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 82, pivY = 18;

    workBuf.fill(0);
    workOcc.fill(0);

    // Inverse rotate copy for crisp gap-free pixel art rotation!
    for (let y = 10; y < size - 8; y++) {
      const dy = y - pivY;
      // Subtle extra breeze hem lag at bottom of cotton pouch
      const hemLag = Math.max(0, (dy - 55) / 70) * Math.sin(phase - 0.5) * 2.2;
      for (let x = 16; x < size - 16; x++) {
        const dx = x - pivX - hemLag;
        const sx = Math.round(pivX + dx * ca + dy * sa);
        const sy = Math.round(pivY - dx * sa + dy * ca);
        if (sx < 8 || sx >= size - 8 || sy < 8 || sy >= size - 8) continue;
        const si = sy * size + sx;
        if (localOcc[si]) {
          workOcc[y * size + x] = 1;
          workBuf[y * size + x] = localBuf[si];
        }
      }
    }

    // Selective tinted outlines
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
          if (y < 42) data[i] = P.outH;
          else if (r > b + 28) data[i] = P.outW;
          else data[i] = P.outN;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_clothes_pegs_bag_hi;
},
function(){
const guild_bounty_pin_board_hi = (() => {
  // 赤い画びょうの手配書アイコンUI（文字なし）　12fps・48コマ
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
  const rampPaper = [
    hex("#7d5c3b"), hex("#a37c52"), hex("#c79f71"), hex("#e0be92"),
    hex("#f2d8b1"), hex("#faf0d9")
  ];
  const rampBoxBg = [
    hex("#b58f65"), hex("#cfab7e"), hex("#e5c79e"), hex("#f4dfb9")
  ];
  const rampInk = [
    hex("#2b170e"), hex("#472617"), hex("#663922")
  ];
  const rampWax = [
    hex("#4d0c13"), hex("#7d1520"), hex("#ad202b"), hex("#d9343a"),
    hex("#f2615c"), hex("#ff9e94")
  ];
  const rampPin = [
    hex("#590e14"), hex("#941922"), hex("#cf2730"), hex("#f24c4c"),
    hex("#ff877a"), hex("#ffd6cf")
  ];
  const P = {
    outP: hex("#3b2213"), outR: hex("#450c12"), pinMetal: hex("#8f9cb0"),
    pinShadow: hex("#6e4b2c"), foldDark: hex("#6e4d2e"), foldLight: hex("#f7e7c8")
  };

  function pick(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.42;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  // Test if (px, py) lies inside the mysterious horned bounty silhouette (NO text!)
  function inHornedSilhouette(x, y) {
    // Frame interior: x=54..110, y=54..96
    const cx = 82;
    // Broad cloaked shoulders arching up to base of frame
    if (y >= 80 && y <= 95) {
      const shW = 12 + (y - 80) * 1.15;
      if (Math.abs(x - cx) <= shW) return true;
    }
    // Head oval
    if (Math.hypot((x - cx) / 11.5, (y - 72) / 11.5) <= 1.0) return true;
    // Pointed swept curved demon/monster horns on left & right!
    for (const dir of [-1, 1]) {
      const hx = (x - cx) * dir;
      if (hx >= 5 && hx <= 22 && y >= 55 && y <= 71) {
        const u = (hx - 5) / 17;
        const centerLineY = 67 - Math.pow(u, 0.85) * 12;
        const halfThick = 4.6 * (1 - u * 0.82);
        if (Math.abs(y - centerLineY) <= halfThick) return true;
      }
    }
    // Tiny jagged cheek/mane tufts
    if (y >= 73 && y <= 81 && Math.abs(Math.abs(x - cx) - 11.5) < 2.2) return true;
    return false;
  }

  // Precompute static aged parchment wanted poster (x=32..132, y=38..143)
  const paperBuf = new Uint32Array(size * size);
  const paperOcc = new Uint8Array(size * size);

  for (let y = 38; y <= 143; y++) {
    for (let x = 32; x <= 132; x++) {
      // Slight bottom-left parchment thickness corner notch
      if (x === 32 && y === 38) continue;
      if (x === 132 && y === 38) continue;
      if (x === 32 && y === 143) continue;
      // Leave triangle cutout at bottom-right (handled dynamically as curled fluttering corner!)
      const cornerCut = (x - 108) + (y - 119);
      if (cornerCut > 24) continue;

      const idx = y * size + x;
      paperOcc[idx] = 1;

      const fiberH = noise(x * 0.45, y * 0.14);
      const fiberV = noise(x * 0.12, y * 0.45);
      const stain = noise(x * 0.08 + 3.1, y * 0.08 - 1.4);
      const fine = hash2(x, y);

      // Aged laid parchment shading with toasted foxed borders
      const edgeX = Math.min(x - 32, 132 - x);
      const edgeY = Math.min(y - 38, 143 - y);
      const minEdge = Math.min(edgeX, edgeY);
      let l = 0.72 - (y - 38) / 280 - (x - 32) / 360 + (fiberH - 0.5) * 0.12 + (fiberV - 0.5) * 0.08 + (stain - 0.5) * 0.18;
      if (minEdge < 10) l -= (1 - minEdge / 10) * 0.24;
      if (fine < 0.04) l -= 0.14;
      // Subtle parchment thickness lip along far bottom & right
      if (y >= 140 || x >= 129) l -= 0.22;
      // Soft dark underside shadow directly behind curled bottom-right corner
      if (cornerCut > 16) l -= 0.22;

      // Crisp double sepia ink border frame
      if (y >= 46 && y <= 135 && x >= 40 && x <= 124) {
        if (y === 46 || y === 135 || x === 40 || x === 124) {
          paperBuf[idx] = rampInk[1];
          continue;
        }
      }

      // Portrait frame holding the mysterious horned silhouette sketch (x=51..113, y=52..97)
      if (x >= 50 && x <= 114 && y >= 51 && y <= 98) {
        if (x <= 52 || x >= 112 || y <= 53 || y >= 96) {
          paperBuf[idx] = pick(rampInk, (x <= 51 || y <= 52) ? 0.35 : 0.75, x, y);
        } else if (inHornedSilhouette(x, y)) {
          const sl = clamp(0.28 + (fiberH - 0.5) * 0.20 - (y - 60) / 140, 0, 1);
          paperBuf[idx] = pick(rampInk, sl, x, y);
        } else {
          // Crosshatched warm cream parchment backing behind portrait
          const hatch = ((x + y) % 5 === 0) ? -0.10 : 0;
          const bl = clamp(0.68 + hatch + (stain - 0.5) * 0.16 + (fiberH - 0.5) * 0.10, 0, 1);
          paperBuf[idx] = pick(rampBoxBg, bl, x, y);
        }
        continue;
      }

      // Three blank horizontal ink bars below portrait (NO readable text!)
      const bars = [
        [56, 114, 105, 109],
        [63, 112, 114, 118],
        [68, 102, 123, 127]
      ];
      let onBar = false;
      for (const [bx0, bx1, by0, by1] of bars) {
        if (x >= bx0 && x <= bx1 && y >= by0 && y <= by1) {
          const endFade = (x === bx0 || x === bx1 || y === by0) ? 0.2 : 0;
          paperBuf[idx] = pick(rampInk, 0.32 + endFade + (fiberH - 0.5) * 0.18, x, y);
          onBar = true;
          break;
        }
      }
      if (onBar) continue;

      paperBuf[idx] = pick(rampPaper, clamp(l, 0, 1), x, y);
    }
  }

  // Embossed glossy crimson wax seal stamped cleanly near bottom-left (cx=49, cy=125)!
  const wx = 49, wy = 125;
  for (let oy = -14; oy <= 14; oy++) {
    for (let ox = -14; ox <= 14; ox++) {
      const ang = Math.atan2(oy, ox);
      const scallop = 1.0 + Math.sin(ang * 7) * 0.08 + Math.cos(ang * 3) * 0.04;
      const d = Math.hypot(ox, oy) / (12.2 * scallop);
      if (d > 1.0) continue;
      const px = wx + ox, py = wy + oy;
      if (px < 10 || px >= size - 10 || py < 10 || py >= size - 10) continue;
      const idx = py * size + px;
      paperOcc[idx] = 1;
      if (d < 0.64) {
        // Recessed inner circle with abstract embossed diamond star (NO text!)
        const diam = Math.abs(ox) + Math.abs(oy);
        let wl = 0.44 - ox / 28 - oy / 28;
        if (diam < 4.8 && diam > 2.2) wl += 0.26;
        if (diam <= 2.2) wl -= 0.18;
        paperBuf[idx] = pick(rampWax, clamp(wl, 0, 1), px, py);
      } else {
        // Thick glossy raised wax rim lip
        let wl = 0.62 - Math.abs(d - 0.80) * 1.4 - ox / 22 - oy / 22;
        if (ox < -2 && oy < -2 && d > 0.72 && d < 0.90) wl = 0.94;
        paperBuf[idx] = pick(rampWax, clamp(wl, 0, 1), px, py);
      }
    }
  }

  // Draw fluttering curled bottom-right parchment corner flap!
  function drawCurledCorner(buf, occ, curl) {
    // Diagonal hinge line runs roughly from (108, 143) to (132, 119)
    const flapLift = curl * 5.0;
    for (let y = 118; y <= 143; y++) {
      for (let x = 107; x <= 132; x++) {
        const u = (x - 108) + (y - 119);
        if (u < 23 || u > 48) continue;
        // Reflect across diagonal + gentle breeze lift
        const dLine = (u - 24) * 0.5;
        const fx = Math.round(x - dLine * 1.0 - flapLift * (dLine / 12));
        const fy = Math.round(y - dLine * 1.0 - flapLift * 0.6 * (dLine / 12));
        if (fx < 10 || fx >= size - 10 || fy < 10 || fy >= size - 10) continue;
        const idx = fy * size + fx;
        occ[idx] = 1;
        const shade = clamp(0.84 - dLine / 16 + curl * 0.12, 0.35, 1);
        buf[idx] = pick(rampPaper, shade, fx, fy);
        if (dLine < 1.8) buf[idx] = P.foldDark;
      }
    }
  }

  // Draw glossy rounded ruby-red thumbtack pinned into top center!
  function drawThumbtack(buf, occ, pinY, pressAmt) {
    const cx = 82;
    // Soft cast shadow on parchment directly below pin head
    const shY = 47 + Math.round((1 - pressAmt) * 2);
    for (let oy = -5; oy <= 6; oy++) {
      for (let ox = -9; ox <= 11; ox++) {
        if (Math.hypot(ox / 9.5, oy / 5.2) <= 1.0) {
          const px = cx + ox + 2, py = shY + oy;
          if (px >= 32 && px <= 132 && py >= 38 && py <= 143 && occ[py * size + px]) {
            buf[py * size + px] = P.pinShadow;
          }
        }
      }
    }
    // Tiny metallic steel pin stem entering paper
    for (let y = pinY + 12; y <= 46; y++) {
      for (let ox = -2; ox <= 2; ox++) {
        const px = cx + ox;
        occ[y * size + px] = 1;
        buf[y * size + px] = ox <= 0 ? P.pinMetal : P.outR;
      }
    }
    // Lower flanged thumbtack collar disc
    for (let oy = -6; oy <= 6; oy++) {
      for (let ox = -12; ox <= 12; ox++) {
        const d = Math.hypot(ox / 11.5, oy / 5.5);
        if (d > 1.0) continue;
        const px = cx + ox, py = pinY + 11 + oy;
        const idx = py * size + px;
        occ[idx] = 1;
        const l = clamp(0.56 - ox / 20 - oy / 10, 0, 1);
        buf[idx] = pick(rampPin, l, px, py);
      }
    }
    // Short waist neck
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -7; ox <= 7; ox++) {
        if (Math.abs(ox) <= 6.2) {
          const px = cx + ox, py = pinY + 5 + oy;
          occ[py * size + px] = 1;
          buf[py * size + px] = pick(rampPin, clamp(0.45 - ox / 12, 0, 1), px, py);
        }
      }
    }
    // Glossy rounded ruby pushpin cap dome!
    for (let oy = -10; oy <= 10; oy++) {
      for (let ox = -11; ox <= 11; ox++) {
        const d = Math.hypot(ox / 10.6, oy / 9.2);
        if (d > 1.0) continue;
        const px = cx + ox, py = pinY - 3 + oy;
        if (py < 6) continue;
        const idx = py * size + px;
        occ[idx] = 1;
        let l = 0.56 - ox / 16 - oy / 14 + (1 - d) * 0.22;
        if (ox < -2.2 && oy < -2.2 && d < 0.68) l = 0.98;
        if (ox === -4 && oy === -4) l = 1.0;
        buf[idx] = pick(rampPin, clamp(l, 0, 1), px, py);
      }
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const phase = t * Math.PI * 2;
    // Playful thumbtack bounce pop + gentle tavern-draft corner flutter!
    let pinBounce = 0;
    let pressAmt = 0;
    if (t < 0.24) {
      const p = t / 0.24;
      pinBounce = -Math.sin(p * Math.PI) * 7.5;
    } else if (t < 0.36) {
      const p = (t - 0.24) / 0.12;
      pinBounce = Math.sin(p * Math.PI) * 3.0;
      pressAmt = Math.sin(p * Math.PI);
    }
    const curl = 0.5 + 0.5 * Math.sin(phase);

    workBuf.fill(0);
    workOcc.fill(0);

    // 1. Copy aged fibered parchment wanted poster + embossed crimson wax seal
    for (let y = 34; y <= 146; y++) {
      for (let x = 28; x <= 138; x++) {
        const i = y * size + x;
        if (paperOcc[i]) {
          workOcc[i] = 1;
          workBuf[i] = paperBuf[i];
        }
      }
    }

    // 2. Fluttering curled bottom-right corner
    drawCurledCorner(workBuf, workOcc, curl);

    // 3. Glossy red thumbtack popping playfully at top center
    drawThumbtack(workBuf, workOcc, Math.round(30 + pinBounce), pressAmt);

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
          const g = (nc >>> 8) & 255;
          data[i] = (r > g * 2.0) ? P.outR : P.outP;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guild_bounty_pin_board_hi;
},
function(){
const wooden_rope_fid_spike_hi = (() => {
  // ロープを編む円錐形の木製フィド　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const zmask = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outD: rgb("#261414"), outM: rgb("#42231a"), outRope: rgb("#2e2016"),
    W: rgb("#fffdf2"), G: rgb("#fff0a6"),
    wood: R("#36180d", "#4f2513", "#6b3319", "#8c4520", "#ab5927", "#c97031", "#e08c3e", "#f0ab54", "#f8c973", "#ffe49e", "#fff4c9"),
    brass: R("#402809", "#694210", "#916019", "#ba8426", "#deb03c", "#f5d362", "#ffea94", "#fff7c7"),
    rope: R("#332316", "#4d3623", "#694b31", "#856241", "#a17a53", "#bd9569", "#d6b082", "#e8c89e", "#f5dec0"),
    shd: R("#26140c", "#3b1f13")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.25) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function beginPart() { cur = temp; bx0 = by0 = N; bx1 = by1 = 0; }
  function endPart(edgeDark, edgeLit, thick = 1) {
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        let isBot = false;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) { hit = true; isBot = !!temp[i - N]; }
        else if (thick > 1 && (temp[i - 2 * N] || (temp[i - N - 1] && !temp[i + N]))) { hit = true; isBot = true; }
        if (hit) main[i] = isBot ? edgeDark : edgeLit;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function catmull(pts, t) {
    const n = pts.length - 1;
    const f = clamp(t, 0, 1) * n;
    const i = Math.min(n - 1, Math.floor(f));
    const u = f - i;
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[Math.min(n, i + 1)];
    const p3 = pts[Math.min(n, i + 2)];
    const u2 = u * u, u3 = u2 * u;
    return [
      0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
      0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)
    ];
  }

  function drawRope(pts, rad, phase, dim) {
    const samples = 96;
    let prev = catmull(pts, 0);
    const rInt = Math.ceil(rad);
    for (let s = 0; s <= samples; s++) {
      const t = s / samples;
      const p = catmull(pts, t);
      const q = catmull(pts, Math.min(1, t + 0.015));
      let tx = q[0] - p[0], ty = q[1] - p[1];
      if (tx === 0 && ty === 0) { tx = p[0] - prev[0]; ty = p[1] - prev[1]; }
      prev = p;
      const len = Math.hypot(tx, ty) || 1;
      const ux = tx / len, uy = ty / len;
      const nx = -uy, ny = ux;
      const baseTw = t * 24.0 + phase;
      const baseFib = t * 145.0 + phase * 2.0;
      const endFade = Math.min(t / 0.06, (1 - t) / 0.06, 1.0);
      const rEff = rad * (0.72 + 0.28 * Math.sqrt(endFade));
      const baseL = dim ? 0.14 : 0.24;
      const scaleL = dim ? 0.54 : 0.68;
      for (let k = -rInt; k <= rInt; k++) {
        const off = k * 0.9;
        const u = off / rEff;
        if (u < -1.0 || u > 1.0) continue;
        const ix = (p[0] + nx * off + 0.5) | 0;
        const iy = (p[1] + ny * off + 0.5) | 0;
        const z = Math.sqrt(1 - u * u);
        const s1 = Math.sin(baseTw + u * 2.15);
        const ridge = 0.5 + 0.5 * s1;
        const deepGroove = s1 < -0.68 ? -0.28 : s1 < -0.45 ? -0.14 : 0;
        const fiber = Math.sin(baseFib - u * 7.0) * 0.08;
        const baseLight = -0.42 * nx * u - 0.48 * ny * u + 0.56 * z;
        let lum = baseL + baseLight * scaleL + ridge * 0.22 + deepGroove + fiber;
        if (u < -0.86 || u > 0.86) lum -= 0.14;
        const col = pick(P.rope, lum, ix, iy, 0.32);
        px(ix, iy, col);
        px(ix + 1, iy, col);
        px(ix, iy + 1, col);
      }
      if (!dim && (s % 11 === 4 || s % 11 === 8)) {
        const side = (s & 1) ? -1 : 1;
        const hx = Math.round(p[0] + nx * side * (rEff + 0.7));
        const hy = Math.round(p[1] + ny * side * (rEff + 0.7));
        px(hx, hy, P.rope[5]);
        px(Math.round(hx + ux * 1.1), Math.round(hy + uy * 1.1), P.rope[3]);
      }
    }
  }

  function fidRadius(t) {
    if (t < 0.085) {
      const p = t / 0.085;
      return 15.2 * Math.sqrt(Math.max(0.16, p * (2 - p)));
    }
    if (t < 0.125) {
      return 15.2 - 3.6 * Math.sin(((t - 0.085) / 0.04) * Math.PI);
    }
    if (t < 0.265) {
      const p = (t - 0.125) / 0.14;
      return 15.4 + 2.2 * Math.sin(p * Math.PI);
    }
    if (t < 0.335) {
      return 17.8;
    }
    const u = (t - 0.335) / 0.665;
    return Math.max(1.2, 16.8 * Math.pow(1 - u, 0.90) + 1.0 * (1 - u));
  }

  // フィドの形状ピクセル座標を初期化時に事前計算して超高速化
  const fidSX = 24, fidSY = 138, fidEX = 140, fidEY = 23;
  const fidDX = fidEX - fidSX, fidDY = fidEY - fidSY;
  const fidL = Math.hypot(fidDX, fidDY);
  const fidUX = fidDX / fidL, fidUY = fidDY / fidL;
  const fidNX = -fidUY, fidNY = fidUX;
  const fidPx = [];
  {
    const bxMin = Math.max(5, Math.floor(Math.min(fidSX, fidEX) - 22));
    const bxMax = Math.min(N - 6, Math.ceil(Math.max(fidSX, fidEX) + 22));
    const byMin = Math.max(5, Math.floor(Math.min(fidSY, fidEY) - 22));
    const byMax = Math.min(N - 6, Math.ceil(Math.max(fidSY, fidEY) + 22));
    for (let y = byMin; y <= byMax; y++) {
      for (let x = bxMin; x <= bxMax; x++) {
        const px0 = x - fidSX, py0 = y - fidSY;
        const t = (px0 * fidUX + py0 * fidUY) / fidL;
        if (t < 0 || t > 1.005) continue;
        const tc = t > 1 ? 1 : t;
        const r = fidRadius(tc);
        const perp = px0 * fidNX + py0 * fidNY;
        if (perp < -r - 0.15 || perp > r + 0.15) continue;
        const u = clamp(perp / Math.max(0.8, r), -1, 1);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        const baseLum = 0.22 + 0.50 * z - 0.34 * u;
        const isBrass = (t >= 0.265 && t < 0.335);
        let staticOff = 0;
        if (isBrass) {
          const bt = (t - 0.265) / 0.07;
          staticOff = (bt < 0.12 || bt > 0.88) ? -0.25 : (Math.abs(bt - 0.5) < 0.09 ? 0.16 : 0);
        } else {
          if (Math.abs(t - 0.105) < 0.016) staticOff -= 0.24;
          else if (Math.abs(t - 0.258) < 0.012) staticOff -= 0.22;
          else if (Math.abs(t - 0.342) < 0.010) staticOff -= 0.18;
          if (hash2(x, Math.round(t * 90)) > 0.92) staticOff -= 0.09;
          if (u > 0.72) staticOff -= 0.14;
          else if (u < -0.78) staticOff += 0.08;
          const ropeCross = (x - 84) * 0.66 + (y - 84) * 0.75;
          if (t > 0.38 && t < 0.66) staticOff += Math.exp(-Math.pow((ropeCross - 2) / 14, 2)) * -0.18;
        }
        const fluteEnv = (t > 0.44 && t < 0.88) ? Math.sin(((t - 0.44) / 0.44) * Math.PI) : 0;
        fidPx.push([x, y, t, u, Math.asin(u), baseLum, isBrass ? 1 : 0, staticOff, fluteEnv]);
      }
    }
  }

  function drawFid(shift, phase) {
    const ox = Math.round(shift * 1.5);
    const oy = Math.round(-shift * 1.4);
    const sPh = Math.sin(phase);
    const bSheen = -0.34 + 0.24 * sPh;
    const wSheen = -0.36 + 0.22 * sPh;
    const gU = sPh * 0.20 + 0.14;

    beginPart();
    for (let i = 0; i < fidPx.length; i++) {
      const p = fidPx[i];
      const x = p[0] + ox, y = p[1] + oy;
      const t = p[2], u = p[3], asinU = p[4], baseLum = p[5];
      if (p[6]) {
        const dS = (u - bSheen) * 3.1;
        const spec = dS * dS < 4.5 ? Math.exp(-dS * dS) * 0.44 : 0;
        const dR = (u - 0.45) * 4.0;
        const refl = dR * dR < 4.0 ? Math.exp(-dR * dR) * 0.14 : 0;
        px(x, y, pick(P.brass, baseLum * 0.82 + p[7] + spec + refl, x, y, 0.20));
      } else {
        const angle = asinU + phase;
        const w1 = Math.sin(t * 28.0 + Math.sin(angle * 2.0) * 1.9 + angle * 1.5);
        const w2 = Math.cos(t * 48.0 - angle * 2.2);
        const grain = (w1 > 0.62 ? -0.14 : w1 < -0.58 ? 0.09 : w1 * 0.04) + (w2 > 0.72 ? -0.08 : 0);
        let flute = 0;
        if (p[8] > 0) {
          const distG = Math.abs(u - gU);
          if (distG < 0.27) {
            const depth = (1 - distG / 0.27) * p[8];
            flute = -0.22 * depth + (u < gU - 0.12 ? 0.11 * depth : 0);
          }
        }
        const dS = (u - wSheen) * 3.4;
        const spec = dS * dS < 4.5 ? Math.exp(-dS * dS) * 0.34 : 0;
        px(x, y, pick(P.wood, baseLum + grain + flute + p[7] + spec, x, y, 0.26));
      }
    }
    px(Math.round(fidEX + ox - fidUX), Math.round(fidEY + oy - fidUY), P.wood[10]);
    px(Math.round(fidEX + ox - fidUX * 2), Math.round(fidEY + oy - fidUY * 2), P.wood[9]);
    endPart(P.outD, P.outM, 2);
  }

  function sparkle(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    beginPart();
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
      px(cx, cy + i, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
    }
    if (r >= 4) {
      for (let d = -1; d <= 1; d++) {
        px(cx + d, cy + d, P.W);
        px(cx - d, cy + d, col);
      }
    }
    endPart(P.outD, P.outM, 1);
  }

  // 奥側の縄ベースを初期化時にキャッシュ
  const staticBack = new Uint32Array(N * N);
  {
    main.fill(0);
    beginPart();
    drawRope([[23, 52], [44, 41], [72, 43], [102, 58], [122, 86], [132, 128]], 9.6, 0.35, true);
    drawRope([[46, 108], [68, 126], [96, 134], [126, 122]], 8.8, 1.45, true);
    endPart(P.outRope, P.outM, 2);
    staticBack.set(main);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const shift = Math.sin(ph) * 2.1;
    const breathe = Math.sin(ph) * 2.0;

    main.set(staticBack);
    zmask.fill(0);

    // 主役：先細り硬木フィド
    drawFid(shift, ph);

    // 手前側でフィド胴体を跨ぐ太い麻縄（フィドが綱を押し分けてくぐる立体感）
    beginPart();
    drawRope([[38, 52], [58, 72 + breathe * 0.7], [82, 92 + breathe], [105, 110 + breathe * 0.5], [124, 126]], 10.2, 2.1 + Math.sin(ph) * 0.15, false);
    endPart(P.outRope, P.outM, 2);

    // 尖端と真鍮口金のきらめき
    const t1 = (f + 4) % 48;
    if (t1 < 12) {
      const r = [0, 2, 4, 6, 7, 5, 4, 3, 2, 1, 0, 0][t1];
      if (r > 0) sparkle(132 + shift * 1.4, 31 - shift * 1.3, r, P.G);
    }
    const t2 = (f + 26) % 48;
    if (t2 < 10) {
      const r = [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][t2];
      if (r > 0) sparkle(57 + shift * 1.4, 105 - shift * 1.3, r, P.brass[7]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_rope_fid_spike_hi;
},
function(){
const iced_osmanthus_oolong_hi = (() => {
  // 金木犀が浮かぶ黄金の烏龍茶　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outG: rgb("#23293d"), outB: rgb("#3b2113"), outL: rgb("#1d331d"),
    W: rgb("#ffffff"),
    glass: R("#4a647d", "#6c8ea8", "#91b7d1", "#b7d9ed", "#d6eefc", "#eef9ff", "#ffffff"),
    tea: R("#592304", "#7a3507", "#9c4b0b", "#bd6510", "#d98216", "#eda221", "#f8c038", "#ffdb63", "#ffee94", "#fff7c7"),
    ice: R("#a87724", "#d19f3d", "#edc766", "#fae194", "#fff0be", "#fffbe8"),
    osm: R("#6e1a04", "#992805", "#c73d08", "#e85c0e", "#fa8019", "#ffab2e", "#ffd466"),
    leaf: R("#1c381c", "#2b5226", "#3d6e30", "#558c3b", "#76ad4c", "#a0cf6b")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.25) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function beginPart() { cur = temp; bx0 = by0 = N; bx1 = by1 = 0; }
  function endPart(edgeD, edgeL, thick = 1) {
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = temp[i - N] ? edgeD : edgeL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.05, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      px(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), c);
    }
  }

  const CX = 80, TOP_Y = 25, BOT_Y = 144;
  function halfW(y) {
    const t = clamp((y - TOP_Y) / (BOT_Y - TOP_Y), 0, 1);
    return 47.0 - t * 10.5;
  }

  // 透き通る角丸の氷キューブ（面取り＋屈折ハイライト＋気泡）
  function iceCube(cx, cy, r, ang, tint = 1) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    const pts = [
      rot(-r * 0.78, -r), rot(r * 0.78, -r),
      rot(r, -r * 0.78), rot(r, r * 0.78),
      rot(r * 0.78, r), rot(-r * 0.78, r),
      rot(-r, r * 0.78), rot(-r, -r * 0.78)
    ];
    poly(pts, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / r;
      const v = (-(x - cx) * sa + (y - cy) * ca) / r;
      let lum = 0.54 - u * 0.25 - v * 0.34;
      if (Math.abs(u) > 0.74 || Math.abs(v) > 0.74) lum += (u + v < 0 ? 0.36 : -0.32);
      if (u + v < -0.55) lum += 0.16;
      if (Math.abs(u + v * 0.4 - 0.15) < 0.08 && Math.abs(v) < 0.55) lum -= 0.18;
      return pick(P.ice, lum * tint + (tint < 1 ? 0.08 : 0), x, y, 0.22);
    });
    // 角の白い結晶ハイライトと気泡
    const h0 = rot(-r * 0.58, -r * 0.72), h1 = rot(r * 0.48, -r * 0.72);
    const h2 = rot(-r * 0.72, r * 0.46);
    line(h0[0], h0[1], h1[0], h1[1], P.W);
    line(h0[0], h0[1], h2[0], h2[1], P.ice[5]);
    const b1 = rot(0.15 * r, 0.1 * r);
    px(Math.round(b1[0]), Math.round(b1[1]), P.ice[5]);
    px(Math.round(b1[0] + 1), Math.round(b1[1]), P.ice[4]);
  }

  // 可愛らしい4弁の金木犀の小花
  function blossom(cx, cy, rad, rot) {
    for (let i = 0; i < 4; i++) {
      const a = rot + i * Math.PI * 0.5;
      const px0 = cx + Math.cos(a) * rad * 0.62;
      const py0 = cy + Math.sin(a) * rad * 0.62;
      const shade = Math.sin(a - 2.3);
      oval(px0, py0, rad * 0.48, rad * 0.40, (x, y, u, v) => {
        const lum = 0.55 + shade * 0.18 - u * 0.15 - v * 0.22;
        return pick(P.osm, lum, x, y, 0.18);
      });
    }
    oval(cx, cy, rad * 0.24, rad * 0.24, P.W);
    px(Math.round(cx), Math.round(cy + 0.6), P.osm[6]);
  }

  function sparkle(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    beginPart();
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
      px(cx, cy + i, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
    }
    endPart(P.outG, P.outG, 1);
  }

  // 静的ベース：右下の金木犀の葉枝＋グラス本体と輪郭を事前キャッシュ
  const staticGlass = new Uint32Array(N * N);
  const teaBot = 128;
  {
    main.fill(0);
    beginPart();
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const sx = 114 + t * 24, sy = 142 - t * 22;
      px(Math.round(sx), Math.round(sy), P.leaf[1]);
      px(Math.round(sx), Math.round(sy + 1), P.leaf[0]);
    }
    oval(128, 137, 13.5, 5.8, (x, y, u, v) => {
      const vein = Math.abs(v - Math.sin(u * 3) * 0.08) < 0.11;
      if (vein) return P.leaf[5];
      return pick(P.leaf, 0.56 - v * 0.42 - u * 0.16, x, y, 0.25);
    });
    oval(136, 124, 9.5, 4.8, (x, y, u, v) => {
      if (Math.abs(v + u * 0.2) < 0.14) return P.leaf[5];
      return pick(P.leaf, 0.62 - v * 0.38 - u * 0.12, x, y, 0.25);
    });
    endPart(P.outL, P.outL, 2);

    beginPart();
    oval(CX, TOP_Y, 47.0, 12.2, (x, y, u, v) => {
      if (v > -0.15) return pick(P.glass, 0.72, x, y, 0.15);
      return pick(P.glass, 0.42 + (1 - Math.abs(u)) * 0.26 + v * 0.18, x, y, 0.2);
    });
    for (let y = TOP_Y; y <= teaBot; y++) {
      const hw = halfW(y);
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        const u = (x - CX) / hw;
        const lum = Math.abs(u) > 0.88 ? 0.56 : Math.abs(u) > 0.72 ? 0.42 : 0.88;
        px(x, y, pick(P.glass, lum, x, y, 0.15));
      }
    }
    for (let y = teaBot; y <= BOT_Y; y++) {
      const hw = halfW(y);
      const k = (y - teaBot) / (BOT_Y - teaBot);
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        const u = (x - CX) / hw;
        if (k < 0.25) {
          px(x, y, Math.abs(u) < 0.65 ? pick(P.tea, 0.38 - Math.abs(u) * 0.22, x, y, 0.2) : P.tea[0]);
        } else {
          const lum = 0.72 - Math.abs(u) * 0.45 + Math.sin(u * 4.5) * 0.08 + (k > 0.65 ? -0.14 : 0.08);
          px(x, y, pick(P.glass, lum, x, y, 0.22));
        }
      }
    }
    oval(CX, BOT_Y, 35.5, 6.2, (x, y, u, v) => {
      if (v > 0.55) return P.glass[1];
      return Math.abs(u) < 0.52 ? P.glass[5] : pick(P.glass, 0.48 - Math.abs(u) * 0.25, x, y, 0.18);
    });
    endPart(P.outG, P.outG, 2);

    // そっと落ちた金木犀一輪（右下）
    beginPart();
    blossom(125, 128, 6.2, 0.25);
    endPart(P.outB, P.outB, 1);

    staticGlass.set(main);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const surfY = 47 + Math.sin(ph) * 1.4;
    const surfYi = Math.floor(surfY);
    main.set(staticGlass);
    cur = main;

    // 液面より上の透明ガラス内側（液面のわずかな上下を反映）
    for (let y = TOP_Y; y <= surfYi + 2; y++) {
      const hw = halfW(y);
      const xL = Math.round(CX - hw), xR = Math.round(CX + hw);
      for (let x = xL; x <= xR; x++) {
        const u = Math.abs(x - CX) / hw;
        const lum = u > 0.88 ? 0.56 : u > 0.72 ? 0.42 : 0.88;
        px(x, y, pick(P.glass, lum, x, y, 0.15));
      }
    }

    // 黄金色の冷たい烏龍茶本体（屈折・琥珀グラデーション）
    const teaSpan = 1 / (teaBot - surfY);
    for (let y = surfYi; y <= teaBot; y++) {
      const hw = halfW(y) - 3.2;
      const invHw = 1 / hw;
      const depth = clamp((y - surfY) * teaSpan, 0, 1);
      const dBase = 0.82 - depth * 0.50;
      const cScale = 0.06 * (1 - depth * 0.6);
      const cPhase = depth * 4.5 + ph;
      const xL = Math.round(CX - hw), xR = Math.round(CX + hw);
      for (let x = xL; x <= xR; x++) {
        const u = (x - CX) * invHw;
        const au = u < 0 ? -u : u;
        const caustic = Math.sin(u * 6.5 + cPhase) * cScale;
        let lum = dBase - au * au * 0.32 + caustic;
        if (u > -0.68 && u < -0.22) lum += 0.16;
        else if (u > 0.45 && u < 0.78) lum += 0.08 * (1 - depth * 0.5);
        main[y * N + x] = pick(P.tea, lum, x, y, 0.28);
      }
    }

    // ガラス側面の厚み縁（液体が外側のガラス壁を透かして屈折）
    for (let y = surfYi; y <= teaBot; y++) {
      const hw = halfW(y);
      const inner = hw - 3.2;
      const lx = Math.round(CX - hw), rx = Math.round(CX + hw);
      const row = y * N;
      main[row + lx] = P.glass[2]; main[row + lx + 1] = P.tea[7];
      main[row + lx + 2] = P.glass[4]; main[row + lx + 3] = P.glass[2];
      main[row + rx] = P.glass[1]; main[row + rx - 1] = P.tea[2];
      main[row + rx - 2] = P.glass[2]; main[row + rx - 3] = P.glass[1];
      if (y > teaBot - 3) {
        const iL = Math.round(CX - inner), iR = Math.round(CX + inner);
        for (let x = iL; x <= iR; x++) {
          const au = Math.abs(x - CX) / inner;
          if (au < 0.72) main[row + x] = P.tea[au < 0.35 ? 5 : 4];
        }
      }
    }

    // 浮き揺れる氷キューブ3個（水面下）
    const b1 = Math.sin(ph) * 3.0;
    const b2 = Math.sin(ph + 2.09) * 2.6;
    const b3 = Math.sin(ph + 4.18) * 2.3;
    iceCube(62, 68 + b1, 13.5, 0.20 + Math.sin(ph) * 0.10, 0.96);
    iceCube(96, 73 + b2, 13.0, -0.34 + Math.cos(ph) * 0.09, 0.94);
    iceCube(79, 100 + b3, 12.2, 0.46 + Math.sin(ph + 1.0) * 0.08, 0.88);

    // 茶の中をゆっくり漂う小さな金木犀の花粒
    blossom(56 + Math.sin(ph + 0.6) * 4.2, 112 + Math.cos(ph) * 2.6, 3.6, ph * 0.5);
    blossom(102 + Math.sin(ph + 2.5) * 3.5, 108 + Math.cos(ph + 1.9) * 2.4, 3.4, -ph * 0.4 + 0.6);
    blossom(79 + Math.sin(ph + 4.1) * 4.0, 86 + Math.cos(ph + 3.2) * 2.5, 3.2, ph * 0.3 + 1.1);

    // 液面の楕円（透き通った山吹〜明るい黄金）
    oval(CX, surfY, 41.2, 9.8, (x, y, u, v) => {
      const lum = 0.88 - Math.abs(u) * 0.20 - v * 0.18 + Math.sin(u * 6 + ph) * 0.04;
      return pick(P.tea, lum, x, y, 0.2);
    });
    // 液面から顔を覗かせる氷の上角
    iceCube(64, surfY + 1 + b1 * 0.48, 10.6, 0.20 + Math.sin(ph) * 0.10, 1.05);
    iceCube(95, surfY + 2 + b2 * 0.44, 9.8, -0.32 + Math.cos(ph) * 0.09, 1.02);

    // 液面に浮かんでくるりと揺れる金木犀の花粒たち
    const floaters = [
      [55 + Math.cos(ph) * 5.2, surfY - 1.2 + Math.sin(ph) * 2.1, 4.9, ph],
      [78 + Math.cos(ph + 1.7) * 6.8, surfY + 4.2 + Math.sin(ph + 1.7) * 2.3, 5.2, -ph],
      [103 + Math.cos(ph + 3.4) * 4.8, surfY - 0.5 + Math.sin(ph + 3.4) * 1.9, 4.2, ph + 0.5],
      [70 + Math.cos(ph + 4.9) * 5.8, surfY - 3.6 + Math.sin(ph + 4.9) * 1.6, 3.9, ph + 1.2],
      [90 + Math.cos(ph + 0.8) * 4.2, surfY + 5.6 + Math.sin(ph + 0.8) * 1.5, 4.0, -ph + 0.8],
      [83 + Math.cos(ph + 2.7) * 3.4, surfY - 2.0 + Math.sin(ph + 2.7) * 1.2, 3.3, ph * 0.5]
    ];
    for (const [fx, fy, fr, rot] of floaters) blossom(fx, fy, fr, rot);

    // グラス表面の縦のハイライト筋＆右側の反射
    const sheenShift = Math.sin(ph) * 2.2;
    for (let y = TOP_Y + 4; y <= BOT_Y - 3; y++) {
      const hw = halfW(y);
      const lx = Math.round(CX - hw + 8.0 + sheenShift * 0.3);
      if (y > TOP_Y + 7 && y < BOT_Y - 9) {
        const bright = (y % 22 < 17);
        const row = y * N;
        main[row + lx] = bright ? P.W : P.glass[5];
        main[row + lx + 1] = P.W;
        main[row + lx + 2] = y < 95 ? P.glass[5] : P.glass[4];
        main[row + lx + 3] = P.glass[4];
      }
      const rx = Math.round(CX + hw - 7.0);
      if (y > TOP_Y + 10 && y < BOT_Y - 12 && (y % 3 !== 0)) {
        main[y * N + rx] = P.glass[5];
        main[y * N + rx - 1] = P.glass[3];
      }
    }

    // 結露の水滴（ひとしずくが滑る）
    const dy = 60 + ((f * 1.25) % 62);
    const dropDrops = [[109, dy], [52, 89], [111, 56], [56, 114]];
    for (const [dx, y0] of dropDrops) {
      oval(dx, y0, 1.8, 2.5, (x, y, u, v) => v < -0.2 ? P.W : v > 0.35 ? P.glass[0] : P.glass[4]);
    }

    // グラスの口リム（澄んだ白と水色の二重縁）
    for (let i = -90; i <= 90; i++) {
      const u = i / 90;
      const sx = Math.round(CX + u * 47.0);
      const dyR = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 12.2);
      main[(TOP_Y + dyR) * N + sx] = Math.abs(u) < 0.72 ? P.W : P.glass[4];
      main[(TOP_Y + dyR - 1) * N + sx] = P.glass[5];
      main[(TOP_Y - dyR) * N + sx] = Math.abs(u) < 0.55 ? P.glass[5] : P.glass[3];
    }

    // 氷と縁のきらめき
    const g1 = (f + 10) % 48;
    if (g1 < 10) {
      const r = [0, 2, 4, 6, 5, 3, 2, 1, 0, 0][g1];
      if (r > 0) sparkle(52, 40, r, P.tea[8]);
    }
    const g2 = (f + 32) % 48;
    if (g2 < 10) {
      const r = [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][g2];
      if (r > 0) sparkle(106, 68, r, P.ice[5]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_osmanthus_oolong_hi;
},
function(){
const vintage_hall_cane_stand_hi = (() => {
  // 銅板飾りの木製ステッキ立て　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outD: rgb("#1d1014"), outM: rgb("#381d18"),
    W: rgb("#fffdf0"),
    wood: R("#21110e", "#301914", "#42231b", "#572f22", "#6e3c2a", "#874d35", "#a16042", "#bc7754", "#d6946e"),
    copper: R("#3d160d", "#5c2214", "#7d311a", "#a14422", "#c45b2c", "#e0773d", "#f09956", "#fabc78", "#ffdc9e", "#fff0c9"),
    brass: R("#452a09", "#704612", "#a36c20", "#d49830", "#f2c652", "#ffea8c", "#fff8cc"),
    cav: R("#12090c", "#1f1114", "#2e1a1b")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.25) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const xx = x + i, yy = y + j;
      px(xx, yy, typeof fn === "function" ? fn(xx, yy, i, j) : fn);
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.05, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function beginPart() { cur = temp; bx0 = by0 = N; bx1 = by1 = 0; }
  function endPart(edgeD, edgeL) {
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = temp[i - N] ? edgeD : edgeL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function woodGrain(x, y, base, vertical) {
    const t = vertical ? x * 0.45 + Math.sin(y * 0.08) * 1.4 : y * 0.45 + Math.sin(x * 0.08) * 1.4;
    const g = Math.sin(t) * 0.06 + (hash2(x, y) - 0.5) * 0.04;
    return pick(P.wood, base + g, x, y, 0.25);
  }
  function finial(cx, cy, scale) {
    rect(Math.round(cx - 3.5 * scale), Math.round(cy + 1 * scale), Math.round(7 * scale), Math.round(3 * scale), (x, y, i) => pick(P.brass, 0.72 - i * 0.08, x, y, 0.15));
    oval(cx, cy - 1 * scale, 4.0 * scale, 4.0 * scale, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(P.brass, 0.22 + 0.65 * z - 0.25 * u - 0.28 * v, x, y, 0.18);
    });
    px(Math.round(cx - 1.2 * scale), Math.round(cy - 2.2 * scale), P.W);
  }
  function sparkle(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    beginPart();
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
      px(cx, cy + i, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
    }
    endPart(P.outD, P.outM);
  }

  // 銅板レリーフの高さマップ（164px高解像度で初期化時に事前計算！）
  const RX0 = 46, RY0 = 58, RW = 72, RH = 66;
  const relH = new Float32Array(RW * RH);
  for (let j = 0; j < RH; j++) {
    for (let i = 0; i < RW; i++) {
      const dx = i - (RW - 1) * 0.5;
      const dy = j - (RH - 1) * 0.5;
      const adx = Math.abs(dx), ady = Math.abs(dy);
      const dist = Math.hypot(dx, dy);
      let h = 0.28;
      // 二重ビーディング外枠
      const edgeX = Math.min(i, RW - 1 - i);
      const edgeY = Math.min(j, RH - 1 - j);
      const edge = Math.min(edgeX, edgeY);
      if (edge === 2 || edge === 3) h = 0.80;
      else if (edge === 4 || edge === 5) h = 0.16;
      else if (edge === 0) h = 0.12;
      else if (edge === 7 && (i + j) % 3 === 0) h = 0.72;
      // 中央の菱形カルトゥーシュ額縁
      const diam = adx * 0.90 + ady * 1.04;
      if (Math.abs(diam - 25.5) < 1.9) h = 0.86;
      else if (Math.abs(diam - 25.5) < 3.6) h = 0.16;
      else if (Math.abs(diam - 29.5) < 1.1) h = 0.62;
      // 8弁ロゼット花の浮き彫り
      const ang = Math.atan2(dy, dx);
      const petal = Math.cos(ang * 4) * 5.2 + 13.5;
      const subPetal = Math.cos(ang * 8) * 1.4 + 17.5;
      if (dist <= 4.6) {
        h = 0.96 - dist * 0.05;
      } else if (dist <= 6.2) {
        h = 0.20;
      } else if (dist < petal) {
        const pt = (dist - 6.2) / (petal - 6.2);
        const lobe = Math.abs(Math.sin(ang * 2));
        h = 0.56 + 0.34 * Math.sin(pt * Math.PI) + 0.08 * lobe;
      } else if (dist < subPetal && Math.abs(Math.sin(ang * 4)) > 0.45) {
        h = 0.64;
      }
      // 四隅の唐草スクロール飾り
      const cx0 = 26.5 - adx, cy0 = 23.5 - ady;
      const cd = Math.hypot(cx0 - 2.8, cy0 - 2.8);
      if (adx > 16 && ady > 12) {
        if (cd < 5.6 && cd > 2.2) h = 0.78;
        else if (cd <= 2.2 && cd > 0.9) h = 0.22;
        else if (cd <= 0.9) h = 0.88;
      }
      // 打ち出しハンマーディンプルの微細な凹凸
      const dimple = Math.sin(i * 1.25 + j * 0.7) * Math.cos(j * 1.35 - i * 0.55) * 0.055;
      relH[j * RW + i] = clamp(h + dimple + (hash2(i, j) - 0.5) * 0.03, 0, 1);
    }
  }

  // 木枠ベースを初期化時にキャッシュ
  const staticFrame = new Uint32Array(N * N);
  {
    main.fill(0);
    beginPart();
    // 奥の擬宝珠（少し小さい）
    finial(48, 22, 0.82);
    finial(116, 22, 0.82);

    // 上面台形パースの縁と内部暗がり
    poly([[45, 25], [119, 25], [131, 44], [33, 44]], (x, y) => woodGrain(x, y, 0.64 - (y - 25) * 0.008, false));
    poly([[50, 28], [114, 28], [122, 42], [42, 42]], (x, y) => pick(P.cav, (y - 28) / 22, x, y, 0.2));
    // 四分割の木製十字仕切り
    poly([[79, 28], [85, 28], [85, 43], [79, 43]], (x, y) => woodGrain(x, y, x < 82 ? 0.68 : 0.36, true));
    rect(43, 34, 78, 5, (x, y, i, j) => woodGrain(x, y, j < 2 ? 0.74 : j > 3 ? 0.22 : 0.48, false));
    // 上枠ハイライトエッジ
    rect(46, 25, 72, 2, (x, y, i, j) => j === 0 ? P.wood[8] : P.wood[6]);
    for (let i = 0; i <= 19; i++) {
      const t = i / 19;
      px(Math.round(45 - t * 12), Math.round(25 + t * 19), P.wood[7]);
      px(Math.round(46 - t * 12), Math.round(25 + t * 19), P.wood[5]);
      px(Math.round(119 + t * 12), Math.round(25 + t * 19), P.wood[3]);
      px(Math.round(118 + t * 12), Math.round(25 + t * 19), P.wood[4]);
    }

    // 正面木枠本体
    rect(33, 44, 98, 92, (x, y) => woodGrain(x, y, 0.42 - (x - 33) * 0.0018, true));
    // 側面厚み（左は明るく右は暗く）
    rect(30, 46, 4, 88, (x, y, i) => woodGrain(x, y, 0.56 - i * 0.05, true));
    rect(130, 46, 4, 88, (x, y, i) => woodGrain(x, y, 0.20 - i * 0.03, true));

    // 左右の太い木柱（角の面取り）
    rect(33, 44, 11, 92, (x, y, i) => woodGrain(x, y, i < 3 ? 0.66 : i > 8 ? 0.16 : 0.44, true));
    rect(120, 44, 11, 92, (x, y, i) => woodGrain(x, y, i < 2 ? 0.52 : i > 8 ? 0.12 : 0.30, true));

    // 上・下の横モールディング桟
    rect(30, 44, 104, 10, (x, y, i, j) => {
      const b = j < 2 ? 0.80 : j < 4 ? 0.62 : j > 7 ? 0.12 : 0.40;
      return woodGrain(x, y, b, false);
    });
    rect(33, 54, 98, 4, (x, y, i, j) => woodGrain(x, y, 0.18 + j * 0.02, false));

    rect(33, 124, 98, 4, (x, y, i, j) => woodGrain(x, y, 0.16 + j * 0.03, false));
    rect(30, 128, 104, 9, (x, y, i, j) => {
      const b = j < 2 ? 0.72 : j < 4 ? 0.50 : j > 6 ? 0.10 : 0.34;
      return woodGrain(x, y, b, false);
    });

    // 銅の受け皿＆アーチ状の脚
    rect(37, 137, 90, 5, (x, y, i, j) => j < 2 ? P.copper[1] : pick(P.copper, 0.45 - Math.abs(i - 45) * 0.005, x, y, 0.2));
    // 左右の木脚
    rect(33, 137, 13, 10, (x, y, i, j) => woodGrain(x, y, (i < 4 ? 0.56 : i > 9 ? 0.14 : 0.36) - j * 0.02, true));
    rect(118, 137, 13, 10, (x, y, i, j) => woodGrain(x, y, (i < 3 ? 0.46 : i > 9 ? 0.10 : 0.26) - j * 0.02, true));
    // 下のアーチくり抜き影
    rect(46, 142, 72, 2, (x, y, i, j) => j === 0 ? P.outD : 0);

    // 銅板パネルの黒影枠
    rect(44, 56, 76, 70, P.wood[0]);
    endPart(P.outD, P.outM);
    staticFrame.set(main);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sweep = -28 + (f / 48) * 142;

    main.set(staticFrame);

    // 打ち出し銅板レリーフ＋温かな金属光沢の帯
    for (let j = 0; j < RH; j++) {
      for (let i = 0; i < RW; i++) {
        const h = relH[j * RW + i];
        // 高さの微分から疑似法線陰影を算出
        const hx = relH[j * RW + Math.min(RW - 1, i + 1)] - relH[j * RW + Math.max(0, i - 1)];
        const hy = relH[Math.min(RH - 1, j + 1) * RW + i] - relH[Math.max(0, j - 1) * RW + i];
        const slope = -hx * 0.85 - hy * 1.05;
        const diag = i * 0.88 + j * 0.62;
        const s1 = Math.exp(-Math.pow((diag - sweep) / 11.5, 2)) * 0.56;
        const s2 = Math.exp(-Math.pow((diag - sweep + 52) / 8.5, 2)) * 0.22;
        const lum = 0.08 + h * 0.66 + slope + (s1 + s2) * (0.35 + h * 0.72);
        main[(RY0 + j) * N + (RX0 + i)] = pick(P.copper, lum, RX0 + i, RY0 + j, 0.24);
      }
    }

    // 四隅の銅リベット鋲
    for (const [rx, ry] of [[49, 61], [114, 61], [49, 120], [114, 120]]) {
      main[ry * N + rx] = P.copper[9];
      main[ry * N + rx + 1] = P.copper[6];
      main[(ry + 1) * N + rx] = P.copper[6];
      main[(ry + 1) * N + rx + 1] = P.copper[1];
    }

    // 手前左右の真鍮擬宝珠
    beginPart();
    finial(38, 39, 1.05);
    finial(126, 39, 1.05);
    endPart(P.outD, P.outM);

    // 金属光沢がロゼット中央を通り過ぎる時の温かなきらめき
    const g1 = (f - 18 + 48) % 48;
    if (g1 < 12) {
      const r = [0, 2, 4, 6, 7, 5, 4, 3, 2, 1, 0, 0][g1];
      if (r > 0) sparkle(82, 91, r, P.copper[9]);
    }
    const g2 = (f - 34 + 48) % 48;
    if (g2 < 10) {
      const r = [0, 2, 3, 5, 4, 3, 2, 1, 0, 0][g2];
      if (r > 0) sparkle(104, 108, r, P.copper[8]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_hall_cane_stand_hi;
},
function(){
const bioluminescent_tide_bay_hi = (() => {
  // 青白い波が打ち寄せる夜の砂浜　12fps・48コマ（背景・枠付き情景）
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outD: rgb("#080d1a"),
    bevelHi: rgb("#385185"), bevelLo: rgb("#11192e"),
    sky: R("#040712", "#070d21", "#0c1636", "#11224d", "#172f66", "#1f3e7d"),
    rock: R("#050814", "#0c1226", "#16203d"),
    sea: R("#061024", "#091936", "#0d264d", "#123666"),
    sand: R("#0a0f1f", "#11192e", "#18243d", "#20314f", "#193c5c", "#1b557a"),
    glow: R("#0b3e73", "#1065a8", "#1894d6", "#35c0f5", "#76e6ff", "#baf7ff", "#ebffff"),
    moon: R("#8abdf0", "#b8dcff", "#e0f2ff", "#ffffff"),
    star: R("#85a8e0", "#c2dcff", "#f2f8ff")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.4) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 角丸情景カード（占有率 82.9%、端から14px以上の余白）
  const X0 = 14, X1 = 149, Y0 = 17, Y1 = 146;
  const RAD = 9.0;
  function inCard(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const dx = Math.max(X0 + RAD - x, 0, x - (X1 - RAD));
    const dy = Math.max(Y0 + RAD - y, 0, y - (Y1 - RAD));
    return dx * dx + dy * dy <= RAD * RAD;
  }

  const HORIZON = 70;
  const baseBuf = new Uint32Array(N * N);
  const edgeMask = new Uint8Array(N * N); // 1: top/left bevel, 2: bot/right bevel
  const cardMask = new Uint8Array(N * N);
  const noiseA = new Float32Array(N * N);
  const noiseB = new Float32Array(N * N);
  const shoreX = new Float32Array(N);
  const foamX = new Float32Array(N);
  for (let x = X0; x <= X1; x++) {
    const nx = (x - X0) / (X1 - X0);
    shoreX[x] = 109 + (1 - nx) * 20 - Math.sin(nx * Math.PI) * 14.0;
    foamX[x] = hash2(x >> 1, 7) * 0.24;
  }
  const STARS = [
    [24, 29, 0, 2], [38, 39, 11, 1], [51, 27, 23, 2], [68, 43, 35, 1],
    [84, 31, 6, 2], [96, 48, 17, 1], [124, 33, 29, 2], [136, 49, 41, 1],
    [32, 52, 15, 1], [60, 50, 27, 1], [77, 54, 9, 1], [116, 56, 33, 1],
    [45, 34, 19, 1], [91, 26, 38, 1], [132, 26, 4, 1], [140, 39, 21, 1],
    [22, 43, 31, 1], [62, 24, 44, 1]
  ];

  // 外枠・夜空・岬・三日月・ノイズを初期化時にキャッシュ
  for (let y = Y0 - 2; y <= Y1 + 2; y++) {
    for (let x = X0 - 2; x <= X1 + 2; x++) {
      const i = y * N + x;
      if (!inCard(x, y)) {
        if (inCard(x - 1, y) || inCard(x + 1, y) || inCard(x, y - 1) || inCard(x, y + 1) ||
            inCard(x - 2, y) || inCard(x + 2, y) || inCard(x, y - 2) || inCard(x, y + 2)) {
          baseBuf[i] = P.outD;
        }
        continue;
      }
      cardMask[i] = 1;
      noiseA[i] = hash2(x, y);
      noiseB[i] = hash2(x * 3, y * 5);
      if (!inCard(x, y - 1) || !inCard(x - 1, y)) edgeMask[i] = 1;
      else if (!inCard(x, y + 1) || !inCard(x + 1, y)) edgeMask[i] = 2;

      if (y < HORIZON) {
        const t = (y - Y0) / (HORIZON - Y0);
        let skyVal = Math.pow(t, 1.35) * 0.92;
        // 月の淡い夜空ハロー
        const md = Math.hypot(x - 111, y - 38);
        if (md < 30) skyVal += (1 - md / 30) * 0.22;
        let col = pick(P.sky, skyVal, x, y, 0.55);
        // 左右の遠い岬シルエット
        const leftRidge = HORIZON - Math.max(0, 17 - (x - X0) * 0.34 - Math.sin(x * 0.16) * 2.4 - Math.sin(x * 0.42) * 0.9);
        const rightRidge = HORIZON - Math.max(0, 14 - (X1 - x) * 0.30 - Math.cos(x * 0.19) * 2.0 - Math.sin(x * 0.38) * 0.8);
        const ridgeY = Math.min(leftRidge, rightRidge);
        if (y >= ridgeY) {
          col = (y - ridgeY < 2.2) ? P.rock[2] : (y - ridgeY < 5.0 ? P.rock[1] : P.rock[0]);
        }
        baseBuf[i] = col;
      }
    }
  }
  // 三日月
  const mcx = 111, mcy = 38;
  for (let dy = -12; dy <= 12; dy++) {
    for (let dx = -12; dx <= 12; dx++) {
      const d1 = Math.hypot(dx, dy);
      const d2 = Math.hypot(dx - 5.2, dy + 2.2);
      if (d1 <= 11.2 && d2 > 9.4) {
        const lum = clamp(0.82 - dx * 0.03 - Math.abs(dy) * 0.025 + (d2 < 10.6 ? -0.18 : 0), 0, 1);
        baseBuf[(mcy + dy) * N + (mcx + dx)] = pick(P.moon, lum, mcx + dx, mcy + dy, 0.2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.set(baseBuf);

    const w1 = Math.sin(ph);
    const w2 = Math.sin(ph - 1.9);
    const g1 = 0.62 + 0.38 * Math.cos(ph - 0.5);
    const g2 = 0.52 + 0.38 * Math.cos(ph - 2.3);

    // 瞬く星空
    for (const [sx, sy, off, sz] of STARS) {
      const t = (f + off) % 48;
      const bright = t < 8;
      main[sy * N + sx] = bright ? P.star[2] : ((t % 6 < 3) ? P.star[1] : P.star[0]);
      if (sz === 2 && bright) {
        const arm = (t >= 2 && t <= 5) ? 2 : 1;
        for (let k = 1; k <= arm; k++) {
          main[sy * N + sx - k] = P.star[1];
          main[sy * N + sx + k] = P.star[1];
          main[(sy - k) * N + sx] = P.star[1];
          main[(sy + k) * N + sx] = P.star[1];
        }
      }
    }

    // 海面・発光する青い波・濡れた砂浜（xごとの波線を事前算出して高速化）
    const c1Arr = new Float32Array(N);
    const c2Arr = new Float32Array(N);
    const c3Arr = new Float32Array(N);
    const w1Off = w1 * 9.5 - 7.0;
    const w2Off = w2 * 7.2 - 23.0;
    const w3Off = Math.sin(ph - 3.6) * 4.5 - 35.0;
    for (let x = X0; x <= X1; x++) {
      const bs = shoreX[x];
      c1Arr[x] = bs + w1Off + Math.sin(x * 0.14 + ph) * 2.6 + Math.sin(x * 0.31 - ph) * 1.1;
      c2Arr[x] = bs + w2Off + Math.sin(x * 0.16 - ph + 1.2) * 2.2 + Math.cos(x * 0.35 + ph) * 0.9;
      c3Arr[x] = bs + w3Off + Math.sin(x * 0.18 + ph) * 1.5;
    }
    const fShift = (f >> 2) * 3;
    const fTw = f >> 2;
    const sandR = P.sand, glowR = P.glow, seaR = P.sea;
    for (let y = HORIZON; y <= Y1; y++) {
      const row = y * N;
      const ot = (y - HORIZON) / 36;
      const mw = 4.0 + (y - HORIZON) * 0.44;
      const mShift = Math.sin(y * 0.26 + ph) * 3.2;
      const dtBase = clamp(1 - (y - 104) / 48, 0, 1) * 0.52;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (!cardMask[i]) continue;
        const c1 = c1Arr[x], c2 = c2Arr[x], c3 = c3Arr[x];
        let col;
        if (y > c1 + 2.6) {
          const sd = y - c1;
          if (sd < 12.5 && g1 > 0.35) {
            const rf = 1 - sd / 13.0;
            col = pick(sandR, 0.36 + g1 * rf * rf * 0.62, x, y, 0.50);
          } else {
            col = pick(sandR, dtBase + (noiseA[i] - 0.5) * 0.08, x, y, 0.42);
          }
          if (sd > 2.5 && sd < 24.0) {
            const p = noiseB[i];
            if (p > 0.985 || (p > 0.968 && sd < 10.0)) {
              const tw = (x + y + fTw) % 3;
              col = tw === 0 ? glowR[5] : tw === 1 ? glowR[3] : glowR[1];
            }
          }
        } else if (y >= c1 - 2.6) {
          const d = y > c1 ? y - c1 : c1 - y;
          const fm = foamX[x];
          col = pick(glowR, d < 1.15 ? (0.72 + g1 * 0.28 + fm * 0.6) : (0.40 + g1 * 0.34 - d * 0.10 + fm), x, y, 0.24);
        } else if (y > c2 + 2.2) {
          const d1 = c1 - y;
          const rip = Math.sin(y * 0.36 - ph + x * 0.07) * 0.16;
          if (d1 < 5.5) col = pick(glowR, 0.32 + g1 * 0.24 - d1 * 0.04 + rip, x, y, 0.32);
          else if (d1 < 11.5) col = pick(glowR, 0.18 + rip * 0.7, x, y, 0.40);
          else col = pick(seaR, 0.72 + rip, x, y, 0.36);
        } else if (y >= c2 - 2.2) {
          const d = y > c2 ? y - c2 : c2 - y;
          col = pick(glowR, (d < 0.9 ? 0.62 : 0.34) + g2 * 0.28, x, y, 0.28);
        } else {
          const rip = Math.sin(y * 0.45 - ph * 2.0 + Math.sin(x * 0.06) * 2.0);
          if (Math.abs(y - c3) < 1.1 && x > 36 && x < 126) {
            col = glowR[1];
          } else {
            col = pick(seaR, clamp(ot * 0.78 + (rip > 0.72 ? 0.24 : 0), 0, 1), x, y, 0.40);
          }
          const md = Math.abs(x - mcx + mShift);
          if (md < mw) {
            const p = ((x >> 1) * 73 + (y + fShift) * 37) & 31;
            if (p > 24 && rip > -0.2) col = md < mw * 0.45 ? P.moon[1] : glowR[3];
            else if (p > 20) col = glowR[1];
          }
        }
        const m = edgeMask[i];
        main[i] = m === 1 ? P.bevelHi : m === 2 ? P.bevelLo : col;
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bioluminescent_tide_bay_hi;
},
function(){
const spine_sacrum_tailbone_hi = (() => {
  // 美しい曲線の尾てい骨　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outD: rgb("#231b30"), outL: rgb("#423859"),
    W: rgb("#ffffff"), pearl: rgb("#fff4d9"),
    bone: R("#4c4966", "#646180", "#7e7c9c", "#9997b5", "#b5b3cc", "#cfcde0", "#e3e1ed", "#f0edf2", "#f9f6f5", "#fffdf9"),
    pore: R("#241e36", "#38304f", "#524a6e")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.25) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function beginPart() { cur = temp; bx0 = by0 = N; bx1 = by1 = 0; }
  function endPart(edgeD, edgeL) {
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = temp[i - N] ? edgeD : edgeL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function sparkle(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    beginPart();
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
      px(cx, cy + i, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
    }
    endPart(P.outD, P.outL);
  }

  const CX = 82;
  const coccyxDefs = [
    { y: 111, rx: 14.8, ry: 6.0 },
    { y: 123, rx: 10.6, ry: 5.2 },
    { y: 134, rx: 7.4, ry: 4.5 },
    { y: 143, rx: 4.6, ry: 4.0 }
  ];
  const foramina = [
    [47, 19.8, 5.6, 4.9],
    [64, 16.0, 5.0, 4.3],
    [80, 12.2, 4.2, 3.6],
    [95, 8.8, 3.3, 2.8]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const swayTop = Math.sin(ph) * 2.0;
    const sheenY = 18 + (f / 48) * 134;
    main.fill(0);

    // 4節の小さな尾骨パーツ（下から重ねて滑らかに揺れ動く）
    for (let i = coccyxDefs.length - 1; i >= 0; i--) {
      const seg = coccyxDefs[i];
      const dx = Math.sin(ph - i * 0.45) * (1.8 + i * 1.15);
      const dy = Math.cos(ph - i * 0.35) * 0.8;
      beginPart();
      oval(CX + dx, seg.y + dy, seg.rx, seg.ry, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const groove = Math.exp(-Math.pow(u * 3.1, 2)) * 0.14;
        const sheen = Math.exp(-Math.pow((seg.y - sheenY) / 10.0, 2)) * 0.22;
        const tex = (hash2(x, y) - 0.5) * 0.04;
        return pick(P.bone, 0.18 + 0.62 * z - 0.22 * u - 0.24 * v - groove + sheen + tex, x, y, 0.22);
      });
      // 関節上縁の艶ハイライト
      px(Math.round(CX + dx - 1), Math.round(seg.y + dy - seg.ry + 1.5), P.W);
      px(Math.round(CX + dx), Math.round(seg.y + dy - seg.ry + 1.5), P.bone[9]);
      endPart(P.outD, P.outL);
    }

    // 仙骨本体（優美な翼と逆三角形シルエット・中央溝）
    beginPart();
    // 上部の左右の関節突起（上関節突起）
    for (const side of [-1, 1]) {
      oval(CX + swayTop + side * 18.8, 22.5, 8.2, 8.8, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const sheen = Math.exp(-Math.pow((y - sheenY) / 11.0, 2)) * 0.18;
        return pick(P.bone, 0.22 + 0.62 * z - 0.24 * u - 0.22 * v + sheen, x, y, 0.22);
      });
      // 関節面の小さなくぼみ
      oval(CX + swayTop + side * 18.8, 22.5, 3.2, 3.5, (x, y, u, v) => pick(P.bone, 0.34 - v * 0.16, x, y, 0.18));
    }

    // 中央の上面楕円（S1椎体）
    oval(CX + swayTop, 25.5, 15.2, 7.6, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const disc = Math.hypot(u, v) < 0.68 ? -0.10 : 0.08;
      return pick(P.bone, 0.38 + 0.50 * z - 0.24 * v - 0.16 * u + disc, x, y, 0.24);
    });

    // 仙骨本体（翼〜逆三角形 y: 27..108）
    for (let y = 27; y <= 108; y++) {
      const t = (y - 27) / 81;
      const shift = swayTop * (1 - t * 0.58) + Math.sin(ph - 0.28) * t * 1.45;
      let hw = 49.5 * Math.pow(1 - t, 0.72) + 5.0 * (1 - t);
      if (t < 0.24) {
        hw = 38.0 + 14.0 * Math.sin((t / 0.24) * Math.PI * 0.78);
      } else {
        hw -= Math.abs(Math.sin(t * Math.PI * 4.0)) * 2.1;
      }
      const cx = CX + shift;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.92));
        // 中央の正中隆線＆両側の美しい彫りの深い溝
        const crest = Math.exp(-Math.pow(u * 4.4, 2)) * 0.22;
        const groove = Math.exp(-Math.pow((Math.abs(u) - 0.42) * 5.0, 2)) * -0.24;
        const wingScoop = (Math.abs(u) > 0.62 && t < 0.42) ? -0.08 * (1 - t / 0.42) : 0;
        // 横線（椎骨の融合稜線）
        let seam = 0;
        for (const st of [0.23, 0.46, 0.68, 0.86]) {
          const ds = t - st;
          if (Math.abs(ds) < 0.032) {
            seam = (ds < 0 ? -0.15 : 0.11) * (1 - Math.abs(u) * 0.58);
          }
        }
        // 微細な骨質ポーラス感とパール光沢の帯
        const tex = (hash2(x, y) - 0.5) * 0.045;
        const sheen = Math.exp(-Math.pow((y - sheenY) / 11.5, 2)) * 0.22;
        const lum = 0.24 + 0.55 * z - 0.22 * u - 0.10 * t + crest + groove + wingScoop + seam + tex + sheen;
        px(x, y, pick(P.bone, lum, x, y, 0.26));
      }
    }

    // 4対の仙骨孔（陰影のくぼみ＋縁のハイライト）
    for (let i = 0; i < foramina.length; i++) {
      const [hy, dx, rx, ry] = foramina[i];
      const t = (hy - 27) / 81;
      const shift = swayTop * (1 - t * 0.58) + Math.sin(ph - 0.28) * t * 1.45;
      for (const side of [-1, 1]) {
        const hx = CX + shift + side * dx;
        // 周囲のゆるやかな窪みリップ
        oval(hx, hy, rx + 2.0, ry + 1.8, (x, y, u, v) => {
          return pick(P.bone, 0.42 + v * 0.24 - side * u * 0.12, x, y, 0.2);
        });
        // 孔の内部（濃い紫紺の奥影）
        oval(hx, hy, rx, ry, (x, y, u, v) => {
          return pick(P.pore, clamp(0.2 + v * 0.45 + (side * u) * 0.15, 0, 1), x, y, 0.15);
        });
        // 孔の下縁に当たる明るい光
        for (let k = -2; k <= 2; k++) {
          px(Math.round(hx + k), Math.round(hy + ry + 1.0), Math.abs(k) < 2 ? P.bone[9] : P.bone[7]);
        }
      }
    }

    // 正中隆線の繊細なパールハイライト
    for (let y = 31; y <= 102; y += 2) {
      const t = (y - 27) / 81;
      const shift = swayTop * (1 - t * 0.58) + Math.sin(ph - 0.28) * t * 1.45;
      px(Math.round(CX + shift - 1), y, P.W);
      px(Math.round(CX + shift), y, P.bone[9]);
    }
    // 左翼の上肩ハイライト
    oval(CX + swayTop - 32, 37, 8, 2.5, (x, y, u, v) => v < 0 ? P.W : P.bone[8]);
    endPart(P.outD, P.outL);

    // 淡いパールのきらめき
    const t1 = (f + 6) % 48;
    if (t1 < 11) {
      const r = [0, 2, 4, 6, 5, 3, 2, 1, 0, 0, 0][t1];
      if (r > 0) sparkle(30 + swayTop, 30, r, P.pearl);
    }
    const t2 = (f + 30) % 48;
    if (t2 < 9) {
      const r = [0, 2, 4, 5, 3, 2, 1, 0, 0][t2];
      if (r > 0) sparkle(100, 76, r, P.bone[9]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spine_sacrum_tailbone_hi;
}
]);
