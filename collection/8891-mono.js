window.pixelBatch("8891-mono",[
function(){
const ui_wifi_signal_mono = (() => {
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

  function arcBarSDF(x, y, cx, cy, rMid, halfThick, halfAng) {
    const dx = x - cx;
    const dy = y - cy;
    const a = Math.atan2(dx, -dy); // 0 straight up
    if (Math.abs(a) <= halfAng) {
      return Math.abs(Math.hypot(dx, dy) - rMid) - halfThick;
    }
    const sa = Math.sign(a) * halfAng;
    const ex = cx + Math.sin(sa) * rMid;
    const ey = cy - Math.cos(sa) * rMid;
    return Math.hypot(x - ex, y - ey) - halfThick;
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

  // Smooth sequential energy level for bar index 0..3 over 36-frame loop
  function barEnergy(f, idx) {
    const wave = (f / 36) * 6.0; // travels 0 -> 6 smoothly
    const dist = wave - idx * 0.95;
    if (dist < 0) return 0;
    if (dist < 0.85) return dist / 0.85;
    if (dist < 2.6) return 1.0;
    if (dist < 3.6) return 1.0 - (dist - 2.6);
    return 0;
  }

  const cx = 78;
  const cy = 118;
  const arcs = [
    { rMid: 26, halfThick: 6.8, halfAng: 0.78 },
    { rMid: 48, halfThick: 7.2, halfAng: 0.81 },
    { rMid: 70, halfThick: 7.5, halfAng: 0.84 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    layer.fill(0);

    // 1. Bottom signal origin dot (index 0)
    const eDot = barEnergy(f, 0);
    const dotR = 11 + eDot * 1.4;
    for (let y = Math.floor(cy - dotR - 2); y <= Math.ceil(cy + dotR + 2); y++) {
      for (let x = Math.floor(cx - dotR - 2); x <= Math.ceil(cx + dotR + 2); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > dotR) continue;
        if (d > dotR - 2.0) {
          dot(layer, x, y, 1);
          continue;
        }
        const nx = dx / dotR, ny = dy / dotR;
        let col = 1;
        if (eDot > 0.45) {
          // Bright glowing active orb with glossy specular highlight
          const spec = Math.hypot(nx + 0.34, ny + 0.36);
          if (spec < 0.32) col = 2;
          else if (ny < -0.1 && nx < 0.2 && bayer(x, y) < 0.68) col = 2;
          else if (bayer(x, y) < 0.28 + eDot * 0.25) col = 2;
        } else {
          // Dim standby orb with subtle stipple & dark bevel
          col = bayer(x, y) < (0.18 - ny * 0.14) ? 2 : 1;
        }
        dot(layer, x, y, col);
      }
    }

    // 2. Three sweeping concentric radio arc bars (indices 1..3) in one fast radial pass
    const active = arcs.map((a, k) => {
      const e = barEnergy(f, k + 1);
      const rMid = a.rMid + e * 1.6;
      const hT = a.halfThick + e * 0.6;
      const sa = a.halfAng;
      return {
        e,
        rMid,
        hT,
        rMin: rMid - hT - 0.5,
        rMax: rMid + hT + 0.5,
        halfAng: sa,
        exL: cx - Math.sin(sa) * rMid,
        exR: cx + Math.sin(sa) * rMid,
        ey: cy - Math.cos(sa) * rMid
      };
    });

    for (let y = 14; y <= cy + 4; y++) {
      const dy = y - cy;
      const row = y * S;
      for (let x = 10; x <= S - 10; x++) {
        const dx = x - cx;
        const d = Math.hypot(dx, dy);
        if (d < 16 || d > 82) continue;

        let matched = null;
        let sdf = 99;
        for (let k = 0; k < 3; k++) {
          const b = active[k];
          if (d < b.rMin - b.hT || d > b.rMax + b.hT) continue;
          const a = Math.atan2(dx, -dy);
          let cur;
          if (Math.abs(a) <= b.halfAng) {
            cur = Math.abs(d - b.rMid) - b.hT;
          } else {
            const ex = a < 0 ? b.exL : b.exR;
            cur = Math.hypot(x - ex, y - b.ey) - b.hT;
          }
          if (cur <= 0) {
            matched = b;
            sdf = cur;
            break;
          }
        }
        if (!matched) continue;
        if (sdf > -2.0) {
          layer[row + x] = 1;
          continue;
        }
        const e = matched.e;
        const hT = matched.hT;
        const distFromCenterR = d - matched.rMid;
        let col = 1;
        if (e > 0.2) {
          let lit = 0.42 + e * 0.52 + (distFromCenterR / hT) * 0.34;
          if (distFromCenterR > hT * 0.32 && e > 0.45) lit = 1.0;
          else if (distFromCenterR < -hT * 0.6) lit = 0.14;
          if (lit < 0.85 && lit > 0.22 && ((x - y) & 3) === 0) lit += 0.18;
          col = lit > 0.86 ? 2 : bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1;
        } else {
          col = distFromCenterR > hT * 0.45 && bayer(x, y) < 0.48
            ? 2
            : bayer(x, y) < 0.14
            ? 2
            : 1;
        }
        layer[row + x] = col;
      }
    }

    // Crisp sparkle wink when outer wave reaches full signal
    const eTop = barEnergy(f, 3);
    if (eTop > 0.72) {
      const p = clamp((eTop - 0.72) / 0.28, 0, 1);
      drawSparkle(layer, 78, 25, Math.round(5.5 * p));
      drawSparkle(layer, 121, 51, Math.round(4.5 * p));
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
return ui_wifi_signal_mono;
},
function(){
const ui_battery_low_mono = (() => {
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

  function roundedRectSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ang = (f / 36) * Math.PI * 2;
    // Urgent rhythmic pulse on the low-charge red bar
    const pulse = 0.5 + 0.5 * Math.sin(ang * 2);
    const jolt = pulse > 0.88 ? Math.round(Math.sin(f * 3.1) * 1.4) : 0;

    const cx = 72 + jolt;
    const cy = 78;
    const hw = 58;
    const hh = 36;

    layer.fill(0);

    // 1. Positive terminal nub on right side
    for (let y = cy - 16; y <= cy + 16; y++) {
      for (let x = cx + hw - 2; x <= cx + hw + 13; x++) {
        const sdf = roundedRectSDF(x, y, cx + hw + 5, cy, 8, 15, 5);
        if (sdf > 0) continue;
        const v = (y - cy) / 15;
        let lit = 0.62 - v * 0.45;
        if (v < -0.35 && v > -0.8) lit = 0.96;
        if (v > 0.55) lit = 0.14;
        dot(layer, x, y, bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1);
      }
    }

    // 2. Sculpted metallic rounded battery casing
    for (let y = cy - hh; y <= cy + hh; y++) {
      for (let x = cx - hw; x <= cx + hw; x++) {
        const sdf = roundedRectSDF(x, y, cx, cy, hw, hh, 11);
        if (sdf > 0) continue;
        const inCavity = roundedRectSDF(x, y, cx, cy, hw - 9, hh - 9, 6);
        if (inCavity <= 0) {
          // Deep recessed dark empty chamber with faint slot divider ridges
          const lx = x - (cx - hw + 9);
          const isDivider = (lx >= 25 && lx <= 27) || (lx >= 50 && lx <= 52) || (lx >= 75 && lx <= 77);
          const shade = isDivider ? 0.36 : y < cy - 16 ? 0.05 : 0.14;
          dot(layer, x, y, bayer(x, y) < shade ? 2 : 1);
        } else {
          // Thick beveled outer chassis rim
          const v = (y - cy) / hh;
          let lit = 0.6 - v * 0.42;
          if (y < cy - hh + 6) lit = 0.96; // crisp bright white top highlight bevel
          if (y > cy + hh - 6) lit = 0.12;
          if (inCavity < 2.2) lit = 0.05; // crisp dark recess lip
          dot(layer, x, y, bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1);
        }
      }
    }

    // 3. Single alert low-charge bar on far left end (pulsing bright/striped caution fill!)
    const barX0 = cx - hw + 12;
    const barX1 = barX0 + 21;
    const barY0 = cy - hh + 12;
    const barY1 = cy + hh - 12;
    for (let y = barY0; y <= barY1; y++) {
      for (let x = barX0; x <= barX1; x++) {
        const sdf = roundedRectSDF(x, y, (barX0 + barX1) / 2, cy, 10.5, hh - 12, 4);
        if (sdf > 0) continue;
        if (sdf > -1.8) {
          dot(layer, x, y, 1);
          continue;
        }
        const v = (y - barY0) / (barY1 - barY0);
        const stripe = ((x + y) % 8) < 4;
        let col = 1;
        if (pulse > 0.55) {
          // High-visibility warning bright flash crest
          if (x < barX0 + 7 && v < 0.72) col = 2;
          else if (v < 0.24) col = 2;
          else col = stripe ? 2 : bayer(x, y) < 0.52 * pulse ? 2 : 1;
        } else {
          // Bold dark caution cross-striped tone with specular left edge
          if (x < barX0 + 5 && v < 0.55) col = 2;
          else col = stripe && bayer(x, y) < 0.36 ? 2 : 1;
        }
        dot(layer, x, y, col);
      }
    }

    // Warning pulse radiance ticks above & below the low bar at peak flash
    if (pulse > 0.45) {
      const len = Math.round(3 + pulse * 5);
      const bx = Math.round((barX0 + barX1) / 2);
      thickLine(layer, bx, cy - hh - 7, bx, cy - hh - 7 - len, 1.3, 1);
      thickLine(layer, bx - 12, cy - hh - 6, bx - 12 - len * 0.6, cy - hh - 6 - len * 0.6, 1.2, 1);
      thickLine(layer, bx + 12, cy - hh - 6, bx + 12 + len * 0.6, cy - hh - 6 - len * 0.6, 1.2, 1);
      thickLine(layer, bx, cy + hh + 7, bx, cy + hh + 7 + len, 1.3, 1);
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
return ui_battery_low_mono;
},
function(){
const ui_battery_full_mono = (() => {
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

  function roundedRectSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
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
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sheenX = -20 + (f / 36) * 195;

    const cx = 72;
    const cy = 78;
    const hw = 58;
    const hh = 36;

    layer.fill(0);

    // 1. Positive terminal nub on right side
    for (let y = cy - 16; y <= cy + 16; y++) {
      for (let x = cx + hw - 2; x <= cx + hw + 13; x++) {
        const sdf = roundedRectSDF(x, y, cx + hw + 5, cy, 8, 15, 5);
        if (sdf > 0) continue;
        const v = (y - cy) / 15;
        let lit = 0.62 - v * 0.45;
        if (v < -0.35 && v > -0.8) lit = 0.96;
        if (v > 0.55) lit = 0.14;
        dot(layer, x, y, bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1);
      }
    }

    // 2. Sculpted metallic rounded battery frame
    for (let y = cy - hh; y <= cy + hh; y++) {
      for (let x = cx - hw; x <= cx + hw; x++) {
        const sdf = roundedRectSDF(x, y, cx, cy, hw, hh, 11);
        if (sdf > 0) continue;
        const inCavity = roundedRectSDF(x, y, cx, cy, hw - 9, hh - 9, 6);
        if (inCavity <= 0) {
          dot(layer, x, y, 1); // crisp dark gutter framing the 4 glowing bars
        } else {
          const v = (y - cy) / hh;
          let lit = 0.64 - v * 0.36;
          if (y < cy - hh + 6) lit = 0.96;
          if (y > cy + hh - 5) lit = 0.24;
          if (inCavity < 2.2) lit = 0.06;
          dot(layer, x, y, bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1);
        }
      }
    }

    // 3. Four plump full-charge beveled bars with sweeping diagonal gloss sheen!
    const barW = 21;
    const gap = 3.5;
    const startX = cx - hw + 12;
    const barHH = hh - 12;
    for (let k = 0; k < 4; k++) {
      const bx0 = Math.round(startX + k * (barW + gap));
      const bCx = bx0 + barW / 2;
      for (let y = cy - barHH; y <= cy + barHH; y++) {
        for (let x = bx0; x <= bx0 + barW; x++) {
          const sdf = roundedRectSDF(x, y, bCx, cy, barW / 2, barHH, 3.8);
          if (sdf > 0) continue;
          if (sdf > -1.4) {
            dot(layer, x, y, 1);
            continue;
          }
          const v = (y - (cy - barHH)) / (barHH * 2); // 0 top, 1 bottom
          // Crisp bright upper half transitioning cleanly to light stippled energy tone
          let lit = 0.94 - v * 0.48;
          if (v < 0.25) lit = 1.0;
          if (v > 0.8) lit -= 0.18;
          // Left specular strip on each bar
          if (x < bx0 + 5 && v < 0.78) lit = 0.98;
          // Diagonal sweeping light gloss passing left -> right
          if (f < 36) {
            const dSheen = Math.abs((x + (y - cy) * 0.48) - sheenX);
            if (dSheen < 9) lit = 1.0;
            else if (dSheen < 14) lit += 0.25;
          }
          dot(layer, x, y, lit > 0.88 ? 2 : bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1);
        }
      }
    }

    // Crisp sparkle pop as the glossy sheen exits the rightmost bar
    if (f >= 24 && f <= 36) {
      const p = Math.sin(((f - 24) / 12) * Math.PI);
      drawSparkle(layer, 118, 41, Math.round(7.5 * p));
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
return ui_battery_full_mono;
},
function(){
const ui_bell_alert_mono = (() => {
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ang = (f / 36) * Math.PI * 2;
    // Cheerful ringing pendulum swing damped twice per loop
    let swing = 0;
    if (f < 18) {
      const t = f / 18;
      swing = Math.sin(t * Math.PI * 3) * 0.2 * (1 - t * 0.65);
    } else if (f < 30) {
      const t = (f - 18) / 12;
      swing = Math.sin(t * Math.PI * 2) * 0.12 * (1 - t);
    }
    const clapLag = swing * 16;
    const badgePulse = 0.5 + 0.5 * Math.sin(ang * 2);

    const pivX = 72;
    const pivY = 26;
    const ct = Math.cos(swing);
    const st = Math.sin(swing);

    layer.fill(0);

    // 1. Clapper ball peeking under bottom bell lip (swings slightly out of phase)
    const clapX = pivX + Math.sin(swing) * 90 + clapLag;
    const clapY = pivY + Math.cos(swing) * 92;
    for (let y = Math.floor(clapY - 12); y <= Math.ceil(clapY + 12); y++) {
      for (let x = Math.floor(clapX - 13); x <= Math.ceil(clapX + 13); x++) {
        const dx = x - clapX, dy = y - clapY;
        const d = Math.hypot(dx, dy);
        if (d > 11.5) continue;
        const nx = dx / 11.5, ny = dy / 11.5;
        let lit = 0.5 - nx * 0.42 - ny * 0.45;
        if (ny < -0.15) lit *= 0.65;
        dot(layer, x, y, bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1);
      }
    }

    // 2. Sculpted golden bell body (rotated smoothly around top loop finial)
    for (let y = 14; y <= 136; y++) {
      for (let x = 14; x <= 134; x++) {
        const dx = x - pivX;
        const dy = y - pivY;
        // Local coords in bell's unrotated frame
        const lx = dx * ct + dy * st;
        const ly = -dx * st + dy * ct; // 0 at loop pivot, ~90 at bell rim

        // Top loop ring
        if (ly >= -10 && ly <= 10) {
          const dLoop = Math.hypot(lx, ly + 1);
          if (dLoop <= 8.5 && dLoop >= 3.2) {
            dot(layer, x, y, lx < 2 && ly < 1 ? 2 : bayer(x, y) < 0.35 ? 2 : 1);
            continue;
          }
        }
        // Small cap collar directly below loop
        if (ly >= 6 && ly <= 13 && Math.abs(lx) <= 10) {
          dot(layer, x, y, lx < -2 ? 2 : bayer(x, y) < 0.4 ? 2 : 1);
          continue;
        }
        // Main bell dome profile from ly=12 to ly=90
        if (ly >= 12 && ly <= 90) {
          const v = (ly - 12) / 78; // 0 top crown, 1 flared lip
          let halfW = 0;
          if (v < 0.68) {
            const t = v / 0.68;
            halfW = 10 + Math.sin(t * Math.PI * 0.5) * 26;
          } else {
            const t = (v - 0.68) / 0.32;
            halfW = 36 + t * t * 14.5;
          }
          // Slightly curved downward rim edge
          const rimDrop = Math.cos(clamp(lx / (halfW || 1), -1, 1) * Math.PI * 0.5) * 6;
          if (ly > 85 + rimDrop) continue;
          if (Math.abs(lx) > halfW) continue;

          const u = lx / (halfW || 1);
          // Rich vertical golden cylinder shading: gleaming white left-center ridge, warm stippled midtone, hatched right shadow
          let lit = 0.72 - u * 0.48;
          if (u > -0.58 && u < -0.18 && v < 0.85) lit = 0.98;
          else if (u > 0.78 && v < 0.82) lit = 0.44;
          else if (u > 0.42) lit -= 0.22;
          // Raised lip highlight band near bottom flare
          if (v > 0.8 && v < 0.9) lit += 0.26;
          if (v >= 0.91) lit = 0.14;
          // Subtle inner dome seam curve line
          if (Math.abs(v - 0.79) < 0.025) lit = 0.1;
          // Delicate rim darkening on underside shadow
          if (v > 0.85 && u > 0.25) lit = 0.06;

          const col = lit > 0.88 ? 2 : lit < 0.18 ? 1 : bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1;
          dot(layer, x, y, col);
        }
      }
    }

    // 3. Comic ringing sound wave lines flanking both shoulders
    if (Math.abs(swing) > 0.04) {
      const sideShift = Math.abs(swing) * 18;
      thickLine(layer, 18 - sideShift * 0.3, 56, 23 - sideShift * 0.3, 44, 1.4, 1);
      thickLine(layer, 16 - sideShift * 0.3, 74, 21 - sideShift * 0.3, 66, 1.2, 1);
      thickLine(layer, 128 + sideShift * 0.3, 86, 133 + sideShift * 0.3, 74, 1.3, 1);
    }

    // 4. Bold glossy dark-halftone notification alert badge at upper-right shoulder
    const bx = 113;
    const by = 45 - Math.round(badgePulse * 1.5);
    const badgeR = 17.5 + badgePulse * 2.8;
    for (let y = Math.floor(by - badgeR - 5); y <= Math.ceil(by + badgeR + 5); y++) {
      for (let x = Math.floor(bx - badgeR - 5); x <= Math.ceil(bx + badgeR + 5); x++) {
        const d = Math.hypot(x - bx, y - by);
        if (d <= badgeR + 4 && d > badgeR && layer[y * S + x]) {
          dot(layer, x, y, 2); // crisp white knockout separation ring
        }
      }
    }
    for (let y = Math.floor(by - badgeR - 1); y <= Math.ceil(by + badgeR + 1); y++) {
      for (let x = Math.floor(bx - badgeR - 1); x <= Math.ceil(bx + badgeR + 1); x++) {
        const dx = x - bx, dy = y - by;
        const d = Math.hypot(dx, dy);
        if (d > badgeR) continue;
        if (d > badgeR - 2.0) {
          dot(layer, x, y, 1);
          continue;
        }
        const nx = dx / badgeR, ny = dy / badgeR;
        const spec = Math.hypot(nx + 0.35, ny + 0.36);
        let col = 1;
        if (spec < 0.28) col = 2;
        else if (spec < 0.4 && ny < -0.05) col = bayer(x, y) < 0.5 ? 2 : 1;
        else if (nx + ny < -0.45 && bayer(x, y) < 0.28) col = 2;
        else col = bayer(x, y) < 0.08 ? 2 : 1;
        dot(layer, x, y, col);
      }
    }

    buf.fill(0);
    stampOutline(layer, buf, 2.6);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_bell_alert_mono;
},
function(){
const ui_search_clear_mono = (() => {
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
    // Playful bounce on the clear X mark + sweeping glass gleam across lens
    let xScale = 1.0;
    if (f >= 10 && f < 24) {
      const t = (f - 10) / 14;
      xScale = 1.0 + Math.sin(t * Math.PI * 2) * 0.14 * (1 - t * 0.45);
    }
    const sheenPos = -75 + ((f + 4) % 48) * 3.8;

    const lcx = 64;
    const lcy = 64;
    const outerR = 45;
    const innerR = 34;

    layer.fill(0);

    // 1. Chunky diagonal magnifying glass handle extending down-right
    const hx0 = 92, hy0 = 92;
    const hx1 = 128, hy1 = 128;
    const dx = hx1 - hx0, dy = hy1 - hy0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    for (let y = 80; y <= 142; y++) {
      for (let x = 80; x <= 142; x++) {
        const px = x - hx0, py = y - hy0;
        const along = px * ux + py * uy;
        const perp = -px * uy + py * ux; // +perp goes down-left/shaded side
        // Short stepped collar connector + chunky rounded handle
        const rad = along < 9 ? 7.8 : 11.2;
        if (along < -2 || along > len + rad) continue;
        const endCap = along > len ? Math.hypot(along - len, perp) <= rad : Math.abs(perp) <= rad;
        if (!endCap) continue;
        const pn = perp / rad;
        let lit = 0.56 - pn * 0.44;
        if (pn < -0.18 && pn > -0.68) lit = 0.88;
        if (pn > 0.42) lit = 0.14;
        if (along > len + 3.5) lit *= 0.6;
        if (along > 7 && along < 10.5) lit = 0.1; // collar seam groove
        dot(layer, x, y, bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1);
      }
    }

    // 2. Circular magnifying glass bezel & engraved shaded lens interior
    for (let y = lcy - outerR; y <= lcy + outerR; y++) {
      for (let x = lcx - outerR; x <= lcx + outerR; x++) {
        const rx = x - lcx, ry = y - lcy;
        const d = Math.hypot(rx, ry);
        if (d > outerR) continue;
        if (d > innerR) {
          // Sculpted round metallic bezel rim
          const nx = rx / outerR, ny = ry / outerR;
          let lit = 0.56 - nx * 0.4 - ny * 0.46;
          if (Math.abs(d - innerR - 1.5) < 1.2) lit = 0.08;
          else if (nx + ny < -0.35 && d > outerR - 5.5) lit = 0.96;
          dot(layer, x, y, lit > 0.88 ? 2 : bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1);
        } else {
          // Rich stippled/hatched translucent lens body so crisp white X mark pops boldly!
          const nx = rx / innerR, ny = ry / innerR;
          let lit = 0.36 - nx * 0.14 - ny * 0.22;
          // Crisp diagonal glass sheen band sweeping smoothly across lens
          const sd = Math.abs(rx + ry * 0.8 - sheenPos);
          if (sd < 7) lit = 0.95;
          else if (sd < 12) lit += 0.35;
          // Inner curved lens reflection arc at upper-left
          if (d > 22 && d < 28 && nx < -0.15 && ny < -0.15) lit = 0.92;
          // Diagonal engraving hatch pattern across lens tint
          const h = ((x + y) & 3) === 0;
          let col = lit > 0.84 ? 2 : h && lit > 0.2 ? 2 : bayer(x, y) < clamp(lit * 0.72, 0, 1) ? 2 : 1;
          dot(layer, x, y, col);
        }
      }
    }

    // 3. Crisp bold plump pure-white X mark centered inside the lens (with dark outline!)
    const arm = 16.5 * xScale;
    const thick = 6.2 * (0.92 + xScale * 0.08);
    for (let y = lcy - 28; y <= lcy + 28; y++) {
      for (let x = lcx - 28; x <= lcx + 28; x++) {
        const d1 = distSeg(x, y, lcx - arm, lcy - arm, lcx + arm, lcy + arm);
        const d2 = distSeg(x, y, lcx + arm, lcy - arm, lcx - arm, lcy + arm);
        const d = Math.min(d1, d2);
        if (d <= thick - 1.6) dot(layer, x, y, 2); // bold crisp white X core
        else if (d <= thick + 1.4) dot(layer, x, y, 1); // crisp dark rim separation
      }
    }

    // Twinkling star sparkle on upper-left lens rim
    if (f >= 4 && f <= 16) {
      const p = Math.sin(((f - 4) / 12) * Math.PI);
      drawSparkle(layer, 33, 33, Math.round(7.5 * p));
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
return ui_search_clear_mono;
},
function(){
const ui_sort_asc_mono = (() => {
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

  function roundedRectSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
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
  }

  function barGlow(f, idx) {
    // Sweeps across short (top, 0) -> medium (mid, 1) -> long (bottom, 2)
    const phase = (f / 36) * 4.6 - idx * 0.9;
    if (phase < 0 || phase > 1.8) return 0;
    return Math.sin((phase / 1.8) * Math.PI);
  }

  const bars = [
    { x0: 18, x1: 52, cy: 43, hh: 12.5 },
    { x0: 18, x1: 68, cy: 78, hh: 12.5 },
    { x0: 18, x1: 86, cy: 113, hh: 12.5 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ang = (f / 36) * Math.PI * 2;
    // Smooth upward glide bob on the ascending arrow
    const arrowY = Math.round(-Math.sin(ang) * 7.5 - 1);
    const arrowSheen = 132 - (f / 28) * 116;

    layer.fill(0);

    // 1. Three stacked ascending rounded pill bars (short -> medium -> long)
    for (let k = 0; k < bars.length; k++) {
      const b = bars[k];
      const glow = barGlow(f, k);
      const popX = Math.round(glow * 4);
      const x0 = b.x0;
      const x1 = b.x1 + popX;
      const hw = (x1 - x0) / 2;
      const cx = (x0 + x1) / 2;
      for (let y = Math.floor(b.cy - b.hh); y <= Math.ceil(b.cy + b.hh); y++) {
        for (let x = x0; x <= x1; x++) {
          const sdf = roundedRectSDF(x, y, cx, b.cy, hw, b.hh, b.hh);
          if (sdf > 0) continue;
          if (sdf > -1.8) {
            dot(layer, x, y, 1);
            continue;
          }
          const v = (y - (b.cy - b.hh)) / (b.hh * 2);
          // 3D beveled button shading with bright crest boosted when sequentially lit!
          let lit = 0.62 - v * 0.48 + glow * 0.44;
          if (v < 0.28) lit = 0.96;
          else if (v > 0.78 && glow < 0.5) lit = 0.12;
          // Crisp engraved diagonal hatch across midtone body
          if (glow < 0.4 && v >= 0.28 && v <= 0.78 && ((x - y) & 3) === 0) lit += 0.18;
          dot(layer, x, y, lit > 0.88 ? 2 : bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1);
        }
      }
    }

    // 2. Bold tall upward-pointing arrow on right side
    const ax = 114;
    const topY = 25 + arrowY;
    const headBaseY = 63 + arrowY;
    const botY = 126 + arrowY;
    const headHW = 23;
    const stemHW = 10.5;
    for (let y = topY; y <= botY; y++) {
      let halfW = stemHW;
      let isHead = false;
      if (y <= headBaseY) {
        const t = (y - topY) / Math.max(1, headBaseY - topY);
        halfW = 1.5 + t * (headHW - 1.5);
        isHead = true;
      } else if (y > botY - 4) {
        halfW = stemHW - (y - (botY - 4)) * 0.65;
      }
      for (let x = Math.floor(ax - halfW); x <= Math.ceil(ax + halfW); x++) {
        const u = (x - ax) / (halfW || 1);
        // Sculpted beveled arrow lighting: bright left facet, rich hatched right facet
        let lit = 0.64 - u * 0.44;
        if (isHead && u < -0.2) lit = 0.9;
        if (isHead && y > headBaseY - 4 && Math.abs(u) > 0.35) lit = 0.12;
        if (!isHead && u < -0.35 && u > -0.82) lit = 0.94;
        if (u > 0.62) lit = 0.12;
        // Upward sweeping sheen band
        if (f < 28 && Math.abs(y - arrowSheen) < 8) lit = 1.0;
        else if (f < 28 && Math.abs(y - arrowSheen) < 13) lit += 0.25;

        const col = lit > 0.88 ? 2 : bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1;
        dot(layer, x, y, col);
      }
    }

    // Crisp sparkle pop at arrow peak
    if (arrowY < -5) {
      const p = clamp((-arrowY - 5) / 3.5, 0, 1);
      drawSparkle(layer, ax + 14, topY + 2, Math.round(5 * p));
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
return ui_sort_asc_mono;
},
function(){
const ui_sort_desc_mono = (() => {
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

  function roundedRectSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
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
  }

  function barGlow(f, idx) {
    // Sweeps downward across long (top, 0) -> medium (mid, 1) -> short (bottom, 2)
    const phase = (f / 36) * 4.6 - idx * 0.9;
    if (phase < 0 || phase > 1.8) return 0;
    return Math.sin((phase / 1.8) * Math.PI);
  }

  const bars = [
    { x0: 18, x1: 86, cy: 43, hh: 12.5 },
    { x0: 18, x1: 68, cy: 78, hh: 12.5 },
    { x0: 18, x1: 52, cy: 113, hh: 12.5 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ang = (f / 36) * Math.PI * 2;
    // Smooth downward glide bob on the descending arrow
    const arrowY = Math.round(Math.sin(ang) * 7.5 + 1);
    const arrowSheen = 22 + (f / 28) * 116;

    layer.fill(0);

    // 1. Three stacked descending rounded pill bars (long -> medium -> short)
    for (let k = 0; k < bars.length; k++) {
      const b = bars[k];
      const glow = barGlow(f, k);
      const popX = Math.round(glow * 4);
      const x0 = b.x0;
      const x1 = b.x1 + popX;
      const hw = (x1 - x0) / 2;
      const cx = (x0 + x1) / 2;
      for (let y = Math.floor(b.cy - b.hh); y <= Math.ceil(b.cy + b.hh); y++) {
        for (let x = x0; x <= x1; x++) {
          const sdf = roundedRectSDF(x, y, cx, b.cy, hw, b.hh, b.hh);
          if (sdf > 0) continue;
          if (sdf > -1.8) {
            dot(layer, x, y, 1);
            continue;
          }
          const v = (y - (b.cy - b.hh)) / (b.hh * 2);
          let lit = 0.62 - v * 0.48 + glow * 0.44;
          if (v < 0.28) lit = 0.96;
          else if (v > 0.78 && glow < 0.5) lit = 0.12;
          if (glow < 0.4 && v >= 0.28 && v <= 0.78 && ((x + y) & 3) === 0) lit += 0.18;
          dot(layer, x, y, lit > 0.88 ? 2 : bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1);
        }
      }
    }

    // 2. Bold tall downward-pointing arrow on right side
    const ax = 114;
    const topY = 28 + arrowY;
    const headBaseY = 91 + arrowY;
    const botY = 129 + arrowY;
    const headHW = 23;
    const stemHW = 10.5;
    for (let y = topY; y <= botY; y++) {
      let halfW = stemHW;
      let isHead = false;
      if (y < topY + 4) {
        halfW = stemHW - (topY + 4 - y) * 0.65;
      } else if (y >= headBaseY) {
        const t = (botY - y) / Math.max(1, botY - headBaseY);
        halfW = 1.5 + t * (headHW - 1.5);
        isHead = true;
      }
      for (let x = Math.floor(ax - halfW); x <= Math.ceil(ax + halfW); x++) {
        const u = (x - ax) / (halfW || 1);
        let lit = 0.64 - u * 0.44;
        if (!isHead && u < -0.35 && u > -0.82) lit = 0.94;
        if (isHead && y < headBaseY + 4 && Math.abs(u) > 0.35) lit = 0.96;
        if (isHead && u > 0.3) lit -= 0.24;
        if (u > 0.62) lit = 0.12;
        if (f < 28 && Math.abs(y - arrowSheen) < 8) lit = 1.0;
        else if (f < 28 && Math.abs(y - arrowSheen) < 13) lit += 0.25;

        const col = lit > 0.88 ? 2 : bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1;
        dot(layer, x, y, col);
      }
    }

    // Crisp sparkle pop at downward arrow tip
    if (arrowY > 5) {
      const p = clamp((arrowY - 5) / 3.5, 0, 1);
      drawSparkle(layer, ax + 14, botY - 4, Math.round(5 * p));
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
return ui_sort_desc_mono;
},
function(){
const ui_pie_chart_mono = (() => {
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
  }

  // Normalize angle to [0, 2*PI)
  function normA(a) {
    const tau = Math.PI * 2;
    return ((a % tau) + tau) % tau;
  }

  // Distinct 1-bit engraving pattern per pie wedge for unmistakable readability
  function wedgeTex(kind, x, y, nx, ny, edgeDist, isWall, sheenHit) {
    if (edgeDist < 2.1) return 1; // crisp dark ink slice seams & outer rims
    if (isWall) {
      if (kind === 0) return (((x + y) & 3) === 0 || bayer(x, y) < 0.34) ? 2 : 1;
      if (kind === 1) return bayer(x, y) < 0.5 ? 2 : 1;
      if (kind === 2) return bayer(x, y) < 0.38 ? 2 : 1;
      return bayer(x, y) < 0.22 ? 2 : 1;
    }
    if (kind === 0) {
      // Biggest right slice (blue surrogate): crisp diagonal engraving + sheen sweep!
      if (sheenHit) return 2;
      if (edgeDist < 4.5 && nx + ny < 0.4) return 2;
      return ((x - y) % 5 === 0 || (x - y + 100) % 5 === 1 && bayer(x, y) < 0.35) ? 2 : bayer(x, y) < 0.42 ? 2 : 1;
    }
    if (kind === 1) {
      // Upper-left slice (green surrogate): bright snowy white with delicate sparse stipple
      return bayer(x, y) < 0.14 + (nx + ny) * 0.08 ? 1 : 2;
    }
    if (kind === 2) {
      // Mid-left slice (yellow surrogate): clean horizontal fine engraving lines
      if ((y % 4) === 0) return 1;
      return 2;
    }
    // Bottom slice (red surrogate): rich dark cross-hatch / halftone
    const diag = ((x + y) & 3) === 0 && ((x - y) & 3) === 0;
    return diag ? 2 : bayer(x, y) < 0.14 ? 2 : 1;
  }

  // Four pie slices around tilted ellipse (angles in radians, 0 = right, PI/2 = down)
  // Order: 0=right big popped wedge, 1=upper-left, 2=mid-left, 3=bottom-left/front
  const slices = [
    { kind: 0, a0: normA(-1.55), a1: normA(1.08), pop: true },
    { kind: 1, a0: normA(3.45), a1: normA(-1.55), pop: false },
    { kind: 2, a0: normA(2.42), a1: normA(3.45), pop: false },
    { kind: 3, a0: normA(1.08), a1: normA(2.42), pop: false }
  ];

  function inArc(a, a0, a1) {
    if (a0 < a1) return a >= a0 && a < a1;
    return a >= a0 || a < a1;
  }

  function renderSlice(sl, cx, cy, rx, ry, thickness, sheenPos) {
    // Single-pass top face + vertical extruded wall stamping (10x faster!)
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const ny = dy / ry;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const nx = dx / rx;
        const d = Math.hypot(nx, ny);
        if (d > 1) continue;
        const a = normA(Math.atan2(ny, nx));
        if (!inArc(a, sl.a0, sl.a1)) continue;
        const d0 = Math.abs(normA(a - sl.a0)) * d * rx;
        const d1 = Math.abs(normA(sl.a1 - a)) * d * rx;
        const rEdge = Math.min((1 - d) * rx, d0, d1);
        const sheenHit = sl.pop && sheenPos !== null && Math.abs(dx + dy * 0.65 - sheenPos) < 6.5;
        dot(layer, x, y, wedgeTex(sl.kind, x, y, nx, ny, rEdge, false, sheenHit));
        // Extrude downward for pixels along the front-facing outer arc or lower straight seams
        if (rEdge < 2.1 && (ny > -0.15 || d < 0.94)) {
          for (let t = 1; t <= thickness; t++) {
            const wy = y + t;
            const i = wy * S + x;
            if (wy >= 2 && wy <= S - 3 && x >= 2 && x <= S - 3 && layer[i] === 0) {
              const wallCol = t === thickness ? 1 : (d0 < 2.3 || d1 < 2.3) ? 1 : wedgeTex(sl.kind, x, wy, nx, ny, 4, true, false);
              layer[i] = wallCol;
            }
          }
        }
      }
    }
    // Fill any interior vertical wall band strictly below slice front curve cleanly
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const nx = dx / rx;
      if (Math.abs(nx) >= 1) continue;
      const botY = Math.floor(cy + ry * Math.sqrt(1 - nx * nx));
      const aBot = normA(Math.atan2((botY - cy) / ry, nx));
      if (!inArc(aBot, sl.a0, sl.a1)) continue;
      for (let t = 1; t <= thickness; t++) {
        const wy = botY + t;
        const wallCol = t === thickness ? 1 : t === 1 ? 1 : wedgeTex(sl.kind, x, wy, nx, 0.9, 4, true, false);
        dot(layer, x, wy, wallCol);
      }
    }
  }

  const baseCx = 72;
  const baseCy = 76;
  const rx = 50;
  const ry = 43;
  const thickness = 11;
  const staticBuf = new Uint8Array(N);

  function initStaticSlices() {
    layer.fill(0);
    renderSlice(slices[1], baseCx, baseCy, rx, ry, thickness, null);
    renderSlice(slices[2], baseCx, baseCy, rx, ry, thickness, null);
    renderSlice(slices[3], baseCx, baseCy, rx, ry, thickness, null);
    staticBuf.set(layer);
  }

  initStaticSlices();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = (f / 48) * Math.PI * 2;
    // Smooth outward slide for the highlighted largest wedge
    const popAmt = 0.25 + 0.75 * (0.5 - 0.5 * Math.cos(ang));
    const shiftX = Math.round(popAmt * 12);
    const shiftY = Math.round(-popAmt * 5.5);
    const sheenPos = f >= 14 && f <= 34 ? -15 + ((f - 14) / 20) * 75 : null;

    layer.set(staticBuf);

    // Draw popped-out hero wedge sliding radially up-right!
    renderSlice(slices[0], baseCx + shiftX, baseCy + shiftY, rx, ry, thickness, sheenPos);

    // Sparkle wink when wedge reaches full extension
    if (popAmt > 0.78) {
      const p = clamp((popAmt - 0.78) / 0.22, 0, 1);
      drawSparkle(layer, baseCx + shiftX + 34, baseCy + shiftY - 26, Math.round(6 * p));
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
return ui_pie_chart_mono;
},
function(){
const ui_line_chart_up_mono = (() => {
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

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function roundedRectSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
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
  const cy = 78;
  const cardHW = 58;
  const cardHH = 58;
  // Ascending trend nodes inside the framed white chart card
  const nodes = [
    [34, 111],
    [60, 82],
    [82, 93],
    [106, 62]
  ];
  const arrowTip = [123, 37];

  function chartYAt(x) {
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i], b = nodes[i + 1];
      if (x >= a[0] && x <= b[0]) {
        return a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
      }
    }
    if (x >= nodes[3][0] && x <= arrowTip[0]) {
      return nodes[3][1] + ((x - nodes[3][0]) / (arrowTip[0] - nodes[3][0])) * (arrowTip[1] - nodes[3][1]);
    }
    return 999;
  }

  function buildCard() {
    baseBuf.fill(0);
    for (let y = cy - cardHH; y <= cy + cardHH; y++) {
      for (let x = cx - cardHW; x <= cx + cardHW; x++) {
        const sdf = roundedRectSDF(x, y, cx, cy, cardHW, cardHH, 15);
        if (sdf > 0) continue;
        const innerSDF = roundedRectSDF(x, y, cx, cy - 1.5, cardHW - 7, cardHH - 8, 9);
        if (innerSDF > 0) {
          // Sculpted rounded outer frame bezel (bright top, Bayer shadow underside)
          const v = (y - (cy - cardHH)) / (cardHH * 2);
          let lit = 0.9 - v * 0.62;
          if (y > cy + cardHH - 10) lit = 0.14;
          if (innerSDF < 1.8) lit = 0.06;
          dot(baseBuf, x, y, bayer(x, y) < clamp(lit, 0, 1) ? 2 : 1);
          continue;
        }
        // Clean snowy white graph interior with delicate dotted grid lines & faint area hatch under curve
        let col = 2;
        const isGridX = ((x - 36) % 21 === 0) && (y & 1) === 0;
        const isGridY = ((y - 38) % 20 === 0) && (x & 1) === 0;
        if ((isGridX || isGridY) && ((x + y) & 3) === 0) col = 1;
        // Soft airy shaded area beneath trend line
        if (x >= 34 && x <= 116 && y > chartYAt(x) + 4 && y <= 122) {
          const drop = clamp((y - chartYAt(x)) / 42, 0, 1);
          if (bayer(x, y) < 0.28 * (1 - drop * 0.65)) col = 1;
        }
        // Subtle crisp inner axis bottom & left ticks
        if ((y === 122 && x >= 30 && x <= 124) || (x === 31 && y >= 32 && y <= 122)) col = 1;
        dot(baseBuf, x, y, col);
      }
    }
  }

  buildCard();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const progress = (f / 38) * 4.4; // travels from node 0 -> arrowhead
    const peakLift = f >= 28 && f <= 44 ? Math.sin(((f - 28) / 16) * Math.PI) * 3.5 : 0;

    layer.set(baseBuf);

    // Build dynamic arrowhead coordinates bouncing gently at peak
    const tip = [arrowTip[0] + peakLift * 0.5, arrowTip[1] - peakLift];
    const headTri = [
      tip,
      [tip[0] - 19, tip[1] + 5],
      [tip[0] - 4, tip[1] + 20]
    ];

    // 1. Thick bold rising trend line segments with crisp white core & dark ink border
    const allPts = nodes.concat([[tip[0] - 9, tip[1] + 10]]);
    for (let i = 0; i < allPts.length - 1; i++) {
      const a = allPts[i], b = allPts[i + 1];
      const minX = Math.floor(Math.min(a[0], b[0]) - 8);
      const maxX = Math.ceil(Math.max(a[0], b[0]) + 8);
      const minY = Math.floor(Math.min(a[1], b[1]) - 8);
      const maxY = Math.ceil(Math.max(a[1], b[1]) + 8);
      const segGlow = clamp(1 - Math.abs(progress - (i + 0.5)) * 1.15, 0, 1);

      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const d = distSeg(x, y, a[0], a[1], b[0], b[1]);
          if (d <= 3.1) {
            // Crisp white pulsing highlight core when progress wave passes!
            dot(layer, x, y, segGlow > 0.35 || bayer(x, y) < 0.42 ? 2 : 1);
          } else if (d <= 5.6) {
            dot(layer, x, y, 1);
          }
        }
      }
    }

    // 2. Bold chunky upward-right arrowhead
    for (let y = 24; y <= 66; y++) {
      for (let x = 96; x <= 134; x++) {
        if (inPoly(x, y, headTri)) {
          // Determine interior vs thick ink border
          let border = false;
          for (let k = 0; k < 3; k++) {
            const p0 = headTri[k], p1 = headTri[(k + 1) % 3];
            if (distSeg(x, y, p0[0], p0[1], p1[0], p1[1]) < 2.2) border = true;
          }
          dot(layer, x, y, border ? 1 : peakLift > 0.8 || bayer(x, y) < 0.5 ? 2 : 1);
        }
      }
    }

    // 3. Round node points popping slightly as pulse reaches each vertex
    for (let k = 0; k < nodes.length; k++) {
      const [nx, ny] = nodes[k];
      const nPop = clamp(1 - Math.abs(progress - k) * 1.4, 0, 1);
      const outerR = 6.8 + nPop * 2.2;
      const innerR = 3.8 + nPop * 1.4;
      for (let oy = -10; oy <= 10; oy++) {
        for (let ox = -10; ox <= 10; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= innerR) dot(layer, nx + ox, ny + oy, nPop > 0.2 ? 2 : (ox + oy < 1 ? 2 : 1));
          else if (d <= outerR) dot(layer, nx + ox, ny + oy, 1);
        }
      }
    }

    // Sparkle star above arrow peak
    if (peakLift > 0.9) {
      drawSparkle(layer, tip[0] - 4, tip[1] - 4, Math.round(5.5 * (peakLift / 3.5)));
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
return ui_line_chart_up_mono;
},
function(){
const ui_cloud_error_mono = (() => {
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

  function roundedRectSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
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

  // Plump fluffy multi-lobe cloud SDF (precomputed into static buffer once!)
  function cloudSDF(x, y) {
    const d1 = Math.hypot(x - 67, y - 55) - 29; // main high left-center puff
    const d2 = Math.hypot(x - 101, y - 66) - 22; // right shoulder puff
    const d3 = Math.hypot(x - 39, y - 80) - 22; // left puff
    const d4 = Math.hypot(x - 117, y - 86) - 20; // right flank puff
    const dBase = roundedRectSDF(x, y, 78, 88, 56, 18, 17); // plump rounded cloud base
    return Math.min(d1, d2, d3, d4, dBase);
  }

  const cloudMask = new Uint8Array(N);
  for (let y = 20; y <= 116; y++) {
    for (let x = 10; x <= 146; x++) {
      const d = cloudSDF(x, y);
      if (d > 0) continue;
      let col = 2;
      if (y > 92) {
        const den = clamp((y - 92) / 14, 0, 1) * 0.44;
        if (bayer(x, y) < den) col = 1;
      } else if (d > -7 && y > 68 && x > 72) {
        if (bayer(x, y) < 0.24) col = 1;
      }
      const cDist = Math.abs(Math.hypot(x - 67, y - 55) - 28.5);
      if (cDist < 1.35 && x > 85 && y > 47 && y < 65) col = 1;
      cloudMask[y * S + x] = col;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ang = (f / 36) * Math.PI * 2;
    // Two anxious little shiver bursts per loop
    let shiver = 0;
    if (f >= 4 && f < 12) {
      shiver = Math.round(Math.sin((f - 4) * 2.3) * 2.5);
    } else if (f >= 22 && f < 29) {
      shiver = Math.round(Math.sin((f - 22) * 2.4) * 2.0);
    }
    const pulse = 0.5 + 0.5 * Math.sin(ang * 2);
    const badgeR = 25 + pulse * 3.2;

    layer.fill(0);

    // 1. Copy precomputed fluffy cloud shifted horizontally by shiver
    for (let y = 20; y <= 116; y++) {
      const row = y * S;
      for (let x = 10; x <= 146; x++) {
        const v = cloudMask[row + x];
        if (v) {
          const tx = x + shiver;
          if (tx >= 2 && tx <= S - 3) layer[row + tx] = v;
        }
      }
    }

    // 2. Crisp white halo separating circular alert badge from cloud
    const bx = 78;
    const by = 102;
    for (let y = Math.floor(by - badgeR - 6); y <= Math.ceil(by + badgeR + 6); y++) {
      for (let x = Math.floor(bx - badgeR - 6); x <= Math.ceil(bx + badgeR + 6); x++) {
        const d = Math.hypot(x - bx, y - by);
        if (d <= badgeR + 4.5 && d > badgeR && layer[y * S + x]) {
          dot(layer, x, y, 2);
        }
      }
    }

    // 3. Bold glossy dark-halftone circular warning stamp (red alert surrogate)
    for (let y = Math.floor(by - badgeR - 1); y <= Math.ceil(by + badgeR + 1); y++) {
      for (let x = Math.floor(bx - badgeR - 1); x <= Math.ceil(bx + badgeR + 1); x++) {
        const dx = x - bx, dy = y - by;
        const d = Math.hypot(dx, dy);
        if (d > badgeR) continue;
        if (d > badgeR - 2.3) {
          dot(layer, x, y, 1);
          continue;
        }
        const nx = dx / badgeR, ny = dy / badgeR;
        const rimArc = d > badgeR - 7.5 && d < badgeR - 4.8 && nx < -0.35 && ny < -0.35;
        let col = 1;
        if (rimArc) col = 2; // subtle outer-rim specular arc clear of the exclamation mark
        else col = bayer(x, y) < 0.08 ? 2 : 1; // deep high-contrast alert fill
        dot(layer, x, y, col);
      }
    }

    // 4. Ultra-crisp bold white exclamation mark (`!`) centered cleanly in warning badge
    for (let y = by - 15; y <= by + 3; y++) {
      const t = (y - (by - 15)) / 18;
      const halfW = 4.2 - t * 1.1;
      for (let x = Math.floor(bx - halfW); x <= Math.ceil(bx + halfW); x++) {
        const topRound = y < by - 11 ? Math.hypot(x - bx, y - (by - 11)) <= 4.2 : true;
        const botRound = y > by ? Math.hypot(x - bx, y - by) <= 3.1 : true;
        if (topRound && botRound) dot(layer, x, y, 2);
      }
    }
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -5; ox <= 5; ox++) {
        if (ox * ox + oy * oy <= 16.5) dot(layer, bx + ox, by + 12 + oy, 2);
      }
    }

    // Pulsing warning accent ticks flanking the error badge
    if (pulse > 0.55) {
      const r0 = badgeR + 6;
      const r1 = badgeR + 10 + Math.round(pulse * 2.5);
      for (const a of [0.2, 2.94, 0.55, 2.59]) {
        thickLine(layer, bx + Math.cos(a) * r0, by + Math.sin(a) * r0, bx + Math.cos(a) * r1, by + Math.sin(a) * r1, 1.3, 1);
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
return ui_cloud_error_mono;
}
]);
