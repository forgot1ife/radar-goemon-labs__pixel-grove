window.pixelBatch("8951-16bit",[
function(){
const nat_red_tulip_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Lush ruby-scarlet tulip petals
    R0: "#5e0e29", R1: "#961830", R2: "#d6293a", R3: "#fa5550", R4: "#ff9b87", R5: "#ffe0d4",
    // Fresh waxy green stem & leaves
    G0: "#14422c", G1: "#1f6e3f", G2: "#39a34c", G3: "#75d45b", G4: "#c9f78a",
    // Dewdrop gleam
    D0: "#9ce6ff", D1: "#ffffff",
    // Tiny root soil base
    T0: "#38211b", T1: "#613a2a", T2: "#8a573d"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.35;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col);
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // Sweeping thick tapered leaf blade built along quadratic curve
  function drawLeaf(x0, y0, cx0, cy0, x1, y1, maxW, flipLight) {
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const omt = 1 - t;
      const mx = omt * omt * x0 + 2 * omt * t * cx0 + t * t * x1;
      const my = omt * omt * y0 + 2 * omt * t * cy0 + t * t * y1;
      const tx = 2 * omt * (cx0 - x0) + 2 * t * (x1 - cx0);
      const ty = 2 * omt * (cy0 - y0) + 2 * t * (y1 - cy0);
      const len = Math.sqrt(tx * tx + ty * ty) || 1;
      const nx = -ty / len, ny = tx / len;
      const w = maxW * Math.sin(Math.pow(t, 0.72) * Math.PI);
      for (let s = -w; s <= w; s += 0.65) {
        const u = s / Math.max(0.5, w);
        const side = flipLight ? -u : u;
        let col = C.G2;
        if (Math.abs(u) < 0.14 && t < 0.8) col = C.G1; // center midrib crease
        else if (side < -0.58) col = C.G4;
        else if (side < -0.15) col = C.G3;
        else if (side > 0.55) col = C.G0;
        else if (side > 0.25) col = C.G1;
        px(mx + nx * s, my + ny * s, col);
      }
    }
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    const sway = Math.sin(ph) * 4.0;
    const leafSway = Math.sin(ph - 0.5) * 2.4;
    const baseX = 34, baseY = 58;
    const headX = baseX + sway;
    const headY = 23;
    const tilt = sway * 0.04;

    // Compact little mound of rich earth anchoring the bulb base
    outlined(() => {
      for (let y = 57; y <= 61; y++) {
        const hw = y === 57 ? 8 : (y <= 59 ? 11 : 9);
        for (let x = baseX - hw; x <= baseX + hw; x++) {
          px(x, y, y === 57 ? C.T2 : (y <= 59 ? C.T1 : C.T0));
        }
      }
      px(baseX - 9, 57, C.G2); px(baseX + 9, 57, C.G2);
    }, C.K);

    // Thick juicy curved green stem
    outlined(() => {
      const steps = 38;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = baseX + sway * t * t;
        const y = baseY - t * (baseY - (headY + 7));
        for (let dx = -2; dx <= 2; dx++) {
          if (dx === -2) px(x + dx, y, C.G3);
          else if (dx === -1) px(x + dx, y, C.G2);
          else if (dx <= 1) px(x + dx, y, t > 0.7 ? C.G0 : C.G1);
          else px(x + dx, y, C.G0);
        }
      }
    }, C.K);

    // Two broad waxy clasping tulip leaves (left & right)
    outlined(() => {
      drawLeaf(baseX - 2, baseY + 1, 14 + leafSway * 0.4, 46, 13 + leafSway, 27, 6.2, false);
    }, C.K);
    outlined(() => {
      drawLeaf(baseX + 2, baseY + 1, 52 + leafSway * 0.4, 48, 55 + leafSway * 0.9, 30, 5.8, true);
    }, C.K);

    // Plump cup-shaped ruby-red tulip head rotating subtly with breeze
    const rp = (u, v) => [
      headX + u * Math.cos(tilt) - v * Math.sin(tilt),
      headY + u * Math.sin(tilt) + v * Math.cos(tilt)
    ];

    // Inner back petal peak peeking behind front cup (dark warm depth!)
    outlined(() => {
      for (let v = -14; v <= -4; v++) {
        const t = (v + 14) / 10;
        const hw = Math.sin(t * Math.PI * 0.75) * 6.5;
        for (let u = -hw; u <= hw; u += 0.7) {
          const p = rp(u, v);
          px(p[0], p[1], u < 0 ? C.R1 : C.R0);
        }
      }
    }, C.K);

    // Left outer petal
    outlined(() => {
      for (let v = -14; v <= 10; v++) {
        const t = (v + 14) / 24;
        const left = -3.0 - Math.sin(Math.pow(t, 0.7) * Math.PI) * 10.6;
        const right = 2.5 - t * 1.2;
        const topTip = t < 0.14 ? Math.abs(Math.sin(t * 20)) : 1;
        if (topTip < 0.1) continue;
        for (let u = left; u <= right; u += 0.7) {
          const p = rp(u, v);
          const fU = (u - left) / Math.max(1, right - left);
          let col = C.R2;
          if (fU < 0.22 && t < 0.7) col = C.R4;
          else if (fU < 0.45 && t < 0.8) col = C.R3;
          else if (t > 0.82) col = C.R0;
          else if (fU > 0.78) col = C.R1;
          px(p[0], p[1], col);
        }
      }
    }, C.K);

    // Right outer petal
    outlined(() => {
      for (let v = -13; v <= 10; v++) {
        const t = (v + 13) / 23;
        const right = 3.0 + Math.sin(Math.pow(t, 0.7) * Math.PI) * 10.6;
        const left = -2.5 + t * 1.2;
        for (let u = left; u <= right; u += 0.7) {
          const p = rp(u, v);
          const fU = (u - left) / Math.max(1, right - left);
          let col = C.R1;
          if (fU > 0.75 || t > 0.80) col = C.R0;
          else if (fU < 0.35 && t < 0.6) col = C.R2;
          else if (t < 0.25) col = C.R3;
          px(p[0], p[1], col);
        }
      }
    }, C.K);

    // Hero front central overlapping plump petal
    outlined(() => {
      for (let v = -13; v <= 10; v++) {
        const t = (v + 13) / 23;
        const hw = Math.sin(Math.pow(t, 0.78) * Math.PI) * 7.8 + (t > 0.7 ? 0.8 : 0);
        for (let u = -hw; u <= hw; u += 0.7) {
          const p = rp(u, v);
          const fU = u / Math.max(1, hw);
          let col = C.R2;
          if (fU > -0.58 && fU < -0.18 && t > 0.14 && t < 0.56) col = C.R5;
          else if (fU < -0.15 && t < 0.72) col = C.R4;
          else if (fU < 0.25 && t < 0.78) col = C.R3;
          else if (fU > 0.62 || t > 0.84) col = C.R0;
          else if (fU > 0.32 || t > 0.72) col = C.R1;
          px(p[0], p[1], col);
        }
      }
    }, C.K);

    // Subtle animated glistening dewdrop resting near left leaf curve
    const dewGlow = (f % 24 < 6);
    const dwX = 16 + leafSway * 0.75, dwY = 39;
    disk(dwX, dwY, 1.3, dewGlow ? C.D1 : C.D0);
    px(dwX, dwY - 1, C.D1);
    // Tiny sparkle blink on red petal highlight
    const sp = (f - 12 + 48) % 48;
    if (sp < 7) {
      const p = rp(-3.5, -5);
      px(p[0], p[1], C.R5);
      if (sp >= 2 && sp <= 4) {
        px(p[0] - 1, p[1], C.D1); px(p[0] + 1, p[1], C.D1);
        px(p[0], p[1] - 1, C.D1); px(p[0], p[1] + 1, C.D1);
      }
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return nat_red_tulip_16bit;
},
function(){
const nat_yellow_sunflower_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Vibrant sunny sunflower petals
    Y0: "#a85610", Y1: "#d98216", Y2: "#f7b51e", Y3: "#ffe140", Y4: "#fff8a6",
    // Rich chocolate-brown seed center
    B0: "#2e1614", B1: "#4d261a", B2: "#733c22", B3: "#9e5c30",
    // Sturdy emerald stem & broad leaves
    G0: "#144029", G1: "#216b3b", G2: "#3b9c48", G3: "#73cf59", G4: "#c0f587",
    // Sparkling sunlight accent
    W0: "#ffffff"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.35;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col);
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function drawPetal(cx, cy, ang, r0, r1, maxW, isBack) {
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const nx = -sin, ny = cos;
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const r = r0 + (r1 - r0) * t;
      const w = maxW * Math.sin(Math.pow(t, 0.72) * Math.PI);
      for (let s = -w; s <= w; s += 0.65) {
        const x = cx + cos * r + nx * s;
        const y = cy + sin * r + ny * s;
        let col;
        if (isBack) {
          col = t < 0.25 ? C.Y0 : (Math.abs(s) < w * 0.45 && t > 0.45 ? C.Y2 : C.Y1);
        } else {
          if (t < 0.22) col = C.Y1;
          else if (s < -w * 0.3 && t > 0.3) col = C.Y4;
          else if (Math.abs(s) < w * 0.55) col = C.Y3;
          else col = C.Y2;
        }
        px(x, y, col);
      }
    }
  }

  function drawBroadLeaf(sx, sy, dir, sway) {
    const steps = 26;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = sx + dir * t * 14 + sway * t * 0.5;
      const y = sy - Math.sin(t * Math.PI * 0.75) * 4.5 + t * 2.5;
      const w = 5.0 * Math.sin(Math.pow(t, 0.68) * Math.PI);
      for (let dy = -w; dy <= w; dy += 0.65) {
        let col = C.G2;
        if (Math.abs(dy) < 0.65) col = C.G1; // leaf center vein
        else if (dy < -w * 0.4) col = C.G4;
        else if (dy < 0) col = C.G3;
        else if (dy > w * 0.55) col = C.G0;
        px(x, y + dy, col);
      }
    }
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    const sway = Math.sin(ph) * 2.8;
    const rot = Math.sin(ph) * 0.08;
    const baseX = 34, baseY = 61;
    const headX = baseX + sway;
    const headY = 26;

    // Thick sturdy emerald stem curving gently
    outlined(() => {
      for (let i = 0; i <= 36; i++) {
        const t = i / 36;
        const x = baseX + sway * t * t;
        const y = baseY - t * (baseY - (headY + 8));
        for (let dx = -2.2; dx <= 2.2; dx += 0.7) {
          if (dx < -0.9) px(x + dx, y, C.G3);
          else if (dx < 0.5) px(x + dx, y, C.G2);
          else px(x + dx, y, t > 0.72 ? C.G0 : C.G1);
        }
      }
      // Small grass ground flare at stem base
      px(baseX - 4, baseY, C.G2); px(baseX - 3, baseY - 1, C.G3);
      px(baseX + 4, baseY, C.G1); px(baseX + 3, baseY - 1, C.G2);
    }, C.K);

    // Two wide cheerful sunflower leaves flanking stem
    outlined(() => {
      drawBroadLeaf(baseX - 1 + sway * 0.16, 49, -1, sway);
      drawBroadLeaf(baseX + 1 + sway * 0.25, 45, 1, sway);
    }, C.K);

    // Back ring of warm amber-gold petals (offset between front petals!)
    outlined(() => {
      const count = 12;
      for (let i = 0; i < count; i++) {
        const a = rot + ((i + 0.5) * Math.PI * 2) / count;
        drawPetal(headX, headY, a, 7.5, 19.2, 3.6, true);
      }
    }, C.K);

    // Front ring of blazing sunny golden petals
    outlined(() => {
      const count = 12;
      for (let i = 0; i < count; i++) {
        const a = rot + (i * Math.PI * 2) / count;
        drawPetal(headX, headY, a, 7.0, 20.0, 3.8, false);
      }
    }, C.K);

    // Rich plump textured chocolate-brown seed center disk
    outlined(() => {
      disk(headX, headY, 9.2, (x, y, dx, dy) => {
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > 7.8) {
          return dx + dy < 0 ? C.B3 : C.B1;
        }
        // Crisscross phyllotaxis seed dot pattern!
        const seed = ((Math.round(dx + 10) + Math.round(dy + 10)) & 1) &&
                     ((Math.round(dx - dy + 20) & 3) === 0);
        if (dx < -1 && dy < -1) return seed ? C.B3 : C.B2;
        if (dx > 2 || dy > 2) return seed ? C.B1 : C.B0;
        return seed ? C.B2 : C.B1;
      });
      // Warm rim pollen flecks around seed disk top-left
      for (let i = 0; i < 10; i++) {
        const a = rot + i * (Math.PI * 2) / 10;
        if (Math.sin(a) < 0.3) {
          px(headX + Math.cos(a) * 8.2, headY + Math.sin(a) * 8.2, C.Y3);
        }
      }
    }, C.K);

    // Gentle sunny sparkle glints blinking around blossom crown
    const gl = (at, x, y) => {
      const d = (f - at + 48) % 48;
      if (d < 8) {
        px(x, y, C.W0);
        if (d >= 2 && d <= 5) {
          px(x - 1, y, C.Y4); px(x + 1, y, C.Y4);
          px(x, y - 1, C.Y4); px(x, y + 1, C.Y4);
        }
      }
    };
    gl(6, headX - 18, headY - 11);
    gl(28, headX + 18, headY - 7);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return nat_yellow_sunflower_16bit;
},
function(){
const nat_white_daisy_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Pure white marguerite petals with soft cool sky-lavender shadow
    P0: "#8c9ec4", P1: "#bdcce6", P2: "#e3ecf7", P3: "#ffffff",
    // Bright cheerful sunny yellow pollen heart
    Y0: "#a85a0c", Y1: "#e09418", Y2: "#ffc82e", Y3: "#fff078", Y4: "#fffad4",
    // Fresh delicate stem & notched daisy leaves
    G0: "#14422c", G1: "#216e3d", G2: "#3ca64f", G3: "#7ee063", G4: "#ccfa91"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.35;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col);
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // Slender delicate marguerite petal radiating from center
  function daisyPetal(cx, cy, ang, r0, r1, wMax, back) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      const r = r0 + (r1 - r0) * t;
      // Gently widens toward tip then rounds smoothly
      const w = wMax * Math.sin(Math.pow(t, 0.85) * Math.PI) * (0.72 + 0.35 * t);
      for (let s = -w; s <= w; s += 0.6) {
        const x = cx + ca * r + nx * s;
        const y = cy + sa * r + ny * s;
        let col;
        if (back) {
          col = t < 0.3 ? C.P0 : (t < 0.72 ? C.P1 : C.P2);
        } else {
          if (t < 0.24) col = C.P1;
          else if (Math.abs(s) > w * 0.68 && sa > 0.2) col = C.P1;
          else if (t < 0.45 && sa > 0.3) col = C.P2;
          else col = C.P3;
        }
        px(x, y, col);
      }
    }
  }

  // Feathery slightly notched daisy leaf sprouting off stem
  function sprigLeaf(ox, oy, dir, sway) {
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = ox + dir * t * 14 + sway * t * 0.5;
      const y = oy - Math.sin(t * Math.PI * 0.7) * 5.2 + t * 1.5;
      const lobe = 1 + 0.38 * Math.sin(t * Math.PI * 5);
      const w = 2.6 * Math.sin(t * Math.PI) * lobe;
      for (let dy = -w; dy <= w; dy += 0.65) {
        px(x, y + dy, dy < -0.5 ? C.G3 : (dy > 0.8 ? C.G0 : C.G2));
      }
    }
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    const sway = Math.sin(ph) * 3.4;
    const rot = Math.sin(ph - 0.3) * 0.09;
    const baseX = 33, baseY = 61;
    const headX = baseX + sway + 1;
    const headY = 26;

    // Slender gracefully bowed green stem
    outlined(() => {
      for (let i = 0; i <= 36; i++) {
        const t = i / 36;
        const x = baseX + sway * t * t + Math.sin(t * Math.PI) * 1.5;
        const y = baseY - t * (baseY - (headY + 6));
        for (let dx = -1.4; dx <= 1.4; dx += 0.7) {
          px(x + dx, y, dx < -0.4 ? C.G3 : (dx > 0.6 ? C.G0 : C.G2));
        }
      }
      // Tiny grass tuft anchors bottom
      px(baseX - 3, baseY, C.G2); px(baseX + 3, baseY, C.G1);
      px(baseX - 2, baseY - 2, C.G3);
    }, C.K);

    // Feathery marguerite leaves on stem
    outlined(() => {
      sprigLeaf(baseX + sway * 0.15, 50, -1, sway);
      sprigLeaf(baseX + 1 + sway * 0.25, 46, 1, sway);
    }, C.K);

    // Soft back ring of slender white petals (gives rich full fullness!)
    outlined(() => {
      const n = 7;
      for (let i = 0; i < n; i++) {
        const a = rot + ((i + 0.5) * Math.PI * 2) / n;
        daisyPetal(headX, headY, a, 5.8, 19.6, 2.9, true);
      }
    }, C.K);

    // Main bright front ring of crisp white marguerite petals (14 total petals!)
    outlined(() => {
      const n = 7;
      for (let i = 0; i < n; i++) {
        const a = rot + (i * Math.PI * 2) / n;
        daisyPetal(headX, headY, a, 5.5, 20.5, 3.0, false);
      }
    }, C.K);

    // Plump domed bright yellow daisy pollen center
    outlined(() => {
      disk(headX, headY, 6.8, (x, y, dx, dy) => {
        const d = Math.sqrt(dx * dx + dy * dy);
        const lit = (-0.42 * dx - 0.55 * dy) / 6.8 + 0.52 * (1 - d / 8);
        const dot = ((Math.round(dx + 12) + Math.round(dy + 12)) & 1) === 0;
        if (lit > 0.72) return dot ? C.Y4 : C.Y3;
        if (lit > 0.45) return C.Y2;
        if (lit > 0.22) return dot ? C.Y2 : C.Y1;
        return C.Y0;
      });
    }, C.K);

    // Soft airy sparkles drifting near pure-white petals
    const sp = (f - 10 + 48) % 48;
    if (sp < 8) {
      const sx = headX + 16, sy = headY - 12;
      px(sx, sy, C.P3);
      if (sp >= 2 && sp <= 5) {
        px(sx - 1, sy, C.Y3); px(sx + 1, sy, C.Y3);
        px(sx, sy - 1, C.Y3); px(sx, sy + 1, C.Y3);
      }
    }
    const sp2 = (f - 32 + 48) % 48;
    if (sp2 < 7) {
      const sx = headX - 15, sy = headY - 10;
      px(sx, sy, C.P3);
      if (sp2 >= 2 && sp2 <= 4) {
        px(sx - 1, sy, C.P2); px(sx + 1, sy, C.P2);
        px(sx, sy - 1, C.P2); px(sx, sy + 1, C.P2);
      }
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return nat_white_daisy_16bit;
},
function(){
const nat_four_leaf_clover_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Vibrant spring lucky clover greens
    G0: "#113d27", G1: "#1c6638", G2: "#359e44", G3: "#6ed453", G4: "#bdf578", G5: "#ebffb0",
    // Iconic pale mint chevron marking inside each leaflet
    M0: "#92eb8d",
    // Lucky golden sparkles
    Y0: "#ffbd2e", Y1: "#fff280", Y2: "#ffffff"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.35;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col);
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // Draws one plump heart-shaped clover leaflet pointing radially outward along `ang`
  function drawHeartLeaf(cx, cy, ang, len, brightBias) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Perpendicular vector
    const nx = -sa, ny = ca;
    const steps = 32;
    for (let r = 1.5; r <= len; r += 0.55) {
      const t = r / len;
      // Heart leaflet silhouette: tapers sharply at stem, swells lushly into two rounded lobes!
      let hw;
      if (t < 0.72) {
        hw = Math.pow(t / 0.72, 0.72) * (len * 0.54);
      } else {
        const u = (t - 0.72) / 0.28;
        hw = (len * 0.54) * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      }
      // Crisp heart notch dipping into outer tip center (t > 0.74)
      const notch = t > 0.74 ? ((t - 0.74) / 0.26) * (len * 0.22) : 0;
      for (let s = -hw; s <= hw; s += 0.55) {
        if (Math.abs(s) < notch) continue;
        const x = cx + ca * r + nx * s;
        const y = cy + sa * r + ny * s;
        const u = s / Math.max(0.5, hw);
        const lit = brightBias + (1 - Math.abs(u)) * 0.22 + (t - 0.35) * 0.25 + (-nx * u - ny * u) * 0.08;
        // Center vein line & iconic pale clover V-chevron stripe!
        if (Math.abs(s) < 0.55 && t > 0.12 && t < 0.72) {
          px(x, y, C.G1);
        } else if (Math.abs(t - (0.44 + Math.abs(u) * 0.14)) < 0.065 && Math.abs(u) < 0.75) {
          px(x, y, C.M0);
        } else if (lit > 0.85) {
          px(x, y, C.G4);
        } else if (lit > 0.62) {
          px(x, y, C.G3);
        } else if (lit > 0.36) {
          px(x, y, C.G2);
        } else if (lit > 0.16) {
          px(x, y, C.G1);
        } else {
          px(x, y, C.G0);
        }
      }
    }
    // Cute specular gloss dot on top-left lobe
    if (brightBias > 0.35) {
      px(cx + ca * (len * 0.74) + nx * (-len * 0.22), cy + sa * (len * 0.74) + ny * (-len * 0.22), C.G5);
    }
  }

  function sparkle(x, y, r) {
    if (r <= 0) return;
    px(x, y, C.Y2);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.Y0 : C.Y1;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    const sway = Math.sin(ph) * 2.8;
    const rot = Math.sin(ph) * 0.08 - 0.14; // slight charming natural tilt
    const hubX = 34 + sway;
    const hubY = 29;
    const baseX = 36, baseY = 61;

    // Curved tender spring stem arching down from leaf hub
    outlined(() => {
      for (let i = 0; i <= 36; i++) {
        const t = i / 36;
        const x = baseX + (hubX - baseX) * t * t + Math.sin(t * Math.PI) * 3.8;
        const y = baseY - t * (baseY - hubY);
        for (let dx = -1.6; dx <= 1.6; dx += 0.65) {
          px(x + dx, y, dx < -0.5 ? C.G3 : (dx > 0.7 ? C.G0 : C.G2));
        }
      }
      // Small diagonal base cut showing stem bottom
      px(baseX - 1, baseY, C.G3);
    }, C.K);

    // Four plump overlapping heart-shaped clover leaflets (drawn back-to-front slightly!)
    // Order: bottom-right, top-right, bottom-left, top-left hero
    const leaves = [
      { ang: rot + Math.PI * 0.25, bias: 0.22 },
      { ang: rot - Math.PI * 0.25, bias: 0.42 },
      { ang: rot + Math.PI * 0.75, bias: 0.36 },
      { ang: rot - Math.PI * 0.75, bias: 0.56 }
    ];
    for (const lf of leaves) {
      outlined(() => {
        drawHeartLeaf(hubX, hubY, lf.ang, 20.5, lf.bias);
      }, C.K);
    }

    // Crisp central node tie joining all 4 heart stems neatly
    outlined(() => {
      disk(hubX, hubY, 2.0, (x, y, dx, dy) => dx + dy < 0 ? C.G4 : C.G1);
    }, C.K);

    // Lucky golden sparkles twinkling around the four leaves!
    const tw = (at, x, y) => {
      const d = (f - at + 48) % 48;
      if (d < 8) sparkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][d]);
    };
    tw(2, 13 + sway * 0.5, 13);
    tw(14, 55 + sway * 0.5, 15);
    tw(28, 12 + sway * 0.4, 44);
    tw(38, 54 + sway * 0.4, 45);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return nat_four_leaf_clover_16bit;
},
function(){
const nat_red_mushroom_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Vibrant storybook crimson toadstool cap
    R0: "#5e0e26", R1: "#9e192f", R2: "#de2c35", R3: "#ff5c4d", R4: "#ffa894",
    // Creamy raised polka dots & fluffy stem
    W0: "#b09e94", W1: "#d9cbc0", W2: "#f5ece2", W3: "#fffcf7",
    // Mossy forest grass base cushion
    G0: "#17422a", G1: "#286e3b", G2: "#4ca64a", G3: "#8ce05e",
    // Floating fairy spore sparkles
    S0: "#fff7ad", S1: "#ffffff"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, col) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof col === "function" ? col(x, y, u, v) : col);
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    // Playful bouncy squash-and-stretch breathing!
    const bounce = Math.sin(ph * 2);
    const capDy = Math.round(bounce * 1.8);
    const stretchX = -bounce * 1.2;
    const cx = 34;

    // Compact mossy grass base patch with cute blades
    outlined(() => {
      ell(cx, 58, 17, 4.2, (x, y, u, v) => v < -0.25 ? C.G2 : (v < 0.35 ? C.G1 : C.G0));
      // Little spiky grass tufts flanking mushroom foot
      px(cx - 14, 55, C.G3); px(cx - 13, 56, C.G2); px(cx - 11, 54, C.G3);
      px(cx + 13, 55, C.G3); px(cx + 12, 56, C.G2); px(cx + 15, 56, C.G2);
    }, C.K);

    // Plump curved cream toadstool stalk (flares warmly near base!)
    outlined(() => {
      const sTop = 34 + capDy, sBot = 59;
      for (let y = sTop; y <= sBot; y++) {
        const t = (y - sTop) / (sBot - sTop);
        const bulge = 7.4 + Math.sin(t * Math.PI * 0.85) * 2.8 + (t > 0.72 ? (t - 0.72) * 5.0 : 0) - stretchX * 0.3;
        const drift = Math.sin(t * Math.PI) * 1.0;
        for (let x = Math.floor(cx + drift - bulge); x <= Math.ceil(cx + drift + bulge); x++) {
          const u = (x - (cx + drift)) / bulge;
          // Deep warm cast shadow right underneath mushroom cap rim
          if (t < 0.22) px(x, y, u < -0.3 ? C.W1 : C.W0);
          else if (u < -0.45) px(x, y, C.W3);
          else if (u < 0.15) px(x, y, C.W2);
          else if (u < 0.65) px(x, y, C.W1);
          else px(x, y, C.W0);
        }
      }
      // Cute ruffled skirt collar ring around upper stem
      const rY = 42 + Math.round(capDy * 0.7);
      for (let x = cx - 9; x <= cx + 10; x++) {
        const dip = Math.sin((x - cx) * 1.1) > 0 ? 1 : 0;
        px(x, rY + dip, x < cx ? C.W3 : C.W2);
        px(x, rY + 1 + dip, C.W1);
      }
    }, C.K);

    // Ribbed underside mushroom gills peeking cleanly under cap brim
    outlined(() => {
      const gRx = 22.8 + stretchX;
      ell(cx, 37 + capDy, gRx, 5.2, (x, y, u, v) => {
        const rib = Math.sin(u * 16) > 0.35;
        if (v < -0.35) return C.W0;
        return rib ? C.W2 : C.W1;
      });
    }, C.K);

    // Hero plump dome crimson mushroom cap with raised curved white polka spots!
    outlined(() => {
      const capCy = 36 + capDy;
      const rx = 24.5 + stretchX;
      const ry = 21.5 - bounce * 1.1;
      for (let y = Math.floor(capCy - ry); y <= Math.ceil(capCy + 3); y++) {
        const v = (y - capCy) / ry;
        if (v < -1 || v > 0.16) continue;
        // Slight scalloped flare right at outer cap brim
        const hw = rx * Math.sqrt(Math.max(0, 1 - v * v * 0.94)) * (v > -0.1 ? 1.03 : 1);
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (Math.abs(u) > 1) continue;
          const z = Math.sqrt(Math.max(0, 1 - u * u * 0.75 - v * v * 0.65));
          const lit = -0.38 * u - 0.54 * v + 0.52 * z;
          if (v > 0.02) px(x, y, u < -0.2 ? C.R1 : C.R0);
          else if (lit > 0.88 && u < 0.05) px(x, y, C.R4);
          else if (lit > 0.66) px(x, y, C.R3);
          else if (lit > 0.40) px(x, y, C.R2);
          else if (lit > 0.18) px(x, y, C.R1);
          else px(x, y, C.R0);
        }
      }
      // Raised creamy-white polka dots conforming spherically across the red dome!
      const spots = [
        [cx - 3, 21 + capDy, 4.4, 3.6, true],
        [cx - 15, 29 + capDy, 3.5, 4.1, true],
        [cx + 12, 24 + capDy, 4.2, 3.4, false],
        [cx + 5, 32 + capDy, 3.8, 3.0, false],
        [cx - 8, 34 + capDy, 2.8, 2.2, true],
        [cx + 18, 33 + capDy, 2.3, 2.8, false]
      ];
      for (const [sx, sy, srx, sry, bright] of spots) {
        ell(sx, sy, srx, sry, (x, y, u, v) => {
          if (v > 0.65) return C.W0;
          if (bright && u < 0.25 && v < 0.2) return C.W3;
          return v < -0.1 ? C.W2 : C.W1;
        });
      }
    }, C.K);

    // Floating fairy spore particles bobbing gently upward around cap
    const spores = [
      { ox: 12, oy: 42, off: 0 },
      { ox: 55, oy: 40, off: 12 },
      { ox: 16, oy: 24, off: 24 },
      { ox: 52, oy: 22, off: 36 }
    ];
    for (const sp of spores) {
      const t = ((f + sp.off) % 48) / 48;
      const sx = sp.ox + Math.sin(t * Math.PI * 4) * 2.2;
      const sy = sp.oy - t * 14;
      if (t > 0.08 && t < 0.90) {
        px(sx, sy, t > 0.35 && t < 0.65 ? C.S1 : C.S0);
        if (t > 0.42 && t < 0.58) {
          px(sx - 1, sy, C.S0); px(sx + 1, sy, C.S0);
          px(sx, sy - 1, C.S0); px(sx, sy + 1, C.S0);
        }
      }
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return nat_red_mushroom_16bit;
},
function(){
const nat_crystal_cluster_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Rock base slate-purple
    R0: "#2e283b", R1: "#4a425c", R2: "#6e6582", R3: "#978fab",
    // Translucent cyan / aqua / ice-white crystal facets
    C0: "#193f78", C1: "#2369ad", C2: "#39a2db", C3: "#75d9f5", C4: "#c7f5ff", C5: "#ffffff",
    // Subtle inner lavender-blue crystal tint for depth
    V0: "#294d8f", V1: "#5890d9"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, col) {
    let lo = S, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.02;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof col === "function" ? col(x, y) : col);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // Draws one faceted hexagonal crystal prism oriented by base center, angle, length, half-width
  function drawCrystal(bx, by, ang, len, hw, flashPhase) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const pt = (along, perp) => [bx + ca * along + nx * perp, by + sa * along + ny * perp];
    const shoulder = len * 0.72;
    const tip = pt(len, 0);
    const sL = pt(shoulder, -hw);
    const sR = pt(shoulder, hw);
    const sM = pt(shoulder + len * 0.06, -hw * 0.14); // front vertical ridge crest
    const bL = pt(0, -hw * 0.92);
    const bR = pt(0, hw * 0.92);
    const bM = pt(0, -hw * 0.12);

    const flash = flashPhase >= 0 && flashPhase < 8;
    const peak = flashPhase >= 2 && flashPhase <= 4;

    outlined(() => {
      // Left sunlit crystal facet
      poly([bL, sL, sM, bM], (x, y) => {
        if (peak) return C.C5;
        if (flash) return C.C4;
        return ((x + y) % 9 === 0) ? C.C4 : C.C3;
      });
      // Right deeper sapphire-aqua shadow facet
      poly([bM, sM, sR, bR], (x, y) => {
        if (flash) return C.C2;
        return (y > by - len * 0.25) ? C.C0 : C.C1;
      });
      // Subtle translucent highlight band inside mid-right plane
      if (hw >= 4.5) {
        const i1 = pt(len * 0.28, hw * 0.3);
        const i2 = pt(len * 0.56, hw * 0.52);
        seg(i1[0], i1[1], i2[0], i2[1], flash ? C.C3 : C.V1);
      }
      // Termination crown left pyramid facet (super crisp white-aqua!)
      poly([sL, tip, sM], peak ? C.C5 : C.C4);
      // Termination crown right facet
      poly([sM, tip, sR], flash ? C.C3 : C.C2);
      // Sharp glowing inner vertical ridge highlight
      seg(bM[0], bM[1], sM[0], sM[1], C.C5);
      seg(sM[0], sM[1], tip[0], tip[1], C.C5);
      // Outer left rim bevel
      seg(bL[0], bL[1], sL[0], sL[1], C.C4);
      seg(sL[0], sL[1], tip[0], tip[1], C.C5);
    }, C.K);
    return tip;
  }

  function star(x, y, r) {
    if (r <= 0) return;
    px(x, y, C.C5);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.C3 : C.C5;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  function render(f) {
    buf.fill(0);
    // Back secondary crystals radiating outward behind hero spike
    const tipBL = drawCrystal(27, 49, -Math.PI * 0.67, 30, 5.8, (f - 6 + 48) % 48);
    const tipBR = drawCrystal(45, 50, -Math.PI * 0.33, 28, 5.5, (f - 30 + 48) % 48);

    // Tall hero central hexagonal crystal prism
    const tipMid = drawCrystal(35, 51, -Math.PI * 0.51, 38, 7.2, (f - 18 + 48) % 48);

    // Foreground flanking smaller angular shards
    const tipFL = drawCrystal(23, 53, -Math.PI * 0.78, 19, 4.1, (f - 0 + 48) % 48);
    const tipFR = drawCrystal(48, 54, -Math.PI * 0.24, 18, 4.0, (f - 38 + 48) % 48);
    drawCrystal(38, 55, -Math.PI * 0.42, 15, 4.0, (f - 24 + 48) % 48);

    // Chunky faceted slate-purple mineral rock base holding crystal cluster
    outlined(() => {
      poly([
        [12, 57], [17, 51], [24, 49], [36, 48], [48, 49],
        [55, 52], [60, 57], [54, 61], [36, 62], [18, 61]
      ], (x, y) => {
        if (y < 52) return x < 34 ? C.R3 : C.R2;
        if (y < 56) return x < 32 ? C.R2 : C.R1;
        if (y < 60) return C.R1;
        return C.R0;
      });
      // Soft aqua bounce light glowing onto upper rock shelf directly around crystal roots!
      for (const rx of [22, 28, 35, 42, 48]) {
        px(rx, 51, C.V1); px(rx + 1, 52, C.V0);
      }
      // Crisp rocky ridge edge facets
      seg(15, 51, 24, 56, C.R3);
      seg(24, 56, 39, 57, C.R0);
      seg(48, 51, 42, 56, C.R0);
    }, C.K);

    // Sequential sparkling corner glints hopping across crystal tips!
    const g = (at, p) => {
      const d = (f - at + 48) % 48;
      if (d < 9) star(p[0], p[1], [0, 1, 2, 4, 4, 3, 2, 1, 0][d]);
    };
    g(1, tipFL);
    g(7, tipBL);
    g(19, tipMid);
    g(31, tipBR);
    g(39, tipFR);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return nat_crystal_cluster_16bit;
},
function(){
const terr_grass_island_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Lush emerald floating grass plateau
    G0: "#14422a", G1: "#216e3c", G2: "#3da64a", G3: "#75d957", G4: "#c9fa8c",
    // Stratified rocky soil & underside craggy bedrock
    D0: "#361e1a", D1: "#5c3424", D2: "#8a5233", D3: "#ba7a4c", D4: "#e0a56c",
    // Tiny gray cliff stone embedded in side
    S0: "#474052", S1: "#726a80", S2: "#a8a0b5",
    // Tiny cheerful white wildflowers & grass tufts
    W0: "#e6ecf7", W1: "#ffffff", Y0: "#ffd94a"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.35;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col);
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function flower(x, y, sway) {
    px(x + sway, y - 1, C.W1);
    px(x - 1 + sway, y, C.W0); px(x + 1 + sway, y, C.W1);
    px(x + sway, y + 1, C.W0);
    px(x + sway, y, C.Y0);
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    const bob = Math.round(Math.sin(ph) * 2.8);
    const pebbleBob1 = Math.round(Math.sin(ph - 0.9) * 3.6);
    const pebbleBob2 = Math.round(Math.sin(ph + 1.2) * 3.2);
    const fSway = Math.sin(ph * 2) > 0.35 ? 1 : 0;
    const cx = 36;

    // Hovering loose bedrock shards drifting gently beneath main floating island
    outlined(() => {
      disk(21, 51 + pebbleBob1, 2.7, (x, y, dx, dy) => dy < -0.5 ? C.D2 : (dx > 0 ? C.D0 : C.D1));
      disk(50, 49 + pebbleBob2, 2.3, (x, y, dx, dy) => dy < -0.5 ? C.D2 : C.D0);
      disk(33, 60 + pebbleBob1, 1.8, (x, y, dx, dy) => dy < 0 ? C.D1 : C.D0);
    }, C.K);

    // Craggy tapering underside rocky cliff cone (stratified earthy ledges!)
    outlined(() => {
      const topY = 26 + bob;
      const botY = 55 + bob;
      const h = botY - topY;
      for (let y = topY; y <= botY; y++) {
        const t = (y - topY) / h;
        // Asymmetric jagged cliff profile narrowing toward sturdy lower point
        const cragL = Math.sin(t * 14 + 0.5) * 2.6 * (1 - t * 0.5);
        const cragR = Math.cos(t * 12 + 1.1) * 2.4 * (1 - t * 0.5);
        const baseW = 24.5 * Math.pow(1 - t, 0.72);
        const x0 = cx - baseW + cragL - 0.5;
        const x1 = cx + baseW + cragR + 0.5;
        if (x1 - x0 < 1.2) continue;
        for (let x = Math.round(x0); x <= Math.round(x1); x++) {
          const u = (x - cx) / Math.max(1, baseW);
          // Horizontal strata rock seams + deep vertical cliff cracks
          const strata = Math.abs(Math.sin(t * 11 + u * 1.4)) < 0.12;
          const crack = (Math.abs(u + 0.25) < 0.08 && t > 0.15 && t < 0.72) ||
                        (Math.abs(u - 0.35) < 0.07 && t > 0.25 && t < 0.65);
          if (t < 0.14) px(x, y, C.D0); // cast shadow under overhanging turf lip
          else if (strata || crack) px(x, y, C.D0);
          else if (u < -0.52 && t < 0.55) px(x, y, C.D3);
          else if (u < -0.10) px(x, y, t < 0.4 ? C.D3 : C.D2);
          else if (u < 0.45) px(x, y, t < 0.55 ? C.D2 : C.D1);
          else px(x, y, C.D0);
        }
      }
      // Subtle embedded gray cliff boulders
      disk(27, 36 + bob, 2.5, (x, y, dx, dy) => dx + dy < -0.5 ? C.S2 : (dy > 0.8 ? C.S0 : C.S1));
      disk(44, 38 + bob, 2.2, (x, y, dx, dy) => dy < 0 ? C.S1 : C.S0);
    }, C.K);

    // Thick overhanging emerald-green grass plateau with scalloped turf fringe
    outlined(() => {
      const cy = 22 + bob;
      const rx = 26.5, ry = 8.4;
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry + 5); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx;
          if (Math.abs(u) > 1.0) continue;
          const topEdge = cy - ry * Math.sqrt(Math.max(0, 1 - u * u)) - (Math.abs(u) < 0.5 ? 1.2 : 0);
          // Scalloped hanging grassy fringe lip draping over cliff edge
          const drape = 2.6 * Math.abs(Math.sin(u * Math.PI * 4.5));
          const botEdge = cy + 3.2 + (1 - u * u) * 5.0 + drape * (1 - u * u * 0.3);
          if (y < topEdge || y > botEdge) continue;
          const dTop = y - topEdge;
          const dBot = botEdge - y;
          if (dTop < 1.9 && u < 0.55) px(x, y, C.G4);
          else if (dBot < 1.4) px(x, y, C.G0);
          else if (y < cy + 1.5) px(x, y, u < 0.15 ? C.G3 : C.G2);
          else px(x, y, u < -0.2 ? C.G2 : C.G1);
        }
      }
      // Cute grassy sprout blades along plateau skyline
      px(17, 16 + bob, C.G3); px(18, 15 + bob, C.G4);
      px(34, 12 + bob, C.G4); px(35, 13 + bob, C.G3);
      px(51, 15 + bob, C.G3); px(52, 16 + bob, C.G2);
      // Little smooth pebble sitting on plateau right side
      disk(48, 20 + bob, 1.8, (x, y, dx, dy) => dy < 0 ? C.S2 : C.S0);
    }, C.K);

    // Tiny joyful white wildflowers blooming on the floating meadow
    flower(23, 18 + bob, 0);
    flower(32, 22 + bob, fSway);
    flower(41, 17 + bob, 0);
    flower(28, 15 + bob, fSway);
    flower(45, 22 + bob, 0);

    // Delicate trailing sky-breeze sparkle mote beside island
    const sp = (f - 12 + 48) % 48;
    if (sp < 12) {
      const mx = 11 + sp * 0.3, my = 32 - sp * 0.5 + bob;
      px(mx, my, C.W1);
      if (sp >= 3 && sp <= 7) {
        px(mx - 1, my, C.G4); px(mx + 1, my, C.G4);
      }
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return terr_grass_island_16bit;
},
function(){
const terr_sandy_beach_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Golden sunlit sand & wet tide-line sand
    A0: "#7a4c26", A1: "#b37639", A2: "#e0a54e", A3: "#f7cd6d", A4: "#ffeb9e",
    // Damp wet shoreline sand stripe
    W0: "#996030", W1: "#c78644",
    // Clear tropical cyan/aqua ocean shallows & deep sea edge
    S0: "#0e4370", S1: "#166fa8", S2: "#2ca3db", S3: "#6cd9f5", S4: "#b8f4ff",
    // Sparkling white foam lace
    F0: "#e3f8ff", F1: "#ffffff",
    // Cute spiral seashell (conch peach & cream)
    H0: "#8c3d42", H1: "#d96f66", H2: "#ffa88f", H3: "#ffe5cf",
    // Small coral starfish peeking near tide
    T0: "#b8352c", T1: "#f56747", T2: "#ffb58a"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.35;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col);
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    // Smooth sinusoidal tide washing back and forth along shoreline!
    const tide = Math.sin(ph) * 4.5;
    const foamShift = Math.sin(ph - 0.35) * 4.5;
    const cx = 36, cy = 32;
    const rx = 28.0, ry = 16.5;

    // Rounded isometric beach-and-ocean slice cutaway block
    outlined(() => {
      // Top surface ellipse (golden sandy shore upper-left, crystal water lower-right)
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry + 11); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx;
          const vTop = (y - cy) / ry;
          const topDist = u * u + vTop * vTop;

          // Thickness cross-section side slab beneath the front edge!
          const sideBottomY = cy + ry * Math.sqrt(Math.max(0, 1 - u * u)) + 9.5;
          const frontEdgeY = cy + ry * Math.sqrt(Math.max(0, 1 - u * u));

          if (topDist <= 1.0) {
            // Diagonal sweeping shoreline coordinate (increases toward sea lower-right)
            const waveCurve = Math.sin(u * 4.8 + ph * 0.5) * 1.9 + Math.cos(u * 9.0 - ph) * 0.7;
            const shorePos = (x - 36) * 0.52 + (y - 32) * 0.85 + waveCurve;
            const foamEdge = 1.5 - foamShift;
            const wetEdge = -4.2;

            if (shorePos < wetEdge) {
              // Dry warm sunlit golden sand with gentle wind-blown ripple lines
              const ripple = Math.sin((x * 0.35 + y * 0.8)) > 0.65;
              const speck = ((x * 13 + y * 7) % 17 === 0);
              if (y < cy - 7 && u < 0.25) px(x, y, speck ? C.A2 : C.A4);
              else if (ripple) px(x, y, C.A2);
              else if (speck) px(x, y, C.A4);
              else px(x, y, C.A3);
            } else if (shorePos < foamEdge) {
              // Damp darker tide-line sand (shows where water just washed!)
              const dampEdge = shorePos < wetEdge + 2.2;
              px(x, y, dampEdge ? C.W1 : C.W0);
            } else if (shorePos < foamEdge + 2.6) {
              // Crisp lacy bubbling white surf foam crest!
              const bubble = ((x + Math.floor(f / 2)) % 5 !== 0) || (shorePos < foamEdge + 1.3);
              px(x, y, bubble ? C.F1 : C.S4);
            } else {
              // Clear turquoise sea deepening gradually outward
              const dSea = shorePos - (foamEdge + 2.6);
              const secondFoam = Math.abs(dSea - 6.0 - Math.sin(u * 6 + ph) * 1.2) < 0.85 && ((x + f) % 6 < 4);
              if (secondFoam) px(x, y, C.F0);
              else if (dSea < 3.0) px(x, y, C.S4);
              else if (dSea < 7.5) px(x, y, C.S3);
              else if (dSea < 13.0) px(x, y, C.S2);
              else px(x, y, C.S1);
            }
          } else if (y > frontEdgeY && y <= sideBottomY && Math.abs(u) <= 1.0) {
            // Cutaway geological cross-section rim (sand bank left, translucent sea glass right!)
            const dSide = y - frontEdgeY;
            const shoreCut = (x - 36) * 0.52 + (frontEdgeY - 32) * 0.85;
            if (shoreCut < 1.5 - tide * 0.4) {
              // Layered sandy earth cross section
              if (dSide < 2.2) px(x, y, C.A2);
              else if (dSide < 5.5) px(x, y, C.A1);
              else px(x, y, C.A0);
            } else {
              // Translucent ocean cutaway wall with sandy seabed floor strip at bottom
              if (dSide > 7.2) px(x, y, C.A0);
              else if (dSide < 1.6) px(x, y, C.S3);
              else if (dSide < 4.5) px(x, y, C.S1);
              else px(x, y, C.S0);
            }
          }
        }
      }
    }, C.K);

    // Cute spiral peach-and-cream conch seashell resting cleanly on golden sand!
    outlined(() => {
      disk(22, 27, 4.1, (x, y, dx, dy) => {
        const d = Math.sqrt(dx * dx + dy * dy);
        if (dx + dy < -1.5) return C.H3;
        if (d > 2.8 && dy > 0.6) return C.H0;
        if (Math.abs(Math.sin(dx * 0.9 - dy * 0.5)) < 0.25) return C.H0;
        return dx < 0 ? C.H2 : C.H1;
      });
      // Pointed spiral tip tail of shell
      px(26, 25, C.H1); px(27, 24, C.H0);
      px(25, 24, C.H3);
    }, C.K);

    // Cute tiny coral-orange starfish resting near the damp sand edge
    const sx = 35, sy = 22;
    outlined(() => {
      px(sx, sy, C.T2);
      px(sx, sy - 2, C.T1); px(sx, sy - 1, C.T2);
      px(sx - 2, sy, C.T1); px(sx - 1, sy, C.T1);
      px(sx + 2, sy, C.T1); px(sx + 1, sy, C.T1);
      px(sx - 1, sy + 1, C.T0); px(sx + 1, sy + 1, C.T0);
      px(sx - 2, sy + 2, C.T0); px(sx + 2, sy + 2, C.T0);
    }, C.K);

    // Twinkling sunlight reflections dancing across the clear shallow water
    const tw = (at, x, y) => {
      const d = (f - at + 48) % 48;
      if (d < 8) {
        px(x, y, C.F1);
        if (d >= 2 && d <= 5) {
          px(x - 1, y, C.S4); px(x + 1, y, C.S4);
          px(x, y - 1, C.S4); px(x, y + 1, C.S4);
        }
      }
    };
    tw(4, 46, 37);
    tw(22, 34, 41);
    tw(36, 52, 33);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return terr_sandy_beach_16bit;
},
function(){
const terr_snowy_peak_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Steep alpine rock faces (cool slate blue-charcoal shadows!)
    R0: "#262840", R1: "#3c4361", R2: "#5a6687", R3: "#8292b5",
    // Crisp high-altitude snow blanket (bright sunlit cream-white vs cool periwinkle shade)
    W0: "#7a95c4", W1: "#a9c1e6", W2: "#dbe8fa", W3: "#ffffff",
    // Flowing spindrift snow smoke trail
    S0: "#b8d2f2", S1: "#e8f3ff", S2: "#ffffff"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.35;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col);
      }
    }
  }
  function poly(pts, col) {
    let lo = S, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.02;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof col === "function" ? col(x, y) : col);
        }
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;

    // Animated wind-whipped white spindrift puffs drifting off summit peak!
    const wisps = [
      { off: 0, dy: -1, maxR: 2.3 },
      { off: 12, dy: 1, maxR: 2.8 },
      { off: 24, dy: -2, maxR: 2.1 },
      { off: 36, dy: 2, maxR: 2.5 }
    ];
    outlined(() => {
      for (const w of wisps) {
        const t = ((f + w.off) % 48) / 48;
        if (t > 0.86) continue;
        const bx = 37 + t * 23;
        const by = 13 + w.dy * t * 1.4 + Math.sin(ph * 2 + t * 5) * 1.4;
        const r = Math.max(0.7, w.maxR * Math.sin((t / 0.86) * Math.PI));
        disk(bx, by, r, (x, y, dx, dy) => dy < -0.2 ? C.S2 : (t > 0.55 ? C.S0 : C.S1));
      }
      // Fine icy trailing wisps streaking into breeze
      for (let k = 0; k < 5; k++) {
        const d = ((f + k * 9) % 48) / 48;
        px(38 + d * 24, 11 + (k % 3) * 2.5 + Math.sin(d * Math.PI * 3) * 1.5, k < 3 ? C.S2 : C.S0);
      }
    }, C.S0);

    // Secondary rugged back shoulder ridge flanking left-rear for alpine scale
    outlined(() => {
      poly([[7, 56], [19, 32], [25, 29], [34, 42], [24, 58]], (x, y) => {
        if (x < 21) return C.R2;
        return C.R1;
      });
      // Snow cap clinging to back shoulder peak
      poly([[19, 32], [25, 29], [29, 35], [25, 38], [22, 36], [18, 41], [15, 42]], (x, y) => {
        return x < 23 ? C.W2 : C.W0;
      });
    }, C.K);

    // Main dramatic towering alpine snow mountain peak!
    outlined(() => {
      const peakX = 36, peakY = 12;
      // Full rocky pyramid silhouette with subtle craggy ridge breaks
      const silhouette = [
        [9, 59], [18, 43], [27, 29], [peakX, peakY],
        [44, 27], [54, 42], [63, 58], [56, 61], [36, 62], [16, 61]
      ];
      poly(silhouette, (x, y) => {
        // Dramatic zig-zag sunlit/shaded center spine running down from peak!
        const ridgeX = peakX + Math.sin((y - peakY) * 0.14) * 2.8;
        const leftLit = x < ridgeX;
        const gully = Math.abs(Math.sin((x - ridgeX) * 0.35 + y * 0.18)) < 0.14;
        if (leftLit) {
          if (y > 54) return C.R1;
          return gully ? C.R1 : (x < ridgeX - 8 ? C.R3 : C.R2);
        } else {
          return gully ? C.R0 : (y > 50 ? C.R0 : C.R1);
        }
      });

      // Lower rocky snow drift ridges hugging mountain foot creases
      poly([[13, 58], [22, 50], [26, 56], [20, 60]], C.W1);
      poly([[46, 52], [58, 56], [54, 60], [43, 58]], C.W0);

      // Thick sunlit left-side snow blanket & crisp blue-shadowed right snow slope!
      for (let y = peakY; y <= 44; y++) {
        const t = (y - peakY) / (44 - peakY);
        const ridgeX = peakX + Math.sin((y - peakY) * 0.14) * 2.8;
        const leftX = peakX - t * 21.0;
        const rightX = peakX + t * 19.5;
        for (let x = Math.round(leftX); x <= Math.round(rightX); x++) {
          const u = (x - leftX) / Math.max(1, rightX - leftX);
          // Deep jagged dripping snow tongues clinging down rocky ridges!
          const tongue = 0.56 + 0.34 * Math.sin(u * Math.PI * 5.2 + 0.4) + 0.14 * Math.cos(u * Math.PI * 11);
          if (t > tongue) continue;
          // Distinct dark blue crisp cast line where rock meets snow overhang bottom
          const nearEdge = (tongue - t) < 0.055;
          if (x < ridgeX) {
            if (nearEdge) px(x, y, C.W1);
            else if (u < 0.34 || t < 0.36) px(x, y, C.W3);
            else px(x, y, C.W2);
          } else {
            if (nearEdge) px(x, y, C.W0);
            else if (t < 0.25 && x < ridgeX + 4) px(x, y, C.W2);
            else px(x, y, u > 0.72 ? C.W0 : C.W1);
          }
        }
      }
      // Subtle sunlit crest highlight lining upper-left alpine edge
      for (let i = 0; i < 16; i++) {
        const pxEdge = peakX - i * 0.78;
        const pyEdge = peakY + i * 1.15;
        px(pxEdge, pyEdge, C.W3);
      }
    }, C.K);

    // Subtle alpine sunlit diamond glints shimmering on white snow slope
    const gl = (at, x, y) => {
      const d = (f - at + 48) % 48;
      if (d < 8) {
        px(x, y, C.W3);
        if (d >= 2 && d <= 5) {
          px(x - 1, y, C.W2); px(x + 1, y, C.W2);
          px(x, y - 1, C.W2); px(x, y + 1, C.W2);
        }
      }
    };
    gl(8, 29, 25);
    gl(30, 34, 17);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return terr_snowy_peak_16bit;
},
function(){
const terr_volcano_mini_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Basalt dark volcanic rock slopes
    R0: "#241921", R1: "#3d282c", R2: "#5c3c3a", R3: "#825649",
    // Warm orange reflected lava rim-lighting on rock crater lip
    RG: "#b84425",
    // Molten glowing crater magma & flowing lava stream
    L0: "#8f1320", L1: "#d62d1e", L2: "#ff7221", L3: "#ffc836", L4: "#fff8a6",
    // Billowing volcanic ash smoke puffs (cool gray-plum + warm bottom glow!)
    M0: "#4d4554", M1: "#756d7d", M2: "#a8a0b0", M3: "#dcd6e3",
    MW: "#d9927a"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.35;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col);
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    // Rhythmic magma breathing glow intensity
    const pulse = (Math.sin(ph * 2) + 1) * 0.5;
    const hot = pulse > 0.55;
    const cx = 36;

    // Billowing volcanic smoke puffs rising & drifting slightly right in smooth loop!
    outlined(() => {
      const puffs = [
        { off: 0, drift: 8 },
        { off: 12, drift: 11 },
        { off: 24, drift: 6 },
        { off: 36, drift: 13 }
      ];
      for (const p of puffs) {
        const t = ((f + p.off) % 48) / 48;
        const sx = cx + Math.pow(t, 1.1) * p.drift + Math.sin(t * Math.PI * 4) * 1.4;
        const sy = 31 - t * 20;
        const sr = 3.2 + Math.sin(t * Math.PI) * 3.8;
        if (t > 0.90) continue;
        disk(sx, sy, sr, (x, y, dx, dy) => {
          // Warm firelight reflected onto bottom of rising lowest smoke puffs!
          if (t < 0.35 && dy > sr * 0.25 && hot) return C.MW;
          if (dy < -sr * 0.32 && dx < sr * 0.25) return C.M3;
          if (dy < sr * 0.15) return C.M2;
          if (dx > sr * 0.38 || dy > sr * 0.45) return C.M0;
          return C.M1;
        });
      }
    }, C.K);

    // Conical dark volcanic mountain body with jagged erosion ridges
    outlined(() => {
      const topY = 31, botY = 61;
      for (let y = topY; y <= botY; y++) {
        const t = (y - topY) / (botY - topY);
        // Dramatic flared volcanic concave silhouette
        const hw = 10.5 + Math.pow(t, 0.85) * 18.0;
        const xL = cx - hw, xR = cx + hw;
        const botRound = 61.5 - Math.pow((Math.abs(cx - cx)) / 28, 2) * 3;
        if (y > botRound) continue;
        for (let x = Math.round(xL); x <= Math.round(xR); x++) {
          const u = (x - cx) / hw;
          // Rounded curved lower base so cone feels like a chunky 3D miniature diorama
          if (y > 57 && Math.abs(u) > 1 - (y - 57) * 0.08) continue;
          // Eroded radial basalt ridges running down cone flanks
          const gully = Math.sin(u * 13.5 + t * 1.1) > 0.55;
          if (y < 34 && Math.abs(u) < 0.9 && hot) {
            px(x, y, C.RG);
          } else if (u < -0.35) {
            px(x, y, gully ? C.R1 : (y < 46 ? C.R3 : C.R2));
          } else if (u < 0.25) {
            px(x, y, gully ? C.R1 : C.R2);
          } else {
            px(x, y, gully ? C.R0 : (u > 0.65 ? C.R0 : C.R1));
          }
        }
      }
      // Subtle rounded rocky base foot mound on bottom front
      for (let x = cx - 22; x <= cx + 22; x++) {
        const u = (x - cx) / 22;
        if (Math.abs(u) < 0.98) px(x, 61, C.R0);
      }
    }, C.K);

    // Wide jagged crater rim & bubbling crimson-orange-yellow molten lava pool!
    outlined(() => {
      const cy = 32;
      for (let y = cy - 4; y <= cy + 4; y++) {
        for (let x = cx - 10; x <= cx + 10; x++) {
          const u = (x - cx) / 10, v = (y - cy) / 3.8;
          if (u * u + v * v > 1.0) continue;
          const swirl = Math.sin(u * 4.5 + ph * 2) * 0.35;
          const d = Math.sqrt(u * u + v * v) + swirl * 0.2;
          if (d < (hot ? 0.42 : 0.25)) px(x, y, C.L4);
          else if (d < (hot ? 0.68 : 0.52)) px(x, y, C.L3);
          else if (d < 0.86) px(x, y, C.L2);
          else px(x, y, C.L1);
        }
      }
      // Jagged basalt rock teeth framing front edge of crater rim
      px(cx - 8, cy + 3, C.R1); px(cx - 4, cy + 4, C.R2);
      px(cx + 3, cy + 4, C.R1); px(cx + 7, cy + 3, C.R0);
    }, C.K);

    // Dramatic molten lava stream oozing down front fissure!
    const drip = (f % 16) / 16;
    for (let j = 0; j <= 19; j++) {
      const t = j / 19;
      const lx = cx - 2 + Math.sin(t * 7.5) * 2.2;
      const ly = 35 + j;
      const flowHot = Math.abs(t - drip) < 0.16;
      const w = t < 0.3 ? 1.8 : (t < 0.8 ? 1.2 : 1.7);
      for (let i = -Math.floor(w); i <= Math.floor(w); i++) {
        if (Math.abs(i) === Math.floor(w) && w >= 1.5) px(lx + i, ly, C.L0);
        else px(lx + i, ly, flowHot ? C.L4 : (hot && t < 0.5 ? C.L3 : C.L2));
      }
      if (j === 19) { px(lx, ly + 1, C.L1); px(lx + 1, ly + 1, C.L0); }
    }
    // Secondary shorter glowing trickle sliding down right shoulder
    for (let j = 0; j <= 10; j++) {
      const t = j / 10;
      const rx = cx + 6 + t * 3.8 + Math.sin(t * 5) * 0.8;
      const ry = 35 + j;
      px(rx, ry, (Math.abs(t - ((f + 8) % 16) / 16) < 0.2) ? C.L3 : C.L2);
      px(rx + 1, ry, C.L1);
    }

    // Tiny sizzling lava ember popping out of crater!
    const e1 = (f % 24) / 24;
    if (e1 < 0.72) {
      const ex = cx - 4 - e1 * 8;
      const ey = 29 - Math.sin((e1 / 0.72) * Math.PI) * 11;
      px(ex, ey, e1 < 0.35 ? C.L4 : C.L2);
    }
    const e2 = ((f + 12) % 24) / 24;
    if (e2 < 0.68) {
      const ex = cx + 5 + e2 * 7;
      const ey = 28 - Math.sin((e2 / 0.68) * Math.PI) * 9;
      px(ex, ey, e2 < 0.3 ? C.L3 : C.L1);
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return terr_volcano_mini_16bit;
}
]);
