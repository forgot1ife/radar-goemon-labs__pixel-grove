window.pixelBatch("9201-mono",[
function(){
const ui_zoom_reset_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hatch = (x, y, period, dx, dy, width) => {
    const m = ((x * dx + y * dy) % period + period) % period;
    return m < width;
  };
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) {
      buf[yi * S + xi] = v;
    }
  };
  const fillRect = (x, y, w, h, v) => {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) setPx(x + i, y + j, v);
    }
  };
  const drawSparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = cx | 0;
    const y0 = cy | 0;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(x0 + i, y0 - 1, 1);
      setPx(x0 + i, y0 + 1, 1);
      setPx(x0 - 1, y0 + i, 1);
      setPx(x0 + 1, y0 + i, 1);
    }
    setPx(x0 - r - 2, y0, 1);
    setPx(x0 + r + 2, y0, 1);
    setPx(x0, y0 - r - 2, 1);
    setPx(x0, y0 + r + 2, 1);
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) setPx(x0 + i, y0 + j, 1);
      }
    }
    for (let i = -r; i <= r; i++) {
      setPx(x0 + i, y0, 2);
      setPx(x0, y0 + i, 2);
    }
    setPx(x0 - 1, y0 - 1, 2);
    setPx(x0 + 1, y0 - 1, 2);
    setPx(x0 - 1, y0 + 1, 2);
    setPx(x0 + 1, y0 + 1, 2);
  };

  // Magnifying glass geometry centered so full icon spans ~126px (81% occ)
  const LX = 65;
  const LY = 63;
  const R_OUT = 47;
  const R_IN = 38;
  const R_GLASS = 35;

  // Handle axis: unit vector from (LX, LY) toward bottom-right
  const UX = Math.SQRT1_2;
  const UY = Math.SQRT1_2;
  const NX = -UY;
  const NY = UX;

  const base = new Uint8Array(N);

  function buildBase() {
    buf.fill(0);

    // 1. Handle & collar (drawn behind outer bezel)
    for (let y = 80; y <= 146; y++) {
      for (let x = 80; x <= 146; x++) {
        const dx = x - LX;
        const dy = y - LY;
        const s = dx * UX + dy * UY; // distance along handle axis
        const p = dx * NX + dy * NY; // perpendicular offset

        if (s < 42 || s > 98) continue;

        // Collar ferrule (s: 42..56), flared grip (s: 56..98)
        let hw = 0;
        if (s < 56) {
          hw = 9.5 + (s - 42) * 0.14;
        } else {
          const t = (s - 56) / 42;
          hw = 10.6 + Math.sin(t * Math.PI * 0.9) * 1.4;
          if (s > 88) {
            const cap = (s - 88) / 10;
            hw *= Math.sqrt(Math.max(0, 1 - cap * cap));
          }
        }
        const ap = Math.abs(p);
        if (ap > hw + 3.2) continue;

        if (ap > hw) {
          setPx(x, y, 1);
          continue;
        }

        // Internal ink dividers for ferrule & grip rings
        if (Math.abs(s - 55.5) < 1.3 || Math.abs(s - 59.5) < 1.0) {
          setPx(x, y, 1);
          continue;
        }

        const n = p / Math.max(1, hw); // -1 (top-right edge) to +1 (bottom-left edge)
        if (s < 56) {
          // Metallic ferrule: bright top highlight, mid hatched band, dark bottom
          let tone = 0.72 - n * 0.42;
          if (n < -0.22 && n > -0.75) tone = 0.96;
          if (n > 0.52) tone = 0.16;
          setPx(x, y, bayer(x, y) < tone ? 2 : 1);
        } else {
          // Dark engraved rubber/wood grip with crisp highlight stripe and knurled ridges
          const groove = s > 63 && s < 86 && ((s - 63) % 6.0) < 1.8;
          if (groove && n > -0.65 && n < 0.75) {
            setPx(x, y, n < -0.15 ? 2 : 1);
            continue;
          }
          if (n > -0.68 && n < -0.24 && s < 91) {
            // Crisp specular strip along upper-right face of cylinder
            setPx(x, y, (n > -0.58 && n < -0.34) ? 2 : (bayer(x, y) < 0.75 ? 2 : 1));
          } else if (n > 0.42 || s > 92) {
            setPx(x, y, 1);
          } else if (n > 0.05) {
            setPx(x, y, hatch(x, y, 4, 1, -1, 1) && bayer(x, y) < 0.4 ? 2 : 1);
          } else {
            const d = 0.48 - n * 0.35;
            setPx(x, y, bayer(x, y) < d ? 2 : 1);
          }
        }
      }
    }

    // 2. Magnifying glass rim & bevel
    for (let y = 10; y <= 116; y++) {
      for (let x = 12; x <= 118; x++) {
        const dx = x - LX;
        const dy = y - LY;
        const r = Math.hypot(dx, dy);
        if (r > R_OUT + 3.4) continue;

        // Outer black ink outline (slightly thicker on bottom-right shadow side)
        const lumAng = (dx * 0.65 + dy * 0.76) / Math.max(1, r);
        const outlineW = lumAng > 0.25 ? 3.2 : 2.6;
        if (r > R_OUT) {
          if (r <= R_OUT + outlineW) setPx(x, y, 1);
          continue;
        }

        // Raised metallic bezel ring
        if (r >= R_IN) {
          const band = (r - R_IN) / (R_OUT - R_IN); // 0 inner, 1 outer
          // Drop highlight on upper-left arc, cross-hatch shading on lower-right
          if (r < R_IN + 1.5) {
            setPx(x, y, lumAng < -0.15 ? 2 : 1);
            continue;
          }
          if (band > 0.84) {
            setPx(x, y, lumAng < -0.35 ? 2 : 1);
            continue;
          }
          // Specular highlight arcs
          const ang = Math.atan2(dy, dx);
          const inUpperArc = ang > -2.75 && ang < -1.15 && band > 0.22 && band < 0.72;
          const inSmallArc = ang > -0.9 && ang < -0.58 && band > 0.32 && band < 0.64;
          const inReflArc = ang > 0.95 && ang < 1.95 && band > 0.24 && band < 0.56;
          if (inUpperArc || inSmallArc) {
            setPx(x, y, 2);
          } else if (inReflArc) {
            setPx(x, y, bayer(x, y) < 0.55 ? 2 : 1);
          } else if (lumAng > 0.35) {
            // Deep woodcut shaded lower-right bezel
            const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
            setPx(x, y, cross || lumAng > 0.72 ? 1 : 2);
          } else if (lumAng > -0.25) {
            setPx(x, y, hatch(x, y, 3, 1, -1, 1) ? 1 : 2);
          } else {
            const dens = 0.82 - Math.abs(band - 0.5) * 0.4;
            setPx(x, y, bayer(x, y) < dens ? 2 : 1);
          }
          continue;
        }

        // Inner recessed shadow lip between bezel and glass
        if (r >= R_GLASS) {
          setPx(x, y, lumAng < -0.1 ? 1 : (bayer(x, y) < 0.2 ? 2 : 1));
          continue;
        }

        // Glass lens base tone (crisp airy white with woodcut lower-right shade)
        const nr = r / R_GLASS;
        let light = 0.98 - nr * 0.16 - lumAng * 0.18;
        // Soft curved inner glass reflection crescent on lower-right
        if (nr > 0.72 && nr < 0.90 && lumAng > 0.25) light += 0.26;
        // Dark rim vignette right next to bottom-right lip
        if (nr > 0.88 && lumAng < -0.2) light -= 0.42;

        if (light > 0.86) {
          setPx(x, y, 2);
        } else if (light > 0.62) {
          setPx(x, y, bayer(x, y) < (light - 0.1) ? 2 : 1);
        } else if (light > 0.44) {
          setPx(x, y, hatch(x, y, 4, 1, -1, 1) ? 1 : 2);
        } else {
          setPx(x, y, bayer(x, y) < light ? 2 : 1);
        }
      }
    }

    // Fine upper-left curved glass reflection ticks
    for (let a = -2.55; a <= -1.78; a += 0.02) {
      const rx = Math.round(LX + Math.cos(a) * 28);
      const ry = Math.round(LY + Math.sin(a) * 28);
      fillRect(rx - 1, ry - 1, 3, 3, 2);
    }

    base.set(buf);
  }

  function drawCornerBracket(x0, y0, sx, sy, arm, thick, halo) {
    // sx, sy point inward from corner (x0, y0)
    const xStart = sx > 0 ? x0 : x0 - arm + 1;
    const yStart = sy > 0 ? y0 : y0 - arm + 1;
    const xBar = sx > 0 ? x0 : x0 - thick + 1;
    const yBar = sy > 0 ? y0 : y0 - thick + 1;

    if (halo) {
      fillRect(xStart - 1, yBar - 1, arm + 2, thick + 2, 2);
      fillRect(xBar - 1, yStart - 1, thick + 2, arm + 2, 2);
    }
    fillRect(xStart, yBar, arm, thick, 1);
    fillRect(xBar, yStart, thick, arm, 1);
    // Crisp inner highlight bevel on top-left corner edge
    if (sx > 0 && sy > 0) {
      fillRect(x0 + 1, y0 + 1, arm - 3, 1, 2);
      fillRect(x0 + 1, y0 + 1, 1, arm - 3, 2);
    }
  }

  function drawFrameMark(f) {
    // Smooth 36-frame snap-and-lock cycle
    const t = f / 36;
    let expand = 0;
    let flash = 0;
    if (t < 0.25) {
      const p = t / 0.25;
      expand = Math.round(4 * Math.sin(p * Math.PI * 0.5));
    } else if (t < 0.38) {
      // Crisp lock-in snap to 100% alignment
      const p = (t - 0.25) / 0.13;
      expand = Math.round(4 * (1 - p * p));
    } else if (t < 0.62) {
      // Locked & glowing
      expand = 0;
      flash = Math.sin(((t - 0.38) / 0.24) * Math.PI);
    } else if (t < 0.78) {
      // Slight subtle breathing settle
      expand = Math.round(1 * Math.sin(((t - 0.62) / 0.16) * Math.PI));
    }

    // Sweeping diagonal sheen across the glass lens
    const sweepPos = -48 + (f * 3.8);
    if (sweepPos > -42 && sweepPos < 44) {
      for (let y = LY - R_GLASS + 1; y <= LY + R_GLASS - 1; y++) {
        for (let x = LX - R_GLASS + 1; x <= LX + R_GLASS - 1; x++) {
          const dx = x - LX;
          const dy = y - LY;
          if (dx * dx + dy * dy >= (R_GLASS - 1) * (R_GLASS - 1)) continue;
          const proj = dx * 0.72 + dy * 0.69;
          const d = Math.abs(proj - sweepPos);
          if (d < 4.5 || (d > 7.5 && d < 9.5)) {
            setPx(x, y, 2);
          }
        }
      }
    }

    // Central 1:1 equal-scale square frame inside lens
    const half = 11 + Math.round(expand * 0.35);
    const xL = LX - half;
    const xR = LX + half;
    const yT = LY - half;
    const yB = LY + half;

    // White halo behind center box so it pops sharply against any lens hatch
    fillRect(xL - 2, yT - 2, half * 2 + 5, 6, 2);
    fillRect(xL - 2, yB - 3, half * 2 + 5, 6, 2);
    fillRect(xL - 2, yT - 2, 6, half * 2 + 5, 2);
    fillRect(xR - 3, yT - 2, 6, half * 2 + 5, 2);

    // Center crisp 1:1 inner dot-frame (solid ink on flash, dashed/crisp otherwise)
    fillRect(xL, yT, half * 2 + 1, 3, 1);
    fillRect(xL, yB - 2, half * 2 + 1, 3, 1);
    fillRect(xL, yT, 3, half * 2 + 1, 1);
    fillRect(xR - 2, yT, 3, half * 2 + 1, 1);

    // Center pixel dot signifying 1:1 anchor
    fillRect(LX - 3, LY - 3, 7, 7, 2);
    fillRect(LX - 2, LY - 2, 5, 5, 1);
    if (flash > 0.3) {
      setPx(LX, LY, 2);
    }

    // Four bold outer corner brackets snapping inward
    const outer = 21 + expand;
    const arm = 10;
    const thick = 4;
    drawCornerBracket(LX - outer, LY - outer, 1, 1, arm, thick, true);
    drawCornerBracket(LX + outer, LY - outer, -1, 1, arm, thick, true);
    drawCornerBracket(LX - outer, LY + outer, 1, -1, arm, thick, true);
    drawCornerBracket(LX + outer, LY + outer, -1, -1, arm, thick, true);

    // Crisp alignment sparkle ticks when locked
    if (flash > 0.15) {
      const r1 = Math.round(9 * flash);
      const r2 = Math.round(6 * flash);
      drawSparkle(LX + 21, LY - 21, r1);
      drawSparkle(LX - 22, LY + 19, r2);
    }

    // Tiny rim glint on handle ferrule
    if (f >= 6 && f <= 16) {
      const hp = 1 - Math.abs(f - 11) / 5;
      drawSparkle(113, 102, Math.round(6 * hp));
    }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.set(base);
    drawFrameMark(f);
    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_zoom_reset_mono;
},
function(){
const ui_pin_remove_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = cx | 0;
    const y0 = cy | 0;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(x0 + i, y0 - 1, 1);
      setPx(x0 + i, y0 + 1, 1);
      setPx(x0 - 1, y0 + i, 1);
      setPx(x0 + 1, y0 + i, 1);
    }
    setPx(x0 - r - 2, y0, 1);
    setPx(x0 + r + 2, y0, 1);
    setPx(x0, y0 - r - 2, 1);
    setPx(x0, y0 + r + 2, 1);
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) setPx(x0 + i, y0 + j, 1);
      }
    }
    for (let i = -r; i <= r; i++) {
      setPx(x0 + i, y0, 2);
      setPx(x0, y0 + i, 2);
    }
  }

  // Pushpin tilted along axis pointing bottom-left (-cos, +sin)
  const PIN_X = 95;
  const PIN_Y = 58;
  const UX = -0.68;
  const UY = 0.73;
  const NX = -UY;
  const NY = UX;

  // Bake pushpin into an offscreen mask+value buffer so it can float cleanly
  const pinMask = new Uint8Array(N);
  const pinVal = new Uint8Array(N);

  function buildPin() {
    for (let y = 14; y <= 138; y++) {
      for (let x = 22; x <= 142; x++) {
        const dx = x - PIN_X;
        const dy = y - PIN_Y;
        const s = dx * UX + dy * UY; // -46 (head top) to +74 (needle tip)
        const p = dx * NX + dy * NY;
        const ap = Math.abs(p);

        let hw = -1;
        let zone = '';

        if (s >= -42 && s < -22) {
          // Flat domed cap (rounded crown)
          const t = (s + 42) / 20;
          hw = 15.5 + Math.sin(t * Math.PI * 0.52) * 3.8;
          if (s < -36) {
            const cap = (-36 - s) / 6;
            hw *= Math.sqrt(Math.max(0, 1 - cap * cap * 0.85));
          }
          zone = 'cap';
        } else if (s >= -22 && s < 2) {
          // Waist / concave neck
          const t = (s + 22) / 24;
          hw = 14.0 - Math.sin(t * Math.PI) * 3.4;
          zone = 'neck';
        } else if (s >= 2 && s < 14) {
          // Wide flared collar flange
          const t = (s - 2) / 12;
          hw = 14.0 + Math.sin(t * Math.PI * 0.72) * 8.8;
          if (s > 10) hw -= (s - 10) * 1.4;
          zone = 'collar';
        } else if (s >= 14 && s < 22) {
          // Lower rim underside
          hw = 17.8 - (s - 14) * 1.65;
          zone = 'rim';
        } else if (s >= 22 && s <= 69) {
          // Longer crisp steel needle shaft
          hw = 3.8 * (1 - (s - 22) / 56);
          zone = 'needle';
        }

        if (hw < 0 || ap > hw + 3.0) continue;
        const idx = y * S + x;
        pinMask[idx] = 1;

        if (ap > hw) {
          pinVal[idx] = 1;
          continue;
        }
        if (zone === 'needle') {
          pinVal[idx] = (p < -0.2 && ap < hw - 0.8 && s < 52) ? 2 : 1;
          continue;
        }

        const n = p / Math.max(1, hw); // -1 upper-left light edge, +1 lower-right shade
        if (zone === 'cap') {
          // Sculpted dome pushpin head with bright highlight band & crisp woodcut hatch
          if (Math.abs(s + 22.5) < 1.3) { pinVal[idx] = 1; continue; }
          const specD = Math.hypot((s + 33) * 0.13, (n + 0.42) * 1.4);
          if (specD < 0.82) {
            pinVal[idx] = 2;
          } else if (n > 0.42 || s > -24.5) {
            const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
            pinVal[idx] = (cross || n > 0.72) ? 1 : (bayer(x, y) < 0.45 ? 2 : 1);
          } else if (n < -0.35) {
            pinVal[idx] = bayer(x, y) < 0.84 ? 2 : 1;
          } else {
            pinVal[idx] = hatch(x, y, 3, 1, 1, 1) ? 1 : (bayer(x, y) < 0.68 ? 2 : 1);
          }
        } else if (zone === 'neck') {
          // Cylindrical tapered neck with crisp white sheen strip & ink shading
          if (n > -0.68 && n < -0.18) {
            pinVal[idx] = 2;
          } else if (n > 0.48) {
            pinVal[idx] = 1;
          } else if (n > 0.05) {
            pinVal[idx] = hatch(x, y, 4, 1, -1, 1) ? 2 : 1;
          } else {
            pinVal[idx] = bayer(x, y) < (0.72 - n * 0.3) ? 2 : 1;
          }
        } else if (zone === 'collar') {
          // Flared skirt catches bright rim highlight on top lip
          if (Math.abs(s - 2.6) < 1.1) { pinVal[idx] = 1; continue; }
          const lip = s < 7.2 && n < 0.45;
          if (lip && n > -0.78 && n < -0.1) {
            pinVal[idx] = 2;
          } else if (n > 0.45) {
            pinVal[idx] = (hatch(x, y, 3, 1, 1, 1) && n < 0.72) ? 2 : 1;
          } else {
            const dens = 0.74 - n * 0.3 - (s - 2) * 0.03;
            pinVal[idx] = bayer(x, y) < dens ? 2 : 1;
          }
        } else {
          // Underside bevel of collar
          pinVal[idx] = (n < -0.25 && bayer(x, y) < 0.35) ? 2 : 1;
        }
      }
    }
  }

  // Diagonal cancel slash running top-left to bottom-right IN FRONT of pushpin
  const slashMask = new Uint8Array(N);
  const slashBase = new Uint8Array(N);

  const SX0 = 33;
  const SY0 = 33;
  const SX1 = 123;
  const SY1 = 123;
  const SLX = SX1 - SX0;
  const SLY = SY1 - SY0;
  const SLL2 = SLX * SLX + SLY * SLY;

  function buildSlash() {
    for (let y = 18; y <= 138; y++) {
      for (let x = 18; x <= 138; x++) {
        const t = clamp(((x - SX0) * SLX + (y - SY0) * SLY) / SLL2, 0, 1);
        const cx = SX0 + t * SLX;
        const cy = SY0 + t * SLY;
        const dx = x - cx;
        const dy = y - cy;
        const d = Math.hypot(dx, dy);
        // Capsule radius 8.5 + thick ink outline 3.0 + white outer separation halo 2.0
        if (d > 13.5) continue;

        const idx = y * S + x;
        if (d > 11.4) {
          // Thin crisp white separation halo ONLY when overlapping pin
          slashMask[idx] = 2;
          continue;
        }
        slashMask[idx] = 1;
        if (d > 8.2) {
          slashBase[idx] = 1;
          continue;
        }

        // Perpendicular offset across slash (-1 upper-right edge, +1 lower-left edge)
        const perp = (dx * 0.707 - dy * 0.707) / 8.2;
        if (perp > 0.25 && perp < 0.65) {
          // Bright crisp bevel highlight on top-right face
          slashBase[idx] = 2;
        } else if (perp < -0.52) {
          // Crisp darker underside shadow edge
          slashBase[idx] = 1;
        } else if (perp < -0.1) {
          slashBase[idx] = hatch(x, y, 4, 1, 1, 1) ? 1 : 2;
        } else {
          slashBase[idx] = bayer(x, y) < 0.78 ? 2 : 1;
        }
      }
    }
  }

  buildPin();
  buildSlash();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const phase = (f / 36) * Math.PI * 2;
    buf.fill(0);

    // Subtle floating bob of pushpin away from pinned spot
    const lift = Math.sin(phase);
    const ox = Math.round(lift * 2);
    const oy = Math.round(-2 - lift * 3);

    // Subtle unpinned shadow ellipse directly below needle tip
    const shRx = Math.round(9 - lift * 2);
    const shRy = Math.round(3.5 - lift * 0.6);
    const shX = 48;
    const shY = 114;
    for (let y = shY - shRy - 1; y <= shY + shRy + 1; y++) {
      for (let x = shX - shRx - 1; x <= shX + shRx + 1; x++) {
        const u = (x - shX) / Math.max(1, shRx);
        const v = (y - shY) / Math.max(1, shRy);
        const r2 = u * u + v * v;
        if (r2 <= 1.0 && bayer(x, y) < (0.55 - r2 * 0.4)) {
          setPx(x, y, 1);
        }
      }
    }

    // Draw floating pushpin
    for (let y = 14; y <= 138; y++) {
      for (let x = 22; x <= 142; x++) {
        const si = y * S + x;
        if (!pinMask[si]) continue;
        setPx(x + ox, y + oy, pinVal[si]);
      }
    }

    // Draw cancel slash in front with crisp white cutout separation over pin
    const glintPos = -0.35 + (f / 36) * 1.75;
    for (let y = 18; y <= 138; y++) {
      for (let x = 18; x <= 138; x++) {
        const i = y * S + x;
        const m = slashMask[i];
        if (!m) continue;
        if (m === 2) {
          // Only stamp separation halo where pin exists underneath
          if (buf[i] !== 0) buf[i] = 2;
          continue;
        }
        let v = slashBase[i];
        // Sliding white gleam across slash interior
        if (v !== 0) {
          const t = ((x - SX0) * SLX + (y - SY0) * SLY) / SLL2;
          const distG = Math.abs(t - glintPos);
          if (distG < 0.09) {
            const dx = x - (SX0 + t * SLX);
            const dy = y - (SY0 + t * SLY);
            if (dx * dx + dy * dy < 6.8 * 6.8) v = 2;
          }
        }
        buf[i] = v;
      }
    }

    // Crisp twinkling stars near slash tips and floating pin head
    const s1 = Math.max(0, Math.sin(phase));
    const s2 = Math.max(0, Math.sin(phase + Math.PI * 0.9));
    if (s1 > 0.25) drawSparkle(118, 36, Math.round(7 * s1));
    if (s2 > 0.25) drawSparkle(36, 98, Math.round(6 * s2));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_pin_remove_mono;
},
function(){
const gui_auto_save_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  // Floppy disk centered at (78, 78) inside circular refresh arrows
  const base = new Uint8Array(N);

  function buildDisk() {
    buf.fill(0);
    const x0 = 46;
    const x1 = 110;
    const y0 = 46;
    const y1 = 110;

    for (let y = y0 - 4; y <= y1 + 4; y++) {
      for (let x = x0 - 4; x <= x1 + 4; x++) {
        // Chamfered top-right corner
        const cut = (x - (x1 - 9)) + (y0 - y);
        const insideOuter = x >= x0 - 3 && x <= x1 + 3 && y >= y0 - 3 && y <= y1 + 3 &&
          ((x - (x1 - 9)) - (y - y0) <= 3.5);
        if (!insideOuter) continue;

        const insideBody = x >= x0 && x <= x1 && y >= y0 && y <= y1 &&
          cut <= 1 && ((x - (x1 - 9)) - (y - y0) <= 0);
        if (!insideBody) {
          setPx(x, y, 1);
          continue;
        }

        // Rounded outer body highlight bevel
        if (y === y0 + 1 && x >= x0 + 2 && x <= x1 - 11) { setPx(x, y, 2); continue; }
        if (x === x0 + 1 && y >= y0 + 2 && y <= y1 - 2) { setPx(x, y, 2); continue; }

        // Main dark floppy casing with woodcut diagonal engraving
        const shade = (x - x0) / (x1 - x0) * 0.4 + (y - y0) / (y1 - y0) * 0.6;
        if (shade > 0.72) {
          setPx(x, y, 1);
        } else {
          setPx(x, y, hatch(x, y, 4, 1, 1, 1) && bayer(x, y) < 0.5 ? 2 : 1);
        }
      }
    }

    // Small write-protect notch (bottom-left)
    for (let y = 100; y <= 105; y++) {
      for (let x = 51; x <= 55; x++) {
        setPx(x, y, (x === 51 || y === 100 || x === 55 || y === 105) ? 1 : 2);
      }
    }

    // Top metallic sliding shutter
    for (let y = 47; y <= 70; y++) {
      for (let x = 58; x <= 97; x++) {
        if (y === 47 || y === 70 || x === 58 || x === 97) {
          setPx(x, y, 1);
          continue;
        }
        // Dark slot cutout inside shutter
        if (x >= 80 && x <= 89 && y >= 51 && y <= 65) {
          setPx(x, y, (x === 80 && y < 65) ? 2 : 1);
          continue;
        }
        // Brushed steel horizontal sheen
        const u = (x - 58) / 39;
        if (u > 0.14 && u < 0.42) {
          setPx(x, y, 2);
        } else if (u < 0.56) {
          setPx(x, y, bayer(x, y) < 0.78 ? 2 : 1);
        } else {
          setPx(x, y, hatch(x, y, 3, 1, 0, 1) ? 2 : 1);
        }
      }
    }
    // Recessed groove under shutter
    for (let x = 58; x <= 97; x++) setPx(x, 71, 1);

    // Bottom crisp white paper label
    for (let y = 78; y <= 108; y++) {
      for (let x = 56; x <= 100; x++) {
        if (y === 78 || y === 108 || x === 56 || x === 100) {
          setPx(x, y, 1);
          continue;
        }
        if (y <= 82) {
          // Dark header stripe on label
          setPx(x, y, (x % 3 === 0 && y === 80) ? 2 : 1);
        } else {
          // White label with neat ruled writing lines
          const onLine = (y === 89 || y === 95 || y === 101) && x >= 61 && x <= 94;
          setPx(x, y, onLine ? 1 : 2);
        }
      }
    }

    // Small raised recess for status LED lamp at bottom-right
    for (let y = 98; y <= 106; y++) {
      for (let x = 101; x <= 108; x++) {
        setPx(x, y, 1);
      }
    }

    base.set(buf);
  }

  function normAngle(a) {
    while (a < 0) a += Math.PI * 2;
    while (a >= Math.PI * 2) a -= Math.PI * 2;
    return a;
  }

  function drawArrowArc(cx, cy, rMid, halfThick, startAng, sweepAng, headLen, headHalfW) {
    const endAng = startAng + sweepAng;
    const minR = rMid - headHalfW - 4;
    const maxR = rMid + headHalfW + 4;
    const x0 = Math.max(2, Math.floor(cx - maxR));
    const x1 = Math.min(S - 3, Math.ceil(cx + maxR));
    const y0 = Math.max(2, Math.floor(cy - maxR));
    const y1 = Math.min(S - 3, Math.ceil(cy + maxR));

    // Tip coordinates at endAng pointing forward along tangent
    const tipAng = endAng + headLen / rMid;
    const tx = cx + Math.cos(tipAng) * rMid;
    const ty = cy + Math.sin(tipAng) * rMid;
    const bx = cx + Math.cos(endAng) * rMid;
    const by = cy + Math.sin(endAng) * rMid;
    const hx = tx - bx;
    const hy = ty - by;
    const hLen = Math.hypot(hx, hy) || 1;
    const ux = hx / hLen;
    const uy = hy / hLen;
    const nx = -uy;
    const ny = ux;

    // Pass 1: crisp black ink outline
    // Pass 2: inner white/stippled arrow body
    for (let pass = 0; pass < 2; pass++) {
      const pad = pass === 0 ? 2.8 : 0.0;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx;
          const dy = y - cy;
          const r = Math.hypot(dx, dy);
          if (r < minR || r > maxR) continue;

          let hit = false;
          let relT = 0;
          let radialN = 0;

          // Curved shaft
          if (Math.abs(r - rMid) <= halfThick + pad) {
            const ang = normAngle(Math.atan2(dy, dx) - startAng);
            if (ang <= sweepAng + pad / rMid && ang >= -pad / rMid) {
              hit = true;
              relT = ang / sweepAng;
              radialN = (r - rMid) / halfThick;
            }
          }

          // Sharp triangle arrowhead
          const px = x - bx;
          const py = y - by;
          const proj = px * ux + py * uy;
          const perp = Math.abs(px * nx + py * ny);
          if (proj >= -pad && proj <= hLen + pad) {
            const frac = proj / hLen;
            const maxW = headHalfW * (1 - Math.max(0, frac)) + pad * 1.1;
            if (perp <= maxW) {
              hit = true;
              relT = 1.0;
              radialN = (px * nx + py * ny) / headHalfW;
            }
          }

          if (!hit) continue;
          if (pass === 0) {
            setPx(x, y, 1);
          } else {
            // Crisp bright arrowhead/leading edge trailing to hatched tail
            if (relT > 0.72 || radialN < -0.2) {
              setPx(x, y, 2);
            } else {
              const dens = 0.25 + relT * 0.75;
              setPx(x, y, bayer(x, y) < dens ? 2 : 1);
            }
          }
        }
      }
    }
  }

  buildDisk();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);

    // Blinking status LED lamp on bottom-right corner of floppy disk
    const blink = (f % 16) < 8;
    const lx = 104;
    const ly = 102;
    if (blink) {
      for (let j = -2; j <= 2; j++) {
        for (let i = -2; i <= 2; i++) {
          if (i * i + j * j <= 5) setPx(lx + i, ly + j, 2);
        }
      }
      // Subtle glow tick marks
      setPx(lx + 4, ly, 2);
      setPx(lx, ly + 4, 2);
      setPx(lx + 3, ly - 3, 2);
    } else {
      for (let j = -1; j <= 1; j++) {
        for (let i = -1; i <= 1; i++) {
          setPx(lx + i, ly + j, (i === 0 && j === 0) ? 2 : 1);
        }
      }
    }

    // Smoothly rotating twin circular refresh arrows (seamless 180deg over 24f)
    const rot = (f / 48) * Math.PI * 2;
    drawArrowArc(78, 78, 53.5, 5.0, rot + 0.15, 2.25, 15, 10.5);
    drawArrowArc(78, 78, 53.5, 5.0, rot + Math.PI + 0.15, 2.25, 15, 10.5);

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_auto_save_mono;
},
function(){
const gui_fast_travel_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function drawPolyOutlined(pts, shadeFn, edgeW = 2.6) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let y = Math.floor(y0 - edgeW - 1); y <= Math.ceil(y1 + edgeW + 1); y++) {
      for (let x = Math.floor(x0 - edgeW - 1); x <= Math.ceil(x1 + edgeW + 1); x++) {
        if (inPoly(x, y, pts)) {
          setPx(x, y, shadeFn(x, y));
        } else {
          for (let i = 0; i < pts.length; i++) {
            const a = pts[i], b = pts[(i + 1) % pts.length];
            if (distSeg(x, y, a[0], a[1], b[0], b[1]) <= edgeW) {
              setPx(x, y, 1);
              break;
            }
          }
        }
      }
    }
  }

  function drawPine(cx, cy, h) {
    for (let r = 0; r < 3; r++) {
      const yTop = cy - h + r * 3;
      const w = 3 + r * 2;
      for (let dy = 0; dy < 5; dy++) {
        const hw = Math.round((dy / 5) * w);
        for (let dx = -hw; dx <= hw; dx++) setPx(cx + dx, yTop + dy, 1);
      }
    }
    setPx(cx, cy + 1, 1);
    setPx(cx, cy + 2, 1);
  }

  // Bake folded 3-panel parchment map at bottom
  const mapBase = new Uint8Array(N);

  function buildMap() {
    buf.fill(0);
    const leftPanel = [[21, 93], [59, 84], [55, 130], [17, 137]];
    const midPanel = [[59, 84], [97, 94], [101, 138], [55, 130]];
    const rightPanel = [[97, 94], [135, 84], [139, 130], [101, 138]];

    drawPolyOutlined(leftPanel, (x, y) => {
      const fold = clamp((x - 45) / 14, 0, 1);
      const tone = 0.96 - fold * 0.28 - (y - 90) / 140;
      return bayer(x, y) < tone ? 2 : 1;
    }, 2.6);

    drawPolyOutlined(rightPanel, (x, y) => {
      const fold = clamp((108 - x) / 12, 0, 1);
      const tone = 0.90 - fold * 0.30 - (y - 90) / 130;
      return bayer(x, y) < tone ? 2 : 1;
    }, 2.6);

    drawPolyOutlined(midPanel, (x, y) => {
      const crease = 1 - Math.abs(x - 78) / 22;
      const tone = 0.72 + crease * 0.14 - (y - 95) / 160;
      if (y > 129) return hatch(x, y, 3, 1, -1, 1) ? 1 : 2;
      return bayer(x, y) < tone ? 2 : 1;
    }, 2.6);

    // Subtle crisp map details: fold crease lines, pines, dotted path, X mark
    for (let t = 0; t <= 1; t += 0.03) {
      setPx(59 - t * 4, 84 + t * 46, 1);
      setPx(97 + t * 4, 94 + t * 44, 1);
    }

    drawPine(35, 108, 11);
    drawPine(43, 116, 9);
    drawPine(121, 107, 10);

    // Dotted travel route across map
    const route = [[28, 127], [38, 122], [50, 118], [64, 122], [80, 118], [97, 124], [116, 118], [126, 121]];
    for (let i = 0; i < route.length - 1; i++) {
      const [ax, ay] = route[i], [bx, by] = route[i + 1];
      for (let k = 0; k < 4; k++) {
        if (k % 2 === 1) continue;
        const px = Math.round(ax + (bx - ax) * (k / 4));
        const py = Math.round(ay + (by - ay) * (k / 4));
        setPx(px, py, 1);
        setPx(px + 1, py, 1);
        setPx(px, py + 1, 1);
      }
    }

    // Small X landmark on right panel
    for (let i = -3; i <= 3; i++) {
      setPx(125 + i, 121 + i, 1);
      setPx(125 + i, 121 - i, 1);
    }

    mapBase.set(buf);
  }

  function drawWing(side, liftY, spread) {
    // side: -1 left, +1 right
    const rootX = 78 + side * 8;
    const rootY = 66 + liftY * 0.4;
    const tipX = 78 + side * (56 - spread * 2);
    const tipY = 38 + liftY;

    const feathers = [
      // Upper main primary feather sweep
      [
        [rootX, rootY - 2],
        [78 + side * 26, 48 + liftY * 0.7],
        [tipX, tipY],
        [tipX - side * 5, tipY + 13],
        [78 + side * 24, 64 + liftY * 0.5],
        [rootX, rootY + 7]
      ],
      // Middle layered feather
      [
        [rootX, rootY + 5],
        [78 + side * 24, 60 + liftY * 0.6],
        [tipX - side * 9, tipY + 18],
        [tipX - side * 14, tipY + 29],
        [78 + side * 22, 74 + liftY * 0.4],
        [rootX, rootY + 12]
      ],
      // Lower soft pinion feather
      [
        [rootX, rootY + 10],
        [78 + side * 21, 70 + liftY * 0.5],
        [tipX - side * 18, tipY + 32],
        [tipX - side * 24, tipY + 41],
        [78 + side * 18, 82 + liftY * 0.3],
        [rootX, rootY + 17]
      ]
    ];

    for (let k = feathers.length - 1; k >= 0; k--) {
      drawPolyOutlined(feathers[k], (x, y) => {
        const dist = Math.abs(x - rootX);
        const topBias = clamp((78 - y) / 40, 0, 1);
        if (k === 0 && topBias > 0.48 && dist < 38) return 2;
        if (k === 2) return hatch(x, y, 3, side, 1, 1) ? 1 : 2;
        return bayer(x, y) < (0.86 - k * 0.14 - (dist / 130)) ? 2 : 1;
      }, 2.4);
    }

    // Fine feather quill ink ticks
    for (let m = 0; m < 3; m++) {
      const sx = rootX + side * (12 + m * 10);
      const sy = rootY + 3 - m * 4 + liftY * 0.5;
      const ex = sx + side * 9;
      const ey = sy - 3 + liftY * 0.3;
      for (let t = 0; t <= 1; t += 0.1) setPx(sx + (ex - sx) * t, sy + (ey - sy) * t, 1);
    }
  }

  function drawArrow(oy) {
    // Bold upward warp spear rising out of map center
    const headPts = [
      [78, 17 + oy],
      [95, 44 + oy],
      [85, 41 + oy],
      [84, 96 + oy],
      [78, 108 + oy],
      [72, 96 + oy],
      [71, 41 + oy],
      [61, 44 + oy]
    ];
    drawPolyOutlined(headPts, (x, y) => {
      // Crisp 2-plane beveled blade: left face snowy white, right face woodcut hatched
      if (x < 78) {
        if (y < 43 + oy || x > 74) return 2;
        return bayer(x, y) < 0.85 ? 2 : 1;
      }
      if (x === 78) return 1;
      if (y < 39 + oy) return hatch(x, y, 4, 1, -1, 1) ? 1 : 2;
      return bayer(x, y) < 0.45 ? 2 : 1;
    }, 2.6);

    // Inner bright core spine highlight on shaft
    for (let y = 45 + oy; y <= 92 + oy; y++) {
      setPx(76, y, 2);
      setPx(77, y, 2);
    }
  }

  function drawPortalRing(cx, cy, rx, ry, thick) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = Math.hypot(u, v);
        if (d > 1 - thick && d < 1 + thick) {
          setPx(x, y, (d > 1 - thick * 0.45 && d < 1 + thick * 0.45) ? 2 : 1);
        }
      }
    }
  }

  function drawMote(cx, cy, r) {
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const m = Math.abs(i) + Math.abs(j);
        if (m <= r) setPx(cx + i, cy + j, 2);
        else if (m === r + 1) setPx(cx + i, cy + j, 1);
      }
    }
  }

  buildMap();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.set(mapBase);

    // Expanding landing portal ellipses on center of map
    const p1 = (f % 24) / 24;
    const p2 = ((f + 12) % 24) / 24;
    drawPortalRing(78, 111, 10 + p1 * 18, 4 + p1 * 7, 0.22);
    drawPortalRing(78, 111, 10 + p2 * 18, 4 + p2 * 7, 0.16);

    // Flapping wings + bobbing warp arrow
    const flap = Math.sin(ph * 2);
    const liftY = Math.round(flap * 9);
    const spread = Math.abs(flap);
    const arrowY = Math.round(Math.sin(ph * 2 - 0.6) * 3);

    drawWing(-1, liftY, spread);
    drawWing(1, liftY, spread);
    drawArrow(arrowY);

    // Rising ink-rimmed diamond light motes
    const motes = [
      [53, 0.0, 2],
      [104, 0.33, 2],
      [63, 0.66, 1],
      [94, 0.18, 2]
    ];
    for (const [mx, off, mr] of motes) {
      const t = ((f / 48) + off) % 1;
      const my = Math.round(108 - t * 66);
      const sway = Math.round(Math.sin(t * Math.PI * 4) * 3);
      if (t > 0.08 && t < 0.9) drawMote(mx + sway, my, mr);
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_fast_travel_mono;
},
function(){
const gui_inventory_bag_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function drawEllipseOutlined(cx, cy, rx, ry, shadeFn, lw = 2.6) {
    for (let y = Math.floor(cy - ry - lw - 1); y <= Math.ceil(cy + ry + lw + 1); y++) {
      for (let x = Math.floor(cx - rx - lw - 1); x <= Math.ceil(cx + rx + lw + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = Math.hypot(u, v);
        if (d <= 1.0) setPx(x, y, shadeFn(x, y, u, v, d));
        else if (d <= 1.0 + lw / Math.min(rx, ry)) setPx(x, y, 1);
      }
    }
  }

  function drawRoundRect(x0, y0, x1, y1, r, shadeFn, lw = 2.6) {
    for (let y = Math.floor(y0 - lw - 1); y <= Math.ceil(y1 + lw + 1); y++) {
      for (let x = Math.floor(x0 - lw - 1); x <= Math.ceil(x1 + lw + 1); x++) {
        const qx = Math.max(0, Math.max(x0 + r - x, x - (x1 - r)));
        const qy = Math.max(0, Math.max(y0 + r - y, y - (y1 - r)));
        const d = Math.hypot(qx, qy) - r;
        if (d <= 0) setPx(x, y, shadeFn(x, y));
        else if (d <= lw) setPx(x, y, 1);
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = cx | 0, y0 = cy | 0;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(x0 + i, y0 - 1, 1); setPx(x0 + i, y0 + 1, 1);
      setPx(x0 - 1, y0 + i, 1); setPx(x0 + 1, y0 + i, 1);
    }
    setPx(x0 - r - 2, y0, 1); setPx(x0 + r + 2, y0, 1);
    setPx(x0, y0 - r - 2, 1); setPx(x0, y0 + r + 2, 1);
    for (let i = -r; i <= r; i++) { setPx(x0 + i, y0, 2); setPx(x0, y0 + i, 2); }
    setPx(x0 - 1, y0 - 1, 2); setPx(x0 + 1, y0 + 1, 2);
  }

  const base = new Uint8Array(N);

  function buildBag() {
    buf.fill(0);

    // 1. Small rolled scroll tucked behind left side of backpack
    drawRoundRect(23, 62, 37, 94, 4, (x, y) => {
      if (y < 69) return bayer(x, y) < 0.85 ? 2 : 1;
      return hatch(x, y, 3, 1, 0, 1) ? 1 : 2;
    }, 2.4);
    for (let x = 23; x <= 37; x++) setPx(x, 70, 1);

    // 2. Arched leather carry loop handle at top
    for (let y = 21; y <= 46; y++) {
      for (let x = 58; x <= 90; x++) {
        const u = (x - 74) / 14;
        const v = (y - 42) / 18;
        const d = Math.hypot(u, v);
        if (d > 0.62 && d < 1.18) {
          if (d < 0.78 || d > 1.02) setPx(x, y, 1);
          else setPx(x, y, u < 0.15 ? 2 : (bayer(x, y) < 0.45 ? 2 : 1));
        }
      }
    }

    // 3. Left & right outer side pockets (drawn behind front main body)
    drawRoundRect(22, 86, 42, 126, 7, (x, y) => {
      const shade = (y - 86) / 40;
      return shade > 0.65 ? 1 : (bayer(x, y) < 0.42 ? 2 : 1);
    }, 2.6);

    // 4. Main chunky adventurer rucksack body
    for (let y = 39; y <= 134; y++) {
      for (let x = 32; x <= 116; x++) {
        const ny = (y - 39) / 95;
        // Classic trapezoid pear shape: narrower gathered top, plumper rounded base
        const halfW = 24 + Math.sin(Math.min(1, ny * 1.18) * Math.PI * 0.52) * 16 - (ny > 0.85 ? (ny - 0.85) * 32 : 0);
        const cx = 74;
        const dx = Math.abs(x - cx);
        if (dx > halfW + 3.0) continue;
        if (dx > halfW || y < 42 || y > 130) {
          if (dx <= halfW + 2.8 && y >= 39 && y <= 133) setPx(x, y, 1);
          continue;
        }

        // Light source upper-left, woodcut leather cross-hatching along lower-right curve
        const ux = (x - cx) / halfW;
        const tone = 0.74 - ux * 0.24 - ny * 0.34;
        if (y > 116 || (ux > 0.52 && ny > 0.45)) {
          const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
          setPx(x, y, cross || y > 125 ? 1 : 2);
        } else if (ux < -0.58 && ny < 0.72) {
          setPx(x, y, bayer(x, y) < 0.88 ? 2 : 1);
        } else {
          setPx(x, y, bayer(x, y) < tone ? 2 : 1);
        }
      }
    }

    // 5. Gathered drawstring upper collar ruffle
    drawRoundRect(46, 38, 102, 56, 8, (x, y) => {
      const fold = Math.sin((x - 46) * 0.48);
      if (fold > 0.55) return 1;
      const t = (y - 38) / 18;
      return bayer(x, y) < (0.86 - t * 0.3) ? 2 : 1;
    }, 2.4);

    // Drawstring cord band + bow knot
    for (let x = 49; x <= 99; x++) {
      setPx(x, 54, 1); setPx(x, 55, 2); setPx(x, 56, 2); setPx(x, 57, 1);
    }
    drawEllipseOutlined(66, 56, 7, 4, (x, y) => (y < 56 ? 2 : 1), 1.8);
    drawEllipseOutlined(82, 56, 7, 4, (x, y) => (y < 56 ? 2 : 1), 1.8);
    drawEllipseOutlined(74, 56, 3.6, 3.6, () => 2, 1.8);

    // 6. Front stitched pocket & flap
    drawRoundRect(46, 86, 102, 122, 8, (x, y) => {
      if (y < 93) return 2; // top rim highlight
      if (y === 94) return 1;
      const t = (y - 94) / 28;
      const ux = (x - 74) / 28;
      if (t > 0.78 || ux > 0.65) return hatch(x, y, 4, 1, 1, 1) ? 1 : 2;
      return bayer(x, y) < (0.68 - t * 0.25) ? 2 : 1;
    }, 2.4);

    // Leather strap stitching & metal buckle dots across front pocket seam
    for (let x = 51; x <= 97; x += 6) {
      setPx(x, 89, 1); setPx(x + 1, 89, 1); setPx(x + 2, 89, 1);
      setPx(x, 90, 1); setPx(x + 1, 90, 1); setPx(x + 2, 90, 1);
    }
    // Small brass-style clasp buckle on center-front
    drawRoundRect(68, 96, 80, 108, 2, (x, y) => {
      if (x >= 71 && x <= 77 && y >= 99 && y <= 105) return 1;
      return 2;
    }, 1.8);
    setPx(74, 102, 2);

    // 7. Iconic round glass potion bottle peeking out of right side pocket
    // Cork stopper
    drawRoundRect(114, 58, 125, 67, 2, (x, y) => (hatch(x, y, 3, 1, 1, 1) ? 1 : 2), 2.0);
    // Bottle neck
    drawRoundRect(112, 66, 127, 74, 3, (x, y) => (x < 118 ? 2 : 1), 2.0);
    // Round glass flask body
    drawEllipseOutlined(119.5, 89, 16, 16, (x, y, u, v) => {
      if (v > -0.1) {
        // Dense dark potion liquid with bright horizontal meniscus & crisp highlight crescent
        if (v < 0.04) return 2;
        if (u > -0.68 && u < -0.32 && v > 0.12 && v < 0.65) return 2;
        return hatch(x, y, 3, 1, -1, 1) && bayer(x, y) < 0.35 ? 2 : 1;
      }
      // Clear upper glass dome
      if (u > -0.68 && u < -0.22 && v > -0.72 && v < -0.25) return 2;
      return bayer(x, y) < 0.85 ? 2 : 1;
    }, 2.6);

    // Right pocket lip wrapping cleanly across lower third of potion bottle
    drawRoundRect(102, 97, 134, 125, 7, (x, y) => {
      if (y < 102) return 2;
      if (y === 103) return 1;
      return hatch(x, y, 4, 1, 1, 1) ? 1 : (bayer(x, y) < 0.45 ? 2 : 1);
    }, 2.6);

    base.set(buf);
  }

  function drawTassels(sway) {
    // Twin hanging drawstring cords waving gently from bow knot
    for (let k = 0; k < 22; k++) {
      const f = k / 22;
      const lx = Math.round(69 - f * 7 + sway * f * f * 4);
      const rx = Math.round(79 + f * 7 + sway * f * f * 4);
      const yy = 60 + k;
      for (let d = -2; d <= 2; d++) {
        setPx(lx + d, yy, Math.abs(d) <= 0 ? 2 : 1);
        setPx(rx + d, yy, Math.abs(d) <= 0 ? 2 : 1);
      }
    }
    // Small weighted bead tips
    drawEllipseOutlined(62 + Math.round(sway * 4), 83, 3.2, 3.2, () => 2, 1.8);
    drawEllipseOutlined(86 + Math.round(sway * 4), 83, 3.2, 3.2, () => 2, 1.8);
  }

  buildBag();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    buf.fill(0);

    // Cute gentle hop bounce (stays well inside canvas margins)
    const hop = Math.max(0, Math.sin(ph));
    const oy = Math.round(3 - hop * 5);

    // Stamp base bag with vertical bounce offset
    for (let y = 18; y <= 140; y++) {
      const ty = y + oy;
      if (ty < 2 || ty >= S - 2) continue;
      for (let x = 18; x <= 140; x++) {
        const v = base[y * S + x];
        if (v) buf[ty * S + x] = v;
      }
    }

    // Dynamic dangling drawstrings swaying subtly
    const sway = Math.sin(ph - 0.7);
    drawTassels(sway);

    // Small rising bubble inside right potion bottle
    const bt = (f % 18) / 18;
    const by = Math.round(95 - bt * 14) + oy;
    const bx = Math.round(121 + Math.sin(bt * Math.PI * 2) * 2);
    if (by > 79 + oy && by < 97 + oy) {
      setPx(bx, by, 2); setPx(bx + 1, by, 2);
      setPx(bx, by + 1, 2); setPx(bx + 1, by + 1, 2);
    }

    // Twinkling potion sparkle highlight
    const sp = Math.max(0, Math.sin(ph * 2 - 0.4));
    if (sp > 0.25) drawSparkle(128, 76 + oy, Math.round(7 * sp));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_inventory_bag_mono;
},
function(){
const gui_equipment_slot_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = cx | 0, y0 = cy | 0;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(x0 + i, y0 - 1, 1); setPx(x0 + i, y0 + 1, 1);
      setPx(x0 - 1, y0 + i, 1); setPx(x0 + 1, y0 + i, 1);
    }
    setPx(x0 - r - 2, y0, 1); setPx(x0 + r + 2, y0, 1);
    setPx(x0, y0 - r - 2, 1); setPx(x0, y0 + r + 2, 1);
    for (let i = -r; i <= r; i++) { setPx(x0 + i, y0, 2); setPx(x0, y0 + i, 2); }
    setPx(x0 - 1, y0 - 1, 2); setPx(x0 + 1, y0 + 1, 2);
  }

  const CX = 78;
  const CY = 78;
  const base = new Uint8Array(N);
  const bladeMask = new Uint8Array(N);

  function shieldHalfW(y) {
    if (y < 48 || y > 115) return -1;
    if (y < 76) return 26 - (y - 48) * 0.06;
    const t = (y - 76) / 39;
    return 24.3 * Math.cos(t * Math.PI * 0.5) * (1 + 0.08 * Math.sin(t * Math.PI));
  }

  function buildBase() {
    buf.fill(0);
    bladeMask.fill(0);

    // 1. Ornate circular metallic emblem ring
    for (let y = 14; y <= 142; y++) {
      for (let x = 14; x <= 142; x++) {
        const dx = x - CX;
        const dy = y - CY;
        const r = Math.hypot(dx, dy);
        if (r > 61.5) continue;

        const lum = (dx * -0.62 + dy * -0.78) / Math.max(1, r);

        if (r > 58.2) {
          setPx(x, y, 1);
        } else if (r >= 46.5) {
          // Thick beveled gold/iron ring
          if (r < 48.2 || r > 56.8) {
            setPx(x, y, 1);
          } else if (lum > 0.35) {
            setPx(x, y, bayer(x, y) < 0.92 ? 2 : 1);
          } else if (lum < -0.35) {
            const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
            setPx(x, y, cross ? 1 : (bayer(x, y) < 0.38 ? 2 : 1));
          } else {
            const d = 0.65 + lum * 0.3;
            setPx(x, y, hatch(x, y, 3, 1, -1, 1) && d < 0.7 ? 1 : (bayer(x, y) < d ? 2 : 1));
          }
        } else if (r >= 43.5) {
          // Deep dark inner moat ring separating emblem border
          setPx(x, y, 1);
        } else {
          // Dark engraved recess backdrop behind shield
          const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
          setPx(x, y, cross || r > 39 ? 1 : (bayer(x, y) < 0.18 ? 2 : 1));
        }
      }
    }

    // 4 cardinal jewel cabochons riveted onto the circular frame
    const jewels = [[78, 25], [131, 78], [78, 131], [25, 78]];
    for (const [jx, jy] of jewels) {
      for (let y = jy - 7; y <= jy + 7; y++) {
        for (let x = jx - 7; x <= jx + 7; x++) {
          const d = Math.hypot(x - jx, y - jy);
          if (d <= 6.8 && d > 4.6) setPx(x, y, 1);
          else if (d <= 4.6) {
            if (x - jx < -0.5 && y - jy < -0.5) setPx(x, y, 2);
            else setPx(x, y, hatch(x, y, 3, 1, 1, 1) ? 1 : 2);
          }
        }
      }
    }

    // 2. Heraldic heater shield centered inside emblem
    for (let y = 44; y <= 119; y++) {
      const hw = shieldHalfW(y);
      if (hw < 0) continue;
      for (let x = Math.floor(CX - hw - 4); x <= Math.ceil(CX + hw + 4); x++) {
        const dx = Math.abs(x - CX);
        if (dx > hw + 3.0) continue;
        if (dx > hw || y === 48 || y === 49) {
          setPx(x, y, 1);
          continue;
        }
        // Thick bright heraldic outer rim border of shield
        const rimDist = Math.min(hw - dx, y - 48, 115 - y);
        if (rimDist < 6.4) {
          if (rimDist > 5.0) setPx(x, y, 1);
          else setPx(x, y, (x < CX || y < 58) ? 2 : (bayer(x, y) < 0.84 ? 2 : 1));
          continue;
        }
        // Inner face: crisp contrasting heraldic coat-of-arms with bright vertical ridge
        if (Math.abs(x - CX) <= 1.5) {
          setPx(x, y, 2);
        } else if (x < CX) {
          setPx(x, y, hatch(x, y, 4, 1, -1, 1) ? 1 : (bayer(x, y) < 0.88 ? 2 : 1));
        } else {
          setPx(x, y, hatch(x, y, 3, 1, 1, 1) ? 1 : (bayer(x, y) < 0.65 ? 2 : 1));
        }
      }
    }

    // 3. Broad diagonal knight's sword crossing front-left to bottom-right
    // Sword tip at (30, 30), hilt bottom pommel at (123, 123)
    const UX = Math.SQRT1_2;
    const UY = Math.SQRT1_2;
    const NX = -UY;
    const NY = UX;
    const SX = 32;
    const SY = 32;

    for (let y = 20; y <= 136; y++) {
      for (let x = 20; x <= 136; x++) {
        const dx = x - SX;
        const dy = y - SY;
        const s = dx * UX + dy * UY; // 0 tip -> 130 pommel
        const p = dx * NX + dy * NY;
        const ap = Math.abs(p);

        if (s < -3 || s > 134) continue;

        // Blade (s: 0..86)
        if (s <= 86) {
          const hw = s < 16 ? (s / 16) * 9.5 : 9.5 - (s - 16) * 0.015;
          if (ap <= hw + 3.0) {
            if (ap > hw) {
              setPx(x, y, 1);
            } else {
              bladeMask[y * S + x] = 1;
              // Crisp diamond cross-section bevel: upper-right face white, lower-left hatched
              if (ap < 1.3 && s > 14 && s < 78) {
                setPx(x, y, 1); // central fuller line
              } else if (p > 0) {
                setPx(x, y, ap > hw - 1.5 ? 1 : 2);
              } else {
                setPx(x, y, ap < hw * 0.55 ? (bayer(x, y) < 0.65 ? 2 : 1) : (hatch(x, y, 3, 1, 0, 1) ? 1 : 2));
              }
            }
          }
        }

        // Arched crossguard (s: 84..96)
        if (s >= 82 && s <= 98) {
          const t = (s - 90) / 8;
          const arch = 24 - t * t * 6;
          if (ap <= arch + 2.8 && Math.abs(s - (90 + (ap / 24) * 3.5)) <= 5.2 + 2.6) {
            const inner = ap <= arch && Math.abs(s - (90 + (ap / 24) * 3.5)) <= 5.2;
            if (!inner) setPx(x, y, 1);
            else setPx(x, y, p > 0 ? 2 : (hatch(x, y, 3, 1, 1, 1) ? 1 : 2));
          }
        }

        // Wrapped leather grip (s: 95..119)
        if (s >= 95 && s <= 119) {
          const hw = 5.4;
          if (ap <= hw + 2.6) {
            if (ap > hw) setPx(x, y, 1);
            else {
              const band = Math.floor((s - 95) / 5) % 2;
              if (Math.abs(((s - 95) % 5) - 2.5) > 1.8) setPx(x, y, 1);
              else setPx(x, y, (p > 0 && band === 0) ? 2 : (bayer(x, y) < 0.35 ? 2 : 1));
            }
          }
        }

        // Round heavy pommel (center s = 123, r = 7.5)
        const pd = Math.hypot(s - 123, p);
        if (pd <= 9.8) {
          if (pd > 7.2) setPx(x, y, 1);
          else if (p > 1 && s < 123) setPx(x, y, 2);
          else setPx(x, y, hatch(x, y, 3, 1, 1, 1) ? 1 : 2);
        }
      }
    }

    base.set(buf);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.set(base);

    // Sweeping white metallic sheen diagonal band running down sword blade
    const sweep = -18 + (f / 36) * 185;
    for (let y = 26; y <= 110; y++) {
      for (let x = 26; x <= 110; x++) {
        if (!bladeMask[y * S + x]) continue;
        const proj = x * 0.72 + y * 0.69;
        const d = Math.abs(proj - sweep);
        if (d < 5.5 || (d > 8.5 && d < 11)) {
          setPx(x, y, 2);
        }
      }
    }

    // Crisp rim sparkle stars synced with sweep
    const ph = (f / 36) * Math.PI * 2;
    const sp1 = Math.max(0, Math.sin(ph));
    const sp2 = Math.max(0, Math.sin(ph + Math.PI * 0.75));
    if (sp1 > 0.25) drawSparkle(36, 36, Math.round(9 * sp1));
    if (sp2 > 0.25) drawSparkle(104, 72, Math.round(7 * sp2));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_equipment_slot_mono;
},
function(){
const gui_magic_book_ui_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function drawPolyOutlined(pts, shadeFn, lw = 2.6) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    for (let y = Math.floor(y0 - lw - 1); y <= Math.ceil(y1 + lw + 1); y++) {
      for (let x = Math.floor(x0 - lw - 1); x <= Math.ceil(x1 + lw + 1); x++) {
        if (inPoly(x, y, pts)) {
          setPx(x, y, shadeFn(x, y));
        } else {
          for (let i = 0; i < pts.length; i++) {
            const a = pts[i], b = pts[(i + 1) % pts.length];
            if (distSeg(x, y, a[0], a[1], b[0], b[1]) <= lw) {
              setPx(x, y, 1);
              break;
            }
          }
        }
      }
    }
  }

  function drawStar(cx, cy, rOut, rIn, rot = -Math.PI / 2) {
    if (rOut < 3) return;
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = rot + i * (Math.PI / 4);
      const r = (i % 2 === 0) ? rOut : rIn;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    drawPolyOutlined(pts, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      return d < rOut * 0.72 ? 2 : 1;
    }, 2.0);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = cx | 0, y0 = cy | 0;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(x0 + i, y0 - 1, 1); setPx(x0 + i, y0 + 1, 1);
      setPx(x0 - 1, y0 + i, 1); setPx(x0 + 1, y0 + i, 1);
    }
    setPx(x0 - r - 2, y0, 1); setPx(x0 + r + 2, y0, 1);
    setPx(x0, y0 - r - 2, 1); setPx(x0, y0 + r + 2, 1);
    for (let i = -r; i <= r; i++) { setPx(x0 + i, y0, 2); setPx(x0, y0 + i, 2); }
    setPx(x0 - 1, y0 - 1, 2); setPx(x0 + 1, y0 + 1, 2);
  }

  const base = new Uint8Array(N);

  function buildBook() {
    buf.fill(0);

    // 1. Thick dark ornate outer leather book covers (left & right wings)
    const leftCover = [[17, 78], [78, 92], [78, 128], [16, 114]];
    const rightCover = [[139, 78], [78, 92], [78, 128], [140, 114]];

    drawPolyOutlined(leftCover, (x, y) => {
      if (y > 106) return 1;
      return hatch(x, y, 4, 1, 1, 1) && bayer(x, y) < 0.35 ? 2 : 1;
    }, 2.8);
    drawPolyOutlined(rightCover, (x, y) => {
      if (y > 106) return 1;
      return hatch(x, y, 4, 1, -1, 1) && bayer(x, y) < 0.35 ? 2 : 1;
    }, 2.8);

    // White edge highlight trim along lower cover rims
    for (let x = 20; x <= 74; x++) {
      const y = Math.round(112 + (x - 20) * 0.25);
      setPx(x, y, 2);
      setPx(156 - x, y, 2);
    }

    // 2. Stacked fanned page blocks underneath open spread
    const leftBlock = [[20, 74], [78, 88], [78, 120], [20, 108]];
    const rightBlock = [[136, 74], [78, 88], [78, 120], [136, 108]];
    drawPolyOutlined(leftBlock, (x, y) => (y % 4 === 0 ? 1 : 2), 2.4);
    drawPolyOutlined(rightBlock, (x, y) => (y % 4 === 0 ? 1 : 2), 2.4);

    // 3. Curved snowy-white open left & right pages
    const leftPage = [
      [22, 72], [35, 62], [58, 66], [78, 82],
      [78, 115], [56, 101], [35, 97], [22, 102]
    ];
    const rightPage = [
      [134, 72], [121, 62], [98, 66], [78, 82],
      [78, 115], [100, 101], [121, 97], [134, 102]
    ];

    drawPolyOutlined(leftPage, (x, y) => {
      const gutter = clamp((x - 58) / 20, 0, 1);
      const tone = 0.98 - gutter * 0.34 - (y > 95 ? 0.08 : 0);
      return bayer(x, y) < tone ? 2 : 1;
    }, 2.4);

    drawPolyOutlined(rightPage, (x, y) => {
      const gutter = clamp((98 - x) / 20, 0, 1);
      const tone = 0.94 - gutter * 0.38 - (y > 95 ? 0.1 : 0);
      return bayer(x, y) < tone ? 2 : 1;
    }, 2.4);

    // Delicate arcane text lines / glyph dashes on both pages
    for (let row = 0; row < 4; row++) {
      for (let x = 32; x <= 66; x += 1) {
        if ((x + row * 5) % 9 < 2) continue;
        const t = (x - 32) / 34;
        const yy = Math.round(74 + row * 6 + t * t * 9);
        setPx(x, yy, 1);
      }
      for (let x = 90; x <= 124; x += 1) {
        if ((x + row * 7) % 8 < 2) continue;
        const t = (124 - x) / 34;
        const yy = Math.round(74 + row * 6 + t * t * 9);
        setPx(x, yy, 1);
      }
    }

    // Center spine crease & dangling silk bookmark ribbon
    for (let y = 82; y <= 119; y++) {
      setPx(77, y, 1); setPx(78, y, 1); setPx(79, y, 1);
    }
    const ribbon = [[73, 108], [83, 108], [85, 134], [78, 126], [71, 134]];
    drawPolyOutlined(ribbon, (x, y) => (x < 78 ? 2 : (hatch(x, y, 3, 1, 1, 1) ? 1 : 2)), 2.2);

    // Ornate corner clasps on bottom-left & bottom-right cover corners
    for (const [cx, cy] of [[22, 112], [134, 112]]) {
      for (let j = -4; j <= 4; j++) {
        for (let i = -4; i <= 4; i++) {
          if (Math.abs(i) + Math.abs(j) <= 5) {
            setPx(cx + i, cy + j, (Math.abs(i) + Math.abs(j) <= 2) ? 2 : 1);
          }
        }
      }
    }

    base.set(buf);
  }

  function drawFlippingPage(p) {
    // p in 0..1 sweeps page leaf from right stack to left stack
    const ang = p * Math.PI;
    const tipX = 78 + Math.cos(ang) * 52;
    const arcH = Math.sin(ang) * 32;
    const topMidX = 78 + Math.cos(ang) * 26;
    const topMidY = 74 - arcH;
    const tipY = 74 - arcH * 0.72;
    const botMidX = 78 + Math.cos(ang) * 26;
    const botMidY = 104 - arcH * 0.55;
    const botTipY = 104 - arcH * 0.35;

    const flipPoly = [
      [78, 82],
      [topMidX, topMidY],
      [tipX, tipY],
      [tipX, botTipY],
      [botMidX, botMidY],
      [78, 115]
    ];
    const facingLight = Math.cos(ang) > 0;
    drawPolyOutlined(flipPoly, (x, y) => {
      if (facingLight) {
        return bayer(x, y) < 0.94 ? 2 : 1;
      }
      return hatch(x, y, 4, 1, -1, 1) ? 1 : 2;
    }, 2.2);
  }

  buildBook();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.set(base);

    // Turning page smoothly sweeps right-to-left during frames 8..34
    if (f >= 8 && f <= 34) {
      const p = (f - 8) / 26;
      drawFlippingPage(p);
    }

    // Floating twinkling arcane stars & diamond motes above open book
    const s1 = 0.65 + 0.35 * Math.sin(ph);
    const s2 = 0.65 + 0.35 * Math.sin(ph + 2.1);
    const s3 = 0.65 + 0.35 * Math.sin(ph + 4.2);

    drawStar(78, Math.round(35 + Math.sin(ph) * 4), 12 * s1, 4.5 * s1, ph * 0.25);
    drawStar(46, Math.round(47 + Math.sin(ph + 1.8) * 4), 9 * s2, 3.5 * s2, -ph * 0.25);
    drawStar(112, Math.round(44 + Math.sin(ph + 3.6) * 4), 9.5 * s3, 3.8 * s3, ph * 0.2);

    // Rising small ink-rimmed sparkle motes
    const motes = [
      [62, 0.12],
      [94, 0.45],
      [34, 0.72],
      [123, 0.88]
    ];
    for (const [mx, off] of motes) {
      const t = ((f / 48) + off) % 1;
      const my = Math.round(70 - t * 48);
      const r = Math.round(Math.sin(t * Math.PI) * 5);
      if (r >= 2) drawSparkle(mx + Math.round(Math.sin(t * Math.PI * 2) * 3), my, r);
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_magic_book_ui_mono;
},
function(){
const gui_map_compass_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function drawPolyOutlined(pts, shadeFn, lw = 2.6) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    for (let y = Math.floor(y0 - lw - 1); y <= Math.ceil(y1 + lw + 1); y++) {
      for (let x = Math.floor(x0 - lw - 1); x <= Math.ceil(x1 + lw + 1); x++) {
        if (inPoly(x, y, pts)) {
          setPx(x, y, shadeFn(x, y));
        } else {
          for (let i = 0; i < pts.length; i++) {
            const a = pts[i], b = pts[(i + 1) % pts.length];
            if (distSeg(x, y, a[0], a[1], b[0], b[1]) <= lw) {
              setPx(x, y, 1);
              break;
            }
          }
        }
      }
    }
  }

  function drawPine(cx, cy, h) {
    for (let r = 0; r < 3; r++) {
      const yTop = cy - h + r * 4;
      const w = 4 + r * 2;
      for (let dy = 0; dy < 6; dy++) {
        const hw = Math.round((dy / 6) * w);
        for (let dx = -hw; dx <= hw; dx++) setPx(cx + dx, yTop + dy, 1);
      }
    }
    setPx(cx, cy + 1, 1);
    setPx(cx, cy + 2, 1);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = cx | 0, y0 = cy | 0;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(x0 + i, y0 - 1, 1); setPx(x0 + i, y0 + 1, 1);
      setPx(x0 - 1, y0 + i, 1); setPx(x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { setPx(x0 + i, y0, 2); setPx(x0, y0 + i, 2); }
  }

  const CX = 104;
  const CY = 98;
  const CR = 33;
  const base = new Uint8Array(N);

  function buildBase() {
    buf.fill(0);

    // 1. Folded 3-panel parchment map
    const p1 = [[17, 36], [53, 27], [53, 108], [17, 118]];
    const p2 = [[53, 27], [89, 36], [89, 117], [53, 108]];
    const p3 = [[89, 36], [125, 27], [125, 108], [89, 117]];

    drawPolyOutlined(p1, (x, y) => {
      const f = clamp((x - 42) / 11, 0, 1);
      const t = 0.96 - f * 0.28 - (y - 30) / 180;
      return bayer(x, y) < t ? 2 : 1;
    }, 2.8);

    drawPolyOutlined(p3, (x, y) => {
      const f = clamp((100 - x) / 11, 0, 1);
      const t = 0.90 - f * 0.28 - (y - 30) / 170;
      return bayer(x, y) < t ? 2 : 1;
    }, 2.8);

    drawPolyOutlined(p2, (x, y) => {
      const mid = 1 - Math.abs(x - 71) / 18;
      if (y > 96) return hatch(x, y, 4, 1, -1, 1) ? 1 : 2;
      return bayer(x, y) < (0.76 + mid * 0.14 - (y - 30) / 190) ? 2 : 1;
    }, 2.8);

    // Crisp fold shadows and map landscape ink marks
    for (let y = 30; y <= 107; y++) setPx(53, y, 1);
    for (let y = 37; y <= 115; y++) setPx(89, y, 1);

    drawPine(33, 56, 13);
    drawPine(41, 66, 11);
    drawPine(107, 50, 12);

    // Small mountain ridge peaks on middle panel
    const peaks = [[64, 56], [76, 52]];
    for (const [px, py] of peaks) {
      for (let i = 0; i <= 8; i++) {
        setPx(px - i, py + i, 1);
        setPx(px + i, py + i, 1);
        if (i < 6) setPx(px + i - 1, py + i + 1, 1);
      }
    }

    // Winding dashed treasure path across parchment
    const pathPts = [[26, 98], [38, 86], [52, 82], [65, 72], [79, 64], [97, 58]];
    for (let i = 0; i < pathPts.length - 1; i++) {
      const [ax, ay] = pathPts[i], [bx, by] = pathPts[i + 1];
      for (let k = 0; k < 5; k++) {
        if (k % 2 === 1) continue;
        const x = Math.round(ax + (bx - ax) * (k / 5));
        const y = Math.round(ay + (by - ay) * (k / 5));
        setPx(x, y, 1); setPx(x + 1, y, 1);
        setPx(x, y + 1, 1); setPx(x + 1, y + 1, 1);
      }
    }

    // 2. Pocket compass overlapping lower-right corner
    // Top lanyard ring loop
    for (let y = 52; y <= 68; y++) {
      for (let x = 96; x <= 112; x++) {
        const d = Math.hypot(x - CX, y - 61);
        if (d > 4.5 && d < 8.5) setPx(x, y, (d > 5.8 && d < 7.2 && x < CX) ? 2 : 1);
      }
    }

    // Compass circular housing & dial
    for (let y = CY - CR - 4; y <= CY + CR + 4; y++) {
      for (let x = CX - CR - 4; x <= CX + CR + 4; x++) {
        const dx = x - CX;
        const dy = y - CY;
        const r = Math.hypot(dx, dy);
        if (r > CR + 3.2) continue;

        const lum = (dx * -0.65 + dy * -0.76) / Math.max(1, r);

        if (r > CR) {
          setPx(x, y, 1);
        } else if (r >= CR - 7.5) {
          // Beveled brass-ink casing bezel
          if (r < CR - 6.0 || r > CR - 1.5) setPx(x, y, 1);
          else if (lum > 0.35) setPx(x, y, 2);
          else if (lum < -0.35) setPx(x, y, hatch(x, y, 3, 1, 1, 1) ? 1 : 2);
          else setPx(x, y, bayer(x, y) < (0.68 + lum * 0.3) ? 2 : 1);
        } else {
          // Crisp snowy dial face with subtle inner edge shadow
          if (r > CR - 9.8 && lum < -0.1) setPx(x, y, bayer(x, y) < 0.45 ? 2 : 1);
          else setPx(x, y, 2);
        }
      }
    }

    // Cardinal & intercardinal degree tick marks
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const major = i % 2 === 0;
      const r0 = major ? CR - 13 : CR - 11;
      const r1 = CR - 8;
      for (let r = r0; r <= r1; r += 0.5) {
        const tx = Math.round(CX + Math.cos(a) * r);
        const ty = Math.round(CY + Math.sin(a) * r);
        setPx(tx, ty, 1);
        if (major) { setPx(tx + 1, ty, 1); setPx(tx, ty + 1, 1); }
      }
    }

    base.set(buf);
  }

  function drawNeedle(ang) {
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    const nx = -uy;
    const ny = ux;
    const L = 19;
    const W = 5.6;

    const northPoly = [
      [CX + ux * L, CY + uy * L],
      [CX + nx * W, CY + ny * W],
      [CX - nx * W, CY - ny * W]
    ];
    const southPoly = [
      [CX - ux * L, CY - uy * L],
      [CX + nx * W, CY + ny * W],
      [CX - nx * W, CY - ny * W]
    ];

    // Dark north needle half (with crisp center ridge gleam)
    drawPolyOutlined(northPoly, (x, y) => {
      const side = (x - CX) * nx + (y - CY) * ny;
      return (side > 0.8 && side < 2.2) ? 2 : 1;
    }, 1.8);

    // Bright white south needle half
    drawPolyOutlined(southPoly, (x, y) => {
      const side = (x - CX) * nx + (y - CY) * ny;
      return side < -0.5 ? 2 : (bayer(x, y) < 0.7 ? 2 : 1);
    }, 1.8);

    // Brass center pivot cap
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        const d = Math.hypot(i, j);
        if (d <= 4.0) setPx(CX + i, CY + j, d > 2.2 ? 1 : 2);
      }
    }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.set(base);

    // Compass needle smoothly swings hunting north (centered around -1.05 rad)
    const swing = Math.sin(ph) * 0.58 + Math.sin(ph * 2) * 0.22;
    drawNeedle(-1.12 + swing);

    // Subtle map route twinkle & compass rim gleam
    const s1 = Math.max(0, Math.sin(ph * 2));
    const s2 = Math.max(0, Math.sin(ph * 2 + Math.PI));
    if (s1 > 0.3) drawSparkle(122, 74, Math.round(6 * s1));
    if (s2 > 0.3) drawSparkle(36, 40, Math.round(5 * s2));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_map_compass_mono;
},
function(){
const gui_daily_mission_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function drawRoundRect(x0, y0, x1, y1, r, shadeFn, lw = 2.6) {
    for (let y = Math.floor(y0 - lw - 1); y <= Math.ceil(y1 + lw + 1); y++) {
      for (let x = Math.floor(x0 - lw - 1); x <= Math.ceil(x1 + lw + 1); x++) {
        const qx = Math.max(0, Math.max(x0 + r - x, x - (x1 - r)));
        const qy = Math.max(0, Math.max(y0 + r - y, y - (y1 - r)));
        const d = Math.hypot(qx, qy) - r;
        if (d <= 0) setPx(x, y, shadeFn(x, y));
        else if (d <= lw) setPx(x, y, 1);
      }
    }
  }

  function drawStar5(cx, cy, rOut, rIn, lit) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * (Math.PI / 5);
      const r = (i % 2 === 0) ? rOut : rIn;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    for (let y = Math.floor(y0 - 3); y <= Math.ceil(y1 + 3); y++) {
      for (let x = Math.floor(x0 - 3); x <= Math.ceil(x1 + 3); x++) {
        if (inPoly(x, y, pts)) {
          if (lit) {
            setPx(x, y, (y < cy + 1 || x < cx + 2) ? 2 : (bayer(x, y) < 0.85 ? 2 : 1));
          } else {
            setPx(x, y, hatch(x, y, 3, 1, 1, 1) ? 1 : (bayer(x, y) < 0.45 ? 2 : 1));
          }
        } else {
          for (let i = 0; i < pts.length; i++) {
            const a = pts[i], b = pts[(i + 1) % pts.length];
            if (distSeg(x, y, a[0], a[1], b[0], b[1]) <= 2.2) {
              setPx(x, y, 1);
              break;
            }
          }
        }
      }
    }
  }

  function drawRays(cx, cy, r0, r1) {
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI / 4);
      for (let r = r0; r <= r1; r += 0.7) {
        setPx(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1);
      }
    }
  }

  const base = new Uint8Array(N);
  const ROWS_Y = [63, 87, 111];

  function buildBoard() {
    buf.fill(0);

    // 1. Thick rounded outer clipboard backing
    drawRoundRect(34, 30, 122, 134, 10, (x, y) => {
      if (y < 36 || x < 40) return bayer(x, y) < 0.85 ? 2 : 1;
      if (x > 115 || y > 127) return 1;
      return hatch(x, y, 4, 1, -1, 1) ? 1 : (bayer(x, y) < 0.42 ? 2 : 1);
    }, 2.8);

    // Crisp dark rim bezel highlight line
    for (let y = 38; y <= 124; y++) setPx(39, y, 2);

    // 2. Stacked white checklist paper sheet inside clipboard
    drawRoundRect(44, 42, 112, 126, 5, (x, y) => {
      const shadow = y < 49 ? (49 - y) * 0.08 : 0;
      const rightEdge = x > 106 ? (x - 106) * 0.06 : 0;
      return bayer(x, y) < (0.98 - shadow - rightEdge) ? 2 : 1;
    }, 2.4);

    // 3. Top arched spring clip & hanging ring
    for (let y = 17; y <= 34; y++) {
      for (let x = 67; x <= 89; x++) {
        const d = Math.hypot(x - 78, y - 27);
        if (d > 5.0 && d < 9.5) setPx(x, y, (d > 6.5 && d < 8.0 && y < 27) ? 2 : 1);
      }
    }
    drawRoundRect(58, 25, 98, 43, 5, (x, y) => {
      if (y < 31) return 2;
      if (y === 32) return 1;
      return hatch(x, y, 3, 1, 0, 1) ? 1 : 2;
    }, 2.6);

    // Three checklist task bar lines on right side of each row
    for (let i = 0; i < 3; i++) {
      const ry = ROWS_Y[i];
      drawRoundRect(75, ry - 4, 104, ry + 1, 2, () => 1, 0.4);
      drawRoundRect(75, ry + 4, 96 - (i === 1 ? 4 : 0), ry + 7, 1, (x, y) => (hatch(x, y, 3, 1, 1, 1) ? 1 : 2), 0.5);
    }

    base.set(buf);
  }

  buildBoard();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);

    // Sequentially light up the 3 stars top-to-bottom (starts with top star gleaming)
    const activeCount = f < 10 ? 1 : f < 20 ? 2 : f < 36 ? 3 : 0;
    for (let i = 0; i < 3; i++) {
      const ry = ROWS_Y[i];
      const lit = i < activeCount;
      const burstStart = i === 0 ? 0 : i === 1 ? 10 : 20;
      const pop = (f >= burstStart && f < burstStart + 6)
        ? Math.sin(((f - burstStart) / 6) * Math.PI) * 2.4
        : 0;
      drawStar5(60, ry, 9.5 + pop, 4.4 + pop * 0.45, lit);
      if (f >= burstStart && f < burstStart + 8) {
        const rr = (f - burstStart) / 8;
        drawRays(60, ry, 11 + rr * 3, 13 + rr * 5);
      }
      // Crisp checked highlight accent along right task bar when lit
      if (lit) {
        for (let x = 76; x <= 103; x++) setPx(x, ry - 2, 2);
      }
    }

    // Small celebration sparkle at top-right corner when all 3 complete
    if (f >= 32 && f <= 44) {
      const p = Math.sin(((f - 32) / 12) * Math.PI);
      const r = Math.round(7 * p);
      if (r >= 2) {
        for (let i = -r; i <= r; i++) { setPx(120 + i, 34, 2); setPx(120, 34 + i, 2); }
        setPx(120 - r - 1, 34, 1); setPx(120 + r + 1, 34, 1);
        setPx(120, 34 - r - 1, 1); setPx(120, 34 + r + 1, 1);
      }
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_daily_mission_mono;
},
function(){
const gui_event_banner_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function drawPolyOutlined(pts, shadeFn, lw = 2.4) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    for (let y = Math.floor(y0 - lw - 1); y <= Math.ceil(y1 + lw + 1); y++) {
      for (let x = Math.floor(x0 - lw - 1); x <= Math.ceil(x1 + lw + 1); x++) {
        if (inPoly(x, y, pts)) setPx(x, y, shadeFn(x, y));
        else {
          for (let i = 0; i < pts.length; i++) {
            const a = pts[i], b = pts[(i + 1) % pts.length];
            if (distSeg(x, y, a[0], a[1], b[0], b[1]) <= lw) { setPx(x, y, 1); break; }
          }
        }
      }
    }
  }

  function drawStar5(cx, cy, rOut, rIn, rot) {
    if (rOut < 3) return;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = rot + i * (Math.PI / 5);
      const r = (i % 2 === 0) ? rOut : rIn;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    drawPolyOutlined(pts, (x, y) => {
      const lum = (cx - x) * 0.6 + (cy - y) * 0.8;
      return lum > -rOut * 0.35 ? 2 : (bayer(x, y) < 0.72 ? 2 : 1);
    }, 2.0);
  }

  // Bake megaphone angled toward upper-right
  const megaBuf = new Uint8Array(N);

  function buildMegaphone() {
    buf.fill(0);

    // 1. Pistol-grip dark handle extending downward under megaphone body
    const grip = [[43, 86], [62, 81], [74, 118], [55, 124]];
    drawPolyOutlined(grip, (x, y) => {
      const u = (x - 50) / 18;
      if (u < 0.25) return 2;
      if (u > 0.7) return 1;
      return hatch(x, y, 4, 1, 1, 1) ? 1 : (bayer(x, y) < 0.32 ? 2 : 1);
    }, 2.8);

    // 2. Main flared bullhorn cone axis: back (27, 88) -> mouth center (84, 59)
    const AX = 27, AY = 88;
    const BX = 86, BY = 58;
    const VX = BX - AX, VY = BY - AY;
    const VL = Math.hypot(VX, VY);
    const UX = VX / VL, UY = VY / VL;
    const NX = -UY, NY = UX;

    for (let y = 18; y <= 116; y++) {
      for (let x = 14; x <= 114; x++) {
        const dx = x - AX;
        const dy = y - AY;
        const s = dx * UX + dy * UY;
        const p = dx * NX + dy * NY;
        const ap = Math.abs(p);

        if (s < -14 || s > VL + 4) continue;

        let hw = -1;
        let zone = '';
        if (s < 0) {
          // Rounded rear sound cap
          const t = -s / 13;
          hw = 10.5 * Math.sqrt(Math.max(0, 1 - t * t));
          zone = 'cap';
        } else {
          // Flaring trumpet horn body
          const t = s / VL;
          hw = 10.5 + Math.pow(t, 1.35) * 26.5;
          zone = 'cone';
        }

        if (ap > hw + 3.0) continue;
        if (ap > hw) { setPx(x, y, 1); continue; }

        const n = p / Math.max(1, hw); // -1 upper edge, +1 lower edge
        if (zone === 'cap') {
          setPx(x, y, n < -0.25 ? 2 : (hatch(x, y, 3, 1, 1, 1) ? 1 : 2));
        } else {
          // Crisp collar stripe separating back band and main horn body
          if (Math.abs(s - 10) < 1.8) { setPx(x, y, 1); continue; }
          if (n > -0.78 && n < -0.35) {
            setPx(x, y, 2); // bold bright specular streak along top face
          } else if (n > 0.36) {
            const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
            setPx(x, y, cross || n > 0.72 ? 1 : 2);
          } else if (n < -0.78) {
            setPx(x, y, bayer(x, y) < 0.7 ? 2 : 1);
          } else {
            setPx(x, y, bayer(x, y) < (0.64 - n * 0.4) ? 2 : 1);
          }
        }
      }
    }

    // 3. Flared elliptic megaphone mouth facing upper-right
    const MX = 86;
    const MY = 58;
    const RX = 16.5;
    const RY = 36.5;
    const CA = Math.cos(-0.46);
    const SA = Math.sin(-0.46);

    for (let y = 16; y <= 104; y++) {
      for (let x = 56; x <= 118; x++) {
        const rx = (x - MX) * CA - (y - MY) * SA;
        const ry = (x - MX) * SA + (y - MY) * CA;
        const d = Math.hypot(rx / RX, ry / RY);
        if (d > 1.18) continue;
        if (d > 1.0) { setPx(x, y, 1); continue; }
        if (d > 0.76) {
          // Thick bright outer horn lip bevel
          setPx(x, y, ry < 14 ? 2 : (hatch(x, y, 3, 1, 1, 1) ? 1 : 2));
        } else if (d > 0.28) {
          // Shaded interior horn throat
          const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
          setPx(x, y, (d < 0.56 && rx > -2) ? (bayer(x, y) < 0.28 ? 2 : 1) : (cross ? 1 : 2));
        } else {
          // Inner center speaker dome
          setPx(x, y, (rx > 0 && ry < 0) ? 2 : 1);
        }
      }
    }

    megaBuf.set(buf);
  }

  function drawRibbon(cx, cy, ang, len, thick) {
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const nx = -uy, ny = ux;
    const pts = [
      [cx - ux * len - nx * thick, cy - uy * len - ny * thick],
      [cx + ux * len - nx * thick, cy + uy * len - ny * thick],
      [cx + ux * len + nx * thick, cy + uy * len + ny * thick],
      [cx - ux * len + nx * thick, cy - uy * len + ny * thick]
    ];
    drawPolyOutlined(pts, (x, y) => (hatch(x, y, 3, 1, 0, 1) ? 1 : 2), 1.6);
  }

  buildMegaphone();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    buf.fill(0);

    // Energetic rhythmic announcement bounce kick
    const pulse = Math.abs(Math.sin(ph * 2));
    const ox = Math.round(-pulse * 3);
    const oy = Math.round(pulse * 2);

    for (let y = 14; y <= 130; y++) {
      for (let x = 12; x <= 118; x++) {
        const v = megaBuf[y * S + x];
        if (v) setPx(x + ox, y + oy, v);
      }
    }

    // Bursting stars and confetti popping outward from horn mouth
    const burst = (f % 18) / 18;
    const ease = 1 - Math.pow(1 - burst, 2);

    const s1x = Math.round(112 + ease * 15);
    const s1y = Math.round(44 - ease * 12);
    const s1r = 8 + Math.sin(burst * Math.PI) * 5;
    drawStar5(s1x, s1y, s1r, s1r * 0.44, ph);

    const s2x = Math.round(121 + ease * 10);
    const s2y = Math.round(69 + ease * 6);
    const s2r = 6 + Math.sin(burst * Math.PI + 0.8) * 3.5;
    drawStar5(s2x, s2y, s2r, s2r * 0.44, -ph);

    // Confetti ribbons & dots
    drawRibbon(Math.round(108 + ease * 14), Math.round(30 - ease * 6), 0.7 + ph, 5, 2.2);
    drawRibbon(Math.round(124 + ease * 10), Math.round(52 - ease * 2), -0.5 - ph, 5, 2.2);
    drawRibbon(Math.round(112 + ease * 12), Math.round(80 + ease * 10), 1.1 + ph, 4.5, 2.0);

    // Crisp curved sound-blast emphasis ticks
    if (pulse > 0.35) {
      for (let i = -1; i <= 1; i++) {
        const ang = -0.45 + i * 0.42;
        const r0 = 10 + pulse * 6;
        const r1 = r0 + 7;
        for (let r = r0; r <= r1; r += 0.6) {
          setPx(99 + Math.cos(ang) * r, 53 + Math.sin(ang) * r, 1);
        }
      }
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_event_banner_mono;
}
]);
