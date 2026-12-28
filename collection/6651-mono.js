window.pixelBatch("6651-mono",[
function(){
const compass_quest_marker_mono = (() => {
  // 目的を指す黄金クエスト針　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = base;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, t = 2, dst = base) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = dst;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t);
    const x1 = Math.min(N - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t);
    const y1 = Math.min(N - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          dst[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) dst[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.max(2, Math.floor(minY)); y <= Math.min(N - 3, Math.ceil(maxY)); y++) {
      const sy = y + 0.013;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      put(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }

  const cx = 78, cy = 78;

  // Bake ornate medallion body, cardinal bevel points, and dark engraved compass dial into `base`
  withOutline(() => {
    // 4 sharp beveled cardinal compass lugs (N/S/E/W)
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2) - Math.PI / 2;
      const c = Math.cos(a), s = Math.sin(a);
      const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
      // Left/lit facet
      poly([P(40, -11), P(61, 0), P(40, 0)], (x, y) => bayer(x, y) < 0.08 ? K : W);
      // Right/shaded facet
      poly([P(40, 0), P(61, 0), P(40, 11)], (x, y) => bayer(x, y) < 0.56 ? K : W);
      const p0 = P(43, 0), p1 = P(59, 0);
      line(p0[0], p0[1], p1[0], p1[1], K);
    }

    // Thick circular sculpted metallic gold bezel ring
    for (let y = 26; y <= 130; y++) {
      for (let x = 26; x <= 130; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 51) continue;
        if (d > 38) {
          // Outer bevel contour
          if (d < 39.8 || (d > 48.2 && d <= 51)) {
            put(x, y, K);
            continue;
          }
          // Cylindrical rim highlight from top-left
          const ang = Math.atan2(dy, dx);
          const lit = -Math.cos(ang + 0.72) * 0.55 - Math.sin(ang + 0.72) * 0.45;
          const rimProfile = Math.sin(((d - 39.8) / 8.4) * Math.PI);
          const tone = 0.46 - lit * 0.36 - rimProfile * 0.24;
          put(x, y, bayer(x, y) < clamp(tone, 0, 0.85) ? K : W);
        } else {
          // Recessed deep compass dial face (rich cross-hatched blue sky woodcut!)
          const nx = dx / 38, ny = dy / 38;
          const edgeShadow = d > 33.5 ? 0.28 : 0;
          const hatch = (((x + y) % 6 === 0) && bayer(x, y) < 0.75);
          let tone = 0.58 + nx * 0.12 + ny * 0.16 + edgeShadow;
          if (d < 13) tone -= 0.18;
          put(x, y, hatch || bayer(x, y) < tone ? K : W);
        }
      }
    }

    // Crisp inner compass rose ticks (12 radial degree marks) & subtle inner circle
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const major = (i % 3 === 0);
      const r0 = major ? 27 : 31;
      const r1 = 36;
      line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, W);
    }
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      if (i % 2 === 0) put(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24, W);
    }

    // 4 tiny embossed bezel rivets on diagonals
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2) + Math.PI / 4;
      const rx = cx + Math.cos(a) * 44;
      const ry = cy + Math.sin(a) * 44;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.5) put(rx + dx, ry + dy, dx + dy < 0 ? W : K);
        }
      }
    }
  }, 3);

  function drawArrow(angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];

    // Subtle cast ink drop-shadow offset down-right on dial
    const sPts = [P(-18, 0), P(-24, -10), P(8, -6), P(4, -15), P(31, 0), P(4, 15), P(8, 6), P(-24, 10)];
    for (let i = 0; i < sPts.length; i++) {
      sPts[i] = [sPts[i][0] + 3, sPts[i][1] + 4];
    }
    target = buf;
    poly(sPts, (x, y) => bayer(x, y) < 0.85 ? K : W);

    // Bold 3D beveled gold quest arrow
    withOutline(() => {
      // Bright lit top-left facet
      poly([
        P(-19, 0),
        P(-25, -10),
        P(9, -6),
        P(5, -16),
        P(32, 0)
      ], (x, y) => bayer(x, y) < 0.05 ? K : W);
      // Warm hatched shaded bottom-right facet
      poly([
        P(-19, 0),
        P(32, 0),
        P(5, 16),
        P(9, 6),
        P(-25, 10)
      ], (x, y) => {
        const stripe = ((x + y) % 4 === 0);
        return stripe || bayer(x, y) < 0.44 ? K : W;
      });
      // Center ridge bevel line
      const p0 = P(-18, 0), p1 = P(31, 0);
      line(p0[0], p0[1], p1[0], p1[1], K);
      // Tiny pin cap dot at pivot
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) put(cx + dx, cy + dy, dx + dy < 0 ? W : K);
        }
      }
    }, 2, buf);
  }

  function sparkle(sx, sy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    withOutline(() => {
      for (let i = -ri; i <= ri; i++) {
        put(sx + i, sy, W);
        put(sx, sy + i, W);
      }
      const k = Math.max(1, Math.floor(ri * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) put(sx + dx, sy + dy, W);
        }
      }
    }, 1, buf);
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(base);

    // Smooth needle hunt: rests pointed up-right (-PI/4), smoothly ticks & sweeps full spin lock
    const targetAng = -Math.PI / 4;
    let ang = targetAng;
    if (t < 18) {
      const u = t / 18;
      // Elastic ease spin around 360° locking crisply onto target!
      const ease = 1 - Math.pow(1 - u, 3);
      ang = targetAng - Math.PI * 2 * (1 - ease) + Math.sin(u * Math.PI * 2) * 0.08;
    } else if (t >= 18 && t < 26) {
      const u = (t - 18) / 8;
      ang = targetAng + Math.sin(u * Math.PI * 2) * 0.08 * (1 - u);
    } else {
      ang = targetAng + Math.sin(((t - 26) / 22) * Math.PI * 2) * 0.05;
    }

    drawArrow(ang);

    // Crisp target-lock sparkle popping right off the arrow tip (and upper bezel!)
    const s1 = pulse(t, 17, 22, 27, 35);
    const s2 = pulse(t, 33, 38, 42, 47);
    if (s1 > 0.15) sparkle(108, 48, 2 + s1 * 8);
    if (s2 > 0.15) sparkle(44, 42, 2 + s2 * 6);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return compass_quest_marker_mono;
},
function(){
const wooden_cable_gondola_mono = (() => {
  // 山の赤い空中ロープウェイゴンドラ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);
  let target = buf;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, t = 2) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t);
    const x1 = Math.min(N - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t);
    const y1 = Math.min(N - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) buf[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.max(2, Math.floor(minY)); y <= Math.min(N - 3, Math.ceil(maxY)); y++) {
      const sy = y + 0.013;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function oval(cx, cy, rx, ry, shadeFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) put(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }

  // Diagonal taut steel cable spanning from mid-left (18, 46) up-right (138, 22)
  const cabA = [16, 46], cabB = [140, 22];
  function cablePoint(u) {
    return [cabA[0] + (cabB[0] - cabA[0]) * u, cabA[1] + (cabB[1] - cabA[1]) * u];
  }

  function drawPane(pts, glareOff) {
    poly(pts, (x, y) => {
      const stripe = (x + y * 0.9 - glareOff) % 28;
      if ((stripe > 6 && stripe < 11) || (stripe > 14 && stripe < 16)) return W;
      // Airy glass tone with crisp Bayer grain
      return bayer(x, y) < 0.48 ? K : W;
    });
    // crisp inner pane border
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], K, 1.3);
    }
  }

  function renderCabin(pivotX, pivotY, swingAng, glareOff) {
    const c = Math.cos(swingAng), s = Math.sin(swingAng);
    const P = (lx, ly) => [pivotX + lx * c - ly * s, pivotY + lx * s + ly * c];

    // Heavy pulley wheel bogie resting on the cable
    withOutline(() => {
      // Hanger steel arm descending from pulley to cabin roof center
      poly([P(-4, 0), P(4, 0), P(5, 30), P(-5, 30)], (x, y) => (x < pivotX ? W : (bayer(x, y) < 0.65 ? K : W)));
      // Roof bracket plate
      poly([P(-16, 26), P(16, 26), P(14, 33), P(-14, 33)], (x, y) => (y < pivotY + 29 ? W : K));
      // Pulley bogie frame bar aligned roughly to cable slope
      poly([
        [pivotX - 18, pivotY + 2], [pivotX + 18, pivotY - 5],
        [pivotX + 18, pivotY + 3], [pivotX - 18, pivotY + 10]
      ], (x, y) => bayer(x, y) < 0.5 ? K : W);
      // Twin grooved pulley wheels
      for (const off of [-11, 10]) {
        const wx = pivotX + off, wy = pivotY - off * 0.2 - 1;
        oval(wx, wy, 5.2, 5.2, (x, y) => Math.hypot(x - wx, y - wy) < 2.1 ? W : K);
      }
    }, 2);

    // Cute retro boxy wooden cabin body in 3/4 view facing slightly right
    withOutline(() => {
      // Lower undercarriage bumper skirt
      poly([P(-38, 94), P(22, 97), P(38, 91), P(38, 99), P(22, 104), P(-38, 101)], K);

      // Left/front face LOWER wood paneling (red -> rich woodcut horizontal & vertical plank shading!)
      poly([P(-40, 66), P(24, 68), P(24, 97), P(-40, 94)], (x, y) => {
        const lx = x - pivotX;
        const plank = (Math.floor((lx + 40) / 8) * 8);
        if (Math.abs((lx + 40) - plank) < 0.8) return K;
        // Center door seam vertical dark line
        if (Math.abs(lx + 8) < 1.3) return K;
        // Crisp wood grain Bayer mid-dark shade
        return (((x + y) % 5 === 0) && bayer(x, y) < 0.72) || bayer(x, y) < 0.52 ? K : W;
      });
      // Right side LOWER paneling (darker shaded side face for crisp 3D depth!)
      poly([P(24, 68), P(40, 63), P(40, 92), P(24, 97)], (x, y) => {
        const cross = ((x + y) % 4 === 0) || ((x - y) % 6 === 0);
        return cross || bayer(x, y) < 0.76 ? K : W;
      });

      // Upper cabin cream/white belt framing glass panes (bright sunlit front, lightly shaded side)
      poly([P(-40, 38), P(24, 40), P(24, 68), P(-40, 66)], (x, y) => {
        const lx = x - pivotX;
        if (Math.abs(lx + 8) < 1.2) return K;
        return bayer(x, y) < 0.08 ? K : W;
      });
      poly([P(24, 40), P(40, 36), P(40, 63), P(24, 68)], (x, y) => {
        return bayer(x, y) < 0.34 ? K : W;
      });

      // Crisp horizontal decorative waist molding stripe dividing upper cream & lower wood
      poly([P(-42, 65), P(25, 67), P(25, 72), P(-42, 70)], W);
      poly([P(25, 67), P(42, 62), P(42, 67), P(25, 72)], (x, y) => bayer(x, y) < 0.45 ? K : W);
      const m0 = P(-42, 65), m1 = P(25, 67), m2 = P(42, 62);
      line(m0[0], m0[1], m1[0], m1[1], K, 1.5);
      line(m1[0], m1[1], m2[0], m2[1], K, 1.5);

      // Rounded arched retro roof cap
      poly([P(-40, 38), P(-32, 30), P(18, 31), P(36, 29), P(40, 36), P(24, 40)], (x, y) => {
        const ly = y - pivotY;
        if (ly < 33) return W;
        return bayer(x, y) < 0.25 ? K : W;
      });

      // 2 Front glass panes + 1 side glass pane with sliding reflection highlights!
      drawPane([P(-34, 43), P(-13, 44), P(-13, 62), P(-34, 61)], glareOff);
      drawPane([P(-3, 44), P(18, 45), P(18, 63), P(-3, 62)], glareOff + 6);
      drawPane([P(27, 43), P(37, 40), P(37, 58), P(27, 61)], glareOff + 10);

      // Tiny retro brass emblem / number plate & headlight dot on front red body
      oval(pivotX - 8 + s * -80, pivotY + 82, 5.5, 4.2, W);
      poly([P(-24, 79), P(-18, 79), P(-18, 84), P(-24, 84)], W);
      poly([P(2, 80), P(8, 80), P(8, 85), P(2, 85)], W);
    }, 3);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    // Draw taut braided steel overhead cable across top with subtle specular strand
    withOutline(() => {
      line(cabA[0], cabA[1], cabB[0], cabB[1], K, 3);
      line(cabA[0], cabA[1] - 1, cabB[0], cabB[1] - 1, W, 1);
      // Secondary haul wire slightly above/below
      line(cabA[0], cabA[1] + 5, cabB[0], cabB[1] + 5, K, 1.5);
    }, 1);

    // Smooth gliding translation along the cable + gentle cozy pendulum sway!
    const u = 0.48 + Math.sin(ph) * 0.08;
    const pv = cablePoint(u);
    const swing = Math.sin(ph - 0.6) * 0.085;
    const glareOff = 95 + (t / 48) * 56;

    // Subtle crisp breeze speed streaks trailing beside cabin
    const streakOff = (t * 2) % 24;
    if (Math.cos(ph) > 0) {
      line(22 + streakOff * 0.5, 86, 32 + streakOff * 0.5, 86, K, 1);
      line(18 + streakOff * 0.4, 98, 28 + streakOff * 0.4, 98, K, 1);
    } else {
      line(130 - streakOff * 0.5, 76, 120 - streakOff * 0.5, 76, K, 1);
    }

    renderCabin(pv[0], pv[1] + 2, swing, glareOff);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_cable_gondola_mono;
},
function(){
const brick_bakery_oven_hut_mono = (() => {
  // 煙突から煙立つレンガのパン窯小屋　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = base;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, t = 2, dst = base) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = dst;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t);
    const x1 = Math.min(N - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t);
    const y1 = Math.min(N - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          dst[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) dst[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.max(2, Math.floor(minY)); y <= Math.min(N - 3, Math.ceil(maxY)); y++) {
      const sy = y + 0.013;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function oval(cx, cy, rx, ry, shadeFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  // Individual brick shading helper (staggered masonry courses with crisp mortar & light direction!)
  function brickPattern(x, y, cxRef, cyRef, rMax) {
    const rowH = 8;
    const brickW = 14;
    const row = Math.floor(y / rowH);
    const localY = y - row * rowH;
    const xOff = (row & 1) ? 7 : 0;
    const col = Math.floor((x + xOff) / brickW);
    const localX = (x + xOff) - col * brickW;
    // Crisp dark mortar lines between courses
    if (localY < 1.2 || localX < 1.2) return K;
    // Subtle sunlit top lip of each brick
    const nx = (x - cxRef) / rMax;
    const ny = (y - cyRef) / rMax;
    const vary = (hash(col, row) - 0.5) * 0.22;
    let d = 0.22 + Math.max(0, nx + 0.35) * 0.36 + Math.max(0, ny + 0.3) * 0.2 + vary;
    if (localY < 2.6 && nx < 0.3) d -= 0.2;
    if (localY > rowH - 2.0) d += 0.14;
    return bayer(x, y) < d ? K : W;
  }

  // Bake static brick oven hut, chimney, stone hearth plinth, bread loaf & moss into `base`
  withOutline(() => {
    // Tall brick chimney on left side
    poly([[32, 48], [50, 48], [52, 92], [30, 92]], (x, y) => brickPattern(x, y, 41, 70, 22));
    // Chimney flared stone cap rim
    poly([[28, 43], [54, 43], [54, 50], [28, 50]], (x, y) => (y < 46 ? W : (bayer(x, y) < 0.45 ? K : W)));
    // Dark soot flue lip
    poly([[33, 41], [49, 41], [49, 44], [33, 44]], K);

    // Main arched domed red-brick bakery hut body
    const domePts = [];
    for (let i = 0; i <= 26; i++) {
      const a = Math.PI + (i / 26) * Math.PI;
      domePts.push([80 + Math.cos(a) * 48, 102 + Math.sin(a) * 49]);
    }
    domePts.push([128, 122], [32, 122]);
    poly(domePts, (x, y) => brickPattern(x, y, 74, 82, 54));

    // Wide stepped dressed stone hearth base plinth
    poly([[22, 118], [136, 118], [136, 134], [22, 134]], (x, y) => {
      const block = Math.floor((x + (y > 125 ? 10 : 0)) / 20);
      if ((x + (y > 125 ? 10 : 0)) % 20 < 1.5 || Math.abs(y - 125.5) < 1.1) return K;
      const shade = 0.25 + (hash(block, y > 125 ? 1 : 0) - 0.5) * 0.22 + (y > 126 ? 0.22 : 0);
      if (y < 120.5) return W;
      return bayer(x, y) < shade ? K : W;
    });

    // Little stone ledge sticking out right holding a plump scored bread loaf!
    poly([[106, 104], [136, 104], [134, 111], [108, 111]], (x, y) => (y < 107 ? W : K));
    oval(122, 101, 10.5, 6.5, (x, y) => {
      const u = (x - 122) / 10.5, v = (y - 101) / 6.5;
      // Classic diagonal baker's slash marks on loaf crust
      if (Math.abs((x - 120) * 0.7 + (y - 101)) < 1.1 || Math.abs((x - 126) * 0.7 + (y - 101)) < 1.1) return W;
      if (v > 0.35) return bayer(x, y) < 0.72 ? K : W;
      return bayer(x, y) < (0.18 + Math.max(0, u) * 0.35) ? K : W;
    });

    // Arched stone voussoir ring framing the oven mouth
    const ox = 80, oy = 104;
    for (let y = 70; y <= 119; y++) {
      for (let x = 48; x <= 112; x++) {
        const dx = x - ox, dy = y - oy;
        const r = Math.hypot(dx, dy);
        if (dy < 0) {
          if (r >= 20 && r <= 31) {
            const ang = Math.atan2(dy, dx);
            const seg = Math.floor((ang + Math.PI) / (Math.PI / 7));
            const edge = Math.abs(((ang + Math.PI) % (Math.PI / 7)) - Math.PI / 14);
            if (edge > Math.PI / 14 - 0.05 || r < 21.4 || r > 29.6) {
              put(x, y, K);
            } else {
              const s = 0.16 + (seg > 3 ? 0.22 : 0) + (hash(seg, 7) - 0.5) * 0.14;
              put(x, y, bayer(x, y) < s ? K : W);
            }
          }
        } else if (y <= 118 && Math.abs(dx) >= 20 && Math.abs(dx) <= 30.5) {
          if (y % 9 < 1.5 || Math.abs(dx) < 21.5 || Math.abs(dx) > 29) put(x, y, K);
          else put(x, y, bayer(x, y) < (dx > 0 ? 0.36 : 0.15) ? K : W);
        }
      }
    }

    // Little decorative grass/moss tufts tucked at base corners
    for (const gx of [25, 36, 125]) {
      poly([[gx - 5, 134], [gx - 3, 127], [gx, 131], [gx + 3, 126], [gx + 6, 134]], (x, y) => {
        return y < 129 ? W : (bayer(x, y) < 0.45 ? K : W);
      });
    }
  }, 3);

  function smokePuff(cx, cy, r) {
    if (r < 2) return;
    withOutline(() => {
      oval(cx, cy, r, r * 0.88, (x, y) => {
        const u = (x - cx) / r, v = (y - cy) / (r * 0.88);
        if (u * 0.5 + v * 0.72 > 0.42) return bayer(x, y) < 0.36 ? K : W;
        return W;
      });
    }, 2, buf);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.set(base);

    // Animated roaring hearth fire deep inside the arched oven mouth (ox=80, y=84..118)
    for (let y = 84; y <= 118; y++) {
      for (let x = 60; x <= 100; x++) {
        const dx = x - 80, dy = y - 104;
        if (dy < 0 && dx * dx + dy * dy > 20 * 20) continue;
        // Charcoal soot interior
        buf[y * N + x] = K;
      }
    }
    // Stacked glowing logs & bright flicking white woodcut flames!
    const flicker = Math.sin(ph * 4) * 3;
    const f2 = Math.cos(ph * 3) * 2.5;
    target = buf;
    poly([
      [65, 117], [64, 106], [71, 96 + flicker * 0.4], [75, 102],
      [80, 88 - flicker * 0.8], [85, 101], [90, 94 + f2], [95, 106], [95, 117]
    ], W);
    // Warm shaded flame heart tongue + dark glowing hearth logs at bottom
    poly([
      [71, 117], [73, 106], [80, 98 - flicker * 0.4], [87, 106], [89, 117]
    ], (x, y) => bayer(x, y) < 0.28 ? K : W);
    poly([[66, 114], [94, 114], [94, 118], [66, 118]], K);
    poly([[70, 115], [88, 115], [88, 116], [70, 116]], (x, y) => ((x & 1) === 0 ? W : K));

    // Tiny billowing black-rimmed white smoke clouds chugging softly up from chimney (41, 39)
    for (let i = 0; i < 4; i++) {
      const u = ((t / 48) + i * 0.25) % 1;
      const sx = 41 + u * 16 + Math.sin(u * Math.PI * 2 + i) * 4;
      const sy = 37 - u * 27;
      const r = 4 + Math.sin(u * Math.PI) * (5 + i * 0.6);
      smokePuff(sx, sy, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brick_bakery_oven_hut_mono;
},
function(){
const emerald_buckler_shield_mono = (() => {
  // 翠玉をはめた丸い小型バックラー　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = base;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, t = 2, dst = base) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = dst;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t);
    const x1 = Math.min(N - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t);
    const y1 = Math.min(N - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          dst[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) dst[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.max(2, Math.floor(minY)); y <= Math.min(N - 3, Math.ceil(maxY)); y++) {
      const sy = y + 0.013;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  const cx = 75, cy = 78;
  const rxOuter = 49, ryOuter = 54;
  const tilt = -0.26; // angled slightly toward front-left like 16bit!
  const tc = Math.cos(tilt), ts = Math.sin(tilt);
  function toLocal(x, y, ox, oy) {
    const dx = x - ox, dy = y - oy;
    return [dx * tc + dy * ts, -dx * ts + dy * tc];
  }
  function toWorld(lx, ly) {
    return [cx + lx * tc - ly * ts, cy + lx * ts + ly * tc];
  }

  // Bake static extruded 3D buckler rim, brushed steel body, rivets, and faceted emerald gem!
  withOutline(() => {
    // 3D extruded thickness rim edge on right-bottom side
    for (let y = 20; y <= 140; y++) {
      for (let x = 22; x <= 136; x++) {
        const [lx, ly] = toLocal(x, y, cx + 6, cy + 5);
        if ((lx / rxOuter) ** 2 + (ly / ryOuter) ** 2 <= 1.0) {
          put(x, y, (x + y) % 4 === 0 || bayer(x, y) < 0.78 ? K : W);
        }
      }
    }

    // Front circular shield face: riveted silver outer rim + recessed concentric steel boss
    for (let y = 20; y <= 138; y++) {
      for (let x = 20; x <= 132; x++) {
        const [lx, ly] = toLocal(x, y, cx, cy);
        const u = lx / rxOuter, v = ly / ryOuter;
        const r = Math.hypot(u, v);
        if (r > 1.0) continue;

        if (r > 0.78) {
          // Outer silver riveted bevel rim
          if (r < 0.805 || r > 0.965) {
            put(x, y, K);
            continue;
          }
          const lit = -u * 0.62 - v * 0.56;
          let shade = 0.24 - lit * 0.26;
          if (lit > 0.52) shade = 0.0;
          put(x, y, bayer(x, y) < clamp(shade, 0, 0.74) ? K : W);
        } else if (r > 0.34) {
          // Brushed recessed steel dish with subtle radial engraving sheen
          const ang = Math.atan2(v, u);
          const sheen = Math.cos(ang * 2 + 1.4) * 0.2;
          let shade = 0.32 + u * 0.22 + v * 0.2 - sheen;
          // Crisp brushed diagonal specular stripe across steel dish
          if (Math.abs((u + v * 0.85) + 0.38) < 0.09) shade = 0.0;
          // Decorative concentric groove ring
          if (Math.abs(r - 0.57) < 0.025) put(x, y, K);
          else put(x, y, bayer(x, y) < clamp(shade, 0, 0.76) ? K : W);
        } else {
          // Raised sculpted central metallic bezel housing the emerald gem
          const lit = -u * 0.65 - v * 0.65;
          if (r > 0.31) put(x, y, K);
          else put(x, y, bayer(x, y) < (0.28 - lit * 0.4) ? K : W);
        }
      }
    }

    // 10 crisp protruding domed rivets spaced evenly around the rim
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const [rx, ry] = toWorld(Math.cos(a) * rxOuter * 0.885, Math.sin(a) * ryOuter * 0.885);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 3.1) {
            if (d > 2.1) put(rx + dx, ry + dy, K);
            else put(rx + dx, ry + dy, dx + dy < -0.5 ? W : (bayer(rx + dx, ry + dy) < 0.6 ? K : W));
          }
        }
      }
    }

    // Large dazzling faceted octagonal EMERALD gem mounted in center socket!
    const gcx = cx - 1, gcy = cy - 1;
    const gemOuter = [];
    const gemInner = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 8;
      gemOuter.push([gcx + Math.cos(a) * 14.5, gcy + Math.sin(a) * 16.5]);
      gemInner.push([gcx + Math.cos(a) * 7.8, gcy + Math.sin(a) * 9.0]);
    }
    // Draw outer crown facets with crisp high-contrast jewel shading
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      const shade = [0.06, 0.25, 0.56, 0.78, 0.86, 0.64, 0.34, 0.14][i];
      poly([gemOuter[i], gemOuter[j], gemInner[j], gemInner[i]], (x, y) => {
        if (shade > 0.7 && ((x + y) % 3 === 0)) return K;
        return bayer(x, y) < shade ? K : W;
      });
    }
    // Flat bright sunlit emerald table facet
    poly(gemInner, (x, y) => {
      if (x < gcx + 2 && y < gcy + 1) return W;
      return bayer(x, y) < 0.26 ? K : W;
    });
    // Crisp dark ink facet ridges
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      const a = gemOuter[i], b = gemOuter[j], c = gemInner[i], d = gemInner[j];
      for (const [p0, p1] of [[a, b], [c, d], [a, c]]) {
        const st = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1])));
        for (let k = 0; k <= st; k++) {
          put(p0[0] + (p1[0] - p0[0]) * k / st, p0[1] + (p1[1] - p0[1]) * k / st, K);
        }
      }
    }
  }, 3);

  function sparkle(sx, sy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    withOutline(() => {
      for (let i = -ri; i <= ri; i++) {
        put(sx + i, sy, W);
        put(sx, sy + i, W);
      }
      const k = Math.max(1, Math.floor(ri * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) put(sx + dx, sy + dy, W);
        }
      }
    }, 1, buf);
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.set(base);

    // Sweeping crisp guard-aura energy arcs swirling around outer shield edge!
    for (let arcIdx = 0; arcIdx < 2; arcIdx++) {
      const baseA = (arcIdx === 0 ? -0.9 : 2.2) + ph;
      const span = 0.85;
      withOutline(() => {
        for (let k = 0; k <= 24; k++) {
          const u = k / 24;
          const a = baseA + u * span;
          const ax = cx + 2 + Math.cos(a) * 60;
          const ay = cy + 2 + Math.sin(a) * 61;
          const thick = Math.sin(u * Math.PI) * 1.6;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (Math.hypot(dx, dy) <= thick) put(ax + dx, ay + dy, W);
            }
          }
        }
      }, 1, buf);
    }

    // Crisp traveling shine gleam across emerald gem & upper rim
    const s1 = pulse(t, 4, 10, 15, 22);
    const s2 = pulse(t, 24, 30, 35, 43);
    if (s1 > 0.15) sparkle(cx - 5, cy - 5, 2 + s1 * 7);
    if (s2 > 0.15) sparkle(42, 44, 2 + s2 * 7);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return emerald_buckler_shield_mono;
},
function(){
const dewdrop_fern_fiddlehead_mono = (() => {
  // くるんと巻く若緑のゼンマイ芽　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);
  let target = buf;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, t = 2) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t);
    const x1 = Math.min(N - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t);
    const y1 = Math.min(N - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) buf[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.max(2, Math.floor(minY)); y <= Math.min(N - 3, Math.ceil(maxY)); y++) {
      const sy = y + 0.013;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function oval(cx, cy, rx, ry, shadeFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function sparkle(sx, sy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    withOutline(() => {
      for (let i = -ri; i <= ri; i++) {
        put(sx + i, sy, W);
        put(sx, sy + i, W);
      }
    }, 1);
  }

  function renderSoilBase() {
    withOutline(() => {
      // Rich textured dark earth mound at base
      poly([[46, 134], [54, 122], [78, 118], [104, 122], [114, 134]], (x, y) => {
        const ny = (y - 118) / 16;
        const clod = hash(x >> 1, y >> 1) > 0.72;
        if (ny < 0.25 && bayer(x, y) < 0.25) return W;
        return clod || bayer(x, y) < (0.48 + ny * 0.36) ? K : W;
      });
      // Cute mossy tufts & tiny grass shoots framing base
      for (const [gx, gh] of [[53, 10], [64, 13], [92, 12], [106, 9]]) {
        poly([[gx - 4, 128], [gx - 1, 128 - gh], [gx + 4, 128]], (x, y) => {
          return y < 128 - gh * 0.5 ? W : (bayer(x, y) < 0.4 ? K : W);
        });
      }
    }, 2);
  }

  function renderFern(sway, stretch) {
    const pts = [];
    // Graceful upright stem rising from soil (80, 126) curving gently left-then-up into spiral
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const sx = 80 - Math.sin(u * Math.PI * 0.9) * 16 + sway * u * 3;
      const sy = 126 - u * (54 + stretch * 3);
      const r = 10.5 - u * 1.4;
      pts.push([sx, sy, r]);
    }
    // Tight lush clockwise logarithmic spiral fiddlehead coil (2.2 full turns!)
    const scx = 80 + sway * 4;
    const scy = 53 - stretch * 2.5;
    const spiralN = 52;
    for (let i = 0; i <= spiralN; i++) {
      const u = i / spiralN;
      const a = Math.PI * 0.85 + u * Math.PI * 2.95;
      const rad = 28 * Math.pow(1 - u * 0.82, 1.0) + 1.5;
      const thick = 9.6 * (1 - u * 0.72) + 2.0;
      pts.push([scx + Math.cos(a) * rad, scy + Math.sin(a) * rad, thick]);
    }

    withOutline(() => {
      // Tiny curled leaflet bumps peeking along outer edge of stem & spiral
      for (let i = 8; i < pts.length - 8; i += 5) {
        const [px, py, pr] = pts[i];
        const nx = px - scx, ny = py - scy;
        const len = Math.max(1, Math.hypot(nx, ny));
        const bx = px + (nx / len) * (pr + 1.2);
        const by = py + (ny / len) * (pr + 1.2);
        oval(bx, by, 3.6, 3.2, (x, y) => (y < by ? W : (bayer(x, y) < 0.45 ? K : W)));
      }

      // Main shaded botanical stem & spiral body
      for (let i = 0; i < pts.length; i++) {
        const [px, py, pr] = pts[i];
        const ri = Math.ceil(pr + 0.5);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > pr) continue;
            const x = Math.round(px + dx), y = Math.round(py + dy);
            const nx = dx / pr, ny = dy / pr;
            // Botanical woodcut shading: sunlit crisp white top-left crest + shaded spiral groove
            const lit = -nx * 0.52 - ny * 0.62;
            const rib = (i % 4 === 0 && d > pr * 0.25);
            let shade = 0.22 - lit * 0.34;
            if (lit > 0.38) shade = 0.0;
            if (rib && lit < 0.3) shade += 0.26;
            // Darken the tucked-in seam between spiral turns
            if (i > 22 && d > pr * 0.72 && lit < 0.1) shade = 0.85;
            put(x, y, bayer(x, y) < clamp(shade, 0, 0.88) ? K : W);
          }
        }
      }
      // Subtle crisp dark ink groove outlining inner coil loop for crisp readability
      for (let i = 20; i < pts.length - 4; i++) {
        const [px, py, pr] = pts[i];
        const nx = scx - px, ny = scy - py;
        const l = Math.max(1, Math.hypot(nx, ny));
        put(px + (nx / l) * (pr - 0.5), py + (ny / l) * (pr - 0.5), K);
      }
    }, 3);

    // Sparkling plump teardrop dewdrop clinging to right flank of the spiral coil!
    const dropX = scx + 31;
    const dropY = scy + 13 + Math.sin(sway * 2.5) * 1.6;
    withOutline(() => {
      poly([
        [dropX, dropY - 12],
        [dropX + 6.5, dropY + 1],
        [dropX + 5.2, dropY + 8],
        [dropX, dropY + 10],
        [dropX - 5.2, dropY + 8],
        [dropX - 6.5, dropY + 1]
      ], (x, y) => {
        const u = (x - dropX) / 6.5, v = (y - dropY) / 10;
        // Bright glassy white drop with crisp curved dark meniscus at bottom right!
        if (Math.hypot(u + 0.28, v + 0.12) < 0.48) return W;
        if (v > 0.42) return bayer(x, y) < 0.66 ? K : W;
        return bayer(x, y) < (0.08 + Math.max(0, u) * 0.24) ? K : W;
      });
      // Extra crisp white specular dot on upper-left of dewdrop
      put(dropX - 2, dropY, W); put(dropX - 1, dropY, W); put(dropX - 2, dropY + 1, W);
    }, 2);

    return [dropX, dropY];
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    const sway = Math.sin(ph);
    const stretch = Math.cos(ph) * 0.6;

    renderSoilBase();
    const [dx, dy] = renderFern(sway, stretch);

    // Delicate spring morning sparkles twinkling around the dewdrop & top coil
    const p1 = clamp(Math.sin(ph * 2 + 0.4), 0, 1);
    const p2 = clamp(Math.sin(ph * 2 + 2.8), 0, 1);
    if (p1 > 0.25) sparkle(dx + 10, dy - 6, 2 + p1 * 5);
    if (p2 > 0.25) sparkle(44, 42, 2 + p2 * 5);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dewdrop_fern_fiddlehead_mono;
},
function(){
const star_gazer_astronomer_mono = (() => {
  // 望遠鏡を抱える星見の天文学者　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);
  let target = buf;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, t = 2) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t);
    const x1 = Math.min(N - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t);
    const y1 = Math.min(N - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) buf[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.max(2, Math.floor(minY)); y <= Math.min(N - 3, Math.ceil(maxY)); y++) {
      const sy = y + 0.013;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function oval(cx, cy, rx, ry, shadeFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function tinyStar(sx, sy) {
    put(sx, sy, W);
    put(sx - 1, sy, W); put(sx + 1, sy, W);
    put(sx, sy - 1, W); put(sx, sy + 1, W);
  }

  function bigStar(sx, sy, r) {
    const ri = Math.round(r);
    if (ri < 3) return;
    withOutline(() => {
      poly([
        [sx, sy - ri],
        [sx + ri * 0.28, sy - ri * 0.28],
        [sx + ri, sy],
        [sx + ri * 0.28, sy + ri * 0.28],
        [sx, sy + ri],
        [sx - ri * 0.28, sy + ri * 0.28],
        [sx - ri, sy],
        [sx - ri * 0.28, sy - ri * 0.28]
      ], (x, y) => {
        if (x > sx + 1 && y > sy + 1) return bayer(x, y) < 0.45 ? K : W;
        return W;
      });
    }, 2);
  }

  function renderAstronomer(bob, tilt) {
    const dy = Math.round(bob);

    // Boots peeking below cloak hem
    withOutline(() => {
      oval(56, 130, 10, 5.5, (x, y) => (y < 128 && x < 58 ? W : K));
      oval(84, 130, 10, 5.5, (x, y) => (y < 128 && x < 86 ? W : K));
    }, 2);

    // Flowing wide navy starry cloak (dark Bayer woodcut with crisp folds & bright trim!)
    withOutline(() => {
      const cloak = [
        [45, 76 + dy], [88, 74 + dy], [100, 108 + dy], [102, 124 + dy],
        [68, 128 + dy], [36, 124 + dy], [34, 104 + dy]
      ];
      poly(cloak, (x, y) => {
        const u = (x - 34) / 68;
        const v = (y - (74 + dy)) / 54;
        // White embroidered bottom border hem!
        if (v > 0.87 && v < 0.94) return W;
        // Soft engraved vertical fold pleats
        const fold = Math.sin(u * Math.PI * 5) * 0.14;
        let d = 0.56 + u * 0.22 - (v < 0.15 ? 0.16 : 0) + fold;
        if (u < 0.22) d -= 0.16;
        // Crisp diagonal woodcut hatching lines in deep cloak shadow
        if (u > 0.6 && ((x + y) % 4 === 0)) return K;
        return bayer(x, y) < clamp(d, 0.22, 0.86) ? K : W;
      });

      // Gold embroidered front trim band & round buttons down center-right of cloak
      poly([[71, 76 + dy], [76, 76 + dy], [79, 127 + dy], [73, 127 + dy]], (x, y) => {
        return (x < 75) ? W : (bayer(x, y) < 0.35 ? K : W);
      });
      for (let i = 0; i < 3; i++) {
        oval(75, 92 + i * 12 + dy, 2.2, 2.2, (x, y) => (y < 92 + i * 12 + dy ? W : K));
      }

      // Scattered twinkling white star emblems embossed on the scholar's dark cloak
      tinyStar(48, 96 + dy);
      tinyStar(58, 112 + dy);
      tinyStar(88, 104 + dy);
      tinyStar(44, 115 + dy);
    }, 3);

    // Scarf / white ruffled scholar collar around neck
    withOutline(() => {
      poly([[46, 72 + dy], [89, 71 + dy], [86, 84 + dy], [68, 88 + dy], [48, 83 + dy]], (x, y) => {
        return (y > 82 + dy) ? (bayer(x, y) < 0.35 ? K : W) : W;
      });
      // Vertical scarf pleat folds
      for (const sx of [56, 68, 80]) {
        for (let yy = 75; yy <= 85; yy++) put(sx, yy + dy, K);
      }
    }, 2);

    // Round scholar head facing right + cozy beard tuft + spectacles!
    withOutline(() => {
      oval(69, 60 + dy, 17, 15.5, (x, y) => {
        const u = (x - 69) / 17, v = (y - (60 + dy)) / 15.5;
        if (u > 0.3 && v > 0.2) return bayer(x, y) < 0.22 ? K : W;
        return W;
      });
      // Crisp cute brown/shaded hair tuft behind cheek
      poly([[52, 56 + dy], [62, 55 + dy], [64, 68 + dy], [52, 69 + dy]], (x, y) => {
        return ((x + y) % 3 === 0) || bayer(x, y) < 0.65 ? K : W;
      });
      // Round gleaming scholar spectacle lens facing right!
      oval(77, 60 + dy, 5.2, 5.2, W);
      for (let a = 0; a < 32; a++) {
        const ang = (a / 32) * Math.PI * 2;
        put(77 + Math.cos(ang) * 5.2, 60 + dy + Math.sin(ang) * 5.2, K);
      }
      // Subtle twinkling eye speck behind glasses
      oval(78, 60 + dy, 1.8, 2.2, K);
      // Glasses ear-arm bridge
      for (let x = 62; x <= 72; x++) put(x, 60 + dy, K);
      // Little warm smile
      put(80, 68 + dy, K); put(81, 67 + dy, K);
    }, 2);

    // Sweeping pointed wizard / astronomer hat tilted back-left with brim & gold star band!
    withOutline(() => {
      // Wide scalloped hat brim overhanging head
      oval(66, 52 + dy, 28, 7.5, (x, y) => {
        const ny = (y - (52 + dy)) / 7.5;
        if (ny > 0.25) return K;
        return bayer(x, y) < (0.48 + (x - 42) * 0.005) ? K : W;
      });
      // Curved tall pointed scholar cone bending softly back-left
      const hatCone = [
        [44, 51 + dy], [42, 36 + dy], [32, 27 + dy], [48, 28 + dy],
        [68, 30 + dy], [84, 49 + dy]
      ];
      poly(hatCone, (x, y) => {
        const u = (x - 32) / 52;
        const v = (y - (27 + dy)) / 24;
        // Pale crisp hat ribbon band right above brim
        if (v > 0.72 && v < 0.88) return W;
        let d = 0.54 + u * 0.26;
        if (u < 0.28) d -= 0.14;
        return bayer(x, y) < d ? K : W;
      });
      tinyStar(58, 37 + dy);
      tinyStar(47, 42 + dy);
    }, 3);

    // Sleek tapering brass telescope angled upward-right toward the bright star!
    const ang = -0.58 + tilt;
    const tx0 = 78, ty0 = 65 + dy;
    const tc = Math.cos(ang), ts = Math.sin(ang);
    const TP = (u, v) => [tx0 + u * tc - v * ts, ty0 + u * ts + v * tc];

    // Gloved raised hands holding the barrel
    withOutline(() => {
      const h1 = TP(15, 7);
      oval(h1[0], h1[1], 5.5, 5, (x, y) => (y < h1[1] ? W : K));
      const h2 = TP(33, 7);
      oval(h2[0], h2[1], 5.5, 5, (x, y) => (y < h2[1] ? W : K));
    }, 2);

    withOutline(() => {
      // Main stepped brass telescope tube segments
      poly([TP(0, -3.5), TP(48, -6.5), TP(48, 6.5), TP(0, 3.5)], (x, y) => {
        const dx = x - tx0, dy2 = y - ty0;
        const lv = -dx * ts + dy2 * tc;
        const lu = dx * tc + dy2 * ts;
        // Brass segment collar seams
        if (Math.abs(lu - 16) < 1.2 || Math.abs(lu - 32) < 1.2 || lu > 44) return K;
        // Crisp gleaming top highlight strip along brass barrel!
        if (lv < -1.2) return W;
        if (lv < 1.4) return bayer(x, y) < 0.28 ? K : W;
        return bayer(x, y) < 0.72 ? K : W;
      });
      // Glinting objective lens disc at barrel tip
      const lp = TP(48, 0);
      oval(lp[0], lp[1], 4.2, 6.8, (x, y) => (y < lp[1] + 1 ? W : (bayer(x, y) < 0.4 ? K : W)));
    }, 2);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    const bob = Math.sin(ph) * 2.0;
    const tilt = Math.sin(ph) * 0.055;

    // Gentle stargazing sparkle constellation dots floating upper-right
    if (Math.sin(ph * 2) > 0) {
      put(102, 24, K); put(103, 24, K); put(102, 25, K);
    }
    if (Math.cos(ph * 2) > 0) {
      put(129, 54, K); put(130, 54, K); put(129, 55, K);
    }

    renderAstronomer(bob, tilt);

    // Big bright twinkling 4-pointed star that the astronomer is observing!
    const starR = 11 + Math.sin(ph * 2) * 3.8;
    bigStar(120, 32, starR);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return star_gazer_astronomer_mono;
},
function(){
const upload_cloud_arrow_mono = (() => {
  // 雲へ昇るアップロードアイコン　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let target = base;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, t = 2, dst = base) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = dst;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t);
    const x1 = Math.min(N - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t);
    const y1 = Math.min(N - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          dst[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) dst[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.max(2, Math.floor(minY)); y <= Math.min(N - 3, Math.ceil(maxY)); y++) {
      const sy = y + 0.013;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  // Fluffy rounded cumulus cloud lobes baked into `base`
  const lobes = [
    [45, 92, 23],
    [111, 91, 23],
    [62, 69, 25],
    [94, 71, 23],
    [79, 57, 25]
  ];
  function cloudField(x, y) {
    let best = 0;
    for (const [lx, ly, lr] of lobes) {
      const d = 1 - Math.hypot(x - lx, y - ly) / lr;
      if (d > best) best = d;
    }
    // Flat puffy lower base spanning left lobe to right lobe
    if (x >= 45 && x <= 111 && y >= 76 && y <= 115) {
      const baseD = (115 - y) / 23;
      if (baseD > best) best = baseD;
    }
    return best;
  }

  withOutline(() => {
    for (let y = 26; y <= 120; y++) {
      for (let x = 18; x <= 138; x++) {
        const d = cloudField(x, y);
        if (d <= 0) continue;

        // Crisp pillowy woodcut cloud shading: pure white top crown, airy Bayer underside blue-shade!
        let shade = 0.0;
        const ny = (y - 36) / 78;
        const nx = (x - 24) / 108;
        if (ny > 0.36) shade += (ny - 0.36) * 0.65;
        if (nx > 0.58) shade += (nx - 0.58) * 0.45;
        // Soft curved billow shadow hugging lower belly
        if (y > 97) shade = Math.max(shade, 0.38 + (y - 97) * 0.025);
        // Subtle crisp crescent highlight rim along top curve of main lobes
        if (y < 60 && nx < 0.65) shade = 0.0;

        // Cute interior puff crease arcs hinting at cumulus volume
        for (const [lx, ly, lr] of [[62, 69, 25], [94, 71, 23]]) {
          const ld = Math.hypot(x - lx, y - ly);
          if (Math.abs(ld - (lr - 2.5)) < 1.3 && y > ly + 6 && x > lx - 12 && x < lx + 12) {
            shade = 0.72;
          }
        }

        // Crisp blue-sky engraved sheen diagonal hint across mid-cloud
        if (Math.abs((x - 76) * 0.6 + (y - 78)) < 12 && shade > 0.08 && shade < 0.55) {
          shade -= 0.14;
        }

        put(x, y, bayer(x, y) < clamp(shade, 0, 0.85) ? K : W);
      }
    }
  }, 3);

  function drawArrow(ay) {
    // Crisp bold shadowed groove behind shaft on cloud belly
    const cx = 78;
    const arrowPts = [
      [cx, ay - 28],
      [cx + 22, ay - 4],
      [cx + 10, ay - 4],
      [cx + 10, ay + 25],
      [cx - 10, ay + 25],
      [cx - 10, ay - 4],
      [cx - 22, ay - 4]
    ];
    // Cast dark shadow slightly offset down-right onto cloud face
    const shPts = arrowPts.map(([px, py]) => [px + 3, py + 4]);
    target = buf;
    poly(shPts, (x, y) => bayer(x, y) < 0.62 ? K : W);

    // Bold bright 3D beveled white upload arrow!
    withOutline(() => {
      poly(arrowPts, (x, y) => {
        // Right shaded bevel side gives crisp crisp pop against white cloud!
        if (x > cx + 2) return bayer(x, y) < 0.18 ? K : W;
        return W;
      });
      // Center vertical facet line highlight separator
      for (let yy = Math.round(ay - 25); yy <= Math.round(ay + 24); yy++) {
        put(cx + 1, yy, K);
      }
    }, 3, buf);
  }

  function sparkle(sx, sy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    withOutline(() => {
      for (let i = -ri; i <= ri; i++) {
        put(sx + i, sy, W);
        put(sx, sy + i, W);
      }
      const k = Math.max(1, Math.floor(ri * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) put(sx + dx, sy + dy, W);
        }
      }
    }, 1, buf);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(base);

    // Smooth looping upload rise animation: starts slightly low, swooshes up, settles & resets smoothly
    let ay = 98;
    let haloU = -1;
    if (t < 24) {
      const u = t / 24;
      const ease = 1 - Math.pow(1 - u, 3);
      ay = 104 - ease * 18;
    } else if (t < 38) {
      const u = (t - 24) / 14;
      ay = 86 + Math.sin(u * Math.PI) * 2;
      haloU = u;
    } else {
      const u = (t - 38) / 10;
      ay = 86 + u * 18;
    }

    // Subtle crisp dotted vertical motion speed lines underneath rising shaft
    target = buf;
    if (t < 22) {
      for (const lx of [70, 78, 86]) {
        for (let yy = Math.round(ay + 28); yy <= 134; yy += 4) {
          put(lx, yy, K);
          put(lx, yy + 1, K);
        }
      }
    }

    drawArrow(ay);

    // Expanding crisp completion halo ring & glints popping right at the top of the cloud!
    if (haloU >= 0 && haloU <= 1) {
      const rad = 10 + haloU * 28;
      const cyH = 38;
      withOutline(() => {
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2;
          if (haloU < 0.72 || i % 2 === 0) {
            const hx = 78 + Math.cos(a) * rad;
            const hy = cyH + Math.sin(a) * rad * 0.45;
            put(hx, hy, W);
          }
        }
      }, 1, buf);
      const sp = Math.sin(haloU * Math.PI);
      if (sp > 0.2) {
        sparkle(116, 44, 2 + sp * 6);
        sparkle(36, 48, 2 + sp * 5);
      }
    } else if (t >= 8 && t < 20) {
      sparkle(116, 108, 4);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return upload_cloud_arrow_mono;
},
function(){
const otter_floating_clam_mono = (() => {
  // 仰向けで貝を叩くラッコ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);
  let target = buf;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, t = 2) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t);
    const x1 = Math.min(N - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t);
    const y1 = Math.min(N - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) buf[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.max(2, Math.floor(minY)); y <= Math.min(N - 3, Math.ceil(maxY)); y++) {
      const sy = y + 0.013;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function oval(cx, cy, rx, ry, shadeFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      put(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }

  function renderOtter(bob, tapLift) {
    const oy = Math.round(bob);

    // Floating cozy otter body resting on back (tail LEFT -> head RIGHT!)
    withOutline(() => {
      // Curved rudder tail gently dipping left into water
      poly([
        [20, 74 + oy], [34, 72 + oy], [44, 86 + oy], [34, 96 + oy], [21, 90 + oy]
      ], (x, y) => {
        const stroke = (((x * 2 + y) % 5) === 0);
        return stroke || bayer(x, y) < 0.62 ? K : W;
      });
      // Cute dark hind flipper poking up on far-left
      oval(42, 74 + oy, 8.5, 6.0, (x, y) => bayer(x, y) < 0.72 ? K : W);

      // Plump floating torso floating horizontally across center
      oval(71, 88 + oy, 34, 17, (x, y) => {
        const ny = (y - (88 + oy)) / 17;
        // Creamy pale soft chest/belly fur on upper curve, darker brown fur strokes on flanks
        if (ny < 0.05) {
          return (((x + y) % 7 === 0) && bayer(x, y) < 0.25) ? K : W;
        }
        const fur = ((Math.floor(x / 3) + y) % 4 === 0);
        return (fur && bayer(x, y) < 0.65) || bayer(x, y) < (0.42 + ny * 0.35) ? K : W;
      });

      // Fluffy rounded otter head resting happily on the RIGHT
      oval(108, 79 + oy, 20, 17.5, (x, y) => {
        const nx = (x - 108) / 20;
        const ny = (y - (79 + oy)) / 17.5;
        // Lighter creamy muzzle/cheek fur mask around eyes & nose
        if (Math.hypot(nx - 0.16, ny - 0.08) < 0.68) {
          return bayer(x, y) < 0.08 ? K : W;
        }
        // Warm fur engraving grain around head rim & back neck
        return bayer(x, y) < (0.46 + Math.max(0, ny) * 0.25) ? K : W;
      });

      // Cute tiny round otter ears peeking out
      oval(94, 65 + oy, 4.5, 4.2, (x, y) => Math.hypot(x - 94, y - (65 + oy)) < 2 ? W : K);
      oval(119, 64 + oy, 4.5, 4.2, (x, y) => Math.hypot(x - 119, y - (64 + oy)) < 2 ? W : K);

      // Happy face details: crisp button nose, smiling happy eyes, delicate whiskers!
      oval(111, 80 + oy, 3.6, 2.5, K);
      put(110, 79 + oy, W); // tiny wet nose glint
      // Happy curved squinted/beady eyes
      oval(103, 76 + oy, 2.0, 2.4, K);
      oval(119, 76 + oy, 2.0, 2.4, K);
      // Cute W-shaped muzzle smile
      line(108, 84 + oy, 111, 85 + oy, K);
      line(111, 85 + oy, 114, 84 + oy, K);
      // Whiskers fanning sideways
      line(101, 81 + oy, 93, 80 + oy, K);
      line(101, 83 + oy, 94, 84 + oy, K);
      line(120, 81 + oy, 128, 80 + oy, K);
      line(120, 83 + oy, 127, 84 + oy, K);
    }, 3);

    // Cute scalloped CLAM SHELL resting on otter's belly!
    const clamX = 63, clamY = 74 + oy;
    withOutline(() => {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI + (i / 14) * Math.PI;
        pts.push([clamX + Math.cos(a) * 14, clamY + Math.sin(a) * 13]);
      }
      pts.push([clamX + 9, clamY + 5], [clamX - 9, clamY + 5]);
      poly(pts, (x, y) => {
        const ang = Math.atan2(y - (clamY + 4), x - clamX);
        const rib = Math.sin(ang * 9) > 0.55;
        if (rib) return K;
        return bayer(x, y) < (y > clamY ? 0.36 : 0.14) ? K : W;
      });
    }, 2);

    // Left paw cradling the clam safely on the side
    withOutline(() => {
      oval(55, 79 + oy, 5.5, 4.5, (x, y) => bayer(x, y) < 0.65 ? K : W);
    }, 2);

    // Right paw joyfully tapping the clam with a rounded smooth pebble (`kon-kon!`)
    const px = 77, py = 65 + oy - tapLift;
    withOutline(() => {
      oval(px + 2, py + 7, 5.5, 4.8, (x, y) => bayer(x, y) < 0.65 ? K : W);
      // Small smooth rounded tapping stone gripped by paw
      oval(px - 2, py - 1, 6.2, 5.2, (x, y) => {
        const u = (x - (px - 2)) / 6.2, v = (y - (py - 1)) / 5.2;
        if (u < -0.15 && v < -0.15) return W;
        return bayer(x, y) < (0.36 + u * 0.32 + v * 0.25) ? K : W;
      });
    }, 2);
  }

  function renderWater(ph) {
    // Crisp rippling water surface band wrapping cleanly around the floating otter!
    withOutline(() => {
      const top = [];
      for (let x = 20; x <= 136; x += 4) {
        const wy = 96 + Math.sin(x * 0.13 + ph * 2) * 3.8;
        top.push([x, wy]);
      }
      const bot = [
        [136, 108], [126, 118], [94, 122], [62, 122], [30, 117], [20, 108]
      ];
      poly(top.concat(bot), (x, y) => {
        const waveLine = 96 + Math.sin(x * 0.13 + ph * 2) * 3.8;
        const depth = y - waveLine;
        // Bright foamy white water crest lip right along the top edge!
        if (depth < 4.2) return W;
        // Crisp horizontal rippling wave gleam streaks across deep shaded water
        const ripple = Math.sin(y * 0.85 + Math.sin(x * 0.11 + ph) * 1.4) > 0.72;
        if (ripple && depth < 18) return W;
        const shade = 0.44 + (depth / 26) * 0.38;
        return bayer(x, y) < shade ? K : W;
      });
    }, 3);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    // Cozy bobbing motion + double-tap rhythm ("kon-kon!") every cycle
    const bob = Math.sin(ph) * 2.5;
    const localT = t % 24;
    let tapLift = 0;
    let hit = false;
    if (localT < 8) tapLift = Math.sin((localT / 8) * Math.PI) * 9;
    else if (localT === 8 || localT === 9) hit = true;

    renderOtter(bob, tapLift);
    renderWater(ph);

    // Crisp comic tap impact ticks popping off the clam shell right on each knock!
    if (hit) {
      const hy = 58 + Math.round(bob);
      line(67, hy, 61, hy - 8, K);
      line(72, hy - 2, 71, hy - 11, K);
      line(77, hy, 82, hy - 7, K);
      line(68, hy, 62, hy - 7, K);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return otter_floating_clam_mono;
},
function(){
const steaming_pork_bun_mono = (() => {
  // ふっくら割れた熱々肉まん　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);
  let target = buf;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, t = 2) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t);
    const x1 = Math.min(N - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t);
    const y1 = Math.min(N - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) buf[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function oval(cx, cy, rx, ry, shadeFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      put(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }

  function steamPuff(cx, cy, r) {
    if (r < 2) return;
    withOutline(() => {
      oval(cx, cy, r, r * 0.9, (x, y) => {
        const u = (x - cx) / r, v = (y - cy) / (r * 0.9);
        if (u * 0.48 + v * 0.72 > 0.46) return bayer(x, y) < 0.3 ? K : W;
        return W;
      });
    }, 2);
  }

  function renderBun(squashX, squashY) {
    // Classic woven parchment paper / bamboo base mat underneath the bun
    withOutline(() => {
      oval(78, 126, 44, 9.5, (x, y) => {
        const ny = (y - 126) / 9.5;
        // Woven bamboo cross-hatch texture!
        const weave = ((x + y) % 5 === 0) || ((x - y) % 5 === 0);
        return (weave && bayer(x, y) < 0.85) || bayer(x, y) < (0.3 + ny * 0.4) ? K : W;
      });
    }, 2);

    // Big fluffy plush steamed pork bun body with radial pinched dough folds!
    const cx = 78;
    const cy = 96 + (1 - squashY) * 26;
    const rx = 50 * squashX;
    const ry = 35 * squashY;

    withOutline(() => {
      for (let y = Math.floor(cy - ry - 4); y <= Math.ceil(cy + ry + 2); y++) {
        for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
          const u = (x - cx) / rx;
          const v = (y - cy) / ry;
          // Plump slightly pear-shaped nikuman dome silhouette
          const swell = 1 + Math.max(0, v) * 0.14;
          const d = Math.hypot(u / swell, v);
          if (d > 1.0) continue;

          // Subtle soft pillowy radial dough shading
          let shade = 0.0;
          const lit = -u * 0.42 - v * 0.56;
          if (lit < 0.0) shade = 0.06 + (-lit) * 0.28;
          // Deeper rounded shadow band right above parchment base
          if (v > 0.65) shade = Math.max(shade, 0.24 + (v - 0.65) * 0.65);
          // Delicate radial pleat shadow valleys curving down from cracked peak!
          const ang = Math.atan2(v + 0.55, u);
          const pleat = Math.sin(ang * 7.5);
          if (v < 0.45 && d > 0.32 && pleat > 0.72) {
            shade += 0.2 * (1 - Math.abs(v));
          }
          // Soft snowy bright crown highlights between pleats
          if (v < -0.15 && u < 0.25 && pleat < 0.4) shade = 0.0;

          put(x, y, bayer(x, y) < clamp(shade, 0, 0.64) ? K : W);
        }
      }

      // Crisp curved ink pleat crease lines converging toward the split peak!
      for (let i = -3; i <= 3; i++) {
        if (i === 0) continue;
        const a0 = i * 0.36;
        const sx = cx + a0 * 11 * squashX;
        const sy = cy - ry * 0.72;
        const ex = cx + a0 * 35 * squashX;
        const ey = cy - ry * 0.12 + Math.abs(i) * 4;
        for (let k = 0; k <= 16; k++) {
          const u = k / 16;
          const px = sx + (ex - sx) * u + Math.sin(u * Math.PI) * i * 2.5;
          const py = sy + (ey - sy) * u;
          put(px, py, K);
          if (u < 0.6) put(px + 1, py, K);
        }
      }

      // Split open pinched crown revealing savory dark woodcut meat filling inside!
      const topY = cy - ry * 0.8;
      oval(cx, topY + 6, 15 * squashX, 8.5 * squashY, (x, y) => {
        // Rich stippled savory meat filling inside cracked crust!
        const tex = (((x * 3 + y) % 4 === 0) && bayer(x, y) < 0.85);
        const h = (y - (topY - 2)) / 16;
        if (Math.hypot(x - (cx - 3), y - (topY + 4)) < 2.2) return W;
        return tex || bayer(x, y) < (0.58 + h * 0.25) ? K : W;
      });
      // Pinched wavy dough collar lips framing the cracked opening
      for (let x = Math.round(cx - 16 * squashX); x <= Math.round(cx + 16 * squashX); x++) {
        const u = (x - cx) / (16 * squashX);
        const wave = Math.sin(u * Math.PI * 3) * 1.8;
        put(x, topY + 12 + wave, K);
        put(x, topY + 13 + wave, W);
        put(x, topY + 14 + wave, W);
      }
      // Upper pinched rim edge
      line(cx - 14 * squashX, topY + 4, cx - 5, topY - 2, K);
      line(cx + 14 * squashX, topY + 4, cx + 5, topY - 2, K);
    }, 3);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    // Gentle mochi-soft squishy breathing bounce!
    const sq = Math.sin(ph * 2) * 0.045;
    renderBun(1 - sq, 1 + sq);

    // Plump billowing black-rimmed white steam clouds curling straight up from the cracked peak!
    for (let i = 0; i < 4; i++) {
      const u = ((t / 48) + i * 0.25) % 1;
      const sx = 78 + Math.sin(u * Math.PI * 2.5 + i * 1.7) * 9;
      const sy = 56 - u * 40;
      const env = Math.sin(u * Math.PI);
      const r = 4.5 + env * (6.5 + i * 0.6);
      steamPuff(sx, sy, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return steaming_pork_bun_mono;
},
function(){
const flexed_bicep_spark_mono = (() => {
  // 力こぶが光る元気な腕　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);
  let target = buf;
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    target[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function withOutline(drawFn, t = 2) {
    target = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    drawFn();
    target = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - t);
    const x1 = Math.min(N - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t);
    const y1 = Math.min(N - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.6) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) {
                hit = true;
                break;
              }
            }
          }
        }
        if (hit) buf[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.max(2, Math.floor(minY)); y <= Math.min(N - 3, Math.ceil(maxY)); y++) {
      const sy = y + 0.013;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function oval(cx, cy, rx, ry, shadeFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          put(x, y, typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      put(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }

  function sparkle(sx, sy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    withOutline(() => {
      for (let i = -ri; i <= ri; i++) {
        put(sx + i, sy, W);
        put(sx, sy + i, W);
      }
      const k = Math.max(1, Math.floor(ri * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) put(sx + dx, sy + dy, W);
        }
      }
    }, 1);
  }

  function renderArm(flex) {
    const peakLift = flex * 6.5;
    const fistShift = Math.round(flex * 3.5);

    withOutline(() => {
      // Lower horizontal arm connecting sleeve to elbow & curved muscular forearm rising to wrist
      poly([
        [28, 86], [56, 86], [96, 84], [116, 56], [126, 62],
        [124, 98], [108, 120], [82, 122], [28, 120]
      ], (x, y) => {
        const ny = (y - 84) / 38;
        // Rich underside woodcut shadow along lower triceps/elbow
        if (ny > 0.62) return bayer(x, y) < (0.48 + (ny - 0.62) * 0.65) ? K : W;
        if (x > 112 && y > 78) return bayer(x, y) < 0.44 ? K : W;
        return bayer(x, y) < (0.04 + Math.max(0, ny) * 0.24) ? K : W;
      });

      // Huge round bulging flexed BICEP peak rising proudly in center!
      const bcx = 64, bcy = 84 - peakLift * 0.55;
      const brx = 27 + flex * 2.5, bry = 24 + peakLift * 0.85;
      oval(bcx, bcy, brx, bry, (x, y) => {
        const u = (x - bcx) / brx;
        const v = (y - bcy) / bry;
        // Crisp bright sunlit highlight crescent across upper-left bicep peak
        if (u < 0.22 && v < -0.18 && Math.hypot(u + 0.25, v + 0.45) < 0.56) {
          return W;
        }
        // Subtle muscle engraving shade curving along lower-right contour
        const lit = -u * 0.46 - v * 0.65;
        let shade = 0.06;
        if (lit < 0.1) shade = 0.22 + (-lit) * 0.34;
        if (u > 0.52 && v > -0.1) shade = Math.max(shade, 0.52);
        return bayer(x, y) < shade ? K : W;
      });

      // Crisp curved anatomical crease separating bicep peak from inner forearm fold!
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const cx1 = 83 + u * 8 - flex * 2;
        const cy1 = 76 - peakLift * 0.3 + u * 26;
        put(cx1, cy1, K);
        if (u > 0.2 && u < 0.8) put(cx1 + 1, cy1, K);
      }

      // Crisp short striped athletic sleeve cuff on left edge angled dynamically!
      poly([[22, 84], [39, 86], [36, 122], [19, 120]], (x, y) => {
        if (x > 34) return W; // white stitched hem
        if (y > 96 && y < 101) return W; // crisp athletic stripe
        const diag = ((x + y) % 4 === 0);
        const shade = (y > 106) ? 0.78 : 0.56;
        return diag || bayer(x, y) < shade ? K : W;
      });

      // Bold striped athletic wrist sweatband!
      const wx = 114 - fistShift, wy = 56;
      poly([[wx - 11, wy + 2], [wx + 15, wy + 8], [wx + 13, wy + 19], [wx - 13, wy + 13]], (x, y) => {
        const ly = y - wy;
        if (ly > 7 && ly < 11) return bayer(x, y) < 0.72 ? K : W;
        return W;
      });

      // Clenched proud heroic fist on top of forearm wrist!
      const fx = 116 - fistShift, fy = 45;
      oval(fx, fy, 14, 12.5, (x, y) => {
        const u = (x - fx) / 14, v = (y - fy) / 12.5;
        if (v > 0.45) return bayer(x, y) < 0.42 ? K : W;
        if (u < 0.1 && v < -0.1) return W;
        return bayer(x, y) < (0.1 + Math.max(0, u) * 0.25) ? K : W;
      });
      // Stacked curled finger knuckles & crisp thumb wrap!
      for (let i = -1; i <= 1; i++) {
        line(fx - 7 + i * 5, fy - 11, fx - 6 + i * 5, fy + 2, K);
      }
      // Curled thumb locking across knuckles
      oval(fx - 5, fy + 3, 7.5, 4.2, (x, y) => (y < fy + 3 ? W : (bayer(x, y) < 0.35 ? K : W)));
      line(fx - 12, fy + 3, fx + 3, fy + 4, K);

      // Subtle classic muscle flex highlight dash curves hugging bicep crown
      for (let a = -2.2; a <= -1.2; a += 0.14) {
        const hx = bcx + Math.cos(a) * (brx - 5);
        const hy = bcy + Math.sin(a) * (bry - 4);
        put(hx, hy, W);
      }
    }, 3);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    // Energetic flex pulse ("power pump!") holding peak proudly then relaxing slightly
    const flex = 0.5 + 0.5 * Math.cos(ph);
    renderArm(flex);

    // Sharp bursting star glints & flexing energy dashes popping above the bicep peak!
    const p1 = clamp((flex - 0.1) / 0.9, 0, 1);
    const p2 = clamp(0.5 + 0.5 * Math.sin(ph - 0.9), 0, 1);
    if (p1 > 0.1) sparkle(54, 34 - p1 * 4, 2 + p1 * 8);
    if (p2 > 0.18) sparkle(85, 42 - p2 * 4, 2 + p2 * 6.5);
    if (p1 > 0.25) {
      // Classic radiating comic flex dashes around upper bicep crest
      const lift = Math.round(p1 * 5);
      line(36, 51 - lift, 30, 44 - lift, K);
      line(45, 42 - lift, 42, 33 - lift, K);
      line(73, 42 - lift, 75, 34 - lift, K);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flexed_bicep_spark_mono;
}
]);
