window.pixelBatch("6911-mono",[
function(){
const duffle_coat_toggle_mono = (() => {
  // 木製トグル留めの紺ダッフルコート　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }
  function woolPixel(x, y, baseDens, highlight) {
    if (highlight) return bayer(x, y) < 0.24 ? BLACK : WHITE;
    const twill = ((x + y) % 4 === 0) ? 0.16 : 0;
    const cross = ((x - y + 300) % 7 === 0) && baseDens > 0.62 ? 0.14 : 0;
    return bayer(x, y) < clamp(baseDens + twill + cross, 0, 1) ? BLACK : WHITE;
  }

  function renderFrame(t) {
    buf.fill(0);
    const phase = (t / 48) * Math.PI * 2;
    const breeze = Math.sin(phase) * 3.8;
    const ripple = Math.sin(phase * 2) * 1.4;

    // 1) Left & right sleeves (fast analytic span per scanline -> <0.6ms!)
    for (let y = 42; y <= 116; y++) {
      const f = (y - 42) / 74;
      const sway = breeze * (0.25 + f * 0.6);
      // Left sleeve x range
      const lOut = 42 - f * 22 + sway;
      const lIn = 49 - f * 7 + sway * 0.8;
      for (let x = Math.floor(lOut); x <= Math.ceil(lIn); x++) {
        const edge = x < lOut + 2.8 || x > lIn - 2.6 || y < 44.5 || y > 113.2;
        if (edge || (y > 103 && y < 107)) { plot(x, y, BLACK); continue; }
        plot(x, y, woolPixel(x, y, 0.48 + f * 0.14, x < lOut + 12 && ((x + y) & 1) === 0));
      }
      // Right sleeve x range
      const rIn = 107 + f * 7 + sway * 0.8;
      const rOut = 114 + f * 22 + sway;
      for (let x = Math.floor(rIn); x <= Math.ceil(rOut); x++) {
        const edge = x < rIn + 2.6 || x > rOut - 2.8 || y < 44.5 || y > 113.2;
        if (edge || (y > 103 && y < 107)) { plot(x, y, BLACK); continue; }
        plot(x, y, woolPixel(x, y, 0.66 + f * 0.14, false));
      }
    }

    // 2) Main heavy flared duffle coat torso with billowing lower hem
    for (let y = 34; y <= 139; y++) {
      const v = (y - 34) / 104;
      const cx = 78 + breeze * v * 0.72;
      const hw = y < 45 ? 24 + (y - 34) * 1.45 : 40 - Math.sin((y - 45) / 93 * Math.PI * 0.6) * 1.8 + Math.pow((y - 45) / 93, 2) * 5.2;
      const x0 = Math.floor(cx - hw), x1 = Math.ceil(cx + hw);
      const hemCurve = 136 + Math.cos(((x0 - cx) / hw) * Math.PI) * ripple;
      void hemCurve;
      const placketX = 78 + v * breeze * 0.52;
      const pxL = 47 + breeze * 0.5, pxR = 88 + breeze * 0.5;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / hw;
        const hemY = 136.5 + (Math.abs(u) > 0.35 ? 1.5 : 0) + u * ripple;
        if (y > hemY) continue;
        const edge = x < x0 + 3 || x > x1 - 3 || y < 36.8 || y > hemY - 2.8;
        if (edge) { plot(x, y, BLACK); continue; }
        if (Math.abs(x - placketX) < 1.3 && y > 46) { plot(x, y, BLACK); continue; }
        if (Math.abs(x - (placketX - 9)) < 0.9 && y > 46 && (y % 4 !== 0)) { plot(x, y, BLACK); continue; }
        if (Math.abs(y - (53 - Math.abs(u) * 5)) < 1.2 && Math.abs(u) < 0.9) { plot(x, y, BLACK); continue; }
        if ((x >= pxL && x <= pxL + 21 && y >= 96 && y <= 121) || (x >= pxR && x <= pxR + 21 && y >= 96 && y <= 121)) {
          const lx = x <= pxL + 21 ? x - pxL : x - pxR;
          if (lx < 1.5 || lx > 19.5 || y < 97.5 || y > 119.5 || (y > 101.8 && y < 104.2)) {
            plot(x, y, BLACK);
            continue;
          }
        }
        let dens = 0.50 + Math.max(0, u) * 0.22 + v * 0.14;
        const hl = (u < -0.4 && v < 0.65 && Math.abs(u + 0.6) < 0.2) || (x > placketX - 8 && x < placketX - 2 && v < 0.85);
        const fold = Math.sin(u * 6.5 + breeze * 0.1 + v * 1.4);
        if (v > 0.5) { if (fold > 0.55) dens += 0.18; else if (fold < -0.55) dens -= 0.16; }
        plot(x, y, woolPixel(x, y, dens, hl && (y & 1) === 0));
      }
    }

    // 3) Cozy standing hooded collar with tartan plaid lining peeking inside!
    for (let y = 15; y <= 46; y++) {
      const f = (y - 15) / 31;
      const hw = f < 0.18 ? 22 + f * 30 : 27 + (f - 0.18) * 5.5;
      const x0 = Math.floor(78 - hw), x1 = Math.ceil(78 + hw);
      const botY = 46 - Math.abs(((x0) - 78) / 32) * 3;
      void botY;
      for (let x = x0; x <= x1; x++) {
        const edge = x < x0 + 2.8 || x > x1 - 2.8 || y < 17.6 || y > 43.2 + (1 - Math.abs((x - 78) / hw)) * 3.0;
        if (edge) { plot(x, y, BLACK); continue; }
        const inD = Math.hypot((x - 78) / 16, (y - 31) / 8.5);
        if (inD < 1.0) {
          if (inD > 0.84) { plot(x, y, BLACK); continue; }
          const plaid = (Math.floor(x / 5) % 2 === 0) !== (Math.floor(y / 5) % 2 === 0);
          plot(x, y, plaid ? (bayer(x, y) < 0.52 ? BLACK : WHITE) : WHITE);
          continue;
        }
        const dens = 0.42 + ((x - 50) / 58) * 0.25 + f * 0.18;
        plot(x, y, woolPixel(x, y, dens, y < 22 && x < 76));
      }
    }

    // 4) Three carved wooden horn toggle buttons + rope loops
    for (let i = 0; i < 3; i++) {
      const ty = 63 + i * 19;
      const cx = Math.round(78 + ((ty - 34) / 104) * breeze * 0.55);
      for (const side of [-1, 1]) {
        const px = cx + side * 14;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            plot(px + dx, ty + dy, Math.abs(dx) === 3 || Math.abs(dy) === 3 ? BLACK : WHITE);
          }
        }
      }
      for (let x = cx - 14; x <= cx + 14; x++) {
        const droop = (1 - Math.pow((x - cx) / 14, 2)) * (1.8 + Math.sin(phase - i * 0.5) * 0.8);
        plot(x, ty + droop - 1, BLACK);
        plot(x, ty + droop, WHITE);
        plot(x, ty + droop + 1, BLACK);
      }
      for (let x = cx - 9; x <= cx + 9; x++) {
        const u = (x - cx) / 9;
        const hw = 3.2 * (1 - u * u * 0.35);
        const tilt = Math.round(u * 1.4 + Math.sin(phase - i * 0.4) * 0.8);
        for (let dy = Math.floor(-hw - 1); dy <= Math.ceil(hw + 1); dy++) {
          const edge = Math.abs(dy) > hw - 0.8 || Math.abs(u) > 0.88;
          plot(x, ty + tilt + dy, edge ? BLACK : (dy < 0 ? WHITE : bayer(x, ty + dy) < 0.38 ? BLACK : WHITE));
        }
      }
    }

    // Crisp gentle winter wind swirl hugging right edge of lower hem
    const wShift = Math.sin(phase) * 4;
    for (let s = 0; s < 10; s++) {
      const wx = Math.round(123 + s * 1.1 + wShift * 0.5);
      const wy = Math.round(118 + Math.sin((s / 10) * Math.PI * 1.5) * 2.5);
      plot(wx, wy, BLACK);
      plot(wx, wy - 1, WHITE);
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return duffle_coat_toggle_mono;
},
function(){
const coral_trident_dagger_mono = (() => {
  // 三又の枝を持つ珊瑚の短剣　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black
  const bladeMask = new Uint8Array(N * N); // 1 silver lit bevel, 2 silver shade bevel
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setBase(x, y, v) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) base[y * N + x] = v;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  // Diagonal orientation axis: pommel bottom-left (30, 126) -> central tip top-right (129, 27)
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2; // along blade upward-right
  const nx = -Math.SQRT1_2, ny = -Math.SQRT1_2; // perpendicular left-up

  function toLocal(x, y) {
    // Slightly larger scale (0.90) fills ~79% hero occupancy cleanly inside 156px!
    const dx = (x - 67) * 0.89, dy = (y - 89) * 0.89;
    return [dx * ux + dy * uy, dx * nx + dy * ny]; // (along, perp)
  }

  // Bake intricate coral hilt, wrapped grip, branching coral crossguard, and razor trident blades
  for (let y = 10; y <= 146; y++) {
    for (let x = 10; x <= 146; x++) {
      const [s, p] = toLocal(x, y); // s=0 is guard center
      const idx = y * N + x;

      // 1) Center long silver spear blade (s: 8..84)
      if (s >= 6 && s <= 84) {
        const f = (s - 6) / 78;
        const hw = 7.4 * (1 - Math.pow(f, 1.35)) + (f < 0.14 ? (0.14 - f) * 14 : 0);
        if (Math.abs(p) <= hw) {
          if (Math.abs(p) > hw - 2.3 || s > 81.5) { setBase(x, y, 2); continue; }
          if (Math.abs(p) < 0.9) { setBase(x, y, 2); continue; } // sharp center fuller ridge
          bladeMask[idx] = p > 0 ? 1 : 2;
          setBase(x, y, p > 0 ? 1 : (bayer(x, y) < 0.42 + (Math.abs(p) / hw) * 0.25 ? 2 : 1));
          continue;
        }
      }

      // 2) Flared curved left & right trident side prongs (s: 12..62)
      for (const side of [-1, 1]) {
        const pCenter = side * (16.5 + Math.sin(clamp((s - 8) / 48, 0, 1) * Math.PI * 0.55) * 6.5 - Math.max(0, s - 38) * 0.26);
        if (s >= 9 && s <= 62) {
          const f = (s - 9) / 53;
          const hw = 4.6 * Math.sin(Math.pow(clamp(1 - f, 0, 1), 0.72) * Math.PI * 0.5);
          if (Math.abs(p - pCenter) <= hw) {
            if (Math.abs(p - pCenter) > hw - 2.1 || s > 59.5) { setBase(x, y, 2); continue; }
            bladeMask[idx] = p > pCenter ? 1 : 2;
            setBase(x, y, p > pCenter ? 1 : bayer(x, y) < 0.48 ? 2 : 1);
          }
        }
        // Curved branching coral guard arm joining base to side prong
        if (s >= -6 && s <= 15) {
          const f = clamp(Math.abs(p) / 24, 0, 1);
          const armS = 3.5 + f * f * 8.5;
          const armW = 4.8 * (1 - f * 0.25);
          if (p * side > 2 && Math.abs(p) < 25.5 && Math.abs(s - armS) <= armW) {
            const edge = Math.abs(s - armS) > armW - 2.2 || Math.abs(p) > 23.2;
            // Knobby organic coral stipple texture
            const pore = ((x * 7 + y * 13) % 19 === 0);
            setBase(x, y, edge ? 2 : (pore ? 2 : (s > armS ? 1 : bayer(x, y) < 0.58 ? 2 : 1)));
          }
          // Cute small coral side twigs jutting outward from crossguard
          const twigD = Math.hypot(p - side * 27, s - 2.5);
          if (twigD < 5.5) setBase(x, y, twigD > 3.2 ? 2 : (s > 2.5 ? 1 : bayer(x, y) < 0.5 ? 2 : 1));
          const twig2 = Math.hypot(p - side * 21, s + 6.5);
          if (twig2 < 4.5) setBase(x, y, twig2 > 2.4 ? 2 : (s > -6.5 ? 1 : bayer(x, y) < 0.55 ? 2 : 1));
        }
      }

      // 3) Wrapped branch-coral hilt grip (s: -44..-5)
      if (s >= -45 && s <= -4) {
        const hw = 5.4 + Math.sin(((s + 45) / 41) * Math.PI) * 1.1;
        if (Math.abs(p) <= hw) {
          if (Math.abs(p) > hw - 2.3) { setBase(x, y, 2); continue; }
          // Crisp alternating diagonal pearl-leather wrap stripes
          const band = Math.floor((s + p * 0.8 + 100) / 5.5);
          if (Math.abs(((s + p * 0.8 + 100) % 5.5) - 0.6) < 0.8) setBase(x, y, 2);
          else if (band % 2 === 0) setBase(x, y, p > 0 ? 1 : bayer(x, y) < 0.25 ? 2 : 1);
          else setBase(x, y, bayer(x, y) < 0.58 - p * 0.06 ? 2 : 1);
          continue;
        }
      }

      // 4) Carved coral round pommel finial at handle base (s: -49)
      const pomD = Math.hypot(s + 50, p);
      if (pomD < 8.4) {
        if (pomD > 5.8) setBase(x, y, 2);
        else setBase(x, y, p > 1.5 && s > -51 ? 1 : bayer(x, y) < 0.45 ? 2 : 1);
      }

      // 5) Central round sea-gem cabochon collar at guard center (s: 0, p: 0)
      const gemD = Math.hypot(s - 1, p);
      if (gemD < 8.5) {
        if (gemD > 6.2) setBase(x, y, 2);
        else if (gemD > 4.4) setBase(x, y, p > 0 ? 1 : bayer(x, y) < 0.35 ? 2 : 1);
        else setBase(x, y, (s > 1 && p > 0) ? 1 : bayer(x, y) < 0.72 ? 2 : 1);
      }
    }
  }

  function sparkle(sx, sy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { plot(sx + i, sy, BLACK); plot(sx, sy + i, BLACK); }
    for (let i = -r; i <= r; i++) { plot(sx + i, sy, WHITE); plot(sx, sy + i, WHITE); }
    if (r >= 3) { plot(sx - 1, sy - 1, WHITE); plot(sx + 1, sy + 1, WHITE); }
  }

  function renderFrame(t) {
    const sheenPos = ((t / 48) * 110) - 5;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { buf[i] = 0; continue; }
      const bm = bladeMask[i];
      if (bm) {
        const x = i % N, y = (i / N) | 0;
        const [s] = toLocal(x, y);
        // Glistening water-gloss glint band gliding swiftly toward trident prong tips!
        if (Math.abs(s - sheenPos) < 6.5) {
          buf[i] = WHITE;
          continue;
        }
      }
      buf[i] = v === 2 ? BLACK : WHITE;
    }

    // Crisp tip glints twinkling along the three trident blade points
    const tips = [[133, 23, 0], [98, 22, 16], [134, 58, 32]];
    for (const [tx, ty, lag] of tips) {
      const p = (Math.sin(((t + lag) / 48) * Math.PI * 2) + 1) * 0.5;
      if (p > 0.56) sparkle(tx, ty, Math.round((p - 0.56) * 13));
    }

    // Falling translucent water droplets dripping gently off the side coral branch & blade
    for (let i = 0; i < 2; i++) {
      const cyc = ((t + i * 24) % 48) / 48;
      const dx = i === 0 ? 119 : 66;
      const dy = (i === 0 ? 73 : 112) + cyc * 24;
      if (dy < 142 && cyc < 0.85) {
        plot(dx, dy - 2, BLACK);
        plot(dx - 1, dy - 1, BLACK); plot(dx + 1, dy - 1, BLACK);
        plot(dx, dy - 1, WHITE);
        plot(dx - 1, dy, BLACK); plot(dx, dy, WHITE); plot(dx + 1, dy, BLACK);
        plot(dx, dy + 1, BLACK);
      }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_trident_dagger_mono;
},
function(){
const pill_splitter_cutter_mono = (() => {
  // 錠剤を半分に割るピルカッター　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len = dx * dx + dy * dy;
    const t = len > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polySdf(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function setBase(x, y, v) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) base[y * N + x] = v;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function fillPoly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const iy0 = Math.max(4, Math.floor(minY)), iy1 = Math.min(N - 5, Math.ceil(maxY));
    const n = pts.length;
    for (let y = iy0; y <= iy1; y++) {
      let lo = N, hi = -1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) {
          const xi = pts[i][0] + (pts[j][0] - pts[i][0]) * (y - yi) / (yj - yi);
          if (xi < lo) lo = xi;
          if (xi > hi) hi = xi;
        }
      }
      if (hi < lo) continue;
      for (let x = Math.max(4, Math.floor(lo)); x <= Math.min(N - 5, Math.ceil(hi)); x++) {
        let minD = 99;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const sd = distSeg(x, y, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
          if (sd < minD) minD = sd;
        }
        buf[y * N + x] = shadeFn(x, y, minD);
      }
    }
  }

  const trayTop = [[26, 94], [74, 70], [130, 96], [82, 124]];
  const trayLeft = [[26, 94], [82, 124], [82, 138], [26, 108]];
  const trayRight = [[82, 124], [130, 96], [130, 111], [82, 138]];

  for (let y = 68; y <= 140; y++) {
    for (let x = 24; x <= 132; x++) {
      const dT = polySdf(x, y, trayTop);
      const dL = polySdf(x, y, trayLeft);
      const dR = polySdf(x, y, trayRight);
      if (dT >= 0) {
        if (dT < 2.5) { setBase(x, y, 2); continue; }
        const vL = distSeg(x, y, 47, 94, 74, 83);
        const vR = distSeg(x, y, 47, 94, 79, 108);
        let dens = 0.24;
        if (dT < 6.0) dens = 0.12;
        if (vL < 2.2 || vR < 2.2) { setBase(x, y, 2); continue; }
        if (Math.abs(x + y - 166) < 4) dens = 0.04;
        setBase(x, y, bayer(x, y) < dens ? 2 : 1);
      } else if (dL >= 0) {
        if (dL < 2.5) { setBase(x, y, 2); continue; }
        let dens = 0.34 + ((y - 94) / 36) * 0.2;
        if (Math.abs(x - 54) < 6 && y < 118) dens = 0.14;
        setBase(x, y, bayer(x, y) < dens ? 2 : 1);
      } else if (dR >= 0) {
        if (dR < 2.5) { setBase(x, y, 2); continue; }
        let dens = 0.56 + ((x - 82) / 48) * 0.18;
        if ((x - y + 200) % 5 === 0) dens += 0.14;
        setBase(x, y, bayer(x, y) < dens ? 2 : 1);
      }
    }
  }

  function drawPill(splitGap) {
    const cx = 73, cy = 92;
    const rx = 14.5, ry = 9.5;
    for (let y = cy - 11; y <= cy + 16; y++) {
      for (let x = cx - 18; x <= cx + 18; x++) {
        const side = x < cx ? -splitGap : splitGap;
        const px = x - side;
        const dBot = Math.hypot((px - cx) / rx, (y - (cy + 5)) / ry);
        const dTop = Math.hypot((px - cx) / rx, (y - cy) / ry);
        if (dTop > 1.0 && dBot > 1.0 && !(Math.abs(px - cx) <= rx && y >= cy && y <= cy + 5)) continue;
        if (dTop > 1.0 || y > cy) {
          if (Math.abs(Math.abs(px - cx) - rx) < 1.8 || dBot > 0.85) { plot(x, y, BLACK); continue; }
          if (dTop > 0.96) {
            plot(x, y, bayer(x, y) < 0.24 + ((px - cx) / rx) * 0.25 ? BLACK : WHITE);
            continue;
          }
        }
        if (dTop <= 1.0) {
          if (dTop > 0.86) { plot(x, y, BLACK); continue; }
          if (Math.abs((px - cx) * 0.45 + (y - cy)) < 1.35) { plot(x, y, BLACK); continue; }
          plot(x, y, (y > cy + 2 && bayer(x, y) < 0.14) ? BLACK : WHITE);
        }
      }
    }
  }

  function drawLidAndBlade(closeAmt) {
    const hA = [74, 70], hB = [130, 96];
    const tipA = [28 - 2 * closeAmt, 34 + 52 * closeAmt];
    const tipB = [84 - 2 * closeAmt, 18 + 96 * closeAmt];
    const lidPoly = [tipA, tipB, hB, hA];

    fillPoly(lidPoly, (x, y, d) => {
      if (d < 2.5) return BLACK;
      const glassGlare = Math.abs((x * 0.7 + y) - 96) < 6 || Math.abs((x * 0.7 + y) - 118) < 3;
      if (glassGlare) return WHITE;
      if (bayer(x, y) < 0.20) return BLACK;
      return buf[y * N + x] || WHITE;
    });

    const bl0 = [tipA[0] * 0.35 + hA[0] * 0.65, tipA[1] * 0.35 + hA[1] * 0.65 + 3];
    const bl1 = [tipB[0] * 0.35 + hB[0] * 0.65, tipB[1] * 0.35 + hB[1] * 0.65 + 3];
    const bl2 = [(bl0[0] + bl1[0]) * 0.5 - 6, (bl0[1] + bl1[1]) * 0.5 + 18];
    const bladePoly = [bl0, bl1, bl2];
    const glintShift = Math.round(-6 + closeAmt * 12);

    fillPoly(bladePoly, (x, y, d) => {
      if (d < 2.1) return BLACK;
      if (Math.abs((x - y) - glintShift) < 3 || x < bl2[0] - 2.4) return WHITE;
      return bayer(x, y) < 0.55 ? BLACK : WHITE;
    });

    for (const [hx, hy] of [[86, 76], [116, 89]]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          plot(hx + dx, hy + dy, Math.abs(dy) === 3 || Math.abs(dx) === 5 ? BLACK : (dy < 0 ? WHITE : BLACK));
        }
      }
    }
  }

  function sparkle(sx, sy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { plot(sx + i, sy, BLACK); plot(sx, sy + i, BLACK); }
    for (let i = -r; i <= r; i++) { plot(sx + i, sy, WHITE); plot(sx, sy + i, WHITE); }
  }

  function renderFrame(t) {
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      buf[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    let close = 0;
    if (t >= 10 && t < 22) {
      const f = (t - 10) / 12;
      close = f * f * 0.72;
    } else if (t >= 22 && t < 26) {
      close = 0.72;
    } else if (t >= 26 && t < 40) {
      const f = (t - 26) / 14;
      close = 0.72 * (1 - f * f * (3 - 2 * f));
    }

    const splitGap = (t >= 22 && t <= 31) ? 1.1 * Math.sin(((t - 22) / 9) * Math.PI) : 0;
    drawPill(splitGap);
    drawLidAndBlade(close);

    if (t >= 19 && t <= 29) {
      const p = Math.sin(((t - 19) / 10) * Math.PI);
      sparkle(73, Math.round(74 + close * 20), Math.round(2 + p * 4.5));
    }
    const g2 = (Math.sin((t / 48) * Math.PI * 2) + 1) * 0.5;
    if (g2 > 0.65) sparkle(50, 32, Math.round((g2 - 0.65) * 10));
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pill_splitter_cutter_mono;
},
function(){
const brass_cornet_short_mono = (() => {
  // 柔らかい音色の短い真鍮コルネット　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len = dx * dx + dy * dy;
    const t = len > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }
  function setBase(x, y, v) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) base[y * N + x] = v;
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(x, y, c);
      }
    }
  }

  // Oriented diagonal brass cornet from mouthpiece (22, 122) to wide bell (119, 43)
  // Helper: draw sculpted brass cylindrical tube along polyline with bright top specular & shaded belly
  function bakePipe(pts, radii, isBell) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < pts.length; i++) {
      x0 = Math.min(x0, pts[i][0] - radii[i] - 4);
      y0 = Math.min(y0, pts[i][1] - radii[i] - 4);
      x1 = Math.max(x1, pts[i][0] + radii[i] + 4);
      y1 = Math.max(y1, pts[i][1] + radii[i] + 4);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let bestD = 999, bestR = 1, bestDot = 0;
        for (let i = 1; i < pts.length; i++) {
          const ax = pts[i - 1][0], ay = pts[i - 1][1];
          const bx = pts[i][0], by = pts[i][1];
          const dx = bx - ax, dy = by - ay;
          const l2 = dx * dx + dy * dy;
          const t = l2 > 0 ? clamp(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1) : 0;
          const cx = ax + dx * t, cy = ay + dy * t;
          const d = Math.hypot(x - cx, y - cy);
          const r = radii[i - 1] + (radii[i] - radii[i - 1]) * t;
          if (d <= r && d - r < bestD - bestR) {
            bestD = d; bestR = r;
            // Normalized cross-section lighting axis (upper-left lit!)
            bestDot = ((x - cx) * (-0.5) + (y - cy) * (-0.86)) / Math.max(1, r);
          }
        }
        if (bestD > bestR) continue;
        if (bestD > bestR - 2.4) { setBase(x, y, 2); continue; }
        // Polished brass specular band running cleanly along upper-left edge
        let dens = 0.44 - bestDot * 0.56;
        if (bestDot > 0.25 && bestDot < 0.65) dens = 0.04;
        if (bestDot < -0.35 && (x + y) % 4 === 0) dens += 0.2;
        if (isBell && bestD > bestR - 5.0 && bestDot < 0) dens += 0.14;
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      }
    }
  }

  // Coiled tuning loop (rear bow behind main leadpipe)
  bakePipe(
    [[44, 108], [39, 98], [43, 86], [56, 78], [75, 67], [90, 62], [96, 72], [86, 86], [66, 101], [52, 110]],
    [6.5, 7, 7, 7, 7.5, 8, 8.5, 9, 8.5, 7.5],
    false
  );
  // Secondary lower curved tuning slide wrap
  bakePipe(
    [[54, 116], [68, 120], [82, 110], [92, 95]],
    [5.5, 6.2, 6.8, 7.5],
    false
  );
  // Main diagonal leadpipe & flaring curved brass bell toward upper-right
  bakePipe(
    [[26, 119], [40, 108], [58, 96], [76, 81], [93, 66], [107, 54], [116, 48]],
    [4.6, 5.2, 6.0, 7.4, 9.8, 15.5, 22.0],
    true
  );

  // Cupped mouthpiece finial at lower-left tip (22, 122)
  for (let y = 112; y <= 132; y++) {
    for (let x = 12; x <= 32; x++) {
      const dx = x - 21, dy = y - 122;
      const along = dx * 0.78 - dy * 0.62;
      const perp = dx * 0.62 + dy * 0.78;
      if (along < -5 || along > 7) continue;
      const hw = along < 0 ? 6.5 : 6.5 - along * 0.35;
      if (Math.abs(perp) <= hw) {
        setBase(x, y, Math.abs(perp) > hw - 1.9 || along < -3.2 ? 2 : (perp < 0 ? 1 : bayer(x, y) < 0.45 ? 2 : 1));
      }
    }
  }

  // Deeply recessed dark elliptical bell mouth cavity facing viewer right-up!
  const bCX = 115, bCY = 48, bAng = 0.68;
  const ca = Math.cos(bAng), sa = Math.sin(bAng);
  for (let y = 20; y <= 78; y++) {
    for (let x = 88; x <= 142; x++) {
      const dx = x - bCX, dy = y - bCY;
      const lx = dx * ca + dy * sa;
      const ly = -dx * sa + dy * ca;
      const dOut = Math.hypot(lx / 14.5, ly / 24.5);
      const dIn = Math.hypot(lx / 9.8, ly / 19.2);
      if (dOut > 1.0) continue;
      if (dOut > 0.86 || (dIn <= 1.0 && dIn > 0.82)) { setBase(x, y, 2); continue; }
      if (dIn > 0.82) {
        // Thick rolled bright brass bell lip rim
        setBase(x, y, ly < 0 ? 1 : bayer(x, y) < 0.3 + (lx + 10) * 0.02 ? 2 : 1);
      } else {
        // Deep dark acoustic funnel interior with curved engraved hatch depth
        const depth = clamp(0.86 - dIn * 0.48 - (lx < 0 ? 0.14 : 0), 0.25, 0.96);
        const h = ((x + y) % 4 === 0) ? 0.16 : 0;
        setBase(x, y, bayer(x, y) < depth + h ? 2 : 1);
      }
    }
  }

  // Three static vertical/tilted piston valve casings seated neatly across middle coil
  const valves = [[56, 73], [67, 65], [78, 57]];
  for (const [vx, vy] of valves) {
    for (let k = 0; k < 28; k++) {
      const cx = vx + k * 0.56, cy = vy + k * 0.72;
      for (let d = -4.6; d <= 4.6; d++) {
        const px = Math.round(cx + d * 0.78), py = Math.round(cy - d * 0.62);
        const edge = Math.abs(d) > 3.1 || k < 2 || k > 25;
        setBase(px, py, edge ? 2 : (d < -0.5 ? 1 : bayer(px, py) < 0.46 + d * 0.08 ? 2 : 1));
      }
    }
  }

  function drawValveButton(vx, vy, press) {
    // Piston stem & pearl top cap popping briskly up/down!
    const stemLen = 9 - press * 5.2;
    const tx = vx - stemLen * 0.56;
    const ty = vy - stemLen * 0.72;
    // Narrow shiny stem
    for (let s = 0; s <= stemLen; s++) {
      const sx = vx - s * 0.56, sy = vy - s * 0.72;
      disc(sx, sy, 2.2, BLACK);
      plot(sx - 0.5, sy - 0.5, WHITE);
    }
    // Round mother-of-pearl finger button cap
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const lx = dx * 0.78 - dy * 0.62;
        const ly = dx * 0.62 + dy * 0.78;
        const r = Math.hypot(lx / 4.8, ly / 2.6);
        if (r > 1.0) continue;
        plot(tx + dx, ty + dy, r > 0.68 ? BLACK : WHITE);
      }
    }
  }

  function drawMusicNote(nx, ny, scale) {
    // Cute round filled eighth-note bouncing joyfully out of the bell!
    const rx = 5.4 * scale, ry = 4.2 * scale;
    // Notehead (tilted solid black oval with crisp white highlight & outer halo!)
    for (let dy = -Math.ceil(ry + 2); dy <= Math.ceil(ry + 2); dy++) {
      for (let dx = -Math.ceil(rx + 2); dx <= Math.ceil(rx + 2); dx++) {
        const lx = dx * 0.9 - dy * 0.4, ly = dx * 0.4 + dy * 0.9;
        const r = Math.hypot(lx / rx, ly / ry);
        if (r <= 1.25 && r > 1.0) plot(nx + dx, ny + dy, WHITE);
        else if (r <= 1.0) plot(nx + dx, ny + dy, BLACK);
      }
    }
    plot(nx - 2, ny - 1, WHITE);
    // Vertical stem & jaunty curved flag
    const stemH = Math.round(18 * scale);
    for (let k = 0; k <= stemH; k++) {
      disc(nx + rx - 1, ny - k, 1.5, WHITE);
    }
    for (let k = 0; k <= stemH; k++) {
      disc(nx + rx - 1, ny - k, 0.9, BLACK);
    }
    for (let k = 0; k <= 10; k++) {
      const f = k / 10;
      const fx = nx + rx + Math.sin(f * Math.PI * 0.9) * 7.5 * scale;
      const fy = ny - stemH + f * 9.5 * scale;
      disc(fx, fy, 1.6, WHITE);
      disc(fx, fy, 0.9, BLACK);
    }
  }

  function renderFrame(t) {
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      buf[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Playful sequential piston valve finger-press pattern!
    for (let i = 0; i < 3; i++) {
      const p = Math.max(0, Math.sin(((t / 48) * Math.PI * 2) * 2 - i * 1.15));
      drawValveButton(valves[i][0], valves[i][1], p);
    }

    // One warm bouncy eighth-note popping cheerfully out of the bell mouth
    const cyc = (t % 48) / 48;
    const bounce = Math.sin(cyc * Math.PI * 2) * 3.8;
    const nx = 126 + Math.sin(cyc * Math.PI * 2) * 3;
    const ny = 36 - Math.abs(Math.sin(cyc * Math.PI * 2)) * 11 + bounce * 0.25;
    drawMusicNote(nx, ny, 0.95 + Math.sin(cyc * Math.PI * 2) * 0.12);

    // Subtle brass acoustic pulse arc around bell rim when note peaks
    const pulse = (Math.sin((t / 48) * Math.PI * 2 * 2) + 1) * 0.5;
    if (pulse > 0.55) {
      for (let a = -0.9; a <= 0.4; a += 0.12) {
        const px = 119 + Math.cos(a) * (20 + pulse * 6);
        const py = 41 + Math.sin(a) * (20 + pulse * 6);
        plot(px, py, BLACK);
        plot(px + 1, py, WHITE);
      }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_cornet_short_mono;
},
function(){
const tidal_sandbar_ripples_mono = (() => {
  // 波模様が刻まれた干潟の砂洲　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len = dx * dx + dy * dy;
    const t = len > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polySdf(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function setBase(x, y, v) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) base[y * N + x] = v;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  // Isometric diamond sandbar tile block
  const T = [78, 22], R = [138, 66], B = [78, 110], L = [18, 66];
  const BL = [18, 92], BB = [78, 136], BR = [138, 92];
  const topPoly = [T, R, B, L];
  const leftWall = [L, B, BB, BL];
  const rightWall = [B, R, BR, BB];

  // Inverse map from screen (x, y) on diamond top face to tile coords (u, v) in [0..1]
  function mapTop(x, y) {
    const dx = x - L[0], dy = y - L[1];
    // u goes L->T (60, -44), v goes L->B (60, +44)
    const u = (dx / 120) - (dy / 88);
    const v = (dx / 120) + (dy / 88);
    return [u, v];
  }

  const topMask = new Uint8Array(N * N);
  // Bake static cutaway sand strata walls and rippled dry/wet sandbar face
  for (let y = 20; y <= 140; y++) {
    for (let x = 16; x <= 140; x++) {
      const dT = polySdf(x, y, topPoly);
      const dL = polySdf(x, y, leftWall);
      const dR = polySdf(x, y, rightWall);

      if (dT >= 0) {
        if (dT < 2.5) { setBase(x, y, 2); continue; }
        topMask[y * N + x] = 1;
        const [u, v] = mapTop(x, y);
        // Sculpted sinuous parallel tidal sand ripples across entire diamond!
        const wave = Math.sin((u * 13.5 + Math.sin(v * 5.0) * 0.55) * Math.PI * 0.5);
        const ridge = Math.max(0, wave);
        const trough = Math.max(0, -wave);
        // Slightly darker damp sand gradient near upper-left water approach edge (u small)
        let dens = 0.08 + clamp((0.62 - u) * 0.42, 0, 0.25) + trough * 0.34 - ridge * 0.06;
        // Crisp narrow dark shadow line underneath each ripple crest
        if (wave > -0.35 && wave < 0.08) dens += 0.26;
        // Tiny scattered shells & glistening sand grains
        const n = hash2(x >> 1, y >> 1);
        if (n > 0.965 && u > 0.4 && v > 0.2) {
          setBase(x, y, 1);
          setBase(x + 1, y, 2);
          continue;
        }
        if (n < 0.05 && dens < 0.35) dens += 0.3;
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      } else if (dL >= 0) {
        if (dL < 2.6) { setBase(x, y, 2); continue; }
        // Layered sedimentary wet-sand cross-section wall on lower-left
        const depth = (y - (66 + (x - 18) * (44 / 60))) / 26;
        let dens = 0.38 + depth * 0.26;
        if (Math.abs(depth - 0.32) < 0.07 || Math.abs(depth - 0.68) < 0.07) dens += 0.32;
        if ((x + y) % 5 === 0) dens += 0.14;
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      } else if (dR >= 0) {
        if (dR < 2.6) { setBase(x, y, 2); continue; }
        // Darker right cliff face with layered earth hatching
        const depth = (y - (110 - (x - 78) * (44 / 60))) / 26;
        let dens = 0.62 + depth * 0.22;
        if (Math.abs(depth - 0.32) < 0.07 || Math.abs(depth - 0.68) < 0.07) dens = 0.92;
        if ((x - y + 200) % 4 === 0) dens += 0.16;
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      }
    }
  }

  function renderFrame(t) {
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      buf[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const phase = (t / 48) * Math.PI * 2;
    // Advancing & receding shallow tidal wave rolling gracefully from upper-left edge (u=0)
    const reach = 0.36 + Math.sin(phase) * 0.19;

    for (let y = 24; y <= 108; y++) {
      for (let x = 20; x <= 136; x++) {
        if (!topMask[y * N + x]) continue;
        const [u, v] = mapTop(x, y);
        const edgeCurve = reach + Math.sin(v * 9.0 + phase) * 0.045 + Math.cos(v * 5.0 - phase * 0.5) * 0.03;

        if (u < edgeCurve) {
          const distFoam = edgeCurve - u;
          if (distFoam < 0.045) {
            // Crisp lacy bubbling white seafoam edge crest with fine dark outline!
            const isOutline = distFoam < 0.015;
            buf[y * N + x] = isOutline ? BLACK : WHITE;
          } else if (distFoam < 0.095) {
            // Secondary lacy bubble trail behind crest
            const lace = Math.sin(v * 22 + u * 18) > 0.15;
            if (lace) buf[y * N + x] = WHITE;
            else buf[y * N + x] = bayer(x, y) < 0.48 ? BLACK : WHITE;
          } else {
            // Translucent shallow sea water over sandbar (mid-dark halftone ripple glints!)
            const waterWave = Math.sin((u * 18 - phase) + Math.sin(v * 7) * 0.8);
            let dens = 0.34 + clamp(distFoam * 0.85, 0, 0.35);
            if (waterWave > 0.72) dens = 0.04; // sparkling sunlit caustic line!
            if ((x + y) % 5 === 0 && waterWave < -0.2) dens += 0.16;
            buf[y * N + x] = bayer(x, y) < clamp(dens, 0, 1) ? BLACK : WHITE;
          }
        } else if (u < edgeCurve + 0.055) {
          // Wet dark damp sandband glinting right ahead of the foaming tide
          if (bayer(x, y) < 0.38) buf[y * N + x] = BLACK;
        }
      }
    }

    // Crisp sun sparkles dancing atop the shallow advancing water
    const glints = [[46, 56, 0], [64, 48, 16], [56, 68, 32]];
    for (const [gx, gy, lag] of glints) {
      const p = (Math.sin(((t + lag) / 48) * Math.PI * 2) + 1) * 0.5;
      if (p < 0.62) continue;
      const r = Math.round((p - 0.62) * 11);
      for (let i = -r; i <= r; i++) { plot(gx + i, gy, WHITE); plot(gx, gy + i, WHITE); }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tidal_sandbar_ripples_mono;
},
function(){
const wooden_rocking_whale_mono = (() => {
  // ゆらゆら揺れる青い木製クジラ　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len = dx * dx + dy * dy;
    const t = len > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polySdf(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  // Entire toy rotates gently around curved rocker contact center (78, 72)
  function renderFrame(t) {
    buf.fill(0);
    const phase = (t / 48) * Math.PI * 2;
    const rockAng = Math.sin(phase) * 0.13; // ~±7.5° lively smooth rocking!
    const spoutHop = Math.abs(Math.sin(phase * 2)) * 5.2;
    const ca = Math.cos(rockAng), sa = Math.sin(rockAng);
    const cx = 78, cy = 82;

    // 1) Curved wooden rocking arc runner base + two connecting vertical struts + peg handle
    const tailBase = [[95, 86], [119, 80], [126, 68], [134, 70], [129, 86], [136, 94], [121, 95], [100, 102]];
    for (let y = 20; y <= 138; y++) {
      const dy = y - cy;
      for (let x = 16; x <= 142; x++) {
        const dx = x - cx;
        const lx = dx * ca + dy * sa + cx;
        const ly = -dx * sa + dy * ca + cy;
        if (ly < 28 || ly > 130 || lx < 18 || lx > 140) continue;

        // Arched wooden rocker bow runner underneath whale
        const runnerY = 123 - Math.pow((lx - 78) / 56, 2) * 14;
        if (Math.abs(lx - 78) <= 58 && Math.abs(ly - runnerY) <= 4.6) {
          const edge = Math.abs(ly - runnerY) > 2.8 || Math.abs(lx - 78) > 55.2;
          const woodGrain = ((Math.round(lx) + Math.round(ly * 2)) % 5 === 0) ? 0.25 : 0;
          buf[y * N + x] = edge ? BLACK : bayer(x, y) < 0.36 + (ly > runnerY ? 0.24 : 0) + woodGrain ? BLACK : WHITE;
          continue;
        }
        // Wooden support blocks connecting rocker to whale belly
        if (((lx > 49 && lx < 59) || (lx > 93 && lx < 103)) && ly > 103 && ly < runnerY - 1) {
          const bx = lx < 70 ? 54 : 98;
          const edge = Math.abs(lx - bx) > 3.2;
          buf[y * N + x] = edge ? BLACK : bayer(x, y) < 0.45 + (lx > bx ? 0.2 : 0) ? BLACK : WHITE;
          continue;
        }
        // Small wooden saddle seat knob on whale's back
        if (lx > 74 && lx < 93 && ly > 61 && ly < 70) {
          const edge = lx < 76.2 || lx > 90.8 || ly < 63.2;
          buf[y * N + x] = edge ? BLACK : bayer(x, y) < 0.42 + (ly > 66 ? 0.2 : 0) ? BLACK : WHITE;
          continue;
        }
        // Wooden vertical spout dowel rod sticking up from blowhole
        if (lx > 52 && lx < 58 && ly > 44 - spoutHop && ly < 70) {
          const edge = Math.abs(lx - 55) > 1.8;
          buf[y * N + x] = edge ? BLACK : (lx < 55 ? WHITE : bayer(x, y) < 0.5 ? BLACK : WHITE);
          continue;
        }

        // Cute sculpted cloud water-spout puff riding atop bouncing peg!
        if (lx > 34 && lx < 76 && ly > 28 - spoutHop && ly < 52 - spoutHop) {
          const spY = 39 - spoutHop;
          const c1 = Math.hypot((lx - 55) / 11, (ly - spY) / 7.5);
          const c2 = Math.hypot((lx - 45) / 8, (ly - (spY + 2)) / 6.2);
          const c3 = Math.hypot((lx - 65) / 8, (ly - (spY + 2)) / 6.2);
          const minC = Math.min(c1, c2, c3);
          if (minC <= 1.0) {
            if (minC > 0.78) { buf[y * N + x] = BLACK; continue; }
            buf[y * N + x] = ly > spY + 2.5 && bayer(x, y) < 0.22 ? BLACK : WHITE;
            continue;
          }
        }

        // Plump painted-blue wooden whale body & curved upturned tail fluke (fast bbox reject!)
        if (ly < 58 || ly > 114 || lx < 22 || lx > 140) continue;
        const bodyD = (lx < 110 && ly > 64) ? Math.hypot((lx - 66) / 42, (ly - 89) / 23.5) : 9;
        const dTail = (lx >= 94 && lx <= 138 && ly >= 67 && ly <= 104) ? polySdf(lx, ly, tailBase) : -1;
        const flukeL = (lx >= 111 && lx <= 133 && ly >= 58 && ly <= 74) ? Math.hypot((lx - 122) / 9.5, (ly - 66) / 6.5) : 9;
        const flukeR = (lx >= 122 && lx <= 141 && ly >= 64 && ly <= 80) ? Math.hypot((lx - 132) / 8.5, (ly - 72) / 6.2) : 9;

        if (bodyD <= 1.0 || dTail >= 0 || flukeL <= 1.0 || flukeR <= 1.0) {
          // Bold outer 2.6px ink outline along composite whale silhouette
          const outB = bodyD > 0.90;
          const outT = dTail >= 0 && dTail < 2.6;
          const outF = (flukeL > 0.78 && flukeL <= 1.0) || (flukeR > 0.78 && flukeR <= 1.0);
          const insideBody = bodyD <= 0.90;
          const insideTail = dTail >= 2.6;
          const insideFluke = flukeL <= 0.78 || flukeR <= 0.78;
          if ((outB || outT || outF) && !(insideBody || insideTail || insideFluke)) {
            plot(x, y, BLACK);
            continue;
          }

          // Sweet smiling lower pale wood belly band curve!
          const bellyY = 92 + Math.sin(clamp((lx - 26) / 80, 0, 1) * Math.PI) * 5.5 - Math.max(0, 48 - lx) * 0.25;
          if (ly > bellyY && lx < 104) {
            if (Math.abs(ly - bellyY) < 1.8) { plot(x, y, BLACK); continue; }
            const bDens = 0.08 + ((ly - bellyY) / 22) * 0.2 + ((lx - 60) % 5 === 0 ? 0.06 : 0);
            plot(x, y, bayer(x, y) < clamp(bDens, 0, 1) ? BLACK : WHITE);
            continue;
          }

          // Painted slate-blue wooden upper body with subtle horizontal wood-grain lines!
          const v = (ly - 66) / 46;
          let dens = 0.36 + v * 0.24 + (lx > 90 ? 0.14 : 0);
          // Crisp painted highlight crescent atop forehead/back
          if (ly < 77 && lx > 34 && lx < 82 && Math.hypot((lx - 58) / 26, (ly - 74) / 8) < 0.8) dens = 0.08;
          if ((Math.round(ly * 0.8) + Math.round(lx * 0.08)) % 6 === 0 && v > 0.15) dens += 0.14;
          if ((x + y) % 5 === 0 && ly > 85) dens += 0.12;
          plot(x, y, bayer(x, y) < clamp(dens, 0, 1) ? BLACK : WHITE);
          continue;
        }
      }
    }

    // Draw crisp painted eye, rosy cheek, cute little smile, and wooden paddle flipper over rotated coordinates
    function rPlot(lx, ly, c) {
      const dx = lx - cx, dy = ly - cy;
      const sx = cx + dx * ca - dy * sa;
      const sy = cy + dx * sa + dy * ca;
      plot(sx, sy, c);
    }
    // Painted black glossy eye with white catchlight dot
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 3.1) rPlot(44 + dx, 84 + dy, BLACK);
      }
    }
    rPlot(43, 83, WHITE);
    // Tiny cute smiling mouth line
    for (let i = 0; i <= 10; i++) {
      rPlot(29 + i, 96 + Math.sin((i / 10) * Math.PI) * 2.5, BLACK);
      rPlot(29 + i, 97 + Math.sin((i / 10) * Math.PI) * 2.5, BLACK);
    }
    // Side stippled rosy cheek dot
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx / 3, dy / 2) <= 1 && ((dx + dy) & 1) === 0) rPlot(52 + dx, 90 + dy, BLACK);
      }
    }
    // Little carved side flipper paddle
    for (let dy = -5; dy <= 7; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot((dx + dy * 0.4) / 7.5, dy / 5.2);
        if (d > 1.0) continue;
        if (d > 0.72) rPlot(72 + dx, 100 + dy, BLACK);
        else rPlot(72 + dx, 100 + dy, dy < 0 ? WHITE : bayer(dx + 50, dy + 50) < 0.45 ? BLACK : WHITE);
      }
    }

    // Two playful crisp teardrop spray droplets leaping near bouncing spout cloud
    for (const dir of [-1, 1]) {
      const cyc = ((t + (dir > 0 ? 12 : 0)) % 24) / 24;
      const dx = Math.round(55 + dir * (16 + cyc * 6));
      const dy = Math.round(36 - Math.sin(cyc * Math.PI) * 6);
      rPlot(dx, dy - 1, BLACK);
      rPlot(dx - 1, dy, BLACK); rPlot(dx, dy, WHITE); rPlot(dx + 1, dy, BLACK);
      rPlot(dx, dy + 1, BLACK);
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_rocking_whale_mono;
},
function(){
const pet_bond_paw_gauge_mono = (() => {
  // 親密度が満ちる肉球メーターUI　12fps・48コマ (no text!)
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black
  const chamber = new Uint8Array(N * N); // 1 inside glass dial
  const pawMask = new Uint8Array(N * N); // 0 outside, 1 fill, 2 outline
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setBase(x, y, v) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) base[y * N + x] = v;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  const cx = 78, cy = 84;
  const R_OUT = 54, R_IN = 43;

  // Bake ornate circular brass/gold medallion gauge frame + chamber/paw masks once at init!
  function pawSdf(x, y) {
    const px = x - cx;
    const py = y - (cy + 3);
    const main = Math.min(
      Math.hypot(px / 14.5, (py - 11.5) / 11.5),
      Math.hypot((px + 6.5) / 9.2, (py - 14) / 8.8),
      Math.hypot((px - 6.5) / 9.2, (py - 14) / 8.8)
    );
    const toes = [
      [-17.5, -1.5, 6.2, 8.2, -0.35],
      [-6.5, -11.5, 6.2, 8.8, -0.12],
      [6.5, -11.5, 6.2, 8.8, 0.12],
      [17.5, -1.5, 6.2, 8.2, 0.35]
    ];
    let minD = main;
    for (const [tx, ty, rx, ry, rot] of toes) {
      const ca = Math.cos(rot), sa = Math.sin(rot);
      const dx = px - tx, dy = py - ty;
      minD = Math.min(minD, Math.hypot((dx * ca + dy * sa) / rx, (-dx * sa + dy * ca) / ry));
    }
    return minD;
  }

  for (let y = 18; y <= 142; y++) {
    for (let x = 20; x <= 136; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r < R_IN - 1.8) {
        chamber[y * N + x] = 1;
        const pd = pawSdf(x, y);
        if (pd <= 1.0) pawMask[y * N + x] = pd > 0.78 ? 2 : 1;
        continue;
      }
      if (r > R_OUT + 0.5 || r < R_IN - 0.5) continue;
      if (r > R_OUT - 2.8 || r < R_IN + 2.4) { setBase(x, y, 2); continue; }
      const midR = (R_OUT + R_IN) * 0.5;
      const lit = (-dx * 0.55 - dy * 0.65) / R_OUT;
      let dens = clamp(0.32 - lit * 0.34, 0.04, 0.68);
      if (Math.abs(r - midR) > 3.2 && lit > 0) dens = 0.04;
      if (r < midR - 2.0 && lit < 0) dens += 0.2;
      if ((x + y) % 5 === 0 && dens > 0.38) dens += 0.14;
      setBase(x, y, bayer(x, y) < dens ? 2 : 1);
    }
  }
  for (let k = 0; k < 8; k++) {
    const a = k * (Math.PI / 4);
    const rx = Math.round(cx + Math.cos(a) * 48.5);
    const ry = Math.round(cy + Math.sin(a) * 48.5);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.3) setBase(rx + dx, ry + dy, d > 1.3 ? 2 : (dx < 0 && dy < 0 ? 1 : 2));
      }
    }
  }
  // Top crown clasp crest jewel medallion
  for (let y = 21; y <= 38; y++) {
    for (let x = 66; x <= 90; x++) {
      const d = Math.hypot((x - cx) / 10.5, (y - 30.5) / 7.2);
      if (d > 1.0) continue;
      if (d > 0.72) setBase(x, y, 2);
      else setBase(x, y, (x < cx && y < 31) ? 1 : bayer(x, y) < 0.45 ? 2 : 1);
    }
  }

  // Crisp pixel-art heart sprites (two sizes so hearts always read unmistakably cute!)
  const HEART_BIG = [
    "..###...###..",
    ".#ooo#.#ooo#.",
    "#ooooo#ooooo#",
    "#o#ooooooooo#",
    "#ooooooooooo#",
    ".#ooooooooo#.",
    "..#ooooooo#..",
    "...#ooooo#...",
    "....#ooo#....",
    ".....#o#.....",
    "......#......"
  ];
  const HEART_SM = [
    ".##.##.",
    "#oo#oo#",
    "#ooooo#",
    ".#ooo#.",
    "..#o#..",
    "...#..."
  ];
  function stampHeart(hx, hy, big) {
    const bmp = big ? HEART_BIG : HEART_SM;
    const ox = Math.round(hx - bmp[0].length / 2);
    const oy = Math.round(hy - bmp.length / 2);
    for (let j = 0; j < bmp.length; j++) {
      const row = bmp[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "#") plot(ox + i, oy + j, BLACK);
        else if (ch === "o") plot(ox + i, oy + j, WHITE);
      }
    }
  }

  function renderFrame(t) {
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      buf[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const phase = (t / 48) * Math.PI * 2;
    const fillPct = 0.58 + Math.sin(phase) * 0.28;
    const fillY = (cy + R_IN) - fillPct * (R_IN * 2 - 4);

    // Precompute sloshing liquid wave crest per column x for crisp O(area) loop (<0.4ms!)
    for (let x = cx - R_IN + 2; x <= cx + R_IN - 2; x++) {
      const waveY = fillY + Math.sin((x - cx) * 0.12 + phase * 2) * 3.0;
      const wTop = Math.floor(waveY - 2.2), wBot = Math.ceil(waveY + 2.2);
      const dx = x - cx;
      for (let y = cy - R_IN + 2; y <= cy + R_IN - 2; y++) {
        const idx = y * N + x;
        if (!chamber[idx]) continue;
        const pm = pawMask[idx];
        const isFilled = y >= waveY;
        if (pm === 2) { buf[idx] = BLACK; continue; }
        if (pm === 1) {
          const lit = -dx * 0.015 - (y - cy) * 0.015;
          buf[idx] = isFilled
            ? (lit > 0.05 || bayer(x, y) > 0.14 ? WHITE : BLACK)
            : (bayer(x, y) < 0.24 - lit * 0.25 ? BLACK : WHITE);
          continue;
        }
        if (y >= wTop && y <= wBot) {
          buf[idx] = WHITE;
        } else if (isFilled) {
          let dens = 0.34 + ((y - waveY) / 70) * 0.36;
          if ((x - y + 200) % 6 === 0 && y > waveY + 12) dens += 0.12;
          buf[idx] = bayer(x, y) < clamp(dens, 0, 1) ? BLACK : WHITE;
        } else {
          const dy = y - cy;
          const glare = dx < -12 && dy < -6 && (dx * dx + dy * dy) > 484 && (dx * dx + dy * dy) < 1156;
          buf[idx] = glare ? WHITE : bayer(x, y) < 0.84 ? BLACK : WHITE;
        }
      }
    }

    // Two cute crisp outlined floating hearts drifting smoothly upward beside top bezel!
    const h1 = (t / 48);
    const h2 = ((t + 24) % 48) / 48;
    const h1Y = 56 - h1 * 34;
    const h1X = 30 + Math.sin(h1 * Math.PI * 2) * 4;
    if (h1Y > 18) stampHeart(h1X, h1Y, h1 > 0.15 && h1 < 0.82);
    const h2Y = 58 - h2 * 34;
    const h2X = 126 + Math.cos(h2 * Math.PI * 2) * 4;
    if (h2Y > 18) stampHeart(h2X, h2Y, h2 > 0.15 && h2 < 0.82);
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pet_bond_paw_gauge_mono;
},
function(){
const vinyl_record_cutter_mono = (() => {
  // 円盤に溝を刻むレコードカッター　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len = dx * dx + dy * dy;
    const t = len > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polySdf(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function setBase(x, y, v) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) base[y * N + x] = v;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  // Bake static heavy steel turntable chassis, rubber feet, and front control dials (NO text!)
  // 1) Rubber feet
  for (const fx of [32, 124]) {
    for (let y = 128; y <= 139; y++) {
      for (let x = fx - 9; x <= fx + 9; x++) {
        setBase(x, y, (y === 139 || Math.abs(x - fx) >= 8) ? 2 : (x < fx ? (bayer(x, y) < 0.72 ? 2 : 1) : 2));
      }
    }
  }
  // 2) Heavy cast-metal chassis base body
  const deckTop = [[28, 56], [128, 56], [140, 112], [16, 112]];
  const deckFront = [[16, 112], [140, 112], [138, 131], [18, 131]];
  for (let y = 52; y <= 134; y++) {
    for (let x = 14; x <= 142; x++) {
      const dT = polySdf(x, y, deckTop);
      const dF = polySdf(x, y, deckFront);
      if (dT >= 0) {
        if (dT < 2.6) { setBase(x, y, 2); continue; }
        let dens = 0.24 + ((x - 16) / 124) * 0.22 + ((y - 56) / 56) * 0.14;
        if (y < 62 && dT >= 2.6) dens = 0.08;
        if ((x + y) % 5 === 0 && x > 92) dens += 0.14;
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      } else if (dF >= 0) {
        if (dF < 2.6) { setBase(x, y, 2); continue; }
        // Dark brushed metal front panel with recessed pitch sliders & knobs
        let dens = 0.56 + ((y - 112) / 19) * 0.22;
        if (y === 115) dens = 0.12;
        setBase(x, y, bayer(x, y) < dens ? 2 : 1);
      }
    }
  }
  // Front control knobs & power indicator dot (no letters)
  for (const kx of [30, 44]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.2) setBase(kx + dx, 121 + dy, d > 2.8 ? 2 : (dx < 0 && dy < 0 ? 1 : 2));
      }
    }
  }
  for (let y = 119; y <= 124; y++) {
    for (let x = 112; x <= 125; x++) {
      setBase(x, y, (y === 119 || y === 124 || x === 112 || x === 125) ? 2 : 1);
    }
  }

  // Rear chrome cutterhead gantry post rising at upper-right
  for (let y = 21; y <= 62; y++) {
    for (let x = 104; x <= 130; x++) {
      const edge = y === 21 || y === 62 || x === 104 || x === 130 || y === 36;
      if (edge) setBase(x, y, 2);
      else setBase(x, y, x < 116 ? 1 : bayer(x, y) < 0.42 + ((x - 116) / 14) * 0.35 ? 2 : 1);
    }
  }
  // Horizontal rail bridge spanning left over vinyl platter
  for (let y = 26; y <= 40; y++) {
    for (let x = 76; x <= 112; x++) {
      const edge = y === 26 || y === 40 || x === 76;
      setBase(x, y, edge ? 2 : (y < 32 ? 1 : bayer(x, y) < 0.55 ? 2 : 1));
    }
  }

  // Platter / spinning vinyl LP geometry
  const pcx = 68, pcy = 85, PRX = 48, PRY = 23;

  function renderFrame(t) {
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      buf[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const phase = (t / 48) * Math.PI * 2;
    const armShift = Math.sin(phase) * 3.5;

    // 1) Heavy machined platter rim skirt + spinning glossy black vinyl LP record
    for (let y = pcy - PRY - 3; y <= pcy + PRY + 8; y++) {
      for (let x = pcx - PRX - 2; x <= pcx + PRX + 2; x++) {
        const dx = x - pcx, dy = y - pcy;
        const dTop = Math.hypot(dx / PRX, dy / PRY);
        const dSkirt = Math.hypot(dx / (PRX + 1.5), (dy - 5) / (PRY + 1));

        // Knurled aluminum turntable platter skirt visible under lower edge
        if (dTop > 1.0 && dSkirt <= 1.0 && y > pcy) {
          const strobe = ((x + Math.round(t * 1.4)) % 6) < 2;
          buf[y * N + x] = dSkirt > 0.90 || (strobe && y > pcy + 15) ? BLACK : WHITE;
          continue;
        }
        if (dTop > 1.0) continue;

        if (dTop > 0.93) { buf[y * N + x] = BLACK; continue; }

        // Center spinning paper label disc (dTop < 0.34)
        if (dTop < 0.34) {
          if (dTop > 0.30) { buf[y * N + x] = BLACK; continue; }
          if (dTop < 0.08) { buf[y * N + x] = BLACK; continue; } // metal center spindle
          const ang = Math.atan2(dy / PRY, dx / PRX) - phase;
          const stripe = Math.cos(ang) > 0.65 && dTop > 0.14;
          buf[y * N + x] = stripe ? BLACK : (bayer(x, y) < 0.18 ? BLACK : WHITE);
          continue;
        }

        // Deep black vinyl LP micro-grooves with dramatic rotating specular sheen wedges!
        const ang = Math.atan2(dy / PRY, dx / PRX);
        const sheen = Math.pow(Math.abs(Math.cos(ang + phase * 0.5 + 0.6)), 6.0);
        const grooveRing = Math.abs(Math.sin(dTop * 58)) > 0.85;
        let isWhite = false;
        if (sheen > 0.42 && !grooveRing) isWhite = true;
        else if (sheen > 0.18 && bayer(x, y) < sheen * 0.8) isWhite = true;
        else if (grooveRing && bayer(x, y) < 0.14) isWhite = true;
        buf[y * N + x] = isWhite ? WHITE : BLACK;
      }
    }

    // 2) Articulated silver cutterhead carriage & diamond stylus cutting into the vinyl!
    const headX = Math.round(92 + armShift);
    const headY = 58;
    // Vertical spring suspension stem rising from gantry bridge down into cutterhead
    for (let y = 30; y <= headY - 12; y++) {
      for (let x = headX - 3; x <= headX + 3; x++) {
        plot(x, y, Math.abs(x - headX) === 3 ? BLACK : (x < headX ? WHITE : BLACK));
      }
    }
    // Boxy machined silver cutterhead unit
    const hcTop = [[headX - 11, headY - 18], [headX + 12, headY - 18], [headX + 15, headY - 8], [headX - 9, headY - 8]];
    const hcFront = [[headX - 9, headY - 8], [headX + 15, headY - 8], [headX + 13, headY + 12], [headX - 8, headY + 12]];
    for (let y = headY - 20; y <= headY + 14; y++) {
      for (let x = headX - 13; x <= headX + 17; x++) {
        const dT = polySdf(x, y, hcTop);
        const dF = polySdf(x, y, hcFront);
        if (dT >= 0) plot(x, y, dT < 2.2 ? BLACK : WHITE);
        else if (dF >= 0) {
          if (dF < 2.2) { plot(x, y, BLACK); continue; }
          const vent = y > headY - 2 && y < headY + 5 && (x - headX) % 4 === 0;
          plot(x, y, vent ? BLACK : (x < headX + 2 ? WHITE : bayer(x, y) < 0.48 ? BLACK : WHITE));
        }
      }
    }
    // Tapered diamond cutting needle touching the black groove track!
    const tipX = headX - 2, tipY = 82;
    for (let y = headY + 11; y <= tipY; y++) {
      const w = Math.max(0, 2.5 - (y - (headY + 11)) * 0.25);
      for (let x = Math.floor(tipX - w); x <= Math.ceil(tipX + w); x++) {
        plot(x, y, Math.abs(x - tipX) > w - 0.9 ? BLACK : WHITE);
      }
    }

    // Crisp diamond spark radiating cleanly off the groove-cutting stylus point!
    const spark = Math.round(3 + Math.abs(Math.sin(phase * 3)) * 5.2);
    for (let i = -spark - 1; i <= spark + 1; i++) {
      plot(tipX + i, tipY, BLACK);
      plot(tipX, tipY + i, BLACK);
    }
    for (let i = -spark; i <= spark; i++) {
      plot(tipX + i, tipY, WHITE);
      plot(tipX, tipY + i, WHITE);
    }
    plot(tipX - 1, tipY - 1, WHITE); plot(tipX + 1, tipY + 1, WHITE);
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vinyl_record_cutter_mono;
},
function(){
const electric_taiyaki_maker_mono = (() => {
  // 魚型の電気たい焼きメーカー　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function roundBoxSdf(x, y, cx, cy, hw, hh, r) {
    const dx = Math.abs(x - cx) - hw + r;
    const dy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }
  function setBase(x, y, v) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) base[y * N + x] = v;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(x, y, c);
      }
    }
  }

  // Sculpted sea-bream taiyaki fish cavity mask (centered at fx, fy facing left or right)
  function isTaiyaki(x, y, fx, fy, rx, ry, dir) {
    const dx = (x - fx) * dir;
    const dy = y - fy;
    // Rounded fish body oval
    const body = Math.hypot((dx + rx * 0.12) / (rx * 0.72), dy / (ry * 0.78));
    // Flared forked tail triangle on back side
    const tx = dx - rx * 0.56;
    const tail = tx >= -2 && tx <= rx * 0.44 && Math.abs(dy) <= ry * (0.28 + tx / (rx * 0.85));
    // Tiny curved dorsal & ventral fins
    const dFin = Math.hypot((dx + rx * 0.05) / (rx * 0.36), (dy + ry * 0.72) / (ry * 0.28));
    const vFin = Math.hypot((dx + rx * 0.05) / (rx * 0.3), (dy - ry * 0.74) / (ry * 0.24));
    return body <= 1.0 || tail || dFin <= 1.0 || vFin <= 1.0;
  }

  // Bake static retro clamshell taiyaki maker housing opened wide
  // 1) Upper upright opened rounded lid shell (y: 16..76)
  for (let y = 15; y <= 78; y++) {
    for (let x = 25; x <= 131; x++) {
      const sd = roundBoxSdf(x, y, 78, 46, 51, 30, 14);
      if (sd > 0.5) continue;
      if (sd > -2.8) { setBase(x, y, 2); continue; }
      // Inner cast-iron upper waffle plate recess
      const plate = roundBoxSdf(x, y, 78, 48, 43, 23, 8);
      if (plate <= 0) {
        if (plate > -2.2) { setBase(x, y, 2); continue; }
        const fL = isTaiyaki(x, y, 56, 48, 17, 13, 1);
        const fR = isTaiyaki(x, y, 100, 48, 17, 13, -1);
        if (fL || fR) {
          // Deeply recessed fish mold with crisp waffle scale cross-grid!
          const scale = ((x + y) % 5 === 0) || ((x - y + 200) % 5 === 0);
          setBase(x, y, scale ? 2 : (bayer(x, y) < 0.45 ? 2 : 1));
        } else {
          setBase(x, y, bayer(x, y) < 0.80 ? 2 : 1);
        }
        continue;
      }
      // Glossy red retro enamel plastic outer bezel (mid-dark woodcut stipple + crisp top highlight)
      let dens = 0.46 + ((x - 78) / 51) * 0.14;
      if (y < 23 && x < 98) dens = 0.08;
      if ((x + y) % 5 === 0 && dens > 0.35) dens += 0.16;
      setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
    }
  }

  // 2) Twin dark metal hinge cylinders connecting lid & base
  for (const hx of [46, 110]) {
    for (let y = 73; y <= 81; y++) {
      for (let x = hx - 7; x <= hx + 7; x++) {
        setBase(x, y, (y === 73 || y === 81 || Math.abs(x - hx) === 7) ? 2 : (y < 76 ? 1 : 2));
      }
    }
  }

  // 3) Lower angled base cooking body resting on stout rubber feet
  for (const fx of [36, 120]) {
    for (let y = 132; y <= 141; y++) {
      for (let x = fx - 8; x <= fx + 8; x++) {
        setBase(x, y, (y === 141 || Math.abs(x - fx) >= 7) ? 2 : (x < fx ? bayer(x, y) < 0.72 ? 2 : 1 : 2));
      }
    }
  }
  for (let y = 75; y <= 135; y++) {
    // Gentle perspective trapezoid broadening slightly forward
    const frac = clamp((y - 75) / 48, 0, 1);
    const hw = 49 + Math.min(1, frac) * 9;
    const cx = 78;
    if (y <= 118) {
      for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
        const ax = Math.abs(x - cx);
        if (ax > hw) continue;
        if (ax > hw - 2.8 || y < 77.5) { setBase(x, y, 2); continue; }
        // Lower cast-iron twin fish iron plate!
        const plateHW = hw - 9;
        if (ax <= plateHW && y >= 81 && y <= 113) {
          if (ax > plateHW - 2.2 || y === 81 || y === 113) { setBase(x, y, 2); continue; }
          const fL = isTaiyaki(x, y, 56, 97, 19, 11.5, 1);
          const fR = isTaiyaki(x, y, 100, 97, 19, 11.5, -1);
          if (fL || fR) {
            const scale = ((x + y) % 5 === 0) || ((x - y + 200) % 5 === 0);
            setBase(x, y, scale ? 2 : (bayer(x, y) < 0.36 ? 2 : 1));
          } else {
            setBase(x, y, bayer(x, y) < 0.84 ? 2 : 1);
          }
          continue;
        }
        // Glossy enamel rim shoulder
        let dens = 0.42 + (x > 78 ? 0.16 : -0.06);
        if (x < 40 && y < 105) dens = 0.08;
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      }
    } else {
      // Front vertical rounded control skirt with chrome clasp handle
      for (let x = 20; x <= 136; x++) {
        const sd = roundBoxSdf(x, y, 78, 126, 56, 9.5, 6);
        if (sd > 0.5) continue;
        if (sd > -2.6) { setBase(x, y, 2); continue; }
        let dens = 0.58 + ((y - 118) / 17) * 0.2;
        if ((x - y + 200) % 4 === 0 && x > 86) dens += 0.16;
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      }
    }
  }
  // Chrome front latch handle bar
  for (let y = 122; y <= 130; y++) {
    for (let x = 62; x <= 94; x++) {
      setBase(x, y, (y === 122 || y === 130 || x === 62 || x === 94) ? 2 : (y < 126 ? 1 : bayer(x, y) < 0.45 ? 2 : 1));
    }
  }

  function drawSteamWisp(bx, baseY, topY, phase, amp, w) {
    const steps = 28;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const y = baseY - f * (baseY - topY);
      const x = bx + Math.sin(f * Math.PI * 2 + phase) * amp * (0.4 + f * 0.6);
      const r = w * Math.sin(Math.pow(f, 0.72) * Math.PI);
      pts.push([x, y, r, f]);
    }
    for (let i = 0; i < pts.length; i++) {
      const [x, y, r, f] = pts[i];
      if (r < 0.7 || (f > 0.75 && i % 3 === 0)) continue;
      disc(x, y, r + 1.3, BLACK);
    }
    for (let i = 0; i < pts.length; i++) {
      const [x, y, r, f] = pts[i];
      if (r < 0.85 || (f > 0.75 && i % 3 === 0)) continue;
      disc(x, y, r, WHITE);
    }
  }

  function renderFrame(t) {
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      buf[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const phase = (t / 48) * Math.PI * 2;
    const lampGlow = (Math.sin(phase * 2) + 1) * 0.5;

    // 1) Round green power indicator lamp on front right pulsing warmly!
    const lx = 112, ly = 126;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.0) continue;
        if (d > 3.6) plot(lx + dx, ly + dy, BLACK);
        else plot(lx + dx, ly + dy, lampGlow > 0.35 || (dx < 0 && dy < 0) ? WHITE : bayer(lx + dx, ly + dy) < 0.55 ? BLACK : WHITE);
      }
    }
    if (lampGlow > 0.55) {
      // Crisp radial light-on tick marks winking around lit lamp bezel
      for (const [dx, dy] of [[-7, 0], [7, 0], [0, -7], [-5, -5], [5, -5]]) {
        plot(lx + dx, ly + dy, WHITE);
        plot(lx + dx + 1, ly + dy, BLACK);
      }
    }

    // 2) Fragrant curling engraved steam wisps lifting smoothly from both fish molds!
    drawSteamWisp(56, 97, 36, -phase, 4.8, 3.0);
    drawSteamWisp(78, 95, 29, -phase + 1.8, 5.2, 3.2);
    drawSteamWisp(100, 97, 38, -phase + 3.6, 4.8, 3.0);
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_taiyaki_maker_mono;
},
function(){
const gymnastic_clubs_juggle_mono = (() => {
  // 新体操の華麗な二本クラブ　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const buf = new Uint8Array(N * N); // 0 clear, 1 white, 2 black

  function plot(x, y, v) {
    if (x >= 4 && x < N - 4 && y >= 4 && y < N - 4) buf[y * N + x] = v;
  }

  // Smooth profile radius along club axis: s in [-1 (knob), +1 (bulb crown)]
  function clubRadius(s) {
    if (s < -0.84) {
      const u = (s + 0.92) / 0.08;
      return Math.max(0, 6.2 * Math.sqrt(Math.max(0, 1 - u * u * 0.72)));
    }
    if (s < -0.68) {
      const u = (s + 0.84) / 0.16;
      return 6.0 - 2.3 * Math.sin(u * Math.PI * 0.5);
    }
    if (s < -0.05) {
      const u = (s + 0.68) / 0.63;
      return 3.7 + u * 2.2 + u * u * 1.1;
    }
    if (s < 0.76) {
      const u = (s + 0.05) / 0.81;
      return 7.0 + Math.sin(u * Math.PI * 0.66) * 7.6;
    }
    const u = (s - 0.76) / 0.24;
    if (u >= 1) return 0;
    return 13.7 * Math.sqrt(Math.max(0, 1 - u * u));
  }

  function drawClub(cx, cy, ang, spinPhase) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const halfLen = 63;
    const minX = Math.max(4, Math.floor(cx - 82));
    const maxX = Math.min(N - 5, Math.ceil(cx + 82));
    const minY = Math.max(4, Math.floor(cy - 82));
    const maxY = Math.min(N - 5, Math.ceil(cy + 82));

    // Precompute club mask bounds then crisp 2-3px ink rim
    for (let y = minY; y <= maxY; y++) {
      const dy = y - cy;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        // local v points along club from knob (-1) to crown (+1)
        const v = (dx * sa - dy * ca) / halfLen;
        if (v < -1.07 || v > 1.07) continue;
        const u = dx * ca + dy * sa;
        const r = clubRadius(v);
        if (r <= 0) continue;
        const au = Math.abs(u);
        const edge = r - au;
        if (edge < -2.4) continue;

        // Distance to top/bottom cap outline
        let dCap = 0;
        if (v < -0.92) dCap = (-0.92 - v) * halfLen;
        else if (v > 0.90) dCap = (v - 0.90) * halfLen;

        if (edge < 0.0 || dCap > 4.2) {
          // Only stroke near silhouette
          const nearEnd = (v < -0.92 && v > -1.055 && au < r + 2.4) || (v > 0.90 && v < 1.045 && au < r + 2.4);
          if (edge >= -2.4 || nearEnd) plot(x, y, 2);
          continue;
        }
        // Inside club body: 2.2px inner black outline for bold woodcut line
        if (edge < 2.2 || v < -0.94 || v > 0.945) {
          plot(x, y, 2);
          continue;
        }

        // Curved normal across width: nu in [-1, 1]
        const nu = u / r;
        const nz = Math.sqrt(Math.max(0.05, 1 - nu * nu));
        // Directional top-left light vector mapped lightly per pixel
        const lx = -0.58 * ca - 0.65 * sa;
        const light = Math.max(0, Math.min(1, 0.25 + nz * 0.56 + nu * lx * 0.45 - (v - 0.1) * 0.14));

        // Decorative rhythmic club bands (striped pink-and-white feel in 1-bit)
        const stripeWave = Math.sin((v + 0.18 + spinPhase * 0.06) * 18.0);
        let dark;
        if (v < -0.82) {
          // Solid crisp butt knob with white highlight dot
          dark = (nu < -0.25 && v > -0.92) ? 0.08 : 0.72 - light * 0.35;
        } else if (v < -0.18) {
          // Slender grip tape with spiral diagonal hatching
          const spiral = ((Math.round((v * 52) + nu * 3.8 + spinPhase * 4) % 6) + 6) % 6;
          if (spiral < 2) dark = 0.68 - light * 0.22;
          else dark = 0.10 + (1 - light) * 0.36;
          // White highlight strip along left edge
          if (nu > -0.78 && nu < -0.28) dark *= 0.2;
        } else if (v > 0.12 && v < 0.34) {
          // Upper collar ring: bold engraved dark stripe
          dark = (Math.abs(v - 0.23) < 0.032) ? 0.92 : (0.58 - light * 0.32);
        } else if (v > 0.44 && v < 0.68) {
          // Bright pearl highlight band across bulb
          dark = Math.max(0, (1 - light) * 0.42 - 0.10);
          if (stripeWave > 0.85) dark += 0.28;
        } else {
          // Main pink club body: smooth multi-tone halftone gradient
          dark = 0.66 - light * 0.58;
          if (v > 0.72) dark += 0.10;
          // Fine cross-hatch accent on deep shadow belly
          if (nu > 0.42 && ((x + y) & 3) === 0) dark += 0.22;
        }
        // Glossy specular white streak down the bulb
        if (v > 0.05 && v < 0.86 && nu > -0.66 && nu < -0.34 && light > 0.42) {
          dark = 0.0;
        }
        // Subtle engraved horizontal band separators
        if (Math.abs(v - 0.12) < 0.022 || Math.abs(v - 0.34) < 0.022 || Math.abs(v - 0.68) < 0.022 || Math.abs(v + 0.18) < 0.022) {
          dark = 1.0;
        }
        plot(x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
  }

  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 2); plot(cx + i, cy + 1, 2);
      plot(cx - 1, cy + i, 2); plot(cx + 1, cy + i, 2);
    }
    for (let d = -2; d <= 2; d++) {
      for (let e = -2; e <= 2; e++) {
        if (Math.abs(d) + Math.abs(e) <= 2) plot(cx + d, cy + e, 2);
      }
    }
    plot(cx - r - 1, cy, 2); plot(cx + r + 1, cy, 2);
    plot(cx, cy - r - 1, 2); plot(cx, cy + r + 1, 2);
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, 1);
      plot(cx, cy + i, 1);
    }
    plot(cx, cy, 1);
  }

  function drawArcDots(cx, cy, r, a0, a1, step, phase) {
    const n = Math.floor((a1 - a0) / step);
    for (let i = 0; i <= n; i++) {
      const a = a0 + i * step + phase;
      const x = Math.round(cx + Math.cos(a) * r);
      const y = Math.round(cy + Math.sin(a) * r);
      if (i % 3 === 0) {
        plot(x, y, 2); plot(x + 1, y, 2); plot(x, y + 1, 2);
      } else {
        plot(x, y, 2);
      }
    }
  }

  function drawDotOrb(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r) plot(cx + dx, cy + dy, d2 <= (r - 1.1) * (r - 1.1) ? 1 : 2);
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    // Subtle circular juggling trail dotted arcs
    const arcShift = Math.sin(ph) * 0.08;
    drawArcDots(78, 78, 56, -2.55, -0.58, 0.14, arcShift);
    drawArcDots(78, 78, 56, 0.62, 2.52, 0.14, -arcShift);

    // Motion flick lines near swinging tips
    const bob1 = Math.sin(ph) * 5.2;
    const bob2 = Math.sin(ph + Math.PI) * 5.2;
    const ang1 = 0.72 + Math.sin(ph) * 0.11;
    const ang2 = -0.72 + Math.sin(ph + Math.PI * 0.92) * 0.11;

    // Back club (leaning right-up)
    drawClub(77 + Math.cos(ph) * 2.2, 82 + bob2, ang1, Math.sin(ph));

    // Crisp crossed separation halo along front club silhouette is automatic via black outline
    // Front club (leaning left-up)
    drawClub(79 - Math.cos(ph) * 2.2, 82 + bob1, ang2, Math.cos(ph));

    // Floating ribbon dots / sparkles orbiting juggle arc
    const sp1 = Math.round(8 * pulse(t, 2, 10, 18, 26));
    const sp2 = Math.round(7 * pulse(t, 18, 26, 32, 42));
    const sp3 = Math.round(6 * pulse(t, 34, 40, 44, 48) + 6 * pulse(t, 0, 2, 4, 10));
    sparkle(25, 34 - bob1 * 0.4, sp1);
    sparkle(130, 41 + bob2 * 0.4, sp2);
    sparkle(120, 122 - bob1 * 0.3, sp3);

    // Small bouncing trail pearls
    drawDotOrb(34 + Math.sin(ph) * 4, 118 + Math.cos(ph) * 3, 2);
    drawDotOrb(125 - Math.sin(ph) * 4, 62 + Math.cos(ph * 2) * 3, 2);

    // Short speed flick arcs around bulbous club heads
    for (let i = 0; i < 6; i++) {
      const a = -2.35 + i * 0.08 + Math.sin(ph) * 0.06;
      plot(Math.round(48 + Math.cos(a) * 26), Math.round(48 + Math.sin(a) * 26), 2);
      plot(Math.round(108 + Math.cos(a + 1.1) * 26), Math.round(48 + Math.sin(a + 1.1) * 26), 2);
    }

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gymnastic_clubs_juggle_mono;
}
]);
