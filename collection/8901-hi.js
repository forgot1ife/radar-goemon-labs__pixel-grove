window.pixelBatch("8901-hi",[
function(){
const ui_lock_secure_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const STEEL = makeRamp(["#2f3c5c", "#4b5e85", "#6e86ad", "#98b1d4", "#c5d8ee", "#eaf3fc"]);
  const BLUE_L = makeRamp(["#173a78", "#2253a3", "#2d71ca", "#4290ea", "#6bb1f8", "#a4d5ff"]);
  const BLUE_R = makeRamp(["#112759", "#193b7e", "#2253a4", "#316dc4", "#508ee2", "#83bcf7"]);
  const GOLD = makeRamp(["#6e340e", "#9a4d12", "#c86e18", "#e89422", "#f9bd3e", "#ffe078", "#fff6c2"]);
  const SHACKLE = makeRamp(["#3e4964", "#5c6c8c", "#8396b8", "#b2c4de", "#dde8f6", "#f8fbff"]);
  const OUT_N = rgb("#121a30");
  const OUT_M = rgb("#202e4d");
  const OUT_G = rgb("#3c1c08");
  const HOLE = rgb("#18131d");
  const HOLE_IN = rgb("#36201a");

  function shieldHalfWidth(y) {
    if (y < 16 || y > 148) return -1;
    if (y < 29) {
      const t = (y - 16) / 13;
      return 12 + t * 48;
    }
    if (y < 72) {
      const t = (y - 29) / 43;
      return 60 - t * 3.5;
    }
    const t = (y - 72) / 76;
    return 56.5 * Math.pow(1 - t, 0.72) * (1 - 0.14 * t);
  }

  function shieldTopY(ax) {
    if (ax > 60) return 999;
    if (ax < 14) return 16 + Math.pow(ax / 14, 1.8) * 3.2;
    const t = (ax - 14) / 46;
    return 19.2 + Math.pow(t, 1.45) * 9.8;
  }

  function shieldDist(x, y) {
    const ax = Math.abs(x - 82);
    const hw = shieldHalfWidth(y);
    const top = shieldTopY(ax);
    if (y < top || y > 147 || ax > hw) return 1;
    const dyTop = y - top;
    const dyBot = 147 - y;
    const dxSide = hw - ax;
    const approxSide = dxSide * (y < 72 ? 1 : 0.78);
    return -Math.min(dyTop, dyBot * 0.76, approxSide);
  }

  function distToSeg(px, py, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - x0 - t * dx, py - y0 - t * dy);
  }

  const base = new Uint32Array(N * N);
  const shieldMask = new Uint8Array(N * N);
  const faceMask = new Uint8Array(N * N);
  const rimMask = new Uint8Array(N * N);
  const lockMask = new Uint8Array(N * N);
  const shackleMask = new Uint8Array(N * N);

  // Layer 1: Shield shape & multi-tone metallic bezel + sapphire enamel face
  for (let y = 12; y <= 152; y++) {
    for (let x = 18; x <= 146; x++) {
      const d = shieldDist(x, y);
      if (d > 0) continue;
      const idx = y * N + x;
      shieldMask[idx] = 1;
      const ed = -d;
      const nx = (x - 82) / 60;
      const ny = (y - 78) / 68;
      const grain = (hash(x, y) - 0.5) * 0.055;
      if (ed < 11.5) {
        rimMask[idx] = 1;
        // Stepped beveled silver-steel frame
        const bevel = ed < 4.5 ? 0.85 : ed < 6.0 ? 0.25 : 0.65;
        let l = 0.52 - 0.34 * nx - 0.38 * ny + (bevel - 0.55) * 0.52 + grain;
        if (ed >= 4.2 && ed < 5.6) l -= 0.28; // engraved channel
        if (ed >= 10.0) l -= 0.34; // inner recess shadow onto enamel
        if (y < 29 && Math.abs(nx) < 0.7) l += 0.16;
        if (y > 125) l -= 0.15;
        base[idx] = pick(STEEL, l, x, y, 0.45);
      } else {
        faceMask[idx] = 1;
        const left = x < 82;
        const ridge = Math.abs(x - 82);
        const rad = Math.hypot((x - 74) / 48, (y - 58) / 56);
        let l = (left ? 0.62 : 0.46) - rad * 0.34 - ny * 0.18 + (hash(x, y) - 0.5) * 0.04;
        // Subtle brushed vertical enamel sheen lines
        l += Math.sin((x + y * 0.25) * 0.45) * 0.025;
        // Crisp inner bevel rim highlight & recessed edge shadow
        if (ed < 14.5) l += left ? 0.18 : -0.18;
        if (ridge < 1.5) l += left ? 0.22 : -0.14;
        if (y < 36) l += 0.14;
        // Soft ambient drop shadow cast by padlock onto the shield
        const shLockX = x - 85, shLockY = y - 97;
        if (shLockX > -29 && shLockX < 29 && shLockY > -26 && shLockY < 26) {
          const sx = Math.max(0, Math.abs(shLockX) - 21);
          const sy = Math.max(0, Math.abs(shLockY) - 18);
          if (Math.hypot(sx, sy) < 8) l -= 0.36;
        }
        base[idx] = pick(left ? BLUE_L : BLUE_R, l, x, y, 0.52);
      }
    }
  }

  // Ornamental shield rivets along the steel border
  const rivets = [
    [82, 23], [46, 30], [118, 30], [31, 52], [133, 52],
    [35, 86], [129, 86], [53, 118], [111, 118], [82, 139]
  ];
  for (const [rx, ry] of rivets) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.9) continue;
        const x = rx + dx, y = ry + dy;
        const i = y * N + x;
        if (!shieldMask[i]) continue;
        if (d > 2.15) base[i] = OUT_N;
        else {
          const l = clamp(0.65 - dx * 0.22 - dy * 0.24, 0, 1);
          base[i] = pick(SHACKLE, l, x, y, 0.3);
        }
      }
    }
  }

  // Subtle decorative shield filigree notches on upper corner crest
  for (let x = 70; x <= 94; x++) {
    const ax = Math.abs(x - 82);
    const y = Math.round(shieldTopY(ax) + 12.5);
    if (faceMask[y * N + x]) base[y * N + x] = mix(base[y * N + x], rgb("#85c8ff"), 0.55);
  }

  // Layer 2: Brushed steel U-shackle of padlock (anchored at y=73)
  for (let y = 39; y <= 76; y++) {
    for (let x = 58; x <= 106; x++) {
      let dTube = 99;
      let sAng = 0;
      if (y <= 60) {
        const dx = x - 82, dy = y - 60;
        const r = Math.hypot(dx, dy);
        dTube = Math.abs(r - 17.5);
        sAng = Math.atan2(dy, dx);
      } else {
        const dL = Math.abs(x - 64.5);
        const dR = Math.abs(x - 99.5);
        dTube = Math.min(dL, dR);
        sAng = dL < dR ? Math.PI : 0;
      }
      if (dTube > 5.7) continue;
      const idx = y * N + x;
      shackleMask[idx] = 1;
      if (dTube > 4.6) {
        base[idx] = OUT_N;
      } else {
        // Cylindrical cross-section lighting
        let nx = 0, ny = 0;
        if (y <= 60) {
          const r = Math.hypot(x - 82, y - 60) || 1;
          const off = (r - 17.5) / 4.6;
          nx = Math.cos(sAng) * off;
          ny = Math.sin(sAng) * off;
        } else {
          const cx = x < 82 ? 64.5 : 99.5;
          nx = (x - cx) / 4.6;
          ny = -0.25;
        }
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny)));
        let l = 0.24 + 0.72 * clamp(-0.35 * nx - 0.55 * ny + 0.72 * nz, 0, 1);
        if (y > 68) l -= (y - 68) * 0.055; // occlusion into gold lock body
        // Crisp specular ribbon running along outer-left arc
        if (dTube < 2.1 && x < 92 && y < 65) l += 0.22;
        l += (hash(x, y) - 0.5) * 0.04;
        base[idx] = pick(SHACKLE, l, x, y, 0.45);
      }
    }
  }

  // Dark socket shadows where shackle enters lock top
  for (const sx of [64, 99]) {
    for (let dx = -6; dx <= 6; dx++) {
      const i = 72 * N + sx + dx;
      base[i] = OUT_G;
    }
  }

  // Layer 3: Sculpted golden padlock body (55..109, 71..119)
  const lx0 = 54, lx1 = 110, ly0 = 71, ly1 = 118;
  for (let y = ly0 - 2; y <= ly1 + 2; y++) {
    for (let x = lx0 - 2; x <= lx1 + 2; x++) {
      const cx = (lx0 + lx1) * 0.5, cy = (ly0 + ly1) * 0.5;
      const dx = Math.max(0, Math.abs(x - cx) - 22.5);
      const dy = Math.max(0, Math.abs(y - cy) - 18.0);
      const rd = Math.hypot(dx, dy);
      if (rd > 7.2) continue;
      const idx = y * N + x;
      if (rd > 5.4) {
        base[idx] = y > 96 || x > 92 ? OUT_G : rgb("#592b0c");
        continue;
      }
      lockMask[idx] = 1;
      const nx = (x - cx) / 28;
      const ny = (y - cy) / 24;
      const edge = 5.4 - rd;
      let l = 0.56 - 0.28 * nx - 0.36 * ny;
      // Horizontal brushed brass grain + subtle banding
      l += (hash(x >> 1, y) - 0.5) * 0.045;
      l += Math.sin(y * 0.65) * 0.018;
      // Beveled golden plate edge
      if (x < lx0 + 5 || y < ly0 + 5) l += 0.22;
      if (x > lx1 - 6 || y > ly1 - 6) l -= 0.28;
      if (y >= ly0 + 5 && y <= ly0 + 6 && x >= lx0 + 5 && x <= lx1 - 5) l += 0.14;
      // Lower security band groove
      if (y === 106 || y === 107) l -= 0.22;
      if (y === 108) l += 0.12;
      // Side recessed shadow grooves
      if (x === 61 || x === 103) l -= 0.18;
      if (edge < 1.2) l -= 0.16;
      base[idx] = pick(GOLD, l, x, y, 0.45);
    }
  }

  // Corner pins on the padlock faceplate
  for (const [px, py] of [[60, 77], [104, 77], [60, 112], [104, 112]]) {
    base[py * N + px] = GOLD[6];
    base[py * N + px + 1] = GOLD[4];
    base[(py + 1) * N + px] = GOLD[3];
    base[(py + 1) * N + px + 1] = GOLD[1];
  }

  // Keyhole recessed bevel and obsidian slot
  for (let y = 83; y <= 107; y++) {
    for (let x = 74; x <= 90; x++) {
      const dTop = Math.hypot(x - 82, y - 90);
      const dSlot = distToSeg(x, y, 82, 92, 82, 103);
      const inHole = dTop <= 5.4 || (y >= 91 && y <= 104 && Math.abs(x - 82) <= 2.2 + (y - 91) * 0.16);
      const inBevel = dTop <= 7.1 || (y >= 91 && y <= 105.5 && Math.abs(x - 82) <= 3.7 + (y - 91) * 0.16);
      const idx = y * N + x;
      if (inHole) {
        base[idx] = dTop <= 4.0 && x < 82 && y < 90 ? HOLE_IN : HOLE;
      } else if (inBevel) {
        const rightBot = x > 82 || y > 95;
        base[idx] = rightBot ? GOLD[5] : GOLD[0];
      }
      void dSlot;
    }
  }

  // Selective outer colored outline around the entire shield (1px top, 2px bottom shadow)
  const finalBase = new Uint32Array(base);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (shieldMask[i]) continue;
      if (shieldMask[i - 1] || shieldMask[i + 1] || shieldMask[i - N] || shieldMask[i + N]) {
        finalBase[i] = y < 48 && x < 95 ? OUT_M : OUT_N;
      } else if (y > 88 && shieldMask[i - N * 2]) {
        finalBase[i] = OUT_N;
      }
    }
  }

  // Small crisp sparkle helper
  const WHITE = rgb("#ffffff");
  const ICE = rgb("#b8e7ff");
  const PALE_GOLD = rgb("#fff4b0");
  function drawStar(cx, cy, r, col) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.max(1, r >> 1) ? WHITE : col;
      if (cx + k > 2 && cx + k < N - 2) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 2) out[(cy + k) * N + cx] = c;
    }
    if (r >= 4) {
      out[(cy - 1) * N + cx - 1] = WHITE;
      out[(cy - 1) * N + cx + 1] = WHITE;
      out[(cy + 1) * N + cx - 1] = WHITE;
      out[(cy + 1) * N + cx + 1] = WHITE;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    out.set(finalBase);

    // Sweeping diagonal sheen across shield enamel, rim, and padlock
    const sweep = -110 + (f / 36) * 290;
    for (let y = 16; y <= 148; y++) {
      const row = y * N;
      const bandCenter = sweep + (y - 82) * 0.68;
      for (let x = 22; x <= 142; x++) {
        const i = row + x;
        if (!shieldMask[i]) continue;
        const d = x - bandCenter;
        if (d > -20 && d < 20) {
          const ad = Math.abs(d);
          if (lockMask[i]) {
            if (ad < 7) out[i] = mix(out[i], PALE_GOLD, ad < 3 ? 0.65 : 0.35);
          } else if (shackleMask[i]) {
            if (ad < 6) out[i] = mix(out[i], WHITE, ad < 2.5 ? 0.6 : 0.3);
          } else if (faceMask[i]) {
            if (ad < 8) out[i] = mix(out[i], WHITE, 0.58);
            else if (ad < 15) out[i] = mix(out[i], ICE, 0.38);
          } else if (rimMask[i]) {
            if (ad < 7) out[i] = mix(out[i], WHITE, 0.52);
          }
        }
        // Secondary thinner trailing gleam
        const d2 = x - (bandCenter - 32);
        if (Math.abs(d2) < 3.5 && (faceMask[i] || rimMask[i])) {
          out[i] = mix(out[i], ICE, 0.34);
        }
      }
    }

    // Alternating sparkle bursts on upper-right rim and lock corner
    const s1 = f >= 10 && f <= 20 ? [0, 2, 4, 6, 8, 9, 8, 6, 4, 2, 0][f - 10] : 0;
    const s2 = f >= 20 && f <= 30 ? [0, 2, 4, 5, 6, 7, 6, 5, 4, 2, 0][f - 20] : 0;
    const s3 = f >= 18 && f <= 26 ? [0, 2, 3, 4, 5, 4, 3, 2, 0][f - 18] : 0;
    drawStar(125, 39, s1, ICE);
    drawStar(40, 44, s2, ICE);
    drawStar(105, 76, s3, PALE_GOLD);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_lock_secure_hi;
},
function(){
const ui_dark_mode_moon_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const SKY = makeRamp(["#0b1026", "#10193b", "#172452", "#20336b", "#2d4587", "#3f5ca4"]);
  const RIM = makeRamp(["#1a2444", "#2c3c66", "#465c8c", "#6a82b5", "#9db4de", "#dce8fc"]);
  const MOON = makeRamp(["#a65314", "#cb6d19", "#e99124", "#f8b836", "#ffd95e", "#ffef96", "#fffbe0"]);
  const STAR_C = makeRamp(["#b87c1e", "#eab434", "#ffde66", "#fff5b8", "#ffffff"]);
  const OUT_DARK = rgb("#080c1c");
  const OUT_LIT = rgb("#1f2b50");
  const OUT_MOON = rgb("#5e2c0a");
  const DUST_C = [rgb("#6e84be"), rgb("#9bb2e6"), rgb("#d9e5ff")];

  const cx = 82, cy = 82, R = 64;
  const base = new Uint32Array(N * N);
  const innerMask = new Uint8Array(N * N);

  // Build circular midnight badge with beveled metallic rim and atmospheric night sky
  for (let y = 14; y <= 150; y++) {
    for (let x = 14; x <= 150; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > R + 2.2) continue;
      const i = y * N + x;
      if (r > R) {
        base[i] = y < 65 && x < 95 ? OUT_LIT : OUT_DARK;
        continue;
      }
      if (r > R - 9.0) {
        const nx = dx / R, ny = dy / R;
        const rimPos = (r - (R - 9.0)) / 9.0; // 0 inner, 1 outer
        let l = 0.50 - 0.34 * nx - 0.38 * ny;
        if (rimPos > 0.30 && rimPos < 0.45) l -= 0.25; // recessed ring groove
        if (rimPos < 0.14) l -= 0.30; // inner bevel shadow
        if (rimPos > 0.80) l += 0.12;
        l += (hash(x, y) - 0.5) * 0.04;
        base[i] = pick(RIM, l, x, y, 0.45);
      } else {
        innerMask[i] = 1;
        const md = Math.hypot(x - 73, y - 82);
        const halo = clamp(1 - md / 50, 0, 1);
        const cloud = snoise(x * 0.065 + 1.3, y * 0.085 - 0.4);
        const c2 = snoise(x * 0.12 - 2.1, y * 0.15 + 1.1);
        let l = 0.10 + halo * halo * 0.52 + (r < 34 ? 0.08 : 0) - (r / (R - 9)) * 0.24;
        if (cloud > 0.56 && y > 76) l += (cloud - 0.56) * 0.55;
        if (c2 > 0.68 && y < 66) l += 0.08;
        base[i] = pick(SKY, l, x, y, 0.58);
      }
    }
  }

  // Tiny engraved bezel rivets every 45 degrees
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + Math.PI / 8;
    const rx = Math.round(cx + Math.cos(a) * (R - 4.2));
    const ry = Math.round(cy + Math.sin(a) * (R - 4.2));
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const i = (ry + dy) * N + rx + dx;
        if (dx === 0 && dy === 0) base[i] = RIM[5];
        else if (dx + dy < 0) base[i] = RIM[4];
        else base[i] = RIM[1];
      }
    }
  }

  // Tiny distant background stars baked inside night sky
  const dust = [
    [52, 46, 1], [66, 38, 0], [95, 42, 1], [116, 52, 0], [45, 72, 0],
    [122, 74, 1], [110, 108, 0], [88, 122, 1], [54, 118, 0], [41, 96, 1],
    [76, 56, 0], [102, 92, 0], [124, 96, 0], [68, 128, 0]
  ];

  // Crisp 4-point diamond star painter inside sky mask
  function paintStar(sx, sy, rad, bright) {
    if (rad <= 0) return;
    const ir = Math.ceil(rad);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const x = sx + dx, y = sy + dy;
        const i = y * N + x;
        if (!innerMask[i]) continue;
        const adx = Math.abs(dx), ady = Math.abs(dy);
        const starDist = Math.pow(adx / rad, 0.52) + Math.pow(ady / rad, 0.52);
        if (starDist <= 1.0) {
          const core = 1 - Math.hypot(dx, dy) / (rad * 0.85);
          const l = clamp(core * 0.85 + bright * 0.3, 0, 1);
          out[i] = pick(STAR_C, l, x, y, 0.35);
        }
      }
    }
  }

  const moonBuf = new Uint32Array(N * N);
  const moonOcc = new Uint8Array(N * N);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.set(base);

    // Subtle twinkling distant stardust
    for (let k = 0; k < dust.length; k++) {
      const [sx, sy, sz] = dust[k];
      const pulse = 0.5 + 0.5 * Math.sin(ph * 2 + k * 1.9);
      const col = DUST_C[pulse > 0.72 ? 2 : pulse > 0.36 ? 1 : 0];
      out[sy * N + sx] = col;
      if (sz && pulse > 0.78) {
        out[sy * N + sx - 1] = DUST_C[0];
        out[sy * N + sx + 1] = DUST_C[0];
        out[(sy - 1) * N + sx] = DUST_C[0];
        out[(sy + 1) * N + sx] = DUST_C[0];
      }
    }

    // Mathematical crescent moon rotated cleanly each frame (zero pixel jagging)
    const ang = -0.22 + Math.sin(ph) * 0.14;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const bob = Math.sin(ph) * 1.6;
    const mcx = 76, mcy = 82 + bob;
    const rOut = 32.5, rIn = 26.0, shiftX = 15.0, shiftY = -5.5;

    const minX = 36, maxX = 120, minY = 38, maxY = 126;
    moonOcc.fill(0);
    for (let y = minY; y <= maxY; y++) {
      const row = y * N;
      for (let x = minX; x <= maxX; x++) {
        if (!innerMask[row + x]) continue;
        const dx = x - mcx, dy = y - mcy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const d1 = Math.hypot(lx, ly);
        const d2 = Math.hypot(lx - shiftX, ly - shiftY);
        if (d1 <= rOut && d2 >= rIn) {
          const idx = row + x;
          moonOcc[idx] = 1;
          // 3D pillowy crescent shading + craters
          const edgeO = rOut - d1;
          const edgeI = d2 - rIn;
          const cr1 = Math.hypot(lx + 17, ly + 8);
          const cr2 = Math.hypot(lx + 19, ly - 10);
          const cr3 = Math.hypot(lx + 6, ly - 22);
          const nz = Math.sqrt(clamp(1 - (d1 / rOut) ** 2, 0, 1));
          let l = 0.36 + 0.42 * nz - 0.18 * (lx / rOut) - 0.24 * (ly / rOut);
          if (edgeO < 4.5 && lx < 4) l += 0.26 * (1 - edgeO / 4.5);
          if (edgeI < 4.2) l -= 0.22 * (1 - edgeI / 4.2);
          // Warm lunar surface craters
          if (cr1 < 5.0) l -= cr1 < 3.6 ? 0.20 : 0.08;
          if (cr2 < 3.6) l -= 0.18;
          if (cr3 < 2.8) l -= 0.15;
          // Gentle lower terminator bounce light
          if (ly > 14 && edgeO < 8) l -= 0.16;
          l += (hash(x, y) - 0.5) * 0.035;
          moonBuf[idx] = pick(MOON, l, x, y, 0.42);
        }
      }
    }

    // Soft warm glow halo onto surrounding sky + colored outline
    for (let y = minY; y <= maxY; y++) {
      const row = y * N;
      for (let x = minX; x <= maxX; x++) {
        const idx = row + x;
        if (moonOcc[idx]) {
          out[idx] = moonBuf[idx];
        } else if (innerMask[idx] && (moonOcc[idx - 1] || moonOcc[idx + 1] || moonOcc[idx - N] || moonOcc[idx + N])) {
          out[idx] = y > 96 || x > 82 ? OUT_MOON : rgb("#8c4a14");
        }
      }
    }

    // Two primary golden stars alternating in twinkling size
    const tw1 = 0.5 + 0.5 * Math.sin(ph * 2);
    const tw2 = 0.5 + 0.5 * Math.sin(ph * 2 + Math.PI * 0.85);
    const tw3 = 0.5 + 0.5 * Math.sin(ph * 3 + 2.1);
    paintStar(105, 58, 9.0 + tw1 * 4.5, tw1);
    paintStar(114, 83, 5.5 + tw2 * 3.8, tw2);
    paintStar(90, 44, 3.0 + tw3 * 2.5, tw3);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_dark_mode_moon_hi;
},
function(){
const gui_party_badge_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const GOLD = makeRamp(["#59280b", "#8a4211", "#ba6417", "#e38f24", "#f8be41", "#ffdf78", "#fff7c8"]);
  const FIELD = makeRamp(["#0e2454", "#17387a", "#2253a8", "#3173cf", "#4d95eb", "#7ec0ff"]);
  const HERO_C = makeRamp(["#09142c", "#112247", "#1a3568", "#274c8c", "#3e6eb4"]);
  const HERO_L = makeRamp(["#11244d", "#1c3b73", "#2b589c", "#4278c4", "#669ee6"]);
  const HERO_R = makeRamp(["#1b427c", "#2960ab", "#3b80d4", "#5aa2f0", "#91cbff"]);
  const OUT_G = rgb("#301607");
  const OUT_N = rgb("#121933");

  // Ornate winged heraldic crest shield silhouette
  function crestDist(x, y) {
    const ax = Math.abs(x - 82);
    // Flared top crown peak
    let top = 26;
    if (ax < 18) top = 18 + Math.pow(ax / 18, 1.35) * 9;
    else if (ax < 44) top = 27 + Math.sin(((ax - 18) / 26) * Math.PI) * 3.5;
    else if (ax < 62) top = 26 - ((ax - 44) / 18) * 3.0;
    else return 1;
    // Lower tapered crest with wing curls at shoulders
    let hw = 58;
    if (y < 42) hw = 58 + Math.sin(((y - 23) / 19) * Math.PI) * 4.5;
    else if (y < 76) hw = 58 - ((y - 42) / 34) * 5.0;
    else if (y <= 145) {
      const t = (y - 76) / 69;
      hw = 53 * Math.pow(1 - t, 0.72) * (1 - 0.16 * t);
    } else return 1;
    if (y < top || ax > hw) return 1;
    return -Math.min(y - top, (145 - y) * 0.85, (hw - ax) * (y < 76 ? 0.95 : 0.78));
  }

  const base = new Uint32Array(N * N);
  const shieldMask = new Uint8Array(N * N);
  const faceMask = new Uint8Array(N * N);
  const starMask = new Uint8Array(N * N);
  const rimMaps = [new Uint8Array(N * N), new Uint8Array(N * N), new Uint8Array(N * N)]; // left, center, right contour masks
  const figMaps = [new Uint8Array(N * N), new Uint8Array(N * N), new Uint8Array(N * N)];

  // Layer 1: Ornate gold frame & damask sapphire enamel background
  for (let y = 14; y <= 150; y++) {
    for (let x = 16; x <= 148; x++) {
      const d = crestDist(x, y);
      if (d > 0) continue;
      const idx = y * N + x;
      shieldMask[idx] = 1;
      const ed = -d;
      const nx = (x - 82) / 62;
      const ny = (y - 80) / 64;
      if (ed < 10.5) {
        let l = 0.54 - 0.30 * nx - 0.34 * ny + (hash(x, y) - 0.5) * 0.04;
        if (ed > 3.6 && ed < 5.4) l -= 0.28; // carved double gold molding
        if (ed < 2.2 && y < 78) l += 0.20;
        if (ed > 8.6) l -= 0.30; // recessed drop onto blue field
        // Crown bump highlight
        if (Math.abs(x - 82) < 16 && y < 31) l += 0.20;
        base[idx] = pick(GOLD, l, x, y, 0.45);
      } else {
        faceMask[idx] = 1;
        // Subtle diamond damask tapestry weave
        const dm = Math.abs(((x + y) % 14) - 7) + Math.abs(((x - y + 200) % 14) - 7);
        const rad = Math.hypot((x - 82) / 48, (y - 72) / 56);
        let l = 0.68 - rad * 0.44 - ny * 0.14;
        if (dm === 6 || dm === 7) l += 0.08;
        if (ed < 14.0) l -= 0.18;
        base[idx] = pick(FIELD, l, x, y, 0.48);
      }
    }
  }

  // Ornate gold studs on frame shoulders and tip
  for (const [sx, sy] of [[82, 23], [32, 33], [132, 33], [30, 68], [134, 68], [82, 138]]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.8) continue;
        const i = (sy + dy) * N + sx + dx;
        if (!shieldMask[i]) continue;
        base[i] = d > 2.0 ? OUT_G : pick(GOLD, clamp(0.75 - dx * 0.2 - dy * 0.22, 0, 1), sx + dx, sy + dy, 0.2);
      }
    }
  }

  // Helper to paint an adventurer bust silhouette (head + curved shoulders)
  function drawHero(id, hx, hy, hr, sx, sy, srx, sry, ramp, clipBack) {
    const fm = figMaps[id];
    for (let y = 36; y <= 136; y++) {
      for (let x = 28; x <= 136; x++) {
        const idx = y * N + x;
        if (!faceMask[idx]) continue;
        const inHead = Math.hypot((x - hx) / hr, (y - hy) / (hr * 1.08)) <= 1.0;
        const dxS = (x - sx) / srx;
        const dyS = (y - sy) / sry;
        const inBody = dyS >= -0.95 && Math.hypot(dxS, Math.min(0, dyS) * 1.08 + Math.max(0, dyS) * 0.12) <= 1.0 && y <= sy + sry * 0.72;
        if (inHead || inBody) {
          if (clipBack && (figMaps[0][idx] || figMaps[1][idx] || figMaps[2][idx])) {
            // Front figure naturally overlaps back figures
          }
          fm[idx] = 1;
          const l = inHead
            ? clamp(0.58 - (x - hx) / (hr * 2.1) - (y - hy) / (hr * 2.2), 0.1, 0.95)
            : clamp(0.52 - dxS * 0.38 - (y - sy) / (sry * 1.6), 0.08, 0.9);
          base[idx] = pick(ramp, l, x, y, 0.4);
        }
      }
    }
    // Crisp darker silhouette edge & record contour mask for sequential aura animation
    for (let y = 38; y <= 135; y++) {
      for (let x = 28; x <= 135; x++) {
        const idx = y * N + x;
        if (!fm[idx]) continue;
        const isEdge = !fm[idx - 1] || !fm[idx + 1] || !fm[idx - N] || !fm[idx + N];
        const isThick = isEdge || !fm[idx - 2] || !fm[idx + 2] || !fm[idx - N * 2] || !fm[idx + N * 2];
        if (isEdge) base[idx] = mix(base[idx], OUT_N, 0.65);
        if (isThick) rimMaps[id][idx] = 1;
      }
    }
  }

  // Draw left & right companions first, then center leader on top
  drawHero(0, 56, 67, 11.2, 54, 102, 18.5, 25, HERO_L, false);
  drawHero(2, 108, 67, 11.2, 110, 102, 18.5, 25, HERO_R, false);
  drawHero(1, 82, 61, 13.4, 82, 100, 23.5, 28, HERO_C, true);

  // Subtle cloak collar / cape highlight lines on center leader
  for (let y = 78; y <= 116; y++) {
    for (let x = 66; x <= 98; x++) {
      const i = y * N + x;
      if (!figMaps[1][i]) continue;
      if (Math.abs(Math.abs(x - 82) - (y - 74) * 0.42) < 1.1 && y < 104) {
        base[i] = pick(HERO_C, 0.72, x, y, 0.25);
      }
    }
  }

  // Layer 3: Sculpted faceted 5-pointed golden star in front center
  const scx = 82, scy = 104, rOut = 21.5, rIn = 9.0;
  const starPts = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + k * Math.PI / 5;
    const r = k % 2 === 0 ? rOut : rIn;
    starPts.push([scx + Math.cos(a) * r, scy + Math.sin(a) * r]);
  }
  function triArea(ax, ay, bx, by, cx, cy) {
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  }

  // Cast soft drop shadow from star onto heroes
  for (let y = 82; y <= 128; y++) {
    for (let x = 58; x <= 108; x++) {
      const px = x - 2, py = y - 3;
      let hit = false;
      for (let k = 0; k < 10; k++) {
        const p1 = starPts[k], p2 = starPts[(k + 1) % 10];
        if (triArea(scx, scy, p1[0], p1[1], px, py) >= 0 &&
            triArea(p1[0], p1[1], p2[0], p2[1], px, py) >= 0 &&
            triArea(p2[0], p2[1], scx, scy, px, py) >= 0) { hit = true; break; }
      }
      if (hit && faceMask[y * N + x]) base[y * N + x] = mix(base[y * N + x], OUT_N, 0.45);
    }
  }

  // Faceted star lighting (10 triangular facets alternating bright/shaded around apex)
  const facetLight = [0.95, 0.56, 0.86, 0.36, 0.62, 0.24, 0.52, 0.34, 0.88, 0.72];
  for (let y = 80; y <= 128; y++) {
    for (let x = 58; x <= 106; x++) {
      const i = y * N + x;
      let fIdx = -1;
      for (let k = 0; k < 10; k++) {
        const p1 = starPts[k], p2 = starPts[(k + 1) % 10];
        if (triArea(scx, scy, p1[0], p1[1], x, y) >= -0.05 &&
            triArea(p1[0], p1[1], p2[0], p2[1], x, y) >= -0.05 &&
            triArea(p2[0], p2[1], scx, scy, x, y) >= -0.05) { fIdx = k; break; }
      }
      if (fIdx >= 0) {
        starMask[i] = 1;
        const d = Math.hypot(x - scx, y - scy) / rOut;
        const l = clamp(facetLight[fIdx] - d * 0.14 + (hash(x, y) - 0.5) * 0.04, 0.08, 1);
        base[i] = pick(GOLD, l, x, y, 0.38);
      }
    }
  }
  // Star crisp warm-brown outline
  for (let y = 78; y <= 130; y++) {
    for (let x = 56; x <= 108; x++) {
      const i = y * N + x;
      if (starMask[i]) continue;
      if (starMask[i - 1] || starMask[i + 1] || starMask[i - N] || starMask[i + N]) {
        base[i] = OUT_G;
      }
    }
  }

  // Selective outer outline around the whole badge
  const finalBase = new Uint32Array(base);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (shieldMask[i]) continue;
      if (shieldMask[i - 1] || shieldMask[i + 1] || shieldMask[i - N] || shieldMask[i + N]) {
        finalBase[i] = y < 50 && x < 98 ? rgb("#593215") : OUT_G;
      } else if (y > 90 && shieldMask[i - N * 2]) {
        finalBase[i] = OUT_G;
      }
    }
  }

  const GLOW_COLS = [rgb("#8be4ff"), rgb("#fff4a8"), rgb("#b8eaff")];
  const WHITE = rgb("#ffffff");
  const PALE_GOLD = rgb("#fff8c8");
  function drawSpark(cx, cy, r, col) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.max(1, r >> 1) ? WHITE : col;
      if (cx + k > 2 && cx + k < N - 2) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 2) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    out.set(finalBase);

    // Sequential rim-light wave across Left -> Center -> Right hero silhouettes
    const order = [0, 1, 2];
    for (let s = 0; s < 3; s++) {
      const id = order[s];
      const dist = Math.min(Math.abs(f - s * 12), 36 - Math.abs(f - s * 12));
      if (dist >= 9) continue;
      const strength = Math.pow(1 - dist / 9, 1.4);
      const rm = rimMaps[id];
      const gc = GLOW_COLS[id];
      for (let y = 42; y <= 132; y++) {
        const row = y * N;
        for (let x = 32; x <= 132; x++) {
          const i = row + x;
          if (rm[i] && !starMask[i]) {
            out[i] = mix(out[i], gc, 0.25 + strength * 0.7);
          }
        }
      }
    }

    // Traveling golden glint across the central star
    const gx = 54 + ((f / 36) * 60);
    for (let y = 81; y <= 127; y++) {
      const row = y * N;
      for (let x = 59; x <= 105; x++) {
        const i = row + x;
        if (!starMask[i]) continue;
        const d = Math.abs((x - gx) + (y - 104) * 0.55);
        if (d < 5.5) out[i] = mix(out[i], PALE_GOLD, d < 2.2 ? 0.78 : 0.42);
      }
    }

    // Twinkling crest sparkles
    const sp1 = f >= 4 && f <= 14 ? [0, 2, 4, 6, 7, 8, 7, 6, 4, 2, 0][f - 4] : 0;
    const sp2 = f >= 16 && f <= 26 ? [0, 2, 3, 5, 6, 7, 6, 5, 3, 2, 0][f - 16] : 0;
    const sp3 = f >= 24 && f <= 34 ? [0, 1, 3, 4, 5, 6, 5, 4, 3, 1, 0][f - 24] : 0;
    drawSpark(82, 83, sp1, PALE_GOLD);
    drawSpark(100, 99, sp2, PALE_GOLD);
    drawSpark(64, 99, sp3, GLOW_COLS[0]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_party_badge_hi;
},
function(){
const gui_guild_emblem_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const WOOD = makeRamp(["#3b1f12", "#5c301c", "#824928", "#ab6638", "#cf8850"]);
  const CRIMSON = makeRamp(["#380915", "#590e20", "#821629", "#a92030", "#cf333d", "#e85354"]);
  const GOLD = makeRamp(["#59280b", "#8a4211", "#ba6517", "#e39124", "#f8bf40", "#ffe27d", "#fff8ca"]);
  const STEEL = makeRamp(["#364059", "#546380", "#7c8ea8", "#aebdd4", "#d9e4f2", "#ffffff"]);
  const OUT_W = rgb("#241008");
  const OUT_C = rgb("#2b0711");
  const RUBY = makeRamp(["#5a0a24", "#a81838", "#e83450", "#ff8ba0"]);

  // Build wooden crossbar and finials (static)
  const rodBuf = new Uint32Array(N * N);
  const rodOcc = new Uint8Array(N * N);
  for (let y = 18; y <= 38; y++) {
    for (let x = 18; x <= 146; x++) {
      const i = y * N + x;
      // Lathe-turned wooden shaft
      if (x >= 28 && x <= 136 && y >= 24 && y <= 31) {
        rodOcc[i] = 1;
        const ny = (y - 27.5) / 3.8;
        const grain = Math.sin(x * 0.22 + hash(x >> 3, y) * 1.4) * 0.08;
        const l = 0.56 - ny * 0.42 + grain - (Math.abs(x - 82) > 48 ? 0.14 : 0);
        rodBuf[i] = pick(WOOD, l, x, y, 0.35);
      }
      // Hanging bracket rings
      if ((Math.abs(x - 42) <= 2.2 || Math.abs(x - 122) <= 2.2) && y >= 21 && y <= 34) {
        rodOcc[i] = 1;
        rodBuf[i] = pick(GOLD, 0.72 - (y - 21) / 16 * 0.55 - (x - 42 > 1 ? 0.15 : 0), x, y, 0.3);
      }
      // Golden endcap collars & finial knobs
      for (const sx of [25, 139]) {
        const dx = Math.abs(x - sx);
        if (dx <= 3 && y >= 22 && y <= 33) {
          rodOcc[i] = 1;
          rodBuf[i] = pick(GOLD, 0.72 - (y - 22) / 11 * 0.58, x, y, 0.3);
        }
        const kx = sx < 82 ? 19.5 : 144.5;
        const dk = Math.hypot((x - kx) / 5.2, (y - 27.5) / 6.0);
        if (dk <= 1.0) {
          rodOcc[i] = 1;
          const l = clamp(0.76 - (x - kx) * 0.08 - (y - 27.5) * 0.09, 0.1, 0.98);
          rodBuf[i] = pick(GOLD, l, x, y, 0.3);
        }
      }
    }
  }
  // Top hanging gold ring loops on rod
  for (let y = 16; y <= 24; y++) {
    for (let x = 76; x <= 88; x++) {
      const d = Math.hypot(x - 82, y - 22);
      if (d >= 3.2 && d <= 5.2) {
        const i = y * N + x;
        rodOcc[i] = 1;
        rodBuf[i] = pick(GOLD, 0.85 - (y - 16) * 0.06, x, y, 0.25);
      }
    }
  }

  // Precompute local banner emblem (crossed golden feather & steel greatsword) in banner-local coordinates (u: -44..44, v: 0..108)
  const EW = 96, EH = 112;
  const embBuf = new Uint32Array(EW * EH); // 0 = transparent, 1+ = color
  const embGold = new Uint8Array(EW * EH);

  function setEmb(u, v, col, isGold) {
    const iu = Math.round(u + 48), iv = Math.round(v);
    if (iu < 1 || iu >= EW - 1 || iv < 1 || iv >= EH - 1) return;
    const i = iv * EW + iu;
    embBuf[i] = col;
    embGold[i] = isGold ? 1 : 0;
  }

  // 1) Golden feather sweeping diagonally from bottom-left (-25, 76) to top-right (26, 20)
  for (let v = 14; v <= 84; v++) {
    for (let u = -34; u <= 34; u++) {
      // Transform along feather axis
      const fx = u - 0, fy = v - 48;
      const ca = Math.cos(0.76), sa = Math.sin(0.76);
      const along = fx * ca - fy * sa; // -38 (quill) .. +38 (tip)
      const across = fx * sa + fy * ca;
      if (along < -34 || along > 34) continue;
      // Quill shaft
      if (Math.abs(across) <= 1.65) {
        const l = 0.72 - along * 0.005 + (across < 0 ? 0.16 : -0.18);
        setEmb(u, v, pick(GOLD, l, u + 80, v + 40, 0.28), true);
        continue;
      }
      // Curved plume barbs
      if (along > -20) {
        const t = (along + 20) / 54; // 0 base -> 1 tip
        const width = Math.sin(Math.pow(t, 0.7) * Math.PI) * 14.5 * (across > 0 ? 1.08 : 0.92);
        const absA = Math.abs(across);
        if (absA <= width) {
          // Subtle individual feather barb cuts
          const notch = Math.sin(along * 0.78 - absA * 0.35);
          if (absA > width - 2.8 && notch < -0.22 && t > 0.15 && t < 0.9) continue;
          const stripe = Math.sin(along * 0.95 - absA * 0.45) * 0.11;
          const l = clamp(0.68 - (absA / (width + 1)) * 0.26 + (across < 0 ? 0.14 : -0.12) + stripe + t * 0.12, 0.18, 0.98);
          setEmb(u, v, pick(GOLD, l, u + 80, v + 40, 0.4), true);
        }
      }
    }
  }

  // 2) Crossed steel greatsword sweeping from top-left (-25, 21) to bottom-right (26, 75)
  for (let v = 14; v <= 86; v++) {
    for (let u = -34; u <= 34; u++) {
      const fx = u, fy = v - 48;
      const ca = Math.cos(-0.78), sa = Math.sin(-0.78);
      const along = fx * ca - fy * sa; // +36 tip (bottom-right), -36 pommel (top-left) -> invert so tip is top-left
      const s = -along; // +36 = tip top-left, -36 = pommel bottom-right
      const a = fx * sa + fy * ca;
      // Sharp tapered double-edged steel blade
      if (s >= -12 && s <= 35) {
        const bw = s > 24 ? (35 - s) * 0.56 : 6.1 - (s + 12) * 0.03;
        if (Math.abs(a) <= bw) {
          // Crisp central fuller & beveled edges
          const fuller = Math.abs(a) < 1.3 && s < 22 && s > -9;
          const l = fuller ? 0.28 : (a < 0 ? 0.84 - (Math.abs(a) / bw) * 0.18 : 0.42 - (Math.abs(a) / bw) * 0.18);
          setEmb(u, v, pick(STEEL, l + (hash(u + 80, v + 30) - 0.5) * 0.05, u + 80, v + 30, 0.35), false);
        }
      }
      // Ornate winged golden crossguard
      if (s >= -17 && s <= -10 && Math.abs(a) <= 13.5 - Math.abs(s + 13.5) * 0.7) {
        const l = clamp(0.75 - (a / 16) * 0.25 - (s + 13.5) * 0.06, 0.22, 0.96);
        setEmb(u, v, pick(GOLD, l, u + 80, v + 30, 0.32), true);
      }
      // Wrapped leather grip
      if (s >= -28 && s <= -17 && Math.abs(a) <= 3.0) {
        const wrap = Math.sin(s * 2.2) > 0 ? 0.14 : -0.14;
        setEmb(u, v, pick(WOOD, 0.48 + wrap - a * 0.1, u + 80, v + 30, 0.2), false);
      }
      // Golden pommel & ruby center jewel
      const dp = Math.hypot(s + 31, a);
      if (dp <= 4.4) {
        const col = dp < 2.1 ? pick(RUBY, 0.75 - (a + s + 31) * 0.15, u + 80, v + 30, 0.2) : pick(GOLD, 0.72 - dp * 0.1, u + 80, v + 30, 0.25);
        setEmb(u, v, col, dp >= 2.1);
      }
    }
  }

  // Dark outline pass around emblem inside banner-local space
  const embOut = new Uint32Array(embBuf);
  for (let v = 1; v < EH - 1; v++) {
    for (let u = 1; u < EW - 1; u++) {
      const i = v * EW + u;
      if (embBuf[i]) continue;
      if (embBuf[i - 1] || embBuf[i + 1] || embBuf[i - EW] || embBuf[i + EW]) {
        embOut[i] = OUT_C;
      }
    }
  }

  const clothOcc = new Uint8Array(N * N);
  const clothBuf = new Uint32Array(N * N);
  const clothGold = new Uint8Array(N * N);
  const WHITE = rgb("#ffffff");
  const PALE_GOLD = rgb("#fff8c4");

  function drawSpark(cx, cy, r, col) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.max(1, r >> 1) ? WHITE : col;
      if (cx + k > 2 && cx + k < N - 2) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 2) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);
    clothOcc.fill(0);
    clothGold.fill(0);

    // Build softly rippling crimson velvet banner from rod (y=31) down to swallowtail point (y=142)
    for (let y = 31; y <= 145; y++) {
      const v = y - 31; // 0 .. 114
      const fall = clamp(v / 100, 0, 1);
      const sway = Math.sin(ph - v * 0.055) * 4.4 * fall * fall;
      const halfW = 46 - fall * 2.5;
      const row = y * N;
      for (let x = 28; x <= 136; x++) {
        const u = x - (82 + sway);
        if (Math.abs(u) > halfW) continue;
        // Classic heraldic V-pointed swallowtail bottom edge with waving vertical hem
        const hemWave = Math.sin(ph - v * 0.06 + u * 0.06) * 2.2 * fall;
        const botY = 141 - Math.abs(u) * 0.42 + hemWave;
        if (y > botY) continue;
        const idx = row + x;
        clothOcc[idx] = 1;
        const distSide = halfW - Math.abs(u);
        const distBot = botY - y;
        const isTrim = distSide < 5.6 || distBot < 5.6 || (v < 6.0);
        if (isTrim) {
          // Braided antique gold border trim with subtle ripple sheen
          const braid = ((Math.round(u + v) & 3) === 0) ? -0.10 : 0.05;
          const fold = Math.sin(u * 0.14 + ph - v * 0.04) * 0.14 * fall;
          let l = 0.56 - (u / 48) * 0.22 + fold + braid;
          if (distSide > 1.8 && distSide < 3.0) l -= 0.22;
          if (distBot > 1.8 && distBot < 3.0) l -= 0.22;
          clothBuf[idx] = pick(GOLD, l, x, y, 0.35);
          clothGold[idx] = 1;
        } else {
          // Deep draped crimson velvet folds with damask diamond pattern
          const foldWave = Math.sin(u * 0.135 - ph * 1.0 + v * 0.032) * (0.14 + 0.18 * fall);
          const underRod = v < 10 ? (10 - v) * 0.045 : 0;
          const dm = Math.abs(((Math.round(u) + Math.round(v)) % 14 + 14) % 14 - 7) +
                     Math.abs(((Math.round(u) - Math.round(v)) % 14 + 14) % 14 - 7);
          let l = 0.58 - (u / 48) * 0.18 + foldWave - underRod + (hash(x, y) - 0.5) * 0.04;
          if (dm === 6) l += 0.09;
          if (distSide < 8.5 || distBot < 8.5) l -= 0.18; // recessed trim shadow
          clothBuf[idx] = pick(CRIMSON, l, x, y, 0.45);
        }
        // Overlay crossed golden feather & steel sword onto cloth coordinates
        const eu = Math.round(u + 48);
        const ev = Math.round(v + 2);
        if (eu >= 0 && eu < EW && ev >= 0 && ev < EH) {
          const ei = ev * EW + eu;
          const ec = embOut[ei];
          if (ec) {
            clothBuf[idx] = ec;
            clothGold[idx] = embGold[ei];
          }
        }
      }
    }

    // Center & corner swaying braided gold tassels below the banner
    for (const [tu, tyBase] of [[-41, 121], [0, 141], [41, 121]]) {
      const fall = (tyBase - 31) / 100;
      const sway = Math.sin(ph - (tyBase - 31) * 0.055) * 4.4 * fall * fall;
      const tipX = Math.round(82 + tu + sway + Math.sin(ph - 0.9 + tu * 0.05) * 2.0);
      const baseY = Math.round(tyBase + Math.sin(ph - 0.7 + tu * 0.06) * 2.0);
      const len = tu === 0 ? 11 : 9;
      for (let k = 0; k < len; k++) {
        const y = baseY + k;
        if (y >= N - 4) break;
        const w = k < 3 ? 2 : 3;
        const x0 = Math.round(tipX + (Math.sin(ph - 1.2) * k * 0.14));
        for (let dx = -w; dx <= w; dx++) {
          const i = y * N + x0 + dx;
          clothOcc[i] = 1;
          clothBuf[i] = pick(GOLD, 0.65 - (Math.abs(dx) / 4) * 0.35 - k * 0.03, x0 + dx, y, 0.25);
          clothGold[i] = 1;
        }
      }
    }

    // Selective outline & write banner pixels
    for (let y = 26; y < N - 2; y++) {
      const row = y * N;
      for (let x = 16; x < N - 16; x++) {
        const i = row + x;
        if (clothOcc[i]) {
          out[i] = clothBuf[i];
        } else if (clothOcc[i - 1] || clothOcc[i + 1] || clothOcc[i - N] || clothOcc[i + N]) {
          out[i] = OUT_C;
        }
      }
    }

    // Stamp static wooden crossbar & finials on top with crisp outline
    for (let y = 14; y <= 40; y++) {
      const row = y * N;
      for (let x = 14; x <= 150; x++) {
        const i = row + x;
        if (rodOcc[i]) {
          out[i] = rodBuf[i];
        } else if (rodOcc[i - 1] || rodOcc[i + 1] || rodOcc[i - N] || rodOcc[i + N]) {
          out[i] = OUT_W;
        }
      }
    }

    // Travelling metallic gleam across the golden feather, sword & gold border
    const sweep = -100 + (f / 36) * 260;
    for (let y = 32; y <= 145; y++) {
      const row = y * N;
      for (let x = 32; x <= 132; x++) {
        const i = row + x;
        if (!clothGold[i]) continue;
        const d = Math.abs((x - sweep) + (y - 80) * 0.65);
        if (d < 7.0) out[i] = mix(out[i], PALE_GOLD, d < 2.8 ? 0.72 : 0.36);
      }
    }

    // Crisp glints on emblem peaks
    const s1 = f >= 12 && f <= 22 ? [0, 2, 4, 6, 7, 8, 7, 6, 4, 2, 0][f - 12] : 0;
    const s2 = f >= 20 && f <= 30 ? [0, 2, 3, 5, 6, 5, 4, 3, 2, 1, 0][f - 20] : 0;
    drawSpark(101, 57, s1, PALE_GOLD);
    drawSpark(63, 62, s2, WHITE);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_guild_emblem_hi;
},
function(){
const gui_save_crystal_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const STONE = makeRamp(["#1a2236", "#2b3854", "#3f5073", "#586e96", "#7892ba", "#a3bcdb"]);
  const GOLD = makeRamp(["#59310f", "#8a4e16", "#ba711f", "#e49b2f", "#f8cb54", "#ffea98"]);
  // Rich deep sapphire-to-electric-cyan jewel facet ramp (strong facet contrast!)
  const CRY = makeRamp(["#0a2159", "#11368a", "#1b54bd", "#2876e3", "#4ca3ff", "#88d0ff", "#c7eeff", "#f5fcff"]);
  const GLOW = makeRamp(["#124c9e", "#207be0", "#4db8ff", "#9ee6ff", "#ecfbff"]);
  const OUT_S = rgb("#0d1428");
  const OUT_C = rgb("#091842");

  const pedBuf = new Uint32Array(N * N);
  const pedOcc = new Uint8Array(N * N);

  function drawSlab(cx, cy, rx, ry, h, ramp, topColFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + h + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = (x - cx) / rx;
        for (let dy = h; dy >= 0; dy--) {
          const v = (y - (cy + dy)) / ry;
          if (dx * dx + v * v <= 1.0 && v >= 0) {
            const i = y * N + x;
            pedOcc[i] = 1;
            const gr = (hash(x, y) - 0.5) * 0.08;
            let l = 0.45 - dx * 0.34 - (dy / h) * 0.24 + gr;
            if (Math.abs(v - 0.98) < 0.08 && dy === 0) l += 0.22;
            if (dx > 0.72) l -= 0.14;
            pedBuf[i] = pick(ramp, l, x, y, 0.45);
            break;
          }
        }
        const vt = (y - cy) / ry;
        const d2 = dx * dx + vt * vt;
        if (d2 <= 1.0) {
          const i = y * N + x;
          pedOcc[i] = 1;
          pedBuf[i] = topColFn(x, y, dx, vt, Math.sqrt(d2));
        }
      }
    }
  }

  drawSlab(82, 132, 50, 11.5, 9, STONE, (x, y, dx, vt, d) =>
    pick(STONE, 0.70 - dx * 0.18 - vt * 0.12 - d * 0.18 + (hash(x, y) - 0.5) * 0.08, x, y, 0.4));
  drawSlab(82, 125, 42, 9.5, 5, GOLD, (x, y, dx, vt) =>
    pick(GOLD, 0.76 - dx * 0.22 - vt * 0.14 + (hash(x, y) - 0.5) * 0.05, x, y, 0.35));
  drawSlab(82, 119, 36, 8.2, 6, STONE, (x, y, dx, vt, d) => {
    if (d < 0.62) return pick(GLOW, 0.94 - d * 0.90, x, y, 0.45);
    if (d < 0.72) return pick(GOLD, 0.78 - dx * 0.25, x, y, 0.3);
    return pick(STONE, 0.65 - dx * 0.20 - vt * 0.14 + (hash(x, y) - 0.5) * 0.07, x, y, 0.4);
  });

  const pedFinal = new Uint32Array(N * N);
  for (let y = 104; y <= 152; y++) {
    for (let x = 26; x <= 138; x++) {
      const i = y * N + x;
      if (pedOcc[i]) pedFinal[i] = pedBuf[i];
      else if (pedOcc[i - 1] || pedOcc[i + 1] || pedOcc[i - N] || pedOcc[i + N]) pedFinal[i] = OUT_S;
    }
  }

  const cryBuf = new Uint32Array(N * N);
  const cryOcc = new Uint8Array(N * N);
  function edgeFn(ax, ay, bx, by, cx, cy) {
    return (cx - ax) * (by - ay) - (cy - ay) * (bx - ax);
  }
  function fillTri(p0, p1, p2, lum, ridgeBright) {
    const minX = Math.max(20, Math.floor(Math.min(p0[0], p1[0], p2[0])));
    const maxX = Math.min(144, Math.ceil(Math.max(p0[0], p1[0], p2[0])));
    const minY = Math.max(10, Math.floor(Math.min(p0[1], p1[1], p2[1])));
    const maxY = Math.min(126, Math.ceil(Math.max(p0[1], p1[1], p2[1])));
    const area = edgeFn(p0[0], p0[1], p1[0], p1[1], p2[0], p2[1]);
    if (area <= 0.1) return;
    for (let y = minY; y <= maxY; y++) {
      const row = y * N;
      for (let x = minX; x <= maxX; x++) {
        const w0 = edgeFn(p1[0], p1[1], p2[0], p2[1], x, y);
        const w1 = edgeFn(p2[0], p2[1], p0[0], p0[1], x, y);
        const w2 = edgeFn(p0[0], p0[1], p1[0], p1[1], x, y);
        if (w0 >= 0 && w1 >= 0 && w2 >= 0) {
          const i = row + x;
          cryOcc[i] = 1;
          const b0 = w0 / area, b1 = w1 / area, b2 = w2 / area;
          const edgeMin = Math.min(b0, b1, b2);
          let l = lum + (0.45 - b1) * 0.14 + (hash(x, y) - 0.5) * 0.03;
          if (edgeMin < 0.048) l += ridgeBright;
          cryBuf[i] = pick(CRY, l, x, y, 0.34);
        }
      }
    }
  }

  const motes = [
    [0.0, 44, -18, 1.8], [1.4, 48, 2, 1.4], [2.7, 42, -32, 1.6],
    [4.1, 46, -8, 1.5], [5.3, 40, -24, 1.7], [0.9, 51, 8, 1.2]
  ];

  const SIDES = 4;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    const rPulse = 34 + (f % 24) * 1.1;
    const rAlpha = 1 - (f % 24) / 24;
    const rCol = rAlpha > 0.5 ? GLOW[3] : GLOW[1];
    for (let a = 0; a < 96; a++) {
      const th = (a / 96) * Math.PI * 2;
      const rx = Math.round(82 + Math.cos(th) * rPulse);
      const ry = Math.round(115 + Math.sin(th) * (rPulse * 0.24));
      if (rx > 8 && rx < N - 8 && ry > 96 && ry < 140 && Math.sin(th) < 0) {
        if ((a + f) % 2 === 0 || rAlpha > 0.4) out[ry * N + rx] = rCol;
      }
    }

    for (let y = 104; y <= 152; y++) {
      const row = y * N;
      for (let x = 26; x <= 138; x++) {
        const c = pedFinal[row + x];
        if (c) out[row + x] = c;
      }
    }

    const gPulse = 0.5 + 0.5 * Math.sin(ph * 2);
    for (let y = 112; y <= 126; y++) {
      for (let x = 60; x <= 104; x++) {
        const dx = (x - 82) / 22, dy = (y - 119) / 5.0;
        const d = Math.hypot(dx, dy);
        if (d < 0.96 && d > 0.72) out[y * N + x] = pick(GLOW, 0.52 + gPulse * 0.44, x, y, 0.2);
      }
    }

    const bob = Math.sin(ph) * 5.2;
    for (const [mPhase, rad, yOff, sz] of motes) {
      const a = mPhase + ph;
      if (Math.sin(a) >= 0) continue;
      const mx = Math.round(82 + Math.cos(a) * rad);
      const my = Math.round(74 + yOff + Math.sin(a) * 10 + Math.sin(ph * 2 + mPhase) * 3);
      out[my * N + mx] = GLOW[3];
      if (sz > 1.5) out[my * N + mx - 1] = GLOW[2];
    }

    const rot = 0.36 + (f / 48) * (Math.PI * 0.5);
    const cy = 62 + bob;
    const tilt = 0.20;
    const top = [82, cy - 44];
    const bot = [82, cy + 44];
    const mid = [];
    for (let k = 0; k < SIDES; k++) {
      const a = rot + k * (Math.PI * 2 / SIDES);
      mid.push([82 + Math.cos(a) * 31.0, cy + Math.sin(a) * 31.0 * Math.sin(tilt), Math.sin(a), a]);
    }
    const crown = [];
    for (let k = 0; k < SIDES; k++) {
      const a = rot + k * (Math.PI * 2 / SIDES) + Math.PI / SIDES;
      crown.push([82 + Math.cos(a) * 20.5, cy - 19 + Math.sin(a) * 20.5 * Math.sin(tilt), Math.sin(a), a]);
    }

    cryOcc.fill(0);
    const lx = -0.62, ly = -0.45, lz = 0.64;
    function shadeFacet(nx, ny, nz, baseBias) {
      const len = Math.hypot(nx, ny, nz) || 1;
      const d = (nx / len) * lx + (ny / len) * ly + (nz / len) * lz;
      return clamp(0.28 + baseBias + d * 0.62, 0.04, 0.96);
    }

    for (let k = 0; k < SIDES; k++) {
      const kn = (k + 1) % SIDES;
      const aMid = (mid[k][3] + mid[kn][3]) * 0.5;
      const nx = Math.cos(aMid), nz = Math.sin(aMid);
      fillTri(mid[kn], bot, mid[k], shadeFacet(nx * 0.9, 0.42, nz * 0.9, -0.10), 0.20);
      const ac = crown[k][3];
      fillTri(mid[k], crown[k], mid[kn], shadeFacet(Math.cos(ac) * 0.85, -0.22, Math.sin(ac) * 0.85, 0.06), 0.24);
      fillTri(top, crown[k], mid[k], shadeFacet(Math.cos(ac - 0.35) * 0.72, -0.65, Math.sin(ac - 0.35) * 0.72, 0.16), 0.28);
      fillTri(top, mid[kn], crown[k], shadeFacet(Math.cos(ac + 0.35) * 0.72, -0.65, Math.sin(ac + 0.35) * 0.72, -0.02), 0.24);
    }

    for (let y = 12; y <= 116; y++) {
      const row = y * N;
      for (let x = 44; x <= 120; x++) {
        const i = row + x;
        if (cryOcc[i]) out[i] = cryBuf[i];
        else if (cryOcc[i - 1] || cryOcc[i + 1] || cryOcc[i - N] || cryOcc[i + N]) {
          out[i] = y < cy ? rgb("#122e6b") : OUT_C;
        }
      }
    }

    for (let a = 0; a < 96; a++) {
      const th = (a / 96) * Math.PI * 2;
      if (Math.sin(th) < 0) continue;
      const rx = Math.round(82 + Math.cos(th) * rPulse);
      const ry = Math.round(115 + Math.sin(th) * (rPulse * 0.24));
      if (rx > 8 && rx < N - 8 && ry > 100 && ry < 142) {
        if ((a + f) % 2 === 0 || rAlpha > 0.45) out[ry * N + rx] = rCol;
      }
    }

    for (const [mPhase, rad, yOff, sz] of motes) {
      const a = mPhase + ph;
      if (Math.sin(a) < 0) continue;
      const mx = Math.round(82 + Math.cos(a) * rad);
      const my = Math.round(74 + yOff + Math.sin(a) * 10 + Math.sin(ph * 2 + mPhase) * 3);
      out[my * N + mx] = GLOW[4];
      if (sz > 1.5) {
        out[my * N + mx - 1] = GLOW[2];
        out[my * N + mx + 1] = GLOW[2];
        out[(my - 1) * N + mx] = GLOW[2];
        out[(my + 1) * N + mx] = GLOW[2];
      }
    }

    const sp = f >= 6 && f <= 16 ? [0, 2, 4, 6, 7, 6, 5, 4, 3, 2, 0][f - 6] :
               f >= 30 && f <= 40 ? [0, 1, 3, 5, 6, 5, 4, 3, 2, 1, 0][f - 30] : 0;
    if (sp > 0) {
      const sx = 72, sy = Math.round(cy - 18);
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) <= 2 ? GLOW[4] : GLOW[2];
        out[sy * N + sx + k] = c;
        out[(sy + k) * N + sx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_save_crystal_hi;
},
function(){
const gui_shop_coin_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const WOOD = makeRamp(["#361c10", "#592f1a", "#7f4726", "#a86638", "#cf8c54"]);
  const RED = makeRamp(["#5e1118", "#8d1a22", "#be282e", "#e34242", "#f76d63"]);
  const CREAM = makeRamp(["#9c8878", "#c4b09e", "#e3d4c2", "#f5ecde", "#fffdf5"]);
  const GOLD = makeRamp(["#5c2b0a", "#8e4710", "#be6916", "#e49322", "#f8c040", "#ffe380", "#fff9cc"]);
  const OUT_W = rgb("#2b130a");
  const OUT_G = rgb("#3b1c07");
  const WHITE = rgb("#ffffff");

  // Pre-build the scalloped striped awning + wooden mounting beam (y: 18..66)
  const AW_H = 60;
  const awnBuf = new Uint32Array(N * AW_H);
  const awnOcc = new Uint8Array(N * AW_H);

  // Wooden mounting beam across top (y: 20..30)
  for (let y = 20; y <= 31; y++) {
    for (let x = 22; x <= 142; x++) {
      const i = y * N + x;
      // Brass end caps
      if (x <= 27 || x >= 137) {
        if (y >= 21 && y <= 30) {
          awnOcc[i] = 1;
          awnBuf[i] = pick(GOLD, 0.70 - (y - 21) / 10 * 0.52 - (x > 136 ? 0.14 : 0), x, y, 0.3);
        }
        continue;
      }
      if (y >= 22 && y <= 29) {
        awnOcc[i] = 1;
        const grain = Math.sin(x * 0.2 + hash(x >> 2, y) * 1.6) * 0.08;
        awnBuf[i] = pick(WOOD, 0.62 - (y - 22) / 7 * 0.44 + grain, x, y, 0.32);
      }
    }
  }

  // Dark underside awning recess cavity (visible under scalloped fringe)
  for (let y = 50; y <= 58; y++) {
    for (let x = 24; x <= 140; x++) {
      const i = y * N + x;
      const hw = 58 - (58 - y) * 0.15;
      if (Math.abs(x - 82) <= hw) {
        awnOcc[i] = 1;
        awnBuf[i] = pick(WOOD, 0.08 + (y - 50) * 0.02, x, y, 0.25);
      }
    }
  }

  // 7-stripe sloped red & cream striped canvas canopy (y: 27..56)
  const stripes = 7;
  for (let y = 27; y <= 56; y++) {
    const t = (y - 27) / 22; // 0 top .. 1 base slope
    const slope = clamp(t, 0, 1);
    const halfW = 49 + slope * 13.5;
    for (let x = 18; x <= 146; x++) {
      const dx = x - 82;
      if (Math.abs(dx) > halfW) continue;
      // Normalized stripe position fanning outward slightly down the slope
      const u = (dx / halfW) * 0.5 + 0.5; // 0..1
      const sPos = u * stripes;
      const sIdx = Math.min(stripes - 1, Math.floor(sPos));
      const sFrac = sPos - sIdx;
      // Plump scalloped rounded bottom flap on each stripe
      const flapCenter = Math.abs(sFrac - 0.5) * 2; // 0 center, 1 seam
      const botY = 47 + Math.sqrt(Math.max(0, 1 - flapCenter * flapCenter)) * 8.5;
      if (y > botY) continue;
      const i = y * N + x;
      awnOcc[i] = 1;
      const isRed = (sIdx & 1) === 0;
      const ramp = isRed ? RED : CREAM;
      // Fabric woven texture & curved pleated shading
      const weave = (((x + y) & 1) === 0 ? 0.025 : -0.025) + (hash(x, y) - 0.5) * 0.03;
      const pleat = Math.sin(sFrac * Math.PI) * 0.22;
      let l = 0.50 + pleat - (dx / halfW) * 0.16 + weave;
      if (y < 32) l -= (32 - y) * 0.04; // tucked shadow under wooden beam
      if (y >= 46 && y < 48) l += 0.16; // sharp crease highlight at awning front lip
      if (y > 48) l -= 0.16; // downward flap face
      if (botY - y < 1.8) l -= 0.26; // stitched hem border
      if (sFrac < 0.06 || sFrac > 0.94) l -= 0.16; // vertical stripe seam
      awnBuf[i] = pick(ramp, l, x, y, 0.42);
    }
  }

  // Add crisp warm-brown outline around awning buffer
  const awnOut = new Uint32Array(awnBuf);
  for (let y = 17; y < AW_H - 1; y++) {
    for (let x = 16; x < 148; x++) {
      const i = y * N + x;
      if (awnOcc[i]) continue;
      if (awnOcc[i - 1] || awnOcc[i + 1] || awnOcc[i - N] || awnOcc[i + N]) {
        awnOut[i] = y < 32 ? OUT_W : rgb("#3d1212");
      }
    }
  }

  const coinBuf = new Uint32Array(N * N);
  const coinOcc = new Uint8Array(N * N);
  function drawSpark(cx, cy, r, col) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.max(1, r >> 1) ? WHITE : col;
      if (cx + k > 2 && cx + k < N - 2) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 2) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    // Gentle cheerful awning bounce & slight coin drop sync
    const bounce = Math.round(Math.sin(ph * 2) * 2.2);
    const coinBob = Math.round(Math.sin(ph * 2 - 0.5) * 2.0);
    const coinCy = 104 + coinBob;

    // Hanging bronze bracket bar linking awning underside to spinning coin
    for (let y = 50 + bounce; y <= coinCy - 36; y++) {
      for (const sx of [68, 96]) {
        for (let dx = -2; dx <= 2; dx++) {
          const i = y * N + sx + dx;
          const isLink = ((y - bounce) % 6) < 4;
          if (isLink || Math.abs(dx) <= 1) {
            out[i] = Math.abs(dx) === 2 ? OUT_G : pick(GOLD, 0.65 - dx * 0.16, sx + dx, y, 0.2);
          }
        }
      }
    }

    // True 3D spinning thick gold coin (seamless full 2pi spin)
    const ang = ph;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const rx = Math.max(4.5, Math.abs(ca) * 35.5);
    const ry = 35.5;
    const edgeThick = Math.abs(sa) * 8.5 + 1.5;
    const edgeDir = sa >= 0 ? 1 : -1;

    coinOcc.fill(0);
    const minY = Math.floor(coinCy - ry - 2);
    const maxY = Math.ceil(coinCy + ry + 2);
    const minX = Math.floor(82 - 46);
    const maxX = Math.ceil(82 + 46);

    // Draw extruded milled gold coin rim cylinder first
    for (let y = minY; y <= maxY; y++) {
      const ny = (y - coinCy) / ry;
      if (Math.abs(ny) > 1.0) continue;
      const span = Math.sqrt(1 - ny * ny) * rx;
      const xEdge0 = Math.round(82 - span - (edgeDir < 0 ? edgeThick : 0));
      const xEdge1 = Math.round(82 + span + (edgeDir > 0 ? edgeThick : 0));
      for (let x = Math.max(minX, xEdge0); x <= Math.min(maxX, xEdge1); x++) {
        const i = y * N + x;
        coinOcc[i] = 1;
        // Reeded grooves along coin cylinder thickness
        const reed = (y & 3) === 0 ? -0.18 : 0.08;
        const l = clamp(0.46 - ny * 0.34 - (edgeDir > 0 ? 0.18 : -0.06) + reed, 0.06, 0.90);
        coinBuf[i] = pick(GOLD, l, x, y, 0.3);
      }
    }

    // Draw sculpted front face of the coin (rotates in perspective width)
    const glintPos = Math.sin(ph) * 0.9;
    const faceSign = ca >= 0 ? 1 : -1;
    for (let y = minY; y <= maxY; y++) {
      const ny = (y - coinCy) / ry;
      if (Math.abs(ny) > 1.0) continue;
      const span = Math.sqrt(1 - ny * ny) * rx;
      for (let x = Math.floor(82 - span); x <= Math.ceil(82 + span); x++) {
        const nx = (x - 82) / Math.max(rx, 0.01);
        const r = Math.hypot(nx, ny);
        if (r > 1.0) continue;
        const i = y * N + x;
        coinOcc[i] = 1;
        // Recessed inner ring & embossed center diamond-star motif
        let l = 0.56 - ny * 0.30 - nx * 0.22 * faceSign;
        l += (hash(x, y) - 0.5) * 0.04;
        if (r > 0.78 && r < 0.87) l -= 0.26; // recessed coin lip groove
        else if (r >= 0.87) l += 0.18; // raised outer beaded rim
        // Beaded coin border dots
        if (r > 0.81 && r < 0.85) {
          const theta = Math.atan2(ny, nx);
          if (Math.sin(theta * 16) > 0.5) l += 0.24;
        }
        // Embossed diamond-star / RPG gold crest in center
        const adx = Math.abs(nx), ady = Math.abs(ny);
        const diamond = adx * 1.15 + ady * 1.0;
        const starDist = Math.pow(adx / 0.46, 0.6) + Math.pow(ady / 0.54, 0.6);
        if (diamond < 0.56 && diamond > 0.46) l -= 0.18;
        if (starDist < 1.0) {
          l += (nx * faceSign < 0 || ny < 0) ? 0.24 : -0.14;
          if (starDist > 0.82) l += 0.12;
        } else if (r < 0.76) {
          // Subtle radial coin sheen lines
          const angF = Math.atan2(ny, nx);
          l += Math.sin(angF * 6) * 0.045;
        }
        // Sweeping specular flash across rotating face
        const dFlash = Math.abs((nx * 0.7 + ny * 0.5) - glintPos);
        if (dFlash < 0.18) l += (0.18 - dFlash) * 2.2;
        coinBuf[i] = pick(GOLD, l, x, y, 0.36);
      }
    }

    // Selective dark bronze outline around spinning coin
    for (let y = minY - 1; y <= maxY + 1; y++) {
      const row = y * N;
      for (let x = minX - 1; x <= maxX + 1; x++) {
        const i = row + x;
        if (coinOcc[i]) out[i] = coinBuf[i];
        else if (coinOcc[i - 1] || coinOcc[i + 1] || coinOcc[i - N] || coinOcc[i + N]) out[i] = OUT_G;
      }
    }

    // Stamp awning on top (slightly overlapping upper coin hanger & casting soft shadow)
    for (let y = 17; y < AW_H; y++) {
      const ty = y + bounce;
      if (ty < 4 || ty >= N - 4) continue;
      const srcRow = y * N;
      const dstRow = ty * N;
      for (let x = 16; x < 148; x++) {
        const c = awnOut[srcRow + x];
        if (c) out[dstRow + x] = c;
      }
    }

    // Crisp gold sparkle bursts beside the spinning coin
    const s1 = f >= 4 && f <= 14 ? [0, 2, 4, 6, 7, 8, 7, 5, 3, 2, 0][f - 4] : 0;
    const s2 = f >= 20 && f <= 30 ? [0, 2, 3, 5, 6, 7, 6, 4, 3, 1, 0][f - 20] : 0;
    drawSpark(123, 86 + coinBob, s1, GOLD[5]);
    drawSpark(42, 118 + coinBob, s2, GOLD[5]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_shop_coin_hi;
},
function(){
const gui_inn_bed_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const WOOD = makeRamp(["#30180d", "#512a18", "#753f23", "#9b5a34", "#c47d4d"]);
  const BRASS = makeRamp(["#6e3e12", "#a8641d", "#e3a23a", "#ffdf82"]);
  const SHEET = makeRamp(["#7a8cb8", "#9eb2d9", "#c7d6f0", "#e6eefb", "#ffffff"]);
  const QUILT = makeRamp(["#17326e", "#204999", "#2c64c4", "#4284e3", "#6cabf5", "#a3d2ff"]);
  const MOON = makeRamp(["#9e4f12", "#cc701a", "#ee9b28", "#fac546", "#ffe37f", "#fff8ca"]);
  const MOTE = [rgb("#87dcff"), rgb("#fff4a8"), rgb("#ffffff")];
  const OUT_W = rgb("#21100a");
  const OUT_B = rgb("#102045");
  const OUT_M = rgb("#592b0c");

  const bedBuf = new Uint32Array(N * N);
  const bedOcc = new Uint8Array(N * N);
  const duvetMask = new Uint8Array(N * N);

  function putB(x, y, c, isDuvet) {
    if (x < 4 || x >= N - 4 || y < 4 || y >= N - 4) return;
    const i = y * N + x;
    bedOcc[i] = 1;
    bedBuf[i] = c;
    if (isDuvet) duvetMask[i] = 1;
  }

  // 1) Under-bed wooden slat shadow recess (y: 124..136)
  for (let y = 123; y <= 135; y++) {
    for (let x = 28; x <= 138; x++) {
      putB(x, y, rgb("#1c1218"), false);
    }
  }

  // 2) Wooden bed frame & rear headboard posts
  for (let y = 66; y <= 143; y++) {
    for (let x = 20; x <= 144; x++) {
      // Left tall headboard panel (x: 20..31)
      if (x >= 20 && x <= 31 && y >= 68 && y <= 142) {
        const grain = Math.sin(y * 0.25 + hash(x, y >> 3) * 1.4) * 0.08;
        let l = 0.56 - (x - 20) / 14 * 0.34 - (y - 68) / 80 * 0.14 + grain;
        if (x === 21 || y === 69) l += 0.16;
        if (x === 30) l -= 0.18;
        putB(x, y, pick(WOOD, l, x, y, 0.35), false);
      }
      // Headboard rounded finial ball (x: 20..31, y: 63..70)
      const dh = Math.hypot((x - 25.5) / 5.8, (y - 66.5) / 4.2);
      if (dh <= 1.0 && y <= 69) {
        putB(x, y, pick(BRASS, 0.80 - (x - 25.5) * 0.09 - (y - 66.5) * 0.11, x, y, 0.3), false);
      }
      // Right lower footboard panel (x: 132..144, y: 88..142)
      if (x >= 132 && x <= 144 && y >= 90 && y <= 142) {
        const grain = Math.sin(y * 0.25 + hash(x, y >> 3) * 1.4) * 0.08;
        let l = 0.50 - (x - 132) / 14 * 0.36 - (y - 90) / 60 * 0.14 + grain;
        if (x === 133 || y === 91) l += 0.16;
        if (x === 143) l -= 0.20;
        putB(x, y, pick(WOOD, l, x, y, 0.35), false);
      }
      // Footboard finial ball
      const df = Math.hypot((x - 138) / 5.8, (y - 88.5) / 4.2);
      if (df <= 1.0 && y <= 91) {
        putB(x, y, pick(BRASS, 0.78 - (x - 138) * 0.09 - (y - 88.5) * 0.11, x, y, 0.3), false);
      }
      // Bottom side rail beam
      if (x >= 28 && x <= 135 && y >= 119 && y <= 130) {
        const grain = Math.sin(x * 0.20 + hash(x >> 3, y) * 1.5) * 0.09;
        let l = 0.52 - (y - 119) / 12 * 0.42 + grain;
        if (y <= 121) l += 0.12;
        if (y >= 128) l -= 0.20;
        putB(x, y, pick(WOOD, l, x, y, 0.35), false);
      }
    }
  }
  // Curved headboard decorative top arch visible behind pillow
  for (let y = 70; y <= 96; y++) {
    for (let x = 28; x <= 62; x++) {
      const t = (x - 28) / 34;
      const archY = 74 + Math.pow(t, 1.3) * 18;
      if (y >= archY && y <= 96) {
        const grain = Math.sin(y * 0.22 + x * 0.06) * 0.07;
        putB(x, y, pick(WOOD, 0.44 - t * 0.22 + grain, x, y, 0.32), false);
      }
    }
  }

  // 3) Crisp lower white mattress edge tucked above side rail
  for (let y = 109; y <= 120; y++) {
    for (let x = 30; x <= 132; x++) {
      const l = 0.84 - (y - 109) / 12 * 0.46 + (hash(x, y) - 0.5) * 0.03;
      putB(x, y, pick(SHEET, l, x, y, 0.35), false);
    }
  }

  // 4) Fluffy white pillow nestled on the left (x: 31..68, y: 76..102)
  for (let y = 75; y <= 104; y++) {
    for (let x = 31; x <= 71; x++) {
      const dx = (x - 50) / 19.5;
      const dy = (y - 89.5) / 12.0;
      // Soft pillow squircle contour
      const p = Math.pow(Math.abs(dx), 2.3) + Math.pow(Math.abs(dy), 2.2);
      if (p > 1.0) continue;
      // Plump center dimple + crisp stitched edge piping
      const nz = Math.sqrt(clamp(1 - p, 0, 1));
      const crease = Math.exp(-Math.pow((dx - 0.05) * 2.8, 2)) * Math.exp(-Math.pow((dy + 0.08) * 2.4, 2)) * 0.16;
      let l = 0.52 + 0.46 * nz - dx * 0.14 - dy * 0.20 - crease + (hash(x, y) - 0.5) * 0.03;
      if (p > 0.82 && p < 0.94) l -= 0.16;
      putB(x, y, pick(SHEET, l, x, y, 0.38), false);
    }
  }

  // 5) Turned-down white top sheet collar separating pillow from blue duvet
  for (let y = 84; y <= 119; y++) {
    for (let x = 62; x <= 82; x++) {
      const edge = 66 + Math.sin((y - 84) * 0.14) * 3.0 + (y > 96 ? (y - 96) * 0.18 : 0);
      if (x >= edge && x <= edge + 11) {
        const u = (x - edge) / 11;
        let l = 0.88 - u * 0.34 - (y - 84) / 38 * 0.26;
        if (y >= 98 && y <= 101) l -= 0.12;
        if (u > 0.85) l -= 0.18;
        putB(x, y, pick(SHEET, l, x, y, 0.32), true);
      }
    }
  }

  // 6) Plush quilted royal-blue duvet blanket draped over bed & hanging side flap
  for (let y = 82; y <= 122; y++) {
    for (let x = 71; x <= 134; x++) {
      // Soft pillowy curved top edge of duvet
      const topY = 85 + Math.pow(Math.max(0, (x - 115) / 19), 2) * 8 + Math.sin((x - 71) * 0.16) * 1.4;
      const botY = 120 + Math.sin((x - 71) * 0.22) * 1.6;
      if (y < topY || y > botY) continue;
      // Front edge curves slightly inward along footboard
      if (x > 130 && y < 94) continue;
      const weave = (((x & 1) ^ (y & 1)) ? 0.025 : -0.025) + (hash(x, y) - 0.5) * 0.03;
      // Diamond quilted puff pattern
      const qx = ((x - 72) % 16) / 16;
      const qy = ((y - 86) % 16) / 16;
      const qDist = Math.abs(qx - 0.5) + Math.abs(qy - 0.5);
      const puff = qDist < 0.48 ? (0.48 - qDist) * 0.32 : -0.14;
      // Top surface vs draped vertical side apron
      const isApron = y > 102;
      let l = isApron
        ? 0.42 - (y - 102) / 22 * 0.28 + puff * 0.55
        : 0.72 - (y - 84) / 22 * 0.22 - (x - 71) / 72 * 0.12 + puff;
      // Crisp sunlit fold crest where duvet bends over mattress edge
      if (y >= 100 && y <= 103) l += 0.20;
      if (x >= 71 && x <= 74) l += 0.10;
      if (y > botY - 2.2) l -= 0.22;
      putB(x, y, pick(QUILT, l + weave, x, y, 0.44), true);
    }
  }

  // Selective colored outline around static bed
  const bedFinal = new Uint32Array(bedBuf);
  for (let y = 58; y <= 148; y++) {
    for (let x = 14; x <= 150; x++) {
      const i = y * N + x;
      if (bedOcc[i]) continue;
      if (bedOcc[i - 1] || bedOcc[i + 1] || bedOcc[i - N] || bedOcc[i + N]) {
        const nearBlue = duvetMask[i - 1] || duvetMask[i + 1] || duvetMask[i - N] || duvetMask[i + N];
        bedFinal[i] = nearBlue && y < 118 ? OUT_B : OUT_W;
      }
    }
  }

  // Drifting warm rest/healing motes rising from blanket
  const motes = [
    [46, 74, 0, 1.5], [64, 68, 12, 1.0], [82, 72, 24, 1.6],
    [100, 66, 34, 1.2], [122, 62, 18, 1.3], [56, 80, 40, 1.1]
  ];

  const moonOcc = new Uint8Array(N * N);
  const moonBuf = new Uint32Array(N * N);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.set(bedFinal);

    // Subtle gentle breathing rise of top duvet area
    const breath = Math.sin(ph) > 0.35 ? -1 : 0;
    if (breath < 0) {
      for (let y = 84; y <= 102; y++) {
        for (let x = 73; x <= 129; x++) {
          const i = y * N + x;
          if (duvetMask[i]) out[(y - 1) * N + x] = bedBuf[i];
        }
      }
    }

    // Floating warm crescent moon gently bobbing & rocking above the right side of the bed
    const mcx = 104;
    const mcy = 41 + Math.sin(ph) * 4.2;
    const ang = -0.25 + Math.sin(ph - 0.6) * 0.16;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rOut = 20.5, rIn = 16.5, shX = 9.5, shY = -3.8;
    moonOcc.fill(0);

    for (let y = 14; y <= 70; y++) {
      const row = y * N;
      for (let x = 78; x <= 134; x++) {
        const dx = x - mcx, dy = y - mcy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const d1 = Math.hypot(lx, ly);
        const d2 = Math.hypot(lx - shX, ly - shY);
        if (d1 <= rOut && d2 >= rIn) {
          const i = row + x;
          moonOcc[i] = 1;
          const nz = Math.sqrt(clamp(1 - (d1 / rOut) ** 2, 0, 1));
          let l = 0.42 + 0.40 * nz - 0.20 * (lx / rOut) - 0.22 * (ly / rOut);
          if (rOut - d1 < 3.2 && lx < 3) l += 0.22;
          if (d2 - rIn < 2.8) l -= 0.18;
          if (Math.hypot(lx + 11, ly + 4) < 3.2) l -= 0.16;
          moonBuf[i] = pick(MOON, l, x, y, 0.35);
        }
      }
    }
    for (let y = 14; y <= 70; y++) {
      const row = y * N;
      for (let x = 78; x <= 134; x++) {
        const i = row + x;
        if (moonOcc[i]) out[i] = moonBuf[i];
        else if (moonOcc[i - 1] || moonOcc[i + 1] || moonOcc[i - N] || moonOcc[i + N]) {
          out[i] = y > mcy + 4 ? OUT_M : rgb("#8c4814");
        }
      }
    }

    // Drifting comforting light motes rising upward from the bed
    for (let k = 0; k < motes.length; k++) {
      const [bx, by, offset, sz] = motes[k];
      const life = ((f + offset) % 48) / 48; // 0..1
      const y = Math.round(by - life * 38);
      const x = Math.round(bx + Math.sin(life * Math.PI * 2 + k) * 4.5);
      if (y < 16 || y > 100 || x < 16 || x > 148) continue;
      const col = life < 0.25 || life > 0.78 ? MOTE[0] : life < 0.55 ? MOTE[2] : MOTE[1];
      out[y * N + x] = col;
      if (sz > 1.25 && life > 0.15 && life < 0.75) {
        out[y * N + x - 1] = MOTE[1];
        out[y * N + x + 1] = MOTE[1];
        out[(y - 1) * N + x] = MOTE[1];
        out[(y + 1) * N + x] = MOTE[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_inn_bed_hi;
},
function(){
const gui_blacksmith_anvil_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const IRON = makeRamp(["#161b29", "#242c40", "#38435e", "#526080", "#7687a8", "#a2b4d0", "#d8e4f2"]);
  const WOOD = makeRamp(["#381d10", "#5b301b", "#824928", "#aa6738", "#cf8c54"]);
  const SPARK = makeRamp(["#c2300e", "#ed6214", "#ffa226", "#ffd95e", "#fffbe0"]);
  const OUT_I = rgb("#0d101c");
  const OUT_W = rgb("#26120a");

  // Build static cast-iron blacksmith anvil (x: 18..146, y: 84..143)
  const anvBuf = new Uint32Array(N * N);
  const anvOcc = new Uint8Array(N * N);

  function inAnvil(x, y) {
    // Flat working face top plate (x: 52..136, y: 85..102)
    if (y >= 85 && y <= 102 && x >= 52 && x <= 136) {
      if (y === 85 && (x < 56 || x > 134)) return 0;
      return 1; // top face / heel
    }
    // Tapered conical left horn (x: 18..54, y: 87..108)
    if (x >= 18 && x < 54) {
      const t = (x - 18) / 36; // 0 tip .. 1 neck
      const top = 92 - Math.pow(t, 0.9) * 5.0;
      const bot = 94 + Math.pow(t, 0.72) * 14.5;
      if (y >= top && y <= bot) return 2; // horn
    }
    // Stepped table shelf beneath heel & front
    if (y >= 102 && y <= 110 && x >= 50 && x <= 122) return 3;
    // Deeply curved concave waist (y: 109..128)
    if (y >= 109 && y <= 128) {
      const t = (y - 109) / 19;
      const pinL = 62 - Math.sin(Math.pow(1 - t, 1.3) * Math.PI * 0.5) * 8 + (t > 0.55 ? (t - 0.55) * -28 : Math.sin(t * 2.8) * 10);
      const pinR = 114 + (t > 0.5 ? (t - 0.5) * 28 : -Math.sin(t * 2.8) * 10);
      if (x >= pinL && x <= pinR) return 4;
    }
    // Heavy flared forged base & arched foot cutout (y: 127..143)
    if (y >= 127 && y <= 142 && x >= 44 && x <= 136) {
      const arch = 142 - Math.max(0, 7.5 - Math.abs(x - 90) * 0.36);
      if (x > 68 && x < 112 && y > arch) return 0; // arched underside hollow
      if (y <= 131 && (x < 50 || x > 130)) return 0;
      return 5; // base
    }
    return 0;
  }

  for (let y = 82; y <= 145; y++) {
    for (let x = 16; x <= 148; x++) {
      const part = inAnvil(x, y);
      if (!part) continue;
      const i = y * N + x;
      anvOcc[i] = 1;
      const grit = (hash(x, y) - 0.5) * 0.08 + (hash(x >> 1, y >> 1) - 0.5) * 0.05;
      let l = 0.38 + grit;
      if (part === 1) {
        // Polished steel hammering deck on top + darker bevel face
        if (y <= 90) {
          l = 0.86 - Math.abs(x - 86) / 70 * 0.24 - (y - 85) * 0.04 + grit * 0.5;
          if (y === 86) l += 0.14;
        } else {
          l = 0.44 - (y - 91) / 14 * 0.26 - (x - 52) / 96 * 0.16 + grit;
          if (y === 91) l += 0.10;
        }
        // Hardy square hole & pritchel hole on rear heel top
        if (y >= 86 && y <= 89 && x >= 117 && x <= 122) l = 0.05;
        if (y >= 87 && y <= 88 && x >= 127 && x <= 128) l = 0.05;
      } else if (part === 2) {
        const t = (x - 18) / 36;
        const top = 92 - Math.pow(t, 0.9) * 5.0;
        const bot = 94 + Math.pow(t, 0.72) * 14.5;
        const ny = (y - (top + bot) * 0.5) / ((bot - top) * 0.5 + 0.1);
        l = 0.56 - ny * 0.42 - (1 - t) * 0.08 + grit * 0.6;
        if (ny < -0.55) l += 0.22;
      } else if (part === 3) {
        l = 0.32 - (y - 102) / 10 * 0.18 - (x - 50) / 80 * 0.12 + grit;
        if (y === 103) l += 0.10;
      } else if (part === 4) {
        l = 0.34 - (x - 62) / 56 * 0.22 + (y < 116 ? -0.10 : 0.06) + grit;
      } else {
        l = 0.42 - (y - 127) / 16 * 0.28 - (x - 44) / 96 * 0.16 + grit;
        if (y === 128 || y === 129) l += 0.18;
      }
      anvBuf[i] = pick(IRON, l, x, y, 0.42);
    }
  }

  // Selective cast-iron outline around anvil
  const anvFinal = new Uint32Array(anvBuf);
  for (let y = 80; y <= 146; y++) {
    for (let x = 14; x <= 146; x++) {
      const i = y * N + x;
      if (anvOcc[i]) continue;
      if (anvOcc[i - 1] || anvOcc[i + 1] || anvOcc[i - N] || anvOcc[i + N]) {
        anvFinal[i] = OUT_I;
      }
    }
  }

  // Helper to paint rotated forging hammer around pivot point (px=126, py=72)
  const hamOcc = new Uint8Array(N * N);
  const hamBuf = new Uint32Array(N * N);
  const hamWood = new Uint8Array(N * N);

  function renderHammer(ang) {
    hamOcc.fill(0);
    hamWood.fill(0);
    const pivX = 128, pivY = 74;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // In local coords: handle extends along -X (u: -64 .. 0), head sits at u = -49
    for (let y = 16; y <= 104; y++) {
      const row = y * N;
      for (let x = 44; x <= 148; x++) {
        const dx = x - pivX, dy = y - pivY;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        // Heavy chamfered dark-iron hammer head centered at u=-49, v=0 (half-len 12, half-height 21)
        const hu = Math.abs(u + 49);
        const hv = Math.abs(v);
        if (hu <= 11.5 && hv <= 20.5 && (hu + hv) <= 29.0) {
          const i = row + x;
          hamOcc[i] = 1;
          const grit = (hash(x, y) - 0.5) * 0.06;
          // Bright beveled striking face along lower face (v > 14) & lit chamfer edges
          let l = 0.44 - (u + 49) / 22 * 0.28 - (v / 21) * 0.16 + grit;
          if (hv > 15.5) l += 0.22; // polished steel impact face
          if (hu > 8.5 && u < -49) l += 0.16; // sunlit edge chamfer
          if (hv < 3.5) l -= 0.12; // middle collar crease
          hamBuf[i] = pick(IRON, l, x, y, 0.38);
          continue;
        }
        // Hickory wood handle (u: -54..+14, half-thick 4.2 -> tapered slightly wider near grip end)
        if (u >= -54 && u <= 14) {
          const th = 4.0 + Math.max(0, (u + 12) / 26) * 1.1;
          if (Math.abs(v) <= th) {
            const i = row + x;
            hamOcc[i] = 1;
            hamWood[i] = 1;
            const grain = Math.sin(u * 0.25 + v * 0.9) * 0.09;
            let l = 0.62 - (v / th) * 0.36 + grain;
            // Leather grip wrap near pommel
            if (u > -8 && u < 10 && (((Math.round(u + v) % 4) + 4) % 4) === 0) l -= 0.24;
            // Recessed iron wedge ring where head mounts
            if (u < -44 && u > -53) l -= 0.18;
            hamBuf[i] = pick(WOOD, l, x, y, 0.3);
          }
        }
      }
    }
    // Crisp selective outline around hammer
    for (let y = 16; y <= 104; y++) {
      const row = y * N;
      for (let x = 44; x <= 148; x++) {
        const i = row + x;
        if (hamOcc[i]) out[i] = hamBuf[i];
        else if (hamOcc[i - 1] || hamOcc[i + 1] || hamOcc[i - N] || hamOcc[i + N]) {
          out[i] = (hamWood[i - 1] || hamWood[i + 1] || hamWood[i - N] || hamWood[i + N]) ? OUT_W : OUT_I;
        }
      }
    }
  }

  // Spark particle trajectories radiating from anvil impact point (86, 86)
  const sparkCfg = [
    [-2.8, -4.4, 0], [-4.1, -3.2, 1], [-1.5, -5.0, 2], [2.4, -4.6, 0],
    [3.8, -3.0, 1], [1.4, -5.4, 3], [-3.4, -2.0, 2], [3.1, -1.8, 3],
    [-2.2, -3.5, 4], [4.5, -2.2, 2]
  ];

  // Double rhythmic tap-tap forging curve over 24 frames (0 = dramatic poised strike with leaping sparks!)
  const swingAngles = [
    0.58, 0.34, 0.08, 0.02, 0.16, 0.42, 0.62, 0.66,
    0.50, 0.22, 0.02, 0.10, 0.30, 0.56, 0.72, 0.68,
    0.46, 0.18, 0.04, 0.14, 0.32, 0.48, 0.58, 0.64
  ];

  function drawImpactFlash(f) {
    const t = f < 4 ? f + 1.1 : (f >= 3 && f < 8 ? f - 3 : (f >= 10 && f < 15 ? f - 10 : (f >= 18 && f < 23 ? f - 18 : -1)));
    if (t < 0) return;
    // Warm orange forge bounce light across anvil top face right on impact
    const glow = clamp(1 - t / 4.5, 0, 1);
    for (let y = 84; y <= 94; y++) {
      for (let x = 66; x <= 106; x++) {
        const i = y * N + x;
        if (anvOcc[i]) {
          const d = Math.hypot(x - 86, (y - 86) * 2.2);
          if (d < 18) out[i] = mix(out[i], SPARK[4], (1 - d / 18) * glow * 0.72);
        }
      }
    }
    // Flying molten spark streaks
    for (let k = 0; k < sparkCfg.length; k++) {
      const [vx, vy, delay] = sparkCfg[k];
      const age = t - delay * 0.35;
      if (age < 0 || age > 4.6) continue;
      const sx = Math.round(86 + vx * (age + 1.2) * 1.9);
      const sy = Math.round(85 + vy * (age + 1.2) * 1.9 + age * age * 1.35);
      if (sx < 14 || sx >= N - 14 || sy < 16 || sy >= 120) continue;
      const col = SPARK[clamp(Math.round(4 - age * 0.85), 0, 4)];
      out[sy * N + sx] = col;
      // Short fiery motion tail
      const tx = Math.round(sx - vx * 0.7);
      const ty = Math.round(sy - vy * 0.7);
      if (tx > 14 && tx < N - 14 && ty > 16 && ty < 120 && age < 3.0) {
        out[ty * N + tx] = SPARK[clamp(Math.round(3 - age * 0.9), 0, 3)];
      }
      if (age < 1.2) {
        out[sy * N + sx + 1] = SPARK[4];
        out[(sy - 1) * N + sx] = SPARK[3];
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    out.set(anvFinal);
    renderHammer(-0.42 + swingAngles[f] * -0.58 + 0.30);
    drawImpactFlash(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_blacksmith_anvil_hi;
},
function(){
const gui_quest_exclam_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const GOLD = makeRamp(["#5c2808", "#8f4310", "#c26917", "#e69624", "#fac442", "#ffe382", "#fff9cc"]);
  const BRONZE = makeRamp(["#3e1b06", "#642f0c", "#8f4b14", "#ba6e1f", "#dd9634"]);
  const OUT_G = rgb("#331706");
  const OUT_L = rgb("#70380e");
  const WHITE = rgb("#ffffff");

  // Pre-build static circular golden halo ring (r=49..58 centered at 82,82)
  const ringBuf = new Uint32Array(N * N);
  const ringOcc = new Uint8Array(N * N);
  for (let y = 18; y <= 146; y++) {
    for (let x = 18; x <= 146; x++) {
      const dx = x - 82, dy = y - 82;
      const r = Math.hypot(dx, dy);
      if (r < 48.0 || r > 57.5) continue;
      const i = y * N + x;
      ringOcc[i] = 1;
      const norm = (r - 48.0) / 9.5;
      const bevel = Math.sin(norm * Math.PI);
      const nx = dx / 54, ny = dy / 54;
      let l = 0.42 + bevel * 0.34 - nx * 0.16 - ny * 0.24 + (hash(x, y) - 0.5) * 0.04;
      if (norm > 0.42 && norm < 0.56) l -= 0.16; // thin delicate inner groove
      ringBuf[i] = pick(GOLD, l, x, y, 0.4);
    }
  }
  const ringFinal = new Uint32Array(ringBuf);
  for (let y = 16; y <= 148; y++) {
    for (let x = 16; x <= 148; x++) {
      const i = y * N + x;
      if (ringOcc[i]) continue;
      if (ringOcc[i - 1] || ringOcc[i + 1] || ringOcc[i - N] || ringOcc[i + N]) {
        ringFinal[i] = y < 60 && x < 98 ? OUT_L : OUT_G;
      }
    }
  }

  // Helper to paint crisp 3D beveled exclamation bar and sphere dot with squash/stretch
  const fgBuf = new Uint32Array(N * N);
  const fgOcc = new Uint8Array(N * N);
  const fgMask = new Uint8Array(N * N);

  function renderExclam(barYOff, barSX, barSY, dotYOff) {
    fgOcc.fill(0);
    fgMask.fill(0);
    const barCx = 82, barBaseY = 100 + barYOff;

    // 1) Extruded dark-bronze 3D shadow back-face (offset +6, +3)
    for (let y = 16; y <= 116; y++) {
      for (let x = 52; x <= 116; x++) {
        const lx = (x - (barCx + 5.5)) / barSX;
        const ly = (y - (barBaseY + 2.5)) / barSY; // 0 = bottom, -78 = top
        if (ly >= -76 && ly <= 0) {
          const t = (ly + 76) / 76; // 0 top .. 1 bottom
          const hw = 18.5 - t * 8.0;
          const cap = ly < -66 ? Math.sqrt(Math.max(0, 1 - Math.pow((ly + 66) / 10, 2))) : 1;
          const botCap = ly > -7 ? Math.sqrt(Math.max(0, 1 - Math.pow((ly + 7) / 7, 2))) : 1;
          if (Math.abs(lx) <= hw * Math.min(cap, botCap)) {
            const i = y * N + x;
            fgOcc[i] = 1;
            fgBuf[i] = pick(BRONZE, 0.36 - t * 0.20 + (lx < 0 ? 0.14 : -0.10), x, y, 0.35);
          }
        }
      }
    }

    // 2) Bright beveled front face of exclamation bar
    for (let y = 16; y <= 114; y++) {
      for (let x = 50; x <= 114; x++) {
        const lx = (x - (barCx - 1.5)) / barSX;
        const ly = (y - barBaseY) / barSY;
        if (ly < -76 || ly > 0) continue;
        const t = (ly + 76) / 76;
        const hw = 18.5 - t * 8.0;
        const cap = ly < -66 ? Math.sqrt(Math.max(0, 1 - Math.pow((ly + 66) / 10, 2))) : 1;
        const botCap = ly > -7 ? Math.sqrt(Math.max(0, 1 - Math.pow((ly + 7) / 7, 2))) : 1;
        const w = hw * Math.min(cap, botCap);
        if (Math.abs(lx) <= w) {
          const i = y * N + x;
          fgOcc[i] = 1;
          fgMask[i] = 1;
          const u = lx / Math.max(w, 0.1);
          const ed = w - Math.abs(lx);
          let l = 0.68 - t * 0.18 - u * 0.26 + (hash(x, y) - 0.5) * 0.035;
          if (ed < 3.6) l += lx < 0 ? 0.22 : -0.22; // chamfered metal bevel
          if (ly < -67 && lx < 6) l += 0.20;
          if (ly > -6) l -= 0.18;
          // Crisp internal specular ridge along upper left facet
          if (lx > -11 && lx < -5 && t < 0.72) l += 0.16;
          fgBuf[i] = pick(GOLD, l, x, y, 0.4);
        }
      }
    }

    // 3) Sculpted 3D golden dot sphere (back depth + lit front)
    const dotCx = 82, dotCy = 123 + dotYOff, dotR = 13.5;
    for (let y = 104; y <= 148; y++) {
      for (let x = 62; x <= 106; x++) {
        const dBack = Math.hypot((x - (dotCx + 4.5)) / dotR, (y - (dotCy + 2.0)) / dotR);
        const dFront = Math.hypot((x - (dotCx - 1.0)) / dotR, (y - dotCy) / dotR);
        const i = y * N + x;
        if (dFront <= 1.0) {
          fgOcc[i] = 1;
          fgMask[i] = 1;
          const nx = (x - (dotCx - 1.0)) / dotR;
          const ny = (y - dotCy) / dotR;
          const nz = Math.sqrt(clamp(1 - dFront * dFront, 0, 1));
          let l = 0.26 + 0.72 * clamp(-0.38 * nx - 0.52 * ny + 0.76 * nz, 0, 1);
          if (nx < -0.15 && ny < -0.15 && nz > 0.8) l += 0.22;
          if (dFront > 0.82 && ny > 0.2) l -= 0.18;
          fgBuf[i] = pick(GOLD, l, x, y, 0.38);
        } else if (dBack <= 1.0) {
          fgOcc[i] = 1;
          fgBuf[i] = pick(BRONZE, 0.38 - (y - dotCy) * 0.025, x, y, 0.3);
        }
      }
    }
  }

  function drawSpark(cx, cy, r, col) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.max(1, r >> 1) ? WHITE : col;
      if (cx + k > 2 && cx + k < N - 2) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 2) out[(cy + k) * N + cx] = c;
    }
    if (r >= 4) {
      out[(cy - 1) * N + cx - 1] = WHITE;
      out[(cy - 1) * N + cx + 1] = WHITE;
      out[(cy + 1) * N + cx - 1] = WHITE;
      out[(cy + 1) * N + cx + 1] = WHITE;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.set(ringFinal);

    // Traveling shimmer along golden halo ring
    const ringAng = ph;
    for (let y = 18; y <= 146; y++) {
      const row = y * N;
      for (let x = 18; x <= 146; x++) {
        const i = row + x;
        if (!ringOcc[i]) continue;
        const a = Math.atan2(y - 82, x - 82);
        const da = Math.abs(Math.sin((a - ringAng) * 0.5));
        if (da < 0.22) out[i] = mix(out[i], GOLD[6], (0.22 - da) * 3.0);
      }
    }

    // Joyful poyon spring bounce (gentle jump + squash/stretch + delayed dot)
    const hop = Math.abs(Math.sin(ph));
    const barYOff = Math.round(4 - hop * 10);
    const barSY = 0.94 + hop * 0.08;
    const barSX = 1.05 - hop * 0.07;
    const dotHop = Math.abs(Math.sin(ph - 0.35));
    const dotYOff = Math.round(4 - dotHop * 7);

    renderExclam(barYOff, barSX, barSY, dotYOff);

    // Selective dark-brown outline & composite foreground onto halo ring
    const sweep = 42 + (f / 36) * 84;
    for (let y = 14; y <= 152; y++) {
      const row = y * N;
      for (let x = 44; x <= 122; x++) {
        const i = row + x;
        if (fgOcc[i]) {
          let c = fgBuf[i];
          if (fgMask[i]) {
            const d = Math.abs((x - sweep) + (y - 78) * 0.45);
            if (d < 6.5) c = mix(c, GOLD[6], d < 2.5 ? 0.72 : 0.38);
          }
          out[i] = c;
        } else if (fgOcc[i - 1] || fgOcc[i + 1] || fgOcc[i - N] || fgOcc[i + N]) {
          out[i] = y < 48 && x < 84 ? OUT_L : OUT_G;
        }
      }
    }

    // Twinkling golden sparkles celebrating the new quest
    const s1 = f >= 6 && f <= 16 ? [0, 2, 4, 6, 8, 9, 8, 6, 4, 2, 0][f - 6] : 0;
    const s2 = f >= 20 && f <= 30 ? [0, 2, 4, 5, 6, 7, 6, 4, 3, 2, 0][f - 20] : 0;
    const s3 = f >= 14 && f <= 22 ? [0, 2, 3, 5, 4, 3, 2, 1, 0][f - 14] : 0;
    drawSpark(126, 36, s1, GOLD[5]);
    drawSpark(36, 48, s2, GOLD[5]);
    drawSpark(118, 124, s3, GOLD[5]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_quest_exclam_hi;
},
function(){
const gui_quest_question_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const GOLD = makeRamp(["#5c2808", "#8f4310", "#c26917", "#e69624", "#fac442", "#ffe382", "#fff9cc"]);
  const BRONZE = makeRamp(["#3e1b06", "#642f0c", "#8f4b14", "#ba6e1f", "#dd9634"]);
  const OUT_G = rgb("#331706");
  const OUT_L = rgb("#70380e");
  const WHITE = rgb("#ffffff");

  // Fast analytical segment-based capsule SDF for chunky sculpted question mark hook (<4ms init!)
  const spine = [
    [54, 54], [55, 42], [62, 32], [74, 27], [88, 26], [100, 31],
    [108, 42], [110, 56], [104, 69], [92, 78], [84, 86], [82, 96], [82, 102]
  ];
  const segs = [];
  for (let i = 0; i < spine.length - 1; i++) {
    const a = spine[i], b = spine[i + 1];
    const t0 = i / (spine.length - 1), t1 = (i + 1) / (spine.length - 1);
    const r0 = 11.8 + Math.sin(t0 * Math.PI) * 3.8;
    const r1 = 11.8 + Math.sin(t1 * Math.PI) * 3.8;
    const dx = b[0] - a[0], dy = b[1] - a[1];
    segs.push([a[0], a[1], dx, dy, dx * dx + dy * dy, r0, r1 - r0, t0, t1 - t0]);
  }

  function hookSDF(x, y) {
    let best = 999, bestR = 12, bestT = 0;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const u = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4], 0, 1);
      const px = s[0] + u * s[2] - x, py = s[1] + u * s[3] - y;
      const r = s[5] + u * s[6];
      const d = Math.hypot(px, py) - r;
      if (d < best) { best = d; bestR = r; bestT = s[7] + u * s[8]; }
    }
    return [best, bestR, bestT];
  }

  // Pre-render the sculpted 3D question mark hook into a crisp buffer (centered around y=66)
  const H_BUF = new Uint32Array(N * N);
  const H_OCC = new Uint8Array(N * N);
  const H_MASK = new Uint8Array(N * N);

  for (let y = 12; y <= 122; y++) {
    for (let x = 36; x <= 136; x++) {
      const [dFront, rF, tF] = hookSDF(x, y);
      const [dBack] = hookSDF(x - 6.0, y - 3.5);
      const i = y * N + x;
      if (dFront <= 0) {
        H_OCC[i] = 1;
        H_MASK[i] = 1;
        // Analytical pillowed 3D normal from SDF gradient
        const [dx1] = hookSDF(x + 1, y);
        const [dx0] = hookSDF(x - 1, y);
        const [dy1] = hookSDF(x, y + 1);
        const [dy0] = hookSDF(x, y - 1);
        const depth = clamp(-dFront / rF, 0, 1);
        const nx = (dx1 - dx0) * 0.5;
        const ny = (dy1 - dy0) * 0.5;
        const nz = Math.sqrt(clamp(depth, 0.08, 1));
        const len = Math.hypot(nx, ny, nz) || 1;
        let l = 0.28 + 0.72 * clamp(-0.38 * (nx / len) - 0.54 * (ny / len) + 0.74 * (nz / len), 0, 1);
        // Subtle brushed gold grain + bright crest highlight
        l += (hash(x, y) - 0.5) * 0.04;
        if (depth > 0.60 && (ny < 0.05 || nx < 0.05)) l += 0.16;
        if (tF > 0.85) l -= 0.08;
        H_BUF[i] = pick(GOLD, l, x, y, 0.4);
      } else if (dBack <= 0) {
        // Extruded warm bronze 3D side wall
        H_OCC[i] = 1;
        const l = 0.40 - (y - 24) / 96 * 0.22 - (x - 82) / 60 * 0.16 + (hash(x, y) - 0.5) * 0.04;
        H_BUF[i] = pick(BRONZE, l, x, y, 0.34);
      }
    }
  }
  const H_FINAL = new Uint32Array(H_BUF);
  for (let y = 10; y <= 124; y++) {
    for (let x = 34; x <= 138; x++) {
      const i = y * N + x;
      if (H_OCC[i]) continue;
      if (H_OCC[i - 1] || H_OCC[i + 1] || H_OCC[i - N] || H_OCC[i + N]) {
        H_FINAL[i] = y < 56 && x < 92 ? OUT_L : OUT_G;
      }
    }
  }

  // Pre-render the plump 3D golden dot sphere (centered at 82, 126)
  const D_FINAL = new Uint32Array(N * N);
  const D_MASK = new Uint8Array(N * N);
  const D_OCC = new Uint8Array(N * N);
  const dCx = 82, dCy = 124, dR = 12.8;
  for (let y = 106; y <= 144; y++) {
    for (let x = 64; x <= 106; x++) {
      const df = Math.hypot(x - dCx, y - dCy);
      const db = Math.hypot(x - (dCx + 5.0), y - (dCy + 2.5));
      const i = y * N + x;
      if (df <= dR) {
        D_OCC[i] = 1;
        D_MASK[i] = 1;
        const nx = (x - dCx) / dR, ny = (y - dCy) / dR;
        const nz = Math.sqrt(clamp(1 - nx * nx - ny * ny, 0, 1));
        let l = 0.28 + 0.72 * clamp(-0.38 * nx - 0.52 * ny + 0.76 * nz, 0, 1);
        if (nx < -0.15 && ny < -0.15 && nz > 0.78) l += 0.22;
        D_FINAL[i] = pick(GOLD, l, x, y, 0.36);
      } else if (db <= dR) {
        D_OCC[i] = 1;
        D_FINAL[i] = pick(BRONZE, 0.36 - (y - dCy) * 0.02, x, y, 0.3);
      }
    }
  }
  for (let y = 104; y <= 146; y++) {
    for (let x = 62; x <= 108; x++) {
      const i = y * N + x;
      if (D_OCC[i]) continue;
      if (D_OCC[i - 1] || D_OCC[i + 1] || D_OCC[i - N] || D_OCC[i + N]) D_FINAL[i] = OUT_G;
    }
  }

  function drawSpark(cx, cy, r, col) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.max(1, r >> 1) ? WHITE : col;
      if (cx + k > 2 && cx + k < N - 2) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 2) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    const bob = Math.round(Math.sin(ph) * 6.0);
    const dotBob = Math.round(Math.sin(ph - 0.45) * 5.0);

    // Floating luminous floor halo ring under the question mark
    const haloScale = 1.0 + (bob / 6) * 0.14;
    const rx = 28 * haloScale, ry = 6.2 * haloScale;
    const hy = 141;
    for (let a = 0; a < 96; a++) {
      const th = (a / 96) * Math.PI * 2;
      const hx = Math.round(82 + Math.cos(th) * rx);
      const hyP = Math.round(hy + Math.sin(th) * ry);
      if (hx > 12 && hx < N - 12 && hyP > 120 && hyP < 154) {
        const bright = (a + f * 3) % 12 < 6 ? GOLD[5] : GOLD[3];
        out[hyP * N + hx] = bright;
        if (Math.sin(th) > 0) out[(hyP + 1) * N + hx] = GOLD[2];
      }
    }

    // Travelling diagonal glint sweep coordinate
    const sweep = 36 + (f / 36) * 100;

    // Composite floating question mark hook
    for (let y = 10; y <= 124; y++) {
      const dy = y + bob;
      if (dy < 6 || dy >= N - 6) continue;
      const srcRow = y * N;
      const dstRow = dy * N;
      for (let x = 34; x <= 138; x++) {
        const c = H_FINAL[srcRow + x];
        if (!c) continue;
        let col = c;
        if (H_MASK[srcRow + x]) {
          const d = Math.abs((x - sweep) + (y - 68) * 0.55);
          if (d < 6.0) col = mix(col, GOLD[6], d < 2.2 ? 0.72 : 0.36);
        }
        out[dstRow + x] = col;
      }
    }

    // Composite floating golden sphere dot
    for (let y = 104; y <= 146; y++) {
      const dy = y + dotBob;
      if (dy < 6 || dy >= N - 6) continue;
      const srcRow = y * N;
      const dstRow = dy * N;
      for (let x = 62; x <= 108; x++) {
        const c = D_FINAL[srcRow + x];
        if (!c) continue;
        let col = c;
        if (D_MASK[srcRow + x]) {
          const d = Math.abs((x - sweep) + (y - 98) * 0.55);
          if (d < 5.5) col = mix(col, GOLD[6], d < 2.0 ? 0.70 : 0.34);
        }
        out[dstRow + x] = col;
      }
    }

    // Crisp alternating quest sparkles
    const s1 = f >= 4 && f <= 14 ? [0, 2, 4, 6, 7, 8, 7, 5, 3, 2, 0][f - 4] : 0;
    const s2 = f >= 18 && f <= 28 ? [0, 2, 4, 5, 6, 7, 5, 4, 3, 1, 0][f - 18] : 0;
    const s3 = f >= 26 && f <= 35 ? [0, 2, 3, 4, 5, 4, 3, 2, 1, 0][f - 26] : 0;
    drawSpark(120, 32 + bob, s1, GOLD[5]);
    drawSpark(42, 48 + bob, s2, GOLD[5]);
    drawSpark(112, 118 + dotBob, s3, GOLD[5]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_quest_question_hi;
}
]);
