window.pixelBatch("6661-hi",[
function(){
const herbal_mortar_pestle_hi = (() => {
  // 薬草をすり潰す白い乳鉢　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.45) {
    const i = clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1);
    return r[i];
  }

  // Porcelain cool-blue shadow to warm cream specular
  const porc = ramp(
    "#3a4562", "#516180", "#6e81a0", "#8da0bd",
    "#adbdd3", "#c8d5e5", "#dee6f0", "#eef2f8", "#fafcfe", "#ffffff"
  );
  const rimIn = ramp("#2f3b58", "#485878", "#677a9b", "#8a9db9", "#b2c1d6", "#d8e2ee");
  const herbs = ramp(
    "#13381c", "#1b5426", "#277331", "#389238",
    "#4fb03f", "#6ecc47", "#95e05b", "#bef07c", "#e4fcae"
  );
  const herbLine = col("#102c18");
  const outD = col("#21293d"), outM = col("#3c4b69"), outL = col("#637696");
  const accentMint = ramp("#2d7f6e", "#5ab89a", "#9ce0bd", "#e2fff0");
  const sparkGold = ramp("#8ed65e", "#c9f584", "#f3ffbd", "#ffffff");
  const botGlaze = col("#7a95ba");

  const cx = 80, rimY = 74, rimRx = 52, rimRy = 14.5;
  const bowlBotY = 132, footBotY = 145;

  function bowlHalfW(y) {
    if (y < rimY) return 0;
    if (y <= 82) return 52 - (y - rimY) * 0.25;
    if (y <= 122) {
      const t = (y - 82) / 40;
      return 50 * Math.pow(Math.max(0.01, 1 - t * t * 0.56), 0.72);
    }
    if (y <= 132) {
      const t = (y - 122) / 10;
      return 31.8 - t * 6.5;
    }
    if (y <= footBotY) {
      const t = (y - 132) / 13;
      return 25.3 + Math.sin(t * Math.PI * 0.65) * 8.5 + t * 2.5;
    }
    return 0;
  }

  // Pre-bake back rim and bowl outer shell
  const backBuf = new Uint32Array(S * S);
  const backOcc = new Uint8Array(S * S);
  const frontBuf = new Uint32Array(S * S);
  const frontOcc = new Uint8Array(S * S);

  // Back inner wall + rear rim lip
  for (let y = 55; y <= 92; y++) {
    for (let x = 22; x <= 140; x++) {
      const u = (x - cx) / rimRx, v = (y - rimY) / rimRy;
      const d = u * u + v * v;
      // Spout bump on upper left rear
      const sp = x < 44 && y >= 62 && y <= 81 ? Math.max(0, 1 - Math.hypot((x - 27) / 13, (y - 72) / 9)) : 0;
      if (d <= 1.0 || sp > 0.22) {
        const i = y * S + x;
        const inner = Math.hypot((x - cx) / (rimRx - 8.5), (y - rimY - 1.5) / (rimRy - 4.8));
        if (inner <= 1.0 && y > rimY - 10) {
          const depth = clamp((y - (rimY - 10)) / 24, 0, 1);
          const shade = 0.22 + depth * 0.35 + (-u) * 0.16;
          backBuf[i] = pick(rimIn, shade, x, y, 0.45);
          backOcc[i] = 1;
        } else if (v <= 0.18 || sp > 0.22) {
          const shade = 0.72 + (-u) * 0.18 - Math.abs(v + 0.75) * 0.16 + sp * 0.08;
          backBuf[i] = pick(porc, shade, x, y, 0.35);
          backOcc[i] = 1;
        }
      }
    }
  }

  // Front porcelain bowl body, pouring spout, and flared ring foot
  for (let y = 70; y <= footBotY + 3; y++) {
    const hw = bowlHalfW(y);
    if (hw <= 0) continue;
    for (let x = 18; x <= 142; x++) {
      const nxRaw = (x - cx) / hw;
      // Left pouring spout flare near top rim
      let spShift = 0;
      let spDepth = 0;
      if (y >= 70 && y <= 92 && x < cx - 22) {
        const sy = (y - 78) / 11;
        if (Math.abs(sy) < 1) {
          spDepth = Math.cos(sy * Math.PI * 0.5);
          spShift = spDepth * 10;
        }
      }
      const leftEdge = cx - hw - spShift;
      const rightEdge = cx + hw;
      if (x < leftEdge || x > rightEdge) continue;

      // Elliptical front bottom curves
      const u = clamp((x - cx) / (hw + (x < cx ? spShift : 0)), -1, 1);
      const yCurve = y <= rimY + 14 ? rimY + Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / (rimRx + spShift), 2))) * rimRy : -999;
      if (y < rimY + 13 && y < yCurve - 5.5) continue;

      // Bottom edge arc of foot
      const footArc = Math.sqrt(Math.max(0, 1 - u * u)) * 5.2;
      if (y > 139 + footArc) continue;

      const idx = y * S + x;
      const grain = (vn(x * 0.14, y * 0.14) - 0.5) * 0.04;
      // Top bevel lip of front rim
      if (y < yCurve + 0.6 && y >= yCurve - 5.8) {
        const lipT = (y - (yCurve - 5.8)) / 6.4;
        let l = 0.78 + Math.sin(lipT * Math.PI) * 0.22 - u * 0.14;
        if (spDepth > 0.3 && lipT < 0.55) l += 0.08;
        frontBuf[idx] = pick(porc, l + grain, x, y, 0.35);
        frontOcc[idx] = 1;
        continue;
      }

      // Outer curved glazed body
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      let slopeY = 0;
      if (y <= 122) slopeY = (y - 90) / 52;
      else if (y <= 132) slopeY = 0.55;
      else slopeY = (y - 137) / 14;

      // Classic studio top-left key light + warm bounce from herbs/table
      let lum = 0.18 + Math.max(0, -0.58 * u - 0.38 * slopeY + 0.76 * nz) * 0.86;
      // Broad glossy left-front ceramic specular band
      const spec = Math.exp(-Math.pow((u + 0.44) / 0.16, 2) - Math.pow((y - 99) / 15, 2));
      lum += spec * 0.34;
      // Soft secondary rim reflection on far right shadow side
      if (u > 0.68 && y > 88 && y < 126) lum += 0.14 * (u - 0.68) / 0.32;
      // Deep crease right beneath flared rim lip
      if (y >= yCurve && y <= yCurve + 6) {
        lum -= (1 - (y - yCurve) / 6) * 0.26;
      }
      // Neck waist shadow band right above flared foot
      if (y >= 122 && y <= 134) {
        const neck = Math.sin(((y - 122) / 12) * Math.PI);
        lum -= neck * 0.24;
      }
      // Foot bevel catchlight
      if (y >= 135 && y <= 140) lum += 0.12;
      if (y >= 139 + footArc - 2.5) lum -= 0.18;
      // Tiny herb-stain bounce tint near bottom curve
      if (spDepth > 0.25 && u < -0.55) lum += 0.08 * spDepth;

      // Delicate apothecary cobalt band & fine horizontal rim line on body
      let c = pick(porc, lum + grain, x, y, 0.42);
      const bandY = 109 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.2;
      if (Math.abs(y - bandY) < 1.2 && Math.abs(u) < 0.88) {
        c = pick(accentMint, 0.22 + lum * 0.62, x, y, 0.35);
      } else if (Math.abs(y - (bandY - 4)) < 0.75 && Math.abs(u) < 0.82 && Math.floor((u + 1) * 14) % 2 === 0) {
        c = botGlaze;
      }
      // Subtle speckled artisan glaze dots
      if (h2(x * 3, y * 3) > 0.992 && lum > 0.35 && lum < 0.85) c = porc[4];
      frontBuf[idx] = c;
      frontOcc[idx] = 1;
    }
  }

  // Paint delicate crushed-herb splatter flecks on front belly
  const specks = [
    [62, 101], [67, 105], [75, 103], [88, 106], [96, 102], [71, 98], [84, 99], [58, 96]
  ];
  for (const [sx, sy] of specks) {
    if (frontOcc[sy * S + sx]) {
      frontBuf[sy * S + sx] = herbs[4];
      if (frontOcc[sy * S + sx + 1]) frontBuf[sy * S + sx + 1] = herbs[2];
    }
  }

  // Helper to stamp a shaded leaf into work buffer
  function drawLeaf(buf, occ, bx, by, ang, len, wid, shadeBias) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const maxR = Math.ceil(len + wid + 2);
    for (let dy = -maxR; dy <= maxR; dy++) {
      for (let dx = -maxR; dx <= maxR; dx++) {
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const t = lx / len;
        if (t < 0 || t > 1) continue;
        const edge = Math.sin(t * Math.PI) * wid * (1 + 0.14 * Math.sin(t * 22));
        if (Math.abs(ly) > edge) continue;
        const sx = Math.round(bx + dx), sy = Math.round(by + dy);
        if (sx < 4 || sy < 4 || sx >= S - 4 || sy >= S - 4) continue;
        const idx = sy * S + sx;
        const midrib = Math.abs(ly) < 0.75;
        const norm = (ly / (edge || 1));
        let v = 0.42 + (1 - Math.abs(norm)) * 0.25 + (t * 0.24) - norm * 0.18 + shadeBias;
        if (midrib && t > 0.1 && t < 0.85) v += 0.22;
        if (Math.abs(ly) > edge - 1.0 && (dx + dy) > 0) buf[idx] = herbLine;
        else buf[idx] = pick(herbs, v + (vn(sx * 0.3, sy * 0.3) - 0.5) * 0.16, sx, sy, 0.45);
        occ[idx] = 1;
      }
    }
  }

  // Pre-bake base herb mound (slightly moves under pestle per frame)
  const herbBuf = new Uint32Array(S * S);
  const herbOcc = new Uint8Array(S * S);
  for (let y = 52; y <= 84; y++) {
    for (let x = 35; x <= 125; x++) {
      const u = (x - cx) / 42, v = (y - 68) / 14;
      const bump = vn(x * 0.13, y * 0.17) * 0.42 + vn(x * 0.28, y * 0.28) * 0.18;
      const d = u * u * 1.05 + v * v;
      if (d <= 0.78 + bump * 0.58) {
        const i = y * S + x;
        const hShade = 0.26 + (1 - d) * 0.42 + (70 - y) * 0.015 + (bump - 0.26) * 0.85;
        herbBuf[i] = pick(herbs, hShade, x, y, 0.5);
        herbOcc[i] = 1;
      }
    }
  }
  drawLeaf(herbBuf, herbOcc, 48, 69, -2.65, 22, 7.5, -0.04);
  drawLeaf(herbBuf, herbOcc, 61, 64, -2.15, 21, 7.2, 0.06);
  drawLeaf(herbBuf, herbOcc, 76, 65, -1.78, 19, 6.8, 0.12);
  drawLeaf(herbBuf, herbOcc, 92, 66, -1.05, 19, 6.8, 0.06);
  drawLeaf(herbBuf, herbOcc, 108, 67, -0.52, 23, 7.5, 0.02);
  drawLeaf(herbBuf, herbOcc, 117, 68, -0.25, 18, 6.2, -0.10);
  drawLeaf(herbBuf, herbOcc, 68, 71, -0.65, 18, 6.0, 0.10);
  drawLeaf(herbBuf, herbOcc, 89, 71, -2.4, 17, 5.8, -0.06);

  // Pestle capsule rasterizer (drawn per frame)
  function drawPestle(buf, occ, bx, by, tx, ty) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const px = -uy, py = ux;
    const x0 = Math.max(4, Math.floor(Math.min(bx, tx) - 18));
    const x1 = Math.min(S - 5, Math.ceil(Math.max(bx, tx) + 18));
    const y0 = Math.max(4, Math.floor(Math.min(by, ty) - 18));
    const y1 = Math.min(S - 5, Math.ceil(Math.max(by, ty) + 18));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const vx = x - bx, vy = y - by;
        const proj = vx * ux + vy * uy;
        const perp = vx * px + vy * py;
        const t = clamp(proj / len, 0, 1);
        // Tapered pestle: plump grinding bulb in bowl, slim waist, rounded grip top
        const rad = 11.2 - t * 2.2 + Math.sin(t * Math.PI) * 1.4 + (t > 0.7 ? Math.sin((t - 0.7) / 0.3 * Math.PI) * 1.8 : 0);
        let d;
        if (proj < 0) d = Math.hypot(proj, perp) - 11.2;
        else if (proj > len) d = Math.hypot(proj - len, perp) - 9.0;
        else d = Math.abs(perp) - rad;
        if (d > 0) continue;

        const rEff = proj < 0 ? 11.2 : proj > len ? 9.0 : rad;
        const side = clamp(perp / rEff, -1, 1);
        const nz = Math.sqrt(Math.max(0, 1 - side * side));
        const endCap = proj > len ? (proj - len) / 9.0 : 0;
        // Key light from upper-left
        let lum = 0.24 + Math.max(0, -side * 0.72 + nz * 0.68 - endCap * 0.15) * 0.76;
        // Glossy specular strip along pestle shaft
        if (side > -0.68 && side < -0.22 && t > 0.08 && t < 0.94) lum += 0.22;
        // Slight herbal green tint stained near bottom grinding tip
        const idx = y * S + x;
        if (t < 0.18 && (proj < 2 || d > -3.5) && vn(x * 0.4, y * 0.4) > 0.45) {
          buf[idx] = pick(herbs, 0.35 + lum * 0.38, x, y, 0.35);
        } else {
          buf[idx] = pick(porc, lum + (vn(x * 0.2, y * 0.2) - 0.5) * 0.04, x, y, 0.38);
        }
        occ[idx] = 1;
      }
    }
  }

  function stampSpark(buf, occ, sx, sy, r, rampArr) {
    const rx = Math.round(sx), ry = Math.round(sy);
    if (r <= 0.3) return;
    if (r < 1.3) {
      if (rx >= 4 && ry >= 4 && rx < S - 4 && ry < S - 4) {
        buf[ry * S + rx] = rampArr[2];
        occ[ry * S + rx] = 2;
      }
      return;
    }
    const rr = Math.round(r);
    for (let i = -rr; i <= rr; i++) {
      const shade = 1 - Math.abs(i) / (rr + 0.5);
      const c = rampArr[clamp(Math.floor(shade * rampArr.length), 0, rampArr.length - 1)];
      if (rx + i >= 4 && rx + i < S - 4) {
        buf[ry * S + rx + i] = c;
        occ[ry * S + rx + i] = 2;
      }
      if (ry + i >= 4 && ry + i < S - 4) {
        buf[(ry + i) * S + rx] = c;
        occ[(ry + i) * S + rx] = 2;
      }
    }
    if (rx >= 4 && ry >= 4 && rx < S - 4 && ry < S - 4) {
      buf[ry * S + rx] = rampArr[rampArr.length - 1];
      occ[ry * S + rx] = 2;
    }
  }

  const workBuf = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  const pBuf = new Uint32Array(S * S);
  const pOcc = new Uint8Array(S * S);

  // Subtle aromatic particles orbiting upward
  const puffs = [
    { x: 54, y0: 54, rise: 24, ph: 0.0, size: 4.0 },
    { x: 74, y0: 52, rise: 28, ph: 0.25, size: 3.2 },
    { x: 46, y0: 58, rise: 20, ph: 0.55, size: 2.3 },
    { x: 66, y0: 49, rise: 26, ph: 0.72, size: 2.8 },
    { x: 87, y0: 55, rise: 22, ph: 0.40, size: 2.1 },
    { x: 60, y0: 56, rise: 19, ph: 0.88, size: 1.5 }
  ];

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const tau = Math.PI * 2;
    const ang = tau * (f / 48);

    workBuf.fill(0);
    workOcc.fill(0);
    pBuf.fill(0);
    pOcc.fill(0);

    // 1. Back rim of mortar
    for (let i = 0; i < S * S; i++) {
      if (backOcc[i]) { workBuf[i] = backBuf[i]; workOcc[i] = 1; }
    }

    // 2. Crushed herbs shift very slightly opposite the pestle orbit
    const hxShift = Math.round(-Math.cos(ang) * 1.5);
    const hyShift = Math.round(-Math.sin(ang) * 1.0);
    for (let y = 48; y <= 88; y++) {
      const dstY = y + hyShift;
      if (dstY < 4 || dstY >= S - 4) continue;
      for (let x = 28; x <= 132; x++) {
        const si = y * S + x;
        if (!herbOcc[si]) continue;
        const di = dstY * S + (x + hxShift);
        workBuf[di] = herbBuf[si];
        workOcc[di] = 1;
      }
    }

    // 3. Pestle grinding inside bowl with elliptical orbit
    const pbx = 85 + Math.cos(ang) * 13;
    const pby = 70 + Math.sin(ang) * 4.5;
    const ptx = 121 + Math.cos(ang) * 9.5;
    const pty = 31 + Math.sin(ang) * 3.5;
    drawPestle(pBuf, pOcc, pbx, pby, ptx, pty);

    // Darken herb contact shadow around pestle base & draw pestle with soft selective outline
    for (let y = 18; y <= 92; y++) {
      for (let x = 58; x <= 142; x++) {
        const i = y * S + x;
        if (pOcc[i]) {
          workBuf[i] = pBuf[i];
          workOcc[i] = 1;
        } else if (pOcc[i - 1] || pOcc[i + 1] || pOcc[i - S] || pOcc[i + S]) {
          if (workOcc[i]) {
            // Subtle contact darkening where pestle touches herbs
            workBuf[i] = herbLine;
          } else {
            workBuf[i] = (x > ptx && y > pty) ? outD : outM;
            workOcc[i] = 1;
          }
        }
      }
    }

    // 4. Front porcelain rim and rounded body overlap pestle base
    for (let y = 66; y <= footBotY + 5; y++) {
      const row = y * S;
      for (let x = 18; x <= 142; x++) {
        const i = row + x;
        if (frontOcc[i]) {
          workBuf[i] = frontBuf[i];
          workOcc[i] = 1;
        }
      }
    }

    // Soft cast shadow onto outer wall right beneath herbs on top-right
    for (let y = 76; y <= 84; y++) {
      for (let x = 90; x <= 118; x++) {
        const i = y * S + x;
        if (pOcc[i - S * 2] && !pOcc[i] && frontOcc[i]) {
          workBuf[i] = porc[3];
        }
      }
    }

    // Outer selective tinted outline (1px top/lit, 2px firm bottom shadow)
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (workOcc[i] === 1) {
          out[i] = workBuf[i];
          continue;
        }
        if (workOcc[i - 1] === 1 || workOcc[i + 1] === 1 || workOcc[i - S] === 1 || workOcc[i + S] === 1) {
          const isBot = workOcc[i - S] === 1 && y > 96;
          out[i] = isBot || x > 122 ? outD : y < 64 ? outL : outM;
        } else if (y > 122 && workOcc[i - S * 2] === 1 && !workOcc[i + S]) {
          out[i] = outD;
        }
      }
    }

    // 5. Aromatic herbal sparkles rising smoothly above bowl
    for (const p of puffs) {
      const ph = ((f / 48) + p.ph) % 1;
      const sx = p.x + Math.sin(ph * tau * 1.5 + p.ph * 8) * 5;
      const sy = p.y0 - ph * p.rise;
      const env = Math.sin(ph * Math.PI);
      const rad = p.size * env;
      if (rad > 0.4) {
        const rx = Math.round(sx), ry = Math.round(sy);
        if (rad < 1.3) {
          out[ry * S + rx] = sparkGold[2];
        } else {
          const rr = Math.round(rad);
          for (let k = -rr; k <= rr; k++) {
            const c = Math.abs(k) < rr * 0.5 ? sparkGold[2] : sparkGold[0];
            if (rx + k >= 3 && rx + k < S - 3 && !out[ry * S + rx + k]) out[ry * S + rx + k] = c;
            if (ry + k >= 3 && ry + k < S - 3 && !out[(ry + k) * S + rx]) out[(ry + k) * S + rx] = c;
          }
          if (rx >= 3 && ry >= 3 && rx < S - 3 && ry < S - 3) out[ry * S + rx] = sparkGold[3];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return herbal_mortar_pestle_hi;
},
function(){
const vintage_desk_fan_mint_hi = (() => {
  // 首を振るレトロなミント扇風機　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...a) { return a.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.42) {
    return r[clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1)];
  }

  const mint = ramp("#143436", "#1d4f4e", "#2b6e68", "#3f9187", "#5ab3a6", "#7fd0c1", "#a9e6d8", "#cff5eb", "#eefcf7");
  const bladeR = ramp("#246158", "#358574", "#4eb095", "#72d1ae", "#9be8c6", "#c8f7df", "#effff6");
  const chrome = ramp("#283245", "#43526c", "#637591", "#889ab5", "#b2c1d6", "#d8e3f0", "#f4f8fd");
  const brass = ramp("#573517", "#8a5a26", "#bd8639", "#e6b95c", "#ffdf8c", "#fff5c9");
  const outD = col("#182130"), outM = col("#2d3e52"), outL = col("#566c82");
  const darkVoid = col("#1c2d38"), deepGrid = col("#26404a");
  const windCol = col("#b4ebe2"), windHi = col("#e8fcf9");

  // Pre-bake static weighted domed mint base & vertical cast neck
  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const cx = 82;

  for (let y = 100; y <= 148; y++) {
    for (let x = 36; x <= 128; x++) {
      const i = y * S + x;
      // Neck stem rising into pivot
      if (y <= 121) {
        const t = (y - 100) / 21;
        const hw = 9.5 + t * 5.2;
        const u = (x - cx) / hw;
        if (Math.abs(u) <= 1.0) {
          const nz = Math.sqrt(Math.max(0, 1 - u * u));
          let l = 0.16 + Math.max(0, -0.58 * u + 0.78 * nz) * 0.78;
          if (y < 109) l -= (1 - (y - 100) / 9) * 0.25;
          baseBuf[i] = pick(mint, l, x, y, 0.38);
          baseOcc[i] = 1;
        }
      }
      // Flared vintage domed pedestal base
      if (y >= 117) {
        const t = clamp((y - 117) / 29, 0, 1);
        const hw = t < 0.75 ? 16 + Math.pow(t / 0.75, 0.78) * 26.5 : 42.5 + (t - 0.75) * 8;
        const u = (x - cx) / hw;
        const arch = Math.sqrt(Math.max(0, 1 - u * u)) * 4.5;
        if (Math.abs(u) <= 1.0 && y <= 143 + arch) {
          const nz = Math.sqrt(Math.max(0, 1 - u * u));
          const slope = t < 0.7 ? (0.45 - t * 0.85) : 0.45;
          let l = 0.14 + Math.max(0, -0.56 * u - slope * 0.36 + 0.78 * nz) * 0.85;
          // Glossy curved enamel highlight across left shoulder
          if (t > 0.16 && t < 0.68 && u > -0.72 && u < -0.22) l += 0.20;
          // Stepped brass trim band near bottom lip
          if (y >= 137 + arch * 0.55 && y <= 139.5 + arch * 0.55) {
            baseBuf[i] = pick(brass, 0.25 + nz * 0.68 - u * 0.2, x, y, 0.35);
          } else if (y > 140 + arch * 0.62) {
            baseBuf[i] = pick(mint, l * 0.55, x, y, 0.35);
          } else {
            baseBuf[i] = pick(mint, l, x, y, 0.4);
          }
          baseOcc[i] = 1;
        }
      }
    }
  }
  // 3 speed buttons + center amber jewel on pedestal front
  const btnX = [69, 82, 95];
  for (let bi = 0; bi < 3; bi++) {
    const bx = btnX[bi], by = 132 + (bi === 1 ? 1 : 0);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7.5) {
          const i = (by + dy) * S + (bx + dx);
          if (dy > 1) baseBuf[i] = outD;
          else baseBuf[i] = bi === 1 ? col("#fff4be") : pick(brass, 0.72 - dy * 0.18 - dx * 0.1, bx + dx, by + dy, 0.2);
        }
      }
    }
  }

  const headBuf = new Uint32Array(S * S);
  const headOcc = new Uint8Array(S * S);

  function putPx(buf, occ, x, y, c, tag = 1) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix >= S - 3 || iy >= S - 3) return;
    const i = iy * S + ix;
    buf[i] = c;
    occ[i] = tag;
  }

  function wireLine(buf, occ, x0, y0, x1, y1, c, hiC) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      putPx(buf, occ, x, y, t < 0.45 && hiC ? hiC : c, 2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const tau = Math.PI * 2;
    const osc = Math.sin(tau * f / 48); // slow left-right head oscillation
    const yaw = osc * 0.34;
    const cosY = Math.max(0.76, Math.cos(yaw));
    const headX = cx + osc * 4.5;
    const headY = 66;
    const rx = 44 * cosY;
    const ry = 44;

    // Blade spin: 4 full revolutions per 48 frames (fast vintage whir)
    const spin = tau * (f * 4 / 48);

    headBuf.fill(0);
    headOcc.fill(0);

    // 1. Rear domed motor housing peeking out on opposite side of oscillation
    const mCx = headX - osc * 16;
    const mRy = 20, mRx = 19;
    for (let y = Math.floor(headY - mRy); y <= Math.ceil(headY + mRy); y++) {
      for (let x = Math.floor(mCx - mRx); x <= Math.ceil(mCx + mRx); x++) {
        const u = (x - mCx) / mRx, v = (y - headY) / mRy;
        if (u * u + v * v <= 1) {
          const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const l = 0.14 + Math.max(0, -0.5 * u - 0.5 * v + 0.72 * nz) * 0.72;
          headBuf[y * S + x] = pick(mint, l, x, y, 0.38);
          headOcc[y * S + x] = 1;
        }
      }
    }

    // 2. Back rim of chrome wire cage (thick metallic hoop)
    const backShift = -osc * 3.5;
    for (let y = Math.floor(headY - ry - 4); y <= Math.ceil(headY + ry + 4); y++) {
      for (let x = Math.floor(headX + backShift - rx - 4); x <= Math.ceil(headX + backShift + rx + 4); x++) {
        const u = (x - (headX + backShift)) / rx;
        const v = (y - headY) / ry;
        const r = Math.hypot(u, v);
        if (r <= 1.07 && r >= 0.90) {
          const l = 0.16 + Math.max(0, -u * 0.45 - v * 0.58 + 0.38) * 0.8;
          headBuf[y * S + x] = pick(chrome, l, x, y, 0.35);
          headOcc[y * S + x] = 1;
        } else if (r < 0.90 && r >= 0.82) {
          headBuf[y * S + x] = darkVoid;
          headOcc[y * S + x] = 1;
        } else if (r < 0.82 && !headOcc[y * S + x]) {
          // Dark interior depth behind spinning blades
          headBuf[y * S + x] = deepGrid;
          headOcc[y * S + x] = 1;
        }
      }
    }

    // 3. Subtle radial rear cage wires inside dark interior
    for (let w = 0; w < 8; w++) {
      const a = w * Math.PI / 4;
      wireLine(headBuf, headOcc,
        headX + backShift, headY,
        headX + backShift + Math.cos(a) * rx * 0.9,
        headY + Math.sin(a) * ry * 0.9,
        chrome[1], chrome[2]
      );
    }

    // 4. Four rounded mint-green clover blades + crisp motion-blur arcs
    for (let b = 0; b < 4; b++) {
      const ba = spin + b * Math.PI / 2;
      // Trail arc for lively spinning energy
      for (let s = 1; s <= 4; s++) {
        const ta = ba - s * 0.15;
        const ax = headX + Math.cos(ta) * rx * 0.62;
        const ay = headY + Math.sin(ta) * ry * 0.62;
        putPx(headBuf, headOcc, ax, ay, s < 3 ? mint[6] : mint[4], 1);
      }
      // Broad rounded fan blade paddle
      const x0 = Math.max(4, Math.floor(headX - rx * 0.88));
      const x1 = Math.min(S - 5, Math.ceil(headX + rx * 0.88));
      const y0 = Math.max(4, Math.floor(headY - ry * 0.88));
      const y1 = Math.min(S - 5, Math.ceil(headY + ry * 0.88));
      const ca = Math.cos(ba), sa = Math.sin(ba);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = (x - headX) / cosY;
          const dy = y - headY;
          const lx = dx * ca + dy * sa;
          const ly = -dx * sa + dy * ca;
          if (lx < 6 || lx > 37) continue;
          const t = (lx - 6) / 31;
          // Paddle width flares nicely toward outer curved tip
          const wid = 7.5 + Math.sin(Math.pow(t, 0.72) * Math.PI) * 14.5;
          if (Math.abs(ly) > wid) continue;
          const edge = Math.abs(ly) / wid;
          // Pitch angle shading catches key light as blade sweeps
          const pitch = Math.sin(ba - 0.7) * 0.25 + (ly / wid) * 0.22;
          let lum = 0.44 + pitch + t * 0.16 - edge * 0.14;
          if (t > 0.78 && Math.abs(ly) < wid * 0.72) lum += 0.18;
          if (edge > 0.85 && ly > 0) headBuf[y * S + x] = bladeR[0];
          else headBuf[y * S + x] = pick(bladeR, lum, x, y, 0.38);
          headOcc[y * S + x] = 1;
        }
      }
    }

    // 5. Front concentric chrome rings + radiating wire spokes (selective highlight)
    for (const frac of [0.95, 0.71, 0.47, 0.25]) {
      const steps = Math.ceil(frac * 180);
      for (let s = 0; s < steps; s++) {
        const a = tau * s / steps;
        const wx = headX + Math.cos(a) * rx * frac;
        const wy = headY + Math.sin(a) * ry * frac;
        const lit = -Math.cos(a) * 0.48 - Math.sin(a) * 0.62;
        const c = pick(chrome, 0.46 + lit * 0.45, Math.round(wx), Math.round(wy), 0.22);
        putPx(headBuf, headOcc, wx, wy, c, 2);
        if (frac > 0.9) {
          putPx(headBuf, headOcc, wx + (Math.cos(a) > 0 ? 1 : -1), wy + (Math.sin(a) > 0 ? 1 : -1), lit > 0.15 ? chrome[5] : chrome[1], 2);
        }
      }
    }
    for (let w = 0; w < 12; w++) {
      const a = w * tau / 12;
      const lit = -Math.cos(a) * 0.45 - Math.sin(a) * 0.55;
      wireLine(headBuf, headOcc,
        headX + Math.cos(a) * 10 * cosY, headY + Math.sin(a) * 10,
        headX + Math.cos(a) * rx * 0.96, headY + Math.sin(a) * ry * 0.96,
        lit > 0.1 ? chrome[4] : chrome[2], chrome[6]
      );
    }

    // 6. Center domed mint-and-chrome medallion hub
    const hubRx = 11.5 * cosY, hubRy = 11.5;
    for (let y = Math.floor(headY - hubRy); y <= Math.ceil(headY + hubRy); y++) {
      for (let x = Math.floor(headX - hubRx); x <= Math.ceil(headX + hubRx); x++) {
        const u = (x - headX) / hubRx, v = (y - headY) / hubRy;
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const nz = Math.sqrt(Math.max(0, 1 - r2));
          if (r2 > 0.72) {
            headBuf[y * S + x] = pick(chrome, 0.35 + (-u * 0.4 - v * 0.5 + nz * 0.5) * 0.65, x, y, 0.25);
          } else {
            headBuf[y * S + x] = pick(mint, 0.22 + (-u * 0.52 - v * 0.55 + nz * 0.72) * 0.85, x, y, 0.32);
          }
          headOcc[y * S + x] = 1;
        }
      }
    }

    // Composite static base behind/under oscillating head with selective outlines
    out.fill(0);
    const comb = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);
    for (let i = 0; i < S * S; i++) {
      if (baseOcc[i]) { comb[i] = baseBuf[i]; occ[i] = 1; }
      if (headOcc[i]) { comb[i] = headBuf[i]; occ[i] = 1; }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (occ[i]) {
          out[i] = comb[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = (y > 112 || x > headX + rx * 0.6) ? outD : y < 40 ? outL : outM;
        } else if (y > 140 && occ[i - S * 2]) {
          out[i] = outD;
        }
      }
    }

    // Crisp cool breeze wisps streaming from oscillating fan face
    for (let k = 0; k < 2; k++) {
      const ph = ((f / 48) + k * 0.5) % 1;
      const side = osc >= 0 ? 1 : -1;
      const wx = headX + side * (rx + 7 + ph * 13);
      const wy = headY - 12 + k * 24 + Math.sin(ph * tau) * 3;
      const len = Math.sin(ph * Math.PI) * 10;
      if (len > 1.5) {
        const ix = Math.round(wx), iy = Math.round(wy);
        for (let s = 0; s < len; s++) {
          const px = ix + side * s;
          if (px > 4 && px < S - 4 && iy > 4 && iy < S - 4 && !out[iy * S + px]) {
            out[iy * S + px] = s < len * 0.4 ? windHi : windCol;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return vintage_desk_fan_mint_hi;
},
function(){
const colorful_paper_windmill_hi = (() => {
  // 風を受けて回る四枚羽根風車　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...a) { return a.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.42) {
    return r[clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1)];
  }

  const sails = [
    ramp("#4d1124", "#7a1b2f", "#ac2838", "#d63b42", "#ee5a53", "#ff8070", "#ffb09e"), // Red
    ramp("#10214a", "#193573", "#23509e", "#3170c7", "#4a92e6", "#74b7fa", "#b0dcff"), // Blue
    ramp("#5c3008", "#8c5010", "#be7618", "#e09d22", "#f5c136", "#ffe064", "#fff4a8"), // Yellow
    ramp("#0f3823", "#185932", "#237d41", "#34a450", "#52c762", "#7ee37d", "#b8f7ad")  // Green
  ];
  const backPaper = [
    ramp("#3b0e1e", "#611a2b", "#8a2b38", "#b3434a"),
    ramp("#0c1a3a", "#152b5c", "#214380", "#3260a6"),
    ramp("#4a2608", "#75410f", "#a36119", "#c98426"),
    ramp("#0a2a19", "#134227", "#1e6136", "#2f8245")
  ];
  const bamboo = ramp("#4a2c12", "#73471e", "#9d682d", "#c68d41", "#e5b563", "#f7d996");
  const pinR = ramp("#4e1022", "#8e1c31", "#cc3242", "#f05860", "#ff9ea0", "#fff0f0");
  const outD = col("#211a2c"), outM = col("#3c3048"), outL = col("#63546e");
  const breeze = ramp("#95daf5", "#ccf0ff", "#ffffff");

  // Pre-bake tilted bamboo stick from pinwheel hub down-right
  const cx = 78, cy = 62;
  const stickBuf = new Uint32Array(S * S);
  const stickOcc = new Uint8Array(S * S);
  const sx0 = 81, sy0 = 66, sx1 = 97, sy1 = 148;
  const sdx = sx1 - sx0, sdy = sy1 - sy0;
  const sLen = Math.hypot(sdx, sdy);
  const sux = sdx / sLen, suy = sdy / sLen;
  const spx = -suy, spy = sux;

  for (let y = 62; y <= 152; y++) {
    for (let x = 72; x <= 108; x++) {
      const vx = x - sx0, vy = y - sy0;
      const proj = vx * sux + vy * suy;
      const perp = vx * spx + vy * spy;
      if (proj < 0 || proj > sLen) continue;
      const node = Math.exp(-Math.pow((proj - 44) / 2.2, 2)) * 1.15;
      const hw = 4.6 + node;
      if (Math.abs(perp) > hw) continue;
      const u = perp / hw;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      let l = 0.22 + Math.max(0, -0.58 * u + 0.72 * nz) * 0.72;
      // Fiber striations along length
      l += (vn(perp * 1.6, proj * 0.08) - 0.5) * 0.14;
      // Shadow cast behind pinwheel top
      if (proj < 24) l -= (1 - proj / 24) * 0.34;
      // Subtle bamboo node ring ridge
      if (Math.abs(proj - 44) < 1.6) l -= 0.22;
      else if (Math.abs(proj - 42) < 1.2) l += 0.14;
      stickBuf[y * S + x] = pick(bamboo, l, x, y, 0.38);
      stickOcc[y * S + x] = 1;
    }
  }

  function fillTri(buf, occ, p0, p1, p2, shader) {
    const minX = Math.max(4, Math.floor(Math.min(p0[0], p1[0], p2[0])));
    const maxX = Math.min(S - 5, Math.ceil(Math.max(p0[0], p1[0], p2[0])));
    const minY = Math.max(4, Math.floor(Math.min(p0[1], p1[1], p2[1])));
    const maxY = Math.min(S - 5, Math.ceil(Math.max(p0[1], p1[1], p2[1])));
    const area = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (p1[1] - p0[1]);
    if (Math.abs(area) < 0.01) return;
    const inv = 1 / area;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((x - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (y - p0[1])) * inv;
        const w2 = ((p1[0] - p0[0]) * (y - p0[1]) - (x - p0[0]) * (p1[1] - p0[1])) * inv;
        const w0 = 1 - w1 - w2;
        if (w0 >= -0.015 && w1 >= -0.015 && w2 >= -0.015) {
          const i = y * S + x;
          buf[i] = shader(x, y, w0, w1, w2);
          occ[i] = 1;
        }
      }
    }
  }

  const wBuf = new Uint32Array(S * S);
  const wOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const tau = Math.PI * 2;
    // Smooth lively breeze spin (1 full turn per 48 frames; tilts slightly in 3/4 view)
    const ang = -tau * (f / 48) - 0.36;
    const tiltX = 0.90;
    const skewY = 0.14;

    wBuf.fill(0);
    wOcc.fill(0);

    // 1. Bamboo handle
    for (let i = 0; i < S * S; i++) {
      if (stickOcc[i]) { wBuf[i] = stickBuf[i]; wOcc[i] = 1; }
    }

    // 2. Four flat outer back-facing diamond wings (origami corners behind curls)
    const R = 48;
    for (let k = 0; k < 4; k++) {
      const a0 = ang + k * Math.PI / 2;
      const a1 = a0 + Math.PI / 2;
      const proj = (r, a) => [
        cx + Math.cos(a) * r * tiltX,
        cy + Math.sin(a) * r + Math.cos(a) * r * skewY
      ];
      const pCenter = [cx, cy];
      const pOuter = proj(R, a0);
      const pMid = proj(R * 0.68, a0 + 0.72);
      const rampB = backPaper[k];
      const lightAngle = 0.48 - 0.25 * Math.cos(a0 + 0.4) - 0.25 * Math.sin(a0 + 0.4);

      fillTri(wBuf, wOcc, pCenter, pOuter, pMid, (x, y, u, v, w) => {
        const paper = (vn(x * 0.35, y * 0.35) - 0.5) * 0.12;
        const fold = (1 - v) * 0.22 - u * 0.18;
        const val = lightAngle + fold + paper;
        // Thin crease line along outer folded edge
        if (w < 0.04 || v < 0.04) return rampB[0];
        return pick(rampB, val, x, y, 0.38);
      });
    }

    // 3. Four curled sunlit front origami cones curving right into the red pin!
    for (let k = 0; k < 4; k++) {
      const a0 = ang + k * Math.PI / 2;
      const aTip = a0 + Math.PI * 0.5;
      const proj = (r, a) => [
        cx + Math.cos(a) * r * tiltX,
        cy + Math.sin(a) * r + Math.cos(a) * r * skewY
      ];
      const pCenter = [cx, cy];
      const pOuter = proj(R, a0);
      const pArc1 = proj(R * 0.88, a0 + 0.42);
      const pCorner = proj(R * 0.90, aTip - 0.22);
      const rampF = sails[k];
      const baseLit = 0.54 - 0.18 * Math.cos(a0 + 0.65) - 0.20 * Math.sin(a0 + 0.65);

      // Build curved paper lobe in 2 triangles for crisp origami fold shading
      fillTri(wBuf, wOcc, pCenter, pOuter, pArc1, (x, y, u, v, w) => {
        const paper = (vn(x * 0.4, y * 0.4) - 0.5) * 0.11;
        // Cylindrical curl sheen peaking across mid-flap
        const curl = Math.sin(clamp(v + w * 0.65, 0, 1) * Math.PI) * 0.28;
        // Soft shadow right next to the center pin tuck
        const tuck = u > 0.72 ? -(u - 0.72) * 1.1 : 0;
        if (v < 0.045 || w < 0.03) return rampF[0];
        return pick(rampF, baseLit + curl + tuck + paper, x, y, 0.40);
      });
      fillTri(wBuf, wOcc, pCenter, pArc1, pCorner, (x, y, u, v, w) => {
        const paper = (vn(x * 0.4, y * 0.4) - 0.5) * 0.11;
        const crease = Math.min(v, w) < 0.05 ? -0.25 : 0;
        const curl = Math.sin(clamp(w * 0.9 + v * 0.4, 0, 1) * Math.PI) * 0.24 - v * 0.14;
        const tuck = u > 0.75 ? -(u - 0.75) * 1.0 : 0;
        if (v < 0.04 || w < 0.04) return rampF[0];
        return pick(rampF, baseLit + curl + crease + tuck + paper - 0.06, x, y, 0.40);
      });
    }

    // 4. Crisp inner contact shadow around hub & glossy crimson dome button pin
    for (let y = cy - 11; y <= cy + 12; y++) {
      for (let x = cx - 11; x <= cx + 12; x++) {
        const d = Math.hypot(x - cx, y - cy);
        const i = y * S + x;
        if (d <= 6.8) {
          const u = (x - cx) / 6.8, v = (y - cy) / 6.8;
          const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const l = 0.18 + Math.max(0, -0.52 * u - 0.56 * v + 0.72 * nz) * 0.88;
          wBuf[i] = pick(pinR, l, x, y, 0.22);
          wOcc[i] = 1;
        } else if (d <= 8.5 && wOcc[i]) {
          wBuf[i] = outD;
        }
      }
    }

    // 5. Selective tinted outer outline
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (wOcc[i]) {
          out[i] = wBuf[i];
          continue;
        }
        if (wOcc[i - 1] || wOcc[i + 1] || wOcc[i - S] || wOcc[i + S]) {
          out[i] = (y > 92 || x > 106) ? outD : y < 38 ? outL : outM;
        } else if (y > 108 && wOcc[i - S * 2]) {
          out[i] = outD;
        }
      }
    }

    // 6. Delicate swirling sky-blue wind flicks
    const wisps = [
      { x0: 18, y0: 42, len: 13, ph: 0.1 },
      { x0: 122, y0: 84, len: 11, ph: 0.6 }
    ];
    for (const wp of wisps) {
      const ph = ((f / 48) + wp.ph) % 1;
      const sx = wp.x0 + ph * 14;
      const sy = wp.y0 + Math.sin(ph * tau) * 3;
      const l = Math.sin(ph * Math.PI) * wp.len;
      if (l < 1.8) continue;
      for (let k = 0; k < l; k++) {
        const px = Math.round(sx + k), py = Math.round(sy + Math.sin(k * 0.4) * 1.2);
        if (px > 3 && px < S - 3 && py > 3 && py < S - 3 && !out[py * S + px]) {
          out[py * S + px] = k < l * 0.4 ? breeze[2] : breeze[0];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return colorful_paper_windmill_hi;
},
function(){
const wooden_pencil_sharpener_hi = (() => {
  // ハンドル回る卓上手動鉛筆削り　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...a) { return a.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.42) {
    return r[clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1)];
  }

  const red = ramp("#440f20", "#6e1828", "#9e2532", "#c8383d", "#e6524c", "#f57667", "#ff9f8a", "#ffd0be");
  const baseDark = ramp("#211f2e", "#35334a", "#4e4d66", "#6f708a", "#999bb3");
  const steel = ramp("#2e3547", "#4c566e", "#707d99", "#98a6c0", "#c2cee0", "#e6eef8", "#ffffff");
  const glass = ramp("#56484f", "#8a7c7c", "#baafa8", "#dfd6cb", "#f5f0e8");
  const yellowP = ramp("#5f3509", "#995c14", "#cb851e", "#ebb02a", "#ffd24a", "#ffe985", "#fff7be");
  const cedar = ramp("#59321b", "#8a5430", "#b87c4b", "#dca46e", "#f0c896");
  const shav = ramp("#945b2d", "#c78642", "#e8b460", "#fae096");
  const outD = col("#211524"), outM = col("#4a1e2e"), outL = col("#7a3742");

  // Pre-bake static sharpener dome body, shavings tray, base & chuck collar
  const bodyBuf = new Uint32Array(S * S);
  const bodyOcc = new Uint8Array(S * S);

  for (let y = 38; y <= 145; y++) {
    for (let x = 44; x <= 122; x++) {
      // Rounded dome top (y 38..68), tapered retro housing (68..134), flared steel base (130..145)
      let hw = 0;
      if (y < 68) {
        const t = (68 - y) / 30;
        hw = 33 * Math.sqrt(Math.max(0, 1 - t * t));
      } else if (y <= 130) {
        const t = (y - 68) / 62;
        hw = 33 + Math.sin(t * Math.PI * 0.48) * 3.5;
      } else {
        const t = (y - 130) / 15;
        hw = 36.5 + Math.sin(t * Math.PI * 0.65) * 2.5;
      }
      const cx = 82;
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1.0) continue;
      // Rounded bottom base arc
      const bArc = Math.sqrt(Math.max(0, 1 - u * u)) * 2.2;
      if (y > 142 + bArc) continue;

      const idx = y * S + x;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      if (y >= 132) {
        // Dark gunmetal cast base
        const t = (y - 132) / 12;
        const l = 0.22 + Math.max(0, -0.5 * u + 0.72 * nz - t * 0.35) * 0.72;
        bodyBuf[idx] = pick(baseDark, l, x, y, 0.38);
        bodyOcc[idx] = 1;
        continue;
      }

      // Main lacquered red enamel housing
      const slope = y < 68 ? (y - 68) / 30 : (y - 90) / 120;
      let lum = 0.16 + Math.max(0, -0.54 * u - slope * 0.42 + 0.78 * nz) * 0.85;
      // Smooth curved lacquer specular ribbon along upper-left face
      const spec = Math.exp(-Math.pow((u + 0.42) / 0.18, 2) - Math.pow((y - 64) / 22, 2));
      lum += spec * 0.32;
      // Subtle molded ridge between top cap & front drawer bezel
      if (Math.abs(y - 95) < 1.2) lum -= 0.24;
      if (Math.abs(y - 97) < 1.0) lum += 0.14;
      // Subtle enamel micro-grain
      lum += (vn(x * 0.18, y * 0.18) - 0.5) * 0.04;

      // Front clear shavings drawer opening (x 58..106, y 99..126)
      if (x >= 57 && x <= 107 && y >= 98 && y <= 127) {
        if (x === 57 || x === 107 || y === 98 || y === 127) {
          bodyBuf[idx] = red[0];
        } else if (x === 58 || x === 106 || y === 99 || y === 126) {
          bodyBuf[idx] = pick(steel, 0.65 - (y - 99) * 0.015, x, y, 0.2);
        } else {
          // Drawer glass interior background (shavings animated inside later)
          let gl = 0.45 + (126 - y) * 0.018;
          // Crisp diagonal glass glare streak
          const streak = (x - 62) + (y - 102) * 0.8;
          if (streak > 8 && streak < 14) gl += 0.32;
          else if (streak > 18 && streak < 21) gl += 0.18;
          bodyBuf[idx] = pick(glass, gl, x, y, 0.35);
          // Cream recessed handle bar at top lip of drawer
          if (y >= 102 && y <= 105 && x >= 72 && x <= 92) {
            bodyBuf[idx] = y === 105 ? steel[2] : steel[5];
          }
        }
      } else {
        bodyBuf[idx] = pick(red, lum, x, y, 0.42);
      }
      bodyOcc[idx] = 1;
    }
  }

  // Front-left metallic chuck hole collar where yellow pencil enters
  const chx = 58, chy = 71;
  for (let y = 57; y <= 85; y++) {
    for (let x = 44; x <= 71; x++) {
      const u = (x - chx) / 11.5, v = (y - chy) / 12.8;
      const d = u * u + v * v;
      if (d <= 1.0) {
        const i = y * S + x;
        if (d > 0.56) {
          bodyBuf[i] = pick(steel, 0.28 + (-u * 0.45 - v * 0.55 + 0.55) * 0.65, x, y, 0.32);
        } else {
          bodyBuf[i] = col("#1e1a26");
        }
        bodyOcc[i] = 1;
      }
    }
  }

  // Yellow hexagonal wooden pencil sticking out upper-left
  const px0 = 26, py0 = 56, px1 = 59, py1 = 71;
  const pdx = px1 - px0, pdy = py1 - py0;
  const pLen = Math.hypot(pdx, pdy);
  const pux = pdx / pLen, puy = pdy / pLen;
  const ppx = -puy, ppy = pux;

  function drawPencil(buf, occ, bobY) {
    for (let y = 44; y <= 82; y++) {
      for (let x = 18; x <= 63; x++) {
        const vx = x - px0, vy = (y - bobY) - py0;
        const proj = vx * pux + vy * puy;
        const perp = vx * ppx + vy * ppy;
        if (proj < -6 || proj > pLen + 1 || Math.abs(perp) > 9.5) continue;
        // Exposed sharpened cedar tip? Actually reference shows left end is shaved wood or eraser ferrule? Let's make left end shaved flat end with wooden bevel + red band, OR hexagonal yellow pencil body with exposed conical end entering chuck!
        const rad = proj < 0 ? 7.8 * (1 + proj / 6.5 * 0.14) : 8.2;
        if (Math.abs(perp) > rad) continue;
        const idx = y * S + x;
        if (proj < 1.5) {
          // Flat cut cedar end grain with centered dark graphite core
          const u = (proj + 3) / 4, v = perp / 7.8;
          if (Math.hypot(u, v) < 0.28) buf[idx] = col("#282633");
          else buf[idx] = pick(cedar, 0.56 - v * 0.22 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.16, x, y, 0.3);
        } else if (proj < 4.5 && Math.abs(perp) > rad - 1.2) {
          buf[idx] = cedar[1];
        } else {
          // Crisp 3-facet hexagonal yellow painted barrel!
          let facet = 0.5;
          if (perp < -2.8) facet = 0.86;
          else if (perp < 2.8) facet = 0.58;
          else facet = 0.24;
          facet += (vn(proj * 0.12, perp * 0.7) - 0.5) * 0.08;
          if (Math.abs(Math.abs(perp) - 2.8) < 0.6) facet -= 0.15;
          buf[idx] = pick(yellowP, facet, x, y, 0.32);
        }
        occ[idx] = 1;
      }
    }
  }

  // Thick metallic line for crank arm
  function drawBar(buf, occ, x0, y0, x1, y1, r, rArr) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let s = 0; s <= n; s++) {
      const cx0 = x0 + (x1 - x0) * s / n;
      const cy0 = y0 + (y1 - y0) * s / n;
      const rr = Math.ceil(r);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            const sx = Math.round(cx0 + dx), sy = Math.round(cy0 + dy);
            if (sx < 3 || sy < 3 || sx >= S - 3 || sy >= S - 3) continue;
            const lum = 0.58 - (dx * 0.45 + dy * 0.55) / (r * 1.4);
            buf[sy * S + sx] = pick(rArr, lum, sx, sy, 0.28);
            occ[sy * S + sx] = 1;
          }
        }
      }
    }
  }

  const wBuf = new Uint32Array(S * S);
  const wOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const tau = Math.PI * 2;
    const spin = tau * (f * 2 / 48); // 2 brisk turns per 48 frames
    const vibY = (f % 4 === 1) ? -1 : 0;

    wBuf.fill(0);
    wOcc.fill(0);

    // 1. Copy sharpener body
    for (let y = 36; y <= 146; y++) {
      const dstY = y + vibY;
      for (let x = 42; x <= 124; x++) {
        const si = y * S + x;
        if (bodyOcc[si]) {
          wBuf[dstY * S + x] = bodyBuf[si];
          wOcc[dstY * S + x] = 1;
        }
      }
    }

    // 2. Animated curled wood shavings swirling softly inside transparent drawer
    for (let k = 0; k < 14; k++) {
      const ph = ((f / 48) * 2 + k * 0.21) % 1;
      const sx = 62 + ((k * 17) % 40) + Math.round(Math.sin(ph * tau + k) * 2.5);
      const sy = 123 - (k % 3) * 3 - Math.round(Math.abs(Math.sin(ph * tau * 0.5 + k)) * 3.5) + vibY;
      if (sx > 59 && sx < 105 && sy > 107 && sy < 126) {
        wBuf[sy * S + sx] = shav[(k % 3) + 1];
        wBuf[sy * S + sx + 1] = shav[k % 2];
        if (k % 2 === 0 && sy - 1 > 107) wBuf[(sy - 1) * S + sx] = shav[3];
      }
    }

    // 3. Pencil vibrating subtly while being sharpened
    drawPencil(wBuf, wOcc, vibY + Math.sin(spin * 2) * 0.45);

    // Chrome entry chuck collar lip framing where yellow pencil slides into body
    for (let y = 60 + vibY; y <= 82 + vibY; y++) {
      for (let x = 49; x <= 62; x++) {
        const u = (x - 55) / 6.5, v = (y - (71 + vibY)) / 10.5;
        const d = u * u + v * v;
        if (d <= 1.0 && d >= 0.50 && u > -0.15) {
          wBuf[y * S + x] = pick(steel, 0.34 + (-u * 0.3 - v * 0.55 + 0.5) * 0.62, x, y, 0.25);
          wOcc[y * S + x] = 1;
        }
      }
    }

    // 4. Right-side steel crank hub, foreshortened spinning arm & turned red knob
    const axX = 117, axY = 82 + vibY;
    const armLen = 29;
    const armTipX = axX + 5 + Math.cos(spin) * 9.5;
    const armTipY = axY + Math.sin(spin) * armLen;
    drawBar(wBuf, wOcc, axX, axY, axX + 5, axY, 5.2, steel);
    drawBar(wBuf, wOcc, axX + 4, axY, armTipX, armTipY, 3.3, steel);
    // Turned lacquered red grip knob at end of crank
    const knobX = armTipX + 9, knobY = armTipY;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -7; dx <= 8; dx++) {
        const u = dx / 8, v = dy / 6;
        if (u * u + v * v <= 1) {
          const sx = Math.round(knobX + dx), sy = Math.round(knobY + dy);
          const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const l = 0.22 + Math.max(0, -0.45 * u - 0.58 * v + 0.72 * nz) * 0.85;
          wBuf[sy * S + sx] = pick(red, l, sx, sy, 0.3);
          wOcc[sy * S + sx] = 1;
        }
      }
    }

    // 5. Selective outline
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (wOcc[i]) {
          out[i] = wBuf[i];
          continue;
        }
        if (wOcc[i - 1] || wOcc[i + 1] || wOcc[i - S] || wOcc[i + S]) {
          out[i] = (y > 108 || x > 118) ? outD : y < 52 ? outL : outM;
        } else if (y > 138 && wOcc[i - S * 2]) {
          out[i] = outD;
        }
      }
    }

    // 6. Cheerful jumping wood-dust flecks above dome
    for (let k = 0; k < 4; k++) {
      const ph = ((f / 48) * 2 + k * 0.27) % 1;
      const sx = Math.round(69 + k * 8 + Math.sin(ph * tau + k) * 3);
      const sy = Math.round(35 - Math.sin(ph * Math.PI) * (9 + (k % 2) * 5));
      if (sy > 6 && sx > 10 && sx < S - 10 && !out[sy * S + sx]) {
        out[sy * S + sx] = shav[3];
        if (!out[(sy + 1) * S + sx]) out[(sy + 1) * S + sx] = shav[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_pencil_sharpener_hi;
},
function(){
const tiled_moroccan_stool_hi = (() => {
  // モザイク天板の小さな丸椅子　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...a) { return a.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.42) {
    return r[clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1)];
  }

  const wood = ramp("#2b1214", "#471e17", "#6b2f1c", "#8f4423", "#b45e2b", "#d47d38", "#eba352", "#f9cb7a");
  const cobalt = ramp("#102759", "#173c82", "#2258ad", "#3578d4", "#5aa0f0", "#99cdff");
  const teal = ramp("#0f3f4a", "#196673", "#26919c", "#42b9bf", "#7de0de", "#c7faf5");
  const ivory = ramp("#8b99ad", "#b4c1d1", "#d7e0ea", "#eef3f8", "#ffffff");
  const gold = ramp("#6b4010", "#a1671b", "#d49428", "#f5c242", "#ffe680");
  const grout = col("#6c7d96");
  const outD = col("#221218"), outM = col("#4a251c"), outL = col("#7a4a38");

  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const tileMask = new Uint8Array(S * S);
  const cx = 82, seatY = 58, rx = 58, ry = 30;

  // Draw tapered turned wooden leg
  function drawLeg(x0, y0, x1, y1, r0, r1, shadeOff) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const px = -uy, py = ux;
    const minX = Math.floor(Math.min(x0, x1) - Math.max(r0, r1) - 2);
    const maxX = Math.ceil(Math.max(x0, x1) + Math.max(r0, r1) + 2);
    const minY = Math.floor(Math.min(y0, y1) - 2);
    const maxY = Math.ceil(Math.max(y0, y1) + 4);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const vx = x - x0, vy = y - y0;
        const proj = vx * ux + vy * uy;
        const perp = vx * px + vy * py;
        if (proj < 0 || proj > len) continue;
        const t = proj / len;
        const foot = t > 0.88 ? Math.sin((t - 0.88) / 0.12 * Math.PI) * 1.4 : 0;
        const rad = r0 + (r1 - r0) * t + foot;
        if (Math.abs(perp) > rad) continue;
        const u = perp / rad;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let l = 0.24 + Math.max(0, -0.58 * u + 0.72 * nz) * 0.72 + shadeOff;
        // Wood grain along vertical axis
        l += (vn(perp * 1.1 + shadeOff * 12, proj * 0.08) - 0.5) * 0.16;
        // Subtle ring lathe groove near top and foot
        if (t > 0.14 && t < 0.18) l -= 0.18;
        if (t > 0.83 && t < 0.87) l -= 0.2;
        if (t < 0.16) l -= 0.24; // seat shadow
        baseBuf[y * S + x] = pick(wood, l, x, y, 0.38);
        baseOcc[y * S + x] = 1;
      }
    }
  }

  // Draw wooden horizontal stretcher bar between legs
  function drawBar(x0, y0, x1, y1, halfH, shadeOff) {
    const minX = Math.floor(Math.min(x0, x1));
    const maxX = Math.ceil(Math.max(x0, x1));
    for (let x = minX; x <= maxX; x++) {
      const t = (x - x0) / ((x1 - x0) || 1);
      const cy0 = y0 + (y1 - y0) * t;
      for (let dy = -halfH; dy <= halfH; dy++) {
        const y = Math.round(cy0 + dy);
        const v = dy / halfH;
        const l = 0.52 - v * 0.34 + shadeOff + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12;
        baseBuf[y * S + x] = pick(wood, l, x, y, 0.36);
        baseOcc[y * S + x] = 1;
      }
    }
  }

  // Back legs & rear stretchers first
  drawLeg(58, 86, 47, 134, 6.2, 5.2, -0.22);
  drawLeg(106, 86, 117, 134, 6.2, 5.2, -0.26);
  drawBar(52, 118, 112, 118, 4, -0.24);
  // Side stretchers
  drawBar(44, 122, 56, 118, 4, -0.10);
  drawBar(108, 118, 120, 122, 4, -0.18);
  // Front legs & front rail
  drawLeg(44, 78, 36, 146, 7.6, 6.2, 0.02);
  drawLeg(120, 78, 128, 146, 7.6, 6.2, -0.10);
  drawBar(41, 126, 123, 126, 4.5, -0.02);

  // Wooden seat drum rim beneath mosaic top
  for (let y = seatY; y <= seatY + ry + 13; y++) {
    for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
      const u = (x - cx) / (rx + 1.5);
      if (Math.abs(u) > 1) continue;
      const arc = Math.sqrt(Math.max(0, 1 - u * u)) * (ry + 1.5);
      const yTop = seatY + arc * 0.86;
      const yBot = seatY + arc + 11.5;
      if (y >= yTop - 4 && y <= yBot) {
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        const t = (y - yTop) / 12;
        let l = 0.20 + Math.max(0, -0.58 * u + 0.72 * nz) * 0.74;
        if (t > 0.75) l -= 0.22;
        l += (vn(x * 0.14, y * 0.45) - 0.5) * 0.14;
        baseBuf[y * S + x] = pick(wood, l, x, y, 0.4);
        baseOcc[y * S + x] = 1;
      }
    }
  }

  // Ornate Moroccan Zellige geometric 8-point star mosaic top
  for (let y = seatY - ry - 2; y <= seatY + ry + 2; y++) {
    for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
      const ux = (x - cx) / rx;
      const uy = (y - seatY) / ry;
      const r = Math.hypot(ux, uy);
      if (r > 1.0) continue;

      const idx = y * S + x;
      baseOcc[idx] = 1;
      // Thin outer wood lip framing inlaid mosaic
      if (r > 0.91) {
        const l = 0.44 - uy * 0.22 - ux * 0.18;
        baseBuf[idx] = pick(wood, l, x, y, 0.35);
        continue;
      }

      tileMask[idx] = 1;
      // Subtle ceramic bevel and natural light gradient across flat top
      const topLit = 0.62 - ux * 0.16 - uy * 0.18;
      const ang = Math.atan2(uy, ux);
      const rn = r / 0.91;

      // 8-fold Moroccan rosette coordinates
      const sym = Math.abs((((ang + Math.PI) / (Math.PI / 4)) % 2) - 1);
      const starR = 0.26 + Math.pow(Math.cos((sym - 0.5) * Math.PI * 0.8), 2) * 0.12;
      const outerStar = Math.cos(ang * 8) * 0.09 + 0.68;
      const tileJitter = (h2(Math.floor(rn * 12), Math.floor((ang + 4) * 5)) - 0.5) * 0.12;

      if (rn < 0.13) {
        // Inner golden center medallion
        baseBuf[idx] = rn > 0.115 ? grout : pick(gold, topLit + 0.1 + tileJitter, x, y, 0.3);
      } else if (rn < starR) {
        // 8-point central ivory & gold star tips
        if (Math.abs(rn - starR) < 0.025 || sym < 0.07) baseBuf[idx] = grout;
        else baseBuf[idx] = pick(ivory, topLit + tileJitter * 0.6, x, y, 0.28);
      } else if (rn < 0.56) {
        // Cobalt star petals alternating with turquoise diamond inlays
        const gridP = Math.abs(((rn - 0.35) * 7.5 + sym * 1.4) % 1 - 0.5);
        const gridQ = Math.abs(((rn - 0.35) * 7.5 - sym * 1.4) % 1 - 0.5);
        if (gridP > 0.43 || gridQ > 0.43 || Math.abs(rn - 0.56) < 0.024) {
          baseBuf[idx] = grout;
        } else if ((Math.floor(rn * 8 + sym * 3) & 1) === 0) {
          baseBuf[idx] = pick(cobalt, topLit + tileJitter, x, y, 0.35);
        } else {
          baseBuf[idx] = pick(teal, topLit + tileJitter, x, y, 0.35);
        }
      } else if (rn < outerStar + 0.09) {
        // Secondary interlocking Moroccan ivory/cobalt chevron band
        const band = ((ang * 8 / Math.PI + rn * 9) % 2 + 2) % 2;
        if (Math.abs(rn - outerStar) < 0.025 || Math.abs(rn - (outerStar + 0.09)) < 0.025 || Math.abs(sym - 0.5) < 0.06) {
          baseBuf[idx] = grout;
        } else if (band < 1.0) {
          baseBuf[idx] = pick(ivory, topLit + tileJitter * 0.5, x, y, 0.3);
        } else {
          baseBuf[idx] = pick(cobalt, topLit - 0.08 + tileJitter, x, y, 0.35);
        }
      } else {
        // Outer cobalt/teal tiled collar ring
        const seg = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 24);
        const segF = (((ang + Math.PI) / (Math.PI * 2)) * 24) - seg;
        if (segF < 0.1 || segF > 0.9 || Math.abs(rn - 0.98) < 0.02) baseBuf[idx] = grout;
        else baseBuf[idx] = pick((seg & 1) ? teal : cobalt, topLit - 0.05 + tileJitter, x, y, 0.32);
      }
    }
  }

  // Subtle brass nail heads along wooden rim
  for (let k = -4; k <= 4; k++) {
    const u = k * 0.21;
    const bx = Math.round(cx + u * rx);
    const by = Math.round(seatY + Math.sqrt(Math.max(0, 1 - u * u)) * ry + 6);
    if (baseOcc[by * S + bx]) baseBuf[by * S + bx] = gold[3];
  }

  // Glint positions on glazed mosaic tiles
  const glints = [
    { x: 64, y: 49, ph: 0.08, r: 4 },
    { x: 98, y: 63, ph: 0.42, r: 3 },
    { x: 82, y: 57, ph: 0.72, r: 4 }
  ];

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const sweep = -1.6 + (f / 48) * 3.6;

    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (baseOcc[i]) {
          let c = baseBuf[i];
          // Sweeping diagonal sunlight sheen across glazed ceramic tiles
          if (tileMask[i]) {
            const diag = ((x - cx) / rx) * 0.75 + ((y - seatY) / ry) * 0.55;
            const d = Math.abs(diag - sweep);
            if (d < 0.14 && c !== grout) {
              c = d < 0.06 ? col("#ffffff") : col("#d9f4ff");
            }
          }
          out[i] = c;
          continue;
        }
        if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
          out[i] = (y > 106 || x > 120) ? outD : y < 38 ? outL : outM;
        } else if (y > 134 && baseOcc[i - S * 2]) {
          out[i] = outD;
        }
      }
    }

    // Crisp twinkling glints on glazed mosaic surface
    for (const g of glints) {
      const ph = ((f / 48) - g.ph + 1) % 1;
      if (ph < 0.22) {
        const rr = Math.round(Math.sin((ph / 0.22) * Math.PI) * g.r);
        if (rr >= 1) {
          for (let k = -rr; k <= rr; k++) {
            out[g.y * S + g.x + k] = k === 0 ? col("#ffffff") : col("#d8f6ff");
            out[(g.y + k) * S + g.x] = k === 0 ? col("#ffffff") : col("#d8f6ff");
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return tiled_moroccan_stool_hi;
},
function(){
const tesla_plasma_globe_hi = (() => {
  // 紫の稲妻が走るプラズマ球　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...a) { return a.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.42) {
    return r[clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1)];
  }

  const baseMetal = ramp("#141222", "#221e36", "#322e4f", "#47436b", "#64618c", "#8c8ab5", "#babae0");
  const glassDark = ramp("#0f0a21", "#181033", "#24164a", "#361e69", "#4f268c", "#6c30ab");
  const plasmaGlow = ramp("#4a1b7d", "#7c2cd4", "#b549f5", "#e878ff", "#ffc2ff", "#ffffff");
  const rimCyan = ramp("#2b325c", "#47609e", "#76a0db", "#b4d6ff", "#f0f9ff");
  const outD = col("#100d1c"), outM = col("#282140"), outL = col("#4b4675");

  const cx = 82, gY = 66, gR = 45;
  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const glassMask = new Uint8Array(S * S);

  // Pre-bake dark obsidian glass interior, pedestal base, collar, and LEDs
  for (let y = 20; y <= 148; y++) {
    for (let x = 32; x <= 132; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - gY;
      const r = Math.hypot(dx, dy);

      // Sphere interior
      if (r <= gR && y <= 113) {
        const u = dx / gR, v = dy / gR;
        const rn = r / gR;
        // Deep cosmic indigo-violet cavity glowing slightly toward center
        let bg = (1 - rn) * 0.58 + 0.12;
        if (rn > 0.86) bg += (rn - 0.86) * 2.1; // subtle purple internal reflection on inner glass
        baseBuf[i] = pick(glassDark, bg, x, y, 0.55);
        baseOcc[i] = 1;
        glassMask[i] = 1;
      }

      // Flared sculpted obsidian pedestal base (y 105..146)
      if (y >= 104 && y <= 146) {
        let hw = 0;
        if (y < 114) {
          hw = 27 + (y - 104) * 0.5;
        } else if (y <= 136) {
          const t = (y - 114) / 22;
          hw = 32 + Math.pow(t, 0.85) * 9.5;
        } else {
          hw = 41.5 + (y - 136) * 0.35;
        }
        const u = dx / hw;
        const arch = Math.sqrt(Math.max(0, 1 - u * u)) * 3.8;
        if (Math.abs(u) <= 1.0 && y <= 142 + arch) {
          const nz = Math.sqrt(Math.max(0, 1 - u * u));
          let l = 0.16 + Math.max(0, -0.58 * u + 0.72 * nz) * 0.76;
          if (y < 112) {
            // Violet bounce light cast onto top collar rim from sphere
            const collar = (1 - (y - 104) / 8) * 0.25;
            baseBuf[i] = pick(glassDark, 0.4 + collar + nz * 0.3, x, y, 0.35);
          } else {
            if (Math.abs(y - 115) < 1.2 || Math.abs(y - 137) < 1.2) l -= 0.18;
            if (y > 140 + arch * 0.5) l -= 0.22;
            baseBuf[i] = pick(baseMetal, l, x, y, 0.42);
          }
          baseOcc[i] = 1;
          glassMask[i] = 0;
        }
      }
    }
  }

  // Two subtle status jewel LEDs on pedestal front
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 1) {
        baseBuf[(129 + dy) * S + (74 + dx)] = (dx === 0 && dy === 0) ? col("#d4f4ff") : col("#4c9cff");
        baseBuf[(129 + dy) * S + (90 + dx)] = (dx === 0 && dy === 0) ? col("#ffd4ff") : col("#d959ff");
      }
    }
  }

  // Central glass electrode stalk & glowing bulb sphere inside globe
  for (let y = 66; y <= 107; y++) {
    for (let x = cx - 4; x <= cx + 4; x++) {
      const u = (x - cx) / 3.8;
      if (Math.abs(u) <= 1) {
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        baseBuf[y * S + x] = pick(baseMetal, 0.28 + nz * 0.55 - u * 0.15, x, y, 0.25);
      }
    }
  }

  // Precompute deterministic plasma filament anchor angles
  const bolts = [
    { ang: -2.42, sp: 1, ph: 0.0 },
    { ang: -1.55, sp: 2, ph: 1.1 },
    { ang: -0.62, sp: 1, ph: 2.3 },
    { ang: 0.22, sp: 2, ph: 3.4 },
    { ang: 2.75, sp: 1, ph: 4.5 },
    { ang: 2.02, sp: 2, ph: 5.2 }
  ];

  function stampBolt(buf, x0, y0, x1, y1, colorIdx) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let k = 0; k <= n; k++) {
      const ix = Math.round(x0 + (x1 - x0) * k / n);
      const iy = Math.round(y0 + (y1 - y0) * k / n);
      if (ix < 4 || iy < 4 || ix >= S - 4 || iy >= S - 4) continue;
      if (!glassMask[iy * S + ix]) continue;
      // Outer purple halo (3x3 cross)
      const hC = plasmaGlow[Math.max(0, colorIdx - 2)];
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ni = (iy + oy) * S + (ix + ox);
        if (glassMask[ni] && buf[ni] !== plasmaGlow[5] && buf[ni] !== plasmaGlow[4]) {
          buf[ni] = hC;
        }
      }
      // Bright magenta-pink mid stroke & white-hot core
      buf[iy * S + ix] = plasmaGlow[colorIdx];
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const tau = Math.PI * 2;
    const t = f / 48;

    const frameBuf = new Uint32Array(baseBuf);

    // Subtle pulsing violet glow aura right around central electrode
    const corePulse = 0.5 + 0.5 * Math.sin(t * tau * 3);
    for (let y = gY - 16; y <= gY + 16; y++) {
      for (let x = cx - 16; x <= cx + 16; x++) {
        const d = Math.hypot(x - cx, y - gY);
        const i = y * S + x;
        if (d < 15 && glassMask[i]) {
          const v = clamp((1 - d / 15) * (0.72 + corePulse * 0.25), 0, 1);
          if (v > 0.22) frameBuf[i] = pick(plasmaGlow, v * 0.72, x, y, 0.35);
        }
      }
    }

    // Branching jagged plasma bolts dancing smoothly toward inner glass wall
    for (let bi = 0; bi < bolts.length; bi++) {
      const b = bolts[bi];
      const baseA = b.ang + Math.sin(t * tau * b.sp + b.ph) * 0.32;
      const segs = 8;
      let px = cx, py = gY;
      for (let s = 1; s <= segs; s++) {
        const frac = s / segs;
        const r = frac * (gR - 2.5);
        const wig = s === segs ? 0 : Math.sin(t * tau * 3 + s * 1.9 + b.ph) * 5.2;
        const jit = s === segs ? 0 : (h2(bi * 17 + s, Math.floor(f / 2)) - 0.5) * 4.2;
        const nx = cx + Math.cos(baseA) * r - Math.sin(baseA) * (wig + jit);
        const ny = gY + Math.sin(baseA) * r + Math.cos(baseA) * (wig + jit);
        const coreLevel = s > 6 ? 4 : (s % 2 === 0 ? 5 : 4);
        stampBolt(frameBuf, px, py, nx, ny, coreLevel);

        // Occasional electric fork branch
        if (s === 4 && (bi + Math.floor(f / 3)) % 2 === 0) {
          const forkA = baseA + (bi % 2 === 0 ? 0.55 : -0.55);
          const fx = nx + Math.cos(forkA) * 14;
          const fy = ny + Math.sin(forkA) * 14;
          stampBolt(frameBuf, nx, ny, fx, fy, 3);
        }
        px = nx;
        py = ny;
      }
      // Bright violet contact flare node right where lightning kisses glass!
      const ex = Math.round(px), ey = Math.round(py);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          const ni = (ey + dy) * S + (ex + dx);
          if (d <= 2.6 && glassMask[ni]) {
            frameBuf[ni] = d < 1.1 ? plasmaGlow[5] : plasmaGlow[3];
          }
        }
      }
    }

    // Center glossy glowing electrode sphere
    for (let y = gY - 8; y <= gY + 8; y++) {
      for (let x = cx - 8; x <= cx + 8; x++) {
        const d = Math.hypot(x - cx, y - gY);
        if (d <= 7.2) {
          const u = (x - cx) / 7.2, v = (y - gY) / 7.2;
          const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          frameBuf[y * S + x] = pick(plasmaGlow, 0.35 + nz * 0.65 - u * 0.12 - v * 0.15, x, y, 0.25);
        }
      }
    }

    // Crisp outer glass specular reflection curve & cool blue edge Fresnel
    for (let y = gY - gR; y <= gY + gR; y++) {
      for (let x = cx - gR; x <= cx + gR; x++) {
        const i = y * S + x;
        if (!glassMask[i]) continue;
        const u = (x - cx) / gR, v = (y - gY) / gR;
        const r = Math.hypot(u, v);
        // Thin cool-cyan Fresnel rim along outer glass edge
        if (r > 0.90) {
          const lit = -u * 0.55 - v * 0.62;
          if (lit > 0.25) frameBuf[i] = rimCyan[r > 0.95 ? 4 : 3];
          else if (lit < -0.35 && r > 0.92) frameBuf[i] = rimCyan[2];
          else if (r > 0.95) frameBuf[i] = rimCyan[1];
        }
        // Glossy top-left curved studio highlight crescent
        const spDist = Math.abs(r - 0.78);
        if (u < -0.18 && v < -0.12 && spDist < 0.065) {
          if (u > -0.78 && v > -0.76) {
            frameBuf[i] = spDist < 0.035 ? col("#ffffff") : col("#cde6ff");
          }
        }
        // Tiny oval pinpoint glare dot
        if (Math.hypot((u + 0.58) / 0.10, (v + 0.52) / 0.07) < 1.0) {
          frameBuf[i] = col("#ffffff");
        }
      }
    }

    // Composite with selective dark-indigo outer outline
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (baseOcc[i]) {
          out[i] = frameBuf[i];
          continue;
        }
        if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
          out[i] = (y > 106 || x > 118) ? outD : y < 38 ? outL : outM;
        } else if (y > 138 && baseOcc[i - S * 2]) {
          out[i] = outD;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return tesla_plasma_globe_hi;
},
function(){
const cast_iron_park_bench_hi = (() => {
  // 緑の鉄脚が優雅な公園ベンチ　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...a) { return a.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.42) {
    return r[clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1)];
  }

  // Deep classic forest-emerald Victorian cast iron
  const iron = ramp("#0a1414", "#11241f", "#1b362e", "#284d3f", "#3b6954", "#598c72", "#88b89b");
  const wood = ramp("#2e1810", "#4f2918", "#733e21", "#99572b", "#be7438", "#de944e", "#f2b96f", "#fce09d");
  const bolt = ramp("#4a3a22", "#9e7c3e", "#e8c468", "#fff0aa");
  const leafR = ramp("#6b2f10", "#a64f16", "#d97a1e", "#f2a930", "#ffd65c", "#fff1a0");
  const outD = col("#0a1414"), outM = col("#182e29"), outL = col("#335449");

  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function thickLine(x0, y0, x1, y1, r, rArr, bias = 0) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let s = 0; s <= n; s++) {
      const cx0 = x0 + (x1 - x0) * s / n;
      const cy0 = y0 + (y1 - y0) * s / n;
      const rr = Math.ceil(r);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            const sx = Math.round(cx0 + dx), sy = Math.round(cy0 + dy);
            if (sx < 4 || sy < 4 || sx >= S - 4 || sy >= S - 4) continue;
            const lum = 0.48 - (dx * 0.42 + dy * 0.58) / (r * 1.4) + bias;
            baseBuf[sy * S + sx] = pick(rArr, lum, sx, sy, 0.30);
            baseOcc[sy * S + sx] = 1;
          }
        }
      }
    }
  }

  function ironArc(cx0, cy0, rx, ry, a0, a1, r, bias = 0) {
    const n = Math.max(10, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.8));
    let px = cx0 + Math.cos(a0) * rx;
    let py = cy0 + Math.sin(a0) * ry;
    for (let k = 1; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      const nx = cx0 + Math.cos(a) * rx;
      const ny = cy0 + Math.sin(a) * ry;
      thickLine(px, py, nx, ny, r, iron, bias);
      px = nx;
      py = ny;
    }
  }

  function drawPlank(x0, x1, y0, h, shadeBias, archH = 0) {
    for (let x = x0; x <= x1; x++) {
      const u = (x - 82) / 50;
      const lift = archH ? Math.max(0, 1 - u * u * 1.9) * archH : 0;
      const py0 = Math.round(y0 - lift);
      for (let dy = 0; dy < h; dy++) {
        const y = py0 + dy;
        const v = dy / Math.max(1, h - 1);
        let l = 0.74 - v * 0.46 + shadeBias;
        const gr = vn(x * 0.065, (y + Math.sin(x * 0.07) * 2.0) * 0.78);
        l += (gr - 0.5) * 0.20;
        if (v < 0.16) l += 0.16;
        if (v > 0.84) l -= 0.26;
        if (u > 0.55) l -= (u - 0.55) * 0.24;
        if (x === x0 || x === x1) l -= 0.22;
        baseBuf[y * S + x] = pick(wood, l, x, y, 0.36);
        baseOcc[y * S + x] = 1;
      }
    }
  }

  // 1. Graceful rear arched iron crest & rear vertical legs
  ironArc(82, 65, 16, 10, Math.PI, Math.PI * 2, 2.5, 0.08);
  thickLine(82, 55, 82, 65, 2.0, iron, 0.10);
  thickLine(41, 68, 40, 134, 2.6, iron, -0.20);
  thickLine(123, 68, 124, 134, 2.6, iron, -0.24);
  thickLine(41, 123, 123, 123, 2.1, iron, -0.26);

  // 2. Clean oiled oak backrest slats
  drawPlank(35, 129, 68, 9, 0.04, 3);
  drawPlank(35, 129, 80, 9, -0.04, 1);
  drawPlank(35, 129, 92, 8, -0.14, 0);

  // 3. Perspective oak seat slats with dark shadowed slat seams
  drawPlank(33, 131, 102, 8, -0.06, 0);
  drawPlank(31, 133, 111, 8, 0.04, 0);
  drawPlank(29, 135, 120, 9, -0.02, 0);

  for (let x = 33; x <= 131; x++) {
    baseBuf[110 * S + x] = outD; baseOcc[110 * S + x] = 1;
    baseBuf[119 * S + x] = outD; baseOcc[119 * S + x] = 1;
  }

  // 4. Crisp slender Victorian cast-iron side scroll frames, armrests & feet
  for (const side of [-1, 1]) {
    const xBase = side < 0 ? 33 : 131;
    const bias = side < 0 ? 0.06 : -0.10;
    // Slight swept backrest iron post
    thickLine(xBase - side * 2, 64, xBase - side * 3, 102, 2.7, iron, bias);
    // Clean curved armrest arch
    ironArc(xBase - side * 1, 93, 6, 7, side < 0 ? Math.PI * 0.6 : -0.3, side < 0 ? Math.PI * 1.9 : Math.PI * 0.45, 2.5, bias + 0.08);
    thickLine(xBase - side * 4, 88, xBase - side * 1, 104, 2.5, iron, bias);
    // Front leg descending cleanly to flat ground pad (y = 138)
    thickLine(xBase - side * 1, 102, xBase + side * 4, 137, 3.0, iron, bias);
    // Subtle decorative S-scroll bracket tucked neatly inside leg triangle
    ironArc(xBase - side * 6, 122, 6.5, 9, side < 0 ? Math.PI * 0.5 : -0.2, side < 0 ? Math.PI * 1.7 : Math.PI * 1.1, 2.0, bias + 0.04);
    // Flared stable foot pad
    thickLine(xBase + side * 1, 138, xBase + side * 8, 138, 2.6, iron, bias - 0.08);
    // Inner rear leg angled gently down to floor
    thickLine(xBase - side * 8, 126, xBase - side * 11, 138, 2.4, iron, bias - 0.14);
    thickLine(xBase - side * 14, 138, xBase - side * 8, 138, 2.0, iron, bias - 0.14);
  }

  // Brass carriage bolts mounting wood slats to side iron straps
  for (const bx of [39, 125]) {
    for (const by of [71, 84, 95, 106, 115, 124]) {
      baseBuf[by * S + bx] = bolt[2];
      baseBuf[by * S + bx + 1] = bolt[1];
      baseBuf[(by + 1) * S + bx] = bolt[0];
    }
  }

  function drawLeaf(lx, ly, ang, scale) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const u = (dx * ca + dy * sa) / scale;
        const v = (-dx * sa + dy * ca) / scale;
        if (Math.abs(u) > 6.5) continue;
        const wid = Math.sin(clamp((u + 6.5) / 13, 0, 1) * Math.PI) * 3.8;
        if (Math.abs(v) > wid) continue;
        const sx = Math.round(lx + dx), sy = Math.round(ly + dy);
        if (sx < 4 || sy < 4 || sx >= S - 4 || sy >= S - 4) continue;
        let lum = 0.56 - v * 0.12 + (u / 12);
        if (Math.abs(v) < 0.6) lum -= 0.2;
        if (Math.abs(v) > wid - 0.85) out[sy * S + sx] = leafR[0];
        else out[sy * S + sx] = pick(leafR, lum, sx, sy, 0.35);
      }
    }
    const stx = Math.round(lx - ca * 7 * scale);
    const sty = Math.round(ly - sa * 7 * scale);
    if (stx > 4 && sty > 4 && stx < S - 4 && sty < S - 4) out[sty * S + stx] = leafR[0];
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const tau = Math.PI * 2;

    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (baseOcc[i]) {
          out[i] = baseBuf[i];
          continue;
        }
        if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
          out[i] = (y > 120 || x > 130) ? outD : y < 60 ? outL : outM;
        } else if (y > 134 && baseOcc[i - S * 2]) {
          out[i] = outD;
        }
      }
    }

    // Gentle autumn leaf drifting down onto seat slat, pausing, then floating up to loop cleanly
    let lx, ly, lang;
    if (t < 0.64) {
      const p = t / 0.64;
      const ease = 1 - Math.pow(1 - p, 2);
      lx = 112 - ease * 36 + Math.sin(p * tau * 2) * 12;
      ly = 33 + ease * 78 + Math.cos(p * tau * 2) * 3;
      lang = 0.65 + Math.sin(p * tau * 2) * 0.6;
    } else if (t < 0.80) {
      lx = 76; ly = 111; lang = 0.14;
    } else {
      const p = (t - 0.80) / 0.20;
      lx = 76 + p * 36; ly = 111 - p * 78; lang = 0.14 + p * 0.51;
    }
    drawLeaf(lx, ly, lang, 1.15);

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return cast_iron_park_bench_hi;
},
function(){
const coral_reef_sunbeams_hi = (() => {
  // 陽光が差し込む浅瀬のサンゴ礁　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...a) { return a.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.45) {
    return r[clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1)];
  }

  const water = ramp("#0f3f6b", "#165c8f", "#207db0", "#32a3cc", "#54c5de", "#86e0eb", "#baf4f5", "#e8ffff");
  const sand = ramp("#6b4426", "#996535", "#c78e4c", "#e6b96e", "#f7da92", "#fff0be");
  const pinkCoral = ramp("#571c3e", "#8a2956", "#ba3f6f", "#df6088", "#f78ca3", "#ffc2c9");
  const orangeCoral = ramp("#5e2214", "#94351b", "#c44d21", "#e66f2a", "#f79742", "#ffc970");
  const lavCoral = ramp("#3c2666", "#5e3e94", "#8460bd", "#b08ee0", "#dbc4f7");
  const kelp = ramp("#103b31", "#1d6346", "#318f58", "#58bf6a", "#9ce88c");
  const outD = col("#10253b"), outM = col("#1c4a6b"), outL = col("#55a0c4");

  const cx = 82, cy = 82, rad = 60;
  const fgBuf = new Uint32Array(S * S);
  const fgMask = new Uint8Array(S * S);
  const sandMask = new Uint8Array(S * S);
  const inDisk = new Uint8Array(S * S);

  function branch(bx0, by0, bx1, by1, r0, r1, rampArr) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx1 - bx0, by1 - by0) * 1.4));
    for (let s = 0; s <= n; s++) {
      const t = s / n;
      const px = bx0 + (bx1 - bx0) * t;
      const py = by0 + (by1 - by0) * t;
      const r = r0 + (r1 - r0) * t;
      const rr = Math.ceil(r);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            const x = Math.round(px + dx), y = Math.round(py + dy);
            if (!inDisk[y * S + x]) continue;
            const nz = Math.sqrt(Math.max(0, 1 - (d / r) * (d / r)));
            let l = 0.25 + Math.max(0, -0.52 * (dx / r) - 0.45 * (dy / r) + 0.68 * nz) * 0.72;
            l += (vn(x * 0.42, y * 0.42) - 0.5) * 0.22; // porous coral bump texture
            if (d > r - 0.9 && (dx + dy) > 0) l -= 0.28;
            fgBuf[y * S + x] = pick(rampArr, l, x, y, 0.42);
            fgMask[y * S + x] = 1;
          }
        }
      }
    }
  }

  for (let y = cy - rad; y <= cy + rad; y++) {
    for (let x = cx - rad; x <= cx + rad; x++) {
      if (Math.hypot(x - cx, y - cy) <= rad) inDisk[y * S + x] = 1;
    }
  }

  // Sandy rippled seabed floor
  for (let y = 104; y <= cy + rad; y++) {
    for (let x = cx - rad; x <= cx + rad; x++) {
      const i = y * S + x;
      if (!inDisk[i]) continue;
      const dune = 111 + Math.sin((x - 42) * 0.08) * 6.5 + Math.cos(x * 0.14) * 2.5;
      if (y >= dune) {
        const depth = clamp((y - dune) / 30, 0, 1);
        const ripple = Math.sin((y - dune) * 0.55 + Math.sin(x * 0.09) * 1.4) * 0.12;
        const grain = (h2(x, y) - 0.5) * 0.10;
        let lum = 0.76 - depth * 0.48 + ripple + grain;
        // Tiny sunlit shell/pebble specks
        if (h2(x * 3, y * 3) > 0.985) lum += 0.22;
        fgBuf[i] = pick(sand, lum, x, y, 0.45);
        fgMask[i] = 1;
        sandMask[i] = 1;
      }
    }
  }

  // Distant soft lavender branching coral in center-back
  branch(79, 118, 78, 92, 4.2, 2.5, lavCoral);
  branch(78, 102, 68, 86, 3.0, 1.8, lavCoral);
  branch(78, 99, 89, 83, 3.0, 1.8, lavCoral);

  // Lush rose-pink branching staghorn coral rising on the left
  branch(56, 118, 52, 72, 6.2, 3.6, pinkCoral);
  branch(53, 95, 36, 76, 4.6, 2.6, pinkCoral);
  branch(44, 85, 39, 64, 3.0, 1.9, pinkCoral);
  branch(52, 84, 67, 68, 4.2, 2.4, pinkCoral);
  branch(61, 75, 65, 58, 2.6, 1.7, pinkCoral);
  branch(54, 105, 38, 98, 3.6, 2.2, pinkCoral);

  // Plump ribbed orange brain coral dome on the right seabed
  const bcx = 104, bcy = 108, brx = 20, bry = 17;
  for (let y = bcy - bry; y <= bcy + bry; y++) {
    for (let x = bcx - brx; x <= bcx + brx; x++) {
      const i = y * S + x;
      if (!inDisk[i]) continue;
      const u = (x - bcx) / brx, v = (y - bcy) / bry;
      const d = Math.hypot(u, v);
      if (d <= 1.0 && y < 123) {
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        const groove = Math.sin(u * 13 + Math.sin(v * 6) * 1.8) * Math.cos(v * 10 + u * 3);
        let l = 0.24 + Math.max(0, -0.52 * u - 0.55 * v + 0.72 * nz) * 0.78 + groove * 0.16;
        if (groove < -0.55) l -= 0.22;
        fgBuf[i] = pick(orangeCoral, l, x, y, 0.42);
        fgMask[i] = 1;
        sandMask[i] = 0;
      }
    }
  }

  // Tiny orange coral starfish resting on foreground sand
  const stx = 84, sty = 123;
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const a = Math.atan2(dy, dx);
      const r = Math.hypot(dx, dy);
      const arm = 2.5 + Math.pow(Math.max(0, Math.cos(a * 5 + 0.3)), 2) * 4.2;
      if (r <= arm && inDisk[(sty + dy) * S + (stx + dx)]) {
        fgBuf[(sty + dy) * S + (stx + dx)] = r < 2.2 ? orangeCoral[4] : orangeCoral[3];
        fgMask[(sty + dy) * S + (stx + dx)] = 1;
        sandMask[(sty + dy) * S + (stx + dx)] = 0;
      }
    }
  }

  // Static swaying-base sea grass tufts behind bottom edges
  const grass = [
    { x: 35, h: 24, ph: 0.2 },
    { x: 42, h: 18, ph: 1.4 },
    { x: 123, h: 26, ph: 2.5 },
    { x: 130, h: 19, ph: 3.6 }
  ];

  // Rising underwater pearl bubbles
  const bubbles = [
    { x: 56, y0: 108, span: 72, ph: 0.05, r: 3.4 },
    { x: 64, y0: 102, span: 64, ph: 0.38, r: 2.2 },
    { x: 96, y0: 106, span: 68, ph: 0.22, r: 3.0 },
    { x: 108, y0: 100, span: 58, ph: 0.65, r: 2.0 },
    { x: 78, y0: 112, span: 74, ph: 0.80, r: 2.6 },
    { x: 48, y0: 96, span: 55, ph: 0.50, r: 1.8 }
  ];

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const tau = Math.PI * 2;
    const sway = Math.sin(t * tau);

    out.fill(0);

    // 1. Shimmering ocean water with diagonal sunlit volumetric rays
    for (let y = cy - rad - 2; y <= cy + rad + 2; y++) {
      for (let x = cx - rad - 2; x <= cx + rad + 2; x++) {
        const i = y * S + x;
        if (!inDisk[i]) {
          // Crisp ocean-tinted circular porthole rim
          if (x > 3 && y > 3 && x < S - 4 && y < S - 4) {
            if (inDisk[i - 1] || inDisk[i + 1] || inDisk[i - S] || inDisk[i + S]) {
              out[i] = y > 96 ? outD : y < 44 ? outL : outM;
            }
          }
          continue;
        }
        const depth = clamp((y - (cy - rad)) / (rad * 2), 0, 1);
        let lum = 0.88 - depth * 0.72;
        // Diagonal sun shafts shimmering softly from top-left!
        const shaftCoord = (x - 42) * 0.82 - (y - 24) * 0.56 + sway * 5;
        const beam1 = Math.max(0, Math.sin(shaftCoord * 0.19) - 0.15);
        const beam2 = Math.max(0, Math.cos((shaftCoord - 14) * 0.12) - 0.25);
        lum += (beam1 * 0.28 + beam2 * 0.18) * (1 - depth * 0.55);
        // Sparkling sunlit ripple ceiling near top inside rim
        if (y < 42) {
          const wave = Math.sin(x * 0.22 + t * tau * 2) * 2.5;
          if (y < 33 + wave) lum += 0.22;
        }
        out[i] = pick(water, lum, x, y, 0.52);

        if (fgMask[i]) {
          if (sandMask[i]) {
            // Subtle sunlit caustics flickering across sandy floor
            const caust = Math.sin((x + sway * 8) * 0.28 + y * 0.15) * Math.cos(x * 0.12 - (y - t * 6) * 0.25);
            out[i] = caust > 0.55 ? sand[4] : fgBuf[i];
          } else {
            out[i] = fgBuf[i];
          }
        }
      }
    }

    // 2. Gently swaying kelp blades in current
    for (const g of grass) {
      for (let h = 0; h < g.h; h++) {
        const frac = h / g.h;
        const gx = Math.round(g.x + Math.sin(t * tau + g.ph + frac * 2.2) * (frac * 5.2));
        const gy = 122 - h;
        const i = gy * S + gx;
        if (inDisk[i]) {
          const c = pick(kelp, 0.35 + frac * 0.45, gx, gy, 0.25);
          out[i] = c;
          if (inDisk[i + 1] && frac < 0.7) out[i + 1] = kelp[1];
        }
      }
    }

    // 3. Tiny glistening rising bubbles
    for (const b of bubbles) {
      const ph = (t + b.ph) % 1;
      const bx = b.x + Math.sin(ph * tau * 2 + b.ph * 6) * 4.5;
      const by = b.y0 - ph * b.span;
      const r = b.r * (0.72 + Math.sin(ph * Math.PI) * 0.42);
      const ix = Math.round(bx), iy = Math.round(by);
      const rr = Math.ceil(r);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          const d = Math.hypot(dx, dy);
          const ni = (iy + dy) * S + (ix + dx);
          if (!inDisk[ni]) continue;
          if (d <= r && d >= r - 0.95) out[ni] = col("#c9f7ff");
          else if (dx === -1 && dy === -1 && r > 1.8) out[ni] = col("#ffffff");
        }
      }
    }

    // Subtle crisp glass vignette specular dot on upper-left rim
    for (let k = 0; k < 14; k++) {
      const a = 3.55 + k * 0.045;
      const sx = Math.round(cx + Math.cos(a) * (rad - 2.5));
      const sy = Math.round(cy + Math.sin(a) * (rad - 2.5));
      if (inDisk[sy * S + sx]) out[sy * S + sx] = col("#e8ffff");
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return coral_reef_sunbeams_hi;
},
function(){
const straw_boater_ribbon_hi = (() => {
  // 赤いリボンのカンカン帽　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...a) { return a.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.42) {
    return r[clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1)];
  }

  const straw = ramp(
    "#472911", "#6e4219", "#945f24", "#ba7e32",
    "#d99e44", "#edbc5e", "#f7d47c", "#ffe7a3", "#fff5cc"
  );
  const ribbon = ramp(
    "#40091c", "#661028", "#911932", "#bd263b",
    "#df3c4c", "#f55e67", "#ff8d8f", "#ffc4c4"
  );
  const outD = col("#2e1810"), outM = col("#59321b"), outL = col("#8f5d32");

  const hatBuf = new Uint32Array(S * S);
  const hatOcc = new Uint8Array(S * S);

  // Subtle tilt so hat reads lively & charming like 16bit reference
  const cx = 78, brimY = 92, brimRx = 60, brimRy = 23;
  const crownTopY = 47, crownRx = 37, crownRy = 14;

  // 1. Flat broad sunlit straw brim with thick braided rim edge
  for (let y = Math.floor(brimY - brimRy - 2); y <= Math.ceil(brimY + brimRy + 8); y++) {
    for (let x = Math.floor(cx - brimRx - 2); x <= Math.ceil(cx + brimRx + 2); x++) {
      const ux = (x - cx) / brimRx;
      const uy = (y - brimY) / brimRy;
      const r = Math.hypot(ux, uy);
      if (r <= 1.0) {
        const i = y * S + x;
        // Braided concentric straw weave pattern
        const ang = Math.atan2(uy, ux);
        const coil = Math.sin(r * 38) * 0.14;
        const plait = Math.sin(ang * 44 + Math.floor(r * 11) * 1.6) * 0.08;
        let lum = 0.62 - ux * 0.18 - uy * 0.14 + coil + plait + (vn(x * 0.25, y * 0.25) - 0.5) * 0.1;
        // Cast shadow from crown onto right/rear-left brim
        const cDist = Math.hypot((x - (cx + 4)) / (crownRx + 8), (y - (brimY + 1)) / (crownRy + 6));
        if (cDist < 1.08) lum -= 0.28 * (1 - cDist / 1.08);
        if (r > 0.90) lum -= 0.14;
        hatBuf[i] = pick(straw, lum, x, y, 0.42);
        hatOcc[i] = 1;
      } else {
        // Thick underside brim thickness lip along front curve
        const uy2 = (y - (brimY + 5.4)) / brimRy;
        if (uy2 > 0 && Math.hypot(ux, uy2) <= 1.0) {
          const i = y * S + x;
          hatBuf[i] = pick(straw, 0.22 - ux * 0.16 + Math.sin(x * 0.8) * 0.06, x, y, 0.35);
          hatOcc[i] = 1;
        }
      }
    }
  }

  // 2. Vertical flat-topped cylindrical boater crown + crimson grosgrain ribbon band
  for (let y = Math.floor(crownTopY - crownRy - 1); y <= Math.ceil(brimY + 17); y++) {
    for (let x = Math.floor(cx - crownRx - 2); x <= Math.ceil(cx + crownRx + 2); x++) {
      const ux = (x - cx) / crownRx;
      if (Math.abs(ux) > 1.0) continue;
      const topArc = Math.sqrt(Math.max(0, 1 - ux * ux)) * crownRy;
      const botArc = Math.sqrt(Math.max(0, 1 - ux * ux)) * (crownRy * 1.06);
      const yBot = brimY - 1 + botArc;
      const yTop = crownTopY + topArc;
      if (y > yBot) continue;

      const i = y * S + x;
      // Flat top crown oval
      const uyTop = (y - crownTopY) / crownRy;
      if (Math.hypot(ux, uyTop) <= 1.0) {
        const r = Math.hypot(ux, uyTop);
        const ang = Math.atan2(uyTop, ux);
        const weave = Math.sin(r * 30) * 0.13 + Math.sin(ang * 36 + Math.floor(r * 8)) * 0.08;
        let lum = 0.72 - ux * 0.18 - uyTop * 0.15 + weave;
        if (r > 0.88) lum += 0.06; // subtle crisp sunlit top edge rim
        hatBuf[i] = pick(straw, lum, x, y, 0.40);
        hatOcc[i] = 1;
        continue;
      }

      if (y >= yTop) {
        const nz = Math.sqrt(Math.max(0, 1 - ux * ux));
        const bandTop = yBot - 16;
        if (y >= bandTop) {
          // Satin crimson grosgrain ribbon wrapped cleanly around crown base!
          const bv = (y - bandTop) / 16;
          let lum = 0.22 + Math.max(0, -0.52 * ux + 0.74 * nz) * 0.78;
          // Horizontal silky sheen band
          lum += Math.sin(bv * Math.PI) * 0.16;
          // Subtle fine vertical grosgrain rib ridges
          lum += Math.sin(x * 1.8) * 0.03;
          // Darker top/bottom stitched ribbon edges
          if (bv < 0.12 || bv > 0.88) lum -= 0.18;
          hatBuf[i] = pick(ribbon, lum, x, y, 0.36);
        } else {
          // Vertical woven straw crown wall
          const weave = Math.sin((y - yTop) * 1.35) * 0.10 + Math.sin(x * 0.75 + Math.floor((y - yTop) / 3) * 1.5) * 0.08;
          let lum = 0.22 + Math.max(0, -0.56 * ux + 0.74 * nz) * 0.74 + weave;
          // Soft shadow right above red ribbon lip
          if (y > bandTop - 3) lum -= 0.14;
          hatBuf[i] = pick(straw, lum, x, y, 0.42);
        }
        hatOcc[i] = 1;
      }
    }
  }

  // Sculpted bow knot sitting on front-right edge of ribbon band
  function drawRibbonPoly(buf, occ, pts, litBias) {
    let minY = 999, maxY = -999;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let k = 0; k < pts.length; k++) {
        const a = pts[k], b = pts[(k + 1) % pts.length];
        if ((a[1] <= y) !== (b[1] <= y)) {
          xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(4, Math.floor(xs[k]));
        const x1 = Math.min(S - 5, Math.ceil(xs[k + 1]));
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          const sheen = Math.sin((x + y * 0.6) * 0.22) * 0.16;
          buf[i] = pick(ribbon, 0.56 + litBias + sheen, x, y, 0.32);
          occ[i] = 1;
        }
      }
    }
  }

  const wBuf = new Uint32Array(S * S);
  const wOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const tau = Math.PI * 2;
    const w1 = Math.sin(tau * f / 48);
    const w2 = Math.sin(tau * f / 48 - 1.1);

    wBuf.set(hatBuf);
    wOcc.set(hatOcc);

    // Bow loops resting cleanly against crown side-front
    drawRibbonPoly(wBuf, wOcc, [[86, 94], [74, 86], [71, 95], [84, 102]], 0.10);
    drawRibbonPoly(wBuf, wOcc, [[95, 95], [111, 88], [114, 97], [97, 103]], -0.02);

    // Two fluttering ribbon tails cascading smoothly over brim down-right!
    // Tail A (longer lower ribbon sweeping down-right with swallowtail notch)
    const ta = [];
    const tb = [];
    for (let s = 0; s <= 10; s++) {
      const p = s / 10;
      const flutter = Math.pow(p, 1.35) * w1 * 7.5;
      const cxA = 96 + p * 26 + flutter;
      const cyA = 100 + p * 38;
      const halfW = 4.2 + p * 1.4;
      ta.push([cxA - halfW, cyA]);
      tb.push([cxA + halfW, cyA]);
    }
    const tailAPoly = ta.concat([[ta[10][0] + 6, ta[10][1] - 5]], tb.slice().reverse());
    drawRibbonPoly(wBuf, wOcc, tailAPoly, -0.06);

    // Tail B (shorter airy upper ribbon dancing slightly higher)
    const tc = [];
    const td = [];
    for (let s = 0; s <= 8; s++) {
      const p = s / 8;
      const flutter = Math.pow(p, 1.4) * w2 * 9.5;
      const cxB = 98 + p * 34 + flutter * 0.6;
      const cyB = 99 + p * 23 + flutter * 0.4;
      const halfW = 3.8 + p * 1.0;
      tc.push([cxB - halfW, cyB]);
      td.push([cxB + halfW, cyB]);
    }
    const tailBPoly = tc.concat([[tc[8][0] + 4.5, tc[8][1] - 4]], td.slice().reverse());
    drawRibbonPoly(wBuf, wOcc, tailBPoly, 0.14);

    // Center plump satin bow knot
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (dx * dx / 25 + dy * dy / 25 <= 1) {
          const sx = 92 + dx, sy = 96 + dy;
          const l = 0.45 - dx * 0.08 - dy * 0.09;
          wBuf[sy * S + sx] = pick(ribbon, l, sx, sy, 0.25);
          wOcc[sy * S + sx] = 1;
        }
      }
    }

    // Selective warm brown-umber outline
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (wOcc[i]) {
          out[i] = wBuf[i];
          continue;
        }
        if (wOcc[i - 1] || wOcc[i + 1] || wOcc[i - S] || wOcc[i + S]) {
          out[i] = (y > 106 || x > 120) ? outD : y < 56 ? outL : outM;
        } else if (y > 108 && wOcc[i - S * 2]) {
          out[i] = outD;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return straw_boater_ribbon_hi;
},
function(){
const layered_iced_latte_hi = (() => {
  // 二層に分かれたアイスカフェラテ　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...a) { return a.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.42) {
    return r[clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1)];
  }

  const milk = ramp("#8d8b9e", "#b8b4c2", "#dcd5d4", "#f0e7db", "#fbf4ea", "#ffffff");
  const swirl = ramp("#4a2618", "#6e3b22", "#965834", "#bc7e52", "#dcb087", "#f2dbc4");
  const espresso = ramp("#1f0e0d", "#331612", "#4d231a", "#6b3322", "#8a482d", "#ad653f");
  const glass = ramp("#526c87", "#7d9db8", "#a8c7de", "#cfe4f2", "#edf7fc", "#ffffff");
  const ice = ramp("#5e8eb0", "#8ec0de", "#bde4f5", "#e2f6fc", "#ffffff");
  const strawRed = ramp("#611322", "#a82433", "#e34248", "#ff807d");
  const strawWhite = ramp("#a3adc2", "#dbe3f0", "#ffffff");
  const outD = col("#222130"), outM = col("#424d66"), outL = col("#768fa8");

  const cx = 82, topY = 48, botY = 144;
  function cupHalfW(y) {
    const t = clamp((y - topY) / (botY - topY), 0, 1);
    return 33 - t * 6.5;
  }

  // Static cold glass condensation droplets placed along exterior wall
  const drops = [
    [56, 74], [58, 92], [59, 108], [62, 121], [105, 81],
    [102, 104], [99, 118], [72, 116], [89, 109], [66, 88]
  ];

  // Helper: draw beveled translucent ice cube at (ix, iy) rotated gently
  function drawIce(buf, ix, iy, sz, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.ceil(sz * 1.45);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (Math.abs(lx) > sz || Math.abs(ly) > sz) continue;
        const px = Math.round(ix + dx), py = Math.round(iy + dy);
        if (px < 4 || py < 4 || px >= S - 4 || py >= S - 4) continue;
        const maxC = Math.max(Math.abs(lx), Math.abs(ly));
        let l = 0.56 - (lx + ly) / (sz * 3.0);
        if (maxC > sz - 1.5) l = (lx + ly < 0) ? 0.96 : 0.25; // crisp beveled edge
        else if (lx < -sz * 0.25 && ly < -sz * 0.15) l += 0.22; // internal glare facet
        buf[py * S + px] = pick(ice, l, px, py, 0.30);
      }
    }
  }

  // Helper: candy-striped straw segment
  function drawStraw(buf, occ, sx0, sy0, sx1, sy1, rad, sway) {
    const x1 = sx1 + sway;
    const dx = x1 - sx0, dy = sy1 - sy0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const px = -uy, py = ux;
    const n = Math.ceil(len * 1.3);
    for (let k = 0; k <= n; k++) {
      const cx0 = sx0 + ux * (k / n) * len;
      const cy0 = sy0 + uy * (k / n) * len;
      for (let o = -rad; o <= rad; o++) {
        const ix = Math.round(cx0 + px * o);
        const iy = Math.round(cy0 + py * o);
        if (ix < 4 || iy < 4 || ix >= S - 4 || iy >= S - 4) continue;
        const u = o / rad;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        // Diagonal red-and-white spiral stripe
        const stripe = ((k * 0.22 + o * 0.38) % 2 + 2) % 2;
        const l = 0.28 + Math.max(0, -0.5 * u + 0.78 * nz) * 0.7;
        buf[iy * S + ix] = stripe < 0.85 ? pick(strawRed, l, ix, iy, 0.22) : pick(strawWhite, l, ix, iy, 0.2);
        occ[iy * S + ix] = 1;
      }
    }
  }

  const wBuf = new Uint32Array(S * S);
  const wOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const tau = Math.PI * 2;
    const sway = Math.sin(t * tau) * 1.6;
    const iceBob1 = Math.sin(t * tau) * 2.1;
    const iceBob2 = Math.sin(t * tau + 2.1) * 1.8;
    const iceBob3 = Math.sin(t * tau + 4.2) * 1.6;

    wBuf.fill(0);
    wOcc.fill(0);

    // 1. Straw upper section rising from right-center of cup
    drawStraw(wBuf, wOcc, 89, 54, 102, 22, 4.2, sway);

    // 2. Back glass rim ellipse interior
    for (let y = topY - 7; y <= topY + 6; y++) {
      for (let x = cx - 34; x <= cx + 34; x++) {
        const u = (x - cx) / 33, v = (y - topY) / 6.5;
        if (u * u + v * v <= 1.0) {
          const i = y * S + x;
          if (!wOcc[i]) {
            wBuf[i] = pick(glass, 0.45 + v * 0.25 - u * 0.2, x, y, 0.28);
            wOcc[i] = 1;
          }
        }
      }
    }

    // 3. Iced latte tumbler glass walls & rich two-layer beverage
    for (let y = topY; y <= botY + 5; y++) {
      const hw = cupHalfW(y);
      for (let x = cx - 36; x <= cx + 36; x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        const botArc = Math.sqrt(Math.max(0, 1 - u * u)) * 5.2;
        if (y > botY - 1 + botArc) continue;

        const i = y * S + x;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        const innerU = (x - cx) / (hw - 4.2);

        // Heavy crystal glass base rim at bottom
        if (y > botY - 12 + botArc * 0.5) {
          let gl = 0.36 + nz * 0.42 - u * 0.14;
          if (y > botY - 7 + botArc * 0.6) gl += 0.18;
          wBuf[i] = pick(glass, gl, x, y, 0.35);
          wOcc[i] = 1;
          continue;
        }

        // Outer glass wall edges
        if (Math.abs(innerU) >= 1.0) {
          let gl = 0.38 + nz * 0.4 - u * 0.22;
          if (u < -0.82 && u > -0.96) gl += 0.35;
          wBuf[i] = pick(glass, gl, x, y, 0.28);
          wOcc[i] = 1;
          continue;
        }

        // Liquid meniscus surface top (y ~ 56)
        const surfY = 56 + Math.sin(u * 3 + t * tau) * 1.4;
        if (y < surfY) {
          // Clear airy top rim above iced coffee
          wBuf[i] = pick(glass, 0.68 - Math.abs(u) * 0.22, x, y, 0.28);
          wOcc[i] = 1;
          continue;
        }

        // Dreamy marble boundary separating cold milk bottom & espresso top!
        const cloud = vn((x - cx) * 0.085 + Math.sin(t * tau) * 0.35, y * 0.11) * 15;
        const layerY = 92 + Math.sin(innerU * 2.8 + t * tau) * 4.5 + (cloud - 7.5);
        const shadeX = Math.max(0, -0.45 * innerU + 0.72 * nz);

        if (y > layerY + 8) {
          // Bottom cold velvety milk layer
          wBuf[i] = pick(milk, 0.34 + shadeX * 0.64, x, y, 0.40);
        } else if (y > layerY - 7) {
          // Swirling marbled caramel café-au-lait gradient!
          const mFrac = (y - (layerY - 7)) / 15;
          wBuf[i] = pick(swirl, clamp(mFrac * 0.85 + shadeX * 0.18, 0, 1), x, y, 0.48);
        } else {
          // Rich dark espresso layer at top
          wBuf[i] = pick(espresso, 0.24 + shadeX * 0.66 - (y - surfY) * 0.004, x, y, 0.42);
        }
        // Subtle foam highlights hugging espresso meniscus
        if (y >= surfY && y <= surfY + 3.5 && vn(x * 0.35, y * 0.35) > 0.35) {
          wBuf[i] = pick(swirl, 0.72 + shadeX * 0.2, x, y, 0.3);
        }
        wOcc[i] = 1;
      }
    }

    // 4. Translucent floating ice cubes bobbing inside espresso top half
    drawIce(wBuf, 68, 70 + iceBob1, 8.2, -0.22 + iceBob1 * 0.03);
    drawIce(wBuf, 95, 68 + iceBob2, 7.6, 0.25 + iceBob2 * 0.03);
    drawIce(wBuf, 81, 80 + iceBob3, 7.2, -0.08 + iceBob3 * 0.02);

    // 5. Crisp vertical glass reflection ribbon, front rim lip & condensation droplets
    for (let y = topY + 2; y <= botY - 5; y++) {
      const hw = cupHalfW(y);
      const gx = Math.round(cx - hw + 7);
      const gx2 = Math.round(cx + hw - 6);
      if (y > topY + 5 && y < botY - 12) {
        wBuf[y * S + gx] = col("#ffffff");
        wBuf[y * S + gx + 1] = col("#e0f4fc");
        if (y % 2 === 0) wBuf[y * S + gx2] = col("#d4eefc");
      }
    }
    // Front curved rim bevel highlight
    for (let x = cx - 33; x <= cx + 33; x++) {
      const u = (x - cx) / 33;
      const ry = Math.round(topY + Math.sqrt(Math.max(0, 1 - u * u)) * 6.2);
      wBuf[ry * S + x] = col("#ffffff");
      wBuf[(ry + 1) * S + x] = glass[3];
    }
    for (const [dx, dy] of drops) {
      wBuf[dy * S + dx] = col("#f5fcff");
      wBuf[(dy + 1) * S + dx] = glass[1];
    }

    // 6. Selective outline
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (wOcc[i]) {
          out[i] = wBuf[i];
          continue;
        }
        if (wOcc[i - 1] || wOcc[i + 1] || wOcc[i - S] || wOcc[i + S]) {
          out[i] = (y > 122 || x > 110) ? outD : y < 44 ? outL : outM;
        } else if (y > 138 && wOcc[i - S * 2]) {
          out[i] = outD;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return layered_iced_latte_hi;
}
]);
