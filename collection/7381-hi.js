window.pixelBatch("7381-hi",[
function(){
const resonance_twin_pendulum_hi = (() => {
  // 共鳴ブランコ実験　12fps・48コマ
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
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#261518"), outM = hex("#452522"), outL = hex("#683d2e");
  const woodR = ["#3b2016","#532d1c","#6e3c23","#8c4f2b","#a96433","#c47c3e","#d99550","#e8b06d","#f3cc92"].map(hex);
  const darkWoodR = ["#281512","#3a1e18","#4e2a1e","#663826","#7f4a30","#965e3b"].map(hex);
  const brassR = ["#4a3214","#6f4b1a","#9a6b24","#c48f32","#e5b64c","#f6d878","#fff1b8"].map(hex);
  const steelR = ["#2c3547","#445068","#60718d","#8498b5","#aebfd6","#d9e6f5","#f4f9ff"].map(hex);
  const redR = ["#3c0d1c","#661326","#961d30","#c72d3d","#e8484f","#f96e6b","#ff9c91","#ffd1c7","#fff2ed"].map(hex);
  const blueR = ["#102046","#19346e","#244f9b","#3170c9","#4794ea","#6cb8ff","#9dd4ff","#cde9ff","#f0f9ff"].map(hex);

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.5 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }

  function put(buf, occ, x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    buf[i] = col;
    if (occ) occ[i] = 1;
  }

  function addOutline(src, occ, dst) {
    dst.set(src);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          dst[i] = y > 116 ? outD : y < 40 ? outL : outM;
        }
      }
    }
  }

  function drawWoodRect(buf, occ, x0, y0, x1, y1, horiz, dark) {
    const ramp = dark ? darkWoodR : woodR;
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / Math.max(1, w - 1);
        const v = (y - y0) / Math.max(1, h - 1);
        const g1 = horiz ? smoothNoise(x * 0.08, y * 0.42) : smoothNoise(x * 0.42, y * 0.08);
        const g2 = horiz ? Math.sin(y * 0.55 + g1 * 4.5) : Math.sin(x * 0.55 + g1 * 4.5);
        const cyl = horiz ? (1 - Math.abs(v - 0.34) * 1.35) : (1 - Math.abs(u - 0.36) * 1.25);
        let lum = 0.28 + cyl * 0.52 + g2 * 0.11 + (g1 - 0.5) * 0.14;
        if (horiz && v < 0.14) lum += 0.16;
        if (horiz && v > 0.85) lum -= 0.22;
        if (!horiz && u < 0.16) lum += 0.14;
        if (!horiz && u > 0.84) lum -= 0.24;
        if (x === x0 || y === y0) lum += 0.06;
        if (x === x1 || y === y1) lum -= 0.14;
        put(buf, occ, x, y, pick(ramp, lum, x, y, 0.45));
      }
    }
  }

  function drawBrassDisc(buf, occ, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lum = 0.25 + nz * 0.52 - nx * 0.25 - ny * 0.28;
        put(buf, occ, x, y, pick(brassR, lum, x, y, 0.35));
      }
    }
  }

  function drawSteelDisc(buf, occ, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lum = 0.22 + nz * 0.48 - nx * 0.26 - ny * 0.30;
        put(buf, occ, x, y, pick(steelR, lum, x, y, 0.35));
      }
    }
  }

  // Static wooden apparatus frame (clean, grand proportions ~132x122px)
  const bgRaw = new Uint32Array(size * size);
  const bgOcc = new Uint8Array(size * size);
  const fgRaw = new Uint32Array(size * size);
  const fgOcc = new Uint8Array(size * size);

  // Subtle drop shadow mat under base (solid pixel, no alpha)
  const shadowCol = hex("#221218");
  for (let x = 22; x <= 142; x++) {
    for (let y = 138; y <= 140; y++) {
      const e = Math.min(x - 22, 142 - x);
      if (y === 140 && e < 8) continue;
      if (y === 139 && e < 3) continue;
      if ((x + y) % 2 === 0 || y < 140) put(bgRaw, bgOcc, x, y, shadowCol);
    }
  }

  // Lower stepped wooden plinth base (y=124..138, x=17..147)
  drawWoodRect(bgRaw, bgOcc, 18, 129, 146, 138, true, true);
  drawWoodRect(bgRaw, bgOcc, 22, 122, 142, 130, true, false);
  // Top bevel face of base (slight perspective lip)
  for (let x = 23; x <= 141; x++) {
    for (let y = 117; y <= 122; y++) {
      const t = (y - 117) / 5;
      const g = smoothNoise(x * 0.09, y * 0.35);
      const lum = 0.56 + (1 - t) * 0.22 + (g - 0.5) * 0.14 - Math.abs(x - 82) / 140;
      put(bgRaw, bgOcc, x, y, pick(woodR, lum, x, y, 0.4));
    }
  }
  // Subtle feet pads under base corners
  drawWoodRect(bgRaw, bgOcc, 22, 137, 36, 141, true, true);
  drawWoodRect(bgRaw, bgOcc, 128, 137, 142, 141, true, true);

  // Brass nameplate mounted on front of base
  for (let y = 126; y <= 133; y++) {
    for (let x = 60; x <= 104; x++) {
      const bdr = (x === 60 || x === 104 || y === 126 || y === 133);
      const v = (y - 126) / 7;
      let lum = bdr ? 0.22 : (0.68 - v * 0.26 + Math.sin((x - 60) * 0.18) * 0.08);
      if (y === 129 && x >= 68 && x <= 96 && (x % 3 !== 0)) lum = 0.26;
      if (y === 130 && x >= 72 && x <= 92 && (x % 4 !== 0)) lum = 0.30;
      put(bgRaw, bgOcc, x, y, pick(brassR, lum, x, y, 0.25));
    }
  }
  drawBrassDisc(bgRaw, bgOcc, 63, 129.5, 1.5, 1.5);
  drawBrassDisc(bgRaw, bgOcc, 101, 129.5, 1.5, 1.5);

  // Angled corner braces behind posts
  for (let i = 0; i < 16; i++) {
    drawWoodRect(bgRaw, bgOcc, 33 + i, 44 + i - 2, 37 + i, 44 + i + 2, false, true);
    drawWoodRect(bgRaw, bgOcc, 127 - i, 44 + i - 2, 131 - i, 44 + i + 2, false, true);
    drawWoodRect(bgRaw, bgOcc, 33 + i, 114 - i, 37 + i, 118 - i, false, true);
    drawWoodRect(bgRaw, bgOcc, 127 - i, 114 - i, 131 - i, 118 - i, false, true);
  }

  // Left & Right turned wooden vertical posts (x=25..35, x=129..139)
  const postXs = [26, 128];
  for (let p = 0; p < 2; p++) {
    const px = postXs[p];
    // Lower pedestal collar
    drawWoodRect(bgRaw, bgOcc, px - 2, 110, px + 12, 122, false, true);
    // Main shaft with subtle turned lathe swelling
    for (let y = 34; y <= 112; y++) {
      const t = (y - 34) / 78;
      let half = 5.0;
      if (Math.abs(t - 0.14) < 0.06 || Math.abs(t - 0.86) < 0.06) half = 6.2;
      else if (Math.abs(t - 0.5) < 0.14) half = 5.7;
      const cxp = px + 5;
      for (let x = Math.floor(cxp - half); x <= Math.ceil(cxp + half); x++) {
        const u = (x - (cxp - half)) / (half * 2);
        const grain = smoothNoise(x * 0.45, y * 0.1);
        const shade = 0.30 + Math.sin(u * Math.PI * 0.85 + 0.15) * 0.55 + (grain - 0.5) * 0.15;
        const bead = (Math.abs(t - 0.14) < 0.025 || Math.abs(t - 0.86) < 0.025) ? 0.16 : 0;
        put(bgRaw, bgOcc, x, y, pick(woodR, shade + bead, x, y, 0.4));
      }
    }
    // Turned brass ring collars
    for (let x = px - 1; x <= px + 11; x++) {
      const u = (x - (px - 1)) / 12;
      const lum = 0.32 + Math.sin(u * Math.PI * 0.9) * 0.62;
      put(bgRaw, bgOcc, x, 42, pick(brassR, lum + 0.1, x, 42, 0.2));
      put(bgRaw, bgOcc, x, 43, pick(brassR, lum - 0.05, x, 43, 0.2));
      put(bgRaw, bgOcc, x, 44, pick(brassR, lum - 0.22, x, 44, 0.2));
      put(bgRaw, bgOcc, x, 108, pick(brassR, lum + 0.1, x, 108, 0.2));
      put(bgRaw, bgOcc, x, 109, pick(brassR, lum - 0.15, x, 109, 0.2));
    }
    // Brass finial cap above crossbar
    drawBrassDisc(bgRaw, bgOcc, px + 5, 25, 4.5, 4.5);
    drawWoodRect(bgRaw, bgOcc, px - 1, 29, px + 11, 35, true, true);
  }

  // Top horizontal crossbar beam (with front brass rail & steel pivot sleeves)
  drawWoodRect(bgRaw, bgOcc, 18, 29, 146, 39, true, false);
  // Subtle rounded end-caps on crossbar
  drawBrassDisc(bgRaw, bgOcc, 20, 34, 3.2, 5.2);
  drawBrassDisc(bgRaw, bgOcc, 144, 34, 3.2, 5.2);
  // Coupling horizontal brass resonance rod suspended just beneath top beam (y=42..44)
  for (let x = 36; x <= 128; x++) {
    put(bgRaw, bgOcc, x, 41, brassR[5]);
    put(bgRaw, bgOcc, x, 42, brassR[4]);
    put(bgRaw, bgOcc, x, 43, brassR[2]);
  }
  // Center tension gauge brass ring
  drawBrassDisc(bgRaw, bgOcc, 82, 42, 3.5, 3.5);
  // Corner rivets on crossbar
  drawSteelDisc(bgRaw, bgOcc, 31, 34, 2.3, 2.3);
  drawSteelDisc(bgRaw, bgOcc, 133, 34, 2.3, 2.3);

  // Pivot mounts for red (left) and blue (right) pendulums
  const pivLY = 42, pivLX = 61, pivRY = 42, pivRX = 103;
  drawBrassDisc(bgRaw, bgOcc, pivLX, pivLY, 4.4, 4.4);
  drawBrassDisc(bgRaw, bgOcc, pivRX, pivRY, 4.4, 4.4);
  drawSteelDisc(bgRaw, bgOcc, pivLX, pivLY, 2.0, 2.0);
  drawSteelDisc(bgRaw, bgOcc, pivRX, pivRY, 2.0, 2.0);

  // Precompute outlined static frame
  const bgSprite = new Uint32Array(size * size);
  addOutline(bgRaw, bgOcc, bgSprite);

  // Foreground small lip shadow / brass pivot bolts rendered cleanly
  const boltPos = [[pivLX, pivLY], [pivRX, pivRY]];
  for (let i = 0; i < boltPos.length; i++) {
    drawBrassDisc(fgRaw, fgOcc, boltPos[i][0], boltPos[i][1], 3.2, 3.2);
    drawSteelDisc(fgRaw, fgOcc, boltPos[i][0], boltPos[i][1], 1.4, 1.4);
  }

  // Helper to draw anti-aliased-free crisp thick pixel line
  function drawCord(x0, y0, x1, y1, colL, colD) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(x0 + (dx * s) / steps);
      const y = Math.round(y0 + (dy * s) / steps);
      // Twin-wire V-suspension silhouette rendered crisp
      if (x >= 1 && x < size - 1 && y >= 1 && y < size - 1) {
        data[y * size + x] = colL;
        if (s > 3 && s < steps - 4) {
          data[y * size + x + 1] = colD;
        }
      }
    }
  }

  // Draw pendulum bob with specular glaze, brass cap ring, rim light & tinted outline
  const bobR = 13.5;
  function drawBob(cx, cy, ramp, angle) {
    const ox = Math.round(cx), oy = Math.round(cy);
    // Brass eyelet stem at top of bob rotated along cord angle
    const ex = cx - Math.sin(angle) * (bobR + 2.5);
    const ey = cy - Math.cos(angle) * (bobR + 2.5);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 9) continue;
        const px = Math.round(ex + dx), py = Math.round(ey + dy);
        if (px < 0 || px >= size || py < 0 || py >= size) continue;
        const i = py * size + px;
        if (d2 > 4.5) data[i] = outM;
        else data[i] = dx + dy < 0 ? brassR[6] : brassR[3];
      }
    }
    // Sphere + subtle rim outline
    const minX = Math.max(1, ox - 16), maxX = Math.min(size - 2, ox + 16);
    const minY = Math.max(1, oy - 16), maxY = Math.min(size - 2, oy + 16);
    const r2 = bobR * bobR;
    const out2 = (bobR + 1.15) * (bobR + 1.15);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > out2) continue;
        const idx = y * size + x;
        if (d2 > r2) {
          data[idx] = dy > 3 ? outD : ramp[0];
          continue;
        }
        const nx = dx / bobR, ny = dy / bobR;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        // Primary key light upper-left + warm bounce from wood below
        const diff = clamp(0.18 + nz * 0.42 - nx * 0.34 - ny * 0.36, 0, 1);
        const hx = nx + 0.36, hy = ny + 0.40, hz = nz - 0.84;
        const spec = Math.max(0, 1 - (hx * hx + hy * hy + hz * hz) * 3.8);
        const rim = Math.max(0, (1 - nz) * 0.55 * (ny > 0.25 ? 1 : 0));
        // Equatorial decorative brass stripe band across middle? No, pure enameled glass-lacquer sphere with satin sheen!
        let lum = diff * 0.86 + spec * 0.48 + rim * 0.22;
        // Faint equatorial groove ring
        const eq = Math.abs(ny * Math.cos(angle) - nx * Math.sin(angle));
        if (eq < 0.08 && nz > 0.25) lum -= 0.14;
        let col = pick(ramp, lum, x, y, 0.42);
        // Crisp pin-point highlight droplet
        if (nx > -0.52 && nx < -0.22 && ny > -0.58 && ny < -0.28) {
          col = (Math.hypot(nx + 0.37, ny + 0.43) < 0.11) ? ramp[ramp.length - 1] : ramp[ramp.length - 2];
        }
        data[idx] = col;
      }
    }
  }

  // Draw subtle soft curved motion arc behind active swinging bob (solid crisp dashes)
  function drawMotionArc(px, py, len, ang, col) {
    const dir = ang >= 0 ? -1 : 1;
    const mag = Math.abs(ang);
    if (mag < 0.14) return;
    const count = mag > 0.26 ? 6 : 3;
    for (let k = 1; k <= count; k++) {
      const a = ang + dir * k * 0.055;
      const sx = Math.round(px + Math.sin(a) * len);
      const sy = Math.round(py + Math.cos(a) * len);
      if (sx >= 2 && sx < size - 2 && sy >= 2 && sy < size - 2) {
        if (k % 2 === 1) data[sy * size + sx] = col;
      }
    }
  }

  const rodLen = 58;
  const maxAng = 0.34;
  const totalFrames = 48;

  return function(frame = 0) {
    data.set(bgSprite);
    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    const phase = (t / totalFrames) * Math.PI * 2;
    // Coupled beat resonance: 1 full energy exchange cycle (6 fast oscillations per loop)
    const fast = phase * 6;
    const envL = Math.cos(phase * 0.5); // starts big (1), goes to 0 at t=24
    const envR = Math.sin(phase * 0.5); // starts 0, peaks (1) at t=24
    // Keep periodic smoothly with full 2pi envelope over 48 frames (red peaks at 0, blue peaks at 24, red peaks at 48!)
    const angL = Math.sin(fast) * maxAng * Math.cos(phase * 0.5) * Math.abs(Math.cos(phase * 0.5));
    const angR = Math.sin(fast - 0.9) * maxAng * Math.sin(phase * 0.5) * Math.abs(Math.sin(phase * 0.5));

    // Better symmetric beat envelope so t=0..48 loops cleanly with exact wrap!
    const ampL = Math.cos(phase) * 0.5 + 0.5; // 1 -> 0 -> 1
    const ampR = 0.5 - Math.cos(phase) * 0.5; // 0 -> 1 -> 0
    const aL = Math.sin(fast) * (0.06 + 0.94 * ampL) * maxAng;
    const aR = -Math.sin(fast) * (0.06 + 0.94 * ampR) * maxAng;

    const bobLX = pivLX + Math.sin(aL) * rodLen;
    const bobLY = pivLY + Math.cos(aL) * rodLen;
    const bobRX = pivRX + Math.sin(aR) * rodLen;
    const bobRY = pivRY + Math.cos(aR) * rodLen;

    // Slight cast shadow ellipses on the wooden top face beneath each bob
    const shY = 119;
    for (const bx of [bobLX, bobRX]) {
      const sCx = Math.round(bx);
      for (let dx = -10; dx <= 10; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          if (dx * dx / 100 + dy * dy / 2.4 <= 1) {
            const x = sCx + dx, y = shY + dy;
            if (x > 25 && x < 139) data[y * size + x] = (dx * dx < 36) ? darkWoodR[0] : darkWoodR[1];
          }
        }
      }
    }

    // Subtle energy pulse along coupling brass rod from active side toward receiving side
    const wavePos = 61 + (ampR) * 42;
    for (let x = 58; x <= 106; x++) {
      const d = Math.abs(x - wavePos);
      if (d < 4) data[41 * size + x] = brassR[6];
      else if (d < 7) data[41 * size + x] = brassR[5];
    }

    // Slight resonance sway of coupling rod sag
    drawMotionArc(pivLX, pivLY, rodLen + 2, aL, hex("#ff9f94"));
    drawMotionArc(pivRX, pivRY, rodLen + 2, aR, hex("#98d7ff"));

    // Twin V-cords for stability look (matching scientific resonance pendulum!)
    drawCord(pivLX - 6, pivLY + 1, bobLX, bobLY - bobR + 1, steelR[5], steelR[1]);
    drawCord(pivLX + 6, pivLY + 1, bobLX, bobLY - bobR + 1, steelR[4], steelR[0]);
    drawCord(pivRX - 6, pivRY + 1, bobRX, bobRY - bobR + 1, steelR[5], steelR[1]);
    drawCord(pivRX + 6, pivRY + 1, bobRX, bobRY - bobR + 1, steelR[4], steelR[0]);

    // Foreground brass clamps at cord tops
    for (const [cx, cy] of [[pivLX - 6, pivLY + 1], [pivLX + 6, pivLY + 1], [pivRX - 6, pivRY + 1], [pivRX + 6, pivRY + 1]]) {
      const ix = Math.round(cx), iy = Math.round(cy);
      data[iy * size + ix] = brassR[6];
      data[(iy + 1) * size + ix] = brassR[3];
    }

    // Bobs
    drawBob(bobLX, bobLY, redR, aL);
    drawBob(bobRX, bobRY, blueR, aR);

    // Center pivot bolts over cords
    for (let i = 0; i < size * size; i++) {
      if (fgOcc[i]) data[i] = fgRaw[i];
    }

    // Subtle specular glint moving across brass bar
    const glintX = 36 + Math.round((t / totalFrames) * 90);
    if (glintX > 36 && glintX < 126 && t % 2 === 0) {
      data[31 * size + glintX] = brassR[6];
      data[32 * size + glintX + 1] = brassR[6];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return resonance_twin_pendulum_hi;
},
function(){
const lava_rope_pahoehoe_pad_hi = (() => {
  // 縄模様に固まった溶岩の岩床　12fps・48コマ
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
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) {
    return smoothNoise(x, y) * 0.55 + smoothNoise(x * 2.1 + 3.1, y * 2.1 - 1.7) * 0.30 + smoothNoise(x * 4.3, y * 4.3) * 0.15;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#120915"), outM = hex("#26122c"), outL = hex("#45234b");
  const rockR = ["#160c1d","#24132e","#361d42","#4c2a59","#653b73","#82518e","#a270aa","#c69bcb"].map(hex);
  const sideR = ["#120916","#1d0f24","#2b1634","#3c2047","#512c5d","#693c74"].map(hex);
  const magmaR = ["#420a18","#751218","#ab1e14","#d93910","#f76112","#ff911e","#ffc83d","#fff196","#fffbe0"].map(hex);

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.5 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }

  function distToSeg(px, py, ax, ay, bx, by) {
    const abx = bx - ax, aby = by - ay;
    const len2 = abx * abx + aby * aby || 1;
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / len2, 0, 1);
    return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
  }

  // Main magma fissure network across the coiled lava top
  const fissures = [
    [34, 53, 59, 57], [59, 57, 81, 66], [81, 66, 102, 57], [102, 57, 128, 52],
    [81, 66, 84, 86], [84, 86, 74, 104],
    [59, 57, 48, 78], [48, 78, 34, 85],
    [102, 57, 113, 76], [113, 76, 130, 83],
    [84, 86, 101, 98], [81, 66, 75, 43]
  ];

  function fissureDist(x, y) {
    // Organic jitter warp on coords so cracks look jagged & volcanic
    const wx = x + (smoothNoise(x * 0.14, y * 0.14) - 0.5) * 6.5;
    const wy = y + (smoothNoise(x * 0.14 + 5.3, y * 0.14 - 3.7) - 0.5) * 5.2;
    let m = 999;
    for (let i = 0; i < fissures.length; i++) {
      const f = fissures[i];
      const d = distToSeg(wx, wy, f[0], f[1], f[2], f[3]);
      if (d < m) m = d;
    }
    return m;
  }

  // Precompute geometry & buffers
  const baseBuf = new Uint32Array(size * size);
  const crackDist = new Float32Array(size * size);
  const crackHeat = new Float32Array(size * size); // 0 = rock, >0 = emissive intensity
  const occ = new Uint8Array(size * size);
  const isTop = new Uint8Array(size * size);
  const topYArr = new Int16Array(size);
  const botYArr = new Int16Array(size);

  // Irregular rock pad silhouette matching organic basalt island (approx x=14..150, y=22..142 -> ~81% occ!)
  const cx = 82, cy = 67;
  for (let y = 14; y < size - 14; y++) {
    for (let x = 10; x < size - 10; x++) {
      const dx = (x - cx) / 63.5;
      const dy = (y - cy) / 42.5;
      const ang = Math.atan2(dy, dx);
      const r = Math.hypot(dx, dy);
      const lobe = 1.0 + 0.11 * Math.cos(ang * 3 + 0.6) + 0.08 * Math.sin(ang * 5 - 1.0) + (fbm(x * 0.07, y * 0.07) - 0.5) * 0.16;
      if (r <= lobe) {
        const idx = y * size + x;
        occ[idx] = 1;
        isTop[idx] = 1;
      }
    }
  }

  // Extrude vertical basalt cliff skirt downward underneath every bottom column edge!
  for (let x = 10; x < size - 10; x++) {
    let minY = -1, maxY = -1;
    for (let y = 14; y < size - 14; y++) {
      if (isTop[y * size + x]) {
        if (minY < 0) minY = y;
        maxY = y;
      }
    }
    topYArr[x] = minY;
    botYArr[x] = maxY;
    if (maxY < 0) continue;
    const skirtH = Math.round(32 + 10 * Math.sin(x * 0.11) + (smoothNoise(x * 0.12, 3.3) - 0.5) * 14);
    for (let sy = maxY + 1; sy <= Math.min(size - 16, maxY + skirtH); sy++) {
      const idx = sy * size + x;
      if (!occ[idx]) occ[idx] = 1;
    }
  }

  // Fill coiled pahoehoe rope texture on top + jagged obsidian cliff flutes on side
  for (let y = 14; y < size - 14; y++) {
    for (let x = 10; x < size - 10; x++) {
      const idx = y * size + x;
      if (!occ[idx]) continue;

      if (isTop[idx]) {
        // Warped flow coordinate creates authentic coiled rope arcs!
        const dx = x - cx, dy = (y - cy) * 1.38;
        const rad = Math.hypot(dx, dy);
        const warp = fbm(x * 0.055, y * 0.055) * 14.0;
        const ropePhase = (rad + warp + 0.18 * x) * 0.62;
        const rope = Math.sin(ropePhase);
        const ropeRidge = Math.pow(Math.max(0, rope * 0.5 + 0.5), 0.72);
        const slope = Math.cos(ropePhase);

        const dCrack = fissureDist(x, y);
        crackDist[idx] = dCrack;

        // Glossy cool-violet specular sheen from upper-left across curved lava ropes
        const normX = -slope * 0.55 + (fbm(x * 0.18, y * 0.18) - 0.5) * 0.35;
        const normY = -slope * 0.65 - (y - cy) / 90;
        let lum = 0.22 + ropeRidge * 0.44 + normX * -0.18 + normY * -0.22;
        // Sharp obsidian glass specular glint on convex rope crests
        if (ropeRidge > 0.80 && smoothNoise(x * 0.22, y * 0.22) > 0.32 && dCrack > 4.5) {
          lum += 0.30;
        }
        // Subtle basalt edge cooling lip
        if (y + 1 < size && !isTop[(y + 1) * size + x]) lum += 0.20;
        if (x + 1 < size && !occ[idx + 1]) lum -= 0.18;
        if (x - 1 >= 0 && !occ[idx - 1]) lum += 0.10;
        if (y - 1 >= 0 && !occ[idx - size]) lum += 0.14;

        // Warm rim glow baked subtly around fissures (enhanced dynamically per frame)
        if (dCrack < 8.5) {
          crackHeat[idx] = clamp(1 - dCrack / 8.5, 0, 1);
        }
        baseBuf[idx] = pick(rockR, lum, x, y, 0.48);
      } else {
        // Side cliff skirt: vertical columnar basalt fractures + downward taper shade
        const maxTop = botYArr[x];
        const depth = y - maxTop;
        const colNoise = smoothNoise(x * 0.28, 1.7);
        const groove = Math.sin(x * 0.48 + colNoise * 2.5);
        const crackV = groove < -0.68 ? -0.26 : groove > 0.72 ? 0.18 : 0;
        const chip = fbm(x * 0.16, y * 0.14);
        let lum = 0.52 - depth * 0.011 + crackV + (chip - 0.5) * 0.26;
        if (depth <= 2) lum += 0.22; // lip bevel highlight
        // Vertical glowing magma drip seep in two fissures along front cliff!
        let seep = 999;
        if (Math.abs(x - 75) < 7 && y > maxTop && y < maxTop + 26) {
          seep = Math.abs(x - 75 + Math.sin(y * 0.28) * 2.2) + (y - maxTop) * 0.14;
        }
        if (Math.abs(x - 110) < 6 && y > maxTop && y < maxTop + 20) {
          seep = Math.min(seep, Math.abs(x - 110 - Math.sin(y * 0.3) * 1.8) + (y - maxTop) * 0.18);
        }
        if (seep < 4.5) {
          crackDist[idx] = seep + 0.6;
          crackHeat[idx] = clamp(1 - seep / 4.5, 0, 1) * 0.85;
        } else {
          crackDist[idx] = 999;
        }
        baseBuf[idx] = pick(sideR, lum, x, y, 0.45);
      }
    }
  }

  // Selective tinted plum-black outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = baseBuf[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 102 ? outD : y < 52 ? outL : outM;
      }
    }
  }
  // Extra bottom lip grounding thickness
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 108 && occ[i - size] && !occ[i + size]) sprite[i] = outD;
    }
  }

  // Tiny drifting ash/ember motes seeded deterministically
  const sparks = [
    { x: 62, y0: 59, sp: 1.0, ph: 0.0, sw: 3 },
    { x: 82, y0: 68, sp: 1.0, ph: 0.25, sw: 4 },
    { x: 100, y0: 61, sp: 1.0, ph: 0.52, sw: 3 },
    { x: 75, y0: 96, sp: 1.0, ph: 0.72, sw: 3 },
    { x: 52, y0: 76, sp: 1.0, ph: 0.38, sw: 2 },
    { x: 112, y0: 76, sp: 1.0, ph: 0.85, sw: 3 }
  ];

  const totalFrames = 48;
  return function(frame = 0) {
    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    const phase = (t / totalFrames) * Math.PI * 2;
    const breath = 0.5 + 0.5 * Math.sin(phase);
    const flicker = 0.5 + 0.5 * Math.sin(phase * 3 + 0.7);
    const heatMul = 0.72 + 0.28 * breath + 0.08 * flicker;

    data.set(sprite);

    for (let y = 14; y < size - 14; y++) {
      for (let x = 10; x < size - 10; x++) {
        const idx = y * size + x;
        const h = crackHeat[idx];
        if (h <= 0) continue;
        const d = crackDist[idx];
        const wave = 0.82 + 0.18 * Math.sin(phase * 2 + x * 0.11 - y * 0.09);
        const eff = clamp((1 - d / (5.2 + 2.4 * breath)) * wave * heatMul, 0, 1);
        if (d < 1.35 + breath * 0.55) {
          // Bright molten white-yellow-orange core
          const core = clamp(0.68 + (1 - d / 2.2) * 0.34 * heatMul, 0, 1);
          data[idx] = pick(magmaR, core, x, y, 0.35);
        } else if (d < 3.1 + breath * 1.1) {
          const mid = clamp(0.32 + eff * 0.62, 0, 1);
          data[idx] = pick(magmaR, mid, x, y, 0.48);
        } else if (h > 0.22) {
          // Warm crimson-amber reflection creeping onto adjacent obsidian coils
          const glow = clamp(h * (0.40 + 0.32 * breath), 0, 1);
          if (glow > 0.32 || ((x + y) & 1) === 0) {
            data[idx] = pick(magmaR, glow * 0.42, x, y, 0.5);
          }
        }
      }
    }

    // Rising subtle ember sparks that stay cleanly inside canvas (y >= 20)
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      const u = ((t / totalFrames) * s.sp + s.ph) % 1;
      if (u > 0.82) continue;
      const sx = Math.round(s.x + Math.sin(u * Math.PI * 3 + i) * s.sw);
      const sy = Math.round(s.y0 - u * 28);
      if (sx < 14 || sx >= size - 14 || sy < 18 || sy >= size - 18) continue;
      const col = u < 0.26 ? magmaR[7] : u < 0.56 ? magmaR[5] : magmaR[3];
      data[sy * size + sx] = col;
      if (u < 0.32) {
        data[sy * size + sx + 1] = magmaR[6];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lava_rope_pahoehoe_pad_hi;
},
function(){
const capsule_chute_drop_hi = (() => {
  // 出口に転がるガチャカプセル　12fps・48コマ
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
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#182530"), outM = hex("#263c48"), outL = hex("#3b606c");
  const tealR = ["#164751","#1f6570","#2d8b96","#44b3ba","#6fd3d3","#9feae5","#cffaf6"].map(hex);
  const creamR = ["#6e645c","#8f857b","#b3a89d","#d4cac0","#ece4dc","#f9f4ee","#fffdf9"].map(hex);
  const redR = ["#54111c","#851b27","#bd2a33","#e34446","#f66f69","#ffa39b","#ffd7d2"].map(hex);
  const glassR = ["#2e6678","#4b92a8","#76c0d3","#a8e0ee","#d7f5fc","#f4fdff"].map(hex);
  const steelR = ["#2d3b46","#4a5d6c","#708697","#9ab0bf","#c7d7e2","#eef6fb"].map(hex);
  const sparkCol = [hex("#fff7b2"), hex("#ffd447"), hex("#8df5ff"), hex("#ffffff")];

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.5 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }
  function put(buf, occ, x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    buf[i] = col;
    if (occ) occ[i] = 1;
  }

  // Static chute geometry: vintage Japanese arcade gachapon exit chute!
  // Occupancy: x=24..140 (117px), y=18..144 (127px -> ~77%!)
  const backRaw = new Uint32Array(size * size);
  const backOcc = new Uint8Array(size * size);

  // Subtle floor shadow under base
  for (let x = 28; x <= 140; x++) {
    for (let y = 139; y <= 142; y++) {
      if (y === 142 && (x < 34 || x > 134)) continue;
      if ((x + y) % 2 === 0 || y < 141) put(backRaw, backOcc, x, y, hex("#162129"));
    }
  }

  // Chute slope function: upper entry lip left-top (x=42, y=56) curves smoothly into exit tray (x=136, y=126)
  function deckY(x) {
    if (x <= 46) return 60;
    if (x >= 106) return 118 + Math.min(4, (x - 106) * 0.10);
    const u = (x - 46) / 60;
    // Smooth eased concave arcade slide curve
    return 60 + 58 * (u * 0.78 + Math.sin(u * Math.PI * 0.5) * 0.22);
  }

  // Cream vertical pillar support housing on left side (x=28..58, y=24..138)
  for (let y = 26; y <= 138; y++) {
    for (let x = 28; x <= 56; x++) {
      const u = (x - 28) / 28;
      const v = (y - 26) / 112;
      const tex = smoothNoise(x * 0.2, y * 0.2);
      // Recessed side panel shadow
      let lum = 0.78 - u * 0.28 + (1 - v) * 0.08 + (tex - 0.5) * 0.06;
      if (x >= 34 && x <= 48 && y >= 78 && y <= 126) {
        lum -= 0.16;
        if (x === 34 || y === 78) lum -= 0.12;
        if (x === 48 || y === 126) lum += 0.12;
      }
      // Top teal dispenser arch header
      if (y <= 34) {
        put(backRaw, backOcc, x, y, pick(tealR, 0.72 - u * 0.24 + (y === 26 ? 0.18 : 0), x, y, 0.35));
      } else {
        put(backRaw, backOcc, x, y, pick(creamR, lum, x, y, 0.35));
      }
    }
  }
  // Curved dispenser mouth opening arch at top left (x=34..54, y=35..66)
  for (let y = 34; y <= 68; y++) {
    for (let x = 28; x <= 54; x++) {
      const dx = (x - 42) / 12, dy = (y - 50) / 16;
      if (dx * dx + dy * dy <= 1.0 && x >= 32) {
        put(backRaw, backOcc, x, y, pick(steelR, 0.14 + Math.max(0, dy) * 0.18, x, y, 0.3));
      }
    }
  }
  // Upper teal canopy lip over mouth
  for (let y = 20; y <= 34; y++) {
    for (let x = 24; x <= 60; x++) {
      const corner = (y === 20 && (x < 28 || x > 56)) || (y === 21 && (x < 26 || x > 58));
      if (corner) continue;
      const u = (x - 24) / 36;
      const v = (y - 20) / 14;
      let lum = 0.85 - v * 0.26 - u * 0.18;
      if (y <= 22) lum += 0.12;
      if (y >= 32) lum -= 0.18;
      put(backRaw, backOcc, x, y, pick(tealR, lum, x, y, 0.32));
    }
  }
  // Back translucent acrylic wall behind slide rail (runs along slope, height 22px)
  for (let x = 50; x <= 122; x++) {
    const base = Math.round(deckY(x));
    for (let y = base - 22; y <= base - 4; y++) {
      if (y < 24 || y > 134) continue;
      const u = (x - 50) / 72;
      const v = (y - (base - 22)) / 18;
      const stripe = ((x + y) % 14 < 2) ? 0.15 : 0;
      const lum = 0.56 + (1 - v) * 0.22 - u * 0.14 + stripe;
      put(backRaw, backOcc, x, y, pick(glassR, lum, x, y, 0.4));
    }
    // Top brushed rim of back acrylic wall
    put(backRaw, backOcc, x, base - 22, tealR[5]);
    put(backRaw, backOcc, x, base - 21, tealR[3]);
  }

  // Solid underside cream support wedge beneath chute slope
  for (let x = 54; x <= 136; x++) {
    const dy = Math.round(deckY(x));
    const bot = x < 64 ? 138 : Math.min(138, dy + 20);
    for (let y = dy + 4; y <= bot; y++) {
      const v = (y - (dy + 4)) / Math.max(1, bot - (dy + 4));
      let lum = 0.50 - v * 0.26;
      if (y > dy + 4 && y < dy + 8) lum -= 0.16; // underside overhang shadow
      if (x > 96 && x < 126 && y > dy + 10) lum -= 0.10;
      put(backRaw, backOcc, x, y, pick(creamR, lum, x, y, 0.35));
    }
  }
  // Stepped red-accented bottom exit bumper base (x=76..138, y=126..139)
  for (let y = 122; y <= 139; y++) {
    for (let x = 76; x <= 138; x++) {
      if (x > 134 && y < 125) continue;
      if (y < 125 && x < 98) continue;
      const v = (y - 122) / 17;
      if (y >= 127 && y <= 130) {
        put(backRaw, backOcc, x, y, pick(redR, 0.72 - v * 0.25 + (x > 128 ? 0.14 : 0), x, y, 0.35));
      } else if (y >= 134) {
        put(backRaw, backOcc, x, y, pick(tealR, 0.38 - (y - 134) * 0.05, x, y, 0.32));
      } else {
        put(backRaw, backOcc, x, y, pick(creamR, 0.76 - v * 0.35, x, y, 0.32));
      }
    }
  }
  // Diagonal teal textured slide deck with bright center guide ribs
  for (let x = 44; x <= 136; x++) {
    const base = Math.round(deckY(x));
    for (let y = base - 5; y <= base + 6; y++) {
      const k = y - (base - 5);
      let lum = 0.76 - k * 0.05;
      if (k === 1 || k === 2) lum = 0.90; // bright sliding ridge
      if (k === 5 || k === 6) lum = 0.32; // deep guide flange
      // Crisp scrolling chevron-dot grip texture along the slide floor
      if (k >= 2 && k <= 4 && (x % 6 < 2)) lum += 0.10;
      const col = (x > 126 && k >= 2 && k <= 5) ? pick(redR, lum, x, y, 0.3) : pick(tealR, lum, x, y, 0.35);
      put(backRaw, backOcc, x, y, col);
    }
  }
  // Foreground pillar left foot trim
  for (let y = 132; y <= 139; y++) {
    for (let x = 25; x <= 58; x++) {
      const lum = 0.56 - (y - 132) * 0.06;
      put(backRaw, backOcc, x, y, pick(tealR, lum, x, y, 0.3));
    }
  }
  // Brass rivets on cream frame
  for (const [rx, ry] of [[31, 74], [52, 74], [31, 130], [52, 130], [102, 134], [128, 134]]) {
    put(backRaw, backOcc, rx, ry, steelR[5]);
    put(backRaw, backOcc, rx + 1, ry, steelR[3]);
    put(backRaw, backOcc, rx, ry + 1, steelR[2]);
    put(backRaw, backOcc, rx + 1, ry + 1, steelR[1]);
  }

  // Outlined static chute
  const backSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (backOcc[i]) { backSprite[i] = backRaw[i]; continue; }
      if (backOcc[i - 1] || backOcc[i + 1] || backOcc[i - size] || backOcc[i + size]) {
        backSprite[i] = y > 122 ? outD : y < 44 ? outL : outM;
      }
    }
  }

  // Foreground glossy low acrylic lip edge (drawn OVER rolling capsule bottom)
  const frontLipMask = new Uint8Array(size * size);
  const frontLipCol = new Uint32Array(size * size);
  for (let x = 44; x <= 134; x++) {
    const base = Math.round(deckY(x));
    for (let k = 0; k < 5; k++) {
      const y = base + 2 + k;
      if (y < 2 || y >= size - 2) continue;
      const i = y * size + x;
      frontLipMask[i] = 1;
      frontLipCol[i] = k === 0 ? glassR[5] : k === 1 ? glassR[3] : k === 2 ? tealR[4] : k === 3 ? tealR[2] : outM;
    }
    // Red stop lip cap at right exit
    if (x >= 131) {
      for (let y = base - 9; y <= base + 4; y++) {
        if (y < 2 || y >= size - 2) continue;
        const i = y * size + x;
        frontLipMask[i] = 1;
        frontLipCol[i] = x === 134 ? outD : (y < base - 5 ? redR[5] : redR[3]);
      }
    }
  }

  // Draw rotating translucent red-and-white two-tone gachapon capsule
  const capR = 14.5;
  function drawCapsule(cx, cy, spin) {
    const ox = Math.round(cx), oy = Math.round(cy);
    const cos = Math.cos(spin), sin = Math.sin(spin);
    const minX = Math.max(2, ox - 17), maxX = Math.min(size - 3, ox + 17);
    const minY = Math.max(2, oy - 17), maxY = Math.min(size - 3, oy + 17);
    const r2 = capR * capR;
    const out2 = (capR + 1.2) * (capR + 1.2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > out2) continue;
        const idx = y * size + x;
        if (d2 > r2) {
          data[idx] = dy > 3 ? outD : outM;
          continue;
        }
        const nx = dx / capR, ny = dy / capR;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        // Rotate split equator plane
        const ry = -nx * sin + ny * cos;
        const diff = clamp(0.24 + nz * 0.44 - nx * 0.30 - ny * 0.34, 0, 1);
        const hx = nx + 0.34, hy = ny + 0.38, hz = nz - 0.86;
        const spec = Math.max(0, 1 - (hx * hx + hy * hy + hz * hz) * 3.5);
        // Center seam groove
        if (Math.abs(ry) < 0.085) {
          data[idx] = ry < 0 ? creamR[4] : redR[1];
          continue;
        }
        if (ry < 0) {
          // Red translucent upper shell with bright plastic reflection
          const prizeGlow = (Math.hypot(nx + 0.1, ny - 0.18) < 0.38 && nz > 0.5) ? 0.10 : 0;
          const lum = diff * 0.78 + spec * 0.50 + prizeGlow;
          data[idx] = pick(redR, lum, x, y, 0.4);
        } else {
          // Translucent frosted white/ice lower shell showing subtle inner toy hint
          const innerToy = Math.hypot(nx - 0.12, ny - 0.25) < 0.32 ? 0.18 : 0;
          if (innerToy > 0 && ry > 0.20 && ((x + y) & 1) === 0) {
            data[idx] = hex("#f0cf65");
          } else {
            const lum = 0.22 + diff * 0.68 + spec * 0.38;
            data[idx] = pick(creamR, lum, x, y, 0.42);
          }
        }
        // Crisp glossy reflection crescent on upper-left dome
        if (nx > -0.60 && nx < -0.18 && ny > -0.64 && ny < -0.14) {
          const gd = Math.hypot((nx + 0.39) * 1.15, (ny + 0.39) * 0.9);
          if (gd < 0.20) data[idx] = hex("#ffffff");
          else if (gd < 0.29 && ((x + y) & 1) === 0) data[idx] = glassR[5];
        }
      }
    }
  }

  function drawSparkle(cx, cy, rad, col) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (cx < 3 || cx >= size - 3 || cy < 3 || cy >= size - 3) return;
    data[cy * size + cx] = hex("#ffffff");
    for (let k = 1; k <= rad; k++) {
      const c = k <= 1 ? hex("#ffffff") : col;
      if (cy - k >= 0) data[(cy - k) * size + cx] = c;
      if (cy + k < size) data[(cy + k) * size + cx] = c;
      if (cx - k >= 0) data[cy * size + (cx - k)] = c;
      if (cx + k < size) data[cy * size + (cx + k)] = c;
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    data.set(backSprite);
    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    const u = t / totalFrames;

    let capX, capY, spin;
    if (u < 0.14) {
      // Emerging from dark dispenser arch at upper-left
      const p = u / 0.14;
      capX = 39 + p * 12;
      capY = 46 + p * 3;
      spin = p * 1.4;
    } else if (u < 0.62) {
      // Accelerating down curved acrylic slide!
      const p = (u - 0.14) / 0.48;
      const eased = p * p * 0.55 + p * 0.45;
      capX = 51 + eased * 66;
      capY = deckY(capX) - capR + 2;
      spin = 1.4 + eased * Math.PI * 3.0;
    } else if (u < 0.78) {
      // Hits tray stop bumper, bounces lightly twice, lands!
      const p = (u - 0.62) / 0.16;
      const hop = Math.abs(Math.sin(p * Math.PI * 2)) * (1 - p) * 10;
      capX = 117 + Math.sin(p * Math.PI * 0.5) * 3;
      capY = deckY(capX) - capR + 2 - hop;
      spin = 1.4 + Math.PI * 3.0 + p * 0.9;
    } else {
      // Rests gently sparkling with tiny settle wobble, ready for loop
      const p = (u - 0.78) / 0.22;
      capX = 120 - Math.sin(p * Math.PI) * 1.5;
      capY = deckY(capX) - capR + 2;
      spin = 1.4 + Math.PI * 3.0 + 0.9 + Math.sin(p * Math.PI * 2) * 0.12;
    }

    // Contact shadow on chute deck beneath capsule
    const shY = Math.round(deckY(capX));
    for (let dx = -10; dx <= 10; dx++) {
      const sx = Math.round(capX + dx);
      if (sx > 44 && sx < 131 && shY - 1 >= 0 && shY - 1 < size) {
        data[(shY - 1) * size + sx] = Math.abs(dx) < 6 ? tealR[0] : tealR[1];
      }
    }

    // Draw capsule
    drawCapsule(capX, capY, spin);

    // Draw front translucent lip OVER lower edge of capsule
    for (let i = 0; i < size * size; i++) {
      if (frontLipMask[i]) data[i] = frontLipCol[i];
    }

    // Subtle specular sweep along back acrylic wall
    const shineX = 54 + Math.round(((t * 1.4) % 66));
    const syBase = Math.round(deckY(shineX));
    for (let k = 0; k < 14; k++) {
      const sx = shineX + Math.round(k * 0.35);
      const sy = syBase - 19 + k;
      if (sx > 50 && sx < 120 && sy > 24 && sy < 134 && data[sy * size + sx] === glassR[2]) {
        data[sy * size + sx] = glassR[5];
      }
    }

    // Starlight burst pops when capsule lands at exit (u=0.62..0.92)!
    if (u >= 0.61 && u <= 0.92) {
      const p = (u - 0.61) / 0.31;
      const spread = p * 18;
      const rad = p < 0.35 ? 4 : p < 0.7 ? 2 : 1;
      drawSparkle(capX - 10 - spread * 0.5, capY - 12 - spread * 0.6, rad, sparkCol[0]);
      drawSparkle(capX + 12 + spread * 0.45, capY - 10 - spread * 0.5, rad - 1 > 0 ? rad - 1 : 1, sparkCol[2]);
      drawSparkle(capX + 2, capY - 17 - spread * 0.7, rad, sparkCol[1]);
      if (p < 0.55) {
        drawSparkle(capX + 14 + spread * 0.3, capY + 2 - spread * 0.1, 2, sparkCol[3]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return capsule_chute_drop_hi;
},
function(){
const wooden_sorting_bus_toy_hi = (() => {
  // 形ブロックが入る木製型はめバス　12fps・48コマ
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
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#1d1626"), outM = hex("#362635"), outL = hex("#593d3f");
  const yellowR = ["#7a4814","#a66619","#d08a22","#eba92c","#f9c944","#ffdf69","#fff0a6"].map(hex);
  const blueR = ["#162d5b","#204586","#2d62b3","#4284dc","#66a8f5","#98cbff","#cbe6ff"].map(hex);
  const starR = ["#5d1622","#8f2331","#c23642","#e65156","#f97a75","#ffaaa2","#ffd9d4"].map(hex);
  const woodR = ["#5b3a24","#7a5032","#9c6942","#be8757","#d9a774","#edc596"].map(hex);
  const tireR = ["#161822","#252836","#383d50","#51586f","#717a94"].map(hex);
  const glassR = ["#52829b","#7fb0c7","#add4e6","#d7eef8","#f2fbff"].map(hex);
  const cavityR = ["#201414","#33201b","#4a2e23"].map(hex);

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.5 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }
  function put(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    data[y * size + x] = col;
  }

  // Painted beechwood texture helper
  function paintGrain(x, y, horiz) {
    const n = horiz ? smoothNoise(x * 0.08, y * 0.45) : smoothNoise(x * 0.45, y * 0.08);
    return (Math.sin((horiz ? y : x) * 0.45 + n * 3.8) * 0.055) + (n - 0.5) * 0.08;
  }

  // Point-in-shape tests for sorting holes: circle, triangle, square
  function inCircle(x, y, cx, cy, r) { return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r; }
  function inTri(x, y, cx, cy, r) {
    const dy = (y - (cy - r)) / (r * 1.9);
    if (dy < 0 || dy > 1) return false;
    return Math.abs(x - cx) <= dy * r * 1.1;
  }
  function inSquare(x, y, cx, cy, r) { return Math.abs(x - cx) <= r && Math.abs(y - cy) <= r; }

  // Sharp crisp 5-pointed star polygon SDF (exact half-plane distance approximation!)
  const starPts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? 22.5 : 9.2;
    starPts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
  }
  function starSDF(px, py) {
    let minD = 9999;
    let inside = false;
    for (let i = 0, j = 9; i < 10; j = i++) {
      const xi = starPts[i][0], yi = starPts[i][1];
      const xj = starPts[j][0], yj = starPts[j][1];
      const intersect = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (intersect) inside = !inside;
      const ex = xj - xi, ey = yj - yi;
      const t = clamp(((px - xi) * ex + (py - yi) * ey) / (ex * ex + ey * ey), 0, 1);
      const d = Math.hypot(px - (xi + ex * t), py - (yi + ey * t));
      if (d < minD) minD = d;
    }
    return inside ? -minD : minD;
  }

  // Static bus body buffer (x=22..142 = 121px, y=24..134 = 111px)
  const busRaw = new Uint32Array(size * size);
  const busOcc = new Uint8Array(size * size);
  function putBus(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    busRaw[i] = col;
    busOcc[i] = 1;
  }

  // Slight 3/4 side view: roof blue top panel (y=58..69), yellow side panel (y=69..104), blue skirt bumper (y=104..119)
  for (let y = 55; y <= 119; y++) {
    for (let x = 22; x <= 140; x++) {
      // Gently rounded toy bus silhouette corners (beechwood chamfer)
      const leftCorner = (y < 63 && x < 29 && Math.hypot(x - 29, y - 63) > 7.5);
      const rightSlope = (y < 69 && x > 128 && (x - 128) + (69 - y) * 0.9 > 13.5);
      const rightBottom = (y > 113 && x > 134 && Math.hypot(x - 134, y - 113) > 6.5);
      const leftBottom = (y > 113 && x < 28 && Math.hypot(x - 28, y - 113) > 6.5);
      if (leftCorner || rightSlope || rightBottom || leftBottom) continue;

      const u = (x - 22) / 118;
      const g = paintGrain(x, y, true);

      if (y < 69) {
        // Sloped top painted blue roof panel with chamfer highlights
        const v = (y - 55) / 14;
        let lum = 0.78 - v * 0.20 - u * 0.10 + g;
        if (y <= 57) lum += 0.18;
        if (y >= 67) lum -= 0.14;
        // Dark sorting slot recessed on roof where star block emerges
        if (y >= 56 && y <= 60 && x >= 60 && x <= 96) {
          lum = 0.10;
        }
        putBus(x, y, pick(blueR, lum, x, y, 0.35));
      } else if (y < 103) {
        // Bright sunny painted yellow side panel with fine beechwood grain
        const v = (y - 69) / 34;
        let lum = 0.78 - v * 0.18 - u * 0.08 + g;
        if (y <= 71) lum += 0.14;
        if (y >= 100) lum -= 0.16;

        // Subtle side trim line
        if (y === 70) lum = 0.88;
        // Driver front glass pane (right side x=116..136, y=73..94)
        if (x >= 116 && x <= 136 && y >= 73 && y <= 94) {
          const rx = (x - 116) / 20, ry = (y - 73) / 21;
          const bdr = (x === 116 || y === 73 || x === 136 || y === 94);
          if (bdr) {
            putBus(x, y, pick(blueR, 0.45, x, y, 0.2));
          } else {
            let gl = 0.56 - ry * 0.24 - rx * 0.10;
            if (Math.abs((x - 118) + (y - 75) - 10) < 3) gl += 0.32;
            putBus(x, y, pick(glassR, gl, x, y, 0.3));
          }
          continue;
        }

        // Sorting cutout holes: Circle (41, 86), Triangle (70, 86), Square (98, 86)
        const cIn = inCircle(x, y, 41, 86, 10.5);
        const tIn = inTri(x, y, 70, 86, 10.5);
        const sIn = inSquare(x, y, 98, 86, 9.2);
        if (cIn || tIn || sIn) {
          // Recessed wooden thickness rim along top/left edges of hole!
          const bevel = (cIn && !inCircle(x - 2, y - 2, 41, 86, 10.5)) ||
                        (tIn && !inTri(x - 2, y - 2, 70, 86, 10.5)) ||
                        (sIn && !inSquare(x - 2, y - 2, 98, 86, 9.2));
          if (bevel) {
            putBus(x, y, pick(woodR, 0.62 - (y - 75) * 0.015, x, y, 0.3));
          } else {
            putBus(x, y, pick(cavityR, 0.30 + ((y - 76) / 22) * 0.38, x, y, 0.4));
          }
          continue;
        }

        putBus(x, y, pick(yellowR, lum, x, y, 0.38));
      } else {
        // Lower painted blue chassis & rounded wooden bumper
        const v = (y - 103) / 16;
        let lum = 0.68 - v * 0.30 + g;
        if (y === 103) lum = 0.85;
        if (y >= 116) lum -= 0.16;
        // Thin yellow accent pinstripe
        if (y >= 106 && y <= 107 && x > 26 && x < 134) {
          putBus(x, y, pick(yellowR, 0.80 - u * 0.12, x, y, 0.25));
        } else {
          putBus(x, y, pick(blueR, lum, x, y, 0.38));
        }
      }
    }
  }

  // Cute round front headlight bumper on right nose (x=137..143, y=99..110)
  for (let y = 98; y <= 112; y++) {
    for (let x = 135; x <= 144; x++) {
      const dx = x - 139, dy = y - 105;
      if (dx * dx + dy * dy <= 22) {
        if (y < 107) putBus(x, y, pick(yellowR, 0.90 - Math.abs(dy) * 0.06, x, y, 0.2));
        else putBus(x, y, pick(woodR, 0.55 - (y - 106) * 0.06, x, y, 0.25));
      }
    }
  }
  // Wooden front pull-knob eyelet on bottom-right bumper
  for (let y = 111; y <= 117; y++) {
    for (let x = 138; x <= 144; x++) {
      if ((x - 140) * (x - 140) + (y - 114) * (y - 114) <= 10) {
        putBus(x, y, pick(woodR, 0.72 - (y - 111) * 0.1, x, y, 0.2));
      }
    }
  }

  // Outlined static bus
  const busSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (busOcc[i]) { busSprite[i] = busRaw[i]; continue; }
      if (busOcc[i - 1] || busOcc[i + 1] || busOcc[i - size] || busOcc[i + size]) {
        busSprite[i] = y > 108 ? outD : y < 62 ? outL : outM;
      }
    }
  }

  // Wooden rotating wheel drawer
  function drawWheel(cx, cy, spin) {
    const ox = Math.round(cx), oy = Math.round(cy);
    const R = 14.5, rimR = 8.6;
    for (let y = oy - 16; y <= oy + 16; y++) {
      for (let x = ox - 16; x <= ox + 16; x++) {
        if (x < 0 || x >= size || y < 0 || y >= size) continue;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R + 1.2) continue;
        const idx = y * size + x;
        if (d > R) { data[idx] = dy > 3 ? outD : outM; continue; }
        const ang = Math.atan2(dy, dx);
        if (d > rimR) {
          // Dark molded rubber tire with subtle spinning tread notches!
          const tread = Math.sin(ang * 10 + spin) > 0.35 ? 0.12 : 0;
          const lum = 0.56 - (dy / R) * 0.30 - (dx / R) * 0.16 + tread;
          data[idx] = pick(tireR, lum, x, y, 0.35);
        } else if (d > 3.2) {
          // Turned wooden hubcap with rotating painted spokes!
          const spoke = Math.cos(ang * 4 + spin);
          let lum = 0.68 - (dy / rimR) * 0.22 + (spoke > 0.55 ? 0.14 : -0.10);
          data[idx] = pick(yellowR, lum, x, y, 0.32);
        } else {
          // Natural wood axle peg
          const lum = 0.72 - (dy / 3.2) * 0.25 - (dx / 3.2) * 0.15;
          data[idx] = pick(woodR, lum, x, y, 0.25);
        }
      }
    }
  }

  // Coral-red wooden star block peeking/bobbing out of the roof slot
  function drawStarBlock(cx, cy, tilt) {
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    const ox = Math.round(cx), oy = Math.round(cy);
    for (let y = oy - 24; y <= oy + 14; y++) {
      for (let x = ox - 24; x <= ox + 24; x++) {
        // Clip cleanly at the roof slot lip so star enters/exits bus roof!
        if (y > 58) continue;
        if (x < 1 || x >= size - 1 || y < 1 || y >= size - 1) continue;
        const rx = (x - cx) * cos + (y - cy) * sin;
        const ry = -(x - cx) * sin + (y - cy) * cos;
        const d = starSDF(rx, ry);
        // Thick wooden side bevel offset right-down
        const dSide = starSDF(rx - 3.2, ry - 2.0);
        if (d > 1.3 && dSide > 1.3) continue;
        const idx = y * size + x;
        if (d > 0 && dSide > 0) {
          data[idx] = outM;
        } else if (d <= 0) {
          const g = smoothNoise(x * 0.24, y * 0.24);
          let lum = 0.68 - (ry / 22) * 0.34 - (rx / 22) * 0.18 + (g - 0.5) * 0.10;
          if (d > -2.0) lum += 0.16; // crisp painted chamfer edge highlight
          data[idx] = pick(starR, lum, x, y, 0.36);
        } else {
          // Extruded coral-wood thickness side
          data[idx] = pick(starR, 0.26 - (ry / 30) * 0.14, x, y, 0.3);
        }
      }
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    const phase = (t / totalFrames) * Math.PI * 2;
    const bounce = Math.round(Math.sin(phase * 2) * 1.4);
    const spin = phase * 2; // smooth full wheel rotation!
    const starLift = Math.sin(phase) * 7.5;
    const starTilt = Math.sin(phase * 2) * 0.14;

    // Ground shadow oval under bus
    const shY = 132;
    for (let x = 24; x <= 140; x++) {
      for (let y = shY - 1; y <= shY + 2; y++) {
        const edge = Math.min(x - 24, 140 - x);
        if (y === shY + 2 && edge < 12) continue;
        if (y === shY - 1 && edge < 6) continue;
        if ((x + y) % 2 === 0 || y < shY + 1) put(x, y, hex("#191421"));
      }
    }

    // Star block emerging above roof first (behind slot front lip)
    drawStarBlock(78, 46 + bounce - starLift, starTilt);

    // Blit bouncing bus body over star base
    for (let y = 0; y < size; y++) {
      const sy = y - bounce;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const c = busSprite[srcRow + x];
        if (c) data[dstRow + x] = c;
      }
    }

    // Subtle wooden front slot rim drawn crisp over star bottom
    const rimY = 58 + bounce;
    for (let x = 58; x <= 98; x++) {
      put(x, rimY, blueR[5]);
      put(x, rimY + 1, blueR[2]);
    }

    // Subtle warm wood glint on yellow body
    const glintX = 32 + Math.round((t / totalFrames) * 100);
    if (glintX > 32 && glintX < 112 && t % 3 === 0) {
      for (let k = 0; k < 5; k++) {
        const gx = glintX + k, gy = 71 + bounce + Math.floor(k * 0.5);
        if (gx < 114 && !inCircle(gx, gy, 41, 86 + bounce, 11) && !inTri(gx, gy, 70, 86 + bounce, 11) && !inSquare(gx, gy, 98, 86 + bounce, 10)) {
          data[gy * size + gx] = yellowR[6];
        }
      }
    }

    // Two rotating toy wheels anchored firmly to axle level (slight squash independent of bounce)
    drawWheel(48, 118, spin);
    drawWheel(116, 118, spin);

    // Small happy motion dust puff behind rear wheel
    if (t % 24 < 10) {
      const p = (t % 24) / 10;
      const px = Math.round(28 - p * 9), py = Math.round(126 - p * 6);
      const col = p < 0.5 ? hex("#f0eadc") : hex("#c4bdb0");
      put(px, py, col);
      if (p < 0.7) { put(px + 1, py, col); put(px, py - 1, col); }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_sorting_bus_toy_hi;
},
function(){
const mirror_prism_wand_hi = (() => {
  // 多面水晶が回るプリズム魔法杖　12fps・48コマ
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
  function lerpColor(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * t) | (Math.round(ag + (bg - ag) * t) << 8) | (Math.round(ab + (bb - ab) * t) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#182138"), outM = hex("#28365c"), outL = hex("#455d8f");
  const silverR = ["#2e3a54","#48587a","#6b7fa3","#94aacd","#c0d3ec","#e4f0fb","#ffffff"].map(hex);
  const cobaltR = ["#19234a","#243670","#334d99","#4a6ec2","#7098e6","#a6c6fa"].map(hex);
  const goldR = ["#52340f","#7f5217","#b27822","#dca230","#f6c94c","#ffe687","#fff8d1"].map(hex);
  const rainbow = [hex("#6cf2ff"), hex("#96b4ff"), hex("#e39cff"), hex("#ff9ed1"), hex("#ffeb85"), hex("#8cffcb")];

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.5 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }

  // Static wand shaft placed diagonally from bottom-left (28,136) up to prism socket (94,70)
  const shaftRaw = new Uint32Array(size * size);
  const shaftOcc = new Uint8Array(size * size);
  const x0 = 31, y0 = 133, x1 = 92, y1 = 72;
  const dxS = x1 - x0, dyS = y1 - y0;
  const lenS = Math.hypot(dxS, dyS);
  const ux = dxS / lenS, uy = dyS / lenS;
  const nx = -uy, ny = ux; // perpendicular pointing up-left

  for (let y = 58; y < size - 16; y++) {
    for (let x = 18; x < 112; x++) {
      const vx = x - x0, vy = y - y0;
      const along = vx * ux + vy * uy; // 0..lenS
      const across = vx * nx + vy * ny;
      if (along < -9 || along > lenS + 8) continue;

      let half = 5.0 - (along / lenS) * 1.1; // gracefully tapered wand handle
      let isGold = false, isCobalt = false, isPommel = false;
      if (along < 0) {
        // Faceted teardrop pommel cap
        const dP = Math.hypot(along + 3.5, across * 1.05);
        if (dP > 5.8) continue;
        isPommel = true;
        half = 5.8;
      } else if (along < 12) {
        isGold = true; half = 5.9;
      } else if (along > 38 && along < 47) {
        isGold = true; half = 5.4;
      } else if (along > lenS - 11 && along <= lenS) {
        isGold = true; half = 5.2 + ((along - (lenS - 11)) / 11) * 3.8;
      } else if (along > lenS) {
        // Flared crown prongs cradle under crystal
        const fork = Math.abs(across);
        const flare = 5.5 + (along - lenS) * 0.85;
        if (fork > flare || fork < (along - lenS) * 0.35) continue;
        isGold = true;
        half = flare;
      } else if ((along >= 12 && along <= 38) || (along >= 47 && along <= lenS - 11)) {
        // Spiral cobalt grip inlaid inside silver shaft
        if (Math.sin(along * 0.72 + across * 0.45) > 0.12 && Math.abs(across) < half - 0.8) {
          isCobalt = true;
        }
      }

      if (Math.abs(across) > half && along <= lenS) continue;
      const uAcross = clamp(across / Math.max(1, half), -1, 1);
      // Light hits top-left edge (uAcross negative is brighter!)
      let lum = 0.56 - uAcross * 0.38;
      if (uAcross < -0.55) lum += 0.14;
      if (isGold) {
        if (along > lenS - 5 && along <= lenS) lum += 0.10;
        shaftRaw[y * size + x] = pick(goldR, lum, x, y, 0.35);
      } else if (isPommel) {
        const pd = clamp(0.45 - (across + along + 3.5) * 0.08, 0, 1);
        shaftRaw[y * size + x] = pick(silverR, pd + 0.18, x, y, 0.3);
      } else if (isCobalt) {
        shaftRaw[y * size + x] = pick(cobaltR, lum * 0.92, x, y, 0.35);
      } else {
        shaftRaw[y * size + x] = pick(silverR, lum, x, y, 0.35);
      }
      shaftOcc[y * size + x] = 1;
    }
  }

  // Outlined shaft sprite
  const shaftSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (shaftOcc[i]) { shaftSprite[i] = shaftRaw[i]; continue; }
      if (shaftOcc[i - 1] || shaftOcc[i + 1] || shaftOcc[i - size] || shaftOcc[i + size]) {
        shaftSprite[i] = y > 106 ? outD : y < 80 ? outL : outM;
      }
    }
  }

  // Center of floating octahedral crystal prism
  const pCx = 111, pCy = 52;

  // Rasterize convex triangle in 2D with flat-shaded prismatic facet color + optional subtle gradient
  function fillTri(ax, ay, bx, by, cx, cy, colA, colB, outlineCol) {
    const minX = Math.max(1, Math.floor(Math.min(ax, bx, cx)));
    const maxX = Math.min(size - 2, Math.ceil(Math.max(ax, bx, cx)));
    const minY = Math.max(1, Math.floor(Math.min(ay, by, cy)));
    const maxY = Math.min(size - 2, Math.ceil(Math.max(ay, by, cy)));
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(area) < 0.01) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w0 = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / area;
        const w1 = ((cx - bx) * (y - by) - (x - bx) * (cy - by)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 >= 0 && w1 >= 0 && w2 >= 0) {
          const edge = Math.min(w0, w1, w2);
          if (edge < 0.065) {
            data[y * size + x] = outlineCol;
          } else {
            const d = bayer[y & 3][x & 3] / 16;
            const t = clamp(w0 * 0.6 + w2 * 0.4, 0, 1);
            data[y * size + x] = t + (d - 0.5) * 0.16 > 0.5 ? colB : colA;
          }
        }
      }
    }
  }

  // Draw thin tilted gold orbital ring split into back (behind prism) and front (in front of prism)
  function drawRing(phase, isFront) {
    const rx = 29, ry = 10.5;
    const tilt = -0.62 + Math.sin(phase) * 0.10;
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const steps = 128;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const front = Math.sin(a) >= 0;
      if (front !== isFront) continue;
      const lx = Math.cos(a) * rx;
      const ly = Math.sin(a) * ry;
      const sx = pCx + lx * cosT - ly * sinT;
      const sy = pCy + lx * sinT + ly * cosT;
      const ix = Math.round(sx), iy = Math.round(sy);
      const lum = 0.55 + Math.cos(a - 0.9) * 0.36;
      const cMain = pick(goldR, lum, ix, iy, 0.25);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= 1.2) {
            const px = ix + dx, py = iy + dy;
            if (px >= 1 && px < size - 1 && py >= 1 && py < size - 1) {
              data[py * size + px] = (dy === 1 || dx === 1) ? goldR[1] : cMain;
            }
          }
        }
      }
      // Small diamond bead orbiting on ring
      if (Math.abs(((a + phase * 1.0) % (Math.PI * 2)) - Math.PI) < 0.08) {
        data[iy * size + ix] = hex("#ffffff");
      }
    }
  }

  function drawSparkle(cx, cy, rad, col) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (cx < 3 || cx >= size - 3 || cy < 3 || cy >= size - 3) return;
    data[cy * size + cx] = hex("#ffffff");
    for (let k = 1; k <= rad; k++) {
      const c = k === 1 ? hex("#ffffff") : col;
      if (cy - k >= 0) data[(cy - k) * size + cx] = c;
      if (cy + k < size) data[(cy + k) * size + cx] = c;
      if (cx - k >= 0) data[cy * size + (cx - k)] = c;
      if (cx + k < size) data[cy * size + (cx + k)] = c;
    }
  }

  // Octahedron base vertices (tall crystal proportion tilted slightly diagonal like wand axis)
  const verts = [
    [0, -25, 0],   // top tip
    [16, 0, 0],    // eq +x
    [0, 0, 16],    // eq +z
    [-16, 0, 0],   // eq -x
    [0, 0, -16],   // eq -z
    [0, 25, 0]     // bottom tip
  ];
  const faces = [
    [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
    [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]
  ];

  // Orbiting rainbow motes deterministic specs
  const motes = [
    { ang: 0.3, r: 34, c: 0, sp: 1 },
    { ang: 1.5, r: 39, c: 2, sp: -1 },
    { ang: 2.7, r: 32, c: 4, sp: 1 },
    { ang: 3.9, r: 36, c: 3, sp: 1 },
    { ang: 5.0, r: 30, c: 5, sp: -1 },
    { ang: 0.9, r: 41, c: 1, sp: 1 }
  ];

  const totalFrames = 48;
  return function(frame = 0) {
    data.set(shaftSprite);
    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    const phase = (t / totalFrames) * Math.PI * 2;
    const bob = Math.sin(phase * 2) * 2.0;

    // Back half of gold ring behind prism
    drawRing(phase, false);

    // Transform & sort octahedral prism faces (rotates smoothly around tilted axis!)
    const rotY = phase;
    const tiltZ = -0.62;
    const tiltX = 0.28 + Math.sin(phase * 2) * 0.08;
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const cosZ = Math.cos(tiltZ), sinZ = Math.sin(tiltZ);
    const cosX = Math.cos(tiltX), sinX = Math.sin(tiltX);

    const tv = verts.map(v => {
      // Y spin
      let x = v[0] * cosY + v[2] * sinY;
      let y = v[1];
      let z = -v[0] * sinY + v[2] * cosY;
      // X tilt
      let y2 = y * cosX - z * sinX;
      let z2 = y * sinX + z * cosX;
      // Z diagonal tilt
      let x3 = x * cosZ - y2 * sinZ;
      let y3 = x * sinZ + y2 * cosZ;
      return [pCx + x3, pCy + bob + y3, z2];
    });

    const drawn = faces.map((f, fi) => {
      const a = tv[f[0]], b = tv[f[1]], c = tv[f[2]];
      const ux1 = b[0] - a[0], uy1 = b[1] - a[1], uz1 = b[2] - a[2];
      const vx1 = c[0] - a[0], vy1 = c[1] - a[1], vz1 = c[2] - a[2];
      const nx1 = uy1 * vz1 - uz1 * vy1;
      const ny1 = uz1 * vx1 - ux1 * vz1;
      const nz1 = ux1 * vy1 - uy1 * vx1;
      const avgZ = (a[2] + b[2] + c[2]) / 3;
      return { f, a, b, c, nx1, ny1, nz1, avgZ, fi };
    }).sort((p, q) => p.avgZ - q.avgZ);

    for (let i = 0; i < drawn.length; i++) {
      const { a, b, c, nx1, ny1, nz1, fi } = drawn[i];
      const nl = Math.hypot(nx1, ny1, nz1) || 1;
      const lDot = clamp((-nx1 * 0.55 - ny1 * 0.60 + Math.abs(nz1) * 0.58) / nl, 0, 1);
      // Translucent iridescent crystal tint per facet!
      const hue = rainbow[(fi + Math.floor(t / 12)) % rainbow.length];
      const facetTint = fi % 3 === 0 ? hex("#6cf2ff") : fi % 3 === 1 ? hex("#d69cff") : hex("#ff9fd4");
      const iceBase = lerpColor(hex("#2c68b8"), hex("#e6faff"), lDot);
      const colA = nz1 < 0 ? lerpColor(hex("#283e80"), hue, 0.55) : lerpColor(iceBase, facetTint, 0.46);
      const colB = nz1 < 0 ? lerpColor(colA, hex("#b3e5ff"), 0.28) : lerpColor(colA, hex("#ffffff"), 0.56);
      const outCol = nz1 < 0 ? hex("#233b70") : hex("#f0fcff");
      fillTri(a[0], a[1], b[0], b[1], c[0], c[1], colA, colB, outCol);
    }

    // Crisp outer rim highlight stroke on outer prism vertices
    const topV = tv[0], botV = tv[5];
    drawSparkle(topV[0], topV[1], (t % 12 < 6) ? 3 : 2, hex("#b8f5ff"));

    // Front half of gold orbital ring crossing in front of crystal
    drawRing(phase, true);

    // Subtle wand sheen running up the silver shaft
    const sPos = (t / totalFrames) * lenS;
    const gx = Math.round(x0 + ux * sPos - nx * 2);
    const gy = Math.round(y0 + uy * sPos - ny * 2);
    if (gx > 20 && gx < 100 && gy > 65 && gy < 138 && shaftOcc[gy * size + gx]) {
      data[gy * size + gx] = hex("#ffffff");
      data[(gy - 1) * size + gx] = hex("#e4f4ff");
    }

    // Drifting rainbow sparkle motes cleanly around upper crystal (staying within margin!)
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const a = m.ang + phase * m.sp;
      const rad = m.r + Math.sin(phase * 2 + i) * 3.5;
      const mx = clamp(pCx + Math.cos(a) * rad, 16, size - 16);
      const my = clamp(pCy + Math.sin(a) * rad * 0.85, 14, 108);
      const pulse = (t + i * 7) % 24;
      const s = pulse < 5 ? 3 : pulse < 11 ? 2 : pulse < 18 ? 1 : 0;
      if (s > 0) drawSparkle(mx, my, s, rainbow[(m.c + Math.floor(t / 16)) % rainbow.length]);
    }

    // Extra subtle cyan tip sparkle on bottom pommel
    if ((t % 18) < 6) {
      drawSparkle(24, 138, 1, rainbow[0]);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mirror_prism_wand_hi;
},
function(){
const wooden_mitre_box_guide_hi = (() => {
  // 斜め切りを助ける木製マイター箱　12fps・36コマ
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
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#261712"), outM = hex("#4a2d1f"), outL = hex("#73492e");
  const cedarR = ["#54321c","#734626","#935d33","#b37844","#cd945b","#e0b078","#efd0a1","#f8e4c2"].map(hex);
  const darkWoodR = ["#3a2216","#51301d","#6b4227","#855533","#9e6b42","#b88456"].map(hex);
  const handleR = ["#421d12","#642b19","#8b3e22","#b3562d","#d4733f","#ea965c"].map(hex);
  const steelR = ["#394554","#556478","#75869b","#98a9bd","#bccbd9","#dde7f0","#f4f9fd"].map(hex);
  const brassR = ["#543914","#82591e","#b5802b","#dfb045","#f7d674","#fff0b5"].map(hex);
  const dustCol = [hex("#fff2c9"), hex("#ebd098"), hex("#d4ad6c")];

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.48 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }
  function put(buf, occ, x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    buf[i] = col;
    if (occ) occ[i] = 1;
  }

  function grain(x, y, horiz) {
    const n = horiz ? smoothNoise(x * 0.08, y * 0.44) : smoothNoise(x * 0.44, y * 0.08);
    const wave = Math.sin((horiz ? y : x) * 0.55 + n * 4.2);
    return wave * 0.09 + (n - 0.5) * 0.12;
  }

  // Kerf slots on U-shaped mitre box (x positions at front wall top)
  function isFrontKerf(x, y) {
    if (y < 76 || y > 113) return false;
    // Left angled 45 deg kerf
    const k1 = Math.abs((x - 42) - (y - 76) * 0.16);
    // Center vertical 90 deg kerf (where saw runs!)
    const k2 = Math.abs(x - 78);
    // Right angled -45 deg kerf
    const k3 = Math.abs((x - 114) + (y - 76) * 0.16);
    return (k1 < 1.9 && y < 110) || (k2 < 2.2 && y < 112) || (k3 < 1.9 && y < 110);
  }

  function isBackKerf(x, y) {
    if (y < 60 || y > 96) return false;
    const k1 = Math.abs((x - 56) - (y - 60) * 0.16);
    const k2 = Math.abs(x - 91);
    const k3 = Math.abs((x - 126) + (y - 60) * 0.16);
    return (k1 < 1.8 && y < 90) || (k2 < 2.1 && y < 92) || (k3 < 1.8 && y < 90);
  }

  // Back wall + inner channel + workpiece (drawn behind saw blade)
  const backRaw = new Uint32Array(size * size);
  const backOcc = new Uint8Array(size * size);

  // Subtle floor shadow under box
  for (let x = 22; x <= 144; x++) {
    for (let y = 131; y <= 135; y++) {
      const e = Math.min(x - 22, 144 - x);
      if (y === 135 && e < 10) continue;
      if ((x + y) % 2 === 0 || y < 134) put(backRaw, backOcc, x, y, hex("#1d1412"));
    }
  }

  // Back U-wall top bevel & face (angled isometric shift +14x, -16y)
  for (let y = 59; y <= 96; y++) {
    for (let x = 36; x <= 142; x++) {
      // Slight right slant end edge
      if (x > 142 - (y - 59) * 0.08) continue;
      if (isBackKerf(x, y)) {
        put(backRaw, backOcc, x, y, darkWoodR[0]);
        continue;
      }
      if (y < 66) {
        // Top rim face of back wall
        const g = grain(x, y, true);
        put(backRaw, backOcc, x, y, pick(cedarR, 0.80 - (y - 59) * 0.03 + g, x, y, 0.35));
      } else {
        // Inner face of back wall (slightly shadowed)
        const g = grain(x, y, true);
        put(backRaw, backOcc, x, y, pick(darkWoodR, 0.62 - (y - 66) * 0.012 + g, x, y, 0.4));
      }
    }
  }

  // Inner base floor & small resting cedar workpiece block inside U-channel
  for (let y = 84; y <= 102; y++) {
    for (let x = 28; x <= 138; x++) {
      const top = 84 + Math.max(0, (x - 134) * 1.2);
      if (y < top) continue;
      const g = grain(x, y, true);
      put(backRaw, backOcc, x, y, pick(darkWoodR, 0.48 + g, x, y, 0.4));
    }
  }

  // Workpiece sawn cedar strip sitting inside the mitre box channel (x=36..132, y=73..94)
  for (let y = 72; y <= 94; y++) {
    for (let x = 34; x <= 130; x++) {
      const g = grain(x, y, true);
      if (Math.abs(x - 84) < 1.8) {
        // Fresh saw cut notch inside workpiece!
        put(backRaw, backOcc, x, y, darkWoodR[0]);
      } else if (y < 80) {
        put(backRaw, backOcc, x, y, pick(cedarR, 0.84 - (y - 72) * 0.02 + g, x, y, 0.35));
      } else {
        put(backRaw, backOcc, x, y, pick(cedarR, 0.64 - (y - 80) * 0.015 + g, x, y, 0.38));
      }
    }
  }

  // Left end-grain slab showing subtle corner joinery & height
  for (let y = 60; y <= 130; y++) {
    const t = (y - 60) / 70;
    const xStart = Math.round(21 + Math.max(0, (76 - y) * 0.94));
    const xEnd = Math.round(29 + Math.max(0, (76 - y) * 0.5));
    for (let x = xStart; x <= xEnd; x++) {
      if (y > 125 && x < 23) continue;
      const ring = Math.sin(Math.hypot(x - 24, (y - 98) * 0.7) * 0.75) * 0.07;
      put(backRaw, backOcc, x, y, pick(darkWoodR, 0.58 - t * 0.20 + ring, x, y, 0.4));
    }
  }

  // Front U-wall (split into left of kerf and right of kerf? We put front wall OVER saw lower tip where occluded!)
  const frontRaw = new Uint32Array(size * size);
  const frontOcc = new Uint8Array(size * size);

  // Left & Right side bottom plank base slab (x=22..130, y=111..130)
  for (let y = 110; y <= 130; y++) {
    for (let x = 22; x <= 128; x++) {
      const g = grain(x, y, true);
      let lum = 0.66 - ((y - 110) / 20) * 0.28 + g;
      if (y <= 112) lum += 0.14;
      if (y >= 127) lum -= 0.18;
      // Corner screw dowel pins
      if (Math.hypot(x - 31, y - 120) < 2.2 || Math.hypot(x - 119, y - 120) < 2.2) lum = 0.28;
      put(frontRaw, frontOcc, x, y, pick(cedarR, lum, x, y, 0.4));
    }
  }

  // Front upright wall (x=22..128, y=75..112)
  for (let y = 75; y <= 112; y++) {
    for (let x = 22; x <= 128; x++) {
      if (isFrontKerf(x, y)) {
        // Dark slot cutaway reveals saw blade inside center slot!
        if (Math.abs(x - 78) < 2.0 && y < 109) continue; // leave transparent hole so saw blade shines through kerf!
        put(frontRaw, frontOcc, x, y, darkWoodR[0]);
        continue;
      }
      const g = grain(x, y, true);
      if (y < 82) {
        // Chamfered sunlit top lip of front wall
        put(frontRaw, frontOcc, x, y, pick(cedarR, 0.85 - (y - 75) * 0.03 + g, x, y, 0.35));
      } else {
        let lum = 0.72 - ((y - 82) / 30) * 0.26 + g;
        if (Math.abs(x - 78) < 4 || Math.abs(x - 42 - (y - 76) * 0.16) < 3.5 || Math.abs(x - 114 + (y - 76) * 0.16) < 3.5) {
          lum -= 0.08;
        }
        // Subtle bevel recess notch across center face
        if (y === 110) lum -= 0.20;
        put(frontRaw, frontOcc, x, y, pick(cedarR, lum, x, y, 0.42));
      }
    }
  }
  // Right end-grain perspective slab of front & back walls (x=128..143)
  for (let y = 60; y <= 130; y++) {
    const rightLim = Math.round(143 - Math.max(0, (y - 60) * 0.18));
    for (let x = 128; x <= rightLim; x++) {
      if (y < 75 && x < 128 + (75 - y) * 0.55) continue;
      if (y > 96 && y < 110 && x > 136) continue;
      const u = (x - 128) / Math.max(1, rightLim - 128);
      const ring = Math.sin(Math.hypot((x - 134) * 1.1, (y - 96) * 0.75) * 0.72) * 0.09;
      put(frontRaw, frontOcc, x, y, pick(darkWoodR, 0.52 - u * 0.22 + ring, x, y, 0.4));
    }
  }

  // Merge outlines cleanly onto back & front layers
  const backSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (backOcc[i]) { backSprite[i] = backRaw[i]; continue; }
      if (backOcc[i - 1] || backOcc[i + 1] || backOcc[i - size] || backOcc[i + size]) {
        backSprite[i] = y < 68 ? outL : outM;
      }
    }
  }
  const frontSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (frontOcc[i]) { frontSprite[i] = frontRaw[i]; continue; }
      // Outline outer edges but do not seal the center transparent kerf slot!
      if ((frontOcc[i - 1] || frontOcc[i + 1] || frontOcc[i - size] || frontOcc[i + size]) && !(Math.abs(x - 78) < 2.2 && y >= 75 && y < 109)) {
        frontSprite[i] = y > 118 ? outD : outM;
      }
    }
  }

  // Brushed steel tenon backsaw sliding diagonally through the kerf groove!
  function drawSaw(slide, depth) {
    // Saw tilted subtly from upper-right (handle) down-left into center slot x=78..91
    const baseCX = 82 + slide * 6.5;
    const baseCY = 50 + depth + slide * -3.5;
    const ang = -0.26;
    const cos = Math.cos(ang), sin = Math.sin(ang);

    for (let ly = -26; ly <= 36; ly++) {
      for (let lx = -48; lx <= 56; lx++) {
        const sx = Math.round(baseCX + lx * cos - ly * sin);
        const sy = Math.round(baseCY + lx * sin + ly * cos);
        if (sx < 14 || sx >= size - 14 || sy < 14 || sy >= 112) continue;

        // Crisp brushed steel blade (-44..22, ly -14..28) with serrated teeth along bottom!
        const inBlade = (lx >= -44 && lx <= 22 && ly >= -14 && ly <= 28);
        const isSpine = (lx >= -45 && lx <= 23 && ly >= -19 && ly < -14);
        // Sculpted carpenter's solid wooden pistol-grip backsaw handle (NO donut hole!)
        const inHandleTop = (lx >= 20 && lx <= 42 && ly >= -18 && ly <= -5);
        const inHandleGrip = (lx >= 29 && lx <= 45 && ly >= -12 && ly <= 13 && Math.abs((lx - 37) - (ly + 2) * 0.28) <= 6.8);
        const inHandleHeel = (lx >= 22 && lx <= 46 && ly >= -18 && ly <= -11 && Math.hypot((lx - 38) / 9, (ly + 14) / 5) <= 1.15);
        const inHandle = (inHandleTop || inHandleGrip || inHandleHeel) && !(lx > 42 && ly > 9);
        const handleEdge = inHandle && (
          !((lx - 1 >= 20 && lx - 1 <= 42 && ly >= -18 && ly <= -5) || (lx - 1 >= 29 && lx - 1 <= 45 && ly >= -12 && ly <= 13 && Math.abs((lx - 38) - (ly + 2) * 0.28) <= 6.8)) ||
          !((lx + 1 >= 20 && lx + 1 <= 42 && ly >= -18 && ly <= -5) || (lx + 1 >= 29 && lx + 1 <= 45 && ly >= -12 && ly <= 13 && Math.abs((lx - 36) - (ly + 2) * 0.28) <= 6.8)) ||
          ly === -18 || ly === 13
        );

        if (isSpine) {
          const lum = 0.80 - (ly + 19) * 0.14 + (lx * 0.004);
          data[sy * size + sx] = ly === -19 ? outM : pick(brassR, lum, sx, sy, 0.3);
        } else if (inBlade) {
          if (ly === 28 && ((lx + 50) % 4 < 2)) continue; // serrated teeth cutout!
          const streak = smoothNoise(lx * 0.45, ly * 0.10) * 0.12;
          const diagShine = Math.max(0, 1 - Math.abs(lx + ly * 0.58 - slide * 14) / 14) * 0.34;
          const lum = 0.62 - (ly / 44) * 0.22 + streak + diagShine;
          data[sy * size + sx] = (lx === -44 || lx === 22) ? outM : pick(steelR, lum, sx, sy, 0.34);
        } else if (inHandle) {
          if (handleEdge) {
            data[sy * size + sx] = outM;
          } else {
            const g = smoothNoise(lx * 0.22, ly * 0.22) * 0.14;
            const lum = 0.78 - ((ly + 18) / 31) * 0.34 - (lx - 20) * 0.006 + g;
            data[sy * size + sx] = pick(handleR, lum, sx, sy, 0.36);
          }
        }
        // Brass medallion screws securing wooden grip onto blade
        if ((Math.hypot(lx - 25, ly + 10) < 2.1) || (Math.hypot(lx - 33, ly + 9) < 2.1)) {
          data[sy * size + sx] = brassR[5];
        }
      }
    }
  }

  // Sawdust particles scattered deterministically along stroke
  const totalFrames = 36;
  return function(frame = 0) {
    data.set(backSprite);
    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    const phase = (t / totalFrames) * Math.PI * 2;
    const slide = Math.sin(phase * 2); // two crisp smooth sawing strokes per loop!
    const depth = Math.sin(phase) * 2.5 + 3.5;

    // Draw saw sandwiched cleanly between back wall & front wall!
    drawSaw(slide, depth);

    // Composite front wall OVER lower blade edge (visible through center kerf slot!)
    for (let i = 0; i < size * size; i++) {
      if (frontSprite[i]) data[i] = frontSprite[i];
    }

    // Little static wood shavings piled beside front kerf + flying dust motes on downstroke
    for (let k = 0; k < 6; k++) {
      const rx = 74 + (k * 3) % 10;
      const ry = 131 - (k % 2);
      if (rx >= 0 && rx < size) data[ry * size + rx] = dustCol[k % 3];
    }
    if (Math.cos(phase * 2) > 0.1) {
      for (let i = 0; i < 4; i++) {
        const u = ((t / totalFrames) * 3 + i * 0.27) % 1;
        const px = Math.round(78 + (i - 1.5) * 7 + Math.sin(u * Math.PI) * 6);
        const py = Math.round(80 + u * 26);
        if (px > 18 && px < size - 18 && py > 20 && py < 126) {
          data[py * size + px] = dustCol[i % 3];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_mitre_box_guide_hi;
},
function(){
const hand_call_me_gesture_hi = (() => {
  // 受話器を真似るもしもしの手　12fps・36コマ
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
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#2e1318"), outM = hex("#592324"), outL = hex("#8a3c35");
  const skinR = ["#5d2626","#823832","#a84f40","#c96a53","#df896b","#eeaa88","#f7c9ac","#ffe3cd","#fff3e6"].map(hex);
  const blushR = ["#9e3f3c","#c7584f","#e37868","#f59f8c"].map(hex);
  const nailR = ["#cf8f85","#e8b5ab","#f7d6cf","#fff0ed"].map(hex);

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.45 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }

  // Smooth capsule SDF helper for sculpting organic anatomical fingers, thumb, palm & wrist
  function capSDF(px, py, ax, ay, bx, by, rA, rB) {
    const abx = bx - ax, aby = by - ay;
    const len2 = abx * abx + aby * aby || 1;
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / len2, 0, 1);
    const rx = px - (ax + abx * t);
    const ry = py - (ay + aby * t);
    return Math.hypot(rx, ry) - (rA + (rB - rA) * t);
  }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }

  // Precompute master resting anatomical shaka / call-me hand sprite (diagonal oriented!)
  // Occupancy roughly x=22..140 (119px), y=24..142 (119px -> ~73% before rocking, bump slightly to ~128px -> 78%!)
  const raw = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Hand part SDFs evaluated per pixel with normal estimation for warm 3D volume shading!
  function handShape(x, y) {
    // Forearm/wrist base entering cleanly bottom-center
    const wrist = capSDF(x, y, 76, 130, 74, 102, 16.5, 19.5);
    // Soft broad palm pad
    const palmL = capSDF(x, y, 59, 86, 62, 66, 17, 16.5);
    const palmR = capSDF(x, y, 82, 92, 85, 74, 17, 16);
    const palm = smin(smin(wrist, palmL, 9.0), palmR, 9.0);
    // Extended PINKY finger pointing up-left (iconic call-me horn!)
    const pinkyBase = capSDF(x, y, 54, 72, 41, 52, 9.2, 8.2);
    const pinkyTip = capSDF(x, y, 41, 52, 32, 34, 8.2, 7.0);
    const pinky = smin(pinkyBase, pinkyTip, 4.0);
    // Extended THUMB pointing right-downward-out (receiver mouthpiece!)
    const thumbBase = capSDF(x, y, 88, 92, 110, 84, 11.8, 9.5);
    const thumbTip = capSDF(x, y, 110, 84, 132, 80, 9.4, 7.8);
    const thumb = smin(thumbBase, thumbTip, 4.8);
    // Silhouette union
    return smin(smin(palm, pinky, 7.0), thumb, 6.5);
  }

  // Three curled middle fingers resting snug across the front palm
  const curledFingers = [
    { ax: 63, ay: 68, bx: 58, by: 54, rA: 8.8, rB: 8.0 }, // ring finger (leftmost)
    { ax: 78, ay: 67, bx: 75, by: 52, rA: 9.2, rB: 8.4 }, // middle finger (center, tallest)
    { ax: 93, ay: 72, bx: 90, by: 58, rA: 8.8, rB: 8.0 }  // index finger (rightmost)
  ];

  function curledSDF(x, y) {
    let d = 999;
    for (let i = 0; i < curledFingers.length; i++) {
      const f = curledFingers[i];
      const df = capSDF(x, y, f.ax, f.ay, f.bx, f.by, f.rA, f.rB);
      if (df < d) d = df;
    }
    return d;
  }

  // Fingernail helper ovals for thumb & pinky tips (gentle anatomical realism)
  function inNailPinky(x, y) {
    const dx = (x - 31) * 0.8 + (y - 31) * 0.6;
    const dy = -(x - 31) * 0.6 + (y - 31) * 0.8;
    return (dx * dx) / 14 + (dy * dy) / 20 <= 1;
  }
  function inNailThumb(x, y) {
    const dx = (x - 134) * 0.96 + (y - 78) * 0.28;
    const dy = -(x - 134) * 0.28 + (y - 78) * 0.96;
    return (dx * dx) / 20 + (dy * dy) / 14 <= 1;
  }

  for (let y = 18; y < size - 16; y++) {
    for (let x = 16; x < size - 14; x++) {
      const dBody = handShape(x, y);
      const dCurl = curledSDF(x, y);
      const dAll = Math.min(dBody, dCurl);
      if (dAll > 0) continue;

      const idx = y * size + x;
      occ[idx] = 1;

      const tex = (smoothNoise(x * 0.22, y * 0.22) - 0.5) * 0.06;

      // Determine whether pixel sits on a curled front knuckle pad or palm/pinky/thumb
      let curlHit = -1, minCD = 999;
      for (let i = 0; i < curledFingers.length; i++) {
        const f = curledFingers[i];
        const df = capSDF(x, y, f.ax, f.ay, f.bx, f.by, f.rA, f.rB);
        if (df < minCD) { minCD = df; curlHit = i; }
      }

      if (minCD <= 0.6 && curlHit >= 0) {
        const f = curledFingers[curlHit];
        // Normal from SDF gradient of that finger
        const eps = 1.0;
        const gx = capSDF(x + eps, y, f.ax, f.ay, f.bx, f.by, f.rA, f.rB) - capSDF(x - eps, y, f.ax, f.ay, f.bx, f.by, f.rA, f.rB);
        const gy = capSDF(x, y + eps, f.ax, f.ay, f.bx, f.by, f.rA, f.rB) - capSDF(x, y - eps, f.ax, f.ay, f.bx, f.by, f.rA, f.rB);
        const gl = Math.hypot(gx, gy) || 1;
        const nx = gx / gl, ny = gy / gl;
        const nz = Math.sqrt(clamp(1 - Math.max(0, 1 + minCD / 8) * 0.55, 0.15, 1));
        let lum = 0.42 + nz * 0.44 - nx * 0.26 - ny * 0.34 + tex;
        // Soft blush crease between adjacent curled fingers
        let seamDark = false;
        for (let j = 0; j < curledFingers.length; j++) {
          if (j === curlHit) continue;
          const f2 = curledFingers[j];
          const d2 = capSDF(x, y, f2.ax, f2.ay, f2.bx, f2.by, f2.rA, f2.rB);
          if (Math.abs(d2 - minCD) < 1.2) { seamDark = true; break; }
        }
        if (seamDark) {
          raw[idx] = skinR[1];
        } else if (minCD > -1.3 && y > 62) {
          // Lower shadow under curled fingertips onto palm
          raw[idx] = skinR[0];
        } else {
          // Subtle warm blush near upper knuckle ridges
          const isBlush = (y < 59 && lum > 0.62 && lum < 0.80);
          raw[idx] = isBlush ? pick(blushR, lum * 0.92, x, y, 0.35) : pick(skinR, lum, x, y, 0.42);
        }
        // Subtle tiny dark crease line under curled fingertip fold
        if (Math.abs(y - (f.ay + 2.5)) < 1.1 && Math.abs(x - f.ax) < 6.5) {
          raw[idx] = skinR[1];
        }
        continue;
      }

      // Main body normal shading via SDF finite difference
      const eps = 1.2;
      const gx = handShape(x + eps, y) - handShape(x - eps, y);
      const gy = handShape(x, y + eps) - handShape(x, y - eps);
      const gl = Math.hypot(gx, gy) || 1;
      const nx = gx / gl, ny = gy / gl;
      const bevel = clamp(-dBody / 12.0, 0, 1);
      const nz = Math.sqrt(clamp(bevel, 0.08, 1));
      let lum = 0.28 + nz * 0.56 - nx * 0.22 - ny * 0.26 + tex;

      // Subtle warm occlusion shadow right beneath the three curled fingers onto the palm
      if (dCurl < 5.5 && y > 62) {
        lum -= (1 - dCurl / 5.5) * 0.20;
      }
      // Soft anatomical palm crease curved lifeline arc!
      const lifeArc = Math.hypot(x - 102, (y - 98) * 1.15);
      if (y > 78 && y < 112 && x < 90 && x > 64 && Math.abs(lifeArc - 28.5) < 1.1) {
        lum -= 0.16;
      }
      // Thenar (thumb-base) crease curving near wrist
      if (y > 84 && y < 110 && x > 82 && x < 100 && Math.abs((x - 84) - (y - 84) * 0.35) < 1.0) {
        lum -= 0.13;
      }
      // Knuckle crease ticks on pinky & thumb joints
      if (Math.abs((x - 42) * 0.55 + (y - 52) * 0.85) < 1.1 && x > 36 && x < 48) lum -= 0.16;
      if (Math.abs((x - 110) * 0.88 - (y - 84) * 0.35) < 1.1 && y > 78 && y < 90) lum -= 0.16;

      // Warm blush tint on pinky & thumb fingertips!
      const tipPinky = Math.hypot(x - 33, y - 36) < 10.5;
      const tipThumb = Math.hypot(x - 130, y - 80) < 11.5;

      if (inNailPinky(x, y) || inNailThumb(x, y)) {
        raw[idx] = pick(nailR, clamp(lum + 0.12, 0, 1), x, y, 0.32);
      } else if ((tipPinky || tipThumb) && lum > 0.36 && lum < 0.78) {
        raw[idx] = pick(blushR, lum, x, y, 0.38);
      } else {
        raw[idx] = pick(skinR, lum, x, y, 0.42);
      }
    }
  }

  // Selective warm chestnut-plum outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = raw[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? outD : y < 52 ? outL : outM;
      }
    }
  }

  // Draw crisp acoustic call-me wave ticks near pinky/thumb on active rock peaks
  function drawWaveArc(cx, cy, r, a0, a1, col) {
    for (let i = 0; i <= 10; i++) {
      const a = a0 + (i / 10) * (a1 - a0);
      const x = Math.round(cx + Math.cos(a) * r);
      const y = Math.round(cy + Math.sin(a) * r);
      if (x >= 8 && x < size - 8 && y >= 8 && y < size - 8) {
        data[y * size + x] = col;
      }
    }
  }

  const totalFrames = 36;
  const pivX = 76, pivY = 122;

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    const phase = (t / totalFrames) * Math.PI * 2;
    // Playful back-and-forth shaka rock between pinky & thumb!
    const rock = Math.sin(phase * 2) * 0.16;
    const cos = Math.cos(rock), sin = Math.sin(rock);
    const bobY = Math.round(Math.cos(phase * 2) * 1.5);

    // Nearest-neighbor integer inverse rotation keeps crisp hand pixel art
    for (let y = 10; y < size - 10; y++) {
      const dy = y - (pivY + bobY);
      const dstRow = y * size;
      for (let x = 10; x < size - 10; x++) {
        const dx = x - pivX;
        const sx = Math.round(pivX + dx * cos + dy * sin);
        const sy = Math.round(pivY - dx * sin + dy * cos);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const c = sprite[sy * size + sx];
          if (c) data[dstRow + x] = c;
        }
      }
    }

    // Playful pink-cream motion arcs when rocking sharply toward pinky or thumb
    const wCol = hex("#ffd4c4");
    const wCol2 = hex("#f29d8d");
    if (rock < -0.09) {
      drawWaveArc(30, 32, 16, Math.PI * 0.95, Math.PI * 1.45, wCol);
      drawWaveArc(30, 32, 21, Math.PI * 1.0, Math.PI * 1.40, wCol2);
    } else if (rock > 0.09) {
      drawWaveArc(126, 76, 17, -Math.PI * 0.35, Math.PI * 0.22, wCol);
      drawWaveArc(126, 76, 22, -Math.PI * 0.30, Math.PI * 0.18, wCol2);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hand_call_me_gesture_hi;
},
function(){
const skate_spinner_board_hi = (() => {
  // 回転を練習する青いスピンボード　12fps・48コマ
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
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#10223d"), outM = hex("#1c3f6b"), outL = hex("#2e66a0");
  const shellR = ["#103966","#16538f","#1e74ba","#2d9be0","#52c1f7","#88dcff","#c4f1ff","#edfaff"].map(hex);
  const padR = ["#0e2340","#15335c","#1e467a","#2b5e9c","#3f7dc2"].map(hex);
  const swooshR = [hex("#63cfff"), hex("#a4e7ff"), hex("#e6f9ff")];

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.45 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }

  // True 3D curved rocker figure-skating spinner board rotating horizontally around center pivot!
  // Length L = 62 (total span 124px -> ~76% to 82%), Width W = 19, Thickness = 6.5, Rocker curve upward at ends!
  const cx = 82, cy = 82;
  const occ = new Uint8Array(size * size);
  const raw = new Uint32Array(size * size);
  const totalFrames = 48;

  // Height of rocker curve along board length u (-1..1)
  function rockerZ(u) {
    return u * u * 22.0; // gracefully curved sky-blue arc!
  }

  // Draw crisp circular ice-rink rotation swoosh arc around pivot
  function drawSwoosh(phase) {
    for (let s = 0; s < 2; s++) {
      const startA = phase + s * Math.PI + 0.4;
      const arcLen = 1.65;
      const steps = 42;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const a = startA + u * arcLen;
        const rx = 62 + (s === 0 ? 4 : -2);
        const ry = 23 + (s === 0 ? 2 : -1);
        const x = Math.round(cx + Math.cos(a) * rx);
        const y = Math.round(cy + 24 + Math.sin(a) * ry);
        if (x < 12 || x >= size - 12 || y < 16 || y >= size - 14) continue;
        const col = u > 0.72 ? swooshR[2] : u > 0.35 ? swooshR[1] : swooshR[0];
        if (i % 3 !== 0 || u > 0.45) {
          data[y * size + x] = col;
          if (u > 0.65 && y + 1 < size) data[(y + 1) * size + x] = swooshR[0];
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    occ.fill(0);
    raw.fill(0);

    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    const phase = (t / totalFrames) * Math.PI * 2;

    // Gentle shadow ellipse under curved rocker bottom pivot
    const shY = 109;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -38; dx <= 38; dx++) {
        if (dx * dx / (38 * 38) + dy * dy / (6 * 6) <= 1) {
          if (dx * dx < 280 || ((dx + dy) & 1) === 0) {
            data[(shY + dy) * size + (cx + dx)] = hex("#162842");
          }
        }
      }
    }

    // Back half of swirling cyan rotation tracks (drawn behind board!)
    for (let i = 0; i <= 36; i++) {
      const a = phase + (i / 36) * 1.4;
      if (Math.sin(a) < 0) {
        const x = Math.round(cx + Math.cos(a) * 63);
        const y = Math.round(cy + 16 + Math.sin(a) * 20);
        if (x >= 14 && x < size - 14 && y >= 16 && y < size - 16) data[y * size + x] = swooshR[0];
      }
    }

    // Sample board volume smoothly in 3D rotated around vertical Z axis (yaw = phase)!
    const yaw = phase + 0.42; // pleasing 3/4 diagonal starting frame at frame 0!
    const pitch = 0.56; // elevated view showing non-slip top surface + curved underside!
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);

    // Build z-buffer so thick curved board self-occludes accurately at every rotation angle!
    const zBuf = new Float32Array(size * size);
    zBuf.fill(-9999);

    const stepsU = 136;
    const stepsV = 42;
    const halfL = 62;
    const halfW = 19.5;
    const thick = 8.0;

    function projectAndPlot(lx, ly, lz, col, depthBias) {
      // Yaw around Z
      const rx = lx * cosY - ly * sinY;
      const ry = lx * sinY + ly * cosY;
      // Tilt around X (pitch)
      const sy = ry * cosP - lz * sinP;
      const sz = ry * sinP + lz * cosP + (depthBias || 0);
      const px = Math.round(cx + rx);
      const py = Math.round(cy + 12 + sy);
      if (px < 12 || px >= size - 12 || py < 12 || py >= size - 12) return;
      const i = py * size + px;
      if (sz >= zBuf[i]) {
        zBuf[i] = sz;
        raw[i] = col;
        occ[i] = 1;
      }
    }

    for (let iu = 0; iu <= stepsU; iu++) {
      const u = (iu / stepsU) * 2 - 1;
      const lx = u * halfL;
      // Gently rounded surfboard/spinner tip width taper!
      const tipTaper = Math.sqrt(Math.max(0.0, 1.0 - Math.pow(Math.abs(u), 4.2)));
      const wMax = halfW * (0.34 + 0.66 * tipTaper);
      const zCurve = rockerZ(u);
      // Slope normal along curved rocker
      const dzdu = 2 * u * 22.0 / halfL;
      const nl = Math.hypot(dzdu, 1);
      const nxB = -dzdu / nl, nzB = 1 / nl;

      for (let iv = 0; iv <= stepsV; iv++) {
        const v = (iv / stepsV) * 2 - 1;
        const ly = v * wMax;
        const edgeDist = Math.abs(v);
        const onTopPad = (Math.abs(u) < 0.88 && edgeDist < 0.80);

        // Top surface normal tilted by yaw for crisp specular light moving across spin!
        const rnX = nxB * cosY;
        const rnY = nxB * sinY;
        const rnZ = nzB;
        const diffTop = clamp(0.32 + rnZ * 0.48 - rnX * 0.28 - rnY * 0.28, 0, 1);
        const grip = onTopPad ? ((iu % 3 === 0 && iv % 2 === 0) ? -0.10 : (smoothNoise(iu * 0.35, iv * 0.35) - 0.5) * 0.14) : 0;

        // Top face pixel
        let topCol;
        if (onTopPad) {
          // Central white-ice balance emblem ring & skate crosshair dot
          const cRad = Math.hypot(u * 3.1, v * 1.15);
          if (cRad < 0.32) {
            topCol = cRad < 0.16 ? shellR[7] : shellR[5];
          } else if (Math.abs(cRad - 0.48) < 0.08) {
            topCol = shellR[4];
          } else {
            topCol = pick(padR, diffTop * 0.86 + grip, iu, iv, 0.38);
          }
        } else {
          // Molded glossy bright sky-blue outer rim bevel
          const bevel = edgeDist > 0.90 || Math.abs(u) > 0.93 ? 0.18 : 0.06;
          topCol = pick(shellR, diffTop + bevel, iu, iv, 0.35);
        }
        projectAndPlot(lx, ly, zCurve, topCol, 0);

        // Side skirt & rounded bottom thickness on outer rim & bottom face
        if (iv === 0 || iv === stepsV || iu === 0 || iu === stepsU) {
          const isFront = (iv === 0 || iu === 0);
          for (let iz = 1; iz <= 9; iz++) {
            const frac = iz / 9;
            const zS = zCurve - frac * thick;
            // Side light varies smoothly with board angle!
            const sideNorm = (iv === 0 ? -1 : 1) * cosY;
            const lum = 0.26 + (1 - frac) * 0.34 + (isFront ? 0.12 : 0) + sideNorm * 0.14;
            const colS = pick(shellR, lum, iu, iz, 0.38);
            projectAndPlot(lx, ly, zS, colS, -0.05);
          }
        } else if (iv % 2 === 0 && iu % 2 === 0) {
          // Curved smooth underside shell visible as board turns front-on!
          const uLum = 0.18 + (1 - Math.abs(u)) * 0.22 + (v < 0 ? 0.08 : -0.04);
          projectAndPlot(lx, ly, zCurve - thick, pick(shellR, uLum, iu, iv, 0.35), -0.15);
        }
      }
    }

    // Selective tinted deep navy outline around rasterized board
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) { data[i] = raw[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? outD : y < 68 ? outL : outM;
        }
      }
    }

    // Crisp foreground sweeping rotation swoosh arcs!
    drawSwoosh(phase);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return skate_spinner_board_hi;
},
function(){
const eraser_dust_broom_mini_hi = (() => {
  // 消しカスを集める卓上ミニちりとり　12fps・36コマ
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
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#262230"), outM = hex("#473c3c"), outL = hex("#6b5944");
  const panR = ["#8c6821","#b88a2e","#dba93f","#f2c95c","#fade80","#ffedb0","#fff8dc"].map(hex);
  const lipR = ["#4a5568","#6b788c","#8f9db0","#b8c5d4","#dfe7f0","#f5f9fc"].map(hex);
  const blueR = ["#1d3d6e","#2b5b9e","#3e7ecc","#5da3eb","#8cc4fa","#c2e2ff","#e8f4ff"].map(hex);
  const brisR = ["#5d4a3a","#826a54","#a88e72","#cbb394","#e6d3b6","#f7ebd5"].map(hex);
  const crumbCol = [hex("#fffdf5"), hex("#ebe3d3"), hex("#c7bfae")];

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.42 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }
  function put(buf, occ, x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    buf[i] = col;
    if (occ) occ[i] = 1;
  }

  // Static pastel yellow mini dustpan tilted slightly left-up to lower-right!
  const panRaw = new Uint32Array(size * size);
  const panOcc = new Uint8Array(size * size);

  // Subtle floor shadow beneath pan
  for (let x = 22; x <= 116; x++) {
    for (let y = 123; y <= 127; y++) {
      const e = Math.min(x - 22, 116 - x);
      if (y === 127 && e < 12) continue;
      if ((x + y) % 2 === 0 || y < 126) put(panRaw, panOcc, x, y, hex("#1c1a24"));
    }
  }

  // Handle extending upward-left from dustpan spine (from 42,68 to 23,36)
  for (let y = 30; y <= 76; y++) {
    for (let x = 18; x <= 52; x++) {
      const vx = x - 44, vy = y - 70;
      const ux = -0.45, uy = -0.89;
      const along = vx * ux + vy * uy;
      const across = -vx * uy + vy * ux;
      if (along < -2 || along > 42) continue;
      const halfW = 7.2 + (along > 32 ? Math.sin(((along - 32) / 10) * Math.PI) * 1.4 : 0);
      if (Math.abs(across) > halfW) continue;
      // Hang hole near tip of handle
      if (Math.hypot(along - 34, across) < 2.8) continue;
      const lum = 0.72 - (across / halfW) * 0.24 - (along / 42) * 0.08;
      put(panRaw, panOcc, x, y, pick(panR, lum, x, y, 0.35));
    }
  }

  // Scoop tray trapezoid + raised back/left/right side walls (x=22..112, y=64..124)
  for (let y = 62; y <= 124; y++) {
    for (let x = 20; x <= 116; x++) {
      // Gently angled trapezoidal silhouette
      const v = (y - 64) / 58; // 0 top back, 1 front metal lip
      const leftLim = 24 + v * 12;
      const rightLim = 92 + v * 22;
      if (y < 64 || y > 123) continue;
      if (x < leftLim || x > rightLim) continue;

      const u = (x - leftLim) / Math.max(1, rightLim - leftLim);
      const tex = (smoothNoise(x * 0.22, y * 0.22) - 0.5) * 0.08;

      // Brushed metal rubber-edge front scoop lip (bottom 11px)
      if (y >= 111) {
        const lv = (y - 111) / 12;
        const shine = Math.max(0, 1 - Math.abs(u - 0.38) * 2.5) * 0.28;
        let lum = 0.66 - lv * 0.22 + shine;
        if (y === 111) lum += 0.14;
        if (y >= 121) lum -= 0.18;
        put(panRaw, panOcc, x, y, pick(lipR, lum, x, y, 0.35));
        continue;
      }

      // Raised curved back wall / rim edge along top & left/right
      if (u < 0.09 || u > 0.91 || v < 0.13) {
        let lum = u < 0.09 ? 0.54 - v * 0.16 : u > 0.91 ? 0.38 - v * 0.14 : 0.78 - u * 0.18;
        if (v < 0.04 || u < 0.03) lum += 0.12;
        put(panRaw, panOcc, x, y, pick(panR, lum + tex, x, y, 0.38));
      } else {
        // Concave matte pastel-yellow interior tray floor
        let lum = 0.60 + v * 0.14 - (1 - u) * 0.16 + tex;
        if (v < 0.24) lum -= 0.14; // ambient occlusion crease against back wall
        put(panRaw, panOcc, x, y, pick(panR, lum, x, y, 0.42));
      }
    }
  }

  // Subtle plastic ridge curves inside pan floor
  for (let y = 78; y <= 108; y++) {
    for (const bx of [54, 74, 92]) {
      const px = Math.round(bx + (y - 78) * 0.25);
      put(panRaw, panOcc, px, y, panR[2]);
      put(panRaw, panOcc, px + 1, y, panR[4]);
    }
  }

  // Outlined static dustpan
  const panSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (panOcc[i]) { panSprite[i] = panRaw[i]; continue; }
      if (panOcc[i - 1] || panOcc[i + 1] || panOcc[i - size] || panOcc[i + size]) {
        panSprite[i] = y > 110 ? outD : y < 56 ? outL : outM;
      }
    }
  }

  // Precompute short-handled sky-blue brush sprite with fine individual cream/tan bristle strands!
  const bRaw = new Uint32Array(size * size);
  const bOcc = new Uint8Array(size * size);
  const bCx = 104, bCy = 78;

  // Handle tilted up-right (x=104..136, y=30..64)
  for (let y = 26; y <= 82; y++) {
    for (let x = 70; x <= 142; x++) {
      const vx = x - bCx, vy = y - bCy;
      // Rotate into brush local coords where -ly is handle up-right and +ly is bristles down-left
      const ang = 0.56;
      const lx = vx * Math.cos(ang) + vy * Math.sin(ang);
      const ly = -vx * Math.sin(ang) + vy * Math.cos(ang);

      // Plump ergonomic rounded blue knob handle (no fishtail flare!)
      if (ly < -16 && ly > -47) {
        const uH = (-ly - 16) / 31;
        const w = uH < 0.72 ? (6.4 + Math.sin(uH * Math.PI * 0.9) * 2.8) : (9.2 * Math.sqrt(Math.max(0, 1 - Math.pow((uH - 0.72) / 0.28, 2))));
        if (Math.abs(lx) <= w) {
          // Hang eyelet near rounded tip
          if (Math.hypot(lx, ly + 39) < 2.2) continue;
          const lum = 0.74 - (lx / Math.max(1, w)) * 0.26 + (ly < -36 ? 0.10 : 0);
          put(bRaw, bOcc, x, y, pick(blueR, lum, x, y, 0.34));
          continue;
        }
      }
      // Curved shoulder cap clamping bristle block
      if (ly >= -18 && ly <= 4) {
        const v = (ly + 18) / 22;
        const w = 9.0 + Math.sin(v * Math.PI * 0.65) * 14.5;
        if (Math.abs(lx) <= w) {
          const g = (smoothNoise(lx * 0.3, ly * 0.3) - 0.5) * 0.08;
          let lum = 0.76 - (lx / w) * 0.26 - v * 0.14 + g;
          if (ly >= 1) lum -= 0.18;
          put(bRaw, bOcc, x, y, pick(blueR, lum, x, y, 0.36));
          continue;
        }
      }
      // Fine dense bristle strands fanning gently outward down-left (ly 4..30)
      if (ly > 4 && ly <= 30) {
        const v = (ly - 4) / 26;
        const w = 22.0 + v * 5.0;
        if (Math.abs(lx) <= w) {
          // Individual vertical strand striations!
          const strandPhase = (lx / (1 + v * 0.22)) * 2.1;
          const strand = Math.sin(strandPhase) * 0.16 + (hash2(Math.round(lx * 1.4), 7) - 0.5) * 0.14;
          // Jaggered natural bristle tips at bottom edge
          const tipCut = 27 + (hash2(Math.round(lx * 2), 19) * 3.5);
          if (ly > tipCut) continue;
          let lum = 0.68 - v * 0.18 - (lx / w) * 0.18 + strand;
          if (v < 0.15) lum -= 0.16; // clamp shadow
          put(bRaw, bOcc, x, y, pick(brisR, lum, x, y, 0.38));
        }
      }
    }
  }
  const brushSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (bOcc[i]) { brushSprite[i] = bRaw[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - size] || bOcc[i + size]) {
        brushSprite[i] = y > 92 ? outD : outM;
      }
    }
  }

  // Deterministic eraser crumbs resting in pan & swept lightly
  const crumbs = [
    { x: 46, y: 92 }, { x: 54, y: 99 }, { x: 64, y: 103 }, { x: 71, y: 95 },
    { x: 82, y: 106 }, { x: 88, y: 97 }, { x: 96, y: 107 }, { x: 62, y: 88 },
    { x: 78, y: 89 }, { x: 51, y: 105 }, { x: 92, y: 101 }
  ];

  const totalFrames = 36;
  return function(frame = 0) {
    data.set(panSprite);
    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    const u = t / totalFrames;

    // Two brisk sweeping passes across dustpan lip/floor, then return to resting perch!
    let shiftX = 0, shiftY = 0, tilt = 0;
    if (u < 0.25) {
      const p = u / 0.25;
      shiftX = -Math.sin(p * Math.PI) * 18;
      shiftY = Math.sin(p * Math.PI) * 10;
      tilt = Math.sin(p * Math.PI) * -0.18;
    } else if (u >= 0.30 && u < 0.56) {
      const p = (u - 0.30) / 0.26;
      shiftX = -Math.sin(p * Math.PI) * 24;
      shiftY = Math.sin(p * Math.PI) * 12;
      tilt = Math.sin(p * Math.PI) * -0.22;
    } else if (u >= 0.62) {
      const p = (u - 0.62) / 0.38;
      shiftY = Math.sin(p * Math.PI) * -2.2;
      tilt = Math.sin(p * Math.PI) * 0.05;
    }

    // Draw eraser crumbs (tiny soft ivory pellets) slightly jostled during sweep!
    const jostle = (u < 0.56) ? Math.sin(u * Math.PI * 6) * 2.0 : 0;
    for (let i = 0; i < crumbs.length; i++) {
      const c = crumbs[i];
      const cx = Math.round(c.x + (i < 5 ? jostle * 0.7 : -jostle * 0.4));
      const cy = Math.round(c.y + (i % 2 === 0 ? jostle * 0.3 : 0));
      if (cx > 36 && cx < 106 && cy > 76 && cy < 110) {
        data[cy * size + cx] = crumbCol[i % 3];
        if (i % 3 === 0) data[cy * size + cx + 1] = crumbCol[(i + 1) % 3];
      }
    }

    // Blit rotated + translated sky-blue hand brush
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    const dxB = Math.round(shiftX), dyB = Math.round(shiftY);
    for (let y = 12; y < size - 12; y++) {
      const ly = y - (bCy + dyB);
      const dstRow = y * size;
      for (let x = 16; x < size - 12; x++) {
        const lx = x - (bCx + dxB);
        const sx = Math.round(bCx + lx * cos + ly * sin);
        const sy = Math.round(bCy - lx * sin + ly * cos);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const col = brushSprite[sy * size + sx];
          if (col) data[dstRow + x] = col;
        }
      }
    }

    // Subtle sparkle dust fleck popped off front lip mid-sweep
    if ((u > 0.10 && u < 0.22) || (u > 0.40 && u < 0.54)) {
      const p = (u < 0.25 ? (u - 0.10) / 0.12 : (u - 0.40) / 0.14);
      const sx = Math.round(78 - p * 14), sy = Math.round(111 - Math.sin(p * Math.PI) * 9);
      data[sy * size + sx] = crumbCol[0];
      data[(sy - 1) * size + sx + 2] = crumbCol[1];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return eraser_dust_broom_mini_hi;
},
function(){
const charred_cedar_plank_hi = (() => {
  // 木目が浮き立つ焼き杉の黒板材　12fps・48コマ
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
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#0f0f15"), outM = hex("#242430"), outL = hex("#454859");
  // Deep obsidian charcoal yakisugi ramp up to brushed cool silver-ash raised grain ridges!
  const charR = ["#111118","#1b1c26","#272936","#353848","#464b5f","#5a6078","#737b94","#919ab3","#b6c0d6","#dce4f2","#f2f6fc"].map(hex);
  const sideR = ["#101016","#191a24","#242533","#313344","#414559","#53586e"].map(hex);

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.45 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }

  // Tall architectural charred cedar plank shown at slight isometric 3/4 depth
  // Height: y=18..146 (129px -> ~79% occupancy!), Width: x=46..118 (73px)
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const ridgeMap = new Float32Array(size * size); // stores raised silver woodgrain elevation!

  // Subtle floor shadow under plank base
  for (let x = 44; x <= 119; x++) {
    for (let y = 143; y <= 146; y++) {
      if (y === 146 && (x < 50 || x > 113)) continue;
      if ((x + y) % 2 === 0 || y < 145) {
        baseBuf[y * size + x] = hex("#13131a");
        occ[y * size + x] = 1;
      }
    }
  }

  for (let y = 18; y <= 144; y++) {
    for (let x = 44; x <= 120; x++) {
      // Slight architectural bevel corner shape:
      // Top end-grain plane: y=18..28 slanting subtly from back-right (x=54..119) to front (x=46..108)
      const isTopFace = (y >= 18 && y <= 27 && x >= Math.round(52 - (y - 18) * 0.7) && x <= Math.round(118 - (y - 18) * 0.7));
      // Broad front vertical board face: x=46..109, y=27..143
      const isFront = (y >= 27 && y <= 143 && x >= 46 && x <= 109);
      // Right thickness edge face: x=109..119, slanting gently along isometric depth
      const rightStart = 109;
      const rightEnd = Math.round(119 - (y >= 134 ? (y - 134) * 0.85 : 0));
      const isRight = (y >= 19 && y <= 143 && x > rightStart && x <= rightEnd && y >= 27 - (x - 109) * 0.85);

      if (!isTopFace && !isFront && !isRight) continue;
      const idx = y * size + x;
      occ[idx] = 1;

      if (isTopFace) {
        // Sawn cross-section end-grain growth rings + alligator-char crack edges!
        const u = (x - 79) / 34;
        const v = (y - 22.5) / 6.0;
        const ring = Math.sin(Math.hypot(u * 3.4, v * 1.4) * 3.6 + smoothNoise(x * 0.2, y * 0.2) * 1.8);
        const charBreak = hash2(x, y) > 0.88 ? -0.18 : 0;
        let lum = 0.26 + (ring * 0.5 + 0.5) * 0.34 + charBreak;
        if (y === 27) lum += 0.22; // front chamfer edge catches light!
        ridgeMap[idx] = clamp((ring * 0.5 + 0.5), 0, 1);
        baseBuf[idx] = pick(charR, lum, x, y, 0.42);
      } else if (isRight) {
        // Side thickness charred edge with vertical cracks & faint depth shading
        const u = (x - 109) / 10;
        const crack = Math.sin(y * 0.34 + smoothNoise(x * 0.3, y * 0.14) * 3.2) < -0.78 ? -0.22 : 0;
        const fiber = smoothNoise(x * 0.5, y * 0.08) * 0.18;
        let lum = 0.24 - u * 0.12 + fiber + crack;
        if (x === 110) lum += 0.16; // crisp right-front bevel highlight!
        baseBuf[idx] = pick(sideR, lum, x, y, 0.4);
      } else {
        // FRONT FACE: sculptural cathedral yakisugi woodgrain rings + alligator char checks!
        const u = (x - 75.5) / 32; // center grain knot slightly off-center for organic beauty
        const v = (y - 83) / 60;
        const warp = smoothNoise(x * 0.05, y * 0.03) * 0.9 + smoothNoise(x * 0.11, y * 0.06) * 0.35;
        // Authentic Japanese cedar cathedral arch curves: concentric oval rings stretched vertically!
        const distCathedral = Math.hypot(u * 2.15 + Math.sin(v * 2.6) * 0.20, v * 0.72 + warp * 0.18);
        const grainWave = Math.cos(distCathedral * 15.5 + warp * 2.4);
        // Sculpted latewood ridges stand proud and glow cool brushed silver-grey!
        const ridge = Math.pow(clamp(grainWave * 0.5 + 0.5, 0, 1), 1.65);

        // Secondary vertical wood fiber & delicate horizontal alligator char micro-cracks
        const fineGrain = smoothNoise(x * 0.65, y * 0.09);
        const checkH = (Math.abs((y * 0.18 + smoothNoise(x * 0.2, y * 0.08) * 1.4) % 1 - 0.5) < 0.045) && fineGrain > 0.52;
        const checkV = (Math.abs(Math.sin(x * 0.52 + smoothNoise(x * 0.1, y * 0.05) * 3.0)) > 0.97) && hash2(x, Math.floor(y / 6)) > 0.45;

        // Subtle side-bevel & upper-left sheen
        const bevelL = x <= 48 ? 0.20 : 0;
        const bevelR = x >= 107 ? -0.14 : 0;
        const topLip = y <= 29 ? 0.18 : 0;
        const botShade = y >= 138 ? -0.16 : 0;

        let lum = 0.06 + ridge * 0.44 + fineGrain * 0.08 + bevelL + bevelR + topLip + botShade;
        if (checkH || checkV) lum -= 0.14;
        // Store ridge height so animated silver sheen glides specifically along raised cedar rings!
        ridgeMap[idx] = ridge;
        baseBuf[idx] = pick(charR, lum, x, y, 0.48);
      }
    }
  }

  // Selective cool charcoal-silver outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 130 ? outD : y < 32 ? outL : outM;
      }
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    const u = t / totalFrames;

    // Quiet cool silver light band glides smoothly downward-diagonally across the raised grain ridges!
    const sweepY = 12 + u * 150;
    for (let y = 26; y <= 143; y++) {
      for (let x = 46; x <= 109; x++) {
        const idx = y * size + x;
        const r = ridgeMap[idx];
        if (r < 0.25) continue;
        // Diagonal glint ribbon sweeps cleanly down the woodgrain arches
        const dist = Math.abs((y - sweepY) - (x - 78) * 0.28);
        if (dist < 18) {
          const band = 1 - dist / 18;
          const glint = band * band * r;
          if (glint > 0.16) {
            const c = pick(charR, clamp(0.45 + glint * 0.56, 0, 1), x, y, 0.35);
            data[idx] = c;
          }
        }
      }
    }

    // Subtle crisp sparkle gliding down top-left front chamfer edge
    const edgeY = Math.round(28 + u * 112);
    if (edgeY >= 28 && edgeY <= 140) {
      data[edgeY * size + 46] = charR[10];
      data[edgeY * size + 47] = charR[9];
      if (edgeY > 28) data[(edgeY - 1) * size + 46] = charR[8];
    }

    // Tiny subtle ash-silver highlight catch across top end-grain edge near frame 0..16
    if (t < 24) {
      const gx = 52 + Math.round((t / 24) * 52);
      if (gx < 108) {
        data[27 * size + gx] = charR[10];
        data[27 * size + gx + 1] = charR[9];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return charred_cedar_plank_hi;
}
]);
