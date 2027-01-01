window.pixelBatch("8881-mono",[
function(){
const tool_silver_key_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function dot(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) buf[yi * S + xi] = c;
  }

  function stampOutline(src, dst, r) {
    const ri = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let oy = -ri; oy <= ri && !hit; oy++) {
          const ny = y + oy;
          if (ny < 0 || ny >= S) continue;
          for (let ox = -ri; ox <= ri; ox++) {
            if (ox * ox + oy * oy > rr) continue;
            const nx = x + ox;
            if (nx >= 0 && nx < S && src[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  function buildKey() {
    layer.fill(0);
    // Diagonal axis from top-left (bow) to bottom-right (tip)
    const ca = Math.cos(Math.PI / 4);
    const sa = Math.sin(Math.PI / 4);

    for (let y = 6; y < S - 6; y++) {
      for (let x = 6; x < S - 6; x++) {
        // Local coords centered at bow center (50, 50)
        const dx = x - 50;
        const dy = y - 50;
        const u = dx * ca + dy * sa; // along key axis toward tip
        const v = -dx * sa + dy * ca; // perpendicular (+v goes bottom-left/down-side)

        let hit = false;
        let shade = 0.7;
        let groove = false;

        // Top-left bow fin/crown ornament
        if (u > -38 && u < -23 && Math.abs(v) < 6.5 - Math.abs(u + 30) * 0.15) {
          hit = true;
          shade = 0.85 - (v + 6) * 0.05;
        }
        // Small crown nibs
        if (Math.hypot(u + 33, v + 5) < 4 || Math.hypot(u + 33, v - 5) < 4) {
          hit = true;
          shade = 0.8 - v * 0.04;
        }

        // Oval ornate bow (outer ellipse with hole)
        const bx = u / 28;
        const by = v / 25;
        const bowD = bx * bx + by * by;
        const hx = (u - 1) / 11;
        const hy = v / 9.5;
        const holeD = hx * hx + hy * hy;
        if (bowD <= 1 && holeD >= 1) {
          hit = true;
          // Engraved bevel shading around bow ring
          const ringR = Math.sqrt(bowD);
          const lit = clamp((-0.65 * bx - 0.75 * by + 0.35), -1, 1);
          shade = 0.58 + lit * 0.38;
          // Inner sunken bevel ridge around hole
          if (holeD < 1.55) {
            if (bx * 0.6 + by * 0.8 < 0) shade = 0.22;
            else shade = 0.92;
          }
          // Outer edge bevel
          if (ringR > 0.88 && lit < 0) shade -= 0.28;
          // Engraved inner circle line
          if (Math.abs(ringR - 0.72) < 0.06 && v > -12) groove = true;
        }

        // Ornate collar rings between bow and shaft (u: 24..42)
        if (u >= 23 && u <= 42) {
          const rib =
            u < 29 ? 15.5 - Math.abs(u - 26) * 0.4 :
            u < 35 ? 11 :
            14.2 - Math.abs(u - 38.5) * 0.45;
          if (Math.abs(v) <= rib) {
            hit = true;
            const vn = v / (rib || 1);
            shade = 0.62 - vn * 0.38;
            if (vn < -0.35 && vn > -0.78) shade = 0.96;
            if (Math.abs(u - 29) < 1.2 || Math.abs(u - 35) < 1.2) groove = true;
          }
        }

        // Cylindrical main shaft (u: 40..108)
        if (u >= 40 && u <= 110) {
          const r = u > 103 ? 8.2 - (u - 103) * 0.45 : 8.2;
          if (Math.abs(v) <= r) {
            hit = true;
            const vn = v / r;
            shade = 0.56 - vn * 0.42;
            if (vn > -0.68 && vn < -0.22) shade = 0.97;
            if (vn > 0.55) shade = 0.16;
          }
        }

        // Three-stepped classic key teeth on bottom side (+v)
        const inTooth1 = u >= 70 && u <= 81 && v >= 6 && v <= 26;
        const inTooth2 = u >= 81 && u <= 92 && v >= 6 && v <= 21;
        const inTooth3 = u >= 92 && u <= 104 && v >= 6 && v <= 30;
        if (inTooth1 || inTooth2 || inTooth3) {
          // Slight notched gaps between teeth
          const gap1 = u > 79.5 && u < 82.5 && v > 15;
          const gap2 = u > 90.5 && u < 93.5 && v > 15;
          if (!gap1 && !gap2) {
            hit = true;
            const maxV = inTooth3 ? 30 : inTooth1 ? 26 : 21;
            const tv = (v - 6) / (maxV - 6);
            shade = 0.72 - tv * 0.34;
            // Bright beveled front edge of each tooth
            if ((inTooth1 && u < 73) || (inTooth2 && u < 84) || (inTooth3 && u < 95)) {
              shade = 0.95;
            }
            // Dark engraving groove under shaft & between wards
            if (v < 9.5) shade = 0.25;
            if (inTooth3 && Math.abs(v - 19) < 1.3 && u > 96) groove = true;
            if (inTooth1 && Math.abs(v - 17) < 1.3 && u > 74) groove = true;
            // Bottom corner shadow
            if (tv > 0.8) shade -= 0.22;
          }
        }

        // Bow bottom-left tiny decorative side lugs matching classic key silhouette
        if (Math.hypot(u - 3, v - 25.5) < 4.5 || Math.hypot(u - 3, v + 25.5) < 4.5) {
          hit = true;
          shade = v < 0 ? 0.9 : 0.38;
        }

        // Crisp bevel step near tip
        if (distSeg(x, y, 118, 126, 124, 120) < 3.6) {
          hit = true;
          shade = 0.82;
        }

        if (!hit) continue;

        const i = y * S + x;
        if (groove) {
          layer[i] = 1;
          continue;
        }

        const c = clamp(shade, 0, 1);
        // Combine crisp diagonal woodcut hatching in deep shadow with clean Bayer silver midtone
        let white = false;
        if (c > 0.86) {
          white = true;
        } else if (c > 0.56) {
          white = bayer(x, y) < c * 1.03;
        } else if (c > 0.28) {
          const hatch = ((x - y) & 3) === 0;
          white = hatch ? true : bayer(x, y) < (c - 0.14) * 1.15;
        } else {
          white = bayer(x, y) < c * 0.65;
        }
        layer[i] = white ? 2 : 1;
      }
    }

    baseBuf.fill(0);
    stampOutline(layer, baseBuf, 2.7);
  }

  function drawSparkle(buf, cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(buf, x0 + i, y0 - 1, 1);
      dot(buf, x0 + i, y0 + 1, 1);
      dot(buf, x0 - 1, y0 + i, 1);
      dot(buf, x0 + 1, y0 + i, 1);
    }
    dot(buf, x0 - r - 2, y0, 1);
    dot(buf, x0 + r + 2, y0, 1);
    dot(buf, x0, y0 - r - 2, 1);
    dot(buf, x0, y0 + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      dot(buf, x0 + i, y0, 2);
      dot(buf, x0, y0 + i, 2);
    }
    if (r >= 4) {
      dot(buf, x0 - 1, y0 - 1, 2);
      dot(buf, x0 + 1, y0 - 1, 2);
      dot(buf, x0 - 1, y0 + 1, 2);
      dot(buf, x0 + 1, y0 + 1, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  buildKey();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    frameBuf.fill(0);

    // Gentle floating breath + diagonal gleam wave
    const bob = Math.round(Math.sin((f / 48) * Math.PI * 2) * 2.4);
    const sweepPos = -40 + (f / 36) * 280; // moves smoothly across bow -> shaft -> tip

    for (let y = 3; y < S - 3; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= S) continue;
      for (let x = 3; x < S - 3; x++) {
        const v = baseBuf[sy * S + x];
        if (!v) continue;
        let col = v;
        if (f < 36 && v === 1 && sy > 10 && sy < S - 10) {
          // Only gleam interior black pixels, preserve crisp outer outline
          const interior =
            baseBuf[sy * S + x - 2] && baseBuf[sy * S + x + 2] &&
            baseBuf[(sy - 2) * S + x] && baseBuf[(sy + 2) * S + x];
          if (interior) {
            const d = Math.abs((x + y * 0.85) - sweepPos);
            if (d < 8.5) col = 2;
            else if (d < 12.5 && bayer(x, y) < 0.45) col = 2;
          }
        }
        frameBuf[y * S + x] = col;
      }
    }

    // Crisp silver twinkle stars at bow, collar, and teeth
    const s1 = pulse(f, 2, 7, 10, 17);
    const s2 = pulse(f, 16, 21, 24, 31);
    const s3 = pulse(f, 28, 33, 36, 43);
    if (s1 > 0) drawSparkle(frameBuf, 34, 36 + bob, Math.round(8 * s1));
    if (s2 > 0) drawSparkle(frameBuf, 80, 68 + bob, Math.round(6 * s2));
    if (s3 > 0) drawSparkle(frameBuf, 120, 118 + bob, Math.round(8 * s3));

    for (let i = 0; i < N; i++) {
      out[i] = frameBuf[i] === 2 ? PAPER : frameBuf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_silver_key_mono;
},
function(){
const tool_scroll_magic_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(dst, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) dst[yi * S + xi] = c;
  }

  function thickLine(dst, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const ri = Math.ceil(r);
    const rr = r * r + 0.2;
    for (let i = 0; i <= steps; i++) {
      const px = x0 + ((x1 - x0) * i) / steps;
      const py = y0 + ((y1 - y0) * i) / steps;
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          if (ox * ox + oy * oy <= rr) dot(dst, px + ox, py + oy, c);
        }
      }
    }
  }

  function ring(dst, cx, cy, rad, thick, c, stepDeg = 2) {
    const steps = Math.ceil(360 / stepDeg);
    for (let i = 0; i < steps; i++) {
      const a = (i * Math.PI * 2) / steps;
      thickLine(
        dst,
        cx + Math.cos(a) * rad,
        cy + Math.sin(a) * rad,
        cx + Math.cos(a + 0.06) * rad,
        cy + Math.sin(a + 0.06) * rad,
        thick,
        c
      );
    }
  }

  function makeDisc(r) {
    const o = [];
    const ri = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        if (ox * ox + oy * oy <= rr) o.push(ox, oy);
      }
    }
    return o;
  }

  const outlineDisc = makeDisc(2.5);

  function stampOutline(src, dst) {
    for (let i = 0; i < N; i++) {
      if (!src[i]) continue;
      dst[i] = src[i];
      if (src[i - 1] && src[i + 1] && src[i - S] && src[i + S]) continue;
      const x = i % S;
      const y = (i / S) | 0;
      for (let k = 0; k < outlineDisc.length; k += 2) {
        const nx = x + outlineDisc[k];
        const ny = y + outlineDisc[k + 1];
        if (nx >= 2 && ny >= 2 && nx <= S - 3 && ny <= S - 3) {
          const j = ny * S + nx;
          if (!src[j]) dst[j] = 1;
        }
      }
    }
  }

  function drawRoller(dst, cy, bob) {
    const yC = cy + bob;
    for (let y = Math.floor(yC - 13); y <= Math.ceil(yC + 13); y++) {
      for (let x = 18; x <= 138; x++) {
        // Turned finial knobs on left & right ends
        let halfH = 8.5;
        let isKnob = false;
        if (x < 29) {
          const t = (x - 19) / 10;
          if (t < 0) continue;
          halfH = t < 0.35 ? 4.5 + t * 8 : 7.5 - Math.abs(t - 0.65) * 4;
          isKnob = true;
        } else if (x > 127) {
          const t = (137 - x) / 10;
          if (t < 0) continue;
          halfH = t < 0.35 ? 4.5 + t * 8 : 7.5 - Math.abs(t - 0.65) * 4;
          isKnob = true;
        } else if (x < 35 || x > 121) {
          halfH = 10.2;
        }
        const dy = y - yC;
        if (Math.abs(dy) > halfH) continue;
        const vn = dy / halfH; // -1 top, +1 bottom
        let light = 0.72 - vn * 0.48;
        if (vn < -0.58) light = 0.96;
        if (vn > 0.62) light = 0.14;
        // Wood grain & turned grooves
        if (isKnob) {
          if (x === 28 || x === 128) light = 0.1;
          else light *= 0.85;
        } else {
          if (x === 35 || x === 121) light = 0.12;
          else if ((y & 3) === 0 && vn > -0.15) light -= 0.18;
        }
        let col = 1;
        if (light > 0.86) col = 2;
        else if (light > 0.25) col = bayer(x, y) < light ? 2 : 1;
        else col = bayer(x, y) < light * 0.6 ? 2 : 1;
        dot(dst, x, y, col);
      }
    }
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(dst, x0 + i, y0 - 1, 1);
      dot(dst, x0 + i, y0 + 1, 1);
      dot(dst, x0 - 1, y0 + i, 1);
      dot(dst, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(dst, x0 + i, y0, 2);
      dot(dst, x0, y0 + i, 2);
    }
    dot(dst, x0 - 1, y0 - 1, 2);
    dot(dst, x0 + 1, y0 + 1, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = (f / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ang * 2);
    const waveAmp = Math.sin(ang) * 2.2;

    layer.fill(0);

    // Ribbon bookmark peeking from lower-right edge behind parchment
    for (let y = 90; y <= 116; y++) {
      const t = (y - 90) / 26;
      const sway = Math.sin(ang - t * 1.4) * 2;
      const rx = 114 + t * 12 + sway;
      const w = 6.5 - t * 1.5;
      for (let x = Math.floor(rx - w); x <= Math.ceil(rx + w); x++) {
        if (y > 109 && Math.abs(x - rx) < (y - 109) * 0.55) continue;
        const shade = ((x + y) & 3) === 0 ? 2 : 1;
        dot(layer, x, y, shade);
      }
    }

    // Main wavy parchment sheet between top roller (30) and bottom roller (126)
    const topY = 30;
    const botY = 126;
    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / (botY - topY);
      const flutter = Math.sin(v * Math.PI * 2 + ang) * 1.6 + Math.sin(v * Math.PI) * waveAmp * 0.5;
      const pinch = Math.sin(v * Math.PI) * 3.5;
      const xl = Math.round(35 + pinch + flutter * 0.6);
      const xr = Math.round(121 - pinch + flutter);

      for (let x = xl; x <= xr; x++) {
        // Subtle aged parchment deckled notches
        if (x === xl && (y === 56 || y === 57 || y === 98)) continue;
        if (x === xr && (y === 47 || y === 84 || y === 85)) continue;

        let col = 2; // crisp cream-white parchment
        // Rolled shadow gradients tucked under top roller and above bottom roller
        const dTop = y - topY;
        const dBot = botY - y;
        if (dTop < 12) {
          const den = 0.68 - (dTop / 12) * 0.68;
          if (bayer(x, y) < den) col = 1;
        } else if (dBot < 13) {
          const den = 0.72 - (dBot / 13) * 0.72;
          if (bayer(x, y) < den) col = 1;
        }
        // Subtle curled edge shading on left & right margins
        const dEdge = Math.min(x - xl, xr - x);
        if (dEdge < 6) {
          const den = (1 - dEdge / 6) * 0.36;
          if (x > xr - 6 && bayer(x, y) < den + 0.12) col = 1;
          else if (x < xl + 6 && bayer(x, y) < den * 0.7) col = 1;
        }
        // Inner border ink frame lines on scroll
        if ((x === xl + 7 || x === xr - 7) && dTop > 12 && dBot > 12) col = 1;
        if ((y === topY + 13 || y === botY - 13) && dEdge > 7) col = 1;

        dot(layer, x, y, col);
      }
    }

    // Center arcane magic sigil (pulsing 1-bit glow halo + rotating outer rune ticks + crisp 4-point star)
    const cx = 78;
    const cy = 78;
    const haloR = 25 + pulse * 5;
    for (let y = Math.floor(cy - haloR - 2); y <= Math.ceil(cy + haloR + 2); y++) {
      for (let x = Math.floor(cx - haloR - 2); x <= Math.ceil(cx + haloR + 2); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > haloR) continue;
        // Soft stippled aura ring surrounding the dark sigil circle
        if (d > 21.5) {
          const fade = 1 - (d - 21.5) / (haloR - 21.5);
          if (bayer(x, y) < fade * (0.28 + pulse * 0.38)) dot(layer, x, y, 1);
        } else if (d > 14 && d < 18.5) {
          // Subtle inner pulsing stippled band
          const den = 0.25 + (1 - pulse) * 0.35;
          if (bayer(x, y) < den) dot(layer, x, y, 1);
        }
      }
    }

    // Bold engraved magic rings
    ring(layer, cx, cy, 20.5, 1.35, 1, 3);
    ring(layer, cx, cy, 13.5, 0.9, 1, 4);

    // Rotating diamond & square geometry
    const rA = ang * 0.5;
    const pts1 = [];
    for (let k = 0; k < 4; k++) {
      const a = rA + k * (Math.PI / 2);
      pts1.push([cx + Math.cos(a) * 19, cy + Math.sin(a) * 19]);
    }
    for (let k = 0; k < 4; k++) {
      const p0 = pts1[k], p1 = pts1[(k + 1) % 4];
      thickLine(layer, p0[0], p0[1], p1[0], p1[1], 1.15, 1);
    }

    // Crisp white inner star with dark ink outline
    const starOuter = 10.5 + pulse * 2;
    const starInner = 3.8 + pulse * 0.7;
    const rot = -ang * 0.25;
    for (let y = cy - 15; y <= cy + 15; y++) {
      for (let x = cx - 15; x <= cx + 15; x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > starOuter + 2) continue;
        const theta = Math.atan2(dy, dx) - rot;
        const spike = Math.pow(Math.abs(Math.cos(theta * 2)), 2.2);
        const target = starInner + (starOuter - starInner) * spike;
        if (dist < target - 1.3) dot(layer, x, y, 2);
        else if (dist < target + 0.8) dot(layer, x, y, 1);
      }
    }

    // Orbiting rune pips around sigil
    for (let k = 0; k < 8; k++) {
      const a = ang + k * (Math.PI / 4);
      const px = cx + Math.cos(a) * 23.5;
      const py = cy + Math.sin(a) * 23.5;
      if (k % 2 === 0) thickLine(layer, px, py, px, py, 1.8, 1);
      else dot(layer, px, py, 1);
    }

    // Upper & lower turned wooden rollers (drawn last so they sit above parchment curls)
    drawRoller(layer, 28, Math.round(Math.sin(ang) * 0.8));
    drawRoller(layer, 128, -Math.round(Math.sin(ang) * 0.8));

    // Tiny decorative scroll flourish lines on parchment corners
    thickLine(layer, 46, 52, 55, 52, 0.7, 1);
    thickLine(layer, 101, 52, 110, 52, 0.7, 1);
    thickLine(layer, 46, 104, 54, 104, 0.7, 1);
    thickLine(layer, 102, 104, 110, 104, 0.7, 1);

    // Floating magic sparkles rising near sigil
    const sp1 = Math.sin(ang) > 0.1 ? Math.round(5 * Math.sin(ang)) : 0;
    const sp2 = Math.sin(ang + 2.2) > 0.1 ? Math.round(4.5 * Math.sin(ang + 2.2)) : 0;
    const sp3 = Math.sin(ang + 4.3) > 0.1 ? Math.round(4 * Math.sin(ang + 4.3)) : 0;
    if (sp1 >= 2) drawSparkle(layer, 56, 62 - (f % 16) * 0.6, sp1);
    if (sp2 >= 2) drawSparkle(layer, 103, 72 - ((f + 12) % 16) * 0.5, sp2);
    if (sp3 >= 2) drawSparkle(layer, 92, 52 - ((f + 24) % 14) * 0.4, sp3);

    buf.fill(0);
    stampOutline(layer, buf, 2.5);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_scroll_magic_mono;
},
function(){
const tool_wooden_chest_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(dst, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) dst[yi * S + xi] = c;
  }

  function rivet(dst, cx, cy) {
    for (let oy = -3; oy <= 3; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        const d = ox * ox + oy * oy;
        if (d > 9) continue;
        if (d > 4.2) dot(dst, cx + ox, cy + oy, 1);
        else dot(dst, cx + ox, cy + oy, ox + oy <= 0 ? 2 : 1);
      }
    }
    dot(dst, cx - 1, cy - 1, 2);
  }

  function makeDisc(r) {
    const o = [];
    const ri = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        if (ox * ox + oy * oy <= rr) o.push(ox, oy);
      }
    }
    return o;
  }

  const outlineDisc = makeDisc(2.7);

  function stampOutline(src, dst) {
    for (let i = 0; i < N; i++) {
      if (!src[i]) continue;
      dst[i] = src[i];
      if (src[i - 1] && src[i + 1] && src[i - S] && src[i + S]) continue;
      const x = i % S;
      const y = (i / S) | 0;
      for (let k = 0; k < outlineDisc.length; k += 2) {
        const nx = x + outlineDisc[k];
        const ny = y + outlineDisc[k + 1];
        if (nx >= 2 && ny >= 2 && nx <= S - 3 && ny <= S - 3) {
          const j = ny * S + nx;
          if (!src[j]) dst[j] = 1;
        }
      }
    }
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(dst, x0 + i, y0 - 1, 1);
      dot(dst, x0 + i, y0 + 1, 1);
      dot(dst, x0 - 1, y0 + i, 1);
      dot(dst, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(dst, x0 + i, y0, 2);
      dot(dst, x0, y0 + i, 2);
    }
    if (r >= 4) {
      dot(dst, x0 - 1, y0 - 1, 2);
      dot(dst, x0 + 1, y0 - 1, 2);
    }
  }

  // Distinct wood plank shading with woodcut lines & Bayer curvature
  function woodColor(x, y, lit, plankY) {
    if (plankY) return 1;
    let c = clamp(lit, 0, 1);
    // Subtle organic wood grain streaks
    const wave = Math.sin(x * 0.14 + Math.sin(y * 0.45) * 1.4);
    if (wave > 0.72 && (y % 5) === 0) c -= 0.25;
    if (c > 0.84) return 2;
    if (c < 0.2) return bayer(x, y) < c * 0.6 ? 2 : 1;
    return bayer(x, y) < c ? 2 : 1;
  }

  // Rich metallic iron strap shading (darker tonal contrast vs wood planks)
  function ironColor(x, y, lit) {
    const c = clamp(lit, 0, 1);
    if (c > 0.9) return 2;
    // Crisp cross-hatching texture for hammered iron bands
    if (c > 0.35 && ((x + y) & 3) === 0 && ((x - y) & 3) !== 0) return 2;
    return bayer(x, y) < c * 0.68 ? 2 : 1;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    // Two playful chest rattle hops per 48-frame loop
    let lift = 0;
    let shake = 0;
    let glow = 0;
    if (f >= 4 && f < 16) {
      const t = (f - 4) / 12;
      lift = Math.sin(t * Math.PI) * 9.5;
      shake = Math.sin(t * Math.PI * 4) * 1.8;
      glow = Math.sin(t * Math.PI);
    } else if (f >= 26 && f < 38) {
      const t = (f - 26) / 12;
      lift = Math.sin(t * Math.PI) * 6.5;
      shake = -Math.sin(t * Math.PI * 3) * 1.3;
      glow = Math.sin(t * Math.PI) * 0.85;
    }

    const sx = Math.round(shake);
    const lidY = Math.round(lift);
    const bodySquash = lift > 4 ? 1 : 0;

    layer.fill(0);

    // Lower chest box (x: 24..132, y: 78..134)
    const bx0 = 25 + sx;
    const bx1 = 131 + sx;
    const by0 = 78 + bodySquash;
    const by1 = 133;

    // Draw subtle light rays shooting upward from open seam when lid lifts
    if (glow > 0.15) {
      const rayLen = 14 + glow * 26;
      for (let angDeg = -62; angDeg <= 62; angDeg += 24) {
        const a = ((angDeg - 90) * Math.PI) / 180;
        const ox = 78 + sx + Math.cos(a) * 12;
        const oy = 76;
        for (let r = 0; r < rayLen; r++) {
          const w = 1.5 + (r / rayLen) * 3.5;
          const px = ox + Math.cos(a) * r;
          const py = oy + Math.sin(a) * r;
          for (let k = -Math.ceil(w); k <= Math.ceil(w); k++) {
            const rx = px - Math.sin(a) * k;
            const ry = py + Math.cos(a) * k;
            if (Math.abs(k) < w - 1) dot(layer, rx, ry, 2);
            else dot(layer, rx, ry, 1);
          }
        }
      }
    }

    // Lower wooden chest body
    for (let y = by0; y <= by1; y++) {
      const v = (y - by0) / (by1 - by0);
      const sideInset = Math.floor(v * 3.5);
      for (let x = bx0 + sideInset; x <= bx1 - sideInset; x++) {
        const u = (x - bx0) / (bx1 - bx0);
        const onSideWall = x < bx0 + 13 || x > bx1 - 13;
        const isStrap = (x >= bx0 + 15 && x <= bx0 + 29) || (x >= bx1 - 29 && x <= bx1 - 15);
        const isBotBand = y >= by1 - 8;
        const isTopLip = y <= by0 + 4;
        const plankLine = y === by0 + 20 || y === by0 + 37;

        let col = 1;
        if (isStrap || isBotBand || onSideWall) {
          let lit = 0.62 - u * 0.22 - v * 0.18;
          if (x === bx0 + 17 || x === bx1 - 27) lit = 0.94; // bright metallic bevel
          if (x === bx0 + 15 || x === bx0 + 29 || x === bx1 - 29 || x === bx1 - 15) lit = 0.08;
          if (isBotBand && y === by1 - 8) lit = 0.08;
          if (isBotBand && y === by1 - 6) lit = 0.86;
          if (isBotBand && y === by1 - 4) lit = 0.42;
          if (onSideWall) lit = x < bx0 + 13 ? 0.48 - v * 0.14 : 0.28 - v * 0.12;
          col = ironColor(x, y, lit);
        } else if (isTopLip) {
          col = bayer(x, y) < 0.12 ? 2 : 1; // dark rim shadow tucked right below lid
        } else {
          // Warm horizontal wood planks with clear left-to-right & top-to-bottom shading
          const lit = 0.86 - u * 0.34 - v * 0.28 + (x < bx0 + 38 ? 0.08 : 0);
          col = woodColor(x, y, lit, plankLine);
        }
        dot(layer, x, y, col);
      }
    }

    // Bright glowing gap between lid and lower chest when lifted!
    if (lidY > 0) {
      for (let y = by0 - lidY + 2; y <= by0 + 2; y++) {
        for (let x = bx0 + 5; x <= bx1 - 5; x++) {
          const dCenter = Math.abs(x - (78 + sx)) / 50;
          const bright = clamp(1.15 - dCenter * 0.65, 0, 1);
          dot(layer, x, y, bayer(x, y) < bright ? 2 : 1);
        }
      }
    }

    // Curved barrel domed lid (shifts up by lidY!)
    const lx0 = 21 + sx;
    const lx1 = 135 + sx;
    const lyBot = 79 - lidY;
    const lyTop = 30 - lidY;
    for (let y = lyTop; y <= lyBot; y++) {
      const v = (y - lyTop) / (lyBot - lyTop); // 0 top crest, 1 seam rim
      // Slight rounded barrel bulge tapering at top
      const arch = Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, 1 - v * 1.15), 2.1)), 0.52);
      const halfW = 24 + 34 * arch;
      const midX = 78 + sx;
      const xl = Math.max(lx0, Math.round(midX - halfW));
      const xr = Math.min(lx1, Math.round(midX + halfW));

      for (let x = xl; x <= xr; x++) {
        const u = (x - midX) / 57; // -1..1
        const onSideTrim = x < xl + 11 || x > xr - 11;
        const isBand = (x >= midX - 42 && x <= midX - 27) || (x >= midX + 27 && x <= midX + 42);
        const isBottomRim = y >= lyBot - 5;
        const plankLine = y === lyTop + 13 || y === lyTop + 28;

        let col = 1;
        if (isBand || isBottomRim || onSideTrim) {
          // Dome cylindrical specular highlight around v=0.22..0.38
          let lit = 0.68 - Math.abs(v - 0.28) * 1.05 - u * 0.18;
          if (v > 0.18 && v < 0.34 && u < 0.45) lit = 0.94;
          if (isBottomRim) {
            lit = y === lyBot - 4 ? 0.88 : y === lyBot ? 0.05 : 0.25;
          }
          if (x === Math.round(midX - 42) || x === Math.round(midX - 27) || x === Math.round(midX + 27) || x === Math.round(midX + 42)) {
            lit = 0.08;
          }
          if (onSideTrim && x > xr - 11) lit *= 0.52;
          col = ironColor(x, y, lit);
        } else {
          // Sunlit curved wood lid planks!
          const curveLit = Math.sin((1 - v) * Math.PI * 0.78);
          const lit = 0.38 + curveLit * 0.58 - u * 0.2;
          col = woodColor(x, y, lit, plankLine);
        }
        dot(layer, x, y, col);
      }
    }

    // Iron rivets across lid straps and lower box straps
    for (const rx of [bx0 + 22, bx1 - 22]) {
      rivet(layer, rx, lyTop + 11);
      rivet(layer, rx, lyTop + 26);
      rivet(layer, rx, lyBot - 9);
      rivet(layer, rx, by0 + 17);
      rivet(layer, rx, by0 + 36);
      rivet(layer, rx, by1 - 12);
    }

    // Ornate central padlock plate with crisp keyhole
    const px = 78 + sx;
    const py = 79 - Math.round(lidY * 0.35);
    for (let y = py - 11; y <= py + 14; y++) {
      for (let x = px - 12; x <= px + 12; x++) {
        const edge = x === px - 12 || x === px + 12 || y === py - 11 || y === py + 14;
        const corner =
          (Math.abs(x - px) === 12 && (y === py - 11 || y === py + 14));
        if (corner) continue;
        if (edge) {
          dot(layer, x, y, 1);
        } else {
          // Bright metallic brass-look lockplate with dark inner bevel
          const dRim = Math.min(12 - Math.abs(x - px), y - (py - 11), (py + 14) - y);
          let col = 2;
          if (dRim === 1 && (x > px || y > py + 5)) col = 1;
          else if (x > px + 4 && y > py + 2 && bayer(x, y) < 0.4) col = 1;
          dot(layer, x, y, col);
        }
      }
    }
    // Keyhole slot
    for (let y = py - 4; y <= py + 8; y++) {
      for (let x = px - 4; x <= px + 4; x++) {
        if (y <= py + 1 && Math.hypot(x - px, y - (py - 1)) <= 3.6) dot(layer, x, y, 1);
        else if (y > py && Math.abs(x - px) <= 1.6 + (y - py) * 0.18) dot(layer, x, y, 1);
      }
    }

    // Golden-light sparkle stars floating out when open
    if (glow > 0.3) {
      drawSparkle(layer, 50 + sx, 46 - lidY, Math.round(6 * glow));
      drawSparkle(layer, 108 + sx, 54 - lidY, Math.round(7 * glow));
      drawSparkle(layer, 78 + sx, 22 - Math.round(lidY * 0.7), Math.round(5.5 * glow));
    }

    buf.fill(0);
    stampOutline(layer, buf, 2.7);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wooden_chest_mono;
},
function(){
const tool_iron_pickaxe_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(dst, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) dst[yi * S + xi] = c;
  }

  function makeDisc(r) {
    const o = [];
    const ri = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        if (ox * ox + oy * oy <= rr) o.push(ox, oy);
      }
    }
    return o;
  }

  const outlineDisc = makeDisc(2.7);

  function stampOutline(src, dst) {
    for (let i = 0; i < N; i++) {
      if (!src[i]) continue;
      dst[i] = src[i];
      if (src[i - 1] && src[i + 1] && src[i - S] && src[i + S]) continue;
      const x = i % S;
      const y = (i / S) | 0;
      for (let k = 0; k < outlineDisc.length; k += 2) {
        const nx = x + outlineDisc[k];
        const ny = y + outlineDisc[k + 1];
        if (nx >= 2 && ny >= 2 && nx <= S - 3 && ny <= S - 3) {
          const j = ny * S + nx;
          if (!src[j]) dst[j] = 1;
        }
      }
    }
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(dst, x0 + i, y0 - 1, 1);
      dot(dst, x0 + i, y0 + 1, 1);
      dot(dst, x0 - 1, y0 + i, 1);
      dot(dst, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(dst, x0 + i, y0, 2);
      dot(dst, x0, y0 + i, 2);
    }
    if (r >= 4) {
      dot(dst, x0 - 1, y0 - 1, 2);
      dot(dst, x0 + 1, y0 - 1, 2);
      dot(dst, x0 - 1, y0 + 1, 2);
      dot(dst, x0 + 1, y0 + 1, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    // Smooth winding back and striking down swing arc
    const t = f / 36;
    let tilt = 0;
    if (t < 0.35) tilt = -0.14 * Math.sin((t / 0.35) * Math.PI * 0.5);
    else if (t < 0.58) tilt = -0.14 + 0.30 * Math.sin(((t - 0.35) / 0.23) * Math.PI * 0.5);
    else tilt = 0.16 * (1 - Math.sin(((t - 0.58) / 0.42) * Math.PI * 0.5));

    // Pivot near handle base so swing feels forceful and stays centered inside margins
    const pivX = 48;
    const pivY = 114;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);

    // Base unrotated tool axis: handle runs at -45 deg from (48,114) up-right to (101,61)
    const gleamU = -65 + ((f + 8) % 36) * 4.2;

    layer.fill(0);

    for (let y = 6; y < S - 6; y++) {
      for (let x = 6; x < S - 6; x++) {
        // Inverse-rotate canvas pixel back into tool local frame
        const dx = x - pivX;
        const dy = y - pivY;
        const rx = dx * ct + dy * st + pivX;
        const ry = -dx * st + dy * ct + pivY;

        // Handle-aligned coords: hx runs from 0 (handle butt at 34,128) to 112 (top cap past head)
        const ax = rx - 35;
        const ay = ry - 127;
        const hx = ax * 0.7071 - ay * 0.7071;
        const hy = ax * 0.7071 + ay * 0.7071; // +hy goes down-right perpendicular to handle

        let col = 0;

        // 1. Sturdy wooden shaft (hx: 0..104)
        if (hx >= 0 && hx <= 104) {
          const halfW = hx < 8 ? 7.6 - (8 - hx) * 0.22 : hx > 94 ? 6.6 : 6.4 - (hx / 104) * 0.7;
          if (Math.abs(hy) <= halfW) {
            const vn = hy / halfW;
            let lit = 0.62 - vn * 0.42;
            // Leather-wrapped bottom grip bands
            if (hx < 26) {
              lit = 0.36 - vn * 0.28;
              if ((Math.floor(hx / 4.2) & 1) === 0 && Math.abs(hx % 4.2 - 2.1) > 1.5) lit = 0.08;
            } else {
              // Subtle engraved wood grain lines along shaft length
              if (Math.abs(Math.sin(hy * 1.15 + hx * 0.06)) > 0.86 && vn > -0.35) lit -= 0.34;
              if (vn < -0.5) lit = 0.84;
            }
            if (vn > 0.62) lit = 0.14;
            col = bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1;
          }
        }

        // 2. Curved double-pointed forged steel pickaxe head centered around hx=85, hy=0
        // Parabolic curve: bends backward (-hx) sharply toward tips (|hy| -> 58)
        const archU = Math.abs(hy);
        if (archU <= 59) {
          const curveCenter = 86 - (archU * archU) * 0.0112;
          // Broad socket at center, tapering smoothly into sharp chisels
          const halfThick = archU < 12 ? 9.8 : Math.max(0.9, 9.6 * Math.pow(1 - (archU - 10) / 51, 0.82));
          const offset = hx - curveCenter;
          if (Math.abs(offset) <= halfThick) {
            const bn = offset / (halfThick || 1); // +1 outer/upper ridge, -1 inner/lower edge
            let lit = 0.62 + bn * 0.32;
            // Crisp hammered central bevel ridge separating bright upper facet from shaded lower facet
            if (archU > 11) {
              if (bn > 0.08) {
                lit = 0.9 - (archU / 59) * 0.22;
                if (bn > 0.68) lit = 0.98;
              } else if (bn < -0.08) {
                // Dark hatched underside steel bevel
                lit = 0.32 - (archU / 59) * 0.14;
              } else {
                lit = 0.1; // razor center ridge line
              }
            } else {
              // Central iron socket collar band
              if (Math.abs(archU) < 9.5) {
                lit = 0.62 + bn * 0.34;
                if (bn > 0.38 && bn < 0.78) lit = 0.95;
                if (Math.abs(archU - 8.5) < 1.2) lit = 0.1;
              }
            }
            // Sweeping glossy glint along pickaxe head
            if (Math.abs(hy - gleamU) < 7 && bn > -0.25) lit = 1.0;

            if (lit > 0.88) col = 2;
            else if (lit > 0.36) col = bayer(x, y) < lit ? 2 : 1;
            else if (lit > 0.14) col = (((x - y) & 3) === 0 || bayer(x, y) < lit * 0.7) ? 2 : 1;
            else col = 1;
          }
        }

        // Socket top peg cap peeking out
        if (hx > 92 && hx <= 102 && Math.abs(hy) < 5.5) {
          col = hy < -1 ? 2 : bayer(x, y) < 0.4 ? 2 : 1;
        }

        if (col) layer[y * S + x] = col;
      }
    }

    // Impact sparkle flash off lower-right steel tip right at peak swing
    if (f >= 18 && f <= 27) {
      const p = Math.sin(((f - 18) / 9) * Math.PI);
      drawSparkle(layer, 128, 102, Math.round(9 * p));
    } else if (f >= 2 && f <= 10) {
      const p = Math.sin(((f - 2) / 8) * Math.PI);
      drawSparkle(layer, 41, 48, Math.round(6 * p));
    }

    buf.fill(0);
    stampOutline(layer, buf, 2.7);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_iron_pickaxe_mono;
},
function(){
const tool_wood_torch_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(dst, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) dst[yi * S + xi] = c;
  }

  function makeDisc(r) {
    const o = [];
    const ri = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        if (ox * ox + oy * oy <= rr) o.push(ox, oy);
      }
    }
    return o;
  }

  const outlineDisc = makeDisc(2.5);

  function stampOutline(src, dst) {
    for (let i = 0; i < N; i++) {
      if (!src[i]) continue;
      dst[i] = src[i];
      if (src[i - 1] && src[i + 1] && src[i - S] && src[i + S]) continue;
      const x = i % S;
      const y = (i / S) | 0;
      for (let k = 0; k < outlineDisc.length; k += 2) {
        const nx = x + outlineDisc[k];
        const ny = y + outlineDisc[k + 1];
        if (nx >= 2 && ny >= 2 && nx <= S - 3 && ny <= S - 3) {
          const j = ny * S + nx;
          if (!src[j]) dst[j] = 1;
        }
      }
    }
  }

  function ember(dst, cx, cy, r) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (r >= 2) {
      for (let oy = -r - 1; oy <= r + 1; oy++) {
        for (let ox = -r - 1; ox <= r + 1; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= r - 0.3) dot(dst, x0 + ox, y0 + oy, 2);
          else if (d <= r + 1.1) dot(dst, x0 + ox, y0 + oy, 1);
        }
      }
    } else {
      dot(dst, x0, y0, 1);
      dot(dst, x0, y0 - 1, 1);
      dot(dst, x0 + 1, y0, 1);
      dot(dst, x0 - 1, y0, 1);
      dot(dst, x0, y0 + 1, 1);
      dot(dst, x0, y0, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ang = (f / 36) * Math.PI * 2;
    layer.fill(0);

    // 1. Stout slightly tilted wooden shaft (bottom: 70,139 -> collar: 79,79)
    for (let y = 78; y <= 140; y++) {
      const v = (y - 78) / 62; // 0 top, 1 base
      const cx = 79 - v * 9;
      const halfW = 14.5 - v * 5.2;
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const u = (x - cx) / halfW; // -1 left, +1 right
        let lit = 0.62 - u * 0.44 - v * 0.14;
        // Wood bark vertical engraving grooves
        if (Math.abs(Math.sin(u * 4.2 + v * 0.7)) > 0.88 && u > -0.4) lit -= 0.32;
        if (u < -0.52) lit = 0.9;
        if (u > 0.66) lit = 0.1;
        // Bottom cap dark rounded edge
        if (y > 136) lit = u < 0 ? 0.4 : 0.1;
        dot(layer, x, y, bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1);
      }
    }

    // 2. Wrapped cloth bandage collar (y: 59..86)
    for (let y = 59; y <= 88; y++) {
      const v = (y - 59) / 29;
      const cx = 80 - v * 1.5;
      // Gently flared cloth wraps near top sconce
      const bulge = v < 0.35 ? 19.5 : v < 0.68 ? 17.5 : 15.8;
      const halfW = bulge + Math.sin(v * Math.PI * 5) * 1.4;
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const u = (x - cx) / halfW;
        // Diagonal overlapping cloth bandage creases
        const diag = (x * 0.25 + y * 0.85) % 9.5;
        let lit = 0.56 - u * 0.34;
        if (diag < 1.35) lit = 0.08;
        else if (diag < 3.0) lit += 0.26;
        // Extra charred darkening right near flame base
        if (v < 0.22) lit *= 0.62;
        // Crossed wrap crease near top
        if (Math.abs(x - cx + (y - 72) * 1.1) < 1.3 && v < 0.6) lit = 0.08;
        const col = lit > 0.84 ? 2 : lit < 0.18 ? 1 : bayer(x, y) < lit ? 2 : 1;
        dot(layer, x, y, col);
      }
    }

    // 3. Roaring layered multi-tongue flame (y: 16..67)
    const flick1 = Math.sin(ang * 2);
    const flick2 = Math.cos(ang * 3 + 0.8);
    for (let y = 14; y <= 67; y++) {
      const v = (67 - y) / 53; // 0 bottom bowl, 1 tip
      // Sway curves right-to-left like roaring fire in draft
      const sway = v * v * (flick1 * 8.5 + 3.5) + Math.sin(v * 5.2 - ang * 2) * 3.8 * v;
      const cx = 81 + sway;
      // Plump base tapering smoothly into sharper animated licking tongues
      const baseEnv = Math.pow(Math.max(0, 1 - v), 1.05) * Math.sin(Math.pow(clamp(v, 0.01, 1), 0.4) * Math.PI);
      let halfW = baseEnv * 33;
      if (v > 0.28 && v < 0.84) {
        halfW += Math.sin(v * 12 - ang * 3) * 2.6 + 1.2;
      }
      if (halfW < 0.9) continue;

      for (let x = Math.floor(cx - halfW - 10); x <= Math.ceil(cx + halfW + 10); x++) {
        const dx = x - cx;
        let inOuter = Math.abs(dx) <= halfW;
        // Sharper tapered left flame lick
        const lx = 66 + flick2 * 3 - Math.pow(clamp(v - 0.15, 0, 1), 1.2) * 14;
        const lW = clamp(1 - Math.abs(v - 0.45) * 3.8, 0, 1) * 6.0;
        if (lW > 0 && Math.abs(x - lx) <= lW) inOuter = true;
        // Sharper tapered right flame lick
        const rx = 95 - flick1 * 3.5 + Math.pow(clamp(v - 0.2, 0, 1), 1.2) * 15;
        const rW = clamp(1 - Math.abs(v - 0.52) * 3.6, 0, 1) * 6.0;
        if (rW > 0 && Math.abs(x - rx) <= rW) inOuter = true;

        if (!inOuter) continue;

        // Layer intensity: dark ink/stippled outer tongue -> bright white inner roaring core!
        const normD = Math.abs(dx) / (halfW + 0.01);
        const coreD = Math.hypot(dx / (halfW * 0.68 + 0.01), (v - 0.26) / 0.46);
        let col = 1;
        if (coreD < 0.76 + flick2 * 0.08) {
          col = 2; // blazing pure-white core
        } else if (normD < 0.72 && v < 0.76) {
          // Energetic bright mid-flame with stippled texture
          const heat = clamp(1.05 - normD * 0.9 - v * 0.35, 0, 1);
          col = bayer(x, y) < heat ? 2 : 1;
        } else {
          // Outer dark woodcut flame contour with crisp occasional sparks/streaks
          col = bayer(x, y) < 0.24 - normD * 0.14 ? 2 : 1;
        }
        dot(layer, x, y, col);
      }
    }

    // 4. Floating embers & sparks spiraling upward
    const sparks = [
      { x0: 66, y0: 44, phase: 0, rad: 2 },
      { x0: 96, y0: 40, phase: 9, rad: 2 },
      { x0: 82, y0: 32, phase: 18, rad: 1 },
      { x0: 71, y0: 38, phase: 27, rad: 1 },
      { x0: 92, y0: 48, phase: 14, rad: 1 }
    ];
    for (const sp of sparks) {
      const life = ((f + sp.phase) % 28) / 28;
      if (life > 0.85) continue;
      const sy = sp.y0 - life * 28;
      if (sy < 8) continue;
      const sx = sp.x0 + Math.sin(life * Math.PI * 2 + sp.phase) * 5.5;
      ember(layer, sx, sy, life < 0.5 ? sp.rad : 1);
    }

    buf.fill(0);
    stampOutline(layer, buf, 2.5);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wood_torch_mono;
},
function(){
const tool_camp_lantern_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(dst, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) dst[yi * S + xi] = c;
  }

  function thickLine(dst, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const ri = Math.ceil(r);
    const rr = r * r + 0.2;
    for (let i = 0; i <= steps; i++) {
      const px = x0 + ((x1 - x0) * i) / steps;
      const py = y0 + ((y1 - y0) * i) / steps;
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          if (ox * ox + oy * oy <= rr) dot(dst, px + ox, py + oy, c);
        }
      }
    }
  }

  function makeDisc(r) {
    const o = [];
    const ri = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        if (ox * ox + oy * oy <= rr) o.push(ox, oy);
      }
    }
    return o;
  }

  const outlineDisc = makeDisc(2.5);

  function stampOutline(src, dst) {
    for (let i = 0; i < N; i++) {
      if (!src[i]) continue;
      dst[i] = src[i];
      if (src[i - 1] && src[i + 1] && src[i - S] && src[i + S]) continue;
      const x = i % S;
      const y = (i / S) | 0;
      for (let k = 0; k < outlineDisc.length; k += 2) {
        const nx = x + outlineDisc[k];
        const ny = y + outlineDisc[k + 1];
        if (nx >= 2 && ny >= 2 && nx <= S - 3 && ny <= S - 3) {
          const j = ny * S + nx;
          if (!src[j]) dst[j] = 1;
        }
      }
    }
  }

  // Painted metal casing shading (darker engraving tone contrasting sharply against bright glass globe)
  function metalTone(x, y, lit) {
    const c = clamp(lit, 0, 1);
    if (c > 0.88) return 2;
    if (c < 0.16) return 1;
    // Fine horizontal engraved metal sheen
    const band = (y & 3) === 0 ? -0.1 : 0;
    return bayer(x, y) < c * 0.72 + band ? 2 : 1;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = (f / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ang * 2);
    const flicker = Math.sin(ang * 4) * 1.4;
    const bailSwing = Math.sin(ang) * 4.5;

    layer.fill(0);
    const cx = 78;

    // 1. Arched wire bail handle gently swaying from shoulder hinges (42,56) and (114,56)
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = Math.PI - t * Math.PI;
      const sway = Math.sin(a) * bailSwing;
      const hx = cx + Math.cos(a) * 38 + sway;
      const hy = 56 - Math.sin(a) * 39;
      thickLine(layer, hx, hy, hx, hy, 2.2, Math.sin(a) > 0.35 && Math.cos(a) < 0.45 ? 2 : 1);
    }
    // Wire inner highlight on left shoulder
    for (let i = 4; i < 20; i++) {
      const a = Math.PI - (i / steps) * Math.PI;
      const hx = cx + Math.cos(a) * 37.5 + Math.sin(a) * bailSwing;
      const hy = 55.5 - Math.sin(a) * 39;
      dot(layer, hx, hy, 2);
    }

    // 2. Top vent ring & stepped domed metal hood (y: 31..65)
    for (let y = 26; y <= 65; y++) {
      let halfW = 0;
      let isSeam = false;
      if (y < 33) {
        // Small cap finial ring
        halfW = 7.5 - Math.abs(y - 29.5) * 0.6;
      } else if (y < 41) {
        // Upper vent chimney cylinder
        halfW = 19;
        isSeam = y === 33 || y === 40;
      } else if (y < 57) {
        // Flared red lantern dome
        const t = (y - 41) / 16;
        halfW = 20 + Math.sin(t * Math.PI * 0.5) * 19;
        isSeam = y === 51;
      } else {
        // Wide flanged hood eaves overhanging glass globe
        const t = (y - 57) / 8;
        halfW = 42 - Math.abs(t - 0.35) * 4;
        isSeam = y === 57 || y === 62;
      }
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const u = (x - cx) / (halfW || 1);
        let lit = 0.52 - u * 0.42;
        if (u > -0.68 && u < -0.25) lit = 0.92;
        if (u > 0.62) lit = 0.1;
        if (isSeam) lit = y === 57 ? 0.9 : 0.08;
        // Vent holes on upper chimney
        if (y >= 35 && y <= 38 && (Math.abs(x - cx) === 6 || Math.abs(x - cx) === 13)) lit = 0.05;
        dot(layer, x, y, metalTone(x, y, lit));
      }
    }

    // 3. Clear glass globe housing glowing warm flame (y: 65..109)
    for (let y = 65; y <= 109; y++) {
      const v = (y - 65) / 44; // 0 top, 1 bottom
      const bulge = Math.sin(v * Math.PI);
      const halfW = 24 + bulge * 10.5;
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const dx = x - cx;
        const u = dx / halfW;
        // Radiant distance to animated oil flame center (78, 91)
        const fd = Math.hypot(dx - flicker * 0.4, (y - 91) * 1.1);
        const haloR = 23 + pulse * 8;
        let col = 2; // crisp white bright interior glass

        if (Math.abs(u) > 0.8) {
          // Subtle glass wall thickness curvature shading along outer rims
          col = bayer(x, y) < 0.72 ? 2 : 1;
        } else if (fd > haloR) {
          // Outer soft stippled night-glass vignette contrasting with bright flame glow
          const dim = clamp((fd - haloR) / 22, 0, 1);
          if (bayer(x, y) < dim * 0.36) col = 1;
        }

        // Crisp vertical glass sheen reflections on left side
        if (u > -0.7 && u < -0.52 && v > 0.16 && v < 0.72) col = 2;

        // Inner twinkling warmth dot matrix around flame core
        if (fd > 12 && fd < haloR && ((x + y) & 7) === 0 && pulse > 0.45) col = 2;

        dot(layer, x, y, col);
      }
    }

    // Side structural air tubes curving from hood down to base reservoir
    for (const dir of [-1, 1]) {
      for (let y = 55; y <= 116; y++) {
        const v = (y - 55) / 61;
        const curve = Math.sin(v * Math.PI) * 12;
        const tx = cx + dir * (31 + curve);
        for (let ox = -4.5; ox <= 4.5; ox++) {
          const u = ox / 4.5;
          let lit = dir < 0 ? 0.66 - u * 0.45 : 0.36 - u * 0.38;
          if (dir < 0 && u < -0.25) lit = 0.92;
          if (dir > 0 && u > 0.25) lit = 0.1;
          dot(layer, tx + ox, y, metalTone(Math.round(tx + ox), y, lit));
        }
      }
    }

    // Glowing lantern burner wick base & animated bright flame
    for (let y = 100; y <= 109; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        const u = (x - cx) / 9;
        dot(layer, x, y, metalTone(x, y, 0.48 - u * 0.35));
      }
    }
    for (let y = 76; y <= 101; y++) {
      const v = (101 - y) / 25;
      const sway = v * v * flicker * 1.9;
      const halfW = Math.pow(Math.max(0, 1 - v), 0.72) * Math.sin(Math.pow(clamp(v, 0.01, 1), 0.4) * Math.PI) * (11.5 + pulse * 2.5);
      for (let x = Math.floor(cx + sway - halfW); x <= Math.ceil(cx + sway + halfW); x++) {
        const dn = Math.abs(x - (cx + sway)) / (halfW + 0.01);
        if (dn > 0.78) dot(layer, x, y, 1); // crisp flame ink edge against white glass
        else dot(layer, x, y, 2);
      }
    }
    // Delicate inner flame core ring line for crisp 1-bit warmth
    for (let y = 89; y <= 98; y++) {
      const v = (98 - y) / 9;
      const w = Math.sin(v * Math.PI) * 3.5;
      dot(layer, cx + flicker * 0.5 - w, y, 1);
      dot(layer, cx + flicker * 0.5 + w, y, 1);
    }

    // Protective wire guard cage across glass globe
    thickLine(layer, cx - 32, 87, cx + 32, 87, 1.35, 1);
    thickLine(layer, cx - 15, 65, cx - 16, 108, 1.35, 1);
    thickLine(layer, cx + 15, 65, cx + 16, 108, 1.35, 1);

    // 4. Stepped sturdy metal fuel reservoir base (y: 109..136)
    for (let y = 109; y <= 136; y++) {
      let halfW = 35;
      let isLip = false;
      if (y < 114) {
        halfW = 34 + (y - 109) * 1.1;
        isLip = y === 110;
      } else if (y < 126) {
        const v = (y - 114) / 12;
        halfW = 39.5 + Math.sin(v * Math.PI * 0.65) * 4.5;
      } else if (y < 131) {
        halfW = 45;
        isLip = y === 127;
      } else {
        halfW = 42;
        isLip = y === 131;
      }
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const u = (x - cx) / halfW;
        let lit = 0.52 - u * 0.42;
        if (u > -0.68 && u < -0.28) lit = 0.92;
        if (u > 0.62) lit = 0.08;
        if (isLip) lit = 0.92;
        if (y === 126 || y === 135) lit = 0.08;
        dot(layer, x, y, metalTone(x, y, lit));
      }
    }

    // Small protruding oil filler knob on upper-right base
    thickLine(layer, cx + 27, 114, cx + 31, 112, 3.2, 2);
    thickLine(layer, cx + 27, 114, cx + 31, 112, 1.4, 1);

    // Subtle pulsing radiance dashes outside glass globe
    const rLen = Math.round(3 + pulse * 5);
    const rays = [
      [cx - 46, 86, -1, 0],
      [cx + 46, 86, 1, 0],
      [cx - 43, 72, -0.85, -0.5],
      [cx + 43, 72, 0.85, -0.5],
      [cx - 43, 100, -0.85, 0.5],
      [cx + 43, 100, 0.85, 0.5]
    ];
    for (const [rx, ry, dx, dy] of rays) {
      if (pulse > 0.35) {
        thickLine(layer, rx, ry, rx + dx * rLen, ry + dy * rLen, 1.2, 2);
      }
    }

    buf.fill(0);
    stampOutline(layer, buf, 2.5);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_camp_lantern_mono;
},
function(){
const tool_coin_pouch_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(dst, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) dst[yi * S + xi] = c;
  }

  function thickLine(dst, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const ri = Math.ceil(r);
    const rr = r * r + 0.2;
    for (let i = 0; i <= steps; i++) {
      const px = x0 + ((x1 - x0) * i) / steps;
      const py = y0 + ((y1 - y0) * i) / steps;
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          if (ox * ox + oy * oy <= rr) dot(dst, px + ox, py + oy, c);
        }
      }
    }
  }

  function makeDisc(r) {
    const o = [];
    const ri = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        if (ox * ox + oy * oy <= rr) o.push(ox, oy);
      }
    }
    return o;
  }

  const outlineDisc = makeDisc(2.6);

  function stampOutline(src, dst) {
    for (let i = 0; i < N; i++) {
      if (!src[i]) continue;
      dst[i] = src[i];
      if (src[i - 1] && src[i + 1] && src[i - S] && src[i + S]) continue;
      const x = i % S;
      const y = (i / S) | 0;
      for (let k = 0; k < outlineDisc.length; k += 2) {
        const nx = x + outlineDisc[k];
        const ny = y + outlineDisc[k + 1];
        if (nx >= 2 && ny >= 2 && nx <= S - 3 && ny <= S - 3) {
          const j = ny * S + nx;
          if (!src[j]) dst[j] = 1;
        }
      }
    }
  }

  // Gleaming engraved gold coin (bright crisp white face, dark rim, milled inner edge)
  function drawCoin(dst, cx, cy, rx, ry, thickness, glintShift) {
    // Coin extruded rim/thickness edge
    for (let t = thickness; t >= 1; t--) {
      for (let y = Math.floor(cy - ry + t); y <= Math.ceil(cy + ry + t); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx;
          const v = (y - (cy + t)) / ry;
          if (u * u + v * v <= 1) {
            const ridge = (x & 1) === 0 ? 1 : 2;
            dot(dst, x, y, v > 0.15 ? (u < -0.2 ? ridge : 1) : 1);
          }
        }
      }
    }
    // Main coin face
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = Math.sqrt(u * u + v * v);
        if (d > 1) continue;
        let col = 2; // bright shiny face
        if (d > 0.78) col = 1; // crisp thick dark coin rim
        else if (d > 0.64 && d < 0.72) col = 1; // clean inner milled ring
        else if (u > 0.35 && v > 0.15 && bayer(x, y) < 0.38) col = 1;
        // Diagonal glossy glint band
        const g = (x - cx) + (y - cy) * 0.75 - glintShift;
        if (g > -2 && g < 2.2) col = 2;
        dot(dst, x, y, col);
      }
    }
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(dst, x0 + i, y0 - 1, 1);
      dot(dst, x0 + i, y0 + 1, 1);
      dot(dst, x0 - 1, y0 + i, 1);
      dot(dst, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(dst, x0 + i, y0, 2);
      dot(dst, x0, y0 + i, 2);
    }
    if (r >= 4) {
      dot(dst, x0 - 1, y0 - 1, 2);
      dot(dst, x0 + 1, y0 - 1, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    // Playful pouch bounce hop once per cycle
    let hop = 0;
    let sq = 0; // squash + widen on landing
    if (f >= 6 && f < 20) {
      const t = (f - 6) / 14;
      hop = Math.sin(t * Math.PI) * 8;
      sq = -Math.sin(t * Math.PI) * 0.04;
    } else if (f >= 20 && f < 26) {
      const t = (f - 20) / 6;
      sq = Math.sin(t * Math.PI) * 0.07;
    }

    const coinPop = hop * 0.45;
    const bagY = Math.round(-hop);
    const bagCx = 66;
    const baseBot = 132;

    layer.fill(0);

    // 1. Brimming coins peeking out of the gathered pouch mouth (behind front lip)
    const glint = ((f % 32) / 32) * 36 - 18;
    drawCoin(layer, 56, 36 + bagY - Math.round(coinPop * 0.6), 12.5, 9.5, 3, glint);
    drawCoin(layer, 76, 35 + bagY - Math.round(coinPop * 0.9), 13.5, 10.5, 3, glint - 6);
    drawCoin(layer, 66, 29 + bagY - Math.round(coinPop * 1.1), 13.5, 10, 3.5, glint + 4);
    drawCoin(layer, 85, 42 + bagY - Math.round(coinPop * 0.4), 11, 8.5, 3, glint - 10);

    // 2. Plump gathered leather sack body with pleated folds and stitched seam
    const neckY = 53 + bagY + Math.round(sq * 25);
    const topRuffleY = 39 + bagY + Math.round(sq * 20);
    for (let y = topRuffleY; y <= baseBot; y++) {
      let halfW = 0;
      let isRuffle = false;
      if (y < neckY) {
        // Flared gathered cloth/leather mouth cuff
        const v = (neckY - y) / Math.max(1, neckY - topRuffleY);
        halfW = 24 + v * 10 + Math.sin(v * Math.PI * 1.4) * 3;
        isRuffle = true;
      } else {
        // Plump pear-shaped belly tapering smoothly at cinch neck
        const v = (y - neckY) / Math.max(1, baseBot - neckY);
        const swell = Math.sin(Math.pow(clamp(v, 0, 1), 0.72) * Math.PI);
        halfW = (24 + swell * 25.5) * (1 + sq);
        if (v > 0.88) halfW *= 1 - (v - 0.88) * 1.4;
      }
      halfW = Math.max(10, halfW);

      for (let x = Math.floor(bagCx - halfW); x <= Math.ceil(bagCx + halfW); x++) {
        const u = (x - bagCx) / halfW; // -1..1
        // Organic gathered pleats radiating downward from the drawstring cinch
        const pleat = isRuffle
          ? Math.sin(u * 10.5) * 0.16
          : Math.exp(-Math.pow((y - neckY) / 36, 2)) * Math.sin(u * 9.5) * 0.22;

        const vBody = (y - neckY) / Math.max(1, baseBot - neckY);
        let lit = 0.7 - u * 0.36 - (isRuffle ? 0.08 : vBody * 0.34) + pleat;
        // Highlight shoulder curve on upper-left belly
        if (!isRuffle && u > -0.68 && u < -0.18 && vBody > 0.14 && vBody < 0.56) {
          lit += 0.24;
        }
        // Deep crease shadow lines radiating below cinch neck
        if (!isRuffle && vBody < 0.42 && Math.abs(Math.sin(u * 9.5 + 0.5)) > 0.94 && Math.abs(u) < 0.82) {
          lit = 0.08;
        }
        if (isRuffle && Math.abs(u) < 0.75 && Math.abs(Math.sin(u * 10.5)) > 0.92) {
          lit = 0.1;
        }
        // Subtle stitched center leather seam
        if (!isRuffle && Math.abs(x - (bagCx + 3)) <= 0.8 && vBody > 0.18 && vBody < 0.88 && ((y % 6) < 3)) {
          lit = 0.06;
        }
        // Curved deep shadow near bottom rest edge
        if (!isRuffle && vBody > 0.78) lit -= (vBody - 0.78) * 1.4;

        let col = 1;
        if (lit > 0.82) col = 2;
        else if (lit < 0.18) col = 1;
        else col = bayer(x, y) < lit ? 2 : 1;
        dot(layer, x, y, col);
      }
    }

    // 3. Braided drawstring rope cinched at neck with flapping knot ends
    for (let x = bagCx - 26; x <= bagCx + 26; x++) {
      const u = (x - bagCx) / 26;
      const ry = neckY + Math.cos(u * Math.PI * 0.5) * 3.5;
      for (let oy = -3.2; oy <= 3.2; oy++) {
        const braid = (((x + oy) & 3) === 0) ? 1 : 2;
        dot(layer, x, ry + oy, oy > 1.8 ? 1 : oy < -1.8 ? 2 : braid);
      }
    }
    // Knot & curving cord tails
    const flap = Math.sin((f / 48) * Math.PI * 2) * 3.5;
    thickLine(layer, bagCx + 2, neckY + 4, bagCx - 10, neckY + 14 + flap * 0.5, 2.2, 2);
    thickLine(layer, bagCx + 2, neckY + 4, bagCx - 10, neckY + 14 + flap * 0.5, 0.9, 1);
    thickLine(layer, bagCx + 4, neckY + 4, bagCx + 15, neckY + 15 - flap * 0.5, 2.2, 2);
    thickLine(layer, bagCx + 4, neckY + 4, bagCx + 15, neckY + 15 - flap * 0.5, 0.9, 1);
    thickLine(layer, bagCx + 3, neckY + 3, bagCx + 3, neckY + 3, 3.6, 2);
    thickLine(layer, bagCx + 3, neckY + 3, bagCx + 3, neckY + 3, 1.4, 1);

    // 4. Spilled gleaming coins stacked neatly at lower-right side
    drawCoin(layer, 114, 106, 15, 11.5, 4, glint - 4);
    drawCoin(layer, 102, 121, 15.5, 10.5, 4.5, glint + 5);
    drawCoin(layer, 121, 122, 14.5, 10, 4, glint - 9);

    // Crisp sequential sparkle glints across coins
    const p1 = clamp(Math.min((f - 2) / 5, (14 - f) / 5), 0, 1);
    const p2 = clamp(Math.min((f - 18) / 5, (30 - f) / 5), 0, 1);
    const p3 = clamp(Math.min((f - 32) / 5, (44 - f) / 5), 0, 1);
    if (p1 > 0) drawSparkle(layer, 68, 22 + bagY, Math.round(7 * p1));
    if (p2 > 0) drawSparkle(layer, 124, 96, Math.round(7 * p2));
    if (p3 > 0) drawSparkle(layer, 103, 115, Math.round(6 * p3));

    buf.fill(0);
    stampOutline(layer, buf, 2.6);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_coin_pouch_mono;
},
function(){
const tool_compass_classic_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(dst, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) dst[yi * S + xi] = c;
  }

  function thickLine(dst, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const ri = Math.ceil(r);
    const rr = r * r + 0.2;
    for (let i = 0; i <= steps; i++) {
      const px = x0 + ((x1 - x0) * i) / steps;
      const py = y0 + ((y1 - y0) * i) / steps;
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          if (ox * ox + oy * oy <= rr) dot(dst, px + ox, py + oy, c);
        }
      }
    }
  }

  function makeDisc(r) {
    const o = [];
    const ri = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        if (ox * ox + oy * oy <= rr) o.push(ox, oy);
      }
    }
    return o;
  }

  const outlineDisc = makeDisc(2.5);

  function stampOutline(src, dst) {
    for (let i = 0; i < N; i++) {
      if (!src[i]) continue;
      dst[i] = src[i];
      if (src[i - 1] && src[i + 1] && src[i - S] && src[i + S]) continue;
      const x = i % S;
      const y = (i / S) | 0;
      for (let k = 0; k < outlineDisc.length; k += 2) {
        const nx = x + outlineDisc[k];
        const ny = y + outlineDisc[k + 1];
        if (nx >= 2 && ny >= 2 && nx <= S - 3 && ny <= S - 3) {
          const j = ny * S + nx;
          if (!src[j]) dst[j] = 1;
        }
      }
    }
  }

  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  const cx = 78;
  const cy = 84;
  const outerR = 54;
  const dialR = 42;

  function buildCase() {
    baseBuf.fill(0);

    // Top pocket-watch hanging loop ring
    for (let y = 12; y <= 34; y++) {
      for (let x = cx - 12; x <= cx + 12; x++) {
        const d = Math.hypot(x - cx, y - 22);
        if (d >= 6.8 && d <= 11.2) {
          dot(baseBuf, x, y, y < 22 && x < cx + 2 ? 2 : bayer(x, y) < 0.35 ? 2 : 1);
        }
      }
    }
    // Knurled winding crown post
    for (let y = 26; y <= 34; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        const u = (x - cx) / 9;
        const lit = (x & 1) === 0 ? 0.85 - Math.abs(u) * 0.5 : 0.25;
        dot(baseBuf, x, y, bayer(x, y) < lit ? 2 : 1);
      }
    }

    // Thick engraved metallic outer bezel & crisp pure-white inner dial face
    for (let y = cy - outerR; y <= cy + outerR; y++) {
      for (let x = cx - outerR; x <= cx + outerR; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > outerR) continue;
        if (d > dialR) {
          // Sculpted round brass bezel with upper-left specular highlight & underside hatch
          const nx = dx / outerR, ny = dy / outerR;
          const lit = clamp(0.6 - nx * 0.38 - ny * 0.48, 0, 1);
          let col = 1;
          if (Math.abs(d - dialR - 1.5) < 1.3) col = 1; // crisp bezel step line
          else if (Math.abs(d - outerR + 4.5) < 1.3 && ny < 0.25 && nx < 0.3) col = 2;
          else if (d > outerR - 8 && ny > 0.35) col = bayer(x, y) < 0.14 ? 2 : 1;
          else col = lit > 0.85 ? 2 : bayer(x, y) < lit * 0.78 ? 2 : 1;
          // Subtle inner recess shadow right along upper-left edge of dial ring
          if (d < dialR + 4.5 && nx + ny < -0.25) col = bayer(x, y) < 0.3 ? 2 : 1;
          dot(baseBuf, x, y, col);
        } else {
          // Clean snowy-white dial face with tiny subtle shadow crescent under top bezel
          let col = 2;
          if (d > dialR - 4.5 && dx * 0.6 + dy * 0.8 < -12) {
            col = bayer(x, y) < 0.28 ? 1 : 2;
          }
          // Subtle delicate concentric ring inside ticks
          if (Math.abs(d - 28.5) < 0.65 && ((Math.round(Math.atan2(dy, dx) * 16) & 1) === 0)) col = 1;
          dot(baseBuf, x, y, col);
        }
      }
    }

    // 16 radial degree ticks around the dial (zero text letters!)
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI * 2) / 16 - Math.PI / 2;
      const isCard = k % 4 === 0;
      const isHalf = k % 2 === 0;
      const r0 = isCard ? 31 : isHalf ? 34 : 36.5;
      const r1 = 40;
      thickLine(
        baseBuf,
        cx + Math.cos(a) * r0,
        cy + Math.sin(a) * r0,
        cx + Math.cos(a) * r1,
        cy + Math.sin(a) * r1,
        isCard ? 1.55 : isHalf ? 0.9 : 0.55,
        1
      );
    }

    // Subtle stippled 4-point compass rose etched behind the rotating needle
    for (let y = cy - 26; y <= cy + 26; y++) {
      for (let x = cx - 26; x <= cx + 26; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 26 || d < 4) continue;
        const theta = Math.atan2(dy, dx);
        const star = Math.pow(Math.abs(Math.cos(theta * 2)), 3.2);
        const target = 6 + 19 * star;
        if (d < target) {
          if (Math.abs(dx) < 0.9 || Math.abs(dy) < 0.9) dot(baseBuf, x, y, 1);
          else if (Math.abs(d - target) < 0.8) dot(baseBuf, x, y, 1);
          else if (dx * Math.sign(dy) > 0 && bayer(x, y) < 0.35) dot(baseBuf, x, y, 1);
        }
      }
    }
  }

  buildCase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = (f / 48) * Math.PI * 2;
    // Damped magnetic needle wobble smoothly hunting north
    const needleA =
      Math.sin(ang * 2) * 0.24 * (0.65 + 0.35 * Math.cos(ang)) +
      Math.sin(ang * 5) * 0.04;
    const cn = Math.cos(needleA);
    const sn = Math.sin(needleA);

    layer.set(baseBuf);

    // Helper to transform needle-local coords (u right, v down, -v is North tip)
    const pt = (u, v) => [cx + u * cn - v * sn, cy + u * sn + v * cn];

    const north = [pt(0, -33), pt(8.5, 0), pt(-8.5, 0)];
    const south = [pt(0, 33), pt(8.5, 0), pt(-8.5, 0)];

    // Rasterize crisp two-tone diamond needle
    for (let y = cy - 36; y <= cy + 36; y++) {
      for (let x = cx - 36; x <= cx + 36; x++) {
        if (inPoly(x, y, north)) {
          // Inverse local u to split bright/dark faceted sides of the North needle
          const lu = (x - cx) * cn + (y - cy) * sn;
          if (lu < 0) dot(layer, x, y, bayer(x, y) < 0.42 ? 2 : 1);
          else dot(layer, x, y, 1);
        } else if (inPoly(x, y, south)) {
          const lu = (x - cx) * cn + (y - cy) * sn;
          // Crisp pure-white South needle with subtle right bevel shadow
          dot(layer, x, y, lu > 1.5 && bayer(x, y) < 0.28 ? 1 : 2);
        }
      }
    }
    // Sharp ink edges around needle silhouette
    for (let i = 0; i < 3; i++) {
      thickLine(layer, north[i][0], north[i][1], north[(i + 1) % 3][0], north[(i + 1) % 3][1], 1.1, 1);
      thickLine(layer, south[i][0], south[i][1], south[(i + 1) % 3][0], south[(i + 1) % 3][1], 1.1, 1);
    }

    // Center brass pivot pin
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -5; ox <= 5; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= 5.2 && d > 3.2) dot(layer, cx + ox, cy + oy, 1);
        else if (d <= 3.2) dot(layer, cx + ox, cy + oy, ox + oy < 0.5 ? 2 : 1);
      }
    }

    // Sweeping crisp glass lens reflection across bezel/dial
    const sheenPos = -90 + ((f + 4) / 38) * 200;
    if (f < 38) {
      for (let y = cy - dialR + 2; y <= cy + dialR - 2; y++) {
        for (let x = cx - dialR + 2; x <= cx + dialR - 2; x++) {
          if (Math.hypot(x - cx, y - cy) >= dialR - 2) continue;
          const d = Math.abs((x - cx) + (y - cy) * 0.85 - sheenPos);
          if (d < 5.5 && layer[y * S + x] === 1 && Math.hypot(x - cx, y - cy) > 6) {
            if (d < 2.8) layer[y * S + x] = 2;
          }
        }
      }
    }

    buf.fill(0);
    stampOutline(layer, buf, 2.5);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_compass_classic_mono;
},
function(){
const ui_mail_unread_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(dst, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) dst[yi * S + xi] = c;
  }

  function distSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return ex * ex + ey * ey;
  }

  function makeDisc(r) {
    const o = [];
    const ri = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        if (ox * ox + oy * oy <= rr) o.push(ox, oy);
      }
    }
    return o;
  }

  const outlineDisc = makeDisc(2.7);

  function stampOutline(src, dst) {
    for (let i = 0; i < N; i++) {
      if (!src[i]) continue;
      dst[i] = src[i];
      if (src[i - 1] && src[i + 1] && src[i - S] && src[i + S]) continue;
      const x = i % S;
      const y = (i / S) | 0;
      for (let k = 0; k < outlineDisc.length; k += 2) {
        const nx = x + outlineDisc[k];
        const ny = y + outlineDisc[k + 1];
        if (nx >= 2 && ny >= 2 && nx <= S - 3 && ny <= S - 3) {
          const j = ny * S + nx;
          if (!src[j]) dst[j] = 1;
        }
      }
    }
  }

  function roundedRectSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = (f / 48) * Math.PI * 2;
    // Playful notification wobble twice per cycle
    let tilt = 0;
    if (f >= 4 && f < 16) {
      tilt = Math.sin(((f - 4) / 12) * Math.PI * 3) * 0.08 * (1 - (f - 4) / 12);
    } else if (f >= 28 && f < 38) {
      tilt = Math.sin(((f - 28) / 10) * Math.PI * 2) * 0.06 * (1 - (f - 28) / 10);
    }
    const badgePulse = 0.5 + 0.5 * Math.sin(ang * 2);
    const badgeR = 21 + badgePulse * 3.8;

    const envCx = 71;
    const envCy = 86;
    const envHW = 53;
    const envHH = 38;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);

    layer.fill(0);

    // 1. White rounded envelope body with crisp beveled shading & inked fold creases
    for (let y = 30; y <= 142; y++) {
      for (let x = 10; x <= 140; x++) {
        const dx = x - envCx, dy = y - envCy;
        const lx = dx * ct + dy * st;
        const ly = -dx * st + dy * ct;
        const sdf = roundedRectSDF(lx, ly, 0, 0, envHW, envHH, 8);
        if (sdf > 0) continue;

        let col = 2; // crisp white envelope

        // Subtle cool bottom/right shading band for 3D UI card feel
        if (ly > envHH - 9) {
          const den = clamp((ly - (envHH - 9)) / 9, 0, 1) * 0.45;
          if (bayer(x, y) < den) col = 1;
        }
        if (lx > envHW - 6 && ly > -envHH + 10) {
          if (bayer(x, y) < 0.25) col = 1;
        }

        // Top folded flap triangle V-edge + crisp underside drop shadow
        const flapY = 5.5 - Math.abs(lx) * 0.72;
        if (ly < flapY - 1.5 && ly > -envHH + 2) {
          // Top flap slightly brighter white with faint edge stipple
          if (ly < -envHH + 5 && lx > -40 && lx < 40) col = 2;
        } else if (ly >= flapY && ly < flapY + 6.5 && Math.abs(lx) < envHW - 4) {
          // Soft stippled shadow directly beneath top flap fold
          const den = (1 - (ly - flapY) / 6.5) * 0.55;
          if (bayer(x, y) < den) col = 1;
        }

        // Lower left & right diagonal fold crease lines
        if (
          distSegSq(lx, ly, -envHW + 3, -envHH + 4, 0, 7) < 3.24 ||
          distSegSq(lx, ly, envHW - 3, -envHH + 4, 0, 7) < 3.24 ||
          (ly > -4 && (
            distSegSq(lx, ly, -envHW + 3, envHH - 3, -15, -3) < 2.25 ||
            distSegSq(lx, ly, envHW - 3, envHH - 3, 15, -3) < 2.25
          ))
        ) col = 1;

        dot(layer, x, y, col);
      }
    }

    // 2. Crisp white halo separating unread circular badge from envelope corner
    const bx = 114;
    const by = 54 - Math.round(badgePulse * 1.6);
    for (let y = Math.floor(by - badgeR - 6); y <= Math.ceil(by + badgeR + 6); y++) {
      for (let x = Math.floor(bx - badgeR - 6); x <= Math.ceil(bx + badgeR + 6); x++) {
        const d = Math.hypot(x - bx, y - by);
        if (d <= badgeR + 4.8 && d > badgeR) {
          // Clean white knockout ring over envelope pixels only
          if (layer[y * S + x] !== 0) dot(layer, x, y, 2);
        }
      }
    }

    // 3. Bold glossy dark-halftone unread notification orb ("red" surrogate!)
    for (let y = Math.floor(by - badgeR - 1); y <= Math.ceil(by + badgeR + 1); y++) {
      for (let x = Math.floor(bx - badgeR - 1); x <= Math.ceil(bx + badgeR + 1); x++) {
        const dx = x - bx, dy = y - by;
        const d = Math.hypot(dx, dy);
        if (d > badgeR) continue;
        if (d > badgeR - 2.2) {
          dot(layer, x, y, 1);
          continue;
        }
        const nx = dx / badgeR, ny = dy / badgeR;
        const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lit = clamp(-0.45 * nx - 0.55 * ny + 0.65 * z, 0, 1);
        // Glossy specular bubble highlight at upper-left
        const spec = Math.hypot(nx + 0.36, ny + 0.36);
        let col = 1;
        if (spec < 0.25) col = 2;
        else if (spec < 0.36 && ny < -0.1) col = bayer(x, y) < 0.55 ? 2 : 1;
        else if (lit > 0.72) col = bayer(x, y) < 0.32 ? 2 : 1;
        else col = bayer(x, y) < 0.08 ? 2 : 1; // rich deep badge ink tone
        dot(layer, x, y, col);
      }
    }

    // Smooth pulsing alert halo arc around upper-right of badge
    if (badgePulse > 0.4) {
      const arcR = badgeR + 5.5 + badgePulse * 2.5;
      for (let k = -30; k <= 30; k++) {
        const a = -Math.PI / 4 + k * 0.022;
        dot(layer, bx + Math.cos(a) * arcR, by + Math.sin(a) * arcR, 1);
      }
    }

    buf.fill(0);
    stampOutline(layer, buf, 2.7);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_mail_unread_mono;
},
function(){
const ui_mail_open_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N);
  const buf = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function dot(dst, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) dst[yi * S + xi] = c;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function makeDisc(r) {
    const o = [];
    const ri = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        if (ox * ox + oy * oy <= rr) o.push(ox, oy);
      }
    }
    return o;
  }

  const outlineDisc = makeDisc(2.7);

  function stampOutline(src, dst) {
    for (let i = 0; i < N; i++) {
      if (!src[i]) continue;
      dst[i] = src[i];
      if (src[i - 1] && src[i + 1] && src[i - S] && src[i + S]) continue;
      const x = i % S;
      const y = (i / S) | 0;
      for (let k = 0; k < outlineDisc.length; k += 2) {
        const nx = x + outlineDisc[k];
        const ny = y + outlineDisc[k + 1];
        if (nx >= 2 && ny >= 2 && nx <= S - 3 && ny <= S - 3) {
          const j = ny * S + nx;
          if (!src[j]) dst[j] = 1;
        }
      }
    }
  }

  function roundedRectSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(dst, x0 + i, y0 - 1, 1);
      dot(dst, x0 + i, y0 + 1, 1);
      dot(dst, x0 - 1, y0 + i, 1);
      dot(dst, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(dst, x0 + i, y0, 2);
      dot(dst, x0, y0 + i, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = (f / 48) * Math.PI * 2;
    // Smooth letter slide peeking upward out of open envelope
    const slide = (0.5 - 0.5 * Math.cos(ang)) * 18;
    const letterTop = Math.round(50 - slide);
    const flapPeak = 19 - Math.round(Math.sin(ang * 0.5) * 2);

    const cx = 78;
    const envTop = 64;
    const envBot = 132;
    const envHW = 54;

    layer.fill(0);

    // 1. Rear open triangular envelope flap (rising above back edge)
    for (let y = flapPeak; y <= envTop + 4; y++) {
      const v = (y - flapPeak) / (envTop + 4 - flapPeak);
      const halfW = 8 + v * (envHW - 8);
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        // Subtle interior shading to distinguish inner flap from bright crisp letter sheet
        const u = Math.abs(x - cx) / halfW;
        let col = 2;
        if (bayer(x, y) < 0.14 + v * 0.22 - (1 - u) * 0.08) col = 1;
        dot(layer, x, y, col);
      }
    }

    // 2. Dark recessed interior pocket right behind letter sheet
    for (let y = envTop; y <= envTop + 34; y++) {
      for (let x = cx - envHW + 3; x <= cx + envHW - 3; x++) {
        dot(layer, x, y, bayer(x, y) < 0.65 ? 1 : 2);
      }
    }

    // 3. Sliding white stationery letter sheet with striped accent lines (zero text!)
    const sheetHW = 41;
    const sheetBot = envBot - 18;
    for (let y = letterTop; y <= sheetBot; y++) {
      for (let x = cx - sheetHW; x <= cx + sheetHW; x++) {
        const sdf = roundedRectSDF(x, y, cx, (letterTop + sheetBot) / 2, sheetHW, (sheetBot - letterTop) / 2, 3);
        if (sdf > 0) continue;
        // Thin dark border around stationery card
        if (sdf > -2.0) {
          dot(layer, x, y, 1);
          continue;
        }
        let col = 2;
        // Clean horizontal ruled content bars (accent bar + medium bars)
        const ly = y - letterTop;
        const lx = x - (cx - sheetHW);
        if (ly >= 12 && ly <= 16 && lx >= 10 && lx <= 46) {
          col = 1;
        } else if (ly >= 23 && ly <= 26 && lx >= 10 && lx <= 72) {
          col = 1;
        } else if (ly >= 33 && ly <= 36 && lx >= 10 && lx <= 62) {
          col = bayer(x, y) < 0.72 ? 1 : 2;
        } else if (ly >= 43 && ly <= 45 && lx >= 10 && lx <= 68) {
          col = bayer(x, y) < 0.45 ? 1 : 2;
        }
        dot(layer, x, y, col);
      }
    }

    // 4. Front envelope pocket masking lower part of letter
    for (let y = envTop; y <= envBot; y++) {
      for (let x = cx - envHW; x <= cx + envHW; x++) {
        const sdf = roundedRectSDF(x, y, cx, (envTop + envBot) / 2, envHW, (envBot - envTop) / 2, 7);
        if (sdf > 0) continue;
        const v = (y - envTop) / (envBot - envTop);
        const u = Math.abs(x - cx) / envHW;
        // V-notch opening of front envelope pocket
        const pocketTop = 94 - u * 31;
        if (y < pocketTop) continue;

        let col = 2;
        // Crisp diagonal shadow & fold creases distinguishing side triangles and bottom flap
        const isFoldLine =
          Math.abs(y - pocketTop) < 2.2 ||
          distSeg(x, y, cx - envHW + 3, envBot - 3, cx - 12, 86) < 1.7 ||
          distSeg(x, y, cx + envHW - 3, envBot - 3, cx + 12, 86) < 1.7;
        if (isFoldLine) {
          col = 1;
        } else if (y > 90 && u < 0.72 - (envBot - y) * 0.012) {
          // Bottom trapezoidal front flap slightly darker along base
          const den = clamp((v - 0.72) * 1.45, 0, 0.42);
          if (bayer(x, y) < den) col = 1;
        } else {
          // Side triangular wing pockets
          if (bayer(x, y) < 0.1 + (x > cx ? 0.14 : 0.04)) col = 1;
        }
        // Subtle bevel shade right at bottom outer lip
        if (y > envBot - 5 && bayer(x, y) < 0.45) col = 1;

        dot(layer, x, y, col);
      }
    }

    // Crisp sparkle wink when letter rises to peak height
    if (slide > 11) {
      const p = clamp((slide - 11) / 7, 0, 1);
      drawSparkle(layer, cx + 38, letterTop + 4, Math.round(5.5 * p));
    }

    buf.fill(0);
    stampOutline(layer, buf, 2.7);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_mail_open_mono;
}
]);
