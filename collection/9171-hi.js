window.pixelBatch("9171-hi",[
function(){
const equip_chainmail_shirt_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N); // 1=leather/other, 2=mail ring metal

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
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, amt = 0.35) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  const INK = col("#181e2c");
  const MAIL = ["#181f2e", "#2b354a", "#44526e", "#637596", "#879bb8", "#b3c5db", "#e0eaf7", "#ffffff"].map(col);
  const LEATHER = ["#261510", "#45281c", "#6b3e28", "#915836", "#b87a4e"].map(col);
  const BRASS = ["#543412", "#8f5e20", "#c99232", "#f2c85c", "#fff3b0"].map(col);
  const HOLE = col("#121724");

  const cx = 82;
  // Determine if (x, y) is inside hauberk shirt silhouette
  function inShirt(x, y) {
    if (y < 28 || y > 136) return false;
    // Neck scoop cutout
    if (y < 41) {
      const nu = (x - cx) / 19;
      const ny = (y - 28) / 13;
      if (nu * nu + ny * ny < 0.92 && y >= 28) return false;
    }
    // Shoulders & short sleeves (y=28..76)
    if (y < 42) {
      const hw = 42 + (y - 28) * 1.4;
      return Math.abs(x - cx) <= hw;
    }
    if (y < 76) {
      const t = (y - 42) / 34;
      const sleeveHW = 62 - t * 4;
      if (Math.abs(x - cx) <= sleeveHW) {
        // Underarm indent creating crisp short sleeves
        if (y > 60 && Math.abs(x - cx) > 38 && Math.abs(x - cx) < 46) return y < 68;
        return true;
      }
      return false;
    }
    // Torso widening slightly into chainmail skirt with scalloped hem
    const t = (y - 76) / 60;
    const hw = 39 + t * 8;
    if (Math.abs(x - cx) > hw) return false;
    const hemWave = Math.sin((x - cx) * 0.38) * 3.2;
    if (y > 132 + hemWave) return false;
    return true;
  }

  // Real interlocking steel chainmail rings rendered pixel by pixel with 3D torus shading!
  for (let y = 26; y <= 140; y++) {
    for (let x = 16; x <= N - 16; x++) {
      if (!inShirt(x, y)) continue;
      // 3D cylindrical torso volume + shoulder light
      const u = (x - cx) / (y < 72 ? 60 : 44);
      const v = (y - 75) / 56;
      const fold = Math.sin(u * 9.5 + (y > 90 ? (y - 90) * 0.05 : 0)) * 0.10;
      const bodyLight = 0.25 + 0.56 * Math.sqrt(Math.max(0.08, 1 - u * u * 0.72)) - u * 0.22 - v * 0.12 + fold;

      // Neck / sleeve / hem dark leather edging trim
      const isTrim =
        !inShirt(x, y - 3) && y < 48 ||
        (y >= 68 && y <= 76 && Math.abs(x - cx) > 44 && !inShirt(x, y + 4)) ||
        !inShirt(x, y + 3) && y > 125;
      if (isTrim) {
        baseBuf[y * N + x] = pick(LEATHER, 0.28 + bodyLight * 0.55 + (hash(x, y) - 0.5) * 0.1, x, y, 0.32);
        baseMask[y * N + x] = 1;
        continue;
      }

      // Compute interlocking ring cell (alternating rows offset by half pitch!)
      const rowH = 5;
      const colW = 6;
      const row = Math.floor(y / rowH);
      const rx = ((x + (row & 1) * 3) % colW) - colW * 0.5 + 0.5;
      const ry = (y % rowH) - rowH * 0.5 + 0.5;
      const dist = Math.hypot(rx / 2.6, ry / 2.2);

      if (dist > 0.42 && dist < 1.06) {
        // Metallic curved ring pixel! Top-left side catches bright specular glint
        const ringLight = Math.max(0, 0.5 - rx * 0.15 - ry * 0.20 + (1 - Math.abs(dist - 0.74) * 3) * 0.26);
        baseBuf[y * N + x] = pick(MAIL, bodyLight * 0.65 + ringLight * 0.55, x, y, 0.22);
        baseMask[y * N + x] = 2;
      } else {
        // Dark hollow interior gap between steel links
        baseBuf[y * N + x] = dist <= 0.42 ? HOLE : MAIL[0];
        baseMask[y * N + x] = 1;
      }
    }
  }

  // Heavy leather belt wrapping waist (y=96..107) with stitching, brass buckle & studs
  for (let y = 96; y <= 107; y++) {
    for (let x = 40; x <= 124; x++) {
      if (!inShirt(x, y)) continue;
      const u = (x - cx) / 42;
      const stitch = (y === 98 || y === 105) && (x % 4 < 2);
      const lum = 0.26 + 0.46 * Math.sqrt(Math.max(0.1, 1 - u * u * 0.65)) - u * 0.2 + (hash(x, y) - 0.5) * 0.1;
      baseBuf[y * N + x] = stitch ? LEATHER[4] : pick(LEATHER, lum, x, y, 0.32);
      baseMask[y * N + x] = 1;
    }
  }
  // Belt buckle
  for (let y = 94; y <= 109; y++) {
    for (let x = cx - 9; x <= cx + 9; x++) {
      const inner = Math.abs(x - cx) < 5 && y >= 97 && y <= 106;
      if (inner && !(Math.abs(x - cx) <= 1 && y >= 100 && y <= 103)) {
        if (Math.abs(x - cx) <= 1 && y <= 102) baseBuf[y * N + x] = BRASS[3];
        else continue;
      } else {
        baseBuf[y * N + x] = pick(BRASS, 0.58 - (x - cx) * 0.04 - (y - 101) * 0.04, x, y, 0.2);
      }
      baseMask[y * N + x] = 1;
    }
  }
  // Belt brass holes
  for (const hx of [56, 62, 68, 96, 102, 108]) {
    baseBuf[101 * N + hx] = HOLE;
    baseBuf[102 * N + hx] = HOLE;
    baseBuf[101 * N + hx + 1] = HOLE;
  }

  // Neck lace cords crossing collar opening
  for (let dy = 0; dy < 16; dy++) {
    const y = 41 + dy;
    const xl = cx - 5 + Math.round(Math.sin(dy * 0.8) * 3.5);
    const xr = cx + 5 - Math.round(Math.sin(dy * 0.8) * 3.5);
    baseBuf[y * N + xl] = LEATHER[4];
    baseBuf[y * N + xr] = LEATHER[3];
  }

  // Outer outline
  const cp = new Uint8Array(baseMask);
  for (let y = 12; y < N - 12; y++) {
    for (let x = 12; x < N - 12; x++) {
      const i = y * N + x;
      if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) baseBuf[i] = INK;
    }
  }
  const pxIdx = [], pxVal = [], pxTag = [];
  for (let i = 0; i < N * N; i++) if (baseBuf[i]) { pxIdx.push(i); pxVal.push(baseBuf[i]); pxTag.push(baseMask[i]); }
  const P_IDX = Int32Array.from(pxIdx);
  const P_VAL = Uint32Array.from(pxVal);
  const P_TAG = Uint8Array.from(pxTag);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2);

    out.fill(0);
    for (let k = 0; k < P_IDX.length; k++) {
      const i = P_IDX[k];
      const x = i % N;
      const y0 = (i / N) | 0;
      const y = y0 + bob;
      let c = P_VAL[k];
      if (P_TAG[k] === 2) {
        // Gentle rippling metallic shimmer flowing across interlocking rings!
        const wave = Math.sin((x * 0.08 + y0 * 0.06) - ph * 2);
        if (wave > 0.88) c = MAIL[7];
        else if (wave > 0.65) c = mix(c, MAIL[6], 0.48);
      }
      out[y * N + x] = c;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_chainmail_shirt_hi;
},
function(){
const equip_wizard_robe_blue_hi = (() => {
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

  const INK = col("#0b122b");
  const ROBE = ["#0d1942", "#142a6b", "#1d4199", "#2a5ec4", "#4380de", "#6ea6f2", "#a8cffc"].map(col);
  const GOLD = ["#593510", "#965e1c", "#d1932e", "#f5c954", "#fff2a3", "#ffffff"].map(col);
  const INNER = col("#070c22");

  const cx = 82;
  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function paintRobe(ph) {
    buf.fill(0);
    mask.fill(0);
    const swayAmt = Math.sin(ph) * 4.5;

    for (let y = 22; y <= 142; y++) {
      const t = (y - 22) / 120;
      const sway = t > 0.35 ? Math.sin(ph - t * 2.4) * (t - 0.35) * 9 : 0;

      // Wide dramatic wizard bell sleeves on upper half (y=28..96)
      let halfW = 0;
      if (y < 40) halfW = 28 + (y - 22) * 1.4;
      else if (y < 86) halfW = 52 + (y - 40) * 0.25;
      else halfW = 36 + (y - 86) * 0.32;

      for (let x = Math.round(cx - halfW + sway); x <= Math.round(cx + halfW + sway); x++) {
        if (x < 10 || x >= N - 10) continue;
        const rx = x - (cx + sway);
        const ax = Math.abs(rx);

        // Deep V-neck dark collar opening at top
        if (y < 60 && ax < (60 - y) * 0.42) {
          if (y < 24) continue;
          const isNeckTrim = ax > (60 - y) * 0.42 - 3.6;
          buf[y * N + x] = isNeckTrim ? pick(GOLD, 0.56 - (rx / 20) * 0.25, x, y, 0.22) : INNER;
          mask[y * N + x] = 1;
          continue;
        }
        // Tapered underarm separation separating bell sleeves from skirt
        if (y >= 74 && y < 90) {
          const gapInner = 34 + (y - 74) * 0.2;
          const gapOuter = 40 + (y - 74) * 0.35;
          if (ax > gapInner && ax < gapOuter && y > 78) continue;
        }
        // Hem drape wave at bottom
        if (y > 134) {
          const hem = Math.sin(rx * 0.14 + ph) * 3.5;
          if (y > 138 + hem) continue;
        }

        // Gold embroidery trims along cuffs, front center seam, shoulder seams & hem
        const isSleeveCuff = y >= 72 && y <= 88 && ax > halfW - 6.5;
        const isBottomHem = y > 128 + Math.sin(rx * 0.14 + ph) * 3.5;
        const isCenterTrim = y >= 60 && ax < 3.6;
        const isOuterTrim = y >= 86 && ax > halfW - 4.2;
        const isBelt = y >= 75 && y <= 80 && ax <= 35;

        if (isBelt) {
          const braid = Math.sin(x * 0.9 + y * 0.9) * 0.14;
          buf[y * N + x] = pick(GOLD, 0.52 - (rx / 36) * 0.24 + braid, x, y, 0.28);
          mask[y * N + x] = 1;
          continue;
        }
        if (isSleeveCuff || isBottomHem || isCenterTrim || isOuterTrim) {
          const sheen = Math.sin((x + y) * 0.18 + ph) * 0.1;
          buf[y * N + x] = pick(GOLD, 0.56 - (rx / 55) * 0.22 + sheen, x, y, 0.28);
          mask[y * N + x] = 1;
          continue;
        }

        // Rich velvety royal blue robe shading with flowing vertical cloth folds
        const u = rx / Math.max(1, halfW);
        const fold = Math.sin(rx * 0.20 + Math.sin(ph - t * 2) * 0.45 * (t > 0.35 ? 1 : 0)) * 0.18;
        const weave = (vnoise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (((x + y) & 1) ? 0.025 : -0.025);
        const l = 0.34 - u * 0.20 + fold - t * 0.08 + weave;
        buf[y * N + x] = pick(ROBE, l, x, y, 0.42);
        mask[y * N + x] = 1;
      }
    }

    // Dangling golden waist cord tassels swaying softly
    for (const s of [-1, 1]) {
      const tx0 = cx + s * 6;
      const swayT = Math.sin(ph - 0.7) * 2.5;
      for (let i = 0; i < 20; i++) {
        const py = 80 + i;
        const px = Math.round(tx0 + (i / 20) * (s * 4 + swayT));
        buf[py * N + px] = GOLD[3];
        buf[py * N + px + 1] = GOLD[1];
        if (i >= 16) {
          buf[py * N + px - 1] = GOLD[4];
          buf[py * N + px + 2] = GOLD[2];
        }
      }
    }

    // Embroidered golden stars & crescent moon on robe chest & skirt
    const twinkle = Math.sin(ph * 2);
    const stars = [
      [cx - 18, 52, 3], [cx + 21, 50, 2], [cx - 32, 68, 2],
      [cx + 35, 67, 2], [cx - 19, 102, 4], [cx + 18, 112, 3], [cx - 12, 120, 2]
    ];
    for (let s = 0; s < stars.length; s++) {
      const [sx0, sy0, sr] = stars[s];
      const sway = sy0 > 64 ? Math.sin(ph - ((sy0 - 22) / 120) * 2.4) * ((sy0 - 22) / 120 - 0.35) * 9 : 0;
      const sx = Math.round(sx0 + sway), sy = sy0;
      const bright = Math.sin(ph * 2 + s * 1.3) > 0.55;
      for (let d = -sr; d <= sr; d++) {
        const cc = bright && Math.abs(d) <= 1 ? GOLD[5] : Math.abs(d) <= 1 ? GOLD[4] : GOLD[3];
        buf[sy * N + sx + d] = cc;
        buf[(sy + d) * N + sx] = cc;
      }
    }
    // Small embroidered golden crescent on right chest
    const mx = cx + 19, my = 62;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 25 && (dx - 3) * (dx - 3) + (dy - 1) * (dy - 1) > 18) {
          buf[(my + dy) * N + (mx + dx)] = GOLD[dy < 0 ? 4 : 2];
        }
      }
    }

    // Crisp outer outline
    const cp = new Uint8Array(mask);
    for (let y = 12; y < N - 12; y++) {
      for (let x = 12; x < N - 12; x++) {
        const i = y * N + x;
        if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) buf[i] = INK;
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    paintRobe(ph);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_wizard_robe_blue_hi;
},
function(){
const equip_iron_gloves_hi = (() => {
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

  const INK = col("#151c2e");
  const STEEL = ["#1e2538", "#323d59", "#4e5f82", "#7186ad", "#9ab0d1", "#c9d9ee", "#f2f7ff", "#ffffff"].map(col);
  const BRASS = ["#523310", "#8c5b1e", "#c48a32", "#f0c659", "#fff2a8"].map(col);
  const LEATHER = ["#211412", "#3b241d", "#5c392a", "#80513b"].map(col);
  const WHITE = col("#ffffff");

  function setP(b, m, x, y, c, tag = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x >= N - 8 || y >= N - 8) return;
    b[y * N + x] = c;
    m[y * N + x] = tag;
  }
  function buildGauntlet(cx, mirror) {
    const b = new Uint32Array(N * N);
    const m = new Uint8Array(N * N); // 1=leather/brass, 2=steel plate

    // 1. Flared wrist cuff (y=86..134)
    for (let y = 86; y <= 134; y++) {
      const t = (y - 86) / 48;
      const hw = 19 + t * 5;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        const u = dx / hw;
        const z = Math.sqrt(Math.max(0.08, 1 - u * u * 0.72));
        const x = cx + dx;
        if (y >= 127) {
          setP(b, m, x, y, pick(LEATHER, 0.25 + 0.48 * z - u * 0.2, x, y, 0.3), 1);
        } else {
          const ridge = (y === 88 || y === 124) ? 0.2 : 0;
          const seam = y === 96 || y === 106;
          const l = seam ? 0.14 : 0.20 + 0.56 * z - u * 0.24 - t * 0.08 + ridge + (vnoise(x * 0.25, y * 0.25) - 0.5) * 0.08;
          setP(b, m, x, y, pick(STEEL, l, x, y, 0.35), 2);
        }
      }
    }
    // Dark leather wrist strap & brass buckle on cuff
    for (let y = 109; y <= 115; y++) {
      for (let dx = -19; dx <= 19; dx++) {
        setP(b, m, cx + dx, y, pick(LEATHER, 0.45 - dx * 0.015, cx + dx, y, 0.3), 1);
      }
    }
    for (let y = 107; y <= 117; y++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) < 3 && y >= 110 && y <= 114) continue;
        setP(b, m, cx + dx, y, pick(BRASS, 0.58 - dx * 0.05 - (y - 112) * 0.05, cx + dx, y, 0.2), 1);
      }
    }
    // Brass rivets on cuff rim
    for (const rx of [-14, 0, 14]) {
      for (const ry of [92, 122]) {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          setP(b, m, cx + rx + dx, ry + dy, dx < 0 && dy < 0 ? WHITE : BRASS[2], 1);
        }
      }
    }

    // 2. Layered overlapping metacarpal hand plates (y=58..87)
    for (let y = 58; y <= 87; y++) {
      const t = (y - 58) / 29;
      const hw = 21 - t * 2;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        const u = dx / hw;
        const z = Math.sqrt(Math.max(0.08, 1 - u * u * 0.72));
        const plateIdx = Math.floor((y - 58) / 8);
        const isEdge = (y - 58) % 8 === 0;
        const isKnuckle = y >= 58 && y <= 65;
        const peak = isKnuckle ? Math.cos(u * Math.PI * 1.5) * 0.16 : 0;
        const l = isEdge ? 0.12 : 0.22 + 0.58 * z - u * 0.22 + peak + ((plateIdx & 1) ? 0.06 : -0.04);
        setP(b, m, cx + dx, y, pick(STEEL, l, cx + dx, y, 0.34), 2);
      }
    }

    // 3. Articulated armored fingers (4 distinct curved metal-plated fingers)
    const fOffsets = [-14, -5, 4, 13];
    const fLens = [26, 30, 28, 22];
    for (let f = 0; f < 4; f++) {
      const fx = cx + fOffsets[f];
      const fLen = fLens[f];
      for (let dy = 0; dy <= fLen; dy++) {
        const y = 60 - dy;
        const hw = 4.2 - (dy / fLen) * 0.7;
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.abs(dx) > hw) continue;
          const joint = dy === 9 || dy === 18;
          const u = dx / 4.2;
          const z = Math.sqrt(Math.max(0.05, 1 - u * u));
          const l = joint ? 0.12 : 0.22 + 0.62 * z - u * 0.24 + (dy > fLen - 5 ? 0.14 : 0);
          setP(b, m, fx + dx, y, pick(STEEL, l, fx + dx, y, 0.3), 2);
        }
      }
    }
    // 4. Side armored thumb
    const thumbDir = mirror ? -1 : 1; // thumbs point inward toward each other!
    for (let dy = 0; dy <= 24; dy++) {
      const tx = cx + thumbDir * (20 + Math.round(dy * 0.28));
      const ty = 80 - dy;
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) > 4.6 - (dy / 24) * 1.1) continue;
        const joint = dy === 9 || dy === 17;
        const l = joint ? 0.12 : 0.28 + 0.52 * (1 - Math.abs(dx) / 5) - dx * 0.05;
        setP(b, m, tx + dx, ty, pick(STEEL, l, tx + dx, ty, 0.3), 2);
      }
    }

    // Crisp dark steel outline
    const cp = new Uint8Array(m);
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) { b[i] = INK; m[i] = 3; }
      }
    }
    const idx = [], val = [], tag = [];
    for (let i = 0; i < N * N; i++) if (b[i]) { idx.push(i); val.push(b[i]); tag.push(m[i]); }
    return { idx: Int32Array.from(idx), val: Uint32Array.from(val), tag: Uint8Array.from(tag) };
  }

  const leftG = buildGauntlet(48, false);
  const rightG = buildGauntlet(116, true);

  function blit(spr, dy, sweep) {
    const { idx, val, tag } = spr;
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      const x = i % N;
      const y0 = (i / N) | 0;
      const y = y0 + dy;
      if (y < 6 || y >= N - 6) continue;
      let c = val[k];
      if (tag[k] === 2) {
        const d = Math.abs((x * 0.65 + y0 * 0.75) - sweep);
        if (d < 3.0) c = WHITE;
        else if (d < 6.5) c = mix(c, STEEL[6], 0.52);
      }
      out[y * N + x] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const dyL = Math.round(Math.sin(ph) * 3.5);
    const dyR = Math.round(Math.sin(ph + 0.8) * 3.5);
    const sweep = (t / 36) * 240 - 20;

    out.fill(0);
    blit(leftG, dyL, sweep);
    blit(rightG, dyR, sweep - 40);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_iron_gloves_hi;
},
function(){
const equip_gold_crown_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N); // 1=gold/velvet, 2=gold band highlight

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
  function pick(ramp, l, x, y, amt = 0.35) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  const INK = col("#381c08");
  const GOLD = ["#4f2808", "#874b0e", "#bd761c", "#e8a532", "#ffd059", "#ffed94", "#ffffff"].map(col);
  const VELVET = ["#3a0814", "#631020", "#911c2b", "#bf2c3a", "#e34f56"].map(col);
  const RUBY = ["#4a0616", "#8c0e24", "#d11f32", "#ff5252", "#ffa89c", "#ffffff"].map(col);
  const SAPPHIRE = ["#081b59", "#123c9c", "#1e6be0", "#54adff", "#b8e6ff", "#ffffff"].map(col);
  const EMERALD = ["#083622", "#116638", "#1e9e50", "#4ad674", "#b0ffbf", "#ffffff"].map(col);
  const PEARL = ["#8e8699", "#c2bccd", "#ebe7f2", "#ffffff"].map(col);
  const WHITE = col("#ffffff");

  const cx = 82;
  // 1. Plush royal crimson velvet dome inner cap peeking above crown rim
  for (let y = 42; y <= 98; y++) {
    for (let x = 28; x <= 136; x++) {
      const u = (x - cx) / 50;
      const v = (y - 78) / 36;
      if (u * u + v * v <= 1.0) {
        const z = Math.sqrt(Math.max(0.05, 1 - u * u - v * v));
        const plush = (vnoise(x * 0.42, y * 0.42) - 0.5) * 0.14;
        const seam = Math.abs(Math.sin(u * Math.PI * 2)) < 0.08 ? -0.14 : 0;
        baseBuf[y * N + x] = pick(VELVET, 0.22 + 0.62 * z - u * 0.24 - v * 0.22 + plush + seam, x, y, 0.4);
        baseMask[y * N + x] = 1;
      }
    }
  }
  // Golden velvet crest seam cross orb at apex of velvet dome
  for (let dy = -8; dy <= 8; dy++) {
    for (let dx = -8; dx <= 8; dx++) {
      if (dx * dx + dy * dy <= 49) {
        const z = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / 49));
        baseBuf[(40 + dy) * N + cx + dx] = pick(GOLD, 0.25 + 0.65 * z - dx * 0.04 - dy * 0.04, cx + dx, 40 + dy, 0.25);
        baseMask[(40 + dy) * N + cx + dx] = 2;
      }
    }
  }

  // 2. Front curved golden crown body with 5 majestic royal fleur spikes
  const spikes = [
    { x: 26, h: 48, r: 6.5 },
    { x: 52, h: 52, r: 6.5 },
    { x: 82, h: 64, r: 8.0 },
    { x: 112, h: 52, r: 6.5 },
    { x: 138, h: 48, r: 6.5 }
  ];
  function topCurve(x) {
    const u = (x - cx) / 58;
    const baseRim = 88 - Math.cos(u * Math.PI * 0.5) * 5;
    // Tall graceful concave crown points peaking sharply at the 5 spikes
    let h = 0;
    for (const sp of spikes) {
      const d = Math.abs(x - sp.x) / 18;
      if (d < 1.0) {
        const p = Math.pow(1 - d, 1.85) * sp.h;
        if (p > h) h = p;
      }
    }
    return baseRim - h;
  }
  function botCurve(x) {
    const u = (x - cx) / 58;
    return 124 - u * u * 10;
  }

  for (let x = 22; x <= 142; x++) {
    const u = (x - cx) / 60;
    if (Math.abs(u) > 0.99) continue;
    const yt = Math.round(topCurve(x));
    const yb = Math.round(botCurve(x));
    const z = Math.sqrt(Math.max(0.08, 1 - u * u * 0.72));
    for (let y = yt; y <= yb; y++) {
      const i = y * N + x;
      const dBot = yb - y;
      const isBand = dBot <= 26;
      const isMolding = dBot === 25 || dBot === 24 || dBot === 4 || dBot === 3;
      const shine = (vnoise(x * 0.16, y * 0.16) - 0.5) * 0.10;
      let lum = 0.24 + 0.58 * z - u * 0.26 + shine;
      if (isMolding) lum += 0.22;
      if (dBot === 26 || dBot === 5) lum -= 0.26;
      if (isBand && dBot > 5 && dBot < 24) lum -= 0.08;
      if (!isBand && y < yt + 4) lum += 0.20;
      baseBuf[i] = pick(GOLD, lum, x, y, 0.34);
      baseMask[i] = 2;
    }
  }

  // Pearl spheres crowning each spike tip
  for (const sp of spikes) {
    const py = Math.round(topCurve(sp.x)) - 2;
    const pr = sp.r;
    for (let dy = -Math.ceil(pr); dy <= Math.ceil(pr); dy++) {
      for (let dx = -Math.ceil(pr); dx <= Math.ceil(pr); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= pr * pr) {
          const z = Math.sqrt(Math.max(0, 1 - d2 / (pr * pr)));
          const i = (py + dy) * N + (sp.x + dx);
          baseBuf[i] = pick(PEARL, 0.26 + 0.68 * z - dx * 0.05 - dy * 0.06, sp.x + dx, py + dy, 0.2);
          baseMask[i] = 1;
        }
      }
    }
  }

  // Raised golden bezel sockets & faceted jewels around the band
  const jewels = [
    { x: 38, y: 103, rx: 5.5, ry: 6.5, ramp: SAPPHIRE },
    { x: 58, y: 108, rx: 6.2, ry: 7.2, ramp: EMERALD },
    { x: 82, y: 110, rx: 8.5, ry: 9.5, ramp: RUBY },
    { x: 106, y: 108, rx: 6.2, ry: 7.2, ramp: EMERALD },
    { x: 126, y: 103, rx: 5.5, ry: 6.5, ramp: SAPPHIRE }
  ];
  for (const j of jewels) {
    // Gold bezel ring
    for (let dy = -Math.ceil(j.ry + 2); dy <= Math.ceil(j.ry + 2); dy++) {
      for (let dx = -Math.ceil(j.rx + 2); dx <= Math.ceil(j.rx + 2); dx++) {
        const q = (dx / (j.rx + 2)) ** 2 + (dy / (j.ry + 2)) ** 2;
        if (q <= 1) {
          baseBuf[(j.y + dy) * N + (j.x + dx)] = pick(GOLD, 0.35 - dx * 0.04 + dy * 0.04, j.x + dx, j.y + dy, 0.2);
          baseMask[(j.y + dy) * N + (j.x + dx)] = 2;
        }
      }
    }
    // Faceted gem interior
    for (let dy = -Math.ceil(j.ry); dy <= Math.ceil(j.ry); dy++) {
      for (let dx = -Math.ceil(j.rx); dx <= Math.ceil(j.rx); dx++) {
        const u = dx / j.rx, v = dy / j.ry;
        if (u * u + v * v <= 1) {
          const table = Math.abs(u) < 0.44 && Math.abs(v) < 0.44;
          const lum = table ? 0.65 - u * 0.2 - v * 0.25 : 0.25 - u * 0.32 - v * 0.32 + (u * u + v * v > 0.7 ? -0.15 : 0.15);
          baseBuf[(j.y + dy) * N + (j.x + dx)] = pick(j.ramp, lum, j.x + dx, j.y + dy, 0.2);
          baseMask[(j.y + dy) * N + (j.x + dx)] = 1;
        }
      }
    }
    baseBuf[(j.y - 2) * N + (j.x - 2)] = WHITE;
  }

  // Lower band delicate pearl beading
  for (let x = 28; x <= 136; x += 6) {
    const py = Math.round(botCurve(x)) - 2;
    baseBuf[py * N + x] = WHITE;
    baseBuf[py * N + x + 1] = PEARL[2];
    baseBuf[(py + 1) * N + x] = PEARL[1];
  }

  // Crisp warm dark bronze outline
  const cp = new Uint8Array(baseMask);
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const i = y * N + x;
      if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) baseBuf[i] = INK;
    }
  }
  const pxIdx = [], pxVal = [], pxTag = [];
  for (let i = 0; i < N * N; i++) if (baseBuf[i]) { pxIdx.push(i); pxVal.push(baseBuf[i]); pxTag.push(baseMask[i]); }
  const P_IDX = Int32Array.from(pxIdx);
  const P_VAL = Uint32Array.from(pxVal);
  const P_TAG = Uint8Array.from(pxTag);

  function star(x, y, r, c2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const cc = Math.abs(d) <= Math.ceil(r * 0.35) ? WHITE : c2;
      if (x + d >= 8 && x + d < N - 8) out[y * N + x + d] = cc;
      if (y + d >= 8 && y + d < N - 8) out[(y + d) * N + x] = cc;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const bob = Math.round(Math.sin((t / 48) * Math.PI * 2) * 2);
    const sweep = (t / 48) * 180 - 20;

    out.fill(0);
    for (let k = 0; k < P_IDX.length; k++) {
      const i = P_IDX[k];
      const x = i % N;
      const y = ((i / N) | 0) + bob;
      let c = P_VAL[k];
      if (P_TAG[k] === 2) {
        const d = Math.abs((x - 16) + ((y - bob) - 80) * 0.45 - sweep);
        if (d < 3.0) c = WHITE;
        else if (d < 7.0) c = mix(c, GOLD[5], 0.48);
      }
      out[y * N + x] = c;
    }

    // Sequentially twinkling jewels around the crown!
    const active = [
      { at: 2, x: 38, y: 101, c: SAPPHIRE[4] },
      { at: 12, x: 58, y: 106, c: EMERALD[4] },
      { at: 22, x: 82, y: 108, c: RUBY[4] },
      { at: 32, x: 106, y: 106, c: EMERALD[4] },
      { at: 40, x: 126, y: 101, c: SAPPHIRE[4] },
      { at: 26, x: 82, y: 26, c: GOLD[5] }
    ];
    for (const s of active) {
      const dt = (t - s.at + 48) % 48;
      if (dt < 10) star(s.x, s.y + bob, [0, 2, 4, 6, 7, 6, 4, 3, 2, 1][dt], s.c);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_gold_crown_hi;
},
function(){
const equip_emerald_pendant_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const chainBuf = new Uint32Array(N * N);
  const chainMask = new Uint8Array(N * N);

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
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, amt = 0.34) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  const INK = col("#182e1d");
  const INK_G = col("#3d220a");
  const GOLD = ["#4f290a", "#854b10", "#bf7a1e", "#eba938", "#ffd461", "#fff2a8", "#ffffff"].map(col);
  const EMER = ["#052b1b", "#0a4f2d", "#117a41", "#1cb056", "#42db70", "#8ef7a3", "#d4ffda", "#ffffff"].map(col);
  const WHITE = col("#ffffff");

  // 1. Pre-render graceful oval golden chain necklace loop (fixed arch at top)
  const linkCount = 24;
  for (let k = 0; k < linkCount; k++) {
    const a = (k / linkCount) * Math.PI * 2;
    const lx = 82 + Math.cos(a) * 40;
    const ly = 51 + Math.sin(a) * 28;
    const tx = -Math.sin(a) * 40, ty = Math.cos(a) * 28;
    const tangA = Math.atan2(ty, tx);
    const ca = Math.cos(tangA), sa = Math.sin(tangA);
    const rx = (k % 2 === 0) ? 5.2 : 3.2;
    const ry = (k % 2 === 0) ? 3.2 : 4.6;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d <= 1.0 && d >= 0.24) {
          const px = Math.round(lx + dx), py = Math.round(ly + dy);
          const lum = 0.28 + 0.56 * (1 - Math.abs(Math.sqrt(d) - 0.62) * 2.2) - u * 0.22 - v * 0.28;
          chainBuf[py * N + px] = pick(GOLD, lum, px, py, 0.28);
          chainMask[py * N + px] = 1;
        }
      }
    }
  }
  const ccp = new Uint8Array(chainMask);
  for (let y = 12; y < N - 12; y++) {
    for (let x = 12; x < N - 12; x++) {
      const i = y * N + x;
      if (!ccp[i] && (ccp[i - 1] || ccp[i + 1] || ccp[i - N] || ccp[i + N])) chainBuf[i] = INK_G;
    }
  }

  // 2. Build ornate swinging teardrop emerald pendant sprite around local origin (0,0) = bail pivot
  const pW = 76, pH = 92;
  const pCX = 38, pCY = 12;
  const pBuf = new Uint32Array(pW * pH);
  const pMask = new Uint8Array(pW * pH); // 1=gold, 2=emerald facet

  // Ornate bail ring connecting pendant to necklace at local (0, 0..14)
  for (let y = -7; y <= 14; y++) {
    for (let x = -7; x <= 7; x++) {
      const d = Math.hypot(x / 5.5, (y - 3) / 8.5);
      if (d <= 1.0 && (y > 4 || d >= 0.42)) {
        const lum = 0.30 + 0.58 * (1 - Math.abs(d - 0.72) * 2.5) - x * 0.05 - y * 0.03;
        pBuf[(pCY + y) * pW + (pCX + x)] = pick(GOLD, lum, x + 20, y + 20, 0.25);
        pMask[(pCY + y) * pW + (pCX + x)] = 1;
      }
    }
  }
  // Teardrop helper: normalized radius (<=1 inside)
  function tear(dx, dy, scale) {
    // Centered around y=38
    const v = (dy - 40) / (30 * scale); // -1 top tip .. +1 bottom rounded belly
    if (v < -1 || v > 1) return 2;
    const widthCurve = Math.sqrt(Math.max(0, 1 - v * v)) * (0.48 + 0.56 * (v * 0.5 + 0.5));
    const u = dx / (25 * scale * Math.max(0.06, widthCurve));
    return Math.hypot(u, 0) <= 1 ? Math.max(Math.abs(u), Math.abs(v)) : 2;
  }

  // Sculpted gold bezel cradling the teardrop emerald
  for (let dy = 8; dy <= 76; dy++) {
    for (let dx = -30; dx <= 30; dx++) {
      const d = tear(dx, dy, 1.08);
      if (d <= 1.0) {
        const z = Math.sqrt(Math.max(0.08, 1 - d * d));
        const rim = Math.abs(dx) > 19 || dy > 65 ? 0.14 : 0;
        const filigree = ((Math.round(Math.atan2(dy - 40, dx) * 10) & 1) === 0 && d > 0.86) ? 0.15 : 0;
        pBuf[(pCY + dy) * pW + (pCX + dx)] = pick(GOLD, 0.24 + 0.62 * z - dx * 0.015 - (dy - 40) * 0.012 + rim + filigree, dx + 40, dy, 0.28);
        pMask[(pCY + dy) * pW + (pCX + dx)] = 1;
      }
    }
  }

  // Deep faceted teardrop emerald gem
  for (let dy = 12; dy <= 70; dy++) {
    for (let dx = -24; dx <= 24; dx++) {
      const d = tear(dx, dy, 0.88);
      if (d <= 1.0) {
        const v = (dy - 40) / 26.5;
        const u = dx / 20;
        const ang = Math.atan2(v, u);
        const insideTable = tear(dx, dy, 0.45) <= 1.0;
        let lum;
        if (insideTable) {
          lum = 0.72 - u * 0.25 - v * 0.30;
          if (Math.abs(u + 0.18) < 0.22 && Math.abs(v + 0.25) < 0.32) lum = 0.94;
        } else {
          // Sharp emerald crystal crown facets around perimeter
          const facetIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 8);
          const vals = [0.22, 0.42, 0.82, 0.66, 0.34, 0.18, 0.48, 0.76];
          lum = vals[facetIdx % 8];
          // Crisp internal white facet ridge lines
          const frac = (((ang + Math.PI) / (Math.PI * 2)) * 8) % 1;
          if (frac < 0.07 || frac > 0.93) lum += 0.22;
        }
        // Bottom bright green caustics glow inside gem
        if (v > 0.55 && Math.abs(u) < 0.48) lum += 0.22;
        pBuf[(pCY + dy) * pW + (pCX + dx)] = pick(EMER, lum, dx + 50, dy + 20, 0.20);
        pMask[(pCY + dy) * pW + (pCX + dx)] = 2;
      }
    }
  }
  // Golden claw prongs hugging emerald
  for (const [cx, cy] of [[-13, 25], [13, 25], [-19, 46], [19, 46], [0, 66]]) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) {
        pBuf[(pCY + cy + dy) * pW + (pCX + cx + dx)] = dx < 0 && dy < 0 ? GOLD[5] : GOLD[3];
        pMask[(pCY + cy + dy) * pW + (pCX + cx + dx)] = 1;
      }
    }
  }
  // Outline pendant
  const pcp = new Uint8Array(pMask);
  for (let y = 1; y < pH - 1; y++) {
    for (let x = 1; x < pW - 1; x++) {
      const i = y * pW + x;
      if (!pcp[i] && (pcp[i - 1] || pcp[i + 1] || pcp[i - pW] || pcp[i + pW])) pBuf[i] = INK;
    }
  }

  function star(x, y, r, c2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const cc = Math.abs(d) <= Math.ceil(r * 0.35) ? WHITE : c2;
      if (x + d >= 8 && x + d < N - 8) out[y * N + x + d] = cc;
      if (y + d >= 8 && y + d < N - 8) out[(y + d) * N + x] = cc;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const swing = Math.sin(ph) * 0.14; // graceful slow pendulum sway
    const ca = Math.cos(swing), sa = Math.sin(swing);
    const pivX = 82, pivY = 74;

    out.fill(0);
    // 1. Fixed golden chain
    for (let i = 0; i < N * N; i++) if (chainBuf[i]) out[i] = chainBuf[i];

    // 2. Inverse-rotated emerald pendant (crisp zero-gap pixels!)
    for (let y = 66; y < 156; y++) {
      for (let x = 36; x < 128; x++) {
        const dx = x - pivX, dy = y - pivY;
        const sx = Math.round(dx * ca + dy * sa) + pCX;
        const sy = Math.round(-dx * sa + dy * ca) + pCY;
        if (sx >= 0 && sx < pW && sy >= 0 && sy < pH) {
          const i = sy * pW + sx;
          let c = pBuf[i];
          if (c) {
            if (pMask[i] === 2 && Math.sin(ph * 2 + (sx + sy) * 0.08) > 0.88) {
              c = mix(c, WHITE, 0.52);
            }
            out[y * N + x] = c;
          }
        }
      }
    }

    // 3. Sparkling emerald light bursts
    const gx = pivX - Math.sin(swing) * 35;
    const gy = pivY + Math.cos(swing) * 35;
    if (t >= 10 && t <= 19) star(gx - 6, gy - 8, [0, 2, 4, 7, 8, 6, 4, 3, 2, 1][t - 10], EMER[5]);
    if (t >= 32 && t <= 40) star(gx + 8, gy + 12, [0, 2, 4, 6, 5, 4, 2, 1, 0][t - 32], EMER[5]);
    if (t >= 20 && t <= 27) star(82 - 22, 34, [0, 2, 3, 4, 3, 2, 1, 0][t - 20], GOLD[4]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_emerald_pendant_hi;
},
function(){
const equip_feather_hat_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hatBuf = new Uint32Array(N * N);
  const hatMask = new Uint8Array(N * N);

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

  const INK = col("#132118");
  const FELT = ["#11261b", "#1a3d29", "#265938", "#357848", "#4d995c", "#70ba76", "#9ad996"].map(col);
  const LEATHER = ["#261610", "#45281c", "#6b3e28", "#945a38", "#b87a4e"].map(col);
  const BRASS = ["#523310", "#8c5b1e", "#c99232", "#f2c85c", "#fff3b0"].map(col);
  const FEATHER = ["#420a18", "#751424", "#ad1e2c", "#dc3438", "#f75a4f", "#ff8e78", "#ffc4ad"].map(col);
  const QUILL = ["#c4b09b", "#f0e3d1", "#fffaf2"].map(col);

  // 1. Pre-render rich forest-green felt bard/ranger hat with leather band & brass buckle
  // Back upturned brim peaking up slightly on right side
  for (let y = 92; y <= 136; y++) {
    for (let x = 18; x <= 146; x++) {
      const u = (x - 82) / 62;
      const v = (y - 114) / 20;
      // Gently swept brim dipping lower left, sweeping higher right
      const lift = u * -6 + Math.sin(u * 2.5) * 3;
      const yShift = (y - (116 + lift)) / 18;
      if (u * u * 0.96 + yShift * yShift <= 1.0) {
        const z = Math.sqrt(Math.max(0.05, 1 - u * u * 0.96 - yShift * yShift));
        const felt = (vnoise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) - 0.5) * 0.08;
        const rimDark = u * u * 0.96 + yShift * yShift > 0.78 ? -0.18 : 0;
        const lum = 0.22 + 0.52 * z - u * 0.22 - yShift * 0.34 + felt + rimDark;
        hatBuf[y * N + x] = pick(FELT, lum, x, y, 0.45);
        hatMask[y * N + x] = 1;
      }
    }
  }
  // Angled felt crown with classic pinch crease
  for (let y = 48; y <= 116; y++) {
    const t = (y - 48) / 68; // 0 top .. 1 base
    const cx = 74 - t * 2 + Math.sin(t * 2) * 3;
    const hw = t < 0.2 ? 12 + t * 115 : 35 + t * 13;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (y < 52 + u * u * 16 + Math.max(0, u) * 8) continue;
      // Subtle folded pinch depression along crown top
      const fold = Math.exp(-(((u + 0.15) * 4) ** 2)) * (1 - t) * -0.20 + Math.sin(u * 3.8 + t * 1.4) * 0.12;
      const felt = (vnoise(x * 0.5, y * 0.5) - 0.5) * 0.13 + (hash(x, y) - 0.5) * 0.08;
      const z = Math.sqrt(Math.max(0.08, 1 - u * u * 0.85));
      const lum = 0.22 + 0.52 * z - u * 0.24 - t * 0.08 + fold + felt;
      hatBuf[y * N + x] = pick(FELT, lum, x, y, 0.45);
      hatMask[y * N + x] = 1;
    }
  }
  // Brown leather hatband hugging crown curve + gold buckle
  for (let x = 29; x <= 118; x++) {
    const u = (x - 74) / 45;
    const cy = Math.round(107 - Math.cos(u * Math.PI * 0.5) * -5 + u * -3);
    for (let dy = -5; dy <= 5; dy++) {
      const y = cy + dy;
      if (hatMask[y * N + x]) {
        const stitch = (dy === -3 || dy === 3) && (x % 4 < 2);
        hatBuf[y * N + x] = stitch ? LEATHER[4] : pick(LEATHER, 0.48 - u * 0.24 - dy * 0.03 + (hash(x, y) - 0.5) * 0.1, x, y, 0.3);
      }
    }
  }
  // Brass buckle centered slightly left on band
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      if (Math.abs(dx) < 4 && Math.abs(dy) < 4) continue;
      const x = 66 + dx, y = 111 + dy;
      hatBuf[y * N + x] = pick(BRASS, 0.56 - dx * 0.05 - dy * 0.04, x, y, 0.2);
    }
  }
  // Folded front upturned brim lip (gives jaunty classic robin-hood / bard hat volume!)
  for (let x = 20; x <= 144; x++) {
    const u = (x - 82) / 62;
    const yTop = Math.round(118 + Math.sin(u * 2.2) * -4 - u * 8 + (u * u * 5));
    const yBot = Math.round(132 - Math.cos(u * Math.PI * 0.5) * -4 - u * 2);
    for (let y = yTop; y <= yBot; y++) {
      if (y < 102 || y > 138) continue;
      const v = (y - yTop) / Math.max(1, yBot - yTop);
      const felt = (vnoise(x * 0.55, y * 0.55) - 0.5) * 0.12;
      const lum = 0.28 + 0.48 * Math.sin(v * Math.PI * 0.85) - u * 0.22 + felt + (v < 0.2 ? 0.16 : 0);
      hatBuf[y * N + x] = pick(FELT, lum, x, y, 0.42);
      hatMask[y * N + x] = 1;
    }
  }

  // Outline hat
  const cp = new Uint8Array(hatMask);
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const i = y * N + x;
      if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) hatBuf[i] = INK;
    }
  }
  const hIdx = [], hVal = [];
  for (let i = 0; i < N * N; i++) if (hatBuf[i]) { hIdx.push(i); hVal.push(hatBuf[i]); }
  const H_IDX = Int32Array.from(hIdx);
  const H_VAL = Uint32Array.from(hVal);

  // Reusable feather buffers
  const fBuf = new Uint32Array(N * N);
  const fMask = new Uint8Array(N * N);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const hatBob = Math.round(Math.sin(ph) * 1.6);

    out.fill(0);
    fBuf.fill(0);
    fMask.fill(0);

    // 1. Blit hat body
    for (let k = 0; k < H_IDX.length; k++) {
      const i = H_IDX[k];
      out[(((i / N) | 0) + hatBob) * N + (i % N)] = H_VAL[k];
    }

    // 2. Dynamic swaying lush crimson feather tucked behind band on right side!
    const baseX = 100, baseY = 107 + hatBob;
    const touched = [];
    const len = 84;
    for (let s = 0; s <= len; s += 0.5) {
      const u = s / len; // 0 quill base .. 1 feathery tip
      const sway = Math.sin(ph - u * 2.2) * (u * u * 7.5);
      const qx = baseX + u * 26 + Math.sin(u * 2.4) * 5 + sway;
      const qy = baseY - u * 76;
      const hw = u < 0.14 ? 1.5 : 13.5 * Math.sin(Math.pow((u - 0.08) / 0.92, 0.78) * Math.PI);
      // Tangential width sweep along feather vane
      for (let w = -hw; w <= hw; w += 0.5) {
        const px = Math.round(qx + w * 0.92);
        const py = Math.round(qy + w * 0.34);
        if (px < 8 || py < 8 || px >= N - 8 || py >= N - 8) continue;
        // Subtle delicate barb notches along outer feather edges
        const wn = Math.abs(w) / Math.max(1, hw);
        const barb = Math.sin(s * 0.75 + Math.abs(w) * 0.35);
        if (wn > 0.78 && barb < -0.25) continue;
        const idx = py * N + px;
        if (Math.abs(w) < 1.3 && u < 0.86) {
          fBuf[idx] = w < 0 ? QUILL[2] : QUILL[0];
        } else {
          const lum = 0.24 + (1 - wn) * 0.42 + u * 0.24 + (w < 0 ? 0.16 : -0.10) + (barb > 0.4 ? 0.08 : -0.05);
          fBuf[idx] = pick(FEATHER, lum, px, py, 0.32);
        }
        if (!fMask[idx]) { fMask[idx] = 1; touched.push(idx); }
      }
    }
    // Crisp dark crimson outline around feather & composite over hat
    for (let k = 0; k < touched.length; k++) {
      const i = touched[k];
      out[i] = fBuf[i];
      for (const n of [i - 1, i + 1, i - N, i + N]) {
        if (!fMask[n] && n > N * 6 && n < N * (N - 6)) out[n] = FEATHER[0];
      }
    }

    // Small brass feather clasp pin where quill tucks into leather band
    for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
      if (dx * dx + dy * dy <= 10) out[(baseY + dy) * N + (baseX + dx)] = dx < 0 && dy < 0 ? BRASS[4] : BRASS[2];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_feather_hat_hi;
},
function(){
const tool_yellow_potion_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bottleBuf = new Uint32Array(N * N);
  const bottleMask = new Uint8Array(N * N); // 1=cork/neck/glass rim, 2=inside bulb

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

  const INK = col("#2d221c");
  const CORK = ["#4d2c14", "#784924", "#a36c3a", "#c99259", "#e6b97c"].map(col);
  const GLASS = ["#5b7091", "#859ec2", "#b3caea", "#dbeaff", "#ffffff"].map(col);
  const LIQ = ["#a84b06", "#d47509", "#f0a214", "#ffc928", "#ffe759", "#fff7a8", "#ffffff"].map(col);
  const PAPER = ["#9e8058", "#c9aa7c", "#e8cfa2", "#faead0"].map(col);
  const BOLT_INK = col("#b84e0d");
  const STRING = col("#6b4426");
  const WHITE = col("#ffffff");

  const cx = 74, cy = 99, R = 45;

  // 1. Pre-render Cork stopper (y=20..40)
  for (let y = 20; y <= 41; y++) {
    const hw = 14 - (y - 20) * 0.14;
    for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
      const u = dx / hw;
      const pore = hash(Math.round(cx + dx), y) > 0.86 ? -0.26 : (vnoise((cx + dx) * 0.7, y * 0.7) - 0.5) * 0.16;
      const l = 0.36 + 0.45 * Math.sqrt(Math.max(0.05, 1 - u * u)) - u * 0.25 + pore;
      bottleBuf[y * N + cx + dx] = pick(CORK, l, cx + dx, y, 0.38);
      bottleMask[y * N + cx + dx] = 1;
    }
  }
  // 2. Thick glass neck lip & neck cylinder (y=36..58)
  for (let y = 36; y <= 58; y++) {
    const isLip = y <= 43;
    const hw = isLip ? 21 - Math.abs(y - 39.5) * 0.6 : 14;
    for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
      const u = dx / hw;
      const l = 0.24 + 0.55 * (Math.abs(u) > 0.55 ? 0.85 : 0.3) - u * 0.22 + (isLip && y === 37 ? 0.25 : 0);
      bottleBuf[y * N + cx + dx] = pick(GLASS, l, cx + dx, y, 0.28);
      bottleMask[y * N + cx + dx] = 1;
    }
  }
  // 3. Round spherical flask glass shell (interior tag = 2 for live animated liquid!)
  const insideList = [];
  for (let y = cy - R; y <= cy + R; y++) {
    for (let x = cx - R; x <= cx + R; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= R) {
        const i = y * N + x;
        if (d > R - 3.6) {
          const u = (x - cx) / R, v = (y - cy) / R;
          const rim = (u < -0.35 && v < 0.25) ? 0.72 : (u > 0.45 && v > 0.25 ? 0.60 : 0.24);
          bottleBuf[i] = pick(GLASS, rim, x, y, 0.25);
          bottleMask[i] = 1;
        } else {
          bottleMask[i] = 2;
          insideList.push(i);
        }
      }
    }
  }
  // Twine string tied around bottle neck
  for (let dx = -15; dx <= 15; dx++) {
    bottleBuf[51 * N + cx + dx] = STRING;
    bottleBuf[52 * N + cx + dx] = CORK[0];
  }

  // Outer outline for static bottle
  const cp = new Uint8Array(bottleMask);
  for (let y = 12; y < N - 12; y++) {
    for (let x = 12; x < N - 12; x++) {
      const i = y * N + x;
      if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) bottleBuf[i] = INK;
    }
  }
  const sIdx = [], sVal = [];
  for (let i = 0; i < N * N; i++) if (bottleBuf[i]) { sIdx.push(i); sVal.push(bottleBuf[i]); }
  const S_IDX = Int32Array.from(sIdx);
  const S_VAL = Uint32Array.from(sVal);
  const IN_IDX = Int32Array.from(insideList);

  // Hanging lightning parchment tag sprite drawn slightly to the right
  function drawTag(ph) {
    const sway = Math.round(Math.sin(ph - 0.5) * 3.5);
    const tx0 = 104 + sway, ty0 = 72;
    // Cord from bottle neck to tag corner
    const n = 22;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(88 + (tx0 + 8 - 88) * i / n);
      const py = Math.round(52 + (ty0 + 2 - 52) * i / n + Math.sin(i / n * Math.PI) * 3);
      out[py * N + px] = STRING;
      out[(py + 1) * N + px] = CORK[0];
    }
    const tw = 26, th = 32;
    for (let dy = 0; dy < th; dy++) {
      for (let dx = 0; dx < tw; dx++) {
        // Beveled tag corners at top
        if (dy < 4 && (dx + dy < 4 || tw - 1 - dx + dy < 4)) continue;
        const x = tx0 + dx, y = ty0 + dy;
        const onBorder = dy === 0 || dy === th - 1 || dx === 0 || dx === tw - 1;
        if (onBorder) { out[y * N + x] = INK; continue; }
        const l = 0.72 - (dx / tw) * 0.25 - (dy / th) * 0.28 + (hash(x, y) - 0.5) * 0.1;
        out[y * N + x] = pick(PAPER, l, x, y, 0.35);
      }
    }
    // Grommet hole at top center of tag
    out[(ty0 + 5) * N + tx0 + 13] = INK;
    out[(ty0 + 5) * N + tx0 + 14] = INK;
    // Crisp orange lightning bolt emblem stamped on parchment
    const boltPts = [
      [15, 9], [11, 17], [15, 17], [12, 26], [19, 15], [14, 15]
    ];
    for (let dy = 9; dy <= 25; dy++) {
      const lx = dy < 16 ? 15 - (dy - 9) * 0.6 : dy === 16 ? 11 : 16 - (dy - 16) * 0.45;
      const rx = dy < 15 ? 16 : dy < 18 ? 19 - (dy - 15) * 0.4 : 18 - (dy - 18) * 0.65;
      for (let dx = Math.floor(lx); dx <= Math.ceil(rx); dx++) {
        out[(ty0 + dy) * N + tx0 + dx] = dy > 16 ? LIQ[2] : BOLT_INK;
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.fill(0);

    // 1. Live animated golden stamina potion inside round flask
    const levelBase = cy - 12;
    for (let k = 0; k < IN_IDX.length; k++) {
      const i = IN_IDX[k];
      const x = i % N;
      const y = (i / N) | 0;
      const dx = (x - cx) / (R - 3.6);
      const dy = (y - cy) / (R - 3.6);
      const wave = Math.sin(dx * 3.8 + ph * 2) * 2.8 + Math.cos(dx * 2.1 - ph) * 1.4;
      const surfY = levelBase + wave;
      if (y < surfY) {
        // Clear airy glass interior with curved white specular reflection
        const inRefl = dx > -0.78 && dx < -0.25 && dy > -0.68 && dy < -0.18 && Math.hypot(dx + 0.55, dy + 0.4) < 0.35;
        out[i] = inRefl ? WHITE : GLASS[2];
        if (!inRefl && dither(x, y) > 0.68) out[i] = GLASS[3];
      } else {
        // Rich shimmering golden elixir with bottom caustic glow & meniscus foam
        const distTop = y - surfY;
        const rimDark = Math.hypot(dx, dy) > 0.80 ? -0.24 : 0;
        const caustic = dy > 0.52 && Math.abs(dx) < 0.52 ? 0.34 : 0;
        const glow = Math.max(0, 1 - Math.hypot(dx + 0.1, dy - 0.15)) * 0.42;
        if (distTop < 3.0) {
          out[i] = pick(LIQ, 0.84 - Math.abs(dx) * 0.25 + (distTop < 1.2 ? 0.14 : 0), x, y, 0.25);
        } else {
          out[i] = pick(LIQ, 0.30 + glow + caustic + rimDark - dx * 0.12, x, y, 0.38);
        }
      }
    }

    // Rising sparkling stamina bubbles
    for (let b = 0; b < 6; b++) {
      const bt = ((t + b * 8) % 48) / 48;
      const bx = Math.round(cx - 22 + b * 9 + Math.sin(bt * Math.PI * 2 + b * 1.7) * 5);
      const by = Math.round(cy + 34 - bt * 44);
      const r = b % 2 === 0 ? 3.2 : 2.1;
      if (by > levelBase + 4 && Math.hypot(bx - cx, by - cy) < R - 8) {
        for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) out[(by + dy) * N + bx + dx] = (dx < 0 && dy < 0) ? WHITE : d > r - 1.1 ? LIQ[5] : LIQ[3];
        }
      }
    }

    // Bold sweeping curved glass specular highlight arc on upper-left bulb
    for (let a = -2.65; a <= -1.78; a += 0.04) {
      const gx = Math.round(cx + Math.cos(a) * (R - 10));
      const gy = Math.round(cy + Math.sin(a) * (R - 10));
      out[gy * N + gx] = WHITE;
      out[gy * N + gx + 1] = WHITE;
      out[(gy + 1) * N + gx] = GLASS[3];
    }

    // 2. Blit bottle shell, rim, cork & twine
    for (let k = 0; k < S_IDX.length; k++) out[S_IDX[k]] = S_VAL[k];

    // 3. Draw gently swaying parchment lightning tag
    drawTag(ph);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_yellow_potion_hi;
},
function(){
const tool_purple_potion_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bottleBuf = new Uint32Array(N * N);
  const bottleMask = new Uint8Array(N * N);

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
  function pick(ramp, l, x, y, amt = 0.34) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  const INK = col("#21123a");
  const GLASS = ["#5b528c", "#8c82c2", "#c2baf0", "#e9e6ff", "#ffffff"].map(col);
  const ELIX = ["#32095e", "#5b14a3", "#8a2be2", "#b859ff", "#dc99ff", "#f5deff", "#ffffff"].map(col);
  const GOLD = ["#523310", "#8c5b1e", "#c99232", "#f2c85c", "#fff3b0"].map(col);
  const WHITE = col("#ffffff");

  const cx = 82, cy = 96;
  // Build crisp 5-pointed star polygon (outer R=50, inner r=26)
  const starPts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = (i % 2 === 0) ? 50 : 27;
    starPts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[j], b = pts[i];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  function distEdge(x, y, pts) {
    let best = 999;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
      const d = Math.hypot(x - (a[0] + t * dx), y - (a[1] + t * dy));
      if (d < best) best = d;
    }
    return best;
  }

  // 1. Pre-render cut-glass faceted star bottle shell
  const inIdx = [];
  for (let y = 40; y <= 148; y++) {
    for (let x = 28; x <= 136; x++) {
      if (!inPoly(x, y, starPts)) continue;
      const de = distEdge(x, y, starPts);
      const i = y * N + x;
      if (de < 4.2) {
        const ang = Math.atan2(y - cy, x - cx);
        const rimL = ang < -0.2 && ang > -2.5 ? 0.88 : 0.44;
        bottleBuf[i] = pick(GLASS, rimL, x, y, 0.25);
        bottleMask[i] = 1;
      } else {
        bottleMask[i] = 2;
        inIdx.push(i);
      }
    }
  }
  // Ornate gold neck collar & multi-faceted amethyst crystal stopper!
  for (let y = 40; y <= 52; y++) {
    const isBand = y >= 45;
    const hw = isBand ? 14 : 11;
    for (let dx = -hw; dx <= hw; dx++) {
      const u = dx / hw;
      const z = Math.sqrt(Math.max(0.05, 1 - u * u));
      bottleBuf[y * N + cx + dx] = isBand
        ? pick(GOLD, 0.25 + 0.65 * z - u * 0.28, cx + dx, y, 0.24)
        : pick(GLASS, 0.28 + 0.58 * z - u * 0.24, cx + dx, y, 0.25);
      bottleMask[y * N + cx + dx] = 1;
    }
  }
  // Diamond-cut amethyst stopper (y=18..40)
  for (let y = 18; y <= 40; y++) {
    const t = (y - 18) / 22;
    const hw = t < 0.45 ? t / 0.45 * 13 : 13 - (t - 0.45) / 0.55 * 6;
    for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
      const u = dx / Math.max(1, hw);
      const lum = t < 0.45
        ? (u < -0.2 ? 0.85 : u < 0.35 ? 0.58 : 0.32)
        : (u < -0.2 ? 0.62 : u < 0.35 ? 0.38 : 0.16);
      bottleBuf[y * N + cx + dx] = pick(ELIX, lum, cx + dx, y, 0.22);
      bottleMask[y * N + cx + dx] = 1;
    }
  }
  bottleBuf[24 * N + cx - 4] = WHITE;

  // Outline bottle
  const cp = new Uint8Array(bottleMask);
  for (let y = 12; y < N - 12; y++) {
    for (let x = 12; x < N - 12; x++) {
      const i = y * N + x;
      if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) bottleBuf[i] = INK;
    }
  }
  const S_IDX = [], S_VAL = [];
  for (let i = 0; i < N * N; i++) if (bottleBuf[i]) { S_IDX.push(i); S_VAL.push(bottleBuf[i]); }
  const sIdxA = Int32Array.from(S_IDX);
  const sValA = Uint32Array.from(S_VAL);
  const inIdxA = Int32Array.from(inIdx);

  function star(x, y, r, c2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const cc = Math.abs(d) <= Math.ceil(r * 0.35) ? WHITE : c2;
      if (x + d >= 10 && x + d < N - 10) out[y * N + x + d] = cc;
      if (y + d >= 10 && y + d < N - 10) out[(y + d) * N + x] = cc;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    out.fill(0);

    // 1. Live swirling cosmic purple elixir inside star-cut facets!
    for (let k = 0; k < inIdxA.length; k++) {
      const i = inIdxA[k];
      const x = i % N;
      const y = (i / N) | 0;
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      // Faceted radial prism lines radiating from center to star points
      const sector = ((ang + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 5);
      const prismEdge = (sector % 1) < 0.08 || (sector % 1) > 0.92;
      const facetShade = ((Math.floor(sector) & 1) === 0) ? 0.14 : -0.06;
      const swirl = Math.sin(ang * 2 - dist * 0.14 + ph * 2) * 0.14;
      const coreGlow = Math.max(0, 1 - dist / 28) * (0.48 + pulse * 0.22);
      const lum = 0.22 + coreGlow + facetShade + swirl + (prismEdge ? 0.22 : 0) + (dx < -4 && dy < -4 && dist < 34 ? 0.14 : 0);
      out[i] = pick(ELIX, lum, x, y, 0.30);
    }

    // Center pulsing magical star orb inside elixir
    const orbR = 7 + Math.round(pulse * 2.5);
    for (let dy = -orbR; dy <= orbR; dy++) {
      for (let dx = -orbR; dx <= orbR; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= orbR) {
          out[(cy + dy) * N + (cx + dx)] = Math.abs(dx) + Math.abs(dy) < orbR * 0.5 ? WHITE : ELIX[5];
        }
      }
    }

    // 2. Blit cut-glass bottle outline, gold collar & stopper
    for (let k = 0; k < sIdxA.length; k++) out[sIdxA[k]] = sValA[k];

    // 3. Orbiting floating star sparkles around bottle
    const orbits = [
      [56, 36, 0.0], [58, 42, 1.4], [52, 46, 2.7], [55, 38, 4.1], [59, 44, 5.2]
    ];
    for (let i = 0; i < orbits.length; i++) {
      const [rx, ry, off] = orbits[i];
      const a = ph + off;
      const sx = cx + Math.cos(a) * rx;
      const sy = cy + Math.sin(a) * ry - 4;
      const sr = 2 + Math.round(Math.max(0, Math.sin(ph * 3 + i * 1.9)) * 4);
      star(sx, sy, sr, i % 2 === 0 ? ELIX[4] : GOLD[3]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_purple_potion_hi;
},
function(){
const tool_bomb_round_hi = (() => {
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

  const INK = col("#0d0c18");
  const IRON = ["#12131f", "#1d1f30", "#2c3048", "#414866", "#5d688a", "#8391b5", "#bcc7e0", "#f2f6ff"].map(col);
  const BRASS = ["#4d2e10", "#87541c", "#c2842e", "#edb94e", "#fff0a8"].map(col);
  const ROPE = ["#452d1a", "#6e4b2b", "#996c3e", "#c4965f", "#e3be8a"].map(col);
  const FIRE = ["#9c1c0e", "#d94514", "#fa7f18", "#ffbb2e", "#ffeb70", "#fffbd1", "#ffffff"].map(col);
  const WHITE = col("#ffffff");

  // Pre-render spherical cast-iron bomb base (for ultra-fast per-frame pulse & fire rim bounce!)
  const cx0 = 76, cy0 = 96, R0 = 46;
  const bodyBuf = new Uint32Array(N * N);
  const bodyMask = new Uint8Array(N * N);
  const bodyNorm = [];

  for (let y = cy0 - R0; y <= cy0 + R0; y++) {
    for (let x = cx0 - R0; x <= cx0 + R0; x++) {
      const dx = (x - cx0) / R0, dy = (y - cy0) / R0;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1.0) {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const castIron = (vnoise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) - 0.5) * 0.06;
        const diff = Math.max(0, dx * -0.46 + dy * -0.54 + z * 0.70);
        const spec = Math.pow(Math.max(0, dx * -0.42 + dy * -0.50 + z * 0.76), 14);
        const l = 0.08 + diff * 0.50 + spec * 0.72 + castIron;
        bodyBuf[y * N + x] = pick(IRON, l, x, y, 0.42);
        bodyMask[y * N + x] = 1;
        // Track upper-right pixels facing the spark so we can paint live warm orange fire bounce light!
        const bounce = Math.max(0, dx * 0.72 + dy * -0.68 - 0.35);
        bodyNorm.push(y * N + x, bounce);
      }
    }
  }
  // Cylindrical iron neck collar with brass rim band
  for (let y = 42; y <= 56; y++) {
    const isRim = y <= 46;
    const hw = isRim ? 16 : 13;
    for (let dx = -hw; dx <= hw; dx++) {
      const u = dx / hw;
      const z = Math.sqrt(Math.max(0.08, 1 - u * u));
      bodyBuf[y * N + cx0 + dx] = isRim
        ? pick(BRASS, 0.25 + 0.62 * z - u * 0.28, cx0 + dx, y, 0.25)
        : pick(IRON, 0.14 + 0.55 * z - u * 0.28, cx0 + dx, y, 0.35);
      bodyMask[y * N + cx0 + dx] = 1;
    }
  }
  // Crisp sharp specular crescent highlight on upper-left bomb surface
  for (let a = -2.55; a <= -1.92; a += 0.03) {
    const hx = Math.round(cx0 + Math.cos(a) * 32);
    const hy = Math.round(cy0 + Math.sin(a) * 32);
    bodyBuf[hy * N + hx] = IRON[6];
    bodyBuf[hy * N + hx + 1] = WHITE;
    bodyBuf[(hy + 1) * N + hx] = IRON[6];
  }
  // Outline
  const cp = new Uint8Array(bodyMask);
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const i = y * N + x;
      if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) bodyBuf[i] = INK;
    }
  }
  const pxIdx = [], pxVal = [];
  for (let i = 0; i < N * N; i++) if (bodyBuf[i]) { pxIdx.push(i); pxVal.push(bodyBuf[i]); }
  const P_IDX = Int32Array.from(pxIdx);
  const P_VAL = Uint32Array.from(pxVal);

  // Braided rope fuse curve (from top neck curving boldly right)
  function fusePoint(u) {
    return [
      cx0 + Math.sin(u * 1.45) * 28 + u * 20,
      43 - Math.sin(u * Math.PI * 0.85) * 20 - (1 - u) * 0
    ];
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;
    // Playful plump ticking bounce
    const pulse = Math.sin(ph * 2);
    const bobY = Math.round(pulse * 1.8);
    const flare = 0.72 + 0.28 * Math.sin(ph * 4 + 0.5);

    out.fill(0);

    // 1. Blit cast iron bomb body
    for (let k = 0; k < P_IDX.length; k++) {
      const i = P_IDX[k];
      out[(((i / N) | 0) + bobY) * N + (i % N)] = P_VAL[k];
    }

    // 2. Dynamic warm orange bounce light on upper-right curve of iron ball!
    for (let k = 0; k < bodyNorm.length; k += 2) {
      const b = bodyNorm[k + 1];
      if (b > 0.04) {
        const i = bodyNorm[k];
        const x = i % N, y = ((i / N) | 0) + bobY;
        const glow = Math.min(0.85, b * flare * 1.4);
        out[y * N + x] = mix(out[y * N + x], glow > 0.55 ? FIRE[3] : FIRE[2], glow * 0.72);
      }
    }

    // 3. Curved braided hemp fuse
    let tipX = cx0, tipY = 43 + bobY;
    const fBurn = 0.94 + Math.sin(ph * 2) * 0.05;
    for (let s = 0; s <= 44; s++) {
      const u = (s / 44) * fBurn;
      const [fx, fy0] = fusePoint(u);
      const fy = fy0 + bobY;
      tipX = fx; tipY = fy;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7.5) {
            const x = Math.round(fx + dx), y = Math.round(fy + dy);
            const twist = ((s + dx + dy) % 5 === 0) ? -0.2 : 0.08;
            const c = dx * dx + dy * dy > 5.0 ? INK : pick(ROPE, 0.45 - dx * 0.08 - dy * 0.08 + twist, x, y, 0.3);
            out[y * N + x] = c;
          }
        }
      }
    }

    // 4. Blazing bursting spark star at tip of fuse!
    const sx = Math.round(tipX), sy = Math.round(tipY);
    const spR = Math.round(13 + Math.sin(ph * 6) * 4);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + ph * 0.5;
      const len = (i % 2 === 0) ? spR : Math.round(spR * 0.62);
      for (let d = 0; d <= len; d++) {
        const px = Math.round(sx + Math.cos(a) * d);
        const py = Math.round(sy + Math.sin(a) * d);
        if (px < 8 || py < 8 || px >= N - 8 || py >= N - 8) continue;
        const rn = d / Math.max(1, len);
        const cc = rn < 0.35 ? WHITE : rn < 0.65 ? FIRE[4] : rn < 0.85 ? FIRE[2] : FIRE[1];
        out[py * N + px] = cc;
        if (d < len * 0.55) {
          out[py * N + px + 1] = cc;
          out[(py + 1) * N + px] = cc;
        }
      }
    }
    // Hot glowing white-yellow core circle
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.5) out[(sy + dy) * N + (sx + dx)] = d < 2.8 ? WHITE : d < 4.5 ? FIRE[4] : FIRE[3];
      }
    }
    // Flying crackle sparks shooting outward
    for (let e = 0; e < 5; e++) {
      const et = ((t + e * 5) % 16) / 16;
      const ea = -1.1 + e * 0.65 + (hash(e, Math.floor(t / 4)) - 0.5) * 0.35;
      const er = 10 + et * 20;
      const ex = Math.round(sx + Math.cos(ea) * er);
      const ey = Math.round(sy + Math.sin(ea) * er + et * et * 8);
      if (ex > 8 && ey > 8 && ex < N - 8 && ey < N - 8) {
        out[ey * N + ex] = et < 0.4 ? WHITE : et < 0.75 ? FIRE[3] : FIRE[1];
        if (et < 0.5) out[ey * N + ex + 1] = FIRE[2];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_bomb_round_hi;
},
function(){
const tool_rope_coil_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const ropeBuf = new Uint32Array(N * N);
  const ropeMask = new Uint8Array(N * N);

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
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, amt = 0.4) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(l * (ramp.length - 1) + (dither(x, y) - 0.5) * amt)))];
  }

  const INK = col("#2b1c10");
  const INK_M = col("#182030");
  const ROPE = ["#452c15", "#694622", "#8f6333", "#b88649", "#d9ad68", "#f0cf8c", "#ffebb5"].map(col);
  const STEEL = ["#232b40", "#3c4966", "#5a6b8c", "#8295b8", "#b0c2de", "#e0ebfa", "#ffffff"].map(col);
  const WHITE = col("#ffffff");

  // Paint one solid braided hemp rope ellipse ring with authentic 3-strand twist shading!
  function paintRing(cx, cy, rx, ry, tubeR, zBias) {
    const steps = 220;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const sx = cx + Math.cos(a) * rx;
      const sy = cy + Math.sin(a) * ry;
      const depthShade = Math.sin(a) * 0.14 + zBias;
      const twistPhase = a * 18;
      for (let dy = -Math.ceil(tubeR); dy <= Math.ceil(tubeR); dy++) {
        for (let dx = -Math.ceil(tubeR); dx <= Math.ceil(tubeR); dx++) {
          const d = Math.hypot(dx, dy);
          if (d > tubeR) continue;
          const px = Math.round(sx + dx), py = Math.round(sy + dy);
          if (px < 8 || py < 8 || px >= N - 8 || py >= N - 8) continue;
          const u = dx / tubeR, v = dy / tubeR;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          // Diagonal 3-strand hemp braid ridge running along the tube!
          const strand = Math.sin(twistPhase + (u * 1.4 - v * 1.8) * 1.6);
          const crease = strand < -0.78 ? -0.28 : 0;
          const fiber = (hash(px, py) - 0.5) * 0.10;
          const lum = 0.22 + 0.52 * (-0.36 * u - 0.52 * v + 0.78 * z) + strand * 0.12 + crease + depthShade + fiber;
          ropeBuf[py * N + px] = pick(ROPE, lum, px, py, 0.36);
          ropeMask[py * N + px] = 1;
        }
      }
    }
  }

  // Paint 4 stacked oblique coils of sturdy adventurer's hemp rope!
  const cx = 74;
  paintRing(cx, 122, 42, 18, 7.6, -0.14);
  paintRing(cx, 110, 44, 19, 7.8, -0.06);
  paintRing(cx, 97, 45, 19.5, 7.9, 0.02);
  paintRing(cx, 84, 46, 20, 8.2, 0.10);

  // Tightly wrapped vertical binding knot cuff cinching left side of the coiled rope
  for (let w = 0; w < 3; w++) {
    const bx = 32 + w * 6.5;
    for (let y = 76; y <= 130; y++) {
      const t = (y - 76) / 54;
      const hw = 4.2;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        const u = dx / hw;
        const z = Math.sqrt(Math.max(0.05, 1 - u * u));
        const strand = Math.sin(t * 14 + u * 2) * 0.14;
        const px = Math.round(bx + dx - Math.sin(t * Math.PI) * 3);
        const lum = 0.28 + 0.50 * z - u * 0.25 + strand + (hash(px, y) - 0.5) * 0.09;
        ropeBuf[y * N + px] = pick(ROPE, lum, px, y, 0.34);
        ropeMask[y * N + px] = 1;
      }
    }
  }

  // Trailing free rope strand curving gracefully up-right toward the metal hook
  for (let s = 0; s <= 40; s++) {
    const t = s / 40;
    const sx = 114 + Math.sin(t * 1.4) * 14;
    const sy = 80 - t * 26;
    const tr = 5.4;
    for (let dy = -Math.ceil(tr); dy <= Math.ceil(tr); dy++) {
      for (let dx = -Math.ceil(tr); dx <= Math.ceil(tr); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > tr) continue;
        const px = Math.round(sx + dx), py = Math.round(sy + dy);
        const z = Math.sqrt(Math.max(0, 1 - (d / tr) ** 2));
        const strand = Math.sin(t * 16 + dx * 0.45 - dy * 0.45) * 0.14;
        ropeBuf[py * N + px] = pick(ROPE, 0.28 + 0.50 * z - (dx / tr) * 0.2 + strand, px, py, 0.32);
        ropeMask[py * N + px] = 1;
      }
    }
  }

  // Crisp dark brown outline for rope coil
  const cp = new Uint8Array(ropeMask);
  for (let y = 8; y < N - 8; y++) {
    for (let x = 8; x < N - 8; x++) {
      const i = y * N + x;
      if (!cp[i] && (cp[i - 1] || cp[i + 1] || cp[i - N] || cp[i + N])) ropeBuf[i] = INK;
    }
  }
  const rIdx = [], rVal = [];
  for (let i = 0; i < N * N; i++) if (ropeBuf[i]) { rIdx.push(i); rVal.push(ropeBuf[i]); }
  const R_IDX = Int32Array.from(rIdx);
  const R_VAL = Uint32Array.from(rVal);

  // Build crisp forged steel grappling hook sprite around eyelet pivot
  const hBuf = new Uint32Array(N * N);
  const hMask = new Uint8Array(N * N);
  // Eyelet ring connecting to rope end
  for (let dy = -9; dy <= 9; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 8.5 && d >= 3.5) {
        const lum = 0.34 + 0.54 * (1 - Math.abs(d - 6) / 3) - dx * 0.04 - dy * 0.04;
        hBuf[(56 + dy) * N + (125 + dx)] = pick(STEEL, lum, 125 + dx, 56 + dy, 0.25);
        hMask[(56 + dy) * N + (125 + dx)] = 2;
      }
    }
  }
  // Curved forged steel hook arc sweeping boldly up & around
  for (let i = 0; i <= 120; i++) {
    const t = i / 120;
    const a = 1.45 - t * 4.25;
    const hx = 123 + Math.cos(a) * 18;
    const hy = 35 + Math.sin(a) * 18;
    const r = t < 0.72 ? 5.2 : 5.2 * (1 - (t - 0.72) / 0.28 * 0.78);
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const px = Math.round(hx + dx), py = Math.round(hy + dy);
        if (px < 8 || py < 8 || px >= N - 8 || py >= N - 8) continue;
        const z = Math.sqrt(Math.max(0, 1 - (d / r) ** 2));
        hBuf[py * N + px] = pick(STEEL, 0.28 + 0.62 * z - (dx / r) * 0.28 - (dy / r) * 0.25, px, py, 0.28);
        hMask[py * N + px] = 2;
      }
    }
  }
  const hcp = new Uint8Array(hMask);
  for (let y = 8; y < N - 8; y++) {
    for (let x = 8; x < N - 8; x++) {
      const i = y * N + x;
      if (!hcp[i] && (hcp[i - 1] || hcp[i + 1] || hcp[i - N] || hcp[i + N])) hBuf[i] = INK_M;
    }
  }
  const hIdx = [], hVal = [], hTag = [];
  for (let i = 0; i < N * N; i++) if (hBuf[i]) { hIdx.push(i); hVal.push(hBuf[i]); hTag.push(hMask[i]); }
  const H_IDX = Int32Array.from(hIdx);
  const H_VAL = Uint32Array.from(hVal);
  const H_TAG = Uint8Array.from(hTag);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.4);
    const hSway = Math.round(Math.sin(ph - 0.6) * 1.8);
    const sweep = (t / 48) * 120 - 10;

    out.fill(0);
    for (let k = 0; k < R_IDX.length; k++) {
      const i = R_IDX[k];
      out[(((i / N) | 0) + bob) * N + (i % N)] = R_VAL[k];
    }
    for (let k = 0; k < H_IDX.length; k++) {
      const i = H_IDX[k];
      const x = (i % N) + hSway;
      const y = ((i / N) | 0) + bob;
      let c = H_VAL[k];
      if (H_TAG[k] === 2) {
        const d = Math.abs((x - 105) + (y - 16) * 0.8 - sweep);
        if (d < 2.8) c = WHITE;
        else if (d < 6.0) c = mix(c, STEEL[6], 0.45);
      }
      if (x >= 8 && x < N - 8 && y >= 8 && y < N - 8) out[y * N + x] = c;
    }

    // Sharp metallic star glint on curved steel hook crown
    if (t >= 16 && t <= 24) {
      const r = [1, 3, 5, 6, 5, 4, 2, 1, 0][t - 16];
      const sx = 123 + hSway, sy = 17 + bob;
      for (let d = -r; d <= r; d++) {
        out[sy * N + sx + d] = Math.abs(d) < 2 ? WHITE : STEEL[5];
        out[(sy + d) * N + sx] = Math.abs(d) < 2 ? WHITE : STEEL[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_rope_coil_hi;
}
]);
