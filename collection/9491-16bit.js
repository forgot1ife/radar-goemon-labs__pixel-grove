window.pixelBatch("9491-16bit",[
function(){
const ui_share_nodes_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const lBuf = new Uint32Array(S * S);
  const nBuf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const BAR = [c32("#102c63"), c32("#1a52ab"), c32("#2c82e0"), c32("#5cb8ff"), c32("#9ce0ff")];
  const ORB = [c32("#0c2459"), c32("#164aa3"), c32("#237ae3"), c32("#4aaaff"), c32("#8cd4ff"), c32("#d9f4ff"), c32("#ffffff")];
  const PULSE = [c32("#78e8ff"), c32("#ffe97a"), c32("#ffffff")];

  function setPx(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = c;
  }

  function composeOutlined(layer) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (layer[i]) { view[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) view[i] = K;
      }
    }
  }

  function drawStrut(x0, y0, x1, y1, pulseU) {
    const dx = x1 - x0, dy = y1 - y0;
    const L = dx * dx + dy * dy;
    const r = 3.5;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const px = x0 + u * dx, py = y0 + u * dy;
        const ex = x - px, ey = y - py;
        const d = Math.hypot(ex, ey);
        if (d > r) continue;

        // Cylindrical lighting perpendicular to strut
        const perp = (ex * -dy + ey * dx) / Math.sqrt(L);
        let bi = perp < -1.5 ? 3 : perp < 0.8 ? 2 : perp < 2.2 ? 1 : 0;
        // Flowing light bead traveling from left source node to right node!
        const pd = Math.abs(u - pulseU);
        if (pulseU >= -0.05 && pulseU <= 1.05 && pd < 0.16) {
          if (pd < 0.06 && d < 2.2) { setPx(lBuf, x, y, PULSE[2]); continue; }
          if (pd < 0.11 && d < 2.8) { setPx(lBuf, x, y, PULSE[1]); continue; }
          bi = 4;
        }
        setPx(lBuf, x, y, BAR[bi]);
      }
    }
  }

  function drawNode(cx, cy, r, boost) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const z = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / (r * r)));
        let l = -0.46 * dx / r - 0.52 * dy / r + 0.68 * z + boost * 0.28;
        let oi = Math.max(0, Math.min(5, Math.floor(l * 5.2)));
        // Crisp glossy outer rim reflection + inner bright bead
        if (d > r - 1.2 && dx + dy > 3.0) oi = 0;
        if (Math.hypot(dx + r * 0.34, dy + r * 0.34) < r * 0.22) oi = 6;
        else if (Math.hypot(dx + r * 0.28, dy + r * 0.28) < r * 0.36) oi = Math.max(oi, 5);
        // Bright subtle cyan center glow when receiving energy orb
        if (boost > 0.5 && d < 3.0) oi = 6;
        setPx(nBuf, x, y, ORB[oi]);
      }
    }
  }

  function spark(x, y, r) {
    if (r <= 0) return;
    setPx(view, x, y, PULSE[2]);
    for (let i = 1; i <= r; i++) {
      const c = i === r ? PULSE[0] : PULSE[2];
      setPx(view, x - i, y, c);
      setPx(view, x + i, y, c);
      setPx(view, x, y - i, c);
      setPx(view, x, y + i, c);
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    lBuf.fill(0);
    nBuf.fill(0);
    view.fill(0);

    const nL = [18, 34];
    const nT = [49, 17];
    const nB = [49, 51];

    // Smooth energy flow wave: starts at left node -> streams out both lines -> pops right nodes!
    let pTop = -1, pBot = -1;
    let bL = 0, bT = 0, bB = 0;
    if (t >= 0 && t < 5) bL = Math.sin((t / 5) * Math.PI);
    if (t >= 4 && t <= 22) pTop = (t - 4) / 18;
    if (t >= 6 && t <= 24) pBot = (t - 6) / 18;
    if (t >= 20 && t < 28) bT = Math.sin(((t - 20) / 8) * Math.PI);
    if (t >= 22 && t < 30) bB = Math.sin(((t - 22) / 8) * Math.PI);

    drawStrut(nL[0], nL[1], nT[0], nT[1], pTop);
    drawStrut(nL[0], nL[1], nB[0], nB[1], pBot);

    drawNode(nL[0], nL[1], 8.6 + bL * 0.8, bL);
    drawNode(nT[0], nT[1], 8.4 + bT * 0.9, bT);
    drawNode(nB[0], nB[1], 8.4 + bB * 0.9, bB);

    composeOutlined(lBuf);
    composeOutlined(nBuf);

    // Extra twinkling arrival sparks at destination nodes
    if (t >= 21 && t <= 27) {
      const r = [0, 1, 2, 3, 2, 1, 0][t - 21];
      spark(56, 9, r);
    }
    if (t >= 23 && t <= 29) {
      const r = [0, 1, 2, 3, 2, 1, 0][t - 23];
      spark(56, 58, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_share_nodes_16bit;
},
function(){
const ui_bookmark_star_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const GOLD = [c32("#8f430b"), c32("#c46d0c"), c32("#e89a13"), c32("#ffc821"), c32("#ffe259"), c32("#fff6b0"), c32("#ffffff")];
  const WHITE = c32("#ffffff");

  function setPx(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = c;
  }

  // Distance to a rounded 5-pointed star (exact signed distance field for plump smooth tips!)
  function starSDF(px, py, rOut, rIn, rot, round) {
    const ang = Math.atan2(py, px) - rot + Math.PI * 0.5;
    const sector = (Math.PI * 2) / 5;
    let a = ((ang % sector) + sector) % sector;
    if (a > sector * 0.5) a = sector - a;

    // Triangle edge from outer point (0, rOut) to inner valley (sector/2, rIn)
    const p0x = 0, p0y = rOut;
    const p1x = Math.sin(sector * 0.5) * rIn;
    const p1y = Math.cos(sector * 0.5) * rIn;
    const qx = Math.sin(a) * Math.hypot(px, py);
    const qy = Math.cos(a) * Math.hypot(px, py);

    const ex = p1x - p0x, ey = p1y - p0y;
    const wx = qx - p0x, wy = qy - p0y;
    const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    const cx = p0x + ex * t, cy = p0y + ey * t;
    const dist = Math.hypot(qx - cx, qy - cy);
    // Outward normal points right/up (+x, +y side)
    const cross = ex * wy - ey * wx;
    const sign = cross > 0 ? 1 : -1;
    return dist * sign - round;
  }

  function sparkle(x, y, r) {
    if (r <= 0) return;
    setPx(view, x, y, WHITE);
    for (let i = 1; i <= r; i++) {
      const c = i === r ? GOLD[5] : WHITE;
      setPx(view, x - i, y, c);
      setPx(view, x + i, y, c);
      setPx(view, x, y - i, c);
      setPx(view, x, y + i, c);
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    buf.fill(0);

    // Elastic "purun!" jelly bounce (scale squash/stretch + cute tiny wobble tilt)
    let sx = 1.0, sy = 1.0, rot = 0.0, dyOff = 0;
    if (t >= 3 && t < 7) { sx = 1.07; sy = 0.93; dyOff = 1; }
    else if (t >= 7 && t < 12) { sx = 0.95; sy = 1.07; dyOff = -2; rot = -0.05; }
    else if (t >= 12 && t < 17) { sx = 1.04; sy = 0.97; dyOff = 0; rot = 0.04; }
    else if (t >= 17 && t < 22) { sx = 0.98; sy = 1.02; dyOff = -1; rot = -0.015; }

    const cx = 34;
    const cy = 36 + dyOff;
    const shinePos = -24 + t * 2.1;

    for (let y = 4; y <= S - 5; y++) {
      for (let x = 4; x <= S - 5; x++) {
        const dx = (x - cx) / sx;
        const dy = (y - cy) / sy;
        // Negate y since starSDF treats +y as top point
        const d = starSDF(dx, -dy, 23.0, 10.6, rot, 3.2);
        if (d > 0) continue;

        // Faceted 3D star ridge normals (10 radiating crystal bevel facets!)
        const ang = Math.atan2(-dy, dx) - rot + Math.PI * 0.5;
        const sector = (Math.PI * 2) / 5;
        let a = ((ang % sector) + sector) % sector;
        const halfFace = a < sector * 0.5 ? -1 : 1; // left vs right bevel slope
        const facetAng = ang - (a - (halfFace < 0 ? 0.3 : sector * 0.7));
        const nx = Math.cos(facetAng) * 0.65 * (halfFace < 0 ? -1 : 1);
        const ny = -Math.sin(ang) * 0.5;
        const rNorm = Math.hypot(dx, dy) / 26.0;

        // Combine faceted bevel + plump rounded pillow dome
        let light = 0.52 + 0.36 * (-0.55 * (dx / 25) - 0.65 * (dy / 25)) + (halfFace < 0 ? 0.14 : -0.14);
        // Chunky deep bottom/right edge thickness bevel
        if (d > -2.6) {
          light = dy > 2 || dx > 5 ? 0.08 : (dx < -2 && dy < 3 ? 0.92 : 0.45);
        } else if (rNorm < 0.28 && dy < 2) {
          light += 0.24;
        }
        // Subtle inner facet ridge shadow near valleys
        if (Math.abs(a - sector * 0.5) < 0.08 && d < -2) light -= 0.16;
        if (a < 0.06 || a > sector - 0.06) light += 0.18;

        // Glossy sheen wave gliding across the golden star
        const sd = Math.abs((dx + dy * 0.65) - shinePos);
        if (sd < 3.5 && d < -1.5) light = Math.max(light, 0.96);
        else if (sd < 6.5 && d < -1.5) light = Math.max(light, 0.78);

        let gi = Math.max(0, Math.min(6, Math.floor(light * 5.8)));
        if (d <= -1.8 && d >= -4.8 && dx < -3 && dy < -10) gi = 6;
        setPx(buf, x, y, GOLD[gi]);
      }
    }

    // Thick crisp dark outline
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }

    // Three lively twinkling pixel sparkles around the star!
    if (t >= 4 && t <= 12) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0][t - 4];
      sparkle(56, 13, r);
    }
    if (t >= 14 && t <= 22) {
      const r = [0, 1, 2, 3, 3, 2, 1, 0, 0][t - 14];
      sparkle(11, 16, r);
    }
    if (t >= 21 && t <= 29) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][t - 21];
      sparkle(58, 50, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_bookmark_star_16bit;
},
function(){
const ui_heart_like_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const H = [c32("#6b1033"), c32("#a81847"), c32("#de2a5e"), c32("#ff4f82"), c32("#ff87ac"), c32("#ffccd9"), c32("#ffffff")];
  const GOLD = c32("#ffe366");
  const WHITE = c32("#ffffff");

  function setPx(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = c;
  }

  // Plump rounded iconic heart field function (gives super juicy 16bit lobes!)
  function insideHeart(nx, ny) {
    // Classic smooth implicit heart scaled for plump full lobes
    const x = nx * 1.18;
    const y = -ny * 1.18 + 0.16;
    const a = x * x + y * y - 1.0;
    return a * a * a - x * x * y * y * y;
  }

  function droplet(x, y, r, col) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    setPx(view, x, y, WHITE);
    if (r >= 2) {
      setPx(view, x - 1, y, col);
      setPx(view, x + 1, y, col);
      setPx(view, x, y - 1, col);
      setPx(view, x, y + 1, col);
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    buf.fill(0);

    // Big joyful "poyon!" heartbeat squash & stretch loop
    let sx = 1.0, sy = 1.0, dyOff = 0;
    if (t >= 2 && t < 5) { sx = 1.06; sy = 0.92; dyOff = 2; }
    else if (t >= 5 && t < 9) { sx = 0.95; sy = 1.10; dyOff = -2; }
    else if (t >= 9 && t < 13) { sx = 1.09; sy = 1.04; dyOff = -1; }
    else if (t >= 13 && t < 17) { sx = 0.98; sy = 0.97; dyOff = 1; }
    else if (t >= 17 && t < 20) { sx = 1.04; sy = 1.02; dyOff = 0; }
    else if (t >= 20 && t < 23) { sx = 0.99; sy = 0.99; dyOff = 0; }

    const cx = 34;
    const cy = 35 + dyOff;
    const scale = 23.0;

    for (let y = 4; y <= S - 5; y++) {
      for (let x = 4; x <= S - 5; x++) {
        const nx = (x - cx) / (scale * sx);
        const ny = (y - cy) / (scale * sy);
        const v = insideHeart(nx, ny);
        if (v > 0) continue;

        // Pillowy 3D shading using normal gradient estimate
        const gx = insideHeart(nx + 0.04, ny) - v;
        const gy = insideHeart(nx, ny + 0.04) - v;
        const gLen = Math.hypot(gx, gy) || 1;
        const rim = Math.min(1, -v * 1.45);
        const light = 0.52 + 0.34 * (-0.52 * nx - 0.62 * ny) + 0.25 * rim - 0.14 * (gx * 0.5 + gy * 0.5) / gLen;

        let hi = Math.max(0, Math.min(4, Math.floor(light * 4.5)));
        // Deep juicy underside crescent shadow
        if (v > -0.18 && (nx > 0.08 || ny > 0.18)) hi = 0;
        else if (v > -0.34 && (nx > 0.28 || ny > 0.32)) hi = Math.min(hi, 1);

        // Soft warm coral-pink bounce on lower right lobe curve
        if (nx > 0.22 && nx < 0.62 && ny > -0.45 && ny < -0.18 && v < -0.12) hi = Math.max(hi, 4);

        // Glossy jelly-bean curved highlight on left upper lobe!
        const lx = nx + 0.42;
        const ly = ny + 0.38;
        const ld = Math.hypot(lx * 1.1 + ly * 0.45, ly * 0.9 - lx * 0.35);
        if (ld < 0.18) { setPx(buf, x, y, WHITE); continue; }
        if (ld < 0.28 && nx < -0.1) { setPx(buf, x, y, H[5]); continue; }
        // Cute tiny secondary highlight dot
        if (Math.hypot(nx + 0.18, ny + 0.18) < 0.075) { setPx(buf, x, y, WHITE); continue; }
        // Gentle specular bead on right lobe peak
        if (Math.hypot(nx - 0.34, ny + 0.42) < 0.065) { setPx(buf, x, y, H[4]); continue; }

        setPx(buf, x, y, H[hi]);
      }
    }

    // Thick crisp dark outline
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }

    // Cute tiny light particles hopping out on each "poyon!" beat
    if (t >= 7 && t <= 18) {
      const p = (t - 7) / 11;
      const r1 = p < 0.65 ? 2 : 1;
      droplet(15 - p * 6, 17 - p * 8, r1, H[4]);
      droplet(53 + p * 6, 16 - p * 7, r1, GOLD);
      if (t >= 9 && t <= 17) {
        const q = (t - 9) / 8;
        droplet(11 - q * 3, 45 - q * 7, 1, H[5]);
        droplet(57 + q * 3, 43 - q * 6, 1, H[4]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_heart_like_16bit;
},
function(){
const ui_comment_bubble_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const B = [c32("#0f2b63"), c32("#184ca6"), c32("#247be0"), c32("#4aaaff"), c32("#8ad4ff"), c32("#d4f2ff")];
  const LINE_SH = c32("#124599");
  const LINE_MID = c32("#dcecff");
  const WHITE = c32("#ffffff");

  function setPx(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = c;
  }

  function roundedRectSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function drawLineBar(x0, x1, cy, frac, glow) {
    if (frac <= 0.02) return;
    const endX = x0 + (x1 - x0) * frac;
    const r = 2.0;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r + 1.5); y++) {
      for (let x = Math.floor(x0 - r); x <= Math.ceil(endX + r); x++) {
        const cx = x < x0 ? x0 : x > endX ? endX : x;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) {
          // Crisp bright white horizontal bar with subtle soft cool-blue bottom edge
          const col = glow > 0.5 ? WHITE : (y > cy + 1.0 ? LINE_MID : WHITE);
          setPx(buf, x, y, col);
        } else if (d <= r + 1.2 && y > cy) {
          // Subtle recessed drop shadow right underneath each bar
          setPx(buf, x, y, LINE_SH);
        }
      }
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.4);
    buf.fill(0);

    const cx = 34, cy = 31 + bob;
    const hw = 24.5, hh = 19.0, rad = 9.0;

    // 1. Plump rounded 3D blue speech bubble + cute curved bottom-left tail
    for (let y = 4; y <= S - 5; y++) {
      for (let x = 4; x <= S - 5; x++) {
        const dBox = roundedRectSDF(x, y, cx, cy, hw, hh, rad);
        // Curved triangular tail tucked smoothly beneath lower-left corner
        const ty = y - (48 + bob);
        let inTail = false;
        if (ty >= -2 && ty <= 11) {
          const leftE = 18 - ty * 0.55;
          const rightE = 29 - ty * 1.45;
          if (x >= leftE && x <= rightE) inTail = true;
        }
        if (dBox > 0 && !inTail) continue;

        // 3D beveled bubble shading: keep main body vibrant azure sky blue!
        const u = (x - (cx - hw)) / (hw * 2);
        const v = (y - (cy - hh)) / (hh * 2);
        let l = 0.88 - 0.22 * u - 0.30 * v;
        let bi = Math.max(1, Math.min(4, Math.floor(l * 4.7)));

        // Thick glossy top rim bevel & dark lower 3D lip thickness
        if (dBox > -2.5 && !inTail) {
          if (y < cy - hh + 4) bi = 5;
          else if (x < cx - hw + 4 && y < cy + 4) bi = 4;
          else if (y > cy + hh - 3.0 || x > cx + hw - 2.6) bi = 0;
        }
        if (inTail && dBox > -0.5) {
          bi = x < 20 ? 3 : (ty > 6 ? 0 : 1);
        }
        setPx(buf, x, y, B[bi]);
      }
    }

    // Crisp glossy highlight pill along upper-left corner curve
    for (let i = 0; i < 11; i++) {
      setPx(buf, 16 + i, 14 + bob, B[5]);
      if (i >= 1 && i <= 7) setPx(buf, 16 + i, 15 + bob, WHITE);
    }
    setPx(buf, 13, 17 + bob, B[5]);
    setPx(buf, 13, 18 + bob, B[4]);
    setPx(buf, 14, 16 + bob, WHITE);

    // 2. Three neat white horizontal message lines inside!
    // Frame 0 shows all 3 crisp lines cleanly; over loop they animate top-to-bottom & shine!
    let f1 = 1, f2 = 1, f3 = 1;
    let g1 = 0, g2 = 0, g3 = 0;
    if (t >= 8 && t < 16) {
      f1 = Math.min(1, (t - 8) / 5);
      f2 = 0; f3 = 0;
      g1 = t >= 12 ? 1 : 0;
    } else if (t >= 16 && t < 23) {
      f1 = 1;
      f2 = Math.min(1, (t - 16) / 5);
      f3 = 0;
      g2 = t >= 20 ? 1 : 0;
    } else if (t >= 23 && t < 30) {
      f1 = 1; f2 = 1;
      f3 = Math.min(1, (t - 23) / 4);
      g3 = t >= 26 ? 1 : 0;
    } else if (t >= 30) {
      g1 = g2 = g3 = 1;
    }

    drawLineBar(20, 48, 22 + bob, f1, g1);
    drawLineBar(20, 48, 30 + bob, f2, g2);
    drawLineBar(20, 39, 38 + bob, f3, g3);

    // Thick crisp dark outline
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }

    // Subtle tiny highlight sparkle near top-right when all 3 lines glow
    if (t >= 30 && t <= 34) {
      const r = [1, 2, 3, 2, 1][t - 30];
      const sx = 57, sy = 11 + bob;
      view[sy * S + sx] = WHITE;
      for (let k = 1; k <= r; k++) {
        view[sy * S + (sx - k)] = k === r ? B[5] : WHITE;
        view[sy * S + (sx + k)] = k === r ? B[5] : WHITE;
        view[(sy - k) * S + sx] = k === r ? B[5] : WHITE;
        view[(sy + k) * S + sx] = k === r ? B[5] : WHITE;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_comment_bubble_16bit;
},
function(){
const ui_check_circle_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const EM = [c32("#0a473a"), c32("#0e6e4f"), c32("#189e66"), c32("#35cc82"), c32("#78efa8"), c32("#c7ffdc"), c32("#effff4")];
  const CHK_SH = c32("#0a523c");
  const CHK_B = c32("#d4ffea");
  const WHITE = c32("#ffffff");

  function setPx(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = c;
  }

  function distSeg(px, py, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (x0 + t * dx), py - (y0 + t * dy));
  }

  function sparkle(x, y, r) {
    if (r <= 0) return;
    setPx(view, x, y, WHITE);
    for (let i = 1; i <= r; i++) {
      const c = i === r ? EM[5] : WHITE;
      setPx(view, x - i, y, c);
      setPx(view, x + i, y, c);
      setPx(view, x, y - i, c);
      setPx(view, x, y + i, c);
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);

    // Subtle celebratory bounce when check completes drawing
    let r = 24.5;
    if (t >= 20 && t < 24) r = [25.2, 25.8, 25.4, 24.8][t - 20];
    const cx = 34, cy = 34;
    const shinePos = -32 + t * 2.5;

    // 1. Beveled glossy emerald circular badge medallion
    for (let y = 4; y <= S - 5; y++) {
      for (let x = 4; x <= S - 5; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;

        let ei;
        if (d > r - 3.6) {
          // Outer glossy raised bezel rim
          const l = -0.58 * dx / r - 0.62 * dy / r + 0.5;
          ei = Math.max(0, Math.min(5, Math.floor(l * 5.2)));
          if (d > r - 1.3 && dx + dy > 8) ei = 0;
        } else if (d > r - 4.7) {
          // Crisp recessed inner groove ring separating rim and face
          ei = dx + dy < 0 ? 0 : 4;
        } else {
          // Lush convex emerald medallion interior
          const z = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / ((r - 3) * (r - 3))));
          const l = -0.45 * dx / r - 0.52 * dy / r + 0.65 * z;
          ei = Math.max(0, Math.min(4, Math.floor(l * 4.5)));
          // Glossy diagonal sheen gliding across badge
          const sd = Math.abs((dx + dy * 0.7) - shinePos);
          if (sd < 3.0) ei = Math.min(5, ei + 2);
          else if (sd < 5.5) ei = Math.min(4, ei + 1);
        }

        // Top-left curved glass specular pill
        if (d < r - 5.5 && d > r - 10.5 && dx < -4 && dy < -7 && dx > -17) ei = 5;
        setPx(buf, x, y, EM[ei]);
      }
    }

    // 2. Bold chunky rounded white checkmark drawing smoothly left -> bottom -> upper-right!
    // Frame 0 shows full crisp checkmark!
    let prog = 1.0;
    let checkBounce = 0;
    if (t >= 8 && t < 20) prog = (t - 8) / 11;
    else if (t >= 20 && t < 25) checkBounce = [-1, -2, -1, 0, 0][t - 20];

    const p0x = 21, p0y = 34 + checkBounce;
    const p1x = 30, p1y = 43 + checkBounce;
    const p2x = 47, p2y = 25 + checkBounce;
    const len1 = Math.hypot(p1x - p0x, p1y - p0y);
    const len2 = Math.hypot(p2x - p1x, p2y - p1y);
    const total = len1 + len2;
    const drawLen = total * Math.min(1, prog);

    function checkDist(px, py) {
      if (drawLen <= 0.2) return 999;
      if (drawLen <= len1) {
        const u = drawLen / len1;
        return distSeg(px, py, p0x, p0y, p0x + (p1x - p0x) * u, p0y + (p1y - p0y) * u);
      }
      const d1 = distSeg(px, py, p0x, p0y, p1x, p1y);
      const u2 = (drawLen - len1) / len2;
      const d2 = distSeg(px, py, p1x, p1y, p1x + (p2x - p1x) * u2, p1y + (p2y - p1y) * u2);
      return Math.min(d1, d2);
    }

    // First drop shadow underneath the checkmark
    for (let y = 16; y <= 54; y++) {
      for (let x = 14; x <= 55; x++) {
        if (checkDist(x - 1, y - 2.3) <= 4.1) setPx(buf, x, y, CHK_SH);
      }
    }
    // Crisp bold white checkmark with cool mint bevel edge
    for (let y = 16; y <= 54; y++) {
      for (let x = 14; x <= 55; x++) {
        const d = checkDist(x, y);
        if (d <= 3.7) {
          const isBot = checkDist(x, y + 1.0) > 3.7;
          setPx(buf, x, y, isBot && t < 20 ? CHK_B : WHITE);
        }
      }
    }

    // Thick crisp dark outline
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }

    // Celebration twinkle sparks bursting near upper-right checkmark tip
    if (t >= 20 && t <= 28) {
      const r1 = [0, 1, 2, 3, 3, 2, 1, 0, 0][t - 20];
      sparkle(56, 13, r1);
      const r2 = [0, 0, 1, 2, 2, 1, 0, 0, 0][t - 20];
      sparkle(13, 18, r2);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_check_circle_16bit;
},
function(){
const ui_alert_triangle_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const YEL = [c32("#8a4508"), c32("#c47108"), c32("#f0a611"), c32("#ffd12b"), c32("#ffe86b"), c32("#fff7b8"), c32("#ffffff")];
  const MARK = c32("#2a1a29");
  const MARK_HI = c32("#4e384d");
  const WHITE = c32("#ffffff");

  function setPx(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = c;
  }

  // Exact signed distance to an equilateral triangle (then subtract radius for plump rounded corners!)
  function triSDF(px, py, ax, ay, bx, by, cx, cy, round) {
    function segDist(x0, y0, x1, y1) {
      const dx = x1 - x0, dy = y1 - y0;
      const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(px - (x0 + t * dx), py - (y0 + t * dy));
    }
    const d = Math.min(segDist(ax, ay, bx, by), segDist(bx, by, cx, cy), segDist(cx, cy, ax, ay));
    const s1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const s2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const s3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const inside = (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
    return (inside ? -d : d) - round;
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    buf.fill(0);

    // Light attention tremble on beat + pulsing warm warning radiance
    const shakeSeq = [0, 0, -1, 2, -2, 2, -1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const sx = shakeSeq[t];
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    const cx = 34 + sx;
    const ax = cx, ay = 17;
    const bx = cx - 20.5, by = 50;
    const dxT = cx + 20.5, dyT = 50;

    // 1. Chunky rounded golden-yellow warning triangle with 3D bevel frame
    for (let y = 4; y <= S - 5; y++) {
      for (let x = 4; x <= S - 5; x++) {
        const d = triSDF(x, y, ax, ay, bx, by, dxT, dyT, 5.6);
        if (d > 0) continue;

        let yi;
        if (d > -3.2) {
          // Outer glossy beveled rim (bright left slope, deep amber base & right)
          if (y > 52) yi = 0;
          else if (x < cx - 2 && y < 44) yi = 5;
          else if (x > cx + 2 && y > 26) yi = 1;
          else yi = 4;
        } else if (d > -4.6) {
          // Subtle inner amber bevel ring separating frame & vivid face
          yi = y > 49 || x > cx + 5 ? 4 : 1;
        } else {
          // Vivid golden face pulsing brightly with warning energy
          const v = (y - 14) / 40;
          const u = (x - (cx - 22)) / 44;
          let l = 0.72 - v * 0.25 - u * 0.2 + pulse * 0.16;
          yi = Math.max(2, Math.min(5, Math.floor(l * 5.0)));
          if (pulse > 0.78 && Math.hypot(x - cx, y - 34) < 12) yi = 5;
        }
        setPx(buf, x, y, YEL[yi]);
      }
    }

    // Crisp glossy specular streak along the upper-left sloped triangle rim
    for (let k = 0; k < 12; k++) {
      setPx(buf, cx - 3 - k * 1.15, 16 + k * 1.85, WHITE);
      if (k > 1 && k < 10) setPx(buf, cx - 2 - k * 1.15, 16 + k * 1.85, YEL[5]);
    }

    // 2. Bold dark carved exclamation mark (!) centered cleanly inside!
    // Tapered rounded upper bar (y: 25..39)
    for (let y = 25; y <= 39; y++) {
      const u = (y - 25) / 14;
      let hw = 3.8 - u * 1.4;
      if (y === 25) hw = 2.4;
      else if (y === 26) hw = 3.3;
      else if (y === 39) hw = 1.8;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const edge = x <= Math.floor(cx - hw) && y <= 29;
        setPx(buf, x, y, edge ? MARK_HI : MARK);
      }
    }
    // Chunky round lower dot (cy: 46, r: 3.1)
    for (let y = 42; y <= 50; y++) {
      for (let x = Math.floor(cx - 4); x <= Math.ceil(cx + 4); x++) {
        const dist = Math.hypot(x - cx, y - 46.0);
        if (dist <= 3.15) {
          setPx(buf, x, y, (x - cx < -1.1 && y - 46.0 < -1.1) ? MARK_HI : MARK);
        }
      }
    }

    // Thick crisp dark outline
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }

    // Pulsing warning ray pips near the peak during shake/alert peak
    if (pulse > 0.65 || (t >= 2 && t <= 7)) {
      const pCols = [[cx, 7], [cx - 9, 10], [cx + 9, 10]];
      for (const [rx, ry] of pCols) {
        if (rx >= 4 && rx <= S - 5 && ry >= 4 && ry <= S - 5) {
          view[ry * S + rx] = WHITE;
          if (rx === cx) {
            view[(ry - 1) * S + rx] = YEL[4];
            view[(ry + 1) * S + rx] = YEL[4];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_alert_triangle_16bit;
},
function(){
const ui_info_circle_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const BL = [c32("#0f2b63"), c32("#184da6"), c32("#247be0"), c32("#45a4ff"), c32("#80ccff"), c32("#c9ecff")];
  const SH = c32("#0f3f8c");
  const ICE = c32("#d6f0ff");
  const WHITE = c32("#ffffff");

  function setPx(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = c;
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    buf.fill(0);

    // Calm reassuring breathing pulse
    const breath = Math.sin(ph);
    const r = 24.5 + breath * 1.1;
    const cx = 34, cy = 34;
    const shinePos = -34 + t * 2.5;

    // 1. Crystal-clear sapphire-azure glossy beveled circular medallion
    for (let y = 4; y <= S - 5; y++) {
      for (let x = 4; x <= S - 5; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;

        let bi;
        if (d > r - 3.6) {
          // Outer glossy beveled rim ring
          const l = -0.58 * dx / r - 0.62 * dy / r + 0.5;
          bi = Math.max(0, Math.min(5, Math.floor(l * 5.2)));
          if (d > r - 1.3 && dx + dy > 8) bi = 0;
        } else if (d > r - 4.7) {
          // Inner recessed seam ring
          bi = dx + dy < 0 ? 0 : 4;
        } else {
          // Luminous convex blue disc
          const z = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / ((r - 3) * (r - 3))));
          const l = -0.45 * dx / r - 0.52 * dy / r + 0.65 * z + breath * 0.08;
          bi = Math.max(0, Math.min(4, Math.floor(l * 4.5)));
          // Calm sweeping light sheen gliding smoothly across the blue circle
          const sd = Math.abs((dx + dy * 0.7) - shinePos);
          if (sd < 2.8) bi = Math.min(5, bi + 2);
          else if (sd < 5.5) bi = Math.min(4, bi + 1);
        }

        // Curved glass highlight pill on upper-left quadrant
        if (d < r - 5.5 && d > r - 10.5 && dx < -4 && dy < -7 && dx > -17) bi = 5;
        setPx(buf, x, y, BL[bi]);
      }
    }

    // 2. Clean bold lowercase-style white info glyph (round dot + vertical rounded bar!)
    const dotGlow = t >= 8 && t <= 16;
    const barGlow = t >= 15 && t <= 26;

    // Subtle deep-cobalt drop shadow beneath dot & stem
    for (let y = 18; y <= 52; y++) {
      for (let x = 26; x <= 44; x++) {
        // Dot shadow
        if (Math.hypot(x - (cx + 1), y - 24.0) <= 3.7) setPx(buf, x, y, SH);
        // Stem shadow (with tiny subtle rounded serif foot/head for friendly elegance!)
        if (y >= 31 && y <= 49 && Math.abs(x - (cx + 1)) <= 3.4) setPx(buf, x, y, SH);
        if (y >= 46 && y <= 49 && Math.abs(x - (cx + 1)) <= 5.6) setPx(buf, x, y, SH);
        if (y >= 31 && y <= 34 && x >= cx - 4 && x <= cx + 2) setPx(buf, x, y, SH);
      }
    }

    // Bright white top dot
    for (let y = 18; y <= 27; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        const d = Math.hypot(x - cx, y - 22.2);
        if (d <= 3.6) {
          setPx(buf, x, y, dotGlow ? WHITE : (y > 24.2 && x > cx ? ICE : WHITE));
        }
      }
    }
    // Bright white vertical rounded stem with subtle friendly top flag & base foot
    for (let y = 29; y <= 47; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        let hit = false;
        // Main vertical rounded column
        if (y >= 31 && y <= 45 && Math.abs(x - cx) <= 3.3) hit = true;
        // Rounded top cap pointing softly left
        if (y >= 29 && y <= 33 && Math.hypot(x - cx, y - 31.3) <= 3.3) hit = true;
        if (y >= 29 && y <= 32 && x >= cx - 5.2 && x <= cx) hit = true;
        // Rounded bottom horizontal foot so it reads unmistakably as help/info
        if (y >= 44 && y <= 47 && x >= cx - 5.6 && x <= cx + 5.6) {
          if (!((y === 47 || y === 44) && Math.abs(x - cx) > 4.6)) hit = true;
        }
        if (hit) {
          setPx(buf, x, y, barGlow ? WHITE : (y === 47 ? ICE : WHITE));
        }
      }
    }

    // Thick crisp dark outline
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }

    // Soft star glint on upper-left rim
    if (t >= 10 && t <= 18) {
      const r1 = [0, 1, 2, 3, 2, 1, 0, 0, 0][t - 10];
      if (r1 > 0) {
        const sx = 17, sy = 15;
        view[sy * S + sx] = WHITE;
        for (let k = 1; k <= r1; k++) {
          view[sy * S + (sx - k)] = k === r1 ? BL[5] : WHITE;
          view[sy * S + (sx + k)] = k === r1 ? BL[5] : WHITE;
          view[(sy - k) * S + sx] = k === r1 ? BL[5] : WHITE;
          view[(sy + k) * S + sx] = k === r1 ? BL[5] : WHITE;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_info_circle_16bit;
},
function(){
const ui_refresh_arrows_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const BL = [c32("#0f2b63"), c32("#184ba6"), c32("#247be0"), c32("#45a4ff"), c32("#80ccff"), c32("#cef0ff"), c32("#ffffff")];

  function normAng(a) {
    const two = Math.PI * 2;
    return ((a % two) + two) % two;
  }

  // Exact polar + triangle distance test for one clockwise curved arrow!
  // Local frame: arc ribbon spans from local angle 0 -> arcLen, with rounded tail & chunky arrowhead at arcLen!
  function testArrow(dx, dy, baseAngle) {
    const r = Math.hypot(dx, dy);
    const a = normAng(Math.atan2(dy, dx) - baseAngle);
    const rMid = 18.8;
    const halfW = 4.6;
    const arcLen = 2.08; // ~119° bold sweeping ribbon

    // 1. Curved rounded ribbon shaft
    let hit = false;
    let bevel = 0; // -1 outer, +1 inner, 0 center
    if (a >= 0 && a <= arcLen && Math.abs(r - rMid) <= halfW) {
      hit = true;
      bevel = Math.abs(r - rMid) / halfW;
    }
    // Rounded tail cap at angle 0
    const tx = Math.cos(0) * rMid, ty = Math.sin(0) * rMid;
    const rx = Math.cos(a) * r, ry = Math.sin(a) * r;
    if (Math.hypot(rx - tx, ry - ty) <= halfW) {
      hit = true;
    }

    // 2. Chunky arrowhead pointing clockwise at the end of the arc (angle = arcLen)
    const tipA = arcLen + 0.44;
    const headBaseA = arcLen - 0.08;
    const ax = Math.cos(tipA) * (rMid + 0.2), ay = Math.sin(tipA) * (rMid + 0.2);
    const bx = Math.cos(headBaseA) * (rMid - 9.8), by = Math.sin(headBaseA) * (rMid - 9.8);
    const cx = Math.cos(headBaseA) * (rMid + 9.8), cy = Math.sin(headBaseA) * (rMid + 9.8);

    // Point-in-triangle check for arrowhead
    const s1 = (rx - bx) * (ay - by) - (ax - bx) * (ry - by);
    const s2 = (rx - cx) * (by - cy) - (bx - cx) * (ry - cy);
    const s3 = (rx - ax) * (cy - ay) - (cx - ax) * (ry - ay);
    const inHead = (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
    if (inHead) {
      hit = true;
      bevel = Math.max(bevel, 0.35);
    }

    return hit ? { r, a, inHead, bevel } : null;
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);

    // Silky smooth clockwise rotation (exact 180° swap in 36 frames = seamless loop at 5°/frame!)
    const spin = (t / 36) * Math.PI;
    const base1 = -2.25 + spin;
    const base2 = base1 + Math.PI;

    const cx = 34, cy = 34;

    for (let y = 3; y <= S - 4; y++) {
      for (let x = 3; x <= S - 4; x++) {
        const dx = x - cx, dy = y - cy;
        const h1 = testArrow(dx, dy, base1);
        const h2 = h1 ? null : testArrow(dx, dy, base2);
        const hit = h1 || h2;
        if (!hit) continue;

        // World-space directional top-left 3D lighting (stays anchored as arrows spin!)
        const len = Math.hypot(dx, dy) || 1;
        let light = 0.68 + 0.34 * (-0.52 * (dx / len) - 0.58 * (dy / len));

        // Bevel rim shading across radial cross-section
        const rEdge = hit.r - 18.8;
        if (!hit.inHead) {
          if (rEdge < -2.9) light += (dy < 0 ? 0.22 : -0.14);
          else if (rEdge > 2.9) light += (dy < 0 ? 0.14 : -0.26);
        }
        // Subtle gradient brighter toward the leading arrowhead tip!
        light += (hit.a / 2.6 - 0.45) * 0.20;

        // Tiny glossy glint pulse gliding right behind each arrowhead!
        if (hit.a > 1.55 && hit.a < 2.08 && !hit.inHead && Math.abs(rEdge) < 2.2 && dy < 6) {
          light += 0.26;
        }

        let bi = Math.max(1, Math.min(5, Math.floor(light * 4.9)));
        if (dx < -8 && dy < -8 && rEdge < -1.2) bi = Math.max(bi, 5);
        if (dy > 14 && rEdge > 2.8) bi = 0;

        // Crisp white specular speck on the upper-left sweeping arrow edge
        if (dx >= -18 && dx <= -8 && dy >= -18 && dy <= -12 && bi === 5 && hit.r > 18.5 && hit.r < 21.5) {
          buf[y * S + x] = BL[6];
        } else {
          buf[y * S + x] = BL[bi];
        }
      }
    }

    // Thick crisp dark outline around both curved arrows
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_refresh_arrows_16bit;
},
function(){
const ui_print_preview_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const backBuf = new Uint32Array(S * S);
  const bodyBuf = new Uint32Array(S * S);
  const outBuf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const BODY = [c32("#5a6785"), c32("#8b9ab8"), c32("#bcc8de"), c32("#e4eaf5"), c32("#f7f9ff"), c32("#ffffff")];
  const DARK = [c32("#181c2e"), c32("#272f47"), c32("#3d4869"), c32("#5a678c")];
  const PAPER = [c32("#aebad1"), c32("#d8e1f0"), c32("#f2f6ff"), c32("#ffffff")];
  const INK = [c32("#1d64cf"), c32("#459dff"), c32("#8090ad")];
  const LED_ON = c32("#47f58d");
  const LED_HI = c32("#d8ffea");
  const LED_OFF = c32("#1c7849");
  const BTN_B = c32("#3fa2ff");
  const BTN_Y = c32("#ffd138");

  function setPx(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = c;
  }

  function composeOutlined(layer) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (layer[i]) { view[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) view[i] = K;
      }
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    backBuf.fill(0);
    bodyBuf.fill(0);
    outBuf.fill(0);
    view.fill(0);

    // Smooth printing animation: frame 0 shows printed sheet nicely extended!
    // Cycle: lower printed sheet slides out smoothly -> brief hold -> crisp feed reset!
    let outLen = 18;
    let inDip = 0;
    let shakeY = 0;
    if (t >= 0 && t < 12) {
      outLen = 17 + Math.round((t / 12) * 3);
      inDip = Math.round((t / 12) * 2);
    } else if (t >= 12 && t < 16) {
      outLen = 20;
      inDip = 2;
    } else if (t >= 16 && t < 36) {
      // Smoothly feed a fresh sheet out from 7 -> 17
      const p = (t - 16) / 20;
      outLen = Math.round(7 + p * 10);
      inDip = Math.round((1 - p) * 3);
      shakeY = (t % 4 === 0 && t < 32) ? 1 : 0;
    }

    const cx = 34;

    // 1. Rear angled dark feeder tray + blank white input paper sheet going in!
    for (let y = 10; y <= 24; y++) {
      for (let x = 16; x <= 52; x++) {
        if (y === 10 && (x === 16 || x === 52)) continue;
        setPx(backBuf, x, y, x < 19 ? DARK[2] : (x > 49 ? DARK[0] : DARK[1]));
      }
    }
    // White input sheet standing upright in top tray
    const inTop = 9 + inDip;
    for (let y = inTop; y <= 24; y++) {
      for (let x = 20; x <= 48; x++) {
        // Subtle crisp corner fold shadow on right edge
        const col = y > 21 ? PAPER[1] : (x > 45 ? PAPER[1] : (x < 23 ? PAPER[3] : PAPER[2]));
        setPx(backBuf, x, y, col);
      }
    }
    // Tiny light top edge highlight on input paper
    for (let x = 20; x <= 48; x++) setPx(backBuf, x, inTop, PAPER[3]);

    // 2. Compact white 3D rounded desktop printer body!
    const byTop = 21 + shakeY;
    const byBot = 48 + shakeY;
    for (let y = byTop; y <= byBot; y++) {
      const hw = y < byTop + 4 ? 23.0 + (y - byTop) * 0.45 : 24.5;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        // Rounded outer corners
        if (y === byTop && Math.abs(x - cx) > 20) continue;
        if (y === byBot && Math.abs(x - cx) > 22) continue;

        const u = (x - (cx - hw)) / (hw * 2);
        const v = (y - byTop) / (byBot - byTop);
        let bi;
        if (y < byTop + 6) {
          // Smooth sunlit upper deck plate
          bi = y === byTop ? 5 : (u > 0.78 ? 2 : u < 0.25 ? 5 : 4);
        } else if (y === byTop + 6) {
          // Subtle horizontal molding seam crease
          bi = 1;
        } else if (y === byTop + 7) {
          bi = u < 0.65 ? 5 : 3;
        } else if (y > byBot - 4) {
          // Thick lower body shaded chin
          bi = u > 0.7 ? 0 : 1;
        } else {
          // Front curved pearl-white body casing
          bi = u < 0.22 ? 4 : u < 0.68 ? 3 : u < 0.88 ? 2 : 1;
        }
        setPx(bodyBuf, x, y, BODY[bi]);
      }
    }

    // Input slot bevel opening right along top deck
    for (let x = 18; x <= 50; x++) {
      setPx(bodyBuf, x, byTop + 1, DARK[0]);
      setPx(bodyBuf, x, byTop + 2, DARK[1]);
    }
    // Cute tiny recessed side ventilation slits on left cheek
    for (const vx of [13, 15, 17]) {
      for (let y = byTop + 13; y <= byTop + 18; y++) {
        setPx(bodyBuf, vx, y, BODY[0]);
      }
    }

    // Upper-right control panel strip: recessed slate housing + green LED + 2 mini buttons!
    for (let y = byTop + 10; y <= byTop + 13; y++) {
      for (let x = 39; x <= 53; x++) {
        setPx(bodyBuf, x, y, DARK[1]);
      }
    }
    const ledLit = (t % 12) < 9;
    // Green power LED
    setPx(bodyBuf, 50, byTop + 11, ledLit ? LED_ON : LED_OFF);
    setPx(bodyBuf, 51, byTop + 11, ledLit ? LED_HI : LED_OFF);
    setPx(bodyBuf, 50, byTop + 12, ledLit ? LED_ON : LED_OFF);
    setPx(bodyBuf, 51, byTop + 12, ledLit ? LED_ON : DARK[0]);
    // Sky-blue & warm-yellow mini round status buttons
    setPx(bodyBuf, 45, byTop + 11, BTN_B);
    setPx(bodyBuf, 46, byTop + 11, BTN_B);
    setPx(bodyBuf, 45, byTop + 12, DARK[2]);
    setPx(bodyBuf, 46, byTop + 12, DARK[2]);
    setPx(bodyBuf, 41, byTop + 11, BTN_Y);
    setPx(bodyBuf, 42, byTop + 11, BTN_Y);
    setPx(bodyBuf, 41, byTop + 12, DARK[2]);
    setPx(bodyBuf, 42, byTop + 12, DARK[2]);

    // Deep dark front output slot cavity housing!
    const slotTop = 38 + shakeY;
    const slotBot = 46 + shakeY;
    for (let y = slotTop; y <= slotBot; y++) {
      for (let x = 16; x <= 52; x++) {
        if (y === slotTop && (x === 16 || x === 52)) continue;
        setPx(bodyBuf, x, y, y < slotTop + 3 ? DARK[0] : (x < 19 || x > 49 ? DARK[1] : DARK[2]));
      }
    }
    // Crisp lower chrome/silver tray lip edge
    for (let x = 17; x <= 51; x++) {
      setPx(bodyBuf, x, slotBot + 1, BODY[1]);
    }

    // 3. Crisp printed sheet sliding smoothly out from the dark slot!
    const sheetTop = 41 + shakeY;
    const sheetBot = Math.min(59, sheetTop + outLen);
    for (let y = sheetTop; y <= sheetBot; y++) {
      // Slight subtle perspective widening as paper comes closer to viewer!
      const p = (y - sheetTop) / 19;
      const hw = 13.5 + p * 2.2;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        let col;
        if (y < sheetTop + 2) col = PAPER[0]; // soft cast shadow under slot overhang
        else if (y === sheetBot) col = PAPER[1];
        else if (x > cx + hw - 2.2) col = PAPER[1];
        else if (x < cx - hw + 2.2) col = PAPER[3];
        else col = PAPER[2];
        setPx(outBuf, x, y, col);
      }
    }

    // Neat abstract printed graphic bars (blue banner header + crisp mini lines — ZERO text!)
    const rowDefs = [
      { dy: 4, w: 9, col: INK[0], h: 2 },
      { dy: 8, w: 10, col: INK[1], h: 1 },
      { dy: 11, w: 11, col: INK[2], h: 1 },
      { dy: 14, w: 8, col: INK[2], h: 1 },
      { dy: 17, w: 10, col: INK[1], h: 1 }
    ];
    for (const rd of rowDefs) {
      const py = sheetTop + rd.dy;
      if (py + rd.h > sheetBot - 1) continue;
      for (let h = 0; h < rd.h; h++) {
        for (let x = cx - rd.w; x <= cx + (rd.w > 9 ? 8 : rd.w - 2); x++) {
          if (rd.dy === 4 && h === 0 && x < cx - 3) setPx(outBuf, x, py + h, INK[1]);
          else setPx(outBuf, x, py + h, rd.col);
        }
      }
    }

    // Composite rear tray -> white printer body -> emerging printed sheet cleanly!
    composeOutlined(backBuf);
    composeOutlined(bodyBuf);
    composeOutlined(outBuf);

    // Tiny glossy green LED sheen dot when actively printing
    if (ledLit && shakeY === 0) {
      setPx(view, 51, byTop + 10, LED_HI);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_print_preview_16bit;
},
function(){
const ui_camera_photo_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const NAVY = [c32("#191f3b"), c32("#283159"), c32("#3e4a7d"), c32("#5c6ba3"), c32("#8394cc")];
  const GRIP = [c32("#14172b"), c32("#222847"), c32("#333c63")];
  const SLV = [c32("#44506e"), c32("#7180a3"), c32("#a8b8d6"), c32("#dce6f7"), c32("#ffffff")];
  const LENS = [c32("#091638"), c32("#102c6e"), c32("#1950b5"), c32("#2882f0"), c32("#5cc2ff"), c32("#a8ebff"), c32("#ffffff")];
  const FLASH = [c32("#9eb0cf"), c32("#d8e6ff"), c32("#ffffff")];
  const RED = c32("#ff5269");
  const GOLD = c32("#ffe875");
  const WHITE = c32("#ffffff");

  function setPx(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = c;
  }

  function roundedRectSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function flare(x, y, r) {
    if (r <= 0) return;
    setPx(view, x, y, WHITE);
    for (let i = 1; i <= r; i++) {
      const col = i > r - 2 ? GOLD : WHITE;
      setPx(view, x - i, y, col);
      setPx(view, x + i, y, col);
      setPx(view, x, y - i, col);
      setPx(view, x, y + i, col);
    }
    if (r >= 4) {
      const d = Math.floor(r * 0.55);
      for (let i = 1; i <= d; i++) {
        setPx(view, x - i, y - i, WHITE);
        setPx(view, x + i, y - i, WHITE);
        setPx(view, x - i, y + i, WHITE);
        setPx(view, x + i, y + i, WHITE);
      }
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);

    // Shutter snap timing: button dips -> big bright white flash burst -> lens blink -> recoil!
    const snap = t >= 11 && t <= 14;
    const btnDy = snap ? 2 : 0;
    const recoil = (t === 13 || t === 14) ? 1 : 0;
    const flashPow = t >= 12 && t <= 19 ? [1.0, 1.0, 0.9, 0.7, 0.5, 0.3, 0.15, 0.05][t - 12] : 0;
    const blink = t === 13 || t === 14 ? (t === 13 ? 0.55 : 0.25) : 1.0;

    const cx = 34, cy = 37 + recoil;

    // 1. Top protruding shutter button (left) & viewfinder prism hump (center)
    // Shutter button (silver chrome cap)
    for (let y = 14 + btnDy + recoil; y <= 20 + recoil; y++) {
      for (let x = 14; x <= 23; x++) {
        if (y === 14 + btnDy + recoil && (x === 14 || x === 23)) continue;
        setPx(buf, x, y, y <= 15 + btnDy + recoil ? SLV[4] : (x < 19 ? SLV[3] : SLV[1]));
      }
    }
    // Cute rounded center prism/viewfinder bulge
    for (let y = 13 + recoil; y <= 21 + recoil; y++) {
      const hw = y === 13 + recoil ? 7.5 : y === 14 + recoil ? 9.5 : 11.2;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const ni = y === 13 + recoil ? 4 : (x < cx - 3 ? 3 : x > cx + 5 ? 0 : 2);
        setPx(buf, x, y, NAVY[ni]);
      }
    }

    // 2. Main chunky dark-navy compact camera body
    const hw = 25.0, hh = 17.5, rad = 6.2;
    for (let y = 17 + recoil; y <= 57 + recoil; y++) {
      for (let x = 6; x <= 62; x++) {
        const d = roundedRectSDF(x, y, cx, cy, hw, hh, rad);
        if (d > 0) continue;

        let ni;
        if (y < 25 + recoil) {
          // Lighter slate-navy top deck plate strip
          ni = y < 21 + recoil ? 3 : 2;
          if (x > 52) ni = 1;
          if (y === 20 + recoil && x < 42) ni = 4;
        } else if (y === 25 + recoil) {
          ni = 0; // crisp horizontal trim groove
        } else if (d > -2.5) {
          ni = (y > 50 + recoil || x > 55) ? 0 : 3;
        } else {
          // Deep navy-indigo main camera body
          ni = x < 18 ? 2 : x < 46 ? 1 : 0;
        }

        // Textured ribbed side grip pad along the left cheek
        if (x >= 11 && x <= 16 && y >= 28 + recoil && y <= 52 + recoil) {
          const rib = ((x - 11) % 2 === 0);
          setPx(buf, x, y, rib ? GRIP[2] : GRIP[0]);
          continue;
        }
        setPx(buf, x, y, NAVY[ni]);
      }
    }

    // Small glowing red recording/self-timer indicator LED
    setPx(buf, 49, 21 + recoil, snap ? WHITE : RED);
    setPx(buf, 50, 21 + recoil, RED);

    // 3. Bright white glossy rectangular FLASH lamp panel on upper-right!
    for (let y = 27 + recoil; y <= 33 + recoil; y++) {
      for (let x = 47; x <= 56; x++) {
        if ((y === 27 + recoil || y === 33 + recoil) && (x === 47 || x === 56)) continue;
        // Dark metallic frame bezel around flash glass
        if (y === 27 + recoil || y === 33 + recoil || x === 47 || x === 56) {
          setPx(buf, x, y, SLV[flashPow > 0.3 ? 4 : 1]);
          continue;
        }
        if (flashPow > 0.25) {
          setPx(buf, x, y, WHITE);
        } else {
          // Glossy cool white diagonal stripes inside flash glass
          setPx(buf, x, y, (x + y) % 4 === 0 ? FLASH[2] : FLASH[1]);
        }
      }
    }

    // 4. Big centerpiece protruding round BLUE camera lens!
    const lcx = cx - 1;
    const lcy = cy + 1;
    const rOuter = 13.8;
    for (let y = Math.floor(lcy - rOuter); y <= Math.ceil(lcy + rOuter); y++) {
      for (let x = Math.floor(lcx - rOuter); x <= Math.ceil(lcx + rOuter); x++) {
        const dx = x - lcx, dy = y - lcy;
        const d = Math.hypot(dx, dy);
        if (d > rOuter) continue;

        // Outer brushed silver lens barrel bevel
        if (d > 11.4) {
          const l = -0.55 * dx / rOuter - 0.62 * dy / rOuter + 0.52;
          setPx(buf, x, y, SLV[Math.max(0, Math.min(4, Math.floor(l * 4.6)))]);
          continue;
        }
        // Dark ribbed focus ring rim
        if (d > 9.9) {
          setPx(buf, x, y, (dx + dy < 0) ? GRIP[2] : GRIP[0]);
          continue;
        }
        // Inner brushed silver optical ring collar
        if (d > 8.8) {
          setPx(buf, x, y, (dx + dy < -2) ? SLV[4] : SLV[1]);
          continue;
        }

        // Rich concave sapphire-cobalt-sky-blue optical glass lens!
        const gR = d / 8.8;
        // Blink / aperture shutter closure effect during snap
        if (blink < 1.0 && d > 8.8 * blink) {
          setPx(buf, x, y, LENS[0]);
          continue;
        }

        // Curved optical coating layers & deep dark central pupil
        let li;
        if (d < 3.4) {
          li = 0; // deep dark inner glass aperture
        } else {
          const l = -0.45 * dx / 8.8 + 0.45 * dy / 8.8 + 0.5;
          li = Math.max(1, Math.min(4, Math.floor(l * 4.2)));
          // Upper-left bright blue optical reflection crescent
          if (dx < -1 && dy < -1 && d > 4.2 && d < 8.2) li = 5;
          // Lower-right soft teal-blue inner bounce light
          if (dx > 1.5 && dy > 1.5 && d > 4.6 && d < 7.8) li = 4;
        }
        // Glossy crisp curved white lens glass specular pills!
        if (Math.hypot(dx + 3.8, dy + 3.8) < 1.85) li = 6;
        else if (Math.hypot(dx - 3.6, dy - 4.0) < 1.15) li = 5;
        else if (Math.hypot(dx + 1.8, dy + 5.6) < 0.95) li = 6;
        if (flashPow > 0.65 && d < 4.5) li = Math.min(6, li + 2);

        setPx(buf, x, y, LENS[li]);
      }
    }

    // Thick crisp dark outline
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }

    // Huge snappy white camera FLASH burst flare radiating from the flash lamp!
    if (flashPow > 0) {
      const rFlare = Math.round(flashPow * 10);
      flare(52, 30 + recoil, Math.min(10, rFlare));
    }
    // Gentle resting lens twinkle right after flash settles
    if (t >= 22 && t <= 29) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][t - 22];
      flare(28, 33 + recoil, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_camera_photo_16bit;
}
]);
