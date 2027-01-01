window.pixelBatch("8861-16bit",[
function(){
const mon_ghost_lantern_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function pack(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: pack("#241526"),
    Dk: pack("#3a2232"),
    W0: pack("#a79ab3"),
    W1: pack("#c9bed1"),
    W2: pack("#e7decb"),
    W3: pack("#f8f0dc"),
    W4: pack("#fffaf0"),
    Rb: pack("#b3a198"),
    Wd0: pack("#2b1815"),
    Wd1: pack("#4f2b22"),
    Wd2: pack("#7a4630"),
    Wd3: pack("#a66742"),
    Gd0: pack("#9c631c"),
    Gd1: pack("#d99c2b"),
    Gd2: pack("#ffe070"),
    M0: pack("#240918"),
    M1: pack("#4c1228"),
    M2: pack("#751c35"),
    T0: pack("#96142e"),
    T1: pack("#d1243b"),
    T2: pack("#f24c55"),
    T3: pack("#ff8a8a"),
    T4: pack("#ffc4bd"),
    Ir0: pack("#692c12"),
    Ir1: pack("#c46a1c"),
    Ir2: pack("#f5b83d"),
    Bl: pack("#f7aba6"),
    Ts0: pack("#8c162b"),
    Ts1: pack("#cc293e"),
    Ts2: pack("#f25a62"),
    Wh: pack("#ffffff"),
    Em0: pack("#ffd05c"),
    Em1: pack("#fff3b0")
  };

  let cur = buf;
  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    cur[y * S + x] = c;
  }

  function outlineLayer(target, layer, col) {
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (layer[i]) {
          target[i] = layer[i];
        } else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) {
          target[i] = col;
        }
      }
    }
  }

  function drawBail(cx, cy, tilt) {
    tmp.fill(0);
    cur = tmp;
    for (let a = 0; a < 36; a++) {
      const ang = Math.PI + (a / 35) * Math.PI;
      const rx = cx + Math.cos(ang) * 8.0 + tilt * 0.5;
      const ry = cy + Math.sin(ang) * 3.8;
      put(rx, ry, ang < Math.PI * 1.65 ? C.Gd2 : C.Gd1);
      put(rx, ry + 1, C.Gd0);
    }
    put(cx + tilt * 0.5, cy - 4, C.Gd2);
    outlineLayer(buf, tmp, C.K);
    cur = buf;
  }

  function drawCap(cx, cy, w, h, top) {
    tmp.fill(0);
    cur = tmp;
    for (let j = 0; j < h; j++) {
      const dy = cy + j;
      const bulge = Math.sin((j + 0.5) / h * Math.PI) * 1.4;
      const hw = w + bulge;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let col = C.Wd1;
        if (u < -0.45) col = C.Wd3;
        else if (u < 0.05) col = C.Wd2;
        else if (u > 0.55) col = C.Wd0;
        if (j === 0 && top && u < 0.4) col = u < -0.15 ? C.Wd3 : C.Wd2;
        if (j === h - 1) col = C.Wd0;
        if (j === 1 && !top && u < 0.3) col = C.Wd2;
        put(x, dy, col);
      }
    }
    const bandY = top ? cy + h - 2 : cy + 1;
    for (let x = Math.round(cx - w + 2); x <= Math.round(cx + w - 2); x++) {
      const u = (x - cx) / w;
      put(x, bandY, u < -0.2 ? C.Gd2 : u < 0.4 ? C.Gd1 : C.Gd0);
    }
    outlineLayer(buf, tmp, C.K);
    cur = buf;
  }

  function drawTassel(cx, cy, swing) {
    tmp.fill(0);
    cur = tmp;
    for (let j = 0; j < 7; j++) {
      const t = j / 6;
      const sx = cx + swing * t * t;
      const sy = cy + j;
      const hw = j < 2 ? 1.4 : j < 4 ? 2.1 : 2.7 + (j - 4) * 0.25;
      for (let x = Math.round(sx - hw); x <= Math.round(sx + hw); x++) {
        const u = (x - sx) / (hw || 1);
        let col = C.Ts1;
        if (j === 1) col = C.Gd1;
        else if (j === 5 && (Math.round(x - sx) & 1) === 0) col = C.Ts0;
        else if (j === 6 && (Math.round(x - sx) & 1) === 1) continue;
        else if (u < -0.3) col = C.Ts2;
        else if (u > 0.35) col = C.Ts0;
        put(x, sy, col);
      }
    }
    outlineLayer(buf, tmp, C.K);
    cur = buf;
  }

  function drawBody(cx, cy, bob, open, tonguePhase, blink, glance, glow) {
    const rx = 20.8 - open * 0.4;
    const ry = 16.4 + open * 0.6;

    tmp.fill(0);
    cur = tmp;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const v = (y - cy) / ry;
      const rr = rx * Math.sqrt(Math.max(0, 1 - v * v));
      const ribWave = Math.cos(v * Math.PI * 5.0);
      const bump = Math.abs(ribWave) < 0.22 ? 0.8 : 0;
      const w = rr + bump;
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        const u = (x - cx) / (w || 1);
        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
        let l = -0.36 * u - 0.44 * v + 0.72 * z;
        const isRib = Math.abs(v * 5 - Math.round(v * 5)) < 0.085 && Math.abs(v) < 0.88;
        if (isRib) l -= 0.17;
        const isVertical = Math.abs(u) < 0.06 || Math.abs(Math.abs(u) - 0.58) < 0.03;
        if (isVertical && !isRib && l < 0.78) l -= 0.06;
        let col = C.W0;
        if (l > 0.76) col = C.W4;
        else if (l > 0.52) col = C.W3;
        else if (l > 0.28) col = C.W2;
        else if (l > 0.08) col = C.W1;
        if (isRib && l > 0.1 && l <= 0.35) col = C.Rb;
        put(x, y, col);
      }
    }

    // Rosy cheek marks on paper sides
    for (const side of [-1, 1]) {
      const chx = cx + side * 11.5;
      const chy = cy - 3.5;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) put(chx + dx, chy + dy, C.Bl);
        }
      }
    }

    // Mouth rip (curved grinning gash across center)
    const mw = 15.5;
    const mcy = cy + 3.2;
    const upper = [];
    const lower = [];
    for (let dx = -16; dx <= 16; dx++) {
      const u = dx / mw;
      const k = Math.max(0, 1 - u * u);
      const smile = u * u * 2.2 - 1.2;
      const topJ = (dx % 4 === 0 ? 1 : dx % 4 === 2 ? -0.6 : 0) * (1 - u * u * 0.6);
      const botJ = (dx % 4 === 2 ? -0.8 : dx % 4 === 0 ? 0.5 : 0) * (1 - u * u * 0.6);
      const ty = mcy + smile - k * (4.2 + open * 1.4) + topJ * 0.7;
      const by = mcy + smile + k * (5.2 + open * 2.0) + botJ * 0.7;
      upper.push(ty);
      lower.push(by);
      if (Math.abs(u) <= 1.01) {
        const y0 = Math.round(ty);
        const y1 = Math.round(by);
        put(cx + dx, y0 - 1, C.Dk);
        put(cx + dx, y1 + 1, C.Dk);
        for (let y = y0; y <= y1; y++) {
          const depth = (y - ty) / Math.max(1, by - ty);
          let col = C.M0;
          if (depth > 0.68) col = C.M1;
          if (depth > 0.86 && Math.abs(u) < 0.75) col = C.M2;
          if (y === y0 && Math.abs(u) < 0.9) col = C.K;
          if (y === y1 && Math.abs(u) < 0.9) col = C.Dk;
          put(cx + dx, y, col);
        }
        // Jagged torn white washi lip highlights
        if ((dx + 16) % 5 === 1 || (dx + 16) % 5 === 2) {
          if (Math.abs(u) < 0.82) put(cx + dx, y0, C.W4);
        }
        if ((dx + 16) % 5 === 3 || (dx + 16) % 5 === 4) {
          if (Math.abs(u) < 0.78) put(cx + dx, y1, C.W3);
        }
      }
    }

    // Subtle warm lantern ember glow deep inside corners of mouth
    const emY = Math.round(mcy + 1);
    if (glow > 0) {
      put(cx - 5, emY, glow > 0.5 ? C.Em1 : C.Em0);
      put(cx - 4, emY, C.Em0);
      put(cx + 3, emY + 1, C.Em0);
    }

    // Single cute expressive cyclops eye above mouth
    const ey = cy - 7.8;
    const ex = cx;
    const erx = 6.2;
    const ery = blink ? 1.2 : 6.0;
    if (blink) {
      for (let dx = -5; dx <= 5; dx++) {
        const arc = Math.round(Math.pow(dx / 5, 2) * -1.4);
        put(ex + dx, ey + arc, C.K);
        put(ex + dx, ey + arc + 1, C.K);
      }
    } else {
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const d = (dx * dx) / ((erx + 0.9) * (erx + 0.9)) + (dy * dy) / ((ery + 0.9) * (ery + 0.9));
          const di = (dx * dx) / (erx * erx) + (dy * dy) / (ery * ery);
          if (d <= 1.0 && di > 1.0) {
            put(ex + dx, ey + dy, C.K);
          } else if (di <= 1.0) {
            let col = dy < -2.6 ? C.W2 : C.W4;
            if (dy > 3.6) col = C.W1;
            const px = dx - glance;
            const py = dy - 0.5;
            const irisD = px * px + py * py;
            if (irisD <= 13.5) {
              col = py > 1.2 ? C.Ir2 : py < -1.0 ? C.Ir0 : C.Ir1;
            }
            if (irisD <= 6.2) col = C.K;
            put(ex + dx, ey + dy, col);
          }
        }
      }
      // Crisp specular catchlights
      put(ex + glance - 2, ey - 2, C.Wh);
      put(ex + glance - 1, ey - 2, C.Wh);
      put(ex + glance - 2, ey - 1, C.Wh);
      put(ex + glance + 2, ey + 1, C.Wh);
      // Expressive upper eyelid crease
      for (let dx = -4; dx <= 4; dx++) {
        const yCrease = Math.round(ey - ery - 2 + (dx * dx) / 14);
        put(ex + dx, yCrease, C.W0);
      }
    }

    outlineLayer(buf, tmp, C.K);
    cur = buf;

    // Animated waving red tongue protruding outside the mouth
    tmp.fill(0);
    cur = tmp;
    const len = 13.5 + open * 1.4;
    const wave = Math.sin(tonguePhase) * 3.8;
    const wave2 = Math.cos(tonguePhase * 2) * 1.1;
    const steps = 34;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const tx = cx + 1.0 + t * 5.2 + Math.sin(t * Math.PI) * (wave * 0.65) + t * t * wave;
      const ty = mcy + 1.2 + t * len + Math.sin(t * 2.5) * wave2 * 0.5;
      const hw = (1 - Math.pow(t - 0.15, 2) * 0.72) * 4.4 + (t > 0.75 ? (1 - (t - 0.75) * 4) * 0.5 : 0);
      if (hw < 0.8) continue;
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          if (dx * dx + dy * dy > hw * hw) continue;
          const u = dx / hw;
          let col = C.T1;
          if (u < -0.35 && dy <= 0) col = C.T3;
          else if (u < 0.1 && t > 0.12 && t < 0.72) col = C.T2;
          else if (u > 0.4 || dy > 1.8) col = C.T0;
          // Center tongue groove
          if (Math.abs(u - 0.05) < 0.18 && t > 0.08 && t < 0.68 && Math.abs(dy) < 1.2) {
            col = C.T0;
          }
          // Wet highlight
          if (u > -0.55 && u < -0.15 && t > 0.35 && t < 0.66 && dy <= 0) {
            col = C.T4;
          }
          put(tx + dx, ty + dy, col);
        }
      }
    }
    // Root inner shadow tucking inside mouth
    for (let dx = -2; dx <= 4; dx++) {
      put(cx + dx, mcy + 1, C.T0);
    }
    outlineLayer(buf, tmp, C.K);
    cur = buf;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    const bob = Math.round(Math.sin(ph) * 1.6);
    const sway = Math.round(Math.cos(ph) * 1.2);
    const open = 0.5 + 0.5 * Math.sin(ph * 2 - 0.4);
    const tonguePhase = ph * 2 + 0.3;
    const blink = f === 21 || f === 22 || f === 45;
    const glance = f >= 10 && f <= 20 ? 1 : f >= 32 && f <= 42 ? -1 : 0;
    const glow = 0.5 + 0.5 * Math.sin(ph * 3);

    const cx = 34 + sway;
    const cy = 33 + bob;

    drawBail(cx, cy - 20, Math.sin(ph) * 1.6);
    drawTassel(cx, cy + 19, -Math.sin(ph - 0.6) * 3.4);
    drawBody(cx, cy, bob, open, tonguePhase, blink, glance, glow);
    drawCap(cx, cy - 19, 11.5, 5, true);
    drawCap(cx, cy + 14, 10.5, 5, false);

    // Subtle floating motion dots to show airy buoyancy
    const d1 = Math.sin(ph + 1.0);
    if (d1 > 0.25) {
      const sy = Math.round(cy - 18 + Math.sin(ph * 2) * 2);
      const sx = Math.round(cx - 23);
      if (sx > 4 && sy > 4) {
        buf[sy * S + sx] = C.W4;
        if (d1 > 0.6) {
          buf[sy * S + sx - 1] = C.W2;
          buf[sy * S + sx + 1] = C.W2;
          buf[(sy - 1) * S + sx] = C.W2;
          buf[(sy + 1) * S + sx] = C.W2;
        }
      }
    }
    const d2 = Math.sin(ph + 4.1);
    if (d2 > 0.3) {
      const sy = Math.round(cy + 12 + Math.cos(ph * 2) * 2);
      const sx = Math.round(cx + 23);
      if (sx < S - 4 && sy < S - 4) {
        buf[sy * S + sx] = C.W4;
        if (d2 > 0.65) {
          buf[sy * S + sx - 1] = C.W2;
          buf[sy * S + sx + 1] = C.W2;
          buf[(sy - 1) * S + sx] = C.W2;
          buf[(sy + 1) * S + sx] = C.W2;
        }
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_ghost_lantern_16bit;
},
function(){
const mon_crystal_crab_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function hx(s) {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const C = {
    K: hx("#1c142a"),
    S0: hx("#1a3359"),
    S1: hx("#275285"),
    S2: hx("#3d7bbd"),
    S3: hx("#61a6de"),
    S4: hx("#96d2f5"),
    S5: hx("#d4f3ff"),
    B0: hx("#293d54"),
    B1: hx("#5c7d99"),
    B2: hx("#a6c5d9"),
    P0: hx("#321652"),
    P1: hx("#562887"),
    P2: hx("#7f42bd"),
    P3: hx("#ad6de8"),
    P4: hx("#d6a3ff"),
    P5: hx("#f7e3ff"),
    W: hx("#ffffff"),
    Ey: hx("#ffe66d"),
    Ch: hx("#71e8d6")
  };

  let cur = base;
  function dot(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    cur[y * S + x] = col;
  }

  function merge(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) base[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) base[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      const r = r0 + (r1 - r0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = dx * dx + dy * dy;
          if (d > r * r) continue;
          const l = (-0.45 * dx - 0.65 * dy) / (r || 1);
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 1) * 0.5 * ramp.length)));
          dot(cx + dx, cy + dy, ramp[idx]);
        }
      }
    }
  }

  function crystal(bx, by, tx, ty, w, sheen) {
    tmp.fill(0);
    cur = tmp;
    const vx = tx - bx;
    const vy = ty - by;
    const len = Math.hypot(vx, vy) || 1;
    const nx = -vy / len;
    const ny = vx / len;
    const maxJ = Math.ceil(len);
    const maxW = Math.ceil(w);

    for (let j = -1; j <= maxJ; j++) {
      const t = j / len;
      const hw = t < 0.68 ? w * (0.78 + t * 0.34) : w * (1 - (t - 0.68) / 0.32);
      if (hw <= 0.1) continue;
      for (let s = -maxW - 1; s <= maxW + 1; s++) {
        if (Math.abs(s) > hw) continue;
        const u = s / (hw || 1);
        const px = bx + vx * t + nx * s;
        const py = by + vy * t + ny * s;
        // Faceted hexagonal amethyst shading
        let col = C.P2;
        if (u < -0.35) col = t > 0.48 ? C.P5 : C.P4;
        else if (u < 0.18) col = t > 0.55 ? C.P4 : C.P3;
        else if (u < 0.62) col = t < 0.25 ? C.P1 : C.P2;
        else col = t < 0.35 ? C.P0 : C.P1;
        // Crisp center ridge & left edge facet
        if (Math.abs(u + 0.28) < 0.16 && t < 0.72) col = C.P5;
        if (Math.abs(u - 0.16) < 0.11 && t < 0.74) col = C.P1;
        // Animated sheen sweep diagonally across facets
        const band = Math.abs(t - sheen);
        if (band < 0.11 && u < 0.35) col = C.P5;
        if (band < 0.06 && u < 0.0) col = C.W;
        if (t < 0.1) col = C.P0;
        dot(px, py, col);
      }
    }
    merge(C.K);
    cur = base;
  }

  function claw(cx, cy, side, snap) {
    tmp.fill(0);
    cur = tmp;
    const ramp = [C.S0, C.S1, C.S2, C.S3, C.S4];
    // Arm segment connecting shell to pincer
    seg(cx - side * 7, cy + 5, cx, cy, 3.0, 4.2, ramp);
    // Main round claw palm
    const rx = 7.4;
    const ry = 6.2;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const u = dx / rx;
        const v = dy / ry;
        if (u * u + v * v > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = -0.45 * u - 0.55 * v + 0.7 * z;
        let col = C.S1;
        if (l > 0.78) col = C.S5;
        else if (l > 0.54) col = C.S4;
        else if (l > 0.28) col = C.S3;
        else if (l > 0.06) col = C.S2;
        else if (l < -0.15) col = C.S0;
        dot(cx + dx, cy + dy, col);
      }
    }
    // Lower fixed jaw curving up-inward
    const loAng = -side * (0.25 + snap * 0.12);
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const jx = cx + side * (-1.5 - t * 3.0) + Math.sin(t * 2.2) * side * -2.2;
      const jy = cy - 4.2 - t * 4.5 - t * loAng * 0.5;
      const r = 2.8 * (1 - t * 0.65);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            dot(jx + dx, jy + dy, dy < 0 ? (t > 0.6 ? C.S5 : C.S4) : C.S2);
          }
        }
      }
    }
    // Upper movable jaw snapping
    const open = snap * 4.6;
    for (let i = 0; i <= 15; i++) {
      const t = i / 15;
      const jx = cx + side * (2.6 - t * 4.6) + Math.sin(t * 2.4) * side * (1.8 + open * 0.28);
      const jy = cy - 4.5 - t * 5.8 + (1 - t) * open * 0.2;
      const r = 3.2 * (1 - t * 0.62);
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            let col = C.S2;
            if (dx * side < 0 && dy < 0) col = C.S4;
            if (dx * side < -1 && dy < -1) col = C.S5;
            if (dy > 1) col = C.S1;
            dot(jx + dx, jy + dy, col);
          }
        }
      }
    }
    // Small white tooth notch
    dot(cx + side * 0.6, cy - 8.5, C.S5);
    merge(C.K);
    cur = base;
  }

  function sparkle(x, y, size) {
    if (size < 0) return;
    const ix = Math.round(x);
    const iy = Math.round(y);
    const set = (px, py, c) => {
      if (px > 3 && py > 3 && px < S - 3 && py < S - 3) base[py * S + px] = c;
    };
    set(ix, iy, C.W);
    for (let k = 1; k <= size; k++) {
      const col = k === size ? C.P4 : C.W;
      set(ix - k, iy, col);
      set(ix + k, iy, col);
      set(ix, iy - k, col);
      set(ix, iy + k, col);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    base.fill(0);
    tmp.fill(0);
    cur = base;

    const bob = Math.round(Math.sin(ph * 2) * 1.1);
    const snapCycle = [0,0.4,1,0.3,0,0,0,0,0.5,1,0.2,0,0,0,0,0,0,0,0,0,0,0,0,0,
                       0,0.4,1,0.3,0,0,0,0,0,0,0,0,0.6,1,0.4,0,0,0,0,0,0,0,0,0][f];
    const cx = 34;
    const cy = 42 + bob;

    // Back walking legs (3 pairs)
    const legRamp = [C.S0, C.S1, C.S2, C.S3];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        tmp.fill(0);
        cur = tmp;
        const step = Math.sin(ph * 2 + i * 1.8 + (side > 0 ? Math.PI : 0)) * 2.0;
        const sx = cx + side * (12 + i * 1.6);
        const sy = cy + 2 + i * 3.0;
        const kx = sx + side * (8.5 - i * 0.4);
        const ky = sy - 1.5 + i * 1.8 + step * 0.5;
        const fx = kx + side * (5.5 - i * 0.6);
        const fy = Math.min(59, ky + 6.5 + (i === 1 ? 1.5 : 0) - step * 0.5);
        seg(sx, sy, kx, ky, 2.3, 1.9, legRamp);
        seg(kx, ky, fx, fy, 1.9, 1.0, legRamp);
        merge(C.K);
        cur = base;
      }
    }

    // Crystal cluster on back (layered back-to-front)
    const sh1 = ((f % 24) / 24) * 1.4 - 0.2;
    const sh2 = (((f + 9) % 24) / 24) * 1.4 - 0.2;
    const sh3 = (((f + 16) % 24) / 24) * 1.4 - 0.2;
    crystal(cx - 10, cy - 5, cx - 22, cy - 23, 4.8, sh2);
    crystal(cx + 9, cy - 5, cx + 21, cy - 24, 4.6, sh3);
    crystal(cx - 5, cy - 6, cx - 10, cy - 29, 5.6, sh1);
    crystal(cx + 5, cy - 6, cx + 10, cy - 28, 5.2, sh2);
    crystal(cx, cy - 5, cx - 1, cy - 34, 6.8, sh1);

    // Crystal socket rim where crystals sprout out of carapace
    tmp.fill(0);
    cur = tmp;
    for (let dy = -4; dy <= 3; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        if ((dx * dx) / 225 + (dy * dy) / 14 <= 1) {
          dot(cx + dx, cy - 6 + dy, dy < 0 ? C.P1 : C.S0);
        }
      }
    }
    merge(C.K);
    cur = base;

    // Domed blue crab carapace
    tmp.fill(0);
    cur = tmp;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const u = dx / 17.5;
        const v = dy / 10.2;
        if (u * u + v * v > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        let l = -0.35 * u - 0.55 * v + 0.72 * z;
        // Shell armor ridges
        if (Math.abs(v + 0.22 - u * u * 0.25) < 0.12) l -= 0.16;
        if (Math.abs(u) > 0.6 && Math.abs(v - 0.15) < 0.12) l += 0.12;
        let col = C.S1;
        if (l > 0.8) col = C.S5;
        else if (l > 0.56) col = C.S4;
        else if (l > 0.32) col = C.S3;
        else if (l > 0.1) col = C.S2;
        else if (l < -0.1) col = C.S0;
        // Underside belly plate
        if (v > 0.45 && Math.abs(u) < 0.58) {
          col = u < 0 ? C.B2 : C.B1;
          if (v > 0.78) col = C.B0;
        }
        dot(cx + dx, cy + dy, col);
      }
    }
    // Cute purple crystal flecks growing on shoulders
    dot(cx - 11, cy - 4, C.P4);
    dot(cx - 10, cy - 4, C.P2);
    dot(cx + 11, cy - 3, C.P3);
    // Mouth crease
    for (let dx = -4; dx <= 4; dx++) {
      dot(cx + dx, cy + 5 + (Math.abs(dx) === 4 ? -1 : 0), C.S0);
    }
    // Tiny cute fang bumps
    dot(cx - 2, cy + 6, C.B2);
    dot(cx + 2, cy + 6, C.B2);
    // Glowing cyan carapace spots
    dot(cx - 8, cy + 2, C.Ch);
    dot(cx + 8, cy + 2, C.Ch);
    merge(C.K);
    cur = base;

    // Eyestalks & glossy eyes
    const blink = f === 30 || f === 31;
    for (const side of [-1, 1]) {
      tmp.fill(0);
      cur = tmp;
      const ex = cx + side * 6.5;
      const ey = cy - 9.5;
      seg(ex, ey + 5, ex + side * 0.5, ey, 2.0, 2.4, [C.S1, C.S2, C.S3]);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7.8) {
            if (blink) dot(ex + dx, ey + dy, Math.abs(dy) <= 0.5 ? C.K : C.S2);
            else dot(ex + dx, ey + dy, dy > 1.5 && dx > -1 ? C.Ey : C.K);
          }
        }
      }
      if (!blink) {
        dot(ex - 1, ey - 1, C.W);
        dot(ex, ey - 1, C.W);
      }
      merge(C.K);
      cur = base;
    }

    // Front snapping claws (raised lively)
    const clawBob = Math.round(snapCycle * -2.2);
    claw(cx - 19, cy + 3 + clawBob, -1, snapCycle);
    claw(cx + 19, cy + 2 + clawBob, 1, snapCycle);

    // Crystal sparkles pulsing cleanly
    const t1 = (f + 4) % 48;
    const t2 = (f + 20) % 48;
    const t3 = (f + 34) % 48;
    const sMap = [0, 1, 2, 3, 2, 1, 0];
    if (t1 < 7) sparkle(cx - 1, cy - 33 + bob, sMap[t1]);
    if (t2 < 7) sparkle(cx + 14, cy - 20 + bob, sMap[t2] - 1);
    if (t3 < 7) sparkle(cx - 16, cy - 18 + bob, sMap[t3] - 1);

    out.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_crystal_crab_16bit;
},
function(){
const mon_cloud_spirit_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = col("#2d3c63");
  const Ksoft = col("#4a6294");
  const C0 = col("#7f99c7");
  const C1 = col("#a9c0e3");
  const C2 = col("#d0dff5");
  const C3 = col("#eaf2fc");
  const C4 = col("#ffffff");
  const Eye = col("#232c4d");
  const Blush = col("#ffb2c4");
  const BlushHi = col("#ffd4de");
  const D0 = col("#2d73b8");
  const D1 = col("#55a9ed");
  const D2 = col("#9ad9ff");
  const D3 = col("#ebfbff");

  function blendCloud(puffs, dx, dy) {
    tmp.fill(0);
    const zbuf = new Float32Array(S * S);
    for (const p of puffs) {
      const cx = p[0] + dx;
      const cy = p[1] + dy;
      const r = p[2];
      const y0 = Math.max(3, Math.floor(cy - r));
      const y1 = Math.min(S - 4, Math.ceil(cy + r));
      const x0 = Math.max(3, Math.floor(cx - r));
      const x1 = Math.min(S - 4, Math.ceil(cx + r));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const u = (x - cx) / r;
          const v = (y - cy) / r;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const z = Math.sqrt(1 - d2);
          const idx = y * S + x;
          // Depth-biased soft puff union so lobes blend harmoniously
          const score = z * r + 0.1 * r;
          if (score > zbuf[idx]) {
            zbuf[idx] = score;
            const globalY = (y - (32 + dy)) / 18;
            const globalX = (x - (34 + dx)) / 24;
            let l = -0.3 * u - 0.45 * v + 0.6 * z - globalY * 0.25 - globalX * 0.08;
            let c = C0;
            if (l > 0.62) c = C4;
            else if (l > 0.36) c = C3;
            else if (l > 0.12) c = C2;
            else if (l > -0.1) c = C1;
            tmp[idx] = c;
          }
        }
      }
    }
    // Gentle sky-blue top-left highlight & deeper slate underside rim
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (!tmp[i - S] && tmp[i + S]) tmp[i] = C4;
        else if (!tmp[i + S] && tmp[i - S] && tmp[i] !== C0) tmp[i] = C0;
      }
    }
    // Outline onto buf
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) {
          // Slight blue-tinted lighter top outline for airy softness
          buf[i] = (!tmp[i - S] && tmp[i + S] && y < 22) ? Ksoft : K;
        }
      }
    }
  }

  function arm(cx, cy, r) {
    tmp.fill(0);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if (x < 3 || y < 3 || x > S - 4 || y > S - 4) continue;
        const u = (x - cx) / r;
        const v = (y - cy) / r;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const l = -0.35 * u - 0.55 * v + 0.68 * z;
        tmp[y * S + x] = l > 0.55 ? C4 : l > 0.25 ? C3 : l > 0.0 ? C2 : C1;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  function drop(cx, cy, scale) {
    if (scale <= 0.15) return;
    tmp.fill(0);
    const h = 6.2 * scale;
    const w = 3.8 * scale;
    for (let dy = -Math.ceil(h); dy <= Math.ceil(w + 1); dy++) {
      const t = (dy + h) / (h + w);
      if (t < 0 || t > 1) continue;
      const rw = t < 0.65 ? Math.pow(t / 0.65, 1.35) * w : w * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.65) / 0.35, 2)));
      for (let dx = -Math.ceil(rw); dx <= Math.ceil(rw); dx++) {
        if (Math.abs(dx) > rw) continue;
        const px = Math.round(cx + dx);
        const py = Math.round(cy + dy);
        if (px < 4 || py < 4 || px > S - 5 || py > S - 5) continue;
        let c = D1;
        if (dx < -rw * 0.2 && dy < w * 0.2) c = D2;
        if (dx > rw * 0.35 || dy > w * 0.45) c = D0;
        if (dx === -Math.round(w * 0.3) && Math.abs(dy) <= 0.8 && scale > 0.6) c = D3;
        tmp[py * S + px] = c;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  function glint(cx, cy, r) {
    if (r < 0) return;
    const ix = Math.round(cx);
    const iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
    };
    put(ix, iy, C4);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? D2 : C4;
      put(ix - k, iy, c);
      put(ix + k, iy, c);
      put(ix, iy - k, c);
      put(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    const bob = Math.sin(ph) * 2.8;
    const sway = Math.cos(ph) * 0.8;
    const cx = 34 + sway;
    const cy = 29 + bob;

    // Fluffy cloud puff assembly (x, y, radius)
    const puffs = [
      [34, 15, 7.2],
      [28, 17, 6.2],
      [40, 18, 6.0],
      [34, 24, 12.2],
      [22, 26, 9.8],
      [46, 26, 9.6],
      [16, 33, 7.6],
      [52, 33, 7.4],
      [25, 36, 9.6],
      [34, 38, 10.6],
      [43, 36, 9.4],
      [20, 38, 6.5],
      [48, 38, 6.2]
    ];
    blendCloud(puffs, sway, bob);

    // Subtle curled fluff accent on crown
    const tx = Math.round(cx + 1);
    const ty = Math.round(cy - 17);
    if (ty > 4) {
      buf[(ty + 1) * S + tx] = C4;
      buf[ty * S + tx] = C4;
      buf[ty * S + tx + 1] = C3;
      buf[(ty - 1) * S + tx] = Ksoft;
      buf[(ty - 1) * S + tx + 1] = Ksoft;
      buf[ty * S + tx - 1] = Ksoft;
      buf[ty * S + tx + 2] = Ksoft;
    }

    // Little puffy hands waving happily
    const wL = Math.sin(ph * 2) * 2.2;
    const wR = Math.sin(ph * 2 + Math.PI * 0.85) * 2.2;
    arm(cx - 21, cy + 5 + wL, 4.4);
    arm(cx + 21, cy + 5 + wR, 4.4);

    // Cute gentle face
    const blink = f === 19 || f === 20 || f === 42;
    const eyeY = Math.round(cy + 1);
    for (const side of [-1, 1]) {
      const ex = Math.round(cx + side * 8.5);
      if (blink) {
        buf[eyeY * S + ex - 2] = Eye;
        buf[(eyeY - 1) * S + ex - 1] = Eye;
        buf[(eyeY - 1) * S + ex] = Eye;
        buf[(eyeY - 1) * S + ex + 1] = Eye;
        buf[eyeY * S + ex + 2] = Eye;
      } else {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
            buf[(eyeY + dy) * S + ex + dx] = Eye;
          }
        }
        buf[(eyeY - 1) * S + ex - 1] = C4;
        buf[(eyeY - 1) * S + ex] = C4;
        buf[(eyeY + 1) * S + ex + 1] = D2;
      }
      // Soft pink cheeks
      const chx = Math.round(cx + side * 12.5);
      const chy = eyeY + 4;
      for (let dx = -2; dx <= 2; dx++) buf[chy * S + chx + dx] = Blush;
      for (let dx = -1; dx <= 1; dx++) buf[(chy - 1) * S + chx + dx] = Blush;
      for (let dx = -1; dx <= 1; dx++) buf[(chy + 1) * S + chx + dx] = Blush;
      buf[(chy - 1) * S + chx - 1] = BlushHi;
    }

    // Sweet small curved smile
    const my = eyeY + 5;
    const mx = Math.round(cx);
    buf[(my - 1) * S + mx - 3] = Eye;
    buf[my * S + mx - 2] = Eye;
    buf[my * S + mx - 1] = Eye;
    buf[my * S + mx] = Eye;
    buf[my * S + mx + 1] = Eye;
    buf[my * S + mx + 2] = Eye;
    buf[(my - 1) * S + mx + 3] = Eye;

    // Two gentle falling glistening water droplets looping smoothly
    const dropSpecs = [
      { off: 0, dx: -7.5, end: 17 },
      { off: 24, dx: 9.5, end: 15 }
    ];
    for (const ds of dropSpecs) {
      const t = ((f + ds.off) % 48) / 48;
      if (t < 0.72) {
        const u = t / 0.72;
        const sc = u < 0.25 ? 0.35 + u * 2.6 : u > 0.8 ? (1 - u) * 5.0 : 1.0;
        const dy = u < 0.25 ? 0 : Math.pow((u - 0.25) / 0.75, 1.5) * ds.end;
        drop(cx + ds.dx, cy + 16 + dy, Math.min(1.05, sc));
        if (u > 0.45 && u < 0.75) {
          glint(cx + ds.dx - 1, cy + 15 + dy, u > 0.56 && u < 0.65 ? 2 : 1);
        }
      }
    }

    // Tiny gentle sky sparkle near upper right
    const sp = (f + 10) % 48;
    if (sp < 8) glint(cx + 21, cy - 12, [0, 1, 2, 2, 2, 1, 1, 0][sp]);
    const sp2 = (f + 32) % 48;
    if (sp2 < 6) glint(cx - 21, cy - 9, [0, 1, 2, 1, 0, 0][sp2]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_cloud_spirit_16bit;
},
function(){
const mon_clockwork_knight_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#201624"),
    St0: c32("#2e394f"),
    St1: c32("#4c5f80"),
    St2: c32("#7890b3"),
    St3: c32("#a8c0de"),
    St4: c32("#deecfc"),
    Br0: c32("#5c3114"),
    Br1: c32("#96571f"),
    Br2: c32("#cc8625"),
    Br3: c32("#f0be46"),
    Br4: c32("#fff09e"),
    Rd0: c32("#6b1628"),
    Rd1: c32("#b5283a"),
    Rd2: c32("#eb5459"),
    Ey0: c32("#181421"),
    Ey1: c32("#52ebff"),
    Ey2: c32("#d6ffff"),
    Wd0: c32("#3d2219"),
    Wd1: c32("#6e3d28"),
    W: c32("#ffffff")
  };

  let cur = buf;
  function put(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    cur[y * S + x] = col;
  }

  function flush(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function sphere(cx, cy, rx, ry, ramp) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / rx;
        const v = dy / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const z = Math.sqrt(1 - d);
        const l = -0.4 * u - 0.55 * v + 0.72 * z;
        const k = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.35) / 1.35 * ramp.length)));
        put(cx + dx, cy + dy, ramp[k]);
      }
    }
  }

  function capsule(x0, y0, x1, y1, r, ramp) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      sphere(cx, cy, r, r, ramp);
    }
  }

  function drawKey(bx, by, spin) {
    tmp.fill(0);
    cur = tmp;
    const brass = [C.Br0, C.Br1, C.Br2, C.Br3, C.Br4];
    // Shaft sticking out from knight's back (to the right)
    for (let dx = 0; dx <= 11; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        const c = dy < -1 ? C.Br4 : dy < 0 ? C.Br3 : dy === 0 ? C.Br2 : C.Br1;
        put(bx + dx, by + dy, c);
      }
    }
    // Collar ring on shaft
    for (let dy = -4; dy <= 4; dy++) {
      put(bx + 1, by + dy, dy < 0 ? C.Br3 : C.Br1);
      put(bx + 2, by + dy, dy < -1 ? C.Br4 : dy < 1 ? C.Br2 : C.Br0);
    }
    // Rotating bow loops projected along Y axis using cos(spin)
    const squash = Math.cos(spin);
    const absS = Math.abs(squash);
    const edgeOn = absS < 0.22;
    const loopR = 6.2;
    const loopSpread = Math.max(1.8, absS * 7.8);
    const kcx = bx + 13.5;

    if (edgeOn) {
      // Seen edge-on as a thick glowing vertical gold bar
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          let c = C.Br2;
          if (dx === -2 || (dx === -1 && dy < 4)) c = C.Br4;
          else if (dx === 2) c = C.Br0;
          else if (dx === 1) c = C.Br1;
          put(kcx + dx, by + dy, c);
        }
      }
    } else {
      for (const sgn of [-1, 1]) {
        const lcy = by + sgn * loopSpread;
        const ry = Math.max(2.6, loopR * Math.max(0.45, absS));
        const rx = 5.4;
        for (let dy = -Math.ceil(ry + 1.5); dy <= Math.ceil(ry + 1.5); dy++) {
          for (let dx = -Math.ceil(rx + 1.5); dx <= Math.ceil(rx + 1.5); dx++) {
            const dOut = (dx * dx) / ((rx + 1.0) * (rx + 1.0)) + (dy * dy) / ((ry + 1.0) * (ry + 1.0));
            const dIn = (dx * dx) / ((rx - 2.1) * (rx - 2.1)) + (dy * dy) / ((ry - 2.1) * (ry - 2.1));
            if (dOut <= 1.0 && dIn >= 1.0) {
              const l = -0.4 * (dx / rx) - 0.55 * (dy / ry) + 0.2;
              const k = Math.max(0, Math.min(brass.length - 1, Math.floor((l + 0.6) / 1.4 * brass.length)));
              put(kcx + dx, lcy + dy, brass[k]);
            }
          }
        }
      }
      // Center hub gem/cap
      sphere(kcx - 1, by, 3.0, 3.0, brass);
    }
    flush(C.K);
    cur = buf;
  }

  function sparkle(x, y, r) {
    if (r < 0) return;
    const ix = Math.round(x);
    const iy = Math.round(y);
    const set = (px, py, c) => {
      if (px > 3 && py > 3 && px < S - 3 && py < S - 3) buf[py * S + px] = c;
    };
    set(ix, iy, C.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.Br3 : C.W;
      set(ix - k, iy, c);
      set(ix + k, iy, c);
      set(ix, iy - k, c);
      set(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);
    cur = buf;

    const steel = [C.St0, C.St1, C.St2, C.St3, C.St4];
    const brass = [C.Br0, C.Br1, C.Br2, C.Br3, C.Br4];
    const red = [C.Rd0, C.Rd1, C.Rd2];

    const step = Math.sin(ph * 2);
    const bounce = Math.round(Math.abs(step) * -2.2);
    const cx = 29;
    const cy = 35 + bounce;

    // Rotating golden wind-up key behind back
    drawKey(cx + 8, cy + 2, ph * 2);

    // Back marching leg
    tmp.fill(0);
    cur = tmp;
    const legA = step * 3.8;
    const legB = -step * 3.8;
    capsule(cx + 4 + legB * 0.4, cy + 12, cx + 6 + legB, cy + 20, 3.6, [C.St0, C.St1, C.St2]);
    sphere(cx + 4 + legB, cy + 21, 5.2, 3.2, brass);
    flush(C.K);

    // Back arm (holding tiny steel rivet buckler slightly forward)
    tmp.fill(0);
    cur = tmp;
    capsule(cx - 8, cy + 2, cx - 13 + legA * 0.4, cy + 8, 3.2, steel);
    sphere(cx - 14 + legA * 0.4, cy + 9, 3.6, 3.2, brass);
    flush(C.K);

    // Little round shield peeking at far left
    tmp.fill(0);
    cur = tmp;
    const shx = cx - 15 + legB * 0.25;
    const shy = cy + 6 + Math.round(step * 0.8);
    sphere(shx, shy, 5.4, 8.2, brass);
    sphere(shx - 0.5, shy, 3.6, 5.8, steel);
    put(shx - 1, shy, C.Br4);
    put(shx, shy, C.Br3);
    flush(C.K);

    // Front marching leg
    tmp.fill(0);
    cur = tmp;
    capsule(cx - 4 + legA * 0.4, cy + 12, cx - 3 + legA, cy + 20, 4.0, steel);
    sphere(cx - 6 + legA, cy + 21, 5.6, 3.4, brass);
    flush(C.K);

    // Rounded barrel-shaped armored torso
    tmp.fill(0);
    cur = tmp;
    sphere(cx, cy + 5, 11.5, 10.5, steel);
    // Brass chest trim X-band & waist belt
    for (let dx = -10; dx <= 10; dx++) {
      const u = dx / 10;
      put(cx + dx, cy + 11 - u * u * 1.4, u < -0.2 ? C.Br3 : u < 0.4 ? C.Br2 : C.Br1);
      put(cx + dx, cy + 12 - u * u * 1.4, C.Br0);
      put(cx + dx, cy - 1 + u * u * 1.2, u < -0.1 ? C.Br3 : C.Br2);
    }
    // Center brass crest medallion & rivets
    sphere(cx - 3, cy + 5, 3.0, 3.0, brass);
    put(cx - 4, cy + 4, C.Br4);
    put(cx - 8, cy + 2, C.Br3);
    put(cx + 6, cy + 2, C.Br1);
    put(cx - 2, cy + 11, C.Br4);
    flush(C.K);

    // Red crest plume behind helmet top
    tmp.fill(0);
    cur = tmp;
    const plumeSway = Math.round(Math.sin(ph * 2 - 0.8) * 1.6);
    sphere(cx + 2 + plumeSway * 0.3, cy - 23, 5.0, 3.8, red);
    sphere(cx + 7 + plumeSway * 0.7, cy - 21, 4.4, 3.4, red);
    sphere(cx + 11 + plumeSway, cy - 17, 3.2, 2.8, red);
    flush(C.K);

    // Big adorable chibi steel helmet
    tmp.fill(0);
    cur = tmp;
    sphere(cx - 1, cy - 10, 12.6, 11.4, steel);
    // Brass crown ridge running front-to-back
    for (let i = -8; i <= 8; i++) {
      const ang = i * 0.14 - 0.25;
      const hx = cx - 1 + Math.sin(ang) * 10;
      const hy = cy - 11 - Math.cos(ang) * 9.5;
      put(hx, hy, i < 1 ? C.Br4 : i < 5 ? C.Br3 : C.Br2);
      put(hx, hy + 1, C.Br1);
    }
    // Helmet lower brass rim
    for (let dx = -12; dx <= 11; dx++) {
      const arc = Math.round((dx * dx) / 72);
      put(cx + dx, cy - 2 + arc, dx < -3 ? C.Br4 : dx < 4 ? C.Br2 : C.Br0);
      put(cx + dx, cy - 1 + arc, C.Br0);
    }
    // Dark recessed visor slit facing left-front
    for (let dy = -3; dy <= 2; dy++) {
      for (let dx = -10; dx <= 2; dx++) {
        if ((dx === -10 || dx === 2) && (dy === -3 || dy === 2)) continue;
        put(cx + dx, cy - 8 + dy, C.Ey0);
      }
    }
    // Glowing cyan eyes inside visor (occasional blink)
    const blink = f === 22 || f === 23;
    if (!blink) {
      for (const ex of [-8, -2]) {
        put(cx + ex, cy - 8, C.Ey1);
        put(cx + ex + 1, cy - 8, C.Ey1);
        put(cx + ex, cy - 9, C.Ey2);
        put(cx + ex + 1, cy - 9, C.Ey1);
        put(cx + ex, cy - 7, C.Ey1);
      }
    } else {
      for (const ex of [-8, -2]) {
        put(cx + ex, cy - 8, C.Ey1);
        put(cx + ex + 1, cy - 8, C.Ey1);
      }
    }
    // Cute steel cheek rivet
    put(cx + 6, cy - 7, C.Br3);
    put(cx + 7, cy - 7, C.Br1);
    // Crisp specular shine arc on upper-left dome
    put(cx - 8, cy - 16, C.St4);
    put(cx - 7, cy - 17, C.W);
    put(cx - 6, cy - 17, C.St4);
    put(cx - 9, cy - 15, C.St4);
    flush(C.K);

    // Front swinging shoulder pauldron & marching gauntlet
    tmp.fill(0);
    cur = tmp;
    const armSwing = -step * 3.0;
    sphere(cx + 7, cy + 1, 5.8, 5.2, steel);
    for (let dx = -4; dx <= 4; dx++) {
      put(cx + 7 + dx, cy + 4, dx < 0 ? C.Br3 : C.Br1);
    }
    capsule(cx + 8, cy + 4, cx + 8 + armSwing, cy + 11, 3.2, steel);
    sphere(cx + 8 + armSwing, cy + 12, 3.8, 3.4, brass);
    put(cx + 7 + armSwing, cy + 11, C.Br4);
    flush(C.K);

    // Metallic sparkle on wind-up key
    const sp = (f + 6) % 24;
    if (sp < 6) sparkle(cx + 22, cy - 8, [0, 1, 2, 2, 1, 0][sp]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_clockwork_knight_16bit;
},
function(){
const equip_bronze_sword_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function to32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: to32("#231518"),
    B0: to32("#4d2016"),
    B1: to32("#7d351d"),
    B2: to32("#b55728"),
    B3: to32("#de8540"),
    B4: to32("#f7be6d"),
    B5: to32("#fff0bd"),
    W: to32("#ffffff"),
    G0: to32("#361d14"),
    G1: to32("#5c3321"),
    G2: to32("#8f5233"),
    G3: to32("#bf7b50"),
    Br0: to32("#3b2316"),
    Br1: to32("#693f21"),
    Br2: to32("#9e672f"),
    Br3: to32("#cfa04e"),
    Br4: to32("#f5d982")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function applyOutline(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function renderSword(ox, oy, sheenPos, tipSpark) {
    // Axis pointing from hilt bottom-left (-1, 1) to blade tip top-right (1, -1)
    const ux = 0.70710678;
    const uy = -0.70710678;
    // Perpendicular pointing toward upper-left bevel edge (-1, -1)
    const nx = -0.70710678;
    const ny = -0.70710678;

    const cx = 34 + ox;
    const cy = 34 + oy;

    // 1. Pommel (s = -27 to -20)
    tmp.fill(0);
    const px0 = cx + ux * -25;
    const py0 = cy + uy * -25;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 22) continue;
        const l = -0.45 * dx - 0.55 * dy;
        let c = C.Br1;
        if (l > 2.4) c = C.Br4;
        else if (l > 0.6) c = C.Br3;
        else if (l > -1.3) c = C.Br2;
        else if (l < -2.6) c = C.Br0;
        if (d < 4.5) c = C.B3;
        if (d < 1.8 && dx <= 0 && dy <= 0) c = C.B5;
        put(px0 + dx, py0 + dy, c);
      }
    }
    applyOutline(C.K);

    // 2. Leather-wrapped grip (s = -22 to -10)
    tmp.fill(0);
    for (let s = -22; s <= -10; s += 0.5) {
      const wrap = Math.sin((s + 22) * 1.55);
      for (let w = -3.2; w <= 3.2; w += 0.5) {
        const u = w / 3.2;
        let c = C.G1;
        if (wrap < -0.55) c = C.G0;
        else if (u > 0.25) c = C.G3;
        else if (u > -0.2) c = C.G2;
        else if (u < -0.65) c = C.G0;
        if (wrap > 0.5 && u > 0.1) c = C.G3;
        put(cx + ux * s + nx * w, cy + uy * s + ny * w, c);
      }
    }
    applyOutline(C.K);

    // 3. Broad bronze blade (s = -8 to +34) with sharp pointed tip
    tmp.fill(0);
    for (let s = -8; s <= 34.5; s += 0.35) {
      const t = (s + 8) / 42.5;
      let hw;
      if (t < 0.68) {
        // Classic tapered RPG bronze blade silhouette
        hw = 5.4 - t * 0.6;
      } else {
        const u = (t - 0.68) / 0.32;
        hw = 5.0 * (1 - u);
      }
      if (hw < 0.35) continue;
      for (let w = -hw; w <= hw; w += 0.35) {
        const v = w / hw; // positive = upper-left sunlit edge, negative = lower-right shadow edge
        let c;
        if (v >= 0.7) c = C.B5;
        else if (v >= 0.32) c = C.B4;
        else if (v >= 0.06) c = C.B3;
        else if (v >= -0.06 && t < 0.68) {
          // Crisp dark central fuller ridge
          c = C.B0;
        } else if (v >= -0.45) c = C.B2;
        else if (v >= -0.78) c = C.B1;
        else c = C.B0;

        // Crisp bevel point highlight
        if (t >= 0.68 && Math.abs(v) < 0.14) c = v >= 0 ? C.B5 : C.B1;
        if (s > -7 && s < -3.5 && Math.abs(v) < 0.55) c = C.B0;

        // White gleam traveling along upper blade edge
        const distSheen = Math.abs(s - sheenPos - w * 0.6);
        if (distSheen < 2.2 && v > -0.15) c = C.B5;
        if (distSheen < 1.15 && v > 0.1) c = C.W;
        if (distSheen < 1.5 && v > 0.55) c = C.W;

        put(cx + ux * s + nx * w, cy + uy * s + ny * w, c);
      }
    }
    applyOutline(C.K);

    // 4. Chunky flared bronze crossguard (s = -9.5 to -5.5)
    tmp.fill(0);
    for (let w = -11.5; w <= 11.5; w += 0.5) {
      const aw = Math.abs(w);
      const halfThick = aw > 9.0 ? 2.8 : aw < 3.0 ? 3.2 : 2.3;
      const curve = (w * w) / 48; // sweeps slightly toward tip
      for (let ds = -halfThick; ds <= halfThick; ds += 0.5) {
        const s = -8.2 + ds + curve;
        const lum = (ds / halfThick) * 0.55 + (w / 11.5) * 0.45;
        let c = C.Br2;
        if (lum > 0.45) c = C.Br4;
        else if (lum > 0.1) c = C.Br3;
        else if (lum < -0.45) c = C.Br0;
        else if (lum < -0.1) c = C.Br1;
        // Raised center boss on guard
        if (aw < 2.4 && Math.abs(ds) < 1.7) c = aw < 1.2 && ds > 0 ? C.B5 : C.B3;
        put(cx + ux * s + nx * w, cy + uy * s + ny * w, c);
      }
    }
    // End rivets on quillons
    put(cx + ux * -5.4 + nx * 10.2, cy + uy * -5.4 + ny * 10.2, C.Br4);
    put(cx + ux * -5.4 + nx * -10.2, cy + uy * -5.4 + ny * -10.2, C.Br2);
    applyOutline(C.K);

    // 5. Crisp tip sparkle
    if (tipSpark >= 0) {
      const sx = Math.round(cx + ux * 29.5);
      const sy = Math.round(cy + uy * 29.5);
      const set = (x, y, c) => {
        if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
      };
      set(sx, sy, C.W);
      for (let k = 1; k <= tipSpark; k++) {
        const c = k === tipSpark ? C.B4 : C.W;
        set(sx - k, sy, c);
        set(sx + k, sy, c);
        set(sx, sy - k, c);
        set(sx, sy + k, c);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    const bobY = Math.round(Math.sin(ph) * 1.6);
    const bobX = Math.round(Math.cos(ph) * 0.6);
    const sheenPos = f < 30 ? -10 + (f / 30) * 48 : -20;
    const tipSpark = f >= 24 && f < 33 ? [0, 1, 2, 3, 4, 3, 2, 1, 0][f - 24] : -1;

    renderSword(bobX, bobY, sheenPos, tipSpark);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_bronze_sword_16bit;
},
function(){
const equip_steel_dagger_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#181524"),
    S0: c32("#2b364d"),
    S1: c32("#4d5f7d"),
    S2: c32("#7d92b3"),
    S3: c32("#b4c7de"),
    S4: c32("#e2eefc"),
    S5: c32("#ffffff"),
    G0: c32("#1e1b29"),
    G1: c32("#343045"),
    G2: c32("#524d69"),
    G3: c32("#787394"),
    Gd0: c32("#4f586e"),
    Gd1: c32("#8390a8"),
    Gd2: c32("#bcc8db"),
    Cy: c32("#b8f0ff")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function commit(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function star(cx, cy, r, diag) {
    if (r < 0) return;
    const ix = Math.round(cx);
    const iy = Math.round(cy);
    const set = (x, y, c) => {
      if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
    };
    set(ix, iy, C.S5);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.Cy : C.S5;
      set(ix - k, iy, c);
      set(ix + k, iy, c);
      set(ix, iy - k, c);
      set(ix, iy + k, c);
    }
    if (diag) {
      const dr = Math.max(1, Math.floor(r * 0.55));
      for (let k = 1; k <= dr; k++) {
        const c = k === dr ? C.S3 : C.S5;
        set(ix - k, iy - k, c);
        set(ix + k, iy - k, c);
        set(ix - k, iy + k, c);
        set(ix + k, iy + k, c);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    const ux = 0.70710678;
    const uy = -0.70710678;
    const nx = -0.70710678;
    const ny = -0.70710678;

    const bob = Math.round(Math.sin(ph) * 1.4);
    const cx = 34;
    const cy = 34 + bob;
    const sheen = f >= 16 && f < 34 ? -6 + ((f - 16) / 18) * 38 : -20;

    // 1. Round steel pommel ball
    const pmx = cx + ux * -25;
    const pmy = cy + uy * -25;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 26) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2 / 26));
        const l = -0.4 * (dx / 5) - 0.55 * (dy / 5) + 0.7 * z;
        let c = C.S0;
        if (l > 0.75) c = C.S5;
        else if (l > 0.5) c = C.S4;
        else if (l > 0.25) c = C.S3;
        else if (l > 0.02) c = C.S2;
        else if (l > -0.18) c = C.S1;
        put(pmx + dx, pmy + dy, c);
      }
    }
    commit(C.K);

    // 2. Black ridged leather grip (shorter, chunkier than sword)
    for (let s = -21; s <= -9; s += 0.5) {
      const ridge = Math.sin((s + 21) * 1.9);
      const halfW = 3.8 + (ridge > 0.4 ? 0.35 : 0);
      for (let w = -halfW; w <= halfW; w += 0.5) {
        const u = w / halfW;
        let c = C.G1;
        if (ridge < -0.5) c = C.G0;
        else if (u > 0.38) c = C.G3;
        else if (u > -0.1) c = C.G2;
        else if (u < -0.6) c = C.G0;
        put(cx + ux * s + nx * w, cy + uy * s + ny * w, c);
      }
    }
    // Silver grip bands
    for (const bs of [-19.5, -14.5, -9.5]) {
      for (let w = -4.1; w <= 4.1; w += 0.5) {
        put(cx + ux * bs + nx * w, cy + uy * bs + ny * w, w > 0.5 ? C.Gd2 : w > -1.5 ? C.Gd1 : C.Gd0);
      }
    }
    commit(C.K);

    // 3. Sharp double-edged steel dagger blade (clean crisp diamond facet split)
    for (let s = -7; s <= 31.5; s += 0.3) {
      const t = (s + 7) / 38.5;
      const hw = t < 0.12 ? 6.5 - t * 2.0 : 6.26 * Math.pow(1 - (t - 0.12) / 0.88, 0.86);
      if (hw < 0.35) continue;
      for (let w = -hw; w <= hw; w += 0.3) {
        const v = w / hw;
        let c;
        if (v >= 0.72) c = C.S5;
        else if (v >= 0.25) c = C.S4;
        else if (v >= 0.0) c = C.S3;
        else if (v >= -0.25) c = C.S2;
        else if (v >= -0.72) c = C.S1;
        else c = C.S0;
        // Crisp steel center ridge separating sunlit & shadowed halves
        if (Math.abs(v) < 0.09 && t < 0.82) c = v >= 0 ? C.S5 : C.S0;
        // Moving metallic gleam
        const dS = Math.abs(s - sheen - w * 0.7);
        if (dS < 2.2) c = v >= 0 ? C.S5 : C.S4;
        if (dS < 1.0 && v >= -0.2) c = C.S5;
        put(cx + ux * s + nx * w, cy + uy * s + ny * w, c);
      }
    }
    commit(C.K);

    // 4. Swept steel guard angled forward for sleek dagger look
    for (let w = -11.5; w <= 11.5; w += 0.45) {
      const aw = Math.abs(w);
      const halfT = aw > 9.0 ? 2.4 : aw < 3.0 ? 3.1 : 2.1;
      const sweep = (w * w) / 28; // forward curve toward blade tip
      for (let ds = -halfT; ds <= halfT; ds += 0.45) {
        const s = -7.8 + ds + sweep;
        const lum = (ds / halfT) * 0.55 + (w / 11.5) * 0.45;
        let c = C.S2;
        if (lum > 0.48) c = C.S4;
        else if (lum > 0.12) c = C.S3;
        else if (lum < -0.45) c = C.S0;
        else if (lum < -0.1) c = C.S1;
        if (aw < 2.3 && Math.abs(ds) < 1.4) c = ds > 0 ? C.S4 : C.S1;
        put(cx + ux * s + nx * w, cy + uy * s + ny * w, c);
      }
    }
    commit(C.K);

    // 5. Sharp gleaming star-flash right at blade tip
    const tk = f % 24;
    if (tk < 10) {
      const sz = [0, 1, 3, 5, 6, 4, 3, 2, 1, 0][tk];
      star(cx + ux * 29.5, cy + uy * 29.5, sz, sz >= 4);
    }
    const tk2 = (f + 12) % 48;
    if (tk2 < 6) {
      star(cx + ux * 10 + nx * 4.5, cy + uy * 10 + ny * 4.5, [0, 1, 2, 2, 1, 0][tk2], false);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_steel_dagger_16bit;
},
function(){
const equip_oak_staff_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function p32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: p32("#201418"),
    W0: p32("#381f14"),
    W1: p32("#5c331e"),
    W2: p32("#854d29"),
    W3: p32("#b36f3b"),
    W4: p32("#d9995d"),
    L0: p32("#2b4f21"),
    L1: p32("#4e872f"),
    L2: p32("#82c246"),
    Bd0: p32("#302119"),
    Bd1: p32("#7d5232"),
    Bd2: p32("#ba8552"),
    I0: p32("#2e3747"),
    I1: p32("#586880"),
    I2: p32("#99abc4"),
    I3: p32("#dce6f5"),
    M0: p32("#122c73"),
    M1: p32("#1c52b8"),
    M2: p32("#3590f0"),
    M3: p32("#78d0ff"),
    M4: p32("#c4f3ff"),
    Wh: p32("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function merge(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function tube(x0, y0, x1, y1, r0, r1, ramp, bark) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const steps = Math.max(2, Math.ceil(Math.hypot(dx, dy) * 1.5));
    const nx = -dy / (Math.hypot(dx, dy) || 1);
    const ny = dx / (Math.hypot(dx, dy) || 1);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + dx * t;
      const cy = y0 + dy * t;
      const r = r0 + (r1 - r0) * t;
      for (let s = -Math.ceil(r); s <= Math.ceil(r); s += 0.5) {
        const u = s / (r || 1);
        if (Math.abs(u) > 1) continue;
        const z = Math.sqrt(1 - u * u);
        let l = -0.55 * u + 0.65 * z - 0.1;
        if (bark) {
          const grain = Math.sin(t * 28 + u * 4.5);
          if (grain < -0.55) l -= 0.18;
          else if (grain > 0.72) l += 0.12;
        }
        const k = Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)));
        px(cx + nx * s, cy + ny * s, ramp[k]);
      }
    }
  }

  function orb(cx, cy, r, pulse) {
    const r0 = r;
    for (let dy = -Math.ceil(r0); dy <= Math.ceil(r0); dy++) {
      for (let dx = -Math.ceil(r0); dx <= Math.ceil(r0); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r0 * r0) continue;
        const d = Math.sqrt(d2) / r0;
        const u = dx / r0;
        const v = dy / r0;
        // Inner faceted glow intensifies with pulse
        const ang = Math.atan2(v, u);
        const facet = Math.sin(ang * 3 + 0.4) * 0.14;
        const core = 1 - d + pulse * 0.3 + facet;
        let c = C.M0;
        if (core > 1.02) c = C.Wh;
        else if (core > 0.78) c = C.M4;
        else if (core > 0.55) c = C.M3;
        else if (core > 0.34) c = C.M2;
        else if (core > 0.18) c = C.M1;
        if (u > 0.45 && v > 0.35 && d > 0.65) c = C.M0;
        // Sharp upper-left specular reflection
        if (u > -0.62 && u < -0.15 && v > -0.62 && v < -0.15 && Math.hypot(u + 0.38, v + 0.38) < 0.24) {
          c = C.Wh;
        }
        px(cx + dx, cy + dy, c);
      }
    }
  }

  function mote(x, y, r, bright) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > S - 6 || iy > S - 6) return;
    const set = (px0, py0, c) => {
      if (px0 > 3 && py0 > 3 && px0 < S - 3 && py0 < S - 3) buf[py0 * S + px0] = c;
    };
    set(ix, iy, bright ? C.Wh : C.M4);
    if (r >= 1) {
      set(ix - 1, iy, C.M3);
      set(ix + 1, iy, C.M3);
      set(ix, iy - 1, C.M3);
      set(ix, iy + 1, C.M3);
    }
    if (r >= 2) {
      set(ix - 2, iy, C.M2);
      set(ix + 2, iy, C.M2);
      set(ix, iy - 2, C.M2);
      set(ix, iy + 2, C.M2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    const wood = [C.W0, C.W1, C.W2, C.W3, C.W4];
    const iron = [C.I0, C.I1, C.I2, C.I3];
    const bob = Math.round(Math.sin(ph) * 1.4);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    const bx = 13;
    const by = 56 + bob;
    const mx = 42;
    const my = 27 + bob;

    // 1. Iron bottom ferrule cap
    tube(bx - 1, by + 1, bx + 4.5, by - 4.5, 3.0, 3.4, iron, false);
    merge(C.K);

    // 2. Gnarled oak shaft with slight organic curve
    tube(bx + 3, by - 3, 27, 42 + bob, 3.3, 3.0, wood, true);
    tube(27, 42 + bob, 38, 30 + bob, 3.0, 3.5, wood, true);
    // Small gnarled wood knot bump on middle shaft
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.8) px(28 + dx, 39 + bob + dy, dx < 0 && dy < 0 ? C.W3 : C.W1);
      }
    }
    // Carved back prong cradling the blue stone
    tube(mx - 4, my + 2, mx + 2, my - 13, 3.2, 2.2, wood, true);
    tube(mx + 2, my - 13, mx + 12, my - 14, 2.2, 1.5, wood, true);
    merge(C.K);

    // 3. Cute little oak leaf sprouting from the knot
    const lx = 24;
    const ly = 36 + bob;
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const fx = lx - t * 6.5;
      const fy = ly - t * 4.5 - Math.sin(t * Math.PI) * 1.6;
      const w = Math.sin(t * Math.PI) * 2.5;
      for (let s = -Math.ceil(w); s <= Math.ceil(w); s++) {
        px(fx + s * 0.5, fy - s * 0.8, s > 0 ? C.L2 : s === 0 ? C.L1 : C.L0);
      }
    }
    merge(C.K);

    // 4. Leather binding wraps right below cradle fork
    tube(mx - 5.5, my + 5.5, mx - 2.5, my + 2.5, 4.0, 4.0, [C.Bd0, C.Bd1, C.Bd2], false);
    px(mx - 4, my + 4, C.Bd2);
    px(mx - 3, my + 5, C.Bd0);
    merge(C.K);

    // 5. Glowing blue magic stone in fork
    const gx = mx + 7.5;
    const gy = my - 7.5;
    orb(gx, gy, 7.6, pulse);
    merge(C.K);

    // 6. Front curved oak claw prong wrapping across lower front of gem
    tube(mx - 1, my + 3, mx + 9, my + 3, 2.8, 2.3, wood, true);
    tube(mx + 9, my + 3, mx + 15, my - 4, 2.3, 1.6, wood, true);
    merge(C.K);

    // Soft pixel halo flickers pulsing slightly around gem edge (alpha=255 crisp dots)
    if (pulse > 0.35) {
      const putG = (x, y, c) => {
        const ix = Math.round(x);
        const iy = Math.round(y);
        if (ix > 3 && iy > 3 && ix < S - 3 && iy < S - 3 && !buf[iy * S + ix]) {
          buf[iy * S + ix] = c;
        }
      };
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2 + ph;
        const r = 10.5 + pulse * 1.5;
        putG(gx + Math.cos(ang) * r, gy + Math.sin(ang) * r, pulse > 0.7 ? C.M3 : C.M2);
      }
    }

    // 7. Floating luminous magic motes drifting gently around crystal
    const motes = [
      { off: 0, dx: -10, dy: -6, rise: 10 },
      { off: 16, dx: 9, dy: 4, rise: 13 },
      { off: 32, dx: 2, dy: -11, rise: 8 }
    ];
    for (const m of motes) {
      const t = ((f + m.off) % 48) / 48;
      if (t < 0.85) {
        const u = t / 0.85;
        const x = gx + m.dx + Math.sin(u * Math.PI * 2) * 2.0;
        const y = gy + m.dy - u * m.rise;
        const r = u > 0.2 && u < 0.6 ? 1 : 0;
        if (y > 4 && x < S - 5) mote(x, y, r, u > 0.3 && u < 0.55);
      }
    }
    // Periodic bright sparkle on gem upper-left face
    const sp = (f + 4) % 24;
    if (sp < 6) {
      const sz = [0, 1, 2, 2, 1, 0][sp];
      const sx = Math.round(gx - 3);
      const sy = Math.round(gy - 3);
      const set = (x, y, c) => {
        if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
      };
      set(sx, sy, C.Wh);
      for (let k = 1; k <= sz; k++) {
        set(sx - k, sy, C.M4);
        set(sx + k, sy, C.M4);
        set(sx, sy - k, C.M4);
        set(sx, sy + k, C.M4);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_oak_staff_16bit;
},
function(){
const equip_round_shield_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function rgb32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb32("#21161f"),
    I0: rgb32("#262f40"),
    I1: rgb32("#49576e"),
    I2: rgb32("#7889a3"),
    I3: rgb32("#b0c1d9"),
    I4: rgb32("#e6effa"),
    W: rgb32("#ffffff"),
    Wd0: rgb32("#3b1c14"),
    Wd1: rgb32("#61311c"),
    Wd2: rgb32("#8f4d28"),
    Wd3: rgb32("#ba703a"),
    Wd4: rgb32("#de9959"),
    Pt: rgb32("#4d2418"),
    Br0: rgb32("#5c3a16"),
    Br1: rgb32("#a86e25"),
    Br2: rgb32("#e3ab44")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function spark(cx, cy, r) {
    if (r < 0) return;
    const ix = Math.round(cx);
    const iy = Math.round(cy);
    const set = (x, y, c) => {
      if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
    };
    set(ix, iy, C.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.I3 : C.W;
      set(ix - k, iy, c);
      set(ix + k, iy, c);
      set(ix, iy - k, c);
      set(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    // Subtle guard raise & slight horizontal poise tilt
    const bob = Math.round(Math.sin(ph * 2) * 1.6);
    const shift = Math.round(Math.cos(ph) * 1.0);
    const cx = 33 + shift;
    const cy = 34 + bob;
    const rx = 23.0;
    const ry = 24.5;

    // 1. Extruded iron shield thickness visible on lower-right side
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / rx;
        const v = dy / ry;
        if (u * u + v * v <= 1.0) {
          put(cx + 3.5 + dx, cy + 2.5 + dy, u + v > 0.2 ? C.I0 : C.I1);
        }
      }
    }

    // 2. Main shield face: iron outer rim + warm planked oak center
    const rimInX = 18.2;
    const rimInY = 19.6;
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / rx;
        const v = dy / ry;
        const dOut = u * u + v * v;
        if (dOut > 1.0) continue;

        const iu = dx / rimInX;
        const iv = dy / rimInY;
        const dIn = iu * iu + iv * iv;

        if (dIn >= 1.0) {
          // Iron edge band with rounded lighting
          const z = Math.sqrt(Math.max(0, 1 - Math.abs(dOut - 0.8) * 3.0));
          const l = -0.5 * u - 0.55 * v + 0.45 * z;
          let c = C.I1;
          if (l > 0.62) c = C.I4;
          else if (l > 0.34) c = C.I3;
          else if (l > 0.04) c = C.I2;
          else if (l < -0.25) c = C.I0;
          // Subtle inner rim lip highlight on lower-right inside edge
          if (dIn < 1.12 && u + v > 0.35) c = C.I3;
          if (dIn < 1.12 && u + v < -0.35) c = C.I0;
          put(cx + dx, cy + dy, c);
        } else {
          // Warm vertical oak planks (5 distinct boards)
          const plankW = 7.4;
          const pIdx = Math.floor((dx + 18.5) / plankW);
          const seamDist = Math.abs(((dx + 18.5) % plankW));
          const isSeam = seamDist < 0.85 || seamDist > plankW - 0.35;
          const z = Math.sqrt(Math.max(0, 1 - dIn * 0.55));
          let l = -0.35 * u - 0.4 * v + 0.55 * z;
          // Slight board-to-board color variation
          l += ((pIdx % 3) - 1) * 0.06;
          // Organic vertical grain lines
          const grain = Math.sin(dx * 1.45 + Math.sin(dy * 0.28 + pIdx * 2.1) * 1.4);
          if (grain < -0.62) l -= 0.1;
          else if (grain > 0.72) l += 0.08;
          // Subtle inner drop-shadow from iron rim at top-left
          if (dIn > 0.82 && u + v < 0.2) l -= 0.22;

          let c = C.Wd1;
          if (l > 0.65) c = C.Wd4;
          else if (l > 0.42) c = C.Wd3;
          else if (l > 0.18) c = C.Wd2;
          else if (l < 0.0) c = C.Wd0;

          if (isSeam && dx > -16 && dx < 16) c = C.Pt;
          // Small painted brass/iron horizontal cross-strap accents behind boss
          if (Math.abs(dy) <= 1.2 && Math.abs(dx) > 8.5 && Math.abs(dx) < 18) {
            c = dx < 0 ? C.I2 : C.I1;
          }
          put(cx + dx, cy + dy, c);
        }
      }
    }

    // 3. Rivets embedded evenly around the iron rim
    const rivets = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.39;
      const rvx = cx + Math.cos(a) * 20.6;
      const rvy = cy + Math.sin(a) * 22.0;
      rivets.push([rvx, rvy]);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy > 3.2) continue;
          let c = C.I2;
          if (dx < 0 && dy < 0) c = C.I4;
          else if (dx <= 0 && dy <= 0) c = C.I3;
          else if (dx > 0 && dy > 0) c = C.I0;
          put(rvx + dx, rvy + dy, c);
        }
      }
    }

    // 4. Center iron umbo boss mounting ring + rivets + shiny dome
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 82) continue;
        if (d2 > 50) {
          // Brass-tinted flanged collar around boss
          const l = -0.5 * (dx / 9) - 0.55 * (dy / 9);
          put(cx + dx, cy + dy, l > 0.2 ? C.Br2 : l > -0.25 ? C.Br1 : C.Br0);
        } else {
          // Polished domed steel boss
          const z = Math.sqrt(Math.max(0, 1 - d2 / 50));
          const l = -0.45 * (dx / 7) - 0.55 * (dy / 7) + 0.7 * z;
          let c = C.I0;
          if (l > 0.82) c = C.W;
          else if (l > 0.62) c = C.I4;
          else if (l > 0.36) c = C.I3;
          else if (l > 0.12) c = C.I2;
          else if (l > -0.1) c = C.I1;
          put(cx + dx, cy + dy, c);
        }
      }
    }
    // Boss flange tiny rivets
    for (const [bx, by] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
      put(cx + bx, cy + by, bx < 0 && by < 0 ? C.Br2 : C.Br0);
    }

    flush(C.K);

    // 5. Rotating metallic glint reflections on iron rivets & center boss
    const rIdx = Math.floor(f / 6) % rivets.length;
    const sub = f % 6;
    if (sub < 5) {
      const sz = [0, 2, 3, 1, 0][sub];
      spark(rivets[rIdx][0], rivets[rIdx][1], sz);
    }
    const bossT = (f + 16) % 24;
    if (bossT < 6) {
      spark(cx - 2, cy - 2, [0, 1, 2, 3, 1, 0][bossT]);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_round_shield_16bit;
},
function(){
const equip_iron_axe_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#1e1620"),
    Wd0: c32("#381d13"),
    Wd1: c32("#61331d"),
    Wd2: c32("#915229"),
    Wd3: c32("#c2793e"),
    Wd4: c32("#e6a96a"),
    Lg0: c32("#2a191a"),
    Lg1: c32("#4a2d27"),
    Lg2: c32("#734838"),
    I0: c32("#252d3d"),
    I1: c32("#414d63"),
    I2: c32("#697994"),
    I3: c32("#9badc7"),
    I4: c32("#d4e1f2"),
    W: c32("#ffffff"),
    Rv: c32("#c4d2e6")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function merge(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function rot(x, y, cx, cy, ang) {
    const dx = x - cx;
    const dy = y - cy;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    // Subtle poised axe rock around grip pivot
    const pivotX = 24;
    const pivotY = 44;
    const sway = Math.sin(ph) * 0.055;
    const bob = Math.round(Math.sin(ph * 2) * 0.9);
    const baseAng = -0.68 + sway; // handle leans bottom-left to top-right
    const sheenT = f < 28 ? (f / 28) * 1.4 - 0.2 : -1;

    // 1. Curved hickory wood handle in local frame (handle extends s from -20 to +28)
    for (let s = -20; s <= 28; s += 0.45) {
      const curve = Math.sin((s + 20) / 48 * Math.PI * 1.1) * 1.8 - (s < -12 ? (-12 - s) * 0.16 : 0);
      const hw = s < -13 ? 3.2 : s > 18 ? 3.4 : 2.8;
      for (let w = -hw; w <= hw; w += 0.45) {
        const u = w / hw;
        let l = -0.55 * u + 0.5;
        const grain = Math.sin(s * 0.8 + u * 2.5);
        if (grain < -0.65) l -= 0.18;
        let c = C.Wd2;
        if (l > 0.78) c = C.Wd4;
        else if (l > 0.55) c = C.Wd3;
        else if (l < 0.2) c = C.Wd0;
        else if (l < 0.4) c = C.Wd1;

        // Leather grip wrap near bottom
        if (s > -15 && s < -3) {
          const wrap = Math.sin((s + 15) * 1.8);
          c = wrap < -0.45 ? C.Lg0 : u < -0.25 ? C.Lg2 : C.Lg1;
        }
        // Iron end cap butt
        if (s <= -18.2) c = u < 0 ? C.I3 : C.I1;

        const [rx, ry] = rot(pivotX + s, pivotY + curve + w, pivotX, pivotY, baseAng);
        put(rx, ry + bob, c);
      }
    }
    merge(C.K);

    // 2. Heavy bearded forged iron axe head + socket collar
    // Local coords: centered near s = 19, flaring down-right into curved edge
    for (let s = 12; s <= 26; s += 0.4) {
      for (let w = -11; w <= 22; w += 0.4) {
        // Socket collar wrapping shaft (w in [-5.5, 4.5], s in [15.5, 22.5])
        const inSocket = s >= 15.2 && s <= 22.8 && w >= -6.0 && w <= 4.5;
        // Back hammer poll butt
        const inButt = s >= 16.0 && s <= 21.8 && w >= -9.5 && w < -5.5;
        // Curved single-edge blade body fanning downward & outward (w from 2 to 23.2)
        let inBlade = false;
        let edgeDist = 0;
        if (w >= 2.0 && w <= 23.2) {
          const t = (w - 2.0) / 21.2;
          // Crescent silhouette flares wide toward edge
          const sLo = 15.2 - Math.pow(t, 1.3) * 13.5 + (t > 0.72 ? (t - 0.72) * 2.5 : 0);
          const sHi = 22.6 + Math.pow(t, 1.2) * 7.8;
          const sMid = 18.8 - t * 2.5;
          const arcSpan = (sHi - sLo) * 0.5;
          const arcCurve = Math.abs(s - sMid) / (arcSpan || 1);
          const maxW = 23.2 - arcCurve * arcCurve * 4.8;
          if (s >= sLo && s <= sHi && w <= maxW) {
            inBlade = true;
            edgeDist = (maxW - w) / 5.8;
          }
        }
        if (!inSocket && !inButt && !inBlade) continue;

        let c = C.I2;
        if (inSocket && !inBlade) {
          const u = (s - 15.2) / 7.6;
          c = u > 0.65 ? C.I3 : u > 0.28 ? C.I2 : C.I1;
          if (w < -3.5) c = C.I0;
        } else if (inButt) {
          c = s > 19.5 ? C.I2 : C.I1;
          if (w < -8.0) c = C.I0;
        } else if (inBlade) {
          // Sharp beveled cutting edge along outer curve
          if (edgeDist < 0.26) c = C.I4;
          else if (edgeDist < 0.56) c = C.I3;
          else if (edgeDist < 0.85) c = C.I2;
          else {
            // Forged dark steel cheek with subtle hammer dimples
            const fShade = (s - 10) / 18;
            c = fShade > 0.62 ? C.I2 : fShade < 0.28 ? C.I0 : C.I1;
            const dimple = Math.sin(s * 1.3 + w * 0.9);
            if (dimple < -0.78 && edgeDist > 1.2) c = C.I0;
          }
          // Animated metallic gleam sweeping across the curved cutting edge
          if (edgeDist < 0.68 && sheenT >= 0) {
            const pNorm = (s - 4) / 24;
            if (Math.abs(pNorm - sheenT) < 0.14) c = C.I4;
            if (Math.abs(pNorm - sheenT) < 0.07) c = C.W;
          }
        }

        const [rx, ry] = rot(pivotX + s, pivotY + w, pivotX, pivotY, baseAng);
        put(rx, ry + bob, c);
      }
    }
    // Iron wedge rivets pinning head socket to shaft
    for (const rs of [17.5, 20.5]) {
      const [rx, ry] = rot(pivotX + rs, pivotY - 1.0, pivotX, pivotY, baseAng);
      put(rx, ry + bob, C.Rv);
    }
    merge(C.K);

    // 3. Crisp gleam flash along blade curve
    const sp = (f + 10) % 24;
    if (sp < 6) {
      const [sx, sy] = rot(pivotX + 12.5, pivotY + 18.2, pivotX, pivotY, baseAng);
      const ix = Math.round(sx);
      const iy = Math.round(sy + bob);
      const sz = [0, 1, 2, 3, 1, 0][sp];
      const set = (x, y, c) => {
        if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
      };
      set(ix, iy, C.W);
      for (let k = 1; k <= sz; k++) {
        set(ix - k, iy, k === sz ? C.I3 : C.W);
        set(ix + k, iy, k === sz ? C.I3 : C.W);
        set(ix, iy - k, k === sz ? C.I3 : C.W);
        set(ix, iy + k, k === sz ? C.I3 : C.W);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_iron_axe_16bit;
},
function(){
const equip_hunting_bow_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#21161b"),
    W0: c32("#3b1f14"),
    W1: c32("#66371e"),
    W2: c32("#99582b"),
    W3: c32("#cc8243"),
    W4: c32("#edaf6b"),
    G0: c32("#21291e"),
    G1: c32("#384a2d"),
    G2: c32("#5a7542"),
    G3: c32("#83a35d"),
    Hn0: c32("#5c4d3c"),
    Hn1: c32("#9e8b6f"),
    Hn2: c32("#ded0b6"),
    St0: c32("#787066"),
    St1: c32("#c9bfa9"),
    St2: c32("#fff7e8"),
    Sh0: c32("#593a22"),
    Sh1: c32("#9e6b3f"),
    Sh2: c32("#d6a367"),
    I0: c32("#2d3647"),
    I1: c32("#5b6b85"),
    I2: c32("#9eb0c9"),
    I3: c32("#e1ecfa"),
    Wh: c32("#ffffff"),
    F0: c32("#781b25"),
    F1: c32("#bf303a"),
    F2: c32("#f0675c")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function line(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, col);
    }
  }

  function woodBlob(cx, cy, r, isGrip) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        const l = (-0.5 * dx - 0.55 * dy) / (r || 1);
        if (isGrip) {
          put(cx + dx, cy + dy, l > 0.4 ? C.G3 : l > 0.0 ? C.G2 : l > -0.45 ? C.G1 : C.G0);
        } else {
          put(cx + dx, cy + dy, l > 0.5 ? C.W4 : l > 0.15 ? C.W3 : l > -0.2 ? C.W2 : l > -0.55 ? C.W1 : C.W0);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    // Smooth draw & hold-release cycle
    let pull = 0;
    if (f < 22) pull = Math.sin((f / 22) * Math.PI * 0.5);
    else if (f < 32) pull = 1.0;
    else if (f < 36) pull = 1.0 - (f - 32) / 4;
    else pull = 0.0;
    const flex = pull * 3.0;

    // Basis oriented at 45° facing top-right
    const ux = 0.70710678;
    const uy = -0.70710678;
    const nx = -0.70710678;
    const ny = -0.70710678;

    const cx = 34;
    const cy = 34;

    // Tip endpoints flex backward along -u as string is drawn
    const tipDist = 29.8 - flex * 0.6;
    const tipBack = -7.2 - flex * 1.1;
    const t1x = cx + ux * tipBack + nx * tipDist;
    const t1y = cy + uy * tipBack + ny * tipDist;
    const t2x = cx + ux * tipBack - nx * tipDist;
    const t2y = cy + uy * tipBack - ny * tipDist;

    // Nock point drawn along -u
    const nockS = -7.2 - pull * 10.8;
    const nkX = cx + ux * nockS;
    const nkY = cy + uy * nockS;

    // 1. Taut linen bowstring (drawn slightly behind wood & arrow)
    line(t1x, t1y, nkX, nkY, C.St1);
    line(t2x, t2y, nkX, nkY, C.St0);
    // Bright highlight tick on top half of string
    line(t1x + nx * -0.4, t1y + ny * -0.4, nkX + nx * -0.4, nkY + ny * -0.4, C.St2);
    flush(C.K);

    // 2. Curved recurve wooden bow stave
    const steps = 76;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * 2 - 1; // -1 to +1 along bow limbs
      const at = Math.abs(t);
      // Graceful recurve profile: belly pushes forward, mid-limbs curve back, tips flick slightly out
      const arc = 1 - Math.pow(at, 1.85);
      const recurve = at > 0.72 ? Math.pow((at - 0.72) / 0.28, 2) * 3.4 : 0;
      const forward = tipBack + arc * (15.8 + flex * 0.35) + recurve;
      const lateral = t * tipDist;
      const bx = cx + ux * forward + nx * lateral;
      const by = cy + uy * forward + ny * lateral;
      const isGrip = at < 0.2;
      const isTip = at > 0.9;
      const r = isGrip ? 3.8 : isTip ? 2.3 : 3.2 - at * 0.9;
      if (isTip) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= r * r) {
              put(bx + dx, by + dy, dx + dy < -0.5 ? C.Hn2 : dx + dy < 0.9 ? C.Hn1 : C.Hn0);
            }
          }
        }
      } else {
        woodBlob(bx, by, r, isGrip);
        // Leather wrapping stripes on grip
        if (isGrip && i % 4 === 0) {
          put(bx + nx * -1, by + ny * -1, C.G0);
          put(bx, by, C.G3);
        }
      }
    }
    // Horn nock collars
    put(cx + ux * (tipBack + 1.5) + nx * (tipDist - 2.0), cy + uy * (tipBack + 1.5) + ny * (tipDist - 2.0), C.Hn2);
    put(cx + ux * (tipBack + 1.5) - nx * (tipDist - 2.0), cy + uy * (tipBack + 1.5) - ny * (tipDist - 2.0), C.Hn2);
    flush(C.K);

    // 3. Fletched wooden arrow nocked across string pointing top-right
    const aTail = nockS - 5.0;
    const aTip = nockS + 38.5;
    // Red-and-cream striped fletching feathers at tail
    for (let s = aTail; s <= aTail + 10.5; s += 0.45) {
      const ft = (s - aTail) / 10.5;
      const fw = Math.sin(Math.min(1, ft * 1.15) * Math.PI) * 4.5 + 1.2;
      for (const side of [-1, 1]) {
        for (let w = 1.0; w <= fw; w += 0.5) {
          let c = C.F1;
          if (ft > 0.35 && ft < 0.58) c = side > 0 ? C.St2 : C.St1;
          else if (side > 0) c = w < fw * 0.6 ? C.F2 : C.F1;
          else c = w > fw * 0.6 ? C.F0 : C.F1;
          put(cx + ux * s + nx * (w * side), cy + uy * s + ny * (w * side), c);
        }
      }
    }
    // Arrow wooden shaft
    for (let s = aTail; s <= aTip - 6.0; s += 0.45) {
      put(cx + ux * s + nx * 0.8, cy + uy * s + ny * 0.8, C.Sh2);
      put(cx + ux * s, cy + uy * s, C.Sh1);
      put(cx + ux * s - nx * 0.8, cy + uy * s - ny * 0.8, C.Sh0);
    }
    // Sharp barbed steel arrowhead
    for (let s = aTip - 9.5; s <= aTip; s += 0.4) {
      const ht = (s - (aTip - 9.5)) / 9.5;
      const hw = ht < 0.25 ? 1.8 + ht * 15.0 : (1 - (ht - 0.25) / 0.75) * 5.55;
      for (let w = -hw; w <= hw; w += 0.4) {
        const v = w / (hw || 1);
        let c = C.I1;
        if (v > 0.35) c = C.I3;
        else if (v > 0) c = C.I2;
        else if (v < -0.5) c = C.I0;
        if (ht > 0.75 && v > 0) c = C.Wh;
        put(cx + ux * s + nx * w, cy + uy * s + ny * w, c);
      }
    }
    flush(C.K);

    // 4. Crisp arrowhead sparkle at full draw peak
    const sparkX = Math.round(cx + ux * (aTip - 1));
    const sparkY = Math.round(cy + uy * (aTip - 1));
    if (f >= 20 && f <= 31) {
      const sz = [0, 1, 2, 4, 5, 4, 3, 2, 2, 1, 1, 0][f - 20];
      const set = (x, y, c) => {
        if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
      };
      set(sparkX, sparkY, C.Wh);
      for (let k = 1; k <= sz; k++) {
        const c = k === sz ? C.I2 : C.Wh;
        set(sparkX - k, sparkY, c);
        set(sparkX + k, sparkY, c);
        set(sparkX, sparkY - k, c);
        set(sparkX, sparkY + k, c);
      }
    }

    // Subtle tiny bowstring settle dust glint on release
    if (f >= 35 && f <= 40) {
      const sx = Math.round(nkX);
      const sy = Math.round(nkY);
      if (sx > 4 && sy > 4 && sx < S - 4 && sy < S - 4) {
        buf[sy * S + sx] = C.St2;
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_hunting_bow_16bit;
}
]);
