window.pixelBatch("6841-mono",[
function(){
const retro_milk_frother_cup_mono = (() => {
  // ふわふわ泡立て電動ミルクフォーマー　12fps・36コマ（木版画・1bitペン画）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Layer buffers: 0 transparent, 1 paper, 2 ink
  const layer = new Uint8Array(size * size);
  const grpBuf = new Uint8Array(size * size);
  const staticLayer = new Uint8Array(size * size);
  const staticGrp = new Uint8Array(size * size);

  function plotBuf(buf, gbuf, x, y, val, g) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi > 151 || yi < 4 || yi > 151) return;
    const i = yi * size + xi;
    buf[i] = val;
    gbuf[i] = g;
  }

  function addOutline(buf, gbuf, inkGroupFn) {
    const snap = new Uint8Array(buf);
    const gsnap = new Uint8Array(gbuf);
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        let g = 0;
        if (snap[i - 1]) g = gsnap[i - 1];
        else if (snap[i + 1]) g = gsnap[i + 1];
        else if (snap[i - size]) g = gsnap[i - size];
        else if (snap[i + size]) g = gsnap[i + size];
        else if (snap[i - size - 1] && (gsnap[i - size - 1] !== 9)) g = gsnap[i - size - 1];
        else if (snap[i - size + 1] && (gsnap[i - size + 1] !== 9)) g = gsnap[i - size + 1];
        else if (snap[i + size - 1] && (gsnap[i + size - 1] !== 9)) g = gsnap[i + size - 1];
        else if (snap[i + size + 1] && (gsnap[i + size + 1] !== 9)) g = gsnap[i + size + 1];
        if (g) {
          // Slightly firmer 2.5px ink weight on shadow side
          buf[i] = inkGroupFn ? inkGroupFn(x, y, g) : 2;
          gbuf[i] = 255;
        }
      }
    }
  }

  function addInnerOutline(buf, gbuf) {
    const snap = new Uint8Array(buf);
    const gsnap = new Uint8Array(gbuf);
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        const n = snap[i - 1] || snap[i + 1] || snap[i - size] || snap[i + size];
        if (n) {
          buf[i] = 2;
          gbuf[i] = 255;
        }
        const _unused = gsnap[i];
        void _unused;
      }
    }
  }

  function drawLineBuf(buf, gbuf, x0, y0, x1, y1, r, valFn, g) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const q = s / steps;
      const px = x0 + dx * q, py = y0 + dy * q;
      const ri = Math.ceil(r);
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          if (ox * ox + oy * oy <= r * r + 0.15) {
            const xi = Math.round(px + ox), yi = Math.round(py + oy);
            if (xi >= 4 && xi <= 151 && yi >= 4 && yi <= 151) {
              const idx = yi * size + xi;
              buf[idx] = valFn(xi, yi, q);
              gbuf[idx] = g;
            }
          }
        }
      }
    }
  }

  // Cup dimensions centered right of frother handle
  const cupCx = 84;
  const cupTopY = 74;
  const cupBotY = 132;

  function drawGlassHandle(buf, gbuf) {
    // Graceful thick clear glass cup handle on the right side
    for (let a = -Math.PI * 0.48; a <= Math.PI * 0.48; a += 0.03) {
      const hx = cupCx + 32.5 + Math.cos(a) * 14.5;
      const hy = 102 + Math.sin(a) * 17.0;
      const r = 4.9;
      for (let oy = -5; oy <= 5; oy++) {
        for (let ox = -5; ox <= 5; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= r) {
            const xi = Math.round(hx + ox), yi = Math.round(hy + oy);
            if (xi < 4 || xi > 151 || yi < 4 || yi > 151) continue;
            const i = yi * size + xi;
            let ink = false;
            if (d > r - 1.35) ink = true;
            else if (Math.sin(a) > 0.25 && oy > 0.5) ink = bayer[yi & 3][xi & 3] < 9;
            else if (Math.abs(ox) < 1.3 && Math.sin(a) < 0.15) ink = false;
            else if (ox > 1.2) ink = bayer[yi & 3][xi & 3] < 5;
            else ink = ((xi + yi) % 6 === 0 && oy > 0);
            buf[i] = ink ? 2 : 1;
            gbuf[i] = 2;
          }
        }
      }
    }
  }

  function bakeStatic() {
    // 1. Handle
    drawGlassHandle(staticLayer, staticGrp);

    // 2. Thick clear glass pedestal foot
    for (let y = 128; y <= 143; y++) {
      for (let x = 50; x <= 118; x++) {
        const u = (x - cupCx) / 30.0;
        const v = (y - 135.2) / 7.2;
        if (u * u + v * v <= 1.0) {
          const i = y * size + x;
          let ink = false;
          if (v > 0.35) {
            // Engraved underside rim glass thickness
            ink = ((x + y) & 1) === 0 || (u > 0.25 && bayer[y & 3][x & 3] < 12) || v > 0.72;
          } else if (u < -0.58 || (u > -0.25 && u < -0.08)) {
            ink = false; // crisp white glass gleam
          } else if (u > 0.45) {
            ink = (y & 1) === 0 && bayer[y & 3][x & 3] < 10;
          } else {
            ink = bayer[y & 3][x & 3] < (v > 0 ? 4.5 : 2.0);
          }
          staticLayer[i] = ink ? 2 : 1;
          staticGrp[i] = 2;
        }
      }
    }
    // Inner top foot ring ellipse crease
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      const fx = cupCx + Math.cos(a) * 26.8;
      const fy = 132.5 + Math.sin(a) * 5.2;
      if (Math.sin(a) > 0.05) plotBuf(staticLayer, staticGrp, fx, fy, 2, 2);
    }

    // 3. Tapered glass cup walls base shape
    for (let y = cupTopY; y <= cupBotY; y++) {
      const p = (y - cupTopY) / (cupBotY - cupTopY);
      const hw = 35.0 - p * 8.4;
      for (let x = Math.floor(cupCx - hw); x <= Math.ceil(cupCx + hw); x++) {
        const u = (x - cupCx) / hw;
        const au = Math.abs(u);
        const i = y * size + x;
        if (au > 0.88) {
          // Outer glass thickness wall
          const ink = u > 0.88 ? (bayer[y & 3][x & 3] < 11) : (u < -0.94 ? false : bayer[y & 3][x & 3] < 2.2);
          staticLayer[i] = ink ? 2 : 1;
          staticGrp[i] = 2;
        } else {
          staticLayer[i] = 1;
          staticGrp[i] = 3;
        }
      }
    }

    // Clean thick engraved base silhouette around static glass cup & handle
    addInnerOutline(staticLayer, staticGrp);
  }

  bakeStatic();

  function drawCupInterior(t, swirl) {
    const ph = t / 36 * Math.PI * 2;
    const milkY = 90 + Math.sin(ph * 2) * 1.4;
    for (let y = cupTopY; y <= cupBotY; y++) {
      const p = (y - cupTopY) / (cupBotY - cupTopY);
      const hw = 35.0 - p * 8.4;
      for (let x = Math.floor(cupCx - hw); x <= Math.ceil(cupCx + hw); x++) {
        const u = (x - cupCx) / hw;
        const au = Math.abs(u);
        if (au > 0.88) continue;
        const i = y * size + x;
        let ink = false;

        if (y < milkY) {
          // Clear tinted upper glass above milk surface
          if (u > -0.70 && u < -0.46) ink = false;
          else if (u > 0.50 && u < 0.72) ink = false;
          else if (u > 0.72) ink = (y % 2 === 0);
          else ink = ((y % 4 === 0) && bayer[y & 3][x & 3] < 8) || (u < -0.76 && (y & 1) === 0);
        } else if (y > cupBotY - 6) {
          // Thick clear glass floor refraction
          ink = bayer[y & 3][x & 3] < (u > 0.25 ? 10 : 5) && !(u > -0.58 && u < -0.35);
        } else {
          // Creamy milk seen through clear glass with delicate woodcut curving shade
          const vMilk = (y - milkY) / (cupBotY - milkY);
          const sw = Math.sin((y - milkY) * 0.28 + swirl * 0.5 + u * 3.0);
          let dens = 1.2;
          if (u > 0.48) dens = 6.2 + (u - 0.48) * 11.0;
          else if (u > 0.10) dens = 2.6 + (u - 0.10) * 5.0;
          else if (u < -0.62) dens = 0.0;
          if (sw > 0.55 && vMilk < 0.42) dens += 2.2;
          if (Math.abs(y - milkY) < 2.0) dens = 11.5; // crisp milk surface meniscus line
          // Crisp vertical glass specular highlights over milk
          if (u > -0.66 && u < -0.50) dens = 0.0;
          if (u > 0.60 && u < 0.69 && y > cupTopY + 12 && y < cupBotY - 12) dens = 0.0;
          // Engraving horizontal curved shade lines on right shadow flank
          if (u > 0.55 && (y % 3 === 0) && !(u > 0.60 && u < 0.69)) dens = 15.0;
          ink = bayer[y & 3][x & 3] < dens;
        }
        layer[i] = ink ? 2 : 1;
        grpBuf[i] = 3;
      }
    }

    // Milk surface ellipse depth hint
    const whiskY = 104 + Math.sin(ph * 2) * 1.1;
    const whiskX = cupCx - 4.0 + Math.cos(swirl) * 2.4;
    const spinRx = 12.2 + Math.cos(swirl) * 1.8;

    // Swirling vortex ribbon lines around whisk coil
    for (let k = 0; k < 4; k++) {
      const a0 = swirl + k * Math.PI * 0.5;
      for (let s = 0; s < 10; s++) {
        const aa = a0 + s * 0.14;
        const rx = 16.5 + s * 0.5;
        const vx = whiskX + Math.cos(aa) * rx;
        const vy = whiskY + 2.5 + Math.sin(aa) * 4.4;
        if (Math.sin(aa) > -0.45) {
          plotBuf(layer, grpBuf, vx, vy, (s < 5) ? 2 : 1, 3);
        }
      }
    }

    // Spinning metallic whisk coil ring inside creamy milk
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2 + swirl;
      const wx = whiskX + Math.cos(a) * spinRx;
      const wy = whiskY + Math.sin(a) * 4.2;
      const isFront = Math.sin(a) > 0;
      const coil = Math.sin(i * 1.6);
      plotBuf(layer, grpBuf, wx, wy, 2, 4);
      plotBuf(layer, grpBuf, wx, wy + 1, isFront ? (coil > 0 ? 1 : 2) : 2, 4);
      plotBuf(layer, grpBuf, wx, wy - 1, isFront ? 1 : 2, 4);
    }

    // Outer glass wall sheen lines along right/left curve edges
    for (let y = cupTopY + 4; y <= cupBotY - 4; y++) {
      const p = (y - cupTopY) / (cupBotY - cupTopY);
      const hw = 35.0 - p * 8.4;
      plotBuf(layer, grpBuf, cupCx - hw + 1, y, 2, 2);
      plotBuf(layer, grpBuf, cupCx - hw + 2, y, 2, 2);
      plotBuf(layer, grpBuf, cupCx - hw + 3, y, 1, 2);
      plotBuf(layer, grpBuf, cupCx + hw - 1, y, 2, 2);
      plotBuf(layer, grpBuf, cupCx + hw - 2, y, 2, 2);
      plotBuf(layer, grpBuf, cupCx + hw - 3, y, 1, 2);
    }
    // Crisp dark rim contour right behind foam base
    for (let a = 0; a <= Math.PI * 2; a += 0.02) {
      const rx = cupCx + Math.cos(a) * 35.6;
      const ry = cupTopY + Math.sin(a) * 7.6;
      plotBuf(layer, grpBuf, rx, ry, (Math.sin(a) < 0 ? 2 : 1), 2);
      if (Math.sin(a) < 0) plotBuf(layer, grpBuf, rx, ry - 1, 2, 2);
    }
  }

  function drawFoam(t, swirl) {
    const ph = t / 36 * Math.PI * 2;
    const puff = Math.sin(ph) * 2.6;
    const puff2 = Math.cos(ph * 2) * 1.8;

    const lobes = [
      [cupCx - 22, 74 - puff2 * 0.5, 14.5, 11.8],
      [cupCx + 22, 75 + puff2 * 0.5, 13.8, 11.2],
      [cupCx - 11, 67 - puff * 0.7, 16.5, 14.2],
      [cupCx + 12, 68 + puff * 0.6, 16.2, 13.6],
      [cupCx + 1, 62 - puff, 18.2, 15.2],
      [cupCx - 28, 78, 8.8, 7.6],
      [cupCx + 28, 79, 8.4, 7.2],
      [cupCx, 77, 29.5, 9.2]
    ];

    // Paint clean luminous white billowing lobes with dark contour per lobe undercut
    for (let lIdx = 0; lIdx < lobes.length; lIdx++) {
      const [lx, ly, rx, ry] = lobes[lIdx];
      for (let y = Math.floor(ly - ry - 2); y <= Math.ceil(ly + ry + 2); y++) {
        for (let x = Math.floor(lx - rx - 2); x <= Math.ceil(lx + rx + 2); x++) {
          if (x < 4 || x > 151 || y < 4 || y > 151) continue;
          const u = (x - lx) / rx;
          const v = (y - ly) / ry;
          const d = Math.hypot(u, v);
          if (d <= 1.0) {
            const idx = y * size + x;
            let ink = false;
            // Delicate woodcut crescent shading on lower-right curve only
            if (d > 0.90 && (v > 0.1 || u > 0.35)) {
              ink = true;
            } else if (v + u * 0.45 > 0.58 && d > 0.55) {
              ink = bayer[y & 3][x & 3] < (v + u * 0.45 - 0.58) * 10.5;
            } else if (hash2(x >> 1, y >> 1) > 0.94 && v > 0.15) {
              ink = true; // tiny airy foam micro-pore
            }
            layer[idx] = ink ? 2 : 1;
            grpBuf[idx] = 5;
          }
        }
      }
    }

    // Crisp bottom foam overhang border & small curved dimple arcs
    const dimples = [
      [cupCx - 11, 61 - puff, 5.2],
      [cupCx + 15, 67 + puff * 0.5, 4.8],
      [cupCx + 2, 54 - puff, 4.2]
    ];
    for (const [dx, dy, dr] of dimples) {
      for (let a = 0.35; a <= 1.9; a += 0.12) {
        plotBuf(layer, grpBuf, dx + Math.cos(a) * dr, dy + Math.sin(a) * dr * 0.72, 2, 5);
      }
    }

    // Upper visible stainless steel shaft piercing cleanly into the foam crown
    const sx0 = 56 + Math.cos(swirl) * 1.1;
    const sy0 = 54;
    const sx1 = 71 + Math.cos(swirl) * 1.0;
    const sy1 = 73;
    drawLineBuf(layer, grpBuf, sx0, sy0, sx1, sy1, 3.0, (xi, yi) => {
      const dx = (xi - (sx0 + (yi - sy0) * (sx1 - sx0) / (sy1 - sy0)));
      if (dx < -1.8 || dx > 1.8) return 2;
      if (dx > 0.4) return bayer[yi & 3][xi & 3] < 10 ? 2 : 1;
      return 1;
    }, 4);

    // Small collar of snowy foam tucked around the piercing shaft
    for (let y = 70; y <= 76; y++) {
      for (let x = 63; x <= 79; x++) {
        const u = (x - 71) / 7.5;
        const v = (y - 73) / 3.0;
        if (u * u + v * v <= 1.0) {
          layer[y * size + x] = (v > 0.65 || (u * u + v * v > 0.85)) ? 2 : 1;
          grpBuf[y * size + x] = 5;
        }
      }
    }

    // Floating crisp ink-outlined white foam bubbles rising joyfully upward
    for (let k = 0; k < 2; k++) {
      const bp = (t / 36 + k * 0.5) % 1;
      if (bp < 0.78) {
        const bx = cupCx + 18 + k * 9.5 + Math.sin(bp * Math.PI * 2 + k) * 3.0;
        const by = 50 - bp * 24.0;
        const br = bp < 0.45 ? 3.8 : 2.6;
        for (let oy = -5; oy <= 5; oy++) {
          for (let ox = -5; ox <= 5; ox++) {
            const d = Math.hypot(ox, oy);
            if (d <= br) {
              plotBuf(layer, grpBuf, bx + ox, by + oy, d > br - 1.25 ? 2 : 1, 9);
            }
          }
        }
      }
    }
  }

  function drawFrotherHandle(swirl) {
    // Angled retro red handheld electric frother descending from upper-left
    const vib = Math.sin(swirl * 2) * 0.55;
    const bx = 54.5 + vib, by = 52.5; // lower shaft collar
    const tx = 29.0 + vib, ty = 25.5; // top rounded cap

    function drawCapsulePart(x0, y0, x1, y1, r, shadeFn, g) {
      const minX = Math.floor(Math.min(x0, x1) - r - 2);
      const maxX = Math.ceil(Math.max(x0, x1) + r + 2);
      const minY = Math.floor(Math.min(y0, y1) - r - 2);
      const maxY = Math.ceil(Math.max(y0, y1) + r + 2);
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      const l2 = len * len;
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          if (x < 4 || x > 151 || y < 4 || y > 151) continue;
          const q = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
          const qx = x0 + dx * q, qy = y0 + dy * q;
          const d = Math.hypot(x - qx, y - qy);
          if (d <= r) {
            const side = ((x - qx) * -dy + (y - qy) * dx) / (len * r);
            layer[y * size + x] = shadeFn(x, y, q, side, d / r);
            grpBuf[y * size + x] = g;
          }
        }
      }
    }

    // Cream ferrule collar connecting shaft to red body
    drawCapsulePart(bx + 1, by + 1.2, bx - 5.2, by - 5.5, 7.6, (x, y, _q, s, dn) => {
      if (dn > 0.88 && s > 0.1) return 2;
      if (s > 0.48) return bayer[y & 3][x & 3] < 9 ? 2 : 1;
      if (s > 0.25) return bayer[y & 3][x & 3] < 3 ? 2 : 1;
      return 1;
    }, 6);

    // Main cherry-red enamel body (rich dark woodcut engraving + bold crisp white specular slash!)
    drawCapsulePart(bx - 5.8, by - 6.2, tx, ty, 12.2, (x, y, q, s) => {
      // Cross-hatched dark lacquer tone so it contrasts unmistakably with cream bands & white foam!
      const hatch = ((x + y) % 3 === 0) || ((x - y) % 4 === 0 && s > 0.15);
      // Crisp bright retro white racing highlight stripe running down top-left curve
      if (s < -0.34 && s > -0.66 && q > 0.08 && q < 0.90) return 1;
      if (s < -0.66) return ((x + y) % 5 === 0) ? 1 : 2;
      if (s > 0.45) return 2; // deep shadow side solid ink
      if (s > 0.08) return hatch ? 2 : (bayer[y & 3][x & 3] < 11 ? 2 : 1);
      return bayer[y & 3][x & 3] < 10.5 ? 2 : 1;
    }, 7);

    // Glossy cream racing band across handle waist
    drawCapsulePart(42.2 + vib, 39.2, 37.2 + vib, 34.0, 12.5, (x, y, q, s) => {
      if (q < 0.10 || q > 0.90) return 2; // crisp dark separation seams
      if (s > 0.58) return bayer[y & 3][x & 3] < 11 ? 2 : 1;
      if (s > 0.30) return bayer[y & 3][x & 3] < 4 ? 2 : 1;
      return 1;
    }, 6);

    // Retro crisp highlight dot near rounded top cap
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -2; ox <= 2; ox++) {
        if (ox * ox + oy * oy <= 4.0) plotBuf(layer, grpBuf, 25 + vib + ox, 22 + oy, 1, 7);
      }
    }

    // Small raised silver thumb power toggle button on upper side
    const btnX = 46.2 + vib, btnY = 35.6;
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -5; ox <= 5; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= 4.6) {
          const ink = d > 3.2 || (ox + oy > 1.8 && bayer[(Math.round(btnY) + oy) & 3][(Math.round(btnX) + ox) & 3] < 12);
          plotBuf(layer, grpBuf, btnX + ox, btnY + oy, ink ? 2 : 1, 4);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const swirl = t / 12 * Math.PI * 2;

    // Copy pre-baked static cup base & handle
    layer.set(staticLayer);
    grpBuf.set(staticGrp);

    // Dynamic interior milk/whisk, billowing foam, flying bubbles, and red retro handle
    drawCupInterior(t, swirl);
    drawFoam(t, swirl);
    drawFrotherHandle(swirl);

    // Crisp hand-engraved outer ink contour (2px around silhouette, 3px on lower shadow)
    addOutline(layer, grpBuf, (_x, y, g) => (g === 9 ? 2 : (y > 110 ? 2 : 2)));
    // Second bold ink pass on main subject lower-right shadow side (skip floating bubbles)
    const snap = new Uint8Array(layer);
    const gsnap = new Uint8Array(grpBuf);
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        const left = snap[i - 1], up = snap[i - size];
        if ((left && gsnap[i - 1] !== 9 && x > 48 && y > 36) || (up && gsnap[i - size] !== 9 && y > 118)) {
          layer[i] = 2;
        }
      }
    }

    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return retro_milk_frother_cup_mono;
},
function(){
const brass_ruler_triangle_mono = (() => {
  // 黄金色に輝く真鍮の三角定規　12fps・36コマ（木版画・1bitペン画）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function edgeDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inTri(px, py, a, b, c) {
    const d1 = (px - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (py - b[1]);
    const d2 = (px - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (py - c[1]);
    const d3 = (px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1]);
    const neg = d1 < 0 || d2 < 0 || d3 < 0;
    const pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }

  // Outer right-triangle brass drafting set square + inner cutout
  const A = [20, 20];
  const B = [20, 128];
  const C = [128, 128];
  const ia = [42, 62];
  const ib = [42, 107];
  const ic = [87, 107];

  const tx = 5.5, ty = 6.5;
  const A2 = [A[0] + tx, A[1] + ty];
  const B2 = [B[0] + tx, B[1] + ty];
  const C2 = [C[0] + tx, C[1] + ty];
  const ia2 = [ia[0] + tx * 0.72, ia[1] + ty * 0.72];
  const ib2 = [ib[0] + tx * 0.72, ib[1] + ty * 0.72];
  const ic2 = [ic[0] + tx * 0.72, ic[1] + ty * 0.72];

  // Pre-bake static geometry masks & engraved base
  // 0 transparent, 1 front brass face, 2 dark extruded side bevel, 3 inner wall bevel, 4 engraved mark (always ink), 5 outer outline
  const kind = new Uint8Array(size * size);
  const dOutArr = new Float32Array(size * size);
  const dInArr = new Float32Array(size * size);
  const baseDens = new Float32Array(size * size);
  const staticOut = new Uint8Array(size * size);

  for (let y = 14; y <= 142; y++) {
    for (let x = 14; x <= 142; x++) {
      const px = x + 0.5, py = y + 0.5;
      const idx = y * size + x;
      if (inTri(px, py, A, B, C) && !inTri(px, py, ia, ib, ic)) {
        kind[idx] = 1;
        const dO = Math.min(
          edgeDist(px, py, A[0], A[1], B[0], B[1]),
          edgeDist(px, py, B[0], B[1], C[0], C[1]),
          edgeDist(px, py, C[0], C[1], A[0], A[1])
        );
        const dI = Math.min(
          edgeDist(px, py, ia[0], ia[1], ib[0], ib[1]),
          edgeDist(px, py, ib[0], ib[1], ic[0], ic[1]),
          edgeDist(px, py, ic[0], ic[1], ia[0], ia[1])
        );
        dOutArr[idx] = dO;
        dInArr[idx] = dI;
        // Brushed horizontal brass grain + warm metallic gradient
        const brush = Math.sin(y * 0.95 + x * 0.08) * 1.1 + ((y % 4 === 0) ? 1.4 : 0);
        baseDens[idx] = 1.6 + ((x - 20) + (y - 20)) * 0.045 + brush;
      } else if (inTri(px, py, ia, ib, ic) && !inTri(px, py, ia2, ib2, ic2)) {
        kind[idx] = 3; // inner cutout thickness wall
        staticOut[idx] = ((x + y) % 2 === 0 || py < 85 || x > 50) ? 2 : 1;
      } else if (inTri(px, py, A2, B2, C2) && !inTri(px, py, ia2, ib2, ic2)) {
        kind[idx] = 2; // outer 3D extruded brass rim thickness
        const isBot = py > 128;
        staticOut[idx] = (isBot || ((x + y) % 2 === 0) || (x - y) % 3 === 0) ? 2 : 1;
      }
    }
  }

  // Carve crisp engraved millimeter ticks along bottom edge (B-C)
  function markInk(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 16 && xi <= 136 && yi >= 16 && yi <= 136) {
      kind[yi * size + xi] = 4;
      staticOut[yi * size + xi] = 2;
    }
  }
  for (let i = 0; i <= 20; i++) {
    const gx = 28 + i * 4.5;
    if (gx > 119) break;
    const major = i % 5 === 0;
    const mid = i % 5 === 2 || i % 5 === 3;
    const h = major ? 12 : mid ? 7 : 4.5;
    for (let k = 0; k < h; k++) {
      markInk(gx, 127 - k);
      if (major && k < 10) markInk(gx + 1, 127 - k);
    }
    // Tiny decorative tick notch dot above major marks
    if (major && i > 0) {
      markInk(gx, 112);
      markInk(gx + 1, 112);
    }
  }
  // Carve vertical ticks along left edge (A-B)
  for (let i = 0; i <= 18; i++) {
    const gy = 34 + i * 4.9;
    if (gy > 121) break;
    const major = i % 5 === 0;
    const len = major ? 11.5 : 5;
    for (let k = 0; k < len; k++) {
      markInk(21 + k, gy);
      if (major && k < 9) markInk(21 + k, gy + 1);
    }
  }
  // Delicate etched corner protractor arc & drafting dots
  for (let k = 0; k < 5; k++) {
    markInk(104 + k * 4.2, 118 - Math.abs(k - 2) * 1.1);
    markInk(104 + k * 4.2, 119 - Math.abs(k - 2) * 1.1);
  }
  // Small engraved maker rosette ring near top-left peak
  for (let a = 0; a < Math.PI * 2; a += 0.25) {
    markInk(33 + Math.cos(a) * 3.8, 52 + Math.sin(a) * 3.8);
  }
  markInk(33, 52);

  // Build crisp 2.5px hand-inked outer & inner-hole outline
  const shapeSnap = new Uint8Array(kind);
  for (let y = 12; y <= 144; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * size + x;
      if (shapeSnap[idx]) continue;
      let hit = false;
      for (let oy = -2; oy <= 2 && !hit; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy <= 5 && shapeSnap[(y + oy) * size + (x + ox)]) {
            hit = true;
            break;
          }
        }
      }
      if (hit) {
        kind[idx] = 5;
        staticOut[idx] = 2;
      }
    }
  }
  // Inner crisp hairline separating front brass face from dark bottom/right side bevel
  for (let y = 18; y <= 132; y++) {
    for (let x = 18; x <= 132; x++) {
      const idx = y * size + x;
      if (kind[idx] !== 1) continue;
      if (dOutArr[idx] < 1.8 && (y > 125 || x + y > 147 || x < 23)) {
        kind[idx] = 4;
        staticOut[idx] = 2;
      }
    }
  }

  function plotSpark(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi <= 151 && yi >= 4 && yi <= 151) out[yi * size + xi] = col;
  }

  function drawSparkle(cx, cy, r) {
    // Crisp black-haloed 1-bit diamond glint star
    for (let i = -r - 2; i <= r + 2; i++) {
      plotSpark(cx + i, cy, INK);
      plotSpark(cx, cy + i, INK);
      plotSpark(cx + i, cy - 1, INK);
      plotSpark(cx + i, cy + 1, INK);
      plotSpark(cx - 1, cy + i, INK);
      plotSpark(cx + 1, cy + i, INK);
    }
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        if (Math.abs(i) + Math.abs(j) <= 3) plotSpark(cx + i, cy + j, INK);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plotSpark(cx + i, cy, PAPER);
      plotSpark(cx, cy + i, PAPER);
    }
    plotSpark(cx, cy, PAPER);
    plotSpark(cx - 1, cy - 1, PAPER);
    plotSpark(cx + 1, cy + 1, PAPER);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const sheen = 20 + (t / 35) * 238;

    out.fill(0);
    for (let y = 12; y <= 144; y++) {
      const row = y * size;
      for (let x = 12; x <= 144; x++) {
        const idx = row + x;
        const k = kind[idx];
        if (!k) continue;
        if (k !== 1) {
          out[idx] = staticOut[idx] === 2 ? INK : PAPER;
          continue;
        }
        const dSheen = Math.abs((x + y * 0.92) - sheen);
        const dSheen2 = Math.abs((x + y * 0.92) - (sheen - 28));
        const dO = dOutArr[idx];
        const dI = dInArr[idx];
        let ink = false;

        if (dO < 3.6 && y < 124 && x < 122) {
          // Bright polished sunlit chamfer edge
          ink = dSheen > 24 && bayer[y & 3][x & 3] < 1.2;
        } else if (dI < 3.6) {
          // Inner hole chamfer catching opposite sheen
          ink = (y > 102 || x > 45 && y < 95) ? false : bayer[y & 3][x & 3] < 9.5;
        } else if (dSheen < 12 || dSheen2 < 4.5) {
          // Sweeping crisp pure-white metallic gleam!
          ink = false;
        } else {
          let dens = baseDens[idx];
          if (dSheen < 22) dens -= 3.8;
          // Subtle woodcut diagonal shadow hatching toward lower-right tip
          if (x + y > 180 && ((x - y) % 5 === 0)) dens += 2.6;
          ink = bayer[y & 3][x & 3] < dens;
        }
        out[idx] = ink ? INK : PAPER;
      }
    }

    // Crisp flashing sparkles when metallic sheen sweeps over peak, middle bevel, and tip
    if (t >= 3 && t <= 11) {
      drawSparkle(21, 21, (t >= 6 && t <= 8) ? 8 : 5);
    }
    if (t >= 15 && t <= 24) {
      drawSparkle(74, 74, (t >= 18 && t <= 21) ? 8 : 5);
    }
    if (t >= 26 && t <= 33) {
      drawSparkle(128, 128, (t >= 28 && t <= 30) ? 7 : 5);
    }

    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return brass_ruler_triangle_mono;
},
function(){
const wooden_magazine_rack_mono = (() => {
  // 帆布張りの木製マガジンラック　12fps・40コマ（木版画・1bitペン画）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const backBuf = new Uint8Array(size * size);
  const backGrp = new Uint8Array(size * size);
  const frontBuf = new Uint8Array(size * size);
  const frontGrp = new Uint8Array(size * size);
  const buf = new Uint8Array(size * size);
  const grp = new Uint8Array(size * size);

  function setPx(b, gb, x, y, val, g) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi > 150 || yi < 5 || yi > 150) return;
    const i = yi * size + xi;
    b[i] = val;
    gb[i] = g;
  }

  function capsule(b, gb, x0, y0, x1, y1, r, fn, g) {
    const minX = Math.floor(Math.min(x0, x1) - r - 2);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 2);
    const minY = Math.floor(Math.min(y0, y1) - r - 2);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 2);
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const l2 = len * len;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (x < 5 || x > 150 || y < 5 || y > 150) continue;
        const q = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const qx = x0 + dx * q, qy = y0 + dy * q;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) {
          const s = ((x - qx) * -dy + (y - qy) * dx) / (len * r);
          b[y * size + x] = fn(x, y, q, s, d / r);
          gb[y * size + x] = g;
        }
      }
    }
  }

  function disc(b, gb, cx, cy, r, fn, g) {
    const ri = Math.ceil(r) + 1;
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= r) {
          const xi = Math.round(cx + ox), yi = Math.round(cy + oy);
          if (xi < 5 || xi > 150 || yi < 5 || yi > 150) continue;
          b[yi * size + xi] = fn(xi, yi, ox / r, oy / r, d / r);
          gb[yi * size + xi] = g;
        }
      }
    }
  }

  function bakeLayers() {
    // 1. Rear wooden X-legs (dark cross-hatching so they sit behind books & canvas)
    const rearWood = (x, y, _q, s, dn) => {
      if (dn > 0.80) return 2;
      if (s < -0.35 && ((x + y) % 3 !== 0)) return 1;
      return ((x + y) % 2 === 0 || s > 0.25) ? 2 : 1;
    };
    capsule(backBuf, backGrp, 24, 54, 88, 134, 5.4, rearWood, 1);
    capsule(backBuf, backGrp, 90, 54, 26, 134, 5.4, rearWood, 1);
    // Back upper rail holding canvas rear edge
    capsule(backBuf, backGrp, 24, 52, 114, 52, 4.8, (x, y, _q, s, dn) => {
      if (dn > 0.78) return 2;
      if (s < -0.22) return 1;
      return bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
    }, 1);
    // Lower stabilizer cross dowel
    capsule(backBuf, backGrp, 38, 113, 124, 113, 4.5, rearWood, 1);

    // 2. Back canvas sling wall peeking behind books
    for (let y = 55; y <= 98; y++) {
      const p = (y - 55) / 43;
      for (let x = 35; x <= 115; x++) {
        const fold = Math.sin((x - 35) * 0.22);
        const ink = p < 0.25 ? true : (bayer[y & 3][x & 3] < (fold > 0.1 ? 8.5 : 11.5));
        backBuf[y * size + x] = ink ? 2 : 1;
        backGrp[y * size + x] = 2;
      }
    }

    // 3. Front walnut/oak X-frame legs, top rail, brass rivet, turned finials
    const woodLeg = (x, y, _q, s, dn) => {
      if (dn > 0.80) return 2;
      const grain = Math.sin(y * 0.42 + x * 0.12) * 0.12;
      if (s < -0.36 + grain) return 1; // sunlit crisp top edge bevel
      if (s > 0.42) return 2; // shadow side
      if (s > 0.05) return (bayer[y & 3][x & 3] < 10.5 || ((x + y) % 5 === 0)) ? 2 : 1;
      return bayer[y & 3][x & 3] < 4.5 ? 2 : 1;
    };
    capsule(frontBuf, frontGrp, 127, 134, 40, 76, 5.5, woodLeg, 7);
    capsule(frontBuf, frontGrp, 40, 134, 127, 76, 5.5, woodLeg, 7);
    // Horizontal front wooden suspension rail
    capsule(frontBuf, frontGrp, 34, 76, 132, 76, 5.2, (x, y, _q, s, dn) => {
      if (dn > 0.80) return 2;
      if (s < -0.25) return 1;
      if (s > 0.40) return 2;
      return ((x + Math.round(Math.sin(y * 0.8) * 2)) % 4 === 0) ? 2 : 1;
    }, 7);

    // Brass pivot rivet at front X intersection
    disc(frontBuf, frontGrp, 83, 105, 5.4, (_x, _y, u, v, d) => {
      if (d > 0.72) return 2;
      if (u < -0.05 && v < -0.05) return 1;
      return bayer[_y & 3][_x & 3] < 6 ? 2 : 1;
    }, 8);

    // Turned wooden knob finials at rail ends
    const finial = (x, y, u, v, d) => {
      if (d > 0.78) return 2;
      if (u + v < -0.25) return 1;
      if (u + v > 0.55) return 2;
      return bayer[y & 3][x & 3] < 6.5 ? 2 : 1;
    };
    disc(frontBuf, frontGrp, 33, 76, 6.2, finial, 7);
    disc(frontBuf, frontGrp, 133, 76, 6.2, finial, 7);

    // Flat grounded leg foot caps
    for (let x = 35; x <= 46; x++) { setPx(frontBuf, frontGrp, x, 136, 2, 7); setPx(frontBuf, frontGrp, x, 137, 2, 7); }
    for (let x = 121; x <= 132; x++) { setPx(frontBuf, frontGrp, x, 136, 2, 7); setPx(frontBuf, frontGrp, x, 137, 2, 7); }
  }

  bakeLayers();

  function drawBook(cx, cy, hw, hh, ang, fn, g) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.hypot(hw, hh) + 3;
    const minY = Math.max(5, Math.floor(cy - pad));
    const maxY = Math.min(150, Math.ceil(cy + pad));
    const minX = Math.max(5, Math.floor(cx - pad));
    const maxX = Math.min(150, Math.ceil(cx + pad));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (Math.abs(lx) <= hw && Math.abs(ly) <= hh) {
          const u = (lx + hw) / (hw * 2);
          const v = (ly + hh) / (hh * 2);
          const idx = y * size + x;
          // Crisp dark 2px border edge separating overlapping books
          const onRim = Math.abs(lx) > hw - 2.0 || Math.abs(ly) > hh - 2.0;
          buf[idx] = onRim ? 2 : fn(x, y, u, v);
          grp[idx] = g;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const ph = t / 40 * Math.PI * 2;
    const sway1 = Math.sin(ph) * 0.045;
    const sway2 = Math.sin(ph + 1.1) * 0.055;
    const sway3 = Math.sin(ph + 2.2) * 0.04;
    const breath = Math.sin(ph * 2) * 1.0;

    buf.set(backBuf);
    grp.set(backGrp);

    // Back-right mustard storybook (airy bright halftone cover + sun emblem!)
    drawBook(96, 50 + breath * 0.4, 20, 31, -0.04 + sway1, (x, y, u, v) => {
      if (u > 0.87) return (v * 20 % 2 < 0.7) ? 2 : 1; // page edges
      if (u < 0.12) return 2; // dark spine
      if (v > 0.14 && v < 0.25 && u > 0.20 && u < 0.78) return 1; // crisp white title strip
      if (Math.hypot(u - 0.49, v - 0.46) < 0.15) return 1; // bright sun emblem
      if (Math.hypot(u - 0.49, v - 0.46) < 0.19) return 2;
      return bayer[y & 3][x & 3] < (u < 0.48 ? 3.5 : 5.5) ? 2 : 1;
    }, 3);

    // Mid-left teal botanical book (distinct fine horizontal engraved shade + crescent emblem!)
    drawBook(60, 53 - breath * 0.3, 20.5, 30.5, -0.10 + sway2, (x, y, u, v) => {
      if (u > 0.87) return (v * 20 % 2 < 0.7) ? 2 : 1;
      if (u < 0.11) return 2;
      const dx = u - 0.48, dy = v - 0.33;
      if (Math.hypot(dx, dy) < 0.14 && Math.hypot(dx + 0.07, dy - 0.04) > 0.11) return 1; // crescent
      if (v > 0.50 && v < 0.55 && u > 0.24 && u < 0.74) return 1;
      return ((y % 2 === 0) || bayer[y & 3][x & 3] < (u < 0.45 ? 5.0 : 9.0)) ? 2 : 1;
    }, 4);

    // Front coral-red leaning storybook (rich cross-hatched cover + crisp white plaque!)
    drawBook(79, 63 + breath * 0.5, 21.5, 28, 0.06 + sway3, (x, y, u, v) => {
      if (u > 0.87) return (v * 18 % 2 < 0.7) ? 2 : 1;
      if (u < 0.12) return 2;
      if (u > 0.19 && u < 0.79 && v > 0.15 && v < 0.35) {
        if (v > 0.23 && v < 0.28 && u > 0.27 && u < 0.71) return 2; // title line bar
        return 1; // bright white label plaque
      }
      if (Math.hypot(u - 0.49, v - 0.50) < 0.11) return 1;
      return (((x + y) % 3 === 0) || ((x - y) % 4 === 0 && u > 0.42)) ? 2 : 1;
    }, 5);

    // Front cream canvas sling pocket with woven texture, drooping folds & running stitch hem!
    for (let x = 40; x <= 125; x++) {
      const fx = (x - 40) / 85;
      const topY = 79 + Math.sin(fx * Math.PI) * 3.0;
      const botY = 114 + Math.sin(fx * Math.PI) * (11.5 + breath);
      for (let y = Math.round(topY); y <= Math.round(botY); y++) {
        const fy = (y - topY) / Math.max(1, botY - topY);
        const drape = Math.sin(fx * Math.PI * 3 + 0.5) * 1.4;
        const idx = y * size + x;
        let val = 1;
        if (y <= topY + 2 || y >= botY - 2.2) {
          val = 2; // crisp top/bottom hem borders
        } else if (Math.abs(y - (topY + 6.5)) < 1.0 && (x % 6 < 4)) {
          val = 2; // hand-sewn dashed running stitch!
        } else if (fy > 0.84) {
          val = bayer[y & 3][x & 3] < 10.5 ? 2 : 1; // deep pocket droop shade
        } else {
          // Subtle warm woven canvas stipple
          const weave = ((x + y) & 1) === 0 ? 0.8 : -0.6;
          const dens = 1.0 + fy * 3.2 - drape + weave;
          val = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
        buf[idx] = val;
        grp[idx] = 6;
      }
    }
    // Cute woven dark fabric tag on right canvas pocket edge
    for (let y = 87; y <= 96; y++) {
      for (let x = 110; x <= 118; x++) {
        const onDot = (x >= 113 && x <= 115 && y >= 90 && y <= 92);
        buf[y * size + x] = onDot ? 1 : 2;
        grp[y * size + x] = 6;
      }
    }

    // Composite front wooden X-legs over canvas sling
    for (let i = 0; i < frontBuf.length; i++) {
      if (frontBuf[i]) {
        buf[i] = frontBuf[i];
        grp[i] = frontGrp[i];
      }
    }

    // Outer 2px ink contour
    const snap = new Uint8Array(buf);
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - size] || snap[i + size] ||
            (y > 90 && (snap[i - size - 1] || snap[i - size + 1]))) {
          buf[i] = 2;
          grp[i] = 255;
        }
      }
    }

    // Tiny ink-outlined white dust mote drifting peacefully near upper-right books
    if (t % 20 < 15) {
      const mx = Math.round(118 + Math.sin(ph) * 5.0);
      const my = Math.round(33 + Math.cos(ph * 2) * 4.5);
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          const d = Math.abs(ox) + Math.abs(oy);
          if (d <= 2) buf[(my + oy) * size + (mx + ox)] = d === 0 ? 1 : 2;
        }
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return wooden_magazine_rack_mono;
},
function(){
const glass_crookes_radiometer_mono = (() => {
  // 光で回るガラスのラジオメーター　12fps・32コマ（木版画・1bitペン画）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78, cy = 62, R = 42.5;
  const baseBuf = new Uint8Array(size * size);
  const buf = new Uint8Array(size * size);

  function plot(b, x, y, val) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi <= 151 && yi >= 4 && yi <= 151) b[yi * size + xi] = val;
  }

  function lineB(b, x0, y0, x1, y1, val, thick = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const q = s / steps;
      const px = x0 + dx * q, py = y0 + dy * q;
      if (thick <= 1) plot(b, px, py, val);
      else {
        plot(b, px, py, val);
        plot(b, px + 1, py, val);
        plot(b, px, py + 1, val);
      }
    }
  }

  function fillPoly(b, pts, val) {
    let minY = size, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      if (y < 4 || y > 151) continue;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b2) => a - b2);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(4, Math.ceil(xs[k]));
        const x1 = Math.min(151, Math.floor(xs[k + 1]));
        for (let x = x0; x <= x1; x++) b[y * size + x] = val;
      }
    }
  }

  function bakeBase() {
    // 1. Flared molded glass pedestal foot
    for (let y = 126; y <= 141; y++) {
      for (let x = 44; x <= 112; x++) {
        const u = (x - cx) / 31.0;
        const v = (y - 133.2) / 7.2;
        if (u * u + v * v <= 1.0) {
          let ink = false;
          if (v > 0.35) ink = bayer[y & 3][x & 3] < 13 || v > 0.70;
          else if (u < -0.25 && u > -0.68) ink = false;
          else if (u > 0.40) ink = (y % 2 === 0) || bayer[y & 3][x & 3] < 11;
          else ink = bayer[y & 3][x & 3] < 5.5;
          baseBuf[y * size + x] = ink ? 2 : 1;
        }
      }
    }
    for (let y = 101; y <= 130; y++) {
      const p = (y - 101) / 29;
      const hw = 13.5 + p * p * 17.5;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        let ink = false;
        if (u < -0.58 && u > -0.82) ink = false; // vertical sunlit glass highlight
        else if (u > 0.50) ink = ((x + y) % 2 === 0) || bayer[y & 3][x & 3] < 11;
        else if (y === 105 || y === 106 || y === 114 || y === 115) ink = u > -0.25;
        else ink = bayer[y & 3][x & 3] < (u < -0.2 ? 2.5 : 6.0);
        baseBuf[y * size + x] = ink ? 2 : 1;
      }
    }
    // Delicate glass neck ring collar
    for (let y = 97; y <= 106; y++) {
      for (let x = cx - 17; x <= cx + 17; x++) {
        const u = (x - cx) / 16.5;
        const v = (y - 101.5) / 4.2;
        if (u * u + v * v <= 1.0) {
          baseBuf[y * size + x] = (v > 0.25 && u > -0.5) ? 2 : 1;
        }
      }
    }

    // 2. Crown glass tip knob atop bulb
    for (let y = 14; y <= 24; y++) {
      for (let x = cx - 8; x <= cx + 8; x++) {
        const u = (x - cx) / 6.5;
        const v = (y - 19.2) / 4.8;
        if (u * u + v * v <= 1.0) {
          baseBuf[y * size + x] = (v > 0.35 && u > 0.0) ? 2 : 1;
        }
      }
    }

    // 3. Large spherical glass bulb backdrop (clean transparent paper-white center, delicate rim shading!)
    for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) {
      for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
        const u = (x - cx) / R;
        const v = (y - cy) / R;
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          let ink = false;
          if (d > 0.945) ink = true; // crisp inner rim wall
          else if (d > 0.80 && (u > 0.15 || v > 0.30)) {
            ink = bayer[y & 3][x & 3] < (d - 0.80) * 52;
          } else if (d > 0.88 && u < 0.0 && v < 0.0) {
            ink = false;
          } else if (u > 0.35 && v > 0.25 && d > 0.66) {
            ink = bayer[y & 3][x & 3] < 3.5;
          }
          baseBuf[y * size + x] = ink ? 2 : 1;
        }
      }
    }

    // Inner tapered glass mounting tube rising from base collar into bulb center
    for (let y = 80; y <= 100; y++) {
      const p = (y - 80) / 20;
      const hw = 3.6 + p * 4.8;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const ink = Math.abs(u) > 0.78 || (u > 0.22 && bayer[y & 3][x & 3] < 9.5);
        baseBuf[y * size + x] = ink ? 2 : 1;
      }
    }

    // Crisp outer 2px ink contour around static glass bulb & base
    const snap = new Uint8Array(baseBuf);
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - size] || snap[i + size] ||
            snap[i - size - 1] || snap[i - size + 1] || snap[i + size - 1] || snap[i + size + 1]) {
          baseBuf[i] = 2;
        }
      }
    }
  }

  bakeBase();

  function drawVane(v) {
    const armX = cx + v.ca * 26.5;
    const armY = 63.5 + v.sa * 6.5;
    // Thin metal cross-arm spoke
    lineB(buf, cx, 61.0, armX, armY, 2, 1);

    const isWhite = v.ca >= 0;
    const wHalf = Math.max(2.6, Math.abs(v.sa) * 9.8);
    const tilt = v.ca * 3.0;
    const pts = [
      [armX, armY - 11.8],
      [armX + wHalf, armY - tilt],
      [armX, armY + 11.8],
      [armX - wHalf, armY + tilt]
    ];

    fillPoly(buf, pts, isWhite ? 1 : 2);
    // Razor-sharp vane rim outline so both dark and white vanes read cleanly
    for (let i = 0; i < 4; i++) {
      const a = pts[i], b2 = pts[(i + 1) % 4];
      lineB(buf, a[0], a[1], b2[0], b2[1], 2, 1);
    }
    if (!isWhite && Math.abs(v.sa) > 0.35) {
      // Subtle crisp highlight crease edge along sunlit black vane corner
      lineB(buf, pts[0][0] + 1, pts[0][1] + 2, pts[3][0] + 1, pts[3][1], 1, 0);
    }
    if (isWhite && Math.abs(v.sa) > 0.45) {
      // Tiny diagonal sheen line on bright white vane
      lineB(buf, armX - wHalf * 0.4, armY - 3.0, armX + wHalf * 0.2, armY - 5.5, 2, 0);
    }
  }

  function sparkle(px, py, r) {
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(buf, px + i, py, 2);
      plot(buf, px, py + i, 2);
      plot(buf, px + i, py - 1, 2);
      plot(buf, px + i, py + 1, 2);
      plot(buf, px - 1, py + i, 2);
      plot(buf, px + 1, py + i, 2);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(buf, px + i, py + j, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(buf, px + i, py, 1);
      plot(buf, px, py + i, 1);
    }
    plot(buf, px, py, 1);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 32 + 32) % 32;
    const spin = t / 32 * Math.PI * 2 + 0.52;
    buf.set(baseBuf);

    // Z-sorted 4 rotating diamond vanes
    const items = [];
    for (let i = 0; i < 4; i++) {
      const ang = spin + i * Math.PI * 0.5;
      items.push({ ca: Math.cos(ang), sa: Math.sin(ang) });
    }
    const backV = items.filter(v => v.sa < 0).sort((a, b2) => a.sa - b2.sa);
    const frontV = items.filter(v => v.sa >= 0).sort((a, b2) => a.sa - b2.sa);

    for (const v of backV) drawVane(v);

    // Central upright needle spindle & glass pivot cap bearing
    lineB(buf, cx, 49, cx, 84, 2, 1);
    lineB(buf, cx - 1, 56, cx - 1, 78, 1, 0);
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        const d = Math.hypot(ox / 4.0, oy / 4.8);
        if (d <= 1.0) plot(buf, cx + ox, 52.5 + oy, (d > 0.72 || ox > 1) ? 2 : 1);
      }
    }

    for (const v of frontV) drawVane(v);

    // Sweeping crisp white specular glass reflection arcs framed lightly over bulb
    for (let a = Math.PI * 0.96; a <= Math.PI * 1.40; a += 0.03) {
      const gx = cx + Math.cos(a) * 32.0;
      const gy = cy + Math.sin(a) * 32.0;
      plot(buf, gx - 2, gy - 2, 2);
      plot(buf, gx + 4, gy + 3, 2);
      for (let k = -1; k <= 3; k++) {
        plot(buf, gx + k, gy + Math.round(k * 0.6), 1);
      }
    }
    // Lower-right subtle sunlit refraction bounce crescent
    for (let a = Math.PI * 0.14; a <= Math.PI * 0.34; a += 0.04) {
      const gx = cx + Math.cos(a) * 34.0;
      const gy = cy + Math.sin(a) * 34.0;
      plot(buf, gx, gy, 1);
      plot(buf, gx - 1, gy - 1, 1);
    }

    // Twinkling sunlight diamond sparkles outside dome
    const sr1 = (t % 16 < 10) ? ((t % 16 >= 3 && t % 16 <= 6) ? 7 : 5) : 3;
    sparkle(29, 24, sr1);
    if ((t + 8) % 16 < 8) sparkle(124, 37, 5);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return glass_crookes_radiometer_mono;
},
function(){
const compact_label_scanner_mono = (() => {
  // 赤い光を放つ卓上バーコード台　12fps・40コマ（木版画・1bitペン画）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const staticBuf = new Uint8Array(size * size);
  const buf = new Uint8Array(size * size);

  function plot(b, x, y, val) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi <= 151 && yi >= 4 && yi <= 151) b[yi * size + xi] = val;
  }

  function capsule(b, x0, y0, x1, y1, r, fn) {
    const minX = Math.floor(Math.min(x0, x1) - r - 2);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 2);
    const minY = Math.floor(Math.min(y0, y1) - r - 2);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 2);
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const l2 = len * len;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (x < 4 || x > 151 || y < 4 || y > 151) continue;
        const q = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const qx = x0 + dx * q, qy = y0 + dy * q;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) {
          const s = ((x - qx) * -dy + (y - qy) * dx) / (len * r);
          b[y * size + x] = fn(x, y, q, s, d / r);
        }
      }
    }
  }

  function rrect(b, x, y, w, h, r, fn) {
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.5, w * 0.5 - r), hh = Math.max(0.5, h * 0.5 - r);
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        if (i < 4 || i > 151 || j < 4 || j > 151) continue;
        const dx = Math.max(Math.abs(i + 0.5 - cx) - hw, 0);
        const dy = Math.max(Math.abs(j + 0.5 - cy) - hh, 0);
        if (Math.hypot(dx, dy) <= r) {
          b[j * size + i] = fn(i, j, (i - x) / w, (j - y) / h);
        }
      }
    }
  }

  function bakeStatic() {
    // 1. Rear curving dark power cable to lower-left
    for (let i = 0; i <= 36; i++) {
      const p = i / 36;
      const px = 42 - p * 23;
      const py = 114 + Math.sin(p * Math.PI * 1.1) * 9.5 + p * 6.5;
      for (let oy = -4; oy <= 4; oy++) {
        for (let ox = -4; ox <= 4; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= 4.0) plot(staticBuf, px + ox, py + oy, (oy < -1.0 && d < 2.8) ? 1 : 2);
        }
      }
    }

    // 2. Wide rounded dark slate pedestal base plate
    for (let y = 109; y <= 135; y++) {
      for (let x = 22; x <= 96; x++) {
        const u = (x - 58) / 34.0;
        const v = (y - 123.5) / 11.4;
        if (u * u + v * v <= 1.0) {
          staticBuf[y * size + x] = (v > 0.4 && ((x + y) & 1) === 0) ? 2 : 2;
        }
      }
    }
    for (let y = 106; y <= 130; y++) {
      for (let x = 23; x <= 95; x++) {
        const u = (x - 58) / 33.4;
        const v = (y - 118.2) / 10.6;
        if (u * u + v * v <= 1.0) {
          let ink = true;
          if (u < -0.18 && v < -0.10 && u * u + v * v > 0.58) ink = false; // crisp white top bevel glint
          else if (v < 0.05) ink = bayer[y & 3][x & 3] < 10.5;
          else ink = ((x + y) % 2 === 0) || bayer[y & 3][x & 3] < 13.5;
          staticBuf[y * size + x] = ink ? 2 : 1;
        }
      }
    }

    // Metallic mounting collar ring on base top
    for (let y = 109; y <= 119; y++) {
      for (let x = 42; x <= 68; x++) {
        const u = (x - 55) / 12.0;
        const v = (y - 114.0) / 4.8;
        if (u * u + v * v <= 1.0) {
          staticBuf[y * size + x] = (v < 0.0 && u < 0.5) ? 1 : 2;
        }
      }
    }

    // 3. Sleek brushed metal hinge neck rising upward
    capsule(staticBuf, 54, 112, 48, 76, 8.8, (x, y, _q, s, dn) => {
      if (dn > 0.84) return 2;
      if (s < -0.22 && s > -0.68) return 1; // crisp cylinder specular band
      if (s > 0.25) return 2;
      return (y % 2 === 0) ? 2 : 1;
    });
    // Neck pivot joint housing
    for (let y = 73; y <= 88; y++) {
      for (let x = 40; x <= 59; x++) {
        const u = (x - 49) / 8.2;
        const v = (y - 80.5) / 6.0;
        if (u * u + v * v <= 1.0) {
          staticBuf[y * size + x] = (u < -0.15 && v < 0.1) ? 1 : 2;
        }
      }
    }

    // 4. Compact tilted ivory-white desktop barcode scanner body!
    rrect(staticBuf, 28, 33, 53, 58, 15, (x, y, u, v) => {
      if (v > 0.78 || u > 0.82) return bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
      if (v < 0.18 && u < 0.72) return 1; // bright crisp top shell
      if (u < 0.22) return 1;
      return bayer[y & 3][x & 3] < (1.2 + v * 2.2) ? 2 : 1;
    });
    // Top angled visor brow overhang
    rrect(staticBuf, 39, 30, 49, 22, 9, (x, y, _u, v) => {
      if (v > 0.78) return 2;
      return v < 0.45 ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1);
    });
    // Crisp side vent slots on white housing
    for (const vy of [62, 69, 76]) {
      for (let x = 35; x <= 48; x++) {
        staticBuf[vy * size + x] = 2;
        staticBuf[(vy + 1) * size + x] = 2;
      }
    }

    // 5. Recessed dark slate front face bezel facing viewer-right
    for (let y = 41; y <= 87; y++) {
      const p = (y - 41) / 46;
      const xL = 63 - p * 8.0;
      const xR = 88.5 - p * 5.2;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const u = (x - xL) / (xR - xL);
        let ink = true;
        if (y === 41 || y === 87 || (u < 0.12 && y % 2 === 0)) ink = false;
        staticBuf[y * size + x] = ink ? 2 : 1;
      }
    }

    // Bold crisp 2.5px hand-inked outline around static scanner
    const snap = new Uint8Array(staticBuf);
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - size] || snap[i + size] ||
            snap[i - size - 1] || snap[i - size + 1] || snap[i + size - 1] || snap[i + size + 1]) {
          staticBuf[i] = 2;
        }
      }
    }
    // Second shadow-side reinforcement
    const snap2 = new Uint8Array(staticBuf);
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
        const i = y * size + x;
        if (snap2[i]) continue;
        if ((y > 90 && snap2[i - size]) || (x > 60 && snap2[i - 1])) {
          staticBuf[i] = 2;
        }
      }
    }
  }

  bakeStatic();

  function spark(cx, cy, r) {
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(buf, cx + i, cy, 2);
      plot(buf, cx, cy + i, 2);
      plot(buf, cx + i, cy - 1, 2);
      plot(buf, cx + i, cy + 1, 2);
      plot(buf, cx - 1, cy + i, 2);
      plot(buf, cx + 1, cy + i, 2);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(buf, cx + i, cy + j, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(buf, cx + i, cy, 1);
      plot(buf, cx, cy + i, 1);
    }
    plot(buf, cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const isScan = t >= 0 && t <= 20;
    const isBeep = t >= 21 && t <= 30;
    const scanSweep = Math.sin(t / 20 * Math.PI * 2) * 8.0;

    buf.set(staticBuf);

    // Status LED bar on top brow (solid bright white when active, stippled dark when standby)
    for (let x = 55; x <= 76; x++) {
      for (let y = 34; y <= 38; y++) {
        const edge = (x === 55 || x === 76 || y === 34 || y === 38);
        if (edge) buf[y * size + x] = 2;
        else if (isBeep) buf[y * size + x] = 1;
        else if (isScan) buf[y * size + x] = (x > 58 && x < 73) ? 1 : 2;
        else buf[y * size + x] = ((x + y) & 1) === 0 ? 1 : 2;
      }
    }

    // Recessed scan optics lens panel inside dark front face
    const barY = isScan ? 69.0 + scanSweep * 0.35 : 69.0;
    for (let y = 57; y <= 80; y++) {
      const p = (y - 57) / 23;
      const xL = 67 - p * 3.0;
      const xR = 83.2 - p * 2.2;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const nearBar = Math.abs(y - barY) <= 1.8;
        if (isBeep) {
          buf[y * size + x] = Math.abs(y - 69) <= 2.4 ? 1 : (bayer[y & 3][x & 3] < 9 ? 2 : 1);
        } else if (isScan) {
          buf[y * size + x] = nearBar ? 1 : 2;
        } else {
          buf[y * size + x] = (Math.abs(y - 69) <= 1.0 && x % 2 === 0) ? 1 : 2;
        }
      }
    }

    // Dynamic laser beam OR emerald beep chime burst OR standby ticks!
    if (isScan) {
      const ext = Math.min(1, t / 4) * (t > 17 ? (21 - t) / 4 : 1);
      const len = Math.round(28 + ext * 26); // reaches up to ~x=138!
      const byMid = 70.0 + scanSweep * 0.45;
      // Crisp 1-bit laser light ribbon: sharp ink casing around bright pure-white beam core!
      for (let dx = 1; dx <= len; dx++) {
        const px = 83 + dx;
        const p = dx / len;
        const ly = Math.round(byMid + p * 5.0);
        plot(buf, px, ly - 2, 2);
        plot(buf, px, ly - 1, 1);
        plot(buf, px, ly, 1);
        plot(buf, px, ly + 1, 1);
        plot(buf, px, ly + 2, 2);
      }
      // Clean vertical scan bracket ticks at laser endpoint
      const tx = 83 + len;
      const ty = Math.round(byMid + 5.0);
      for (let dy = -13; dy <= 13; dy++) {
        if (Math.abs(dy) <= 9 || Math.abs(dy) === 13) {
          plot(buf, tx - 1, ty + dy, 2);
          plot(buf, tx, ty + dy, 1);
          plot(buf, tx + 1, ty + dy, 2);
        }
      }
      if (t % 6 < 4) spark(tx, ty, 6);
    } else if (isBeep) {
      const bp = (t - 21) / 9;
      spark(66, 25, bp < 0.45 ? 8 : 5);
      // Concentric radiating chime pulse arcs
      for (let a = -0.9; a <= 0.45; a += 0.14) {
        const r1 = 22 + bp * 26;
        const px1 = 74 + Math.cos(a) * r1;
        const py1 = 46 + Math.sin(a) * r1;
        plot(buf, px1, py1, 1);
        plot(buf, px1 + 1, py1, 2);
        plot(buf, px1, py1 + 1, 2);
        plot(buf, px1 - 1, py1, 2);
        if (bp > 0.25) {
          const r2 = 14 + bp * 19;
          const px2 = 74 + Math.cos(a) * r2;
          const py2 = 46 + Math.sin(a) * r2;
          plot(buf, px2, py2, 1);
          plot(buf, px2, py2 + 1, 2);
        }
      }
      const gxEnd = Math.round(92 + (1 - bp) * 34);
      for (let px = 85; px <= gxEnd; px += 3) {
        plot(buf, px, 70, 2);
        plot(buf, px, 71, 1);
        plot(buf, px, 72, 2);
      }
      spark(gxEnd, 71, 6);
    } else {
      const p = (t - 31) / 8;
      for (let dx = 4; dx <= Math.round(18 + p * 20); dx += 6) {
        plot(buf, 83 + dx, 70, 2);
        plot(buf, 83 + dx + 1, 70, 1);
        plot(buf, 83 + dx + 2, 70, 2);
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return compact_label_scanner_mono;
},
function(){
const vintage_park_lamp_green_mono = (() => {
  // 深緑のクラシカルな公園街灯　12fps・36コマ（木版画・1bitペン画）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const staticBuf = new Uint8Array(size * size);
  const buf = new Uint8Array(size * size);

  function plot(b, x, y, val) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi <= 151 && yi >= 4 && yi <= 151) b[yi * size + xi] = val;
  }

  function disc(b, cx, cy, r, fn) {
    const ri = Math.ceil(r) + 1;
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= r) {
          plot(b, cx + ox, cy + oy, fn(Math.round(cx + ox), Math.round(cy + oy), ox / r, oy / r, d / r));
        }
      }
    }
  }

  function lineB(b, x0, y0, x1, y1, val, thick = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const q = s / steps;
      const px = x0 + dx * q, py = y0 + dy * q;
      if (thick <= 1) plot(b, px, py, val);
      else {
        plot(b, px, py, val);
        plot(b, px + 1, py, val);
        plot(b, px, py + 1, val);
      }
    }
  }

  function fillPoly(b, pts, fn) {
    let minY = size, maxY = 0, minX = size, maxX = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      if (y < 4 || y > 151) continue;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b2) => a - b2);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(4, Math.ceil(xs[k]));
        const x1 = Math.min(151, Math.floor(xs[k + 1]));
        for (let x = x0; x <= x1; x++) {
          b[y * size + x] = fn(x, y, (x - minX) / w, (y - minY) / h);
        }
      }
    }
  }

  const pxPost = 49;

  function bakeStatic() {
    // 1. Ornate fluted Victorian cast-iron pedestal base (rich dark engraving with sharp left highlight rib)
    for (let y = 110; y <= 137; y++) {
      const p = (y - 110) / 27;
      let hw = 7.2 + p * p * 11.4;
      if (y <= 112 || (y >= 119 && y <= 121) || y >= 132) hw += 2.6;
      for (let x = Math.floor(pxPost - hw); x <= Math.ceil(pxPost + hw); x++) {
        const u = (x - pxPost) / hw;
        let val = 2;
        if (y === 111 || y === 120) val = u < 0.05 ? 1 : 2; // turned ring highlights
        else if (u > -0.78 && u < -0.50) val = 1; // sunlit fluted highlight rib
        else if (u > -0.35 && u < -0.18 && (y & 1) === 0) val = 1;
        else if (u < 0.12 && bayer[y & 3][x & 3] < 4.5) val = 1;
        staticBuf[y * size + x] = val;
      }
    }
    // Bright brass collar ring across pedestal neck
    for (let x = Math.floor(pxPost - 9.5); x <= Math.ceil(pxPost + 9.5); x++) {
      staticBuf[110 * size + x] = 1;
      staticBuf[111 * size + x] = 1;
      staticBuf[109 * size + x] = 2;
      staticBuf[112 * size + x] = 2;
    }

    // 2. Slender deep forest-green wrought-iron vertical post
    for (let y = 52; y <= 108; y++) {
      const hw = y > 93 ? 4.8 : 3.9;
      for (let x = Math.floor(pxPost - hw); x <= Math.ceil(pxPost + hw); x++) {
        const u = (x - pxPost) / hw;
        let val = 2;
        if (u > -0.72 && u < -0.32) val = 1; // crisp vertical enamel specular streak
        else if (u < 0.15 && y % 3 === 0) val = 1;
        staticBuf[y * size + x] = val;
      }
    }
    // Turned collar rings along vertical shaft
    for (const ry of [66, 94]) {
      for (let x = pxPost - 6; x <= pxPost + 6; x++) {
        staticBuf[ry * size + x] = 1;
        staticBuf[(ry + 1) * size + x] = 2;
      }
    }

    // 3. Graceful shepherd's crook arched S-curve arm sweeping right toward lantern
    const steps = 64;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const p0x = pxPost, p0y = 53.0;
      const c1x = pxPost, c1y = 14.0;
      const c2x = 101.0, c2y = 12.0;
      const p3x = 100.0, p3y = 40.0;
      const m = 1 - u;
      const ax = m * m * m * p0x + 3 * m * m * u * c1x + 3 * m * u * u * c2x + u * u * u * p3x;
      const ay = m * m * m * p0y + 3 * m * m * u * c1y + 3 * m * u * u * c2y + u * u * u * p3y;
      disc(staticBuf, ax, ay, u < 0.85 ? 3.8 : 2.9, (_x, _y, _ox, oy, d) => {
        if (d > 0.78) return 2;
        return oy < -0.25 ? 1 : 2;
      });
    }

    // Decorative wrought-iron scroll filigree bracket nestled inside the crook arch
    for (let s = 0; s <= 48; s++) {
      const u = s / 48;
      const bx = pxPost + 3.2 + Math.sin(u * Math.PI * 0.95) * 31.5;
      const by = 63.0 - u * 35.8 + Math.sin(u * Math.PI * 2) * 4.8;
      disc(staticBuf, bx, by, 1.9, (_x, _y, _ox, oy) => oy < -0.25 ? 1 : 2);
    }

    // Tiny brass finial ball crowning the top crook arch
    disc(staticBuf, 73.0, 21.0, 4.2, (x, y, ox, oy, d) => {
      if (d > 0.72) return 2;
      if (ox + oy < -0.15) return 1;
      return bayer[y & 3][x & 3] < 8 ? 2 : 1;
    });

    // Warm golden light reflection catching right edge of post
    for (let y = 56; y <= 96; y++) {
      const dist = Math.abs(y - 76);
      if (dist < 22) {
        staticBuf[y * size + pxPost + 4] = dist < 11 ? 1 : ((y & 1) === 0 ? 1 : 2);
      }
    }

    // Crisp outer 2px ink contour around static post & crook
    const snap = new Uint8Array(staticBuf);
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - size] || snap[i + size] ||
            snap[i - size - 1] || snap[i - size + 1] || snap[i + size - 1] || snap[i + size + 1]) {
          staticBuf[i] = 2;
        }
      }
    }
  }

  bakeStatic();

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const flicker = Math.sin(ph * 3) * 0.5 + Math.cos(ph * 5) * 0.5;
    const sway = Math.sin(ph) * 2.0;

    buf.set(staticBuf);

    // Swinging hanging chain link & hexagonal lantern
    const lx = 100.0 + sway;
    const lyTop = 41.0;
    lineB(buf, 100.0, 39.5, lx, lyTop + 5.5, 2, 2);
    plot(buf, lx, lyTop + 3.0, 1);

    // Stepped pointed hexagonal dark cast-iron roof hood
    fillPoly(buf, [
      [lx, lyTop + 4.5],
      [lx + 21.0, lyTop + 19.5],
      [lx - 21.0, lyTop + 19.5]
    ], (x, y, u, v) => {
      if (v > 0.88) return 2;
      if (u > 0.16 && u < 0.34) return 1; // crisp sunlit roof facet edge
      if (u < 0.50 && ((x + y) % 3 === 0)) return 1;
      return 2;
    });
    // Crisp brim overhang lip
    lineB(buf, lx - 23.0, lyTop + 20.0, lx + 23.0, lyTop + 20.0, 1, 2);
    lineB(buf, lx - 23.0, lyTop + 22.0, lx + 23.0, lyTop + 22.0, 2, 2);
    // Roof tip brass finial
    disc(buf, lx, lyTop + 4.5, 3.2, (_x, _y, ox, oy, d) => (d > 0.68 || ox + oy > 0.3) ? 2 : 1);

    // Glowing hexagonal glass lantern panes (bright luminous paper-white interior with subtle stipple corners!)
    fillPoly(buf, [
      [lx - 18.0, lyTop + 23.0],
      [lx + 18.0, lyTop + 23.0],
      [lx + 12.5, lyTop + 50.0],
      [lx - 12.5, lyTop + 50.0]
    ], (x, y, u, v) => {
      const dx = (u - 0.5) * 2;
      const dy = (v - 0.44) * 2;
      const d = Math.hypot(dx * 0.9, dy * 1.1) - flicker * 0.12;
      if (d > 0.92) return bayer[y & 3][x & 3] < 8 ? 2 : 1;
      if (d > 0.68) return bayer[y & 3][x & 3] < 3.2 ? 2 : 1;
      return 1; // pure bright glowing lantern core!
    });

    // Flickering inner gas mantle flame core silhouette ring
    const fy = lyTop + 34.5 - Math.max(0, flicker) * 1.8;
    const fr = 5.2 + flicker * 0.8;
    for (let oy = -8; oy <= 6; oy++) {
      for (let ox = -6; ox <= 6; ox++) {
        const taper = oy < 0 ? 1 - (-oy) * 0.11 : 1;
        const d = Math.hypot(ox / Math.max(0.8, fr * taper), oy / (fr * 1.15));
        if (d > 0.82 && d <= 1.05) plot(buf, lx + ox, fy + oy, 2);
        else if (d <= 0.82) plot(buf, lx + ox, fy + oy, 1);
      }
    }

    // Thin cast-iron hexagonal mullions framing 3 visible glass faces
    lineB(buf, lx - 18.0, lyTop + 23.0, lx - 12.5, lyTop + 50.0, 2, 2);
    lineB(buf, lx + 18.0, lyTop + 23.0, lx + 12.5, lyTop + 50.0, 2, 2);
    lineB(buf, lx - 6.6, lyTop + 23.0, lx - 4.4, lyTop + 50.0, 2, 1);
    lineB(buf, lx + 6.6, lyTop + 23.0, lx + 4.4, lyTop + 50.0, 2, 1);

    // Tapered lower iron saucer & dangling drop finial
    lineB(buf, lx - 14.5, lyTop + 50.5, lx + 14.5, lyTop + 50.5, 1, 1);
    lineB(buf, lx - 14.5, lyTop + 51.5, lx + 14.5, lyTop + 51.5, 2, 2);
    fillPoly(buf, [
      [lx - 12.5, lyTop + 53.0],
      [lx + 12.5, lyTop + 53.0],
      [lx, lyTop + 62.0]
    ], (_x, _y, u) => (u > 0.16 && u < 0.34) ? 1 : 2);
    disc(buf, lx, lyTop + 63.0, 2.8, (_x, _y, ox, oy, d) => (d > 0.65 || ox + oy > 0.3) ? 2 : 1);

    // Pulsing crisp ink-haloed golden light halo flecks orbiting gently around lantern
    const haloR = 28.0 + flicker * 3.0;
    const lcy = lyTop + 31.0;
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2 + ph * 0.35;
      const rx = Math.round(lx + Math.cos(a) * haloR);
      const ry = Math.round(lcy + Math.sin(a) * (haloR * 0.90));
      if (rx < 6 || rx > 149 || ry < 6 || ry > 149) continue;
      if (((k + Math.floor(t / 4)) & 1) === 0) {
        const big = k % 4 === 0;
        const r = big ? 3 : 2;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            const md = Math.abs(ox) + Math.abs(oy);
            if (md <= r) {
              plot(buf, rx + ox, ry + oy, md <= (big ? 1 : 0) ? 1 : 2);
            }
          }
        }
      }
      if (k % 2 === 0 && flicker > -0.25) {
        const r2 = haloR - 7.5;
        const tx = Math.round(lx + Math.cos(a) * r2);
        const ty = Math.round(lcy + Math.sin(a) * (r2 * 0.90));
        if (buf[ty * size + tx] === 0) {
          plot(buf, tx - 1, ty, 2);
          plot(buf, tx + 1, ty, 2);
          plot(buf, tx, ty - 1, 2);
          plot(buf, tx, ty + 1, 2);
          plot(buf, tx, ty, 1);
        }
      }
    }

    // Crisp outer outline on dynamic lantern hood/saucer
    const snap = new Uint8Array(buf);
    for (let y = Math.max(4, Math.floor(lyTop)); y <= Math.min(150, Math.ceil(lyTop + 68)); y++) {
      for (let x = Math.max(4, Math.floor(lx - 26)); x <= Math.min(150, Math.ceil(lx + 26)); x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - size] || snap[i + size]) {
          buf[i] = 2;
        }
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return vintage_park_lamp_green_mono;
},
function(){
const cherry_blossom_canal_mono = (() => {
  // 桜並木と花筏が流れる春の川　12fps・48コマ（木版画・丸角カード構図）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Rounded-square vignette card (130x130 centered -> 13px transparent margin, 83.3% occupancy)
  const cardMask = new Uint8Array(size * size);
  const cardBorder = new Uint8Array(size * size);
  function inCard(x, y) {
    const dx = Math.max(0, Math.abs(x - 77.5) - 47.0);
    const dy = Math.max(0, Math.abs(y - 77.5) - 47.0);
    return dx * dx + dy * dy <= 16.5 * 16.5;
  }
  for (let y = 12; y <= 144; y++) {
    for (let x = 12; x <= 144; x++) {
      if (inCard(x, y)) cardMask[y * size + x] = 1;
    }
  }
  for (let y = 12; y <= 144; y++) {
    for (let x = 12; x <= 144; x++) {
      if (!cardMask[y * size + x]) continue;
      const i = y * size + x;
      if (!cardMask[i - 1] || !cardMask[i + 1] || !cardMask[i - size] || !cardMask[i + size] ||
          !cardMask[i - 2] || !cardMask[i + 2] || !cardMask[i - size * 2] || !cardMask[i + size * 2]) {
        cardBorder[i] = 1; // crisp 2px ink outer frame
      } else if (!cardMask[i - 4] || !cardMask[i + 4] || !cardMask[i - size * 4] || !cardMask[i + size * 4]) {
        cardBorder[i] = 2; // subtle white mat inner bevel line
      }
    }
  }

  // Pre-bake static sky, misty hills, perspective stone masonry embankments, and gnarled trunks
  const staticBuf = new Uint8Array(size * size);
  const buf = new Uint8Array(size * size);

  function cPlot(b, x, y, val) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 12 && xi <= 143 && yi >= 12 && yi <= 143 && cardMask[yi * size + xi]) {
      b[yi * size + xi] = val;
    }
  }

  function cDisc(b, cx, cy, r, fn) {
    const ri = Math.ceil(r) + 1;
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= r) {
          const xi = Math.round(cx + ox), yi = Math.round(cy + oy);
          if (xi >= 12 && xi <= 143 && yi >= 12 && yi <= 143 && cardMask[yi * size + xi]) {
            b[yi * size + xi] = fn(xi, yi, ox / r, oy / r, d / r);
          }
        }
      }
    }
  }

  function bakeStatic() {
    // 1. Airy sunlit spring sky with woodblock horizontal tint lines near top
    for (let y = 13; y <= 76; y++) {
      for (let x = 13; x <= 142; x++) {
        const i = y * size + x;
        if (!cardMask[i]) continue;
        let val = 1;
        if (y < 29) val = (y % 3 === 0 && bayer[y & 3][x & 3] < 9) ? 2 : 1;
        else if (y < 43) val = (y % 4 === 0 && bayer[y & 3][x & 3] < 5) ? 2 : 1;
        // Soft sunlit spring cloud pillow above distant hills
        const inCloud = (Math.hypot((x - 73) / 16, (y - 50) / 5.5) < 1) ||
                        (Math.hypot((x - 84) / 12, (y - 52) / 4.8) < 1);
        if (inCloud) val = 1;
        staticBuf[i] = val;
      }
    }

    // Distant misty sakura horizon ridge
    for (let x = 42; x <= 114; x++) {
      const h = 66.5 - Math.sin((x - 42) * 0.10) * 5.2 - Math.cos(x * 0.18) * 2.2;
      for (let y = Math.round(h); y <= 75; y++) {
        const val = y < h + 1.5 ? 2 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
        cPlot(staticBuf, x, y, val);
      }
    }

    // 2. Perspective stone canal embankments (left & right) with ashlar masonry & moss tufts
    for (let y = 70; y <= 142; y++) {
      const p = (y - 70) / 72;
      const edgeL = Math.round(69 - p * 48);
      const edgeR = Math.round(87 + p * 48);

      for (let x = 13; x <= edgeL; x++) {
        if (!cardMask[y * size + x]) continue;
        const isTop = y <= 75 || (x <= edgeL - 5 && y <= 79);
        const course = Math.floor((y - 70) / 10);
        const mortar = ((y - 70) % 10 === 0) || (((x + course * 8) % 15 === 0) && y > 75);
        let val = 1;
        if (isTop) {
          val = bayer[y & 3][x & 3] < 7 ? 2 : 1; // grassy mossy top edge
        } else if (mortar || x === edgeL || x === edgeL - 1) {
          val = 2; // crisp stone course joints & waterline rim
        } else if (x > edgeL - 4) {
          val = 1; // bright stone lip catch-light
        } else {
          val = bayer[y & 3][x & 3] < ((course & 1) ? 10.5 : 8.0) ? 2 : 1;
        }
        staticBuf[y * size + x] = val;
      }

      for (let x = edgeR; x <= 142; x++) {
        if (!cardMask[y * size + x]) continue;
        const isTop = y <= 75 || (x >= edgeR + 5 && y <= 79);
        const course = Math.floor((y - 70) / 10);
        const mortar = ((y - 70) % 10 === 0) || (((x + course * 8) % 15 === 0) && y > 75);
        let val = 1;
        if (isTop) {
          val = bayer[y & 3][x & 3] < 7.5 ? 2 : 1;
        } else if (mortar || x === edgeR || x === edgeR + 1) {
          val = 2;
        } else if (x < edgeR + 4) {
          val = 1;
        } else {
          val = bayer[y & 3][x & 3] < ((course & 1) ? 9.0 : 12.0) ? 2 : 1;
        }
        staticBuf[y * size + x] = val;
      }
    }

    // Scattered white fallen petals resting on dark stone embankment ledges
    for (let i = 0; i < 8; i++) {
      const lx = 21 + i * 4.4, ly = 79 + (i % 3) * 13;
      cPlot(staticBuf, lx, ly, 1); cPlot(staticBuf, lx + 1, ly, 1);
      const rx = 135 - i * 4.2, ry = 82 + (i % 3) * 12;
      cPlot(staticBuf, rx, ry, 1); cPlot(staticBuf, rx + 1, ry, 1);
    }

    // 3. Gnarled dark cherry tree trunks & arching boughs on both banks
    for (let s = 0; s <= 56; s++) {
      const p = s / 56;
      const lx = 20 + p * 13 + Math.sin(p * 4) * 2.6;
      const ly = 98 - p * 57;
      cDisc(staticBuf, lx, ly, 5.8 - p * 2.6, (_x, _y, ox) => (ox > -0.65 && ox < -0.35) ? 1 : 2);
      const rx = 136 - p * 13 - Math.sin(p * 4) * 2.6;
      cDisc(staticBuf, rx, ly, 5.8 - p * 2.6, (_x, _y, ox) => (ox > 0.35 && ox < 0.65) ? 1 : 2);
    }
  }

  bakeStatic();

  const leftPuffs = [
    [28, 39, 20.0], [47, 31, 19.0], [65, 27, 13.5], [24, 58, 17.5],
    [39, 54, 16.5], [56, 43, 14.8], [28, 74, 12.0], [47, 65, 10.5]
  ];
  const rightPuffs = [
    [128, 37, 20.5], [108, 29, 18.8], [91, 25, 13.0], [130, 56, 18.2],
    [115, 52, 16.2], [97, 43, 14.2], [126, 72, 11.5], [106, 63, 10.0]
  ];

  function drawCanopy(list, dir, sway) {
    // Deep ink underside base silhouette puffs for classic ukiyo-e blossom depth
    for (const [px, py, r] of list) {
      cDisc(buf, px + sway * 0.4 * dir, py + 3.2, r, (x, y, _ox, oy, d) => {
        if (d > 0.88) return 2;
        return (oy > 0.28 || bayer[y & 3][x & 3] < 10.5) ? 2 : 1;
      });
    }
    // Luminous snowy sakura blossom puffs with delicate stippled lower shadow crescent
    for (const [px, py, r] of list) {
      cDisc(buf, px + sway * 0.65 * dir, py, r * 0.88, (x, y, ox, oy, d) => {
        if (d > 0.90) return oy > 0.05 ? 2 : 1;
        if (oy > 0.42) return bayer[y & 3][x & 3] < 7.0 ? 2 : 1;
        if (oy > 0.15 && ((x + y * 2) % 7 === 0)) return 2;
        if (ox * dir > 0.55 && oy > 0) return bayer[y & 3][x & 3] < 3.5 ? 2 : 1;
        return 1; // snowy bright sunlit sakura!
      });
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 2.4;

    buf.set(staticBuf);

    // 1. Reflective spring canal water in perspective (darker near banks, lighter sunlit center)
    for (let y = 70; y <= 142; y++) {
      const p = (y - 70) / 72;
      const xL = Math.round(69 - p * 48) + 1;
      const xR = Math.round(87 + p * 48) - 1;
      const halfSpan = Math.max(1, (xR - xL) * 0.5);
      for (let x = xL; x <= xR; x++) {
        if (!cardMask[y * size + x]) continue;
        const u = Math.abs((x - 78) / halfSpan);
        const rip = Math.sin(y * 0.48 - ph * 2 + Math.sin(x * 0.16) * 1.4);
        let val = 1;
        if (u > 0.68) {
          val = (y % 2 === 0 || rip < 0.2) ? 2 : 1; // dark tree-reflected bank water
        } else if (u < 0.26) {
          val = (y % 4 === 0 && rip < -0.25) ? 2 : 1; // bright central sky reflection corridor!
        } else {
          val = (y % 3 === 0 || (rip < -0.35 && bayer[y & 3][x & 3] < 10)) ? 2 : 1;
        }
        buf[y * size + x] = val;
      }
    }

    // 2. Flowing white hanaikada (cherry petal flower rafts) gliding downstream in crisp relief!
    for (let i = 0; i < 16; i++) {
      const q = (t / 48 + i * 0.0625) % 1;
      const ry = 73 + q * 66;
      const spread = 8 + q * 35;
      const side = ((i * 7) % 11) / 5 - 1;
      const rx = 78 + side * spread * 0.72 + Math.sin(q * Math.PI * 2 + i) * 4.5;
      const rSz = 2.4 + q * 5.2;
      if (inCard(rx, ry)) {
        // Dark crisp drop rim underneath raft so white petals POP off sunlit water!
        cDisc(buf, rx, ry + 1.0, rSz * 0.85, () => 2);
        cDisc(buf, rx, ry, rSz * 0.78, () => 1);
        if (q > 0.35) {
          cDisc(buf, rx + rSz * 0.65, ry + 0.5, rSz * 0.5, () => 2);
          cDisc(buf, rx + rSz * 0.65, ry - 0.2, rSz * 0.42, () => 1);
        }
      }
    }

    // 3. Lush full-bloom cherry blossom canopies framing both banks
    drawCanopy(leftPuffs, 1, sway);
    drawCanopy(rightPuffs, -1, sway);

    // 4. Delicate weeping sakura trailing tendrils swaying gently over the canal
    for (let i = 0; i < 6; i++) {
      const bx = 28 + i * 6.8;
      const len = 21 + (i % 3) * 8;
      for (let s = 0; s <= len; s++) {
        const sw = Math.sin(ph - bx * 0.11) * (s / len) * 4.4;
        const val = (s % 4 === 0) ? 2 : 1;
        cPlot(buf, bx + sw, 56 + s, val);
        cPlot(buf, bx + sw + 1, 56 + s, (s % 3 === 0) ? 1 : 2);
      }
      const rx = 128 - i * 6.8;
      const rlen = 19 + ((i + 1) % 3) * 8;
      for (let s = 0; s <= rlen; s++) {
        const sw = Math.sin(ph - rx * 0.11) * (s / rlen) * 4.4;
        const val = (s % 4 === 0) ? 2 : 1;
        cPlot(buf, rx + sw, 54 + s, val);
        cPlot(buf, rx + sw + 1, 54 + s, (s % 3 === 0) ? 1 : 2);
      }
    }

    // 5. Falling cherry blossom petals drifting diagonally across open center sky!
    for (let i = 0; i < 10; i++) {
      const q = (t / 48 + i / 10) % 1;
      const fx = Math.round(52 + ((i * 23) % 52) + Math.sin(q * Math.PI * 2 + i) * 7.2 + q * 8);
      const fy = Math.round(24 + q * 92);
      if (fy > 26 && fy < 118 && inCard(fx, fy)) {
        cPlot(buf, fx - 1, fy, 2);
        cPlot(buf, fx + 2, fy, 2);
        cPlot(buf, fx, fy - 1, 2);
        cPlot(buf, fx + 1, fy + 1, 2);
        cPlot(buf, fx, fy, 1);
        cPlot(buf, fx + 1, fy, 1);
      }
    }

    // 6. Crisp rounded-square vignette card frame border
    for (let i = 0; i < cardBorder.length; i++) {
      if (cardBorder[i] === 1) buf[i] = 2;
      else if (cardBorder[i] === 2) buf[i] = 1;
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return cherry_blossom_canal_mono;
},
function(){
const hex_basalt_spring_pad_mono = (() => {
  // 湯気が昇る石囲いの露天岩盤　12fps・40コマ（木版画・1bitペン画）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78, cy = 94;
  const backBuf = new Uint8Array(size * size);
  const frontBuf = new Uint8Array(size * size);
  const buf = new Uint8Array(size * size);

  function plot(b, x, y, val) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi <= 151 && yi >= 4 && yi <= 151) b[yi * size + xi] = val;
  }

  function rockEllipse(b, rx, ry, sx, sy) {
    const x0 = Math.floor(rx - sx - 2), x1 = Math.ceil(rx + sx + 2);
    const y0 = Math.floor(ry - sy - 2), y1 = Math.ceil(ry + sy + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x < 4 || x > 151 || y < 4 || y > 151) continue;
        const u = (x - rx) / sx;
        const v = (y - ry) / sy;
        const fac = Math.sin((u + v) * 2.8) * 0.08;
        const d = Math.hypot(u, v) + fac * 0.3;
        if (d <= 1.0) {
          // Chiseled basalt facet lighting from upper-left
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
          const lit = -0.44 * u - 0.56 * v + 0.68 * nz;
          let val = 1;
          if (d > 0.87) {
            val = 2; // thick engraved rock border separating every boulder cleanly!
          } else if (lit > 0.68) {
            val = 1; // sunlit smooth basalt top facet
          } else if (lit > 0.36) {
            val = bayer[y & 3][x & 3] < 3.6 ? 2 : 1;
          } else if (lit > 0.05) {
            val = (bayer[y & 3][x & 3] < 8.2 || ((x + y) % 6 === 0)) ? 2 : 1;
          } else {
            val = (((x + y) % 2 === 0) || bayer[y & 3][x & 3] < 11.5) ? 2 : 1; // textured rock shadow crag
          }
          b[y * size + x] = val;
        }
      }
    }
  }

  function mossTuft(b, mx, my, sx, sy) {
    for (let y = Math.floor(my - sy - 1); y <= Math.ceil(my + sy + 1); y++) {
      for (let x = Math.floor(mx - sx - 1); x <= Math.ceil(mx + sx + 1); x++) {
        const u = (x - mx) / sx, v = (y - my) / sy;
        if (u * u + v * v <= 1.0) {
          const val = (v > 0.45 || u * u + v * v > 0.80) ? 2 : (bayer[y & 3][x & 3] < 5.5 ? 2 : 1);
          plot(b, x, y, val);
        }
      }
    }
  }

  const backRocks = [
    [48, 68, 13.5, 11.4],
    [66, 59, 14.8, 11.8],
    [88, 59, 15.6, 12.2],
    [108, 68, 14.0, 11.4],
    [33, 81, 14.0, 12.2],
    [122, 81, 14.4, 12.6]
  ];
  const frontRocks = [
    [30, 99, 15.2, 12.2],
    [124, 99, 15.6, 12.2],
    [46, 115, 16.2, 12.6],
    [109, 115, 16.0, 12.2],
    [68, 124, 15.6, 11.4],
    [90, 124, 16.0, 11.4]
  ];

  function bakeStatic() {
    // 1. Sturdy dark basalt ground rim base beneath boulder ring
    for (let y = 66; y <= 140; y++) {
      for (let x = 18; x <= 138; x++) {
        const u = (x - cx) / 56.0;
        const v = (y - 104.0) / 36.0;
        if (u * u + v * v <= 1.0) {
          backBuf[y * size + x] = 2;
        }
      }
    }
    // 2. Back natural boulders + moss cushions
    for (const [rx, ry, sx, sy] of backRocks) rockEllipse(backBuf, rx, ry, sx, sy);
    mossTuft(backBuf, 57, 61, 7.2, 4.0);
    mossTuft(backBuf, 98, 64, 6.4, 3.6);

    // 3. Front chunky boulders + wet waterline inner rim + mossy pebble
    for (const [rx, ry, sx, sy] of frontRocks) rockEllipse(frontBuf, rx, ry, sx, sy);
    mossTuft(frontBuf, 118, 108, 5.8, 3.2);
    rockEllipse(frontBuf, 56, 120, 5.2, 4.8);
  }

  bakeStatic();

  function steamCloud(sx, sy, sr) {
    const blobs = [[sx, sy, sr]];
    if (sr > 6.0) {
      blobs.push([sx + sr * 0.48, sy + 1.5, sr * 0.62]);
      blobs.push([sx - sr * 0.45, sy + 1.9, sr * 0.56]);
    }
    // Draw outer ink contour first
    for (const [bx, by, br] of blobs) {
      const ri = Math.ceil(br + 2);
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          if (Math.hypot(ox, oy) <= br + 1.7) {
            plot(buf, bx + ox, by + oy, 2);
          }
        }
      }
    }
    // Fill luminous paper-white cloud interior with airy stippled underside crescent
    for (const [bx, by, br] of blobs) {
      const ri = Math.ceil(br);
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= br - 0.15) {
            const yi = Math.round(by + oy), xi = Math.round(bx + ox);
            const ink = oy > br * 0.42 && bayer[yi & 3][xi & 3] < 6.0;
            plot(buf, xi, yi, ink ? 2 : 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const ph = t / 40 * Math.PI * 2;

    buf.set(backBuf);

    // Hot spring mineral water pool with curved woodcut wave tone
    for (let y = 63; y <= 125; y++) {
      for (let x = 32; x <= 124; x++) {
        const u = (x - cx) / 45.0;
        const v = (y - cy) / 30.0;
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          const wave = Math.sin(d * 14 - ph * 2);
          let val = 1;
          if (d > 0.87) val = 2; // dark wet stone rim shadow
          else if (d > 0.72) val = (y % 2 === 0 || wave < 0.2) ? 2 : 1;
          else if (wave > 0.56) val = 1;
          else val = (y % 3 === 0 || bayer[y & 3][x & 3] < 6.0) ? 2 : 1;
          buf[y * size + x] = val;
        }
      }
    }

    // Expanding crisp white concentric hot-spring ripple rings
    for (let k = 0; k < 2; k++) {
      const rp = (t / 40 + k * 0.5) % 1;
      const rx = 8.5 + rp * 28.0;
      const ry = 5.5 + rp * 18.5;
      for (let i = 0; i < 40; i++) {
        if (i % 5 === 0) continue;
        const a = i / 40 * Math.PI * 2;
        const px = cx + Math.cos(a) * rx;
        const py = cy + Math.sin(a) * ry;
        plot(buf, px, py, 1);
        plot(buf, px, py + 1, 1);
      }
    }
    // Crisp specular dancing water glints
    const gx1 = cx - 15 + Math.sin(ph) * 3.2;
    plot(buf, gx1, cy - 6, 1); plot(buf, gx1 + 1, cy - 6, 1); plot(buf, gx1 + 2, cy - 6, 1);
    const gx2 = cx + 17 - Math.cos(ph) * 2.6;
    plot(buf, gx2, cy + 5, 1); plot(buf, gx2 + 1, cy + 5, 1);

    // Composite front natural basalt boulders over pool rim
    for (let i = 0; i < frontBuf.length; i++) {
      if (frontBuf[i]) buf[i] = frontBuf[i];
    }

    // 4 billowing curling white steam clouds rising lazily upward!
    for (let k = 0; k < 4; k++) {
      const sp = (t / 40 + k * 0.25) % 1;
      const sx = cx + (k % 2 === 0 ? -20 : 16) + Math.sin(sp * Math.PI * 2 + k * 1.9) * 8.2 + (k - 1.5) * 3.2;
      const sy = 79 - sp * 48.0;
      const sr = sp < 0.25 ? 4.4 + sp * 17.5 : sp < 0.72 ? 8.8 + (sp - 0.25) * 4.6 : Math.max(2.6, 11.0 - (sp - 0.72) * 26);
      if (sr >= 2.6) steamCloud(sx, sy, sr);
    }

    // Crisp outer 2px ink contour around silhouette
    const snap = new Uint8Array(buf);
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - size] || snap[i + size] ||
            (y > 95 && (snap[i - size - 1] || snap[i - size + 1]))) {
          buf[i] = 2;
        }
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return hex_basalt_spring_pad_mono;
},
function(){
const canvas_bucket_hat_sage_mono = (() => {
  // 柔らかなセージ色のバケットハット　12fps・36コマ（木版画・1bitペン画）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78;
  const buf = new Uint8Array(size * size);

  function plot(x, y, val) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi <= 151 && yi >= 4 && yi <= 151) buf[yi * size + xi] = val;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const bounce = Math.sin(ph) * 3.0;
    buf.fill(0);

    // 1. Slouched dark underside interior peeking beneath front brim curve
    for (let y = 84; y <= 122; y++) {
      for (let x = 22; x <= 134; x++) {
        const u = (x - cx) / 57.0;
        const v = (y - (98.0 + bounce)) / 19.2;
        const brimWave = Math.sin(ph + u * 2.5) * 3.5 * (0.4 + Math.abs(u) * 0.6);
        if (u * u + (v - brimWave * 0.08) * (v - brimWave * 0.08) <= 0.96 && y >= 97 + bounce + brimWave * 0.6) {
          const dens = Math.abs(u) > 0.65 ? 11.5 : 14.5;
          const val = (((x + y) % 2 === 0) || bayer[y & 3][x & 3] < dens) ? 2 : 1;
          buf[y * size + x] = val;
        }
      }
    }

    // 2. Wide floppy downward-sloping quilted canvas brim waving gently in the breeze!
    for (let y = 65; y <= 119; y++) {
      for (let x = 16; x <= 140; x++) {
        const u = (x - cx) / 60.0;
        const wave = Math.sin(ph + u * 2.8) * 4.2 * Math.min(1, Math.abs(u) * 1.35 + 0.15);
        const yOff = y - (88.5 + bounce + wave);
        const ryOuter = 24.4 + Math.abs(u) * 3.2;
        const rNorm = Math.hypot(u, yOff / ryOuter);
        if (rNorm <= 1.0 && (rNorm > 0.48 || yOff > 4.8)) {
          const stitchRing = Math.abs(rNorm - 0.66) < 0.025 || Math.abs(rNorm - 0.80) < 0.025 || Math.abs(rNorm - 0.93) < 0.025;
          let val = 1;
          if (rNorm > 0.965 && yOff > 0) val = 2;
          else if (stitchRing && ((x + y) % 6 < 4)) val = 2; // crisp quilted canvas stitch rings!
          else {
            const weave = ((x + y) & 1) === 0 ? 1.1 : -0.9;
            const fold = Math.sin(u * 6.5) * 2.2;
            const dens = 2.0 + u * 3.6 + (yOff / ryOuter) * 3.0 - fold + weave;
            val = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          buf[y * size + x] = val;
        }
      }
    }

    // 3. Soft sloped bucket-hat crown rising cleanly above brim
    for (let y = 39; y <= 94; y++) {
      const p = (y - (41 + bounce)) / 52.0;
      if (p < 0 || p > 1.02) continue;
      const hw = 31.6 + p * 9.8 + Math.sin(p * Math.PI) * 2.0;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const baseY = 85.0 + bounce + Math.sqrt(Math.max(0, 1 - u * u)) * 8.4;
        if (y > baseY) continue;
        const crownDrop = (1 - Math.sqrt(Math.max(0, 1 - u * u * 0.65))) * 6.5;
        if (y < 41.5 + bounce + crownDrop) continue;

        let val = 1;
        if (Math.abs(y - (baseY - 1.5)) < 1.2 && (x % 6 < 4)) {
          val = 2; // stitched seam where crown joins brim
        } else if (y > baseY - 2.6 && Math.abs(y - (baseY - 1.5)) >= 1.2) {
          val = 2; // crisp crease
        } else if (Math.abs(x - 75) <= 0.6 && (Math.round(y - bounce) % 5 < 3)) {
          val = 2; // vertical front-left canvas panel stitch seam
        } else {
          const weave = ((x + y) & 1) === 0 ? 1.0 : -0.8;
          const creaseFold = Math.sin(u * 4.5 + 0.6) * 2.0;
          const dens = 2.0 + u * 4.5 + p * 1.8 - creaseFold + weave;
          val = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
        buf[y * size + x] = val;
      }
    }

    // 4. Gently dimpled flat-top oval crown cap with top double-stitch rim
    for (let y = 32; y <= 57; y++) {
      for (let x = 45; x <= 111; x++) {
        const u = (x - cx) / 31.8;
        const v = (y - (42.5 + bounce)) / 9.2;
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          let val = 1;
          if (d > 0.92) val = 2;
          else if (d > 0.80 && ((x + y) % 5 < 3)) val = 2; // top rim double stitching
          else if (d < 0.45) val = bayer[y & 3][x & 3] < (u < 0 ? 3.2 : 5.2) ? 2 : 1; // cozy crown dimple
          else if (u + v > 0.40) val = bayer[y & 3][x & 3] < 4.5 ? 2 : 1;
          buf[y * size + x] = val;
        }
      }
    }

    // 5. Two side ventilation eyelets (dark ink rings with white top catch-light!)
    for (const [ex, ey] of [[50, 66.5 + bounce], [60, 69.2 + bounce]]) {
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= 2.6) plot(ex + ox, ey + oy, (oy < -1.0 && ox < 0.5) ? 1 : 2);
        }
      }
    }

    // 6. Small cream woven linen brand tab sewn neatly on right side band
    for (let y = 73; y <= 84; y++) {
      for (let x = 95; x <= 107; x++) {
        const yy = Math.round(y + bounce);
        const border = (x === 95 || x === 107 || y === 73 || y === 84);
        const emblem = (y === 78 && x >= 98 && x <= 104);
        plot(x, yy, (border || emblem) ? 2 : 1);
      }
    }

    // 7. Outer crisp 2.5px ink contour around hat silhouette
    const snap = new Uint8Array(buf);
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - size] || snap[i + size] ||
            snap[i - size - 1] || snap[i - size + 1] || snap[i + size - 1] || snap[i + size + 1]) {
          buf[i] = 2;
        }
      }
    }

    // 8. Soft drifting breeze swish dashes floating beside brim & crown
    for (let i = 0; i < 4; i++) {
      const bp = (t / 36 + i * 0.08) % 1;
      if (bp < 0.65) {
        const bx = Math.round(121 - bp * 13 + Math.sin(bp * 8) * 3.0 + i * 3.2);
        const by = Math.round(48 + i * 1.4 + bp * 8.5);
        plot(bx - 1, by, 2); plot(bx + 1, by, 2);
        plot(bx, by - 1, 2); plot(bx, by + 1, 2);
        plot(bx, by, 1);
      }
    }
    if (t < 22) {
      const bp = t / 22;
      const lx = Math.round(22 + bp * 9);
      const ly = Math.round(52 - Math.sin(bp * Math.PI) * 6.5);
      plot(lx - 1, ly, 2); plot(lx + 1, ly, 2);
      plot(lx, ly - 1, 2); plot(lx, ly + 1, 2);
      plot(lx, ly, 1);
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return canvas_bucket_hat_sage_mono;
},
function(){
const hot_ginger_lemon_mug_mono = (() => {
  // 蜂蜜レモン浮かぶ温かい生姜湯　12fps・36コマ（木版画・1bitペン画）
  const size = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(size, size);
  const out = new Uint32Array(frameImg.data.buffer);
  const INK = 0xff1a1010;   // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 71;
  const staticBuf = new Uint8Array(size * size);
  const buf = new Uint8Array(size * size);

  function plot(b, x, y, val) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi <= 151 && yi >= 4 && yi <= 151) b[yi * size + xi] = val;
  }

  function bakeStatic() {
    // 1. Thick curved sunny-yellow glazed ceramic mug handle on the right
    for (let a = -Math.PI * 0.48; a <= Math.PI * 0.50; a += 0.025) {
      const hx = cx + 34.5 + Math.cos(a) * 18.0;
      const hy = 99.0 + Math.sin(a) * 19.2;
      const r = 6.4;
      for (let oy = -7; oy <= 7; oy++) {
        for (let ox = -7; ox <= 7; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= r) {
            const xi = Math.round(hx + ox), yi = Math.round(hy + oy);
            let val = 1;
            if (d > r - 1.5) val = 2;
            else if (Math.sin(a) > 0.25 && oy > 0.5) val = ((xi + yi) % 2 === 0 || bayer[yi & 3][xi & 3] < 11) ? 2 : 1;
            else if (Math.sin(a) < -0.2 && oy < 0) val = 1;
            else val = bayer[yi & 3][xi & 3] < (ox > 1 ? 6.5 : 2.5) ? 2 : 1;
            plot(staticBuf, xi, yi, val);
          }
        }
      }
    }

    // 2. Unglazed cream stoneware foot ring at bottom
    for (let y = 126; y <= 140; y++) {
      for (let x = cx - 27; x <= cx + 27; x++) {
        const u = (x - cx) / 25.8;
        const v = (y - 132.5) / 6.6;
        if (u * u + v * v <= 1.0) {
          let val = 1;
          if (v > 0.35 || u * u + v * v > 0.90) val = 2;
          else if (u > 0.25) val = bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
          else val = bayer[y & 3][x & 3] < 3.5 ? 2 : 1;
          staticBuf[y * size + x] = val;
        }
      }
    }

    // 3. Plump barrel-shaped ceramic mug belly with smooth woodcut cylindrical shade
    for (let y = 69; y <= 132; y++) {
      const p = (y - 69) / 63.0;
      const hw = 35.0 + Math.sin(p * Math.PI * 0.85) * 8.4 - p * p * 8.2;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        let val = 1;
        // Crisp curved glossy highlight streak on left mug cheek
        if (u > -0.74 && u < -0.52 && p > 0.14 && p < 0.80) {
          val = 1;
        } else if (p > 0.87) {
          val = bayer[y & 3][x & 3] < (u < -0.2 ? 7.5 : 12.5) ? 2 : 1;
        } else if (u > 0.56) {
          val = (((x + y) % 2 === 0) || bayer[y & 3][x & 3] < 13.5) ? 2 : 1; // dark cross-hatched right flank
        } else if (u > 0.18) {
          val = bayer[y & 3][x & 3] < (4.2 + (u - 0.18) * 14.0) ? 2 : 1;
        } else {
          // Delicate charming stoneware glaze speckles
          const speck = ((x * 11 + y * 17) % 67 === 0);
          val = speck ? 2 : (bayer[y & 3][x & 3] < 1.6 + Math.max(0, u + 0.5) * 3.0 ? 2 : 1);
        }
        staticBuf[y * size + x] = val;
      }
    }

    // 4. Warm thick cream-yellow ceramic rim ellipse in high 3/4 view!
    for (let y = 54; y <= 88; y++) {
      for (let x = cx - 37; x <= cx + 37; x++) {
        const u = (x - cx) / 36.2;
        const v = (y - 70.5) / 15.8;
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          const val = (d > 0.93) ? 2 : (v > 0.25 && u > 0.35 ? (bayer[y & 3][x & 3] < 6 ? 2 : 1) : 1);
          staticBuf[y * size + x] = val;
        }
      }
    }

    // Crisp outer 2px ink contour around static mug
    const snap = new Uint8Array(staticBuf);
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - size] || snap[i + size] ||
            snap[i - size - 1] || snap[i - size + 1] || snap[i + size - 1] || snap[i + size + 1]) {
          staticBuf[i] = 2;
        }
      }
    }
  }

  bakeStatic();

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;
    const rot = Math.sin(ph) * 0.08;

    buf.set(staticBuf);

    // Rich dark woodcut amber-honey ginger tea filling the cup opening
    for (let y = 59; y <= 86; y++) {
      for (let x = cx - 32; x <= cx + 32; x++) {
        const u = (x - cx) / 31.2;
        const v = (y - 72.5) / 12.2;
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          let val = 2;
          if (d > 0.92) val = 2; // crisp inner liquid rim
          else if (v < -0.45) val = 2; // deep inner back-wall meniscus shadow
          else if (d > 0.80 && v > 0.1) val = 1; // honey glow rim bounce
          else if (Math.hypot(u - 0.15, v - 0.15) < 0.45) val = bayer[y & 3][x & 3] < 8.5 ? 2 : 1;
          else val = (((x + y) % 2 === 0) || bayer[y & 3][x & 3] < 11.5) ? 2 : 1;
          buf[y * size + x] = val;
        }
      }
    }

    // Floating translucent honey-glazed lemon wheel slice bobbing gently (6 juicy segments!)
    const lx = cx - 5.0, ly = 71.8 + bob;
    for (let oy = -10; oy <= 10; oy++) {
      for (let ox = -17; ox <= 17; ox++) {
        const u = ox / 15.8;
        const v = oy / 7.6;
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          let val = 1;
          if (d > 0.88) val = 2; // crisp rind outline
          else if (d > 0.72) val = 1; // snowy white pith ring
          else {
            const ang = Math.atan2(v, u) + rot;
            const spoke = Math.abs(Math.sin(ang * 3));
            if (spoke > 0.24 && d > 0.16) {
              // Citrus juice wedge with delicate stipple
              const yi = Math.round(ly + oy), xi = Math.round(lx + ox);
              val = bayer[yi & 3][xi & 3] < 4.8 ? 2 : 1;
            } else {
              val = 1; // crisp white pith spokes
            }
          }
          plot(buf, lx + ox, ly + oy, val);
        }
      }
    }

    // Small sliced pale ginger piece floating cozy beside the lemon
    const gx = cx + 16.0, gy = 74.0 - bob * 0.5;
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -8; ox <= 8; ox++) {
        const d = Math.hypot(ox / 6.8, oy / 3.4);
        if (d <= 1.0) {
          plot(buf, gx + ox, gy + oy, (d > 0.75 || oy > 1.6) ? 2 : 1);
        }
      }
    }

    // Glistening honey specular droplets
    plot(buf, cx + 9 + Math.cos(ph) * 1.8, 78, 1);
    plot(buf, cx + 10 + Math.cos(ph) * 1.8, 78, 1);
    plot(buf, cx - 19, 76, 1);

    // 2 graceful curling white steam ribbons rising high above mug (ink-outlined!)
    for (let k = 0; k < 2; k++) {
      const sx0 = cx - 10 + k * 23;
      const pts = [];
      for (let s = 0; s <= 22; s++) {
        const q = s / 22;
        if (q < 0.08 || q > 0.92) continue;
        const px = sx0 + Math.sin(q * Math.PI * 2.3 - ph + k * 2.1) * (5.6 + q * 3.0);
        const py = 57 - q * 39.5;
        const life = ((t / 36 + k * 0.5) + q * 0.65) % 1;
        pts.push([px, py, life > 0.65 ? 2.2 : 3.4]);
      }
      // Ink outline pass
      for (const [px, py, r] of pts) {
        const ri = Math.ceil(r + 1.5);
        for (let oy = -ri; oy <= ri; oy++) {
          for (let ox = -ri; ox <= ri; ox++) {
            if (Math.hypot(ox, oy) <= r + 1.4) plot(buf, px + ox, py + oy, 2);
          }
        }
      }
      // Crisp white steam core pass
      for (const [px, py, r] of pts) {
        const ri = Math.ceil(r);
        for (let oy = -ri; oy <= ri; oy++) {
          for (let ox = -ri; ox <= ri; ox++) {
            if (Math.hypot(ox, oy) <= r - 0.1) plot(buf, px + ox, py + oy, 1);
          }
        }
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return hot_ginger_lemon_mug_mono;
}
]);
