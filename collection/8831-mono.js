window.pixelBatch("8831-mono",[
function(){
const ani_toy_poodle_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function puff(cx, cy, r, shade = 0.78) {
    // Cloud-like curly poodle puff with dark contour & lower crescent shadow
    const ir = Math.ceil(r + 2.4);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 2.0) continue;
        if (d > r) { plot(cx + dx, cy + dy, 1); continue; }
        const u = dx / r, v = dy / r;
        const lum = shade - Math.max(0, v - 0.15) * 0.36 - Math.max(0, u - 0.25) * 0.18;
        plot(cx + dx, cy + dy, dither(cx + dx, cy + dy) < clamp(lum, 0.34, 0.90) ? 2 : 1);
      }
    }
  }

  function puffCluster(puffs, shade = 0.78) {
    // Pass 1: ink silhouettes merged seamlessly
    for (const [x, y, r] of puffs) {
      const ir = Math.ceil(r + 2.2);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= (r + 2.1) * (r + 2.1)) plot(x + dx, y + dy, 1);
        }
      }
    }
    // Pass 2: plush textured apricot-feeling curls with subtle underside arcs
    for (const [x, y, r] of puffs) {
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            const u = dx / r, v = dy / r;
            let lum = shade - Math.max(0, v - 0.1) * 0.32 - Math.max(0, u - 0.2) * 0.16;
            if (v > 0.72 && d > r * 0.75) lum -= 0.18;
            plot(x + dx, cyRound(y + dy), dither(x + dx, y + dy) < clamp(lum, 0.30, 0.92) ? 2 : 1);
          }
        }
      }
    }
  }
  const cyRound = v => Math.round(v);

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const wag = Math.sin(ph * 4) * 5.0;
    const headShift = Math.sin(ph) * 2.2;
    const bob = Math.round(Math.sin(ph * 2) * 0.9);
    const blink = (f >= 29 && f <= 31);
    buf.fill(0);

    const cx = 82;
    // Tiny joyful puffball tail wagging briskly on left
    puffCluster([
      [44 + wag * 0.5, 96 - Math.abs(wag) * 0.45, 7.6],
      [40 + wag * 0.7, 92 - Math.abs(wag) * 0.65, 6.2]
    ], 0.80);

    // Rounded seated curly haunch & legs
    puffCluster([
      [58, 108, 14.5],
      [66, 114, 14.0],
      [79, 102 + bob, 16.5],
      [94, 112, 13.0]
    ], 0.75);

    // Fluffy leg columns + cute round puffball paw cuffs!
    puffCluster([
      [61, 122, 7.8],
      [62, 131, 8.6],
      [77, 122, 7.6],
      [78, 132, 8.4],
      [95, 121, 7.6],
      [96, 131, 8.4]
    ], 0.80);
    // Tiny paw toe ticks
    plot(60, 135, 1); plot(65, 135, 1);
    plot(76, 136, 1); plot(81, 136, 1);
    plot(94, 135, 1); plot(99, 135, 1);

    // Billowing chest pom-pom collar
    puffCluster([
      [73, 88 + bob, 12.2],
      [85, 86 + bob, 13.0],
      [97, 89 + bob, 11.2]
    ], 0.84);

    // Head cluster (shifts gently in playful tilt!)
    const hx = cx + headShift * 0.8;
    const hy = 54 + bob;

    // Lush drooping floppy curly ears framing the face!
    puffCluster([
      [hx - 24, hy + 2, 10.5],
      [hx - 27, hy + 13, 11.2],
      [hx - 24, hy + 24, 9.5],
      [hx + 24, hy + 2, 10.2],
      [hx + 27, hy + 13, 10.8],
      [hx + 24, hy + 24, 9.2]
    ], 0.72);

    // Round puffy crown afro & cheeks
    puffCluster([
      [hx - 12, hy - 18, 11.0],
      [hx, hy - 22, 12.8],
      [hx + 12, hy - 18, 11.0],
      [hx - 15, hy - 4, 12.0],
      [hx + 15, hy - 4, 12.0],
      [hx, hy - 4, 17.5],
      [hx - 12, hy + 10, 10.5],
      [hx + 12, hy + 10, 10.5]
    ], 0.82);

    // Soft bright plush curly muzzle sphere
    puff(hx + 2, hy + 9, 11.2, 0.90);

    // Small curl accent ticks on crown for adorable tactile fluff
    plot(hx - 6, hy - 20, 1); plot(hx - 5, hy - 21, 1);
    plot(hx + 7, hy - 19, 1); plot(hx + 8, hy - 18, 1);
    plot(hx - 1, hy - 15, 1); plot(hx, hy - 15, 1);

    // Round gleaming dark button eyes
    if (blink) {
      for (const ex of [hx - 7.5, hx + 10.5]) {
        for (let dx = -4; dx <= 4; dx++) {
          plot(ex + dx, hy + 1 + Math.round((dx * dx) / 8), 1);
        }
      }
    } else {
      disc(hx - 7.5, hy + 1, 4.3, 1);
      disc(hx - 8.7, hy - 0.5, 1.5, 2);
      disc(hx + 10.5, hy + 1, 4.3, 1);
      disc(hx + 9.3, hy - 0.5, 1.5, 2);
    }

    // Shiny dark button nose & sweet little smile
    disc(hx + 2, hy + 7.5, 3.6, 1);
    plot(hx + 0.8, hy + 6.3, 2);
    plot(hx + 2, hy + 11, 1);
    plot(hx + 2, hy + 12, 1);
    for (let dx = -4; dx <= 4; dx++) {
      const dy = dx === 0 ? 12 : (Math.abs(dx) < 3 ? 13 : 12);
      plot(hx + 2 + dx, hy + dy, 1);
    }

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_toy_poodle_mono;
},
function(){
const ani_golden_retriever_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function outlinedEll(cx, cy, rx, ry, fillFn) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.18) continue;
        if (d > 1.0) { plot(x, y, 1); continue; }
        plot(x, y, fillFn(x, y, u, v, d));
      }
    }
  }

  // Luminous soft golden long coat (warm bright Bayer halftone + fine feather ticks)
  function goldenCoat(x, y, u, v) {
    let lum = 0.84 - Math.max(0, v) * 0.16 - Math.max(0, u) * 0.08;
    if (v > 0.35 && ((x + y) % 7 === 0)) lum -= 0.16;
    return dither(x, y) < clamp(lum, 0.45, 0.94) ? 2 : 1;
  }

  function drawFeatheredTail(sway) {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = 58 - Math.sin(t * Math.PI * 0.88) * 32 - t * 6 + sway * t * t * 12;
      const y = 114 - t * 58 + Math.sin(t * Math.PI) * 5;
      const r = 6.8 + Math.sin(t * Math.PI * 0.9) * 3.8;
      pts.push([x, y, r]);
    }
    // Pass 1: ink contour
    for (const [x, y, r] of pts) disc(x, y, r + 2.0, 1);
    // Pass 2: soft feathered fur strokes
    for (const [x, y, r] of pts) {
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const lum = (dx > r * 0.25 && dy > 0) ? 0.62 : 0.88;
            plot(x + dx, y + dy, dither(x + dx, y + dy) < lum ? 2 : 1);
          }
        }
      }
    }
  }

  function drawFloppyEar(cx, cy, tilt) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let y = Math.floor(cy - 18); y <= Math.ceil(cy + 20); y++) {
      for (let x = Math.floor(cx - 14); x <= Math.ceil(cx + 14); x++) {
        const rx = (x - cx) * ca + (y - cy) * sa;
        const ry = -(x - cx) * sa + (y - cy) * ca;
        const t = clamp((ry + 14) / 28, 0, 1);
        const w = 9.5 + Math.sin(t * Math.PI) * 2.5;
        const d = (rx / w) ** 2 + (ry / 15.5) ** 2;
        if (d > 1.24) continue;
        if (d > 1.0) { plot(x, y, 1); continue; }
        // Slightly richer shaded velvety floppy ear tone
        const lum = 0.68 - t * 0.14 - (rx > 2 ? 0.14 : 0);
        plot(x, y, dither(x, y) < clamp(lum, 0.34, 0.84) ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph);
    const earSwing = Math.sin(ph + 0.5) * 0.08;
    const breath = Math.round(Math.sin(ph * 2) * 0.8);
    const pant = Math.sin(ph * 4) * 1.1;
    const blink = (f >= 34 && f <= 36);
    buf.fill(0);

    // Wide sweeping plumed golden tail behind left
    drawFeatheredTail(sway);

    // Seated sturdy golden torso & haunches
    outlinedEll(74, 102 + breath, 28, 29, goldenCoat);
    outlinedEll(58, 112, 16, 20, goldenCoat);
    // Crisp feathered thigh divider curve
    for (let y = 104; y <= 125; y++) {
      if (y % 2 === 0) plot(Math.round(62 - Math.sin((y - 104) * 0.14) * 2), y, 1);
    }

    // Lush soft feathered chest ruff
    outlinedEll(92, 92 + breath, 16, 17, (x, y, u, v) => {
      const lum = 0.94 - (v > 0.5 ? 0.2 : 0) - (u > 0.55 ? 0.1 : 0);
      return dither(x, y) < lum ? 2 : 1;
    });

    // Sturdy straight forelegs & rounded golden paws
    outlinedEll(78, 121, 8.6, 15, goldenCoat);
    outlinedEll(95, 121, 8.6, 15, goldenCoat);
    outlinedEll(81, 134, 9.6, 5.2, () => 2);
    outlinedEll(98, 134, 9.6, 5.2, () => 2);
    plot(83, 135, 1); plot(86, 135, 1);
    plot(100, 135, 1); plot(103, 135, 1);

    // Far floppy ear behind crown
    drawFloppyEar(111, 56 + breath, -0.18 - earSwing);

    // Gentle friendly broad golden retriever head
    outlinedEll(95, 56 + breath, 24.5, 22.5, goldenCoat);
    // Near floppy drooping ear swinging gently
    drawFloppyEar(74, 58 + breath, 0.22 + earSwing);

    // Broad warm smiling muzzle extending slightly right
    outlinedEll(114, 61 + breath, 14.5, 10.5, (x, y, u, v) => (v > 0.65 && dither(x, y) < 0.28 ? 1 : 2));
    // Blend muzzle seamlessly into cheek
    for (let y = 54 + breath; y <= 69 + breath; y++) {
      for (let x = 99; x <= 110; x++) plot(x, y, dither(x, y) < 0.88 ? 2 : 1);
    }

    // Big glossy friendly dog nose
    disc(124.5, 55.5 + breath, 4.4, 1);
    plot(123.3, 54.0 + breath, 2); plot(124.2, 54.0 + breath, 2);

    // Happy wide smiling mouth & panting shaded tongue!
    for (let x = 103; x <= 122; x++) {
      const u = (x - 112.5) / 10;
      const my = Math.round(64.5 + breath - u * u * 1.4);
      plot(x, my, 1); plot(x, my + 1, 1);
    }
    outlinedEll(114, 71 + breath + pant * 0.6, 5.2, 6.2 + pant * 0.3, (x, y, u, v) => {
      if (Math.abs(u) < 0.14 && v < 0.45) return 1;
      return dither(x, y) < (v > 0.4 ? 0.42 : 0.62) ? 2 : 1;
    });

    // Warm dark gentle eyes
    if (blink) {
      for (let dx = -4; dx <= 4; dx++) {
        plot(92 + dx, 50 + breath + Math.round((dx * dx) / 8), 1);
        plot(107 + dx, 49 + breath + Math.round((dx * dx) / 8), 1);
      }
    } else {
      disc(92, 50 + breath, 3.8, 1);
      disc(90.8, 48.7 + breath, 1.3, 2);
      disc(107, 49 + breath, 3.5, 1);
      disc(105.9, 47.8 + breath, 1.2, 2);
    }

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_golden_retriever_mono;
},
function(){
const ani_chihuahua_dog_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function outlinedEll(cx, cy, rx, ry, fillFn) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.2) continue;
        if (d > 1.0) { plot(x, y, 1); continue; }
        plot(x, y, fillFn(x, y, u, v, d));
      }
    }
  }

  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const s1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const s2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const s3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const hasNeg = (s1 < 0) || (s2 < 0) || (s3 < 0);
    const hasPos = (s1 > 0) || (s2 > 0) || (s3 > 0);
    return !(hasNeg && hasPos);
  }

  function creamCoat(x, y, u, v) {
    // Delicate airy pale cream chihuahua fur (mostly crisp paper white)
    if (v > 0.55 || u > 0.58) {
      const sh = clamp((v - 0.45) * 0.42 + Math.max(0, u - 0.5) * 0.35, 0, 0.32);
      return dither(x, y) < 1 - sh ? 2 : 1;
    }
    return 2;
  }

  function drawBigEar(ax, ay, bx, by, tx, ty, side) {
    const minX = Math.floor(Math.min(ax, bx, tx) - 4);
    const maxX = Math.ceil(Math.max(ax, bx, tx) + 4);
    const minY = Math.floor(Math.min(ay, by, ty) - 4);
    const maxY = Math.ceil(Math.max(ay, by, ty) + 4);
    const W = maxX - minX + 1, H = maxY - minY + 1;
    const mask = new Uint8Array(W * H);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (inTri(x, y, ax, ay, bx, by, tx, ty)) mask[(y - minY) * W + (x - minX)] = 1;
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (mask[(y - minY) * W + (x - minX)]) { plot(x, y, 2); continue; }
        let hit = false;
        for (let oy = -2; oy <= 2 && !hit; oy++) {
          for (let ox = -2; ox <= 2 && !hit; ox++) {
            const nx = x + ox - minX, ny = y + oy - minY;
            if (nx >= 0 && ny >= 0 && nx < W && ny < H && ox * ox + oy * oy <= 5 && mask[ny * W + nx]) hit = true;
          }
        }
        if (hit) plot(x, y, 1);
      }
    }
    // Delicate inner concave ear shading (classic big Chihuahua ears!)
    const iax = ax * 0.72 + bx * 0.14 + tx * 0.14;
    const iay = ay * 0.72 + by * 0.14 + ty * 0.14;
    const ibx = bx * 0.72 + ax * 0.14 + tx * 0.14;
    const iby = by * 0.72 + ay * 0.14 + ty * 0.14;
    const itx = tx * 0.78 + (ax + bx) * 0.11;
    const ity = ty * 0.78 + (ay + by) * 0.11;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (inTri(x, y, iax, iay, ibx, iby, itx, ity)) {
          const lum = 0.68 - (side === 1 ? 0.06 : 0) + ((y - ity) / Math.max(1, iay - ity)) * 0.14;
          plot(x, y, dither(x, y) < clamp(lum, 0.46, 0.84) ? 2 : 1);
        }
      }
    }
  }

  function drawTail(wag) {
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const x = 62 - Math.sin(t * Math.PI * 0.92) * 26 + wag * t * t * 6.5;
      const y = 114 - t * 44 + Math.sin(t * Math.PI) * 3;
      const r = 4.8 - t * 0.8;
      pts.push([x, y, r]);
    }
    for (const [x, y, r] of pts) disc(x, y, r + 1.9, 1);
    for (const [x, y, r] of pts) disc(x, y, r, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const wag = Math.sin(ph * 4);
    const lFlick = (f >= 6 && f <= 13) ? Math.sin(((f - 6) / 7) * Math.PI) * 6 : 0;
    const rFlick = (f >= 24 && f <= 31) ? Math.sin(((f - 24) / 7) * Math.PI) * 5.5 : 0;
    const bob = Math.round(Math.sin(ph * 2) * 0.7);
    const blink = (f >= 36 && f <= 38);
    buf.fill(0);

    // Quick thin curving tail on left
    drawTail(wag);

    // Petite slender seated body
    outlinedEll(78, 108 + bob, 20.5, 22, creamCoat);
    outlinedEll(66, 114, 12.5, 16, creamCoat);
    // Dainty slim chest & front legs with sweet round paws
    outlinedEll(83, 120, 6.8, 14.5, creamCoat);
    outlinedEll(95, 120, 6.8, 14.5, creamCoat);
    outlinedEll(84, 134, 7.6, 4.8, () => 2);
    outlinedEll(96, 134, 7.6, 4.8, () => 2);
    plot(86, 135, 1); plot(98, 135, 1);
    // Smoothly connect chest into neck without harsh line
    for (let y = 84; y <= 106; y++) {
      for (let x = 76; x <= 91; x++) plot(x, y, 2);
    }

    // Huge iconic upright chihuahua ears with alternating playful flicks!
    drawBigEar(62, 54 + bob, 76, 38 + bob, 37 - lFlick * 0.6, 17 + lFlick, -1);
    drawBigEar(97, 39 + bob, 112, 53 + bob, 125 + rFlick * 0.5, 20 + rFlick, 1);

    // Domed adorable apple-head
    outlinedEll(89, 62 + bob, 26, 23, creamCoat);
    // Subtle forehead cream crown highlight
    outlinedEll(91, 71 + bob, 13.5, 8.8, () => 2);
    for (let x = 80; x <= 102; x++) plot(x, 62 + bob, 2);

    // Huge soulful glossy round Chihuahua eyes!
    if (blink) {
      for (const [ex, ey] of [[78, 61], [101, 61]]) {
        for (let dx = -6; dx <= 6; dx++) {
          plot(ex + dx, ey + bob + Math.round((dx * dx) / 11), 1);
          plot(ex + dx, ey + 1 + bob + Math.round((dx * dx) / 11), 1);
        }
      }
    } else {
      for (const [ex, ey, rx, ry] of [[78, 60, 7.6, 8.2], [102, 60, 7.4, 8.0]]) {
        disc(ex, ey + bob, rx + 0.4, 1);
        // Subtle glossy upper iris crescent
        disc(ex - 2.3, ey - 2.5 + bob, 2.5, 2);
        plot(ex + 2.4, ey + 2.6 + bob, 2);
        plot(ex + 2.0, ey + 2.2 + bob, 2);
        // Tiny rim twinkle dots
        plot(ex + 1.5, ey - 3.6 + bob, 2);
      }
    }

    // Dainty tiny black nose & sweet smile
    disc(91, 69 + bob, 2.7, 1);
    plot(90.2, 68 + bob, 2);
    plot(91, 72 + bob, 1);
    for (let dx = -5; dx <= 5; dx++) {
      const dy = dx === 0 ? 72 : (Math.abs(dx) < 3 ? 73.5 : 72);
      plot(91 + dx, dy + bob, 1);
    }

    // Subtle delicate blush stipples under big eyes
    for (const bx of [72, 108]) {
      plot(bx, 68 + bob, 1); plot(bx + 2, 68.5 + bob, 1);
    }

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_chihuahua_dog_mono;
},
function(){
const ani_dachshund_dog_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function seg(x0, y0, x1, y1, r, v) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, v);
    }
  }

  function tanTone(x, y, lum = 0.68) {
    return dither(x, y) < lum ? 2 : 1;
  }

  function drawLeg(x, topY, stepLift, isBack) {
    const ly = topY + 19 - stepLift;
    const lum = isBack ? 0.44 : 0.68;
    // Tapered short smooth Dachshund leg
    for (let y = Math.round(topY); y <= Math.round(ly); y++) {
      const t = (y - topY) / Math.max(1, ly - topY);
      const hw = 6.2 - t * 1.4;
      for (let x0 = Math.floor(x - hw - 1.5); x0 <= Math.ceil(x + hw + 1.5); x0++) {
        const dx = Math.abs(x0 - x);
        if (dx > hw + 1.3) continue;
        if (dx >= hw - 0.3) plot(x0, y, 1);
        else if (t > 0.38) plot(x0, y, tanTone(x0, y, lum));
        else plot(x0, y, 1);
      }
    }
    // Cute rounded forward paw
    for (let dy = -3.8; dy <= 3.8; dy += 0.5) {
      for (let dx = -4.5; dx <= 8.2; dx += 0.5) {
        const d = ((dx - 1.8) / 6.2) * ((dx - 1.8) / 6.2) + (dy / 3.8) * (dy / 3.8);
        if (d > 1.3) continue;
        if (d > 0.94) plot(x + dx, ly + dy, 1);
        else plot(x + dx, ly + dy, tanTone(x + dx, ly + dy, lum + 0.08));
      }
    }
    plot(x + 3.5, ly + 1, 1);
    plot(x + 5.5, ly + 1, 1);
  }

  function drawOrganicBody(bob) {
    // Smooth spine capsule from rounded rump (x=36) to deep chest (x=104)
    const pts = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const x = 35 + t * 67;
      // Subtle graceful dip along middle back, fuller chest in front
      const y = 84 - bob + Math.sin(t * Math.PI) * 1.5 - (t > 0.7 ? (t - 0.7) * 5 : 0);
      const r = 15.2 + Math.sin(t * Math.PI * 0.85) * 1.2 + (t > 0.65 ? (t - 0.65) * 8.5 : 0);
      pts.push([x, y, r, t]);
    }
    for (const [x, y, r] of pts) disc(x, y, r, 1);
    // Warm tan underside trim & deep chest breast patch
    for (const [x, y, r, t] of pts) {
      const ir = Math.ceil(r - 1.5);
      for (let dy = 0; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= (r - 1.5) * (r - 1.5)) {
            if (dy > r * 0.44 || (t > 0.86 && dx > r * 0.08)) {
              plot(x + dx, y + dy, tanTone(x + dx, y + dy, 0.68));
            }
          }
        }
      }
    }
    // Curved sculptural sheen highlights along sleek black back & rump (organic!)
    for (let x = 42; x <= 90; x++) {
      const t = (x - 42) / 48;
      const hy = Math.round(72.5 - bob + Math.sin(t * Math.PI) * 1.6);
      if (x % 2 === 0 && (x < 72 || x > 76)) plot(x, hy, 2);
      if (x % 4 === 0 && x > 45 && x < 85) plot(x, hy + 2, 2);
    }
    // Rump curve sheen arc
    for (let i = 0; i < 6; i++) plot(26 + i * 0.5, 76 + i * 1.6 - bob, i % 2 === 0 ? 2 : 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const stepA = Math.max(0, Math.sin(ph * 4)) * 5.0;
    const stepB = Math.max(0, -Math.sin(ph * 4)) * 5.0;
    const bodyBob = Math.round(Math.abs(Math.sin(ph * 4)) * 1.3);
    const tailWag = Math.sin(ph * 4) * 7.2;
    const earBob = Math.sin(ph * 4 + 0.8) * 1.6;
    const blink = (f >= 30 && f <= 32);
    buf.fill(0);

    // Cheerful tapered tail wagging briskly on left
    for (let i = 0; i <= 15; i++) {
      const t = i / 15;
      const tx = 31 - t * 18;
      const ty = 78 - bodyBob - t * 14 + tailWag * t;
      const r = 4.5 - t * 1.9;
      disc(tx, ty, r + 0.8, 1);
      if (t < 0.72 && r > 2.2) plot(tx, ty + 1, tanTone(tx, ty, 0.55));
    }

    // Far legs (trotting)
    drawLeg(45, 96 - bodyBob, stepB, true);
    drawLeg(93, 96 - bodyBob, stepA, true);

    drawOrganicBody(bodyBob);

    // Near legs (trotting alternating!)
    drawLeg(54, 98 - bodyBob, stepA, false);
    drawLeg(101, 98 - bodyBob, stepB, false);

    // Arched proud neck seamlessly joining shoulders to head
    seg(98, 82 - bodyBob, 108, 60 - bodyBob, 11.4, 1);
    // Tan chest glow along front curve of neck
    for (let y = 66 - bodyBob; y <= 92 - bodyBob; y++) {
      const t = (y - (66 - bodyBob)) / 26;
      const cx = 109 - t * 2 + Math.sin(t * Math.PI) * 3;
      for (let dx = 0; dx <= 7.5; dx++) {
        if (dx < 5.5) plot(cx + dx, y, tanTone(cx + dx, y, 0.72));
      }
    }

    // Smooth rounded Dachshund skull
    for (let y = 46 - bodyBob; y <= 73 - bodyBob; y++) {
      for (let x = 94; x <= 122; x++) {
        const u = (x - 109) / 14.5;
        const v = (y - (59 - bodyBob)) / 13.0;
        if (u * u + v * v <= 1.0) {
          if (v > 0.34 && u > -0.1) plot(x, y, tanTone(x, y, 0.74));
          else plot(x, y, 1);
        }
      }
    }
    // Crown sheen ticks
    plot(106, 49 - bodyBob, 2); plot(109, 49 - bodyBob, 2); plot(112, 50 - bodyBob, 2);

    // Smooth gracefully tapered long snout projecting right (using discs for round silky form!)
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const sx = 115 + t * 24;
      const sy = 60.5 - bodyBob + t * 1.4;
      const r = 8.4 - t * 3.0;
      disc(sx, sy, r, 1);
    }
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const sx = 115 + t * 21;
      const sy = 64.2 - bodyBob + t * 0.4;
      const r = 4.6 - t * 1.8;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) plot(sx + dx, sy + dy, tanTone(sx + dx, sy + dy, 0.76));
        }
      }
    }
    // Crisp snout bridge highlight
    for (let x = 118; x <= 134; x += 2) plot(x, Math.round(54.5 - bodyBob + (x - 118) * 0.17), 2);
    // Shiny nose tip
    disc(140, 61 - bodyBob, 3.8, 1);
    plot(139, 59.7 - bodyBob, 2);

    // Classic cute Dachshund tan eyebrow pip + bright eye
    disc(115, 52.5 - bodyBob, 2.2, 2);
    if (blink) {
      for (let dx = -3; dx <= 3; dx++) plot(116 + dx, 57 - bodyBob, 2);
    } else {
      disc(116.5, 57 - bodyBob, 3.4, 1);
      plot(115.2, 55.6 - bodyBob, 2);
      plot(116.1, 55.4 - bodyBob, 2);
      plot(118.4, 58.6 - bodyBob, 2);
    }
    // Sweet gentle muzzle smile line
    for (let x = 120; x <= 136; x++) plot(x, Math.round(65.5 - bodyBob + (x < 124 ? -0.8 : 0)), 1);

    // Long velvety drooping Dachshund ear with organic curve & white rim separator
    const ex = 100.5, ey = 69 - bodyBob + earBob * 0.6;
    for (let y = Math.floor(ey - 17); y <= Math.ceil(ey + 19); y++) {
      for (let x = Math.floor(ex - 11); x <= Math.ceil(ex + 11); x++) {
        const t = (y - (ey - 17)) / 36;
        const hw = 7.4 + Math.sin(t * Math.PI) * 2.6;
        const u = (x - (ex - t * 2.0)) / hw;
        const v = (y - ey) / 16.8;
        if (u * u + v * v <= 1.0) {
          plot(x, y, (u < -0.35 && v < 0.25 && ((x + y) % 3 === 0)) ? 2 : 1);
        }
      }
    }
    // Crisp white separator line along front edge of velvety ear
    for (let y = Math.round(ey - 10); y <= Math.round(ey + 9); y++) {
      const t = (y - (ey - 17)) / 36;
      plot(Math.round(ex - t * 2.0 + 7.2 + Math.sin(t * Math.PI) * 1.8), y, 2);
    }

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_dachshund_dog_mono;
},
function(){
const ani_husky_dog_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function outlinedEll(cx, cy, rx, ry, fillFn) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.2) continue;
        if (d > 1.0) { plot(x, y, 1); continue; }
        plot(x, y, fillFn(x, y, u, v, d));
      }
    }
  }

  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const s1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const s2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const s3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const hasNeg = (s1 < 0) || (s2 < 0) || (s3 < 0);
    const hasPos = (s1 > 0) || (s2 > 0) || (s3 > 0);
    return !(hasNeg && hasPos);
  }

  // Sharp charcoal-grey wolf coat for authentic Siberian Husky contrast
  function slateGrey(x, y, u, v) {
    const lum = 0.34 - Math.max(0, v) * 0.12 - Math.max(0, u) * 0.08;
    return dither(x, y) < clamp(lum, 0.14, 0.48) ? 2 : 1;
  }

  function drawBushyTail(sway) {
    const pts = [];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      const x = 54 - Math.sin(t * Math.PI * 0.85) * 30 - t * 3 + sway * t * t * 7;
      const y = 114 - t * 56 + Math.sin(t * Math.PI * 1.1) * 4;
      const r = 8.4 + Math.sin(t * Math.PI * 0.82) * 3.8;
      pts.push([x, y, r, t]);
    }
    for (const [x, y, r] of pts) disc(x, y, r + 2.2, 1);
    for (const [x, y, r, t] of pts) {
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            // Husky tail: grey outer back edge, crisp snowy white tip & underside!
            const isWhite = (t > 0.72 || dx < -r * 0.12);
            plot(x + dx, y + dy, isWhite ? 2 : slateGrey(x + dx, y + dy, 0.3, 0.2));
          }
        }
      }
    }
  }

  function drawEar(ax, ay, bx, by, tx, ty) {
    const minX = Math.floor(Math.min(ax, bx, tx) - 4);
    const maxX = Math.ceil(Math.max(ax, bx, tx) + 4);
    const minY = Math.floor(Math.min(ay, by, ty) - 4);
    const maxY = Math.ceil(Math.max(ay, by, ty) + 4);
    const W = maxX - minX + 1, H = maxY - minY + 1;
    const mask = new Uint8Array(W * H);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (inTri(x, y, ax, ay, bx, by, tx, ty)) mask[(y - minY) * W + (x - minX)] = 1;
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (mask[(y - minY) * W + (x - minX)]) {
          plot(x, y, slateGrey(x, y, 0.2, 0.2));
          continue;
        }
        let hit = false;
        for (let oy = -2; oy <= 2 && !hit; oy++) {
          for (let ox = -2; ox <= 2 && !hit; ox++) {
            const nx = x + ox - minX, ny = y + oy - minY;
            if (nx >= 0 && ny >= 0 && nx < W && ny < H && ox * ox + oy * oy <= 5 && mask[ny * W + nx]) hit = true;
          }
        }
        if (hit) plot(x, y, 1);
      }
    }
    // Crisp bright white triangular inner ear fur
    const iax = ax * 0.72 + bx * 0.14 + tx * 0.14;
    const iay = ay * 0.72 + by * 0.14 + ty * 0.14;
    const ibx = bx * 0.72 + ax * 0.14 + tx * 0.14;
    const iby = by * 0.72 + ay * 0.14 + ty * 0.14;
    const itx = tx * 0.74 + (ax + bx) * 0.13;
    const ity = ty * 0.74 + (ay + by) * 0.13;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (inTri(x, y, iax, iay, ibx, iby, itx, ity)) plot(x, y, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph);
    const breath = Math.round(Math.sin(ph * 2) * 0.7);
    const earTwitch = (f >= 16 && f <= 22) ? Math.sin(((f - 16) / 6) * Math.PI) * 5.0 : 0;
    const blink = (f >= 36 && f <= 38);
    buf.fill(0);

    drawBushyTail(sway);

    // Dignified seated body: dark grey saddle back + snowy white belly & chest!
    outlinedEll(68, 102 + breath, 27, 29, (x, y, u, v) => {
      if (u > 0.08 || v > 0.56) return 2;
      return slateGrey(x, y, u, v);
    });
    outlinedEll(54, 113, 15, 20, (x, y, u, v) => (v > 0.45 ? 2 : slateGrey(x, y, u, v)));
    outlinedEll(84, 93 + breath, 15, 17, () => 2);

    outlinedEll(70, 121, 8.2, 15, () => 2);
    outlinedEll(88, 121, 8.2, 15, () => 2);
    outlinedEll(73, 134, 9.2, 5.0, () => 2);
    outlinedEll(91, 134, 9.2, 5.0, () => 2);
    plot(75, 135, 1); plot(78, 135, 1);
    plot(93, 135, 1); plot(96, 135, 1);
    for (let y = 104; y <= 125; y++) {
      if (y % 2 === 0) plot(Math.round(59 - Math.sin((y - 104) * 0.14) * 2), y, 1);
    }

    drawEar(64, 41 + breath, 79, 35 + breath, 66 - earTwitch * 0.4, 16 + earTwitch);
    drawEar(89, 35 + breath, 102, 42 + breath, 101, 18 + breath);

    // Classic Siberian Husky facial mask: smooth dark cap dipping into a sleek V peak between eyes!
    outlinedEll(84, 56 + breath, 23, 21.5, (x, y, u, v) => {
      // Smooth curved widow's peak separating crisp white cheek/brow arches
      const peakLine = -0.05 - Math.abs(u - 0.16) * 0.92;
      const whiteBlaze = Math.abs(u - 0.16) < 0.14 && v > -0.58;
      if (v > peakLine || whiteBlaze) {
        // Subtle eyebrow dark pips over bright eyes
        const browL = ((u + 0.16) / 0.16) ** 2 + ((v + 0.36) / 0.11) ** 2 < 1.0;
        const browR = ((u - 0.50) / 0.15) ** 2 + ((v + 0.36) / 0.11) ** 2 < 1.0;
        if ((browL || browR) && v < -0.24) return slateGrey(x, y, u, v);
        return 2;
      }
      return slateGrey(x, y, u, v);
    });
    outlinedEll(64, 63 + breath, 7.0, 6.0, () => 2);
    for (let y = 58 + breath; y <= 67 + breath; y++) {
      for (let x = 64; x <= 74; x++) plot(x, y, 2);
    }

    outlinedEll(106, 62 + breath, 13.5, 9.0, (x, y, u, v) => (v > 0.65 && dither(x, y) < 0.25 ? 1 : 2));
    for (let y = 55 + breath; y <= 68 + breath; y++) {
      for (let x = 92; x <= 103; x++) plot(x, y, 2);
    }
    for (let x = 96; x <= 112; x++) plot(x, 54 + breath, dither(x, 54) < 0.45 ? 1 : 2);

    disc(116, 57.5 + breath, 3.8, 1);
    plot(115, 56.2 + breath, 2);

    for (let x = 100; x <= 114; x++) plot(x, 65.5 + breath + (x < 103 ? -1 : 0), 1);

    if (blink) {
      for (const [ex, ey] of [[82, 52], [97, 52]]) {
        for (let dx = -4; dx <= 4; dx++) plot(ex + dx, ey + breath, 1);
      }
    } else {
      for (const [ex, ey] of [[82, 52], [97, 52]]) {
        disc(ex, ey + breath, 4.2, 1);
        disc(ex, ey + breath, 3.0, 2);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy >= 4 && dither(ex + dx, ey + dy) < 0.5) plot(ex + dx, ey + dy + breath, 1);
          }
        }
        disc(ex, ey + breath, 1.5, 1);
        plot(ex - 1, ey - 1 + breath, 2);
      }
    }

    for (let p = 0; p < 3; p++) {
      const t = ((f / 48) + p * 0.33) % 1;
      if (t > 0.88) continue;
      const bx = 122 + t * 17;
      const by = 58 + breath - t * 12 + Math.sin(t * 7 + p) * 2.2;
      const br = 2.6 + Math.sin(t * Math.PI) * 3.4;
      disc(bx, by, br + 1.2, 1);
      disc(bx, by, br, 2);
    }

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_husky_dog_mono;
},
function(){
const ani_cockatiel_bird_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function outlinedEll(cx, cy, rx, ry, fillFn) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.2) continue;
        if (d > 1.0) { plot(x, y, 1); continue; }
        plot(x, y, fillFn(x, y, u, v, d));
      }
    }
  }

  function seg(x0, y0, x1, y1, r, v) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, v);
    }
  }

  function drawCrestFeather(ax, ay, cx, cy, bx, by, w0) {
    // Graceful curving tapered crest plume (black outlined bright white/pale yellow!)
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const mt = 1 - t;
      const x = mt * mt * ax + 2 * mt * t * cx + t * t * bx;
      const y = mt * mt * ay + 2 * mt * t * cy + t * t * by;
      const r = Math.max(0.8, w0 * (1 - t * 0.85));
      pts.push([x, y, r]);
    }
    for (const [x, y, r] of pts) disc(x, y, r + 1.5, 1);
    for (const [x, y, r] of pts) disc(x, y, r, 2);
  }

  function drawBranch() {
    // Textured wooden perch branch slanting gently beneath cockatiel
    for (let x = 44; x <= 119; x++) {
      const t = (x - 44) / 75;
      const cy = 109 + Math.sin(t * Math.PI * 1.1) * 1.8 - (t - 0.5) * 4.5;
      const r = 5.4 - Math.sin(t * Math.PI) * 0.4;
      for (let y = Math.floor(cy - r - 2); y <= Math.ceil(cy + r + 2); y++) {
        const dy = y - cy;
        if (Math.abs(dy) > r + 1.8) continue;
        if (Math.abs(dy) > r) { plot(x, y, 1); continue; }
        // Bark woodcut hatching (darker bottom curve, light bark grain line on top)
        if (dy < -r * 0.35) plot(x, y, dither(x, y) < 0.72 ? 2 : 1);
        else if (dy > r * 0.45) plot(x, y, 1);
        else plot(x, y, ((x + y * 3) % 7 === 0) ? 2 : (dither(x, y) < 0.36 ? 2 : 1));
      }
    }
    // Rounded cut branch ends
    disc(44, 111, 5.2, 1); disc(44, 111, 3.3, 2); plot(44, 111, 1);
    disc(119, 107, 5.0, 1); disc(119, 107, 3.2, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    // Iconic rhythmic happy cockatiel head-bob!
    const bob = Math.round(Math.sin(ph * 4) * 3.8);
    const crestLift = Math.sin(ph * 4 - 0.6) * 5.0;
    const tailSway = Math.sin(ph * 2) * 3.5;
    const blink = (f >= 32 && f <= 34);
    buf.fill(0);

    // Long slender tapering tail feathers projecting cleanly down-left past perch!
    for (let k = 0; k < 2; k++) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const x = 68 - t * (34 - k * 7) + tailSway * t * t;
        const y = 96 + t * (41 - k * 4);
        const r = (5.4 - k * 0.9) * (1 - t * 0.62);
        pts.push([x, y, r]);
      }
      for (const [x, y, r] of pts) disc(x, y, r + 1.8, 1);
      for (const [x, y, r] of pts) {
        const ir = Math.ceil(r);
        for (let dy = -ir; dy <= ir; dy++) {
          for (let dx = -ir; dx <= ir; dx++) {
            if (dx * dx + dy * dy <= r * r) {
              plot(x + dx, y + dy, dither(x + dx, y + dy) < (k === 0 ? 0.52 : 0.72) ? 2 : 1);
            }
          }
        }
      }
    }

    drawBranch();

    // Plump soft cream cockatiel torso
    outlinedEll(79, 83 + Math.round(bob * 0.35), 18.5, 25.5, (x, y, u, v) => {
      // Soft clean snowy cream breast with delicate lower belly shade
      if (v > 0.55 || u < -0.55) {
        const sh = clamp((v - 0.45) * 0.55 + Math.max(0, -u - 0.4) * 0.35, 0, 0.38);
        return dither(x, y) < 1 - sh ? 2 : 1;
      }
      return 2;
    });

    // Folded layered grey wing with crisp white shoulder stripe & feather-barb hatching!
    for (let y = 66 + Math.round(bob * 0.35); y <= 104 + Math.round(bob * 0.35); y++) {
      const t = (y - (66 + bob * 0.35)) / 38;
      const cxW = 73 - t * 11;
      const hw = 10.5 * Math.sin(clamp(t, 0.05, 0.98) * Math.PI * 0.85) + 1.8;
      for (let x = Math.floor(cxW - hw - 2); x <= Math.ceil(cxW + hw + 2); x++) {
        const dx = Math.abs(x - cxW);
        if (dx > hw + 1.8) continue;
        if (dx >= hw) { plot(x, y, 1); continue; }
        // Crisp white leading edge wing stripe characteristic of cockatiels!
        if (x > cxW + hw * 0.35 && t > 0.15 && t < 0.72) {
          plot(x, y, 2);
        } else {
          // Fine diagonal feather-barb engraving lines
          const barb = ((x + y) % 5 === 0) ? 0.25 : 0.60 - t * 0.18;
          plot(x, y, dither(x, y) < clamp(barb, 0.16, 0.72) ? 2 : 1);
        }
      }
    }

    // Little curved gripping bird toes wrapped neatly around wooden perch
    for (const fx of [75, 86]) {
      for (let t = -1; t <= 1; t++) {
        seg(fx + t * 2.5, 102, fx + t * 2.8, 111, 1.3, 1);
        seg(fx + t * 2.5, 103, fx + t * 2.6, 109, 0.5, 2);
      }
    }

    // Tall sweeping iconic crest plumes rising dynamically!
    const hy = 51 + bob;
    drawCrestFeather(80, hy - 14, 73, hy - 29 - crestLift * 0.8, 61, hy - 33 - crestLift, 3.8);
    drawCrestFeather(83, hy - 15, 79, hy - 31 - crestLift * 0.7, 70, hy - 37 - crestLift * 0.9, 3.3);
    drawCrestFeather(86, hy - 14, 86, hy - 26 - crestLift * 0.5, 79, hy - 32 - crestLift * 0.6, 2.7);

    // Cute plump cockatiel head (bobbing happily!)
    outlinedEll(86, hy, 16.5, 15.8, (x, y, u, v) => {
      if (v > 0.62 && dither(x, y) < 0.2) return 1;
      return 2;
    });
    // Smooth neck bridge connecting bobbing head to torso
    for (let y = hy + 8; y <= 76; y++) {
      for (let x = 72; x <= 93; x++) plot(x, y, 2);
    }

    // Pointed hooked grey cockatiel beak facing right
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const bx = 99 + t * 11;
      const by = hy + 1 + t * t * 5.2;
      const r = 4.6 * (1 - t * 0.78);
      disc(bx, by, r + 1.2, 1);
    }
    for (let i = 0; i <= 11; i++) {
      const t = i / 11;
      const bx = 99 + t * 9.5;
      const by = hy + 0.5 + t * t * 4.5;
      const r = 3.2 * (1 - t * 0.78);
      disc(bx, by, r, dither(bx, by) < 0.62 ? 2 : 1);
    }
    // Lower mandible seam
    plot(102, hy + 4, 1); plot(104, hy + 5, 1);

    // Iconic bright round cheek blush patch (soft crisp stipple)
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.2) {
          plot(85 + dx, hy + 4 + dy, dither(85 + dx, hy + 4 + dy) < 0.48 ? 2 : 1);
        }
      }
    }

    // Glossy bright dark eye with crisp catchlight
    if (blink) {
      for (let dx = -3; dx <= 3; dx++) plot(93 + dx, hy - 3, 1);
    } else {
      disc(93.5, hy - 3.5, 3.2, 1);
      disc(92.4, hy - 4.7, 1.1, 2);
    }

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_cockatiel_bird_mono;
},
function(){
const ani_chipmunk_cute_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function outlinedEll(cx, cy, rx, ry, fillFn) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.2) continue;
        if (d > 1.0) { plot(x, y, 1); continue; }
        plot(x, y, fillFn(x, y, u, v, d));
      }
    }
  }

  function chipBrown(x, y, u, v) {
    const lum = 0.68 - Math.max(0, v) * 0.16 - Math.max(0, -u) * 0.10;
    return dither(x, y) < clamp(lum, 0.34, 0.82) ? 2 : 1;
  }

  function drawBushyTail(sway) {
    // Tall fluffy S-curved striped squirrel tail sweeping behind left
    const pts = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const x = 60 - Math.sin(t * Math.PI * 0.86) * 34 - t * 3 + sway * t * t * 9;
      const y = 118 - t * 86 + Math.sin(t * Math.PI) * 3;
      const fluff = Math.sin(t * Math.PI * 7) * 1.1;
      const r = 9.0 + Math.sin(t * Math.PI * 0.88) * 7.0 + fluff * 0.5;
      pts.push([x, y, r, t]);
    }
    for (const [x, y, r] of pts) disc(x, y, r + 2.2, 1);
    for (const [x, y, r] of pts) {
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            // Iconic chipmunk woodcut fur banding running along tail!
            const stripe = Math.abs(dx + r * 0.15) < r * 0.24 ? 0.16 : 0.66 - (dx / r) * 0.16;
            const furTick = ((dx + dy) % 5 === 0) ? 0.14 : 0;
            plot(x + dx, y + dy, dither(x + dx, y + dy) < clamp(stripe + furTick, 0.12, 0.88) ? 2 : 1);
          }
        }
      }
    }
  }

  function drawAcorn(cx, cy) {
    // Smooth gleaming acorn nut
    outlinedEll(cx + 1, cy + 4, 8.2, 9.6, (x, y, u, v) => {
      const lum = 0.72 - Math.max(0, u) * 0.22 - Math.max(0, v) * 0.2;
      if (u < -0.3 && v < -0.1) return 2;
      return dither(x, y) < clamp(lum, 0.22, 0.90) ? 2 : 1;
    });
    // Crisp checkered cross-hatched acorn cap!
    outlinedEll(cx, cy - 3.5, 9.8, 5.4, (x, y, u, v) => {
      const grid = ((x + y) % 3 === 0) || ((x - y + 100) % 3 === 0);
      return grid ? 1 : (v < 0 ? 2 : (dither(x, y) < 0.42 ? 2 : 1));
    });
    // Tiny acorn stem
    plot(cx - 1, cy - 10, 1); plot(cx, cy - 10, 1);
    plot(cx - 2, cy - 11, 1); plot(cx - 1, cy - 11, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph);
    // Cute rhythmic chewing/nibbling cycle (もぐもぐ!)
    const chew = Math.sin(ph * 6);
    const cheekPuff = 1.0 + Math.abs(chew) * 0.14;
    const acornLift = Math.round(chew * 1.6);
    const blink = (f >= 32 && f <= 34);
    buf.fill(0);

    drawBushyTail(sway);

    // Cute rounded hind foot resting right
    outlinedEll(83, 131, 12, 5.4, () => 2);
    plot(89, 132, 1); plot(92, 132, 1);

    // Plump seated chipmunk body with iconic crisp BLACK-WHITE-BLACK dorsal stripes!
    outlinedEll(72, 102, 24.5, 27, (x, y, u, v) => {
      // Creamy pale belly front right
      if (u > 0.35 && v > -0.25) return v > 0.7 && dither(x, y) < 0.2 ? 1 : 2;
      // Iconic curving chipmunk dorsal stripes along back!
      const sCurve = u - Math.sin(v * 1.5) * 0.18;
      if (sCurve < -0.52 && sCurve > -0.78) return 1;
      if (sCurve <= -0.32 && sCurve >= -0.52) return 2;
      if (sCurve < -0.10 && sCurve > -0.32) return 1;
      return chipBrown(x, y, u, v);
    });

    // Cute small rounded ears
    outlinedEll(76, 39, 7.2, 8.2, (x, y, u, v) => (u > 0 && v > -0.1 ? (dither(x, y) < 0.55 ? 2 : 1) : chipBrown(x, y, u, v)));
    outlinedEll(95, 38, 6.8, 7.6, (x, y, u, v) => (u < 0.1 && v > -0.1 ? (dither(x, y) < 0.52 ? 2 : 1) : chipBrown(x, y, u, v)));

    // Cute rounded chipmunk head with iconic dark cheek stripe framing (not hiding!) the eye
    outlinedEll(88, 59, 22, 19.5, (x, y, u, v) => {
      if (v > 0.22 && u > -0.2) return 2;
      // Classic chipmunk dark cheek stripe running along temple behind the eye
      if (Math.abs(v - 0.08) < 0.14 && u > -0.82 && u < -0.10) return 1;
      if (Math.abs(v + 0.12) < 0.11 && u > -0.78 && u < 0.05) return 2;
      return chipBrown(x, y, u, v);
    });

    // Extra adorable puffy stuffed cheek pouches (ぷっくり頬袋)!
    outlinedEll(96, 68, 12.8 * cheekPuff, 9.8 * cheekPuff, () => 2);
    outlinedEll(78, 67, 9.8 * cheekPuff, 8.2 * cheekPuff, (x, y, u, v) => (u < -0.4 && dither(x, y) < 0.35 ? 1 : 2));
    // Smooth cheek seam
    for (let y = 62; y <= 74; y++) {
      for (let x = 79; x <= 98; x++) plot(x, y, 2);
    }

    // Sweet tiny button nose & nibbling mouth
    disc(107, 61, 2.7, 1);
    plot(106.2, 60.2, 2);
    for (let dx = -2; dx <= 2; dx++) plot(103 + dx, 67 + (chew > 0 ? -1 : 0), 1);

    // Glossy bright dark eye framed with crisp cream ring halo so it pops!
    if (blink) {
      for (let dx = -4; dx <= 4; dx++) plot(95 + dx, 54, 1);
    } else {
      disc(96, 54, 5.8, 2);
      disc(96, 54, 4.4, 1);
      disc(94.6, 52.5, 1.5, 2);
      plot(97.5, 55.6, 2);
    }

    // Detailed cross-hatched acorn held snugly in front paws!
    const acY = 93 + acornLift;
    drawAcorn(105, acY);

    // Cute tiny front paws clasping either side of the acorn
    outlinedEll(92, acY + 2, 6.2, 4.8, () => 2);
    outlinedEll(104, acY + 7, 5.8, 4.2, () => 2);
    plot(95, acY + 1, 1); plot(95, acY + 3, 1);

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_chipmunk_cute_mono;
},
function(){
const ani_arctic_fox_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function outlinedEll(cx, cy, rx, ry, fillFn) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.2) continue;
        if (d > 1.0) { plot(x, y, 1); continue; }
        plot(x, y, fillFn(x, y, u, v, d));
      }
    }
  }

  // Ultra-clean snowy winter fur: pure bright white with delicate blue-shadow stippling underneath!
  function snowFur(x, y, u, v) {
    if (v > 0.52) {
      const sh = clamp((v - 0.45) * 0.62, 0, 0.34);
      return dither(x, y) < 1 - sh ? 2 : 1;
    }
    return 2;
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      plot(x0 + i, y0 - 1, 1); plot(x0 + i, y0 + 1, 1);
      plot(x0 - 1, y0 + i, 1); plot(x0 + 1, y0 + i, 1);
    }
    for (let i = -r + 1; i <= r - 1; i++) { plot(x0 + i, y0, 2); plot(x0, y0 + i, 2); }
    plot(x0, y0, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const tailBreath = Math.sin(ph) * 2.2;
    const earFlick = (f >= 18 && f <= 24) ? Math.sin(((f - 18) / 6) * Math.PI) * 3.5 : 0;
    const blink = (f >= 34 && f <= 36);
    buf.fill(0);

    // Back fluffy tail curl tucked up behind left flank
    outlinedEll(46, 86, 17, 23, (x, y, u, v) => {
      if (u < -0.52 || v > 0.55) return dither(x, y) < 0.72 ? 2 : 1;
      return 2;
    });

    // Cozy curled plush winter fox body
    outlinedEll(78, 97, 36, 26, snowFur);

    // Fluffy winter cheek & chest ruff
    outlinedEll(88, 81, 20, 14, snowFur);

    // Small rounded furry Arctic Fox ears (distinctly stubbier/rounder than red fox!)
    outlinedEll(64, 42 + earFlick * 0.6, 8.8, 11.2, () => 2);
    outlinedEll(64, 43 + earFlick * 0.6, 4.6, 6.2, (x, y) => (dither(x, y) < 0.54 ? 2 : 1));
    outlinedEll(96, 42, 8.6, 10.6, () => 2);
    outlinedEll(96, 43, 4.4, 5.8, (x, y) => (dither(x, y) < 0.54 ? 2 : 1));

    // Plush rounded Arctic Fox head with sweet winter cheek fluff
    outlinedEll(81, 61, 24.5, 20.5, (x, y, u, v) => {
      if (v > 0.68) return dither(x, y) < 0.76 ? 2 : 1;
      return 2;
    });
    // Fluffy side cheek ruffs
    outlinedEll(58, 65, 8.2, 7.2, () => 2);
    outlinedEll(104, 65, 8.2, 7.2, () => 2);
    for (let y = 58; y <= 71; y++) {
      for (let x = 60; x <= 102; x++) plot(x, y, 2);
    }

    // Sweet snowy muzzle
    outlinedEll(87, 68, 11.5, 7.8, () => 2);
    for (let x = 77; x <= 97; x++) plot(x, 60, 2);
    // Crisp dark button nose & serene gentle smile
    disc(89, 66.5, 3.2, 1);
    plot(88, 65.5, 2);
    for (let dx = -5; dx <= 5; dx++) {
      plot(88.5 + dx, 70 + (Math.abs(dx) < 3 && dx !== 0 ? 1 : 0), 1);
    }
    plot(88.5, 69, 1);

    // Gentle calm dark eyes
    if (blink) {
      for (const [ex, ey] of [[73, 59], [95, 59]]) {
        for (let dx = -4; dx <= 4; dx++) plot(ex + dx, ey + Math.round((dx * dx) / 9), 1);
      }
    } else {
      for (const [ex, ey] of [[73, 59], [95, 59]]) {
        disc(ex, ey, 3.9, 1);
        disc(ex - 1.3, ey - 1.4, 1.3, 2);
        plot(ex + 1.4, ey + 1.5, 2);
      }
    }

    // Ultra-lush oversized snow-puff tail sweeping smoothly right across front paws!
    const pts = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const x = 35 + t * 88;
      const y = 109 + Math.sin(t * Math.PI) * 14 - Math.pow(t - 0.5, 2) * 10 - tailBreath * Math.sin(t * Math.PI);
      const r = 10.5 + Math.sin(t * Math.PI * 0.9) * 8.2 + (t > 0.8 ? (1 - t) * 18 : 0);
      pts.push([x, y, Math.max(4.5, r), t]);
    }
    // Pass 1: crisp black ink contour separating fluffy blanket tail from body
    for (const [x, y, r] of pts) disc(x, y, r + 2.3, 1);
    // Pass 2: billowing snowy white tail with soft shadow stippling along bottom curve
    for (const [x, y, r, t] of pts) {
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const v = dy / r;
            let lum = 1.0;
            if (v > 0.42) lum = 0.84 - (v - 0.42) * 0.72;
            if (t > 0.82 && v > 0.1) lum -= 0.12;
            plot(x + dx, y + dy, dither(x + dx, y + dy) < lum ? 2 : 1);
          }
        }
      }
    }
    // Delicate fur-layer crescent ticks along cozy tail curve
    for (let x = 62; x <= 98; x += 12) {
      plot(x, 118 - tailBreath * 0.6, 1);
      plot(x + 1, 117 - tailBreath * 0.6, 1);
    }

    // Tiny frosty snow-sparkle motes drifting gently
    const s1y = 30 + ((f % 48) / 48) * 20;
    if (f < 42) drawStar(124 + Math.sin(ph) * 4, s1y, 2);
    const s2y = 26 + (((f + 24) % 48) / 48) * 22;
    drawStar(33 + Math.cos(ph) * 3, s2y, 2);

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_arctic_fox_mono;
},
function(){
const ani_snow_crab_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function drawTube(pts, r0, r1, lumBase = 0.62) {
    const samples = [];
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let i = 0; i <= steps; i++) {
        const gt = (s + i / steps) / (pts.length - 1);
        samples.push([x0 + (x1 - x0) * (i / steps), y0 + (y1 - y0) * (i / steps), r0 + (r1 - r0) * gt]);
      }
    }
    for (const [x, y, r] of samples) disc(x, y, r + 1.5, 1);
    for (const [x, y, r] of samples) {
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const lit = lumBase + (dy < -r * 0.2 ? 0.24 : -0.22);
            plot(x + dx, y + dy, dither(x + dx, y + dy) < clamp(lit, 0.14, 0.94) ? 2 : 1);
          }
        }
      }
    }
    // Crisp knuckle joint dot rings between segments
    for (let s = 1; s < pts.length - 1; s++) {
      const [jx, jy] = pts[s];
      disc(jx, jy, 1.3, 1);
    }
  }

  function drawClaw(side, snipAngle, bob) {
    // Articulated arm leading to raised pincer claw
    const ax = 78 + side * 24, ay = 68 + bob;
    const ex = 78 + side * 44, ey = 56 + bob;
    const cx = 78 + side * 37, cy = 38 + bob;
    drawTube([[ax, ay], [ex, ey], [cx, cy]], 4.4, 3.6, 0.56);

    // Big plump outer claw palm
    for (let y = Math.floor(cy - 14); y <= Math.ceil(cy + 12); y++) {
      for (let x = Math.floor(cx - 14); x <= Math.ceil(cx + 14); x++) {
        const u = (x - cx) / 10.5;
        const v = (y - (cy - 1)) / 10.0;
        const d = u * u + v * v;
        if (d > 1.24) continue;
        if (d > 1.0) { plot(x, y, 1); continue; }
        let lum = 0.62 - v * 0.26 - (side * u) * 0.14;
        if (u * side < -0.3 && v < -0.2) lum = 0.94;
        plot(x, y, dither(x, y) < clamp(lum, 0.18, 0.96) ? 2 : 1);
      }
    }
    // Two snipping pincer fingers!
    const open = 0.22 + snipAngle * 0.22;
    const fx = cx - side * 7, fy = cy - 9;
    drawTube([[cx - side * 2, cy - 8], [fx - side * 4, fy - 7 - open * 11]], 3.2, 1.1, 0.72);
    drawTube([[cx + side * 3, cy - 7], [cx + side * 1, cy - 17 - open * 6]], 2.8, 1.0, 0.52);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 1.6);
    const snip = Math.abs(Math.sin(ph * 4));
    buf.fill(0);

    // 4 pairs of graceful long slender jointed Snow Crab walking legs!
    const legSpecs = [
      { y0: 76, mx: 42, my: 65, kx: 60, ky: 74, ex: 66, ey: 96, phase: 0.0 },
      { y0: 84, mx: 44, my: 81, kx: 62, ky: 94, ex: 64, ey: 118, phase: 1.1 },
      { y0: 91, mx: 38, my: 98, kx: 52, ky: 114, ex: 50, ey: 133, phase: 2.2 },
      { y0: 96, mx: 28, my: 110, kx: 38, ky: 124, ex: 34, ey: 137, phase: 3.3 }
    ];
    for (const side of [-1, 1]) {
      for (const l of legSpecs) {
        const w = Math.sin(ph * 2 + l.phase + (side === 1 ? 0.6 : 0)) * 3.2;
        drawTube([
          [78 + side * 24, l.y0 + bob],
          [78 + side * l.mx, l.my + bob + w * 0.5],
          [78 + side * l.kx, l.ky + bob * 0.5 + w],
          [78 + side * l.ex, l.ey + w * 0.7]
        ], 3.8, 1.1, 0.58);
      }
    }

    // Two articulated raised front pincers snipping rhythmically!
    drawClaw(-1, snip, bob);
    drawClaw(1, snip, bob);

    // Sculpted rounded-pentagonal Snow Crab carapace shell!
    for (let y = 55 + bob; y <= 105 + bob; y++) {
      for (let x = 44; x <= 112; x++) {
        const u = (x - 78) / 31.0;
        const v = (y - (81 + bob)) / 21.5;
        // Subtle wider heart-rounded shoulders characteristic of zuwaigani
        const shoulder = v < 0 ? 1 + (0.14 * (1 - Math.abs(v))) : 1 - v * 0.15;
        const d = (u / shoulder) * (u / shoulder) + v * v;
        if (d > 1.18) continue;
        if (d > 1.0) { plot(x, y, 1); continue; }
        // Rich vermilion-feeling woodcut shell shading & gleaming specular curve!
        let lum = 0.56 - v * 0.28 - u * u * 0.18;
        if (Math.hypot(u + 0.34, v + 0.32) < 0.38) lum = 0.96;
        else if (Math.hypot(u - 0.32, v + 0.28) < 0.26) lum = 0.84;
        // Engraved dorsal crab carapace grooves (iconic H-shape ridges!)
        const groove = Math.abs(Math.abs(u) - 0.28 - Math.sin(v * 2.2) * 0.08) < 0.04 && Math.abs(v) < 0.56;
        const centerCross = Math.abs(v - 0.08) < 0.04 && Math.abs(u) < 0.28;
        if (groove || centerCross) lum = 0.10;
        // Subtle tiny shell bumps
        if (((x * 7 + y * 13) % 41 === 0) && d < 0.72) lum -= 0.22;
        plot(x, y, dither(x, y) < clamp(lum, 0.08, 0.98) ? 2 : 1);
      }
    }

    // Serrated front rostrum edge between stalked eyes
    for (let dx = -6; dx <= 6; dx += 3) {
      plot(78 + dx, 58 + bob, 1); plot(78 + dx, 57 + bob, 1);
    }
    // Cute stalked crab eyes peeking forward!
    for (const side of [-1, 1]) {
      const ex = 78 + side * 11, ey = 56 + bob;
      disc(ex, ey, 3.6, 1);
      disc(ex - side * 0.5, ey - 0.9, 1.3, 2);
      plot(ex, ey + 4, 1); plot(ex, ey + 5, 1);
    }

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_snow_crab_mono;
},
function(){
const ani_swallowtail_butterfly_mono = (() => {
  const DIM = 156;
  const PAPER = 0xfffbffff;
  const INK = 0xff1a1010;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);

  const BM4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function plot(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= DIM - 4 && iy <= DIM - 4) buf[iy * DIM + ix] = v;
  }

  function disc(cx, cy, r, v) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) plot(cx + dx, cy + dy, v);
      }
    }
  }

  function seg(x0, y0, x1, y1, r, v) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, v);
    }
  }

  function drawStar(cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(x0 + i, y0 - 1, 1); plot(x0 + i, y0 + 1, 1);
      plot(x0 - 1, y0 + i, 1); plot(x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(x0 + i, y0, 2); plot(x0, y0 + i, 2); }
  }

  // Evaluate wing pattern color in normalized right-wing space (u >= 0, v centered around 0)
  function sampleWing(u, v, sx, sy) {
    // 1. Forewing graceful sweeping triangular silhouette tilted upward-outward
    const vSweep = v + (u - 16) * 0.24;
    const fwNorm = ((u - 30) / 33) ** 2 + ((vSweep + 14) / 24) ** 2;
    const fwCut = (u < 4 && Math.abs(v + 8) > 12) ? 99 : 0;
    const inFore = fwNorm + fwCut <= 1.0 && v < 8 && u > 2 && (u > 14 || v < -2 - (14 - u) * 0.4);

    // 2. Scalloped swallowtail hindwing (lower lobe curving down to v=44)
    const hwScallop = Math.sin(Math.atan2(v - 18, u - 20) * 6.0) * 0.05;
    const hwNorm = ((u - 24) / 25) ** 2 + ((v - 19) / 25) ** 2 + hwScallop;
    const inHind = hwNorm <= 1.0 && v > -4 && u > 3;

    // 3. Unmistakable slender twin SWALLOWTAIL streamer tail projecting down-outward!
    let inTail = false;
    let tailRim = false;
    if (v >= 34 && v <= 59) {
      const t = (v - 34) / 25;
      const tailCx = 27 + t * 14;
      const tailHw = 4.2 * (1 - t * 0.62);
      const dx = Math.abs(u - tailCx);
      if (dx <= tailHw) inTail = true;
      else if (dx <= tailHw + 1.8) tailRim = true;
    }

    if (!inFore && !inHind && !inTail) {
      if (fwNorm <= 1.14 && v < 9 && u > 2 && (u > 14 || v < -2 - (14 - u) * 0.4)) return 1;
      if (hwNorm <= 1.16 && v > -4 && u > 3) return 1;
      if (tailRim) return 1;
      return 0;
    }

    if (inTail) return 1;

    // Iconic Japanese Swallowtail (アゲハチョウ) bold black veins & scalloped white margin spots!
    if (inFore) {
      // Dark outer margin border with bright crisp cream lunule spots
      if (fwNorm > 0.62) {
        const ang = Math.atan2(vSweep + 14, u - 30);
        const lun = Math.sin(ang * 9.0) > 0.35 && fwNorm > 0.70 && fwNorm < 0.90;
        return lun ? 2 : 1;
      }
      // Classic radiating crisp black veins fanning from thorax
      const rayAng = Math.atan2(v + 4, u - 4);
      const vein = Math.abs(Math.sin(rayAng * 6.5)) < 0.14;
      // Dark tiger bar crossing near base
      const tigerBar = u < 20 && Math.abs(v + 12 + u * 0.4) < 3.4;
      const bar2 = u > 12 && u < 30 && Math.abs(v + 24 + (u - 12) * 0.5) < 2.6;
      if (vein || tigerBar || bar2) return 1;
      // Pale creamy yellow wing field with soft delicate stipple near body
      return dither(sx, sy) < (u < 16 ? 0.72 : 0.94) ? 2 : 1;
    }

    // Hindwing patterns
    if (hwNorm > 0.60) {
      const ang = Math.atan2(v - 19, u - 24);
      // Ornate scalloped blue-feeling dark band with stippled shimmer + bright white lunules!
      const lun = Math.sin(ang * 8.0) > 0.38 && hwNorm > 0.72 && hwNorm < 0.92;
      if (lun) return 2;
      if (hwNorm < 0.74 && dither(sx, sy) < 0.38) return 2;
      return 1;
    }
    // Iconic bold ocellus / eyespot near inner lower hindwing corner!
    const oeDist = Math.hypot(u - 13.5, v - 31.5);
    if (oeDist < 5.6) {
      if (oeDist > 4.2) return 1;
      if (oeDist > 2.4) return dither(sx, sy) < 0.52 ? 2 : 1; // textured ring suggesting red/blue glow
      return oeDist < 1.2 ? 2 : 1;
    }
    // Classic radiating veins on hindwing
    const hAng = Math.atan2(v - 4, u - 4);
    const hVein = Math.abs(Math.sin(hAng * 5.8)) < 0.13;
    if (hVein) return 1;
    return dither(sx, sy) < (u < 12 ? 0.68 : 0.95) ? 2 : 1;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    // Graceful wing-flapping foreshortening & floating vertical drift!
    const flap = 0.42 + 0.58 * (0.5 + 0.5 * Math.cos(ph * 2));
    const lift = Math.round(Math.sin(ph * 2) * 5.0);
    buf.fill(0);

    const cx = 78;
    const cy = 77 + lift;

    // Render symmetrical left & right wings with smooth horizontal cosine foreshortening
    const maxW = Math.ceil(65 * flap) + 4;
    for (let y = cy - 48; y <= cy + 62; y++) {
      const v = y - cy;
      for (let x = cx - maxW; x <= cx + maxW; x++) {
        if (Math.abs(x - cx) < 3) continue;
        const u = Math.abs(x - cx) / flap;
        const c = sampleWing(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }

    // Long slender clubbed antennae curving gracefully out from head
    for (const side of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        pts.push([cx + side * (2 + t * 14), cy - 18 - t * 23 + t * t * 3]);
      }
      for (const [ax, ay] of pts) plot(ax, ay, 1);
      disc(cx + side * 16, cy - 38, 2.3, 1);
    }

    // Slender segmented dark swallowtail body & head
    disc(cx, cy - 16, 4.4, 1);
    plot(cx - 1.5, cy - 17, 2);
    for (let y = cy - 13; y <= cy + 25; y++) {
      const t = (y - (cy - 13)) / 38;
      const hw = t < 0.35 ? 4.6 : (4.4 - (t - 0.35) * 2.8);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const isSeg = (y - cy) % 5 === 0 && t > 0.35;
        plot(x, y, isSeg && x === cx ? 2 : (Math.abs(x - cx) > hw * 0.4 && x < cx ? (dither(x, y) < 0.3 ? 2 : 1) : 1));
      }
    }

    // Tiny floating sparkle fairy-dust motes placed clearly outside wingtips!
    const s1 = Math.max(0, Math.sin(ph));
    if (s1 > 0.35) drawStar(22, 24 + lift * 0.4, Math.round(s1 * 3.0));
    const s2 = Math.max(0, Math.sin(ph + 2.1));
    if (s2 > 0.35) drawStar(134, 24 - lift * 0.4, Math.round(s2 * 3.0));
    const s3 = Math.max(0, Math.sin(ph + 4.2));
    if (s3 > 0.35) drawStar(124, 126, Math.round(s3 * 2.8));

    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_swallowtail_butterfly_mono;
}
]);
