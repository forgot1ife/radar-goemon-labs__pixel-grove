window.pixelBatch("9131-mono",[
function(){
const ani_scottish_fold_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);

  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) buf[yi * N + xi] = c;
  }
  function putTmp(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) tmp[yi * N + xi] = c;
  }
  function flushOutline(thickness, x0, y0, x1, y1) {
    const t = Math.round(thickness), r2 = t * t + 0.4;
    const ax = Math.max(3, Math.floor(x0) - t), bx = Math.min(N - 4, Math.ceil(x1) + t);
    const ay = Math.max(3, Math.floor(y0) - t), by = Math.min(N - 4, Math.ceil(y1) + t);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 3 || yy > N - 4) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= 3 && xx <= N - 4 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn, toTmp = true) {
    const ax = Math.floor(cx - rx - 1), bx = Math.ceil(cx + rx + 1);
    const ay = Math.floor(cy - ry - 1), by = Math.ceil(cy + ry + 1);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) { if (toTmp) putTmp(x, y, c); else put(x, y, c); }
        }
      }
    }
  }
  function drawLine(x0, y0, x1, y1, w, c, toTmp = true) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = (w - 1) * 0.5, ri = Math.ceil(r);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.35) {
            if (toTmp) putTmp(cx + dx, cy + dy, c);
            else put(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const tailSway = Math.sin(ph) * 8;
    const bob = Math.sin(ph * 2) * 1.4;
    const blink = (f === 34 || f === 35);
    const CX = 84;

    buf.fill(0);

    // 1. Fluffy striped upright curved tail swaying smoothly on left!
    for (let i = 0; i <= 38; i++) {
      const t = i / 38;
      const bx = (1 - t) * (1 - t) * 54 + 2 * (1 - t) * t * 24 + t * t * (31 + tailSway);
      const by = (1 - t) * (1 - t) * 119 + 2 * (1 - t) * t * 94 + t * t * (58 + Math.abs(tailSway) * 0.25);
      const rad = 8.8 - t * 0.8 + (t > 0.88 ? -1.5 : 0);
      ellipse(bx, by, rad, rad, (x, y) => {
        // Cream tabby rings along fluffy tail!
        const band = Math.floor(t * 7.2) % 2 === 1;
        return bayer(x, y) < (band ? 0.56 : 0.14) ? 2 : 1;
      });
    }
    flushOutline(2.5, 16, 46, 66, 132);

    // 2. Chubby rounded sitting tabby body with cream stripes & white chest bib
    ellipse(CX, 108, 32, 29, (x, y, u, v) => {
      // Pure fluffy white chest bib shield in center
      if (Math.abs(u) < 0.42 && v < 0.45 && v > -0.82) {
        return bayer(x, y) < 0.04 + 0.12 * Math.max(0, v) ? 2 : 1;
      }
      // Curved horizontal cream tabby flank stripes!
      const stripe = Math.sin((y - 84) * 0.36 + Math.abs(u) * 2.2) > 0.52;
      const shade = (stripe ? 0.52 : 0.14) + 0.16 * Math.max(0, v) + 0.12 * Math.abs(u);
      return bayer(x, y) < shade ? 2 : 1;
    });
    flushOutline(2.6, 46, 74, 122, 141);

    // 3. Neat rounded white front paws tucked close together
    for (const side of [-1, 1]) {
      const px = CX + side * 11;
      ellipse(px, 124, 9.6, 12, (x, y, u, v) => {
        const stripe = (y < 120 && Math.abs(y - 116) < 2.2);
        return bayer(x, y) < (stripe ? 0.45 : 0.05 + 0.18 * Math.max(0, v)) ? 2 : 1;
      });
      ellipse(px, 134, 10.2, 5.8, (x, y, u, v) => bayer(x, y) < 0.06 + 0.22 * Math.max(0, v) ? 2 : 1);
      drawLine(px - 3, 132, px - 3, 138, 1.2, 2, true);
      drawLine(px + 3, 132, px + 3, 138, 1.2, 2, true);
    }
    flushOutline(2.3, 60, 108, 108, 142);

    // 4. Owl-round Scottish Fold head!
    const hy = 58 + bob;
    ellipse(CX, hy, 35, 29.5, (x, y, u, v) => {
      // Bright creamy white muzzle & cheek glow
      if (v > 0.18 && Math.abs(u) < 0.72) {
        return bayer(x, y) < 0.04 + 0.14 * Math.max(0, v - 0.5) ? 2 : 1;
      }
      // Classic tabby forehead M stripes + side cheek lines!
      let dark = 0.14 + 0.16 * Math.max(0, Math.abs(u) - 0.45);
      // Forehead vertical tabby marks
      if (v < -0.15 && Math.abs(u) < 0.44) {
        if (Math.abs(u) < 0.07 || Math.abs(Math.abs(u) - 0.24) < 0.07) dark = 0.62;
      }
      // Crown dome soft stripes
      if (v < -0.45 && Math.sin(x * 0.45) > 0.45) dark = 0.56;
      // Cheek mackerel marks
      if (Math.abs(u) > 0.52 && (Math.abs(v - 0.05) < 0.09 || Math.abs(v - 0.28) < 0.09)) {
        dark = 0.56;
      }
      return bayer(x, y) < dark ? 2 : 1;
    });
    flushOutline(2.7, 44, 24 + bob, 124, 92 + bob);

    // 5. Signature tiny forward-folded triangular Scottish Fold ears!
    for (const side of [-1, 1]) {
      const ex = CX + side * 25, ey = hy - 22;
      for (let dy = -9; dy <= 14; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const lx = dx * side;
          // Distinct inward-folded rounded triangular ear flap
          const t = (dy + 9) / 23;
          const hw = 10.5 * (1 - t * 0.72);
          if (Math.abs(lx - (0.35 - t) * 4.5) > hw) continue;
          const px = ex + dx, py = ey + dy;
          putTmp(px, py, bayer(px, py) < (dy > 5 ? 0.72 : 0.42 + 0.16 * Math.max(0, lx / 10)) ? 2 : 1);
        }
      }
      drawLine(ex - side * 8, ey - 7, ex + side * 8, ey - 4, 1.4, 1, true);
    }
    flushOutline(2.4, 42, 22 + bob, 126, 58 + bob);

    // 6. Big luminous owl-round cat eyes!
    for (const side of [-1, 1]) {
      const ex = CX + side * 14, ey = hy + 2;
      if (blink) {
        drawLine(ex - 6, ey + 1, ex, ey + 3, 2.3, 2, false);
        drawLine(ex, ey + 3, ex + 6, ey + 1, 2.3, 2, false);
      } else {
        // Big gleaming eye with bright pale iris ring & deep glossy pupil
        ellipse(ex, ey, 7.6, 7.4, () => 2, false);
        ellipse(ex, ey, 6.2, 6.0, (x, y, u, v) => bayer(x, y) < 0.20 + 0.25 * Math.max(0, -v) ? 2 : 1, false);
        ellipse(ex, ey, 4.1, 4.5, () => 2, false);
        ellipse(ex - 2.0, ey - 2.2, 2.0, 2.0, () => 1, false);
        put(ex + 2.0, ey + 1.8, 1);
      }
    }

    // 7. Tiny triangle nose, gentle 'w' smile & delicate whiskers!
    ellipse(CX, hy + 10, 3.0, 2.2, (x, y, u, v) => (v < -0.15) ? 1 : 2, false);
    drawLine(CX, hy + 12.2, CX - 4.5, hy + 15.2, 1.6, 2, false);
    drawLine(CX, hy + 12.2, CX + 4.5, hy + 15.2, 1.6, 2, false);
    drawLine(CX - 4.5, hy + 15.2, CX - 7.5, hy + 13.5, 1.4, 2, false);
    drawLine(CX + 4.5, hy + 15.2, CX + 7.5, hy + 13.5, 1.4, 2, false);
    const wt = Math.sin(ph * 2) * 0.9;
    for (const side of [-1, 1]) {
      drawLine(CX + side * 26, hy + 8, CX + side * 38, hy + 5 + wt, 1.3, 2, false);
      drawLine(CX + side * 26, hy + 13, CX + side * 38, hy + 14 + wt, 1.3, 2, false);
    }

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_scottish_fold_mono;
},
function(){
const ani_russian_blue_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) buf[yi * N + xi] = c;
  }
  function putTmp(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) tmp[yi * N + xi] = c;
  }
  function flushOutline(thickness, x0, y0, x1, y1) {
    const t = Math.round(thickness), r2 = t * t + 0.4;
    const ax = Math.max(3, Math.floor(x0) - t), bx = Math.min(N - 4, Math.ceil(x1) + t);
    const ay = Math.max(3, Math.floor(y0) - t), by = Math.min(N - 4, Math.ceil(y1) + t);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 3 || yy > N - 4) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= 3 && xx <= N - 4 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function drawCapsule(x0, y0, x1, y1, r0, r1, fn) {
    const ax = Math.floor(Math.min(x0, x1) - Math.max(r0, r1) - 1);
    const bx = Math.ceil(Math.max(x0, x1) + Math.max(r0, r1) + 1);
    const ay = Math.floor(Math.min(y0, y1) - Math.max(r0, r1) - 1);
    const by = Math.ceil(Math.max(y0, y1) + Math.max(r0, r1) + 1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const r = r0 + (r1 - r0) * t;
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        if (ex * ex + ey * ey <= r * r) {
          const c = fn(x, y, t, ex / (r || 1), ey / (r || 1));
          if (c) putTmp(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn, toTmp = true) {
    const ax = Math.floor(cx - rx - 1), bx = Math.ceil(cx + rx + 1);
    const ay = Math.floor(cy - ry - 1), by = Math.ceil(cy + ry + 1);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) { if (toTmp) putTmp(x, y, c); else put(x, y, c); }
        }
      }
    }
  }
  function drawLine(x0, y0, x1, y1, w, c, toTmp = true) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = (w - 1) * 0.5, ri = Math.ceil(r);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.35) {
            if (toTmp) putTmp(cx + dx, cy + dy, c);
            else put(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }
  function drawSpark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 2); put(cx, cy + i, 2); }
    for (let i = -r + 1; i <= r - 1; i++) { put(cx + i, cy, 1); put(cx, cy + i, 1); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const tailWave = Math.sin(ph) * 8.5;
    const tailWave2 = Math.cos(ph) * 5.0;
    const blink = (f >= 32 && f <= 35);
    const CX = 90;

    buf.fill(0);

    // 1. Sinuous elegant long tapering silver-gray tail curving up left!
    for (let i = 0; i <= 44; i++) {
      const t = i / 44;
      const bx = (1 - t) * (1 - t) * (1 - t) * 68
        + 3 * (1 - t) * (1 - t) * t * 28
        + 3 * (1 - t) * t * t * (26 + tailWave * 0.8)
        + t * t * t * (48 + tailWave);
      const by = (1 - t) * (1 - t) * (1 - t) * 130
        + 3 * (1 - t) * (1 - t) * t * 116
        + 3 * (1 - t) * t * t * (66 + tailWave2 * 0.4)
        + t * t * t * (44 + tailWave2 * 0.5);
      const rad = 6.2 - t * 2.8;
      ellipse(bx, by, rad, rad, (x, y, u, v) => {
        // Silky silver-blue sheen along upper-left edge of tail
        const shine = u < -0.25 && v < 0.2;
        return bayer(x, y) < (shine ? 0.14 : 0.44 + 0.18 * Math.max(0, u)) ? 2 : 1;
      });
    }
    flushOutline(2.4, 16, 34, 80, 140);

    // 2. Graceful arched haunch & elongated slender seated body!
    ellipse(CX - 13, 113, 21, 24, (x, y, u, v) => {
      // Silvery rim-light on sleek back curve!
      if (u < -0.72 && v < 0.25) return 1;
      const velvet = 0.36 + 0.24 * Math.max(0, u + 0.2) + 0.14 * Math.max(0, v);
      return bayer(x, y) < velvet ? 2 : 1;
    });
    drawCapsule(CX - 4, 108, CX + 3, 62, 18.0, 14.0, (x, y, t, u) => {
      // Smooth silver-blue coat highlight tracing the arched spine
      if (u < -0.68) return 1;
      const velvet = 0.34 + 0.22 * Math.max(0, u + 0.15) + 0.12 * (1 - t);
      return bayer(x, y) < velvet ? 2 : 1;
    });
    // Graceful chest sheen & collar edge
    ellipse(CX + 5, 88, 12, 19, (x, y, u, v) => {
      const sh = 0.22 + 0.26 * Math.max(0, u + 0.25) + 0.12 * Math.max(0, v);
      return bayer(x, y) < sh ? 2 : 1;
    });
    flushOutline(2.5, 52, 56, 118, 142);

    // 3. Slender aristocratic parallel front legs & dainty paws
    for (const dx of [-5, 9]) {
      const lx = CX + dx;
      drawCapsule(lx, 96, lx + 1.5, 134, 5.5, 4.4, (x, y, t, u) => {
        if (u < -0.58) return 1;
        return bayer(x, y) < 0.32 + 0.28 * Math.max(0, u + 0.2) ? 2 : 1;
      });
      ellipse(lx + 4.5, 136, 7.2, 4.2, (x, y, u, v) => bayer(x, y) < 0.26 + 0.24 * Math.max(0, v) ? 2 : 1);
    }
    flushOutline(2.2, 74, 90, 118, 144);

    // 4. Tall sculpted pointed Russian Blue ears!
    for (const [ex, ey, slant] of [[CX - 13, 27, -0.22], [CX + 11, 27, 0.24]]) {
      for (let dy = -16; dy <= 16; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const t = (dy + 16) / 32;
          const hw = 1.4 + Math.pow(t, 0.8) * 10.5;
          if (Math.abs(dx - dy * slant) > hw) continue;
          const px = ex + dx, py = ey + dy;
          const inner = Math.abs(dx - dy * slant) < hw * 0.55 && dy > -7 && dy < 11;
          if (inner) putTmp(px, py, bayer(px, py) < 0.16 + 0.16 * (1 - t) ? 2 : 1);
          else putTmp(px, py, bayer(px, py) < 0.44 + 0.20 * (dx > 0 ? 1 : 0) ? 2 : 1);
        }
      }
    }
    flushOutline(2.4, 60, 9, 118, 52);

    // 5. Sleek wedge-shaped aristocratic Russian Blue head!
    const hy = 51;
    ellipse(CX + 2, hy, 22, 18.5, (x, y, u, v) => {
      // Crisp bright silver rim-light tracing left forehead & cheek
      if (u < -0.68 && v < 0.35) return 1;
      // Plush muzzle pillow slightly lighter silver
      if (v > 0.28 && Math.abs(u - 0.1) < 0.45) {
        return bayer(x, y) < 0.22 + 0.14 * Math.max(0, v - 0.5) ? 2 : 1;
      }
      const shade = 0.38 + 0.20 * Math.max(0, u + 0.1) + 0.10 * Math.max(0, -v);
      return bayer(x, y) < shade ? 2 : 1;
    });
    // Tapered sleek chin line
    ellipse(CX + 4, hy + 11, 10, 7, (x, y, u, v) => bayer(x, y) < 0.22 + 0.18 * Math.max(0, v) ? 2 : 1);
    flushOutline(2.5, 65, 29, 120, 74);

    // 6. Luminous jewel-like almond eyes (crisp bright iris against silver-blue face!)
    for (const [ex, ey] of [[CX - 5, hy - 1], [CX + 11, hy - 1]]) {
      if (blink) {
        drawLine(ex - 4.5, ey, ex + 4.5, ey + 0.5, 2.2, 2, false);
        drawLine(ex - 4, ey - 1.2, ex + 4, ey - 0.8, 1.0, 1, false);
      } else {
        // Dark eyeliner rim
        ellipse(ex, ey, 5.8, 4.4, () => 2, false);
        // Sparkling luminous emerald-read pale white iris!
        ellipse(ex, ey, 4.6, 3.2, () => 1, false);
        // Elegant narrow vertical slit pupil
        ellipse(ex, ey, 1.5, 3.1, () => 2, false);
        put(ex - 1.5, ey - 1.2, 1);
      }
    }

    // 7. Tiny dark nose, serene slight smile & fine whiskers
    ellipse(CX + 4, hy + 6.5, 2.8, 2.0, () => 2, false);
    drawLine(CX + 4, hy + 8.5, CX + 0.5, hy + 11, 1.3, 2, false);
    drawLine(CX + 4, hy + 8.5, CX + 7.5, hy + 11, 1.3, 2, false);
    drawLine(CX - 13, hy + 5, CX - 26, hy + 3, 1.2, 2, false);
    drawLine(CX - 13, hy + 9, CX - 26, hy + 11, 1.2, 2, false);
    drawLine(CX + 18, hy + 5, CX + 31, hy + 3, 1.2, 2, false);
    drawLine(CX + 18, hy + 9, CX + 31, hy + 11, 1.2, 2, false);

    // Subtle aristocratic gleam sparkle near ear/temple
    const sp = f >= 14 && f <= 21 ? Math.round(5.5 * Math.sin((f - 14) / 7 * Math.PI)) : 0;
    if (sp >= 2) drawSpark(118, 29, sp);

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_russian_blue_mono;
},
function(){
const ani_lop_eared_rabbit_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);

  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) buf[yi * N + xi] = c;
  }
  function putTmp(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) tmp[yi * N + xi] = c;
  }
  function flushOutline(t, x0, y0, x1, y1) {
    const ti = Math.round(t), r2 = ti * ti + 0.4;
    const ax = Math.max(3, Math.floor(x0) - ti), bx = Math.min(N - 4, Math.ceil(x1) + ti);
    const ay = Math.max(3, Math.floor(y0) - ti), by = Math.min(N - 4, Math.ceil(y1) + ti);
    const edge = [];
    for (let y = ay; y <= by; y++) {
      const row = y * N;
      for (let x = ax; x <= bx; x++) {
        const i = row + x;
        if (tmp[i] && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - N] || !tmp[i + N])) edge.push(i);
      }
    }
    for (let k = 0; k < edge.length; k++) {
      const i = edge[k], x = i % N, y = (i / N) | 0;
      for (let dy = -ti; dy <= ti; dy++) {
        const yy = y + dy;
        if (yy < 3 || yy > N - 4) continue;
        for (let dx = -ti; dx <= ti; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const xx = x + dx;
          if (xx >= 3 && xx <= N - 4 && !tmp[yy * N + xx]) buf[yy * N + xx] = 2;
        }
      }
    }
    for (let y = ay; y <= by; y++) {
      const row = y * N;
      for (let x = ax; x <= bx; x++) {
        const i = row + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn, toTmp = true) {
    const ax = Math.floor(cx - rx - 1), bx = Math.ceil(cx + rx + 1);
    const ay = Math.floor(cy - ry - 1), by = Math.ceil(cy + ry + 1);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) { if (toTmp) putTmp(x, y, c); else put(x, y, c); }
        }
      }
    }
  }
  function drawLine(x0, y0, x1, y1, w, c, toTmp = true) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const r = (w - 1) * 0.5, ri = Math.ceil(r);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.35) {
            if (toTmp) putTmp(cx + dx, cy + dy, c);
            else put(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }
  function drawLopEar(pivotX, pivotY, side, swing) {
    // Gracefully flared outward velvety drooping lop ear framing the round bunny cheeks!
    const ang = side * (0.48 + swing);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let t = 0; t <= 62; t += 1.2) {
      const p = t / 62;
      const r = 7.4 + 7.8 * Math.sin(p * Math.PI * 0.85);
      const lx = side * (p * 18);
      const ly = t;
      const wx = pivotX + lx * ca - ly * sa;
      const wy = pivotY + lx * sa + ly * ca;
      ellipse(wx, wy, r, r * 0.90, (x, y, u, v) => {
        const shine = u * side < -0.32 && p < 0.72;
        let dark = shine ? 0.20 : 0.48 + 0.24 * Math.max(0, u * side) + 0.14 * p;
        if (((x - y) % 5 === 0) && !shine) dark += 0.10;
        return bayer(x, y) < dark ? 2 : 1;
      });
    }
    flushOutline(2.5, pivotX - 58, pivotY - 12, pivotX + 58, pivotY + 78);
  }

  const CX = 82;
  function buildBody() {
    buf.fill(0);
    tmp.fill(0);

    // Fluffy snowy cotton tail peeking left!
    ellipse(34, 114, 14.0, 12.5, (x, y, u, v) => bayer(x, y) < 0.04 + 0.16 * Math.max(0, v - 0.3) ? 2 : 1);
    drawLine(25, 112, 29, 116, 1.1, 2, true);
    drawLine(27, 120, 32, 120, 1.1, 2, true);
    flushOutline(2.4, 16, 98, 54, 132);

    // Plump sitting bunny haunches & snowy belly
    ellipse(CX - 25, 113, 22, 22, (x, y, u, v) => {
      if (u < 0.1 && v < 0.35) return bayer(x, y) < 0.42 + 0.16 * Math.max(0, -u) ? 2 : 1;
      return bayer(x, y) < 0.04 + 0.18 * Math.max(0, v - 0.3) ? 2 : 1;
    });
    ellipse(CX + 25, 113, 22, 22, (x, y, u, v) => {
      if (u > -0.1 && v < 0.4) return bayer(x, y) < 0.46 + 0.16 * Math.max(0, u) ? 2 : 1;
      return bayer(x, y) < 0.04 + 0.18 * Math.max(0, v - 0.3) ? 2 : 1;
    });
    ellipse(CX, 105, 33, 29, (x, y, u, v) => {
      let dark = 0.02 + 0.18 * Math.max(0, v - 0.28);
      if (Math.abs(u) > 0.65 && v < 0.25) dark = 0.46;
      return bayer(x, y) < dark ? 2 : 1;
    });
    flushOutline(2.6, 36, 72, 132, 141);

    for (const side of [-1, 1]) {
      const px = CX + side * 13.5;
      ellipse(px, 132, 10.6, 7.6, (x, y, u, v) => bayer(x, y) < 0.04 + 0.20 * Math.max(0, v) ? 2 : 1);
      drawLine(px - 3.2, 131, px - 3.2, 137, 1.2, 2, true);
      drawLine(px + 3.2, 131, px + 3.2, 137, 1.2, 2, true);
    }
    flushOutline(2.3, 52, 120, 112, 144);
  }

  buildBody();
  const bodySnap = new Uint8Array(buf);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const earSwing = Math.sin(ph) * 0.11;
    const puff = Math.sin(ph * 2) * 1.4;
    const noseTwitch = (f % 12 < 3) ? -1.4 : 0;
    const blink = (f === 36 || f === 37);

    buf.set(bodySnap);
    tmp.fill(0);

    // Big adorable round head with wide puffy cheeks giving eyes generous space!
    const hy = 56 + puff * 0.35;
    ellipse(CX, hy, 35, 30, (x, y, u, v) => {
      const inPatch = Math.abs(u) > 0.34 && v < 0.12;
      if (inPatch) return bayer(x, y) < 0.44 + 0.16 * Math.max(0, Math.abs(u) - 0.5) ? 2 : 1;
      return bayer(x, y) < 0.02 + 0.14 * Math.max(0, v - 0.45) ? 2 : 1;
    });
    ellipse(CX - 16, hy + 11, 14.5, 11, (x, y, u, v) => bayer(x, y) < 0.02 + 0.16 * Math.max(0, v - 0.35) ? 2 : 1);
    ellipse(CX + 16, hy + 11, 14.5, 11, (x, y, u, v) => bayer(x, y) < 0.02 + 0.16 * Math.max(0, v - 0.35) ? 2 : 1);
    flushOutline(2.6, 42, 22, 122, 92);

    // Long velvety drooping lop ears swinging outward/inward in gentle pendulum!
    drawLopEar(CX - 25, hy - 14, -1, earSwing);
    drawLopEar(CX + 25, hy - 14, 1, earSwing);

    // Sparkling dark round bunny eyes
    for (const side of [-1, 1]) {
      const ex = CX + side * 13.5, ey = hy - 1;
      if (blink) {
        drawLine(ex - 4.8, ey + 1, ex + 4.8, ey + 1, 2.3, 2, false);
      } else {
        ellipse(ex, ey, 5.5, 5.8, () => 2, false);
        ellipse(ex - 1.6, ey - 1.9, 2.0, 2.0, () => 1, false);
        put(ex + 1.8, ey + 1.8, 1);
      }
    }

    // Twitching Y-shaped bunny nose (`hiku-hiku`) & soft cheek blush stipples!
    const ny = hy + 8.0 + noseTwitch;
    drawLine(CX - 3.8, ny - 1.8, CX, ny + 1.2, 2.1, 2, false);
    drawLine(CX + 3.8, ny - 1.8, CX, ny + 1.2, 2.1, 2, false);
    drawLine(CX, ny + 1.2, CX, ny + 5.4, 1.6, 2, false);
    drawLine(CX, ny + 5.4, CX - 4.4, ny + 7.4, 1.5, 2, false);
    drawLine(CX, ny + 5.4, CX + 4.4, ny + 7.4, 1.5, 2, false);
    for (const side of [-1, 1]) {
      const bx = CX + side * 20, by = hy + 9;
      put(bx - 2, by, 2); put(bx, by + 1, 2); put(bx + 2, by, 2);
    }

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_lop_eared_rabbit_mono;
},
function(){
const ani_djungarian_hamster_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);

  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) buf[yi * N + xi] = c;
  }
  function putTmp(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) tmp[yi * N + xi] = c;
  }
  function flushOutline(thickness, x0, y0, x1, y1) {
    const t = Math.round(thickness), r2 = t * t + 0.4;
    const ax = Math.max(3, Math.floor(x0) - t), bx = Math.min(N - 4, Math.ceil(x1) + t);
    const ay = Math.max(3, Math.floor(y0) - t), by = Math.min(N - 4, Math.ceil(y1) + t);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 3 || yy > N - 4) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= 3 && xx <= N - 4 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn, toTmp = true) {
    const ax = Math.floor(cx - rx - 1), bx = Math.ceil(cx + rx + 1);
    const ay = Math.floor(cy - ry - 1), by = Math.ceil(cy + ry + 1);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) { if (toTmp) putTmp(x, y, c); else put(x, y, c); }
        }
      }
    }
  }
  function drawLine(x0, y0, x1, y1, w, c, toTmp = true) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = (w - 1) * 0.5, ri = Math.ceil(r);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.35) {
            if (toTmp) putTmp(cx + dx, cy + dy, c);
            else put(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    const nibble = Math.sin(ph * 6) * 1.6;
    const cheekPuff = Math.sin(ph * 3) * 2.2;
    const breath = Math.sin(ph * 2) * 1.2;
    const blink = (f === 26 || f === 27);
    const CX = 78;

    buf.fill(0);

    // 1. Tiny round snowy cotton tail peeking left
    ellipse(34, 114, 7.5, 7.0, (x, y, u, v) => bayer(x, y) < 0.06 + 0.16 * Math.max(0, v) ? 2 : 1);
    flushOutline(2.2, 24, 104, 46, 126);

    // 2. Cute little round mouse-ears flanking top of head
    for (const side of [-1, 1]) {
      const ex = CX + side * 26, ey = 34;
      ellipse(ex, ey, 11.5, 11.0, (x, y, u, v) => {
        const inner = Math.hypot(u, v + 0.05) < 0.65;
        if (inner) return bayer(x, y) < 0.24 + 0.20 * (1 - Math.abs(u)) ? 2 : 1;
        return bayer(x, y) < 0.48 + 0.16 * Math.max(0, u * side) ? 2 : 1;
      });
    }
    flushOutline(2.5, 36, 18, 120, 50);

    // 3. Tiny stubby pink/white feet at bottom base
    for (const side of [-1, 1]) {
      ellipse(CX + side * 19, 134, 11.5, 6.2, (x, y, u, v) => bayer(x, y) < 0.22 + 0.18 * Math.max(0, v) ? 2 : 1);
      drawLine(CX + side * 19 - 3.5, 132, CX + side * 19 - 3.5, 138, 1.2, 2, true);
      drawLine(CX + side * 19 + 3.5, 132, CX + side * 19 + 3.5, 138, 1.2, 2, true);
    }
    flushOutline(2.3, 44, 124, 112, 143);

    // 4. Ultra-plump spherical palm-sized Djungarian hamster body!
    ellipse(CX, 85 + breath * 0.3, 42 + cheekPuff * 0.6, 51, (x, y, u, v) => {
      // Iconic snowy-white puffy lower cheeks & pear belly scalloped cleanly from gray coat!
      const archLine = -0.30 + 0.45 * Math.pow(Math.abs(u), 1.6);
      const isBelly = v > archLine;
      if (isBelly) {
        return bayer(x, y) < 0.02 + 0.14 * Math.max(0, v - 0.55) ? 2 : 1;
      }
      // Classic gray winter-white coat with bold unmistakable DARK DORSAL STRIPE!
      if (Math.abs(u) < 0.13 && v < -0.25) {
        return bayer(x, y) < 0.88 ? 2 : 1;
      }
      const gray = 0.34 + 0.20 * Math.max(0, Math.abs(u) - 0.35) + 0.10 * Math.max(0, -v - 0.5);
      return bayer(x, y) < gray ? 2 : 1;
    });
    // Fluffy side cheek puff accent curves
    drawLine(CX - 37 - cheekPuff * 0.5, 76, CX - 31 - cheekPuff * 0.4, 83, 1.3, 2, true);
    drawLine(CX + 37 + cheekPuff * 0.5, 76, CX + 31 + cheekPuff * 0.4, 83, 1.3, 2, true);
    flushOutline(2.7, 29, 28, 127, 140);

    // 5. Sparkling black bead eyes & rosy cheek stipples
    for (const side of [-1, 1]) {
      const ex = CX + side * 19, ey = 58;
      if (blink) {
        drawLine(ex - 4.5, ey, ex + 4.5, ey, 2.3, 2, false);
      } else {
        ellipse(ex, ey, 5.4, 5.8, () => 2, false);
        ellipse(ex - 1.6, ey - 1.9, 1.9, 1.9, () => 1, false);
        put(ex + 1.8, ey + 1.8, 1);
      }
      // Puffy cheek blush hatching
      const bx = CX + side * 27, by = 71;
      put(bx - 2, by, 2); put(bx, by + 1, 2); put(bx + 2, by, 2);
      // Fine whiskers
      drawLine(CX + side * 30, 68, CX + side * 44, 65 + nibble * 0.6, 1.2, 2, false);
      drawLine(CX + side * 30, 73, CX + side * 44, 75 + nibble * 0.6, 1.2, 2, false);
    }

    // 6. Teardrop vertically-striped sunflower seed held in both tiny paws!
    const sy = 90 + nibble;
    for (let dy = -16; dy <= 16; dy++) {
      const t = (dy + 16) / 32; // 0=pointed top, 1=rounded base
      const hw = 1.6 + 10.2 * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92);
      for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
        // Bold vertical black-and-white sunflower seed stripes!
        const u = dx / (hw || 1);
        const stripe = Math.abs(u) > 0.70 || Math.abs(u) < 0.14 || (Math.abs(u) > 0.36 && Math.abs(u) < 0.54);
        putTmp(CX + dx, sy + dy, stripe ? 2 : 1);
      }
    }
    flushOutline(2.2, CX - 16, sy - 20, CX + 16, sy + 20);

    // 7. Tiny eager paws gripping both edges of the sunflower seed!
    for (const side of [-1, 1]) {
      ellipse(CX + side * 12, sy + 2 - nibble * 0.3, 6.2, 5.2, (x, y, u, v) => bayer(x, y) < 0.14 + 0.18 * Math.max(0, v) ? 2 : 1);
      putTmp(CX + side * 10, sy + 1, 2);
      putTmp(CX + side * 10, sy + 4, 2);
    }
    flushOutline(2.0, CX - 22, sy - 8, CX + 22, sy + 14);

    // 8. Cute pink/dark nose right above the nibbled seed tip!
    ellipse(CX, 69 + nibble * 0.25, 3.8, 2.7, (x, y, u, v) => (v < -0.25) ? 1 : 2, false);
    drawLine(CX, 72, CX - 3.5, 74.5, 1.4, 2, false);
    drawLine(CX, 72, CX + 3.5, 74.5, 1.4, 2, false);

    // Tiny crunchy flying crumb particles every few nibbles!
    const cp = (f % 18) / 18;
    if (cp > 0.15 && cp < 0.85) {
      const k = (cp - 0.15) / 0.7;
      put(CX - 14 - k * 12, 74 + k * k * 18, 2);
      put(CX + 13 + k * 11, 75 + k * k * 16, 2);
      put(CX - 13 - k * 12, 74 + k * k * 18, 1);
    }

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_djungarian_hamster_mono;
},
function(){
const ani_lovebird_green_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);

  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) buf[yi * N + xi] = c;
  }
  function putTmp(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) tmp[yi * N + xi] = c;
  }
  function flushOutline(thickness, x0, y0, x1, y1) {
    const t = Math.round(thickness), r2 = t * t + 0.4;
    const ax = Math.max(3, Math.floor(x0) - t), bx = Math.min(N - 4, Math.ceil(x1) + t);
    const ay = Math.max(3, Math.floor(y0) - t), by = Math.min(N - 4, Math.ceil(y1) + t);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 3 || yy > N - 4) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= 3 && xx <= N - 4 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function drawCapsule(x0, y0, x1, y1, r0, r1, fn) {
    const ax = Math.floor(Math.min(x0, x1) - Math.max(r0, r1) - 1);
    const bx = Math.ceil(Math.max(x0, x1) + Math.max(r0, r1) + 1);
    const ay = Math.floor(Math.min(y0, y1) - Math.max(r0, r1) - 1);
    const by = Math.ceil(Math.max(y0, y1) + Math.max(r0, r1) + 1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const r = r0 + (r1 - r0) * t;
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        if (ex * ex + ey * ey <= r * r) {
          const c = fn(x, y, t, ex / (r || 1), ey / (r || 1));
          if (c) putTmp(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn, toTmp = true) {
    const ax = Math.floor(cx - rx - 1), bx = Math.ceil(cx + rx + 1);
    const ay = Math.floor(cy - ry - 1), by = Math.ceil(cy + ry + 1);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) { if (toTmp) putTmp(x, y, c); else put(x, y, c); }
        }
      }
    }
  }
  function drawLine(x0, y0, x1, y1, w, c, toTmp = true) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = (w - 1) * 0.5, ri = Math.ceil(r);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.35) {
            if (toTmp) putTmp(cx + dx, cy + dy, c);
            else put(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }
  function drawNote(cx, cy) {
    ellipse(cx - 3, cy + 5, 4.2, 3.2, () => 2, true);
    drawLine(cx + 0.5, cy + 4, cx + 0.5, cy - 8, 2.3, 2, true);
    drawLine(cx + 0.5, cy - 8, cx + 6, cy - 3, 2.4, 2, true);
    flushOutline(1.4, cx - 10, cy - 11, cx + 10, cy + 11);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const wingFlutter = Math.sin(ph * 4) * 3.5;
    const headBob = Math.sin(ph * 2) * 2.2;
    const blink = (f === 32 || f === 33);
    const CX = 78;

    buf.fill(0);

    // 1. Bold cross-hatched blue-slate tail fan extending left beneath twig!
    drawCapsule(60, 99, 25, 123, 12.0, 8.2, (x, y) => {
      const cross = ((x + y) % 3 === 0) || ((x - y) % 4 === 0);
      return cross ? 2 : 1;
    });
    drawLine(52, 105, 25, 123, 1.4, 1, true);
    flushOutline(2.5, 14, 86, 74, 136);

    // 2. Rustic bark-textured horizontal twig perch with cute tiny leaves!
    drawCapsule(22, 132, 130, 122, 5.2, 4.4, (x, y, t, u, v) => {
      if (v < -0.35) return 1;
      const bark = ((Math.round(x * 0.4 + y) % 4) === 0) || v > 0.35;
      return bark ? 2 : 1;
    });
    // Little crisp sprout leaf on right end of twig
    ellipse(115, 114, 9.5, 5.0, (x, y, u, v) => {
      if (Math.abs(v) < 0.14) return 2;
      return bayer(x, y) < 0.25 + 0.18 * Math.max(0, v) ? 2 : 1;
    });
    flushOutline(2.4, 14, 106, 138, 142);

    // 3. Plump emerald-green chest & body with clean bright value separation!
    ellipse(CX, 88 + headBob * 0.3, 27, 32, (x, y, u, v) => {
      // Crisp bright breast highlight on upper-right side facing sun
      if (u > 0.05 && v > -0.4 && v < 0.45) {
        return bayer(x, y) < 0.04 + 0.16 * Math.max(0, v - 0.1) ? 2 : 1;
      }
      // Subtle soft lime-green halftone body
      const shade = 0.18 + 0.24 * Math.max(0, v) + 0.16 * Math.max(0, -u);
      return bayer(x, y) < shade ? 2 : 1;
    });
    flushOutline(2.6, 46, 52, 110, 126);

    // 4. Sculpted overlapping feathered wing fluttering gently!
    for (let dy = -20; dy <= 28; dy++) {
      for (let dx = -28; dx <= 16; dx++) {
        const t = (dy + 20) / 48;
        const w = 18 * Math.sin(Math.pow(t, 0.7) * Math.PI * 0.94);
        const cxLocal = -t * 14 - wingFlutter * t;
        if (Math.abs(dx - cxLocal) > w) continue;
        const px = CX - 6 + dx, py = 84 + dy - wingFlutter * 0.25;
        // Scalloped feather arc lines!
        const featherRow = ((Math.round((dy + dx * 0.45)) % 9) === 0);
        if (featherRow && t > 0.25) putTmp(px, py, 2);
        else {
          const d = 0.26 + 0.28 * t + 0.14 * Math.max(0, -(dx - cxLocal) / (w || 1));
          putTmp(px, py, bayer(px, py) < d ? 2 : 1);
        }
      }
    }
    flushOutline(2.4, 30, 56, 98, 122);

    // 5. Tiny gripping bird toes wrapped around the branch!
    for (const tx of [CX - 4, CX + 11]) {
      for (const d of [-3.5, 0, 3.5]) {
        ellipse(tx + d, 124, 2.5, 4.2, () => 1);
      }
    }
    flushOutline(1.9, CX - 14, 116, CX + 22, 134);

    // 6. Rounded lovebird head with bold rosy-red face mask value zone!
    const hx = CX + 5, hy = 49 + headBob;
    ellipse(hx, hy, 22.5, 21.5, (x, y, u, v) => {
      // Classic peach-faced lovebird red mask wrapping front face, crown & bib!
      const inMask = u > -0.18 || v < -0.52;
      if (inMask && v < 0.78) {
        const d = 0.50 + 0.18 * Math.max(0, u - 0.15) + 0.12 * (((x + y) % 4 === 0) ? 1 : 0);
        return bayer(x, y) < d ? 2 : 1;
      }
      // Crisp bright-green nape behind mask
      return bayer(x, y) < 0.12 + 0.16 * Math.max(0, -u - 0.3) ? 2 : 1;
    });
    flushOutline(2.6, 56, 24 + headBob, 112, 76 + headBob);

    // 7. Cute plump hooked lovebird beak facing right!
    for (let dy = -8; dy <= 9; dy++) {
      for (let dx = 0; dx <= 13; dx++) {
        const t = dx / 13;
        const topY = -5.5 + t * t * 10.5;
        const botY = 4.2 - t * 2.2 + t * t * 2.8;
        if (dy >= topY && dy <= botY) {
          const px = hx + 18 + dx, py = hy + 3 + dy;
          putTmp(px, py, dy < topY + 2.6 ? 1 : (bayer(px, py) < 0.25 + 0.35 * t ? 2 : 1));
        }
      }
    }
    flushOutline(2.2, hx + 16, hy - 8, hx + 35, hy + 16);

    // 8. Bright white eye-ring & expressive glossy dark eye!
    const ex = hx + 9, ey = hy - 2;
    if (blink) {
      drawLine(ex - 4, ey, ex + 4, ey, 2.2, 1, false);
    } else {
      ellipse(ex, ey, 5.2, 5.2, () => 1, false);
      ellipse(ex, ey, 3.6, 3.8, () => 2, false);
      put(ex - 1.2, ey - 1.3, 1);
    }

    // Cheerful floating musical note bobbing up and down!
    const ny = 30 - ((f * 0.35) % 10) + Math.sin(ph * 2) * 2;
    drawNote(122, ny);

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_lovebird_green_mono;
},
function(){
const ani_moon_jellyfish_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) buf[yi * N + xi] = c;
  }
  function putTmp(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) tmp[yi * N + xi] = c;
  }
  function flushOutline(t, x0, y0, x1, y1) {
    const ti = Math.round(t), r2 = ti * ti + 0.4;
    const ax = Math.max(3, Math.floor(x0) - ti), bx = Math.min(N - 4, Math.ceil(x1) + ti);
    const ay = Math.max(3, Math.floor(y0) - ti), by = Math.min(N - 4, Math.ceil(y1) + ti);
    const edge = [];
    for (let y = ay; y <= by; y++) {
      const row = y * N;
      for (let x = ax; x <= bx; x++) {
        const i = row + x;
        if (tmp[i] && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - N] || !tmp[i + N])) edge.push(i);
      }
    }
    for (let k = 0; k < edge.length; k++) {
      const i = edge[k], x = i % N, y = (i / N) | 0;
      for (let dy = -ti; dy <= ti; dy++) {
        const yy = y + dy;
        if (yy < 3 || yy > N - 4) continue;
        for (let dx = -ti; dx <= ti; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const xx = x + dx;
          if (xx >= 3 && xx <= N - 4 && !tmp[yy * N + xx]) buf[yy * N + xx] = 2;
        }
      }
    }
    for (let y = ay; y <= by; y++) {
      const row = y * N;
      for (let x = ax; x <= bx; x++) {
        const i = row + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function drawDisc(cx, cy, r, c, toTmp = true) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) {
          if (toTmp) putTmp(cx + dx, cy + dy, c);
          else put(cx + dx, cy + dy, c);
        }
      }
    }
  }
  function drawBubble(cx, cy, r) {
    drawDisc(cx, cy, r + 1.4, 2, false);
    drawDisc(cx, cy, r, 1, false);
    // Crisp lower-right crescent tint & upper-left white glint
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d < r && dx + dy > r * 0.4 && d > r * 0.45 && bayer(cx + dx, cy + dy) < 0.45) {
          put(cx + dx, cy + dy, 2);
        }
      }
    }
    put(cx - r * 0.35, cy - r * 0.35, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    // Graceful slow pulsing umbrella contraction/expansion + gentle float lift!
    const pulse = Math.sin(ph);
    const lift = -pulse * 4.5;
    const bellRx = 46 - pulse * 5.2;
    const bellRy = 34 + pulse * 3.2;
    const CX = 78;
    const bellY = 62 + lift;

    buf.fill(0);

    // 1. Flowing delicate outer hair-like trailing tentacles (behind oral arms)
    for (let k = 0; k < 7; k++) {
      const u = (k / 6) * 2 - 1;
      const sx = CX + u * (bellRx * 0.78);
      const sy = bellY + 12;
      const len = 50 + (k % 3) * 8;
      for (let s = 0; s <= len; s += 0.9) {
        const p = s / len;
        const tx = sx + Math.sin(p * Math.PI * 2.5 - ph * 2 + k * 1.1) * (4.5 + p * 6.5) + u * (pulse * 2);
        const ty = sy + s;
        if (ty > 142) break;
        const rad = 1.6 - p * 0.6;
        drawDisc(tx, ty, Math.max(0.7, rad), 1, true);
      }
    }
    flushOutline(1.7, 14, 58, 142, 146);

    // 2. Central layered frilly ribbon-like oral arms!
    const armAnchors = [-11, -3.5, 4, 11.5];
    for (let k = 0; k < armAnchors.length; k++) {
      const sx = CX + armAnchors[k];
      const sy = bellY + 14;
      const len = k === 1 || k === 2 ? 56 : 46;
      for (let s = 0; s <= len; s += 0.8) {
        const p = s / len;
        const tx = sx + Math.sin(p * Math.PI * 2.8 - ph * 2 + k * 1.6) * (3.5 + p * 4.5);
        const ty = sy + s;
        if (ty > 142) break;
        const rw = (3.8 - p * 2.2) * (0.78 + 0.3 * Math.sin(p * 18));
        drawDisc(tx, ty, Math.max(0.9, rw), 1, true);
        if (Math.sin(p * 16 + k) > 0.45 && p < 0.85) {
          putTmp(tx, ty, 2);
        }
      }
    }
    flushOutline(1.8, 36, 58, 122, 146);

    // 3. Ethereal translucent domed Moon Jellyfish bell!
    const ax = Math.floor(CX - bellRx - 2), bx = Math.ceil(CX + bellRx + 2);
    const ay = Math.floor(bellY - bellRy - 2), by = Math.ceil(bellY + 20);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const u = (x - CX) / bellRx;
        const v = (y - bellY) / bellRy;
        if (Math.abs(u) > 1.0) continue;
        // Scalloped translucent lower skirt curve
        const arch = Math.sqrt(Math.max(0, 1 - u * u));
        const skirtY = 12.5 - 4.2 * (1 - u * u) + Math.sin(u * Math.PI * 4) * 2.2;
        if (v < -arch || y > bellY + skirtY) continue;
        // Clean luminous translucent bell with delicate rim stipple shading
        const edgeDist = clamp(1 - Math.hypot(u, v < 0 ? v : v * 1.5), 0, 1);
        let dark = 0.04 + 0.24 * Math.pow(1 - edgeDist, 1.8);
        // Subtle inner rim ring separating domed cap from scalloped skirt
        if (Math.abs(y - (bellY + skirtY - 5.2)) < 1.3) dark = 0.56;
        // Delicate radiating translucent gastrovascular canals
        const canalAng = Math.atan2(y - (bellY - 4), x - CX);
        if (Math.abs(Math.sin(canalAng * 8)) < 0.06 && edgeDist > 0.14 && edgeDist < 0.65 && y < bellY + 4) {
          dark = 0.30;
        }
        // Crisp bright glossy dome highlight crescent on upper-left!
        if (u > -0.68 && u < -0.22 && v > -0.78 && v < -0.35 && Math.hypot(u + 0.42, v + 0.56) < 0.34) {
          putTmp(x, y, 1);
          continue;
        }
        // Soft underside depth right behind clover gonads
        if (y > bellY + skirtY - 9 && y < bellY + skirtY - 2) {
          dark += 0.14;
        }
        putTmp(x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }

    // 4. Signature FOUR-LEAF CLOVER gonads glowing symmetrically inside upper dome!
    const clY = bellY - 6;
    const angles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
    for (const a of angles) {
      const ca = Math.cos(a), sa = Math.sin(a);
      const px0 = CX + ca * 11.5, py0 = clY + sa * 8.5;
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const lx = (dx * ca + dy * sa) / 7.8;
          const ly = (-dx * sa + dy * ca) / 5.4;
          const d = Math.hypot(lx, ly);
          if (d > 1.0) continue;
          const px = px0 + dx, py = py0 + dy;
          // Delicate stippled petal loop with crisp dark rim & pale luminous center!
          if (d > 0.70) putTmp(px, py, 2);
          else if (d > 0.36) putTmp(px, py, bayer(px, py) < 0.44 ? 2 : 1);
          else putTmp(px, py, 1);
        }
      }
    }
    // Crisp tiny center dot connecting the 4 clover petals
    drawDisc(CX, clY, 2.2, 2, true);
    flushOutline(2.5, 22, 18, 134, 92);

    // 5. Floating luminous aquarium bubbles rising around jellyfish!
    const bubs = [
      [25, 0, 5.2], [130, 14, 4.6], [28, 28, 3.8], [128, 36, 5.6], [116, 8, 3.4]
    ];
    for (const [bx, lag, br] of bubs) {
      const p = ((f + lag) % 48) / 48;
      const y = 132 - p * 108;
      const x = bx + Math.sin(p * Math.PI * 4 + lag) * 3.2;
      if (y > 14 && y < 138) drawBubble(x, y, br);
    }

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_moon_jellyfish_mono;
},
function(){
const ani_spiny_lobster_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);

  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) buf[yi * N + xi] = c;
  }
  function putTmp(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) tmp[yi * N + xi] = c;
  }
  function flushOutline(thickness, x0, y0, x1, y1) {
    const t = Math.round(thickness), r2 = t * t + 0.4;
    const ax = Math.max(3, Math.floor(x0) - t), bx = Math.min(N - 4, Math.ceil(x1) + t);
    const ay = Math.max(3, Math.floor(y0) - t), by = Math.min(N - 4, Math.ceil(y1) + t);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 3 || yy > N - 4) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= 3 && xx <= N - 4 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function drawCapsule(x0, y0, x1, y1, r0, r1, fn) {
    const ax = Math.floor(Math.min(x0, x1) - Math.max(r0, r1) - 1);
    const bx = Math.ceil(Math.max(x0, x1) + Math.max(r0, r1) + 1);
    const ay = Math.floor(Math.min(y0, y1) - Math.max(r0, r1) - 1);
    const by = Math.ceil(Math.max(y0, y1) + Math.max(r0, r1) + 1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const r = r0 + (r1 - r0) * t;
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        if (ex * ex + ey * ey <= r * r) {
          const c = fn(x, y, t, ey / (r || 1));
          if (c) putTmp(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn, toTmp = true) {
    const ax = Math.floor(cx - rx - 1), bx = Math.ceil(cx + rx + 1);
    const ay = Math.floor(cy - ry - 1), by = Math.ceil(cy + ry + 1);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) { if (toTmp) putTmp(x, y, c); else put(x, y, c); }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const wave1 = Math.sin(ph) * 10;
    const wave2 = Math.sin(ph + 1.4) * 8;
    const fanFlex = Math.sin(ph * 2) * 3.5;

    buf.fill(0);

    // 1. Five pairs of jointed spiny walking legs reaching downward!
    const legSpecs = [
      [58, 92, 52, 114, 44, 130],
      [71, 88, 68, 112, 62, 134],
      [84, 83, 84, 108, 82, 133],
      [96, 80, 100, 104, 104, 128],
      [108, 82, 117, 101, 126, 119]
    ];
    for (let i = 0; i < legSpecs.length; i++) {
      const [x0, y0, kx, ky, fx, fy] = legSpecs[i];
      const sh = Math.sin(ph * 2 + i * 0.9) * 1.8;
      drawCapsule(x0, y0, kx + sh * 0.5, ky, 4.0, 3.0, (x, y, t, v) => bayer(x, y) < (v < -0.25 ? 0.14 : 0.66) ? 2 : 1);
      drawCapsule(kx + sh * 0.5, ky, fx + sh, fy, 2.8, 1.4, (x, y, t, v) => bayer(x, y) < (v < -0.25 ? 0.2 : 0.72) ? 2 : 1);
    }
    flushOutline(2.1, 32, 74, 136, 142);

    // 2. Iconic long sweeping dramatic curved segmented antennae!
    // Back upper grand antenna sweeping far left across top
    for (let i = 0; i <= 76; i++) {
      const t = i / 76;
      const ax = (1 - t) * (1 - t) * 108 + 2 * (1 - t) * t * (92 + wave1 * 0.5) + t * t * (34 + wave1 * 0.7);
      const ay = (1 - t) * (1 - t) * 60 + 2 * (1 - t) * t * (16 + wave1 * 0.2) + t * t * (30 + wave2 * 0.6);
      const r = 4.6 * (1 - t * 0.72);
      ellipse(ax, ay, r, r, (x, y) => (Math.floor(i / 4) % 2 === 0) ? 2 : 1);
    }
    // Front lower sweeping antenna arching out above body
    for (let i = 0; i <= 68; i++) {
      const t = i / 68;
      const ax = (1 - t) * (1 - t) * 116 + 2 * (1 - t) * t * (112 + wave2 * 0.4) + t * t * (54 + wave2 * 0.8);
      const ay = (1 - t) * (1 - t) * 62 + 2 * (1 - t) * t * (24 - wave2 * 0.2) + t * t * (44 - wave1 * 0.5);
      const r = 3.8 * (1 - t * 0.70);
      ellipse(ax, ay, r, r, (x, y) => (Math.floor(i / 4) % 2 === 0) ? 2 : 1);
    }
    flushOutline(2.0, 18, 12, 130, 74);

    // 3. Fanned-out ribbed tail fan (uropods) on bottom-left!
    const fanAngles = [-0.55, -0.18, 0.22, 0.58];
    for (const a of fanAngles) {
      const aa = 2.38 + a + fanFlex * 0.03;
      const tx = 36 + Math.cos(aa) * 20;
      const ty = 98 + Math.sin(aa) * 20;
      drawCapsule(39, 95, tx, ty, 4.8, 6.8, (x, y, t, v) => {
        // Ribbed radiating tail fan lines & delicate ink rim
        if (Math.abs(v) > 0.72) return 2;
        if (t > 0.88) return 1;
        return bayer(x, y) < (Math.abs(v) < 0.16 ? 0.28 : 0.58 + 0.20 * t) ? 2 : 1;
      });
    }
    flushOutline(2.3, 12, 76, 56, 128);

    // 4. Articulated overlapping curved abdominal armor plates (tail segments)!
    const segs = [
      [44, 91, 10.5, 8.2],
      [53, 85, 11.8, 9.5],
      [63, 79, 13.0, 10.6],
      [74, 73, 14.2, 11.8],
      [86, 68, 15.2, 12.8]
    ];
    for (let s = 0; s < segs.length; s++) {
      const [sx, sy, rx, ry] = segs[s];
      ellipse(sx, sy, rx, ry, (x, y, u, v) => {
        // Gleaming white dorsal carapace specular highlight ridge!
        if (v < -0.52 && Math.abs(u) < 0.55) return 1;
        // Rich lacquered spiny-lobster armor tone
        let d = 0.42 + 0.36 * Math.max(0, v + 0.2) + 0.14 * Math.max(0, u);
        // Classic pale armored spot pips along flanks
        if (Math.hypot(u - 0.15, v - 0.05) < 0.22) return 1;
        // Crisp dark overlap ridge behind each armor plate
        if (u > 0.72) d = 0.92;
        return bayer(x, y) < d ? 2 : 1;
      });
      flushOutline(2.2, sx - rx - 3, sy - ry - 3, sx + rx + 3, sy + ry + 3);
    }

    // 5. Heavy armored stippled cephalothorax (head-shield) facing right-down!
    const hx = 104, hy = 71;
    ellipse(hx, hy, 22, 17, (x, y, u, v) => {
      // Sharp sculpted dorsal specular band along carapace crest
      if (v < -0.48 && u > -0.4 && u < 0.45) return 1;
      let d = 0.46 + 0.34 * Math.max(0, v + 0.2) + 0.18 * (((x + y) % 4 === 0) ? 1 : 0);
      // Iconic bright white speckles along spiny carapace
      if ((Math.round(x * 0.6) % 7 === 0) && (Math.round(y * 0.6) % 7 === 0) && v < 0.3) return 1;
      return bayer(x, y) < d ? 2 : 1;
    });
    // Sharp forward cephalic horns!
    drawCapsule(118, 60, 129, 53, 3.6, 1.0, (x, y, t, v) => v < 0 ? 1 : 2);
    drawCapsule(121, 66, 134, 65, 3.4, 1.0, (x, y, t, v) => v < 0 ? 1 : 2);
    flushOutline(2.5, 76, 46, 138, 94);

    // 6. Protruding glossy stalked black eyes!
    for (const [ex, ey] of [[116, 56], [125, 63]]) {
      ellipse(ex, ey, 4.2, 4.2, () => 2, true);
      putTmp(ex - 1.2, ey - 1.2, 1);
    }
    flushOutline(1.6, 108, 48, 134, 72);

    // Subtle gleaming carapace highlight twinkle
    if (f >= 18 && f <= 26) {
      const r = f <= 22 ? f - 17 : 27 - f;
      for (let i = -r; i <= r; i++) { put(98 + i, 59, 1); put(98, 59 + i, 1); }
    }

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_spiny_lobster_mono;
},
function(){
const ani_rainbow_trout_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) buf[yi * N + xi] = c;
  }
  function putTmp(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) tmp[yi * N + xi] = c;
  }
  function flushOutline(thickness, x0, y0, x1, y1) {
    const t = Math.round(thickness), r2 = t * t + 0.4;
    const ax = Math.max(3, Math.floor(x0) - t), bx = Math.min(N - 4, Math.ceil(x1) + t);
    const ay = Math.max(3, Math.floor(y0) - t), by = Math.min(N - 4, Math.ceil(y1) + t);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 3 || yy > N - 4) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= 3 && xx <= N - 4 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function drawDisc(cx, cy, r, c, toTmp = false) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) {
          if (toTmp) putTmp(cx + dx, cy + dy, c);
          else put(cx + dx, cy + dy, c);
        }
      }
    }
  }
  function drawBubble(cx, cy, r) {
    drawDisc(cx, cy, r + 1.3, 2, false);
    drawDisc(cx, cy, r, 1, false);
    put(cx + r * 0.35, cy + r * 0.35, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const swimY = Math.sin(ph) * 2.5;
    const wag = Math.sin(ph * 2) * 7.5;

    buf.fill(0);

    // Helper returning smooth S-curve vertical displacement along trout body (0=nose, 1=tail)
    function waveY(t) {
      return swimY + Math.sin(ph * 2 - t * 3.8) * (1.2 + t * t * 5.2);
    }

    // 1. Dorsal fin (rayed + speckled!)
    for (let x = 58; x <= 90; x++) {
      const t = (x - 58) / 32;
      const finH = 20 * Math.sin(Math.pow(t, 0.72) * Math.PI);
      const base = 71 + waveY((130 - x) / 96);
      for (let dy = 0; dy <= finH; dy++) {
        const y = base - dy;
        const ray = Math.abs(Math.sin((x - dy * 0.45) * 0.75)) < 0.2;
        const spot = hash((x >> 1), (Math.round(y) >> 1)) > 0.88;
        putTmp(x, y, (ray || spot) ? 2 : (bayer(x, Math.round(y)) < 0.28 + 0.22 * (dy / (finH || 1)) ? 2 : 1));
      }
    }
    // Small iconic salmonid adipose fin near tail
    for (let x = 39; x <= 48; x++) {
      const t = (x - 39) / 9;
      const h = 7.5 * Math.sin(t * Math.PI);
      const base = 79 + waveY((130 - x) / 96);
      for (let dy = 0; dy <= h; dy++) putTmp(x, base - dy, bayer(x, Math.round(base - dy)) < 0.55 ? 2 : 1);
    }
    // Anal & pelvic lower fins
    for (let x = 44; x <= 62; x++) {
      const t = (x - 44) / 18;
      const h = 14 * Math.sin(Math.pow(t, 0.65) * Math.PI);
      const base = 104 + waveY((130 - x) / 96);
      for (let dy = 0; dy <= h; dy++) {
        const ray = ((Math.round(x + dy * 0.4)) % 4 === 0);
        putTmp(x, base + dy, ray ? 2 : (bayer(x, Math.round(base + dy)) < 0.22 ? 2 : 1));
      }
    }
    for (let x = 70; x <= 84; x++) {
      const t = (x - 70) / 14;
      const h = 12 * Math.sin(t * Math.PI);
      const base = 110 + waveY((130 - x) / 96);
      for (let dy = 0; dy <= h; dy++) {
        putTmp(x, base + dy, bayer(x, Math.round(base + dy)) < 0.26 ? 2 : 1);
      }
    }
    flushOutline(2.3, 30, 44, 102, 134);

    // 2. Broad speckled forked caudal (tail) fin sweeping briskly!
    const tailBaseX = 41, tailBaseY = 89 + waveY(0.95);
    for (let dx = -22; dx <= 0; dx++) {
      const p = -dx / 22;
      const halfSpan = 8 + p * 18;
      const centerShift = wag * p;
      const forkCut = p > 0.52 ? (p - 0.52) / 0.48 * 10 : 0;
      for (let dy = -halfSpan; dy <= halfSpan; dy++) {
        if (Math.abs(dy) < forkCut) continue;
        const px = tailBaseX + dx;
        const py = tailBaseY + dy + centerShift;
        const ray = Math.abs(Math.sin((dy / (halfSpan || 1)) * 16)) < 0.16;
        const spot = hash(px >> 1, Math.round(py) >> 1) > 0.84;
        putTmp(px, py, (ray || spot) ? 2 : (bayer(px, Math.round(py)) < 0.34 + 0.16 * p ? 2 : 1));
      }
    }
    flushOutline(2.4, 14, 52, 48, 132);

    // 3. Streamlined Rainbow Trout body facing right!
    for (let x = 39; x <= 134; x++) {
      const t = (x - 39) / 95; // 0=tail peduncle, 1=nose
      const cy = 90 + waveY(1 - t);
      const halfH = 7.5 + 20.5 * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.94);
      for (let dy = Math.ceil(-halfH); dy <= Math.floor(halfH); dy++) {
        const v = dy / (halfH || 1); // -1=dorsal back, +1=silver belly
        const px = x, py = Math.round(cy + dy);
        let col = 1;
        // Classic Rainbow Trout 3-zone value composition!
        if (v < -0.18) {
          // Olive-dark speckled dorsal back
          const d = 0.42 + 0.34 * Math.abs(v + 0.18);
          col = bayer(px, py) < d ? 2 : 1;
        } else if (v >= -0.18 && v <= 0.22 && t > 0.04 && t < 0.82) {
          // Signature RAINBOW lateral stripe (crisp mid-tone diagonal hatched band framed in white!)
          if (Math.abs(v + 0.18) < 0.07 || Math.abs(v - 0.22) < 0.07) {
            col = 1;
          } else {
            const stripe = ((px - py) % 3 === 0);
            col = (stripe || bayer(px, py) < 0.32) ? 2 : 1;
          }
        } else {
          // Gleaming silvery-white belly!
          col = bayer(px, py) < 0.03 + 0.22 * Math.max(0, v - 0.55) ? 2 : 1;
        }
        putTmp(px, py, col);
      }
    }
    // Crisp organic dark trout speckles along upper back & tail!
    const speckles = [
      [48, 86], [56, 82], [63, 76], [72, 74], [81, 72], [90, 75], [98, 76],
      [66, 82], [77, 79], [86, 81], [96, 82], [107, 81], [54, 88], [73, 86]
    ];
    for (const [sx, sy] of speckles) {
      const yy = sy + waveY((130 - sx) / 96);
      drawDisc(sx, yy, 1.5, 2, true);
    }
    // Curved engraved gill cover (operculum) & crisp jaw line
    const gy = waveY(0.24);
    for (let a = -1.25; a <= 1.2; a += 0.05) {
      putTmp(104 + Math.cos(a) * 6.5, 92 + gy + Math.sin(a) * 14, 2);
      putTmp(103 + Math.cos(a) * 6.5, 92 + gy + Math.sin(a) * 14, 2);
    }
    putTmp(124, 94 + waveY(0.06), 2); putTmp(126, 93 + waveY(0.05), 2);
    putTmp(128, 93 + waveY(0.05), 2); putTmp(130, 92 + waveY(0.04), 2);
    putTmp(132, 92 + waveY(0.04), 2); putTmp(124, 95 + waveY(0.06), 1);
    putTmp(127, 94 + waveY(0.05), 1); putTmp(130, 93 + waveY(0.04), 1);
    flushOutline(2.6, 34, 58, 140, 124);

    // 4. Fluttering translucent pectoral fin!
    const pFlap = Math.sin(ph * 4) * 3.0;
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const fx = 100 - t * 18;
      const fy = 101 + gy + t * (8 + pFlap);
      drawDisc(fx, fy, 4.2 * (1 - t * 0.45), 1, true);
      if (i % 4 === 0) putTmp(fx, fy, 2);
    }
    flushOutline(1.9, 76, 94, 108, 122);

    // 5. Crisp gleaming round trout eye!
    const ex = 120, ey = 85 + waveY(0.10);
    drawDisc(ex, ey, 4.6, 1, false);
    drawDisc(ex, ey, 3.0, 2, false);
    put(ex - 1.1, ey - 1.1, 1);

    // 6. Clear rising stream bubbles!
    const bubs = [
      [34, 0, 5.2], [58, 18, 4.2], [96, 32, 4.8], [134, 10, 3.8]
    ];
    for (const [bx, lag, br] of bubs) {
      const p = ((f + lag) % 48) / 48;
      const y = 62 - p * 44;
      const x = bx + Math.sin(p * Math.PI * 4 + lag) * 2.5;
      if (y > 14 && y < 60) drawBubble(x, y, br);
    }

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_rainbow_trout_mono;
},
function(){
const ani_cabbage_butterfly_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);

  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) buf[yi * N + xi] = c;
  }
  function putTmp(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) tmp[yi * N + xi] = c;
  }
  function flushOutline(thickness, x0, y0, x1, y1) {
    const t = Math.round(thickness), r2 = t * t + 0.4;
    const ax = Math.max(3, Math.floor(x0) - t), bx = Math.min(N - 4, Math.ceil(x1) + t);
    const ay = Math.max(3, Math.floor(y0) - t), by = Math.min(N - 4, Math.ceil(y1) + t);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 3 || yy > N - 4) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= 3 && xx <= N - 4 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn, toTmp = true) {
    const ax = Math.floor(cx - rx - 1), bx = Math.ceil(cx + rx + 1);
    const ay = Math.floor(cy - ry - 1), by = Math.ceil(cy + ry + 1);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) { if (toTmp) putTmp(x, y, c); else put(x, y, c); }
        }
      }
    }
  }
  function drawLine(x0, y0, x1, y1, w, c, toTmp = true) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = (w - 1) * 0.5, ri = Math.ceil(r);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.35) {
            if (toTmp) putTmp(cx + dx, cy + dy, c);
            else put(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }
  function drawSpark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 2); put(cx, cy + i, 2); }
    for (let i = -r + 1; i <= r - 1; i++) { put(cx + i, cy, 1); put(cx, cy + i, 1); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    // Graceful realistic flapping foreshortening + buoyant flight bob!
    const flap = 0.52 + 0.48 * Math.cos(ph * 2); // 0.04..1.0 horizontal wing span
    const liftY = (1 - flap) * -8;
    const bob = -Math.sin(ph * 2) * 5.0;
    const CX = 78, CY = 80 + bob;

    buf.fill(0);

    // 1. Graceful rounded LOWER hindwings (pure crisp white + delicate ink veins!)
    for (const side of [-1, 1]) {
      const rx = Math.max(7, 23.5 * flap);
      const ry = 22;
      const wx = CX + side * (5 + rx * 0.72);
      const wy = CY + 22 + liftY * 0.4;
      ellipse(wx, wy, rx, ry, (x, y, u, v) => {
        // Pure white luminous wings with whisper-light shadow dusting at thorax root
        let col = 1;
        if (Math.hypot(u * side + 0.7, v + 0.6) < 0.55 && bayer(x, y) < 0.16) col = 2;
        return col;
      });
      // Delicate radial hindwing veins
      for (const ang of [-0.25, 0.25, 0.75, 1.2]) {
        drawLine(
          CX + side * 6, CY + 12,
          wx + side * Math.cos(ang) * rx * 0.78, wy + Math.sin(ang) * ry * 0.78,
          1.1, 2, true
        );
      }
      // Subtle classic small spot on hindwing upper edge
      ellipse(wx + side * rx * 0.15, wy - ry * 0.52, Math.max(1.5, 3.6 * flap), 3.2, () => 2, true);
    }
    flushOutline(2.4, 18, 72, 138, 138);

    // 2. Broad graceful UPPER forewings (monshirochou iconic charcoal tips & TWO black dots!)
    for (const side of [-1, 1]) {
      const rx = Math.max(9, 28 * flap);
      const ry = 27.5;
      const wx = CX + side * (6 + rx * 0.78);
      const wy = CY - 9 + liftY;
      // Draw teardrop-rounded butterfly forewing
      for (let dy = -ry - 4; dy <= ry + 4; dy++) {
        for (let dx = -rx - 4; dx <= rx + 4; dx++) {
          const lx = (dx * side) / rx;
          const ly = dy / ry;
          // Gentle diagonal swept outer margin
          const skewX = lx - ly * 0.18;
          const d = skewX * skewX + ly * ly;
          if (d > 1.0) continue;
          const px = wx + dx, py = wy + dy;
          let col = 1;
          // Iconic charcoal halftone dusting at upper forewing outer apex!
          if (skewX > 0.36 && ly < -0.15 && (skewX - ly > 0.88)) {
            col = bayer(px, py) < 0.76 + 0.18 * (skewX - ly - 0.88) ? 2 : 1;
          } else if (skewX < -0.65 && ly > 0.25 && bayer(px, py) < 0.22) {
            col = 2; // subtle velvety wing root dust
          }
          putTmp(px, py, col);
        }
      }
      // Crisp delicate branching forewing veins
      for (const [ex, ey] of [[0.72, -0.58], [0.85, -0.12], [0.76, 0.32], [0.42, 0.65]]) {
        drawLine(CX + side * 6, CY - 4, wx + side * ex * rx, wy + ey * ry, 1.1, 2, true);
      }
      // Iconic TWO unmistakable round black spots on each forewing!
      ellipse(wx + side * rx * 0.14, wy - 5, Math.max(2.0, 5.2 * flap), 5.0, () => 2, true);
      ellipse(wx + side * rx * 0.08, wy + 13, Math.max(1.8, 4.6 * flap), 4.4, () => 2, true);
    }
    flushOutline(2.5, 10, 22, 146, 114);

    // 3. Delicate curving clubbed antennae sweeping symmetrically up!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const ax = (1 - t) * (1 - t) * (CX + side * 2) + 2 * (1 - t) * t * (CX + side * 12) + t * t * (CX + side * 22);
        const ay = (1 - t) * (1 - t) * (CY - 22) + 2 * (1 - t) * t * (CY - 40) + t * t * (CY - 52);
        drawLine(ax, ay, ax, ay + 1, 1.8, 2, true);
      }
      ellipse(CX + side * 22, CY - 52, 2.8, 2.2, () => 2, true);
    }
    flushOutline(1.2, 46, 12, 110, 72);

    // 4. Slender fuzzy dark-hatched segmented thorax & abdomen!
    ellipse(CX, CY - 19, 5.8, 5.6, (x, y, u, v) => bayer(x, y) < 0.78 + 0.15 * Math.abs(u) ? 2 : 1);
    ellipse(CX, CY - 4, 7.6, 13.5, (x, y, u, v) => {
      if (u < -0.35 && v < 0.1) return 1;
      return bayer(x, y) < 0.74 + 0.18 * Math.max(0, u) ? 2 : 1;
    });
    ellipse(CX, CY + 22, 5.4, 21, (x, y, u, v) => {
      // Fine abdomen segment rings!
      const ring = ((Math.round(y - CY) % 6) === 0);
      if (ring) return 2;
      return bayer(x, y) < 0.56 + 0.24 * Math.max(0, u) ? 2 : 1;
    });
    flushOutline(2.0, 66, CY - 28, 90, CY + 48);

    // Tiny glossy eyes on head
    put(CX - 3, CY - 21, 1); put(CX + 3, CY - 21, 1);

    // Floating spring pollen sparkles!
    const spPts = [[24, 34, 0], [132, 40, 14], [28, 120, 26], [126, 118, 36]];
    for (const [sx, sy, lag] of spPts) {
      const p = ((f + lag) % 48) / 48;
      const r = Math.round(4.5 * Math.sin(p * Math.PI));
      if (r >= 2) drawSpark(sx, sy - p * 8, r);
    }

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_cabbage_butterfly_mono;
},
function(){
const ani_sawtooth_stag_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);

  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) buf[yi * N + xi] = c;
  }
  function putTmp(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) tmp[yi * N + xi] = c;
  }
  function flushOutline(thickness, x0, y0, x1, y1) {
    const t = Math.round(thickness), r2 = t * t + 0.4;
    const ax = Math.max(3, Math.floor(x0) - t), bx = Math.min(N - 4, Math.ceil(x1) + t);
    const ay = Math.max(3, Math.floor(y0) - t), by = Math.min(N - 4, Math.ceil(y1) + t);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 3 || yy > N - 4) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= 3 && xx <= N - 4 && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function drawCapsule(x0, y0, x1, y1, r0, r1, fn) {
    const ax = Math.floor(Math.min(x0, x1) - Math.max(r0, r1) - 1);
    const bx = Math.ceil(Math.max(x0, x1) + Math.max(r0, r1) + 1);
    const ay = Math.floor(Math.min(y0, y1) - Math.max(r0, r1) - 1);
    const by = Math.ceil(Math.max(y0, y1) + Math.max(r0, r1) + 1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const r = r0 + (r1 - r0) * t;
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        if (ex * ex + ey * ey <= r * r) {
          const c = fn(x, y, t, ey / (r || 1));
          if (c) putTmp(x, y, c);
        }
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn, toTmp = true) {
    const ax = Math.floor(cx - rx - 1), bx = Math.ceil(cx + rx + 1);
    const ay = Math.floor(cy - ry - 1), by = Math.ceil(cy + ry + 1);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v);
          if (c) { if (toTmp) putTmp(x, y, c); else put(x, y, c); }
        }
      }
    }
  }
  function drawLine(x0, y0, x1, y1, w, c, toTmp = true) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = (w - 1) * 0.5, ri = Math.ceil(r);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.35) {
            if (toTmp) putTmp(cx + dx, cy + dy, c);
            else put(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    // Dramatic snapping open/closed movement of the buffalo-horn mandibles!
    const clampAng = (0.5 - 0.5 * Math.cos(ph * 2)) * 0.24;
    const legShift = Math.sin(ph * 2) * 1.5;
    const CX = 78;

    buf.fill(0);

    // 1. Six sturdy spiked jointed legs symmetrically gripping outward!
    for (const side of [-1, 1]) {
      // Front legs (reaching up-outward)
      drawCapsule(CX + side * 20, 74, CX + side * 44, 62 - legShift, 4.4, 3.2, (x, y, t, v) => v < -0.25 ? 1 : 2);
      drawCapsule(CX + side * 44, 62 - legShift, CX + side * 52, 48 - legShift, 3.0, 1.8, () => 2);
      // Middle legs
      drawCapsule(CX + side * 22, 92, CX + side * 46, 94 + legShift * 0.5, 4.2, 3.0, (x, y, t, v) => v < -0.25 ? 1 : 2);
      drawCapsule(CX + side * 46, 94 + legShift * 0.5, CX + side * 54, 108, 2.8, 1.6, () => 2);
      // Rear legs (bracing downward)
      drawCapsule(CX + side * 20, 108, CX + side * 42, 122 - legShift * 0.5, 4.4, 3.2, (x, y, t, v) => v < -0.25 ? 1 : 2);
      drawCapsule(CX + side * 42, 122 - legShift * 0.5, CX + side * 48, 137, 2.8, 1.6, () => 2);
      // Subtle tibia spurs
      drawLine(CX + side * 46, 56 - legShift, CX + side * 50, 58 - legShift, 1.3, 2, true);
      drawLine(CX + side * 49, 100, CX + side * 53, 98, 1.3, 2, true);
    }
    flushOutline(2.0, 18, 42, 138, 144);

    // 2. Delicate elbowed antennae flanking head!
    for (const side of [-1, 1]) {
      const sw = Math.sin(ph * 2 + side) * 2;
      drawLine(CX + side * 14, 60, CX + side * 29, 54 + sw * 0.4, 1.9, 2, true);
      drawLine(CX + side * 29, 54 + sw * 0.4, CX + side * 37, 45 + sw, 1.8, 2, true);
      ellipse(CX + side * 38, 44 + sw, 2.6, 2.0, () => 2, true);
    }
    flushOutline(1.2, 30, 36, 126, 68);

    // 3. Magnificent curved buffalo-horn sawtooth mandibles!
    for (const side of [-1, 1]) {
      const px0 = CX + side * 14, py0 = 56;
      const ca = Math.cos(clampAng * side), sa = Math.sin(clampAng * side);
      for (let i = 0; i <= 44; i++) {
        const t = i / 44;
        // Iconic double-swept S-arc of Japanese Nokogiri-kuwagata!
        const lx = side * (Math.sin(t * Math.PI * 1.12) * 24 - Math.pow(t, 2.6) * 8);
        const ly = -t * 42 + Math.pow(t, 3.0) * 5;
        const wx = px0 + lx * ca - ly * sa;
        const wy = py0 + lx * sa + ly * ca;
        const rad = 5.4 * (1 - t * 0.68);
        ellipse(wx, wy, rad, rad, (x, y, u, v) => {
          // Razor-sharp gleaming specular highlight line along outer mandible ridge!
          if (u * side > 0.25 && v < 0.25) return 1;
          return bayer(x, y) < 0.72 + 0.18 * (u * side < 0 ? 1 : 0) ? 2 : 1;
        });
        // Iconic inner saw-tooth serration teeth lining the curved mandible!
        if (i === 7 || i === 13 || i === 19 || i === 25 || i === 31 || i === 36) {
          const toothLen = i === 19 ? 6.8 : i === 13 || i === 25 ? 4.8 : 3.6;
          const tx = wx - side * toothLen;
          const ty = wy + (i === 19 ? 2.2 : 0.8);
          drawCapsule(wx, wy, tx, ty, 2.2, 0.9, () => 2);
        }
      }
    }
    flushOutline(2.2, 24, 12, 132, 68);

    // 4. Glossy lacquered armored head plate & compound eyes!
    ellipse(CX, 61, 18.5, 11.5, (x, y, u, v) => {
      if (v < -0.4 && Math.abs(u) < 0.5) return 1;
      return bayer(x, y) < 0.68 + 0.22 * Math.max(0, v) ? 2 : 1;
    });
    flushOutline(2.4, 54, 46, 102, 76);

    // 5. Broad muscular armored pronotum (thorax shield)!
    ellipse(CX, 79, 25, 13.5, (x, y, u, v) => {
      // Polished mahogany carapace highlight dome on left-upper shoulder!
      if (u > -0.65 && u < -0.1 && v > -0.6 && v < 0.2 && Math.hypot(u + 0.35, v + 0.2) < 0.35) return 1;
      const shade = 0.64 + 0.26 * Math.max(0, u + 0.1) + 0.14 * Math.max(0, v);
      return bayer(x, y) < shade ? 2 : 1;
    });
    flushOutline(2.6, 48, 62, 108, 97);

    // 6. Sleek sculpted paired elytra (wing covers) with gleaming specular streaks!
    ellipse(CX, 112, 22, 27, (x, y, u, v) => {
      // Crisp central dividing suture seam!
      if (Math.abs(u) < 0.055) return 2;
      // Razor-sharp gleaming lacquered white specular streaks on BOTH elytra!
      const sheenL = (u > -0.62 && u < -0.34 && v > -0.58 && v < 0.42 && Math.abs(u + 0.48 - v * 0.12) < 0.13);
      const sheenR = (u > 0.20 && u < 0.36 && v > -0.45 && v < 0.15 && Math.abs(u - 0.28 + v * 0.1) < 0.08);
      if (sheenL || sheenR) return 1;
      // Rich dark lacquered mahogany woodcut shading gradient
      let shade = 0.56 + 0.30 * Math.max(0, u + 0.18) + 0.22 * Math.max(0, v - 0.25);
      if (Math.abs(u) > 0.78) shade = 0.90;
      return bayer(x, y) < shade ? 2 : 1;
    });
    // Tiny specular highlight triangular scutellum shield between elytra shoulders
    drawLine(CX - 3, 91, CX + 3, 91, 1.5, 2, true);
    drawLine(CX, 91, CX, 97, 1.3, 1, true);
    flushOutline(2.6, 51, 82, 105, 143);

    // Animated fierce glint running down left elytron!
    if (f >= 12 && f <= 24) {
      const p = (f - 12) / 12;
      const gy = Math.round(94 + p * 30);
      const gx = Math.round(CX - 11 + p * 2);
      put(gx, gy, 1); put(gx + 1, gy, 1); put(gx, gy + 1, 1);
    }

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_sawtooth_stag_mono;
}
]);
