window.pixelBatch("9161-hi",[
function(){
const mon_dark_knight_mini_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const capeBuf = new Uint32Array(N * N);
  const capeMask = new Uint8Array(N * N);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    const r1 = b & 255, g1 = (b >> 8) & 255, b1 = (b >> 16) & 255;
    return (0xff000000 |
      (Math.max(0, Math.min(255, Math.round(b0 + (b1 - b0) * t))) << 16) |
      (Math.max(0, Math.min(255, Math.round(g0 + (g1 - g0) * t))) << 8) |
      Math.max(0, Math.min(255, Math.round(r0 + (r1 - r0) * t)))) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, amt = 0.42) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  // Deeper obsidian/gunmetal armor for true "Dark Knight" dignity
  const INK = col("#0d0914");
  const ARMOR = ["#12101d", "#1c192b", "#29253d", "#3a3554", "#4f4a6f", "#6a658f", "#928db8", "#c8c5e3"].map(col);
  const STEEL = ["#222838", "#39445c", "#586888", "#7e90b2", "#a9b9d6", "#d4e0f2", "#f6f9ff"].map(col);
  const GOLD = ["#472910", "#7a471a", "#b37027", "#dea240", "#f7cc68", "#fff0ad"].map(col);
  const CAPE_DARK = ["#130a1b", "#1f112a", "#30193b", "#45224c", "#5e2e5c"].map(col);
  const CAPE_RED = ["#3a0d1c", "#661428", "#941e32", "#c22f42", "#e3505e"].map(col);
  const LEATHER = ["#1a1114", "#2e1f1f", "#47302d", "#66463e"].map(col);
  const VISOR = col("#07040a");
  const EYE_A = col("#ff1a32");
  const EYE_B = col("#ff6352");
  const EYE_C = col("#fff0cc");

  function setP(b, m, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    const i = y * N + x;
    b[i] = c;
    if (m) m[i] = 1;
  }
  function polyFill(b, m, pts, shader) {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(6, Math.floor(minY)); y <= Math.min(N - 7, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b2 = pts[i];
        if ((a[1] <= sy) !== (b2[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b2[0] - a[0]) / (b2[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(6, Math.floor(xs[k])); x <= Math.min(N - 7, Math.ceil(xs[k + 1])); x++) {
          const c = shader(x, y);
          if (c) setP(b, m, x, y, c);
        }
      }
    }
  }
  function ellFill(b, m, cx, cy, rx, ry, shader) {
    for (let y = Math.max(6, Math.floor(cy - ry - 1)); y <= Math.min(N - 7, Math.ceil(cy + ry + 1)); y++) {
      for (let x = Math.max(6, Math.floor(cx - rx - 1)); x <= Math.min(N - 7, Math.ceil(cx + rx + 1)); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = shader(x, y, u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v)));
          if (c) setP(b, m, x, y, c);
        }
      }
    }
  }
  function metalShade(ramp, nx, ny, nz, x, y, scratch = 0.08) {
    const diff = Math.max(0, nx * -0.45 + ny * -0.58 + nz * 0.68);
    const spec = Math.pow(Math.max(0, nx * -0.28 + ny * -0.36 + nz * 0.89), 9);
    const rim = nx > 0.42 && ny > 0.05 ? (nx - 0.42) * 0.35 : 0;
    const tex = (vnoise(x * 0.34, y * 0.34) - 0.5) * 0.07 + (hash(x, y) - 0.5) * scratch;
    return pick(ramp, 0.08 + diff * 0.60 + spec * 0.62 + rim + tex, x, y, 0.45);
  }
  function rivet(b, m, cx, cy, r = 1.4) {
    ellFill(b, m, cx, cy, r, r, (x, y, u, v, z) => pick(GOLD, Math.max(0, 0.25 - 0.4 * u - 0.4 * v + 0.55 * z), x, y, 0.2));
  }
  function addOutline(b, m, ink = INK) {
    const cp = new Uint8Array(m);
    for (let y = 6; y < N - 6; y++) {
      for (let x = 6; x < N - 6; x++) {
        const i = y * N + x;
        if (cp[i]) continue;
        if (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N]) b[i] = ink;
      }
    }
  }
  function stampPart(dst, dmask, fn) {
    const tmp = new Uint32Array(N * N), tm = new Uint8Array(N * N);
    fn(tmp, tm);
    for (let i = 0; i < N * N; i++) {
      if (tm[i]) { dst[i] = tmp[i]; dmask[i] = 1; }
      else if (tm[i - 1] || tm[i + 1] || tm[i - N] || tm[i + N]) if (dmask[i]) dst[i] = INK;
    }
  }

  // ---- Knight body centered at x=73, height ~132px (y=18..148) ----
  const kBuf = new Uint32Array(N * N);
  const kMask = new Uint8Array(N * N);

  for (const s of [-1, 1]) {
    const cx = 73 + s * 13;
    // Thighs & Knee poleyns
    stampPart(kBuf, kMask, (b, m) => {
      polyFill(b, m, [[cx - 9, 104], [cx + 9, 104], [cx + 11, 122], [cx - 10, 122]], (x, y) => {
        const u = (x - cx) / 10;
        return metalShade(ARMOR, u * 0.85, (y - 113) / 24, Math.sqrt(Math.max(0.08, 1 - u * u * 0.8)), x, y);
      });
      ellFill(b, m, cx + s, 122, 9.5, 7.5, (x, y, u, v, z) => metalShade(ARMOR, u * 0.9, v * 0.7 - 0.1, z, x, y));
      ellFill(b, m, cx + s, 120, 4.2, 2.6, (x, y, u, v, z) => metalShade(STEEL, u, v - 0.2, z, x, y, 0.04));
      rivet(b, m, cx - 5, 122, 1.2);
      rivet(b, m, cx + 6, 122, 1.2);
    });
    // Greaves & armored sabatons
    stampPart(kBuf, kMask, (b, m) => {
      polyFill(b, m, [[cx - 10, 125], [cx + 10, 125], [cx + 12, 140], [cx - 12, 140]], (x, y) => {
        const u = (x - cx) / 11;
        let c = metalShade(ARMOR, u * 0.85, (y - 133) / 20, Math.sqrt(Math.max(0.08, 1 - u * u * 0.8)), x, y);
        if (Math.abs(x - cx - s) < 1.5) c = mix(c, ARMOR[7], 0.42);
        return c;
      });
      polyFill(b, m, [[cx - 14 + s, 139], [cx + 14 + s, 139], [cx + 16 + s * 3, 147], [cx - 15 + s, 147]], (x, y) => {
        const u = (x - cx - s) / 15;
        const v = (y - 143) / 7;
        const ridge = (y === 142 || y === 145) ? -0.15 : 0;
        return pick(ARMOR, 0.22 - 0.24 * u - 0.28 * v + ridge, x, y, 0.4);
      });
      for (let x = cx - 13 + s; x <= cx + 13 + s * 2; x++) {
        setP(b, m, x, 145, pick(GOLD, 0.38 + (cx - x) * 0.015, x, 145, 0.2));
      }
    });
  }

  // Tassets & crimson center tabard
  stampPart(kBuf, kMask, (b, m) => {
    polyFill(b, m, [[49, 94], [97, 94], [101, 114], [45, 114]], (x, y) => {
      const lx = ((x - 46) % 18) - 9;
      if (Math.abs(lx) > 7.4 || ((y - 94) % 6 === 0)) return ARMOR[0];
      const u = (x - 73) / 28;
      if (y >= 111) return pick(GOLD, 0.38 - 0.28 * u, x, y, 0.25);
      return metalShade(ARMOR, u * 0.72 + lx * 0.02, (y - 104) / 12, 0.85, x, y);
    });
    polyFill(b, m, [[66, 95], [80, 95], [82, 119], [73, 124], [64, 119]], (x, y) => {
      const u = (x - 73) / 9;
      if (Math.abs(u) > 0.78 || y >= 118) return pick(GOLD, 0.48 - 0.2 * u, x, y, 0.2);
      return pick(CAPE_RED, 0.42 - 0.2 * u + Math.sin(u * 4.5) * 0.1 + (vnoise(x * 0.4, y * 0.25) - 0.5) * 0.12, x, y, 0.45);
    });
  });

  // Cuirass torso
  stampPart(kBuf, kMask, (b, m) => {
    polyFill(b, m, [[47, 68], [99, 68], [94, 96], [52, 96]], (x, y) => {
      const u = (x - 73) / 26;
      const v = (y - 82) / 16;
      const z = Math.sqrt(Math.max(0.08, 1 - u * u * 0.75 - v * v * 0.28));
      let c = metalShade(ARMOR, u * 0.85, v * 0.6, z, x, y);
      if (Math.abs(x - 72) < 1.8) c = mix(c, ARMOR[7], 0.42);
      if (x === 74) c = ARMOR[0];
      if (y > 86 && (y - 86) % 4 === 0) c = ARMOR[0];
      return c;
    });
    polyFill(b, m, [[50, 91], [96, 91], [95, 97], [51, 97]], (x, y) => {
      return pick(LEATHER, 0.44 - 0.24 * ((x - 73) / 23) + (hash(x, y) - 0.5) * 0.12, x, y, 0.35);
    });
    polyFill(b, m, [[67, 90], [79, 90], [79, 98], [67, 98]], (x, y) => {
      if (x >= 70 && x <= 76 && y >= 92 && y <= 96) return ARMOR[0];
      return pick(GOLD, 0.56 - 0.05 * (x - 73) - 0.07 * (y - 94), x, y, 0.2);
    });
    for (let x = 55; x <= 91; x++) {
      const dy = Math.round(Math.abs(x - 73) * 0.35);
      setP(b, m, x, 73 + dy, pick(GOLD, 0.46 - (x - 73) * 0.012, x, 73 + dy, 0.2));
      setP(b, m, x, 74 + dy, GOLD[1]);
    }
    ellFill(b, m, 73, 78, 3.0, 3.8, (x, y, u, v, z) => pick(CAPE_RED, 0.3 + 0.55 * z - 0.3 * u - 0.3 * v, x, y, 0.2));
    setP(b, m, 72, 76, EYE_C);
  });

  // Left & Right armored arms + gauntlets
  stampPart(kBuf, kMask, (b, m) => {
    polyFill(b, m, [[36, 75], [52, 75], [48, 102], [34, 101]], (x, y) => {
      const u = (x - 43) / 9;
      return metalShade(ARMOR, u * 0.9, (y - 88) / 16, Math.sqrt(Math.max(0.1, 1 - u * u * 0.7)), x, y);
    });
    ellFill(b, m, 41, 105, 9, 8.5, (x, y, u, v, z) =>
      pick(ARMOR, Math.max(0, 0.24 - 0.4 * u - 0.4 * v + 0.48 * z + ((y === 103 || y === 108) ? -0.18 : 0)), x, y, 0.38));
    rivet(b, m, 37, 101, 1.2);
    rivet(b, m, 45, 101, 1.2);
  });
  stampPart(kBuf, kMask, (b, m) => {
    polyFill(b, m, [[95, 75], [111, 75], [114, 100], [97, 101]], (x, y) => {
      const u = (x - 104) / 9;
      return metalShade(ARMOR, u * 0.85, (y - 88) / 16, Math.sqrt(Math.max(0.1, 1 - u * u * 0.7)), x, y);
    });
    ellFill(b, m, 107, 102, 9.5, 8.5, (x, y, u, v, z) => metalShade(ARMOR, u * 0.85, v * 0.7, z, x, y));
    rivet(b, m, 102, 99, 1.3);
  });

  // Pauldrons with curved sharp spikes & gold trims
  for (const s of [-1, 1]) {
    const cx = 73 + s * 29;
    stampPart(kBuf, kMask, (b, m) => {
      polyFill(b, m, [[cx + s * 5, 56], [cx + s * 19, 45], [cx + s * 13, 64]], (x, y) => {
        const t = (y - 45) / 19;
        return pick(STEEL, 0.88 - t * 0.65 - s * 0.1, x, y, 0.35);
      });
      ellFill(b, m, cx, 68, 17.5, 13, (x, y, u, v, z) => {
        const layer = Math.floor((v + 1) * 2.2);
        if (Math.abs(((v + 1) * 2.2) - layer) < 0.09 && v > -0.3) return ARMOR[0];
        if (v > 0.72) return pick(GOLD, 0.48 - u * 0.25, x, y, 0.2);
        return metalShade(ARMOR, u * 0.9, v * 0.8 - 0.15, z, x, y);
      });
      rivet(b, m, cx - s * 9, 73, 1.3);
      rivet(b, m, cx + s * 2, 76, 1.3);
      rivet(b, m, cx + s * 10, 71, 1.3);
    });
  }

  // Great Helm, horns, visor slit, crimson crest plume
  stampPart(kBuf, kMask, (b, m) => {
    polyFill(b, m, [[50, 22], [67, 17], [73, 32], [53, 34]], (x, y) => {
      return pick(CAPE_RED, 0.46 - 0.28 * ((x - 60) / 14) + Math.sin(y * 0.7 + x * 0.2) * 0.14, x, y, 0.4);
    });
    for (const s of [-1, 1]) {
      const hx = 73 + s * 16;
      polyFill(b, m, [[hx, 28], [hx + s * 15, 17], [hx + s * 12, 32], [hx - s * 4, 39]], (x, y) => {
        const t = (y - 17) / 22;
        return pick(ARMOR, Math.max(0, 0.88 - t * 0.65 - s * 0.12 + (((y + x * s) % 5 === 0) ? -0.14 : 0)), x, y, 0.35);
      });
    }
    ellFill(b, m, 73, 47, 24, 24, (x, y, u, v, z) => {
      if (y > 61 && Math.abs(x - 73) > 20) return 0;
      let c = metalShade(ARMOR, u * 0.85, v * 0.85 - 0.1, z, x, y);
      if (Math.abs(x - 72) < 1.8 && y < 43) c = mix(c, ARMOR[7], 0.5);
      if (y >= 38 && y <= 41) c = pick(GOLD, 0.58 - 0.35 * u, x, y, 0.2);
      return c;
    });
    polyFill(b, m, [[50, 50], [96, 50], [92, 68], [73, 73], [54, 68]], (x, y) => {
      const u = (x - 73) / 22;
      if (y >= 59 && y <= 66 && Math.abs(x - 73) > 5 && Math.abs(x - 73) < 16 && (Math.abs(x - 73) % 3 === 0)) return VISOR;
      if (y >= 67 && Math.abs(x - 73) < 16) return pick(GOLD, 0.5 - 0.3 * u, x, y, 0.2);
      return metalShade(ARMOR, u * 0.85, (y - 60) / 14 * 0.7, 0.8, x, y, 0.06);
    });
    polyFill(b, m, [[55, 44], [91, 44], [89, 52], [57, 52]], () => VISOR);
    for (let y = 42; y <= 55; y++) {
      setP(b, m, 72, y, GOLD[3]);
      setP(b, m, 73, y, GOLD[4]);
      setP(b, m, 74, y, GOLD[1]);
    }
    for (let x = 54; x <= 92; x++) {
      setP(b, m, x, 43, pick(STEEL, 0.72 - 0.35 * ((x - 73) / 19), x, 43, 0.2));
    }
    rivet(b, m, 55, 56, 1.2);
    rivet(b, m, 91, 56, 1.2);
  });
  addOutline(kBuf, kMask, INK);

  // ---- Build crisp sharp Greatsword via rotated blade coordinates ----
  const swordBuf = new Uint32Array(N * N);
  const swordMask = new Uint8Array(N * N);
  const swBaseX = 112, swBaseY = 93;
  const swAng = -Math.PI / 2 + 0.34; // tilted gracefully up-right
  const cosA = Math.cos(swAng), sinA = Math.sin(swAng);
  const bladeLen = 76;

  // Handle & Pommel
  for (let s = -27; s <= 0; s++) {
    for (let w = -5; w <= 5; w++) {
      const px = swBaseX + s * cosA - w * sinA;
      const py = swBaseY + s * sinA + w * cosA;
      const twist = ((s * 0.9 + w) % 5 + 5) % 5 < 1.5 ? -0.22 : 0.08;
      setP(swordBuf, swordMask, px, py, pick(LEATHER, 0.45 - w * 0.05 + twist, px, py, 0.35));
    }
  }
  const pomX = swBaseX - 30 * cosA, pomY = swBaseY - 30 * sinA;
  ellFill(swordBuf, swordMask, pomX, pomY, 5.5, 5.5, (x, y, u, v, z) =>
    pick(GOLD, 0.25 - 0.38 * u - 0.38 * v + 0.56 * z, x, y, 0.2));

  // Crossguard
  for (let s = -4; s <= 4; s++) {
    for (let w = -18; w <= 18; w++) {
      const px = swBaseX + s * cosA - w * sinA;
      const py = swBaseY + s * sinA + w * cosA;
      const flare = Math.abs(w) > 13 ? 1.0 : 0.65;
      if (Math.abs(s) <= 3.6 * flare + 0.6) {
        setP(swordBuf, swordMask, px, py, pick(GOLD, 0.62 - s * 0.09 - (w / 24) * 0.2, px, py, 0.25));
      }
    }
  }
  ellFill(swordBuf, swordMask, swBaseX, swBaseY, 4.2, 4.2, (x, y, u, v, z) =>
    pick(CAPE_RED, 0.3 + 0.55 * z - 0.3 * u - 0.3 * v, x, y, 0.2));
  setP(swordBuf, swordMask, swBaseX - 1, swBaseY - 1, EYE_C);

  // Broad razor-pointed greatsword blade (exact symmetry around sword axis -> super sharp tip!)
  const bladePx = [];
  for (let s = 3; s <= bladeLen; s += 0.5) {
    const t = s / bladeLen;
    const hw = t < 0.78 ? 9.2 - t * 1.4 : (9.2 - 0.78 * 1.4) * ((1 - t) / 0.22);
    for (let w = -hw; w <= hw; w += 0.5) {
      const px = Math.round(swBaseX + s * cosA - w * sinA);
      const py = Math.round(swBaseY + s * sinA + w * cosA);
      if (px < 6 || py < 6 || px >= N - 6 || py >= N - 6) continue;
      const idx = py * N + px;
      if (swordMask[idx] === 2) continue;
      const side = w / Math.max(0.5, hw);
      let lum = side < 0 ? 0.84 + side * 0.14 : 0.44 - side * 0.26;
      if (t > 0.07 && t < 0.68 && Math.abs(w) < 1.8) lum -= 0.28; // deep fuller
      if (side < -0.72) lum += 0.20;
      if (side > 0.74) lum += 0.08;
      if (Math.abs(w) < 1.0 && t > 0.22 && t < 0.56 && (Math.round(s) % 7 === 0)) lum += 0.20;
      swordBuf[idx] = pick(STEEL, lum + (vnoise(px * 0.3, py * 0.2) - 0.5) * 0.08, px, py, 0.35);
      swordMask[idx] = 2;
      bladePx.push(idx, s);
    }
  }
  addOutline(swordBuf, swordMask, INK);

  function drawCape(phase) {
    capeBuf.fill(0);
    capeMask.fill(0);
    for (let y = 58; y <= 145; y++) {
      const t = (y - 58) / 87;
      const sway = Math.sin(phase - t * 2.8) * (2.5 + 10 * t * t);
      const leftX = Math.round(45 - t * 26 + sway);
      const rightX = Math.round(97 + t * 6 + sway * 0.35);
      for (let x = Math.max(7, leftX); x <= Math.min(N - 7, rightX); x++) {
        const u = (x - leftX) / Math.max(1, rightX - leftX);
        if (y > 132) {
          const notch = Math.sin(u * Math.PI * 5 + 0.5) * 5;
          if (y > 140 + notch) continue;
        }
        const fold = Math.sin(u * 10 + t * 3 + Math.sin(phase - t * 2) * 0.7);
        const lining = u < 0.16 && t > 0.32;
        const lum = 0.24 + 0.44 * (fold * 0.5 + 0.5) - t * 0.16 + (vnoise(x * 0.25, y * 0.22) - 0.5) * 0.12;
        setP(capeBuf, capeMask, x, y, lining ? pick(CAPE_RED, lum + 0.12, x, y, 0.5) : pick(CAPE_DARK, lum, x, y, 0.5));
      }
    }
    addOutline(capeBuf, capeMask, INK);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase * 2) * 1.4);
    const glintPos = ((t % 36) / 36) * 95 - 8;

    out.fill(0);
    drawCape(phase);
    for (let i = 0; i < N * N; i++) if (capeBuf[i]) out[i] = capeBuf[i];

    // Knight body (torso breathes)
    for (let y = 6; y < N - 6; y++) {
      const sy = y - (y < 108 ? bob : 0);
      if (sy < 6 || sy >= N - 6) continue;
      for (let x = 6; x < N - 6; x++) {
        if (kBuf[sy * N + x]) out[y * N + x] = kBuf[sy * N + x];
      }
    }

    // Greatsword with sharp tip & sweeping specular glint
    const swShiftY = bob;
    for (let y = 6; y < N - 6; y++) {
      const sy = y - swShiftY;
      if (sy < 6 || sy >= N - 6) continue;
      for (let x = 6; x < N - 6; x++) {
        const idx = sy * N + x;
        const c = swordBuf[idx];
        if (!c) continue;
        if (swordMask[idx] === 2) {
          const sProj = (x - swBaseX) * cosA + (sy - swBaseY) * sinA;
          const d = Math.abs(sProj - glintPos);
          out[y * N + x] = d < 2.2 ? STEEL[6] : d < 4.5 ? mix(c, STEEL[6], 0.52) : c;
        } else {
          out[y * N + x] = c;
        }
      }
    }

    // Piercing glowing crimson eyes
    const eyeY = 48 + bob;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    const flare = (t >= 10 && t <= 22) ? Math.sin((t - 10) / 12 * Math.PI) : (t >= 34 && t <= 42) ? 0.65 * Math.sin((t - 34) / 8 * Math.PI) : 0;
    const glowLen = Math.round(2 + flare * 8);
    for (const ex of [65, 81]) {
      for (let dx = -4; dx <= 4; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          out[(eyeY + dy) * N + ex + dx] = mix(VISOR, EYE_A, 0.72 + 0.28 * pulse);
        }
      }
      for (let dx = -3; dx <= 3; dx++) out[eyeY * N + ex + dx] = Math.abs(dx) <= 1 ? EYE_C : EYE_B;
      out[(eyeY - 1) * N + ex] = EYE_B;
      out[(eyeY + 1) * N + ex] = EYE_A;
      if (flare > 0.14) {
        for (let i = 1; i <= glowLen; i++) {
          const cc = i <= 3 ? EYE_C : i <= 6 ? EYE_B : EYE_A;
          out[eyeY * N + ex - i] = cc;
          out[eyeY * N + ex + i] = cc;
        }
        for (let i = 1; i <= Math.round(flare * 4); i++) {
          out[(eyeY - i) * N + ex] = i <= 2 ? EYE_C : EYE_B;
          out[(eyeY + i) * N + ex] = i <= 2 ? EYE_C : EYE_B;
        }
      }
    }

    // Subtle rising dark-crimson embers behind cloak
    for (let i = 0; i < 4; i++) {
      const mt = ((t + i * 12) % 48) / 48;
      const mx = Math.round(20 + i * 9 + Math.sin(mt * Math.PI * 2 + i) * 5);
      const my = Math.round(136 - mt * 66);
      if (mx > 8 && my > 12 && !out[my * N + mx]) {
        out[my * N + mx] = mt > 0.65 ? CAPE_RED[1] : mt > 0.3 ? EYE_A : EYE_B;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_dark_knight_mini_hi;
},
function(){
const mon_cactus_monster_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, amt = 0.42) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  const INK = col("#102a1d");
  const GREEN = ["#12361f", "#1e542a", "#2c7634", "#409a3c", "#5ebf4a", "#85d95c", "#b4f07a", "#e0ffb0"].map(col);
  const FLOWER = ["#590e22", "#8f162c", "#c92234", "#eb3a42", "#ff6259", "#ff9687", "#ffd0c4"].map(col);
  const STAMEN = ["#8f4b0c", "#cf7f12", "#f7bd28", "#ffef7a"].map(col);
  const CHEEK = ["#e85d7e", "#ff849c", "#ffb5bf"].map(col);
  const SPINE = col("#f2f9d2");
  const SPINE_D = col("#7d9452");
  const EYE = col("#16111c");
  const WHITE = col("#ffffff");

  function setP(b, m, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    const i = y * N + x;
    b[i] = c;
    m[i] = 1;
  }
  function addOutline(b, m, ink = INK) {
    const cp = new Uint8Array(m);
    for (let y = 6; y < N - 6; y++) {
      for (let x = 6; x < N - 6; x++) {
        const i = y * N + x;
        if (cp[i]) continue;
        if (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N]) { b[i] = ink; m[i] = 2; }
      }
    }
  }
  function spineTuft(b, m, cx, cy, ang, len = 4.5) {
    for (let k = -1; k <= 1; k++) {
      const a = ang + k * 0.42;
      const l = k === 0 ? len : len - 1.5;
      for (let i = 1; i <= l; i++) {
        setP(b, m, cx + Math.cos(a) * i, cy + Math.sin(a) * i, i === 1 ? SPINE_D : SPINE);
      }
    }
  }

  // Helper: convert buffer into compact sprite list for ultra-fast compositing
  function packSprite(b) {
    const idx = [], val = [];
    for (let i = 0; i < N * N; i++) {
      if (b[i]) { idx.push(i); val.push(b[i]); }
    }
    return { idx: Int32Array.from(idx), val: Uint32Array.from(val) };
  }
  function blit(spr, dx, dy) {
    dx = Math.round(dx); dy = Math.round(dy);
    const { idx, val } = spr;
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      const x = (i % N) + dx;
      const y = ((i / N) | 0) + dy;
      if (x >= 5 && y >= 5 && x < N - 5 && y < N - 5) out[y * N + x] = val[k];
    }
  }

  // ---- Pre-render static parts once at init (fast per-frame!) ----
  const bodyBuf = new Uint32Array(N * N), bodyMask = new Uint8Array(N * N);
  const cx = 82, cy = 96;
  const rx = 38, ry = 36; // rounder, cuter cactus proportion -> ~82% occ!
  for (let y = cy - ry - 2; y <= cy + ry + 2; y++) {
    for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
      const yn = (y - cy) / ry;
      const u = (x - cx) / (rx * (1.0 + 0.08 * Math.sin(yn * Math.PI * 0.85)));
      if (u * u + yn * yn <= 1.0) {
        const z = Math.sqrt(Math.max(0.02, 1 - u * u - yn * yn * 0.78));
        const wave = Math.cos(u * Math.PI * 2.55);
        const rib = Math.pow(Math.max(0, wave * 0.5 + 0.5), 0.7);
        const groove = wave < -0.72 ? -0.22 : wave < -0.50 ? -0.10 : 0;
        const l = 0.22 + 0.42 * (-0.42 * u - 0.52 * yn + 0.74 * z) + rib * 0.26 + groove;
        const grain = (vnoise(x * 0.44, y * 0.44) - 0.5) * 0.09 + (hash(x, y) - 0.5) * 0.07;
        setP(bodyBuf, bodyMask, x, y, pick(GREEN, l + grain, x, y, 0.4));
      }
    }
  }
  for (const [ang, len] of [[-2.6, 4.5], [-2.15, 4], [2.7, 4.5], [-0.5, 4.5], [-1.0, 4], [0.42, 4.5], [2.25, 4]]) {
    spineTuft(bodyBuf, bodyMask, cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry, ang, len);
  }
  for (const [dx, dy] of [[-25, -15], [25, -15], [-26, 10], [26, 10], [-11, 23], [11, 23]]) {
    setP(bodyBuf, bodyMask, cx + dx, cy + dy, SPINE);
    setP(bodyBuf, bodyMask, cx + dx, cy + dy + 1, SPINE_D);
  }
  // Cute face with big shiny eyes, rosy cheeks & joyful smiling mouth
  const eyeY = cy - 1;
  for (const s of [-1, 1]) {
    const ex = cx + s * 13;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if ((dx / 4.2) ** 2 + (dy / 6.0) ** 2 <= 1) setP(bodyBuf, bodyMask, ex + dx, eyeY + dy, EYE);
      }
    }
    for (let dy = -4; dy <= -2; dy++) for (let dx = -2; dx <= 0; dx++) setP(bodyBuf, bodyMask, ex + dx, eyeY + dy, WHITE);
    setP(bodyBuf, bodyMask, ex + 2, eyeY + 3, col("#d2f8ff"));
    const chx = cx + s * 22, chy = eyeY + 7;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const q = Math.hypot(dx / 6.2, dy / 3.8);
        if (q < 0.9 && (q < 0.52 || dither(chx + dx, chy + dy) > (q - 0.52) * 2.0)) {
          setP(bodyBuf, bodyMask, chx + dx, chy + dy, q < 0.45 ? CHEEK[0] : q < 0.72 ? CHEEK[1] : CHEEK[2]);
        }
      }
    }
  }
  // Sweet curved smile (happy open U smile)
  for (let dx = -5; dx <= 5; dx++) {
    const yOff = Math.round(5 - Math.abs(dx) * Math.abs(dx) * 0.11);
    setP(bodyBuf, bodyMask, cx + dx, eyeY + yOff, INK);
    setP(bodyBuf, bodyMask, cx + dx, eyeY + yOff + 1, INK);
  }
  // Vivid ruby-red desert crown flower
  const fy = cy - ry + 2;
  for (const s of [-1, 1]) {
    for (let t = 0; t <= 14; t++) {
      const lx = cx + s * (5 + t);
      const ly = fy + 2 - Math.sin(t / 14 * Math.PI) * 5;
      const hw = Math.round(3.5 * Math.sin(t / 14 * Math.PI));
      for (let k = -hw; k <= hw; k++) setP(bodyBuf, bodyMask, lx, ly + k, pick(GREEN, 0.34 + k * 0.08 + (s < 0 ? 0.1 : 0), lx, ly + k, 0.3));
    }
  }
  const petals = [
    [-16, -2, 12, 7.5, -0.35],
    [16, -2, 12, 7.5, 0.35],
    [-9, -9, 10.5, 9.5, -0.45],
    [9, -9, 10.5, 9.5, 0.45],
    [0, -12, 9.5, 10, 0],
    [-9, 2, 10, 6.5, -0.2],
    [9, 2, 10, 6.5, 0.2],
    [0, 3, 10.5, 6.2, 0]
  ];
  for (const [ox, oy, prx, pry, rot] of petals) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const u = (dx * ca + dy * sa) / prx;
        const v = (dy * ca - dx * sa) / pry;
        if (u * u + v * v <= 1) {
          const px = Math.round(cx + ox + dx), py = Math.round(fy - 4 + oy + dy);
          const edge = u * u + v * v > 0.78 ? -0.20 : 0;
          const vein = Math.abs(Math.sin(Math.atan2(v, u) * 3)) < 0.12 ? -0.07 : 0.06;
          setP(bodyBuf, bodyMask, px, py, pick(FLOWER, 0.56 - 0.36 * v - 0.2 * u + edge + vein, px, py, 0.36));
        }
      }
    }
  }
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      if ((dx / 6.2) ** 2 + (dy / 4.8) ** 2 <= 1) {
        const z = Math.sqrt(Math.max(0, 1 - (dx / 6.2) ** 2 - (dy / 4.8) ** 2));
        setP(bodyBuf, bodyMask, cx + dx, fy - 6 + dy, pick(STAMEN, 0.28 + 0.65 * z - 0.22 * (dx / 6) - 0.22 * (dy / 5) + (hash(dx, dy) - 0.5) * 0.2, cx + dx, fy - 6 + dy, 0.28));
      }
    }
  }
  addOutline(bodyBuf, bodyMask, INK);
  const bodySpr = packSprite(bodyBuf);

  function buildArmSprite(side) {
    const b = new Uint32Array(N * N), m = new Uint8Array(N * N);
    const segs = [
      [cx + side * 34, 96, cx + side * 52, 92, 11.5, 10],
      [cx + side * 52, 92, cx + side * 53, 66, 10, 10.6]
    ];
    for (let y = 48; y < 118; y++) {
      for (let x = 14; x < N - 14; x++) {
        let best = 99, bu = 0, bv = 0;
        for (const [x0, y0, x1, y1, r0, r1] of segs) {
          const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy;
          const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
          const px = x0 + s * dx, py = y0 + s * dy;
          const r = r0 + (r1 - r0) * s;
          const d = Math.hypot(x - px, y - py) / r;
          if (d < best) { best = d; bu = (x - px) / r; bv = (y - py) / r; }
        }
        if (best <= 1) {
          const rib = Math.sin((x - (cx + side * 53)) * 0.48) * 0.14;
          const z = Math.sqrt(Math.max(0, 1 - best * best));
          setP(b, m, x, y, pick(GREEN, 0.28 + 0.45 * (-0.42 * bu - 0.50 * bv + 0.72 * z) + rib + (vnoise(x * 0.5, y * 0.5) - 0.5) * 0.08, x, y, 0.4));
        }
      }
    }
    spineTuft(b, m, cx + side * 61, 63, side < 0 ? Math.PI - 0.35 : 0.35, 4.5);
    spineTuft(b, m, cx + side * 53, 56, -Math.PI / 2, 4);
    spineTuft(b, m, cx + side * 58, 99, side < 0 ? Math.PI + 0.5 : -0.5, 4);
    addOutline(b, m, INK);
    return packSprite(b);
  }
  const armLSpr = buildArmSprite(-1);
  const armRSpr = buildArmSprite(1);

  function buildFootSprite(fx, fy2) {
    const b = new Uint32Array(N * N), m = new Uint8Array(N * N);
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        if ((dx / 11.2) ** 2 + (dy / 8.5) ** 2 <= 1) {
          const z = Math.sqrt(Math.max(0, 1 - (dx / 11.2) ** 2 - (dy / 8.5) ** 2));
          setP(b, m, fx + dx, fy2 + dy, pick(GREEN, 0.20 + 0.50 * z - 0.28 * (dx / 12) - 0.32 * (dy / 9), fx + dx, fy2 + dy, 0.38));
        }
      }
    }
    addOutline(b, m, INK);
    return packSprite(b);
  }
  const footLSpr = buildFootSprite(65, 134);
  const footRSpr = buildFootSprite(99, 134);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;
    const hop = Math.round(Math.max(0, Math.sin(ph)) * 12);
    const armBob = Math.round(Math.sin(ph - 0.7) * 6);
    const fL = Math.round(Math.max(0, Math.sin(ph)) * 4);
    const fR = Math.round(Math.max(0, Math.sin(ph + Math.PI)) * 4);

    out.fill(0);
    blit(footLSpr, 0, -hop + 4 - fL);
    blit(footRSpr, 0, -hop + 4 - fR);
    blit(armLSpr, 0, -hop + armBob);
    blit(armRSpr, 0, -hop - armBob);
    blit(bodySpr, 0, -hop);

    if (hop > 7) {
      for (const [sx, sy] of [[30, 34 - Math.round(hop * 0.3)], [134, 36 - Math.round(hop * 0.25)]]) {
        out[sy * N + sx] = SPINE;
        out[(sy - 1) * N + sx] = STAMEN[3];
        out[(sy + 1) * N + sx] = STAMEN[3];
        out[sy * N + sx - 1] = STAMEN[3];
        out[sy * N + sx + 1] = STAMEN[3];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_cactus_monster_hi;
},
function(){
const mon_lightning_wisp_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, amt = 0.4) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  const GOLD_INK = col("#6b310a");
  const BLUE_INK = col("#0a2356");
  const CORE = ["#b54d0c", "#dc720e", "#f7a216", "#ffc328", "#ffdf52", "#fff294", "#fffcd4", "#ffffff"].map(col);
  const BOLT = ["#0d2e75", "#1c5cc4", "#2e96f5", "#66d1ff", "#bdf0ff", "#ffffff"].map(col);
  const EYE_D = col("#183c9c");
  const EYE_M = col("#4da6ff");
  const WHITE = col("#ffffff");

  // Pre-build spherical sunlit plasma spirit sprite with crisp crown rays (~82% with bolts)
  const cx0 = 82, cy0 = 82;
  const bodyBuf = new Uint32Array(N * N);
  const bodyMask = new Uint8Array(N * N);
  for (let y = 30; y <= 134; y++) {
    for (let x = 30; x <= 134; x++) {
      const dx = x - cx0, dy = y - cy0;
      const ang = Math.atan2(dy, dx);
      const dist = Math.hypot(dx, dy);
      // Balanced round sun-spirit orb + 4 cardinal crisp rays + 4 minor rays
      const rTop = Math.pow(Math.max(0, Math.cos(ang + Math.PI / 2)), 14) * 16;
      const rBot = Math.pow(Math.max(0, Math.cos(ang - Math.PI / 2)), 12) * 11;
      const rSide = (Math.pow(Math.max(0, Math.cos(ang)), 12) + Math.pow(Math.max(0, Math.cos(ang - Math.PI)), 12)) * 11;
      const rDiag = Math.pow(Math.max(0, Math.cos(ang * 4 - Math.PI)), 10) * 6;
      const maxR = 29 + rTop + rBot + rSide + rDiag;
      if (dist <= maxR) {
        const rn = dist / maxR;
        const innerOrb = dist / 29;
        const swirl = (vnoise(dx * 0.10, dy * 0.10) - 0.5) * 0.18;
        const lum = (innerOrb < 0.72 ? 0.96 - innerOrb * 0.34 : 0.76 - rn * 0.52) + swirl;
        bodyBuf[y * N + x] = pick(CORE, lum, x, y, 0.38);
        bodyMask[y * N + x] = 1;
      }
    }
  }
  for (let y = 30; y < 134; y++) {
    for (let x = 30; x < 134; x++) {
      const i = y * N + x;
      if (!bodyMask[i] && (bodyMask[i - 1] === 1 || bodyMask[i + 1] === 1 || bodyMask[i - N] === 1 || bodyMask[i + N] === 1)) {
        bodyBuf[i] = GOLD_INK;
        bodyMask[i] = 2;
      }
    }
  }
  // Friendly bright spirit eyes & glowing smile
  for (const s of [-1, 1]) {
    const ex = cx0 + s * 10, ey = cy0 - 2;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) === 4 && Math.abs(dy) === 5) continue;
        const x = ex + dx, y = ey + dy;
        if (Math.abs(dx) === 4 || Math.abs(dy) === 5) bodyBuf[y * N + x] = BLUE_INK;
        else if (Math.abs(dx) <= 1 && Math.abs(dy) <= 2) bodyBuf[y * N + x] = WHITE;
        else if (Math.abs(dx) <= 2 && Math.abs(dy) <= 3) bodyBuf[y * N + x] = EYE_M;
        else bodyBuf[y * N + x] = EYE_D;
      }
    }
  }
  for (let dx = -4; dx <= 4; dx++) {
    const my = cy0 + 8 + Math.round(Math.max(0, 1.8 - Math.abs(dx) * 0.45));
    bodyBuf[my * N + cx0 + dx] = GOLD_INK;
    bodyBuf[(my - 1) * N + cx0 + dx] = Math.abs(dx) <= 2 ? WHITE : CORE[5];
  }
  const bIdx = [], bVal = [];
  for (let i = 0; i < N * N; i++) {
    if (bodyBuf[i]) { bIdx.push(i); bVal.push(bodyBuf[i]); }
  }
  const BODY_IDX = Int32Array.from(bIdx);
  const BODY_VAL = Uint32Array.from(bVal);

  // Fast crisp segmented bolt drawing (sharp zig-zag electric arcs, thin glowing core)
  function putCircle(buf, pri, px, py, r, c, p) {
    const ri = Math.ceil(r), r2 = r * r + 0.15;
    for (let dy = -ri; dy <= ri; dy++) {
      const y = py + dy;
      if (y < 7 || y >= N - 7) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const x = px + dx;
        if (x < 7 || x >= N - 7) continue;
        const idx = y * N + x;
        if (pri[idx] <= p) { buf[idx] = c; pri[idx] = p; }
      }
    }
  }
  function paintSeg(buf, pri, x0, y0, x1, y1, r, c, p) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      putCircle(buf, pri, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), r, c, p);
    }
  }
  function drawLightningArc(buf, pri, cx, cy, rad, aStart, span, seed, tStep) {
    const segs = 10;
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const a = aStart + u * span;
      // Sharp alternating zig-zag crackle rather than smooth wiggly worm
      const zig = (i === 0 || i === segs) ? 0 : (i % 2 === 0 ? 1 : -1) * (4 + hash(i * 13 + seed, tStep) * 7);
      const rr = rad + zig;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    const passes = [
      [2.9, BLUE_INK, 1],
      [2.1, BOLT[1], 2],
      [1.3, BOLT[3], 3],
      [0.6, WHITE, 4]
    ];
    for (const [r, c, p] of passes) {
      for (let i = 1; i < pts.length; i++) paintSeg(buf, pri, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c, p);
    }
    // Optional sharp tiny fork spark mid-arc
    const mid = pts[5];
    const ang = Math.atan2(mid[1] - cy, mid[0] - cx) + (hash(seed, tStep + 3) > 0.5 ? 0.6 : -0.6);
    const fx = mid[0] + Math.cos(ang) * 9, fy = mid[1] + Math.sin(ang) * 9;
    paintSeg(buf, pri, mid[0], mid[1], fx, fy, 1.5, BOLT[2], 2);
    paintSeg(buf, pri, mid[0], mid[1], fx, fy, 0.5, WHITE, 4);
  }

  function star(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      const cc = Math.abs(i) <= Math.ceil(r * 0.4) ? c1 : c2;
      if (x + i >= 8 && x + i < N - 8) out[y * N + x + i] = cc;
      if (y + i >= 8 && y + i < N - 8) out[(y + i) * N + x] = cc;
    }
    if (r >= 3) out[y * N + x] = WHITE;
  }

  const priBuf = new Uint8Array(N * N);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 5.5);
    const cx = 82, cy = 82 + bob;
    const tStep = Math.floor(t / 3);

    out.fill(0);
    priBuf.fill(0);

    // 1. Back sharp lightning ring arcs
    drawLightningArc(out, priBuf, cx, cy, 48, ph + 0.2, 2.0, 11, tStep);
    drawLightningArc(out, priBuf, cx, cy, 50, ph + 3.4, 1.9, 29, tStep);

    // 2. Blit spherical sun-wisp body (ultra fast!)
    for (let k = 0; k < BODY_IDX.length; k++) {
      const i = BODY_IDX[k];
      const y = ((i / N) | 0) + bob;
      const x = i % N;
      if (y >= 7 && y < N - 7) out[y * N + x] = BODY_VAL[k];
    }

    // 3. Front crisp crackling lightning bolts
    priBuf.fill(0);
    drawLightningArc(out, priBuf, cx, cy, 44, -ph * 2 + 1.1, 1.65, 43, tStep + 5);
    if ((t % 12) < 8) {
      drawLightningArc(out, priBuf, cx, cy, 43, -ph * 2 + 4.2, 1.35, 67, tStep + 9);
    }

    // 4. Orbiting electric sparkle crosses
    for (let i = 0; i < 6; i++) {
      const a = ph + i * 1.047 + 0.35;
      const rr = 58 + Math.sin(ph * 3 + i * 1.8) * 3.5;
      const sx = cx + Math.cos(a) * rr;
      const sy = cy + Math.sin(a) * rr * 0.9;
      if (sx > 12 && sx < N - 12 && sy > 12 && sy < N - 12) {
        const sr = 2 + Math.round(Math.max(0, Math.sin(ph * 4 + i * 2.1)) * 4);
        star(sx, sy, sr, WHITE, i % 2 === 0 ? BOLT[3] : CORE[5]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_lightning_wisp_hi;
},
function(){
const mon_pumpkin_knight_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);
  const headBuf = new Uint32Array(N * N);
  const headMask = new Uint8Array(N * N);
  const holeMask = new Uint8Array(N * N);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    const r1 = b & 255, g1 = (b >> 8) & 255, b1 = (b >> 16) & 255;
    return (0xff000000 |
      (Math.round(b0 + (b1 - b0) * t) << 16) |
      (Math.round(g0 + (g1 - g0) * t) << 8) |
      Math.round(r0 + (r1 - r0) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, amt = 0.42) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  const INK = col("#1f0f15");
  const PUMPKIN = ["#4d180a", "#78260c", "#a83d10", "#d45a14", "#f07e1c", "#ffa630", "#ffcf5e", "#fff0a4"].map(col);
  const STEM = ["#152b13", "#23471b", "#396923", "#5c8c33", "#8bb24b"].map(col);
  const IRON = ["#20202b", "#343444", "#4f5064", "#70748a", "#969cb5", "#c8cfe0"].map(col);
  const RUST = ["#4d1d12", "#752e16", "#a3461d", "#cc6628"].map(col);
  const RED = ["#420e18", "#6e1822", "#9e252a", "#cf3e38", "#f06850"].map(col);
  const WOOD = ["#2b1910", "#492b1a", "#6e4226", "#965e36", "#b87c4b"].map(col);
  const FIRE = ["#d9320c", "#f56812", "#ffa41e", "#ffdc42", "#fff6b0", "#ffffff"].map(col);

  function setP(b, m, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    const i = y * N + x;
    b[i] = c;
    if (m) m[i] = 1;
  }
  function polyFill(b, m, pts, shader) {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(6, Math.floor(minY)); y <= Math.min(N - 7, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b2 = pts[i];
        if ((a[1] <= sy) !== (b2[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b2[0] - a[0]) / (b2[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(6, Math.floor(xs[k])); x <= Math.min(N - 7, Math.ceil(xs[k + 1])); x++) {
          const c = shader(x, y);
          if (c) setP(b, m, x, y, c);
        }
      }
    }
  }
  function ellFill(b, m, cx, cy, rx, ry, shader) {
    for (let y = Math.max(6, Math.floor(cy - ry - 1)); y <= Math.min(N - 7, Math.ceil(cy + ry + 1)); y++) {
      for (let x = Math.max(6, Math.floor(cx - rx - 1)); x <= Math.min(N - 7, Math.ceil(cx + rx + 1)); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = shader(x, y, u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v)));
          if (c) setP(b, m, x, y, c);
        }
      }
    }
  }
  // Finer, realistic edge-rust specks instead of big brown blobs
  function rustMetal(x, y, u, v, z) {
    const patch = vnoise(x * 0.42 + 2.3, y * 0.42 - 1.1) + Math.abs(u) * 0.14;
    const fine = (hash(x, y) - 0.5) * 0.14;
    const l = Math.max(0, 0.24 + 0.54 * (-0.42 * u - 0.5 * v + 0.74 * z) + fine);
    if (patch > 0.86 || (patch > 0.76 && hash(x + 9, y) > 0.55)) return pick(RUST, l * 0.85, x, y, 0.42);
    return pick(IRON, l, x, y, 0.42);
  }
  function outline(b, m, ink = INK) {
    const cp = new Uint8Array(m);
    for (let y = 6; y < N - 6; y++) {
      for (let x = 6; x < N - 6; x++) {
        const i = y * N + x;
        if (cp[i]) continue;
        if (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N]) b[i] = ink;
      }
    }
  }
  function stampPart(dst, dmask, fn) {
    const tmp = new Uint32Array(N * N), tm = new Uint8Array(N * N);
    fn(tmp, tm);
    for (let i = 0; i < N * N; i++) {
      if (tm[i]) { dst[i] = tmp[i]; dmask[i] = 1; }
      else if (tm[i - 1] || tm[i + 1] || tm[i - N] || tm[i + N]) if (dmask[i]) dst[i] = INK;
    }
  }

  // ---- Armor body (x=68, y=88..146) ----
  stampPart(baseBuf, baseMask, (b, m) => {
    polyFill(b, m, [[40, 94], [94, 94], [96, 136], [34, 136]], (x, y) => {
      if (y > 128 && Math.sin(x * 0.36) > 0.35) return 0;
      const u = (x - 66) / 28;
      return pick(RED, 0.38 - 0.18 * u + Math.sin(u * 9 + y * 0.05) * 0.13 + (vnoise(x * 0.3, y * 0.3) - 0.5) * 0.12, x, y, 0.45);
    });
  });

  for (const cx of [54, 82]) {
    stampPart(baseBuf, baseMask, (b, m) => {
      polyFill(b, m, [[cx - 9.5, 118], [cx + 9.5, 118], [cx + 11.5, 139], [cx - 11.5, 139]], (x, y) => {
        const u = (x - cx) / 11;
        return rustMetal(x, y, u, (y - 129) / 16, Math.sqrt(Math.max(0.1, 1 - u * u * 0.8)));
      });
      polyFill(b, m, [[cx - 12, 138], [cx + 12, 138], [cx + 14, 146], [cx - 14, 146]], (x, y) => {
        return pick(RUST, 0.28 - 0.2 * ((x - cx) / 13) + (y === 139 ? 0.25 : 0) + (hash(x, y) - 0.5) * 0.12, x, y, 0.38);
      });
    });
  }

  stampPart(baseBuf, baseMask, (b, m) => {
    polyFill(b, m, [[45, 86], [91, 86], [94, 124], [42, 124]], (x, y) => {
      const u = (x - 68) / 25;
      const v = (y - 103) / 20;
      if (y >= 110 && y <= 115) return pick(WOOD, 0.46 - 0.22 * u + (hash(x, y) - 0.5) * 0.14, x, y, 0.38);
      if (y > 115) {
        if (Math.abs(x - 68) < 1.8 || Math.abs(x - 53) < 1.2 || Math.abs(x - 83) < 1.2) return IRON[0];
        return rustMetal(x, y, u, v, 0.85);
      }
      return rustMetal(x, y, u, v, Math.sqrt(Math.max(0.1, 1 - u * u * 0.65)));
    });
    polyFill(b, m, [[63, 109], [73, 109], [73, 116], [63, 116]], (x, y) => {
      if (x >= 66 && x <= 70 && y >= 111 && y <= 114) return IRON[0];
      return pick(PUMPKIN, 0.68 - 0.03 * (x - 68), x, y, 0.2);
    });
    polyFill(b, m, [[59, 91], [77, 91], [75, 107], [68, 111], [61, 107]], (x, y) => {
      const u = (x - 68) / 9;
      return pick(RED, 0.48 - 0.24 * u + Math.sin(u * 5) * 0.1, x, y, 0.42);
    });
    for (const [rx, ry] of [[50, 92], [86, 92], [52, 105], [84, 105]]) {
      ellFill(b, m, rx, ry, 1.4, 1.4, () => IRON[5]);
    }
  });

  // Left arm at side
  stampPart(baseBuf, baseMask, (b, m) => {
    ellFill(b, m, 41, 95, 12.5, 11, (x, y, u, v, z) => {
      const c = rustMetal(x, y, u, v, z);
      return Math.abs(v - 0.25) < 0.12 ? mix(c, IRON[0], 0.5) : c;
    });
    ellFill(b, m, 39, 111, 8, 8.5, (x, y, u, v, z) => rustMetal(x, y, u, v, z));
    ellFill(b, m, 40, 118, 6.2, 5.5, (x, y, u, v, z) => pick(IRON, 0.26 - 0.25 * u + 0.48 * z, x, y, 0.35));
  });
  // Right pauldron & arm reaching toward spear shaft
  stampPart(baseBuf, baseMask, (b, m) => {
    ellFill(b, m, 95, 95, 12.5, 11, (x, y, u, v, z) => {
      const c = rustMetal(x, y, u, v, z);
      return Math.abs(v - 0.25) < 0.12 ? mix(c, IRON[0], 0.5) : c;
    });
    polyFill(b, m, [[95, 100], [116, 102], [114, 111], [93, 110]], (x, y) => {
      return rustMetal(x, y, (x - 104) / 11, (y - 105) / 6, 0.85);
    });
  });
  outline(baseBuf, baseMask, INK);

  // ---- Carved glowing Jack-o'-Lantern Head ----
  const hx = 68, hy = 61;
  stampPart(headBuf, headMask, (b, m) => {
    for (let y = 20; y <= 37; y++) {
      const t = (y - 20) / 17;
      const sx = hx + 2 + Math.round(Math.sin(t * 1.9) * 5.5 + t * 2);
      const w = Math.round(3 + t * 4.2);
      for (let dx = -w; dx <= w; dx++) {
        setP(b, m, sx + dx, y, pick(STEM, 0.44 - 0.3 * (dx / Math.max(1, w)) + Math.sin(dx * 1.1) * 0.1, sx + dx, y, 0.38));
      }
    }
    for (let i = 0; i < 16; i++) {
      const a = i * 0.48;
      setP(b, m, hx + 12 + Math.cos(a) * (3.5 + i * 0.22), 29 + Math.sin(a) * 3, STEM[3]);
    }
  });
  for (let y = 31; y <= 90; y++) {
    for (let x = 35; x <= 101; x++) {
      const u = (x - hx) / 32, v = (y - hy) / 27;
      const dimple = Math.abs(u) < 0.34 ? Math.cos(u / 0.34 * Math.PI * 0.5) * 0.12 : 0;
      const rad = u * u + Math.pow(Math.abs(v) + dimple * (v < 0 ? 1 : 0.65), 2);
      if (rad <= 1.0) {
        const z = Math.sqrt(Math.max(0.02, 1 - rad));
        const lobe = Math.cos(u * Math.PI * 2.55);
        const rib = Math.pow(Math.max(0, lobe * 0.5 + 0.5), 0.65);
        const crease = lobe < -0.78 ? -0.26 : lobe < -0.56 ? -0.10 : 0;
        const grain = (vnoise(x * 0.36, y * 0.36) - 0.5) * 0.10 + (hash(x, y) - 0.5) * 0.08;
        setP(headBuf, headMask, x, y, pick(PUMPKIN, 0.22 + 0.42 * (-0.36 * u - 0.48 * v + 0.74 * z) + rib * 0.24 + crease + grain, x, y, 0.42));
      }
    }
  }
  function carvePoly(pts) { polyFill(headBuf, holeMask, pts, () => PUMPKIN[0]); }
  carvePoly([[47, 57], [56, 45], [62, 58]]);
  carvePoly([[74, 58], [80, 45], [89, 57]]);
  carvePoly([[64, 63], [68, 57], [72, 63]]);
  carvePoly([[47, 68], [52, 72], [56, 68], [61, 73], [68, 69], [74, 73], [79, 68], [84, 72], [89, 67], [85, 77], [77, 80], [68, 77], [59, 80], [51, 76]]);
  // Crisp glowing carved edge bevel around holes
  for (let y = 42; y < 84; y++) {
    for (let x = 44; x < 92; x++) {
      const i = y * N + x;
      if (!holeMask[i] && holeMask[i - N]) headBuf[i] = PUMPKIN[6];
      else if (!holeMask[i] && holeMask[i + N]) headBuf[i] = PUMPKIN[1];
    }
  }
  outline(headBuf, headMask, INK);

  function drawSpear(buf, syOff, phase) {
    const sm = new Uint8Array(N * N);
    const sx = 113;
    for (let y = 44 + syOff; y <= 144 + syOff; y++) {
      if (y < 8 || y >= N - 8) continue;
      for (let dx = -3; dx <= 3; dx++) {
        setP(buf, sm, sx + dx, y, pick(WOOD, 0.48 - 0.3 * (dx / 3) + (vnoise((sx + dx) * 0.5, y * 0.16) - 0.5) * 0.18, sx + dx, y, 0.38));
      }
    }
    polyFill(buf, sm, [[sx, 20 + syOff], [sx - 8, 42 + syOff], [sx - 4, 48 + syOff], [sx + 4, 48 + syOff], [sx + 8, 42 + syOff]], (x, y) => {
      const side = (x - sx) / 8;
      const t = (y - (20 + syOff)) / 28;
      return pick(IRON, side < 0 ? 0.88 - t * 0.25 : 0.48 - side * 0.25 - t * 0.18, x, y, 0.3);
    });
    for (let dx = -5; dx <= 5; dx++) {
      setP(buf, sm, sx + dx, 47 + syOff, IRON[5]);
      setP(buf, sm, sx + dx, 48 + syOff, IRON[2]);
    }
    for (let x = sx + 4; x <= 145; x++) {
      const t = (x - (sx + 4)) / (145 - (sx + 4));
      const wave = Math.sin(phase - t * 3.8) * (1.2 + 5 * t);
      const top = Math.round(48 + syOff + wave + t * 2);
      const bot = Math.round(67 + syOff + wave - t * 3);
      for (let y = top; y <= bot; y++) {
        const v = (y - top) / Math.max(1, bot - top);
        if (t > 0.70 && Math.abs(v - 0.5) < (t - 0.70) * 1.45) continue;
        setP(buf, sm, x, y, (y === top || y === bot)
          ? pick(PUMPKIN, 0.65 - t * 0.2, x, y, 0.2)
          : pick(RED, 0.5 - 0.18 * v + Math.sin(t * 9 - phase) * 0.15, x, y, 0.42));
      }
    }
    outline(buf, sm, INK);
    // Iron gauntlet fist explicitly gripping spear shaft!
    const gm = new Uint8Array(N * N);
    ellFill(buf, gm, sx, 107 + Math.round(syOff * 0.6), 7.5, 6.2, (x, y, u, v, z) => {
      const seg = Math.abs(v) < 0.15 || Math.abs(v - 0.5) < 0.12 ? -0.2 : 0;
      return pick(IRON, 0.28 - 0.28 * u - 0.25 * v + 0.52 * z + seg, x, y, 0.35);
    });
    outline(buf, gm, INK);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 1.4);
    const spearShift = Math.round(Math.sin(ph) * 4);

    out.fill(0);

    for (let y = 6; y < N - 6; y++) {
      const sy = y - (y < 118 ? bob : 0);
      if (sy < 6 || sy >= N - 6) continue;
      for (let x = 6; x < N - 6; x++) if (baseBuf[sy * N + x]) out[y * N + x] = baseBuf[sy * N + x];
    }

    for (let y = 6; y < N - 6; y++) {
      const sy = y - bob;
      if (sy < 6 || sy >= N - 6) continue;
      for (let x = 6; x < N - 6; x++) {
        const i = sy * N + x;
        const c = headBuf[i];
        if (!c) continue;
        if (holeMask[i]) {
          // Bright blazing white-gold inner fire (pops dramatically inside carved eyes & grin!)
          const flick = Math.sin(ph * 4 + x * 0.28) * 0.14 + Math.cos(ph * 3 - y * 0.22) * 0.10;
          const isEye = sy < 60;
          const d = isEye
            ? Math.hypot((x - (x < hx ? 55 : 81)) / 8, (sy - 54) / 7)
            : Math.hypot((x - hx) / 20, (sy - 74) / 8);
          const heat = Math.max(0.18, Math.min(1, 1.05 - d * 0.55 + flick));
          out[y * N + x] = pick(FIRE, heat, x, y, 0.3);
        } else {
          out[y * N + x] = c;
        }
      }
    }

    const spBuf = new Uint32Array(N * N);
    drawSpear(spBuf, spearShift, ph * 2);
    for (let i = 0; i < N * N; i++) if (spBuf[i]) out[i] = spBuf[i];

    for (let i = 0; i < 4; i++) {
      const mt = ((t + i * 9) % 36) / 36;
      const mx = Math.round(50 + i * 11 + Math.sin(mt * Math.PI * 2 + i) * 5);
      const my = Math.round(48 - mt * 28);
      if (mx > 10 && my > 10 && !out[my * N + mx]) {
        out[my * N + mx] = mt < 0.45 ? FIRE[4] : FIRE[2];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_pumpkin_knight_hi;
},
function(){
const equip_silver_sword_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N); // 1=other, 2=blade, 3=gem
  const sMap = new Float32Array(N * N);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    const r1 = b & 255, g1 = (b >> 8) & 255, b1 = (b >> 16) & 255;
    return (0xff000000 |
      (Math.max(0, Math.min(255, Math.round(b0 + (b1 - b0) * t))) << 16) |
      (Math.max(0, Math.min(255, Math.round(g0 + (g1 - g0) * t))) << 8) |
      Math.max(0, Math.min(255, Math.round(r0 + (r1 - r0) * t)))) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, amt = 0.36) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  const INK = col("#182036");
  const SILVER = ["#2e3a59", "#4a5b82", "#6d81a8", "#94a8cb", "#bdd0e8", "#e1ecf8", "#ffffff"].map(col);
  const STEEL_D = ["#1d2438", "#313d59", "#4e5f82", "#7388ad", "#a1b5d4", "#d6e2f5"].map(col);
  const GEM = ["#0a1d5e", "#123aa3", "#1e68e0", "#4da3ff", "#99dcff", "#ebfbff"].map(col);
  const GRIP = ["#181f38", "#263354", "#384b78", "#50689c", "#6f8bc2"].map(col);
  const WHITE = col("#ffffff");

  const cx = 62, cy = 102;
  const ang = -Math.PI / 4;
  const cosA = Math.cos(ang), sinA = Math.sin(ang);
  const perpX = -sinA, perpY = cosA;

  function plot(s, w, c, tag = 1) {
    const x = Math.round(cx + s * cosA + w * perpX);
    const y = Math.round(cy + s * sinA + w * perpY);
    if (x < 9 || y < 9 || x >= N - 9 || y >= N - 9) return;
    const i = y * N + x;
    baseBuf[i] = c;
    baseMask[i] = tag;
    if (tag === 2) sMap[i] = s;
  }

  // 1. Braided dark-blue leather grip
  for (let s = -36; s <= -5; s += 0.35) {
    const hw = 4.6 + (s < -30 ? (s + 30) * -0.18 : 0);
    for (let w = -hw; w <= hw; w += 0.35) {
      const band = Math.abs(Math.sin((s + w * 0.9) * 0.55)) < 0.28 || Math.abs(Math.sin((s - w * 0.9) * 0.55)) < 0.28;
      const vn = (vnoise(s * 0.5, w * 0.5) - 0.5) * 0.1;
      plot(s, w, pick(GRIP, 0.58 - (w / hw) * 0.36 + (band ? -0.20 : 0.08) + vn, Math.round(s + 50), Math.round(w + 50), 0.32), 1);
    }
  }
  for (let s = -8; s <= -3; s += 0.35) {
    for (let w = -6.5; w <= 6.5; w += 0.35) {
      plot(s, w, pick(SILVER, 0.72 - (w / 7) * 0.38 - (s + 5.5) * 0.08, s + 40, w + 40, 0.25), 1);
    }
  }
  // 2. Faceted silver pommel with sapphire inlay
  for (let s = -50; s <= -34; s += 0.35) {
    for (let w = -10; w <= 10; w += 0.35) {
      const ds = (s + 42) / 7.5, dw = w / 8.0;
      const oct = Math.abs(ds) + Math.abs(dw) * 0.85;
      if (oct <= 1.15) {
        if (oct < 0.42) plot(s, w, pick(GEM, 0.65 - dw * 0.5 - ds * 0.3, s + 60, w + 60, 0.2), 3);
        else plot(s, w, pick(SILVER, 0.58 + (ds > 0 ? 0.16 : -0.18) + (dw < 0 ? 0.22 : -0.18), s + 60, w + 60, 0.28), 1);
      }
    }
  }
  // 3. Broad razor-edged silver blade (s = 4 .. 104)
  for (let s = 4; s <= 104; s += 0.32) {
    const t = (s - 4) / 100;
    const hw = t < 0.76 ? 12.2 - t * 2.0 : (12.2 - 0.76 * 2.0) * ((1 - t) / 0.24);
    for (let w = -hw; w <= hw; w += 0.32) {
      const side = w / Math.max(0.5, hw);
      const px = Math.round(cx + s * cosA + w * perpX);
      const py = Math.round(cy + s * sinA + w * perpY);
      const polish = (vnoise(s * 0.25, w * 0.7) - 0.5) * 0.08;
      let lum;
      if (w < 0) {
        lum = 0.74 - Math.abs(side) * 0.14 + (side < -0.68 ? 0.24 : 0) + t * 0.08 + polish;
        if (t > 0.08 && t < 0.64 && w > -3.2) lum -= 0.18;
      } else {
        lum = 0.42 - side * 0.22 + (side > 0.74 ? 0.26 : 0) + polish;
        if (t > 0.08 && t < 0.64 && w < 3.2) lum -= 0.14;
      }
      if (Math.abs(w) < 0.85) lum = t > 0.64 ? 0.96 : 0.32;
      if (t > 0.12 && t < 0.58 && Math.abs(w) < 1.2 && Math.round(s) % 8 === 0) lum = 0.88;
      plot(s, w, pick(SILVER, lum, px, py, 0.32), 2);
    }
  }
  // 4. Sculpted winged crossguard
  for (let w = -32; w <= 32; w += 0.32) {
    const aw = Math.abs(w);
    const curveS = 0.011 * w * w - 2.0;
    const halfThick = aw < 10 ? 7.5 - aw * 0.18 : aw < 24 ? 5.8 - (aw - 10) * 0.06 : 5.0 + (aw - 24) * 0.22 * (1 - (aw - 24) / 10);
    for (let ds = -halfThick; ds <= halfThick; ds += 0.32) {
      if (aw > 26 && Math.abs(ds) > (32 - aw) * 0.92) continue;
      const s = curveS + ds;
      const notch = (aw > 14 && aw < 24 && Math.abs(ds) < 1.3);
      const lum = notch ? 0.2 : (0.64 + (ds / halfThick) * 0.28 - (w / 34) * 0.26 + (aw > 24 ? 0.12 : 0));
      plot(s, w, pick(STEEL_D, lum, Math.round(s + 80), Math.round(w + 80), 0.3), 1);
    }
  }
  // 5. Large faceted sapphire center jewel set in raised silver bezel
  for (let ds = -9.5; ds <= 9.5; ds += 0.32) {
    for (let dw = -9.5; dw <= 9.5; dw += 0.32) {
      if (Math.hypot(ds, dw) <= 9.2) {
        plot(ds, dw, pick(STEEL_D, 0.72 - dw * 0.05 + ds * 0.04, Math.round(ds + 40), Math.round(dw + 40), 0.2), 1);
      }
      const dDiamond = Math.abs(ds) / 6.8 + Math.abs(dw) / 6.8;
      if (dDiamond <= 1.0) {
        const inner = Math.abs(ds) < 2.2 && Math.abs(dw) < 2.2;
        const facet = inner ? 0.78 : (ds > 0 && dw < 0 ? 0.88 : ds > 0 ? 0.56 : dw < 0 ? 0.48 : 0.22);
        plot(ds, dw, pick(GEM, facet, Math.round(ds + 40), Math.round(dw + 40), 0.18), 3);
      }
    }
  }
  plot(2.0, -1.8, WHITE, 3);
  plot(2.6, -1.2, WHITE, 3);

  // Outer crisp outline
  const cp = new Uint8Array(baseMask);
  for (let y = 7; y < N - 7; y++) {
    for (let x = 7; x < N - 7; x++) {
      const i = y * N + x;
      if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) baseBuf[i] = INK;
    }
  }
  const pxIdx = [], pxVal = [], pxTag = [], pxS = [];
  for (let i = 0; i < N * N; i++) {
    if (baseBuf[i]) { pxIdx.push(i); pxVal.push(baseBuf[i]); pxTag.push(baseMask[i]); pxS.push(sMap[i]); }
  }
  const P_IDX = Int32Array.from(pxIdx);
  const P_VAL = Uint32Array.from(pxVal);
  const P_TAG = Uint8Array.from(pxTag);
  const P_S = Float32Array.from(pxS);

  function star(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const cc = Math.abs(d) <= Math.ceil(r * 0.4) ? c1 : c2;
      if (x + d >= 8 && x + d < N - 8) out[y * N + x + d] = cc;
      if (y + d >= 8 && y + d < N - 8) out[(y + d) * N + x] = cc;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const bob = Math.round(Math.sin((t / 36) * Math.PI * 2) * 2);
    const glint = (t / 36) * 140 - 15;

    out.fill(0);
    for (let k = 0; k < P_IDX.length; k++) {
      const i = P_IDX[k];
      const x = i % N;
      const y = ((i / N) | 0) + bob;
      let c = P_VAL[k];
      if (P_TAG[k] === 2) {
        const d = Math.abs(P_S[k] - glint);
        if (d < 3.5) c = WHITE;
        else if (d < 7.5) c = mix(c, SILVER[6], 0.52);
      } else if (P_TAG[k] === 3 && t >= 10 && t <= 16) {
        c = mix(c, WHITE, Math.sin((t - 10) / 6 * Math.PI) * 0.55);
      }
      out[y * N + x] = c;
    }

    // Sapphire jewel twinkle
    if (t >= 9 && t <= 17) {
      const r = [1, 3, 5, 7, 6, 4, 3, 2, 1][t - 9];
      star(cx + 1, cy - 1 + bob, r, WHITE, GEM[4]);
    }
    // Razor sword tip flash
    if (t >= 23 && t <= 31) {
      const r = [1, 3, 6, 8, 7, 5, 3, 2, 1][t - 23];
      star(cx + 102 * cosA, cy + 102 * sinA + bob, r, WHITE, GEM[4]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_silver_sword_hi;
},
function(){
const equip_flame_wand_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, amt = 0.4) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  const INK = col("#2d1118");
  const WOOD = ["#3b1614", "#5e241b", "#873822", "#b0512a", "#d1723a", "#e89858"].map(col);
  const GOLD = ["#4f260c", "#824514", "#ba701e", "#e8a135", "#ffd15c", "#fff2a8"].map(col);
  const RUBY = ["#420616", "#780b22", "#b5182d", "#e63138", "#ff6254", "#ffa88f", "#ffe9d6", "#ffffff"].map(col);
  const FIRE = ["#9c1614", "#d93418", "#f76b18", "#ffaa24", "#ffe154", "#fff8bf", "#ffffff"].map(col);
  const WHITE = col("#ffffff");

  const ox = 82, oy = 82;
  const ang = -Math.PI / 4; // diagonal shaft from bottom-left to top-right
  const cosA = Math.cos(ang), sinA = Math.sin(ang);
  const perpX = -sinA, perpY = cosA;

  function plot(s, w, c, tag = 1) {
    const x = Math.round(ox + s * cosA + w * perpX);
    const y = Math.round(oy + s * sinA + w * perpY);
    if (x < 9 || y < 9 || x >= N - 9 || y >= N - 9) return;
    const i = y * N + x;
    baseBuf[i] = c;
    baseMask[i] = tag;
  }

  // 1. Mahogany wand shaft with fine wood grain & golden collar rings
  for (let s = -62; s <= 18; s += 0.35) {
    const hw = 4.6 + (s + 62) / 80 * 1.4;
    for (let w = -hw; w <= hw; w += 0.35) {
      const wn = w / hw;
      const z = Math.sqrt(Math.max(0.05, 1 - wn * wn));
      const grain = Math.sin(w * 2.1 + vnoise(s * 0.14, w * 0.5) * 4.2) * 0.14;
      const isBand = (s > -46 && s < -41) || (s > -14 && s < -9) || (s > 12 && s < 19);
      const isWrap = (s > -38 && s < -22) && ((Math.round((s + w * 0.8) * 0.8) & 1) === 0);
      if (isBand) {
        plot(s, w, pick(GOLD, 0.25 + 0.65 * z - 0.32 * wn, Math.round(s + 80), Math.round(w + 80), 0.28), 1);
      } else {
        const lum = 0.22 + 0.56 * z - 0.28 * wn + grain + (isWrap ? -0.14 : 0);
        plot(s, w, pick(WOOD, lum, Math.round(s + 80), Math.round(w + 80), 0.38), 1);
      }
    }
  }

  // 2. Pommel gold cap & ruby bead at bottom-left end
  for (let s = -74; s <= -56; s += 0.35) {
    for (let w = -10; w <= 10; w += 0.35) {
      const d = Math.hypot((s + 65) / 8.5, w / 8.5);
      if (d <= 1.0) {
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        if (s < -63 && d < 0.72) {
          plot(s, w, pick(RUBY, 0.28 + 0.62 * z - 0.25 * (w / 8), s + 80, w + 80, 0.25), 1);
        } else {
          plot(s, w, pick(GOLD, 0.24 + 0.66 * z - 0.3 * (w / 8), s + 80, w + 80, 0.28), 1);
        }
      }
    }
  }

  // 3. Sculpted golden flame wings cradling the ruby orb (3 layered feathers per side!)
  const gemS = 32;
  for (const side of [-1, 1]) {
    // Upper sweeping wing
    const feathers = [
      { s0: 19, w0: side * 4, s1: 31, w1: side * 34, thick: 6.5 },
      { s0: 15, w0: side * 5, s1: 18, w1: side * 30, thick: 5.5 },
      { s0: 11, w0: side * 5, s1: 8, w1: side * 22, thick: 4.6 }
    ];
    for (const f of feathers) {
      for (let t = 0; t <= 1; t += 0.015) {
        const fs = f.s0 + (f.s1 - f.s0) * t + Math.sin(t * Math.PI) * 5.5;
        const fw = f.w0 + (f.w1 - f.w0) * t;
        const rad = f.thick * Math.sin(t * Math.PI * 0.85 + 0.2) * (1 - t * 0.48);
        for (let ds = -rad; ds <= rad; ds += 0.45) {
          for (let dw = -rad; dw <= rad; dw += 0.45) {
            if (ds * ds + dw * dw <= rad * rad) {
              const ridge = Math.abs(ds) < 1.2 ? 0.2 : 0;
              const l = 0.26 + 0.56 * (1 - Math.abs(ds / rad) * 0.5) - side * 0.14 + t * 0.16 + ridge;
              plot(fs + ds, fw + dw, pick(GOLD, l, Math.round(fs + ds + 80), Math.round(fw + dw + 80), 0.32), 1);
            }
          }
        }
      }
    }
    // Curved gold claws holding ruby
    for (let t = 0; t <= 1; t += 0.02) {
      const cs = 18 + t * 18;
      const cw = side * (7 + Math.sin(t * Math.PI * 0.9) * 11);
      for (let dr = -2.2; dr <= 2.2; dr += 0.45) {
        for (let dt = -2.2; dt <= 2.2; dt += 0.45) {
          if (dr * dr + dt * dt <= 4.8) {
            plot(cs + dr, cw + dt, pick(GOLD, 0.72 - dr * 0.12 - side * 0.1, cs + 80, cw + 80, 0.25), 1);
          }
        }
      }
    }
  }

  // 4. Center fiery faceted ruby orb
  const gemX = Math.round(ox + gemS * cosA);
  const gemY = Math.round(oy + gemS * sinA);
  const gemR = 14.5;
  for (let dy = -16; dy <= 16; dy++) {
    for (let dx = -16; dx <= 16; dx++) {
      const r = Math.hypot(dx, dy);
      if (r <= gemR) {
        const u = dx / gemR, v = dy / gemR;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // Subtle hexagonal gem facet sparkle
        const facet = (Math.abs(u) < 0.38 && Math.abs(v) < 0.38) ? 0.18 : 0;
        let l = 0.22 + 0.58 * (1 - r / gemR) + facet + (v > 0.35 ? 0.25 : 0) - 0.18 * u - 0.2 * v;
        if (dx > -7 && dx < -1 && dy > -8 && dy < -2 && Math.hypot(dx + 4, dy + 5) < 3.6) {
          baseBuf[(gemY + dy) * N + (gemX + dx)] = WHITE;
        } else {
          baseBuf[(gemY + dy) * N + (gemX + dx)] = pick(RUBY, l, gemX + dx, gemY + dy, 0.32);
        }
        baseMask[(gemY + dy) * N + (gemX + dx)] = 2;
      }
    }
  }

  // Outline static wand
  const cp = new Uint8Array(baseMask);
  for (let y = 7; y < N - 7; y++) {
    for (let x = 7; x < N - 7; x++) {
      const i = y * N + x;
      if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) baseBuf[i] = INK;
    }
  }

  const wandIdx = [], wandVal = [];
  for (let i = 0; i < N * N; i++) {
    if (baseBuf[i]) { wandIdx.push(i); wandVal.push(baseBuf[i]); }
  }
  const W_IDX = Int32Array.from(wandIdx);
  const W_VAL = Uint32Array.from(wandVal);

  // Flame buffer helper (reused per frame -> super fast!)
  const fBuf = new Uint32Array(N * N);
  const fMask = new Uint8Array(N * N);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.5;
    out.fill(0);
    fBuf.fill(0);
    fMask.fill(0);

    // 1. Blit static wand
    for (let k = 0; k < W_IDX.length; k++) out[W_IDX[k]] = W_VAL[k];

    // 2. Pulsing inner ruby ember glow
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    if (pulse > 0.65) {
      out[(gemY - 5) * N + (gemX - 5)] = WHITE;
      out[(gemY - 4) * N + (gemX - 3)] = WHITE;
    }

    // 3. Flickering pixel flame erupting from top-right of the ruby orb
    const fx0 = gemX + 8, fy0 = gemY - 12;
    const touched = [];
    for (let y = fy0 - 38; y <= fy0 + 18; y++) {
      if (y < 9 || y >= N - 9) continue;
      const hNorm = (fy0 + 14 - y) / 48; // 0 bottom .. 1 top tip
      const curl = Math.sin(ph * 2 - hNorm * 4.5) * (3 + hNorm * 6) + hNorm * 5;
      const halfW = Math.max(0.5, 17 * Math.sin(Math.min(1, hNorm) * Math.PI * 0.92) * (1 - hNorm * 0.35));
      for (let x = Math.round(fx0 + curl - halfW - 3); x <= Math.round(fx0 + curl + halfW + 3); x++) {
        if (x < 9 || x >= N - 9) continue;
        const dx = (x - (fx0 + curl)) / halfW;
        const n = vnoise(x * 0.16, y * 0.16 - ph * 1.4) - 0.5;
        const d = Math.abs(dx) + hNorm * 0.18 + n * 0.35;
        if (d < 1.0 && hNorm > -0.05 && hNorm < 1.05) {
          const heat = Math.max(0, Math.min(1, 1.08 - d * 0.78 - hNorm * 0.42));
          const i = y * N + x;
          fBuf[i] = pick(FIRE, heat, x, y, 0.32);
          fMask[i] = 1;
          touched.push(i);
        }
      }
    }
    // Crisp dark crimson outline around flame & paint over wand
    for (let k = 0; k < touched.length; k++) {
      const i = touched[k];
      out[i] = fBuf[i];
      for (const n of [i - 1, i + 1, i - N, i + N]) {
        if (!fMask[n] && n > N * 8 && n < N * (N - 8)) {
          if (!out[n]) out[n] = FIRE[0];
        }
      }
    }

    // 4. Rising glowing fire embers
    for (let e = 0; e < 4; e++) {
      const mt = ((t + e * 9) % 36) / 36;
      const ex = Math.round(gemX + 12 + Math.sin(mt * Math.PI * 2 + e * 1.9) * 14 + e * 2);
      const ey = Math.round(gemY - 14 - mt * 34);
      if (ex > 10 && ex < N - 10 && ey > 10 && ey < N - 10 && !out[ey * N + ex]) {
        const ec = mt < 0.4 ? FIRE[5] : mt < 0.75 ? FIRE[3] : FIRE[1];
        out[ey * N + ex] = ec;
        if (mt < 0.45) out[(ey + 1) * N + ex] = FIRE[2];
      }
    }

    // Tiny sparkle near ruby highlight
    if ((t % 18) < 7) {
      const r = [0, 2, 4, 5, 4, 2, 1][t % 18];
      const sx = gemX - 7, sy = gemY - 7;
      for (let i = -r; i <= r; i++) {
        out[sy * N + sx + i] = Math.abs(i) < 2 ? WHITE : GOLD[4];
        out[(sy + i) * N + sx] = Math.abs(i) < 2 ? WHITE : GOLD[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_flame_wand_hi;
},
function(){
const equip_ice_staff_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, amt = 0.35) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  const INK = col("#192a4c");
  const SILVER = ["#2d3f66", "#4b6594", "#7090bd", "#9cb8de", "#cadcf2", "#edf5ff", "#ffffff"].map(col);
  const ICE = ["#153c7d", "#2265b8", "#3596e8", "#5ec4ff", "#99e4ff", "#d4f7ff", "#ffffff"].map(col);
  const WHITE = col("#ffffff");

  const ox = 82, oy = 82;
  const ang = -Math.PI / 4;
  const cosA = Math.cos(ang), sinA = Math.sin(ang);
  const perpX = -sinA, perpY = cosA;

  function plot(s, w, c) {
    const x = Math.round(ox + s * cosA + w * perpX);
    const y = Math.round(oy + s * sinA + w * perpY);
    if (x < 9 || y < 9 || x >= N - 9 || y >= N - 9) return;
    const i = y * N + x;
    baseBuf[i] = c;
    baseMask[i] = 1;
  }

  // 1. Slender silver-blue ornamental staff shaft
  for (let s = -70; s <= 18; s += 0.35) {
    const isRing = (s > -54 && s < -49) || (s > -22 && s < -17) || (s > 10 && s < 17);
    const hw = isRing ? 6.5 : 3.8 + (s + 70) / 88 * 1.4;
    for (let w = -hw; w <= hw; w += 0.35) {
      const wn = w / hw;
      const z = Math.sqrt(Math.max(0.05, 1 - wn * wn));
      const twist = !isRing && Math.sin(s * 0.48 + w * 0.7) > 0.65 ? 0.14 : 0;
      const lum = 0.25 + 0.62 * z - 0.30 * wn + twist + (isRing ? 0.12 : 0);
      plot(s, w, pick(SILVER, lum, Math.round(s + 80), Math.round(w + 80), 0.3));
    }
  }
  // Sharp pointed crystal buttcap at bottom-left
  for (let s = -82; s <= -68; s += 0.35) {
    const t = (s + 82) / 14;
    const hw = t * 5.6;
    for (let w = -hw; w <= hw; w += 0.35) {
      plot(s, w, pick(SILVER, w < 0 ? 0.85 - t * 0.15 : 0.38 - (w / Math.max(1, hw)) * 0.2, s + 80, w + 80, 0.25));
    }
  }

  // 2. Sweeping crescent moon silver cradle holding floating crystal
  const crysS = 38;
  for (let a = -2.25; a <= 2.25; a += 0.015) {
    if (Math.abs(a) < 0.72) {
      // Lower neck of crescent attaches neatly to staff shaft
    }
    const r = 24;
    const s = crysS - Math.cos(a) * r;
    const w = Math.sin(a) * r;
    const taper = Math.max(1.2, 5.2 * (1 - Math.abs(a) / 2.45));
    for (let ds = -taper; ds <= taper; ds += 0.4) {
      for (let dw = -taper; dw <= taper; dw += 0.4) {
        if (ds * ds + dw * dw <= taper * taper) {
          const lum = 0.35 + 0.52 * (1 - Math.hypot(ds, dw) / taper) - (dw / taper) * 0.22 + (ds / taper) * 0.12;
          plot(s + ds, w + dw, pick(SILVER, lum, Math.round(s + ds + 80), Math.round(w + dw + 80), 0.3));
        }
      }
    }
  }
  // Ornamental icy frost barbs branching off outer sides of crescent
  for (const side of [-1, 1]) {
    for (let t = 0; t <= 1; t += 0.025) {
      const s = 18 + t * 9;
      const w = side * (16 + t * 14);
      const rad = 3.2 * (1 - t * 0.72);
      for (let ds = -rad; ds <= rad; ds += 0.45) {
        for (let dw = -rad; dw <= rad; dw += 0.45) {
          if (ds * ds + dw * dw <= rad * rad) plot(s + ds, w + dw, pick(SILVER, 0.78 - side * 0.22, s + 80, w + 80, 0.25));
        }
      }
    }
  }
  // Outline static staff
  const cp = new Uint8Array(baseMask);
  for (let y = 7; y < N - 7; y++) {
    for (let x = 7; x < N - 7; x++) {
      const i = y * N + x;
      if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) baseBuf[i] = INK;
    }
  }
  const sIdx = [], sVal = [];
  for (let i = 0; i < N * N; i++) if (baseBuf[i]) { sIdx.push(i); sVal.push(baseBuf[i]); }
  const S_IDX = Int32Array.from(sIdx);
  const S_VAL = Uint32Array.from(sVal);

  // ---- True 3D rotating hexagonal bipyramid ice crystal! ----
  const cX = ox + crysS * cosA + 1;
  const cY = oy + crysS * sinA - 1;
  const sides = 6;
  const R = 16.5;
  const H = 26.5;
  // Tilt slightly along staff diagonal axis
  const tilt = 0.56;
  const ct = Math.cos(tilt), st = Math.sin(tilt);

  function fillTri(buf, mask, p0, p1, p2, color) {
    const minY = Math.max(9, Math.floor(Math.min(p0[1], p1[1], p2[1])));
    const maxY = Math.min(N - 10, Math.ceil(Math.max(p0[1], p1[1], p2[1])));
    const minX = Math.max(9, Math.floor(Math.min(p0[0], p1[0], p2[0])));
    const maxX = Math.min(N - 10, Math.ceil(Math.max(p0[0], p1[0], p2[0])));
    const denom = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1]);
    if (Math.abs(denom) < 0.001) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const a = ((p1[1] - p2[1]) * (x - p2[0]) + (p2[0] - p1[0]) * (y - p2[1])) / denom;
        const b = ((p2[1] - p0[1]) * (x - p2[0]) + (p0[0] - p2[0]) * (y - p2[1])) / denom;
        const c = 1 - a - b;
        if (a >= -0.02 && b >= -0.02 && c >= -0.02) {
          const i = y * N + x;
          // Subtle inner crystalline edge glint
          const isEdge = a < 0.09 || b < 0.09 || c < 0.09;
          buf[i] = isEdge ? ICE[5] : color;
          mask[i] = 1;
        }
      }
    }
  }

  const cBuf = new Uint32Array(N * N);
  const cMask = new Uint8Array(N * N);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const floatOff = Math.sin(ph * 2) * 2.2;
    const curCX = cX + floatOff * cosA;
    const curCY = cY + floatOff * sinA;

    out.fill(0);
    cBuf.fill(0);
    cMask.fill(0);

    // 1. Static silver staff
    for (let k = 0; k < S_IDX.length; k++) out[S_IDX[k]] = S_VAL[k];

    // 2. Build 3D crystal vertices & project
    function proj(vx, vy, vz) {
      // Spin around crystal vertical axis (vy), then tilt around Z
      const rx = vx * Math.cos(ph) + vz * Math.sin(ph);
      const rz = -vx * Math.sin(ph) + vz * Math.cos(ph);
      const tx = rx * ct + vy * st;
      const ty = -rx * st + vy * ct;
      return [curCX + tx, curCY - ty, rz];
    }
    const topV = proj(0, H, 0);
    const botV = proj(0, -H * 0.85, 0);
    const ring = [];
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      ring.push(proj(Math.cos(a) * R, 2, Math.sin(a) * R));
    }

    const faces = [];
    for (let i = 0; i < sides; i++) {
      const pA = ring[i], pB = ring[(i + 1) % sides];
      // Upper pyramid facet
      faces.push([topV, pA, pB]);
      // Lower pyramid facet
      faces.push([botV, pB, pA]);
    }
    // Depth-sort & cull backfaces
    const drawn = [];
    for (const [p0, p1, p2] of faces) {
      const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
      const bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
      const nx = ay * bz - az * by;
      const ny = az * bx - ax * bz;
      const nz = ax * by - ay * bx;
      if (nz > 0) continue; // backface cull
      const nl = Math.hypot(nx, ny, nz) || 1;
      const unx = nx / nl, uny = ny / nl, unz = -nz / nl;
      const diff = Math.max(0, unx * -0.45 + uny * -0.55 + unz * 0.70);
      const spec = Math.pow(Math.max(0, unx * -0.3 + uny * -0.4 + unz * 0.85), 6);
      const zAvg = (p0[2] + p1[2] + p2[2]) / 3;
      drawn.push({ p0, p1, p2, zAvg, lum: 0.25 + diff * 0.56 + spec * 0.45 });
    }
    drawn.sort((a, b) => a.zAvg - b.zAvg);
    for (const f of drawn) {
      const cc = pick(ICE, f.lum, Math.round(f.p0[0]), Math.round(f.p0[1]), 0.15);
      fillTri(cBuf, cMask, f.p0, f.p1, f.p2, cc);
    }

    // Crisp outline around crystal & composite
    for (let y = Math.floor(curCY - 34); y <= Math.ceil(curCY + 34); y++) {
      if (y < 8 || y >= N - 8) continue;
      for (let x = Math.floor(curCX - 34); x <= Math.ceil(curCX + 34); x++) {
        if (x < 8 || x >= N - 8) continue;
        const i = y * N + x;
        if (cMask[i]) out[i] = cBuf[i];
        else if (cMask[i - 1] || cMask[i + 1] || cMask[i - N] || cMask[i + N]) out[i] = INK;
      }
    }

    // 3. Drifting frost motes & twinkling diamond dust
    for (let i = 0; i < 6; i++) {
      const a = ph + i * 1.047;
      const rr = 30 + Math.sin(ph * 3 + i * 1.7) * 5;
      const sx = Math.round(cX + Math.cos(a) * rr);
      const sy = Math.round(cY + Math.sin(a) * rr * 0.88 - ((t + i * 8) % 16) * 0.25);
      if (sx > 10 && sx < N - 10 && sy > 10 && sy < N - 10) {
        const sr = Math.max(0, Math.round(Math.sin(ph * 2 + i * 1.3) * 3.5));
        if (sr === 0) out[sy * N + sx] = ICE[5];
        else {
          for (let k = -sr; k <= sr; k++) {
            out[sy * N + sx + k] = Math.abs(k) <= 1 ? WHITE : ICE[4];
            out[(sy + k) * N + sx] = Math.abs(k) <= 1 ? WHITE : ICE[4];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_ice_staff_hi;
},
function(){
const equip_iron_kite_shield_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const faceMask = new Uint8Array(N * N); // 1=border, 2=blue, 3=cross, 4=gold

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    const r1 = b & 255, g1 = (b >> 8) & 255, b1 = (b >> 16) & 255;
    return (0xff000000 |
      (Math.max(0, Math.min(255, Math.round(b0 + (b1 - b0) * t))) << 16) |
      (Math.max(0, Math.min(255, Math.round(g0 + (g1 - g0) * t))) << 8) |
      Math.max(0, Math.min(255, Math.round(r0 + (r1 - r0) * t)))) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, amt = 0.36) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  const INK = col("#121a2e");
  const STEEL = ["#232c42", "#3a4763", "#586a8a", "#7e92b5", "#a7b9d6", "#d2def2", "#f5f9ff"].map(col);
  const BLUE = ["#0d1e4a", "#163578", "#224fa3", "#316fd1", "#4b92ed", "#7db8ff"].map(col);
  const WHITE_E = ["#6a7694", "#9aa6c2", "#c7d1e6", "#e6edf8", "#ffffff"].map(col);
  const GOLD = ["#4f2f12", "#87521d", "#c4802c", "#edb44a", "#ffdc78", "#fff5c2"].map(col);
  const WHITE = col("#ffffff");

  // Kite shield silhouette helper: returns normalized distance inside shield (<=0 inside, >0 outside)
  const cx = 82, topY = 20, botY = 144;
  function shieldHalfWidth(y) {
    if (y < topY || y > botY) return -1;
    const t = (y - topY) / (botY - topY);
    if (t < 0.08) return 44 + Math.sin(t / 0.08 * Math.PI * 0.5) * 9;
    if (t < 0.36) return 53 - (t - 0.08) * 10;
    const u = (t - 0.36) / 0.64;
    return Math.max(0, 50.2 * Math.pow(Math.max(0, 1 - u * u), 0.72));
  }
  // Slight upward crown curve on top edge
  function shieldTopEdge(x) {
    const u = (x - cx) / 53;
    return topY + u * u * 5.5;
  }

  // Paint shield with curved 3D bulge, steel bevel rim, blue enamel field, white cross & gold boss!
  for (let y = topY; y <= botY; y++) {
    const hw = shieldHalfWidth(y);
    if (hw < 0) continue;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const te = shieldTopEdge(x);
      if (y < te) continue;
      const distSide = hw - Math.abs(x - cx);
      const distTop = y - te;
      const dEdge = Math.min(distSide, distTop);
      const i = y * N + x;

      // Convex 3D shield surface normal
      const u = (x - cx) / 54;
      const v = (y - 74) / 70;
      const z = Math.sqrt(Math.max(0.1, 1 - u * u * 0.65 - v * v * 0.35));
      const diff = Math.max(0, u * -0.45 + v * -0.35 + z * 0.82);
      const noise = (vnoise(x * 0.25, y * 0.25) - 0.5) * 0.08 + (hash(x, y) - 0.5) * 0.06;

      if (dEdge < 9.5) {
        // Thick beveled forged steel rim
        const bevel = dEdge < 3.2 ? (u < 0 ? 0.26 : -0.10) : dEdge > 7.5 ? -0.22 : 0.08;
        baseBuf[i] = pick(STEEL, 0.22 + diff * 0.56 + bevel + noise, x, y, 0.35);
        faceMask[i] = 1;
      } else if (dEdge < 11.2) {
        // Thin dark recessed groove + gold pinstripe separator
        baseBuf[i] = GOLD[2];
        faceMask[i] = 4;
      } else {
        // Inner heraldic field: crisp white cross over royal blue enamel
        const onVert = Math.abs(x - cx) < 9.5;
        const onHorz = Math.abs(y - 65) < 9.5;
        const onCross = onVert || onHorz;
        const onCrossTrim = (Math.abs(x - cx) >= 9.5 && Math.abs(x - cx) < 11.5) || (Math.abs(y - 65) >= 9.5 && Math.abs(y - 65) < 11.5);
        if (onCross) {
          const ridge = Math.min(Math.abs(x - cx), Math.abs(y - 65)) < 1.8 ? 0.14 : 0;
          baseBuf[i] = pick(WHITE_E, 0.32 + diff * 0.54 + ridge + noise * 0.5, x, y, 0.28);
          faceMask[i] = 3;
        } else if (onCrossTrim) {
          baseBuf[i] = pick(GOLD, 0.35 + diff * 0.52, x, y, 0.22);
          faceMask[i] = 4;
        } else {
          // Subtle battle wear scratch across blue enamel
          const scratch = Math.abs((x - 56) * 0.55 - (y - 96)) < 0.7 && x > 50 && x < 68;
          const lum = 0.20 + diff * 0.62 + noise + (scratch ? 0.22 : 0);
          baseBuf[i] = pick(BLUE, lum, x, y, 0.4);
          faceMask[i] = 2;
        }
      }
    }
  }

  // Ornate central gold cross boss / diamond stud
  for (let dy = -9; dy <= 9; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const m = Math.abs(dx) + Math.abs(dy);
      if (m <= 9) {
        const i = (65 + dy) * N + (cx + dx);
        const lum = 0.30 + (1 - m / 10) * 0.55 - dx * 0.03 - dy * 0.04;
        baseBuf[i] = pick(GOLD, lum, cx + dx, 65 + dy, 0.2);
        faceMask[i] = 4;
      }
    }
  }
  baseBuf[63 * N + cx - 2] = WHITE;

  // Steel rivets ringing the beveled rim
  const rivets = [
    [35, 32], [58, 26], [82, 24], [106, 26], [129, 32],
    [33, 52], [131, 52], [35, 74], [129, 74],
    [40, 96], [124, 96], [51, 115], [113, 115], [66, 130], [98, 130], [82, 139]
  ];
  for (const [rx, ry] of rivets) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) {
          const i = (ry + dy) * N + (rx + dx);
          if (dx < 0 && dy < 0) baseBuf[i] = WHITE;
          else if (dx > 0 || dy > 0) baseBuf[i] = STEEL[0];
          else baseBuf[i] = STEEL[4];
        }
      }
    }
  }

  // Crisp 1px outer outline
  const cp = new Uint8Array(faceMask);
  for (let y = 12; y < N - 12; y++) {
    for (let x = 12; x < N - 12; x++) {
      const i = y * N + x;
      if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) baseBuf[i] = INK;
    }
  }
  // Pre-store shield pixels for fast diagonal specular sweep
  const pxIdx = [], pxVal = [], pxTag = [];
  for (let i = 0; i < N * N; i++) {
    if (baseBuf[i]) { pxIdx.push(i); pxVal.push(baseBuf[i]); pxTag.push(faceMask[i]); }
  }
  const P_IDX = Int32Array.from(pxIdx);
  const P_VAL = Uint32Array.from(pxVal);
  const P_TAG = Uint8Array.from(pxTag);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const sweep = (t / 36) * 230 - 30;
    const bob = Math.round(Math.sin((t / 36) * Math.PI * 2) * 2);

    out.fill(0);
    for (let k = 0; k < P_IDX.length; k++) {
      const i = P_IDX[k];
      const x = i % N;
      const y = ((i / N) | 0) + bob;
      let c = P_VAL[k];
      const tag = P_TAG[k];
      if (tag) {
        const d = Math.abs((x - 30) * 0.8 + ((y - bob) - 20) * 0.7 - sweep);
        if (d < 4.5) {
          c = tag === 1 ? WHITE : mix(c, WHITE, tag === 3 ? 0.85 : 0.58);
        } else if (d < 9.5) {
          c = mix(c, STEEL[6], 0.28);
        }
      }
      out[y * N + x] = c;
    }

    // Glinting sparkle on gold boss when highlight crosses center
    if (t >= 13 && t <= 20) {
      const r = [1, 3, 5, 6, 5, 3, 2, 1][t - 13];
      const sy = 65 + bob;
      for (let d = -r; d <= r; d++) {
        out[sy * N + cx + d] = Math.abs(d) < 2 ? WHITE : GOLD[5];
        out[(sy + d) * N + cx] = Math.abs(d) < 2 ? WHITE : GOLD[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_iron_kite_shield_hi;
},
function(){
const equip_battle_hammer_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N); // 1=wood/other, 2=steel head

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    const r1 = b & 255, g1 = (b >> 8) & 255, b1 = (b >> 16) & 255;
    return (0xff000000 |
      (Math.max(0, Math.min(255, Math.round(b0 + (b1 - b0) * t))) << 16) |
      (Math.max(0, Math.min(255, Math.round(g0 + (g1 - g0) * t))) << 8) |
      Math.max(0, Math.min(255, Math.round(r0 + (r1 - r0) * t)))) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, amt = 0.4) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  const INK = col("#191b29");
  const STEEL = ["#1c202e", "#2f364b", "#48526e", "#667494", "#8998b8", "#b5c2db", "#e2ebf7", "#ffffff"].map(col);
  const WOOD = ["#2b1810", "#4d2c1c", "#73442a", "#9c623d", "#c28457", "#dfa779"].map(col);
  const LEATHER = ["#1e1416", "#362222", "#523532", "#734d44"].map(col);
  const BRASS = ["#523414", "#8c5b22", "#c48a35", "#ebc259", "#fff0a8"].map(col);
  const WHITE = col("#ffffff");

  // Diagonal orientation: pommel bottom-left -> massive block head top-right
  const ox = 82, oy = 82;
  const ang = -Math.PI / 4;
  const cosA = Math.cos(ang), sinA = Math.sin(ang);
  const perpX = -sinA, perpY = cosA;

  function plot(s, w, c, tag = 1) {
    const x = Math.round(ox + s * cosA + w * perpX);
    const y = Math.round(oy + s * sinA + w * perpY);
    if (x < 9 || y < 9 || x >= N - 9 || y >= N - 9) return;
    const i = y * N + x;
    baseBuf[i] = c;
    baseMask[i] = tag;
  }

  // 1. Sturdy oak shaft with wood grain, leather grip wraps & iron reinforcing bands
  for (let s = -62; s <= 62; s += 0.35) {
    const isBand = (s > -14 && s < -9) || (s > 12 && s < 17) || (s > 48 && s < 53);
    const isGrip = s > -50 && s < -18;
    const hw = isBand ? 6.6 : s > 52 ? 5.0 : 5.4;
    for (let w = -hw; w <= hw; w += 0.35) {
      const wn = w / hw;
      const z = Math.sqrt(Math.max(0.05, 1 - wn * wn));
      if (isBand) {
        plot(s, w, pick(STEEL, 0.22 + 0.62 * z - 0.3 * wn, Math.round(s + 80), Math.round(w + 80), 0.3), 2);
      } else if (isGrip) {
        const cross = Math.abs(Math.sin((s + w * 0.85) * 0.52)) < 0.22 ? -0.18 : 0.06;
        plot(s, w, pick(LEATHER, 0.22 + 0.52 * z - 0.26 * wn + cross, Math.round(s + 80), Math.round(w + 80), 0.35), 1);
      } else {
        const grain = Math.sin(w * 2.2 + vnoise(s * 0.14, w * 0.5) * 3.8) * 0.14;
        plot(s, w, pick(WOOD, 0.20 + 0.54 * z - 0.28 * wn + grain, Math.round(s + 80), Math.round(w + 80), 0.4), 1);
      }
    }
  }
  // Heavy steel pommel sphere cap
  for (let s = -74; s <= -57; s += 0.35) {
    for (let w = -11; w <= 11; w += 0.35) {
      const d = Math.hypot((s + 65) / 8.5, w / 9.2);
      if (d <= 1.0) {
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        plot(s, w, pick(STEEL, 0.22 + 0.64 * z - 0.3 * (w / 9), Math.round(s + 80), Math.round(w + 80), 0.32), 2);
      }
    }
  }

  // 2. Massive beveled rectangular forged steel hammer head (s=18..48, w=-36..36)
  for (let s = 17; s <= 49; s += 0.32) {
    const hs = (s - 33) / 16; // -1..1 along shaft axis
    for (let w = -37; w <= 37; w += 0.32) {
      const hw = w / 37; // -1..1 along impact axis
      // Slight chamfered octagonal waist silhouette (flares out toward impact faces!)
      const waist = Math.abs(hw) < 0.28 ? 0.88 + Math.abs(hw) * 0.42 : 1.0;
      if (Math.abs(hs) > waist) continue;
      // Chamfer very outer corners of striking faces
      if (Math.abs(hs) + Math.abs(hw) > 1.82) continue;
      const onBevel = Math.abs(hs) > waist - 0.16 || Math.abs(hw) > 0.86;
      const centerBand = Math.abs(hw) < 0.24;
      const px = Math.round(ox + s * cosA + w * perpX);
      const py = Math.round(oy + s * sinA + w * perpY);
      const dings = (vnoise(s * 0.55, w * 0.55) - 0.5) * 0.16 + (hash(px, py) - 0.5) * 0.12;
      let lum = 0.48 - hw * 0.18 + hs * 0.22 + dings;
      if (onBevel) {
        if (hs > waist - 0.16 || hw < -0.86) lum += 0.24;
        else lum -= 0.18;
      }
      if (centerBand) {
        // Ornate brass-rimmed center socket collar
        if (Math.abs(hw) > 0.19) {
          plot(s, w, pick(BRASS, 0.56 + hs * 0.26, px, py, 0.25), 1);
          continue;
        }
        lum = 0.40 + hs * 0.28 + dings * 0.6;
      }
      // Battle impact dents near striking faces
      if (Math.abs(hw) > 0.62 && hash(Math.round(s * 0.7), Math.round(w * 0.7)) > 0.90) lum -= 0.28;
      plot(s, w, pick(STEEL, lum, px, py, 0.36), 2);
    }
  }
  // Iron spike/cap protruding through top of hammer head
  for (let s = 48; s <= 57; s += 0.35) {
    const t = (s - 48) / 9;
    const hw = 7.2 * (1 - t * 0.55);
    for (let w = -hw; w <= hw; w += 0.35) {
      plot(s, w, pick(STEEL, w < 0 ? 0.80 - t * 0.12 : 0.42 - t * 0.15, Math.round(s + 80), Math.round(w + 80), 0.3), 2);
    }
  }
  // Brass rivets on hammer head flanks
  for (const [rs, rw] of [[24, -22], [42, -22], [24, 22], [42, 22]]) {
    for (let ds = -2; ds <= 2; ds += 0.45) {
      for (let dw = -2; dw <= 2; dw += 0.45) {
        if (ds * ds + dw * dw <= 4) plot(rs + ds, rw + dw, pick(BRASS, 0.65 - dw * 0.12 + ds * 0.1, rs, rw, 0.2), 1);
      }
    }
  }

  // Crisp outline
  const cp = new Uint8Array(baseMask);
  for (let y = 7; y < N - 7; y++) {
    for (let x = 7; x < N - 7; x++) {
      const i = y * N + x;
      if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) baseBuf[i] = INK;
    }
  }
  const pxIdx = [], pxVal = [], pxTag = [];
  for (let i = 0; i < N * N; i++) {
    if (baseBuf[i]) { pxIdx.push(i); pxVal.push(baseBuf[i]); pxTag.push(baseMask[i]); }
  }
  const P_IDX = Int32Array.from(pxIdx);
  const P_VAL = Uint32Array.from(pxVal);
  const P_TAG = Uint8Array.from(pxTag);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.2);
    const sweep = (t / 32) * 140 - 30;

    out.fill(0);
    for (let k = 0; k < P_IDX.length; k++) {
      const i = P_IDX[k];
      const x = i % N;
      const y0 = (i / N) | 0;
      const y = y0 + bob;
      let c = P_VAL[k];
      if (P_TAG[k] === 2) {
        const d = Math.abs((x - 70) * 0.8 + (y0 - 25) * 0.65 - sweep);
        if (d < 3.0) c = WHITE;
        else if (d < 6.0) c = mix(c, STEEL[6], 0.5);
      }
      out[y * N + x] = c;
    }

    // Crisp star glint on upper-left beveled hammer corner
    if (t >= 8 && t <= 16) {
      const r = [1, 3, 5, 7, 6, 4, 3, 2, 1][t - 8];
      const sx = Math.round(ox + 45 * cosA - 31 * perpX);
      const sy = Math.round(oy + 45 * sinA - 31 * perpY) + bob;
      for (let d = -r; d <= r; d++) {
        out[sy * N + sx + d] = Math.abs(d) < 2 ? WHITE : STEEL[5];
        out[(sy + d) * N + sx] = Math.abs(d) < 2 ? WHITE : STEEL[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_battle_hammer_hi;
},
function(){
const equip_crossbow_wood_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, amt = 0.4) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  const INK = col("#241510");
  const WOOD = ["#381d12", "#5c301a", "#854a27", "#b06a38", "#d48d52", "#eab478"].map(col);
  const STEEL = ["#212838", "#38445c", "#566785", "#7c91b2", "#a9bddb", "#dbe6f5", "#ffffff"].map(col);
  const BRASS = ["#523310", "#8c5b1e", "#c78d30", "#f0c659", "#fff2ab"].map(col);
  const FLETCH = ["#4c0e18", "#851b26", "#bf2c33", "#e8504a", "#ff8470"].map(col);
  const STRING = col("#ebe2c9");
  const STRING_D = col("#91846b");
  const WHITE = col("#ffffff");

  const ox = 82, oy = 84;
  const ang = -Math.PI / 4;
  const cosA = Math.cos(ang), sinA = Math.sin(ang);
  const perpX = -sinA, perpY = cosA;

  function plot(s, w, c, tag = 1) {
    const x = Math.round(ox + s * cosA + w * perpX);
    const y = Math.round(oy + s * sinA + w * perpY);
    if (x < 9 || y < 9 || x >= N - 9 || y >= N - 9) return;
    const i = y * N + x;
    baseBuf[i] = c;
    baseMask[i] = tag;
  }

  // 1. Wide curved forged steel bow prod / limb (scaled boldly to ~81% occ!)
  for (let w = -64; w <= 64; w += 0.30) {
    const wn = w / 64;
    const curveS = 43 - wn * wn * 32;
    const halfT = 6.5 - Math.abs(wn) * 3.0;
    for (let ds = -halfT; ds <= halfT; ds += 0.30) {
      const s = curveS + ds;
      if (Math.abs(wn) > 0.90) {
        plot(s, w, pick(BRASS, 0.56 + (ds / halfT) * 0.25 - wn * 0.2, Math.round(s + 80), Math.round(w + 80), 0.25));
      } else {
        const lum = 0.45 + (ds / halfT) * 0.32 - wn * 0.16 + (vnoise(w * 0.22, ds * 0.55) - 0.5) * 0.1;
        plot(s, w, pick(STEEL, lum, Math.round(s + 80), Math.round(w + 80), 0.32));
      }
    }
  }

  // 2. Heavy carved walnut wooden stock (-78 .. 54)
  for (let s = -78; s <= 54; s += 0.30) {
    const hw = s < -34 ? 7.6 + ((-34 - s) / 44) * 5.2 : s > 27 ? 8.8 - (s - 27) * 0.14 : 7.8;
    for (let w = -hw; w <= hw; w += 0.30) {
      const wn = w / hw;
      const z = Math.sqrt(Math.max(0.05, 1 - wn * wn));
      const grain = Math.sin(w * 1.7 + vnoise(s * 0.11, w * 0.42) * 4.0) * 0.15;
      const groove = s > -19 && s < 48 && Math.abs(w) < 2.1;
      const isCollar = (s > 30 && s < 37) || (s > -22 && s < -16);
      if (isCollar) {
        plot(s, w, pick(BRASS, 0.28 + 0.6 * z - 0.28 * wn, s + 80, w + 80, 0.25));
      } else {
        const lum = groove ? 0.14 : 0.22 + 0.52 * z - 0.28 * wn + grain;
        plot(s, w, pick(WOOD, lum, Math.round(s + 80), Math.round(w + 80), 0.38));
      }
    }
  }
  // Curved front iron stirrup loop at nose
  for (let a = -1.32; a <= 1.32; a += 0.02) {
    const s = 54 + Math.cos(a) * 12;
    const w = Math.sin(a) * 12;
    for (let ds = -2.1; ds <= 2.1; ds += 0.45) {
      for (let dw = -2.1; dw <= 2.1; dw += 0.45) {
        if (ds * ds + dw * dw <= 4.4) plot(s + ds, w + dw, pick(STEEL, 0.56 - dw * 0.14 + ds * 0.09, s + 80, w + 80, 0.25));
      }
    }
  }
  // Curved iron trigger lever on underside of stock
  for (let t = 0; t <= 1; t += 0.02) {
    const s = -26 - t * 24;
    const w = 8 + Math.sin(t * Math.PI * 0.9) * 9;
    for (let ds = -2; ds <= 2; ds += 0.45) for (let dw = -2; dw <= 2; dw += 0.45) {
      if (ds * ds + dw * dw <= 3.6) plot(s + ds, w + dw, pick(STEEL, 0.45 - dw * 0.15, s + 80, w + 80, 0.25));
    }
  }
  // Buttstock steel cap & iron rivets
  for (let s = -82; s <= -76; s += 0.32) {
    for (let w = -12.8; w <= 12.8; w += 0.32) {
      plot(s, w, pick(STEEL, 0.56 - (w / 13) * 0.3, s + 80, w + 80, 0.3));
    }
  }
  // Steel latch nut holding bowstring at s=-17
  for (let ds = -3.6; ds <= 3.6; ds += 0.38) {
    for (let dw = -4.8; dw <= 4.8; dw += 0.38) {
      plot(-17 + ds, dw, pick(STEEL, 0.74 - dw * 0.09, ds + 20, dw + 20, 0.2));
    }
  }

  // 3. Loaded wooden bolt arrow (-19 .. 74)
  for (let s = -19; s <= 56; s += 0.32) {
    for (let w = -2.0; w <= 2.0; w += 0.32) {
      plot(s, w, pick(WOOD, 0.76 - w * 0.18, s + 80, w + 80, 0.2));
    }
  }
  for (const side of [-1, 1]) {
    for (let s = -18; s <= -2; s += 0.32) {
      const t = (s + 18) / 16;
      const fw = side * (2.0 + (1 - t) * 7.8);
      const minW = Math.min(side * 2.0, fw), maxW = Math.max(side * 2.0, fw);
      for (let w = minW; w <= maxW; w += 0.35) {
        plot(s, w, pick(FLETCH, 0.56 - side * 0.14 + (Math.round(s) % 3 === 0 ? -0.14 : 0.08), s + 80, w + 80, 0.3));
      }
    }
  }
  // Sharp gleaming triangular steel broadhead tip
  for (let s = 54; s <= 75; s += 0.30) {
    const t = (s - 54) / 21;
    const hw = t < 0.2 ? 4.2 + t * 24 : 9.0 * (1 - (t - 0.2) / 0.8);
    for (let w = -hw; w <= hw; w += 0.30) {
      plot(s, w, pick(STEEL, w < 0 ? 0.88 - t * 0.12 : 0.45 - (w / Math.max(1, hw)) * 0.2, s + 80, w + 80, 0.25), 2);
    }
  }

  // Crisp outer outline
  const cp = new Uint8Array(baseMask);
  for (let y = 7; y < N - 7; y++) {
    for (let x = 7; x < N - 7; x++) {
      const i = y * N + x;
      if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) baseBuf[i] = INK;
    }
  }
  const pxIdx = [], pxVal = [];
  for (let i = 0; i < N * N; i++) if (baseBuf[i]) { pxIdx.push(i); pxVal.push(baseBuf[i]); }
  const P_IDX = Int32Array.from(pxIdx);
  const P_VAL = Uint32Array.from(pxVal);

  function drawStr(x0, y0, x1, y1) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n);
      const py = Math.round(y0 + (y1 - y0) * i / n);
      if (px >= 8 && py >= 8 && px < N - 8 && py < N - 8) {
        out[py * N + px] = STRING;
        out[(py + 1) * N + px] = STRING_D;
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.5);
    const vib = Math.sin(ph * 4) * 1.2;

    out.fill(0);
    for (let k = 0; k < P_IDX.length; k++) {
      const i = P_IDX[k];
      out[(((i / N) | 0) + bob) * N + (i % N)] = P_VAL[k];
    }

    const tipLS = 11, tipLW = -62;
    const tipRS = 11, tipRW = 62;
    const nutS = -17 + vib;
    const lx = ox + tipLS * cosA + tipLW * perpX, ly = oy + tipLS * sinA + tipLW * perpY + bob;
    const rx = ox + tipRS * cosA + tipRW * perpX, ry = oy + tipRS * sinA + tipRW * perpY + bob;
    const nx = ox + nutS * cosA, ny = oy + nutS * sinA + bob;
    drawStr(lx, ly, nx, ny);
    drawStr(rx, ry, nx, ny);

    if (t >= 7 && t <= 15) {
      const r = [1, 3, 5, 7, 6, 4, 3, 2, 1][t - 7];
      const sx = Math.round(ox + 72 * cosA);
      const sy = Math.round(oy + 72 * sinA) + bob;
      for (let d = -r; d <= r; d++) {
        out[sy * N + sx + d] = Math.abs(d) < 2 ? WHITE : STEEL[5];
        out[(sy + d) * N + sx] = Math.abs(d) < 2 ? WHITE : STEEL[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_crossbow_wood_hi;
}
]);
