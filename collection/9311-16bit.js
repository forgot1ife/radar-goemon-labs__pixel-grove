window.pixelBatch("9311-16bit",[
function(){
const stat_notebook_spiral_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#19182b");
  const B0 = c32("#1b3f7d");
  const B1 = c32("#2a5cb0");
  const B2 = c32("#3e7cd6");
  const B3 = c32("#63a3f0");
  const B4 = c32("#9ad0ff");
  const BK0 = c32("#152c59");
  const BK1 = c32("#22498c");
  const P0 = c32("#b8c0d4");
  const P1 = c32("#dce2f0");
  const P2 = c32("#f4f7fc");
  const P3 = c32("#ffffff");
  const RL = c32("#9ec0e8");
  const M0 = c32("#5c6378");
  const M1 = c32("#8f98ad");
  const M2 = c32("#c4cce0");
  const M3 = c32("#f2f6ff");
  const LBL0 = c32("#e6ecf7");
  const LBL1 = c32("#ffffff");
  const ACC = c32("#f2c14e");

  function px(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    buf[y * S + x] = col;
  }

  function outlineAll() {
    const snap = buf.slice();
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - S] || snap[i + S]) buf[i] = K;
      }
    }
  }

  function renderNotebook(f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    // Smooth corner lift cycle (peaks near f = 20..28, settles flat at loop seam)
    const curl = Math.pow(Math.max(0, Math.sin(ph - 0.3)), 1.6);
    const curlSize = curl * 15.5;
    const sheen = -10 + (f / PERIOD) * 108;

    // Slight angled upright 3D book geometry
    const leftX = 16;
    const rightX = 53;
    const topY = 9;
    const botY = 55;

    // Back cardboard hard cover edge peeking out at right & bottom
    for (let y = topY + 2; y <= botY + 4; y++) {
      for (let x = leftX + 2; x <= rightX + 4; x++) {
        if (x > rightX + 2 || y > botY + 2) {
          px(x, y, (x > rightX + 3 || y > botY + 3) ? BK0 : BK1);
        }
      }
    }

    // Thick stack of white paper pages peeking out on right & bottom sides
    for (let y = topY + 1; y <= botY + 2; y++) {
      for (let x = rightX; x <= rightX + 3; x++) {
        px(x, y, (x & 1) === 0 ? P1 : P0);
      }
    }
    for (let y = botY; y <= botY + 2; y++) {
      for (let x = leftX; x <= rightX + 2; x++) {
        px(x, y, (y & 1) === 0 ? P1 : P0);
      }
    }

    // Revealed crisp white ruled sheet beneath the curled front cover corner
    const cutSum = (rightX + botY) - curlSize;
    for (let y = topY; y <= botY; y++) {
      for (let x = leftX; x <= rightX; x++) {
        if (x + y > cutSum) {
          // Ruled horizontal pale-blue notebook lines (zero text)
          const isLine = ((y - topY) % 5) === 0 && y > topY + 4 && y < botY - 2;
          const isMargin = x === rightX - 3;
          let col = (x + y < cutSum + 3.2) ? P0 : (isLine ? RL : (isMargin ? P2 : P3));
          px(x, y, col);
        }
      }
    }

    // Front blue textured hard cover
    for (let y = topY; y <= botY; y++) {
      for (let x = leftX; x <= rightX; x++) {
        // Cut off bottom-right corner where cover curls up
        if (curlSize > 1.5 && (x + y) > cutSum) continue;

        const u = (x - leftX) / (rightX - leftX);
        const v = (y - topY) / (botY - topY);
        let l = 0.72 - u * 0.28 - v * 0.22;
        if (x < leftX + 4) l -= 0.14;
        // Subtle woven linen grain
        if (((x + y) & 3) === 0 && ((x ^ y) & 1) === 0) l -= 0.05;
        // Diagonal glossy sheen sweep
        const dS = Math.abs((x + y * 0.7) - sheen);
        let col;
        if (dS < 2.2) col = B4;
        else if (dS < 4.5) col = B3;
        else if (l > 0.68) col = B3;
        else if (l > 0.48) col = B2;
        else if (l > 0.28) col = B1;
        else col = B0;

        // Crisp bevel highlights on top/left cover border
        if (y === topY && x > leftX + 1) col = B3;
        if (y === botY - 1 || x === rightX) col = B0;

        // Vertical recessed spine groove near spiral holes
        if (x === leftX + 5) col = B0;
        if (x === leftX + 6) col = B3;

        // Clean blank geometric label plaque in upper center (zero text)
        if (y >= 17 && y <= 26 && x >= 27 && x <= 46) {
          const border = y === 17 || y === 26 || x === 27 || x === 46;
          if (border) col = B0;
          else if (y === 24) col = ACC;
          else col = (y < 21 ? LBL1 : LBL0);
        }

        // Subtle small corner ribbon band accent at top right
        if (x + (topY - y) > rightX - 6 && y < topY + 6) {
          if (x - (y - topY) >= rightX - 4 && x - (y - topY) <= rightX - 2) col = ACC;
        }

        px(x, y, col);
      }
    }

    // Curled underside flap of the blue cover lifting smoothly toward top-left
    if (curlSize > 1.5) {
      const pA = [rightX - curlSize, botY];
      const pB = [rightX, botY - curlSize];
      const tipX = rightX - curlSize * 0.92;
      const tipY = botY - curlSize * 0.92;
      for (let y = Math.floor(Math.min(pB[1], tipY) - 1); y <= botY; y++) {
        for (let x = Math.floor(Math.min(pA[0], tipX) - 1); x <= rightX; x++) {
          const s = x + y;
          if (s > cutSum || s < cutSum - curlSize * 0.92) continue;
          const localA = x - pA[0];
          const localB = y - pB[1];
          if (localA < 0 || localB < 0) continue;
          // Inside folded triangle
          const edgeDist = (cutSum - s);
          let col;
          if (edgeDist < 1.2) col = B4;
          else if (edgeDist < 3.4) col = P3;
          else if (edgeDist < 5.2) col = P2;
          else col = P1;
          px(x, y, col);
        }
      }
      // Thin edge outline of curling triangle
      const n = Math.max(1, Math.ceil(curlSize));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const cx = Math.round(pA[0] + (pB[0] - pA[0]) * t);
        const cy = Math.round(pA[1] + (pB[1] - pA[1]) * t);
        px(cx, cy, K);
      }
    }

    // Punched spiral holes along left margin
    const ringYs = [12, 17, 22, 27, 32, 37, 42, 47, 52];
    for (const ry of ringYs) {
      px(leftX + 2, ry, K);
      px(leftX + 3, ry, K);
      px(leftX + 2, ry + 1, BK0);
      px(leftX + 3, ry + 1, BK0);
    }

    // Outer dark crisp outline for notebook body
    outlineAll();

    // Gleaming silver twin-wire spiral rings wrapping over left edge
    for (let i = 0; i < ringYs.length; i++) {
      const ry = ringYs[i];
      const ringGlint = Math.abs((ry * 1.1) - (sheen - 10)) < 7;
      for (let dx = -6; dx <= 3; dx++) {
        const rx = leftX + dx;
        const arch = dx < -1 ? 0 : 1;
        // Upper wire arc
        px(rx, ry - 1, K);
        px(rx, ry, ringGlint || dx === -2 || dx === -1 ? M3 : (dx < -4 ? M1 : M2));
        px(rx, ry + 1, dx >= -3 && dx <= 1 ? M1 : M0);
        px(rx, ry + 2 + (arch ? 0 : -1), K);
      }
      // Highlight bead on front curve of each metal loop
      px(leftX - 3, ry, M3);
      px(leftX + 1, ry, ringGlint ? M3 : M2);
    }

    // Tiny corner twinkle right when cover curl peaks
    if (curl > 0.72) {
      const gx = rightX - Math.round(curlSize * 0.55);
      const gy = botY - Math.round(curlSize * 0.55);
      px(gx, gy, P3);
      px(gx - 1, gy, B4); px(gx + 1, gy, B4);
      px(gx, gy - 1, B4); px(gx, gy + 1, B4);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderNotebook(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_notebook_spiral_16bit;
},
function(){
const stat_crayon_box_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#261a14");
  const BOX0 = c32("#996215");
  const BOX1 = c32("#c9891e");
  const BOX2 = c32("#eba926");
  const BOX3 = c32("#fcc942");
  const BOX4 = c32("#ffe378");
  const IN0 = c32("#452b11");
  const IN1 = c32("#6b441b");
  const STR0 = c32("#b02d20");
  const STR1 = c32("#e04a34");
  const W0 = c32("#f2e7d0");
  const W1 = c32("#ffffff");

  // Six round rainbow crayons: red, orange, yellow, green, blue, purple
  const CRAYONS = [
    [c32("#8c1625"), c32("#cc2936"), c32("#f25454"), c32("#ff948a")], // Red
    [c32("#9e3e0c"), c32("#d96518"), c32("#fa8f2b"), c32("#ffc26e")], // Orange
    [c32("#a87b0a"), c32("#d9a914"), c32("#f7d128"), c32("#fff085")], // Yellow
    [c32("#145e30"), c32("#228c45"), c32("#3eb85d"), c32("#87e394")], // Green
    [c32("#14397d"), c32("#225eb5"), c32("#3d8be6"), c32("#8ec5ff")], // Blue
    [c32("#4a1b70"), c32("#7331a6"), c32("#9c52d4"), c32("#cf94fa")]  // Purple
  ];

  function px(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    buf[y * S + x] = col;
  }

  function outlineAll() {
    const snap = buf.slice();
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - S] || snap[i + S]) buf[i] = K;
      }
    }
  }

  function drawCrayon(cx, topY, botY, ramp, shine) {
    const tipH = 9;
    const bodyTop = topY + tipH;
    // Conical waxy crayon tip
    for (let dy = 0; dy < tipH; dy++) {
      const y = topY + dy;
      const hw = dy === 0 ? 0.5 : (dy < 2 ? 1.2 : 1.2 + ((dy - 1) / (tipH - 1)) * 2.1);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - (cx - hw)) / Math.max(1, hw * 2);
        let col;
        if (dy === 0 || (u < 0.35 && dy < 7)) col = ramp[3];
        else if (u < 0.58) col = ramp[2];
        else if (u < 0.85) col = ramp[1];
        else col = ramp[0];
        if (shine && dy >= 2 && dy <= 5 && u < 0.45) col = W1;
        px(x, y, col);
      }
    }
    // Rounded cylindrical barrel with dark paper wrapper band (no text)
    for (let y = bodyTop; y <= botY; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        const x = cx + dx;
        if (dx === -3 || dx === 3) {
          if (y === bodyTop) px(x, y, K);
          else px(x, y, dx === -3 ? ramp[2] : ramp[0]);
          continue;
        }
        if (y === bodyTop) {
          px(x, y, dx < 0 ? ramp[3] : ramp[1]);
        } else if (y === bodyTop + 1 || y === bodyTop + 2) {
          // Dark wax shoulder collar
          px(x, y, dx <= -1 ? ramp[2] : (dx <= 1 ? ramp[1] : ramp[0]));
        } else if (y === bodyTop + 3 || y === bodyTop + 4) {
          // Crisp decorative paper wrapper stripe
          px(x, y, dx <= -1 ? W1 : (dx <= 1 ? W0 : ramp[0]));
        } else if (y === bodyTop + 6) {
          px(x, y, K);
        } else {
          px(x, y, dx === -2 ? ramp[3] : (dx <= 0 ? ramp[2] : (dx === 1 ? ramp[1] : ramp[0])));
        }
      }
    }
    // Crisp dark divider between adjacent crayons
    for (let y = bodyTop + 1; y <= botY; y++) {
      px(cx - 4, y, K);
      px(cx + 4, y, K);
    }
    for (let dy = 1; dy < tipH; dy++) {
      const hw = dy < 2 ? 1.2 : 1.2 + ((dy - 1) / (tipH - 1)) * 2.1;
      px(Math.round(cx - hw) - 1, topY + dy, K);
      px(Math.round(cx + hw) + 1, topY + dy, K);
    }
    px(cx, topY - 1, K);
  }

  function renderBox(f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    const bxL = 8;
    const bxR = 54;
    const backTop = 27;
    const frontTop = 32;
    const botY = 58;

    // Back cardboard interior panel visible behind crayons
    for (let y = backTop; y <= frontTop + 8; y++) {
      for (let x = bxL + 1; x <= bxR - 1; x++) {
        px(x, y, y < backTop + 2 ? BOX2 : (y < frontTop ? IN1 : IN0));
      }
    }

    // Six rainbow crayons performing a smooth left-to-right wave!
    for (let i = 0; i < 6; i++) {
      const cx = bxL + 5 + i * 7 + (i >= 3 ? 1 : 0);
      const wave = Math.sin(ph - i * 0.72) * 3.8;
      const topY = Math.round(14 - wave);
      const shine = wave > 2.6;
      drawCrayon(cx, topY, frontTop + 9, CRAYONS[i], shine);
    }

    // Front yellow paper box face with classic curved scalloped cutout
    for (let y = frontTop; y <= botY; y++) {
      for (let x = bxL; x <= bxR; x++) {
        const u = (x - bxL) / (bxR - bxL);
        const dip = Math.sin(u * Math.PI) * 5.2;
        if (y < frontTop + dip) continue;

        let col;
        // Scalloped lip highlight
        if (y < frontTop + dip + 1.5) col = BOX4;
        else if (y === botY) col = BOX0;
        else if (x === bxL) col = BOX4;
        else if (x === bxR) col = BOX1;
        // Decorative red/orange chevron stripe band (zero text!)
        else if (y >= 44 && y <= 50) {
          const chev = Math.abs(((x - bxL) % 8) - 4);
          const cy = 44 + chev * 0.6;
          if (Math.abs(y - cy) < 1.35) col = u < 0.6 ? STR1 : STR0;
          else if (y >= 48 && y <= 49) col = W0;
          else col = u < 0.55 ? BOX3 : BOX2;
        } else if (y >= 52 && y <= 53) {
          col = STR0;
        } else {
          // Subtle warm golden box shading
          const v = (y - frontTop) / (botY - frontTop);
          const l = 0.85 - u * 0.28 - v * 0.25;
          if (l > 0.68) col = BOX4;
          else if (l > 0.45) col = BOX3;
          else if (l > 0.25) col = BOX2;
          else col = BOX1;
        }
        px(x, y, col);
      }
    }

    // Crisp right 3D folded cardboard side panel
    for (let y = backTop; y <= botY; y++) {
      const topSlope = Math.round((y - backTop));
      void topSlope;
      for (let dx = 1; dx <= 5; dx++) {
        const x = bxR + dx;
        const yMin = backTop + Math.round(dx * 0.8);
        const yMax = botY - Math.round(dx * 0.5);
        if (y < yMin || y > yMax) continue;
        if (y === yMin) px(x, y, BOX3);
        else if (y >= 44 - Math.round(dx * 0.3) && y <= 50 - Math.round(dx * 0.3)) px(x, y, STR0);
        else px(x, y, dx < 3 ? BOX1 : BOX0);
      }
    }

    // Side seam divider line
    for (let y = frontTop; y <= botY; y++) {
      px(bxR, y, BOX0);
    }

    // Complete dark outline around box and crayons
    outlineAll();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderBox(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_crayon_box_16bit;
},
function(){
const stat_scissors_blue_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#181929");
  const B0 = c32("#133a7a");
  const B1 = c32("#1f59b0");
  const B2 = c32("#357de0");
  const B3 = c32("#66aaff");
  const B4 = c32("#aad4ff");
  const M0 = c32("#5b6478");
  const M1 = c32("#8b96ab");
  const M2 = c32("#c2cbe0");
  const M3 = c32("#eef3ff");
  const M4 = c32("#ffffff");
  const PIV0 = c32("#8f7438");
  const PIV1 = c32("#e0be63");
  const PIV2 = c32("#fff3b8");

  // Pivot center of the scissors blades
  const CX = 34;
  const CY = 33;

  function drawHalf(ang, isTop, sheenPos) {
    lay.fill(0);
    const ca = Math.cos(-ang);
    const sa = Math.sin(-ang);
    const side = isTop ? 1 : -1;

    // Inverse rotation mapping from integer canvas pixels guarantees zero pinholes
    for (let sy = 4; sy <= S - 5; sy++) {
      for (let sx = 4; sx <= S - 5; sx++) {
        const dx0 = sx - CX;
        const dy0 = sy - CY;
        const lx = dx0 * ca - dy0 * sa;
        const ly = dx0 * sa + dy0 * ca;
        if (lx < -27 || lx > 25 || ly < -17 || ly > 17) continue;

        let col = 0;

        // Silver blade extending right (0..22) with visibly rounded safety tip
        if (lx >= -3 && lx <= 22.5) {
          const t = Math.max(0, lx / 21);
          const edgeY = side * (-2.6 + t * 0.8);
          const spineY = side * (3.6 - t * 2.1);
          const yMin = Math.min(edgeY, spineY);
          const yMax = Math.max(edgeY, spineY);
          const tipR = (yMax - yMin) * 0.5 + 0.7;
          const inTip = lx > 18.5
            ? ((lx - 18.5) ** 2 + (ly - (edgeY + spineY) * 0.5) ** 2) <= tipR ** 2
            : true;

          if (inTip && ly >= yMin && ly <= yMax) {
            const innerNorm = Math.abs(ly - edgeY) / Math.max(0.5, Math.abs(spineY - edgeY));
            const dS = Math.abs(lx - sheenPos);
            if (dS < 2.2 && isTop) col = M4;
            else if (dS < 4.0 && isTop) col = M3;
            else if (innerNorm < 0.28) col = isTop ? M3 : M2;
            else if (innerNorm < 0.65) col = isTop ? M2 : M1;
            else col = isTop ? M1 : M0;
            if (lx < 4 && !isTop) col = M0;
          }
        }

        // Chunky blue plastic handle neck & ergonomic rounded loop (lx <= 0)
        if (!col && lx <= 0.5 && lx >= -26) {
          const neckTop = side > 0 ? -1.2 : -5.6;
          const neckBot = side > 0 ? 5.6 : 1.2;
          const inNeck = lx >= -11 && ly >= neckTop && ly <= neckBot;

          const lcx = isTop ? -17 : -18;
          const lcy = isTop ? 5.6 : -6.2;
          const rx = isTop ? 7.4 : 8.2;
          const ry = isTop ? 6.6 : 7.0;
          const dx = (lx - lcx) / rx;
          const dy = (ly - lcy) / ry;
          const dOuter = dx * dx + dy * dy;
          const inLoop = dOuter <= 1.0 && dOuter >= 0.27;

          if (inNeck || inLoop) {
            const topLight = (ly - lcy) < -0.5;
            if (inLoop && dOuter < 0.39) {
              col = B0;
            } else if (dOuter > 0.84 && ly > lcy + 1) {
              col = B0;
            } else if (inLoop && ly < lcy - 2 && lx > lcx - 3.5 && lx < lcx + 4) {
              col = B4;
            } else if (topLight || (inNeck && ly * side < 0)) {
              col = isTop ? B3 : B2;
            } else if (inNeck && ly * side > 2.5) {
              col = B0;
            } else {
              col = B1;
            }
            if (inNeck && lx > -8.5 && lx < -3 && Math.abs(ly - side * 1.2) < 0.9) {
              col = B4;
            }
          }
        }

        if (col) lay[sy * S + sx] = col;
      }
    }

    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (lay[i]) buf[i] = lay[i];
        else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) buf[i] = K;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);

    // Lively double "snick-snick!" cutting motion every 48 frames
    const cycle = f % 24;
    let spread;
    if (cycle < 10) {
      spread = 0.08 + Math.sin((cycle / 10) * Math.PI * 0.5) * 0.36;
    } else if (cycle < 15) {
      spread = 0.44 - ((cycle - 10) / 5) * 0.39;
    } else {
      spread = 0.05 + Math.sin(((cycle - 15) / 9) * Math.PI) * 0.14;
    }

    const baseAng = -0.68;
    const sheenPos = -2 + ((f % 24) / 24) * 28;

    drawHalf(baseAng - spread, false, sheenPos);
    drawHalf(baseAng + spread, true, sheenPos);

    // Brass central pivot screw cap
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
        const r2 = dx * dx + dy * dy;
        let col = K;
        if (r2 <= 2) col = (dx < 0 && dy < 0) ? PIV2 : (dx <= 0 && dy <= 0 ? PIV1 : PIV0);
        buf[(CY + dy) * S + (CX + dx)] = col;
      }
    }
    // Crisp screw slot line
    buf[CY * S + CX - 1] = K;
    buf[CY * S + CX] = K;
    buf[CY * S + CX + 1] = K;

    // Tiny playful metallic snip spark right when blades close!
    if (cycle === 14 || cycle === 15) {
      const gx = 49, gy = 17;
      buf[gy * S + gx] = M4;
      buf[gy * S + gx - 2] = M3; buf[gy * S + gx + 2] = M3;
      buf[(gy - 2) * S + gx] = M3; buf[(gy + 2) * S + gx] = M3;
      buf[gy * S + gx - 1] = M4; buf[gy * S + gx + 1] = M4;
      buf[(gy - 1) * S + gx] = M4; buf[(gy + 1) * S + gx] = M4;
    }

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_scissors_blue_16bit;
},
function(){
const stat_stapler_red_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#211419");
  const R0 = c32("#6e1420");
  const R1 = c32("#a81e2c");
  const R2 = c32("#d9323a");
  const R3 = c32("#f75e59");
  const R4 = c32("#ff998a");
  const D0 = c32("#1e202b");
  const D1 = c32("#35394a");
  const D2 = c32("#52586e");
  const M0 = c32("#596275");
  const M1 = c32("#8b96ab");
  const M2 = c32("#c2cbe0");
  const M3 = c32("#f2f6ff");
  const W = c32("#ffffff");
  const SPARK = c32("#ffe278");

  function drawLayer(fn, edge = K) {
    lay.fill(0);
    fn();
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (lay[i]) buf[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) buf[i] = edge;
      }
    }
  }

  function lpx(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    lay[y * S + x] = col;
  }

  function renderStapler(f) {
    // Tactile press-clack-rebound cycle (twice or once smoothly per 48f)
    const c = f % 24;
    let press;
    if (c < 7) press = 0;
    else if (c < 11) press = (c - 6) / 4;
    else if (c < 13) press = 1;
    else if (c < 19) press = 1 - Math.sin(((c - 12) / 7) * Math.PI * 0.5);
    else press = 0;

    // Slight base shadow/squash on hard click
    const baseY = 47 + (press > 0.85 ? 1 : 0);
    const hingeX = 12;
    const hingeY = 39;

    // Base dark charcoal rubber pad & lower red chassis
    drawLayer(() => {
      for (let y = baseY - 6; y <= baseY + 5; y++) {
        for (let x = 7; x <= 60; x++) {
          // Slight rounded tapered profile in 3/4 view
          const leftSlope = x < 10 ? (10 - x) * 0.6 : 0;
          const rightSlope = x > 56 ? (x - 56) * 0.7 : 0;
          if (y > baseY + 4 - leftSlope * 0.4 - rightSlope * 0.5) continue;
          if (y < baseY - 5 + rightSlope * 0.5) continue;
          let col;
          if (y >= baseY + 1) {
            // Non-slip dark rubber foot pad
            col = y >= baseY + 3 ? D0 : (x < 45 ? D2 : D1);
            if (x > 16 && x < 54 && y === baseY + 2 && ((x % 7) === 0)) col = D0;
          } else {
            // Red molded lower body edge
            col = y === baseY - 5 ? R3 : (y >= baseY - 1 ? R0 : (x < 42 ? R2 : R1));
          }
          lpx(x, y, col);
        }
      }
      // Subtle shiny silver anvil plate recessed on right side of base
      for (let y = baseY - 6; y <= baseY - 4; y++) {
        for (let x = 44; x <= 57; x++) {
          lpx(x, y, y === baseY - 6 ? M3 : (x < 52 ? M2 : M1));
        }
      }
      // Tiny silver staple clinch groove
      for (let x = 49; x <= 54; x++) lpx(x, baseY - 5, M0);
    });

    // Rear angled pivot hinge column
    drawLayer(() => {
      for (let y = hingeY - 9; y <= baseY - 3; y++) {
        for (let x = 9; x <= 17; x++) {
          if (y < hingeY - 7 && (x === 9 || x === 17)) continue;
          lpx(x, y, x < 13 ? R2 : (x < 16 ? R1 : R0));
        }
      }
      // Brushed metal pivot rivet bolt
      lpx(13, hingeY - 3, M3); lpx(14, hingeY - 3, M1);
      lpx(13, hingeY - 2, M1); lpx(14, hingeY - 2, M0);
    });

    // Hinged metallic interior staple track rail (inverse mapped for crisp solid pixels)
    const railAng = -0.17 + press * 0.14;
    const caR = Math.cos(-railAng), saR = Math.sin(-railAng);
    drawLayer(() => {
      for (let sy = 14; sy <= 52; sy++) {
        for (let sx = 10; sx <= 62; sx++) {
          const dx = sx - (hingeX + 3);
          const dy = sy - (hingeY - 1);
          const lx = dx * caR - dy * saR;
          const ly = dx * saR + dy * caR;
          if (lx < 0 || lx > 44 || ly < -4 || ly > 1.2) continue;
          if (lx > 42 && ly < -2) continue;
          let col = ly < -2.6 ? M3 : (ly > 0 ? M0 : (Math.floor(lx) % 2 === 0 ? M2 : M1));
          if (ly >= -2.3 && ly <= -1.2 && lx > 10 && lx < 38) col = M3;
          lpx(sx, sy, col);
        }
      }
    });

    // Hinged glossy candy-apple red upper cover arm (inverse mapped, spotless smooth plastic!)
    const topAng = -0.34 + press * 0.30;
    const ca = Math.cos(-topAng), sa = Math.sin(-topAng);
    drawLayer(() => {
      for (let sy = 6; sy <= 52; sy++) {
        for (let sx = 6; sx <= 63; sx++) {
          const dx = sx - hingeX;
          const dy = sy - (hingeY - 4);
          const lx = dx * ca - dy * sa;
          const ly = dx * sa + dy * ca;
          if (lx < -2 || lx > 48.5) continue;
          const t = (lx + 2) / 50;
          const arch = Math.sin(Math.min(1, t * 1.15) * Math.PI) * 3.0;
          const yTop = -10.5 - arch + (lx > 42 ? (lx - 42) * 0.7 : 0) + (lx < 2 ? (2 - lx) * 0.8 : 0);
          const yBot = 1.0 - t * 1.2 - (lx > 44 ? (lx - 44) * 0.5 : 0);
          if (ly < yTop || ly > yBot) continue;

          const v = (ly - yTop) / Math.max(1, yBot - yTop);
          let col;
          if (lx >= 30 && lx <= 44 && ly < yTop + 3.2) {
            col = ly < yTop + 1.4 ? R4 : R3;
          } else if (v < 0.16) col = R4;
          else if (v < 0.34) col = R3;
          else if (v < 0.68) col = R2;
          else if (v < 0.86) col = R1;
          else col = R0;
          if (v > 0.16 && v < 0.28 && lx > 7 && lx < 36) col = W;
          if (lx >= 45.2 && ly >= -3) col = D0;
          lpx(sx, sy, col);
        }
      }
      const fwdCa = Math.cos(topAng), fwdSa = Math.sin(topAng);
      const rx = Math.round(hingeX + 8 * fwdCa - (-4) * fwdSa);
      const ry = Math.round(hingeY - 4 + 8 * fwdSa + (-4) * fwdCa);
      lpx(rx, ry, M3);
      lpx(rx + 1, ry, M1);
    });

    // Cute crisp click spark burst right when stapler presses down!
    if (press > 0.85) {
      const gx = 55, gy = baseY - 8;
      buf[gy * S + gx] = SPARK;
      buf[(gy - 2) * S + gx + 1] = W;
      buf[(gy - 3) * S + gx + 2] = SPARK;
      buf[(gy - 1) * S + gx + 3] = W;
      buf[gy * S + gx + 4] = SPARK;
      buf[(gy - 4) * S + gx - 1] = SPARK;
    }
    // Subtle tiny sheen glint floating at resting pose
    if (c < 5) {
      const gx = 32, gy = 17;
      buf[gy * S + gx] = W;
      buf[gy * S + gx - 1] = R4;
      buf[gy * S + gx + 1] = R4;
      buf[(gy - 1) * S + gx] = R4;
      buf[(gy + 1) * S + gx] = R4;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderStapler(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_stapler_red_16bit;
},
function(){
const stat_pen_case_zip_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#1b2033");
  const C0 = c32("#3b739e");
  const C1 = c32("#5494c2");
  const C2 = c32("#76b7e3");
  const C3 = c32("#a2d6f7");
  const C4 = c32("#cef0ff");
  const IN0 = c32("#1c2b47");
  const IN1 = c32("#2a4269");
  const M0 = c32("#616b80");
  const M1 = c32("#97a3ba");
  const M2 = c32("#cdd7e8");
  const M3 = c32("#ffffff");
  const Y0 = c32("#a87b16");
  const Y1 = c32("#deb024");
  const Y2 = c32("#ffd94a");
  const Y3 = c32("#fff29e");
  const WD0 = c32("#ad8256");
  const WD1 = c32("#e0be94");
  const PK0 = c32("#cc6e82");
  const PK1 = c32("#f7a3b4");
  const R0 = c32("#8f1c2b");
  const R1 = c32("#c92c3c");
  const R2 = c32("#f25757");
  const R3 = c32("#ff9e94");
  const ST = c32("#d9f2ff");

  function px(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    cur[y * S + x] = col;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function commit(fn, edge = K) {
    cur = lay;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(2, by0 - 1); y <= Math.min(S - 3, by1 + 1); y++) {
      for (let x = Math.max(2, bx0 - 1); x <= Math.min(S - 3, bx1 + 1); x++) {
        const i = y * S + x;
        if (lay[i]) buf[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) buf[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      lay.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function drawPencil(ox, oy, ang) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    commit(() => {
      for (let sy = Math.max(4, Math.floor(oy - 20)); sy <= Math.min(S - 5, Math.ceil(oy + 20)); sy++) {
        for (let sx = Math.max(4, Math.floor(ox - 16)); sx <= Math.min(S - 5, Math.ceil(ox + 16)); sx++) {
          const dx = sx - ox;
          const dy = sy - oy;
          const lx = dx * ca - dy * sa;
          const ly = dx * sa + dy * ca;
          if (ly < -16 || ly > 16 || Math.abs(lx) > 3.2) continue;
          let col = 0;
          if (ly < -11) {
            const half = Math.max(0.3, (ly + 16) * 0.65);
            if (Math.abs(lx) > half) continue;
            col = ly < -14 ? K : (lx < 0 ? WD1 : WD0);
          } else if (ly <= 8) {
            col = lx <= -1.6 ? Y3 : (lx <= 0.3 ? Y2 : (lx <= 1.7 ? Y1 : Y0));
          } else if (ly <= 11) {
            col = lx <= -1 ? M3 : (lx <= 1 ? M2 : M0);
          } else {
            col = lx <= 0 ? PK1 : PK0;
          }
          px(sx, sy, col);
        }
      }
    });
  }

  function drawRedPen(ox, oy, ang) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    commit(() => {
      for (let sy = Math.max(4, Math.floor(oy - 18)); sy <= Math.min(S - 5, Math.ceil(oy + 18)); sy++) {
        for (let sx = Math.max(4, Math.floor(ox - 16)); sx <= Math.min(S - 5, Math.ceil(ox + 16)); sx++) {
          const dx = sx - ox;
          const dy = sy - oy;
          const lx = dx * ca - dy * sa;
          const ly = dx * sa + dy * ca;
          if (ly < -14 || ly > 14 || Math.abs(lx) > 3.2) continue;
          let col = 0;
          if (ly < -11) {
            if (Math.abs(lx) > 1.7) continue;
            col = lx < 0 ? M3 : M1;
          } else if (ly <= 11) {
            col = lx <= -1.6 ? R3 : (lx <= 0.3 ? R2 : (lx <= 1.7 ? R1 : R0));
            if (lx >= 1.5 && ly >= -9 && ly <= -1) col = M3;
            if (lx >= 0.6 && lx < 1.5 && ly >= -9 && ly <= -7.6) col = M2;
          } else {
            const half = Math.max(0.35, (14 - ly) * 0.85);
            if (Math.abs(lx) > half) continue;
            col = lx < 0 ? M2 : M0;
          }
          px(sx, sy, col);
        }
      }
    });
  }

  function renderCase(f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    const penBob = Math.sin(ph) * 0.9;
    const redBob = Math.sin(ph - 1.1) * 1.0;
    const pullAng = Math.sin(ph * 1.0) * 0.34;
    const sheen = -8 + (f / PERIOD) * 100;

    // Back half of soft sky-blue fabric pouch
    commit(() => {
      for (let y = 26; y <= 55; y++) {
        for (let x = 7; x <= 57; x++) {
          const rx = (x - 32) / 25;
          const ry = (y - 40.5) / 14.5;
          const r4 = rx ** 4 + ry ** 4;
          if (r4 > 1.02) continue;
          // Dark open interior mouth on the upper-right where zipper opened!
          if (y < 36 && x > 28) {
            px(x, y, y < 31 ? IN0 : IN1);
          } else {
            px(x, y, C1);
          }
        }
      }
    });

    // Peeking yellow pencil and glossy red pen emerging from unzipped mouth
    drawPencil(40, 22 + penBob, 0.34);
    drawRedPen(48, 25 + redBob, 0.62);

    // Front plump quilted sky-blue canvas pouch body
    commit(() => {
      for (let y = 29; y <= 55; y++) {
        for (let x = 7; x <= 57; x++) {
          // Slightly dipping mouth opening along top-right zipper curve
          const zipY = 30.5 + (x > 29 ? Math.sin(((x - 29) / 28) * Math.PI) * 7.2 : 0);
          if (y < zipY) continue;
          const rx = (x - 32) / 25;
          const ry = (y - 42) / 13.5;
          if (rx ** 4 + ry ** 4 > 1.0) continue;

          const u = (x - 7) / 50;
          const v = (y - zipY) / Math.max(1, 55 - zipY);
          let col;
          // Woven canvas diamond micro-texture
          const weave = ((x + y) & 3) === 0 && ((x - y) & 1) === 0 ? -0.05 : 0;
          const l = 0.84 - u * 0.28 - v * 0.42 + weave;
          const dS = Math.abs((x + y * 0.8) - sheen);

          if (dS < 2.2 && y > zipY + 2 && y < 48) col = C4;
          else if (l > 0.72) col = C4;
          else if (l > 0.54) col = C3;
          else if (l > 0.36) col = C2;
          else if (l > 0.20) col = C1;
          else col = C0;

          // Cozy stitched seam border near bottom/sides
          if (rx ** 4 + ry ** 4 > 0.78 && rx ** 4 + ry ** 4 < 0.90 && ((x + y) % 3) === 0) {
            col = ST;
          }
          // Subtle piped lower edge
          if (y >= 52) col = C0;

          // Cute tiny woven cloth tag on front left
          if (y >= 44 && y <= 48 && x >= 15 && x <= 21) {
            col = (y === 44 || y === 48 || x === 15 || x === 21) ? C0 : (y < 46 ? M3 : M2);
          }

          px(x, y, col);
        }
      }

      // Gleaming silver metal zipper teeth lining both lips of opening
      for (let x = 9; x <= 55; x++) {
        const closedY = 30;
        const frontY = Math.round(30.5 + (x > 29 ? Math.sin(((x - 29) / 28) * Math.PI) * 7.2 : 0));
        if (x <= 29) {
          // Closed zipper track
          px(x, closedY - 1, M0);
          px(x, closedY, ((x & 1) === 0) ? M3 : M1);
          px(x, closedY + 1, M0);
        } else {
          // Open teeth along upper back rim & lower front rim
          if (x < 53) px(x, 29, ((x & 1) === 0) ? M2 : M0);
          px(x, frontY, ((x & 1) === 0) ? M3 : M1);
          px(x, frontY + 1, C0);
        }
      }
    });

    // Zipper slider body sitting at x = 29
    const sx = 29, sy = 30;
    commit(() => {
      for (let y = sy - 2; y <= sy + 2; y++) {
        for (let x = sx - 2; x <= sx + 2; x++) {
          px(x, y, y === sy - 2 ? M3 : (y === sy + 2 ? M0 : M2));
        }
      }
    });

    // Swinging silver zipper pull tab pendulum (inverse mapped)
    const ca = Math.cos(-pullAng), sa = Math.sin(-pullAng);
    commit(() => {
      for (let sy2 = sy + 2; sy2 <= sy + 14; sy2++) {
        for (let sx2 = sx - 7; sx2 <= sx + 7; sx2++) {
          const dx = sx2 - sx;
          const dy = sy2 - (sy + 2);
          const lx = dx * ca - dy * sa;
          const ly = dx * sa + dy * ca;
          if (ly < 0 || ly > 10.2) continue;
          const hw = ly < 3 ? 1.2 : (ly < 9 ? 2.2 : 1.7);
          if (Math.abs(lx) > hw) continue;
          if (ly >= 5 && ly <= 7 && Math.abs(lx) < 0.85) continue;
          const col = lx < 0 ? M3 : (ly > 8 ? M0 : M2);
          px(sx2, sy2, col);
        }
      }
    });

    // Subtle sparkle on silver pen clip & zipper slider
    const sp = f % 24;
    if (sp < 7) {
      const r = [0, 1, 2, 1, 0, 0, 0][sp];
      if (r > 0) {
        const gx = 52, gy = 17;
        buf[gy * S + gx] = M3;
        for (let i = 1; i <= r; i++) {
          buf[gy * S + gx - i] = C4; buf[gy * S + gx + i] = C4;
          buf[(gy - i) * S + gx] = C4; buf[(gy + i) * S + gx] = C4;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderCase(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_pen_case_zip_16bit;
},
function(){
const stat_whiteboard_mini_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#202438");
  const F0 = c32("#9ba6bd");
  const F1 = c32("#c4cee0");
  const F2 = c32("#e1e8f5");
  const F3 = c32("#ffffff");
  const W0 = c32("#e4edf7");
  const W1 = c32("#f2f7fc");
  const W2 = c32("#fafdff");
  const W3 = c32("#ffffff");
  const SHEEN0 = c32("#cce8ff");
  const SHEEN1 = c32("#e6f5ff");
  const ST0 = c32("#5a657d");
  const ST1 = c32("#8b98b0");
  const ST2 = c32("#c2cde0");
  const B0 = c32("#184499");
  const B1 = c32("#296cd9");
  const B2 = c32("#529dff");
  const B3 = c32("#9cd0ff");
  const WD0 = c32("#824d26");
  const WD1 = c32("#b8753e");
  const WD2 = c32("#e3a668");
  const FELT0 = c32("#1e2736");
  const FELT1 = c32("#3b485e");
  const ACC = c32("#ffab52");

  function px(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    buf[y * S + x] = col;
  }

  function outlineAll() {
    const snap = buf.slice();
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - S] || snap[i + S]) buf[i] = K;
      }
    }
  }

  function renderBoard(f) {
    // Smooth luminous light band gliding left-to-right diagonally across the board
    const sheenCenter = -12 + (f / PERIOD) * 102;
    const markerBob = Math.round(Math.sin((f / PERIOD) * Math.PI * 2) * 0.5);

    // Tabletop stand A-frame legs beneath whiteboard
    for (let y = 46; y <= 57; y++) {
      const spread = (y - 46) * 0.45;
      // Left leg
      const lx = Math.round(18 - spread);
      px(lx, y, ST1); px(lx + 1, y, ST2); px(lx + 2, y, ST0);
      // Right leg
      const rx = Math.round(48 + spread);
      px(rx, y, ST1); px(rx + 1, y, ST2); px(rx + 2, y, ST0);
    }
    // Rubber non-slip feet pads
    for (let x = 11; x <= 18; x++) { px(x, 57, ST0); px(x, 58, K); }
    for (let x = 50; x <= 57; x++) { px(x, 57, ST0); px(x, 58, K); }
    // Cross support bar between legs
    for (let x = 15; x <= 53; x++) {
      px(x, 52, ST2);
      px(x, 53, ST0);
    }

    // White beveled plastic outer frame (x: 8..59, y: 12..46)
    const x0 = 8, y0 = 12, x1 = 59, y1 = 46;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        // Rounded corners
        const dx = Math.max(0, x0 + 3 - x, x - (x1 - 3));
        const dy = Math.max(0, y0 + 3 - y, y - (y1 - 3));
        if (dx * dx + dy * dy > 10) continue;

        let col;
        if (y <= y0 + 1 || x <= x0 + 1) col = F3;
        else if (y >= y1 - 1 || x >= x1 - 1) col = F0;
        else if (y === y0 + 2 || x === x0 + 2) col = F2;
        else col = F1;
        px(x, y, col);
      }
    }

    // Subtle colored rounded corner caps on white frame
    for (const [cx, cy] of [[x0 + 2, y0 + 2], [x1 - 2, y0 + 2], [x0 + 2, y1 - 2], [x1 - 2, y1 - 2]]) {
      px(cx, cy, F2);
      px(cx + (cx < 34 ? -1 : 1), cy, F0);
    }

    // Glossy clean white magnetic board interior (zero text!)
    const bx0 = 12, by0 = 16, bx1 = 55, by1 = 42;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const dSheen = Math.abs((x + y * 0.72) - sheenCenter);
        let col;
        // Inner bezel cast shadow along top and left inside edge
        if (y === by0 || x === bx0) col = F0;
        else if (y === by0 + 1 || x === bx0 + 1) col = W0;
        else if (dSheen < 2.6) col = W3;
        else if (dSheen < 5.8) col = SHEEN1;
        else if (dSheen < 8.4) col = SHEEN0;
        else if (Math.abs(dSheen - 11.2) < 1.3) col = SHEEN1;
        else col = (y < 28 && x < 42) ? W2 : W1;
        px(x, y, col);
      }
    }

    // Bottom horizontal aluminum/white marker tray shelf
    for (let y = 45; y <= 49; y++) {
      for (let x = 9; x <= 58; x++) {
        let col;
        if (y === 45) col = F3;
        else if (y === 46) col = F2;
        else if (y === 48) col = F0;
        else if (y === 49) col = ST0;
        else col = F1;
        px(x, y, col);
      }
    }

    // Cute mini chalkboard-eraser-style felt eraser sitting on left side of tray
    const ex = 15, ey = 40;
    for (let y = ey; y <= ey + 6; y++) {
      for (let x = ex; x <= ex + 12; x++) {
        if (y === ey && (x === ex || x === ex + 12)) continue;
        let col;
        if (y <= ey + 1) col = x < ex + 8 ? WD2 : WD1;
        else if (y === ey + 2) col = ACC;
        else if (y === ey + 3) col = WD0;
        else if (y === ey + 4) col = FELT1;
        else col = FELT0;
        px(x, y, col);
      }
    }
    // Eraser wooden top shine
    px(ex + 2, ey + 1, W3);
    px(ex + 3, ey + 1, WD2);

    // Blue dry-erase marker resting horizontally on right side of tray
    const mx = 31, my = 42 + markerBob;
    for (let y = my; y <= my + 3; y++) {
      for (let x = mx; x <= mx + 22; x++) {
        let col;
        if (x <= mx + 7) {
          // Royal blue marker cap with clip & glossy sheen
          col = y === my ? B3 : (y === my + 1 ? B2 : (y === my + 2 ? B1 : B0));
          if (y === my + 3 && x >= mx + 1 && x <= mx + 6) col = B0;
        } else if (x <= mx + 19) {
          // Clean glossy white barrel with subtle blue accent ring
          col = y === my ? W3 : (y === my + 1 ? W2 : (y === my + 2 ? W0 : F0));
          if (x === mx + 10 || x === mx + 11) col = y < my + 2 ? B2 : B1;
        } else {
          // Blue rear plug
          col = y === my ? B2 : (y === my + 2 ? B0 : B1);
        }
        px(x, y, col);
      }
    }
    // Marker sheen highlight
    if (f % 24 < 12) {
      px(mx + 3, my, W3);
      px(mx + 4, my, B3);
    }

    outlineAll();

    // Small crisp sparkle popping as the sheen hits top-right frame corner
    const sp = (f + 14) % PERIOD;
    if (sp < 10) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0][sp];
      if (r > 0) {
        const sx = 54, sy = 18;
        buf[sy * S + sx] = W3;
        for (let i = 1; i <= r; i++) {
          buf[sy * S + sx - i] = SHEEN0; buf[sy * S + sx + i] = SHEEN0;
          buf[(sy - i) * S + sx] = SHEEN0; buf[(sy + i) * S + sx] = SHEEN0;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderBoard(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_whiteboard_mini_16bit;
},
function(){
const stat_memo_pad_ring_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#21161e");
  const R0 = c32("#781624");
  const R1 = c32("#b02533");
  const R2 = c32("#de3e46");
  const R3 = c32("#fa7370");
  const P0 = c32("#bcc3d4");
  const P1 = c32("#dde3f0");
  const P2 = c32("#f4f7fc");
  const P3 = c32("#ffffff");
  const RL = c32("#a8c4e6");
  const M0 = c32("#5e667a");
  const M1 = c32("#929db3");
  const M2 = c32("#c8d1e3");
  const M3 = c32("#ffffff");
  const Y0 = c32("#a87b16");
  const Y1 = c32("#deb024");
  const Y2 = c32("#ffd94a");
  const Y3 = c32("#fff29e");
  const WD0 = c32("#a87d52");
  const WD1 = c32("#e0be94");
  const PK0 = c32("#cc6e82");
  const PK1 = c32("#f7a3b4");

  function px(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    buf[y * S + x] = col;
  }

  function outlineAll() {
    const snap = buf.slice();
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - S] || snap[i + S]) buf[i] = K;
      }
    }
  }

  function renderMemo(f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    // Smooth top sheet flip/curl lifting up gracefully and fluttering down
    const lift = Math.pow(Math.max(0, Math.sin(ph - 0.3)), 1.5);
    const curlH = lift * 18;

    const xL = 13;
    const xR = 47;
    const topY = 16;
    const botY = 57;

    // Red hard back cover visible peeking cleanly around top/right/bottom
    for (let y = topY - 4; y <= botY + 3; y++) {
      for (let x = xL - 1; x <= xR + 3; x++) {
        let col = R1;
        if (y < topY) col = y === topY - 4 ? R3 : R2;
        else if (x > xR + 1 || y > botY + 1) col = R0;
        px(x, y, col);
      }
    }

    // Thick white paper pad block thickness (bottom & right stacked sheets)
    for (let y = topY; y <= botY + 1; y++) {
      for (let x = xL; x <= xR + 1; x++) {
        if (x > xR || y > botY) {
          px(x, y, ((x + y) & 1) === 0 ? P1 : P0);
        }
      }
    }

    // Underlying crisp white ruled sheet (zero text!)
    for (let y = topY; y <= botY; y++) {
      for (let x = xL; x <= xR; x++) {
        const isLine = ((y - topY) % 5) === 4 && y > topY + 3 && y < botY - 1;
        const topSh = y < topY + 3 && lift > 0.1 ? P1 : P3;
        px(x, y, isLine ? RL : topSh);
      }
    }

    // Top white sheet curling lightly upward from its bottom edge!
    const sheetBot = Math.round(botY - curlH);
    const foldW = Math.round(lift * 4.5);
    for (let y = topY; y <= sheetBot; y++) {
      const curlShade = (sheetBot - y) < 3 && lift > 0.12;
      const spread = y > sheetBot - 8 ? Math.round(((y - (sheetBot - 8)) / 8) * foldW) : 0;
      for (let x = xL; x <= xR + spread * 0.4; x++) {
        const ix = Math.round(x);
        const isLine = ((y - topY) % 5) === 4 && y > topY + 3 && y < botY - 2;
        let col = isLine ? RL : (curlShade ? P1 : P3);
        if (y === sheetBot && lift > 0.08) col = P0;
        if (y === sheetBot - 1 && lift > 0.15) col = P2;
        px(ix, y, col);
      }
    }

    // Subtle curled underside shadow right beneath lifted bottom lip
    if (lift > 0.1) {
      for (let y = sheetBot + 1; y <= Math.min(botY, sheetBot + 3); y++) {
        for (let x = xL + 1; x <= xR; x++) {
          if ((y - sheetBot) === 1) px(x, y, P0);
          else if ((y - sheetBot) === 2 && (x % 2 === 0)) px(x, y, P1);
        }
      }
    }

    // Red top fold-over band strip holding punched holes
    for (let y = topY - 4; y <= topY + 1; y++) {
      for (let x = xL - 1; x <= xR + 2; x++) {
        px(x, y, y === topY - 4 ? R3 : (y === topY + 1 ? R0 : R2));
      }
    }

    // Outline the memo pad before placing gleaming top silver spiral rings
    outlineAll();

    // Gleaming silver spiral wire rings lined cleanly along top edge
    const ringXs = [16, 21, 26, 31, 36, 41, 46];
    for (const rx of ringXs) {
      // Punched dark holes
      px(rx, topY + 2, K);
      px(rx + 1, topY + 2, K);
      for (let dy = -6; dy <= 2; dy++) {
        const ry = topY + dy;
        px(rx - 1, ry, K);
        px(rx, ry, dy < -1 ? M3 : (dy < 1 ? M2 : M1));
        px(rx + 1, ry, dy < -2 ? M2 : M0);
        px(rx + 2, ry, K);
      }
      px(rx, topY - 7, K);
      px(rx + 1, topY - 7, K);
      px(rx, topY - 5, M3);
    }

    // Short stubby wooden yellow pencil resting diagonally across bottom-right (inverse mapped)
    lay.fill(0);
    const pCx = 50;
    const pCy = 44;
    const ang = 0.42 + Math.sin(ph) * 0.03;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    for (let sy = 26; sy <= 62; sy++) {
      for (let sx = 34; sx <= 64; sx++) {
        const dx = sx - pCx;
        const dy = sy - pCy;
        const lx = dx * ca - dy * sa;
        const ly = dx * sa + dy * ca;
        if (ly < -15 || ly > 13 || Math.abs(lx) > 3.2) continue;
        let col = 0;
        if (ly < -10) {
          const half = Math.max(0.35, (ly + 15) * 0.68);
          if (Math.abs(lx) > half) continue;
          col = ly < -13 ? K : (lx < 0 ? WD1 : WD0);
        } else if (ly <= 6) {
          col = lx <= -1.6 ? Y3 : (lx <= 0.3 ? Y2 : (lx <= 1.7 ? Y1 : Y0));
        } else if (ly <= 9) {
          col = lx <= -1 ? M3 : (lx <= 1 ? M2 : M0);
        } else {
          col = lx <= 0 ? PK1 : PK0;
        }
        lay[sy * S + sx] = col;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (lay[i]) buf[i] = lay[i];
        else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) buf[i] = K;
      }
    }

    // Crisp twinkle glint along curled white paper edge
    if (lift > 0.6) {
      const gx = 20, gy = Math.max(topY + 4, sheetBot - 1);
      buf[gy * S + gx] = M3;
      buf[gy * S + gx - 1] = RL; buf[gy * S + gx + 1] = RL;
      buf[(gy - 1) * S + gx] = RL; buf[(gy + 1) * S + gx] = RL;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderMemo(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_memo_pad_ring_16bit;
},
function(){
const stat_stamp_seal_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#241518");
  const W0 = c32("#593119");
  const W1 = c32("#874d28");
  const W2 = c32("#b56f3a");
  const W3 = c32("#d99655");
  const W4 = c32("#f2c280");
  const W5 = c32("#ffe2ab");
  const R0 = c32("#781624");
  const R1 = c32("#b52230");
  const R2 = c32("#e63b42");
  const R3 = c32("#ff736b");
  const R4 = c32("#ffb5a8");
  const Y0 = c32("#ffd952");
  const WHITE = c32("#ffffff");

  function drawStarMark(cx, cy, outerR, scale, glow) {
    if (scale <= 0.1) return;
    const innerR = outerR * 0.44;
    const r = Math.ceil(outerR * scale + 1);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        // Flattened isometric ellipse so stamped star sits cleanly in 3/4 view!
        const ex = dx / scale;
        const ey = (dy / scale) * 1.9;
        const dist = Math.hypot(ex, ey);
        const ang = Math.atan2(ey, ex) + Math.PI / 2;
        const sector = ((ang % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
        const half = Math.PI / 5;
        const t = Math.abs(sector - half) / half;
        const rad = innerR + (outerR - innerR) * (1 - Math.pow(t, 0.85));
        if (dist <= rad) {
          const sx = Math.round(cx + dx);
          const sy = Math.round(cy + dy);
          if (sx >= 3 && sx < S - 3 && sy >= 3 && sy < S - 3) {
            let col;
            if (dist > rad - 1.1) col = R1;
            else if (glow && dist < rad * 0.45) col = R4;
            else if (glow || dist < rad * 0.6) col = R3;
            else col = R2;
            buf[sy * S + sx] = col;
          }
        }
      }
    }
  }

  function sparkle(cx, cy, r, col) {
    if (r < 1) return;
    if (cx < 4 || cx > S - 5 || cy < 4 || cy > S - 5) return;
    buf[cy * S + cx] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : WHITE;
      buf[cy * S + cx - k] = c;
      buf[cy * S + cx + k] = c;
      buf[(cy - k) * S + cx] = c;
      buf[(cy + k) * S + cx] = c;
    }
  }

  function renderStamp(f) {
    const c = f % 24;
    // Playful "pon!" bounce: stamp hops cleanly up, tilts cheerfully, stamps down softly!
    let hopY, tilt;
    if (c < 10) {
      const t = c / 10;
      hopY = -Math.sin(t * Math.PI) * 11;
      tilt = Math.sin(t * Math.PI) * -0.14;
    } else if (c < 14) {
      // Gentle stamp squash settle
      hopY = 1;
      tilt = 0;
    } else {
      const t = (c - 14) / 10;
      hopY = -Math.sin(t * Math.PI) * 3.5;
      tilt = Math.sin(t * Math.PI) * 0.06;
    }

    // Glowing stamped red star imprint on the desk plane right beneath the stamp!
    const starGlow = c >= 10 && c <= 20;
    const starScale = c < 10 ? 0.85 : (c < 14 ? 1.05 : 1.0 - (c - 14) * 0.015);
    drawStarMark(41, 53, 12.5, starScale, starGlow);

    // Draw warm wooden stamp onto temp layer so we can outline cleanly
    lay.fill(0);
    const ca = Math.cos(tilt);
    const sa = Math.sin(tilt);
    const ox = 29;
    const oy = 32 + hopY;

    // 1. Turned-wood spherical knob + tapered neck handle
    for (let ly = -24; ly <= -3; ly++) {
      let halfW;
      if (ly <= -11) {
        // Plump glossy wooden knob ball
        const ny = (ly + 17.5) / 7.5;
        halfW = Math.sqrt(Math.max(0, 1 - ny * ny)) * 9.8;
      } else {
        // Graceful curved concave neck waist
        const t = (ly + 11) / 8;
        halfW = 4.6 + Math.pow(t, 1.8) * 5.2;
      }
      for (let lx = -Math.ceil(halfW); lx <= Math.ceil(halfW); lx++) {
        const u = (lx + halfW) / Math.max(1, halfW * 2);
        let l = 0.86 - u * 0.64;
        if (ly < -18 && u < 0.45) l += 0.2;
        if (ly > -12 && ly < -9) l -= 0.16;
        // Subtle wood-grain lathe rings
        if (ly === -16 || ly === -12 || ly === -7) l -= 0.08;
        let col;
        if (l > 0.88) col = W5;
        else if (l > 0.68) col = W4;
        else if (l > 0.48) col = W3;
        else if (l > 0.30) col = W2;
        else if (l > 0.14) col = W1;
        else col = W0;

        // Crisp glossy wood varnish oval highlight on upper left knob
        if (ly >= -21 && ly <= -18 && lx >= -5 && lx <= -3) col = W5;

        const sx = Math.round(ox + lx * ca - ly * sa);
        const sy = Math.round(oy + lx * sa + ly * ca);
        if (sx >= 3 && sx < S - 3 && sy >= 3 && sy < S - 3) lay[sy * S + sx] = col;
      }
    }

    // 2. Beveled wooden mount block base (charming 3/4 cube shape)
    for (let ly = -3; ly <= 12; ly++) {
      const halfW = ly < 1 ? 15 + (ly + 3) * 0.6 : 17.5;
      for (let lx = -Math.ceil(halfW); lx <= Math.ceil(halfW); lx++) {
        const u = (lx + halfW) / (halfW * 2);
        let col;
        if (ly <= 1) {
          // Slanted sunlit top bevel face of wood block
          col = u < 0.4 ? W4 : (u < 0.72 ? W3 : W2);
        } else if (ly <= 7) {
          // Wood block side face with gentle vertical wood grain
          const grain = ((lx + 18) % 6) === 0 ? -0.08 : 0;
          const v = 0.76 - u * 0.48 + grain;
          col = v > 0.62 ? W3 : (v > 0.42 ? W2 : (v > 0.22 ? W1 : W0));
          if (ly === 2) col = u < 0.55 ? W4 : W3;
        } else {
          // Vivid crimson-red rubber die pad attached at bottom!
          if (ly === 8) col = R0;
          else if (ly === 9) col = u < 0.55 ? R3 : R2;
          else if (ly === 10 || ly === 11) col = u < 0.55 ? R2 : R1;
          else col = R0;
          // Raised tiny star edge relief peeking at very bottom front
          if (ly === 12 && Math.abs(lx) <= 4 && (lx & 1) === 0) col = R3;
        }
        const sx = Math.round(ox + lx * ca - ly * sa);
        const sy = Math.round(oy + lx * sa + ly * ca);
        if (sx >= 3 && sx < S - 3 && sy >= 3 && sy < S - 3) lay[sy * S + sx] = col;
      }
    }

    // Merge wooden stamp onto canvas with crisp dark outline
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (lay[i]) buf[i] = lay[i];
        else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) buf[i] = K;
      }
    }

    // Sparkling red/gold accents bursting around the stamped star!
    if (c >= 10 && c < 20) {
      const r1 = [0, 2, 3, 2, 1, 0, 1, 2, 1, 0][c - 10];
      const r2 = [0, 1, 2, 2, 1, 0, 0, 1, 1, 0][c - 10];
      sparkle(53, 47, r1, R3);
      sparkle(49, 57, r2, Y0);
      sparkle(55, 22, r2, Y0);
    }
    if (c >= 2 && c <= 9) {
      sparkle(13, 18, [0, 1, 2, 2, 1, 1, 0, 0][c - 2], Y0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderStamp(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_stamp_seal_16bit;
},
function(){
const stat_compass_draw_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#191b2e");
  const B0 = c32("#133a7a");
  const B1 = c32("#215bb0");
  const B2 = c32("#3882e0");
  const B3 = c32("#6eb0ff");
  const B4 = c32("#b0d8ff");
  const M0 = c32("#5a6378");
  const M1 = c32("#8b96ab");
  const M2 = c32("#c2cce0");
  const M3 = c32("#eef4ff");
  const M4 = c32("#ffffff");
  const Y0 = c32("#a87b16");
  const Y1 = c32("#deb024");
  const Y2 = c32("#ffd94a");
  const Y3 = c32("#fff29e");
  const WD0 = c32("#a87c52");
  const WD1 = c32("#e0be94");
  const PK0 = c32("#c96b80");
  const PK1 = c32("#f7a3b4");
  const ARC = c32("#5aa8f2");

  function lpx(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    lay[y * S + x] = col;
  }

  function seg(ax, ay, bx, by, w, colFn) {
    const abx = bx - ax;
    const aby = by - ay;
    const abLenSq = abx * abx + aby * aby || 1;
    const abLen = Math.sqrt(abLenSq);
    const nx = -aby / abLen;
    const ny = abx / abLen;
    const maxW = typeof w === "function" ? 3.2 : w;
    const x0 = Math.max(3, Math.floor(Math.min(ax, bx) - maxW - 1));
    const x1 = Math.min(S - 4, Math.ceil(Math.max(ax, bx) + maxW + 1));
    const y0 = Math.max(3, Math.floor(Math.min(ay, by) - maxW - 1));
    const y1 = Math.min(S - 4, Math.ceil(Math.max(ay, by) + maxW + 1));
    for (let sy = y0; sy <= y1; sy++) {
      for (let sx = x0; sx <= x1; sx++) {
        const t = ((sx - ax) * abx + (sy - ay) * aby) / abLenSq;
        if (t < 0 || t > 1) continue;
        const d = (sx - ax) * nx + (sy - ay) * ny;
        const hw = typeof w === "function" ? w(t) : w;
        if (Math.abs(d) > hw) continue;
        lpx(sx, sy, colFn(t, d / (hw || 1)));
      }
    }
  }

  function mergeLayer() {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (lay[i]) buf[i] = lay[i];
        else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) buf[i] = K;
      }
    }
  }

  function renderCompass(f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    // Playful swinging compass rocking cleanly as if drawing a neat blue arc!
    const sway = Math.sin(ph) * 0.16;
    const spread = 0.34 + Math.sin(ph * 2) * 0.04;

    const headX = 33 + Math.sin(ph) * 2.0;
    const headY = 18;
    const legLen = 36;

    // Subtle delicate drawn blue dashed arc curving below needle & pencil tip
    const arcCy = 53;
    const arcProgress = Math.floor((f / PERIOD) * 28);
    for (let i = 0; i < 28; i++) {
      const a = 0.25 + (i / 27) * (Math.PI - 0.5);
      const ax = Math.round(33 + Math.cos(a) * 19.5);
      const ay = Math.round(arcCy + Math.sin(a) * 6.0);
      if (ax >= 4 && ax < S - 4 && ay >= 4 && ay < S - 4 && (i & 1) === 0) {
        const d = ((i - arcProgress) % 28 + 28) % 28;
        if (d < 14) buf[ay * S + ax] = d < 4 ? B4 : ARC;
      }
    }

    // Coordinates of hinge legs
    const angL = Math.PI / 2 + spread + sway;
    const angR = Math.PI / 2 - spread + sway;
    const lEndX = headX + Math.cos(angL) * legLen;
    const lEndY = headY + Math.sin(angL) * legLen;
    const rMidX = headX + Math.cos(angR) * 23;
    const rMidY = headY + Math.sin(angR) * 23;

    // Curved metal adjuster arc between the two legs
    lay.fill(0);
    for (let i = 0; i <= 26; i++) {
      const a = angR + (angL - angR) * (i / 26);
      const rx = headX + Math.cos(a) * 14.5;
      const ry = headY + Math.sin(a) * 14.5;
      lpx(rx, ry, i < 12 ? M3 : M1);
      lpx(rx, ry + 1, M0);
    }
    mergeLayer();

    // Left silver tapered needle leg
    lay.fill(0);
    seg(headX - 2, headY + 2, lEndX, lEndY, (t) => t < 0.78 ? 2.4 - t * 0.7 : 1.8 * (1 - (t - 0.78) / 0.22), (t, u) => {
      if (t > 0.80) return u < 0 ? M3 : M0;
      if (u < -0.35) return M4;
      if (u < 0.25) return M2;
      if (u < 0.68) return M1;
      return M0;
    });
    mergeLayer();

    // Right silver leg with blue pencil clamp collar
    lay.fill(0);
    seg(headX + 2, headY + 2, rMidX, rMidY, (t) => 2.5 - t * 0.3, (t, u) => {
      if (u < -0.35) return M3;
      if (u < 0.25) return M2;
      return M0;
    });
    mergeLayer();

    // Short yellow wooden pencil clamped cleanly into right leg!
    const pAng = angR + 0.08;
    const pStartX = rMidX - Math.cos(pAng) * 11;
    const pStartY = rMidY - Math.sin(pAng) * 11;
    const pEndX = rMidX + Math.cos(pAng) * 15;
    const pEndY = rMidY + Math.sin(pAng) * 15;
    lay.fill(0);
    seg(pStartX, pStartY, pEndX, pEndY, (t) => t > 0.72 ? Math.max(0.2, 2.5 * (1 - (t - 0.72) / 0.28)) : 2.5, (t, u) => {
      if (t < 0.14) return u < 0 ? PK1 : PK0;
      if (t < 0.24) return u < 0 ? M3 : M1;
      if (t < 0.72) return u < -0.4 ? Y3 : (u < 0.15 ? Y2 : (u < 0.6 ? Y1 : Y0));
      if (t < 0.90) return u < 0 ? WD1 : WD0;
      return K;
    });
    mergeLayer();

    // Blue clamping screw holder collar around pencil
    lay.fill(0);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) === 4 && Math.abs(dy) === 3) continue;
        const col = dy <= -2 ? B3 : (dy >= 2 ? B0 : (dx < 0 ? B2 : B1));
        lpx(rMidX + dx, rMidY + dy, col);
      }
    }
    // Tiny silver thumbscrew knob on outer right of collar
    lpx(rMidX + 5, rMidY - 1, M3);
    lpx(rMidX + 5, rMidY, M2);
    lpx(rMidX + 5, rMidY + 1, M0);
    mergeLayer();

    // Blue knurled top handle knob & rounded hinge head housing
    lay.fill(0);
    // Vertical knurled grip handle at top
    for (let y = 7; y <= 14; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) > 2.5) continue;
        const col = dx < -1 ? B3 : (dx < 0.5 ? B2 : (dx < 1.5 ? B1 : B0));
        lpx(Math.round(headX) + dx, y, (y & 1) === 0 && dx > 0 ? B0 : col);
      }
    }
    // Rounded cobalt-blue hinge head cap
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if ((dx / 6.2) ** 2 + (dy / 5.2) ** 2 > 1) continue;
        const l = 0.72 - dx * 0.06 - dy * 0.07;
        const col = l > 0.85 ? B4 : (l > 0.62 ? B3 : (l > 0.36 ? B2 : (l > 0.16 ? B1 : B0)));
        lpx(headX + dx, headY + dy, col);
      }
    }
    // Center silver pivot bolt
    lpx(headX - 1, headY - 1, M4); lpx(headX, headY - 1, M2);
    lpx(headX - 1, headY, M2); lpx(headX, headY, M0);
    mergeLayer();

    // Tiny sparkle near the pencil drawing tip
    const sp = f % 24;
    if (sp < 8) {
      const r = [0, 1, 2, 1, 0, 0, 0, 0][sp];
      if (r > 0) {
        const gx = Math.round(pEndX) + 1;
        const gy = Math.round(pEndY) - 1;
        if (gx >= 4 && gx < S - 4 && gy >= 4 && gy < S - 4) {
          buf[gy * S + gx] = M4;
          for (let i = 1; i <= r; i++) {
            buf[gy * S + gx - i] = B4; buf[gy * S + gx + i] = B4;
            buf[(gy - i) * S + gx] = B4; buf[(gy + i) * S + gx] = B4;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderCompass(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_compass_draw_16bit;
},
function(){
const stat_book_stand_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#18192b");
  // Vivid royal-blue L-shaped steel bookend
  const B0 = c32("#123678");
  const B1 = c32("#1e54ab");
  const B2 = c32("#2f74de");
  const B3 = c32("#5ca0ff");
  const B4 = c32("#a8d4ff");
  const W = c32("#ffffff");
  const P0 = c32("#c4c0b4");
  const P1 = c32("#e6e1d3");
  const P2 = c32("#fcf8ee");
  // Three colorful books (crimson red, sunny ochre gold, forest emerald teal)
  const RED = [c32("#6e1420"), c32("#a82230"), c32("#d63a42"), c32("#f7736d")];
  const GLD = [c32("#8f5e0c"), c32("#c48618"), c32("#ebb22a"), c32("#ffe070")];
  const GRN = [c32("#115242"), c32("#1c7d63"), c32("#2ead88"), c32("#70d9b3")];
  const RIB = c32("#f55858");

  function px(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    cur[y * S + x] = col;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function commit(fn, edge = K) {
    cur = lay;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(2, by0 - 1); y <= Math.min(S - 3, by1 + 1); y++) {
      for (let x = Math.max(2, bx0 - 1); x <= Math.min(S - 3, bx1 + 1); x++) {
        const i = y * S + x;
        if (lay[i]) buf[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) buf[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      lay.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function drawBook(baseX, topY, botY, w, ramp, tiltX, stripeType) {
    commit(() => {
      for (let y = topY; y <= botY; y++) {
        const t = (y - topY) / (botY - topY);
        const sx = Math.round((1 - t) * tiltX);
        // Slightly curved spine front face + peeking cream page block on top
        for (let dx = 0; dx < w; dx++) {
          const x = baseX + sx + dx;
          let col;
          if (y <= topY + 2) {
            // Visible top cream paper edge tucked between covers
            if (dx === 0 || dx === w - 1) col = ramp[2];
            else col = y === topY ? P2 : (dx % 2 === 0 ? P1 : P0);
          } else {
            const u = dx / (w - 1);
            if (u < 0.22) col = ramp[3];
            else if (u < 0.56) col = ramp[2];
            else if (u < 0.85) col = ramp[1];
            else col = ramp[0];

            // Clean decorative binding bands (no text!)
            if (stripeType === 0) {
              if (y === topY + 7 || y === topY + 8 || y === botY - 6) col = GLD[2];
              else if (y === botY - 5) col = GLD[0];
            } else if (stripeType === 1) {
              if (y === topY + 9 || y === botY - 9) col = P2;
              else if (y >= topY + 14 && y <= topY + 22 && dx >= 2 && dx <= w - 3) col = P1;
            } else {
              if (y === topY + 6 || y === botY - 7) col = GLD[3];
              else if (y >= topY + 15 && y <= topY + 19 && dx >= 2 && dx <= w - 3) col = (y === topY + 17) ? P2 : ramp[3];
            }
          }
          px(x, y, col);
        }
      }
    });
  }

  function renderStand(f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.4;
    const sheenPos = -8 + (f / PERIOD) * 102;
    const baseBot = 56;

    // Back steel wall of the blue L-shaped bookend (hidden partly behind books)
    commit(() => {
      for (let y = 17; y <= baseBot - 1; y++) {
        for (let x = 44; x <= 57; x++) {
          const dS = Math.abs((x + y * 0.6) - sheenPos);
          let col;
          if (y === 17) col = B4;
          else if (x === 44) col = B3;
          else if (dS < 2.2) col = W;
          else if (dS < 4.5) col = B4;
          else if (x > 54) col = B0;
          else col = x < 50 ? B2 : B1;
          // subtle horizontal reinforcement rib ridges on blue metal plate
          if ((y === 28 || y === 39) && x >= 47 && x <= 54) col = B3;
          if ((y === 29 || y === 40) && x >= 47 && x <= 54) col = B0;
          px(x, y, col);
        }
      }
    });

    // Three colorful books resting neatly side-by-side leaning gently right!
    // Book 3 (rightmost emerald/teal, snug against steel stand)
    drawBook(34, 15, baseBot - 3, 10, GRN, -1 + sway * 0.35, 2);
    // Book 2 (middle sunny ochre gold, taller)
    drawBook(22, 11, baseBot - 3, 11, GLD, -3 + sway * 0.7, 1);
    // Book 1 (leftmost warm crimson red, cozy lean)
    drawBook(10, 17, baseBot - 3, 11, RED, -5 + sway * 1.0, 0);

    // Cute dangling bookmark ribbon peeking cleanly over middle gold book
    const ribX = Math.round(25 + sway * 0.7);
    const ribW = Math.round(Math.sin(ph - 0.8) * 1.1);
    commit(() => {
      px(ribX, 11, RED[3]);
      px(ribX + 1, 11, RIB);
      px(ribX, 12, RIB);
      px(ribX + 1, 12, RED[1]);
      px(ribX + ribW, 13, RED[2]);
      px(ribX + ribW + 1, 13, RED[1]);
      px(ribX + ribW, 14, RED[3]);
      px(ribX + ribW + 1, 14, RED[0]);
    }, RED[0]);

    // Foreground royal-blue L-shaped steel bookend upright corner & bottom flange!
    commit(() => {
      // Right bent metal lip catching bright specular highlight
      for (let y = 16; y <= baseBot - 2; y++) {
        for (let x = 44; x <= 48; x++) {
          const dS = Math.abs((x + y * 0.6) - sheenPos);
          let col;
          if (y === 16) col = B4;
          else if (dS < 2.2) col = W;
          else if (dS < 4.5) col = B4;
          else col = x === 44 ? B3 : (x === 48 ? B0 : B2);
          px(x, y, col);
        }
      }
      // Horizontal steel bottom base plate extending left under all 3 books
      for (let y = baseBot - 3; y <= baseBot; y++) {
        for (let x = 8; x <= 57; x++) {
          const dS = Math.abs((x + y * 0.5) - sheenPos);
          let col;
          if (y === baseBot) col = B0;
          else if (y === baseBot - 3) col = dS < 4 ? W : B4;
          else if (dS < 2.5) col = B4;
          else col = x < 34 ? B2 : B1;
          px(x, y, col);
        }
      }
      // Rounded corner steel crease highlight at inner L-bend
      px(44, baseBot - 3, W);
      px(45, baseBot - 3, B4);
      // Small dark non-slip rubber pad dots on bottom underside
      for (const rx of [12, 32, 52]) {
        px(rx, baseBot + 1, K);
        px(rx + 1, baseBot + 1, K);
        px(rx + 2, baseBot + 1, K);
      }
    });

    // Crisp metallic sparkle off top corner of blue steel bookend
    const sp = f % 24;
    if (sp < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][sp];
      if (r > 0) {
        const sx = 54, sy = 15;
        buf[sy * S + sx] = W;
        for (let i = 1; i <= r; i++) {
          buf[sy * S + sx - i] = B4; buf[sy * S + sx + i] = B4;
          buf[(sy - i) * S + sx] = B4; buf[(sy + i) * S + sx] = B4;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderStand(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_book_stand_16bit;
}
]);
