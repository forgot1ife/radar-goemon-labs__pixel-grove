window.pixelBatch("8901-mono",[
function(){
const ui_lock_secure_mono = (() => {
  // セキュリティ鍵 1-bit 12fps 48コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);
  const baseShield = new Uint8Array(PIXELS);
  const baseShadeMap = new Float32Array(PIXELS);
  const enamelMask = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  function setDot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function mergeScratch(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge || r <= 0) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4) {
              const ni = ny * DIM + nx;
              if (!scratch[ni]) target[ni] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function shieldHalfWidth(y, inset) {
    const top = 16 + inset;
    const bot = 140 - inset;
    if (y < top || y > bot) return -1;
    if (y <= 32 + inset * 0.5) {
      const t = (y - top) / Math.max(1, 16 - inset * 0.5);
      return (41 + 17 * t) - inset * 0.9;
    }
    if (y <= 73) {
      const t = (y - 32) / 41;
      return 58 - 4.2 * t - inset;
    }
    const t = (y - 73) / Math.max(1, 67 - inset);
    if (t >= 1) return 0;
    return Math.max(0, (53.8 - inset) * Math.pow(1 - t, 0.72));
  }

  function shieldTopY(x, inset) {
    const dx = Math.abs(x - 78);
    const maxW = 55 - inset;
    if (dx > maxW) return 999;
    if (dx < 18) return 14 + inset + dx * 0.28;
    return 19 + inset + (dx - 18) * 0.16;
  }

  function toneEngrave(x, y, shade, mode) {
    const b = bayerAt(x, y);
    if (mode === 1) {
      // Diagonal linework for heraldic left side
      const h1 = ((x + y) % 5 === 0) ? 0.24 : 0;
      return shade - h1 < b ? 1 : 2;
    }
    if (mode === 2) {
      // Rich cross-hatch for shaded right heraldic half
      const h1 = ((x - y + 312) % 4 === 0) ? 0.30 : 0;
      const h2 = ((x + y) % 6 === 0) && shade < 0.42 ? 0.25 : 0;
      return shade - h1 - h2 < b ? 1 : 2;
    }
    return shade < b ? 1 : 2;
  }

  // Bake static shield bezel, rivets, enamel base map, and padlock shadow
  function bakeShield() {
    baseShield.fill(0);
    scratch.fill(0);
    for (let y = 13; y <= 141; y++) {
      const hw = shieldHalfWidth(y, 0);
      if (hw < 0) continue;
      for (let x = Math.ceil(78 - hw); x <= Math.floor(78 + hw); x++) {
        const ty = shieldTopY(x, 0);
        if (y < ty) continue;
        const dx = x - 78;
        const distTop = y - ty;
        const distSide = hw - Math.abs(dx);
        let col = 2;
        if (distTop < 2.8 && dx < 32) {
          col = 2;
        } else if (distTop < 5.5) {
          col = dx < 8 ? 2 : (bayerAt(x, y) < 0.72 ? 2 : 1);
        } else if (distSide < 2.5 && dx < 0 && y < 105) {
          col = 2;
        } else if (distSide < 3.6 && dx > 0 && y > 34) {
          col = ((x + y) % 3 === 0) ? 2 : 1;
        } else if (y > 112) {
          const sh = dx < 0 ? 0.46 : 0.22;
          col = toneEngrave(x, y, sh, 2);
        } else if (dx < 0) {
          const sh = clamp(0.86 - distTop * 0.002 - Math.abs(dx) * 0.001, 0.42, 0.96);
          col = bayerAt(x, y) < sh ? 2 : 1;
        } else {
          const sh = clamp(0.54 - (y - 20) * 0.0022 - dx * 0.004, 0.16, 0.62);
          col = toneEngrave(x, y, sh, 1);
        }
        setDot(scratch, x, y, col);
      }
    }
    mergeScratch(baseShield, 3);

    // Recessed inner bevel lip + blue enamel zone
    for (let y = 20; y <= 134; y++) {
      const hw = shieldHalfWidth(y, 10);
      if (hw < 0) continue;
      for (let x = Math.ceil(78 - hw); x <= Math.floor(78 + hw); x++) {
        const ty = shieldTopY(x, 10);
        if (y < ty) continue;
        const distTop = y - ty;
        const distSide = hw - Math.abs(x - 78);
        const i = y * DIM + x;
        if (distTop < 2.2 || distSide < 2.2) {
          baseShield[i] = 1;
          continue;
        }
        enamelMask[i] = 1;
        const right = x >= 78;
        const vT = (y - 22) / 108;
        const hT = (x - 28) / 100;
        let light = 1 - (vT * 0.48 + hT * 0.32);
        // Subtle heraldic contrast: left brighter engraved blue, right deeper cross-hatched blue
        if (right) {
          light = clamp(light * 0.56 + 0.03, 0.08, 0.44);
        } else {
          light = clamp(light * 0.72 + 0.16, 0.28, 0.76);
        }
        // Bright inner bevel ridge near left rim
        if (!right && distSide < 5.6 && y > 28 && y < 96) light = 0.94;
        if (right && distSide < 5.6 && y > 36 && y < 105) light = 0.08;
        // Center heraldic crease
        if (Math.abs(x - 78) <= 1 && y > 24 && y < 126) light = right ? 0.52 : 0.14;
        // Decorative upper rivet embossing band
        if (y >= 31 && y <= 33 && Math.abs(x - 78) < 40 && (x % 6 < 2)) light += 0.25;
        baseShadeMap[i] = clamp(light, 0, 1);

        // Pre-compute resting engraved pattern
        if (right) {
          const hatchA = ((x + y) % 5 === 0) ? 0.28 : 0;
          const hatchB = ((x - y + 312) % 6 === 0) && light < 0.32 ? 0.24 : 0;
          baseShield[i] = (light - hatchA - hatchB) > bayerAt(x, y) * 0.85 ? 2 : 1;
        } else {
          const hatchL = ((x - y + 312) % 7 === 0) ? 0.18 : 0;
          baseShield[i] = (light - hatchL) > bayerAt(x, y) * 0.92 ? 2 : 1;
        }
        if (Math.abs(x - 78) === 0 && y > 26 && y < 125) baseShield[i] = 1;
        if (x === 77 && y > 26 && y < 125) baseShield[i] = 2;
      }
    }

    // Steel rivets on outer shield bezel
    const rivets = [
      [30, 32], [126, 32], [26, 68], [130, 68], [78, 130], [50, 108], [106, 108]
    ];
    for (const [rx, ry] of rivets) {
      for (let oy = -4; oy <= 4; oy++) {
        for (let ox = -4; ox <= 4; ox++) {
          const d = Math.hypot(ox, oy);
          if (d > 3.6) continue;
          if (d > 2.2) setDot(baseShield, rx + ox, ry + oy, 1);
          else if (ox <= 0 && oy <= 0) setDot(baseShield, rx + ox, ry + oy, 2);
          else setDot(baseShield, rx + ox, ry + oy, (ox + oy > 1.5) ? 1 : 2);
        }
      }
    }

    // Subtle crisp dark drop shadow cast behind padlock
    for (let y = 69; y <= 116; y++) {
      for (let x = 57; x <= 104; x++) {
        if (y === 116 && (x < 62 || x > 99)) continue;
        if (y === 69 && (x < 60 || x > 102)) continue;
        if (baseShield[y * DIM + x]) baseShield[y * DIM + x] = 1;
      }
    }
  }

  // Bake static padlock pixels & store as reusable overlay mask
  const lockBuf = new Uint8Array(PIXELS);
  const lockMask = new Uint8Array(PIXELS);
  function bakePadlock() {
    scratch.fill(0);
    // Steel shackle arch
    for (let y = 36; y <= 73; y++) {
      for (let x = 55; x <= 101; x++) {
        const dx = x - 78;
        let inside = false;
        let cylPos = 0;
        let shade = 0.5;
        if (y < 59) {
          const dy = y - 59;
          const r = Math.hypot(dx, dy);
          if (r >= 10.6 && r <= 19.6) {
            inside = true;
            cylPos = (r - 15.1) / 4.5;
            shade = 0.72 - Math.abs(cylPos - 0.18) * 0.55 - (dx > 0 ? 0.22 : 0) + (y < 49 && dx < 0 ? 0.22 : 0);
          }
        } else if (Math.abs(dx) >= 10.8 && Math.abs(dx) <= 19.4) {
          inside = true;
          const adx = Math.abs(dx);
          cylPos = (adx - 15.1) / 4.3;
          shade = dx < 0
            ? 0.85 - Math.abs(cylPos + 0.1) * 0.65
            : 0.62 - Math.abs(cylPos - 0.1) * 0.62;
          if (y > 67) shade -= (y - 67) * 0.12;
        }
        if (!inside) continue;
        let v = 2;
        if (shade > 0.76) v = 2;
        else if (shade < 0.24) v = 1;
        else v = bayerAt(x, y) < shade ? 2 : 1;
        // Crisp cylindrical reflection ribbon
        if (y < 56 && dx < -4 && Math.abs(Math.hypot(dx, y - 59) - 16.5) < 1.2) v = 2;
        if (y >= 58 && dx > -16 && dx < -13) v = 2;
        if (y >= 58 && dx > 12 && dx < 14) v = 2;
        setDot(scratch, x, y, v);
      }
    }
    mergeScratch(lockBuf, 3);

    // Golden padlock body with brushed horizontal engraving & side grip grooves
    const x0 = 51, x1 = 105, y0 = 67, y1 = 111;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const corner =
          (x < x0 + 4 && y < y0 + 4 && Math.hypot(x - (x0 + 4), y - (y0 + 4)) > 4.2) ||
          (x > x1 - 4 && y < y0 + 4 && Math.hypot(x - (x1 - 4), y - (y0 + 4)) > 4.2) ||
          (x < x0 + 4 && y > y1 - 4 && Math.hypot(x - (x0 + 4), y - (y1 - 4)) > 4.2) ||
          (x > x1 - 4 && y > y1 - 4 && Math.hypot(x - (x1 - 4), y - (y1 - 4)) > 4.2);
        if (corner) continue;

        let col = 2;
        const leftBevel = x < x0 + 5;
        const rightBevel = x > x1 - 5;
        const topBevel = y < y0 + 5;
        const botBevel = y > y1 - 6;

        if (topBevel) {
          col = (y < y0 + 3 || x < 92) ? 2 : 1;
        } else if (leftBevel) {
          col = (x < x0 + 3 || y < 98) ? 2 : (bayerAt(x, y) < 0.72 ? 2 : 1);
        } else if (rightBevel) {
          col = bayerAt(x, y) < (y < 80 ? 0.35 : 0.14) ? 2 : 1;
        } else if (botBevel) {
          col = bayerAt(x, y) < 0.25 ? 2 : 1;
        } else {
          // Polished gold face with subtle horizontal brushed lines & warm bottom weight
          const ny = (y - y0) / (y1 - y0);
          const nx = (x - x0) / (x1 - x0);
          let sh = 0.94 - ny * 0.28 - nx * 0.16;
          if (y % 7 === 0 && (x % 3 !== 0) && ny > 0.22) sh -= 0.18;
          if (y % 11 === 0 && ny > 0.55) sh -= 0.14;
          col = sh > bayerAt(x, y) * 0.92 + 0.04 ? 2 : 1;
          // Recessed brushed side grip notches
          for (const gy of [78, 86, 94]) {
            if (Math.abs(y - gy) <= 1 && ((x >= x0 + 5 && x <= x0 + 9) || (x >= x1 - 9 && x <= x1 - 5))) {
              col = 1;
            }
          }
          // Inner delicate frame line
          if (x === x0 + 5 || y === y0 + 5) col = 1;
          if (x === x0 + 6 && y > y0 + 5 && y < y1 - 6) col = 2;
          if (x === x1 - 6 && y > y0 + 5 && y < y1 - 6) col = 1;
          if (y === y1 - 7 && x > x0 + 5 && x < x1 - 5) col = 1;
        }
        // Subtle metallic stipple grain
        if (col === 2 && y > 86 && hash(x, y) > 0.96) col = 1;
        setDot(scratch, x, y, col);
      }
    }
    mergeScratch(lockBuf, 3);

    // Beveled keyhole
    for (let y = 76; y <= 102; y++) {
      for (let x = 70; x <= 86; x++) {
        const dx = x - 78;
        const dy = y - 84;
        const inTop = Math.hypot(dx, dy) <= 6.2;
        const inSlot = y >= 87 && y <= 100 && Math.abs(dx) <= 2.4 + (y - 87) * 0.11;
        if (inTop || inSlot) {
          lockBuf[y * DIM + x] = 1;
        } else {
          const nearRight = (dx > 0 && Math.hypot(dx - 1.5, dy - 1.2) <= 6.5) ||
            (y >= 88 && y <= 102 && dx >= 2.2 && dx <= 5.2);
          if (nearRight && y >= 84) lockBuf[y * DIM + x] = 2;
        }
      }
    }
    // Inner top-left shadow arc on keyhole bevel
    for (let a = Math.PI * 0.85; a < Math.PI * 1.65; a += 0.14) {
      setDot(lockBuf, Math.round(78 + Math.cos(a) * 7.8), Math.round(84 + Math.sin(a) * 7.8), 1);
    }

    for (let i = 0; i < PIXELS; i++) {
      if (lockBuf[i]) lockMask[i] = 1;
    }
  }

  function drawStar(cx, cy, r) {
    if (r < 2) return;
    // Ink halo for clean visibility on both white and black regions
    for (let oy = -r - 2; oy <= r + 2; oy++) {
      for (let ox = -r - 2; ox <= r + 2; ox++) {
        const ax = Math.abs(ox);
        const ay = Math.abs(oy);
        if ((ax <= 2 && ay <= r + 1) || (ay <= 2 && ax <= r + 1) || (ax + ay <= Math.floor(r * 0.65) + 2)) {
          setDot(frameBuf, cx + ox, cy + oy, 1);
        }
      }
    }
    for (let k = -r; k <= r; k++) {
      setDot(frameBuf, cx + k, cy, 2);
      setDot(frameBuf, cx, cy + k, 2);
    }
    const core = Math.floor(r * 0.35);
    for (let oy = -core; oy <= core; oy++) {
      for (let ox = -core; ox <= core; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= core) setDot(frameBuf, cx + ox, cy + oy, 2);
      }
    }
  }

  bakeShield();
  bakePadlock();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    frameBuf.set(baseShield);

    // Sweeping crisp white glossy sheen band across the blue shield enamel
    const sweepPos = -24 + (f / 48) * 310;
    for (let y = 21; y <= 133; y++) {
      const row = y * DIM;
      for (let x = 22; x <= 134; x++) {
        const i = row + x;
        if (!enamelMask[i] || lockMask[i]) continue;
        const band = x + y * 0.82 - sweepPos;
        if (band >= -9 && band <= 9) {
          if (Math.abs(band) <= 4.2) {
            frameBuf[i] = 2;
          } else if (Math.abs(band) <= 6.2) {
            frameBuf[i] = bayerAt(x, y) < 0.72 ? 2 : 1;
          } else {
            frameBuf[i] = 1;
          }
        } else if (band > 15 && band <= 20) {
          frameBuf[i] = 2;
        } else if (band > 20 && band <= 22) {
          frameBuf[i] = 1;
        }
      }
    }

    // Stamp padlock over shield + subtle moving metallic sheen glint on lock body
    const lockGlint = -18 + (f / 48) * 140;
    for (let y = 33; y <= 115; y++) {
      const row = y * DIM;
      for (let x = 47; x <= 109; x++) {
        const i = row + x;
        if (!lockMask[i]) continue;
        let v = lockBuf[i];
        if (y >= 72 && y <= 106 && x >= 56 && x <= 100 && v === 1) {
          const inKey = Math.abs(x - 78) <= 6 && y >= 78 && y <= 100;
          const gl = (x - 54) + (y - 70) * 0.55 - lockGlint;
          if (!inKey && gl > -3 && gl < 3) v = 2;
        }
        frameBuf[i] = v;
      }
    }

    // Three synchronized four-point glint sparkles
    const s1 = (f + 4) % 48;
    if (s1 < 12) {
      drawStar(118, 42, [0, 3, 5, 8, 10, 11, 9, 7, 5, 3, 0, 0][s1]);
    }
    const s2 = (f + 26) % 48;
    if (s2 < 11) {
      drawStar(58, 72, [0, 2, 5, 7, 9, 8, 6, 4, 2, 0, 0][s2]);
    }
    const s3 = (f + 38) % 48;
    if (s3 < 10) {
      drawStar(40, 96, [0, 2, 4, 6, 7, 5, 3, 2, 0, 0][s3]);
    }

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_lock_secure_mono;
},
function(){
const ui_dark_mode_moon_mono = (() => {
  // ダークモード 1-bit 12fps 48コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const layer = new Uint8Array(PIXELS);
  const badgeBase = new Uint8Array(PIXELS);
  const skyDist = new Float32Array(PIXELS);

  const CX = 78;
  const CY = 78;
  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!layer[i]) continue;
        target[i] = layer[i];
        if (r <= 0) continue;
        const edge = !layer[i - 1] || !layer[i + 1] || !layer[i - DIM] || !layer[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !layer[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    layer.fill(0);
  }

  function bakeBadge() {
    for (let y = 14; y <= 142; y++) {
      for (let x = 14; x <= 142; x++) {
        const dx = x - CX;
        const dy = y - CY;
        const d = Math.hypot(dx, dy);
        if (d > 61.5) continue;
        const i = y * DIM + x;
        if (d >= 52.0) {
          // Metallic engraved outer badge ring with crisp contrast separation from dark sky
          const light = (-0.56 * dx - 0.68 * dy) / 61.5;
          let v = 2;
          if (d >= 59.2) {
            v = 1;
          } else if (d >= 52.0 && d < 53.8) {
            v = 1;
          } else if (d >= 53.8 && d < 55.2) {
            // Clean white inner bevel line so ring reads cleanly around the night sky
            v = 2;
          } else if (light > 0.24) {
            v = 2;
          } else if (light > -0.25) {
            v = bayerAt(x, y) < 0.78 + light * 0.35 ? 2 : 1;
          } else {
            const h = ((x + y) % 5 === 0) ? 0.26 : 0;
            v = bayerAt(x, y) < 0.56 + light * 0.42 - h ? 2 : 1;
          }
          if (d >= 57.0 && d < 58.6 && light > -0.1) v = 2;
          dot(layer, x, y, v);
        } else {
          // Deep navy night sky field precomputed for pulsing moonlight halo
          const md = Math.hypot(dx + 8, dy - 2);
          skyDist[i] = md;
          dot(layer, x, y, 1);
        }
      }
    }
    flush(badgeBase, 3);

    // Subtle cardinal brass-style studs around bezel rim
    const studs = [[78, 22], [78, 134], [22, 78], [134, 78]];
    for (const [sx, sy] of studs) {
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          const d = Math.hypot(ox, oy);
          if (d > 2.9) continue;
          dot(badgeBase, sx + ox, sy + oy, d > 1.8 ? 1 : (ox <= 0 && oy <= 0 ? 2 : 1));
        }
      }
      dot(badgeBase, sx - 1, sy - 1, 2);
      dot(badgeBase, sx, sy - 1, 2);
    }
  }

  function renderSkyGlow(f) {
    const pulse = Math.sin(f * Math.PI * 2 / 48) * 3.5;
    for (let y = 26; y <= 130; y++) {
      const row = y * DIM;
      for (let x = 26; x <= 130; x++) {
        const i = row + x;
        const md = skyDist[i];
        if (!md) continue;
        const dRim = Math.hypot(x - CX, y - CY);
        if (dRim > 49.5 && x + y < 156) {
          frameBuf[i] = 1;
          continue;
        }
        // Dark starry outer night, soft Bayer stippled glow ring around moon
        let lum = 0;
        if (md < 30 + pulse) lum = 0.28;
        else if (md < 42 + pulse) lum = 0.14;
        else if (md < 50 + pulse) lum = 0.06;
        // Delicate diagonal woodcut horizon stipple near bottom
        if (dRim > 42 && y > 100) lum *= 0.4;
        frameBuf[i] = bayerAt(x, y) < lum ? 2 : 1;
      }
    }
  }

  function drawBgDots(f) {
    const dots = [
      [48, 49, 0], [105, 108, 16], [76, 114, 28], [114, 57, 10],
      [50, 106, 36], [90, 40, 22], [112, 82, 40], [42, 74, 8]
    ];
    for (const [x, y, ph] of dots) {
      const t = (f + ph) % 48;
      dot(frameBuf, x, y, 2);
      if (t >= 3 && t <= 12) {
        dot(frameBuf, x - 1, y, 2);
        dot(frameBuf, x + 1, y, 2);
        dot(frameBuf, x, y - 1, 2);
        dot(frameBuf, x, y + 1, 2);
      }
      if (t >= 6 && t <= 9) {
        dot(frameBuf, x - 2, y, 2);
        dot(frameBuf, x + 2, y, 2);
        dot(frameBuf, x, y - 2, 2);
        dot(frameBuf, x, y + 2, 2);
      }
    }
  }

  function drawMoon(f) {
    const theta = Math.sin(f * Math.PI * 2 / 48) * 0.22 - 0.16;
    const bob = Math.sin(f * Math.PI * 2 / 48) * 3.0;
    const ca = Math.cos(theta);
    const sa = Math.sin(theta);
    const mx = 72;
    const my = 79 + bob;
    const R = 31.5;
    const cutX = 14.5;
    const cutY = -6.5;
    const cutR = 26.2;

    for (let y = 38; y <= 122; y++) {
      for (let x = 32; x <= 116; x++) {
        const rx = (x - mx) * ca + (y - my) * sa;
        const ry = -(x - mx) * sa + (y - my) * ca;
        const dMain = Math.hypot(rx, ry);
        if (dMain > R) continue;
        const dCut = Math.hypot(rx - cutX, ry - cutY);
        if (dCut < cutR) continue;

        const edgeOuter = R - dMain;
        const edgeInner = dCut - cutR;
        const light = (-0.52 * (x - mx) - 0.65 * (y - my)) / R + 0.48;

        let col = 2;
        // Engraved moon belly shading: bright left-top face, gentle stipple on lower curve
        if (edgeInner < 2.2) {
          col = ry > 8 ? 1 : (bayerAt(x, y) < 0.55 ? 2 : 1);
        } else if (edgeOuter < 2.5 && ry > 12) {
          col = bayerAt(x, y) < 0.35 ? 2 : 1;
        } else if (light < 0.26) {
          col = bayerAt(x, y) < 0.58 + light * 0.6 ? 2 : 1;
        } else if (light < 0.48) {
          col = bayerAt(x, y) < 0.88 ? 2 : 1;
        }

        // Cute engraved lunar craters
        const c1 = Math.hypot(rx + 15.2, ry - 9.5);
        const c2 = Math.hypot(rx + 4.4, ry - 19.6);
        const c3 = Math.hypot(rx + 19.8, ry + 2.4);
        if (c1 < 4.5) {
          if (c1 > 3.1 && ry - 9.5 < 1.2) col = 1;
          else if (c1 <= 3.1) col = bayerAt(x, y) < 0.6 ? 2 : 1;
        }
        if (c2 < 3.0 && c2 > 1.8 && rx + 4.4 < 0.5) col = 1;
        else if (c2 <= 1.8) col = bayerAt(x, y) < 0.65 ? 2 : 1;
        if (c3 < 2.6 && edgeOuter > 4.0) col = bayerAt(x, y) < 0.42 ? 2 : 1;

        // Crisp inner shadow hatching inside crescent belly bottom
        if (ry > 16 && edgeInner < 8 && ((x - y + 312) % 4 === 0)) col = 1;

        dot(layer, x, y, col);
      }
    }
    flush(frameBuf, 2);
  }

  function drawStarGem(cx, cy, r) {
    if (r < 2) return;
    // Bold astroid 4-point star with engraved dark center facet line
    const x0 = Math.floor(cx - r - 1);
    const x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1);
    const y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = Math.abs(x - cx);
        const dy = Math.abs(y - cy);
        const p = Math.pow(dx / r, 0.54) + Math.pow(dy / r, 0.54);
        if (p > 1.0) continue;
        const d = Math.hypot(dx, dy) / r;
        const shaded = x > cx && y > cy && d > 0.35;
        const v = shaded ? (bayerAt(x, y) < 0.65 ? 2 : 1) : 2;
        dot(layer, x, y, v);
      }
    }
    flush(frameBuf, 2);
  }

  bakeBadge();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    frameBuf.set(badgeBase);
    renderSkyGlow(f);
    drawBgDots(f);
    drawMoon(f);

    // Opposite-phase twinkling star pair
    const s1 = Math.sin(f * Math.PI * 2 / 48);
    const s2 = Math.sin((f + 24) * Math.PI * 2 / 48);
    const r1 = 10.5 + s1 * 3.8;
    const r2 = 8.0 + s2 * 3.0;
    drawStarGem(102, 55, r1);
    drawStarGem(97, 89, r2);

    // Travelling rim highlight glint on upper-left outer ring
    if (f < 22) {
      const ang = Math.PI * 0.92 + (f / 22) * 0.95;
      const sx = Math.round(CX + Math.cos(ang) * 56.5);
      const sy = Math.round(CY + Math.sin(ang) * 56.5);
      dot(frameBuf, sx, sy, 2);
      dot(frameBuf, sx + 1, sy, 2);
      dot(frameBuf, sx, sy + 1, 2);
      dot(frameBuf, sx - 1, sy, 2);
      dot(frameBuf, sx, sy - 1, 2);
    }

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_dark_mode_moon_mono;
},
function(){
const gui_party_badge_mono = (() => {
  // パーティ編成 1-bit 12fps 48コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);
  const crestBase = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, edgeVal, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = edgeVal;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function crestHalf(y, inset) {
    if (y < 20 + inset || y > 134 - inset) return -1;
    if (y <= 34) {
      const flare = 55 + (y <= 27 ? 5 : 2) - Math.abs(y - 25) * 0.9;
      return flare - inset;
    }
    if (y <= 78) {
      const t = (y - 34) / 44;
      return 55 - 3.5 * t - inset;
    }
    const t = (y - 78) / Math.max(1, 56 - inset);
    if (t >= 1) return 0;
    return Math.max(0, (51.5 - inset) * Math.pow(1 - t, 0.78));
  }

  function crestTop(x, inset) {
    const dx = Math.abs(x - 78);
    if (dx > 62 - inset) return 999;
    if (dx <= 23) return 18 + inset + dx * 0.18;
    if (dx <= 46) return 22.1 + inset + (dx - 23) * 0.08;
    return 24.0 + inset - (dx - 46) * 0.25;
  }

  function bakeCrest() {
    // Ornate metal outer crest border
    for (let y = 15; y <= 136; y++) {
      const hw = crestHalf(y, 0);
      if (hw < 0) continue;
      for (let x = Math.ceil(78 - hw); x <= Math.floor(78 + hw); x++) {
        const ty = crestTop(x, 0);
        if (y < ty) continue;
        const dx = x - 78;
        const distTop = y - ty;
        const distSide = hw - Math.abs(dx);
        let v = 2;
        if (distTop < 3.0 && dx < 36) v = 2;
        else if (distSide < 2.6 && dx < 0 && y < 100) v = 2;
        else if (distSide < 4.0 && dx > 0 && y > 36) v = bayerAt(x, y) < 0.2 ? 2 : 1;
        else if (y > 106) v = bayerAt(x, y) < (dx < 0 ? 0.52 : 0.22) ? 2 : 1;
        else if (dx > 38) v = ((x + y) % 4 === 0) ? 1 : (bayerAt(x, y) < 0.48 ? 2 : 1);
        else if (dx < -38) v = bayerAt(x, y) < 0.88 ? 2 : 1;
        else v = bayerAt(x, y) < 0.72 ? 2 : 1;
        dot(scratch, x, y, v);
      }
    }
    flush(crestBase, 1, 3);

    // Inner blue heraldic shield face rendered as engraved woodcut hatching
    for (let y = 26; y <= 126; y++) {
      const hw = crestHalf(y, 9.5);
      if (hw < 0) continue;
      for (let x = Math.ceil(78 - hw); x <= Math.floor(78 + hw); x++) {
        const ty = crestTop(x, 9.5);
        if (y < ty) continue;
        const i = y * DIM + x;
        const distTop = y - ty;
        const distSide = hw - Math.abs(x - 78);
        if (distTop < 2.4 || distSide < 2.4) {
          crestBase[i] = 1;
          continue;
        }
        const dd = Math.hypot(x - 78, y - 66);
        let sh = 0.72 - ((y - 28) / 96) * 0.36 - ((x - 32) / 96) * 0.16;
        if (dd < 34) sh += (34 - dd) * 0.008;
        if (distSide < 5.5 && x < 78) sh = 0.96;
        if (distSide < 5.5 && x > 78) sh = 0.16;
        const hatch = ((x + y) % 6 === 0) && dd > 24 ? 0.16 : 0;
        const hatch2 = ((y % 4 === 0) && y > 84) ? 0.15 : 0;
        crestBase[i] = sh - hatch - hatch2 > bayerAt(x, y) * 0.92 ? 2 : 1;
      }
    }

    // Small decorative top crest clasp pin
    for (let y = 13; y <= 28; y++) {
      const hw = y <= 16 ? 3 + (y - 13) * 1.6 : y <= 22 ? 9.5 : 9.5 - (y - 22) * 0.9;
      for (let x = Math.ceil(78 - hw); x <= Math.floor(78 + hw); x++) {
        const v = (x <= 78 && y <= 20) ? 2 : (x > 82 ? 1 : (bayerAt(x, y) < 0.7 ? 2 : 1));
        dot(scratch, x, y, v);
      }
    }
    flush(crestBase, 1, 2);

    // Shoulder rivets
    for (const [rx, ry] of [[27, 29], [129, 29], [78, 126]]) {
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          const d = Math.hypot(ox, oy);
          if (d > 3.1) continue;
          dot(crestBase, rx + ox, ry + oy, d > 2.0 ? 1 : (ox <= 0 && oy <= 0 ? 2 : 1));
        }
      }
    }
  }

  function paintMember(cx, cy, scale, isCenter, glowAmt) {
    const hr = 12.6 * scale;
    const sw = 18.8 * scale;
    const sh = 26.5 * scale;
    const x0 = Math.floor(cx - sw - 6);
    const x1 = Math.ceil(cx + sw + 6);
    const y0 = Math.floor(cy - hr - 4);
    const y1 = Math.ceil(cy + sh + 12);

    for (let y = y0; y <= y1; y++) {
      const hw = crestHalf(y, 12);
      if (hw < 0) continue;
      for (let x = x0; x <= x1; x++) {
        if (Math.abs(x - 78) > hw || y <= crestTop(x, 12)) continue;
        const hx = x - cx;
        const hy = y - cy;
        const inHead = hx * hx + hy * hy <= hr * hr;
        const by = y - (cy + hr + 2);
        let inBody = false;
        if (by >= 0 && by <= sh) {
          const bw = sw * Math.sin(Math.min(1, (by + 4.5) / (sh + 4.5)) * Math.PI * 0.65);
          inBody = Math.abs(hx) <= bw;
        }
        // Leader cape shoulders
        if (isCenter && by >= 7 && by <= sh + 4 && Math.abs(hx) <= sw * 0.96 && Math.abs(hx) > sw * 0.42 && by > 16) {
          inBody = true;
        }
        // Left archer plume & right mage hood cues
        const inPlume = !isCenter && cx < 78 && hx >= -hr - 5 && hx <= -hr + 2 && hy >= -7 && hy <= 3 &&
          Math.abs(hy + (hx + hr + 2) * 0.5) < 3.6;
        const inHood = !isCenter && cx > 78 && hx >= hr - 2 && hx <= hr + 5 && hy >= -5 && hy <= 4 &&
          Math.abs(hy - (hx - hr - 1) * 0.5) < 3.4;
        if (!inHead && !inBody && !inPlume && !inHood) continue;

        let lum = isCenter ? 0.24 : 0.14;
        if (hy < 2 && hx < 4) lum += 0.14;
        if (glowAmt > 0.55) lum += 0.62;
        else if (glowAmt > 0.24) lum += 0.28;
        const v = bayerAt(x, y) < lum ? 2 : 1;
        dot(scratch, x, y, v);
      }
    }

    if (glowAmt > 0.48) {
      // Crisp glowing white rim separated by outer black halo
      flush(frameBuf, 2, 2);
    } else {
      flush(frameBuf, 1, 2);
    }
  }

  function drawStarEmblem(cx, cy, R, f) {
    const pulse = Math.sin(f * Math.PI * 2 / 48);
    const outerR = R + (pulse > 0.45 ? 2.0 : pulse < -0.45 ? -0.9 : 0);
    const innerR = outerR * 0.44;
    const step = Math.PI * 2 / 5;
    const half = step / 2;

    for (let y = Math.floor(cy - outerR - 2); y <= Math.ceil(cy + outerR + 2); y++) {
      for (let x = Math.floor(cx - outerR - 2); x <= Math.ceil(cx + outerR + 2); x++) {
        const dx = x - cx;
        const dy = y - cy;
        const ang = Math.atan2(dy, dx) + Math.PI / 2;
        const mod = ((ang % step) + step) % step;
        const theta = half - Math.abs(mod - half);
        const maxR = (outerR * innerR * Math.sin(half)) /
          Math.max(0.01, innerR * Math.sin(half - theta) + outerR * Math.sin(theta));
        const d = Math.hypot(dx, dy);
        if (d > maxR) continue;

        const sec = Math.floor((((ang + Math.PI * 2) % (Math.PI * 2)) / half));
        const lit = sec % 2 === 0;
        let sh = lit ? 0.96 : 0.46;
        if (sec === 4 || sec === 5) sh = lit ? 0.62 : 0.16;
        if (sec === 6 || sec === 7) sh = lit ? 0.72 : 0.24;
        if (d < 4.5 && lit) sh = 1.0;
        if (maxR - d < 2.2) sh = (-dx - dy) > 0 ? 1.0 : 0.18;
        const v = sh > 0.85 ? 2 : (bayerAt(x, y) < sh ? 2 : 1);
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 1, 3);

    // Top-tip twinkling gleam
    const tw = f % 24;
    if (tw < 8) {
      const r = [0, 3, 5, 7, 6, 4, 2, 0][tw];
      const ty = Math.round(cy - outerR);
      for (let k = -r; k <= r; k++) {
        dot(frameBuf, cx + k, ty - 1, 1);
        dot(frameBuf, cx + k, ty + 1, 1);
        dot(frameBuf, cx - 1, ty + k, 1);
        dot(frameBuf, cx + 1, ty + k, 1);
      }
      for (let k = -r; k <= r; k++) {
        dot(frameBuf, cx + k, ty, 2);
        dot(frameBuf, cx, ty + k, 2);
      }
    }
  }

  function drawMiniStar(x, y, r) {
    for (let k = -r; k <= r; k++) {
      dot(frameBuf, x + k, y - 1, 1);
      dot(frameBuf, x + k, y + 1, 1);
      dot(frameBuf, x - 1, y + k, 1);
      dot(frameBuf, x + 1, y + k, 1);
    }
    for (let k = -r; k <= r; k++) {
      dot(frameBuf, x + k, y, 2);
      dot(frameBuf, x, y + k, 2);
    }
  }

  bakeCrest();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    frameBuf.set(crestBase);

    // Sequential highlight wave: Left -> Center -> Right
    const gL = Math.max(0, Math.sin((f / 48) * Math.PI * 2));
    const gC = Math.max(0, Math.sin(((f - 16) / 48) * Math.PI * 2));
    const gR = Math.max(0, Math.sin(((f - 32) / 48) * Math.PI * 2));

    paintMember(50, 62, 0.85, false, gL);
    paintMember(106, 62, 0.85, false, gR);
    paintMember(78, 55, 1.0, true, gC);

    drawStarEmblem(78, 95, 24.5, f);

    if (f >= 8 && f <= 17) drawMiniStar(44, 42, [0, 2, 4, 5, 5, 4, 3, 2, 1, 0][f - 8]);
    if (f >= 32 && f <= 41) drawMiniStar(112, 44, [0, 2, 4, 5, 5, 4, 3, 2, 1, 0][f - 32]);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_party_badge_mono;
},
function(){
const gui_guild_emblem_mono = (() => {
  // ギルド紋章 1-bit 12fps 36コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function swayAt(y, f) {
    if (y <= 39) return 0;
    const flex = (y - 39) / 92;
    return Math.sin((f * Math.PI * 2) / 36 - y * 0.065) * 6.8 * flex * flex;
  }

  function drawBanner(f) {
    // Hanging braided cord
    for (let i = 0; i <= 30; i++) {
      const x = 48 + i * 2;
      const y = 16 + Math.round(i <= 15 ? (15 - i) * 0.92 : (i - 15) * 0.92);
      for (let t = -1; t <= 1; t++) {
        dot(scratch, x, y + t, t < 0 || (i % 2 === 0) ? 2 : 1);
        dot(scratch, x + 1, y + t, t > 0 ? 1 : 2);
      }
    }
    flush(frameBuf, 2);

    // Rich crimson velvet swallowtail banner using engraved woodcut fold hatching
    for (let y = 35; y <= 126; y++) {
      const wave = swayAt(y, f);
      const half = y < 95 ? 41 : 41 - (y - 95) * 0.12;
      const cx = 78 + wave;
      for (let u = -Math.ceil(half); u <= Math.ceil(half); u++) {
        const x = Math.round(cx + u);
        const au = Math.abs(u);
        const notchDepth = au < 22 ? (22 - au) * 0.9 : (au - 22) * 0.45;
        if (y > 117 - notchDepth && au < 30) continue;
        if (y > 126 - Math.max(0, 39 - au) * 0.35 && au >= 30) continue;

        const onBorder = au >= half - 5 || y <= 40 ||
          (y > 110 - notchDepth && au < 30) ||
          (y > 119 - Math.max(0, 39 - au) * 0.35 && au >= 30);

        if (onBorder) {
          let v = 2;
          if (au >= half - 1.5 || y === 40) v = 1;
          else if (u > 22 && y > 62) v = bayerAt(x, y) < 0.62 ? 2 : 1;
          else if (u < -20 && y < 86) v = 2;
          else v = bayerAt(x, y) < 0.85 ? 2 : 1;
          dot(scratch, x, y, v);
        } else {
          // Deep shaded cloth folds driven by live ripple slope
          const fold = Math.sin(u * 0.15 - (f * Math.PI * 2) / 36 + y * 0.036);
          const vLight = 1 - (y - 35) / 104;
          let shade = 0.24 + vLight * 0.20 + fold * 0.19;
          // Shadow directly beneath wooden crossbar
          if (y <= 45) shade *= 0.45;
          // Inner gold stitch dashed seam
          if (Math.abs(au - (half - 9)) < 1.1 && (y % 6 < 3) && y < 102) {
            dot(scratch, x, y, 2);
            continue;
          }
          // Bold cross-hatched dark cloth grain
          const h1 = ((x + y) % 4 === 0) ? 0.18 : 0;
          const h2 = ((x - y + 312) % 5 === 0) && fold < 0.1 ? 0.22 : 0;
          const v = shade - h1 - h2 > bayerAt(x, y) * 0.9 ? 2 : 1;
          dot(scratch, x, y, v);
        }
      }
    }
    flush(frameBuf, 3);

    // Three swinging golden tassels along bottom tips
    const tips = [[-35, 121], [0, 96], [35, 121]];
    for (const [u, by] of tips) {
      const tx = Math.round(78 + u + swayAt(by + 8, f));
      const swing = Math.sin((f * Math.PI * 2) / 36 - u * 0.06) * 2.6;
      for (let k = 0; k <= 13; k++) {
        const xx = tx + Math.round(k > 4 ? (swing * (k - 4)) / 9 : 0);
        const yy = by + k;
        const w = k < 3 ? 2 : (k < 5 ? 3 : 3 + Math.floor((k - 5) * 0.35));
        for (let ox = -w; ox <= w; ox++) {
          let v = 2;
          if (k === 3 || k === 4) v = ox <= 0 ? 2 : 1;
          else if (k >= 6 && Math.abs(ox) % 2 === 1) v = 1;
          else if (ox > 1) v = bayerAt(xx + ox, yy) < 0.5 ? 2 : 1;
          dot(scratch, xx + ox, yy, v);
        }
      }
    }
    flush(frameBuf, 2);
  }

  function drawCrossbar() {
    // Carved wooden crossbar with end finials & mounting rings
    for (let x = 30; x <= 126; x++) {
      for (let y = 29; y <= 37; y++) {
        let v = 2;
        if (y <= 31) v = (x % 17 === 0) ? 1 : 2;
        else if (y <= 34) v = ((x + y * 3) % 7 === 0) ? 1 : (bayerAt(x, y) < 0.6 ? 2 : 1);
        else v = bayerAt(x, y) < 0.25 ? 2 : 1;
        dot(scratch, x, y, v);
      }
    }
    for (const fx of [24, 130]) {
      for (let y = 24; y <= 42; y++) {
        for (let x = fx - 5; x <= fx + 5; x++) {
          const dx = (x - fx) / 5.4;
          const dy = (y - 33) / 9.2;
          if (dx * dx + dy * dy > 1.0) continue;
          const v = (dy < -0.25 && dx < 0.35) ? 2 : (dy > 0.45 || dx > 0.5 ? 1 : (bayerAt(x, y) < 0.7 ? 2 : 1));
          dot(scratch, x, y, v);
        }
      }
    }
    for (const rx of [46, 108]) {
      for (let y = 27; y <= 39; y++) {
        for (let x = rx - 2; x <= rx + 2; x++) {
          dot(scratch, x, y, y < 32 && x <= rx ? 2 : (y > 35 ? 1 : (bayerAt(x, y) < 0.5 ? 2 : 1)));
        }
      }
    }
    flush(frameBuf, 3);

    // Top center ring loop
    for (let y = 12; y <= 22; y++) {
      for (let x = 73; x <= 83; x++) {
        const d = Math.hypot(x - 78, y - 17);
        if (d > 5.0 || d < 2.2) continue;
        dot(scratch, x, y, (y < 17 && x < 80) ? 2 : 1);
      }
    }
    flush(frameBuf, 2);
  }

  function drawFeatherAndSword(f) {
    const cxShift = swayAt(76, f) * 0.65;
    const gleamPos = ((f % 36) / 36) * 72 - 18;

    // Crossed white/gold plume feather (upper-left to lower-right)
    for (let t = -32; t <= 31; t += 0.5) {
      const fx = 78 + cxShift + t * 0.74;
      const fy = 76 + t * 0.74;
      const width = t < -9 ? 12.2 * (1 - (-9 - t) / 26) : (t > 18 ? 5.8 : 12.8 - (t + 9) * 0.34);
      const nx = 0.707;
      const ny = -0.707;
      for (let w = -width; w <= width; w += 0.5) {
        if (Math.abs(w) > width - 3.0 && Math.floor(t + 40) % 9 < 2 && t < 16) continue;
        const x = Math.round(fx + nx * w);
        const y = Math.round(fy + ny * w);
        if (t > 20) {
          dot(scratch, x, y, Math.abs(w) < 1.2 ? 2 : 1);
          continue;
        }
        let v = 2;
        if (Math.abs(w) < 1.1) {
          v = 1; // crisp dark engraved quill center line
        } else if (Math.abs(w) < 2.3) {
          v = 2;
        } else if (w < 0) {
          // Shaded feather barbs diagonal linework
          const barb = Math.floor(t + w * 0.55 + 80) % 4 === 0;
          v = barb ? 1 : (bayerAt(x, y) < 0.78 ? 2 : 1);
        } else {
          const barb = Math.floor(t - w * 0.55 + 80) % 5 === 0;
          v = barb ? 1 : 2;
        }
        if (Math.abs(t - gleamPos + 8) < 4.0 && Math.abs(w) > 1.2) v = 2;
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 2);

    // Crossed engraved steel sword (upper-right tip to lower-left pommel)
    for (let t = -33; t <= 33; t += 0.5) {
      const sx = 78 + cxShift + t * 0.75;
      const sy = 76 - t * 0.75;
      const nx = 0.707;
      const ny = 0.707;
      if (t >= -9) {
        const bw = t > 24 ? 7.2 * (1 - (t - 24) / 9.4) : 5.2;
        for (let w = -bw; w <= bw; w += 0.5) {
          const x = Math.round(sx + nx * w);
          const y = Math.round(sy + ny * w);
          let v = 2;
          if (Math.abs(w) < 0.9 && t < 24) v = 1; // fuller groove
          else if (w < 0) v = 2;
          else v = ((x + y) % 3 === 0) ? 1 : (bayerAt(x, y) < 0.45 ? 2 : 1);
          if (Math.abs(t - gleamPos) < 3.6) v = 2;
          dot(scratch, x, y, v);
        }
      } else if (t >= -26) {
        // Wrapped leather grip
        for (let w = -2.6; w <= 2.6; w += 0.5) {
          const x = Math.round(sx + nx * w);
          const y = Math.round(sy + ny * w);
          dot(scratch, x, y, (Math.floor(t * 0.7) & 1) ? 1 : (w < 0.5 ? 2 : 1));
        }
      } else {
        // Faceted jewel-set pommel
        for (let oy = -5; oy <= 5; oy++) {
          for (let ox = -5; ox <= 5; ox++) {
            const d = Math.abs(ox) + Math.abs(oy);
            if (d > 6) continue;
            const v = d <= 2 && ox <= 0 && oy <= 0 ? 2 : (d >= 4 ? (ox + oy < 0 ? 2 : 1) : 1);
            dot(scratch, Math.round(sx + ox), Math.round(sy + oy), v);
          }
        }
      }
    }
    // Ornate brass crossguard
    const gx = 78 + cxShift - 9.8 * 0.75;
    const gy = 76 + 9.8 * 0.75;
    for (let w = -13; w <= 13; w += 0.5) {
      const cx = gx + 0.707 * w;
      const cy = gy + 0.707 * w;
      const tip = Math.abs(w) >= 10.5;
      for (let h = -2.2; h <= 2.2; h += 0.5) {
        const v = h < 0 ? 2 : (tip ? 2 : (bayerAt(Math.round(cx), Math.round(cy)) < 0.4 ? 2 : 1));
        dot(scratch, Math.round(cx - h * 0.707), Math.round(cy + h * 0.707), v);
      }
    }
    flush(frameBuf, 2);

    // Blade-tip twinkle sparkle
    if (f >= 16 && f <= 26) {
      const r = [0, 3, 5, 8, 10, 8, 6, 4, 2, 1, 0][f - 16];
      const tx = Math.round(103 + cxShift);
      const ty = 51;
      for (let k = -r; k <= r; k++) {
        dot(frameBuf, tx + k, ty - 1, 1);
        dot(frameBuf, tx + k, ty + 1, 1);
        dot(frameBuf, tx - 1, ty + k, 1);
        dot(frameBuf, tx + 1, ty + k, 1);
      }
      for (let k = -r; k <= r; k++) {
        dot(frameBuf, tx + k, ty, 2);
        dot(frameBuf, tx, ty + k, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    frameBuf.fill(0);
    scratch.fill(0);

    drawBanner(f);
    drawCrossbar();
    drawFeatherAndSword(f);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_guild_emblem_mono;
},
function(){
const gui_save_crystal_mono = (() => {
  // セーブの結晶 1-bit 12fps 48コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function drawRing(cy, rx, ry, backOnly, frontOnly, bright) {
    const steps = 128;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const sa = Math.sin(a);
      if (backOnly && sa > 0) continue;
      if (frontOnly && sa <= 0) continue;
      const x = Math.round(78 + Math.cos(a) * rx);
      const y = Math.round(cy + sa * ry);
      if (!bright && (i & 3) === 0) continue;
      // Crisp white energy ribbon framed cleanly in black ink
      dot(frameBuf, x, y - 2, 1);
      dot(frameBuf, x, y + 2, 1);
      dot(frameBuf, x - 1, y, 1);
      dot(frameBuf, x + 1, y, 1);
      dot(frameBuf, x, y, 2);
      if (bright) dot(frameBuf, x, y - 1, 2);
    }
  }

  function drawPedestal(f) {
    const glowBeat = Math.sin((f * Math.PI * 2) / 48) > 0.05;
    for (let y = 108; y <= 138; y++) {
      const hw = y <= 116 ? 46 : (y <= 126 ? 41 : 48);
      const ry = y <= 116 ? 13 : (y <= 126 ? 11.5 : 12.5);
      const baseY = y <= 116 ? 113 : (y <= 126 ? 124 : 131);
      for (let x = 78 - hw; x <= 78 + hw; x++) {
        const dx = (x - 78) / hw;
        const dy = (y - baseY) / ry;
        if (dx * dx + dy * dy > 1.05) continue;
        let v = 2;
        if (y <= 111) {
          v = dx < 0.35 ? 2 : (bayerAt(x, y) < 0.65 ? 2 : 1);
        } else if (y <= 116) {
          const sh = 0.68 - dx * 0.36;
          v = bayerAt(x, y) < sh ? 2 : 1;
        } else if (y <= 126) {
          const sh = 0.62 - dx * 0.38;
          const h = ((x + y) % 5 === 0) && dx > 0.15 ? 0.25 : 0;
          v = bayerAt(x, y) < sh - h ? 2 : 1;
          // Carved rune band around pedestal waist
          if (y >= 119 && y <= 123) {
            const runeOn = Math.abs(x - 78) % 12 < 6;
            v = runeOn ? (glowBeat ? 2 : (bayerAt(x, y) < 0.6 ? 2 : 1)) : 1;
          }
        } else {
          const sh = 0.56 - dx * 0.36;
          v = y === 129 && dx < 0.4 ? 2 : (bayerAt(x, y) < sh ? 2 : 1);
          if (y > 134 && bayerAt(x, y) > 0.35) v = 1;
        }
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);

    // Top recessed glowing pool well
    for (let y = 102; y <= 117; y++) {
      for (let x = 44; x <= 112; x++) {
        const dx = (x - 78) / 31.5;
        const dy = (y - 109.5) / 7.5;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        let v = 1;
        if (d < 0.26) v = 2;
        else if (d < 0.64) v = glowBeat ? (Math.floor(d * 10) % 2 === 0 ? 2 : 1) : (bayerAt(x, y) < 0.4 ? 2 : 1);
        else if (d > 0.88) v = 1;
        dot(frameBuf, x, y, v);
      }
    }
  }

  function fillTri(ax, ay, bx, by, cx, cy, shadeMode) {
    const x0 = Math.floor(Math.min(ax, bx, cx));
    const x1 = Math.ceil(Math.max(ax, bx, cx));
    const y0 = Math.floor(Math.min(ay, by, cy));
    const y1 = Math.ceil(Math.max(ay, by, cy));
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 0.01) return;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const w0 = ((bx - x) * (cy - y) - (by - y) * (cx - x)) / area;
        const w1 = ((cx - x) * (ay - y) - (cy - y) * (ax - x)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;

        let v = 2;
        if (shadeMode === 5) v = 2;
        else if (shadeMode === 4) v = bayerAt(x, y) < 0.88 ? 2 : 1;
        else if (shadeMode === 3) v = ((x + y) % 6 === 0) ? 1 : 2;
        else if (shadeMode === 2) v = ((x - y + 312) % 4 === 0) ? 1 : (bayerAt(x, y) < 0.65 ? 2 : 1);
        else if (shadeMode === 1) v = ((x + y) % 3 === 0 || (x - y + 312) % 5 === 0) ? 1 : (bayerAt(x, y) < 0.5 ? 2 : 1);
        else v = bayerAt(x, y) < 0.16 ? 2 : 1;
        dot(scratch, x, y, v);
      }
    }
  }

  function drawLineOnScratch(ax, ay, bx, by, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + ((bx - ax) * i) / n);
      const py = Math.round(ay + ((by - ay) * i) / n);
      for (let oy = 0; oy < w; oy++) {
        for (let ox = 0; ox < w; ox++) {
          dot(scratch, px + ox, py + oy, v);
        }
      }
    }
  }

  function drawCrystal(f) {
    const bob = Math.sin((f * Math.PI * 2) / 48) * 5.6;
    const spin = (f / 48) * Math.PI * 0.5;
    const cy = 61 + bob;
    const topY = cy - 41;
    const botY = cy + 37;
    const midY = cy - 2;
    const R = 31.5;

    const verts = [];
    for (let i = 0; i < 4; i++) {
      const a = spin + i * (Math.PI / 2);
      verts.push({
        x: 78 + Math.cos(a) * R,
        y: midY + Math.sin(a) * 9.5,
        z: Math.sin(a)
      });
    }

    for (let i = 0; i < 4; i++) {
      const a = verts[i];
      const b = verts[(i + 1) % 4];
      if (a.z + b.z <= 0.01) continue;
      const mx = (a.x + b.x) * 0.5 - 78;
      const topLight = -0.58 * (mx / R) + 0.62;
      const botLight = -0.52 * (mx / R) + 0.22;
      const ti = Math.max(0, Math.min(5, Math.floor(topLight * 5.2)));
      const bi = Math.max(0, Math.min(4, Math.floor(botLight * 4.2)));

      fillTri(78, topY, a.x, a.y, b.x, b.y, ti);
      fillTri(78, botY, b.x, b.y, a.x, a.y, bi);
    }

    // Crisp engraved crystal facet ridges (ink edge paired with bright white glint)
    for (let i = 0; i < 4; i++) {
      const a = verts[i];
      const b = verts[(i + 1) % 4];
      if (a.z + b.z <= 0.01) continue;
      drawLineOnScratch(a.x, a.y, b.x, b.y, 1, 2);
      drawLineOnScratch(a.x, a.y - 1, b.x, b.y - 1, 2, 1);
      if (a.z > 0.05) {
        drawLineOnScratch(78, topY, a.x, a.y, 1, 2);
        drawLineOnScratch(77, topY, a.x - 1, a.y, 2, 1);
        drawLineOnScratch(78, botY, a.x, a.y, 1, 2);
      }
    }

    // Inner gleaming crystal glint diamond
    const core = Math.round(cy - 8);
    const big = (f % 16) < 8 ? 4 : 2;
    for (let k = -big; k <= big; k++) {
      dot(scratch, 76 + k, core - 1, 1);
      dot(scratch, 76 + k, core + 1, 1);
      dot(scratch, 75, core + k, 1);
      dot(scratch, 77, core + k, 1);
    }
    for (let k = -big; k <= big; k++) {
      dot(scratch, 76 + k, core, 2);
      dot(scratch, 76, core + k, 2);
    }

    flush(frameBuf, 3);
  }

  function drawOrbitMotes(f, front) {
    for (let i = 0; i < 4; i++) {
      const a = (f / 48) * Math.PI * 2 + i * (Math.PI / 2);
      const sa = Math.sin(a);
      if (front ? sa <= 0 : sa > 0) continue;
      const mx = Math.round(78 + Math.cos(a) * (42 + (i % 2) * 6));
      const my = Math.round(64 + sa * 11 + Math.sin(a * 2 + f * 0.1) * 9);
      const r = sa > 0.35 || i === 0 ? 5 : 3;
      for (let k = -r; k <= r; k++) {
        dot(frameBuf, mx + k, my - 1, 1);
        dot(frameBuf, mx + k, my + 1, 1);
        dot(frameBuf, mx - 1, my + k, 1);
        dot(frameBuf, mx + 1, my + k, 1);
      }
      for (let k = -r; k <= r; k++) {
        dot(frameBuf, mx + k, my, 2);
        dot(frameBuf, mx, my + k, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    frameBuf.fill(0);
    scratch.fill(0);

    const waveT = (f % 24) / 24;
    const rx = 31 + waveT * 27;
    const ry = 8.5 + waveT * 7.5;
    const ringY = 102 - waveT * 19;

    drawPedestal(f);
    drawRing(ringY, rx, ry, true, false, waveT < 0.58);
    drawOrbitMotes(f, false);
    drawCrystal(f);
    drawRing(ringY, rx, ry, false, true, waveT < 0.58);
    drawOrbitMotes(f, true);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_save_crystal_mono;
},
function(){
const gui_shop_coin_mono = (() => {
  // お店アイコン 1-bit 12fps 36コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function drawAwning(bounceY, flapWave) {
    const topY = 23 + bounceY;
    const slopeBot = 54 + bounceY;
    const stripeCount = 6;

    // Stippled drop shadow under canopy valance
    for (let y = slopeBot + 2; y <= slopeBot + 14; y++) {
      for (let x = 24; x <= 132; x++) {
        if (y > slopeBot + 10 && (x < 30 || x > 126)) continue;
        if (bayerAt(x, y) < 0.36) dot(frameBuf, x, y, 1);
      }
    }

    // Sloped red-and-white striped fabric roof
    for (let y = topY + 4; y <= slopeBot; y++) {
      const t = (y - (topY + 4)) / Math.max(1, slopeBot - (topY + 4));
      const half = Math.round(49 + t * 11.5);
      for (let x = 78 - half; x <= 78 + half; x++) {
        const u = (x - (78 - half)) / (half * 2 + 1);
        const sIdx = Math.min(stripeCount - 1, Math.floor(u * stripeCount));
        const isDarkStripe = sIdx % 2 === 0;
        const localU = (u * stripeCount) - sIdx;
        const puff = Math.sin(localU * Math.PI);
        let v = 2;
        if (isDarkStripe) {
          // Deep engraved red stripe (dense hatch + bright crest seam)
          let lum = 0.14 + puff * 0.24 - t * 0.08;
          if (x > 78 + half - 6) lum -= 0.14;
          if (y === slopeBot) lum -= 0.16;
          const h1 = ((x + y) % 3 === 0) ? 0.22 : 0;
          const h2 = ((x - y + 312) % 4 === 0) ? 0.18 : 0;
          v = lum - h1 - h2 > bayerAt(x, y) * 0.85 ? 2 : 1;
          if (localU > 0.18 && localU < 0.30 && t > 0.12 && t < 0.72 && (y & 1) === 0) v = 2;
        } else {
          // Clean snowy cream stripe with subtle stitch shadows along edges
          let lum = 0.96 - (1 - puff) * 0.26 - (y === slopeBot ? 0.25 : 0);
          if (x > 78 + half - 5) lum -= 0.2;
          v = lum > bayerAt(x, y) * 0.8 ? 2 : 1;
        }
        dot(scratch, x, y, v);
      }
    }

    // Scalloped hanging valance flaps
    const flapW = 120 / stripeCount;
    for (let s = 0; s < stripeCount; s++) {
      const xStart = Math.round(18 + s * flapW);
      const xEnd = Math.round(18 + (s + 1) * flapW);
      const cx = (xStart + xEnd) * 0.5;
      const hw = Math.max(1, (xEnd - xStart) * 0.5);
      const isDark = s % 2 === 0;
      const sway = Math.round(Math.sin(flapWave + s * 0.85) * 1.8);
      for (let x = xStart; x <= xEnd; x++) {
        const u = (x - cx) / hw;
        const curve = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 10.5);
        const botY = slopeBot + 4 + curve + sway;
        for (let y = slopeBot + 1; y <= botY; y++) {
          let v = 2;
          if (y >= botY - 1 || y <= slopeBot + 2) {
            v = 1;
          } else if (isDark) {
            const shade = 0.18 + (1 - Math.abs(u)) * 0.18;
            const h = ((x + y) % 3 === 0) ? 0.2 : 0;
            v = shade - h > bayerAt(x, y) * 0.85 ? 2 : 1;
          } else {
            const shade = y === slopeBot + 3 ? 0.55 : (0.94 - Math.abs(u) * 0.22);
            v = shade > bayerAt(x, y) * 0.8 ? 2 : 1;
          }
          dot(scratch, x, y, v);
        }
      }
    }
    flush(frameBuf, 3);

    // Top wooden mounting beam + decorative end knobs
    for (let x = 22; x <= 134; x++) {
      for (let y = topY - 3; y <= topY + 5; y++) {
        let v = 2;
        if (y <= topY - 1) v = (x % 19 === 0) ? 1 : 2;
        else if (y <= topY + 2) v = ((x + y * 2) % 7 === 0) ? 1 : (bayerAt(x, y) < 0.6 ? 2 : 1);
        else v = bayerAt(x, y) < 0.28 ? 2 : 1;
        dot(scratch, x, y, v);
      }
    }
    for (const fx of [19, 137]) {
      for (let y = topY - 5; y <= topY + 7; y++) {
        for (let x = fx - 4; x <= fx + 4; x++) {
          const dx = (x - fx) / 4.5;
          const dy = (y - (topY + 1)) / 6.5;
          if (dx * dx + dy * dy > 1.0) continue;
          const v = (dy < -0.2 && dx < 0.3) ? 2 : (dy > 0.45 || dx > 0.4 ? 1 : (bayerAt(x, y) < 0.65 ? 2 : 1));
          dot(scratch, x, y, v);
        }
      }
    }
    flush(frameBuf, 3);
  }

  function drawCoin(f) {
    const angle = (f / 36) * Math.PI * 2;
    const ca = Math.cos(angle);
    const faceW = Math.max(5.0, Math.abs(ca) * 32.0);
    const rimDir = ca >= 0 ? 1 : -1;
    const thick = (1 - Math.abs(ca)) * 12.0 + 4.5;
    const bob = Math.sin(angle * 2) * 3.0;
    const cy = 104 + bob;
    const ry = 32.0;
    const cx = 78;

    // Ground ellipse stipple shadow
    for (let y = 138; y <= 143; y++) {
      for (let x = Math.round(cx - faceW * 0.85); x <= Math.round(cx + faceW * 0.85); x++) {
        const dx = (x - cx) / Math.max(4, faceW * 0.85);
        const dy = (y - 140.5) / 2.8;
        if (dx * dx + dy * dy <= 1.0 && bayerAt(x, y) < 0.55) {
          dot(frameBuf, x, y, 1);
        }
      }
    }

    // Thick milled edge cylinder
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (dy * dy > 1.0) continue;
      const edgeW = faceW * Math.sqrt(1 - dy * dy);
      const xStart = Math.round(cx - edgeW + (rimDir > 0 ? 0 : -thick));
      const xEnd = Math.round(cx + edgeW + (rimDir > 0 ? thick : 0));
      for (let x = xStart; x <= xEnd; x++) {
        const ridge = Math.abs(y - Math.round(cy)) % 5 === 0;
        let lum = 0.45 - dy * 0.35;
        if (ridge) lum -= 0.28;
        const v = lum > bayerAt(x, y) * 0.9 ? 2 : 1;
        dot(scratch, x, y, v);
      }
    }

    // Coin front face with raised rim, recessed ring & embossed diamond crest
    const faceCX = cx - rimDir * thick * 0.35;
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (dy * dy > 1.0) continue;
      const edgeW = Math.max(2.6, faceW * Math.sqrt(1 - dy * dy));
      for (let x = Math.round(faceCX - edgeW); x <= Math.round(faceCX + edgeW); x++) {
        const dx = (x - faceCX) / edgeW;
        const r = Math.hypot(dx, dy);
        if (r > 1.02) continue;

        let lum = 0.85;
        if (r > 0.78) {
          lum = (-dx - dy) > 0.1 ? 0.98 : ((dx + dy) > 0.35 ? 0.28 : 0.72);
        } else if (r > 0.69) {
          lum = (-dx - dy) > 0 ? 0.12 : 0.68;
        } else {
          const ax = Math.abs(dx);
          const ay = Math.abs(dy);
          const diam = ax * 0.96 + ay * 0.76;
          const inDiamond = diam < 0.50;
          const onDiamEdge = diam >= 0.44 && diam < 0.50;
          const inCore = ax * 1.15 + ay * 0.92 < 0.22;
          if (inDiamond && faceW > 11.0) {
            if (onDiamEdge) lum = (dx + dy < 0.1) ? 0.08 : 0.96;
            else if (inCore) lum = dy < 0.08 ? 1.0 : 0.38;
            else lum = (dx < 0 && dy < 0.1) ? 0.96 : (dy > 0.1 ? 0.16 : 0.48);
          } else {
            lum = 0.74 - (dx * 0.24 + dy * 0.30);
            if (((x - y + 312) % 6 === 0) && lum < 0.72) lum -= 0.20;
          }
          // Specular sweeping sheen ribbon across broad coin face
          const sweep = (x - faceCX) * 0.65 + (y - cy) * 0.48 + ((f % 18) * 3.6 - 30);
          if (Math.abs(ca) > 0.55 && Math.abs(sweep) < 4.8) lum = 1.0;
        }
        const v = lum > 0.92 ? 2 : (lum < 0.1 ? 1 : (bayerAt(x, y) < lum ? 2 : 1));
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);
  }

  function drawSpark(cx, cy, r) {
    if (r < 2) return;
    for (let k = -r; k <= r; k++) {
      dot(frameBuf, cx + k, cy - 1, 1);
      dot(frameBuf, cx + k, cy + 1, 1);
      dot(frameBuf, cx - 1, cy + k, 1);
      dot(frameBuf, cx + 1, cy + k, 1);
    }
    for (let k = -r; k <= r; k++) {
      dot(frameBuf, cx + k, cy, 2);
      dot(frameBuf, cx, cy + k, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    frameBuf.fill(0);
    scratch.fill(0);

    const bounceY = Math.round(Math.sin((f * Math.PI * 2) / 18) * 2.8);
    const flapWave = (f * Math.PI * 2) / 18;
    drawAwning(bounceY, flapWave);
    drawCoin(f);

    const s1 = f % 18;
    if (s1 < 9) drawSpark(30, 88, [0, 3, 6, 8, 9, 7, 5, 3, 0][s1]);
    const s2 = (f + 9) % 18;
    if (s2 < 9) drawSpark(126, 78, [0, 3, 6, 8, 9, 7, 5, 3, 0][s2]);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_shop_coin_mono;
},
function(){
const gui_inn_bed_mono = (() => {
  // 宿屋アイコン 1-bit 12fps 48コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function fillBox(x0, y0, x1, y1, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const v = fn(x, y);
        if (v) dot(scratch, x, y, v);
      }
    }
  }

  function drawBed(breath) {
    // Ground stippled shadow beneath bed frame
    for (let y = 121; y <= 135; y++) {
      const pad = (y <= 123 || y >= 133) ? 10 : 2;
      for (let x = 20 + pad; x <= 136 - pad; x++) {
        if (bayerAt(x, y) < 0.42) dot(frameBuf, x, y, 1);
      }
    }

    // Wooden headboard panel with curved arch & vertical grain
    fillBox(21, 58, 43, 123, (x, y) => {
      if (y < 67 && Math.abs(x - 32) > (y - 58) * 1.4 + 4) return 0;
      const woodGrain = ((x + Math.floor(Math.sin(y * 0.14) * 1.6)) % 5 === 0) ? 0.28 : 0;
      let lum = y < 68 ? 0.72 : (y > 108 ? 0.24 : 0.48);
      if (x === 32) lum -= 0.22;
      if (x <= 25) lum += 0.22;
      if (x >= 39) lum -= 0.18;
      return lum - woodGrain > bayerAt(x, y) * 0.9 ? 2 : 1;
    });
    // Left post with rounded finial knob
    fillBox(17, 50, 26, 127, (x, y) => {
      if (y <= 58) {
        const dx = (x - 21.5) / 4.8;
        const dy = (y - 54.0) / 4.5;
        if (dx * dx + dy * dy > 1.0) return 0;
        return (dy < -0.1 && dx < 0.3) ? 2 : (dy > 0.45 ? 1 : (bayerAt(x, y) < 0.65 ? 2 : 1));
      }
      if (y >= 119) return bayerAt(x, y) < 0.22 ? 2 : 1;
      const lum = x <= 19 ? 0.9 : (x >= 24 ? 0.16 : 0.52);
      return bayerAt(x, y) < lum ? 2 : 1;
    });
    flush(frameBuf, 3);

    // Bed wooden mattress base rail + legs
    fillBox(28, 107, 130, 123, (x, y) => {
      if (y >= 118 && x > 38 && x < 114) return 0;
      if (y === 107 || y === 108) return 2;
      const lum = (y <= 113 ? 0.56 : 0.26) - ((x % 23 === 0) ? 0.2 : 0);
      return bayerAt(x, y) < lum ? 2 : 1;
    });
    flush(frameBuf, 3);

    // Crisp white mattress side visible beneath sheet fold
    fillBox(31, 91, 130, 107, (x, y) => {
      if (y <= 95) return 2;
      if (y <= 101) return bayerAt(x, y) < 0.88 ? 2 : 1;
      return bayerAt(x, y) < 0.58 ? 2 : 1;
    });
    flush(frameBuf, 3);

    // Fluffy white pillow leaning against headboard
    for (let y = 66; y <= 96; y++) {
      for (let x = 27; x <= 68; x++) {
        const dx = (x - 47.5) / 20.5;
        const dy = (y - 81.0) / 14.2;
        const boxD = Math.pow(Math.abs(dx), 2.5) + Math.pow(Math.abs(dy), 2.3);
        if (boxD > 1.0) continue;
        let lum = 0.98;
        if (dy > 0.45 || dx > 0.68) lum = 0.52;
        else if (dy > 0.16) lum = 0.82;
        if (Math.hypot(dx - 0.06, dy - 0.06) < 0.34 && dy > -0.08) lum = 0.62;
        const v = lum > 0.92 ? 2 : (bayerAt(x, y) < lum ? 2 : 1);
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);

    // Folded snowy cuff sheet overlapping quilted blanket
    fillBox(60, 76 - breath, 76, 109, (x, y) => {
      if (y > 107 - (x > 66 ? 2 : 0)) return 0;
      let lum = y < 82 - breath ? 1.0 : (x <= 63 ? 0.72 : (y > 99 ? 0.58 : 0.92));
      if (x === 76) lum = 0.45;
      return lum > 0.94 ? 2 : (bayerAt(x, y) < lum ? 2 : 1);
    });
    flush(frameBuf, 3);

    // Plush royal-blue diamond-quilted comforter (woodcut tone + stitch lines)
    for (let y = 73 - breath; y <= 112; y++) {
      for (let x = 71; x <= 132; x++) {
        const rx = (x - 101) / 31;
        const topCurve = 75 - breath + Math.max(0, (Math.abs(x - 99) - 18) * 0.35);
        if (y < topCurve) continue;
        if (x > 128 && y < topCurve + 5) continue;
        const overhang = y >= 93;
        let v = 2;
        if (!overhang) {
          let lum = 0.56 - (y - topCurve) * 0.015 - Math.max(0, rx) * 0.14;
          const d1 = Math.abs(((x + y) % 16) - 8);
          const d2 = Math.abs(((x - y + 312) % 16) - 8);
          const stitch = (d1 === 0 || d2 === 0) && y > topCurve + 3 && x > 75 && x < 126;
          if (stitch) {
            v = 1;
          } else {
            const h = ((x + y) % 5 === 0) ? 0.15 : 0;
            v = lum - h > bayerAt(x, y) * 0.9 ? 2 : 1;
          }
          // Bright puffy crest highlight
          if (y >= Math.round(topCurve + 2) && y <= Math.round(topCurve + 5) && x > 78 && x < 118) {
            v = stitch ? 1 : (bayerAt(x, y) < 0.86 ? 2 : 1);
          }
        } else {
          const fold = Math.sin((x - 71) * 0.25);
          let lum = (y > 105 ? 0.12 : (y > 99 ? 0.22 : 0.38)) + fold * 0.12;
          const h = ((x + y) % 4 === 0) ? 0.14 : 0;
          v = lum - h > bayerAt(x, y) * 0.9 ? 2 : 1;
        }
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);

    // Shorter right footboard with finial cap
    fillBox(122, 81, 136, 127, (x, y) => {
      if (y <= 88) {
        const dx = (x - 129) / 7.2;
        const dy = (y - 84.5) / 4.2;
        if (dx * dx + dy * dy > 1.0) return 0;
        return (dy < -0.15 && dx < 0.3) ? 2 : (dy > 0.45 ? 1 : (bayerAt(x, y) < 0.65 ? 2 : 1));
      }
      if (y >= 119) return bayerAt(x, y) < 0.2 ? 2 : 1;
      const lum = x <= 125 ? 0.82 : (x >= 133 ? 0.14 : 0.46);
      return bayerAt(x, y) < lum ? 2 : 1;
    });
    flush(frameBuf, 3);
  }

  function drawCrescent(f) {
    const bob = Math.sin((f * Math.PI * 2) / 48) * 4.2;
    const tilt = Math.sin((f * Math.PI * 2) / 48) * 0.16;
    const cx = 101;
    const cy = 38 + bob;
    const ca = Math.cos(tilt);
    const sa = Math.sin(tilt);

    for (let y = 12; y <= 65; y++) {
      for (let x = 74; x <= 128; x++) {
        const rx = (x - cx) * ca + (y - cy) * sa;
        const ry = -(x - cx) * sa + (y - cy) * ca;
        const d1 = Math.hypot(rx, ry);
        const d2 = Math.hypot(rx - 9.2, ry - 3.6);
        if (d1 > 20.0 || d2 < 16.6) continue;
        let v = 2;
        if (d2 < 18.8 || ry > 10.5) {
          v = bayerAt(x, y) < 0.56 ? 2 : 1;
        } else if (ry > 3.0) {
          v = bayerAt(x, y) < 0.84 ? 2 : 1;
        }
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);
  }

  function drawRestMotes(f) {
    const motes = [
      { x: 56, y0: 62, h: 36, ph: 0 },
      { x: 74, y0: 54, h: 34, ph: 16 },
      { x: 124, y0: 66, h: 38, ph: 30 },
      { x: 45, y0: 46, h: 24, ph: 40 }
    ];
    for (const m of motes) {
      const t = ((f + m.ph) % 48) / 48;
      const y = Math.round(m.y0 - t * m.h);
      const x = Math.round(m.x + Math.sin(t * Math.PI * 2 + m.ph) * 4.5);
      if (y < 14 || y > 134) continue;
      if (t > 0.25 && t < 0.7) {
        const r = t > 0.35 && t < 0.6 ? 5 : 3;
        for (let k = -r; k <= r; k++) {
          dot(frameBuf, x + k, y - 1, 1);
          dot(frameBuf, x + k, y + 1, 1);
          dot(frameBuf, x - 1, y + k, 1);
          dot(frameBuf, x + 1, y + k, 1);
        }
        for (let k = -r; k <= r; k++) {
          dot(frameBuf, x + k, y, 2);
          dot(frameBuf, x, y + k, 2);
        }
      } else {
        dot(frameBuf, x, y - 1, 1);
        dot(frameBuf, x, y + 1, 1);
        dot(frameBuf, x - 1, y, 1);
        dot(frameBuf, x + 1, y, 1);
        dot(frameBuf, x, y, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    frameBuf.fill(0);
    scratch.fill(0);

    const breath = Math.round((Math.sin((f * Math.PI * 2) / 48) + 1) * 1.4);
    drawBed(breath);
    drawCrescent(f);
    drawRestMotes(f);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_inn_bed_mono;
},
function(){
const gui_blacksmith_anvil_mono = (() => {
  // 鍛冶屋アイコン 1-bit 12fps 24コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function drawAnvil(hitGlow) {
    // Ground contact shadow stipple
    for (let y = 128; y <= 136; y++) {
      const p = y >= 134 ? 10 : 4;
      for (let x = 42 + p; x <= 128 - p; x++) {
        if (bayerAt(x, y) < 0.48) dot(frameBuf, x, y, 1);
      }
    }

    // Heavy forged iron anvil silhouette
    for (let y = 74; y <= 131; y++) {
      for (let x = 19; x <= 137; x++) {
        let inside = false;
        let v = 1;

        if (y <= 90) {
          if (x >= 52 && x <= 133) {
            if (x > 122 && y > 85 && (x - 122) + (y - 85) > 11) continue;
            inside = true;
            if (y <= 76) {
              v = x < 110 ? 2 : (bayerAt(x, y) < 0.72 ? 2 : 1);
            } else if (y <= 78) {
              v = x < 98 ? 2 : (bayerAt(x, y) < 0.45 ? 2 : 1);
            } else if (y <= 83) {
              const lum = x < 74 ? 0.34 : (x > 118 ? 0.1 : 0.22);
              const h = ((x + y) % 4 === 0) ? 0.16 : 0;
              v = lum - h > bayerAt(x, y) * 0.9 ? 2 : 1;
            } else {
              v = bayerAt(x, y) < 0.12 ? 2 : 1;
            }
            // Hardy hole on right heel
            if (y >= 75 && y <= 78 && x >= 114 && x <= 119) v = 1;
            // Bright white spark impact reflection right on hammer strike zone
            if (hitGlow && y <= 79 && x >= 68 && x <= 97) {
              v = y <= 76 ? 2 : (bayerAt(x, y) < 0.78 ? 2 : 1);
            }
          } else if (x >= 19 && x < 52) {
            const t = (52 - x) / 33;
            const hy0 = 74 + t * 6.4;
            const hy1 = 91.5 - t * 9.6;
            if (y >= hy0 && y <= hy1) {
              inside = true;
              const u = (y - hy0) / Math.max(1, hy1 - hy0);
              if (u < 0.26) v = 2;
              else if (u < 0.55) v = bayerAt(x, y) < 0.38 ? 2 : 1;
              else v = bayerAt(x, y) < 0.1 ? 2 : 1;
              if (hitGlow && x > 40 && u < 0.32) v = 2;
            }
          }
        } else if (y <= 114) {
          const t = (y - 90) / 24;
          const squeeze = Math.sin(t * Math.PI) * 12.5;
          const xl = 59 + squeeze;
          const xr = 114 - squeeze * 0.9;
          if (x >= xl && x <= xr) {
            inside = true;
            const u = (x - xl) / Math.max(1, xr - xl);
            let lum = u < 0.18 ? 0.56 : (u < 0.42 ? 0.28 : (u < 0.76 ? 0.12 : 0.04));
            if (y <= 93) lum *= 0.2;
            const h = ((x - y + 312) % 4 === 0) ? 0.14 : 0;
            v = lum - h > bayerAt(x, y) * 0.9 ? 2 : 1;
          }
        } else {
          const t = (y - 114) / 17;
          const xl = 48 - t * 6.5;
          const xr = 122 + t * 6.5;
          if (x >= xl && x <= xr) {
            const inArch = y >= 124 && x >= 74 && x <= 95 && (y > 125 || Math.abs(x - 84.5) < 8);
            if (!inArch) {
              inside = true;
              if (y === 115 || y === 116) v = x < 96 ? 2 : (bayerAt(x, y) < 0.45 ? 2 : 1);
              else if (y >= 128) v = bayerAt(x, y) < 0.08 ? 2 : 1;
              else {
                const lum = x < 62 ? 0.32 : (x > 108 ? 0.08 : 0.16);
                v = bayerAt(x, y) < lum ? 2 : 1;
              }
            }
          }
        }

        if (inside) dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);

    // Hammered edge glints along anvil side
    for (const [gx, gy] of [[56, 79], [58, 79], [100, 81], [101, 81]]) {
      dot(frameBuf, gx, gy, 2);
    }
  }

  function drawHammer(angle) {
    const px = 121;
    const py = 72;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);

    // Wooden handle with leather-wrapped grip & pommel cap
    for (let u = -62; u <= 5; u += 0.5) {
      for (let v = -4.8; v <= 4.8; v += 0.5) {
        const x = Math.round(px + u * ca - v * sa);
        const y = Math.round(py + u * sa + v * ca);
        let c = 2;
        if (u > -18 && u < 0) {
          c = (Math.floor(u * 0.6) & 1) ? 1 : (v < 0 ? 2 : 1);
        } else if (u >= 0) {
          c = v < 0 ? 2 : 1;
        } else {
          const grain = (Math.floor(u + v * 2 + 120) % 7 === 0);
          if (v < -1.4) c = grain ? 1 : 2;
          else if (v < 2.0) c = grain ? 1 : (bayerAt(x, y) < 0.72 ? 2 : 1);
          else c = bayerAt(x, y) < 0.25 ? 2 : 1;
        }
        dot(scratch, x, y, c);
      }
    }

    // Heavy forged steel hammer head
    const hu = -51;
    for (let du = -11.5; du <= 11.5; du += 0.5) {
      for (let dv = -21; dv <= 21; dv += 0.5) {
        if (Math.abs(dv) > 16.5 && Math.abs(du) > 9.0) continue;
        const u = hu + du;
        const v = dv;
        const x = Math.round(px + u * ca - v * sa);
        const y = Math.round(py + u * sa + v * ca);
        let lum = 0.36;
        if (du < -6.5) lum = dv < 4 ? 0.96 : 0.65;
        else if (du < 1.0) lum = dv < -9 ? 0.85 : (dv < 11 ? 0.42 : 0.22);
        else if (du < 7.0) lum = 0.20;
        else lum = 0.06;
        if (dv > 16.5) lum = du < 0 ? 0.88 : 0.36;
        if (dv < -17.5 && Math.abs(du) < 4.8) lum = 0.92;
        if (Math.abs(du) < 2.4 && Math.abs(dv) < 3.4) lum = 0.75;
        const h = ((x + y) % 5 === 0) && lum < 0.7 && lum > 0.12 ? 0.15 : 0;
        dot(scratch, x, y, lum - h > bayerAt(x, y) * 0.9 ? 2 : 1);
      }
    }
    flush(frameBuf, 3);
  }

  function drawSparks(f) {
    const hits = [8, 20];
    for (const h of hits) {
      const age = (f - h + 24) % 24;
      if (age >= 9) continue;
      if (age <= 2) {
        const r = age === 0 ? 12 : (age === 1 ? 8 : 5);
        const ix = 81;
        const iy = 71;
        for (let k = -r; k <= r; k++) {
          dot(frameBuf, ix + k, iy - 2, 1);
          dot(frameBuf, ix + k, iy + 2, 1);
          dot(frameBuf, ix - 2, iy + k, 1);
          dot(frameBuf, ix + 2, iy + k, 1);
        }
        for (let k = -r; k <= r; k++) {
          dot(frameBuf, ix + k, iy, 2);
          dot(frameBuf, ix + k, iy - 1, 2);
          dot(frameBuf, ix, iy + k, 2);
        }
      }

      const jets = [
        { vx: -7.2, vy: -8.0 },
        { vx: -4.4, vy: -9.6 },
        { vx: 5.2, vy: -8.8 },
        { vx: 7.5, vy: -6.4 },
        { vx: -2.4, vy: -6.0 },
        { vx: 3.1, vy: -6.8 }
      ];
      for (let i = 0; i < jets.length; i++) {
        const j = jets[i];
        const t = age + 0.5;
        const sx = Math.round(81 + j.vx * t * 0.92);
        const sy = Math.round(69 + j.vy * t + 1.2 * t * t);
        if (sx < 10 || sx > DIM - 11 || sy < 10 || sy > DIM - 11) continue;
        const rad = age < 3 ? 2 : 1;
        for (let oy = -rad - 1; oy <= rad + 1; oy++) {
          for (let ox = -rad - 1; ox <= rad + 1; ox++) {
            const d = Math.abs(ox) + Math.abs(oy);
            if (d <= rad + 1) dot(frameBuf, sx + ox, sy + oy, d <= rad - 1 ? 2 : 1);
          }
        }
        dot(frameBuf, sx, sy, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    frameBuf.fill(0);
    scratch.fill(0);

    const subF = f % 12;
    const angles = [
      0.46, 0.54, 0.58, 0.48, 0.20, -0.06, -0.26, -0.14, 0.04, 0.16, 0.28, 0.38
    ];
    const angle = angles[subF];
    const hitGlow = subF === 6 || subF === 7;

    drawAnvil(hitGlow);
    drawHammer(angle);
    drawSparks(f);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_blacksmith_anvil_mono;
},
function(){
const gui_quest_exclam_mono = (() => {
  // クエスト発生印 1-bit 12fps 36コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  function drawHaloRing(f) {
    const wave = Math.sin((f * Math.PI * 2) / 36);
    const outerR = 55.5 + wave * 3.0;
    const innerR = outerR - 8.2;

    for (let y = 14; y <= 142; y++) {
      for (let x = 14; x <= 142; x++) {
        const dx = x - 78;
        const dy = y - 78;
        const d = Math.hypot(dx, dy);
        if (d < innerR || d > outerR) continue;
        const ang = Math.atan2(dy, dx);
        const light = (-0.5 * dx - 0.65 * dy) / outerR;
        let lum = 0.68 + light * 0.42;
        if (d > outerR - 2.2 && light < 0) lum = 0.14;
        if (d < innerR + 2.0 && light > 0.1) lum = 0.98;
        const pAng = (((ang - (f * Math.PI * 2) / 36) % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
        if (pAng < 0.28) lum = 1.0;
        const v = lum > 0.9 ? 2 : (bayerAt(x, y) < lum ? 2 : 1);
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);
  }

  function drawExclam(f, dy, sx, sy) {
    const cx = 78;
    const topY = 26 + dy;
    const botY = 89 + dy;
    const cyMid = (topY + botY) * 0.5;
    const gleam = ((f % 36) / 36) * 116 - 18;

    // Extruded dark 3D thickness shadow
    for (let y = Math.round(topY); y <= Math.round(botY); y++) {
      const t = (y - topY) / Math.max(1, botY - topY);
      const hw = (20.2 - t * 8.4) * sx;
      for (let x = Math.round(cx - hw + 5.0); x <= Math.round(cx + hw + 5.4); x++) {
        dot(scratch, x, y + 5, 1);
      }
    }

    // Faceted beveled golden exclamation pillar
    for (let y = Math.round(topY); y <= Math.round(botY); y++) {
      const t = (y - topY) / Math.max(1, botY - topY);
      let hw = (20.2 - t * 8.4) * sx;
      if (y < topY + 5.5) hw -= (topY + 5.5 - y) * 1.1;
      if (y > botY - 3.5) hw -= (y - (botY - 3.5)) * 0.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = (x - cx) / Math.max(1, hw);
        let lum = 0.86;
        if (Math.abs(dx) > 0.72) lum = dx < 0 ? 1.0 : 0.24;
        else if (y <= topY + 4.5) lum = 1.0;
        else if (y >= botY - 4.5) lum = 0.26;
        else if (dx > 0.30) lum = 0.62 - ((x + y) % 5 === 0 ? 0.16 : 0);
        else if (dx < -0.15 && t < 0.6) lum = 0.98;
        const gl = (x - cx) * 0.9 + (y - cyMid) * 0.75 + 45;
        if (Math.abs(gl - gleam) < 8.0 && lum >= 0.3) lum = 1.0;
        const v = lum > 0.93 ? 2 : (bayerAt(x, y) < lum ? 2 : 1);
        dot(scratch, x, y, v);
      }
    }

    // Chunky bottom dot with 3D underside
    const dotCY = Math.round(112 + dy * 0.7);
    const dotRX = 14.0 * sx;
    const dotRY = 13.5 * sy;
    for (let y = Math.round(dotCY - dotRY); y <= Math.round(dotCY + dotRY + 5); y++) {
      for (let x = Math.round(cx - dotRX); x <= Math.round(cx + dotRX + 5); x++) {
        const sd = Math.hypot((x - (cx + 4.0)) / dotRX, (y - (dotCY + 4.2)) / dotRY);
        if (sd <= 1.0) dot(scratch, x, y, 1);
      }
    }
    for (let y = Math.round(dotCY - dotRY); y <= Math.round(dotCY + dotRY); y++) {
      for (let x = Math.round(cx - dotRX); x <= Math.round(cx + dotRX); x++) {
        const dx = (x - cx) / dotRX;
        const dy2 = (y - dotCY) / dotRY;
        const d = Math.hypot(dx, dy2);
        if (d > 1.0) continue;
        let lum = 0.85;
        if (d > 0.72) lum = (-dx - dy2) > 0.25 ? 1.0 : 0.22;
        else if (dx < -0.1 && dy2 < -0.1) lum = 1.0;
        else if (dy2 > 0.38) lum = 0.48;
        const v = lum > 0.93 ? 2 : (bayerAt(x, y) < lum ? 2 : 1);
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let k = -r; k <= r; k++) {
      dot(scratch, cx + k, cy, 2);
      dot(scratch, cx, cy + k, 2);
    }
    const core = Math.floor(r * 0.32);
    for (let oy = -core; oy <= core; oy++) {
      for (let ox = -core; ox <= core; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= core) dot(scratch, cx + ox, cy + oy, 2);
      }
    }
    flush(frameBuf, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    frameBuf.fill(0);
    scratch.fill(0);

    const t = f / 36;
    let dy = 0;
    let sx = 1;
    let sy = 1;
    if (t < 0.14) {
      const u = t / 0.14;
      dy = Math.sin(u * Math.PI) * 5.6;
      sx = 1 + Math.sin(u * Math.PI) * 0.11;
      sy = 1 - Math.sin(u * Math.PI) * 0.09;
    } else if (t < 0.48) {
      const u = (t - 0.14) / 0.34;
      dy = -Math.sin(u * Math.PI) * 9.8;
      sx = 1 - Math.sin(u * Math.PI) * 0.06;
      sy = 1 + Math.sin(u * Math.PI) * 0.07;
    } else {
      dy = Math.sin(((t - 0.48) / 0.52) * Math.PI * 2) * 3.0;
    }

    drawHaloRing(f);
    drawExclam(f, dy, sx, sy);

    const a1 = f % 18;
    if (a1 < 9) star(122, 36, [0, 3, 6, 8, 9, 7, 5, 3, 0][a1]);
    const a2 = (f + 9) % 18;
    if (a2 < 9) star(32, 54, [0, 3, 5, 8, 9, 7, 5, 3, 0][a2]);
    const a3 = (f + 13) % 18;
    if (a3 < 8) star(120, 110, [0, 2, 5, 7, 6, 4, 2, 0][a3]);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_quest_exclam_mono;
},
function(){
const gui_quest_question_mono = (() => {
  // クエスト報告印 1-bit 12fps 48コマ
  const DIM = 156;
  const PIXELS = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(PIXELS);
  const scratch = new Uint8Array(PIXELS);

  const bayerAt = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function dot(buf, x, y, v) {
    if (x >= 4 && y >= 4 && x < DIM - 4 && y < DIM - 4) buf[y * DIM + x] = v;
  }

  function flush(target, thick) {
    const r = thick;
    const r2 = r * r + 0.35;
    for (let y = 4; y < DIM - 4; y++) {
      const row = y * DIM;
      for (let x = 4; x < DIM - 4; x++) {
        const i = row + x;
        if (!scratch[i]) continue;
        target[i] = scratch[i];
        if (r <= 0) continue;
        const edge = !scratch[i - 1] || !scratch[i + 1] || !scratch[i - DIM] || !scratch[i + DIM];
        if (!edge) continue;
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy > r2) continue;
            const nx = x + ox;
            const ny = y + oy;
            if (nx >= 4 && ny >= 4 && nx < DIM - 4 && ny < DIM - 4 && !scratch[ny * DIM + nx]) {
              target[ny * DIM + nx] = 1;
            }
          }
        }
      }
    }
    scratch.fill(0);
  }

  // Precompute signed distance & normals for thick carved question mark hook
  function buildSpine() {
    const pts = [];
    const cx = 78;
    const cy = 50;
    const rx = 28;
    const ry = 24;
    for (let i = 0; i <= 32; i++) {
      const a = Math.PI * 1.12 - (i / 32) * (Math.PI * 1.54);
      pts.push({
        x: cx + Math.cos(a) * rx,
        y: cy - Math.sin(a) * ry,
        r: i < 5 ? 11.8 + i * 0.3 : 13.0
      });
    }
    const stem = [
      [96, 66, 12.8],
      [86, 74, 12.5],
      [79, 81, 12.2],
      [78, 90, 11.8],
      [78, 95, 11.4]
    ];
    for (const [x, y, r] of stem) pts.push({ x, y, r });
    return pts;
  }

  const spine = buildSpine();
  const X0 = 32, X1 = 124, Y0 = 12, Y1 = 112;
  const GW = X1 - X0 + 1;
  const GH = Y1 - Y0 + 1;
  const qDist = new Float32Array(GW * GH);
  const qNx = new Float32Array(GW * GH);
  const qNy = new Float32Array(GW * GH);

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      let best = 999;
      let bnx = 0;
      let bny = 0;
      for (let i = 0; i < spine.length; i++) {
        const p = spine[i];
        const dx = x - p.x;
        const dy = y - p.y;
        const d = Math.hypot(dx, dy) - p.r;
        if (d < best) {
          best = d;
          bnx = dx / p.r;
          bny = dy / p.r;
        }
      }
      const idx = (y - Y0) * GW + (x - X0);
      qDist[idx] = best;
      qNx[idx] = bnx;
      qNy[idx] = bny;
    }
  }

  function drawBackHalo(f, dy) {
    const cy = 132 + dy * 0.2;
    const pulse = Math.sin((f * Math.PI * 2) / 48) * 3.0;
    const rx = 38 + pulse;
    const ry = 8.4 + pulse * 0.2;
    const steps = 88;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const x = Math.round(78 + Math.cos(a) * rx);
      const y = Math.round(cy + Math.sin(a) * ry);
      const front = Math.sin(a) > 0;
      if (front) {
        dot(frameBuf, x, y - 2, 1);
        dot(frameBuf, x, y + 2, 1);
        dot(frameBuf, x, y - 1, 2);
        dot(frameBuf, x, y, 2);
        dot(frameBuf, x, y + 1, 1);
      } else if ((i & 1) === 0) {
        dot(frameBuf, x, y - 1, 1);
        dot(frameBuf, x, y, 2);
        dot(frameBuf, x, y + 1, 1);
      }
    }
  }

  function drawQuestionMark(f, dy) {
    const oy = Math.round(dy);
    const gleam = ((f % 48) / 48) * 168 - 30;

    // Extruded dark 3D back thickness
    for (let y = Y0; y <= Y1; y++) {
      const rowOff = (y - Y0) * GW;
      for (let x = X0; x <= X1; x++) {
        if (qDist[rowOff + (x - X0)] <= 0.3) {
          dot(scratch, x + 5, y + 5 + oy, 1);
        }
      }
    }

    // Beveled front golden body with halftone + specular highlight band
    for (let y = Y0; y <= Y1; y++) {
      const rowOff = (y - Y0) * GW;
      for (let x = X0; x <= X1; x++) {
        const idx = rowOff + (x - X0);
        const d = qDist[idx];
        if (d > 0.1) continue;
        let lum = 0.62 - 0.36 * qNx[idx] - 0.42 * qNy[idx];
        if (d > -3.0) {
          lum = (-qNx[idx] - qNy[idx]) > 0.12 ? 1.0 : 0.22;
        }
        const band = x * 0.72 + (y + oy) * 0.85 - 52;
        if (Math.abs(band - gleam) < 7.5 && lum >= 0.2) lum = 1.0;
        const v = lum > 0.9 ? 2 : (bayerAt(x, y) < lum ? 2 : 1);
        dot(scratch, x, y + oy, v);
      }
    }

    // Chunky bottom dot
    const dotY = Math.round(119 + oy);
    const dotR = 13.0;
    for (let y = Math.round(dotY - dotR); y <= Math.round(dotY + dotR + 6); y++) {
      for (let x = Math.round(78 - dotR); x <= Math.round(78 + dotR + 6); x++) {
        if (Math.hypot((x - 83) / dotR, (y - (dotY + 5)) / dotR) <= 1.0) {
          dot(scratch, x, y, 1);
        }
      }
    }
    for (let y = Math.round(dotY - dotR); y <= Math.round(dotY + dotR); y++) {
      for (let x = Math.round(78 - dotR); x <= Math.round(78 + dotR); x++) {
        const dx = (x - 78) / dotR;
        const dy2 = (y - dotY) / dotR;
        const d = Math.hypot(dx, dy2);
        if (d > 1.0) continue;
        let lum = 0.86;
        if (d > 0.72) lum = (-dx - dy2) > 0.25 ? 1.0 : 0.2;
        else if (dx < -0.15 && dy2 < -0.15) lum = 1.0;
        else if (dy2 > 0.35) lum = 0.45;
        const v = lum > 0.92 ? 2 : (bayerAt(x, y) < lum ? 2 : 1);
        dot(scratch, x, y, v);
      }
    }
    flush(frameBuf, 3);
  }

  function drawStar(cx, cy, r) {
    if (r < 2) return;
    for (let k = -r; k <= r; k++) {
      dot(scratch, cx + k, cy, 2);
      dot(scratch, cx, cy + k, 2);
    }
    const core = Math.floor(r * 0.3);
    for (let oy = -core; oy <= core; oy++) {
      for (let ox = -core; ox <= core; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= core) dot(scratch, cx + ox, cy + oy, 2);
      }
    }
    flush(frameBuf, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    frameBuf.fill(0);
    scratch.fill(0);

    const dy = Math.sin((f * Math.PI * 2) / 48) * 4.2;
    drawBackHalo(f, dy);
    drawQuestionMark(f, dy);

    const s1 = f % 24;
    if (s1 < 10) drawStar(121, 38, [0, 3, 5, 8, 10, 8, 6, 4, 2, 0][s1]);
    const s2 = (f + 12) % 24;
    if (s2 < 10) drawStar(34, 82, [0, 2, 5, 7, 8, 7, 5, 3, 1, 0][s2]);
    const s3 = (f + 18) % 24;
    if (s3 < 8) drawStar(112, 112, [0, 2, 5, 6, 5, 3, 2, 0][s3]);

    for (let i = 0; i < PIXELS; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_quest_question_mono;
}
]);
