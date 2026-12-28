window.pixelBatch("6881-mono",[
function(){
const wooden_peg_doll_knight_mono = (() => {
  // 小さな木製こけし騎士人形　12fps・36コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 white, 2 black
  const buf = new Uint8Array(S * S);
  const outlineSrc = new Uint8Array(S * S);

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) buf[yi * S + xi] = v;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.max(6, Math.floor(cx - rx - 1));
    const x1 = Math.min(S - 7, Math.ceil(cx + rx + 1));
    const y0 = Math.max(6, Math.floor(cy - ry - 1));
    const y1 = Math.min(S - 7, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const val = fn(u, v, Math.sqrt(d2), x, y);
          if (val >= 0) buf[y * S + x] = val;
        }
      }
    }
  }

  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(6, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 7, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(6, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 7, Math.ceil(Math.max(y0, y1) + r + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let tt = ((x - x0) * dx + (y - y0) * dy) / l2;
        if (tt < 0) tt = 0; else if (tt > 1) tt = 1;
        const qx = x0 + dx * tt, qy = y0 + dy * tt;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) {
          const side = ((x - qx) * -dy + (y - qy) * dx) / (len * Math.max(0.4, r));
          const val = fn(tt, side, d / Math.max(0.4, r), x, y);
          if (val >= 0) buf[y * S + x] = val;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const hop = Math.max(0, Math.sin(ph));
    const lift = hop * 8.5;
    const crouch = (t >= 31 || t <= 3) ? 2 : 0;
    const cx = 74;
    const baseY = Math.round(133 - lift + crouch);
    const swing = -1.15 + Math.sin(ph - 0.5) * 0.92;
    const plumeBob = Math.sin(ph - 0.9) * 4.5;

    // 1. Turned wooden kokeshi bell body
    const bodyTop = baseY - 52;
    const bodyBot = baseY;
    for (let y = bodyTop; y <= bodyBot; y++) {
      const v = (y - bodyTop) / Math.max(1, bodyBot - bodyTop);
      const hw = 18.0 + Math.sin(v * Math.PI * 0.68) * 8.4;
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / hw;
        if (x <= x0 + 1 || x >= x1 - 1) {
          plot(x, y, 2);
          continue;
        }
        if (v < 0.24) {
          // Chainmail collar (classic checkerboard mesh dots)
          if (Math.abs(v - 0.24) < 0.025) plot(x, y, 2);
          else if (u < -0.35) plot(x, y, ((x + y) & 3) === 0 ? 2 : 1);
          else plot(x, y, ((x + y) & 1) === 0 ? 1 : 2);
        } else if (v >= 0.44 && v <= 0.55) {
          // Painted leather belt with crisp bright buckle
          if (Math.abs(x - cx) <= 5) {
            plot(x, y, (Math.abs(x - cx) >= 4 || Math.abs(v - 0.495) > 0.04) ? 2 : 1);
          } else {
            plot(x, y, 2);
          }
        } else if (v < 0.80) {
          // Cozy painted knight tunic skirt (mid-dark hatch + crisp center stripe)
          if (Math.abs(u) < 0.13 && v > 0.55) plot(x, y, Math.abs(u) > 0.09 ? 2 : 1);
          else {
            const d = 6.0 + u * 4.0 + (((x + y) % 4 === 0) ? 1.8 : 0);
            plot(x, y, bayer[y & 3][x & 3] < d ? 2 : 1);
          }
        } else {
          // Natural pale birch turned wooden base
          if (y >= bodyBot - 1 || Math.abs(v - 0.80) < 0.02) plot(x, y, 2);
          else {
            const d = 0.8 + Math.max(0, u + 0.15) * 6.5;
            plot(x, y, bayer[y & 3][x & 3] < d ? 2 : 1);
          }
        }
      }
    }
    ellipse(cx, bodyBot, 23.0, 4.8, (u, v, d, x, y) => {
      if (d > 0.84) return 2;
      return bayer[y & 3][x & 3] < (v > 0.2 ? 9.5 : (u < -0.2 ? 1.5 : 4.2)) ? 2 : 1;
    });

    // 2. Plump oversized spherical wooden kokeshi head + steel helmet dome
    const hx0 = cx, hy0 = bodyTop - 20 + crouch;
    ellipse(hx0, hy0, 25.0, 24.0, (u, v, d, x, y) => {
      if (d > 0.90) return 2;
      const helmLine = -0.06 + Math.abs(u) * 0.14;
      if (v < helmLine) {
        if (v > helmLine - 0.07) return 2; // crisp visor lower ink seam
        if (v > helmLine - 0.20) return 1; // bright visor bevel highlight
        const l = -0.45 * u - 0.52 * v;
        if (l > 0.35 && l < 0.68) return 1; // gleaming helmet specular band
        return bayer[y & 3][x & 3] < (11.5 - l * 10.0) ? 2 : 1;
      }
      // Smooth birch wooden face (clean snowy paper-white with gentle right curve shade)
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const l = -0.42 * u - 0.32 * v + 0.72 * nz;
      if (l > 0.58) return 1;
      return bayer[y & 3][x & 3] < ((0.58 - l) * 9.0) ? 2 : 1;
    });
    // Helmet noseguard & gleaming rivets
    for (let dy = -5; dy <= 1; dy++) {
      plot(hx0 - 1, hy0 + dy, 2);
      plot(hx0, hy0 + dy, 1);
      plot(hx0 + 1, hy0 + dy, 2);
    }
    for (const rx of [hx0 - 15, hx0 + 15]) {
      ellipse(rx, hy0 - 5, 2.2, 2.2, (_u, _v, d) => (d > 0.65 ? 2 : 1));
    }
    // Cute stippled rosy cheeks, dark dot eyes & cheerful smile
    for (const cxk of [hx0 - 12, hx0 + 12]) {
      ellipse(cxk, hy0 + 9.5, 4.4, 2.6, (_u, _v, _d, x, y) => (((x + y) & 1) === 0 && ((x ^ y) & 2) === 0 ? 2 : 1));
    }
    ellipse(hx0 - 8, hy0 + 5.5, 2.4, 2.9, () => 2);
    ellipse(hx0 + 8, hy0 + 5.5, 2.4, 2.9, () => 2);
    plot(hx0 - 9, hy0 + 4.5, 1);
    plot(hx0 + 7, hy0 + 4.5, 1);
    for (let dx = -3; dx <= 3; dx++) {
      const sy = hy0 + 12 + (Math.abs(dx) <= 1 ? 1 : 0);
      plot(hx0 + dx, sy, 2);
      plot(hx0 + dx, sy + 1, 2);
    }

    // 3. Waving crest plume perched on helmet top with crisp white ridge
    ellipse(hx0, hy0 - 25, 6.6, 4.0, (_u, v, d) => (d > 0.78 || v > 0.35 ? 2 : 1));
    capsule(hx0, hy0 - 27, hx0 - 11 - plumeBob, hy0 - 34 + Math.abs(plumeBob) * 0.4, 6.2, (tt, side, rd, x, y) => {
      if (rd > 0.78) return 2;
      if (side < -0.15) return 1;
      return (((x + y) % 3 === 0) || tt > 0.72) ? 2 : 1;
    });
    capsule(hx0 - 9 - plumeBob, hy0 - 32, hx0 - 20 - plumeBob, hy0 - 25, 4.4, (_tt, side, rd, x, y) => {
      if (rd > 0.76) return 2;
      return side < -0.05 ? 1 : (((x + y) % 3 === 0) ? 2 : 1);
    });

    // 4. Chunky miniature wooden sword swinging energetically on right
    const shX = cx + 22;
    const shY = bodyTop + 22;
    const swX = shX + Math.cos(swing) * 31;
    const swY = shY + Math.sin(swing) * 31;
    // Handle
    capsule(shX, shY, shX + Math.cos(swing) * 9, shY + Math.sin(swing) * 9, 4.0, (_tt, _s, rd) => (rd > 0.65 ? 2 : 2));
    // Wide chunky wooden blade
    capsule(shX + Math.cos(swing) * 10, shY + Math.sin(swing) * 10, swX, swY, 4.8, (_tt, side, rd, x, y) => {
      if (rd > 0.78) return 2;
      if (side < -0.2) return 1;
      if (side > 0.42) return 2;
      return bayer[y & 3][x & 3] < 6.5 ? 2 : 1;
    });
    // Crossguard
    const px = -Math.sin(swing) * 9.5;
    const py = Math.cos(swing) * 9.5;
    capsule(
      shX + Math.cos(swing) * 9 - px, shY + Math.sin(swing) * 9 - py,
      shX + Math.cos(swing) * 9 + px, shY + Math.sin(swing) * 9 + py,
      3.1, (_tt, _s, rd) => (rd > 0.65 ? 2 : 1)
    );

    // Crisp swoosh arc trail on right during fast swing
    if (t >= 8 && t <= 22) {
      const sa0 = Math.max(-1.05, swing - 0.68);
      const sa1 = Math.min(0.65, swing - 0.08);
      for (let i = 0; i <= 18; i++) {
        const a = sa0 + (sa1 - sa0) * (i / 18);
        const rx = shX + Math.cos(a) * 36.5;
        const ry = shY + Math.sin(a) * 36.5;
        if (rx > hx0 + 25 && rx < 143) {
          plot(rx, ry, 2);
          plot(rx + 1, ry, 1);
          plot(rx + 2, ry, 2);
        }
      }
    }

    // 5. Heater shield with bright crisp cross on left side
    const sx = cx - 26;
    const sy = bodyTop + 26 - (hop > 0.4 ? 2 : 0);
    for (let dy = -13; dy <= 15; dy++) {
      const v = (dy + 13) / 28;
      const hw = v < 0.45 ? 13.5 : 13.5 * Math.max(0, 1 - Math.pow((v - 0.45) / 0.58, 1.6));
      const wInt = Math.ceil(hw);
      for (let dx = -wInt; dx <= wInt; dx++) {
        const isEdge = Math.abs(dx) >= hw - 2.4 || dy <= -11;
        const isOuter = Math.abs(dx) >= hw - 1.1 || dy === -13;
        const isCross = Math.abs(dx) <= 2.2 || Math.abs(dy + 1) <= 2.2;
        let col;
        if (isOuter) col = 2;
        else if (isEdge) col = 1;
        else if (isCross) col = 1;
        else col = (((sx + dx + sy + dy) % 2 === 0) || dx > 3 || dy > 5) ? 2 : 1;
        plot(sx + dx, sy + dy, col);
      }
    }

    // Thick hand-engraved outer ink border
    outlineSrc.set(buf);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      const heavy = y > 110;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (outlineSrc[i]) continue;
        if (outlineSrc[i - 1] || outlineSrc[i + 1] || outlineSrc[i - S] || outlineSrc[i + S] ||
            outlineSrc[i - S - 1] || outlineSrc[i - S + 1] || outlineSrc[i + S - 1] || outlineSrc[i + S + 1]) {
          buf[i] = 2;
        } else if (heavy && (outlineSrc[i - S * 2] || outlineSrc[i - 2] || outlineSrc[i + 2])) {
          buf[i] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_peg_doll_knight_mono;
},
function(){
const stained_glass_butterfly_mono = (() => {
  // ステンドグラスの青い蝶オーナメント　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 white, 2 black
  const staticBuf = new Uint8Array(S * S);
  const frameBuf = new Uint8Array(S * S);
  const outlineSrc = new Uint8Array(S * S);

  const cx = 78, cy = 76;

  function plot(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) buf[yi * S + xi] = v;
  }

  function disc(buf, cx0, cy0, r, v) {
    const x0 = Math.max(6, Math.floor(cx0 - r));
    const x1 = Math.min(S - 7, Math.ceil(cx0 + r));
    const y0 = Math.max(6, Math.floor(cy0 - r));
    const y1 = Math.min(S - 7, Math.ceil(cy0 + r));
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy0;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx0;
        if (dx * dx + dy * dy <= r2) buf[y * S + x] = v;
      }
    }
  }

  function ellipse(buf, cx0, cy0, rx, ry, fn) {
    const x0 = Math.max(6, Math.floor(cx0 - rx - 1));
    const x1 = Math.min(S - 7, Math.ceil(cx0 + rx + 1));
    const y0 = Math.max(6, Math.floor(cy0 - ry - 1));
    const y1 = Math.min(S - 7, Math.ceil(cy0 + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy0) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx0) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const val = fn(u, v, Math.sqrt(d2), x, y);
          if (val >= 0) buf[y * S + x] = val;
        }
      }
    }
  }

  function leadLine(buf, x0, y0, x1, y1, r) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      disc(buf, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r, 2);
    }
  }

  // Pre-bake brass hanging ring, stem, curled filigree antennae, central iron body
  ellipse(staticBuf, cx, 23, 7.2, 7.2, (_u, v, d) => {
    if (d < 0.48) return -1;
    if (d > 0.80 || v > 0.35) return 2;
    return 1;
  });
  leadLine(staticBuf, cx, 30, cx, 46, 1.5);
  for (let y = 30; y <= 46; y++) plot(staticBuf, cx - 1, y, 1);

  // Curled iron antennae with bead tips
  leadLine(staticBuf, cx - 2, 51, cx - 16, 32, 1.4);
  leadLine(staticBuf, cx + 2, 51, cx + 16, 32, 1.4);
  ellipse(staticBuf, cx - 17, 33, 3.2, 3.2, (_u, _v, d) => (d > 0.65 ? 2 : 1));
  ellipse(staticBuf, cx + 17, 33, 3.2, 3.2, (_u, _v, d) => (d > 0.65 ? 2 : 1));

  // Distinct glass facet pattern generator so panes read crisply like real stained glass
  function paneTexture(id, x, y, inSheen) {
    if (inSheen) return 1;
    if (id === 0) return bayer[y & 3][x & 3] < 2.5 ? 2 : 1;               // luminous ice glass
    if (id === 1) return ((x + y) % 4 === 0) ? 2 : 1;                      // airy diagonal glass
    if (id === 2) return bayer[y & 3][x & 3] < 7.5 ? 2 : 1;               // cerulean mid-tone
    if (id === 3) return ((x - y + 200) % 3 === 0) ? 2 : 1;                // hatched teal pane
    return bayer[y & 3][x & 3] < 9.8 ? 2 : 1;                             // deep cobalt edge pane
  }

  function drawWing(side, fold, glintPos) {
    // Upper stained-glass forewing with bold black lead cames
    const rx = 31.5 - fold * 5.2;
    const ry = 25.0;
    for (let dy = -38; dy <= 23; dy++) {
      for (let dx = 4; dx <= 62; dx++) {
        const nx = (dx - 29) / rx;
        const ny = (dy + 9 - (dx - 22) * -0.24 + fold * 3.5) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const x = Math.round(cx + side * dx);
        const y = Math.round(cy + dy);
        const diag1 = dx * 0.55 + dy;
        const diag2 = dx - dy * 1.25;
        const onLead = r2 > 0.84 || Math.abs(diag1 - 9.8) < 1.25 || Math.abs(diag1 - 25.2) < 1.25 || Math.abs(diag2 - 32.0) < 1.25;
        if (onLead) {
          plot(frameBuf, x, y, 2);
        } else {
          const sDist = Math.abs((dx * 0.7 - dy * 0.5) - glintPos);
          const sheen = sDist < 4.8;
          let paneId;
          if (dx > 40) paneId = dy < -9 ? 4 : 3;
          else if (diag1 < 9.8) paneId = 0;
          else if (diag1 < 25.2) paneId = dx < 26 ? 1 : 2;
          else paneId = 4;
          plot(frameBuf, x, y, paneTexture(paneId, x, y, sheen));
        }
      }
    }

    // Lower rounded stained-glass hindwing with scalloped lead border
    const hrx = 21.5 - fold * 3.6;
    const hry = 21.0;
    for (let dy = 6; dy <= 52; dy++) {
      for (let dx = 4; dx <= 44; dx++) {
        const nx = (dx - 21) / hrx;
        const ny = (dy - 27 - fold * 2.5) / hry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const x = Math.round(cx + side * dx);
        const y = Math.round(cy + dy);
        const onLead = r2 > 0.82 || Math.abs(dx - 21) < 1.20 || Math.abs(dy - 27) < 1.20;
        if (onLead) {
          plot(frameBuf, x, y, 2);
        } else {
          const sDist = Math.abs((dx * 0.8 + dy * 0.3) - glintPos * 0.9);
          const sheen = sDist < 4.0;
          const paneId = dx < 21 ? (dy < 27 ? 1 : 0) : (dy < 27 ? 2 : 3);
          plot(frameBuf, x, y, paneTexture(paneId, x, y, sheen));
        }
      }
    }
  }

  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(frameBuf, cx0 + i, cy0, 2);
      plot(frameBuf, cx0, cy0 + i, 2);
    }
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(frameBuf, cx0 + i, cy0 + j, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(frameBuf, cx0 + i, cy0, 1);
      plot(frameBuf, cx0, cy0 + i, 1);
    }
    plot(frameBuf, cx0, cy0, 1);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const flap = Math.sin(ph) * 0.5 + 0.5;
    const glintPos = 6 + (t / 48) * 58;
    frameBuf.set(staticBuf);

    drawWing(-1, flap * 0.68, glintPos);
    drawWing(1, flap * 0.68, glintPos);

    // Segmented leaded butterfly thorax & abdomen overlaid crisply down center
    ellipse(frameBuf, cx, 55, 6.2, 6.2, (u, _v, d) => (d > 0.78 ? 2 : u < -0.25 ? 1 : 2));
    ellipse(frameBuf, cx, 71, 6.8, 11.4, (u, _v, d) => (d > 0.80 ? 2 : u < -0.28 ? 1 : 2));
    ellipse(frameBuf, cx, 95, 5.0, 14.0, (u, _v, d) => (d > 0.78 ? 2 : u < -0.25 ? 1 : 2));
    for (let y = 63; y <= 104; y += 9) {
      for (let dx = -4; dx <= 4; dx++) plot(frameBuf, cx + dx, y, 2);
    }

    // Iridescent light sparkles drifting beneath wings
    for (let i = 0; i < 6; i++) {
      const mp = (t / 48 + i * 0.17) % 1;
      const side = (i & 1) === 0 ? -1 : 1;
      const sx = Math.round(cx + side * (24 + (i % 3) * 13 + Math.sin(mp * Math.PI * 2 + i) * 6));
      const sy = Math.round(88 + mp * 42);
      if (mp < 0.88 && sy < 137) {
        if (mp > 0.25 && mp < 0.62) sparkle(sx, sy, 4);
        else {
          plot(frameBuf, sx - 1, sy, 2); plot(frameBuf, sx + 1, sy, 2);
          plot(frameBuf, sx, sy - 1, 2); plot(frameBuf, sx, sy + 1, 2);
          plot(frameBuf, sx, sy, 1);
        }
      }
    }

    // Hand-engraved outer ink border
    outlineSrc.set(frameBuf);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (outlineSrc[i]) continue;
        if (outlineSrc[i - 1] || outlineSrc[i + 1] || outlineSrc[i - S] || outlineSrc[i + S] ||
            outlineSrc[i - S - 1] || outlineSrc[i - S + 1] || outlineSrc[i + S - 1] || outlineSrc[i + S + 1]) {
          frameBuf[i] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_butterfly_mono;
},
function(){
const leather_cricket_ball_mono = (() => {
  // 白い縫い目の深紅クリケット球　12fps・36コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 white, 2 black
  const buf = new Uint8Array(S * S);

  const R = 58.0; // diameter 116px -> 74.4% base occupancy across all 60 frames
  const tilt = 0.45;
  const cosT = Math.cos(tilt), sinT = Math.sin(tilt);

  // Precompute static sphere local pixel coordinates, lighting, tilted coords, and edge border flag
  const pxDx = [];
  const pxDy = [];
  const pxTx = [];
  const pxTy = [];
  const pxTz = [];
  const pxBaseD = [];
  const pxSpec = [];
  const pxEdge = [];

  const Ri = Math.ceil(R);
  for (let dy = -Ri; dy <= Ri; dy++) {
    for (let dx = -Ri; dx <= Ri; dx++) {
      const u = dx / R;
      const v = dy / R;
      const r2 = u * u + v * v;
      if (r2 > 1.0) continue;
      const nz = Math.sqrt(1 - r2);
      const tx = u * cosT - v * sinT;
      const ty = u * sinT + v * cosT;
      const diff = -0.45 * u - 0.50 * v + 0.74 * nz;
      const specSpot = Math.hypot(u + 0.36, v + 0.38);
      pxDx.push(dx);
      pxDy.push(dy);
      pxTx.push(tx);
      pxTy.push(ty);
      pxTz.push(nz);
      pxBaseD.push(11.8 - diff * 10.2 + (r2 > 0.80 ? (r2 - 0.80) * 16.0 : 0));
      pxSpec.push(specSpot < 0.21 ? 1 : specSpot < 0.29 ? 2 : 0);
      pxEdge.push(r2 > 0.90 ? 1 : 0);
    }
  }
  const count = pxDx.length;

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) buf[yi * S + xi] = v;
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const hop = Math.abs(Math.sin(ph));
    const cx = 78;
    const cy = Math.round(83 - hop * 12.0);
    const spin = ph * 2.0;
    const cosS = Math.cos(spin), sinS = Math.sin(spin);

    for (let k = 0; k < count; k++) {
      const x = cx + pxDx[k];
      const y = cy + pxDy[k];
      const i = y * S + x;

      if (pxEdge[k]) {
        buf[i] = 2; // crisp hand-engraved thick outline around ball
        continue;
      }

      const tx = pxTx[k];
      const ry = pxTy[k];
      const tz = pxTz[k];
      const rx = tx * cosS + tz * sinS;
      const rz = -tx * sinS + tz * cosS;
      const dSeam = Math.abs(rx);

      if (dSeam < 0.032) {
        buf[i] = 2; // deep dark center seam groove
      } else if (dSeam < 0.145) {
        const lon = Math.atan2(ry, rz);
        const rowOuter = Math.abs(dSeam - 0.095) < 0.028;
        const stitchDash = Math.sin(lon * 22.0) > -0.18;
        if (rowOuter && stitchDash) {
          buf[i] = 1; // crisp stark paper-white raised leather stitch rows!
        } else if (Math.abs(dSeam - 0.056) < 0.015) {
          buf[i] = (bayer[y & 3][x & 3] < 5.5) ? 2 : 1;
        } else {
          // Dark leather seam welt framing white stitches
          buf[i] = 2;
        }
      } else {
        const sp = pxSpec[k];
        if (sp === 1) {
          buf[i] = 1; // crisp glossy polish highlight patch
        } else if (sp === 2) {
          buf[i] = bayer[y & 3][x & 3] < 3.0 ? 2 : 1;
        } else {
          const grain = (((Math.round(rx * 18) * 7 + Math.round(ry * 18) * 13) & 7) === 0) ? 3.2 : 0;
          const hatch = (pxBaseD[k] > 9.5 && ((x + y) % 3 === 0)) ? 2.4 : 0;
          const d = pxBaseD[k] + grain + hatch;
          buf[i] = bayer[y & 3][x & 3] < d ? 2 : 1;
        }
      }
    }

    // Crisp curved bounce arc ticks underneath when airborne
    if (hop > 0.42) {
      for (let dx = -22; dx <= 22; dx += 4) {
        if (Math.abs(dx) <= 4) continue;
        const y = Math.round(140 - Math.abs(dx) * 0.12);
        plot(cx + dx - 1, y, 2);
        plot(cx + dx, y, 1);
        plot(cx + dx + 1, y, 2);
        plot(cx + dx, y + 1, 2);
        plot(cx + dx, y - 1, 2);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leather_cricket_ball_mono;
},
function(){
const brass_pocket_trumpet_mono = (() => {
  // ころんと可愛いミニトランペット　12fps・36コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 white, 2 black
  const staticBuf = new Uint8Array(S * S);
  const frameBuf = new Uint8Array(S * S);
  const outlineSrc = new Uint8Array(S * S);

  function plot(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) buf[yi * S + xi] = v;
  }

  function ellipse(buf, cx0, cy0, rx, ry, fn) {
    const x0 = Math.max(6, Math.floor(cx0 - rx - 1));
    const x1 = Math.min(S - 7, Math.ceil(cx0 + rx + 1));
    const y0 = Math.max(6, Math.floor(cy0 - ry - 1));
    const y1 = Math.min(S - 7, Math.ceil(cy0 + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy0) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx0) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const val = fn(u, v, Math.sqrt(d2), x, y);
          if (val >= 0) buf[y * S + x] = val;
        }
      }
    }
  }

  function capsule(buf, x0, y0, x1, y1, r, fn) {
    const minX = Math.max(6, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 7, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(6, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 7, Math.ceil(Math.max(y0, y1) + r + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let tt = ((x - x0) * dx + (y - y0) * dy) / l2;
        if (tt < 0) tt = 0; else if (tt > 1) tt = 1;
        const qx = x0 + dx * tt, qy = y0 + dy * tt;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) {
          const side = ((x - qx) * -dy + (y - qy) * dx) / (len * Math.max(0.4, r));
          const val = fn(tt, side, d / Math.max(0.4, r), x, y);
          if (val >= 0) buf[y * S + x] = val;
        }
      }
    }
  }

  function drawPipeLoop(buf, cx0, cy0, rx, ry, thick) {
    const steps = 80;
    for (let s = 0; s <= steps; s++) {
      const a = (s / steps) * Math.PI * 2;
      ellipse(buf, cx0 + Math.cos(a) * rx, cy0 + Math.sin(a) * ry, thick, thick, () => 2);
    }
    for (let s = 0; s <= steps; s++) {
      const a = (s / steps) * Math.PI * 2;
      ellipse(buf, cx0 + Math.cos(a) * rx, cy0 + Math.sin(a) * ry, thick - 1.5, thick - 1.5, (_u, v, _d, x, y) => {
        if (v < -0.12) return 1;
        if (v > 0.56) return 2;
        return bayer[y & 3][x & 3] < 6.0 ? 2 : 1;
      });
    }
  }

  // Pre-bake static tubing loops, leadpipe, mouthpiece, spit valve
  drawPipeLoop(staticBuf, 68, 97, 30.0, 21.0, 6.8);
  drawPipeLoop(staticBuf, 74, 83, 26.5, 13.8, 6.0);

  // Leadpipe & mouthpiece
  capsule(staticBuf, 20, 75, 51, 75, 5.2, (_tt, side, rd, x, y) => {
    if (rd > 0.72) return 2;
    if (side < -0.18) return 1;
    if (side > 0.45) return 2;
    return bayer[y & 3][x & 3] < 6.0 ? 2 : 1;
  });
  capsule(staticBuf, 16, 75, 27, 75, 7.2, (_tt, side, rd) => {
    if (rd > 0.78) return 2;
    return side < 0.05 ? 1 : 2;
  });
  ellipse(staticBuf, 16, 75, 3.6, 7.2, () => 2);

  // Bottom spit-valve lever
  capsule(staticBuf, 93, 101, 104, 108, 2.5, (_tt, _s, rd) => (rd > 0.55 ? 2 : 1));

  function drawNote(cx0, cy0) {
    // Crisp black-halo white-glint eighth note
    ellipse(frameBuf, cx0, cy0, 6.4, 5.0, () => 1);
    for (let dy = -1; dy <= 17; dy++) {
      plot(frameBuf, cx0 + 4, cy0 - dy, 1);
      plot(frameBuf, cx0 + 6, cy0 - dy, 1);
    }
    ellipse(frameBuf, cx0, cy0, 5.0, 3.8, () => 2);
    for (let dy = 0; dy <= 16; dy++) {
      plot(frameBuf, cx0 + 5, cy0 - dy, 2);
      plot(frameBuf, cx0 + 4, cy0 - dy, 2);
    }
    plot(frameBuf, cx0 + 6, cy0 - 14, 2);
    plot(frameBuf, cx0 + 7, cy0 - 13, 2);
    plot(frameBuf, cx0 + 8, cy0 - 11, 2);
    plot(frameBuf, cx0 + 8, cy0 - 9, 2);
    plot(frameBuf, cx0 + 9, cy0 - 10, 2);
    plot(frameBuf, cx0 - 2, cy0 - 1, 1);
    plot(frameBuf, cx0 - 1, cy0 - 2, 1);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const sheenX = 28 + (t / 36) * 104;
    frameBuf.set(staticBuf);

    // 1. Flared sweeping brass bell with animated vertical glint band
    for (let dx = 0; dx <= 47; dx++) {
      const u = dx / 47;
      const hw = 6.6 + Math.pow(u, 2.2) * 24.8;
      const x = 77 + dx;
      const cy = 75 - u * 10.0;
      const yMin = -Math.ceil(hw), yMax = Math.ceil(hw);
      for (let dy = yMin; dy <= yMax; dy++) {
        const v = dy / Math.max(1, hw);
        const y = Math.round(cy + dy);
        if (Math.abs(dy) >= hw - 1.8) {
          plot(frameBuf, x, y, 2);
          continue;
        }
        const glint = Math.abs(x - sheenX) < 6.5 && v < 0.15;
        if (glint || (v > -0.62 && v < -0.22)) {
          plot(frameBuf, x, y, 1); // crisp gleaming brass top reflection band
        } else if (v > 0.55) {
          plot(frameBuf, x, y, 2);
        } else {
          const d = 4.2 + (v + 0.25) * 9.5;
          plot(frameBuf, x, y, bayer[y & 3][x & 3] < d ? 2 : 1);
        }
      }
    }
    // Engraved bell cavity throat with radial brass shading lines fading to dark core
    ellipse(frameBuf, 124, 65, 9.8, 30.2, (u, v, d, x, y) => {
      if (d > 0.88) return 2;
      if (d > 0.76) return v < 0.35 ? 1 : 2;
      if (u < -0.25) return (Math.abs(v) < 0.72 && ((y % 4) === 0)) ? 1 : 2;
      const tone = 11.2 - u * 9.5 + ((Math.round(Math.atan2(v, u) * 8) & 1) ? 1.8 : -1.2);
      return bayer[y & 3][x & 3] < tone ? 2 : 1;
    });

    // 2. Three chunky vertical piston valve casings with bouncing pearl buttons!
    for (let i = 0; i < 3; i++) {
      const vx = 55 + i * 14;
      const topY = 66;
      const botY = 108;
      const pPhase = (t - i * 12 + 36) % 36;
      const press = pPhase < 10 ? Math.sin((pPhase / 10) * Math.PI) * 8.2 : 0;

      // Valve bottom cap
      ellipse(frameBuf, vx, botY + 2, 6.0, 3.2, (_u, _v, d) => (d > 0.65 ? 2 : 2));
      // Valve cylinder barrel
      for (let y = topY; y <= botY; y++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (Math.abs(dx) === 5 || y === topY || y === botY - 1 || y === topY + 1) {
            plot(frameBuf, vx + dx, y, 2);
          } else if (dx <= -1 && dx >= -3) {
            plot(frameBuf, vx + dx, y, 1);
          } else if (dx >= 3) {
            plot(frameBuf, vx + dx, y, 2);
          } else {
            plot(frameBuf, vx + dx, y, bayer[y & 3][(vx + dx) & 3] < 6.5 ? 2 : 1);
          }
        }
      }
      // Animated thin silver piston stem
      const stemTop = Math.round(topY - 13 + press);
      for (let y = stemTop; y < topY; y++) {
        plot(frameBuf, vx - 2, y, 2);
        plot(frameBuf, vx - 1, y, 1);
        plot(frameBuf, vx, y, 1);
        plot(frameBuf, vx + 1, y, 2);
      }
      // Chunky pearl-white finger button cap
      ellipse(frameBuf, vx, stemTop, 6.2, 3.3, (_u, v, d) => (d > 0.72 || v > 0.35 ? 2 : 1));
    }

    // 3. Joyful floating eighth notes rising out-right from the bell
    for (let k = 0; k < 2; k++) {
      const np = ((t / 36) + k * 0.5) % 1;
      if (np < 0.85) {
        const nx = Math.round(121 + np * 11);
        const ny = Math.round(52 - np * 19 + Math.sin(np * Math.PI * 2 + ph) * 3.0);
        if (nx <= 135 && ny >= 24) drawNote(nx, ny);
      }
    }

    // Thick hand-engraved outer ink border
    outlineSrc.set(frameBuf);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      const heavy = y > 108;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (outlineSrc[i]) continue;
        if (outlineSrc[i - 1] || outlineSrc[i + 1] || outlineSrc[i - S] || outlineSrc[i + S] ||
            outlineSrc[i - S - 1] || outlineSrc[i - S + 1] || outlineSrc[i + S - 1] || outlineSrc[i + S + 1]) {
          frameBuf[i] = 2;
        } else if (heavy && (outlineSrc[i - S * 2] || outlineSrc[i - 2] || outlineSrc[i + 2])) {
          frameBuf[i] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_pocket_trumpet_mono;
},
function(){
const polished_tiger_eye_gem_mono = (() => {
  // 金茶の帯が走るタイガーアイ原石　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 white, 2 black
  const buf = new Uint8Array(S * S);

  function inStone(x, y) {
    const u = (x - 78) / 59.0;
    const v = (y - 80) / 48.0;
    const ru = u * 0.96 + v * 0.16;
    const rv = -u * 0.18 + v * 0.98;
    const squash = rv > 0.35 ? 1 + (rv - 0.35) * 0.45 : 1;
    const warp = Math.sin(u * 2.2) * 0.06 - Math.cos(v * 2.5) * 0.04;
    return (ru * ru + (rv * squash) * (rv * squash) + warp) <= 0.98;
  }

  // Pre-bake stone mask, border thickness, lighting, silky wavy strata, and gloss patch
  const stoneMask = new Uint8Array(S * S);
  for (let y = 20; y <= 136; y++) {
    for (let x = 14; x <= 142; x++) {
      if (inStone(x, y)) stoneMask[y * S + x] = 1;
    }
  }

  const pxIdx = [];
  const pxX = [];
  const pxY = [];
  const pxB = [];
  const pxU = [];
  const pxV = [];
  const pxStrata = [];
  const pxFine = [];
  const pxBaseLit = [];
  const pxGloss = [];
  const pxBorder = [];

  for (let y = 20; y <= 136; y++) {
    for (let x = 14; x <= 142; x++) {
      const idx = y * S + x;
      if (!stoneMask[idx]) continue;

      let nearOut = false;
      const rad = y > 98 ? 3 : 2;
      for (let oy = -rad; oy <= rad && !nearOut; oy++) {
        for (let ox = -rad; ox <= rad; ox++) {
          if (ox * ox + oy * oy <= rad * rad + 1 && !stoneMask[(y + oy) * S + (x + ox)]) {
            nearOut = true;
            break;
          }
        }
      }

      const u = (x - 78) / 59.0;
      const v = (y - 80) / 48.0;
      const r2 = Math.min(0.99, u * u * 0.92 + v * v * 0.95);
      const nz = Math.sqrt(1 - r2);
      const fCoord = v * 9.5 + u * 2.6 + Math.sin(u * 3.8 + v * 1.4) * 0.65;
      const strata = Math.sin(fCoord * 2.4) * 0.5 + 0.5;
      const fine = Math.sin(fCoord * 9.0 + u * 4.0) * 0.16;
      const lit = -0.35 * u - 0.42 * v + 0.62 * nz;
      const rimBounce = (r2 > 0.78 && u + v > 0.48) ? 0.14 : 0;

      const isDot = Math.hypot(u + 0.48, v + 0.30) < 0.068;
      const isGloss = (Math.abs((u + 0.34) * 0.72 + (v + 0.42) * 0.68) < 0.068 && u > -0.58 && u < -0.16 && v < -0.22);

      pxIdx.push(idx);
      pxX.push(x);
      pxY.push(y);
      pxB.push(bayer[y & 3][x & 3]);
      pxU.push(u);
      pxV.push(v);
      pxStrata.push(strata);
      pxFine.push(fine);
      pxBaseLit.push(lit * 0.40 + strata * 0.42 + fine + rimBounce);
      pxGloss.push((isDot || isGloss) ? 1 : 0);
      pxBorder.push(nearOut ? 1 : 0);
    }
  }
  const count = pxIdx.length;

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) buf[yi * S + xi] = v;
  }

  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, 2);
      plot(cx0, cy0 + i, 2);
    }
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= 3) plot(cx0 + i, cy0 + j, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx0 + i, cy0, 1);
      plot(cx0, cy0 + i, 1);
    }
    plot(cx0, cy0, 1);
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bandPos = Math.sin(ph) * 0.72;
    const bandPos2 = -0.75 + Math.cos(ph) * 0.45;

    for (let k = 0; k < count; k++) {
      const idx = pxIdx[k];
      if (pxBorder[k]) {
        buf[idx] = 2;
        continue;
      }
      if (pxGloss[k]) {
        buf[idx] = 1; // crisp diagonal polish streak & specular pin dot
        continue;
      }

      const u = pxU[k], v = pxV[k];
      const diag = u * 0.85 - v * 0.42;
      const d1 = diag - bandPos;
      const chatoyance = Math.exp(-d1 * d1 * 34.0);
      const d2 = diag - bandPos2;
      const secondary = Math.exp(-d2 * d2 * 46.0) * 0.36;

      let val = pxBaseLit[k] + chatoyance * 0.74 + secondary;
      if (pxStrata[k] < 0.32 && chatoyance < 0.32) val -= 0.25;

      // Rich woodcut mineral fiber contrast: deep hatched espresso vs silky white gold sheen
      let d = 14.0 - val * 14.5;
      if (pxStrata[k] < 0.26 && chatoyance < 0.45 && ((pxX[k] + pxY[k] * 2) % 3 === 0)) d += 2.2;
      buf[idx] = pxB[k] < d ? 2 : 1;
    }

    // Crisp black-halo diamond sparkles winking as golden chatoyance glides across stone
    if (bandPos > -0.25 && bandPos < 0.25) {
      sparkle(54 + Math.round(bandPos * 22), 54, 5);
    }
    if (bandPos > 0.35) {
      sparkle(104, 66, 3);
    }
    if (bandPos < -0.35) {
      sparkle(40, 92, 3);
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return polished_tiger_eye_gem_mono;
},
function(){
const woven_straw_whisk_broom_mono = (() => {
  // 赤い糸で編んだ小さな卓上ほうき　12fps・32コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const grp = new Uint8Array(size * size);
  const tmp = new Uint8Array(size * size);

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function setPx(x, y, v, g) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    const i = y * size + x;
    buf[i] = v;
    grp[i] = g;
  }

  function applyOutline(minX, minY, maxX, maxY) {
    tmp.set(buf);
    const x0 = Math.max(4, minX);
    const y0 = Math.max(4, minY);
    const x1 = Math.min(size - 5, maxX);
    const y1 = Math.min(size - 5, maxY);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i] !== 0) continue;
        // Varied 2px-3px woodcut outline, firmer on shadow bottom-right
        let hit = false;
        if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - size] || tmp[i + size] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - size * 2] || tmp[i + size * 2] ||
          tmp[i - size - 1] || tmp[i - size + 1] || tmp[i + size - 1] || tmp[i + size + 1]
        ) {
          hit = true;
        } else if (
          tmp[i - size - 2] || tmp[i - size * 2 - 1] || tmp[i - size * 2 - 2] ||
          tmp[i - size + 2] || tmp[i - size * 2 + 1] ||
          tmp[i + size - 2] || tmp[i + size * 2 - 1] ||
          tmp[i - 3] || tmp[i - size * 3]
        ) {
          hit = true;
        }
        if (hit) buf[i] = 2;
      }
    }
  }

  function addSpark(cx, cy, r) {
    const xi = Math.round(cx);
    const yi = Math.round(cy);
    // Crisp black ink halo around white diamond star
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const ax = dx < 0 ? -dx : dx;
        const ay = dy < 0 ? -dy : dy;
        const manh = ax + ay;
        if (
          (ax <= 1 && ay <= r + 1) ||
          (ay <= 1 && ax <= r + 1) ||
          manh <= Math.max(2, r - 1)
        ) {
          setPx(xi + dx, yi + dy, 2, 9);
        }
      }
    }
    for (let d = -r; d <= r; d++) {
      setPx(xi + d, yi, 1, 9);
      setPx(xi, yi + d, 1, 9);
    }
    if (r >= 3) {
      setPx(xi - 1, yi - 1, 1, 9);
      setPx(xi + 1, yi - 1, 1, 9);
      setPx(xi - 1, yi + 1, 1, 9);
      setPx(xi + 1, yi + 1, 1, 9);
    }
  }

  function addDustCrumb(cx, cy, big) {
    const xi = Math.round(cx);
    const yi = Math.round(cy);
    const r = big ? 3 : 2;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r) {
          setPx(xi + dx, yi + dy, d2 <= (r - 1.3) * (r - 1.3) ? 1 : 2, 9);
        }
      }
    }
  }

  const dustSpecs = [
    { off: 0, side: 1, ox: 42, oy: 112 },
    { off: 8, side: 1, ox: 50, oy: 105 },
    { off: 16, side: -1, ox: 114, oy: 112 },
    { off: 23, side: -1, ox: 106, oy: 104 },
    { off: 4, side: -1, ox: 118, oy: 119 },
    { off: 19, side: 1, ox: 38, oy: 119 }
  ];

  return function(frame = 0) {
    buf.fill(0);
    grp.fill(0);
    const t = frame % 32;
    const ph = (t / 32) * Math.PI * 2;
    const ang = Math.sin(ph) * 0.21;
    const vel = Math.cos(ph);
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const px = 78;
    const py = 35;

    // 1. Braided cord hanging loop above handle cap
    for (let y = 16; y <= 38; y++) {
      for (let x = 62; x <= 94; x++) {
        const dx = x + 0.5 - px;
        const dy = y + 0.5 - py;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca + 7.2;
        const ex = lx / 8.4;
        const ey = ly / 6.2;
        const er = Math.sqrt(ex * ex + ey * ey);
        if (er >= 0.60 && er <= 1.02) {
          const ridge = Math.sin(Math.atan2(ey, ex) * 14.0) > 0.15;
          const isLit = ey < -0.25 || (ex < -0.2 && ridge);
          setPx(x, y, er > 0.90 || er < 0.70 ? 2 : (isLit ? 1 : ((x + y) & 1 ? 2 : 1)), 1);
        }
      }
    }

    // 2. Main whisk broom transformed raster
    for (let y = 30; y <= 138; y++) {
      const row = y * size;
      for (let x = 18; x <= 138; x++) {
        const dx = x + 0.5 - px;
        const dy = y + 0.5 - py;
        let lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (ly < 0 || ly > 95.5) continue;

        // Lively tip lag flexing opposite sweep direction
        if (ly > 35) {
          const flex = (ly - 35) / 60.5;
          lx -= vel * flex * flex * 7.6;
        }

        let hw;
        if (ly < 19) {
          hw = 9.8 + Math.sin((ly / 19) * Math.PI) * 1.6;
        } else if (ly < 36) {
          hw = 9.6 + (ly - 19) * 0.31;
        } else {
          const f = (ly - 36) / 59.5;
          hw = 11.8 + Math.pow(f, 0.87) * 32.2;
        }

        const u = lx / hw;
        if (u < -1 || u > 1) continue;

        // Natural scalloped tuft bristle tips
        let tipCut = 93.8;
        if (ly > 82) {
          const arch = (1 - u * u) * 3.0;
          const tufts = Math.sin(u * 27.0) * 1.9 + Math.cos(u * 45.0 + 1.1) * 1.1;
          tipCut = 90.2 + arch + tufts;
        }
        if (ly > tipCut) continue;

        const bt = bayer[y & 3][x & 3];
        let v = 1;
        let g = 2;

        if (ly < 5.8) {
          // Trimmed straw butt cap poking above red twine handle
          const fiber = Math.sin(lx * 2.3);
          if (fiber < -0.58 || ly > 4.7) v = 2;
          else if (u > 0.35 && bt < 7) v = 2;
          else v = 1;
          g = 1;
        } else if (ly < 36.5) {
          // Red diamond-braided cord handle wrap (rich dark engraving)
          g = 2;
          const inRing = ly > 28.4 && ly < 32.6 && Math.abs(lx) < hw - 1.5;
          if (inRing) {
            if (ly < 29.4 || ly > 31.6) v = 2;
            else {
              let dens = 1.6 + (u + 0.5) * 5.8;
              if (u < -0.35) dens = 0.0;
              v = bt < dens ? 2 : 1;
            }
          } else {
            const pA = ((lx + ly * 1.18 + 80) % 8.4) - 4.2;
            const pB = ((lx - ly * 1.18 + 80) % 8.4) - 4.2;
            const seam = Math.abs(pA) < 0.8 || Math.abs(pB) < 0.8;
            const crown = Math.abs(pA) > 2.8 && Math.abs(pB) > 2.8;
            const band = (ly - 5.8) % 6.4;
            let dens = 6.8 + u * 4.8 + (band < 1.2 ? 3.2 : 0.0);
            if (seam) dens += 7.0;
            if (crown && u < 0.25) dens -= 5.0;
            if (u < -0.66 && !seam && band > 1.1) dens = 1.0;
            if (ly < 7.2 || ly > 35.2) v = 2;
            else v = bt < dens ? 2 : 1;
          }
        } else {
          // Radiating woven straw whisk fan with two crisp red stitched twine rows
          g = 3;
          const f = (ly - 36.5) / 57.5;
          const s1Y = 52.0 + u * u * 3.4;
          const s2Y = 68.5 + u * u * 5.0;
          const dS1 = Math.abs(ly - s1Y);
          const dS2 = Math.abs(ly - s2Y);
          const stitchDash1 = Math.cos(u * 21.0) > -0.35;
          const stitchDash2 = Math.cos(u * 27.0 + 0.6) > -0.32;
          const inStitch = (dS1 < 2.9 && stitchDash1) || (dS2 < 2.8 && stitchDash2);

          if (inStitch) {
            g = 4;
            const localD = dS1 < 3.6 ? ly - s1Y : ly - s2Y;
            const edge = Math.abs(localD) > 2.0;
            if (edge) v = 2;
            else if (localD < -0.5 && u < 0.35) v = 1;
            else v = bt < (7.8 + u * 5.0) ? 2 : 1;
          } else {
            // Crisp parallel woodcut straw fibers (airy on sunlit side, never muddy)
            const stalkPos = u * 16.5;
            const rib = Math.sin(stalkPos * Math.PI);
            const bundleEdge = Math.abs(Math.sin(stalkPos * Math.PI * 0.5)) < 0.08 && f > 0.14;
            const fineLine = Math.sin(stalkPos * Math.PI * 2.0 + ly * 0.08) > 0.82;
            const aboveHighlight = (ly < s1Y - 2.9 && ly > s1Y - 4.4) || (ly < s2Y - 2.8 && ly > s2Y - 4.3);
            const nearShadow = (ly > s1Y + 2.8 && ly < s1Y + 5.6) || (ly > s2Y + 2.7 && ly < s2Y + 5.4);
            const nearTips = ly > tipCut - 5.2;

            let dens = 1.6 + u * 3.1 + f * 1.1;
            if (rib < -0.56) dens += 5.4;
            else if (rib < -0.18) dens += 1.6;
            else if (rib > 0.5) dens -= 2.4;

            if (bundleEdge) v = 2;
            else if (aboveHighlight && u < 0.55) v = 1;
            else if (nearTips && rib < -0.12) v = 2;
            else if (nearShadow) v = bt < (dens + 4.4) ? 2 : 1;
            else if (fineLine && u > -0.2 && hash2(x >> 1, y >> 1) > 0.4) v = 2;
            else v = bt < dens ? 2 : 1;
            if (u < -0.58 && rib > -0.25 && !nearShadow && !nearTips) v = 1;
          }
        }

        if (ly > 35.2 && ly < 37.3) v = 2;
        buf[row + x] = v;
        grp[row + x] = g;
      }
    }

    // 3. Outer bold woodcut ink outline
    applyOutline(14, 14, 142, 142);

    // 4. Swept-away sparkling dust motes & tiny crumbs
    for (let i = 0; i < dustSpecs.length; i++) {
      const ds = dustSpecs[i];
      const age = (t + ds.off) % 16;
      if (age < 11) {
        const life = age / 11;
        const sx = ds.ox + ds.side * life * -16;
        const sy = ds.oy - Math.sin(life * Math.PI) * 10.5 - life * 4.0;
        if (age >= 2 && age <= 5) addSpark(sx, sy, 4);
        else if (age === 1 || age === 6 || age === 7) addSpark(sx, sy, 3);
        else addDustCrumb(sx, sy, age < 9);
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return woven_straw_whisk_broom_mono;
},
function(){
const golden_shield_dome_fx_mono = (() => {
  // 六角網目が光る黄金バリア球　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const SQRT3 = 1.7320508;
  const INV_SQRT3_3 = SQRT3 / 3;
  const HEX_K = 0.8660254;
  const HEX_SCALE = 17.6;

  function hexEdgeDist(px, py) {
    const q = (INV_SQRT3_3 * px - py / 3) / HEX_SCALE;
    const r = (0.6666667 * py) / HEX_SCALE;
    const s = -q - r;
    let rq = Math.round(q);
    let rr = Math.round(r);
    const rs = Math.round(s);
    const dq = Math.abs(rq - q);
    const dr = Math.abs(rr - r);
    const ds = Math.abs(rs - s);
    if (dq > dr && dq > ds) rq = -rr - rs;
    else if (dr > ds) rr = -rq - rs;
    const cx = HEX_SCALE * SQRT3 * (rq + rr * 0.5);
    const cy = HEX_SCALE * 1.5 * rr;
    const lx = Math.abs(px - cx);
    const ly = Math.abs(py - cy);
    const dVert = HEX_SCALE * HEX_K - lx;
    const dDiag = HEX_SCALE * HEX_K - (lx * 0.5 + ly * HEX_K);
    return dVert < dDiag ? dVert : dDiag;
  }

  function setPx(x, y, v) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    buf[y * size + x] = v;
  }

  function drawStar(cx, cy, r) {
    const xi = Math.round(cx);
    const yi = Math.round(cy);
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const ax = dx < 0 ? -dx : dx;
        const ay = dy < 0 ? -dy : dy;
        if (
          (ax <= 1 && ay <= r + 1) ||
          (ay <= 1 && ax <= r + 1) ||
          ax + ay <= Math.max(2, r - 1)
        ) {
          setPx(xi + dx, yi + dy, 2);
        }
      }
    }
    for (let d = -r; d <= r; d++) {
      setPx(xi + d, yi, 1);
      setPx(xi, yi + d, 1);
    }
    if (r >= 3) {
      setPx(xi - 1, yi - 1, 1);
      setPx(xi + 1, yi - 1, 1);
      setPx(xi - 1, yi + 1, 1);
      setPx(xi + 1, yi + 1, 1);
    }
  }

  const cx = 78;
  const cy = 78;
  const baseR = 50.0;

  return function(frame = 0) {
    buf.fill(0);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const wavePos = ((t + 16) % 36) / 36;
    const waveY = 1.2 - wavePos * 2.4;
    const R = baseR + Math.sin(ph) * 1.4;
    const outerInk = R + 3.2;
    const y0 = Math.max(6, Math.floor(cy - outerInk - 1));
    const y1 = Math.min(size - 7, Math.ceil(cy + outerInk + 1));
    const x0 = Math.max(6, Math.floor(cx - outerInk - 1));
    const x1 = Math.min(size - 7, Math.ceil(cx + outerInk + 1));

    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      const dy = y + 0.5 - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 > outerInk * outerInk) continue;
        const dist = Math.sqrt(d2);
        const nr = dist / R;

        // Bold crisp woodcut outer ink ring
        if (nr > 1.0) {
          buf[row + x] = 2;
          continue;
        }

        const nx = dx / R;
        const ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - nr * nr));
        const light = -0.45 * nx - 0.55 * ny + 0.68 * nz;
        const waveDelta = Math.abs(ny - waveY);
        const inWave = waveDelta < 0.25;
        const bt = bayer[y & 3][x & 3];

        // Double engraved outer barrier bezel ring
        if (nr >= 0.90) {
          if (inWave && waveDelta < 0.14) {
            buf[row + x] = 1;
          } else if (nr > 0.955) {
            buf[row + x] = light > 0.12 ? 1 : (bt < 11 ? 2 : 1);
          } else if (nr < 0.918) {
            buf[row + x] = 2; // thin engraved inner groove
          } else {
            buf[row + x] = light > -0.15 ? 1 : (bt < 9 ? 2 : 1);
          }
          continue;
        }

        // Spherical wrapped honeycomb lattice
        const warp = 1 / (0.66 + 0.36 * nz);
        const hexD = hexEdgeDist(dx * warp, dy * warp);
        const wireW = inWave ? 3.5 : (nr > 0.64 ? 2.6 : 2.1);

        if (hexD < wireW) {
          // Bright luminous wireframe struts with crisp thin ink casing
          const isEdge = hexD > wireW - 1.15;
          if (inWave) {
            buf[row + x] = isEdge && waveDelta > 0.12 ? 2 : 1;
          } else if (isEdge && light < 0.52) {
            buf[row + x] = 2;
          } else {
            // Subtle sunlit modulation along honeycomb bars
            const dens = 2.6 - light * 4.5;
            buf[row + x] = bt < dens ? 2 : 1;
          }
        } else {
          // Engraved crystal cell panes giving solid spherical volume & high contrast
          const borderShadow = hexD < wireW + 2.2;
          let dens = 7.4 - light * 5.6 + nr * 2.2;
          if (borderShadow) dens += inWave ? 6.2 : 2.8;
          // Crisp glossy upper-left curved specular crescent on dome
          if (nx < -0.26 && ny < -0.22 && nr > 0.58 && nr < 0.77 && Math.abs(nx + ny + 0.86) < 0.085) {
            buf[row + x] = 1;
            continue;
          }
          // Subtle parallel 45-degree woodcut hatching inside darker shadow cells
          if (light < 0.05 && ((x + y) & 3) === 0 && !inWave) {
            dens += 2.6;
          }
          // Advancing ripple wave echo diamond shimmer
          if (inWave && waveDelta < 0.11) {
            buf[row + x] = ((x + y) & 1) === 0 ? 1 : (bt < 12 ? 2 : 1);
            continue;
          }
          if (inWave && hexD < wireW + 4.0) {
            buf[row + x] = bt < 3.5 ? 2 : 1;
            continue;
          }
          buf[row + x] = bt < dens ? 2 : 1;
        }
      }
    }

    // Orbiting vertex energy stars around dome rim
    for (let k = 0; k < 6; k++) {
      const a = ph + (k / 6) * Math.PI * 2;
      const sx = cx + Math.cos(a) * (R + 6.5);
      const sy = cy + Math.sin(a) * (R + 6.2);
      const big = (k + (t / 6 | 0)) % 3 === 0;
      drawStar(sx, sy, big ? 5 : 3);
    }

    // Rising interior diamond energy motes synced to wave
    const motes = [
      [-21, 0.2],
      [17, 0.55],
      [-6, 0.8],
      [29, 0.1]
    ];
    for (let i = 0; i < motes.length; i++) {
      const myP = (wavePos + motes[i][1]) % 1;
      const my = cy + 36 - myP * 72;
      const mx = cx + motes[i][0] + Math.sin(myP * Math.PI * 2 + i) * 4.5;
      if ((mx - cx) * (mx - cx) + (my - cy) * (my - cy) < (R - 9) * (R - 9)) {
        if (myP > 0.28 && myP < 0.72) drawStar(mx, my, 3);
        else drawStar(mx, my, 2);
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return golden_shield_dome_fx_mono;
},
function(){
const locked_chest_key_ui_mono = (() => {
  // 鍵穴が光る宝箱アイコンUI　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const tmp = new Uint8Array(size * size);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function setPx(x, y, v) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    buf[y * size + x] = v;
  }

  function fillRect(x0, y0, w, h, v) {
    const x1 = x0 + w;
    const y1 = y0 + h;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) setPx(x, y, v);
    }
  }

  function drawRivet(cx, cy) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 5) {
          if (dx <= 0 && dy <= 0 && d2 <= 2) setPx(cx + dx, cy + dy, 1);
          else if (d2 >= 2.2) setPx(cx + dx, cy + dy, 2);
          else setPx(cx + dx, cy + dy, 1);
        }
      }
    }
  }

  function drawStar(cx, cy, r) {
    const xi = Math.round(cx);
    const yi = Math.round(cy);
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const ax = dx < 0 ? -dx : dx;
        const ay = dy < 0 ? -dy : dy;
        if (
          (ax <= 1 && ay <= r + 1) ||
          (ay <= 1 && ax <= r + 1) ||
          ax + ay <= Math.max(2, r - 1)
        ) {
          setPx(xi + dx, yi + dy, 2);
        }
      }
    }
    for (let d = -r; d <= r; d++) {
      setPx(xi + d, yi, 1);
      setPx(xi, yi + d, 1);
    }
    if (r >= 3) {
      setPx(xi - 1, yi - 1, 1);
      setPx(xi + 1, yi - 1, 1);
      setPx(xi - 1, yi + 1, 1);
      setPx(xi + 1, yi + 1, 1);
    }
  }

  function applyOutline(minX, minY, maxX, maxY) {
    tmp.set(buf);
    const x0 = Math.max(4, minX);
    const y0 = Math.max(4, minY);
    const x1 = Math.min(size - 5, maxX);
    const y1 = Math.min(size - 5, maxY);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i] !== 0) continue;
        if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - size] || tmp[i + size] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - size * 2] || tmp[i + size * 2] ||
          tmp[i - size - 1] || tmp[i - size + 1] || tmp[i + size - 1] || tmp[i + size + 1]
        ) {
          buf[i] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = frame % 36;
    let sx = 0;
    let sy = 0;
    let glow = 0.72 + 0.28 * Math.sin((t / 36) * Math.PI * 2);

    if (t >= 3 && t <= 11) {
      sx = (t % 2 === 0 ? 2 : -2) * (t === 7 ? 2 : 1);
      sy = (t === 5 || t === 7 || t === 9) ? -2 : 0;
      glow = 1.0;
    } else if (t >= 21 && t <= 27) {
      sx = t % 2 === 0 ? -2 : 2;
      sy = t === 24 ? -2 : 0;
      glow = 0.96;
    } else if (t <= 1 || t === 35) {
      glow = 1.0;
    }

    const x0 = 22 + sx;
    const x1 = 134 + sx;
    const w = x1 - x0;
    const lidTop = 33 + sy;
    const seamY = 76 + sy;
    const botY = 128 + sy;

    // 1. Arched domed lacquered wooden lid with gleaming curved metal straps
    for (let y = lidTop; y < seamY; y++) {
      const v = (y - lidTop) / (seamY - lidTop);
      const inset = Math.round(Math.pow(1 - v, 2.2) * 11.5);
      const row = y * size;
      for (let x = x0 + inset; x < x1 - inset; x++) {
        const u = (x - x0) / w;
        const edgeBand = x < x0 + inset + 13 || x >= x1 - inset - 13 || y < lidTop + 6 || y >= seamY - 6;
        const centerBand = x >= 69 + sx && x < 87 + sx;
        const bt = bayer[y & 3][x & 3];

        if (edgeBand || centerBand) {
          // Polished metal strap: light paper-white top sheen, subtle diagonal shading
          const l = (1 - v) * 0.72 - (u - 0.35) * 0.34;
          const border =
            x === x0 + inset || x === x1 - inset - 1 ||
            x === x0 + inset + 12 || x === x1 - inset - 13 ||
            x === 69 + sx || x === 86 + sx ||
            y === seamY - 1 || y === lidTop + 5 || y === seamY - 6;
          if (border) buf[row + x] = 2;
          else if (y <= lidTop + 3 && u > 0.12 && u < 0.85) buf[row + x] = 1;
          else buf[row + x] = bt < (5.8 - l * 6.5) ? 2 : 1;
        } else {
          // Rich dark-engraved wood planks on curved lid
          const relY = y - lidTop;
          const plank = Math.floor(relY / 11);
          const plankSeam = relY % 11 === 0 && relY > 4;
          const plankLip = relY % 11 === 1 && relY > 4;
          const grain = (Math.abs((y * 1.4 + Math.sin(x * 0.11 + plank * 2) * 1.8) % 5) < 0.9);
          let dens = 8.4 + v * 3.8 + (u - 0.35) * 2.2;
          if (plankLip) dens -= 5.2;
          if (grain && hash2(x >> 2, y >> 1) > 0.25) dens += 3.0;
          if ((y & 3) === 0 && u > 0.55) dens += 2.2;
          buf[row + x] = plankSeam ? 2 : (bt < dens ? 2 : 1);
        }
      }
    }

    // 2. Rectangular chest body
    for (let y = seamY; y < botY; y++) {
      const v = (y - seamY) / (botY - seamY);
      const row = y * size;
      for (let x = x0 + 2; x < x1 - 2; x++) {
        const u = (x - x0) / w;
        const rim = y < seamY + 7 || y >= botY - 9 || x < x0 + 14 || x >= x1 - 14;
        const bt = bayer[y & 3][x & 3];
        if (rim) {
          const border =
            y === seamY || y === seamY + 6 || y === botY - 9 || y === botY - 1 ||
            x === x0 + 13 || x === x1 - 14 || x === x0 + 2 || x === x1 - 3;
          if (border) buf[row + x] = 2;
          else if (y >= seamY + 1 && y <= seamY + 3 && u < 0.72) buf[row + x] = 1;
          else if (y >= botY - 4) buf[row + x] = bt < 9.5 ? 2 : 1;
          else buf[row + x] = bt < (2.6 + v * 3.8 + (u - 0.35) * 2.6) ? 2 : 1;
        } else {
          // Recessed wooden planks with cast shadow under lid lip
          const relY = y - seamY;
          const pSeam = relY === 21 || relY === 32;
          const pLip = relY === 22 || relY === 33;
          const underLid = relY < 11;
          const grain = (relY % 5 === 0) && hash2(x >> 2, y) > 0.35;
          let dens = 9.0 + v * 2.8 + (u - 0.3) * 2.4;
          if (underLid) dens += 4.2;
          if (pLip) dens -= 5.0;
          if (grain) dens += 2.6;
          buf[row + x] = pSeam ? 2 : (bt < dens ? 2 : 1);
        }
      }
    }

    // Side drop ring handles
    fillRect(x0 - 5, seamY + 13, 7, 16, 2);
    fillRect(x0 - 3, seamY + 15, 3, 12, 1);
    setPx(x0 - 2, seamY + 20, 2);
    setPx(x0 - 2, seamY + 21, 2);
    fillRect(x1 - 2, seamY + 13, 7, 16, 2);
    fillRect(x1, seamY + 15, 3, 12, 1);
    setPx(x1 + 1, seamY + 21, 2);

    // Embossed brass rivets along straps
    const rxs = [x0 + 8, x1 - 9];
    const rys = [lidTop + 18, lidTop + 32, seamY + 15, seamY + 28, botY - 16];
    for (let i = 0; i < rxs.length; i++) {
      for (let j = 0; j < rys.length; j++) {
        drawRivet(rxs[i], rys[j]);
      }
    }
    drawRivet(78 + sx, lidTop + 15);
    drawRivet(78 + sx, lidTop + 26);

    // 3. Proud central escutcheon lock plate
    const lx = 78 + sx;
    const ly = 78 + sy;
    const plateR = 16.5;
    for (let y = ly - 19; y <= ly + 22; y++) {
      for (let x = lx - 18; x <= lx + 18; x++) {
        const dx = x - lx;
        const dy = y - (ly - 2);
        const dRound = Math.sqrt(dx * dx + dy * dy);
        const inLower = y >= ly && y <= ly + 20 && Math.abs(dx) <= 13;
        if (dRound <= plateR || inLower) {
          const edge =
            (dRound > plateR - 2.4 && !inLower) ||
            (inLower && (Math.abs(dx) >= 11 || y >= ly + 18)) ||
            (dRound > plateR - 2.4 && y < ly + 1);
          const bt = bayer[y & 3][x & 3];
          if (edge) setPx(x, y, 2);
          else {
            const dens = 1.6 + (dx / 16) * 3.5 + ((y - ly + 16) / 36) * 3.2;
            setPx(x, y, bt < dens ? 2 : 1);
          }
        }
      }
    }
    drawRivet(lx - 8, ly + 14);
    drawRivet(lx + 8, ly + 14);

    // Glowing halo & bold crisp ink keyhole
    const haloR = glow > 0.9 ? 8.2 : 6.6;
    for (let dy = -10; dy <= 14; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d2 = dx * dx + dy * dy;
        const inStemHalo = dy >= 0 && dy <= 12 && Math.abs(dx) <= 4;
        if (d2 <= haloR * haloR || inStemHalo) {
          setPx(lx + dx, ly + dy, 1);
        }
      }
    }
    for (let dy = -6; dy <= 11; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 19 || (dy >= 2 && dy <= 10 && Math.abs(dx) <= 2)) {
          setPx(lx + dx, ly + dy, 2);
        }
      }
    }
    if (glow > 0.88) {
      setPx(lx, ly, 1);
      setPx(lx - 1, ly, 1);
      setPx(lx, ly - 1, 1);
    }

    // 4. Outer bold woodcut outline on chest before rays/sparkles
    applyOutline(12, 24, 144, 136);

    // 5. Radiating keyhole light burst rays (crisp white inside black halo!)
    const flareLen = glow > 0.92 ? 28 : (glow > 0.75 ? 20 : 12);
    const bp = t % 18;
    if (bp < 12) {
      const f = Math.sin((bp / 12) * Math.PI);
      const rLen = Math.round(14 + f * (flareLen - 8));
      const dirs = [
        [1, 0, 1.0], [-1, 0, 1.0], [0, -1, 0.92], [0, 1, 0.92],
        ...(f > 0.35 ? [[0.71, -0.71, 0.82], [-0.71, -0.71, 0.82], [0.71, 0.71, 0.78], [-0.71, 0.71, 0.78]] : [])
      ];
      for (let k = 0; k < dirs.length; k++) {
        const [ddx, ddy, sc] = dirs[k];
        const end = Math.round(rLen * sc);
        for (let d = 10; d <= end; d++) {
          const rx = Math.round(lx + ddx * d);
          const ry = Math.round(ly + ddy * d);
          for (let oy = -2; oy <= 2; oy++) {
            for (let ox = -2; ox <= 2; ox++) {
              if (ox * ox + oy * oy <= 4) setPx(rx + ox, ry + oy, 2);
            }
          }
        }
      }
      for (let k = 0; k < dirs.length; k++) {
        const [ddx, ddy, sc] = dirs[k];
        const end = Math.round(rLen * sc) - 1;
        for (let d = 10; d <= end; d++) {
          const rx = Math.round(lx + ddx * d);
          const ry = Math.round(ly + ddy * d);
          setPx(rx, ry, 1);
          if (d < end * 0.65) {
            setPx(rx + (ddy === 0 ? 0 : 1), ry + (ddx === 0 ? 0 : 1), 1);
          }
        }
      }
    }

    // Floating twinkling sparkles around chest lid
    const sp = [
      [40, 23, 0],
      [118, 25, 9],
      [78, 17, 18],
      [130, 56, 27]
    ];
    for (let i = 0; i < sp.length; i++) {
      const a = (t + sp[i][2]) % 18;
      if (a < 8) {
        drawStar(sp[i][0], sp[i][1] - (a >> 1), a >= 2 && a <= 5 ? 5 : 3);
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return locked_chest_key_ui_mono;
},
function(){
const wooden_river_ferry_mono = (() => {
  // 赤い屋根の小さな川渡し船　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const tmp = new Uint8Array(size * size);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function setPx(x, y, v) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    buf[y * size + x] = v;
  }

  function fillRect(x0, y0, w, h, v) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setPx(x, y, v);
    }
  }

  function drawLine(x0, y0, x1, y1, r, v) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const px = Math.round(x0 + (x1 - x0) * f);
      const py = Math.round(y0 + (y1 - y0) * f);
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r * r + 0.3) setPx(px + ox, py + oy, v);
        }
      }
    }
  }

  function applyOutline(minX, minY, maxX, maxY) {
    tmp.set(buf);
    const x0 = Math.max(4, minX);
    const y0 = Math.max(4, minY);
    const x1 = Math.min(size - 5, maxX);
    const y1 = Math.min(size - 5, maxY);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i] !== 0) continue;
        if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - size] || tmp[i + size] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - size * 2] || tmp[i + size * 2] ||
          tmp[i - size - 1] || tmp[i - size + 1] || tmp[i + size - 1] || tmp[i + size + 1]
        ) {
          buf[i] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.6);
    const by = 92 + bob;

    // 1. Rear deck bench & diagonal rudder tiller pole (stern on LEFT)
    fillRect(42, by - 12, 66, 7, 2);
    fillRect(44, by - 10, 62, 3, 1);
    drawLine(30, by + 3, 44, by - 10, 2, 2);
    drawLine(30, by + 2, 43, by - 11, 1, 1);

    // 2. Three wooden canopy support posts
    const posts = [47, 74, 101];
    for (let i = 0; i < posts.length; i++) {
      const px = posts[i];
      fillRect(px, by - 46, 6, 44, 2);
      fillRect(px + 1, by - 45, 2, 42, 1);
      fillRect(px + 3, by - 45, 2, 42, 2);
      for (let y = by - 44; y < by - 4; y += 3) setPx(px + 3, y, 1);
    }

    // 3. Wooden deck safety railing & balusters
    fillRect(32, by - 16, 91, 5, 2);
    fillRect(33, by - 15, 89, 2, 1);
    for (let rx = 36; rx <= 118; rx += 13) {
      fillRect(rx, by - 11, 5, 12, 2);
      fillRect(rx + 1, by - 11, 2, 11, 1);
    }

    // Hanging bow brass lantern under front eaves
    const lx = 111;
    const ly = by - 30;
    fillRect(lx, ly - 8, 2, 6, 2);
    fillRect(lx - 4, ly - 2, 10, 10, 2);
    fillRect(lx - 2, ly, 6, 6, 1);
    setPx(lx + 1, ly + 2, 2);

    // 4. Striped red-and-cream scalloped canopy awning roof
    const roofY = by - 58;
    for (let y = roofY; y <= roofY + 21; y++) {
      const v = (y - roofY) / 21;
      const spread = Math.round(v * 8.5);
      const row = y * size;
      for (let x = 42 - spread; x <= 106 + spread; x++) {
        // Scalloped lower valance edge
        if (y >= roofY + 18) {
          const sc = ((x - 33) % 13 + 13) % 13;
          if (sc === 0 || sc === 12 || (y === roofY + 21 && (sc === 1 || sc === 11))) continue;
        }
        const stripeIdx = Math.floor((x - 35) / 13);
        const isRed = (stripeIdx & 1) === 0;
        const bt = bayer[y & 3][x & 3];
        const edge =
          y === roofY ||
          y === roofY + 1 ||
          y === roofY + 17 ||
          (x === 42 - spread) || (x === 106 + spread) ||
          ((x - 35) % 13 === 0);

        if (edge) {
          buf[row + x] = 2;
        } else if (isRed) {
          // Dark engraved red stripes with crisp diagonal hatching
          let dens = 8.4 + v * 3.8;
          if (y < roofY + 5) dens -= 2.8;
          if (((x + y) & 3) === 0) dens += 3.0;
          if (y > roofY + 17) dens += 3.0;
          buf[row + x] = bt < dens ? 2 : 1;
        } else {
          // Clean airy cream stripes
          let dens = 0.7 + v * 2.6;
          if (y > roofY + 17) dens += 4.5;
          buf[row + x] = bt < dens ? 2 : 1;
        }
      }
    }
    // Roof crest ridge cap
    fillRect(42, roofY - 4, 65, 5, 2);
    fillRect(44, roofY - 3, 61, 2, 1);

    // Flagpole & fluttering triangular red pennant waving left
    fillRect(43, roofY - 19, 3, 16, 2);
    setPx(44, roofY - 18, 1);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) setPx(44 + dx, roofY - 21 + dy, dx <= 0 && dy <= 0 ? 1 : 2);
      }
    }
    for (let fx = 0; fx < 20; fx++) {
      const fy = roofY - 17 + Math.round(Math.sin(ph * 2 - fx * 0.35) * 1.6);
      const half = Math.max(0, Math.round((1 - fx / 20) * 6.5));
      for (let h = -1; h <= half + 1; h++) {
        const edge = h === -1 || h === half + 1 || fx === 19;
        setPx(42 - fx, fy + h, edge ? 2 : (h === 0 ? 1 : ((fx + h) % 2 === 0 ? 2 : 1)));
      }
    }

    // 5. Curved planked wooden ferry hull (facing RIGHT!)
    for (let y = by; y <= by + 23; y++) {
      const v = (y - by) / 23;
      const leftIn = Math.round(v * v * 10.5);
      const rightIn = Math.round(Math.pow(v, 1.55) * 20.5);
      const xl = 23 + leftIn;
      const xr = 135 - rightIn;
      const row = y * size;
      for (let x = xl; x <= xr; x++) {
        const u = (x - xl) / Math.max(1, xr - xl);
        const plankSeam = (y - by) % 6 === 0 && y > by + 2;
        const bt = bayer[y & 3][x & 3];
        if (y === by || y === by + 1 || x === xl || x === xr || plankSeam) {
          buf[row + x] = 2;
        } else if (y === by + 2) {
          buf[row + x] = 1; // crisp sunlit gunwale lip
        } else if (y >= by + 3 && y <= by + 5) {
          // Dark decorative red trim band along upper hull
          buf[row + x] = ((x + y) & 1) === 0 || bt < 9 ? 2 : 1;
        } else {
          // Engraved wooden planks curving toward shaded waterline
          let dens = 4.0 + v * 5.2 - u * 2.8;
          if ((y - by) % 6 === 1) dens -= 2.4;
          if ((x % 24 === 6 || x % 24 === 7) && (y - by) % 6 === 3) {
            buf[row + x] = 2; // iron plank nail rivets
            continue;
          }
          if (v > 0.6 && ((x - y) & 3) === 0) dens += 2.2;
          buf[row + x] = bt < dens ? 2 : 1;
        }
      }
    }
    // Proud sunlit bow tip ornament on right
    for (let dy = -3; dy <= 2; dy++) {
      for (let dx = -2; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 10) setPx(134 + dx, by - 1 + dy, dx <= 2 && dy <= 0 ? 1 : 2);
      }
    }

    // 6. Sculpted engraved river water ribbon & lively wake waves behind stern
    const wyTop = by + 18;
    const wShift = (t / 36) * Math.PI * 2;
    for (let x = 14; x <= 142; x++) {
      const waveH = Math.sin(x * 0.16 - wShift * 2) * 3.1;
      const ySurf = Math.round(wyTop + waveH);
      const botWave = Math.round(wyTop + 17.5 + Math.sin(x * 0.13 + wShift) * 2.2);
      const edgeTaper = Math.min(x - 14, 142 - x);
      const effBot = edgeTaper < 12 ? ySurf + Math.max(4, Math.round(edgeTaper * 1.4)) : botWave;
      for (let y = ySurf; y <= effBot; y++) {
        const d = y - ySurf;
        const bt = bayer[y & 3][x & 3];
        if (d <= 0 || y === effBot) {
          setPx(x, y, 2);
        } else if (x < 46 && d <= 5 && Math.sin(x * 0.30 + wShift * 3) > -0.25) {
          setPx(x, y, 1); // lively churning white stern wake foam
        } else if (x >= 122 && d <= 4) {
          setPx(x, y, 1); // crisp bow splash crest
        } else if (d <= 2) {
          setPx(x, y, 1); // clean white wave crest line
        } else {
          // Carved horizontal woodcut river ripple hatching
          const lineBeat = ((y + Math.round(Math.sin(x * 0.18 - wShift * 2) * 1.1)) % 3) === 0;
          const glintRun = ((x + Math.round(wShift * 9)) % 22 < 6) && d <= 6;
          const dens = 4.2 + d * 0.72 + (lineBeat ? 5.2 : -1.4);
          setPx(x, y, glintRun ? 1 : (bt < dens ? 2 : 1));
        }
      }
    }

    // Hopping crisp black-outlined white wake foam puffs behind stern (left!)
    for (let k = 0; k < 3; k++) {
      const age = (t + k * 12) % 36;
      const fx = Math.round(35 - (age / 36) * 21);
      const fy = Math.round(wyTop - 3 - Math.sin((age / 36) * Math.PI) * 7.5);
      if (fx >= 12 && age < 26) {
        const r = age < 14 ? 4 : 3;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 <= r * r) setPx(fx + dx, fy + dy, d2 <= (r - 1.4) * (r - 1.4) ? 1 : 2);
          }
        }
      }
    }

    applyOutline(10, 10, 146, 138);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_river_ferry_mono;
},
function(){
const stone_millstone_well_mono = (() => {
  // 風車羽根が付いた小さな汲み上げ塔　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const buf = new Uint8Array(size * size);
  const tmp = new Uint8Array(size * size);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function setPx(x, y, v) {
    if (x < 3 || x > 152 || y < 3 || y > 152) return;
    buf[y * size + x] = v;
  }

  function fillRect(x0, y0, w, h, v) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setPx(x, y, v);
    }
  }

  function drawLine(x0, y0, x1, y1, r, v) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const px = Math.round(x0 + (x1 - x0) * f);
      const py = Math.round(y0 + (y1 - y0) * f);
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r * r + 0.35) setPx(px + ox, py + oy, v);
        }
      }
    }
  }

  function fillPoly(pts, fn) {
    let minX = 999;
    let maxX = -999;
    let minY = 999;
    let maxY = -999;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(size - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(size - 5, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5;
        let inside = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0];
          const yi = pts[a][1];
          const xj = pts[c][0];
          const yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) buf[row + x] = fn(x, y);
      }
    }
  }

  function applyOutline(minX, minY, maxX, maxY) {
    tmp.set(buf);
    const x0 = Math.max(4, minX);
    const y0 = Math.max(4, minY);
    const x1 = Math.min(size - 5, maxX);
    const y1 = Math.min(size - 5, maxY);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i] !== 0) continue;
        if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - size] || tmp[i + size] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - size * 2] || tmp[i + size * 2] ||
          tmp[i - size - 1] || tmp[i - size + 1] || tmp[i + size - 1] || tmp[i + size + 1]
        ) {
          buf[i] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = frame % 36;
    const spin = (t / 36) * Math.PI * 2;
    const pumpY = Math.round(Math.sin(spin) * 3.0);

    // 1. Directional wooden/red rudder tail vane behind hub (pointing right)
    fillPoly([[81, 43], [128, 28], [132, 48], [121, 56], [81, 53]], (x, y) => {
      const bt = bayer[y & 3][x & 3];
      if (y < 36) return bt < 4.5 ? 2 : 1;
      if (Math.abs(y - (49 - (x - 81) * 0.1)) < 2.2) return 2;
      return bt < 9.8 ? 2 : 1;
    });

    // 2. Central vertical pump pipe & reciprocating pump rod
    fillRect(75, 48, 7, 62, 2);
    fillRect(77, 48 + pumpY, 3, 58, 1);
    for (let y = 52; y < 104; y += 9) setPx(78, y + pumpY, 2);

    // 3. Sturdy timber A-frame lattice tower
    // Back dark struts with crisp light inner bevel edge
    drawLine(58, 106, 72, 55, 3, 2);
    drawLine(98, 106, 84, 55, 3, 2);
    // Cross X-bracing with sunlit top bevel so timber lattice breathes
    drawLine(60, 99, 92, 79, 2, 2);
    drawLine(60, 98, 91, 78, 0, 1);
    drawLine(96, 99, 64, 79, 2, 2);
    drawLine(95, 98, 65, 78, 0, 1);
    drawLine(66, 78, 88, 61, 2, 2);
    drawLine(66, 77, 87, 60, 0, 1);
    drawLine(90, 78, 68, 61, 2, 2);
    drawLine(89, 77, 69, 60, 0, 1);
    // Horizontal collar decks
    fillRect(60, 76, 36, 5, 2);
    fillRect(62, 77, 32, 2, 1);
    fillRect(67, 52, 22, 7, 2);
    fillRect(69, 53, 18, 2, 1);
    // Front main timber legs with bright sunlit left bevel
    drawLine(52, 110, 70, 55, 4, 2);
    drawLine(51, 109, 69, 55, 1, 1);
    drawLine(104, 110, 86, 55, 4, 2);
    drawLine(103, 109, 85, 55, 1, 1);

    // 4. Rounded cobblestone well base at bottom
    const baseCx = 78;
    const baseTop = 104;
    const baseBot = 136;

    // Water pool nestled inside upper stone coping rim
    for (let y = baseTop - 3; y <= baseTop + 7; y++) {
      for (let x = baseCx - 31; x <= baseCx + 31; x++) {
        const dx = (x - baseCx) / 31;
        const dy = (y - (baseTop + 2)) / 6.8;
        if (dx * dx + dy * dy <= 1) {
          const rip = Math.sin((x - baseCx) * 0.36 - spin * 3) > 0.42;
          setPx(x, y, rip ? 1 : (bayer[y & 3][x & 3] < 10.5 ? 2 : 1));
        }
      }
    }

    // Staggered cobblestone masonry wall
    for (let y = baseTop + 4; y <= baseBot; y++) {
      const v = (y - (baseTop + 4)) / (baseBot - (baseTop + 4));
      const hw = 40 - Math.round(Math.pow(v - 0.5, 2) * 5.2);
      const rowIdx = Math.floor((y - baseTop) / 9);
      const mortH = (y - baseTop) % 9 === 0;
      const topLip = (y - baseTop) % 9 === 1;
      for (let x = baseCx - hw; x <= baseCx + hw; x++) {
        const u = (x - baseCx) / hw;
        const offX = x + (rowIdx & 1) * 9;
        const mortV = offX % 18 === 0;
        const stoneId = Math.floor(offX / 18) * 13 + rowIdx * 7;
        const tone = (hash2(stoneId, rowIdx) - 0.5) * 3.8;
        const bt = bayer[y & 3][x & 3];
        if (mortH || mortV || x === baseCx - hw || x === baseCx + hw || y === baseBot) {
          setPx(x, y, 2);
        } else {
          let dens = 4.2 + u * 4.4 + v * 2.8 + tone;
          if (topLip) dens -= 4.0;
          if ((offX % 18) === 1) dens -= 2.6;
          if (hash2(x, y) > 0.88 && dens > 2.5) setPx(x, y, 2);
          else setPx(x, y, bt < dens ? 2 : 1);
        }
      }
    }

    // Thick bevelled top stone coping rim
    for (let x = baseCx - 43; x <= baseCx + 43; x++) {
      const u = (x - baseCx) / 43;
      if (Math.abs(u) < 0.70) continue;
      setPx(x, baseTop - 1, 2);
      setPx(x, baseTop, 1);
      setPx(x, baseTop + 1, 1);
      setPx(x, baseTop + 2, u < 0 ? 1 : (bayer[2][x & 3] < 7 ? 2 : 1));
      setPx(x, baseTop + 3, 2);
    }
    fillRect(baseCx - 42, baseTop + 4, 85, 2, 2);

    // Stippled moss tuft clinging to left stone base
    for (let dy = 0; dy < 11; dy++) {
      for (let dx = -5; dx <= 6; dx++) {
        const d2 = dx * dx + (dy - 4) * (dy - 4);
        if (d2 <= (dy > 6 ? 12 : 24)) {
          const isEdge = d2 > (dy > 6 ? 6 : 16);
          setPx(baseCx - 33 + dx, baseTop + 9 + dy, isEdge ? 2 : ((dx + dy) & 1 ? 2 : 1));
        }
      }
    }

    // Side wooden water spout on right & sparkling falling drops
    fillRect(104, baseTop + 7, 21, 7, 2);
    fillRect(105, baseTop + 8, 19, 2, 1);
    fillRect(105, baseTop + 10, 19, 2, 2);
    for (let x = 107; x <= 122; x += 4) setPx(x, baseTop + 10, 1);
    const dropA = (t % 18) / 18;
    const dropB = ((t + 9) % 18) / 18;
    const d1y = Math.round(baseTop + 15 + dropA * 14);
    const d2y = Math.round(baseTop + 14 + dropB * 12);
    for (let k = 0; k < 2; k++) {
      const dy = k === 0 ? d1y : d2y;
      const dx = k === 0 ? 126 : 129;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy <= 4) setPx(dx + ox, dy + oy, ox === 0 && oy <= 0 ? 1 : 2);
        }
      }
    }

    // 5. Spinning 12-blade metallic wind wheel centered at (74, 46)
    const wx = 74;
    const wy = 46;
    const wr = 31.0;
    const blades = 12;
    for (let k = 0; k < blades; k++) {
      const a = spin + (k / blades) * Math.PI * 2;
      const a2 = a + 0.34;
      const ix = wx + Math.cos(a) * 8.4;
      const iy = wy + Math.sin(a) * 8.4;
      const ox1 = wx + Math.cos(a - 0.06) * wr;
      const oy1 = wy + Math.sin(a - 0.06) * wr;
      const ox2 = wx + Math.cos(a2) * wr;
      const oy2 = wy + Math.sin(a2) * wr;
      const ix2 = wx + Math.cos(a2 - 0.08) * 9.0;
      const iy2 = wy + Math.sin(a2 - 0.08) * 9.0;
      const l = -0.5 * Math.cos(a + 0.15) - 0.6 * Math.sin(a + 0.15);
      const dens = l > 0.35 ? 1.2 : (l > -0.1 ? 4.2 : (l > -0.45 ? 7.8 : 11.2));
      fillPoly([[ix, iy], [ox1, oy1], [ox2, oy2], [ix2, iy2]], (x, y) => (bayer[y & 3][x & 3] < dens ? 2 : 1));
      drawLine(ix, iy, ox1, oy1, 1, 2);
    }

    // Concentric reinforcement rings
    for (let s = 0; s < 128; s++) {
      const a = (s / 128) * Math.PI * 2;
      const rx = Math.round(wx + Math.cos(a) * (wr - 0.6));
      const ry = Math.round(wy + Math.sin(a) * (wr - 0.6));
      setPx(rx, ry, 2);
      setPx(Math.round(wx + Math.cos(a) * (wr - 2.0)), Math.round(wy + Math.sin(a) * (wr - 2.0)), Math.sin(a) + Math.cos(a) < -0.25 ? 1 : 2);
      setPx(Math.round(wx + Math.cos(a) * 18.2), Math.round(wy + Math.sin(a) * 18.2), 2);
    }

    // Gleaming central gear hub cap
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 74) {
          if (d2 >= 49) setPx(wx + dx, wy + dy, 2);
          else {
            const bt = bayer[(wy + dy) & 3][(wx + dx) & 3];
            const dens = 2.0 + dx * 0.6 + dy * 0.7;
            setPx(wx + dx, wy + dy, bt < dens ? 2 : 1);
          }
        }
      }
    }

    applyOutline(26, 10, 140, 144);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stone_millstone_well_mono;
}
]);
