window.pixelBatch("9391-mono",[
function(){
const body_wink_eye_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function brushArc(pts, wFn, toneFn) {
    for (let i = 0; i < pts.length; i++) {
      const [px, py, t] = pts[i];
      const r = wFn(t);
      ell(px, py, r, r, (x, y, u, v) => toneFn(x, y, u, v, t));
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, toneFn) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const r = r0 + (r1 - r0) * t;
      ell(x, y, r, r, (px, py, u, v) => toneFn(px, py, u, v, t));
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);
    const ph = (t / FRAMES) * Math.PI * 2;
    const bounce = Math.sin(ph) * 0.5 + 0.5;
    const lift = bounce * 4.5;
    const squeeze = Math.sin(ph * 2) * 0.5 + 0.5;

    // 1. Soft airy rosy blush cheek patch beneath winking eye (delicate fading stipple, NO heavy dark ring!)
    const cheekY = 113 - lift * 0.35;
    for (let y = Math.floor(cheekY - 15); y <= Math.ceil(cheekY + 15); y++) {
      for (let x = 44; x <= 112; x++) {
        const u = (x - 78) / 34;
        const v = (y - cheekY) / 14;
        const r2 = u * u + v * v;
        if (r2 >= 1) continue;
        // Soft cloud-like stipple density peaking gently at mid-oval with crisp bright highlight core
        if (Math.hypot(u + 0.08, v + 0.16) < 0.34) {
          lpx(x, y, 2);
        } else {
          const density = (1 - r2) * 0.36;
          if (bayer(x, y) < density) lpx(x, y, 1);
          else if (r2 < 0.65) lpx(x, y, 2);
        }
      }
    }
    // Delicate diagonal cheek blush strokes inside soft stipple
    for (const ox of [-20, -11, 11, 20]) {
      seg(78 + ox - 2.5, cheekY + 3.5, 78 + ox + 2.5, cheekY - 3.5, 0.85, 0.85, () => 1);
    }
    flush(1);

    // 2. Expressive arched upper eyebrow (warm chestnut translated into textured woodcut stipple + white top highlight)
    const browPts = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const x = 35 + u * 86;
      const curve = Math.sin(u * Math.PI);
      const y = 52 - curve * 17 - lift * 0.95;
      browPts.push([x, y, u]);
    }
    brushArc(
      browPts,
      (u) => 2.5 + Math.sin(u * Math.PI) * 5.2,
      (x, y, u, v) => {
        if (v < -0.25) return 2; // bright sunlit brow crest
        if ((x + y * 2) % 4 === 0 && v < 0.4) return 2;
        return bayer(x, y) < 0.72 ? 1 : 2;
      }
    );
    flush(2);

    // 3. Delicate upper eyelid crease line
    const creasePts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const x = 44 + u * 68;
      const y = 69 - Math.sin(u * Math.PI) * 18 - lift * 0.6;
      creasePts.push([x, y, u]);
    }
    brushArc(
      creasePts,
      (u) => 1.0 + Math.sin(u * Math.PI) * 1.4,
      () => 1
    );
    flush(1);

    // 4. Bold joyful curved winking eye arc with expressive tapering eyelashes!
    const eyePts = [];
    for (let i = 0; i <= 70; i++) {
      const u = i / 70;
      const x = 24 + u * 108;
      const arch = Math.sin(u * Math.PI);
      const y = 94 - arch * (28 + squeeze * 3) - lift * 0.5;
      eyePts.push([x, y, u]);
    }
    // Outer expressive flared eyelashes on left & right corners
    seg(28, 86 - lift * 0.5, 16, 75 - lift * 0.8, 3.6, 1.3, (x, y, u, v) => v < -0.3 ? 2 : 1);
    seg(34, 80 - lift * 0.5, 22, 66 - lift * 0.8, 3.2, 1.2, () => 1);
    seg(128, 86 - lift * 0.5, 140, 75 - lift * 0.8, 3.6, 1.3, (x, y, u, v) => v < -0.3 ? 2 : 1);
    seg(122, 80 - lift * 0.5, 134, 66 - lift * 0.8, 3.2, 1.2, () => 1);

    // Thick expressive curved eye lid stroke (crisp woodcut ink + warm highlight ribbon)
    brushArc(
      eyePts,
      (u) => 2.8 + Math.sin(u * Math.PI) * 6.4,
      (x, y, u, v, t) => {
        if (v < -0.32 && t > 0.14 && t < 0.86) return 2; // bright eyelid highlight sheen
        if (v > 0.35) return 1; // crisp deep lower lash line
        return bayer(x, y) < 0.68 ? 1 : 2;
      }
    );
    flush(2);

    // 5. Twinkling happy diamond star sparkles diagonally opposite corners
    const r1 = [0, 3, 6, 9, 7, 4, 0, 0][Math.floor(((t + 4) % FRAMES) / 6)];
    const r2 = [0, 0, 3, 5, 8, 5, 2, 0][Math.floor(((t + 26) % FRAMES) / 6)];
    if (r1) { drawStar(128, 32, r1); flush(2); }
    if (r2) { drawStar(26, 118, r2); flush(2); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_wink_eye_mono;
},
function(){
const body_thumbs_up_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let ok = true;
        if (x < x0 + r && y < y0 + r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x >= x0 + w - r && y < y0 + r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x < x0 + r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        else if (x >= x0 + w - r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        if (ok) lpx(x, y, typeof fn === "function" ? fn(x, y, x - x0, y - y0) : fn);
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) {
          lpx(x, y, fn(x, y, ex / r, ey / r, t));
        }
      }
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);

    // Enthusiastic thumbs-up pop animation curve!
    let lift = 0, pop = 0;
    if (t >= 6 && t < 24) {
      const u = (t - 6) / 18;
      if (u < 0.2) lift = (u / 0.2) * 5;
      else if (u < 0.52) {
        const s = (u - 0.2) / 0.32;
        lift = 5 - Math.sin(s * Math.PI * 0.5) * 16;
        pop = s > 0.25 ? 1 : 0;
      } else {
        const s = (u - 0.52) / 0.48;
        lift = -11 + s * 11 - Math.sin(s * Math.PI * 2) * 2.5 * (1 - s);
        pop = s < 0.5 ? 1 : 0;
      }
    } else {
      lift = Math.sin((t / FRAMES) * Math.PI * 2) * 2.5;
    }
    const dy = Math.round(lift);

    // 1. Sleek wrist & tailored dark blue cuffed sleeve at left
    // Inner crisp white dress shirt cuff peeking out
    rrect(36, 70 + dy, 12, 54, 3, (x, y, i, j) => {
      if (j > 44 && bayer(x, y) < 0.38) return 1;
      return 2;
    });
    flush(2);

    // Main cuffed jacket sleeve with diagonal hatched cloth + button rivet
    rrect(15, 67 + dy, 25, 60, 5, (x, y, i, j) => {
      if (j < 6) return (i % 2 === 0) ? 2 : 1; // light top shoulder seam
      if (j > 48) return 1;
      return ((x + y) % 3 === 0) ? 2 : 1;
    });
    ell(31, 113 + dy, 4.2, 4.2, (x, y, u, v) => (Math.hypot(u, v) > 0.72) ? 1 : (u < 0 && v < 0 ? 2 : ((x + y) % 2 ? 1 : 2)));
    flush(2);

    // 2. Sculpted upright thumb (pointing boldly skyward!)
    capsule(68, 70 + dy, 75, 34 + dy, 12.2, (x, y, u, v, s) => {
      // Crisp sunlit left/upper edge + subtle Bayer shade along right underside
      if (u > 0.48) return bayer(x, y) < 0.52 ? 1 : 2;
      if (u > 0.15 && s < 0.35 && bayer(x, y) < 0.25) return 1;
      return 2;
    });
    // Crisp thumbnail oval highlight on upper-right side of thumb tip
    ell(79, 34 + dy, 4.6, 6.2, (x, y, u, v) => (Math.hypot(u, v) > 0.78) ? 1 : 2);
    // Subtle thumb knuckle crease lines
    for (let x = 67; x <= 78; x++) lpx(x, 51 + dy, 1);
    for (let x = 69; x <= 76; x++) lpx(x, 55 + dy, 1);
    flush(2);

    // 3. Plump sculpted palm body connecting wrist to knuckles
    rrect(47, 65 + dy, 54, 61, 14, (x, y, i, j) => {
      // Crisp sunlit bright palm face with gentle Bayer rounding shadow along bottom/right
      if (j > 46 && bayer(x, y) < ((j - 46) / 18)) return 1;
      if (i > 42 && bayer(x, y) < 0.28) return 1;
      return 2;
    });
    // Expressive curved thumb-pad muscle crease inside palm
    for (let k = 0; k < 22; k++) {
      const cx = 63 + Math.sin(k / 21 * Math.PI * 0.75) * 14;
      const cy = 69 + k * 1.15 + dy;
      lpx(cx, cy, 1); lpx(cx + 1, cy, 1);
    }
    flush(2);

    // 4. Four neatly curled stacked fingers along the right side
    const fingers = [
      { y: 69, w: 33, r: 8.6 },
      { y: 86, w: 35, r: 8.8 },
      { y: 103, w: 32, r: 8.2 },
      { y: 118, w: 26, r: 7.4 }
    ];
    for (let i = 0; i < fingers.length; i++) {
      const f = fingers[i];
      capsule(96, f.y + dy, 96 + f.w - 10, f.y + dy, f.r, (x, y, u, v, s) => {
        if (v > 0.45 && bayer(x, y) < 0.55) return 1; // crisp underside rounding shadow
        if (s > 0.65 && v < -0.1) return 2;
        if (u > 0.55 && bayer(x, y) < 0.32) return 1;
        return 2;
      });
      // Subtle fingernail curve accent near inner fold
      ell(96 + f.w - 11, f.y + dy - 1, 2.5, 4.0, (x, y, u, v) => (u < -0.45 && Math.abs(v) < 0.8) ? 1 : 2);
      // Clean dark finger separation shadow crease between stacked fingers
      if (i < 3) {
        const sepY = f.y + f.r + dy;
        for (let x = 90; x <= 96 + f.w - 6; x++) lpx(x, sepY, 1);
      }
    }
    flush(2);

    // 5. Crisp energetic pop sparkles & flash ticks around upright thumb!
    if (pop) {
      for (const [x0, y0, x1, y1] of [
        [57, 25 + dy, 48, 17 + dy],
        [93, 25 + dy, 102, 16 + dy],
        [75, 17 + dy, 75, 9 + dy]
      ]) {
        capsule(x0, y0, x1, y1, 1.5, () => 2);
      }
      flush(2);
    }
    const r1 = [0, 3, 5, 8, 6, 3, 0, 0][Math.floor(((t + 4) % FRAMES) / 6)];
    const r2 = [0, 0, 2, 4, 6, 4, 2, 0][Math.floor(((t + 22) % FRAMES) / 6)];
    if (r1) { drawStar(105, 31 + dy, r1); flush(2); }
    if (r2) { drawStar(45, 38 + dy, r2); flush(2); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_thumbs_up_mono;
},
function(){
const body_pointing_finger_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let ok = true;
        if (x < x0 + r && y < y0 + r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x >= x0 + w - r && y < y0 + r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x < x0 + r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        else if (x >= x0 + w - r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        if (ok) lpx(x, y, typeof fn === "function" ? fn(x, y, x - x0, y - y0) : fn);
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) {
          lpx(x, y, fn(x, y, ex / r, ey / r, t));
        }
      }
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);

    // Crisp double-tap rightward nudge ("tap! tap!")
    let push = 0, tapGlow = 0;
    if (t >= 6 && t < 16) {
      push = Math.sin(((t - 6) / 10) * Math.PI) * 7;
      tapGlow = t >= 9 && t <= 14 ? 1 : 0;
    } else if (t >= 20 && t < 30) {
      push = Math.sin(((t - 20) / 10) * Math.PI) * 7;
      tapGlow = t >= 23 && t <= 28 ? 1 : 0;
    }
    const dx = Math.round(push);

    // 1. Sleek cuffed shirt sleeve at left (subtle motion stays anchored cleanly)
    rrect(39, 51, 11, 56, 3, (x, y, i, j) => (j > 46 && bayer(x, y) < 0.35) ? 1 : 2);
    flush(2);

    rrect(18, 48, 24, 62, 5, (x, y, i, j) => {
      if (j < 6) return (i % 2 === 0) ? 2 : 1;
      if (j > 50) return 1;
      return ((x + y) % 3 === 0) ? 2 : 1;
    });
    ell(33, 96, 4.0, 4.0, (x, y, u, v) => (Math.hypot(u, v) > 0.72) ? 1 : (u < 0 && v < 0 ? 2 : ((x + y) % 2 ? 1 : 2)));
    flush(2);

    // 2. Extended straight index finger pointing unmistakably right!
    capsule(84 + dx, 61, 125 + dx, 61, 10.2, (x, y, u, v) => {
      if (v > 0.50 && bayer(x, y) < 0.52) return 1; // crisp bottom shading along finger cylinder
      if (v < -0.5) return 2;
      return 2;
    });
    // Knuckle crease folds on extended index finger
    for (let y = 55; y <= 65; y++) lpx(97 + dx, y, 1);
    for (let y = 57; y <= 64; y++) lpx(101 + dx, y, 1);
    // Sleek fingernail oval at right tip
    ell(123 + dx, 57, 6.0, 3.8, (x, y, u, v) => (Math.hypot(u, v) > 0.78 && v < 0.6) ? 1 : 2);
    flush(2);

    // 3. Sculpted back of hand / palm core
    rrect(47 + dx, 49, 45, 56, 13, (x, y, i, j) => {
      if (j > 43 && bayer(x, y) < ((j - 43) / 14)) return 1;
      return 2;
    });
    flush(2);

    // 4. Three tucked curled fingers underneath + folded thumb across front!
    const tucked = [
      { y: 77, w: 30, r: 8.4 },
      { y: 92, w: 26, r: 8.0 },
      { y: 106, w: 21, r: 7.2 }
    ];
    for (let i = 0; i < tucked.length; i++) {
      const f = tucked[i];
      capsule(68 + dx, f.y, 68 + dx + f.w - 8, f.y, f.r, (x, y, u, v) => {
        if (v > 0.42 && bayer(x, y) < 0.62) return 1;
        return 2;
      });
      if (i < 2) {
        const sy = f.y + f.r;
        for (let x = 62 + dx; x <= 68 + dx + f.w - 5; x++) lpx(x, sy, 1);
      }
    }
    // Folded thumb tucked cleanly in front across palm ridge
    capsule(58 + dx, 67, 76 + dx, 80, 8.6, (x, y, u, v) => {
      if (v > 0.45 && bayer(x, y) < 0.5) return 1;
      return 2;
    });
    flush(2);

    // 5. Crisp double-tap comic chevron lines & twinkle star right off fingertip!
    if (tapGlow) {
      capsule(133 + dx, 48, 139 + dx, 44, 1.4, () => 2);
      capsule(134 + dx, 61, 141 + dx, 61, 1.4, () => 2);
      capsule(133 + dx, 74, 139 + dx, 78, 1.4, () => 2);
      drawStar(129 + dx, 36, 6);
      flush(2);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_pointing_finger_mono;
},
function(){
const body_clapping_hands_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) {
          lpx(x, y, fn(x, y, ex / r, ey / r, t));
        }
      }
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  function drawHand(pivotX, pivotY, angle, side) {
    // side: -1 for left hand angled right-up, +1 for right hand angled left-up
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const rot = (lx, ly) => [
      pivotX + (lx * side) * ca - ly * sa,
      pivotY + (lx * side) * sa + ly * ca
    ];
    const shade = (x, y, u, v) => {
      if (v > 0.35 && bayer(x, y) < 0.38) return 1;
      if (u * side > 0.35 && bayer(x, y) < 0.28) return 1;
      return 2;
    };

    // Slender wrist base
    const w0 = rot(-4, 24), w1 = rot(2, 6);
    capsule(w0[0], w0[1], w1[0], w1[1], 13.5, shade);

    // 4 fanned fingers rising cleanly upward
    const fSpecs = [
      [-14, -4, -19, -43, 5.2], // pinky
      [-5, -7, -6, -54, 5.8],   // ring
      [4, -8, 6, -57, 6.0],     // middle
      [13, -4, 17, -48, 5.8]    // index
    ];
    for (const [ax, ay, bx, by, r] of fSpecs) {
      const p0 = rot(ax, ay), p1 = rot(bx, by);
      capsule(p0[0], p0[1], p1[0], p1[1], r, shade);
    }

    // Thumb angled smoothly outward
    const t0 = rot(16, 4), t1 = rot(32, -19);
    capsule(t0[0], t0[1], t1[0], t1[1], 6.4, shade);

    // Main fleshy palm pad covering finger bases
    const pC = rot(2, 2);
    ell(pC[0], pC[1], 21, 20, shade);

    // Expressive palm crease lines for authentic illustration detail
    const l0 = rot(-10, -2), l1 = rot(12, 2);
    capsule(l0[0], l0[1], l1[0], l1[1], 0.9, () => 1);
    const l2 = rot(2, 14), l3 = rot(14, -2);
    capsule(l2[0], l2[1], l3[0], l3[1], 0.9, () => 1);
    // Subtle dark shade valley between palm & thumb base
    const sh = rot(15, 10);
    ell(sh[0], sh[1], 6, 8, (x, y) => bayer(x, y) < 0.36 ? 1 : 2);
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);

    // Joyful brisk double-clap loop (two crisp claps per 48 frames!)
    const cyc = t % 24;
    let spread = 0, bang = 0;
    if (cyc < 6) {
      spread = Math.sin((cyc / 6) * Math.PI * 0.5) * 1.0; // pull wide
    } else if (cyc < 10) {
      spread = 1 - ((cyc - 6) / 4); // snap shut!
      if (cyc === 9) bang = 1;
    } else if (cyc < 16) {
      spread = 0;
      bang = cyc < 14 ? 1 : 0;
    } else {
      spread = Math.sin(((cyc - 16) / 8) * Math.PI) * 0.45;
    }

    const tilt = 0.24 + spread * 0.20;
    const gap = Math.round(spread * 11);

    // Draw back/right hand first, then overlapping left hand for authentic 3D applause!
    drawHand(92 + gap, 100, -tilt, -1);
    flush(2);

    drawHand(64 - gap, 101, tilt, 1);
    flush(2);

    // Comic radiating clap sound lines & twinkling stars bursting above palms!
    if (bang) {
      const rays = [
        [78, 30, 78, 14],
        [59, 36, 48, 22],
        [97, 36, 108, 22],
        [45, 53, 31, 45],
        [111, 53, 125, 45]
      ];
      for (const [x0, y0, x1, y1] of rays) {
        capsule(x0, y0, x1, y1, 2.0, () => 2);
      }
      drawStar(78, 26, 7);
      drawStar(118, 26, 5);
      flush(2);
    } else {
      const r1 = [0, 2, 4, 6, 4, 2, 0, 0][Math.floor(((t + 4) % FRAMES) / 6)];
      if (r1) { drawStar(116, 30, r1); flush(2); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_clapping_hands_mono;
},
function(){
const body_ear_listen_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function gpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) grid[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function arcBand(cx, cy, rx, ry, a0, a1, halfW, toneFn) {
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = a0 + (a1 - a0) * t;
      const px = cx + Math.cos(a) * rx;
      const py = cy + Math.sin(a) * ry;
      const r = typeof halfW === "function" ? halfW(t) : halfW;
      ell(px, py, r, r, (x, y, u, v) => toneFn(x, y, u, v, t));
    }
  }
  function thinArc(cx, cy, rx, ry, a0, a1, w = 2) {
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      const px = cx + Math.cos(a) * rx;
      const py = cy + Math.sin(a) * ry;
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) gpx(px + dx, py + dy, 1);
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);
    const ph = (t / FRAMES) * Math.PI * 2;
    const nudge = Math.round(Math.sin(ph) * 2.0);
    const ex = 62;
    const ey = 77 + nudge;

    // 1. Graceful anatomical outer ear silhouette (upper helix crest sweeping down to plump earlobe)
    ell(ex - 4, ey - 10, 31, 44, (x, y, u, v) => {
      if (u > 0.35 && v > 0.32) return 2;
      const lit = -0.45 * u - 0.55 * v;
      return bayer(x, y) < (0.28 - lit * 0.38) ? 1 : 2;
    });
    // Plump soft earlobe smoothly merged below
    ell(ex + 2, ey + 34, 18, 22, (x, y, u, v) => {
      if (v > 0.55 && bayer(x, y) < 0.44) return 1;
      if (u > 0.45 && bayer(x, y) < 0.28) return 1;
      return 2;
    });
    // Sunlit white upper-left helix rim highlight
    arcBand(ex - 4, ey - 11, 25, 37, Math.PI * 0.88, Math.PI * 1.88, 5.0, () => 2);
    flush(2);

    // 2. Refined inner ear anatomy drawn crisply WITHOUT chunky black halo blobs!
    // Softly hatched outer helix rim groove
    arcBand(ex - 3, ey - 9, 19.5, 30, Math.PI * 0.96, Math.PI * 1.98, 4.2, (x, y) => {
      return ((x + y) % 2 === 0 && bayer(x, y) < 0.62) ? 1 : 2;
    });
    // Crisp bright raised antihelix curve
    arcBand(ex - 2, ey - 8, 13.5, 22.5, Math.PI * 0.92, Math.PI * 1.88, 4.4, () => 2);
    // Shaded inner concha bowl tapering softly into ear canal (woodcut curved shading!)
    ell(ex + 4, ey + 4, 12, 18.5, (x, y, u, v) => {
      const r = Math.hypot(u - 0.15, v);
      if (r < 0.38) return 1; // deep canal center
      if (r < 0.68) return ((x + y) % 2 === 0 || bayer(x, y) < 0.72) ? 1 : 2;
      return bayer(x, y) < 0.45 ? 1 : 2;
    });
    // Soft rounded tragus flap guarding front edge of ear canal
    ell(ex + 17, ey + 5, 5.8, 9.5, (x, y, u, v) => (u < -0.62 ? 1 : 2));
    flush(0);

    // Clean fine ink anatomical contour lines directly on canvas (no blocky halos!)
    thinArc(ex - 4, ey - 10, 22, 33, Math.PI * 0.92, Math.PI * 1.95, 2);
    thinArc(ex - 2, ey - 8, 12, 21, Math.PI * 0.95, Math.PI * 1.72, 2);
    thinArc(ex + 4, ey + 14, 8, 8, Math.PI * 0.25, Math.PI * 0.80, 1);

    // 3. Three concentric curved soundwave arcs traveling smoothly INWARD toward the ear!
    const waveBase = [
      { rx: 14, ry: 22, lag: 0.0, w: 3.4 },
      { rx: 28, ry: 37, lag: 0.33, w: 3.8 },
      { rx: 43, ry: 52, lag: 0.66, w: 4.2 }
    ];
    const centerArcX = 82;
    for (const wb of waveBase) {
      const travel = ((t / FRAMES) + wb.lag) % 1;
      const pulse = Math.sin(travel * Math.PI);
      const rOff = (1 - travel) * 8 - 4;
      if (pulse < 0.16) continue;
      arcBand(
        centerArcX,
        78,
        wb.rx + rOff,
        wb.ry + rOff * 0.6,
        -0.98,
        0.98,
        (s) => Math.max(1.2, (wb.w * (0.45 + 0.55 * pulse)) * Math.sin(s * Math.PI)),
        (x, y) => pulse > 0.45 ? 2 : (bayer(x, y) < 0.4 ? 1 : 2)
      );
    }
    flush(2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_ear_listen_mono;
},
function(){
const body_bicep_strong_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const r = r0 + (r1 - r0) * t;
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) {
          lpx(x, y, fn(x, y, ex / r, ey / r, t));
        }
      }
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);

    // Rhythmic flex curve: relax -> brisk strong muscle flex + peak swell -> relax
    let flex = 0, burst = 0;
    if (t >= 8 && t < 30) {
      const u = (t - 8) / 22;
      if (u < 0.28) flex = Math.sin((u / 0.28) * Math.PI * 0.5);
      else if (u < 0.68) {
        flex = 1.0 + Math.sin((u - 0.28) / 0.4 * Math.PI) * 0.08;
        burst = 1;
      } else {
        flex = Math.cos(((u - 0.68) / 0.32) * Math.PI * 0.5);
      }
    } else {
      flex = 0.05 + 0.05 * Math.sin((t / FRAMES) * Math.PI * 2);
    }

    const bicepLift = Math.round(flex * 9);
    const fistPull = Math.round(flex * 7);

    // 1. Strong forearm sweeping diagonally upward-right from rounded elbow toward fist
    capsule(99, 114, 118 - fistPull, 54 + Math.round(flex * 2), 18, 13.5, (x, y, u, v) => {
      if (u > 0.35 || v > 0.55) return bayer(x, y) < 0.48 ? 1 : 2;
      return 2;
    });
    // Underside elbow curve
    ell(100, 116, 17, 15.5, (x, y, u, v) => {
      if (v > 0.35 || u > 0.45) return bayer(x, y) < 0.55 ? 1 : 2;
      return 2;
    });
    flush(2);

    // 2. Main upper arm base + prominent swelling muscular BICEP peak!
    capsule(42, 108, 98, 114, 21, 17.5, (x, y, u, v) => {
      if (v > 0.32) return bayer(x, y) < (0.35 + (v - 0.32) * 0.65) ? 1 : 2;
      return 2;
    });
    // Prominent bicep peak swelling sharply upward on flex!
    ell(74, 89 - bicepLift, 24, 19 + bicepLift * 0.45, (x, y, u, v) => {
      // Crisp bright white top muscle highlight crest + curved shading beneath
      if (v > 0.45 && bayer(x, y) < 0.45) return 1;
      if (u > 0.55 && v > 0.0 && bayer(x, y) < 0.38) return 1;
      return 2;
    });
    // Crisp muscle crease arc dividing bicep & forearm elbow fold
    for (let k = 0; k < 20; k++) {
      const a = 0.2 + (k / 19) * 1.45;
      const fx = 96 + Math.cos(a) * -10;
      const fy = 104 - bicepLift * 0.4 - Math.sin(a) * 13;
      lpx(fx, fy, 1); lpx(fx + 1, fy, 1);
    }
    flush(2);

    // 3. Rolled-up dark shirt sleeve cuff at left (classic red translated to rich cross-hatched ink tone!)
    capsule(24, 114, 48, 98, 22, 23, (x, y, u, v) => {
      if (v > 0.48) return 1;
      if (v < -0.55 && (x + y) % 2 === 0) return 2;
      return ((x + y) % 3 === 0 || (x - y) % 5 === 0) ? 2 : 1;
    });
    // Thick rolled cuff rim ring facing right
    ell(51, 99, 10.5, 25, (x, y, u, v) => {
      if (u < -0.35 && v < 0.3) return 2;
      if (u > 0.55 || v > 0.65) return 1;
      return ((x + y) % 3 === 0) ? 2 : 1;
    });
    flush(2);

    // 4. Tight clenched fist curving inward at top-right (crisp knuckle grooves + wrapped thumb!)
    const fx = 113 - fistPull;
    const fy = 45 + Math.round(flex * 2);
    // Solid palm core behind knuckles
    ell(fx + 2, fy + 2, 16, 15, (x, y, u, v) => {
      if (v > 0.45 && bayer(x, y) < 0.52) return 1;
      if (u > 0.45 && bayer(x, y) < 0.35) return 1;
      return 2;
    });
    flush(2);
    // 4 distinct stacked curled fingers with clean black ink separation outlines
    for (let i = 0; i < 4; i++) {
      const kx = fx - 12 + i * 7.5;
      const ky = fy - 6 + Math.abs(i - 1.5) * 1.4;
      ell(kx, ky, 4.3, 7.2, (x, y, u, v) => {
        if (v > 0.55 && bayer(x, y) < 0.48) return 1;
        return 2;
      });
      flush(2);
    }
    // Wrapped muscular thumb locking firmly across the curled fingers
    capsule(fx - 13, fy + 4, fx + 4, fy + 6, 6.2, 5.6, (x, y, u, v) => {
      if (v > 0.42 && bayer(x, y) < 0.48) return 1;
      return 2;
    });
    flush(2);

    // 5. Bold comic power burst rays & twinkling star above flexing bicep peak!
    if (burst) {
      capsule(66, 52 - bicepLift, 60, 38 - bicepLift, 1.8, 1.4, () => 2);
      capsule(77, 47 - bicepLift, 77, 32 - bicepLift, 2.0, 1.4, () => 2);
      capsule(88, 52 - bicepLift, 95, 39 - bicepLift, 1.8, 1.4, () => 2);
      drawStar(44, 52 - bicepLift, 7);
      flush(2);
    } else {
      const r1 = [0, 3, 5, 7, 5, 3, 0, 0][Math.floor(((t + 4) % FRAMES) / 6)];
      if (r1) { drawStar(44, 50, r1); flush(2); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_bicep_strong_mono;
},
function(){
const sci_atom_model_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  const CX = 78, CY = 78;
  const ORBITS = [
    { rx: 57, ry: 21, tilt: 0, phase: 0.0 },
    { rx: 57, ry: 21, tilt: Math.PI / 3, phase: (Math.PI * 2) / 3 },
    { rx: 57, ry: 21, tilt: -Math.PI / 3, phase: (Math.PI * 4) / 3 }
  ];

  function orbitPoint(orb, a) {
    const lx = Math.cos(a) * orb.rx;
    const ly = Math.sin(a) * orb.ry;
    const ca = Math.cos(orb.tilt), sa = Math.sin(orb.tilt);
    return {
      x: CX + lx * ca - ly * sa,
      y: CY + lx * sa + ly * ca,
      z: Math.sin(a) // <0 behind nucleus, >=0 nearer viewer
    };
  }

  function drawRingHalf(orb, rearHalf) {
    const steps = 160;
    const aStart = rearHalf ? Math.PI : 0;
    const aEnd = rearHalf ? Math.PI * 2 : Math.PI;
    for (let i = 0; i <= steps; i++) {
      const a = aStart + (aEnd - aStart) * (i / steps);
      const p = orbitPoint(orb, a);
      const r = rearHalf ? 3.2 : 4.2;
      ell(p.x, p.y, r, r, (x, y, u, v) => {
        if (rearHalf) return ((x + y) % 3 === 0) ? 2 : 1;
        // Crisp gleaming 3D ribbon highlight along nearer viewer half!
        const lit = -0.45 * u - 0.65 * v;
        if (lit > 0.35) return 2;
        return bayer(x, y) < 0.58 ? 1 : 2;
      });
    }
  }

  function drawElectron(x, y, big) {
    const r = big ? 8.2 : 6.6;
    ell(x, y, r, r, (px, py, u, v) => {
      const d = Math.hypot(u, v);
      if (d > 0.78) return 1;
      if (Math.hypot(u + 0.32, v + 0.32) < 0.38) return 2; // bright specular glint
      return bayer(px, py) < (0.25 + d * 0.45) ? 1 : 2;
    });
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);
    const ph = (t / FRAMES) * Math.PI * 2;
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;

    // 1. Rear halves of all 3 tilted elliptical electron orbits
    for (const orb of ORBITS) drawRingHalf(orb, true);
    flush(2);

    // 2. Orbiting electrons currently behind the nucleus (with subtle faded trails)
    for (const orb of ORBITS) {
      const a = ph + orb.phase;
      const p = orbitPoint(orb, a);
      if (p.z < 0) {
        for (let k = 1; k <= 3; k++) {
          const tp = orbitPoint(orb, a - k * 0.22);
          ell(tp.x, tp.y, Math.max(1.5, 4 - k * 0.8), Math.max(1.5, 4 - k * 0.8), () => 2);
        }
        drawElectron(p.x, p.y, false);
      }
    }
    flush(2);

    // 3. Clustered multi-sphere atomic nucleus at center (dark protons + crisp bright stippled neutrons!)
    const nucleons = [
      [-9, -7, 10.5, false],
      [9, -6, 10.0, true],
      [-8, 8, 10.0, true],
      [8, 8, 10.5, false],
      [0, -1, 12.2 + pulse * 1.2, false]
    ];
    for (const [ox, oy, r, isLight] of nucleons) {
      ell(CX + ox, CY + oy, r, r, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.85) return 1;
        const lit = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d * d));
        if (isLight) {
          return bayer(x, y) < (0.48 - lit * 0.45) ? 1 : 2;
        }
        // Rich dark proton sphere with crisp bright mirror dot
        if (Math.hypot(u + 0.36, v + 0.34) < 0.28) return 2;
        return bayer(x, y) < (0.86 - lit * 0.58) ? 1 : 2;
      });
    }
    flush(2);

    // 4. Nearer halves of all 3 tilted elliptical orbit ribbons crossing cleanly in front!
    for (const orb of ORBITS) drawRingHalf(orb, false);
    flush(2);

    // 5. Orbiting electrons currently nearer the viewer (with crisp comet trails)
    for (const orb of ORBITS) {
      const a = ph + orb.phase;
      const p = orbitPoint(orb, a);
      if (p.z >= 0) {
        for (let k = 1; k <= 3; k++) {
          const tp = orbitPoint(orb, a - k * 0.2);
          ell(tp.x, tp.y, Math.max(1.8, 4.5 - k * 0.9), Math.max(1.8, 4.5 - k * 0.9), () => 2);
        }
        drawElectron(p.x, p.y, true);
      }
    }
    flush(2);

    // 6. Subtle orbiting science sparkles around nucleus
    const r1 = [0, 2, 4, 6, 4, 2, 0, 0][Math.floor(((t + 4) % FRAMES) / 6)];
    const r2 = [0, 0, 2, 4, 6, 4, 2, 0][Math.floor(((t + 26) % FRAMES) / 6)];
    if (r1) { drawStar(124, 34, r1); flush(2); }
    if (r2) { drawStar(32, 122, r2); flush(2); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_atom_model_mono;
},
function(){
const sci_reflector_scope_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) {
          lpx(x, y, fn(x, y, ex / r, ey / r, t));
        }
      }
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);
    const ph = (t / FRAMES) * Math.PI * 2;
    const glintPos = ((t % FRAMES) / FRAMES) * 116 - 50;

    // 1. Sturdy dark steel 3-legged tripod with stabilizing center spreader bar
    const pivotX = 78, pivotY = 82;
    // Rear tripod leg (slightly darker hatch)
    capsule(pivotX, pivotY + 6, 78, 128, 4.2, (x, y) => ((x + y) % 4 === 0) ? 2 : 1);
    // Horizontal spreader tray bars
    capsule(56, 114, 100, 114, 2.8, () => 1);
    // Left foreground tripod leg + rubber foot pad
    capsule(pivotX - 4, pivotY + 5, 42, 134, 5.0, (x, y, u) => (u < -0.35 && (x + y) % 2 === 0) ? 2 : 1);
    ell(42, 134, 6.2, 4.2, 1);
    // Right foreground tripod leg + rubber foot pad
    capsule(pivotX + 4, pivotY + 5, 114, 134, 5.0, (x, y, u) => (u < -0.35 && (x + y) % 2 === 0) ? 2 : 1);
    ell(114, 134, 6.2, 4.2, 1);
    // Center tripod crown collar hub
    ell(pivotX, pivotY + 6, 13, 8.5, (x, y, u, v) => (v < -0.3 ? 2 : ((x + y) % 3 === 0 ? 2 : 1)));
    flush(2);

    // 2. Small top finder scope mounted on twin brackets parallel to main tube
    const angle = -0.68; // aiming briskly ~39 deg up-right!
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const rot = (v, u) => [76 + v * ca - u * sa, 64 + v * sa + u * ca];

    const br0a = rot(-16, -18), br0b = rot(-16, -28);
    const br1a = rot(8, -18), br1b = rot(8, -28);
    capsule(br0a[0], br0a[1], br0b[0], br0b[1], 2.2, () => 1);
    capsule(br1a[0], br1a[1], br1b[0], br1b[1], 2.2, () => 1);
    const f0 = rot(-26, -28), f1 = rot(18, -28);
    capsule(f0[0], f0[1], f1[0], f1[1], 4.2, (x, y, u, v) => v < -0.25 ? 2 : 1);
    flush(2);

    // 3. Thick gleaming white cylindrical Newtonian reflector telescope tube!
    for (let y = 14; y <= 112; y++) {
      for (let x = 22; x <= 134; x++) {
        const dx = x - 76, dy = y - 64;
        const v = dx * ca + dy * sa; // along axis: -46 (rear mirror) .. +48 (front aperture)
        const u = -dx * sa + dy * ca; // across tube radius

        if (v >= -46 && v <= 46 && Math.abs(u) <= 19.5) {
          const nu = u / 19.5;
          // Rear mirror cell dark cap, middle cradle collar ring, front bezel ring
          const isRearCap = v < -36;
          const isCollar = Math.abs(v + 4) < 7.5;
          const isFrontBezel = v > 36;

          let col = 2;
          if (isRearCap || isCollar || isFrontBezel) {
            col = (nu > -0.58 && nu < -0.22) ? 2 : ((x + y) % 3 === 0 && nu < 0.2 ? 2 : 1);
            if (Math.abs(v + 4) > 5.8 && Math.abs(v + 4) < 7.5) col = 1;
          } else {
            // Crisp white main tube body with smooth Bayer curved underside belly shading
            col = bayer(x, y) < Math.max(0, (nu - 0.05) * 0.85) ? 1 : 2;
            if (nu > -0.78 && nu < -0.28) col = 2; // bold glossy white top ridge
            // Traveling specular sheen band sweeping smoothly up tube
            if (Math.abs(v - glintPos) < 5 && nu < 0.25) col = 2;
          }
          // Crisp dark seam lines
          if (Math.abs(u) > 17.8) col = 1;
          lpx(x, y, col);
        }
      }
    }
    flush(2);

    // 4. Deep concave mirror opening ellipse at upper-right aperture tip
    const tip = rot(46, 0);
    const rxA = 8.5, ryA = 19;
    for (let y = Math.floor(tip[1] - 24); y <= Math.ceil(tip[1] + 24); y++) {
      for (let x = Math.floor(tip[0] - 24); x <= Math.ceil(tip[0] + 24); x++) {
        const dx = x - tip[0], dy = y - tip[1];
        const v = (dx * ca + dy * sa) / rxA;
        const u = (-dx * sa + dy * ca) / ryA;
        if (u * u + v * v <= 1) {
          // Dark deep interior with sweeping mirror glint reflection
          const inGlint = Math.abs(u + 0.3 + Math.sin(ph) * 0.15) < 0.22 && v > -0.6 && v < 0.4;
          lpx(x, y, inGlint ? 2 : 1);
        }
      }
    }
    flush(2);

    // 5. Crisp side eyepiece focuser turret sticking out near upper front edge
    const epBase = rot(28, -16), epTop = rot(25, -34);
    capsule(epBase[0], epBase[1], epTop[0], epTop[1], 6.0, (x, y, u) => u < -0.2 ? 2 : 1);
    const eyecup = rot(24.5, -36);
    ell(eyecup[0], eyecup[1], 7.0, 4.2, 1);
    // Elevation pivot knob at mount cradle
    ell(pivotX, pivotY - 2, 7.2, 7.2, (x, y, u, v) => (Math.hypot(u, v) > 0.72) ? 1 : (u < 0 && v < 0 ? 2 : ((x + y) % 2 ? 1 : 2)));
    flush(2);

    // 6. Twinkling celestial stars sparkling near the aimed upper-right sky!
    const r1 = [0, 3, 6, 8, 6, 3, 0, 0][Math.floor(((t + 2) % FRAMES) / 6)];
    const r2 = [0, 0, 2, 4, 6, 4, 2, 0][Math.floor(((t + 18) % FRAMES) / 6)];
    const r3 = [0, 2, 4, 6, 4, 2, 0, 0][Math.floor(((t + 34) % FRAMES) / 6)];
    if (r1) { drawStar(128, 22, r1); flush(2); }
    if (r2) { drawStar(92, 20, r2); flush(2); }
    if (r3) { drawStar(34, 42, r3); flush(2); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_reflector_scope_mono;
},
function(){
const sci_globe_earth_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayerVal(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) {
          lpx(x, y, fn(x, y, ex / r, ey / r, t));
        }
      }
    }
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  // Precompute seamless equirectangular continent map (0=ocean, 1=land, 2=coastline) for instant rendering!
  const MAP_W = 192;
  const MAP_H = 96;
  const mapRaw = new Uint8Array(MAP_W * MAP_H);
  const worldMap = new Uint8Array(MAP_W * MAP_H);

  function landField(lon, lat) {
    const blob = (a, b, sLon, sLat) => {
      let dl = lon - a;
      while (dl > Math.PI) dl -= Math.PI * 2;
      while (dl < -Math.PI) dl += Math.PI * 2;
      const dp = lat - b;
      return (dl / sLon) ** 2 + (dp / sLat) ** 2;
    };
    const coast =
      0.16 * Math.sin(lon * 5 + lat * 3) +
      0.09 * Math.cos(lon * 9 - lat * 7) +
      0.05 * Math.sin(lon * 13 + lat * 11);

    // North America & Greenland
    if (blob(-1.68, 0.56, 0.62, 0.36) + coast < 1) return 1;
    if (blob(-1.35, 0.25, 0.24, 0.16) + coast * 0.6 < 1) return 1;
    if (blob(-0.82, 1.05, 0.28, 0.16) + coast * 0.5 < 1) return 1;
    // South America
    if (blob(-1.12, -0.34, 0.34, 0.46) + coast * 0.7 < 1) return 1;
    // Europe & Asia
    if (blob(0.32, 0.72, 0.38, 0.24) + coast * 0.7 < 1) return 1;
    if (blob(1.42, 0.58, 0.92, 0.38) + coast < 1) return 1;
    // Japan arc
    if (blob(2.42, 0.52, 0.10, 0.20) + coast * 0.3 < 1) return 1;
    // Africa
    if (blob(0.38, 0.02, 0.42, 0.48) + coast * 0.7 < 1) return 1;
    // Australia
    if (blob(2.38, -0.45, 0.34, 0.22) + coast * 0.6 < 1) return 1;
    // Polar ice caps
    if (Math.abs(lat) > 1.28 + coast * 0.18) return 1;
    return 0;
  }

  for (let my = 0; my < MAP_H; my++) {
    const lat = (0.5 - (my + 0.5) / MAP_H) * Math.PI;
    for (let mx = 0; mx < MAP_W; mx++) {
      const lon = ((mx + 0.5) / MAP_W) * Math.PI * 2 - Math.PI;
      mapRaw[my * MAP_W + mx] = landField(lon, lat);
    }
  }
  for (let my = 0; my < MAP_H; my++) {
    const myU = Math.max(0, my - 1), myD = Math.min(MAP_H - 1, my + 1);
    for (let mx = 0; mx < MAP_W; mx++) {
      const v = mapRaw[my * MAP_W + mx];
      if (!v) continue;
      const mxL = (mx - 1 + MAP_W) % MAP_W, mxR = (mx + 1) % MAP_W;
      const edge = !mapRaw[my * MAP_W + mxL] || !mapRaw[my * MAP_W + mxR] ||
                   !mapRaw[myU * MAP_W + mx] || !mapRaw[myD * MAP_W + mx];
      worldMap[my * MAP_W + mx] = edge ? 2 : 1;
    }
  }

  const GX = 72, GY = 65, R = 41.5;
  const TILT = 0.41;
  const CT = Math.cos(TILT), ST = Math.sin(TILT);

  // Precompute static wooden pedestal base + brass meridian arc once!
  const baseLayer = new Uint8Array(N);
  {
    layer.fill(0);
    // Stepped turned wooden pedestal base
    ell(74, 131, 34, 9.5, (x, y, u, v) => {
      if (v > 0.25) return ((x + y) % 3 === 0) ? 2 : 1;
      return bayerVal(x, y) < (0.48 + u * 0.25) ? 1 : 2;
    });
    ell(74, 125, 25, 7.5, (x, y, u, v) => (v < -0.25 && u < 0.2) ? 2 : ((x % 5 === 0) ? 1 : (bayerVal(x, y) < 0.42 ? 1 : 2)));
    capsule(74, 110, 74, 124, 5.5, (x, y, u) => (u < -0.15 && u > -0.65) ? 2 : (bayerVal(x, y) < 0.55 ? 1 : 2));
    flush(2);

    // Curved brass meridian cradle arc wrapping smoothly around right/bottom of globe
    const arcR = R + 8.5;
    for (let k = -95; k <= 95; k++) {
      const a = TILT + (k / 95) * Math.PI * 0.52;
      const ax = GX + Math.cos(a) * arcR;
      const ay = GY + Math.sin(a) * arcR;
      ell(ax, ay, 4.4, 4.4, (x, y, u, v) => {
        if (k % 16 === 0) return 1;
        return (u < -0.2 && v < 0.2) ? 2 : (bayerVal(x, y) < 0.48 ? 1 : 2);
      });
    }
    const nPole = [GX + ST * arcR, GY - CT * arcR];
    const nSurf = [GX + ST * R, GY - CT * R];
    capsule(nSurf[0], nSurf[1], nPole[0], nPole[1], 3.2, (x, y, u) => u < 0 ? 2 : 1);
    ell(nPole[0], nPole[1], 4.8, 4.8, (x, y, u, v) => u < 0 && v < 0 ? 2 : 1);

    const sPole = [GX - ST * arcR, GY + CT * arcR];
    const sSurf = [GX - ST * R, GY + CT * R];
    capsule(sSurf[0], sSurf[1], sPole[0], sPole[1], 3.2, (x, y, u) => u < 0 ? 2 : 1);
    ell(sPole[0], sPole[1], 4.8, 4.8, (x, y, u, v) => u < 0 && v < 0 ? 2 : 1);
    flush(2);

    baseLayer.set(grid);
  }

  // Precompute spherical pixel coordinates & fixed lighting tables for blazing-fast rotation!
  const pxIdx = [];
  const pxMy = [];
  const pxBaseU = [];
  const pxLit = [];
  const pxFlag = []; // 1=rim, 2=specular crescent, 4=latGrid, 0=normal
  const pxBay = [];
  const pxX = [];

  for (let y = Math.floor(GY - R - 2); y <= Math.ceil(GY + R + 2); y++) {
    for (let x = Math.floor(GX - R - 2); x <= Math.ceil(GX + R + 2); x++) {
      const dx = (x - GX) / R;
      const dy = (y - GY) / R;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.09) continue;
      if (d2 > 1.0) {
        // Crisp 2px outer ink halo straight onto baseLayer
        baseLayer[y * S + x] = 1;
        continue;
      }
      const dz = Math.sqrt(1 - d2);
      const rx = dx * CT + dy * ST;
      const ry = -dx * ST + dy * CT;
      const lat = Math.asin(Math.max(-1, Math.min(1, -ry)));
      const my = Math.max(0, Math.min(MAP_H - 1, Math.floor((0.5 - lat / Math.PI) * MAP_H)));
      const lon0 = Math.atan2(rx, dz);
      const baseU = ((lon0 + Math.PI) / (Math.PI * 2)) * MAP_W;
      const lit = -0.45 * dx - 0.52 * dy + 0.72 * dz;

      // Crisp curved glass specular arc highlight (upper-left crescent, NOT a square!)
      const specArc = Math.abs(Math.hypot(dx + 0.08, dy + 0.08) - 0.70) < 0.085 && dx < -0.14 && dy < -0.14;
      const specDot = Math.hypot(dx + 0.45, dy + 0.42) < 0.09;
      let flag = 0;
      if (d2 > 0.90) flag = 1;
      else if (specArc || specDot) flag = 2;
      else if (Math.abs(Math.sin(lat * 4)) < 0.055 && lit > 0.25) flag = 4;

      pxIdx.push(y * S + x);
      pxMy.push(my * MAP_W);
      pxBaseU.push(baseU);
      pxLit.push(lit);
      pxFlag.push(flag);
      pxBay.push(bayerVal(x, y));
      pxX.push(lon0);
    }
  }

  const pCount = pxIdx.length;
  const pIdx = Int32Array.from(pxIdx);
  const pMy = Int32Array.from(pxMy);
  const pBaseU = Float32Array.from(pxBaseU);
  const pLit = Float32Array.from(pxLit);
  const pFlag = Uint8Array.from(pxFlag);
  const pBay = Float32Array.from(pxBay);
  const pLon0 = Float32Array.from(pxX);

  function render(t) {
    grid.set(baseLayer);

    // Instant table-driven 360-deg Earth rotation!
    const uShift = (t / FRAMES) * MAP_W;
    const lonShift = (t / FRAMES) * Math.PI * 2;
    for (let i = 0; i < pCount; i++) {
      const f = pFlag[i];
      if (f === 1) { grid[pIdx[i]] = 1; continue; }
      if (f === 2) { grid[pIdx[i]] = 2; continue; }

      const mx = Math.floor((pBaseU[i] + uShift) % MAP_W);
      const cell = worldMap[pMy[i] + mx];
      const lit = pLit[i];
      const b = pBay[i];

      if (cell === 2) {
        grid[pIdx[i]] = 1; // crisp black coastline
      } else if (cell === 1) {
        // Clean crisp white continents with gentle shadow dithering along dark terminator limb
        grid[pIdx[i]] = (lit < 0.24 && b < (0.48 - lit)) ? 1 : 2;
      } else {
        // Rich Bayer-dithered dark ocean with subtle graticule lines (only on sunlit ocean!)
        const lonGrid = lit > 0.28 && Math.abs(Math.sin((pLon0[i] + lonShift) * 3)) < 0.048;
        if (f === 4 || lonGrid) {
          grid[pIdx[i]] = 2;
        } else {
          const dark = Math.max(0.46, Math.min(0.95, 0.88 - lit * 0.42));
          grid[pIdx[i]] = b < dark ? 1 : 2;
        }
      }
    }

    // Subtle twinkling brass highlight star on meridian arc
    const r1 = [0, 2, 4, 6, 4, 2, 0, 0][Math.floor(((t + 8) % FRAMES) / 6)];
    if (r1) {
      layer.fill(0);
      drawStar(124, 68, r1);
      flush(2);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_globe_earth_mono;
},
function(){
const sci_battery_bulb_mono = (() => {
  const S = 156;
  const N = S * S;
  const FRAMES = 48;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  function lpx(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi < S - 5 && yi >= 5 && yi < S - 5) layer[yi * S + xi] = v;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) lpx(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let ok = true;
        if (x < x0 + r && y < y0 + r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x >= x0 + w - r && y < y0 + r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x < x0 + r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        else if (x >= x0 + w - r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        if (ok) lpx(x, y, typeof fn === "function" ? fn(x, y, x - x0, y - y0) : fn);
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) {
          lpx(x, y, fn(x, y, ex / r, ey / r, t));
        }
      }
    }
  }
  function curvePoints(p0, p1, p2, p3, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, mt = 1 - t;
      pts.push([
        mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0],
        mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1]
      ]);
    }
    return pts;
  }
  function flush(thick = 2) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (layer[idx]) { grid[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[idx - k] || layer[idx + k] || layer[idx - k * S] || layer[idx + k * S]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (layer[idx - S - 1] || layer[idx - S + 1] || layer[idx + S - 1] || layer[idx + S + 1]) hit = true;
        }
        if (hit) grid[idx] = 1;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      lpx(cx + i, cy, 2); lpx(cx, cy + i, 2);
    }
    lpx(cx - 1, cy - 1, 2); lpx(cx + 1, cy - 1, 2);
    lpx(cx - 1, cy + 1, 2); lpx(cx + 1, cy + 1, 2);
  }

  // Precompute smooth looping insulated wires connecting battery & bulb socket!
  const topWire = curvePoints([39, 34], [48, 12], [86, 20], [88, 92], 90);
  const botWire = curvePoints([39, 114], [42, 136], [104, 138], [122, 108], 90);

  function drawWire(pts, darkStyle, pulseIdx) {
    for (let i = 0; i < pts.length; i++) {
      const [px, py] = pts[i];
      const onBead = Math.abs(i - pulseIdx) < 5;
      ell(px, py, 2.8, 2.8, (x, y, u, v) => {
        if (onBead) return 2; // bright pulsing electricity bead racing along wire!
        if (darkStyle) return (v < -0.2 && (x + y) % 3 === 0) ? 2 : 1;
        return (v < -0.15) ? 2 : 1;
      });
    }
  }

  function render(t) {
    grid.fill(0);
    layer.fill(0);
    const ph = (t / FRAMES) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const pulseIdx = Math.floor(((t % 24) / 24) * topWire.length);

    // 1. Two curved insulated connecting copper wires (top + positive, bottom - return)
    drawWire(topWire, true, pulseIdx);
    drawWire(botWire, false, (topWire.length - 1 - pulseIdx));
    flush(2);

    // 2. Left upright cylindrical dry-cell battery (classic red jacket translated to rich striped Bayer dark tone!)
    const bx = 22, by = 40, bw = 34, bh = 74;
    // Top metallic + terminal nub cap
    rrect(bx + 9, by - 8, 16, 9, 2, (x, y, i) => (i >= 3 && i <= 6) ? 2 : (i >= 12 ? 1 : ((x + y) % 2 ? 1 : 2)));
    // Main battery cylinder body
    rrect(bx, by, bw, bh, 5, (x, y, i, j) => {
      const u = (i / bw) * 2 - 1;
      // Top & bottom metallic rim bands
      if (j < 12 || j > bh - 12) {
        if (i >= 6 && i <= 11) return 2;
        return bayer(x, y) < (u > 0.35 ? 0.65 : 0.35) ? 1 : 2;
      }
      // Mid dark red classic label jacket with crisp white specular stripe
      if (i >= 6 && i <= 10) return 2;
      if (j === 12 || j === bh - 12) return 1;
      return bayer(x, y) < (0.86 - Math.max(0, 1 - Math.abs(u + 0.25) * 1.4) * 0.42) ? 1 : 2;
    });
    // Crisp iconic white '+' polarity symbol at top jacket & '-' at bottom
    const symX = bx + 17;
    for (let d = -5; d <= 5; d++) {
      lpx(symX + d, by + 23, 2); lpx(symX + d, by + 24, 2);
      lpx(symX, by + 23 + d, 2); lpx(symX + 1, by + 23 + d, 2);
      lpx(symX + d, by + 51, 2); lpx(symX + d, by + 52, 2);
    }
    flush(2);

    // 3. Right miniature porcelain/bakelite screw socket base & brass binding thumbscrews
    const bulbCx = 105;
    rrect(bulbCx - 24, 96, 48, 22, 5, (x, y, i, j) => {
      if (j < 4) return 2;
      if (j > 16 || i > 40) return 1;
      return ((x + y) % 3 === 0) ? 2 : 1;
    });
    // Left & right brass screw terminal posts connecting wires
    for (const tx of [bulbCx - 17, bulbCx + 17]) {
      ell(tx, 96, 5.2, 5.2, (x, y, u, v) => (Math.hypot(u, v) > 0.72) ? 1 : (u < 0 && v < 0 ? 2 : ((x + y) % 2 ? 1 : 2)));
    }
    // Threaded Edison metallic screw collar holding glass bulb
    rrect(bulbCx - 11, 78, 22, 18, 2, (x, y, i, j) => {
      if (j % 4 === 0) return 1;
      return (i >= 4 && i <= 8) ? 2 : (bayer(x, y) < 0.55 ? 1 : 2);
    });
    flush(2);

    // 4. Plump glowing glass miniature light bulb dome + delicate coiled tungsten filament!
    const bulbCy = 57;
    ell(bulbCx, bulbCy, 23, 23.5, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      if (r > 0.90) return 1;
      // Bright glowing white interior expanding warmly on pulse!
      if (glow < 0.25 && r > 0.72 && bayer(x, y) < 0.35) return 1;
      // Glassy top-left curved highlight crescent
      return 2;
    });
    // Delicate glowing tungsten filament wires & loop coil inside bulb
    capsule(bulbCx - 5, 76, bulbCx - 6, 57, 1.0, () => 1);
    capsule(bulbCx + 5, 76, bulbCx + 6, 57, 1.0, () => 1);
    for (let x = -6; x <= 6; x++) {
      const fy = 56 + ((x + 6) % 4 < 2 ? -2.5 : 2.5);
      lpx(bulbCx + x, fy, 1);
    }
    // Subtle dark stippled rim shimmer at lower dome base when dimmer
    if (glow < 0.5) {
      ell(bulbCx, bulbCy + 16, 10, 4, (x, y) => bayer(x, y) < 0.25 ? 1 : 2);
    }
    flush(2);

    // 5. Blazing radiating comic light rays & twinkling stars around the glowing miniature bulb!
    const rayAngles = [-Math.PI * 0.92, -Math.PI * 0.72, -Math.PI * 0.50, -Math.PI * 0.28, -Math.PI * 0.08, Math.PI * 0.14];
    const rLen = 11 + glow * 8;
    for (let i = 0; i < rayAngles.length; i++) {
      const ang = rayAngles[i];
      const len = (i % 2 === 0) ? rLen : rLen * 0.78;
      const x0 = bulbCx + Math.cos(ang) * 29;
      const y0 = bulbCy + Math.sin(ang) * 29;
      const x1 = bulbCx + Math.cos(ang) * (29 + len);
      const y1 = bulbCy + Math.sin(ang) * (29 + len);
      capsule(x0, y0, x1, y1, 2.0, () => 2);
    }
    const starR = [0, 3, 5, 7, 5, 3, 0, 0][Math.floor(((t + 4) % FRAMES) / 6)];
    if (starR) drawStar(132, 30, starR);
    flush(2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_battery_bulb_mono;
}
]);
