window.pixelBatch("9121-mono",[
function(){
const drink_mixed_juice_mono = (() => {
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N); // 0=clear 1=white 2=black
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
    const t = Math.round(thickness);
    const r2 = t * t + 0.4;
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
  function drawLine(x0, y0, x1, y1, w, c, toTmp) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = (w - 1) * 0.5;
    const ri = Math.ceil(r);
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
  function drawDisc(cx, cy, r, c, toTmp) {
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
  function drawSpark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 2); put(cx + i, cy + 1, 2);
      put(cx - 1, cy + i, 2); put(cx + 1, cy + i, 2);
    }
    put(cx - r - 2, cy, 2); put(cx + r + 2, cy, 2);
    put(cx, cy - r - 2, 2); put(cx, cy + r + 2, 2);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 1); put(cx, cy + i, 1); }
    if (r >= 4) {
      put(cx - 1, cy - 1, 1); put(cx + 1, cy - 1, 1);
      put(cx - 1, cy + 1, 1); put(cx + 1, cy + 1, 1);
    }
  }

  // Retro tulip glass half-width profile
  function bowlHalfW(y) {
    if (y < 32 || y > 106) return 0;
    const t = (y - 32) / 74;
    if (t < 0.22) return 32 - 3 * Math.sin(t / 0.22 * Math.PI * 0.5);
    if (t < 0.65) {
      const u = (t - 0.22) / 0.43;
      return 29 + 7.5 * Math.sin(u * Math.PI);
    }
    const u = (t - 0.65) / 0.35;
    return 29 * Math.cos(u * Math.PI * 0.47) + 4;
  }

  function buildBase() {
    buf.fill(0);
    const CX = 76;

    // 1. Pedestal base
    for (let y = 114; y <= 141; y++) {
      for (let x = 40; x <= 112; x++) {
        const u = (x - CX) / 33;
        const v = (y - 129) / 10.5;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const lum = clamp(0.9 - 0.45 * u - 0.35 * v, 0, 1);
          let col = 1;
          if (y > 134 && bayer(x, y) > lum * 0.85) col = 2;
          else if (u > 0.25 && bayer(x, y) > 0.35 + (1 - u) * 0.6) col = 2;
          // Crisp dark under-lip of pedestal
          if (d > 0.78 && v > 0.2) col = 2;
          putTmp(x, y, col);
        }
      }
    }
    // Upper flared collar meeting stem
    for (let y = 116; y <= 127; y++) {
      const t = (y - 116) / 11;
      const hw = 7 + t * t * 14;
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        const u = (x - CX) / hw;
        const shade = u > 0.2 ? 0.28 : u < -0.45 ? 0.96 : 0.78;
        putTmp(x, y, bayer(x, y) < shade ? 1 : 2);
      }
    }
    // White specular arc across pedestal left shoulder
    for (let a = 3.35; a <= 4.35; a += 0.03) {
      drawLine(CX + Math.cos(a) * 28, 129 + Math.sin(a) * 7, CX + Math.cos(a) * 25, 129 + Math.sin(a) * 6, 1.5, 1, true);
    }
    // Crisp dark elliptical ring on pedestal
    for (let a = 0.25; a <= Math.PI - 0.25; a += 0.03) {
      putTmp(CX + Math.cos(a) * 26, 129 + Math.sin(a) * 6.5, 2);
    }
    flushOutline(2.5, 38, 112, 114, 143);

    // 2. Curved glass stem with collar bulb
    for (let y = 96; y <= 121; y++) {
      const t = (y - 96) / 25;
      const bulb = 3.2 * Math.exp(-Math.pow((t - 0.42) / 0.22, 2));
      const hw = 6.2 + bulb + 2.2 * Math.pow(Math.abs(t - 0.5) * 2, 2);
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        const u = (x - CX) / hw;
        let col = 1;
        if (u > 0.28) col = bayer(x, y) < 0.72 ? 2 : 1;
        else if (u > 0.05 && Math.abs(t - 0.42) > 0.16) col = bayer(x, y) < 0.35 ? 2 : 1;
        else if (u < -0.7) col = 2;
        putTmp(x, y, col);
      }
    }
    // Crisp neck shadow line
    drawLine(CX - 7, 106, CX + 7, 106, 1, 2, true);
    flushOutline(2.5, 60, 94, 92, 123);

    // 3. Back straw tucked behind orange
    for (let i = 0; i <= 34; i++) {
      const t = i / 34;
      const sx = 94 + t * 14, sy = 40 - t * 23;
      const col = (Math.floor(i / 4) % 2 === 0) ? 2 : 1;
      drawLine(sx - 2.6, sy - 1.4, sx + 2.6, sy + 1.4, 2.2, col, true);
    }
    flushOutline(2, 86, 12, 114, 46);

    // 4. Orange half-slice perched on right rim (drawn fuller so citrus wedges pop clearly!)
    const OX = 107, OY = 38, OR = 20;
    for (let dy = -OR; dy <= OR; dy++) {
      for (let dx = -OR; dx <= OR; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > OR) continue;
        // Slice tilted clearly outward on upper-right rim
        const rx = dx * 0.80 - dy * 0.60;
        const ry = dx * 0.60 + dy * 0.80;
        if (rx < -11) continue;
        const px = OX + dx, py = OY + dy;
        if (d > OR - 3.3) {
          const stip = hash(px >> 1, py >> 1) > 0.45;
          putTmp(px, py, (bayer(px, py) < (d > OR - 1.6 ? 0.84 : 0.54) || (stip && d > OR - 2.4)) ? 2 : 1);
        } else if (d > OR - 5.6) {
          putTmp(px, py, 1);
        } else {
          const ang = Math.atan2(ry, rx);
          const seg = Math.abs(Math.sin(ang * 4));
          if (seg < 0.16 || d < 2.8) {
            putTmp(px, py, 1);
          } else {
            const pulpShade = 0.24 + 0.18 * (d / OR);
            putTmp(px, py, bayer(px, py) < pulpShade ? 2 : 1);
          }
        }
      }
    }
    flushOutline(2.5, OX - OR - 2, OY - OR - 2, OX + OR + 2, OY + OR + 2);

    // 5. Tulip glass bowl (empty glass rim + rich creamy mixed juice inside)
    for (let y = 32; y <= 104; y++) {
      const hw = bowlHalfW(y);
      if (hw <= 0) continue;
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        const u = (x - CX) / hw;
        let col = 1;
        // Back wall glass rim band above liquid meniscus
        if (y < 43) {
          const innerRim = Math.pow(u, 2) * 5;
          if (y < 38 + innerRim) {
            col = bayer(x, y) < 0.12 + 0.22 * Math.max(0, u) ? 2 : 1;
          } else {
            // Creamy top foam meniscus
            col = (y === Math.round(38 + innerRim) && Math.abs(u) < 0.9) ? 2 : 1;
          }
        } else {
          // Thick outer glass wall refractive rim
          const wall = Math.abs(u) > 0.87;
          if (wall) {
            if (u > 0.87) col = bayer(x, y) < (u > 0.93 ? 0.78 : 0.38) ? 2 : 1;
            else col = u < -0.94 ? 1 : 2;
          } else {
            // Creamy mixed juice body: airy upper-left cream fading smoothly to soft halftone lower-right
            const v = (y - 43) / 60;
            let dark = 0.04 + 0.28 * v * v + 0.20 * Math.max(0, u + 0.15);
            // Deeper rounded bowl bottom refraction
            if (v > 0.80) dark += (v - 0.80) * 2.2;
            // Subtle horizontal liquid swirl band
            const swirl = Math.sin(u * 4.5 + v * 7.5);
            if (swirl > 0.65 && v < 0.75) dark -= 0.09;
            // Crisp diagonal specular glass highlight band on left side
            if (u > -0.78 && u < -0.50 && y > 48 && y < 93) {
              col = 1;
              putTmp(x, y, col);
              continue;
            }
            if (u > 0.60 && u < 0.72 && y > 54 && y < 86) {
              col = 1;
              putTmp(x, y, col);
              continue;
            }
            // Tiny stippled fruit puree flecks inside mixed juice
            if (hash(x >> 1, y >> 1) > 0.96 && v > 0.1 && v < 0.85) col = 2;
            else col = bayer(x, y) < dark ? 2 : 1;
          }
        }
        putTmp(x, y, col);
      }
    }
    // Crisp dark ellipse lip for glass rim
    for (let a = 0; a <= Math.PI * 2; a += 0.02) {
      const rx = CX + Math.cos(a) * 32;
      const ry = 36 + Math.sin(a) * 7.5;
      if (ry > 34) putTmp(rx, ry, 2);
    }
    // Thick white foam collar curve
    for (let x = CX - 27; x <= CX + 27; x++) {
      const u = (x - CX) / 27;
      const y = 41 + Math.round(5.5 * (1 - u * u));
      putTmp(x, y - 1, 1); putTmp(x, y, 1); putTmp(x, y + 1, 1);
      if (hash(x, y) > 0.6) putTmp(x, y + 2, 2);
    }
    flushOutline(2.6, 36, 29, 118, 108);

    // 6. Glossy cherry + curved stem on left rim
    // Stem curving gracefully up-right
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const bx = (1 - t) * (1 - t) * 48 + 2 * (1 - t) * t * 49 + t * t * 66;
      const by = (1 - t) * (1 - t) * 36 + 2 * (1 - t) * t * 18 + t * t * 17;
      drawLine(bx, by, bx + 1, by, 2.2, 2, true);
    }
    // Little cherry leaf accent on stem tip
    drawDisc(66, 17, 2.4, 2, true);
    // Cherry body (high-contrast glossy dark sphere!)
    const CHX = 48, CHY = 42, CHR = 13.5;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        // Subtle heart-dimple top of cherry
        const nx = dx / CHR, ny = dy / CHR;
        const dimple = Math.exp(-nx * nx * 8) * (ny < 0 ? 0.14 : 0);
        if (nx * nx + Math.pow(ny + dimple, 2) > 1.0) continue;
        const u = nx, v = ny;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const light = clamp(-0.55 * u - 0.55 * v + 0.62 * z, 0, 1);
        let col = 2;
        // High-contrast ink-black cherry with crisp white reflection crescent
        if (light > 0.80) col = 1;
        else if (light > 0.58 && bayer(CHX + dx, CHY + dy) < (light - 0.55) * 1.4) col = 1;
        // Secondary warm rim bounce on lower-right
        if (u > 0.35 && v > 0.25 && Math.hypot(u, v) > 0.72 && Math.hypot(u, v) < 0.88 && ((dx + dy) & 1) === 0) col = 1;
        putTmp(CHX + dx, CHY + dy, col);
      }
    }
    // Crisp dark stem dimple crease
    drawLine(CHX - 3, CHY - 10, CHX + 3, CHY - 9, 1.5, 2, true);
    flushOutline(2.4, 32, 13, 72, 60);

    // 7. Crisp condensation drops on outer glass bowl
    const drops = [[47, 74, 2.2], [96, 68, 2.0], [100, 82, 1.8]];
    for (const [dx, dy, dr] of drops) {
      drawDisc(dx, dy, dr + 1.1, 2, false);
      drawDisc(dx, dy, dr, 1, false);
      put(dx + 0.8, dy + 0.8, 2);
    }
  }

  buildBase();
  const baseSnap = new Uint8Array(buf);

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    buf.set(baseSnap);

    // Animated creamy juice ripple along meniscus
    const CX = 76;
    for (let x = CX - 25; x <= CX + 25; x++) {
      const u = (x - CX) / 25;
      const wave = Math.sin(u * 4.5 + ph * 2) * 1.4 * (1 - u * u * 0.7);
      const y = 41 + Math.round(5.5 * (1 - u * u) + wave);
      put(x, y - 1, 1); put(x, y, 1);
      if (((x + f) & 3) === 0) put(x, y + 1, 2);
    }

    // Gentle rising micro-bubbles inside the juice
    const bubs = [
      [62, 0, 0.35, 1.8],
      [78, 16, 0.55, 2.1],
      [88, 30, 0.4, 1.6],
      [55, 38, 0.6, 1.5]
    ];
    for (const [bx, lag, spd, br] of bubs) {
      const p = ((f + lag) % 48) / 48;
      const y = 92 - p * 44;
      const x = bx + Math.sin(p * Math.PI * 4 + lag) * 2.5;
      if (y > 49 && y < 92) {
        drawDisc(x, y, br + 0.9, 2, false);
        drawDisc(x, y, br, 1, false);
      }
    }

    // Animated diagonal shine sweep across glass bowl
    const shPos = -18 + (f % 48) * 1.9;
    for (let y = 52; y <= 88; y++) {
      const x = Math.round(CX - 18 + shPos - (y - 52) * 0.35);
      if (x > 52 && x < 98) {
        put(x, y, 1);
        put(x + 1, y, 1);
      }
    }

    // Twinkling cherry & citrus highlights
    const s1 = Math.round(6.5 * pulse(f, 2, 7, 11, 18));
    if (s1 >= 2) drawSpark(43, 36, s1);
    const s2 = Math.round(5.5 * pulse(f, 20, 25, 29, 36));
    if (s2 >= 2) drawSpark(112, 34, s2);
    const s3 = Math.round(5.0 * pulse(f, 34, 38, 41, 47));
    if (s3 >= 2) drawSpark(57, 68, s3);

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_mixed_juice_mono;
},
function(){
const drink_melon_juice_mono = (() => {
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
  function drawLine(x0, y0, x1, y1, w, c, toTmp) {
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
  function drawDisc(cx, cy, r, c, toTmp) {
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
  function drawSpark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 2); put(cx + i, cy + 1, 2);
      put(cx - 1, cy + i, 2); put(cx + 1, cy + i, 2);
    }
    put(cx - r - 2, cy, 2); put(cx + r + 2, cy, 2);
    put(cx, cy - r - 2, 2); put(cx, cy + r - 2, 2);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 1); put(cx, cy + i, 1); }
    if (r >= 4) {
      put(cx - 1, cy - 1, 1); put(cx + 1, cy - 1, 1);
      put(cx - 1, cy + 1, 1); put(cx + 1, cy + 1, 1);
    }
  }

  function drawIceCube(cx, cy, sz, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -sz; dy <= sz; dy++) {
      for (let dx = -sz; dx <= sz; dx++) {
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const ax = Math.abs(lx), ay = Math.abs(ly);
        if (ax > sz * 0.78 || ay > sz * 0.78) continue;
        // Rounded bevel corner
        if (ax + ay > sz * 1.38) continue;
        let col = 1;
        // Top-left glistening white facet, bottom-right translucent hatch shadow
        if (lx + ly > sz * 0.35) {
          col = bayer(cx + dx, cy + dy) < 0.42 ? 2 : 1;
        } else if (lx < -sz * 0.4 || ly < -sz * 0.4) {
          col = 1;
        } else {
          col = bayer(cx + dx, cy + dy) < 0.14 ? 2 : 1;
        }
        // Inner refractive bevel highlight line
        if (Math.abs(lx - ly * 0.25 + sz * 0.18) < 1.1 && Math.abs(ly) < sz * 0.55) col = 1;
        putTmp(cx + dx, cy + dy, col);
      }
    }
    flushOutline(2, cx - sz - 2, cy - sz - 2, cx + sz + 2, cy + sz + 2);
  }

  const CX = 70;
  function glassHalfW(y) {
    const t = clamp((y - 36) / 100, 0, 1);
    return 33 - 7 * t;
  }

  function buildGlassBase() {
    buf.fill(0);
    // Tall tapered soda glass filled with vibrant mid-dark emerald melon juice
    for (let y = 36; y <= 137; y++) {
      const hw = glassHalfW(y);
      const t = (y - 36) / 101;
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        const u = (x - CX) / hw;
        let col = 1;
        const rimDrop = (1 - u * u) * 5;
        if (y < 43 + rimDrop * 0.45) {
          // Rim mouth opening & meniscus white band
          col = y < 39 ? (bayer(x, y) < 0.2 ? 2 : 1) : 1;
        } else if (y > 123) {
          // Heavy clear thick glass bottom base
          const v = (y - 123) / 14;
          if (y === 124 && Math.abs(u) < 0.85) col = 2;
          else if (u > 0.35 || v > 0.68) col = bayer(x, y) < 0.45 + 0.35 * v ? 2 : 1;
          else if (u < -0.58 && u > -0.82 && v < 0.72) col = 1;
          else col = bayer(x, y) < 0.14 ? 2 : 1;
        } else if (Math.abs(u) > 0.87) {
          // Side glass refractive walls
          if (u < -0.87) col = u < -0.94 ? 2 : 1;
          else col = bayer(x, y) < 0.68 ? 2 : 1;
        } else {
          // Rich mid-dark melon juice (clearly richer/darker than mixed juice!)
          let dark = 0.34 + 0.28 * t + 0.22 * Math.max(0, u);
          // Classic diagonal woodcut line texture mixed with Bayer halftone
          const diag = (((x + y) % 5) === 0);
          if (u > -0.78 && u < -0.58 && y > 49 && y < 118) {
            col = 1; // crisp vertical glass shine reflection
          } else if (u > 0.56 && u < 0.66 && y > 54 && y < 114) {
            col = 1;
          } else {
            col = (bayer(x, y) < dark || (diag && t > 0.5 && u > 0.1)) ? 2 : 1;
          }
          // Subtle fizzy light specks in emerald body
          if (hash(x >> 1, y >> 1) > 0.94 && u > -0.5 && u < 0.55) col = 1;
        }
        putTmp(x, y, col);
      }
    }
    // Crisp dark ellipse lip line
    for (let x = CX - 32; x <= CX + 32; x++) {
      const u = (x - CX) / 32;
      putTmp(x, 38 + Math.round(4.2 * (1 - u * u)), 2);
      putTmp(x, 45 + Math.round(3.6 * (1 - u * u)), 2);
    }
    // Crisp meniscus highlight
    for (let x = CX - 29; x <= CX + 29; x++) {
      const u = (x - CX) / 29;
      putTmp(x, 46 + Math.round(3.6 * (1 - u * u)), 1);
    }
    flushOutline(2.6, 33, 33, 108, 141);
  }

  function drawStraw(sway) {
    // Dark bent straw rising up-left
    const pts = [
      [CX - 8, 46],
      [CX - 11 + sway * 0.4, 28],
      [CX - 14 + sway * 0.7, 22],
      [CX - 25 + sway, 19]
    ];
    for (let s = 0; s < pts.length - 1; s++) {
      const [ax, ay] = pts[s], [bx, by] = pts[s + 1];
      drawLine(ax, ay, bx, by, 7.2, 2, true);
      // Crisp specular highlight stripe down straw center
      drawLine(ax - 1.2, ay - 0.8, bx - 1.2, by - 0.8, 1.8, 1, true);
    }
    // Accordion bend ridges near elbow
    for (let k = -2; k <= 2; k += 2) {
      drawLine(CX - 15 + sway * 0.65, 23 + k, CX - 9 + sway * 0.65, 25 + k, 1.1, 1, true);
    }
    flushOutline(1.8, 35, 12, 72, 52);
  }

  function drawMelonWedge() {
    // Classic crisp crescent wedge of netted Japanese melon hooked on upper-right rim!
    const mx = 99, my = 49;
    for (let dy = -26; dy <= 34; dy++) {
      for (let dx = -16; dx <= 36; dx++) {
        // Rotate crescent so curved netted rind wraps cleanly down-right
        const rx = dx * 0.72 + dy * 0.69;
        const ry = -dx * 0.69 + dy * 0.72;
        const rOut = Math.hypot(rx, ry);
        // True melon crescent: outer arc minus slightly concave upper-left flesh cut!
        if (rOut > 30) continue;
        if (rx < 1.5 - Math.pow(ry / 30, 2) * 3.0) continue;
        const px = mx + dx, py = my + dy;
        if (rOut > 24.0) {
          // Bold netted melon rind cross-hatch!
          const netA = (Math.abs((px + py) % 5) === 0);
          const netB = (Math.abs((px - py + 200) % 5) === 0);
          putTmp(px, py, (netA || netB) ? 1 : 2);
        } else if (rOut > 20.4) {
          // Crisp pale inner rind collar
          putTmp(px, py, bayer(px, py) < 0.14 ? 2 : 1);
        } else {
          // Juicy radiant melon flesh radiating smoothly outward
          const t = clamp(rOut / 20.4, 0, 1);
          const dark = 0.08 + 0.28 * (1 - t);
          let col = bayer(px, py) < dark ? 2 : 1;
          if (Math.abs(Math.sin(Math.atan2(ry, rx) * 8)) < 0.08 && rOut > 5 && rOut < 19) col = 1;
          putTmp(px, py, col);
        }
      }
    }
    flushOutline(2.5, 80, 20, 140, 88);
  }

  function drawDrops(f) {
    const baseDrops = [[40, 82, 2.3], [36, 98, 1.9], [99, 88, 2.4], [102, 108, 1.8]];
    for (let i = 0; i < baseDrops.length; i++) {
      const [bx, by, r] = baseDrops[i];
      const slide = (i === 2) ? ((f * 0.35) % 16) : 0;
      const y = by + slide;
      drawDisc(bx, y, r + 1.2, 2, false);
      drawDisc(bx, y, r, 1, false);
      put(bx + 0.7, y + 0.7, 2);
    }
  }

  buildGlassBase();
  const baseSnap = new Uint8Array(buf);

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob1 = Math.sin(ph) * 2.4;
    const bob2 = Math.sin(ph + 1.9) * 2.2;
    const sway = Math.sin(ph) * 2.6;

    buf.fill(0);
    // Draw straw behind glass rim
    drawStraw(sway);
    // Overlay glass base where non-empty
    for (let i = 0; i < N * N; i++) if (baseSnap[i]) buf[i] = baseSnap[i];

    // Bobbing faceted ice cubes inside melon juice
    drawIceCube(57, 64 + bob1, 10.5, -0.22 + Math.sin(ph) * 0.08);
    drawIceCube(80, 59 + bob2, 10.0, 0.28 + Math.cos(ph) * 0.09);
    drawIceCube(67, 81 + bob1 * 0.7, 9.5, 0.14 - Math.sin(ph) * 0.06);

    // Rising fizz bubbles
    for (let k = 0; k < 5; k++) {
      const p = ((f + k * 9.6) % 48) / 48;
      const y = 118 - p * 64;
      const x = 52 + ((k * 13) % 34) + Math.sin(p * Math.PI * 4 + k) * 2.2;
      drawDisc(x, y, 2.1, 2, false);
      drawDisc(x, y, 1.1, 1, false);
    }

    // Lush netted melon wedge in front of right rim
    drawMelonWedge();

    // Sliding chilled condensation droplets
    drawDrops(f);

    // Crisp glints on ice and melon wedge
    const s1 = Math.round(6.5 * pulse(f, 0, 5, 9, 16));
    if (s1 >= 2) drawSpark(53, 60 + bob1, s1);
    const s2 = Math.round(6.0 * pulse(f, 18, 23, 27, 34));
    if (s2 >= 2) drawSpark(112, 46, s2);
    const s3 = Math.round(5.0 * pulse(f, 31, 35, 39, 46));
    if (s3 >= 2) drawSpark(48, 106, s3);

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_melon_juice_mono;
},
function(){
const drink_kiwi_smoothie_mono = (() => {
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
  function drawLine(x0, y0, x1, y1, w, c, toTmp) {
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
  function drawDisc(cx, cy, r, c, toTmp) {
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
  function drawSpark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 2); put(cx + i, cy + 1, 2);
      put(cx - 1, cy + i, 2); put(cx + 1, cy + i, 2);
    }
    put(cx - r - 2, cy, 2); put(cx + r + 2, cy, 2);
    put(cx, cy - r - 2, 2); put(cx, cy + r + 2, 2);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 1); put(cx, cy + i, 1); }
    if (r >= 4) {
      put(cx - 1, cy - 1, 1); put(cx + 1, cy - 1, 1);
      put(cx - 1, cy + 1, 1); put(cx + 1, cy + 1, 1);
    }
  }

  const CX = 78;
  function cafeHalfW(y) {
    if (y < 44 || y > 139) return 0;
    const t = (y - 44) / 95;
    if (t < 0.14) return 32 + 5 * Math.sin(t / 0.14 * Math.PI * 0.5);
    if (t < 0.72) return 37 + 4.5 * Math.sin((t - 0.14) / 0.58 * Math.PI);
    return 37 - 8.5 * Math.pow((t - 0.72) / 0.28, 1.3);
  }

  function buildCupBase() {
    buf.fill(0);
    // Rounded thick cafe glass packed with velvety kiwi smoothie + black seeds
    for (let y = 44; y <= 139; y++) {
      const hw = cafeHalfW(y);
      const t = (y - 44) / 95;
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        const u = (x - CX) / hw;
        let col = 1;
        if (y < 51) {
          // Rim dome of thick blended smoothie
          const dome = Math.sin(clamp((u + 1) * 0.5, 0, 1) * Math.PI);
          if (y < 48 - dome * 2.5) continue;
          col = bayer(x, y) < 0.18 + 0.14 * Math.max(0, u) ? 2 : 1;
        } else if (y > 125) {
          // Clear heavy glass rounded bottom
          const v = (y - 125) / 14;
          if (y === 126 && Math.abs(u) < 0.85) col = 2;
          else if (u > 0.35 || v > 0.65) col = bayer(x, y) < 0.42 + 0.38 * v ? 2 : 1;
          else if (u < -0.45 && u > -0.78 && v < 0.68) col = 1;
          else col = bayer(x, y) < 0.15 ? 2 : 1;
        } else if (Math.abs(u) > 0.89) {
          col = u < -0.89 ? 1 : (bayer(x, y) < 0.72 ? 2 : 1);
        } else {
          // Velvety kiwi smoothie tone with delicate stippled pulp grain
          let dark = 0.28 + 0.24 * t + 0.22 * Math.max(0, u);
          const grit = hash(x >> 1, y >> 1);
          if (grit > 0.86) dark += 0.12;
          else if (grit < 0.12) dark -= 0.12;
          if (u > -0.78 && u < -0.57 && y > 58 && y < 118) col = 1;
          else if (u > 0.56 && u < 0.68 && y > 62 && y < 115) col = 1;
          else col = bayer(x, y) < dark ? 2 : 1;
        }
        putTmp(x, y, col);
      }
    }
    // Signature dark kiwi teardrop seeds suspended in smoothie!
    const seeds = [
      [60, 74, 0.3], [73, 66, -0.2], [92, 68, 0.5], [104, 80, -0.4],
      [56, 94, 0.1], [76, 86, 0.4], [96, 96, -0.3], [67, 108, -0.2],
      [88, 112, 0.25], [101, 108, -0.5]
    ];
    for (const [sx, sy, ang] of seeds) {
      drawLine(sx - Math.cos(ang) * 2.1, sy - Math.sin(ang) * 2.1, sx + Math.cos(ang) * 2.1, sy + Math.sin(ang) * 2.1, 2.4, 2, true);
      putTmp(sx - 0.5, sy - 0.5, 1);
    }
    // Crisp dark rim arc
    for (let x = CX - 34; x <= CX + 34; x++) {
      const u = (x - CX) / 34;
      putTmp(x, 51 + Math.round(4.0 * (1 - u * u)), 2);
      putTmp(x, 52 + Math.round(4.0 * (1 - u * u)), 1);
    }
    flushOutline(2.6, 36, 40, 122, 143);

    // Big iconic sliced kiwi disc pressed onto upper-left side!
    const KX = 47, KY = 52, KR = 22;
    for (let dy = -KR; dy <= KR; dy++) {
      for (let dx = -KR; dx <= KR; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > KR) continue;
        const px = KX + dx, py = KY + dy;
        const ang = Math.atan2(dy, dx);
        if (d > KR - 2.6) {
          // Fuzzy dark kiwi skin stipple
          putTmp(px, py, (hash(px, py) > 0.22) ? 2 : 1);
        } else if (d < 6.4) {
          // Clean pure-white creamy kiwi core
          putTmp(px, py, 1);
        } else {
          // Radiating fiber spokes from core
          const spoke = Math.abs(Math.sin(ang * 12));
          if (d < 14.5 && spoke < 0.22) {
            putTmp(px, py, 1);
          } else {
            const tone = 0.24 + 0.16 * (d / KR);
            putTmp(px, py, bayer(px, py) < tone ? 2 : 1);
          }
        }
      }
    }
    // Ring of crisp black kiwi seeds around white core!
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI * 2 / 12 + 0.14;
      const sx = KX + Math.cos(a) * 10.6;
      const sy = KY + Math.sin(a) * 10.6;
      drawLine(sx - Math.cos(a) * 1.8, sy - Math.sin(a) * 1.8, sx + Math.cos(a) * 1.8, sy + Math.sin(a) * 1.8, 2.3, 2, true);
    }
    flushOutline(2.4, KX - KR - 2, KY - KR - 2, KX + KR + 2, KY + KR + 2);
  }

  function drawStripedStraw(sway) {
    const bx = 92, by = 52;
    const tx = 114 + sway, ty = 17;
    const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const cx = bx + dx * t, cy = by + dy * t;
      const isDark = (Math.floor(i / 6) % 2) === 0;
      drawLine(cx - nx * 4.0, cy - ny * 4.0, cx + nx * 4.0, cy + ny * 4.0, 2.1, isDark ? 2 : 1, true);
    }
    flushOutline(2.0, 84, 12, 126, 56);
  }

  buildCupBase();
  const baseSnap = new Uint8Array(buf);

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 2.8;

    buf.fill(0);
    drawStripedStraw(sway);
    for (let i = 0; i < N * N; i++) if (baseSnap[i]) buf[i] = baseSnap[i];

    // Cold shimmering water droplets sliding softly on cafe glass
    const drops = [[113, 76, 2.2], [116, 98, 2.0], [45, 92, 2.3], [52, 114, 1.8]];
    for (let i = 0; i < drops.length; i++) {
      const [dx, dy, dr] = drops[i];
      const slide = i === 0 ? ((f * 0.25) % 12) : 0;
      drawDisc(dx, dy + slide, dr + 1.1, 2, false);
      drawDisc(dx, dy + slide, dr, 1, false);
      put(dx + 0.7, dy + slide + 0.7, 2);
    }

    // Gentle smoothie surface shimmer
    for (let x = CX - 26; x <= CX + 28; x++) {
      const u = (x - CX) / 28;
      const wv = Math.sin(u * 5 + ph * 2) * 1.1;
      put(x, 51 + Math.round(3.8 * (1 - u * u) + wv), 1);
    }

    // Crisp sparkles on kiwi slice and cold glass
    const s1 = Math.round(6.5 * pulse(f, 2, 7, 11, 18));
    if (s1 >= 2) drawSpark(35, 41, s1);
    const s2 = Math.round(6.0 * pulse(f, 18, 23, 27, 34));
    if (s2 >= 2) drawSpark(94, 80, s2);
    const s3 = Math.round(5.0 * pulse(f, 32, 36, 40, 46));
    if (s3 >= 2) drawSpark(64, 102, s3);

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_kiwi_smoothie_mono;
},
function(){
const drink_hot_lemon_mono = (() => {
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
  function drawDisc(cx, cy, r, c, toTmp) {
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
  function drawSpark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 2); put(cx + i, cy + 1, 2);
      put(cx - 1, cy + i, 2); put(cx + 1, cy + i, 2);
    }
    put(cx - r - 2, cy, 2); put(cx + r + 2, cy, 2);
    put(cx, cy - r - 2, 2); put(cx, cy + r + 2, 2);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 1); put(cx, cy + i, 1); }
  }

  function drawLemonSlice(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const d = Math.hypot(lx, ly);
        if (d > 1.0) continue;
        const px = cx + dx, py = cy + dy;
        if (d > 0.86) {
          // Zesty stippled golden lemon rind
          putTmp(px, py, bayer(px, py) < 0.72 ? 2 : 1);
        } else if (d > 0.74) {
          // Clean pure-white pith ring
          putTmp(px, py, 1);
        } else {
          // Crisp unmistakable 8-wedge spoked lemon wheel!
          const ang = Math.atan2(ly, lx);
          const spoke = Math.abs(Math.sin(ang * 4));
          if (d < 0.14 || spoke < 0.22) {
            putTmp(px, py, 1);
          } else {
            // Bold dark inner edge framing every translucent citrus wedge
            const wedgeRim = (spoke < 0.30 || d > 0.66) ? 0.62 : 0.36;
            putTmp(px, py, bayer(px, py) < wedgeRim ? 2 : 1);
          }
        }
      }
    }
    flushOutline(1.9, cx - R - 2, cy - R - 2, cx + R + 2, cy + R + 2);
  }

  function drawSteamRibbon(bx, by, height, f, seed) {
    const pts = [];
    for (let k = 0; k <= height; k += 0.9) {
      const p = k / height;
      const sx = bx + Math.sin(p * Math.PI * 2.6 - f * Math.PI * 2 / 48 * 2 + seed) * (4.0 + p * 2.5);
      const sy = by - k;
      const r = (p < 0.75) ? 3.2 - p * 1.2 : (1 - (p - 0.75) / 0.25) * 2.3;
      if (((k - f * 0.75 + seed * 10 + 200) % 22) > 15 && p > 0.12) continue;
      pts.push([sx, sy, Math.max(0.8, r)]);
    }
    for (let pass = 0; pass < 2; pass++) {
      for (const [sx, sy, r] of pts) {
        drawDisc(sx, sy, pass ? r : r + 1.8, pass ? 1 : 2, false);
      }
    }
  }

  const CX = 67;
  function buildHandleAndMugBack() {
    buf.fill(0);
    // Sturdy heat-resistant clear glass C-handle on right
    for (let a = -Math.PI * 0.52; a <= Math.PI * 0.52; a += 0.02) {
      const hx = 104 + Math.cos(a) * 24;
      const hy = 92 + Math.sin(a) * 27;
      for (let t = -5; t <= 5; t++) {
        const px = hx + Math.cos(a) * t;
        const py = hy + Math.sin(a) * t;
        let col = 1;
        if (t > 2.2) col = bayer(px, py) < 0.78 ? 2 : 1;
        else if (t < -2.2) col = bayer(px, py) < 0.52 ? 2 : 1;
        else if (Math.abs(a + 0.35) < 0.7) col = 1;
        else col = bayer(px, py) < 0.14 ? 2 : 1;
        putTmp(px, py, col);
      }
    }
    flushOutline(2.4, 96, 56, 136, 128);

    // Clear glass rounded mug body with pale golden honey-lemon drink
    for (let y = 52; y <= 139; y++) {
      const t = (y - 52) / 87;
      const hw = t < 0.78 ? 36 + 2 * Math.sin(t / 0.78 * Math.PI) : 36 - 10 * Math.pow((t - 0.78) / 0.22, 1.8);
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        const u = (x - CX) / hw;
        let col = 1;
        if (y < 60) {
          // Rim opening ellipse
          const edge = Math.pow(u, 2) * 5.2;
          if (y < 52 + edge * 0.5) continue;
          col = bayer(x, y) < 0.08 + 0.16 * Math.max(0, u) ? 2 : 1;
        } else if (y > 125) {
          // Thick clear curved glass base
          const v = (y - 125) / 14;
          if (y === 126 && Math.abs(u) < 0.85) col = 2;
          else if (u > 0.3 || v > 0.6) col = bayer(x, y) < 0.42 + 0.38 * v ? 2 : 1;
          else col = bayer(x, y) < 0.12 ? 2 : 1;
        } else if (Math.abs(u) > 0.88) {
          col = u < -0.88 ? 1 : (bayer(x, y) < 0.62 ? 2 : 1);
        } else {
          // Warm luminous honey-lemon tea: bright top, soft golden halftone toward bottom
          let dark = 0.05 + 0.26 * Math.pow(t, 1.4) + 0.18 * Math.max(0, u);
          if (u > -0.78 && u < -0.58 && y > 68 && y < 120) col = 1;
          else if (u > 0.58 && u < 0.68 && y > 72 && y < 116) col = 1;
          else {
            col = bayer(x, y) < dark ? 2 : 1;
          }
          // Subtle honey swirl pool near bottom
          if (y > 110 && hash(x >> 1, y >> 1) > 0.88) col = 2;
        }
        putTmp(x, y, col);
      }
    }
    // Crisp dark elliptical glass rim
    for (let x = CX - 35; x <= CX + 35; x++) {
      const u = (x - CX) / 35;
      putTmp(x, 54 + Math.round(5.0 * (1 - u * u)), 2);
      putTmp(x, 60 + Math.round(4.6 * (1 - u * u)), 2);
    }
    flushOutline(2.6, 26, 49, 108, 142);
  }

  buildHandleAndMugBack();
  const baseSnap = new Uint8Array(buf);

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    buf.set(baseSnap);

    // Floating lemon slices bobbing & tilting gently inside warm glass
    const bob1 = Math.sin(ph) * 2.4;
    const bob2 = Math.sin(ph + 2.1) * 2.0;
    drawLemonSlice(66, 104 + bob2, 16, 13, -0.35 + Math.sin(ph) * 0.12);
    drawLemonSlice(68, 76 + bob1, 18.5, 11.5, 0.22 + Math.cos(ph) * 0.10);

    // Crisp bright vertical front glass shine bands overlaid lightly
    for (let y = 72; y <= 119; y++) {
      put(40, y, 1); put(41, y, 1); put(42, y, 1);
      if (y % 7 !== 0) put(92, y, 1);
    }

    // Gentle rising warm steam ribbons
    drawSteamRibbon(54, 52, 34, f, 0);
    drawSteamRibbon(74, 50, 38, f, 2.2);

    // Subtle warm glints
    const s1 = Math.round(5.5 * pulse(f, 4, 9, 13, 20));
    if (s1 >= 2) drawSpark(46, 74, s1);
    const s2 = Math.round(5.0 * pulse(f, 26, 31, 35, 42));
    if (s2 >= 2) drawSpark(86, 108, s2);

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_hot_lemon_mono;
},
function(){
const drink_double_espresso_mono = (() => {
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
  function drawLine(x0, y0, x1, y1, w, c, toTmp) {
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
  function drawDisc(cx, cy, r, c, toTmp) {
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
  function drawSpark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 2); put(cx + i, cy + 1, 2);
      put(cx - 1, cy + i, 2); put(cx + 1, cy + i, 2);
    }
    put(cx - r - 2, cy, 2); put(cx + r + 2, cy, 2);
    put(cx, cy - r - 2, 2); put(cx, cy + r + 2, 2);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 1); put(cx, cy + i, 1); }
  }

  function drawSteamRibbon(bx, by, height, f, seed) {
    const pts = [];
    for (let k = 0; k <= height; k += 0.85) {
      const p = k / height;
      const sx = bx + Math.sin(p * Math.PI * 2.8 - f * Math.PI * 2 / 48 * 2 + seed) * (3.6 + p * 2.4);
      const sy = by - k;
      const r = p < 0.72 ? 2.6 - p * 0.9 : (1 - (p - 0.72) / 0.28) * 1.9;
      if (((k - f * 0.8 + seed * 12 + 200) % 24) > 16 && p > 0.1) continue;
      pts.push([sx, sy, Math.max(0.8, r)]);
    }
    for (let pass = 0; pass < 2; pass++) {
      for (const [sx, sy, r] of pts) {
        drawDisc(sx, sy, pass ? r : r + 1.6, pass ? 1 : 2, false);
      }
    }
  }

  function buildSceneBase() {
    buf.fill(0);
    const CX = 76;

    // 1. Wide glossy porcelain saucer in 3/4 view
    for (let y = 96; y <= 141; y++) {
      for (let x = 18; x <= 134; x++) {
        const u = (x - CX) / 56;
        const v = (y - 118) / 19;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        let col = 1;
        // Raised rim edge shadow & bottom thickness
        if (v > 0.55 && d > 0.62) col = bayer(x, y) < 0.68 ? 2 : 1;
        else if (u > 0.22 && d < 0.86) col = bayer(x, y) < 0.18 + 0.28 * u ? 2 : 1;
        else if (v < -0.55 && d > 0.55) col = bayer(x, y) < 0.14 ? 2 : 1;
        // Cast shadow under demitasse cup base
        const sc = Math.pow((x - (CX + 3)) / 30, 2) + Math.pow((y - 118) / 10, 2);
        if (sc < 1.0) col = bayer(x, y) < 0.62 + 0.28 * (1 - sc) ? 2 : 1;
        // Inner saucer well ring
        if (Math.abs(Math.hypot(u * 1.15, (y - 117) / 14) - 0.72) < 0.05) col = 2;
        putTmp(x, y, col);
      }
    }
    flushOutline(2.6, 15, 93, 137, 144);

    // 2. Small metallic demitasse spoon resting on right saucer edge
    drawLine(98, 121, 126, 108, 3.6, 1, true);
    drawLine(98, 121, 126, 108, 1.1, 2, true);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if ((dx * dx) / 48 + (dy * dy) / 20 <= 1) {
          putTmp(124 + dx, 108 + dy, bayer(124 + dx, 108 + dy) < 0.3 ? 2 : 1);
        }
      }
    }
    flushOutline(1.9, 93, 99, 135, 128);

    // 3. Curved thick white porcelain handle on right side of cup
    for (let a = -Math.PI * 0.48; a <= Math.PI * 0.55; a += 0.025) {
      const hx = 104 + Math.cos(a) * 19;
      const hy = 84 + Math.sin(a) * 17;
      for (let t = -4.2; t <= 4.2; t++) {
        const px = hx + Math.cos(a) * t, py = hy + Math.sin(a) * t;
        const col = (t > 1.8) ? 2 : (t < -1.8 && a > 0.2 ? 2 : 1);
        putTmp(px, py, col);
      }
    }
    flushOutline(2.3, 96, 60, 130, 108);

    // 4. White porcelain demitasse cup body
    const CY = 62;
    for (let y = 52; y <= 119; y++) {
      const t = (y - 52) / 67;
      const hw = t < 0.16 ? 37 : 37 - 16 * Math.pow((t - 0.16) / 0.84, 1.35);
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        const u = (x - CX) / hw;
        const rimD = Math.pow(u, 2) + Math.pow((y - CY) / 14.5, 2);
        if (y < CY && rimD > 1.0) continue;
        if (y > 110) {
          const footD = Math.pow(u, 2) + Math.pow((y - 110) / 8.5, 2);
          if (footD > 1.0) continue;
        }
        let col = 1;
        // Classic white porcelain crescent shadow shading on right curve
        const shade = 0.0 + 0.58 * Math.pow(Math.max(0, u + 0.18), 1.7) + 0.18 * Math.max(0, t - 0.65);
        // Clean diagonal woodcut lines on deep shaded right flank
        if (u > 0.56 && ((x - y) % 4 === 0)) col = 2;
        else col = bayer(x, y) < shade ? 2 : 1;
        // Crisp bright rim specular highlight bar on left side of porcelain
        if (u > -0.78 && u < -0.50 && y > 68 && y < 108) col = 1;
        // Golden/dark classic demitasse band near bottom foot
        if (y >= 111 && y <= 114 && Math.abs(u) < 0.88) col = bayer(x, y) < 0.65 ? 2 : 1;
        putTmp(x, y, col);
      }
    }
    // 5. Inner cup rim ellipse & rich espresso + thick golden crema!
    for (let y = CY - 14; y <= CY + 14; y++) {
      for (let x = CX - 36; x <= CX + 36; x++) {
        const u = (x - CX) / 34.5;
        const v = (y - CY) / 13.0;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        let col = 1;
        if (d > 0.78) {
          // Crisp porcelain rim lip
          col = 1;
        } else {
          // Espresso crema ring + dark swirling heart!
          const l = (x - CX) / 29, m = (y - (CY + 2.2)) / 10.6;
          const ld = l * l + m * m;
          if (ld > 1.0) {
            // Shaded inner white porcelain wall right above espresso
            col = bayer(x, y) < 0.14 + 0.35 * Math.max(0, -l) ? 2 : 1;
          } else {
            // Textured golden crema ring surrounding deep ink-black double espresso core
            const swirl = Math.sin(Math.atan2(m, l) * 3 + ld * 7);
            if (ld < 0.48 && swirl < 0.45) {
              // Deep dark rich espresso liquid center
              col = (hash(x, y) > 0.90 && ld > 0.2) ? 1 : 2;
            } else {
              // Velvet stippled golden crema foam
              const cr = 0.26 + 0.38 * (1 - ld) + 0.18 * swirl;
              col = bayer(x, y) < clamp(cr, 0.12, 0.82) ? 2 : 1;
            }
          }
        }
        putTmp(x, y, col);
      }
    }
    // Crisp dark lip contour around top opening
    for (let a = 0; a <= Math.PI * 2; a += 0.02) {
      putTmp(CX + Math.cos(a) * 30.5, CY + Math.sin(a) * 11.4, 2);
    }
    flushOutline(2.6, 36, 46, 118, 124);
  }

  buildSceneBase();
  const baseSnap = new Uint8Array(buf);

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    buf.set(baseSnap);

    // Subtle gleaming crema highlight drifting along the rim
    const gx = Math.round(76 + Math.sin(ph) * 10);
    const gy = Math.round(64 + Math.cos(ph) * 2.5);
    put(gx, gy, 1); put(gx + 1, gy, 1); put(gx + 2, gy, 1);

    // Delicate twin wisps of aromatic steam rising softly
    drawSteamRibbon(64, 52, 34, f, 0);
    drawSteamRibbon(86, 51, 36, f, 2.5);

    // Small porcelain & spoon glints
    const s1 = Math.round(5.0 * pulse(f, 8, 13, 17, 24));
    if (s1 >= 2) drawSpark(51, 82, s1);
    const s2 = Math.round(4.5 * pulse(f, 28, 32, 36, 43));
    if (s2 >= 2) drawSpark(123, 108, s2);

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_double_espresso_mono;
},
function(){
const ani_french_bulldog_mono = (() => {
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
  function drawBatEar(cx, cy, side, tilt) {
    // Broad iconic upright bat ear with soft rounded tip and pale fluted hollow
    const ca = Math.cos(tilt * side), sa = Math.sin(tilt * side);
    for (let dy = -28; dy <= 18; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const rx = (dx * ca + dy * sa) * side;
        const ry = -dx * sa + dy * ca;
        const t = (ry + 25) / 42;
        if (t < 0 || t > 1) continue;
        // Rounded paddle silhouette tapering cleanly at tip
        const w = 16.5 * Math.pow(Math.sin(t * Math.PI * 0.85 + 0.15), 0.72) * (1 - 0.15 * (1 - t));
        if (Math.abs(rx) > w) continue;
        const px = cx + dx, py = cy + dy;
        let col = 2;
        // Dark pied outer ear coat vs soft hatched pale inner auricle
        const inHollow = (ry > -19 && ry < 13 && rx > -w * 0.55 && rx < w * 0.42);
        if (inHollow) {
          const dEdge = (ry + 19) / 32;
          const dark = 0.18 + 0.32 * (1 - dEdge) + 0.2 * (rx < 0 ? 1 : 0);
          col = bayer(px, py) < dark ? 2 : 1;
          // Crisp delicate vertical ear fold ridge
          if (Math.abs(rx - 1) < 1.0 && ry > -12 && ry < 8 && (Math.round(py) % 2 === 0)) col = 2;
        } else {
          // Glossy charcoal-black outer ear fur with slight diagonal sheen
          col = (bayer(px, py) < 0.86 || (rx > w * 0.55 && ry < 0)) ? 2 : 1;
          if (rx > w * 0.65 && ry < -5 && ((px + py) % 3 === 0)) col = 1;
        }
        putTmp(px, py, col);
      }
    }
    flushOutline(2.5, cx - 22, cy - 30, cx + 22, cy + 20);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    const bounce = Math.round((1 - Math.abs(Math.sin(ph))) * -3.5);
    const breath = Math.sin(ph * 2) * 1.3;
    const earTwitch = (f >= 14 && f <= 20) ? Math.sin((f - 14) / 6 * Math.PI) * 0.18 : 0;
    const blink = (f === 26 || f === 27);
    const tongueDrop = 1 + Math.abs(Math.sin(ph * 2)) * 2.5;
    const CX = 78;

    buf.fill(0);

    // 1. Back stubby haunches (compact Frenchie sitting wide)
    ellipse(CX - 25, 117, 17, 19 + breath * 0.4, (x, y, u, v) => {
      // Dark pied left hip patch
      if (u < 0.25 && v < 0.35) return bayer(x, y) < 0.84 ? 2 : 1;
      return bayer(x, y) < 0.12 + 0.24 * Math.max(0, v) ? 2 : 1;
    });
    ellipse(CX + 25, 117, 17, 19 + breath * 0.4, (x, y, u, v) => {
      if (u > -0.1 && v < 0.4) return bayer(x, y) < 0.78 ? 2 : 1;
      return bayer(x, y) < 0.15 + 0.25 * Math.max(0, v) ? 2 : 1;
    });
    flushOutline(2.5, 32, 94, 124, 140);

    // Tiny tucked hind toes on sides
    ellipse(CX - 34, 132, 9, 6.5, (x, y, u, v) => bayer(x, y) < 0.16 + 0.22 * v ? 2 : 1);
    ellipse(CX + 34, 132, 9, 6.5, (x, y, u, v) => bayer(x, y) < 0.16 + 0.22 * v ? 2 : 1);
    flushOutline(2.3, 30, 122, 126, 142);

    // 2. Sturdy barrel chest & white belly blaze
    ellipse(CX, 108 + bounce * 0.4, 29 + breath * 0.5, 25, (x, y, u, v) => {
      // Pure luminous white chest with soft under-chin shadow
      let dark = 0.04 + 0.28 * Math.max(0, v - 0.15) + 0.16 * Math.abs(u);
      if (y < 93 + bounce * 0.4) dark += 0.24;
      // Soft dark flank patch creeping from left shoulder
      if (u < -0.58 && v < 0.2) dark = 0.85;
      if (u > 0.65 && v < 0.1) dark = 0.72;
      return bayer(x, y) < dark ? 2 : 1;
    });
    flushOutline(2.5, 44, 78, 112, 138);

    // 3. Sturdy chunky white front legs + round paws
    for (const side of [-1, 1]) {
      const lx = CX + side * 14;
      ellipse(lx, 118 + bounce * 0.2, 9.5, 16, (x, y, u, v) => {
        const shade = 0.04 + 0.26 * Math.max(0, u * side) + 0.14 * Math.max(0, v);
        return bayer(x, y) < shade ? 2 : 1;
      });
      ellipse(lx + side * 1.5, 134, 11, 6.5, (x, y, u, v) => bayer(x, y) < 0.08 + 0.25 * Math.max(0, v) ? 2 : 1);
      // Toe creases
      drawLine(lx + side * 1.5 - 3.5, 132, lx + side * 1.5 - 3.5, 138, 1.3, 2, true);
      drawLine(lx + side * 1.5 + 3.5, 132, lx + side * 1.5 + 3.5, 138, 1.3, 2, true);
    }
    flushOutline(2.4, 48, 98, 108, 143);

    // 4. Giant expressive upright bat ears (behind head contour)
    drawBatEar(CX - 28, 39 + bounce, -1, 0.24 + earTwitch);
    drawBatEar(CX + 28, 39 + bounce, 1, 0.24);

    // 5. Broad square-round French bulldog head with pied coat patches!
    const hy = 67 + bounce;
    ellipse(CX, hy, 35, 29, (x, y, u, v) => {
      // Classic bold black-white pied markings with crisp central white blaze!
      const blazeW = 0.26 + 0.28 * Math.max(0, v + 0.1);
      const inPatch = Math.abs(u) > blazeW && v < 0.35;
      // Wide lower white cheeks & jowls
      if (inPatch) {
        // Rich dark glossy pied patch with subtle brow highlight sheen
        let dark = 0.88;
        if (Math.hypot(u * sideSign(u) - 0.55, v + 0.45) < 0.25 && ((x + y) % 3 === 0)) dark = 0.45;
        return bayer(x, y) < dark ? 2 : 1;
      }
      // Crisp white coat with subtle rounded cheek shading
      let dark = 0.02 + 0.18 * Math.max(0, v - 0.35) + 0.12 * Math.max(0, Math.abs(u) - 0.65);
      return bayer(x, y) < dark ? 2 : 1;
    });
    function sideSign(u) { return u < 0 ? -1 : 1; }
    // Soft cheek fold/wrinkle creases
    drawLine(CX - 16, hy + 1, CX - 10, hy - 3, 1.4, 2, true);
    drawLine(CX + 16, hy + 1, CX + 10, hy - 3, 1.4, 2, true);
    // Cute forehead furrow lines on white blaze
    drawLine(CX - 5, hy - 14, CX + 5, hy - 14, 1.2, 2, true);
    drawLine(CX - 3, hy - 10, CX + 3, hy - 10, 1.1, 2, true);
    flushOutline(2.7, 38, 32 + bounce, 118, 102 + bounce);

    // 6. Puffy flat jowls / white muzzle pads
    ellipse(CX - 10, hy + 12, 11, 8.5, (x, y, u, v) => bayer(x, y) < 0.04 + 0.18 * Math.max(0, v) ? 2 : 1);
    ellipse(CX + 10, hy + 12, 11, 8.5, (x, y, u, v) => bayer(x, y) < 0.04 + 0.18 * Math.max(0, v) ? 2 : 1);
    flushOutline(2.2, CX - 24, hy + 1, CX + 24, hy + 24);

    // 7. Glossy wide eyes with sparkling white catchlights
    for (const side of [-1, 1]) {
      const ex = CX + side * 17, ey = hy - 2;
      if (blink) {
        drawLine(ex - 6, ey + 1, ex + 6, ey + 1, 2.8, 2, false);
        drawLine(ex - 6, ey - 1, ex + 6, ey - 1, 1.4, 1, false);
      } else {
        // White scleral ring so glossy black eye pops cleanly inside dark pied patch!
        ellipse(ex, ey, 7.2, 7.2, () => 1, false);
        ellipse(ex, ey, 5.8, 6.2, () => 2, false);
        ellipse(ex - 2.0, ey - 2.2, 2.2, 2.2, () => 1, false);
        put(ex + 2.2, ey + 2.0, 1);
      }
    }

    // 8. Flat squished black nose & open happy panting mouth + sticking-out tongue!
    ellipse(CX, hy + 5, 6.8, 4.6, (x, y, u, v) => (u < -0.15 && v < -0.25) ? 1 : 2, false);
    put(CX - 3, hy + 6, 1); put(CX + 3, hy + 6, 1);
    // Open happy mouth cavity
    ellipse(CX, hy + 15, 7.2, 4.2, () => 2, false);
    // Panting cute light-hatched tongue hanging over bottom lip
    ellipse(CX, hy + 17 + tongueDrop * 0.6, 5.4, 5.8 + tongueDrop * 0.5, (x, y, u, v) => {
      if (Math.abs(u) < 0.16 && v < 0.5) return 2; // tongue center groove
      return bayer(x, y) < 0.24 + 0.18 * v ? 2 : 1;
    }, true);
    flushOutline(2.0, CX - 9, hy + 11, CX + 9, hy + 30);

    // Subtle smile jowl lines framing nose
    drawLine(CX, hy + 9, CX - 8, hy + 13, 1.6, 2, false);
    drawLine(CX, hy + 9, CX + 8, hy + 13, 1.6, 2, false);

    // Cute tiny rosy-cheek stipple arcs
    for (const side of [-1, 1]) {
      const rx = CX + side * 23, ry = hy + 8;
      put(rx - 2, ry, 2); put(rx, ry + 1, 2); put(rx + 2, ry, 2);
    }

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_french_bulldog_mono;
},
function(){
const ani_pomeranian_fluff_mono = (() => {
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
  function cloudPuff(cx, cy, rx, ry, lobes, amp, rot, darkBias) {
    const ax = Math.floor(cx - rx - amp - 2), bx = Math.ceil(cx + rx + amp + 2);
    const ay = Math.floor(cy - ry - amp - 2), by = Math.ceil(cy + ry + amp + 2);
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const dx = x - cx, dy = y - cy;
        const ang = Math.atan2(dy, dx) + rot;
        const rMod = 1 + (amp / Math.max(rx, ry)) * Math.abs(Math.sin(ang * lobes * 0.5));
        const u = dx / (rx * rMod), v = dy / (ry * rMod);
        const d = u * u + v * v;
        if (d > 1.0) continue;
        // Airy luminous cream fur with delicate shaded undersides & soft tuft notches
        let dark = darkBias + 0.24 * Math.max(0, v) + 0.16 * Math.max(0, u * 0.8 + v * 0.4);
        if (d > 0.72 && v > 0.15) dark += 0.16;
        // Keep upper-left crown pure snowy white!
        if (u < -0.15 && v < -0.1 && d < 0.75) dark = 0;
        putTmp(x, y, bayer(x, y) < dark ? 2 : 1);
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
    const tailWag = Math.sin(ph * 2) * 5.5;
    const tailLift = Math.cos(ph * 2) * 2.5;
    const bob = Math.sin(ph * 2) * 2.0;
    const blink = (f === 36 || f === 37);
    const CX = 84;

    buf.fill(0);

    // 1. Huge fluffy curled plume tail arcing proudly over left side!
    cloudPuff(42 + tailWag * 0.8, 72 + tailLift, 21, 25, 11, 4.5, ph * 0.12, 0.04);
    cloudPuff(49 + tailWag * 0.4, 92 + tailLift * 0.5, 19, 17, 9, 3.8, -0.3, 0.08);
    // Crisp curved ink fur-tuft lines inside tail plume
    drawLine(34 + tailWag * 0.8, 60 + tailLift, 39 + tailWag * 0.7, 70 + tailLift, 1.3, 2, true);
    drawLine(45 + tailWag * 0.7, 57 + tailLift, 49 + tailWag * 0.6, 68 + tailLift, 1.3, 2, true);
    flushOutline(2.5, 15, 38, 78, 116);

    // 2. Tiny dainty tucked cream paws at bottom
    ellipse(CX - 17, 134, 9.5, 6.2, (x, y, u, v) => bayer(x, y) < 0.08 + 0.25 * v ? 2 : 1);
    ellipse(CX + 15, 134, 9.5, 6.2, (x, y, u, v) => bayer(x, y) < 0.08 + 0.25 * v ? 2 : 1);
    drawLine(CX - 20, 133, CX - 20, 138, 1.2, 2, true);
    drawLine(CX - 14, 133, CX - 14, 138, 1.2, 2, true);
    drawLine(CX + 12, 133, CX + 12, 138, 1.2, 2, true);
    drawLine(CX + 18, 133, CX + 18, 138, 1.2, 2, true);
    flushOutline(2.2, 54, 124, 116, 143);

    // 3. Super round fluffy lion-mane body puff!
    cloudPuff(CX, 104 + bob * 0.4, 34, 30, 13, 4.8, 0.2, 0.04);
    // Delicate airy chest fluff wisp accents (organic & varied)
    drawLine(CX - 14, 96 + bob * 0.4, CX - 10, 101 + bob * 0.4, 1.1, 2, true);
    drawLine(CX + 14, 96 + bob * 0.4, CX + 10, 101 + bob * 0.4, 1.1, 2, true);
    drawLine(CX - 2, 102 + bob * 0.4, CX + 2, 105 + bob * 0.4, 1.1, 2, true);
    flushOutline(2.6, 42, 66, 128, 142);

    // 4. Tiny perky triangular ears peeking out of head fluff
    for (const side of [-1, 1]) {
      const ex = CX + side * 22, ey = 41 + bob;
      for (let dy = -15; dy <= 12; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const t = (dy + 14) / 25;
          if (t < 0 || t > 1) continue;
          const hw = 1.5 + t * 10.5;
          const slant = side * (dy * 0.22);
          if (Math.abs(dx - slant) > hw) continue;
          // Pale outer fur, darker hatched inner triangle
          const inTri = Math.abs(dx - slant) < hw * 0.56 && dy > -8 && dy < 7;
          putTmp(ex + dx, ey + dy, inTri ? (bayer(ex + dx, ey + dy) < 0.44 ? 2 : 1) : 1);
        }
      }
    }
    flushOutline(2.4, 46, 23 + bob, 124, 58 + bob);

    // 5. Marshmallow-round fluffy Pomeranian head!
    const hy = 65 + bob;
    cloudPuff(CX, hy, 32, 27, 13, 4.0, -0.1, 0.02);
    // Soft cheek fluff arcs
    drawLine(CX - 22, hy + 10, CX - 16, hy + 14, 1.1, 2, true);
    drawLine(CX + 22, hy + 10, CX + 16, hy + 14, 1.1, 2, true);
    // Subtle crown tuft curl
    drawLine(CX - 4, hy - 22, CX, hy - 18, 1.3, 2, true);
    drawLine(CX + 1, hy - 23, CX + 5, hy - 18, 1.2, 2, true);
    flushOutline(2.6, 46, 31 + bob, 124, 98 + bob);

    // 6. Joyful bead eyes with sparkling catchlights
    for (const side of [-1, 1]) {
      const ex = CX + side * 13, ey = hy - 2;
      if (blink) {
        drawLine(ex - 5, ey + 1, ex, ey - 2, 2.2, 2, false);
        drawLine(ex, ey - 2, ex + 5, ey + 1, 2.2, 2, false);
      } else {
        ellipse(ex, ey, 5.2, 5.5, () => 2, false);
        ellipse(ex - 1.6, ey - 1.8, 1.8, 1.8, () => 1, false);
        put(ex + 1.8, ey + 1.6, 1);
      }
    }

    // 7. Cute tiny button nose & beaming open smile!
    ellipse(CX, hy + 5, 4.0, 2.8, (x, y, u, v) => (u < -0.2 && v < -0.2) ? 1 : 2, false);
    // Happy curved mouth + tiny peeking tongue
    drawLine(CX, hy + 8, CX - 5, hy + 12, 1.8, 2, false);
    drawLine(CX, hy + 8, CX + 5, hy + 12, 1.8, 2, false);
    ellipse(CX, hy + 13.5, 4.2, 3.8, (x, y, u, v) => bayer(x, y) < 0.25 ? 2 : 1, true);
    flushOutline(1.7, CX - 6, hy + 8, CX + 6, hy + 20);
    // Crisp white cheek blush dot-marks
    for (const side of [-1, 1]) {
      const bx = CX + side * 19, by = hy + 6;
      ellipse(bx, by, 4.5, 2.8, (x, y) => ((x + y) % 2 === 0 && bayer(x, y) < 0.35) ? 2 : 0, false);
    }

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_pomeranian_fluff_mono;
},
function(){
const ani_akita_dog_mono = (() => {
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
    const tailSway = Math.sin(ph) * 4.5;
    const breath = Math.sin(ph * 2) * 1.2;
    const earTwitch = (f >= 20 && f <= 26) ? Math.sin((f - 20) / 6 * Math.PI) * 2.2 : 0;
    const blink = (f === 38 || f === 39);
    const CX = 85;

    buf.fill(0);
    tmp.fill(0);

    // 1. Proud thick curled Akita sickle tail arcing over back/left side!
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const ang = Math.PI * 0.8 + t * Math.PI * 1.38;
      const rx = 20 + t * 2;
      const cx = 44 + tailSway * (1 - t * 0.5) + Math.cos(ang) * rx;
      const cy = 78 + Math.sin(ang) * 24;
      const rad = 12.5 - t * 2.8;
      ellipse(cx, cy, rad, rad, (x, y, u, v) => {
        // Outer curve rich red-akita hatched tone, inner underside snowy urajiro white!
        const isWhite = (v > 0.12 && t > 0.30) || (Math.sin(ang) > 0.42 && u > 0.05);
        if (isWhite) return bayer(x, y) < 0.06 ? 2 : 1;
        const dark = 0.42 + 0.24 * Math.max(0, v) + 0.12 * (((x + y) % 5 === 0) ? 1 : 0);
        return bayer(x, y) < dark ? 2 : 1;
      });
    }
    flushOutline(2.6, 8, 38, 86, 126);

    // 2. Sturdy sitting hind legs (reddish akita coat outside, white lower paws)
    ellipse(CX - 26, 114, 18, 22, (x, y, u, v) => {
      if (v > 0.65) return bayer(x, y) < 0.14 ? 2 : 1;
      return bayer(x, y) < 0.42 + 0.24 * Math.max(0, -u) ? 2 : 1;
    });
    ellipse(CX + 26, 114, 18, 22, (x, y, u, v) => {
      if (v > 0.65) return bayer(x, y) < 0.14 ? 2 : 1;
      return bayer(x, y) < 0.44 + 0.22 * Math.max(0, u) ? 2 : 1;
    });
    flushOutline(2.6, 36, 88, 134, 142);

    // 3. Broad noble torso with red back shoulders & snowy white urajiro chest!
    ellipse(CX, 98, 28 + breath * 0.5, 29, (x, y, u, v) => {
      // Classic urajiro crisp white chest shield
      const chest = Math.abs(u) < (0.68 - 0.15 * Math.max(0, v - 0.2)) && v > -0.78;
      if (chest) {
        const sh = 0.03 + 0.18 * Math.max(0, v - 0.35) + (v < -0.58 ? 0.16 : 0);
        return bayer(x, y) < sh ? 2 : 1;
      }
      // Rich woodcut mid-tone red coat on shoulders
      const red = 0.42 + 0.22 * Math.max(0, Math.abs(u) - 0.5) + (((x - y) % 5 === 0) ? 0.12 : 0);
      return bayer(x, y) < red ? 2 : 1;
    });
    // Fluffy chest collar edge hatch marks
    for (let k = -2; k <= 2; k++) {
      drawLine(CX + k * 7, 102 + Math.abs(k) * 2, CX + k * 7, 107 + Math.abs(k) * 2, 1.1, 2, true);
    }
    flushOutline(2.6, 51, 64, 119, 134);

    // 4. Sturdy parallel white front legs & broad bear-like paws
    for (const side of [-1, 1]) {
      const lx = CX + side * 14;
      ellipse(lx, 115, 9.8, 19, (x, y, u, v) => {
        // Reddish fur fading down to clean white sock paws
        const isRed = v < -0.15;
        if (isRed) return bayer(x, y) < 0.42 + 0.18 * Math.max(0, u * side) ? 2 : 1;
        return bayer(x, y) < 0.06 + 0.22 * Math.max(0, u * side) ? 2 : 1;
      });
      ellipse(lx + side * 1.2, 134, 11.2, 6.2, (x, y, u, v) => bayer(x, y) < 0.08 + 0.24 * Math.max(0, v) ? 2 : 1);
      drawLine(lx + side * 1.2 - 3.5, 132, lx + side * 1.2 - 3.5, 138, 1.3, 2, true);
      drawLine(lx + side * 1.2 + 3.5, 132, lx + side * 1.2 + 3.5, 138, 1.3, 2, true);
    }
    flushOutline(2.4, 54, 92, 116, 143);

    // 5. Dignified thick triangular forward-angled ears
    for (const side of [-1, 1]) {
      const ex = CX + side * 20, ey = 32;
      const tw = side === -1 ? earTwitch : 0;
      for (let dy = -17; dy <= 16; dy++) {
        for (let dx = -13; dx <= 13; dx++) {
          const t = (dy + 17) / 33;
          const hw = 1.6 + Math.pow(t, 0.85) * 11.5;
          const slant = side * (dy * 0.16) - tw * (1 - t);
          if (Math.abs(dx - slant) > hw) continue;
          const inner = Math.abs(dx - slant) < hw * 0.56 && dy > -8 && dy < 11;
          const px = ex + dx, py = ey + dy;
          if (inner) putTmp(px, py, bayer(px, py) < 0.16 + 0.18 * (1 - t) ? 2 : 1);
          else putTmp(px, py, bayer(px, py) < 0.48 + 0.22 * (dx * side > 0 ? 1 : 0) ? 2 : 1);
        }
      }
    }
    flushOutline(2.5, 46, 13, 124, 54);

    // 6. Broad regal plush Akita head with classic urajiro cheek/brow/muzzle mask!
    const hy = 58 + breath * 0.4;
    ellipse(CX, hy, 31, 26, (x, y, u, v) => {
      // Crisp white cheeks, muzzle, and small iconic white eyebrow pips!
      const cheek = v > 0.02 + Math.abs(u) * 0.12;
      const brow = Math.abs(Math.abs(u) - 0.34) < 0.11 && Math.abs(v + 0.32) < 0.09;
      if (cheek || brow) {
        return bayer(x, y) < 0.03 + 0.15 * Math.max(0, v - 0.45) ? 2 : 1;
      }
      // Rich red-orange Akita crown & forehead rendered in silky woodcut dither
      const red = 0.40 + 0.24 * Math.max(0, Math.abs(u) - 0.35) + 0.12 * Math.max(0, -v - 0.2);
      return bayer(x, y) < red ? 2 : 1;
    });
    // Fluffy side cheek tuft ticks
    drawLine(CX - 30, hy + 4, CX - 26, hy + 8, 1.3, 2, true);
    drawLine(CX + 30, hy + 4, CX + 26, hy + 8, 1.3, 2, true);
    flushOutline(2.6, 50, 29, 120, 88);

    // 7. Crisp projecting snowy muzzle dome
    ellipse(CX, hy + 11, 13.5, 10.5, (x, y, u, v) => bayer(x, y) < 0.04 + 0.16 * Math.max(0, v) ? 2 : 1);
    flushOutline(2.1, CX - 16, hy - 1, CX + 16, hy + 24);

    // 8. Calm gentle dark almond eyes
    for (const side of [-1, 1]) {
      const ex = CX + side * 12, ey = hy - 2;
      if (blink) {
        drawLine(ex - 4.5, ey, ex + 4.5, ey, 2.3, 2, false);
      } else {
        ellipse(ex, ey, 4.6, 4.2, () => 2, false);
        put(ex - 1.3, ey - 1.3, 1); put(ex - 0.3, ey - 1.3, 1);
        put(ex - 1.3, ey - 0.3, 1);
      }
    }

    // 9. Strong dark Akita nose & calm gentle mouth line
    ellipse(CX, hy + 6.5, 5.2, 3.6, (x, y, u, v) => (u < -0.2 && v < -0.2) ? 1 : 2, false);
    drawLine(CX, hy + 10, CX, hy + 13.5, 1.5, 2, false);
    drawLine(CX, hy + 13.5, CX - 5.5, hy + 12, 1.6, 2, false);
    drawLine(CX, hy + 13.5, CX + 5.5, hy + 12, 1.6, 2, false);

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_akita_dog_mono;
},
function(){
const ani_dalmatian_dog_mono = (() => {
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
  function drawSpotInTmp(cx, cy, rx, ry, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        if (lx * lx + ly * ly <= 1.0) {
          const xi = Math.round(cx + dx), yi = Math.round(cy + dy);
          if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4 && tmp[yi * N + xi] === 1) {
            tmp[yi * N + xi] = 2;
          }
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
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = f * Math.PI * 2 / 24;
    const wag = Math.sin(ph) * 9;
    const stepL = Math.max(0, Math.sin(ph)) * 6.5;
    const stepR = Math.max(0, Math.sin(ph + Math.PI)) * 6.5;
    const headBob = Math.sin(ph * 2) * 1.8;

    buf.fill(0);

    // 1. Long slender athletic spotted tail wagging high and merrily!
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const bx = (1 - t) * (1 - t) * 44 + 2 * (1 - t) * t * 25 + t * t * (28 + wag);
      const by = (1 - t) * (1 - t) * 79 + 2 * (1 - t) * t * 62 + t * t * (34 + Math.abs(wag) * 0.25);
      const r = 5.4 - t * 2.1;
      ellipse(bx, by, r, r, (x, y) => {
        if ((t > 0.25 && t < 0.4) || (t > 0.68 && t < 0.85)) return 2;
        return 1;
      });
    }
    flushOutline(2.3, 12, 24, 54, 92);

    // 2. Far-side legs (softly shaded under body)
    drawCapsule(52, 92, 46 - stepR * 0.6, 129 - stepR * 0.5, 7.5, 4.8, (x, y, t) => {
      return bayer(x, y) < 0.16 + 0.14 * (1 - t) ? 2 : 1;
    });
    ellipse(49 - stepR * 0.6, 131 - stepR * 0.5, 7.5, 4.4, (x, y) => bayer(x, y) < 0.18 ? 2 : 1);
    drawCapsule(85, 86, 84 + stepL * 0.6, 130 - stepL * 0.5, 6.8, 4.6, (x, y, t) => {
      return bayer(x, y) < 0.16 + 0.14 * (1 - t) ? 2 : 1;
    });
    ellipse(88 + stepL * 0.6, 132 - stepL * 0.5, 7.5, 4.4, (x, y) => bayer(x, y) < 0.18 ? 2 : 1);
    drawSpotInTmp(50, 108, 4.2, 3.2, 0.3);
    drawSpotInTmp(85, 114, 3.8, 3.0, -0.2);
    flushOutline(2.3, 35, 78, 102, 140);

    // 3. Sleek bright-white athletic Dalmatian body merged smoothly with near legs!
    drawCapsule(50, 82, 87, 79, 14.5, 16.5, (x, y, t, v) => {
      return bayer(x, y) < 0.02 + 0.20 * Math.max(0, v - 0.38) ? 2 : 1;
    });
    // Neck arching gracefully up to head
    drawCapsule(88, 72, 98, 48 + headBob, 12.0, 9.8, (x, y, t, v) => {
      return bayer(x, y) < 0.02 + 0.14 * Math.max(0, v - 0.3) ? 2 : 1;
    });
    // Near-side legs drawn in the same flush layer so shoulders/hips flow organically!
    drawCapsule(51, 90, 56 + stepL * 0.4, 111 - stepL * 0.3, 10.5, 5.8, (x, y, t, v) => {
      return bayer(x, y) < 0.02 + 0.16 * Math.max(0, v - 0.4) ? 2 : 1;
    });
    drawCapsule(56 + stepL * 0.4, 111 - stepL * 0.3, 52 + stepL * 0.5, 134 - stepL * 0.6, 5.8, 4.6, () => 1);
    ellipse(56 + stepL * 0.5, 136 - stepL * 0.6, 8.2, 4.6, (x, y, u, v) => bayer(x, y) < 0.05 + 0.2 * v ? 2 : 1);
    drawCapsule(89, 88, 97 - stepR * 0.5, 134 - stepR * 0.6, 7.8, 4.8, () => 1);
    ellipse(101 - stepR * 0.5, 136 - stepR * 0.6, 8.4, 4.6, (x, y, u, v) => bayer(x, y) < 0.05 + 0.2 * v ? 2 : 1);
    // Crisp organic irregular Dalmatian spots across coat & legs!
    drawSpotInTmp(56, 75, 5.2, 4.1, 0.4);
    drawSpotInTmp(69, 82, 6.0, 4.5, -0.3);
    drawSpotInTmp(78, 71, 4.6, 3.8, 0.2);
    drawSpotInTmp(47, 86, 4.2, 4.8, 0.1);
    drawSpotInTmp(63, 71, 3.2, 2.8, -0.4);
    drawSpotInTmp(88, 84, 4.2, 3.5, 0.3);
    drawSpotInTmp(94, 59 + headBob * 0.5, 3.6, 2.9, 0.2);
    drawSpotInTmp(51, 98, 4.6, 3.8, 0.2);
    drawSpotInTmp(53 + stepL * 0.4, 121 - stepL * 0.4, 3.6, 3.2, -0.3);
    drawSpotInTmp(92, 104, 4.0, 3.5, 0.2);
    drawSpotInTmp(96 - stepR * 0.4, 122 - stepR * 0.5, 3.2, 2.8, 0.5);
    flushOutline(2.5, 30, 34, 118, 146);

    // 5. Bold dark cross-hatched collar with bright metallic circular ID tag!
    drawCapsule(82, 59 + headBob * 0.6, 104, 65 + headBob * 0.6, 4.8, 4.8, (x, y) => {
      return ((x + y) % 3 === 0) ? 1 : 2;
    });
    flushOutline(2.0, 76, 51, 112, 74);
    // Gleaming round dangling tag
    ellipse(103, 73 + headBob * 0.6, 5.2, 5.5, (x, y, u, v) => {
      if (Math.hypot(u + 0.25, v + 0.25) < 0.45) return 1;
      return bayer(x, y) < 0.24 + 0.35 * Math.max(0, u + v) ? 2 : 1;
    });
    flushOutline(1.9, 96, 65, 111, 82);

    // 6. Stylish sculpted Dalmatian head & snout facing right!
    const hx = 104, hy = 45 + headBob;
    ellipse(hx, hy, 15.5, 13.5, (x, y, u, v) => bayer(x, y) < 0.02 + 0.14 * Math.max(0, v - 0.35) ? 2 : 1);
    drawCapsule(hx + 6, hy + 2, hx + 26, hy + 6, 8.2, 6.2, (x, y, t, v) => bayer(x, y) < 0.02 + 0.16 * Math.max(0, v - 0.35) ? 2 : 1);
    drawSpotInTmp(hx - 2, hy - 6, 5.0, 4.0, -0.2);
    drawSpotInTmp(hx + 11, hy - 2, 3.2, 2.8, 0.3);
    flushOutline(2.5, 85, 28 + headBob, 140, 64 + headBob);

    // 7. Floppy dark-spotted Dalmatian ear
    drawCapsule(hx - 6, hy - 3, hx - 12, hy + 16, 7.6, 6.2, (x, y, t) => {
      return (t < 0.38 || t > 0.72) ? 2 : (bayer(x, y) < 0.86 ? 2 : 1);
    });
    flushOutline(2.2, 82, 32 + headBob, 108, 70 + headBob);

    // 8. Expressive dark eye, sharp nose & happy smile!
    ellipse(hx + 7, hy - 2, 3.4, 3.6, () => 2, false);
    put(hx + 6, hy - 3, 1);
    ellipse(hx + 27, hy + 4.5, 4.2, 3.2, (x, y, u, v) => (u < -0.25 && v < -0.25) ? 1 : 2, false);
    // Crisp smiling jaw line
    put(hx + 21, hy + 10, 2); put(hx + 19, hy + 10.5, 2); put(hx + 17, hy + 10, 2);
    put(hx + 15, hy + 9, 2);

    // Sparkle glint on collar tag every loop peak
    if (f >= 10 && f <= 15) {
      const r = f <= 12 ? f - 9 : 16 - f;
      for (let i = -r; i <= r; i++) {
        put(103 + i, 67 + i * 0, 2);
        put(103, 67 + i, 2);
      }
      put(103, 67, 1);
    }

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_dalmatian_dog_mono;
},
function(){
const ani_pug_dog_mono = (() => {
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
  function rotP(x, y, cx, cy, ca, sa) {
    const dx = x - cx, dy = y - cy;
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }

  // Bake static plump fawn body & paws once for super fast rendering!
  const CX = 84;
  function buildBody() {
    buf.fill(0);
    tmp.fill(0);
    ellipse(CX - 25, 114, 19, 22, (x, y, u, v) => bayer(x, y) < 0.14 + 0.24 * Math.max(0, v) + 0.1 * Math.max(0, -u) ? 2 : 1);
    ellipse(CX + 25, 114, 19, 22, (x, y, u, v) => bayer(x, y) < 0.16 + 0.26 * Math.max(0, v) + 0.12 * Math.max(0, u) ? 2 : 1);
    flushOutline(2.5, 36, 88, 132, 142);

    ellipse(CX, 106, 33, 28, (x, y, u, v) => {
      let dark = 0.12 + 0.24 * Math.max(0, v - 0.1) + 0.16 * Math.abs(u);
      if (y < 90) dark += 0.22;
      return bayer(x, y) < dark ? 2 : 1;
    });
    drawLine(CX - 24, 92, CX - 11, 96, 1.4, 2, true);
    drawLine(CX + 24, 92, CX + 11, 96, 1.4, 2, true);
    flushOutline(2.6, 46, 72, 122, 140);

    for (const side of [-1, 1]) {
      const lx = CX + side * 16;
      ellipse(lx, 118, 10.2, 17, (x, y, u, v) => bayer(x, y) < 0.12 + 0.22 * Math.max(0, u * side) ? 2 : 1);
      ellipse(lx + side * 1.2, 135, 11.6, 6.8, (x, y, u, v) => bayer(x, y) < 0.22 + 0.26 * Math.max(0, v) ? 2 : 1);
      drawLine(lx + side * 1.2 - 3.6, 133, lx + side * 1.2 - 3.6, 139, 1.3, 2, true);
      drawLine(lx + side * 1.2 + 3.6, 133, lx + side * 1.2 + 3.6, 139, 1.3, 2, true);
    }
    flushOutline(2.4, 50, 96, 118, 145);
  }

  buildBody();
  const bodySnap = new Uint8Array(buf);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const tilt = Math.sin(ph) * 0.13;
    const pant = Math.abs(Math.sin(ph * 2)) * 2.0;
    const tailWiggle = Math.sin(ph * 3) * 2.2;
    const blink = (f === 32 || f === 33);

    buf.fill(0);
    tmp.fill(0);

    // 1. Tightly curled cinnamon-roll tail peeking on left!
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const a = t * Math.PI * 2.15;
      const r = 14.5 - t * 7.0;
      ellipse(37 + Math.cos(a) * r + tailWiggle * 0.4, 92 + Math.sin(a) * r, 6.6, 6.6,
        (x, y) => bayer(x, y) < 0.18 + 0.18 * (1 - t) ? 2 : 1);
    }
    flushOutline(2.4, 15, 68, 60, 116);
    put(38, 92, 2); put(37, 93, 2); put(36, 92, 2);

    // Composite baked fawn body!
    for (let i = 0; i < N * N; i++) if (bodySnap[i]) buf[i] = bodySnap[i];

    // 2. Tilting expressive Pug head with organic teardrop velvet muzzle mask!
    const PCX = CX, PCY = 60;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    for (const side of [-1, 1]) {
      for (let dy = -16; dy <= 24; dy += 1) {
        const t = (dy + 16) / 40;
        const w = 13.5 * Math.sin(t * Math.PI * 0.85 + 0.2) * (1 - 0.18 * t);
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          const lx = dx + t * 6;
          const [wx, wy] = rotP(PCX + side * (32 + lx), PCY - 12 + dy, PCX, PCY, ca, sa);
          putTmp(wx, wy, bayer(wx, wy) < (dx > w * 0.55 ? 0.55 : 0.90) ? 2 : 1);
        }
      }
    }
    flushOutline(2.5, 28, 22, 140, 96);

    for (let dy = -34; dy <= 34; dy++) {
      for (let dx = -42; dx <= 42; dx++) {
        const u = dx / 39, v = dy / 31.5;
        if (u * u + v * v > 1.0) continue;
        const [wx, wy] = rotP(PCX + dx, PCY + dy, PCX, PCY, ca, sa);
        // Natural soft pug muzzle mask (rounded dome around nose/mouth only, leaving fawn brow!)
        const inMuzzle = Math.pow(dx / 23, 2) + Math.pow((dy - 11) / 18, 2) < 1.0;
        const eyeRingL = Math.pow((dx + 17) / 10.5, 2) + Math.pow((dy + 1) / 10.0, 2) < 1.0;
        const eyeRingR = Math.pow((dx - 17) / 10.5, 2) + Math.pow((dy + 1) / 10.0, 2) < 1.0;
        if (inMuzzle || eyeRingL || eyeRingR) {
          let d = 0.88;
          if (Math.hypot(dx - 8, dy + 6) < 6 && ((Math.round(wx + wy) % 3) === 0)) d = 0.45;
          putTmp(wx, wy, bayer(wx, wy) < d ? 2 : 1);
        } else {
          const d = 0.12 + 0.22 * Math.max(0, v - 0.15) + 0.16 * Math.max(0, Math.abs(u) - 0.55);
          putTmp(wx, wy, bayer(wx, wy) < d ? 2 : 1);
        }
      }
    }
    // Adorable expressive fawn forehead wrinkles!
    for (const wy0 of [-19, -13]) {
      const [a0, b0] = rotP(PCX - 13, PCY + wy0, PCX, PCY, ca, sa);
      const [a1, b1] = rotP(PCX, PCY + wy0 - 3, PCX, PCY, ca, sa);
      const [a2, b2] = rotP(PCX + 13, PCY + wy0, PCX, PCY, ca, sa);
      drawLine(a0, b0, a1, b1, 2.0, 2, true);
      drawLine(a1, b1, a2, b2, 2.0, 2, true);
    }
    for (const side of [-1, 1]) {
      const [mx, my] = rotP(PCX + side * 29, PCY + 10, PCX, PCY, ca, sa);
      ellipse(mx, my, 1.9, 1.9, () => 2, true);
    }
    flushOutline(2.7, 36, 18, 132, 106);

    // Big glossy soulful Pug eyes framed crisply!
    for (const side of [-1, 1]) {
      const [ex, ey] = rotP(PCX + side * 17, PCY - 1, PCX, PCY, ca, sa);
      if (blink) {
        drawLine(ex - 5.5, ey, ex + 5.5, ey, 2.4, 1, false);
        drawLine(ex - 4.5, ey + 1, ex + 4.5, ey + 1, 1.8, 2, false);
      } else {
        ellipse(ex, ey, 7.8, 7.8, () => 1, false);
        ellipse(ex, ey, 6.4, 6.7, () => 2, false);
        ellipse(ex - 2.1, ey - 2.2, 2.3, 2.3, () => 1, false);
        put(ex + 2.3, ey + 2.2, 1);
      }
    }

    // Squishy nose & peeking panting tongue!
    const [nx, ny] = rotP(PCX, PCY + 8, PCX, PCY, ca, sa);
    ellipse(nx, ny - 1.2, 7.2, 4.4, () => 1, false);
    ellipse(nx, ny, 6.4, 4.1, (x, y, u, v) => (u < -0.25 && v < -0.25) ? 1 : 2, false);
    put(nx - 2.5, ny + 1, 1); put(nx + 2.5, ny + 1, 1);

    const [tx, ty] = rotP(PCX, PCY + 19 + pant * 0.5, PCX, PCY, ca, sa);
    ellipse(tx, ty, 4.6, 5.6, (x, y, u, v) => {
      if (Math.abs(u) < 0.16 && v < 0.5) return 2;
      return bayer(x, y) < 0.16 + 0.16 * v ? 2 : 1;
    }, true);
    flushOutline(1.8, tx - 9, ty - 9, tx + 9, ty + 9);

    const [mx0, my0] = rotP(PCX - 8, PCY + 13, PCX, PCY, ca, sa);
    const [mx1, my1] = rotP(PCX + 8, PCY + 13, PCX, PCY, ca, sa);
    drawLine(mx0, my0, mx1, my1, 1.3, 1, false);

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_pug_dog_mono;
}
]);
