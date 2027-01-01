window.pixelBatch("9231-hi",[
function(){
const bld_lighthouse_red_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * (d || 0.3)), 0, ramp.length - 1)];
  }

  const redRamp = [hex("#4d1016"), hex("#7a1b20"), hex("#b0272a"), hex("#d83c38"), hex("#f26252"), hex("#ff9680")];
  const whiteRamp = [hex("#6d728a"), hex("#969cb5"), hex("#c2c7db"), hex("#e1e4f0"), hex("#f2f4fa"), hex("#ffffff")];
  const rockRamp = [hex("#1c202e"), hex("#2e3447"), hex("#454d66"), hex("#626b85"), hex("#8590ab")];
  const seaRamp = [hex("#0e326e"), hex("#184f9e"), hex("#2878d0"), hex("#4ca6f0"), hex("#8cd4ff"), hex("#def6ff")];
  const beamRamp = [hex("#d98b18"), hex("#ffbc2c"), hex("#ffe064"), hex("#fff6b5"), hex("#ffffff")];
  const ironCol = hex("#1d202c");
  const ironLit = hex("#58627a");
  const woodCol = hex("#6b3c1e");
  const outDark = hex("#181626");
  const outMid = hex("#361f2b");

  function setB(x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) {
      baseBuf[y * N + x] = c;
      baseMask[y * N + x] = 1;
    }
  }
  function rectB(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setB(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }

  const cx = 82;
  (function buildLighthouse() {
    // Ocean foam ring base oval (y: 122..145)
    for (let y = 122; y <= 145; y++) {
      for (let x = 22; x <= 142; x++) {
        const u = (x - cx) / 59;
        const v = (y - 134) / 10.5;
        const d = u * u + v * v + Math.sin(x * 0.25) * 0.04;
        if (d > 1.0) continue;
        const shore = d > 0.72;
        setB(x, y, pick(seaRamp, shore ? 0.85 : 0.45 - d * 0.22 - (y - 134) * 0.02, x, y, 0.35));
      }
    }

    // Rugged coastal dark basalt islet rocks (y: 112..136)
    for (let y = 112; y <= 136; y++) {
      for (let x = 32; x <= 132; x++) {
        const dx = (x - cx) / 48;
        const crag = Math.sin(x * 0.16) * 4 + Math.cos(x * 0.39) * 2.5;
        const topY = 118 + Math.abs(dx) * 16 + crag;
        const botY = 135 - Math.pow(dx, 2) * 6;
        if (y < topY || y > botY) continue;
        const facet = Math.sin(x * 0.28 + y * 0.12) * 0.18 + (hash(x >> 1, y >> 1) - 0.5) * 0.18;
        const light = 0.66 - (y - topY) * 0.022 - dx * 0.24 + facet;
        setB(x, y, pick(rockRamp, light, x, y, 0.32));
      }
    }

    // Tapered red-and-white striped cylindrical lighthouse tower (y: 54..122)
    for (let y = 54; y <= 122; y++) {
      const t = (y - 54) / 68;
      const halfW = Math.round(16 + t * 14);
      // 4 crisp painted stripes: red, white, red, white
      const band = y < 71 ? 0 : y < 89 ? 1 : y < 107 ? 2 : 3;
      const isRed = band % 2 === 0;
      const ramp = isRed ? redRamp : whiteRamp;
      for (let x = cx - halfW; x <= cx + halfW; x++) {
        const u = (x - cx) / halfW;
        const nz = Math.sqrt(Math.max(0.05, 1 - u * u));
        let light = 0.24 + 0.74 * (-0.54 * u + 0.72 * nz);
        // Subtle plaster grit & weathered sea-salt shading at bottom
        light += (hash(x, y) - 0.5) * 0.08;
        if (y === 71 || y === 89 || y === 107) light -= 0.14;
        if (y > 113) light -= (y - 113) * 0.035;
        if (y < 59) light -= (59 - y) * 0.05; // cast shadow under gallery deck
        setB(x, y, pick(ramp, light, x, y, 0.32));
      }
    }

    // Tiny arched wooden entrance door at base of tower (y: 109..122)
    for (let y = 109; y <= 122; y++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        if (y < 114 && Math.hypot((x - cx) / 5, (y - 114) / 5) > 1.0) continue;
        const rim = x === cx - 5 || x === cx + 5 || (y < 114 && Math.hypot((x - cx) / 4, (y - 114) / 4) > 0.9);
        setB(x, y, rim ? rockRamp[2] : (x < cx ? woodCol : hex("#42220f")));
      }
    }
    setB(cx + 2, 117, hex("#f2c84c"));

    // Curved recessed dark porthole windows on shaft
    for (const py of [79, 97]) {
      rectB(cx - 3, py - 4, 6, 8, hex("#1a2030"));
      rectB(cx - 2, py - 3, 4, 6, hex("#3c6496"));
      setB(cx - 2, py - 3, hex("#8ecfff"));
      rectB(cx - 4, py + 4, 8, 2, whiteRamp[2]);
    }

    // Flared iron/stone gallery deck & wrought-iron railing (y: 44..56)
    rectB(cx - 24, 51, 48, 5, (x, y) => {
      const u = (x - cx) / 24;
      return pick(rockRamp, 0.68 - u * 0.25 - (y - 51) * 0.09, x, y, 0.25);
    });
    // Railing posts & top handrail
    rectB(cx - 23, 43, 46, 2, ironLit);
    for (let rx = cx - 22; rx <= cx + 22; rx += 6) {
      rectB(rx, 44, 2, 7, ironCol);
    }

    // Glass lantern room housing glowing Fresnel lens (y: 31..49)
    rectB(cx - 12, 31, 24, 18, (x, y) => {
      const u = (x - cx) / 12;
      if (x === cx - 12 || x === cx + 11 || x === cx - 4 || x === cx + 4) return ironCol;
      const dist = Math.hypot(x - cx, (y - 40) * 1.1);
      return pick(beamRamp, 0.96 - dist * 0.032 - Math.abs(u) * 0.12, x, y, 0.2);
    });
    // Crimson domed cupola roof & brass lightning spire (y: 13..31)
    for (let y = 19; y <= 31; y++) {
      const t = (y - 19) / 12;
      const hw = Math.round(16 * Math.sin(t * Math.PI * 0.52));
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / Math.max(1, hw);
        const nz = Math.sqrt(Math.max(0.05, 1 - u * u));
        setB(x, y, pick(redRamp, 0.34 + 0.64 * (-0.48 * u + 0.72 * nz) + (1 - t) * 0.16, x, y, 0.28));
      }
    }
    rectB(cx - 1, 12, 3, 8, (x, y) => y < 14 ? hex("#fff4b0") : hex("#e8b836"));
    rectB(cx - 2, 17, 5, 3, hex("#d69a22"));

    // Selective dark contour around tower & rocks
    const tmp = new Uint32Array(baseBuf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (baseMask[i]) continue;
        if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
          tmp[i] = y > 110 || x > cx + 18 ? outDark : outMid;
        }
      }
    }
    baseBuf.set(tmp);
  })();

  // Draw rotating crisp dithered volumetric twin golden beams (opaque pixels only!)
  function drawBeamCone(ang, len, spread, strength) {
    if (strength <= 0.08) return;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ox = cx, oy = 40;
    const maxD = len;
    for (let y = 10; y <= 76; y++) {
      for (let x = 10; x <= N - 11; x++) {
        const dx = x - ox, dy = y - oy;
        const proj = dx * ca + dy * sa;
        if (proj < 11 || proj > maxD) continue;
        const perp = Math.abs(-dx * sa + dy * ca);
        const coneW = 5 + (proj / maxD) * spread;
        if (perp > coneW) continue;
        const idx = y * N + x;
        if (baseMask[idx]) continue; // behind tower cupola bars stays clean
        const edgeFade = 1 - perp / coneW;
        const distFade = 1 - proj / maxD;
        const density = (0.35 + edgeFade * 0.65) * distFade * strength;
        if (density < 0.08) continue;
        if (perp > coneW - 1.6 && bayer4(x, y) < 0.75) {
          out[idx] = beamRamp[0];
        } else if (bayer4(x, y) < density * 1.85) {
          out[idx] = pick(beamRamp, clamp(0.32 + edgeFade * 0.52 + distFade * 0.25, 0, 1), x, y, 0.2);
        }
      }
    }
  }

  return function(frame = 0) {
    out.set(baseBuf);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Gentle rotating dual lighthouse beacon beams sweeping left & right
    const sweep = Math.sin(ph) * 0.24;
    const leftStrength = 0.72 + Math.cos(ph) * 0.28;
    const rightStrength = 0.72 - Math.cos(ph) * 0.28;
    drawBeamCone(Math.PI + sweep, 69, 21, leftStrength);
    drawBeamCone(-sweep, 69, 21, rightStrength);

    // Bright revolving Fresnel hotspot across lantern glass panes
    const hotspotX = Math.round(cx + Math.sin(ph) * 8);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const px = hotspotX + dx, py = 40 + dy;
        if (px <= cx - 12 || px >= cx + 11) continue;
        if (px === cx - 4 || px === cx + 4) continue;
        if (Math.hypot(dx, dy * 0.9) < 4.5) {
          out[py * N + px] = Math.hypot(dx, dy) < 2.2 ? beamRamp[4] : beamRamp[3];
        }
      }
    }

    // Lapping ocean white-foam shimmer ripples around coastal islet
    for (let i = 0; i < 6; i++) {
      const wave = (t * 2 + i * 0.31) % 1;
      const rx = Math.round(cx - 46 + i * 18 + Math.sin(ph + i) * 3);
      const ry = Math.round(133 + (i % 2 === 0 ? 4 : -2) + Math.cos(ph + i * 1.4) * 1.5);
      const w = Math.round(4 + Math.sin(wave * Math.PI) * 7);
      for (let dx = -w; dx <= w; dx++) {
        const px = rx + dx;
        if (px > 26 && px < 138 && baseMask[ry * N + px]) {
          out[ry * N + px] = Math.abs(dx) < w * 0.55 ? seaRamp[5] : seaRamp[4];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_lighthouse_red_hi;
},
function(){
const bld_castle_gate_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * (d || 0.3)), 0, ramp.length - 1)];
  }

  const stoneRamp = [hex("#262834"), hex("#3a3e4f"), hex("#54596e"), hex("#71778f"), hex("#9298b0"), hex("#b6bcd0")];
  const archRamp = [hex("#1c1d28"), hex("#2e3140"), hex("#474c5e"), hex("#656b80"), hex("#878ea6")];
  const mossRamp = [hex("#213d24"), hex("#356135"), hex("#548f48")];
  const ironRamp = [hex("#15161f"), hex("#282c3a"), hex("#43495e"), hex("#68708a")];
  const blueFlag = [hex("#142f6e"), hex("#1f4ba3"), hex("#3170d6"), hex("#5ea2f6"), hex("#9eceff")];
  const goldRamp = [hex("#7a4b10"), hex("#bc7e1b"), hex("#ebb634"), hex("#ffe67a")];
  const flameRamp = [hex("#b02a14"), hex("#eb621a"), hex("#ffa624"), hex("#ffe054"), hex("#fff8c4")];
  const outDark = hex("#141520");

  function setB(x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) {
      baseBuf[y * N + x] = c;
      baseMask[y * N + x] = 1;
    }
  }
  function rectB(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setB(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }

  function drawAshlar(x0, y0, w, h, curved) {
    for (let y = y0; y < y0 + h; y++) {
      const ly = y - y0;
      const row = Math.floor(ly / 7);
      const isMortarH = ly % 7 === 6;
      for (let x = x0; x < x0 + w; x++) {
        const lx = x - x0 + (row & 1) * 7;
        const col = Math.floor(lx / 14);
        const isMortarV = lx % 14 === 13;
        if (isMortarH || isMortarV) {
          setB(x, y, stoneRamp[0]);
          continue;
        }
        let light = 0.58 - (y - y0) * 0.002 + (hash(col * 19, row * 29) - 0.5) * 0.24;
        if (curved) {
          const u = ((x - x0) / w) * 2 - 1;
          light += -0.34 * u + Math.sqrt(Math.max(0.05, 1 - u * u)) * 0.22 - 0.16;
        } else {
          light -= (x - x0) / w * 0.18;
        }
        if (ly % 7 === 0) light += 0.14;
        else if (ly % 7 === 5) light -= 0.16;
        // Occasional soft moss tuft near lower masonry courses
        const mossy = y > 118 && hash(x >> 1, y) > 0.78 && ly % 7 < 3;
        setB(x, y, mossy ? pick(mossRamp, 0.55, x, y, 0.2) : pick(stoneRamp, light, x, y, 0.3));
      }
    }
  }

  (function buildCastle() {
    // Ground stone courtyard apron
    rectB(14, 134, 136, 9, (x, y) => {
      const row = Math.floor((y - 134) / 5);
      const sx = x + (row & 1) * 9;
      if ((y - 134) % 5 === 4 || sx % 18 === 17) return stoneRamp[0];
      return pick(stoneRamp, 0.62 - (y - 134) / 22 + (hash(Math.floor(sx / 18), row) - 0.5) * 0.2, x, y, 0.28);
    });

    // Center gatehouse keep curtain wall (x: 48..116, y: 66..134)
    drawAshlar(48, 66, 68, 68, false);
    // Center battlements (merlons)
    for (let mx = 52; mx < 114; mx += 14) {
      drawAshlar(mx, 56, 9, 10, false);
      rectB(mx - 1, 55, 11, 2, stoneRamp[5]);
    }
    // Parapet molding ledge
    rectB(48, 65, 68, 3, (x, y) => pick(stoneRamp, 0.76 - (y - 65) * 0.16, x, y, 0.2));

    // Twin cylindrical/octagonal flanking watchtowers
    for (const [tx, isLeft] of [[18, true], [112, false]]) {
      // Flagpole behind crenellations
      const fx = tx + 16;
      rectB(fx, 18, 3, 28, (x, y) => x === fx ? hex("#8a643c") : hex("#402818"));
      rectB(fx - 1, 16, 5, 3, goldRamp[2]);

      // Tower main masonry shaft
      drawAshlar(tx, 52, 34, 82, true);
      // Corbel parapet flare + crenellated crown
      rectB(tx - 2, 46, 38, 8, (x, y) => {
        const u = ((x - tx + 2) / 38) * 2 - 1;
        return pick(stoneRamp, 0.56 - u * 0.26 - (y - 46) * 0.04, x, y, 0.26);
      });
      for (const mx of [tx - 2, tx + 12, tx + 26]) {
        drawAshlar(mx, 36, 10, 10, false);
        rectB(mx - 1, 35, 12, 2, stoneRamp[5]);
      }
      // Deep shadow under corbels
      rectB(tx, 54, 34, 4, (x, y) => pick(stoneRamp, 0.16 + (y - 54) * 0.04, x, y, 0.18));

      // Arrow slit embrasures on watchtowers
      rectB(tx + 15, 68, 4, 15, hex("#0d0e16"));
      rectB(tx + 13, 73, 8, 3, hex("#0d0e16"));
      // Lower beveled recess slit
      rectB(tx + 15, 98, 4, 11, hex("#0d0e16"));
      rectB(tx + (isLeft ? 19 : 13), 68, 1, 15, stoneRamp[4]);
    }

    // Central vaulted stone archway & heavy spiked iron portcullis (x: 62..102, y: 88..134)
    const acx = 82, acy = 104, arx = 20, ary = 19;
    // Outer carved stone voussoir arch ring
    for (let y = 78; y < 134; y++) {
      for (let x = 55; x <= 109; x++) {
        const inOuter = y < acy ? Math.hypot((x - acx) / 26, (y - acy) / 25) <= 1.0 : true;
        const inInner = y < acy ? Math.hypot((x - acx) / arx, (y - acy) / ary) <= 1.0 : Math.abs(x - acx) <= arx;
        if (!inOuter) continue;
        if (inInner) {
          // Dark vaulted passage interior
          const depth = Math.hypot((x - acx) / arx, (y - acy) / 36);
          setB(x, y, depth < 0.72 ? hex("#090a10") : hex("#171924"));
        } else {
          const ang = Math.atan2(y - acy, x - acx);
          const seam = y < acy ? Math.abs(Math.sin(ang * 5.5)) < 0.14 : (y % 8 === 0);
          setB(x, y, seam ? stoneRamp[0] : pick(archRamp, 0.72 - (x - acx) * 0.008 - (y - 80) * 0.004, x, y, 0.25));
        }
      }
    }

    // Heavy iron portcullis grille bars & bottom spikes
    for (let bx = 66; bx <= 98; bx += 6) {
      for (let y = 84; y < 133; y++) {
        if (y < acy && Math.hypot((bx - acx) / (arx - 1), (y - acy) / (ary - 1)) > 1.0) continue;
        setB(bx, y, ironRamp[1]);
        setB(bx + 1, y, ironRamp[2]);
      }
      // Pointed iron spike tips hovering slightly above cobbles
      setB(bx, 132, ironRamp[3]);
    }
    for (let by = 92; by <= 126; by += 8) {
      for (let x = 62; x <= 102; x++) {
        if (by < acy && Math.hypot((x - acx) / (arx - 1), (by - acy) / (ary - 1)) > 1.0) continue;
        setB(x, by, ironRamp[2]);
        setB(x, by + 1, ironRamp[0]);
      }
    }

    // Golden royal crest shield emblem mounted above arch keystone
    for (let y = 71; y <= 84; y++) {
      const hw = y < 78 ? 6 : Math.round(6 - (y - 78) * 0.85);
      for (let x = acx - hw; x <= acx + hw; x++) {
        const rim = Math.abs(x - acx) >= hw - 1 || y === 71;
        setB(x, y, rim ? goldRamp[2] : (x < acx ? blueFlag[2] : blueFlag[1]));
      }
    }
    setB(acx, 76, goldRamp[3]); setB(acx - 1, 77, goldRamp[3]); setB(acx + 1, 77, goldRamp[2]); setB(acx, 78, goldRamp[2]);

    // Twin iron wall torch sconces flanking gatehouse arch
    for (const sx of [56, 108]) {
      rectB(sx - 2, 106, 4, 10, ironRamp[1]);
      rectB(sx - 4, 104, 8, 3, ironRamp[2]);
      setB(sx - 4, 104, ironRamp[3]);
    }

    // Selective dark obsidian contour
    const tmp = new Uint32Array(baseBuf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (baseMask[i]) continue;
        if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
          tmp[i] = outDark;
        }
      }
    }
    baseBuf.set(tmp);
  })();

  function drawPennant(fx, fy, ph, offset) {
    for (let dx = 0; dx < 28; dx++) {
      const wave = Math.sin(dx * 0.28 - ph * 2.0 + offset) * (dx * 0.14);
      const halfH = Math.max(0.8, 7.2 * (1 - dx / 30));
      const cy = fy + wave;
      for (let dy = -Math.ceil(halfH) - 1; dy <= Math.ceil(halfH) + 1; dy++) {
        const x = fx + dx;
        const y = Math.round(cy + dy);
        if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
        if (Math.abs(dy) <= halfH) {
          const isTrim = Math.abs(dy) > halfH - 1.3 && dx < 22;
          const fold = Math.cos(dx * 0.28 - ph * 2.0 + offset) * 0.22;
          out[y * N + x] = isTrim ? goldRamp[2] : pick(blueFlag, 0.58 - (dy / Math.max(1, halfH)) * 0.2 + fold, x, y, 0.2);
        } else if (Math.abs(dy) <= halfH + 1.0 && !out[y * N + x]) {
          out[y * N + x] = outDark;
        }
      }
    }
  }

  function drawTorch(sx, sy, ph, offset) {
    // Warm dithered flickering amber glow cast onto surrounding masonry
    const glowR = 13 + Math.sin(ph * 3 + offset) * 2.5;
    for (let dy = -16; dy <= 12; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const d = Math.hypot(dx, dy);
        if (d < 4 || d > glowR) continue;
        const px = sx + dx, py = sy + dy;
        if (px < 4 || py < 4 || px > N - 5 || py > N - 5 || !baseMask[py * N + px]) continue;
        if (bayer4(px, py) < (1 - d / glowR) * 0.36) {
          out[py * N + px] = d < glowR * 0.55 ? flameRamp[2] : flameRamp[1];
        }
      }
    }
    // Crisp dancing pixel torch flame
    for (let dy = -11; dy <= 0; dy++) {
      const u = (0 - dy) / 11;
      const sway = Math.sin(ph * 4 + u * 3 + offset) * (u * 2.2);
      const hw = Math.max(0.6, (1 - u * 0.72) * 3.8);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const x = Math.round(sx + sway + dx);
        const y = sy + dy;
        if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
        const heat = (1 - Math.abs(dx) / (hw + 0.5)) * (1 - u * 0.45);
        out[y * N + x] = pick(flameRamp, heat + 0.15, x, y, 0.15);
      }
    }
  }

  return function(frame = 0) {
    out.set(baseBuf);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Twin rippling royal-blue castle pennants
    drawPennant(37, 25, ph, 0.0);
    drawPennant(131, 25, ph, 1.3);

    // Twin dancing wall sconces lighting up gatehouse stone
    drawTorch(56, 102, ph, 0.0);
    drawTorch(108, 102, ph, 2.2);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_castle_gate_hi;
},
function(){
const bld_shrine_torii_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * (d || 0.3)), 0, ramp.length - 1)];
  }

  const vermRamp = [hex("#541010"), hex("#8c1b18"), hex("#c42b1c"), hex("#e64628"), hex("#fa6d42"), hex("#ff9f6e")];
  const lacRamp = [hex("#12101a"), hex("#222030"), hex("#38364d"), hex("#585878"), hex("#888cb0")];
  const stoneRamp = [hex("#292b33"), hex("#414450"), hex("#5d6270"), hex("#7e8494"), hex("#a4abb8")];
  const mossRamp = [hex("#244224"), hex("#3c6e34"), hex("#629c4a")];
  const ropeRamp = [hex("#593a16"), hex("#8a5d22"), hex("#bd8a36"), hex("#e0b85c"), hex("#f5dc8c")];
  const goldRamp = [hex("#82520e"), hex("#c78a20"), hex("#f2c23c"), hex("#fff09c")];
  const shideRamp = [hex("#a6a8bc"), hex("#d0d4e2"), hex("#eef0f7"), hex("#ffffff")];
  const petalCols = [hex("#ffb5cb"), hex("#ffdae6"), hex("#f282a6")];
  const outDark = hex("#260c12");

  function setB(x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) {
      baseBuf[y * N + x] = c;
      baseMask[y * N + x] = 1;
    }
  }
  function rectB(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setB(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }

  const cx = 82;
  (function buildTorii() {
    // Grounded carved mossy stone paving pedestals under both pillars
    for (const px of [52, 112]) {
      // Base stone slab (kamebara)
      for (let y = 128; y <= 142; y++) {
        const hw = Math.round(11 + (y - 128) * 0.4);
        for (let x = px - hw; x <= px + hw; x++) {
          const u = (x - px) / hw;
          const moss = y > 134 && hash(x >> 1, y) > 0.72;
          setB(x, y, moss ? pick(mossRamp, 0.58, x, y, 0.2) : pick(stoneRamp, 0.64 - u * 0.24 - (y - 128) * 0.025 + (hash(x, y) - 0.5) * 0.14, x, y, 0.3));
        }
      }
      // Dark bronze/black pillar collar (nemaki)
      for (let y = 116; y <= 130; y++) {
        const hw = Math.round(8.2 + (y - 116) * 0.12);
        for (let x = px - hw; x <= px + hw; x++) {
          const u = (x - px) / hw;
          const nz = Math.sqrt(Math.max(0.05, 1 - u * u));
          setB(x, y, pick(lacRamp, 0.28 + 0.68 * (-0.5 * u + 0.7 * nz), x, y, 0.24));
        }
      }
    }

    // Two graceful slightly inward-leaning vermilion cylindrical pillars (hashira)
    for (let y = 41; y <= 116; y++) {
      const t = (y - 41) / 75;
      const leftX = 56 - t * 4.5;
      const rightX = 108 + t * 4.5;
      const r = 6.2 + t * 1.4;
      for (const pcx of [leftX, rightX]) {
        for (let x = Math.floor(pcx - r); x <= Math.ceil(pcx + r); x++) {
          const u = (x - pcx) / r;
          if (Math.abs(u) > 1.0) continue;
          const nz = Math.sqrt(Math.max(0.05, 1 - u * u));
          let light = 0.22 + 0.76 * (-0.52 * u + 0.70 * nz);
          // Cast shadows right underneath crossbeams
          if (y < 46 || (y > 60 && y < 65)) light -= 0.22;
          setB(x, y, pick(vermRamp, light, x, y, 0.28));
        }
      }
    }

    // Secondary horizontal crossbeam (nuki) with protruding ends & dark wedges
    rectB(34, 53, 96, 8, (x, y) => {
      const v = 0.76 - (y - 53) * 0.085 - (x - 34) * 0.0015;
      return pick(vermRamp, v, x, y, 0.25);
    });
    // Dark structural joint wedges (kusabi) around pillars
    for (const wx of [48, 62, 102, 116]) {
      rectB(wx, 52, 2, 10, lacRamp[1]);
    }

    // Central lacquered golden-bordered plaque (gakuzuka) between beams
    rectB(74, 38, 16, 21, (x, y) => {
      const rim = x <= 75 || x >= 88 || y <= 39 || y >= 57;
      if (rim) return pick(goldRamp, 0.72 - (y - 38) * 0.02, x, y, 0.2);
      return pick(lacRamp, 0.25 + (x < 81 ? 0.1 : 0), x, y, 0.18);
    });
    // Stylized golden calligraphy emblem strokes on plaque
    rectB(81, 42, 2, 12, goldRamp[2]);
    rectB(78, 44, 8, 2, goldRamp[3]);
    rectB(79, 49, 6, 2, goldRamp[2]);

    // Iconic upturned upper lintel (kasagi black cap + shimaki vermilion beam)
    for (let x = 20; x <= 144; x++) {
      const u = (x - cx) / 62;
      const curveUp = Math.pow(Math.abs(u), 2.1) * 14.5;
      const topY = Math.round(28 - curveUp);
      // Black lacquered sweeping kasagi cap
      for (let dy = 0; dy < 7; dy++) {
        const y = topY + dy;
        const sheen = Math.abs(u + 0.28) < 0.25 && dy < 3 ? 0.22 : 0;
        setB(x, y, pick(lacRamp, 0.68 - dy * 0.11 + sheen, x, y, 0.25));
      }
      // Vermilion shimaki lintel underneath
      const sSpan = Math.abs(u) < 0.94 ? 6 : 3;
      for (let dy = 7; dy < 7 + sSpan; dy++) {
        const y = topY + dy;
        setB(x, y, pick(vermRamp, 0.78 - (dy - 7) * 0.12 - u * 0.08, x, y, 0.25));
      }
    }

    // Thick braided golden-straw sacred rope (shimenawa) draped below nuki beam
    for (let x = 50; x <= 114; x++) {
      const u = (x - cx) / 32;
      const sag = (1 - u * u) * 8.2;
      const cy = 62 + sag;
      const r = 3.5 + (1 - u * u) * 3.1;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        const y = Math.round(cy + dy);
        const v = dy / r;
        const twist = Math.sin(x * 0.62 + dy * 0.72) * 0.28;
        const light = 0.58 - v * 0.28 + twist;
        setB(x, y, pick(ropeRamp, light, x, y, 0.22));
      }
    }

    // Selective dark burgundy-black contour
    const tmp = new Uint32Array(baseBuf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (baseMask[i]) continue;
        if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
          tmp[i] = outDark;
        }
      }
    }
    baseBuf.set(tmp);
  })();

  // Draw folded white zigzag paper shide streamers swaying gracefully
  function drawShide(ax, ay, swayAmt, len) {
    const segs = 4;
    for (let s = 0; s < segs; s++) {
      const segY0 = ay + s * (len / segs);
      const segY1 = ay + (s + 1) * (len / segs);
      const dir = s % 2 === 0 ? 1 : -1;
      const off0 = swayAmt * (s * s * 0.16);
      const off1 = swayAmt * ((s + 1) * (s + 1) * 0.16);
      for (let y = Math.round(segY0); y <= Math.round(segY1); y++) {
        const u = (y - segY0) / Math.max(1, segY1 - segY0);
        const cxS = Math.round(ax + off0 + (off1 - off0) * u + dir * (u - 0.5) * 4.5);
        const hw = s === segs - 1 ? 2 : 3;
        for (let dx = -hw - 1; dx <= hw + 1; dx++) {
          const px = cxS + dx;
          if (px < 4 || y < 4 || px > N - 5 || y > N - 5) continue;
          if (Math.abs(dx) <= hw) {
            out[y * N + px] = dx < 0 ? shideRamp[3] : (s % 2 === 1 ? shideRamp[1] : shideRamp[2]);
          } else if (!baseMask[y * N + px]) {
            out[y * N + px] = hex("#474458");
          }
        }
      }
    }
  }

  return function(frame = 0) {
    out.set(baseBuf);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Shimmering sunlight lacquer sheen drifting across curved black kasagi cap
    const glintX = ((t * 1.4) % 1.4 - 0.2) * 140 + 20;
    for (let dx = -6; dx <= 6; dx++) {
      const x = Math.round(glintX + dx);
      if (x < 24 || x > 140) continue;
      const u = (x - cx) / 62;
      const topY = Math.round(28 - Math.pow(Math.abs(u), 2.1) * 14.5) + 1;
      if (Math.abs(dx) < 4) {
        out[topY * N + x] = lacRamp[4];
        out[(topY + 1) * N + x] = lacRamp[3];
      }
    }

    // 4 white zigzag paper shide streamers swaying peacefully in shrine breeze
    const anchors = [[62, 68, 0.0], [75, 73, 0.7], [89, 73, 1.4], [102, 68, 2.1]];
    for (const [ax, ay, lag] of anchors) {
      drawShide(ax, ay, Math.sin(ph - lag) * 3.0, 17);
    }

    // Delicate drifting pink sakura blossom petals
    for (let i = 0; i < 4; i++) {
      const p = (t + i * 0.25) % 1;
      const px = Math.round(26 + p * 112 + Math.sin(p * Math.PI * 4 + i * 1.7) * 8);
      const py = Math.round(32 + p * 98 + Math.cos(p * Math.PI * 3 + i) * 5);
      if (px > 12 && px < N - 12 && py > 18 && py < N - 16) {
        const c = petalCols[i % petalCols.length];
        out[py * N + px] = c;
        out[py * N + px + 1] = petalCols[1];
        out[(py + 1) * N + px] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_shrine_torii_hi;
},
function(){
const bld_wooden_pier_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * (d || 0.3)), 0, ramp.length - 1)];
  }

  const woodRamp = [hex("#26150c"), hex("#472716"), hex("#6b3c20"), hex("#94592c"), hex("#ba7740"), hex("#da9c62")];
  const wetWood = [hex("#1c110d"), hex("#301d15"), hex("#4a2d20")];
  const ropeRamp = [hex("#5e3f1c"), hex("#8c6530"), hex("#bc904b"), hex("#e3bf76")];
  const whiteRamp = [hex("#787e92"), hex("#a4abc0"), hex("#cfd4e2"), hex("#eff1f8"), hex("#ffffff")];
  const waterRamp = [hex("#0e2b66"), hex("#184596"), hex("#2466cc"), hex("#3d8ef0"), hex("#72beff"), hex("#c4edff")];
  const glowRamp = [hex("#a65412"), hex("#db821e"), hex("#ffbc2c"), hex("#ffe670"), hex("#fff9cc")];
  const ironCol = hex("#222533");
  const ironLit = hex("#58627a");
  const outDark = hex("#141524");

  function setB(x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) {
      baseBuf[y * N + x] = c;
      baseMask[y * N + x] = 1;
    }
  }
  function rectB(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setB(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function drawPiling(px, topY, botY, r) {
    for (let y = topY; y <= botY; y++) {
      for (let x = px - r; x <= px + r; x++) {
        const u = (x - px) / r;
        const nz = Math.sqrt(Math.max(0.05, 1 - u * u));
        const wet = y > botY - 9;
        const ramp = wet ? wetWood : woodRamp;
        let light = 0.25 + 0.72 * (-0.5 * u + 0.72 * nz) + (hash(x, y >> 1) - 0.5) * 0.1;
        if (y === topY) light += 0.2;
        setB(x, y, pick(ramp, light, x, y, 0.25));
      }
    }
  }

  (function buildPier() {
    // Oval lake surface below pier (y: 92..144)
    for (let y = 92; y <= 144; y++) {
      for (let x = 22; x <= 142; x++) {
        const u = (x - 82) / 59;
        const v = (y - 118) / 25;
        if (u * u + v * v > 1.0) continue;
        const shade = 0.56 - v * 0.34 - Math.abs(u) * 0.14;
        setB(x, y, pick(waterRamp, shade, x, y, 0.35));
      }
    }

    // Back-left wooden railing posts & sagging hemp ropes behind deck
    const backPosts = [34, 62, 90];
    for (const bx of backPosts) {
      drawPiling(bx, 54, 83, 4);
      rectB(bx - 5, 53, 10, 3, woodRamp[5]);
    }
    // Two curving rope spans connecting back posts
    for (let s = 0; s < 2; s++) {
      const x0 = backPosts[s] + 3, x1 = backPosts[s + 1] - 3;
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / (x1 - x0);
        const sag = Math.sin(u * Math.PI) * 6.5;
        for (const oy of [61, 71]) {
          const ry = Math.round(oy + sag);
          setB(x, ry, ropeRamp[3]);
          setB(x, ry + 1, ropeRamp[2]);
          setB(x, ry + 2, ropeRamp[0]);
        }
      }
    }

    // Horizontal heavy support beam beneath deck front edge
    rectB(20, 88, 122, 8, (x, y) => pick(woodRamp, 0.32 - (y - 88) * 0.03, x, y, 0.2));

    // Sturdy vertical round timber pilings plunged into lake water
    const frontPilings = [32, 64, 96, 128];
    for (const px of frontPilings) {
      drawPiling(px, 84, 125 + (px === 64 || px === 96 ? 5 : 0), 6);
    }

    // Weathered oak wooden plank deck (x: 18..144, y: 76..89) with perspective slats & nail heads
    for (let y = 76; y <= 89; y++) {
      const t = (y - 76) / 13;
      const x0 = Math.round(22 - t * 4);
      const x1 = Math.round(138 + t * 5);
      for (let x = x0; x <= x1; x++) {
        const slat = (x + 2) % 9;
        const isGap = slat === 8;
        if (isGap) {
          setB(x, y, woodRamp[0]);
          continue;
        }
        const grain = (hash(Math.floor(x / 9) * 19, y >> 1) - 0.5) * 0.22;
        let v = 0.68 - t * 0.16 + grain;
        if (slat === 0) v += 0.12;
        if (y === 88) v -= 0.18;
        // Tiny iron nail heads near edges
        if ((y === 78 || y === 86) && slat === 3) {
          setB(x, y, ironCol);
          continue;
        }
        setB(x, y, pick(woodRamp, v, x, y, 0.25));
      }
    }

    // White painted mooring bollard on right-front deck coiled with thick hemp rope
    for (let y = 63; y <= 80; y++) {
      for (let x = 99; x <= 112; x++) {
        const u = (x - 105.5) / 6.5;
        const nz = Math.sqrt(Math.max(0.05, 1 - u * u));
        setB(x, y, pick(whiteRamp, 0.34 + 0.64 * (-0.5 * u + 0.7 * nz), x, y, 0.2));
      }
    }
    rectB(98, 62, 15, 3, whiteRamp[4]);
    // Coiled rope wrapped around bollard waist
    for (let ry = 70; ry <= 77; ry += 3) {
      for (let x = 98; x <= 113; x++) {
        const u = (x - 105.5) / 7.5;
        setB(x, ry, pick(ropeRamp, 0.78 - u * 0.28, x, ry, 0.2));
        setB(x, ry + 1, pick(ropeRamp, 0.42 - u * 0.2, x, ry + 1, 0.2));
      }
    }

    // Tall iron/wood lantern post on right pier head (x: 122..126, y: 26..80)
    rectB(123, 28, 4, 52, (x, y) => pick(ironCol === hex("#222533") ? [ironCol, hex("#363b4e"), ironLit] : woodRamp, x === 124 ? 0.72 : 0.22, x, y, 0.15));
    rectB(120, 77, 10, 4, ironCol);
    // Curved iron lantern arm holding hanging brass lantern
    rectB(108, 28, 18, 3, ironCol);
    rectB(108, 28, 17, 1, ironLit);
    setB(108, 31, ironCol);
    setB(108, 32, ironLit);
    // Brass finial atop post
    rectB(123, 25, 4, 3, glowRamp[2]);

    // Selective dark outline around whole pier diorama
    const tmp = new Uint32Array(baseBuf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (baseMask[i]) continue;
        if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
          tmp[i] = outDark;
        }
      }
    }
    baseBuf.set(tmp);
  })();

  function drawLantern(lx, ly, sway) {
    const ox = Math.round(lx + sway);
    // Lantern roof cap
    for (let dy = 0; dy <= 16; dy++) {
      const y = ly + dy;
      if (dy <= 2) {
        const hw = 4 + dy;
        for (let dx = -hw; dx <= hw; dx++) out[y * N + ox + dx] = dy === 0 ? ironLit : ironCol;
      } else if (dy <= 13) {
        for (let dx = -6; dx <= 6; dx++) {
          const isBar = Math.abs(dx) === 6 || Math.abs(dx) === 0;
          if (isBar) out[y * N + ox + dx] = ironCol;
          else {
            const dist = Math.hypot(dx, dy - 8);
            out[y * N + ox + dx] = pick(glowRamp, 1.0 - dist * 0.08, ox + dx, y, 0.2);
          }
        }
      } else {
        const hw = 6 - (dy - 13);
        for (let dx = -hw; dx <= hw; dx++) out[y * N + ox + dx] = ironCol;
      }
    }
  }

  return function(frame = 0) {
    out.set(baseBuf);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Gentle lake wave shimmer bands & lapping piling foam rings
    for (let y = 96; y <= 140; y += 3) {
      for (let x = 28; x <= 136; x++) {
        const u = (x - 82) / 57;
        const v = (y - 118) / 23;
        if (u * u + v * v > 0.94) continue;
        // Skip solid piling columns
        if (baseMask[y * N + x] && y < 126 && (Math.abs(x - 32) <= 6 || Math.abs(x - 64) <= 6 || Math.abs(x - 96) <= 6 || Math.abs(x - 128) <= 6)) continue;
        const wave = Math.sin(y * 0.45 - ph * 2.0 + x * 0.06);
        if (wave > 0.72) {
          out[y * N + x] = wave > 0.89 ? waterRamp[5] : waterRamp[4];
        }
      }
    }

    // Concentric lapping rings around submerged pilings
    for (const px of [32, 64, 96, 128]) {
      const ry = px === 64 || px === 96 ? 129 : 124;
      const rw = 8 + Math.round((Math.sin(ph * 2 + px * 0.1) * 0.5 + 0.5) * 3.5);
      for (let dx = -rw; dx <= rw; dx++) {
        const xx = px + dx;
        if (xx > 26 && xx < 138 && Math.abs(dx) > 5) {
          out[ry * N + xx] = waterRamp[5];
        }
      }
    }

    // Warm golden flickering lantern reflection ribbon broken into lake ripples
    const sway = Math.sin(ph) * 2.2;
    for (let y = 98; y <= 136; y += 2) {
      const fade = 1 - (y - 98) / 42;
      const wobble = Math.sin(y * 0.35 - ph * 2.4) * 2.8 + sway * 0.6;
      const hw = Math.round((2 + fade * 6) * (0.75 + Math.sin(y * 0.6 + ph * 2) * 0.25));
      for (let dx = -hw; dx <= hw; dx++) {
        const rx = Math.round(108 + wobble + dx);
        if (rx > 30 && rx < 136 && baseMask[y * N + rx] && bayer4(rx, y) < 0.45 + fade * 0.45) {
          const skipPile = y < 126 && (Math.abs(rx - 96) <= 6 || Math.abs(rx - 128) <= 6);
          if (!skipPile) out[y * N + rx] = Math.abs(dx) < hw * 0.48 ? glowRamp[4] : glowRamp[2];
        }
      }
    }

    // Hanging swaying brass lantern + soft twinkling golden halo
    drawLantern(108, 33, sway);
    const haloR = 13 + Math.sin(ph * 3) * 2;
    for (let dy = -12; dy <= 14; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const px = Math.round(108 + sway + dx);
        const py = 41 + dy;
        const d = Math.hypot(dx, dy);
        if (d > 6.5 && d < haloR && !out[py * N + px] && bayer4(px, py) < (1 - d / haloR) * 0.45) {
          out[py * N + px] = glowRamp[3];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_wooden_pier_hi;
},
function(){
const bld_park_gazebo_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * (d || 0.3)), 0, ramp.length - 1)];
  }

  const roofRamp = [hex("#133824"), hex("#1d5636"), hex("#2b7a4a"), hex("#409e60"), hex("#62bf7e"), hex("#96dea6")];
  const whiteRamp = [hex("#7a8298"), hex("#a6aec2"), hex("#cdd3e2"), hex("#eaedf5"), hex("#ffffff")];
  const stoneRamp = [hex("#4d4f5c"), hex("#6c6f80"), hex("#8e92a6"), hex("#b3b7c8"), hex("#d8dce8")];
  const benchRamp = [hex("#4a2b14"), hex("#784822"), hex("#a66832"), hex("#cf8f52")];
  const leafRamp = [hex("#14331d"), hex("#23572c"), hex("#3a803b"), hex("#5cab4e"), hex("#8ed46e")];
  const goldRamp = [hex("#7d4c10"), hex("#bf801c"), hex("#f0be38"), hex("#fff2a8")];
  const outDark = hex("#182026");

  function setB(x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) {
      baseBuf[y * N + x] = c;
      baseMask[y * N + x] = 1;
    }
  }
  function rectB(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setB(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }

  const cx = 82;
  (function buildGazebo() {
    // Stepped octagonal stone plinth base (y: 120..142)
    for (let y = 122; y <= 141; y++) {
      const step = y > 133 ? 62 : y > 127 ? 56 : 50;
      for (let x = cx - step; x <= cx + step; x++) {
        const edge = y === 128 || y === 134 || y === 122;
        const joint = (x + (y > 133 ? 8 : 0)) % 14 === 0;
        const v = edge ? 0.80 : (joint ? 0.25 : 0.60 - (y - 122) * 0.015 - (x - cx) * 0.002);
        setB(x, y, pick(stoneRamp, v, x, y, 0.25));
      }
    }

    // Interior warm shadowed garden floor & slatted honey-oak curving benches
    rectB(cx - 44, 106, 88, 16, (x, y) => {
      const back = y < 114;
      return pick(benchRamp, back ? 0.34 : 0.56 - (y - 114) * 0.04, x, y, 0.2);
    });
    // Crisp bench plank slits inside pavilion
    for (const bx of [cx - 38, cx + 10]) {
      rectB(bx, 109, 28, 3, benchRamp[3]);
      rectB(bx, 113, 28, 3, benchRamp[2]);
    }

    // White Victorian balustrade railings between outer pillars (left & right wings)
    for (const [rx0, rx1] of [[cx - 43, cx - 18], [cx + 18, cx + 43]]) {
      rectB(rx0, 104, rx1 - rx0 + 1, 3, whiteRamp[4]);
      rectB(rx0, 119, rx1 - rx0 + 1, 3, whiteRamp[2]);
      for (let bx = rx0 + 3; bx < rx1; bx += 5) {
        rectB(bx, 107, 2, 12, whiteRamp[3]);
      }
    }

    // Back inner columns (slightly darker for atmospheric depth)
    for (const px of [cx - 24, cx + 24]) {
      rectB(px - 2, 68, 4, 54, (x, y) => pick(whiteRamp, 0.42 - (x - px) * 0.08, x, y, 0.15));
    }

    // 4 front fluted white pillars with turned capitals & bases
    for (const px of [cx - 44, cx - 16, cx + 16, cx + 44]) {
      rectB(px - 3, 68, 6, 54, (x, y) => {
        const u = (x - px) / 3;
        return pick(whiteRamp, 0.46 + 0.52 * (-0.55 * u + 0.65), x, y, 0.18);
      });
      rectB(px - 5, 68, 10, 4, whiteRamp[3]);
      rectB(px - 5, 119, 10, 4, whiteRamp[2]);
    }

    // Delicate arched decorative white lattice spandrels across eaves
    for (const [x0, x1] of [[cx - 44, cx - 16], [cx - 16, cx + 16], [cx + 16, cx + 44]]) {
      const mid = (x0 + x1) * 0.5;
      const hw = (x1 - x0) * 0.5;
      for (let x = x0; x <= x1; x++) {
        const u = (x - mid) / hw;
        const archY = 72 + Math.round((1 - Math.sqrt(Math.max(0, 1 - u * u))) * 9);
        for (let y = 68; y <= archY; y++) {
          setB(x, y, y === archY ? whiteRamp[1] : whiteRamp[3]);
        }
      }
    }

    // White scalloped fascia trim cornice beneath green hexagonal roof
    rectB(cx - 58, 63, 116, 6, (x, y) => pick(whiteRamp, 0.78 - (y - 63) * 0.12 - (x - cx) * 0.002, x, y, 0.2));

    // Steep hexagonal emerald-and-sage shingled pavilion roof (y: 28..64)
    for (let y = 29; y <= 63; y++) {
      const t = (y - 29) / 34;
      const hw = Math.round(7 + t * 53);
      const row = Math.floor((y - 29) / 5);
      const ry = (y - 29) % 5;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / Math.max(1, hw);
        // 3 distinct visible hexagonal roof facets with ridge ribs
        const facet = u < -0.34 ? 0 : u < 0.34 ? 1 : 2;
        const ridgeRib = Math.abs(Math.abs(u) - 0.34) < 0.035;
        let v = facet === 0 ? 0.74 : facet === 1 ? 0.56 : 0.34;
        v += (1 - t) * 0.12 - (ry === 4 ? 0.22 : (ry === 0 ? 0.1 : 0));
        v += (hash(Math.floor((x + row * 3) / 7), row) - 0.5) * 0.14;
        if (ridgeRib) v += 0.22;
        setB(x, y, pick(roofRamp, v, x, y, 0.26));
      }
    }
    // Ornate golden spire finial at peak apex
    rectB(cx - 2, 23, 5, 7, goldRamp[2]);
    rectB(cx - 1, 14, 3, 10, (x, y) => x === cx ? goldRamp[3] : goldRamp[1]);
    rectB(cx - 4, 21, 9, 3, goldRamp[3]);

    // Selective dark slate-pine contour
    const tmp = new Uint32Array(baseBuf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (baseMask[i]) continue;
        if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
          tmp[i] = outDark;
        }
      }
    }
    baseBuf.set(tmp);
  })();

  function drawShrub(scx, scy, sway, seed) {
    for (let dy = -12; dy <= 10; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const px = Math.round(scx + dx + (dy < 0 ? sway : sway * 0.3));
        const py = scy + dy;
        const d = Math.hypot(dx / 12.5, dy / 10) + (hash(dx + seed, dy * 3) - 0.5) * 0.35;
        if (d > 1.0) continue;
        const l = 0.62 - dy * 0.032 - dx * 0.015 + (hash((dx + seed) >> 1, dy >> 1) - 0.5) * 0.24;
        if (d > 0.86) out[py * N + px] = outDark;
        else out[py * N + px] = pick(leafRamp, l, px, py, 0.25);
      }
    }
    // Tiny garden blossom dots on swaying bush
    out[(scy - 3) * N + Math.round(scx - 4 + sway)] = hex("#ffd4e6");
    out[(scy + 1) * N + Math.round(scx + 5 + sway * 0.6)] = hex("#fff0a8");
  }

  return function(frame = 0) {
    out.set(baseBuf);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Softly swaying flanking garden shrubs
    drawShrub(30, 129, Math.sin(ph) * 1.4, 11);
    drawShrub(134, 129, Math.sin(ph + 1.2) * 1.4, 29);

    // Gleaming golden finial sparkle twinkle on roof peak
    const sr = Math.round(2 + Math.abs(Math.sin(ph * 2)) * 5.5);
    for (let i = -sr; i <= sr; i++) {
      const c = Math.abs(i) < sr * 0.4 ? hex("#ffffff") : goldRamp[3];
      if (cx + i >= 4 && cx + i <= N - 5) out[16 * N + cx + i] = c;
      if (16 + i >= 4 && 16 + i <= N - 5) out[(16 + i) * N + cx] = c;
    }

    // Drifting sunlit blossom/pollen motes
    for (let i = 0; i < 3; i++) {
      const p = (t + i * 0.33) % 1;
      const mx = Math.round(38 + p * 86 + Math.sin(p * Math.PI * 4 + i) * 6);
      const my = Math.round(78 + Math.sin(p * Math.PI * 2 + i * 2) * 18);
      if (mx > 12 && mx < N - 12 && my > 40 && my < 120) {
        out[my * N + mx] = hex("#fff7d6");
        out[my * N + mx + 1] = hex("#ffd4e8");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_park_gazebo_hi;
},
function(){
const bld_greenhouse_small_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * (d || 0.3)), 0, ramp.length - 1)];
  }

  const brickRamp = [hex("#4d2318"), hex("#733824"), hex("#994f32"), hex("#be6b44"), hex("#d98b5e")];
  const glassRamp = [hex("#7cb3cf"), hex("#a2d2e8"), hex("#c7e7f5"), hex("#e2f4fc"), hex("#f5fbff")];
  const frameRamp = [hex("#8896ab"), hex("#b2bfd1"), hex("#d5deeb"), hex("#eff3f8"), hex("#ffffff")];
  const stoneRamp = [hex("#555a66"), hex("#777d8c"), hex("#9ea4b2"), hex("#c6cbd6")];
  const woodRamp = [hex("#543018"), hex("#7a4a24"), hex("#a86a38")];
  const leafRamp = [hex("#194022"), hex("#296b34"), hex("#439947"), hex("#6ec464"), hex("#a4e687")];
  const bloomCols = [hex("#ff6a8c"), hex("#ffcf44"), hex("#ff8e52"), hex("#e88cff")];
  const potCol = hex("#b85834");
  const potLit = hex("#de7d52");
  const outDark = hex("#26303d");

  function setB(x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) {
      baseBuf[y * N + x] = c;
      baseMask[y * N + x] = 1;
    }
  }
  function rectB(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setB(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }

  (function buildGreenhouse() {
    // Low stone foundation curb (x: 19..145, y: 134..143)
    rectB(19, 134, 126, 9, (x, y) => {
      const joint = (x + ((y > 138) ? 10 : 0)) % 18 === 0 || y === 138;
      return joint ? stoneRamp[0] : pick(stoneRamp, 0.68 - (y - 134) * 0.04, x, y, 0.25);
    });

    // Brick knee wall left and right of central French door (y: 112..134)
    for (const [bx0, bw] of [[24, 46], [96, 44]]) {
      for (let y = 112; y < 134; y++) {
        const ly = y - 112;
        const row = Math.floor(ly / 5);
        for (let x = bx0; x < bx0 + bw; x++) {
          const lx = x - bx0 + (row & 1) * 5;
          if (ly % 5 === 4 || lx % 10 === 9) {
            setB(x, y, hex("#3a1b14"));
            continue;
          }
          const j = (hash(Math.floor(lx / 10), row) - 0.5) * 0.26;
          setB(x, y, pick(brickRamp, 0.60 - (ly % 5) * 0.04 + j - (x - 24) * 0.002, x, y, 0.28));
        }
      }
      // Stone sill capping knee wall
      rectB(bx0 - 2, 109, bw + 4, 4, (x, y) => pick(stoneRamp, 0.85 - (y - 109) * 0.14, x, y, 0.2));
    }

    // Glazed translucent-looking main conservatory wall bays (x: 24..140, y: 66..109)
    rectB(24, 66, 116, 43, (x, y) => {
      const d = (x - 24) / 116 * 0.22 + (y - 66) / 43 * 0.25;
      return pick(glassRamp, 0.72 - d, x, y, 0.3);
    });

    // Glazed pitched glass roof slope (y: 30..66)
    for (let y = 30; y <= 66; y++) {
      const t = (y - 30) / 36;
      const lx0 = Math.round(52 - t * 32);
      const lx1 = Math.round(112 + t * 32);
      for (let x = lx0; x <= lx1; x++) {
        const u = (x - lx0) / Math.max(1, lx1 - lx0);
        // Subtle sunlit diagonal tint across sloped panes
        const slope = 0.82 - u * 0.24 - t * 0.14;
        setB(x, y, pick(glassRamp, slope, x, y, 0.3));
      }
    }

    // Wooden potting benches & lush potted plants visible inside the glass!
    rectB(26, 98, 42, 4, woodRamp[1]);
    rectB(98, 98, 40, 4, woodRamp[1]);
    rectB(26, 84, 42, 3, woodRamp[0]);
    rectB(98, 84, 40, 3, woodRamp[0]);

    function drawPotPlant(pcx, pby, rLeaf, bloomColor, tall) {
      // Terracotta pot
      for (let dy = -8; dy <= 0; dy++) {
        const hw = Math.round(4 + (-dy) * 0.28);
        for (let dx = -hw; dx <= hw; dx++) {
          setB(pcx + dx, pby + dy, dx < 0 ? potLit : potCol);
        }
      }
      // Lush leafy crown
      const ly0 = pby - 8 - rLeaf - tall;
      for (let y = ly0; y <= pby - 6; y++) {
        for (let x = pcx - rLeaf - 2; x <= pcx + rLeaf + 2; x++) {
          const d = Math.hypot((x - pcx) / (rLeaf + 1.5), (y - (ly0 + rLeaf)) / (rLeaf + tall * 0.6));
          if (d <= 1.0 + (hash(x, y) - 0.5) * 0.25) {
            setB(x, y, pick(leafRamp, 0.72 - (y - ly0) * 0.045 - (x - pcx) * 0.02, x, y, 0.24));
          }
        }
      }
      if (bloomColor) {
        setB(pcx - 2, ly0 + 3, bloomColor);
        setB(pcx - 1, ly0 + 3, hex("#fff8c8"));
        setB(pcx + 2, ly0 + 5, bloomColor);
      }
    }
    drawPotPlant(34, 98, 6, bloomCols[0], 3);
    drawPotPlant(49, 98, 7, bloomCols[1], 1);
    drawPotPlant(62, 98, 5, bloomCols[2], 2);
    drawPotPlant(107, 98, 6, bloomCols[3], 2);
    drawPotPlant(121, 98, 7, bloomCols[0], 3);
    drawPotPlant(133, 98, 5, bloomCols[1], 0);
    // Upper shelf trailing ferns
    drawPotPlant(42, 84, 5, null, 2);
    drawPotPlant(118, 84, 5, bloomCols[2], 1);

    // Tall lush palm/ivy silhouette visible behind the centered French door
    for (let y = 78; y <= 112; y++) {
      const swayX = Math.sin(y * 0.14) * 3;
      for (let dx = -8; dx <= 8; dx++) {
        if (Math.hypot(dx / 8, (y - 95) / 17) < 0.85 + (hash(dx, y) - 0.5) * 0.2) {
          setB(Math.round(83 + swayX + dx), y, pick(leafRamp, 0.42 - dx * 0.02, 83 + dx, y, 0.22));
        }
      }
    }

    // Crisp white painted iron/wood structural mullions & roof glazing ribs
    for (let y = 30; y <= 66; y++) {
      const t = (y - 30) / 36;
      const lx0 = Math.round(52 - t * 32);
      const lx1 = Math.round(112 + t * 32);
      rectB(lx0, y, 4, 1, frameRamp[4]);
      rectB(lx1 - 3, y, 4, 1, frameRamp[2]);
      // Sloped vertical roof glazing mullions
      for (let k = 1; k < 5; k++) {
        const mx = Math.round(lx0 + (lx1 - lx0) * (k / 5));
        rectB(mx, y, 2, 1, frameRamp[3]);
      }
    }
    // Roof ridge crest & ornate ridge vent cap
    rectB(50, 26, 64, 5, (x, y) => pick(frameRamp, 0.86 - (y - 26) * 0.12, x, y, 0.2));
    for (let rx = 56; rx <= 108; rx += 10) {
      rectB(rx, 22, 2, 4, frameRamp[4]);
      setB(rx, 21, frameRamp[2]);
    }
    // Eaves gutter cornice bar
    rectB(19, 64, 126, 4, (x, y) => pick(frameRamp, 0.88 - (y - 64) * 0.16, x, y, 0.18));

    // Vertical wall structural frames & glazing bars
    for (const fx of [24, 46, 68, 96, 118, 138]) {
      rectB(fx, 66, 3, fx === 24 || fx === 138 ? 68 : 44, (x, y) => pick(frameRamp, 0.72 - (x - fx) * 0.12, x, y, 0.15));
    }
    rectB(24, 86, 116, 2, frameRamp[3]);

    // Centered white glazed French door (x: 70..96, y: 72..134)
    rectB(69, 72, 28, 62, (x, y) => {
      const border = x < 73 || x > 92 || y < 76 || y > 128 || (y > 110 && y < 114);
      if (border) return pick(frameRamp, 0.76 - (x - 69) * 0.008, x, y, 0.18);
      if (y > 113) return pick(frameRamp, 0.62 - (y - 113) * 0.015, x, y, 0.18);
      return 0; // skip overwriting glass interior
    });
    // Actually keep glass visible in door upper panes
    rectB(73, 76, 20, 35, (x, y) => {
      if (x === 82 || x === 83 || y === 93) return frameRamp[3];
      return pick(glassRamp, 0.62 - (y - 76) * 0.008 + (x < 82 ? 0.08 : -0.05), x, y, 0.25);
    });
    // Potted leafy sprout visible through door lower glass
    drawPotPlant(83, 111, 5, bloomCols[1], 1);
    // Brass door handle
    rectB(90, 108, 3, 4, hex("#e8be42"));
    // Front stone doorstep
    rectB(68, 134, 30, 5, stoneRamp[3]);

    // Selective dark steel-blue contour
    const tmp = new Uint32Array(baseBuf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (baseMask[i]) continue;
        if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
          tmp[i] = outDark;
        }
      }
    }
    baseBuf.set(tmp);
  })();

  function drawSparkle(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) < r * 0.45 ? hex("#ffffff") : hex("#c4f0ff");
      if (cx + i >= 4 && cx + i <= N - 5) out[cy * N + cx + i] = c;
      if (cy + i >= 4 && cy + i <= N - 5) out[(cy + i) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    out.set(baseBuf);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Sweeping glossy sunlight reflection bands across angled glass roof & wall panes
    const shine = ((t * 1.4) % 1.4 - 0.2) * 145 + 15;
    for (let y = 32; y <= 106; y++) {
      if (y >= 63 && y <= 68) continue;
      const sx = Math.round(shine - (y - 32) * 0.62);
      for (let dx = 0; dx < 5; dx++) {
        const x = sx + dx;
        if (x < 26 || x > 136) continue;
        const c = baseBuf[y * N + x];
        // Glint only on glass-colored light sky pixels
        const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        if (b > g && g > r && b > 175 && (dx < 3 || (x + y) % 2 === 0)) {
          out[y * N + x] = hex("#ffffff");
        }
      }
    }

    // Gentle sunlit leaf sparkle glints on potted plants inside
    drawSparkle(48, 42, 3 + Math.sin(ph) * 2.8);
    drawSparkle(114, 54, 3.2 + Math.sin(ph + 2.2) * 2.6);
    drawSparkle(36, 76, 2.5 + Math.sin(ph + 4.1) * 2.0);

    // Subtle floating sunlit golden pollen mote in center
    const mx = Math.round(82 + Math.sin(ph) * 6);
    const my = Math.round(88 + Math.cos(ph * 2) * 4);
    out[my * N + mx] = hex("#fff9d0");

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_greenhouse_small_hi;
},
function(){
const veh_blue_compact_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const bodyMask = new Uint8Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * (d || 0.3)), 0, ramp.length - 1)];
  }

  const carRamp = [hex("#0c2459"), hex("#123c8a"), hex("#195abf"), hex("#287fe8"), hex("#4aa6ff"), hex("#85caff"), hex("#d1ecff")];
  const glassRamp = [hex("#1f3a61"), hex("#34618f"), hex("#5896bd"), hex("#96d0eb"), hex("#dcf5ff"), hex("#ffffff")];
  const tireRamp = [hex("#161821"), hex("#262936"), hex("#3b4052"), hex("#545b70")];
  const rimRamp = [hex("#5e677a"), hex("#8b96ab"), hex("#bdc6d6"), hex("#e6ecf5"), hex("#ffffff")];
  const chromeCol = hex("#dce5f2");
  const headGlow = [hex("#e0981c"), hex("#ffd147"), hex("#fff5b8"), hex("#ffffff")];
  const tailRed = hex("#e83346");
  const outDark = hex("#0f1526");
  const puffBody = hex("#f7f9ff");
  const puffShade = hex("#cfd8ea");
  const puffOut = hex("#727e99");

  function setB(x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) {
      bodyBuf[y * N + x] = c;
      bodyMask[y * N + x] = 1;
    }
  }
  function inCarSilhouette(x, y) {
    // Facing LEFT: nose around x=18, rear hatch around x=136, roofline around y=46, skirt y=109
    if (x < 18 || x > 136 || y < 44 || y > 110) return false;
    // Lower main beltline body (curved rounded compact hatch nose & rear)
    if (y >= 76 && y <= 109) {
      let lx = 20, rx = 135;
      if (y < 88) {
        const u = (88 - y) / 12;
        lx += Math.pow(u, 1.5) * 14;
        rx -= Math.pow(u, 1.6) * 4;
      } else if (y > 102) {
        const u = (y - 102) / 7;
        lx += u * 3;
        rx -= u * 3;
      }
      if (x >= lx && x <= rx) return true;
    }
    // Rounded passenger cabin greenhouse dome (x: 42..130, y: 45..78)
    if (y >= 45 && y <= 78) {
      const t = (y - 45) / 33;
      // Swept forward windshield slope + rounded compact hatch back
      const lx = Math.round(70 - Math.pow(t, 0.85) * 32);
      const rx = Math.round(108 + Math.pow(t, 0.72) * 23);
      if (x >= lx && x <= rx) return true;
    }
    return false;
  }

  // Build static glossy blue hatchback body
  (function buildCar() {
    for (let y = 44; y <= 112; y++) {
      for (let x = 16; x <= 138; x++) {
        if (!inCarSilhouette(x, y)) continue;
        // Clearcoat curved automotive shading from top-left
        const u = (x - 77) / 60;
        const v = (y - 77) / 35;
        let light = 0.56 - v * 0.44 - u * 0.14;
        // Crisp sunlit clearcoat reflection belt ribbon across door flank
        if (y >= 82 && y <= 88) light += 0.24;
        else if (y > 88 && y <= 94) light -= 0.18;
        if (y < 52) light += 0.26;
        if (y > 102) light -= 0.22;
        setB(x, y, pick(carRamp, light, x, y, 0.26));
      }
    }

    // Arched side cabin glazing & windshield glass
    for (let y = 51; y <= 76; y++) {
      const t = (y - 51) / 25;
      const lx = Math.round(72 - Math.pow(t, 0.85) * 27);
      const rx = Math.round(108 + Math.pow(t, 0.75) * 18);
      for (let x = lx; x <= rx; x++) {
        // B-pillar divider & door frame mullions
        if (Math.abs(x - 84) <= 2 || Math.abs(x - 110) <= 1) {
          setB(x, y, carRamp[0]);
          continue;
        }
        // Subtle seat headrest silhouette inside cabin
        const inSeat = (y >= 63 && ((x >= 68 && x <= 77) || (x >= 96 && x <= 105)));
        if (inSeat) {
          setB(x, y, hex("#1c2b47"));
          continue;
        }
        // Crisp diagonal sky reflection sheen streaks on glass
        const diag = Math.abs(((x - lx) * 0.65 + (y - 51)) - 22);
        const glint = diag < 5.5 ? 0.30 : (diag < 11 ? 0.12 : 0);
        setB(x, y, pick(glassRamp, 0.62 - t * 0.26 + glint, x, y, 0.2));
      }
    }

    // Panel seam lines (door outline & hood crease)
    for (let y = 76; y <= 106; y++) setB(84, y, carRamp[0]);
    for (let y = 76; y <= 102; y++) setB(44, y, carRamp[0]);
    // Chrome silver door handle
    for (let x = 72; x <= 79; x++) {
      setB(x, 83, chromeCol);
      setB(x, 84, rimRamp[1]);
    }
    // Side mirror pod
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 16) setB(54 + dx, 73 + dy, dy < 0 ? carRamp[4] : carRamp[1]);
      }
    }
    // Chrome side trim molding strip
    for (let x = 44; x <= 116; x++) {
      setB(x, 96, chromeCol);
      setB(x, 97, rimRamp[0]);
    }

    // Front glowing round headlight on left nose
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -4; dx <= 5; dx++) {
        if ((dx * dx) / 20 + (dy * dy) / 36 <= 1.0) {
          setB(23 + dx, 89 + dy, pick(headGlow, 0.92 - Math.abs(dy) * 0.08, 23 + dx, 89 + dy, 0.18));
        }
      }
    }
    // Front & rear sculpted dark bumpers
    for (let x = 18; x <= 32; x++) {
      for (let y = 101; y <= 108; y++) setB(x, y, tireRamp[y < 103 ? 3 : 1]);
    }
    for (let x = 128; x <= 137; x++) {
      for (let y = 100; y <= 108; y++) setB(x, y, tireRamp[y < 102 ? 3 : 1]);
    }
    // Ruby taillight on rear right
    for (let y = 80; y <= 92; y++) {
      for (let x = 130; x <= 135; x++) {
        setB(x, y, y < 84 ? hex("#ff8e70") : tailRed);
      }
    }
    // Exhaust pipe stub
    for (let x = 136; x <= 141; x++) {
      setB(x, 106, tireRamp[2]);
      setB(x, 107, tireRamp[0]);
    }

    // Dark recessed wheel wells cut out over axle positions (44, 107) and (111, 107)
    for (const wx of [44, 111]) {
      for (let y = 86; y <= 112; y++) {
        for (let x = wx - 21; x <= wx + 21; x++) {
          const d = Math.hypot(x - wx, y - 107);
          if (d <= 20.5 && inCarSilhouette(x, y)) {
            setB(x, y, d > 18 ? carRamp[0] : hex("#0e1018"));
          }
        }
      }
    }

    // Selective dark navy contour
    const tmp = new Uint32Array(bodyBuf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (bodyMask[i]) continue;
        if (bodyMask[i - 1] || bodyMask[i + 1] || bodyMask[i - N] || bodyMask[i + N]) {
          tmp[i] = outDark;
        }
      }
    }
    bodyBuf.set(tmp);
  })();

  function drawWheel(cx, cy, rot) {
    const R = 17.5;
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const d = Math.hypot(dx, dy);
        const px = cx + dx, py = cy + dy;
        if (px < 3 || py < 3 || px > N - 4 || py > N - 4) continue;
        if (d > R + 1.2) continue;
        if (d > R) {
          out[py * N + px] = outDark;
          continue;
        }
        const ang = Math.atan2(dy, dx);
        if (d > 11.2) {
          // Chunky rotating rubber tire with radial tread notches
          const tread = Math.sin((ang + rot) * 10) > 0.35 && d > 15.2;
          const v = 0.56 - (dy / R) * 0.28 + (tread ? -0.22 : 0);
          out[py * N + px] = pick(tireRamp, v, px, py, 0.2);
        } else if (d > 3.5) {
          // Spinning gleaming 5-spoke silver alloy rim
          const spoke = Math.cos((ang + rot) * 5);
          if (d > 9.6 || spoke > 0.22) {
            out[py * N + px] = pick(rimRamp, 0.72 - (dy / 12) * 0.26, px, py, 0.18);
          } else {
            out[py * N + px] = tireRamp[0];
          }
        } else {
          // Center chrome hubcap nut
          out[py * N + px] = d < 1.8 ? rimRamp[4] : rimRamp[2];
        }
      }
    }
  }

  function drawPuff(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const px = cx + dx, py = cy + dy;
        if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
        const d = Math.hypot(dx, dy);
        if (d <= r - 0.1) out[py * N + px] = dy > r * 0.28 ? puffShade : puffBody;
        else if (d <= r + 0.9 && !out[py * N + px]) out[py * N + px] = puffOut;
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Lively compact car engine bounce
    const bounce = Math.round(Math.sin(ph * 4) * 1.8);
    // Shift entire body vertically by bounce
    for (let y = 10; y < N - 10; y++) {
      const sy = y - bounce;
      if (sy < 0 || sy >= N) continue;
      const dstRow = y * N;
      const srcRow = sy * N;
      for (let x = 10; x < N - 10; x++) {
        const c = bodyBuf[srcRow + x];
        if (c) out[dstRow + x] = c;
      }
    }

    // Little wobbling roof radio antenna on rear roof
    const antSway = Math.sin(ph * 2) * 3;
    for (let i = 0; i < 12; i++) {
      const ax = Math.round(115 + i * 0.75 + (i / 12) * antSway);
      const ay = 44 + bounce - i;
      out[ay * N + ax] = outDark;
      out[ay * N + ax + 1] = rimRamp[2];
    }
    const tipX = Math.round(124 + antSway), tipY = 32 + bounce;
    out[tipY * N + tipX] = headGlow[1];

    // Counter-clockwise spinning wheels (moving left!)
    const rot = -t * Math.PI * 4;
    drawWheel(44, 108, rot);
    drawWheel(111, 108, rot);

    // Subtle soft dark contact shadow strip on ground beneath tires
    for (let x = 28; x <= 128; x++) {
      const distEdge = Math.min(x - 28, 128 - x);
      const row = 127;
      if (!out[row * N + x] && distEdge > 2) out[row * N + x] = bayer4(x, row) < Math.min(1, distEdge / 20) ? hex("#38425e") : 0;
    }

    // Outlined cute exhaust puffs billowing backward off tailpipe
    for (let i = 0; i < 3; i++) {
      const p = (t * 2 + i * 0.33) % 1;
      const px = 141 + p * 12;
      const py = 104 - p * 8 + bounce * 0.4;
      const pr = p < 0.65 ? 2.5 + p * 4.5 : (1 - p) / 0.35 * 5.0;
      if (px < N - 7) drawPuff(px, py, pr);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_blue_compact_hi;
},
function(){
const veh_pickup_truck_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const bodyMask = new Uint8Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * (d || 0.3)), 0, ramp.length - 1)];
  }

  const greenRamp = [hex("#0e3820"), hex("#185932"), hex("#248046"), hex("#36a65a"), hex("#5ccc78"), hex("#96eb9f")];
  const glassRamp = [hex("#243f5c"), hex("#3e6a8f"), hex("#669ec2"), hex("#a2d6ee"), hex("#e4f7ff")];
  const crateRamp = [hex("#452512"), hex("#6e3d1e"), hex("#99592e"), hex("#c27b44"), hex("#e0a064")];
  const tireRamp = [hex("#14161e"), hex("#252836"), hex("#3a3e50"), hex("#535970")];
  const rimRamp = [hex("#60677a"), hex("#8e97ab"), hex("#bfc7d6"), hex("#edf2f8")];
  const chromeCol = hex("#e0e7f2");
  const outDark = hex("#0f1a16");
  const ropeCol = hex("#c9a255");
  const headCol = hex("#ffe870");
  const tailCol = hex("#e63242");

  function setB(x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) {
      bodyBuf[y * N + x] = c;
      bodyMask[y * N + x] = 1;
    }
  }
  function rectB(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setB(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }

  (function buildTruck() {
    // Rugged wooden cargo crates stacked inside open flatbed rear (x: 88..132, y: 58..82)
    function drawCrate(cx0, cy0, cw, ch) {
      rectB(cx0, cy0, cw, ch, (x, y) => {
        const rim = x < cx0 + 3 || x >= cx0 + cw - 3 || y < cy0 + 3 || y >= cy0 + ch - 3;
        const diag = Math.abs((x - cx0) / cw - (y - cy0) / ch) < 0.14;
        const plank = (y - cy0) % 5 === 4;
        let v = rim ? 0.62 : (diag ? 0.56 : 0.44 - (plank ? 0.2 : 0));
        v += (hash(x >> 2, y) - 0.5) * 0.14;
        return pick(crateRamp, v, x, y, 0.24);
      });
      // Corner iron brackets
      rectB(cx0, cy0, 3, 3, tireRamp[2]);
      rectB(cx0 + cw - 3, cy0, 3, 3, tireRamp[2]);
    }
    drawCrate(89, 57, 22, 23);
    drawCrate(112, 60, 20, 20);
    // Strapped diagonal hemp tie-down rope over crates
    for (let i = 0; i < 42; i++) {
      const rx = 89 + i;
      const ry = 60 + Math.round(i * 0.42);
      setB(rx, ry, ropeCol);
      setB(rx, ry + 1, hex("#7d5c20"));
    }

    // Main sturdy green hood, door, & rear flatbed panels (facing LEFT)
    // Lower flatbed + nose body (x: 16..138, y: 74..108)
    for (let y = 74; y <= 108; y++) {
      const lx = y < 80 ? 19 : 16;
      const rx = y > 102 ? 136 : 138;
      for (let x = lx; x <= rx; x++) {
        const v = (y - 74) / 34;
        let light = 0.68 - v * 0.42 - (x - 16) * 0.0012;
        if (y >= 78 && y <= 84) light += 0.22; // crisp sunlit fender belt highlight
        else if (y > 84 && y <= 90) light -= 0.14;
        setB(x, y, pick(greenRamp, light, x, y, 0.24));
      }
    }

    // Tall flat-topped utility cab (x: 46..87, y: 45..76)
    for (let y = 45; y <= 76; y++) {
      const t = (y - 45) / 31;
      const lx = Math.round(58 - t * 14);
      for (let x = lx; x <= 87; x++) {
        let light = 0.72 - t * 0.30;
        if (y < 50) light += 0.22;
        setB(x, y, pick(greenRamp, light, x, y, 0.22));
      }
    }
    // Cab side glass + sloped windshield
    for (let y = 51; y <= 71; y++) {
      const t = (y - 51) / 20;
      const lx = Math.round(60 - t * 11);
      for (let x = lx; x <= 81; x++) {
        const sheen = Math.abs((x - lx) + (y - 51) * 0.7 - 14) < 4.5 ? 0.30 : 0;
        setB(x, y, pick(glassRamp, 0.65 - t * 0.25 + sheen, x, y, 0.2));
      }
    }
    // Door seam, metallic mirror, & chrome handle
    rectB(44, 74, 1, 30, greenRamp[0]);
    rectB(83, 74, 1, 30, greenRamp[0]);
    rectB(72, 81, 7, 2, chromeCol);
    rectB(53, 66, 5, 7, (x, y) => x < 55 ? rimRamp[3] : rimRamp[0]);
    // Flatbed side lip chrome rail
    rectB(88, 73, 50, 3, (x, y) => pick(greenRamp, 0.85 - (y - 73) * 0.2, x, y, 0.15));

    // Rugged chrome front grille & bumper + bright round headlight
    rectB(14, 96, 12, 10, (x, y) => y < 99 ? chromeCol : rimRamp[0]);
    rectB(130, 98, 10, 9, (x, y) => y < 100 ? chromeCol : rimRamp[0]);
    rectB(16, 80, 6, 11, (x, y) => y < 84 ? hex("#fff9d0") : headCol);
    // Rear ruby brake lamp
    rectB(133, 79, 5, 11, (x, y) => y < 83 ? hex("#ff9680") : tailCol);
    // Underbody exhaust pipe
    rectB(136, 105, 6, 3, tireRamp[2]);

    // Deep dark recessed off-road wheel arches
    for (const wx of [40, 112]) {
      for (let y = 84; y <= 112; y++) {
        for (let x = wx - 22; x <= wx + 22; x++) {
          const d = Math.hypot(x - wx, y - 107);
          if (d <= 21.5 && bodyMask[y * N + x]) {
            setB(x, y, d > 19 ? greenRamp[0] : hex("#0b0d14"));
          }
        }
      }
    }

    // Selective dark pine outline
    const tmp = new Uint32Array(bodyBuf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (bodyMask[i]) continue;
        if (bodyMask[i - 1] || bodyMask[i + 1] || bodyMask[i - N] || bodyMask[i + N]) {
          tmp[i] = outDark;
        }
      }
    }
    bodyBuf.set(tmp);
  })();

  function drawOffroadWheel(cx, cy, rot) {
    const R = 19;
    for (let dy = -20; dy <= 20; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const d = Math.hypot(dx, dy);
        const px = cx + dx, py = cy + dy;
        if (d > R + 1.2) continue;
        if (d > R) {
          out[py * N + px] = outDark;
          continue;
        }
        const ang = Math.atan2(dy, dx);
        if (d > 11.4) {
          const lug = Math.sin((ang + rot) * 12) > 0.25 && d > 15.8;
          const v = 0.56 - (dy / R) * 0.26 + (lug ? -0.26 : 0);
          out[py * N + px] = pick(tireRamp, v, px, py, 0.2);
        } else if (d > 4.0) {
          const spoke = Math.cos((ang + rot) * 6);
          if (d > 9.8 || spoke > 0.22) {
            out[py * N + px] = pick(rimRamp, 0.72 - (dy / 12) * 0.26, px, py, 0.18);
          } else {
            out[py * N + px] = tireRamp[0];
          }
        } else {
          out[py * N + px] = d < 2.0 ? rimRamp[3] : rimRamp[1];
        }
      }
    }
  }

  function drawPuff(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const px = cx + dx, py = cy + dy;
        if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
        const d = Math.hypot(dx, dy);
        if (d <= r - 0.1) out[py * N + px] = dy > r * 0.25 ? hex("#ced6e2") : hex("#f5f8fc");
        else if (d <= r + 0.9 && !out[py * N + px]) out[py * N + px] = hex("#6c748a");
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Sturdy truck chug bounce
    const bounce = Math.round(Math.sin(ph * 4) * 1.9);
    for (let y = 10; y < N - 10; y++) {
      const sy = y - bounce;
      if (sy < 0 || sy >= N) continue;
      for (let x = 10; x < N - 10; x++) {
        const c = bodyBuf[sy * N + x];
        if (c) out[y * N + x] = c;
      }
    }

    // Rugged spinning off-road tires (counter-clockwise moving left)
    const rot = -t * Math.PI * 4;
    drawOffroadWheel(40, 108, rot);
    drawOffroadWheel(112, 108, rot);

    // Subtle ground contact shadow
    for (let x = 22; x <= 132; x++) {
      if (!out[128 * N + x] && bayer4(x, 128) < 0.72) out[128 * N + x] = hex("#323d3a");
    }

    // Trailing chunky diesel exhaust puffs
    for (let i = 0; i < 3; i++) {
      const p = (t * 2 + i * 0.33) % 1;
      const px = 142 + p * 11;
      const py = 103 - p * 9;
      const pr = p < 0.68 ? 2.6 + p * 4.4 : (1 - p) / 0.32 * 5.0;
      if (px < N - 7) drawPuff(px, py, pr);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_pickup_truck_hi;
},
function(){
const veh_scooter_mint_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const bodyMask = new Uint8Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * (d || 0.3)), 0, ramp.length - 1)];
  }

  const mintRamp = [hex("#165950"), hex("#228575"), hex("#38b59c"), hex("#62d6ba"), hex("#9cebd5"), hex("#d6faf0")];
  const seatRamp = [hex("#593a24"), hex("#8c6240"), hex("#bd8e64"), hex("#e3bf94"), hex("#f5dec0")];
  const chromeRamp = [hex("#5f6a7a"), hex("#94a1b5"), hex("#ccd5e3"), hex("#f2f6fc"), hex("#ffffff")];
  const tireRamp = [hex("#161821"), hex("#272b38"), hex("#3d4254"), hex("#575e73")];
  const creamWall = hex("#ebe3d0");
  const headGlow = [hex("#e0961c"), hex("#ffd447"), hex("#fff6bd"), hex("#ffffff")];
  const tailCol = hex("#eb384a");
  const outDark = hex("#102926");

  function setB(x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) {
      bodyBuf[y * N + x] = c;
      bodyMask[y * N + x] = 1;
    }
  }
  function rectB(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setB(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }

  (function buildScooter() {
    // Rear chrome mirror stalk & round mirror (top-left above handlebar)
    for (let i = 0; i < 16; i++) {
      const mx = Math.round(58 + i * 0.48);
      const my = 44 - i;
      setB(mx, my, chromeRamp[2]);
      setB(mx + 1, my, chromeRamp[0]);
    }
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 7, dy / 6);
        if (d <= 1.0) {
          setB(67 + dx, 27 + dy, d > 0.78 ? chromeRamp[2] : (dx + dy < -2 ? hex("#dcf7ff") : hex("#79bdd9")));
        }
      }
    }

    // Sweeping glossy pastel-mint legshield fairing & steering column (facing LEFT)
    for (let y = 44; y <= 106; y++) {
      const t = (y - 44) / 62;
      // Front curved belly
      const lx = Math.round(45 - Math.sin(t * Math.PI * 0.85) * 10);
      const rx = Math.round(56 + t * 14);
      for (let x = lx; x <= rx; x++) {
        const u = (x - lx) / Math.max(1, rx - lx);
        let light = 0.76 - u * 0.34 - t * 0.14;
        if (u > 0.12 && u < 0.36 && t > 0.15 && t < 0.85) light += 0.22; // glossy curve highlight
        setB(x, y, pick(mintRamp, light, x, y, 0.24));
      }
    }

    // Step-through footboard deck (x: 56..86, y: 100..109)
    rectB(56, 100, 32, 9, (x, y) => y < 103 ? tireRamp[2] : pick(mintRamp, 0.45 - (y - 103) * 0.04, x, y, 0.2));

    // Rounded bulbous vintage rear mint cowl body (x: 78..134, y: 72..108)
    for (let y = 72; y <= 108; y++) {
      for (let x = 78; x <= 134; x++) {
        const u = (x - 106) / 28;
        const v = (y - 90) / 18;
        if (u * u * 0.85 + v * v > 1.0 && !(x < 106 && y > 88)) continue;
        let light = 0.68 - v * 0.34 - u * 0.16;
        if (v < -0.25 && v > -0.65 && u > -0.6 && u < 0.45) light += 0.24; // glossy highlight ribbon
        setB(x, y, pick(mintRamp, light, x, y, 0.25));
      }
    }
    // Chrome decorative trim strip sweeping along rear cowl
    for (let x = 86; x <= 126; x++) {
      const ty = Math.round(92 + (x - 86) * 0.06);
      setB(x, ty, chromeRamp[4]);
      setB(x, ty + 1, chromeRamp[1]);
    }

    // Plump stitched warm-cream / tan leather saddle seat (x: 76..126, y: 58..74)
    for (let y = 58; y <= 75; y++) {
      for (let x = 76; x <= 126; x++) {
        const u = (x - 101) / 25;
        const v = (y - 66) / 8.5;
        if (u * u + v * v > 1.0) continue;
        const light = 0.72 - v * 0.32 - u * 0.14;
        setB(x, y, pick(seatRamp, light, x, y, 0.24));
      }
    }
    // Seam stitching line on saddle edge
    for (let x = 81; x <= 121; x += 4) setB(x, 69, seatRamp[0]);

    // Front handlebar hood, round chrome headlight bezel & dark rubber grip
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx / 10, dy / 9);
        if (d <= 1.0) setB(54 + dx, 48 + dy, pick(mintRamp, 0.78 - dy * 0.04 - dx * 0.02, 54 + dx, 48 + dy, 0.2));
      }
    }
    // Bright glowing vintage front headlight
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 5, dy / 7);
        if (d <= 1.0) {
          setB(44 + dx, 48 + dy, d > 0.76 ? chromeRamp[3] : pick(headGlow, 0.96 - Math.abs(dy) * 0.07, 44 + dx, 48 + dy, 0.15));
        }
      }
    }
    // Handlebar grip & chrome brake lever
    rectB(58, 43, 10, 5, tireRamp[1]);
    rectB(59, 43, 8, 1, tireRamp[3]);

    // Curved mint front mudguard fender hovering over front wheel
    for (let dy = -20; dy <= -4; dy++) {
      for (let dx = -19; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d >= 12.5 && d <= 20.5 && dy < -3) {
          setB(46 + dx, 110 + dy, pick(mintRamp, 0.76 + dy * 0.015 - dx * 0.012, 46 + dx, 110 + dy, 0.2));
        }
      }
    }

    // Rear chrome luggage grab-rail, ruby brake lamp & muffler pipe
    rectB(124, 67, 13, 3, chromeRamp[3]);
    rectB(126, 70, 3, 6, chromeRamp[1]);
    rectB(129, 78, 6, 8, (x, y) => y < 81 ? hex("#ff9680") : tailCol);
    // Exhaust muffler pipe tilted upward slightly behind rear wheel
    for (let i = 0; i < 20; i++) {
      const mx = 118 + i;
      const my = 109 - Math.round(i * 0.28);
      setB(mx, my, chromeRamp[3]);
      setB(mx, my + 1, chromeRamp[2]);
      setB(mx, my + 2, chromeRamp[0]);
    }

    // Selective dark teal-slate outline
    const tmp = new Uint32Array(bodyBuf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (bodyMask[i]) continue;
        if (bodyMask[i - 1] || bodyMask[i + 1] || bodyMask[i - N] || bodyMask[i + N]) {
          tmp[i] = outDark;
        }
      }
    }
    bodyBuf.set(tmp);
  })();

  function drawScooterWheel(cx, cy, rot) {
    const R = 14.5;
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx, dy);
        const px = cx + dx, py = cy + dy;
        if (d > R + 1.2) continue;
        if (d > R) {
          out[py * N + px] = outDark;
          continue;
        }
        const ang = Math.atan2(dy, dx);
        if (d > 10.6) {
          const tread = Math.sin((ang + rot) * 10) > 0.45 && d > 13.0;
          out[py * N + px] = pick(tireRamp, 0.56 - (dy / R) * 0.25 + (tread ? -0.2 : 0), px, py, 0.2);
        } else if (d > 8.6) {
          // Retro cream whitewall tire stripe!
          out[py * N + px] = creamWall;
        } else if (d > 3.2) {
          const spoke = Math.cos((ang + rot) * 5);
          out[py * N + px] = spoke > 0.25 ? chromeRamp[3] : chromeRamp[0];
        } else {
          out[py * N + px] = chromeRamp[4];
        }
      }
    }
  }

  function drawPuff(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const px = cx + dx, py = cy + dy;
        if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
        const d = Math.hypot(dx, dy);
        if (d <= r - 0.1) out[py * N + px] = dy > r * 0.25 ? hex("#d0ebe6") : hex("#f5fffc");
        else if (d <= r + 0.9 && !out[py * N + px]) out[py * N + px] = hex("#588a82");
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Lively retro scooter engine hum bounce
    const bounce = Math.round(Math.sin(ph * 6) * 1.4 + Math.cos(ph * 2) * 0.8);
    for (let y = 10; y < N - 10; y++) {
      const sy = y - bounce;
      if (sy < 0 || sy >= N) continue;
      for (let x = 10; x < N - 10; x++) {
        const c = bodyBuf[sy * N + x];
        if (c) out[y * N + x] = c;
      }
    }

    // Compact spinning whitewall wheels
    const rot = -t * Math.PI * 6;
    drawScooterWheel(46, 112, rot);
    drawScooterWheel(111, 112, rot);

    // Subtle ground contact shadow
    for (let x = 32; x <= 126; x++) {
      if (!out[128 * N + x] && bayer4(x, 128) < 0.65) out[128 * N + x] = hex("#304d49");
    }

    // Cute rhythmic mint-white exhaust puffs behind muffler
    for (let i = 0; i < 3; i++) {
      const p = (t * 2 + i * 0.33) % 1;
      const px = 140 + p * 12;
      const py = 102 - p * 10;
      const pr = p < 0.62 ? 2.4 + p * 4.2 : (1 - p) / 0.38 * 4.8;
      if (px < N - 7) drawPuff(px, py, pr);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_scooter_mint_hi;
},
function(){
const veh_city_bicycle_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint32Array(N * N);
  const frameMask = new Uint8Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * (d || 0.25)), 0, ramp.length - 1)];
  }

  const yellowRamp = [hex("#7a550c"), hex("#b58416"), hex("#e6b626"), hex("#ffd447"), hex("#ffea85"), hex("#fff7c2")];
  const basketRamp = [hex("#452610"), hex("#6b3c1b"), hex("#96582a"), hex("#bf783e"), hex("#dea060")];
  const leatherRamp = [hex("#3d2010"), hex("#63361c"), hex("#8c502a"), hex("#b57042")];
  const chromeRamp = [hex("#555d6e"), hex("#8a95ab"), hex("#c0c9d9"), hex("#e6ecf5"), hex("#ffffff")];
  const tireRamp = [hex("#161821"), hex("#262936"), hex("#3b4052"), hex("#545b70")];
  const creamWall = hex("#ede3cc");
  const outDark = hex("#261c14");
  const headGlow = hex("#fff5b8");
  const tailCol = hex("#e63242");

  function setB(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) {
      frameBuf[y * N + x] = c;
      frameMask[y * N + x] = 1;
    }
  }
  function drawTube(x0, y0, x1, y1, r, ramp) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const cx = x0 + (x1 - x0) * s;
      const cy = y0 + (y1 - y0) * s;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            setB(cx + dx, cy + dy, pick(ramp, 0.72 - (dx * 0.14 + dy * 0.22) / Math.max(1, r), Math.round(cx + dx), Math.round(cy + dy), 0.2));
          }
        }
      }
    }
  }

  function drawFender(cx, cy, a0, a1, rIn, rOut) {
    for (let y = cy - Math.ceil(rOut) - 1; y <= cy + Math.ceil(rOut) + 1; y++) {
      for (let x = cx - Math.ceil(rOut) - 1; x <= cx + Math.ceil(rOut) + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d < rIn || d > rOut) continue;
        const ang = Math.atan2(y - cy, x - cx);
        if (ang >= a0 && ang <= a1) {
          const u = (d - rIn) / (rOut - rIn);
          setB(x, y, pick(chromeRamp, 0.78 - Math.abs(u - 0.35) * 0.65 - (y - cy) * 0.008, x, y, 0.2));
        }
      }
    }
  }

  const fWx = 44, rWx = 118, wy = 104, bbX = 82, bbY = 105;

  (function buildBicycle() {
    // Silver polished chrome fenders curving over front and rear tires
    drawFender(fWx, wy, -Math.PI * 0.92, -Math.PI * 0.14, 24.5, 28.5);
    drawFender(rWx, wy, -Math.PI * 0.95, Math.PI * 0.06, 24.5, 28.5);

    // Chrome rear luggage rack over back fender + ruby reflector
    drawTube(96, 73, 140, 73, 1.9, chromeRamp);
    drawTube(98, 74, 118, wy, 1.4, chromeRamp);
    drawTube(134, 74, 118, wy, 1.4, chromeRamp);
    for (let y = 72; y <= 77; y++) {
      for (let x = 139; x <= 143; x++) setB(x, y, tailCol);
    }

    // Classic Japanese step-through pastel-yellow steel frame (mama-chari!)
    drawTube(fWx, wy, 56, 56, 2.2, yellowRamp); // front fork blade
    drawTube(52, 62, 58, 74, 3.0, yellowRamp); // head tube
    // Swept step-through curved down-tube
    for (let i = 0; i < 20; i++) {
      const t0 = i / 20, t1 = (i + 1) / 20;
      const p0x = 56 + t0 * 26, p0y = 70 + Math.pow(t0, 0.72) * 35;
      const p1x = 56 + t1 * 26, p1y = 70 + Math.pow(t1, 0.72) * 35;
      drawTube(p0x, p0y, p1x, p1y, 2.6, yellowRamp);
    }
    drawTube(56, 63, 94, 79, 2.0, yellowRamp); // mid step-through brace
    drawTube(98, 63, bbX, bbY, 2.6, yellowRamp); // seat tube
    drawTube(94, 75, rWx, wy, 1.9, yellowRamp); // seat stay
    drawTube(bbX, bbY, rWx, wy, 2.1, yellowRamp); // chain stay

    // Enclosed cream-yellow curved rear chain guard
    for (let x = bbX; x <= rWx; x++) {
      const u = (x - bbX) / (rWx - bbX);
      const half = 8.5 * (1 - u * 0.45);
      for (let dy = -Math.ceil(half); dy <= Math.ceil(half); dy++) {
        setB(x, bbY + dy, pick(yellowRamp, 0.74 - dy * 0.045, x, bbY + dy, 0.18));
      }
    }

    // Swept chrome handlebars, brown leather grip & shiny round bell
    drawTube(54, 62, 58, 43, 2.0, chromeRamp);
    drawTube(58, 43, 73, 45, 2.0, chromeRamp);
    drawTube(68, 44, 76, 46, 3.0, leatherRamp);
    // Silver bicycle bell
    for (let dy = -3; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 3.1) setB(59 + dx, 39 + dy, chromeRamp[dx < 0 && dy < 0 ? 4 : 2]);
      }
    }

    // Woven brown wicker/rattan front shopping basket on steel stays (x: 22..50, y: 49..71)
    drawTube(36, 71, fWx, wy, 1.2, chromeRamp);
    for (let y = 49; y <= 71; y++) {
      const t = (y - 49) / 22;
      const lx = Math.round(21 + t * 4);
      const rx = Math.round(51 - t * 2);
      for (let x = lx; x <= rx; x++) {
        const rim = y <= 51;
        const weave = ((x >> 1) + (y >> 1)) % 2 === 0;
        const v = rim ? 0.76 : (weave ? 0.62 : 0.36) - (x - 21) * 0.008;
        setB(x, y, pick(basketRamp, v, x, y, 0.2));
      }
    }
    // Cute vintage fork-mounted dynamo headlight
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -5; dx <= 4; dx++) {
        if (Math.hypot(dx / 5, dy / 4) <= 1.0) {
          setB(40 + dx, 76 + dy, dx < -1 ? headGlow : chromeRamp[2]);
        }
      }
    }

    // Spring-supported stitched brown leather saddle seat (x: 86..113, y: 50..62)
    drawTube(98, 63, 99, 58, 1.8, chromeRamp);
    for (let y = 51; y <= 60; y++) {
      for (let x = 86; x <= 113; x++) {
        const u = (x - 99.5) / 13.5;
        const v = (y - 55.5) / 4.5;
        const noseShape = x < 98 ? v * v * 1.6 : v * v * 0.9;
        if (u * u + noseShape > 1.0) continue;
        setB(x, y, pick(leatherRamp, 0.76 - v * 0.32 - u * 0.14, x, y, 0.2));
      }
    }

    // Selective dark espresso outline around static frame & basket
    const tmp = new Uint32Array(frameBuf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (frameMask[i]) continue;
        if (frameMask[i - 1] || frameMask[i + 1] || frameMask[i - N] || frameMask[i + N]) {
          tmp[i] = outDark;
        }
      }
    }
    frameBuf.set(tmp);
  })();

  function drawBikeWheel(cx, cy, rot) {
    const R = 23;
    for (let dy = -24; dy <= 24; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        const d = Math.hypot(dx, dy);
        const px = cx + dx, py = cy + dy;
        if (px < 3 || py < 3 || px > N - 4 || py > N - 4) continue;
        if (d > R + 1.0) continue;
        if (d > R) {
          out[py * N + px] = outDark;
        } else if (d > 19.6) {
          out[py * N + px] = pick(tireRamp, 0.56 - (dy / R) * 0.25, px, py, 0.18);
        } else if (d > 17.8) {
          out[py * N + px] = creamWall;
        } else if (d > 16.0) {
          out[py * N + px] = chromeRamp[3];
        } else if (d > 3.5) {
          // Delicate spinning criss-crossed metallic spokes!
          const ang = Math.atan2(dy, dx);
          const s1 = Math.abs(Math.sin((ang + rot) * 6));
          if (s1 < 0.12) out[py * N + px] = chromeRamp[2];
        } else {
          out[py * N + px] = d < 1.8 ? chromeRamp[4] : chromeRamp[1];
        }
      }
    }
    // Tiny brass valve stem orbiting inside rim
    const vx = Math.round(cx + Math.cos(rot) * 14);
    const vy = Math.round(cy + Math.sin(rot) * 14);
    out[vy * N + vx] = yellowRamp[3];
  }

  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;
    const rot = -t * Math.PI * 4;

    // 1. Both large spinning spoked bicycle wheels
    drawBikeWheel(fWx, wy, rot);
    drawBikeWheel(rWx, wy, rot);

    // 2. Gentle pedaling rhythm sway lifts frame slightly
    const bob = Math.round(Math.sin(ph * 2) * 1.1);
    for (let y = 10; y < N - 10; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= N) continue;
      for (let x = 10; x < N - 10; x++) {
        const c = frameBuf[sy * N + x];
        if (c) out[y * N + x] = c;
      }
    }

    // 3. Spinning central crank arm & rubber pedal around bottom bracket
    const pAngle = -t * Math.PI * 4;
    const px = Math.round(bbX + Math.cos(pAngle) * 11);
    const py = Math.round(bbY + bob + Math.sin(pAngle) * 11);
    const steps = 12;
    for (let i = 0; i <= steps; i++) {
      const lx = Math.round(bbX + (px - bbX) * i / steps);
      const ly = Math.round(bbY + bob + (py - (bbY + bob)) * i / steps);
      out[ly * N + lx] = chromeRamp[3];
      out[(ly + 1) * N + lx] = chromeRamp[1];
    }
    // Horizontal rubber pedal bar staying level as it revolves!
    for (let dx = -5; dx <= 5; dx++) {
      out[(py - 1) * N + px + dx] = tireRamp[1];
      out[py * N + px + dx] = tireRamp[3];
      out[(py + 1) * N + px + dx] = outDark;
    }

    // Subtle ground contact shadow
    for (let x = 30; x <= 134; x++) {
      if (!out[128 * N + x] && bayer4(x, 128) < 0.6) out[128 * N + x] = hex("#454238");
    }

    // Cute breezy motion lines trailing behind rear rack
    for (let i = 0; i < 3; i++) {
      const p = (t * 2 + i * 0.33) % 1;
      const sx = Math.round(142 + p * 8);
      const sy = 80 + i * 11;
      const len = Math.round(5 + Math.sin(p * Math.PI) * 5);
      for (let dx = 0; dx < len; dx++) {
        if (sx + dx < N - 6) out[sy * N + sx + dx] = hex("#a8c8e8");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_city_bicycle_hi;
}
]);
