window.pixelBatch("7401-hi",[
function(){
const harbor_floating_crane_hi = (() => {
  // 大きな鉄腕がそびえる起重機船 12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  function pick(ramp, v, x, y) {
    const d = bayer[y & 3][x & 3] / 16;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.42), 0, ramp.length - 1)];
  }

  const R = {
    hull: [hex("#252d36"), hex("#3a4552"), hex("#536273"), hex("#718296"), hex("#95a6ba"), hex("#bcc9d9")],
    rust: [hex("#4d1c16"), hex("#7a2c20"), hex("#aa3f2b"), hex("#d15c3e")],
    crane: [hex("#4f1014"), hex("#7d1a20"), hex("#ad272c"), hex("#d93c3c"), hex("#f26157"), hex("#ff9687")],
    cabin: [hex("#7a8899"), hex("#a4b2c2"), hex("#ccd6e0"), hex("#e9eff5"), hex("#fbfdff")],
    glass: [hex("#132b47"), hex("#1f4770"), hex("#346da0"), hex("#63a3d1"), hex("#b5e2fa")],
    iron: [hex("#1a1e24"), hex("#2e3540"), hex("#475161"), hex("#6a768a"), hex("#94a2b5")],
    sea: [hex("#0c2b59"), hex("#13427d"), hex("#1e5ea6"), hex("#2e80c9"), hex("#54a8e6"), hex("#94d2f7"), hex("#ebf7ff")],
    outD: hex("#121720"),
    outS: hex("#0e2545")
  };

  // Pre-build ship & crane static sprite (without wave and swinging hook!)
  const shipBuf = new Uint32Array(size * size);
  const shipOcc = new Uint8Array(size * size);
  function setS(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= size - 4 || y >= size - 4) return;
    const i = y * size + x;
    shipBuf[i] = c;
    shipOcc[i] = 1;
  }

  function drawLineThick(x0, y0, x1, y1, r, ramp, vBase) {
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const shade = vBase - (dx + dy) / (r * 3.5);
          setS(x, y, pick(ramp, clamp(shade, 0, 1), x, y));
        }
      }
    }
  }

  // 1) Steel wheelhouse cabin (left-mid deck)
  for (let y = 78; y <= 104; y++) {
    const hw = y < 85 ? 14 : 16;
    for (let x = 44 - hw; x <= 44 + hw; x++) {
      const dx = (x - 44) / hw;
      let v = 0.68 - dx * 0.24 + (snoise(x * 0.28, y * 0.28) - 0.5) * 0.1;
      if (y === 85) v = 0.25;
      if (y >= 88 && y <= 95 && x >= 34 && x <= 53 && ((x - 34) % 7 < 5)) {
        // Cabin bridge windows with reflection
        const gv = (y < 91 && ((x - 34) % 7 < 2)) ? 0.85 : 0.24 + (y - 88) * 0.06;
        setS(x, y, pick(R.glass, gv, x, y));
        continue;
      }
      setS(x, y, pick(R.cabin, clamp(v, 0, 1), x, y));
    }
  }
  // Cabin red roof cap & radar mast
  for (let x = 28; x <= 60; x++) {
    setS(x, 77, pick(R.crane, 0.64 - (x - 28) * 0.01, x, 77));
    setS(x, 78, R.crane[1]);
  }
  // Mast & warning lamp
  drawLineThick(40, 62, 40, 77, 1.3, R.iron, 0.62);
  drawLineThick(34, 67, 46, 67, 0.9, R.iron, 0.7);
  setS(40, 61, R.crane[4]); setS(41, 61, R.crane[5]);
  // Exhaust funnel behind cabin
  for (let y = 78; y <= 98; y++) {
    for (let x = 61; x <= 67; x++) {
      const u = (x - 64) / 3;
      setS(x, y, pick(y < 83 ? R.crane : R.hull, 0.56 - u * 0.28, x, y));
    }
  }
  // Deck winch housing
  for (let y = 96; y <= 105; y++) {
    for (let x = 70; x <= 86; x++) {
      setS(x, y, pick(R.iron, 0.45 - (y - 96) * 0.03 + ((x % 5 === 0) ? -0.15 : 0), x, y));
    }
  }

  // 2) Backstay support steel cables (taut dark cables behind red crane)
  drawLineThick(48, 102, 114, 34, 0.85, R.iron, 0.35);
  drawLineThick(56, 102, 114, 34, 0.85, R.iron, 0.48);
  drawLineThick(72, 102, 114, 34, 0.85, R.iron, 0.38);

  // 3) Tall crimson-red A-frame lattice truss crane boom!
  // Rear chord & front chord forming dramatic angled boom
  const bL0 = [66, 106], bR0 = [96, 106], tipL = [111, 34], tipR = [120, 36];
  // Cross-bracing lattice struts (open sky triangles!)
  const bays = 6;
  for (let i = 0; i < bays; i++) {
    const t0 = i / bays, t1 = (i + 1) / bays;
    const lx0 = bL0[0] + (tipL[0] - bL0[0]) * t0;
    const ly0 = bL0[1] + (tipL[1] - bL0[1]) * t0;
    const rx0 = bR0[0] + (tipR[0] - bR0[0]) * t0;
    const ry0 = bR0[1] + (tipR[1] - bR0[1]) * t0;
    const lx1 = bL0[0] + (tipL[0] - bL0[0]) * t1;
    const ly1 = bL0[1] + (tipL[1] - bL0[1]) * t1;
    const rx1 = bR0[0] + (tipR[0] - bR0[0]) * t1;
    const ry1 = bR0[1] + (tipR[1] - bR0[1]) * t1;
    // Horizontal cross member
    drawLineThick(lx0, ly0, rx0, ry0, 1.5, R.crane, 0.46);
    // Zig-zag diagonal truss brace
    if (i % 2 === 0) {
      drawLineThick(lx0, ly0, rx1, ry1, 1.4, R.crane, 0.56);
    } else {
      drawLineThick(rx0, ry0, lx1, ly1, 1.4, R.crane, 0.40);
    }
  }
  // Main heavy red outer chords drawn over bracing joints
  drawLineThick(bL0[0], bL0[1], tipL[0], tipL[1], 2.9, R.crane, 0.66);
  drawLineThick(bR0[0], bR0[1], tipR[0], tipR[1], 2.9, R.crane, 0.44);
  // Dark rivet gussets along main chord joints
  for (let i = 0; i <= bays; i++) {
    const t = i / bays;
    setS(Math.round(bL0[0] + (tipL[0] - bL0[0]) * t), Math.round(bL0[1] + (tipL[1] - bL0[1]) * t), R.crane[0]);
    setS(Math.round(bR0[0] + (tipR[0] - bR0[0]) * t), Math.round(bR0[1] + (tipR[1] - bR0[1]) * t), R.crane[0]);
  }
  // Top apex steel sheave pulley housing
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 8; dx++) {
      const d = Math.hypot(dx - 1, dy);
      if (d > 6.5) continue;
      setS(115 + dx, 34 + dy, pick(R.iron, 0.56 - dx * 0.04 - dy * 0.05 + (d < 2.2 ? -0.3 : 0), 115 + dx, 34 + dy));
    }
  }
  setS(115, 34, R.hull[4]); setS(116, 33, R.hull[5]);

  // 4) Riveted grey steel flat-bottomed barge hull
  for (let y = 104; y <= 126; y++) {
    const t = (y - 104) / 22;
    const xL = Math.round(21 + (t > 0.6 ? (t - 0.6) * 14 : (y < 107 ? -2 : 0)));
    const xR = Math.round(115 - (t > 0.6 ? (t - 0.6) * 12 : (y < 107 ? -2 : 0)));
    for (let x = xL; x <= xR; x++) {
      const dx = (x - 68) / 48;
      const plate = (Math.abs((x - 20) % 14) === 0 || y === 112) ? -0.14 : 0;
      const isRivet = (y === 108 || y === 115) && ((x - 20) % 7 === 3);
      const tex = (snoise(x * 0.25, y * 0.35) - 0.5) * 0.14;
      // Rust-red anti-fouling lower waterline stripe!
      if (y >= 117) {
        let rv = 0.58 - dx * 0.18 - (y - 117) * 0.05 + tex + plate * 0.5;
        setS(x, y, pick(R.rust, clamp(rv, 0, 1), x, y));
        continue;
      }
      // Deck lip overhang highlight
      if (y <= 106) {
        setS(x, y, pick(R.hull, clamp(0.76 - dx * 0.18 + tex, 0, 1), x, y));
        continue;
      }
      let v = 0.54 - dx * 0.18 - (y - 106) * 0.02 + plate + tex;
      if (isRivet) v += 0.22;
      // Portholes on barge hull side
      if (y >= 109 && y <= 114 && (Math.hypot(x - 38, y - 111.5) < 2.6 || Math.hypot(x - 52, y - 111.5) < 2.6)) {
        setS(x, y, R.iron[0]);
        continue;
      }
      // Red hull trim stripe
      if (y === 116) {
        setS(x, y, R.crane[2]);
        continue;
      }
      setS(x, y, pick(R.hull, clamp(v, 0, 1), x, y));
    }
  }
  // Bow & stern deck bollards
  for (const bx of [26, 108]) {
    for (let y = 99; y <= 104; y++) {
      setS(bx, y, R.iron[2]);
      setS(bx + 1, y, R.iron[3]);
      setS(bx + 2, y, R.iron[1]);
    }
  }

  // Selective 1px outline baked onto ship sprite
  const shipSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (shipOcc[i]) { shipSprite[i] = shipBuf[i]; continue; }
      if (shipOcc[i - 1] || shipOcc[i + 1] || shipOcc[i - size] || shipOcc[i + size]) {
        shipSprite[i] = R.outD;
      }
    }
  }

  function putPx(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= size - 4 || y >= size - 4) return;
    data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = (frame % 48) / 48;
    const phase = t * Math.PI * 2;
    const bobY = Math.round(Math.sin(phase) * 2.2);
    const tilt = Math.sin(phase - 0.5) * 0.025;
    const hookSwing = Math.sin(phase - 0.8) * 3.8;
    const hookDrop = Math.sin(phase * 1.0) * 5.2;

    data.fill(0);

    // 1) Blit ship rotated slightly around center (68, 108) + bobY
    const cx = 68, cy = 108;
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    for (let y = 20; y < 135; y++) {
      for (let x = 14; x < 135; x++) {
        const dx = x - cx, dy = y - (cy + bobY);
        const sx = Math.round(cx + dx * cos + dy * sin);
        const sy = Math.round(cy - dx * sin + dy * cos);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = shipSprite[sy * size + sx];
        if (c) data[y * size + x] = c;
      }
    }

    // 2) Hoist cable + heavy iron pulley block + curved crane hook hanging right!
    const ax = Math.round(cx + (120 - cx) * cos - (36 - cy) * sin);
    const ay = Math.round(cy + bobY + (120 - cx) * sin + (36 - cy) * cos);
    const hx = Math.round(ax + 4 + hookSwing);
    const hy = Math.round(78 + bobY + hookDrop);

    // Taut steel cable
    const cableSteps = Math.max(8, hy - ay);
    for (let s = 0; s <= cableSteps; s++) {
      const u = s / cableSteps;
      const px = Math.round(ax + (hx - ax) * u);
      const py = Math.round(ay + (hy - ay) * u);
      putPx(px, py, R.iron[1]);
      putPx(px - 1, py, R.outD);
      putPx(px + 1, py, R.iron[3]);
    }
    // Iron pulley block (sheave housing)
    for (let dy = -6; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const c = (dy === -6 || dy === 5 || dx === -5 || dx === 5) ? R.outD :
                  (Math.abs(dx) <= 2 && Math.abs(dy) <= 3 ? R.crane[2] : R.iron[3 - (dx > 0 ? 1 : 0)]);
        putPx(hx + dx, hy + dy, c);
      }
    }
    // Curved heavy steel J-hook
    for (let a = -Math.PI * 0.5; a <= Math.PI * 1.15; a += 0.14) {
      const px = Math.round(hx + Math.cos(a) * 6.2);
      const py = Math.round(hy + 12 + Math.sin(a) * 6.2);
      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          putPx(px + ox, py + oy, (ox === -1 && oy === -1) ? R.hull[4] : R.iron[1]);
        }
      }
    }
    // Crisp hook outline rim
    putPx(hx - 1, hy + 6, R.hull[5]);

    // 3) Rolling layered cobalt/cerulean harbor wave ribbon & sea foam crests!
    for (let x = 16; x <= 147; x++) {
      const edgeT = Math.min(x - 16, 147 - x) / 14;
      const taper = clamp(edgeT, 0, 1);
      const w1 = Math.sin((x - 16) * 0.14 - phase) * 3.8 * taper;
      const w2 = Math.sin((x - 16) * 0.08 + phase * 0.0) * 1.5 * taper;
      const topY = Math.round(121 + w1 + w2);
      const botY = Math.round(138 - (1 - taper) * 6);
      for (let y = topY; y <= botY; y++) {
        const depth = (y - topY) / Math.max(1, botY - topY);
        if (y === topY) {
          putPx(x, y, R.outS);
          continue;
        }
        if (y === botY) {
          putPx(x, y, R.outS);
          continue;
        }
        // Bright curling foam crests near top edge
        const crestWave = Math.sin((x - 16) * 0.14 - phase + 0.4);
        if (depth < 0.24 && crestWave > 0.15) {
          putPx(x, y, depth < 0.13 ? R.sea[6] : R.sea[5]);
          continue;
        }
        // Mid-wave rolling sheen ripples
        const rip = Math.sin((x - 16) * 0.22 - phase * 2 + y * 0.45);
        let v = 0.72 - depth * 0.56 + rip * 0.12;
        if (depth < 0.18) v += 0.14;
        putPx(x, y, pick(R.sea, clamp(v, 0, 1), x, y));
      }
    }
    // Tiny white sea spray flecks bouncing near the bow & stern
    for (let k = 0; k < 3; k++) {
      const sp = (t * 2 + k * 0.33) % 1;
      const sx = 24 + k * 42 + Math.round(Math.sin(sp * Math.PI * 2) * 3);
      const sy = Math.round(118 - Math.sin(sp * Math.PI) * 5);
      if (sp > 0.15 && sp < 0.85) {
        putPx(sx, sy, R.sea[6]);
        putPx(sx + 1, sy, R.sea[5]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return harbor_floating_crane_hi;
},
function(){
const cobalt_lightning_lance_hi = (() => {
  // 一直線に貫く蒼銀の雷槍閃光 12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const R = {
    edge: hex("#0d2870"),
    deep: hex("#1747b0"),
    cobalt: hex("#266fe8"),
    azure: hex("#49a3ff"),
    cyan: hex("#8fd8ff"),
    ice: hex("#cef0ff"),
    white: hex("#f7fdff")
  };

  function drawDisc(cx, cy, r, col) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      const y = (cy + dy) | 0;
      if (y < 6 || y >= size - 6) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const x = (cx + dx) | 0;
        if (x < 6 || x >= size - 6) continue;
        data[y * size + x] = col;
      }
    }
  }

  function drawBeamSeg(x0, y0, x1, y1, rOuter, rMid, rCore) {
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      drawDisc(x, y, rOuter, R.cobalt);
    }
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      drawDisc(x, y, rMid, R.azure);
    }
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      drawDisc(x, y, rCore, R.white);
    }
  }

  function drawFork(x0, y0, angle, len, seed, colA, colB) {
    let cx = x0, cy = y0, ang = angle;
    const segs = 5;
    for (let i = 0; i < segs; i++) {
      const sl = (len / segs) * (0.75 + hash2(seed, i) * 0.5);
      ang += (hash2(seed + 19, i) - 0.5) * 1.1;
      const nx = cx + Math.cos(ang) * sl;
      const ny = cy + Math.sin(ang) * sl;
      const steps = Math.max(3, Math.ceil(Math.hypot(nx - cx, ny - cy) * 1.5));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const px = Math.round(cx + (nx - cx) * u);
        const py = Math.round(cy + (ny - cy) * u);
        if (px < 8 || py < 8 || px >= size - 8 || py >= size - 8) continue;
        const thick = i < 2 ? 1.5 : 0.9;
        drawDisc(px, py, thick, colA);
        data[py * size + px] = colB;
      }
      cx = nx; cy = ny;
    }
  }

  // Elliptical electric ring spiraling around the horizontal lance shaft
  function drawRing(rxCenter, radiusX, radiusY, phaseShift, frontHalf, step) {
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      const sinA = Math.sin(a);
      if (frontHalf && sinA < 0) continue;
      if (!frontHalf && sinA >= 0) continue;
      const jitter = Math.sin(a * 6 + step * 1.4 + phaseShift) * 1.6;
      const px = Math.round(rxCenter + Math.cos(a) * radiusX + jitter * 0.6);
      const py = Math.round(82 + sinA * radiusY + jitter);
      if (px < 10 || py < 12 || px >= size - 10 || py >= size - 12) continue;
      const col = Math.sin(a * 3 + phaseShift) > 0.2 ? R.cyan : R.azure;
      drawDisc(px, py, frontHalf ? 1.3 : 1.0, col);
      if (frontHalf && Math.abs(sinA) > 0.65) {
        data[py * size + px] = R.white;
      }
    }
  }

  // Temporary mask to paint crisp dark cobalt outline strictly around plasma silhouette
  const occ = new Uint8Array(size * size);

  return function(frame = 0) {
    const f = frame % 48;
    const t = f / 48;
    const step = Math.floor(f / 2); // crisp 6-12Hz energetic electrical crackle
    const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
    data.fill(0);

    // 1) Back halves of thin looping electric rings around shaft
    const ringCount = 3;
    for (let ri = 0; ri < ringCount; ri++) {
      const u = ((t * 1.5 + ri / ringCount) % 1);
      const rxCenter = 36 + u * 84;
      const rx = 4.2 + Math.sin(u * Math.PI) * 2.5;
      const ry = 16 + Math.sin(u * Math.PI) * 9;
      drawRing(rxCenter, rx, ry, ri * 2.1, false, step);
    }

    // 2) Main horizontal zigzag cobalt-silver lightning lance path (left -> right)
    const nodes = 10;
    const pts = [];
    for (let i = 0; i <= nodes; i++) {
      const u = i / nodes;
      const x = 18 + u * 114;
      const env = Math.sin(u * Math.PI);
      const zig = (i % 2 === 0 ? -1 : 1) * (4.2 + 3.2 * hash2(i, step)) * (0.28 + 0.72 * env);
      const drift = Math.sin(u * Math.PI * 2.8 - t * Math.PI * 4) * 2.2 * env;
      pts.push([x, 82 + zig + drift]);
    }

    // Outer plasma glow sheath first
    for (let i = 0; i < nodes; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const u = i / nodes;
      const wScale = 0.68 + 0.65 * Math.pow(u, 0.7) + pulse * 0.14;
      drawDisc(x0, y0, 7.2 * wScale, R.deep);
      const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let s = 0; s <= steps; s++) {
        const su = s / steps;
        drawDisc(x0 + (x1 - x0) * su, y0 + (y1 - y0) * su, 7.0 * wScale, R.deep);
      }
    }

    // Mid-cobalt plasma wave ribbons intertwining around core
    for (let w = 0; w < 2; w++) {
      for (let s = 0; s <= 70; s++) {
        const u = s / 70;
        const px = 20 + u * 114;
        const env = Math.sin(u * Math.PI * 0.96);
        const wy = 82 + Math.sin(u * Math.PI * 5.2 - t * Math.PI * 6 + w * Math.PI) * (9.5 + pulse * 3) * env;
        drawDisc(px, wy, 2.8, R.cobalt);
        drawDisc(px, wy, 1.4, w === 0 ? R.cyan : R.ice);
      }
    }

    // Sharp blazing lance main beam body
    for (let i = 0; i < nodes; i++) {
      const u = i / nodes;
      const sc = 0.72 + 0.52 * u + pulse * 0.1;
      drawBeamSeg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 5.6 * sc, 3.6 * sc, 1.9 * sc);
    }

    // Secondary jagged arc forks snapping off the beam
    for (let k = 0; k < 5; k++) {
      const ni = 1 + Math.floor(hash2(step, k + 7) * (nodes - 2));
      const [fx, fy] = pts[ni];
      const ang = (k % 2 === 0 ? -1 : 1) * (0.65 + hash2(k, step + 3) * 1.1) - 0.15;
      const len = 14 + hash2(step + 5, k) * 14;
      drawFork(fx, fy, ang, len, step * 11 + k * 7, R.cobalt, R.ice);
    }

    // 3) Dazzling starburst spearhead eruption at right tip!
    const tx = 131, ty = 82 + Math.sin(t * Math.PI * 4) * 1.5;
    const tipR = 11 + pulse * 3.5;
    drawDisc(tx, ty, tipR, R.cobalt);
    drawDisc(tx, ty, tipR * 0.75, R.azure);
    drawDisc(tx, ty, tipR * 0.52, R.cyan);
    drawDisc(tx, ty, tipR * 0.34, R.white);

    // Sharp radiating spear rays forward/diagonally
    const rays = [
      [0, 15 + pulse * 4],
      [-0.48, 13 + pulse * 3], [0.48, 13 + pulse * 3],
      [-1.08, 15], [1.08, 15],
      [-2.35, 11], [2.35, 11]
    ];
    for (let i = 0; i < rays.length; i++) {
      const [ang, len] = rays[i];
      const x1 = tx + Math.cos(ang) * len;
      const y1 = ty + Math.sin(ang) * len;
      drawBeamSeg(tx, ty, x1, y1, 2.2, 1.3, 0.8);
    }

    // Tail start orb flare on left
    drawDisc(22, 82, 7.5 + pulse * 1.5, R.cobalt);
    drawDisc(22, 82, 4.8, R.cyan);
    drawDisc(22, 82, 2.8, R.white);

    // 4) Front halves of thin looping electric rings overlapping lance
    for (let ri = 0; ri < ringCount; ri++) {
      const u = ((t * 1.5 + ri / ringCount) % 1);
      const rxCenter = 36 + u * 84;
      const rx = 4.2 + Math.sin(u * Math.PI) * 2.5;
      const ry = 16 + Math.sin(u * Math.PI) * 9;
      drawRing(rxCenter, rx, ry, ri * 2.1, true, step);
    }

    // 5) Crisp flying spark droplets bursting off tip & beam (safely inside margin!)
    for (let i = 0; i < 12; i++) {
      const p = (t * 2.0 + hash2(i, 41)) % 1;
      const ang = (i / 12) * Math.PI * 2 + hash2(i, 12) * 0.4;
      const baseX = i < 7 ? tx : (44 + i * 11);
      const baseY = 82;
      const dist = 10 + p * (i < 7 ? 15 : 19);
      const sx = Math.round(clamp(baseX + Math.cos(ang) * dist, 15, size - 15));
      const sy = Math.round(clamp(baseY + Math.sin(ang) * dist, 42, 122));
      drawDisc(sx, sy, p < 0.5 ? 1.5 : 0.9, p < 0.35 ? R.white : (p < 0.7 ? R.cyan : R.azure));
    }

    // Crisp dark cobalt 1px pixel outline around energy silhouette for crisp hi-bit punch
    occ.fill(0);
    for (let i = 0; i < size * size; i++) if (data[i]) occ[i] = 1;
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = R.edge;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cobalt_lightning_lance_hi;
},
function(){
const lantern_mountain_stairs_hi = (() => {
  // 石段に灯籠が連なる夕暮れの参道 12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  function pick(ramp, v, x, y) {
    const d = bayer[y & 3][x & 3] / 16;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.44), 0, ramp.length - 1)];
  }
  function blendRGB(c1, c2, a) {
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    const r = (r1 + (r2 - r1) * a) | 0;
    const g = (g1 + (g2 - g1) * a) | 0;
    const b = (b1 + (b2 - b1) * a) | 0;
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const R = {
    sky: [hex("#161529"), hex("#221f3d"), hex("#322b52"), hex("#4a3661"), hex("#69446e"), hex("#8c5674")],
    cedar: [hex("#0d1c1d"), hex("#142b29"), hex("#1e3d35"), hex("#295041"), hex("#38644f")],
    bark: [hex("#12171e"), hex("#1c242e"), hex("#2a313b"), hex("#39404b")],
    stone: [hex("#1d202b"), hex("#2e3342"), hex("#42495c"), hex("#5a6378"), hex("#768096"), hex("#96a0b5")],
    moss: [hex("#1a2b20"), hex("#27422c"), hex("#385c3a"), hex("#507a49")],
    torii: [hex("#24141d"), hex("#3e1c24"), hex("#5f272c"), hex("#853734")],
    glow: [hex("#6b2f13"), hex("#a84d17"), hex("#e3761e"), hex("#ffa630"), hex("#ffd166"), hex("#fff4bd")],
    star: hex("#fff7d1"),
    frame: hex("#0c1118")
  };

  // Rounded-rectangle dusk vignette bounds (x: 16..147, y: 16..147 => 132x132px = 80.5% occupancy!)
  const vx0 = 16, vy0 = 16, vx1 = 147, vy1 = 147, vr = 26;
  const mask = new Uint8Array(size * size);
  const frameEdge = new Uint8Array(size * size);
  function insideVignette(x, y) {
    const cx = clamp(x, vx0 + vr, vx1 - vr);
    const cy = clamp(y, vy0 + vr, vy1 - vr);
    return Math.hypot(x - cx, y - cy) <= vr;
  }

  // Lantern flame positions (3 symmetrical pairs climbing the mountain stairs!)
  const lanterns = [
    { x: 42, y: 112, s: 1.00 }, { x: 122, y: 112, s: 1.00 },
    { x: 53, y: 89,  s: 0.78 }, { x: 111, y: 89,  s: 0.78 },
    { x: 63, y: 71,  s: 0.58 }, { x: 101, y: 71,  s: 0.58 }
  ];

  const base = new Uint32Array(size * size);
  const stairsFlag = new Uint8Array(size * size);
  const stars = [];
  for (let i = 0; i < 22; i++) {
    const sx = 46 + Math.floor(hash2(i, 11) * 72);
    const sy = 20 + Math.floor(hash2(i, 29) * 32);
    if (insideVignette(sx, sy)) stars.push([sx, sy, hash2(i, 7)]);
  }

  // 1) Precompute static dusk sky, distant mountains, torii gate, dense cedar forest, mossy stairs & lantern silhouettes
  for (let y = vy0; y <= vy1; y++) {
    for (let x = vx0; x <= vx1; x++) {
      if (!insideVignette(x, y)) continue;
      const idx = y * size + x;
      mask[idx] = 1;

      // Twilight sky gradient
      const skyT = clamp((y - vy0) / 52, 0, 1);
      let col = pick(R.sky, skyT * 0.92 + (snoise(x * 0.08, y * 0.14) - 0.5) * 0.12, x, y);

      // Distant misty mountain ridge
      const ridgeY = 50 + Math.sin(x * 0.075 + 1.2) * 5.5 + Math.cos(x * 0.16) * 2.5;
      if (y > ridgeY) col = R.sky[1];

      // Distant shrine torii silhouette at summit of stairs (y=48..66, x=66..98)
      const isToriiTop = (y >= 46 && y <= 49 && x >= 62 && x <= 102 && Math.abs(x - 82) <= 20 - Math.max(0, 47 - y) * 2);
      const isToriiBeam = (y >= 52 && y <= 54 && x >= 66 && x <= 98);
      const isToriiPillar = (y >= 48 && y <= 65 && ((x >= 69 && x <= 72) || (x >= 92 && x <= 95)));
      if (isToriiTop || isToriiBeam || isToriiPillar) {
        const tv = isToriiTop ? 0.65 - (y - 46) * 0.15 : (isToriiBeam ? 0.50 : 0.35 + ((x < 72 || x < 95) ? 0.1 : 0));
        col = pick(R.torii, tv, x, y);
      }

      // Tall mountain cedar trunks & furrowed bark framing both sides
      const trunks = [
        [24, 9], [36, 7], [49, 5], [115, 5], [128, 7], [140, 9]
      ];
      let onTree = false;
      for (const [tx, tw] of trunks) {
        if (Math.abs(x - tx) <= tw && y >= 18) {
          const u = (x - tx) / tw;
          const bark = Math.sin(x * 1.3 + snoise(x * 0.25, y * 0.08) * 3) * 0.22;
          const v = 0.42 - Math.abs(u) * 0.28 + bark + (y < 60 ? -0.1 : 0);
          col = pick(R.bark, clamp(v, 0, 1), x, y);
          onTree = true;
          break;
        }
      }

      // Overhanging dark layered cedar foliage framing upper & outer edges
      const openHalf = clamp(24 + (y - 26) * 0.22, 18, 42);
      const leafEdge = Math.abs(x - 82) > openHalf - Math.sin(y * 0.19) * 5 - snoise(x * 0.22, y * 0.22) * 8;
      if ((leafEdge && y < 108) || (y < 36 && Math.abs(x - 82) > 10 + Math.sin(x * 0.3) * 4)) {
        const n = snoise(x * 0.24, y * 0.24);
        const shade = 0.25 + n * 0.55 - (y < 40 ? 0.12 : 0) + (Math.abs(x - 82) < openHalf + 8 ? 0.16 : 0);
        if (!onTree || n > 0.38) {
          col = pick(R.cedar, clamp(shade, 0, 1), x, y);
        }
      }

      // Stepped mossy forest embankment flanking the staircase
      const stairHalfW = 14 + clamp((y - 60) * 0.58, 0, 50);
      if (y >= 62) {
        if (Math.abs(x - 82) <= stairHalfW + 8) {
          if (Math.abs(x - 82) <= stairHalfW) {
            // Perspective stone staircase slabs!
            // Project y into perspective step index (narrower steps near summit!)
            const pDepth = Math.pow(clamp((y - 60) / 88, 0, 1), 0.72);
            const stepPos = pDepth * 11.5;
            const stepIdx = Math.floor(stepPos);
            const stepFrac = stepPos - stepIdx; // 0 top tread -> 1 front riser
            const n = snoise(x * 0.25, y * 0.35);
            const stoneJoin = Math.abs(((x - 82 + (stepIdx & 1) * 11) % 22)) < 1;
            let sv;
            if (stepFrac < 0.62) {
              // Flat weathered tread surface
              sv = 0.58 - stepFrac * 0.16 + (n - 0.5) * 0.22 - (stoneJoin ? 0.28 : 0);
              if (stepFrac < 0.12) sv += 0.16; // lit worn step lip!
            } else {
              // Shaded vertical riser face
              sv = 0.22 + (n - 0.5) * 0.18 - (stoneJoin ? 0.15 : 0);
            }
            // Perspective edge shadow & creeping moss at outer margins
            const edgeDist = stairHalfW - Math.abs(x - 82);
            if (edgeDist < 6 && n > 0.42) {
              col = pick(R.moss, clamp(0.35 + (n - 0.4) * 0.7 - (stepFrac > 0.62 ? 0.18 : 0), 0, 1), x, y);
            } else {
              col = pick(R.stone, clamp(sv, 0, 1), x, y);
              stairsFlag[idx] = 1;
            }
          } else {
            // Carved stone stair curb walls (balustrades)
            const n = snoise(x * 0.28, y * 0.28);
            const isMoss = n > 0.58;
            col = isMoss
              ? pick(R.moss, 0.38 + (n - 0.5) * 0.4, x, y)
              : pick(R.stone, 0.32 + (n - 0.5) * 0.24 - ((y % 11 === 0) ? 0.18 : 0), x, y);
          }
        } else if (y > 102 && !onTree) {
          // Dark forest mossy ground floor around foreground cedar bases
          const n = snoise(x * 0.24, y * 0.28);
          col = n > 0.52 ? pick(R.moss, 0.22 + (n - 0.5) * 0.4, x, y) : pick(R.cedar, 0.18 + n * 0.25, x, y);
        }
      }

      base[idx] = col;
    }
  }

  // 2) Draw 3 symmetrical pairs of traditional stone lanterns (石灯籠)
  const flameMeta = [];
  for (const l of lanterns) {
    const lx = l.x, ly = l.y, s = l.s;
    const putL = (x, y, c) => {
      x |= 0; y |= 0;
      if (x < vx0 || y < vy0 || x > vx1 || y > vy1) return;
      const i = y * size + x;
      if (mask[i]) { base[i] = c; stairsFlag[i] = 0; }
    };
    // Plinth & pedestal shaft
    const pw = Math.round(7 * s), ph = Math.round(11 * s);
    for (let dy = 0; dy <= ph; dy++) {
      const hw = dy > ph - 3 ? pw : Math.round(pw * 0.55);
      for (let dx = -hw; dx <= hw; dx++) {
        const v = 0.48 - Math.abs(dx) / (hw + 1) * 0.25 + (dy < 3 ? 0.15 : 0);
        putL(lx + dx, ly + Math.round(5 * s) + dy, pick(R.stone, clamp(v, 0, 1), lx + dx, ly + dy));
      }
    }
    // Carved middle tray (chudai)
    const cw = Math.round(8 * s);
    for (let dy = 0; dy <= Math.round(3 * s); dy++) {
      for (let dx = -cw; dx <= cw; dx++) {
        putL(lx + dx, ly + Math.round(3 * s) + dy, pick(R.stone, dy === 0 ? 0.72 : 0.36, lx + dx, ly + dy));
      }
    }
    // Glowing firebox cavity (hibukuro)
    const fw = Math.round(5 * s), fh = Math.round(5 * s);
    for (let dy = -fh; dy <= Math.round(2 * s); dy++) {
      for (let dx = -fw; dx <= fw; dx++) {
        const isPost = Math.abs(dx) >= fw - 1;
        if (isPost) putL(lx + dx, ly + dy, R.stone[1]);
        else {
          putL(lx + dx, ly + dy, R.glow[3]);
          flameMeta.push({ x: lx + dx, y: ly + dy, cx: lx, cy: ly - Math.round(1 * s), s });
        }
      }
    }
    // Curved pyramid stone cap roof (kasa) & finial jewel (hoju)
    const rw = Math.round(11 * s), rh = Math.round(6 * s);
    for (let dy = 0; dy <= rh; dy++) {
      const hw = Math.round((dy / rh) * rw) + 1;
      for (let dx = -hw; dx <= hw; dx++) {
        const v = 0.66 - (dy / rh) * 0.24 - Math.abs(dx) / (hw + 1) * 0.22;
        putL(lx + dx, ly - fh - rh + dy, pick(R.stone, clamp(v, 0, 1), lx + dx, ly + dy));
      }
    }
    // Cute moss dab on cap corner & finial
    putL(lx, ly - fh - rh - 1, R.stone[5]);
    putL(lx, ly - fh - rh - 2, R.stone[3]);
    putL(lx - Math.round(5 * s), ly - fh - 1, R.moss[3]);
  }

  // Dark crisp outer vignette border (1px)
  for (let y = vy0 - 1; y <= vy1 + 1; y++) {
    for (let x = vx0 - 1; x <= vx1 + 1; x++) {
      const i = y * size + x;
      if (mask[i]) {
        if (!mask[i - 1] || !mask[i + 1] || !mask[i - size] || !mask[i + size]) {
          frameEdge[i] = 1;
        }
      }
    }
  }

  // Precompute warm radial light pool pixel list (for super fast frame blending!)
  const poolPixels = [];
  for (let y = vy0; y <= vy1; y++) {
    for (let x = vx0; x <= vx1; x++) {
      const i = y * size + x;
      if (!mask[i] || frameEdge[i]) continue;
      let maxInf = 0;
      for (let li = 0; li < lanterns.length; li++) {
        const l = lanterns[li];
        const rad = 29 * l.s;
        const d = Math.hypot((x - l.x) * 0.85, (y - l.y) * 1.12);
        if (d < rad) {
          const inf = Math.pow(1 - d / rad, 1.8) * (stairsFlag[i] ? 0.56 : 0.34);
          if (inf > maxInf) maxInf = inf;
        }
      }
      if (maxInf > 0.04) poolPixels.push({ i, inf: maxInf });
    }
  }

  // Subtle golden firefly motes drifting across twilight path
  const fireflies = [
    { x0: 74, y0: 98, r: 10, p: 0.0 },
    { x0: 94, y0: 84, r: 8,  p: 0.33 },
    { x0: 62, y0: 122, r: 9, p: 0.66 },
    { x0: 102, y0: 126, r: 7, p: 0.18 },
    { x0: 84, y0: 64, r: 6,  p: 0.52 }
  ];

  return function(frame = 0) {
    const t = (frame % 48) / 48;
    const flick = 0.86 + 0.14 * Math.sin(t * Math.PI * 6) + 0.06 * Math.cos(t * Math.PI * 10);
    data.set(base);

    // 1) Twinkling dusk stars
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, ph] = stars[i];
      const br = Math.sin((t * 2 + ph) * Math.PI * 2);
      if (br > -0.1) data[sy * size + sx] = br > 0.55 ? R.star : R.glow[4];
    }

    // 2) Warm pulsing orange lantern light pools across mossy stone steps & cedar bark
    for (let k = 0; k < poolPixels.length; k++) {
      const p = poolPixels[k];
      const amt = clamp(p.inf * flick, 0, 0.72);
      data[p.i] = blendRGB(base[p.i], R.glow[3], amt);
    }

    // 3) Flickering bright lantern flame cores
    for (let k = 0; k < flameMeta.length; k++) {
      const f = flameMeta[k];
      const sway = Math.sin(t * Math.PI * 6 + f.cx * 0.2) * 0.8 * f.s;
      const d = Math.hypot((f.x - (f.cx + sway)) / (2.5 * f.s), (f.y - f.cy) / (3.2 * f.s));
      const c = d < 0.45 ? R.glow[5] : d < 0.8 ? R.glow[4] : d < 1.1 ? R.glow[3] : R.glow[2];
      data[f.y * size + f.x] = c;
    }

    // 4) Drifting golden firefly motes
    for (let i = 0; i < fireflies.length; i++) {
      const ff = fireflies[i];
      const a = (t + ff.p) * Math.PI * 2;
      const fx = Math.round(ff.x0 + Math.cos(a) * ff.r);
      const fy = Math.round(ff.y0 + Math.sin(a * 2) * (ff.r * 0.45));
      if (fx > vx0 + 2 && fx < vx1 - 2 && fy > vy0 + 2 && fy < vy1 - 2) {
        const blink = Math.sin(a * 2 + i);
        if (blink > -0.25) {
          data[fy * size + fx] = R.glow[5];
          if (blink > 0.45) {
            data[fy * size + fx - 1] = R.glow[3];
            data[fy * size + fx + 1] = R.glow[3];
            data[(fy - 1) * size + fx] = R.glow[3];
            data[(fy + 1) * size + fx] = R.glow[3];
          }
        }
      }
    }

    // 5) Crisp 1px vignette rim
    for (let y = vy0; y <= vy1; y++) {
      const row = y * size;
      for (let x = vx0; x <= vx1; x++) {
        if (frameEdge[row + x]) data[row + x] = R.frame;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lantern_mountain_stairs_hi;
},
function(){
const tatami_low_storage_box_hi = (() => {
  // 畳蓋が開く小上がり収納ベンチ 12fps・24コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  function pick(ramp, v, x, y) {
    const d = bayer[y & 3][x & 3] / 16;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.42), 0, ramp.length - 1)];
  }

  const R = {
    hinoki: [hex("#402514"), hex("#633b20"), hex("#87542e"), hex("#ab6f3e"), hex("#cb8e52"), hex("#e3ae6f"), hex("#f2ca94")],
    hinokiD: [hex("#24150d"), hex("#382114"), hex("#4f301c"), hex("#6b4227"), hex("#875736")],
    tatami: [hex("#2b421c"), hex("#436328"), hex("#5f8534"), hex("#7da645"), hex("#9cc25c"), hex("#bad979")],
    heri: [hex("#162618"), hex("#223a23"), hex("#335232"), hex("#476e43")],
    brass: [hex("#6b4c1b"), hex("#a87b2c"), hex("#e0b24e"), hex("#fae087")],
    outW: hex("#26170e"),
    outG: hex("#1a2b17")
  };

  // Isometric basis vectors matching reference orientation (wide front-left & right-angled chest!)
  // Origin O = center of bottom top-deck plane; u in [-1, 1] -> front-right length axis, v in [-1, 1] -> back-right depth axis
  const ox = 82, oy = 90;
  const Ux = 40, Uy = 13;   // left-to-right width axis
  const Vx = 18, Vy = -20;  // front-to-back depth axis
  const boxH = 34;          // wooden base height

  function proj(u, v, z) {
    return [ox + u * Ux + v * Vx, oy + u * Uy + v * Vy - z];
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  function rasterQuad(p0, p1, p2, p3, shader) {
    // Bilinear scanline fill with crisp pixel coordinates
    const minX = Math.max(4, Math.floor(Math.min(p0[0], p1[0], p2[0], p3[0])));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(p0[0], p1[0], p2[0], p3[0])));
    const minY = Math.max(4, Math.floor(Math.min(p0[1], p1[1], p2[1], p3[1])));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(p0[1], p1[1], p2[1], p3[1])));

    // Inverse parallelogram solve using axes p1-p0 (a) and p3-p0 (b)
    const ax = p1[0] - p0[0], ay = p1[1] - p0[1];
    const bx = p3[0] - p0[0], by = p3[1] - p0[1];
    const det = ax * by - bx * ay;
    if (Math.abs(det) < 1e-4) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - p0[0], dy = y - p0[1];
        const s = (dx * by - bx * dy) / det;
        const t = (ax * dy - dx * ay) / det;
        if (s < -0.005 || s > 1.005 || t < -0.005 || t > 1.005) continue;
        const c = shader(x, y, clamp(s, 0, 1), clamp(t, 0, 1));
        if (c) {
          const i = y * size + x;
          workBuf[i] = c;
          workOcc[i] = 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const tf = (frame % 24) / 24;
    // Smooth hinge lift: closed -> gently rises up -> holds -> softly closes!
    const raw = Math.sin(tf * Math.PI);
    const lift = Math.pow(clamp(raw, 0, 1), 1.05);
    const lidAng = lift * 0.46; // smooth ~26 degrees hinge lift opening!

    workBuf.fill(0);
    workOcc.fill(0);

    // Corner coordinates of base wooden box (z = 0 top rim -> z = -boxH bottom)
    const bFL = proj(-1, -1, -boxH), bFR = proj(1, -1, -boxH), bBR = proj(1, 1, -boxH), bBL = proj(-1, 1, -boxH);
    const tFL = proj(-1, -1, 0),     tFR = proj(1, -1, 0),     tBR = proj(1, 1, 0),     tBL = proj(-1, 1, 0);

    // 1) Interior hollow wooden compartment (visible when lid opens!)
    if (lidAng > 0.01) {
      // Dark interior bottom & walls
      rasterQuad(tBL, tBR, proj(1, 1, -18), proj(-1, 1, -18), (x, y, s, t) => {
        const g = (snoise(x * 0.12, y * 0.5) - 0.5) * 0.16;
        return pick(R.hinokiD, clamp(0.45 - t * 0.35 + g, 0, 1), x, y);
      });
      rasterQuad(tFL, tBL, proj(-1, 1, -18), proj(-1, -1, -18), (x, y, s, t) => {
        const g = (snoise(x * 0.15, y * 0.4) - 0.5) * 0.14;
        return pick(R.hinokiD, clamp(0.55 - t * 0.38 - s * 0.12 + g, 0, 1), x, y);
      });
      rasterQuad(tBR, tFR, proj(1, -1, -18), proj(1, 1, -18), (x, y, s, t) => {
        return pick(R.hinokiD, clamp(0.28 - t * 0.2, 0, 1), x, y);
      });
      // Floor of storage bin
      rasterQuad(proj(-1, -1, -16), proj(1, -1, -16), proj(1, 1, -16), proj(-1, 1, -16), (x, y) => R.hinokiD[0]);
      // Thick recessed rim wall edge along front & right inside edge
      rasterQuad(tFL, tFR, proj(0.92, -0.92, 0), proj(-0.92, -0.92, 0), (x, y, s) => pick(R.hinoki, 0.72 - s * 0.15, x, y));
    }

    // 2) Front-left wooden planked face (warm sunlit hinoki grain!)
    rasterQuad(tFL, tFR, bFR, bFL, (x, y, s, t) => {
      // Three stacked horizontal wide hinoki planks
      const plank = Math.floor(t * 3);
      const pf = t * 3 - plank;
      const isSeam = pf < 0.06 || pf > 0.94;
      const isToe = t > 0.86;
      const grain = Math.sin((t * 26 + plank * 3.1) + snoise(s * 6, t * 14) * 2.2) * 0.12;
      const knot = Math.exp(-Math.hypot((s - 0.32) * 8, (t - 0.48) * 14)) * -0.35;
      let v = 0.70 - t * 0.18 - s * 0.14 + grain + knot;
      if (isSeam) v -= 0.30;
      if (isToe) v = 0.16; // recessed dark toe-kick plinth!
      // Subtle finger-pull brass notch recess on top center
      if (t < 0.20 && Math.abs(s - 0.5) < 0.11) {
        return t > 0.08 ? R.brass[1] : R.hinokiD[0];
      }
      // Corner vertical miter joinery shadow
      if (s < 0.03 || s > 0.97) v -= 0.22;
      // Soft shadow cast downward from hovering tatami lid
      if (lidAng < 0.06 && t < 0.10) v -= 0.16;
      return pick(R.hinoki, clamp(v, 0, 1), x, y);
    });

    // 3) Right-side wooden planked face (deeper warm shaded hinoki!)
    rasterQuad(tFR, tBR, bBR, bFR, (x, y, s, t) => {
      const plank = Math.floor(t * 3);
      const pf = t * 3 - plank;
      const isSeam = pf < 0.06 || pf > 0.94;
      const isToe = t > 0.86;
      const grain = Math.sin((t * 26 + plank * 2.4) + snoise(s * 5, t * 14) * 2.0) * 0.11;
      let v = 0.48 - t * 0.16 - s * 0.12 + grain;
      if (isSeam) v -= 0.26;
      if (isToe) v = 0.12;
      if (s < 0.04 || s > 0.96) v -= 0.20;
      return pick(R.hinoki, clamp(v, 0, 1), x, y);
    });

    // 4) Hinged tatami lid (pivots cleanly around REAR edge v = +1, z = 0!)
    const thick = 11;
    function lidPt(u, v, h) {
      // Relative to hinge axis v = 1, z = 0
      const dv = v - 1; // in [-2, 0]
      const rv = dv * Math.cos(lidAng) - h * Math.sin(lidAng);
      const rz = -dv * Math.sin(lidAng) + h * Math.cos(lidAng);
      return proj(u, 1 + rv, rz);
    }

    const lFLt = lidPt(-1.02, -1.02, thick), lFRt = lidPt(1.02, -1.02, thick);
    const lBRt = lidPt(1.02, 1.02, thick),   lBLt = lidPt(-1.02, 1.02, thick);
    const lFLb = lidPt(-1.02, -1.02, 0),     lFRb = lidPt(1.02, -1.02, 0);
    const lBRb = lidPt(1.02, 1.02, 0);

    // Front bevel rim of tatami lid
    rasterQuad(lFLt, lFRt, lFRb, lFLb, (x, y, s, t) => {
      const isHeri = s < 0.06 || s > 0.94;
      if (isHeri) return pick(R.heri, 0.45 - t * 0.2, x, y);
      const weave = ((x + y) & 1) * 0.08;
      return pick(R.tatami, clamp(0.46 - t * 0.22 + weave - s * 0.08, 0, 1), x, y);
    });
    // Right bevel rim of tatami lid
    rasterQuad(lFRt, lBRt, lBRb, lFRb, (x, y, s, t) => {
      return pick(R.heri, clamp(0.38 - t * 0.18 - s * 0.1 + (((x ^ y) & 1) * 0.06), 0, 1), x, y);
    });
    // Top woven igusa tatami surface with dark forest cloth heri borders!
    rasterQuad(lFLt, lFRt, lBRt, lBLt, (x, y, s, t) => {
      const onHeri = s < 0.075 || s > 0.925 || t < 0.07 || t > 0.93;
      if (onHeri) {
        const cloth = ((x & 1) === (y & 1) ? 0.08 : -0.05) + (snoise(x * 0.4, y * 0.4) - 0.5) * 0.12;
        return pick(R.heri, clamp(0.50 - s * 0.16 - t * 0.12 + cloth, 0, 1), x, y);
      }
      // Fine woven rush reed texture (igusa horizontal weave bands!)
      const reed = Math.sin(t * Math.PI * 38) * 0.12;
      const cross = Math.sin(s * Math.PI * 16) * 0.04;
      const tint = (snoise(s * 5.0, t * 7.0) - 0.5) * 0.22;
      let v = 0.66 - s * 0.18 - t * 0.10 + reed + cross + tint;
      // Subtle center crease sheen from natural grass direction
      if (lift > 0.05) v += lift * 0.12;
      return pick(R.tatami, clamp(v, 0, 1), x, y);
    });

    // Selective tinted 1px outline around entire silhouette
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workBuf[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y < 80 ? R.outG : R.outW;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tatami_low_storage_box_hi;
},
function(){
const floating_glass_buoy_net_hi = (() => {
  // 麻網に包まれた青いガラス浮き玉 12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  function pick(ramp, v, x, y) {
    const d = bayer[y & 3][x & 3] / 16;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.40), 0, ramp.length - 1)];
  }

  const R = {
    glass: [
      hex("#0a2e4d"), hex("#124873"), hex("#186b99"), hex("#2493c4"),
      hex("#3cbbe0"), hex("#6dd9f2"), hex("#a4edfc"), hex("#d8f9ff"), hex("#f5feff")
    ],
    hemp: [hex("#382314"), hex("#593a21"), hex("#7d5430"), hex("#a47344"), hex("#c7975f"), hex("#e2ba84")],
    outB: hex("#0e253d"),
    outH: hex("#2b1a0e")
  };

  // Precompute spherical glass float & macrame diamond hemp net geometry
  const cx = 82, cy = 91, rad = 46;
  const occ = new Uint8Array(size * size);
  const glassMeta = new Uint8Array(size * size); // 1 = glass, 2 = hemp rope, 3 = rope shadow
  const glassVal = new Float32Array(size * size);
  const glassNX = new Float32Array(size * size);
  const glassNY = new Float32Array(size * size);
  const glassNZ = new Float32Array(size * size);
  const hempBuf = new Uint32Array(size * size);

  function setHemp(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= size - 4 || y >= size - 4) return;
    const i = y * size + x;
    hempBuf[i] = c;
    glassMeta[i] = 2;
    occ[i] = 1;
  }

  // 1) Base spherical translucent aqua blown glass
  for (let y = cy - rad; y <= cy + rad; y++) {
    for (let x = cx - rad; x <= cx + rad; x++) {
      const nx = (x - cx) / rad;
      const ny = (y - cy) / rad;
      const r2 = nx * nx + ny * ny;
      if (r2 > 1.0) continue;
      const nz = Math.sqrt(Math.max(0, 1.0 - r2));
      const i = y * size + x;
      occ[i] = 1;
      glassMeta[i] = 1;
      glassNX[i] = nx; glassNY[i] = ny; glassNZ[i] = nz;

      // Blown glass internal refraction: darker cool sapphire upper rim, glowing aqua caustic near bottom!
      const caustic = Math.exp(-Math.hypot(nx - 0.14, ny - 0.56) * 2.6) * 0.42;
      const topCool = Math.max(0, -ny) * 0.24;
      const fresnel = Math.pow(1 - nz, 1.9) * 0.46;
      const swirl = (snoise(nx * 3.5 + 1.2, ny * 3.5 - 0.5) - 0.5) * 0.08;
      let v = 0.26 + caustic - topCool + (nz * 0.26) + fresnel * (ny > 0 ? 0.55 : -0.1) + swirl;
      // Thin glass edge ring catchlight
      if (r2 > 0.88) v += 0.22;
      glassVal[i] = clamp(v, 0.04, 0.96);
    }
  }

  // 2) Braided hemp hanging loop at top (y = 24..46)
  for (let a = 0; a < Math.PI * 2; a += 0.04) {
    const px = cx + Math.cos(a) * 10.5;
    const py = 35 + Math.sin(a) * 11.5;
    const twist = Math.sin(a * 14) * 0.22;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy > 8.2) continue;
        const v = 0.58 - (dx * 0.08 + dy * 0.08) + twist;
        setHemp(Math.round(px + dx), Math.round(py + dy), pick(R.hemp, clamp(v, 0, 1), Math.round(px + dx), Math.round(py + dy)));
      }
    }
  }
  // Collar knot at base of loop (neck wrap)
  for (let y = 41; y <= 49; y++) {
    for (let x = cx - 9; x <= cx + 9; x++) {
      const u = (x - cx) / 9;
      const coil = Math.sin((y - 41) * 1.9 + u * 2.5) * 0.16;
      const v = 0.54 - u * 0.24 + coil;
      setHemp(x, y, pick(R.hemp, clamp(v, 0, 1), x, y));
    }
  }

  // 3) Twisted diamond macrame rope net wrapping the spherical buoy!
  // Project 6 pairs of meridional great-circle spiral strands across front hemisphere
  const strands = 3;
  const knots = [];
  function drawRopeArc(dir) {
    for (let k = 0; k < strands; k++) {
      const lon0 = (k / strands) * Math.PI * 2;
      for (let s = 0; s <= 120; s++) {
        const lat = -Math.PI * 0.48 + (s / 120) * Math.PI * 0.96; // bottom to top pole
        const lon = lon0 + dir * (lat + Math.PI * 0.48) * 0.95;
        const sz = Math.cos(lat) * Math.cos(lon);
        if (sz < -0.02) continue; // front hemisphere only!
        const sx = cx + rad * Math.cos(lat) * Math.sin(lon);
        const sy = cy - rad * Math.sin(lat);
        const twist = Math.sin(s * 0.9 + k * 2) * 0.20;
        const rRope = sz > 0.25 ? 2.8 : 2.3;
        // Soft drop shadow on glass right behind rope
        const shx = Math.round(sx + 2.2), shy = Math.round(sy + 2.6);
        if (shx >= 0 && shy >= 0 && shx < size && shy < size) {
          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (dx * dx + dy * dy <= 4.5) {
                const si = (shy + dy) * size + (shx + dx);
                if (glassMeta[si] === 1) glassMeta[si] = 3;
              }
            }
          }
        }
        for (let dy = -Math.ceil(rRope); dy <= Math.ceil(rRope); dy++) {
          for (let dx = -Math.ceil(rRope); dx <= Math.ceil(rRope); dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > rRope * rRope) continue;
            const px = Math.round(sx + dx), py = Math.round(sy + dy);
            const v = 0.56 + sz * 0.16 - (dx + dy) * 0.08 + twist;
            setHemp(px, py, pick(R.hemp, clamp(v, 0, 1), px, py));
          }
        }
      }
    }
  }
  drawRopeArc(1);
  drawRopeArc(-1);

  // Subtle horizontal equator hoop rope near top & bottom collar
  for (const latDeg of [-70, 70]) {
    const lat = (latDeg * Math.PI) / 180;
    for (let a = -Math.PI * 0.52; a <= Math.PI * 0.52; a += 0.03) {
      const sz = Math.cos(lat) * Math.cos(a);
      const sx = cx + rad * Math.cos(lat) * Math.sin(a);
      const sy = cy - rad * Math.sin(lat);
      const twist = Math.sin(a * 18) * 0.2;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5.2) {
            setHemp(Math.round(sx + dx), Math.round(sy + dy), pick(R.hemp, clamp(0.55 + sz * 0.15 - dy * 0.08 + twist, 0, 1), Math.round(sx + dx), Math.round(sy + dy)));
          }
        }
      }
    }
  }

  // Prominent macrame knot beads at diamond crossings
  for (let y = cy - rad; y <= cy + rad; y++) {
    for (let x = cx - rad; x <= cx + rad; x++) {
      // Find crossing knots geometrically near front center & flanks
      const nx = (x - cx) / rad, ny = (y - cy) / rad;
      if (nx * nx + ny * ny > 0.96) continue;
    }
  }
  knots.push([82, 91], [54, 71], [110, 71], [54, 111], [110, 111], [82, 57], [82, 125]);
  for (const [kx, ky] of knots) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        const v = 0.72 - d * 0.10 - (dx + dy) * 0.06 + (((dx + dy) & 1) * 0.06);
        setHemp(kx + dx, ky + dy, pick(R.hemp, clamp(v, 0, 1), kx + dx, ky + dy));
      }
    }
  }

  // Trapped tiny hand-blown air bubbles inside the glass
  const bubbles = [
    { x: 68, y: 80, r: 3.4 }, { x: 75, y: 108, r: 2.2 },
    { x: 96, y: 98, r: 2.8 }, { x: 100, y: 78, r: 1.9 }, { x: 64, y: 102, r: 1.6 }
  ];

  // Outline map
  const outline = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        outline[i] = y < 52 ? R.outH : R.outB;
      }
    }
  }

  const work = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = (frame % 48) / 48;
    const sway = Math.sin(t * Math.PI * 2);
    const bob = Math.sin(t * Math.PI * 2 + 0.8) * 1.4;
    const hiShiftX = sway * 0.14;
    const hiShiftY = bob * 0.06;

    work.set(outline);

    for (let y = 14; y < size - 14; y++) {
      const row = y * size;
      for (let x = 14; x < size - 14; x++) {
        const i = row + x;
        const m = glassMeta[i];
        if (!m) continue;
        if (m === 2) { work[i] = hempBuf[i]; continue; }

        let v = glassVal[i];
        if (m === 3) v *= 0.62; // soft hemp rope shadow cast onto curved glass!

        const nx = glassNX[i], ny = glassNY[i];
        // Moving curved white sky-reflection highlight inside the blown glass!
        const hx = nx + 0.36 - hiShiftX;
        const hy = ny + 0.32 - hiShiftY;
        const dMain = Math.hypot(hx * 1.45, hy * 1.05);
        const dArc = Math.abs(Math.hypot(nx + 0.05 - hiShiftX * 0.6, ny + 0.05 - hiShiftY * 0.6) - 0.64);
        let col = pick(R.glass, v, x, y);
        if (m === 1) {
          if (dMain < 0.22) col = R.glass[8];
          else if (dMain < 0.30) col = R.glass[7];
          else if (dArc < 0.05 && nx < -0.15 && ny < 0.12) col = R.glass[7];
          else if (Math.hypot(nx - 0.42 + hiShiftX * 0.5, ny - 0.42) < 0.12) col = R.glass[6];
        }
        work[i] = col;
      }
    }

    // Drifting trapped air bubbles inside glass (only where glass visible!)
    for (let b = 0; b < bubbles.length; b++) {
      const bb = bubbles[b];
      const bx = bb.x + Math.sin(t * Math.PI * 2 + b * 1.3) * 1.8;
      const by = bb.y + Math.cos(t * Math.PI * 2 + b * 1.7) * 1.5;
      const ri = Math.ceil(bb.r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > bb.r) continue;
          const px = Math.round(bx + dx), py = Math.round(by + dy);
          const i = py * size + px;
          if (glassMeta[i] !== 1) continue;
          if (dx < 0 && dy < 0 && d < bb.r * 0.55) work[i] = R.glass[8];
          else if (d > bb.r * 0.68) work[i] = R.glass[6];
        }
      }
    }

    // Gentle floating buoy bob onto final canvas (zero edge touches!)
    data.fill(0);
    const dyOff = Math.round(bob);
    for (let y = 12; y < size - 12; y++) {
      const sy = y - dyOff;
      if (sy < 0 || sy >= size) continue;
      const src = sy * size, dst = y * size;
      for (let x = 12; x < size - 12; x++) {
        const c = work[src + x];
        if (c) data[dst + x] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return floating_glass_buoy_net_hi;
},
function(){
const paisley_silk_neckerchief_hi = (() => {
  // 三角に結んだ赤いペイズリー首巻き 12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, v, x, y) {
    const d = bayer[y & 3][x & 3] / 16;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.40), 0, ramp.length - 1)];
  }

  const R = {
    silk: [
      hex("#3b0816"), hex("#5e0d22"), hex("#85152f"), hex("#ad203e"),
      hex("#cf3250"), hex("#e6556e"), hex("#f58798"), hex("#fcc2cb")
    ],
    ivory: [hex("#c9b5b8"), hex("#e8d5d7"), hex("#f7eced"), hex("#fff9fa")],
    gold: hex("#f5c2cf"),
    outD: hex("#2c0612")
  };

  // Precompute 128x128 delicate curved paisley (勾玉) embroidery lookup table ONCE (< 2ms init!)
  const LUT_W = 128, LUT_H = 128;
  const paisleyLUT = new Uint8Array(LUT_W * LUT_H);

  function stampPaisley(cx, cy, sc, rot, flipX) {
    const cos = Math.cos(rot), sin = Math.sin(rot);
    for (let gy = 0; gy < LUT_H; gy++) {
      const v = gy / (LUT_H - 1);
      for (let gx = 0; gx < LUT_W; gx++) {
        const u = (gx / (LUT_W - 1)) * 2 - 1;
        const dx = ((u - cx) * cos + (v - cy) * sin) / sc * (flipX ? -1 : 1);
        const dy = (-(u - cx) * sin + (v - cy) * cos) / sc;
        if (Math.abs(dx) > 1.35 || Math.abs(dy) > 1.35) continue;
        // Authentic curved comma/teardrop spine: curls smoothly toward right at top tip!
        const bend = Math.max(0, -dy) * Math.max(0, -dy) * 0.85;
        const sx = dx - bend;
        // Teardrop bulb wide at bottom (dy=+0.35), slender curl tip at top (dy=-0.75)
        const tH = clamp((dy + 0.82) / 1.48, 0, 1);
        const halfW = 0.50 * Math.pow(tH, 0.72) * Math.pow(1.0 - Math.max(0, tH - 0.70) / 0.30, 0.45);
        const dist = Math.abs(sx) - halfW;
        const idx = gy * LUT_W + gx;
        // Crisp ivory paisley outer rim
        if (tH > 0.02 && tH < 0.99 && dist <= 0.06 && dist >= -0.10) {
          paisleyLUT[idx] = 2;
        }
        // Inner delicate curved filament petal
        const inner = Math.hypot(sx, (dy - 0.24) * 1.15);
        if (inner > 0.14 && inner < 0.26) paisleyLUT[idx] = 1;
        if (inner < 0.08) paisleyLUT[idx] = 2;
        // Outer beaded embroidery dots trailing around the teardrop curve
        if (dist > 0.13 && dist < 0.24 && tH > 0.08 && tH < 0.95) {
          if (Math.sin(tH * Math.PI * 10 + (sx > 0 ? 0.4 : 0)) > 0.65) {
            paisleyLUT[idx] = Math.max(paisleyLUT[idx], 1);
          }
        }
      }
    }
  }
  // Balanced graceful cascade of curved Japanese/Indian paisley swirls!
  stampPaisley(-0.08, 0.38, 0.24, -0.35, false);
  stampPaisley(0.32,  0.27, 0.14,  0.85, true);
  stampPaisley(-0.40, 0.24, 0.13, -0.95, false);
  stampPaisley(0.06,  0.70, 0.12,  0.42, true);
  stampPaisley(-0.24, 0.58, 0.09, -0.55, false);
  stampPaisley(0.24,  0.52, 0.09,  0.65, true);

  // Delicate micro-stitch dots scattered evenly across silk
  for (let gy = 4; gy < LUT_H - 4; gy += 12) {
    for (let gx = 4; gx < LUT_W - 4; gx += 12) {
      const idx = gy * LUT_W + gx + ((gy & 8) ? 3 : 0);
      if (idx >= 0 && idx < paisleyLUT.length && !paisleyLUT[idx]) paisleyLUT[idx] = 1;
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  function setP(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= size - 4 || y >= size - 4) return;
    const i = y * size + x;
    workBuf[i] = c;
    workOcc[i] = 1;
  }

  return function(frame = 0) {
    const t = (frame % 48) / 48;
    const phase = t * Math.PI * 2;
    workBuf.fill(0);
    workOcc.fill(0);

    // 1) Rolled silk collar ring (looped around back of neck)
    for (let y = 24; y <= 66; y++) {
      for (let x = 42; x <= 122; x++) {
        const rx = (x - 82) / 40;
        const ry = (y - 45) / 20;
        const d = Math.hypot(rx, ry);
        if (d > 1.0 || d < 0.65) continue;
        const isBack = y < 42;
        const tube = Math.sin(((d - 0.65) / 0.35) * Math.PI);
        const fold = Math.sin(Math.atan2(ry, rx) * 7.0) * 0.10;
        let v = (isBack ? 0.28 : 0.52) + tube * 0.34 - rx * 0.14 + fold;
        if (isBack && y > 34) v -= 0.12;
        setP(x, y, pick(R.silk, clamp(v, 0, 1), x, y));
      }
    }

    // 2) Flowing billowing triangular silk drape (y = 48..141)
    for (let y = 48; y <= 141; y++) {
      const vt = (y - 48) / 93;
      const baseHalfW = vt < 0.16 ? 36 + vt * 82 : 49 * Math.pow(1 - (vt - 0.16) / 0.84, 0.92);
      const waveX = Math.sin(phase - vt * 3.8) * (vt * vt * 7.2 + vt * 1.5);
      const waveLift = Math.cos(phase - vt * 3.4) * (vt * 1.8);
      const cxRow = 82 + waveX;
      const hw = Math.max(0.5, baseHalfW + Math.sin(vt * 14 - phase) * (vt * 1.5));
      const lutY = clamp((vt * (LUT_H - 1)) | 0, 0, LUT_H - 1) * LUT_W;
      const xStart = Math.floor(cxRow - hw);
      const xEnd = Math.ceil(cxRow + hw);

      for (let x = xStart; x <= xEnd; x++) {
        const u = (x - cxRow) / Math.max(1, hw);
        if (Math.abs(u) > 1.0) continue;

        const fold1 = Math.sin((u * 3.8 + vt * 1.6) * Math.PI * 0.9 - phase * 0.6);
        const fold2 = Math.cos((u * 7.0 - vt * 2.2) + phase * 0.8) * 0.32;
        const sheen = fold1 > 0.25 ? Math.pow((fold1 - 0.25) / 0.75, 1.5) * 0.34 : 0;
        const weave = ((x ^ y) & 1) ? 0.025 : -0.025;
        let v = 0.40 + fold1 * 0.18 + fold2 * 0.07 + sheen - Math.abs(u) * 0.13 - vt * 0.06 + weave + waveLift * 0.03;

        const edgeDist = (1.0 - Math.abs(u)) * hw;
        if (edgeDist < 2.1) {
          setP(x, y, edgeDist < 1.0 ? R.ivory[2] : R.silk[0]);
          continue;
        }
        if (edgeDist > 3.6 && edgeDist < 5.2 && ((Math.round(vt * 38) & 1) === 0)) {
          setP(x, y, R.ivory[1]);
          continue;
        }
        if (edgeDist > 6.5 && edgeDist < 7.8) {
          setP(x, y, R.gold);
          continue;
        }

        // Ultra-fast precomputed paisley LUT lookup!
        const fu = u * (1 - vt * 0.58);
        const lutX = clamp((((fu + 1) * 0.5) * (LUT_W - 1)) | 0, 0, LUT_W - 1);
        const pm = paisleyLUT[lutY + lutX];
        if (pm === 2) {
          setP(x, y, v > 0.55 ? R.ivory[3] : R.ivory[2]);
          continue;
        }
        if (pm === 1) {
          setP(x, y, v > 0.48 ? R.ivory[2] : R.ivory[0]);
          continue;
        }

        if (vt < 0.14 && Math.abs(u) < 0.42) v -= (0.14 - vt) * 1.4;
        setP(x, y, pick(R.silk, clamp(v, 0, 1), x, y));
      }
    }

    // 3) Side tucked drape wings curving gracefully from collar shoulder into knot
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const px = 82 + side * (11 + (1 - u) * 35);
        const py = 54 + Math.sin(u * Math.PI * 0.7) * 10 - u * 4;
        const r = 4.6 + Math.sin(u * Math.PI) * 2.4;
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r * r) continue;
            const shade = 0.46 + (1 - Math.abs(dy) / r) * 0.34 - (side > 0 ? 0.10 : -0.06);
            setP(Math.round(px + dx), Math.round(py + dy), pick(R.silk, clamp(shade, 0, 1), Math.round(px + dx), Math.round(py + dy)));
          }
        }
      }
    }

    // 4) Plump glossy tied silk center knot bead at (82, 55)
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx / 12, dy / 10.5);
        if (d > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        const gather = Math.sin(dx * 0.7 - dy * 0.4) * 0.12;
        let v = 0.32 + nz * 0.56 - (dx + dy) * 0.018 + gather;
        if (dx < -2 && dy < -2 && d > 0.3 && d < 0.65) v += 0.16;
        setP(82 + dx, 55 + dy, pick(R.silk, clamp(v, 0, 1), 82 + dx, 55 + dy));
      }
    }

    // Selective dark burgundy 1px outline around silhouette
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workBuf[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = R.outD;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return paisley_silk_neckerchief_hi;
},
function(){
const geological_fault_block_hi = (() => {
  // 断層がずれる地殻模型ブロック 12fps・24コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  function pick(ramp, v, x, y) {
    const d = bayer[y & 3][x & 3] / 16;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.42), 0, ramp.length - 1)];
  }

  const R = {
    grass: [hex("#1f3b16"), hex("#325d21"), hex("#4c822d"), hex("#6ca63d"), hex("#91c952"), hex("#b5e374")],
    soil:  [hex("#2b1c12"), hex("#452d1d"), hex("#634129"), hex("#825637")],
    ochre: [hex("#693e15"), hex("#965b1e"), hex("#c77e2a"), hex("#eda640"), hex("#fcc862")],
    clay:  [hex("#5e2413"), hex("#8a361d"), hex("#ba4e28"), hex("#e06d3b")],
    sand:  [hex("#7d5c2b"), hex("#a8803c"), hex("#d1a652"), hex("#ebd07a")],
    rock:  [hex("#1c1718"), hex("#302626"), hex("#4a3a36"), hex("#665048"), hex("#856a5c")],
    shear: [hex("#241b17"), hex("#3d2d24"), hex("#5e4637"), hex("#82634c")],
    outD: hex("#1a1410"),
    outG: hex("#182913")
  };

  // Isometric projection sized nicely for ~80% occupancy including slip travel!
  const ox = 82, oy = 84;
  const Ux = 41, Uy = 4;    // front face almost horizontal for clear geological strata!
  const Vx = 20, Vy = -20;  // right cutaway depth axis
  const Hz = 32;            // block half-height

  function proj(u, v, z) {
    return [ox + u * Ux + v * Vx, oy + u * Uy + v * Vy - z * Hz];
  }
  function faultU(z) {
    return -0.01 + z * 0.22; // crisp angled diagonal fault plane!
  }

  // Precompute procedural texture lookups for super fast < 0.6ms rendering per frame!
  function strataColor(px, py, u, v, z, bright) {
    const wave = Math.sin(u * 2.5 + v * 1.4) * 0.032 + Math.sin(u * 6.2 + z * 11.0) * 0.014;
    const zs = z + wave;
    const grain = (hash2(px >> 1, py >> 1) - 0.5) * 0.16;
    const bedding = Math.sin(zs * 64) * 0.09;
    const pebble = hash2((px * 3) >> 2, (py * 3) >> 2) > 0.94 ? -0.18 : 0.0;
    const val = clamp(bright + grain + bedding + pebble, 0.05, 0.98);
    if (zs > 0.80) return pick(R.soil, val, px, py);
    if (zs > 0.46) return pick(R.sand, val + 0.06, px, py);
    if (zs > 0.16) return pick(R.ochre, val + 0.08, px, py);
    if (zs > -0.16) return pick(R.clay, val + 0.04, px, py);
    if (zs > -0.48) return pick(R.sand, val - 0.06, px, py);
    return pick(R.rock, val - 0.06, px, py);
  }

  function grassColor(px, py, u, v) {
    const n = snoise(u * 6.0, v * 6.0);
    const blade = (hash2(px, py) - 0.5) * 0.20;
    return pick(R.grass, clamp(0.60 - u * 0.08 - v * 0.14 + (n - 0.5) * 0.34 + blade, 0.08, 0.98), px, py);
  }

  // Exact full-box precomputed face textures (zero polygon-distortion bugs!)
  const FW = 92, FH = 72;
  const frontTex = new Uint32Array(FW * FH);
  const topTex = new Uint32Array(FW * FH);
  const sideTex = new Uint32Array(FW * FH);
  for (let iy = 0; iy < FH; iy++) {
    const z = 1 - (iy / (FH - 1)) * 2;
    const v = -1 + (iy / (FH - 1)) * 2;
    for (let ix = 0; ix < FW; ix++) {
      const u = -1 + (ix / (FW - 1)) * 2;
      frontTex[iy * FW + ix] = z > 0.90 ? grassColor(ix, iy, u, -1) : strataColor(ix, iy, u, -1, z, 0.72);
      topTex[iy * FW + ix] = grassColor(ix, iy, u, v);
      sideTex[iy * FW + ix] = z > 0.90 ? pick(R.grass, 0.36 - (ix / FW) * 0.14, ix, iy) : strataColor(ix + 100, iy, 1, u, z, 0.38 - (ix / FW) * 0.12);
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);
  function putW(x, y, c) {
    if (x < 4 || y < 4 || x >= size - 4 || y >= size - 4) return;
    const i = y * size + x;
    workBuf[i] = c;
    workOcc[i] = 1;
  }

  // Direct exact inverse-affine rasterizers for front(u,z), top(u,v), side(v,z), and fault(v,z)!
  function drawFrontHalf(dU, dZ, isRight) {
    const minX = 16, maxX = 148, minY = 20, maxY = 146;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        // v = -1 fixed -> dx = (u+dU)*Ux - Ux?, wait: x = ox + (u+dU)*Ux + (-1)*Vx
        const u = (x - ox + Vx) / Ux - dU;
        if (u < -1.002 || u > 1.002) continue;
        // y = oy + (u+dU)*Uy + (-1)*Vy - (z+dZ)*Hz
        const z = (oy + (u + dU) * Uy - Vy - y) / Hz - dZ;
        if (z < -1.002 || z > 1.002) continue;
        const fu = faultU(z);
        if (!isRight && u > fu) continue;
        if (isRight && u < fu) continue;
        const tx = clamp((((u + 1) * 0.5) * (FW - 1)) | 0, 0, FW - 1);
        const ty = clamp((((1 - z) * 0.5) * (FH - 1)) | 0, 0, FH - 1);
        let c = frontTex[ty * FW + tx];
        // Crisp dark fault-seam edge shadow along the diagonal split!
        const distF = Math.abs(u - fu);
        if (distF < 0.028) c = R.outD;
        else if (distF < 0.06 && z <= 0.90 && isRight) c = pick(R.rock, 0.25, x, y);
        putW(x, y, c);
      }
    }
  }

  function drawTopHalf(dU, dZ, isRight) {
    const fuTop = faultU(1);
    const det = Ux * Vy - Vx * Uy;
    const minX = 16, maxX = 148, minY = 20, maxY = 120;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - ox;
        const dy = y - oy + (1 + dZ) * Hz;
        const uPlus = (dx * Vy - Vx * dy) / det;
        const v = (Ux * dy - dx * Uy) / det;
        if (v < -1.002 || v > 1.002) continue;
        const u = uPlus - dU;
        if (u < -1.002 || u > 1.002) continue;
        if (!isRight && u > fuTop) continue;
        if (isRight && u < fuTop) continue;
        const tx = clamp((((u + 1) * 0.5) * (FW - 1)) | 0, 0, FW - 1);
        const ty = clamp((((v + 1) * 0.5) * (FH - 1)) | 0, 0, FH - 1);
        let c = topTex[ty * FW + tx];
        if (Math.abs(u - fuTop) < 0.028) c = R.outD;
        putW(x, y, c);
      }
    }
  }

  function drawRightSide(dU, dZ) {
    // u = +1 fixed -> x = ox + (1+dU)*Ux + v*Vx
    const minX = 95, maxX = 152, minY = 20, maxY = 148;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const v = (x - ox - (1 + dU) * Ux) / Vx;
        if (v < -1.002 || v > 1.002) continue;
        const z = (oy + (1 + dU) * Uy + v * Vy - y) / Hz - dZ;
        if (z < -1.002 || z > 1.002) continue;
        const tx = clamp((((v + 1) * 0.5) * (FW - 1)) | 0, 0, FW - 1);
        const ty = clamp((((1 - z) * 0.5) * (FH - 1)) | 0, 0, FH - 1);
        putW(x, y, sideTex[ty * FW + tx]);
      }
    }
  }

  function drawExposedFaultPlane() {
    // Exposed sheared inner fault wall on stationary left half: u = faultU(z), v in [-1, 1], z in [-1, 1]
    // Solve linear system: x = ox + (-0.01 + z*0.22)*Ux + v*Vx, y = oy + (-0.01 + z*0.22)*Uy + v*Vy - z*Hz
    const a11 = Vx, a12 = 0.22 * Ux;
    const a21 = Vy, a22 = 0.22 * Uy - Hz;
    const det = a11 * a22 - a12 * a21;
    const minX = 62, maxX = 122, minY = 22, maxY = 136;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const rx = x - (ox - 0.01 * Ux);
        const ry = y - (oy - 0.01 * Uy);
        const v = (rx * a22 - a12 * ry) / det;
        if (v < -1.0 || v > 1.0) continue;
        const z = (a11 * ry - rx * a21) / det;
        if (z < -1.0 || z > 1.0) continue;
        // Sheared slickenside striations along the sliding direction!
        const streak = Math.sin(v * 14 + z * 18) * 0.14;
        const col = pick(R.shear, clamp(0.46 + streak + z * 0.16, 0, 1), x, y);
        putW(x, y, col);
      }
    }
  }

  return function(frame = 0) {
    const tf = (frame % 24) / 24;
    // Smooth tectonic slip cycle: flush -> slips down along fault plane -> holds -> returns flush!
    const raw = Math.sin(tf * Math.PI);
    const slip = Math.pow(clamp(raw, 0, 1), 1.2);
    const dU = -slip * 0.095;
    const dZ = -slip * 0.44;

    workBuf.fill(0);
    workOcc.fill(0);

    // Painter's order: back-left stationary -> exposed sheared wall -> slipping right half!
    drawTopHalf(0, 0, false);
    drawFrontHalf(0, 0, false);
    if (slip > 0.02) drawExposedFaultPlane();
    drawTopHalf(dU, dZ, true);
    drawRightSide(dU, dZ);
    drawFrontHalf(dU, dZ, true);

    // Tiny tumbling rock/soil crumbs flaking off the slipping fault seam!
    if (slip > 0.25) {
      for (let k = 0; k < 4; k++) {
        const p = (tf * 3 + k * 0.25) % 1;
        const [fx, fy] = proj(faultU(0.6 - k * 0.35), -1, 0.6 - k * 0.35);
        const cx = Math.round(fx - 2 + Math.sin(p * Math.PI * 2 + k) * 4);
        const cy = Math.round(fy + p * 12);
        if (cx > 12 && cy > 12 && cx < size - 12 && cy < size - 14) {
          putW(cx, cy, k % 2 ? R.ochre[3] : R.rock[3]);
          putW(cx + 1, cy, R.clay[2]);
        }
      }
    }

    // Selective tinted 1px outline around entire silhouette
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workBuf[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y < 56 ? R.outG : R.outD;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return geological_fault_block_hi;
},
function(){
const festival_yo_yo_hook_hi = (() => {
  // こよりで釣る水風船釣り遊び 12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, v, x, y) {
    const d = bayer[y & 3][x & 3] / 16;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.40), 0, ramp.length - 1)];
  }

  const R = {
    water: [hex("#0e3875"), hex("#1857ab"), hex("#277fd6"), hex("#4aaaf0"), hex("#8ad4fc"), hex("#d8f4ff"), hex("#f7fdff")],
    yellow: [hex("#8f4b0c"), hex("#c77812"), hex("#f0a818"), hex("#ffd034"), hex("#ffeb70"), hex("#fff8c7")],
    coral:  [hex("#8a201b"), hex("#c9382a"), hex("#f05a3c"), hex("#ff8866"), hex("#ffc2a8")],
    stripe: [hex("#b6c6d9"), hex("#e2ecf5"), hex("#ffffff")],
    pink:   [hex("#8c2d54"), hex("#c94b7d"), hex("#f07aa6"), hex("#ffb8d2")],
    paper:  [hex("#7d7873"), hex("#aba59f"), hex("#d4cfc9"), hex("#f0ece6"), hex("#ffffff")],
    wire:   [hex("#343d4d"), hex("#5e6c82"), hex("#96a5ba"), hex("#dce5f0")],
    outW: hex("#0e2b59"),
    outB: hex("#4d2212"),
    outP: hex("#4f3e3b")
  };

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  function setP(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= size - 4 || y >= size - 4) return;
    const i = y * size + x;
    workBuf[i] = c;
    workOcc[i] = 1;
  }

  function drawThickLine(x0, y0, x1, y1, r, c) {
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) setP(Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = (frame % 48) / 48;
    const phase = t * Math.PI * 2;
    // Smooth fishing sequence: lower hook -> latch pink loop -> lift balloon gently -> lower back!
    const liftRaw = Math.sin(phase - 1.1);
    const lift = Math.pow(clamp((liftRaw + 0.1) / 1.1, 0, 1), 1.4);
    const bSway = Math.sin(phase * 1.0) * (1.2 + lift * 2.5);
    const bcx = 82 + bSway;
    const bcy = 104 - lift * 13.0; // lifts balloon cleanly up above rippling water!
    const hookBob = (1 - lift) * Math.max(0, Math.sin(phase) * -6.0);
    const hookY = Math.round(bcy - 34 + hookBob);

    workBuf.fill(0);
    workOcc.fill(0);

    // 1) Elliptical rippling cobalt festival water surface patch at bottom!
    const wcx = 82, wcy = 128, wrx = 52, wry = 18;
    for (let y = wcy - wry - 2; y <= wcy + wry + 2; y++) {
      for (let x = wcx - wrx - 2; x <= wcx + wrx + 2; x++) {
        const dx = (x - wcx) / wrx, dy = (y - wcy) / wry;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        // Expanding concentric water ripple rings reacting to balloon!
        const rippleWave = Math.sin(d * 18.0 - phase * 2.0);
        const shadowUnder = Math.exp(-Math.hypot((x - bcx) / 24, (y - wcy) / 9)) * (0.36 - lift * 0.16);
        let v = 0.44 + (1 - d) * 0.24 - shadowUnder;
        if (rippleWave > 0.72 && d > 0.28) v += 0.34; // crisp cyan ripple ring crest
        else if (d > 0.88) v += 0.26; // crisp bright outer meniscus rim!
        if (d > 0.94 && (dy < 0 || rippleWave > 0.2)) {
          setP(x, y, R.water[5]);
        } else {
          setP(x, y, pick(R.water, clamp(v, 0, 1), x, y));
        }
      }
    }

    // 2) Pink elastic finger loop stretched taut when lifted!
    const loopCx = bcx;
    const loopTopY = bcy - 34 - lift * 4.0;
    const loopBotY = bcy - 24;
    const loopRy = (loopBotY - loopTopY) * 0.5;
    const loopCy = (loopTopY + loopBotY) * 0.5;
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      const lx = loopCx + Math.cos(a) * 6.8;
      const ly = loopCy + Math.sin(a) * loopRy;
      drawThickLine(lx, ly, lx, ly, 1.4, Math.sin(a) < 0 ? R.pink[2] : R.pink[1]);
    }

    // 3) Glossy yellow/coral/white diagonal-striped water balloon yo-yo!
    const rx = 25.0, ry = 23.5;
    for (let dy = -Math.ceil(ry + 2); dy <= Math.ceil(ry + 2); dy++) {
      for (let dx = -Math.ceil(rx + 2); dx <= Math.ceil(rx + 2); dx++) {
        // Plump water-balloon drop shape slightly wider at bottom!
        const ny = dy / ry;
        const widen = 1.0 + Math.max(0, ny) * 0.08;
        const nx = dx / (rx * widen);
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1.0 - r2));
        const px = Math.round(bcx + dx), py = Math.round(bcy + dy);

        // Wavy diagonal festival balloon stripes (sunny yellow + white + warm coral!)
        const stripePhase = ((nx * 0.85 + ny * 0.95 + Math.sin(nx * 2.8) * 0.12) * 2.1 + 10) % 1;
        let ramp = R.yellow;
        if (stripePhase > 0.36 && stripePhase < 0.58) ramp = R.stripe;
        else if (stripePhase >= 0.58 && stripePhase < 0.78) ramp = R.coral;

        let v = 0.28 + nz * 0.56 - nx * 0.22 - ny * 0.24;
        // Cool cerulean bounce light reflecting off water onto bottom belly of balloon!
        if (ny > 0.52 && nz < 0.8) v += 0.10;
        let col = pick(ramp, clamp(v, 0, 1), px, py);

        // Crisp glossy wet rubber curved specular highlight crescent on upper-left!
        const hx = nx + 0.38, hy = ny + 0.34;
        const hd = Math.hypot(hx * 1.4, hy * 0.9);
        if (hd < 0.22) col = R.stripe[2];
        else if (hd < 0.30 && nx < 0 && ny < 0) col = R.yellow[5];
        else if (Math.hypot(nx - 0.15, ny + 0.55) < 0.09) col = R.stripe[2];

        setP(px, py, col);
      }
    }
    // Cute rubber tie knot collar at top of balloon
    for (let dy = -4; dy <= 2; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx / 5, (dy + 1) / 3) <= 1.0) {
          setP(Math.round(bcx + dx), Math.round(bcy - 22 + dy), pick(R.pink, 0.55 - dy * 0.08 - dx * 0.05, Math.round(bcx + dx), Math.round(bcy - 22 + dy)));
        }
      }
    }

    // 4) Twisted paper string (こより) descending from upper margin with curled steel fishhook!
    const topX = 82 + Math.sin(phase * 0.5) * 1.8;
    const topY = 18;
    const stringBotY = hookY - 8;
    for (let y = topY; y <= stringBotY; y++) {
      const u = (y - topY) / Math.max(1, stringBotY - topY);
      const sx = topX + (bcx - topX) * u + Math.sin(u * 14 + phase) * 1.4;
      const twist = ((y >> 1) & 1);
      drawThickLine(sx, y, sx, y, 1.5, twist ? R.paper[3] : R.paper[2]);
      setP(Math.round(sx + 1.5), y, R.paper[0]);
    }
    // Delicate steel wire fishhook catching right inside the pink elastic loop!
    const hx = Math.round(bcx);
    drawThickLine(hx, stringBotY, hx, hookY + 2, 1.1, R.wire[2]);
    for (let a = 0; a <= Math.PI * 1.25; a += 0.16) {
      const px = hx + 4 - Math.cos(a) * 4.5;
      const py = hookY + 4 + Math.sin(a) * 4.8;
      drawThickLine(px, py, px, py, 1.1, a < 1.8 ? R.wire[3] : R.wire[1]);
    }

    // Tiny falling water droplets dripping back into pond as balloon lifts up!
    if (lift > 0.30) {
      const dp = (t * 2.5) % 1;
      for (const side of [-1, 1]) {
        const dx = Math.round(bcx + side * 14);
        const dy = Math.round(bcy + 20 + dp * 12);
        if (dy < 130) {
          setP(dx, dy, R.water[5]);
          setP(dx, dy + 1, R.water[4]);
        }
      }
    }

    // Selective tinted 1px outline around entire silhouette
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workBuf[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 114 ? R.outW : (y < 60 ? R.outP : R.outB);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return festival_yo_yo_hook_hi;
},
function(){
const hand_stop_palm_hi = (() => {
  // しっかり止めるパーの制止手 12fps・12コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  function pick(ramp, v, x, y) {
    const d = bayer[y & 3][x & 3] / 16;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.42), 0, ramp.length - 1)];
  }

  const R = {
    skin: [
      hex("#5c2d20"), hex("#874631"), hex("#b56447"), hex("#d98360"),
      hex("#f0a47e"), hex("#fac3a0"), hex("#ffdfc2"), hex("#fff0de")
    ],
    tick: [hex("#a86416"), hex("#e09924"), hex("#ffd452"), hex("#fff3a8")],
    outD: hex("#3b1a12")
  };

  // Sculpted anatomical open front-facing right hand using smooth-min SDF capsules + pads!
  function segDist(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
  }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }

  // Exact anatomical proportions centered neatly at (84, 88)
  function handSDF(x, y) {
    // Broad palm trapezoid/cushion
    let d = segDist(x, y, 76, 108, 98, 108) - 21;
    d = smin(d, segDist(x, y, 72, 85, 104, 85) - 14.5, 9);
    // Plump wrist stem
    d = smin(d, segDist(x, y, 86, 118, 86, 134) - 18.5, 8);
    // Thumb emerging cleanly left-side with thenar muscle curve
    d = smin(d, segDist(x, y, 64, 104, 48, 88) - 9.2, 8);
    d = smin(d, segDist(x, y, 48, 88, 39, 73) - 7.4, 5);
    // Four articulated fingers rising cleanly with slight natural spread!
    const index  = segDist(x, y, 69, 78, 66, 36) - 7.5;
    const middle = segDist(x, y, 84, 75, 84, 28) - 7.8;
    const ring   = segDist(x, y, 99, 78, 101, 35) - 7.4;
    const pinky  = segDist(x, y, 113, 86, 116, 51) - 6.4;
    d = smin(d, index, 3.2);
    d = smin(d, middle, 3.0);
    d = smin(d, ring, 3.0);
    d = smin(d, pinky, 3.2);
    return d;
  }

  // Distance to a curve polyline for anatomical palm creases!
  function lineDist(px, py, pts) {
    let best = 999;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = segDist(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
      if (d < best) best = d;
    }
    return best;
  }

  // Precompute static base high-craft hand sprite!
  const sprite = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  const lifeLine = [[66, 86], [76, 94], [81, 108], [79, 124]];
  const headLine = [[64, 84], [78, 88], [95, 92], [108, 96]];
  const heartLine = [[113, 83], [100, 81], [86, 78], [74, 74]];
  const jointLines = [
    [[61, 51], [72, 51]], [[62, 66], [73, 66]],   // index
    [[78, 44], [90, 44]], [[78, 61], [90, 61]],   // middle
    [[94, 49], [106, 49]], [[94, 65], [106, 65]], // ring
    [[109, 63], [119, 63]], [[108, 76], [118, 76]], // pinky
    [[42, 82], [51, 78]] // thumb IP crease
  ];
  const fingerSeps = [
    [76, 62, 76, 79], [92, 62, 92, 79], [106, 68, 106, 84]
  ];

  for (let y = 16; y < size - 16; y++) {
    for (let x = 22; x < size - 22; x++) {
      const d = handSDF(x, y);
      if (d > 0) continue;
      if (y > 134) continue; // crisp flat wrist cuff trim
      const i = y * size + x;
      occ[i] = 1;

      // Analytical bevel pillow depth + directional top-left key light!
      const eps = 1.6;
      const gx = handSDF(x + eps, y) - handSDF(x - eps, y);
      const gy = handSDF(x, y + eps) - handSDF(x, y - eps);
      const gl = Math.hypot(gx, gy) || 1;
      const nx = gx / gl, ny = gy / gl;
      const cushion = clamp(-d / 12.0, 0, 1);
      const tex = (snoise(x * 0.25, y * 0.25) - 0.5) * 0.08;

      let v = 0.44 + cushion * 0.34 - nx * 0.14 - ny * 0.16 + tex;

      // Anatomical palm pads (bright plump thenar thumb pad, hypothenar pinky heel, fingertip pads!)
      const thenar = Math.exp(-Math.hypot((x - 67) / 14, (y - 106) / 17)) * 0.22;
      const hypothenar = Math.exp(-Math.hypot((x - 103) / 13, (y - 109) / 18)) * 0.18;
      const cupHollow = Math.exp(-Math.hypot((x - 86) / 14, (y - 98) / 13)) * -0.18;
      const tipGlow =
        Math.exp(-Math.hypot(x - 66, y - 35) / 8) * 0.18 +
        Math.exp(-Math.hypot(x - 84, y - 27) / 8) * 0.20 +
        Math.exp(-Math.hypot(x - 101, y - 34) / 8) * 0.18 +
        Math.exp(-Math.hypot(x - 116, y - 50) / 7) * 0.16 +
        Math.exp(-Math.hypot(x - 39, y - 72) / 7) * 0.16;
      v += thenar + hypothenar + cupHollow + tipGlow;

      // Warm shaded base near wrist crease
      if (y > 120) v -= (y - 120) * 0.016;
      // Soft darker bevel inside outer edge contour
      if (d > -2.4) v -= 0.16;

      // Natural palm lines (life, head, heart) & delicate finger flexion creases!
      const lDist = Math.min(lineDist(x, y, lifeLine), lineDist(x, y, headLine), lineDist(x, y, heartLine));
      if (lDist < 1.15 && y < 123) {
        v -= 0.38 * (1 - lDist / 1.15);
      } else {
        for (let j = 0; j < jointLines.length; j++) {
          const jd = segDist(x, y, jointLines[j][0][0], jointLines[j][0][1], jointLines[j][1][0], jointLines[j][1][1]);
          if (jd < 0.95) { v -= 0.28; break; }
        }
      }
      // Subtle finger inter-webbing crease lines extending briefly into palm
      for (let s = 0; s < fingerSeps.length; s++) {
        const sd = segDist(x, y, fingerSeps[s][0], fingerSeps[s][1], fingerSeps[s][2], fingerSeps[s][3]);
        if (sd < 1.3) v -= 0.28;
      }

      sprite[i] = pick(R.skin, clamp(v, 0, 1), x, y);
    }
  }

  // Selective dark warm umber 1px outline baked cleanly onto hand sprite
  const outlined = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { outlined[i] = sprite[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        outlined[i] = R.outD;
      }
    }
  }

  // Radiating crisp comic emphasis lines around the stop palm!
  const ticks = [
    { x: 40, y: 48, dx: -1, dy: -1, len: 11 },
    { x: 52, y: 31, dx: -0.6, dy: -1, len: 10 },
    { x: 116, y: 29, dx: 0.6, dy: -1, len: 10 },
    { x: 129, y: 48, dx: 1, dy: -0.7, len: 11 },
    { x: 34, y: 94, dx: -1, dy: 0.2, len: 9 },
    { x: 132, y: 80, dx: 1, dy: 0.1, len: 9 }
  ];

  function drawTick(x0, y0, dx, dy, len) {
    const l = Math.hypot(dx, dy) || 1;
    const ux = dx / l, uy = dy / l;
    const steps = Math.ceil(len * 1.4);
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const px = Math.round(x0 + ux * len * u);
      const py = Math.round(y0 + uy * len * u);
      if (px < 10 || py < 10 || px >= size - 10 || py >= size - 10) continue;
      const c = u < 0.35 ? R.tick[3] : u < 0.72 ? R.tick[2] : R.tick[1];
      data[py * size + px] = c;
      data[(py + 1) * size + px] = R.tick[0];
    }
  }

  return function(frame = 0) {
    const t = (frame % 12) / 12;
    // Snappy push-forward "STOP!" bounce pulse!
    const punch = Math.pow(Math.sin(t * Math.PI), 1.6);
    const scale = 0.96 + punch * 0.08;
    const shiftY = Math.round(-punch * 3.0);

    data.fill(0);
    const cx = 82, cy = 86;
    for (let y = 10; y < size - 10; y++) {
      const sy = Math.round(cy + (y - (cy + shiftY)) / scale);
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 10; x < size - 10; x++) {
        const sx = Math.round(cx + (x - cx) / scale);
        if (sx < 0 || sx >= size) continue;
        const c = outlined[srcRow + sx];
        if (c) data[dstRow + x] = c;
      }
    }

    // Crisp outward radiating emphasis lines flashing sharply at push peak!
    const tickPush = Math.round(punch * 7);
    const tickLenScale = 0.65 + punch * 0.55;
    for (let i = 0; i < ticks.length; i++) {
      const tk = ticks[i];
      if (punch < 0.15 && i % 2 === 1) continue;
      const l = Math.hypot(tk.dx, tk.dy);
      const sx = tk.x + (tk.dx / l) * tickPush;
      const sy = tk.y + (tk.dy / l) * tickPush;
      drawTick(sx, sy, tk.dx, tk.dy, tk.len * tickLenScale);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hand_stop_palm_hi;
},
function(){
const wooden_temple_blocks_hi = (() => {
  // 五音が並ぶ木製のテンプルブロック 12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  function pick(ramp, v, x, y) {
    const d = bayer[y & 3][x & 3] / 16;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.40), 0, ramp.length - 1)];
  }

  const R = {
    lacquer: [
      hex("#3d0c0e"), hex("#631317"), hex("#8f1c1e"), hex("#bd2926"),
      hex("#e04132"), hex("#f56a4b"), hex("#ffa480"), hex("#ffddc9")
    ],
    iron: [hex("#181e29"), hex("#283142"), hex("#3e4a61"), hex("#5a6985"), hex("#8192b0"), hex("#b1c0d9")],
    brass: [hex("#5e4016"), hex("#966923"), hex("#cc9738"), hex("#f5c962"), hex("#fff0a8")],
    mallet: [hex("#4d2c16"), hex("#784824"), hex("#a86a37"), hex("#d49655"), hex("#f0c182")],
    pips: [hex("#ff9ec4"), hex("#ffe473"), hex("#82f0d4"), hex("#9ec8ff"), hex("#d6adff")],
    outD: hex("#171214"),
    outR: hex("#360b0e")
  };

  // Static sturdy dark iron percussion stand + resting wooden mallet
  const statBuf = new Uint32Array(size * size);
  const statOcc = new Uint8Array(size * size);
  function setBuf(buf, occ, x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= size - 4 || y >= size - 4) return;
    const i = y * size + x;
    buf[i] = c;
    occ[i] = 1;
  }

  function drawCyl(buf, occ, x0, y0, x1, y1, r, ramp) {
    const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const dxL = x1 - x0, dyL = y1 - y0, len = Math.hypot(dxL, dyL) || 1;
    const nx = -dyL / len, ny = dxL / len;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = x0 + dxL * u, cy = y0 + dyL * u;
      for (let off = -r; off <= r; off += 0.65) {
        const px = Math.round(cx + nx * off), py = Math.round(cy + ny * off);
        const w = off / r;
        const nz = Math.sqrt(Math.max(0, 1 - w * w));
        const v = 0.25 + nz * 0.56 - w * 0.16;
        setBuf(buf, occ, px, py, pick(ramp, clamp(v, 0, 1), px, py));
      }
    }
  }

  // Splayed tripod/T-stand feet & uprights
  drawCyl(statBuf, statOcc, 20, 126, 52, 126, 3.6, R.iron);
  drawCyl(statBuf, statOcc, 112, 126, 144, 126, 3.6, R.iron);
  // Rubber end-caps on splayed feet
  for (const fx of [18, 144]) {
    for (let y = 122; y <= 130; y++) {
      for (let x = fx; x <= fx + 3; x++) setBuf(statBuf, statOcc, x, y, R.iron[0]);
    }
  }
  // Vertical brushed steel legs
  drawCyl(statBuf, statOcc, 38, 92, 38, 126, 3.5, R.iron);
  drawCyl(statBuf, statOcc, 126, 92, 126, 126, 3.5, R.iron);
  // Main horizontal iron crossbar holding the 5 blocks
  drawCyl(statBuf, statOcc, 20, 93, 144, 93, 3.6, R.iron);
  // Lower horizontal stretcher bar
  drawCyl(statBuf, statOcc, 38, 120, 126, 120, 2.5, R.iron);
  // Brass mounting clamps on left & right upright joints
  for (const cx of [38, 126]) {
    for (let y = 89; y <= 98; y++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        setBuf(statBuf, statOcc, x, y, pick(R.brass, 0.58 - (x - cx) * 0.08 - (y - 89) * 0.04, x, y));
      }
    }
  }
  // Decorative wooden mallet resting cleanly on lower crossbar!
  drawCyl(statBuf, statOcc, 52, 129, 108, 124, 1.9, R.mallet);
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 5.8) continue;
      const v = 0.72 - d * 0.08 - (dx + dy) * 0.05;
      setBuf(statBuf, statOcc, 109 + dx, 124 + dy, pick(R.mallet, clamp(v, 0, 1), 109 + dx, 124 + dy));
    }
  }

  // Five graduated lacquered red wooden temple blocks (木魚型ブロック: large left -> small right!)
  const blocks = [
    { x: 35,  rx: 15.5, ry: 15.0, y: 76, phase: 0.0 },
    { x: 63,  rx: 13.8, ry: 13.5, y: 78, phase: 0.2 },
    { x: 88,  rx: 12.2, ry: 12.0, y: 80, phase: 0.4 },
    { x: 110, rx: 10.6, ry: 10.5, y: 82, phase: 0.6 },
    { x: 129, rx: 9.2,  ry: 9.2,  y: 84, phase: 0.8 }
  ];

  function drawTempleBlock(buf, occ, b, liftY, glow) {
    const cx = b.x, cy = b.y - liftY;
    // Brass stem post linking block down to crossbar
    for (let y = Math.round(cy + b.ry * 0.5); y <= 92; y++) {
      setBuf(buf, occ, cx - 2, y, R.brass[1]);
      setBuf(buf, occ, cx - 1, y, R.brass[3]);
      setBuf(buf, occ, cx,     y, R.brass[2]);
      setBuf(buf, occ, cx + 1, y, R.brass[0]);
    }
    // Rounded carved pear/shell wooden body with glossy vermilion lacquer & curved wood grain!
    for (let dy = -Math.ceil(b.ry + 1); dy <= Math.ceil(b.ry + 1); dy++) {
      for (let dx = -Math.ceil(b.rx + 1); dx <= Math.ceil(b.rx + 1); dx++) {
        const ny = dy / b.ry;
        const widen = 1.0 - Math.max(0, -ny) * 0.14;
        const nx = dx / (b.rx * widen);
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1.0 - r2));
        const px = Math.round(cx + dx), py = Math.round(cy + dy);

        // Iconic carved horizontal temple-block acoustic sound slit (dark hollow mouth across front!)
        const slitHalfY = b.ry * 0.17;
        const slitY = b.ry * 0.18;
        if (Math.abs(dy - slitY) <= slitHalfY && Math.abs(nx) < 0.85) {
          setBuf(buf, occ, px, py, Math.abs(dy - slitY) < slitHalfY * 0.62 ? R.outD : R.lacquer[0]);
          continue;
        }
        // Subtle rounded carved lip rim highlighting right under slit
        let lipBoost = 0;
        if (dy > slitY + slitHalfY && dy < slitY + slitHalfY + 2.5 && Math.abs(nx) < 0.82) lipBoost = 0.18;

        // Fine curved lacquered woodgrain texture + specular gloss highlight!
        const grain = Math.sin(nx * 5.2 + snoise(nx * 3.0, ny * 3.0) * 1.8) * 0.08;
        let v = 0.24 + nz * 0.56 - nx * 0.18 - ny * 0.24 + grain + lipBoost + glow * 0.12;
        const sx = nx + 0.34, sy = ny + 0.36;
        if (Math.hypot(sx * 1.4, sy * 0.95) < 0.22) v = 0.98; // glossy lacquer oval specular dot!
        else if (Math.hypot(sx * 1.2, sy * 0.9) < 0.34) v += 0.18;

        setBuf(buf, occ, px, py, pick(R.lacquer, clamp(v, 0, 1), px, py));
      }
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = (frame % 48) / 48;
    workBuf.set(statBuf);
    workOcc.set(statOcc);

    // Draw all 5 graduated temple blocks bouncing sequentially 1-2-3-4-5!
    const activePips = [];
    for (let bi = 0; bi < blocks.length; bi++) {
      const b = blocks[bi];
      const dt = ((t - b.phase) % 1 + 1) % 1;
      // Crisp percussive bounce: quick dip downward ("pon!") then gentle spring rise!
      let lift = 0, glow = 0;
      if (dt < 0.18) {
        const u = dt / 0.18;
        lift = -Math.sin(u * Math.PI) * 5.5 + Math.sin(u * Math.PI * 2) * 1.4;
        glow = Math.sin(u * Math.PI);
      } else if (dt < 0.28) {
        lift = Math.sin(((dt - 0.18) / 0.10) * Math.PI) * 1.8;
      }
      drawTempleBlock(workBuf, workOcc, b, Math.round(lift), glow);

      // Pop cheerful floating musical sound pip right above each struck block!
      if (dt > 0.01 && dt < 0.24) {
        const pu = (dt - 0.01) / 0.23;
        activePips.push({
          x: Math.round(b.x + Math.sin(pu * Math.PI) * (bi % 2 === 0 ? -4 : 4)),
          y: Math.round(b.y - b.ry - 8 - pu * 22),
          c: R.pips[bi],
          big: pu < 0.45
        });
      }
    }

    // Selective dark tinted 1px outline
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workBuf[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y < 89 ? R.outR : R.outD;
        }
      }
    }

    // Crisp bright musical sparkle pips popping above active blocks!
    for (const p of activePips) {
      if (p.y < 14 || p.x < 12 || p.x >= size - 12) continue;
      data[p.y * size + p.x] = p.c;
      data[p.y * size + p.x - 1] = p.c;
      data[p.y * size + p.x + 1] = p.c;
      data[(p.y - 1) * size + p.x] = p.c;
      data[(p.y + 1) * size + p.x] = p.c;
      if (p.big) {
        data[(p.y - 2) * size + p.x] = p.c;
        data[(p.y + 2) * size + p.x] = p.c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_temple_blocks_hi;
}
]);
